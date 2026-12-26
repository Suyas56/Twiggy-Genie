import type { Request, Response } from 'express';
import type { createAuth } from '../auth.ts';
import { ApiError, unauthenticated } from '../errors.ts';

export interface StreamOptions {
  maxPerUser?: number;
  maxGlobal?: number;
  heartbeatIntervalMs?: number;
  streamLifetimeMs?: number;
  maxBufferedBytes?: number;
}

interface Source<State> {
  name: string;
  accountOnly: boolean;
  parseId(raw: unknown): string;
  read(id: string, userId: string): Promise<State>;
  frame(state: State, initial: boolean): { id: string; event: { type: string } };
  watch(id: string, state: State, wake: () => void): () => void;
  delay(state: State): number | null;
}

export function createSubscription<State>(
  auth: ReturnType<typeof createAuth>, options: StreamOptions, source: Source<State>
) {
  const perUser = new Map<string, number>();
  const open = new Set<() => void>();
  let reserved = 0;
  let draining = false;

  function ensureServing(res: Response) {
    if (!draining) return;
    res.set('Retry-After', '2');
    throw new ApiError(503, 'SERVICE_UNAVAILABLE', source.name + ' is temporarily unavailable.');
  }

  async function handler(req: Request, res: Response, appOrigin: string) {
    ensureServing(res);
    const origin = req.get('origin');
    if (origin !== undefined && origin !== appOrigin) {
      throw new ApiError(403, 'CSRF_REJECTED', 'Request origin could not be verified.');
    }
    const { user, credential } = await auth.authenticateWithCredential(req);
    ensureServing(res);
    if (source.accountOnly && (user.kind !== 'account' || credential.kind !== 'session')) {
      throw unauthenticated();
    }
    const id = source.parseId(req.params.id);
    if (res.destroyed) return;
    const count = perUser.get(user.id) ?? 0;
    if (count >= (options.maxPerUser ?? 4)) {
      throw new ApiError(429, 'RATE_LIMITED', 'Too many active ' + source.name.toLowerCase() + ' streams.');
    }
    if (reserved >= (options.maxGlobal ?? 64)) {
      res.set('Retry-After', '2');
      throw new ApiError(503, 'STREAM_BUSY', source.name + ' is at capacity. Try again shortly.');
    }
    // Pending reads count towards both limits, even before we can send headers.
    reserved++;
    perUser.set(user.id, count + 1);
    let closed = false;
    let busy = false;
    let dirty = false;
    let lastId: string | undefined;
    let unsubscribe: (() => void) | undefined;
    let poll: NodeJS.Timeout | undefined;
    let heartbeat: NodeJS.Timeout | undefined;
    let lifetime: NodeJS.Timeout | undefined;

    function release() {
      if (closed) return;
      closed = true;
      clearTimeout(poll);
      clearInterval(heartbeat);
      clearTimeout(lifetime);
      open.delete(end);
      res.off('close', release);
      res.off('error', release);
      req.off('aborted', release);
      reserved--;
      const left = perUser.get(user.id)! - 1;
      if (left) perUser.set(user.id, left);
      else perUser.delete(user.id);
      unsubscribe?.();
    }

    function end() {
      release();
      if (!res.destroyed && !res.writableEnded) res.end();
    }

    function send(chunk: string) {
      if (closed) return;
      if (res.destroyed || res.writableEnded) return release();
      if (res.writableLength + Buffer.byteLength(chunk) <= (options.maxBufferedBytes ?? 65536)) {
        try {
          res.write(chunk);
          return;
        } catch {
          // A socket can disappear between the length check and the write.
        }
      }
      release();
      res.destroy();
    }

    function wake() {
      if (closed) return;
      clearTimeout(poll);
      if (busy) dirty = true;
      else void refresh(false);
    }

    async function refresh(initial: boolean) {
      busy = true;
      try {
        if (!initial && !await auth.isCredentialActive(credential, user.id)) return end();
        if (closed) return;
        const state = await source.read(id, user.id);
        if (closed) return;
        // A lock wait can outlive the session. Check again before disclosing any state.
        const authorized = await auth.isCredentialActive(credential, user.id);
        if (closed) return;
        ensureServing(res);
        if (!authorized) throw unauthenticated();
        const frame = source.frame(state, initial);
        const delay = source.delay(state);
        if (initial) {
          res.set({
            'Content-Type': 'text/event-stream; charset=utf-8',
            'Cache-Control': 'no-store, no-transform',
            'X-Accel-Buffering': 'no'
          });
          res.flushHeaders();
          open.add(end);
          heartbeat = setInterval(() => send(': heartbeat\n\n'), options.heartbeatIntervalMs ?? 10000).unref();
          lifetime = setTimeout(end, options.streamLifetimeMs ?? 120000).unref();
        }
        if (lastId !== frame.id) {
          lastId = frame.id;
          send(`id: ${frame.id}\nevent: ${frame.event.type}\ndata: ${JSON.stringify(frame)}\n\n`);
          if (closed) return;
          unsubscribe?.();
          unsubscribe = delay === null ? undefined : source.watch(id, state, wake);
        }
        if (delay === null) return end();
        poll = setTimeout(wake, dirty ? 0 : delay).unref();
        dirty = false;
      } catch (error) {
        release();
        if (initial && !res.headersSent) throw error;
        end();
      } finally {
        busy = false;
      }
    }

    res.once('close', release);
    res.once('error', release);
    req.once('aborted', release);
    await refresh(true);
  }

  function closeAll() {
    for (const close of open) close();
  }

  return {
    handler, closeAll,
    activeCount: () => reserved,
    drain() {
      draining = true;
      closeAll();
    }
  };
}


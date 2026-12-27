/** Bounded retries for startup reads only. A failed write may already have committed. */
export async function startupRead(
  url: string, signal: AbortSignal | undefined, delays: readonly number[]
): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    signal?.throwIfAborted();
    const response = await fetch(url, {
      method: 'GET', credentials: 'same-origin', redirect: 'error', cache: 'no-store', signal
    });
    if (![502, 503, 504].includes(response.status) || attempt >= delays.length) return response;
    await response.body?.cancel();
    signal?.throwIfAborted();
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        signal?.removeEventListener('abort', abort);
        resolve();
      }, delays[attempt]);
      function abort() {
        clearTimeout(timer);
        reject(signal?.reason);
      }
      signal?.addEventListener('abort', abort, { once: true });
    });
  }
}

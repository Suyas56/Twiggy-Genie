import { groupId as groupIdSchema, groupStreamFrame, type GroupStreamFrame } from '../../shared/group.ts';
import type { createAuth } from '../auth.ts';
import { dueEvents, type Clock } from '../commerce/lifecycle.ts';
import { onOrderChanged } from '../commerce/orders.ts';
import { ApiError } from '../errors.ts';
import type { PrismaClient } from '../generated/prisma/client.ts';
import { onGroupChanged } from './transaction.ts';

import { createSubscription, type StreamOptions } from '../streams/subscription.ts';

export interface GroupEventsOptions extends StreamOptions {
  checkIntervalMs?: number;
}

type GroupStateProjection = {
  group_id: string;
  revision: number;
  status: 'OPEN' | 'PLACED' | 'CANCELLED' | 'EXPIRED';
  order_id?: string;
  order_status?: 'PLACED' | 'ACCEPTED' | 'PREPARING' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
};

function buildFrame(type: 'snapshot' | 'updated', state: GroupStateProjection, now: Date): GroupStreamFrame {
  const key = state.order_status ? `${state.revision}:${state.status}:${state.order_status}` : `${state.revision}:${state.status}`;
  return groupStreamFrame.parse({
    id: `${state.group_id}:${key}`,
    group_id: state.group_id,
    revision: state.revision,
    status: state.status,
    ...(state.order_status ? { order_status: state.order_status } : {}),
    event: { type, at: now.toISOString() }
  });
}

export function createGroupEvents(
  db: PrismaClient, auth: ReturnType<typeof createAuth>, clock: Clock, options: GroupEventsOptions = {}
) {
  async function readAuthorizedState(groupId: string, userId: string, now: Date): Promise<GroupStateProjection> {
    const group = await db.groupOrderSession.findUnique({
      where: { id: groupId },
      select: {
        id: true,
        revision: true,
        status: true,
        expires_at: true,
        members: { where: { user_id: userId, status: 'ACTIVE' }, select: { role: true } },
        order: {
          select: {
            id: true,
            status: true,
            created_at: true,
            accepted_due_at: true,
            preparing_due_at: true,
            dispatch_due_at: true,
            estimated_delivery_at: true
          }
        }
      }
    });
    if (!group || group.members.length === 0) {
      throw new ApiError(404, 'NOT_FOUND', 'Group not found.');
    }
    const status = group.status === 'OPEN' && group.expires_at <= now ? 'EXPIRED' : group.status;
    let orderStatus = group.order?.status;
    if (group.order) {
      const pending = dueEvents(group.order, now);
      if (pending.length > 0) orderStatus = pending.at(-1)!.status;
    }
    return {
      group_id: group.id,
      revision: group.revision,
      status,
      ...(group.order ? { order_id: group.order.id, order_status: orderStatus } : {})
    };
  }

  return createSubscription<GroupStateProjection>(auth, options, {
    name: 'Group sync',
    accountOnly: true,
    parseId: raw => groupIdSchema.parse(raw),
    read: (id, userId) => readAuthorizedState(id, userId, clock()),
    frame: (state, initial) => buildFrame(initial ? 'snapshot' : 'updated', state, clock()),
    delay: () => options.checkIntervalMs ?? 5000,
    watch(id, state, wake) {
      const stopGroup = onGroupChanged(id, wake);
      const stopOrder = state.order_id ? onOrderChanged(state.order_id, wake) : undefined;
      return () => {
        stopGroup();
        stopOrder?.();
      };
    }
  });
}

import { orderId } from '../../shared/checkout.ts';
import { isTerminalOrderStatus, orderStreamFrame, type OrderDto, type OrderStreamFrame } from '../../shared/orders.ts';
import type { createAuth } from '../auth.ts';
import { createSubscription, type StreamOptions } from '../streams/subscription.ts';
import type { PrismaClient } from '../generated/prisma/client.ts';
import type { Clock } from './lifecycle.ts';
import { onOrderChanged, trackOrderWithSchedule } from './orders.ts';

export interface OrderEventsOptions extends StreamOptions {
  maxCheckIntervalMs?: number;
  minCheckIntervalMs?: number;
}

function buildFrame(type: 'snapshot' | 'status', order: OrderDto): OrderStreamFrame {
  const revision = order.events.length;
  return orderStreamFrame.parse({
    id: `${order.id}:${revision}:${order.status}`,
    order_id: order.id,
    revision,
    event: { type, order }
  });
}

export function createOrderEvents(
  db: PrismaClient, auth: ReturnType<typeof createAuth>, clock: Clock, options: OrderEventsOptions = {}
) {
  const longest = options.maxCheckIntervalMs ?? 5000;
  const shortest = options.minCheckIntervalMs ?? 100;
  return createSubscription<Awaited<ReturnType<typeof trackOrderWithSchedule>>>(auth, options, {
    name: 'Order tracking',
    accountOnly: false,
    parseId: raw => orderId.parse(raw),
    read: (id, userId) => trackOrderWithSchedule(db, userId, id, clock),
    frame: ({ snapshot }, initial) => buildFrame(initial ? 'snapshot' : 'status', snapshot),
    watch: (id, _, wake) => onOrderChanged(id, wake),
    delay({ snapshot, nextDueAt }) {
      if (isTerminalOrderStatus(snapshot.status)) return null;
      const remaining = nextDueAt ? nextDueAt.getTime() - clock().getTime() : longest;
      return Math.min(longest, Math.max(shortest, remaining));
    }
  });
}

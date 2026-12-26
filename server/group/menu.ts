import { groupId } from '../../shared/group.ts';
import { foodPolicy } from '../domain/policy.ts';
import { ApiError, unauthenticated } from '../errors.ts';
import type { PrismaClient } from '../generated/prisma/client.ts';

// The active membership is the root of the query. The host determines delivery city.
export async function getGroupMenu(db: PrismaClient, userId: string, value: unknown) {
  const membership = await db.groupMembership.findFirst({
    where: { group_id: groupId.parse(value), user_id: userId, status: 'ACTIVE' },
    select: {
      user: { select: { profile: { select: { allergens: true, diet: true } } } },
      group: { select: { restaurant: { select: {
        id: true, city: true, name: true, price_band: true, rating: true, cuisine: true, is_open: true,
        dishes: {
          orderBy: { id: 'asc' },
          select: {
            id: true, name: true, restaurant_id: true, price: true, rating: true,
            prep_minutes: true, spice_level: true, veg_type: true, allergens: true, jain_friendly: true
          }
        }
      } } } }
    }
  });
  if (!membership) throw new ApiError(404, 'NOT_FOUND', 'Group not found.');
  if (!membership.user.profile) throw unauthenticated();

  const check = foodPolicy(membership.user.profile);
  const { dishes, ...restaurant } = membership.group.restaurant;
  return { restaurant, dishes: dishes.filter(item => check([item]) === null) };
}

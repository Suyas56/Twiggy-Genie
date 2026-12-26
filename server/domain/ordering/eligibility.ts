import type { Dish as MenuItem, Diet, Restaurant as Venue } from '../../generated/prisma/client.ts';
import { canonicalAllergen, isKnownAllergen } from '../../../shared/allergens.ts';

export type Profile = { diet: Diet; city: string; budget?: number; allergens: string[] };
export type Restaurant = Omit<Venue, 'city'> & { city: string };
export type Dish = MenuItem;
type Preferences = Pick<Profile, 'diet' | 'allergens'>;
type Labels = Pick<Dish, 'veg_type' | 'jain_friendly' | 'allergens'>;

function labelSet(groups: readonly string[][]) {
  const unique = new Set<string>();
  for (const group of groups) {
    if (!Array.isArray(group)) return;
    for (const raw of group) {
      if (typeof raw !== 'string') return;
      const label = canonicalAllergen(raw);
      if (!isKnownAllergen(label)) return;
      unique.add(label);
    }
  }
  return unique;
}

export function dietAllows(diet: Diet, food: Pick<Labels, 'veg_type' | 'jain_friendly'>) {
  if (food.veg_type === 'nonveg') return diet === 'nonveg';
  if (food.veg_type === 'egg') return diet === 'eggetarian' || diet === 'nonveg';
  if (food.veg_type !== 'veg') return false;
  return diet === 'jain' ? food.jain_friendly === true : ['veg', 'eggetarian', 'nonveg'].includes(diet);
}

// Compile exclusions once per menu. Check all labels before reporting any conflict.
export function foodPolicy(person: Preferences, extra: string[] = []) {
  const excluded = labelSet([person.allergens, extra]);
  return (foods: readonly Labels[]) => {
    for (const item of foods) {
      if (!dietAllows(person.diet, item)) return 'DIET_CONFLICT' as const;
    }
    const present = labelSet(foods.map(item => item.allergens));
    if (!excluded || !present) return 'ALLERGEN_UNKNOWN' as const;
    for (const ingredient of present) {
      if (excluded.has(ingredient)) return 'ALLERGEN_CONFLICT' as const;
    }
    return null;
  };
}

type Store = Pick<Restaurant, 'id' | 'city' | 'is_open'>;
export function blockReason(person: Pick<Profile, 'city' | 'diet' | 'allergens'>, store: Store, item: Dish, extra?: string[]) {
  if (item.restaurant_id !== store.id) return 'MENU_MISMATCH';
  if (store.city !== person.city) return 'OUTSIDE_CITY';
  if (store.is_open !== true) return 'CLOSED';
  return foodPolicy(person, extra)([item]);
}

type SpendingRules = Preferences & { ceiling?: number; max_dish_price?: number };
export function cartTaskConflict(items: { dish: Dish; quantity: number }[], rules: SpendingRules) {
  const issue = foodPolicy(rules)(items.map(line => line.dish));
  if (issue) return issue;
  let remaining = rules.ceiling ?? Infinity;
  for (const { quantity, dish } of items) {
    remaining -= quantity * dish.price;
    if (remaining < 0 || dish.price > (rules.max_dish_price ?? Infinity)) return 'BUDGET_EXCEEDED';
  }
}

type PublicVenue = Pick<Restaurant, 'id' | 'name' | 'cuisine' | 'city' | 'rating' | 'price_band' | 'is_open'>;
export function restaurantForAgent<T extends PublicVenue>(row: T): PublicVenue {
  return {
    id: row.id, name: row.name, cuisine: row.cuisine, city: row.city,
    rating: row.rating, price_band: row.price_band, is_open: row.is_open
  };
}

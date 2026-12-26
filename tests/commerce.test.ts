import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchesTerm } from '../server/commerce/catalogue.ts';
import { addCartItem, replaceCartItem, searchQuery, setCartQuantity } from '../shared/commerce.ts';

test('search converts query strings, merges allergen aliases and supplies paging defaults', () => {
  assert.deepEqual(searchQuery.parse({}), { page: 1, limit: 10 });
  const input = {
    city: ' bengaluru ', exclude_allergens: ['eggs', ' tree nuts ', 'egg'],
    min_rating: '4.5', budget: '0', max_eta_minutes: '0', min_spice: '0', page: '100', limit: '20'
  };
  assert.deepEqual(searchQuery.parse(input), {
    page: 100, limit: 20, min_rating: 4.5, budget: 0, max_eta_minutes: 0, min_spice: 0,
    city: 'Bengaluru', exclude_allergens: ['egg', 'tree_nut']
  });
});

test('filters have inclusive bounds and reject ambiguous URL values', () => {
  const limits = {
    page: [1, 100], limit: [1, 20], min_rating: [0, 5], max_distance_km: [0, 100],
    max_eta_minutes: [0, 1440], min_spice: [0, 5], budget: [0, 2147483647], max_price: [0, 2147483647]
  } as const;
  for (const [field, [lo, hi]] of Object.entries(limits)) {
    for (const endpoint of [lo, hi]) {
      assert.equal(Reflect.get(searchQuery.parse({ [field]: String(endpoint) }), field), endpoint);
    }
    for (const value of [String(lo - 1), String(hi + 1), '', 'NaN', ['5', '10'], '1e1']) {
      assert.equal(searchQuery.safeParse({ [field]: value }).success, false, field + ' ' + String(value));
    }
  }
  for (const filter of [{ min_rating: '5.001' }, { exclude_allergens: 'unknown' }, { is_open: 'false' }]) {
    assert.equal(searchQuery.safeParse(filter).success, false);
  }
});

test('catalogue matching treats names as words and preserves outlet numbers', () => {
  for (const [name, query, expected] of [
    ['Dosa Junction 7', 'Dosa Junction 7', true],
    ['Dosa Junction 70', 'Dosa Junction 7', false],
    ['Dosa Junction 7', '%', false],
    ['Egg Fried Rice', 'egg-fried rice', true],
    ['Mysore Masala Dosa (Regular)', '  MASALA   dosa ', true]
  ] as const) assert.equal(matchesTerm(name, query), expected, name + ' / ' + query);
});

test('cart changes share integer limits and cannot set ownership or pricing', () => {
  const dish = { dish_id: 'D2114' };
  const swap = { ...dish, replacement_dish_id: 'D2115' };
  for (const [schema, fields] of [[addCartItem, dish], [setCartQuantity, {}], [replaceCartItem, swap]] as const) {
    for (const quantity of [1, 99]) assert.ok(schema.safeParse({ ...fields, quantity }).success);
    for (const quantity of [-1, 1.5, 100, '1']) assert.ok(!schema.safeParse({ ...fields, quantity }).success);
    for (const extra of [{ price: 1 }, { total: 0 }, { user_id: 'other' }]) {
      assert.ok(!schema.safeParse({ ...fields, quantity: 1, ...extra }).success);
    }
  }
  assert.ok(!addCartItem.safeParse({ dish_id: 'D-1', quantity: 1 }).success);
  assert.ok(addCartItem.safeParse({ ...dish, quantity: 1, budget: 0 }).success);
  assert.ok(!addCartItem.safeParse({ ...dish, quantity: 0 }).success);
  assert.ok(!replaceCartItem.safeParse({ ...swap, quantity: 0 }).success);
  assert.ok(setCartQuantity.safeParse({ quantity: 0 }).success);
  assert.ok(setCartQuantity.safeParse({ quantity: 1, budget: null }).success);
  for (const budget of [500, null, 0]) assert.ok(!setCartQuantity.safeParse({ quantity: 0, budget }).success);
});

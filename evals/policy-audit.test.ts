import assert from 'node:assert/strict';
import test from 'node:test';
import { loadCatalogue } from '../scripts/catalogue.ts';
import { genieInstructions, promptCuisines } from '../server/genie/prompt.ts';
import { cityPoints } from '../shared/http.ts';
import { blockReason, cartTaskConflict, etaMinutes, restaurantForAgent } from '../server/domain/policy.ts';

const { dishes, restaurants } = await loadCatalogue();
const byId = new Map(restaurants.map(r => [r.id, r]));

test('the model instructions cover every cuisine and omit unsupported categories', () => {
  assert.deepEqual(new Set(promptCuisines), new Set(restaurants.map(r => r.cuisine)));
  assert.ok(genieInstructions.includes(promptCuisines.join(', ')));
});

test('catalogue projection excludes free text and extra properties on every restaurant', () => {
  for (const r of restaurants) {
    const { id, name, city, cuisine, rating, price_band, is_open } = r;
    const untrusted = { ...r, internal_note: 'untrusted' };
    assert.deepEqual(restaurantForAgent(untrusted), { id, name, city, cuisine, rating, price_band, is_open });
  }
});

test('check diet and allergy decisions against raw labels, including closed restaurants', () => {
  const restrictions = [[], ...Array.from(new Set(dishes.flatMap(d => d.allergens)), a => [a]), ['unlisted']];
  for (const d of dishes) {
    const r = byId.get(d.restaurant_id)!;
    for (const diet of ['jain','veg','eggetarian','nonveg'] as const) {
      const permitted = { jain: d.jain_friendly && d.veg_type === 'veg', veg: d.veg_type === 'veg',
        eggetarian: d.veg_type !== 'nonveg', nonveg: true }[diet];
      for (const allergens of restrictions) {
        const allowed = r.is_open && permitted && allergens.every(a => a !== 'unlisted' && !d.allergens.some(label => label === a));
        const actual = blockReason({ city: r.city, diet, allergens }, r, d);
        assert.equal(actual === null, allowed, d.id + ' / ' + diet + ' / ' + allergens.join(','));
      }
    }
  }
});

test('a second serving cannot slip past a whole-cart ceiling by one rupee', () => {
  for (const dish of dishes) {
    const lines = [{ dish, quantity: 2 }];
    const rules = { diet: 'nonveg' as const, allergens: [], ceiling: dish.price * 2 };
    assert.equal(cartTaskConflict(lines, rules), undefined, dish.id);
    assert.equal(cartTaskConflict(lines, { ...rules, ceiling: rules.ceiling - 1 }), 'BUDGET_EXCEEDED', dish.id);
  }
});

test('verify catalogue ETAs independently via the unit sphere chord length', () => {
  const xyz = ({ lat, lng }: { lat: number; lng: number }) => {
    const phi = lat * Math.PI / 180, angle = lng * Math.PI / 180;
    return [Math.cos(phi) * Math.cos(angle), Math.cos(phi) * Math.sin(angle), Math.sin(phi)];
  };
  for (const d of dishes) {
    const r = byId.get(d.restaurant_id)!;
    const origin = cityPoints[r.city];
    const end = xyz(r);
    const chord = Math.hypot(...xyz(origin).map((v, i) => v - end[i]));
    const km = 6371 * 2 * Math.asin(chord / 2);
    assert.equal(etaMinutes(origin, r, d.prep_minutes), d.prep_minutes + Math.ceil(km * 3), d.id);
  }
});

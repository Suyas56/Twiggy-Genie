// Independent inventory check. This reads all restaurants, even closed ones.
import { readFileSync } from 'node:fs';
const load = name => JSON.parse(readFileSync(new URL('../data/twiggy_genie_v1/' + name + '.json', import.meta.url), 'utf8'));
const restaurants = load('restaurants');
const dishes = load('dishes');
const cityById = new Map(restaurants.map(r => [r.id, r.city]));
const sweets = /\b(?:gulab jamun|peanut chikki|chocolate brownie|fruit custard|rasmalai)\b/i;
console.log(restaurants.length, 'restaurants,', dishes.length, 'dishes');
for (const [ids, city, name] of [
  ['4, 39', 'Delhi', /\bdosa\b/i],
  ['5', 'Pune', /\bpaneer biryani\b/i],
  ['15', 'Delhi', /\bchicken biryani\b/i],
  ['29', 'Pune', /\bchicken biryani\b/i],
  ['20', 'Mumbai', sweets],
  ['34', 'Hyderabad', sweets],
]) {
  const local = dishes.filter(d => cityById.get(d.restaurant_id) === city);
  if (!local.length) throw Error('Unknown city ' + city);
  console.log(ids, city, local.filter(d => name.test(d.name)).length, 'matches among', local.length, 'dishes before eligibility checks');
}

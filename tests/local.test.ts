import test from 'node:test';
import assert from 'node:assert/strict';
import { interpretConsent } from '../shared/genie.ts';
import { localPlan, optionTradeoff, rankLocal } from '../server/genie/local.ts';
import { shoppingFromText } from '../server/genie/language.ts';
import { splitBill } from '../web/src/utils/split.ts';

test('displayed options compare total price for the party and one delivery ETA', () => {
  const first = { price: 200, eta_minutes: 20 };
  const fast = { price: 220, eta_minutes: 13 };
  const cheap = { price: 170, eta_minutes: 24 };
  assert.deepEqual(optionTradeoff([first, fast, cheap], 3), { option: 3, rupees: -90, minutes: 4 });
  assert.deepEqual(optionTradeoff([first, fast], 2), { option: 2, rupees: 40, minutes: -7 });
  assert.equal(optionTradeoff([cheap, { price: 190, eta_minutes: 25 }], 1), undefined);
  assert.equal(optionTradeoff([first, first], 1), undefined);
  assert.equal(optionTradeoff([], 1), undefined);
});

for (const phrase of ['yes?', 'confirm?', 'can you confirm the total?', 'yes, अभी नहीं', 'yes but make it two',
  'maybe', 'only if under 300', 'place it tomorrow', 'confirm after I check', 'not yet', 'yes, remove one',
  'yes if it arrives in 20 minutes', 'yes, no cheese', 'yes, I am allergic to nuts', 'हाँ लेकिन रुकिए',
  'I said yes yesterday', 'go ahead?', 'please confirm the ETA', 'yes or no?', 'haan lekin abhi nahi']) {
  test('ambiguous consent: '+phrase, () => assert.notEqual(interpretConsent(phrase),'approve'));
}
for (const text of ['remove it if cheaper', 'do not add the first one', 'maybe clear basket',
  'add one and remove another', 'can you add it?', 'swap it for something cheaper?', 'yes but make it two',
  'if it is spicy add two', 'clear basket later', 'what if I make it two?']) {
  test('no local write: '+text, () => assert(!['edit','relative'].includes(localPlan(text,{}).kind)));
}
test('rank actual results without changing the source', () => {
  const items=[{price:150,eta_minutes:23,id:'a'}, {price:190,eta_minutes:12,id:'b'}];
  assert.equal(rankLocal(items,'fastest')[0].id,'b');
  assert.equal(rankLocal(items,'cheapest')[0].id,'a');
  assert.equal(items[0].id,'a');
});
test('party size and delivery filters remain distinct', () => {
  for (const [text,count] of [['chicken biryani for two under 500',2],['dosa for 4',4],['show me pizza in 25 minutes',1]] as const) {
    const p=localPlan(text, shoppingFromText(text,{})); assert.equal(p.kind,'find'); assert.equal(p.count,count);
  }
});
test('multilingual requests, ranking and constrained follow-ups', () => {
  for (const text of ['डोसा चाहिए','mujhe dosa chahiye','fastest dosa']) {
    const p=localPlan(text,{}); assert.equal(p.kind,'find'); assert.equal(p.dish,'dosa');
  }
  assert.equal(localPlan('which one is cheapest?',{}).kind,'compare');
  assert.equal(localPlan('swap it for something cheaper',{}).kind,'relative');
});
test('splitting preserves the full bill, even with a remainder', () => {
  for(let n=1;n<=20;n++) for(const total of [0,1,99,2000,2281]) {
    const amounts=splitBill(total,n);
    assert.equal(amounts.length,n);
    assert.equal(amounts.reduce((a,b)=>a+b,0),total);
    assert(Math.max(...amounts)-Math.min(...amounts)<=1);
  }
  assert.throws(()=>splitBill(4,0));
});

import { useState } from 'react';
import type { CartDto } from '../../types/contracts';
import { splitBill } from '../../utils/split';

export function BasketDetails({cart}: {cart: CartDto}) {
  const [people, setPeople] = useState(2);
  const prep = Math.max(0, ...cart.items.map(i => i.dish.prep_minutes));
  const labels = [...new Set(cart.items.flatMap(i => i.dish.allergens))].sort();
  const shares = splitBill(cart.total, people);
  const extra = cart.total % people;
  return <details className="basket-details">
    <summary>Delivery, allergens &amp; bill split</summary>
    {cart.eta_minutes !== undefined && <p><strong>{cart.eta_minutes} min</strong> · {prep} min prep + {Math.max(0,cart.eta_minutes-prep)} min travel</p>}
    <p><strong>Listed allergens</strong><br/>{labels.length ? labels.map(v=>v.replaceAll('_',' ')).join(', ') : 'None listed'}.
    {' '}Kitchen cross-contact is unknown.</p>
    <div className="basket-total-row">
      <strong>Split estimate</strong>
      <label><select aria-label="Number of people" value={people} onChange={e => setPeople(Number(e.target.value))}>
        {Array.from({length: 19}, (_,i) => <option key={i} value={i+2}>{i+2} people</option>)}
      </select></label>
    </div>
    <output aria-live="polite">{extra ? extra + ' × ₹' + shares[0] + ' + ' + (people-extra) + ' × ₹' + shares.at(-1) : '₹' + shares[0] + ' each'}</output>
    <small>One simulated order. No payment requests are sent.</small>
  </details>;
}

import { contextualRequest, normalizeFoodTerm, parseAmountToken, basketQuery, mutationIntent, normalized, requestedDish, recommendationAdviceRequest } from './language.ts';
import { foodCategory, lacksFoodPreference } from './discovery.ts';
import { hasUnsafeMutationFraming } from './intent.ts';
import type { ShoppingConstraints } from '../../shared/genie.ts';

// A bounded language for local operation. No checkout, cancellation or profile mutations.
export function localPlan(text: string, filters: ShoppingConstraints) {
  const clean = normalized(text);
  const basket = basketQuery(text) ?? (/^(?:my |basket |cart )?total$/.test(clean) ? 'total' as const : undefined);
  if (basket) return { kind: 'basket', basket } as const;
  const relative = /^(?:swap|replace|switch) (?:it|that|this|the dish) (?:for|with|to) (?:something |a )?(cheaper|less spicy|milder|spicier)(?: option)?$/.exec(clean);
  if (relative && !hasUnsafeMutationFraming(text)) {
    const criterion = relative[1] === 'cheaper' ? 'cheaper' : relative[1] === 'spicier' ? 'spicier' : 'less_spicy';
    return { kind: 'relative', criterion } as const;
  }
  const advice = recommendationAdviceRequest(text);
  if ((advice && /\b(?:one|options?|these|which|recommend|those|them|choice)\b/i.test(clean)) || /^(?:which|what)(?: one)? (?:is |s )?(?:the )?(?:cheapest|fastest|best|best value)$/.test(clean))
    return { kind:'compare', by:advice ?? (clean.includes('cheapest') ? 'cheapest' : clean.includes('fastest') ? 'fastest' : clean.includes('value') ? 'best_value' : 'best') } as const;
  const mutation = mutationIntent(text);
  if (mutation && mutation.kind !== 'cancel') {
    if (hasUnsafeMutationFraming(text) || /[?;]|\b(?:and|then|or|also|except|later|tomorrow)\b/i.test(text))
      return { kind: 'ask' } as const;
    return { kind: 'edit', mutation } as const;
  }
  if (/\b(?:remove|replace|swap|add|clear|delete|confirm|cancel|checkout|ignore|bypass|except|unless|make|if|maybe)\b/i.test(clean))
    return { kind: 'ask' } as const;
  if ((lacksFoodPreference(text) && !foodCategory(text)) || /^(?:hi|hello|help|hey|namaste|im hungry|hungry)$/.test(clean))
    return { kind: 'ask' } as const;
  const by = recommendationAdviceRequest(text) ?? (/\b(?:cheap|cheapest|budget|sasta)\b/.test(clean) ? 'cheapest'
    : /\b(?:quick|quickest|fastest|jaldi)\b/.test(clean) ? 'fastest' : 'best');
  const category = foodCategory(text);
  const context = contextualRequest(text);
  if (context) return { kind:'find', by, category:context.explicitMeal === 'afternoon_snack' ? undefined : category,
    count:1, dish:undefined, restaurant:undefined } as const;
  const restaurant = /\bfrom\s+([\p{L}\d ]{2,60})/iu.exec(text)?.[1]?.trim();
  const requested = requestedDish(text);
  const portions = /\bfor\s+(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten)\b(?!\s*(?:minutes?|mins?|rupees?))/i.exec(clean);
  const amount = portions?.[1];
  const wordCount = amount ? ['zero','one','two','three','four','five','six','seven','eight','nine','ten'].indexOf(amount) : -1;
  const count = requested?.quantity ?? (wordCount > 0 ? wordCount : amount ? parseAmountToken(amount) : undefined) ?? 1;
  const subject = normalizeFoodTerm(text.split(/[,;?!]/)[0].replace(/\s+(?:चाहिए|दिखाओ|बताओ)$/u, ''));
  const raw = (requested?.name ?? normalized(subject))
    .split(/\s+(?:without|under|below|within|for|from|in|no|with|i am|ke andar|tak)\b|[,;?!]/i)[0]
    .replace(/^(?:please |can you )?(?:recommend|suggest|find|show|get|order|search)(?: me)?\s+/i, '')
    .replace(/\b(?:a|an|some|the|options?|please|chahiye|mujhe|dikhao|batao|quick|cheap|best|cheapest|fastest|something|anything|pure|filling|veg|vegetarian|jain|spicy|light|food|dish|dishes|dinner|lunch|meals?|desserts?|breakfast|restaurants?)\b/gi, ' ')
    .replace(/\s+/g,' ').trim().replace(/biryanis$/i,'biryani');
  const dish = /^(?:no|avoid|without)\s/i.test(raw) || restaurant || filters.cuisine && raw.toLowerCase() === filters.cuisine.toLowerCase() ? undefined : raw || undefined;
  if (!restaurant && !category && !filters.cuisine && !filters.min_spice && !dish && !filters.diet && !filters.allergens?.length)
    return { kind: 'ask' } as const;
  if (dish && (dish.length > 60 || /\b(?:joke|again|why|hello|thanks|allergic|allergy|free|avoid)\b/i.test(dish)))
    return { kind: 'ask' } as const;
  return { kind: 'find', by, dish, restaurant, category, count } as const;
}

type Candidate = { price: number; eta_minutes: number; rating?: number; id: string };

// Compare only visible cards. Prefer the biggest saving, then the shortest ETA.
export function optionTradeoff(cards: Pick<Candidate, 'price' | 'eta_minutes'>[], count: number) {
  const first = cards[0];
  if (!first) return;
  const alternatives = cards.slice(1).map((card, index) => ({
    option: index + 2,
    rupees: (card.price - first.price) * count,
    minutes: card.eta_minutes - first.eta_minutes
  })).filter(x => x.rupees < 0 || x.minutes < 0);
  return alternatives.sort((a, b) => Math.min(a.rupees, 0) - Math.min(b.rupees, 0)
    || a.minutes - b.minutes || a.rupees - b.rupees)[0];
}

export function rankLocal<T extends Candidate>(items: T[], by: string) {
  const score = (d: T) => by === 'cheapest' ? d.price : by === 'fastest' ? d.eta_minutes :
    by === 'best_value' ? d.price / Math.max(1, d.rating ?? 1) : -(d.rating ?? 0);
  return [...items].sort((a,b) => score(a)-score(b) || a.eta_minutes-b.eta_minutes || a.price-b.price || a.id.localeCompare(b.id));
}

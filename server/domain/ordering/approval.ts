export function reviewTotal(total: number, budget?: number) {
  for (const amount of [total, budget === undefined ? 0 : budget]) {
    if (!Number.isSafeInteger(amount) || amount < 0) throw new RangeError('Invalid amount');
  }
  return {
    confirmationsRequired: total <= 2_000 ? 1 : 2,
    overBudget: total > (budget ?? Infinity)
  };
}

// Integer rupees, with the remainder distributed one rupee at a time.
export function splitBill(total: number, people: number) {
  if (!Number.isSafeInteger(total) || total < 0 || !Number.isInteger(people) || people < 1 || people > 20)
    throw new RangeError('Invalid amount or party size');
  const base = Math.floor(total / people);
  return Array.from({ length: people }, (_, index) => base + Number(index < total % people));
}

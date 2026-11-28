/** Converts a displayed price such as "Rs. 1,500" into the number 1500. */
export function parsePrice(text: string | null): number {
  const digits = (text ?? '').replace(/[^\d]/g, '');
  if (!digits) throw new Error(`Cannot parse a price from "${text}"`);
  return Number(digits);
}

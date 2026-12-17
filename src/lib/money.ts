// Indian number formatting (spec: balance is ₹1,20,000 style).
// Manual grouping so it behaves the same on Hermes (limited Intl data).

function groupIndian(intPart: string): string {
  if (intPart.length <= 3) return intPart;
  const last3 = intPart.slice(-3);
  const rest = intPart.slice(0, -3);
  return `${groupIndian(rest)},${last3}`;
}

/** Format paise as ₹ with Indian grouping, e.g. 12000000 -> ₹1,20,000. */
export function formatINR(paise: number): string {
  const negative = paise < 0;
  const abs = Math.abs(paise);
  const rupees = Math.floor(abs / 100);
  const paiseRemainder = abs % 100;
  const rupeePart = groupIndian(String(rupees));
  const decimal =
    paiseRemainder === 0 ? '' : `.${String(paiseRemainder).padStart(2, '0')}`;
  return `${negative ? '-' : ''}₹${rupeePart}${decimal}`;
}

/** Signed variant for history rows: +₹500 / -₹120. */
export function formatSignedINR(paise: number, type: 'expense' | 'income'): string {
  return `${type === 'income' ? '+' : '-'}${formatINR(paise)}`;
}
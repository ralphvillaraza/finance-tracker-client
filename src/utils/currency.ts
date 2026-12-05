export const CURRENCY_SYMBOL = '₱';

export function formatMoney(
  amount: number,
  options?: { showSign?: boolean; type?: 'income' | 'expense'; compact?: boolean }
): string {
  const absVal = Math.abs(amount);

  if (options?.compact) {
    const compactText =
      absVal >= 1000
        ? `${CURRENCY_SYMBOL}${(absVal / 1000).toFixed(absVal >= 10000 ? 0 : 1)}k`
        : `${CURRENCY_SYMBOL}${Math.round(absVal)}`;
    return amount < 0 ? `-${compactText}` : compactText;
  }

  const formattedNumber = new Intl.NumberFormat('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(absVal);

  const base = `${CURRENCY_SYMBOL}${formattedNumber}`;

  if (options?.showSign && options?.type) {
    return options.type === 'income' ? `+${base}` : `-${base}`;
  }

  return amount < 0 ? `-${base}` : base;
}

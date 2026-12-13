export const CURRENCY_CODE = "PKR" as const;
export const CURRENCY_SYMBOL = "Rs." as const;

const pkrNumberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

/**
 * Formats a Pakistani Rupee integer amount as `Rs. 12,500`.
 * Negative values render as `-Rs. 500`. Non-finite inputs default to `Rs. 0`.
 */
export function formatPkr(amountPkr: number): string {
  if (!Number.isFinite(amountPkr)) {
    return `${CURRENCY_SYMBOL} 0`;
  }

  const rounded = Math.round(amountPkr);
  if (rounded < 0) {
    return `-${CURRENCY_SYMBOL} ${pkrNumberFormatter.format(Math.abs(rounded))}`;
  }

  return `${CURRENCY_SYMBOL} ${pkrNumberFormatter.format(rounded)}`;
}

/**
 * Calculates the rounded integer percentage saved between an original compare-at
 * price and the active selling price in PKR.
 */
export function calculateDiscountPercent(
  originalPricePkr: number,
  salePricePkr: number,
): number {
  if (
    !Number.isFinite(originalPricePkr) ||
    !Number.isFinite(salePricePkr) ||
    originalPricePkr <= 0 ||
    salePricePkr < 0 ||
    salePricePkr >= originalPricePkr
  ) {
    return 0;
  }

  return Math.round(((originalPricePkr - salePricePkr) / originalPricePkr) * 100);
}

/**
 * Returns true when a compare-at price strictly exceeds the selling price.
 */
export function hasActiveDiscount(
  compareAtPricePkr: number | null | undefined,
  pricePkr: number,
): boolean {
  return (
    typeof compareAtPricePkr === "number" &&
    Number.isFinite(compareAtPricePkr) &&
    Number.isFinite(pricePkr) &&
    pricePkr >= 0 &&
    compareAtPricePkr > pricePkr
  );
}

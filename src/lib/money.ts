/**
 * Bayline Supply Currency Formatting
 * Strict rule: All money values are integer cents. Never use floats for monetary values.
 */

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats integer cents to USD string ($XX.XX)
 * @param cents Integer cents (e.g. 6400 -> "$64.00")
 */
export function formatMoney(cents: number): string {
  if (!Number.isFinite(cents)) return "$0.00";
  return usdFormatter.format(cents / 100);
}

/**
 * Bayline Supply Pricing Engine
 * Implements strict B2B contract tiers and stacked volume quantity breaks.
 *
 * Tiers:
 * - Guest: 0% off list
 * - Tier 1 Shop: 12% off list ("Reliable Auto Repair")
 * - Tier 2 Fleet: 20% off list ("Metro Fleet Services")
 *
 * Quantity Breaks:
 * - 1-4 units:  0%
 * - 5-9 units:  5%
 * - 10-24 units: 8%
 * - 25+ units:  12%
 *
 * Formula: unit = Math.round(listPriceCents * (1 - tierDiscount) * (1 - breakDiscount))
 */

export type AccountTierId = "guest" | "shop" | "fleet";

export interface AccountTierMeta {
  id: AccountTierId;
  name: string;
  shortLabel: string;
  badge: string;
  discountRate: number;
  percentage: number;
}

export const ACCOUNT_TIERS: Record<AccountTierId, AccountTierMeta> = {
  guest: {
    id: "guest",
    name: "Guest",
    shortLabel: "Guest",
    badge: "List Price",
    discountRate: 0.0,
    percentage: 0,
  },
  shop: {
    id: "shop",
    name: "Reliable Auto Repair",
    shortLabel: "Tier 1 Shop",
    badge: "Tier 1 Shop · 12% Off",
    discountRate: 0.12,
    percentage: 12,
  },
  fleet: {
    id: "fleet",
    name: "Metro Fleet Services",
    shortLabel: "Tier 2 Fleet",
    badge: "Tier 2 Fleet · 20% Off",
    discountRate: 0.20,
    percentage: 20,
  },
};

export interface QuantityBreakBand {
  minQty: number;
  maxQty: number | null;
  label: string;
  discountRate: number;
  percentage: number;
}

export const QUANTITY_BREAKS: QuantityBreakBand[] = [
  { minQty: 1, maxQty: 4, label: "1-4", discountRate: 0.0, percentage: 0 },
  { minQty: 5, maxQty: 9, label: "5-9", discountRate: 0.05, percentage: 5 },
  { minQty: 10, maxQty: 24, label: "10-24", discountRate: 0.08, percentage: 8 },
  { minQty: 25, maxQty: null, label: "25+", discountRate: 0.12, percentage: 12 },
];

/**
 * Returns the quantity break discount rate for a given order quantity.
 */
export function getQuantityBreakDiscount(qty: number): number {
  const safeQty = Math.max(1, Math.floor(qty));
  if (safeQty >= 25) return 0.12;
  if (safeQty >= 10) return 0.08;
  if (safeQty >= 5) return 0.05;
  return 0.0;
}

/**
 * Returns the active band for a given quantity.
 */
export function getActiveQuantityBand(qty: number): QuantityBreakBand {
  const safeQty = Math.max(1, Math.floor(qty));
  if (safeQty >= 25) return QUANTITY_BREAKS[3];
  if (safeQty >= 10) return QUANTITY_BREAKS[2];
  if (safeQty >= 5) return QUANTITY_BREAKS[1];
  return QUANTITY_BREAKS[0];
}

/**
 * Calculates the unit price in integer cents for a product, account tier, and quantity.
 * unit = list x (1 - tier) x (1 - break), rounded with Math.round
 */
export function priceFor(
  listPriceCents: number,
  tier: AccountTierId,
  qty = 1
): number {
  if (listPriceCents <= 0) return 0;
  const tierRate = ACCOUNT_TIERS[tier]?.discountRate ?? 0;
  const breakRate = getQuantityBreakDiscount(qty);
  return Math.round(listPriceCents * (1 - tierRate) * (1 - breakRate));
}

/**
 * Calculates line total for a given quantity in integer cents.
 */
export function lineTotalFor(
  listPriceCents: number,
  tier: AccountTierId,
  qty: number
): number {
  const safeQty = Math.max(1, Math.floor(qty));
  return priceFor(listPriceCents, tier, safeQty) * safeQty;
}

export interface PricingSavings {
  unitSavingsCents: number;
  totalSavingsCents: number;
  percentage: number;
}

/**
 * Calculates savings vs list price in cents and effective percentage.
 */
export function savingsFor(
  listPriceCents: number,
  tier: AccountTierId,
  qty = 1
): PricingSavings {
  const safeQty = Math.max(1, Math.floor(qty));
  const unit = priceFor(listPriceCents, tier, safeQty);
  const unitSavingsCents = Math.max(0, listPriceCents - unit);
  const totalSavingsCents = unitSavingsCents * safeQty;
  const percentage =
    listPriceCents > 0
      ? Math.round(((listPriceCents - unit) / listPriceCents) * 100)
      : 0;

  return {
    unitSavingsCents,
    totalSavingsCents,
    percentage,
  };
}

export type AccountTierId = "guest" | "tier1" | "tier2";

export interface AccountTier {
  id: AccountTierId;
  name: string;
  label: string;
  badge: string;
  discount: number; // 0, 0.12, 0.20
  multiplier: number; // 1.0, 0.88, 0.80
  typeDescription: string;
}

export interface ProductCatalogItem {
  sku: string;
  name: string;
  listPrice: number;
  stockStatus: string;
  inStock: boolean;
  leadTime?: string;
  category?: string;
}

export interface OrderItem {
  id: string;
  sku: string;
  name: string;
  qty: number;
  listUnitPrice: number;
  unitPrice: number;
  lineTotal: number;
  stockStatus: string;
  inStock: boolean;
  isValid: boolean;
}

export interface OrderCalculationSummary {
  totalUnits: number;
  itemCount: number;
  listSubtotal: number;
  subtotal: number;
  discountAmount: number;
  discountPercent: number;
  grandTotal: number;
}

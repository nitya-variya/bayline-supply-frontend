import type { AccountTier, ProductCatalogItem } from "./types";

export const ACCOUNT_TIERS: AccountTier[] = [
  {
    id: "guest",
    name: "Guest",
    label: "List Price",
    badge: "Standard Retail",
    discount: 0,
    multiplier: 1.0,
    typeDescription: "Open catalog access with standard non-contract pricing.",
  },
  {
    id: "tier1",
    name: "Reliable Auto Repair",
    label: "Tier 1 Shop",
    badge: "Commercial Bay Rate · 12% Off",
    discount: 0.12,
    multiplier: 0.88,
    typeDescription: "Certified repair shop contract with volume supply terms.",
  },
  {
    id: "tier2",
    name: "Metro Fleet Services",
    label: "Tier 2 Fleet",
    badge: "Municipal Fleet Contract · 20% Off",
    discount: 0.20,
    multiplier: 0.80,
    typeDescription: "High-volume municipal and commercial fleet account.",
  },
];

export const PRODUCT_CATALOG: Record<string, ProductCatalogItem> = {
  "BL-BRK-1042": {
    sku: "BL-BRK-1042",
    name: "Brake Pad Set",
    listPrice: 64.0,
    stockStatus: "IN STOCK · DALLAS HUB",
    inStock: true,
    category: "Brakes",
  },
  "BL-FLT-2007": {
    sku: "BL-FLT-2007",
    name: "Heavy-Duty Filter Case",
    listPrice: 54.0,
    stockStatus: "IN STOCK · DALLAS HUB",
    inStock: true,
    category: "Filters",
  },
  "BL-OIL-3011": {
    sku: "BL-OIL-3011",
    name: "5W-30 Synthetic Oil Drum",
    listPrice: 410.0,
    stockStatus: "SHIPS IN 2 DAYS",
    inStock: false,
    leadTime: "Dallas Central Hub",
    category: "Fluids",
  },
  "BL-BAT-4050": {
    sku: "BL-BAT-4050",
    name: "Heavy-Duty AGM Commercial Battery",
    listPrice: 195.0,
    stockStatus: "IN STOCK · DALLAS HUB",
    inStock: true,
    category: "Batteries",
  },
  "BL-ROT-1090": {
    sku: "BL-ROT-1090",
    name: "Heavy Vented Brake Rotor Set",
    listPrice: 120.0,
    stockStatus: "IN STOCK · DALLAS HUB",
    inStock: true,
    category: "Brakes",
  },
  "BL-PLG-5020": {
    sku: "BL-PLG-5020",
    name: "Iridium Spark Plugs (8-Pack)",
    listPrice: 78.0,
    stockStatus: "IN STOCK · DALLAS HUB",
    inStock: true,
    category: "Ignition",
  },
};

export const INITIAL_ORDER_TEXT = `BL-BRK-1042, 4\nBL-FLT-2007, 2\nBL-OIL-3011, 1`;

import brakesImg from "@/assets/categories/brakes.jpg";
import type { AccountTierId } from "@/lib/pricing";

export interface ContractPricingTier {
  id: AccountTierId;
  label: string;
  badge: string;
  unitPriceCents: number;
  discountPercentage: number;
  discountExplanation: string;
  note: string;
}

export interface ContractSampleProduct {
  sku: string;
  name: string;
  unitOfSale: string;
  fitmentNote: string;
  image: string;
  listPriceCents: number;
}

export const SAMPLE_CONTRACT_PRODUCT: ContractSampleProduct = {
  sku: "BL-BRK-1042",
  name: "Heavy-Duty Brake Pad Set",
  unitOfSale: "per set",
  fitmentNote: "Front Axle Set · Universal Commercial Fitment",
  image: brakesImg,
  listPriceCents: 6400,
};

export const CONTRACT_PRICING_TIERS: ContractPricingTier[] = [
  {
    id: "guest",
    label: "Guest",
    badge: "List Price",
    unitPriceCents: 6400,
    discountPercentage: 0,
    discountExplanation: "Standard catalog list price without contract discount.",
    note: "Open catalog access",
  },
  {
    id: "shop",
    label: "Repair shop",
    badge: "12% Off",
    unitPriceCents: 5632,
    discountPercentage: 12,
    discountExplanation: "12% commercial shop discount applied ($7.68 savings per set vs list price).",
    note: "Commercial bay rate",
  },
  {
    id: "fleet",
    label: "Fleet account",
    badge: "20% Off",
    unitPriceCents: 5120,
    discountPercentage: 20,
    discountExplanation: "20% volume contract discount applied ($12.80 savings per set vs list price).",
    note: "Fleet operations rate",
  },
];


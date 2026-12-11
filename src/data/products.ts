/**
 * Bayline Supply Product Catalog (Synthetic)
 * Labeled as sample data for concept demonstration.
 *
 * Brands: Vantro, Kestrel, Halden, Brightmoor
 * SKUs: BL-XXX-0000
 * Hub: Dallas Hub
 */

import brakesImg from "@/assets/categories/brakes.jpg";
import brakeRotorHeroImg from "@/assets/brake_rotor_hero.jpg";
import filtersImg from "@/assets/categories/filters.jpg";
import fluidsImg from "@/assets/categories/fluids.jpg";
import electricalImg from "@/assets/categories/electrical.jpg";

export type ProductCategory = "brakes" | "filters" | "fluids" | "electrical" | "belts" | (string & {});
export type StockStatus = "in_stock" | "ships_2_days" | "quote_only";
export type FictionalBrand = "Vantro" | "Kestrel" | "Halden" | "Brightmoor" | (string & {});

export interface ProductStock {
  status: StockStatus;
  hub: "Dallas Hub";
  quantityAvailable?: number;
}

export interface Product {
  id?: number;
  sku: string;
  name: string;
  brand: FictionalBrand;
  category: ProductCategory;
  categoryName?: string;
  fitment: string[]; // vehicle IDs or ["universal"]
  listPriceCents: number;
  packLabel: string;
  unitOfSale?: string;
  moq: number;
  stock: ProductStock;
  coreChargeCents?: number;
  supersedes?: string;
  image?: string;
  gallery?: string[];
  badge?: string;
  shortDescription?: string;
  description?: string;
  featured?: boolean;
}

export const PRODUCTS: Product[] = [
  {
    sku: "BL-BRK-1042",
    name: "Ceramic Brake Pad Set Front",
    brand: "Kestrel",
    category: "brakes",
    fitment: ["universal"],
    listPriceCents: 6400, // $64.00
    packLabel: "1 axle set",
    unitOfSale: "per set",
    moq: 1,
    stock: {
      status: "in_stock",
      hub: "Dallas Hub",
      quantityAvailable: 148,
    },
    image: brakesImg,
    description: "Low-dust ceramic compound designed for stop-and-go fleet vans and commercial delivery routes.",
  },
  {
    sku: "BL-BRK-1180",
    name: "Slotted Heavy-Duty Brake Rotor",
    brand: "Kestrel",
    category: "brakes",
    fitment: ["universal"],
    listPriceCents: 11800, // $118.00
    packLabel: "Single rotor",
    unitOfSale: "per rotor",
    moq: 1,
    stock: {
      status: "in_stock",
      hub: "Dallas Hub",
      quantityAvailable: 86,
    },
    image: brakeRotorHeroImg,
    description: "Directionally slotted heavy-duty cast rotor for high heat dissipation and reduced brake fade.",
  },
  {
    sku: "BL-FLT-2007",
    name: "Heavy-Duty Oil Filter Case of 12",
    brand: "Halden",
    category: "filters",
    fitment: ["universal"],
    listPriceCents: 5400, // $54.00
    packLabel: "Case of 12",
    unitOfSale: "per case",
    moq: 1,
    stock: {
      status: "in_stock",
      hub: "Dallas Hub",
      quantityAvailable: 310,
    },
    image: filtersImg,
    description: "Full synthetic media filters with silicone anti-drainback valves for heavy-duty commercial service.",
  },
  {
    sku: "BL-FLT-2031",
    name: "Commercial Cabin Air Filter",
    brand: "Halden",
    category: "filters",
    fitment: ["universal"],
    listPriceCents: 1850, // $18.50
    packLabel: "Box of 1",
    unitOfSale: "per unit",
    moq: 1,
    stock: {
      status: "in_stock",
      hub: "Dallas Hub",
      quantityAvailable: 195,
    },
    image: filtersImg,
    description: "Multi-layer electrostatic particulate cabin filter engineered for rapid bay replacement.",
  },
  {
    sku: "BL-OIL-3011",
    name: "5W-30 Full Synthetic Motor Oil",
    brand: "Brightmoor",
    category: "fluids",
    fitment: ["universal"],
    listPriceCents: 41000, // $410.00
    packLabel: "55-gal drum",
    unitOfSale: "per drum",
    moq: 1,
    stock: {
      status: "ships_2_days",
      hub: "Dallas Hub",
      quantityAvailable: 24,
    },
    image: fluidsImg,
    description: "Commercial grade full-synthetic motor oil meeting API SP specs for mixed fleet service.",
  },
  {
    sku: "BL-FLD-3045",
    name: "DOT 4 Heavy-Duty Brake Fluid",
    brand: "Brightmoor",
    category: "fluids",
    fitment: ["universal"],
    listPriceCents: 7800, // $78.00
    packLabel: "Case of 12 x 32 oz",
    unitOfSale: "per case",
    moq: 1,
    stock: {
      status: "in_stock",
      hub: "Dallas Hub",
      quantityAvailable: 112,
    },
    image: fluidsImg,
    description: "High-temperature glycol-based commercial brake fluid engineered for heavy fleet service.",
  },
  {
    sku: "BL-ELC-4120",
    name: "Reman Commercial Alternator 220A",
    brand: "Vantro",
    category: "electrical",
    fitment: ["universal"],
    listPriceCents: 18900, // $189.00
    coreChargeCents: 4000,
    packLabel: "Unit",
    unitOfSale: "each",
    moq: 1,
    stock: {
      status: "in_stock",
      hub: "Dallas Hub",
      quantityAvailable: 42,
    },
    image: electricalImg,
    description: "High-output remanufactured commercial alternator tested to 100% full-load electrical specs.",
  },
  {
    sku: "BL-ELC-4250",
    name: "Commercial Starter Motor 12V HD",
    brand: "Vantro",
    category: "electrical",
    fitment: ["universal"],
    listPriceCents: 21500, // $215.00
    packLabel: "Unit",
    unitOfSale: "each",
    moq: 1,
    stock: {
      status: "ships_2_days",
      hub: "Dallas Hub",
      quantityAvailable: 35,
    },
    image: electricalImg,
    description: "Heavy-duty high-torque gear reduction starter motor designed for commercial fleet duty cycles.",
  },
];

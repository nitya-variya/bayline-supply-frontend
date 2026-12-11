import { PRODUCTS } from "@/data/products";
import type {
  FictionalBrand,
  Product,
  ProductCategory,
  StockStatus,
} from "@/data/products";
import { decodeHtmlEntities } from "./categoryApi";
import { fetchWithTimeout } from "./fetchWithTimeout";

interface BackendProductPayload {
  id?: number;
  sku?: string;
  name?: string;
  brand?: string;
  category?: string;
  categoryName?: string;
  fitment?: string[];
  listPriceCents?: number;
  packLabel?: string;
  unitOfSale?: string;
  moq?: number;
  stock?: {
    status?: StockStatus;
    quantityAvailable?: number;
  };
  image?: string;
  gallery?: unknown[];
  badge?: string;
  shortDescription?: string;
  description?: string;
  coreChargeCents?: number;
  supersedes?: string;
  featured?: boolean;
}

const API_URL = import.meta.env.VITE_WORDPRESS_API_URL;

export interface PopularSectionMeta {
  eyebrow: string;
  heading: string;
  description: string;
}

export interface PopularProductsData {
  section: PopularSectionMeta;
  products: Product[];
}

export const DEFAULT_POPULAR_SECTION: PopularSectionMeta = {
  eyebrow: "POPULAR WITH REPAIR SHOPS",
  heading: "WHAT SHOPS REORDER MOST",
  description: "Find frequently ordered parts faster, with clear pricing and availability at a glance.",
};

export const CATEGORY_IMAGE_FALLBACKS: Record<string, string> = {
  brakes: "/images/products/brakes.jpg",
  filters: "/images/products/filters.jpg",
  fluids: "/images/products/fluids.jpg",
  "fluids-chemicals": "/images/products/fluids.jpg",
  electrical: "/images/products/electrical.png",
  "batteries-electrical": "/images/products/electrical.png",
  cooling: "/images/products/cooling.png",
  "belts-hoses-cooling": "/images/products/cooling.png",
  fleet: "/images/products/fleet.png",
  "fleet-heavy-duty": "/images/products/fleet.png",
};

export function getProductFallbackImage(category?: string, name?: string): string {
  const n = (name || "").toLowerCase();
  if (n.includes("rotor")) return "/images/products/brake_rotor_hero.jpg";
  if (n.includes("caliper")) return "/images/products/rotor_caliper.jpg";
  if (n.includes("spin-on") || n.includes("oil filter")) return "/images/products/oil_filter_install.jpg";
  if (n.includes("alternator") || n.includes("battery")) return "/images/products/electrical.jpg";
  if (n.includes("hose") || n.includes("thermostat")) return "/images/products/cooling.jpg";

  const catKey = (category || "brakes").toLowerCase();
  return CATEGORY_IMAGE_FALLBACKS[catKey] || "/images/products/brakes.jpg";
}

export function resolveProductImage(imgUrl?: string, category?: string, name?: string): string {
  if (imgUrl && imgUrl.trim() !== "") {
    return imgUrl;
  }
  return getProductFallbackImage(category, name);
}

function mapBackendProduct(p: BackendProductPayload): Product {
  const existing = PRODUCTS.find((item) => item.sku === p.sku);
  const resolvedPrimary = resolveProductImage(p.image, p.category, p.name) || existing?.image;
  const rawGallery: string[] = Array.isArray(p.gallery)
    ? p.gallery.filter((url: unknown): url is string => typeof url === "string" && url.trim() !== "")
    : [];
  const gallery =
    rawGallery.length > 0 ? rawGallery : resolvedPrimary ? [resolvedPrimary] : undefined;

  return {
    id: p.id,
    sku: p.sku || existing?.sku || `BL-WC-${p.id ?? "unknown"}`,
    name: decodeHtmlEntities(p.name || existing?.name || "Automotive Component"),
    brand: (p.brand || existing?.brand || "Bayline Pro") as FictionalBrand,
    category: (p.category || existing?.category || "brakes") as ProductCategory,
    categoryName: decodeHtmlEntities(p.categoryName || ""),
    fitment:
      Array.isArray(p.fitment) && p.fitment.length > 0
        ? p.fitment
        : existing?.fitment || ["universal"],
    listPriceCents:
      typeof p.listPriceCents === "number" && p.listPriceCents > 0
        ? p.listPriceCents
        : existing?.listPriceCents || 6400,
    packLabel: p.packLabel || existing?.packLabel || "Box of 1",
    unitOfSale: p.unitOfSale || existing?.unitOfSale || "per unit",
    moq: typeof p.moq === "number" && p.moq > 0 ? p.moq : existing?.moq || 1,
    stock: {
      status: p.stock?.status || existing?.stock?.status || "in_stock",
      hub: "Dallas Hub",
      quantityAvailable: p.stock?.quantityAvailable ?? existing?.stock?.quantityAvailable ?? 50,
    },
    image: resolvedPrimary,
    gallery,
    badge: p.badge || existing?.badge,
    shortDescription: decodeHtmlEntities(p.shortDescription || existing?.description || ""),
    description: decodeHtmlEntities(p.description || existing?.description || ""),
    coreChargeCents: p.coreChargeCents || existing?.coreChargeCents,
    supersedes: p.supersedes || existing?.supersedes,
    featured: !!p.featured,
  };
}

/**
 * Fetch popular WooCommerce products and section headings for the homepage.
 */
export async function getPopularProducts(limit: number = 50): Promise<PopularProductsData> {
  try {
    const response = await fetchWithTimeout(`${API_URL}/bayline/v1/products?limit=${limit}`, 3500);
    if (!response.ok) {
      return { section: DEFAULT_POPULAR_SECTION, products: PRODUCTS };
    }

    const data = await response.json();
    const rawList: BackendProductPayload[] = Array.isArray(data)
      ? data
      : Array.isArray(data?.products)
      ? data.products
      : [];
    const section: PopularSectionMeta = Array.isArray(data)
      ? DEFAULT_POPULAR_SECTION
      : {
          eyebrow: decodeHtmlEntities(data?.section?.eyebrow || DEFAULT_POPULAR_SECTION.eyebrow),
          heading: decodeHtmlEntities(data?.section?.heading || DEFAULT_POPULAR_SECTION.heading),
          description: decodeHtmlEntities(data?.section?.description || DEFAULT_POPULAR_SECTION.description),
        };

    if (rawList.length === 0) {
      return { section, products: PRODUCTS };
    }

    const mappedProducts: Product[] = rawList.map(mapBackendProduct);

    return {
      section,
      products: mappedProducts,
    };
  } catch (error) {
    console.warn("Unable to fetch WooCommerce products, using catalog fallback:", error);
    return { section: DEFAULT_POPULAR_SECTION, products: PRODUCTS };
  }
}

/**
 * Backwards-compatible helper returning just the list of products.
 */
export async function getProducts(limit: number = 50): Promise<Product[]> {
  const result = await getPopularProducts(limit);
  return result.products;
}

/**
 * Fetch a single product by SKU, ID, or slug, with fallback to list and local dataset.
 */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();

  // 1. Direct fetch from single product endpoint
  try {
    const res = await fetchWithTimeout(`${API_URL}/bayline/v1/products/${encodeURIComponent(slug)}`, 3000);
    if (res.ok) {
      const p = await res.json();
      return mapBackendProduct(p);
    }
  } catch {
    // Fall through to list search
  }

  // 2. Search in product catalog list
  try {
    const products = await getProducts(100);
    const found = products.find(
      (p) =>
        p.sku.toLowerCase() === normalized ||
        p.id?.toString() === normalized ||
        p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") === normalized
    );
    if (found) return found;
  } catch (err) {
    console.warn("Error fetching product by slug from API, checking fallback:", err);
  }

  // 3. Fallback check against static PRODUCTS
  const fallback = PRODUCTS.find(
    (p) =>
      p.sku.toLowerCase() === normalized ||
      p.id?.toString() === normalized ||
      p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") === normalized
  );

  return fallback || null;
}

import brakesImg from "@/assets/categories/brakes.jpg";
import filtersImg from "@/assets/categories/filters.jpg";
import fluidsImg from "@/assets/categories/fluids.jpg";
import electricalImg from "@/assets/categories/electrical.jpg";
import coolingImg from "@/assets/categories/cooling.jpg";
import fleetImg from "@/assets/categories/fleet.jpg";

export interface CategoryItemData {
  id: number;
  name: string;
  slug: string;
  description: string;
  count: number;
  image: string;
  url: string;
}

export interface CategorySectionData {
  eyebrow: string;
  heading: string;
  description: string;
}

export interface CategoryApiResponse {
  section: CategorySectionData;
  categories: CategoryItemData[];
}

export function decodeHtmlEntities(str: string): string {
  if (!str) return str;
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ");
}

export const FALLBACK_CATEGORIES: CategoryApiResponse = {
  section: {
    eyebrow: "SHOP BY CATEGORY",
    heading: "PARTS STOCKED FOR IMMEDIATE DISPATCH",
    description:
      "Access our complete catalog of commercial-grade components with verified fitment and live Dallas Hub availability.",
  },
  categories: [
    {
      id: 1,
      name: "Brakes",
      slug: "brakes",
      description: "Ceramic pads, rotors, drums, and hardware",
      count: 48,
      image: brakesImg,
      url: "/shop?category=brakes",
    },
    {
      id: 2,
      name: "Filters",
      slug: "filters",
      description: "Oil, air, cabin, and fuel filters",
      count: 32,
      image: filtersImg,
      url: "/shop?category=filters",
    },
    {
      id: 3,
      name: "Fluids & Chemicals",
      slug: "fluids-chemicals",
      description: "Commercial lubricants, fluids, and coolants",
      count: 24,
      image: fluidsImg,
      url: "/shop?category=fluids",
    },
    {
      id: 4,
      name: "Batteries & Electrical",
      slug: "batteries-electrical",
      description: "Alternators, starters, and AGM batteries",
      count: 18,
      image: electricalImg,
      url: "/shop?category=electrical",
    },
    {
      id: 5,
      name: "Belts & Cooling",
      slug: "belts-hoses-cooling",
      description: "Serpentine belts, tensioners, and water pumps",
      count: 29,
      image: coolingImg,
      url: "/shop?category=belts",
    },
    {
      id: 6,
      name: "Fleet & Heavy-Duty",
      slug: "fleet-heavy-duty",
      description: "Severe-duty axle kits and commercial hardware",
      count: 41,
      image: fleetImg,
      url: "/shop",
    },
  ],
};

import { fetchWithTimeout } from "./fetchWithTimeout";

const API_URL = import.meta.env.VITE_WORDPRESS_API_URL;

export async function getCategories(): Promise<CategoryApiResponse> {
  try {
    const response = await fetchWithTimeout(`${API_URL}/bayline/v1/categories`, 3500);
    if (!response.ok) {
      return FALLBACK_CATEGORIES;
    }
    const data: CategoryApiResponse = await response.json();
    return {
      section: {
        eyebrow: decodeHtmlEntities(data.section?.eyebrow ?? FALLBACK_CATEGORIES.section.eyebrow),
        heading: decodeHtmlEntities(data.section?.heading ?? FALLBACK_CATEGORIES.section.heading),
        description: decodeHtmlEntities(data.section?.description ?? FALLBACK_CATEGORIES.section.description),
      },
      categories: (data.categories ?? []).map((cat) => ({
        ...cat,
        name: decodeHtmlEntities(cat.name),
        description: decodeHtmlEntities(cat.description),
      })),
    };
  } catch (error) {
    console.warn("Unable to fetch categories from WordPress (cold start or offline), using fallback:", error);
    return FALLBACK_CATEGORIES;
  }
}

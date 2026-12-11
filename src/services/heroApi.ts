import slideWarehouse from "@/assets/hero/slide_parts_warehouse.jpg";
import slideBay from "@/assets/hero/slide_service_bay.jpg";
import slideDistribution from "@/assets/hero/slide_parts_distribution.jpg";
import slideFleet from "@/assets/hero/slide_fleet_maintenance.jpg";

export interface HeroSlide {
  id: number;
  image: string;
  label: string;
}

export interface HeroData {
  eyebrow: string;
  heading: string;
  description: string;
  slides: HeroSlide[];
}

import { decodeHtmlEntities } from "./categoryApi";
import { fetchWithTimeout } from "./fetchWithTimeout";

export const FALLBACK_HERO: HeroData = {
  eyebrow: "COMMERCIAL AUTOMOTIVE PARTS",
  heading: "KEEPING WORK TRUCKS AND FLEETS MOVING.",
  description:
    "Direct distribution of commercial brakes, heavy-duty filtration, and electrical assemblies. Contract pricing for repair shops and fleet operators.",
  slides: [
    {
      id: 1,
      image: slideWarehouse,
      label: "Dallas Distribution Hub – Same-Day Commercial Staging",
    },
    {
      id: 2,
      image: slideBay,
      label: "Commercial Repair Bay Delivery Routes",
    },
    {
      id: 3,
      image: slideDistribution,
      label: "High-Velocity OEM Cross-Reference Warehouse",
    },
    {
      id: 4,
      image: slideFleet,
      label: "Municipal & Commercial Fleet Maintenance Supply",
    },
  ],
};

const API_URL = import.meta.env.VITE_WORDPRESS_API_URL;

export async function getHero(): Promise<HeroData> {
  try {
    const response = await fetchWithTimeout(`${API_URL}/bayline/v1/hero`, 3500);
    if (!response.ok) {
      return FALLBACK_HERO;
    }
    const data: HeroData = await response.json();
    return {
      eyebrow: decodeHtmlEntities(data.eyebrow ?? FALLBACK_HERO.eyebrow),
      heading: decodeHtmlEntities(data.heading ?? FALLBACK_HERO.heading),
      description: decodeHtmlEntities(data.description ?? FALLBACK_HERO.description),
      slides: (data.slides ?? []).map((slide) => ({
        ...slide,
        label: decodeHtmlEntities(slide.label),
      })),
    };
  } catch (error) {
    console.warn("Unable to fetch hero from WordPress (cold start or offline), using fallback:", error);
    return FALLBACK_HERO;
  }
}

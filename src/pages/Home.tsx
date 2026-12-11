import HeroSearch from "@/components/home/HeroSearch";
import { ShopByVehicle } from "@/components/home/ShopByVehicle";
import CategoriesSection from "@/components/home/CategoriesSection";
import { TopReorders } from "@/components/home/TopReorders";
import { ProductLines } from "@/components/home/ProductLines";
import { VolumePricing } from "@/components/home/VolumePricing";
import { RoiCalculator } from "@/components/home/RoiCalculator";
import ConnectedOperationsSection from "@/components/home/connectedOperations/ConnectedOperationsSection";
import TryPortalSection from "@/components/home/portal/TryPortalSection";
import BrandTicker from "@/components/home/BrandTicker";
import ShopTestimonials from "@/components/home/ShopTestimonials";
import { BuyingGuides } from "@/components/home/BuyingGuides";
import { FaqSection } from "@/components/home/FaqSection";
import { ClosingCta } from "@/components/home/ClosingCta";

export default function Home() {
  return (
    <>
      {/* 1. Full-screen hero with integrated part + vehicle search */}
      <HeroSearch />

      {/* 2. Fleet vehicle quick-select grid */}
      <ShopByVehicle />

      {/* 3. Shop By Commercial Category */}
      <CategoriesSection />

      {/* 4. What Shops Reorder Most (Dynamic WooCommerce Catalog) */}
      <TopReorders />

      {/* 5. Three Commercial Grades Matrix */}
      <ProductLines />

      {/* 6. Interactive Contract Tier & Volume Pricing Simulator */}
      <VolumePricing />

      {/* 7. Interactive Fleet Annual ROI & Cost-Savings Calculator */}
      <RoiCalculator />

      {/* 8. Connected Operations Workflow */}
      <ConnectedOperationsSection />

      {/* 9. Interactive Multi-SKU Quick Order Pad Simulator */}
      <TryPortalSection />

      {/* 10. OEM & Tier-1 Manufacturer Brands */}
      <BrandTicker />

      {/* 11. Verified Commercial Fleet Reviews */}
      <ShopTestimonials />

      {/* 12. Technical Buying & Fleet Service Guides */}
      <BuyingGuides />

      {/* 13. Commercial Buyer FAQ */}
      <FaqSection />

      {/* 14. Wholesale Commercial Account CTA */}
      <ClosingCta />
    </>
  );
}

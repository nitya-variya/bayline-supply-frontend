import React from "react";
import styles from "./BrandTicker.module.scss";

interface BrandItem {
  name: string;
  category: string;
  origin: string;
}

const BRANDS: BrandItem[] = [
  { name: "KESTREL", category: "Fleet Friction & Rotors", origin: "OEM Spec" },
  { name: "HALDEN", category: "Severe-Duty Filtration", origin: "ISO 9001" },
  { name: "VANTRO", category: "Commercial Rotating Electric", origin: "100% Tested" },
  { name: "BRIGHTMOOR", category: "Commercial Synthetic Fluids", origin: "API SP Certified" },
  { name: "BOSCH COMMERCIAL", category: "Sensors & Fuel Systems", origin: "Tier-1 OEM" },
  { name: "BENDIX", category: "Commercial Air Brake Systems", origin: "DOT Compliant" },
  { name: "GATES HEAVY-DUTY", category: "Fleet Belt & Cooling Systems", origin: "Fleet Grade" },
  { name: "DENSO COMMERCIAL", category: "Alternators & Starters", origin: "Heavy Duty" },
];

export const BrandTicker: React.FC = () => {
  return (
    <section className={styles.brandSection} aria-label="Commercial Manufacturer Brands">
      <div className={styles.container}>
        <div className={styles.header}>
          <span className={styles.eyebrow}>OEM & TIER-1 COMMERCIAL MANUFACTURERS</span>
          <p className={styles.subtext}>
            Direct distribution agreements with verified heavy-duty parts manufacturers.
          </p>
        </div>

        <div className={styles.brandGrid}>
          {BRANDS.map((brand, idx) => (
            <div key={idx} className={styles.brandCard}>
              <div className={styles.brandName}>{brand.name}</div>
              <div className={styles.brandCategory}>{brand.category}</div>
              <span className={styles.brandTag}>{brand.origin}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BrandTicker;

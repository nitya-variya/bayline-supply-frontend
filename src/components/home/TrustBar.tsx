import React from "react";
import { Truck, ShieldCheck, Percent, RotateCcw } from "lucide-react";
import styles from "./TrustBar.module.scss";

interface TrustPillar {
  id: string;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}

const PILLARS: TrustPillar[] = [
  {
    id: "dispatch",
    icon: <Truck size={22} strokeWidth={1.75} aria-hidden="true" />,
    title: "Same-Day Dispatch",
    subtitle: "4 PM CT Dallas Hub",
  },
  {
    id: "fitment",
    icon: <ShieldCheck size={22} strokeWidth={1.75} aria-hidden="true" />,
    title: "OEM Verified Fit",
    subtitle: "VIN & spec matched",
  },
  {
    id: "pricing",
    icon: <Percent size={22} strokeWidth={1.75} aria-hidden="true" />,
    title: "B2B Contract Tiers",
    subtitle: "Up to 20% + bulk breaks",
  },
  {
    id: "core-credit",
    icon: <RotateCcw size={22} strokeWidth={1.75} aria-hidden="true" />,
    title: "24h Core Credit",
    subtitle: "Prepaid core returns",
  },
];

export const TrustBar: React.FC = () => {
  return (
    <section
      className={styles.trustBarSection}
      aria-label="Commercial Logistics and Service Commitments"
    >
      <div className={styles.container}>
        <ul className={styles.rail}>
          {PILLARS.map((pillar) => (
            <li key={pillar.id} className={styles.item}>
              <div className={styles.iconTile}>{pillar.icon}</div>
              <div className={styles.copy}>
                <h3 className={styles.title}>{pillar.title}</h3>
                <p className={styles.subtitle}>{pillar.subtitle}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default TrustBar;

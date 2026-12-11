import type { FC } from "react";
import { Link } from "react-router-dom";
import { Layers, Activity, ShieldCheck, Volume2 } from "lucide-react";
import { formatMoney } from "@/lib/money";
import { priceFor } from "@/lib/pricing";
import { useAccount } from "@/context/AccountContext";
import { SectionHeader } from "@/components/ui/SectionHeader";
import styles from "./ProductLines.module.scss";

interface GradeConfig {
  id: "value" | "pro" | "fleet";
  name: string;
  bestFor: string;
  listBaseCents: number;
  isPro?: boolean;
  image: string;
  imageAlt: string;
  badgeTag: string;
  specs: {
    material: string;
    life: string;
    warranty: string;
    noise: string;
  };
}

const GRADES: GradeConfig[] = [
  {
    id: "value",
    name: "Value",
    bestFor: "Everyday jobs",
    listBaseCents: 4800,
    image:
      "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Value semi-metallic automotive brake pads and standard rotor assembly",
    badgeTag: "Daily Service",
    specs: {
      material: "Semi-Metallic friction formulation",
      life: "25,000 – 35,000 miles (sample)",
      warranty: "12-month commercial warranty (sample)",
      noise: "Standard multi-layer steel shims",
    },
  },
  {
    id: "pro",
    name: "Pro",
    bestFor: "Most ordered by shops",
    listBaseCents: 6400,
    isPro: true,
    image:
      "https://images.unsplash.com/photo-1600705722908-bab1e61c0b4d?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Pro low-dust ceramic brake pads and slotted rotor kit",
    badgeTag: "Shop Standard",
    specs: {
      material: "Low-dust ceramic formulation",
      life: "45,000 – 60,000 miles (sample)",
      warranty: "24-month commercial warranty (sample)",
      noise: "Vulcanized rubber-backed dual shims",
    },
  },
  {
    id: "fleet",
    name: "Fleet-Grade",
    bestFor: "High-mileage vans and trucks",
    listBaseCents: 8800,
    image:
      "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Fleet-grade severe-duty carbon-metallic commercial caliper and rotor assembly",
    badgeTag: "Severe Duty",
    specs: {
      material: "Severe-duty carbon-metallic blend",
      life: "70,000+ heavy-cycle miles (sample)",
      warranty: "36-month commercial fleet terms (sample)",
      noise: "Heavy-duty mechanical retention pins",
    },
  },
];

export const ProductLines: FC = () => {
  const { account, tierMeta } = useAccount();

  return (
    <section
      id="product-lines"
      className={styles.productLinesSection}
      aria-label="Commercial Product Lines and Grades"
    >
      <div className={styles.container}>
        <SectionHeader
          eyebrow="CHOOSE YOUR GRADE"
          title="THREE GRADES. ONE ORDER FORM."
          description="Tailor friction materials and durability specs to your customer profiles and duty cycles."
        />

        <div className={styles.cardsGrid}>
          {GRADES.map((grade) => {
            const currentPriceCents = priceFor(grade.listBaseCents, account, 1);

            return (
              <div
                key={grade.id}
                className={`${styles.gradeCard} ${
                  grade.isPro ? styles.proCard : ""
                }`}
              >
                {/* Visual Tactile Photography Banner */}
                <div className={styles.imageBanner}>
                  <img
                    src={grade.image}
                    alt={grade.imageAlt}
                    loading="lazy"
                    width={600}
                    height={320}
                  />
                  <div className={styles.imageGradient} aria-hidden="true" />
                  <span className={styles.gradeBadgeTag}>{grade.badgeTag}</span>
                  {grade.isPro && (
                    <span className={styles.proBadge}>Most ordered</span>
                  )}
                </div>

                <div className={styles.cardBody}>
                  <div>
                    <div className={styles.cardHeader}>
                      <h3 className={styles.gradeName}>{grade.name}</h3>
                      <p className={styles.bestForLine}>{grade.bestFor}</p>

                      <div className={styles.priceCallout}>
                        <span className={styles.fromLabel}>from</span>
                        <span className={styles.priceValue}>
                          {formatMoney(currentPriceCents)}
                        </span>
                        {account !== "guest" && (
                          <span className={styles.accountTierTag}>
                            ({tierMeta.shortLabel})
                          </span>
                        )}
                      </div>
                    </div>

                  {/* 4-Row Specs Comparison */}
                  <div className={styles.specsList}>
                    <div className={styles.specRow}>
                      <div className={styles.specIconWrapper}>
                        <Layers size={16} strokeWidth={1.5} aria-hidden="true" />
                      </div>
                      <div className={styles.specContent}>
                        <span className={styles.specLabel}>Material</span>
                        <span className={styles.specValue}>
                          {grade.specs.material}
                        </span>
                      </div>
                    </div>

                    <div className={styles.specRow}>
                      <div className={styles.specIconWrapper}>
                        <Activity size={16} strokeWidth={1.5} aria-hidden="true" />
                      </div>
                      <div className={styles.specContent}>
                        <span className={styles.specLabel}>
                          Typical Service Life (sample)
                        </span>
                        <span className={styles.specValue}>
                          {grade.specs.life}
                        </span>
                      </div>
                    </div>

                    <div className={styles.specRow}>
                      <div className={styles.specIconWrapper}>
                        <ShieldCheck size={16} strokeWidth={1.5} aria-hidden="true" />
                      </div>
                      <div className={styles.specContent}>
                        <span className={styles.specLabel}>Warranty (sample)</span>
                        <span className={styles.specValue}>
                          {grade.specs.warranty}
                        </span>
                      </div>
                    </div>

                    <div className={styles.specRow}>
                      <div className={styles.specIconWrapper}>
                        <Volume2 size={16} strokeWidth={1.5} aria-hidden="true" />
                      </div>
                      <div className={styles.specContent}>
                        <span className={styles.specLabel}>Noise Level</span>
                        <span className={styles.specValue}>
                          {grade.specs.noise}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className={styles.cardFooter}>
                  <Link
                    to={`/shop?category=brakes&grade=${grade.id}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      minHeight: "44px",
                      padding: "0 20px",
                      borderRadius: "var(--radius)",
                      fontFamily: "var(--font-body)",
                      fontWeight: 700,
                      fontSize: "0.875rem",
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                      textDecoration: "none",
                      backgroundColor: grade.isPro
                        ? "var(--orange-500)"
                        : "var(--white)",
                      color: "var(--navy-900)",
                      border: grade.isPro
                        ? "1px solid var(--orange-500)"
                        : "1px solid var(--navy-900)",
                    }}
                  >
                    Shop brake pads
                  </Link>
                </div>
              </div>
            </div>
            );
          })}
        </div>

        <p className={styles.footnote}>
          All specifications are sample data for this demo.
        </p>
      </div>
    </section>
  );
};

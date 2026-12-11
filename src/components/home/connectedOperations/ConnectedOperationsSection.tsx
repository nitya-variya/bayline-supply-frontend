import type { FC } from "react";
import { Search, ShoppingCart, CheckCircle2 } from "lucide-react";
import styles from "./ConnectedOperationsSection.module.scss";

interface StepItem {
  number: string;
  badge: string;
  title: string;
  description: string;
  icon: typeof Search;
  detail: string;
  image: string;
  imageAlt: string;
}

const STEPS: StepItem[] = [
  {
    number: "01",
    badge: "STEP 1",
    title: "Find Your Parts",
    description:
      "Search by product name, SKU, or category across commercial brakes, filters, fluids, and electrical assemblies.",
    icon: Search,
    detail: "Search by part number, OEM SKU, or category",
    image:
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80",
    imageAlt: "Technician searching digital catalog and verifying parts fitment",
  },
  {
    number: "02",
    badge: "STEP 2",
    title: "Review Your Order",
    description:
      "Confirm quantities, wholesale prices, and available stock information directly in your cart before checkout.",
    icon: ShoppingCart,
    detail: "Transparent wholesale prices & stock check",
    image:
      "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=600&q=80",
    imageAlt: "Quality inspection and order verification of commercial automotive parts",
  },
  {
    number: "03",
    badge: "STEP 3",
    title: "Place Your Order",
    description:
      "Complete checkout quickly and receive immediate order confirmation with itemized details for your records.",
    icon: CheckCircle2,
    detail: "Fast commercial checkout & confirmation",
    image:
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80",
    imageAlt: "Dallas distribution staging and expedited dispatch to service bays",
  },
];

export default function ConnectedOperationsSection(): ReturnType<FC> {
  return (
    <section
      className={styles.howItWorksSection}
      id="how-it-works"
      aria-label="From Part Search to Checkout"
    >
      <div className={styles.sectionContainer}>
        {/* Section Header */}
        <div className={styles.headerContent}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowDot} aria-hidden="true" />
            <span>HOW ORDERING WORKS</span>
          </div>

          <h2 className={styles.heading}>FROM PART SEARCH TO CHECKOUT</h2>

          {/* Bay Line Motif */}
          <div className={styles.bayLineMotif} aria-hidden="true">
            <div className={styles.solidLine} />
            <div className={styles.accentDash} />
            <div className={styles.hairline} />
          </div>

          <p className={styles.description}>
            A straightforward wholesale ordering process designed for busy
            repair shops and commercial fleet buyers.
          </p>
        </div>

        {/* 3-Step Process Grid */}
        <div className={styles.stepsGrid} role="list" aria-label="Shopping steps">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className={styles.stepCard}
                role="listitem"
              >
                <div className={styles.stepImageFrame}>
                  <img
                    src={step.image}
                    alt={step.imageAlt}
                    loading="lazy"
                    width={480}
                    height={240}
                  />
                  <div className={styles.stepImageOverlay} aria-hidden="true" />
                  <span className={styles.stepBadge}>{step.badge}</span>
                  <span className={styles.stepNumberBadge} aria-hidden="true">
                    {step.number}
                  </span>
                </div>

                <div className={styles.stepBody}>
                  <div className={styles.iconWrapper} aria-hidden="true">
                    <Icon size={20} strokeWidth={1.75} />
                  </div>

                  <h3 className={styles.stepTitle}>{step.title}</h3>
                  <p className={styles.stepDesc}>{step.description}</p>

                  <div className={styles.stepFooterNote}>
                    <span className={styles.footerDot} aria-hidden="true" />
                    <span>{step.detail}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

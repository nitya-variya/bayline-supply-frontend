import type { FC } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import styles from "./ClosingCta.module.scss";

export const ClosingCta: FC = () => {
  return (
    <section
      className={styles.closingCtaSection}
      aria-label="Wholesale Shopping Call to Action"
    >
      <div className={styles.container}>
        <div className={styles.ctaCard}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowDot} aria-hidden="true" />
            <span>BUILT FOR YOUR BUSINESS</span>
          </div>

          <h2 className={styles.heading}>
            YOUR PARTS. YOUR BUSINESS. ONE PLACE.
          </h2>

          {/* Bay Line Motif */}
          <div className={styles.bayLineMotif} aria-hidden="true">
            <div className={styles.solidLine} />
            <div className={styles.accentDash} />
            <div className={styles.hairline} />
          </div>

          <p className={styles.description}>
            Find the automotive parts you need and manage your wholesale orders
            through one convenient shopping experience.
          </p>

          <div className={styles.buttonRow}>
            <Link to="/shop" className={styles.primaryBtn}>
              <span>Shop All Parts</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>

            <Link to="/account" className={styles.secondaryBtn}>
              <span>Create a Wholesale Account</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

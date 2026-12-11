import { useMemo } from "react";
import type { FC } from "react";
import { ArrowRight } from "lucide-react";
import { formatMoney } from "@/lib/money";
import { useAccount } from "@/context/AccountContext";
import type { AccountTierId } from "@/lib/pricing";
import {
  SAMPLE_CONTRACT_PRODUCT,
  CONTRACT_PRICING_TIERS,
} from "@/data/contractPricingData";
import styles from "./VolumePricing.module.scss";

export const VolumePricing: FC = () => {
  const { account, setAccount } = useAccount();
  const selectedTierId: AccountTierId = account || "shop";

  const activeTier = useMemo(() => {
    return (
      CONTRACT_PRICING_TIERS.find((t) => t.id === selectedTierId) ||
      CONTRACT_PRICING_TIERS[1]
    );
  }, [selectedTierId]);

  const handleSelectTier = (tierId: AccountTierId) => {
    setAccount(tierId);
  };

  return (
    <section
      id="contract-pricing"
      className={styles.contractPricingSection}
      aria-label="Instant B2B Contract Pricing"
    >
      <div className={styles.container}>
        <div className={styles.twoColumnGrid}>
          {/* Left Column: Core Benefit & Explanation */}
          <div className={styles.leftColumn}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              <span>PRICING THAT FITS YOUR BUSINESS</span>
            </div>

            <h2 className={styles.heading}>YOUR ACCOUNT. YOUR PRICING.</h2>

            {/* Signature Bayline Line Motif */}
            <div className={styles.bayLineMotif} aria-hidden="true">
              <div className={styles.solidLine} />
              <div className={styles.accentDash} />
              <div className={styles.hairline} />
            </div>

            <p className={styles.description}>
              See your negotiated parts pricing upfront, so your team can order
              with confidence and know what each part costs.
            </p>

            {/* Three Concise Benefits with subtle separators */}
            <div
              className={styles.benefitsList}
              role="list"
              aria-label="Contract pricing benefits"
            >
              <div className={styles.benefitItem} role="listitem">
                <span className={styles.benefitIndex} aria-hidden="true">
                  01
                </span>
                <span className={styles.benefitText}>
                  Account-specific pricing
                </span>
              </div>
              <div className={styles.benefitItem} role="listitem">
                <span className={styles.benefitIndex} aria-hidden="true">
                  02
                </span>
                <span className={styles.benefitText}>
                  Clear unit prices before checkout
                </span>
              </div>
              <div className={styles.benefitItem} role="listitem">
                <span className={styles.benefitIndex} aria-hidden="true">
                  03
                </span>
                <span className={styles.benefitText}>
                  Consistent pricing across repeat orders
                </span>
              </div>
            </div>

            {/* Restrained CTA Link to Try the Portal */}
            <div className={styles.ctaWrapper}>
              <a href="#portal-demo" className={styles.exploreLink}>
                <span>Explore the ordering experience</span>
                <ArrowRight size={15} strokeWidth={2} className={styles.arrow} aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right Column: Focused Pricing Comparison Panel */}
          <div className={styles.rightColumn}>
            <div
              className={styles.pricingPanel}
              role="region"
              aria-label="Sample product contract price comparison"
            >
              {/* Product Context Header */}
              <div className={styles.panelProductHeader}>
                <div className={styles.productThumbnail}>
                  <img
                    src={SAMPLE_CONTRACT_PRODUCT.image}
                    alt={SAMPLE_CONTRACT_PRODUCT.name}
                    width={48}
                    height={48}
                    loading="lazy"
                  />
                </div>
                <div className={styles.productMeta}>
                  <span className={styles.productSku}>
                    SKU: {SAMPLE_CONTRACT_PRODUCT.sku}
                  </span>
                  <h3 className={styles.productName}>
                    {SAMPLE_CONTRACT_PRODUCT.name}
                  </h3>
                  <span className={styles.productFitment}>
                    {SAMPLE_CONTRACT_PRODUCT.fitmentNote}
                  </span>
                </div>
              </div>

              {/* Active Displayed Price Callout */}
              <div className={styles.activePriceBanner}>
                <div className={styles.activePriceLabelRow}>
                  <span className={styles.activeAccountLabel}>
                    {activeTier.label} pricing
                  </span>
                  {activeTier.discountPercentage > 0 ? (
                    <span className={styles.discountBadge}>
                      Save {activeTier.discountPercentage}%
                    </span>
                  ) : (
                    <span className={styles.listBadge}>Standard Catalog</span>
                  )}
                </div>

                <div className={styles.activePriceRow}>
                  <span className={styles.activePrice}>
                    {formatMoney(activeTier.unitPriceCents)}
                  </span>
                  <span className={styles.activePriceUnit}>
                    /{SAMPLE_CONTRACT_PRODUCT.unitOfSale}
                  </span>
                  {activeTier.id !== "guest" && (
                    <span
                      className={styles.activePriceStruck}
                      title="Standard List Price"
                    >
                      {formatMoney(SAMPLE_CONTRACT_PRODUCT.listPriceCents)}
                    </span>
                  )}
                </div>

                <p className={styles.activeDiscountExplanation}>
                  {activeTier.discountExplanation}
                </p>
              </div>

              {/* Three Account Options Selection List */}
              <div
                className={styles.tierOptionsList}
                role="radiogroup"
                aria-label="Select account type to compare pricing"
              >
                {CONTRACT_PRICING_TIERS.map((tier) => {
                  const isSelected = selectedTierId === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      tabIndex={0}
                      className={`${styles.tierOptionBtn} ${
                        isSelected ? styles.tierOptionSelected : ""
                      }`}
                      onClick={() => handleSelectTier(tier.id)}
                    >
                      <div
                        className={styles.tierRadioIndicator}
                        aria-hidden="true"
                      >
                        <span className={styles.radioInnerDot} />
                      </div>

                      <div className={styles.tierInfo}>
                        <div className={styles.tierNameRow}>
                          <span className={styles.tierName}>{tier.label}</span>
                          {tier.discountPercentage > 0 ? (
                            <span className={styles.tierDiscountTag}>
                              {tier.discountPercentage}% discount
                            </span>
                          ) : (
                            <span className={styles.tierBaseTag}>
                              List price
                            </span>
                          )}
                        </div>
                        <span className={styles.tierSubtext}>{tier.note}</span>
                      </div>

                      <div className={styles.tierPriceCol}>
                        <span className={styles.tierPriceVal}>
                          {formatMoney(tier.unitPriceCents)}
                        </span>
                        <span className={styles.tierPriceUnit}>
                          /{SAMPLE_CONTRACT_PRODUCT.unitOfSale}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Mandatory Illustrative Disclaimer Note */}
              <div className={styles.panelFooter}>
                <p className={styles.disclaimerNote}>
                  Sample pricing for demonstration purposes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

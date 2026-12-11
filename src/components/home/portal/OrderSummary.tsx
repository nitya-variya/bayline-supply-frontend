import React from "react";
import type { AccountTier, OrderCalculationSummary } from "./types";
import { formatCurrency } from "./portalUtils";
import { ShoppingCart, Send, Percent, ShieldCheck } from "lucide-react";
import styles from "./TryPortalSection.module.scss";

interface OrderSummaryProps {
  summary: OrderCalculationSummary;
  activeTier: AccountTier;
  onAddToCart: () => void;
  onRequestQuote: () => void;
  feedbackMessage: string | null;
}

export const OrderSummary: React.FC<OrderSummaryProps> = ({
  summary,
  activeTier,
  onAddToCart,
  onRequestQuote,
  feedbackMessage,
}) => {
  return (
    <div className={styles.orderSummaryContainer}>
      {/* Tier Benefits Banner */}
      {activeTier.discount > 0 && (
        <div className={styles.tierBanner}>
          <div className={styles.tierBannerContent}>
            <Percent size={15} strokeWidth={1.75} className={styles.tierBannerIcon} />
            <div className={styles.tierBannerText}>
              <strong>{activeTier.name} ({activeTier.label})</strong>
              <span> · {summary.discountPercent}% contract rate active. You save {formatCurrency(summary.discountAmount)}.</span>
            </div>
          </div>
          <span className={styles.savingsPill}>
            -{summary.discountPercent}% APPLIED
          </span>
        </div>
      )}

      {/* Summary Financials */}
      <div className={styles.financialsRow}>
        <div className={styles.itemsSummary}>
          <span className={styles.itemCountText}>
            {summary.itemCount} {summary.itemCount === 1 ? "Line Item" : "Line Items"} ({summary.totalUnits} Units Total)
          </span>
          <span className={styles.deliveryNote}>
            <ShieldCheck size={14} className={styles.guaranteeIcon} />
            Same-day dispatch for all Dallas Hub items
          </span>
        </div>

        <div className={styles.totalsGroup}>
          {summary.discountAmount > 0 && (
            <div className={styles.listSubtotalLine}>
              <span className={styles.listSubtotalLabel}>List Retail Subtotal:</span>
              <span className={styles.listSubtotalValue}>
                {formatCurrency(summary.listSubtotal)}
              </span>
            </div>
          )}

          <div className={styles.grandTotalLine}>
            <div className={styles.totalLabelGroup}>
              <span className={styles.grandTotalLabel}>ORDER TOTAL</span>
              <span className={styles.pricingTierTag}>{activeTier.label}</span>
            </div>
            <div className={styles.grandTotalValueWrapper}>
              <span className={styles.grandTotalValue}>
                {formatCurrency(summary.grandTotal)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Feedback Alert if clicked Add to Cart / Request Quote */}
      {feedbackMessage && (
        <div className={styles.feedbackAlert} role="status">
          {feedbackMessage}
        </div>
      )}

      {/* Bottom Actions */}
      <div className={styles.bottomActions}>
        <div className={styles.buttonRow}>
          <button
            type="button"
            className={styles.primaryCartBtn}
            onClick={onAddToCart}
            aria-label="Add all order items to cart"
          >
            <ShoppingCart size={17} />
            <span>ADD ALL TO CART</span>
          </button>

          <button
            type="button"
            className={styles.secondaryQuoteBtn}
            onClick={onRequestQuote}
            aria-label="Request a custom commercial quote"
          >
            <Send size={16} strokeWidth={1.75} />
            <span>REQUEST A QUOTE</span>
          </button>
        </div>
      </div>
    </div>
  );
};

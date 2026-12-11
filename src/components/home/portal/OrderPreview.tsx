import React from "react";
import type { AccountTier, OrderCalculationSummary, OrderItem } from "./types";
import { OrderRow } from "./OrderRow";
import { OrderSummary } from "./OrderSummary";
import { Layers, AlertCircle } from "lucide-react";
import styles from "./TryPortalSection.module.scss";

interface OrderPreviewProps {
  items: OrderItem[];
  activeTier: AccountTier;
  summary: OrderCalculationSummary;
  onUpdateQty: (sku: string, newQty: number) => void;
  onAddToCart: () => void;
  onRequestQuote: () => void;
  feedbackMessage: string | null;
}

export const OrderPreview: React.FC<OrderPreviewProps> = ({
  items,
  activeTier,
  summary,
  onUpdateQty,
  onAddToCart,
  onRequestQuote,
  feedbackMessage,
}) => {
  const hasDiscount = activeTier.discount > 0;

  return (
    <div className={styles.orderPreviewContainer}>
      {/* Table Frame Header */}
      <div className={styles.previewHeader}>
        <div className={styles.previewTitleGroup}>
          <Layers size={16} className={styles.previewIcon} />
          <h3 className={styles.previewTitle}>LIVE ORDER SPECIFICATION & PRICING</h3>
        </div>
        <div className={styles.tierStatusTag}>
          <span className={styles.tierStatusDot} aria-hidden="true" />
          <span>{activeTier.name} ({activeTier.label})</span>
        </div>
      </div>

      {/* Table Wrapper */}
      <div className={styles.tableScrollWrapper}>
        {items.length > 0 ? (
          <table className={styles.orderTable}>
            <thead>
              <tr>
                <th scope="col" className={styles.thSku}>SKU</th>
                <th scope="col" className={styles.thProduct}>PRODUCT</th>
                <th scope="col" className={styles.thQty}>QTY</th>
                <th scope="col" className={styles.thPrice}>UNIT PRICE</th>
                <th scope="col" className={styles.thStock}>STOCK</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <OrderRow
                  key={item.id}
                  item={item}
                  hasDiscount={hasDiscount}
                  onUpdateQty={onUpdateQty}
                />
              ))}
            </tbody>
          </table>
        ) : (
          <div className={styles.emptyTableState}>
            <AlertCircle size={28} className={styles.emptyIcon} />
            <p className={styles.emptyText}>No valid SKUs detected in the order list.</p>
            <span className={styles.emptySubtext}>Paste part numbers on the left or click "Reset Sample" to test.</span>
          </div>
        )}
      </div>

      {/* Summary Section */}
      <OrderSummary
        summary={summary}
        activeTier={activeTier}
        onAddToCart={onAddToCart}
        onRequestQuote={onRequestQuote}
        feedbackMessage={feedbackMessage}
      />
    </div>
  );
};

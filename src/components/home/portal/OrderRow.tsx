import React from "react";
import type { OrderItem } from "./types";
import { formatCurrency } from "./portalUtils";
import { Minus, Plus, Clock, Check } from "lucide-react";
import styles from "./TryPortalSection.module.scss";

interface OrderRowProps {
  item: OrderItem;
  hasDiscount: boolean;
  onUpdateQty: (sku: string, newQty: number) => void;
}

export const OrderRow: React.FC<OrderRowProps> = ({
  item,
  hasDiscount,
  onUpdateQty,
}) => {
  return (
    <tr className={styles.orderTableRow}>
      {/* SKU Column */}
      <td className={styles.colSku}>
        <span className={styles.skuTag}>{item.sku}</span>
      </td>

      {/* Product Column */}
      <td className={styles.colProduct}>
        <div className={styles.productCell}>
          <span className={styles.productName}>{item.name}</span>
        </div>
      </td>

      {/* QTY Column */}
      <td className={styles.colQty}>
        <div className={styles.qtyControl}>
          <button
            type="button"
            className={styles.qtyBtn}
            onClick={() => onUpdateQty(item.sku, Math.max(1, item.qty - 1))}
            disabled={item.qty <= 1}
            aria-label={`Decrease quantity for ${item.name}`}
          >
            <Minus size={12} />
          </button>
          <input
            type="number"
            min={1}
            max={999}
            value={item.qty}
            onChange={(e) => {
              const val = parseInt(e.target.value, 10);
              onUpdateQty(item.sku, isNaN(val) || val < 1 ? 1 : val);
            }}
            className={styles.qtyInput}
            aria-label={`Quantity for ${item.name}`}
          />
          <button
            type="button"
            className={styles.qtyBtn}
            onClick={() => onUpdateQty(item.sku, item.qty + 1)}
            aria-label={`Increase quantity for ${item.name}`}
          >
            <Plus size={12} />
          </button>
        </div>
      </td>

      {/* Unit Price Column */}
      <td className={styles.colPrice}>
        <div className={styles.priceCell}>
          <span className={styles.currentPrice}>
            {formatCurrency(item.unitPrice)}
          </span>
          {hasDiscount && (
            <span className={styles.strikethroughPrice}>
              {formatCurrency(item.listUnitPrice)}
            </span>
          )}
        </div>
      </td>

      {/* Stock Column */}
      <td className={styles.colStock}>
        <div
          className={`${styles.stockIndicator} ${
            item.inStock ? styles.stockIn : styles.stockTransit
          }`}
        >
          <span className={styles.stockDot}>
            {item.inStock ? (
              <Check size={9} strokeWidth={3} />
            ) : (
              <Clock size={9} strokeWidth={3} />
            )}
          </span>
          <span className={styles.stockLabel}>{item.stockStatus}</span>
        </div>
      </td>
    </tr>
  );
};

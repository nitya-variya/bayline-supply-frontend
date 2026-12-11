import { CheckCircle2, Clock, Tag } from "lucide-react";
import type { StockStatus } from "@/data/products";
import styles from "./StockChip.module.scss";

export interface StockChipProps {
  status: StockStatus;
  hub?: string;
  className?: string;
}

export function StockChip({
  status,
  hub = "Dallas Hub",
  className = "",
}: StockChipProps) {
  if (status === "in_stock") {
    return (
      <span className={`${styles.stockChip} ${styles.inStock} ${className}`.trim()}>
        <CheckCircle2 size={14} strokeWidth={1.75} aria-hidden="true" className={styles.icon} />
        <span>In Stock · {hub}</span>
      </span>
    );
  }

  if (status === "ships_2_days") {
    return (
      <span className={`${styles.stockChip} ${styles.ships2Days} ${className}`.trim()}>
        <Clock size={14} strokeWidth={1.75} aria-hidden="true" className={styles.icon} />
        <span>Ships in 2 Days · {hub}</span>
      </span>
    );
  }

  return (
    <span className={`${styles.stockChip} ${styles.quoteOnly} ${className}`.trim()}>
      <Tag size={14} strokeWidth={1.75} aria-hidden="true" className={styles.icon} />
      <span>Quote Only</span>
    </span>
  );
}

import styles from "./SkuChip.module.scss";

export interface SkuChipProps {
  sku: string;
  className?: string;
}

export function SkuChip({ sku, className = "" }: SkuChipProps) {
  return (
    <span className={`${styles.skuChip} ${className}`.trim()} title={`SKU: ${sku}`}>
      {sku}
    </span>
  );
}

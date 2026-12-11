import { formatMoney } from "@/lib/money";
import { priceFor } from "@/lib/pricing";
import { useAccount } from "@/context/AccountContext";
import styles from "./PriceTag.module.scss";

export interface PriceTagProps {
  listPriceCents: number;
  isQuoteOnly?: boolean;
  onRequestQuote?: () => void;
  className?: string;
}

export function PriceTag({
  listPriceCents,
  isQuoteOnly = false,
  onRequestQuote,
  className = "",
}: PriceTagProps) {
  const { account, setAccount, tierMeta } = useAccount();

  if (isQuoteOnly || listPriceCents <= 0) {
    return (
      <div className={`${styles.priceTagWrapper} ${className}`.trim()}>
        {onRequestQuote ? (
          <button
            type="button"
            className={styles.guestPromptBtn}
            onClick={onRequestQuote}
            style={{ fontWeight: 700, fontSize: "0.9375rem" }}
          >
            Request a quote
          </button>
        ) : (
          <span className={styles.quoteOnlyText}>Request a quote</span>
        )}
      </div>
    );
  }

  if (account === "guest") {
    return (
      <div className={`${styles.priceTagWrapper} ${className}`.trim()}>
        <div className={styles.priceRow}>
          <span className={styles.mainPrice}>{formatMoney(listPriceCents)}</span>
        </div>
        <button
          type="button"
          className={styles.guestPromptBtn}
          onClick={() => setAccount("shop")}
          title="Switch to Tier 1 Shop demo account to view discounted pricing"
        >
          Sign in for your tier price
        </button>
      </div>
    );
  }

  // Shop or Fleet tier
  const tierPrice = priceFor(listPriceCents, account, 1);

  return (
    <div className={`${styles.priceTagWrapper} ${className}`.trim()}>
      <div className={styles.priceRow}>
        <span className={styles.mainPrice}>{formatMoney(tierPrice)}</span>
        <span className={styles.struckListPrice}>{formatMoney(listPriceCents)}</span>
        <span className={styles.tierBadge}>
          {tierMeta.shortLabel} (-{tierMeta.percentage}%)
        </span>
      </div>
    </div>
  );
}

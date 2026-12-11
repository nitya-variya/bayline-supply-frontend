import React from "react";
import type { AccountTier, AccountTierId } from "./types";
import { Building2, Truck, UserCheck, CheckCircle2 } from "lucide-react";
import styles from "./TryPortalSection.module.scss";

interface AccountSwitcherProps {
  tiers: AccountTier[];
  activeTierId: AccountTierId;
  onSelectTier: (tierId: AccountTierId) => void;
}

export const AccountSwitcher: React.FC<AccountSwitcherProps> = ({
  tiers,
  activeTierId,
  onSelectTier,
}) => {
  const getIcon = (id: AccountTierId) => {
    switch (id) {
      case "guest":
        return <UserCheck size={18} aria-hidden="true" />;
      case "tier1":
        return <Building2 size={18} aria-hidden="true" />;
      case "tier2":
        return <Truck size={18} aria-hidden="true" />;
    }
  };

  return (
    <div className={styles.accountSwitcher} role="tablist" aria-label="Select Customer Account Tier">
      <div className={styles.switcherHeader}>
        <div className={styles.switcherLabel}>
          <span>SELECT CUSTOMER CONTRACT PROFILE</span>
        </div>
        <span className={styles.switcherHint}>
          Click an account profile below to test instant tier pricing & margin calculations:
        </span>
      </div>

      <div className={styles.tierChipsList}>
        {tiers.map((tier) => {
          const isActive = tier.id === activeTierId;
          return (
            <button
              key={tier.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`${styles.tierChip} ${isActive ? styles.tierChipActive : ""}`}
              onClick={() => onSelectTier(tier.id)}
            >
              <div className={styles.chipTop}>
                <div className={styles.chipIconWrapper}>
                  {getIcon(tier.id)}
                </div>
                <span className={styles.chipBadge}>{tier.label}</span>
              </div>

              <div className={styles.chipBody}>
                <span className={styles.chipName}>{tier.name}</span>
                <span className={styles.chipDiscount}>
                  {tier.discount > 0 ? `${Math.round(tier.discount * 100)}% Contract Discount` : "Standard Catalog Rate"}
                </span>
              </div>

              {isActive && (
                <div className={styles.activeCheckPill}>
                  <CheckCircle2 size={14} />
                  <span>ACTIVE CONTRACT</span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

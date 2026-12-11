import { useState, useMemo, useCallback } from "react";
import {
  ACCOUNT_TIERS,
  PRODUCT_CATALOG,
  INITIAL_ORDER_TEXT,
} from "./portalData";
import type { AccountTierId } from "./types";
import {
  parseOrderInput,
  calculateOrderSummary,
  serializeItemsToText,
} from "./portalUtils";
import { AccountSwitcher } from "./AccountSwitcher";
import { OrderInput } from "./OrderInput";
import { OrderPreview } from "./OrderPreview";
import { useAccount } from "@/context/AccountContext";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { PRODUCTS } from "@/data/products";
import styles from "./TryPortalSection.module.scss";

const portalTierMap: Record<"guest" | "shop" | "fleet", AccountTierId> = {
  guest: "guest",
  shop: "tier1",
  fleet: "tier2",
};

const reverseTierMap: Record<AccountTierId, "guest" | "shop" | "fleet"> = {
  guest: "guest",
  tier1: "shop",
  tier2: "fleet",
};

export default function TryPortalSection() {
  const { account, setAccount } = useAccount();
  const { add, openDrawer } = useCart();
  const { showToast } = useToast();

  const activeTierId = portalTierMap[account] || "guest";
  const [orderText, setOrderText] = useState<string>(INITIAL_ORDER_TEXT);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Active account tier configuration
  const activeTier = useMemo(() => {
    return (
      ACCOUNT_TIERS.find((t) => t.id === activeTierId) || ACCOUNT_TIERS[0]
    );
  }, [activeTierId]);

  const handleSelectTier = (tierId: AccountTierId) => {
    const appAccount = reverseTierMap[tierId] || "guest";
    setAccount(appAccount);
  };

  // Parse order items based on input text & active tier
  const orderItems = useMemo(() => {
    return parseOrderInput(orderText, PRODUCT_CATALOG, activeTier);
  }, [orderText, activeTier]);

  // Calculate order financials
  const summary = useMemo(() => {
    return calculateOrderSummary(orderItems, activeTier);
  }, [orderItems, activeTier]);

  // Handle direct quantity update from table
  const handleUpdateQty = useCallback(
    (sku: string, newQty: number) => {
      const updatedItems = orderItems.map((item) =>
        item.sku === sku ? { ...item, qty: newQty } : item
      );
      setOrderText(serializeItemsToText(updatedItems));
    },
    [orderItems]
  );

  // Parse action button
  const handleParse = useCallback(() => {
    setFeedbackMessage(
      `Order list parsed: ${orderItems.length} active SKUs updated with ${activeTier.name} pricing.`
    );
    setTimeout(() => setFeedbackMessage(null), 4000);
  }, [orderItems.length, activeTier.name]);

  // Reset to default sample
  const handleResetSample = useCallback(() => {
    setOrderText(INITIAL_ORDER_TEXT);
    setFeedbackMessage("Sample order list restored.");
    setTimeout(() => setFeedbackMessage(null), 3000);
  }, []);

  // Add to Cart handler
  const handleAddToCart = useCallback(() => {
    // Add valid parsed items into the global CartContext
    orderItems.forEach((item) => {
      if (item.isValid) {
        const found = PRODUCTS.find((p) => p.sku === item.sku);
        if (found) {
          add(found, item.qty);
        } else {
          // Synthetic fallback product
          add(
            {
              sku: item.sku,
              name: item.name,
              brand: "Halden",
              category: "filters",
              fitment: ["universal"],
              listPriceCents: Math.round(item.listUnitPrice * 100),
              packLabel: "Each",
              moq: 1,
              stock: { status: "in_stock", hub: "Dallas Hub" },
            },
            item.qty
          );
        }
      }
    });

    showToast(
      `Added ${summary.itemCount} items (${summary.totalUnits} units) to cart with ${activeTier.name} contract pricing.`,
      "View cart",
      () => openDrawer()
    );

    setFeedbackMessage(
      `Added ${summary.itemCount} items (${summary.totalUnits} units) to cart with ${activeTier.name} contract pricing (${summary.discountPercent}% off).`
    );
    setTimeout(() => setFeedbackMessage(null), 5000);
  }, [orderItems, summary, activeTier, add, openDrawer, showToast]);

  // Request Quote handler
  const handleRequestQuote = useCallback(() => {
    showToast(
      `Commercial quote request generated for ${summary.itemCount} parts under ${activeTier.name}.`,
      "View cart",
      () => openDrawer()
    );

    setFeedbackMessage(
      `Commercial quote request generated for ${summary.itemCount} parts under ${activeTier.name}. Our dispatch team will confirm stock.`
    );
    setTimeout(() => setFeedbackMessage(null), 5000);
  }, [summary, activeTier, showToast, openDrawer]);

  return (
    <section
      className={styles.tryPortalSection}
      id="portal-demo"
      aria-label="Interactive B2B Pricing and Order Demonstration"
    >
      <div className={styles.sectionContainer}>
        {/* -------------------------------------------------------------
            1. Section Header
        ------------------------------------------------------------- */}
        <div className={styles.headerContent}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowDot} aria-hidden="true" />
            <span>TRY THE PORTAL</span>
          </div>

          <h2 className={styles.heading}>
            EXPERIENCE INSTANT B2B CONTRACT PRICING
          </h2>

          {/* Bay Line Motif */}
          <div className={styles.bayLineMotif} aria-hidden="true">
            <div className={styles.solidLine} />
            <div className={styles.accentDash} />
            <div className={styles.hairline} />
          </div>

          <p className={styles.description}>
            Switch customer account profiles and paste part lists to see live
            tiered margin calculations, stock verification, and instant line totals.
          </p>
        </div>

        {/* -------------------------------------------------------------
            2. Customer Account Switcher
        ------------------------------------------------------------- */}
        <AccountSwitcher
          tiers={ACCOUNT_TIERS}
          activeTierId={activeTierId}
          onSelectTier={handleSelectTier}
        />

        {/* -------------------------------------------------------------
            3. Interactive Two-Column Workbench
        ------------------------------------------------------------- */}
        <div className={styles.workbenchGrid}>
          {/* Left Column: Quick Order Input */}
          <OrderInput
            orderText={orderText}
            onChangeText={setOrderText}
            onParse={handleParse}
            onResetSample={handleResetSample}
            parsedCount={orderItems.length}
          />

          {/* Right Column: Dynamic Order Preview & Pricing */}
          <OrderPreview
            items={orderItems}
            summary={summary}
            activeTier={activeTier}
            onUpdateQty={handleUpdateQty}
            onAddToCart={handleAddToCart}
            onRequestQuote={handleRequestQuote}
            feedbackMessage={feedbackMessage}
          />
        </div>
      </div>
    </section>
  );
}

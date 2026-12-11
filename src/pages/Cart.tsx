import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Truck,
  ChevronRight,
  ShieldCheck,
  Tag,
  ExternalLink,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAccount } from "@/context/AccountContext";
import { useVehicle } from "@/context/VehicleContext";
import { useToast } from "@/context/ToastContext";
import { formatMoney } from "@/lib/money";
import {
  priceFor,
  lineTotalFor,
  QUANTITY_BREAKS,
  getActiveQuantityBand,
} from "@/lib/pricing";
import { getProductFallbackImage } from "@/services/productApi";
import { handoffToWooCommerce } from "@/services/orderApi";
import { SkuChip } from "@/components/ui/SkuChip";
import { StockChip } from "@/components/ui/StockChip";
import { QtyStepper } from "@/components/ui/QtyStepper";
import { Button } from "@/components/ui/Button";
import styles from "./Cart.module.scss";

const FREE_FREIGHT_THRESHOLD_CENTS = 25000; // $250

export default function Cart() {
  const navigate = useNavigate();
  const {
    items,
    count,
    subtotalCents,
    coreDepositCents,
    totalSavingsCents,
    setQty,
    remove,
    clear,
  } = useCart();
  const { accountName, accountLabel, account, isAuthenticated } = useAccount();
  const { vehicle } = useVehicle();
  const { showToast } = useToast();
  const [isSyncing, setIsSyncing] = useState(false);

  const handleHandoff = async (target: "cart" | "checkout") => {
    if (items.length === 0 || isSyncing) return;
    if (!isAuthenticated) {
      showToast("Sign in for B2B rates or continue as a guest on the next step.");
      navigate("/login", {
        state: { from: "/cart", checkoutIntent: true },
      });
      return;
    }
    setIsSyncing(true);
    try {
      const url = await handoffToWooCommerce(
        items.map(({ product, qty }) => ({
          sku: product.sku,
          productId: product.id,
          name: product.name,
          qty,
          listPriceCents: product.listPriceCents,
          coreChargeCents: product.coreChargeCents || 0,
        })),
        target,
        {
          vehicleName: vehicle?.name || "",
        }
      );
      window.location.href = url;
    } catch (err) {
      setIsSyncing(false);
      showToast(
        err instanceof Error ? err.message : "Failed to open checkout. Please try again."
      );
    }
  };

  const estimatedShippingCents =
    subtotalCents >= FREE_FREIGHT_THRESHOLD_CENTS ? 0 : 1400;
  const estimatedTotalCents = subtotalCents + coreDepositCents + estimatedShippingCents;
  const remainingForFreeFreight = Math.max(
    0,
    FREE_FREIGHT_THRESHOLD_CENTS - subtotalCents
  );

  if (items.length === 0) {
    return (
      <div className={styles.cartPage}>
        <div className={styles.container}>
          <div className={styles.emptyCard}>
            <ShoppingBag size={44} strokeWidth={1.25} color="#64748b" />
            <h2>Your Fleet Order Cart Is Empty</h2>
            <p>
              Browse our commercial catalog or use the bulk Quick Order pad to build your order.
            </p>
            <div className={styles.emptyActions}>
              <Button variant="primary" onClick={() => navigate("/shop")}>
                Browse Commercial Catalog
              </Button>
              <Button variant="secondary" onClick={() => navigate("/quick-order")}>
                Open Quick Order
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.cartPage}>
      <div className={styles.container}>
        <nav className={styles.breadcrumbNav} aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={14} />
          <Link to="/shop">Catalog</Link>
          <ChevronRight size={14} />
          <span>Order Cart</span>
        </nav>

        <header className={styles.pageHeader}>
          <div>
            <h1>Commercial Order Cart ({count} Units)</h1>
            <p>
              Review quantities, volume breaks, and refundable core deposits before dispatch.
            </p>
          </div>
          <button type="button" className={styles.clearCartBtn} onClick={clear}>
            Clear Cart
          </button>
        </header>

        <div className={styles.cartLayout}>
          {/* Left: Line Items */}
          <section className={styles.itemsPanel} aria-label="Cart Line Items">
            <div className={styles.panelTopBar}>
              <span>Dallas Hub Fulfillment ({items.length} Line Items)</span>
              <span>Pricing Tier: {accountLabel}</span>
            </div>

            {items.map(({ product, qty }) => {
              const unitCents = priceFor(product.listPriceCents, account, qty);
              const lineTotalCents = lineTotalFor(product.listPriceCents, account, qty);
              const activeBand = getActiveQuantityBand(qty);
              const nextBand = QUANTITY_BREAKS.find((b) => b.minQty > qty);
              const unitsToNextBreak = nextBand ? nextBand.minQty - qty : 0;

              return (
                <div key={product.sku} className={styles.cartItemRow}>
                  <Link to={`/product/${product.sku}`} className={styles.itemThumb}>
                    <img
                      src={
                        product.image ||
                        getProductFallbackImage(product.category, product.name)
                      }
                      alt={product.name}
                      onError={(e) => {
                        const target = e.currentTarget;
                        const fallback = getProductFallbackImage(
                          product.category,
                          product.name
                        );
                        if (target.src !== fallback && !target.src.endsWith(fallback)) {
                          target.src = fallback;
                        }
                      }}
                    />
                  </Link>

                  <div className={styles.itemDetails}>
                    <div className={styles.itemMetaRow}>
                      <SkuChip sku={product.sku} />
                      <span className={styles.brandTag}>{product.brand}</span>
                      <StockChip status={product.stock.status} hub={product.stock.hub} />
                    </div>

                    <Link to={`/product/${product.sku}`} className={styles.itemTitle}>
                      {product.name}
                    </Link>

                    {activeBand.percentage > 0 && (
                      <span className={styles.priceBreakHint}>
                        <Tag size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
                        {activeBand.label} bulk tier active (+{activeBand.percentage}% off)
                      </span>
                    )}

                    {nextBand && unitsToNextBreak > 0 && unitsToNextBreak <= 10 && (
                      <span className={styles.coreTag}>
                        Add {unitsToNextBreak} more to unlock {nextBand.label} (+
                        {nextBand.percentage}% bulk savings)
                      </span>
                    )}

                    {product.coreChargeCents ? (
                      <span className={styles.coreTag}>
                        Refundable core deposit: {formatMoney(product.coreChargeCents)} / unit
                      </span>
                    ) : null}

                    <div className={styles.qtyControlsRow}>
                      <QtyStepper
                        value={qty}
                        min={product.moq || 1}
                        max={product.stock.quantityAvailable || 500}
                        onChange={(newQty) => setQty(product.sku, newQty)}
                        ariaLabel={`Quantity for ${product.sku}`}
                      />
                      <button
                        type="button"
                        className={styles.removeItemBtn}
                        onClick={() => remove(product.sku)}
                      >
                        <Trash2 size={15} />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>

                  <div className={styles.itemPriceCol}>
                    <span className={styles.lineTotal}>
                      {product.stock.status === "quote_only"
                        ? "Quote"
                        : formatMoney(lineTotalCents)}
                    </span>
                    <span className={styles.unitPriceNote}>
                      {formatMoney(unitCents)} / {product.unitOfSale || "unit"}
                    </span>
                  </div>
                </div>
              );
            })}
          </section>

          {/* Right: Order Totals Summary */}
          <aside className={styles.summaryPanel} aria-label="Order Summary">
            <h2>Order Summary</h2>

            <div className={styles.accountPill}>
              <span>Account Profile</span>
              <strong>
                {accountName} ({accountLabel})
              </strong>
            </div>

            <div
              className={`${styles.freightProgress} ${
                remainingForFreeFreight === 0 ? styles.unlocked : ""
              }`}
            >
              <Truck size={16} />
              <span>
                {remainingForFreeFreight === 0
                  ? "Free Commercial Ground Freight unlocked!"
                  : `Add ${formatMoney(remainingForFreeFreight)} more for Free Commercial Freight`}
              </span>
            </div>

            <div className={styles.summaryRow}>
              <span>Parts Subtotal ({count} units)</span>
              <strong>{formatMoney(subtotalCents)}</strong>
            </div>

            {totalSavingsCents > 0 && (
              <div className={`${styles.summaryRow} ${styles.savingsRow}`}>
                <span>Contract &amp; Volume Savings</span>
                <span>-{formatMoney(totalSavingsCents)}</span>
              </div>
            )}

            {coreDepositCents > 0 && (
              <div className={styles.summaryRow}>
                <span>Refundable Core Deposits</span>
                <strong>{formatMoney(coreDepositCents)}</strong>
              </div>
            )}

            <div className={styles.summaryRow}>
              <span>Estimated Standard Freight</span>
              <strong>
                {estimatedShippingCents === 0 ? "FREE" : formatMoney(estimatedShippingCents)}
              </strong>
            </div>

            <div className={styles.summaryDivider} />

            <div className={styles.totalRow}>
              <strong>Estimated Total</strong>
              <strong>{formatMoney(estimatedTotalCents)}</strong>
            </div>

            <button
              type="button"
              className={styles.checkoutBtn}
              disabled={isSyncing}
              onClick={() => handleHandoff("checkout")}
            >
              <span>
                {isSyncing
                  ? "Opening Checkout..."
                  : "Proceed to Checkout"}
              </span>
              {!isSyncing && <ArrowRight size={18} />}
            </button>

            <Button
              variant="secondary"
              fullWidth
              disabled={isSyncing}
              onClick={() => handleHandoff("cart")}
            >
              <span>View Full Order Cart</span>
              <ExternalLink size={14} />
            </Button>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
                fontSize: "0.75rem",
                color: "#64748b",
              }}
            >
              <ShieldCheck size={15} color="#059669" />
              <span>Dallas Hub dispatch · 24h core deposit refund guarantee</span>
            </div>

            <Link to="/shop" className={styles.continueLink}>
              <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
              <span>Continue Browsing Parts</span>
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}

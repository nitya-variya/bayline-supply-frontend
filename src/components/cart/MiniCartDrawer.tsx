import { useEffect, useRef, useState } from "react";
import type { FC } from "react";
import { useNavigate } from "react-router-dom";
import { X, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAccount } from "@/context/AccountContext";
import { useVehicle } from "@/context/VehicleContext";
import { useToast } from "@/context/ToastContext";
import { formatMoney } from "@/lib/money";
import { lineTotalFor } from "@/lib/pricing";
import { getProductFallbackImage } from "@/services/productApi";
import { handoffToWooCommerce } from "@/services/orderApi";
import { SkuChip } from "@/components/ui/SkuChip";
import { QtyStepper } from "@/components/ui/QtyStepper";
import { Button } from "@/components/ui/Button";
import styles from "./MiniCartDrawer.module.scss";

export const MiniCartDrawer: FC = () => {
  const navigate = useNavigate();
  const {
    isDrawerOpen,
    closeDrawer,
    items,
    count,
    subtotalCents,
    coreDepositCents,
    setQty,
    remove,
  } = useCart();
  const { account, accountName, accountLabel, isAuthenticated } = useAccount();
  const { vehicle } = useVehicle();
  const { showToast } = useToast();
  const [isSyncingCheckout, setIsSyncingCheckout] = useState(false);

  const handleWooCommerceHandoff = async (target: "cart" | "checkout") => {
    if (items.length === 0 || isSyncingCheckout) return;
    if (!isAuthenticated) {
      closeDrawer();
      showToast("Sign in for B2B rates or continue as a guest on the next step.");
      navigate("/login", {
        state: { from: "/cart", checkoutIntent: true },
      });
      return;
    }
    setIsSyncingCheckout(true);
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
      setIsSyncingCheckout(false);
      showToast(
        err instanceof Error ? err.message : "Unable to open checkout. Please try again."
      );
    }
  };

  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Focus management: store previous focused element and restore on close
  useEffect(() => {
    if (isDrawerOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;

      // Focus close button or first interactive element inside drawer
      const timer = window.setTimeout(() => {
        if (dialogRef.current) {
          const focusable = dialogRef.current.querySelector<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          );
          focusable?.focus();
        }
      }, 50);

      // Lock body scroll
      document.body.style.overflow = "hidden";

      return () => {
        clearTimeout(timer);
        document.body.style.overflow = "";
      };
    } else {
      document.body.style.overflow = "";
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
      }
    }
  }, [isDrawerOpen]);

  // Handle Escape key and focus trap
  useEffect(() => {
    if (!isDrawerOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeDrawer();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusableElements = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  const handleBrowseParts = () => {
    closeDrawer();
    const section = document.getElementById("top-reorders");
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`${styles.drawerOverlay} ${isDrawerOpen ? styles.open : ""}`}
        onClick={closeDrawer}
        aria-hidden="true"
      />

      {/* Right Drawer Dialog */}
      <div
        ref={dialogRef}
        className={`${styles.drawerDialog} ${isDrawerOpen ? styles.open : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mini-cart-title"
        aria-hidden={!isDrawerOpen}
      >
        {/* Header */}
        <div className={styles.drawerHeader}>
          <div className={styles.headerTitleGroup}>
            <h2 id="mini-cart-title" className={styles.drawerTitle}>
              ORDER CART
            </h2>
            <span className={styles.itemCountBadge}>
              ({count} {count === 1 ? "unit" : "units"})
            </span>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={closeDrawer}
            aria-label="Close cart drawer"
          >
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className={styles.drawerBody}>
          {items.length === 0 ? (
            <div className={styles.emptyState}>
              <ShoppingBag size={48} strokeWidth={1} className={styles.emptyIcon} aria-hidden="true" />
              <h3 className={styles.emptyHeading}>YOUR CART IS EMPTY</h3>
              <p className={styles.emptyText}>
                Select commercial parts from the catalog or paste a part list in the quick order tool.
              </p>
              <button
                type="button"
                className={styles.browsePartsBtn}
                onClick={handleBrowseParts}
              >
                <span>Browse top re-orders</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          ) : (
            items.map(({ product, qty }) => {
              const itemTotalCents = lineTotalFor(
                product.listPriceCents,
                account,
                qty
              );

              return (
                <div key={product.sku} className={styles.cartItemRow}>
                  {/* Thumbnail */}
                  <div className={styles.itemImageFrame}>
                    <img
                      src={product.image || getProductFallbackImage(product.category, product.name)}
                      alt=""
                      loading="lazy"
                      width={56}
                      height={56}
                      onError={(e) => {
                        const target = e.currentTarget;
                        const fallback = getProductFallbackImage(product.category, product.name);
                        if (target.src !== fallback && !target.src.endsWith(fallback)) {
                          target.src = fallback;
                        }
                      }}
                    />
                  </div>

                  {/* Info */}
                  <div className={styles.itemInfo}>
                    <div className={styles.itemSkuAndBrand}>
                      <SkuChip sku={product.sku} />
                      <span className={styles.itemBrand}>{product.brand}</span>
                    </div>

                    <h4 className={styles.itemName} title={product.name}>
                      {product.name}
                    </h4>

                    <div className={styles.itemActionsRow}>
                      <QtyStepper
                        value={qty}
                        onChange={(newQty) => setQty(product.sku, newQty)}
                        min={product.moq || 1}
                        ariaLabel={`quantity for ${product.sku}`}
                      />
                    </div>
                  </div>

                  {/* Line Total & Remove */}
                  <div className={styles.itemTotalCol}>
                    <span className={styles.lineTotal}>
                      {product.stock.status === "quote_only"
                        ? "Quote"
                        : formatMoney(itemTotalCents)}
                    </span>
                    <button
                      type="button"
                      className={styles.removeBtn}
                      onClick={() => remove(product.sku)}
                      aria-label={`Remove ${product.name} from cart`}
                    >
                      <Trash2 size={16} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className={styles.drawerFooter}>
            <p className={styles.pricingAccountNote}>
              <span>Prices shown for:</span>
              <strong>
                {accountName} ({accountLabel})
              </strong>
            </p>

            <div className={styles.subtotalRow}>
              <span className={styles.subtotalLabel}>Parts Subtotal</span>
              <span className={styles.subtotalAmount}>
                {formatMoney(subtotalCents)}
              </span>
            </div>

            {coreDepositCents > 0 && (
              <p className={styles.pricingAccountNote}>
                <span>Refundable Core Deposits:</span>
                <strong>+{formatMoney(coreDepositCents)}</strong>
              </p>
            )}

            <div className={styles.footerButtons}>
              <Button
                variant="primary"
                fullWidth
                disabled={isSyncingCheckout}
                onClick={() => handleWooCommerceHandoff("checkout")}
              >
                <span>
                  {isSyncingCheckout
                    ? "Opening Checkout..."
                    : "Proceed to Checkout"}
                </span>
                {!isSyncingCheckout && <ArrowRight size={15} />}
              </Button>

              <Button
                variant="secondary"
                fullWidth
                disabled={isSyncingCheckout}
                onClick={() => {
                  closeDrawer();
                  navigate("/cart");
                }}
              >
                View Order Cart
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

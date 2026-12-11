import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ExternalLink, AlertCircle, ShieldCheck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAccount } from "@/context/AccountContext";
import { useVehicle } from "@/context/VehicleContext";
import { handoffToWooCommerce } from "@/services/orderApi";
import { Button } from "@/components/ui/Button";
import styles from "./Checkout.module.scss";

export default function Checkout() {
  const navigate = useNavigate();
  const { items } = useCart();
  const { isAuthenticated, isAuthLoading } = useAccount();
  const { vehicle } = useVehicle();

  const [error, setError] = useState("");
  const [redirectUrl, setRedirectUrl] = useState("");
  const startedRef = useRef(false);

  const triggerHandoff = async () => {
    setError("");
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
        "checkout",
        {
          vehicleName: vehicle?.name || "",
        }
      );
      setRedirectUrl(url);
      window.location.href = url;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to open checkout. Please try again."
      );
    }
  };

  useEffect(() => {
    if (isAuthLoading || items.length === 0) return;
    if (!isAuthenticated) {
      navigate("/login", {
        replace: true,
        state: { from: "/checkout", checkoutIntent: true },
      });
      return;
    }
    if (!startedRef.current) {
      startedRef.current = true;
      triggerHandoff();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length, isAuthLoading, isAuthenticated]);

  if (items.length === 0) {
    return (
      <div className={styles.checkoutPage}>
        <div className={styles.container}>
          <div
            className={styles.receiptCard}
            style={{ borderTopColor: "#0b2545", textAlign: "center" }}
          >
            <h1
              style={{
                fontFamily: "var(--font-heading)",
                color: "#0b2545",
                marginTop: 0,
              }}
            >
              NO ACTIVE ITEMS TO CHECKOUT
            </h1>
            <p style={{ color: "#64748b", marginBottom: "1.5rem" }}>
              Add commercial components from the catalog before proceeding to checkout.
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: "0.75rem" }}>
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
    <div className={styles.checkoutPage}>
      <div className={styles.container}>
        <div
          className={styles.receiptCard}
          style={{ borderTopColor: "#ff6b1a", textAlign: "center" }}
        >
          <ShieldCheck size={36} color="#0b2545" style={{ marginBottom: "0.75rem" }} />
          <h1
            style={{
              fontFamily: "var(--font-heading)",
              color: "#0b2545",
              marginTop: 0,
              textTransform: "uppercase",
            }}
          >
            Opening Secure Checkout
          </h1>
          <p style={{ color: "#5c6b7a", marginBottom: "1.5rem" }}>
            Preparing your {items.length} cart line items and fitment notes for checkout. Sign in on the next page to apply your approved B2B pricing.
          </p>

          {error && (
            <div className={styles.errorAlert} role="alert" style={{ marginBottom: "1.25rem", textAlign: "left" }}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "center", gap: "0.75rem", flexWrap: "wrap" }}>
            {redirectUrl ? (
              <a
                href={redirectUrl}
                className={styles.placeOrderBtn}
                style={{ padding: "0 1.5rem", textDecoration: "none" }}
              >
                <span>Continue to Checkout</span>
                <ExternalLink size={16} />
              </a>
            ) : (
              <Button variant="primary" onClick={triggerHandoff}>
                <span>Retry Checkout</span>
                <ArrowRight size={16} />
              </Button>
            )}
            <Button variant="secondary" onClick={() => navigate("/cart")}>
              Return to Cart
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

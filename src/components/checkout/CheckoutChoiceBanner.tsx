import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useVehicle } from "@/context/VehicleContext";
import { handoffToWooCommerce } from "@/services/orderApi";
import styles from "@/pages/Auth.module.scss";

interface CheckoutChoiceBannerProps {
  visible: boolean;
  onError: (message: string) => void;
}

/**
 * Displayed on Sign In / Registration when arriving from Checkout so
 * first-time retail buyers can choose 1-click Express Guest Checkout
 * without being forced to enter a Reseller/Tax ID.
 */
export function CheckoutChoiceBanner({
  visible,
  onError,
}: CheckoutChoiceBannerProps) {
  const { items, count } = useCart();
  const { vehicle } = useVehicle();
  const [isOpeningGuest, setIsOpeningGuest] = useState(false);

  if (!visible || items.length === 0) {
    return null;
  }

  const handleGuestCheckout = async () => {
    if (isOpeningGuest) return;
    onError("");
    setIsOpeningGuest(true);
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
      window.location.href = url;
    } catch (err) {
      setIsOpeningGuest(false);
      onError(
        err instanceof Error
          ? err.message
          : "Unable to open guest checkout right now. Please try again."
      );
    }
  };

  return (
    <div className={styles.checkoutChoiceCard} role="region" aria-label="Checkout Options">
      <div className={styles.checkoutChoiceCopy}>
        <strong>Checking out as a first-time buyer?</strong>
        <span>
          Skip account setup and order your {count} saved{" "}
          {count === 1 ? "item" : "items"} at List Price, or sign in below for B2B rates.
        </span>
      </div>
      <button
        type="button"
        className={styles.guestCheckoutBtn}
        onClick={handleGuestCheckout}
        disabled={isOpeningGuest}
      >
        <span>{isOpeningGuest ? "Opening Checkout..." : "Continue as Guest"}</span>
        {!isOpeningGuest && <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />}
      </button>
    </div>
  );
}

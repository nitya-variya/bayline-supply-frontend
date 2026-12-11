import { useState, useMemo, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Truck,
  Clock,
  Copy,
  Check,
  ChevronRight,
  PackageCheck,
  Wrench,
  Layers,
  ArrowRight,
  Info,
  X,
  Star,
} from "lucide-react";

import type { Product } from "@/data/products";
import { PRODUCTS } from "@/data/products";
import { SAMPLE_VEHICLES } from "@/data/vehicles";
import type { Vehicle } from "@/data/vehicles";
import { getProductBySlug, getProducts, getProductFallbackImage } from "@/services/productApi";
import { formatMoney } from "@/lib/money";
import {
  priceFor,
  lineTotalFor,
  QUANTITY_BREAKS,
  getActiveQuantityBand,
} from "@/lib/pricing";

// Global Contexts
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { useAccount } from "@/context/AccountContext";
import { useVehicle } from "@/context/VehicleContext";

// Compound UI Components & Primitives
import { Tabs } from "@/components/ui/Tabs";
import { StockChip } from "@/components/ui/StockChip";
import { SkuChip } from "@/components/ui/SkuChip";
import { QtyStepper } from "@/components/ui/QtyStepper";

import styles from "./Product.module.scss";

interface CategoryTechSpec {
  materialGrade: string;
  certification: string;
  bayLocation: string;
}

const CATEGORY_TECH_SPECS: Record<string, CategoryTechSpec> = {
  brakes: {
    materialGrade: "Commercial Fleet Duty Carbon-Metallic / G3000 Cast Iron",
    certification: "ISO/TS 16949 · SAE J661 / FMVSS 121",
    bayLocation: "Dallas Hub (Bay A-14 · Brake Rack)",
  },
  filters: {
    materialGrade: "Multi-Layer Micro-Glass Synthetic Media / Heavy-Gauge Shell",
    certification: "ISO 4548-12 · ISO 19438 Filtration Certified",
    bayLocation: "Dallas Hub (Bay B-08 · Filtration)",
  },
  fluids: {
    materialGrade: "API / SAE Commercial Synthetic & Heavy-Duty Additive Package",
    certification: "API CK-4 / FA-4 & OEM Fleet Spec Compliant",
    bayLocation: "Dallas Hub (Bay C-02 · Bulk Fluids)",
  },
  "fluids-chemicals": {
    materialGrade: "API / SAE Commercial Synthetic & Heavy-Duty Additive Package",
    certification: "API CK-4 / FA-4 & OEM Fleet Spec Compliant",
    bayLocation: "Dallas Hub (Bay C-02 · Bulk Fluids)",
  },
  electrical: {
    materialGrade: "High-Amp Copper Stator / Heavy-Duty AGM & Vibration-Resistant",
    certification: "SAE J1455 · ISO 8854 Commercial Electrical",
    bayLocation: "Dallas Hub (Bay D-11 · Electrical)",
  },
  "batteries-electrical": {
    materialGrade: "High-Amp Copper Stator / Heavy-Duty AGM & Vibration-Resistant",
    certification: "SAE J1455 · ISO 8854 Commercial Electrical",
    bayLocation: "Dallas Hub (Bay D-11 · Electrical)",
  },
  cooling: {
    materialGrade: "4-Ply Fluorosilicone / EPDM Aramid-Reinforced & Billet Core",
    certification: "SAE J20 · TMC RP-303B Thermal Standard",
    bayLocation: "Dallas Hub (Bay E-05 · Thermal)",
  },
  "belts-hoses-cooling": {
    materialGrade: "4-Ply Fluorosilicone / EPDM Aramid-Reinforced & Billet Core",
    certification: "SAE J20 · TMC RP-303B Thermal Standard",
    bayLocation: "Dallas Hub (Bay E-05 · Thermal)",
  },
  fleet: {
    materialGrade: "Austempered Ductile Iron / Class 8 Severe-Duty Alloy",
    certification: "DOT FMCSA · SAE J848 / TMC Recommended Practice",
    bayLocation: "Dallas Hub (Bay F-01 · Heavy Freight)",
  },
  "fleet-heavy-duty": {
    materialGrade: "Austempered Ductile Iron / Class 8 Severe-Duty Alloy",
    certification: "DOT FMCSA · SAE J848 / TMC Recommended Practice",
    bayLocation: "Dallas Hub (Bay F-01 · Heavy Freight)",
  },
};

function getCategoryTechSpec(category?: string): CategoryTechSpec {
  const key = (category || "brakes").toLowerCase();
  return (
    CATEGORY_TECH_SPECS[key] || {
      materialGrade: "OEM Commercial Fleet Specification",
      certification: "ISO/TS 16949 Commercial Grade",
      bayLocation: "Dallas Hub (Main Fulfillment)",
    }
  );
}

interface CrossReferenceRow {
  brand: string;
  partNumber: string;
  grade: string;
  fitmentType: string;
}

function parseCrossReferences(supersedes?: string, sku?: string, brand?: string): CrossReferenceRow[] {
  const rows: CrossReferenceRow[] = [];
  if (supersedes && supersedes.trim()) {
    const parts = supersedes
      .split(/[/,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    parts.forEach((entry) => {
      const tokens = entry.split(/\s+/);
      if (tokens.length >= 2) {
        rows.push({
          brand: tokens[0],
          partNumber: tokens.slice(1).join(" "),
          grade: "OEM / Commercial Interchange",
          fitmentType: "Direct Drop-In",
        });
      } else {
        rows.push({
          brand: "OEM Reference",
          partNumber: entry,
          grade: "Verified Cross-Reference",
          fitmentType: "Direct Drop-In",
        });
      }
    });
  }

  if (sku) {
    rows.push({
      brand: `${brand || "Bayline Pro"} (Direct)`,
      partNumber: sku,
      grade: "Current Active Catalog SKU",
      fitmentType: "Guaranteed OEM Match",
    });
  }

  return rows;
}

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  // 1. Context Consumers
  const { add, openDrawer } = useCart();
  const { showToast } = useToast();
  const { account, tierMeta } = useAccount();
  const { vehicle, setVehicle, clearVehicle } = useVehicle();

  // 2. Data Fetching via React Query
  const { data: product, isLoading } = useQuery<Product | null>({
    queryKey: ["product", slug],
    queryFn: () => getProductBySlug(slug || ""),
    enabled: !!slug,
    staleTime: 60 * 1000,
  });

  // Query catalog for related items in the same category
  const { data: catalogProducts = PRODUCTS } = useQuery<Product[]>({
    queryKey: ["shop-products"],
    queryFn: () => getProducts(50),
    placeholderData: PRODUCTS,
    staleTime: 60 * 1000,
  });

  // 3. Local UI State scoped by active product key so route changes reset cleanly without effect cascades
  const productKey = `${slug || ""}:${product?.sku || ""}`;
  const defaultQty = product?.moq && product.moq > 1 ? product.moq : 1;

  const [uiState, setUiState] = useState<{
    key: string;
    qty: number;
    isZoomed: boolean;
    copiedSku: boolean;
    isAdded: boolean;
    selectedImageIndex: number;
    isVehiclePickerOpen: boolean;
  }>({
    key: "",
    qty: 1,
    isZoomed: false,
    copiedSku: false,
    isAdded: false,
    selectedImageIndex: 0,
    isVehiclePickerOpen: false,
  });

  const activeUi = uiState.key === productKey ? uiState : null;
  const qty = activeUi ? activeUi.qty : defaultQty;
  const isZoomed = activeUi ? activeUi.isZoomed : false;
  const copiedSku = activeUi ? activeUi.copiedSku : false;
  const isAdded = activeUi ? activeUi.isAdded : false;
  const selectedImageIndex = activeUi ? activeUi.selectedImageIndex : 0;
  const isVehiclePickerOpen = activeUi ? activeUi.isVehiclePickerOpen : false;

  const patchUi = (
    updater: (current: {
      qty: number;
      isZoomed: boolean;
      copiedSku: boolean;
      isAdded: boolean;
      selectedImageIndex: number;
      isVehiclePickerOpen: boolean;
    }) => Partial<typeof uiState>
  ) => {
    setUiState((prev) => {
      const base =
        prev.key === productKey
          ? prev
          : {
              key: productKey,
              qty: defaultQty,
              isZoomed: false,
              copiedSku: false,
              isAdded: false,
              selectedImageIndex: 0,
              isVehiclePickerOpen: false,
            };
      return {
        ...base,
        ...updater(base),
        key: productKey,
      };
    });
  };

  const setQty = (val: number) => patchUi(() => ({ qty: val }));
  const setIsZoomed = (val: boolean) => patchUi(() => ({ isZoomed: val }));
  const setCopiedSku = (val: boolean) => patchUi(() => ({ copiedSku: val }));
  const setIsAdded = (val: boolean) => patchUi(() => ({ isAdded: val }));
  const setSelectedImageIndex = (val: number) =>
    patchUi(() => ({ selectedImageIndex: val }));
  const setIsVehiclePickerOpen = (val: boolean | ((prev: boolean) => boolean)) =>
    patchUi((cur) => ({
      isVehiclePickerOpen:
        typeof val === "function" ? val(cur.isVehiclePickerOpen) : val,
    }));

  // Scroll to top when navigating between products
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);

  // Sync initial MOQ once product loads
  const currentMoq = product?.moq || 1;
  const techSpec = useMemo(() => getCategoryTechSpec(product?.category), [product?.category]);

  // Filter related items in the same category (excluding current item)
  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return catalogProducts
      .filter((p) => p.sku !== product.sku && p.category === product.category)
      .slice(0, 4);
  }, [product, catalogProducts]);

  // Gallery images list (WooCommerce gallery array or primary image)
  const galleryImages = useMemo(() => {
    if (product?.gallery && product.gallery.length > 0) {
      return product.gallery;
    }
    if (product?.image) {
      return [product.image];
    }
    return [];
  }, [product]);

  // 4. Vehicle Fitment Evaluation
  const fitmentStatus = useMemo(() => {
    if (!product) return "unknown";
    if (!vehicle) return "none_selected";

    const isUniversal = product.fitment.includes("universal");
    const isDirectMatch = product.fitment.includes(vehicle.id);

    return isUniversal || isDirectMatch ? "guaranteed_fit" : "not_matched";
  }, [product, vehicle]);

  // Matched vehicle objects for Vehicle Applications tab
  const fitmentVehicles = useMemo(() => {
    if (!product) return { matched: [] as Vehicle[], includesUniversal: false };
    const matched: Vehicle[] = [];
    let includesUniversal = false;

    product.fitment.forEach((fitId) => {
      if (fitId === "universal") {
        includesUniversal = true;
        return;
      }
      const found = SAMPLE_VEHICLES.find((v) => v.id === fitId);
      if (found) {
        matched.push(found);
      }
    });

    return { matched, includesUniversal };
  }, [product]);

  const fitmentBadgeCount =
    fitmentVehicles.matched.length + (fitmentVehicles.includesUniversal ? 1 : 0);

  const crossRefRows = useMemo(
    () => parseCrossReferences(product?.supersedes, product?.sku, product?.brand),
    [product?.supersedes, product?.sku, product?.brand]
  );

  // 5. Dynamic Calculations
  const isQuoteOnly = product?.stock.status === "quote_only";

  const unitPrice = useMemo(() => {
    if (!product) return 0;
    return priceFor(product.listPriceCents, account, qty);
  }, [product, account, qty]);

  const subtotalCents = useMemo(() => {
    if (!product) return 0;
    return lineTotalFor(product.listPriceCents, account, qty);
  }, [product, account, qty]);

  const coreChargeCents = product?.coreChargeCents ?? 0;
  const coreDepositTotalCents = useMemo(() => {
    return coreChargeCents * qty;
  }, [coreChargeCents, qty]);

  const activeBand = useMemo(() => {
    return getActiveQuantityBand(qty);
  }, [qty]);

  // Handle Copy SKU to Clipboard
  const handleCopySku = () => {
    if (!product?.sku) return;
    navigator.clipboard.writeText(product.sku);
    setCopiedSku(true);
    setTimeout(() => setCopiedSku(false), 2000);
  };

  // Handle Add To Cart
  const handleAddToCart = () => {
    if (!product) return;
    add(product, qty);
    setIsAdded(true);
    showToast(
      `${product.name} (Qty: ${qty}) added to cart`,
      "View Cart",
      openDrawer
    );
    setTimeout(() => setIsAdded(false), 2200);
  };

  const handleRequestQuote = () => {
    if (!product) return;
    navigate(`/request-quote?sku=${encodeURIComponent(product.sku)}`);
  };

  // Loading State
  if (isLoading) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.inner}>
          <div className={styles.stateContainer}>
            <div className={styles.notFoundTitle}>Loading Part Specifications...</div>
            <p className={styles.notFoundText}>
              Verifying real-time inventory from Dallas Hub.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Not Found State
  if (!product) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.inner}>
          <div className={styles.stateContainer}>
            <h1 className={styles.notFoundTitle}>Component Not Found</h1>
            <p className={styles.notFoundText}>
              We couldn't locate SKU "{slug}". The part may have been superseded or relocated in our catalog.
            </p>
            <Link to="/shop" className={styles.backBtn}>
              Return to Catalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageContainer}>
      <div className={styles.inner}>
        {/* 1. Breadcrumb Navigation */}
        <nav className={styles.breadcrumbNav} aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={14} className={styles.breadcrumbSeparator} />
          <Link to="/shop">Catalog</Link>
          <ChevronRight size={14} className={styles.breadcrumbSeparator} />
          <Link to={`/shop?category=${product.category}`}>
            {product.categoryName || product.category}
          </Link>
          <ChevronRight size={14} className={styles.breadcrumbSeparator} />
          <span className={styles.breadcrumbCurrent}>{product.sku}</span>
        </nav>

        {/* 2. Vehicle Fitment Banner + Inline Vehicle Switcher */}
        {fitmentStatus === "guaranteed_fit" && vehicle && (
          <div className={`${styles.fitmentBanner} ${styles.matched}`}>
            <div className={styles.fitmentInfo}>
              <CheckCircle2 size={20} />
              <span>
                <strong>Guaranteed Exact Fit</strong> for your {vehicle.year} {vehicle.make}{" "}
                {vehicle.model} ({vehicle.engine || "Commercial Fleet"})
              </span>
            </div>
            <div className={styles.fitmentBtnGroup}>
              <button
                type="button"
                className={styles.fitmentActionBtn}
                onClick={() => setIsVehiclePickerOpen((prev) => !prev)}
              >
                {isVehiclePickerOpen ? "Close Selector" : "Change Vehicle"}
              </button>
              <button
                type="button"
                className={styles.fitmentClearBtn}
                onClick={() => {
                  clearVehicle();
                  setIsVehiclePickerOpen(false);
                }}
                title="Clear active vehicle"
                aria-label="Clear active vehicle"
              >
                <X size={15} />
              </button>
            </div>
          </div>
        )}

        {fitmentStatus === "not_matched" && vehicle && (
          <div className={`${styles.fitmentBanner} ${styles.unmatched}`}>
            <div className={styles.fitmentInfo}>
              <AlertTriangle size={20} />
              <span>
                <strong>Warning:</strong> Not confirmed for your {vehicle.name}. Please verify OEM
                part interchange numbers below before purchase.
              </span>
            </div>
            <div className={styles.fitmentBtnGroup}>
              <button
                type="button"
                className={styles.fitmentActionBtn}
                onClick={() => setIsVehiclePickerOpen((prev) => !prev)}
              >
                {isVehiclePickerOpen ? "Close Selector" : "Select Another Vehicle"}
              </button>
              <button
                type="button"
                className={styles.fitmentClearBtn}
                onClick={() => {
                  clearVehicle();
                  setIsVehiclePickerOpen(false);
                }}
                title="Clear active vehicle"
                aria-label="Clear active vehicle"
              >
                <X size={15} />
              </button>
            </div>
          </div>
        )}

        {fitmentStatus === "none_selected" && (
          <div className={`${styles.fitmentBanner} ${styles.neutral}`}>
            <div className={styles.fitmentInfo}>
              <Info size={18} />
              <span>
                <strong>Vehicle Fitment:</strong> Select your fleet vehicle to verify compatibility
                with this component before ordering.
              </span>
            </div>
            <button
              type="button"
              className={styles.fitmentActionBtn}
              onClick={() => setIsVehiclePickerOpen((prev) => !prev)}
            >
              {isVehiclePickerOpen ? "Close Selector" : "Select Vehicle"}
            </button>
          </div>
        )}

        {isVehiclePickerOpen && (
          <div className={styles.vehiclePickerDrawer}>
            <div className={styles.vehiclePickerLabel}>Choose Fleet Vehicle for Fitment Check:</div>
            <div className={styles.vehiclePickerOptions}>
              {SAMPLE_VEHICLES.map((v) => {
                const isSelected = vehicle?.id === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    className={`${styles.vehiclePill} ${isSelected ? styles.activeVehiclePill : ""}`}
                    onClick={() => {
                      setVehicle(v);
                      setIsVehiclePickerOpen(false);
                    }}
                  >
                    <Truck size={14} />
                    <span>{v.name}</span>
                    {v.engine && <small>({v.engine})</small>}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. Primary Two-Column Product Matrix */}
        <div className={styles.productGrid}>
          {/* Left Column: Media Gallery */}
          <div className={styles.galleryColumn}>
            <div
              className={`${styles.mainImageFrame} ${isZoomed ? styles.zoomed : ""}`}
              onClick={() => setIsZoomed(!isZoomed)}
              title={isZoomed ? "Click to reset zoom" : "Click to zoom into component"}
            >
              <img
                src={galleryImages[selectedImageIndex] || product.image || getProductFallbackImage(product.category, product.name)}
                alt={product.name}
                loading="eager"
                onError={(e) => {
                  const target = e.currentTarget;
                  const fallback = getProductFallbackImage(product.category, product.name);
                  if (target.src !== fallback && !target.src.endsWith(fallback)) {
                    target.src = fallback;
                  }
                }}
              />
              <span className={styles.imageOverlayBadge}>
                {product.badge || "Commercial Grade"}
              </span>
            </div>

            {/* Thumbnail Gallery (if more than 1 image) */}
            {galleryImages.length > 1 && (
              <div className={styles.thumbnailRow}>
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`${styles.thumbBtn} ${selectedImageIndex === idx ? styles.activeThumb : ""
                      }`}
                    onClick={() => setSelectedImageIndex(idx)}
                  >
                    <img
                      src={imgUrl}
                      alt={`Thumbnail ${idx + 1}`}
                      onError={(e) => {
                        const target = e.currentTarget;
                        const fallback = getProductFallbackImage(product.category, product.name);
                        if (target.src !== fallback && !target.src.endsWith(fallback)) {
                          target.src = fallback;
                        }
                      }}
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Quality & Logistics Badges */}
            <div className={styles.certBadges}>
              <div className={styles.certItem}>
                <ShieldCheck size={18} />
                <span>ISO/TS 16949 Certified</span>
              </div>
              <div className={styles.certItem}>
                <PackageCheck size={18} />
                <span>Dallas Hub Bulk Stock</span>
              </div>
              <div className={styles.certItem}>
                <Wrench size={18} />
                <span>OEM Spec Tolerance</span>
              </div>
            </div>
          </div>

          {/* Right Column: B2B Buy Box & Commercial Terms */}
          <div className={styles.buyBoxColumn}>
            <div className={styles.headerMeta}>
              <span className={styles.brandEyebrow}>{product.brand}</span>
              <span className={styles.categoryTag}>
                {product.categoryName || product.category}
              </span>
            </div>

            <h1 className={styles.productTitle}>{product.name}</h1>

            {/* Identification Meta */}
            <div className={styles.skuStockRow}>
              <SkuChip sku={product.sku} />
              <button
                type="button"
                className={styles.copySkuBtn}
                onClick={handleCopySku}
                title="Copy part number to clipboard"
              >
                {copiedSku ? (
                  <>
                    <Check size={14} style={{ color: "#10b981" }} />
                    <span style={{ color: "#10b981", fontWeight: 600 }}>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    <span>Copy SKU</span>
                  </>
                )}
              </button>
              <StockChip
                status={product.stock.status}
                hub={product.stock.hub}
              />
              {!isQuoteOnly && product.stock.quantityAvailable ? (
                <span className={styles.stockQtyText}>
                  {product.stock.quantityAvailable} ready to ship
                </span>
              ) : null}
            </div>

            {product.description && (
              <p className={styles.buyBoxDescription}>{product.description}</p>
            )}

            {product.supersedes && (
              <div className={styles.supersedesNote}>
                <strong>OEM Interchange / Supersedes:</strong> {product.supersedes}
              </div>
            )}

            {/* Pricing Section */}
            <div className={styles.priceSection}>
              <div className={styles.mainPriceDisplay}>
                <span className={styles.currentPrice}>
                  {isQuoteOnly ? "Custom Quote" : formatMoney(unitPrice)}
                </span>
                {!isQuoteOnly && (
                  <span className={styles.priceUnit}>
                    /{product.unitOfSale || "unit"} ({product.packLabel})
                  </span>
                )}
                {!isQuoteOnly && account !== "guest" && (
                  <span className={styles.listPriceStrike}>
                    {formatMoney(product.listPriceCents)}
                  </span>
                )}
              </div>

              {account !== "guest" ? (
                <div className={styles.tierSavingsPill}>
                  <CheckCircle2 size={12} />
                  <span>{tierMeta.badge} applied</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate("/login", { state: { from: `/product/${slug}` } })}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    color: "#f97316",
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    cursor: "pointer",
                    textDecoration: "underline",
                  }}
                >
                  Sign in with shop account for 12% - 20% contract discount
                </button>
              )}

              {/* Volume Discount Matrix Table */}
              {!isQuoteOnly && (
                <div className={styles.volumeMatrix}>
                  <div className={styles.volumeMatrixTitle}>
                    Tiered Volume Pricing (Click tier to apply qty)
                  </div>
                  <table className={styles.volumeTable}>
                    <thead>
                      <tr>
                        <th>Quantity</th>
                        <th>Contract Unit Price</th>
                        <th>Savings</th>
                      </tr>
                    </thead>
                    <tbody>
                      {QUANTITY_BREAKS.map((tier) => {
                        const tierUnitPrice = priceFor(
                          product.listPriceCents,
                          account,
                          tier.minQty
                        );
                        const isCurrent = activeBand.label === tier.label;

                        return (
                          <tr
                            key={tier.label}
                            className={`${styles.volumeRowClickable} ${isCurrent ? styles.activeBreak : ""}`}
                            onClick={() => setQty(Math.max(currentMoq, tier.minQty))}
                            title={`Set order quantity to ${Math.max(currentMoq, tier.minQty)}`}
                          >
                            <td>
                              {tier.label} {product.unitOfSale || "units"}
                              {isCurrent && (
                                <span
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "3px",
                                    marginLeft: "6px",
                                  }}
                                >
                                  <Star
                                    size={12}
                                    fill="currentColor"
                                    strokeWidth={1.75}
                                    aria-hidden="true"
                                  />
                                  <span>(Current)</span>
                                </span>
                              )}
                            </td>
                            <td>{formatMoney(tierUnitPrice)}</td>
                            <td>
                              {tier.percentage > 0
                                ? `+${tier.percentage}% bulk off`
                                : "Standard"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Purchasing Controls */}
            <div className={styles.purchaseSection}>
              <div className={styles.qtyRow}>
                <div className={styles.qtyLabelGroup}>
                  <span className={styles.qtyLabel}>Order Quantity</span>
                  <span className={styles.moqNotice}>
                    Minimum Order Quantity (MOQ): {currentMoq} {product.unitOfSale || "unit"}
                  </span>
                </div>
                <QtyStepper
                  value={qty}
                  min={currentMoq}
                  max={product.stock.quantityAvailable || 500}
                  onChange={(val) => setQty(val)}
                />
              </div>

              {/* Live Subtotal */}
              {!isQuoteOnly && (
                <div className={styles.subtotalBox}>
                  <div>
                    <div className={styles.subtotalLabel}>Calculated Line Subtotal:</div>
                    {coreDepositTotalCents > 0 && (
                      <div className={styles.subtotalCoreHint}>
                        +{formatMoney(coreDepositTotalCents)} refundable core deposit ({qty} × {formatMoney(product.coreChargeCents || 0)})
                      </div>
                    )}
                  </div>
                  <span className={styles.subtotalValue}>{formatMoney(subtotalCents)}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className={styles.buttonGroup}>
                {isQuoteOnly ? (
                  <button
                    type="button"
                    className={styles.addToCartBtn}
                    onClick={handleRequestQuote}
                  >
                    <Truck size={18} />
                    <span>Request Commercial Quote</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className={`${styles.addToCartBtn} ${isAdded ? styles.addedSuccess : ""}`}
                    onClick={handleAddToCart}
                  >
                    {isAdded ? (
                      <>
                        <Check size={18} />
                        <span>Added to Order</span>
                      </>
                    ) : (
                      <>
                        <Truck size={18} />
                        <span>Add to Fleet Order</span>
                      </>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  className={styles.quoteOrderBtn}
                  onClick={() => {
                    if (isQuoteOnly) {
                      navigate("/quick-order");
                      return;
                    }
                    add(product, qty);
                    navigate("/cart");
                  }}
                >
                  <span>{isQuoteOnly ? "Bulk Order Pad" : "Quick Checkout"}</span>
                </button>
              </div>
            </div>

            {/* Logistics & Delivery Highlights */}
            <div className={styles.logisticsCard}>
              <div className={styles.logisticsItem}>
                <Truck size={16} />
                <div>
                  <strong>Fast Commercial Freight:</strong> Same-day dispatch from Dallas Hub if
                  placed by 4:00 PM CST.
                </div>
              </div>
              <div className={styles.logisticsItem}>
                <Clock size={16} />
                <div>
                  <strong>30-Day Commercial Terms:</strong> Invoiced via Net-30 for verified shop
                  and fleet accounts.
                </div>
              </div>
              {product.coreChargeCents ? (
                <div className={styles.logisticsItem}>
                  <Layers size={16} />
                  <div>
                    <strong>Core Deposit:</strong> {formatMoney(product.coreChargeCents)} refundable
                    upon receipt of original core assembly.
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* 4. Below the Fold: Technical Tabs (Compound Component Architecture) */}
        <section className={styles.technicalTabsSection}>
          <Tabs defaultValue="specs">
            <Tabs.List ariaLabel="Technical Part Information Tabs">
              <Tabs.Trigger value="specs">Specifications</Tabs.Trigger>
              <Tabs.Trigger value="fitment" badge={fitmentBadgeCount || product.fitment.length}>
                Vehicle Applications
              </Tabs.Trigger>
              <Tabs.Trigger value="crossref" badge={crossRefRows.length}>
                OEM Cross-Reference
              </Tabs.Trigger>
              <Tabs.Trigger value="warranty">Commercial Warranty</Tabs.Trigger>
            </Tabs.List>

            {/* TAB 1: Specifications */}
            <Tabs.Content value="specs">
              <table className={styles.specsTable}>
                <tbody>
                  <tr>
                    <th>Manufacturer Brand</th>
                    <td>{product.brand} Commercial Division</td>
                  </tr>
                  <tr>
                    <th>Part Number / SKU</th>
                    <td>{product.sku}</td>
                  </tr>
                  <tr>
                    <th>Category</th>
                    <td>{product.categoryName || product.category}</td>
                  </tr>
                  <tr>
                    <th>Packaging Format</th>
                    <td>{product.packLabel}</td>
                  </tr>
                  <tr>
                    <th>Unit of Sale &amp; MOQ</th>
                    <td>
                      {product.unitOfSale || "Each"} (Minimum Order Qty: {currentMoq})
                    </td>
                  </tr>
                  <tr>
                    <th>Warehouse Location</th>
                    <td>
                      {techSpec.bayLocation} ·{" "}
                      {isQuoteOnly
                        ? "Special Commercial Allocation"
                        : `${product.stock.quantityAvailable ?? 50} units ready`}
                    </td>
                  </tr>
                  <tr>
                    <th>Engineering Material / Spec</th>
                    <td>{techSpec.materialGrade}</td>
                  </tr>
                  <tr>
                    <th>Quality Certification</th>
                    <td>{techSpec.certification}</td>
                  </tr>
                  {product.coreChargeCents ? (
                    <tr>
                      <th>Refundable Core Deposit</th>
                      <td>{formatMoney(product.coreChargeCents)} per unit</td>
                    </tr>
                  ) : null}
                  <tr>
                    <th>Technical Description</th>
                    <td>{product.description || "High-reliability commercial vehicle component."}</td>
                  </tr>
                </tbody>
              </table>
            </Tabs.Content>

            {/* TAB 2: Vehicle Applications (Dynamically resolved from product.fitment) */}
            <Tabs.Content value="fitment">
              <div className={styles.fitmentGrid}>
                {fitmentVehicles.matched.map((fv) => {
                  const isActiveVehicle = vehicle?.id === fv.id;
                  return (
                    <div
                      key={fv.id}
                      className={`${styles.fitmentCard} ${isActiveVehicle ? styles.activeFitmentCard : ""}`}
                    >
                      <span className={styles.fitmentVehicleName}>
                        {fv.year} {fv.make} {fv.model}
                      </span>
                      <span className={styles.fitmentSubtext}>
                        {fv.engine || "Commercial Fleet Duty"}
                        {fv.vin ? ` · VIN Prefix: ${fv.vin.slice(0, 8)}` : ""}
                      </span>
                      <span className={styles.fitmentStatusTag}>
                        <CheckCircle2 size={14} />{" "}
                        {isActiveVehicle ? "Matches Your Active Vehicle" : "Direct OE Replacement"}
                      </span>
                    </div>
                  );
                })}

                {fitmentVehicles.includesUniversal && (
                  <div className={styles.fitmentCard}>
                    <span className={styles.fitmentVehicleName}>Universal Commercial Spec</span>
                    <span className={styles.fitmentSubtext}>
                      Standard North American Commercial &amp; Fleet Duty Platforms
                    </span>
                    <span className={styles.fitmentStatusTag}>
                      <CheckCircle2 size={14} /> Verified Universal Compatibility
                    </span>
                  </div>
                )}

                {fitmentVehicles.matched.length === 0 && !fitmentVehicles.includesUniversal && (
                  <div className={styles.fitmentCard}>
                    <span className={styles.fitmentVehicleName}>Application-Specific Fitment</span>
                    <span className={styles.fitmentSubtext}>
                      Fitment IDs: {product.fitment.join(", ")}
                    </span>
                    <span className={styles.fitmentStatusTag}>
                      <CheckCircle2 size={14} /> Verify with OEM Cross-Reference
                    </span>
                  </div>
                )}
              </div>
            </Tabs.Content>

            {/* TAB 3: OEM Cross-Reference (Dynamically parsed from product.supersedes & SKU) */}
            <Tabs.Content value="crossref">
              <p style={{ color: "#64748b", fontSize: "0.875rem", marginBottom: "1rem" }}>
                Interchangeable OEM and commercial aftermarket reference numbers verified for{" "}
                <strong>{product.name}</strong> ({product.sku}).
              </p>
              <table className={styles.crossrefTable}>
                <thead>
                  <tr>
                    <th>Manufacturer / Brand</th>
                    <th>Interchange Part #</th>
                    <th>Grade / Series</th>
                    <th>Fitment Type</th>
                  </tr>
                </thead>
                <tbody>
                  {crossRefRows.map((row, idx) => (
                    <tr key={`${row.partNumber}-${idx}`}>
                      <td>{row.brand}</td>
                      <td className={styles.codeCell}>{row.partNumber}</td>
                      <td>{row.grade}</td>
                      <td>{row.fitmentType}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Tabs.Content>

            {/* TAB 4: Commercial Warranty & Returns */}
            <Tabs.Content value="warranty">
              <div className={styles.warrantyPolicy}>
                <div>
                  <h3>24-Month / 24,000-Mile Commercial Fleet Warranty</h3>
                  <p>
                    All Bayline Supply components are warranted against defects in materials and
                    workmanship under normal commercial use. If a component fails within the warranty
                    period, submit an RMA through your shop dashboard for an immediate advance
                    replacement with prepaid return shipping.
                  </p>
                </div>
                <div>
                  <h3>Core Credit Program & 24-Hour Reimbursement</h3>
                  <ul>
                    <li>
                      Cores must be returned in the original manufacturer packaging within 45 days
                      of receipt.
                    </li>
                    <li>
                      Core deposits are inspected and processed at the Dallas Hub within 24 hours of
                      dock arrival.
                    </li>
                    <li>
                      Approved core refunds are directly credited to your commercial account balance
                      or payment card.
                    </li>
                  </ul>
                </div>
              </div>
            </Tabs.Content>
          </Tabs>
        </section>

        {/* 5. Frequently Ordered Together / Related Fleet Parts */}
        {relatedProducts.length > 0 && (
          <section className={styles.relatedSection}>
            <h2 className={styles.relatedHeading}>Frequently Ordered Together in Fleet Service</h2>
            <div className={styles.relatedGrid}>
              {relatedProducts.map((rel) => {
                const relPrice = priceFor(rel.listPriceCents, account, 1);
                return (
                  <Link
                    key={rel.sku}
                    to={`/product/${rel.sku}`}
                    className={styles.relatedCard}
                  >
                    <div>
                      <div className={styles.relatedImgWrapper}>
                        <img
                          src={rel.image || getProductFallbackImage(rel.category, rel.name)}
                          alt={rel.name}
                          loading="lazy"
                          onError={(e) => {
                            const target = e.currentTarget;
                            const fallback = getProductFallbackImage(rel.category, rel.name);
                            if (target.src !== fallback && !target.src.endsWith(fallback)) {
                              target.src = fallback;
                            }
                          }}
                        />
                      </div>
                      <div className={styles.relatedBrand}>{rel.brand}</div>
                      <h3 className={styles.relatedName}>{rel.name}</h3>
                      <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                        SKU: {rel.sku}
                      </div>
                    </div>
                    <div className={styles.relatedPriceRow}>
                      <span style={{ fontWeight: 800, color: "#0f172a", fontSize: "1rem" }}>
                        {formatMoney(relPrice)}
                      </span>
                      <span
                        style={{
                          fontSize: "0.8125rem",
                          fontWeight: 700,
                          color: "#f97316",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.25rem",
                        }}
                      >
                        View <ArrowRight size={14} />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

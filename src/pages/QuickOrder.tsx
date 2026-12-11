import { useState, useMemo } from "react";
import type { ChangeEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronRight,
  Plus,
  Trash2,
  FileSpreadsheet,
  Table2,
  Upload,
  AlertCircle,
  CheckCircle2,
  ShoppingCart,
  ArrowRight,
} from "lucide-react";

import type { Product } from "@/data/products";
import { PRODUCTS } from "@/data/products";
import { getProducts, getProductFallbackImage } from "@/services/productApi";
import { handoffToWooCommerce } from "@/services/orderApi";
import { useCart } from "@/context/CartContext";
import { useAccount } from "@/context/AccountContext";
import { useVehicle } from "@/context/VehicleContext";
import { useToast } from "@/context/ToastContext";
import { formatMoney } from "@/lib/money";
import { priceFor, lineTotalFor, savingsFor } from "@/lib/pricing";
import {
  buildSkuLookupMap,
  normalizeSku,
  parseBulkOrderText,
} from "@/lib/quickOrderParser";
import { StockChip } from "@/components/ui/StockChip";
import { Button } from "@/components/ui/Button";
import styles from "./QuickOrder.module.scss";

interface PadRow {
  id: string;
  skuQuery: string;
  qty: number;
}

type InputMode = "pad" | "bulk";

let rowCounter = 1;
function makeRowId(): string {
  rowCounter += 1;
  return `qo-row-${rowCounter}`;
}

function createEmptyRows(count: number): PadRow[] {
  return Array.from({ length: count }, () => ({
    id: makeRowId(),
    skuQuery: "",
    qty: 1,
  }));
}

export default function QuickOrder() {
  const navigate = useNavigate();
  const { add, openDrawer } = useCart();
  const { account, accountName, accountLabel, isAuthenticated } = useAccount();
  const { vehicle } = useVehicle();
  const { showToast } = useToast();

  // 1. Live WooCommerce catalog with instant placeholder fallback
  const { data: catalogProducts = PRODUCTS } = useQuery<Product[]>({
    queryKey: ["quick-order-catalog"],
    queryFn: () => getProducts(100),
    placeholderData: PRODUCTS,
    staleTime: 60 * 1000,
  });

  const skuMap = useMemo(
    () => buildSkuLookupMap(catalogProducts),
    [catalogProducts]
  );

  // 2. Local Quick Order State
  const [mode, setMode] = useState<InputMode>("pad");
  const [rows, setRows] = useState<PadRow[]>(() => createEmptyRows(5));
  const [focusedRowId, setFocusedRowId] = useState<string | null>(null);
  const [bulkText, setBulkText] = useState<string>("");
  const [isSyncingWc, setIsSyncingWc] = useState(false);

  // 3. Resolve pad rows against live SKU map
  const resolvedRows = useMemo(() => {
    return rows.map((row) => {
      const cleaned = normalizeSku(row.skuQuery);
      const product = cleaned ? skuMap.get(cleaned) || null : null;
      const effectiveQty = product
        ? Math.max(product.moq || 1, Math.max(1, row.qty))
        : Math.max(1, row.qty);

      return {
        ...row,
        cleanedSku: cleaned,
        product,
        effectiveQty,
        isMissing: Boolean(cleaned) && !product,
      };
    });
  }, [rows, skuMap]);

  // 4. Parse bulk textarea lines live
  const parsedBulkLines = useMemo(
    () => parseBulkOrderText(bulkText, skuMap),
    [bulkText, skuMap]
  );

  const matchedBulkLines = useMemo(
    () => parsedBulkLines.filter((line) => line.status === "matched" && line.product),
    [parsedBulkLines]
  );

  // 5. Compute active items summary based on current mode
  const activeOrderLines = useMemo(() => {
    if (mode === "bulk") {
      return matchedBulkLines
        .filter((l): l is typeof l & { product: Product } => l.product !== null)
        .map((l) => ({ product: l.product, qty: l.qty }));
    }

    return resolvedRows
      .filter((r): r is typeof r & { product: Product } => r.product !== null)
      .map((r) => ({ product: r.product, qty: r.effectiveQty }));
  }, [mode, matchedBulkLines, resolvedRows]);

  const summary = useMemo(() => {
    let totalUnits = 0;
    let subtotalCents = 0;
    let savingsCents = 0;
    let coreCents = 0;

    for (const { product, qty } of activeOrderLines) {
      totalUnits += qty;
      if (product.stock.status !== "quote_only" && product.listPriceCents > 0) {
        subtotalCents += lineTotalFor(product.listPriceCents, account, qty);
        savingsCents += savingsFor(product.listPriceCents, account, qty).totalSavingsCents;
      }
      coreCents += (product.coreChargeCents || 0) * qty;
    }

    return {
      skuCount: activeOrderLines.length,
      totalUnits,
      subtotalCents,
      savingsCents,
      coreCents,
      grandTotalCents: subtotalCents + coreCents,
    };
  }, [activeOrderLines, account]);

  // 6. Row manipulation handlers
  const updateRow = (id: string, patch: Partial<PadRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const removeRow = (id: string) => {
    setRows((prev) => {
      const next = prev.filter((r) => r.id !== id);
      return next.length > 0 ? next : createEmptyRows(1);
    });
  };

  const handleSelectSuggestion = (rowId: string, product: Product) => {
    updateRow(rowId, {
      skuQuery: product.sku,
      qty: Math.max(1, product.moq || 1),
    });
    setFocusedRowId(null);
  };

  const handleCsvUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      if (content) {
        setBulkText(content);
        setMode("bulk");
        showToast(`Loaded ${file.name} into Bulk Importer.`);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleTransferBulkToPad = () => {
    if (matchedBulkLines.length === 0) return;
    const transferred: PadRow[] = matchedBulkLines.map((line) => ({
      id: makeRowId(),
      skuQuery: line.skuInput,
      qty: line.qty,
    }));
    setRows([...transferred, ...createEmptyRows(2)]);
    setMode("pad");
    showToast(`Loaded ${transferred.length} matched SKUs into Order Pad.`);
  };

  const handleAddAllToCart = () => {
    if (activeOrderLines.length === 0) return;
    for (const { product, qty } of activeOrderLines) {
      add(product, qty);
    }
    showToast(
      `Added ${summary.totalUnits} units (${summary.skuCount} SKUs) to cart`,
      "View Cart",
      openDrawer
    );
  };

  const handleDirectWooCommerceCheckout = async () => {
    if (activeOrderLines.length === 0 || isSyncingWc) return;
    if (!isAuthenticated) {
      for (const { product, qty } of activeOrderLines) {
        add(product, qty);
      }
      showToast("Items saved to cart. Sign in for B2B rates or continue as a guest.");
      navigate("/login", {
        state: { from: "/cart", checkoutIntent: true },
      });
      return;
    }
    setIsSyncingWc(true);
    try {
      const url = await handoffToWooCommerce(
        activeOrderLines.map(({ product, qty }) => ({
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
      setIsSyncingWc(false);
      showToast(
        err instanceof Error ? err.message : "Unable to open checkout. Please try again."
      );
    }
  };

  return (
    <div className={styles.quickOrderPage}>
      <div className={styles.container}>
        {/* Breadcrumbs */}
        <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={14} />
          <Link to="/shop">Catalog</Link>
          <ChevronRight size={14} />
          <span>Quick Order</span>
        </nav>

        {/* Page Header + Mode Toggle */}
        <header className={styles.pageHeader}>
          <div>
            <span className={styles.eyebrow}>FAST COMMERCIAL PROCUREMENT</span>
            <h1 className={styles.pageTitle}>Bulk SKU Quick Order Pad</h1>
            <p className={styles.pageSubtitle}>
              Enter part numbers directly or paste a shop spreadsheet to validate stock, apply{" "}
              <strong>{accountLabel}</strong> contract pricing, and check out in seconds.
            </p>
          </div>

          <div className={styles.modeSwitch} role="tablist" aria-label="Quick Order Input Mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "pad"}
              className={`${styles.modeBtn} ${mode === "pad" ? styles.activeMode : ""}`}
              onClick={() => setMode("pad")}
            >
              <Table2 size={15} strokeWidth={1.75} />
              <span>SKU Entry Pad</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "bulk"}
              className={`${styles.modeBtn} ${mode === "bulk" ? styles.activeMode : ""}`}
              onClick={() => setMode("bulk")}
            >
              <FileSpreadsheet size={15} strokeWidth={1.75} />
              <span>Paste / CSV Import</span>
            </button>
          </div>
        </header>

        {/* Main Two-Column Grid */}
        <div className={styles.layoutGrid}>
          {/* Left: Entry Pad or Bulk Paste */}
          <section className={styles.padCard}>
            <div className={styles.padHeader}>
              <strong>
                {mode === "pad"
                  ? `Line-by-Line SKU Entry (${rows.length} Rows)`
                  : "Paste SKU List or Upload CSV"}
              </strong>
              <div className={styles.padHeaderActions}>
                {mode === "pad" ? (
                  <>
                    <button
                      type="button"
                      className={styles.smallActionBtn}
                      onClick={() => setRows((prev) => [...prev, ...createEmptyRows(3)])}
                    >
                      <Plus size={14} />
                      <span>Add 3 Rows</span>
                    </button>
                    <button
                      type="button"
                      className={styles.smallActionBtn}
                      onClick={() => setRows(createEmptyRows(5))}
                    >
                      Reset Pad
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className={styles.smallActionBtn}
                    onClick={() => setBulkText("")}
                  >
                    Clear Text
                  </button>
                )}
              </div>
            </div>

            {mode === "pad" ? (
              <>
                <div className={styles.rowsList}>
                  {resolvedRows.map((row, idx) => {
                    const queryLower = row.skuQuery.trim().toLowerCase();
                    const suggestions =
                      focusedRowId === row.id && queryLower.length >= 1 && !row.product
                        ? catalogProducts
                            .filter(
                              (p) =>
                                p.sku.toLowerCase().includes(queryLower) ||
                                p.name.toLowerCase().includes(queryLower)
                            )
                            .slice(0, 6)
                        : [];

                    const lineCents = row.product
                      ? lineTotalFor(row.product.listPriceCents, account, row.effectiveQty)
                      : 0;
                    const unitCents = row.product
                      ? priceFor(row.product.listPriceCents, account, row.effectiveQty)
                      : 0;

                    return (
                      <div key={row.id} className={styles.skuRow}>
                        <span className={styles.rowIndex}>
                          {String(idx + 1).padStart(2, "0")}
                        </span>

                        <div className={styles.skuInputBox}>
                          <input
                            type="text"
                            className={`${styles.skuInput} ${
                              row.product
                                ? styles.inputMatched
                                : row.isMissing
                                ? styles.inputNotFound
                                : ""
                            }`}
                            placeholder="SKU or part name..."
                            value={row.skuQuery}
                            onFocus={() => setFocusedRowId(row.id)}
                            onBlur={() => {
                              window.setTimeout(() => {
                                setFocusedRowId((curr) => (curr === row.id ? null : curr));
                              }, 150);
                            }}
                            onChange={(e) => updateRow(row.id, { skuQuery: e.target.value })}
                            aria-label={`SKU for row ${idx + 1}`}
                          />

                          {suggestions.length > 0 && (
                            <div className={styles.suggestionsMenu} role="listbox">
                              {suggestions.map((sug) => (
                                <button
                                  key={sug.sku}
                                  type="button"
                                  className={styles.suggestionItem}
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    handleSelectSuggestion(row.id, sug);
                                  }}
                                >
                                  <strong>{sug.sku}</strong>
                                  <span>{sug.name}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className={styles.productCell}>
                          {row.product ? (
                            <>
                              <img
                                src={
                                  row.product.image ||
                                  getProductFallbackImage(row.product.category, row.product.name)
                                }
                                alt=""
                                className={styles.rowThumb}
                                onError={(e) => {
                                  const target = e.currentTarget;
                                  const fallback = getProductFallbackImage(
                                    row.product?.category,
                                    row.product?.name
                                  );
                                  if (target.src !== fallback && !target.src.endsWith(fallback)) {
                                    target.src = fallback;
                                  }
                                }}
                              />
                              <div className={styles.productMeta}>
                                <Link
                                  to={`/product/${row.product.sku}`}
                                  className={styles.productTitle}
                                >
                                  {row.product.name}
                                </Link>
                                <div className={styles.productSub}>
                                  <span>{formatMoney(unitCents)} ea</span>
                                  <StockChip
                                    status={row.product.stock.status}
                                    hub={row.product.stock.hub}
                                  />
                                </div>
                              </div>
                            </>
                          ) : row.isMissing ? (
                            <div className={styles.notFoundMsg}>
                              <AlertCircle size={15} />
                              <span>SKU &ldquo;{row.cleanedSku}&rdquo; not in catalog</span>
                            </div>
                          ) : (
                            <span className={styles.emptyHint}>
                              Type part number or keyword to match catalog
                            </span>
                          )}
                        </div>

                        <input
                          type="number"
                          className={styles.qtyInput}
                          min={row.product?.moq || 1}
                          max={999}
                          disabled={!row.product}
                          value={row.product ? row.effectiveQty : row.qty}
                          onChange={(e) =>
                            updateRow(row.id, {
                              qty: Math.max(1, parseInt(e.target.value, 10) || 1),
                            })
                          }
                          aria-label={`Quantity for row ${idx + 1}`}
                        />

                        <div className={styles.lineTotalCell}>
                          {row.product ? formatMoney(lineCents) : "—"}
                        </div>

                        <button
                          type="button"
                          className={styles.removeBtn}
                          onClick={() => removeRow(row.id)}
                          aria-label={`Remove row ${idx + 1}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className={styles.padFooter}>
                  <button
                    type="button"
                    className={styles.smallActionBtn}
                    onClick={() => setRows((prev) => [...prev, ...createEmptyRows(1)])}
                  >
                    <Plus size={14} />
                    <span>Add Another Line</span>
                  </button>
                  <span style={{ fontSize: "0.75rem", color: "#5c6b7a" }}>
                    Catalog Indexed: {catalogProducts.length} active SKUs
                  </span>
                </div>
              </>
            ) : (
              <div className={styles.bulkBody}>
                <textarea
                  className={styles.bulkTextarea}
                  placeholder={`Paste one part per line (formats supported):\nBL-SKU-1001, 4\nBL-SKU-1002 10\nBL-SKU-1003 x 2`}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  aria-label="Bulk SKU paste input"
                />

                <div className={styles.bulkActionsRow}>
                  <label className={styles.fileUploadLabel}>
                    <Upload size={15} />
                    <span>Upload .CSV / .TXT File</span>
                    <input type="file" accept=".csv,.txt" onChange={handleCsvUpload} />
                  </label>

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={matchedBulkLines.length === 0}
                    onClick={handleTransferBulkToPad}
                  >
                    Load {matchedBulkLines.length} Matched Lines into Pad
                  </Button>
                </div>

                {parsedBulkLines.length > 0 && (
                  <div className={styles.parsePreviewList}>
                    {parsedBulkLines.map((line) => (
                      <div
                        key={`${line.lineNumber}-${line.rawLine}`}
                        className={`${styles.parseRow} ${
                          line.status !== "matched" ? styles.parseRowError : ""
                        }`}
                      >
                        <span>
                          Line {line.lineNumber}: <strong>{line.skuInput}</strong>{" "}
                          {line.product ? `— ${line.product.name} (Qty: ${line.qty})` : ""}
                        </span>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                          {line.status === "matched" ? (
                            <>
                              <CheckCircle2 size={14} color="#15803d" />
                              <strong style={{ color: "#15803d" }}>Matched</strong>
                            </>
                          ) : line.status === "not_found" ? (
                            "SKU Not Found"
                          ) : (
                            "Invalid Format"
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Right: Batch Summary */}
          <aside className={styles.summaryPanel}>
            <h2>Batch Summary</h2>

            <div className={styles.tierPill}>
              <span>Active Pricing Tier</span>
              <strong>
                {accountName} ({accountLabel})
              </strong>
            </div>

            <div className={styles.summaryRow}>
              <span>Valid Matched SKUs</span>
              <strong>{summary.skuCount}</strong>
            </div>

            <div className={styles.summaryRow}>
              <span>Total Order Units</span>
              <strong>{summary.totalUnits}</strong>
            </div>

            <div className={styles.summaryRow}>
              <span>Parts Subtotal</span>
              <strong>{formatMoney(summary.subtotalCents)}</strong>
            </div>

            {summary.savingsCents > 0 && (
              <div className={`${styles.summaryRow} ${styles.savings}`}>
                <span>Contract &amp; Volume Savings</span>
                <span>-{formatMoney(summary.savingsCents)}</span>
              </div>
            )}

            {summary.coreCents > 0 && (
              <div className={styles.summaryRow}>
                <span>Refundable Core Deposits</span>
                <strong>{formatMoney(summary.coreCents)}</strong>
              </div>
            )}

            <div className={styles.totalRow}>
              <strong>Estimated Batch Total</strong>
              <strong>{formatMoney(summary.grandTotalCents)}</strong>
            </div>

            <button
              type="button"
              className={styles.primaryCta}
              disabled={summary.skuCount === 0 || isSyncingWc}
              onClick={handleAddAllToCart}
            >
              <ShoppingCart size={17} />
              <span>Add All ({summary.skuCount} SKUs) to Cart</span>
            </button>

            <Button
              variant="secondary"
              fullWidth
              disabled={summary.skuCount === 0 || isSyncingWc}
              onClick={handleDirectWooCommerceCheckout}
            >
              <span>
                {isSyncingWc
                  ? "Opening Checkout..."
                  : "Proceed to Checkout"}
              </span>
              {!isSyncingWc && <ArrowRight size={15} />}
            </Button>
          </aside>
        </div>
      </div>
    </div>
  );
}

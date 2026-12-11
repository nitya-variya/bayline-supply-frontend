import { useState, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  X,
  SlidersHorizontal,
  Check,
  RotateCcw,
  Truck,
  ArrowUpDown,
  Filter,
} from "lucide-react";

import type { Product } from "@/data/products";
import { PRODUCTS } from "@/data/products";
import { getProducts, getProductFallbackImage } from "@/services/productApi";

// Application Contexts
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { useVehicle } from "@/context/VehicleContext";

// UI Primitives
import { PriceTag } from "@/components/ui/PriceTag";
import { QtyStepper } from "@/components/ui/QtyStepper";
import { StockChip } from "@/components/ui/StockChip";
import { SkuChip } from "@/components/ui/SkuChip";

import styles from "./Shop.module.scss";

type SortOption = "featured" | "price_asc" | "price_desc" | "name_asc";

export default function Shop() {
  // 1. URL Query Parameters Management
  const [searchParams, setSearchParams] = useSearchParams();

  // Read active filter states directly from the URL query string
  const activeCategory = searchParams.get("category") || "all";
  const searchQuery = searchParams.get("search") || "";
  const activeBrand = searchParams.get("brand") || "all";
  const activeSort = (searchParams.get("sort") as SortOption) || "featured";
  const inStockOnly = searchParams.get("instock") === "true";

  // 2. Global Application Contexts
  const { add, openDrawer } = useCart();
  const { showToast } = useToast();
  const { vehicle, clearVehicle } = useVehicle();

  // 3. Local Component State
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [addedSkus, setAddedSkus] = useState<Record<string, boolean>>({});
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  // 4. Data Fetching via TanStack React Query (Stale-While-Revalidate)
  const { data: rawProducts = PRODUCTS } = useQuery({
    queryKey: ["shop-products"],
    queryFn: () => getProducts(50),
    placeholderData: PRODUCTS,
    staleTime: 60 * 1000,
  });

  // Helper function to update URL search parameters cleanly
  const updateFilter = (key: string, value: string | null) => {
    const nextParams = new URLSearchParams(searchParams);
    if (!value || value === "all" || value === "false") {
      nextParams.delete(key);
    } else {
      nextParams.set(key, value);
    }
    setSearchParams(nextParams);
  };

  const resetAllFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  // 5. Derive Unique Filter Options & Item Counts (Memoized)
  const categoriesList = useMemo(() => {
    const map = new Map<string, { label: string; count: number }>();
    map.set("all", { label: "All Categories", count: rawProducts.length });

    rawProducts.forEach((p) => {
      const catSlug = p.category || "uncategorized";
      let label = p.categoryName || catSlug;
      if (catSlug === "fluids-chemicals") label = "Fluids & Chemicals";
      else if (catSlug === "batteries-electrical") label = "Batteries & Electrical";
      else if (catSlug === "belts-hoses-cooling") label = "Belts & Cooling";
      else if (catSlug === "fleet-heavy-duty") label = "Fleet & Heavy-Duty";
      else if (catSlug === "brakes") label = "Brakes";
      else if (catSlug === "filters") label = "Filters";

      const current = map.get(catSlug) || { label, count: 0 };
      map.set(catSlug, { label, count: current.count + 1 });
    });

    return Array.from(map.entries()).map(([slug, data]) => ({
      slug,
      label: data.label,
      count: data.count,
    }));
  }, [rawProducts]);

  const brandsList = useMemo(() => {
    const set = new Set<string>();
    rawProducts.forEach((p) => {
      if (p.brand) set.add(p.brand);
    });
    return Array.from(set).sort();
  }, [rawProducts]);

  // 6. Filter & Sort Logic (Optimized with useMemo)
  const filteredProducts = useMemo(() => {
    return rawProducts
      .filter((product) => {
        // A. Category Filter
        if (activeCategory !== "all") {
          const matchExact = product.category === activeCategory;
          const matchPrefix =
            product.category?.startsWith(activeCategory) ||
            activeCategory.startsWith(product.category);
          if (!matchExact && !matchPrefix) return false;
        }

        // B. Search Keyword Filter (Title, SKU, Brand, Description, OEM Interchange)
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchTitle = product.name.toLowerCase().includes(q);
          const matchSku = product.sku.toLowerCase().includes(q);
          const matchBrand = product.brand?.toLowerCase().includes(q);
          const matchDesc = product.description?.toLowerCase().includes(q);
          const matchSupersedes = product.supersedes?.toLowerCase().includes(q);
          if (!matchTitle && !matchSku && !matchBrand && !matchDesc && !matchSupersedes) {
            return false;
          }
        }

        // C. Brand Filter
        if (activeBrand !== "all" && product.brand !== activeBrand) {
          return false;
        }

        // D. In Stock Only Filter
        if (inStockOnly && product.stock.status !== "in_stock") {
          return false;
        }

        // E. Vehicle Fitment Filter
        if (vehicle) {
          const isUniversal = product.fitment.includes("universal");
          const matchesVehicleId = product.fitment.includes(vehicle.id);
          if (!isUniversal && !matchesVehicleId) return false;
        }

        return true;
      })
      .sort((a, b) => {
        // Sorting Algorithm
        if (activeSort === "price_asc") {
          return a.listPriceCents - b.listPriceCents;
        }
        if (activeSort === "price_desc") {
          return b.listPriceCents - a.listPriceCents;
        }
        if (activeSort === "name_asc") {
          return a.name.localeCompare(b.name);
        }
        // Default: Featured products first
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return 0;
      });
  }, [rawProducts, activeCategory, searchQuery, activeBrand, inStockOnly, activeSort, vehicle]);

  // 7. Quantity and Cart Handlers
  const getProductQty = (sku: string): number => {
    return quantities[sku] ?? 1;
  };

  const handleQtyChange = (sku: string, nextQty: number) => {
    const clamped = Math.max(1, Math.min(999, nextQty));
    setQuantities((prev) => ({ ...prev, [sku]: clamped }));
  };

  const handleAddToCart = (product: Product) => {
    const qty = getProductQty(product.sku);
    add(product, qty);

    // Provide visual feedback on button
    setAddedSkus((prev) => ({ ...prev, [product.sku]: true }));
    setTimeout(() => {
      setAddedSkus((prev) => ({ ...prev, [product.sku]: false }));
    }, 1500);

    // Trigger toast notification with instant drawer shortcut
    showToast(`Added ${qty} × ${product.name} to cart`, "View cart", () => {
      openDrawer();
    });
  };

  const hasActiveFilters =
    activeCategory !== "all" ||
    searchQuery !== "" ||
    activeBrand !== "all" ||
    inStockOnly;

  return (
    <div className={styles.shopPage}>
      <div className={styles.container}>
        {/* Breadcrumb Navigation */}
        <nav className={styles.breadcrumbs} aria-label="Breadcrumbs">
          <Link to="/">Home</Link>
          <span className={styles.separator}>/</span>
          <span className={styles.current}>Commercial Parts Catalog</span>
        </nav>

        {/* Page Header */}
        <header className={styles.headerSection}>
          <div className={styles.titleRow}>
            <div>
              <h1 className={styles.pageTitle}>COMMERCIAL PARTS CATALOG</h1>
              <p className={styles.pageSubtitle}>
                Live inventory from the Dallas Distribution Hub. Direct OEM-spec commercial components with verified fitment and trade pricing.
              </p>
            </div>
          </div>
        </header>

        {/* Vehicle Lock-in Banner (Active when vehicle is selected in context) */}
        {vehicle && (
          <div className={styles.vehicleBanner} role="status">
            <div className={styles.vehicleInfo}>
              <Truck size={20} className={styles.vehicleIcon} aria-hidden="true" />
              <span>
                Verified Fitment Active: <strong>{vehicle.year} {vehicle.make} {vehicle.model}</strong>
              </span>
            </div>
            <button
              type="button"
              className={styles.clearVehicleBtn}
              onClick={clearVehicle}
            >
              Clear vehicle filter
            </button>
          </div>
        )}

        {/* Top Controls Bar (Search + Sort + Mobile Filter Toggle) */}
        <div className={styles.controlsBar}>
          {/* Live Search Input */}
          <div className={styles.searchWrapper}>
            <Search size={16} className={styles.searchIcon} aria-hidden="true" />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search parts by name, SKU (e.g. BL-BRK), or brand..."
              value={searchQuery}
              onChange={(e) => updateFilter("search", e.target.value)}
              aria-label="Search parts"
            />
            {searchQuery && (
              <button
                type="button"
                className={styles.clearSearchBtn}
                onClick={() => updateFilter("search", "")}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className={styles.controlsRight}>
            {/* Sorting Dropdown */}
            <div className={styles.sortWrapper}>
              <ArrowUpDown size={15} className={styles.sortIcon} aria-hidden="true" />
              <label htmlFor="sort-select" className={styles.sortLabel}>
                Sort by:
              </label>
              <select
                id="sort-select"
                className={styles.sortSelect}
                value={activeSort}
                onChange={(e) => updateFilter("sort", e.target.value)}
              >
                <option value="featured">Featured First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name_asc">Part Name (A-Z)</option>
              </select>
            </div>

            {/* Mobile Filter Toggle Button */}
            <button
              type="button"
              className={styles.mobileFilterToggle}
              onClick={() => setIsMobileDrawerOpen(true)}
              aria-label="Open filter options"
            >
              <SlidersHorizontal size={15} />
              <span>Filters {hasActiveFilters && "•"}</span>
            </button>
          </div>
        </div>

        {/* 2-Column Catalog Grid Layout */}
        <div className={styles.catalogLayout}>
          {/* Left Sidebar Filters (Desktop) */}
          <aside className={styles.sidebar} aria-label="Product Filters">
            {/* Category Filter */}
            <div className={styles.filterGroup}>
              <div className={styles.filterHeader}>
                <h2 className={styles.filterTitle}>Category</h2>
              </div>
              <div className={styles.filterList} role="listbox">
                {categoriesList.map((cat) => {
                  const isActive = activeCategory === cat.slug;
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      className={`${styles.categoryBtn} ${
                        isActive ? styles.activeCategory : ""
                      }`}
                      onClick={() => updateFilter("category", cat.slug)}
                    >
                      <span>{cat.label}</span>
                      <span className={styles.countBadge}>{cat.count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Availability Filter */}
            <div className={styles.filterGroup}>
              <div className={styles.filterHeader}>
                <h2 className={styles.filterTitle}>Availability</h2>
              </div>
              <label className={styles.checkboxItem}>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) =>
                    updateFilter("instock", e.target.checked ? "true" : "false")
                  }
                />
                <span>In Stock at Dallas Hub</span>
              </label>
            </div>

            {/* Brand Filter */}
            <div className={styles.filterGroup}>
              <div className={styles.filterHeader}>
                <h2 className={styles.filterTitle}>Manufacturer</h2>
              </div>
              <div className={styles.filterList}>
                <button
                  type="button"
                  className={`${styles.categoryBtn} ${
                    activeBrand === "all" ? styles.activeCategory : ""
                  }`}
                  onClick={() => updateFilter("brand", "all")}
                >
                  <span>All Brands</span>
                </button>
                {brandsList.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    className={`${styles.categoryBtn} ${
                      activeBrand === brand ? styles.activeCategory : ""
                    }`}
                    onClick={() => updateFilter("brand", brand)}
                  >
                    <span>{brand}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Reset All Filters Button */}
            {hasActiveFilters && (
              <button
                type="button"
                className={styles.resetAllBtn}
                onClick={resetAllFilters}
              >
                <RotateCcw size={13} style={{ marginRight: "6px" }} />
                Reset All Filters
              </button>
            )}
          </aside>

          {/* Right Column: Products Main Grid */}
          <main className={styles.productsMain}>
            <div className={styles.statusBar}>
              <span className={styles.resultsCount}>
                Showing <strong>{filteredProducts.length}</strong> commercial {filteredProducts.length === 1 ? "part" : "parts"}
              </span>
            </div>

            {filteredProducts.length === 0 ? (
              <div className={styles.emptyState}>
                <Filter size={40} className={styles.emptyIcon} aria-hidden="true" />
                <h2 className={styles.emptyTitle}>No matching parts found</h2>
                <p className={styles.emptyText}>
                  We couldn't find any components matching your active filters or vehicle selection.
                </p>
                <button
                  type="button"
                  className={styles.resetAllBtn}
                  onClick={resetAllFilters}
                  style={{ maxWidth: "200px" }}
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className={styles.productGrid}>
                {filteredProducts.map((product) => {
                  const currentQty = getProductQty(product.sku);
                  const isAdded = !!addedSkus[product.sku];

                  return (
                    <article key={product.sku} className={styles.card}>
                      <div>
                        {/* Product Image */}
                        <div className={styles.imageWrapper}>
                          <Link to={`/product/${product.sku}`}>
                            <img
                              src={product.image || getProductFallbackImage(product.category, product.name)}
                              alt={product.name}
                              loading="lazy"
                              onError={(e) => {
                                const target = e.currentTarget;
                                const fallback = getProductFallbackImage(product.category, product.name);
                                if (target.src !== fallback && !target.src.endsWith(fallback)) {
                                  target.src = fallback;
                                }
                              }}
                            />
                          </Link>
                        </div>

                        {/* Top Identification Meta (Brand + SKU) */}
                        <div className={styles.metaRow}>
                          <span className={styles.brandLabel}>
                            {product.brand}
                          </span>
                          <SkuChip sku={product.sku} />
                        </div>

                        {/* Product Title */}
                        <h2 className={styles.productName} title={product.name}>
                          <Link
                            to={`/product/${product.sku}`}
                            style={{ color: "inherit", textDecoration: "none" }}
                          >
                            {product.name}
                          </Link>
                        </h2>

                        {/* Description snippet */}
                        {product.description && (
                          <p className={styles.productDescription}>
                            {product.description}
                          </p>
                        )}

                        {/* Price & Unit of Sale */}
                        <div className={styles.pricingBox}>
                          <PriceTag listPriceCents={product.listPriceCents} />
                          {product.unitOfSale && (
                            <span className={styles.unitOfSale}>
                              {product.unitOfSale}
                            </span>
                          )}
                        </div>

                        {/* Stock Availability Badge */}
                        <div className={styles.stockBox}>
                          <StockChip
                            status={product.stock.status}
                            hub={product.stock.hub}
                          />
                        </div>
                      </div>

                      {/* Interactive Controls (Quantity Stepper + Add to Cart) */}
                      <div className={styles.actionRow}>
                        <QtyStepper
                          value={currentQty}
                          onChange={(qty) =>
                            handleQtyChange(product.sku, qty)
                          }
                          ariaLabel={`Quantity for ${product.name}`}
                        />

                        <button
                          type="button"
                          className={`${styles.addBtn} ${
                            isAdded ? styles.added : ""
                          }`}
                          onClick={() => handleAddToCart(product)}
                          aria-label={`Add ${currentQty} ${product.name} to cart`}
                        >
                          {isAdded ? (
                            <>
                              <Check size={16} strokeWidth={2.5} />
                              <span>Added</span>
                            </>
                          ) : (
                            <span>Add</span>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filters Drawer Modal */}
      {isMobileDrawerOpen && (
        <div
          className={styles.mobileDrawerOverlay}
          onClick={() => setIsMobileDrawerOpen(false)}
        >
          <div
            className={styles.mobileDrawer}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Filter parts"
          >
            <div className={styles.drawerHeader}>
              <h2 className={styles.drawerTitle}>Filters</h2>
              <button
                type="button"
                className={styles.closeDrawerBtn}
                onClick={() => setIsMobileDrawerOpen(false)}
                aria-label="Close filters"
              >
                <X size={20} />
              </button>
            </div>

            {/* Mobile Categories */}
            <div className={styles.filterGroup}>
              <h3 className={styles.filterTitle}>Category</h3>
              <div className={styles.filterList}>
                {categoriesList.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    className={`${styles.categoryBtn} ${
                      activeCategory === cat.slug ? styles.activeCategory : ""
                    }`}
                    onClick={() => {
                      updateFilter("category", cat.slug);
                      setIsMobileDrawerOpen(false);
                    }}
                  >
                    <span>{cat.label}</span>
                    <span className={styles.countBadge}>{cat.count}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile Availability */}
            <div className={styles.filterGroup}>
              <h3 className={styles.filterTitle}>Availability</h3>
              <label className={styles.checkboxItem}>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => {
                    updateFilter("instock", e.target.checked ? "true" : "false");
                    setIsMobileDrawerOpen(false);
                  }}
                />
                <span>In Stock at Dallas Hub Only</span>
              </label>
            </div>

            {/* Mobile Brand */}
            <div className={styles.filterGroup}>
              <h3 className={styles.filterTitle}>Manufacturer</h3>
              <div className={styles.filterList}>
                <button
                  type="button"
                  className={`${styles.categoryBtn} ${
                    activeBrand === "all" ? styles.activeCategory : ""
                  }`}
                  onClick={() => {
                    updateFilter("brand", "all");
                    setIsMobileDrawerOpen(false);
                  }}
                >
                  <span>All Brands</span>
                </button>
                {brandsList.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    className={`${styles.categoryBtn} ${
                      activeBrand === brand ? styles.activeCategory : ""
                    }`}
                    onClick={() => {
                      updateFilter("brand", brand);
                      setIsMobileDrawerOpen(false);
                    }}
                  >
                    <span>{brand}</span>
                  </button>
                ))}
              </div>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                className={styles.resetAllBtn}
                onClick={() => {
                  resetAllFilters();
                  setIsMobileDrawerOpen(false);
                }}
              >
                Reset All Filters
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

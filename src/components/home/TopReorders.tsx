import { useState, useMemo } from "react";
import { Check, Minus, Plus, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import type { Product } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { formatMoney } from "@/lib/money";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { getPopularProducts, getProductFallbackImage } from "@/services/productApi";
import styles from "./TopReorders.module.scss";

function TopReordersSkeleton() {
  return (
    <section
      id="top-reorders"
      className={styles.topReordersSection}
      aria-label="What Shops Reorder Most Loading"
      aria-busy="true"
    >
      <div className={styles.container}>
        <SectionHeader
          eyebrow="POPULAR WITH REPAIR SHOPS"
          title="WHAT SHOPS REORDER MOST"
          description="Find frequently ordered parts faster, with clear pricing and availability at a glance."
        />

        <div className={styles.skeletonFilterRow} aria-hidden="true">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className={`${styles.skeletonBase} ${styles.skeletonFilterBtn}`}
            />
          ))}
        </div>

        <div className={styles.productsGrid} aria-hidden="true">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className={styles.skeletonCard}>
              <div
                className={`${styles.skeletonBase} ${styles.skeletonImage}`}
              />
              <div className={`${styles.skeletonBase} ${styles.skeletonSku}`} />
              <div
                className={`${styles.skeletonBase} ${styles.skeletonTitle}`}
              />
              <div
                className={`${styles.skeletonBase} ${styles.skeletonPrice}`}
              />
              <div
                className={`${styles.skeletonBase} ${styles.skeletonStock}`}
              />
              <div
                className={`${styles.skeletonBase} ${styles.skeletonControls}`}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const MAX_HOME_PRODUCTS = 8;

export const TopReorders: React.FC = () => {
  const { add, openDrawer } = useCart();
  const { showToast } = useToast();

  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [addedSkus, setAddedSkus] = useState<Record<string, boolean>>({});

  const { data, isPending } = useQuery({
    queryKey: ["popular-products"],
    queryFn: () => getPopularProducts(),
    staleTime: 60 * 1000,
  });

  const products = useMemo(() => data?.products || [], [data?.products]);
  const sectionMeta = data?.section;

  // Build dynamic filter options based on available WooCommerce products
  const filterOptions = useMemo(() => {
    const options: { id: string; label: string }[] = [
      { id: "all", label: "All popular" },
    ];
    const seen = new Set<string>();

    products.forEach((product) => {
      const cat = product.category || "other";
      if (!seen.has(cat)) {
        seen.add(cat);

        let label = product.categoryName || cat;
        if (cat === "fluids-chemicals") label = "Fluids";
        else if (cat === "batteries-electrical") label = "Electrical";
        else if (cat === "belts-hoses-cooling") label = "Cooling";
        else if (cat === "fleet-heavy-duty") label = "Heavy Duty";
        else if (cat === "brakes") label = "Brakes";
        else if (cat === "filters") label = "Filters";

        options.push({ id: cat, label });
      }
    });

    return options;
  }, [products]);

  // Filter products by selected category and cap home showcase to 8 items (2 desktop rows)
  const displayedProducts = useMemo(() => {
    const filtered =
      activeCategory === "all"
        ? products
        : products.filter((product) => {
            if (product.category === activeCategory) return true;
            if (product.category?.startsWith(activeCategory)) return true;
            if (activeCategory.startsWith(product.category)) return true;
            return false;
          });
    return filtered.slice(0, MAX_HOME_PRODUCTS);
  }, [products, activeCategory]);

  const getQuantity = (sku: string): number => {
    return quantities[sku] ?? 1;
  };

  const handleQtyChange = (sku: string, nextQty: number) => {
    const clamped = Math.max(1, Math.min(99, nextQty));
    setQuantities((prev) => ({ ...prev, [sku]: clamped }));
  };

  const handleAddToCart = (product: Product) => {
    const qty = getQuantity(product.sku);
    add(product, qty);

    setAddedSkus((prev) => ({ ...prev, [product.sku]: true }));
    setTimeout(() => {
      setAddedSkus((prev) => ({ ...prev, [product.sku]: false }));
    }, 1500);

    showToast(`Added ${qty} × ${product.name} to cart`, "View cart", () => {
      openDrawer();
    });
  };

  if (isPending) {
    return <TopReordersSkeleton />;
  }

  return (
    <section
      id="top-reorders"
      className={styles.topReordersSection}
      aria-label="What Shops Reorder Most"
    >
      <div className={styles.container}>
        {/* Section Header */}
        <SectionHeader
          eyebrow={sectionMeta?.eyebrow || "POPULAR WITH REPAIR SHOPS"}
          title={sectionMeta?.heading || "WHAT SHOPS REORDER MOST"}
          description={
            sectionMeta?.description ||
            "Find frequently ordered parts faster, with clear pricing and availability at a glance."
          }
        />

        {/* Minimal Category Filter Row */}
        <div
          className={styles.filterRow}
          role="tablist"
          aria-label="Filter reordered parts by category"
        >
          {filterOptions.map((filter) => {
            const isActive = activeCategory === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                tabIndex={0}
                className={`${styles.filterBtn} ${
                  isActive ? styles.activeFilter : ""
                }`}
                onClick={() => setActiveCategory(filter.id)}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        <div className={styles.productsGrid}>
          {displayedProducts.length === 0 ? (
            <div className={styles.emptyState}>
              <p>No products found in this category.</p>
              <button
                type="button"
                className={styles.resetBtn}
                onClick={() => setActiveCategory("all")}
              >
                Show All Popular
              </button>
            </div>
          ) : (
            displayedProducts.map((product) => {
              const currentQty = getQuantity(product.sku);
              const isAdded = !!addedSkus[product.sku];
              const isInStock = product.stock.status === "in_stock";
              const isShips2Days = product.stock.status === "ships_2_days";

              return (
                <article key={product.sku} className={styles.productCard}>
                  <div className={styles.cardMain}>
                    {/* Product Image */}
                    <div className={styles.imageWrapper}>
                      <Link to={`/product/${product.sku}`}>
                        <img
                          src={product.image || getProductFallbackImage(product.category, product.name)}
                          alt={product.name}
                          className={styles.productImage}
                          loading="lazy"
                          width={280}
                          height={280}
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

                    {/* Identification: Understated SKU + Name */}
                    <div className={styles.skuRow}>
                      <Link to={`/product/${product.sku}`} style={{ textDecoration: "none" }}>
                        <span className={styles.sku}>{product.sku}</span>
                      </Link>
                    </div>

                    <h3 className={styles.productName} title={product.name}>
                      <Link
                        to={`/product/${product.sku}`}
                        style={{ color: "inherit", textDecoration: "none" }}
                      >
                        {product.name}
                      </Link>
                    </h3>

                    {/* Pricing + Unit of Sale */}
                    <div className={styles.pricingRow}>
                      <span className={styles.price}>
                        {formatMoney(product.listPriceCents)}
                      </span>
                      {product.unitOfSale && (
                        <span className={styles.unitOfSale}>
                          {product.unitOfSale}
                        </span>
                      )}
                    </div>

                    {/* Compact Stock Availability Indicator */}
                    <div
                      className={`${styles.stockIndicator} ${
                        isInStock ? styles.inStock : styles.delayedStock
                      }`}
                    >
                      <span className={styles.stockDot} aria-hidden="true" />
                      <span className={styles.stockText}>
                        {isInStock
                          ? "In Stock · Dallas Hub"
                          : isShips2Days
                          ? "Ships in 2 Days · Dallas Hub"
                          : "Special Order / Quote Only"}
                      </span>
                    </div>
                  </div>

                  {/* Ordering Controls: Quantity Stepper + Add Button */}
                  <div className={styles.orderingRow}>
                    <div
                      className={styles.qtySelector}
                      role="group"
                      aria-label={`Quantity for ${product.name}`}
                    >
                      <button
                        type="button"
                        className={styles.qtyBtn}
                        onClick={() =>
                          handleQtyChange(product.sku, currentQty - 1)
                        }
                        disabled={currentQty <= 1}
                        aria-label={`Decrease quantity for ${product.name}`}
                      >
                        <Minus
                          size={13}
                          strokeWidth={2.25}
                          aria-hidden="true"
                        />
                      </button>
                      <input
                        type="number"
                        className={styles.qtyInput}
                        value={currentQty}
                        min={1}
                        max={99}
                        onChange={(e) => {
                          const parsed = parseInt(e.target.value, 10);
                          handleQtyChange(
                            product.sku,
                            isNaN(parsed) ? 1 : parsed
                          );
                        }}
                        aria-label={`Quantity for ${product.name}`}
                      />
                      <button
                        type="button"
                        className={styles.qtyBtn}
                        onClick={() =>
                          handleQtyChange(product.sku, currentQty + 1)
                        }
                        disabled={currentQty >= 99}
                        aria-label={`Increase quantity for ${product.name}`}
                      >
                        <Plus size={13} strokeWidth={2.25} aria-hidden="true" />
                      </button>
                    </div>

                    <button
                      type="button"
                      className={`${styles.addBtn} ${
                        isAdded ? styles.addedState : ""
                      }`}
                      onClick={() => handleAddToCart(product)}
                      aria-label={
                        isAdded
                          ? `Added ${product.name} to cart`
                          : `Add ${currentQty} ${product.name} to cart`
                      }
                    >
                      {isAdded ? (
                        <>
                          <Check
                            size={15}
                            strokeWidth={2.5}
                            aria-hidden="true"
                          />
                          <span>Added</span>
                        </>
                      ) : (
                        <span>Add</span>
                      )}
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Section-Level Call to Action */}
        <div className={styles.ctaRow}>
          <Link to="/shop" className={styles.viewShopBtn}>
            <span>View Shop</span>
            <ArrowRight size={16} strokeWidth={2} className={styles.arrow} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};

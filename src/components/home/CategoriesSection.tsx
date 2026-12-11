import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { RotateCw } from "lucide-react";
import styles from "./CategoriesSection.module.scss";
import {
  getCategories,
  decodeHtmlEntities,
} from "@/services/categoryApi";

const CATEGORY_ORDER = [
  "brakes",
  "filters",
  "fluids-chemicals",
  "batteries-electrical",
  "belts-hoses-cooling",
  "fleet-heavy-duty",
];

function CategoriesSkeleton() {
  return (
    <section
      id="categories"
      className={styles.categoriesSection}
      aria-label="Shop Automotive Parts by Category Loading"
      aria-busy="true"
    >
      <div className={styles.sectionContainer}>
        {/* Header Skeleton */}
        <div className={styles.headerContent}>
          <div
            className={`${styles.skeletonBase} ${styles.skeletonEyebrow}`}
          />
          <div
            className={`${styles.skeletonBase} ${styles.skeletonHeading}`}
          />

          <div className={styles.skeletonMotif} aria-hidden="true">
            <div
              className={`${styles.skeletonBase} ${styles.skeletonMotifSolid}`}
            />
            <div
              className={`${styles.skeletonBase} ${styles.skeletonMotifDash}`}
            />
            <div
              className={`${styles.skeletonBase} ${styles.skeletonMotifHairline}`}
            />
          </div>

          <div
            className={`${styles.skeletonBase} ${styles.skeletonDesc}`}
          />
        </div>

        {/* Categories Grid Skeleton (6 Items) */}
        <div className={styles.categoriesGrid} aria-hidden="true">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className={styles.skeletonItem}>
              <div
                className={`${styles.skeletonBase} ${styles.skeletonCircle}`}
              />
              <div
                className={`${styles.skeletonBase} ${styles.skeletonLabel}`}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function CategoriesSection() {
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    staleTime: 5 * 60 * 1000,
  });

  const categories = (data?.categories ?? [])
    .filter((category) => CATEGORY_ORDER.includes(category.slug))
    .sort(
      (a, b) =>
        CATEGORY_ORDER.indexOf(a.slug) - 
        CATEGORY_ORDER.indexOf(b.slug)
    );

  if (isPending) {
    return <CategoriesSkeleton />;
  }

  if (isError || !data) {
    return (
      <section
        className={styles.categoriesSection}
        aria-label="Categories Error"
      >
        <div className={styles.sectionContainer}>
          <div className={styles.errorCard} role="alert">
            <p>
              {error instanceof Error
                ? error.message
                : "Unable to load categories."}
            </p>
            <button
              type="button"
              className={styles.retryButton}
              onClick={() => refetch()}
            >
              <RotateCw size={14} />
              Try Again
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="categories"
      className={styles.categoriesSection}
      aria-label="Shop Automotive Parts by Category"
    >
      <div className={styles.sectionContainer}>
        {/* Dynamic section header from ACF */}
        <div className={styles.headerContent}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowDot} aria-hidden="true" />
            <span>{data.section.eyebrow}</span>
          </div>

          <h2 className={styles.heading}>{data.section.heading}</h2>

          <div className={styles.bayLineMotif} aria-hidden="true">
            <div className={styles.solidLine} />
            <div className={styles.accentDash} />
            <div className={styles.hairline} />
          </div>

          <p className={styles.description}>
            {data.section.description}
          </p>
        </div>

        {/* Category collection */}
        <div className={styles.categoriesGrid}>
          {categories.map((category) => {
            const cleanName = decodeHtmlEntities(decodeHtmlEntities(category.name));
            return (
              <Link
                key={category.id}
                to={`/shop?category=${category.slug}`}
                className={styles.categoryItem}
                aria-label={`Shop ${cleanName}`}
              >
                <div className={styles.cardFrame}>
                  <div className={styles.imageContainer}>
                    {category.image ? (
                      <img
                        src={category.image}
                        alt=""
                        className={styles.productImg}
                        loading="lazy"
                        width={140}
                        height={140}
                      />
                    ) : (
                      <span>{cleanName}</span>
                    )}
                  </div>
                </div>

                <span className={styles.categoryName}>
                  {cleanName}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

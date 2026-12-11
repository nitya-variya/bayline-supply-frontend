import type { FC } from "react";
import { Link } from "react-router-dom";
import { Clock, ArrowRight } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import styles from "./BuyingGuides.module.scss";

interface GuideCardData {
  id: string;
  category: string;
  title: string;
  excerpt: string;
  readTime: string;
  href: string;
  image: string;
  imageAlt: string;
  badge?: string;
}

const GUIDES: GuideCardData[] = [
  {
    id: "understanding-skus",
    category: "Catalog Know-How",
    title: "Understanding Automotive Parts SKUs and Cross-References",
    excerpt:
      "A practical guide to navigating manufacturer part supersessions, cross-reference tables, and interchangeable fitment specs without ordering errors.",
    readTime: "5 min read",
    href: "/shop",
    image:
      "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Technician inspecting commercial automotive components with calipers and digital specs",
    badge: "Field Guide",
  },
  {
    id: "commercial-filters",
    category: "Filtration",
    title: "Choosing the Right Filter Media for Commercial Fleets",
    excerpt:
      "A technical comparison of synthetic micro-glass vs cellulose media, micron ratings, and silicone anti-drainback valves for heavy-duty service.",
    readTime: "4 min read",
    href: "/shop?category=filters",
    image:
      "https://images.unsplash.com/photo-1625047509168-a7026f36de04?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Commercial fleet engine filtration inspection in certified service bay",
    badge: "Tech Spec",
  },
  {
    id: "fleet-replacement-parts",
    category: "Chassis & Brakes",
    title: "How to Identify the Correct Replacement Part for Your Fleet",
    excerpt:
      "Best practices for verifying gross vehicle weight ratings, axle specifications, rotor diameters, and friction pad ratings before purchasing.",
    readTime: "6 min read",
    href: "/shop?category=brakes",
    image:
      "https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Commercial fleet truck raised on hydraulic lift for chassis and brake inspection",
    badge: "Fleet Standard",
  },
];

export const BuyingGuides: FC = () => {
  return (
    <section
      id="buying-guides"
      className={styles.guidesSection}
      aria-label="Commercial Automotive Buying Guides"
    >
      <div className={styles.container}>
        <SectionHeader
          eyebrow="PARTS KNOW-HOW"
          title="BUYING GUIDES FOR SHOPS AND FLEETS"
          description="Helpful technical references and parts guidance to assist service managers and fleet buyers."
        />

        <div className={styles.topRow}>
          <Link to="/shop" className={styles.viewAllLink}>
            <span>View all parts</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <div className={styles.guidesGrid}>
          {GUIDES.map((guide) => (
            <Link
              key={guide.id}
              to={guide.href}
              className={styles.guideCard}
              aria-label={`Read guide: ${guide.title}`}
            >
              {/* High-Resolution Editorial Image Slot */}
              <div className={styles.imageFrame}>
                <img
                  src={guide.image}
                  alt={guide.imageAlt}
                  loading="lazy"
                  width={640}
                  height={360}
                />
                <div className={styles.imageOverlay} aria-hidden="true" />
                {guide.badge && (
                  <span className={styles.guideBadge}>{guide.badge}</span>
                )}
              </div>

              <div className={styles.guideBody}>
                <div className={styles.categoryAndMeta}>
                  <span className={styles.categoryTag}>{guide.category}</span>
                  <span className={styles.readTime}>
                    <Clock size={12} aria-hidden="true" />
                    <span>{guide.readTime}</span>
                  </span>
                </div>

                <h3 className={styles.guideTitle}>{guide.title}</h3>

                <p className={styles.excerpt}>{guide.excerpt}</p>

                <span className={styles.readGuideLink}>
                  <span>Explore related parts</span>
                  <ArrowRight
                    size={14}
                    className={styles.arrowIcon}
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

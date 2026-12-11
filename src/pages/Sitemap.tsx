import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import styles from "./InfoPage.module.scss";

const SITEMAP_GROUPS = [
  {
    title: "Catalog & Ordering",
    links: [
      { label: "Home", to: "/" },
      { label: "All Commercial Parts", to: "/shop" },
      { label: "In-Stock Parts Only", to: "/shop?instock=true" },
      { label: "Quick Order Pad (CSV / Multi-SKU)", to: "/quick-order" },
      { label: "Shopping Cart", to: "/cart" },
      { label: "Secure Checkout", to: "/checkout" },
    ],
  },
  {
    title: "Part Categories",
    links: [
      { label: "Brakes & Rotors", to: "/shop?category=brakes" },
      { label: "Oil, Air & Cabin Filters", to: "/shop?category=filters" },
      { label: "Fluids & Chemicals", to: "/shop?category=fluids-chemicals" },
      { label: "Batteries & Electrical", to: "/shop?category=batteries-electrical" },
      { label: "Belts, Hoses & Cooling", to: "/shop?category=belts-hoses-cooling" },
      { label: "Heavy-Duty Fleet Assemblies", to: "/shop?category=fleet-heavy-duty" },
    ],
  },
  {
    title: "Business Accounts",
    links: [
      { label: "Commercial Account Dashboard", to: "/account" },
      { label: "Sign In", to: "/login" },
      { label: "Apply for B2B Access", to: "/register" },
      { label: "Contract Tier Pricing", to: "/#contract-pricing" },
      { label: "Fleet Annual ROI Calculator", to: "/#roi-calculator" },
      { label: "Technical Buying Guides", to: "/#buying-guides" },
    ],
  },
  {
    title: "Support & Legal",
    links: [
      { label: "Request a Commercial Quote", to: "/request-quote" },
      { label: "Contact Support", to: "/request-quote?topic=support" },
      { label: "Returns & Core Warranty", to: "/returns" },
      { label: "Terms of Commercial Sale", to: "/terms" },
      { label: "Privacy Policy", to: "/privacy" },
      { label: "Commercial FAQ", to: "/#faq-section" },
    ],
  },
];

export default function Sitemap() {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={13} />
          <span>Sitemap</span>
        </nav>

        <header className={styles.headerBlock}>
          <div className={styles.eyebrow}>SITE DIRECTORY</div>
          <h1 className={styles.title}>Bayline Supply Sitemap</h1>
          <div className={styles.motif} aria-hidden="true">
            <span className={styles.motifNavy} />
            <span className={styles.motifOrange} />
            <span className={styles.motifLine} />
          </div>
          <p className={styles.subtitle}>
            Direct navigation across product categories, multi-SKU purchasing tools, commercial
            accounts, and support documentation.
          </p>
        </header>

        <div className={styles.sitemapGrid}>
          {SITEMAP_GROUPS.map((group) => (
            <section key={group.title} className={styles.sitemapCard}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map((item) => (
                  <li key={item.label}>
                    <Link to={item.to}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

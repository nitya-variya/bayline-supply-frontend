import React from "react";
import { Star, ShieldCheck, Quote } from "lucide-react";
import styles from "./ShopTestimonials.module.scss";

interface Testimonial {
  quote: string;
  author: string;
  role: string;
  company: string;
  location: string;
  fleetSize: string;
  avatar: string;
  facilityImage: string;
  facilityTag: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "When a transit van is on our lift at 9:00 AM, waiting 2 days for rotors kills shop profitability. Bayline's Dallas hub courier gets OEM-spec parts to our Fort Worth bay before lunch. We've switched 80% of our brake orders to them.",
    author: "Dave Kowalski",
    role: "Lead Service Advisor & Co-Owner",
    company: "Lone Star Commercial Fleet Care",
    location: "Fort Worth, TX",
    fleetSize: "12 Service Bays",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80",
    facilityImage:
      "https://images.unsplash.com/photo-1613214149922-f1809c99b414?auto=format&fit=crop&w=600&q=80",
    facilityTag: "Fort Worth Central Depot · 12 Lifts",
  },
  {
    quote:
      "Having our contract discount tier locked in across 45 delivery vans means our technicians can generate instant POs without back-and-forth phone quotes. The core return program alone saves us 5 hours of paperwork every week.",
    author: "Marcus Vance",
    role: "Director of Fleet Maintenance",
    company: "North Texas Logistics & Distribution",
    location: "Dallas / Arlington, TX",
    fleetSize: "45 Commercial Vans",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80",
    facilityImage:
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80",
    facilityTag: "Arlington Staging Facility · 45 Vans",
  },
  {
    quote:
      "The fitment guarantee is real. In three years of ordering commercial alternators and severe-duty filtration cases, we've had zero return hassle. Their Net 30 invoicing integrates directly with our shop accounting software.",
    author: "Elena Rodriguez",
    role: "Parts Procurement Manager",
    company: "Metro Transit Repair Facility",
    location: "Grand Prairie, TX",
    fleetSize: "28 Heavy-Duty Bays",
    avatar:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=160&q=80",
    facilityImage:
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80",
    facilityTag: "Grand Prairie Heavy Depot · 28 Bays",
  },
];

const METRICS = [
  { value: "99.4%", label: "On-Time Dispatch Rate", sub: "Same-day Dallas courier" },
  { value: "14,200+", label: "Service Bays Supplied", sub: "Across regional routes" },
  { value: "50,000+", label: "Live Commercial SKUs", sub: "Dallas staging inventory" },
  { value: "< 24 Hrs", label: "Core Refund Turnaround", sub: "Instant carrier scan credit" },
];

export const ShopTestimonials: React.FC = () => {
  return (
    <section className={styles.testimonialSection} aria-label="Commercial Customer Reviews">
      <div className={styles.container}>
        {/* Section Header */}
        <div className={styles.header}>
          <div className={styles.eyebrowRow}>
            <ShieldCheck size={16} className={styles.eyebrowIcon} />
            <span className={styles.eyebrow}>VERIFIED FLEET & REPAIR SHOP EXPERIENCES</span>
          </div>
          <h2 className={styles.title}>BUILT BY MECHANICS. TRUSTED BY FLEET OPERATORS.</h2>
          <p className={styles.description}>
            See how commercial repair bays and regional fleet maintenance teams streamline their parts supply with Bayline.
          </p>
        </div>

        {/* Metrics Strip */}
        <div className={styles.metricsGrid}>
          {METRICS.map((metric, idx) => (
            <div key={idx} className={styles.metricCard}>
              <div className={styles.metricValue}>{metric.value}</div>
              <div className={styles.metricLabel}>{metric.label}</div>
              <div className={styles.metricSub}>{metric.sub}</div>
            </div>
          ))}
        </div>

        {/* Testimonials Cards Grid */}
        <div className={styles.cardsGrid}>
          {TESTIMONIALS.map((t, idx) => (
            <div key={idx} className={styles.card}>
              {/* Facility Photographic Banner */}
              <div className={styles.facilityFrame}>
                <img
                  src={t.facilityImage}
                  alt={`${t.company} operating facility`}
                  loading="lazy"
                  width={500}
                  height={240}
                />
                <div className={styles.facilityOverlay} aria-hidden="true" />
                <span className={styles.facilityTagBadge}>{t.facilityTag}</span>
              </div>

              <div className={styles.cardContent}>
                <div className={styles.cardHeader}>
                  <div className={styles.stars}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={15} className={styles.starIcon} fill="currentColor" />
                    ))}
                  </div>
                  <Quote size={24} className={styles.quoteIcon} aria-hidden="true" />
                </div>

                <p className={styles.quoteText}>"{t.quote}"</p>

                <div className={styles.authorMeta}>
                  <div className={styles.authorRow}>
                    <img
                      src={t.avatar}
                      alt={t.author}
                      className={styles.authorAvatar}
                      loading="lazy"
                      width={48}
                      height={48}
                    />
                    <div className={styles.authorInfoCol}>
                      <div className={styles.authorName}>{t.author}</div>
                      <div className={styles.authorRole}>{t.role}</div>
                    </div>
                  </div>

                  <div className={styles.companyName}>
                    <strong>{t.company}</strong> · {t.location}
                  </div>
                  <div className={styles.fleetBadge}>{t.fleetSize}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ShopTestimonials;

import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight, Mail, MapPin, Phone } from "lucide-react";
import styles from "./InfoPage.module.scss";

export type PolicyDocumentKey = "terms" | "privacy" | "returns";

interface PolicySection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

interface PolicyDocument {
  eyebrow: string;
  title: string;
  subtitle: string;
  updated: string;
  sections: PolicySection[];
}

const POLICY_DOCUMENTS: Record<PolicyDocumentKey, PolicyDocument> = {
  terms: {
    eyebrow: "COMMERCIAL TERMS & CONDITIONS",
    title: "Terms of Commercial Sale",
    subtitle:
      "Governing terms for commercial automotive parts, fleet replenishment, core deposits, and wholesale dispatch orders placed through Bayline Supply.",
    updated: "Effective Date: January 1, 2026 · Dallas Distribution Hub",
    sections: [
      {
        heading: "1. Commercial Account Eligibility & Tier Pricing",
        paragraphs: [
          "Contract discounts (Tier 1 Repair Shop at 12% off list and Tier 2 Commercial Fleet at 20% off list) apply automatically once your business application and Reseller or Fleet Tax ID are verified by our commercial desk.",
          "Volume quantity breaks (5% for 5–9 units, 8% for 10–24 units, and 12% for 25+ units) stack on top of verified contract pricing unless explicitly noted on special-order or quote-only heavy assemblies.",
        ],
      },
      {
        heading: "2. Order Cutoff & Same-Day Dispatch",
        paragraphs: [
          "In-stock parts ordered before 4:00 PM Central Time ship the same business day from our Dallas Distribution Hub. Express hot-shot courier routes and Will-Call dock pickup availability are displayed during checkout.",
        ],
        bullets: [
          "Standard Commercial Freight is complimentary on qualifying orders of $250.00 or more.",
          "Same-Day Express Hot-Shot courier is complimentary on qualifying orders of $500.00 or more.",
          "Dallas Hub Will-Call pickup orders are staged at Bay Dock 4 within 30 minutes of confirmation.",
        ],
      },
      {
        heading: "3. Vehicle Fitment & OEM Cross-Reference Verification",
        paragraphs: [
          "Bayline Supply provides Year/Make/Model fitment tags, VIN sample lookups, and OEM cross-reference numbers to speed bay diagnostics. Technicians remain responsible for confirming physical part compatibility prior to installation.",
        ],
      },
      {
        heading: "4. Refundable Core Deposits",
        paragraphs: [
          "Remanufactured rotating electrical, steering, and hydraulic assemblies may include a refundable core deposit line item. Original rebuildable cores must match the purchased assembly and be returned within 45 days in the original box to receive a full core credit within 24 hours of dock inspection.",
        ],
      },
    ],
  },
  privacy: {
    eyebrow: "PRIVACY & DATA GOVERNANCE",
    title: "Privacy Policy",
    subtitle:
      "How Bayline Supply collects, stores, and protects business contact information, vehicle fitment history, and commercial order records.",
    updated: "Last Updated: January 1, 2026 · Bayline Supply Engineering",
    sections: [
      {
        heading: "1. Business & Account Information We Collect",
        paragraphs: [
          "When you register a commercial account, request a quote, or submit a parts order, we collect your contact name, business name, business email, dispatch phone number, shipping destination, and Reseller or Fleet Tax ID.",
        ],
      },
      {
        heading: "2. How Your Data Is Used",
        paragraphs: [
          "We use your commercial profile solely to verify wholesale tier eligibility, stage parts dispatch, track core returns, issue order invoices, and maintain accurate vehicle fitment preferences in your browser session.",
        ],
        bullets: [
          "Bayline Supply does not sell or rent commercial customer lists or shop purchasing histories to third parties.",
          "Authenticated sessions use HttpOnly browser cookies, which are not accessible to page JavaScript.",
          "Saved cart and active vehicle selections remain local to your browser until checkout.",
        ],
      },
      {
        heading: "3. Data Retention & Access Requests",
        paragraphs: [
          "Commercial order records are retained for warranty, core credit reconciliation, and tax auditing compliance. You may update your primary contact details anytime from your Account Dashboard or request record changes through our Dallas support desk.",
        ],
      },
    ],
  },
  returns: {
    eyebrow: "RETURNS, CORES & WARRANTY",
    title: "Returns & Warranty Policy",
    subtitle:
      "Clear turnaround commitments for unused commercial parts returns, remanufactured core credits, and manufacturer defect replacements.",
    updated: "Updated: January 1, 2026 · Dallas Hub RMA Desk",
    sections: [
      {
        heading: "1. 30-Day Unused Parts Return Window",
        paragraphs: [
          "Uninstalled, clean parts in original undamaged manufacturer packaging may be returned within 30 calendar days of delivery with no restocking fee for verified Repair Shop and Commercial Fleet accounts.",
          "Opened electrical sensors, installed brake components, and custom cut-to-length hose assemblies are non-returnable unless defective under warranty.",
        ],
      },
      {
        heading: "2. 24-Hour Core Deposit Credit",
        paragraphs: [
          "Core charges collected at checkout are refunded within 24 business hours of receiving the drained, rebuildable original core assembly at Bay Dock 4 (or via scheduled route driver pickup).",
        ],
        bullets: [
          "Drain all oil, coolant, and hydraulic fluids prior to core return.",
          "Place the core in the replacement unit's box and include your original Order # or PO #.",
          "Heavily cracked castings or disassembled housings may receive partial core credit.",
        ],
      },
      {
        heading: "3. Commercial Warranty Coverage",
        paragraphs: [
          "All Vantro, Kestrel, Halden, and Brightmoor commercial-grade parts carry a 24-month / unlimited commercial mileage replacement warranty against manufacturing defects. Contact our support desk with your Order # to initiate an immediate replacement dispatch.",
        ],
      },
    ],
  },
};

export default function PolicyPage({ docKey }: { docKey: PolicyDocumentKey }) {
  const doc = POLICY_DOCUMENTS[docKey];

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={13} />
          <span>{doc.title}</span>
        </nav>

        <header className={styles.headerBlock}>
          <div className={styles.eyebrow}>{doc.eyebrow}</div>
          <h1 className={styles.title}>{doc.title}</h1>
          <div className={styles.motif} aria-hidden="true">
            <span className={styles.motifNavy} />
            <span className={styles.motifOrange} />
            <span className={styles.motifLine} />
          </div>
          <p className={styles.subtitle}>{doc.subtitle}</p>
          <p className={styles.metaStamp}>{doc.updated}</p>
        </header>

        <div className={styles.layoutGrid}>
          <article className={styles.card}>
            <div className={styles.sectionList}>
              {doc.sections.map((section) => (
                <section key={section.heading} className={styles.policySection}>
                  <h2>{section.heading}</h2>
                  {section.paragraphs.map((text, idx) => (
                    <p key={idx}>{text}</p>
                  ))}
                  {section.bullets && (
                    <ul>
                      {section.bullets.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          </article>

          <aside className={styles.sideStack}>
            <div className={styles.sideCard}>
              <h3>Policy &amp; Compliance</h3>
              <p>Review related wholesale documentation and buyer resources.</p>
              <ul className={styles.sideLinks}>
                <li>
                  <Link to="/terms">
                    <span>Terms of Commercial Sale</span>
                    <ArrowRight size={14} />
                  </Link>
                </li>
                <li>
                  <Link to="/returns">
                    <span>Returns &amp; Core Warranty</span>
                    <ArrowRight size={14} />
                  </Link>
                </li>
                <li>
                  <Link to="/privacy">
                    <span>Privacy Policy</span>
                    <ArrowRight size={14} />
                  </Link>
                </li>
                <li>
                  <Link to="/request-quote">
                    <span>Request a Quote / RMA</span>
                    <ArrowRight size={14} />
                  </Link>
                </li>
              </ul>
            </div>

            <div className={styles.sideCard}>
              <h3>Dallas Commercial Desk</h3>
              <div className={styles.contactMeta}>
                <div>
                  <Phone size={15} />
                  <a href="tel:18005550123">+1 (800) 555-0123</a>
                </div>
                <div>
                  <Mail size={15} />
                  <a href="mailto:sales@baylinesupply.com">sales@baylinesupply.com</a>
                </div>
                <div>
                  <MapPin size={15} />
                  <span>1234 Industrial Way, Dallas, TX 75201</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

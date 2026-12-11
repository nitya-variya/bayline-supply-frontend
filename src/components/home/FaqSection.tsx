import type { FC } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import styles from "./FaqSection.module.scss";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "finding-parts",
    question: "How do I find the correct part?",
    answer:
      "You can search directly by part number, manufacturer SKU, or browse through our main categories: Brakes, Filters, Fluids, and Electrical. Each product listing provides detailed specifications, fitment notes, and packaging units to verify compatibility.",
  },
  {
    id: "wholesale-account",
    question: "Can I create a wholesale account?",
    answer:
      "Yes. Repair shops, fleet managers, and commercial buyers can register for an account to manage shipping destinations, track past purchases, and streamline recurring reorders.",
  },
  {
    id: "check-availability",
    question: "How do I check product availability?",
    answer:
      "Every product card and product page displays clear stock status indicators, indicating whether items are in stock and ready for fulfillment or subject to standard staging lead times.",
  },
  {
    id: "payment-methods",
    question: "What payment methods are accepted?",
    answer:
      "We accept all major credit and debit cards for online checkout. Registered commercial accounts can also access business billing and invoicing options following account verification.",
  },
  {
    id: "order-tracking",
    question: "How can I track my order?",
    answer:
      "Once your order is placed, an immediate order confirmation is generated. Logged-in customers can review order status, fulfillment progress, and complete order history directly in their account dashboard.",
  },
  {
    id: "return-policy",
    question: "What is the return policy?",
    answer:
      "Unused items in their original packaging may be returned within 30 days of delivery. For remanufactured parts with core charges, core return credits are processed promptly upon receipt and inspection.",
  },
];

export const FaqSection: FC = () => {
  return (
    <section
      id="faq-section"
      className={styles.faqSection}
      aria-label="Frequently Asked Questions"
    >
      <div className={styles.container}>
        <SectionHeader
          eyebrow="ORDERING FAQ"
          title="QUESTIONS BUYERS ASK"
          description="Clear answers to common questions about finding parts, wholesale ordering, and account management."
        />

        <div className={styles.accordionWrapper}>
          {FAQ_ITEMS.map((item) => (
            <details key={item.id} className={styles.faqItem}>
              <summary className={styles.faqSummary}>
                <span>{item.question}</span>
                <span className={styles.toggleIcon} aria-hidden="true">
                  <Plus size={18} strokeWidth={2} />
                </span>
              </summary>
              <div className={styles.faqBody}>
                <p>{item.answer}</p>
              </div>
            </details>
          ))}
        </div>

        <div className={styles.bottomCtaRow}>
          <span>Have additional questions about our wholesale catalog?</span>
          <Link to="/shop" className={styles.quoteLink}>
            Browse all parts
          </Link>
        </div>
      </div>
    </section>
  );
};

import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { useAccount } from "@/context/AccountContext";
import { useToast } from "@/context/ToastContext";
import styles from "./InfoPage.module.scss";

export default function RequestQuote() {
  const [searchParams] = useSearchParams();
  const { user } = useAccount();
  const { showToast } = useToast();

  const initialSku = searchParams.get("sku") || "";
  const initialTopic =
    searchParams.get("topic") === "support" ? "support" : "bulk_quote";

  const [contactName, setContactName] = useState(() => user?.name || "");
  const [companyName, setCompanyName] = useState(() => user?.companyName || "");
  const [email, setEmail] = useState(() => user?.email || "");
  const [phone, setPhone] = useState(() => user?.phone || "");
  const [inquiryType, setInquiryType] = useState(initialTopic);
  const [skuList, setSkuList] = useState(initialSku);
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!contactName.trim() || !companyName.trim() || !email.trim()) {
      setError("Contact name, company name, and business email are required.");
      return;
    }

    if (!skuList.trim() && !details.trim()) {
      setError("Please include at least one part SKU or inquiry details.");
      return;
    }

    const ticketId = `RFQ-${Date.now().toString().slice(-6)}`;
    setSubmittedTicket(ticketId);
    showToast(`Commercial request ${ticketId} logged with Dallas Hub.`);
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={13} />
          <span>Commercial Quote &amp; Support</span>
        </nav>

        <header className={styles.headerBlock}>
          <div className={styles.eyebrow}>DALLAS COMMERCIAL DESK</div>
          <h1 className={styles.title}>
            {inquiryType === "support"
              ? "Contact Commercial Support"
              : "Request a Commercial Quote"}
          </h1>
          <div className={styles.motif} aria-hidden="true">
            <span className={styles.motifNavy} />
            <span className={styles.motifOrange} />
            <span className={styles.motifLine} />
          </div>
          <p className={styles.subtitle}>
            Need volume pallet pricing, special-order heavy-duty assemblies, RMA return assistance,
            or VIN fitment verification? Send your specifications directly to our parts specialists.
          </p>
        </header>

        <div className={styles.layoutGrid}>
          <div className={styles.card}>
            {submittedTicket ? (
              <div className={styles.alertSuccess} role="status">
                <h3>
                  <CheckCircle2
                    size={20}
                    style={{ verticalAlign: "middle", marginRight: 6 }}
                  />
                  Inquiry Logged · Reference #{submittedTicket}
                </h3>
                <p>
                  Thank you, <strong>{contactName}</strong> ({companyName}). Your request has been
                  queued for review by our Dallas Commercial Desk. For urgent bay-down orders before
                  4:00 PM CT, call <strong>+1 (800) 555-0123</strong> and reference{" "}
                  <strong>{submittedTicket}</strong>.
                </p>
                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                  <Link to="/shop" className={styles.primaryBtn}>
                    <span>Return to Catalog</span>
                    <ArrowRight size={15} />
                  </Link>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => {
                      setSubmittedTicket(null);
                      setSkuList("");
                      setDetails("");
                    }}
                  >
                    Submit Another Request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                {error && (
                  <div className={styles.alertError} role="alert">
                    {error}
                  </div>
                )}

                <div className={styles.formGrid}>
                  <div className={styles.field}>
                    <label htmlFor="rfq-name">Contact Name *</label>
                    <input
                      id="rfq-name"
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Jordan Miller"
                    />
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="rfq-company">Shop / Fleet Company *</label>
                    <input
                      id="rfq-company"
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Reliable Auto Repair"
                    />
                  </div>
                </div>

                <div className={styles.formGrid}>
                  <div className={styles.field}>
                    <label htmlFor="rfq-email">Business Email *</label>
                    <input
                      id="rfq-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="purchasing@yourshop.com"
                    />
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="rfq-phone">Dispatch Phone</label>
                    <input
                      id="rfq-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(214) 555-0148"
                    />
                  </div>
                </div>

                <div className={styles.formGrid}>
                  <div className={styles.field}>
                    <label htmlFor="rfq-type">Request Type</label>
                    <select
                      id="rfq-type"
                      value={inquiryType}
                      onChange={(e) => setInquiryType(e.target.value)}
                    >
                      <option value="bulk_quote">Bulk / Volume Pricing Quote</option>
                      <option value="fleet_contract">Fleet Contract &amp; Tier Upgrade</option>
                      <option value="rma_warranty">Core Return / Warranty Claim</option>
                      <option value="support">Order &amp; Dispatch Support</option>
                    </select>
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="rfq-skus">Part Numbers / SKUs</label>
                    <input
                      id="rfq-skus"
                      type="text"
                      value={skuList}
                      onChange={(e) => setSkuList(e.target.value)}
                      placeholder="e.g. BL-BRK-1042 x 10"
                    />
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="rfq-details">Vehicle Fitment, Quantities &amp; Notes</label>
                  <textarea
                    id="rfq-details"
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Share target quantities, VIN or truck model, delivery timeline, or support question..."
                  />
                </div>

                <button type="submit" className={styles.primaryBtn}>
                  <Send size={15} />
                  <span>Submit Request to Dallas Desk</span>
                </button>
              </form>
            )}
          </div>

          <aside className={styles.sideStack}>
            <div className={styles.sideCard}>
              <h3>Direct Dispatch Desk</h3>
              <p>Monday – Saturday · 7:00 AM – 6:00 PM CT</p>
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

            <div className={styles.sideCard}>
              <h3>Self-Service Tools</h3>
              <ul className={styles.sideLinks}>
                <li>
                  <Link to="/quick-order">
                    <span>CSV &amp; Multi-SKU Quick Order</span>
                    <ArrowRight size={14} />
                  </Link>
                </li>
                <li>
                  <Link to="/account">
                    <span>Order Status &amp; Profile</span>
                    <ArrowRight size={14} />
                  </Link>
                </li>
                <li>
                  <Link to="/returns">
                    <span>Core Return &amp; Warranty Rules</span>
                    <ArrowRight size={14} />
                  </Link>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

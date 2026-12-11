import { Link } from "react-router-dom";
import { Phone, Mail, MapPin } from "lucide-react";
import styles from "./Footer.module.scss";
import logoLight from "@/assets/Bayline_logo.svg";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      {/* -------------------------------------------------------------
          Main 5-Column Footer Grid
      ------------------------------------------------------------- */}
      <div className={styles.mainFooter}>
        <div className={styles.footerContainer}>
          {/* Column 1: Brand Logo & Description */}
          <div className={styles.brandCol}>
            <Link to="/" className={styles.brandLogo} aria-label="Bayline Supply Home">
              <img src={logoLight} alt="Bayline Supply" />
            </Link>
            <p className={styles.brandDesc}>
              <span>Automotive parts for repair shops and fleets.</span>
              <span>Built for the people who keep businesses moving.</span>
            </p>
          </div>

          {/* Column 2: CONTACT US */}
          <div className={styles.navCol}>
            <h3 className={styles.colTitle}>CONTACT US</h3>
            <ul className={styles.contactList}>
              <li>
                <Phone size={15} strokeWidth={1.75} aria-hidden="true" />
                <a href="tel:18005550123">+1 (800) 555-0123</a>
              </li>
              <li>
                <Mail size={15} strokeWidth={1.75} aria-hidden="true" />
                <a href="mailto:sales@baylinesupply.com">sales@baylinesupply.com</a>
              </li>
              <li>
                <MapPin size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>1234 Industrial Way<br />Dallas, TX 75201, USA</span>
              </li>
            </ul>
          </div>

          {/* Column 3: SHOP */}
          <div className={styles.navCol}>
            <h3 className={styles.colTitle}>SHOP</h3>
            <ul className={styles.linkList}>
              <li><Link to="/shop">All Parts</Link></li>
              <li><Link to="/#categories">Categories</Link></li>
              <li><Link to="/quick-order">Quick Order</Link></li>
              <li><Link to="/#buying-guides">Order Guides</Link></li>
            </ul>
          </div>

          {/* Column 4: BUSINESS ACCOUNTS */}
          <div className={styles.navCol}>
            <h3 className={styles.colTitle}>BUSINESS ACCOUNTS</h3>
            <ul className={styles.linkList}>
              <li><Link to="/register">Create an Account</Link></li>
              <li><Link to="/#roi-calculator">Fleet Solutions</Link></li>
              <li><Link to="/#contract-pricing">Volume Pricing</Link></li>
              <li><Link to="/register">Reseller Program</Link></li>
            </ul>
          </div>

          {/* Column 5: SUPPORT */}
          <div className={styles.navCol}>
            <h3 className={styles.colTitle}>SUPPORT</h3>
            <ul className={styles.linkList}>
              <li><Link to="/account">Order Lookup</Link></li>
              <li><Link to="/request-quote">Request a Quote</Link></li>
              <li><Link to="/returns">Returns &amp; Warranty</Link></li>
              <li><Link to="/request-quote?topic=support">Contact Support</Link></li>
            </ul>
          </div>
        </div>
      </div>

      {/* -------------------------------------------------------------
          Bottom Legal Row
      ------------------------------------------------------------- */}
      <div className={styles.bottomBar}>
        <div className={styles.bottomContainer}>
          <p className={styles.copyright}>
            © 2026 Bayline Supply. Commercial Fleet &amp; Repair Parts Distribution.
          </p>

          <ul className={styles.legalLinks}>
            <li><Link to="/terms">Terms of Service</Link></li>
            <li><Link to="/privacy">Privacy Policy</Link></li>
            <li><Link to="/returns">Returns Policy</Link></li>
            <li><Link to="/sitemap">Sitemap</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

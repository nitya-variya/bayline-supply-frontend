import { Link } from "react-router-dom";
import { ArrowRight, Package, Search } from "lucide-react";
import styles from "./InfoPage.module.scss";

export default function NotFound() {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.notFoundCard}>
          <span className={styles.codeTag}>ERROR 404 · ROUTE NOT FOUND</span>
          <h1 className={styles.title}>Page Not Located</h1>
          <p className={styles.subtitle} style={{ margin: "0 auto" }}>
            The catalog route or document you requested may have moved or is no longer active. Use
            the catalog or Quick Order pad below to locate parts immediately.
          </p>

          <div className={styles.actionsRow}>
            <Link to="/shop" className={styles.primaryBtn}>
              <Search size={15} />
              <span>Browse Parts Catalog</span>
            </Link>
            <Link to="/quick-order" className={styles.secondaryBtn}>
              <Package size={15} />
              <span>Open Quick Order</span>
            </Link>
            <Link to="/" className={styles.secondaryBtn}>
              <span>Return Home</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

import styles from "./SectionHeader.module.scss";

export interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  className = "",
}: SectionHeaderProps) {
  return (
    <div className={`${styles.headerContainer} ${className}`.trim()}>
      <div className={styles.eyebrow}>
        <span className={styles.eyebrowDot} aria-hidden="true" />
        <span>{eyebrow}</span>
      </div>

      <h2 className={styles.title}>{title}</h2>

      {/* Signature Bayline Rule */}
      <div className={styles.bayLineMotif} aria-hidden="true">
        <div className={styles.solidLine} />
        <div className={styles.accentDash} />
        <div className={styles.hairline} />
      </div>

      {description && <p className={styles.description}>{description}</p>}
    </div>
  );
}

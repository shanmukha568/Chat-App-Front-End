import styles from "./SectionHeader.module.css";

export default function SectionHeader({ icon, title, badge, badgeTitle, accent = false }) {
  return (
    <header className={`${styles.header} ${accent ? styles.accent : ""}`}>
      <div className={styles.left}>
        <span className={styles.icon} aria-hidden>{icon}</span>
        <h2 className={styles.title}>{title}</h2>
      </div>
      {badge !== null && badge !== undefined && (
        <span className={`${styles.badge} ${accent ? styles.badgeAccent : ""}`} title={badgeTitle}>
          {badge}
        </span>
      )}
    </header>
  );
}

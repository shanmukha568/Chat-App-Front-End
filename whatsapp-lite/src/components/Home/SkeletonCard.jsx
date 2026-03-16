import styles from "./SkeletonCard.module.css";

export default function SkeletonCard({ wide = false }) {
  return (
    <div className={styles.card} aria-hidden>
      <div className={styles.avatar} />
      <div className={styles.lines}>
        <div className={`${styles.line} ${styles.lineName}`} />
        <div className={`${styles.line} ${styles.lineSub}`} />
        {wide && <div className={`${styles.line} ${styles.lineExtra}`} />}
      </div>
      {!wide && <div className={styles.btnPlaceholder} />}
    </div>
  );
}

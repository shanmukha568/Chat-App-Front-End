import styles from "./DateDivider.module.css";

export default function DateDivider({ date }) {
  const label = (() => {
    if (!date) return "";
    const d    = new Date(date);
    const now  = new Date();
    const diff = Math.floor((now.setHours(0,0,0,0) - d.setHours(0,0,0,0)) / 86400000);
    if (diff === 0) return "Today";
    if (diff === 1) return "Yesterday";
    if (diff < 7)   return d.toLocaleDateString("en-US", { weekday: "long" });
    return d.toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
  })();

  return (
    <div className={styles.divider} aria-label={label} role="separator">
      <span className={styles.pill}>{label}</span>
    </div>
  );
}

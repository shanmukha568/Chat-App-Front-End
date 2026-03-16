import { useNavigate } from "react-router-dom";
import { useMemo } from 'react';
import { getInitials, stringToColor } from "../../utils/helpers";
import styles from "./ChatHeader.module.css";

export default function ChatHeader({ participant, isTyping, onOpenProfile }) {
  const navigate    = useNavigate();
  const displayName = participant?.name || participant?.username || "Loading…";
  const avatarColor = stringToColor(displayName);
  const isOnline    = participant?.isOnline ?? false;

  const formatLastSeen = useMemo(() => (iso) => {
    if (!iso) return "";
    const diffMins = Math.floor((Date.now() - new Date(iso)) / 60000);
    if (diffMins < 1)  return "just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24)  return `${diffHrs}h ago`;
    return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }, []);

  const presenceLabel = isTyping ? "typing…" : isOnline ? "online" : participant?.lastSeen ? `last seen ${formatLastSeen(participant.lastSeen)}` : "";

  return (
    <header className={styles.header}>
      <button className={styles.backBtn} onClick={() => navigate("/home")} aria-label="Back">‹</button>

      <button
        type="button"
        className={styles.profileBtn}
        onClick={() => participant && onOpenProfile?.(participant)}
        aria-label={`Open profile of ${displayName}`}
      >
        <div className={styles.avatar} style={{ background: participant?.avatar ? "transparent" : avatarColor }}>
          {participant?.avatar
            ? <img src={participant.avatar} alt={displayName} className={styles.avatarImg} />
            : getInitials(displayName)}
          {isOnline && <span className={styles.onlineBadge} />}
        </div>

        <div className={styles.identity}>
          <h1 className={styles.name}>{displayName}</h1>
          {presenceLabel && <p className={`${styles.presence} ${isTyping ? styles.typing : ""}`}>{presenceLabel}</p>}
        </div>
      </button>

      <div className={styles.actions}>
        <button className={styles.actionBtn} title="Video call" aria-label="Video call">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
          </svg>
        </button>
        <button className={styles.actionBtn} title="Voice call" aria-label="Voice call">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 10.82 19.79 19.79 0 01.12 2.18 2 2 0 012.11 0h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92z" />
          </svg>
        </button>
      </div>
    </header>
  );
}

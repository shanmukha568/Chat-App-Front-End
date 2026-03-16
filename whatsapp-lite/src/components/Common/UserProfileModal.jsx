import { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { getInitials, stringToColor } from "../../utils/helpers";
import styles from "./UserProfileModal.module.css";

export default function UserProfileModal({ open, user, onClose }) {
  const displayName = user?.name || user?.username || "User";
  const avatarColor = useMemo(() => stringToColor(displayName), [displayName]);
  const phone = user?.phone || user?.phoneNumber || "";
  const email = user?.email || "";
  const isOnline = user?.isOnline ?? false;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal
      aria-label={`Profile of ${displayName}`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div className={styles.card}>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Close" type="button">×</button>

        <div className={styles.avatarWrap}>
          <div className={styles.avatar} style={{ background: user?.avatar ? "transparent" : avatarColor }}>
            {user?.avatar
              ? <img src={user.avatar} alt={displayName} className={styles.avatarImg} />
              : <span className={styles.initials}>{getInitials(displayName)}</span>}
            {isOnline && <span className={styles.onlineDot} aria-label="Online" />}
          </div>
        </div>

        <div className={styles.meta}>
          <h3 className={styles.name}>{displayName}</h3>
          <p className={styles.status}>{isOnline ? "online" : "offline"}</p>

          {(phone || email) && (
            <div className={styles.details}>
              {phone && <div className={styles.detailRow}><span className={styles.detailKey}>Phone</span><span className={styles.detailVal}>{phone}</span></div>}
              {email && <div className={styles.detailRow}><span className={styles.detailKey}>Email</span><span className={styles.detailVal}>{email}</span></div>}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}


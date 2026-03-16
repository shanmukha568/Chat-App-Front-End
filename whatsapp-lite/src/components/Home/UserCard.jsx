import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getInitials, stringToColor } from "../../utils/helpers";
import styles from "./UserCard.module.css";

export default function UserCard({ user, index, onOpenProfile }) {
  const navigate = useNavigate();
  const [starting, setStarting] = useState(false);

  const handleChat = async () => {
    try {
      setStarting(true);
      navigate(`/chat/${user.id}`);
    } catch {
      setStarting(false);
    }
  };

  const avatarColor = stringToColor(user.name || user.username || "");
  const displayName = user.name || user.username || "Unknown";
  const displayPhone = user.phone || user.phoneNumber || "—";

  return (
    <div className={styles.card} style={{ animationDelay: `${index * 45}ms` }} role="listitem">
      <button
        type="button"
        className={styles.profileBtn}
        onClick={() => onOpenProfile?.(user)}
        aria-label={`Open profile of ${displayName}`}
      >
        <div className={styles.avatar} style={{ background: user.avatar ? "transparent" : avatarColor }}>
          {user.avatar
            ? <img src={user.avatar} alt={displayName} className={styles.avatarImg} />
            : <span>{getInitials(displayName)}</span>}
          {user.isOnline && <span className={styles.onlineDot} aria-label="Online" />}
        </div>

        <div className={styles.info}>
          <p className={styles.name}>{displayName}</p>
          <p className={styles.phone}><span className={styles.phoneIcon}>📱</span>{displayPhone}</p>
        </div>
      </button>

      <button className={styles.chatBtn} onClick={handleChat} disabled={starting} aria-label={`Start chat with ${displayName}`}>
        {starting
          ? <span className={styles.btnSpinner} aria-hidden />
          : <><span className={styles.btnIcon}>💬</span><span>Chat</span></>}
      </button>
    </div>
  );
}


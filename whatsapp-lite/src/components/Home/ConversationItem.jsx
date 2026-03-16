import { useNavigate } from "react-router-dom";
import { getInitials, stringToColor, truncate, formatConversationTime } from "../../utils/helpers";
import styles from "./ConversationItem.module.css";

export default function ConversationItem({ conversation, index, onOpenProfile }) {
  const navigate = useNavigate();

  const participant  = conversation.participant || conversation.user || {};
  const lastMsg      = conversation.lastMessage;
  const unread       = conversation.unreadCount || 0;
  const displayName  = participant.name || participant.username || "Unknown";
  const avatarColor  = stringToColor(displayName);
  const userId       = participant.id || conversation.participantId;

  return (
    <button className={styles.item} onClick={() => navigate(`/chat/${userId}`)} style={{ animationDelay: `${index * 40}ms` }}
      aria-label={`Open chat with ${displayName}`} role="listitem">

      <div
        className={styles.avatar}
        style={{ background: participant.avatar ? "transparent" : avatarColor }}
        role="button"
        tabIndex={-1}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); onOpenProfile?.(participant); }}
        aria-label={`Open profile of ${displayName}`}
      >
        {participant.avatar
          ? <img src={participant.avatar} alt={displayName} className={styles.avatarImg} />
          : <span>{getInitials(displayName)}</span>}
        {participant.isOnline && <span className={styles.onlineDot} aria-label="Online" />}
      </div>

      <div className={styles.content}>
        <div className={styles.topRow}>
          <span
            className={styles.name}
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onOpenProfile?.(participant); }}
            role="button"
            tabIndex={-1}
            aria-label={`Open profile of ${displayName}`}
          >
            {displayName}
          </span>
          {lastMsg?.createdAt && <span className={styles.time}>{formatConversationTime(lastMsg.createdAt)}</span>}
        </div>
        <div className={styles.bottomRow}>
          <span className={styles.preview}>
            {lastMsg
              ? <>{lastMsg.isOwn && <span className={styles.youLabel}>You: </span>}{truncate(lastMsg.content || lastMsg.text || "📎 Attachment", 38)}</>
              : <em className={styles.noMsg}>No messages yet</em>}
          </span>
          {unread > 0 && <span className={styles.badge} aria-label={`${unread} unread`}>{unread > 99 ? "99+" : unread}</span>}
        </div>
      </div>

      <span className={styles.arrow} aria-hidden>›</span>
    </button>
  );
}

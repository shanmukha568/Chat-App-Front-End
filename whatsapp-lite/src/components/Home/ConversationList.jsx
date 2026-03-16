import ConversationItem from "./ConversationItem";
import SectionHeader    from "./SectionHeader";
import SkeletonCard     from "./SkeletonCard";
import styles from "./ConversationList.module.css";

export default function ConversationList({ conversations, loading, error, onOpenProfile }) {
  const sorted = [...conversations].sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));

  return (
    <section className={styles.panel} aria-label="Your conversations">
      <SectionHeader icon="💬" title="Conversations" badge={!loading && !error ? conversations.length : null} badgeTitle="Active conversations" accent />

      <div className={styles.body} role="list">
        {loading && Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} wide />)}

        {!loading && error && (
          <div className={styles.stateBox} role="alert">
            <span className={styles.stateIcon}>⚠</span>
            <p className={styles.stateTitle}>Couldn't load conversations</p>
            <p className={styles.stateSub}>{error}</p>
          </div>
        )}

        {!loading && !error && conversations.length === 0 && (
          <div className={styles.stateBox}>
            <span className={styles.stateIcon}>💭</span>
            <p className={styles.stateTitle}>No conversations yet</p>
            <p className={styles.stateSub}>Click <strong>Chat</strong> on any user to start your first conversation.</p>
          </div>
        )}

        {!loading && !error && sorted.map((conv, i) => (
          <ConversationItem key={conv.id} conversation={conv} index={i} onOpenProfile={onOpenProfile} />
        ))}
      </div>
    </section>
  );
}

import { useEffect, useRef, useCallback } from "react";
import { useAuthStore } from "../../utils/authStore";
import MessageBubble   from "./MessageBubble";
import MessageInput    from "./MessageInput";
import DateDivider     from "./DateDivider";
import styles          from "./ChatWindow.module.css";

function dateKey(iso) { return iso ? new Date(iso).toDateString() : ""; }

function SkeletonBubble({ isMine }) {
  return (
    <div className={`${styles.skeletonWrapper} ${isMine ? styles.skeletonOut : styles.skeletonIn}`}>
      {!isMine && <div className={styles.skeletonAvatar} />}
      <div className={`${styles.skeletonBubble} ${isMine ? styles.skeletonBubbleOut : styles.skeletonBubbleIn}`} />
    </div>
  );
}

export default function ChatWindow({
  participant, messages, loading, loadingMore, hasMore, isTyping,
  sendingMessage, error, onSend, onLoadMore, onRetry, onTyping, conversationId,
}) {
  const { user }     = useAuthStore();
  const bottomRef    = useRef(null);
  const scrollBoxRef = useRef(null);
  const prevLen      = useRef(0);

  useEffect(() => {
    const isNew = messages.length > prevLen.current;
    prevLen.current = messages.length;
    if (!isNew) return;
    const box = scrollBoxRef.current;
    if (!box) return;
    const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 200;
    if (nearBottom || messages.at(-1)?.senderId === user?.id)
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, user?.id]);

  useEffect(() => {
    if (!loading) bottomRef.current?.scrollIntoView({ behavior: "auto" });
  }, [loading]);

  const handleScroll = useCallback(() => {
    const box = scrollBoxRef.current;
    if (!box || loadingMore || !hasMore) return;
    if (box.scrollTop < 80) onLoadMore?.();
  }, [loadingMore, hasMore, onLoadMore]);

  const renderMessages = () => {
    if (loading) {
      return (
        <div className={styles.loadingList}>
          {[false, true, false, true, true, false].map((m, i) => <SkeletonBubble key={i} isMine={m} />)}
        </div>
      );
    }
    if (error) {
      return (
        <div className={styles.centerState}>
          <span className={styles.stateIcon}>⚠</span>
          <p className={styles.stateTitle}>Failed to load messages</p>
          <p className={styles.stateSub}>{error}</p>
        </div>
      );
    }
    if (messages.length === 0) {
      return (
        <div className={styles.centerState}>
          <span className={styles.stateIcon}>👋</span>
          <p className={styles.stateTitle}>Say hello to {participant?.name || "them"}!</p>
          <p className={styles.stateSub}>This is the beginning of your conversation.</p>
        </div>
      );
    }
    const nodes = []; let lastDk = "";
    for (const msg of messages) {
      const dk = dateKey(msg.createdAt);
      if (dk !== lastDk) { nodes.push(<DateDivider key={`date-${dk}`} date={msg.createdAt} />); lastDk = dk; }
      nodes.push(<MessageBubble key={msg.id} message={msg} isMine={msg.senderId === user?.id} participant={participant} onRetry={onRetry} />);
    }
    return nodes;
  };

  return (
    <div className={styles.container}>
      <div ref={scrollBoxRef} className={styles.messageArea} onScroll={handleScroll} role="log" aria-live="polite">
        {hasMore && !loading && (
          <div className={styles.loadMoreRow}>
            <button className={styles.loadMoreBtn} onClick={onLoadMore} disabled={loadingMore}>
              {loadingMore ? <span className={styles.loadMoreSpinner} /> : "Load earlier messages"}
            </button>
          </div>
        )}

        {renderMessages()}

        {isTyping && (
          <div className={styles.typingWrapper}>
            <div className={styles.typingBubble}>
              <span className={styles.dot} /><span className={styles.dot} /><span className={styles.dot} />
            </div>
          </div>
        )}

        <div ref={bottomRef} className={styles.scrollAnchor} />
      </div>

      <MessageInput conversationId={conversationId} onSend={onSend} onTyping={onTyping} disabled={sendingMessage} />
    </div>
  );
}

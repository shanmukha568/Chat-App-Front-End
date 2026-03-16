import { useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { formatTime, getInitials, stringToColor } from "../../utils/helpers";
import { resolveImageSrc, isGif } from "../../utils/imageUtils";
import styles from "./MessageBubble.module.css";

/* ── Status icon ── */
function StatusIcon({ status }) {
  if (status === "sending") return <span className={`${styles.statusIcon} ${styles.sending}`} title="Sending"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="8" /></svg></span>;
  if (status === "failed")  return <span className={`${styles.statusIcon} ${styles.failed}`} title="Failed">⚠</span>;
  const twoTick = (
    <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
      <path d="M1 5l3.5 3.5L12 1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 5l3.5 3.5L16 1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  if (status === "sent")      return <span className={`${styles.statusIcon} ${styles.sent}`} title="Sent"><svg width="13" height="10" viewBox="0 0 13 10" fill="none"><path d="M1 5l3.5 3.5L12 1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></span>;
  if (status === "delivered") return <span className={`${styles.statusIcon} ${styles.delivered}`} title="Delivered">{twoTick}</span>;
  if (status === "seen" || status === "read") return <span className={`${styles.statusIcon} ${styles.seen}`} title="Seen">{twoTick}</span>;
  return null;
}

/* ── Lightbox ── */
function Lightbox({ src, alt, onClose }) {
  const [zoomed, setZoomed] = useState(false);
  return createPortal(
    <div className={styles.lightbox} onClick={(e) => e.target === e.currentTarget && onClose()} role="dialog" aria-modal>
      <div className={styles.lightboxToolbar}>
        <a href={src} download={alt || "image"} className={styles.lightboxBtn} title="Download" aria-label="Download">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        </a>
        <button className={styles.lightboxBtn} onClick={onClose} aria-label="Close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <img src={src} alt={alt} className={`${styles.lightboxImg} ${zoomed ? styles.lightboxImgZoomed : ""}`}
        onDoubleClick={() => setZoomed((z) => !z)} title="Double-click to zoom" draggable={false} />
      <p className={styles.lightboxHint}>Double-click to {zoomed ? "zoom out" : "zoom in"} · ESC to close</p>
    </div>,
    document.body
  );
}

/* ── MessageBubble ── */
export default function MessageBubble({ message, isMine, participant, onRetry }) {
  const [imgLoaded,    setImgLoaded]    = useState(false);
  const [imgError,     setImgError]     = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const imageSrc  = !imgError ? resolveImageSrc(message.image) : null;
  const hasImage  = !!imageSrc;
  const hasText   = !!message.content?.trim();
  const imageOnly = (message.type === "image" || hasImage) && !hasText;
  const gif       = hasImage && isGif(imageSrc, message.imageType);

  const senderName  = isMine ? "You" : participant?.name || participant?.username || "User";
  const avatarColor = stringToColor(senderName);
  const isFailed    = message.status === "failed";
  const isSending   = message.status === "sending";

  const openLb  = useCallback(() => { if (!isSending) setLightboxOpen(true); }, [isSending]);
  const closeLb = useCallback(() => setLightboxOpen(false), []);

  return (
    <>
      <div className={[styles.wrapper, isMine ? styles.wrapperOut : styles.wrapperIn, isFailed ? styles.wrapperFailed : "", isSending ? styles.wrapperSending : ""].join(" ")} data-message-id={message.id}>
        {!isMine && (
          <div className={styles.avatar} style={{ background: participant?.avatar ? "transparent" : avatarColor }} aria-hidden>
            {participant?.avatar ? <img src={participant.avatar} alt={senderName} className={styles.avatarImg} /> : getInitials(senderName)}
          </div>
        )}

        <div className={[styles.bubble, isMine ? styles.bubbleOut : styles.bubbleIn, imageOnly ? styles.bubbleImageOnly : ""].join(" ")}>
          {!isMine && !imageOnly && <span className={styles.senderName}>{senderName}</span>}

          {hasImage && (
            <div className={[styles.imageContainer, imageOnly ? styles.imageContainerOnly : "", isSending ? styles.imageContainerSending : ""].join(" ")} onClick={openLb} role="button" tabIndex={isSending ? -1 : 0} onKeyDown={(e) => e.key === "Enter" && openLb()} aria-label="View image">
              {!imgLoaded && !imgError && <div className={styles.imagePlaceholder}><span className={styles.imageSpinner} /></div>}
              <img src={imageSrc} alt="Shared image" className={`${styles.messageImage} ${imgLoaded ? styles.imageLoaded : ""}`}
                onLoad={() => setImgLoaded(true)} onError={() => setImgError(true)} loading="lazy" draggable={false} />
              {gif && <span className={styles.gifBadge}>GIF</span>}
              {!isSending && <div className={styles.imageOverlay}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg></div>}
              {imageOnly && <div className={styles.imageMetaOverlay}><time className={styles.timeOverlay}>{formatTime(message.createdAt)}</time>{isMine && <StatusIcon status={message.status} />}</div>}
            </div>
          )}

          {message.image && imgError && <div className={styles.imageError}>🖼 Image unavailable</div>}

          {hasText && <p className={`${styles.content} ${hasImage ? styles.contentCaption : ""}`}>{message.content}</p>}

          {!imageOnly && (
            <div className={styles.meta}>
              <time className={styles.time} dateTime={message.createdAt}>{formatTime(message.createdAt)}</time>
              {isMine && <StatusIcon status={message.status} />}
              {isFailed && <button className={styles.retryBtn} onClick={(e) => { e.stopPropagation(); onRetry?.(message); }} title="Retry">↺</button>}
            </div>
          )}

          <span className={`${styles.tail} ${isMine ? styles.tailOut : styles.tailIn}`} aria-hidden />
        </div>
      </div>

      {lightboxOpen && hasImage && <Lightbox src={imageSrc} alt={hasText ? message.content : "Shared image"} onClose={closeLb} />}
    </>
  );
}

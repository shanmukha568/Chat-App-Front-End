import { useState, useRef, useCallback, useEffect } from "react";
import { useImagePicker }  from "../../hooks/useImagePicker";
import { buildImagePayload, buildTextPayload, ACCEPT_STRING } from "../../utils/imageUtils";
import { formatFileSize, truncateFileName } from "../../utils/imageUtils";
import styles from "./MessageInput.module.css";

export default function MessageInput({ onSend, onTyping, disabled = false }) {

  const [text, setText]       = useState("");
  const [sending, setSending] = useState(false);
  const textareaRef           = useRef(null);

  const {
    fileInputRef, stagedImage, imageError, isDragging,
    triggerPicker, clearImage, handleFileInputChange, dragHandlers,
  } = useImagePicker();

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 120)}px`;
  }, [text]);

  const canSend = !sending && !disabled && (text.trim().length > 0 || !!stagedImage);

  const handleSend = useCallback(async () => {
    if (!canSend) return;
    const payload = stagedImage ? buildImagePayload(stagedImage.src, stagedImage.mimeType, text) : buildTextPayload(text);
    setSending(true);
    try {
      await onSend(payload);
      setText("");
      clearImage();
      textareaRef.current?.focus();
    } finally {
      setSending(false);
    }
  }, [canSend, text, stagedImage, onSend, clearImage]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const rootClass = [styles.root, isDragging ? styles.dragging : ""].filter(Boolean).join(" ");

  return (
    <div className={rootClass} {...dragHandlers}>
      {/* Staged image preview */}
      {stagedImage && (
        <div className={styles.stagingPreview}>
          <div className={styles.stagingThumbWrap}>
            <img src={stagedImage.src} alt="Preview" className={styles.stagingThumb} draggable={false} />
            <button className={styles.stagingRemove} onClick={clearImage} type="button" aria-label="Remove image">×</button>
          </div>
          <div className={styles.stagingMeta}>
            <span className={styles.stagingName}>{truncateFileName(stagedImage.file?.name, 26)}</span>
            <span className={styles.stagingSize}>{formatFileSize(stagedImage.file?.size)}</span>
            <span className={styles.stagingFormat}>{stagedImage.mimeType?.split("/")[1]?.toUpperCase()}</span>
          </div>
        </div>
      )}

      {imageError && <div className={styles.errorBanner} role="alert">⚠ {imageError}</div>}

      {isDragging && (
        <div className={styles.dropOverlay} aria-hidden>
          <span>🖼 Drop image to attach</span>
        </div>
      )}

      <div className={styles.bar}>
        <button type="button" className={`${styles.iconBtn} ${stagedImage ? styles.iconBtnActive : ""}`}
          onClick={triggerPicker} disabled={disabled || sending} title="Attach image (JPG, PNG, GIF — max 5 MB)" aria-label="Attach image">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
          </svg>
        </button>

        <input ref={fileInputRef} type="file" accept={ACCEPT_STRING} onChange={handleFileInputChange} style={{ display: "none" }} aria-hidden tabIndex={-1} />

        <textarea ref={textareaRef} className={styles.textarea}
          placeholder={stagedImage ? "Add a caption… (optional)" : "Type a message"}
          value={text} onChange={(e) => { setText(e.target.value); onTyping?.(); }}
          onKeyDown={handleKeyDown} rows={1} disabled={disabled || sending}
          aria-label={stagedImage ? "Caption for image" : "Type a message"} />

        <button type="button" className={`${styles.sendBtn} ${canSend ? styles.sendBtnActive : ""}`}
          onClick={handleSend} disabled={!canSend} aria-label="Send">
          {sending
            ? <span className={styles.spinner} aria-hidden />
            : <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" /></svg>}
        </button>
      </div>

      <p className={styles.hint}>
        {stagedImage ? "Enter to send image · × to remove" : "Enter to send · Shift+Enter for new line · Ctrl+V to paste image"}
      </p>
    </div>
  );
}

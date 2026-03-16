import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useAuthStore } from "../../utils/authStore";
import userService from "../../services/userService";
import { useImagePicker } from "../../hooks/useImagePicker";
import { getInitials, stringToColor } from "../../utils/helpers";
import { ACCEPT_STRING, formatFileSize, validateImageFile } from "../../utils/imageUtils";
import styles from "./ProfileDialog.module.css";

const MAX_AVATAR_BYTES = 600 * 1024;
const MAX_AVATAR_LABEL = "600 KB";

function estimateBytesFromDataUrl(dataUrl) {
  if (!dataUrl || typeof dataUrl !== "string") return 0;
  const idx = dataUrl.indexOf("base64,");
  if (idx === -1) return 0;
  const base64 = dataUrl.slice(idx + "base64,".length).replace(/[\r\n\s]/g, "");
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}

export default function ProfileDialog({ open, onClose }) {
  const { user, token, setAuth } = useAuthStore();
  const displayName = user?.name || user?.username || "You";
  const avatarColor = useMemo(() => stringToColor(displayName), [displayName]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const {
    fileInputRef, stagedImage, imageError, isDragging,
    triggerPicker, clearImage, handleFileInputChange, dragHandlers,
  } = useImagePicker();

  useEffect(() => {
    if (!open) { setError(""); clearImage(); }
  }, [open, clearImage]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => { if (e.key === "Escape") onClose?.(); };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const currentPreview = stagedImage?.src ?? user?.avatar ?? null;

  const handleSave = useCallback(async () => {
    if (!stagedImage?.src) return;
    setSaving(true);
    setError("");
    try {
      const bytes = estimateBytesFromDataUrl(stagedImage.src);
      if (bytes > MAX_AVATAR_BYTES) {
        setError(`Avatar too large (${formatFileSize(bytes)}). Max ${MAX_AVATAR_LABEL}.`);
        return;
      }
      const updatedUser = await userService.updateMyAvatar({ avatar: stagedImage.src });
      setAuth(updatedUser, token);
      clearImage();
      onClose?.();
    } catch (e) {
      setError(e.message ?? "Failed to update avatar.");
    } finally {
      setSaving(false);
    }
  }, [stagedImage, setAuth, token, clearImage, onClose]);

  const handleRemove = useCallback(async () => {
    setSaving(true);
    setError("");
    try {
      const updatedUser = await userService.updateMyAvatar({ avatar: null });
      setAuth(updatedUser, token);
      clearImage();
      onClose?.();
    } catch (e) {
      setError(e.message ?? "Failed to remove avatar.");
    } finally {
      setSaving(false);
    }
  }, [setAuth, token, clearImage, onClose]);

  const handleFileChange = useCallback(async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const base = validateImageFile(file);
    if (!base.valid) {
      setError(base.error);
      e.target.value = "";
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setError(`Avatar too large (${formatFileSize(file.size)}). Max ${MAX_AVATAR_LABEL}.`);
      e.target.value = "";
      return;
    }
    setError("");
    handleFileInputChange(e);
  }, [handleFileInputChange]);

  if (!open) return null;

  return createPortal(
    <div className={styles.overlay} role="dialog" aria-modal onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className={[styles.card, isDragging ? styles.dragging : ""].join(" ")} {...dragHandlers}>
        <div className={styles.header}>
          <div>
            <h3 className={styles.title}>Profile</h3>
            <p className={styles.subtitle}>Update your profile picture</p>
          </div>
          <button className={styles.iconBtn} onClick={onClose} aria-label="Close" type="button">×</button>
        </div>

        <div className={styles.body}>
          <div className={styles.avatarWrap}>
            <div className={styles.avatar} style={{ background: currentPreview ? "transparent" : avatarColor }}>
              {currentPreview
                ? <img src={currentPreview} alt={displayName} className={styles.avatarImg} />
                : <span className={styles.initials}>{getInitials(displayName)}</span>}
            </div>
            <div className={styles.avatarMeta}>
              <div className={styles.name}>{displayName}</div>
              <div className={styles.hint}>JPG/PNG/GIF/WebP · Max {MAX_AVATAR_LABEL}</div>
            </div>
          </div>

          {(error || imageError) && <div className={styles.error} role="alert">{error || imageError}</div>}

          <div className={styles.actions}>
            <button className={styles.btn} onClick={triggerPicker} type="button" disabled={saving}>Choose photo</button>
            <input ref={fileInputRef} type="file" accept={ACCEPT_STRING} onChange={handleFileChange} style={{ display: "none" }} aria-hidden tabIndex={-1} />

            <button className={styles.btnPrimary} onClick={handleSave} type="button" disabled={saving || !stagedImage?.src}>
              {saving ? "Saving..." : "Save"}
            </button>
            <button className={styles.btnDanger} onClick={handleRemove} type="button" disabled={saving || !user?.avatar}>
              Remove
            </button>
          </div>

          <p className={styles.dropHint}>Tip: you can also drag & drop or paste an image.</p>
        </div>
      </div>
    </div>,
    document.body
  );
}


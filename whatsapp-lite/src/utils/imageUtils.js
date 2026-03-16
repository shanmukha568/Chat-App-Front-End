export const ALLOWED_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"];
export const ACCEPT_STRING = ".jpg,.jpeg,.png,.gif,.webp,image/jpeg,image/png,image/gif,image/webp";
export const MAX_FILE_SIZE = 5 * 1024 * 1024;
export const MAX_FILE_SIZE_LABEL = "5 MB";

export function validateImageFile(file) {
  if (!file) return { valid: false, error: "No file selected." };
  const mime = file.type?.toLowerCase();
  const ext  = file.name?.split(".").pop()?.toLowerCase();
  if (!ALLOWED_MIME_TYPES.includes(mime) && !["jpg","jpeg","png","gif","webp"].includes(ext))
    return { valid: false, error: "Unsupported format. Allowed: JPG, JPEG, PNG, GIF, WEBP." };
  if (file.size > MAX_FILE_SIZE)
    return { valid: false, error: `File too large (${formatFileSize(file.size)}). Max ${MAX_FILE_SIZE_LABEL}.` };
  if (file.size === 0) return { valid: false, error: "File is empty." };
  return { valid: true, error: null };
}

export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = () => resolve({ base64: reader.result, mimeType: file.type || "image/jpeg" });
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}

export function buildImagePayload(base64, mimeType, caption = "") {
  return { type: "image", image: base64, imageType: mimeType, content: caption.trim() };
}

export function buildTextPayload(text) {
  return { type: "text", content: text.trim(), image: null, imageType: null };
}

export function resolveImageSrc(image) {
  if (!image || typeof image !== "string") return null;
  if (image.startsWith("data:") || image.startsWith("http") || image.startsWith("/")) return image;
  return `data:image/jpeg;base64,${image}`;
}

export function isGif(src, mimeType) {
  return mimeType === "image/gif" || (typeof src === "string" && src.includes("image/gif"));
}

export function formatFileSize(bytes) {
  if (!bytes || bytes < 0) return "0 B";
  if (bytes < 1024)        return `${bytes} B`;
  if (bytes < 1048576)     return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(2)} MB`;
}

export function truncateFileName(name, maxLen = 24) {
  if (!name || name.length <= maxLen) return name ?? "";
  const ext  = name.includes(".") ? "." + name.split(".").pop() : "";
  return `${name.slice(0, maxLen - ext.length - 1)}…${ext}`;
}

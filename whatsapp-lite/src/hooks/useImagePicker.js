import { useState, useRef, useCallback, useEffect } from "react";
import { validateImageFile, fileToBase64 } from "../utils/imageUtils";

export function useImagePicker() {
  const fileInputRef               = useRef(null);
  const [stagedImage, setStagedImage] = useState(null);
  const [imageError,  setImageError]  = useState("");
  const [isDragging,  setIsDragging]  = useState(false);
  const dragCounter                = useRef(0);

  const processFile = useCallback(async (file) => {
    if (!file) return;
    setImageError("");
    const { valid, error } = validateImageFile(file);
    if (!valid) { setImageError(error); return; }
    try {
      const { base64, mimeType } = await fileToBase64(file);
      setStagedImage({ src: base64, file, mimeType });
    } catch (err) {
      setImageError(err.message ?? "Failed to read image.");
    }
  }, []);

  const handleFileInputChange = useCallback((e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) processFile(file);
  }, [processFile]);

  const handleDragEnter = useCallback((e) => {
    e.preventDefault(); e.stopPropagation();
    dragCounter.current += 1;
    setIsDragging(true);
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault(); e.stopPropagation();
    e.dataTransfer.dropEffect = "copy";
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault(); e.stopPropagation();
    dragCounter.current -= 1;
    if (dragCounter.current === 0) setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault(); e.stopPropagation();
    dragCounter.current = 0;
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  useEffect(() => {
    const onPaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.kind === "file" && item.type.startsWith("image/")) {
          e.preventDefault();
          processFile(item.getAsFile());
          return;
        }
      }
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [processFile]);

  return {
    fileInputRef,
    stagedImage,
    imageError,
    isDragging,
    triggerPicker:        () => fileInputRef.current?.click(),
    clearImage:           () => { setStagedImage(null); setImageError(""); },
    handleFileInputChange,
    dragHandlers: {
      onDragEnter: handleDragEnter,
      onDragOver:  handleDragOver,
      onDragLeave: handleDragLeave,
      onDrop:      handleDrop,
    },
  };
}

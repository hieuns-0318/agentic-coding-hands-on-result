/**
 * ImageUploader — "+ Image" file picker with thumbnails and remove buttons.
 *
 * Rules: max 5 images, accept image/jpeg + image/png only.
 * "+ Image" button hides at 5. Invalid type → errImageType error.
 *
 * Design: MoMorph node mms_F_Frame 537 (ihQ26W78P2)
 *   Image tile: 80×80px, border 1px #998C5F, bg #FFF, radius 18px
 *   Remove button: 20×20px red circle top-right, absolute
 *   "+ Image" button: same pill style as hashtag add button
 */

"use client";

import { useRef, useMemo, useEffect } from "react";
import { Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";

interface ImageUploaderProps {
  images: File[];
  onAdd: (files: File[]) => void;
  onRemove: (index: number) => void;
  error?: string;
}

export function ImageUploader({
  images,
  onAdd,
  onRemove,
  error,
}: ImageUploaderProps) {
  const t = useTranslations("CreateKudos");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Object URLs for the thumbnails; revoked on change/unmount to avoid leaking blobs.
  const previewUrls = useMemo(() => images.map((f) => URL.createObjectURL(f)), [images]);
  useEffect(
    () => () => previewUrls.forEach((u) => URL.revokeObjectURL(u)),
    [previewUrls],
  );

  function handleClick() {
    fileInputRef.current?.click();
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length > 0) {
      onAdd(files);
    }
    // Reset so the same file can be re-selected after removal
    e.target.value = "";
  }

  const canAdd = images.length < 5;

  return (
    <div className="create-kudos-dialog__field-group">
      <div className="create-kudos-dialog__field-row">
        <span className="create-kudos-dialog__label create-kudos-dialog__label--compact">
          {t("imageLabel")}
        </span>

        <div className="create-kudos-dialog__images-wrap">
          {/* Thumbnails */}
          {images.map((file, i) => {
            return (
              <div key={i} className="create-kudos-dialog__image-tile">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrls[i]}
                  alt={file.name}
                  className="create-kudos-dialog__image-thumb"
                />
                <button
                  type="button"
                  className="create-kudos-dialog__image-remove"
                  onClick={() => onRemove(i)}
                  aria-label={`${t("removeImage")} ${file.name}`}
                >
                  <X size={12} />
                </button>
              </div>
            );
          })}

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png"
            multiple
            className="sr-only"
            onChange={handleChange}
            aria-hidden="true"
            tabIndex={-1}
          />

          {/* + Image button — hidden at 5 */}
          {canAdd && (
            <button
              type="button"
              className="create-kudos-dialog__add-btn"
              onClick={handleClick}
              aria-label={t("addImage")}
            >
              <Plus size={20} aria-hidden="true" />
              <span className="create-kudos-dialog__add-btn-labels">
                <span className="create-kudos-dialog__add-btn-title">
                  {t("addImage")}
                </span>
                <span className="create-kudos-dialog__max-note">
                  {t("imageMax")}
                </span>
              </span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <span className="create-kudos-dialog__error" role="alert">
          {t(error as Parameters<typeof t>[0])}
        </span>
      )}
    </div>
  );
}

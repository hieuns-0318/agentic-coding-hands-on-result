/**
 * LinkInsertModal — "Thêm đường dẫn" dialog for inserting a hyperlink.
 *
 * Design: MoMorph screen OyDLDuSGEa ("Addlink Box") — title + "Nội dung" (display
 * text) + "URL" rows + Hủy/Lưu actions. Rendered via Radix Dialog so it lives in
 * its OWN layer (portal + overlay) ABOVE the create-kudo dialog, not nested in it.
 *
 * Selection handling stays in the editor: it snapshots the caret BEFORE opening,
 * then inserts the sanitized <a> on save.
 */

"use client";

import { useState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export interface LinkInsertValue {
  url: string;
  text: string;
}

interface LinkInsertModalProps {
  open: boolean;
  /** Selected editor text used to prefill the "Nội dung" field. */
  initialText: string;
  onInsert: (value: LinkInsertValue) => void;
  onClose: () => void;
}

export function LinkInsertModal({
  open,
  initialText,
  onInsert,
  onClose,
}: LinkInsertModalProps) {
  const t = useTranslations("CreateKudos");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const contentRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setText(initialText);
      setUrl("");
      setTimeout(() => contentRef.current?.focus(), 0);
    }
  }, [open, initialText]);

  const isValid = /^https?:\/\/.+/i.test(url.trim()) && text.trim().length > 0;

  function handleSave() {
    if (!isValid) return;
    onInsert({ url: url.trim(), text: text.trim() });
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSave();
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent
        className="create-kudos-dialog__link-modal"
        showCloseButton={false}
        aria-describedby={undefined}
      >
        <DialogTitle className="create-kudos-dialog__link-modal-title">
          {t("linkModalTitle")}
        </DialogTitle>

        <div className="create-kudos-dialog__link-modal-row">
          <label className="create-kudos-dialog__link-modal-label" htmlFor="link-text">
            {t("linkContentLabel")}
          </label>
          <input
            id="link-text"
            ref={contentRef}
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={100}
            className="create-kudos-dialog__input"
          />
        </div>

        <div className="create-kudos-dialog__link-modal-row">
          <label className="create-kudos-dialog__link-modal-label" htmlFor="link-url">
            {t("linkUrlLabel")}
          </label>
          <input
            id="link-url"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="https://..."
            className="create-kudos-dialog__input"
          />
        </div>

        <div className="create-kudos-dialog__link-modal-actions">
          <button
            type="button"
            className="create-kudos-dialog__btn create-kudos-dialog__btn--cancel"
            onClick={onClose}
          >
            {t("cancel")}
            <X size={20} className="create-kudos-dialog__btn-icon" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="create-kudos-dialog__btn create-kudos-dialog__btn--submit"
            onClick={handleSave}
            disabled={!isValid}
          >
            {t("linkSave")}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/kudos/icon-copy-link.svg"
              alt=""
              width={20}
              height={20}
              className="create-kudos-dialog__btn-icon"
              aria-hidden="true"
            />
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

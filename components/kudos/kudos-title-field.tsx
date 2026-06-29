/**
 * KudosTitleField — "Danh hiệu" text input.
 *
 * Design: MoMorph node Frame 552 (ihQ26W78P2)
 *   Input: border 1px #998C5F, bg #FFF, radius 8px, padding 16px 24px
 *   Hint lines: Montserrat 700 16px, color #999999, letter-spacing 0.15px
 */

"use client";

import { useTranslations } from "next-intl";

interface KudosTitleFieldProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function KudosTitleField({
  value,
  onChange,
  error,
}: KudosTitleFieldProps) {
  const t = useTranslations("CreateKudos");
  const inputId = "kudos-title-input";

  return (
    <div className="create-kudos-dialog__field-group">
      <div className="create-kudos-dialog__field-row">
        <label className="create-kudos-dialog__label" htmlFor={inputId}>
          {t("titleLabel")}
          <span className="create-kudos-dialog__required" aria-hidden="true">
            *
          </span>
        </label>

        <input
          id={inputId}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t("titlePlaceholder")}
          className="create-kudos-dialog__input create-kudos-dialog__input--full"
          aria-describedby="kudos-title-hints"
          aria-invalid={!!error}
        />
      </div>

      <div
        id="kudos-title-hints"
        className="create-kudos-dialog__hint-group create-kudos-dialog__hint-group--indent"
      >
        <span className="create-kudos-dialog__hint">
          {t("titleHintExample")}
        </span>
        <span className="create-kudos-dialog__hint">{t("titleHintRole")}</span>
      </div>

      {error && (
        <span className="create-kudos-dialog__error" role="alert">
          {t(error as Parameters<typeof t>[0])}
        </span>
      )}
    </div>
  );
}

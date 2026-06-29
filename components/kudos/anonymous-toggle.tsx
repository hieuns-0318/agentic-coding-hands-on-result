/**
 * AnonymousToggle — checkbox "Gửi ẩn danh" + revealed name input.
 *
 * Design: MoMorph node mms_G_Gửi ẩn danh (ihQ26W78P2)
 *   Checkbox: 24×24px, border 1px #999, bg #FFF, radius 4px
 *   Label text: Montserrat 700 22px, color #999999
 *   Revealed name input: same input style as title field
 */

"use client";

import { useTranslations } from "next-intl";

interface AnonymousToggleProps {
  isAnonymous: boolean;
  anonymousName: string | null;
  onToggle: (value: boolean) => void;
  onNameChange: (name: string) => void;
}

export function AnonymousToggle({
  isAnonymous,
  anonymousName,
  onToggle,
  onNameChange,
}: AnonymousToggleProps) {
  const t = useTranslations("CreateKudos");
  const checkboxId = "anonymous-toggle-checkbox";
  const nameInputId = "anonymous-name-input";

  return (
    <div className="create-kudos-dialog__anonymous-wrap">
      <div className="create-kudos-dialog__anonymous-row">
        <input
          id={checkboxId}
          type="checkbox"
          checked={isAnonymous}
          onChange={(e) => onToggle(e.target.checked)}
          className="create-kudos-dialog__checkbox"
          aria-describedby={isAnonymous ? nameInputId : undefined}
        />
        <label
          htmlFor={checkboxId}
          className="create-kudos-dialog__anonymous-label"
        >
          {t("anonymousLabel")}
        </label>
      </div>

      {isAnonymous && (
        <div className="create-kudos-dialog__field-row create-kudos-dialog__input--anonymous">
          <label className="create-kudos-dialog__label" htmlFor={nameInputId}>
            {t("anonymousNicknameLabel")}
            <span className="create-kudos-dialog__required" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id={nameInputId}
            type="text"
            value={anonymousName ?? ""}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder={t("anonymousNamePlaceholder")}
            className="create-kudos-dialog__input"
            aria-label={t("anonymousNicknameLabel")}
          />
        </div>
      )}
    </div>
  );
}

/**
 * MentionPopover — floating member list triggered by "@" in the rich-text editor.
 *
 * Rendered absolutely below the caret position (passed via anchorRect).
 * Selecting a member calls onSelect with the member; parent inserts the mention span.
 * Closed by clicking outside or pressing Escape.
 *
 * Design: same dropdown style as RecipientSelect.
 */

"use client";

import { useEffect, useRef } from "react";
import type { Member } from "@/lib/kudos/types";

interface MentionPopoverProps {
  members: Member[];
  anchorRect: DOMRect | null;
  onSelect: (member: Member) => void;
  onClose: () => void;
}

export function MentionPopover({
  members,
  anchorRect,
  onSelect,
  onClose,
}: MentionPopoverProps) {
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (listRef.current && !listRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  if (!anchorRect) return null;

  const style: React.CSSProperties = {
    position: "fixed",
    top: anchorRect.bottom + 4,
    left: anchorRect.left,
    zIndex: 9999,
  };

  return (
    <ul
      ref={listRef}
      role="listbox"
      aria-label="Nhắc đến đồng nghiệp"
      className="create-kudos-dialog__dropdown create-kudos-dialog__dropdown--mention"
      style={style}
    >
      {members.length === 0 ? (
        <li className="create-kudos-dialog__dropdown-empty">Không tìm thấy</li>
      ) : (
        members.map((m) => (
          <li
            key={m.id}
            role="option"
            aria-selected={false}
            className="create-kudos-dialog__dropdown-item"
            onMouseDown={(e) => {
              e.preventDefault();
              onSelect(m);
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={m.avatarUrl}
              alt=""
              width={24}
              height={24}
              className="create-kudos-dialog__dropdown-avatar"
            />
            <span>{m.name}</span>
          </li>
        ))
      )}
    </ul>
  );
}

/**
 * RichTextEditor — contentEditable surface with 6-op toolbar.
 *
 * Toolbar ops: Bold · Italic · Strikethrough · Ordered-list · Link · Quote
 * @mention: typing "@" triggers MentionPopover; selecting inserts
 *   <span data-mention data-member-id="ID">@Name</span>.
 * Serializes innerHTML to the form `content` string on every input.
 *
 * Design: MoMorph nodes mms_C_Chức năng + mms_D_text filed (ihQ26W78P2)
 *   Toolbar: flex row, each button 40×40px border 1px #998C5F, bg transparent
 *   Editor surface: border 1px #998C5F, bg #FFF, radius 0 0 8px 8px, min-h 200px
 *   "Tiêu chuẩn cộng đồng" link: right-aligned, color #E46060 16px/24px
 */

"use client";

import {
  useRef,
  useState,
  useCallback,
  useEffect,
  useTransition,
} from "react";
import { useTranslations } from "next-intl";
import { MentionPopover } from "@/components/kudos/mention-popover";
import { LinkInsertModal, type LinkInsertValue } from "@/components/kudos/link-insert-modal";
import { MEMBERS } from "@/lib/kudos/mock-data";
import { cn } from "@/lib/utils";
import type { Member } from "@/lib/kudos/types";

async function defaultSearchMembers(query: string): Promise<Member[]> {
  const q = query.toLowerCase();
  return MEMBERS.filter((m) => m.name.toLowerCase().includes(q));
}

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  searchMembers?: (query: string) => Promise<Member[]>;
  error?: string;
}

export function RichTextEditor({
  value,
  onChange,
  searchMembers = defaultSearchMembers,
  error,
}: RichTextEditorProps) {
  const t = useTranslations("CreateKudos");
  const editorRef = useRef<HTMLDivElement>(null);
  const [isEmpty, setIsEmpty] = useState(true);
  const [mentionAnchor, setMentionAnchor] = useState<DOMRect | null>(null);
  const [mentionResults, setMentionResults] = useState<Member[]>([]);
  const [, startTransition] = useTransition();
  // Link modal: snapshot of the caret/selection captured when the button is clicked.
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkInitialText, setLinkInitialText] = useState("");
  const linkRangeRef = useRef<Range | null>(null);
  // Which formats are active at the caret — drives the toolbar button highlight.
  const [activeFormats, setActiveFormats] = useState<Record<string, boolean>>({});

  /** Reflect the formatting at the caret onto the toolbar buttons. */
  const updateActiveFormats = useCallback(() => {
    const el = editorRef.current;
    const sel = window.getSelection();
    if (!el || !sel || sel.rangeCount === 0 || !el.contains(sel.anchorNode)) {
      setActiveFormats({});
      return;
    }
    const state = (cmd: string) => {
      try {
        return document.queryCommandState(cmd);
      } catch {
        return false;
      }
    };
    let block = "";
    try {
      block = (document.queryCommandValue("formatBlock") || "").toLowerCase();
    } catch {
      /* ignore */
    }
    // Caret inside an <a> → the link button is "active".
    let linkActive = false;
    for (let n: Node | null = sel.anchorNode; n && n !== el; n = n.parentNode) {
      if (n.nodeType === Node.ELEMENT_NODE && n.nodeName === "A") {
        linkActive = true;
        break;
      }
    }
    setActiveFormats({
      bold: state("bold"),
      italic: state("italic"),
      strikeThrough: state("strikeThrough"),
      insertOrderedList: state("insertOrderedList"),
      blockquote: block === "blockquote",
      link: linkActive,
    });
  }, []);

  // Update the highlight whenever the selection moves inside the editor.
  useEffect(() => {
    document.addEventListener("selectionchange", updateActiveFormats);
    return () => document.removeEventListener("selectionchange", updateActiveFormats);
  }, [updateActiveFormats]);

  // Sync isEmpty so placeholder shows/hides. Treat the editor as non-empty when
  // it holds structural content (list/quote/link/image/mention) even if the
  // visible text is empty — otherwise the placeholder covers a remaining list.
  const syncEmpty = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const hasText = (el.textContent ?? "").trim().length > 0;
    const hasStructure = el.querySelector("ol,ul,blockquote,a,img,[data-mention]") !== null;
    setIsEmpty(!hasText && !hasStructure);
  }, []);

  // Serialize innerHTML to form value
  const syncContent = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    onChange(el.innerHTML);
    syncEmpty();
  }, [onChange, syncEmpty]);

  // Keep editor in sync when external value clears (reset)
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (value === "" && el.innerHTML !== "") {
      el.innerHTML = "";
      setIsEmpty(true);
    }
  }, [value]);

  /**
   * Ensure the caret/selection lives inside the editor before running a command.
   * Without this, list/quote/link commands run with no valid target and no-op.
   * Only focuses (which can move the caret) when the selection is NOT already
   * inside the editor — preserving the user's existing selection otherwise.
   */
  function ensureEditorSelection(): Selection | null {
    const el = editorRef.current;
    const sel = window.getSelection();
    if (!el || !sel) return null;
    if (sel.rangeCount === 0 || !el.contains(sel.anchorNode)) {
      el.focus();
      const range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false); // caret at end
      sel.removeAllRanges();
      sel.addRange(range);
    }
    return sel;
  }

  function execFormat(command: string, arg?: string) {
    ensureEditorSelection();
    document.execCommand(command, false, arg);
    syncContent();
    updateActiveFormats();
  }

  /** Open the in-app link modal, snapshotting the current selection. */
  function handleLink() {
    const sel = ensureEditorSelection();
    const range = sel && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
    linkRangeRef.current = range;
    setLinkInitialText(range && !range.collapsed ? range.toString() : "");
    setLinkOpen(true);
  }

  /** Insert the anchor returned by the modal at the saved selection. */
  function insertLink({ url, text }: LinkInsertValue) {
    setLinkOpen(false);
    const el = editorRef.current;
    if (!el) return;

    const a = document.createElement("a");
    a.href = url;
    a.textContent = text;
    a.target = "_blank";
    a.rel = "noopener noreferrer";

    const range = linkRangeRef.current;
    const sel = window.getSelection();
    if (range) {
      el.focus();
      range.deleteContents(); // replaces any selected text
      range.insertNode(a);
      // Caret after the inserted link.
      range.setStartAfter(a);
      range.collapse(true);
      sel?.removeAllRanges();
      sel?.addRange(range);
    } else {
      el.appendChild(a);
    }
    linkRangeRef.current = null;
    syncContent();
  }

  function handleInput() {
    syncContent();
    checkForMention();
  }

  function checkForMention() {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const node = range.startContainer;
    if (node.nodeType !== Node.TEXT_NODE) return;

    const text = node.textContent ?? "";
    const offset = range.startOffset;
    const before = text.slice(0, offset);
    const atIdx = before.lastIndexOf("@");
    if (atIdx === -1) {
      setMentionAnchor(null);
      return;
    }
    const fragment = before.slice(atIdx + 1);
    // Only trigger if no space after @
    if (/\s/.test(fragment)) {
      setMentionAnchor(null);
      return;
    }

    const rect = range.getBoundingClientRect();
    setMentionAnchor(rect);

    startTransition(() => {
      searchMembers(fragment).then((res) => setMentionResults(res));
    });
  }

  function insertMention(member: Member) {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const node = range.startContainer;
    if (node.nodeType !== Node.TEXT_NODE) return;

    const text = node.textContent ?? "";
    const offset = range.startOffset;
    const before = text.slice(0, offset);
    const atIdx = before.lastIndexOf("@");
    if (atIdx === -1) return;

    // Replace from "@" to caret with the mention span
    // Mention is styled via CSS ([data-mention] in globals.css), NOT an inline
    // style — inline styles are stripped by the sanitizer on save/render.
    const span = document.createElement("span");
    span.setAttribute("data-mention", "");
    span.setAttribute("data-member-id", member.id);
    span.textContent = `@${member.name}`;

    const textNode = node as Text;
    const afterRange = document.createRange();
    afterRange.setStart(textNode, atIdx);
    afterRange.setEnd(textNode, offset);
    afterRange.deleteContents();
    afterRange.insertNode(span);

    // Move caret after span
    const afterNode = document.createTextNode(" ");
    span.after(afterNode);
    const newRange = document.createRange();
    newRange.setStartAfter(afterNode);
    newRange.collapse(true);
    sel.removeAllRanges();
    sel.addRange(newRange);

    setMentionAnchor(null);
    syncContent();
  }

  /** Find the blockquote ancestor of a node within the editor (else null). */
  function blockquoteAncestor(node: Node | null): HTMLElement | null {
    let n: Node | null = node;
    while (n && n !== editorRef.current) {
      if (n.nodeType === Node.ELEMENT_NODE && n.nodeName === "BLOCKQUOTE") {
        return n as HTMLElement;
      }
      n = n.parentNode;
    }
    return null;
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      setMentionAnchor(null);
      return;
    }
    // Enter inside a blockquote should EXIT the quote into a normal paragraph,
    // not extend/duplicate the blockquote.
    if (e.key === "Enter" && !e.shiftKey) {
      const sel = window.getSelection();
      const bq = sel && sel.rangeCount ? blockquoteAncestor(sel.anchorNode) : null;
      if (bq) {
        e.preventDefault();
        const p = document.createElement("p");
        p.appendChild(document.createElement("br"));
        bq.after(p);
        const range = document.createRange();
        range.setStart(p, 0);
        range.collapse(true);
        sel!.removeAllRanges();
        sel!.addRange(range);
        syncContent();
      }
    }
  }

  // Toolbar icons are the exact design SVGs (public/create-kudos/*, fill #00101A);
  // the link icon reuses the kudos copy-link asset (white → recolored via CSS).
  const toolbarButtons = [
    { label: t("boldLabel"), iconSrc: "/create-kudos/bold.svg", formatKey: "bold", action: () => execFormat("bold") },
    { label: t("italicLabel"), iconSrc: "/create-kudos/italic.svg", formatKey: "italic", action: () => execFormat("italic") },
    { label: t("strikeLabel"), iconSrc: "/create-kudos/strike-through.svg", formatKey: "strikeThrough", action: () => execFormat("strikeThrough") },
    { label: t("numberedListLabel"), iconSrc: "/create-kudos/ordered-list.svg", formatKey: "insertOrderedList", action: () => execFormat("insertOrderedList") },
    { label: t("linkLabel"), iconSrc: "/kudos/icon-copy-link.svg", formatKey: "link", action: handleLink },
    { label: t("quoteLabel"), iconSrc: "/create-kudos/quote.svg", formatKey: "blockquote", action: () => execFormat("formatBlock", "<blockquote>") },
  ];

  return (
    <div className="create-kudos-dialog__field-group">
      <div className="create-kudos-dialog__editor-box">
      {/* Toolbar row */}
      <div className="create-kudos-dialog__toolbar" role="toolbar" aria-label="Định dạng văn bản">
        <div className="create-kudos-dialog__toolbar-left">
          {toolbarButtons.map((btn) => (
            <button
              key={btn.label}
              type="button"
              className={cn(
                "create-kudos-dialog__toolbar-btn",
                btn.formatKey &&
                  activeFormats[btn.formatKey] &&
                  "create-kudos-dialog__toolbar-btn--active",
              )}
              aria-pressed={btn.formatKey ? !!activeFormats[btn.formatKey] : undefined}
              aria-label={btn.label}
              onMouseDown={(e) => {
                // Left button only — right/middle click must not trigger the action
                // (e.g. right-clicking the link button shouldn't open the modal).
                if (e.button !== 0) return;
                e.preventDefault();
                btn.action();
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={btn.iconSrc}
                alt=""
                className="create-kudos-dialog__toolbar-icon"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
        <div className="create-kudos-dialog__community-link-wrap">
          <a
            href="#"
            className="create-kudos-dialog__community-link"
            onClick={(e) => e.preventDefault()}
            tabIndex={0}
          >
            {t("communityStandards")}
          </a>
        </div>
      </div>

      {/* Editor surface */}
      <div className="create-kudos-dialog__editor-wrap">
        {isEmpty && (
          <span className="create-kudos-dialog__editor-placeholder" aria-hidden="true">
            {t("contentPlaceholder")}
          </span>
        )}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          className="create-kudos-dialog__editor"
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          role="textbox"
          aria-multiline="true"
          aria-label={t("contentPlaceholder")}
          aria-invalid={!!error}
        />
      </div>
      </div>

      <span className="create-kudos-dialog__hint create-kudos-dialog__hint--center">
        {t("mentionHint")}
      </span>

      {error && (
        <span className="create-kudos-dialog__error" role="alert">
          {t(error as Parameters<typeof t>[0])}
        </span>
      )}

      {mentionAnchor && (
        <MentionPopover
          members={mentionResults}
          anchorRect={mentionAnchor}
          onSelect={insertMention}
          onClose={() => setMentionAnchor(null)}
        />
      )}

      <LinkInsertModal
        open={linkOpen}
        initialText={linkInitialText}
        onInsert={insertLink}
        onClose={() => setLinkOpen(false)}
      />
    </div>
  );
}

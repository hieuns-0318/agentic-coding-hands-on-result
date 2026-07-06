/**
 * Single source of truth for sanitizing Kudos rich-text content.
 *
 * Used on BOTH write (createKudosAction, before insert) and render
 * (kudos-card.tsx, before dangerouslySetInnerHTML) so the allowlist can never
 * drift between the two. `style` is intentionally NOT allowed — mention/quote
 * styling is applied via CSS (the `[data-mention]` selector), so no inline
 * styles are needed and the CSS-injection surface stays closed. Attributes
 * outside ALLOWED_ATTR (incl. on* handlers) are dropped by the allowlist;
 * `allowedSchemes` excludes `javascript:` from href.
 *
 * Uses sanitize-html (pure JS, htmlparser2-based — no DOM/jsdom) rather than
 * DOMPurify+jsdom: jsdom's html-encoding-sniffer dependency pulls in a
 * pure-ESM package that Vercel's Node runtime can't require(), crashing every
 * Kudos server action that shares a module with the sanitizer (fix 260706).
 */

import sanitizeHtml from "sanitize-html";

export const KUDOS_ALLOWED_TAGS = [
  // `strike` is what document.execCommand("strikeThrough") emits in Chrome —
  // keep it alongside the semantic s/del so strikethrough survives sanitization.
  "b", "strong", "i", "em", "s", "del", "strike",
  "ol", "li", "a", "blockquote", "p", "br", "span",
];

export const KUDOS_ALLOWED_ATTR = [
  "href", "target", "rel", "data-mention", "data-member-id",
];

/** Sanitize editor HTML to the Kudos allowlist (safe to store and to render). */
export function sanitizeKudosContent(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: KUDOS_ALLOWED_TAGS,
    allowedAttributes: { "*": KUDOS_ALLOWED_ATTR },
    allowedSchemes: ["http", "https", "mailto"],
  });
}

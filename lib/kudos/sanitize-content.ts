/**
 * Single source of truth for sanitizing Kudos rich-text content.
 *
 * Used on BOTH write (createKudosAction, before insert) and render
 * (kudos-card.tsx, before dangerouslySetInnerHTML) so the allowlist can never
 * drift between the two. `style` is intentionally NOT allowed — mention/quote
 * styling is applied via CSS (the `[data-mention]` selector), so no inline
 * styles are needed and the CSS-injection surface stays closed. DOMPurify's
 * default URI policy already strips `javascript:` hrefs and on* handlers.
 */

import DOMPurify from "isomorphic-dompurify";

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
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: KUDOS_ALLOWED_TAGS,
    ALLOWED_ATTR: KUDOS_ALLOWED_ATTR,
  });
}

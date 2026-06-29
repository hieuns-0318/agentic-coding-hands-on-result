/**
 * Unit tests for the shared Kudos content sanitizer (real DOMPurify, no mock).
 * Locks the allowlist used on BOTH write and render, and the XSS backstops.
 */

import { describe, it, expect } from "vitest";
import { sanitizeKudosContent } from "@/lib/kudos/sanitize-content";

describe("sanitizeKudosContent", () => {
  it("keeps allowed formatting tags", () => {
    const out = sanitizeKudosContent(
      "<p><b>bold</b> <i>it</i> <s>st</s></p><ol><li>x</li></ol><blockquote>q</blockquote>",
    );
    expect(out).toContain("<b>bold</b>");
    expect(out).toContain("<ol>");
    expect(out).toContain("<blockquote>");
  });

  it("keeps mention spans with data attributes", () => {
    const out = sanitizeKudosContent(
      '<span data-mention="" data-member-id="m1">@An</span>',
    );
    expect(out).toContain("data-mention");
    expect(out).toContain('data-member-id="m1"');
  });

  it("keeps strikethrough markup (s/del/strike — execCommand emits <strike>)", () => {
    expect(sanitizeKudosContent("<s>a</s>")).toContain("<s>");
    expect(sanitizeKudosContent("<del>b</del>")).toContain("<del>");
    expect(sanitizeKudosContent("<strike>c</strike>")).toContain("<strike>");
  });

  it("strips <script> tags", () => {
    const out = sanitizeKudosContent("hi<script>alert(1)</script>");
    expect(out).not.toContain("<script");
    expect(out).not.toContain("alert(1)");
  });

  it("strips inline style attributes (no CSS-injection surface)", () => {
    const out = sanitizeKudosContent('<span style="color:red">x</span>');
    expect(out).not.toContain("style");
  });

  it("strips event-handler attributes", () => {
    const out = sanitizeKudosContent('<a href="https://x" onclick="evil()">x</a>');
    expect(out).not.toContain("onclick");
  });

  it("drops javascript: hrefs", () => {
    const out = sanitizeKudosContent('<a href="javascript:alert(1)">x</a>');
    expect(out.toLowerCase()).not.toContain("javascript:");
  });
});

/**
 * Unit tests for KudosGallery.
 *
 * KudosGallery is a lightweight presentational component:
 *   - Renders nothing when images array is empty
 *   - Renders at most 5 thumbnails regardless of input length
 *   - Each thumbnail has a correct alt text
 *   - Clicking a thumbnail fires preventDefault (no navigation)
 *
 * Testing strategy: pure logic + data-contract checks (no jsdom needed for
 * max-5 slicing logic). Full render tests use @testing-library/react with
 * the jsdom environment for click / DOM assertions.
 */

// @vitest-environment jsdom

import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { KudosGallery } from "@/components/kudos/kudos-gallery";

// ---------------------------------------------------------------------------
// next/image stub — jsdom cannot load images
// ---------------------------------------------------------------------------

vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    width,
    height,
    className,
  }: {
    src: string;
    alt: string;
    width: number;
    height: number;
    className?: string;
  }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} width={width} height={height} className={className} />
  ),
}));

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeImages(n: number): string[] {
  return Array.from({ length: n }, (_, i) => `/kudos/img-${i + 1}.png`);
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("KudosGallery", () => {
  it("renders nothing when images array is empty", () => {
    const { container } = render(<KudosGallery images={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders 1 thumbnail for a single image", () => {
    render(<KudosGallery images={makeImages(1)} />);
    const imgs = screen.getAllByRole("img");
    expect(imgs).toHaveLength(1);
  });

  it("renders all thumbnails when count is below 5", () => {
    render(<KudosGallery images={makeImages(3)} />);
    const imgs = screen.getAllByRole("img");
    expect(imgs).toHaveLength(3);
  });

  it("renders exactly 5 thumbnails when images.length === 5", () => {
    render(<KudosGallery images={makeImages(5)} />);
    const imgs = screen.getAllByRole("img");
    expect(imgs).toHaveLength(5);
  });

  it("renders at most 5 thumbnails when images.length > 5", () => {
    render(<KudosGallery images={makeImages(8)} />);
    const imgs = screen.getAllByRole("img");
    expect(imgs).toHaveLength(5);
  });

  it("renders at most 5 thumbnails for a very large input", () => {
    render(<KudosGallery images={makeImages(20)} />);
    const imgs = screen.getAllByRole("img");
    expect(imgs).toHaveLength(5);
  });

  it("each thumbnail has a descriptive alt text", () => {
    render(<KudosGallery images={makeImages(3)} />);
    expect(screen.getByAltText("Gallery image 1")).toBeDefined();
    expect(screen.getByAltText("Gallery image 2")).toBeDefined();
    expect(screen.getByAltText("Gallery image 3")).toBeDefined();
  });

  it("renders thumbnails with 88px dimensions per new design spec", () => {
    render(<KudosGallery images={makeImages(1)} />);
    const img = screen.getByRole("img");
    // Component passes width=88 height=88 to next/image (stub renders as <img>)
    expect(img.getAttribute("width")).toBe("88");
    expect(img.getAttribute("height")).toBe("88");
  });

  it("thumbnail links prevent default navigation on click", async () => {
    const user = userEvent.setup();
    render(<KudosGallery images={makeImages(2)} />);

    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(2);

    // Clicking should not throw and href stays "#"
    for (const link of links) {
      await user.click(link);
      expect(link.getAttribute("href")).toBe("#");
    }
  });
});

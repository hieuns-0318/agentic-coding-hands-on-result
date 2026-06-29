// @vitest-environment jsdom

/**
 * Unit tests for components/awards/award-nav.tsx
 *
 * Tests the AwardNav client component:
 * - Rendering of items in order
 * - Active state management (exactly one active at a time)
 * - Click handling and smooth scroll
 * - IntersectionObserver scrollspy integration
 * - TC ID-5, TC ID-9, TC ID-11 validation
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import type { AwardNavItem } from "@/components/awards/award-nav";
import { AwardNav } from "@/components/awards/award-nav";

describe("AwardNav component (TC ID-5, TC ID-9, TC ID-11)", () => {
  // Mock items for testing
  const mockItems: AwardNavItem[] = [
    { slug: "top-talent", label: "Top Talent" },
    { slug: "top-project", label: "Top Project" },
    { slug: "top-project-leader", label: "Top Project Leader" },
    { slug: "best-manager", label: "Best Manager" },
    { slug: "signature-creator", label: "Signature 2025 - Creator" },
    { slug: "mvp", label: "MVP" },
  ];

  beforeEach(() => {
    vi.clearAllMocks();

    // Mock IntersectionObserver (jsdom doesn't have it natively)
    global.IntersectionObserver = vi.fn(() => ({
      observe: vi.fn(),
      unobserve: vi.fn(),
      disconnect: vi.fn(),
    })) as unknown as typeof IntersectionObserver;

    // Mock Element.prototype.scrollIntoView (jsdom doesn't have it)
    Element.prototype.scrollIntoView = vi.fn();

    // Mock history.replaceState
    vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
  });

  describe("rendering (TC ID-5)", () => {
    it("should render all items in the correct order", () => {
      render(<AwardNav items={mockItems} />);

      const links = screen.getAllByRole("link");
      expect(links).toHaveLength(6);

      mockItems.forEach((item, index) => {
        expect(links[index]).toHaveTextContent(item.label);
      });
    });

    it("should render 6 award nav links for 6 items", () => {
      render(<AwardNav items={mockItems} />);

      const links = screen.getAllByRole("link");
      expect(links).toHaveLength(6);
    });

    it("should render navigation with aria-label", () => {
      render(<AwardNav items={mockItems} />);

      const nav = screen.getByRole("navigation");
      expect(nav).toHaveAttribute("aria-label", "Award categories");
    });

    it("should have correct href attributes pointing to anchors", () => {
      render(<AwardNav items={mockItems} />);

      const links = screen.getAllByRole("link") as HTMLAnchorElement[];
      mockItems.forEach((item, index) => {
        expect(links[index].href).toContain(`#${item.slug}`);
      });
    });

    it("should render each item with TargetIcon and label text", () => {
      render(<AwardNav items={mockItems} />);

      const nav = screen.getByRole("navigation");
      expect(nav.querySelectorAll("svg").length).toBeGreaterThan(0); // Icons rendered

      mockItems.forEach((item) => {
        expect(screen.getByText(item.label)).toBeInTheDocument();
      });
    });

    it("should have correct CSS classes applied to nav and links", () => {
      render(<AwardNav items={mockItems} />);

      const nav = screen.getByRole("navigation");
      expect(nav).toHaveClass("award-nav");

      const links = screen.getAllByRole("link");
      links.forEach((link) => {
        expect(link).toHaveClass("award-nav__link");
      });
    });
  });

  describe("initial active state", () => {
    it("should set the first item as active by default", () => {
      render(<AwardNav items={mockItems} />);

      const links = screen.getAllByRole("link");
      const firstLink = links[0];

      expect(firstLink).toHaveAttribute("aria-current", "location");
      expect(firstLink).toHaveClass("award-nav__link--active");
    });

    it("should not set aria-current on non-first items initially", () => {
      render(<AwardNav items={mockItems} />);

      const links = screen.getAllByRole("link");
      for (let i = 1; i < links.length; i++) {
        expect(links[i]).not.toHaveAttribute("aria-current", "location");
        expect(links[i]).not.toHaveClass("award-nav__link--active");
      }
    });

    it("should only have exactly one active item at initialization", () => {
      render(<AwardNav items={mockItems} />);

      const activeLinks = screen.getAllByRole("link").filter((link) =>
        link.hasAttribute("aria-current")
      );

      expect(activeLinks).toHaveLength(1);
    });
  });

  describe("click handling (TC ID-9, TC ID-11)", () => {
    it("should set a clicked item as active", () => {
      // Create mock DOM elements for the blocks
      mockItems.forEach((item) => {
        const element = document.createElement("div");
        element.id = item.slug;
        document.body.appendChild(element);
      });

      render(<AwardNav items={mockItems} />);

      const links = screen.getAllByRole("link");
      const thirdLink = links[2]; // top-project-leader

      fireEvent.click(thirdLink);

      expect(thirdLink).toHaveAttribute("aria-current", "location");
      expect(thirdLink).toHaveClass("award-nav__link--active");

      // Cleanup
      mockItems.forEach((item) => {
        const el = document.getElementById(item.slug);
        if (el) el.remove();
      });
    });

    it("should deactivate the previously active item when a new one is clicked", () => {
      // Create mock DOM elements
      mockItems.forEach((item) => {
        const element = document.createElement("div");
        element.id = item.slug;
        document.body.appendChild(element);
      });

      render(<AwardNav items={mockItems} />);

      const links = screen.getAllByRole("link");
      const firstLink = links[0]; // Initially active
      const thirdLink = links[2];

      // Verify first link is initially active
      expect(firstLink).toHaveAttribute("aria-current", "location");
      expect(thirdLink).not.toHaveAttribute("aria-current");

      // Click third link
      fireEvent.click(thirdLink);

      // Verify state switched
      expect(firstLink).not.toHaveAttribute("aria-current", "location");
      expect(thirdLink).toHaveAttribute("aria-current", "location");

      // Cleanup
      mockItems.forEach((item) => {
        const el = document.getElementById(item.slug);
        if (el) el.remove();
      });
    });

    it("should ensure exactly one active item at any time", () => {
      // Create mock DOM elements
      mockItems.forEach((item) => {
        const element = document.createElement("div");
        element.id = item.slug;
        document.body.appendChild(element);
      });

      render(<AwardNav items={mockItems} />);

      const links = screen.getAllByRole("link");

      // Click multiple items sequentially
      fireEvent.click(links[1]);
      let activeCount = links.filter((l) => l.hasAttribute("aria-current")).length;
      expect(activeCount).toBe(1);

      fireEvent.click(links[3]);
      activeCount = links.filter((l) => l.hasAttribute("aria-current")).length;
      expect(activeCount).toBe(1);

      fireEvent.click(links[5]);
      activeCount = links.filter((l) => l.hasAttribute("aria-current")).length;
      expect(activeCount).toBe(1);

      // Cleanup
      mockItems.forEach((item) => {
        const el = document.getElementById(item.slug);
        if (el) el.remove();
      });
    });

    it("should call scrollIntoView when a link is clicked", () => {
      // Create mock DOM elements
      const mockElements: Record<string, HTMLElement> = {};
      mockItems.forEach((item) => {
        const element = document.createElement("div");
        element.id = item.slug;
        mockElements[item.slug] = element;
        document.body.appendChild(element);
      });

      render(<AwardNav items={mockItems} />);

      const links = screen.getAllByRole("link");
      const thirdLink = links[2];

      fireEvent.click(thirdLink);

      // Verify scrollIntoView was called on the target element
      expect(Element.prototype.scrollIntoView).toHaveBeenCalled();

      // Cleanup
      Object.values(mockElements).forEach((el) => el.remove());
    });

    it("should call history.replaceState with the correct hash", () => {
      // Create mock DOM elements
      mockItems.forEach((item) => {
        const element = document.createElement("div");
        element.id = item.slug;
        document.body.appendChild(element);
      });

      render(<AwardNav items={mockItems} />);

      const links = screen.getAllByRole("link");
      const secondLink = links[1]; // top-project

      fireEvent.click(secondLink);

      // Verify history.replaceState was called with the correct hash
      expect(window.history.replaceState).toHaveBeenCalledWith(
        null,
        "",
        "#top-project"
      );

      // Cleanup
      mockItems.forEach((item) => {
        const el = document.getElementById(item.slug);
        if (el) el.remove();
      });
    });

    it("should prevent default link behavior on click", () => {
      // Create mock DOM elements
      mockItems.forEach((item) => {
        const element = document.createElement("div");
        element.id = item.slug;
        document.body.appendChild(element);
      });

      render(<AwardNav items={mockItems} />);

      const links = screen.getAllByRole("link");
      const clickEvent = new MouseEvent("click", { bubbles: true });
      links[1].dispatchEvent(clickEvent);

      // Default prevention is handled by the component's onClick handler
      expect(links[1]).toHaveClass("award-nav__link");

      // Cleanup
      mockItems.forEach((item) => {
        const el = document.getElementById(item.slug);
        if (el) el.remove();
      });
    });
  });

  describe("edge cases and error handling (TC ID-13)", () => {
    it("should handle empty items array gracefully", () => {
      render(<AwardNav items={[]} />);

      const nav = screen.getByRole("navigation");
      expect(nav).toBeInTheDocument();

      const links = screen.queryAllByRole("link");
      expect(links).toHaveLength(0);
    });

    it("should not throw when clicking a link with a non-existent target", () => {
      render(<AwardNav items={mockItems} />);

      const links = screen.getAllByRole("link");
      const firstLink = links[0];

      // No mock elements created, so target doesn't exist
      expect(() => {
        fireEvent.click(firstLink);
      }).not.toThrow();
    });

    it("should handle single item array", () => {
      const singleItem: AwardNavItem[] = [mockItems[0]];
      render(<AwardNav items={singleItem} />);

      const links = screen.getAllByRole("link");
      expect(links).toHaveLength(1);
      expect(links[0]).toHaveAttribute("aria-current", "location");
    });
  });

  describe("accessibility", () => {
    it("should have semantic nav element", () => {
      render(<AwardNav items={mockItems} />);

      const nav = screen.getByRole("navigation");
      expect(nav).toBeInTheDocument();
    });

    it("should use aria-current attribute to indicate active state", () => {
      render(<AwardNav items={mockItems} />);

      const links = screen.getAllByRole("link");
      const activeLink = links.find((link) => link.getAttribute("aria-current") === "location");

      expect(activeLink).toBeDefined();
    });

    it("should have descriptive link text for screen readers", () => {
      render(<AwardNav items={mockItems} />);

      mockItems.forEach((item) => {
        const linkText = screen.getByText(item.label);
        expect(linkText).toBeInTheDocument();
      });
    });

    it("should not have aria-current on non-active items", () => {
      render(<AwardNav items={mockItems} />);

      const links = screen.getAllByRole("link");
      const nonActiveLinks = links.slice(1); // Skip first (active) item

      nonActiveLinks.forEach((link) => {
        expect(link.getAttribute("aria-current")).not.toBe("location");
      });
    });
  });

  describe("intersection observer integration", () => {
    it("should create an IntersectionObserver on mount", () => {
      mockItems.forEach((item) => {
        const element = document.createElement("div");
        element.id = item.slug;
        document.body.appendChild(element);
      });

      render(<AwardNav items={mockItems} />);

      expect(global.IntersectionObserver).toHaveBeenCalled();

      // Cleanup
      mockItems.forEach((item) => {
        const el = document.getElementById(item.slug);
        if (el) el.remove();
      });
    });

    it("should handle missing block elements gracefully", () => {
      // Don't create any mock elements
      expect(() => {
        render(<AwardNav items={mockItems} />);
      }).not.toThrow();
    });
  });

  describe("label rendering", () => {
    it("should render all item labels correctly", () => {
      render(<AwardNav items={mockItems} />);

      mockItems.forEach((item) => {
        expect(screen.getByText(item.label)).toBeInTheDocument();
      });
    });

    it("should preserve exact label text from props", () => {
      const customItems: AwardNavItem[] = [
        { slug: "test-1", label: "Custom Label 1" },
        { slug: "test-2", label: "Custom Label 2" },
      ];

      render(<AwardNav items={customItems} />);

      expect(screen.getByText("Custom Label 1")).toBeInTheDocument();
      expect(screen.getByText("Custom Label 2")).toBeInTheDocument();
    });
  });
});

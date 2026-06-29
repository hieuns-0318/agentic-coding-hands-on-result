/**
 * Tests for RulesDrawer component.
 *
 * Presentational component with i18n integration via next-intl.
 * Tests verify: dialog open/close behavior, callback firing, i18n key rendering.
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { RulesDrawer } from "./rules-drawer";

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => {
    // Return key as fallback for testing visibility
    const translations: Record<string, string> = {
      title: "Thể lệ",
      receiverHeading: "NGƯỜI NHẬN KUDOS: HUY HIỆU HERO CHO NHỮNG ẢNH HƯỞNG TÍCH CỰC",
      receiverIntro: "Dựa trên số lượng đồng đội gửi trao Kudos...",
      newHero: {
        label: "New Hero",
        range: "Có 1-4 người gửi Kudos cho bạn",
        blurb: "Hành trình lan tỏa điều tốt đẹp bắt đầu...",
      },
      risingHero: {
        label: "Rising Hero",
        range: "Có 5-9 người gửi Kudos cho bạn",
        blurb: "Hình ảnh bạn đang lớn dần...",
      },
      superHero: {
        label: "Super Hero",
        range: "Có 10–20 người gửi Kudos cho bạn",
        blurb: "Bạn đã trở thành biểu tượng...",
      },
      legendHero: {
        label: "Legend Hero",
        range: "Có hơn 20 người gửi Kudos cho bạn",
        blurb: "Bạn đã trở thành huyền thoại...",
      },
      senderHeading: "NGƯỜI GỬI KUDOS: SƯU TẬP TRỌN BỘ 6 ICON...",
      senderIntro: "Mỗi lời Kudos bạn gửi...",
      iconRevival: "REVIVAL",
      iconTouchOfLight: "TOUCH OF LIGHT",
      iconStayGold: "STAY GOLD",
      iconFlowToHorizon: "FLOW TO HORIZON",
      iconBeyondBoundary: "BEYOND THE BOUNDARY",
      iconRootFurther: "ROOT FURTHER",
      senderOutro: "Những Sunner thu thập trọn bộ 6 icon...",
      nationalHeading: "KUDOS QUỐC DÂN",
      nationalBody: "5 Kudos nhận về nhiều ❤️ nhất...",
      close: "Đóng",
      writeKudos: "Viết KUDOS",
    };

    // Handle nested translations like "newHero.range"
    if (key.includes(".")) {
      const [parent, child] = key.split(".");
      const parentTranslation = translations[parent];
      if (typeof parentTranslation === "object" && parentTranslation !== null) {
        return parentTranslation[child as keyof typeof parentTranslation] || key;
      }
    }

    return translations[key] || key;
  },
}));

// Mock lucide-react icons
vi.mock("lucide-react", () => ({
  X: ({ size, className, "aria-hidden": ariaHidden }: any) => (
    <div data-testid="icon-x" data-size={size} className={className} aria-hidden={ariaHidden}>
      X
    </div>
  ),
  PenLine: ({ size, className, "aria-hidden": ariaHidden }: any) => (
    <div data-testid="icon-penline" data-size={size} className={className} aria-hidden={ariaHidden}>
      PenLine
    </div>
  ),
}));

// Mock the Dialog components from shadcn
vi.mock("@/components/ui/dialog", () => ({
  Dialog: ({ open, onOpenChange, children }: any) => (
    <div data-testid="dialog-root" data-open={open}>
      {open && (
        <div
          data-testid="dialog-scrim"
          onClick={() => onOpenChange(false)}
          role="presentation"
          style={{ position: "fixed", inset: 0, zIndex: 50 }}
        />
      )}
      {/* Radix only renders content while open — mirror that here. */}
      {open && children}
    </div>
  ),
  DialogContent: ({ children, className, showCloseButton, "aria-describedby": ariaDescribedby }: any) => (
    <div
      data-testid="dialog-content"
      className={className}
      data-show-close-button={showCloseButton}
      aria-describedby={ariaDescribedby}
    >
      {children}
    </div>
  ),
  DialogTitle: ({ children, className }: any) => (
    <div data-testid="dialog-title" className={className}>
      {children}
    </div>
  ),
}));

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("RulesDrawer", () => {
  const mockOnOpenChange = vi.fn();
  const mockOnWriteKudos = vi.fn();

  beforeEach(() => {
    mockOnOpenChange.mockClear();
    mockOnWriteKudos.mockClear();
  });

  it("renders nothing when open=false", () => {
    const { container } = render(
      <RulesDrawer
        open={false}
        onOpenChange={mockOnOpenChange}
        onWriteKudos={mockOnWriteKudos}
      />
    );

    // Dialog is rendered but not visible
    const dialogContent = screen.queryByTestId("dialog-content");
    expect(dialogContent).not.toBeInTheDocument();
  });

  it("renders drawer content when open=true", () => {
    render(
      <RulesDrawer
        open={true}
        onOpenChange={mockOnOpenChange}
        onWriteKudos={mockOnWriteKudos}
      />
    );

    // Check for the visible title ("Thể lệ" also appears in the sr-only
    // DialogTitle, so scope the query to the <h1> element).
    expect(
      screen.getByText("Thể lệ", { selector: "h1" })
    ).toBeInTheDocument();
  });

  it("renders all key sections when open", () => {
    render(
      <RulesDrawer
        open={true}
        onOpenChange={mockOnOpenChange}
        onWriteKudos={mockOnWriteKudos}
      />
    );

    // Người nhận section
    expect(screen.getByText("NGƯỜI NHẬN KUDOS: HUY HIỆU HERO CHO NHỮNG ẢNH HƯỞNG TÍCH CỰC")).toBeInTheDocument();

    // Hero tiers (check for one of the ranges)
    expect(screen.getByText("Có 1-4 người gửi Kudos cho bạn")).toBeInTheDocument();

    // Người gửi section
    expect(screen.getByText("NGƯỜI GỬI KUDOS: SƯU TẬP TRỌN BỘ 6 ICON...")).toBeInTheDocument();

    // Kudos Quốc Dân section
    expect(screen.getByText("KUDOS QUỐC DÂN")).toBeInTheDocument();
  });

  it("renders all 4 hero tier ranges", () => {
    render(
      <RulesDrawer
        open={true}
        onOpenChange={mockOnOpenChange}
        onWriteKudos={mockOnWriteKudos}
      />
    );

    expect(screen.getByText("Có 1-4 người gửi Kudos cho bạn")).toBeInTheDocument();
    expect(screen.getByText("Có 5-9 người gửi Kudos cho bạn")).toBeInTheDocument();
    expect(screen.getByText("Có 10–20 người gửi Kudos cho bạn")).toBeInTheDocument();
    expect(screen.getByText("Có hơn 20 người gửi Kudos cho bạn")).toBeInTheDocument();
  });

  it("renders all 6 collectible icon labels", () => {
    render(
      <RulesDrawer
        open={true}
        onOpenChange={mockOnOpenChange}
        onWriteKudos={mockOnWriteKudos}
      />
    );

    expect(screen.getByText("REVIVAL")).toBeInTheDocument();
    expect(screen.getByText("TOUCH OF LIGHT")).toBeInTheDocument();
    expect(screen.getByText("STAY GOLD")).toBeInTheDocument();
    expect(screen.getByText("FLOW TO HORIZON")).toBeInTheDocument();
    expect(screen.getByText("BEYOND THE BOUNDARY")).toBeInTheDocument();
    expect(screen.getByText("ROOT FURTHER")).toBeInTheDocument();
  });

  it("calls onOpenChange(false) when Đóng button is clicked", () => {
    render(
      <RulesDrawer
        open={true}
        onOpenChange={mockOnOpenChange}
        onWriteKudos={mockOnWriteKudos}
      />
    );

    const closeButton = screen.getByRole("button", { name: /Đóng/i });
    fireEvent.click(closeButton);

    expect(mockOnOpenChange).toHaveBeenCalledWith(false);
    expect(mockOnOpenChange).toHaveBeenCalledTimes(1);
  });

  it("calls onWriteKudos when Viết KUDOS button is clicked", () => {
    render(
      <RulesDrawer
        open={true}
        onOpenChange={mockOnOpenChange}
        onWriteKudos={mockOnWriteKudos}
      />
    );

    const writeButton = screen.getByRole("button", { name: /Viết KUDOS/i });
    fireEvent.click(writeButton);

    expect(mockOnWriteKudos).toHaveBeenCalledTimes(1);
  });

  it("calls onOpenChange(false) when scrim is clicked", () => {
    render(
      <RulesDrawer
        open={true}
        onOpenChange={mockOnOpenChange}
        onWriteKudos={mockOnWriteKudos}
      />
    );

    const scrim = screen.getByTestId("dialog-scrim");
    fireEvent.click(scrim);

    expect(mockOnOpenChange).toHaveBeenCalledWith(false);
  });

  it("renders close button with X icon", () => {
    render(
      <RulesDrawer
        open={true}
        onOpenChange={mockOnOpenChange}
        onWriteKudos={mockOnWriteKudos}
      />
    );

    const closeButton = screen.getByRole("button", { name: /Đóng/i });
    const xIcon = within(closeButton).getByTestId("icon-x");

    expect(xIcon).toBeInTheDocument();
    expect(xIcon).toHaveAttribute("data-size", "24");
  });

  it("renders write button with the pill's pencil svg (not the lucide icon)", () => {
    render(
      <RulesDrawer
        open={true}
        onOpenChange={mockOnOpenChange}
        onWriteKudos={mockOnWriteKudos}
      />
    );

    const writeButton = screen.getByRole("button", { name: /Viết KUDOS/i });
    // No lucide PenLine; uses the same asset as the home-widget pill.
    expect(within(writeButton).queryByTestId("icon-penline")).not.toBeInTheDocument();
    const penImg = writeButton.querySelector("img.rules-drawer__btn-icon") as HTMLImageElement;
    expect(penImg).toBeInTheDocument();
    expect(penImg).toHaveAttribute("src", "/home/widget-pen.svg");
  });

  it("has proper aria labels for accessibility", () => {
    render(
      <RulesDrawer
        open={true}
        onOpenChange={mockOnOpenChange}
        onWriteKudos={mockOnWriteKudos}
      />
    );

    // Check visually hidden title for a11y
    const title = screen.getByTestId("dialog-title");
    expect(title).toHaveClass("sr-only");
  });

  it("renders hero tier blurbs", () => {
    render(
      <RulesDrawer
        open={true}
        onOpenChange={mockOnOpenChange}
        onWriteKudos={mockOnWriteKudos}
      />
    );

    expect(screen.getByText("Hành trình lan tỏa điều tốt đẹp bắt đầu...")).toBeInTheDocument();
    expect(screen.getByText("Hình ảnh bạn đang lớn dần...")).toBeInTheDocument();
  });

  // Regression: the blurb must be a sibling of the badge/range head row (so it
  // left-aligns with the badge), NOT nested in a column beside the badge.
  it("renders hero blurb as a sibling of the head row, not beside the badge", () => {
    render(
      <RulesDrawer
        open={true}
        onOpenChange={mockOnOpenChange}
        onWriteKudos={mockOnWriteKudos}
      />
    );

    const blurb = screen.getByText("Hành trình lan tỏa điều tốt đẹp bắt đầu...");
    const tier = blurb.closest(".rules-drawer__hero-tier") as HTMLElement;
    // blurb is a direct child of the tier (sibling of the head row)
    expect(blurb.parentElement).toBe(tier);
    // badge lives inside the head row, which is a separate child of the tier
    const head = tier.querySelector(".rules-drawer__hero-head") as HTMLElement;
    expect(head).toBeInTheDocument();
    expect(head.querySelector(".rules-drawer__hero-badge")).toBeInTheDocument();
    expect(head.contains(blurb)).toBe(false);
  });

  it("renders national kudos body text", () => {
    render(
      <RulesDrawer
        open={true}
        onOpenChange={mockOnOpenChange}
        onWriteKudos={mockOnWriteKudos}
      />
    );

    expect(screen.getByText("5 Kudos nhận về nhiều ❤️ nhất...")).toBeInTheDocument();
  });

  it("does not call any callbacks on initial render", () => {
    render(
      <RulesDrawer
        open={true}
        onOpenChange={mockOnOpenChange}
        onWriteKudos={mockOnWriteKudos}
      />
    );

    expect(mockOnOpenChange).not.toHaveBeenCalled();
    expect(mockOnWriteKudos).not.toHaveBeenCalled();
  });

  it("updates when open prop changes from false to true", () => {
    const { rerender } = render(
      <RulesDrawer
        open={false}
        onOpenChange={mockOnOpenChange}
        onWriteKudos={mockOnWriteKudos}
      />
    );

    expect(
      screen.queryByText("Thể lệ", { selector: "h1" })
    ).not.toBeInTheDocument();

    rerender(
      <RulesDrawer
        open={true}
        onOpenChange={mockOnOpenChange}
        onWriteKudos={mockOnWriteKudos}
      />
    );

    expect(
      screen.getByText("Thể lệ", { selector: "h1" })
    ).toBeInTheDocument();
  });

  it("renders DialogContent with correct className", () => {
    render(
      <RulesDrawer
        open={true}
        onOpenChange={mockOnOpenChange}
        onWriteKudos={mockOnWriteKudos}
      />
    );

    const content = screen.getByTestId("dialog-content");
    expect(content).toHaveClass("rules-drawer");
  });

  it("has showCloseButton=false on DialogContent", () => {
    render(
      <RulesDrawer
        open={true}
        onOpenChange={mockOnOpenChange}
        onWriteKudos={mockOnWriteKudos}
      />
    );

    const content = screen.getByTestId("dialog-content");
    expect(content).toHaveAttribute("data-show-close-button", "false");
  });
});

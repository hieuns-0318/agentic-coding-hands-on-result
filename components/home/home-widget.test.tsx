/**
 * Tests for HomeWidget component.
 *
 * Client component that manages state for RulesDrawer and CreateKudosDialog.
 * Tests verify: pill opens rules drawer, drawer chain to create dialog works.
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { HomeWidget } from "./home-widget";

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

// Mock next-intl
vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => {
    const translations: Record<string, string> = {
      title: "Thể lệ",
      openMenu: "Mở menu",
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
      collapseMenu: "Đóng menu",
    };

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
      {children}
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

// Mock the RulesDrawer component — stub with exposed state tracking
let rulesDrawerProps: any = {};
vi.mock("@/components/home/rules-drawer", () => ({
  RulesDrawer: (props: any) => {
    rulesDrawerProps = props;
    return (
      <div
        data-testid="rules-drawer"
        data-open={props.open}
        data-write-kudos-callback={typeof props.onWriteKudos === "function"}
      >
        {props.open && (
          <>
            <h2 data-testid="rules-drawer-title">Thể lệ</h2>
            <button
              data-testid="rules-drawer-write-button"
              onClick={props.onWriteKudos}
              type="button"
            >
              Viết KUDOS
            </button>
            <button
              data-testid="rules-drawer-close-button"
              onClick={() => props.onOpenChange(false)}
              type="button"
            >
              Đóng
            </button>
          </>
        )}
      </div>
    );
  },
}));

// Mock the CreateKudosDialog component
let createKudosDialogProps: any = {};
vi.mock("@/components/kudos/create-kudos-dialog", () => ({
  CreateKudosDialog: (props: any) => {
    createKudosDialogProps = props;
    return (
      <div
        data-testid="create-kudos-dialog"
        data-open={props.open}
      >
        {props.open && (
          <>
            <h2 data-testid="create-kudos-title">Gửi lời cám ơn và ghi nhận đến đồng đội</h2>
            <button
              data-testid="create-kudos-close-button"
              onClick={() => props.onOpenChange(false)}
              type="button"
            >
              Hủy
            </button>
          </>
        )}
      </div>
    );
  },
}));

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("HomeWidget — FAB Speed-Dial", () => {
  beforeEach(() => {
    rulesDrawerProps = {};
    createKudosDialogProps = {};
  });

  // ─────────────────────────────────────────────────────────────
  // 1. Initial render: pill visible, menu NOT present
  // ─────────────────────────────────────────────────────────────
  it("renders collapsed pill initially; menu NOT present", () => {
    render(<HomeWidget />);

    const pill = screen.getByRole("button", { name: "Mở menu" });
    expect(pill).toBeInTheDocument();
    expect(pill).toHaveClass("home-widget__pill");

    // Menu should NOT exist
    expect(screen.queryByRole("button", { name: "Viết KUDOS" })).not.toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: "Đóng menu" })).not.toBeInTheDocument();
  });

  it("pill button has correct aria-label, aria-haspopup=menu, and aria-expanded=false", () => {
    render(<HomeWidget />);

    const pill = screen.getByRole("button", { name: "Mở menu" });
    expect(pill).toHaveAttribute("aria-label", "Mở menu");
    expect(pill).toHaveAttribute("aria-haspopup", "menu");
    expect(pill).toHaveAttribute("aria-expanded", "false");
  });

  it("pill button is of type button", () => {
    render(<HomeWidget />);

    const pill = screen.getByRole("button", { name: "Mở menu" });
    expect(pill).toHaveAttribute("type", "button");
  });

  // ─────────────────────────────────────────────────────────────
  // 2. Click pill → menu expands with action buttons + close
  // ─────────────────────────────────────────────────────────────
  it("clicking pill expands menu with role=menu and action menuitems", () => {
    render(<HomeWidget />);

    const pill = screen.getByRole("button", { name: "Mở menu" });
    fireEvent.click(pill);

    // Menu should have role="menu" and aria-label
    const menu = screen.getByRole("menu", { name: "Mở menu" });
    expect(menu).toBeInTheDocument();
    expect(menu).toHaveClass("home-widget__menu");

    // "Thể lệ" menuitem should be visible
    const rulesMenuitem = screen.getByRole("menuitem", { name: "Thể lệ" });
    expect(rulesMenuitem).toBeInTheDocument();
    expect(rulesMenuitem).toHaveClass("home-widget__action-btn");

    // "Viết KUDOS" menuitem should be visible
    const createMenuitem = screen.getByRole("menuitem", { name: "Viết KUDOS" });
    expect(createMenuitem).toBeInTheDocument();
    expect(createMenuitem).toHaveClass("home-widget__action-btn");

    // Close menuitem should be visible
    const closeMenuitem = screen.getByRole("menuitem", { name: "Đóng menu" });
    expect(closeMenuitem).toBeInTheDocument();
    expect(closeMenuitem).toHaveClass("home-widget__close-btn");
  });

  // ─────────────────────────────────────────────────────────────
  // 3. Click "Thể lệ" menuitem → menu collapses + RulesDrawer opens
  // ─────────────────────────────────────────────────────────────
  it("clicking 'Thể lệ' menuitem collapses menu and opens RulesDrawer", () => {
    render(<HomeWidget />);

    // Expand menu
    const pill = screen.getByRole("button", { name: "Mở menu" });
    fireEvent.click(pill);

    // Click "Thể lệ" menuitem
    const rulesMenuitem = screen.getByRole("menuitem", { name: "Thể lệ" });
    fireEvent.click(rulesMenuitem);

    // RulesDrawer should be open
    expect(screen.getByTestId("rules-drawer-title")).toBeInTheDocument();
    const drawer = screen.getByTestId("rules-drawer");
    expect(drawer).toHaveAttribute("data-open", "true");
  });

  // ─────────────────────────────────────────────────────────────
  // 4. Click "Viết KUDOS" menuitem → menu collapses + CreateKudosDialog opens
  // ─────────────────────────────────────────────────────────────
  it("clicking 'Viết KUDOS' menuitem collapses menu and opens CreateKudosDialog", () => {
    render(<HomeWidget />);

    // Expand menu
    const pill = screen.getByRole("button", { name: "Mở menu" });
    fireEvent.click(pill);

    // Click "Viết KUDOS" menuitem
    const createMenuitem = screen.getByRole("menuitem", { name: "Viết KUDOS" });
    fireEvent.click(createMenuitem);

    // CreateKudosDialog should be open
    expect(screen.getByTestId("create-kudos-title")).toBeInTheDocument();
    const dialog = screen.getByTestId("create-kudos-dialog");
    expect(dialog).toHaveAttribute("data-open", "true");
  });

  // ─────────────────────────────────────────────────────────────
  // 5. Click close menuitem → menu collapses (no dialogs open)
  // ─────────────────────────────────────────────────────────────
  it("clicking close menuitem collapses menu back to pill", () => {
    render(<HomeWidget />);

    // Expand menu
    const pill = screen.getByRole("button", { name: "Mở menu" });
    fireEvent.click(pill);

    // Click close menuitem
    const closeMenuitem = screen.getByRole("menuitem", { name: "Đóng menu" });
    fireEvent.click(closeMenuitem);

    // Pill should be visible again
    const pillAfterCollapse = screen.getByRole("button", { name: "Mở menu" });
    expect(pillAfterCollapse).toHaveClass("home-widget__pill");

    // RulesDrawer should NOT be open
    expect(screen.queryByTestId("rules-drawer-title")).not.toBeInTheDocument();

    // CreateKudosDialog should NOT be open
    expect(screen.queryByTestId("create-kudos-title")).not.toBeInTheDocument();
  });

  // ─────────────────────────────────────────────────────────────
  // 6. Esc key while expanded → collapses to pill + focus returns to pill
  // ─────────────────────────────────────────────────────────────
  it("pressing Esc while menu is expanded collapses back to pill and returns focus", () => {
    render(<HomeWidget />);

    // Expand menu
    const pill = screen.getByRole("button", { name: "Mở menu" });
    fireEvent.click(pill);

    // Verify menu is expanded (close menuitem visible)
    expect(screen.getByRole("menuitem", { name: "Đóng menu" })).toBeInTheDocument();

    // Fire Esc key on document
    fireEvent.keyDown(document, { key: "Escape" });

    // Pill should be visible again
    const pillAfterEsc = screen.getByRole("button", { name: "Mở menu" });
    expect(pillAfterEsc).toHaveClass("home-widget__pill");

    // Menu should no longer exist
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    // Focus should return to the pill (via restoreFocusRef)
    expect(document.activeElement).toBe(pillAfterEsc);
  });

  // ─────────────────────────────────────────────────────────────
  // 7. Click-outside while expanded → collapses + focus returns to pill
  // ─────────────────────────────────────────────────────────────
  it("pointerdown outside widget while expanded collapses menu and returns focus", () => {
    render(<HomeWidget />);

    // Expand menu
    const pill = screen.getByRole("button", { name: "Mở menu" });
    fireEvent.click(pill);

    // Verify menu is expanded
    expect(screen.getByRole("menu")).toBeInTheDocument();

    // Fire pointerdown on document.body (outside widget)
    fireEvent.pointerDown(document.body);

    // Pill should be visible again
    const pillAfterClickOutside = screen.getByRole("button", { name: "Mở menu" });
    expect(pillAfterClickOutside).toHaveClass("home-widget__pill");

    // Menu should no longer exist
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    // Focus should return to the pill
    expect(document.activeElement).toBe(pillAfterClickOutside);
  });

  // ─────────────────────────────────────────────────────────────
  // 8. While dialog open, wrapper has home-widget--hidden + aria-hidden=true
  // ─────────────────────────────────────────────────────────────
  it("hides widget wrapper while RulesDrawer is open (home-widget--hidden + aria-hidden=true)", () => {
    render(<HomeWidget />);

    // Get widget wrapper
    const widget = screen.getByRole("button", { name: "Mở menu" }).closest(".home-widget") as HTMLElement;

    // Initially visible (no aria-hidden attribute set when dialog is closed)
    expect(widget).not.toHaveClass("home-widget--hidden");
    expect(widget).not.toHaveAttribute("aria-hidden");

    // Expand menu and click "Thể lệ" to open drawer
    const pill = screen.getByRole("button", { name: "Mở menu" });
    fireEvent.click(pill);

    const rulesMenuitem = screen.getByRole("menuitem", { name: "Thể lệ" });
    fireEvent.click(rulesMenuitem);

    // Widget should be hidden
    expect(widget).toHaveClass("home-widget--hidden");
    expect(widget).toHaveAttribute("aria-hidden", "true");

    // Close drawer
    const drawerClose = screen.getByTestId("rules-drawer-close-button");
    fireEvent.click(drawerClose);

    // Widget should be visible again
    expect(widget).not.toHaveClass("home-widget--hidden");
    expect(widget).not.toHaveAttribute("aria-hidden");
  });

  it("hides widget wrapper while CreateKudosDialog is open", () => {
    render(<HomeWidget />);

    const widget = screen.getByRole("button", { name: "Mở menu" }).closest(".home-widget") as HTMLElement;

    // Initially visible
    expect(widget).not.toHaveClass("home-widget--hidden");

    // Expand menu and click "Viết KUDOS" to open create
    const pill = screen.getByRole("button", { name: "Mở menu" });
    fireEvent.click(pill);

    const createMenuitem = screen.getByRole("menuitem", { name: "Viết KUDOS" });
    fireEvent.click(createMenuitem);

    // Widget should be hidden
    expect(widget).toHaveClass("home-widget--hidden");
    expect(widget).toHaveAttribute("aria-hidden", "true");

    // Close create dialog
    const createClose = screen.getByTestId("create-kudos-close-button");
    fireEvent.click(createClose);

    // Widget should be visible again
    expect(widget).not.toHaveClass("home-widget--hidden");
  });

  // ─────────────────────────────────────────────────────────────
  // 9. Drawer's "Viết KUDOS" chains to CreateKudosDialog
  // ─────────────────────────────────────────────────────────────
  it("RulesDrawer 'Viết KUDOS' callback closes drawer and opens CreateKudosDialog", async () => {
    render(<HomeWidget />);

    // Expand menu and open drawer
    const pill = screen.getByRole("button", { name: "Mở menu" });
    fireEvent.click(pill);

    const rulesMenuitem = screen.getByRole("menuitem", { name: "Thể lệ" });
    fireEvent.click(rulesMenuitem);

    // Drawer should be open
    expect(screen.getByTestId("rules-drawer-title")).toBeInTheDocument();

    // Click "Viết KUDOS" button in drawer mock
    const drawerWriteBtn = screen.getByTestId("rules-drawer-write-button");
    fireEvent.click(drawerWriteBtn);

    // Drawer should close, create dialog should open
    await waitFor(() => {
      const drawer = screen.getByTestId("rules-drawer");
      expect(drawer).toHaveAttribute("data-open", "false");

      const dialog = screen.getByTestId("create-kudos-dialog");
      expect(dialog).toHaveAttribute("data-open", "true");
    });
  });

  // ─────────────────────────────────────────────────────────────
  // 10. RulesDrawer and CreateKudosDialog state tests
  // ─────────────────────────────────────────────────────────────
  it("RulesDrawer receives correct props (open=false initially)", () => {
    render(<HomeWidget />);

    const drawer = screen.getByTestId("rules-drawer");
    expect(drawer).toHaveAttribute("data-open", "false");
    expect(drawer).toHaveAttribute("data-write-kudos-callback", "true");
  });

  it("CreateKudosDialog receives correct props (open=false initially)", () => {
    render(<HomeWidget />);

    const dialog = screen.getByTestId("create-kudos-dialog");
    expect(dialog).toHaveAttribute("data-open", "false");
  });

  // ─────────────────────────────────────────────────────────────
  // 11. Multiple menu expansions / collapse cycles
  // ─────────────────────────────────────────────────────────────
  it("can expand/collapse menu multiple times", () => {
    render(<HomeWidget />);

    // First expand
    let pill = screen.getByRole("button", { name: "Mở menu" });
    fireEvent.click(pill);
    expect(screen.getByRole("menu")).toBeInTheDocument();

    // Collapse — after this, pill becomes visible again
    fireEvent.click(screen.getByRole("menuitem", { name: "Đóng menu" }));
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    // Expand again — get fresh pill reference since pill was remounted
    pill = screen.getByRole("button", { name: "Mở menu" });
    fireEvent.click(pill);
    expect(screen.getByRole("menu")).toBeInTheDocument();

    // Collapse again
    fireEvent.click(screen.getByRole("menuitem", { name: "Đóng menu" }));
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("drawer and create dialog are never both open simultaneously", async () => {
    render(<HomeWidget />);

    // Open drawer
    const pill = screen.getByRole("button", { name: "Mở menu" });
    fireEvent.click(pill);
    const rulesMenuitem = screen.getByRole("menuitem", { name: "Thể lệ" });
    fireEvent.click(rulesMenuitem);

    // Click drawer's write button
    const drawerWriteBtn = screen.getByTestId("rules-drawer-write-button");
    fireEvent.click(drawerWriteBtn);

    // Both should never be true at same time
    await waitFor(() => {
      const drawer = screen.getByTestId("rules-drawer");
      const dialog = screen.getByTestId("create-kudos-dialog");

      const drawerOpen = drawer.getAttribute("data-open") === "true";
      const dialogOpen = dialog.getAttribute("data-open") === "true";

      expect(!(drawerOpen && dialogOpen)).toBe(true);
    });
  });

  // ─────────────────────────────────────────────────────────────
  // 12. Pill icon rendering (separator aria-hidden)
  // ─────────────────────────────────────────────────────────────
  it("pill renders pen icon, separator, and kudos icon with proper aria-hidden", () => {
    render(<HomeWidget />);

    const pill = screen.getByRole("button", { name: "Mở menu" });
    const hiddenElements = pill.querySelectorAll('[aria-hidden="true"]');

    // Should have pen icon, separator, and kudos icon as hidden
    expect(hiddenElements.length).toBeGreaterThanOrEqual(2);
  });

  // ─────────────────────────────────────────────────────────────
  // 13. No interference between dialog closes
  // ─────────────────────────────────────────────────────────────
  it("closing CreateKudosDialog does not reopen RulesDrawer", async () => {
    render(<HomeWidget />);

    // Open drawer
    const pill = screen.getByRole("button", { name: "Mở menu" });
    fireEvent.click(pill);
    const rulesMenuitem = screen.getByRole("menuitem", { name: "Thể lệ" });
    fireEvent.click(rulesMenuitem);

    // Click drawer's write to open create
    const drawerWriteBtn = screen.getByTestId("rules-drawer-write-button");
    fireEvent.click(drawerWriteBtn);

    // Wait for create to open
    await waitFor(() => {
      expect(screen.getByTestId("create-kudos-title")).toBeInTheDocument();
    });

    // Close create dialog
    const createCloseBtn = screen.getByTestId("create-kudos-close-button");
    fireEvent.click(createCloseBtn);

    // Drawer should remain closed
    const drawer = screen.getByTestId("rules-drawer");
    expect(drawer).toHaveAttribute("data-open", "false");

    // Create dialog should be closed
    const dialog = screen.getByTestId("create-kudos-dialog");
    expect(dialog).toHaveAttribute("data-open", "false");
  });

  // ─────────────────────────────────────────────────────────────
  // 14. Focus management: expand moves focus to first menuitem
  // ─────────────────────────────────────────────────────────────
  it("expanding menu moves focus to first menuitem ('Thể lệ')", () => {
    render(<HomeWidget />);

    const pill = screen.getByRole("button", { name: "Mở menu" });
    fireEvent.click(pill);

    // Focus should move to the first menuitem ("Thể lệ")
    const firstMenuitem = screen.getByRole("menuitem", { name: "Thể lệ" });
    expect(document.activeElement).toBe(firstMenuitem);
  });
});

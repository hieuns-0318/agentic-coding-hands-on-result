// @vitest-environment jsdom

/**
 * Unit tests for SpotlightBoard + SpotlightNodeLabel.
 *
 * SpotlightBoard is a "use client" component that uses:
 *   - react-zoom-pan-pinch via next/dynamic  → mocked as passthrough divs
 *   - d3-cloud for word layout               → mocked so start() resolves
 *     synchronously with deterministic x/y/rotate, allowing nodes to render
 *     without a real <canvas> measureText implementation in jsdom.
 *
 * Tests verify:
 *   - Count label renders top-center from messages prop
 *   - Search input renders top-left with placeholder and maxLength=100
 *   - Expand button renders bottom-right and toggles aria-pressed
 *   - Node labels render from nodes prop (after d3-cloud resolves)
 *   - Highlighted node rendered with --highlighted class
 *   - Hover tooltip shows name + time; hides on mouseleave
 *   - Recent-received list renders when recentItems provided
 *   - Empty state renders empty message
 *   - Loading state renders skeleton; hides nodes
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import "@testing-library/jest-dom";
import type { SpotlightNode } from "@/lib/kudos/types";
import { SPOTLIGHT_NODES, KUDOS_TOTAL_COUNT } from "@/lib/kudos/mock-data";

// ---------------------------------------------------------------------------
// Mock d3-cloud — returns a chainable layout builder whose .start() calls the
// registered "end" handler synchronously with deterministic positions derived
// from the input words. jsdom has no canvas.measureText, so the real d3-cloud
// layout cannot run in tests.
// ---------------------------------------------------------------------------
vi.mock("d3-cloud", () => {
  type Word = Record<string, unknown> & { text?: string; size?: number };
  type EndHandler = (words: Word[]) => void;

  const makeLayout = () => {
    let _words: Word[] = [];
    let _endHandler: EndHandler = () => {};

    const layout = {
      size: () => layout,
      words: (w: Word[]) => { _words = w; return layout; },
      padding: () => layout,
      rotate: () => layout,
      font: () => layout,
      fontSize: () => layout,
      spiral: () => layout,
      random: () => layout,
      on: (event: string, handler: EndHandler) => {
        if (event === "end") _endHandler = handler;
        return layout;
      },
      start: () => {
        // Assign fake x/y/rotate so each word renders at a deterministic spot
        const placed = _words.map((w, i) => ({
          ...w,
          x: (i - _words.length / 2) * 30,
          y: (i % 5) * 20 - 40,
          rotate: 0,
        }));
        _endHandler(placed);
        return layout;
      },
    };
    return layout;
  };

  return { default: makeLayout };
});

// ---------------------------------------------------------------------------
// Mock next/image — returns a simple img element
// ---------------------------------------------------------------------------
vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ),
}));

// ---------------------------------------------------------------------------
// Mock react-zoom-pan-pinch before any imports that use it
// ---------------------------------------------------------------------------
vi.mock("react-zoom-pan-pinch", () => ({
  TransformWrapper: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="transform-wrapper">{children}</div>
  ),
  TransformComponent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="transform-component">{children}</div>
  ),
}));

// ---------------------------------------------------------------------------
// Mock next/dynamic — return the already-mocked react-zoom-pan-pinch stubs.
// The loader function passed to dynamic() contains a `.then(m => m.TransformWrapper)`
// or `.then(m => m.TransformComponent)` call. We intercept by pattern-matching
// the loader's source string to determine which stub to return.
// This avoids running the real loader (which would bypass vi.mock above).
// ---------------------------------------------------------------------------
vi.mock("next/dynamic", () => {
  const MockTransformWrapper = ({ children }: { children: React.ReactNode }) => (
    <div data-testid="transform-wrapper">{children}</div>
  );
  const MockTransformComponent = ({
    children,
  }: {
    children: React.ReactNode;
    wrapperStyle?: React.CSSProperties;
    contentStyle?: React.CSSProperties;
  }) => <div data-testid="transform-component">{children}</div>;

  return {
    default: (loader: () => Promise<unknown>) => {
      // Determine which component to stub by inspecting the loader source
      const src = loader.toString();
      if (src.includes("TransformWrapper")) return MockTransformWrapper;
      if (src.includes("TransformComponent")) return MockTransformComponent;
      // Fallback: passthrough div
      return ({ children }: { children: React.ReactNode }) => <div>{children}</div>;
    },
  };
});

// Import AFTER mocks are registered
import { SpotlightBoard, type SpotlightBoardMessages } from "./spotlight-board";
import { SpotlightNodeLabel } from "./spotlight-node";

// ---------------------------------------------------------------------------
// Shared fixtures
// ---------------------------------------------------------------------------

const msgs: SpotlightBoardMessages = {
  kudosCountLabel: "388 KUDOS",
  searchPlaceholder: "Tìm kiếm",
  panZoomTooltip: "Bật/tắt kéo và thu phóng",
  emptyData: "Chưa có dữ liệu",
};

const sampleNodes: SpotlightNode[] = [
  { id: "sn1", name: "Xuân Nhật", receivedAt: "2025-11-15T09:00:00+07:00", weight: 2 },
  { id: "sn2", name: "Bảo Ngọc",  receivedAt: "2025-11-16T10:00:00+07:00", weight: 3 },
  { id: "sn3", name: "Minh Khoa", receivedAt: "2025-11-17T11:00:00+07:00", highlighted: true, weight: 4 },
];

const sampleRecent = [
  { time: "08:30 PM", name: "Nguyễn Bá Chức" },
  { time: "08:12 PM", name: "Trần Thị Lan" },
];

// ---------------------------------------------------------------------------
// SpotlightBoard — count label (top-center)
// ---------------------------------------------------------------------------

describe("SpotlightBoard count label", () => {
  beforeEach(() => vi.clearAllMocks());

  it("renders the kudos count label", () => {
    act(() => {
      render(<SpotlightBoard nodes={sampleNodes} totalCount={388} messages={msgs} />);
    });
    // Count is split into number + label spans; check both parts are present
    const countEl = document.querySelector(".kudos-spotlight__count");
    expect(countEl).not.toBeNull();
    expect(countEl?.textContent?.replace(/\s+/g, " ").trim()).toContain("388");
    expect(countEl?.textContent?.replace(/\s+/g, " ").trim()).toContain("KUDOS");
  });

  it("count label has aria-label with totalCount", () => {
    act(() => {
      render(<SpotlightBoard nodes={sampleNodes} totalCount={388} messages={msgs} />);
    });
    expect(screen.getByLabelText("388 kudos")).toBeDefined();
  });

  it("count label is inside the count-wrap element", () => {
    act(() => {
      render(<SpotlightBoard nodes={sampleNodes} totalCount={388} messages={msgs} />);
    });
    const wrap = document.querySelector(".kudos-spotlight__count-wrap");
    expect(wrap).not.toBeNull();
    expect(wrap?.querySelector(".kudos-spotlight__count")).not.toBeNull();
  });
});

// ---------------------------------------------------------------------------
// SpotlightBoard — search bar (top-left)
// ---------------------------------------------------------------------------

describe("SpotlightBoard search bar", () => {
  it("renders the search input with placeholder", () => {
    act(() => {
      render(<SpotlightBoard nodes={sampleNodes} totalCount={388} messages={msgs} />);
    });
    expect(screen.getByPlaceholderText("Tìm kiếm")).toBeDefined();
  });

  it("search input has maxLength=100", () => {
    act(() => {
      render(<SpotlightBoard nodes={sampleNodes} totalCount={388} messages={msgs} />);
    });
    const input = screen.getByPlaceholderText("Tìm kiếm") as HTMLInputElement;
    expect(input.maxLength).toBe(100);
  });

  it("search input is inside .kudos-spotlight__search-wrap", () => {
    act(() => {
      render(<SpotlightBoard nodes={sampleNodes} totalCount={388} messages={msgs} />);
    });
    const wrap = document.querySelector(".kudos-spotlight__search-wrap");
    expect(wrap).not.toBeNull();
    expect(wrap?.querySelector(".kudos-spotlight__search")).not.toBeNull();
  });
});

// ---------------------------------------------------------------------------
// SpotlightBoard — expand/toggle button (bottom-right)
// ---------------------------------------------------------------------------

describe("SpotlightBoard expand button", () => {
  it("renders expand button with aria-label from panZoomTooltip", () => {
    act(() => {
      render(<SpotlightBoard nodes={sampleNodes} totalCount={388} messages={msgs} />);
    });
    expect(screen.getByRole("button", { name: "Bật/tắt kéo và thu phóng" })).toBeDefined();
  });

  it("expand button has class kudos-spotlight__expand-btn", () => {
    act(() => {
      render(<SpotlightBoard nodes={sampleNodes} totalCount={388} messages={msgs} />);
    });
    const btn = screen.getByRole("button", { name: "Bật/tắt kéo và thu phóng" });
    expect(btn.className).toContain("kudos-spotlight__expand-btn");
  });

  it("expand button starts with aria-pressed=true", () => {
    act(() => {
      render(<SpotlightBoard nodes={sampleNodes} totalCount={388} messages={msgs} />);
    });
    const btn = screen.getByRole("button", { name: "Bật/tắt kéo và thu phóng" });
    expect(btn).toHaveAttribute("aria-pressed", "true");
  });

  it("clicking expand button flips aria-pressed to false", () => {
    act(() => {
      render(<SpotlightBoard nodes={sampleNodes} totalCount={388} messages={msgs} />);
    });
    const btn = screen.getByRole("button", { name: "Bật/tắt kéo và thu phóng" });
    fireEvent.click(btn);
    expect(btn).toHaveAttribute("aria-pressed", "false");
  });

  it("clicking expand button a second time restores aria-pressed to true", () => {
    act(() => {
      render(<SpotlightBoard nodes={sampleNodes} totalCount={388} messages={msgs} />);
    });
    const btn = screen.getByRole("button", { name: "Bật/tắt kéo và thu phóng" });
    fireEvent.click(btn);
    fireEvent.click(btn);
    expect(btn).toHaveAttribute("aria-pressed", "true");
  });
});

// ---------------------------------------------------------------------------
// SpotlightBoard — node rendering (d3-cloud mock resolves synchronously)
// ---------------------------------------------------------------------------

describe("SpotlightBoard node rendering", () => {
  it("renders a name label for each node in the sample set", () => {
    act(() => {
      render(<SpotlightBoard nodes={sampleNodes} totalCount={388} messages={msgs} />);
    });
    expect(screen.getByText("Xuân Nhật")).toBeDefined();
    expect(screen.getByText("Bảo Ngọc")).toBeDefined();
    expect(screen.getByText("Minh Khoa")).toBeDefined();
  });

  it("renders all SPOTLIGHT_NODES (mock data)", () => {
    act(() => {
      render(
        <SpotlightBoard
          nodes={SPOTLIGHT_NODES}
          totalCount={KUDOS_TOTAL_COUNT}
          messages={{ ...msgs, kudosCountLabel: `${KUDOS_TOTAL_COUNT} KUDOS` }}
        />,
      );
    });
    expect(SPOTLIGHT_NODES.length).toBeGreaterThan(0);
    // First node name renders at least once
    expect(screen.getAllByText("Xuân Nhật").length).toBeGreaterThanOrEqual(1);
  });

  it("highlighted node has --highlighted class", () => {
    act(() => {
      render(<SpotlightBoard nodes={sampleNodes} totalCount={388} messages={msgs} />);
    });
    const highlighted = document.querySelectorAll(".kudos-spotlight__node--highlighted");
    expect(highlighted.length).toBe(1);
    // The highlighted node is Minh Khoa (sn3)
    expect(highlighted[0].querySelector(".kudos-spotlight__node-name")?.textContent).toBe("Minh Khoa");
  });

  it("non-highlighted nodes do NOT have --highlighted class", () => {
    act(() => {
      render(<SpotlightBoard nodes={sampleNodes} totalCount={388} messages={msgs} />);
    });
    const allNodes = document.querySelectorAll(".kudos-spotlight__node");
    const notHighlighted = Array.from(allNodes).filter(
      (n) => !n.classList.contains("kudos-spotlight__node--highlighted"),
    );
    expect(notHighlighted.length).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// SpotlightBoard — recent-received list
// ---------------------------------------------------------------------------

describe("SpotlightBoard recent-received list", () => {
  it("renders recent items when recentItems provided", () => {
    act(() => {
      render(
        <SpotlightBoard
          nodes={sampleNodes}
          totalCount={388}
          messages={msgs}
          recentItems={sampleRecent}
        />,
      );
    });
    expect(screen.getByText(/Nguyễn Bá Chức/)).toBeDefined();
    expect(screen.getByText(/Trần Thị Lan/)).toBeDefined();
  });

  it("renders timestamp for each recent item", () => {
    act(() => {
      render(
        <SpotlightBoard
          nodes={sampleNodes}
          totalCount={388}
          messages={msgs}
          recentItems={sampleRecent}
        />,
      );
    });
    expect(screen.getByText("08:30 PM")).toBeDefined();
    expect(screen.getByText("08:12 PM")).toBeDefined();
  });

  it("appends Vietnamese suffix to each recent item name", () => {
    act(() => {
      render(
        <SpotlightBoard
          nodes={sampleNodes}
          totalCount={388}
          messages={msgs}
          recentItems={[{ time: "09:00 PM", name: "Test Sunner" }]}
        />,
      );
    });
    expect(screen.getByText(/Test Sunner đã nhận được một Kudos mới/)).toBeDefined();
  });

  it("does NOT render recent list when recentItems is empty (default)", () => {
    act(() => {
      render(<SpotlightBoard nodes={sampleNodes} totalCount={388} messages={msgs} />);
    });
    expect(document.querySelector(".kudos-spotlight__recent")).toBeNull();
  });

  it("recent list has aria-label", () => {
    act(() => {
      render(
        <SpotlightBoard
          nodes={sampleNodes}
          totalCount={388}
          messages={msgs}
          recentItems={sampleRecent}
        />,
      );
    });
    expect(screen.getByRole("list", { name: "Kudos vừa nhận được" })).toBeDefined();
  });
});

// ---------------------------------------------------------------------------
// SpotlightBoard — empty state
// ---------------------------------------------------------------------------

describe("SpotlightBoard empty state", () => {
  it("renders the emptyData message when nodes is empty", () => {
    render(<SpotlightBoard nodes={[]} totalCount={0} messages={msgs} />);
    expect(screen.getByText("Chưa có dữ liệu")).toBeDefined();
  });

  it("does NOT render count label when nodes is empty", () => {
    render(<SpotlightBoard nodes={[]} totalCount={0} messages={msgs} />);
    expect(screen.queryByText("388 KUDOS")).toBeNull();
  });

  it("does NOT render the search input when nodes is empty", () => {
    render(<SpotlightBoard nodes={[]} totalCount={0} messages={msgs} />);
    expect(screen.queryByPlaceholderText("Tìm kiếm")).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// SpotlightBoard — loading state
// ---------------------------------------------------------------------------

describe("SpotlightBoard loading state", () => {
  it("renders loading skeleton when isLoading=true", () => {
    render(
      <SpotlightBoard nodes={[]} totalCount={0} isLoading messages={msgs} />,
    );
    expect(document.querySelector(".kudos-spotlight__skeleton")).not.toBeNull();
  });

  it("does NOT render node labels when isLoading=true", () => {
    act(() => {
      render(
        <SpotlightBoard nodes={sampleNodes} totalCount={388} isLoading messages={msgs} />,
      );
    });
    expect(screen.queryByText("Xuân Nhật")).toBeNull();
    expect(screen.queryByText("Bảo Ngọc")).toBeNull();
  });

  it("does NOT render empty message when isLoading=true (skeleton takes precedence)", () => {
    render(
      <SpotlightBoard nodes={[]} totalCount={0} isLoading messages={msgs} />,
    );
    expect(screen.queryByText("Chưa có dữ liệu")).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// SpotlightNodeLabel — hover tooltip
// ---------------------------------------------------------------------------

describe("SpotlightNodeLabel hover tooltip", () => {
  const node: SpotlightNode = {
    id: "sn-test",
    name: "Test Sunner",
    receivedAt: "2025-11-15T09:00:00+07:00",
  };

  it("does NOT show tooltip before hover", () => {
    render(<SpotlightNodeLabel node={node} x={0} y={0} fontSize={14} rotate={0} />);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("shows tooltip with node name on mouseenter", () => {
    render(<SpotlightNodeLabel node={node} x={0} y={0} fontSize={14} rotate={0} />);
    fireEvent.mouseEnter(screen.getByRole("button", { name: "Test Sunner" }));
    expect(screen.getByRole("tooltip")).toBeDefined();
    // Name appears in both node label span and tooltip
    expect(screen.getAllByText("Test Sunner").length).toBeGreaterThanOrEqual(2);
  });

  it("tooltip contains a date string derived from receivedAt", () => {
    render(<SpotlightNodeLabel node={node} x={0} y={0} fontSize={14} rotate={0} />);
    fireEvent.mouseEnter(screen.getByRole("button", { name: "Test Sunner" }));
    expect(screen.getByRole("tooltip").textContent).toContain("2025");
  });

  it("hides tooltip on mouseleave", () => {
    render(<SpotlightNodeLabel node={node} x={0} y={0} fontSize={14} rotate={0} />);
    const btn = screen.getByRole("button", { name: "Test Sunner" });
    fireEvent.mouseEnter(btn);
    fireEvent.mouseLeave(btn);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("click is a no-op — element stays in DOM after click", () => {
    render(<SpotlightNodeLabel node={node} x={0} y={0} fontSize={14} rotate={0} />);
    const btn = screen.getByRole("button", { name: "Test Sunner" });
    expect(() => fireEvent.click(btn)).not.toThrow();
    expect(screen.getByRole("button", { name: "Test Sunner" })).toBeDefined();
  });

  it("node is positioned via inline style using x/y from center", () => {
    render(<SpotlightNodeLabel node={node} x={100} y={-50} fontSize={14} rotate={0} />);
    const btn = screen.getByRole("button", { name: "Test Sunner" }) as HTMLElement;
    expect(btn.style.left).toBe("calc(50% + 100px)");
    // jsdom normalises "calc(50% + -50px)" → "calc(50% - 50px)"
    expect(btn.style.top).toBe("calc(50% - 50px)");
  });

  it("node inline style includes font-size from d3-cloud", () => {
    render(<SpotlightNodeLabel node={node} x={0} y={0} fontSize={20} rotate={0} />);
    const btn = screen.getByRole("button", { name: "Test Sunner" }) as HTMLElement;
    expect(btn.style.fontSize).toBe("20px");
  });

  it("node inline style includes rotation from d3-cloud", () => {
    render(<SpotlightNodeLabel node={node} x={0} y={0} fontSize={14} rotate={45} />);
    const btn = screen.getByRole("button", { name: "Test Sunner" }) as HTMLElement;
    expect(btn.style.transform).toContain("rotate(45deg)");
  });

  it("highlighted node has --highlighted class", () => {
    const highlightedNode: SpotlightNode = { ...node, highlighted: true };
    render(<SpotlightNodeLabel node={highlightedNode} x={0} y={0} fontSize={14} rotate={0} />);
    const btn = screen.getByRole("button", { name: "Test Sunner" });
    expect(btn.className).toContain("kudos-spotlight__node--highlighted");
  });

  it("non-highlighted node does NOT have --highlighted class", () => {
    render(<SpotlightNodeLabel node={node} x={0} y={0} fontSize={14} rotate={0} />);
    const btn = screen.getByRole("button", { name: "Test Sunner" });
    expect(btn.className).not.toContain("kudos-spotlight__node--highlighted");
  });
});

// ---------------------------------------------------------------------------
// Data contract — SPOTLIGHT_NODES
// ---------------------------------------------------------------------------

describe("SPOTLIGHT_NODES data contract", () => {
  it("has at least 30 nodes", () => {
    expect(SPOTLIGHT_NODES.length).toBeGreaterThanOrEqual(30);
  });

  it("each node has id, name, receivedAt as correct types", () => {
    SPOTLIGHT_NODES.forEach((n) => {
      expect(typeof n.id).toBe("string");
      expect(typeof n.name).toBe("string");
      expect(typeof n.receivedAt).toBe("string");
    });
  });

  it("each node has a weight between 1 and 5", () => {
    SPOTLIGHT_NODES.forEach((n) => {
      expect(n.weight).toBeGreaterThanOrEqual(1);
      expect(n.weight).toBeLessThanOrEqual(5);
    });
  });

  it("KUDOS_TOTAL_COUNT is 388", () => {
    expect(KUDOS_TOTAL_COUNT).toBe(388);
  });

  it("all node ids are unique", () => {
    const ids = new Set(SPOTLIGHT_NODES.map((n) => n.id));
    expect(ids.size).toBe(SPOTLIGHT_NODES.length);
  });

  it("exactly one node is highlighted", () => {
    const highlighted = SPOTLIGHT_NODES.filter((n) => n.highlighted);
    expect(highlighted.length).toBe(1);
  });
});

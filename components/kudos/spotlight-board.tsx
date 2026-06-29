"use client";

/**
 * SpotlightBoard — interactive word cloud for the Kudos Spotlight section.
 *
 * Client island: wraps SpotlightNodeLabel items in react-zoom-pan-pinch
 * TransformWrapper/TransformComponent for drag-pan + wheel-zoom.
 *
 * Word positions come from d3-cloud's layout algorithm, computed once in a
 * useEffect after mount. Until the layout resolves the canvas is empty (no
 * flash of broken content). The fixed canvas size matches the CSS canvas
 * dimensions (1200×560) so d3-cloud fills the space correctly.
 *
 * Layout (matches MoMorph design):
 *   - "388 KUDOS"         → top-center, above the cloud
 *   - Search bar          → top-left corner pill
 *   - Word cloud          → fills the canvas, names distributed without overlap
 *   - Feather KV image    → bottom-left, decorative, behind names
 *   - Recent-received list→ bottom-left overlay over feather
 *   - Expand icon button  → bottom-right; toggles pan/zoom (replaces old Move icon)
 *
 * States: loading (skeleton) + empty (no nodes message).
 *
 * Props:
 *   nodes       — SpotlightNode[] from the data layer (getSpotlightNodes)
 *   totalCount  — number shown in "388 KUDOS" label
 *   recentItems — SpotlightRecent[] shown in bottom-left list
 *   isLoading   — optional; shows skeleton when true
 *   messages    — i18n strings passed from server parent to avoid useTranslations
 *                 in a deeply-nested client island
 */

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { Search, Maximize2 } from "lucide-react";
import cloud from "d3-cloud";
import type { SpotlightNode, SpotlightRecent } from "@/lib/kudos/types";
import { SpotlightNodeLabel } from "./spotlight-node";

// react-zoom-pan-pinch is client-only; dynamic import prevents SSR execution.
const TransformWrapper = dynamic(
  () => import("react-zoom-pan-pinch").then((m) => m.TransformWrapper),
  { ssr: false },
);
const TransformComponent = dynamic(
  () => import("react-zoom-pan-pinch").then((m) => m.TransformComponent),
  { ssr: false },
);

// Fixed canvas size: matches .kudos-spotlight__canvas dimensions in globals.css.
const CANVAS_WIDTH = 1200;
const CANVAS_HEIGHT = 560;

/** A d3-cloud word extended with the originating SpotlightNode fields. */
interface PlacedWord {
  id: string;
  name: string;
  receivedAt: string;
  highlighted?: boolean;
  weight?: number;
  // d3-cloud outputs (may be undefined if layout failed to place the word)
  x?: number;
  y?: number;
  rotate?: number;
  size?: number;
  text?: string;
}

export interface SpotlightBoardMessages {
  kudosCountLabel: string; // next-intl formatted: "{count} KUDOS" already resolved
  searchPlaceholder: string;
  panZoomTooltip: string;
  emptyData: string;
}

interface SpotlightBoardProps {
  nodes: SpotlightNode[];
  totalCount: number;
  recentItems?: SpotlightRecent[];
  isLoading?: boolean;
  messages: SpotlightBoardMessages;
}

export function SpotlightBoard({
  nodes,
  totalCount,
  recentItems = [],
  isLoading = false,
  messages,
}: SpotlightBoardProps) {
  const [searchValue, setSearchValue] = useState("");
  const [isPanZoomActive, setIsPanZoomActive] = useState(true);
  const [placedWords, setPlacedWords] = useState<PlacedWord[]>([]);

  useEffect(() => {
    if (nodes.length === 0) return;

    let cancelled = false;

    const words = nodes.map((n) => ({
      ...n,
      text: n.name,
      // font sizes ~12–27px for variety
      size: 12 + (n.weight ?? 1) * 3,
    }));

    cloud<PlacedWord>()
      .size([CANVAS_WIDTH, CANVAS_HEIGHT])
      .words(words)
      .padding(3)
      .rotate(() => 0)
      .font("Montserrat")
      .fontSize((d) => d.size ?? 15)
      .spiral("archimedean")
      .random(() => 0.5)
      .on("end", (computed) => {
        if (!cancelled) {
          setPlacedWords(computed);
        }
      })
      .start();

    return () => {
      cancelled = true;
    };
  }, [nodes]);

  // Loading state
  if (isLoading) {
    return (
      <div className="kudos-spotlight__board kudos-spotlight__board--loading">
        <div className="kudos-spotlight__skeleton" aria-busy="true" aria-label="Loading spotlight board" />
      </div>
    );
  }

  // Empty state
  if (nodes.length === 0) {
    return (
      <div className="kudos-spotlight__board kudos-spotlight__board--empty">
        <p className="kudos-spotlight__empty-msg">{messages.emptyData}</p>
      </div>
    );
  }

  return (
    <div className="kudos-spotlight__board">
      {/* Feather texture is provided via CSS background-image (spotlight-bg.png).
          No separate <Image> element needed. */}

      {/* Kudos count — centered at top of board */}
      <div className="kudos-spotlight__count-wrap">
        <span
          className="kudos-spotlight__count"
          aria-label={`${totalCount} kudos`}
        >
          {messages.kudosCountLabel}
        </span>
      </div>

      {/* Search bar — top-left */}
      <div className="kudos-spotlight__search-wrap">
        <Search className="kudos-spotlight__search-icon" size={14} aria-hidden="true" />
        <input
          type="text"
          className="kudos-spotlight__search"
          placeholder={messages.searchPlaceholder}
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value.slice(0, 100))}
          maxLength={100}
          aria-label={messages.searchPlaceholder}
        />
      </div>

      {/* Expand/toggle button — bottom-right */}
      <button
        type="button"
        className={`kudos-spotlight__expand-btn${isPanZoomActive ? " kudos-spotlight__expand-btn--active" : ""}`}
        onClick={() => setIsPanZoomActive((v) => !v)}
        title={messages.panZoomTooltip}
        aria-label={messages.panZoomTooltip}
        aria-pressed={isPanZoomActive}
      >
        <Maximize2 size={18} aria-hidden="true" />
      </button>

      {/* Pan/zoom canvas */}
      <TransformWrapper
        minScale={0.3}
        maxScale={4}
        initialScale={1}
        disabled={!isPanZoomActive}
        wheel={{ step: 0.1 }}
      >
        <TransformComponent
          wrapperStyle={{ width: "100%", height: "100%" }}
          contentStyle={{ width: "100%", height: "100%" }}
        >
          {/* Inner canvas — nodes absolutely positioned by d3-cloud x/y (from center) */}
          <div className="kudos-spotlight__canvas">
            {placedWords.map((word) => (
              <SpotlightNodeLabel
                key={word.id}
                node={word}
                x={word.x ?? 0}
                y={word.y ?? 0}
                fontSize={word.size ?? 15}
                rotate={word.rotate ?? 0}
              />
            ))}
          </div>
        </TransformComponent>
      </TransformWrapper>

      {/* Recent-received list — bottom-left, over feather */}
      {recentItems.length > 0 && (
        <ul className="kudos-spotlight__recent" aria-label="Kudos vừa nhận được">
          {recentItems.map((item, i) => (
            <li key={i} className="kudos-spotlight__recent-item">
              <span className="kudos-spotlight__recent-time">{item.time}</span>
              <span className="kudos-spotlight__recent-text">
                {item.name} đã nhận được một Kudos mới
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

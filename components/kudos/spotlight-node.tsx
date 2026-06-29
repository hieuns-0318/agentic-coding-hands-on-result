"use client";

/**
 * SpotlightNode — a single positioned name label in the Spotlight word cloud.
 *
 * Rendered inside SpotlightBoard's TransformComponent canvas.
 * Position is driven by d3-cloud: the parent passes `x`, `y` (pixels from
 * canvas center), `fontSize`, and `rotate` as explicit props; no position
 * is read from the SpotlightNode data shape itself.
 * Hover shows a tooltip with name + receivedAt time.
 * Click is presentational (no-op).
 * When node.highlighted is true, the name renders in red (#D4271D).
 */

import { useState } from "react";
import type { SpotlightNode } from "@/lib/kudos/types";

interface SpotlightNodeProps {
  node: SpotlightNode;
  /** Pixel offset from canvas center (computed by d3-cloud). */
  x: number;
  /** Pixel offset from canvas center (computed by d3-cloud). */
  y: number;
  /** Font size in px as computed by d3-cloud. */
  fontSize: number;
  /** Rotation in degrees as computed by d3-cloud. */
  rotate: number;
}

function formatReceivedAt(iso: string): string {
  try {
    return new Date(iso).toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function SpotlightNodeLabel({ node, x, y, fontSize, rotate }: SpotlightNodeProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className={`kudos-spotlight__node${node.highlighted ? " kudos-spotlight__node--highlighted" : ""}`}
      style={{
        left: `calc(50% + ${x}px)`,
        top: `calc(50% + ${y}px)`,
        transform: `translate(-50%, -50%) rotate(${rotate}deg)`,
        fontSize: `${fontSize}px`,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={(e) => e.preventDefault()}
      role="button"
      tabIndex={0}
      aria-label={node.name}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") e.preventDefault();
      }}
    >
      <span className="kudos-spotlight__node-name">{node.name}</span>

      {hovered && (
        <div className="kudos-spotlight__tooltip" role="tooltip">
          <p className="kudos-spotlight__tooltip-name">{node.name}</p>
          <p className="kudos-spotlight__tooltip-time">
            {formatReceivedAt(node.receivedAt)}
          </p>
        </div>
      )}
    </div>
  );
}

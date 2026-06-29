/**
 * CountdownTimer — presentational component.
 *
 * Renders the full-screen countdown layout:
 *   - Background: prelaunch-bg.png (cover, no-repeat, top-center)
 *   - Overlay: linear-gradient(18deg, #00101A 15.48%, rgba(0,18,29,0.46) 52.13%, rgba(0,19,32,0) 63.41%)
 *   - Title: "Sự kiện sẽ bắt đầu sau" — Montserrat 700 36px white centered
 *   - Three CountdownUnit components: DAYS / HOURS / MINUTES, gap 60px between units
 *
 * All visual values sourced from MoMorph nodes:
 *   - Root frame 2268:35127: bg #00101A, 1512×1077
 *   - Cover rect 2268:35130: gradient overlay
 *   - Title text 2268:35137: Montserrat 700 36px/48px #FFFFFF centered
 *   - Time row 2268:35138: gap 60px, row direction
 */

import { CountdownUnit } from "./countdown-unit";

interface CountdownTimerProps {
  days: number;
  hours: number;
  minutes: number;
}

export function CountdownTimer({ days, hours, minutes }: CountdownTimerProps) {
  return (
    <div className="countdown-screen">
      {/* Decorative overlay gradient (node 2268:35130) */}
      <div className="countdown-screen__overlay" />

      {/* Centered content */}
      <div className="countdown-screen__content">
        {/* Title (node 2268:35137) */}
        <h1 className="countdown-screen__title">Sự kiện sẽ bắt đầu sau</h1>

        {/* Three time units row (node 2268:35138) */}
        <div
          className="countdown-screen__units"
          role="timer"
          aria-label={`Còn lại ${days} ngày, ${hours} giờ, ${minutes} phút`}
        >
          <CountdownUnit value={days} label="DAYS" />
          <CountdownUnit value={hours} label="HOURS" />
          <CountdownUnit value={minutes} label="MINUTES" />
        </div>
      </div>
    </div>
  );
}

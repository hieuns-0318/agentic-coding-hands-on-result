/**
 * CountdownUnit — reusable component for a single time unit (DAYS / HOURS / MINUTES).
 *
 * Design values (from MoMorph node 2268:35140 / 2268:35141):
 *   Digit box: 77×123px, border-radius 12px
 *   Border: 0.75px solid #FFEA9E (opacity 0.5 on box)
 *   Box background: linear-gradient(180deg, #FFF 0%, rgba(255,255,255,0.10) 100%)
 *   Backdrop blur: 24.96px
 *   Font: Digital Numbers (from Figma design), 73.73px, weight 400
 *   Digit color: #FFFFFF
 *   Gap between the two digit boxes: 21px
 *   Label font: Montserrat 700 36px / 48px, color #FFFFFF
 *   Gap between box row and label: 21px (column gap in parent)
 */

import { formatTwoDigits } from "@/lib/countdown";

interface CountdownUnitProps {
  value: number;
  label: string;
}

export function CountdownUnit({ value, label }: CountdownUnitProps) {
  const formatted = formatTwoDigits(value);
  const digit1 = formatted[0];
  const digit2 = formatted[1];

  return (
    /* Unit column: digit row + label */
    <div className="countdown-unit">
      {/* Two digit boxes side by side — gap 21px */}
      <div className="countdown-unit__digits">
        <DigitBox digit={digit1} />
        <DigitBox digit={digit2} />
      </div>

      {/* Label: DAYS / HOURS / MINUTES */}
      <span className="countdown-unit__label">{label}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Private sub-component: single LED-style digit box                   */
/* ------------------------------------------------------------------ */

interface DigitBoxProps {
  digit: string;
}

function DigitBox({ digit }: DigitBoxProps) {
  return (
    <div className="digit-box" aria-hidden="true">
      {/* Lit digit */}
      <span className="digit-box__lit">{digit}</span>
    </div>
  );
}

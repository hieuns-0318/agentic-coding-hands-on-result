"use client";

/**
 * HomeCountdown — client island for the homepage hero countdown.
 *
 * Design values from MoMorph node 2167:9037 (mms_B1.3_Countdown):
 *   Container: gap 40px, row  (three units side by side)
 *   Unit column: gap 14px, 116×128px
 *   Digit box (homepage size): 51×82px  border-radius: 8px
 *     border: 0.5px solid #FFEA9E  opacity: 0.5 on bg
 *     background: linear-gradient(180deg, #FFF 0%, rgba(255,255,255,0.10) 100%)
 *     backdrop-filter: blur(16.64px)
 *   Digit font: Digital Numbers 49.15px weight 400 color #FFFFFF
 *   Digit gap (between two boxes): 14px
 *   Label: Montserrat 700 24px/32px #FFFFFF
 *
 * Reads NEXT_PUBLIC_HOMEPAGE_EVENT_DATE (separate from prelaunch date).
 * When done: freezes at 00 and hides "Coming soon" label.
 * NEVER calls getTranslations — this is a client component.
 */

import { useEffect, useState } from "react";
import { getRemaining, formatTwoDigits, parseEventDate } from "@/lib/countdown";

interface HomeCountdownProps {
  /** Label strings passed from the server component (avoids client-side intl) */
  labelDays: string;
  labelHours: string;
  labelMinutes: string;
  /** "Coming soon" label text */
  comingSoonText: string;
}

export function HomeCountdown({
  labelDays,
  labelHours,
  labelMinutes,
  comingSoonText,
}: HomeCountdownProps) {
  const targetMs = parseEventDate(
    process.env.NEXT_PUBLIC_HOMEPAGE_EVENT_DATE
  );

  const [remaining, setRemaining] = useState<{
    days: number;
    hours: number;
    minutes: number;
    done: boolean;
  } | null>(null);

  useEffect(() => {
    if (isNaN(targetMs)) {
      setRemaining({ days: 0, hours: 0, minutes: 0, done: true });
      return;
    }

    setRemaining(getRemaining(targetMs, Date.now()));

    const id = setInterval(() => {
      const next = getRemaining(targetMs, Date.now());
      setRemaining(next);
      if (next.done) clearInterval(id);
    }, 1000);

    return () => clearInterval(id);
  }, [targetMs]);

  // Render nothing until the client computes the live remaining time. This
  // avoids both an SSR/hydration mismatch on the dynamic values AND the
  // "Coming soon" label popping in after hydration. (Same pattern as PrelaunchCountdown.)
  if (remaining === null) return null;

  const r = remaining;
  const showComingSoon = !r.done;

  return (
    <div className="home-countdown">
      {/* "Coming soon" label — visible only while countdown is active */}
      {showComingSoon && (
        <p className="home-countdown__label">{comingSoonText}</p>
      )}

      {/* Three countdown units */}
      <div className="home-countdown__units">
        <HomeCountUnit value={r.days} label={labelDays} />
        <HomeCountUnit value={r.hours} label={labelHours} />
        <HomeCountUnit value={r.minutes} label={labelMinutes} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Private sub-component: one time unit (two digit boxes + label)      */
/* ------------------------------------------------------------------ */

interface HomeCountUnitProps {
  value: number;
  label: string;
}

function HomeCountUnit({ value, label }: HomeCountUnitProps) {
  const formatted = formatTwoDigits(value);

  return (
    <div className="home-count-unit">
      <div className="home-count-unit__digits">
        <HomeDigitBox digit={formatted[0]} />
        <HomeDigitBox digit={formatted[1]} />
      </div>
      <span className="home-count-unit__label">{label}</span>
    </div>
  );
}

interface HomeDigitBoxProps {
  digit: string;
}

function HomeDigitBox({ digit }: HomeDigitBoxProps) {
  return (
    <div className="home-digit-box" aria-hidden="true">
      <span className="home-digit-box__lit">{digit}</span>
    </div>
  );
}

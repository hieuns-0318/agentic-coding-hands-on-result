"use client";

/**
 * PrelaunchCountdown — full-screen prelaunch countdown shown at `/` while
 * `now < NEXT_PUBLIC_EVENT_DATE`. Rendered only in the prelaunch phase by the
 * server (app/page.tsx), so the homepage is never shipped during prelaunch.
 *
 * Ticks every second; when it reaches zero it calls `router.refresh()` so the
 * now-launched request re-runs the proxy → routes correctly (anon → /login,
 * authed → homepage). Hydration-safe: renders nothing until the first client tick.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getRemaining, type Remaining } from "@/lib/countdown";
import { CountdownTimer } from "./countdown-timer";

interface PrelaunchCountdownProps {
  /** Event target epoch ms (NEXT_PUBLIC_EVENT_DATE). NaN → treat as launched. */
  targetMs: number;
}

export function PrelaunchCountdown({ targetMs }: PrelaunchCountdownProps) {
  const router = useRouter();
  // null = not yet computed on the client (avoids SSR/client hydration mismatch).
  const [remaining, setRemaining] = useState<Remaining | null>(null);

  useEffect(() => {
    if (isNaN(targetMs)) {
      setRemaining({ days: 0, hours: 0, minutes: 0, done: true });
      router.refresh();
      return;
    }

    // Declared before tick() so the immediate call below can clear it safely
    // (avoids a temporal-dead-zone ReferenceError when the target is already past).
    const id = setInterval(tick, 1000);

    function tick() {
      const next = getRemaining(targetMs, Date.now());
      setRemaining(next);
      if (next.done) {
        clearInterval(id);
        // Launch reached — re-fetch so the proxy + server route to the homepage/login.
        router.refresh();
      }
    }

    tick();
    return () => clearInterval(id);
  }, [targetMs, router]);

  // Pre-hydration and the moment after launch (while refreshing): neutral screen.
  if (remaining === null || remaining.done) {
    return <div className="min-h-screen bg-[#00101A]" aria-hidden="true" />;
  }

  return (
    <CountdownTimer
      days={remaining.days}
      hours={remaining.hours}
      minutes={remaining.minutes}
    />
  );
}

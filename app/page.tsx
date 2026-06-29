import { Suspense } from "react";
import { headers } from "next/headers";
import { parseEventDate } from "@/lib/countdown";
import { PrelaunchCountdown } from "@/components/prelaunch/prelaunch-countdown";
import { Homepage } from "@/components/homepage";

/**
 * Home page — server-side phase router.
 *
 * Prelaunch (now < NEXT_PUBLIC_EVENT_DATE): render the countdown ONLY — the
 * homepage is never included in the response (access control, not just hiding).
 * Launched: render the homepage (the edge proxy guarantees the visitor is
 * authenticated; unauthenticated requests are redirected to /login upstream).
 *
 * The decision lives in a Suspense-wrapped async child that reads request data
 * (`headers()`) so the page renders per-request (required by cacheComponents:true)
 * and `Date.now()` reflects the request time rather than build time.
 */
async function PhaseRouter() {
  // Per-request dynamic read so the phase is evaluated at request time, not baked
  // at build. The proxy computes the same phase from the same clock + env var.
  await headers();

  const targetMs = parseEventDate(process.env.NEXT_PUBLIC_EVENT_DATE);
  const isPrelaunch = Number.isFinite(targetMs) && targetMs > Date.now();

  return isPrelaunch ? <PrelaunchCountdown targetMs={targetMs} /> : <Homepage />;
}

export default function Home() {
  return (
    <Suspense
      fallback={<div className="min-h-screen bg-[#00101A]" aria-hidden="true" />}
    >
      <PhaseRouter />
    </Suspense>
  );
}

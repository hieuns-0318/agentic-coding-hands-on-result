import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

/**
 * Supabase project hostname, derived from the public env var so the image
 * allowlist stays correct across environments (no hardcoded project ref).
 */
const supabaseHostname = (() => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  try {
    return url ? new URL(url).hostname : undefined;
  } catch {
    return undefined;
  }
})();

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    // next/image blocks remote hosts unless allowlisted here. Two real sources:
    //   1. Google OAuth profile avatars (members.avatar_url) — lh3..lh6.googleusercontent.com
    //   2. Supabase Storage public objects (kudos image uploads, kudos-images bucket)
    remotePatterns: [
      { protocol: "https", hostname: "**.googleusercontent.com" },
      ...(supabaseHostname
        ? [
            {
              protocol: "https" as const,
              hostname: supabaseHostname,
              pathname: "/storage/v1/object/public/**",
            },
          ]
        : []),
    ],
  },
};

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");
export default withNextIntl(nextConfig);

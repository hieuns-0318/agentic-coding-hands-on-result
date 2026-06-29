import type { Metadata } from "next";
import { Geist, Montserrat } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Suspense } from "react";
import { IntlProvider } from "@/components/intl-provider";
import "./globals.css";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "Sun* Annual Award",
  description: "Sun* Annual Award — recognize and send kudos to teammates",
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  display: "swap",
  subsets: ["latin"],
});

// Montserrat required by the prelaunch countdown page (Figma design nodes
// 2268:35137 title + 2268:35143/35148/35153 unit labels — weight 700)
const montserrat = Montserrat({
  variable: "--font-montserrat",
  display: "swap",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "700"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // lang defaults to "vi"; IntlProvider sets it dynamically per locale via
    // NextIntlClientProvider. The html element itself stays static to avoid
    // pulling dynamic cookie reads into the root shell outside Suspense.
    <html lang="vi" suppressHydrationWarning>
      <body className={`${geistSans.className} ${montserrat.variable} antialiased`}>
        {/* IntlProvider reads cookies (dynamic) — must be inside Suspense so
            cacheComponents:true (Next.js 16) does not flag it as blocking. */}
        <Suspense>
          <IntlProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="system"
              enableSystem
              disableTransitionOnChange
            >
              {children}
            </ThemeProvider>
          </IntlProvider>
        </Suspense>
      </body>
    </html>
  );
}

// Server component that resolves locale + messages and mounts NextIntlClientProvider.
// Isolated into its own async component so it can be wrapped in <Suspense> from
// RootLayout, satisfying Next.js 16's cacheComponents requirement that dynamic
// (cookie/header) reads live inside a Suspense boundary.
// See: next-intl issue #1493 + Next.js cacheComponents docs.

import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { HtmlLangSync } from "@/components/html-lang-sync";

export async function IntlProvider({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <HtmlLangSync />
      {children}
    </NextIntlClientProvider>
  );
}

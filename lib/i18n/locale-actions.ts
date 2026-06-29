'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { isSupportedLocale, type Locale } from './config';

export async function setLocale(locale: Locale) {
  // Public Server Action — validate untrusted input before writing the cookie.
  if (!isSupportedLocale(locale)) return;
  (await cookies()).set('NEXT_LOCALE', locale, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  revalidatePath('/', 'layout');
}

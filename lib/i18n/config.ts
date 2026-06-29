export const SUPPORTED = ['vi', 'en'] as const;
export const DEFAULT_LOCALE = 'vi';
export type Locale = (typeof SUPPORTED)[number];

/** Type guard: narrows an arbitrary string to a supported Locale. */
export function isSupportedLocale(value: string | undefined | null): value is Locale {
  return value != null && (SUPPORTED as readonly string[]).includes(value);
}

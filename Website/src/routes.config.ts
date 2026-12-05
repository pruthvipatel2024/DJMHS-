export type Language = 'en' | 'hi' | 'gu';

export const SUPPORTED_LANGUAGES: readonly Language[] = ['en', 'hi', 'gu'] as const;
export const DEFAULT_LANGUAGE: Language = 'en';

export type PageKey =
  | 'home'
  | 'about'
  | 'academics'
  | 'facilities'
  | 'gallery'
  | 'achievements'
  | 'contact';

export const PAGE_KEYS: readonly PageKey[] = [
  'home',
  'about',
  'academics',
  'facilities',
  'gallery',
  'achievements',
  'contact',
] as const;

export function isSupportedLanguage(value: string | undefined): value is Language {
  return value === 'en' || value === 'hi' || value === 'gu';
}

export function buildPath(lang: Language, page: PageKey): string {
  if (page === 'home') return `/${lang}/`;
  return `/${lang}/${page}`;
}

export function getPageKeyFromPath(pathname: string): PageKey | null {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const segments = clean.split('/').filter(Boolean);
  if (segments.length === 0) return 'home';
  if (!isSupportedLanguage(segments[0])) return null;
  if (segments.length === 1) return 'home';
  const slug = segments[1] as PageKey;
  if (PAGE_KEYS.includes(slug) && segments.length === 2) {
    return slug;
  }
  return null;
}

export function getSiteBaseUrl(): string {
  const envUrl = import.meta.env.VITE_SITE_URL;
  if (envUrl && typeof envUrl === 'string') {
    return envUrl.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'https://www.sdjmt.edu.in';
}

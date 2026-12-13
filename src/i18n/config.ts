export const locales = ['zh-CN', 'en', 'es'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'zh-CN';

export const localeCookieName = 'libretv-locale';

export const localeLabels: Record<Locale, string> = {
  'zh-CN': '简体中文',
  en: 'English',
  es: 'Español',
};

export function isLocale(value: string | undefined | null): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value);
}

export function resolveLocale(value: string | undefined | null): Locale {
  return isLocale(value) ? value : defaultLocale;
}

/**
 * Map an Accept-Language header onto a supported locale.
 * Only the base language is considered: "es-419", "es-MX" and "es" all become "es".
 * Returns null when nothing matches, so the caller can fall back to defaultLocale.
 */
export function matchAcceptLanguage(header: string | null | undefined): Locale | null {
  if (!header) return null;

  const ranked = header
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';');
      const q = params
        .map((p) => p.trim())
        .find((p) => p.startsWith('q='))
        ?.slice(2);
      const quality = q === undefined ? 1 : Number.parseFloat(q);
      return { tag: tag.trim().toLowerCase(), quality: Number.isNaN(quality) ? 0 : quality };
    })
    .filter((entry) => entry.tag && entry.quality > 0)
    .sort((a, b) => b.quality - a.quality);

  for (const { tag } of ranked) {
    if (tag === '*') return null;
    const base = tag.split('-')[0];
    const hit = locales.find((locale) => locale.toLowerCase() === tag);
    if (hit) return hit;
    const baseHit = locales.find((locale) => locale.split('-')[0].toLowerCase() === base);
    if (baseHit) return baseHit;
  }

  return null;
}

'use client';

import { useCallback, useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { localeCookieName, localeLabels, locales, type Locale } from '@/i18n/config';

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

function persistLocale(locale: Locale) {
  document.cookie = `${localeCookieName}=${locale}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`;
}

export function LocaleSwitcher() {
  const activeLocale = useLocale();
  const router = useRouter();
  const [pending, setPending] = useState<Locale | null>(null);

  // Keep the cookie in sync with whatever the server resolved, so a first-time
  // visitor gets a persisted locale without having to touch the switcher.
  useEffect(() => {
    persistLocale(activeLocale as Locale);
  }, [activeLocale]);

  const onChange = useCallback(
    (next: Locale) => {
      if (next === activeLocale) return;
      setPending(next);
      persistLocale(next);
      router.refresh();
    },
    [activeLocale, router]
  );

  useEffect(() => {
    if (pending && activeLocale === pending) setPending(null);
  }, [activeLocale, pending]);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {locales.map((locale) => {
          const active = locale === activeLocale;
          return (
            <button
              key={locale}
              type="button"
              onClick={() => onChange(locale)}
              aria-pressed={active}
              className={[
                'rounded-lg border px-3 py-1.5 text-sm transition-colors',
                active
                  ? 'border-sky-500 bg-sky-500/10 text-sky-600 dark:text-sky-400'
                  : 'border-zinc-300 text-zinc-600 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-600',
              ].join(' ')}
            >
              {localeLabels[locale]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

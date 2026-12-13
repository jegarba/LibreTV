import { getRequestConfig } from 'next-intl/server';
import { cookies, headers } from 'next/headers';
import { localeCookieName, matchAcceptLanguage, resolveLocale } from './config';

export default getRequestConfig(async () => {
  const store = await cookies();
  const cookieLocale = store.get(localeCookieName)?.value;

  // An explicit choice always wins; otherwise guess from the browser so a
  // first-time visitor is not dropped into a language they cannot read.
  const locale = cookieLocale
    ? resolveLocale(cookieLocale)
    : (matchAcceptLanguage((await headers()).get('accept-language')) ?? resolveLocale(null));

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});

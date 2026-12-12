import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';
import { localeCookieName, resolveLocale } from './config';

export default getRequestConfig(async () => {
  const store = await cookies();
  const locale = resolveLocale(store.get(localeCookieName)?.value);

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});

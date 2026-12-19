import type { Metadata } from 'next';

import content from '../../generated/content.public.json';
import { type Bilingual, type Lang, type PageKey, href, t } from './i18n';

/* Next ersetzt openGraph/twitter der Elternseite komplett, daher je Seite alles neu setzen. */
export function pageMetadata(
  page: PageKey,
  lang: Lang,
  title: Bilingual,
  description: Bilingual,
): Metadata {
  const url = href(page, lang);
  return {
    metadataBase: new URL(content.site.canonicalUrl),
    title: t(title, lang),
    description: t(description, lang),
    alternates: {
      canonical: url,
      languages: { de: href(page, 'de'), en: href(page, 'en') },
    },
    openGraph: {
      title: t(title, lang),
      description: t(description, lang),
      type: 'website',
      locale: lang === 'de' ? 'de_DE' : 'en_GB',
      url,
      images: [{ url: '/og.png', width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: t(title, lang),
      description: t(description, lang),
      images: ['/og.png'],
    },
  };
}

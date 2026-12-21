/* Zweisprachigkeit: Deutsch unter /, Englisch unter /en. Texte liegen als { de, en } in content.de.json. */

export type Lang = 'de' | 'en';
export type Bilingual = { de: string; en: string };
export type PageKey = 'home' | 'programme' | 'directions' | 'accommodation';

const paths: Record<PageKey, Record<Lang, string>> = {
  home: { de: '/', en: '/en' },
  programme: { de: '/programme', en: '/en/programme' },
  directions: { de: '/directions', en: '/en/directions' },
  accommodation: { de: '/accommodation', en: '/en/accommodation' },
};

export function href(page: PageKey, lang: Lang) {
  return paths[page][lang];
}

export function otherLang(lang: Lang): Lang {
  return lang === 'de' ? 'en' : 'de';
}

export function t(text: Bilingual, lang: Lang) {
  return text[lang];
}

/* Zahlen wie 1,2 km (deutsch) bzw. 1.2 km (englisch). */
export function formatNumber(value: number, lang: Lang) {
  return value.toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB');
}

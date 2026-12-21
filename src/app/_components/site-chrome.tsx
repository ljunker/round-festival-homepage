/* oxlint-disable next/no-html-link-for-pages -- Statischer Export: einfache Links statt next/link (dessen Prefetch dort fehlschlägt). */
/* Gemeinsame Bausteine aller Seiten: Flächen wie im Flyer, Kopfzeile mit Navigation und Sprachwechsel, Fußzeile. */
import content from '../../generated/content.public.json';
import { type Lang, type PageKey, href, otherLang, t } from '../_lib/i18n';

const { event, site, subpages } = content;
const navPages = ['programme', 'directions', 'accommodation'] as const;

export function PageShapes({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`page-shapes${compact ? ' page-shapes-compact' : ''}`}
      aria-hidden="true"
    >
      <svg
        className="coral-shape"
        viewBox="-3 -3 98.3 32.2"
        preserveAspectRatio="xMinYMin meet"
        focusable="false"
      >
        <path d="M -3,-3 H 92.71 L 94.98,10.92 C 95.83,14.79 94.27,17.15 90.30,18.00 L -3,29.20 Z" />
      </svg>
      {compact ? null : (
        <svg
          className="mint-shape"
          viewBox="136.5 10.22 14.5 77.55"
          preserveAspectRatio="xMaxYMin meet"
          focusable="false"
        >
          <path d="M 151,10.22 C 147.53,11.45 145.26,14.61 144.12,19.72 L 137.74,38.85 C 136.80,41.88 136.89,45.19 138.03,48.78 L 146.11,78.83 C 147.24,83.46 148.85,86.44 151,87.77 Z" />
        </svg>
      )}
    </div>
  );
}

export function SkipLink({ lang }: { lang: Lang }) {
  return (
    <a className="skip-link" href="#main-content">
      {t(subpages.skipLink, lang)}
    </a>
  );
}

export function SiteHeader({ lang, page }: { lang: Lang; page: PageKey }) {
  const switchTo = subpages.languageSwitch[lang];
  return (
    <header
      className={`site-header${page === 'home' ? ' site-header-home' : ''}`}
    >
      <div className="site-container header-inner">
        {page === 'home' ? (
          <p className="header-title">{t(event.eyebrow, lang)}</p>
        ) : (
          <a className="header-title" href={href('home', lang)}>
            {event.name}
            <span className="header-date"> · {t(event.dateLabel, lang)}</span>
          </a>
        )}
        <nav className="site-nav" aria-label={t(subpages.navLabel, lang)}>
          {navPages.map((key) => (
            <a
              key={key}
              href={href(key, lang)}
              aria-current={key === page ? 'page' : undefined}
            >
              {t(subpages[key].title, lang)}
            </a>
          ))}
          <a
            className="language-switch"
            href={href(page, otherLang(lang))}
            hrefLang={switchTo.lang}
            lang={switchTo.lang}
          >
            {switchTo.label}
          </a>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter({ lang, note }: { lang: Lang; note?: string }) {
  const legalLinks = [
    {
      label: { de: 'Impressum', en: 'Legal notice' },
      href: site.imprintHref as string | null,
    },
    {
      label: { de: 'Datenschutz', en: 'Privacy' },
      href: site.privacyHref as string | null,
    },
  ].filter(
    (link): link is { label: { de: string; en: string }; href: string } =>
      Boolean(link.href),
  );
  return (
    <footer className="site-footer">
      {note && <p className="footer-note">{note}</p>}
      <p>
        {event.name} · {t(event.dateLabel, lang)} · Hamburg
      </p>
      {legalLinks.length > 0 && (
        <p className="footer-links">
          {legalLinks.map((link) => (
            <a key={link.href} href={link.href}>
              {t(link.label, lang)}
            </a>
          ))}
        </p>
      )}
    </footer>
  );
}

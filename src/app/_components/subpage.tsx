import { type Lang, type PageKey } from '../_lib/i18n';
import { PageShapes, SiteFooter, SiteHeader, SkipLink } from './site-chrome';

/* Rahmen der Unterseiten: Kopfzeile, große Überschrift, Einleitung, Inhalt, Fußzeile. */
export function Subpage({
  lang,
  page,
  title,
  intro,
  footerNote,
  children,
}: {
  lang: Lang;
  page: PageKey;
  title: string;
  intro?: React.ReactNode;
  footerNote?: string;
  children?: React.ReactNode;
}) {
  return (
    <>
      <SkipLink lang={lang} />
      <PageShapes compact />
      <SiteHeader lang={lang} page={page} />

      <main
        id="main-content"
        className="site-container page-main subpage"
        tabIndex={-1}
      >
        <div className="subpage-intro">
          <h1 className="subpage-title">{title}</h1>
          {intro}
        </div>

        {children}

        <SiteFooter lang={lang} note={footerNote} />
      </main>
    </>
  );
}

/* oxlint-disable next/no-html-link-for-pages -- Statischer Export: einfache Links statt next/link (dessen Prefetch dort fehlschlägt). */
import type { Metadata } from 'next';

import content from '../../generated/content.public.json';
import { PageShapes, SiteHeader, SkipLink } from './site-chrome';

const { event, subpages } = content;

type SubpageContent = {
  path: string;
  metaTitle: string;
  metaDescription: string;
};

/* Next ersetzt openGraph/twitter der Elternseite komplett, daher alles neu setzen. */
export function subpageMetadata(page: SubpageContent): Metadata {
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    alternates: { canonical: page.path },
    openGraph: {
      title: page.metaTitle,
      description: page.metaDescription,
      type: 'website',
      locale: 'de_DE',
      url: page.path,
      images: [{ url: '/og.png', width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: page.metaTitle,
      description: page.metaDescription,
      images: ['/og.png'],
    },
  };
}

export type Bilingual = { de: string; en: string };

/* Deutscher Text, darunter die englische Fassung (für Gäste aus dem Ausland). */
export function BilingualText({
  text,
  className = 'info-text',
}: {
  text: Bilingual;
  className?: string;
}) {
  return (
    <div className={className}>
      <p>{text.de}</p>
      <p className="info-en" lang="en">
        {text.en}
      </p>
    </div>
  );
}

type SubpageProps = {
  eyebrow: string;
  eyebrowTranslation: string;
  title: string;
  titleTranslation: string;
  /* Zeigt „Informationen folgen“, solange die Seite noch keinen Inhalt hat. */
  pending?: boolean;
  intro?: Bilingual;
  children?: React.ReactNode;
};

/* Unterseite im Stil der Infoseite des Flyers (letzte Seite). */
export function Subpage({
  eyebrow,
  eyebrowTranslation,
  title,
  titleTranslation,
  pending = true,
  intro,
  children,
}: SubpageProps) {
  return (
    <>
      <SkipLink />
      <PageShapes mint={false} />

      <SiteHeader
        eyebrow={eyebrow}
        eyebrowTranslation={eyebrowTranslation}
        aside={
          <a className="festival-line" href="/">
            <span>{event.name}</span>
            <span>{subpages.festivalLine}</span>
          </a>
        }
      />

      <main
        id="main-content"
        className="site-container festival-page subpage"
        tabIndex={-1}
      >
        <p className="back-link-row back-link-row-top">
          <a className="back-link" href="/">
            ← {subpages.backLinkLabel}
          </a>
        </p>

        <section className="info-section" aria-labelledby="subpage-title">
          <p className="info-section-label">
            {eyebrow}
            <span lang="en" className="info-en-line">
              {eyebrowTranslation}
            </span>
          </p>
          <h1 id="subpage-title" className="info-section-title">
            {title}
            <span lang="en" className="info-en-line info-title-en">
              {titleTranslation}
            </span>
          </h1>
          {pending && (
            <p className="info-pending">
              {subpages.pendingText}
              <span lang="en" className="info-en-line">
                {subpages.pendingTextTranslation}
              </span>
            </p>
          )}
          {intro && (
            <BilingualText text={intro} className="info-text info-intro" />
          )}
        </section>

        {children}

        <p className="back-link-row">
          <a className="back-link" href="/">
            ← {subpages.backLinkLabel}
          </a>
        </p>

        <footer className="site-footer">
          <p>{event.name} · Hamburg</p>
        </footer>
      </main>
    </>
  );
}

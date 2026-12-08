/* Gemeinsame Bausteine aller Seiten: Flächen wie im Flyer und Eyebrow-Kopf. */

export function PageShapes({ mint = true }: { mint?: boolean }) {
  return (
    <div className="page-shapes" aria-hidden="true">
      <svg
        className="coral-shape"
        viewBox="-3 -3 98.3 32.2"
        preserveAspectRatio="xMinYMin meet"
        focusable="false"
      >
        <path d="M -3,-3 H 92.71 L 94.98,10.92 C 95.83,14.79 94.27,17.15 90.30,18.00 L -3,29.20 Z" />
      </svg>
      {mint ? (
        <svg
          className="mint-shape"
          viewBox="136.5 10.22 14.5 77.55"
          preserveAspectRatio="xMaxYMin meet"
          focusable="false"
        >
          <path d="M 151,10.22 C 147.53,11.45 145.26,14.61 144.12,19.72 L 137.74,38.85 C 136.80,41.88 136.89,45.19 138.03,48.78 L 146.11,78.83 C 147.24,83.46 148.85,86.44 151,87.77 Z" />
        </svg>
      ) : null}
    </div>
  );
}

export function SkipLink() {
  return (
    <a className="skip-link" href="#main-content">
      Zum Hauptinhalt
    </a>
  );
}

export function SiteHeader({
  eyebrow,
  eyebrowTranslation,
  aside,
}: {
  eyebrow: string;
  eyebrowTranslation: string;
  aside?: React.ReactNode;
}) {
  return (
    <header className="site-header" aria-label="Festival-Kopfbereich">
      <div className="site-container header-inner">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-main">{eyebrow}</span>
            <span className="eyebrow-translation" lang="en">
              {eyebrowTranslation}
            </span>
          </p>
          <span className="header-rule" aria-hidden="true" />
        </div>
        {aside}
      </div>
    </header>
  );
}

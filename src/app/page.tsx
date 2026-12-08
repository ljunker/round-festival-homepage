/* oxlint-disable next/no-img-element -- Local, dimensioned SVG/PNG assets preserve the supplied artwork. */
import { CalendarDays } from 'lucide-react';

import content from '../generated/content.public.json';

const { event, actions, organizations, organizationsTitle } = content;

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Zum Hauptinhalt
      </a>

      <div className="page-shapes" aria-hidden="true">
        <svg
          className="coral-shape"
          viewBox="-3 -3 98.3 32.2"
          preserveAspectRatio="xMinYMin meet"
          focusable="false"
        >
          <path d="M -3,-3 H 92.71 L 94.98,10.92 C 95.83,14.79 94.27,17.15 90.30,18.00 L -3,29.20 Z" />
        </svg>
        <svg
          className="mint-shape"
          viewBox="136.5 10.22 14.5 77.55"
          preserveAspectRatio="xMaxYMin meet"
          focusable="false"
        >
          <path d="M 151,10.22 C 147.53,11.45 145.26,14.61 144.12,19.72 L 137.74,38.85 C 136.80,41.88 136.89,45.19 138.03,48.78 L 146.11,78.83 C 147.24,83.46 148.85,86.44 151,87.77 Z" />
        </svg>
      </div>

      <header className="site-header" aria-label="Festival-Kopfbereich">
        <div className="site-container header-inner">
          <p className="eyebrow">
            <span className="eyebrow-main">{event.eyebrow}</span>
            <span className="eyebrow-translation" lang="en">
              {event.eyebrowTranslation}
            </span>
          </p>
          <span className="header-rule" aria-hidden="true" />
        </div>
      </header>

      <main
        id="main-content"
        className="site-container festival-page"
        tabIndex={-1}
      >
        <section className="festival-hero" aria-labelledby="festival-title">
          <h1
            id="festival-title"
            className="festival-title"
            aria-label={event.name}
          >
            <span className="festival-title-kicker">{event.titleLines[0]}</span>
            <span className="festival-title-main">
              {event.titleLines.slice(1).join(' ')}
            </span>
          </h1>

          <div className="date-stage">
            <img
              className="dancing-couple dancing-couple-left"
              src="/assets/tanzpaar-links.svg"
              alt=""
              aria-hidden="true"
              width="1545"
              height="1791"
            />
            <div className="date-stage-copy">
              <p className="festival-date">
                <time
                  dateTime={`${event.startDate}/${event.endDateInclusive}`}
                  aria-label={event.dateLabelAccessible}
                >
                  {event.dateLabel}
                </time>
              </p>
              <p className="festival-city">{event.cityLabel}</p>
            </div>
            <img
              className="dancing-couple dancing-couple-right"
              src="/assets/tanzpaar-rechts.svg"
              alt=""
              aria-hidden="true"
              width="1545"
              height="1791"
            />
          </div>
        </section>

        <section
          id="termin"
          className="event-card"
          aria-labelledby="event-venue"
        >
          <div className="event-card-copy">
            <h2 id="event-venue" className="event-venue">
              {event.location.name}
            </h2>
            <p className="event-address">{event.location.displayAddress}</p>
            <p className="event-status">{event.statusText}</p>
          </div>
          <a
            className="calendar-link"
            href={`/${actions.calendar.downloadName}`}
            download={actions.calendar.downloadName}
          >
            <CalendarDays aria-hidden="true" size={20} strokeWidth={2} />
            {actions.calendar.label}
          </a>
        </section>

        <div className="skyline">
          <img
            src="/assets/skyline-hamburg-lineart.svg"
            alt=""
            width="640"
            height="152"
          />
        </div>

        <section
          id="organisationen"
          className="organizations"
          aria-labelledby="organizations-title"
        >
          <h2 id="organizations-title" className="visually-hidden">
            {organizationsTitle}
          </h2>

          <div className="organization-grid">
            {organizations.map((organization) => (
              <article
                key={organization.id}
                className={`organization-card organization-card-${organization.id}`}
                aria-label={organization.name}
              >
                <img
                  className="organization-logo"
                  src={`/${organization.logo}`}
                  alt=""
                  width="156"
                  height="153"
                />
                <div className="organization-copy">
                  {organization.lines.map((line, index) => (
                    <p
                      key={line}
                      className={
                        index === organization.lines.length - 1
                          ? 'organization-meta'
                          : undefined
                      }
                    >
                      {line}
                    </p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <footer className="site-footer">
          <p>{event.name} · Hamburg</p>
        </footer>
      </main>
    </>
  );
}

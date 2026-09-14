/* oxlint-disable next/no-img-element -- Local, dimensioned SVG/PNG assets preserve the supplied artwork and responsive picture source. */
import { CalendarDays } from 'lucide-react';

import content from '../generated/content.public.json';

const { event, actions, organizations, organizationsTitle } = content;

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Zum Hauptinhalt
      </a>

      <header className="site-header" aria-label="Festival-Kopfbereich">
        <div className="coral-shape" aria-hidden="true" />
        <div className="site-container header-inner">
          <p className="save-the-date">{event.eyebrow}</p>
          <span className="header-rule" aria-hidden="true" />
        </div>
      </header>

      <main id="main-content" className="site-container festival-page" tabIndex={-1}>
        <section className="festival-hero" aria-labelledby="festival-title">
          <div className="hero-art" aria-hidden="true">
            <div className="turquoise-shape" />
            <img
              className="upper-butterfly"
              src="/assets/butterfly-multicolor.svg"
              alt=""
              width="202"
              height="147"
            />
            <img
              className="dancing-couple"
              src="/assets/dancing-couple.svg"
              alt=""
              width="232"
              height="289"
            />
          </div>

          <div className="hero-copy">
            <h1 id="festival-title" className="festival-title" aria-label={event.name}>
              <span className="festival-title-kicker">{event.titleLines[0]}</span>
              <span className="festival-title-line">{event.titleLines[1]}</span>
              <span className="festival-title-line">{event.titleLines[2]}</span>
            </h1>
            <p className="festival-city">{event.cityLabel}</p>
          </div>
        </section>

        <section id="termin" className="event-card" aria-labelledby="event-date">
          <div className="event-card-copy">
            <h2 id="event-date" className="event-date">
              {event.dateLabel}
            </h2>
            <p className="event-venue">{event.location.name}</p>
            <p className="event-address">{event.location.displayAddress}</p>
            <p className="event-status">{event.statusText}</p>
            <img
              className="card-butterfly"
              src="/assets/butterfly-subtle.svg"
              alt=""
              aria-hidden="true"
              width="136"
              height="107"
            />
            <a
              className="calendar-link"
              href={`/${actions.calendar.downloadName}`}
              download={actions.calendar.downloadName}
            >
              <CalendarDays aria-hidden="true" size={20} strokeWidth={2} />
              {actions.calendar.label}
            </a>
          </div>
        </section>

        <picture className="skyline">
          <source media="(max-width: 479px)" srcSet="/assets/skyline-compact.svg" />
          <img src="/assets/skyline.svg" alt="" width="1512" height="304" />
        </picture>

        <section id="organisationen" className="organizations" aria-labelledby="organizations-title">
          <h2 id="organizations-title" className="section-title">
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
                      className={index === organization.lines.length - 1 ? 'organization-meta' : undefined}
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

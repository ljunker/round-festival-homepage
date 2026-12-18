/* oxlint-disable next/no-img-element -- Local, dimensioned SVG/PNG assets preserve the supplied artwork. */
/* oxlint-disable next/no-html-link-for-pages -- Statischer Export: einfache Links statt next/link (dessen Prefetch dort fehlschlägt). */
import { CalendarDays } from 'lucide-react';

import content from '../generated/content.public.json';
import { PageShapes, SiteHeader, SkipLink } from './_components/site-chrome';

const { event, actions, organizations, organizationsTitle, subpages } = content;
const infoPages = [subpages.directions, subpages.accommodation];

export default function Home() {
  return (
    <>
      <SkipLink />
      <PageShapes />
      <SiteHeader
        eyebrow={event.eyebrow}
        eyebrowTranslation={event.eyebrowTranslation}
      />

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
            <nav className="event-links" aria-label={subpages.navLabel}>
              {infoPages.map((info) => (
                <a key={info.path} className="event-link" href={info.path}>
                  {info.navLabel.de}
                  <span lang="en">/{info.navLabel.en}</span>
                </a>
              ))}
            </nav>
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

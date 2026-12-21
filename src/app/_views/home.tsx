/* oxlint-disable next/no-img-element -- Local, dimensioned SVG/PNG assets preserve the supplied artwork. */
/* oxlint-disable next/no-html-link-for-pages -- Statischer Export: einfache Links statt next/link (dessen Prefetch dort fehlschlägt). */
import content from '../../generated/content.public.json';
import {
  PageShapes,
  SiteFooter,
  SiteHeader,
  SkipLink,
} from '../_components/site-chrome';
import { type Lang, href, t } from '../_lib/i18n';

const { event, actions, organizations, organizationsTitle, subpages } = content;
const infoPages = ['programme', 'directions', 'accommodation'] as const;

export function HomePage({ lang }: { lang: Lang }) {
  return (
    <>
      <SkipLink lang={lang} />
      <PageShapes />
      <SiteHeader lang={lang} page="home" />

      <main
        id="main-content"
        className="site-container page-main"
        tabIndex={-1}
      >
        <section className="festival-hero" aria-labelledby="festival-title">
          <h1 id="festival-title" className="festival-title">
            <span className="festival-title-kicker">{event.titleLines[0]}</span>
            <span className="festival-title-main">
              {event.titleLines.slice(1).join(' ')}
            </span>
          </h1>

          <div className="date-stage">
            <img
              className="dancing-couple"
              src="/assets/tanzpaar-links.svg"
              alt=""
              width="1545"
              height="1791"
            />
            <div className="date-stage-copy">
              <p className="festival-date">
                <time
                  dateTime={`${event.startDate}/${event.endDateInclusive}`}
                  aria-label={t(event.dateLabelAccessible, lang)}
                >
                  {t(event.dateLabel, lang)}
                </time>
              </p>
              <p className="festival-city">{event.cityLabel}</p>
            </div>
            <img
              className="dancing-couple"
              src="/assets/tanzpaar-rechts.svg"
              alt=""
              width="1545"
              height="1791"
            />
          </div>
        </section>

        <section className="event-card" aria-labelledby="event-venue">
          <div className="event-card-copy">
            <h2 id="event-venue" className="event-venue">
              {event.location.name}
            </h2>
            <p className="event-address">{event.location.displayAddress}</p>
            <p className="event-status">{t(event.statusText, lang)}</p>
            <p className="event-links">
              {infoPages.map((key) => (
                <a key={key} href={href(key, lang)}>
                  {t(subpages[key].homeLinkLabel, lang)}
                </a>
              ))}
            </p>
          </div>
          <a
            className="calendar-link"
            href={`/${actions.calendar.downloadName}`}
            download={actions.calendar.downloadName}
          >
            {t(actions.calendar.label, lang)}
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
          className="organizations"
          aria-labelledby="organizations-title"
        >
          <h2 id="organizations-title" className="organizations-title">
            {t(organizationsTitle, lang)}
          </h2>
          <ul className="organization-list">
            {organizations.map((organization) => (
              <li
                key={organization.id}
                className={`organization organization-${organization.id}`}
              >
                <img
                  className="organization-logo"
                  src={`/${organization.logo}`}
                  alt=""
                  width="156"
                  height="153"
                />
                <p>
                  <strong>{organization.shortName}</strong>
                  <br />
                  {t(organization.description, lang)}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <SiteFooter lang={lang} />
      </main>
    </>
  );
}

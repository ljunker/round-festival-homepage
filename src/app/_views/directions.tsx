import { ExternalLink } from 'lucide-react';
import content from '../../generated/content.public.json';
import { Subpage } from '../_components/subpage';
import { Tabs } from '../_components/tabs';
import { Journey, LineBadge, type JourneyStep } from '../_components/transit';
import { type Lang, t } from '../_lib/i18n';

const { event } = content;
const page = content.subpages.directions;
const { ui } = page;

export function DirectionsPage({ lang }: { lang: Lang }) {
  return (
    <Subpage
      lang={lang}
      page="directions"
      title={t(page.title, lang)}
      footerNote={`${t(page.tickets, lang)}. ${t(page.note, lang)}.`}
      intro={
        <>
          <p className="lead-address">
            {event.location.name}, {event.location.displayAddress}
          </p>
          <p className="lead">{t(page.intro, lang)}</p>
          <p className="map-links">
            {t(page.mapLabel, lang)}:{' '}
            {page.mapLinks.map((link, index) => (
              <span key={link.href}>
                {index > 0 && ' · '}
                <a href={link.href} target="_blank" rel="noopener noreferrer">
                  {t(link.label, lang)}
                  <ExternalLink className="external-icon" aria-hidden="true" size={12} />
                  <span className="sr-only"> ({t(ui.newTab, lang)})</span>
                </a>
              </span>
            ))}
          </p>
        </>
      }
    >
      <section className="routes" aria-labelledby="routes-title">
        <h2 id="routes-title" className="section-title">
          {t(page.routesHeading, lang)}
        </h2>
        <Tabs
          label={t(page.routesHeading, lang)}
          tabs={page.routes.map((route) => ({
            id: route.id,
            label: t(route.tab, lang),
            panel: (
              <>
                <div className="route-options">
                  {route.options.map((option) => (
                    <div key={option.title.de} className="route-option">
                      <h3>
                        {t(option.title, lang)}
                        {option.total && (
                          <span className="route-total">
                            , {t(ui.about, lang)} {option.total}{' '}
                            {t(ui.minutes, lang)}
                          </span>
                        )}
                      </h3>
                      <Journey
                        steps={option.steps as JourneyStep[]}
                        ui={ui}
                        lang={lang}
                      />
                    </div>
                  ))}
                </div>
                {'facts' in route && route.facts && (
                  <p className="route-note">
                    {route.facts.map((fact, index) => (
                      <span key={fact.label.de}>
                        {index > 0 && ' '}
                        <strong>{t(fact.label, lang)}:</strong>{' '}
                        {t(fact.value, lang)}.
                      </span>
                    ))}
                  </p>
                )}
                {'hint' in route && route.hint && (
                  <p className="route-note">{t(route.hint, lang)}</p>
                )}
              </>
            ),
          }))}
        />
      </section>

      <div className="directions-extra">
        <section className="timetable" aria-labelledby="timetable-title">
          <h2 id="timetable-title" className="section-title">
            {t(page.timetable.heading, lang)}
          </h2>
          <div className="table-scroll">
            <table>
              <caption>{t(page.timetable.caption, lang)}</caption>
              <thead>
                <tr>
                  <th scope="col">{t(ui.line, lang)}</th>
                  <th scope="col">{t(ui.route, lang)}</th>
                  {page.timetable.days.map((day) => (
                    <th key={day.de} scope="col" className="numeric">
                      {t(day, lang).split(' ')[0]}
                      <span className="day-date">
                        {' '}
                        {t(day, lang).split(' ').slice(1).join(' ')}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {page.timetable.rows.map((row) => (
                  <tr key={row.line}>
                    <td>
                      <LineBadge mode={row.mode} line={row.line} />
                    </td>
                    <td>{row.route}</td>
                    {row.every.map((minutes, index) => (
                      <td key={index} className="numeric">
                        {minutes}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="night" className="night" aria-labelledby="night-title">
          <h2 id="night-title" className="section-title">
            {t(page.night.heading, lang)}
          </h2>
          <ul>
            {page.night.items.map((item) => (
              <li key={item.de}>{t(item, lang)}</li>
            ))}
          </ul>
        </section>
      </div>
    </Subpage>
  );
}

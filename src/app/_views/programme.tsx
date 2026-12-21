/* Programm wie im Programm-Flyer: je Tag zwei Hallen nebeneinander, Farbbalken für das Niveau. */
import type { CSSProperties } from 'react';

import content from '../../generated/content.public.json';
import { Subpage } from '../_components/subpage';
import { type Bilingual, type Lang, formatNumber, t } from '../_lib/i18n';

const page = content.subpages.programme;
const { ui } = page;
const flyer = content.actions.flyer;

type HallId = 'hall1' | 'hall2';
type Session = {
  hall: HallId | 'both';
  start: string;
  end: string;
  level: string;
  kind?: 'break' | 'closed';
  title?: string;
  detail?: string;
  footnote?: boolean;
};
type Day = {
  date: string;
  dateLabel: string;
  weekday: Bilingual;
  hours: string;
  sessions: Session[];
  footnote?: Bilingual;
};

const halls = page.halls as { id: HallId; label: Bilingual; phases: string }[];
const levels = page.levels;
const column: Record<Session['hall'], string> = {
  hall1: '1',
  hall2: '2',
  both: '1 / -1',
};

function levelLabel(id: string, lang: Lang) {
  const level = levels.find((entry) => entry.id === id);
  return level ? t(level.label, lang) : id;
}

function hallLabel(id: Session['hall'], lang: Lang) {
  if (id === 'both') return t(ui.bothHalls, lang);
  const hall = halls.find((entry) => entry.id === id);
  return hall ? t(hall.label, lang) : id;
}

function timeOf(date: string, time: string) {
  return `${date}T${time}`;
}

function SessionItem({
  session,
  day,
  rows,
  lang,
}: {
  session: Session;
  day: Day;
  rows: string[];
  lang: Lang;
}) {
  const title =
    session.kind === 'break'
      ? t(ui.break, lang)
      : session.kind === 'closed'
        ? t(ui.closed, lang)
        : session.title;
  /* Zeilen des Rasters sind alle Anfangs- und Endzeiten des Tages. */
  const style = {
    gridColumn: column[session.hall],
    gridRow: `${rows.indexOf(session.start) + 1} / ${rows.indexOf(session.end) + 1}`,
  } as CSSProperties;
  const classes = [
    'session',
    `level-${session.level}`,
    session.kind ? `session-${session.kind}` : '',
    session.hall === 'both' ? 'session-both' : '',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <li className={classes} style={style}>
      <p className="session-title">
        {title}
        {session.footnote && <span aria-hidden="true">*</span>}
      </p>
      <p className="session-meta">
        <span className="sr-only">{hallLabel(session.hall, lang)} · </span>
        <time dateTime={timeOf(day.date, session.start)}>{session.start}</time>–
        <time dateTime={timeOf(day.date, session.end)}>{session.end}</time>
        {session.detail && ` · ${session.detail}`}
        {!session.kind && session.level !== 'ungraded' && (
          <span className="sr-only">
            {' '}
            · {t(ui.level, lang)}: {levelLabel(session.level, lang)}
          </span>
        )}
        {session.footnote && day.footnote && (
          <span className="sr-only"> · {t(day.footnote, lang)}</span>
        )}
      </p>
    </li>
  );
}

function ProgrammeDay({ day, lang }: { day: Day; lang: Lang }) {
  const rows = [
    ...new Set(day.sessions.flatMap((session) => [session.start, session.end])),
  ].sort();
  /* Reihenfolge im HTML: nach Uhrzeit, bei gleicher Zeit Halle 1 vor Halle 2. */
  const sessions = [...day.sessions].sort(
    (a, b) => a.start.localeCompare(b.start) || a.hall.localeCompare(b.hall),
  );
  const id = `day-${day.date}`;
  return (
    <section className="programme-day" aria-labelledby={id}>
      <h2 id={id} className="programme-day-title">
        <span className="programme-day-weekday">
          {t(day.weekday, lang)} · {day.hours}
        </span>
        <span className="programme-day-date">
          <time dateTime={day.date}>{day.dateLabel}</time>
        </span>
      </h2>
      {/* Auf schmalen Bildschirmen seitlich scrollbar (Browser machen solche Bereiche selbst per Tastatur erreichbar). */}
      <div className="programme-scroll">
        <div className="programme-table">
          <div className="programme-halls" aria-hidden="true">
            {halls.map((hall) => (
              <p key={hall.id}>
                {t(hall.label, lang)} · {hall.phases}
              </p>
            ))}
          </div>
          <ol className="programme-grid">
            {sessions.map((session) => (
              <SessionItem
                key={`${session.hall}-${session.start}`}
                session={session}
                day={day}
                rows={rows}
                lang={lang}
              />
            ))}
          </ol>
        </div>
      </div>
      {day.footnote && (
        <p className="programme-footnote">
          <span aria-hidden="true">* </span>
          {t(day.footnote, lang)}
        </p>
      )}
    </section>
  );
}

export function ProgrammePage({ lang }: { lang: Lang }) {
  const { prices } = page;
  return (
    <Subpage
      lang={lang}
      page="programme"
      title={t(page.title, lang)}
      intro={
        <>
          <p className="lead">{t(page.intro, lang)}</p>
          {flyer.published && flyer.href && (
            <p className="programme-pdf">
              <a className="calendar-link" href={flyer.href}>
                {t(flyer.label, lang)}
              </a>
              <span className="programme-pdf-note">
                {t(page.pdfNote, lang)}
              </span>
            </p>
          )}
        </>
      }
    >
      {(page.days as Day[]).map((day) => (
        <ProgrammeDay key={day.date} day={day} lang={lang} />
      ))}

      <section className="programme-legend" aria-labelledby="levels-title">
        <h2 id="levels-title" className="programme-small-title">
          {t(ui.level, lang)}
        </h2>
        <ul>
          {levels.map((level) => (
            <li key={level.id} className={`level-${level.id}`}>
              {t(level.label, lang)}
            </li>
          ))}
        </ul>
      </section>

      <section className="programme-prices" aria-labelledby="prices-title">
        <h2 id="prices-title" className="programme-small-title">
          {t(prices.heading, lang)}
        </h2>
        <p className="programme-prices-note">{t(prices.note, lang)}</p>
        <ul>
          {prices.items.map((item) => (
            <li key={item.label.de}>
              <p>
                {t(item.label, lang)}
                {'detail' in item && item.detail && (
                  <span className="programme-price-detail">{item.detail}</span>
                )}
              </p>
              <p className="numeric">{formatNumber(item.euros, lang)} €</p>
            </li>
          ))}
        </ul>
      </section>
    </Subpage>
  );
}

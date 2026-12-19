/* oxlint-disable next/no-html-link-for-pages -- Statischer Export: einfache Links statt next/link (dessen Prefetch dort fehlschlägt). */
import content from '../../generated/content.public.json';
import { Subpage } from '../_components/subpage';
import { LineBadge } from '../_components/transit';
import { type Bilingual, type Lang, formatNumber, href, t } from '../_lib/i18n';

const page = content.subpages.accommodation;
const { ui } = page;

type Hotel = (typeof page.groups)[number]['hotels'][number] & {
  note?: Bilingual;
};

function HotelRow({ hotel, lang }: { hotel: Hotel; lang: Lang }) {
  const { transit } = hotel;
  return (
    <li className="hotel">
      <div className="hotel-name">
        <a href={hotel.href} rel="noopener">
          {hotel.name}
        </a>
        <p className="hotel-address">
          {hotel.street}, {hotel.postalCode} Hamburg-{hotel.district}
        </p>
        {hotel.note && <p className="hotel-note">{t(hotel.note, lang)}</p>}
      </div>
      <p className="hotel-distance">
        <strong>
          {formatNumber(hotel.km, lang)} {t(ui.km, lang)}
        </strong>
        <br />
        {hotel.walkMinutes !== null
          ? `${hotel.walkMinutes} ${t(ui.walk, lang)}`
          : `${hotel.driveMinutes} ${t(ui.drive, lang)}`}
      </p>
      {transit && (
        <p className="hotel-transit">
          {t(ui.transit, lang)} {transit.from}:{' '}
          {transit.lines.map((line) => (
            <span key={`${line.mode}-${line.line}`}>
              <LineBadge mode={line.mode} line={line.line} />{' '}
            </span>
          ))}
          <br />
          <span className="hotel-transit-time">
            {transit.minutes} {t(ui.toHall, lang)}
          </span>
        </p>
      )}
    </li>
  );
}

export function AccommodationPage({ lang }: { lang: Lang }) {
  return (
    <Subpage
      lang={lang}
      page="accommodation"
      title={t(page.title, lang)}
      footerNote={`${t(page.note, lang)}.`}
      intro={<p className="lead">{t(page.intro, lang)}</p>}
    >
      {page.groups.map((group) => (
        <section
          key={group.id}
          className="hotel-group"
          aria-labelledby={`${group.id}-title`}
        >
          <h2 id={`${group.id}-title`} className="section-title">
            {t(group.heading, lang)}
          </h2>
          <ul className="hotel-list">
            {group.hotels.map((hotel) => (
              <HotelRow key={hotel.name} hotel={hotel as Hotel} lang={lang} />
            ))}
          </ul>
        </section>
      ))}

      <section className="city-tip" aria-labelledby="city-tip-title">
        <h2 id="city-tip-title" className="section-title">
          {t(page.cityTipHeading, lang)}
        </h2>
        <p>
          {t(page.cityTip, lang)}{' '}
          <a href={href('directions', lang)}>
            {t(page.directionsLinkLabel, lang)}
          </a>
        </p>
      </section>
    </Subpage>
  );
}

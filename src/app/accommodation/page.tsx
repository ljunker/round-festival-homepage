/* oxlint-disable next/no-html-link-for-pages -- Statischer Export: einfache Links statt next/link (dessen Prefetch dort fehlschlägt). */
import type { Metadata } from 'next';

import content from '../../generated/content.public.json';
import {
  BilingualText,
  Subpage,
  subpageMetadata,
} from '../_components/subpage';

const page = content.subpages.accommodation;
const directions = content.subpages.directions;

export const metadata: Metadata = subpageMetadata(page);

export default function AccommodationPage() {
  return (
    <Subpage
      eyebrow={page.eyebrow}
      eyebrowTranslation={page.eyebrowTranslation}
      title={page.title}
      titleTranslation={page.titleTranslation}
      intro={page.intro}
      pending={false}
    >
      {page.groups.map((group) => (
        <section
          key={group.id}
          className="info-section info-section-wide"
          aria-labelledby={`${group.id}-title`}
        >
          <h2 id={`${group.id}-title`} className="info-section-label">
            {group.heading.de}
            <span lang="en" className="info-en-line">
              {group.heading.en}
            </span>
          </h2>
          <ul className="hotel-list">
            {group.hotels.map((hotel) => (
              <li key={hotel.name} className="hotel-item">
                <h3 className="hotel-name">
                  <a href={hotel.href} rel="noopener">
                    {hotel.name}
                  </a>
                </h3>
                <p className="hotel-address">
                  {hotel.street} · {hotel.postalCode} Hamburg-{hotel.district}
                </p>
                <p className="hotel-distance">
                  {hotel.distance.de}
                  <span className="info-en info-en-line" lang="en">
                    {hotel.distance.en}
                  </span>
                </p>
                <BilingualText
                  text={hotel.note}
                  className="info-text hotel-note"
                />
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="info-section">
        <BilingualText text={page.note} className="info-text info-note" />
        <p className="info-more">
          <a className="info-link" href={directions.path}>
            → {page.directionsLinkLabel.de}
            <span lang="en" className="info-en-line">
              {page.directionsLinkLabel.en}
            </span>
          </a>
        </p>
      </section>
    </Subpage>
  );
}

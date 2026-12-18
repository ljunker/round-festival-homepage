import type { Metadata } from 'next';

import content from '../../generated/content.public.json';
import {
  BilingualText,
  Subpage,
  subpageMetadata,
} from '../_components/subpage';

const { event } = content;
const page = content.subpages.directions;
const { location } = event;

export const metadata: Metadata = subpageMetadata(page);

export default function DirectionsPage() {
  return (
    <Subpage
      eyebrow={page.eyebrow}
      eyebrowTranslation={page.eyebrowTranslation}
      title={page.title}
      titleTranslation={page.titleTranslation}
      intro={page.intro}
      pending={false}
    >
      <section className="info-section" aria-labelledby="venue-title">
        <p className="info-section-label">
          {page.venueHeading}
          <span lang="en">/{page.venueHeadingTranslation}</span>
        </p>
        <h2 id="venue-title" className="info-section-title">
          {location.name}
        </h2>
        <address className="info-address">
          {location.street} {location.houseNumber}
          <br />
          {location.postalCode} {location.city}-{location.district}
        </address>
        <ul
          className="link-list"
          aria-label={`${page.mapLinksHeading} / ${page.mapLinksHeadingTranslation}`}
        >
          {page.mapLinks.map((link) => (
            <li key={link.href}>
              <a className="info-link" href={link.href} rel="noopener">
                {link.label.de}
                <span lang="en"> · {link.label.en}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {page.sections.map((section) => (
        <section
          key={section.id}
          className="info-section"
          aria-labelledby={`${section.id}-title`}
        >
          <h2 id={`${section.id}-title`} className="info-section-label">
            {section.heading.de}
            <span lang="en">/{section.heading.en}</span>
          </h2>
          <ul className="info-list">
            {section.items.map((item) => (
              <li key={item.de}>
                <BilingualText text={item} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="info-section">
        <BilingualText text={page.note} className="info-text info-note" />
      </section>
    </Subpage>
  );
}

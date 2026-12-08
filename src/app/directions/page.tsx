import type { Metadata } from 'next';

import content from '../../generated/content.public.json';
import { Subpage, subpageMetadata } from '../_components/subpage';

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
      </section>
    </Subpage>
  );
}

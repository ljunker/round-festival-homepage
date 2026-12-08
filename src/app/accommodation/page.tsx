import type { Metadata } from 'next';

import content from '../../generated/content.public.json';
import { Subpage, subpageMetadata } from '../_components/subpage';

const page = content.subpages.accommodation;

export const metadata: Metadata = subpageMetadata(page);

export default function AccommodationPage() {
  return (
    <Subpage
      eyebrow={page.eyebrow}
      eyebrowTranslation={page.eyebrowTranslation}
      title={page.title}
      titleTranslation={page.titleTranslation}
    />
  );
}

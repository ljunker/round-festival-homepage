import type { Metadata } from 'next';

import content from '../../../../generated/content.public.json';
import { pageMetadata } from '../../../_lib/metadata';
import { AccommodationPage } from '../../../_views/accommodation';

const page = content.subpages.accommodation;

export const metadata: Metadata = pageMetadata(
  'accommodation',
  'en',
  page.metaTitle,
  page.metaDescription,
);

export default function Page() {
  return <AccommodationPage lang="en" />;
}

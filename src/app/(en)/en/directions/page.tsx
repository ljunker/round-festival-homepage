import type { Metadata } from 'next';

import content from '../../../../generated/content.public.json';
import { pageMetadata } from '../../../_lib/metadata';
import { DirectionsPage } from '../../../_views/directions';

const page = content.subpages.directions;

export const metadata: Metadata = pageMetadata(
  'directions',
  'en',
  page.metaTitle,
  page.metaDescription,
);

export default function Page() {
  return <DirectionsPage lang="en" />;
}

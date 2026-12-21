import type { Metadata } from 'next';

import content from '../../../../generated/content.public.json';
import { pageMetadata } from '../../../_lib/metadata';
import { ProgrammePage } from '../../../_views/programme';

const page = content.subpages.programme;

export const metadata: Metadata = pageMetadata(
  'programme',
  'en',
  page.metaTitle,
  page.metaDescription,
);

export default function Page() {
  return <ProgrammePage lang="en" />;
}

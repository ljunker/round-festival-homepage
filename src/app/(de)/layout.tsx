import type { Metadata } from 'next';

import content from '../../generated/content.public.json';
import { RootDocument } from '../_components/root-document';
import { pageMetadata } from '../_lib/metadata';

export const metadata: Metadata = pageMetadata(
  'home',
  'de',
  content.site.title,
  content.site.description,
);

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument lang="de">{children}</RootDocument>;
}

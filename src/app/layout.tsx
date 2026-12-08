import type { CSSProperties } from 'react';
import type { Metadata } from 'next';

import content from '../generated/content.public.json';
import tokens from '../design-tokens.json';
import './globals.css';

const publicContent = content;

export const metadata: Metadata = {
  metadataBase: new URL(publicContent.site.canonicalUrl),
  title: publicContent.site.title,
  description: publicContent.site.description,
  alternates: { canonical: '/' },
  openGraph: {
    title: publicContent.site.title,
    description: publicContent.site.description,
    type: 'website',
    locale: 'de_DE',
    url: '/',
    images: [{ url: '/og.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: publicContent.site.title,
    description: publicContent.site.description,
    images: ['/og.png'],
  },
};

const theme = {
  '--festival-background': tokens.colors.background,
  '--festival-blue': tokens.colors.primaryBlue,
  '--festival-coral': tokens.colors.coral,
  '--festival-turquoise': tokens.colors.turquoise,
  '--festival-teal': tokens.colors.teal,
  '--festival-on-teal': tokens.colors.onTeal,
  '--festival-secondary': tokens.colors.secondaryText,
  '--festival-border': tokens.colors.borderSubtle,
  '--festival-ecta-border': tokens.colors.ectaBorder,
  '--festival-ecta-secondary': tokens.colors.ectaSecondary,
  '--festival-wave': tokens.colors.wave,
} as CSSProperties;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={publicContent.locale}>
      <body style={theme}>{children}</body>
    </html>
  );
}

import type { CSSProperties } from 'react';

import tokens from '../../design-tokens.json';
import type { Lang } from '../_lib/i18n';
import '../globals.css';

const theme = {
  '--festival-background': tokens.colors.background,
  '--festival-blue': tokens.colors.primaryBlue,
  '--festival-blue-dark': tokens.colors.primaryBlueDark,
  '--festival-coral': tokens.colors.coral,
  '--festival-turquoise': tokens.colors.turquoise,
  '--festival-teal': tokens.colors.teal,
  '--festival-on-teal': tokens.colors.onTeal,
  '--festival-secondary': tokens.colors.secondaryText,
  '--festival-border': tokens.colors.borderSubtle,
  '--festival-wave': tokens.colors.wave,
  '--festival-break': tokens.colors.breakBackground,
  '--level-beginner': tokens.levels.beginner,
  '--level-intermediate': tokens.levels.intermediate,
  '--level-expert': tokens.levels.expert,
  '--level-ungraded': tokens.levels.ungraded,
} as CSSProperties;

/* Gemeinsames HTML-Gerüst der deutschen und englischen Seiten (je eigenes Root-Layout wegen lang). */
export function RootDocument({
  lang,
  children,
}: {
  lang: Lang;
  children: React.ReactNode;
}) {
  return (
    <html lang={lang}>
      <body style={theme}>{children}</body>
    </html>
  );
}

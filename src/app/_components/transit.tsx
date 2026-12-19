import { type Bilingual, type Lang, t } from '../_lib/i18n';

/* Linienfarben angelehnt an die Haltestellenschilder im hvv. */
const lineColors: Record<string, string> = {
  U1: '#0072bc',
  U2: '#e2021b',
  U3: '#ffdd00',
  U4: '#0098a1',
  S1: '#009252',
};

function lineColor(mode: string, line: string) {
  if (lineColors[line]) return lineColors[line];
  if (mode === 'sbahn') return '#009252';
  if (mode === 'ubahn') return '#1d488b';
  return '#e2001a';
}

/* Liniennummer im Stil der Haltestellenschilder. */
export function LineBadge({ mode, line }: { mode: string; line: string }) {
  return (
    <span
      className={`line-badge${mode === 'sbahn' ? ' line-badge-round' : ''}`}
      style={{
        backgroundColor: lineColor(mode, line),
        color: line === 'U3' ? '#1d1d1b' : '#ffffff',
      }}
    >
      {mode === 'metrobus' ? `M${line}` : line}
    </span>
  );
}

export type JourneyStep = {
  mode: string;
  line?: string;
  from?: string;
  to: string;
  direction?: string;
  minutes: number | null;
  alt?: Bilingual;
  turn?: string;
};

export type JourneyUi = {
  towards: Bilingual;
  minutes: Bilingual;
  walkTo: Bilingual;
  to: Bilingual;
  from: Bilingual;
  turns: Record<string, Bilingual>;
};

/* Fahrtverlauf als nummerierte Liste: Linie, Richtung, Ziel und Fahrzeit je Abschnitt. */
export function Journey({
  steps,
  ui,
  lang,
}: {
  steps: JourneyStep[];
  ui: JourneyUi;
  lang: Lang;
}) {
  return (
    <ol className="journey">
      {steps.map((step, index) => (
        <li key={index}>
          {step.line ? (
            <>
              <LineBadge mode={step.mode} line={step.line} />{' '}
              {index === 0 && step.from && (
                <>
                  {t(ui.from, lang)} {step.from},{' '}
                </>
              )}
              {step.direction && (
                <>
                  {t(ui.towards, lang)} {step.direction},{' '}
                </>
              )}
              {t(ui.to, lang)} <strong>{step.to}</strong>
            </>
          ) : step.turn ? (
            <>
              {t(ui.turns[step.turn], lang)} <strong>{step.to}</strong>
            </>
          ) : (
            <>
              {t(ui.walkTo, lang)} <strong>{step.to}</strong>
            </>
          )}
          {step.minutes !== null && (
            <span className="journey-minutes">
              , {step.minutes} {t(ui.minutes, lang)}
            </span>
          )}
          {step.alt && <span className="journey-alt">{t(step.alt, lang)}</span>}
        </li>
      ))}
    </ol>
  );
}

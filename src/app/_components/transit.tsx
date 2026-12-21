import {
  ArrowUp,
  ArrowUpLeft,
  ArrowUpRight,
  Bus,
  Car,
  CornerUpLeft,
  CornerUpRight,
  Flag,
  Footprints,
  TrainFront,
} from 'lucide-react';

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
  walk: Bilingual;
  turns: Record<string, Bilingual>;
};

const turnIcons = {
  exit: ArrowUpRight,
  'keep-left': ArrowUpLeft,
  straight: ArrowUp,
  left: CornerUpLeft,
  right: CornerUpRight,
  arrive: Flag,
} as const;

function StepIcon({ step }: { step: JourneyStep }) {
  const Icon = step.turn
    ? (turnIcons[step.turn as keyof typeof turnIcons] ?? Car)
    : step.mode === 'walk'
      ? Footprints
      : step.mode === 'ubahn' || step.mode === 'sbahn'
        ? TrainFront
        : step.mode === 'car'
          ? Car
          : Bus;
  return <Icon aria-hidden="true" size={16} strokeWidth={2} />;
}

/* Kleiner Fahrplan als senkrechte Zeitleiste: Linie, Richtung, Ziel und Fahrzeit je Abschnitt. */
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
      {steps.map((step, index) => {
        const color = step.line ? lineColor(step.mode, step.line) : undefined;
        return (
          <li
            key={index}
            className={`journey-step${step.line ? ' journey-step-transit' : ''}`}
            style={
              color ? ({ '--line': color } as React.CSSProperties) : undefined
            }
          >
            <span className="journey-icon">
              <StepIcon step={step} />
            </span>
            <div className="journey-body">
              <p className="journey-head">
                {step.line ? (
                  <>
                    <LineBadge mode={step.mode} line={step.line} />
                    {step.direction && (
                      <span className="journey-direction">
                        {t(ui.towards, lang)} {step.direction}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="journey-label">
                    {step.turn
                      ? t(ui.turns[step.turn], lang)
                      : t(ui.walk, lang)}
                  </span>
                )}
              </p>
              <p className="journey-route">
                {step.from && (
                  <>
                    <span className="journey-from">{step.from}</span>{' '}
                    <span aria-hidden="true" className="journey-from">
                      →
                    </span>{' '}
                  </>
                )}
                <strong>{step.to}</strong>
              </p>
              {step.alt && <p className="journey-alt">{t(step.alt, lang)}</p>}
            </div>
            {step.minutes !== null && (
              <span className="journey-minutes">
                {step.minutes} {t(ui.minutes, lang)}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

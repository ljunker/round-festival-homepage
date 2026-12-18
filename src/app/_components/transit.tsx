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

import { cn } from '../_lib/utils';

export type Mode = 'bus' | 'metrobus' | 'ubahn' | 'sbahn' | 'walk' | 'car';

/* Linienfarben angelehnt an die Haltestellenschilder im hvv. */
const lineColors: Record<string, { bg: string; fg: string }> = {
  U1: { bg: '#0072bc', fg: '#ffffff' },
  U2: { bg: '#e2021b', fg: '#ffffff' },
  U3: { bg: '#ffdd00', fg: '#1d1d1b' },
  U4: { bg: '#0098a1', fg: '#ffffff' },
  S1: { bg: '#009252', fg: '#ffffff' },
};

export function lineColor(mode: string, line?: string) {
  if (line && lineColors[line]) return lineColors[line];
  if (mode === 'sbahn') return { bg: '#009252', fg: '#ffffff' };
  if (mode === 'ubahn') return { bg: '#1d488b', fg: '#ffffff' };
  if (mode === 'bus' || mode === 'metrobus')
    return { bg: '#e2001a', fg: '#ffffff' };
  return { bg: '#65758a', fg: '#ffffff' };
}

/* Liniennummer im Stil der Haltestellenschilder. */
export function LineBadge({
  mode,
  line,
  className,
}: {
  mode: string;
  line: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex h-6 min-w-9 items-center justify-center px-1.5 text-xs leading-none font-bold tabular-nums',
        mode === 'sbahn' ? 'rounded-full' : 'rounded-sm',
        className,
      )}
      style={{
        backgroundColor: lineColor(mode, line).bg,
        color: lineColor(mode, line).fg,
      }}
    >
      {mode === 'metrobus' ? `M${line}` : line}
    </span>
  );
}

export function ModeIcon({
  mode,
  className,
}: {
  mode: string;
  className?: string;
}) {
  const Icon =
    mode === 'walk'
      ? Footprints
      : mode === 'car'
        ? Car
        : mode === 'ubahn' || mode === 'sbahn'
          ? TrainFront
          : Bus;
  return <Icon aria-hidden="true" className={cn('size-4', className)} />;
}

type Bilingual = { de: string; en: string };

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

const turnIcons = {
  exit: ArrowUpRight,
  'keep-left': ArrowUpLeft,
  straight: ArrowUp,
  left: CornerUpLeft,
  right: CornerUpRight,
  arrive: Flag,
} as const;

function TurnIcon({ turn }: { turn: string }) {
  const Icon = turnIcons[turn as keyof typeof turnIcons] ?? Car;
  return <Icon aria-hidden="true" className="size-4" />;
}

/* Fahrtverlauf als senkrechte Zeitleiste: Linie, Richtung, Ziel und Fahrzeit je Abschnitt. */
export function Journey({
  steps,
  ui,
}: {
  steps: JourneyStep[];
  ui: {
    towards: Bilingual;
    walk: Bilingual;
    drive: Bilingual;
    minutes: Bilingual;
    turns?: Record<string, Bilingual>;
  };
}) {
  return (
    <ol className="m-0 list-none p-0">
      {steps.map((step, index) => {
        const last = index === steps.length - 1;
        const isTransit = Boolean(step.line);
        const color = lineColor(step.mode, step.line).bg;
        const turnLabel = step.turn ? ui.turns?.[step.turn] : undefined;
        return (
          <li
            key={index}
            className="relative grid grid-cols-[2rem_1fr_auto] gap-x-3 pb-5 last:pb-0"
          >
            {!last && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute top-8 bottom-0 left-4 -translate-x-1/2',
                  isTransit
                    ? 'w-1 rounded-full opacity-30'
                    : 'border-l-2 border-dotted border-muted-foreground/50',
                )}
                style={isTransit ? { backgroundColor: color } : undefined}
              />
            )}
            <span
              className={cn(
                'relative z-10 flex size-8 items-center justify-center rounded-full border-2 bg-card',
                !isTransit &&
                  'border-muted-foreground/40 text-muted-foreground',
              )}
              style={isTransit ? { borderColor: color, color } : undefined}
            >
              {step.turn ? (
                <TurnIcon turn={step.turn} />
              ) : (
                <ModeIcon mode={step.mode} />
              )}
            </span>
            <div className="min-w-0 pt-0.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                {step.line ? (
                  <LineBadge mode={step.mode} line={step.line} />
                ) : (
                  <span className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                    {turnLabel
                      ? turnLabel.de
                      : step.mode === 'walk'
                        ? ui.walk.de
                        : ui.drive.de}
                    <span lang="en" className="font-normal">
                      {' '}
                      /{' '}
                      {turnLabel
                        ? turnLabel.en
                        : step.mode === 'walk'
                          ? ui.walk.en
                          : ui.drive.en}
                    </span>
                  </span>
                )}
                {step.direction && (
                  <span className="text-xs text-muted-foreground">
                    {ui.towards.de} {step.direction}
                  </span>
                )}
              </div>
              <p className="m-0 mt-1 text-[0.9375rem] leading-snug">
                {step.from && (
                  <>
                    <span className="text-muted-foreground">{step.from}</span>{' '}
                    <span aria-hidden="true" className="text-muted-foreground">
                      →
                    </span>{' '}
                  </>
                )}
                <span className="font-bold">{step.to}</span>
              </p>
              {step.alt && (
                <p className="m-0 mt-1 text-xs text-muted-foreground">
                  {step.alt.de}
                  <span lang="en" className="block">
                    {step.alt.en}
                  </span>
                </p>
              )}
            </div>
            {step.minutes !== null && (
              <span className="pt-1 text-sm whitespace-nowrap text-muted-foreground tabular-nums">
                {step.minutes} {ui.minutes.de}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

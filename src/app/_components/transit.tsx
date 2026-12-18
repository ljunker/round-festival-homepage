import { Bus, Car, Footprints, TrainFront } from 'lucide-react';

import { cn } from '../_lib/utils';

export type Mode = 'bus' | 'metrobus' | 'ubahn' | 'sbahn' | 'walk' | 'car';

const badgeStyles: Record<string, string> = {
  bus: 'bg-[#e2001a] text-white rounded-sm',
  metrobus: 'bg-[#e2001a] text-white rounded-sm',
  ubahn: 'bg-[#e2001a] text-white rounded-[3px]',
  sbahn: 'bg-[#009252] text-white rounded-full',
};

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
        badgeStyles[mode] ?? 'bg-primary text-primary-foreground rounded-sm',
        className,
      )}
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
};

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
  };
}) {
  return (
    <ol className="m-0 list-none p-0">
      {steps.map((step, index) => {
        const last = index === steps.length - 1;
        const isTransit = Boolean(step.line);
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
                    ? 'w-1 rounded-full bg-[#e2001a]/25'
                    : 'border-l-2 border-dotted border-muted-foreground/50',
                )}
              />
            )}
            <span
              className={cn(
                'relative z-10 flex size-8 items-center justify-center rounded-full border-2 bg-card',
                isTransit
                  ? 'border-[#e2001a] text-[#e2001a]'
                  : 'border-muted-foreground/40 text-muted-foreground',
              )}
            >
              <ModeIcon mode={step.mode} />
            </span>
            <div className="min-w-0 pt-0.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                {step.line ? (
                  <LineBadge mode={step.mode} line={step.line} />
                ) : (
                  <span className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                    {step.mode === 'walk' ? ui.walk.de : ui.drive.de}
                    <span lang="en" className="font-normal">
                      {' '}
                      / {step.mode === 'walk' ? ui.walk.en : ui.drive.en}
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
                    <span className="text-muted-foreground">{step.from}</span>
                    <span
                      aria-hidden="true"
                      className="px-1.5 text-muted-foreground"
                    >
                      →
                    </span>
                  </>
                )}
                <span className="font-bold">{step.to}</span>
              </p>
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

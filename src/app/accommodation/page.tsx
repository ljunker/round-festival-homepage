/* oxlint-disable next/no-html-link-for-pages -- Statischer Export: einfache Links statt next/link (dessen Prefetch dort fehlschlägt). */
import {
  ArrowRight,
  Car,
  ExternalLink,
  Footprints,
  Info,
  MapPin,
  Ruler,
} from 'lucide-react';
import type { Metadata } from 'next';

import content from '../../generated/content.public.json';
import { Subpage, subpageMetadata } from '../_components/subpage';
import { LineBadge } from '../_components/transit';
import { Badge } from '../_components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../_components/ui/card';

const page = content.subpages.accommodation;
const directions = content.subpages.directions;
const { ui } = page;

export const metadata: Metadata = subpageMetadata(page);

type Hotel = (typeof page.groups)[number]['hotels'][number] & {
  note?: { de: string; en: string };
};

const km = (value: number) => value.toLocaleString('de-DE');

function HotelCard({ hotel }: { hotel: Hotel }) {
  const { transit } = hotel;
  return (
    <li className="min-w-0">
      <Card className="h-full gap-4 py-5">
        <CardHeader className="px-5">
          <CardTitle className="text-lg leading-snug">
            <a
              href={hotel.href}
              rel="noopener"
              className="inline-flex items-start gap-1.5 text-primary underline-offset-4 hover:underline"
            >
              {hotel.name}
              <ExternalLink
                aria-hidden="true"
                className="mt-1 size-3.5 shrink-0 opacity-60"
              />
            </a>
          </CardTitle>
          <address className="flex items-start gap-1.5 text-sm text-muted-foreground not-italic">
            <MapPin aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
            <span>
              {hotel.street} ·{' '}
              <span className="whitespace-nowrap">
                {hotel.postalCode} Hamburg-{hotel.district}
              </span>
            </span>
          </address>
        </CardHeader>
        <CardContent className="grid gap-3 px-5">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="gap-1 text-sm">
              <Ruler aria-hidden="true" />
              {km(hotel.km)} {ui.km.de}
            </Badge>
            {hotel.walkMinutes !== null && (
              <Badge
                className="gap-1 bg-teal text-sm text-white"
                title={`${ui.walk.de} / ${ui.walk.en}`}
              >
                <Footprints aria-hidden="true" />
                {hotel.walkMinutes} {ui.minutes.de}
                <span className="sr-only">
                  {ui.walk.de} / <span lang="en">{ui.walk.en}</span>
                </span>
              </Badge>
            )}
            {hotel.driveMinutes !== null && (
              <Badge
                variant="outline"
                className="gap-1 border-transparent bg-primary/10 text-sm text-primary"
                title={`${ui.drive.de} / ${ui.drive.en}`}
              >
                <Car aria-hidden="true" />
                {hotel.driveMinutes} {ui.minutes.de}
                <span className="sr-only">
                  {ui.drive.de} / <span lang="en">{ui.drive.en}</span>
                </span>
              </Badge>
            )}
          </div>

          {transit && (
            <div className="rounded-lg bg-muted px-3 py-2.5">
              <p className="m-0 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                {ui.transit.de}
                <span lang="en" className="block font-normal normal-case">
                  {ui.transit.en}
                </span>
              </p>
              <p className="m-0 mt-1 text-sm font-bold">{transit.from}</p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {transit.lines.map((line, index) => (
                  <span
                    key={`${line.mode}-${line.line}`}
                    className="inline-flex items-center gap-1.5"
                  >
                    {index > 0 && (
                      <ArrowRight
                        aria-hidden="true"
                        className="size-3.5 text-muted-foreground"
                      />
                    )}
                    <LineBadge mode={line.mode} line={line.line} />
                  </span>
                ))}
                <span className="ml-auto text-sm whitespace-nowrap text-muted-foreground tabular-nums">
                  ≈ {transit.minutes} {ui.minutes.de}
                </span>
              </div>
            </div>
          )}

          {hotel.note && (
            <p className="m-0 text-sm">
              {hotel.note.de}
              <span lang="en" className="block text-muted-foreground">
                {hotel.note.en}
              </span>
            </p>
          )}
        </CardContent>
      </Card>
    </li>
  );
}

export default function AccommodationPage() {
  return (
    <Subpage
      eyebrow={page.eyebrow}
      eyebrowTranslation={page.eyebrowTranslation}
      title={page.title}
      titleTranslation={page.titleTranslation}
      intro={page.intro}
      pending={false}
    >
      {page.groups.map((group) => (
        <section
          key={group.id}
          className="mt-12 min-w-0"
          aria-labelledby={`${group.id}-title`}
        >
          <h2
            id={`${group.id}-title`}
            className="m-0 mb-4 flex items-start gap-2 text-xl font-bold md:text-2xl"
          >
            {group.id === 'walking' ? (
              <Footprints aria-hidden="true" className="mt-1 size-5 shrink-0" />
            ) : (
              <Car aria-hidden="true" className="mt-1 size-5 shrink-0" />
            )}
            <span>
              {group.heading.de}
              <span
                lang="en"
                className="block text-sm font-normal text-muted-foreground md:text-base"
              >
                {group.heading.en}
              </span>
            </span>
          </h2>
          <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {group.hotels.map((hotel) => (
              <HotelCard key={hotel.name} hotel={hotel as Hotel} />
            ))}
          </ul>
        </section>
      ))}

      <section className="mt-12 grid min-w-0 gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="flex gap-3 rounded-xl bg-teal p-5 text-white">
          <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <p className="m-0">
            {page.cityTip.de}
            <span lang="en" className="mt-1 block text-sm text-white/75">
              {page.cityTip.en}
            </span>
          </p>
        </div>
        <a
          href={directions.path}
          className="group flex items-center justify-between gap-3 rounded-xl border border-primary/30 bg-card p-5 text-primary no-underline transition-colors hover:border-primary"
        >
          <span className="font-bold">
            {page.directionsLinkLabel.de}
            <span lang="en" className="block font-normal text-muted-foreground">
              {page.directionsLinkLabel.en}
            </span>
          </span>
          <ArrowRight
            aria-hidden="true"
            className="size-5 shrink-0 transition-transform group-hover:translate-x-1"
          />
        </a>
      </section>

      <p className="mt-8 mb-0 text-sm text-muted-foreground">
        {page.note.de}
        <span lang="en" className="block">
          {page.note.en}
        </span>
      </p>
    </Subpage>
  );
}

import {
  CircleAlert,
  Clock,
  ExternalLink,
  Info,
  MapPin,
  Moon,
  Ticket,
} from 'lucide-react';
import type { Metadata } from 'next';

import content from '../../generated/content.public.json';
import { Subpage, subpageMetadata } from '../_components/subpage';
import { Journey, LineBadge } from '../_components/transit';
import { Badge } from '../_components/ui/badge';
import { Button } from '../_components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../_components/ui/card';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../_components/ui/table';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '../_components/ui/tabs';

const { event } = content;
const page = content.subpages.directions;
const { location } = event;
const { ui } = page;

export const metadata: Metadata = subpageMetadata(page);

/* Überschrift mit kleiner englischer Übersetzung. */
function SectionHeading({
  id,
  de,
  en,
}: {
  id: string;
  de: string;
  en: string;
}) {
  return (
    <h2 id={id} className="m-0 mb-4 text-xl font-bold md:text-2xl">
      {de}
      <span
        lang="en"
        className="block text-sm font-normal text-muted-foreground md:text-base"
      >
        {en}
      </span>
    </h2>
  );
}

export default function DirectionsPage() {
  return (
    <Subpage
      eyebrow={page.eyebrow}
      eyebrowTranslation={page.eyebrowTranslation}
      title={page.title}
      titleTranslation={page.titleTranslation}
      intro={page.intro}
      pending={false}
    >
      <div className="mt-8 grid gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Card className="gap-4">
          <CardHeader>
            <p className="m-0 flex items-start gap-2 text-xs font-bold tracking-widest text-muted-foreground uppercase">
              <MapPin aria-hidden="true" className="size-4" />
              <span>
                {page.venueHeading}
                <span lang="en" className="block font-normal">
                  {page.venueHeadingTranslation}
                </span>
              </span>
            </p>
            <CardTitle className="text-2xl">{location.name}</CardTitle>
            <address className="text-base not-italic">
              {location.street} {location.houseNumber} · {location.postalCode}{' '}
              {location.city}-{location.district}
            </address>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {page.mapLinks.map((link) => (
              <Button key={link.href} asChild variant="outline" size="sm">
                <a href={link.href} rel="noopener">
                  <ExternalLink aria-hidden="true" />
                  {link.label.de}
                </a>
              </Button>
            ))}
          </CardContent>
        </Card>

        <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-3 sm:gap-3">
          {page.glance.map((item) => (
            <li
              key={item.label.de}
              className="grid grid-cols-[4.5rem_1fr] items-center gap-x-3 rounded-xl bg-teal px-4 py-3 text-white sm:flex sm:flex-col sm:items-start sm:justify-center sm:p-4"
            >
              <span className="row-span-2 text-3xl leading-none font-bold tabular-nums md:text-4xl">
                {item.value}
                <span className="ml-1 text-base font-normal">
                  {item.unit.de}
                </span>
              </span>
              <span className="text-sm leading-tight sm:mt-2">
                {item.label.de}
              </span>
              <span
                lang="en"
                className="mt-0.5 text-xs leading-tight text-white/75"
              >
                {item.label.en}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <section className="mt-14" aria-labelledby="routes-title">
        <SectionHeading id="routes-title" {...page.routesHeading} />
        <Tabs defaultValue={page.routes[0].id}>
          <div>
            <TabsList className="grid h-auto w-full group-data-[orientation=horizontal]/tabs:h-auto grid-cols-2 bg-muted p-1 sm:inline-flex sm:w-fit">
              {page.routes.map((route) => (
                <TabsTrigger
                  key={route.id}
                  value={route.id}
                  className="h-9 px-3 text-sm focus-visible:z-10"
                >
                  {route.tab.de}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {page.routes.map((route) => (
            <TabsContent
              key={route.id}
              value={route.id}
              className="mt-2 flex flex-col gap-4"
            >
              <div className="grid gap-4 md:grid-cols-2">
                {route.options.map((option) => (
                  <Card key={option.title.de} className="gap-5">
                    <CardHeader className="flex flex-row items-start justify-between gap-3">
                      <CardTitle className="text-lg">
                        {option.title.de}
                        <span
                          lang="en"
                          className="block text-sm font-normal text-muted-foreground"
                        >
                          {option.title.en}
                        </span>
                      </CardTitle>
                      {option.total && (
                        <Badge className="shrink-0 gap-1 bg-primary px-2.5 py-1 text-sm">
                          <Clock aria-hidden="true" />≈ {option.total}{' '}
                          {ui.minutes.de}
                        </Badge>
                      )}
                    </CardHeader>
                    <CardContent>
                      <Journey steps={option.steps} ui={ui} />
                    </CardContent>
                  </Card>
                ))}
              </div>

              {'facts' in route && route.facts && (
                <dl className="m-0 grid gap-3 sm:grid-cols-2">
                  {route.facts.map((fact) => (
                    <div
                      key={fact.label.de}
                      className="rounded-xl border bg-card px-4 py-3"
                    >
                      <dt className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
                        {fact.label.de}
                        <span lang="en" className="block font-normal">
                          {fact.label.en}
                        </span>
                      </dt>
                      <dd className="m-0 mt-1 font-bold">
                        {fact.value.de}
                        {fact.value.en !== fact.value.de && (
                          <span
                            lang="en"
                            className="block text-sm font-normal text-muted-foreground"
                          >
                            {fact.value.en}
                          </span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              {'hint' in route && route.hint && (
                <p className="m-0 flex gap-3 rounded-xl border border-coral bg-coral/15 px-4 py-3 text-sm">
                  <CircleAlert
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  <span>
                    {route.hint.de}
                    <span
                      lang="en"
                      className="mt-1 block text-muted-foreground"
                    >
                      {route.hint.en}
                    </span>
                  </span>
                </p>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </section>

      <div className="mt-14 grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <section className="min-w-0" aria-labelledby="timetable-title">
          <SectionHeading id="timetable-title" {...page.timetable.heading} />
          <Card className="py-2">
            <CardContent className="px-2 sm:px-4">
              <Table>
                <TableCaption className="mb-2">
                  {page.timetable.caption.de}
                  <span lang="en" className="block">
                    {page.timetable.caption.en}
                  </span>
                </TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>{ui.line.de}</TableHead>
                    <TableHead>{ui.route.de}</TableHead>
                    {page.timetable.days.map((day) => (
                      <TableHead
                        key={day.de}
                        className="px-1 text-center sm:px-2"
                      >
                        {day.de.split(' ')[0]}
                        <span className="hidden sm:inline">
                          {' '}
                          {day.de.split(' ')[1]}
                        </span>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {page.timetable.rows.map((row) => (
                    <TableRow key={row.line}>
                      <TableCell>
                        <LineBadge mode={row.mode} line={row.line} />
                      </TableCell>
                      <TableCell className="text-xs whitespace-normal sm:text-sm">
                        {row.route}
                      </TableCell>
                      {row.every.map((minutes, index) => (
                        <TableCell
                          key={index}
                          className="px-1 text-center tabular-nums sm:px-2"
                        >
                          <span className="font-bold">{minutes}</span>
                          <span className="hidden text-muted-foreground sm:inline">
                            {' '}
                            {ui.minutes.de}
                          </span>
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </section>

        <section className="min-w-0" aria-labelledby="night-title">
          <SectionHeading id="night-title" {...page.night.heading} />
          <Card className="border-0 bg-primary text-primary-foreground">
            <CardContent>
              <Moon aria-hidden="true" className="mb-4 size-7 text-turquoise" />
              <ul className="m-0 flex list-none flex-col gap-3 p-0">
                {page.night.items.map((item) => (
                  <li
                    key={item.de}
                    className="border-b border-white/15 pb-3 last:border-0 last:pb-0"
                  >
                    <span className="font-bold">{item.de}</span>
                    <span lang="en" className="block text-sm text-white/70">
                      {item.en}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </section>
      </div>

      <div className="mt-8 flex flex-col gap-2 text-sm text-muted-foreground">
        <p className="m-0 flex items-start gap-2">
          <Ticket aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>
            {page.tickets.de}
            <span lang="en" className="block">
              {page.tickets.en}
            </span>
          </span>
        </p>
        <p className="m-0 flex items-start gap-2">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>
            {page.note.de}
            <span lang="en" className="block">
              {page.note.en}
            </span>
          </span>
        </p>
      </div>
    </Subpage>
  );
}

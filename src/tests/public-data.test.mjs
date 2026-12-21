import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = JSON.parse(
  await readFile(new URL('../content.de.json', import.meta.url), 'utf8'),
);
const generatedText = await readFile(
  new URL('../generated/content.public.json', import.meta.url),
  'utf8',
);
const generated = JSON.parse(generatedText);

test('generated website data matches only the public content branch', () => {
  assert.deepEqual(generated, source.public);
  assert.doesNotMatch(
    generatedText,
    /editorial|houseNumberCandidates|addressNote|candidateOrganizationUrls/,
  );
});

function isBilingual(value) {
  return (
    typeof value?.de === 'string' &&
    value.de.trim() !== '' &&
    typeof value?.en === 'string' &&
    value.en.trim() !== ''
  );
}

test('home page and shared texts exist in German and English', () => {
  const { event, actions, organizations, organizationsTitle, site, subpages } =
    source.public;
  for (const text of [
    site.title,
    site.description,
    event.eyebrow,
    event.dateLabel,
    event.dateLabelAccessible,
    event.statusText,
    actions.calendar.label,
    organizationsTitle,
    subpages.navLabel,
    subpages.skipLink,
  ]) {
    assert.ok(isBilingual(text));
  }
  for (const organization of organizations) {
    assert.ok(isBilingual(organization.description), organization.id);
  }
  for (const page of [
    subpages.programme,
    subpages.directions,
    subpages.accommodation,
  ]) {
    for (const text of [
      page.title,
      page.metaTitle,
      page.metaDescription,
      page.homeLinkLabel,
    ]) {
      assert.ok(isBilingual(text), page.path);
    }
  }
});

test('directions page content is complete and bilingual', () => {
  const page = source.public.subpages.directions;
  for (const text of [
    page.intro,
    page.note,
    page.navLabel,
    page.tickets,
    page.title,
    page.mapLabel,
    page.routesHeading,
  ]) {
    assert.ok(isBilingual(text));
  }
  for (const link of page.mapLinks) {
    assert.ok(isBilingual(link.label));
    assert.match(link.href, /^https:\/\//);
  }
  assert.ok(page.routes.length > 0);
  for (const route of page.routes) {
    assert.ok(isBilingual(route.tab), route.id);
    assert.ok(route.options.length > 0, route.id);
    for (const option of route.options) {
      assert.ok(isBilingual(option.title), route.id);
      assert.ok(option.steps.length > 0, route.id);
      for (const step of option.steps) {
        assert.ok(step.to, route.id);
        assert.ok(
          step.minutes === null || Number.isInteger(step.minutes),
          route.id,
        );
      }
    }
  }
  const { timetable, night } = page;
  assert.equal(timetable.days.length, 3);
  for (const row of timetable.rows) {
    assert.equal(row.every.length, timetable.days.length, row.line);
  }
  for (const item of night.items) assert.ok(isBilingual(item));
});

test('accommodation list has complete hotel entries without prices', () => {
  const page = source.public.subpages.accommodation;
  assert.ok(isBilingual(page.intro));
  assert.ok(isBilingual(page.note));
  assert.ok(isBilingual(page.navLabel));
  assert.ok(isBilingual(page.cityTip));
  assert.ok(isBilingual(page.cityTipHeading));
  assert.ok(isBilingual(page.directionsLinkLabel));
  const hotels = page.groups.flatMap((group) => {
    assert.ok(isBilingual(group.heading), group.id);
    return group.hotels;
  });
  assert.ok(hotels.length > 0);
  for (const hotel of hotels) {
    assert.ok(hotel.name && hotel.street && hotel.district, hotel.name);
    assert.match(hotel.postalCode, /^2\d{4}$/, hotel.name);
    assert.match(hotel.href, /^https:\/\//, hotel.name);
    assert.ok(typeof hotel.km === 'number' && hotel.km > 0, hotel.name);
    assert.ok(
      Number.isInteger(hotel.walkMinutes) ||
        Number.isInteger(hotel.driveMinutes),
      hotel.name,
    );
    if (hotel.transit) {
      assert.ok(Number.isInteger(hotel.transit.minutes), hotel.name);
      assert.ok(
        hotel.transit.from && hotel.transit.lines.length > 0,
        hotel.name,
      );
    }
    if (hotel.note) assert.ok(isBilingual(hotel.note), hotel.name);
  }
  assert.doesNotMatch(JSON.stringify(page), /€|EUR\b|\bPreis|\bprice/i);
});

test('programme content is complete, bilingual and free of overlaps', () => {
  const page = source.public.subpages.programme;
  const { flyer } = source.public.actions;
  for (const text of [
    page.intro,
    page.navLabel,
    page.pdfLabel,
    page.pdfNote,
    page.prices.heading,
    page.prices.note,
    flyer.label,
    ...Object.values(page.ui),
    ...page.halls.map((hall) => hall.label),
    ...page.levels.map((level) => level.label),
    ...page.prices.items.map((item) => item.label),
  ]) {
    assert.ok(isBilingual(text));
  }
  const hallIds = page.halls.map((hall) => hall.id);
  const levelIds = page.levels.map((level) => level.id);
  const time = /^([01]\d|2[0-3]):[0-5]\d$/;
  assert.equal(page.days.length, 3);
  for (const day of page.days) {
    assert.match(day.date, /^2027-05-2[1-3]$/);
    assert.ok(isBilingual(day.weekday), day.date);
    if (day.footnote) assert.ok(isBilingual(day.footnote), day.date);
    for (const session of day.sessions) {
      const label = `${day.date} ${session.start} ${session.hall}`;
      assert.match(session.start, time, label);
      assert.match(session.end, time, label);
      assert.ok(session.start < session.end, label);
      assert.ok(
        session.hall === 'both' || hallIds.includes(session.hall),
        label,
      );
      assert.ok(levelIds.includes(session.level), label);
      assert.ok(
        ['break', 'closed'].includes(session.kind) ||
          (session.kind === undefined && session.title),
        label,
      );
      if (session.footnote) assert.ok(day.footnote, label);
    }
    for (const hall of hallIds) {
      const sessions = day.sessions
        .filter((session) => session.hall === hall || session.hall === 'both')
        .toSorted((a, b) => a.start.localeCompare(b.start));
      for (let i = 1; i < sessions.length; i += 1) {
        assert.ok(
          sessions[i - 1].end <= sessions[i].start,
          `${day.date} ${hall} ${sessions[i].start}`,
        );
      }
    }
  }
  for (const item of page.prices.items) {
    assert.ok(Number.isInteger(item.euros) && item.euros > 0);
  }
  assert.ok(flyer.published);
  assert.ok(existsSync(new URL(`../public${flyer.href}`, import.meta.url)));
});

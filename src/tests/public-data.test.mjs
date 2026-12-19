import assert from 'node:assert/strict';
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
  for (const page of [subpages.directions, subpages.accommodation]) {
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
    page.routesNavLabel,
  ]) {
    assert.ok(isBilingual(text));
  }
  for (const link of page.mapLinks) {
    assert.ok(isBilingual(link.label));
    assert.match(link.href, /^https:\/\//);
  }
  assert.ok(page.routes.length > 0);
  for (const route of page.routes) {
    assert.ok(isBilingual(route.heading), route.id);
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

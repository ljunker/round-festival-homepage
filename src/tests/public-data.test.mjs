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

test('directions page content is complete and bilingual', () => {
  const page = source.public.subpages.directions;
  assert.ok(isBilingual(page.intro));
  assert.ok(isBilingual(page.note));
  assert.ok(isBilingual(page.navLabel));
  assert.ok(page.sections.length > 0);
  for (const section of page.sections) {
    assert.ok(isBilingual(section.heading), section.id);
    assert.ok(section.items.length > 0, section.id);
    for (const item of section.items) assert.ok(isBilingual(item), section.id);
  }
  for (const link of page.mapLinks) {
    assert.ok(isBilingual(link.label));
    assert.match(link.href, /^https:\/\//);
  }
});

test('accommodation list has complete hotel entries without prices', () => {
  const page = source.public.subpages.accommodation;
  assert.ok(isBilingual(page.intro));
  assert.ok(isBilingual(page.note));
  assert.ok(isBilingual(page.navLabel));
  const hotels = page.groups.flatMap((group) => {
    assert.ok(isBilingual(group.heading), group.id);
    return group.hotels;
  });
  assert.ok(hotels.length > 0);
  for (const hotel of hotels) {
    assert.ok(hotel.name && hotel.street && hotel.district, hotel.name);
    assert.match(hotel.postalCode, /^2\d{4}$/, hotel.name);
    assert.match(hotel.href, /^https:\/\//, hotel.name);
    assert.ok(isBilingual(hotel.distance), hotel.name);
    assert.ok(isBilingual(hotel.note), hotel.name);
  }
  assert.doesNotMatch(JSON.stringify(page), /€|EUR\b|\bPreis|\bprice/i);
});

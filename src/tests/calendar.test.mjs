import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const sourceUrl = new URL('../content.de.json', import.meta.url);
const content = JSON.parse(await readFile(sourceUrl, 'utf8')).public;
const calendarUrl = new URL(
  `../public/${content.actions.calendar.downloadName}`,
  import.meta.url,
);
const calendar = await readFile(calendarUrl, 'utf8');

test('calendar export contains the three inclusive festival days', () => {
  assert.match(calendar, /DTSTART;VALUE=DATE:20270521\r\n/);
  assert.match(calendar, /DTEND;VALUE=DATE:20270524\r\n/);
  assert.doesNotMatch(calendar, /TZID|DT(?:START|END)[^:\r\n]*:[^\r\n]*T/);
});

test('calendar export uses stable public event data', () => {
  assert.match(calendar, new RegExp(`UID:${content.event.id}\\r\\n`));
  assert.match(calendar, /SUMMARY:ECTA Round Dance Festival 2027\r\n/);
  assert.match(
    calendar,
    /LOCATION:Sporthalle Wegenkamp\\, Wegenkamp 7\\, 22527 Hamburg-Stellingen/,
  );
  assert.doesNotMatch(calendar, /Wegenkamp 5/);
});

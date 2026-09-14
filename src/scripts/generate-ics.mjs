import { readFile, writeFile } from 'node:fs/promises';

const sourceUrl = new URL('../../content.de.json', import.meta.url);
const content = JSON.parse(await readFile(sourceUrl, 'utf8')).public;
const { event, actions } = content;

function nextDay(date) {
  const parsed = new Date(`${date}T00:00:00Z`);
  parsed.setUTCDate(parsed.getUTCDate() + 1);
  return parsed.toISOString().slice(0, 10);
}

function compactDate(date) {
  return date.replaceAll('-', '');
}

function escapeText(value) {
  return value.replaceAll('\\', '\\\\').replaceAll(';', '\\;').replaceAll(',', '\\,').replaceAll(/\r?\n/g, '\\n');
}

function foldLine(line) {
  const chunks = [];
  let chunk = '';

  for (const character of line) {
    const limit = chunks.length === 0 ? 75 : 74;
    if (Buffer.byteLength(chunk + character, 'utf8') > limit) {
      chunks.push(chunk);
      chunk = character;
    } else {
      chunk += character;
    }
  }

  chunks.push(chunk);
  return chunks.join('\r\n ');
}

const location = `${event.location.name}, ${event.location.displayAddress}`;
const endDateExclusive = nextDay(event.endDateInclusive);
const lines = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'CALSCALE:GREGORIAN',
  'PRODID:-//Round Dance Festival Website//DE',
  'BEGIN:VEVENT',
  `UID:${event.id}`,
  'DTSTAMP:20260914T000000Z',
  `DTSTART;VALUE=DATE:${compactDate(event.startDate)}`,
  `DTEND;VALUE=DATE:${compactDate(endDateExclusive)}`,
  `SUMMARY:${escapeText(`${event.name} 2027`)}`,
  `LOCATION:${escapeText(location)}`,
  'TRANSP:TRANSPARENT',
  'END:VEVENT',
  'END:VCALENDAR',
];

const calendar = `${lines.map(foldLine).join('\r\n')}\r\n`;
const outputUrl = new URL(`../public/${actions.calendar.downloadName}`, import.meta.url);
await writeFile(outputUrl, calendar, 'utf8');

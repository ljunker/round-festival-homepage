#!/usr/bin/env node
/*
 * Fragt Verbindungen zur Sporthalle Wegenkamp bei der hvv-Fahrplanauskunft
 * (geofox.hvv.de) ab und schreibt eine kompakte Zusammenfassung als JSON.
 *
 * Die Auskunft ist eine Web-App; das Skript öffnet sie mit Playwright und
 * liest die Antwort ihres internen Aufrufs `getRoute` mit.
 *
 * Aufruf (aus dem Repo-Root):
 *   node .claude/skills/hvv-fahrten/scripts/hvv-verbindungen.cjs [Optionen]
 *
 * Optionen:
 *   --date TT.MM.JJJJ   Reisetag für Hinfahrten (Standard: erster Festivaltag)
 *   --only TEXT         nur Abfragen, deren id TEXT enthält (mehrfach möglich)
 *   --out DATEI         Ausgabedatei (Standard: hvv-verbindungen.json im Scratch-Ordner bzw. cwd)
 *   --list              nur die geplanten Abfragen ausgeben, nichts abfragen
 *   --concurrency N     parallele Browser-Seiten (Standard 3)
 */
const fs = require('node:fs');
const path = require('node:path');

const repoRoot = path.resolve(__dirname, '../../../..');
const contentPath = path.join(repoRoot, 'src/content.de.json');
const VENUE = 'Wegenkamp 7, Hamburg';

function parseArgs(argv) {
  const args = { only: [], concurrency: 3 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--date') args.date = argv[++i];
    else if (a === '--only') args.only.push(argv[++i]);
    else if (a === '--out') args.out = argv[++i];
    else if (a === '--list') args.list = true;
    else if (a === '--concurrency') args.concurrency = Number(argv[++i]);
    else throw new Error(`Unbekannte Option: ${a}`);
  }
  return args;
}

function shiftDate(ddmmyyyy, days) {
  const [d, m, y] = ddmmyyyy.split('.').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return [date.getUTCDate(), date.getUTCMonth() + 1, date.getUTCFullYear()]
    .map((n, i) => String(n).padStart(i === 2 ? 4 : 2, '0'))
    .join('.');
}

function weekday(ddmmyyyy) {
  const [d, m, y] = ddmmyyyy.split('.').map(Number);
  return ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][
    new Date(Date.UTC(y, m - 1, d)).getUTCDay()
  ];
}

/* Abfragen: feste Startpunkte, alle Hotels aus content.de.json, Rückfahrten. */
function buildQueries(content, firstDay) {
  const sat = shiftDate(firstDay, 1);
  const sun = shiftDate(firstDay, 2);
  const queries = [
    { id: 'hbf', label: 'Hauptbahnhof → Halle', start: 'Hamburg Hbf', time: '15:00' },
    { id: 'zob', label: 'ZOB → Halle', start: 'ZOB Hamburg', time: '15:00' },
    { id: 'dammtor', label: 'Dammtor → Halle', start: 'Bf. Dammtor', time: '15:00' },
    { id: 'altona', label: 'Altona → Halle', start: 'Bf. Altona', time: '15:00' },
    { id: 'airport', label: 'Flughafen → Halle (Nachmittag)', start: 'Hamburg Airport (Flughafen)', time: '14:40' },
    { id: 'airport-late', label: 'Flughafen → Halle (abends)', start: 'Hamburg Airport (Flughafen)', time: '21:30' },
    { id: 'airport-sat', label: 'Flughafen → Halle (Samstag)', start: 'Hamburg Airport (Flughafen)', time: '09:00', date: sat },
  ].map((q) => ({ dest: VENUE, date: firstDay, ...q }));

  const back = [
    { id: 'back-hbf-late', label: 'Halle → Hauptbahnhof (nach dem Tanzabend)', dest: 'Hamburg Hbf', time: '23:30' },
    { id: 'back-hbf-night', label: 'Halle → Hauptbahnhof (Nacht Sa/So)', dest: 'Hamburg Hbf', time: '01:30', date: sun },
    { id: 'back-altona-late', label: 'Halle → Altona (nach dem Tanzabend)', dest: 'Bf. Altona', time: '23:30' },
    { id: 'back-airport-sun', label: 'Halle → Flughafen (Sonntag)', dest: 'Hamburg Airport (Flughafen)', time: '14:00', date: sun },
  ].map((q) => ({ start: VENUE, date: sat, ...q }));
  queries.push(...back);

  for (const group of content.public.subpages.accommodation.groups) {
    for (const hotel of group.hotels) {
      const street = hotel.street.replace(/–\d+/, ''); // „110–114“ → „110“
      queries.push({
        id: `hotel:${hotel.name}`,
        label: `${hotel.name} → Halle`,
        start: `${street}, Hamburg`,
        dest: VENUE,
        date: sat,
        time: '09:00',
      });
    }
  }
  return queries;
}

function modeOf(line) {
  const t = line.type || {};
  if (t.simpleType === 'FOOTPATH') return 'walk';
  if (t.simpleType === 'CHANGE') return 'change';
  if (t.simpleType === 'TRAIN') return t.shortInfo === 'S' ? 'sbahn' : t.shortInfo === 'U' ? 'ubahn' : 'train';
  if (t.simpleType === 'BUS') return /metrobus/i.test(t.longInfo || '') ? 'metrobus' : 'bus';
  if (t.simpleType === 'SHIP') return 'ferry';
  return String(t.simpleType || 'other').toLowerCase();
}

const toMin = (t) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};
const diff = (a, b) => (a && b ? (toMin(b) - toMin(a) + 1440) % 1440 : null);

function summarize(bodies) {
  const seen = new Set();
  const connections = [];
  for (const body of bodies) {
    for (const s of body.realtimeSchedules || body.schedules || []) {
      const legs = s.scheduleElements.map((e) => {
        const dep = e.from.depTime?.time;
        const arr = e.to.arrTime?.time;
        const leg = { mode: modeOf(e.line), from: e.from.name, to: e.to.name, dep, arr, minutes: diff(dep, arr) };
        if (e.line.type?.simpleType !== 'FOOTPATH' && e.line.type?.simpleType !== 'CHANGE') {
          leg.line = e.line.name;
          leg.direction = e.line.direction;
        }
        return leg;
      });
      const key = legs.map((l) => `${l.line || l.mode}:${l.from}>${l.to}@${l.dep}`).join('|');
      if (seen.has(key)) continue;
      seen.add(key);
      connections.push({
        dep: s.plannedDepartureTime?.slice(11, 16),
        arr: s.plannedArrivalTime?.slice(11, 16),
        minutes: s.time,
        footpathMinutes: s.footpathTime,
        lines: legs.filter((l) => l.line).map((l) => l.line),
        legs,
      });
    }
  }
  connections.sort((a, b) => (a.dep || '').localeCompare(b.dep || ''));
  return connections;
}

function geofoxUrl(q) {
  const params = new URLSearchParams({
    execute: 'true',
    start: q.start,
    destination: q.dest,
    de: `${weekday(q.date)}, ${q.date}`,
    date: q.date,
    ze: `${q.time} Uhr`,
    time: q.time,
    timeIsDeparture: '1',
  });
  return `https://geofox.hvv.de/web/de/connections?${params}`;
}

async function runQuery(browser, q) {
  const page = await browser.newPage();
  const bodies = [];
  page.on('response', async (r) => {
    if (/getRoute/.test(r.url())) {
      try {
        bodies.push(await r.json());
      } catch {
        /* keine JSON-Antwort */
      }
    }
  });
  try {
    await page.goto(geofoxUrl(q), { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForTimeout(2500);
  } finally {
    await page.close();
  }
  const errors = bodies.filter((b) => b.returnCode && b.returnCode !== 'OK').map((b) => b.errorText || b.returnCode);
  return { ...q, url: geofoxUrl(q), connections: summarize(bodies), errors };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const content = JSON.parse(fs.readFileSync(contentPath, 'utf8'));
  const firstDay = args.date || content.public.event.startDate?.split('-').reverse().join('.') || '21.05.2027';
  let queries = buildQueries(content, firstDay);
  if (args.only.length) queries = queries.filter((q) => args.only.some((o) => q.id.includes(o)));

  if (args.list) {
    for (const q of queries) console.log(`${q.id}\t${q.date} ${q.time}\t${q.start} → ${q.dest}`);
    return;
  }

  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const results = [];
  let next = 0;
  async function worker() {
    while (next < queries.length) {
      const q = queries[next++];
      let result;
      for (let attempt = 1; attempt <= 2; attempt++) {
        result = await runQuery(browser, q).catch((e) => ({ ...q, connections: [], errors: [String(e.message || e)] }));
        if (result.connections.length) break;
      }
      results.push(result);
      console.error(`${result.connections.length ? '✓' : '✗'} ${q.id} (${result.connections.length} Verbindungen)`);
    }
  }
  await Promise.all(Array.from({ length: Math.max(1, args.concurrency) }, worker));
  await browser.close();

  results.sort((a, b) => queries.indexOf(queries.find((q) => q.id === a.id)) - queries.indexOf(queries.find((q) => q.id === b.id)));
  const out = args.out || path.join(process.cwd(), 'hvv-verbindungen.json');
  fs.writeFileSync(out, JSON.stringify({ queriedOn: new Date().toISOString().slice(0, 10), firstDay, results }, null, 2));

  /* Kurzfassung für die Konsole: je Abfrage die ersten Verbindungen. */
  for (const r of results) {
    console.log(`\n## ${r.label}  (${r.date} ab ${r.time})`);
    if (!r.connections.length) console.log(`  keine Verbindung gefunden ${r.errors.join('; ')}`);
    for (const c of r.connections.slice(0, 4)) {
      const legs = c.legs
        .filter((l) => l.mode !== 'change')
        .map((l) => (l.line ? `${l.line} ${l.from}→${l.to} (${l.minutes})` : `zu Fuß ${l.from}→${l.to} (${l.minutes})`))
        .join(' | ');
      console.log(`  ${c.dep}–${c.arr} ${c.minutes} Min.: ${legs}`);
    }
  }
  console.log(`\nGespeichert: ${out}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

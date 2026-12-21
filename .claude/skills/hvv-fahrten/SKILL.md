---
name: hvv-fahrten
description: Berechnet die ÖPNV-Verbindungen zur Sporthalle Wegenkamp mit der hvv-Fahrplanauskunft neu und pflegt sie auf der Anreise- und Unterkunftsseite (src/content.de.json). Verwenden bei „Fahrten neu berechnen“, „hvv aktualisieren“, „Fahrplanwechsel“, „Verbindungen prüfen“, oder wenn eine Linie, Haltestelle oder ein Hotel geändert wurde.
---

# hvv-Verbindungen neu berechnen und pflegen

Alle Fahrten auf `/directions` (Anreise) und `/accommodation` (Unterkunft) stammen aus der hvv-Fahrplanauskunft (geofox.hvv.de). Dieser Skill fragt sie neu ab, vergleicht sie mit `src/content.de.json` und pflegt Abweichungen ein.

**Grundsatz:** Nur übernehmen, was die hvv-Auskunft tatsächlich liefert. Nichts aus dem Gedächtnis ergänzen. Was sich nicht klären lässt, als offene Frage an den User melden.

## 1. Abfragen

Aus dem Repo-Root:

```bash
node .claude/skills/hvv-fahrten/scripts/hvv-verbindungen.cjs --out <scratch>/hvv-verbindungen.json
```

- Braucht Playwright mit Chromium (`require('playwright')`). In Cloud-Sessions ist das vorinstalliert. Lokal: `npm i -g playwright && npx playwright install chromium`.
- Standard-Reisetag ist `event.startDate` (Freitag); Rückfahrten und Hotels werden für Samstag/Sonntag abgefragt. Liegt das Festival noch außerhalb des veröffentlichten Fahrplans (Fahrplanwechsel im Dezember), mit `--date TT.MM.JJJJ` einen **Freitag** im aktuellen Fahrplan wählen und das im Ergebnis vermerken.
- `--list` zeigt die geplanten Abfragen, `--only <teil-der-id>` schränkt ein (mehrfach möglich, Teilstring: `--only hbf` trifft auch `back-hbf-*`).
- Hotels werden automatisch aus `public.subpages.accommodation.groups[].hotels[]` gelesen; neue Hotels also zuerst dort anlegen.
- Liefert eine Abfrage keine Verbindung (`✗`), einmal einzeln wiederholen. Falsch erkannte Adressen zeigen sich an seltsamen Startnamen im Ergebnis.

Das Skript gibt je Abfrage die ersten Verbindungen aus und schreibt alle Details (Linie, Richtung, Haltestellen, Zeiten, Fußwege) ins JSON.

## 2. Auswerten

Pro Ziel die **typische** Verbindung nehmen, nicht die zufällig erste: Verbindungen, die sich im Takt wiederholen, haben Vorrang vor Einzelfällen. Zusätzlich auf Folgendes achten:

- **Umstiege und Fußwege**: Lieber eine Minute länger mit weniger Umstiegen.
- **Takt**: Aus den Abfahrtszeiten ablesen (z. B. alle 10 oder 20 Min., stündlich um :05).
- **Betriebszeiten**: Fällt eine Linie abends oder am Wochenende weg (z. B. Bus 292, 391), das im Titel der Option vermerken („bis ca. 20:40“) oder die Option ersetzen.
- **Fußweg Haltestelle → Halle**: steht im letzten Abschnitt (aktuell „Wegenkamp“ 7–9 Min., „Jütländer Allee“ 11 Min., „Wördemanns Weg“ 18 Min.).
- **MetroBus** erkennt das Skript (`mode: "metrobus"`), die Seite zeigt ihn als „M5“ usw.

## 3. Einpflegen in `src/content.de.json`

Nur die Quelle bearbeiten; `src/generated/content.public.json` wird erzeugt. Alle Texte sind zweisprachig `{ "de": …, "en": … }`.

`public.subpages.directions`:

| Feld | Inhalt |
|---|---|
| `intro` | Empfohlene Verbindung plus Gehzeit ab Haltestelle und Minuten ab Hauptbahnhof und Flughafen (gerundet auf 5), als ganze Sätze |
| `routes[]` | Tabs in fester Reihenfolge: `hbf`, `dammtor-altona`, `airport`, `car`, Beschriftung in `tab`. Der erste Tab ist beim Laden aktiv. |
| `routes[].options[]` | `title` (z. B. „Am schnellsten, stündlich (:05)“; die Seite hängt „etwa N Min.“ an), `total` (≈ Minuten, auf 5 gerundet, `null` beim Auto), `steps[]` |
| `steps[]` | `{ mode, line?, from?, to, direction?, minutes, alt? }`. `mode`: `sbahn`, `ubahn`, `bus`, `metrobus`, `walk` (beim Auto: `car` plus `turn`). `line` ohne „M“ (MetroBus 5 → `"5"`). `direction` = Endhaltestelle laut hvv. `alt` für eine Alternative („oder Bus 181 bis „Jütländer Allee“ …“). |
| `timetable.rows[]` | Takt je Linie für Fr/Sa/So: `{ mode, line, route, every: ["10", "10", "20"] }` (drei Einträge, passend zu `timetable.days`) |
| `night.items[]` | Letzte Fahrten nach dem Tanzabend und Nachtverkehr Fr/Sa |
| `note` | Stand der Daten, z. B. „Stand Mai 2027“ |

`public.subpages.accommodation.groups[].hotels[]`:

- `transit`: `{ "minutes": 21, "from": "U Hagenbecks Tierpark", "lines": [{ "mode": "bus", "line": "281" }] }`; `minutes` ist die Gesamtzeit Tür zu Tür laut hvv, `from` die Einstiegshaltestelle.
- `walkMinutes` / `driveMinutes` und `km` nicht aus der hvv-Auskunft ändern.
- `note` (Hinweistext, `cityTip`) nur anpassen, wenn dort Linien genannt sind, die nicht mehr stimmen.

Außerdem `editorial.researchSources` aktualisieren: `checkedOn` (heutiges Datum) und `journeys` (welcher Reisetag abgefragt wurde).

Der Text bleibt knapp: keine Prosa-Absätze, Englisch immer als eigene Übersetzung.

## 4. Prüfen

```bash
cd src && npm run generate:data && npm test && npm run lint && npm run build
```

Danach `dist/client` statisch ausliefern (z. B. `python3 -m http.server 4321 -d dist/client`) und `/directions.html` sowie `/accommodation.html` mit Playwright am Desktop und am Handy (iPhone 13) ansehen: Linienfarben, keine überlaufenden Zeilen, alle Tabs, auch unter `/en/directions.html`.

`src/tsconfig.tsbuildinfo` nach dem Build löschen, falls er entsteht.

## 5. Abschluss

- Dem User eine kurze Liste der Änderungen geben (alte → neue Verbindung, geänderte Takte, weggefallene Linien) und Screenshots schicken.
- Commit auf einem ordentlich benannten Branch (z. B. `content/hvv-update-2027-05`, nicht `claude/*`), Commit-Nachricht auf Deutsch, ohne Erwähnung von KI-Tools.
- Pull Request nur auf Wunsch.

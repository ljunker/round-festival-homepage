# ECTA Round Dance Festival 2027 – Homepage

Statische Website für das ECTA Round Dance Festival 2027 in Hamburg, erreichbar unter
<https://rdf2027.ecta.de>. Farben, Flächen, Tanzpaare und Skyline kommen aus dem Einladungs-Flyer
(Repo `rdf-flyer`, `Round-Dance-Festival-2027_Flyer-Entwurf.pdf`, Seite 1). Die Website nutzt eigene
Schriften (Archivo für Überschriften, Source Sans 3 für Text) und einen weißen Grund; der Flyer bleibt
bei DejaVu Sans. Bewusst schlicht: keine Karten, Chips oder Deko-Icons (siehe `notes` in
`src/design-tokens.json`).

Das Programm (`subpages.programme` in `src/content.de.json`) folgt den Programmseiten des Flyers
`Round-Dance-Festival-2027_Flyer_Programm.pdf`: je Tag zwei Hallen nebeneinander, die Zeilen richten sich nach
den Anfangs- und Endzeiten, ein Farbbalken zeigt das Niveau (Farben `levels` in `src/design-tokens.json`). Auf
schmalen Bildschirmen bleiben die Hallen nebeneinander und das Programm lässt sich seitlich scrollen. Bei Änderungen am Programm das PDF in `src/public/`
mit austauschen.

Deutsch liegt unter `/`, Englisch unter `/en` (Umschalter oben rechts).

## Aufbau

| Pfad | Inhalt |
|---|---|
| `src/content.de.json` | alle Texte und Termindaten (Quelle). Daraus werden `src/generated/content.public.json` und die Kalenderdatei `.ics` erzeugt |
| `src/design-tokens.json` | Farben, Schrift, Abstände |
| `src/app/(de)/`, `src/app/(en)/en/` | Routen: je Sprache ein eigenes Root-Layout (für `<html lang>`), die Seiten selbst rufen nur die Ansichten auf. Startseite `/` bzw. `/en`, Programm `/programme` bzw. `/en/programme`, Anreise `/directions` bzw. `/en/directions`, Unterkunft `/accommodation` bzw. `/en/accommodation` |
| `src/app/_views/` | die vier Seiten (`home.tsx`, `programme.tsx`, `directions.tsx`, `accommodation.tsx`), jeweils mit `lang`. Texte zweisprachig (`{ de, en }`) in `content.de.json`; Recherchequellen und Stand unter `editorial.researchSources`. Angaben (Fahrpläne, Hotels) vor dem Festival erneut prüfen |
| `.claude/skills/hvv-fahrten/` | Skill zum Neuberechnen der ÖPNV-Verbindungen über die hvv-Fahrplanauskunft (Skript `scripts/hvv-verbindungen.cjs`, braucht Playwright) und zum Einpflegen in `content.de.json` |
| `src/app/_components/` | gemeinsame Bausteine (HTML-Gerüst, Flächen, Kopf- und Fußzeile mit Sprachwechsel, Unterseiten-Rahmen, Tabs in `tabs.tsx`, Liniennummern und kleine Fahrpläne als Zeitleiste in `transit.tsx`) |
| `src/app/_lib/` | Sprachhilfen (`i18n.ts`: Pfade je Sprache, `t()`) und Metadaten je Seite (`metadata.ts`) |
| `src/app/globals.css` | das gesamte CSS (ohne Framework) |
| `src/public/` | Grafiken, Schriften (woff2 mit OFL-Lizenztexten), `og.png` (Vorschaubild für Links), Favicon, Programm-Flyer als PDF (`ecta-round-dance-festival-2027-programm.pdf`, verlinkt über `actions.flyer`) |
| `deploy/nginx/` | nginx-Konfiguration des Servers |

## Lokal entwickeln

Voraussetzung: Node.js ≥ 22.13.

```bash
cd src
npm ci
npm run dev
```

Prüfen vor dem Deploy:

```bash
cd src
npm test
npm run lint
npm run build
```

`npm run build` erzeugt die fertige statische Seite in `src/dist/client/`. Vorher laufen
automatisch `generate:data` und `generate:ics`.

### Makefile

Für die üblichen Schritte gibt es eine Vorlage `Makefile.example`. Einmalig als `Makefile`
kopieren und oben darin `SSH_USER` und `SERVER` auf den eigenen SSH-Zugang setzen:

```bash
cp Makefile.example Makefile
```

Das `Makefile` ist in `.gitignore` eingetragen und wird nicht eingecheckt. `make` ohne Ziel
zeigt alle Befehle, zum Beispiel `make see` (Install, Test, Lint, Build, Dev-Server) oder
`make deploy` (bauen und nach `~/round-html/` auf dem Server hochladen).

## Auf dem Server deployen

Der Server liefert die Seite mit nginx aus dem Verzeichnis `/var/www/round/html` aus
(siehe `deploy/nginx/round-festival.kryptikk.de.conf`). Auf dem Server wird kein Node.js
gebraucht: Gebaut wird lokal, hochgeladen wird nur der Inhalt von `src/dist/client/`.

In den Befehlen steht `USER@SERVER` für deinen SSH-Zugang.

### 1. Stand holen und bauen

```bash
git checkout main
git pull
cd src
npm ci
npm test
npm run build
```

### 2. Hochladen

```bash
rsync -avz --delete src/dist/client/ USER@SERVER:/var/www/round/html/
```

Mit `--dry-run` vorher ansehen, was sich ändert. `--delete` entfernt alte Dateien, die es
nicht mehr gibt (zum Beispiel ausgetauschte Grafiken). Den abschließenden `/` hinter
`client/` nicht vergessen, sonst landet ein Unterordner `client` auf dem Server.

Falls der SSH-Benutzer nicht in `/var/www/round/html` schreiben darf, erst in ein
temporäres Verzeichnis hochladen und dann mit `sudo` kopieren:

```bash
rsync -avz --delete src/dist/client/ USER@SERVER:~/round-html/
```

```bash
ssh USER@SERVER 'sudo rsync -a --delete ~/round-html/ /var/www/round/html/'
```

### 3. Nur wenn sich die nginx-Konfiguration geändert hat

```bash
scp deploy/nginx/round-festival.kryptikk.de.conf USER@SERVER:/tmp/
```

```bash
ssh USER@SERVER 'sudo mv /tmp/round-festival.kryptikk.de.conf /etc/nginx/sites-available/ && sudo nginx -t && sudo systemctl reload nginx'
```

Bei reinen Inhalts- oder Designänderungen ist kein nginx-Reload nötig. Für die Unterseiten
(`/accommodation`, `/directions`) braucht der Server `try_files $uri $uri.html …`, weil der
Build sie als `accommodation.html` und `directions.html` ablegt.

### 4. Kontrollieren

- <https://round-festival.kryptikk.de> im Browser öffnen, mit Strg+F5 (Mac: Cmd+Shift+R)
  ohne Cache neu laden.
- Den Button „Termin vormerken“ anklicken: Die `.ics`-Datei muss sich laden lassen.
- Vorschaubilder in Messengern und sozialen Netzen werden dort zwischengespeichert. Ein
  neues `og.png` erscheint dort eventuell erst nach Stunden oder Tagen.

### Zurück auf den alten Stand

Den gewünschten Commit auschecken, neu bauen und wieder hochladen:

```bash
git checkout <commit>
cd src && npm ci && npm run build && cd ..
rsync -avz --delete src/dist/client/ USER@SERVER:/var/www/round/html/
```

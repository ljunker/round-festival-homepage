# ECTA Round Dance Festival 2027 – Homepage

Statische Website für das ECTA Round Dance Festival 2027 in Hamburg, erreichbar unter
<https://rdf2027.ecta.de>. Das Design folgt dem Einladungs-Flyer
(Repo `rdf-flyer`, `Round-Dance-Festival-2027_Flyer-Entwurf.pdf`, Seite 1).

## Aufbau

| Pfad | Inhalt |
|---|---|
| `src/content.de.json` | alle Texte und Termindaten (Quelle). Daraus werden `src/generated/content.public.json` und die Kalenderdatei `.ics` erzeugt |
| `src/design-tokens.json` | Farben, Schrift, Abstände |
| `src/app/` | Startseite (`page.tsx`), Layout und CSS |
| `src/app/accommodation/`, `src/app/directions/` | Unterseiten `/accommodation` (Unterkunft) und `/directions` (Anreise), wie auf der Infoseite des Flyers verlinkt, außerdem von der Startseite (Info-Box). Inhalte zweisprachig (DE/EN) in `content.de.json` unter `subpages`; Recherchequellen und Stand unter `editorial.researchSources`. Angaben (Fahrpläne, Hotels) vor dem Festival erneut prüfen |
| `.claude/skills/hvv-fahrten/` | Skill zum Neuberechnen der ÖPNV-Verbindungen über die hvv-Fahrplanauskunft (Skript `scripts/hvv-verbindungen.cjs`, braucht Playwright) und zum Einpflegen in `content.de.json` |
| `src/app/_components/` | gemeinsame Bausteine (Flächen, Kopfbereich, Unterseiten-Vorlage, ÖPNV-Zeitleiste in `transit.tsx`) |
| `src/app/_components/ui/` | [shadcn/ui](https://ui.shadcn.com)-Komponenten (Card, Badge, Tabs, Table, Button, Separator), eingebunden über Tailwind CSS v4 ohne Preflight; das bisherige CSS liegt in der Ebene `site` (siehe Anfang von `globals.css`). Neue Komponenten: `npx shadcn@latest add <name>` im Ordner `src`, danach den Import von `cn` auf `../../_lib/utils` prüfen |
| `src/public/` | Grafiken, Schriften, `og.png` (Vorschaubild für Links), Favicon |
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

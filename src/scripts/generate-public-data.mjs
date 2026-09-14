import { mkdir, readFile, writeFile } from 'node:fs/promises';

const sourceUrl = new URL('../../content.de.json', import.meta.url);
const targetUrl = new URL('../generated/content.public.json', import.meta.url);
const source = JSON.parse(await readFile(sourceUrl, 'utf8'));

await mkdir(new URL('../generated/', import.meta.url), { recursive: true });
await writeFile(targetUrl, `${JSON.stringify(source.public, null, 2)}\n`, 'utf8');

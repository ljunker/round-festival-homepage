import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = JSON.parse(
  await readFile(new URL('../../content.de.json', import.meta.url), 'utf8'),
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

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import test from 'node:test';

const repoRoot = fileURLToPath(new URL('../', import.meta.url));
const dataDir = join(repoRoot, 'data');
const readJson = async (file) => JSON.parse(await readFile(join(dataDir, file), 'utf8'));

test('the inline application script parses', async () => {
  const html = await readFile(join(repoRoot, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
    .map((match) => match[1].trim())
    .filter(Boolean);
  assert.ok(scripts.length > 0, 'index.html must contain an inline application script');
  for (const [index, source] of scripts.entries()) {
    assert.doesNotThrow(() => new Script(source, { filename: `index.html:inline-${index + 1}` }));
  }
});

test('PWA metadata names the four-source dictionary collection', async () => {
  const manifest = JSON.parse(await readFile(join(repoRoot, 'manifest.webmanifest'), 'utf8'));
  assert.match(manifest.name, /الأربعة/);
  assert.match(manifest.description, /أوزبكي/);
});

test('three classical dictionaries and Bushro datasets are valid JSON arrays', async () => {
  for (const file of ['maqayis.json', 'mufradat.json', 'bushro.json', 'bushro_uz.json']) {
    const rows = await readJson(file);
    assert.ok(Array.isArray(rows) && rows.length > 0, `${file} must be a non-empty array`);
    assert.ok(rows.every((row) => row && typeof row.root === 'string' && typeof row.text === 'string'), `${file} rows must contain root and text`);
  }
});

test('Lisan chunk manifest and every chunk agree on ordered entry counts', async () => {
  const lisanDir = join(dataDir, 'lisan');
  const manifest = JSON.parse(await readFile(join(lisanDir, 'chunks.json'), 'utf8'));
  assert.ok(Array.isArray(manifest) && manifest.length > 0, 'chunks.json must contain chunks');

  let totalEntries = 0;
  for (const [position, chunk] of manifest.entries()) {
    assert.equal(chunk.idx, position, `chunk index ${position} must be sequential`);
    assert.equal(typeof chunk.file, 'string');
    const file = resolve(lisanDir, chunk.file);
    assert.ok(file.startsWith(`${resolve(lisanDir)}${sep}`), 'chunk path must stay inside data/lisan');
    const rows = JSON.parse(await readFile(file, 'utf8'));
    assert.ok(Array.isArray(rows), `${chunk.file} must contain an array`);
    assert.equal(rows.length, chunk.count, `${chunk.file} count differs from chunks.json`);
    assert.ok(rows.every((row) => row && typeof row.root === 'string' && typeof row.text === 'string'), `${chunk.file} rows must contain root and text`);
    totalEntries += rows.length;
  }
  assert.ok(totalEntries > 0, 'Lisan dataset must have entries');
});

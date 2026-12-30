import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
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

test('PWA metadata names the Uzbek Bushro dictionary', async () => {
  const manifest = JSON.parse(await readFile(join(repoRoot, 'manifest.webmanifest'), 'utf8'));
  assert.match(manifest.name, /Bushro/);
  assert.match(manifest.description, /o‘zbekcha/i);
  assert.equal(manifest.lang, 'uz');
  assert.equal(manifest.dir, 'ltr');
});

test('Bushro datasets are valid non-empty JSON arrays', async () => {
  for (const file of ['bushro.json', 'bushro_uz.json']) {
    const rows = await readJson(file);
    assert.ok(Array.isArray(rows) && rows.length > 0, `${file} must be a non-empty array`);
    assert.ok(
      rows.every((row) => row && typeof row.root === 'string' && typeof row.text === 'string'),
      `${file} rows must contain root and text`
    );
  }
});

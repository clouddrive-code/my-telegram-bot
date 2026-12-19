import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('worker entry exports a fetch handler', async () => {
  const worker = (await import('../src/index.js')).default;
  assert.equal(typeof worker.fetch, 'function');
});

test('no bot token is hard-coded in source', async () => {
  const source = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /[0-9]{8,}:[A-Za-z0-9_-]{30,}/);
});

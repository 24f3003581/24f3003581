import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calendar, summarize } from './data.mjs';
import { runs } from './charts.mjs';
import { wrap } from './cards.mjs';

test('runs computes longest streak and active days accurately', () => {
  assert.deepEqual(runs({ levels: '01230120' }), { best: 3, last: 3, active: 5 });
  assert.deepEqual(runs({ levels: '0000' }), { best: 0, last: -1, active: 0 });
});

test('wrap never drops words', () => {
  const s = 'I build systems that fail honestly and recover cleanly.';
  assert.equal(wrap(s, 20).join(' '), s);
});

test('snapshot.json satisfies calendar and language invariants', () => {
  const d = JSON.parse(readFileSync('scripts/snapshot.json', 'utf8'));
  assert.match(d.levels, /^[0-4]+$/);
  assert.equal(d.levels.length, (Date.parse(d.end) - Date.parse(d.start)) / 86400000 + 1);
  assert.equal(Object.values(d.quarters).reduce((a, b) => a + b, 0), d.count);
  assert(Object.values(d.languages).reduce((a, b) => a + b, 0) <= d.count);
});

test('summarize excludes forks and private repos', () => {
  const out = summarize([
    { id: 1, owner: { login: '24f3003581' }, fork: false, private: false, created_at: '2026-04-06T00:00:00Z', language: 'C++' },
    { id: 2, owner: { login: '24f3003581' }, fork: true, private: false, created_at: '2026-04-06T00:00:00Z', language: 'Dart' },
    { id: 3, owner: { login: '24f3003581' }, fork: false, private: true, created_at: '2026-04-06T00:00:00Z', language: 'Python' },
  ]);
  assert.equal(out.count, 1);
  assert.deepEqual(out.languages, { 'C++': 1 });
  assert.deepEqual(out.quarters, { '2026-Q2': 1 });
});

test('calendar throws on missing headline', () => {
  assert.throws(() => calendar('<div></div>'));
});

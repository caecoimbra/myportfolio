import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { calendarRange } from '../dist/github-pulse-range.js';
import { fetchCalendar, parseCalendar } from '../lib/github-pulse.js';
import { getPulse } from '../functions/api/github-pulse.js';

const snapshot = JSON.parse(await readFile(new URL('../dist/data/github-pulse.json', import.meta.url)));
const updated = new Date(snapshot.updatedAt);
const dayMs = 86_400_000;

test('six rolling months include today and clamp the cutoff to the last day of shorter months', () => {
  for (const [to, from] of [
    ['2024-02-29', '2023-08-30'], ['2024-08-31', '2024-03-01'],
    ['2025-08-30', '2025-03-01'], ['2025-03-31', '2024-10-01'],
    ['2026-12-01', '2026-06-02']
  ]) assert.deepEqual(calendarRange(new Date(to + 'T23:59:59Z')), { from, to });
});

test('the anonymous calendar covers every UTC day in the previous six months', async () => {
  assert.deepEqual(calendarRange(updated), { from: snapshot.from, to: snapshot.to });
  assert.equal(snapshot.days.length, (Date.parse(snapshot.to) - Date.parse(snapshot.from)) / dayMs + 1);
  assert.equal(snapshot.total, snapshot.days.reduce((sum, day) => sum + day.count, 0));
  const cells = snapshot.days.toReversed().map(({ date, level }) =>
    `<td data-level="${level}" id="d-${date}" data-date="${date}"></td>`);
  const labels = snapshot.days.map(({ date, count }) =>
    `<tool-tip for="d-${date}">${count || 'No'} contribution${count === 1 ? '' : 's'} on ${date}.</tool-tip>`);
  const html = [...cells, ...labels].join('\n');
  const result = await fetchCalendar(updated, (url, options) => {
    assert.equal(url, 'https://github.com/users/caecoimbra/contributions');
    assert.equal(options.redirect, 'manual'); // workerd supports only manual or follow.
    assert.deepEqual(Object.keys(options.headers).sort(), ['Accept', 'Accept-Language', 'User-Agent']);
    return new Response(html);
  });
  assert.deepEqual(result, snapshot);
  assert.throws(() => parseCalendar(html.replace(cells[0], ''), updated), /Incomplete/);
  assert.throws(() => parseCalendar(html.replace(labels[0], ''), updated), /Invalid/);
});

test('the cache serves one profile, refreshes hourly and expires outage data after 24 hours', async () => {
  const key = 'https://portfolio.example/.portfolio-cache/github-pulse-six-months';
  const context = { request: new Request('https://portfolio.example/api/github-pulse?login=other'), waitUntil: promise => promise };
  const cache = {
    match: url => { assert.equal(url, key); return Response.json(snapshot); },
    put: (url, response) => {
      assert.equal(url, key);
      assert.equal(response.headers.get('Cache-Control'), 'public, max-age=86400');
      return Promise.resolve();
    }
  };
  let calls = 0;
  const get = (ageSeconds, fail) => getPulse(context, {
    cache, now: new Date(+updated + ageSeconds * 1000),
    load: async () => {
      calls++;
      if (fail) throw new Error('unavailable');
      return snapshot;
    }
  });
  assert.equal((await get(3599)).headers.get('Cache-Control'), 'public, max-age=1');
  assert.equal(calls, 0);
  assert.equal((await get(3600)).headers.get('Cache-Control'), 'public, max-age=3600');
  assert.equal(calls, 1);
  assert.equal((await get(86399, true)).headers.get('Cache-Control'), 'public, max-age=1');
  assert.equal((await get(86400, true)).status, 503);
  assert.equal((await get(-10, true)).status, 503);
});

test('a cached calendar refreshes when the UTC date changes', async () => {
  const previous = { ...snapshot, updatedAt: snapshot.to + 'T23:59:00Z' };
  const cache = { match: () => Response.json(previous), put: async () => {} };
  const context = { request: new Request('https://example.org/api/github-pulse'), waitUntil() {} };
  let refreshes = 0;
  const load = async () => { refreshes++; return snapshot; };
  const get = delay => getPulse(context, { cache, now: new Date(Date.parse(previous.updatedAt) + delay), load });
  assert.equal((await get(1000)).headers.get('Cache-Control'), 'public, max-age=59');
  assert.equal(refreshes, 0);
  await get(60000);
  assert.equal(refreshes, 1);
});

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { calendarRange, fetchCalendar, parseCalendar } from '../lib/github-pulse.js';
import { getPulse } from '../functions/api/github-pulse.js';

const snapshot = JSON.parse(await readFile(new URL('../dist/data/github-pulse.json', import.meta.url)));
const updated = new Date(snapshot.updatedAt);
const dayMs = 86_400_000;

test('the anonymous calendar covers every UTC day in the previous 12 months', async () => {
  assert.deepEqual(calendarRange(new Date('2024-02-29')), { from: '2023-03-01', to: '2024-02-29' });
  assert.deepEqual(calendarRange(new Date('2025-02-28')), { from: '2024-02-29', to: '2025-02-28' });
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
  const key = 'https://portfolio.example/.portfolio-cache/github-pulse-v1';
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

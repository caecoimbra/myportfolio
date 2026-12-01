import { fetchCalendar } from '../../lib/github-pulse.js';

const hour = 3600;
const day = 24 * hour;

function json(calendar, maxAge) {
  return Response.json(calendar, {
    headers: { 'Cache-Control': `public, max-age=${maxAge}`, 'X-Content-Type-Options': 'nosniff' }
  });
}

export async function getPulse(context, { cache = globalThis.caches?.default, now = new Date(), load = fetchCalendar } = {}) {
  // One entry per deployment, regardless of the query or visitor's headers.
  const key = new URL('/.portfolio-cache/github-pulse-six-months', context.request.url).href;
  const stored = await cache?.match(key);
  const calendar = stored && await stored.json();
  const age = calendar ? Math.floor((+now - Date.parse(calendar.updatedAt)) / 1000) : Infinity;
  const today = now.toISOString().slice(0, 10);
  const untilMidnight = day - (now.getUTCHours() * 3600 + now.getUTCMinutes() * 60 + now.getUTCSeconds());
  if (age >= 0 && age < hour && calendar.to === today) return json(calendar, Math.min(hour - age, untilMidnight));

  try {
    const fresh = await load(now);
    if (cache) context.waitUntil(cache.put(key, json(fresh, day)));
    return json(fresh, Math.min(hour, untilMidnight));
  } catch (error) {
    if (age >= 0 && age < day) return json(calendar, Math.min(60, day - age));
    const reason = /^(GitHub HTTP \d{3}|Invalid contribution day|Incomplete contribution calendar|Unexpected calendar size)$/.test(error.message)
      ? error.message : error.name;
    console.warn('GitHub Pulse refresh failed:', error.message);
    return Response.json({ available: false }, {
      status: 503, headers: { 'Cache-Control': 'no-store', 'X-Pulse-Status': reason }
    });
  }
}

export function onRequestGet(context) {
  return getPulse(context);
}

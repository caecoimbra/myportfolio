const dayMs = 86_400_000;
const dateKey = date => date.toISOString().slice(0, 10);

export function calendarRange(now) {
  const end = new Date(dateKey(now));
  const anniversary = new Date(end);
  anniversary.setUTCFullYear(end.getUTCFullYear() - 1);
  // February 29 has February 28 as its anniversary in a non-leap year.
  if (anniversary.getUTCMonth() !== end.getUTCMonth()) anniversary.setUTCDate(0);
  return { from: dateKey(new Date(+anniversary + dayMs)), to: dateKey(end) };
}

// GitHub publishes the intensity on each cell and the count in its linked accessible label.
export function parseCalendar(html, now) {
  const { from, to } = calendarRange(now);
  const counts = new Map();
  for (const [, attributes, label] of html.matchAll(/<tool-tip\b([^>]*)>([^<]*)<\/tool-tip>/gi)) {
    const id = /\bfor="([^"]+)"/.exec(attributes)?.[1];
    const count = /^\s*(No|\d+|\d{1,3}(?:,\d{3})+) contributions? on\b/i.exec(label)?.[1];
    if (id && count) counts.set(id, count.toLowerCase() === 'no' ? 0 : Number(count.replaceAll(',', '')));
  }
  const byDate = new Map();
  for (const [cell] of html.matchAll(/<td\b[^>]*>/gi)) {
    const date = /\bdata-date="(\d{4}-\d{2}-\d{2})"/.exec(cell)?.[1];
    if (!date || date < from || date > to) continue;
    const count = counts.get(/\bid="([^"]+)"/.exec(cell)?.[1]);
    const level = /\bdata-level="([0-4])"/.exec(cell)?.[1];
    if (!Number.isSafeInteger(count) || level === undefined || byDate.has(date)) {
      throw new Error('Invalid contribution day');
    }
    byDate.set(date, { date, count, level: Number(level) });
  }
  const days = [];
  let total = 0;
  for (let time = Date.parse(from); time <= Date.parse(to); time += dayMs) {
    const day = byDate.get(dateKey(new Date(time)));
    if (!day) throw new Error('Incomplete contribution calendar');
    days.push(day);
    total += day.count;
  }
  return { login: 'caecoimbra', from, to, updatedAt: now.toISOString(), total, days };
}

export async function fetchCalendar(now, fetcher = fetch) {
  const response = await fetcher('https://github.com/users/caecoimbra/contributions', {
    headers: { Accept: 'text/html', 'Accept-Language': 'en', 'User-Agent': 'caecoimbra-portfolio' },
    redirect: 'error',
    signal: AbortSignal.timeout(4000)
  });
  if (!response.ok || !response.body) throw new Error('Contribution calendar unavailable');
  const decoder = new TextDecoder();
  let html = '';
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.byteLength;
    if (size > 1024 * 1024) throw new Error('Unexpected calendar size');
    html += decoder.decode(chunk, { stream: true });
  }
  return parseCalendar(html + decoder.decode(), now);
}

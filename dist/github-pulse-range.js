export const dayMs = 86_400_000;

export function calendarRange(now) {
  const year = now.getUTCFullYear();
  const targetMonth = now.getUTCMonth() - 6;
  const lastDay = new Date(Date.UTC(year, targetMonth + 1, 0)).getUTCDate();
  const cutoff = Math.min(now.getUTCDate(), lastDay);
  const start = new Date(Date.UTC(year, targetMonth, cutoff + 1));
  return { from: start.toISOString().slice(0, 10), to: now.toISOString().slice(0, 10) };
}

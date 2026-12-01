import { calendarRange, dayMs } from './github-pulse-range.js';

function dateOf(day) {
  return new Date(day + 'T00:00:00Z');
}

function validCalendar(calendar) {
  if (calendar?.login !== 'caecoimbra' || !Array.isArray(calendar.days)) return false;
  const age = Date.now() - Date.parse(calendar.updatedAt);
  if (!(age >= 0 && age <= dayMs)) return false;
  const { days, from, to, total } = calendar;
  const expected = calendarRange(new Date(calendar.updatedAt));
  if (from !== expected.from || to !== expected.to || days[0]?.date !== from || days.at(-1)?.date !== to) return false;
  const first = dateOf(from).getTime();
  return days.every((day, index) => dateOf(day.date).getTime() === first + index * dayMs
    && Number.isSafeInteger(day.count) && day.count >= 0
    && Number.isInteger(day.level) && day.level >= 0 && day.level <= 4)
    && days.reduce((sum, day) => sum + day.count, 0) === total;
}

async function loadCalendar(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error('Calendar unavailable');
    const calendar = await response.json();
    if (!validCalendar(calendar)) throw new Error('Invalid calendar');
    return calendar;
  } finally {
    clearTimeout(timer);
  }
}

export async function mountPulse(section) {
  const calendar = await loadCalendar('/api/github-pulse?period=6m').catch(() => loadCalendar('/data/github-pulse.json?period=6m'));
  const { days } = calendar;
  const dates = days.map(day => dateOf(day.date));
  const offset = dates[0].getUTCDay();
  const weeks = Math.ceil((offset + days.length) / 7);
  const table = section.querySelector('table');
  const scroller = table.parentElement;
  const summary = section.querySelector('[data-pulse-summary]');
  const detail = section.querySelector('[data-pulse-day]');
  const updated = section.querySelector('[data-pulse-updated]');
  const buttons = [];
  const weekdays = [];
  const months = [];
  let selected = days.length - 1;

  // Each column represents a Sunday–Saturday week. Only real dates are interactive.
  const monthRow = table.createTHead().insertRow();
  monthRow.setAttribute('aria-hidden', 'true');
  monthRow.insertCell();
  for (let week = 0; week < weeks; week++) {
    const date = dates[Math.max(0, week * 7 - offset)];
    const previous = months.at(-1);
    if (previous && previous.date.getUTCMonth() === date.getUTCMonth()) {
      previous.cell.colSpan++;
    } else {
      months.push({ date, cell: monthRow.insertCell() });
    }
  }
  const body = table.createTBody();
  for (let weekday = 0; weekday < 7; weekday++) {
    const row = body.insertRow();
    const heading = document.createElement('th');
    heading.scope = 'row';
    row.append(heading);
    weekdays.push(heading);
    for (let week = 0; week < weeks; week++) {
      const index = week * 7 + weekday - offset;
      const cell = row.insertCell();
      if (index < 0 || index >= days.length) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.day = index;
      button.dataset.level = days[index].level;
      button.tabIndex = index === selected ? 0 : -1;
      cell.append(button);
      buttons[index] = button;
    }
  }
  table.style.setProperty('--pulse-weeks', weeks);
  delete summary.dataset.i18n;

  function localize() {
    const locale = document.documentElement.lang;
    const en = locale === 'en';
    const formatter = options => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
    const fullDate = formatter({ dateStyle: 'full' });
    const shortDate = formatter({ dateStyle: 'medium' });
    const timestamp = formatter({ dateStyle: 'medium', timeStyle: 'short' });
    const month = formatter({ month: 'short' });
    const weekday = formatter({ weekday: 'short' });
    const number = new Intl.NumberFormat(locale);
    function contributions(count) {
      const noun = en ? (count === 1 ? 'contribution' : 'contributions') : (count === 1 ? 'contribuição' : 'contribuições');
      return number.format(count) + ' ' + noun;
    }
    summary.textContent = contributions(calendar.total) + (en ? ' in the last six months' : ' nos últimos seis meses') + ' · ' + shortDate.formatRange(dates[0], dates.at(-1));
    updated.textContent = (en ? 'Updated ' : 'Atualizado em ') + timestamp.format(new Date(calendar.updatedAt)) + ' (UTC)';
    for (const heading of months) {
      heading.cell.textContent = heading.cell.colSpan >= 2 ? month.format(heading.date).replace('.', '') : '';
    }
    weekdays.forEach((heading, i) => {
      const date = new Date(Date.UTC(2024, 0, 7 + i)); // January 7 was a Sunday.
      heading.textContent = weekday.format(date).replace('.', '');
    });
    buttons.forEach((button, i) => {
      const label = fullDate.format(dates[i]) + ' · ' + contributions(days[i].count);
      button.setAttribute('aria-label', label);
      button.title = label;
    });
    detail.textContent = buttons[selected].title;
  }

  function select(button) {
    buttons[selected].tabIndex = -1;
    selected = Number(button.dataset.day);
    button.tabIndex = 0;
    detail.textContent = button.title;
  }
  function selectTarget(event) {
    if (event.target.matches('button[data-day]')) select(event.target);
  }
  table.addEventListener('click', selectTarget);
  table.addEventListener('focusin', selectTarget);
  table.addEventListener('keydown', event => {
    if (!event.target.matches('button[data-day]')) return;
    const next = {
      ArrowLeft: selected - 7, ArrowRight: selected + 7,
      ArrowUp: selected - 1, ArrowDown: selected + 1,
      Home: 0, End: days.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    buttons[Math.max(0, Math.min(next, days.length - 1))].focus();
  });
  localize();
  document.addEventListener('portfolio:languagechange', localize);
  section.querySelector('[data-pulse-content]').hidden = false;
  scroller.scrollLeft = scroller.scrollWidth;
}

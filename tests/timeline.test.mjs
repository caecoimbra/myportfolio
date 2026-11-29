import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(project, 'dist/index.html'), 'utf8');
const app = fs.readFileSync(path.join(project, 'dist/app.js'), 'utf8');
const script = fs.readFileSync(path.join(project, 'dist/timeline.js'), 'utf8');
const definitions = {};
vm.runInNewContext(app.slice(0, app.indexOf('const root =')) + '\n;globalThis.copy = translations;', definitions);

function classes(initial = []) {
  const items = new Set(initial);
  return {
    add: name => items.add(name), remove: name => items.delete(name), contains: name => items.has(name),
    toggle: (name, value) => value ? items.add(name) : items.delete(name),
  };
}

function createTimeline({ reduced = false, touch = false, layout } = {}) {
  let time = 0;
  let timerId = 0;
  const timers = new Map();
  const motion = { matches: reduced, addEventListener(type, callback) { this.onChange = callback; } };
  const fields = { '.date': { textContent: '' }, strong: { textContent: '' }, p: { textContent: '' } };
  const panel = {
    classList: classes(['is-open']), style: { setProperty(key, value) { this[key] = value; } },
    querySelector: selector => fields[selector] || {},
  };
  const range = {
    value: '0', attributes: {}, listeners: {},
    setAttribute(key, value) { this.attributes[key] = value; },
    addEventListener(type, callback) { this.listeners[type] = callback; },
  };
  const buttons = Array.from({ length: 5 }, (_, index) => ({
    dataset: { index: String(index) }, attributes: {},
    setAttribute(key, value) { this.attributes[key] = value; },
    addEventListener(type, callback) { this.click = callback; },
  }));
  const line = { style: { left: '0%' }, classList: classes(['is-open']) };
  const handle = { style: { left: '0%' } };
  const halo = { textContent: '', addEventListener(type, callback) { this.click = callback; } };
  const group = { attributes: {}, setAttribute(key, value) { this.attributes[key] = value; } };
  const elements = { '.featured': panel, '.time-range': range, '.periods': group, '.slider-grid': { getBoundingClientRect: () => ({ left: 0 }) }, '.slider-handle': handle, '.slider-dust': {}, '.drawer-line': line, '.halo-control': halo };
  const root = {
    classList: classes(), hidden: true, style: { setProperty(key, value) { this[key] = value; } },
    querySelector: selector => elements[selector], querySelectorAll: () => buttons,
  };
  const fallback = { hidden: false };
  const scrolls = [];
  let scene;
  if (layout) {
    const shell = { offsetHeight: layout.shellHeight, getBoundingClientRect: () => ({ top: 0 }) };
    root.closest = () => ({
      querySelector: () => shell,
      hasAttribute: () => layout.pinned,
      getBoundingClientRect: () => ({ top: -250 }),
      style: { getPropertyValue: key => key === '--scene-distance' ? '1000px' : '-200px' },
    });
    root.getBoundingClientRect = () => ({ top: layout.controlsTop });
  }
  const listeners = {};
  const context = {
    translations: definitions.copy, language: 'pt',
    document: { querySelector: selector => ({
      '#journey-slider': root, '#timeline-fallback': fallback, '.header': { getBoundingClientRect: () => ({ height: 64 }) },
    })[selector], addEventListener(type, callback) { listeners[type] = callback; } },
    innerHeight: layout?.height,
    window: {
      matchMedia(query) {
        if (query.includes('prefers-reduced-motion')) return motion;
        return { matches: query.includes('pointer') ? touch : !!layout?.narrow };
      },
      createScrollScene: options => { scene = options; },
      scrollBy: options => scrolls.push(options.top),
    }, performance: { now: () => time },
    requestAnimationFrame: () => 1, cancelAnimationFrame() {},
    setTimeout(callback, duration) { const id = ++timerId; timers.set(id, { callback, at: time + duration }); return id; },
    clearTimeout(id) { timers.delete(id); },
  };
  vm.runInNewContext(script, context, { filename: 'timeline.js' });
  function advance(duration) {
    const target = time + duration;
    while (true) {
      const next = [...timers].sort((a, b) => a[1].at - b[1].at)[0];
      if (!next || next[1].at > target) break;
      time = next[1].at; timers.delete(next[0]); next[1].callback();
    }
    time = target;
  }
  function setLanguage(language) { context.language = language; listeners['portfolio:languagechange'](); }
  return { buttons, range, panel, line, handle, fields, motion, root, halo, fallback, group, advance, setLanguage, scene, scrolls };
}

test('the slider replaces a readable fallback only after initialization', () => {
  assert.match(html, /id="journey-slider" hidden/);
  assert.match(html, /id="timeline-fallback"/);
  const page = createTimeline();
  assert.equal(page.root.hidden, false);
  assert.equal(page.fallback.hidden, true);
  assert.equal(page.fields.strong.textContent, 'Do Tumblr às primeiras encomendas');
});

test('the drawer closes before the light travels and opens at the chosen period', () => {
  const page = createTimeline();
  page.buttons[1].click();
  assert.equal(page.panel.classList.contains('is-open'), false);
  assert.equal(page.line.classList.contains('is-open'), false);
  assert.equal(page.handle.style.left, '0%');
  page.advance(400);
  assert.equal(page.handle.style.left, '25%');
  page.advance(800);
  assert.equal(page.fields.strong.textContent, 'Da interface ao banco de dados, na Trybe');
  assert.equal(page.line.classList.contains('is-open'), true);
  assert.equal(page.panel.classList.contains('is-open'), false);
  page.advance(200);
  assert.equal(page.panel.classList.contains('is-open'), true);
});

test('a compact phone pins the controls after the introduction only when the episode fits', () => {
  const layout = { narrow: true, height: 568, shellHeight: 746, controlsTop: 272 };
  const phone = createTimeline({ touch: true, layout: { ...layout, pinned: true } });
  assert.equal(phone.scene.top(), 64 + 8 - 272);
  assert.equal(phone.scene.enabled(), true);
  phone.buttons[4].click();
  assert.equal(phone.fields.strong.textContent, 'Engenharia de Software e um jogo publicado');
  assert.equal(phone.handle.style.left, '100%');
  assert.deepEqual(phone.scrolls, [850]);
  const short = createTimeline({ layout: { ...layout, height: 350 } });
  assert.equal(short.scene.enabled(), false);
  assert.equal(short.root.hidden, false);
  assert.equal(short.fallback.hidden, true);
});

test('range input and rapid changes settle on the most recent selection', () => {
  const page = createTimeline();
  page.buttons[1].click();
  page.advance(150);
  page.range.value = '4';
  page.range.listeners.input();
  page.advance(250);
  assert.equal(page.handle.style.left, '100%');
  page.advance(1000);
  assert.equal(page.fields.strong.textContent, 'Engenharia de Software e um jogo publicado');
  assert.match(page.fields.p.textContent, /Engenharia de Software/);
  assert.equal(page.buttons[4].attributes['aria-pressed'], 'true');
});

test('changing language updates the current content, labels and pause control', () => {
  const page = createTimeline({ reduced: true });
  page.buttons[2].click();
  page.halo.click();
  page.setLanguage('en');
  assert.equal(page.fields.strong.textContent, 'From customer support to team supervision at Concilig');
  assert.match(page.range.attributes['aria-valuetext'], /From customer support to team supervision at Concilig/);
  assert.equal(page.group.attributes['aria-label'], 'Periods of the journey');
  assert.equal(page.halo.textContent, 'Resume glow');
  page.halo.click();
  assert.equal(page.halo.textContent, 'Pause glow');
  page.setLanguage('pt');
  assert.equal(page.fields.strong.textContent, 'Do atendimento à supervisão na Concilig');
});

test('reduced motion immediately selects content and can settle an ongoing transition', () => {
  const page = createTimeline();
  page.buttons[4].click();
  page.motion.matches = true;
  page.motion.onChange({ matches: true });
  assert.equal(page.handle.style.left, '100%');
  assert.equal(page.fields.strong.textContent, 'Engenharia de Software e um jogo publicado');
  page.advance(2000);
  assert.equal(page.panel.classList.contains('is-open'), true);
  page.buttons[3].click();
  assert.equal(page.handle.style.left, '75%');
  assert.equal(page.fields.strong.textContent, 'Front-end na Wexark e na Penumbra Digital');
});

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(project, 'prototypes/estudos-trajetoria.html'), 'utf8');
const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];

function classes(initial = []) {
  const items = new Set(initial);
  return {
    add: name => items.add(name), remove: name => items.delete(name), contains: name => items.has(name),
    toggle: (name, value) => value ? items.add(name) : items.delete(name),
  };
}

function createTimeline({ reduced = false } = {}) {
  let time = 0;
  let timerId = 0;
  const timers = new Map();
  const motion = { matches: reduced, addEventListener(type, callback) { this.onChange = callback; } };
  const note = { hidden: true };
  const fields = { '.date': { textContent: '2013 — 2015' }, strong: { textContent: 'Primeiras descobertas' }, p: { textContent: '' }, '.draft-note': note };
  const panel = {
    classList: classes(['is-open']),
    style: { setProperty(key, value) { this[key] = value; } },
    querySelector: selector => fields[selector],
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
  const halo = { textContent: 'Pausar brilho', addEventListener(type, callback) { this.click = callback; } };
  const elements = { '.featured': panel, '.time-range': range, '.slider-grid': {}, '.slider-handle': handle, '.slider-dust': {}, '.drawer-line': line, '.halo-control': halo };
  const root = {
    classList: classes(),
    style: { setProperty(key, value) { this[key] = value; } },
    querySelector: selector => elements[selector],
    querySelectorAll: selector => selector === '.preview-item' ? [] : buttons,
  };
  const context = {
    document: { getElementById: () => root }, window: { matchMedia: () => motion },
    performance: { now: () => time }, requestAnimationFrame: () => 1, cancelAnimationFrame() {},
    setTimeout(callback, duration) { const id = ++timerId; timers.set(id, { callback, at: time + duration }); return id; },
    clearTimeout(id) { timers.delete(id); },
  };
  vm.runInNewContext(script, context, { filename: 'estudos-trajetoria.html' });
  function advance(duration) {
    const target = time + duration;
    while (true) {
      const next = [...timers].sort((a, b) => a[1].at - b[1].at)[0];
      if (!next || next[1].at > target) break;
      time = next[1].at;
      timers.delete(next[0]);
      next[1].callback();
    }
    time = target;
  }
  return { buttons, range, panel, line, handle, fields, note, motion, root, halo, advance };
}

test('the drawer closes before the light travels, then opens at the selected date', () => {
  const page = createTimeline();
  page.buttons[1].click();
  assert.equal(page.panel.classList.contains('is-open'), false);
  assert.equal(page.line.classList.contains('is-open'), false);
  assert.equal(page.handle.style.left, '0%');
  page.advance(400);
  assert.equal(page.handle.style.left, '25%');
  page.advance(800);
  assert.equal(page.line.classList.contains('is-open'), true);
  assert.equal(page.fields.strong.textContent, 'Formação e fundamentos');
  assert.equal(page.panel.classList.contains('is-open'), false);
  page.advance(200);
  assert.equal(page.panel.classList.contains('is-open'), true);
});

test('rapid date changes select the latest requested date', () => {
  const page = createTimeline();
  page.buttons[1].click();
  page.advance(150);
  page.buttons[4].click();
  page.advance(250);
  assert.equal(page.handle.style.left, '100%');
  page.advance(800);
  assert.equal(page.fields.strong.textContent, 'Novos caminhos');
  assert.equal(page.note.hidden, false);
  assert.equal(page.buttons[4].attributes['aria-pressed'], 'true');
});

test('reduced motion presents the selected content immediately', () => {
  const page = createTimeline({ reduced: true });
  page.buttons[3].click();
  assert.equal(page.handle.style.left, '75%');
  assert.equal(page.fields.strong.textContent, 'Interfaces em prática');
  assert.equal(page.panel.classList.contains('is-open'), true);
  assert.equal(page.range.attributes['aria-valuetext'], '2023: Interfaces em prática');
});

test('switching to reduced motion during a transition settles on the latest date', () => {
  const page = createTimeline();
  page.buttons[4].click();
  page.motion.matches = true;
  page.motion.onChange({ matches: true });
  assert.equal(page.handle.style.left, '100%');
  assert.equal(page.fields.strong.textContent, 'Novos caminhos');
  page.advance(2000);
  assert.equal(page.handle.style.left, '100%');
});

test('the visitor can pause and resume the continuously animated halo', () => {
  const page = createTimeline();
  page.halo.click();
  assert.equal(page.root.classList.contains('halo-paused'), true);
  assert.equal(page.halo.textContent, 'Retomar brilho');
  page.halo.click();
  assert.equal(page.root.classList.contains('halo-paused'), false);
  assert.equal(page.halo.textContent, 'Pausar brilho');
});

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(project, 'dist/index.html'), 'utf8');
const app = fs.readFileSync(path.join(project, 'dist/app.js'), 'utf8');

class Element {
  constructor(dataset = {}) {
    this.dataset = dataset;
    this.attributes = {};
    this.listeners = new Map();
    this.style = { setProperty: (key, value) => { this.style[key] = value; } };
    const names = new Set();
    this.classList = {
      add: name => names.add(name), remove: name => names.delete(name),
      contains: name => names.has(name),
      toggle: (name, value) => value ? names.add(name) : names.delete(name),
    };
    this.textContent = '';
    this.innerHTML = '';
    this.hidden = false;
  }

  addEventListener(type, callback) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(callback);
  }

  removeEventListener(type, callback) {
    this.listeners.set(type, (this.listeners.get(type) || []).filter(item => item !== callback));
  }

  dispatch(type, properties = {}) {
    const event = {
      target: this, cancelable: true, defaultPrevented: false,
      preventDefault() { this.defaultPrevented = true; },
      stopImmediatePropagation() {}, ...properties,
    };
    for (const callback of [...(this.listeners.get(type) || [])]) callback(event);
    return event;
  }

  dispatchEvent(event) { return this.dispatch(event.type, event); }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name] ?? null; }
  closest() { return null; }
  matches() { return false; }
  focus() { this.focused = true; }
  setPointerCapture() {}
}

function createPage({ reduced = false, storage = {}, clipboard } = {}) {
  let now = 0;
  let timerId = 0;
  const timers = new Map();
  const root = new Element({ theme: 'cobre' });
  const appearance = new Element();
  const appearancePanel = new Element();
  appearancePanel.hidden = true;
  const menu = new Element();
  const navigation = new Element();
  const brand = new Element();
  const coin = new Element({ face: 'art' });
  coin.getBoundingClientRect = () => ({ top: 10, bottom: 310, left: 10, right: 310 });
  const coinStatus = new Element();
  const coinMotion = new Element();
  const switcher = new Element();
  const feedback = new Element();
  const copy = new Element();
  const email = new Element();
  email.textContent = 'contato@example.com';
  const contactArrow = new Element();
  const themeColor = new Element();
  const year = new Element();
  const buttons = ['pt', 'en', 'pt', 'en'].map(language => new Element({ language }));
  const themeInputs = ['cobre', 'neblina', 'iris'].map(theme => {
    const input = new Element();
    input.value = theme;
    return input;
  });
  appearancePanel.querySelector = () => themeInputs.find(input => input.checked);
  const navigationLinks = ['#trajetoria', '#projetos', '#sobre', '#contato'].map(href => {
    const link = new Element();
    link.setAttribute('href', href);
    return link;
  });
  navigation.querySelectorAll = () => navigationLinks;
  const timeline = Array.from({ length: 5 }, () => {
    const item = new Element();
    item.open = false;
    item.summary = new Element();
    item.querySelector = () => item.summary;
    return item;
  });
  const translated = [...html.matchAll(/data-i18n="([\w]+)"/g)].map(match => new Element({ i18n: match[1] }));
  const selectors = {
    '#appearance-toggle': appearance, '#appearance-panel': appearancePanel,
    '#menu-toggle': menu, '#navegacao': navigation, '#hero-coin': coin,
    '#coin-status': coinStatus, '#coin-motion': coinMotion, '.brand': brand,
    '#copy-email': copy, '.contact__email > a': email, '.contact__arrow': contactArrow, '#copy-feedback': feedback,
    '.language-switch': switcher, '#year': year,
    'meta[name="description"]': new Element(), 'meta[name="theme-color"]': themeColor,
  };
  const document = new Element();
  document.documentElement = root;
  document.body = new Element();
  document.readyState = 'complete';
  document.querySelector = selector => {
    const radio = selector.match(/^input\[name="theme"\]\[value="([^"]+)"\]$/);
    return radio ? themeInputs.find(input => input.value === radio[1]) : selectors[selector] ?? null;
  };
  document.querySelectorAll = selector => ({
    '[data-i18n]': translated, '[data-language]': buttons, '.language-switch': [switcher],
    'input[name="theme"]': themeInputs, '.timeline details': timeline,
  })[selector] || [];
  const window = new Element();
  window.innerHeight = 800;
  window.innerWidth = 1200;
  window.matchMedia = () => ({ matches: reduced });
  const localStorage = {
    getItem: key => storage[key] ?? null,
    setItem: (key, value) => { storage[key] = value; },
  };
  const context = {
    document, window, localStorage, navigator: { clipboard }, Event: class { constructor(type) { this.type = type; } },
    setTimeout(callback, duration) { const id = ++timerId; timers.set(id, { callback, at: now + duration }); return id; },
    clearTimeout(id) { timers.delete(id); },
  };
  vm.runInNewContext(app, context, { filename: 'app.js' });
  function advance(duration) {
    const target = now + duration;
    while (true) {
      const next = [...timers].sort((a, b) => a[1].at - b[1].at)[0];
      if (!next || next[1].at > target) break;
      now = next[1].at;
      timers.delete(next[0]);
      next[1].callback();
    }
    now = target;
  }
  return { document, window, root, coin, coinStatus, coinMotion, appearance, appearancePanel, menu, navigation, navigationLinks, timeline, buttons, switcher, themeInputs, themeColor, translated, copy, feedback, storage, advance };
}

test('all visible translations exist in both languages', () => {
  const definitions = app.slice(0, app.indexOf('const root =')) + '\n;globalThis.translationsForTest = translations;';
  const context = {};
  vm.runInNewContext(definitions, context);
  const keys = [...html.matchAll(/data-i18n="([\w]+)"/g)].map(match => match[1]);
  for (const key of keys) {
    assert.ok(context.translationsForTest.pt[key], `Portuguese: ${key}`);
    assert.ok(context.translationsForTest.en[key], `English: ${key}`);
  }
});

test('language controls update both switches, content, metadata and stored preference', () => {
  const page = createPage();
  page.buttons[1].dispatch('click');
  assert.equal(page.root.lang, 'en');
  assert.equal(page.buttons[3].getAttribute('aria-pressed'), 'true');
  assert.equal(page.switcher.dataset.active, 'en');
  assert.match(page.document.title, /Software development/);
  assert.match(page.translated.find(element => element.dataset.i18n === 'projectsTitle').innerHTML, /Projects/);
  assert.equal(page.translated.find(element => element.dataset.i18n === 'aboutArtCaption').innerHTML, 'OUTSIDE THE EDITOR');
  assert.equal(page.storage['cc-language'], 'en');
  page.buttons[2].dispatch('click');
  assert.equal(page.root.lang, 'pt-BR');
  assert.equal(page.buttons[0].getAttribute('aria-pressed'), 'true');
});

test('invalid stored language falls back to Portuguese', () => {
  const page = createPage({ storage: { 'cc-language': 'toString' } });
  assert.equal(page.root.lang, 'pt-BR');
  assert.equal(page.buttons[0].getAttribute('aria-pressed'), 'true');
});

test('theme selection updates the page and is restored on the next visit', () => {
  const page = createPage();
  page.themeInputs[1].dispatch('change');
  assert.equal(page.root.dataset.theme, 'neblina');
  assert.equal(page.themeColor.content, '#f5f2e9');
  assert.equal(page.storage['cc-theme'], 'neblina');
  assert.equal(createPage({ storage: page.storage }).root.dataset.theme, 'neblina');
});

test('mobile menu and appearance panel open, close, and respond to Escape', () => {
  const page = createPage();
  page.menu.dispatch('click');
  assert.equal(page.menu.getAttribute('aria-expanded'), 'true');
  page.appearance.dispatch('click');
  assert.equal(page.appearancePanel.hidden, false);
  assert.equal(page.menu.getAttribute('aria-expanded'), 'false');
  page.document.dispatch('keydown', { key: 'Escape' });
  assert.equal(page.appearancePanel.hidden, true);
  assert.equal(page.appearance.focused, true);
});

test('coin responds to the first wheel gesture, then allows normal scrolling', () => {
  const page = createPage();
  const wheel = () => page.window.dispatch('wheel', { target: page.document.body, deltaY: 80, deltaX: 0 });
  assert.equal(wheel().defaultPrevented, true);
  assert.equal(page.coin.dataset.face, 'photo');
  assert.equal(wheel().defaultPrevented, true);
  page.advance(180);
  assert.equal(wheel().defaultPrevented, false);
});

test('reduced motion leaves scroll alone and permits a manual coin turn', () => {
  const page = createPage({ reduced: true });
  assert.equal(page.window.dispatch('wheel', { target: page.document.body, deltaY: 80, deltaX: 0 }).defaultPrevented, false);
  page.coin.dispatch('click');
  assert.equal(page.coin.dataset.face, 'photo');
  page.coin.dispatch('click');
  assert.equal(page.coin.dataset.face, 'art');
});

test('coin touch gesture turns once and the following swipe can scroll', () => {
  const page = createPage();
  const touch = (x, y) => [{ clientX: x, clientY: y }];
  page.window.dispatch('touchstart', { touches: touch(10, 100) });
  assert.equal(page.window.dispatch('touchmove', { touches: touch(10, 60) }).defaultPrevented, true);
  assert.equal(page.coin.dataset.face, 'photo');
  page.window.dispatch('touchend', { touches: [] });
  page.window.dispatch('touchstart', { touches: touch(10, 100) });
  assert.equal(page.window.dispatch('touchmove', { touches: touch(10, 60) }).defaultPrevented, false);
});

test('coin respects keyboard scrolling and prior pointer interaction', () => {
  const page = createPage();
  const key = () => page.window.dispatch('keydown', { target: page.document.body, key: 'PageDown' });
  assert.equal(key().defaultPrevented, true);
  assert.equal(key().defaultPrevented, true);
  page.window.dispatch('keyup', { key: 'PageDown' });
  assert.equal(key().defaultPrevented, false);
  const hovered = createPage();
  hovered.coin.dispatch('pointerenter', { pointerType: 'mouse' });
  assert.equal(hovered.window.dispatch('wheel', { target: hovered.document.body, deltaY: 80, deltaX: 0 }).defaultPrevented, false);
});

test('language switch can change language by dragging in either direction', () => {
  const page = createPage();
  page.switcher.dispatch('pointerdown', { clientX: 0 });
  page.document.dispatch('pointerup', { clientX: 30 });
  assert.equal(page.root.lang, 'en');
  page.switcher.dispatch('pointerdown', { clientX: 30 });
  page.document.dispatch('pointerup', { clientX: 0 });
  assert.equal(page.root.lang, 'pt-BR');
});

test('timeline opens on hover and a click keeps the chosen detail open', () => {
  const page = createPage();
  const item = page.timeline[0];
  item.dispatch('pointerenter', { pointerType: 'mouse' });
  assert.equal(item.open, true);
  assert.equal(item.summary.dispatch('click', { detail: 1 }).defaultPrevented, true);
  item.dispatch('pointerleave', { pointerType: 'mouse' });
  assert.equal(item.open, true);
});

test('copy feedback handles both clipboard success and fallback', async () => {
  let copied;
  const success = createPage({ clipboard: { async writeText(value) { copied = value; } } });
  success.copy.dispatch('click');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(copied, 'contato@example.com');
  assert.equal(success.feedback.textContent, 'E-mail copiado.');
  const fallback = createPage();
  fallback.copy.dispatch('click');
  assert.equal(fallback.feedback.textContent, 'Copie: contato@example.com');
});

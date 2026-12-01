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
  const root = new Element({ theme: 'cobre' });
  const appearance = new Element();
  const appearancePanel = new Element();
  appearancePanel.hidden = true;
  const menu = new Element();
  const navigation = new Element();
  const brand = new Element();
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
    '#menu-toggle': menu, '#navegacao': navigation,
    '.brand': brand,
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
    setTimeout, clearTimeout,
  };
  vm.runInNewContext(app, context, { filename: 'app.js' });
  return { document, window, root, appearance, appearancePanel, menu, navigation, navigationLinks, timeline, buttons, switcher, themeInputs, themeColor, translated, copy, feedback, storage };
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
  assert.match(page.document.title, /Software engineering/);
  assert.match(page.translated.find(element => element.dataset.i18n === 'projectsTitle').innerHTML, /Projects/);
  assert.equal(page.translated.find(element => element.dataset.i18n === 'studioMore').innerHTML, 'About me');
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
  assert.equal(page.themeColor.content, '#0b1419');
  assert.equal(page.storage['cc-theme'], 'neblina');
  assert.equal(createPage({ storage: page.storage }).root.dataset.theme, 'neblina');
});

test('mobile menu and appearance panel open, close, and respond to Escape', () => {
  const page = createPage();
  page.menu.dispatch('click');
  assert.equal(page.menu.getAttribute('aria-expanded'), 'true');
  assert.equal(page.navigationLinks[0].focused, true);
  page.appearance.dispatch('click');
  assert.equal(page.appearancePanel.hidden, false);
  assert.equal(page.menu.getAttribute('aria-expanded'), 'false');
  page.document.dispatch('keydown', { key: 'Escape' });
  assert.equal(page.appearancePanel.hidden, true);
  assert.equal(page.appearance.focused, true);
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

test('scrolling vertically or cancelling a touch on the language switch keeps the language', () => {
  const page = createPage();
  const start = { pointerId: 1, clientX: 0, clientY: 0 };
  page.switcher.dispatch('pointerdown', start);
  page.document.dispatch('pointerup', { pointerId: 1, clientX: 20, clientY: 60 });
  assert.equal(page.root.lang, 'pt-BR');
  page.switcher.dispatch('pointerdown', start);
  page.document.dispatch('pointercancel', start);
  page.document.dispatch('pointerup', { pointerId: 1, clientX: 55, clientY: 0 });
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
  assert.ok(Object.hasOwn(success.copy.dataset, 'copied'));
  success.buttons[1].dispatch('click');
  assert.equal(Object.hasOwn(success.copy.dataset, 'copied'), false);
  const fallback = createPage();
  fallback.copy.dispatch('click');
  assert.equal(fallback.feedback.textContent, 'Copie: contato@example.com');
  assert.equal(Object.hasOwn(fallback.copy.dataset, 'copied'), false);
});


function openGenesis({ reducedMotion = false, hour = 9, width = 1280 } = {}) {
  const document = new Element(), window = new Element();
  const hero = new Element(), header = new Element(), preference = new Element();
  const selectors = ['.genesis__viewport', '.studio-shot', '.genesis__shell', '.studio-chapter__shell', '.studio-bio', '.genesis__services', '.genesis__actions', '.genesis__stage', '.genesis__guide', '.coin', 'canvas', 'time', '[data-greeting]', 'h1'];
  const elements = Object.fromEntries(selectors.map(key => [key, new Element()]));
  const poses = [];
  elements['.studio-shot'].querySelector = () => new Element();
  elements['.genesis__shell'].append = () => {};
  elements['.studio-chapter__shell'].prepend = () => {};
  window.setStudioAvatarPose = (_, turn, pullback) => poses.push({ turn, pullback });
  const heading = elements.h1;
  heading.firstElementChild = new Element();
  heading.lastElementChild = new Element();
  for (const node of [heading.firstElementChild, heading.lastElementChild, elements['[data-greeting]']]) {
    node.replaceChildren = (...children) => { node.children = children; };
  }
  for (const node of [elements['.coin'], elements.canvas]) {
    node.style.removeProperty = key => { delete node.style[key]; };
  }
  document.createElement = () => Object.assign(new Element(), { append() {} });
  document.documentElement = { lang: 'pt-BR' };
  document.querySelector = key => key === '.header' ? header : hero;
  hero.querySelector = key => elements[key];
  hero.getBoundingClientRect = () => ({ top: 80 - window.scrollY });
  header.getBoundingClientRect = () => ({ height: 80 });
  elements['.genesis__viewport'].offsetHeight = 620;
  preference.matches = reducedMotion;
  window.scrollY = 0;
  let animation;
  const fixed = new Date(2026, 10, 28, hour, 0);
  const context = {
    document, window, innerHeight: 800, innerWidth: width, scrollY: 0,
    setTimeout: () => 1, clearTimeout() {},
    navigator: {},
    performance: { now: () => 0 },
    Event,
    matchMedia: query => query.includes('reduced-motion') ? preference : { matches: false, addEventListener() {} },
    Date: class extends Date { constructor() { super(fixed.getTime()); } },
    requestAnimationFrame(callback) { animation = callback; return 1; },
    IntersectionObserver: class {
      constructor(callback) { this.callback = callback; }
      observe() { this.callback([{ isIntersecting: true }]); }
    },
    ResizeObserver: class { observe() {} },
  };
  const source = fs.readFileSync(path.join(project, 'dist/genesis.js'), 'utf8');
  vm.runInNewContext(source, context, { filename: 'genesis.js' });
  window.scrollTo = ({ top }) => { context.scrollY = window.scrollY = top; };
  function scroll(fraction, now = 0) {
    context.scrollY = window.scrollY = parseFloat(hero.style['--travel']) * fraction;
    window.dispatch('scroll');
    animation(now);
  }
  return { document, window, hero, preference, elements, poses, scroll, tick: now => animation(now) };
}

test('a fast wheel step gives the coin its full duration and holds the photograph', () => {
  const page = openGenesis();
  const coin = page.elements['.coin'];
  page.scroll(.8, 100);
  assert.equal(parseFloat(coin.style['--coin-angle']), 0);
  page.tick(650);
  assert.equal(parseFloat(coin.style['--coin-angle']), 90);
  assert.equal(page.hero.style['--emerge'], 0);
  page.tick(1200);
  assert.equal(parseFloat(coin.style['--coin-angle']), 180);
  page.tick(1500);
  assert.equal(page.hero.style['--emerge'], 0);
  assert.equal(coin.style['--portrait-opacity'], 1);
  page.tick(1680);
  page.tick(1940);
  assert.ok(page.hero.style['--emerge'] > 0 && page.hero.style['--emerge'] < 1);
  page.tick(2200);
  assert.equal(page.hero.style['--emerge'], 1);
  assert.equal(page.window.dispatch('wheel', { deltaY: 80 }).defaultPrevented, false);
  assert.equal(page.window.dispatch('touchmove').defaultPrevented, false);
  assert.equal(page.window.dispatch('keydown', { key: 'PageDown' }).defaultPrevented, false);
});

function completeReveal(page) {
  page.tick(1200);
  page.tick(1680);
  page.tick(2200);
}

test('a mobile swipe stays at the biography until its text has finished revealing', () => {
  const page = openGenesis({width: 412});
  page.window.dispatch('touchstart', {touches: [{}]});
  page.scroll(.95, 100);
  completeReveal(page);
  page.tick(2800);
  assert.equal(page.hero.dataset.bioVisible, 'true');
  page.scroll(.98, 3300);
  assert.equal(page.hero.style['--clear'], 0);
  assert.equal(page.poses.at(-1).pullback, 0);
  assert.ok(page.window.scrollY < parseFloat(page.hero.style['--travel']) * .5);
  page.elements['.studio-bio'].dispatch('animationend', {animationName:'bio-lines-reveal'});
  page.scroll(.98, 4800);
  page.tick(5700);
  assert.equal(page.poses.at(-1).pullback, 1);
});

test('scroll triggers complete timed shots and synchronizes the biography with the turn', () => {
  const page = openGenesis();
  page.scroll(.31, 100);
  completeReveal(page);
  assert.equal(page.poses.at(-1).turn, 0);
  page.tick(2480);
  assert.ok(page.poses.at(-1).turn > 0 && page.poses.at(-1).turn < 1);
  assert.equal(page.hero.style['--introduce'], page.poses.at(-1).turn);
  assert.equal(page.hero.dataset.bioVisible, 'true');
  page.tick(2800);
  assert.deepEqual(page.poses.at(-1), { turn: 1, pullback: 0 });
  page.scroll(.57, 2900);
  assert.equal(page.elements['.genesis__actions'].inert, false);
  page.scroll(.78, 3000);
  page.tick(3300);
  assert.ok(page.poses.at(-1).pullback > 0 && page.poses.at(-1).pullback < 1);
  page.tick(3800);
  assert.deepEqual(page.poses.at(-1), { turn: 1, pullback: 1 });
  assert.equal(page.elements['.genesis__actions'].inert, true);
  assert.equal(page.hero.dataset.bioVisible, 'false');
  page.scroll(.57, 3900);
  page.tick(4700);
  assert.deepEqual(page.poses.at(-1), { turn: 1, pullback: 0 });
  assert.equal(page.hero.dataset.bioVisible, 'true');
});

test('trigger thresholds tolerate small scroll reversals and finish a deliberate return', () => {
  const page = openGenesis();
  page.scroll(.31, 100);
  completeReveal(page);
  page.tick(2800);
  page.scroll(.28, 2900);
  assert.equal(page.poses.at(-1).turn, 1);
  page.scroll(.24, 3000);
  page.tick(3300);
  const interrupted = page.poses.at(-1).turn;
  assert.ok(interrupted > 0 && interrupted < 1);
  page.scroll(.31, 3300);
  assert.equal(page.poses.at(-1).turn, interrupted);
  page.tick(3900);
  assert.equal(page.poses.at(-1).turn, 1);
  page.scroll(.24, 4000);
  page.tick(4600);
  assert.equal(page.poses.at(-1).turn, 0);
});

test('a fast seek waits for the photo and turn before opening the desk shot', () => {
  const page = openGenesis();
  page.scroll(.8, 100);
  completeReveal(page);
  page.tick(2500);
  assert.ok(page.poses.at(-1).turn > 0);
  assert.equal(page.poses.at(-1).pullback, 0);
  page.tick(2800);
  assert.equal(page.poses.at(-1).turn, 1);
  assert.equal(page.poses.at(-1).pullback, 0);
  page.tick(3600);
  assert.equal(page.poses.at(-1).pullback, 1);
  page.scroll(.24, 3700);
  page.preference.matches = true;
  page.preference.dispatch('change');
  assert.equal(page.hero.dataset.play, 'static');
  assert.deepEqual(page.poses.at(-1), { turn: 1, pullback: 1 });
});

test('returning to the start during the photo hold turns the coin back to the engraving', () => {
  const page = openGenesis();
  const coin = page.elements['.coin'];
  page.scroll(.8, 100);
  page.tick(1200);
  assert.equal(coin.style['--coin-angle'], '180deg');
  page.scroll(0, 1300);
  assert.equal(coin.style['--coin-angle'], '180deg');
  page.tick(1850);
  assert.equal(coin.style['--coin-angle'], '90deg');
  assert.equal(coin.style['--portrait-opacity'], 1);
  assert.equal(page.hero.style['--emerge'], 0);
  assert.equal(page.poses.at(-1).turn, 0);
  assert.equal(page.poses.at(-1).pullback, 0);
  page.tick(2400);
  assert.equal(coin.style['--coin-angle'], '0deg');
});

test('reduced motion defaults to a static portrait and preserves manual activation', () => {
  const page = openGenesis({ reducedMotion: true });
  assert.equal(page.hero.dataset.play, 'static');
  assert.equal(page.elements['.genesis__guide'].hidden, true);
  const coin = page.elements['.coin'];
  assert.equal(coin.style['--coin-angle'], '180deg');
  coin.dispatch('click');
  assert.equal(coin.style['--coin-angle'], '0deg');
  coin.dispatch('click');
  assert.equal(coin.style['--coin-angle'], '180deg');
});

test('the greeting follows the visitor’s local hour and selected language', () => {
  for (const [hour, pt, en] of [[3,'Boa noite','Good evening'],[9,'Bom dia','Good morning'],[14,'Boa tarde','Good afternoon'],[20,'Boa noite','Good evening']]) {
    const page = openGenesis({ reducedMotion: true, hour });
    const greeting = page.elements['[data-greeting]'];
    assert.ok(greeting.textContent.startsWith(pt));
    page.document.documentElement.lang = 'en';
    page.document.dispatch('portfolio:languagechange');
    assert.ok(greeting.textContent.startsWith(en));
  }
});

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(project, 'dist/projects.js'), 'utf8');
const html = fs.readFileSync(path.join(project, 'dist/index.html'), 'utf8');

class Element {
  constructor(dataset = {}, textContent = '') {
    this.dataset = dataset;
    this.textContent = textContent;
    this.hidden = false;
    this.attributes = {};
    this.listeners = {};
    const classes = new Set();
    this.classList = { add: value => classes.add(value), remove: value => classes.delete(value), contains: value => classes.has(value) };
  }
  setAttribute(name, value) { this.attributes[name] = value; }
  addEventListener(name, fn) { this.listeners[name] = fn; }
  click() { this.listeners.click(); }
}

function page(browser = {}, runtime = {}) {
  const cards = [new Element({ project: 'poke' }), new Element({ project: 'optica' }), new Element({ project: 'portfolio' })];
  const choices = [new Element({ projectChoice: 'poke' }, 'PokéSlot'), new Element({ projectChoice: 'optica' }, 'Óptica Cidade'), new Element({ projectChoice: 'portfolio' }, 'Portfólio')];
  const views = [new Element({ projectView: 'cards' }), new Element({ projectView: 'wheel' })];
  const status = new Element();
  const face = new Element();
  const section = new Element();
  const wheel = new Element();
  const viewSwitch = new Element();
  section.querySelectorAll = () => cards;
  wheel.querySelector = () => face;
  wheel.querySelectorAll = () => choices;
  viewSwitch.querySelectorAll = () => views;
  const nodes = { '#projetos': section, '#projects-view-switch': viewSwitch, '#project-wheel': wheel, '#project-selection-status': status };
  vm.runInNewContext(source, {
    document: { documentElement: new Element(), querySelector: selector => nodes[selector], ...browser },
    ...runtime,
  });
  return { cards, choices, views, section, wheel, viewSwitch, status, face };
}

test('view switch preserves the chosen project and restores both cards', () => {
  const p = page();
  assert.equal(p.viewSwitch.hidden, false);
  p.views[1].click();
  assert.equal(p.wheel.hidden, false);
  assert.equal(p.views[1].attributes['aria-pressed'], 'true');
  assert.deepEqual(p.cards.map(card => card.hidden), [false, true, true]);
  p.choices[1].click();
  assert.deepEqual(p.cards.map(card => card.hidden), [true, false, true]);
  assert.equal(p.choices[1].attributes['aria-pressed'], 'true');
  assert.equal(p.choices[0].attributes['aria-pressed'], 'false');
  assert.equal(p.status.textContent, 'Óptica Cidade');
  p.choices[2].click();
  assert.deepEqual(p.cards.map(card => card.hidden), [true, true, false]);
  assert.equal(p.choices[2].attributes['aria-pressed'], 'true');
  assert.equal(p.status.textContent, 'Portfólio');
  p.views[0].click();
  assert.equal(p.wheel.hidden, true);
  assert.deepEqual(p.cards.map(card => card.hidden), [false, false, false]);
  p.views[1].click();
  assert.deepEqual(p.cards.map(card => card.hidden), [true, true, false]);
});

test('present the covers on arrival and respect view switches and reduced motion', () => {
  const cues = [];
  let arrive, leave;
  const motion = { matches: false, addEventListener() {} };
  const p = page({}, {
    matchMedia: () => motion,
    playPortfolioCue: (name, options) => cues.push([name, options]),
    observeSectionArrival(section, onEnter, onLeave) { arrive = onEnter; leave = onLeave; },
  });
  arrive();
  assert.ok(p.section.classList.contains('projects--presenting'));
  assert.equal(cues[0][0], 'gallery');
  assert.equal(cues[0][1].queueWhileBlocked, false);
  p.views[1].click();
  assert.equal(p.section.classList.contains('projects--presenting'), false);
  assert.equal(cues.length, 1);
  leave();
  motion.matches = true;
  arrive();
  assert.equal(cues.length, 1);
  assert.equal(p.section.classList.contains('projects--presenting'), false);
  leave();
  motion.matches = false;
  arrive();
  assert.equal(cues.length, 2);
});

test('project cards remain available without JavaScript', () => {
  assert.match(html, /id="projects-view-switch" hidden/);
  assert.match(html, /id="project-wheel" hidden/);
  assert.match(html, /<article class="project-card" data-project="poke">/);
  assert.match(html, /<article class="project-card" data-project="optica">/);
  assert.match(html, /<article class="project-card" data-project="portfolio">/);
});

test('interrupting a spin cancels both old animations without reading layout', () => {
  const p = page();
  const animations = [];
  for (const node of [p.face, ...p.cards]) {
    Object.defineProperty(node, 'offsetWidth', { get() { throw Error('Synchronous layout read'); } });
    node.animate = () => {
      const animation = { node, cancelled: false, cancel() { this.cancelled = true; } };
      animations.push(animation);
      return animation;
    };
  }
  p.views[1].click();
  p.choices[1].click();
  p.choices[2].click();
  assert.deepEqual(animations.map(a => a.node), [p.face, p.cards[1], p.face, p.cards[2]]);
  assert.deepEqual(animations.map(a => a.cancelled), [true, true, false, false]);
  assert.equal(p.cards[2].hidden, false);
});

test('using a card control in the grid selects its matching wheel segment', () => {
  const p = page();
  p.cards[2].listeners.input();
  assert.equal(p.cards[2].dataset.selected, 'true');
  assert.equal(p.choices[2].attributes['aria-pressed'], 'true');
  assert.equal(p.status.textContent, 'Portfólio');
  p.views[1].click();
  assert.deepEqual(p.cards.map(card => card.hidden), [true, true, false]);
});

test('a pending cover transition respects a second view choice before capture finishes', async () => {
  let update;
  let finish;
  let skipped = false;
  const p = page({
    startViewTransition(callback) {
      update = callback;
      return {
        finished: new Promise(resolve => { finish = resolve; }),
        skipTransition() { skipped = true; },
      };
    },
  });
  p.views[1].click();
  p.views[0].click();
  assert.ok(skipped);
  update();
  finish();
  await Promise.resolve();
  assert.equal(p.section.dataset.view, 'cards');
  assert.ok(p.wheel.hidden);
});

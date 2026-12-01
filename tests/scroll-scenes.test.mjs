import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function page() {
  const listeners = new Map();
  const motion = {
    matches: false,
    addEventListener(type, callback) { this.change = callback; },
  };
  let frame;
  const context = {
    window: { scrollY: 0, addEventListener: (name, callback) => listeners.set(name, callback) },
    document: { body: {} },
    innerHeight: 800,
    matchMedia: () => motion,
    requestAnimationFrame(callback) { frame = callback; return 1; },
    ResizeObserver: class { observe() {} },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../dist/scroll-scenes.js', import.meta.url), 'utf8'), context);
  const steps = [];
  const element = {
    style: { setProperty() {} },
    getBoundingClientRect: () => ({ top: 1000 - context.window.scrollY }),
    toggleAttribute(key, value) { this[key] = value; },
  };
  context.window.createScrollScene({
    element, length: 1.25, steps: 5, before: -1,
    top: () => 80, enabled: () => true, render: index => steps.push(index),
  });
  return {
    steps, element,
    move(y) { context.window.scrollY = y; listeners.get('scroll')(); frame(); },
    reduce() { motion.matches = true; motion.change(); frame(); },
  };
}

test('scroll position selects the current step in either direction, including large jumps', () => {
  const p = page();
  for (const y of [919, 921, 980, 1150, 1920, 1150, 921, 919]) p.move(y);
  assert.deepEqual(p.steps, [-1, 0, 1, 4, 1, 0, -1]);
});

test('a reduced-motion preference releases the reading layout and stops selection', () => {
  const p = page();
  p.move(921);
  p.reduce();
  p.move(1920);
  assert.deepEqual(p.steps, [0]);
  assert.equal(p.element['data-scroll-scene'], false);
});

test('section arrival uses the reading area and rearms only after a complete exit', () => {
  const observers = [], listeners = {};
  const header = { offsetHeight: 76 };
  const section = { height: 3000, getBoundingClientRect() { return {height: this.height}; } };
  class IntersectionObserver {
    constructor(callback, options) {
      this.options = options;
      this.notify = (isIntersecting, intersectionRatio) => callback([{isIntersecting, intersectionRatio}], this);
      observers.push(this);
    }
    observe() {} disconnect() {}
  }
  const window = { IntersectionObserver, addEventListener(type, callback) { listeners[type] = callback; } };
  vm.runInNewContext(fs.readFileSync(new URL('../dist/scroll-scenes.js', import.meta.url), 'utf8'), {
    window, IntersectionObserver, ResizeObserver: class { observe() {} },
    document: { body: {}, documentElement: {clientHeight: 900}, querySelector: () => header },
    getComputedStyle: () => ({scrollPaddingTop: '96px'}), matchMedia: () => ({addEventListener() {}}),
  });
  const events = [];
  window.observeSectionArrival(section, () => events.push('enter'), () => events.push('leave'));
  const tall = observers.at(-1);
  assert.equal(tall.options.rootMargin, '-96px 0px 0px');
  assert.equal(tall.options.threshold[1], 803 / 3000);
  tall.notify(true, .25);
  assert.deepEqual(events, []);
  tall.notify(true, .268);
  tall.notify(true, .25);
  tall.notify(true, .268);
  assert.deepEqual(events, ['enter']);
  section.height = 600;
  listeners.resize();
  const short = observers.at(-1);
  assert.equal(short.options.threshold[1], 599 / 600);
  tall.notify(false, 0);
  short.notify(true, 1);
  assert.deepEqual(events, ['enter']);
  short.notify(false, 0);
  short.notify(true, 1);
  assert.deepEqual(events, ['enter', 'leave', 'enter']);
});

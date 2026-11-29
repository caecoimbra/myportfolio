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

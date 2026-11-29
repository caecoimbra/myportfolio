import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function page() {
  class Element {
    constructor() { this.attributes = new Set(); this.parentElement = null; }
    setAttribute(key) { this.attributes.add(key); }
    removeAttribute(key) { this.attributes.delete(key); }
    closest() { return null; }
  }
  const listeners = {}, body = new Element(), element = new Element();
  let time = 0, index = 0, ready = true;
  const selections = [];
  const window = {
    addEventListener(name, callback) { listeners[name] = callback; },
    scrollTo({ top }) { context.scrollY = top; },
  };
  const context = {
    window, scrollY: 450, innerHeight: 900, Element,
    document: { body, addEventListener() {} },
    performance: { now: () => time },
    getComputedStyle: () => ({ overflowY: 'visible' }),
  };
  vm.runInNewContext(fs.readFileSync(new URL('../dist/scroll-sequence.js', import.meta.url), 'utf8'), context);
  const controller = window.createScrollSequence({
    element, anchor: () => 500, enabled: () => true, count: 3,
    getIndex: () => index,
    enter: () => { index = 0; },
    select: value => { index = value; selections.push(value); },
    ready: () => ready,
  });
  function wheel(delta, millis = 250) {
    time += millis;
    const event = {
      target: body, deltaX: 0, deltaY: delta, deltaMode: 0,
      defaultPrevented: false, preventDefault() { this.defaultPrevented = true; },
    };
    listeners.wheel(event);
    return event;
  }
  return {
    wheel, controller, selections, element, context,
    setReady(value) { ready = value; },
    selectManually(value) { index = value; },
    escape() { listeners.keydown({ key: 'Escape' }); },
  };
}

test('entry pins the section without skipping its first step and momentum cannot queue steps', () => {
  const p = page();
  assert.ok(p.wheel(200).defaultPrevented);
  assert.equal(p.context.scrollY, 500);
  assert.equal(p.controller.active, true);
  assert.deepEqual(p.selections, []);
  p.wheel(100);
  assert.deepEqual(p.selections, [1]);
  p.setReady(false);
  p.wheel(900, 10);
  p.wheel(900);
  assert.deepEqual(p.selections, [1]);
  assert.equal(p.context.scrollY, 500);
  p.setReady(true);
  assert.deepEqual(p.selections, [1]);
  p.wheel(100);
  assert.deepEqual(p.selections, [1, 2]);
  p.wheel(100);
  assert.equal(p.controller.active, false);
  assert.ok(p.context.scrollY > 500);
});

test('manual selections become the current step and Escape releases the section', () => {
  const p = page();
  p.wheel(200);
  p.selectManually(2);
  p.wheel(-100);
  assert.deepEqual(p.selections, [1]);
  p.escape();
  assert.equal(p.controller.active, false);
  assert.equal(p.element.attributes.has('data-sequence-active'), false);
  assert.equal(p.wheel(100).defaultPrevented, false);
});

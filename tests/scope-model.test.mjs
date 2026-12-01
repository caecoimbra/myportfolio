import test from 'node:test';
import assert from 'node:assert/strict';
import {buildScope, monthlyReturn} from '../dist/scope-model.js';

test('all seven selections produce a localized scope and a matching customer journey', () => {
  const cases = [
    [['site'], ['Local search', 'Service page', 'Existing contact channel']],
    [['chat'], ['Business WhatsApp link', 'WhatsApp intake']],
    [['ads'], ['Ad', 'Existing contact channel']],
    [['site', 'chat'], ['Local search', 'Service page', 'WhatsApp intake']],
    [['site', 'ads'], ['Local search or ad', 'Service page', 'Existing contact channel']],
    [['chat', 'ads'], ['Ad', 'WhatsApp intake']],
    [['site', 'chat', 'ads'], ['Local search or ad', 'Service page', 'WhatsApp intake']],
  ];
  for (const [ids, stages] of cases) {
    const en = buildScope(ids, 'en');
    const pt = buildScope(ids, 'pt');
    assert.deepEqual(en.flow, [...stages, 'Quote or booking with the team']);
    assert.equal(pt.flow.length, en.flow.length);
    assert.ok(pt.flow.every((step, index) => step && step !== en.flow[index]));
    assert.equal(en.services.length, ids.length);
    assert.equal(pt.services.length, ids.length);
    for (const [index, service] of pt.services.entries()) {
      for (const key of ['name', 'needs', 'delivery']) {
        assert.ok(service[key] && en.services[index][key] && service[key] !== en.services[index][key]);
      }
    }
    assert.ok(pt.timing && en.timing && pt.timing !== en.timing);
  }
});

test('selection order, duplicates and unsupported services do not change the scope', () => {
  assert.deepEqual(buildScope([], 'en'), {services: [], flow: [], timing: ''});
  assert.deepEqual(buildScope(['unknown']), buildScope([]));
  assert.deepEqual(buildScope(['ads', 'site', 'site', 'unknown']), buildScope(['site', 'ads']));
});

test('monthly return uses incremental contribution and handles losses and break-even', () => {
  const inputs = {leads: 50, conversion: 10, margin: 200, investment: 800};
  assert.deepEqual(monthlyReturn(inputs), {contribution: 1000, net: 200, roi: 25});
  assert.deepEqual(monthlyReturn({...inputs, investment: 1000}), {contribution: 1000, net: 0, roi: 0});
  assert.deepEqual(monthlyReturn({...inputs, conversion: 0}), {contribution: 0, net: -800, roi: -100});
  assert.deepEqual(monthlyReturn({...inputs, leads: 0}), {contribution: 0, net: -800, roi: -100});
});

test('incomplete, invalid and overflowing projections cannot be presented as a return', () => {
  const base = {leads: 50, conversion: 10, margin: 200, investment: 800};
  const invalid = [{leads: ''}, {leads: 1.5}, {leads:-1}, {conversion:101}, {conversion:-1},
    {margin:NaN}, {margin:-1}, {investment:0}, {investment:Infinity}, {margin:Number.MAX_VALUE}];
  assert.equal(monthlyReturn(), null);
  for (const override of invalid) assert.equal(monthlyReturn({...base, ...override}), null);
});

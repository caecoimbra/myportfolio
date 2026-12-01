import test from 'node:test';
import assert from 'node:assert/strict';
import {buildScope} from '../dist/scope-model.js';

test('all fifteen selections produce localized deliverables and a matching customer journey', () => {
  const cases = [
    [['site'], ['Local search', 'Service page', 'Existing contact channel']],
    [['chat'], ['Business profile or messaging channel', 'Message, comment or review']],
    [['ads'], ['Ad', 'Existing contact channel']],
    [['site', 'chat'], ['Local search', 'Service page', 'Message, comment or review']],
    [['site', 'ads'], ['Local search or ad', 'Service page', 'Existing contact channel']],
    [['chat', 'ads'], ['Ad', 'Message, comment or review']],
    [['site', 'chat', 'ads'], ['Local search or ad', 'Service page', 'Message, comment or review']],
  ];
  const reply = 'Reply on the channel or follow-up from the team';
  const allCases = cases.map(([ids, stages]) => [ids, [...stages, ids.includes('chat') ? reply : 'Quote or booking with the team']]);
  for (const [ids, stages] of [[[], []], ...cases]) {
    const route = ids.includes('site') ? stages.slice(0, 2) : [];
    if (!ids.includes('site')) route.push(ids.includes('ads') ? 'Ad' : 'Visit to the website or app');
    route.push('Look up information or submit a request');
    if (ids.includes('chat')) route.push('Message, comment or review', reply);
    else route.push('Search result or request confirmation');
    allCases.push([['web', ...ids], route]);
  }
  for (const [ids, stages] of allCases) {
    const en = buildScope(ids, 'en');
    const pt = buildScope(ids, 'pt');
    assert.deepEqual(en.flow, stages);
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

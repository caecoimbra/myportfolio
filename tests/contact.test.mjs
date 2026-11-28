import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequestGet, onRequestPost } from '../functions/api/contact.js';

const origin = 'https://portfolio.example';
const env = {
  CONTACT_ACCOUNT_ID: '0'.repeat(32), CONTACT_FROM: 'contact@example.org', CONTACT_EMAIL_TOKEN: 'test-only'
};
const recipient = 'devcaecoimbra@gmail.com';
const fields = { name: ' Ana ', email: 'ana@example.org', message: 'Olá, Caê.' };

function post(fields, deliver, headers = {}) {
  const request = new Request(origin + '/api/contact', {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(fields)
  });
  return onRequestPost({ request, env }, deliver);
}

test('a static deployment can use the email draft until delivery is configured', async () => {
  assert.deepEqual(await onRequestGet({ env: {} }).json(), { available: false });
  assert.deepEqual(await onRequestGet({ env }).json(), { available: true });
});

test('only a queued or delivered message to the portfolio owner is accepted', async () => {
  for (const state of ['queued', 'delivered', 'suppressed_recipients', 'permanent_bounces']) {
    const result = await post({ ...fields, to: 'different@example.net' }, async (url, options) => {
      const data = JSON.parse(options.body);
      assert.equal(data.to, recipient);
      assert.equal(data.reply_to, fields.email);
      assert.equal(data.from, env.CONTACT_FROM);
      assert.equal(data.text, 'Ana <ana@example.org>\n\nOlá, Caê.');
      assert.equal(options.headers.Authorization, 'Bearer test-only');
      return Response.json({ success: true, result: { [state]: [recipient] } });
    });
    assert.equal((await result.json()).accepted, ['queued', 'delivered'].includes(state));
  }
});

test('reject invalid or oversized form submissions before contacting the provider', async () => {
  let count = 0;
  const unexpectedMail = () => { count++; throw Error(); };
  for (const [data, headers, expected] of [
    [{ ...fields, email: 'one@example.org,another@example.org' }, {}, 400],
    [{ ...fields, message: '   ' }, {}, 400],
    [{ ...fields, message: '💬'.repeat(7000) }, {}, 413],
    [{ ...fields, name: 'Ana\nBia' }, {}, 400],
    [{ ...fields, website: 'bot' }, {}, 400],
    [fields, { Origin: 'https://elsewhere.example' }, 403],
    [fields, { 'Content-Type': 'text/plain' }, 415]
  ]) assert.equal((await post(data, unexpectedMail, headers)).status, expected);
  assert.equal(count, 0);
});

test('preserve throttling and signal provider failure without confirming an email', async () => {
  const limited = await post(fields, async () => new Response(null, { status: 429 }));
  assert.equal(limited.status, 429);
  const failed = await post(fields, async () => { throw Error(); });
  assert.equal(failed.status, 502);
  assert.equal((await failed.json()).accepted, false);
});

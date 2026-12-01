import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequestGet, onRequestPost } from '../functions/api/contact.js';

const origin = 'https://portfolio.example';
const env = {
  CONTACT_ACCOUNT_ID: '0'.repeat(32), CONTACT_FROM: 'contact@example.org', CONTACT_EMAIL_TOKEN: 'test-only'
};
const recipient = 'devcaecoimbra@gmail.com';
const fields = { name: ' Ana ', email: 'ana@example.org', contactPreferences: ['email'], message: 'Olá, Caê.' };

function post(fields, deliver, headers = {}) {
  const request = new Request(origin + '/api/contact', {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(fields)
  });
  return onRequestPost({ request, env }, deliver);
}

test('the page can select the relay when Cloudflare delivery is unconfigured', async () => {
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
      assert.equal(options.headers.Authorization, 'Bearer test-only');
      return Response.json({ success: true, result: { [state]: [recipient] } });
    });
    assert.equal((await result.json()).accepted, ['queued', 'delivered'].includes(state));
  }
});

test('the owner receives only the selected reply details', async () => {
  const phone = '+55 (14) 99999-0000';
  for (const [preferences, supplied, details, replyTo] of [
    [['email'], { email: ' ana@example.org ', whatsapp: 'ignore this' },
      'E-mail\nE-mail: ana@example.org', fields.email],
    [['whatsapp'], { email: 'ignore this', whatsapp: phone },
      'WhatsApp\nWhatsApp: ' + phone, undefined],
    [['whatsapp', 'email'], { whatsapp: phone },
      'E-mail e WhatsApp\nE-mail: ana@example.org\nWhatsApp: ' + phone, fields.email]
  ]) {
    let outbound;
    const result = await post({ ...fields, ...supplied, contactPreferences: preferences }, async (_, options) => {
      outbound = JSON.parse(options.body);
      return Response.json({ success: true, result: { queued: [recipient] } });
    });
    assert.equal(result.status, 200);
    assert.equal(outbound.text, 'Nome: Ana\nPreferência de contato: ' + details + '\n\nOlá, Caê.');
    assert.equal(Object.hasOwn(outbound, 'reply_to'), replyTo !== undefined);
    assert.equal(outbound.reply_to, replyTo);
  }
});

test('accept valid phone lengths and common formatting without requiring email', async () => {
  for (const whatsapp of ['1234567', '+123456789012345', '1 (234) 567.890-1', '1234567'.padEnd(32)]) {
    let outbound;
    const result = await post({ name: fields.name, message: fields.message, contactPreferences: ['whatsapp'], whatsapp },
      async (_, options) => {
        outbound = JSON.parse(options.body);
        return Response.json({ success: true, result: { delivered: [recipient] } });
      });
    assert.equal(result.status, 200);
    assert.ok(outbound.text.includes('WhatsApp: ' + whatsapp.trim()));
    assert.equal(Object.hasOwn(outbound, 'reply_to'), false);
  }
});

test('reject missing or invalid preferences and selected contact details before sending', async () => {
  let sends = 0;
  const unexpectedMail = () => { sends++; throw Error(); };
  const invalid = [
    ...[undefined, null, 'email', {}, [], ['sms'], ['email', null], ['email', 'WhatsApp']].map(contactPreferences => ({ contactPreferences })),
    ...[undefined, '', '   ', 1234567, {}, '123456', '+1234567890123456', '1234567'.padEnd(33),
      '123+4567', '+1.800.CALL.NOW', '123\t4567', '1234567\n'].map(whatsapp => ({ contactPreferences: ['whatsapp'], whatsapp })),
    ...[undefined, [], '   ', 'missing-domain', 'a'.repeat(250) + '@x.org'].map(email => ({ email })),
    { contactPreferences: ['email', 'whatsapp'], email: '', whatsapp: '1234567' },
    { contactPreferences: ['whatsapp', 'email'], whatsapp: '' }
  ];
  for (const change of invalid) assert.equal((await post({ ...fields, ...change }, unexpectedMail)).status, 400);
  assert.equal(sends, 0);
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

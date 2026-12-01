import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequestGet, onRequestPost } from '../functions/api/contact.js';

const origin = 'https://portfolio.example';
const env = {
  CONTACT_FROM: 'contact@example.org', RESEND_API_KEY: 'test-mail-key',
  TURNSTILE_SECRET_KEY: 'test-site-secret', TURNSTILE_SITE_KEY: 'test-public-key',
};
const recipient = 'devcaecoimbra@gmail.com';
const siteverify = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const mail = 'https://api.resend.com/emails';
const discordEnv = { ...env, DISCORD_WEBHOOK_URL: 'https://discord.com/api/webhooks/123456/test-token' };
const verified = { success: true, action: 'contact', hostname: 'portfolio.example' };
const fields = {
  name: ' Ana ', email: 'ana@example.org', contactPreferences: ['email'], message: 'Olá, Caê.', turnstileToken: 'visitor-token'
};

function post(fields, transport, headers = {}, config = env, waitUntil) {
  const request = new Request(origin + '/api/contact', {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(fields)
  });
  return onRequestPost({ request, env: config, waitUntil }, transport);
}

function afterVerification(sendMail) {
  return (url, options) => {
    if (url === siteverify) return Response.json(verified);
    assert.equal(url, mail);
    return sendMail(url, options);
  };
}

test('publish only the public site key when all four settings are configured', async () => {
  const calls = [];
  for (const key of Object.keys(env)) {
    const incomplete = { ...env, [key]: '' };
    assert.deepEqual(await onRequestGet({ env: incomplete }).json(), { available: false });
    assert.equal((await post(fields, url => calls.push(url), {}, incomplete)).status, 503);
  }
  assert.deepEqual(calls, []);
  assert.deepEqual(await onRequestGet({ env }).json(), { available: true, siteKey: env.TURNSTILE_SITE_KEY });
  assert.deepEqual(await onRequestGet({ env: discordEnv }).json(), { available: true, siteKey: env.TURNSTILE_SITE_KEY });
});

test('verify first and send only to the configured recipient, keeping credentials separate', async () => {
  const calls = [];
  const result = await post({ ...fields, to: 'different@example.net', from: 'visitor@example.net', secret: 'wrong' },
    async (url, options) => {
      calls.push({ url, auth: options.headers.Authorization, body: JSON.parse(options.body) });
      return Response.json(url === siteverify ? verified : { id: 'message-id' });
    });
  assert.equal(result.status, 200);
  assert.deepEqual(await result.json(), { accepted: true });
  assert.deepEqual(calls.map(c => c.url), [siteverify, mail]);
  assert.deepEqual(calls[0].body, { secret: env.TURNSTILE_SECRET_KEY, response: fields.turnstileToken });
  assert.equal(calls[0].auth, undefined);
  assert.equal(calls[1].auth, 'Bearer ' + env.RESEND_API_KEY);
  assert.deepEqual(calls[1].body, {
    from: env.CONTACT_FROM, to: recipient, reply_to: fields.email, subject: 'Contato pelo portfólio',
    text: 'Nome: Ana\nPreferência de contato: E-mail\nE-mail: ana@example.org\n\nOlá, Caê.',
  });
});

test('reject missing or oversized Turnstile tokens without contacting either provider', async () => {
  const calls = [];
  for (const turnstileToken of [undefined, null, {}, '  ', 'a'.repeat(2049)]) {
    const result = await post({ ...fields, turnstileToken }, url => calls.push(url));
    assert.equal(result.status, 403);
    assert.deepEqual(await result.json(), { accepted: false, code: 'verification_failed' });
  }
  assert.deepEqual(calls, []);
});

test('schedule a private, mention-free Discord alert after email acceptance', async () => {
  const contact = { ...fields, contactPreferences: ['email', 'whatsapp'], whatsapp: '+1 202 555 0148' };
  const calls = [];
  const background = [];
  let finishAlert;
  const pendingAlert = new Promise(resolve => { finishAlert = resolve; });
  const result = await post(contact, (url, options) => {
    calls.push({ url, options });
    if (url === siteverify) return Response.json(verified);
    if (url === mail) return Response.json({ id: 'message-id' });
    return pendingAlert;
  }, {}, discordEnv, task => background.push(task));
  assert.equal(result.status, 200);
  assert.deepEqual(await result.json(), { accepted: true });
  assert.equal(background.length, 1);
  finishAlert(new Response(null, { status: 204 }));
  await background[0];
  assert.deepEqual(calls.slice(0, 2).map(call => call.url), [siteverify, mail]);
  assert.equal(calls.length, 3);
  const { url, options } = calls[2];
  const endpoint = new URL(url);
  assert.equal(endpoint.origin + endpoint.pathname, discordEnv.DISCORD_WEBHOOK_URL);
  assert.equal(options.method, 'POST');
  assert.equal(options.redirect, 'manual');
  assert.equal(new Headers(options.headers).has('authorization'), false);
  const alert = JSON.parse(options.body);
  assert.deepEqual(alert.allowed_mentions, { parse: [] });
  assert.match(alert.content, /contato/i);
  for (const privateValue of [contact.name.trim(), contact.email, contact.whatsapp, contact.message,
    contact.turnstileToken, env.TURNSTILE_SECRET_KEY, env.RESEND_API_KEY]) {
    assert.ok(!options.body.includes(privateValue));
  }
});

test('Discord outages preserve an accepted email', async () => {
  for (const alert of [
    () => new Response(null, { status: 429 }),
    () => { throw Error('simulated webhook outage'); }
  ]) {
    const background = [];
    const result = await post(fields, url => {
      if (url === siteverify) return Response.json(verified);
      if (url === mail) return Response.json({ id: 'message-id' });
      return alert();
    }, {}, discordEnv, task => background.push(task));
    assert.equal(result.status, 200);
    assert.deepEqual(await result.json(), { accepted: true });
    assert.equal(background.length, 1);
    await background[0];
  }
});

test('a token must be successful, match the request hostname, and be issued for contact', async () => {
  for (const verdict of [
    { success: false, 'error-codes': ['invalid-input-response'] },
    { success: false, 'error-codes': ['timeout-or-duplicate'] },
    { ...verified, hostname: 'elsewhere.example' },
    { ...verified, action: 'login' },
    { success: true, hostname: verified.hostname },
    { success: true, action: 'contact' },
  ]) {
    const calls = [];
    const result = await post({ ...fields, hostname: verdict.hostname, action: verdict.action }, url => {
      calls.push(url);
      return Response.json(verdict);
    }, {}, discordEnv);
    assert.equal(result.status, 403);
    assert.deepEqual(await result.json(), { accepted: false, code: 'verification_failed' });
    assert.deepEqual(calls, [siteverify]);
  }
});

test('verification outages and configuration errors fail closed without leaking provider details', async () => {
  for (const [provider, status] of [
    [() => Response.json({ success: false, 'error-codes': ['internal-error'] }), 502],
    [() => Response.json({ success: false, 'error-codes': ['invalid-input-secret'] }), 502],
    [() => Response.json({}), 502],
    [() => new Response('unavailable'), 502],
    [() => new Response(null, { status: 429 }), 429],
    [() => { throw Error('simulated verification outage'); }, 502],
  ]) {
    const calls = [];
    const result = await post(fields, url => { calls.push(url); return provider(); });
    assert.equal(result.status, status);
    assert.deepEqual(await result.json(), { accepted: false });
    assert.deepEqual(calls, [siteverify]);
  }
});

test('never follow a redirect from verification or email delivery', async () => {
  for (const redirected of [siteverify, mail]) {
    const calls = [];
    const result = await post(fields, (url, options) => {
      calls.push([url, options.redirect]);
      return url === redirected ? Response.redirect('https://elsewhere.example', 307) : Response.json(verified);
    });
    const expected = redirected === siteverify ? [siteverify] : [siteverify, mail];
    assert.deepEqual(calls, expected.map(url => [url, 'manual']));
    assert.equal(result.status, 502);
    assert.deepEqual(await result.json(), { accepted: false });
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
    const result = await post({ ...fields, ...supplied, contactPreferences: preferences }, afterVerification(async (_, options) => {
      outbound = JSON.parse(options.body);
      return Response.json({ id: 'message-id' });
    }));
    assert.equal(result.status, 200);
    assert.equal(outbound.text, 'Nome: Ana\nPreferência de contato: ' + details + '\n\nOlá, Caê.');
    assert.equal(Object.hasOwn(outbound, 'reply_to'), replyTo !== undefined);
    assert.equal(outbound.reply_to, replyTo);
  }
});

test('accept valid phone lengths and common formatting without requiring email', async () => {
  for (const whatsapp of ['1234567', '+123456789012345', '1 (234) 567.890-1', '1234567'.padEnd(32)]) {
    let outbound;
    const result = await post({ ...fields, email: undefined, contactPreferences: ['whatsapp'], whatsapp },
      afterVerification(async (_, options) => {
        outbound = JSON.parse(options.body);
        return Response.json({ id: 'message-id' });
      }));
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
  for (const [provider, status] of [
    [() => new Response(null, { status: 429 }), 429],
    [() => Response.json({ message: 'invalid sender' }, { status: 403 }), 502],
    [() => Response.json({}), 502],
    [() => Response.json({ id: '   ' }), 502],
    [() => new Response('not JSON'), 502],
    [() => { throw Error('simulated mail outage'); }, 502],
  ]) {
    const calls = [];
    const background = [];
    const result = await post(fields, url => {
      calls.push(url);
      return url === siteverify ? Response.json(verified) : provider();
    }, {}, discordEnv, task => background.push(task));
    assert.equal(result.status, status);
    assert.deepEqual(await result.json(), { accepted: false });
    assert.deepEqual(calls, [siteverify, mail]);
    assert.deepEqual(background, []);
  }
});

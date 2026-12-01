const recipient = 'devcaecoimbra@gmail.com';
const maxBytes = 24 * 1024;
const emailPattern = /^[^\s@<>,;:()"]+@[^\s@<>,;:()"]+\.[^\s@<>,;:()"]+$/u;

function response(body, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

function configured(env) {
  return [env.RESEND_API_KEY, env.TURNSTILE_SECRET_KEY, env.TURNSTILE_SITE_KEY]
    .every(value => typeof value === 'string' && value.trim().length > 0)
    && emailPattern.test(env.CONTACT_FROM || '');
}

export function onRequestGet({ env }) {
  return response(configured(env) ? { available: true, siteKey: env.TURNSTILE_SITE_KEY } : { available: false });
}

async function readPayload(request) {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const chunks = [];
  let bytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > maxBytes) {
      await reader.cancel();
      throw new RangeError('Payload too large');
    }
    chunks.push(value);
  }
  return JSON.parse(await new Blob(chunks).text());
}

function validWhatsApp(value) {
  if (typeof value !== 'string' || value.length > 32 || !/^ *\+?[\d ().-]+$/u.test(value)) return false;
  const digits = value.replace(/\D/g, '').length;
  return digits >= 7 && digits <= 15;
}

async function verifyChallenge(token, hostname, env, send) {
  const rejected = () => response({ accepted: false, code: 'verification_failed' }, 403);
  if (typeof token !== 'string' || token.length > 2048 || !token.trim()) return rejected();
  const verification = await send('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(5000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: env.TURNSTILE_SECRET_KEY, response: token })
  });
  if (!verification.ok) return response({ accepted: false }, verification.status === 429 ? 429 : 502);
  const verdict = await verification.json();
  if (typeof verdict?.success !== 'boolean' || verdict['error-codes']?.some(code =>
    ['internal-error', 'invalid-input-secret', 'missing-input-secret', 'bad-request'].includes(code))) {
    return response({ accepted: false }, 502);
  }
  if (!verdict.success || verdict.hostname !== hostname || verdict.action !== 'contact') return rejected();
  return null;
}

async function notifyDiscord(webhook, send) {
  try {
    const url = new URL(webhook);
    if (url.origin !== 'https://discord.com' || url.username || url.password
      || !/^\/api\/webhooks\/\d+\/[\w-]+$/.test(url.pathname)) {
      console.warn('Invalid Discord contact webhook URL');
      return;
    }
    url.searchParams.set('wait', 'true');
    const result = await send(url.href, {
      method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(5000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: 'Novo contato pelo portfólio. Confira o e-mail com o assunto “Contato pelo portfólio”.',
        allowed_mentions: { parse: [] }
      })
    });
    if (!result.ok) console.warn('Discord contact notification rejected', result.status);
  } catch {
    console.warn('Discord contact notification unavailable');
  }
}

export async function onRequestPost({ request, env, waitUntil }, send = fetch) {
  if (!configured(env)) return response({ accepted: false }, 503);
  const url = new URL(request.url);
  if (request.headers.get('origin') !== url.origin) return response({}, 403);
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return response({}, 415);
  let data;
  try { data = await readPayload(request); }
  catch (error) { return response({}, error instanceof RangeError ? 413 : 400); }
  if (!data || typeof data !== 'object' || data.website) return response({}, 400);
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const message = typeof data.message === 'string' ? data.message.trim() : '';
  if (!name || name.length > 100 || /[\r\n]/.test(name) || !message || message.length > 4000) return response({}, 400);

  const preferences = data.contactPreferences;
  if (!Array.isArray(preferences) || !preferences.length
    || !preferences.every(channel => channel === 'email' || channel === 'whatsapp')) return response({}, 400);
  const contacts = [];
  let replyTo;
  if (preferences.includes('email')) {
    const email = typeof data.email === 'string' ? data.email.trim() : '';
    if (email.length > 254 || !emailPattern.test(email)) return response({}, 400);
    replyTo = email;
    contacts.push(['E-mail', email]);
  }
  if (preferences.includes('whatsapp')) {
    if (!validWhatsApp(data.whatsapp)) return response({}, 400);
    contacts.push(['WhatsApp', data.whatsapp.trim()]);
  }
  const text = [
    'Nome: ' + name,
    'Preferência de contato: ' + contacts.map(([label]) => label).join(' e '),
    ...contacts.map(([label, value]) => label + ': ' + value),
    '', message
  ].join('\n');

  try {
    const failure = await verifyChallenge(data.turnstileToken, url.hostname, env, send);
    if (failure) return failure;
    const outbound = await send('https://api.resend.com/emails', {
      method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(8000),
      headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.CONTACT_FROM, to: recipient, reply_to: replyTo, subject: 'Contato pelo portfólio', text
      })
    });
    if (outbound.status === 429) return response({ accepted: false }, 429);
    if (!outbound.ok) return response({ accepted: false }, 502);
    const delivery = await outbound.json();
    const accepted = typeof delivery?.id === 'string' && delivery.id.trim().length > 0;
    if (accepted && env.DISCORD_WEBHOOK_URL) {
      const notification = notifyDiscord(env.DISCORD_WEBHOOK_URL, send);
      if (waitUntil) waitUntil(notification);
      else await notification;
    }
    return response({ accepted }, accepted ? 200 : 502);
  } catch { return response({ accepted: false }, 502); }
}

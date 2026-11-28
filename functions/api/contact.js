const recipient = 'devcaecoimbra@gmail.com';
const maxBytes = 24 * 1024;
const emailPattern = /^[^\s@<>,;:()"]+@[^\s@<>,;:()"]+\.[^\s@<>,;:()"]+$/u;

function response(body, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

function configured(env) {
  return /^[a-f0-9]{32}$/i.test(env.CONTACT_ACCOUNT_ID || '')
    && Boolean(env.CONTACT_EMAIL_TOKEN)
    && emailPattern.test(env.CONTACT_FROM || '');
}

export function onRequestGet({ env }) {
  return response({ available: configured(env) });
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

export async function onRequestPost({ request, env }, send = fetch) {
  if (!configured(env)) return response({ accepted: false }, 503);
  if (request.headers.get('origin') !== new URL(request.url).origin) return response({}, 403);
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return response({}, 415);
  let data;
  try { data = await readPayload(request); }
  catch (error) { return response({}, error instanceof RangeError ? 413 : 400); }
  if (!data || typeof data !== 'object' || data.website) return response({}, 400);
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const email = typeof data.email === 'string' ? data.email.trim() : '';
  const message = typeof data.message === 'string' ? data.message.trim() : '';
  if (!name || name.length > 100 || /[\r\n]/.test(name) || email.length > 254
    || !emailPattern.test(email) || !message || message.length > 4000) return response({}, 400);

  try {
    const outbound = await send(
      'https://api.cloudflare.com/client/v4/accounts/' + env.CONTACT_ACCOUNT_ID + '/email/sending/send',
      {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + env.CONTACT_EMAIL_TOKEN, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: env.CONTACT_FROM, to: recipient, reply_to: email, subject: 'Contato pelo portfólio',
          text: name + ' <' + email + '>\n\n' + message
        })
      }
    );
    if (outbound.status === 429) return response({ accepted: false }, 429);
    if (!outbound.ok) return response({ accepted: false }, 502);
    const delivery = await outbound.json();
    const result = delivery.result;
    const accepted = delivery.success === true && Boolean(result?.delivered?.includes(recipient) || result?.queued?.includes(recipient));
    return response({ accepted }, accepted ? 200 : 502);
  } catch { return response({ accepted: false }, 502); }
}

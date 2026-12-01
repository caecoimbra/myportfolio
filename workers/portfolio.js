import { getPulse } from '../functions/api/github-pulse.js';
import { onRequestGet as contactStatus, onRequestPost as sendContact } from '../functions/api/contact.js';

export default {
  async fetch(request, env, ctx) {
    const path = new URL(request.url).pathname;
    if (path !== '/api/github-pulse' && path !== '/api/contact') return env.ASSETS.fetch(request);

    const contact = path === '/api/contact';
    if (contact && request.method === 'POST') return sendContact({ request, env, waitUntil: task => ctx.waitUntil(task) });
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(null, { status: 405, headers: { Allow: contact ? 'GET, HEAD, POST' : 'GET, HEAD' } });
    }
    const response = contact ? contactStatus({ env }) : await getPulse({ request, waitUntil: task => ctx.waitUntil(task) });
    return request.method === 'HEAD' ? new Response(null, response) : response;
  }
};

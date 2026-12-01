import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getPulse } from '../functions/api/github-pulse.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const port = Number(process.env.PORT || 4177);
const clients = new Set();
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.pdf': 'application/pdf', '.woff2': 'font/woff2' };
const liveReload = `<script>const events=new EventSource('/__events');events.onmessage=()=>location.reload();</script>`;

// The local server has no Cloudflare cache. Seed its single calendar entry from the real capture.
let pulseEntry = await fs.promises.readFile(path.join(root, 'data/github-pulse.json'), 'utf8');
const pulseCache = {
  match: () => new Response(pulseEntry),
  put: async (_key, response) => { pulseEntry = await response.text(); }
};

const server = http.createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') { response.writeHead(405); response.end(); return; }
  const url = new URL(request.url, 'http://127.0.0.1');
  if (url.pathname === '/api/github-pulse') {
    const result = await getPulse({ request: new Request(url), waitUntil: promise => promise.catch(console.error) }, { cache: pulseCache });
    response.writeHead(result.status, Object.fromEntries(result.headers));
    response.end(request.method === 'HEAD' ? undefined : await result.text());
    return;
  }
  if (url.pathname === '/__events') {
    response.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    response.write(': connected\n\n');
    clients.add(response);
    request.on('close', () => clients.delete(response));
    return;
  }
  let decoded;
  try { decoded = decodeURIComponent(url.pathname); } catch { response.writeHead(400); response.end('Bad request'); return; }
  const file = path.resolve(root, `.${decoded === '/' ? '/index.html' : decoded}`);
  if (!file.startsWith(root + path.sep)) { response.writeHead(403); response.end('Forbidden'); return; }
  fs.readFile(file, (error, buffer) => {
    if (error) { response.writeHead(404); response.end('Not found'); return; }
    const extension = path.extname(file);
    const body = extension === '.html' ? Buffer.from(buffer.toString().replace('</body>', liveReload + '</body>')) : buffer;
    response.writeHead(200, { 'Content-Type': mime[extension] || 'application/octet-stream', 'Content-Length': body.length, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    response.end(request.method === 'HEAD' ? undefined : body);
  });
});

let timer;
function reload() {
  clearTimeout(timer);
  timer = setTimeout(() => { for (const client of clients) client.write('data: reload\n\n'); }, 120);
}
const watcher = fs.watch(root, { recursive: true }, reload);
server.listen(port, '127.0.0.1', () => console.log(`Local: http://127.0.0.1:${port}/`));
function close() { watcher.close(); for (const client of clients) client.end(); server.close(() => process.exit(0)); }
process.on('SIGINT', close);
process.on('SIGTERM', close);

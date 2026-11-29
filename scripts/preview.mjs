import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const timelineStudy = path.resolve(root, '../prototypes/estudos-trajetoria.html');
const port = Number(process.env.PORT || 4177);
const clients = new Set();
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.pdf': 'application/pdf', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };
const liveReload = `<script>const events=new EventSource('/__events');events.onmessage=()=>location.reload();</script>`;

const server = http.createServer((request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') { response.writeHead(405); response.end(); return; }
  const url = new URL(request.url, 'http://127.0.0.1');
  if (url.pathname === '/__events') {
    response.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    response.write(': connected\n\n');
    clients.add(response);
    request.on('close', () => clients.delete(response));
    return;
  }
  let decoded;
  try { decoded = decodeURIComponent(url.pathname); } catch { response.writeHead(400); response.end('Bad request'); return; }
  const file = decoded === '/estudos-trajetoria.html'
    ? timelineStudy
    : path.resolve(root, `.${decoded === '/' ? '/index.html' : decoded}`);
  if (file !== timelineStudy && !file.startsWith(root + path.sep)) { response.writeHead(403); response.end('Forbidden'); return; }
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
const watchers = [fs.watch(root, { recursive: true }, reload), fs.watch(path.dirname(timelineStudy), reload)];
server.listen(port, '127.0.0.1', () => console.log(`Local: http://127.0.0.1:${port}/`));
function close() { watchers.forEach(watcher => watcher.close()); for (const client of clients) client.end(); server.close(() => process.exit(0)); }
process.on('SIGINT', close);
process.on('SIGTERM', close);

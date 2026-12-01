import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function availablePort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  return port;
}

function request(port, requestPath, method = 'GET') {
  return new Promise((resolve, reject) => {
    const call = http.request({ hostname: '127.0.0.1', port, path: requestPath, method }, response => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', chunk => { body += chunk; });
      response.on('end', () => resolve({ status: response.statusCode, body, contentType: response.headers['content-type'] }));
    });
    call.on('error', reject);
    call.end();
  });
}

test('preview serves the portfolio and returns 404 for retired prototypes', async t => {
  const port = await availablePort();
  const child = spawn(process.execPath, ['scripts/preview.mjs'], { cwd: project, env: { ...process.env, PORT: String(port) }, stdio: ['ignore', 'pipe', 'pipe'] });
  t.after(() => child.kill());
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Preview server did not start')), 5000);
    child.stdout.once('data', () => { clearTimeout(timeout); resolve(); });
    child.once('error', error => { clearTimeout(timeout); reject(error); });
    child.once('exit', code => { clearTimeout(timeout); reject(new Error(`Preview exited: ${code}`)); });
  });
  const home = await request(port, '/');
  const study = await request(port, '/estudos-trajetoria.html');
  const portrait = await request(port, '/portrait.js');
  const retiredPortrait = await request(port, '/estudo-retrato/');
  const head = await request(port, '/app.js', 'HEAD');
  const escape = await request(port, '/%2e%2e%2fREADME.md');
  assert.equal(home.status, 200);
  assert.match(home.body, /id="hero-coin"/);
  assert.equal(study.status, 404);
  assert.equal(retiredPortrait.status, 404);
  assert.equal(portrait.status, 200);
  assert.match(portrait.contentType, /javascript/);
  assert.match(portrait.body, /function mountPortrait/);

  assert.equal(head.status, 200);
  assert.equal(head.body, '');
  assert.match(head.contentType, /javascript/);
  assert.equal(escape.status, 403);
});

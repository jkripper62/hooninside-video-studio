import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const PORT = 4398;
const BASE = `http://127.0.0.1:${PORT}`;
const ROOT = process.cwd();
const ENV_LOCAL = path.join(ROOT, '.env.local');

let serverProc = null;
let hadEnvLocal = false;
let origEnvLocal = '';

test.before(async () => {
  hadEnvLocal = fs.existsSync(ENV_LOCAL);
  if (hadEnvLocal) origEnvLocal = fs.readFileSync(ENV_LOCAL, 'utf8');

  const nodeArgs = process.env.QA_NODE_LOADER
    ? ['--no-warnings', '--loader', process.env.QA_NODE_LOADER, 'server.js']
    : ['server.js'];

  serverProc = spawn(process.execPath, nodeArgs, {
    cwd: ROOT,
    env: { ...process.env, PORT: String(PORT), STUDIO_ACCESS_TOKEN: '' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`${BASE}/api/health`);
      if (r.ok) return;
    } catch {
      // retry
    }
    await new Promise(r => setTimeout(r, 150));
  }
  throw new Error('Server failed to start within timeout');
});

test.after(() => {
  if (serverProc) serverProc.kill();
  if (hadEnvLocal) {
    fs.writeFileSync(ENV_LOCAL, origEnvLocal, 'utf8');
  } else if (fs.existsSync(ENV_LOCAL)) {
    fs.unlinkSync(ENV_LOCAL);
  }
});

test('Security: sets X-Content-Type-Options: nosniff on responses', async () => {
  const res = await fetch(`${BASE}/api/health`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
});

test('Security: rejects HTML upload (Stored XSS) on /api/ai-lab/upload-image', async () => {
  const fd = new FormData();
  fd.append('image', new Blob(['<script>alert(1)</script>'], { type: 'text/html' }), 'evil.html');
  const res = await fetch(`${BASE}/api/ai-lab/upload-image`, { method: 'POST', body: fd });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.match(body.error, /ไม่รองรับ/);
});

test('Security: accepts valid PNG upload on /api/ai-lab/upload-image and cleans up', async () => {
  const png1x1 = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64'
  );
  const fd = new FormData();
  fd.append('image', new Blob([png1x1], { type: 'image/png' }), 'ok.png');
  const res = await fetch(`${BASE}/api/ai-lab/upload-image`, { method: 'POST', body: fd });
  assert.equal(res.status, 200);
  const { item } = await res.json();
  assert.ok(item?.id);
  assert.ok(item.fileName.endsWith('.png'));

  const del = await fetch(`${BASE}/api/ai-lab/items/${encodeURIComponent(item.id)}`, { method: 'DELETE' });
  assert.equal(del.status, 200);
});

test('API: invalid episode ID returns 400 JSON instead of 500 HTML stack trace', async () => {
  for (const [method, url] of [
    ['GET', '/api/episodes/...'],
    ['PUT', '/api/episodes/...'],
    ['DELETE', '/api/episodes/...'],
    ['POST', '/api/episodes/.../render'],
    ['GET', '/api/episodes/.../download'],
  ]) {
    const res = await fetch(`${BASE}${url}`, {
      method,
      headers: method === 'PUT' || method === 'POST' ? { 'Content-Type': 'application/json' } : undefined,
      body: method === 'PUT' || method === 'POST' ? '{}' : undefined,
    });
    assert.equal(res.status, 400, `${method} ${url} should return 400`);
    assert.match(res.headers.get('content-type') || '', /application\/json/);
    const json = await res.json();
    assert.ok(json.error);
  }
});

test('Security: POST /api/settings rejects invalid URLs and strips newline injection', async () => {
  const badUrlRes = await fetch(`${BASE}/api/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider: 'gemini', baseUrl: 'javascript:alert(1)' }),
  });
  assert.equal(badUrlRes.status, 400);

  const injectRes = await fetch(`${BASE}/api/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider: 'gemini', model: 'gemini-2.5-flash\nINJECTED_KEY=pwned' }),
  });
  assert.equal(injectRes.status, 200);
  const envText = fs.readFileSync(ENV_LOCAL, 'utf8');
  assert.ok(!envText.includes('\nINJECTED_KEY=pwned'), '.env.local must not contain injected lines');
});

test('Number Audit Gate: blocks render when demo episode has unverified numeric facts', async () => {
  const demoRes = await fetch(`${BASE}/api/episodes/demo`, { method: 'POST' });
  assert.equal(demoRes.status, 200);
  const { episode } = await demoRes.json();

  const renderRes = await fetch(`${BASE}/api/episodes/${episode.id}/render`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  });
  assert.equal(renderRes.status, 400);
  const body = await renderRes.json();
  assert.equal(body.code, 'NUMBER_AUDIT_REQUIRED');

  await fetch(`${BASE}/api/episodes/${episode.id}`, { method: 'DELETE' });
});

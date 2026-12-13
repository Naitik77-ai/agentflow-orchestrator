import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../src/server.mjs';

test('AgentFlow HTTP server executes workflow via /api/run', async () => {
  const server = startServer(0);
  await new Promise((r) => server.once('listening', r));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    const htmlRes = await fetch(`${base}/`);
    assert.equal(htmlRes.status, 200);
    const runRes = await fetch(`${base}/api/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goal: 'Launch AI Copilot' })
    });
    assert.equal(runRes.status, 200);
    const data = await runRes.json();
    assert.equal(data.waves, 4);
    assert.equal(data.trace.length, 5);
  } finally {
    await new Promise((r) => server.close(r));
  }
});

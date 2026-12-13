import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runDagWorkflow } from './dag.mjs';
import { DEFAULT_WORKFLOW, defaultAgentExecutor } from './agents.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, '../public');

function sendJson(res, status, payload) {
  const raw = Buffer.from(JSON.stringify(payload), 'utf8');
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': raw.length });
  res.end(raw);
}

export function startServer(port = 8050) {
  const server = http.createServer((req, res) => {
    if (req.method === 'GET' && (req.url === '/' || req.url.startsWith('/?'))) {
      const html = fs.readFileSync(path.join(publicDir, 'index.html'));
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': html.length });
      res.end(html);
      return;
    }

    if (req.method === 'POST' && req.url === '/api/run') {
      let body = '';
      req.on('data', (c) => { body += c; });
      req.on('end', async () => {
        try {
          const parsed = JSON.parse(body || '{}');
          const goal = String(parsed.goal || '').trim();
          if (!goal) {
            sendJson(res, 400, { error: 'Goal is required' });
            return;
          }
          const nodes = Array.isArray(parsed.nodes) ? parsed.nodes : DEFAULT_WORKFLOW;
          const result = await runDagWorkflow(nodes, { goal }, defaultAgentExecutor);
          sendJson(res, 200, result);
        } catch (err) {
          sendJson(res, 400, { error: err.message });
        }
      });
      return;
    }

    sendJson(res, 404, { error: 'Not found' });
  });

  server.listen(port, '127.0.0.1', () => {
    console.log(`AgentFlow Orchestrator running at http://127.0.0.1:${port}`);
  });
  return server;
}

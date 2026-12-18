import http from 'node:http';
import { INITIAL_DEMO_INCIDENTS } from './shared/data.ts';

const PORT = 4000;
let incidents = [...INITIAL_DEMO_INCIDENTS];
const clients = new Set();

function broadcast() {
  const payload = `data: ${JSON.stringify(incidents)}\n\n`;
  for (const res of clients) {
    res.write(payload);
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://localhost:${PORT}`);

  if (req.method === 'GET' && url.pathname === '/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    res.write(`data: ${JSON.stringify(incidents)}\n\n`);
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  if (req.method === 'GET' && url.pathname === '/incidents') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(incidents));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/incidents') {
    const incident = await readBody(req);
    incidents = [incident, ...incidents.filter((i) => i.id !== incident.id)];
    broadcast();
    res.writeHead(201, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(incident));
    return;
  }

  if (req.method === 'PATCH' && url.pathname.startsWith('/incidents/')) {
    const id = decodeURIComponent(url.pathname.replace('/incidents/', ''));
    const { status } = await readBody(req);
    incidents = incidents.map((i) => (i.id === id ? { ...i, status } : i));
    broadcast();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/reset') {
    incidents = [...INITIAL_DEMO_INCIDENTS];
    broadcast();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(incidents));
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`LifeRoute local sync server running on http://localhost:${PORT}`);
});

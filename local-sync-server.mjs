import http from 'node:http';
import { DEMO_HOSPITALS, INITIAL_DEMO_INCIDENTS } from './shared/data.ts';

const PORT = 4000;
let incidents = [...INITIAL_DEMO_INCIDENTS];
let hospitals = DEMO_HOSPITALS.map((h) => ({ ...h }));
const clients = new Set();

function computeReadiness(availableBays) {
  if (availableBays <= 0) return 'Full';
  if (availableBays === 1) return 'Busy';
  return 'Ready';
}

function broadcast() {
  const payload = `data: ${JSON.stringify({ incidents, hospitals })}\n\n`;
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
    res.write(`data: ${JSON.stringify({ incidents, hospitals })}\n\n`);
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  if (req.method === 'GET' && url.pathname === '/state') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ incidents, hospitals }));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/incidents') {
    const incident = await readBody(req);
    incidents = [incident, ...incidents.filter((i) => i.id !== incident.id)];

    // Decrement available trauma bays for the assigned hospital
    hospitals = hospitals.map((h) => {
      if (h.id !== incident.hospitalId) return h;
      const nextBays = Math.max(0, h.availableBays - 1);
      return { ...h, availableBays: nextBays, readiness: computeReadiness(nextBays) };
    });

    broadcast();
    res.writeHead(201, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ incidents, hospitals }));
    return;
  }

  if (req.method === 'PATCH' && url.pathname.startsWith('/incidents/')) {
    const id = decodeURIComponent(url.pathname.replace('/incidents/', ''));
    const { status } = await readBody(req);
    const prev = incidents.find((i) => i.id === id);
    incidents = incidents.map((i) => (i.id === id ? { ...i, status } : i));

    // Free up 1 trauma bay when patient arrives and completes handover
    if (prev && prev.status !== 'Arrived' && status === 'Arrived') {
      hospitals = hospitals.map((h) => {
        if (h.id !== prev.hospitalId) return h;
        const nextBays = Math.min(h.totalBays, h.availableBays + 1);
        return { ...h, availableBays: nextBays, readiness: computeReadiness(nextBays) };
      });
    }

    broadcast();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ incidents, hospitals }));
    return;
  }

  if (req.method === 'PATCH' && url.pathname.startsWith('/hospitals/')) {
    const id = decodeURIComponent(url.pathname.replace('/hospitals/', ''));
    const { availableBays } = await readBody(req);
    hospitals = hospitals.map((h) => {
      if (h.id !== id) return h;
      const clamped = Math.max(0, Math.min(h.totalBays, Number(availableBays)));
      return { ...h, availableBays: clamped, readiness: computeReadiness(clamped) };
    });

    broadcast();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ incidents, hospitals }));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/reset') {
    incidents = [...INITIAL_DEMO_INCIDENTS];
    hospitals = DEMO_HOSPITALS.map((h) => ({ ...h }));
    broadcast();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ incidents, hospitals }));
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`LifeRoute local sync server running on http://localhost:${PORT}`);
});

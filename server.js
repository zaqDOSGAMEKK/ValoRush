// Tactic Rush — servidor de salas (relay de presença via WebSocket)
// Rodar: npm install && npm start   (porta: variável PORT, padrão 8080)
// Opcional: ALLOWED_ORIGIN=https://seu-site.netlify.app  (só aceita conexões desse site)

const http = require('http');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 8080;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '';
const MAX_ROOM = 8;          // o jogo usa os 4 primeiros; o resto vê "sala cheia"
const MAX_MSG_PER_SEC = 200; // proteção simples contra flood

const rooms = new Map(); // código -> Map(id -> { id, ws, presence })

const bad = k => k === '__proto__' || k === 'constructor' || k === 'prototype';
function merge(t, s) {
  if (s && typeof s === 'object' && !Array.isArray(s))
    for (const k of Object.keys(s)) if (!bad(k)) t[k] = s[k];
  return t;
}
const rid = () => Math.random().toString(36).slice(2, 8);
const send = (ws, o) => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
  res.end('Tactic Rush server OK');
});

const wss = new WebSocketServer({ server, maxPayload: 16 * 1024 });

wss.on('connection', (ws, req) => {
  if (ALLOWED_ORIGIN && req.headers.origin !== ALLOWED_ORIGIN) { ws.close(); return; }

  let room = null, code = '', me = null, cnt = 0;
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  const rate = setInterval(() => { cnt = 0; }, 1000);

  ws.on('message', raw => {
    if (++cnt > MAX_MSG_PER_SEC) { ws.close(); return; }
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;

    if (m.t === 'join' && !me) {
      code = String(m.room || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 20);
      if (code.length < 3) { ws.close(); return; }
      room = rooms.get(code);
      if (!room) { room = new Map(); rooms.set(code, room); }
      if (room.size >= MAX_ROOM) { send(ws, { t: 'full' }); ws.close(); return; }

      let id; do { id = rid(); } while (room.has(id) || bad(id));
      me = { id, ws, presence: { jt: Date.now() } }; // jt = ordem de entrada, definida pelo servidor
      const all = {};
      for (const [pid, c] of room) all[pid] = c.presence;
      all[id] = me.presence;
      room.set(id, me);

      send(ws, { t: 'welcome', id, peers: all });
      for (const [pid, c] of room) if (pid !== id) send(c.ws, { t: 'join', id, d: me.presence });
      return;
    }

    if (!me) return;

    if (m.t === 'p' && m.d && typeof m.d === 'object') {
      const d = merge({}, m.d);
      delete d.jt; // cliente não pode alterar a ordem de entrada
      merge(me.presence, d);
      for (const [pid, c] of room) if (pid !== me.id) send(c.ws, { t: 'p', id: me.id, d });
    }
    // m.t === 'k' é só keepalive
  });

  ws.on('close', () => {
    clearInterval(rate);
    if (!me || !room) return;
    room.delete(me.id);
    for (const c of room.values()) send(c.ws, { t: 'leave', id: me.id });
    if (!room.size) rooms.delete(code);
  });
  ws.on('error', () => {});
});

// derruba conexões mortas
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) { ws.terminate(); continue; }
    ws.isAlive = false;
    try { ws.ping(); } catch {}
  }
}, 30000);

server.listen(PORT, () => console.log('Tactic Rush server na porta ' + PORT));

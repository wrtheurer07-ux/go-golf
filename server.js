#!/usr/bin/env node
// Fairway Legends online server. It has no dependencies, so it only needs Node.js 18 or newer.
//
//   node server.js            -> serves the game on port 8080
//   node server.js 3000       -> serves the game on port 3000
//
// Friends then open http://<this-computer's-address>:<port> in their browser.
// The server serves the game's files (index.html, css/, js/, fonts/) and relays game messages between players in the same room.
// Each player's browser runs the game simulation. The room host also runs the computer golfers.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');
const { handleApi } = require('./league');
const accounts = require('./accounts');

const PORT = Number(process.argv[2] || process.env.PORT || 8080);
const ROOT = __dirname;
const MAX_PLAYERS = 4;
const rooms = new Map();
let nextId = 1;

const server = http.createServer((req, res) => {
  if (accounts.isAcctRoute((req.url || '').split('?')[0])) return accounts.handle(req, res);
  if ((req.url || '').startsWith('/api/')) return handleApi(req, res);
  let file;
  try { file = decodeURIComponent((req.url || '/').split('?')[0]); } catch (e) { res.writeHead(400); return res.end('Bad request'); }
  file = file === '/' ? 'index.html' : file.slice(1);
  // Only the game's own client files are served. Server code (server.js, accounts.js, league.js) never is.
  if (!STATIC_OK.some(re => re.test(file))) { res.writeHead(404); return res.end('Not found'); }
  const full = path.join(ROOT, file);
  if (!full.startsWith(ROOT + path.sep)) { res.writeHead(404); return res.end('Not found'); }
  serveStatic(req, res, full);
});

// ---- Static files: compressed once, cached in memory, revalidated with ETags ----
const STATIC_OK = [/^[\w.-]+\.(html|md)$/, /^css\/[\w.-]+\.css$/, /^js\/(?:[a-z]+\/)?[\w.-]+\.js$/, /^fonts\/[\w.-]+\.woff2$/];
const TYPES = { '.html': 'text/html; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2' };
const zlib = require('zlib');
const fileCache = new Map();
function serveStatic(req, res, full) {
  fs.stat(full, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
    let ent = fileCache.get(full);
    if (!ent || ent.mtime !== st.mtimeMs || ent.size !== st.size) {
      let data;
      try { data = fs.readFileSync(full); } catch (e) { res.writeHead(404); return res.end('Not found'); }
      const ext = path.extname(full);
      const text = ext !== '.woff2';
      ent = { mtime: st.mtimeMs, size: st.size, data, type: TYPES[ext] || 'application/octet-stream',
        etag: '"' + crypto.createHash('sha1').update(data).digest('base64').slice(0, 20) + '"',
        br: text ? zlib.brotliCompressSync(data, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }) : null,
        gz: text ? zlib.gzipSync(data, { level: 9 }) : null,
        cache: text ? 'no-cache' : 'public, max-age=31536000, immutable' };
      fileCache.set(full, ent);
    }
    const head = { 'Content-Type': ent.type, 'Cache-Control': ent.cache, ETag: ent.etag, Vary: 'Accept-Encoding', 'X-Content-Type-Options': 'nosniff' };
    if (req.headers['if-none-match'] === ent.etag) { res.writeHead(304, head); return res.end(); }
    const ae = String(req.headers['accept-encoding'] || '');
    let body = ent.data;
    if (ent.br && /\bbr\b/.test(ae)) { body = ent.br; head['Content-Encoding'] = 'br'; }
    else if (ent.gz && /\bgzip\b/.test(ae)) { body = ent.gz; head['Content-Encoding'] = 'gzip'; }
    head['Content-Length'] = body.length;
    res.writeHead(200, head);
    res.end(req.method === 'HEAD' ? undefined : body);
  });
}

server.on('upgrade', (req, sock) => {
  const key = req.headers['sec-websocket-key'];
  if ((req.url || '').split('?')[0] !== '/ws' || String(req.headers.upgrade).toLowerCase() !== 'websocket' || !key) { sock.destroy(); return; }
  const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
  sock.setNoDelay(true);
  const c = { id: nextId++, sock, room: null, name: 'Golfer', buf: Buffer.alloc(0), alive: true };
  sock.on('data', d => { c.buf = Buffer.concat([c.buf, d]); if (c.buf.length > 2e6) { sock.destroy(); return; } parse(c); });
  sock.on('close', () => leave(c));
  sock.on('error', () => leave(c));
});

// Minimal WebSocket frame parser (RFC 6455). Handles text, ping, pong and close frames.
function parse(c) {
  for (;;) {
    const b = c.buf;
    if (b.length < 2) return;
    const op = b[0] & 15, masked = b[1] & 128;
    let len = b[1] & 127, off = 2;
    if (len === 126) { if (b.length < 4) return; len = b.readUInt16BE(2); off = 4; }
    else if (len === 127) { if (b.length < 10) return; len = Number(b.readBigUInt64BE(2)); off = 10; }
    if (len > 1e6) { c.sock.destroy(); return; }
    const maskOff = off;
    if (masked) off += 4;
    if (b.length < off + len) return;
    let payload = Buffer.from(b.subarray(off, off + len));
    if (masked) for (let i = 0; i < payload.length; i++) payload[i] ^= b[maskOff + (i & 3)];
    c.buf = b.subarray(off + len);
    if (op === 8) { c.sock.end(); return; }
    if (op === 9) { sendRaw(c, payload, 10); continue; }
    if (op === 10) { c.alive = true; continue; }
    if (op === 1) {
      c.alive = true;
      let msg; try { msg = JSON.parse(payload.toString('utf8')); } catch (e) { continue; }
      if (msg && typeof msg === 'object') handle(c, msg);
    }
  }
}
function sendRaw(c, payload, op = 1) {
  if (c.sock.destroyed) return;
  const len = payload.length; let h;
  if (len < 126) h = Buffer.from([0x80 | op, len]);
  else if (len < 65536) { h = Buffer.alloc(4); h[0] = 0x80 | op; h[1] = 126; h.writeUInt16BE(len, 2); }
  else { h = Buffer.alloc(10); h[0] = 0x80 | op; h[1] = 127; h.writeBigUInt64BE(BigInt(len), 2); }
  c.sock.write(Buffer.concat([h, payload]));
}
const send = (c, o) => sendRaw(c, Buffer.from(JSON.stringify(o)));
const broadcast = (r, o, except) => { for (const x of r.clients) if (x !== except) send(x, o); };
const members = r => [...r.clients].map(x => ({ id: x.id, name: x.name }));
function newCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; let s;
  do { s = ''; for (let i = 0; i < 4; i++) s += A[Math.floor(Math.random() * A.length)]; } while (rooms.has(s));
  return s;
}

function handle(c, m) {
  if (m.t === 'create') {
    leave(c);
    c.name = String(m.name || 'Golfer').slice(0, 20);
    const r = { code: newCode(), clients: new Set([c]), host: c, started: false };
    rooms.set(r.code, r); c.room = r;
    send(c, { t: 'room', code: r.code, you: c.id, host: true });
    broadcast(r, { t: 'members', members: members(r), host: r.host.id });
    log(`room ${r.code} created by ${c.name}`);
    return;
  }
  if (m.t === 'join') {
    const r = rooms.get(String(m.code || '').toUpperCase().trim());
    if (!r) return send(c, { t: 'error', msg: 'Room not found. Check the code.' });
    if (r.clients.size >= MAX_PLAYERS) return send(c, { t: 'error', msg: 'That room is full (4 golfers max).' });
    if (r.started) return send(c, { t: 'error', msg: 'That match has already started.' });
    leave(c);
    c.name = String(m.name || 'Golfer').slice(0, 20);
    r.clients.add(c); c.room = r;
    send(c, { t: 'room', code: r.code, you: c.id, host: false });
    broadcast(r, { t: 'members', members: members(r), host: r.host.id });
    log(`${c.name} joined ${r.code}`);
    return;
  }
  if (m.t === 'leave') { leave(c); return; }
  if (!c.room) return;
  if (m.t === 'started') { if (c === c.room.host) c.room.started = !!m.v; return; }
  // Chat and emoji reactions: always use the sender's real name, and cap the length.
  if (m.t === 'chat') { m.text = String(m.text || '').slice(0, 160); m.name = c.name; if (!m.text.trim()) return; }
  if (m.t === 'emote') { m.e = String(m.e || '').slice(0, 8); m.name = c.name; }
  m.from = c.id;
  broadcast(c.room, m, c); // relay everything else to the other players in the room
}

function leave(c) {
  const r = c.room; if (!r) return;
  c.room = null; r.clients.delete(c);
  if (r.host === c) {
    broadcast(r, { t: 'host_left' });
    for (const x of r.clients) x.room = null;
    rooms.delete(r.code);
    log(`room ${r.code} closed (host left)`);
    return;
  }
  broadcast(r, { t: 'left', id: c.id });
  broadcast(r, { t: 'members', members: members(r), host: r.host.id });
}

// Drop connections that stop answering pings, for example after a laptop goes to sleep.
setInterval(() => {
  for (const r of rooms.values()) for (const c of r.clients) {
    if (!c.alive) { c.sock.destroy(); continue; }
    c.alive = false; sendRaw(c, Buffer.alloc(0), 9);
  }
}, 25000);

function log(s) { console.log(new Date().toLocaleTimeString() + '  ' + s); }

server.listen(PORT, () => {
  const ips = Object.values(os.networkInterfaces()).flat().filter(i => i && i.family === 'IPv4' && !i.internal).map(i => i.address);
  console.log('\n⛳ Fairway Legends server is running!\n');
  console.log(`   On this computer:     http://localhost:${PORT}`);
  ips.forEach(ip => console.log(`   On your network:      http://${ip}:${PORT}`));
  console.log('\n   Share the "network" address with friends on the same Wi-Fi.');
  console.log('   Friends elsewhere need port forwarding on your router, or a tunnel such as ngrok or Tailscale.');
  console.log('   Press Ctrl+C to stop.\n');
});

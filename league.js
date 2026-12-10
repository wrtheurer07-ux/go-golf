'use strict';
// Fairway Legends league: national rankings and scheduled online tournaments.
//
// Data is saved to DATA_DIR/league.json (default: ./data). On hosts with a temporary disk
// (Render's free plan), that file is wiped when the server sleeps or redeploys. Every player's
// browser keeps its own copy of its results and uploads it again on the next visit, so the
// rankings rebuild themselves as players return. For fully permanent storage, attach a
// persistent disk and point DATA_DIR at it.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'league.json');
const COURSE_IDS = ['pines', 'autumn', 'desert', 'coast', 'highland', 'tropical', 'sakura'];
const STATES = ['AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','INTL'];
const HOUR = 36e5, DAY = 24 * HOUR;
const POINTS_WINDOW = 56 * DAY;   // ranking points count for 8 weeks
const LATE_SUBMIT = 3 * HOUR;     // a round started before the deadline may finish up to 3 hours later
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

// Tournament tiers. Points go to every finisher; coins go to the top finishers.
const TYPES = {
  D: { name: 'Daily Open', holes: 9, base: 25, coins: [800, 500, 300], top10: 150, play: 50 },
  W: { name: 'Weekly Classic', holes: 18, base: 75, coins: [2000, 1200, 800], top10: 400, play: 120 },
  M: { name: 'Major', holes: 18, base: 200, coins: [5000, 3000, 2000], top10: 1000, play: 300 },
};

/* ---------- storage ---------- */
let db = { players: {}, entries: {}, results: {} };
try { db = { ...db, ...JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) }; } catch (e) { /* first run */ }
let saveT = null;
function save() {
  if (saveT) return;
  saveT = setTimeout(() => {
    saveT = null;
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(DB_FILE + '.tmp', JSON.stringify(db));
      fs.renameSync(DB_FILE + '.tmp', DB_FILE);
    } catch (e) { console.log('Could not save league data: ' + e.message); }
  }, 2000);
}

/* ---------- schedule ---------- */
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
function hash(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function windowFor(type, t) {
  const d = new Date(t);
  if (type === 'D') { const s = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); return { id: 'D-' + ymd(new Date(s)), start: s, end: s + DAY }; }
  if (type === 'W') { const day0 = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); const s = day0 - ((d.getUTCDay() + 6) % 7) * DAY; return { id: 'W-' + ymd(new Date(s)), start: s, end: s + 7 * DAY }; }
  const s = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1); return { id: 'M-' + ymd(new Date(s)).slice(0, 7), start: s, end: Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1) };
}
// Everything about a tournament follows from its id, so it is the same for every player.
function tourInfo(id) {
  const m = /^([DWM])-(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(String(id || ''));
  if (!m) return null;
  const type = m[1], T = TYPES[type];
  const startDate = Date.UTC(+m[2], +m[3] - 1, m[4] ? +m[4] : 1);
  if (isNaN(startDate)) return null;
  const w = windowFor(type, startDate);
  if (w.id !== id) return null;
  const h = hash(id), pick = (arr, k) => arr[Math.floor(h / k) % arr.length];
  const course = COURSE_IDS[h % COURSE_IDS.length];
  const settings = {
    course, holes: T.holes,
    tees: type === 'M' ? 'Back' : type === 'W' ? pick(['Middle', 'Back'], 7) : pick(['Forward', 'Middle', 'Middle'], 7),
    pins: type === 'M' ? 'Hard' : pick(['Easy', 'Medium', 'Medium', 'Hard'], 11),
    greens: type === 'M' ? 'Fast' : pick(['Slow', 'Medium', 'Medium', 'Fast'], 13),
    weather: pick(['Sunny', 'Sunny', 'Overcast', 'Rain', 'Windy'], 17),
    windSet: type === 'M' ? 'Strong' : pick(['Calm', 'Normal', 'Normal', 'Strong'], 19),
    assist: type === 'M' ? 'Off' : 'On', cpus: 0, diff: 'Pro',
  };
  const name = type === 'M' ? `${MONTHS[+m[3] - 1]} Major` : T.name;
  return { id, type, name, holes: T.holes, start: w.start, end: w.end, seed: h % 1e9, settings, prizes: { coins: T.coins, top10: T.top10, play: T.play } };
}
const currentIds = t => ['D', 'W', 'M'].map(k => windowFor(k, t).id);
const nextIds = t => ['D', 'W', 'M'].map(k => windowFor(k, windowFor(k, t).end).id);

/* ---------- scoring ---------- */
const netOf = (g, hcp, holes) => (typeof hcp === 'number' ? g - Math.round(hcp * holes / 18) : g);
function maxPoints(type, field) { return Math.round(TYPES[type].base * Math.min(3, 1 + (field - 1) / 10)); }
function pointsFor(type, pos, field) { return Math.max(1, Math.round(maxPoints(type, field) * (1 - (pos - 1) / Math.max(field, 4)))); }
function coinsFor(type, pos, field) { const T = TYPES[type]; if (field >= 2 && pos <= 3) return T.coins[pos - 1]; if (field >= 2 && pos <= 10) return T.top10; return T.play; }
function standings(tid) {
  const E = db.entries[tid] || {};
  const rows = Object.entries(E).filter(([, e]) => Array.isArray(e.sc)).map(([pid, e]) => {
    const p = db.players[pid] || {}; return { pid, tag: tagOf(pid), name: p.name || 'Golfer', state: p.state || '', g: e.g, n: e.n, hcp: e.hcp, sc: e.sc, at: e.at };
  }).sort((a, b) => a.g - b.g || a.at - b.at);
  rows.forEach((r, i) => { r.pos = i && rows[i - 1].g === r.g ? rows[i - 1].pos : i + 1; });
  return rows;
}
function finalize(now) {
  for (const tid of Object.keys(db.entries)) {
    const info = tourInfo(tid);
    if (!info) { delete db.entries[tid]; continue; }
    if (now < info.end + LATE_SUBMIT) continue;
    const rows = standings(tid), field = rows.length;
    rows.forEach(r => {
      r.pts = pointsFor(info.type, r.pos, field); r.coins = coinsFor(info.type, r.pos, field);
      const p = db.players[r.pid]; if (p) { p.ledger = p.ledger || {}; p.ledger[tid] = { pos: r.pos, field, pts: r.pts, coins: r.coins, g: r.g, end: info.end }; }
    });
    if (field) db.results[tid] = { end: info.end, field, rows: rows.slice(0, 100).map(({ sc, at, ...r }) => r) };
    delete db.entries[tid];
    save();
  }
  for (const tid of Object.keys(db.results)) if (now - db.results[tid].end > POINTS_WINDOW + 14 * DAY) { delete db.results[tid]; save(); }
}

/* ---------- players ---------- */
const tagOf = pid => String(pid).slice(0, 4).toUpperCase();
const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const cleanName = s => String(s || 'Golfer').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20) || 'Golfer';
const cleanHcp = h => (typeof h === 'number' && isFinite(h) ? Math.max(-20, Math.min(54, Math.round(h * 10) / 10)) : null);
function auth(m) {
  const pid = String(m.pid || ''), key = String(m.key || '');
  if (!/^[a-f0-9]{16,32}$/.test(pid) || !/^[a-f0-9]{32,64}$/.test(key)) return { err: 'Bad player id.' };
  let p = db.players[pid];
  if (!p) { p = db.players[pid] = { key: sha(key), name: 'Golfer', state: '', hcp: null, nr: 0, ledger: {}, created: Date.now(), seen: Date.now() }; save(); }
  else if (p.key !== sha(key)) return { err: 'That player belongs to another device.' };
  p.seen = Date.now();
  return { pid, p };
}
function rankList(now) {
  const list = Object.entries(db.players).map(([pid, p]) => {
    let pts = 0, ev = 0, wins = 0, top10 = 0;
    for (const L of Object.values(p.ledger || {})) if (now - L.end <= POINTS_WINDOW) { pts += L.pts; ev++; if (L.pos === 1 && L.field > 1) wins++; if (L.pos <= 10) top10++; }
    return { pid, tag: tagOf(pid), name: p.name, state: p.state, hcp: p.hcp, nr: p.nr || 0, pts, ev, wins, top10 };
  });
  const byPts = list.filter(r => r.pts > 0).sort((a, b) => b.pts - a.pts || b.wins - a.wins || (a.hcp ?? 99) - (b.hcp ?? 99));
  byPts.forEach((r, i) => { r.rank = i && byPts[i - 1].pts === r.pts && byPts[i - 1].wins === r.wins ? byPts[i - 1].rank : i + 1; });
  const byHcp = list.filter(r => r.hcp !== null && r.nr >= 3).sort((a, b) => a.hcp - b.hcp || b.nr - a.nr);
  byHcp.forEach((r, i) => { r.hrank = i && byHcp[i - 1].hcp === r.hcp ? byHcp[i - 1].hrank : i + 1; });
  return { byPts, byHcp };
}

/* ---------- API ---------- */
function league(q, now) {
  finalize(now);
  const pid = String(q.pid || ''), me = db.players[pid];
  const state = STATES.includes(q.state) ? q.state : '';
  const { byPts, byHcp } = rankList(now);
  const base = q.sort === 'hcp' ? byHcp : byPts;
  const rk = q.sort === 'hcp' ? 'hrank' : 'rank';
  // Within a state, re-rank (ties share a place) and keep the national rank alongside.
  const reRank = list => list.map((r, i, a) => ({ ...r, nat: r[rk], [rk]: i && a[i - 1][rk] === r[rk] ? null : i + 1 }))
    .map((r, i, a) => { if (r[rk] === null) { let j = i; while (a[j][rk] === null) j--; r[rk] = a[j][rk]; } return r; });
  const filtered = state ? reRank(base.filter(r => r.state === state)) : base;
  const strip = ({ pid: id, ...r }) => ({ ...r, me: id === pid });
  const tours = currentIds(now).map(id => {
    const info = tourInfo(id), rows = standings(id), E = db.entries[id] || {};
    const mine = E[pid];
    return { ...info, field: rows.length, started: Object.keys(E).length, leaderboard: rows.slice(0, 100).map(({ pid: id2, sc, at, ...r }) => ({ ...r, me: id2 === pid })),
      mine: mine ? { started: true, done: Array.isArray(mine.sc), g: mine.g, n: mine.n, pos: (rows.find(r => r.pid === pid) || {}).pos } : null };
  });
  const recent = Object.entries(db.results).sort((a, b) => b[1].end - a[1].end).slice(0, 9).map(([tid, r]) => {
    const info = tourInfo(tid); return { id: tid, type: info.type, name: info.name, course: info.settings.course, end: r.end, field: r.field, rows: r.rows.slice(0, 25).map(({ pid: id2, ...x }) => ({ ...x, me: id2 === pid })) };
  });
  const myRank = byPts.find(r => r.pid === pid), myH = byHcp.find(r => r.pid === pid);
  return {
    now, states: STATES, tours, upcoming: nextIds(now).map(tourInfo), recent,
    rankings: { sort: q.sort === 'hcp' ? 'hcp' : 'pts', state, total: filtered.length, players: Object.keys(db.players).length, list: filtered.slice(0, 100).map(strip) },
    me: me ? { rank: myRank ? myRank.rank : null, pts: myRank ? myRank.pts : 0, hrank: myH ? myH.hrank : null, stateRank: myRank && me.state ? reRankState(byPts, me.state, pid) : null, ledger: me.ledger || {} } : null,
  };
}
function reRankState(byPts, state, pid) {
  const list = byPts.filter(r => r.state === state), me = list.find(r => r.pid === pid);
  return me ? 1 + list.filter(r => r.pts > me.pts || (r.pts === me.pts && r.wins > me.wins)).length : null;
}
function sync(m, now) {
  const a = auth(m); if (a.err) return a;
  const { pid, p } = a;
  p.name = cleanName(m.name); p.state = STATES.includes(m.state) ? m.state : '';
  p.hcp = cleanHcp(m.hcp); p.nr = Math.max(0, Math.min(10, Math.floor(+m.nr || 0)));
  // Restore results the browser remembers but the server has lost (for example after a restart).
  if (m.entries && typeof m.entries === 'object') for (const [tid, e] of Object.entries(m.entries).slice(0, 10)) {
    const info = tourInfo(tid); if (!info || now >= info.end + LATE_SUBMIT || !e || !Array.isArray(e.sc)) continue;
    const E = db.entries[tid] = db.entries[tid] || {};
    if (!E[pid] || !Array.isArray(E[pid].sc)) { const ok = scoreOk(e.sc, info.holes); if (ok) E[pid] = { sc: ok, g: sum(ok), hcp: cleanHcp(e.hcp), n: netOf(sum(ok), cleanHcp(e.hcp), info.holes), at: +e.at || now }; }
  }
  if (m.ledger && typeof m.ledger === 'object') for (const [tid, L] of Object.entries(m.ledger).slice(0, 60)) {
    const info = tourInfo(tid); p.ledger = p.ledger || {};
    // Only restore results the server no longer knows about (for example after a restart wiped its disk).
    if (!info || p.ledger[tid] || db.results[tid] || db.entries[tid] || now < info.end + LATE_SUBMIT || now - info.end > POINTS_WINDOW || !L) continue;
    const field = Math.max(1, Math.min(200, Math.floor(+L.field || 1))), pos = Math.max(1, Math.min(field, Math.floor(+L.pos || field)));
    p.ledger[tid] = { pos, field, pts: pointsFor(info.type, pos, field), coins: coinsFor(info.type, pos, field), g: Math.floor(+L.g) || 0, end: info.end };
  }
  save();
  return { ok: true, tag: tagOf(pid) };
}
const sum = a => a.reduce((x, y) => x + y, 0);
function scoreOk(sc, holes) {
  if (!Array.isArray(sc) || sc.length !== holes) return null;
  const v = sc.map(Number); return v.every(x => Number.isInteger(x) && x >= 1 && x <= 10) ? v : null;
}
function tStart(m, now) {
  const a = auth(m); if (a.err) return a;
  const info = tourInfo(m.tid);
  if (!info || now < info.start || now >= info.end) return { err: 'That tournament is not open right now.' };
  const E = db.entries[info.id] = db.entries[info.id] || {};
  if (E[a.pid]) return { err: Array.isArray(E[a.pid].sc) ? 'You already played this tournament.' : 'You already started this tournament. Each golfer gets one round.' };
  E[a.pid] = { st: now }; save();
  return { ok: true, tour: info };
}
function tSubmit(m, now) {
  const a = auth(m); if (a.err) return a;
  const info = tourInfo(m.tid);
  if (!info || now < info.start || now >= info.end + LATE_SUBMIT) return { err: 'That tournament has closed.' };
  const E = db.entries[info.id] = db.entries[info.id] || {};
  const e = E[a.pid];
  if (e && Array.isArray(e.sc)) return { err: 'You already played this tournament.' };
  if (!e && now >= info.end) return { err: 'That tournament has closed.' };
  const sc = scoreOk(m.sc, info.holes); if (!sc) return { err: 'That scorecard is not valid.' };
  const hcp = cleanHcp(m.hcp), g = sum(sc);
  E[a.pid] = { st: e ? e.st : now, sc, g, hcp, n: netOf(g, hcp, info.holes), at: now }; save();
  const rows = standings(info.id);
  return { ok: true, pos: rows.find(r => r.pid === a.pid).pos, field: rows.length };
}

/* ---------- HTTP ---------- */
const hits = new Map();
setInterval(() => hits.clear(), 60000);
function handleApi(req, res) {
  const url = new URL(req.url, 'http://x');
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
  const reply = (code, o) => { res.writeHead(code, { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const n = (hits.get(ip) || 0) + 1; hits.set(ip, n);
  if (n > 150) return reply(429, { err: 'Too many requests. Try again in a minute.' });
  const now = Date.now(), route = url.pathname.replace(/^\/api\//, '');
  if (req.method === 'GET' && route === 'league') return reply(200, league(Object.fromEntries(url.searchParams), now));
  if (req.method !== 'POST') return reply(404, { err: 'Not found' });
  let body = '';
  req.on('data', d => { body += d; if (body.length > 20000) req.destroy(); });
  req.on('end', () => {
    let m; try { m = JSON.parse(body); } catch (e) { return reply(400, { err: 'Bad request' }); }
    if (!m || typeof m !== 'object') return reply(400, { err: 'Bad request' });
    finalize(now);
    const fn = { sync, tstart: tStart, tsubmit: tSubmit }[route];
    if (!fn) return reply(404, { err: 'Not found' });
    const out = fn(m, now);
    reply(out.err ? 400 : 200, out);
  });
}

module.exports = { handleApi, tourInfo, pointsFor, coinsFor, windowFor, _db: () => db };

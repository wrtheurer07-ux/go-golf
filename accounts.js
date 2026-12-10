// Fairway Legends accounts, cloud saves and the Coin Store (Stripe). No npm dependencies.
//
// Storage
//   UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN set -> a free Upstash Redis database (survives restarts)
//   otherwise -> DATA_DIR/accounts.json (fine on your own computer or on a host with a persistent disk)
//
// Payments (all optional; the store stays hidden until STRIPE_SECRET_KEY is set)
//   STRIPE_SECRET_KEY      sk_test_... while testing, sk_live_... for real money
//   STRIPE_WEBHOOK_SECRET  whsec_... from the Stripe webhook you point at /api/stripe/webhook
//   PUBLIC_URL             e.g. https://fairway-legends.onrender.com (where Stripe sends buyers back)
//
// Coins are only ever granted after Stripe says the payment went through. Each Stripe
// Checkout Session can be credited once, even if the webhook and the browser both report it.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const FILE = path.join(DATA_DIR, 'accounts.json');
const UP_URL = (process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/$/, '');
const UP_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || '';
const USE_UP = !!(UP_URL && UP_TOKEN);
// Forgive stray spaces or quote marks pasted around a value.
const envVal = k => String(process.env[k] || '').trim().replace(/^["']|["']$/g, '').trim();
const SK = envVal('STRIPE_SECRET_KEY');
const WHSEC = envVal('STRIPE_WEBHOOK_SECRET');
// Render's free disk is wiped on every deploy and restart, so only call storage "persistent"
// when it really is: Upstash, an explicit DATA_DIR (a mounted disk), or not running on Render.
const PERSISTENT = USE_UP || !!process.env.DATA_DIR || !process.env.RENDER;
const STORE_ON = !!SK && PERSISTENT;
if (SK && !PERSISTENT) console.warn('[store] STRIPE_SECRET_KEY is set but storage is temporary. The Coin Store stays OFF until you add Upstash or a persistent disk (see README).');

// What can be bought. The server is the only place prices and rewards live.
const SET_ITEMS = {
  Cyber: ['acc:hat:Cyber Helmet', 'acc:glasses:Cyber Visor', 'acc:aura:Neon Grid', 'acc:pet:Cyber Cat', 'acc:trail:Glitch', 'acc:club:Plasma', 'acc:design:Circuit', 'acc:holeout:Glitch Out', 'acc:title:Netrunner'],
  Samurai: ['acc:hat:Kabuto', 'acc:aura:Sakura Storm', 'acc:pet:Kitsune', 'acc:trail:Sakura', 'acc:club:Katana', 'acc:design:Yin Yang', 'acc:holeout:Dojo', 'acc:title:Ronin'],
  Space: ['acc:hat:Space Helmet', 'acc:aura:Orbit', 'acc:pet:Alien Buddy', 'acc:trail:Rocket Fuel', 'acc:club:Meteorite', 'acc:design:Saturn', 'acc:holeout:Launch', 'acc:title:Space Cadet'],
  Inferno: ['acc:hat:Flame Crown', 'acc:aura:Hellfire', 'acc:pet:Lava Pup', 'acc:trail:Ember', 'acc:club:Obsidian', 'acc:design:Magma', 'acc:holeout:Eruption', 'acc:title:Inferno'],
  Arcade: ['acc:hat:Gamer Headset', 'acc:aura:Power-Up', 'acc:pet:Pixel Pup', 'acc:trail:8-Bit', 'acc:club:Arcade', 'acc:design:Pixel Heart', 'acc:holeout:High Score', 'acc:title:Player One'],
  Candy: ['acc:hat:Cupcake Hat', 'acc:aura:Sugar Rush', 'acc:pet:Gummy Bear', 'acc:trail:Sprinkles', 'acc:club:Candy Swirl', 'acc:design:Gumball', 'acc:holeout:Sweet Treats', 'acc:title:Sweet Tooth'],
  Royal: ['acc:hat:Emperor Crown', 'acc:aura:Regal', 'acc:pet:Royal Lion', 'acc:trail:Gold Dust', 'acc:club:Royal Scepter', 'acc:design:Royal Seal', 'acc:holeout:Coronation', 'acc:title:Your Majesty'],
};
const PACKS = [
  { id: 'founder', name: "Founder's Pack", icon: '👑', cents: 499, coins: 12500, once: true, items: ['acc:title:Founder', 'acc:aura:Founder', 'acc:club:Founder'], desc: '12,500 coins plus the Founder title, gold aura and black-and-gold clubs. Only once per account.' },
  { id: 'set:cyber', name: 'Cyber Set', icon: '🤖', theme: 'Cyber', cents: 499, coins: 0, once: true, items: SET_ITEMS.Cyber, desc: 'Cyber Helmet, Cyber Visor, Plasma clubs, Circuit ball, Glitch trail, Glitch Out hole-out, Netrunner title, plus the Mythic Neon Grid aura and Cyber Cat pet.' },
  { id: 'set:samurai', name: 'Samurai Set', icon: '⛩️', theme: 'Samurai', cents: 499, coins: 0, once: true, items: SET_ITEMS.Samurai, desc: 'Kabuto helmet, Katana clubs, Yin Yang ball, Sakura trail, Dojo hole-out, Ronin title, plus the Mythic Sakura Storm aura and Kitsune pet.' },
  { id: 'set:space', name: 'Space Set', icon: '🚀', theme: 'Space', cents: 499, coins: 0, once: true, items: SET_ITEMS.Space, desc: 'Space Helmet, Meteorite clubs, Saturn ball, Rocket Fuel trail, Launch hole-out, Space Cadet title, plus the Mythic Orbit aura and Alien Buddy pet.' },
  { id: 'set:royal', name: 'Royal Set', icon: '👑', theme: 'Royal', cents: 499, coins: 0, once: true, items: SET_ITEMS.Royal, desc: 'Emperor Crown, Royal Scepter clubs, Royal Seal ball, Gold Dust trail, Coronation hole-out, Your Majesty title, plus the Mythic Regal aura and Royal Lion pet.' },
  { id: 'set:inferno', name: 'Inferno Set', icon: '🔥', theme: 'Inferno', cents: 499, coins: 0, once: true, items: SET_ITEMS.Inferno, desc: 'Flame Crown, Obsidian clubs, Magma ball, Ember trail, Eruption hole-out, Inferno title, plus the Mythic Hellfire aura and Lava Pup pet.' },
  { id: 'set:arcade', name: 'Arcade Set', icon: '🕹️', theme: 'Arcade', cents: 499, coins: 0, once: true, items: SET_ITEMS.Arcade, desc: 'Gamer Headset, Arcade clubs, Pixel Heart ball, 8-Bit trail, High Score hole-out, Player One title, plus the Mythic Power-Up aura and Pixel Pup pet.' },
  { id: 'set:candy', name: 'Candy Set', icon: '🍭', theme: 'Candy', cents: 499, coins: 0, once: true, items: SET_ITEMS.Candy, desc: 'Cupcake Hat, Candy Swirl clubs, Gumball ball, Sprinkles trail, Sweet Treats hole-out, Sweet Tooth title, plus the Mythic Sugar Rush aura and Gummy Bear pet.' },
  { id: 'set:all7', name: 'All 7 Legendary Sets', icon: '🌟', theme: 'Royal', cents: 2499, coins: 0, once: true, items: [].concat(...Object.values(SET_ITEMS)), desc: 'Every piece of all seven sets: Cyber, Samurai, Space, Royal, Inferno, Arcade and Candy (57 items, 14 Mythics). Save almost 30%.' },
  { id: 'mythbox', name: 'Mythic Box', icon: '🌈', cents: 199, coins: 0, mythBox: true, desc: "Always gives a Mythic you don't own yet, picked at random from every Mythic that drops from boxes. No duplicates, ever." },
  { id: 'c5', name: 'Handful of Coins', icon: '🪙', cents: 99, coins: 2500 },
  { id: 'c16', name: 'Pouch of Coins', icon: '👛', cents: 299, coins: 8250, bonus: '+10% bonus' },
  { id: 'c30', name: 'Bag of Coins', icon: '💰', cents: 499, coins: 15000, bonus: '+20% bonus', best: 'Popular' },
  { id: 'c70', name: 'Chest of Coins', icon: '🧰', cents: 999, coins: 35000, bonus: '+40% bonus' },
  { id: 'c160', name: 'Vault of Coins', icon: '🏦', cents: 1999, coins: 80000, bonus: '+60% bonus', best: 'Best value' },
];
const packById = id => PACKS.find(p => p.id === id);

// Redeem codes. Only a SHA-256 fingerprint of each code is stored here, so reading this file
// (or the GitHub repo) doesn't reveal the code. Codes ignore case, spaces and dashes.
// owner: 'one' locks a code to the first account that redeems it.
const CODES = [
  { h: '640c17d9696ec68ce6c5dd224daa43f59d9121478c5e324d9b3cb8263bd5813e', id: 'everything', name: 'Everything Code', coins: 1000000, all: true, owner: 'one' },
  // owner 'each': every account can redeem it once.
  { h: '31a16e131d088bf1a1c4ef1867a773794ff42e5b59ac6e1fc65264bfd84befa6', id: 'gift50k', name: 'Gift Code', coins: 50000, owner: 'each' },
];
const normCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

/* ---------- key-value storage ---------- */
let mem = null, saveT = null;
function fileDb() {
  if (mem) return mem;
  try { mem = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { mem = {}; }
  return mem;
}
function fileSave() {
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(FILE + '.tmp', JSON.stringify(mem)); fs.renameSync(FILE + '.tmp', FILE); }
    catch (e) { console.error('[accounts] save failed', e.message); }
  }, 300);
}
async function up(cmd) {
  const r = await fetch(UP_URL, { method: 'POST', headers: { Authorization: 'Bearer ' + UP_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (j.error) throw new Error('storage: ' + j.error);
  return j.result;
}
const K = k => 'fl:' + k;
const kv = {
  async get(k) { if (USE_UP) { const v = await up(['GET', K(k)]); return v == null ? null : JSON.parse(v); } const v = fileDb()[k]; return v === undefined ? null : JSON.parse(JSON.stringify(v)); },
  async set(k, v) { if (USE_UP) return up(['SET', K(k), JSON.stringify(v)]); fileDb()[k] = v; fileSave(); },
  async del(k) { if (USE_UP) return up(['DEL', K(k)]); delete fileDb()[k]; fileSave(); },
  // Set only if missing. Returns true if this call created it (used for unique names and one-time credits).
  async setnx(k, v) { if (USE_UP) return (await up(['SET', K(k), JSON.stringify(v), 'NX'])) === 'OK'; const d = fileDb(); if (k in d) return false; d[k] = v; fileSave(); return true; },
  async push(k, v) { if (USE_UP) return up(['RPUSH', K(k), JSON.stringify(v)]); const d = fileDb(); (d[k] = d[k] || []).push(v); fileSave(); },
  async list(k) { if (USE_UP) return (await up(['LRANGE', K(k), '0', '-1'])).map(x => JSON.parse(x)); return JSON.parse(JSON.stringify(fileDb()[k] || [])); },
};

/* ---------- accounts ---------- */
const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const scrypt = (pass, salt) => new Promise((ok, no) => crypto.scrypt(pass, salt, 32, { N: 16384, r: 8, p: 1 }, (e, k) => e ? no(e) : ok(k.toString('hex'))));
const USER_RE = /^[A-Za-z0-9_]{3,16}$/;
const BAD = /(fuck|shit|bitch|cunt|nigg|fag|dick|pussy|whore|slut|rape|nazi|hitler)/i;

async function newSession(acct) {
  const token = crypto.randomBytes(24).toString('hex');
  acct.sessions = [{ h: sha(token), at: Date.now() }, ...(acct.sessions || [])].slice(0, 10);
  await kv.set('acct:' + acct.id, acct);
  return token;
}
async function authed(m) {
  const user = String(m.user || '').toLowerCase(), token = String(m.token || '');
  if (!USER_RE.test(user) || !/^[a-f0-9]{48}$/.test(token)) return { err: 'Please sign in again.', code: 'auth' };
  const id = await kv.get('user:' + user); if (!id) return { err: 'Please sign in again.', code: 'auth' };
  const acct = await kv.get('acct:' + id); const h = sha(token);
  if (!acct || !(acct.sessions || []).some(s => s.h === h)) return { err: 'Please sign in again.', code: 'auth' };
  return { acct };
}
async function register(m) {
  const name = String(m.user || '').trim(), pass = String(m.pass || '');
  if (!USER_RE.test(name)) return { err: 'Usernames are 3 to 16 letters, numbers or _.' };
  if (BAD.test(name)) return { err: 'Please pick a different username.' };
  if (pass.length < 6 || pass.length > 72) return { err: 'Passwords need at least 6 characters.' };
  const id = crypto.randomBytes(8).toString('hex');
  if (!(await kv.setnx('user:' + name.toLowerCase(), id))) return { err: 'That username is taken.' };
  const salt = crypto.randomBytes(16).toString('hex');
  const acct = { id, user: name, salt, hash: await scrypt(pass, salt), created: Date.now(), sessions: [], fails: [] };
  const token = await newSession(acct);
  return { ok: true, user: name, token };
}
async function login(m) {
  const name = String(m.user || '').trim(), pass = String(m.pass || '');
  const fail = { err: 'Wrong username or password.' };
  if (!USER_RE.test(name)) return fail;
  const id = await kv.get('user:' + name.toLowerCase()); if (!id) return fail;
  const acct = await kv.get('acct:' + id); if (!acct) return fail;
  const now = Date.now(); acct.fails = (acct.fails || []).filter(t => now - t < 15 * 60000);
  if (acct.fails.length >= 8) return { err: 'Too many tries. Wait 15 minutes and try again.' };
  const h = await scrypt(pass, acct.salt);
  if (!crypto.timingSafeEqual(Buffer.from(h, 'hex'), Buffer.from(acct.hash, 'hex'))) { acct.fails.push(now); await kv.set('acct:' + id, acct); return fail; }
  acct.fails = [];
  const token = await newSession(acct);
  const save = await kv.get('save:' + id);
  return { ok: true, user: acct.user, token, profile: save ? save.profile : null, at: save ? save.at : 0, grants: await kv.list('grants:' + id) };
}
async function logout(m) { const a = await authed(m); if (a.err) return { ok: true }; const h = sha(m.token); a.acct.sessions = a.acct.sessions.filter(s => s.h !== h); await kv.set('acct:' + a.acct.id, a.acct); return { ok: true }; }
async function password(m) {
  const a = await authed(m); if (a.err) return a; const acct = a.acct, np = String(m.newPass || '');
  if (!crypto.timingSafeEqual(Buffer.from(await scrypt(String(m.pass || ''), acct.salt), 'hex'), Buffer.from(acct.hash, 'hex'))) return { err: 'Your current password is wrong.' };
  if (np.length < 6 || np.length > 72) return { err: 'Passwords need at least 6 characters.' };
  acct.salt = crypto.randomBytes(16).toString('hex'); acct.hash = await scrypt(np, acct.salt); acct.sessions = [];
  return { ok: true, token: await newSession(acct) };
}
async function save(m) {
  const a = await authed(m); if (a.err) return a;
  if (!m.profile || typeof m.profile !== 'object') return { err: 'Nothing to save.' };
  const at = Date.now(); await kv.set('save:' + a.acct.id, { profile: m.profile, at });
  return { ok: true, at };
}
async function load(m) {
  const a = await authed(m); if (a.err) return a;
  const s = await kv.get('save:' + a.acct.id);
  return { ok: true, profile: s ? s.profile : null, at: s ? s.at : 0, grants: await kv.list('grants:' + a.acct.id) };
}

/* ---------- store ---------- */
async function stripe(method, p, params) {
  const qs = params ? new URLSearchParams(params).toString() : '';
  const r = await fetch((process.env.STRIPE_API_BASE || 'https://api.stripe.com/v1/') + p + (method === 'GET' && qs ? '?' + qs : ''), {
    method, headers: { Authorization: 'Bearer ' + SK, 'Content-Type': 'application/x-www-form-urlencoded' }, body: method === 'GET' ? undefined : qs,
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error.message || 'Stripe error');
  return j;
}
// Startup log (Render logs only): whether each setting is present. Never prints values.
console.log('[store]', JSON.stringify({ stripeKey: SK ? (SK.startsWith('sk_live_') ? 'live' : SK.startsWith('sk_test_') ? 'test' : 'unrecognized') : 'missing', webhookSecret: WHSEC ? 'set' : 'missing', storage: USE_UP ? 'upstash' : PERSISTENT ? 'file' : 'temporary' }));
function config() {
  return { ok: true, enabled: STORE_ON, accounts: PERSISTENT, test: SK.startsWith('sk_test'),
    packs: PACKS.map(({ id, name, icon, cents, coins, bonus, best, once, items, desc, theme, mythBox }) => ({ id, name, icon, cents, coins, bonus, best, once, items, desc, theme, mythBox })) };
}
// Credit a paid Checkout Session exactly once.
async function credit(sess) {
  const acctId = sess.metadata && sess.metadata.acct, pack = packById(sess.metadata && sess.metadata.pack);
  if (!acctId || !pack || sess.payment_status !== 'paid') return false;
  if (!(await kv.setnx('paid:' + sess.id, { acct: acctId, at: Date.now() }))) return false;
  await kv.push('grants:' + acctId, { id: sess.id, pack: pack.id, name: pack.name, coins: pack.coins, items: pack.items || [], mythBox: !!pack.mythBox, at: Date.now() });
  console.log('[store] credited', pack.id, 'to', acctId);
  return true;
}
async function checkout(m, origin) {
  if (!STORE_ON) return { err: 'The Coin Store is not open on this server.' };
  const a = await authed(m); if (a.err) return a;
  const pack = packById(String(m.pack || '')); if (!pack) return { err: 'Unknown item.' };
  if (!m.ok18) return { err: 'Please confirm you are 18+ or have a parent\'s permission.' };
  if (pack.once && (await kv.list('grants:' + a.acct.id)).some(g => g.pack === pack.id)) return { err: 'You already own the ' + pack.name + '.' };
  const base = (process.env.PUBLIC_URL || origin).replace(/\/$/, '');
  const s = await stripe('POST', 'checkout/sessions', {
    mode: 'payment',
    success_url: base + '/?purchase=done&sid={CHECKOUT_SESSION_ID}',
    cancel_url: base + '/?purchase=cancel',
    client_reference_id: a.acct.id,
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'usd',
    'line_items[0][price_data][unit_amount]': String(pack.cents),
    'line_items[0][price_data][product_data][name]': 'Fairway Legends: ' + pack.name,
    'line_items[0][price_data][product_data][description]': pack.desc || pack.coins.toLocaleString('en-US') + ' coins for Fairway Legends (in-game only)',
    'metadata[acct]': a.acct.id, 'metadata[pack]': pack.id, 'metadata[user]': a.acct.user,
    'payment_intent_data[metadata][acct]': a.acct.id, 'payment_intent_data[metadata][pack]': pack.id,
  });
  return { ok: true, url: s.url };
}
// Called by the browser when Stripe sends the buyer back, in case the webhook is slow or not set up.
async function verify(m) {
  if (!SK) return { err: 'The Coin Store is not open on this server.' };
  const a = await authed(m); if (a.err) return a;
  const sid = String(m.sid || '');
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(sid)) return { err: 'Bad purchase id.' };
  const s = await stripe('GET', 'checkout/sessions/' + sid);
  if (!s.metadata || s.metadata.acct !== a.acct.id) return { err: 'That purchase belongs to a different account.' };
  if (s.payment_status !== 'paid') return { ok: true, pending: true, grants: await kv.list('grants:' + a.acct.id) };
  await credit(s);
  return { ok: true, grants: await kv.list('grants:' + a.acct.id) };
}
async function redeem(m) {
  const a = await authed(m); if (a.err) return a; const acct = a.acct, now = Date.now();
  acct.rfails = (acct.rfails || []).filter(t => now - t < 10 * 60000);
  if (acct.rfails.length >= 10) return { err: 'Too many tries. Wait 10 minutes and try again.' };
  const norm = normCode(m.code), code = norm.length >= 6 && norm.length <= 40 ? CODES.find(c => c.h === sha(norm)) : null;
  if (!code) { acct.rfails.push(now); await kv.set('acct:' + acct.id, acct); return { err: "That code isn't valid." }; }
  if (code.owner === 'one') {
    const first = await kv.setnx('code:' + code.id, acct.id);
    if (!first && (await kv.get('code:' + code.id)) !== acct.id) return { err: 'That code has already been used by another account.' };
  }
  const list = await kv.list('grants:' + acct.id), again = list.some(g => g.code === code.id);
  if (again && code.owner === 'each') return { err: "You've already redeemed this code on this account." };
  // Redeeming again on the same account re-unlocks anything added to the game since, without more coins.
  await kv.push('grants:' + acct.id, { id: 'code:' + code.id + ':' + now, code: code.id, name: code.name, coins: again ? 0 : code.coins, items: code.items || [], all: !!code.all, at: now });
  console.log('[store] code', code.id, 'redeemed by', acct.id);
  return { ok: true, again, grants: await kv.list('grants:' + acct.id) };
}
async function grants(m) { const a = await authed(m); if (a.err) return a; return { ok: true, grants: await kv.list('grants:' + a.acct.id) }; }

// Stripe webhook: check the signature, then credit completed payments.
async function webhook(raw, sigHeader) {
  if (!WHSEC) return { code: 400, out: { err: 'Webhook secret not set' } };
  const parts = String(sigHeader || '').split(','), t = (parts.find(x => x.startsWith('t=')) || '').slice(2);
  const sigs = parts.filter(x => x.startsWith('v1=')).map(x => x.slice(3));
  const want = crypto.createHmac('sha256', WHSEC).update(t + '.' + raw).digest('hex');
  const ok = sigs.some(s => s.length === want.length && crypto.timingSafeEqual(Buffer.from(s), Buffer.from(want)));
  if (!ok || Math.abs(Date.now() / 1000 - Number(t)) > 600) return { code: 400, out: { err: 'Bad signature' } };
  let ev; try { ev = JSON.parse(raw); } catch (e) { return { code: 400, out: { err: 'Bad body' } }; }
  if (ev.type === 'checkout.session.completed' || ev.type === 'checkout.session.async_payment_succeeded') await credit(ev.data.object);
  return { code: 200, out: { received: true } };
}

/* ---------- HTTP ---------- */
const hits = new Map();
setInterval(() => hits.clear(), 60000);
const ROUTES = { 'acct/register': register, 'acct/login': login, 'acct/logout': logout, 'acct/password': password, 'acct/save': save, 'acct/load': load,
  'shop/checkout': checkout, 'shop/verify': verify, 'shop/grants': grants, 'shop/redeem': redeem };
function isAcctRoute(p) { return /^\/api\/(acct|shop|stripe)\//.test(p); }
function handle(req, res) {
  const url = new URL(req.url, 'http://x'), route = url.pathname.replace(/^\/api\//, '');
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
  const reply = (code, o) => { res.writeHead(code, { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  if (route !== 'stripe/webhook') { const n = (hits.get(ip) || 0) + 1; hits.set(ip, n); if (n > 60) return reply(429, { err: 'Too many requests. Try again in a minute.' }); }
  if (req.method === 'GET' && route === 'shop/config') return reply(200, config());
  if (req.method !== 'POST') return reply(404, { err: 'Not found' });
  const chunks = []; let size = 0;
  req.on('data', d => { size += d.length; if (size > 400000) { req.destroy(); return; } chunks.push(d); });
  req.on('end', async () => {
    const raw = Buffer.concat(chunks).toString('utf8');
    try {
      if (route === 'stripe/webhook') { const r = await webhook(raw, req.headers['stripe-signature']); return reply(r.code, r.out); }
      const fn = ROUTES[route]; if (!fn) return reply(404, { err: 'Not found' });
      if (!PERSISTENT) return reply(503, { err: 'Accounts are turned off because this server has no permanent storage yet.' });
      let m; try { m = JSON.parse(raw); } catch (e) { return reply(400, { err: 'Bad request' }); }
      if (!m || typeof m !== 'object') return reply(400, { err: 'Bad request' });
      const proto = String(req.headers['x-forwarded-proto'] || (req.socket.encrypted ? 'https' : 'http')).split(',')[0];
      const out = await fn(m, proto + '://' + req.headers.host);
      reply(out.err ? (out.code === 'auth' ? 401 : 400) : 200, out);
    } catch (e) { console.error('[accounts]', route, e.message); reply(500, { err: 'Something went wrong. Please try again.' }); }
  });
}

module.exports = { handle, isAcctRoute, PACKS, _credit: credit, _kv: kv };

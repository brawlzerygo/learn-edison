// Posts game release notes to the Learn Retro Discord (Zack, 2026-12-03).
// A new version goes to #announcements and pings the Game Updates role; a hotfix (new lines added to the
// current version) goes to #hotfixes with no ping. Reads the LIVE notes (play-site/js/notes.js), so nothing
// unreleased is ever posted. Each line carries its picture from play-site/shots/ when it has one.
// It remembers what it already posted in marketing/discord/updates-posted.json and only posts what's new.
//
//   node build/discord-update.mjs --dry    show what would be posted, post nothing
//   node build/discord-update.mjs          post it (duel-simulator runs this after every live release)
//   node build/discord-update.mjs --seed   mark everything live now as posted, post nothing
//
// Webhook addresses live in .env only: DISCORD_ANNOUNCEMENTS_WEBHOOK, DISCORD_HOTFIXES_WEBHOOK.
// DISCORD_TEST_WEBHOOK, if set, receives every post instead (for testing in a private channel).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'play-site');
const STATE = process.env.DISCORD_STATE || path.join(ROOT, 'marketing/discord/updates-posted.json');
const ROLE = '1578127171334176949'; // Game Updates
const NAME = 'Learn Retro Updates';
const args = new Set(process.argv.slice(2));
const DRY = args.has('--dry'), SEED = args.has('--seed');

function env() {
  const out = {};
  const f = path.join(ROOT, '.env');
  if (fs.existsSync(f)) for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
  return { ...out, ...process.env };
}

const verLabel = v => 'v' + (v / 100).toFixed(2);
const text = it => typeof it === 'string' ? it : it.t;
function shotFile(it) {
  if (typeof it === 'string' || !it.shot) return null;
  const order = it.has === 'phone' ? ['phone'] : it.has === 'web' ? ['web'] : ['web', 'phone'];
  for (const k of order) {
    const f = path.join(SITE, 'shots', `${it.shot}-${k}.webp`);
    if (fs.existsSync(f)) return f;
  }
  return null;
}

// Split bullet lines into messages under Discord's 2000-character limit.
function chunks(head, lines) {
  const out = []; let cur = head;
  for (const l of lines) {
    if ((cur + '\n' + l).length > 1900) { out.push(cur); cur = l; } else cur += '\n' + l;
  }
  out.push(cur);
  return out;
}

function announcement(n) {
  const head = `<@&${ROLE}> **Learn Retro ${verLabel(n.v)} is live!**\nPlay free at <https://play.learnretro.com>`;
  const lines = [];
  if (n.pop?.length) lines.push('', '**Highlights**', ...n.pop.map(p => `- ${p}`));
  lines.push('', '**Everything new**', ...n.items.map(it => `- ${text(it)}`));
  return { kind: 'announcement', v: n.v, parts: chunks(head, lines), files: n.items.map(shotFile).filter(Boolean), ping: true };
}

function hotfix(n, items) {
  const head = `**${verLabel(n.v)} update**\nNew in the game at <https://play.learnretro.com>:`;
  return { kind: 'hotfix', v: n.v, parts: chunks(head, items.map(it => `- ${text(it)}`)), files: items.map(shotFile).filter(Boolean), ping: false };
}

async function send(url, content, files, ping) {
  const payload = {
    content, username: NAME, // the picture is each webhook's own (our logo)
    allowed_mentions: ping ? { roles: [ROLE] } : { parse: [] },
  };
  const fd = new FormData();
  fd.append('payload_json', JSON.stringify(payload));
  files.forEach((f, i) => fd.append(`files[${i}]`, new Blob([fs.readFileSync(f)], { type: 'image/webp' }), path.basename(f)));
  for (let tries = 0; tries < 3; tries++) {
    const r = await fetch(url + (url.includes('?') ? '&' : '?') + 'wait=true', { method: 'POST', body: fd });
    if (r.status === 429) { const j = await r.json().catch(() => ({})); await new Promise(s => setTimeout(s, ((j.retry_after || 2) + 0.5) * 1000)); continue; }
    if (!r.ok) throw new Error(`Discord said ${r.status}: ${(await r.text()).slice(0, 300)}`);
    return r.json();
  }
  throw new Error('Discord kept rate-limiting the post');
}

const { NOTES } = await import(pathToFileURL(path.join(SITE, 'js/notes.js')).href);
const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : { versions: {} };
const posted = state.versions;

if (SEED) {
  for (const n of NOTES) posted[n.v] = n.items.map(text);
  fs.mkdirSync(path.dirname(STATE), { recursive: true });
  fs.writeFileSync(STATE, JSON.stringify(state, null, 2) + '\n');
  console.log(`Marked ${NOTES.length} versions as posted (newest ${verLabel(NOTES[0].v)}). Nothing was sent.`);
  process.exit(0);
}

// Only versions at or above the newest one already posted; older history is never announced.
const top = Math.max(0, ...Object.keys(posted).map(Number));
const posts = [];
for (const n of [...NOTES].reverse()) {
  if (n.v < top) continue;
  if (!posted[n.v]) posts.push(announcement(n));
  else {
    const seen = new Set(posted[n.v]);
    const fresh = n.items.filter(it => !seen.has(text(it)));
    if (fresh.length) posts.push(hotfix(n, fresh));
  }
}

if (!posts.length) { console.log('Nothing new to post.'); process.exit(0); }

const E = env();
for (const p of posts) {
  const url = E.DISCORD_TEST_WEBHOOK || (p.kind === 'announcement' ? E.DISCORD_ANNOUNCEMENTS_WEBHOOK : E.DISCORD_HOTFIXES_WEBHOOK);
  const where = E.DISCORD_TEST_WEBHOOK ? 'the test channel' : p.kind === 'announcement' ? '#announcements' : '#hotfixes';
  console.log(`\n=== ${p.kind} for ${verLabel(p.v)} -> ${where}${p.ping ? ' (pings Game Updates)' : ''} ===`);
  p.parts.forEach(t => console.log(t + '\n---'));
  console.log(`pictures (${p.files.length}): ${p.files.map(f => path.relative(SITE, f)).join(', ') || 'none'}`);
  if (DRY) continue;
  if (!url) throw new Error(`No webhook in .env for ${where}`);
  // Text first (the ping rides the first message), then pictures in groups of 10.
  let first;
  for (let i = 0; i < p.parts.length; i++) {
    const r = await send(url, p.parts[i], [], p.ping && i === 0);
    if (i === 0) first = r;
  }
  for (let i = 0; i < p.files.length; i += 10) await send(url, '', p.files.slice(i, i + 10), false);
  console.log(`posted; pinged roles: ${JSON.stringify(first?.mention_roles || [])}`);
  if (!E.DISCORD_TEST_WEBHOOK) {
    const n = NOTES.find(x => x.v === p.v);
    posted[p.v] = n.items.map(text);
    fs.mkdirSync(path.dirname(STATE), { recursive: true });
    fs.writeFileSync(STATE, JSON.stringify(state, null, 2) + '\n');
  }
}
if (DRY) console.log('\nDry run: nothing was sent.');

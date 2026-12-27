// Player progress and the economy. Everything is earned by playing; nothing costs real money.
import { SETS, CRUMBS, HEROES, GEAR, TALENTS, RARITY, CHESTS, QUESTS, FEATS, DAILY, stageDef, STAGES } from './data.js';
const KEY = 'last-braincell-v1';
export const fresh = () => ({ v: 1, stars: {}, crumbs: {}, crumb: '', tower: 0, fused: {}, speed: 1, coins: 200, gems: 60, shards: 0, stage: 0, hard: 0, hero: 'gnocco', team: [], heroes: { gnocco: 1 }, gear: [{ u: 1, id: 'g_fionda', r: 0, l: 1 }], eq: { weapon: 1 }, nu: 2, tal: {}, stats: {}, q: { day: '', p: {}, got: {} }, feats: {}, login: { day: '', n: 0 }, afk: Date.now(), pity: 0, heist: { day: '', n: 0 }, daily: '', free: '', seen: {}, set: { music: true, sfx: true, haptic: true, shake: true }, tut: 0 });
export let S = fresh();
let native = null;
export async function load() {
  let raw = null; try { raw = localStorage.getItem(KEY); } catch {}
  if (globalThis.Capacitor?.isNativePlatform?.()) { try { native = (await import('@capacitor/preferences')).Preferences; raw = (await native.get({ key: KEY })).value || raw; } catch {} }
  if (raw) try { const f = fresh(), o = JSON.parse(raw); S = { ...f, ...o, set: { ...f.set, ...o.set } }; } catch {}
  rollDay(); return S;
}
export function setState(o) { S = o; }
export function save() { const j = JSON.stringify(S); try { localStorage.setItem(KEY, j); } catch {} native?.set({ key: KEY, value: j }).catch(() => {}); }
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export const daySeed = () => { const d = new Date(); return d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate(); };
export function rollDay() { if (S.q.day !== today()) S.q = { day: today(), p: {}, got: {} }; if (S.heist.day !== today()) S.heist = { day: today(), n: 0 }; }
export function stat(k, n = 1) { rollDay(); S.stats[k] = (S.stats[k] || 0) + n; S.q.p[k] = (S.q.p[k] || 0) + n; }

export const gearStat = g => { const d = GEAR[g.id]; return Math.round((d.atk || d.hp) * (1 + g.r * .75) * (1 + (g.l - 1) * .14)); };
export const gearCost = g => Math.round(45 * Math.pow(1.13, g.l - 1) + g.l * 14);
export const gearCap = g => 10 + g.r * 10;
export const heroCost = l => ({ coins: Math.round(90 * Math.pow(1.17, l - 1) + l * 25), shards: l % 5 === 0 ? l : 0 });
export const talentCost = (k, l) => Math.round((55 * Math.pow(1.105, l) + l * 20) * (TALENTS[k].steep || 1) * (TALENTS[k].steep ? 2 ** l : 1));
export function power() {
  const mods = {}; let atk = 12, hp = 100; const add = o => { for (const k in o) mods[k] = (mods[k] || 0) + o[k]; }; let am = 1, hm = 1; const worn = {};
  for (const s in S.eq) { const g = S.gear.find(g => g.u === S.eq[s]); if (!g) continue; const d = GEAR[g.id]; worn[d.set] = (worn[d.set] || 0) + 1; if (d.atk) atk += gearStat(g); else hp += gearStat(g); if (g.r >= 3) add(d.perk); }
  for (const k in S.tal) { const e = TALENTS[k].eff, l = S.tal[k]; if (e.dmgMul) am += e.dmgMul * l; else if (e.hpMul) hm += e.hpMul * l; else for (const q in e) add({ [q]: e[q] * l }); }
  for (const k in worn) { if (worn[k] >= 2) add(SETS[k].b2); if (worn[k] >= 4) add(SETS[k].b4); }
  if (S.crumb && S.crumbs[S.crumb]) { const c = CRUMBS[S.crumb], l = S.crumbs[S.crumb]; for (const q in c.eff) add({ [q]: (c.eff[q] + c.by * (l - 1)) * (1 + (mods.crumb || 0)) }); } delete mods.crumb;
  const st = S.stars[S.hero] || 0; am *= 1 + st * .15; hm *= 1 + st * .1; if (st >= 3) add({ rate: .1 }); if (st >= 6) add({ multi: 1 });
  const hl = S.heroes[S.hero] || 1, others = Object.values(S.heroes).reduce((a, b) => a + b, 0) - hl; am *= 1 + (hl - 1) * .09 + others * .008; hm *= 1 + (hl - 1) * .07;
  atk *= am; hp *= hm; return { atk, hp, mods, pet: S.crumb, score: Math.round(atk * 8 + hp * 1.2) };
}
export const crumbCost = l => Math.round(120 * 1.2 ** (l - 1) + l * 30);
export const topStage = () => Math.min(STAGES, S.stage);
export function addGear(id, r) { const g = { u: S.nu++, id, r, l: 1 }; S.gear.push(g); return g; }
export function openChest(kind, rand = Math.random) {
  const c = CHESTS[kind], out = []; for (let i = 0; i < c.n; i++) { let t = rand(), r = 0; while (r < 4 && (t -= c.odds[r]) > 0) r++; if (c.floor && i === c.n - 1 && !out.some(g => g.r >= c.floor)) r = Math.max(r, c.floor); if (++S.pity >= 40 && r < 3) r = 3; if (r >= 3) S.pity = 0; const ids = Object.keys(GEAR); out.push(addGear(ids[Math.floor(rand() * ids.length)], r)); }
  S.shards += c.n * 2; return out;
}
/** Three identical pieces of the same rarity merge into the next rarity; the highest level carries over. */
export function mergeable(g) { return g.r < 4 && S.gear.filter(q => q.id === g.id && q.r === g.r).length >= 3; }
export function merge(g) {
  const same = S.gear.filter(q => q.id === g.id && q.r === g.r && q.u !== g.u).sort((a, b) => a.l - b.l).slice(0, 2); if (same.length < 2 || g.r >= 4) return false;
  const eaten = same.map(q => q.u); g.l = Math.max(g.l, ...same.map(q => q.l)); g.r++; for (const s in S.eq) if (eaten.includes(S.eq[s])) S.eq[s] = g.u; S.gear = S.gear.filter(q => !eaten.includes(q.u)); stat('merge'); return true;
}
export function sell(g) { S.gear = S.gear.filter(q => q.u !== g.u); const v = 25 * 3 ** g.r + g.l * 20; S.coins += v; return v; }
export const afkRate = () => 40 + S.stage * 14; // coins per hour, capped at 10 hours
export const afkCoins = () => Math.floor(Math.min(10, Math.max(0, Date.now() - S.afk) / 36e5) * afkRate());
/** Applies the result of a run and returns the reward summary. */
export function finish(sim, won) {
  const D = sim.def, R = { coins: Math.round(sim.coins), gems: sim.gems || 0, shards: 0, gear: [], first: false }; stat('kill', sim.kills); if (sim.bosses) stat('boss', sim.bosses); if (sim.snacksN) stat('snack', sim.snacksN);
  if (!D.mode) {
    if (won) { const first = D.hard ? D.id === S.hard : D.id === S.stage; R.coins += D.coins; stat('stage'); if (first) { R.first = true; R.gems += D.last ? 60 : D.idx % 5 === 4 ? 25 : 8; R.shards += D.last ? 15 : 2; if (D.hard) S.hard++; else S.stage++; } if (first || Math.random() < .35) R.gear.push(addGear(Object.keys(GEAR)[Math.floor(Math.random() * Object.keys(GEAR).length)], D.last ? 2 : Math.random() < .25 ? 1 : 0)); }
    else R.coins += Math.round(D.coins * .5 * Math.max(0, sim.wave) / D.waves.length);
  } else {
    stat('mode'); if (D.mode === 'doom') { R.coins += sim.wave * (15 + S.stage * 3); R.gems += Math.floor(sim.wave / 5) * 3; R.best = sim.wave + 1 > (S.stats.doomBest || 0); S.stats.doomBest = Math.max(S.stats.doomBest || 0, sim.wave + 1); }
    if (D.mode === 'heist') { S.heist.n++; R.coins = Math.round(R.coins * 1.5 + D.coins); } if (D.mode === 'rush') { R.coins += Math.round(D.coins * sim.bosses / D.waves.length); if (won && S.free !== 'r' + today()) { S.free = 'r' + today(); R.gems += 30; R.shards += 10; } }
    if (D.mode === 'tower' && won && D.floor === S.tower) { S.tower++; stat('tower'); R.first = true; R.coins += D.coins; R.gems += D.floor % 10 === 9 ? 40 : 6; R.shards += D.floor % 10 === 9 ? 12 : 3; if (D.floor % 5 === 4) R.gear.push(addGear(Object.keys(GEAR)[Math.floor(Math.random() * Object.keys(GEAR).length)], D.floor % 10 === 9 ? 2 : 1)); }
    if (D.mode === 'daily' && won && S.daily !== today()) { S.daily = today(); R.coins += D.coins; R.gems += 40; R.shards += 8; }
  }
  S.coins += R.coins; S.gems += R.gems; S.shards += R.shards; save(); return R;
}
export const claimLogin = () => { if (S.login.day === today()) return null; const [k, n] = DAILY[S.login.n % 7]; S.login = { day: today(), n: S.login.n + 1 }; S[k] += n; save(); return [k, n]; };
export const questReady = i => (S.q.p[QUESTS[i][0]] || 0) >= QUESTS[i][1] && !S.q.got[i];
export const claimQuest = i => { if (!questReady(i)) return 0; S.q.got[i] = 1; S.gems += 10; S.coins += 100 + S.stage * 10; save(); return 10; };
export const featTier = i => S.feats[i] || 0;
export const featReady = i => { const [k, t] = FEATS[i], n = featTier(i); return n < t.length && (S.stats[k] || 0) >= t[n]; };
export const claimFeat = i => { if (!featReady(i)) return 0; const g = 15 + featTier(i) * 15; S.feats[i] = featTier(i) + 1; S.gems += g; save(); return g; };
export { RARITY, HEROES };

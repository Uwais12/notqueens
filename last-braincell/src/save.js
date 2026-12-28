// Player progress and the economy. Everything is earned by playing; nothing costs real money.
import { masteryLevel, POP_TIERS, DUNGEONS, EVENTS, EVENT_GOAL, SEASON_XP, SEASON_TIERS, seasonReward, MODES, BOSSES, ENEMIES, SETS, CRUMBS, HEROES, GEAR, TALENTS, RARITY, CHESTS, QUESTS, FEATS, DAILY, stageDef, STAGES } from './data.js';
const KEY = 'last-braincell-v1';
export const fresh = () => ({ v: 1, best: {}, pop: {}, mast: {}, badges: {}, dun: { day: '', n: 0, tier: {} }, wk: { id: -1, best: 0, wins: 0, got: 0 }, sea: { id: '', xp: 0, got: 0 },  stars: {}, crumbs: {}, crumb: '', tower: 0, fused: {}, speed: 1, coins: 200, gems: 60, shards: 0, stage: 0, hard: 0, hero: 'gnocco', team: [], heroes: { gnocco: 1 }, gear: [{ u: 1, id: 'g_fionda', r: 0, l: 1 }], eq: { weapon: 1 }, nu: 2, tal: {}, stats: {}, q: { day: '', p: {}, got: {} }, feats: {}, login: { day: '', n: 0 }, afk: Date.now(), pity: 0, heist: { day: '', n: 0 }, daily: '', free: '', seen: {}, set: { music: true, sfx: true, haptic: true, shake: true }, tut: 0 });
export let S = fresh();
let native = null;
export async function load() {
  let raw = null; try { raw = localStorage.getItem(KEY); } catch {}
  if (globalThis.Capacitor?.isNativePlatform?.()) { try { native = (await import('@capacitor/preferences')).Preferences; raw = (await native.get({ key: KEY })).value || raw; } catch {} }
  if (raw) try { const f = fresh(), o = JSON.parse(raw); S = { ...f, ...o, set: { ...f.set, ...o.set } }; } catch {}
  for (const g of S.gear) S.best[g.id] = Math.max(S.best[g.id] || 0, g.r + 1); // older saves start their book here
  rollDay(); return S;
}
export function setState(o) { S = o; }
export function save() { const j = JSON.stringify(S); try { localStorage.setItem(KEY, j); } catch {} native?.set({ key: KEY, value: j }).catch(() => {}); }
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export const daySeed = () => { const d = new Date(); return d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate(); };
export const weekId = () => Math.floor((Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5) + 3) / 7), weekday = () => new Date().getDay(), monthId = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}`; };
export const event = () => EVENTS[weekId() % EVENTS.length];
export function rollDay() { if (S.dun.day !== today()) { S.dun.day = today(); S.dun.n = 0; } if (S.wk.id !== weekId()) S.wk = { id: weekId(), best: 0, wins: 0, got: 0 }; if (S.sea.id !== monthId()) S.sea = { id: monthId(), xp: 0, got: 0 }; if (S.q.day !== today()) S.q = { day: today(), p: {}, got: {} }; if (S.heist.day !== today()) S.heist = { day: today(), n: 0 }; }
export function stat(k, n = 1) { rollDay(); S.stats[k] = (S.stats[k] || 0) + n; S.q.p[k] = (S.q.p[k] || 0) + n; }

export const gearStat = g => { const d = GEAR[g.id]; return Math.round((d.atk || d.hp) * (1 + g.r * .75) * 1.3 ** Math.max(0, g.r - 4) * (1 + (g.l - 1) * .14)); };
export const gearCost = g => Math.round(45 * Math.pow(1.13, g.l - 1) + g.l * 14);
export const gearCap = g => 10 + g.r * 10;
export const heroCost = l => ({ coins: Math.round(90 * Math.pow(1.17, l - 1) + l * 25), shards: l % 5 === 0 ? l : 0 });
export const talentCost = (k, l) => Math.round((55 * Math.pow(1.105, l) + l * 20) * (TALENTS[k].steep || 1) * (TALENTS[k].steep ? 2 ** l : 1));
/** Collection book: everything you have ever found, met or raised adds a small permanent bonus. */
export function book() {
  const gear = Object.values(S.best).reduce((a, b) => a + b, 0), hero = Object.keys(S.heroes).length * 3 + Object.values(S.stars).reduce((a, b) => a + b, 0), foe = Object.values(S.pop).reduce((a, n) => a + POP_TIERS.filter(t => n >= t).length, 0), crumb = Object.values(S.crumbs).reduce((a, l) => a + 1 + Math.floor(l / 5), 0), badge = Object.keys(S.badges).length * 6;
  return { gear, hero, foe, crumb, badge, total: gear + hero + foe + crumb + badge };
}
export const BOOK_PCT = .005;
export const mastery = h => masteryLevel(S.mast[h] || 0);
export function power() {
  const mods = {}; let atk = 12, hp = 100; const add = o => { for (const k in o) mods[k] = (mods[k] || 0) + o[k]; }; let am = 1, hm = 1; const worn = {};
  for (const s in S.eq) { const g = S.gear.find(g => g.u === S.eq[s]); if (!g) continue; const d = GEAR[g.id]; worn[d.set] = (worn[d.set] || 0) + 1; if (d.atk) atk += gearStat(g); else hp += gearStat(g); if (g.r >= 3) add(d.perk); }
  for (const k in S.tal) { const e = TALENTS[k].eff, l = S.tal[k]; if (e.dmgMul) am += e.dmgMul * l; else if (e.hpMul) hm += e.hpMul * l; else for (const q in e) add({ [q]: e[q] * l }); }
  for (const k in worn) { if (worn[k] >= 2) add(SETS[k].b2); if (worn[k] >= 4) add(SETS[k].b4); }
  if (S.crumb && S.crumbs[S.crumb]) { const c = CRUMBS[S.crumb], l = S.crumbs[S.crumb]; for (const q in c.eff) add({ [q]: (c.eff[q] + c.by * (l - 1)) * (1 + (mods.crumb || 0)) }); } delete mods.crumb;
  const bk = 1 + book().total * BOOK_PCT, ma = 1 + Object.keys(S.mast).reduce((a, h) => a + mastery(h) * (h === S.hero ? .03 : .01), 0); am *= bk * ma; hm *= bk * ma; const ev = event(); if (ev.m) add(ev.m);
  const st = S.stars[S.hero] || 0; am *= 1 + st * .15; hm *= 1 + st * .1; if (st >= 3) add({ rate: .1 }); if (st >= 6) add({ multi: 1 });
  const hl = S.heroes[S.hero] || 1, others = Object.values(S.heroes).reduce((a, b) => a + b, 0) - hl; am *= 1 + (hl - 1) * .09 + others * .008; hm *= 1 + (hl - 1) * .07;
  atk *= am; hp *= hm; return { atk, hp, mods, pet: S.crumb, sk: ev.sk, score: Math.round(atk * 8 + hp * 1.2) };
}
export const crumbCost = l => Math.round(120 * 1.2 ** (l - 1) + l * 30);
export const topStage = () => Math.min(STAGES, S.stage);
export function addGear(id, r) { const g = { u: S.nu++, id, r, l: 1 }; S.gear.push(g); S.best[id] = Math.max(S.best[id] || 0, r + 1); return g; }
export const NEAR = { rarityMax: RARITY.length - 1 };
/** Fodder for a merge: identical pieces, or from Unhinged upwards any spare piece of the same slot and rarity. */
export const fodderNeed = g => g.r >= 6 ? 4 : g.r >= 4 ? 3 : 2; // top rarities ask for more
export const fodder = g => S.gear.filter(q => q.u !== g.u && q.r === g.r && (q.id === g.id || (g.r >= 2 && GEAR[q.id].slot === GEAR[g.id].slot))).sort((a, b) => (Object.values(S.eq).includes(a.u) - Object.values(S.eq).includes(b.u)) || (b.id === g.id) - (a.id === g.id) || a.l - b.l);
export function openChest(kind, rand = Math.random) {
  const c = CHESTS[kind], out = []; for (let i = 0; i < c.n; i++) { let t = rand(), r = 0; while (r < 4 && (t -= c.odds[r]) > 0) r++; if (c.floor && i === c.n - 1 && !out.some(g => g.r >= c.floor)) r = Math.max(r, c.floor); if (++S.pity >= 40 && r < 3) r = 3; if (r >= 3) S.pity = 0; const ids = Object.keys(GEAR); out.push(addGear(ids[Math.floor(rand() * ids.length)], r)); }
  S.shards += c.n * 2; return out;
}
/** Three identical pieces of the same rarity merge into the next rarity; the highest level carries over. */
export function mergeable(g) { return g.r < NEAR.rarityMax && fodder(g).length >= fodderNeed(g); }
export function merge(g) {
  const need = fodderNeed(g), same = fodder(g).slice(0, need); if (same.length < need || g.r >= NEAR.rarityMax) return false;
  const eaten = same.map(q => q.u); g.l = Math.max(g.l, ...same.map(q => q.l)); g.r++; S.best[g.id] = Math.max(S.best[g.id] || 0, g.r + 1); for (const s in S.eq) if (eaten.includes(S.eq[s])) S.eq[s] = g.u; S.gear = S.gear.filter(q => !eaten.includes(q.u)); stat('merge'); return true;
}
export function sell(g) { S.gear = S.gear.filter(q => q.u !== g.u); const v = 25 * 3 ** g.r + g.l * 20; S.coins += v; return v; }
export const afkRate = () => 40 + S.stage * 14; // coins per hour, capped at 10 hours
export const afkCoins = () => Math.floor(Math.min(10, Math.max(0, Date.now() - S.afk) / 36e5) * afkRate());
export const weekTier = d => d < 2000 ? 0 : Math.min(60, 1 + Math.floor(Math.log2(d / 2000)));
export function seasonXp(n) { rollDay(); S.sea.xp += n; }
export const seasonTier = () => Math.min(SEASON_TIERS, Math.floor(S.sea.xp / SEASON_XP));
export function claimSeason() { if (S.sea.got >= seasonTier()) return null; const t = ++S.sea.got, [k, n] = seasonReward(t); let v = n, gear = null; if (k === 'coins') S.coins += v = stageDef(S.stage).coins * 4; else if (k === 'chest') gear = openChest('small').concat(openChest('small'), openChest('small')); else S[k] += v; if (t === SEASON_TIERS) { S.badges[S.sea.id] = 1; stat('season'); } save(); return [k, v, gear]; }
export function claimEvent() { if (S.wk.wins !== EVENT_GOAL) return false; S.wk.wins = EVENT_GOAL + 1; S.gems += 80; S.shards += 25; save(); return true; }
export const dungeonLeft = () => 2 - S.dun.n;
/** Applies the result of a run and returns the reward summary. */
export function finish(sim, won) {
  const D = sim.def, R = { coins: Math.round(sim.coins), gems: sim.gems || 0, shards: 0, gear: [], first: false }; stat('kill', sim.kills); if (sim.bosses) stat('boss', sim.bosses); if (sim.snacksN) stat('snack', sim.snacksN); for (const k in sim.tally) S.pop[k] = (S.pop[k] || 0) + sim.tally[k];
  const ev = event(); let mxp = (won ? 12 : 5) + sim.kills / 12, sxp = won ? 10 : 4;
  if (!D.mode) {
    if (won) { const first = D.hard ? D.id === S.hard : D.id === S.stage; R.coins += D.coins; stat('stage'); if (won && S.wk.wins < EVENT_GOAL) S.wk.wins++; if (first) { R.first = true; R.gems += D.last ? 60 : D.idx % 5 === 4 ? 25 : 8; R.shards += D.last ? 15 : 2; if (D.hard) S.hard++; else S.stage++; } if (first || Math.random() < .35) R.gear.push(addGear(Object.keys(GEAR)[Math.floor(Math.random() * Object.keys(GEAR).length)], D.last ? 2 : Math.random() < .25 ? 1 : 0)); }
    else R.coins += Math.round(D.coins * .5 * Math.max(0, sim.wave) / D.waves.length);
  } else {
    stat('mode');
    if (D.mode === 'dungeon') { S.dun.n++; stat('dungeon'); sxp = won ? 20 : 8; const t = D.tier, g = DUNGEONS[D.dun].give, k = won ? 1 : .35; if (won) { if (t === (S.dun.tier[D.dun] || 0)) { S.dun.tier[D.dun] = t + 1; R.first = true; } }
      if (g === 'coins' || g === 'mix') R.coins += Math.round(D.coins * (g === 'mix' ? 3 : 8) * k); if (g === 'shards' || g === 'mix') R.shards += Math.round((g === 'mix' ? 4 : 10) * k * (1 + t * .12)); if (g === 'gems') R.gems += Math.round((14 + t) * k); if (g === 'mastery' || g === 'mix') mxp += (g === 'mix' ? 30 : 90) * k * (1 + t * .1);
      if (won && /Gear/.test(g)) { const ids = Object.keys(GEAR).filter(q => !!GEAR[q].atk === (g === 'atkGear')); for (let i = 0; i < 2 + Math.floor(t / 15); i++) { let r = Math.min(4, Math.floor(t / 18)); if (Math.random() < .3) r = Math.min(4, r + 1); R.gear.push(addGear(ids[Math.floor(Math.random() * ids.length)], r)); } } }
    if (D.mode === 'weekly') { stat('weekly'); sxp = 15; R.score = Math.round(sim.dealt); R.best = R.score > S.wk.best; S.wk.best = Math.max(S.wk.best, R.score); const t = weekTier(S.wk.best); if (t > S.wk.got) { const n = t - S.wk.got; R.gems += n * 6; R.shards += n * 2; S.wk.got = t; } }
    if (D.mode === 'doom') { R.coins += sim.wave * (15 + S.stage * 3); R.gems += Math.floor(sim.wave / 5) * 3; R.best = sim.wave + 1 > (S.stats.doomBest || 0); S.stats.doomBest = Math.max(S.stats.doomBest || 0, sim.wave + 1); }
    if (D.mode === 'heist') { S.heist.n++; R.coins = Math.round(R.coins * 1.5 + D.coins); } if (D.mode === 'rush') { R.coins += Math.round(D.coins * sim.bosses / D.waves.length); if (won && S.free !== 'r' + today()) { S.free = 'r' + today(); R.gems += 30; R.shards += 10; } }
    if (D.mode === 'tower' && won && D.floor === S.tower) { S.tower++; stat('tower'); R.first = true; R.coins += D.coins; R.gems += D.floor % 10 === 9 ? 40 : 6; R.shards += D.floor % 10 === 9 ? 12 : 3; if (D.floor % 5 === 4) R.gear.push(addGear(Object.keys(GEAR)[Math.floor(Math.random() * Object.keys(GEAR).length)], D.floor % 10 === 9 ? 2 : 1)); }
    if (D.mode === 'daily' && won && S.daily !== today()) { S.daily = today(); R.coins += D.coins; R.gems += 40; R.shards += 8; }
  }
  if (ev.x) { R.coins = Math.round(R.coins * (ev.x.coins || 1)); if (won) { R.gems = Math.round(R.gems * (ev.x.gems || 1)); R.shards = Math.round(R.shards * (ev.x.shards || 1)); } mxp *= ev.x.mastery || 1; }
  const m0 = mastery(S.hero); S.mast[S.hero] = (S.mast[S.hero] || 0) + mxp; for (const t of S.team) S.mast[t] = (S.mast[t] || 0) + mxp * .4; R.mast = mastery(S.hero) > m0 ? mastery(S.hero) : 0; seasonXp(sxp);
  S.coins += R.coins; S.gems += R.gems; S.shards += R.shards; save(); return R;
}
export const claimLogin = () => { if (S.login.day === today()) return null; const [k, n] = DAILY[S.login.n % 7]; S.login = { day: today(), n: S.login.n + 1 }; S[k] += n; save(); return [k, n]; };
export const questReady = i => (S.q.p[QUESTS[i][0]] || 0) >= QUESTS[i][1] && !S.q.got[i];
export const claimQuest = i => { if (!questReady(i)) return 0; S.q.got[i] = 1; seasonXp(20); S.gems += 10; S.coins += 100 + S.stage * 10; save(); return 10; };
export const featTier = i => S.feats[i] || 0;
export const featReady = i => { const [k, t] = FEATS[i], n = featTier(i); return n < t.length && (S.stats[k] || 0) >= t[n]; };
export const claimFeat = i => { if (!featReady(i)) return 0; const g = 15 + featTier(i) * 15; S.feats[i] = featTier(i) + 1; S.gems += g; save(); return g; };
export { RARITY, HEROES };

// Pure game rules: no rendering, no DOM. The same code runs in the app and in the headless balance test.
import { HEROES, ENEMIES, BOSSES, SKILLS, WORLDS, MUTATORS, rng } from './data.js';
export const HALF = 2.8, SPAWN = -17, WALL = -.55, HERO_Z = .75;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

export class Sim {
  /** cfg: {def, hero, team:[], power:{atk,hp,mods}, seed} */
  constructor(cfg) {
    Object.assign(this, { def: cfg.def, hero: cfg.hero, team: cfg.team || [], t: 0, ev: [], foes: [], shots: [], bolts: [], falls: [], snacks: [], waves: [], x: 0, tx: 0, wave: -1, kills: 0, coins: 0, bosses: 0, snacksN: 0, xp: 0, lvl: 1, picks: 0, state: 'run', ult: 0, uid: 1, queue: [], gap: 1.2, combo: 0, comboT: 0 });
    this.r = rng(cfg.seed ?? Math.random() * 1e9); this.H = HEROES[cfg.hero]; this.power = cfg.power; this.sk = {};
    this.muts = (this.def.muts || []).map(k => MUTATORS[k]);
    this.m = { dmg: 0, rate: 0, multi: 0, pierce: 0, crit: .05, critD: 0, splash: 0, burn: 0, slow: 0, chain: 0, knock: 0, wall: 0, regen: 0, xp: 0, luck: 0, armor: 0, coin: 0, ult: 0, reroll: 0, start: 0, revive: 0, rate: 0, bounce: 0, exec: 0, leech: 0, fury: 0 }; this.mines = []; this.soups = []; this.geese = []; this.beamT = 0; this.wind = 0; this.windT = 0; this.off = 0; this.hazT = 8; this.stolen = 0;
    for (const k of ['pierce', 'multi', 'splash', 'burn', 'slow', 'chain', 'bounce', 'crit', 'exec', 'leech', 'knock']) this.m[k] += this.H[k] || 0;
    this.add(cfg.power.mods || {}); for (const u of this.muts) this.add(u.m || {});
    this.hpBase = cfg.power.hp * this.muts.reduce((a, u) => a * (u.hp || 1), 1); this.maxHp = this.hpBase * (1 + this.m.wall); this.hp = this.maxHp;
    if (cfg.power.sk) this.sk[cfg.power.sk] = 1; this.rerolls = 1 + this.m.reroll; this.cd = 0; this.tcd = this.team.map((_, i) => .3 + i * .2); this.w = { meatball: 2, plate: 1, bolt: 1.5, freeze: 4, horn: 3, mine: 1, beam: 2, goose: 2, soup: 2 }; this.tally = {}; this.dealt = 0; this.haz = [this.def.world >= 0 && WORLDS[this.def.world].haz, ...this.muts.map(u => u.haz)].filter(Boolean); this.dcd = [];
    if (this.m.start) { this.picks = this.m.start; this.offer(); }
  }
  add(o) { for (const k in o) this.m[k] = (this.m[k] || 0) + o[k]; }
  emit(type, o) { this.ev.push({ type, ...o }); }
  need() { return Math.round(7 + this.lvl * 4.2 + this.lvl * this.lvl * .32); }
  get atk() { return this.power.atk * this.H.dmg / 12 * Math.max(.2, 1 + this.m.dmg) * (1 + this.m.fury * (1 - Math.max(0, this.hp) / this.maxHp)); }

  // ── upgrades ──
  offer() {
    const pool = []; const weapons = Object.keys(this.sk).filter(k => SKILLS[k].weapon).length;
    for (const [id, s] of Object.entries(SKILLS)) {
      const l = this.sk[id] || 0; if (l >= s.max) continue;
      if (s.fuse) { const [a, b] = s.fuse; if ((this.sk[a] || 0) >= SKILLS[a].max && this.sk[b]) pool.push([id, 9]); continue; }
      if (s.weapon && !l && weapons >= 4) continue;
      pool.push([id, l ? 1.7 : 1]);
    }
    this.choice = [];
    while (this.choice.length < 3 && pool.length) { let t = this.r() * pool.reduce((a, p) => a + p[1], 0), i = 0; while (i < pool.length - 1 && (t -= pool[i][1]) > 0) i++; this.choice.push(pool.splice(i, 1)[0][0]); }
    if (!this.choice.length) { this.hp = Math.min(this.maxHp, this.hp + this.maxHp * .1); this.picks = 0; this.state = 'run'; return; }
    this.state = 'choose'; this.emit('choose', {});
  }
  reroll() { if (this.rerolls > 0) { this.rerolls--; this.offer(); } }
  pick(id) {
    this.sk[id] = (this.sk[id] || 0) + 1; const s = SKILLS[id]; if (s.eff) this.add(s.eff);
    if (id === 'wall') { const o = this.maxHp; this.maxHp = this.hpBase * (1 + this.m.wall); this.hp += this.maxHp - o; }
    if (s.fuse) this.emit('fuse', { id });
    this.emit('pick', { id }); if (--this.picks > 0) this.offer(); else { this.state = 'run'; this.choice = null; }
  }
  // ── spawning ──
  mk(id, x, z, o = {}) {
    const b = BOSSES[id], d = b || ENEMIES[id], f = this.muts.reduce((a, u) => { for (const k in u.foe || {}) a[k] *= u.foe[k]; return a; }, { s: 1, spd: 1, hp: 1 });
    const el = o.elite ? 1 : 0, hp = b && this.def.bossHp ? this.def.bossHp : d.hp * this.hpK * f.hp * (el ? 9 : 1) * (o.hp || 1);
    const e = { u: this.uid++, id, d, x: clamp(x, -HALF, HALF), z, hx: x, hp, max: hp, spd: d.spd * f.spd * (el ? .7 : 1) * (.93 + this.r() * .14), dmg: d.dmg * this.dmgK * (el ? 2.2 : 1), r: d.r * f.s * (el ? 1.7 : 1) * (o.s || 1), s: d.s * f.s * (el ? 1.7 : 1) * (o.s || 1), xp: b ? 25 : (d.xp + (el ? 14 : 0)) * (o.xp ?? 1), boss: !!b, elite: !!el, y: d.fly || 0, t: this.r() * 6, slow: 0, slowT: 0, burn: 0, burnT: 0, frz: 0, hit: 0, atkT: 0, cd: 2 + this.r() * 2, kx: 0, small: o.small, mv: 0, sh: 0, act: null, actT: 0, haste: 0, gd: d.guard || 0, gen: o.gen || 0 };
    this.foes.push(e); this.emit('spawn', { e }); return e;
  }
  nextWave() {
    this.wave++; const D = this.def; let W;
    if (D.endless) {
      const n = this.wave, pool = WORLDS[Math.min(4, Math.floor(n / 6)) % 5].foes, k = D.timed ? 9 + Math.min(24, n * 2) : 7 + Math.min(20, Math.floor(n * .9)), g = [[pool[Math.floor(this.r() * Math.min(pool.length, 2 + n))], Math.ceil(k * .6)], [pool[Math.floor(this.r() * Math.min(pool.length, 1 + n))], Math.ceil(k * .4)]];
      W = { groups: g, form: ['stream', 'line', 'vee', 'sides'][n % 4] }; if (!D.timed && n % 10 === 9) W.boss = WORLDS[Math.floor(n / 10) % 5].boss; else if (!D.timed && n % 5 === 4) W.elite = pool[pool.length - 1];
    } else W = D.waves[this.wave];
    const ramp = D.endless && !D.timed ? (1 + this.wave * .3 + this.wave ** 2 * .04) * 1.1 ** this.wave : 1 + this.wave * .07;
    this.hpK = D.hpK * ramp; this.dmgK = D.dmgK * (D.endless ? 1 + this.wave * .09 : 1);
    const mult = this.muts.reduce((a, u) => a * (u.count || 1), 1); let t = 0; this.queue = [];
    for (const [id, c0] of W.groups) {
      const c = Math.round(c0 * mult), side = this.r() < .5 ? -1 : 1;
      for (let i = 0; i < c; i++) {
        let x, dt = .5; if (W.form === 'line') { x = ((i % 5) - 2) * 1.2; dt = i % 5 === 4 ? 2.2 : .06; } else if (W.form === 'vee') { const q = i % 5 - 2; x = q * 1.1; dt = i % 5 === 4 ? 1.9 : .2; } else if (W.form === 'sides') { x = side * (i % 2 ? 1 : -1) * (1.2 + this.r() * 1.6); dt = .45; } else x = (this.r() * 2 - 1) * HALF * .9;
        this.queue.push({ at: t += dt, id, x });
      }
      t += 1.2;
    }
    if (W.elite) this.queue.push({ at: 1.5, id: W.elite, x: 0, o: { elite: 1 } });
    if (W.boss) { this.queue.push({ at: 1.5, id: W.boss, x: 0 }); this.emit('bossIntro', { id: W.boss }); }
    this.queue.sort((a, b) => a.at - b.at); this.qt = 0; this.emit('wave', { n: this.wave + 1, boss: W.boss });
  }
  // ── combat ──
  hurt(e, dmg, o = {}) {
    if (e.hp <= 0) return; let crit = o.crit || (!o.dot && this.r() < this.m.crit); if (crit) dmg *= 1.8 + this.m.critD;
    if (e.d.armor && !o.dot) dmg *= 1 - e.d.armor; if (e.sh > 0) dmg *= .25; if (e.gd > 0 && !o.dot) { e.gd--; dmg *= .08; this.emit('clang', { x: e.x, z: e.z }); } if (e.d.phase && !o.dot && Math.sin(e.t * 1.5) > .3) dmg *= .2; if (e.frz > 0 && this.sk.F_freeze) dmg *= 2;
    if (e.d.light && !o.dot && e.t % 3.4 < 1.5) dmg *= .15; if (e.d.rage && !e.rage && e.hp - dmg < e.max * .5) { e.rage = 1; this.emit('bossMove', { e, k: 'charge' }); }
    this.dealt += Math.min(dmg, e.hp); e.hp -= dmg; if (this.m.exec && !e.boss && !e.elite && e.hp > 0 && e.hp < e.max * Math.min(.3, this.m.exec)) e.hp = 0; e.hit = o.dot ? Math.max(e.hit, .3) : 1; if (!o.dot || o.show) this.emit('hit', { e, dmg, crit, x: e.x, z: e.z, y: e.y, dot: o.dot });
    if (o.shot) {
      const M = this.m, boss = e.boss ? .35 : 1;
      if (M.slow) { e.slow = Math.min(.7, M.slow) * boss; e.slowT = 1.6; } if (M.burn) { e.burn = Math.max(e.burn * .5, dmg * M.burn); e.burnT = 3; }
      if (M.knock && !e.boss) e.z = Math.max(SPAWN, e.z - M.knock * (e.elite ? .3 : 1));
    }
    if (e.hp <= 0) this.kill(e);
  }
  kill(e) {
    if (e.d.undead && !e.up && !e.elite) { e.up = 1; e.hp = e.max * .4; e.frz = 0; e.burnT = 0; e.stun = .8; this.emit('revived', { x: e.x, z: e.z }); return; }
    this.tally[e.id] = (this.tally[e.id] || 0) + 1;
    this.kills++; this.combo++; this.comboT = 2; e.dead = true; if (e.boss) this.bosses++;
    const c = (this.def.timed ? 3 : 1) * (e.boss ? 40 : e.elite ? 15 : this.r() < (this.def.timed ? .9 : .35) ? 1 : 0) * (1 + this.def.id * .05); this.coins += c * (1 + this.m.coin);
    if (e.loot) { this.coins += e.loot * 2; this.emit('snack', { k: 'coin', x: e.x }); } if (this.m.leech) this.hp = Math.min(this.maxHp, this.hp + this.maxHp * this.m.leech); this.emit('die', { e, coins: Math.ceil(c) }); this.xp += e.xp * (1 + this.m.xp); this.ult = Math.min(100, this.ult + (e.boss ? 30 : e.elite ? 12 : 1.7) * (1 + this.m.ult));
    if (e.d.split && !e.small) for (let i = 0; i < e.d.split; i++) this.mk(e.id, e.x + (i ? .45 : -.45), e.z, { hp: .3, s: .6, small: 1, xp: .5 });
    if (e.d.nest && e.gen < e.d.nest - 1) this.mk(e.id, e.x, e.z, { hp: .55 ** (e.gen + 1), s: .78 ** (e.gen + 1), gen: e.gen + 1, xp: .5 });
    if (e.d.bomb) { this.emit('boom', { x: e.x, z: e.z, r: 1.7, m: 'p_toast' }); this.near(e.x, e.z, 1.7, q => { if (!q.boss) this.hurt(q, e.max * .7); }); }
    if (e.elite || e.boss || this.r() < .028 * (1 + this.m.luck)) this.snacks.push({ u: this.uid++, k: e.elite || e.boss ? 'gem' : this.r() < .5 ? 'i_cuore' : 'bolt', x: clamp(e.x, -HALF, HALF), z: Math.min(e.z, -2), vz: 3.2 });
    while (this.xp >= this.need()) { this.xp -= this.need(); this.lvl++; this.picks++; this.emit('level', {}); }
  }
  near(x, z, r, fn) { for (const e of [...this.foes]) if (e.hp > 0) { const q = r + e.r; if ((e.x - x) ** 2 + (e.z - z) ** 2 < q * q) fn(e); } }
  target(x) { let b, s = 1e9; for (const e of this.foes) { if (e.hp <= 0 || e.z < SPAWN + 2.5) continue; const d = -e.z + Math.abs(e.x - x) * 1.5 - (e.boss ? 1 : 0); if (d < s) { s = d; b = e; } } return b; }
  fire(H, x, dmg, mult = 1, side = false) {
    const t = this.target(x); if (!t) return false; const lead = Math.hypot(t.x - x, t.z - HERO_Z) / H.spd, a0 = Math.atan2(t.x - x, -(t.z + t.spd * lead * (t.frz > 0 ? 0 : .8) - HERO_Z)), n = side ? 1 + (H.multi ? 1 : 0) : 1 + this.m.multi;
    for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .11; this.shots.push({ u: this.uid++, m: H.shot, x, z: HERO_Z - .5, y: .7, a, vx: Math.sin(a) * H.spd, vz: -Math.cos(a) * H.spd, dmg: dmg * mult, pierce: side ? H.pierce || 0 : this.m.pierce, hit: [], life: 1.8, side, s: side ? .8 : 1 }); }
    return a0;
  }
  land(s, e) {
    s.hit.push(e.u); this.hurt(e, s.dmg, { shot: 1, crit: s.crit }); this.emit('impact', { x: s.x, z: s.z, m: s.m });
    if (this.m.splash && !s.side) { this.near(s.x, s.z, this.m.splash, q => q !== e && this.hurt(q, s.dmg * .5)); this.emit('splash', { x: s.x, z: s.z, r: this.m.splash }); }
    if (this.m.chain && !s.side) this.arc(e, s.dmg * .55, this.m.chain, [e.u]);
    if (s.bn === undefined) s.bn = s.bounce ?? (s.side ? 0 : this.m.bounce);
    if (s.bn > 0) { let b, d = 30; for (const q of this.foes) if (q.hp > 0 && !s.hit.includes(q.u)) { const k = (q.x - s.x) ** 2 + (q.z - s.z) ** 2; if (k < d) { d = k; b = q; } } if (b) { s.bn--; const v = Math.hypot(s.vx, s.vz), a = Math.atan2(b.x - s.x, s.z - b.z); s.vx = Math.sin(a) * v; s.vz = -Math.cos(a) * v; s.a = a; s.dmg *= .85; s.life = Math.max(s.life, .7); return; } }
    if (s.pierce-- <= 0) s.life = 0;
  }
  arc(from, dmg, n, seen) { if (n <= 0) return; let b, d = 3.2 ** 2; for (const e of this.foes) if (e.hp > 0 && !seen.includes(e.u)) { const q = (e.x - from.x) ** 2 + (e.z - from.z) ** 2; if (q < d) { d = q; b = e; } } if (!b) return; seen.push(b.u); this.emit('arc', { x: from.x, z: from.z, x2: b.x, z2: b.z }); const f = { x: b.x, z: b.z }; this.hurt(b, dmg); this.arc(f, dmg * .85, n - 1, seen); }
  wallHit(d, x) {
    this.hp -= d * (1 - Math.min(.6, this.m.armor)); this.emit('wall', { x, d }); this.combo = 0;
    if (this.hp <= 0) { if (this.m.revive >= 1) { this.m.revive = 0; this.hp = this.maxHp * .3; this.emit('revive', {}); for (const e of this.foes) if (!e.boss) e.z = Math.max(SPAWN, e.z - 6); } else { this.hp = 0; this.state = 'lost'; this.emit('end', { won: false }); } }
  }
  /** "One more try" after a loss, once per run. */
  secondWind() { this.state = 'run'; this.hp = this.maxHp * .5; for (const e of this.foes) { e.z = Math.max(SPAWN, e.z - 7); e.frz = Math.max(e.frz, 2); } this.bolts = []; }
  useUlt() {
    if (this.ult < 100 || this.state !== 'run') return false; this.ult = 0; const A = this.atk, h = this.hero, all = [...this.foes]; this.emit('ult', { h });
    if (h === 'gnocco') for (let i = 0; i < 44; i++) this.shots.push({ u: this.uid++, m: 'p_fork', x: -HALF + (i % 11) / 10 * HALF * 2, z: HERO_Z + Math.floor(i / 11) * 1.6, y: .6, a: 0, vx: 0, vz: -20, dmg: A * 2, pierce: 9, hit: [], life: 2.2, s: 1.5, side: 1 });
    if (h === 'radicchia') for (let i = 0; i < 60; i++) { const a = (i / 60 - .5) * 2.7; this.shots.push({ u: this.uid++, m: 'p_leaf', x: this.x, z: HERO_Z, y: .6, a, vx: Math.sin(a) * (9 + i % 3 * 3), vz: -Math.cos(a) * (9 + i % 3 * 3), dmg: A * 2.2, pierce: 5, hit: [], life: 2.4, s: 1.3, side: 1 }); }
    if (h === 'polpo') for (const e of all) { this.hurt(e, A * 4); e.z = Math.max(SPAWN, e.z - (e.boss ? 2 : 7)); }
    if (h === 'lumaca') for (const e of all) { this.emit('strike', { x: e.x, z: e.z }); this.hurt(e, A * 7); }
    if (h === 'frigo') for (const e of all) { e.frz = e.boss ? 2 : 4; this.hurt(e, A * 3); }
    if (h === 'volpe') for (let i = 0; i < 20; i++) this.falls.push({ u: this.uid++, m: 'p_toast', x: (this.r() * 2 - 1) * HALF, z: -1.5 - this.r() * 12, t: .5 + i * .07, r: 1.5, dmg: A * 2.4, burn: 1, s: 2 });
    if (h === 'cannolo') for (let i = 0; i < 16; i++) this.falls.push({ u: this.uid++, m: 'p_cream', x: (this.r() * 2 - 1) * HALF, z: -1 - i * .85, t: .4 + i * .07, r: 2, dmg: A * 2.6, s: 3 });
    if (h === 'medusa') { this.hp = Math.min(this.maxHp, this.hp + this.maxHp * .33); for (const e of all) { e.frz = Math.max(e.frz, e.boss ? 1 : 2.2); this.hurt(e, A * 2); } }
    if (h === 'bradipo') for (let i = 0; i < 90; i++) { const a = (this.r() - .5) * 1.7; this.shots.push({ u: this.uid++, m: 'p_can', x: this.x, z: HERO_Z + i * .13, y: .6, a, vx: Math.sin(a) * 22, vz: -Math.cos(a) * 22, dmg: A * 2.4, pierce: 1, hit: [], life: 2.6, s: 1.2, side: 1 }); }
    if (h === 'forbicina') for (const e of all) { if (!e.boss && !e.elite && e.hp < e.max * .5) this.hurt(e, e.max * 20, { crit: 1 }); else this.hurt(e, A * 5, { crit: 1 }); }
    if (h === 'talpa') for (let i = 0; i < 18; i++) this.shots.push({ u: this.uid++, m: 'p_drill', x: -HALF + (i % 6) / 5 * HALF * 2, z: HERO_Z + Math.floor(i / 6) * 2.5, y: .6, a: 0, vx: 0, vz: -10, dmg: A * 3, pierce: 99, hit: [], life: 3.4, s: 3.2, side: 1 });
    if (h === 'lama') for (const e of all) { this.hurt(e, A * 3); e.frz = Math.max(e.frz, e.boss ? 1.2 : 3); e.z = Math.max(SPAWN, e.z - (e.boss ? 1 : 4)); }
    if (h === 'geco') for (let i = 0; i < 70; i++) { const a = (this.r() - .5) * 1.2; this.shots.push({ u: this.uid++, m: 'p_plane', x: (this.r() * 2 - 1) * HALF, z: HERO_Z + i * .16, y: .7, a, vx: Math.sin(a) * 15, vz: -Math.cos(a) * 15, dmg: A * 2.8, pierce: 2, hit: [], life: 3, s: 1.5, side: 1 }); }
    if (h === 'grillo') for (const e of all) for (let i = 0; i < 2; i++) { this.emit('strike', { x: e.x, z: e.z }); this.hurt(e, A * 4, { crit: i }); }
    if (h === 'cervo') for (let i = 0; i < 26; i++) { const a = (i / 25 - .5) * 1.8; this.shots.push({ u: this.uid++, m: 'p_hat', x: this.x, z: HERO_Z, y: .6, a, vx: Math.sin(a) * 13, vz: -Math.cos(a) * 13, dmg: A * 2.4, pierce: 1, bounce: 6, hit: [], life: 3, s: 1.5, side: 1 }); }
    if (h === 'bisonte' || h === 'topo') for (let i = 0; i < 20; i++) { const t = h === 'topo' && all[i % (all.length || 1)]; this.falls.push({ u: this.uid++, m: h === 'topo' ? 'p_star' : 'p_sausage', x: t ? t.x : (this.r() * 2 - 1) * HALF, z: t ? t.z + t.spd * .7 : -1.5 - this.r() * 12, t: .5 + i * .07, r: h === 'topo' ? 1.1 : 1.6, dmg: A * (h === 'topo' ? 1.3 : 2.6), burn: h === 'bisonte', s: 2.4 }); }
    if (h === 'gallo') { for (let i = 0; i < 3; i++) this.waves.push({ u: this.uid++, z: i * 3, hit: new Set(), dmg: A * 2.6, k: 2.2 }); this.emit('horn', {}); }
    return true;
  }
  weapons(dt) {
    const L = k => this.sk[k] || 0, A = this.atk, W = this.w, tick = (k, cd, fn) => { if (L(k) && (W[k] -= dt) <= 0 && this.foes.length) { W[k] = cd; fn(L(k)); } };
    tick('meatball', 3.6 - L('meatball') * .25, l => { for (let i = 0; i < (this.sk.F_meatball ? 3 : 1) + (l > 3 ? 1 : 0); i++) { const e = this.foes[Math.floor(this.r() * this.foes.length)]; if (e) this.falls.push({ u: this.uid++, m: 'p_meatball', x: e.x, z: e.z + e.spd * .6, t: .75 + i * .15, r: 1.2 + l * .12, dmg: A * (1.4 + l * .45), burn: this.sk.F_meatball, s: 1.3 + l * .1 }); } });
    tick('plate', 3 - L('plate') * .2, l => { const n = this.sk.F_plate ? 5 : 1 + (l > 2 ? 1 : 0), t = this.target(this.x), a0 = t ? Math.atan2(t.x - this.x, HERO_Z - t.z) : 0; for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .28; this.shots.push({ u: this.uid++, m: 'p_plate', x: this.x, z: HERO_Z - .4, y: .6, a, vx: Math.sin(a) * 11, vz: -Math.cos(a) * 11, dmg: A * (.8 + l * .28), pierce: 99, hit: [], life: 2.4, boom: 1.2, side: 1, s: 1.3, spin: 1 }); } });
    tick('bolt', 2.6 - L('bolt') * .2, l => { for (let i = 0; i < 1 + Math.floor(l / 2); i++) { const v = this.foes.filter(e => e.hp > 0 && e.z > SPAWN + 2), e = v[Math.floor(this.r() * v.length)]; if (e) { this.emit('strike', { x: e.x, z: e.z }); const f = { x: e.x, z: e.z }; this.hurt(e, A * (1.5 + l * .5)); if (this.sk.F_bolt) this.arc(f, A * 2, 5, [e.u]); } } });
    tick('freeze', 9 - L('freeze') * .7, l => { this.emit('nova', { x: this.x }); for (const e of [...this.foes]) if (e.z > -4 - l * 1.4) { e.frz = (1 + l * .25) * (e.boss ? .3 : 1); this.hurt(e, A * (.6 + l * .2)); } });
    tick('horn', 7 - L('horn') * .5, l => { for (let i = 0; i < (this.sk.F_horn ? 3 : 1); i++) this.waves.push({ u: this.uid++, z: 0 + i * 1.6, hit: new Set(), dmg: A * (.7 + l * .3), k: .8 + l * .22 }); this.emit('horn', {}); });
    tick('mine', 3.4 - L('mine') * .3, l => { for (let i = 0; i < (this.sk.F_mine ? 3 : 1); i++) if (this.mines.length < 14) this.mines.push({ u: this.uid++, x: (this.r() * 2 - 1) * HALF, z: -1.5 - this.r() * 7, dmg: A * (1.8 + l * .5), t: 0 }); });
    tick('beam', 6.5 - L('beam') * .5, () => { this.beamT = this.sk.F_beam ? 2.2 : 1.3; this.emit('beam', {}); });
    if (this.beamT > 0) { this.beamT -= dt; this.beamK = (this.beamK || 0) + dt; if (this.beamK > .15) { this.beamK = 0; const w = this.sk.F_beam ? 1 : .5; for (const e of [...this.foes]) if (Math.abs(e.x - this.x) < w + e.r) this.hurt(e, A * (.2 + L('beam') * .08)); } }
    tick('goose', 4.2 - L('goose') * .3, l => { for (let i = 0; i < 1 + Math.floor(l / 2); i++) this.geese.push({ u: this.uid++, x: this.x + (i - 1) * .7, z: HERO_Z, dmg: A * (1.5 + l * .4), hit: [], n: this.sk.F_goose ? 7 : 2, life: 4, a: 0 }); });
    tick('soup', 6 - L('soup') * .4, l => { for (let i = 0; i < (this.sk.F_soup ? 2 : 1); i++) { const e = this.target(this.r() * 5 - 2.5); this.soups.push({ u: this.uid++, x: e ? e.x : 0, z: e ? Math.min(-1.5, e.z + 1) : -5, r: (1.1 + l * .12) * (this.sk.F_soup ? 1.5 : 1), t: 3.5 + l * .3, k: 0, dmg: A * (.35 + l * .12) }); } });
    for (const m of this.mines) { m.t += dt; if (m.t > .4 && this.foes.some(e => e.hp > 0 && !e.d.fly && Math.hypot(e.x - m.x, e.z - m.z) < e.r + .25)) { m.done = 1; this.emit('boom', { x: m.x, z: m.z, r: 1.2, m: 'p_spark' }); this.near(m.x, m.z, 1.2, e => this.hurt(e, m.dmg, { crit: this.sk.F_mine })); } }
    for (const s of this.soups) { s.t -= dt; if ((s.k -= dt) <= 0) { s.k = .4; this.near(s.x, s.z, s.r, e => { if (e.d.fly) return; this.hurt(e, s.dmg, { dot: 1, show: 1 }); e.slow = Math.max(e.slow, e.boss ? .1 : .35); e.slowT = .6; if (this.sk.F_soup) this.hp = Math.min(this.maxHp, this.hp + this.maxHp * .001); }); } }
    for (const g of this.geese) { g.life -= dt; let b, d = 1e9; for (const e of this.foes) if (e.hp > 0 && !g.hit.includes(e.u)) { const q = (e.x - g.x) ** 2 + (e.z - g.z) ** 2; if (q < d) { d = q; b = e; } } if (!b) { g.hit = []; g.z -= dt * 3; continue; } g.a = Math.atan2(b.x - g.x, g.z - b.z); g.x += Math.sin(g.a) * 9 * dt; g.z -= Math.cos(g.a) * 9 * dt; if (d < (b.r + .25) ** 2) { g.hit.push(b.u); this.hurt(b, g.dmg); this.emit('impact', { x: g.x, z: g.z, m: 'p_plate' }); if (--g.n < 0) g.life = 0; } }
    this.mines = this.mines.filter(m => !m.done); this.soups = this.soups.filter(s => s.t > 0); this.geese = this.geese.filter(g => g.life > 0);
    for (let i = 0; i < L('drone'); i++) { this.dcd[i] = (this.dcd[i] ?? i * .3) - dt; if (this.dcd[i] <= 0) { const x = clamp(this.x + (i % 2 ? 1 : -1) * (1 + Math.floor(i / 2) * .8), -HALF, HALF), t = this.target(x); if (t) { const a = Math.atan2(t.x - x, HERO_Z - t.z); this.shots.push({ u: this.uid++, m: 'p_spark', x, z: HERO_Z, y: 1.7, a, vx: Math.sin(a) * 19, vz: -Math.cos(a) * 19, dmg: A * .55, pierce: 0, hit: [], life: 1.5, side: 1, s: .7, crit: !!this.sk.F_drone }); this.dcd[i] = this.sk.F_drone ? .4 : .8; } else this.dcd[i] = .1; } }
  }
  bossAI(e, dt) {
    if (e.sh > 0) e.sh -= dt; if (e.actT > 0) { e.actT -= dt; if (e.act === 'charge' && e.actT < .9) e.z = Math.min(WALL - e.r, e.z + dt * 3.4); if (e.actT <= 0) e.act = null; return; }
    if ((e.cd -= dt) > 0 || e.z < -13.5) return; const M = this.def.moves || e.d.moves, mv = M[e.mv++ % M.length], rage = e.hp < e.max * .4 ? .65 : 1; e.cd = 4.2 * rage; const [k, a] = mv.split(':'); e.act = k; e.actT = 1.3; this.emit('bossMove', { e, k });
    const sh = (x, vx, vz, d = 0) => this.bolts.push({ u: this.uid++, x: e.x, z: e.z + e.r, tx: x, vx, vz, dmg: e.dmg * .4, d, m: e.id === 'b_papera' ? 's_rock' : 'p_drop', s: 1.9 });
    if (k === 'barrage') for (let i = 0; i < 5; i++) { const tx = clamp(this.x + (i - 2) * 1.2, -HALF, HALF), T = (HERO_Z - e.z) / 6.5; sh(tx, (tx - e.x) / T, 6.5, .5 + i * .22); }
    if (k === 'rings') { const gap = Math.floor(this.r() * 6); for (let i = 0; i < 7; i++) if (i !== gap && i !== gap + 1) { const tx = -HALF + i * HALF / 3, T = (HERO_Z - e.z) / 5; sh(tx, (tx - e.x) / T, 5, .6); } }
    if (k === 'gust' || k === 'pull') { this.wind = k === 'pull' ? -Math.sign(this.x || 1) * .9 : this.r() < .5 ? -1.5 : 1.5; this.windT = 3; this.emit('wind', {}); if (k === 'pull') for (let i = 0; i < 3; i++) { const tx = (i - 1) * .9, T = (HERO_Z - e.z) / 5.5; sh(tx, (tx - e.x) / T, 5.5, 1 + i * .3); } }
    if (k === 'mend') { e.hp = Math.min(e.max, e.hp + e.max * .06); this.emit('heal', { x: e.x, z: e.z }); }
    if (k === 'shell') { e.sh = 3; for (const f of this.foes) if (!f.boss) f.hp = Math.min(f.max, f.hp + f.max * .3); }
    if (k === 'summon') for (let i = 0; i < 4; i++) this.mk(a, e.x + (i - 1.5) * 1.1, e.z + .6, { hp: .7, xp: .5 });
  }
  step(dt) {
    if (this.state !== 'run') return; this.t += dt; const D = this.def;
    if (this.haz.length && (this.hazT -= dt) <= 0) { const h = this.haz[Math.floor(this.r() * this.haz.length)]; this.hazT = 9 + this.r() * 4; if (h === 'wind') { this.wind = this.r() < .5 ? -1.3 : 1.3; this.windT = 3; this.emit('wind', {}); } else for (let i = 0; i < 4; i++) { const x = clamp(this.x + (i - 1.5) * 1.3 + this.r() - .5, -HALF, HALF); this.bolts.push({ u: this.uid++, x, z: -8 - i * 1.2, tx: x, vx: 0, vz: 5.5, dmg: 5 * this.dmgK, d: .4 + i * .2, m: 's_rock', s: 1.6 }); } }
    if (this.windT > 0 && (this.windT -= dt) <= 0) this.wind = 0; this.off += (this.wind - this.off) * Math.min(1, dt * 3);
    this.x += clamp(this.tx + this.off - this.x, -dt * 13, dt * 13); this.x = clamp(this.x, -HALF, HALF);
    if (this.comboT > 0 && (this.comboT -= dt) <= 0) this.combo = 0; if (this.m.regen) this.hp = Math.min(this.maxHp, this.hp + this.maxHp * this.m.regen * dt);
    // waves
    if (this.queue.length) { this.qt += dt; while (this.queue.length && this.queue[0].at <= this.qt) { const q = this.queue.shift(); this.mk(q.id, q.x, SPAWN + this.r(), q.o); } }
    else if (this.foes.length === 0 || (D.endless && this.foes.length < 5) || (this.wave < D.waves.length - 1 && this.foes.length < 3 && !this.foes.some(e => e.boss || e.elite))) {
      if ((this.gap -= dt) <= 0) { if (!D.endless && this.wave >= D.waves.length - 1) { if (!this.foes.length) { this.state = 'won'; this.emit('end', { won: true }); return; } } else { this.nextWave(); this.gap = .8; } }
    }
    if (D.timed && this.t >= D.timed) { this.state = 'won'; this.emit('end', { won: true }); return; }
    // hero, sidekicks
    if ((this.cd -= dt) <= 0) { const a = this.fire(this.H, this.x, this.atk); if (a !== false) { this.cd = 1 / (this.H.rate * (1 + this.m.rate)); this.emit('shoot', { i: -1, a }); } else this.cd = .05; }
    this.team.forEach((id, i) => { if ((this.tcd[i] -= dt) <= 0) { const h = HEROES[id], x = (i ? 1 : -1) * 2.3, a = this.fire(h, x, this.power.atk * h.dmg / 12 * (1 + Math.max(0, this.m.dmg) * .5) * .4, 1, true); this.tcd[i] = a !== false ? 1 / h.rate : .1; if (a !== false) this.emit('shoot', { i, a }); } });
    this.weapons(dt);
    // shots
    for (const s of this.shots) {
      s.life -= dt; if (s.boom != null && (s.boom -= dt) < 0) { if (s.boom + dt >= 0) s.hit = []; s.vx += (this.x - s.x) * dt * 6; s.vz += dt * 30; if (s.z > HERO_Z) s.life = 0; }
      const px = s.x, pz = s.z; s.x += s.vx * dt; s.z += s.vz * dt; if (s.z < SPAWN || Math.abs(s.x) > 6) s.life = 0;
      for (const e of this.foes) { if (s.life <= 0) break; if (e.hp <= 0 || s.hit.includes(e.u)) continue; const vx = s.x - px, vz = s.z - pz, t = clamp(((e.x - px) * vx + (e.z - pz) * vz) / (vx * vx + vz * vz + 1e-9), 0, 1), dx = px + vx * t - e.x, dz = pz + vz * t - e.z; if (dx * dx + dz * dz < (e.r + .14) ** 2) this.land(s, e); }
    }
    for (const w of this.waves) { w.z -= dt * 9; for (const e of this.foes) if (e.hp > 0 && !w.hit.has(e.u) && e.z > w.z) { w.hit.add(e.u); this.hurt(e, w.dmg); if (!e.boss) e.z = Math.max(SPAWN, e.z - w.k * (e.elite ? .4 : 1)); } }
    for (const f of this.falls) if ((f.t -= dt) <= 0) { this.emit('boom', { x: f.x, z: f.z, r: f.r, m: f.m }); this.near(f.x, f.z, f.r, e => { this.hurt(e, f.dmg); if (f.burn) { e.burn = f.dmg * .35; e.burnT = 3; } }); }
    for (const b of this.bolts) { if ((b.d -= dt) > 0) continue; b.x += b.vx * dt; b.z += b.vz * dt; if (b.z >= HERO_Z - .2) { b.done = 1; const h = Math.abs(b.x - this.x) < .62; this.wallHit(b.dmg * (h ? 1 : .35), b.x); if (h) { this.cd = Math.max(this.cd, .9); this.emit('stun', {}); } if (this.state !== 'run') break; } }
    for (const s of this.snacks) { if (this.power.pet && s.z > HERO_Z - 2.2) s.x += clamp(this.x - s.x, -dt * 1.6, dt * 1.6); const v = this.foes.find(e => e.d.vac && Math.hypot(e.x - s.x, e.z - s.z) < 1.3); if (v) { s.done = 1; v.hp = Math.min(v.max, v.hp + v.max * .3); this.emit('heal', { x: v.x, z: v.z }); continue; } s.z = Math.min(HERO_Z, s.z + s.vz * dt); if (s.z >= HERO_Z) s.wait = (s.wait || 0) + dt; if (s.z > HERO_Z - .3 && Math.abs(s.x - this.x) < .75) { s.done = 1; this.snacksN++; if (s.k === 'i_cuore') this.hp = Math.min(this.maxHp, this.hp + this.maxHp * .12); if (s.k === 'bolt') this.ult = Math.min(100, this.ult + 25); if (s.k === 'gem') this.gems = (this.gems || 0) + 2; this.emit('snack', { k: s.k, x: s.x }); } else if (s.wait > 6) s.done = 1; }
    // enemies
    const loud = this.foes.filter(e => e.d.haste && e.hp > 0);
    for (const e of [...this.foes]) {
      if (this.state !== 'run') break; if (e.hp <= 0) continue; e.t += dt; e.hit = Math.max(0, e.hit - dt * 5);
      if (e.burnT > 0) { e.burnT -= dt; e.bt = (e.bt || 0) + dt; if (e.bt > .5) { e.bt = 0; this.hurt(e, e.burn * .5, { dot: 1, show: 1 }); if (e.hp <= 0) continue; } }
      if (e.frz > 0) { e.frz -= dt; continue; } if (e.slowT > 0) e.slowT -= dt; else e.slow = 0;
      if (e.boss) { this.bossAI(e, dt); if (e.act && e.act !== 'charge') continue; }
      e.haste = loud.some(l => l !== e && Math.hypot(l.x - e.x, l.z - e.z) < 3.4) ? 1.4 : 1;
      if (e.d.heal && (e.ht = (e.ht || 0) + dt) > 1.5) { e.ht = 0; let any = 0; this.near(e.x, e.z, 2.6, q => { if (q !== e && !q.boss && q.hp < q.max) { q.hp = Math.min(q.max, q.hp + q.max * e.d.heal * 3); any = 1; } }); if (any) this.emit('heal', { x: e.x, z: e.z }); }
      let sp = e.spd * (1 - e.slow) * e.haste; if (e.d.dash && e.z > -8) sp *= 2.1; if (e.z < -13) sp *= 2.2;
      if (e.d.shoot && e.z > -7 && !e.elite) { if ((e.cd -= dt) <= 0) { e.cd = e.d.shoot; e.atkT = 1; const T = (HERO_Z - e.z) / 7; this.bolts.push({ u: this.uid++, x: e.x, z: e.z + .4, vx: (this.x - e.x) / T, vz: 7, dmg: e.dmg, d: .15, m: e.d.fly ? 'p_plane' : e.d.twin ? 'p_drop' : 'p_spike', s: 1.5 }); if (e.d.twin) this.bolts.push({ u: this.uid++, x: e.x, z: e.z + .4, vx: (clamp(this.x + 1.3, -HALF, HALF) - e.x) / T, vz: 7, dmg: e.dmg * .7, d: .5, m: 'p_drop', s: 1.3 }); } e.atkT = Math.max(0, e.atkT - dt * 2); sp *= .12; }
      if (e.stun > 0) { e.stun -= dt; continue; } if (e.d.light) sp *= e.t % 3.4 < 1.5 ? .03 : 1.7; if (e.rage) sp *= 3;
      if (e.d.hop && !e.elite) sp *= e.t % 1.5 < .45 ? 3.6 : .05;
      if (e.loot) { e.z -= e.spd * 1.9 * dt; if (e.z < SPAWN + 1) { e.hp = 0; e.gone = 1; } continue; }
      if (e.d.zig) e.x = clamp(e.hx * .6 + Math.sin(e.t * 1.5) * 1.5, -HALF, HALF);
      const stop = WALL - e.r;
      if (e.z < stop) { e.z = Math.min(stop, e.z + sp * dt); e.atkT = Math.max(0, e.atkT - dt * 2); } else { e.z = Math.min(e.z, stop + .01); e.atkT = Math.max(0, e.atkT - dt * 2.2); if ((e.cd -= dt) <= 0 || e.first === undefined) { e.first = 1; e.cd = 1.15; e.atkT = 1; if (e.d.bomb) { this.wallHit(e.dmg * 1.6, e.x); this.emit('boom', { x: e.x, z: e.z, r: 1.4, m: 'p_toast' }); e.hp = 0; e.gone = 1; continue; } this.wallHit(e.dmg * (e.rage ? 1.4 : 1), e.x); if (e.d.sip) e.hp = Math.min(e.max, e.hp + e.max * .4); if (e.d.thief && !e.elite) { const c = Math.min(this.coins, 6 + this.coins * .08); this.coins -= c; e.loot = Math.max(3, c); this.emit('steal', { x: e.x }); } } }
    }
    // soft separation keeps crowds readable
    const F = this.foes; for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { const a = F[i], b = F[j]; if (a.boss || b.boss) continue; const dx = b.x - a.x, dz = b.z - a.z, m = (a.r + b.r) * .85, d2 = dx * dx + dz * dz; if (d2 < m * m && d2 > 1e-6) { const d = Math.sqrt(d2), p = (m - d) / d * .08; a.x = clamp(a.x - dx * p, -HALF, HALF); b.x = clamp(b.x + dx * p, -HALF, HALF); } }
    this.foes = this.foes.filter(e => e.hp > 0); this.shots = this.shots.filter(s => s.life > 0); this.falls = this.falls.filter(f => f.t > 0); this.bolts = this.bolts.filter(b => !b.done); this.snacks = this.snacks.filter(s => !s.done); this.waves = this.waves.filter(w => w.z > SPAWN);
    if (this.picks > 0 && this.state === 'run') this.offer();
  }
}

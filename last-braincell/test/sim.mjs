// Plays the whole campaign headlessly with a mediocre bot that spends its coins, and reports the difficulty curve.
if (process.env.TUNE) globalThis.__tune = JSON.parse(process.env.TUNE);
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { Sim, HALF } = await import('../src/sim.js'); const D = await import('../src/data.js'); const A = await import('../src/save.js');
let sd = 7; const R = D.rng(42); Math.random = R; const S = A.S; let runs = 0, secs = 0;
export function play(def, seed) {
  const sim = new Sim({ def, hero: S.hero, team: S.team, power: A.power(), seed }); let n = 0;
  while (sim.state !== 'won' && sim.state !== 'lost' && n++ < 60 * 1200) {
    if (sim.state === 'choose') { const rank = id => (D.SKILLS[id].fuse ? 9 : ['rate', 'dmg', 'multi', 'meatball', 'bolt'].includes(id) ? 3 : D.SKILLS[id].weapon ? 2 : 1) + R(); sim.pick([...sim.choice].sort((a, b) => rank(b) - rank(a))[0]); continue; }
    const s = sim.snacks.find(s => s.z > -4), t = s || sim.target(sim.x); if (t && n % 14 === 0) sim.tx = t.x; if (sim.ult >= 100 && sim.foes.length > 5) sim.useUlt(); sim.step(1 / 60); sim.ev.length = 0;
    if ([sim.hp, sim.x, sim.xp].some(Number.isNaN)) throw Error('NaN in stage ' + def.name);
  }
  if (n >= 60 * 1200) throw Error('stuck in ' + def.name + ' wave ' + sim.wave); runs++; secs += sim.t; return sim;
}
function spend() {
  for (let i = 0; i < S.gear.length; i++) if (A.mergeable(S.gear[i])) { A.merge(S.gear[i]); i = -1; }
  for (const s in D.SLOTS) { const b = S.gear.filter(g => D.GEAR[g.id].slot === s).sort((a, b) => A.gearStat(b) - A.gearStat(a))[0]; if (b) S.eq[s] = b.u; }
  while (S.gems >= 250) { S.gems -= 250; A.openChest('big', R); }
  for (const h of Object.keys(D.HEROES)) if (!S.heroes[h] && S.shards >= D.HEROES[h].cost) { S.shards -= D.HEROES[h].cost; S.heroes[h] = 1; S.team = Object.keys(S.heroes).filter(x => x !== S.hero).slice(0, 2); }
  for (const c of ['c_pisello', 'c_popcorn']) if (!S.crumbs[c] && S.shards >= D.CRUMBS[c].cost) { S.shards -= D.CRUMBS[c].cost; S.crumbs[c] = 1; S.crumb ||= c; }
  while ((S.stars[S.hero] || 0) < 6 && Object.keys(S.heroes).length > 3 && S.shards >= D.starCost(S.stars[S.hero] || 0)) { S.shards -= D.starCost(S.stars[S.hero] || 0); S.stars[S.hero] = (S.stars[S.hero] || 0) + 1; }
  for (let k = 0; k < 400; k++) {
    const o = [['h', A.heroCost(S.heroes[S.hero])]]; for (const t of ['atk', 'hp', 'crit', 'coin']) if ((S.tal[t] || 0) < D.TALENTS[t].max) o.push([t, { coins: A.talentCost(t, S.tal[t] || 0) }]);
    for (const s in S.eq) { const g = S.gear.find(g => g.u === S.eq[s]); if (g && g.l < A.gearCap(g)) o.push([g, { coins: A.gearCost(g) }]); }
    const c = o.filter(q => q[1].coins <= S.coins && (q[1].shards || 0) <= S.shards).sort((a, b) => a[1].coins - b[1].coins)[0]; if (!c) break; S.coins -= c[1].coins; S.shards -= c[1].shards || 0;
    if (c[0] === 'h') S.heroes[S.hero]++; else if (typeof c[0] === 'string') S.tal[c[0]] = (S.tal[c[0]] || 0) + 1; else c[0].l++;
  }
}
const brief = process.argv.includes('--brief'), rows = [], N = D.STAGES; const hard = process.argv.includes('--hard') ? N : 0;
for (let n = 0; n < N + hard; n++) {
  const h = n >= N, def = D.stageDef(n % N, h); let tries = 0, s; do { spend(); s = play(def, sd++); A.finish(s, s.state === 'won'); tries++; if (tries > 60) { console.log('WALL at', def.name, h, A.power().score); process.exit(1); } } while (s.state !== 'won');
  rows.push([def.name + (h ? 'N' : ''), tries, Math.round(s.t), Math.round(s.hp / s.maxHp * 100), A.power().score]);
}
if (brief) { for (let i = 0; i < rows.length; i += 20) { const q = rows.slice(i, i + 20); console.log(q[0][0], '-', q[19][0], 'tries', q.reduce((a, r) => a + r[1], 0), 'worst', Math.max(...q.map(r => r[1])), 'avg wall', Math.round(q.reduce((a, r) => a + r[3], 0) / 20) + '%', 'pow', q[19][4]); } console.log('hours', (secs / 3600).toFixed(1)); process.exit(0); }
for (let i = 0; i < rows.length; i += 10) console.log(rows.slice(i, i + 10).map(r => `${r[0]} x${r[1]} ${r[2]}s ${r[3]}%`).join(' | '), ' pow', rows[Math.min(i + 9, rows.length - 1)][4]);
for (const m of Object.keys(D.MODES)) { const s = play(D.modeDef(m, 12, m === 'tower' ? 0 : 40), 5); A.finish(s, s.state === 'won'); console.log(m, s.state, 'wave', s.wave + 1, Math.round(s.t) + 's', 'coins', Math.round(s.coins)); }
{ let f = 0; for (; f < 300; f++) { spend(); let s, t = 0; do { s = play(D.modeDef('tower', 0, S.tower), sd++); A.finish(s, s.state === 'won'); } while (s.state !== 'won' && ++t < 4); if (s.state !== 'won') break; } console.log('tower reached floor', S.tower); }
for (const h of Object.keys(D.HEROES)) { S.hero = h; const s = play(D.stageDef(60), 9); console.log(h, s.state, Math.round(s.t) + 's', Math.round(s.hp / s.maxHp * 100) + '%'); }
console.log('runs', runs, 'play hours', (secs / 3600).toFixed(1));

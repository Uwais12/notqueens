// Drives the built game in Chromium (iPhone-sized) and screenshots every main state. Usage: node test/shots.mjs outDir
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const PART = process.argv[3] || '1', PORT = 5310 + +PART;
const { chromium } = createRequire('/')('playwright'), out = process.argv[2] || '.', root = new URL('../dist/', import.meta.url).pathname, T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url.split('?')[0].replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(PORT);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 393, height: 852 }, hasTouch: true }); let errs = 0;
p.on('console', m => m.type() === 'error' && (errs++, console.log('console:', m.text()))); p.on('pageerror', e => { errs++; console.log('ERR', e.stack); });
await p.goto('http://localhost:' + PORT + '/?dev'); await p.waitForFunction(() => window.__g, null, { timeout: 60000 }); await p.waitForTimeout(900); const shot = async n => { await p.evaluate(() => { __g.hold = true; __g.blind = false; for (let i = 0; i < 14; i++) __g.step(1 / 30); }); await p.screenshot({ path: `${out}/${n}.png`, timeout: 90000 }); }; await shot('1home');
const run = async (n, sec, pre) => { await p.evaluate(pre); await p.evaluate(sec => { const g = window.__g; g.hold = g.blind = true; for (let i = 0; i < sec * 30; i++) { const s = g.sim; if (!s || (s.state !== 'run' && s.state !== 'choose')) break; if (i > sec * 30 - 45) g.blind = false; if (s.state === 'choose') { document.querySelector('.card')?.click(); } const t = s.snacks[0] || s.target(s.x); if (t && i % 8 === 0) s.tx = t.x; g.step(1 / 30); } }, sec); await shot(n); };
const boost = `const g=window.__g;Object.assign(g.S,{stage:45,hero:'gnocco',team:['frigo','volpe'],heroes:{gnocco:14,frigo:9,volpe:9,polpo:3},tut:1,coins:54210,gems:820,shards:44,tal:{atk:14,hp:20}});`;
if (PART === '1') {
await run('2first', 9, `__g.start(__g.stageDef(0))`); await run('3choose', 14, `{${boost}g.start(g.stageDef(12))}`);
await p.evaluate(() => { __g.blind = true; for (let i = 0; i < 4000 && __g.sim.state !== 'choose'; i++) __g.step(1 / 30); }); await shot('3choose');
await run('4sugar', 38, `{${boost}g.start(g.stageDef(28))}`); await run('5ice', 45, `{${boost}g.start(g.stageDef(47))}`); await run('6boss', 14, `{${boost}g.S.heroes.gnocco=60;const d=g.stageDef(19);d.waves=d.waves.slice(-1);g.start(d)}`);
await run('7algo', 13, `{const g=__g;g.S.hero='lumaca';const d=g.stageDef(99);d.waves=d.waves.slice(-1);d.hpK=9;d.dmgK=.1;g.start(d);g.sim.ult=100}`); await p.evaluate(() => { __g.blind = false; __g.sim.useUlt(); __g.step(1 / 30); __g.step(1 / 30); }); await shot('8ult');
await p.reload(); await p.waitForFunction(() => window.__g); await p.evaluate(`{${boost}const ids=['g_papera','g_corona','g_felpa','g_frusta','g_guscio','g_anello','g_cuffie','g_barile'];ids.forEach((id,i)=>g.S.gear.push({u:50+i,id,r:i%5,l:3+i}));for(let i=0;i<3;i++)g.S.gear.push({u:80+i,id:'g_padella',r:1,l:2});g.S.eq={weapon:53,hat:51,coat:54,charm:50}}`); await p.evaluate(() => document.querySelector('[data-close]')?.click());
for (const t of ['play', 'gear', 'heroes', 'talents', 'shop']) { await p.evaluate(t => __g.go(t), t); await p.waitForTimeout(700); await shot('m_' + t); }
await p.evaluate(() => { __g.go('play'); [...document.querySelectorAll('.side button')].find(b => b.textContent.includes('Modes')).click(); }); await p.waitForTimeout(400); await shot('m_modes');
} else if (PART === '3') {
const big = (h, a, b) => `const g=__g;Object.assign(g.S,{tut:1,stage:1500,hero:'${h}',team:['${a}','${b}'],heroes:{${h}:120,${a}:60,${b}:60},stars:{${h}:12},mast:{${h}:60000,${a}:9000},crumbs:{c_ghiaccio:12},crumb:'c_ghiaccio',coins:5e8,gems:900,shards:400,tal:{atk:300,hp:300}});for(const k of ['pollicione','zanzara','blatta','semaforo','b_drago'])g.S.seen[k]=1,g.S.pop[k]=4000;`;
for (const [n, h, a, b] of [[243, 'lama', 'geco', 'topo'], [611, 'geco', 'grillo', 'cervo'], [1207, 'bisonte', 'lama', 'grillo'], [1455, 'cervo', 'topo', 'bisonte']]) await run('e' + n, 26, `{${big(h, a, b)}const d=g.stageDef(${n});d.dmgK*=.05;g.start(d)}`);
for (const b of ['b_drago', 'b_gorilla']) await run('f' + b, 9, `{${big('topo', 'lama', 'geco')}const d=g.stageDef(259);d.waves=[{boss:'${b}',groups:[['zanzara',3],['orsetto',2]]}];d.dmgK=.1;d.hpK*=4;g.start(d)}`);
await run('gweekly', 16, `{${big('grillo', 'cervo', 'bisonte')}g.start(g.modeDef('weekly',7,300))}`);
await p.reload(); await p.waitForFunction(() => window.__g); await p.evaluate(`{${big('lama', 'geco', 'topo')}['g_boccia','g_yoyo','g_pretzel','g_pinne','g_pluriball','g_scopino'].forEach((id,i)=>{g.S.gear.push({u:50+i,id,r:3+i,l:20+i});g.S.best[id]=4+i});g.S.sea.xp=900;g.S.wk.wins=14;document.querySelector('[data-close]')?.click();g.render()}`);
await p.evaluate(() => { for (let i = 0; i < 3; i++) __g.go('play'); }); await shot('h_play');
const open = async (t, n) => { await p.evaluate(t => { [...document.querySelectorAll('.side button')].find(b => b.textContent.includes(t)).click(); }, t); await shot(n); await p.evaluate(() => document.querySelector('[data-close]').click()); };
await open('Events', 'h_events'); await open('Book', 'h_book'); await open('Modes', 'h_modes'); await p.evaluate(() => __g.go('gear')); await shot('h_gear'); await p.evaluate(() => __g.go('heroes')); await shot('h_heroes');
} else {
const worlds = [[105, 'talpa', ['medusa', 'gallo']], [129, 'bradipo', ['cannolo', 'forbicina']], [147, 'gallo', ['talpa', 'polpo']], [168, 'cannolo', ['bradipo', 'lumaca']], [189, 'forbicina', ['medusa', 'talpa']]];
for (const [n, h, tm] of worlds) await run('w' + n, 30, `{const g=__g;Object.assign(g.S,{tut:1,stage:199,hero:'${h}',team:${JSON.stringify(tm)},heroes:{${h}:70,${tm[0]}:30,${tm[1]}:30},crumbs:{c_pisello:5,c_stella:3},crumb:'c_pisello',shards:300,coins:99999,tal:{atk:90,hp:90}});const d=g.stageDef(${n});g.start(d);for(const k of ['mine','soup','goose'])g.sim.sk[k]=3}`);
for (const n of [119, 139, 159, 179, 199]) await run('x' + n, 9, `{const g=__g;const d=g.stageDef(${n});d.waves=d.waves.slice(-1);d.dmgK=.1;g.start(d)}`);
await p.evaluate(() => { document.querySelector('.ic[aria-label="Pause"]').click(); [...document.querySelectorAll('button')].find(b => b.textContent === 'Leave run').click(); [...document.querySelectorAll('button')].find(b => b.textContent === 'Home').click(); __g.go('heroes'); }); await shot('y_heroes');
await p.evaluate(() => { document.querySelector('.sheet').scrollTop = 480; }); await shot('y_crumbs');
}
console.log('errors', errs); await b.close(); srv.close();

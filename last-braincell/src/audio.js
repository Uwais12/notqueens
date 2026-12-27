// Every sound and every note is synthesised here; no samples.
import { S } from './save.js';
let C, master, mus, sfx, noise, timer, step = 0, next = 0, world = null, tense = false; const last = {};
export function unlock() {
  if (C) { if (C.state !== 'running') C.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; C = new AC();
  master = C.createDynamicsCompressor(); master.connect(C.destination); mus = C.createGain(); mus.gain.value = .3; mus.connect(master); sfx = C.createGain(); sfx.gain.value = .5; sfx.connect(master);
  noise = C.createBuffer(1, C.sampleRate, C.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; timer = setInterval(tick, 50);
}
export const pause = p => C && (p ? C.suspend() : C.resume());
function tone(f, t, dur, { type = 'sine', to = f, v = .3, out = sfx, a = .004 } = {}) { const o = C.createOscillator(), g = C.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + .02); }
function hiss(t, dur, { f = 1200, q = 1, v = .3, out = sfx, type = 'bandpass', to = f } = {}) { const s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = noise; b.type = type; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + dur); b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * .5); s.stop(t + dur); }
const FX = {
  tap: t => { tone(620, t, .07, { to: 880, v: .2, type: 'triangle' }); }, shoot: t => tone(520 + Math.random() * 90, t, .07, { to: 220, v: .09, type: 'triangle' }),
  hit: t => { hiss(t, .05, { f: 1800 + Math.random() * 700, v: .13 }); }, crit: t => { tone(900, t, .12, { to: 1500, v: .13, type: 'square' }); hiss(t, .08, { f: 3000, v: .2 }); },
  pop: t => { const f = 260 + Math.random() * 220; tone(f, t, .11, { to: f * 2.6, v: .22 }); hiss(t, .07, { f: 900, v: .14 }); }, wall: t => { tone(150, t, .2, { to: 55, v: .45 }); hiss(t, .15, { f: 400, v: .3 }); },
  boom: t => { tone(130, t, .35, { to: 35, v: .5 }); hiss(t, .3, { f: 700, to: 120, v: .4, type: 'lowpass' }); }, zap: t => { tone(1500, t, .13, { to: 180, v: .11, type: 'sawtooth' }); hiss(t, .1, { f: 4500, v: .12 }); },
  freeze: t => [1400, 1900, 2500].forEach((f, i) => tone(f, t + i * .04, .3, { v: .1 })), horn: t => { tone(196, t, .5, { v: .2, type: 'sawtooth', to: 185 }); tone(294, t, .5, { v: .14, type: 'sawtooth', to: 280 }); },
  level: t => [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * .06, .22, { v: .18, type: 'triangle' })), pick: t => [784, 1175].forEach((f, i) => tone(f, t + i * .07, .2, { v: .2, type: 'triangle' })),
  ult: t => { hiss(t, .7, { f: 300, to: 5000, v: .35, q: 2 }); tone(110, t, .7, { to: 880, v: .25, type: 'sawtooth' }); tone(80, t + .55, .5, { to: 30, v: .6 }); }, fuse: t => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * .07, .5, { v: .16, type: 'triangle' })),
  coin: t => { tone(1180, t, .05, { v: .12, type: 'square' }); tone(1570, t + .05, .14, { v: .1, type: 'square' }); }, boss: t => { [82, 87, 123].forEach(f => tone(f, t, 1.2, { v: .22, type: 'sawtooth', to: f * .9 })); hiss(t, 1, { f: 200, v: .3 }); },
  win: t => [523, 523, 659, 784, 659, 1047].forEach((f, i) => tone(f, t + [0, .12, .24, .36, .5, .64][i], .35, { v: .22, type: 'triangle' })), lose: t => [392, 370, 349, 262].forEach((f, i) => tone(f, t + i * .22, .4, { v: .22, type: 'triangle', to: f * .94 })), no: t => tone(200, t, .16, { v: .2, type: 'square', to: 130 }),
};
export function play(n) { if (!C || !S.set.sfx || C.state !== 'running') return; const t = C.currentTime; if (t - (last[n] || 0) < (n === 'hit' || n === 'shoot' ? .045 : .03)) return; last[n] = t; FX[n]?.(t); }
export function music(w, boss = false) { world = w; tense = boss; }
// generative loop: seeded bass + melody from the world's own scale
function tick() {
  if (!C || C.state !== 'running') return; if (!S.set.music || !world) { next = 0; return; } if (next < C.currentTime) next = C.currentTime + .05; const spb = 60 / (world.bpm * (tense ? 1.12 : 1)) / 4, hz = n => 440 * 2 ** ((n - 69) / 12), sc = world.scale, deg = d => world.root + sc[((d % sc.length) + sc.length) % sc.length] + 12 * Math.floor(d / sc.length);
  while (next < C.currentTime + .2) {
    const s = step % 16, bar = Math.floor(step / 16) % 8, rootD = [0, 0, 3, 3, 1, 1, 4, 2][bar], h = n => { const x = Math.sin(n * 127.1 + world.root * 31.7) * 43758.5; return x - Math.floor(x); }, t = next + (s % 2 ? spb * .16 : 0);
    if (s % 4 === 0 || (tense && s % 4 === 2)) tone(120, t, .14, { to: 42, v: .5, out: mus }); if (s % 8 === 4) hiss(t, .11, { f: 1700, v: .3, out: mus }); if (s % 2 === 0 || tense) hiss(t, .03, { f: 7500, v: .1, out: mus, type: 'highpass' });
    if ([0, 3, 6, 8, 11, 14].includes(s)) tone(hz(deg(rootD) - 24), t, spb * 2, { type: 'triangle', v: .42, out: mus }); if (s % 8 === 2) [0, 2, 4].forEach(d => tone(hz(deg(rootD + d)), t, spb * 2.4, { type: 'sine', v: .1, out: mus }));
    const ph = (bar % 4 < 3 ? bar % 2 : 2) * 16 + s; if (h(ph) > (s % 2 ? .72 : .42)) tone(hz(deg(rootD + Math.floor(h(ph + 99) * 7)) + 12), t, spb * 1.7, { type: tense ? 'sawtooth' : 'square', v: tense ? .07 : .085, out: mus });
    step++; next += spb;
  }
}

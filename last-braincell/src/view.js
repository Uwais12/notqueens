// Three.js view: world dioramas, procedural character animation, particles, camera.
import * as THREE from 'three';
import { PACK, Stage3D, studio, toyMaterial } from './models.js';
import { WORLDS, HEROES, ENEMIES } from './data.js';
import { HALF, HERO_Z, SPAWN } from './sim.js';
const V = new THREE.Vector3(), lerp = (a, b, t) => a + (b - a) * t, ease = t => 1 - (1 - t) ** 3, back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, col = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const SHOTCOL = { p_fork: '#ffe9b8', p_leaf: '#ff5a9a', p_drop: '#7fdcff', p_spark: '#fff07a', p_ice: '#c8f1ff', p_toast: '#ffa23d', p_plate: '#ffffff', p_meatball: '#ff4a2a' };
const POPCOL = { pollicione: '#ffb094', cetriolo: '#69d06a', piccione: '#f3c27a', budino: '#ffb0d6', granchio: '#ff4a58', riccio: '#c08aff', pecora: '#f4f8ff', valigia: '#36b8a8', fungo: '#ffc233', b_ippo: '#9fb2ea', b_papera: '#ffd21f', b_cozza: '#4652c0', b_cactus: '#ff7d2e', b_algo: '#d65bff' };

export class View {
  constructor(canvas) {
    const R = this.R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.02; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene(); studio(this.scene, R); this.cam = new THREE.PerspectiveCamera(46, 1, .1, 90); this.st = new Stage3D(this.scene);
    this.sun = new THREE.DirectionalLight('#fff', 2.5); this.sun.position.set(6, 13, 7); this.sun.castShadow = true; this.sun.shadow.mapSize.set(1536, 1536); Object.assign(this.sun.shadow.camera, { left: -8, right: 8, top: 13, bottom: -13, near: 1, far: 45 }); this.sun.shadow.bias = -.0008; this.sun.shadow.normalBias = .03; this.sun.target.position.set(0, 0, -5); this.scene.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight('#fff', '#8a7ab8', .75); this.scene.add(this.hemi);
    this.t = 0; this.shake = 0; this.parts = []; this.ghosts = []; this.arcs = []; this.rings = []; this.nums = []; this.hs = [0, 0, 0].map(() => ({ rec: 0, a: 0, stun: 0 })); this.px = 0; this.camP = new THREE.Vector3(0, 9, 9); this.camL = new THREE.Vector3(0, 0, -3); this.mode = 'home'; this.scrollV = 0; this.scroll = 0; this.intro = 0; this.ultFx = 0;
    this.buildParticles(); this.world(0); this.resize();
  }
  resize() { const w = innerWidth, h = innerHeight; this.R.setPixelRatio(Math.min(devicePixelRatio, this.lowQ ? 1.25 : 2)); this.R.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w / h < .62 ? 46 : w / h < 1 ? 42 : 40; this.cam.updateProjectionMatrix(); }
  buildParticles() {
    const N = this.PN = 700, g = new THREE.IcosahedronGeometry(1, 1), m = new THREE.MeshStandardMaterial({ roughness: .35 }); this.pm = new THREE.InstancedMesh(g, m, N); this.pm.frustumCulled = false; this.pm.setColorAt(0, new THREE.Color()); this.pm.count = 0; this.scene.add(this.pm);
    const g2 = new THREE.IcosahedronGeometry(1, 1), m2 = new THREE.MeshBasicMaterial({ transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false }); this.gm = new THREE.InstancedMesh(g2, m2, N); this.gm.frustumCulled = false; this.gm.setColorAt(0, new THREE.Color()); this.gm.count = 0; this.scene.add(this.gm);
    this.arcGeo = new THREE.BufferGeometry(); this.arcGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6000 * 3), 3).setUsage(THREE.DynamicDrawUsage)); this.arcMesh = new THREE.Mesh(this.arcGeo, new THREE.MeshBasicMaterial({ color: '#fff6a8', side: 2, transparent: true, depthWrite: false })); this.arcMesh.frustumCulled = false; this.scene.add(this.arcMesh);
    this.ringM = Array.from({ length: 14 }, () => { const r = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 48), new THREE.MeshBasicMaterial({ transparent: true, side: 2, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.visible = false; this.scene.add(r); return r; });
  }
  world(i) {
    if (this.wi === i) return; this.wi = i; const W = WORLDS[i]; if (this.ground) { this.scene.remove(this.ground); this.ground.material.map.dispose(); this.ground.geometry.dispose(); }
    this.scene.background = new THREE.Color(W.sky); this.scene.fog = new THREE.Fog(W.fog, 25, 50); this.sun.color.set(W.sun); this.hemi.color.set(W.sky).lerp(new THREE.Color('#fff'), .5); this.hemi.groundColor.set(W.g2); this.hemi.intensity = i === 4 ? .9 : .45;
    // painted ground: lawn bands, a scalloped path and scattered motifs, tiled so the feed can scroll for ever
    const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); let s = i * 99 + 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 8; k++) { x.fillStyle = k % 2 ? W.g1 : W.g2; x.fillRect(0, k * 128, 1024, 128); }
    const dot = (X, Y, R, f) => { x.fillStyle = f; for (const o of [-1024, 0, 1024]) { x.beginPath(); x.ellipse(X, Y + o, R, R * .8, 0, 0, 7); x.fill(); } };
    for (let k = 0; k < 260; k++) dot(r() * 1024, r() * 1024, 2 + r() * 7, k % 2 ? 'rgba(255,255,255,.16)' : 'rgba(30,0,60,.09)');
    const L = 312, Rr = 712; for (let k = 0; k < 16; k++) { dot(L + 6, k * 64 + 36, 45, 'rgba(40,10,70,.16)'); dot(Rr - 6, k * 64 + 36, 45, 'rgba(40,10,70,.16)'); } for (let k = 0; k < 16; k++) { dot(L + 6, k * 64 + 32, 40, W.path); dot(Rr - 6, k * 64 + 32, 40, W.path); } x.fillStyle = W.path; x.fillRect(L, 0, Rr - L, 1024);
    for (let k = 0; k < 8; k++) for (let q = 0; q < 4; q++) { x.fillStyle = (k + q) % 2 ? W.path2 : W.path; x.beginPath(); x.roundRect(L + 4 + q * 98, k * 128 + 5, 90, 118, 26); x.fill(); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(1, 4); tx.anisotropy = 8;
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(18, 72), new THREE.MeshStandardMaterial({ map: tx, roughness: .95, envMapIntensity: .12 })); this.ground.rotation.x = -Math.PI / 2; this.ground.position.z = -20; this.ground.receiveShadow = true; this.scene.add(this.ground);
    this.props = []; for (let k = 0; k < 26; k++) { const side = k % 2 ? 1 : -1; this.props.push({ m: W.prop[Math.floor(r() * 3)], x: side * (4.5 + r() * 2.6), z: -k * 1.7, s: .95 + r() * .9, ry: r() * .8 - .4 - side * .3, ph: r() * 6 }); }
  }
  burst(x, y, z, c, n, o = {}) { const C = col(c); for (let i = 0; i < n && this.parts.length < this.PN; i++) { const a = Math.random() * 6.28, v = (o.v || 4) * (.4 + Math.random() * .8); this.parts.push({ x, y, z, vx: Math.cos(a) * v, vy: (o.up ?? 4) * (.3 + Math.random()), vz: Math.sin(a) * v, s: (o.s || .11) * (.5 + Math.random()), c: C, t: 0, l: (o.l || .6) * (.7 + Math.random() * .6), g: o.g ?? 14, glow: o.glow }); } }
  ring(x, z, r, c, l = .45) { this.rings.push({ x, z, r, c, l, t: 0 }); }
  arc(x, y, z, x2, y2, z2, w = .07) { this.arcs.push({ p: [x, y, z, x2, y2, z2], t: .16, w, s: Math.random() * 99 }); }
  num(x, y, z, txt, cls) { if (this.nums.length < (cls ? 30 : 18)) this.nums.push({ x: x + (Math.random() - .5) * .5, y, z, txt, cls, t: 0 }); }
  /** Turn simulation events into juice. */
  events(sim, audio, hap, set) {
    const boomK = set.shake ? 1 : 0;
    for (const e of sim.ev) switch (e.type) {
      case 'shoot': { const h = this.hs[e.i + 1]; h.rec = 1; h.a = e.a; if (e.i < 0) audio.play('shoot'); break; }
      case 'hit': this.num(e.x, 1.2 + e.y, e.z, Math.round(e.dmg), e.crit ? 'crit' : e.dot ? 'dot' : ''); audio.play(e.crit ? 'crit' : 'hit'); break;
      case 'impact': this.burst(e.x, .7, e.z, SHOTCOL[e.m] || '#fff', 4, { v: 2.6, up: 2.4, s: .07, l: .35, glow: e.m === 'p_spark' || e.m === 'p_toast' }); break;
      case 'splash': this.ring(e.x, e.z, e.r, '#8fe3ff', .3); break;
      case 'die': { const E = e.e, b = E.boss || E.elite; this.ghosts.push({ e: E, t: 0, vx: (Math.random() - .5) * 3, vz: -2 - Math.random() * 2.5, sp: (Math.random() - .5) * 12 }); this.burst(E.x, .7 + E.y, E.z, POPCOL[E.id], b ? 46 : 11, { v: b ? 7 : 3.6, up: b ? 8 : 4.5, s: b ? .2 : .13 }); if (e.coins) for (let i = 0; i < Math.min(b ? 14 : 2, e.coins); i++) this.parts.length < this.PN && this.flyCoin(E.x, E.z); audio.play(b ? 'boom' : 'pop'); if (b) { this.shake = .5 * boomK; this.ring(E.x, E.z, 5, '#ffffff', .6); hap('heavy'); if (E.boss) this.slow = .9; } break; }
      case 'arc': this.arc(e.x, .8, e.z, e.x2, .8, e.z2); audio.play('zap'); break;
      case 'strike': this.arc(e.x + .8, 9, e.z - 1, e.x, .2, e.z, .15); this.burst(e.x, .4, e.z, '#fff07a', 8, { glow: 1, v: 4, s: .09 }); this.ring(e.x, e.z, .9, '#fff07a', .25); audio.play('zap'); break;
      case 'boom': this.burst(e.x, .4, e.z, SHOTCOL[e.m], 16, { v: 5, up: 5, s: .15 }); this.burst(e.x, .4, e.z, '#ffb347', 8, { v: 3, up: 3, glow: 1, s: .16, l: .35 }); this.ring(e.x, e.z, e.r, '#ffb26b', .35); this.shake = Math.max(this.shake, .16 * boomK); audio.play('boom'); break;
      case 'nova': this.ring(0, 0, 9, '#c8f1ff', .7); for (let i = -4; i < 5; i++) this.burst(i, .3, -1 - Math.random() * 3, '#dff6ff', 5, { up: 5, v: 2 }); audio.play('freeze'); break;
      case 'horn': audio.play('horn'); break; case 'heal': this.ring(e.x, e.z, 2.4, '#7dffb0', .6); break;
      case 'wall': this.shake = Math.max(this.shake, .2 * boomK); this.wallHit = 1; this.burst(e.x, .9, -.2, '#8f80ff', 7, { v: 3, up: 5 }); this.num(e.x, 1.6, 0, '-' + Math.round(e.d), 'bad'); audio.play('wall'); hap('medium'); break;
      case 'stun': this.hs[0].stun = 1; break; case 'snack': this.burst(e.x, 1, HERO_Z, '#ffe14f', 14, { glow: 1, up: 5 }); audio.play('pick'); hap('light'); break;
      case 'ult': this.ultFx = 1; this.shake = .35 * boomK; this.ring(sim.x, HERO_Z, 8, '#ffd23f', .8); audio.play('ult'); hap('heavy'); break;
      case 'revive': this.ring(0, 0, 10, '#ffd21f', .9); audio.play('fuse'); break; case 'level': audio.play('level'); this.burst(sim.x, 1.2, HERO_Z, '#7dffc0', 18, { glow: 1, up: 6 }); break;
      case 'fuse': audio.play('fuse'); this.burst(0, 1, -2, '#ffd23f', 60, { v: 8, up: 9, glow: 1 }); hap('heavy'); break;
      case 'bossIntro': this.intro = 2.6; audio.play('boss'); break; case 'bossMove': this.ring(e.e.x, e.e.z, 2.6, e.k === 'charge' ? '#ff4f5e' : e.k === 'shell' ? '#7fe0ff' : '#ff9fe0', .6); break;
    }
  }
  flyCoin(x, z) { this.parts.push({ coin: 1, x, y: .6, z, vx: (Math.random() - .5) * 5, vy: 5 + Math.random() * 3, vz: (Math.random() - .5) * 4, t: 0, l: .95, g: 15, s: .85 }); }

  // ── character animation ── every pose is computed from walk phase, recoil, hits and mood
  heroPose(id, o) {
    const { t, move = 0, rec = 0, stun = 0, joy = 0 } = o, w = Math.sin(t * 13) * Math.min(1, Math.abs(move) * 1.6), br = Math.sin(t * 2.6), P = { legL: { rx: w * .8 }, legR: { rx: -w * .8 }, armL: { rx: -w * .6 + joy * -2.5, rz: -.05 - joy * .35 + br * .04 }, armR: { rx: w * .3 - rec * .5 + joy * -2.3, rz: joy * .3, z: -rec * .14 }, body: { y: Math.abs(w) * .05 + br * .008, rx: -rec * .1, rz: -move * .12 }, head: { y: Math.abs(w) * .07 + br * .016 + rec * .05, rx: -rec * .16 + br * .03, rz: -move * .18 + Math.sin(t * 1.3) * .04 }, tail: { ry: Math.sin(t * 6) * .35, rx: br * .1 } };
    if (id === 'radicchia') { P.armL.rz = -rec * .9 - br * .06 - joy; P.armR.rz = rec * .9 + br * .06 + joy; P.armL.rx = P.armR.rx = 0; } if (id === 'polpo') { P.head.y += rec * .1; P.head.ry = t * .5 + rec; P.body.y = br * .02; } if (id === 'lumaca') { P.body.y = 0; P.head.y = br * .02 + rec * .1; } if (id === 'volpe') P.head.y += rec * .14; if (id === 'frigo') { P.armL.rz = -.1 - rec * .7 - Math.abs(w) * .3 - joy * 1.4; P.armR.rz = .1 + rec * .7 + Math.abs(w) * .3 + joy * 1.4; P.armL.rx = P.armR.rx = 0; }
    if (stun) { P.head.rz = Math.sin(t * 22) * .25; } return { pose: P, sy: 1 + br * .012 - rec * .07 + joy * Math.abs(Math.sin(t * 8)) * .07, sx: 1 - br * .008 + rec * .05, sz: 1 + rec * .05, y: joy * Math.abs(Math.sin(t * 8)) * .4 };
  }
  foePose(e, t) {
    const k = e.frz > 0 ? 0 : 1, sp = 6.5 + e.spd * 3.2, p = e.t * sp * (e.haste > 1 ? 1.3 : 1), w = Math.sin(p) * k, a = e.atkT || 0, o = { pose: { legL: { rx: w * .85 }, legR: { rx: -w * .85 }, armL: { rx: -w * .7 - a * 1.8 }, armR: { rx: w * .35 - a * 1.8 }, body: { y: Math.abs(w) * .06, rx: a * .5, rz: Math.cos(p) * .06 * k }, head: { y: Math.abs(Math.cos(p)) * .04, rx: a * .4 + Math.sin(p * 2) * .04 }, spin: { rx: 0 } }, y: 0, sx: 1, sy: 1, ry: 0 }, P = o.pose, id = e.id;
    if (id === 'piccione') { const f = Math.sin(e.t * 20) * k; P.wingL = { rz: -f * .75 }; P.wingR = { rz: f * .75 }; o.y = Math.sin(e.t * 20 + 1.5) * .06 + Math.sin(e.t * 3) * .12; P.body = { rx: a * .8 }; }
    if (id === 'cetriolo') { P.spin.rx = e.t * 14; P.body = { rx: e.z > -8 ? .38 : .1, rz: Math.sin(e.t * 5) * .14 }; P.armL = { rz: -1.1 + Math.sin(e.t * 9) * .4 }; P.armR = { rz: 1.1 + Math.sin(e.t * 9 + 1) * .4 }; }
    if (id === 'budino') { const j = Math.sin(e.t * 8) * k; o.y = Math.max(0, j) * .35; o.sy = 1 + j * .16; o.sx = 1 - j * .11; P.body = { rz: Math.sin(e.t * 8 + 1) * .08, rx: a * .4 }; }
    if (id === 'granchio') { P.legL = { rz: w * .28, y: Math.max(0, w) * .06 }; P.legR = { rz: w * .28, y: Math.max(0, -w) * .06 }; P.armL = { rz: Math.sin(e.t * 7) * .25 - a, rx: -a }; P.armR = { rz: Math.sin(e.t * 7 + 2) * .25 + a, rx: -a }; P.body = { rz: Math.sin(e.t * 26) * .035, y: Math.abs(w) * .05 }; }
    if (id === 'pecora') { o.y = Math.sin(e.t * 2.4) * .16; P.body = { rz: Math.sin(e.t * 1.8) * .1, rx: a * .5 }; o.sx = 1 + Math.sin(e.t * 4) * .03; } if (id === 'riccio') P.body.rx = -a * .7; if (id === 'fungo') { P.armR = { rx: -.3 + Math.sin(e.t * 5) * .15 }; P.body.rx = Math.sin(e.t * 5) * .08; }
    if (e.boss) { const act = e.act ? 1 : 0; P.head.rx = act * Math.sin(t * 16) * .14; P.armL.rx = -w * .6 - act * 2.2; P.armR.rx = w * .4 - act * 2.2; if (id === 'b_papera') P.spin = { rz: e.t * (act ? 9 : 2.4) }; if (id === 'b_algo') { P.spin = { ry: e.t * (act ? 5 : 1.2) }; o.y = .25 + Math.sin(e.t * 2) * .18; } if (id === 'b_ippo') o.sx = 1 + Math.sin(e.t * 30) * (act ? .035 : .008); if (id === 'b_cozza') P.head.rx = e.sh > 0 ? .75 : -.1 + Math.sin(e.t * 4) * .08; if (e.act === 'charge') P.body.rx = e.actT > .9 ? -.25 : .35; }
    const age = e.t0 === undefined ? (e.t0 = t, 0) : t - e.t0; if (age < .4) o.pop = Math.max(.01, back(age / .4)); o.sy *= 1 - e.hit * .16; o.sx *= 1 + e.hit * .12; return o;
  }
  drawFoe(e, t) {
    const o = this.foePose(e, t), s = e.s * (o.pop ?? 1); let tint = null; if (e.hit > .55) tint = [1, 1, 1, (e.hit - .5) * 1.1]; else if (e.frz > 0) tint = [.45, .8, 1, .55]; else if (e.sh > 0) tint = [.3, .9, 1, .35 + Math.sin(t * 9) * .12]; else if (e.burnT > 0) tint = [1, .35, .05, .22 + Math.sin(t * 18) * .1]; else if (e.slow > 0) tint = [.4, .75, 1, .28]; else if (e.elite) tint = [1, .72, .1, .16 + Math.sin(t * 5) * .08]; else if (e.haste > 1) tint = [1, .3, .3, .16];
    this.st.draw(e.id, { x: e.x, y: e.y + o.y, z: e.z, s, sx: o.sx, sz: o.sx, sy: o.sy, ry: Math.sin(e.t * 2) * .08 + (e.d.zig ? .1 : 0), pose: o.pose, tint }); if (e.frz > 0) this.st.draw('s_ice', { x: e.x + .1, z: e.z + e.r * .8, s: .4 * e.s, y: 0 }); if (e.burnT > 0 && Math.random() < .3) this.burst(e.x, .6 + e.y, e.z, '#ff8a2a', 1, { v: .6, up: 2.5, g: -2, glow: 1, s: .1, l: .5 });
  }
  scenery(dt) {
    this.scroll += this.scrollV * dt; this.ground.material.map.offset.y = this.scroll / 18; for (const p of this.props) { let z = (p.z + this.scroll) % 44; if (z > 0) z -= 44; z += 6; if (z > 2.4 && this.mode === 'run') continue; const sw = Math.sin(this.t * 1.6 + p.ph); this.st.draw(p.m, { x: p.x, z, s: p.s, ry: p.ry, rz: p.m === 's_rock' ? 0 : sw * .035, sy: 1 + sw * .015 }); }
  }
  frame(dt, sim, home) {
    this.t += dt; const t = this.t, S = this.st; S.begin(); this.scene.children; let cx, cy, cz, lx, ly, lz;
    this.scrollV = lerp(this.scrollV, home ? .9 : sim && sim.state === 'run' ? .35 : 0, Math.min(1, dt * 3)); this.scenery(dt);
    if (sim) {
      this.mode = 'run'; const mv = Math.max(-1, Math.min(1, (sim.x - this.px) / Math.max(dt, .001) / 7)); this.px = sim.x; this.mv = lerp(this.mv || 0, mv, Math.min(1, dt * 14)); this.wallHit = Math.max(0, (this.wallHit || 0) - dt * 4); const f = sim.hp / sim.maxHp, wj = this.wallHit * Math.sin(t * 60) * .05;
      for (let i = -1; i <= 1; i++) S.draw('wall', { x: i * 2.5 + wj, z: 0, s: .87, sy: .95 - this.wallHit * .05, tint: f < .3 ? [1, .1, .1, .22 + Math.sin(t * 8) * .14] : this.wallHit > .5 ? [1, 1, 1, .3] : null }); for (const x of [-3.75, 3.75]) S.draw('tower', { x, z: .25, s: .95, sy: 1 + Math.sin(t * 3 + x) * .012 });
      const joy = sim.state === 'won' ? 1 : 0, H = (id, i, x, z, s, m) => { const h = this.hs[i]; h.rec = Math.max(0, h.rec - dt * 6); h.stun = Math.max(0, h.stun - dt); const o = this.heroPose(id, { t: t + i, move: m, rec: ease(h.rec), stun: h.stun, joy }); h.ry = lerp(h.ry ?? Math.PI, joy ? Math.PI * 2 : Math.PI - h.a, Math.min(1, dt * 10)); S.draw(id, { ...o, x, y: .1 + o.y, z, s, ry: h.ry, tint: h.stun > 0 ? [1, .3, .3, .3] : this.ultFx > 0 && !i ? [1, .85, .3, this.ultFx * .6] : null }); };
      H(sim.hero, 0, sim.x, HERO_Z + .15, 1.12, this.mv); sim.team.forEach((id, i) => H(id, i + 1, (i ? 1 : -1) * 2.3, HERO_Z + 1.15, .85, 0));
      const nd = sim.sk.drone || 0; for (let i = 0; i < nd; i++) S.draw('p_drone', { x: sim.x + (i % 2 ? 1 : -1) * (1 + Math.floor(i / 2) * .8), y: 1.7 + Math.sin(t * 3 + i) * .14, z: HERO_Z + .1, s: 1.1, ry: Math.PI, rz: -this.mv * .4, pose: { spin: { ry: t * 40 } } });
      for (const e of sim.foes) this.drawFoe(e, t);
      for (const s of sim.shots) { S.draw(s.m, { x: s.x, y: s.y, z: s.z, s: s.s * 1.25, ry: s.spin || s.m === 'p_leaf' || s.m === 'p_spark' ? t * 16 : Math.PI - s.a, rx: s.m === 'p_toast' || s.m === 'p_ice' ? t * 11 : 0 }); if (Math.random() < .35 && this.parts.length < 420) this.parts.push({ x: s.x, y: s.y, z: s.z, vx: 0, vy: .3, vz: 0, s: .055 * s.s, c: col(SHOTCOL[s.m] || '#fff'), t: 0, l: .28, g: 0, glow: 1 }); }
      for (const f of sim.falls) { if (f.t < .8) { S.draw(f.m, { x: f.x + f.t * 1.5, y: f.t * 13 + .3, z: f.z, s: f.s, rx: t * 5, rz: t * 3 }); } } this.marks(sim, t);
      for (const b of sim.bolts) if (b.d <= 0) S.draw(b.m, { x: b.x, y: .75, z: b.z, s: b.m === 's_rock' ? .55 : b.s, ry: 0, rx: b.m === 's_rock' ? t * 7 : 0, tint: b.m === 'p_drop' ? [1, .15, .5, .5] : null });
      for (const s of sim.snacks) { const fl = s.wait > 4 && Math.sin(t * 24) > 0; if (!fl) S.draw(s.k, { x: s.x, y: .95 + Math.sin(t * 4 + s.u) * .14, z: s.z, s: 1.25, ry: Math.sin(t * 2.4) * .8 }); }
      const B = sim.foes.find(e => e.boss); this.intro = Math.max(0, this.intro - dt); const k = B && this.intro > 0 ? Math.min(1, Math.min(this.intro * 1.6, (2.6 - this.intro) * 2)) : 0, wide = Math.max(0, .46 - this.cam.aspect) * 22;
      cx = sim.x * .1; cy = 12.2 + wide; cz = 11 + wide * .8; lx = sim.x * .07; ly = 0; lz = -5.7; if (k) { const q = ease(k); cx = lerp(cx, B.x + 1.2, q * .8); cy = lerp(cy, 4, q * .8); cz = lerp(cz, B.z + 7.5, q * .8); lx = lerp(lx, B.x, q); ly = 1.3 * q; lz = lerp(lz, B.z, q); }
    } else if (home) {
      this.mode = 'home'; const id = home.hero, big = home.tab === 'heroes'; const jy = home.joy > 0 ? 1 : 0, o = this.heroPose(id, { t, joy: jy }); if (home.chest) { const c = home.chest, q = c.open ? Math.min(1, (c.k = (c.k || 0) + dt * 2.6)) : 0; S.draw('chest', { x: 0, y: c.open ? 0 : Math.abs(Math.sin(t * 9)) * .13, z: 0, s: 1.5, rz: c.open ? 0 : Math.sin(t * 27) * .05, pose: { head: { rx: -back(q) * 1.5 } } }); if (c.open && Math.random() < .5) this.burst(0, 1.1, 0, ['#ffd23f', '#ff4f8b', '#7fe0ff'][Math.floor(Math.random() * 3)], 2, { glow: 1, up: 8, v: 2 }); }
      else { S.draw(id, { ...o, y: o.y, z: 0, s: 1.6, ry: home.ry || Math.sin(t * .6) * .25, tint: home.locked ? [.1, .04, .22, .82] : null }); if (!big) { home.team.forEach((h, i) => S.draw(h, { ...this.heroPose(h, { t: t + 2 + i }), x: i ? 1.55 : -1.55, y: 0, z: -.5, s: 1.05, ry: i ? -.3 : .3 })); const ids = WORLDS[this.wi].foes; for (let i = 0; i < 9; i++) { const f = this.ex?.[i] || ((this.ex ||= [])[i] = { t: i * 1.7, hit: 0 }); const en = ENEMIES[ids[i % ids.length]]; f.t += dt; Object.assign(f, { id: ids[i % ids.length], d: en, spd: en.spd, s: .8, y: en.fly || 0, r: .4 }); f.x = ((i * 1.9 + Math.sin(f.t * .3) * .8) % 8) - 4; f.z = -7 - (i % 3) * 2.1; this.drawFoe(f, t); } } }
      cx = 0; cy = big ? 2 : 3; cz = big ? 9 : 10.2; cz = cz + Math.max(0, .5 - this.cam.aspect) * 7; lx = 0; ly = big ? -1.15 : home.chest ? .6 : .55; lz = 0;
    }
    const cs = 1 - Math.exp(-dt * (this.intro > 0 ? 5 : 7)); this.camP.lerp(V.set(cx, cy, cz), cs); this.camL.lerp(V.set(lx, ly, lz), cs); this.shake = Math.max(0, this.shake - dt * 1.1); this.ultFx = Math.max(0, this.ultFx - dt * 1.4); const q = this.shake; this.cam.position.copy(this.camP).add(V.set((Math.random() - .5) * q, (Math.random() - .5) * q, 0)); this.cam.lookAt(this.camL);
    this.fx(dt); S.end(); this.R.render(this.scene, this.cam);
  }
  marks(sim, t) { // ground warnings so incoming attacks are always readable
    this.mk = 0; for (const b of sim.bolts) if (b.tx !== undefined) this.mark(b.x + b.vx * ((HERO_Z - b.z) / b.vz), HERO_Z - .9, .5, '#ff2f55', .5 + Math.sin(t * 14) * .25); for (const f of sim.falls) if (f.t < .8) this.mark(f.x, f.z, f.r * (1 - f.t * .6), '#ffffff', .35); for (const w of sim.waves) if (w.z < 0) { this.mark(0, w.z + 2.2, 4.4, '#ffd23f', .7); } for (let i = this.mk; i < (this.mm || []).length; i++) this.mm[i].visible = false;
  }
  mark(x, z, r, c, o) { this.mm ||= []; let m = this.mm[this.mk]; if (!m) { m = new THREE.Mesh(new THREE.RingGeometry(.78, 1, 40), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; this.scene.add(m); this.mm.push(m); } this.mk++; m.visible = true; m.position.set(x, .06, z); m.scale.setScalar(r); m.material.color.set(c); m.material.opacity = o; }
  clearRun() { this.parts = []; this.ghosts = []; this.nums = []; this.arcs = []; this.rings = []; this.intro = 0; for (const m of this.mm || []) m.visible = false; this.hs.forEach(h => { h.a = 0; h.stun = 0; }); }
  fx(dt) {
    const m = new THREE.Matrix4(), c = new THREE.Color(); let a = 0, b = 0; const z3 = new THREE.Quaternion();
    this.ghosts = this.ghosts.filter(g => (g.t += dt) < .5); for (const g of this.ghosts) { const e = g.e, k = g.t / .5; this.st.draw(e.id, { x: e.x + g.vx * g.t, y: e.y + 3.4 * k - 3 * k * k, z: e.z + g.vz * g.t, s: Math.max(.01, e.s * (1 + .25 * Math.sin(k * 3.1)) * (1 - k ** 3)), rx: -k * 2, rz: g.sp * g.t, tint: [1, 1, 1, .5 * (1 - k)] }); }
    this.parts = this.parts.filter(p => (p.t += dt) < p.l); for (const p of this.parts) { p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .06 && p.g > 0) { p.y = .06; p.vy *= -.45; p.vx *= .7; p.vz *= .7; } if (p.coin) { this.st.draw('coin', { x: p.x, y: p.y + .1, z: p.z, s: p.s, ry: p.t * 12 }); continue; } const s = p.s * (1 - (p.t / p.l) ** 2); m.compose(V.set(p.x, p.y, p.z), z3, new THREE.Vector3(s, s, s)); const M = p.glow ? this.gm : this.pm, i = p.glow ? b++ : a++; M.setMatrixAt(i, m); M.setColorAt(i, c.setRGB(...p.c)); }
    this.pm.count = a; this.gm.count = b; for (const M of [this.pm, this.gm]) { M.instanceMatrix.needsUpdate = true; M.instanceColor.needsUpdate = true; }
    const P = this.arcGeo.attributes.position; let n = 0; this.arcs = this.arcs.filter(q => (q.t -= dt) > 0); for (const A of this.arcs) { const [x, y, z, X, Y, Z] = A.p, N = 7; let pr = null; for (let i = 0; i <= N && n < 5900; i++) { const k = i / N, j = i && i < N ? .28 : 0, q = [lerp(x, X, k) + (Math.random() - .5) * j * 2, lerp(y, Y, k) + (Math.random() - .5) * j, lerp(z, Z, k) + (Math.random() - .5) * j], w = A.w * (A.t / .16 + .3); if (pr) { const v = [[pr[0] - w, pr[1], pr[2]], [pr[0] + w, pr[1], pr[2] + w], [q[0] - w, q[1], q[2]], [q[0] + w, q[1], q[2] + w]]; for (const o of [0, 1, 2, 1, 3, 2]) P.setXYZ(n++, ...v[o]); } pr = q; } } this.arcGeo.setDrawRange(0, n); P.needsUpdate = true;
    this.rings = this.rings.filter(r => (r.t += dt) < r.l); this.ringM.forEach((M, i) => { const r = this.rings[i]; M.visible = !!r; if (r) { const k = r.t / r.l; M.position.set(r.x, .08, r.z); M.scale.setScalar(Math.max(.01, r.r * ease(k))); M.material.color.set(r.c); M.material.opacity = .85 * (1 - k); } });
  }
  project(x, y, z) { V.set(x, y, z).project(this.cam); return [(V.x + 1) / 2 * innerWidth, (1 - V.y) / 2 * innerHeight, V.z]; }
  /** Photographs every model once so menu icons are the real 3D sculpts. */
  icons(size = 144) {
    const out = {}, R = this.R, s = new THREE.Scene(), pr = R.getPixelRatio(); s.environment = this.scene.environment; const l = new THREE.DirectionalLight('#fff3e0', 2.6); l.position.set(3, 6, 6); s.add(l, new THREE.HemisphereLight('#fff', '#b8a8e8', .9)); const mat = toyMaterial(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 60), old = new THREE.Vector2(); R.getSize(old); R.setPixelRatio(1); R.setSize(size, size, false); R.setClearColor(0, 0); const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
    for (const n in PACK) { const g = new THREE.Group(), box = new THREE.Box3(); for (const k in PACK[n]) { const p = PACK[n][k], me = new THREE.Mesh(p.geo, mat); me.position.copy(p.pivot); g.add(me); } const flat = /^(g_|i_|coin|gem|bolt|shard)/.test(n); g.rotation.set(flat ? .12 : 0, flat ? -.28 : .42, 0); if (/^p_(fork|leaf|plate|toast|spark|spike)/.test(n)) g.rotation.set(.95, .6, 0); g.updateMatrixWorld(true); box.setFromObject(g, true); const ce = box.getCenter(new THREE.Vector3()), z = box.getSize(new THREE.Vector3()), h = Math.max(z.x, z.y) * .54; cam.left = -h; cam.right = h; cam.top = h; cam.bottom = -h; cam.updateProjectionMatrix(); cam.position.set(ce.x, ce.y + 3, ce.z + 20); cam.lookAt(ce); s.add(g); R.render(s, cam); x.clearRect(0, 0, size, size); x.drawImage(R.domElement, 0, 0, size, size); out[n] = c.toDataURL(); s.remove(g); }
    R.setPixelRatio(pr); R.setSize(old.x, old.y, false); return out;
  }
}

// Loads the sculpted model pack and draws every creature through instanced meshes:
// one draw call per model part, however many are on screen.
import * as THREE from 'three';
export const PACK = {};
const uniforms = { uTime: { value: 0 } };

export function toyMaterial(opts = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, envMapIntensity: .75, ...opts });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float gloss; attribute vec4 fx; varying float vGloss; varying vec4 vFx;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGloss=gloss; vFx=fx;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGloss; varying vec4 vFx;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.82,.1,vGloss);')
      // fx.rgb = tint, fx.a = strength; plus a soft rim so silhouettes pop off the ground
      .replace('#include <opaque_fragment>', `
        float rim = pow(1.-saturate(dot(normalize(vViewPosition), normal)), 3.);
        outgoingLight += rim*(diffuseColor.rgb*.55+vec3(.10,.08,.16));
        outgoingLight = mix(outgoingLight, vFx.rgb, vFx.a);
        #include <opaque_fragment>`);
  };
  return m;
}
export async function loadPack(base = './', onProgress = () => {}) {
  const man = await (await fetch(base + 'models.json')).json();
  const buf = await (await fetch(base + 'models.bin')).arrayBuffer();
  for (const [name, parts] of Object.entries(man)) {
    PACK[name] = {};
    for (const [part, d] of Object.entries(parts)) {
      const g = new THREE.BufferGeometry(), n = d.v;
      const src = new Int16Array(buf, d.o[0], n * 3), pos = new Float32Array(n * 3);
      for (let i = 0; i < pos.length; i++) pos[i] = src[i] / 32767 * d.s;
      const rgba = new Uint8Array(buf, d.o[2], n * 4), col = new Float32Array(n * 3), gl = new Float32Array(n);
      for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) col[i * 3 + j] = Math.pow(rgba[i * 4 + j] / 255, 2.2); gl[i] = rgba[i * 4 + 3] / 255; }
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf, d.o[1], n * 3), 3, true));
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      g.setAttribute('gloss', new THREE.BufferAttribute(gl, 1));
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, d.o[3], d.i), 1));
      g.setAttribute('fx', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); // neutral tint when drawn outside the instancer
      g.computeBoundingSphere();
      PACK[name][part] = { geo: g, pivot: new THREE.Vector3(...d.p) };
    }
  }
  onProgress(1);
}

const ZERO = { x: 0, y: 0, z: 0 }, _e = new THREE.Euler(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _m = new THREE.Matrix4(), _root = new THREE.Matrix4();
export class Stage3D {
  constructor(scene) { this.scene = scene; this.pools = {}; this.mat = toyMaterial(); }
  pool(name) {
    if (this.pools[name]) return this.pools[name];
    const parts = {};
    for (const k in PACK[name]) parts[k] = this.make(PACK[name][k], 16);
    return this.pools[name] = { parts, n: 0 };
  }
  make(src, cap) {
    const geo = src.geo.clone(); // attributes are shared by reference semantics below
    for (const a in src.geo.attributes) geo.setAttribute(a, src.geo.attributes[a]);
    geo.setIndex(src.geo.index);
    const fx = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); fx.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('fx', fx);
    const mesh = new THREE.InstancedMesh(geo, this.mat, cap); mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.scene.add(mesh); return { mesh, fx, cap, src };
  }
  begin() { for (const k in this.pools) this.pools[k].n = 0; }
  /** o: {x,y,z, ry, rx, rz, s, sx, sy, sz, pose:{part:{x,y,z,rx,ry,rz,s}}, tint:[r,g,b,a]} */
  draw(name, o) {
    const pool = this.pool(name), i = pool.n++, s = o.s ?? 1;
    _root.compose(_p.set(o.x || 0, o.y || 0, o.z || 0), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), _s.set(s * (o.sx ?? 1), s * (o.sy ?? 1), s * (o.sz ?? 1)));
    for (const k in pool.parts) {
      let P = pool.parts[k];
      if (i >= P.cap) { // grow
        const old = P, nu = this.make(P.src, P.cap * 2); nu.mesh.instanceMatrix.array.set(old.mesh.instanceMatrix.array); nu.fx.array.set(old.fx.array);
        this.scene.remove(old.mesh); old.mesh.dispose(); P = pool.parts[k] = nu;
      }
      const a = o.pose?.[k] || ZERO, pv = P.src.pivot, ps = a.s ?? 1;
      _m.compose(_p.set(pv.x + (a.x || 0), pv.y + (a.y || 0), pv.z + (a.z || 0)), _q.setFromEuler(_e.set(a.rx || 0, a.ry || 0, a.rz || 0, 'YXZ')), _s.set(ps, ps, ps)).premultiply(_root);
      P.mesh.setMatrixAt(i, _m);
      const t = o.tint; P.fx.setXYZW(i, t ? t[0] : 0, t ? t[1] : 0, t ? t[2] : 0, t ? t[3] : 0);
    }
  }
  end() {
    for (const k in this.pools) { const p = this.pools[k]; for (const q in p.parts) { const P = p.parts[q]; P.mesh.count = p.n; P.mesh.visible = p.n > 0; if (p.n) { P.mesh.instanceMatrix.needsUpdate = true; P.fx.needsUpdate = true; } } }
  }
}
export function studio(scene, renderer) {
  // Hand-built soft-box environment so glossy vinyl gets proper reflections without any HDR download.
  const env = new THREE.Scene(); env.background = new THREE.Color('#5a5688');
  const box = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  box('#fff4dd', 7, 3, 7, 3, 4, 4); box('#bfe0ff', 3, -6, 3, 2, 3, 6); box('#ff9fe0', 2, 5, 1, -5, 4, 4); box('#7a5ad8', .8, 0, -5, 0, 14, 14);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .03).texture;
}

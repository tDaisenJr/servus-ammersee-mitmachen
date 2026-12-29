// Baukasten: alles besteht aus einfachen, eingefärbten Körpern.
const T = THREE, uSnow = { value: 0 }, uWind = { value: 0 };
function schnee(m, wind) { // Schnee liegt auf allem, was nach oben zeigt
  m.onBeforeCompile = s => {
    s.uniforms.uSnow = uSnow; s.uniforms.uWind = uWind;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vUp; uniform float uWind;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vUp = normalize((modelMatrix*instanceMatrix*vec4(normal,0.)).xyz).y;
        ${wind ? 'float wy=max(0.,position.y); transformed.x += sin(uWind*1.6+instanceMatrix[3].x*.13+instanceMatrix[3].z*.09)*wy*' + wind + ';' : ''}
      #else
        vUp = normalize((modelMatrix*vec4(normal,0.)).xyz).y;
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vUp; uniform float uSnow;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86,.91,.97), uSnow*smoothstep(.35,.62,vUp)*.93);');
  };
  m.customProgramCacheKey = () => 'schnee' + (wind || 0);
  return m;
}
const MAT = schnee(new T.MeshLambertMaterial({ vertexColors: true }));
const MATP = new T.MeshLambertMaterial({ vertexColors: true }); // Figuren, Autos: ohne Schnee
const MATT = schnee(new T.MeshLambertMaterial({ vertexColors: true }), .012);
const GLOW = new T.MeshBasicMaterial({ color: 0x7d99ad });
const COL = {}; const col = c => COL[c] || (COL[c] = new T.Color(c));
/* Gemaltes Bild erst dann malen, wenn die Grafikkarte es wirklich braucht, und danach wieder loslassen. Wird es noch einmal gebraucht, malt es sich neu */
function spaetTex(w, h, mal) { const t = new T.Texture(), q = t.source; let c = null; Object.defineProperty(q, 'data', { configurable: true, enumerable: true, get() { if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; mal(c.getContext('2d')); } return c; }, set(v) { c = v; } }); t.onUpdate = () => { c = null; }; t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; }
const GEO = {}; const geo = (k, f) => GEO[k] || (GEO[k] = (g => g.index ? g.toNonIndexed() : g)(f()));
const prism = () => { const g = new T.BufferGeometry(), v = [], t = (...q) => q.forEach(i => v.push(...[[-.5, 0, -.5], [.5, 0, -.5], [0, 1, -.5], [-.5, 0, .5], [.5, 0, .5], [0, 1, .5]][i])); t(3, 4, 5); t(1, 0, 2); t(0, 3, 5); t(0, 5, 2); t(4, 1, 2); t(4, 2, 5); t(0, 1, 4); t(0, 4, 3); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; };
// Doppelte Eckpunkte einer Grundform nur einmal: u = benutzte Punkte, x = Dreiecke
const ECKEN = new WeakMap(), farbF = a => new T.BufferAttribute(Float32Array.from(a.array, q => a.normalized ? q / 65535 : q), 3);
function bauEck(g) { let U = ECKEN.get(g); if (U) return U; const P = g.attributes.position, N = g.attributes.normal, I = g.index, n = I ? I.count : P.count, u = [], x = [], M = new Map(); for (let j = 0; j < n; j++) { const i = I ? I.getX(j) : j, k = `${Math.round(P.getX(i) * 1e5)},${Math.round(P.getY(i) * 1e5)},${Math.round(P.getZ(i) * 1e5)},${Math.round(N.getX(i) * 99)},${Math.round(N.getY(i) * 99)},${Math.round(N.getZ(i) * 99)}`; let e = M.get(k); if (e === undefined) { M.set(k, e = u.length); u.push(i); } x.push(e); } U = { u, x }; ECKEN.set(g, U); return U; }
class Bau {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.base = new T.Matrix4(); this.m = new T.Matrix4(); this.l = new T.Matrix4(); this.e = new T.Euler(); this.q = new T.Quaternion(); }
  at(x, y, z, ry = 0, s = 1) { this.base.compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s)); return this; }
  add(g, c, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) {
    this.e.set(rx, ry, rz); this.l.compose(new T.Vector3(x, y, z), this.q.setFromEuler(this.e), new T.Vector3(sx, sy, sz)); this.m.multiplyMatrices(this.base, this.l); 
    const P = g.attributes.position, N = g.attributes.normal, k = col(c), v = Bau.v, nm = Bau.nm.getNormalMatrix(this.m), U = bauEck(g), o = this.p.length / 3, sp1 = this.m.determinant() < 0; void sp1; for (let j = 0; j < U.x.length; j++) this.i.push(o + U.x[j]);
    for (let j = 0; j < U.u.length; j++) { const i = U.u[j]; v.fromBufferAttribute(P, i).applyMatrix4(this.m); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(k.r, k.g, k.b); }
    return this;
  }
  box(c, x, y, z, w, h, d, rx, ry, rz) { return this.add(geo('b', () => new T.BoxGeometry(1, 1, 1)), c, x, y, z, w, h, d, rx, ry, rz); }
  roof(c, x, y, z, w, h, d, ry) { return this.add(geo('p', prism), c, x, y, z, w, h, d, 0, ry || 0); }
  cyl(c, x, y, z, r, h, r2 = r, seg = 10, rx, ry, rz) { const q = r2 / r; return this.add(geo('c' + q.toFixed(3) + seg, () => new T.CylinderGeometry(q, 1, 1, seg)), c, x, y, z, r, h, r, rx, ry, rz); }
  cone(c, x, y, z, r, h, seg = 8, rx, ry, rz) { return this.add(geo('k' + seg, () => new T.ConeGeometry(1, 1, seg)), c, x, y, z, r, h, r, rx, ry, rz); }
  ball(c, x, y, z, rx, ry = rx, rz = rx, d = 0) { return this.add(geo('s' + d, () => d ? new T.SphereGeometry(1, 14, 10) : new T.IcosahedronGeometry(1, 1)), c, x, y, z, rx, ry, rz); }
  geom() { // Eckpunkte geteilt, Normalen als Byte, Farben als 16 Bit: halber Speicher, gleiche Optik
    const g = new T.BufferGeometry(), L = this.n.length, n = new Int8Array(L), c = new Uint16Array(L), N = this.n, C = this.c; for (let j = 0; j < L; j++) { n[j] = Math.round(N[j] * 127); c[j] = Math.min(65535, Math.round(C[j] * 65535)); } g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3, true)); g.setAttribute('color', new T.BufferAttribute(c, 3, true)); g.setIndex(new T.BufferAttribute(L / 3 > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); g.computeBoundingSphere(); return g; }
  mesh(mat = MAT, cast = true) { const m = new T.Mesh(this.geom(), mat); m.castShadow = cast; m.receiveShadow = true; return m; }
}
Bau.v = new T.Vector3(); Bau.nm = new T.Matrix3();

/* ---------- Häuser ---------- */
const WAND = ['#fdf6e6', '#fff1d0', '#f9e3c4', '#f4efe2', '#fbe2b4', '#e9efe6', '#f8d9c8'], DACH = ['#b4472f', '#a63d2b', '#c25a3a', '#8e3a2c', '#7a4438'], LADEN = ['#3f7d4e', '#2f6690', '#a23b32', '#7a5130'], HOLZ = ['#8a5a34', '#77492a', '#a06d3f'];
const KAMIN = [];
function haus(b, g, r, w, d, h) { // Vorderseite +z, Giebel nach vorn wie im Oberland
  const pick = A => A[r() * A.length | 0], wand = pick(WAND), dach = pick(DACH), lad = pick(LADEN), holz = pick(HOLZ), f = Math.random;
  const og = h * .5, rh = w * .27, alp = r() < .72;
  b.box('#b9b0a0', 0, -1.4, 0, w + .3, 3.4, d + .3);
  b.box(wand, 0, h * .5, 0, w, h, d);
  if (alp) b.box(holz, 0, og + h * .25, 0, w + .12, h * .5, d + .12);
  b.roof(alp ? holz : wand, 0, h, 0, w, rh, d);
  const L = Math.hypot(w / 2 + 1, rh * (w / 2 + 1) / (w / 2)), an = Math.atan2(rh, w / 2);
  for (const s of [-1, 1]) b.box(dach, s * (w / 4 + .42), h + rh / 2 - .1, .15, L, .28, d + 2.2, 0, 0, -s * an);
  { const k = new T.Vector3(w * .22, h + rh * .95 + 1.3, -d * .2).applyMatrix4(b.base); KAMIN.push([k.x, k.y, k.z]); }
  b.box('#cdbfae', w * .22, h + rh * .95, -d * .2, .8, 1.8, .8).box(dach, w * .22, h + rh * .95 + 1, -d * .2, 1.1, .2, 1.1);
  b.box('#5d3b22', 0, 1.15, d / 2 + .06, 1.3, 2.3, .16); b.box('#e8c98d', 0, 2.5, d / 2 + .5, 2, .15, 1.1);
  const fen = (x, y, z, ry) => { const c = Math.cos(ry), s = Math.sin(ry), o = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
    let q = o(0, .05); b.box('#ffffff', q[0], y, q[1], 1.35, 1.5, .12, 0, ry); q = o(0, .13); g.box('#fff', q[0], y, q[1], 1.05, 1.2, .06, 0, ry);
    for (const k of [-1, 1]) { q = o(k * .98, .08); b.box(lad, q[0], y, q[1], .55, 1.45, .1, 0, ry); } };
  for (const x of [-w * .32, w * .32]) { fen(x, 1.75, d / 2, 0); fen(x, og + 1.75, d / 2, 0); fen(x, 1.75, -d / 2, Math.PI); }
  for (const z of [-d * .25, d * .25]) for (const s of [-1, 1]) { fen(s * w / 2, 1.75, z, s * Math.PI / 2); fen(s * w / 2, og + 1.75, z, s * Math.PI / 2); }
  if (alp) { b.box(holz, 0, og + .25, d / 2 + .75, w * .92, .18, 1.5); b.box('#6b4226', 0, og + .8, d / 2 + 1.45, w * .92, .75, .12);
    for (let x = -w * .4; x <= w * .4; x += .75) b.ball(r() < .6 ? '#e0353f' : '#ff8db0', x, og + 1.28, d / 2 + 1.55, .36, .28, .3); }
}
function zwiebel(b, x, y, z, r, c = '#4f8f7b') { b.ball(c, x, y + r * .95, z, r * 1.12, r, r * 1.12, 1).cone(c, x, y + r * 2.35, z, r * .62, r * 1.7, 12).cyl('#e8b93a', x, y + r * 3.5, z, r * .07, r * .9).box('#e8b93a', x, y + r * 3.6, z, r * .5, r * .08, r * .08); }
function kirche(b, g, { w = 9, d = 18, h = 8, t = 18, wand = '#fff5dc', dach = '#a8432e', zw = true, tr = 2.3 } = {}) {
  b.box('#b9b0a0', 0, -1.5, 0, w + .5, 3.4, d + .5).box(wand, 0, h / 2, 0, w, h, d).roof(dach, 0, h - .05, 0, w + 1.2, w * .62, d + 1);
  b.cyl(wand, 0, h / 2 - .2, -d / 2, w * .42, h - .4, w * .42, 12).cone(dach, 0, h + w * .12, -d / 2, w * .47, w * .32, 12);
  const z = d / 2 + tr * .4; b.box('#b9b0a0', 0, -1.5, z, tr * 2.2, 3.4, tr * 2.2).box(wand, 0, t / 2, z, tr * 2, t, tr * 2).box('#f1d9a6', 0, t * .72, z, tr * 2.2, .35, tr * 2.2).box('#f1d9a6', 0, t, z, tr * 2.3, .5, tr * 2.3);
  if (zw) zwiebel(b, 0, t, z, tr * 1.05); else b.add(geo('p4', () => new T.ConeGeometry(1, 1, 4, 1).rotateY(Math.PI / 4)), dach, 0, t + tr * 1.5, z, tr * 1.6, tr * 3, tr * 1.6).cyl('#e8b93a', 0, t + tr * 3.4, z, .08, 1.4);
  b.box('#5d3b22', 0, 1.5, z + tr + .05, 1.7, 3, .15);
  for (const s of [0, 1, 2, 3]) { const q = s * Math.PI / 2; b.cyl('#fff', Math.sin(q) * (tr + .05), t * .84, z + Math.cos(q) * (tr + .05), tr * .6, .12, tr * .6, 16, Math.PI / 2, 0, -q).box('#222', Math.sin(q) * (tr + .16), t * .84 + tr * .2, z + Math.cos(q) * (tr + .16), .14, tr * .45, .14); }
  for (let q = -d / 2 + 2.5; q < d / 2 - 1; q += 3.4) for (const s of [-1, 1]) g.box('#fff', s * (w / 2 + .03), h * .55, q, .1, h * .45, 1.1).cyl('#fff', s * (w / 2 + .03), h * .775, q, .55, .1, .55, 12, 0, 0, Math.PI / 2);
}
function schirm(b, x, z, c) { b.cyl('#8a5a34', x, 1.3, z, .07, 2.6, .07, 6).cone(c, x, 2.8, z, 1.9, .8, 8).box('#c9975a', x, .85, z + 0, 2.2, .1, .9).box('#a5733f', x, .5, z + .85, 2.2, .1, .35).box('#a5733f', x, .5, z - .85, 2.2, .1, .35).cyl('#f5c542', x + .4, 1.05, z, .11, .28, .11, 8).cyl('#fff', x + .4, 1.22, z, .12, .08, .12, 8); }
function maibaum(b, x, z) { for (let i = 0; i < 14; i++) b.cyl(i % 2 ? '#fff' : '#3d8fd6', x, .6 + i * 1.15, z, .2 - i * .006, 1.15, .2 - i * .006, 8); for (const [y, r] of [[14.6, 1.1], [12.6, .8]]) b.add(geo('tor', () => new T.TorusGeometry(1, .14, 6, 16)), '#3f8f47', x, y, z, r, r, r, Math.PI / 2); for (let i = 0; i < 4; i++) b.box(['#e0353f', '#f5c542', '#3d8fd6', '#3f8f47'][i], x + (i % 2 ? 1 : -1) * .9, 5 + i * 1.5, z, 1.3, .8, .1).box('#8a5a34', x, 5.5 + i * 1.5, z, 3, .1, .1); }

/* ---------- Bäume ---------- */
const baumGeo = (() => { const f = fn => { const b = new Bau(); fn(b); return b.geom(); }; return {
  tanne: [f(b => b.cyl('#6b4a2f', 0, 1, 0, .3, 2.4, .3, 5).cone('#2f7a45', 0, 3.6, 0, 2.3, 4, 7).cone('#378a4e', 0, 5.8, 0, 1.75, 3.4, 7).cone('#43995a', 0, 7.8, 0, 1.15, 2.8, 7)), f(b => b.cone('#36864c', 0, 5, 0, 2.1, 8.4, 4))],
  laub: [f(b => b.cyl('#7a5535', 0, 1.4, 0, .35, 3, .25, 5).ball('#5aa84c', 0, 4.4, 0, 2.3, 2.1, 2.3).ball('#6cbb58', .9, 5.6, .4, 1.5, 1.4, 1.5).ball('#4f9a45', -1.1, 4, -.6, 1.5, 1.3, 1.5)), f(b => b.add(geo('i0', () => new T.IcosahedronGeometry(1, 0)), '#5dab4e', 0, 4.4, 0, 2.6, 2.7, 2.6))],
  birke: [f(b => { b.cyl('#f2efe6', 0, 2, 0, .2, 4.2, .14, 5).ball('#a2c94f', 0, 5.2, 0, 1.5, 2.3, 1.5).ball('#b6d65f', .4, 6.6, .2, .95, 1.4, .95); for (const y of [.8, 1.7, 2.6]) b.box('#3a3a3a', .1, y, .1, .22, .12, .22); }), f(b => b.add(geo('i0'), '#a8cd55', 0, 5.4, 0, 1.6, 2.7, 1.6))],
  busch: [f(b => { b.ball('#3f8a45', 0, .55, 0, .95, .7, .9).ball('#4f9d4d', .6, .4, .3, .6, .5, .6).ball('#357a3e', -.6, .4, -.2, .65, .5, .6); for (let i = 0; i < 6; i++) b.cone(i % 2 ? '#6fb04f' : '#5a9f48', Math.cos(i * 1.05) * 1.25, .3, Math.sin(i * 1.05) * 1.25, .13, .9, 3, Math.sin(i * 1.05) * .75, 0, -Math.cos(i * 1.05) * .75); }), null],
  schilf: [f(b => { for (let i = 0; i < 7; i++) { const q = i * 2.4, r = .25 + i * .13; b.cone(i % 2 ? '#a9b45a' : '#8fa348', Math.cos(q) * r, 1.05, Math.sin(q) * r, .09, 2.3 + (i % 3) * .4, 3, 0, q, .1); if (i % 3 === 0) b.cyl('#7a4d2a', Math.cos(q) * r, 2.2, Math.sin(q) * r, .1, .55, .1, 5); } }), null] }; })();

/* ---------- Figuren ---------- */
const teil = (fn, mat = MATP) => { const b = new Bau(); fn(b); const m = b.mesh(mat); m.receiveShadow = false; return m; };
/* Eigene Züge: Augen, Brauen, Nase, Mund, Ohren und Statur hängen am Aussehen, bleiben also je Person immer gleich */
const FZ = { an: 1 }, dunkelK = c => '#' + new T.Color(c).multiplyScalar(.7).getHexString(); function fZuege(k) { let h = 2166136261; for (let i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619); const r = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; }; r(); r(); return { au: .8 + r() * .24, ab: .118 + r() * .026, lid: r() < .4 ? .2 + r() * .5 : 0, br: .7 + r() * .7, bn: (r() - .5) * .5, bh: r() * .03, na: r() * 5 | 0, mu: r() * 6 | 0, ms: (r() - .5) * .05, oh: .8 + r() * .5, ss: r() < .22, ba: r() < .5, gr: .94 + r() * .13, br2: .92 + r() * .2, kn: .94 + r() * .12, falt: r(), iris: r() * 7 | 0, pony: r() * 5 | 0, kinn: r(), wim: r(), uhr: r() }; }
const IRIS92 = ['#6b4226', '#4a7a9a', '#5a8a5a', '#7a5a2a', '#5f7480', '#3f6a8a', '#8a6a3a'];
function figur({ haut = '#f3c39b', haar = '#6b4226', hemd = '#e0353f', hose = '#7a5130', hut = null, rock = false, bart = false, modern = false, brille = null, frisur = '', muster = '', schal = null, ernst = false } = {}) {
  const G = new T.Group(), K = new T.Group(), Z0 = !ernst && FZ.an; G.add(K);
  K.add(teil(b => {
    b.cyl(hemd, 0, 1.02, 0, .3, .62, .24, 10); if (!ernst) { b.cyl(haut, 0, 1.36, 0, .1, .12, .1, 10); if (modern || rock) for (const s of [-1, 1]) b.box('#fbf7ee', s * .07, 1.32, .2, .13, .05, .09, .3, 0, s * -.5); if (!rock && muster !== 'jacke') for (let i = 0; i < 3; i++) b.ball(dunkelK(hemd), 0, 1.2 - i * .15, .262 + i * .017, .018, .018, .01); } if (Z0 && !rock && modern) { b.cyl('#3a2a20', 0, .815, 0, .303, .045, .3, 12).box('#d9b56a', 0, .815, .3, .07, .045, .015); if (muster !== 'jacke') b.box(dunkelK(hemd), -.14, 1.14, .247, .1, .095, .012, -.1).box('#f4f1ea', -.14, 1.185, .249, .1, .012, .014, -.1); } if (muster === 'streifen') for (const y of [.85, 1, 1.15]) b.cyl('#ffffff', 0, y, 0, .3 + (1 - y) * -.0 + .008 - (y - .75) * .09, .055, .3 + .008 - (y - .75) * .09, 10); if (muster === 'jacke') b.box('#fff6e3', 0, 1.04, .255, .12, .56, .05); if (muster === 'tasche') b.box('#6b4a32', .38, .78, .02, .1, .28, .34).box('#6b4a32', .05, 1.08, .27, .62, .05, .03, 0, 0, -.72); if (schal && !frisur) b.cyl(schal, 0, 1.33, 0, .25, .12, .23, 10); if (rock) b.cyl(hose, 0, .68, 0, .46, .5, .27, 12).box('#fff', 0, .7, .36, .3, .4, .06, -.25); else { b.cyl(hose, 0, .72, 0, .3, .2, .3, 10); if (!modern) { for (const s of [-1, 1]) b.box(hose, s * .14, 1.05, .235, .07, .6, .06); b.box(hose, 0, 1.12, .25, .3, .07, .06); } }
  }));
  const Z = !ernst && FZ.an ? fZuege([haut, haar, hemd, hose, hut, rock, bart, brille, frisur, muster, schal].join()) : null, dkl = (c, q) => '#' + new T.Color(c).multiplyScalar(q).getHexString();
  const kopf = teil(b => {
    b.ball(haut, 0, 0, 0, .37, .36, .35, 1).ball(haar, 0, .1, -.06, .39, .33, .37, 1);
    if (Z) { const n = dkl(haut, .94), a = Z.ab, w = Z.au; [() => b.ball(n, 0, -.05, .33, .06, .05, .06), () => b.ball(n, 0, -.055, .35, .045, .042, .07).ball(n, 0, 0, .335, .026, .07, .03), () => b.ball(n, 0, -.06, .33, .075, .055, .06), () => b.ball(n, 0, -.035, .335, .042, .036, .045), () => b.ball(n, 0, -.045, .345, .036, .08, .05)][Z.na](); for (const s of [-1, 1]) { b.ball('#fdfbf6', s * a, .03, .3, .082 * w, .096 * w, .06, 1).ball(IRIS92[Z.iris], s * (a - .006), .028, .338, .05 * w, .062 * w, .03, 1).ball('#171b22', s * (a - .006), .028, .355, .03 * w, .039 * w, .02).ball('#ffffff', s * (a - .006) + .015, .05, .374, .012, .014, .007).ball('#ffffff', s * (a - .006) - .014, .01, .374, .006, .007, .004).ball(dkl(haar, .4), s * a, .03 + .09 * w, .314, .084 * w, .013, .042, 0, 0, s * -.12).ball(haut, s * .368, -.02, 0, .045, .075 * Z.oh, .05).ball('#f0a08e', s * .22, -.095, .262, .058, .036, .035); { const fr = rock || /dutt|zopf|bob/.test(frisur); if (fr) b.cone(dkl(haar, .35), s * (a + .082 * w), .05 + .075 * w, .312, .012, .06, 5, 0, 0, s * -1.05); b.ball(dkl(haut, .86), s * .385, -.02, .012, .018, .04 * Z.oh, .028); } if (Z.lid) b.ball(haut, s * a, .03 + .062 * w * (1.2 - Z.lid), .302, .09 * w, .062 * w, .064, 1); b.ball(dkl(haar, .72), s * a, .155 + Z.bh, .312, .062 * Z.br, .016, .026, 1, 0); if (Z.ss) for (const [u, v] of [[.09, -.05], [.14, -.075], [.18, -.045]]) b.ball(dkl(haut, .74), s * u, v, Math.sqrt(Math.max(.02, 1 - (u / .37) ** 2 - (v / .36) ** 2)) * .352, .011, .011, .006); if (rock) b.ball(haar, s * .36, -.12, -.02, .12, .2, .12); } { const fr = rock || /dutt|zopf|bob/.test(frisur), li = fr ? '#c2605a' : dkl(haut, .84); b.ball(li, Z.mu === 1 ? Z.ms : 0, -.205, .294, .042, .013, .022); if (!hut && frisur !== 'kappe' && frisur !== 'muetze' && frisur !== 'tolle' && frisur !== 'glatze') { const H2 = dkl(haar, 1.09), H3 = dkl(haar, .93); [() => b.ball(H2, -.12, .29, .2, .2, .075, .12, 0, 0, .35).ball(haar, .16, .27, .2, .13, .07, .12, 0, 0, -.5), () => b.ball(H2, .12, .29, .2, .2, .075, .12, 0, 0, -.35).ball(haar, -.16, .27, .2, .13, .07, .12, 0, 0, .5), () => { for (let i = 0; i < 5; i++) b.ball(i % 2 ? H2 : haar, -.2 + i * .1, .265 + (i % 2) * .02, .24 - Math.abs(i - 2) * .03, .075, .075, .08); }, () => b.ball(H3, 0, .33, .13, .25, .07, .17), () => b.ball(H2, -.17, .22, .2, .12, .12, .11, 0, 0, .7).ball(H2, .17, .22, .2, .12, .12, .11, 0, 0, -.7)][Z.pony](); } if (fr && frisur !== 'zopf') for (const s of [-1, 1]) b.ball(frisur === 'dutt' ? '#e8c25a' : haar, s * (frisur === 'dutt' ? .375 : .34), frisur === 'dutt' ? -.115 : -.1, frisur === 'dutt' ? .03 : -.08, frisur === 'dutt' ? .018 : .1, frisur === 'dutt' ? .025 : .2, frisur === 'dutt' ? .018 : .14); } const m = '#8f332c', bo = (r, l, x, y, q) => b.add(geo('mz' + r + l, () => new T.TorusGeometry(r, .015, 5, 9, l).rotateZ(Math.PI + (Math.PI - l) / 2)), m, x, y, .334, 1, 1, 1, 0, 0, q); [() => bo(.085, 3.1, 0, -.11, 0), () => bo(.11, 1.7, Z.ms, -.1, 0), () => b.ball('#7a2430', 0, -.165, .305, .075, .048, .03, 1).box('#fff', 0, -.142, .33, .1, .018, .014), () => bo(.075, 1.9, .03, -.115, .28), () => b.box(m, Z.ms, -.17, .315, .11, .016, .02, 0, 0, Z.ms * 2), () => bo(.06, 2.6, 0, -.125, 0)][Z.mu](); if (Z.falt > .6 && /^#(c9|e9|d9ce|cfd|ddd|8a8f)/.test(haar)) for (const s of [-1, 1]) b.box(dkl(haut, .8), s * .225, .03, .29, .05, .008, .01, 0, s * .7, s * .4).box(dkl(haut, .82), 0, .225 + s * .018, .325, .16, .008, .01); if (bart && bart !== true && Z.ba) b.box(dkl(bart, .9), 0, -.118, .335, .17, .035, .05); }
    else b.ball(haut, 0, -.05, .33, .06, .05, .06);
    if (!Z) for (const s of [-1, 1]) { b.ball('#fff', s * .13, .03, .3, .085, .1, .06, 1).ball('#1f2530', s * .125, .03, .345, .045, .06, .03, 1).ball('#f59a8c', s * .22, -.09, .26, .07, .045, .04); if (rock) b.ball(haar, s * .36, -.12, -.02, .12, .2, .12); }
    ernst ? b.ball(haut, -.13, .072, .308, .09, .068, .062, 1).ball(haut, .13, .072, .308, .09, .068, .062, 1).add(geo('mundE', () => new T.TorusGeometry(.12, .015, 5, 10, .9).rotateZ(Math.PI + 1.12)), '#96463c', 0, -.055, .335) : Z ? 0 : b.add(geo('mund', () => new T.TorusGeometry(.085, .018, 5, 10, Math.PI).rotateZ(Math.PI)), '#8f332c', 0, -.11, .335); if (bart) b.ball(bart === true ? '#e9e4da' : bart, 0, -.2, .2, .24, .18, .16);
    if (brille) { for (const s of [-1, 1]) b.add(geo('glas', () => new T.TorusGeometry(.105, .016, 5, 14)), brille, s * .135, .03, .375); b.box(brille, 0, .04, .385, .07, .02, .02); }
    if (hut && frisur !== 'zopf') frisur = ''; if (frisur === 'dutt') b.ball(haar, 0, .42, -.12, .16, .15, .16, 1); if (frisur === 'zopf') b.ball(haar, 0, .12, -.42, .11, .12, .12).ball(haar, 0, -.08, -.5, .09, .2, .09); if (frisur === 'locken') for (let i = 0; i < 11; i++) b.ball(haar, Math.cos(i * 2.4) * .31, .2 + (i % 3) * .09, Math.sin(i * 2.4) * .26 - .1, .14); if (frisur === 'tolle') b.ball(haar, .05, .36, .2, .2, .12, .16, 1); if (frisur === 'kappe') b.ball(schal || '#2f6bd0', 0, .2, -.07, .4, .27, .375, 1).box(schal || '#2f6bd0', 0, .27, .36, .34, .04, .24, .12); if (frisur === 'muetze') b.ball(schal || '#d9473a', 0, .22, -.07, .405, .3, .375, 1).ball('#fff', 0, .53, -.05, .09);
    if (hut) b.cyl(hut, 0, .25, 0, .52, .06, .52, 14).cyl(hut, 0, .4, 0, .32, .3, .24, 12).cyl('#f5c542', 0, .31, 0, .33, .07, .33, 12).cone('#fff', .27, .52, 0, .06, .4, 5, 0, 0, -.3);
  }); kopf.position.y = 1.66; K.add(kopf);
  const glied = (x, y, fn) => { const m = teil(fn); m.position.set(x, y, 0); K.add(m); return m; };
  const arm = b => b.cyl(hemd, 0, .045, 0, .09, .05, .055, 9).cyl(hemd, 0, -.1, 0, .1, .26, .09, 9).cyl(haut, 0, -.32, 0, .075, .26, .075, 9).ball(haut, 0, -.48, 0, .1).cyl(dunkelK(hemd), 0, -.225, 0, .094, .03, .092, 9).ball(haut, 0, -.5, .09, .035, .055, .035, 0, .5).ball(haut, 0, -.565, .01, .06, .045, .075), bein = b => b.cyl(rock ? haut : hose, 0, -.12, 0, .12, .28, .11, 7).cyl('#fff', 0, -.36, 0, .09, .26, .09, 7).box('#4a2f1c', 0, -.53, .05, .19, .14, .33);
  G.p = { K, kopf, al: glied(-.36, 1.26, arm), ar: glied(.36, 1.26, arm), bl: glied(-.15, .6, bein), br: glied(.15, .6, bein) };
  if (Z) { K.scale.set(Z.br2, Z.gr, Z.br2); kopf.scale.set(Z.kn / Z.br2, Z.kn / Z.gr, Z.kn / Z.br2); G.zug = Z; G.haut = haut; G.wach = 1; }
  return G;
}
function gehe(G, ph, amt, luft) { amt = G.ga = G.ga === undefined ? amt : G.ga + (amt - G.ga) * .24; if (amt < .004) amt = 0; const p = G.p, s = Math.sin(ph) * amt; p.bl.rotation.z = p.br.rotation.z = p.K.rotation.x = p.K.rotation.y = p.al.rotation.y = p.ar.rotation.y = 0; p.bl.rotation.x = s * .9; p.br.rotation.x = -s * .9; p.al.rotation.x = -s * .8; p.ar.rotation.x = s * .8; p.al.rotation.z = -.12 - (luft ? 1.2 : 0); p.ar.rotation.z = .12 + (luft ? 1.2 : 0); p.K.position.y = Math.abs(Math.cos(ph)) * .07 * amt; p.K.rotation.z = Math.sin(ph) * .045 * amt; p.K.rotation.y = -s * .13; p.K.rotation.x = amt * .06; }

/* ---------- Fahrzeuge ---------- */
const AUTOS = {
  flitzer: { n: 'Seeflitzer', v: 31, a: 13, r: .42, len: 3.6, sitz: [.0, .1] }, bus: { n: 'Badebus', v: 25, a: 8, r: .46, len: 4.6, sitz: [0, .1] },
  cabrio: { n: 'Cabrio', v: 38, a: 17, r: .43, len: 4.1, sitz: [0, .1] }, traktor: { n: 'Traktor', v: 15, a: 9, r: .6, len: 3.4, sitz: [0, .1], off: 1 } };
let auto = function (typ, c) {
  const G = new T.Group(), K = new T.Group(); G.add(K); const glas = '#a9d4e8', d = AUTOS[typ], R = d.r; let rad = [];
  K.add(teil(b => {
    if (typ === 'flitzer') { b.box(c, 0, .72, 0, 1.75, .6, 3.5).ball(c, 0, .8, 1.25, .86, .42, .75, 1).ball(c, 0, .82, -1.25, .86, .45, .7, 1).box(glas, 0, 1.3, -.15, 1.5, .6, 1.75).box('#fff', 0, 1.65, -.15, 1.55, .14, 1.6).box(c, 0, 1.32, -.1, 1.56, .6, .1); }
    if (typ === 'bus') { b.box(c, 0, .9, 0, 1.95, .85, 4.5).box('#fff6e3', 0, 1.6, -.05, 1.9, .75, 4.35).box('#fff6e3', 0, 2.02, -.05, 1.75, .16, 4.1).box(glas, 0, 1.62, 2.1, 1.65, .55, .1).box('#fff6e3', 0, .95, 2.27, .9, .5, .06); for (const z of [-1.4, -.3, .85]) b.box(glas, 0, 1.64, z, 1.96, .48, .85); b.box('#3d8fd6', 0, 2.2, -.3, .75, .12, 2.9).cone('#3d8fd6', 0, 2.2, 1.3, .37, .4, 8, Math.PI / 2); }
    if (typ === 'cabrio') { b.box(c, 0, .66, 0, 1.8, .5, 4).ball(c, 0, .74, 1.4, .88, .32, .85, 1).box('#5d3b22', 0, .95, -.35, 1.4, .12, 1.5).box('#8a5a34', 0, 1.15, -.95, 1.3, .5, .25).box(glas, 0, 1.22, .55, 1.45, .5, .06, -.4).box(c, 0, .95, -1.55, 1.7, .22, .95); }
    if (typ === 'traktor') { b.box(c, 0, 1.15, .75, .85, .7, 1.7).box('#444', 0, 1.1, 1.62, .7, .5, .06).box('#333', 0, .8, 0, .7, .35, 2.6).box(c, 0, 1.1, -.65, 1.5, .25, 1.2).cyl('#333', .3, 1.9, .9, .06, .9, .06, 6).box('#333', 0, 1.4, -.9, .6, .5, .12); for (const x of [-.62, .62]) for (const z of [-1.1, .05]) b.box(c, x, 1.9, z, .07, 1.5, .07); b.box(c, 0, 2.68, -.5, 1.5, .1, 1.5); }
    if (typ !== 'traktor') { const z = d.len / 2; for (const s of [-1, 1]) b.cyl('#fff7c9', s * .6, .8, z + .06, .17, .1, .17, 10, Math.PI / 2).box('#d42b2b', s * .65, .8, -z - .02, .28, .16, .06); b.box('#dfe5e8', 0, .48, z + .02, 1.7, .16, .16).box('#dfe5e8', 0, .48, -z, 1.7, .16, .16).box('#fff', 0, .6, z + .12, .55, .15, .03); }
  }));
  const radF = (r, w) => teil(b => b.cyl('#2a2d33', 0, 0, 0, r, w, r, 14, 0, 0, Math.PI / 2).cyl('#e6e9ea', 0, 0, 0, r * .55, w + .04, r * .55, 8, 0, 0, Math.PI / 2).box('#9aa3a8', 0, 0, 0, w + .06, r * .9, r * .16));
  const pos = typ === 'traktor' ? [[-.62, .42, 1.2, .42, .3], [.62, .42, 1.2, .42, .3], [-.85, .78, -.75, .78, .42], [.85, .78, -.75, .78, .42]] : [1, -1].flatMap(z => [-1, 1].map(x => [x * .82, R, z * d.len * .31, R, .26]));
  for (const [x, y, z, r, w] of pos) { const o = new T.Group(), m = radF(r, w); o.add(m); o.position.set(x, y, z); o.r = r; o.rad = m; G.add(o); rad.push(o); }
  G.K = K; G.rad = rad; G.typ = typ; return G;
};
function dampfer() {
  const G = new T.Group();
  G.add(teil(b => {
    b.box('#fff', 0, 1.1, 0, 6, 2.2, 24).cone('#fff', 0, 1.1, 14.4, 3, 5, 4, Math.PI / 2, 0, 0).box('#1f4e8c', 0, .35, 0, 6.1, .7, 24.1).cyl('#fff', 0, 1.1, -12, 3, 2.2, 3, 14);
    b.box('#c9975a', 0, 2.26, 0, 5.8, .14, 26).box('#fff6e3', 0, 3.6, -1, 4.4, 2.5, 14).box('#c9975a', 0, 4.95, -1, 5.6, .16, 17); for (let z = -7; z < 6; z += 1.8) b.box('#7fb4cf', 0, 3.8, z, 4.5, 1, 1.1);
    b.box('#fff6e3', 0, 6, 3.6, 2.8, 2, 2.6).box('#7fb4cf', 0, 6.3, 3.6, 2.9, .8, 2.7).box('#1f4e8c', 0, 7.1, 3.6, 3.3, .2, 3.2);
    b.cyl('#e0353f', 0, 7.2, -1.2, .8, 4.6, .8, 12).cyl('#222', 0, 9.3, -1.2, .84, .7, .84, 12);
    for (const s of [-1, 1]) { b.cyl('#1f4e8c', s * 3.7, 2, 0, 2.6, 1.6, 2.6, 16, 0, 0, Math.PI / 2).cyl('#f5c542', s * 4.4, 2, 0, 1.5, .3, 1.5, 12, 0, 0, Math.PI / 2); for (let z = -12; z <= 12; z += 2) if (Math.abs(z) > 3) b.box('#fff', s * 2.85, 2.85, z, .08, 1.1, .08); b.box('#fff', s * 2.85, 3.35, 7.5, .1, .1, 9).box('#fff', s * 2.85, 3.35, -7.5, .1, .1, 9); for (let z = -9; z <= 7; z += 2) b.box('#fff', s * 2.7, 5.5, z, .07, 1, .07); b.box('#fff', s * 2.7, 6, -1, .09, .09, 17); }
    b.cyl('#8a5a34', 0, 5.5, 11, .1, 7, .07, 6).box('#3d8fd6', 0, 8.2, 10.3, .06, .9, 1.4).box('#fff', 0, 7.75, 10.3, .07, .45, 1.4);
  }, MAT)); return G;
}
const sup = c => teil(b => b.box(c, 0, .12, 0, .85, .16, 2.4).cone(c, 0, .12, 1.65, .43, .95, 10, Math.PI / 2).cone(c, 0, .12, -1.5, .43, .6, 10, -Math.PI / 2).box('#fff', 0, .21, -.1, .5, .03, 1.6));
const segel = c => segelFern(c);
const kuh = () => teil(b => { b.box('#8d5a35', 0, 1.15, 0, .85, .85, 1.7).box('#a56d43', 0, 1.5, 1.05, .5, .5, .65).box('#f0dcc4', 0, 1.38, 1.4, .42, .28, .12).box('#f0dcc4', 0, .8, -.2, .6, .2, .9); for (const x of [-.28, .28]) { for (const z of [-.6, .6]) b.box('#6e4427', x, .4, z, .2, .8, .2); b.cone('#f4ead6', x * .9, 1.85, 1, .06, .28, 5).box('#8d5a35', x * 1.45, 1.6, .95, .25, .12, .1).ball('#222', x * .75, 1.58, 1.38, .05); } b.ball('#e8b93a', 0, 1.12, 1.15, .13); });
const schwan = () => teil(b => b.ball('#fff', 0, .2, 0, .38, .3, .65, 1).cyl('#fff', 0, .65, .5, .08, .8, .07, 6, .2).ball('#fff', 0, 1.05, .62, .13).cone('#f08a24', 0, 1.02, .8, .05, .2, 5, Math.PI / 2).cone('#fff', 0, .35, -.65, .2, .5, 5, -2));
const ente = c => teil(b => b.ball(c, 0, .18, 0, .22, .18, .32).ball(c, 0, .45, .2, .16).cone('#f08a24', 0, .42, .4, .06, .16, 5, Math.PI / 2).ball('#222', .09, .49, .31, .03).ball('#222', -.09, .49, .31, .03));
const brezn = () => { const P = [[-.38, -.42], [-.1, -.12], [.1, .08], [.35, .4], [.65, .42], [.78, .1], [.55, -.35], [0, -.6], [-.55, -.35], [-.78, .1], [-.65, .42], [-.35, .4], [-.1, .08], [.1, -.12], [.38, -.42]].map(([x, y], i) => new T.Vector3(x, y, i === 0 || i === 14 ? .12 : i === 2 || i === 1 ? .07 : i === 12 || i === 13 ? -.05 : 0)); const b = new Bau(); b.add(new T.TubeGeometry(new T.CatmullRomCurve3(P), 60, .12, 7).toNonIndexed(), '#b5652a', 0, 0, 0); for (const [x, y] of [[-.72, .2], [.72, .2], [-.4, -.45], [.4, -.45], [0, -.6], [.55, .42], [-.55, .42]]) b.box('#fff', x, y, .11, .07, .07, .07); return b.geom(); };
/* ---------- Steg: Pfeiler unter Wasser, Joche, Längsbalken, Bohlen. Nichts ragt über das Deck. ---------- */
const DIELE = ['#c39a66', '#b98f5b', '#cba473', '#b08650', '#c7a06d', '#bd9562'];
function stegB(b, len, w, y, abst = 4, z0 = 0) { // Mitte bei z0, Länge entlang z
  const n = Math.round(len / .4), d = len / n; let q = 7 + len * 3 | 0; const zf = () => (q = (q * 16807 + 11) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { const u = zf(), alt = u > .94; b.box(alt ? '#a3835c' : DIELE[zf() * DIELE.length | 0], (zf() - .5) * .05, y - .06 - zf() * .012, z0 - len / 2 + (i + .5) * d, w + (zf() - .5) * .07, .1, d - .028, 0, (zf() - .5) * .012); }
  for (const s of w > 6 ? [-1, -.34, .34, 1] : [-1, 1]) b.box('#8f673f', s * (w / 2 - .3), y - .22, z0, .16, .22, len - .1); // Längsbalken
  for (const s of [-1, 1]) b.box('#9d7347', s * (w / 2 - .02), y - .19, z0, .07, .19, len - .04); // Randbohle
  const m = Math.max(1, Math.round((len - 1) / abst)), a = (len - 1.2) / m; for (let i = 0; i <= m; i++) { const z = z0 - len / 2 + .6 + i * a; b.box('#7d5936', 0, y - .42, z, w - .12, .2, .2); for (const s of w > 6 ? [-1, 0, 1] : [-1, 1]) { const x = s * (w / 2 - .34); b.cyl('#6f4e31', x, y - 3.5, z, .13, 6, .15, 8).cyl('#4d3a29', x, -.05, z, .142, .5, .15, 8); } if (w < 6 && i % 2 === 0) b.box('#7d5936', 0, y - .95, z + .13, .08, w - .5, .06, 0, 0, 1.12); } }
function leiterB(b, x, z, y, s = 1) { for (const e of [-.24, .24]) b.cyl('#c9ced3', x, y - 1, z + e, .028, 1.9, .028, 6); for (let i = 0; i < 6; i++) b.cyl('#c9ced3', x, y - 1.75 + i * .32, z, .022, .48, .022, 6, Math.PI / 2); }

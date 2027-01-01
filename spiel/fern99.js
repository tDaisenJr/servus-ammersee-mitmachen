// Ferne 99: weit verstreute, oft wiederholte Dinge (Boote, Hütten, Bäume) weit weg einfacher zeichnen und Winziges weglassen
const FE99 = { L: [], da: new WeakSet(), M: [], i: 0, n: 0, t: 0, b: null, aus: new Set() };
/* Große Gruppen gleicher Teile aufteilen: nah in voller Form, fern mit wenigen Einzelteilen */
function* feBau99(m) {
  const h = { geometry: m.geometry, matrixWorld: new T.Matrix4() }; const g = m.geometry; if (!g.lod93) yield* lodBau93(h);
  const n = m.count, O = m.instanceMatrix, I = g.lod93; if (I[2].count > g.index.count * .8 && I[1].count > g.index.count * .8) return;
  const fern = i => { const q = new T.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(I[i]); q.boundingSphere = g.boundingSphere; const f = new T.InstancedMesh(q, m.material, n); f.castShadow = false; f.receiveShadow = m.receiveShadow; f.frustumCulled = false; f.count = 0; f.matrixAutoUpdate = false; f.matrix.copy(m.matrix); scene.add(f); f.updateMatrixWorld(true); return f; };
  const P = new Float32Array(n * 3), G = new Float32Array(n), M = new T.Matrix4(), v = new T.Vector3(); if (!g.boundingSphere) g.computeBoundingSphere();
  for (let i = 0; i < n; i++) { M.fromArray(O.array, i * 16); v.copy(g.boundingSphere.center).applyMatrix4(M); v.toArray(P, i * 3); G[i] = g.boundingSphere.radius * M.getMaxScaleOnAxis(); }
  FE99.L.push({ m, O, K: O.array.slice(), n, P, G, F: [fern(1), fern(2)], v: O.version, S: new Uint8Array(n).fill(9) });
}
function feRueck99(e) { e.O.array.set(e.K); e.O.needsUpdate = true; e.m.count = e.n; e.m.boundingSphere = null; e.m.computeBoundingSphere(); for (const f of e.F) scene.remove(f); FE99.L.splice(FE99.L.indexOf(e), 1); }
function feTeilen99(e) {
  const { m, O, K, n, P, G, F, S } = e; if (!m.parent || O.version !== e.v) { feRueck99(e); return; }
  const c = cam.position, zo = Math.tan(cam.fov * Math.PI / 360) / .554, q = [1, .85, .7, .55][stufe]; let an = 0; for (const f of F) if (f.visible !== m.visible) f.visible = m.visible;
  for (let i = 0; i < n; i++) { const d = Math.hypot(P[i * 3] - c.x, P[i * 3 + 1] - c.y, P[i * 3 + 2] - c.z) * zo, a = S[i], r = G[i], s = d > r * 620 ? 3 : d > (r * 90 + 120) * q * (a === 2 ? .92 : 1) ? 2 : d > (r * 28 + 60) * q * (a === 1 ? .9 : 1) ? 1 : 0; if (s !== a) { S[i] = s; an = 1; } }
  if (!an) return; const k = [0, 0, 0], Z = [O.array, F[0].instanceMatrix.array, F[1].instanceMatrix.array];
  for (let i = 0; i < n; i++) { const s = S[i]; if (s > 2) continue; Z[s].set(K.subarray(i * 16, i * 16 + 16), k[s]++ * 16); }
  m.count = k[0]; O.needsUpdate = true; e.v = O.version; m.boundingSphere = null; if (k[0]) m.computeBoundingSphere(); else m.boundingSphere = new T.Sphere(new T.Vector3(0, -1e5, 0), 1);
  F.forEach((f, j) => { f.count = k[j + 1]; f.instanceMatrix.needsUpdate = true; });
}
/* Winziges in der Ferne: reihum prüfen und über die Ebene ausblenden, „visible“ gehört den anderen */
const FV99 = new T.Vector3();
function feWinzig99(N) {
  const M = FE99.M, zo = Math.tan(cam.fov * Math.PI / 360) / .554, gr = [.0016, .002, .0026, .0034][stufe] * zo, c = cam.position;
  for (let i = 0; i < N && M.length; i++) { const m = M[FE99.i = (FE99.i + 1) % M.length], g = m.geometry; if (!g || !g.boundingSphere) { if (g?.attributes?.position && !m.isSkinnedMesh) g.computeBoundingSphere(); continue; }
    const e = m.matrixWorld.elements; if (!e[12] && !e[13] && !e[14] && m.parent !== scene) { m.layers.mask = 1; continue; } const s = m.matrixWorld.getMaxScaleOnAxis(), d = FV99.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld).distanceTo(c), w = g.boundingSphere.radius * s < d * gr * (m.layers.mask ? 1 : 1.15); if (w === !!m.layers.mask) m.layers.mask = w ? 0 : 1; }
}
{ const kl = kulisseLauf; let px = 0, pz = 0;
  kulisseLauf = function (dt) { kl(dt); FE99.n++; FE99.t -= dt;
    if (FE99.t <= 0) { FE99.t = 4; const A = []; scene.traverse(o => { if (!o.isMesh) return; if (!o.isInstancedMesh) { if (o.frustumCulled && !o.isSkinnedMesh && o.layers.mask < 2) A.push(o); const g = o.geometry; if (g?.index && g.index.count >= 7500 && !LOD93.da.has(o) && o.parent !== scene && !g.groups.length && !Array.isArray(o.material) && g.drawRange.count === Infinity && !o.isSkinnedMesh) { if (!g.boundingSphere) g.computeBoundingSphere(); LOD93.da.add(o); LOD93.M.push(o); } return; } if (FE99.da.has(o) || o.instanceMatrix.version || !o.geometry.index || o.instanceColor || o.geometry.groups.length || Array.isArray(o.material) || o.parent !== scene || o.count < 8) return; if (o.geometry.index.count / 3 * o.count < 6000) return; if (!o.boundingSphere) o.computeBoundingSphere(); if (o.boundingSphere.radius < 300) return; FE99.da.add(o); (FE99.W ||= []).push(o); }); FE99.M = A; }
    if (FE99.b) { const t = performance.now(); let r; do r = FE99.b.next(); while (!r.done && performance.now() - t < 1.5); if (r.done) FE99.b = null; } else if (FE99.W?.length) FE99.b = feBau99(FE99.W.shift());
    const sp = Math.hypot(cam.position.x - px, cam.position.z - pz) > 60; px = cam.position.x; pz = cam.position.z; feWinzig99(sp ? 1e5 > FE99.M.length ? FE99.M.length : 1e5 : 320); if (sp) for (const e of [...FE99.L]) feTeilen99(e); else if (FE99.L.length && FE99.n % 5 === 0) feTeilen99(FE99.L[(FE99.n / 5 | 0) % FE99.L.length]); }; }

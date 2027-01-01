// Feinschliff 93: weit Entferntes vereinfacht zeichnen, Hinweise der Reihe nach, freie Sicht bei offenen Fenstern
const LOD93 = { M: [], k: 0, n: 0, da: new WeakSet() };
/* Einzelteile einer zusammengebauten Form (Kiste, Kugel, Dach) finden und die kleinen für die Ferne weglassen */
function* lodBau93(m) {
  const g = m.geometry, I = g.index.array, P = g.attributes.position, n = P.count, v = new Int32Array(n), A = P.array, st = P.isInterleavedBufferAttribute ? 0 : P.itemSize; for (let i = 0; i < n; i++) v[i] = i; yield;
  const f = i => { while (v[i] !== i) { v[i] = v[v[i]]; i = v[i]; } return i; }, S = 9000;
  for (let i = 0; i < I.length; i += 3) { const a = f(I[i]), b = f(I[i + 1]); if (a !== b) v[b] = a; const c = f(I[i + 2]), d = f(a); if (c !== d) v[c] = d; if (i % S === 0) yield; }
  const lo = new Float32Array(n * 3).fill(1e9), hi = new Float32Array(n * 3).fill(-1e9), gr = new Float32Array(n), s = m.matrixWorld.getMaxScaleOnAxis(); yield;
  for (let i = 0; i < n; i++) { const r = f(i) * 3; for (let k = 0; k < 3; k++) { const w = st ? A[i * st + k] : k ? k > 1 ? P.getZ(i) : P.getY(i) : P.getX(i); if (w < lo[r + k]) lo[r + k] = w; if (w > hi[r + k]) hi[r + k] = w; } if (i % S === 0) yield; }
  for (let i = 0; i < n; i++) if (v[i] === i) gr[i] = Math.hypot(hi[i * 3] - lo[i * 3], hi[i * 3 + 1] - lo[i * 3 + 1], hi[i * 3 + 2] - lo[i * 3 + 2]) * s; yield;
  const L = [g.index]; for (const q of [1.7, 3.4]) { const X = new I.constructor(I.length); let k = 0; for (let i = 0; i < I.length; i += 3) { if (gr[f(I[i])] >= q) { X[k++] = I[i]; X[k++] = I[i + 1]; X[k++] = I[i + 2]; } if (i % S === 0) yield; } L.push(k && k < I.length * .85 ? new T.BufferAttribute(X.slice(0, k), 1) : L.at(-1)); yield; }
  g.lod93 = L;
}
const LV93 = new T.Vector3();
function lodLauf93() {
  // Weltteile nach und nach erfassen, je Bild nur ein paar
  const K = scene.children; for (let i = 0; i < 60 && K.length; i++) { const o = K[LOD93.k = (LOD93.k + 1) % K.length]; const pr = m => { if (!m.isMesh || m.isInstancedMesh || LOD93.da.has(m)) return; const g = m.geometry; if (!g?.index || g.index.count < 7500 || g.groups.length || g.drawRange.count !== Infinity || Array.isArray(m.material)) return; if (!g.boundingSphere) g.computeBoundingSphere(); LOD93.da.add(m); LOD93.M.push(m); }; pr(o); if (!o.isMesh) for (const c of o.children) pr(c); }
  if (LOD93.b) { const t = performance.now(); let r; do r = LOD93.b.next(); while (!r.done && performance.now() - t < 1.6); if (r.done) LOD93.b = null; }
  if (++LOD93.n % 6) return; const zo = Math.tan(cam.fov * Math.PI / 360) / .554;
  for (let i = LOD93.M.length - 1; i >= 0; i--) { const m = LOD93.M[i], g = m.geometry; if (!g?.index || !m.parent) { if (!m.parent) { LOD93.M.splice(i, 1); LOD93.da.delete(m); } continue; } if (!m.visible) continue;
    const d = (LV93.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld).distanceTo(cam.position) - g.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis()) * zo, a = g.st93 || 0, q = [1, .85, .72, .6][stufe], s = d > 760 * q - (a > 1 ? 60 : 0) ? 2 : d > 290 * q - (a ? 30 : 0) ? 1 : 0; if (s === a) continue;
    if (!g.lod93) { if (!LOD93.b) LOD93.b = lodBau93(m); continue; } g.st93 = s; g.setIndex(g.lod93[s]); }
}
/* Hinweise wie „Neu“ oder „Tipp“ warten, bis man in Ruhe dasteht, und kommen einzeln */
const TIP93 = { L: [], t: 6 };
{ const me9 = meld; meld = function (t, g) { if (/^(Neu:|Tipp:|In deiner Tasche)/.test(t)) { if (!TIP93.L.some(q => q[0] === t)) TIP93.L.push([t, g]); return; } me9(t, g); };
  const kl = kulisseLauf; kulisseLauf = function (dt) { kl(dt); lodLauf93(); if (!lauf) return; if (!(LOD93.n % 15)) { const r = !!document.querySelector('.r89:not([hidden])'); if (r !== TIP93.r) document.body.classList.toggle('tafel93', TIP93.r = r); } const o = offen(); if (o !== TIP93.o) document.body.classList.toggle('fenster93', TIP93.o = o);
    TIP93.t -= dt; if (!TIP93.L.length || TIP93.t > 0 || o || me.mode !== 'walk' || me.luft || me.swim || FS89.s || akt || P7.an || $('meld').children.length) return; me9(...TIP93.L.shift()); TIP93.t = 14; }; }
{ const s = document.createElement('style'); s.textContent = 'body.fenster93 #meld,body.fenster93 #ort,body.fenster93 #hrunter,body.fenster93 .r89,body.fenster93 #fsk89{visibility:hidden}@media(max-width:620px) and (orientation:portrait){html body #btacho{left:auto;right:14px;bottom:112px;transform:none;grid-template-columns:auto auto;width:92px;justify-content:center;background:var(--see);border-radius:10px;padding:8px 7px 7px;text-shadow:none}html body #btacho b{font-size:28px;min-width:0}html body #btacho i{font-size:12px}html body #btacho span{width:78px;height:7px}html body #btacho small{font-size:11px;line-height:1.15;text-align:center}}@media(max-width:620px){html body.tafel93 #ort{visibility:hidden}html body.tafel93 #meld{top:272px}html body #reden div:has(button:nth-child(7)){grid-template-columns:1fr 1fr;gap:7px}html body #reden div:has(button:nth-child(7)) .knopf{font-size:15px;padding:7px 11px;min-height:46px}}'; document.head.append(s); }
/* Hubschrauber sofort bauen, falls man aus der Ferne einsteigt */
{ const he = heliEin; heliEin = function (H) { if (H && !H.G) { heliBau.H = H; H.G = H.bal ? ballonBau(H) : heliBau(H.feu, H.eigen); heliBau.H = null; scene.add(H.G); } he(H); }; }

// Die Welt: Gelände, Wasser, Straßen, Orte, Natur
const scene = new T.Scene(), solids = new Map(), PLAT = [], SPOTS = {}, KISTEN = { stamps: [], cars: [], boards: [], docks: {}, npcs: [], brezn: [], turm: null };
const sk = (x, z) => Math.floor(x / 16) * 4096 + Math.floor(z / 16);
function solid(s) { const R = s.r || Math.hypot(s.hw, s.hd); for (let i = Math.floor((s.x - R - 2) / 16); i <= Math.floor((s.x + R + 2) / 16); i++) for (let j = Math.floor((s.z - R - 2) / 16); j <= Math.floor((s.z + R + 2) / 16); j++) { const k = i * 4096 + j; if (!solids.has(k)) solids.set(k, []); solids.get(k).push(s); } }
const block = (x, z, ry, hw, hd, top) => solid({ x, z, hw, hd, c: Math.cos(ry), s: Math.sin(ry), top });
// schiebt einen Kreis aus allen Hindernissen; liefert die Stoßtiefe
function push(o, r, y) { let hit = 0; const L = solids.get(sk(o.x, o.z)); if (!L) return 0; for (const s of L) { if (y > s.top) continue; const dx = o.x - s.x, dz = o.z - s.z;
  if (s.r) { const d = Math.hypot(dx, dz), m = s.r + r; if (d < m && d > 1e-4) { o.x += dx / d * (m - d); o.z += dz / d * (m - d); hit = Math.max(hit, m - d); } }
  else { let u = dx * s.c - dz * s.s, v = dx * s.s + dz * s.c; const a = s.hw + r - Math.abs(u), b = s.hd + r - Math.abs(v); if (a > 0 && b > 0) { if (a < b) u += Math.sign(u) * a; else v += Math.sign(v) * b; o.x = s.x + u * s.c + v * s.s; o.z = s.z - u * s.s + v * s.c; hit = Math.max(hit, Math.min(a, b)); } } } return hit; }
function plat(x, z, ry, hw, hd, y) { const q = { x, z, c: Math.cos(ry), s: Math.sin(ry), hw, hd, y, R: Math.hypot(hw, hd) }; PLAT.push(q); }
const PLATR = new Map(); let platN = 0; function platRaster() { for (; platN < PLAT.length; platN++) { const q = PLAT[platN]; for (let i = Math.floor((q.x - q.R) / 16); i <= Math.floor((q.x + q.R) / 16); i++) for (let j = Math.floor((q.z - q.R) / 16); j <= Math.floor((q.z + q.R) / 16); j++) { const k = i * 4096 + j; let L = PLATR.get(k); if (!L) PLATR.set(k, L = []); L.push(q); } } }
function boden(X, Z, y = 1e9) { let h = gridH(X, Z); if (platN !== PLAT.length) platRaster(); const L = PLATR.get(sk(X, Z)); if (L) for (const q of L) { const dx = X - q.x, dz = Z - q.z; if (dx * dx + dz * dz > q.R * q.R) continue; if (q.y <= y + .7 && q.y > h && Math.abs(dx * q.c - dz * q.s) < q.hw && Math.abs(dx * q.s + dz * q.c) < q.hd) h = q.y; } const rh = RAMPEN.length ? rampenH(X, Z, y) : -99; return rh > h ? rh : h; }
const uTime = { value: 0 }, uSun = { value: new T.Vector3(.5, .7, .4) }, uNight = { value: 0 }, uFog = { value: new T.Color() }, uSky = { value: new T.Color('#4aa3e8') };
let wasserMat, himmelMat, baumFelder = [], reihen = [];

function gelaendeNetz() {
  const pos = new Float32Array(GW * GH * 3), cl = new Float32Array(GW * GH * 3), C = new T.Color(), felder = ['#8fc05a', '#a5cc62', '#7db552', '#d9c96a', '#b9d272', '#e3d489', '#93bd4f', '#c4b45e'].map(col), wald = col('#4c8a45'), sand = col('#ecd9a0'), kies = col('#cdbf98'), grund = col('#5fa894'), moor = col('#a9ad5c'), gras = col('#86bd57');
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const k = j * GW + i, X = X0 + i * CELL, Z = Z0 + j * CELL, x = mx(X), y = my(Z), d = D[k]; pos.set([X, H[k], Z], k * 3);
    const wa = isForest(x, y), wt = sstep(.3, .62, waldDichte(x, y));
    // Feldflur: verdrehtes Schachbrett mit wechselnden Größen
    const u = x * .94 + y * .34, v = y * .94 - x * .34, cx = Math.floor(u / 9 + noise(x / 40, y / 40) * 2), cy = Math.floor(v / (5 + 4 * hash(cx, 7)));
    const ort = Math.min(...ORTE.map(o => Math.hypot(o.x - x, o.y - y) / (o.r + 4)));
    C.copy(ort < 1 ? gras : felder[hash(cx, cy) * felder.length | 0]);
    if (y > 735 && x > 105 && x < 262) C.copy(moor); C.lerp(wald, wa ? Math.max(.8, wt) : wt * .55);
    C.offsetHSL(0, 0, (hash(i, j) - .5) * .025); if (d < 9) C.lerp(d < 0 ? grund : noise(x / 9, y / 9) > .5 ? sand : kies, d < 0 ? 1 : sstep(9, 4, d)); C.toArray(cl, k * 3);
  }
  const P = new T.BufferAttribute(pos, 3), F = new T.BufferAttribute(cl, 3), g0 = new T.BufferGeometry(), full = [];
  for (let j = 0; j < GH - 1; j++) for (let i = 0; i < GW - 1; i++) { const k = j * GW + i; full.push(k, k + GW, k + 1, k + 1, k + GW, k + GW + 1); }
  g0.setAttribute('position', P); g0.setIndex(full); g0.computeVertexNormals(); const N = g0.attributes.normal, n = 34;
  for (let J = 0; J < GH - 1; J += n) for (let I = 0; I < GW - 1; I += n) {
    const ix = []; for (let j = J; j < Math.min(J + n, GH - 1); j++) for (let i = I; i < Math.min(I + n, GW - 1); i++) { const k = j * GW + i; ix.push(k, k + GW, k + 1, k + 1, k + GW, k + GW + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', P); g.setAttribute('normal', N); g.setAttribute('color', F); g.setIndex(ix); g.boundingSphere = new T.Sphere(new T.Vector3(X0 + (I + n / 2) * CELL, 25, Z0 + (J + n / 2) * CELL), n * CELL * .72 + 60);
    const m = new T.Mesh(g, MAT); m.receiveShadow = true; scene.add(m);
  }
}
const LICHTORT = Object.fromEntries(STEGE.map(([id, x, y]) => [id, [wx(x), 6, wz(y)]]));
function wasser() {
  const tx = new Uint8Array(GW * GH); for (let k = 0; k < tx.length; k++) tx[k] = clamp((D[k] + 90) * 2, 0, 255);
  const t = new T.DataTexture(tx, GW, GH, T.RedFormat); t.unpackAlignment = 1; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true;
  wasserMat = new T.ShaderMaterial({ transparent: true, uniforms: { t: { value: t }, uTime, uSun, uNight, uFog, uSky, uSnow, uNah, uWell, uLi: { value: Object.keys(LICHTORT).map(k => new T.Vector3(...LICHTORT[k])) }, o: { value: new T.Vector4(X0 - CELL / 2, Z0 - CELL / 2, GW * CELL, GH * CELL) }, uFar: uWeit },
    vertexShader: 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `uniform sampler2D t; uniform float uTime,uNight,uFar,uNah,uWell; uniform vec3 uLi[9]; uniform vec3 uSun,uFog,uSky; uniform vec4 o; varying vec3 w;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){ float d=-(texture2D(t,(w.xz-o.xy)/o.zw).r*127.5-90.); vec3 V=normalize(cameraPosition-w); float D=distance(cameraPosition,w);
      float a=n(w.xz*.11+uTime*.25)+.5*n(w.xz*.27-uTime*.35); vec2 g=vec2(n(w.xz*.35+uTime*.5)-.5,n(w.xz*.35+7.-uTime*.45)-.5)*exp(-D*.004);
      vec3 c=mix(vec3(.14,.45,.47),vec3(.018,.19,.33),smoothstep(3.,46.,d)); c+=(.02+.03*uWell)*step(.98-uWell*.2,a); c=mix(c,vec3(.9,.95,.98),smoothstep(1.16-uWell*.1,1.2-uWell*.1,a)*step(.62,uWell)*.55*exp(-D*.003));
      float ro=.2+uWell*.4; vec3 N=normalize(vec3(g.x*ro,1.,g.y*ro)); vec3 Rf=reflect(-V,N); vec3 spg=mix(mix(vec3(.17,.33,.24),uFog,.35+.4*smoothstep(200.,1200.,D)),mix(uSky,uFog,.45),smoothstep(.015,.13,Rf.y)); float f=pow(1.-max(dot(N,V),0.),4.); c=mix(c,spg,f*mix(.74,.5,uWell));
      float s=pow(max(dot(N,normalize(uSun+V)),0.),220.); c+=vec3(1.,.93,.75)*smoothstep(.25,.4,s)*.55*(1.-uNight);
      float e=d+sin(uTime*.9+n(w.xz*.12)*9.)*1.1; float foam=(1.-smoothstep(.2,1.1,abs(e-1.6)))*.55+(1.-smoothstep(.0,1.2,abs(d-.4)))*.6; c=mix(c,vec3(.93,.98,1.),clamp(foam,0.,.85)*exp(-D*.0025));
      c*=1.-uNight*.72; if(uNight>.05){ vec3 Nn=normalize(vec3(g.x*.5,1.,g.y*.5)); for(int i=0;i<9;i++){ vec3 L=uLi[i]-w; float l=length(L); vec3 h=normalize(L/l+V); float sp=pow(max(dot(Nn,h),0.),260.); c+=vec3(1.,.74,.36)*sp*uNight*1.15*exp(-l*.0035); } } c=mix(c,uFog,smoothstep(uNah,uFar,D)); gl_FragColor=vec4(c,mix(.62,.97,smoothstep(0.,26.,d))); 
      #include <colorspace_fragment>
    }` });
  const m = new T.Mesh(new T.PlaneGeometry(GW * CELL, GH * CELL).rotateX(-Math.PI / 2).translate(X0 + GW * CELL / 2, 0, Z0 + GH * CELL / 2), wasserMat); m.renderOrder = 1; scene.add(m);
}
function himmel() {
  himmelMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { uSky, uFog, uSun, uNight }, vertexShader: 'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 uSky,uFog,uSun; uniform float uNight; varying vec3 v; float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
    void main(){ vec3 d=normalize(v); vec3 c=mix(uFog,uSky,smoothstep(.0,.42,d.y)); float s=dot(d,normalize(uSun)); c+=vec3(1.,.85,.55)*(smoothstep(.9975,.9982,s)*(1.-uNight)+pow(max(s,0.),24.)*.22*(1.-uNight)); c+=vec3(.9,.93,1.)*uNight*step(.9975,h(floor(d*130.)))*step(.08,d.y); gl_FragColor=vec4(c,1.); 
      #include <colorspace_fragment>
    }` });
  const m = new T.Mesh(new T.SphereGeometry(5200, 24, 16), himmelMat); m.renderOrder = -10; m.frustumCulled = false; scene.add(m); SPOTS.himmel = m;
  alpen(); const r = rng(5);
  const wo = new Bau(); for (const [x, y, z, s] of [[0, 0, 0, 1], [1, .1, .2, .75], [-1.1, -.05, .1, .7], [.4, .5, 0, .7], [-.4, .4, .2, .6], [1.8, -.1, 0, .45]]) wo.ball('#ffffff', x, y, z, s, s * .7, s);
  const W = new T.InstancedMesh(wo.geom(), new T.MeshLambertMaterial({ vertexColors: true, fog: false, emissive: 0xc8d6e6, emissiveIntensity: .45 }), 38), M = new T.Matrix4(); for (let i = 0; i < 38; i++) { const s = 38 + r() * 60; M.compose(new T.Vector3((r() - .5) * 5000, 330 + r() * 240, (r() - .5) * 6400), new T.Quaternion().setFromEuler(new T.Euler(0, r() * 6, 0)), new T.Vector3(s, s * .7, s)); W.setMatrixAt(i, M); } W.frustumCulled = false; scene.add(W); SPOTS.wolken = W;
}
function band(pts, w, y, c, off = 0, von = 0, bis = 1e9, an = 0, aus = 0) { // Streifen entlang einer Strecke
  const P = [], R = []; for (let i = 0; i < pts.length; i++) { const A = pts[Math.max(0, i - 1)], B = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = -(B[1] - A[1]) / L, nz = (B[0] - A[0]) / L; R.push([-1, 0, 1].map(s => { const X = pts[i][0] + nx * (off + s * w / 2), Z = pts[i][1] + nz * (off + s * w / 2); return [X, gridH(X, Z) + y, Z]; })); }
  for (let i = 1; i < R.length; i++) { if (an && i % (an + aus) >= an) continue; for (const s of [0, 1]) P.push(...R[i - 1][s], ...R[i - 1][s + 1], ...R[i][s], ...R[i][s], ...R[i - 1][s + 1], ...R[i][s + 1]); }
  return { P, c };
}
function strassen() {
  const grp = (L, off) => { const p = [], n = [], c = []; for (const { P, c: f } of L) { const k = col(f); for (let i = 0; i < P.length; i += 3) { p.push(P[i], P[i + 1], P[i + 2]); n.push(0, 1, 0); c.push(k.r, k.g, k.b); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: off, polygonOffsetUnits: off * 2 })); m.receiveShadow = true; scene.add(m); };
  const rand = [], lin = [], randA = [], deckeA = [];
  for (const r of ROADS) { randA.push([r, Object.assign(band(r.pts, r.w + 2, .07, '#c9bc98'), { w: r.w + 2 })]); deckeA.push([r, Object.assign(band(r.pts, r.w, r.m ? .125 : .105, r.m === 2 ? '#74797f' : r.m ? '#7c7f83' : '#938e86'), { w: r.w })]); if (r.m === 1) lin.push(ohneKreuzung(band(r.pts, .22, .14, '#fff', 0, 0, 0, 1, 2), ROADS.indexOf(r))); if (r.m === 2) { lin.push(band(r.pts, 1, .15, '#7da85a')); for (const s of [-1, 1]) lin.push(band(r.pts, .2, .15, '#fff', s * 3.7, 0, 0, 1, 2), band(r.pts, .2, .15, '#fff', s * 6.9)); } }
  const rail = []; for (const q of railPts) { rand.push(band(q, 4.4, .16, '#a3927c')); rail.push(band(q, .18, .34, '#e3e7ea', .72), band(q, .18, .34, '#e3e7ea', -.72)); }
  grp(rand, -1); asphalt(randA, -1, 'rand'); asphalt(deckeA, -2, 'decke'); grp(lin.concat(rail), -3);
  pfadeBauen(); setTimeout(() => 0); try { strassenDetail(); } catch (e) { console.error(e); }
  // Schwellen, Leitpfosten, Brückengeländer
  const b = new Bau(); for (const q of railPts) for (let i = 0; i < q.length; i++) { if (q[i][0] < X0 + 200 && i % 2) continue; const A = q[Math.max(0, i - 1)], B = q[Math.min(q.length - 1, i + 1)]; b.at(q[i][0], gridH(...q[i]) + .2, q[i][1], Math.atan2(B[0] - A[0], B[1] - A[1])); for (const o of [-1.33, 0, 1.33]) b.box('#6d5138', 0, 0, o, 2.4, .12, .36); }
  for (const r of ROADS) if (r.m) r.pts.forEach((q, i) => { if (i < 1 || i > r.pts.length - 2 || imKreis89(q[0], q[1], 3)) return; const A = r.pts[i - 1], B = r.pts[i + 1], an = Math.atan2(B[0] - A[0], B[1] - A[1]), y = gridH(...q), nass = [-1, 1].map(s => { const X = q[0] + Math.cos(an) * s * (r.w / 2 + 9), Z = q[1] - Math.sin(an) * s * (r.w / 2 + 9); return uferW(X, Z) < 1; }); b.at(q[0], y, q[1], an);
    if (nass[0] && nass[1]) for (const s of [-1, 1]) b.box('#d5dade', s * (r.w / 2 + .5), .9, 0, .12, .14, 4.1).box('#d5dade', s * (r.w / 2 + .5), .5, 0, .12, .5, .2); else if (i % 9 === 0) for (const s of [-1, 1]) if (roadNear(q[0] + Math.cos(an) * s * (r.w / 2 + 1.2), q[1] - Math.sin(an) * s * (r.w / 2 + 1.2)).d > .8) b.box('#fff', s * (r.w / 2 + 1.2), .5, 0, .16, 1, .12).box('#222', s * (r.w / 2 + 1.2), .85, 0, .18, .16, .14); });
  scene.add(b.mesh(MAT, false));
}
// Schrift auf Tafeln
function tafel(txt, { bg = '#ffd51e', fg = '#15171c', w = 512, h = 200, sub = '', rand = fg, font = 700 } = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, w, h, 22); x.fill(); x.strokeStyle = rand; x.lineWidth = 8; x.beginPath(); x.roundRect(10, 10, w - 20, h - 20, 15); x.stroke(); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = 92; do { x.font = `${font} ${s}px "Baloo 2",sans-serif`; s -= 4; } while (x.measureText(txt).width > w - 60); x.fillText(txt, w / 2, sub ? h * .42 : h * .54); if (sub) { x.font = '500 38px "Baloo 2",sans-serif'; x.fillText(sub, w / 2, h * .76); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
function schild(txt, X, Z, ry, o = {}) { const g = new T.Group(), W = o.W || 2.6, Hh = W * (o.h || 200) / (o.w || 512), y = o.y || 2.3; const m = new T.Mesh(new T.BoxGeometry(W, Hh, .08), [0, 0, 0, 0, 1, 1].map(i => i ? new T.MeshLambertMaterial({ map: o.tex || (o.tex = tafel(txt, o)) }) : MATG)); m.position.y = y; m.castShadow = true; g.add(m, teil(b => { for (const s of [-1, 1]) b.cyl('#9aa0a5', s * W * .38, y / 2, -.07, .05, y, .05, 6); })); g.position.set(X, boden(X, Z), Z); g.rotation.y = ry; g.isSchild = 1; scene.add(g); return g; }
const MATG = new T.MeshLambertMaterial({ color: 0x9aa0a5 });

const frei = []; // belegte Flächen {x,z,r}
const istFrei = (X, Z, r, ro = 3, u = 9) => uferW(X, Z) > u && roadNear(X, Z).d > ro && railNear(X, Z) > r + 3 && !frei.some(f => Math.hypot(f.x - X, f.z - Z) < f.r + r);
/* Riesige Netze über den ganzen See in Kacheln schneiden: gezeichnet und beschattet wird nur, was in der Nähe oder im Blick ist */
const TEILE = []; function weltTeilen() { const CZ = 210, K = new Map(), alt = []; for (const m of scene.children) { const g = m.geometry; if (!m.isMesh || m.isInstancedMesh || !g?.index || m.material !== MAT && m.material !== GLOW || !m.visible || m.children.length || m.position.lengthSq() || m.rotation.y || m.renderOrder || !g.attributes.normal || !g.attributes.color?.normalized) continue; const s = g.boundingSphere; if (!s || s.radius < 115) continue; const n = g.index.count / 3; if (n < 100) continue; alt.push(m); const P = g.attributes.position.array, I = g.index.array, kn = (m.material === MAT ? 'm' : 'g') + (m.castShadow ? 1 : 0) + (m.receiveShadow ? 1 : 0) + (m.nah9 || 0), L = new Map(); for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, k = Math.floor((P[a] + P[b] + P[c]) / 3 / CZ) * 1000 + Math.floor((P[a + 2] + P[b + 2] + P[c + 2]) / 3 / CZ); let l = L.get(k); if (!l) L.set(k, l = []); l.push(i); } for (const [k, l] of L) { const q = kn + '|' + k; if (!K.has(q)) K.set(q, { m, L: [] }); K.get(q).L.push([g, l]); } }
  for (const { m, L } of K.values()) { let nv = 0, ni = 0; const M = L.map(([g, l]) => { const V = new Map(), I = g.index.array; for (const i of l) for (let j = 0; j < 3; j++) if (!V.has(I[i + j])) V.set(I[i + j], nv++); ni += l.length * 3; return V; }), P = new Float32Array(nv * 3), N = new Int8Array(nv * 3), C = new Uint16Array(nv * 3), X = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let o = 0; L.forEach(([g, l], q) => { const I = g.index.array, p = g.attributes.position.array, n = g.attributes.normal.array, c = g.attributes.color.array; for (const [a, b] of M[q]) for (let j = 0; j < 3; j++) { P[b * 3 + j] = p[a * 3 + j]; N[b * 3 + j] = n[a * 3 + j]; C[b * 3 + j] = c[a * 3 + j]; } for (const i of l) for (let j = 0; j < 3; j++) X[o++] = M[q].get(I[i + j]); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3, true)); g.setAttribute('color', new T.BufferAttribute(C, 3, true)); g.setIndex(new T.BufferAttribute(X, 1)); g.computeBoundingSphere(); const t = new T.Mesh(g, m.material); t.castShadow = m.castShadow; t.receiveShadow = m.receiveShadow; t.matrixAutoUpdate = false; scene.add(t); TEILE.push({ m: t, x: g.boundingSphere.center.x, z: g.boundingSphere.center.z, r: g.boundingSphere.radius, d: m.nah9 || (m.castShadow ? 2600 : 1000) }); } for (const m of alt) { scene.remove(m); m.geometry.dispose(); } }
const WELTM = []; /* kleine Orte: erst ab einer gewissen Nähe zeichnen */ function weltFern() { const D = (touch ? 420 : 640) * (stufe > 1 ? .75 : 1) + (me.mode === 'heli' || me.mode === 'gleit' ? 160 : 0), X = cam.position.x, Z = cam.position.z; for (const q of TEILE) q.m.visible = Math.hypot(q.x - X, q.z - Z) - q.r < q.d * [1, .85, .7, .55][stufe]; for (const q of WELTM) q.m.visible = Math.hypot(q.x - X, q.z - Z) - q.r < D * (q.r > 45 || /diessen|andechs|haus|kirche/.test(q.n) ? 1.7 : 1); }
function setze(X, Z, ry, r, fn, hw, hd, top, dy = 0) { const y = gridH(X, Z) + dy; fn(y); frei.push({ x: X, z: Z, r }); if (hw) block(X, Z, ry, hw, hd, y + top); return y; }

function orte() {
  const bigs = {}; // Wahrzeichen zuerst, damit die Häuser Platz lassen
  const B = {}, holen = id => B[id] || (B[id] = [new Bau(), new Bau()]);
  const LM = (id, x, y, ry, r, fn, hw, hd, top) => { const [b, g] = holen(id), X = wx(x), Z = wz(y); setze(X, Z, ry, r, h => { b.at(X, h, Z, ry); g.at(X, h, Z, ry); fn(b, g, X, h, Z); }, hw, hd, top); SPOTS[id] = { X, Z }; };
  const PI = Math.PI;
  LM('diessen', 67, 695, PI / 2, 26, muenster, 17, 18, 30);
  LM('andechs', 351, 581, -PI * .5, 27, andechs);
  LM('herrsching', 345, 454, -PI / 2, 14, schloesschen, 9, 7, 14);
  LM('schondorf', 69, 176, PI / 2, 13, jakob, 4, 9, 14);
  LM('wirt', 69, 157, PI / 2, 25, wirtBauen, 7.5, 6, 10);
  LM('breitbrunn', 233, 236, 0, 14, (b, g) => kirche(b, g, { t: 19 }), 5, 12, 18);
  LM('inning', 280, 9, PI, 15, (b, g) => kirche(b, g, { t: 21, wand: '#fbe2b4' }), 5, 12, 18);
  LM('eching', 104, 32, 0, 12, (b, g) => kirche(b, g, { w: 7, d: 13, h: 6, t: 15, tr: 1.7, wand: '#fffaf0' }), 4, 9, 14);
  LM('utting', 24, 285, PI / 2, 15, (b, g) => kirche(b, g, { t: 20 }), 5, 12, 18);
  LM('greifenberg', 36, 53, PI, 17, (b, g) => { b.box('#f8e6bf', 0, 5, 0, 20, 10, 12).roof('#8e3a2c', 0, 10, 0, 13.5, 6, 21.5, PI / 2); for (const s of [-1, 1]) b.cyl('#f8e6bf', s * 10, 6.5, 6, 2.6, 13, 2.6, 10).cone('#8e3a2c', s * 10, 15.6, 6, 3.4, 5.4, 10); b.box('#5d3b22', 0, 1.8, 6.1, 2.4, 3.6, .2); for (let x = -7; x <= 7; x += 3.5) for (const y of [3.6, 7.2]) if (x || y > 5) g.box('#fff', x, y, 6.04, 1.3, 1.8, .1); }, 12, 8, 14);
  LM('holzhausen', 64, 388, PI / 2, 12, (b, g) => { b.box('#f4efe2', 0, 3.5, 0, 12, 7, 9).roof('#7a4438', 0, 7, 0, 13.6, 5.5, 10.6).box('#2f6690', 0, 4.1, 4.6, 10, .5, .15).box('#8a5a34', 4.6, .9, 7, .1, 1.8, .1).box('#fff', 4.6, 1.6, 7, 1.5, 1.1, .08, -.2).box('#3d8fd6', 4.6, 1.45, 7.06, 1.2, .4, .06, -.2).ball('#f5c542', 4.9, 1.85, 7.04, .15); for (const x of [-4, 0, 4]) for (const y of [2, 5.4]) g.box('#fff', x, y, 4.54, 1.5, 1.6, .1); }, 7, 5.5, 9);
  LM('stegen', 228, 23, PI, 15, (b, g, X, h, Z) => { haus(b, g, rng(3), 13, 11, 6.6); for (let i = 0; i < 8; i++) if (roadNear(...lok({ X, Z, ry: PI }, -7.5 + (i % 4) * 5, 10 + (i >> 2) * 4.6)).d > 2.6) schirm(b, -7.5 + (i % 4) * 5, 10 + (i >> 2) * 4.6, i % 2 ? '#fff' : '#3d8fd6'); }, 7.5, 6.5, 9);
  LM('suedufer', 219, 800, 0, 7, b => { for (const x of [-1.8, 1.8]) for (const z of [-1.8, 1.8]) b.cyl('#8a5a34', x, 3.6, z, .16, 9, .16, 6); b.box('#c9975a', 0, 6, 0, 4.6, .2, 4.6).roof('#6b8f4b', 0, 8.6, 0, 5.4, 1.5, 5.4); for (const s of [-1, 1]) b.box('#a5733f', s * 2.2, 6.7, 0, .12, 1, 4.6).box('#a5733f', 0, 6.7, s * 2.2, 4.6, 1, .12); for (let i = 0; i < 9; i++) b.box('#a5733f', 0, i * .65 + .4, 2.6, .9, .1, .12); }, 2.4, 2.4, 5);
  LM('alban', 100, 635, 0, 9, (b, g) => kirche(b, g, { w: 6, d: 10, h: 5.5, t: 11, tr: 1.4 }), 3.5, 7, 12);
  diessenBauen(holen); bahnhoefe(holen); treffenPlatz(); badBauen(holen); hoefeBauen(holen); kulisseReserve(); kinoPlatz(holen); kulissePlaetze(holen); momentePlaetze(holen); ortsPlaetze(holen); plaetze(holen);
  // Maibäume
  for (const [x, y] of [[345, 437], [29, 299], [82, 716], [50, 169], [226, 251], [57, 528]]) { const X = wx(x), Z = wz(y); if (roadNear(X, Z).d > .8) setze(X, Z, 0, 3, h => holen('mai')[0].at(X, h, Z) && maibaum(holen('mai')[0], 0, 0)), solid({ x: X, z: Z, r: .3, top: 99 }); }
  // Häuser entlang der Straßen
  for (const o of [...ORTE, ...WEILER.map(([x, y, r, h, n]) => ({ x, y, r, h, n }))]) {
    const r = rng(o.x * 91 + o.y * 7 | 0), [b, g] = holen('h' + (o.n || o.x)), cand = [], X = wx(o.x), Z = wz(o.y), R = o.r * S * (o.id ? 1.3 : 1);
    for (const rd of ROADS) if (rd.m < 2) rd.pts.forEach((q, i) => { const d = Math.hypot(q[0] - X, q[1] - Z); if (d < R && i % 2 === 0 && i < rd.pts.length - 1) { const n = rd.pts[i + 1], an = Math.atan2(n[0] - q[0], n[1] - q[1]); for (const s of [-1, 1]) for (const t of [0, 1]) cand.push({ q, an, s, t, w: rd.w, k: d * .7 + t * 45 + r() * 30 }); } });
    cand.sort((a, c) => a.k - c.k); let n = 0;
    for (const c of cand) { if (n >= o.h) break; const w = 8.5 + r() * 3.5, dp = 8 + r() * 4, off = c.w / 2 + dp / 2 + 4 + c.t * (17 + r() * 5), x = c.q[0] + Math.cos(c.an) * c.s * off, z = c.q[1] - Math.sin(c.an) * c.s * off, ra = Math.max(w, dp) * .62;
      if (!istFrei(x, z, ra + 2.3, dp / 2 + 1.5, 17)) continue; const ry = Math.atan2(c.q[0] - x, c.q[1] - z), h = 5.6 + r() * 1.6; n++;
      const lo = Math.min(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(k => gridH(x + k[0] * w * .5, z + k[1] * dp * .5))), y0 = gridH(x, z);
      setze(x, z, ry, ra, y => { const yy = Math.max(y0 - .8, lo + .3); b.at(x, yy, z, ry); g.at(x, yy, z, ry); const LD = c.t === 0 && o.h > 13 && n <= (o.h > 30 ? 6 : 2); hausNeu(b, g, r, w, dp, h, x, z, LD); HAUSPL.push({ x, z, ry, w, dp, art: hausArt(x, z, LD), laden: c.t === 0 && o.h > 13 && n <= (o.h > 30 ? 6 : 2) }); if (c.t === 0 && o.h > 13 && n <= (o.h > 30 ? 6 : 2)) laden(b, g, o, n, w, dp, x, yy, z, ry); { const gx = x - Math.sin(ry) * (dp / 2 + 3), gz = z - Math.cos(ry) * (dp / 2 + 3), h0 = hash(x, z); if (h0 < .86 && roadNear(gx, gz).d > 5 && uferW(gx, gz) > 16 && railNear(gx, gz) > 8 && !frei.some(f => (f.x !== x || f.z !== z) && Math.hypot(f.x - gx, f.z - gz) < f.r + 4.5) && Math.abs(gridH(gx, gz) - y0) < .9) { h0 < .14 ? garten(b, w, dp, h0) : gartenNeu(b, w, dp, x, z); frei.push({ x: gx, z: gz, r: 4.4 }); } }
        if (r() < .55) { b.ball('#4f9a45', w / 2 + 1.1, .4, dp / 2 + .8, .9, .8, .9).ball('#5aa84c', -w / 2 - 1.1, .4, dp / 2 + .6, .8, .75, .8); } if (r() < .3) { b.box('#8a5a34', w * .3, .45, dp / 2 + 1, 1.7, .12, .5).box('#8a5a34', w * .3, .8, dp / 2 + .76, 1.7, .5, .08); } }, w / 2, dp / 2, hausHoch(x, z, h, c.t === 0 && o.h > 13 && n < (o.h > 30 ? 6 : 2)) + 2);
    }
  }
  for (const k in B) for (const i of [0, 1]) { const q = B[k][i]; if (!q.p.length) continue; const m = q.mesh(i ? GLOW : MAT, !i), g = m.geometry; q.p = q.n = q.c = q.i = []; scene.add(m); const s = g.boundingSphere; if (s.radius < 110) WELTM.push({ m, x: s.center.x, z: s.center.z, r: s.radius, n: k }); }
}
function stege() {
  const b = new Bau(), r = rng(8);
  const holz = (X, Z, ry, len, w, y = 1.35) => { b.at(X, 0, Z, ry); stegB(b, len, w, y); plat(X, Z, ry, w / 2, len / 2 + .3, y); };
  for (const [id, x, y, dx, dy] of STEGE) { const ln = Math.hypot(dx, dy), ux = dx / ln, uz = dy / ln; let X = wx(x), Z = wz(y), k = 0; while (uferW(X, Z) > 0 && k++ < 120) { X += ux; Z += uz; } const L = 40, ry = Math.atan2(ux, uz); X -= ux * 8; Z -= uz * 8;
    { const l1 = 57 * .62, m = L - 4.5 - l1 / 2; holz(X + ux * m, Z + uz * m, ry, l1, 3.4); } // endet genau an der Plattform
    const ex = X + ux * (L - 2), ez = Z + uz * (L - 2); holz(ex, ez, ry, 5, 11);
    b.at(ex, 0, ez, ry); leiterB(b, -5.6, .4, 1.35); b.at(ex, 1.35, ez, ry); for (const s of [-1, 1]) b.cyl('#e9e4da', s * 5, 1.5, 1.8, .1, 3, .08, 6).ball('#ffe9a8', s * 5, 3.1, 1.8, .28, .28, .28, 1); b.cyl('#fff', 4.4, .7, -1.9, .1, 1.4).add(geo('tor'), '#e0353f', 4.4, 1.2, -1.75, .38, .38, .38);
    const o = ORTE.find(o => o.id === id); schild('Steg ' + o.n, X + ux * 4 + uz * 2.6, Z + uz * 4 - ux * 2.6, ry + Math.PI, { bg: '#1f5fa8', fg: '#fff', W: 2.8, y: 2.5, sub: 'Dampferanlegestelle' });
    KISTEN.docks[id] = { x: ex, z: ez, px: ex + ux * 9, pz: ez + uz * 9, n: o.n, ux, uz };
    // SUP-Bretter neben dem Steg
    for (const s of [-1, 1]) { const bx = X + ux * 17 + uz * s * 5.2, bz = Z + uz * 17 - ux * s * 5.2; KISTEN.boards.push({ x: bx, z: bz, h: ry + s * .3, c: s < 0 ? '#ff7a45' : '#ffcf3a', id }); }
    frei.push({ x: X, z: Z, r: 12 }); }
  // Sprungturm im Strandbad Utting
  let X = wx(62), Z = wz(319); while (uferW(X, Z) > 0) X += 1; X -= 5; holz(X + 24 - 19 * .62, Z, Math.PI / 2, 38 * .62, 3); const tx = X + 27, y3 = [3.4, 6.4, 11.4]; holz(tx, Z, Math.PI / 2, 6, 7); b.at(tx, 0, Z);
  for (const x of [-2.6, 2.6]) for (const z of [-2.6, 2.6]) b.cyl('#8a5a34', x, 5, z, .22, 16, .2, 7); for (const y of y3) { b.box('#c39a66', .8, y - .1, 0, 8, .2, 5.6); plat(tx + .8, Z, 0, 4, 2.8, y); for (const z of [-2.7, 2.7]) b.box('#a5733f', -.2, y + .95, z, 5.6, .1, .1).box('#a5733f', -.2, y + .5, z, 5.6, .1, .1); } b.roof('#a63d2b', 0, 13.8, 0, 7, 2.2, 7); for (let y = 1.6; y < 11; y += .5) b.box('#77492a', -2.8, y, 0, .12, .1, 1.2); for (const z of [-.6, .6]) b.box('#77492a', -2.8, 6.4, z, .14, 10.4, .12);
  KISTEN.turm = { x: tx - 1.6, z: Z, y: [1.35, ...y3] }; SPOTS.turm = { X: tx, Z }; frei.push({ x: X - 4, z: Z, r: 16 });
  const m = b.mesh(); scene.add(m); schild('Strandbad Utting', X - 7, Z + 4, -Math.PI / 2, { bg: '#1f5fa8', fg: '#fff', W: 3.4, sub: 'Sprungturm' });
}
function ausstattung() { // Ortsschilder, Stempelstellen, Autos, Leute, Brezn
  const r = rng(77);
  for (const o of ORTE) {
    const sp = o.st, sx = wx(sp[0]), sz = wz(sp[1]); let X = sx, Z = sz; for (let k = 0; k < 80 && (roadNear(X, Z).d < 1.6 || uferW(X, Z) < 4 || frei.some(f => f.r > 5 && f.r < 14.5 && Math.hypot(f.x - X, f.z - Z) < f.r * .9 + 1)); k++) { X = sx + Math.cos(k * 2.4) * k * .35; Z = sz + Math.sin(k * 2.4) * k * .35; }
    const g = teil(b => b.cyl('#77492a', 0, .55, 0, .13, 1.1, .13, 7).box('#ffd51e', 0, 1.25, 0, .9, .55, .7).roof('#b4472f', 0, 1.52, 0, 1.2, .42, .95).cyl('#e0353f', 0, 1.3, .38, .17, .08, .17, 12, Math.PI / 2)); g.position.set(X, gridH(X, Z), Z); scene.add(g); solid({ x: X, z: Z, r: .5, top: 99 }); frei.push({ x: X, z: Z, r: 3 });
    const ring = new T.Mesh(new T.TorusGeometry(1.7, .09, 6, 32).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffd51e, transparent: true, opacity: .9 })); ring.position.set(X, g.position.y + .2, Z); scene.add(ring); KISTEN.stamps.push({ id: o.id, o, x: X, z: Z, ring });
    // Autos am Straßenrand
    if (o.id !== 'suedufer') { let best = null, m = 1e9; for (const rd of ROADS) if (rd.m < 2) rd.pts.forEach((q, i) => { const d = Math.hypot(q[0] - X, q[1] - Z); if (d > 9 && d < m && i > 3 && i < rd.pts.length - 4) { m = d; best = [q, rd.pts[i + 1], rd.w]; } }); const [q, n, w] = best, an = Math.atan2(n[0] - q[0], n[1] - q[1]), k = KISTEN.cars.length; KISTEN.cars.push({ x: q[0] - Math.cos(an) * (w / 2 + 1.2), z: q[1] + Math.sin(an) * (w / 2 + 1.2), h: an, typ: { diessen: 'foehn', schondorf: 'renke', utting: 'foehn', herrsching: 'renke' }[o.id] || ['flitzer', 'bus', 'cabrio', 'flitzer', 'traktor'][k % 5], c: ['#e0353f', '#2f9e8f', '#3d6fd6', '#ffb52e', '#3f8f47', '#e86aa0'][k % 6] }); }
    // Einwohner
    const wo = [], R = o.r * S * .8; for (const rd of ROADS) if (rd.m < 2) for (const q of rd.pts) if (Math.hypot(q[0] - X, q[1] - Z) < R) wo.push([q, rd.w]); for (let i = 0; i < (o.h > 30 ? 4 : 2) && wo.length; i++) { const [q, w] = wo[r() * wo.length | 0], a = r() * 6.3; let nx = q[0] + Math.cos(a) * (w / 2 + 2.5), nz = q[1] + Math.sin(a) * (w / 2 + 2.5); if (roadNear(nx, nz).d > 1 && istFrei(nx, nz, .5, 1, 4)) KISTEN.npcs.push({ x: nx, z: nz, ort: o.id }); }
  }
  // weitere geparkte Autos, Roller und Räder am Straßenrand
  KISTEN.kamine = KAMIN; const pr = rng(31), plaetze = []; for (const o of [...ORTE, ...WEILER.map(w => ({ x: w[0], y: w[1], r: w[2], h: w[3] }))]) { const L = []; for (const rd of ROADS) if (rd.m < 2) rd.pts.forEach((q, i) => { if (i > 2 && i < rd.pts.length - 3 && Math.hypot(q[0] - wx(o.x), q[1] - wz(o.y)) < o.r * S) L.push([q, rd.pts[i + 1], rd.w]); }); let n = 0; for (let t = 0; t < 90 && L.length && n < Math.max(2, Math.round(o.h / 7)); t++) { const [q, e, w] = L[pr() * L.length | 0], s = pr() < .5 ? 1 : -1, an = Math.atan2(e[0] - q[0], e[1] - q[1]) + (s < 0 ? Math.PI : 0), X = q[0] - Math.cos(an) * (w / 2 + 1.2), Z = q[1] + Math.sin(an) * (w / 2 + 1.2); if (roadNear(X, Z).d < .7 || !istFrei(X, Z, 1.6, .5, 5) || [...KISTEN.cars, ...plaetze].some(c => Math.hypot(c.x - X, c.z - Z) < 7)) continue; plaetze.push({ x: X, z: Z, h: an, typ: ['kombi', 'flitzer', 'rad', 'kombi', 'bus', 'roller', 'cabrio', 'laster', 'rad'][pr() * 9 | 0], c: ['#d9363e', '#2f6bd0', '#f4f1e8', '#7fb04a', '#ffb52e', '#2f9e8f', '#9aa6b3', '#e86aa0'][pr() * 8 | 0] }); n++; } }
  plaetze.forEach((q, i) => { if (i % 12 === 1) q.typ = 'foehn'; else if (i % 12 === 7) q.typ = 'renke'; else if (i % 6 === 0) q.typ = 'roller'; else if (i % 6 === 3) q.typ = 'eroller'; else if ([2, 5, 8, 10].includes(i % 12)) q.typ = altTypen()[(i * 5) % 23]; if (AUTOS[q.typ].alt) q.c = altFarbe(q.typ, i); });
  { // Oldtimer direkt am Start: freier Platz an Land neben dem Steg in Dießen
    const d = KISTEN.docks.diessen, bx = d.x - d.ux * 42, bz = d.z - d.uz * 42; let best = null, m = 1e9; for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) { const X = bx + i, Z = bz + j, q = Math.hypot(X - bx, Z - bz); if (q > 4.5 && q < m && (X - bx) * -d.uz + (Z - bz) * d.ux > 3.5 && roadNear(X, Z).d > .4 && uferW(X, Z) > 3.5 && railNear(X, Z) > 5 && !push({ x: X, z: Z }, 2.2, 0) && !PLAT.some(p => Math.hypot(p.x - X, p.z - Z) < 3 || Math.abs((X - p.x) * p.c - (Z - p.z) * p.s) < p.hw + 2.6 && Math.abs((X - p.x) * p.s + (Z - p.z) * p.c) < p.hd + 2.6)) { m = q; best = [X, Z]; } } if (best) { KISTEN.start = { x: best[0], z: best[1], h: Math.PI, typ: 'kurfuerst', c: '#7c2f3a' }; KISTEN.cars.push(KISTEN.start); frei.push({ x: best[0], z: best[1], r: 6 }); } }
  KISTEN.cars.push(...plaetze);
  // Ortstafeln an der Ringstraße
  for (const o of ORTE) for (const rd of ROADS) if (rd.m === 1) { let drin = false; rd.pts.forEach((q, i) => { const d = Math.hypot(q[0] - wx(o.x), q[1] - wz(o.y)) < (o.r + 3) * S; if (i && d !== drin && i < rd.pts.length - 2) { const n = rd.pts[i + 1], an = Math.atan2(n[0] - q[0], n[1] - q[1]) + (d ? 0 : Math.PI), X = q[0] - Math.cos(an) * (rd.w / 2 + 2.2), Z = q[1] + Math.sin(an) * (rd.w / 2 + 2.2); if (roadNear(X, Z).d > 1.2 && uferW(X, Z) > 2) { schild(o.n, X, Z, an + Math.PI, { sub: 'am Ammersee', ...(o.id === 'woerthsee' || o.id === 'andechs' ? { sub: '' } : {}) }); frei.push({ x: X, z: Z, r: 2.5 }); } } drin = d; }); }
  strassenDetails(); KISTEN.cars.push(...treffenAutos()); for (const [x, z] of [[-13, 9.4], [-14.6, 9.6]]) if (DO.skate) { const [X, Z] = lok(DO.skate, x, z); KISTEN.cars.push({ x: X, z: Z, h: .4, typ: 'skateboard', c: '#e86aa0' }); }
  // Brezn: an Straßen, Stegen und Ufern
  const br = []; for (const o of ORTE) for (let i = 0; i < 3; i++) { for (let t = 0; t < 40; t++) { const a = r() * 6.3, q = r() * o.r * S, X = wx(o.x) + Math.cos(a) * q, Z = wz(o.y) + Math.sin(a) * q; if (istFrei(X, Z, 1.2, -9, 3)) { br.push([X, Z]); break; } } } for (const k in KISTEN.docks) br.push([KISTEN.docks[k].x, KISTEN.docks[k].z]); RING_P().forEach((q, i) => { if (i % 170 === 60) br.push(q); }); KISTEN.brezn = br.map(([x, z], i) => ({ x, z, i, y: boden(x, z) + 1.1 }));
  const im = new T.InstancedMesh(brezn(), new T.MeshLambertMaterial({ vertexColors: true, emissive: 0x4a2400 }), br.length); im.frustumCulled = false; im.castShadow = true; scene.add(im); KISTEN.breznMesh = im;
}
const RING_P = () => ROADS[1].pts;
function natur() {
  const r = rng(4242), ch = new Map(), CH = 270, tu = (typ, X, Z, s) => { const k = typ + '|' + Math.floor(X / CH) + '|' + Math.floor(Z / CH); if (!ch.has(k)) ch.set(k, []); ch.get(k).push([X, gridH(X, Z) - .1, Z, s, r() * 6.3]); if (typ !== 'schilf' && typ !== 'busch') solid({ x: X, z: Z, r: .45 * s, top: 99, baum: 1 }); };
  const grid = new Set(); for (const f of frei) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) grid.add(sk(f.x + i * 16, f.z + j * 16)); const ok = (X, Z, q, u) => RDat(X, Z) > q && pfadNah(X, Z) > 2.9 && uferW(X, Z) > u && (!grid.has(sk(X, Z)) || !frei.some(f => Math.hypot(f.x - X, f.z - Z) < f.r + 2.4));
  const RDat = (X, Z) => gridAt(RD, X, Z), st = 11.5;
  for (let Z = Z0 + 8; Z < Z0 + (GH - 2) * CELL; Z += st) for (let X = X0 + 8; X < X0 + (GW - 2) * CELL; X += st) {
    const x = X + (r() - .5) * st * .8, z = Z + (r() - .5) * st * .8, px = mx(x), py = my(z), out = px < -12 || py < -14 || px > 376 || py > 820; if (out && r() < .45) continue;
    const w = isForest(px, py); if (w ? ok(x, z, 5.5, 5) : r() < .035 && ok(x, z, 6, 6)) tu(w ? (noise(px / 14, py / 14) > .47 ? 'tanne' : r() < .85 ? 'laub' : 'birke') : r() < .6 ? 'laub' : 'birke', x, z, .8 + r() * .65);
    if (w && r() < .42) { const bx = x + (r() - .5) * 8, bz = z + (r() - .5) * 8; if (ok(bx, bz, 4, 5)) tu('busch', bx, bz, .7 + r() * .7); }
  }
  for (let i = 0; i < 34000; i++) { const X = X0 + r() * GW * CELL, Z = Z0 + r() * GH * CELL, d = uferW(X, Z); if (d > 3 || d < -8) continue; const y = my(Z), x = mx(X); if (noise(x / 7 + 50, y / 7) < (y > 700 ? .27 : .56) || Math.abs(RDat(X, Z)) < 6 || frei.some(f => Math.hypot(f.x - X, f.z - Z) < f.r + 5) || PLAT.some(q => Math.hypot(q.x - X, q.z - Z) < q.R + 4)) continue; tu('schilf', X, Z, .8 + r() * .6); }
  const M = new T.Matrix4(), Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
  for (const [k, L] of ch) { const [typ, i, j] = k.split('|'), c = new T.Vector3((+i + .5) * CH, 20, (+j + .5) * CH), e = { c, typ, m: [] }; baumGeo[typ].forEach((g, lod) => { if (!g) return; const im = new T.InstancedMesh(g, MATT, L.length); if (lod) im.instanceMatrix = e.m[0].instanceMatrix; else L.forEach((q, n) => { M.compose(new T.Vector3(q[0], q[1], q[2]), Q.setFromAxisAngle(up, q[4]), new T.Vector3(q[3], q[3], q[3])); im.setMatrixAt(n, M); }); im.castShadow = !lod && typ !== 'schilf' && typ !== 'busch'; im.receiveShadow = !lod; im.computeBoundingSphere(); im.visible = false; scene.add(im); e.m.push(im); }); baumFelder.push(e); }
  // Gras und Blumen rund um die Spielfigur
  const gb = new Bau(); for (let i = 0; i < 4; i++) gb.cone(i % 2 ? '#7fbf4d' : '#95cf5c', Math.cos(i * 1.7) * .16, .22, Math.sin(i * 1.7) * .16, .05, .55, 3, .15 * Math.cos(i), 0, .2 * Math.sin(i * 2)); const fb = new Bau(); fb.cyl('#6aa83f', 0, .2, 0, .025, .4, .02, 4).ball('#ffffff', 0, .43, 0, .13, .06, .13).ball('#ffd23f', 0, .47, 0, .06, .05, .06);
  SPOTS.gras = [[gb, 1500, 1], [fb, 260, 2]].map(([b, n, seed]) => { const im = new T.InstancedMesh(b.geom(), MATT, n); im.frustumCulled = false; im.receiveShadow = true; im.seed = seed; scene.add(im); return im; }); SPOTS.grasXZ = [1e9, 1e9];
}
const GRASWEG = [];
function grasUpdate(X, Z) { if (Math.hypot(SPOTS.grasXZ[0] - X, SPOTS.grasXZ[1] - Z) < 7) return; SPOTS.grasXZ = [X, Z]; const M = new T.Matrix4(), Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
  for (const im of SPOTS.gras) { const n = im.count, W = im.seed === 1 ? 90 : 110, m = Math.ceil(Math.sqrt(n)); for (let i = 0; i < n; i++) { const cell = W / m, gx = Math.floor(X / cell) - (m >> 1) + i % m, gz = Math.floor(Z / cell) - (m >> 1) + (i / m | 0), x = (gx + hash(gx * im.seed, gz)) * cell, z = (gz + hash(gz, gx * im.seed + 9)) * cell, ok = !GRASWEG.some(q => { const dx = x - q[0], dz = z - q[1]; return Math.abs(dx * q[2] - dz * q[3]) < q[4] && Math.abs(dx * q[3] + dz * q[2]) < q[5]; }) && uferW(x, z) > 9 && gridAt(RD, x, z) > 2.5 && roadNear(x, z).d > 1.2 && pfadNah(x, z) > 1.6 && !(roadNear(x, z).d < 4.2 && imOrt(x, z)), s = ok ? .8 + hash(gx, gz + 3) * .8 : 0; M.compose(new T.Vector3(x, gridH(x, z), z), Q.setFromAxisAngle(up, gx * 1.3), new T.Vector3(s, s, s)); im.setMatrixAt(i, M); } im.instanceMatrix.needsUpdate = true; } }
const sicht = { nah: 230, fern: 1500 };
function baumSicht(p) { for (const e of baumFelder) { const d = Math.hypot(e.c.x - p.x, e.c.z - p.z); const sch = e.typ === 'schilf'; e.m[0].visible = d < (sch ? 420 : e.typ === 'busch' ? Math.min(300, sicht.nah + 40) : sicht.nah + 60); if (e.m[1]) e.m[1].visible = !e.m[0].visible && d < sicht.fern; } }

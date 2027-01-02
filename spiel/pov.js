// Sequenzen aus den eigenen Augen: Seerose am Ufer, Anstoßen, Foto, Essen
let pov = null, povArm = null, povKrug = null, povBissen = null; const pv = { yaw: 0, pit: 0, an: false };
const HANDZIEL = new T.Vector3(), OBEN = new T.Vector3(0, 1, 0), VA = new T.Vector3();
function povArme() { // Unterarme mit Ärmel in den Farben der gewählten Figur
  if (povArm?.look === sp.look && povArm.ko === moCode00()) return povArm; if (povArm) cam.remove(povArm.G); const L = moTracht00(LOOKS[sp.look], moCode00()), G = new T.Group(), haut = L.haut || '#f3c39b', M = f => { const b = new Bau(); f(b); return new T.Mesh(b.geom(), HELL); };
  const arm = s => { const g = new T.Group(), a = M(b => b.cyl(haut, 0, .5, 0, .05, 1, .042, 10)), e = M(b => b.cyl(L.hemd, 0, .24, 0, .085, .5, .072, 10)), h = M(b => { b.ball(haut, 0, 0, 0, .062, .058, .075, 1).ball(haut, -s * .05, .025, -.02, .022, .022, .045, 1); for (let i = 0; i < 4; i++) b.ball(haut, (i - 1.5) * .027, .018, -.06, .018, .02, .034, 1); }); g.add(a, e, h); g.a = a; g.e = e; g.h = h; g.s = s; g.visible = false; G.add(g); return g; }; cam.add(G); scene.add(cam); return povArm = { G, look: sp.look, ko: moCode00(), r: arm(1), l: arm(-1) };
}
function hand(g, x, y, z) { g.visible = true; const E0 = VA.set(g.s * .42, -.85, -.12); HANDZIEL.set(x, y, z); const d = HANDZIEL.clone().sub(E0), n = d.length(); g.h.position.copy(HANDZIEL); for (const m of [g.a, g.e]) { m.position.copy(E0); m.quaternion.setFromUnitVectors(OBEN, d.clone().divideScalar(n)); m.scale.set(1, n, 1); } }
const blende = v => { $('blende').style.opacity = v; };
/* ---------- Ablauf starten und beenden ---------- */
function povStart(art, dauer) { if (pov || me.mode !== 'sitz') return false; pov = { art, t: 0, dauer }; pv.an = false; kam.frei = 0; povArme(); ziel = null; return true; }
function povEnde() { if (!pov) return; const a = pov.art; if (a === 'foto') povUhrEnde(pov); pov = null; pv.an = false; blende(0); if (mocR) for (const m of mocR) { m.visible = false; m.yaw = undefined; } $('sucher').hidden = true; if (povKrug) povKrug.visible = false; if (povArm) povArm.r.visible = povArm.l.visible = false; 
  if (a === 'seerose' && zig) { const da = zig.t > 2.5; zig.t = -1; zig.G.visible = false; zig.p.visible = true; if (da) { zig.p.rest--; if (!ich.r) raucherIn(ich); ich.r.an = 40; ich.r.t = 2; } } if (a === 'foto') wirt.kam.visible = true; me.prost = 0; }
function nimmSeerose() { const s = wirt; if (!sp.rauch) return meld('Raucher sind in den Einstellungen ausgeschaltet'); if (pov) return; let k = s.pk.findIndex((p, i) => i < 2 && p.rest > 0 && p !== s.pLetzt); if (k < 0) k = s.pk.findIndex(p => p.rest > 0); if (k < 0) return meld('Alle Schachteln sind leer'); zigAus(); s.pLetzt = s.pk[k]; zig = zig || zigBauen(); zig.p = s.pk[k]; zig.t = -1; povStart('seerose', 20.2); }
function povProst() { if (povStart('prost', 6.2)) { wirtSag(wirt.gast, 'Prost, Männer!', 2200); wirt.pr = 0; } }
function povFoto() { if (wirt.foto) return meld('Moment, gerade wird schon geknipst'); if (povStart('foto', 7.6)) wirtSag(wirt.L[wirt.f0 + 6], 'Nimm eine in die Hand, das wird gut!', 1500); }
/* ---------- Seerose: Schachtel am Tisch, dann Schnitt ans Ufer ---------- */
function zigLauf() { } // läuft jetzt innerhalb der Sequenz
function seerose(dt, T0) {
  const z = zig, a = z.t, t = z.t = T0 - 1, A = povArm, ph = (q, r) => sstep(q, r, t), zu = q => a < q && t >= q, see = t > 4.6; A.l.visible = A.r.visible = false;
  if (t < 0) { const q = VA.copy(z.p.getWorldPosition(PV)).applyMatrix4(cam.matrixWorldInverse).clone(), f = sstep(-.75, -.1, t); hand(A.r, mix(.45, q.x, f), mix(-.8, q.y + .05, f), mix(-.5, q.z + .06, f)); z.G.visible = false; return; }
  z.p.visible = false; z.G.visible = true; z.Z.forEach((c, i) => c.visible = i < z.p.rest - (t > 2.5 ? 1 : 0)); z.P.visible = !see; const py = mix(-.75, -.05, ph(0, .8)) - ph(4, 4.6) * .4; z.P.position.set(0, py, 0); z.P.rotation.set(.28 * ph(.8, 1.3), Math.sin(t * .9) * .1 - .18, 0); z.D.rotation.x = -2.1 * ph(.9, 1.6) + 2.1 * ph(3.7, 4.1);
  if (zu(.9)) Ton.p(900, .05, 'square', .06); if (zu(1.7)) meld(`Seerose: noch ${z.p.rest} drin`); if (zu(3.7)) Ton.p(700, .05, 'square', .06);
  const i = z.p.rest - 1, x0 = (i % 6 - 2.5) * .048, h = ph(2.5, 3.4), C = z.C; C.visible = t > 2.5;
  if (!see) { hand(A.l, -.13, py - .2, -1.08); const cx = mix(x0, .1, ph(3.5, 4.2)), cy = mix(.07, .33, h) + py + .05 - ph(3.5, 4.4) * .2; C.position.set(cx, cy, .04 + h * .05); C.rotation.set(0, 0, -.25 * ph(3.5, 4.2)); const n = ph(1.9, 2.5); hand(A.r, mix(.5, cx + .055, n), mix(-.7, cy + .02, n), mix(-.7, -1.07, n)); z.F.visible = z.gl.visible = false; return; }
  // am Ufer: Zigarette im Mund, Feuerzeug, zwei Züge
  const unten = ph(8.6, 9.2) - ph(11, 11.6) + ph(13.1, 13.7), zug = Math.max(ph(5.4, 5.9) * (1 - ph(6.4, 6.9)), ph(7, 7.6) * (1 - ph(8.3, 8.7)), ph(11.6, 12.1) * (1 - ph(12.7, 13.1))); C.position.set(mix(.03, .27, unten), mix(-.165, -.3, unten) + Math.sin(t * 1.3) * .004, mix(.6, .3, unten)); C.rotation.set(mix(1.5, 1, unten), 0, mix(-.06, -.5, unten)); z.gl.visible = t > 5.7; z.gl.scale.setScalar(.9 + zug * .45); z.gl.material.color.set(zug > .4 ? '#ffb13a' : '#f0562a');
  if (t > 7.6 && (unten > .02 || t > 8.2 && t < 13.2)) hand(A.r, C.position.x + .05, C.position.y - .035, C.position.z - 1.15 + .05); const fz = ph(4.8, 5.4) - ph(6.5, 7.1); z.F.visible = fz > .01; if (z.F.visible) { z.F.position.set(.06, mix(-.8, -.25, fz), .37); hand(A.l, -.01, z.F.position.y - .15, -.72); } const an = t > 5.4 && t < 6.5; z.fl.visible = z.F.children[2].visible = an; z.fl.scale.set(1, .9 + Math.sin(t * 40) * .15, 1);
  if (zu(5.4)) { Ton.p(1800, .04, 'square', .1); Ton.p(300, .3, 'sawtooth', .03); } if (zu(7) || zu(11.6)) Ton.p(180, 1.1, 'sine', .02);
  mocRauch(t, C); // jeder Rauch in dieser Szene wird Teil des Schriftzugs
}
/* ---------- Zwei Züge, zwei Rauchzeichen: Wolke, MOC, verpufft ---------- */
let mocR = null; const MZ = [{ g: 5.9, a: 9.2, ende: 13.4 }, { g: 11.2, a: 13.6, ende: 19 }]; // g = Glut raucht, a = ausatmen
function mocRauch(t, C) {
  const Z = wirt.zeichen, n = Z.length * 2; if (!mocR) { mocR = [0, 1].map(() => { const m = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7, depthWrite: false }), n); m.frustumCulled = false; m.renderOrder = 3; scene.add(m); return m; }); }
  const welt = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(cam.matrixWorld), mund = welt(0, -.21, -.62), glut = welt(C.position.x, C.position.y + .03, C.position.z - 1.36);
  MZ.forEach((w, k) => { const m = mocR[k]; m.visible = t > w.g && t < w.ende; if (!m.visible) { m.yaw = undefined; return; } if (t < w.a || m.yaw === undefined) m.yaw = pv.yaw + .1;
    const auf = t - w.a, D = 2.5 + Math.max(0, auf) * .1, halb = Math.tan(cam.fov * Math.PI / 360) * D * cam.aspect, G = Math.min(1.12, halb * .92), sx = Math.sin(m.yaw), cz = Math.cos(m.yaw), X = cam.position.x + sx * D, Y = cam.position.y + .16 + Math.max(0, auf - 1.6) * .05, Zz = cam.position.z + cz * D, weg = sstep(w.ende - 1.7, w.ende - .1, t);
    for (let i = 0; i < n; i++) { const p = Z[i % Z.length], r1 = hash(i, 11 + k) - .5, r2 = hash(i, 23 + k) - .5, r3 = hash(i, 37 + k) - .5, vonGlut = i % 3 === 0, geb = vonGlut ? mix(w.g, w.a - .2, hash(i, 5)) : w.a + hash(i, 7) * 1.15, alter = t - geb; let g = 0;
      if (alter > 0) { const S0 = vonGlut ? glut : mund, f1 = sstep(0, vonGlut ? 2.2 : 1, alter), f2 = sstep(1.15, 2.35, auf - hash(i, 3) * .25); // erst Wolke, dann Buchstaben
        const wx0 = vonGlut ? S0.x + Math.sin(alter * 2.4 + i) * .025 : mix(S0.x, X + cz * r1 * .75, f1), wy0 = vonGlut ? S0.y + alter * .16 : mix(S0.y, Y + .12 + r2 * .5, f1), wz0 = vonGlut ? S0.z + Math.cos(alter * 2 + i) * .025 : mix(S0.z, Zz - sx * r1 * .75, f1), lx = -(p[0] * G + r3 * .018), ly = p[1] * G * .95 + r2 * .018;
        const treibx = (r1 * 1.1 + Math.sin(t * 2 + i) * .06) * weg, treiby = (.12 + hash(i, 9) * .5) * weg; PV.set(mix(wx0, X + cz * lx, f2) + cz * treibx, mix(wy0, Y + ly, f2) + treiby, mix(wz0, Zz - sx * lx, f2) - sx * treibx + r3 * weg * .5);
        g = mix(vonGlut ? .012 + alter * .004 : mix(.02, .085, f1), .043 * G, f2) * (1 + weg * 2.1) * (1 - sstep(.35, 1, weg)) * Math.min(1, alter * 5); }
      PM.compose(PV, PQ, PS.setScalar(g)); m.setMatrixAt(i, PM); } m.instanceMatrix.needsUpdate = true; m.material.opacity = .72 * (1 - weg * .55); });
}
/* ---------- je Bild ---------- */
function povLauf(dt) {
  if (!pov) return; const s = wirt, p = pov, a = p.t, t = p.t += dt, zu = q => a < q && t >= q, A = povArme(), T0 = s.tg.position; if (t >= p.dauer) return povEnde();
  const schnitt = (q, w = .32) => clamp(1 - Math.abs(t - q) / w, 0, 1); let b = Math.max(0, clamp((t - p.dauer + .3) / .3, 0, 1), clamp(1 - t / .25, 0, 1));
  if (p.art === 'seerose') { b = Math.max(b, schnitt(5.6)); p.ort = t > 5.6 ? 'see' : 'platz'; seerose(dt, t); }
  if (p.art === 'prost') { // Krug heben, anstoßen, trinken
    if (!povKrug) { const k = new Bau(); krugVoll(k, 0, 0, 0); povKrug = new T.Mesh(k.geom(), HELL); povKrug.scale.setScalar(1.15); cam.add(povKrug); } povKrug.visible = true; const h = sstep(.3, 1.1, t), vor = sstep(1.3, 1.75, t) - sstep(1.9, 2.4, t), tr = sstep(2.6, 3.3, t) - sstep(4.9, 5.5, t), x = mix(.24, .02, tr), y = mix(-.75, -.15, h) - tr * .06 - sstep(5.5, 6.1, t) * .7, z = mix(-.78, -1.15, vor) + tr * .1; povKrug.position.set(x, y - .1, z); povKrug.rotation.set(tr * .8, 0, .06); hand(A.r, x + .16, y - .02 + tr * .02, z + .03); A.l.visible = false;
    if (zu(.5)) s.pr = 3.1; if (zu(1.72)) { for (const f of [2100, 2500, 1850]) Ton.p(f, .3, 'sine', .1, Math.random() * .08); const q = VA.set(.1, .05, -1.3).applyMatrix4(cam.matrixWorld); spritz(q.x, q.y, q.z, 16, '#fff0c0', .45); } for (const g of [3.4, 3.9, 4.4]) if (zu(g)) Ton.p(150, .12, 'sine', .16, 0, 90); p.hoch = tr * .16; }
  if (p.art === 'foto') b = Math.max(b, povUhr(s, p, a, t, A));
  blende(b);
}
const ESSAKT = ['kommt', 'wahl', 'holt', 'bringt', 'essen', 'gans', 'wahl2', 'eis', 'ende'];
function povKamera(dt) { // liefert true, wenn die Ich-Sequenz die Kamera führt
  const s = wirt, essen = !pov && me.mode === 'sitz' && s && ESSAKT.includes(s.akt), an = !!pov || essen; document.body.classList.toggle('pov', !!pov); if (!an) { if (pv.warEssen) { pv.warEssen = pv.an = false; cam.fov = 58; cam.updateProjectionMatrix(); if (povArm) povArm.r.visible = povArm.l.visible = false; if (povBissen) povBissen.visible = false; } else if (pv.war) { cam.fov = 58; cam.updateProjectionMatrix(); } pv.war = false; return false; }
  pv.war = true; pv.warEssen = essen; ich.visible = false; const T0 = s.tg.position; let X = me.x + .12, Y = me.y + 1.7, Z = me.z, zx = T0.x + 1.3, zy = T0.y + .55, zz = T0.z + .35, fov = 64, fest = null;
  if (pov?.ort === 'see') { X = s.x + 26; Z = s.z - 3; Y = gridH(X, Z) + 1.75; const f = sstep(5.6, 20, pov.t); fest = [mix(1.28, 1.86, f), .035 + Math.sin(pov.t * .5) * .012]; fov = 60; }
  else if (pov?.ort === 'foto') { const o = fotoOrt(s); X = o.x; Y = o.y; Z = o.z; fest = [1.46 + Math.sin(pov.t * .5) * .03, .03]; fov = innerWidth < innerHeight ? 62 : 46; }
  else if (pov?.art === 'seerose') { const q = zig.p.getWorldPosition(PV); if (pov.t < 1.1) { zx = q.x; zy = q.y; zz = q.z; } else { zx = T0.x + 1.6; zy = T0.y + .1; zz = T0.z + .5; } }
  else if (pov?.art === 'foto' && pov.uhr !== undefined) { const q = s.uhren[pov.uhr].getWorldPosition(PV); zx = q.x; zy = q.y; zz = q.z; }
  if (essen) { const w = s.akt, z = s.zenzi, zen = () => { zx = z.x; zy = z.y + 1.45; zz = z.z; }; if (w === 'kommt' || w === 'wahl' || w === 'bringt' || w === 'eis' && s.eis) zen(); else if (w === 'essen') { zx = T0.x - .5; zy = T0.y - .05; zz = T0.z + .7; } else if (w === 'gans' || w === 'wahl2' || w === 'eis') { zx = s.gans.position.x; zy = s.gans.position.y + .7; zz = s.gans.position.z; }
    if (me.kau > 0 && w === 'essen' || me.kau > 0 && w === 'gans') { const A = povArme(), f = 1 - me.kau / .9, q = VA.set(T0.x - .5, T0.y + .06, T0.z + .7).applyMatrix4(cam.matrixWorldInverse).clone(), g = sstep(.25, .8, f), x = mix(q.x, .02, g), y = mix(q.y + .06, -.22, g), zq = mix(q.z, -.38, g); hand(A.r, x + .06, y, zq); if (!povBissen) { const b = new Bau(); b.ball('#e2a648', 0, 0, 0, .05, .035, .045); povBissen = new T.Mesh(b.geom(), HELL); cam.add(povBissen); } povBissen.visible = f > .2; povBissen.position.set(x, y + .02, zq - .08); } else { if (povArm) povArm.r.visible = false; if (povBissen) povBissen.visible = false; } }
  const dx = zx - X, dy = zy - Y, dz = zz - Z; let gy = Math.atan2(dx, dz), gp = -Math.atan2(dy, Math.hypot(dx, dz)); if (pov?.hoch) gp -= pov.hoch; if (fest) [gy, gp] = fest; if (!pov && kam.frei > 0) { gy = kam.yaw; gp = kam.pit; }
  if (!pv.an || pv.ort !== (pov?.ort || '')) { pv.yaw = gy; pv.pit = gp; pv.an = true; pv.ort = pov?.ort || ''; } else { const f = Math.min(1, dt * 4.5); pv.yaw += wink(gy - pv.yaw) * f; pv.pit += (gp - pv.pit) * f; } if (!(kam.frei > 0)) kam.yaw = pv.yaw; const c = Math.cos(pv.pit), at = ruhig ? 0 : Math.sin(t0 * .0016) * .008; cam.position.set(X, Y + at, Z); cam.lookAt(X + Math.sin(pv.yaw) * c, Y + at - Math.sin(pv.pit), Z + Math.cos(pv.yaw) * c); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); kam.ist = 2; if (!pov && me.mode === 'sitz' && kam.frei <= 0) kam.pit = .5; return true;
}
/* ---------- Die Freunde machen selbst ---------- */
const RUFE = { prost: ['Prost, Männer!', 'Hoch die Krüge!', 'Auf uns!'], foto: ['Schaut euch das Zifferblatt an!', 'Die muss ich fotografieren.', 'Moment, das Licht ist grad perfekt!'], seerose: ['Wer mag noch eine Seerose?', 'Ich nehm mir eine.'], bestellen: ['Leni, noch eine Runde!', 'Leni, hast du noch Brezn?'] };
function freundeMachen(s, dt) {
  s.bt = (s.bt ?? 7) - dt; if (s.bt < 0 && !pov && !s.foto && !(s.pr > 0)) { s.bt = zuf(7, 12); const K = ['prost', 'foto', 'seerose', 'bestellen'].filter(k => k !== s.bl && (k !== 'seerose' || sp.rauch && !s.nimmt)), k = s.bl = wuerfel(K), F = s.L.slice(s.f0, s.f0 + 7), p = wuerfel(k === 'seerose' ? F.filter((q, i) => i !== 0 && i !== 3 && !(q.g.r?.an > 0)) : F.filter((q, i) => i !== 0 && i !== 3)); if (!p) return; p.redet = 1.2; s.pt = Math.max(s.pt, 2.6); wirtSag(p, wuerfel(RUFE[k]), 2500); s.gemacht = (s.gemacht || '') + k[0];
    if (k === 'prost') prost(s); if (k === 'foto') s.foto = { p, t: 0 }; if (k === 'bestellen') s.leni.w = 0; if (k === 'seerose') s.nimmt = { p, t: 0 }; }
  const n = s.nimmt; if (n) { const p = n.p, P = p.g.p, a = n.t, t = n.t += dt; if (!n.pk) { n.pk = teil(b => b.box('#f9d3dc', 0, 0, 0, .15, .2, .06).box('#8a3b52', 0, 0, .032, .09, .03, .004).ball('#e58aa4', 0, .05, .03, .035, .02, .01)); n.pk.position.set(0, -.55, .1); P.al.add(n.pk); s.pk[2].visible = false; if (--s.pk[2].rest < 1) s.pk[2].rest = 12; n.f = new T.Mesh(new T.ConeGeometry(.02, .08, 6), new T.MeshBasicMaterial({ color: 0xffb52e })); n.f.position.set(.07, -.13, .58); n.f.visible = false; P.kopf.add(n.f); if (!p.g.r) raucherIn(p.g); }
    p.at = 9; p.akt = 'ruhe'; P.al.rotation.set(-1.45, 0, .3); if (t < 1.4) P.ar.rotation.set(-1.4, 0, -.55); n.pk.visible = t < 2; if (a < 2 && t >= 2) s.pk[2].visible = true; if (t > 1.4) { p.g.r.an = 32; } n.f.visible = t > 2 && t < 3; if (a < 2 && t >= 2 && nahe(s, 18)) Ton.p(1800, .04, 'square', .04); if (t > 2 && t < 3) P.ar.rotation.copy(ZUM_MUND); if (t > 3.2) { P.al.remove(n.pk); P.kopf.remove(n.f); s.nimmt = null; } }
  for (let i = 0; i < 7; i++) { const p = s.L[s.f0 + i], r = p.g.r; if (!r) continue; if (!sp.rauch) r.an = 0; r.an -= dt; if (r.an > 0 && !p.g.p.kr.visible && !p.g.p.kh.visible && s.foto?.p !== p) rauche(p.g, dt, p.x, p.y, p.z, p.h); else r.h.visible = r.m.visible = false; }
}
const T0x = s => s.tg.position.x;

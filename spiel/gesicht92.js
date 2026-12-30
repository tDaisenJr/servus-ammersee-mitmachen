// Lebendige Gesichter: blinzeln, sprechen, hinschauen, atmen, kleine Gesten. Nur bei Figuren in der Nähe
const GES92 = { L: [], t: 0 };
const gesBau92 = g => gesBau94(g);
const GEST92 = [
  (p, f) => { p.ar.rotation.x = -2.15 * f; p.ar.rotation.z = .12 - .55 * f; p.kopf.rotation.z = .08 * f; }, // am Kopf kratzen
  (p, f) => { p.al.rotation.z = -.12 - .62 * f; p.ar.rotation.z = .12 + .62 * f; p.al.rotation.x = p.ar.rotation.x = .28 * f; }, // Hände in die Hüften
  (p, f) => { p.al.rotation.x = -1.0 * f; p.al.rotation.z = -.12 + .75 * f; p.kopf.rotation.x = .24 * f; }, // auf die Uhr schauen
  (p, f) => { p.al.rotation.x = p.ar.rotation.x = -.95 * f; p.al.rotation.z = -.12 + .85 * f; p.ar.rotation.z = .12 - .85 * f; }, // Arme verschränken
  (p, f, t) => { p.ar.rotation.x = -.95 * f + Math.sin(t * 5) * .16 * f; p.ar.rotation.z = .12 + .28 * f + Math.cos(t * 4) * .14 * f; p.al.rotation.x = -.6 * f; }, // erklären
  (p, f, t) => { p.K.rotation.z += Math.sin(t * 1.6) * .045 * f; p.al.rotation.x = p.ar.rotation.x = .3 * f; } ]; // wippen
function gesLauf92(dt) { const G = GES92; if ((G.t -= dt) < 0) { G.t = .3; G.L.length = 0; const nimm = (p, g) => { if (!g?.wach || !g.p || !g.visible) return; const q = g.position, d = Math.hypot(q.x - cam.position.x, q.z - cam.position.z); if (d < (touch ? 18 : 28) && Math.abs(q.y - cam.position.y) < 9) G.L.push([d, p, g]); }; for (const p of szLeute) nimm(p, p.g); for (const p of leute) nimm(p, p.g); nimm(me, ich); G.L.sort((a, b) => a[0] - b[0]); const mx = touch ? 22 : 40; if (G.L.length > mx) G.L.length = mx; }
  const t = t0 / 1000; for (const [d, p, g] of G.L) { if (!g.visible) continue; const q = g.ges || gesBau92(g), P = g.p, redet = p.redet > 0 || p === GES92.wer && GES92.bis > t; if ((q.n -= dt) < 0) { q.b = .13; q.n = Math.random() < .16 ? .24 : 1.8 + Math.random() * 4.2; } q.b -= dt; q.lid.visible = q.b > 0; if (q.b > 0) q.lid.scale.y = q.b > .1 || q.b < .025 ? .78 : 1;
    q.mund.visible = redet; if (redet) { const o = Math.abs(Math.sin(t * 11 + q.ph) * .6 + Math.sin(t * 17.3 + q.ph * 2) * .4); q.mund.scale.set(1.05 - o * .3, .25 + o * .95, 1); } if (p === me) { P.K.scale.y = q.gr * (1 + Math.sin(t * 1.9) * .005); continue; }
    if (p.h === undefined) continue; const steht = (g.ga ?? 0) < .05; P.K.scale.y = q.gr * (1 + Math.sin(t * 1.7 + q.ph) * .008); const w = wink(Math.atan2(me.x - g.position.x, me.z - g.position.z) - g.rotation.y), D = Math.hypot(me.x - g.position.x, me.z - g.position.z), an = D < 5.5 && Math.abs(w) < 1.75 && me.mode === 'walk'; const zy = an ? clamp(w, -1, 1) : steht ? Math.sin(t * .31 + q.ph) * Math.sin(t * .13 + q.ph * 3) * .6 : 0; q.ky += (zy - q.ky) * Math.min(1, dt * 4); P.kopf.rotation.y = q.ky; if (redet) P.kopf.rotation.x = Math.sin(t * 5.2 + q.ph) * .05; else if (an && D > .8) P.kopf.rotation.x = clamp((g.position.y - me.y) * .2, -.3, .3);
    if (d < (touch ? 16 : 26)) nlFigur93(p, g, q, P, t, dt, D, d, redet); } nlPaare93(dt); }
{ const kl = kulisseLauf; kulisseLauf = function (dt) { kl(dt); if (lauf && !P7.zu) gesLauf92(dt); }; }
/* Wer angesprochen wird, bewegt den Mund */
{ const di = dialog; dialog = function (n, tx, ...r) { const e = di(n, tx, ...r); let b = null, m = 4.5; for (const p of szLeute) { if (!p.name || p.name !== n && K1(p.name) !== n) continue; const d = Math.hypot(p.g.position.x - me.x, p.g.position.z - me.z); if (d < m) { m = d; b = p; } } GES92.wer = b; GES92.bis = t0 / 1000 + Math.min(7, String(tx || '').length * .055); return e; }; }

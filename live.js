// Live-Verbindung: alle am See sehen sich in Echtzeit. Übertragen werden nur Spielname, Figur, Bewegung und Fahrzeug, gespeichert wird nichts.
const K = require('crypto');
module.exports = function live({ drin, wer, ip = q => q.socket.remoteAddress }) {
  const S = new Map(), TAKT = 80, NAH = 750, HOECHST = 60; let nr = 0;
  const text = (t, n) => String(t ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>]/g, '').trim().slice(0, n), zahl = (v, a, b) => Number.isFinite(+v) ? Math.round(Math.max(a, Math.min(b, +v)) * 100) / 100 : 0;
  const rahmen = t => { const d = Buffer.from(t), n = d.length, k = n < 126 ? Buffer.from([129, n]) : n < 65536 ? Buffer.from([129, 126, n >> 8, n & 255]) : null; return k && Buffer.concat([k, d]); };
  const sende = (c, o) => { if (c.s.destroyed) return; if (c.s.writableLength > 262144) return weg(c); const r = rahmen(typeof o === 'string' ? o : JSON.stringify(o)); if (r) c.s.write(r); };
  const weg = c => { if (!S.delete(c.i)) return; raus(c); c.s.destroy(); for (const q of S.values()) sende(q, { w: c.i }); };
  const sieht = (a, b) => b.sicht === 0 || b.sicht === 1 && !!a.f && b.fr.has(a.f); // darf a den Spieler b sehen?
  const kopf = (a, c) => ({ i: c.i, n: c.n, l: c.l, m: c.m || 0, f: a.f && c.fr.has(a.f) ? c.f : '', fr: a.f && c.fr.has(a.f) ? 1 : 0 });
  // Gemeinsame Runden: Rennen, Angeln, Tauchen, Springen. Der Server gibt Start und Ende vor, damit alle dieselbe Uhr haben.
  const ART = { rennen: 720, angeln: 150, tauchen: 200, sprung: 130 }, RU = new Map();
  const stand = r => JSON.stringify({ r: { art: r.art, opt: r.opt, nr: r.nr, ph: r.ph, st: r.st, en: r.en, L: [...r.L].map(([i, p]) => [i, p.n, p.w, p.da]) } });
  const teile = (r, alle) => { const t = stand(r); for (const q of S.values()) if (r.L.has(q.i) || alle && [...r.L.keys()].some(i => S.has(i) && sieht(q, S.get(i)))) sende(q, t); };
  const ende = r => { RU.delete(r.art); for (const q of S.values()) sende(q, { r: { art: r.art, nr: r.nr, ph: 'weg' } }); };
  const raus = (c, ausser) => { for (const r of RU.values()) if (r.art !== ausser && r.L.delete(c.i)) { if (r.L.size) teile(r, 1); else ende(r); } };
  function runde(c, o) { const j = Date.now(), art = String(o.art || ''); if (!Object.hasOwn(ART, art)) return; let r = RU.get(art);
    if (o.a === 'an') { raus(c, art); if (r && r.ph === 'ziel') { RU.delete(art); r = null; } if (!r) RU.set(art, r = { art, opt: text(o.opt, 24), nr: ++nr, ph: 'warte', st: j + 30000, en: 0, L: new Map() }); if (art === 'rennen' && (r.ph === 'lauf' || r.st - j < 7500) || r.L.size >= 12) return sende(c, { r: { art, ph: 'voll' } }); if (!r.L.has(c.i)) r.L.set(c.i, { n: c.n, w: 0, da: 0 }); return teile(r, 1); }
    const p = r && r.L.get(c.i); if (!p) return;
    if (o.a === 'halt' && r.ph === 'warte' && r.st - j > 9000) { r.st = Math.max(r.st, j + 300000); teile(r, 1); } // Freunde sind unterwegs: die Runde wartet bis zu fünf Minuten
    if (o.a === 'los' && r.ph === 'warte') { r.st = Math.min(r.st, j + (art === 'rennen' ? 8500 : 5000)); teile(r, 1); }
    if (o.a === 'aus') { r.L.delete(c.i); sende(c, { r: { art, nr: r.nr, ph: 'weg' } }); if (r.L.size) teile(r, 1); else ende(r); }
    if (o.a === 'w' && r.ph === 'lauf') { p.w = Number.isFinite(+o.w) ? Math.round(Math.max(-200, Math.min(99999, +o.w)) * 100) / 100 : 0; if (art === 'rennen' && o.da > 0 && !p.da) { p.da = Math.min((j - r.st) / 1000, zahl(o.da, 1, 9999)); r.en = Math.min(r.en, j + 45000); } }
    if (o.a === 'nimm' && r.ph === 'lauf') for (const i of r.L.keys()) if (i !== c.i && S.has(i)) sende(S.get(i), { r: { art, nr: r.nr, ph: 'nimm', k: Math.max(0, Math.min(99999, o.k | 0)) } }); }
  setInterval(() => { const j = Date.now(); for (const r of RU.values()) { if (r.ph === 'warte' && j >= r.st) { r.ph = 'lauf'; r.en = r.st + ART[r.art] * 1000; teile(r, 1); } else if (r.ph === 'lauf') { if (r.art === 'rennen' && [...r.L.values()].every(p => p.da)) r.en = Math.min(r.en, j + 1500); if (j >= r.en) { r.ph = 'ziel'; r.en = j + 25000; teile(r, 1); } else teile(r); } else if (r.ph === 'ziel' && j >= r.en) ende(r); } }, 400).unref();
  function nachricht(c, o) {
    if (o.r && typeof o.r === 'object') return runde(c, o.r);
    if (o.p) { const p = o.p; if (!Array.isArray(p) || p.length > 40) return; c.p = p.slice(0, 40).map((v, i) => i === 0 ? text(v, 60) : i === 1 ? text(v, 60) : i === 2 ? text(v, 40) : zahl(v, -9999, 9999)); c.x = c.p[3] || 0; c.z = c.p[5] || 0; c.neu = 1; c.zp = Date.now(); return; }
    if (o.h) { const n = text(o.h.n, 20), l = Math.max(0, Math.min(9, o.h.l | 0)), s = Math.max(0, Math.min(2, o.h.s | 0)), vor = c.sicht; c.n = n && n !== 'Badegast' ? n : 'Badegast ' + c.i % 100; c.l = l; c.m = Array.isArray(o.h.m) && text(o.h.m[0], 24) ? [text(o.h.m[0], 24), Math.max(0, Math.min(2, o.h.m[1] | 0))] : 0; c.sicht = s; for (const r of RU.values()) { const p = r.L.get(c.i); if (p && p.n !== c.n) { p.n = c.n; teile(r, 1); } } for (const q of S.values()) if (q !== c) { if (sieht(q, c)) sende(q, { k: kopf(q, c) }); else if (vor !== s) sende(q, { w: c.i }); } return; }
    if (o.g) { const z = S.get(o.g.zu | 0), n = Math.max(0, Math.min(9, o.g.n | 0)); for (const q of z ? [z] : S.values()) if (q !== c && sieht(q, c)) sende(q, { g: { i: c.i, n } }); return; }
    if (o.e) { const e = { a: text(o.e.a, 12), t: text(o.e.t, 40), z: zahl(o.e.z, -99, 9999) }; if (!/^(sprung|film|grill|schlange|koenig|perle|fang)$/.test(e.a) || Date.now() < c.ez) return; c.ez = Date.now() + 2500; for (const q of S.values()) if (q !== c && sieht(q, c)) sende(q, { e: { i: c.i, ...e } }); } }
  setInterval(() => { const j = Date.now(); let runde = (nachricht.r = (nachricht.r || 0) + 1); for (const a of S.values()) { const L = []; for (const c of S.values()) { if (c === a || !c.p || !sieht(a, c)) continue; const d = Math.hypot(c.x - a.x, c.z - a.z); if (c.neu ? d < NAH || runde % 12 === c.i % 12 : runde % 25 === c.i % 25) L.push([c.i, ...c.p]); } if (L.length) sende(a, { t: j, l: L }); } for (const c of S.values()) c.neu = 0; }, TAKT).unref();
  setInterval(() => { for (const c of S.values()) { if (c.tot) { weg(c); continue; } c.tot = 1; if (!c.s.destroyed) c.s.write(Buffer.from([137, 0])); } }, 25000).unref();
  // Nur der Besitzer kann das auslösen, siehe server.js
  auf.raus = i => { const c = S.get(i); if (!c || c.chef) return null; sende(c, { raus: 1 }); setTimeout(() => weg(c), 300); return { ip: c.ip, f: c.f }; };
  auf.alle = () => { for (const c of S.values()) if (!c.chef) { sende(c, { raus: 1 }); setTimeout(() => weg(c), 300); } };
  return auf;
  function auf(q, s) {
    const nein = t => { s.end(`HTTP/1.1 ${t}\r\nConnection: close\r\n\r\n`); };
    let host = ''; try { host = new URL(q.headers.origin || '').host; } catch { }
    if (q.url.split('?')[0] !== '/live' || !/websocket/i.test(q.headers.upgrade || '') || !q.headers['sec-websocket-key']) return nein('400 Bad Request');
    if (host !== q.headers.host || !drin(q)) { console.log('live: abgelehnt', host !== q.headers.host ? 'Adresse' : 'Zugang'); return nein('401 Unauthorized'); } if (S.size >= HOECHST) return nein('503 Service Unavailable');
    s.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${K.createHash('sha1').update(q.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')}\r\n\r\n`); s.setNoDelay(true); s.setTimeout(0);
    console.log('live: dabei', S.size + 1); let W = null; try { W = wer(q); } catch { } const c = { i: ++nr, s, n: 'Badegast ' + nr % 100, l: 0, sicht: 2, f: W ? W.f : '', fr: new Set(W ? W.fr : []), chef: !!(W && W.chef), ip: ip(q), p: null, x: 0, z: 0, ez: 0, zahl: 0, bis: 0 }; S.set(c.i, c);
    let B = Buffer.alloc(0); s.on('data', d => { c.tot = 0; B = B.length ? Buffer.concat([B, d]) : d; for (;;) { if (B.length < 2) break; const op = B[0] & 15, m = B[1] & 128; let n = B[1] & 127, o = 2; if (!m || !(B[0] & 128) || n === 127) return weg(c); if (n === 126) { if (B.length < 4) break; n = B.readUInt16BE(2); o = 4; } if (n > 2048) return weg(c); if (B.length < o + 4 + n) break; const k = B.subarray(o, o + 4), t = Buffer.from(B.subarray(o + 4, o + 4 + n)); for (let i = 0; i < n; i++) t[i] ^= k[i & 3]; B = B.subarray(o + 4 + n);
      if (op === 8) return weg(c); if (op === 9) { s.write(Buffer.concat([Buffer.from([138, Math.min(125, n)]), t.subarray(0, 125)])); continue; } if (op !== 1) continue; const j = Date.now(); if (j > c.bis) { c.bis = j + 1000; c.zahl = 0; } if (++c.zahl > 40) { if (c.zahl > 200) return weg(c); continue; } let e; try { e = JSON.parse(t.toString('utf8')); } catch { return weg(c); } if (e && typeof e === 'object') nachricht(c, e); } if (B.length > 8192) weg(c); });
    s.on('error', () => weg(c)); s.on('close', () => weg(c)); s.on('end', () => weg(c));
    sende(c, { ich: c.i, t: Date.now(), chef: c.chef ? 1 : 0, k: [...S.values()].filter(q => q !== c && sieht(c, q)).map(q => kopf(c, q)) }); for (const r of RU.values()) if (r.ph !== 'ziel') sende(c, stand(r)); }
};

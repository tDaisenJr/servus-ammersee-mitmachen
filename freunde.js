// Freunde: Einladungslink, Anfragen, wer gerade am See ist und was er macht. Andere sehen nur Spielname, Figur, Haus und Ort im Spiel, nie die Mail.
const K = require('crypto');
module.exports = function freunde({ alle, lies, schreib }) {
  let sag9 = null; const sag = (...L) => { if (sag9) for (const f of L) sag9(f.id, f.fr); };
  const N = new Map(), DA = new Map(), POST = new Map(), WEG = 15000, HOECHST = 100, GRUSS = 8; // N: Kennung -> { id, Profil }, DA: Kennung -> letzter Ort
  const text = (t, n) => String(t ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>]/g, '').trim().slice(0, n), zahl = (v, a, b) => Number.isFinite(+v) ? Math.max(a, Math.min(b, +v)) : 0, ganz = (v, a, b) => Math.round(zahl(v, a, b)), feld = (a, n) => Array.isArray(a) ? a.slice(0, n) : [];
  // So sieht das Haus von außen aus: Farbe, was die Helfer gebaut haben, wer dort wohnt, was auf der Fahne steht
  const bau = (s, E) => { const S = s.se94 || {}, H = {}; for (const i of new Set(E)) H[i] = [ganz(s.hf93 && s.hf93[i], 0, 5), feld(S.hel && S.hel[i], 7).filter(k => /^(zaun|beet|bank|licht|mast|post|schaukel)$/.test(k))]; const fam = feld(S.fam, 4).filter(k => /^(oma|max|mia|hund)$/.test(k)), M = Array.isArray(s.merch94) ? text(s.merch94[0], 22) : ''; return E.length ? { h: H, fam, m: M, hs: ganz(s.hs93, 0, 9973) } : null; };
  const zeiten = r => { const Z = {}; if (r && typeof r === 'object') for (const k of ['sport', 'alt', 'bulldog']) for (const s of ['sued', 'west', 'runde']) { const v = +r[`rennen${k}|${s}`]; if (v > 5 && v < 9999) Z[k + '|' + s] = Math.round(v * 100) / 100; } return Z; };
  const profil = s => { s = s || {}; const E = feld(s.eig93, 12).map(v => ganz(v, 0, 11)); return { name: text(s.name93, 20) || 'Badegast', look: ganz(s.look, 0, 9), xp: ganz(s.xp, 0, 1e9), haus: [...new Set(E)], heim: ganz(s.heim93, 0, 11), hb: bau(s, E), zt: zeiten(s.rund94), sg: ganz(s.rund94 && s.rund94.siege, 0, 99999) }; };
  const wohn = s => { const p = profil(s), H = {}; for (const i of p.haus) { const Z = s.hi93 && s.hi93[i]; if (Array.isArray(Z)) H[i] = Z.slice(0, 24).map(z => [text(z && z[0], 14).replace(/[^a-z0-9]/gi, ''), ganz(z && z[1], 0, 5)]); } return { name: p.name, haus: p.haus, heim: p.heim, hs: ganz(s.hs93, 0, 9973), hi: H, uhren: Array.isArray(s.uhr && s.uhr.hab) ? Math.min(999, s.uhr.hab.length) : 0 }; };
  const code = () => K.randomBytes(6).toString('hex');
  const fest = (id, k) => { let neu = 0; if (!k.f) { k.f = { id: code(), mit: code(), fr: [], an: [] }; neu = 1; } N.set(k.f.id, { id, ...profil(k.stand) }); return neu; };
  for (const id of alle()) { const k = lies(id); if (k && k.f) fest(id, k); }
  setInterval(() => { const j = Date.now(); for (const [f, d] of DA) if (d.t < j - 6e4) DA.delete(f); for (const [f, L] of POST) if (!L.length || L.at(-1).t < j - 864e5) POST.delete(f); }, 60000).unref();
  const laden = f => { const n = N.get(f), k = n && lies(n.id); return k && k.f && k.f.id === f ? { id: n.id, k } : null; };
  const verbinde = (A, B) => { if (A.k.f.fr.length >= HOECHST || B.k.f.fr.length >= HOECHST) return false; for (const [x, y] of [[A, B], [B, A]]) { if (!x.k.f.fr.includes(y.k.f.id)) x.k.f.fr.push(y.k.f.id); x.k.f.an = x.k.f.an.filter(q => q !== y.k.f.id); schreib(x.id, x.k); } sag(A.k.f, B.k.f); return true; };
  const poste = (f, m) => { const L = POST.get(f) || []; if (L.length < 20) L.push({ ...m, t: Date.now() }); POST.set(f, L); };
  const ort = d => ({ x: d.x, z: d.z, y: d.y, h: d.h, m: d.m, was: d.was, ort: d.ort, drin: d.drin });
  const bild = (k, holen) => { const j = Date.now(), I = k.f, da = f => { const d = DA.get(f); return d && d.t > j - WEG ? d : null; }, kurz = f => { const n = N.get(f); return n ? { f, name: n.name, look: n.look } : null; };
    const fr = I.fr.map(f => { const n = N.get(f); if (!n) return null; const d = da(f), o = d && !d.aus; return { f, name: n.name, look: n.look, xp: n.xp, haus: n.haus, heim: n.heim, hb: n.hb, zt: n.zt, sg: n.sg, da: o ? 1 : 0, ...(o ? ort(d) : {}) }; }).filter(Boolean);
    const leute = []; for (const [f, d] of DA) if (f !== I.id && !I.fr.includes(f) && d.t > j - WEG && !d.aus && !d.nurfr && N.has(f) && leute.length < 40) leute.push({ ...kurz(f), ...ort(d) });
    const post = holen && POST.get(I.id) || []; if (holen) POST.delete(I.id); return { ich: I.id, mit: I.mit, fr, an: I.an.map(kurz).filter(Boolean), leute, post }; };
  return {
    beiWechsel: fn => { sag9 = fn; }, neu: fest, konto: f => N.get(f)?.id || '', merke: (id, k) => { if (k.f) N.set(k.f.id, { id, ...profil(k.stand) }); }, weg: k => { if (k.f) { N.delete(k.f.id); DA.delete(k.f.id); POST.delete(k.f.id); } },
    async ruf(was, w, hol, viel) { // w: { id, k }
      if (!w.k.f) { fest(w.id, w.k); schreib(w.id, w.k); }
      const I = w.k.f;
      if (was === 'freunde') return [200, bild(w.k)];
      if (viel(was === 'da' ? 'd' + w.id : 'f' + w.id, was === 'da' ? 400 : 60, 600000)) return [429, { fehler: 'Etwas langsamer, bitte.' }];
      const o = await hol(2000);
      if (was === 'da') { DA.set(I.id, { t: Date.now(), x: zahl(o.x, -9000, 9000), z: zahl(o.z, -9000, 9000), y: zahl(o.y, -80, 2000), h: zahl(o.h, -99, 99), m: text(o.m, 12), was: text(o.was, 60), ort: text(o.ort, 40), drin: o.drin ? 1 : 0, aus: o.sicht === 2 ? 1 : 0, nurfr: o.sicht === 1 ? 1 : 0 }); return [200, bild(w.k, 1)]; }
      const f = text(o.f, 24), frisch = () => { const k = lies(w.id); return k && k.f ? { id: w.id, k } : null; };
      if (was === 'freund') {
        const A = frisch(); if (!A) return [401, { fehler: 'Du bist nicht mehr angemeldet.' }];
        if (o.tu === 'link') { if (!/^[0-9a-f]{12}$/.test(f)) return [404, { fehler: 'Dieser Einladungslink gilt nicht mehr.' }]; let B = null; for (const [q] of N) { const b = laden(q); if (b && b.k.f.mit === f) { B = b; break; } } if (!B) return [404, { fehler: 'Dieser Einladungslink gilt nicht mehr.' }]; if (B.id === A.id) return [400, { fehler: 'Das ist dein eigener Link. Schick ihn an deine Freunde.' }]; const schon = A.k.f.fr.includes(B.k.f.id); if (!schon) { if (!verbinde(A, B)) return [409, { fehler: 'Die Freundesliste ist voll.' }]; poste(B.k.f.id, { a: 'neu', name: profil(A.k.stand).name }); } return [200, { ...bild(A.k), name: profil(B.k.stand).name, schon: schon ? 1 : 0 }]; }
        if (o.tu === 'neuerlink') { A.k.f.mit = code(); schreib(A.id, A.k); return [200, bild(A.k)]; }
        const B = laden(f); if (!B || B.id === A.id) return [404, { fehler: 'Diese Person gibt es nicht mehr.' }]; const fb = B.k.f.id;
        if (o.tu === 'anfrage') { if (A.k.f.fr.includes(fb)) return [200, bild(A.k)]; if (A.k.f.an.includes(fb)) { if (!verbinde(A, B)) return [409, { fehler: 'Die Freundesliste ist voll.' }]; poste(fb, { a: 'neu', name: profil(A.k.stand).name }); } else if (!B.k.f.an.includes(A.k.f.id)) { if (B.k.f.an.length >= 50) return [409, { fehler: 'Dort warten schon zu viele Anfragen.' }]; B.k.f.an.push(A.k.f.id); schreib(B.id, B.k); poste(fb, { a: 'anfrage', name: profil(A.k.stand).name }); } return [200, bild(A.k)]; }
        if (o.tu === 'ja') { if (!A.k.f.an.includes(fb)) return [404, { fehler: 'Diese Anfrage gibt es nicht mehr.' }]; if (!verbinde(A, B)) return [409, { fehler: 'Die Freundesliste ist voll.' }]; poste(fb, { a: 'neu', name: profil(A.k.stand).name }); return [200, bild(A.k)]; }
        if (o.tu === 'nein') { A.k.f.an = A.k.f.an.filter(q => q !== fb); schreib(A.id, A.k); return [200, bild(A.k)]; }
        if (o.tu === 'weg') { A.k.f.fr = A.k.f.fr.filter(q => q !== fb); schreib(A.id, A.k); B.k.f.fr = B.k.f.fr.filter(q => q !== A.k.f.id); schreib(B.id, B.k); sag(A.k.f, B.k.f); return [200, bild(A.k)]; }
        return [400, { fehler: 'Das geht so nicht.' }]; }
      if (!I.fr.includes(f)) return [403, { fehler: 'Das geht nur unter Freunden.' }];
      if (was === 'gruss') { poste(f, { a: 'gruss', n: ganz(o.n, 0, GRUSS - 1), f: I.id, name: profil(w.k.stand).name }); return [200, { ok: 1 }]; }
      if (was === 'besuch') { const B = laden(f); if (!B) return [404, { fehler: 'Diese Person gibt es nicht mehr.' }]; poste(f, { a: 'besuch', name: profil(w.k.stand).name }); return [200, wohn(B.k.stand || {})]; }
      return [404, { fehler: 'Gibt es nicht.' }];
    } };
};

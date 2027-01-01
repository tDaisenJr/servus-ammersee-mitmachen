// Konten: mit Spielname und persönlichem Link, auf Wunsch mit Mail und Passwort. Die Mailadresse selbst wird nie gespeichert, nur ein Prüfwert. Ein Konto ist eine Datei.
const fs = require('fs'), path = require('path'), K = require('crypto'), { promisify } = require('util');
const scrypt = promisify(K.scrypt), MAX = 600000, KONTEN = 2000, TAGE = 180;
module.exports = function konten({ ordner, geheim, chef = {}, tuer = () => '' }) {
  let an = false;
  try { fs.mkdirSync(ordner, { recursive: true }); fs.accessSync(ordner, fs.constants.W_OK); an = true; } catch { console.log('Konten aus: kein Speicherort'); }
  const hmac = t => K.createHmac('sha256', geheim).update(t).digest('hex'), sha = t => K.createHash('sha256').update(t).digest('hex');
  const datei = id => path.join(ordner, id + '.json'), lies = id => { try { return JSON.parse(fs.readFileSync(datei(id), 'utf8')); } catch { return null; } };
  const schreib = (id, k) => { const t = datei(id) + '.' + K.randomBytes(4).toString('hex') + '.neu'; fs.writeFileSync(t, JSON.stringify(k), { mode: 0o600 }); fs.renameSync(t, datei(id)); };
  const FR = require('./freunde')({ alle: () => an ? fs.readdirSync(ordner).filter(n => /^[0-9a-f]{64}\.json$/.test(n)).map(n => n.slice(0, 64)) : [], lies, schreib });
  const V = new Map(), zuviel = (s, n, ms) => { const j = Date.now(), v = V.get(s); if (!v || v.bis < j) { V.set(s, { n: 1, bis: j + ms }); return false; } return ++v.n > n; };
  setInterval(() => { for (const [s, v] of V) if (v.bis < Date.now()) V.delete(s); }, 600000).unref();
  let reihe = Promise.resolve(), offen = 0; // Passwörter nacheinander prüfen, das hält den Server auch unter Last wach
  const STARK = { N: 131072, r: 8, p: 1, maxmem: 2e8 }, pruef = (p, salz, v = 2) => { if (offen > 20) return Promise.reject(new Error('voll')); offen++; const f = reihe.then(() => scrypt(p, salz, 32, v === 2 ? STARK : {})); reihe = f.catch(() => { }).finally(() => { offen--; }); return f; };
  const antwort = (r, s, o, h) => { r.writeHead(s, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...h }); r.end(JSON.stringify(o)); };
  const koerper = (q, max) => new Promise((ja, nein) => { const L = []; let n = 0; q.on('data', d => { n += d.length; if (n > max) { nein(new Error('gross')); q.destroy(); } else L.push(d); }); q.on('end', () => { try { const o = JSON.parse(Buffer.concat(L).toString('utf8')); o && typeof o === 'object' && !Array.isArray(o) ? ja(o) : nein(new Error('form')); } catch { nein(new Error('form')); } }); q.on('error', nein); });
  const keks = (q, wert, tage) => ({ 'set-cookie': `konto=${wert}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${tage * 86400}${q.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''}` });
  const wer = q => { const m = /(?:^|; )konto=([0-9a-f]{64})\.([0-9a-f]{64})/.exec(q.headers.cookie || ''); if (!m) return null; const k = lies(m[1]); if (!k) return null; const s = sha(m[2]), e = k.sitz.find(e => e.t === s && e.bis > Date.now()); return e ? { id: m[1], k, s } : null; };
  // Persönlicher Link: Kennung und Geheimnis. Er wird aus dem Serverschlüssel gerechnet, steht also in keiner Datei. Neue Nummer = alter Link tot
  const schl = k => k.f.id + '.' + K.createHmac('sha256', geheim).update('schl:' + k.f.id + ':' + k.sn).digest('base64url').slice(0, 22), offenTuer = () => sha('tuer:' + tuer());
  const ausweis = (id, k) => { let n = FR.neu(id, k); if (!k.sn) { k.sn = K.randomBytes(8).toString('hex'); n = 1; } return n; };
  const zuLink = t => { const m = /^([0-9a-f]{12})\.([A-Za-z0-9_-]{22})$/.exec(String(t || '')), id = m && FR.konto(m[1]), k = id && lies(id); if (!k || !k.f || !k.sn || k.f.id !== m[1]) return null; return K.timingSafeEqual(Buffer.from(sha(schl(k)), 'hex'), Buffer.from(sha(m[0]), 'hex')) ? { id, k } : null; };
  konto.einlass = t => { const w = zuLink(t); return w && w.k.tuer && w.k.tuer === offenTuer() ? w.k.f.id : ''; }; // nur wer mit dem heutigen Zugangscode schon drin war
  const sitzung = (id, k) => { k.tuer = offenTuer(); const t = K.randomBytes(32).toString('hex'); k.sitz = k.sitz.filter(e => e.bis > Date.now()).slice(-9); k.sitz.push({ t: sha(t), bis: Date.now() + TAGE * 864e5 }); schreib(id, k); return id + '.' + t; };
  const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', neuCode = () => { let c = ''; for (let i = 0; i < 16; i++) c += (i && i % 4 === 0 ? '-' : '') + ABC[K.randomInt(ABC.length)]; return c; }, codeWert = c => hmac('code:' + String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''));
  const geraet = v => /^[0-9a-f]{16}$/.test(v) ? v : '';
  const stand = o => o && typeof o === 'object' && !Array.isArray(o) ? o : null;
  // Gaudipunkte: der Server lässt nur so viel Zuwachs zu, wie man in der Zeit verdienen kann. Wer etwas verkauft, darf mehr
  const TOPF = 50000, JESTUNDE = 20000, VERKAUF = 2e6, ERST = 250000, heil = v => Number.isFinite(+v) ? Math.max(0, Math.min(1e12, +v)) : 0;
  const menge = s => { let n = 0; const zaehl = (o, t) => { if (Array.isArray(o)) n += o.length; else if (o && typeof o === 'object' && t < 2) { n += Object.keys(o).length; for (const k in o) zaehl(o[k], t + 1); } }; for (const k of ['uhr', 'ah', 'ksm', 'eig93', 'betr', 'yb', 'ybe', 'sv', 'im99']) zaehl(s && s[k], 0); return n; };
  const erst = s => { if (s) { if (s.geld !== undefined) s.geld = Math.min(ERST, heil(s.geld)); if (s.xp !== undefined) s.xp = Math.min(ERST, heil(s.xp)); delete s.chef93; } return s; };
  const kasse = (k, n) => { const j = Date.now(), alt = k.stand || {}, T = k.topf || { g: TOPF, x: TOPF, t: j }, dazu = Math.max(0, j - T.t) / 36e5 * JESTUNDE, weg = {}; T.g = Math.min(TOPF, T.g + Math.floor(dazu * 100) / 100); T.x = Math.min(TOPF, T.x + dazu); T.t = j; delete n.chef93;
    for (const [f, t] of [['geld', 'g'], ['xp', 'x']]) { if (n[f] === undefined) continue; const a = heil(alt[f]); n[f] = heil(n[f]); let plus = n[f] - a; if (plus <= 0) continue; if (f === 'geld' && plus > 1000 && menge(n) < menge(alt)) { plus = Math.max(0, plus - VERKAUF); } if (plus > T[t]) { n[f] = Math.floor(n[f] - plus + T[t]); weg[f] = n[f]; plus = T[t]; } T[t] -= plus; } k.topf = T; return Object.keys(weg).length ? weg : null; };
  const istChef = id => !!chef.mail && id === hmac('mail:' + String(chef.mail).trim().toLowerCase());
  konto.freunde = FR; konto.nachladen = konten => { for (const id in konten) { const k = lies(id); if (k) FR.merke(id, k); } };
  konto.live = q => { const w = wer(q); if (w && !w.k.f) { FR.neu(w.id, w.k); schreib(w.id, w.k); } return w ? { f: w.k.f?.id || '', fr: w.k.f?.fr || [], chef: !!chef.mail && w.id === hmac('mail:' + String(chef.mail).trim().toLowerCase()) } : null; }; // für die Live-Verbindung: nur Kennung und Freunde
  return konto;
  async function konto(q, r, p) {
    if (!p.startsWith('/konto/')) return false;
    const ip = String(q.headers['x-real-ip'] || q.socket.remoteAddress), was = p.slice(7);
    if (!an) { antwort(r, 503, { aus: 1 }); return true; }
    try {
      if (was === 'ich' && q.method === 'GET') { const w = wer(q); if (w && w.k.tuer !== offenTuer()) { w.k.tuer = offenTuer(); schreib(w.id, w.k); } antwort(r, 200, w ? { an: 1, rev: w.k.rev, stand: w.k.stand, t: w.k.t, von: w.k.von } : { an: 0 }); return true; }
      if (was === 'freunde' && q.method === 'GET') { const w = wer(q); if (!w) { antwort(r, 401, { fehler: 'Du bist nicht mehr angemeldet.' }); return true; } const [s, o] = await FR.ruf(was, w); antwort(r, s, o); return true; }
      if (q.method !== 'POST' || !/^application\/json/.test(q.headers['content-type'] || '')) { antwort(r, 405, { fehler: 'Das geht so nicht.' }); return true; }
      if (was === 'anmelden' || was === 'neu' || was === 'vergessen') {
        if (zuviel('v' + ip, 40, 600000)) { antwort(r, 429, { fehler: 'Zu viele Versuche. Bitte in zehn Minuten noch einmal.' }); return true; }
        const o = await koerper(q, was === 'neu' ? MAX : 4000), mail = String(o.mail || '').trim().toLowerCase(), pass = String(o.pass || '');
        if (mail.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) { antwort(r, 400, { fehler: 'Diese Mailadresse sieht nicht richtig aus.' }); return true; }
        if (pass.length < 8 || pass.length > 200) { antwort(r, 400, { fehler: 'Das Passwort braucht mindestens acht Zeichen.' }); return true; }
        const id = hmac('mail:' + mail);
        if (was === 'neu') {
          if (zuviel('n' + ip, 10, 3600000) || fs.readdirSync(ordner).length > KONTEN) { antwort(r, 429, { fehler: 'Gerade gibt es zu viele neue Konten. Bitte später noch einmal.' }); return true; }
          const salz = K.randomBytes(16).toString('hex'), h = (await pruef(pass, salz)).toString('hex');
          if (fs.existsSync(datei(id))) { antwort(r, 409, { fehler: 'Diese Mail hat schon ein Konto. Melde dich einfach an.' }); return true; }
          const code = neuCode(), k = { salz, h, pv: 2, code: codeWert(code), von: geraet(o.von), stand: erst(stand(o.stand)), rev: 1, t: Date.now(), sitz: [] }; antwort(r, 200, { an: 1, rev: 1, code }, keks(q, sitzung(id, k), TAGE)); return true;
        }
        if (zuviel('k' + id, 12, 900000)) { antwort(r, 429, { fehler: 'Zu viele Versuche für dieses Konto. Bitte in einer Viertelstunde noch einmal.' }); return true; }
        if (was === 'vergessen') {
          const v = lies(id), c = codeWert(o.code); if (!v || !v.code || !K.timingSafeEqual(Buffer.from(c, 'hex'), Buffer.from(v.code, 'hex'))) { antwort(r, 401, { fehler: 'Mail oder Ersatzcode stimmt nicht.' }); return true; }
          const salz = K.randomBytes(16).toString('hex'), h = (await pruef(pass, salz)).toString('hex'), k = lies(id); if (!k || k.code !== v.code) { antwort(r, 401, { fehler: 'Mail oder Ersatzcode stimmt nicht.' }); return true; }
          const code = neuCode(); k.salz = salz; k.h = h; k.pv = 2; k.code = codeWert(code); k.sitz = []; antwort(r, 200, { an: 1, rev: k.rev, stand: k.stand, t: k.t, code }, keks(q, sitzung(id, k), TAGE)); return true;
        }
        const k0 = lies(id), h = await pruef(pass, k0 ? k0.salz : '00', k0 ? k0.pv || 1 : 2), gut = !!k0 && K.timingSafeEqual(h, Buffer.from(k0.h, 'hex'));
        if (!gut) { antwort(r, 401, { fehler: 'Mail oder Passwort stimmt nicht.' }); return true; }
        V.delete('k' + id); let neu = null; if (k0.pv !== 2) { const salz = K.randomBytes(16).toString('hex'); neu = { salz, h: (await pruef(pass, salz)).toString('hex'), pv: 2 }; } const k = lies(id); if (!k || k.h !== k0.h) { antwort(r, 401, { fehler: 'Mail oder Passwort stimmt nicht.' }); return true; } if (neu) Object.assign(k, neu); antwort(r, 200, { an: 1, rev: k.rev, stand: k.stand, t: k.t }, keks(q, sitzung(id, k), TAGE)); return true;
      }
      if (was === 'schnell') { // Konto nur mit Spielname
        if (zuviel('n' + ip, 20, 3600000) || fs.readdirSync(ordner).length > KONTEN) { antwort(r, 429, { fehler: 'Gerade gibt es zu viele neue Konten. Bitte später noch einmal.' }); return true; }
        const o = await koerper(q, MAX), s = stand(o.stand); if (!s || !String(s.name93 || '').trim()) { antwort(r, 400, { fehler: 'Bitte gib einen Spielnamen ein.' }); return true; }
        const id = hmac('frei:' + K.randomBytes(24).toString('hex')), k = { von: geraet(o.von), stand: erst(s), rev: 1, t: Date.now(), sitz: [] }; ausweis(id, k); const c = sitzung(id, k); antwort(r, 200, { an: 1, rev: 1, link: schl(k) }, keks(q, c, TAGE)); return true;
      }
      if (was === 'link') { // mit dem persönlichen Link anmelden, mit nur: 1 erst nachsehen, wessen Konto es ist
        if (zuviel('l' + ip, 40, 600000)) { antwort(r, 429, { fehler: 'Zu viele Versuche. Bitte in zehn Minuten noch einmal.' }); return true; }
        const o = await koerper(q, 400), v = zuLink(o.k); if (!v) { antwort(r, 401, { fehler: 'Dieser Link gilt nicht mehr. Hol dir auf dem anderen Gerät einen neuen.' }); return true; }
        const j = wer(q), name = String(v.k.stand?.name93 || 'Badegast').slice(0, 20); if (o.nur) { antwort(r, 200, { name, gleich: j && j.id === v.id ? 1 : 0 }); return true; }
        if (j && j.id !== v.id) { j.k.sitz = j.k.sitz.filter(e => e.t !== j.s); schreib(j.id, j.k); }
        antwort(r, 200, { an: 1, rev: v.k.rev, stand: v.k.stand, t: v.k.t, name }, keks(q, sitzung(v.id, v.k), TAGE)); return true;
      }
      const w0 = wer(q); if (!w0) { antwort(r, 401, { fehler: 'Du bist nicht mehr angemeldet.' }); return true; }
      if (was === 'stand') {
        if (zuviel('s' + w0.id, 240, 600000)) { antwort(r, 429, { fehler: 'Etwas langsamer, bitte.' }); return true; }
        const o = await koerper(q, MAX), n = stand(o.stand), w = wer(q); if (!n || !w) { antwort(r, 400, { fehler: 'Der Spielstand ist unvollständig.' }); return true; }
        if (!o.trotzdem && o.rev !== w.k.rev) { antwort(r, 409, { rev: w.k.rev, stand: w.k.stand, t: w.k.t, von: w.k.von }); return true; }
        const zuviel9 = istChef(w.id) ? null : kasse(w.k, n); w.k.stand = n; w.k.von = geraet(o.von); w.k.rev++; w.k.t = Date.now(); schreib(w.id, w.k); FR.merke(w.id, w.k); antwort(r, 200, { rev: w.k.rev, ...(zuviel9 || {}) }); return true;
      }
      if (['freunde', 'da', 'freund', 'gruss', 'besuch'].includes(was)) { const [s, o] = await FR.ruf(was, w0, n => koerper(q, n), zuviel); antwort(r, s, o); return true; }
      if (was === 'schluessel') { if (zuviel('f' + w0.id, 60, 600000)) { antwort(r, 429, { fehler: 'Etwas langsamer, bitte.' }); return true; } const o = await koerper(q, 200), w = wer(q); if (!w) { antwort(r, 401, { fehler: 'Du bist nicht mehr angemeldet.' }); return true; } let n = ausweis(w.id, w.k); if (o.neu) { w.k.sn = K.randomBytes(8).toString('hex'); w.k.sitz = w.k.sitz.filter(e => e.t === w.s); n = 1; } if (n) schreib(w.id, w.k); antwort(r, 200, { link: schl(w.k), mail: w.k.h ? 1 : 0 }); return true; }
      if (was === 'mail') { // Mail und Passwort nachtragen: das Konto zieht in eine neue Datei um
        if (w0.k.h) { antwort(r, 409, { fehler: 'Dein Konto hat schon eine Mail.' }); return true; } if (zuviel('v' + ip, 40, 600000)) { antwort(r, 429, { fehler: 'Zu viele Versuche. Bitte in zehn Minuten noch einmal.' }); return true; }
        const o = await koerper(q, 4000), mail = String(o.mail || '').trim().toLowerCase(), pass = String(o.pass || ''); if (mail.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) { antwort(r, 400, { fehler: 'Diese Mailadresse sieht nicht richtig aus.' }); return true; } if (pass.length < 8 || pass.length > 200) { antwort(r, 400, { fehler: 'Das Passwort braucht mindestens acht Zeichen.' }); return true; }
        const id = hmac('mail:' + mail), salz = K.randomBytes(16).toString('hex'), h = (await pruef(pass, salz)).toString('hex'), w = wer(q); if (!w || w.k.h) { antwort(r, 401, { fehler: 'Du bist nicht mehr angemeldet.' }); return true; } if (fs.existsSync(datei(id))) { antwort(r, 409, { fehler: 'Diese Mail hat schon ein Konto.' }); return true; }
        const code = neuCode(), k = w.k; ausweis(id, k); Object.assign(k, { salz, h, pv: 2, code: codeWert(code), sitz: [] }); const c = sitzung(id, k); fs.unlinkSync(datei(w.id)); FR.merke(id, k); antwort(r, 200, { an: 1, code }, keks(q, c, TAGE)); return true;
      }
      // Testmodus: nur mit dem richtigen Code und nur im Konto des Besitzers
      if (was === 'chef') {
        const mein = !!chef.mail && !!chef.code && w0.id === hmac('mail:' + String(chef.mail).trim().toLowerCase()); if (!mein) { antwort(r, 403, { ok: 0 }); return true; }
        if (zuviel('c' + w0.id, 30, 600000)) { antwort(r, 429, { ok: 0 }); return true; }
        const o = await koerper(q, 200), ok = K.timingSafeEqual(Buffer.from(sha(String(o.code || '')), 'hex'), Buffer.from(sha(String(chef.code)), 'hex')); antwort(r, ok ? 200 : 403, { ok: ok ? 1 : 0 }); return true;
      }
      if (was === 'abmelden') { const w = wer(q); if (w) { w.k.sitz = w.k.sitz.filter(e => e.t !== w.s); schreib(w.id, w.k); } antwort(r, 200, { an: 0 }, keks(q, '', 0)); return true; }
      if (was === 'loeschen') { if (zuviel('k' + w0.id, 12, 900000)) { antwort(r, 429, { fehler: 'Zu viele Versuche. Bitte später noch einmal.' }); return true; } const o = await koerper(q, 4000); if (!w0.k.h ? !o.ja : !K.timingSafeEqual(await pruef(String(o.pass || '').slice(0, 200), w0.k.salz, w0.k.pv || 1), Buffer.from(w0.k.h, 'hex'))) { antwort(r, 401, { fehler: 'Das Passwort stimmt nicht.' }); return true; } fs.unlinkSync(datei(w0.id)); FR.weg(w0.k); antwort(r, 200, { an: 0 }, keks(q, '', 0)); return true; }
      antwort(r, 404, { fehler: 'Gibt es nicht.' });
    } catch (e) { if (!r.headersSent) antwort(r, e.message === 'gross' ? 413 : e.message === 'voll' ? 503 : e.message === 'form' ? 400 : 500, { fehler: e.message === 'voll' ? 'Gerade ist viel los. Bitte gleich noch einmal.' : 'Das hat nicht geklappt. Bitte noch einmal versuchen.' }); if (!['gross', 'voll', 'form'].includes(e.message)) console.error('Konto:', e.message); }
    return true;
  };
};

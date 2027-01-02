// Prüft in ein paar Sekunden, ob das Spiel noch zusammenpasst. Aufruf: npm test
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const DIR = path.join(__dirname, '..', 'spiel'), html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
const geladen = [...html.matchAll(/<script(?: async fetchpriority="low")? src="([^"]+)"/g)].map(m => m[1]).filter(n => !/^https?:/.test(n));
const vorhanden = fs.readdirSync(DIR).filter(n => n.endsWith('.js'));

test('Jedes geladene Skript gibt es', () => { for (const n of geladen) assert.ok(vorhanden.includes(n), n + ' fehlt'); });
test('Jedes Skript wird geladen', () => { for (const n of vorhanden) assert.ok(geladen.includes(n), n + ' steht nicht in index.html'); });
test('Kein Skript hat Schreibfehler', () => { for (const n of vorhanden) new vm.Script(fs.readFileSync(path.join(DIR, n), 'utf8'), { filename: n }); });
test('Kein Name ist doppelt vergeben', () => {
  const wer = new Map();
  for (const n of vorhanden.filter(n => n !== 'three.min.js')) for (const m of fs.readFileSync(path.join(DIR, n), 'utf8').matchAll(/^(?:const|let|class) ([\p{L}_$][\p{L}\d_$]*)/gmu)) {
    assert.ok(!wer.has(m[1]), `${m[1]} steht in ${wer.get(m[1])} und in ${n}`);
    wer.set(m[1], n);
  }
});
test('Keine Zugangsdaten im Projekt', () => {
  const alle = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => /^(node_modules|\.git|three\.min\.js)$/.test(e.name) ? [] : e.isDirectory() ? alle(path.join(d, e.name)) : [path.join(d, e.name)]);
  for (const f of alle(path.join(__dirname, '..')).filter(f => /\.(js|html|md|json|yml)$/.test(f))) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /ghp_[A-Za-z0-9]{20}|sk-[A-Za-z0-9]{20}|SERVUS-[A-Z0-9]{4}-/, f);
});

/* ---------- Konten: anlegen, anmelden, speichern, Passwort vergessen, löschen ---------- */
const http = require('node:http'), os = require('node:os');
test('Konto: der ganze Weg', async () => {
  const ordner = fs.mkdtempSync(path.join(os.tmpdir(), 'konto-')), konto = require('../konto')({ ordner, geheim: 'nur-fuer-den-test' });
  const server = http.createServer((q, r) => { konto(q, r, q.url); }).listen(0, '127.0.0.1'); await new Promise(ok => server.once('listening', ok));
  let keks = ''; const ruf = async (was, daten) => { const r = await fetch(`http://127.0.0.1:${server.address().port}/konto/${was}`, { method: daten ? 'POST' : 'GET', headers: { 'content-type': 'application/json', cookie: keks }, body: daten && JSON.stringify(daten) }); const k = r.headers.get('set-cookie'); if (k) keks = k.split(';')[0]; return [r.status, await r.json()]; };
  try {
    const mail = 'Resi@example.org', pass = 'breze-am-steg';
    assert.equal((await ruf('neu', { mail, pass: 'kurz' }))[0], 400, 'kurzes Passwort');
    const [s1, neu] = await ruf('neu', { mail, pass, stand: { geld: 5 } }); assert.equal(s1, 200); assert.match(neu.code, /^(\w{4}-){3}\w{4}$/);
    assert.equal((await ruf('neu', { mail, pass }))[0], 409, 'Mail doppelt');
    assert.equal((await ruf('stand', { rev: 1, stand: { geld: 120, eig93: [0] } }))[1].rev, 2);
    assert.equal((await ruf('stand', { rev: 1, stand: { geld: 1 } }))[0], 409, 'alter Stand darf nichts überschreiben');
    keks = ''; assert.equal((await ruf('stand', { rev: 2, stand: {} }))[0], 401, 'ohne Anmeldung');
    assert.equal((await ruf('anmelden', { mail, pass: 'falsch-falsch' }))[0], 401);
    const [, da] = await ruf('anmelden', { mail: ' resi@EXAMPLE.org ', pass }); assert.deepEqual(da.stand, { geld: 120, eig93: [0] });
    const [s2, vg] = await ruf('vergessen', { mail, code: neu.code.toLowerCase(), pass: 'neues-passwort' }); assert.equal(s2, 200); assert.notEqual(vg.code, neu.code);
    assert.equal((await ruf('vergessen', { mail, code: neu.code, pass: 'noch-ein-passwort' }))[0], 401, 'Ersatzcode gilt nur einmal');
    const roh = fs.readdirSync(ordner).map(n => n + fs.readFileSync(path.join(ordner, n), 'utf8')).join(''); assert.doesNotMatch(roh, /resi|example|passwort/i, 'Mail und Passwort stehen nirgends im Klartext');
    assert.equal((await ruf('loeschen', { pass: 'falsch' }))[0], 401); assert.equal((await ruf('loeschen', { pass: 'neues-passwort' }))[0], 200); assert.equal(fs.readdirSync(ordner).length, 0);
  } finally { server.close(); server.closeAllConnections(); fs.rmSync(ordner, { recursive: true, force: true }); }
});

/* ---------- Freunde: einladen, sehen, grüßen, besuchen, beenden ---------- */
test('Freunde: einladen, sehen, grüßen, besuchen', async () => {
  const ordner = fs.mkdtempSync(path.join(os.tmpdir(), 'freunde-')), konto = require('../konto')({ ordner, geheim: 'nur-fuer-den-test' });
  const server = http.createServer((q, r) => { konto(q, r, q.url); }).listen(0, '127.0.0.1'); await new Promise(ok => server.once('listening', ok));
  const wer = () => { let keks = ''; return async (was, daten) => { const r = await fetch(`http://127.0.0.1:${server.address().port}/konto/${was}`, { method: daten ? 'POST' : 'GET', headers: { 'content-type': 'application/json', cookie: keks }, body: daten && JSON.stringify(daten) }); const c = r.headers.get('set-cookie'); if (c) keks = c.split(';')[0]; return [r.status, await r.json()]; }; };
  try {
    const resi = wer(), kai = wer(), pass = 'breze-am-steg'; await resi('neu', { mail: 'resi@example.org', pass, stand: { name93: 'Resi', eig93: [2], hs93: 7 } }); await kai('neu', { mail: 'kai@example.org', pass, stand: { name93: 'Kai<b>' } });
    const [, r] = await resi('freunde'), [, k0] = await kai('freunde'); assert.equal((await kai('besuch', { f: r.ich }))[0], 403, 'Besuch nur unter Freunden');
    assert.equal((await kai('freund', { tu: 'link', f: '000000000000' }))[0], 404); const [s1, k] = await kai('freund', { tu: 'link', f: r.mit }); assert.equal(s1, 200, JSON.stringify([k, r])); assert.equal(k.fr[0].name, 'Resi'); assert.deepEqual(k.fr[0].haus, [2]);
    await kai('da', { x: 5, z: 6, was: 'segelt', ort: 'Utting' }); const [, r2] = await resi('da', { x: 1, z: 2, was: 'ist zu Fuß unterwegs' }); assert.equal(r2.fr[0].was, 'segelt'); assert.equal(r2.fr[0].name, 'Kaib'); assert.equal(r2.post[0].a, 'neu');
    await kai('da', { x: 5, z: 6, sicht: 2 }); assert.equal((await resi('freunde'))[1].fr[0].da, 0, 'unsichtbar heißt unsichtbar');
    assert.equal((await kai('gruss', { f: r.ich, n: 1 }))[0], 200); assert.equal((await kai('besuch', { f: r.ich }))[1].hs, 7);
    const roh = JSON.stringify([k, r2, k0]); assert.doesNotMatch(roh, /example\.org|stand|salz/, 'keine Mail, kein Spielstand');
    await resi('freund', { tu: 'weg', f: k.ich }); assert.equal((await kai('freunde'))[1].fr.length, 0);
  } finally { server.close(); }
});

/* ---------- Konto nur mit Spielname und persönlichem Link ---------- */
test('Persönlicher Link: anlegen, zurückkommen, erneuern, Mail nachtragen', async () => {
  let tuer = 'code-1'; const ordner = fs.mkdtempSync(path.join(os.tmpdir(), 'link-')), konto = require('../konto')({ ordner, geheim: 'nur-fuer-den-test', tuer: () => tuer });
  const server = http.createServer((q, r) => { konto(q, r, q.url); }).listen(0, '127.0.0.1'); await new Promise(ok => server.once('listening', ok));
  const wer = () => { let keks = ''; return async (was, daten) => { const r = await fetch(`http://127.0.0.1:${server.address().port}/konto/${was}`, { method: daten ? 'POST' : 'GET', headers: { 'content-type': 'application/json', cookie: keks }, body: daten && JSON.stringify(daten) }); const c = r.headers.get('set-cookie'); if (c) keks = c.split(';')[0]; return [r.status, await r.json()]; }; };
  try {
    const pc = wer(), handy = wer(), fremd = wer(); assert.equal((await pc('schnell', { stand: {} }))[0], 400, 'ohne Namen kein Konto');
    const [s, k] = await pc('schnell', { stand: { name93: 'Resi', geld: 7, eig93: [3], hf93: { 3: 2 }, se94: { hel: { 3: ['zaun', 'quatsch'] }, fam: ['oma'] }, rund94: { 'rennensport|sued': 88.4, siege: 2 } } }); assert.equal(s, 200); assert.match(k.link, /^[0-9a-f]{12}\.[\w-]{22}$/);
    assert.ok(!fs.readdirSync(ordner).map(n => fs.readFileSync(path.join(ordner, n), 'utf8')).join('').includes(k.link.slice(13)), 'der Link steht in keiner Datei');
    assert.equal(konto.einlass(k.link).length, 12); tuer = 'code-2'; assert.equal(konto.einlass(k.link), '', 'neuer Zugangscode sperrt auch die Links'); tuer = 'code-1';
    assert.equal((await fremd('link', { k: k.link.slice(0, -1) + (k.link.endsWith('A') ? 'B' : 'A') }))[0], 401); assert.equal((await fremd('link', { k: '../../etc' }))[0], 401);
    const [, nur] = await handy('link', { k: k.link, nur: 1 }); assert.deepEqual(nur, { name: 'Resi', gleich: 0 }); assert.equal((await handy('ich'))[1].an, 0, 'nachsehen meldet nicht an');
    assert.equal((await handy('link', { k: k.link }))[1].stand.geld, 7);
    const kai = wer(); await kai('schnell', { stand: { name93: 'Kai' } }); const [, r] = await pc('freunde'), [, f] = await kai('freund', { tu: 'link', f: r.mit }); assert.deepEqual(f.fr[0].hb, { h: { 3: [2, ['zaun']] }, fam: ['oma'], m: '', hs: 0 }); assert.deepEqual(f.fr[0].zt, { 'sport|sued': 88.4 }); assert.equal(f.fr[0].sg, 2); assert.ok(!JSON.stringify(f).includes(k.link.slice(13)), 'Freunde sehen den Link nie');
    const [, n] = await pc('schluessel', { neu: 1 }); assert.notEqual(n.link, k.link); assert.equal((await fremd('link', { k: k.link }))[0], 401, 'alter Link ist tot'); assert.equal((await handy('ich'))[1].an, 0, 'andere Geräte sind abgemeldet'); assert.equal((await pc('ich'))[1].an, 1);
    assert.equal((await pc('mail', { mail: 'resi@example.org', pass: 'breze-am-steg' }))[0], 200); assert.equal((await pc('ich'))[1].stand.name93, 'Resi'); assert.equal((await handy('anmelden', { mail: 'resi@example.org', pass: 'breze-am-steg' }))[0], 200); assert.equal((await fremd('link', { k: n.link }))[0], 200, 'Link gilt nach dem Umzug weiter'); assert.equal((await kai('freunde'))[1].fr[0].name, 'Resi');
    assert.equal((await pc('loeschen', { ja: 1 }))[0], 401, 'mit Passwort reicht ja nicht'); assert.equal((await kai('loeschen', {}))[0], 401); assert.equal((await kai('loeschen', { ja: 1 }))[0], 200);
  } finally { server.close(); server.closeAllConnections(); fs.rmSync(ordner, { recursive: true, force: true }); }
});

/* ---------- Zusammen fahren: einladen, kurz ohne Netz, keine erfundenen Zeiten und kein erfundenes Geld ---------- */
test('Live: Einladung, Funkloch, Schummeln', async () => {
  const ordner = fs.mkdtempSync(path.join(os.tmpdir(), 'live-')), konto = require('../konto')({ ordner, geheim: 'nur-fuer-den-test' }), live = require('../live')({ drin: () => true, wer: konto.live }); konto.freunde.beiWechsel(live.freunde);
  const server = http.createServer((q, r) => { konto(q, r, q.url); }).on('upgrade', live).listen(0, '127.0.0.1'); await new Promise(ok => server.once('listening', ok)); const ort = `127.0.0.1:${server.address().port}`, warte = ms => new Promise(ok => setTimeout(ok, ms)), offen = [];
  const neu = async name => { const p = { L: [], keks: '' }; p.ruf = async (was, daten) => { const r = await fetch(`http://${ort}/konto/${was}`, { method: daten ? 'POST' : 'GET', headers: { 'content-type': 'application/json', cookie: p.keks }, body: daten && JSON.stringify(daten) }), c = r.headers.get('set-cookie'); if (c) p.keks = c.split(';')[0]; return r.json(); }; p.auf = () => new Promise((ok, nein) => { const w = p.w = new WebSocket(`ws://${ort}/live${p.tk ? '?w=' + p.tk : ''}`, { headers: { cookie: p.keks, origin: `http://${ort}` } }); offen.push(w); w.onerror = nein; w.onmessage = e => { const o = JSON.parse(e.data); p.L.push(o); if (o.ich) { p.i = o.ich; p.tk = o.tk; ok(); } }; }); p.sag = o => p.w.send(JSON.stringify(o)); await p.ruf('schnell', { stand: { name93: name, geld: 100 } }); await p.auf(); p.sag({ h: { n: name, l: 0, s: 0 } }); return p; };
  try {
    const resi = await neu('Resi'), kai = await neu('Kai'), eva = await neu('Eva'), link = (await resi.ruf('freunde')).mit; await kai.ruf('freund', { tu: 'link', f: link }); const k = (await kai.ruf('freunde')).ich; await warte(80); for (const p of [resi, kai, eva]) p.L.length = 0;
    resi.sag({ r: { a: 'an', art: 'rennen', opt: 'sport|sued', mit: [k] } }); await warte(100); const e = kai.L.find(o => o.ein)?.ein; assert.equal(e?.n, 'Resi', 'Kai ist eingeladen'); assert.ok(!eva.L.some(o => o.ein || o.r), 'Eva sieht nichts davon');
    kai.sag({ r: { a: 'an', art: 'rennen', nr: e.nr } }); await warte(100); const stand = () => resi.L.filter(o => o.r).at(-1).r; assert.equal(stand().L.length, 2); const i = kai.i; kai.w.close(); await warte(150); assert.equal(stand().L.find(p => p[1] === 'Kai')[4], 1, 'Kais Platz bleibt frei'); await kai.auf(); await warte(100); assert.equal(kai.i, i, 'gleiche Nummer nach dem Funkloch'); assert.equal(stand().L.find(p => p[1] === 'Kai')[4], 0);
    kai.sag({ r: { a: 'los', art: 'rennen' } }); for (let n = 0; n < 4; n++) { await warte(2300); for (const p of [resi, kai]) p.sag({ u: n }); } kai.sag({ r: { a: 'w', art: 'rennen', w: 2277, da: 2 } }); await warte(100); assert.ok(kai.L.some(o => o.r?.ph === 'falsch'), 'erfundene Zeit zählt nicht');
    for (const p of [resi, kai]) p.sag({ r: { a: 'aus', art: 'rennen' } }); await warte(60); resi.sag({ r: { a: 'an', art: 'schatz' } }); await warte(80); kai.sag({ r: { a: 'an', art: 'schatz' } }); await warte(80); resi.sag({ r: { a: 'los', art: 'schatz' } }); for (let n = 0; n < 3; n++) { await warte(2000); for (const p of [resi, kai]) p.sag({ u: n }); }
    resi.sag({ r: { a: 'hol', art: 'schatz', k: 3 } }); await warte(60); kai.sag({ r: { a: 'hol', art: 'schatz', k: 3 } }); kai.sag({ r: { a: 'hol', art: 'schatz', k: 999 } }); await warte(300); const m = resi.L.filter(o => o.r?.L).at(-1).r; assert.equal(m.ph, 'lauf'); assert.equal(m.L.find(p => p[1] === 'Resi')[2], 1); assert.equal(m.L.find(p => p[1] === 'Kai')[2], 0, 'jede Kiste zählt nur einmal');
    const s = await resi.ruf('stand', { rev: 1, stand: { name93: 'Resi', geld: 9e8 } }); assert.ok(s.geld < 60000, 'erfundenes Geld zählt nicht');
  } finally { for (const w of offen) w.close(); server.close(); server.closeAllConnections(); setTimeout(() => process.exit(), 500).unref(); }
});

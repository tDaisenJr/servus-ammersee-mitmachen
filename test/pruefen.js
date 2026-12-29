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

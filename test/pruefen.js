// Prüft in ein paar Sekunden, ob das Spiel noch zusammenpasst. Aufruf: npm test
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const DIR = path.join(__dirname, '..', 'spiel'), html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
const geladen = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(n => !/^https?:/.test(n));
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

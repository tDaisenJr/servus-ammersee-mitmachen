// Startet das Spiel auf dem eigenen Rechner oder in Codespaces. Keine Pakete nötig.
const http = require('http'), krypto = require('crypto'), fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, 'spiel'), PORT = process.env.PORT || 3000;
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png', jpg: 'image/jpeg', txt: 'text/plain; charset=utf-8' };

// Konten zum Ausprobieren: alles bleibt im Ordner daten/ auf deinem Rechner
const DATEN = path.join(__dirname, 'daten'), SCHLUESSEL = path.join(DATEN, 'geheim.txt');
fs.mkdirSync(DATEN, { recursive: true });
if (!fs.existsSync(SCHLUESSEL)) fs.writeFileSync(SCHLUESSEL, krypto.randomBytes(32).toString('hex'), { mode: 0o600 });
const konto = require('./konto')({ ordner: path.join(DATEN, 'konten'), geheim: fs.readFileSync(SCHLUESSEL, 'utf8') });

const live = require('./live')({ drin: () => true, wer: konto.live });
konto.freunde.beiWechsel(live.freunde);

http.createServer((frage, antwort) => {
  let p;
  try { p = decodeURIComponent(frage.url.split('?')[0]); } catch { antwort.writeHead(400).end(); return; }
  if (p.startsWith('/konto/')) { konto(frage, antwort, p); return; }
  const datei = path.resolve(DIR, '.' + (p === '/' ? '/index.html' : p));
  if (!datei.startsWith(DIR + path.sep)) { antwort.writeHead(404).end(); return; }
  fs.readFile(datei, (fehler, inhalt) => {
    if (fehler) { antwort.writeHead(404).end('Nicht gefunden'); return; }
    antwort.writeHead(200, { 'content-type': MIME[path.extname(datei).slice(1)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(inhalt);
  });
}).on('upgrade', live).listen(PORT, () => console.log(`\n  Servus Ammersee läuft: http://localhost:${PORT}\n  Datei in spiel/ ändern, speichern, Seite neu laden. Fertig.\n`));

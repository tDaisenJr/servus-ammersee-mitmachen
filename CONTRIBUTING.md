# Mitmachen

Am schnellsten geht es [im Browser](https://codespaces.new/tDaisenJr/servus-ammersee-mitmachen?quickstart=1): Das Spiel startet von selbst, der Code liegt daneben. Port 3000 öffnet das Spiel.

## Auf dem eigenen Rechner starten

1. [Node.js](https://nodejs.org) ab Version 20 installieren und bei GitHub anmelden.
2. Oben rechts auf **Fork** tippen. Du bekommst deine eigene Kopie. Dann holen und starten, `DEIN-NAME` ersetzen:

       git clone https://github.com/DEIN-NAME/servus-ammersee-mitmachen.git
       cd servus-ammersee-mitmachen
       npm start

3. http://localhost:3000 öffnen. Es müssen keine Pakete installiert werden.

## So machst du mit

1. Eigenen Zweig anlegen: `git checkout -b mein-vorschlag`
2. Datei in `spiel/` ändern, speichern, Seite neu laden. Auch in Handygröße ansehen.
3. Testen: `npm test`. Alle Tests müssen durchlaufen.
4. Hochladen: `git push -u origin mein-vorschlag`
5. Auf GitHub einen **Pull Request** öffnen und kurz schreiben, was besser ist. Ein Bild hilft.

to6i entscheidet, was übernommen wird. Fehler und Ideen ohne Code gehören unter **Issues**.

## Wo liegt was?

| Datei in `spiel/` | Inhalt |
|---|---|
| `spiel.js` | Steuerung, Autos, Kamera, Herzschlag des Spiels |
| `karte.js`, `welt.js` | See, Gelände, Orte |
| `tuer87.js`, `raum87.js`, `einrichtungen.js` | Häuser und was darin steht |
| `boote89.js`, `yacht89.js`, `yachtin89.js` | Boote und Yachten |
| `uwwelt91.js`, `uwtiere91.js`, `uboot91.js` | Unterwasserwelt |
| `uhren93.js`, `rolle93.js`, `klau93.js` | Uhren, Uhrenrolle, Vitrinen |
| `grund93.js` | Startseite, Grundstücke, Hausbau |
| `gross93.js` | große Innenräume: Backstube, Festsaal, Fahrzeughalle und mehr |
| `plaetze93.js`, `match.js`, `golf.js` | Fußball und Golf |
| `heim93.js`, `heimplus93.js`, `prepper93.js` | das eigene Haus, Zimmer für Zimmer |
| `konto93.js`, `../konto.js` | Gaudi Card, Anmelden, Spielstand |
| `rennen89.js`, `rennort93.js` | Seerennen und Oldtimertreffen |
| `npcleben93.js` | Gesten, Gangarten, Begrüßungen |
| `tour93.js`, `angebot93.js` | Karte mit Zielen, Liste „Umsehen“ |

Die Zahl am Ende mancher Namen (`yacht89`) sagt nur, in welcher Ausbaustufe die Datei dazukam.

## Hausregeln

- Texte kurz und einfach, auf Deutsch.
- Keine echten Marken, Logos oder Clubnamen. Auch keine echten Personen.
- Alles spielt am Ammersee.
- Neue Dateien in `index.html` eintragen. Namen in der obersten Ebene gibt es nur einmal, `npm test` prüft das.
- Keine Passwörter oder Schlüssel hochladen.

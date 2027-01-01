# So ist es gebaut

| | |
|---|---|
| **0** Pakete | nur Three.js, und das liegt schon dabei |
| **0** Bauschritte | Datei speichern, Seite neu laden, fertig |
| **241** Skripte | jedes für ein Thema: Boote, Wetter, Hotel, Haie |
| **35** Yachten | begehbar und fahrbar |
| **23** Inseln | 14 mit griechischem Dorf, 9 zum Golfen |
| **500** Inselhäuser | jedes begehbar |
| **20** Hubschrauber | aus einer Liste gebaut |
| **177** Tierarten | unter Wasser, mit eigenem Verhalten |
| **24** Zimmer | im eigenen Haus |

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#0f4a66','primaryTextColor':'#ffffff','primaryBorderColor':'#0a3448','lineColor':'#6f8794','clusterBkg':'#dfe9ee','clusterBorder':'#a9bdc7','titleColor':'#0a3448','edgeLabelBackground':'#0f4a66'}}}%%
flowchart TB
  subgraph W[Welt]
    KA["Karte und Gelände<br>karte.js, welt.js"]
    OR["Orte und Häuser<br>einrichtungen.js, tuer87.js"]
    LE["Leute und Tiere<br>leben.js, uwtiere91.js"]
  end
  SP["Herzschlag des Spiels<br>spiel.js"]
  subgraph F[Spielfigur]
    FA["Fahren, Fliegen, Tauchen<br>fahrgefuehl.js, boote89.js, uboot91.js"]
    AN["Anzeige und Listen<br>design90.js, angebot93.js"]
  end
  KA --> OR --> LE --> SP
  SP --> FA
  SP --> AN
```

Zum Aufklappen antippen:

<details>
<summary><b>Warum 500 Häuser das Handy nicht umwerfen</b></summary>
<br>

Jedes Dorf gibt es zweimal. Aus der Ferne stehen dort einfache weiße Kästen, rund 3.000 Dreiecke. Kommt man näher, baut das Spiel dieselben Häuser mit Fensterläden, Blüten und Blumentöpfen, rund 270.000 Dreiecke, verteilt auf viele Bilder. Fährt man weg, räumt es wieder auf. Beide Fassungen folgen demselben Plan mit denselben Zufallszahlen, darum passt alles genau übereinander. Siehe `grBau99` in `spiel/griech99.js`.

</details>

<details>
<summary><b>Wie ein Golfball fliegt</b></summary>
<br>

Der Ball rechnet 125 Mal pro Sekunde: Schwerkraft, Wind, Aufprall, Hang. Wie er springt und rollt, hängt vom Boden ab. Sand schluckt fast alles, auf dem Grün rollt er lange und folgt der Neigung. Siehe `goBall99` in `spiel/golfinsel99.js`.

</details>

<details>
<summary><b>Kein einziges fertiges 3D-Modell für Häuser, Leute und Boote aus dem Netz</b></summary>
<br>

Fast alles entsteht beim Start aus einfachen Formen. Ein Bierkrug sieht so aus, aus `spiel/tour93.js`:

```js
b.cyl('#f0b429', 0, .06, 0, .037, .1, .035, 20)   // das Bier
 .cyl('#ffffff', 0, .118, 0, .041, .022, .039, 20) // der Schaum
```

Farbe, Ort, Größe, fertig. Darum lädt das Spiel schnell, und alles lässt sich ohne 3D-Programm ändern. Einzelne Tiere und Fahrzeuge sind in Blender gebaut und liegen als Zahlen im Code.

</details>

<details>
<summary><b>Woher das Spiel weiß, was man in einem Raum tun kann</b></summary>
<br>

Niemand hat diese Listen geschrieben. Beim Betreten eines Hauses stellt das Spiel die Figur unsichtbar an über hundert Stellen und fragt jedes Mal: Was ginge hier?

```js
me.x = x; me.z = z; me.y = y;
q = sucheZiel();
```

Aus den Antworten entsteht die Liste. Ein neues Klavier steht dann von allein drin. Siehe `spiel/angebot93.js`.

</details>

<details>
<summary><b>Eine eigene Uhr in einer Zeile</b></summary>
<br>

In `spiel/uhren93.js` steht jede Uhr so:

```js
['Alte Esche', '#c9a45a', '#6b3f22', '#4a2f1e', '#f3dd96', 'gitter', 980, 'k:esche', 'Das Blatt ist aus dem Kiel eines Bootes von 1907. Es schwimmt noch.'],
```

Name, Gehäuse, Zifferblatt, Band, Zeiger, Muster, Preis, Fundort und ein Satz dazu. Zifferblatt und 3D-Uhr zeichnet das Spiel selbst.

</details>

<details>
<summary><b>Wie der Spielstand gespeichert wird</b></summary>
<br>

Ohne Konto liegt alles im Browser. Mit Konto liegt es zusätzlich auf dem Server, auf dem das Spiel läuft. Beim Start auf dem eigenen Rechner ist das der Ordner `daten/`.

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#0f4a66','primaryTextColor':'#ffffff','primaryBorderColor':'#0a3448','lineColor':'#6f8794','clusterBkg':'#dfe9ee','clusterBorder':'#a9bdc7','titleColor':'#0a3448','edgeLabelBackground':'#0f4a66'}}}%%
sequenceDiagram
  participant S as Spiel
  participant K as konto.js
  participant D as Datei
  S->>K: Mail und Passwort
  K->>D: nur Prüfwerte, kein Klartext
  K-->>S: Ersatzcode zum Aufschreiben
  loop alle 15 Sekunden, wenn sich etwas ändert
    S->>K: Spielstand mit Nummer
    K-->>S: gespeichert, oder: woanders weitergespielt
  end
```

Die Mailadresse wird nie gespeichert, nur ein Prüfwert davon. Bei zwei Geräten fragt das Spiel, welcher Stand gelten soll. Siehe `konto.js`, 90 Zeilen ohne ein einziges Paket.

</details>

<details>
<summary><b>Ein Zimmer in vier Zeilen</b></summary>
<br>

Jedes Zimmer ist eine Funktion in `spiel/heim93.js`. So fängt ein neues an:

```js
hsauna(q) {
  q.b.box('#b5824c', 0, 1.2, -3, 3, 2.4, 2);   // die Kabine
  q.K(0, -3, 1.6, 1.1);                        // hier läuft man nicht durch
  q.H(0, -1.5, 'In die Sauna gehen', () => meld('85 Grad. Herrlich.'), 1.4);
}
```

Name in `GN93` eintragen, und es steht im Haus zur Auswahl.

</details>

<details>
<summary><b>Warum sich das Fahren gut anfühlt</b></summary>
<br>

Ein echtes Auto wäre am Handy kaum zu lenken. Deshalb hilft das Spiel leise mit: Vor engen Kurven geht es etwas vom Gas, und Lenken und Bremsen teilen sich die Haftung der Reifen. Bei Booten hebt sich der Bug, bis sie ins Gleiten kommen. Siehe `spiel/spiel.js` und `spiel/boote89.js`.

</details>

[Zum Baukasten](BAUKASTEN.md) | [Zurück zur Startseite](../README.md)

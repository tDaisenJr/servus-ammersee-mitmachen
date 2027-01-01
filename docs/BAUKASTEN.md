# Baukasten

Fertige Stellen zum Weiterbauen. Alle Dateien liegen in `spiel/`. Speichern, Seite neu laden, anschauen.

## Ein Hubschrauber

![Alle zwanzig Modelle](../bilder/hubschrauber.png)

`helimod99.js`, Liste `HX99`. Eine Zeile ist ein Modell:

```js
{ n: 'Maikäfer', f: 'ei', c: ['#8a4a24', '#3b2a22', '#ffd51e'], m: 'naht',
  t: 'rohr', b: 3, k: 'kufen', v: .9, x: ['fuehler'], i: 'Brummt auch im Juni.' },
```

| | Bedeutung | Auswahl |
|---|---|---|
| `n` | Name | frei, keine echte Marke |
| `f` | Rumpf | `blase` `schlank` `kasten` `lang` `ei` `pfeil` `kanzel` |
| `c` | Farben | zwei oder drei |
| `m` | Muster | `schwung` `flecken` `kuh` `bauch` `streifen` `rauten` `punkte` `biene` `blumen` und mehr |
| `t` | Heck | `rohr` `finne` `ring` `gitter` `ohne` `schub` `tandem` `kran` `seite` |
| `b` | Rotorblätter | 2 bis 6 |
| `k` | Füße | `kufen` `raeder` `schwimmer` `ski` `stelzen` |
| `v` | Tempo | 1 ist normal |
| `x` | Extras | `mast` `kamera` `hoerner` `fuehler` `winde` `koffer` und mehr |

## Eine Golfinsel

![Die neun Golfinseln](../bilder/golfinseln.jpg)

`golfinsel99.js`, Liste `GI99`. Maße in Metern, der Abschlag liegt unten, das Grün oben:

```js
{ n: 'Weidenkorb', x: 129, z: 558, a: 80, par: 4,
  cap: [[0, -58, 12, 2, 25], [12, 2, 0, 52, 24]],  // Umriss: Strecken mit Breite
  fw: [[[4, -44, 7], [15, 0, 10], [3, 33, 8]]],    // Spielbahn
  g: [0, 47, 10, 10],                              // Grün
  b: [[0, 2, 5, 7, .2], [-12, 42, 3.6, 5, .4]],    // Bunker
  h: [[0, 47, 10, .9]] }                           // Hügel
```

Gelände, Wasser, Karte und Ballflug richten sich danach.

## Ein Inselhaus

![Gasse und Häuser](../bilder/inseldorf.jpg)

`griech99.js`. Ein Raum ist eine Funktion, zum Beispiel `grtopf` für die Töpferei:

```js
b.cyl('#c9683a', 0, .12, 0, .16, .22, .26, 16);          // Form: Farbe, Ort, Größe
B.push([0, -6.5, .8, .75]);                              // hier läuft niemand durch
A.push({ u: 0, v: -5.2, t: 'An die Töpferscheibe',       // das kann man tun
         f: () => 'Die Vase wird hoch. Dann sehr hoch.' });
```

## Ein Jetski

`jetski99.js`, Liste `JM99`. Name, Tempo und ein paar Formen genügen.

## Ein Druckbild

![Gedruckte Dinge](../bilder/dinge.png)

[`docs/druck`](druck). Jedes Bild ist eine Formel: Kugeln, Stäbe und Kästen, danach kommen Farbe und Körnung dazu. Kein Foto, kein Zeichenprogramm.

[Zurück zur Startseite](../README.md)

// Gespräche über Gott und die Welt: kurze Dialoge, Zeile für Zeile im Wechsel
const GESPR = [
  ['Glaubst du, dass da oben wer ist?', 'Wenn, dann schaut er grad auf den Ammersee.', 'Und was denkt er?', 'Dass ihm das gut gelungen ist.'],
  ['Was war eigentlich vor dem Urknall?', 'Vermutlich Montag.', 'Und danach?', 'Endlich Wochenende.'],
  ['Hat ein Fisch eine Seele?', 'Der Karpfen gestern hat mich so angeschaut…', 'Und?', 'Ich hab dann Pommes bestellt.'],
  ['Wenn Gott alles weiß, wozu beten wir dann?', 'Vielleicht, damit wir selber zuhören.', 'Das ist fast schön.', 'Fast?'],
  ['Hast du einen freien Willen?', 'Meine Frau sagt nein.', 'Und was sagst du?', 'Dass sie recht hat.'],
  ['Wo wär ich, wenn ich nicht hier wär?', 'Dort.', 'Und wär’s da besser?', 'Kein See. Also nein.'],
  ['Die Zeit rennt, findest du nicht?', 'Am Steg nicht. Da sitzt sie neben mir.', 'Poetisch heut!', 'Kommt vom Föhn.'],
  ['Woran glaubst du?', 'An gute Butterbrezn.', 'Nein, im Ernst.', 'Das war mein Ernst.'],
  ['Ob es Leben auf anderen Planeten gibt?', 'Bestimmt. Aber ohne Biergarten.', 'Die Armen!', 'Deshalb kommen sie ja nicht her: aus Neid.'],
  ['Meinst du, Maschinen können irgendwann fühlen?', 'Mein Rasenmäher ist schon beleidigt.', 'Und der Toaster?', 'Der brennt für seinen Job.'],
  ['Was ist Glück für dich?', 'Nasse Haare und trockene Socken.', 'Mehr nicht?', 'Doch. Pommes.'],
  ['Früher war alles besser.', 'Früher warst du jünger.', 'Genau das mein ich!', 'Dafür kannst du jetzt mehr erzählen.'],
  ['Warum gibt’s eigentlich Krieg?', 'Weil zu wenige zusammen am See sitzen.', 'So einfach?', 'Anfangen könnt man damit.'],
  ['Stell dir vor, Geld wär abgeschafft.', 'Dann zahl ich in Radieserl.', 'Und ein Haus am See?', 'Sehr, sehr viele Radieserl.'],
  ['Wie lang seid ihr jetzt verheiratet?', 'Zweiunddreißig Jahre.', 'Und das Geheimnis?', 'Zwei Decken.'],
  ['Das Klima macht mir Sorgen.', 'Mir auch. Darum fahr ich mit der Bahn.', 'Und wenn die nicht kommt?', 'Dann noch klimafreundlicher.'],
  ['Hast du von heut Nacht was geträumt?', 'Ich war ein Haubentaucher.', 'Und?', 'Die Frisur saß.'],
  ['Kaffee mit oder ohne Zucker?', 'Ohne. Das Leben ist süß genug.', 'Seit wann das denn?', 'Seit ich Urlaub hab.'],
  ['Mein Bub will Astronaut werden.', 'Meiner Dampferkapitän.', 'Da kommt er weiter rum.', 'Und ist zum Essen daheim.'],
  ['Sind Berge eigentlich lebendig?', 'Die Zugspitze hat mir mal zugezwinkert.', 'Das war ein Hubschrauber.', 'Lass mir doch das.'],
  ['Wer hat das Rad erfunden?', 'Einer, der nicht mehr laufen wollt.', 'Und die Bremse?', 'Einer am Andechser Berg.'],
  ['Musst du morgen arbeiten?', 'Morgen ist eine Erfindung.', 'Erklär das deinem Chef.', 'Hab ich. Er überlegt noch.'],
  ['Ist Schach ein Sport?', 'Wenn du verlierst, schwitzt du.', 'Dann bin ich Hochleistungssportler.', 'Olympisch.'],
  ['Wenn du ein Tier wärst?', 'Ein Schaf.', 'Wieso das?', 'Alle zwei Wochen Friseur und nie Termine.'],
  ['Ich hab angefangen zu meditieren.', 'Und, was spürst du?', 'Hunger.', 'Ein Anfang.'],
  ['Die Oma hat jetzt ein Handy.', 'Und?', 'Sie schickt nur Daumen.', 'Weise Frau.'],
  ['Ob die Sterne wissen, dass wir schauen?', 'Die meisten sind schon Rentner.', 'Und leuchten trotzdem.', 'Wie die Resi vom Kiosk.'],
  ['Was tust du, wenn du groß bist?', 'Wir sind beide fünfundfünfzig.', 'Und?', 'Eisverkäufer. Immer noch.'],
  ['Kann man zweimal in denselben See springen?', 'Philosophisch nein.', 'Und praktisch?', 'Praktisch wirst du zweimal nass.'],
  ['Mir ist das alles zu laut geworden.', 'Drum sitzen wir ja hier.', 'Hörst du das?', 'Nein.', 'Eben. Herrlich.'],
  ['Wen würdest du gern mal treffen?', 'Meinen Uropa. Als er so alt war wie ich.', 'Was würdest du fragen?', 'Wo er die guten Renken gefangen hat.'],
  ['Hast du Angst vor dem Älterwerden?', 'Nur vor den Geburtstagsliedern.', 'Ich sing leise.', 'Das glaub ich erst, wenn ich’s hör.'],
  ['Katzen oder Hunde?', 'Das ist eine Glaubensfrage.', 'Und du?', 'Igel. Ich bin ökumenisch.'],
  ['Mein Nachbar grüßt nicht.', 'Hast du’s mal zuerst probiert?', 'Seit zwölf Jahren nicht.', 'Dann ist heut ein guter Tag.'],
  ['Ist das Glas halb voll oder halb leer?', 'Kommt drauf an, ob du noch zahlst.', 'Halb voll!', 'So kenn ich dich.'],
  ['Schläft der See eigentlich auch mal?', 'Im Winter. Dann zieht er die Decke zu.', 'Und wer weckt ihn?', 'Der erste Schwimmer im April.'],
  ['Ich les grad was über schwarze Löcher.', 'Und?', 'Die verschlucken alles.', 'Wie mein Sofa.'],
  ['Fußball ist auch nur eine Religion.', 'Mit schlechterem Gesang.', 'Dafür mehr Bratwurst.', 'Amen.'],
  ['Wozu ist Kunst gut?', 'Damit die Wand nicht so allein ist.', 'Und Musik?', 'Damit wir nicht so allein sind.'],
  ['Hast du heut schon was Nettes gesagt?', 'Dem Bus: danke, dass du wartest.', 'Und mir?', 'Schöne Schuhe.', 'Na also!']
];
const GEDANKEN = ['Vielleicht ist der Sinn des Lebens ja: baden.', 'Ich denk grad über die Ewigkeit nach. Dauert noch.', 'Wenn der liebe Gott Urlaub macht, dann hier.', 'Wolken sind auch nur Wasser mit Fernweh.', 'Ob Enten wissen, dass Montag ist?', 'Der Mensch braucht wenig. Aber das gescheit.', 'Zeit ist, was man am See vergisst.', 'Früher wollt ich berühmt werden. Jetzt will ich Schatten.', 'Was denkt sich so ein Hecht den ganzen Tag?', 'Man müsst viel öfter gar nichts tun.', 'Die Welt ist groß. Aber das Eis ist hier besser.', 'Freiheit ist, wenn das Handy im Auto liegt.', 'Alle reden vom Wetter. Ich red mit ihm.', 'Ich glaub, Bäume lachen im Herbst. Drum fallen die Blätter.', 'Eigentlich sind wir alle nur zu Gast.', 'Die Alpen waren auch mal ein Meer. Nur Geduld!'];
const redet = [];
function gespraech(a, b, z) { const L = wuerfel(GESPR); redet.push({ a, b, L, i: 0, t: 0 }); return L.reduce((a, x) => a + Math.max(2.7, 1.05 + x.length * .06), 0) + (z || .4); }
function gespraechLauf(dt) { for (let i = redet.length; i--;) { const r = redet[i]; r.t -= dt; if (r.t > 0) continue; if (r.i >= r.L.length || !r.a.g.visible || !r.b.g.visible || Math.hypot(r.a.x - r.b.x, r.a.z - r.b.z) > 9) { redet.splice(i, 1); continue; } const p = r.i % 2 ? r.b : r.a, q = r.i % 2 ? r.a : r.b; const T1 = r.L[r.i++]; wirtSag(p, T1, 2600); p.redet = 2; if (q.spez) q.spez[1] = 0; r.t = Math.max(2.7, 1.05 + T1.length * .06); } }
SZART.ratsch = { R: 3, sicht: 90, t: GEDANKEN, bau(s) { const n = 2 + Math.random() * 2 | 0; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + s.dreh; dazu(s, mensch(), Math.cos(a) * 1.05, Math.sin(a) * 1.05).stumm = 1; } }, lauf(s, dt) { s.zeit += dt; s.gz = (s.gz ?? 1) - dt; if (s.gz < 0) { const a = s.L[Math.random() * s.L.length | 0], b = wuerfel(s.L.filter(p => p !== a)); s.gz = nahe(s, 30) ? gespraech(a, b) + zuf(2, 6) : 2; } for (const [i, p] of s.L.entries()) { zieleAuf(p, dt); p.redet = Math.max(0, (p.redet || 0) - dt); p.h = Math.atan2(s.x - p.x, s.z - p.z); stelle(p, 0); if (p.redet > 0) pose(p.g, 'reden', s.zeit); else p.g.p.kopf.rotation.x = Math.max(0, Math.sin(s.zeit * 1.7 + i * 2)) * .14; } } };

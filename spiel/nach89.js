// Einhängen: Flughafen
NART.abf89 = ['Abfertigung am Privatjet', 'leute', 'Zuschauen, wie Gäste einsteigen und losfliegen', 2];
NART.grau89 = ['Graumarkt', 'mach', 'Graumarkt: Fundstücke verkaufen, Rat holen', 1];
{ const la = laufen; laufen = function (dt) { la(dt); fundLauf89(dt); }; const sz = sucheZiel; sucheZiel = function () { const b = sz(); if (P7.an) return b; const p = gaertZiel89() || fundZiel89(); return p && (!b || !b.vor) ? p : b; }; }
NART.gaert89 = [null, 'mach', 'Gärtnerei: gießen, säen, Schnecken retten, einkaufen', 1];
{ let da = 0; const la = laufen; laufen = function (dt) { la(dt); if (!da && MBL.length > 2) { da = 1; try { boote89(); wasser89(); } catch (e) { console.error(e); } } if (KW89.m && me.mode !== 'mboot' && KW89.L.length) { if (KW89.d && !KW89.d.hidden) { KW89.d.hidden = true; bmotor89(0); KW89.s.visible = false; cam.fov = 58; cam.updateProjectionMatrix(); } for (const q of KW89.L) q.s *= Math.exp(-dt * 1.4); KW89.L.x = (KW89.L.x || 0) + dt; if (KW89.L.x > 3) { KW89.L.length = 0; KW89.L.x = 0; KW89.m.visible = false; } } else if (KW89.m) KW89.m.visible = true; }; }
{ const sz = sucheZiel; sucheZiel = function () { if (me.mode === 'mboot' && me.mb && !me.mb.ship) { if (BRT89.an) return { t: 'Rennen abbrechen', f: () => rennEnde89('Rennen abgebrochen.') }; const R = REN89.find(R => Math.hypot(R.B[0][0] - me.mb.x, R.B[0][1] - me.mb.z) < 26); if (R) return { t: `Bojenrennen ${R.n} starten${sp.brz?.[R.n] ? ` (Bestzeit ${String(sp.brz[R.n]).replace('.', ',')} s)` : ''}`, f: () => rennStart89(R) }; } return sz(); }; }
{ const la = kulisseLauf; kulisseLauf = function (dt) { if (lauf) yachtLauf89(dt); la(dt); }; const sz = sucheZiel; sucheZiel = function () { const y = yachtZiel89(); if (y) return y; return sz(); }; }
{ const la = laufen; laufen = function (dt) { la(dt); if (TT89.an && TT89.welt) TT89.lauf(dt); }; const sz = sucheZiel; sucheZiel = function () { const l = loftZiel89(); if (l) return l; const b = sz(); return b && LO89.L.some(o => me.y > o.y - .4 && Math.hypot(me.x - o.X, me.z - o.Z) < 11) && /jet|einsteigen|fahren/i.test(b.t) ? null : b; }; }
NART.loft89 = ['Hangar-Loft', 'mach', 'Galerie über den Privatjets: Tischtennis, Bar, Flipper', 1];
/* Boote, Regatten, Rennen */
{ const la = kulisseLauf; kulisseLauf = function (dt) { if (lauf) { nbLauf89(dt); rgLauf89(dt); rnLauf89(dt); kunstLauf89(dt); } la(dt); }; const sz = sucheZiel; sucheZiel = function () { return rnZielA89() || rgZielA89() || sz() || kunstZ89(); }; }
/* Superyachten, Fallschirm */
{ const la = laufen; laufen = function (dt) { if (FS89.s) return fsLauf89(dt); la(dt); fsRolle89(dt); korbLauf89(dt); }; const kl = kulisseLauf; kulisseLauf = function (dt) { kl(dt); if (lauf) { heliDeck89(dt); fsRest89(dt); fsHud89(); } }; const sz = sucheZiel; sucheZiel = function () { if (FS89.s) return null; return korbZiel89() || moleZiel89() || sz(); }; }

/* Autohäuser */
NART.auto89 = [null, 'mach', 'Autohaus: ansehen, beraten lassen, Probe fahren, kaufen', 1];
{ const kl = kulisseLauf; kulisseLauf = function (dt) { kl(dt); if (lauf) ahLauf89(dt); }; const sz = sucheZiel; sucheZiel = function () { return ahZiel89() || sz(); }; }
/* Warmes Licht auf den Superyachten bei Nacht */
{ const tz = tageszeit; tageszeit = function (dt) { tz(dt); if (uNight.value > .1 && !P7.an) for (const Y of GY89) if (Y.kv < 9) { const n = uNight.value; hemi.intensity *= 1 + n * 1.9; hemi.color.lerp(cA.set('#ffe2b0'), n * .6); break; } }; }
/* Highlights */
{ const kl = kulisseLauf; kulisseLauf = function (dt) { kl(dt); if (lauf) hlLauf89(dt); }; }
/* Fabriken */
NART.fabrik89 = [null, 'mach', 'Fabrik: Fertigung verfolgen, Probeschicht, Rutsche, Ausbildung', 1];
{ const la = laufen; laufen = function (dt) { if (FB89.ru) return fbRuLauf89(dt); if (FB89.fol) { const m = Math.hypot(inp.x, inp.y) > .3 || inp.jump; if (!m) FB89.frei = 1; else if (FB89.frei) { fbFolgeEnde89(0); FB89.frei = 0; } else FB89.zw = (FB89.zw || 0) + dt; if (FB89.fol && FB89.zw > 1.2) { FB89.zw = 0; fbFolgeEnde89(0); } if (FB89.fol) return; } la(dt); }; const kl = kulisseLauf; kulisseLauf = function (dt) { kl(dt); if (lauf) fbLauf89(dt); }; const sz = sucheZiel; sucheZiel = function () { return fbZiel89() || (FB89.spiel || FB89.fol ? null : sz()); }; }

/* Clubroadster und feste Yachtrümpfe */
{ let da = 0; const kl = kulisseLauf; kulisseLauf = function (dt) { kl(dt); if (!lauf) return; if (!da && DO.dsc && autos.length) { da = 1; try { mrStart89(); } catch (e) { console.error(e); } } yStossLauf89(dt); }; }
/* Galerien */
NART.galerie89 = [null, 'mach', 'Galerie: Vernissage, Versteigerung, eigene Sammlung, Concierge', 1];
{ const kl = kulisseLauf; kulisseLauf = function (dt) { kl(dt); if (lauf) gaLauf89(dt); }; const sz = sucheZiel; sucheZiel = function () { return gaZiel89() || sz(); }; }
/* Kunst in Innenräumen und auf Superyachten */
{ const kl = kulisseLauf; kulisseLauf = function (dt) { kl(dt); if (lauf) kiLauf89(); }; const sz = sucheZiel; sucheZiel = function () { return sz() || (P7.an ? null : kiZiel89()); }; }

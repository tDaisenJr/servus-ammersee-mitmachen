/* Die Welt ist das Spiel, Missionen und Filme sind nur Einstiege: ein Knopf, und man steht mittendrin und ist frei */
const WE94 = { z: 0 };
const weBoden94 = (x, z, h = me.h) => { seHin93(x, z, Math.max(-.9, boden(x, z)), h); ich.visible = true; ich.position.set(me.x, me.y, me.z); ich.rotation.set(0, h, 0); };
/* Was gerade läuft: Name und wie man sauber herauskommt */
function weWas94() { const H = HE94;
  if (H.film) return () => { H.an = 0; heFilmAus94(); if (CA94.g) caGrillAus94(1); heAus94(1); };
  if (CA94.film) return () => { H.an = 0; auFilmAus94(); heAus94(1); };
  if (CA94.g) return () => { H.an = 0; caGrillAus94(1); heAus94(1); };
  if (SH93.an) return () => { const [x, z] = lok(SFS[3], 6, 18); shWeg93(); me.mode = 'walk'; weBoden94(x, z, SFS[3].ry); };
  if (ST93.an) return () => stEnde93(0);
  if (GFS93.an) return () => { gfWeg93(); weBoden94(me.x, me.z); };
  if (HM94.an) return () => { const o = HM94.an.o, [x, z] = lok({ X: o.hx, Z: o.hz, ry: o.ry }, 0, 8.4); HM94.P = null; hmWeg94(); if (P7.an) tuerRaus(1); me.mode = 'walk'; weBoden94(x, z, o.ry); };
  if (HS93.an) return () => { hsWeg93(); document.body.classList.remove('hs93'); $('hs93').hidden = true; me.mode = 'walk'; weBoden94(me.x, me.z); };
  if (MM.an && !MM.warte) return () => { mmRaus(); };
  if (S93.an === 'duesen') return () => rdZu93();
  if (S93.an && lauf && S93.start === 1) return () => ende93();
  if (GR93.ph) return () => grZu93();
  if (YS93.an || ZE93.an) return () => { if (YS93.an) ysZu93(); ZE93.an = null; };
  if (H.an) return () => { const B = UB91.b, war = H.an; heAus94(1); if (B && war === 1) { if (B.y < -1.3) B.y = -.3; ubRaus91(); } else if (me.mode === 'taucher') { const P = uwLand91(me.x, me.z); uwEnde91(); if (P) weBoden94(P[0], P[1]); else me.y = -.9; } };
  return null; }
function weRaus94() { if (P7.w || HS93.warte) { if (WE94.z++ < 25) setTimeout(weRaus94, 120); return; } WE94.z = 0; const f = weWas94(); if (!f) return; const kirche = !!MM.an; if (CA94.g || CA94.film || HE94.film) $('reden').hidden = true; try { f(); } catch (e) { console.error('WELT ' + e.stack); }
  if (!kirche) { cam.up.set(0, 1, 0); if (me.mode === 'walk') { cam.fov = 58; cam.updateProjectionMatrix(); kam.ty = undefined; kam.pit = .24; kam.d = clamp(kam.d || 6, 5, 8); ich.visible = true; } } keys.clear(); try { sichern(); } catch { } $('c').focus({ preventScroll: true }); weTakt94(); setTimeout(() => { if (lauf && !weWas94()) meld('Du bist frei unterwegs. Geh, wohin du willst.'); }, kirche ? 1800 : 350); }
/* Der Knopf: in Filmen rechts oben, bei Missionen mit Anzeige steckt er in der Leiste */
function weTakt94() { const b = $('wel94'); if (!b) return; const M = HE94.an && !CA94.g && !CA94.film && !HE94.film, da = lauf && !M && GR93.ph !== 'wahl' && !YS93.an && !ZE93.an && !UM94.an && $('start').hidden && $('fum94')?.hidden !== false && !!weWas94(); if (b.hidden === da) { b.hidden = !da; document.body.classList.toggle('wel94', da); } }
{ const b = document.createElement('button'); b.type = 'button'; b.id = 'wel94'; b.hidden = true; b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 4H5v16h8M10 12h11M17 8l4 4-4 4"/></svg>In die Welt'; for (const t of ['pointerdown', 'mousedown', 'touchstart']) b.addEventListener(t, e => e.stopPropagation()); b.onclick = e => { e.stopPropagation(); weRaus94(); }; document.body.append(b); setInterval(weTakt94, 120);
  const s = document.createElement('style'); s.textContent = `#wel94#wel94#wel94#wel94#wel94#wel94{visibility:visible!important}#wel94[hidden]{display:none!important}#wel94{position:fixed;z-index:96;right:calc(20px + env(safe-area-inset-right));top:calc(82px + env(safe-area-inset-top));display:flex;align-items:center;gap:9px;min-height:50px;padding:9px 20px 9px 15px;border:0;border-radius:25px;cursor:pointer;background:#ffd51e;color:#12303d;font:700 18px/1 Gabarito,system-ui,sans-serif;box-shadow:0 4px 16px rgba(6,32,46,.38)}#wel94 svg{width:24px;height:24px}#wel94:hover{filter:brightness(1.05)}#wel94:focus-visible{outline:4px solid #fff;outline-offset:3px}#heL94#heL94{grid-template-columns:auto auto auto;padding-right:12px}.hy94 #heL94#heL94{grid-template-columns:auto auto}#heL94#heL94 button{width:auto;height:auto;min-height:44px;padding:8px 15px;margin-left:6px;border-radius:22px;background:#ffd51e;color:#12303d;font:700 17px/1.1 Gabarito,system-ui,sans-serif;white-space:nowrap}@media(max-width:560px),(max-height:480px){#heL94#heL94 button{font-size:16px;padding:8px 12px}#wel94{right:calc(12px + env(safe-area-inset-right));top:calc(72px + env(safe-area-inset-top));min-height:46px;font-size:16px;padding:8px 16px 8px 12px}}@media(orientation:landscape){.hy94 #heL94#heL94{left:calc(334px + env(safe-area-inset-left));transform:none;grid-template-columns:auto auto auto;column-gap:8px;padding:6px 7px 6px 12px;max-width:none}.hy94 #heL94#heL94 b,.hy94 #heL94#heL94 span{font-size:15px;grid-column:auto}.hy94 #heL94#heL94 .p{grid-column:1/3}.hy94 #heL94#heL94 button{grid-column:3;font-size:15px;padding:8px 10px;margin-left:2px}}`; document.head.append(s); }

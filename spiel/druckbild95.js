/* Druckbild in der Welt: Flächen in satter Farbe, Schatten als schwarze Körnung, ferne Dinge bleiben ruhig. Läuft in jedem Material mit, kostet nur ein paar Rechenschritte. Muss vor dem ersten Bild geladen sein */
const DR95 = { v: new Float32Array([1, 1, 1.5, 0]) }; // Stärke, Lichtpegel, Korngröße, Sättigung
{ const k = 'uDr95'; for (const n of ['lambert', 'phong', 'standard', 'physical', 'toon']) T.ShaderLib[n].uniforms[k] = { value: DR95.v }; const C = T.ShaderChunk;
  C.lights_pars_begin = `uniform vec4 uDr95;
float drH(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 drInk(vec3 licht, vec3 farbe, vec3 selbst, float tiefe, float deck, float hoch, float rand) {
  float st = uDr95.x * (deck < .96 ? 0. : 1.); if (st < .02) return licht; float korn = 1. - smoothstep(22., 85., tiefe); const vec3 G = vec3(.3, .59, .11);
  vec3 ohne = max(licht - selbst, 0.); float f = max(dot(farbe, G), .015), l = dot(ohne, G) / f / uDr95.y;
  vec2 z = floor(gl_FragCoord.xy / uDr95.z); float n = drH(z) * .72 + drH(floor(z * .5) + 7.) * .28;
  float oben = smoothstep(.8, .97, hoch); float t = mix(smoothstep(.50, .33, l) * .22 + smoothstep(.36, .20, l) * .32 + smoothstep(.22, .06, l) * .38, smoothstep(.62, .40, l) * .42 + smoothstep(.40, .2, l) * .25, oben) * korn * mix(.12, 1., smoothstep(-.95, -.7, hoch)); t = max(t, rand * korn * 1.15);
#ifdef KOPF95
  t *= .22;
#endif
  float sch = oben * korn * smoothstep(.60, .42, l); float tinte = smoothstep(n - .04, n + .04, t * 1.08 - .045);
  vec3 satt = max(mix(vec3(dot(farbe, G)), farbe, 1.16), 0.); vec3 ton = ohne / max(dot(ohne, G), 1e-4) * f; vec3 flach = mix(satt, ton, .4) * uDr95.y * mix(.62, 1.02, smoothstep(.16, .62, l)); flach *= mix(vec3(1.), vec3(.36, .37, .42), sch);
  vec3 druck = mix(flach, vec3(.017, .013, .014) * uDr95.y + satt * .035 * uDr95.y, tinte * .9);
  return mix(licht, druck + selbst, st); }
` + C.lights_pars_begin;
  C.opaque_fragment = '#if !defined(OHNE95) && (defined(LAMBERT) || defined(STANDARD) || defined(PHONG) || defined(TOON))\noutgoingLight = drInk(outgoingLight, diffuseColor.rgb, totalEmissiveRadiance, length(vViewPosition), diffuseColor.a, dot(viewMatrix[1].xyz, normal), smoothstep(.42, .14, abs(dot(normal, normalize(vViewPosition)))) * smoothstep(.012, .05, length(fwidth(normal))));\n#endif\n' + C.opaque_fragment; }
/* Lichtpegel der Szene: hellste Fläche = volle Farbe, egal ob Mittag, Abend oder Zimmer */
const drPegel95 = s => { if (s.dr95 && s.dr95.n > performance.now()) return s.dr95.v; let h = 0, d = 0, a = 0; for (const o of s.children) if (o.isLight && o.visible) { const g = o.color.r * .3 + o.color.g * .59 + o.color.b * .11; if (o.isHemisphereLight) h += o.intensity * g; else if (o.isAmbientLight) a += o.intensity * g; else if (o.isDirectionalLight) d += o.intensity * g; } const v = Math.max(.12, (h * .92 + a + d * .86) / Math.PI); s.dr95 = { n: performance.now() + 120, v }; return v; };

// Farbabstimmung für die ganze Welt: Wiesen weniger giftig, Schatten seeblau, Licht warm, etwas mehr Tiefe. Läuft nach der Farbraum-Umrechnung in jedem Material
THREE.ShaderChunk.colorspace_fragment += `
{ vec3 q=clamp(gl_FragColor.rgb,0.,1.); float gd=max(0.,q.g-max(q.r,q.b)); q.g-=gd*.27; q.r+=gd*.14; q.b+=gd*.02;
  float td=max(0.,min(q.g,q.b)-q.r)*smoothstep(.0,.25,q.g-q.r); q.g-=td*.05;
  float l=dot(q,vec3(.2126,.7152,.0722)); q*=mix(vec3(.90,.99,1.09),vec3(1.),smoothstep(.0,.5,l)); q*=mix(vec3(1.),vec3(1.03,.995,.97),smoothstep(.45,.95,l));
  q=mix(q,q*q*(3.-2.*q),.2); gl_FragColor.rgb=clamp(q,0.,1.); }`;

/* NO MERCY — corpo 3D realistico deformato dalle misure.
   Mesh e deformazioni: MakeHuman (CC0), preparate in assets/body_f.bin e assets/body_m.bin. */
(() => {
const NM = window.NM;
let three = null; const files = {};
function loadThree(){
  if (window.THREE) return Promise.resolve(window.THREE);
  return three = three || new Promise((res, rej) => {
    const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
    s.onload = () => res(window.THREE); s.onerror = () => { three = null; s.remove(); rej(); }; document.head.append(s);
  });
}
function loadBody(sex){
  return files[sex] = files[sex] || fetch("assets/body_" + sex + ".bin?v=3").then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => {
    const n = new DataView(b).getUint32(0, true), M = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n;
    const q = new Int16Array(b, o + M.p, M.n*3); M.base = new Float32Array(M.n*3); for (let i = 0; i < q.length; i++) M.base[i] = q[i]*M.s;
    M.idx = new Uint16Array(b, o + M.f, M.t*3); M.A1 = new Uint8Array(b, o + M.a1, M.n*4); M.A2 = new Uint8Array(b, o + M.a2, M.n*4); M.R = new Int16Array(b, o + M.r, M.n*4);
    M.m.forEach(m => { m.I = new Uint16Array(b, o + m.i, m.c); m.D = new Int16Array(b, o + m.d, m.c*3); });
    return M;
  }).catch(e => { delete files[sex]; throw e; });
}

/* ---------- dalle misure al corpo ---------- */
const COST = {"w+":.12,"w-":.12,"m+":4,"m-":4,"cup+":.8,"cup-":.8,"belly+":1.2,"belly-":1.2,"butt+":1.5,"butt-":1.5};
const TOP = {"w+":1.5,"w-":1.2,"m+":.9,"m-":1,"cup+":1.2,"cup-":1,"belly+":.8,"belly-":1,"butt+":1.2,"butt-":1};
function shape(M, x){
  const P = M.base.slice();
  M.m.forEach((m, k) => { const w = x[k]*m.s; if (!w) return; for (let i = 0, j = 0; i < m.c; i++, j += 3){ const v = m.I[i]*3; P[v] += w*m.D[j]; P[v+1] += w*m.D[j+1]; P[v+2] += w*m.D[j+2]; } });
  return P;
}
function girth(P, L){
  let s = 0, a = null, f = null;
  const pt = ([i,j,t]) => [0,1,2].map(c => P[i*3+c] + (P[j*3+c] - P[i*3+c])*t);
  for (const l of L){ const p = pt(l); if (a) s += Math.hypot(p[0]-a[0], p[1]-a[1], p[2]-a[2]); else f = p; a = p; }
  return s + Math.hypot(f[0]-a[0], f[1]-a[1], f[2]-a[2]);
}
function volume(P, M){
  let v = 0; const I = M.idx;
  for (let i = 0; i < M.t*3; i += 3){ if (i === M.tb*3) i = M.td*3; const a = I[i]*3, b = I[i+1]*3, c = I[i+2]*3;
    v += P[a]*(P[b+1]*P[c+2] - P[b+2]*P[c+1]) - P[a+1]*(P[b]*P[c+2] - P[b+2]*P[c]) + P[a+2]*(P[b]*P[c+1] - P[b+1]*P[c]); }
  return Math.abs(v)/6;
}
/* cerca il corpo più naturale che rispetta le misure (minimi quadrati con limiti) */
const DIST = {pancia:["belly","waist"], petto:["cup","bust"], glutei:["butt"], fianchi:["hips"], cosce:["thigh"], braccia:["upperarm"], spalle:["shou"], muscoli:["m"]};
function wish(M, dist){
  const x0 = {}, on = {};
  for (const [k, v] of Object.entries(dist || {})) if (+v && DIST[k]) DIST[k].forEach((n, i) => { const a = Math.abs(v)*.45*(i ? .6 : 1); x0[n + (v > 0 ? "+" : "-")] = Math.min(a, .95); on[n + "+"] = on[n + "-"] = 1; });
  if (on["belly+"]) on["waist-"] = 0;
  return M.m.map(q => [x0[q.k] || 0, on[q.k] ? 5 : (COST[q.k] || .9)*2]);
}
function fit(M, m, Hcm, sex, dist, known){
  const u = Hcm/M.H, def = (NM.DEF || {})[sex] || {}, kg = +m.peso || 0, K = M.m.length, want = [], wx = wish(M, dist);
  for (const k of Object.keys(M.loops)) if (+m[k]){ if (kg && (known ? !known.includes(k) : def[k] === +m[k])) continue; /* misura mai inserita */ want.push([k, +m[k], .6]); }
  if (kg) want.push(["peso", kg, want.length > 3 ? 3 : 1]);
  const read = P => want.map(([k]) => k === "peso" ? volume(P, M)*u*u*u/1000*1.0 : girth(P, M.loops[k])*u);
  let x = wx.map(w => w[0]);
  for (let it = 0; it < 4; it++){
    const c0 = read(shape(M, x)), Jc = [];
    for (let k = 0; k < K; k++){ const y = x.slice(); y[k] += .1; const c = read(shape(M, y)); Jc.push(c.map((v, i) => (v - c0[i])/.1/want[i][2])); }
    const r = want.map(([,t,s], i) => (t - c0[i])/s + Jc.reduce((a, j, k) => a + j[i]*x[k], 0));
    const z = x.slice(), res = r.map((v, i) => v - Jc.reduce((a, j, k) => a + j[i]*z[k], 0));
    for (let s = 0; s < 400; s++) for (let k = 0; k < K; k++){
      const j = Jc[k], n = M.m[k].k; let g = wx[k][0]*wx[k][1], h = wx[k][1]; for (let i = 0; i < res.length; i++){ g += j[i]*res[i]; h += j[i]*j[i]; }
      const v = Math.min(TOP[n] || 1.8, Math.max(0, (g + j.reduce((a, q) => a + q*q, 0)*z[k])/h)), d = v - z[k];
      if (d){ z[k] = v; for (let i = 0; i < res.length; i++) res[i] -= j[i]*d; }
    }
    x = z;
  }
  const P = shape(M, x); NM.bodyFit = {want, got:read(P), x:Object.fromEntries(M.m.map((q, k) => [q.k, +x[k].toFixed(2)]).filter(q => q[1]))};
  return P;
}
/* gonfia la zona dei capelli secondo il taglio */
function hairVolume(M, P, v){
  if (!v) return P; const N = new Float32Array(P.length), I = M.idx, Q = P.slice();
  for (let i = 0; i < M.tb*3; i += 3){ const a = I[i]*3, b = I[i+1]*3, c = I[i+2]*3, ux = P[b]-P[a], uy = P[b+1]-P[a+1], uz = P[b+2]-P[a+2], wx = P[c]-P[a], wy = P[c+1]-P[a+1], wz = P[c+2]-P[a+2], n = [uy*wz-uz*wy, uz*wx-ux*wz, ux*wy-uy*wx]; for (const q of [a,b,c]) for (let k = 0; k < 3; k++) N[q+k] += n[k]; }
  for (let i = 0; i < M.n; i++){ const d = (M.A1[i*4+1] - 127.5)/127.5*.03; if (d <= 0) continue; const t = Math.min(1, d/.02), s = t*t*(3 - 2*t)*v*M.H, j = i*3, l = Math.hypot(N[j], N[j+1], N[j+2]) || 1; for (let k = 0; k < 3; k++) Q[j+k] += N[j+k]/l*s; }
  return Q;
}
/* ciocche separate: chignon, coda, lunghi, caschetto */
function hairMesh(T, M, style, u){
  const H = M.H, [zb, zf, zc, xw] = M.head, parts = [], cy = .945*H;
  const back = h => { const B = M.back; if (h <= B[0][0]) return B[0][1]; for (let i = 1; i < B.length; i++) if (h <= B[i][0]){ const t = (h - B[i-1][0])/(B[i][0] - B[i-1][0]); return B[i-1][1] + (B[i][1] - B[i-1][1])*t; } return zb; };
  if (style === "chignon"){ const g = new T.SphereGeometry(1, 28, 20); g.scale(H*.024, H*.022, H*.022); g.translate(0, H*.972, zb - H*.008); parts.push(g); }
  if (style === "coda"){
    const g = new T.TorusGeometry(H*.0085, H*.004, 10, 24); g.rotateX(.5); g.translate(0, H*.957, zb - H*.012); parts.push(g);
    const pts = [[.957, zb - H*.008], [.957, zb - H*.028], [.925, zb - H*.040], [.875, zb - H*.036], [.82, Math.min(back(.82), zb) - H*.016], [.765, back(.765) - H*.012]].map(([y, z]) => new T.Vector3(0, y*H, z));
    const t = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 48, 1, 16), p = t.attributes.position, cv = new T.CatmullRomCurve3(pts);
    for (let i = 0; i <= 48; i++){ const c = cv.getPointAt(i/48), k = i/48, r = H*(.006 + .013*Math.sin(Math.PI*Math.min(1, .12 + k*.95))**.8)*(k > .97 ? .35 : 1); for (let j = 0; j <= 16; j++){ const q = i*17 + j; p.setXYZ(q, c.x + (p.getX(q)-c.x)*r*1.15, c.y + (p.getY(q)-c.y)*r, c.z + (p.getZ(q)-c.z)*r); } }
    parts.push(t);
  }
  if (style === "lunghi" || style === "caschetto"){
    const end = style === "lunghi" ? .745 : .872, nu = 56, nv = 40, pos = [], idx = [];
    for (const lay of [0, 1]) for (let i = 0; i <= nv; i++) for (let j = 0; j <= nu; j++){
      const v = i/nv, w = j/nu*2 - 1, y = .992 + (end - .992)*v, h = y, dome = Math.sqrt(Math.max(0, 1 - Math.min(1, Math.max(0, (h - .945)/.052))**2));
      const low = Math.min(1, Math.max(0, (.865 - h)/.05)), am = (style === "lunghi" ? 2.25 - low*.95 : 2.2), a = w*am;
      const rx = (xw + H*.012)*(.25 + .75*dome)*(1 + low*.12), k2 = Math.min(1, Math.max(0, (.93 - h)/.12)), s2 = k2*k2*(3 - 2*k2), zb2 = Math.min(zb*(1 - s2) + back(h)*s2, back(h)) - H*.012, rz = (zc - zb2)*(.25 + .75*dome);
      const wave = 1 + .012*Math.sin(w*23 + v*3) + .008*Math.sin(w*51), th = lay*H*.007*(1 - Math.abs(w)**6)*(v < .97 ? 1 : .4), e = end + .008*Math.sin(w*9) - v*0;
      pos.push(Math.sin(a)*(rx*wave - th), ((y - end)*(.992 - e)/(.992 - end) + e)*H, zc - Math.cos(a)*(rz*wave - th));
    }
    const S = (nv + 1)*(nu + 1), at = (l, i, j) => l*S + i*(nu + 1) + j;
    for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) idx.push(at(0,i,j), at(0,i,j+1), at(0,i+1,j), at(0,i,j+1), at(0,i+1,j+1), at(0,i+1,j), at(1,i,j), at(1,i+1,j), at(1,i,j+1), at(1,i,j+1), at(1,i+1,j), at(1,i+1,j+1));
    for (let j = 0; j < nu; j++) idx.push(at(0,nv,j), at(0,nv,j+1), at(1,nv,j), at(0,nv,j+1), at(1,nv,j+1), at(1,nv,j));
    for (let i = 0; i < nv; i++) idx.push(at(0,i,0), at(0,i+1,0), at(1,i,0), at(1,i,0), at(0,i+1,0), at(1,i+1,0), at(0,i,nu), at(1,i,nu), at(0,i+1,nu), at(1,i,nu), at(1,i+1,nu), at(0,i+1,nu));
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); parts.push(g);
  }
  return parts.map(g => { const n = g.attributes.position.count, a = new Uint8Array(n*4), b = new Uint8Array(n*4); for (let i = 0; i < n; i++){ a[i*4+1] = 255; b[i*4] = 225; }
    g.scale(u, u, u); g.setAttribute("aA", new T.BufferAttribute(a, 4, true)); g.setAttribute("aB", new T.BufferAttribute(b, 4, true)); g.setAttribute("aR", new T.BufferAttribute(new Int16Array(n*4), 4, true)); return g; });
}
function geometry(T, M, P, Hcm){
  const u = Hcm/M.H, pos = new Float32Array(P.length);
  for (let i = 0; i < P.length; i += 3){ pos[i] = P[i]*u; pos[i+1] = (P[i+1] - M.y0)*u; pos[i+2] = P[i+2]*u; }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setIndex(new T.BufferAttribute(M.idx.subarray(0, M.td*3), 1));
  g.setAttribute("aA", new T.BufferAttribute(M.A1, 4, true)); g.setAttribute("aB", new T.BufferAttribute(M.A2, 4, true)); g.setAttribute("aR", new T.BufferAttribute(M.R, 4, true)); g.computeVertexNormals();
  return g;
}

/* ---------- materiali ---------- */
function bodyMaterial(T, o){
  const mat = new T.MeshStandardMaterial({color:0xffffff, roughness:.55, metalness:0, envMapIntensity:.55});
  const lin = c => new T.Color(c).convertSRGBToLinear();
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, {uA:{value:lin(o.colorA)}, uB:{value:lin(o.colorB)}, uS:{value:lin(o.skin)}, uHair:{value:lin(o.hairC)}, uG:{value:new T.Vector4(...o.garm)}, uOp:{value:new T.Vector3(o.bald ? 0 : 1, o.beard, o.shaved ? 1 : 0)}, uH:{value:o.H}, uF:{value:new T.Vector4(...o.face)}});
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aA; attribute vec4 aB; attribute vec4 aR; varying vec3 vR; varying vec4 vA; varying vec4 vB; varying vec3 vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvA = aA; vB = aB; vR = aR.xyz*(32767./32000.); vP = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec4 vA; varying vec4 vB; varying vec3 vP; varying vec3 vR; uniform vec4 uG; uniform vec3 uA, uB, uS, uHair; uniform float uH; uniform vec4 uF; uniform vec3 uOp; float kR, kSkin;
float ed(float v){ float d = v - .5; return clamp(d/max(fwidth(d), 1e-5) + .5, 0., 1.); }
float hs(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(hs(i), hs(i + vec2(1,0)), f.x), mix(hs(i + vec2(0,1)), hs(i + vec2(1,1)), f.x), f.y); }`)
    .replace("#include <color_fragment>", `
float h = vR.y, ao = vB.x, eye = step(.5, vB.y);
float ax = abs(vR.x), cd = min(uG.x - h, h - uG.y);
if (uG.z > 0.){ float neck = h > .80 ? ax - .036 : (length(vec2(ax/.036, (.80 - h)/.040)) - 1.)*.034;
  float lim = mix(.128, .072, smoothstep(.715, .772, h)); lim = mix(lim, .061, smoothstep(.77, .825, h));
  cd = max(cd, min(min(min(h - uG.z, neck), lim - ax), .86 - h)); }
cd = min(cd, (.42 - vA.x)*.12 + smoothstep(.755, .785, h)*.3); float cl = clamp(cd/max(fwidth(cd), 1e-6) + .5, 0., 1.);
float ha0 = smoothstep(.47, .56, vA.y + .05*(ns(vP.xy*vec2(7., 2.)) - .5)), ha = ha0*uOp.x*mix(1., .72, uOp.z), sh = step(.5, vB.w);
vec3 c = uS*(.95 + .1*ns(vP.xy*.35)); 

vec2 q = vec2(ax, h) - uF.xy; float fz = smoothstep(uF.z - .03, uF.z - .02, vR.z)*(1. - eye);
float bx = q.x/.0165, by = q.y - .0118 + .0028*bx*bx - .0012*bx; /* sopracciglia */
float br = smoothstep(1., .55, abs(bx + .02))*smoothstep(uF.w*1.25, uF.w*.45, abs(by))*(.65 + .35*ns(vP.xy*vec2(9., 5.)));
vec2 lp = vec2(vR.x/.0145, (q.y + .0445)/(.0052 + .0012*step(q.y, -.0445))); float li = smoothstep(1.05, .7, length(lp)); /* labbra */
float ck = smoothstep(.02, .004, length(q - vec2(.004, -.022))); c *= mix(vec3(1.), vec3(1.04, .88, .86), ck*fz);
float ls = smoothstep(.0042, .0015, abs(length(q/vec2(1.55, 1.)) - .0062))*step(0., q.y); /* ciglia */
c = mix(c, uS*vec3(.72, .40, .38), li*fz*(uF.w > .0025 ? .4 : .75)); c = mix(c, uHair*1.1, br*fz*.88); c *= 1. - .45*ls*fz;
float fx = ax/.041, bt = mix(-.0385, -.047, smoothstep(.012, .021, ax)); bt = mix(bt, .004, smoothstep(.021, .046, ax)); /* barba */
float nb = ns(vP.xy*vec2(9., 5.)) - .5, bd = smoothstep(.004, -.005, q.y - bt + nb*.005)*smoothstep(uF.z - .115, uF.z - .085, vR.z + nb*.01);
bd *= smoothstep(-.090, -.074, q.y + (uF.z - .02 - vR.z)*-.30 + nb*.006)*(1. - smoothstep(1.2, .9, length(lp)))*step(ax, .05); c = mix(c, uHair*(.8 + .5*ns(vP.xy*vec2(11., 7.))), bd*uOp.y*(1. - eye));
c *= mix(vec3(.5, .27, .22), vec3(1.), smoothstep(.15, .95, ao)); kR = .5; kSkin = 1.;
vec3 fab = mix(uA, uB, clamp((.8 - h)/.38, 0., 1.))*.8; float seam = smoothstep(.0045, .0055, cd)*(1. - smoothstep(.0065, .0075, cd));
fab = mix(fab*1.12, fab, smoothstep(.005, .006, cd)); fab *= 1. - .35*seam; fab *= mix(.35, 1., ao)*(.96 + .08*ns(vP.xy*vec2(6., 6.)));
c = mix(c, fab, cl); kR = mix(kR, .72, cl); kSkin *= 1. - cl;
float st = ns(vec2(atan(vP.x, vP.z)*46., vP.y*.35)); c = mix(c, uHair*(.65 + .8*st)*mix(.5, 1., ao), ha); kR = mix(kR, .5, ha); kSkin *= 1. - ha;
vec3 shoe = mix(vec3(.75), mix(uA, uB, .25)*.75, smoothstep(.0125, .0135, h)); shoe = mix(shoe, vec3(.03), smoothstep(.0475, .0485, h)); c = mix(c, shoe*mix(.5, 1., ao), sh); kR = mix(kR, .6, sh); kSkin *= 1. - sh;
vec3 ec = mix(vec3(.78, .75, .72), vec3(.12, .06, .03), smoothstep(.42, .5, vB.z)); ec = mix(ec, vec3(.005), smoothstep(.74, .8, vB.z)); c = mix(c, ec, eye); kR = mix(kR, .12, eye); kSkin *= 1. - eye;
diffuseColor.rgb = c;`)
    .replace("#include <roughnessmap_fragment>", "float roughnessFactor = kR;")
    .replace("#include <dithering_fragment>", "#include <dithering_fragment>")
    .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
float fr = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.);
reflectedLight.indirectDiffuse += kSkin*fr*vec3(.10, .035, .025); reflectedLight.indirectSpecular *= mix(.3, 1., vB.x);`);
  };
  return mat;
}
function ghostMaterial(T, col){
  return new T.ShaderMaterial({transparent:true, depthWrite:false, uniforms:{c:{value:new T.Color(col)}},
    vertexShader:"varying vec3 n; varying vec3 v; void main(){ vec4 p = modelViewMatrix*vec4(position,1.); n = normalMatrix*normal; v = -p.xyz; gl_Position = projectionMatrix*p; }",
    fragmentShader:"uniform vec3 c; varying vec3 n; varying vec3 v; void main(){ float f = 1. - abs(dot(normalize(n), normalize(v))); gl_FragColor = vec4(c, .05 + .75*pow(f, 3.)); }"});
}
/* luci da studio */
function studio(T, r, o){
  const s = new T.Scene(), box = (col, i, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(i), side:T.DoubleSide})); m.position.set(x, y, z); m.lookAt(0,0,0); s.add(m); };
  s.background = new T.Color(.055, .055, .07);
  box("#fff4e8", 7, 4, 4, 5, 4, 5); box("#dfe8ff", 2.2, -6, 1, 4, 3, 6); box("#ffffff", 3, 0, 8, 0, 5, 5); box(o.colorA, 6, -5, 2, -5, 2, 7); box(o.colorB, 6, 5, 2, -5, 2, 7);
  const p = new T.PMREMGenerator(r), t = p.fromScene(s, .03).texture; p.dispose(); return t;
}

/* ---------- aspetto dell'avatar ---------- */
const SKINS = {1:["Molto chiara","#ecc3aa"],2:["Chiara","#dcaa8b"],3:["Media","#cb9170"],4:["Olivastra","#b07a55"],5:["Scura","#7d5038"],6:["Molto scura","#4a2e21"]};
const HAIRC = {nero:["Nero","#15100e"],castano:["Castano scuro","#2e1c13"],chiaro:["Castano chiaro","#5c3a22"],biondo:["Biondo","#b5853f"],rosso:["Rosso","#7d2d12"],grigio:["Grigio","#85827f"],rosa:["Rosa","#d8508f"],blu:["Blu","#2b5fc4"]};
const CUTS = {pelato:["Pelato",0],rasato:["Rasato",0],corto:["Corto",.009],folto:["Folto",.019],caschetto:["Caschetto",.004],lunghi:["Lunghi",.004],coda:["Coda",.005],chignon:["Chignon",.006]};
const BEARDS = {no:["Nessuna",0],corta:["Corta",.45],piena:["Piena",.88]};
const FITS = {tema:["Come l'app"],nero:["Nero","#26262c","#17171b"],bianco:["Bianco","#e8e8ec","#c9c9d2"],rosso:["Rosso","#d3162b","#8e0d1c"],blu:["Blu","#1f4fd8","#12307f"],verde:["Verde","#12915c","#0b5a3a"]};
const PARTS = [["pancia","Pancia"],["petto","Petto"],["spalle","Spalle"],["braccia","Braccia"],["fianchi","Fianchi"],["glutei","Glutei"],["cosce","Cosce"],["muscoli","Muscoli"]];
NM.LOOK = {SKINS, HAIRC, CUTS, BEARDS, FITS, PARTS};
NM.lookOf = (l, sex) => { const o = {skin:2, hair:sex === "m" ? "corto" : "coda", hairC:"castano", beard:"no", fit:"tema", dist:{}, ...(l || {})}; if (!SKINS[o.skin]) o.skin = 2; if (!HAIRC[o.hairC]) o.hairC = "castano"; if (!CUTS[o.hair]) o.hair = "corto"; if (!BEARDS[o.beard]) o.beard = "no"; if (!FITS[o.fit]) o.fit = "tema"; return o; };

/* opts: {look, current, ghosts:[{m,label}], sex, height, colorA, colorB, ghostColor} */
NM.mountBody = function(el, opts){
  let alive = true, raf = 0, renderer, ro, api = {dispose(){ alive = false; cancelAnimationFrame(raf); ro && ro.disconnect(); if (renderer){ renderer.dispose(); renderer.forceContextLoss(); renderer = null; } }, view(){}, spin(){}, look(l){ opts.look = l; }};
  const sex = opts.sex === "m" ? "m" : "f";
  el.innerHTML = '<div class="b3d-load">Carico il corpo 3D…</div>';
  Promise.all([loadThree(), loadBody(sex)]).then(([T, M]) => {
    if (!alive) return;
    const H = +opts.height >= 120 && +opts.height <= 230 ? +opts.height : (sex === "m" ? 178 : 165), w = el.clientWidth || 320, h = el.clientHeight || 420;
    try{ renderer = new T.WebGLRenderer({antialias:true, alpha:true}); }
    catch(e){ el.innerHTML = '<div class="b3d-load">Il 3D non è supportato su questo browser.</div>'; return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h);
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    el.innerHTML = ""; el.append(renderer.domElement);
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, w/h, 1, 2000), root = new T.Group(); scene.add(root);
    const frame = () => { cam.position.set(0, H*.58, Math.max(H*2.62, H*1.35/cam.aspect)); cam.lookAt(0, H*.495, 0); }; frame();
    scene.environment = studio(T, renderer, opts);
    const key = new T.DirectionalLight(0xfff1e4, .68); key.position.set(H*.8, H*1.5, H*1.3); key.target.position.set(0, H*.5, 0); key.castShadow = true;
    Object.assign(key.shadow.camera, {left:-H*.6, right:H*.6, top:H*.7, bottom:-H*.7, near:1, far:H*4}); key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0006; key.shadow.normalBias = .6; key.shadow.radius = 4; scene.add(key, key.target);
    [[-1, opts.colorA], [1, opts.colorB]].forEach(([s, c]) => { const l = new T.DirectionalLight(new T.Color(c).convertSRGBToLinear(), 1.5); l.position.set(s*H*1.4, H*.9, -H*1.2); scene.add(l); });
    const build = () => {
      while (root.children.length){ const q = root.children[0]; root.remove(q); q.geometry.dispose(); q.material.dispose(); }
      const L = NM.lookOf(opts.look, sex), cut = CUTS[L.hair] || CUTS.corto, fc = FITS[L.fit] || FITS.tema;
      const mat = bodyMaterial(T, {colorA:fc[1] || opts.colorA, colorB:fc[2] || opts.colorB, skin:SKINS[L.skin][1], hairC:HAIRC[L.hairC][1], bald:L.hair === "pelato", shaved:L.hair === "rasato", beard:sex === "m" ? BEARDS[L.beard][1] : 0, H, garm:[sex === "f" ? .585 : .575, M.cr - (sex === "f" ? .035 : .11), sex === "f" ? M.bust - .047 : 0, 0], face:[...M.face, sex === "m" ? .0030 : .0020]});
      const add = g => { const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; root.add(m); };
      add(geometry(T, M, hairVolume(M, fit(M, opts.current, H, sex, L.dist, opts.known), cut[1]), H)); hairMesh(T, M, L.hair, H/M.H).forEach(add);
    (opts.ghosts || []).forEach(g => {
      const geo = geometry(T, M, hairVolume(M, fit(M, g.m, H, sex, L.dist), cut[1]), H), pre = new T.Mesh(geo, new T.MeshBasicMaterial({colorWrite:false})), m = new T.Mesh(geo, ghostMaterial(T, g.color || opts.ghostColor || "#ffffff"));
      pre.renderOrder = 1; m.renderOrder = 2; m.material.depthFunc = T.LessEqualDepth; root.add(pre, m);
    });
    }; build(); api.look = l => { opts.look = l; build(); };
    /* pedana */
    const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), gr = x.createRadialGradient(128,128,6,128,128,126); gr.addColorStop(0, "rgba(0,0,0,.65)"); gr.addColorStop(.55, "rgba(0,0,0,.22)"); gr.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = gr; x.fillRect(0,0,256,256);
    const flat = (g, m, y) => { const q = new T.Mesh(g, m); q.rotation.x = -Math.PI/2; q.position.y = y; scene.add(q); };
    flat(new T.PlaneGeometry(H*.62, H*.62), new T.MeshBasicMaterial({map:new T.CanvasTexture(c), transparent:true, depthWrite:false}), -.2);
    flat(new T.RingGeometry(H*.262, H*.267, 96), new T.MeshBasicMaterial({color:opts.colorA, transparent:true, opacity:.8, depthWrite:false}), -.3);
    let rot = opts.rot ?? -.45, goal = null, vel = 0, drag = null, auto = true;
    const cv = renderer.domElement; cv.style.touchAction = "pan-y";
    cv.addEventListener("pointerdown", e => { drag = e.clientX; auto = false; goal = null; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", e => { if (drag == null) return; const dx = e.clientX - drag; drag = e.clientX; rot += dx*.012; vel = dx*.012; });
    const up = () => { drag = null; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    api.view = a => { auto = false; vel = 0; const t = Math.PI*2; goal = a + Math.round((rot - a)/t)*t; };
    api.spin = () => { auto = true; goal = null; };
    ro = new ResizeObserver(() => { const W = el.clientWidth, h2 = el.clientHeight; if (!W || !h2 || !renderer) return; renderer.setSize(W, h2); cam.aspect = W/h2; frame(); cam.updateProjectionMatrix(); }); ro.observe(el);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const loop = () => {
      if (!alive) return; if (!el.isConnected){ api.dispose(); return; }
      if (goal != null) rot += (goal - rot)*.14; else if (drag == null){ if (auto && !reduce) rot += .005; else { rot += vel; vel *= .92; } }
      root.rotation.y = rot; renderer.render(scene, cam); raf = requestAnimationFrame(loop);
    };
    loop();
  }).catch(e => { if (alive) el.innerHTML = '<div class="b3d-load">Non riesco a caricare il 3D: controlla la connessione.</div>'; if (e) console.error(e); });
  return api;
};
})();

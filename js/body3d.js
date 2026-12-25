/* NO MERCY — silhouette 3D dalle misure */
(() => {
const NM = window.NM;
let loading = null;
function loadThree(){
  if (window.THREE) return Promise.resolve(window.THREE);
  if (loading) return loading;
  loading = new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
    s.onload = () => res(window.THREE); s.onerror = rej; document.head.append(s);
  });
  return loading;
}

/* semiasse orizzontale da circonferenza e rapporto profondità/larghezza (Ramanujan) */
function axes(C, k){
  const h = ((1-k)/(1+k))**2, corr = 1 + 3*h/(10 + Math.sqrt(4 - 3*h));
  const a = C / (Math.PI * (1+k) * corr);
  return [a, a*k];
}
function cr(p0,p1,p2,p3,t){ const t2=t*t,t3=t2*t; return 0.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3); }
function smoothRings(R, sub){
  const out = [];
  for (let i=0;i<R.length-1;i++){
    const a=R[Math.max(0,i-1)],b=R[i],c=R[i+1],d=R[Math.min(R.length-1,i+2)];
    for (let s=0;s<sub;s++){ const t=s/sub,o={}; for (const k of ["x","y","z","a","b"]) o[k]=cr(a[k],b[k],c[k],d[k],t); out.push(o); }
  }
  out.push(R[R.length-1]); return out;
}
function tube(T, rings, seg){
  const R = smoothRings(rings, 5), pos = [], idx = [];
  R.forEach(r => { for (let j=0;j<seg;j++){ const th=j/seg*Math.PI*2; pos.push(r.x+Math.cos(th)*r.a, r.y, r.z+Math.sin(th)*r.b); } });
  for (let i=0;i<R.length-1;i++) for (let j=0;j<seg;j++){ const a=i*seg+j,b=i*seg+(j+1)%seg,c=(i+1)*seg+j,d=(i+1)*seg+(j+1)%seg; idx.push(a,c,b,b,c,d); }
  [0, R.length-1].forEach((ri, e) => { const r=R[ri]; const ci=pos.length/3; pos.push(r.x,r.y,r.z); for (let j=0;j<seg;j++){ const a=ri*seg+j,b=ri*seg+(j+1)%seg; if (e) idx.push(ci,a,b); else idx.push(ci,b,a); } });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function buildBody(T, m, sex, H, mat){
  const M = sex === "m", grp = new T.Group(), y = f => f*H;
  const ring = (C,k,yy,x=0,z=0) => { const [a,b] = axes(C,k); return {x,y:yy,z,a,b}; };
  const hipC = m.fianchi, [hipA] = axes(hipC,.72);
  const [bustA] = axes(m.seno, M?.68:.75);
  const shA = M ? bustA*1.32 : bustA*1.16;
  const neckC = M ? 38 : 32;
  const torso = [
    ring(hipC*.4,.8,y(.5)),
    ring(hipC*.8,.75,y(.51)),
    ring(hipC,.72,y(.525)),
    ring(m.addome,.8,y(.595),0,M?0:.6),
    ring(m.vita,.74,y(.63)),
    ring((m.vita+m.seno)/2*(M?1:.97),.72,y(.685)),
    ring(m.seno,M?.68:.8,y(.72),0,M?0:1.4),
    ring(m.seno*(M?1.03:.95),.62,y(.765)),
    {x:0,y:y(.80),z:0,a:shA,b:shA*.42},
    {x:0,y:y(.822),z:0,a:shA*.55,b:shA*.32},
    ring(neckC,.92,y(.84)),
    ring(neckC*.95,.92,y(.875))
  ];
  grp.add(new T.Mesh(tube(T, torso, 40), mat));
  /* gambe */
  const [thA] = axes(m.coscia,.92), [calfA] = axes(m.polpaccio,.95);
  [-1,1].forEach(s => {
    const x0 = Math.max(thA + .4, hipA*.5), xk = hipA*.38, xa = hipA*.33;
    const leg = [
      {x:s*hipA*.4,y:y(.58),z:0,a:hipA*.45,b:hipA*.4},
      {x:s*hipA*.45,y:y(.535),z:-hipA*.02,a:hipA*.55,b:hipA*.76},
      {x:s*hipA*.45,y:y(.495),z:-hipA*.05,a:hipA*.55,b:hipA*.7},
      ring(m.coscia*1.04,.95,y(.445),s*x0,-hipA*.05),
      ring(m.coscia*.86,.92,y(.385),s*(x0*.7+xk*.3)),
      ring(m.coscia*.62,.95,y(.30),s*xk),
      ring(m.polpaccio*.82,1,y(.265),s*xk*.97,-.4),
      ring(m.polpaccio,.95,y(.205),s*xk*.95,-.8),
      ring(m.polpaccio*.7,.95,y(.12),s*xa),
      ring(m.polpaccio*.55,1,y(.06),s*xa),
      ring(m.polpaccio*.6,1,y(.035),s*xa,.6)
    ];
    grp.add(new T.Mesh(tube(T, leg, 28), mat));
    const foot = new T.Mesh(new T.SphereGeometry(1,20,14), mat);
    foot.scale.set(H*.026, H*.018, H*.07); foot.position.set(s*xa, H*.018, H*.035); grp.add(foot);
  });
  /* braccia */
  const [armA] = axes(m.braccio,.9);
  [-1,1].forEach(s => {
    const xs = shA*.9, xh = Math.max(hipA + armA*.8 + 1.5, shA*.85);
    const arm = [
      ring(m.braccio*1.12,.9,y(.79),s*xs),
      ring(m.braccio,.9,y(.73),s*(xs+ (xh-xs)*.2)),
      ring(m.braccio*.82,.9,y(.63),s*(xs+(xh-xs)*.55),-.5),
      ring(m.braccio*.86,.85,y(.57),s*(xs+(xh-xs)*.75)),
      ring(m.braccio*.56,.7,y(.47),s*xh),
      ring(m.braccio*.6,.5,y(.43),s*xh)
    ];
    grp.add(new T.Mesh(tube(T, arm, 24), mat));
    const cap = new T.Mesh(new T.SphereGeometry(1,20,14), mat);
    cap.scale.set(armA*1.15, armA*1.05, armA*1.05); cap.position.set(s*xs, y(.785), 0); grp.add(cap);
    const hand = new T.Mesh(new T.SphereGeometry(1,16,12), mat);
    hand.scale.set(H*.017, H*.042, H*.024); hand.position.set(s*xh, y(.395), 0); grp.add(hand);
  });
  const head = new T.Mesh(new T.SphereGeometry(1,32,24), mat);
  head.scale.set(H*.052, H*.066, H*.06); head.position.set(0, y(.925), 0); grp.add(head);
  return grp;
}

/* opts: {current, ghosts:[{m,label}], sex, height, colorA, colorB, ghostColor} */
NM.mountBody = function(el, opts){
  let alive = true, raf = 0, renderer, api = {dispose(){ alive=false; cancelAnimationFrame(raf); renderer && renderer.dispose(); }};
  el.innerHTML = '<div class="b3d-load">Carico la silhouette 3D…</div>';
  loadThree().then(T => {
    if (!alive) return;
    const H = +opts.height || (opts.sex === "m" ? 178 : 165);
    const w = el.clientWidth || 320, h = el.clientHeight || 420;
    try{ renderer = new T.WebGLRenderer({antialias:true, alpha:true}); }
    catch(e){ el.innerHTML = '<div class="b3d-load">Il 3D non è supportato su questo browser.</div>'; return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h);
    el.innerHTML = ""; el.append(renderer.domElement);
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, w/h, 1, 2000);
    cam.position.set(0, H*.55, H*2.35); cam.lookAt(0, H*.5, 0);
    scene.add(new T.HemisphereLight(0xffffff, 0x222233, .75));
    const key = new T.DirectionalLight(0xffffff, .9); key.position.set(H, H*1.5, H*1.5); scene.add(key);
    const rimA = new T.DirectionalLight(new T.Color(opts.colorA), 1.1); rimA.position.set(-H*1.5, H, -H); scene.add(rimA);
    const rimB = new T.DirectionalLight(new T.Color(opts.colorB), .9); rimB.position.set(H*1.5, H*.5, -H); scene.add(rimB);
    const root = new T.Group(); scene.add(root);
    const solid = new T.MeshStandardMaterial({color:new T.Color(opts.colorA).lerp(new T.Color(opts.colorB), .35), roughness:.38, metalness:.15});
    root.add(buildBody(T, opts.current, opts.sex, H, solid));
    (opts.ghosts || []).forEach((g, i) => {
      const gm = new T.MeshBasicMaterial({color:new T.Color(g.color || opts.ghostColor || "#ffffff"), transparent:true, opacity:.24, depthWrite:false});
      const b1 = buildBody(T, g.m, opts.sex, H, gm); b1.renderOrder = 2 + i; root.add(b1);
    });
    /* ombra */
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
    const gr = x.createRadialGradient(64,64,4,64,64,64); gr.addColorStop(0,"rgba(0,0,0,.45)"); gr.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle = gr; x.fillRect(0,0,128,128);
    const sh = new T.Mesh(new T.PlaneGeometry(H*.7, H*.7), new T.MeshBasicMaterial({map:new T.CanvasTexture(c), transparent:true, depthWrite:false}));
    sh.rotation.x = -Math.PI/2; sh.position.y = .2; scene.add(sh);
    let rot = opts.rot || 0, vel = 0, drag = null, auto = true;
    const cv = renderer.domElement; cv.style.touchAction = "pan-y";
    cv.addEventListener("pointerdown", e => { drag = e.clientX; auto = false; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", e => { if (drag == null) return; const dx = e.clientX - drag; drag = e.clientX; rot += dx*.012; vel = dx*.012; });
    cv.addEventListener("pointerup", () => { drag = null; });
    api.view = a => { auto = false; vel = 0; rot = a; };
    api.spin = () => { auto = true; };
    const ro = new ResizeObserver(() => { const W = el.clientWidth, Hh = el.clientHeight; if (!W || !Hh) return; renderer.setSize(W, Hh); cam.aspect = W/Hh; cam.updateProjectionMatrix(); });
    ro.observe(el);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const loop = () => {
      if (!alive || !el.isConnected){ ro.disconnect(); renderer.dispose(); return; }
      if (drag == null){ if (auto && !reduce) rot += .006; else { rot += vel; vel *= .92; } }
      root.rotation.y = rot; renderer.render(scene, cam); raf = requestAnimationFrame(loop);
    };
    loop();
  }).catch(() => { el.innerHTML = '<div class="b3d-load">Non riesco a caricare il 3D: controlla la connessione.</div>'; });
  return api;
};
})();

/* NO MERCY — celebrazioni */
(() => {
const NM = window.NM;
const ICONS = {
trophy:'<path d="M18 10h28v10a14 14 0 0 1-28 0z"/><path d="M18 14H10a8 8 0 0 0 10 10M46 14h8a8 8 0 0 1-10 10M32 34v10M22 52h20l-3-8H25z"/>',
flame:'<path d="M32 6c4 10 14 14 14 28a14 14 0 0 1-28 0c0-8 5-12 7-18 3 5 5 7 7 7 0-6-2-11 0-17z"/>',
bolt:'<path d="M36 4 14 36h14l-4 24 22-34H32z"/>',
star:'<path d="m32 6 7.6 16.2 17.4 2-13 12 3.6 17.6L32 45l-15.6 8.8L20 36.2l-13-12 17.4-2z"/>',
dumbbell:'<path d="M10 24v16M18 18v28M46 18v28M54 24v16M18 32h28"/>',
crown:'<path d="M8 46 12 18l12 12 8-18 8 18 12-12 4 28z"/><path d="M10 52h44"/>'};
NM.ICON = (k, cls="") => `<svg class="${cls}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${ICONS[k]||ICONS.star}</svg>`;

function sound(){
  try{
    const ac = new (window.AudioContext || window.webkitAudioContext)(), now = ac.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = i > 2 ? "triangle" : "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0, now + i*.09); g.gain.linearRampToValueAtTime(.14, now + i*.09 + .02); g.gain.exponentialRampToValueAtTime(.001, now + i*.09 + .9);
      o.connect(g).connect(ac.destination); o.start(now + i*.09); o.stop(now + i*.09 + 1);
    });
    setTimeout(() => ac.close(), 2000);
  }catch(e){}
}

const queue = []; let busy = false;
/* o: {icon, kicker, title, sub, stats:[[label,value]], big} */
NM.celebrate = function(o){ queue.push(o); if (!busy) next(); };
function next(){
  const o = queue.shift(); if (!o){ busy = false; return; }
  busy = true;
  const cs = getComputedStyle(document.documentElement);
  const A = cs.getPropertyValue("--a").trim() || "#ff3d7f", B = cs.getPropertyValue("--b").trim() || "#ff9a3d";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = document.createElement("div"); el.className = "cele"; el.setAttribute("role","dialog"); el.setAttribute("aria-label", o.title);
  el.innerHTML = `<canvas></canvas><div class="cele-in">
    <div class="shock"></div><div class="shock s2"></div>
    <div class="coin"><div class="coin-f">${NM.ICON(o.icon||"trophy")}</div><div class="coin-b">${NM.ICON(o.icon||"trophy")}</div></div>
    <div class="cele-k">${o.kicker||""}</div>
    <h2 class="cele-t">${[...(o.title||"")].map((c,i)=>`<span style="animation-delay:${.35+i*.035}s">${c===" "?"&nbsp;":c.replace(/[<>&]/g,"")}</span>`).join("")}</h2>
    ${o.sub?`<p class="cele-s">${o.sub}</p>`:""}
    ${o.stats?`<div class="cele-st">${o.stats.map(([l,v])=>`<div><b data-n="${typeof v==="number"?v:""}">${typeof v==="number"?0:v}</b><span>${l}</span></div>`).join("")}</div>`:""}
    <button class="pri cele-go">Continua</button></div>`;
  document.body.append(el);
  if (navigator.vibrate) try{ navigator.vibrate([30,40,30,40,120]); }catch(e){}
  sound();
  /* numeri che salgono */
  el.querySelectorAll("b[data-n]").forEach(b => { const n = +b.dataset.n; if (!b.dataset.n) return; const t0 = performance.now();
    const step = t => { const k = Math.min(1,(t-t0)/1100), e = 1-(1-k)**3; b.textContent = (Number.isInteger(n)?Math.round(n*e):(n*e).toFixed(1)).toLocaleString("it-IT"); if (k<1) requestAnimationFrame(step); };
    setTimeout(()=>requestAnimationFrame(step), 500); });
  /* particelle e fuochi */
  const cv = el.querySelector("canvas"), x = cv.getContext("2d"), dpr = Math.min(devicePixelRatio, 2);
  const W = cv.width = innerWidth*dpr, H = cv.height = innerHeight*dpr;
  const cols = [A, B, "#ffffff", "#ffd86b"], P = [];
  const burst = (cx, cy, n, sp) => { for (let i=0;i<n;i++){ const a = Math.random()*Math.PI*2, v = (Math.random()*.8+.2)*sp*dpr;
    P.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,dec:.008+Math.random()*.012,s:(Math.random()*3+1.5)*dpr,c:cols[i%4],tw:Math.random()<.3,rect:Math.random()<.4,r:Math.random()*6}); } };
  let alive = true, t = 0;
  if (!reduce){
    burst(W/2, H*.38, 180, 11);
    [700, 1150, 1600, 2100].forEach((d,i) => setTimeout(() => alive && burst(W*(.2+Math.random()*.6), H*(.15+Math.random()*.3), 90, 7), d));
  }
  const loop = () => {
    if (!alive) return; t++;
    x.globalCompositeOperation = "source-over"; x.clearRect(0,0,W,H); x.globalCompositeOperation = "lighter";
    for (let i=P.length-1;i>=0;i--){ const p = P[i];
      p.vx *= .985; p.vy = p.vy*.985 + .12*dpr; p.x += p.vx; p.y += p.vy; p.life -= p.dec; p.r += .2;
      if (p.life <= 0){ P.splice(i,1); continue; }
      x.globalAlpha = p.tw ? p.life*(.5+.5*Math.sin(t*.5+i)) : p.life; x.fillStyle = p.c;
      if (p.rect){ x.save(); x.translate(p.x,p.y); x.rotate(p.r); x.fillRect(-p.s,-p.s*.5,p.s*2,p.s); x.restore(); }
      else { x.beginPath(); x.arc(p.x,p.y,p.s,0,7); x.fill(); }
    }
    requestAnimationFrame(loop);
  };
  loop();
  const close = () => { alive = false; el.classList.add("out"); setTimeout(() => { el.remove(); next(); }, 300); };
  el.querySelector(".cele-go").onclick = close;
  el.addEventListener("click", e => { if (e.target === el || e.target === cv) close(); });
  setTimeout(() => el.querySelector(".cele-go").focus(), 400);
}

NM.toast = function(t){ const e = document.createElement("div"); e.className = "toast"; e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 2300); };
})();

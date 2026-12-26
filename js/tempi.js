/* NO MERCY — tempi dell'allenamento: calcoli, avviso di fine riposo, schermo acceso.
   Gli orari stanno sulle serie (s.a inizio, s.b fine), sull'esercizio intero (e.a, e.b) e sul cardio. */
(() => {
const NM = window.NM, X = NM.tempi = {};
const sec = ms => Math.max(0, Math.round(ms/1000));
const pad = n => String(n).padStart(2, "0");
X.clock = s => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s/3600); return (h ? h + ":" + pad(Math.floor(s/60)%60) : Math.floor(s/60)) + ":" + pad(s%60); };
X.nice = s => { s = Math.round(s); if (s < 60) return s + " s"; const m = Math.floor(s/60), r = s%60; return m >= 60 ? Math.floor(m/60) + " h " + (m%60) + " min" : m + " min" + (r && m < 10 ? " " + r + " s" : ""); };

/* ogni esercizio ha un codice suo, così i tempi restano giusti anche se cambi l'ordine */
X.uid = () => Math.random().toString(36).slice(2, 8);
X.norm = w => { w.ex.forEach(e => { if (!e.u) e.u = X.uid(); }); w.mode = w.mode || "serie"; return w; };
X.modeOf = (w, e) => e.m || w.mode || "serie";
X.touched = e => !!(e.a || e.sets.some(s => s.a || s.ok));
X.done = (w, e) => X.modeOf(w, e) === "eserc" ? !!e.b || (!e.a && e.sets.every(s => s.ok)) : e.sets.every(s => s.ok);

/* cosa sta succedendo adesso */
X.now = w => {
  if (w.cardio && w.cardio.a && !w.cardio.b) return {st:"work", cardio:1, a:w.cardio.a};
  for (const e of w.ex){
    if (e.a && !e.b) return {st:"work", e, i:-1, a:e.a};
    const i = e.sets.findIndex(s => s.a && !s.b); if (i >= 0) return {st:"work", e, i, a:e.sets[i].a};
  }
  const open = w.ex.filter(e => !X.done(w, e)), e = open.find(x => x.u === w.cur) || open[0];
  const last = X.items(w).reduce((m, x) => !m || x.b > m.b ? x : m, null);
  const nx = e ? {e, i: X.modeOf(w, e) === "eserc" ? -1 : e.sets.findIndex(s => !s.ok)} : {};
  if (!e) return {st:"end", last};
  return last ? {st:"rest", ...nx, last, a:last.b} : {st:"ready", ...nx, a:w.start};
};
/* tutto quello che è finito, in ordine di tempo */
X.items = w => {
  const o = [];
  w.ex.forEach(e => { if (e.b) o.push({e, i:-1, a:e.a, b:e.b}); e.sets.forEach((s, i) => { if (s.b) o.push({e, i, a:s.a || 0, b:s.b}); }); });
  if (w.cardio && w.cardio.b) o.push({cardio:1, a:w.cardio.a, b:w.cardio.b});
  return o.sort((x, y) => (x.a || x.b) - (y.a || y.b));
};
/* riepilogo in secondi */
X.sum = w => {
  const it = X.items(w); if (!it.some(x => x.a)) return null;
  const r = {tot:sec(w.end - w.start), work:0, rest:0, chg:0, card:0, prep:0, n:0, mode:w.mode || "serie", per:[]}, by = new Map();
  let end = 0, prev = null;
  it.forEach(x => {
    const gap = x.a && end ? sec(x.a - end) : 0;
    if (x.a && !end) r.prep = sec(x.a - w.start);
    const d = x.a ? sec(x.b - x.a) : 0;
    if (x.cardio){ r.card += d; r.chg += gap; }
    else {
      let p = by.get(x.e); if (!p){ p = {id:x.e.id, n:x.e.n, work:0, rest:0, sets:0, m:x.i < 0 ? "eserc" : "serie", a:x.a || x.b, b:x.b}; by.set(x.e, p); r.per.push(p); }
      p.work += d; p.b = Math.max(p.b, x.b); p.sets += x.i < 0 ? x.e.sets.filter(s => s.ok).length : 1; r.work += d;
      if (gap){ if (prev === x.e){ p.rest += gap; r.rest += gap; r.n++; } else { r.chg += gap; p.before = gap; } }
    }
    prev = x.e || null; end = Math.max(end, x.b);
  });
  r.per.forEach(p => { p.span = sec(p.b - p.a); delete p.a; delete p.b; });
  r.tail = Math.max(0, r.tot - r.prep - r.work - r.rest - r.chg - r.card);
  return r;
};

/* ---------- riposo consigliato e durata stimata ---------- */
X.restFor = e => {
  const my = (NM.S.p.restT || {})[e.id]; if (my) return my;
  const d = NM.EX[e.id]; return d && d.big ? 120 : e.k === "time" ? 45 : 75;
};
const mean = a => a.reduce((x, y) => x + y, 0)/a.length;
/* ex: [{id, k, tgt, n serie}] · past: riepiloghi degli allenamenti passati, dal più vecchio */
X.estimate = (ex, past) => {
  const P = past.slice(-8), all = P.flatMap(t => t.per); let known = 0;
  let s = P.length ? mean(P.map(t => t.prep)) : 300;
  const chg = P.filter(t => t.per.length > 1).map(t => t.chg/(t.per.length - 1 + (t.card ? 1 : 0)));
  ex.forEach((e, i) => {
    const h = all.filter(p => p.id === e.id && p.sets && p.span).slice(-4);
    if (h.length){ known++; s += mean(h.map(p => { const r = p.m === "serie" && p.sets > 1 ? p.rest/(p.sets - 1) : 0; return (p.span + r)/p.sets*e.n - r; })); }
    else { const m = String(e.tgt).match(/\d+/g) || [10], top = +m[m.length - 1]; s += e.n*(e.k === "time" ? top : top*3.5) + (e.n - 1)*X.restFor(e); }
    if (i) s += chg.length ? mean(chg) : X.restFor(e) + 30;
  });
  return {min:Math.max(1, Math.round(s/60)), known, n:P.length};
};

/* ---------- avviso ---------- */
let ac = null, osc = [];
X.unlock = () => {
  try{ if (navigator.audioSession) navigator.audioSession.type = "ambient"; }catch(e){}
  try{ ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== "running") ac.resume(); }catch(e){}
  wake();
};
X.quiet = () => { osc.forEach(o => { try{ o.stop(); }catch(e){} }); osc = []; };
/* il suono si prenota nel motore audio: arriva puntuale anche se la pagina rallenta */
X.beepAt = inSec => {
  X.quiet(); if (!ac || inSec < 0) return;
  try{ [0, .28, .56].forEach((d, i) => {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + inSec + d, L = i === 2 ? .5 : .16;
    o.type = "triangle"; o.frequency.value = i === 2 ? 1175 : 880;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + L);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + L + .05); osc.push(o);
  }); }catch(e){}
};
X.buzz = p => { if (navigator.vibrate) try{ navigator.vibrate(p); }catch(e){} };

/* ---------- schermo acceso ---------- */
let lock = null, want = false, asking = false;
async function wake(){
  if (!want || lock || asking || document.hidden || !navigator.wakeLock) return;
  asking = true;
  try{ const l = await navigator.wakeLock.request("screen"); if (!want) l.release(); else { lock = l; l.addEventListener("release", () => { if (lock === l) lock = null; }); } }catch(e){}
  asking = false;
}
X.awake = on => { want = on; if (on) wake(); else if (lock){ const l = lock; lock = null; l.release().catch(() => {}); } };
document.addEventListener("visibilitychange", wake);
})();

/* NO MERCY — salvataggio e sincronizzazione */
(() => {
const NM = window.NM;
const S = NM.S = {p:{},m:{},d:{},s:{},t:{},sn:{},ph:{}};
const PRE = [["m_","m"],["d_","d"],["s_","s"],["t_","t"],["sn_","sn"],["ph_","ph"]];
let docs = {}, outbox = new Set(), db = null, base = null, flushing = false, retryT = null;
NM.me = null; NM.C = {}; NM.status = "local"; NM.db = null; NM.assets = null; NM.loaded = false;

function route(id, data){
  const alive = data && !data._del;
  if (id === "profile"){ S.p = alive ? data : {}; return; }
  for (const [p,k] of PRE) if (id.startsWith(p)){ const key = id.slice(p.length); if (alive) S[k][key] = data; else delete S[k][key]; return; }
}
function persist(){ try{ localStorage.setItem("nm2", JSON.stringify({docs, outbox:[...outbox]})); }catch(e){} }
function setStatus(s){ if (NM.status !== s){ NM.status = s; NM.onStatus && NM.onStatus(s); } }

/* carica dal telefono (anche i dati della versione precedente) */
(function loadLocal(){
  try{
    const raw = localStorage.getItem("nm2");
    if (raw){ const o = JSON.parse(raw); docs = o.docs || {}; outbox = new Set(o.outbox || []); }
    else {
      const old = localStorage.getItem("versoAgosto");
      if (old){
        const o = JSON.parse(old);
        if (o.p && Object.keys(o.p).length) docs.profile = o.p;
        for (const [k,v] of Object.entries(o.m||{})) docs["m_"+k] = v;
        for (const [k,v] of Object.entries(o.d||{})) docs["d_"+k] = v;
        for (const [k,v] of Object.entries(o.s||{})) docs["s_"+k] = v;
        Object.keys(docs).forEach(id => outbox.add(id));
      }
    }
  }catch(e){}
  for (const [id,d] of Object.entries(docs)) route(id, d);
})();

NM.save = function(id, data){
  const d = data ? {...data, _t: Date.now()} : {_del:1, _t: Date.now()};
  docs[id] = d; route(id, d); outbox.add(id); persist();
  flush(); NM.pushShared();
};
NM.saveProfile = patch => NM.save("profile", {...S.p, ...patch});

async function flush(){
  if (!db || flushing) return;
  flushing = true;
  if (outbox.size) setStatus("sync");
  try{
    for (const id of [...outbox]){
      const d = docs[id];
      await db.doc(base + "/" + id).set(d);
      if (docs[id] === d) outbox.delete(id);
      persist();
    }
    setStatus("ok");
  }catch(e){
    setStatus("err");
    clearTimeout(retryT); retryT = setTimeout(flush, 8000);
  }
  flushing = false;
  if (outbox.size && NM.status === "ok") flush();
}
addEventListener("online", () => flush());
document.addEventListener("visibilitychange", () => { if (!document.hidden){ flush(); NM.pushShared(); } });

/* riepilogo condiviso con il partner */
let shT = null, shDirty = false;
NM.pushShared = function(){
  shDirty = true; clearTimeout(shT);
  shT = setTimeout(async () => {
    if (!db || !NM.me || !S.p.name || !NM.summary) return;
    try{ await db.doc("coppia/" + NM.me).set(NM.summary()); shDirty = false; }
    catch(e){ shT = setTimeout(NM.pushShared, 10000); }
  }, 1200);
};

NM.connect = async function(){
  const c = window.claude;
  const done = () => { NM.loaded = true; NM.onChange && NM.onChange("load"); };
  if (!c || !c.use){ done(); return; }
  const t = setTimeout(done, 9000);
  try{
    const [d, u, a] = await Promise.all([c.use("db"), c.use("user"), c.use("assets").catch(()=>null)]);
    NM.assets = a || null;
    if (!d || !u){ clearTimeout(t); done(); return; }
    const id = await u.id();
    if (!id){ clearTimeout(t); done(); return; }
    db = NM.db = d; NM.me = id; base = "data/users/" + id; setStatus(outbox.size ? "sync" : "ok");
    let first = true;
    db.collection(base).onSnapshot(snap => {
      const fromCache = snap.metadata && snap.metadata.fromCache;
      const seen = new Set(); let changed = false;
      snap.docs.forEach(x => {
        seen.add(x.id);
        const r = x.data(), l = docs[x.id];
        if (outbox.has(x.id)) return;
        if (!l || (r._t || 0) >= (l._t || 0)){
          if (JSON.stringify(r) !== JSON.stringify(l)){ docs[x.id] = r; route(x.id, r); changed = true; }
        }
      });
      if (!fromCache && first){
        first = false;
        /* dati che esistono solo su questo telefono: li carico online */
        for (const id of Object.keys(docs)) if (!seen.has(id)) outbox.add(id);
        flush();
      }
      persist();
      if (!fromCache){ clearTimeout(t); if (!NM.loaded){ NM.loaded = true; changed = true; } }
      if (changed) NM.onChange && NM.onChange("remote");
    }, () => { setStatus("err"); clearTimeout(t); done(); });
    db.collection("coppia").onSnapshot(sn => {
      const n = {}; sn.docs.forEach(x => n[x.id] = x.data()); NM.C = n;
      NM.onChange && NM.onChange("partner");
    }, () => {});
    flush(); NM.pushShared();
  }catch(e){ setStatus("err"); clearTimeout(t); done(); }
};
})();

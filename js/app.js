/* NO MERCY — app */
(() => {
const NM = window.NM, S = NM.S, D = NM;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad = n => String(n).padStart(2, "0");
const ds = d => d.getFullYear() + "-" + pad(d.getMonth()+1) + "-" + pad(d.getDate());
const pd = s => { const [a,b,c] = String(s).split("-").map(Number); return new Date(a, b-1, c||1); };
const addD = (s, n) => { const d = pd(s); d.setDate(d.getDate()+n); return ds(d); };
let TODAY = ds(new Date());
const fmt = (s, o={day:"numeric",month:"short"}) => pd(s).toLocaleDateString("it-IT", o);
const num = v => { const n = +String(v ?? "").replace(",", "."); return isFinite(n) ? n : 0; };
const r1 = n => Math.round(n*10)/10;
const kfmt = n => n >= 10000 ? r1(n/1000).toLocaleString("it-IT") + " t" : Math.round(n).toLocaleString("it-IT") + " kg";
const toast = t => NM.toast(t);
const dayIdx = () => Math.floor((pd(TODAY) - new Date(2026,0,1)) / 864e5);
const SVGI = (p, w=2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const I = {
oggi:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
allena:'<path d="M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12"/>',
cibo:'<path d="M3 12h18a9 9 0 0 1-18 0zM8 8c0-2 2-2 2-4M13 8c0-2 2-2 2-4"/>',
progressi:'<path d="M3 20h18M6 16l4-5 4 3 6-8"/>',
coppia:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c0-3 3-5 6-5s6 2 6 5M12 16c1-1 2.5-1 4-1 3 0 6 2 6 5"/>',
check:'<path d="m5 12 5 5 9-11"/>',drop:'<path d="M12 3c4 5 7 8 7 12a7 7 0 0 1-14 0c0-4 3-7 7-12z"/>',
heart:'<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/>',plus:'<path d="M12 5v14M5 12h14"/>',
x:'<path d="M6 6l12 12M18 6 6 18"/>',up:'<path d="m6 15 6-6 6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'};

/* ---------- profilo, genere, tema ---------- */
const isM = () => S.p.sex === "m";
const G = s => { const m = isM(); return s.replace(/\{a\}/g, m?"o":"a").replace(/\{e\}/g, m?"i":"e").replace(/\{la\}/g, m?"il":"la").replace(/\{amica\}/g, m?"il tuo migliore amico":"la tua migliore amica"); };
const flds = (sex = S.p.sex) => D.FIELDS.map(f => f[0]==="seno" && sex==="m" ? ["seno","Torace","cm"] : f);
const facts = () => D.FACTS.filter(f => (isM() || !f.startsWith("M:")) && (S.p.sex === "f" || !f.startsWith("F:"))).map(f => f.replace(/^[FM]:/, ""));
const focus = () => S.p.focus || (isM() ? "alto" : "basso");
const gaining = () => S.p.goalType === "aumentare";
const goalDate = () => S.p.goalDate || "2027-08-01";
const share = k => (S.p.share || {})[k] !== false;
const OLDPAL = {lampone:"aurora",tigre:"lava",oceano:"elettrico",lavanda:"viola",veleno:"veleno",oronero:"oro",sangue:"lava"};
function applyTheme(){
  const pk = D.PALS[S.p.pal] ? S.p.pal : (OLDPAL[S.p.pal] || "aurora"), p = D.PALS[pk], r = document.documentElement;
  r.style.setProperty("--a", p.a); r.style.setProperty("--b", p.b); r.style.setProperty("--on", p.on || "#fff");
  let mode = S.p.mode || "dark";
  if (mode === "auto") mode = r.dataset.theme || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  r.className = mode;
  document.querySelector('meta[name=theme-color]').content = mode === "dark" ? "#0b0b10" : "#f4f3f8";
}

/* ---------- date e programma ---------- */
const mDates = () => Object.keys(S.m).sort();
const startDate = () => S.p.start || mDates()[0] || TODAY;
const weeksIn = () => Math.max(0, Math.floor((pd(TODAY) - pd(startDate())) / 6048e5));
const autoLevel = () => weeksIn() < 8 ? 1 : weeksIn() < 16 ? 2 : 3;
const level = () => S.p.level || autoLevel();
const program = () => D.PROG[focus()][level()];
const deload = () => weeksIn() > 0 && weeksIn() % 8 === 7;
function phaseOf(date){
  if (!S.p.cycle || isM()) return null;
  const len = +S.p.cycleLen || 28, per = +S.p.periodLen || 5;
  let d = Math.floor((pd(date) - pd(S.p.cycle)) / 864e5); if (d < 0) return null;
  d = d % len + 1; const ov = len - 14;
  return d <= per ? "mes" : d < ov-1 ? "fol" : d <= ov+1 ? "ovu" : "lut";
}
function suggested(ym){
  const [y,m] = ym.split("-").map(Number), days = new Date(y,m,0).getDate(), sh = S.s[ym] || {}, per = program().days, out = new Set();
  const score = d => { let s = {L:3,M:2,P:2,I:0,"":1}[sh[d]||""]; const ph = phaseOf(ym+"-"+pad(d)); if (ph==="mes") s -= .5; if (ph==="fol"||ph==="ovu") s += .3; return s; };
  let d = 1;
  while (d <= days){
    const wk = []; let x = d; do { wk.push(x); x++; } while (x <= days && new Date(y,m-1,x).getDay() !== 1);
    const quota = Math.max(1, Math.round(per*wk.length/7)), rk = wk.filter(v => score(v) > 0).sort((a,b) => score(b)-score(a) || a-b), pick = [];
    for (const v of rk){ if (pick.length >= quota) break; if (!pick.some(p => Math.abs(p-v) < 2)) pick.push(v); }
    for (const v of rk){ if (pick.length >= quota) break; if (!pick.includes(v)) pick.push(v); }
    pick.forEach(v => out.add(v)); d = x;
  }
  return out;
}
const isGymDay = date => suggested(date.slice(0,7)).has(+date.slice(8));

/* ---------- allenamenti ---------- */
const range = t => { const m = String(t).match(/(\d+)(?:\s*-\s*(\d+))?/); if (!m) return [8,12]; return [+m[1], +(m[2]||m[1])]; };
const isTime = t => /s$/.test(String(t).trim());
const e1rm = (kg, r) => kg * (1 + r/30);
function sessions(){
  return Object.entries(S.d).filter(([k,v]) => v.workout && v.workout.finished).map(([k,v]) => {
    const w = v.workout;
    if (w.v !== 2) return {date:k, name:"Allenamento", vol:0, ex:[], dur:0, cardio:+w.cardio||0, old:1};
    return {date:k, name:w.name, vol:w.vol||0, ex:w.ex||[], dur:w.end&&w.start?Math.round((w.end-w.start)/60000):0, cardio:+(w.cardio&&w.cardio.min)||0, prs:w.prs||[], tm:w.tm||null, tpl:w.tpl};
  }).sort((a,b) => a.date < b.date ? -1 : 1);
}
function lastEx(id, before = TODAY){
  const ss = sessions().filter(s => s.date < before || (s.date === before && false)).reverse();
  for (const s of ss){ const e = s.ex.find(x => x.id === id); if (e){ const done = e.sets.filter(x => x.ok); if (done.length) return {date:s.date, sets:done}; } }
  return null;
}
function bestOf(id, before){ let b = 0; sessions().forEach(s => { if (before && s.date >= before) return; const e = s.ex.find(x => x.id === id); if (e) e.sets.forEach(x => { if (x.ok && num(x.kg) > 0) b = Math.max(b, e1rm(num(x.kg), num(x.r))); }); }); return b; }
function exName(id){ return (D.EX[id] && D.EX[id].n) || (S.t.__c && S.t.__c[id]) || id.replace(/^c_/, "").replace(/_/g, " "); }
function sugg(e){
  const ex = D.EX[e.id] || {}, [lo, hi] = range(e.tgt), h = lastEx(e.id), soft = (phaseOf(TODAY) && D.PHASES[phaseOf(TODAY)].soft) || deload();
  const sl = S.d[addD(TODAY,-1)]?.sleep?.h || S.d[TODAY]?.sleep?.h;
  if (isTime(e.tgt) || ex.k === "time") return {txt: h ? `Ultima volta ${h.sets.map(s=>num(s.r)).join(" · ")} s: prova a tenere 5 secondi in più.` : "Tieni la posizione perfetta: meglio corto che fatto male."};
  if (!h) return {txt: "Prima volta: scegli un peso con cui chiudi le ripetizioni tenendone 2 di riserva."};
  const kg = Math.max(...h.sets.map(s => num(s.kg))), reps = h.sets.map(s => num(s.r));
  if (ex.k === "bw" || !kg) return {kg:0, txt: reps.every(r => r >= hi) ? `Hai chiuso tutto a ${hi}: oggi prova ${hi+2} ripetizioni o una versione più difficile.` : `Punta a ${hi} ripetizioni in ogni serie.`};
  const inc = ex.big ? 5 : 2.5;
  let k = kg, txt;
  if (reps.every(r => r >= hi)){ k = kg + inc; txt = `Hai chiuso tutte le serie a ${hi}: sali a <b>${k.toLocaleString("it-IT")} kg</b>.`; }
  else if (reps.some(r => r < lo)){ txt = `Resta a <b>${kg.toLocaleString("it-IT")} kg</b> e punta a chiudere tutte le serie.`; }
  else { txt = `Stesso peso, <b>${kg.toLocaleString("it-IT")} kg</b>: prova una ripetizione in più per serie.`; }
  if (soft){ k = Math.round(kg*.9/2.5)*2.5; txt = `${deload()?"Settimana di scarico":"Settimana dolce"}: <b>${k.toLocaleString("it-IT")} kg</b>, carico comodo e tecnica perfetta.`; }
  else if (sl && sl < 6){ k = kg; txt = `Hai dormito ${sl} ore: tieni <b>${kg.toLocaleString("it-IT")} kg</b>, oggi niente record.`; }
  return {kg:k, txt};
}
function templates(){
  const P = program(), b = P.w.map((w,i) => ({id:"p"+i, n:w.n, ex:w.ex, builtin:1}));
  const c = Object.entries(S.t).filter(([k]) => k !== "__c").map(([k,v]) => ({id:"t_"+k, n:v.n, ex:v.ex||[]}));
  return b.concat(c);
}
function nextTpl(){ const P = program(); const n = sessions().filter(s => s.date >= startDate()).length; return "p" + (n % P.w.length); }
const curW = () => { const w = S.d[TODAY]?.workout; return w && w.v === 2 && !w.finished ? w : null; };

/* ---------- giornata ---------- */
const day = d => S.d[d] || {};
const kcalOf = d => (day(d).meals || []).reduce((a,m) => a + num(m.kcal), 0);
const protOf = d => (day(d).meals || []).reduce((a,m) => a + num(m.prot), 0);
const waterOf = d => num(day(d).water);
const lastWeight = () => { const k = mDates().filter(x => S.m[x].peso); return k.length ? num(S.m[k[k.length-1]].peso) : 0; };
const waterTarget = () => +S.p.waterT || (lastWeight() ? Math.round(lastWeight()*35/250)*250 : 2000);
const sleepTarget = () => +S.p.sleepT || 7.5;
const kcalTarget = () => +S.p.kcal || 0;
function weightStats(){
  const k = mDates().filter(x => S.m[x].peso); if (!k.length) return null;
  const first = num(S.m[k[0]].peso), last = num(S.m[k[k.length-1]].peso), goal = +(S.p.goal || 15), sg = gaining() ? -1 : 1;
  return {first, last, lost: r1(sg*(first-last)), goal, target: r1(first - sg*goal)};
}
function measuresAt(date){ const o = {...D.DEF[isM()?"m":"f"]}; mDates().filter(k => k <= date).forEach(k => D.FIELDS.forEach(([f]) => { if (S.m[k][f]) o[f] = num(S.m[k][f]); })); return o; }
function activeDay(d){ const v = day(d); return !!(v.mood || (v.workout && v.workout.finished) || (v.meals||[]).length || v.water || v.sleep); }
function streak(){ let n = 0, d = TODAY; if (!activeDay(d)) d = addD(d, -1); while (activeDay(d)){ n++; d = addD(d,-1); } return n; }

/* ---------- XP, livelli, medaglie ---------- */
function xpParts(){
  const ss = sessions(), dd = Object.values(S.d);
  return [["Allenamenti", ss.length*50], ["Record", ss.reduce((a,s) => a + (s.prs||[]).length, 0)*20], ["Check-in", dd.filter(v => v.mood).length*10], ["Misure", mDates().length*30],
    ["Pasti", dd.filter(v => (v.meals||[]).length).length*5], ["Acqua", Object.keys(S.d).filter(d => waterOf(d) >= waterTarget()).length*5], ["Sonno", dd.filter(v => v.sleep).length*3],
    ["Ricette", (S.p.tried||[]).length*15], ["Foto", Object.keys(S.ph).length*10], ["Silhouette", Object.keys(S.sn).length*20]];
}
const xp = () => xpParts().reduce((a,[,v]) => a+v, 0);
function lvl(){ const x = xp(), per = 300, i = Math.floor(x/per); return {x, i, n: (D.LVL[Math.min(i, D.LVL.length-1)]) + (i >= D.LVL.length ? " " + (i-D.LVL.length+2) : ""), pct: (x%per)/per*100, next: per - x%per}; }
const totVol = () => sessions().reduce((a,s) => a + s.vol, 0);
const prCount = () => sessions().reduce((a,s) => a + (s.prs||[]).length, 0);
function weekPerfect(){ for (let w = 1; w <= 8; w++){ const mon = addD(TODAY, -((pd(TODAY).getDay()+6)%7) - 7*w), days = [...Array(7)].map((_,i) => addD(mon,i)); const plan = days.filter(isGymDay).length, done = days.filter(d => day(d).workout?.finished).length; if (plan && done >= plan) return true; } return false; }
const daysWhere = f => Object.keys(S.d).filter(d => f(d)).length;
const BADGES = [
["Primo passo","Primo check-in","star",() => Object.values(S.d).some(v => v.mood)],
["Si comincia","Primo allenamento","dumbbell",() => sessions().length >= 1],
["Ingranaggio","5 allenamenti","dumbbell",() => sessions().length >= 5],
["Abitudine","15 allenamenti","bolt",() => sessions().length >= 15],
["Inarrestabile","40 allenamenti","bolt",() => sessions().length >= 40],
["Centurione","100 allenamenti","crown",() => sessions().length >= 100],
["Settimana perfetta","Tutti gli allenamenti previsti","crown",weekPerfect],
["In fiamme","7 giorni di fila","flame",() => streak() >= 7],
["Fuoco sacro","30 giorni di fila","flame",() => streak() >= 30],
["Primo record","Un record personale","trophy",() => prCount() >= 1],
["Collezionista","10 record personali","trophy",() => prCount() >= 10],
["Tonnellata","10.000 kg sollevati","dumbbell",() => totVol() >= 10000],
["Titano","100.000 kg sollevati","crown",() => totVol() >= 100000],
["Fiato nuovo","20 min di cardio","bolt",() => sessions().some(s => s.cardio >= 20)],
["Primo chilo","1 kg verso l'obiettivo","star",() => (weightStats()?.lost||0) >= 1],
["Cinque!","5 kg verso l'obiettivo","star",() => (weightStats()?.lost||0) >= 5],
["Dieci!","10 kg verso l'obiettivo","star",() => (weightStats()?.lost||0) >= 10],
["Traguardo","Obiettivo raggiunto","crown",() => { const w = weightStats(); return !!w && w.lost >= w.goal; }],
["Vita più stretta","−3 cm di vita","star",() => { const k = mDates().filter(x => S.m[x].vita); return k.length > 1 && num(S.m[k[0]].vita) - num(S.m[k[k.length-1]].vita) >= 3; }],
["Idratat{a}","7 giorni di acqua completa","star",() => daysWhere(d => waterOf(d) >= waterTarget()) >= 7],
["Sonno d'oro","7 notti da 7 ore","star",() => daysWhere(d => num(day(d).sleep?.h) >= 7) >= 7],
["Contabile","7 giorni di pasti segnati","star",() => daysWhere(d => (day(d).meals||[]).length) >= 7],
["Chef","3 ricette provate","star",() => (S.p.tried||[]).length >= 3],
["Specchio","Prima silhouette salvata","star",() => Object.keys(S.sn).length >= 1],
["Click","Prima foto progressi","star",() => Object.keys(S.ph).length >= 1],
["Squadra","Allenamento nello stesso giorno del partner","crown",() => { const os = others(); return os.some(([,v]) => (v.sessions||[]).some(s => S.d[s.d]?.workout?.finished)); }]];
const gotBadges = () => BADGES.filter(b => { try{ return b[4](); }catch(e){ return false; } }).map(b => G(b[0]));

/* ---------- eventi e celebrazioni ---------- */
function addEvent(txt, ic = "star", extra){ const f = [...(S.p.feed||[]), {ts:Date.now(), txt, ic, ...(extra||{})}].slice(-40); NM.saveProfile({feed:f}); }
function tracked(fn){
  const b0 = new Set(gotBadges()), l0 = lvl().i;
  fn();
  const nb = gotBadges().filter(b => !b0.has(b)), L = lvl();
  nb.forEach(n => { const b = BADGES.find(x => G(x[0]) === n); addEvent(`ha vinto la medaglia «${n}»`, b ? b[2] : "star"); NM.celebrate({icon:b?b[2]:"star", kicker:"NUOVA MEDAGLIA", title:n, sub:b?esc(b[1]):""}); });
  if (L.i > l0){ addEvent(`è salit${isM()?"o":"a"} al livello ${L.i+1} · ${L.n}`, "crown"); NM.celebrate({icon:"crown", kicker:"LEVEL UP", title:`Livello ${L.i+1}`, sub:esc(L.n), stats:[["XP totali", L.x]]}); }
}

/* ---------- altri utenti ---------- */
const others = () => Object.entries(NM.C).filter(([id,v]) => id !== NM.me && v && v.name);
const lastRead = () => { try{ return +localStorage.getItem("nmRead") || 0; }catch(e){ return 0; } };
const setRead = () => { try{ localStorage.setItem("nmRead", Date.now()); }catch(e){} };
function unread(){ const lr = lastRead(); return others().some(([,v]) => (v.msgs||[]).some(m => +m.ts > lr) || (v.cheers||[]).some(c => c.to === NM.me && +c.ts > lr)); }

/* riepilogo che vede il partner */
NM.summary = function(){
  const L = lvl(), w = weightStats(), ss = sessions(), last60 = addD(TODAY, -60);
  const prs = {}; ss.forEach(s => s.ex.forEach(e => e.sets.forEach(x => { if (x.ok && num(x.kg) > 0){ const v = e1rm(num(x.kg), num(x.r)); if (!prs[e.id] || v > prs[e.id][3]) prs[e.id] = [e.n || exName(e.id), num(x.kg), num(x.r), r1(v), s.date]; } })));
  const meas = share("misure") ? mDates().slice(-24).map(k => ({d:k, ...Object.fromEntries(D.FIELDS.filter(([f]) => f !== "peso" && S.m[k][f]).map(([f]) => [f, num(S.m[k][f])]))})) : [];
  return {
    name:S.p.name||"", sex:S.p.sex||"f", pal:S.p.pal||"aurora", height:+S.p.height||0, look:S.p.look||null, goalType:S.p.goalType||"perdere", goal:+(S.p.goal||15), goalDate:goalDate(),
    prog: w && share("peso") ? w.lost : null, weights: share("peso") ? mDates().filter(k => S.m[k].peso).slice(-40).map(k => [k, num(S.m[k].peso)]) : [],
    meas, snaps: share("misure") ? Object.values(S.sn).sort((a,b) => a.date < b.date ? -1 : 1).slice(-12) : [],
    photos: share("foto") ? Object.values(S.ph).filter(p => p.url).sort((a,b) => a.date < b.date ? -1 : 1).slice(-24).map(p => ({d:p.date, url:p.url})) : [],
    level:L.i+1, levelName:L.n, xp:L.x, streak:streak(), badges:gotBadges(), workouts:ss.length, vol:Math.round(totVol()),
    sessions: ss.filter(s => s.date >= last60).slice(-30).map(s => ({d:s.date, n:s.name, vol:Math.round(s.vol), dur:s.dur, c:s.cardio, prs:s.prs||[], ex:s.ex.map(e => [e.n || exName(e.id), e.sets.filter(x => x.ok).map(x => num(x.kg)+"×"+num(x.r)).join(" · ")])})),
    prs: Object.values(prs).sort((a,b) => b[3]-a[3]).slice(0,20),
    month:TODAY.slice(0,7), monthPlan:suggested(TODAY.slice(0,7)).size,
    kcalT: share("cibo") ? kcalTarget() : 0, kcal: share("cibo") ? [...Array(30)].map((_,i) => addD(TODAY,-29+i)).filter(d => kcalOf(d)).map(d => [d, kcalOf(d), protOf(d)]) : [],
    waterT:waterTarget(), water:[...Array(14)].map((_,i) => addD(TODAY,-13+i)).filter(d => waterOf(d)).map(d => [d, waterOf(d)]),
    sleep:[...Array(14)].map((_,i) => addD(TODAY,-13+i)).filter(d => day(d).sleep).map(d => [d, num(day(d).sleep.h), num(day(d).sleep.q)]),
    steps:[...Array(14)].map((_,i) => addD(TODAY,-13+i)).filter(d => day(d).steps).map(d => [d, num(day(d).steps)]),
    feed:(S.p.feed||[]).slice(-40), cheers:(S.p.cheers||[]).slice(-30), msgs:(S.p.msgs||[]).slice(-200), likes:(S.p.likes||[]).slice(-300), comments:(S.p.comments||[]).slice(-150), updated:Date.now()
  };
};

/* ---------- grafici ---------- */
function lineChart(pts, o = {}){
  if (pts.length < 2) return `<p class="mute">${o.empty || "Il grafico compare dal secondo dato."}</p>`;
  const W = 340, H = 170, xs = pts.map(p => pd(p[0]).getTime()), ys = pts.map(p => p[1]).concat(o.target != null ? [o.target] : []);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), lo = Math.min(...ys), hi = Math.max(...ys), pad_ = (hi-lo)*.12 || 1, y0 = lo-pad_, y1 = hi+pad_;
  const X = x => 34 + (x-x0)/((x1-x0)||1)*(W-44), Y = y => 10 + (y1-y)/(y1-y0)*(H-34);
  const pth = pts.map((p,i) => (i?"L":"M") + X(xs[i]).toFixed(1) + "," + Y(p[1]).toFixed(1)).join("");
  const area = pth + `L${X(xs[xs.length-1]).toFixed(1)},${H-24}L${X(xs[0]).toFixed(1)},${H-24}Z`, gid = "g" + Math.random().toString(36).slice(2,7);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label||"Grafico")}"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--a)" stop-opacity=".35"/><stop offset="1" stop-color="var(--a)" stop-opacity="0"/></linearGradient><linearGradient id="${gid}l" x1="0" x2="1"><stop offset="0" stop-color="var(--a)"/><stop offset="1" stop-color="var(--b)"/></linearGradient></defs>
  ${[y1-pad_, (y0+y1)/2, y0+pad_].map(v => `<line x1="34" x2="${W-10}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="0" y="${Y(v)+4}" font-size="11" fill="var(--mute)">${r1(v).toLocaleString("it-IT")}</text>`).join("")}
  ${o.target != null ? `<line x1="34" x2="${W-10}" y1="${Y(o.target)}" y2="${Y(o.target)}" stroke="var(--b)" stroke-width="1.5" stroke-dasharray="5 5"/><text x="${W-10}" y="${Y(o.target)-5}" text-anchor="end" font-size="11" fill="var(--b)">${esc(o.tlabel||"obiettivo")}</text>` : ""}
  <path d="${area}" fill="url(#${gid})"/><path d="${pth}" fill="none" stroke="url(#${gid}l)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
  ${pts.map((p,i) => `<circle cx="${X(xs[i])}" cy="${Y(p[1])}" r="${i===pts.length-1?5:3}" fill="var(--card)" stroke="var(--a)" stroke-width="2"/>`).join("")}
  <text x="34" y="${H-6}" font-size="11" fill="var(--mute)">${fmt(pts[0][0])}</text><text x="${W-10}" y="${H-6}" text-anchor="end" font-size="11" fill="var(--mute)">${fmt(pts[pts.length-1][0])}</text></svg>`;
}
function bars(items, o = {}){
  const mx = Math.max(o.target||0, ...items.map(i => i[1]), 1);
  return `<div>${items.map(([l,v,sub]) => `<div class="row nw" style="margin:7px 0"><span class="mute" style="width:${o.w||56}px;flex:none;font-size:12px">${esc(l)}</span><div class="bar" style="flex:1;position:relative;height:14px"><i style="width:${v/mx*100}%"></i>${o.target?`<span style="position:absolute;top:-2px;bottom:-2px;left:${o.target/mx*100}%;width:2px;background:var(--ink)"></span>`:""}</div><span style="width:64px;flex:none;text-align:end;font-size:13px;font-weight:800">${v ? (o.f ? o.f(v) : Math.round(v).toLocaleString("it-IT")) : "–"}</span></div>`).join("")}</div>`;
}
function ringSvg(vals){
  const R = [52, 40, 28, 16], cols = ["#fff", "rgba(255,255,255,.85)", "rgba(255,255,255,.7)", "rgba(255,255,255,.55)"];
  return `<svg viewBox="0 0 120 120">${vals.map((v,i) => { const r = R[i], c = 2*Math.PI*r; return `<circle cx="60" cy="60" r="${r}" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="9"/><circle cx="60" cy="60" r="${r}" fill="none" stroke="${cols[i]}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${c*Math.min(1,v)} ${c}" transform="rotate(-90 60 60)" style="transition:stroke-dasharray .8s"/>`; }).join("")}</svg>`;
}

/* ---------- navigazione ---------- */
const TABS = [["oggi","Oggi"],["allena","Allena"],["cibo","Cibo"],["progressi","Progressi"],["coppia","Coppia"]];
const SUBS = {allena:[["sessione","Allenamento"],["schede","Schede"],["calendario","Calendario"],["storico","Storico"]],cibo:[["diario","Diario"],["ricette","Ricette"]],
  progressi:[["corpo","Corpo 3D"],["grafici","Grafici"],["report","Report"],["foto","Foto"],["medaglie","Medaglie"]],coppia:[["profilo","Profilo"],["bacheca","Bacheca"],["chat","Chat"],["sfida","Sfida"]]};
let tab = "oggi", sub = "";
function readHash(){ const [a,b] = location.hash.slice(1).split("/"); tab = TABS.some(t => t[0]===a) ? a : "oggi"; sub = SUBS[tab] ? (SUBS[tab].some(s => s[0]===b) ? b : SUBS[tab][0][0]) : ""; }
function segs(){ return SUBS[tab] ? `<nav class="seg">${SUBS[tab].map(([k,l]) => `<a href="#${tab}/${k}" class="${sub===k?"on":""}">${l}${tab==="coppia"&&k==="chat"&&unread()?" •":""}</a>`).join("")}</nav>` : ""; }
function renderTabs(){ const u = tab !== "coppia" && unread(); $("tabs").innerHTML = TABS.map(([k,l]) => `<a href="#${k}" class="${tab===k?"on":""}">${SVGI(I[k])}${l}${k==="coppia"&&u?'<i class="dot"></i>':""}</a>`).join(""); }
function renderTop(){
  const ph = Object.values(S.ph).sort((a,b) => a.date < b.date ? 1 : -1)[0];
  $("ava").innerHTML = S.p.avatar && ph ? `<img src="${esc(ph.url)}" alt="">` : esc((S.p.name||"?")[0].toUpperCase());
  const st = {ok:["ok","Sincronizzato"],sync:["sync","Salvo…"],err:["err","Offline"],local:["local","Solo qui"]}[NM.status] || ["local",""];
  $("sync").className = "sync s-" + st[0]; $("sync").innerHTML = `<i></i>${st[1]}`;
}
NM.onStatus = renderTop;

let binders = [], cleanup = [];
function render(){
  TODAY = ds(new Date());
  applyTheme(); renderTop(); renderTabs();
  cleanup.forEach(f => { try{ f(); }catch(e){} }); cleanup = []; binders = [];
  const V = VIEWS[tab + (sub ? "/" + sub : "")] || VIEWS.oggi;
  $("view").innerHTML = segs() + banner() + V();
  binders.forEach(f => f());
  commas($("view")); document.querySelector(".seg a.on")?.scrollIntoView({block:"nearest", inline:"center"});
  NM.tut.afterRender();
  pending = false;
  if (NM.loaded && !S.p.name) openSettings(true);
}
/* numeri all'italiana: 1.5 diventa 1,5 (10.000 resta com'è) */
function commas(el){ const t = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (t.nextNode()){ const n = t.currentNode; if (/\d\.\d/.test(n.data) && !n.parentElement.closest("textarea,.post,.cmt,.chat")) n.data = n.data.replace(/(\d)\.(\d{1,2})(?!\d)/g, "$1,$2"); } }
const offCard = (t, x) => `<div class="card" style="text-align:center;padding:28px 18px"><h3>${t}</h3><p>${x}</p><p class="mute">Non è ancora attivo: serve collegare un database online, così i due telefoni si parlano.</p></div>`;
let pending = false;
function soft(){ const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && $("view").contains(a)){ pending = true; return; } render(); }
document.addEventListener("focusout", () => setTimeout(() => { if (pending) soft(); }, 200));
const bind = f => binders.push(f);
function banner(){
  if (NM.status === "local" && NM.loaded){
    let seen = false; try{ seen = localStorage.getItem("nmLocalOk"); }catch(e){}
    if (tab !== "oggi" || seen) return "";
    bind(() => on("banOk","click",() => { try{ localStorage.setItem("nmLocalOk", 1); }catch(e){} $("banOk").closest(".banner").remove(); }));
    return `<div class="banner row nw"><span><b>I dati restano solo su questo telefono.</b> Se cancelli i dati del browser o l'app, li perdi.</span><button id="banOk">Ok</button></div>`;
  }
  if (NM.status === "err") return `<div class="banner">Connessione assente: i dati restano sul telefono e si sincronizzano da soli appena torni online.</div>`;
  return "";
}
const on = (id, ev, f) => { const e = $(id); if (e) e["on"+ev] = f; };
const each = (sel, f) => document.querySelectorAll(sel).forEach(f);

/* ---------- OGGI ---------- */
function coachLines(){
  const h = new Date().getHours(), out = [], ph = phaseOf(TODAY), sh = (S.s[TODAY.slice(0,7)]||{})[+TODAY.slice(8)], gym = isGymDay(TODAY), w = curW(), done = day(TODAY).workout?.finished;
  const yk = kcalOf(addD(TODAY,-1)), sl = day(TODAY).sleep?.h, wk = weekStats(weekStart(TODAY), TODAY);
  if (done) out.push(`Allenamento fatto. ${G("Grandissim{a}")}: ora proteine, acqua e riposo.`);
  else if (w) out.push(`Hai un allenamento in corso: «${esc(w.name)}». Riprendilo quando vuoi.`);
  else if (gym) out.push(`Oggi tocca a <b>${esc(templates().find(t => t.id === nextTpl())?.n || "")}</b>${sh==="M"?", dopo il turno di mattina":sh==="P"?", prima del turno":""}.`);
  else out.push(sh === "I" ? "Giornata intera al lavoro: oggi recupero, stretching e tanta acqua." : "Giorno di recupero: camminata di 20-30 minuti e un po' di mobilità.");
  if (deload()) out.push("Questa è una settimana di scarico: carichi più leggeri per tornare più forte.");
  if (ph) out.push(D.PHASES[ph].msg);
  if (sl && sl < 6) out.push(`Hai dormito ${sl} ore: allenamento sì, ma senza cercare record.`);
  if (kcalTarget() && yk){ const d = yk - kcalTarget(); out.push(gaining() ? (d >= 0 ? "Ieri calorie centrate per la massa." : `Ieri ti sono mancate ${-d} kcal: oggi uno spuntino proteico in più.`) : (d <= 0 ? "Ieri calorie perfette. Continua così." : `Ieri ${d} kcal sopra: oggi si riparte, nessun dramma.`)); }
  out.push(`Questa settimana: <b>${wk.sessions}/${wk.plan||program().days}</b> allenamenti.`);
  return [h < 12 ? "Buongiorno" : h < 18 ? "Buon pomeriggio" : "Buonasera", out];
}
function vOggi(){
  const L = lvl(), [hi, lines] = coachLines(), done = day(TODAY).workout?.finished, gym = isGymDay(TODAY), w = curW(), v = day(TODAY);
  const kt = kcalTarget(), kc = kcalOf(TODAY), wa = waterOf(TODAY), wt = waterTarget(), sl = num(v.sleep?.h), st = sleepTarget(), stv = streak();
  const rings = [done || !gym ? 1 : (w ? .5 : 0), kt ? kc/kt : 0, wa/wt, sl/st];
  const days = Math.max(0, Math.ceil((pd(goalDate()) - pd(TODAY)) / 864e5)), ws = weightStats();
  const os = others(), pAct = os.flatMap(([,p]) => (p.feed||[]).map(e => ({...e, name:p.name}))).sort((a,b) => b.ts-a.ts)[0];
  const cheer = os.flatMap(([,p]) => (p.cheers||[]).filter(c => c.to === NM.me && Date.now()-c.ts < 3*864e5).map(c => ({...c, name:p.name}))).sort((a,b) => b.ts-a.ts)[0];
  const glasses = Math.max(6, Math.ceil(wt/250)), gw = Math.round(wa/250);
  bind(bOggi);
  return `<section class="hero"><p style="margin:0;font-weight:800">${hi}${S.p.name?", "+esc(S.p.name):""}</p><h1>${done?"Missione compiuta":gym?"Oggi si spinge":"Oggi si recupera"}</h1>
  ${lines.slice(0,3).map(l => `<p style="margin:6px 0;font-size:15px">${l}</p>`).join("")}
  <div class="rings">${ringSvg(rings)}<div class="rl">
  <div><span><i></i>Allenamento</span><b>${done?"Fatto":gym?(w?"In corso":"Da fare"):"Riposo"}</b></div>
  <div><span><i style="opacity:.85"></i>Calorie</span><b>${kt?kc+"/"+kt:"–"}</b></div>
  <div><span><i style="opacity:.7"></i>Acqua</span><b>${r1(wa/1000)}/${r1(wt/1000)} L</b></div>
  <div><span><i style="opacity:.55"></i>Sonno</span><b>${sl?sl+" h":"–"}</b></div></div></div>
  ${!done?`<a href="#allena/sessione"><button style="margin-top:16px;width:100%;background:#fff;color:#111;min-height:52px;font-size:17px">${w?"Riprendi allenamento":gym?"Inizia allenamento":"Allenati lo stesso"}</button></a>`:""}</section>
  ${cheer?`<a href="#coppia/bacheca" style="text-decoration:none"><div class="card" style="border:2px solid var(--a)"><span class="pill g">Da ${esc(cheer.name)}</span><p style="font-size:20px;font-weight:800;margin:8px 0 0">“${esc(cheer.txt)}”</p></div></a>`:""}
  <div class="g2"><div class="card" style="margin:0"><div class="flame">${NM.ICON("flame")}<div><div class="big">${stv}</div><div class="mute">giorni di fila</div></div></div></div>
  <div class="card" style="margin:0"><div class="big gt">${days}</div><div class="mute">giorni al traguardo${ws?` · ${Math.max(0,ws.lost)}/${ws.goal} kg`:""}</div>${ws?`<div class="bar" style="margin-top:8px"><i style="width:${Math.min(100,Math.max(0,ws.lost/ws.goal*100))}%"></i></div>`:""}</div></div>
  <div class="card"><div class="row sb"><h3>Livello ${L.i+1} · ${esc(L.n)}</h3><span class="mute">${L.x} XP</span></div><div class="bar" style="margin-top:10px"><i style="width:${L.pct}%"></i></div><p class="mute">Mancano ${L.next} XP al prossimo livello</p></div>
  <div class="card"><div class="row sb"><h3>Acqua</h3><span class="mute">${(wa/1000).toLocaleString("it-IT")} di ${(wt/1000).toLocaleString("it-IT")} L</span></div>
  <div class="water" style="grid-template-columns:repeat(${Math.min(glasses,10)},minmax(0,1fr))">${[...Array(glasses)].map((_,i) => `<button data-w="${i}" class="${i<gw?"on":""}" aria-label="Bicchiere ${i+1}">${SVGI(I.drop)}</button>`).join("")}</div>
  <p class="mute" style="margin:0">Ogni goccia è un bicchiere da 250 ml.</p></div>
  <div class="card"><h3>Sonno di stanotte</h3><div class="row sb" style="margin-top:8px"><div class="stepper"><button id="slm" aria-label="Meno">−</button><b id="slv">${sl||"–"}</b><button id="slp" aria-label="Più">+</button></div><span class="mute">ore · obiettivo ${st}</span></div>
  <label>Qualità</label><div class="scale" id="slq">${D.SLEEPQ.map((m,i) => `<button data-v="${i+1}" class="${num(v.sleep?.q)===i+1?"on":""}">${m}</button>`).join("")}</div></div>
  <div class="card"><h3>Passi</h3><div class="row nw" style="margin-top:8px"><input id="steps" inputmode="numeric" placeholder="Dal contapassi del telefono" value="${esc(v.steps||"")}"><button id="stepsS">Salva</button></div></div>
  <div class="card"><h3>Come stai?</h3><label>Umore</label><div class="scale" data-k="mood">${D.MOODS.map((m,i) => `<button data-v="${i+1}" class="${v.mood===i+1?"on":""}">${m}</button>`).join("")}</div>
  <label>Energia</label><div class="scale" data-k="energy">${D.ENERGY.map((m,i) => `<button data-v="${i+1}" class="${v.energy===i+1?"on":""}">${m}</button>`).join("")}</div>
  <label for="note">Sensazioni</label><textarea id="note" rows="3" placeholder="Come ti senti, cosa è andato bene, cosa ti pesa…">${esc(v.note||"")}</textarea><div id="lowMsg"></div>
  <button class="pri" id="saveCk" style="width:100%;margin-top:10px">${v.mood?"Aggiorna":"Salva check-in (+10 XP)"}</button></div>
  ${pAct?`<a href="#coppia/bacheca" style="text-decoration:none"><div class="card"><span class="pill">Partner</span><p style="margin:8px 0 0"><b>${esc(pAct.name)}</b> ${esc(pAct.txt)}</p><p class="mute" style="margin:2px 0 0">${new Date(pAct.ts).toLocaleString("it-IT",{weekday:"short",hour:"2-digit",minute:"2-digit"})}</p></div></a>`:""}
  <div class="card" style="background:var(--card2)"><p style="font-size:20px;font-weight:800;line-height:1.3;margin:0">“${esc(G(D.QUOTES[dayIdx()%D.QUOTES.length]))}”</p></div>
  <div class="card"><span class="pill g">Lo sapevi?</span><p>${esc(facts()[dayIdx()%facts().length])}</p></div>`;
}
function bOggi(){
  const v = () => ({...day(TODAY)});
  each(".water button", b => b.onclick = () => { const i = +b.dataset.w, cur = Math.round(waterOf(TODAY)/250), n = i < cur && i === cur-1 ? i : i+1, was = waterOf(TODAY) >= waterTarget();
    tracked(() => NM.save("d_"+TODAY, {...v(), water:n*250})); if (!was && n*250 >= waterTarget()) toast("Acqua completata! +5 XP"); render(); });
  const setSl = d => { const cur = num(day(TODAY).sleep?.h) || 7; const h = Math.max(0, Math.min(14, cur + d)); tracked(() => NM.save("d_"+TODAY, {...v(), sleep:{...(day(TODAY).sleep||{}), h}})); render(); };
  on("slm","click",() => setSl(-.5)); on("slp","click",() => setSl(.5));
  each("#slq button", b => b.onclick = () => { NM.save("d_"+TODAY, {...v(), sleep:{h:num(day(TODAY).sleep?.h)||7, q:+b.dataset.v}}); render(); });
  on("stepsS","click",() => { const n = Math.round(num($("steps").value)); NM.save("d_"+TODAY, {...v(), steps:n||null}); toast("Passi salvati"); });
  const draft = {mood:day(TODAY).mood, energy:day(TODAY).energy};
  const low = () => { $("lowMsg").innerHTML = draft.mood && draft.mood <= 2 ? `<div class="banner">Le giornate no fanno parte del viaggio. Oggi basta poco: anche 20 minuti di camminata contano, e scrivere qui come ti senti è già prendersi cura di te.</div>` : ""; };
  each(".scale[data-k]", g => g.onclick = e => { const b = e.target.closest("button"); if (!b) return; draft[g.dataset.k] = +b.dataset.v; g.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); low(); });
  low();
  on("saveCk","click",() => { if (!draft.mood){ toast("Scegli come ti senti"); return; } const was = !!day(TODAY).mood; tracked(() => NM.save("d_"+TODAY, {...v(), ...draft, note:$("note").value.trim()})); toast(was ? "Aggiornato" : G("+10 XP · brav{a}!")); render(); });
}

/* ---------- ALLENA: sessione ---------- */
let pickTpl = null;
const X = NM.tempi;
const pastTm = () => sessions().filter(s => s.tm).map(s => s.tm);
function estOf(tid){
  const t = templates().find(x => x.id === tid); if (!t) return {min:0, known:0, n:0};
  const soft = (phaseOf(TODAY) && D.PHASES[phaseOf(TODAY)].soft) || deload();
  return X.estimate(t.ex.map(([id, sets, tgt]) => ({id, tgt, k:isTime(tgt) ? "time" : D.EX[id]?.k, n:soft ? Math.max(2, sets-1) : sets})), pastTm());
}
/* riposo: quello tra le serie si ricorda per esercizio, la pausa dopo un esercizio intero è una sola */
const restKey = l => l.cardio || l.i < 0 ? "_ex" : l.e.id;
const restLen = l => restKey(l) === "_ex" ? (S.p.restT||{})._ex || 120 : X.restFor(l.e);
const setName = n => n.i < 0 ? "esercizio intero" : `serie ${n.i+1} di ${n.e.sets.length}`;
function phaseHtml(w){
  const n = X.now(w), t = (Date.now() - (n.a||0))/1000;
  if (n.st === "work") return `<div class="ph work"><div class="phl"><b>${esc(n.cardio ? w.cardio.type : n.e.n)}</b><span class="mute">${n.cardio ? "cardio" : setName(n)}</span></div><b id="pc" class="pc">${X.clock(t)}</b><div class="phb"><button class="ghost" data-ph="undo">Annulla</button><button class="pri" data-ph="stop">Finito</button></div></div>`;
  if (n.st === "end") return `<div class="ph"><div class="phl"><b>Esercizi finiti</b><span class="mute">Il cardio, se lo fai, si avvia in fondo alla pagina.</span></div></div>`;
  const nx = `${esc(n.e.n)} · ${setName(n)}`, go = `<button class="pri" data-ph="start">${n.i < 0 ? "Inizia esercizio" : "Inizia serie"}</button>`;
  if (n.st === "ready") return `<div class="ph"><div class="phl"><b>Riscaldamento</b><span class="mute">Poi: ${nx}</span></div><b id="pc" class="pc">${X.clock(t)}</b><div class="phb">${go}</div></div>`;
  const l = n.last, s = l.i >= 0 && l.e.sets[l.i], left = restLen(l) - t;
  const step = (k, v, u, d) => `<div class="stp"><button data-q="${k}:-${d}" aria-label="Meno ${u}">−</button><span><b>${esc(v || 0)}</b> ${u}</span><button data-q="${k}:${d}" aria-label="Più ${u}">+</button></div>`;
  return `<div class="ph rest"><div class="phl"><b id="rl">${left > 0 ? "Riposo" : "Si riparte!"}</b><span class="mute">Poi: ${nx}</span></div><b id="pc" class="pc">${left > 0 ? X.clock(Math.ceil(left)) : "+" + X.clock(-left)}</b>
  <div class="phb"><button class="ghost" data-ph="less" aria-label="15 secondi in meno">−15</button><button class="ghost" data-ph="more" aria-label="15 secondi in più">+15</button>${go}</div>
  ${s && s.ok ? `<div class="phs"><span class="mute">Serie ${l.i+1}</span>${l.e.k === "time" ? step("r", s.r, "s", 5) : (l.e.k === "bw" ? "" : step("kg", s.kg, "kg", 2.5)) + step("r", s.r, "rip.", 1)}</div>` : ""}</div>`;
}
/* un solo orologio per tutta l'app: continua anche se guardi un'altra pagina */
let buzzed = 0;
setInterval(() => {
  const w = curW(); X.awake(!!w); if (!w) return;
  const n = X.now(w), t = (Date.now() - (n.a||0))/1000, pc = $("pc"), el = (Date.now() - w.start)/1000, tm = $("tmr");
  if (tm) tm.textContent = X.clock(el);
  if (n.st === "rest"){
    const left = restLen(n.last) - t;
    if (left <= 0 && left > -6 && buzzed !== n.a){ buzzed = n.a; X.buzz([250,120,250,120,500]); }
    if (pc){ pc.textContent = left > 0 ? X.clock(Math.ceil(left)) : "+" + X.clock(-left); $("rl").textContent = left > 0 ? "Riposo" : "Si riparte!"; }
  } else if (pc && n.st !== "end") pc.textContent = X.clock(t);
}, 250);
const bookBeep = w => { const n = X.now(w); if (n.st === "rest") X.beepAt(restLen(n.last) - (Date.now() - n.a)/1000); else X.quiet(); };

/* riepilogo dei tempi, usato a fine allenamento e nello storico */
function timeHtml(tm, old, oldDate){
  const seg = [["Riscaldamento", tm.prep, "#8a8a99"], [tm.mode === "eserc" ? "Esercizi" : "Lavoro", tm.work, "var(--a)"], ["Riposo tra le serie", tm.rest, "#4aa8ff"], ["Pause tra esercizi", tm.chg, "#8b6cff"], ["Cardio", tm.card, "#2fbf8f"], ["Finale", tm.tail, "#5a5a68"]].filter(x => x[1] > 0);
  const d = (n, o, l) => { const k = n - o; return Math.abs(k) < 15 ? `<li>${l}: uguale</li>` : `<li>${l}: <b>${X.nice(Math.abs(k))} in ${k > 0 ? "più" : "meno"}</b></li>`; };
  return `<div class="tbar">${seg.map(([,v,c]) => `<i style="flex:${v};background:${c}"></i>`).join("")}</div>
  ${seg.map(([n,v,c]) => `<div class="tl"><i style="background:${c}"></i><span>${n}</span><b>${X.nice(v)}</b></div>`).join("")}
  ${tm.n ? `<p class="mute" style="margin:8px 0 0">Riposo medio tra le serie: ${X.nice(tm.rest/tm.n)}</p>` : ""}
  ${old ? `<h4>Rispetto a ${fmt(oldDate,{day:"numeric",month:"long"})}</h4><ul style="margin:4px 0;padding-left:20px">${d(tm.tot, old.tot, "Totale")}${old.mode === tm.mode ? d(tm.work, old.work, tm.mode === "eserc" ? "Esercizi" : "Lavoro") + (tm.mode === "serie" ? d(tm.rest, old.rest, "Riposo") : d(tm.chg, old.chg, "Pause")) : ""}</ul>` : ""}
  <h4>Esercizio per esercizio</h4>${tm.per.map(p => `<div class="li"><span><b>${esc(p.n)}</b><br><span class="mute">${p.before ? `pausa prima ${X.nice(p.before)} · ` : ""}${p.m === "eserc" ? "riposi compresi" : `lavoro ${X.nice(p.work)} · riposo ${X.nice(p.rest)}`}</span></span><b style="white-space:nowrap">${X.nice(p.span)}</b></div>`).join("")}`;
}
const prevTm = (date, name) => sessions().filter(s => s.tm && s.date < date && s.name === name).pop();
function timeSheet(date){
  const s = sessions().find(x => x.date === date); if (!s || !s.tm) return; const o = prevTm(date, s.name);
  NM.tut.sheet(`<div class="row sb nw"><h2>I tuoi tempi</h2><button data-close>Chiudi</button></div><p class="mute" style="margin:4px 0 0">${esc(s.name)}</p><p style="font-size:38px;font-weight:900;margin:4px 0 12px" class="gt">${X.nice(s.tm.tot)}</p>${timeHtml(s.tm, o && o.tm, o && o.date)}`, "I tuoi tempi");
}
function startSession(tid){
  const t = templates().find(x => x.id === tid); if (!t) return;
  const soft = (phaseOf(TODAY) && D.PHASES[phaseOf(TODAY)].soft) || deload();
  const ex = t.ex.map(([id, sets, tgt]) => {
    const n = soft ? Math.max(2, sets-1) : sets, sg = sugg({id, tgt}), h = lastEx(id), time = isTime(tgt);
    return {u:X.uid(), id, n:exName(id), tgt:String(tgt), k: time ? "time" : (D.EX[id]?.k || "kg"), sets:[...Array(n)].map(() => ({kg: sg.kg ? String(sg.kg) : (h ? String(Math.max(...h.sets.map(s => num(s.kg)))||"") : ""), r:"", ok:false}))};
  });
  NM.save("d_"+TODAY, {...day(TODAY), workout:{v:2, name:t.n, tpl:t.id, start:Date.now(), finished:false, mode:S.p.tmode || "serie", est:estOf(tid).min, ex, cardio:{type:"Camminata in salita", min:""}}});
  render(); scrollTo(0,0);
}
let wSaveT = null;
function saveW(w, now){ clearTimeout(wSaveT); const f = () => NM.save("d_"+TODAY, {...day(TODAY), workout:w}); if (now) f(); else wSaveT = setTimeout(f, 500); }
function vSessione(){
  const w = curW(), done = day(TODAY).workout?.finished && day(TODAY).workout.v === 2;
  if (!w){
    const ts = templates(), nx = nextTpl(), sel = pickTpl || nx, ph = phaseOf(TODAY);
    bind(() => { each("[data-tp]", b => b.onclick = () => { pickTpl = b.dataset.tp; render(); }); on("go","click",() => { X.unlock(); startSession(sel); }); each("[data-tm]", b => b.onclick = () => { NM.saveProfile({tmode:b.dataset.tm}); render(); }); on("seeT","click",() => timeSheet(TODAY)); });
    const est = estOf(sel), tmode = S.p.tmode || "serie";
    return `${done?`<div class="card" style="border:2px solid var(--a)"><h3>Oggi ti sei già allenat${isM()?"o":"a"}</h3><p class="mute">«${esc(day(TODAY).workout.name)}» · ${kfmt(day(TODAY).workout.vol||0)}. Puoi comunque iniziarne un altro: sostituirà quello di oggi.</p>${day(TODAY).workout.tm?`<button id="seeT">Rivedi i tempi</button>`:""}</div>`:""}
    <div class="hero"><p style="margin:0;font-weight:800">${esc(program().name)} · settimana ${weeksIn()+1}</p><h1>${esc(templates().find(t => t.id===sel)?.n||"")}</h1>
    <p>${(templates().find(t => t.id===sel)?.ex||[]).map(e => esc(exName(e[0]))).join(" · ")}</p>
    <p style="font-weight:800">Circa ${est.min} min, cardio escluso<br><span style="font-weight:600;opacity:.85;font-size:14px">${est.known ? (est.known === (templates().find(t => t.id===sel)?.ex||[]).length ? "Calcolati sui tuoi tempi" : "In parte sui tuoi tempi, il resto è una stima") : "Stima generale: si adatta ai tuoi tempi"}</span></p>
    <button id="go" style="margin-top:10px;width:100%;background:#fff;color:#111;min-height:54px;font-size:18px">Inizia</button></div>
    ${ph?`<div class="banner" style="border-color:${D.PHASES[ph].c}"><b>Fase ${D.PHASES[ph].n}.</b> ${D.PHASES[ph].msg}</div>`:""}
    ${deload()?`<div class="banner"><b>Settimana di scarico.</b> Dopo 8 settimane di lavoro, carichi al 70-90% per recuperare.</div>`:""}
    <div class="card"><h3>Come segni i tempi</h3><div class="g2" style="margin-top:10px"><button data-tm="serie" class="${tmode==="serie"?"pri":""}" aria-pressed="${tmode==="serie"}">Ogni serie</button><button data-tm="eserc" class="${tmode==="eserc"?"pri":""}" aria-pressed="${tmode==="eserc"}">Esercizio intero</button></div>
    <p class="mute">${tmode==="serie"?"Premi Inizia e Finito a ogni serie: misura anche i riposi.":"Premi Inizia e Finito una volta per esercizio: misura l'esercizio e la pausa prima del prossimo."} Puoi cambiarlo anche prima di ogni esercizio.</p></div>
    <div class="card"><h3>Scegli la scheda</h3><div class="scroll" style="margin-top:10px">${ts.map(t => `<button class="chip ${t.id===sel?"on":""}" data-tp="${t.id}">${t.id===nx?"Prossima · ":""}${esc(t.n)}</button>`).join("")}</div>
    <p class="mute">Il coach ruota le schede da solo. Puoi crearne di tue nella sezione Schede.</p></div>
    <div class="card"><h3>Riscaldamento</h3><ul style="margin:8px 0;padding-left:20px">${D.WARM.map(x => `<li>${x}</li>`).join("")}</ul></div>`;
  }
  X.norm(w); const el = (Date.now() - w.start)/1000, nw = X.now(w);
  bind(bSessione);
  return `<div class="timerbar"><div class="tb1"><div><span class="mute">${esc(w.name)}</span><br><b id="tmr">${X.clock(el)}</b>${w.est?` <span class="mute">di circa ${w.est} min</span>`:""}</div><div style="text-align:end"><span class="mute">Volume</span><br><b id="vol">${kfmt(volOf(w))}</b></div><button id="fin">Fine</button></div>${phaseHtml(w)}</div>
  ${w.ex.map((e, ei) => { const sg = sugg(e), h = lastEx(e.id), best = bestOf(e.id), time = e.k === "time";
    const md = X.modeOf(w, e), is = nw.e === e, dn = X.done(w, e);
    return `<div class="ex ${is?"cur":""} ${dn?"dn":""}" data-e="${ei}"><h3><span>${esc(e.n)}<br><span class="mute" style="font-weight:600">${e.sets.length} serie × ${esc(e.tgt)}${D.EX[e.id]?` · ${D.EX[e.id].g}`:""}</span></span><span class="row" style="gap:4px;flex:none"><button class="ghost" data-mv="${ei}:-1" aria-label="Su" style="padding:0 10px">${SVGI(I.up)}</button><button class="ghost" data-mv="${ei}:1" aria-label="Giù" style="padding:0 10px">${SVGI(I.down)}</button></span></h3>
    ${D.EX[e.id]?`<p class="mute" style="margin:6px 0">${esc(D.EX[e.id].t)}</p>`:""}
    <div class="coach">${NM.ICON("bolt").replace("<svg",'<svg style="width:18px;height:18px;flex:none;color:var(--a)"')}<span>${sg.txt}${best?` <span class="mute">· Record: ${r1(best)} kg stimati</span>`:""}</span></div>
    <div class="sets"><span class="h">Serie</span><span class="h" style="text-align:center">Prima</span><span class="h" style="text-align:center">${time?"—":"Kg"}</span><span class="h" style="text-align:center">${time?"Secondi":"Ripet."}</span><span></span>
    ${e.sets.map((s, si) => { const p = h && h.sets[si]; return `<span class="n">${si+1}</span><span class="prev">${p?(time?num(p.r)+" s":num(p.kg)+"×"+num(p.r)):"–"}</span>
      <input data-s="${ei}:${si}:kg" inputmode="decimal" value="${esc(s.kg)}" placeholder="${time?"":"kg"}" ${time?"disabled":""} aria-label="Chili serie ${si+1}">
      <input data-s="${ei}:${si}:r" inputmode="numeric" value="${esc(s.r)}" placeholder="${esc(range(e.tgt)[1])}" aria-label="Ripetizioni serie ${si+1}">
      <button class="ok ${s.ok?"on":""}" data-ok="${ei}:${si}" aria-label="Serie fatta">${SVGI(I.check,3)}</button>`; }).join("")}</div>
    ${e.b?`<p class="mute" style="margin:8px 0 0">Durata: <b>${X.nice((e.b-e.a)/1000)}</b></p>`:""}
    ${X.touched(e)?"":`<button class="ghost tmsw" data-em="${ei}">Tempi: <b>${md==="serie"?"ogni serie":"esercizio intero"}</b> · cambia</button>`}
    ${!is && !dn && nw.st !== "work"?`<button data-cur="${ei}" style="width:100%;margin-top:8px">Fai questo adesso</button>`:""}
    <div class="row" style="margin-top:10px"><button class="ghost" data-add="${ei}">+ Serie</button>${e.sets.length>1?`<button class="ghost" data-rm="${ei}">− Serie</button>`:""}<button class="ghost" data-del="${ei}" style="margin-left:auto">Togli</button></div></div>`; }).join("")}
  <div class="card"><h3>Aggiungi esercizio</h3><div class="row nw" style="margin-top:8px"><select id="addEx">${D.GROUPS.filter(g => g!=="Cardio").map(g => `<optgroup label="${g}">${Object.entries(D.EX).filter(([,x]) => x.g===g).map(([k,x]) => `<option value="${k}">${x.n}</option>`).join("")}</optgroup>`).join("")}</select><button id="addExB">Aggiungi</button></div></div>
  <div class="card"><h3>Cardio</h3><div class="g2"><div><label for="cdT">Tipo</label><select id="cdT">${["Camminata in salita","Bici","Ellittica","Corsa","Vogatore","Altro"].map(x => `<option ${w.cardio?.type===x?"selected":""}>${x}</option>`).join("")}</select></div><div><label for="cdM">Minuti</label><input id="cdM" inputmode="numeric" value="${esc(w.cardio?.min||"")}" placeholder="${Math.min(5+weeksIn(),25)}"></div></div>
  ${w.cardio?.a?`<p class="mute">${w.cardio.b?`Cronometrato: <b>${X.nice((w.cardio.b-w.cardio.a)/1000)}</b>`:"In corso: premi Finito in alto quando smetti."}</p>`:nw.st==="work"?"":`<button id="cdGo" style="width:100%;margin-top:10px">Avvia il cardio col cronometro</button>`}
  <p class="mute">Il coach consiglia ${Math.min(5+weeksIn(),25)} minuti questa settimana: aumenta un minuto a settimana.</p></div>
  <div class="card"><h3>Defaticamento</h3><ul style="margin:8px 0;padding-left:20px">${D.COOL.map(x => `<li>${x}</li>`).join("")}</ul></div>
  <button class="pri" id="fin2" style="width:100%;min-height:56px;font-size:18px;margin:6px 0 16px">Termina allenamento</button>
  <button class="ghost" id="cancel" style="width:100%">Annulla allenamento</button>`;
}
const volOf = w => w.ex.reduce((a,e) => a + e.sets.reduce((b,s) => b + (s.ok && e.k !== "time" ? num(s.kg)*num(s.r) : 0), 0), 0);
function bSessione(){
  const w = JSON.parse(JSON.stringify(curW()));
  const commit = () => { saveW(w, true); bookBeep(w); render(); };
  const setOk = (e, s) => { const st = e.sets[s];
    if (!st.r) st.r = String(range(e.tgt)[1]); if (!st.kg && e.k === "kg" && s > 0) st.kg = e.sets[s-1].kg; st.ok = true;
    const best = bestOf(e.id); if (best && num(st.kg) > 0 && e1rm(num(st.kg), num(st.r)) > best) toast("Nuovo record su " + e.n + "!"); };
  const see = () => { const c = document.querySelector(".ex.cur"), b = document.querySelector(".timerbar"); if (!c || !b) return; const r = c.getBoundingClientRect(), y = b.getBoundingClientRect().bottom; if (r.top < y - 40 || r.top > innerHeight*.6) scrollTo({top:Math.max(0, scrollY + r.top - 74 - b.offsetHeight), behavior:"smooth"}); };
  const act = {
    start(){ const n = X.now(w); if (!n.e || n.st === "work") return; const t = Date.now(); if (n.i < 0) n.e.a = t; else { const s = n.e.sets[n.i]; s.a = t; delete s.b; } w.cur = n.e.u; X.buzz(20); commit(); see(); },
    stop(){ const n = X.now(w), t = Date.now(); if (n.st !== "work") return; X.buzz(20);
      if (n.cardio){ w.cardio.b = t; w.cardio.min = String(Math.max(1, Math.round((t - w.cardio.a)/60000))); }
      else if (n.i < 0){ n.e.b = t; if (!n.e.sets.some(s => s.ok)){ n.e.sets.forEach((_, i) => setOk(n.e, i)); toast("Serie segnate: controlla kg e ripetizioni"); } }
      else { const s = n.e.sets[n.i]; s.b = t; if (n.e.k === "time") s.r = String(Math.max(1, Math.round((t - s.a)/1000))); setOk(n.e, n.i); }
      commit(); see(); },
    undo(){ const n = X.now(w); if (n.st !== "work") return; if (n.cardio) delete w.cardio.a; else if (n.i >= 0) delete n.e.sets[n.i].a; else delete n.e.a; commit(); },
    adj(d){ const n = X.now(w); if (n.st !== "rest") return; const v = Math.max(15, Math.min(600, restLen(n.last) + d)); if (v > (Date.now() - n.a)/1000) buzzed = 0; NM.saveProfile({restT:{...(S.p.restT||{}), [restKey(n.last)]:v}}); commit(); },
    more(){ act.adj(15); }, less(){ act.adj(-15); }};
  each("[data-ph]", b => b.onclick = () => { X.unlock(); act[b.dataset.ph](); });
  each("[data-q]", b => b.onclick = () => { const [k,d] = b.dataset.q.split(":"), l = X.now(w).last; if (!l || l.i < 0) return; const s = l.e.sets[l.i]; s[k] = String(Math.max(0, Math.round((num(s[k]) + +d)*100)/100)); saveW(w, true); render(); });
  each("[data-em]", b => b.onclick = () => { const e = w.ex[+b.dataset.em]; e.m = X.modeOf(w, e) === "serie" ? "eserc" : "serie"; commit(); });
  each("[data-cur]", b => b.onclick = () => { w.cur = w.ex[+b.dataset.cur].u; commit(); });
  on("cdGo","click",() => { X.unlock(); w.cardio = {...w.cardio, type:$("cdT").value, a:Date.now()}; delete w.cardio.b; commit(); });
  each("[data-s]", i => i.oninput = () => { const [e,s,k] = i.dataset.s.split(":"); w.ex[e].sets[s][k] = i.value; $("vol").textContent = kfmt(volOf(w)); saveW(w); });
  each("[data-ok]", b => b.onclick = () => { const [e,s] = b.dataset.ok.split(":").map(Number), st = w.ex[e].sets[s];
    X.unlock();
    if (st.ok){ st.ok = false; delete st.a; delete st.b; }
    else { const n = X.now(w); setOk(w.ex[e], s); X.buzz(15); if (X.modeOf(w, w.ex[e]) === "serie" && (st.a || n.st !== "work")){ st.b = Date.now(); w.cur = w.ex[e].u; } }
    commit(); });
  each("[data-add]", b => b.onclick = () => { const e = w.ex[+b.dataset.add], l = e.sets[e.sets.length-1]; e.sets.push({kg:l?l.kg:"", r:"", ok:false}); saveW(w, true); render(); });
  each("[data-rm]", b => b.onclick = () => { w.ex[+b.dataset.rm].sets.pop(); saveW(w, true); render(); });
  each("[data-del]", b => b.onclick = () => { if (!b.dataset.c){ b.dataset.c = 1; b.textContent = "Conferma"; return; } w.ex.splice(+b.dataset.del, 1); commit(); });
  each("[data-mv]", b => b.onclick = () => { const [i,d] = b.dataset.mv.split(":").map(Number), j = i+d; if (j < 0 || j >= w.ex.length) return; [w.ex[i], w.ex[j]] = [w.ex[j], w.ex[i]]; saveW(w, true); render(); });
  on("addExB","click",() => { const id = $("addEx").value, sg = sugg({id, tgt:"8-12"}); w.ex.push({u:X.uid(), id, n:exName(id), tgt:"8-12", k:D.EX[id]?.k||"kg", sets:[0,0,0].map(() => ({kg:sg.kg?String(sg.kg):"", r:"", ok:false}))}); commit(); });
  on("cdT","change",() => { w.cardio = {...w.cardio, type:$("cdT").value}; saveW(w); });
  on("cdM","input",() => { w.cardio = {...w.cardio, min:$("cdM").value}; saveW(w); });
  const fin = () => finishSession(w); on("fin","click",fin); on("fin2","click",fin);
  on("cancel","click",() => { const b = $("cancel"); if (!b.dataset.c){ b.dataset.c = 1; b.textContent = "Tocca di nuovo per annullare"; return; } const d = {...day(TODAY)}; delete d.workout; clearTimeout(wSaveT); X.quiet(); X.awake(false); NM.save("d_"+TODAY, d); render(); });
}
function finishSession(w){
  const run = X.now(w);
  if (run.st === "work"){ if (run.cardio){ w.cardio.b = Date.now(); w.cardio.min = String(Math.max(1, Math.round((w.cardio.b - w.cardio.a)/60000))); } else if (run.i >= 0) delete run.e.sets[run.i].a; else if (run.e.sets.some(s => s.ok)) run.e.b = Date.now(); else delete run.e.a; }
  const doneSets = w.ex.reduce((a,e) => a + e.sets.filter(s => s.ok).length, 0);
  if (!doneSets && !num(w.cardio?.min)){ toast("Segna almeno una serie o il cardio"); return; }
  const prs = [];
  w.ex.forEach(e => { if (e.k === "time") return; const prev = bestOf(e.id); const b = Math.max(0, ...e.sets.filter(s => s.ok && num(s.kg) > 0).map(s => e1rm(num(s.kg), num(s.r)))); if (b > 0 && prev > 0 && b > prev) prs.push(e.n); });
  w.end = Date.now(); const lastB = X.items(w).reduce((m,x) => Math.max(m, x.b), 0);
  const late = lastB && w.end - lastB > 45*60000; if (late) w.end = lastB; /* dimenticato aperto */
  w.tm = X.sum(w); X.quiet(); X.awake(false); w.finished = true; w.vol = Math.round(volOf(w)); w.prs = prs;
  w.ex = w.ex.map(e => ({...e, sets:e.sets.filter(s => s.ok || num(s.r))}));
  clearTimeout(wSaveT);
  const dur = Math.round((w.end - w.start)/60000);
  NM.celebrate({icon: prs.length ? "trophy" : "dumbbell", kicker:"ALLENAMENTO COMPLETATO", title: prs.length ? "Nuovo record!" : G("Brav{a}!"), sub: prs.length ? esc(prs.join(", ")) : esc(w.name), stats:[["Volume kg", w.vol], ["Minuti", dur], ["Serie", doneSets]]});
  tracked(() => { NM.save("d_"+TODAY, {...day(TODAY), workout:w}); addEvent(`ha completato «${w.name}» · ${kfmt(w.vol)} in ${dur} min${prs.length?` · ${prs.length} record`:""}`, "dumbbell", {kind:"w"}); prs.forEach(p => addEvent(`ha battuto il record su ${p}`, "trophy")); });
  pickTpl = null; location.hash = "#oggi"; render(); if (w.tm) timeSheet(TODAY);
  if (late) toast("Era rimasto aperto: ho fermato il tempo all'ultimo esercizio");
}

/* ---------- ALLENA: schede ---------- */
let editT = null;
function vSchede(){
  const ts = templates(), P = program();
  if (editT){
    const t = editT;
    bind(bEdit);
    return `<div class="card"><label for="tn">Nome della scheda</label><input id="tn" value="${esc(t.n)}" maxlength="40">
    ${t.ex.map(([id,sets,tgt],i) => `<div class="li"><div style="flex:1"><b>${esc(exName(id))}</b><div class="row nw" style="margin-top:6px"><input data-te="${i}:1" inputmode="numeric" value="${sets}" style="width:70px" aria-label="Serie"><span class="mute">serie ×</span><input data-te="${i}:2" value="${esc(tgt)}" style="width:100px" aria-label="Ripetizioni"></div></div>
    <div class="row" style="gap:4px;flex:none"><button class="ghost" data-tm="${i}:-1" style="padding:0 10px" aria-label="Su">${SVGI(I.up)}</button><button class="ghost" data-tm="${i}:1" style="padding:0 10px" aria-label="Giù">${SVGI(I.down)}</button><button class="ghost" data-tx="${i}" style="padding:0 10px" aria-label="Togli">${SVGI(I.x)}</button></div></div>`).join("")}
    <label for="tAdd">Aggiungi dalla libreria</label><div class="row nw"><select id="tAdd">${D.GROUPS.filter(g=>g!=="Cardio").map(g => `<optgroup label="${g}">${Object.entries(D.EX).filter(([,x]) => x.g===g).map(([k,x]) => `<option value="${k}">${x.n}</option>`).join("")}</optgroup>`).join("")}</select><button id="tAddB">+</button></div>
    <label for="tCus">Oppure un esercizio tuo</label><div class="row nw"><input id="tCus" maxlength="40" placeholder="Es. Pressa gluteo macchina"><button id="tCusB">+</button></div>
    <div class="row" style="margin-top:16px"><button class="pri" id="tSave">Salva scheda</button><button class="ghost" id="tBack">Annulla</button>${t.id?`<button class="ghost" id="tDel" style="margin-left:auto">Elimina</button>`:""}</div></div>`;
  }
  bind(() => {
    each("[data-dup]", b => b.onclick = () => { const t = ts.find(x => x.id === b.dataset.dup); editT = {n: t.builtin ? t.n + " (mia)" : t.n, ex: JSON.parse(JSON.stringify(t.ex)), id: t.builtin ? null : t.id.slice(2)}; render(); });
    each("[data-use]", b => b.onclick = () => { pickTpl = b.dataset.use; location.hash = "#allena/sessione"; });
    on("newT","click",() => { editT = {n:"La mia scheda", ex:[], id:null}; render(); });
  });
  return `<div class="card"><h3>${esc(P.name)}</h3><p class="mute">Programma ${focus()==="alto"?"petto, spalle e schiena":"glutei, fianchi e gambe"} · ${P.days} giorni a settimana · settimana ${weeksIn()+1}. Il livello sale da solo ogni 8 settimane (o lo cambi nelle impostazioni).</p></div>
  ${ts.map(t => `<div class="card"><div class="row sb"><h3>${esc(t.n)}</h3><span class="pill ${t.builtin?"":"g"}">${t.builtin?"Coach":"Tua"}</span></div>
  <p class="mute">${t.ex.map(e => `${esc(exName(e[0]))} ${e[1]}×${esc(e[2])}`).join(" · ") || "Vuota"}</p>
  <div class="row"><button class="pri" data-use="${t.id}">Usa oggi</button><button class="ghost" data-dup="${t.id}">${t.builtin?"Duplica e modifica":"Modifica"}</button></div></div>`).join("")}
  <button class="pri" id="newT" style="width:100%;margin-bottom:14px">+ Crea una scheda da zero</button>`;
}
function bEdit(){
  const t = editT, keep = () => { t.n = $("tn").value; each("[data-te]", i => { const [r,c] = i.dataset.te.split(":").map(Number); t.ex[r][c] = c === 1 ? Math.max(1, Math.round(num(i.value))||3) : (i.value.trim()||"10"); }); };
  each("[data-tm]", b => b.onclick = () => { keep(); const [i,d] = b.dataset.tm.split(":").map(Number), j = i+d; if (j < 0 || j >= t.ex.length) return; [t.ex[i], t.ex[j]] = [t.ex[j], t.ex[i]]; render(); });
  each("[data-tx]", b => b.onclick = () => { keep(); t.ex.splice(+b.dataset.tx, 1); render(); });
  on("tAddB","click",() => { keep(); t.ex.push([$("tAdd").value, 3, "10-12"]); render(); });
  on("tCusB","click",() => { keep(); const n = $("tCus").value.trim(); if (!n) return; const id = "c_" + n.toLowerCase().replace(/[^a-z0-9àèéìòù]+/g, "_").slice(0,30); const c = {...(S.t.__c||{}), [id]: n}; NM.save("t___c", c); t.ex.push([id, 3, "10-12"]); render(); });
  on("tSave","click",() => { keep(); if (!t.ex.length){ toast("Aggiungi almeno un esercizio"); return; } const id = t.id || Date.now().toString(36); NM.save("t_"+id, {n:t.n.trim()||"Scheda", ex:t.ex}); editT = null; toast("Scheda salvata"); render(); });
  on("tBack","click",() => { editT = null; render(); });
  on("tDel","click",() => { const b = $("tDel"); if (!b.dataset.c){ b.dataset.c = 1; b.textContent = "Conferma"; return; } NM.save("t_"+t.id, null); editT = null; render(); });
}

/* ---------- ALLENA: calendario ---------- */
let calM = TODAY.slice(0,7);
function vCal(){
  const [y,m] = calM.split("-").map(Number), first = new Date(y,m-1,1), days = new Date(y,m,0).getDate(), off = (first.getDay()+6)%7, sh = S.s[calM] || {}, sg = suggested(calM);
  const cells = []; for (let i=0;i<off;i++) cells.push("<span></span>");
  for (let d=1; d<=days; d++){ const k = calM+"-"+pad(d), ph = phaseOf(k), s = sh[d]||"", dn = day(k).workout?.finished;
    cells.push(`<button data-d="${d}" class="${sg.has(d)?"gym":""} ${k===TODAY?"today":""} ${dn?"done":""}" aria-label="${d}, ${D.SHIFT[s][0]||"turno non inserito"}${sg.has(d)?", palestra":""}">${ph?`<span class="dot" style="background:${D.PHASES[ph].c}"></span>`:""}${d}<small>${D.SHIFT[s][1]}</small></button>`); }
  bind(() => {
    const mv = n => { const d = new Date(y, m-1+n, 1); calM = d.getFullYear()+"-"+pad(d.getMonth()+1); render(); };
    on("pM","click",() => mv(-1)); on("nM","click",() => mv(1));
    each(".cal button", b => b.onclick = () => { const s = {...(S.s[calM]||{})}, d = b.dataset.d, k = s[d]||"", n = D.SHIFT_ORDER[(D.SHIFT_ORDER.indexOf(k)+1)%5]; if (n) s[d] = n; else delete s[d]; NM.save("s_"+calM, Object.keys(s).length ? s : null); render(); });
  });
  return `<div class="card"><div class="row sb nw"><button id="pM" aria-label="Mese precedente">‹</button><h2 style="text-transform:capitalize">${first.toLocaleDateString("it-IT",{month:"long",year:"numeric"})}</h2><button id="nM" aria-label="Mese successivo">›</button></div>
  <p class="mute">Tocca un giorno per il turno: Mattina → Pomeriggio → Intera → Libero. Il coach sceglie i giorni di palestra (${program().days} a settimana, mai due di fila se si può).</p>
  <div class="cal">${["L","M","M","G","V","S","D"].map(x => `<span class="h">${x}</span>`).join("")}${cells.join("")}</div>
  <div class="legend"><span><i style="background:var(--grad)"></i>Palestra</span>${isM()?"":Object.values(D.PHASES).map(p => `<span><i style="background:${p.c}"></i>${p.n}</span>`).join("")}<span>✓ fatto</span></div></div>`;
}

/* ---------- ALLENA: storico ---------- */
let exChart = null;
function vStorico(){
  const ss = sessions().slice().reverse(), ids = {}; sessions().forEach(s => s.ex.forEach(e => { if (e.k !== "time") ids[e.id] = e.n || exName(e.id); }));
  const sel = exChart && ids[exChart] ? exChart : Object.keys(ids)[0];
  const pts = sel ? sessions().map(s => { const e = s.ex.find(x => x.id === sel); if (!e) return null; const b = Math.max(0, ...e.sets.filter(x => x.ok && num(x.kg)).map(x => e1rm(num(x.kg), num(x.r)))); return b ? [s.date, r1(b)] : null; }).filter(Boolean) : [];
  const prs = Object.entries(ids).map(([id,n]) => [n, bestOf(id)]).filter(x => x[1]).sort((a,b) => b[1]-a[1]);
  const wk = [...Array(8)].map((_,i) => { const st = addD(weekStart(TODAY), -7*(7-i)); return [fmt(st,{day:"numeric",month:"numeric"}), sessions().filter(s => s.date >= st && s.date < addD(st,7)).reduce((a,s) => a+s.vol, 0)]; });
  bind(() => { each("[data-tms]", b => b.onclick = () => timeSheet(b.dataset.tms)); on("exSel","change",() => { exChart = $("exSel").value; render(); }); });
  return `<div class="g3"><div class="card stat" style="margin:0"><b>${sessions().length}</b><span>allenamenti</span></div><div class="card stat" style="margin:0"><b>${kfmt(totVol())}</b><span>sollevati</span></div><div class="card stat" style="margin:0"><b>${prCount()}</b><span>record</span></div></div>
  <div class="card"><h3>Volume per settimana</h3>${wk.some(x => x[1])?bars(wk, {f:kfmt}):`<p class="mute">Il grafico parte dal primo allenamento.</p>`}</div>
  ${sel?`<div class="card"><h3>Progressi per esercizio</h3><select id="exSel" style="margin:8px 0">${Object.entries(ids).map(([k,n]) => `<option value="${k}" ${k===sel?"selected":""}>${esc(n)}</option>`).join("")}</select>${lineChart(pts, {label:"Massimale stimato"})}<p class="mute">Massimale stimato (1RM): cresce quando sollevi di più o fai più ripetizioni.</p></div>`:""}
  ${prs.length?`<div class="card"><h3>Record personali</h3>${prs.map(([n,v]) => `<div class="li"><span>${esc(n)}</span><b class="gt">${r1(v).toLocaleString("it-IT")} kg</b></div>`).join("")}</div>`:""}
  <div class="card"><h3>Sessioni</h3>${ss.map(s => `<details class="li" style="display:block"><summary class="row sb"><span><b>${esc(s.name)}</b><br><span class="mute">${fmt(s.date,{weekday:"short",day:"numeric",month:"short"})}${s.dur?` · ${s.dur} min`:""}${s.cardio?` · cardio ${s.cardio} min`:""}</span></span><span style="text-align:end"><b>${kfmt(s.vol)}</b>${(s.prs||[]).length?`<br><span class="prtag">${s.prs.length} PR</span>`:""}</span></summary>
  ${s.ex.map(e => `<p style="margin:8px 0 0;font-size:14px"><b>${esc(e.n||exName(e.id))}</b><br><span class="mute">${e.sets.filter(x => x.ok).map(x => e.k==="time"?num(x.r)+" s":num(x.kg)+"×"+num(x.r)).join(" · ")}</span></p>`).join("")}${s.tm?`<button data-tms="${s.date}" style="margin-top:10px">Vedi i tempi</button>`:""}</details>`).join("") || '<p class="empty">Il primo allenamento comparirà qui.</p>'}</div>`;
}

/* ---------- CIBO ---------- */
let foodDay = TODAY, rf = "Tutte";
const MCATS = ["Colazione","Pranzo","Cena","Spuntino"];
const guessCat = () => { const h = new Date().getHours(); return h < 11 ? "Colazione" : h < 16 ? "Pranzo" : h < 19 ? "Spuntino" : "Cena"; };
function recentMeals(){ const seen = new Map(); Object.keys(S.d).sort().reverse().forEach(d => (S.d[d].meals||[]).slice().reverse().forEach(m => { const k = String(m.name).toLowerCase(); if (!seen.has(k) && seen.size < 12) seen.set(k, m); })); return [...seen.values()]; }
function addMeal(m){ const d = {...day(foodDay)}, first = !(d.meals||[]).length; d.meals = [...(d.meals||[]), {...m, ts:Date.now()}]; tracked(() => NM.save("d_"+foodDay, d)); toast(first ? "Pasto aggiunto · +5 XP" : "Pasto aggiunto"); render(); }
function vDiario(){
  const tg = kcalTarget(), meals = day(foodDay).meals || [], tot = kcalOf(foodDay), prot = protOf(foodDay), left = tg - tot, lw = lastWeight(), pt = lw ? Math.round(lw * (gaining() ? 1.8 : 1.6)) : 0;
  const week = [...Array(7)].map((_,i) => addD(foodDay, -6+i)), rm = recentMeals();
  bind(() => {
    on("fP","click",() => { foodDay = addD(foodDay,-1); render(); }); on("fN","click",() => { foodDay = addD(foodDay,1) > TODAY ? TODAY : addD(foodDay,1); render(); });
    on("mAdd","click",() => { const n = $("mN").value.trim(), k = Math.round(num($("mK").value)); if (!n || !k){ toast("Scrivi cosa e quante calorie"); return; } const p = Math.round(num($("mP").value)); addMeal({cat:$("mC").value, name:n, kcal:k, ...(p?{prot:p}:{})}); });
    each("[data-rm]", b => b.onclick = () => { const m = rm[+b.dataset.rm]; addMeal({cat:$("mC").value, name:m.name, kcal:m.kcal, ...(m.prot?{prot:m.prot}:{})}); });
    each("[data-md]", b => b.onclick = () => { const d = {...day(foodDay)}; d.meals = [...d.meals]; d.meals.splice(+b.dataset.md, 1); NM.save("d_"+foodDay, d); render(); });
    on("kC","click",() => { const a = num($("kA").value), h = num($("kH").value); if (!a || !h){ $("kO").textContent = "Inserisci età e altezza."; return; } if (!lw){ $("kO").textContent = "Prima inserisci il peso nella sezione Progressi."; return; }
      const bmr = 10*lw + 6.25*h - 5*a + (isM()?5:-161), td = bmr*num($("kAct").value), t = gaining() ? td+300 : Math.max(isM()?1500:1200, td-500);
      $("kT").value = Math.round(t/10)*10; $("kO").textContent = `Il tuo corpo consuma circa ${Math.round(td)} kcal al giorno. Per ${gaining()?"mettere massa":"dimagrire"} in modo sano: circa ${Math.round(t/10)*10} kcal. Si aggiusta guardando i progressi.`; });
    on("kS","click",() => { const t = Math.round(num($("kT").value)); if (!t){ toast("Inserisci le calorie"); return; } NM.saveProfile({kcal:t, age:$("kA").value.trim(), height:$("kH").value.trim(), act:$("kAct").value}); toast("Obiettivo salvato"); render(); });
  });
  return `<div class="card"><div class="row sb nw"><button id="fP" aria-label="Giorno prima">‹</button><h2>${foodDay===TODAY?"Oggi":fmt(foodDay,{weekday:"long",day:"numeric",month:"short"})}</h2><button id="fN" aria-label="Giorno dopo" ${foodDay>=TODAY?"disabled":""}>›</button></div>
  ${tg?`<div class="row sb" style="margin-top:14px"><span class="big">${tot.toLocaleString("it-IT")}<span class="unit">/ ${tg.toLocaleString("it-IT")} kcal</span></span></div>
  <div class="bar" style="margin:10px 0;height:14px"><i style="width:${Math.min(100,tot/tg*100)}%;${!gaining()&&left<0?"background:var(--b)":""}"></i></div>
  <p style="margin:0">${gaining()?(left>0?`Mancano <b>${left} kcal</b> per l'obiettivo massa.`:"Obiettivo raggiunto: carburante perfetto per i muscoli."):(left>=0?`Ti restano <b>${left} kcal</b>.`:`Sei sopra di ${-left} kcal: nessun dramma, domani si riparte.`)}</p>
  ${pt?`<p class="mute" style="margin-top:8px">Proteine: <b>${prot}</b> di ~${pt} g consigliati</p><div class="bar"><i style="width:${Math.min(100,prot/pt*100)}%"></i></div>`:""}`:`<p>Imposta il tuo obiettivo di calorie qui sotto: poi ogni pasto si somma da solo.</p>`}</div>
  <div class="card">${MCATS.map(c => { const ms = meals.map((m,i) => [m,i]).filter(([m]) => m.cat === c); return `<div class="li" style="display:block"><div class="row sb"><b>${c}</b><span class="mute">${ms.reduce((a,[m]) => a+num(m.kcal),0)} kcal</span></div>${ms.map(([m,i]) => `<div class="row sb nw" style="margin-top:6px"><span>${esc(m.name)}<br><span class="mute">${num(m.kcal)} kcal${m.prot?` · ${num(m.prot)} g proteine`:""}</span></span><button class="ghost" data-md="${i}" aria-label="Elimina" style="padding:0 12px">${SVGI(I.x)}</button></div>`).join("")}</div>`; }).join("")}</div>
  <div class="card"><h3>Aggiungi un pasto</h3><div class="g2"><div><label for="mC">Pasto</label><select id="mC">${MCATS.map(c => `<option ${c===guessCat()?"selected":""}>${c}</option>`).join("")}</select></div><div><label for="mK">Calorie</label><input id="mK" inputmode="numeric" placeholder="kcal"></div></div>
  <label for="mN">Cosa hai mangiato</label><input id="mN" maxlength="60" placeholder="Es. yogurt greco e frutti rossi"><label for="mP">Proteine (g, facoltativo)</label><input id="mP" inputmode="numeric">
  <button class="pri" id="mAdd" style="width:100%;margin-top:12px">Aggiungi</button>
  ${rm.length?`<label>Già mangiati: un tocco e via</label><div class="scroll">${rm.map((m,i) => `<button class="chip" data-rm="${i}">${esc(m.name)} · ${num(m.kcal)}</button>`).join("")}</div>`:""}</div>
  ${tg?`<div class="card"><h3>Ultimi 7 giorni</h3>${week.some(d => kcalOf(d))?bars(week.map(d => [pd(d).toLocaleDateString("it-IT",{weekday:"short"}), kcalOf(d)]), {target:tg})+`<p class="mute">La riga è il tuo obiettivo.</p>`:`<p class="mute">Il grafico parte dal primo pasto segnato.</p>`}</div>`:""}
  <details class="card" ${tg?"":"open"}><summary><h3>Obiettivo calorie</h3></summary>
  <label for="kT">Calorie al giorno</label><input id="kT" inputmode="numeric" value="${tg||""}"><p class="mute">Se hai un dietologo, metti il suo numero. Altrimenti calcola una stima:</p>
  <div class="g2"><div><label for="kA">Età</label><input id="kA" inputmode="numeric" value="${esc(S.p.age||"")}"></div><div><label for="kH">Altezza (cm)</label><input id="kH" inputmode="numeric" value="${esc(S.p.height||"")}"></div></div>
  <label for="kAct">Attività</label><select id="kAct">${[["1.2","Poco movimento"],["1.375","Leggera (1-3 allenamenti)"],["1.55","Moderata (3-5 allenamenti)"],["1.725","Alta (6-7 allenamenti)"]].map(([v,l]) => `<option value="${v}" ${(S.p.act||"1.375")===v?"selected":""}>${l}</option>`).join("")}</select>
  <div class="row" style="margin-top:12px"><button id="kC">Calcola stima</button><button class="pri" id="kS">Salva obiettivo</button></div><p class="mute" id="kO"></p></details>`;
}
function vRicette(){
  const cats = ["Tutte","Senza carbo","Pranzo in 10 min","Meal prep","Cena","Colazione o snack","Pasto con carbo"], tried = S.p.tried || [];
  const list = D.RECIPES.map((r,i) => [r,i]).filter(([r]) => rf === "Tutte" || (rf === "Senza carbo" ? !r.carb : r.cat === rf));
  bind(() => {
    each("[data-c]", b => b.onclick = () => { rf = b.dataset.c; render(); });
    each("[data-t]", b => b.onclick = () => { const i = +b.dataset.t, t = [...tried], k = t.indexOf(i); if (k >= 0) t.splice(k,1); else t.push(i); tracked(() => { NM.saveProfile({tried:t}); if (k < 0) addEvent(`ha provato la ricetta «${D.RECIPES[i].n}»`, "star"); }); if (k < 0) toast("+15 XP · che chef!"); render(); });
    each("[data-ar]", b => b.onclick = () => { const r = D.RECIPES[+b.dataset.ar]; foodDay = TODAY; addMeal({cat:guessCat(), name:r.n, kcal:r.kcal, prot:r.p}); });
  });
  return `<div class="hero"><h1>Piatti che sanno di qualcosa</h1><p>Niente piastra, niente vapore, verdure nascoste dove non le senti. Se segui un dietologo, valgono le sue regole su quando inserire i carboidrati.</p></div>
  <div class="card"><h3>Il piano dei giorni liberi</h3><p><b>Giorno libero 1:</b> polpette con zucchine, muffin salati, chili.<br><b>Giorno libero 2:</b> frittata al forno, burger di tacchino, pollo alla cacciatora.<br>Così ogni giorno apri il box e in 10 minuti hai mangiato bene.</p></div>
  <div class="scroll">${cats.map(c => `<button class="chip ${c===rf?"on":""}" data-c="${c}">${c}</button>`).join("")}</div>
  <div class="card">${list.map(([r,i]) => `<details class="li" style="display:block"><summary class="row sb nw"><span><b>${esc(r.n)}</b><br><span class="mute">${r.cat} · ${r.t}</span></span><span style="text-align:end;flex:none"><b>${r.kcal}</b><span class="mute"> kcal</span><br><span class="mute">${r.p} g prot.</span></span></summary>
  <ul style="padding-left:20px">${r.ing.map(x => `<li>${esc(x)}</li>`).join("")}</ul><ol style="padding-left:20px">${r.st.map(x => `<li>${esc(x)}</li>`).join("")}</ol>
  <div class="row"><button data-ar="${i}" class="pri">+ Ai pasti di oggi</button><button data-t="${i}" class="ghost">${tried.includes(i)?"Provata ✓":"L'ho provata (+15 XP)"}</button></div></details>`).join("")}<p class="mute">Calorie e proteine indicative, a porzione.</p></div>`;
}

/* ---------- PROGRESSI: corpo 3D ---------- */
let ghostSel = "last", body = null;
function snapsSorted(){ return Object.entries(S.sn).map(([k,v]) => ({k, ...v})).sort((a,b) => a.date < b.date ? -1 : 1); }
const distTxt = v => v ? (v > 0 ? "+" : "−") + Math.abs(v) : "0";
function lookCard(){
  const L = NM.LOOK, c = NM.lookOf(S.p.look, isM()?"m":"f");
  const row = (t, k, o, sw) => `<label>${t}</label><div class="scroll">${Object.entries(o).map(([v,x]) => `<button class="chip ${String(c[k])===v?"on":""}" data-lo="${k}:${v}" aria-pressed="${String(c[k])===v}">${sw && x[1] ? `<i class="dotc" style="background:${x[1]}"></i>` : ""}${x[0]}</button>`).join("")}</div>`;
  return `<details class="card" id="lookC"><summary><h3>Personalizza l'avatar</h3></summary>
  ${row("Capelli","hair",L.CUTS)}${row("Colore capelli","hairC",L.HAIRC,1)}${row("Pelle","skin",L.SKINS,1)}${isM()?row("Barba","beard",L.BEARDS):""}${row("Vestiti","fit",L.FITS,1)}</details>
  <details class="card" id="distC"><summary><h3>Dove metti i chili</h3></summary><p class="mute">A parità di peso ognuno è fatto a modo suo: sposta i cursori finché ti somiglia. Le circonferenze che hai misurato restano quelle.</p>
  ${L.PARTS.map(([k,n]) => `<div class="dist"><span>${n}</span><input type="range" min="-2" max="2" step="1" value="${+c.dist[k]||0}" data-di="${k}" aria-label="${n}"><b>${distTxt(+c.dist[k]||0)}</b></div>`).join("")}<button class="ghost" id="diR">Azzera</button></details>`;
}
function vCorpo(){
  const keys = mDates(), sn = snapsSorted(), cur = measuresAt(TODAY), g = ghostSel === "last" ? sn[sn.length-1] : sn.find(s => s.k === ghostSel);
  const lastM = keys.length ? S.m[keys[keys.length-1]] : {};
  bind(() => {
    const el = $("b3d"); if (el){ body = NM.mountBody(el, {current:cur, known:D.FIELDS.map(f => f[0]).filter(f => keys.some(k => S.m[k][f])), ghosts: g ? [{m:g.m}] : [], sex: isM()?"m":"f", look: S.p.look, height: S.p.height, colorA: getComputedStyle(document.documentElement).getPropertyValue("--a").trim(), colorB: getComputedStyle(document.documentElement).getPropertyValue("--b").trim(), ghostColor:"#ffffff"}); cleanup.push(() => body && body.dispose()); }
    each("[data-vw]", b => b.onclick = () => body && (b.dataset.vw === "spin" ? body.spin() : body.view(+b.dataset.vw)));
    each("[data-g]", b => b.onclick = () => { ghostSel = b.dataset.g; render(); });
    const lookSave = l => { NM.saveProfile({look:l}); body && body.look(l); };
    const stick = () => $("b3d").classList.toggle("stick", $("lookC").open || $("distC").open); $("lookC").ontoggle = $("distC").ontoggle = stick;
    each("[data-lo]", b => b.onclick = () => { const [k,v] = b.dataset.lo.split(":"); b.parentElement.querySelectorAll("button").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); lookSave({...NM.lookOf(S.p.look, isM()?"m":"f"), [k]:v}); });
    each("[data-di]", r => { r.oninput = () => { r.nextElementSibling.textContent = distTxt(+r.value); }; r.onchange = () => { const l = NM.lookOf(S.p.look, isM()?"m":"f"); lookSave({...l, dist:{...l.dist, [r.dataset.di]:+r.value}}); }; });
    on("diR","click",() => { each("[data-di]", r => { r.value = 0; r.nextElementSibling.textContent = distTxt(0); }); lookSave({...NM.lookOf(S.p.look, isM()?"m":"f"), dist:{}}); });
    on("snapB","click",() => { if (!keys.length){ toast("Prima inserisci le misure"); return; } const l = $("snapN").value.trim() || pd(TODAY).toLocaleDateString("it-IT",{month:"long",year:"numeric"}); const id = Date.now().toString(36);
      tracked(() => { NM.save("sn_"+id, {label:l, date:TODAY, m:cur}); addEvent(`ha salvato la silhouette «${l}»`, "star"); }); ghostSel = "last";
      NM.celebrate({icon:"star", kicker:"SILHOUETTE SALVATA", title:l, sub:"Dal prossimo mese la vedrai trasparente, sovrapposta a quella nuova."}); render(); });
    each("[data-sd]", b => b.onclick = () => { if (!b.dataset.c){ b.dataset.c = 1; b.textContent = "Conferma"; return; } NM.save("sn_"+b.dataset.sd, null); render(); });
    const md = $("mD"); md.onchange = () => { const e = S.m[md.value] || {}; D.FIELDS.forEach(([f]) => $("f_"+f).value = e[f] || ""); };
    on("saveM","click",() => { const d = md.value || TODAY, o = {}; D.FIELDS.forEach(([f]) => { const v = num($("f_"+f).value); if (v) o[f] = v; }); if (!Object.keys(o).length){ toast("Inserisci almeno una misura"); return; }
      const was = !!S.m[d]; tracked(() => { NM.save("m_"+d, {...(S.m[d]||{}), ...o}); if (!S.p.start) NM.saveProfile({start: mDates()[0]}); if (!was) addEvent("ha aggiornato le misure", "star"); }); toast(was ? "Misure aggiornate" : "+30 XP · silhouette aggiornata!"); render(); });
    each("[data-mdel]", b => b.onclick = () => { if (!b.dataset.c){ b.dataset.c = 1; b.textContent = "Conferma"; return; } NM.save("m_"+b.dataset.mdel, null); render(); });
  });
  const diff = g ? flds().filter(([f]) => f !== "peso").map(([f,l,u]) => { const d = r1(cur[f] - g.m[f]); return d ? `<div><span class="mute">${l}</span><b class="${gaining()&&["seno","braccio","coscia","polpaccio"].includes(f)?(d>0?"up":"down"):["vita","addome","fianchi"].includes(f)?(d<0?"up":"down"):""}">${d>0?"+":""}${d.toLocaleString("it-IT")} ${u}</b></div>` : ""; }).join("") : "";
  return `<div class="b3d" id="b3d"></div>
  <div class="b3d-ui"><button class="chip" data-vw="0">Fronte</button><button class="chip" data-vw="${Math.PI/2}">Lato</button><button class="chip" data-vw="${Math.PI}">Dietro</button><button class="chip" data-vw="spin">Ruota</button></div>
  <p class="mute" style="text-align:center">Trascina col dito per girarla.${g?` In trasparenza: «${esc(g.label)}».`:""}</p>
  ${lookCard()}
  <div class="card"><h3>Confronta con</h3><div class="scroll" style="margin-top:8px"><button class="chip ${ghostSel==="none"?"on":""}" data-g="none">Nessuna</button>${sn.map((s,i) => `<button class="chip ${(g&&g.k===s.k)?"on":""}" data-g="${s.k}">${esc(s.label)}</button>`).join("")}</div>
  ${diff?`<div class="diff" style="margin-top:12px">${diff}</div>`:""}
  <label for="snapN">Salva la silhouette di oggi</label><div class="row nw"><input id="snapN" maxlength="30" placeholder="${esc(pd(TODAY).toLocaleDateString("it-IT",{month:"long",year:"numeric"}))}"><button class="pri" id="snapB">Salva</button></div>
  <p class="mute">Salvala ogni mese o quando vuoi: la prossima volta comparirà trasparente sopra quella nuova.</p>
  ${sn.length?`<details><summary class="mute" style="margin-top:8px">Silhouette salvate (${sn.length})</summary>${sn.slice().reverse().map(s => `<div class="li"><span><b>${esc(s.label)}</b><br><span class="mute">${fmt(s.date)}</span></span><button class="ghost" data-sd="${s.k}">Elimina</button></div>`).join("")}</details>`:""}</div>
  <div class="card"><h3>Nuove misure</h3><p class="mute">Metro morbido, al mattino, stessi punti ogni volta. Ogni 2 settimane è perfetto.</p>
  <label for="mD">Data</label><input type="date" id="mD" value="${TODAY}" max="${TODAY}">
  <div class="g2">${flds().map(([f,l,u]) => `<div><label for="f_${f}">${l} (${u})</label><input id="f_${f}" inputmode="decimal" value="${esc(S.m[TODAY]?.[f]||"")}" placeholder="${esc(lastM[f]||"")}"></div>`).join("")}</div>
  <button class="pri" id="saveM" style="width:100%;margin-top:14px">Salva misure (+30 XP)</button>
  ${keys.length?`<details style="margin-top:10px"><summary class="mute">Storico (${keys.length})</summary>${keys.slice().reverse().map(k => `<div class="li"><span><b>${fmt(k)}</b><br><span class="mute">${flds().filter(([f]) => S.m[k][f]).map(([f,l]) => `${l} ${esc(S.m[k][f])}`).join(", ")}</span></span><button class="ghost" data-mdel="${k}">Elimina</button></div>`).join("")}</details>`:""}</div>`;
}

/* ---------- PROGRESSI: grafici ---------- */
let mSel = "vita";
function vGrafici(){
  const ws = weightStats(), wp = mDates().filter(k => S.m[k].peso).map(k => [k, num(S.m[k].peso)]);
  const mp = mDates().filter(k => S.m[k][mSel]).map(k => [k, num(S.m[k][mSel])]);
  const last30 = [...Array(30)].map((_,i) => addD(TODAY,-29+i));
  bind(() => { each("[data-ms]", b => b.onclick = () => { mSel = b.dataset.ms; render(); }); });
  return `<div class="card"><div class="row sb"><h3>Peso</h3>${ws?`<span class="pill g">${ws.lost>=0?(gaining()?"+":"−"):""}${Math.abs(ws.lost)} kg</span>`:""}</div>${ws?`<div class="g3" style="margin:10px 0"><div class="stat"><b>${ws.first}</b><span>partenza</span></div><div class="stat"><b class="gt">${ws.last}</b><span>oggi</span></div><div class="stat"><b>${ws.target}</b><span>obiettivo</span></div></div>`:""}${lineChart(wp, {target: ws?.target, label:"Peso", empty:"Inserisci il peso nella sezione Corpo 3D."})}</div>
  <div class="card"><h3>Misure</h3><div class="scroll" style="margin:8px 0">${flds().filter(f => f[0]!=="peso").map(([f,l]) => `<button class="chip ${mSel===f?"on":""}" data-ms="${f}">${l.replace(/ \(.*\)/,"")}</button>`).join("")}</div>${lineChart(mp, {label:"Misure"})}</div>
  <div class="card"><h3>Calorie · 30 giorni</h3>${kcalTarget()?lineChart(last30.filter(d => kcalOf(d)).map(d => [d, kcalOf(d)]), {target:kcalTarget(), label:"Calorie", empty:"Segna i pasti per vedere il grafico."}):'<p class="mute">Imposta l\'obiettivo nella sezione Cibo.</p>'}</div>
  <div class="card"><h3>Sonno · 14 giorni</h3>${last30.slice(-14).some(d => num(day(d).sleep?.h))?bars(last30.slice(-14).map(d => [fmt(d,{day:"numeric",month:"numeric"}), num(day(d).sleep?.h)]), {target:sleepTarget(), f:v => v+" h"}):`<p class="mute">Segna le ore di sonno nella pagina Oggi.</p>`}</div>
  <div class="card"><h3>Acqua · 14 giorni</h3>${last30.slice(-14).some(d => waterOf(d))?bars(last30.slice(-14).map(d => [fmt(d,{day:"numeric",month:"numeric"}), waterOf(d)]), {target:waterTarget(), f:v => r1(v/1000)+" L"}):`<p class="mute">Segna i bicchieri nella pagina Oggi.</p>`}</div>
  <div class="card"><h3>Umore ed energia · 14 giorni</h3>${lineChart(last30.slice(-14).filter(d => day(d).mood).map(d => [d, day(d).mood]), {label:"Umore", empty:"Fai il check-in nella pagina Oggi."})}</div>`;
}

/* ---------- PROGRESSI: report ---------- */
function weekStart(d){ return addD(d, -((pd(d).getDay()+6)%7)); }
function weekStats(from, to){
  const days = []; for (let d = from; d <= to; d = addD(d,1)) days.push(d);
  const ss = sessions().filter(s => s.date >= from && s.date <= to), kd = days.filter(d => kcalOf(d)), sl = days.filter(d => day(d).sleep), wm = mDates().filter(k => k >= from && k <= to);
  const before = mDates().filter(k => k < from && S.m[k].peso), wIn = wm.filter(k => S.m[k].peso);
  return {days:days.length, sessions:ss.length, vol:ss.reduce((a,s) => a+s.vol, 0), prs:ss.reduce((a,s) => a+(s.prs||[]).length, 0), cardio:ss.reduce((a,s) => a+s.cardio, 0),
    plan:days.filter(isGymDay).length, kcalAvg:kd.length?Math.round(kd.reduce((a,d) => a+kcalOf(d),0)/kd.length):0, kcalIn:kd.filter(d => kcalTarget() && (gaining()?kcalOf(d)>=kcalTarget():kcalOf(d)<=kcalTarget())).length, kcalDays:kd.length,
    sleepAvg:sl.length?r1(sl.reduce((a,d) => a+num(day(d).sleep.h),0)/sl.length):0, waterOk:days.filter(d => waterOf(d) >= waterTarget()).length, moodAvg:(() => { const m = days.filter(d => day(d).mood); return m.length ? r1(m.reduce((a,d) => a+day(d).mood,0)/m.length) : 0; })(),
    wDelta: wIn.length && (before.length || wIn.length > 1) ? r1(num(S.m[wIn[wIn.length-1]].peso) - num(S.m[before.length ? before[before.length-1] : wIn[0]].peso)) : null};
}
function score(s){ let p = 0, t = 0; const add = (v, w) => { p += Math.min(1, v)*w; t += w; };
  add(s.plan ? s.sessions/s.plan : (s.sessions ? 1 : 0), 4); if (kcalTarget()) add(s.kcalDays ? s.kcalIn/Math.max(s.kcalDays, s.days*.6) : 0, 2); add(s.waterOk/s.days, 1.5); add(s.sleepAvg/sleepTarget(), 1.5); add(s.prs ? 1 : .5, 1); return r1(p/t*10); }
let repMode = "w", repOff = 0;
function vReport(){
  let from, to, label, pfrom, pto;
  if (repMode === "w"){ from = addD(weekStart(TODAY), -7*repOff); to = addD(from, 6); pfrom = addD(from,-7); pto = addD(from,-1); label = `${fmt(from)} – ${fmt(to)}`; }
  else { const d = pd(TODAY); d.setDate(1); d.setMonth(d.getMonth()-repOff); from = ds(d); const e = new Date(d.getFullYear(), d.getMonth()+1, 0); to = ds(e); const p = new Date(d.getFullYear(), d.getMonth()-1, 1); pfrom = ds(p); pto = addD(from,-1); label = d.toLocaleDateString("it-IT",{month:"long",year:"numeric"}); }
  if (to > TODAY) to = TODAY;
  const s = weekStats(from, to), p = weekStats(pfrom, pto), sc = score(s);
  const dl = (a, b, f = v => v, inv) => { if (!b) return ""; const d = a - b; if (!d) return `<span class="delta mute">come prima</span>`; const good = inv ? d < 0 : d > 0; return `<span class="delta ${good?"up":"down"}">${d>0?"▲":"▼"} ${f(Math.abs(d))}</span>`; };
  const verdict = sc >= 8.5 ? "Settimana da campione. No mercy, davvero." : sc >= 7 ? "Ottimo lavoro: costanza da vero atleta." : sc >= 5 ? "Buona base: il prossimo passo è non saltare gli allenamenti previsti." : "Si riparte: scegli un obiettivo piccolo per i prossimi giorni e centralo.";
  const tip = s.sleepAvg && s.sleepAvg < 6.5 ? "Coach: il sonno è il tuo punto debole. Prova ad andare a letto 30 minuti prima." : s.waterOk < s.days/2 ? "Coach: più acqua. Tieni una bottiglia sempre a vista." : kcalTarget() && s.kcalDays && s.kcalIn < s.kcalDays*.6 ? "Coach: le calorie sono il prossimo passo. Prepara i pasti nei giorni liberi." : s.sessions < (s.plan||program().days) ? "Coach: un allenamento in più fa la differenza. Bloccalo in calendario." : "Coach: tutto in ordine. Prova ad aumentare i carichi dove il coach te lo suggerisce.";
  const none = !s.sessions && !s.sleepAvg && !s.waterOk && !s.kcalDays && !s.moodAvg && s.wDelta == null;
  bind(() => { each("[data-rm]", b => b.onclick = () => { repMode = b.dataset.rm; repOff = 0; render(); }); on("rP","click",() => { repOff++; render(); }); on("rN","click",() => { repOff = Math.max(0, repOff-1); render(); });
    on("rShare","click",() => { addEvent(`ha condiviso il report: ${repMode==="w"?"settimana":"mese"} da ${sc}/10 · ${s.sessions} allenamenti · ${kfmt(s.vol)}`, "trophy", {kind:"r"}); toast("Condiviso in bacheca"); }); });
  return `<div class="row sb nw"><div class="scroll"><button class="chip ${repMode==="w"?"on":""}" data-rm="w">Settimana</button><button class="chip ${repMode==="m"?"on":""}" data-rm="m">Mese</button></div><div class="row nw"><button id="rP" aria-label="Precedente">‹</button><button id="rN" aria-label="Successivo" ${repOff?"":"disabled"}>›</button></div></div>
  <p class="mute" style="text-transform:capitalize;margin:10px 0 0">${label}</p>
  ${none?`<div class="card" style="text-align:center;padding:28px 18px"><h3>Ancora niente da valutare</h3><p class="mute">Segna un allenamento, il sonno, l'acqua o i pasti: il voto arriva da solo.</p></div>`:`<div class="story" style="margin-top:8px">
  <div><span class="pill" style="background:rgba(255,255,255,.2)">Il voto del coach</span><div><div class="huge">${sc.toLocaleString("it-IT")}<span style="font-size:24px">/10</span></div><p style="font-size:18px;font-weight:700">${verdict}</p></div><p style="opacity:.9">${tip}</p></div>
  <div><span class="pill">Allenamento</span><div class="g2"><div class="stat"><b class="gt" style="font-size:38px">${s.sessions}</b><span>allenamenti${s.plan?` su ${s.plan}`:""}</span> ${dl(s.sessions,p.sessions,v=>v)}</div><div class="stat"><b style="font-size:28px">${kfmt(s.vol)}</b><span>volume</span> ${dl(s.vol,p.vol,kfmt)}</div><div class="stat"><b>${s.prs}</b><span>record</span></div><div class="stat"><b>${s.cardio}</b><span>min cardio</span></div></div><span></span></div>
  <div><span class="pill" style="background:rgba(255,255,255,.2)">Corpo</span><div><div class="huge">${s.wDelta==null?"–":(s.wDelta>0?"+":"")+s.wDelta.toLocaleString("it-IT")}<span style="font-size:24px"> kg</span></div><p>${s.wDelta==null?"Pesati almeno una volta in questo periodo per vedere la variazione.":(gaining()?(s.wDelta>0?"Stai crescendo: massa in arrivo.":"Peso stabile: spingi un po' sulle calorie."):(s.wDelta<0?"Giù: la strada è quella giusta.":"Fermo o su: guarda anche le misure, spesso scendono prima."))}</p></div><span></span></div>
  <div><span class="pill">Recupero e cibo</span><div class="g2"><div class="stat"><b>${s.sleepAvg||"–"}</b><span>ore di sonno medie</span> ${dl(s.sleepAvg,p.sleepAvg,r1)}</div><div class="stat"><b>${s.waterOk}/${s.days}</b><span>giorni di acqua completa</span></div><div class="stat"><b>${s.kcalAvg||"–"}</b><span>kcal medie</span></div><div class="stat"><b>${s.kcalDays?s.kcalIn+"/"+s.kcalDays:"–"}</b><span>giorni nell'obiettivo</span></div><div class="stat"><b>${s.moodAvg?D.MOODS[Math.round(s.moodAvg)-1]:"–"}</b><span>umore medio</span></div></div><span></span></div>
  </div><p class="mute" style="text-align:center">Scorri le card →</p>
  <button class="pri" id="rShare" style="width:100%">Condividi in bacheca</button>`}`;
}

/* ---------- PROGRESSI: foto ---------- */
let cmpSel = [];
async function compress(file){
  const img = await createImageBitmap(file).catch(() => null);
  if (!img) return file;
  const m = 1280, sc = Math.min(1, m / Math.max(img.width, img.height)), c = document.createElement("canvas");
  c.width = Math.round(img.width*sc); c.height = Math.round(img.height*sc); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return await new Promise(r => c.toBlob(r, "image/jpeg", .82));
}
function vFoto(){
  const ph = Object.entries(S.ph).map(([k,v]) => ({k, ...v})).sort((a,b) => a.date < b.date ? -1 : 1), a = ph.find(p => p.k === cmpSel[0]) || ph[0], b = ph.find(p => p.k === cmpSel[1]) || ph[ph.length-1];
  bind(() => {
    on("phIn","change",async () => { const f = $("phIn").files[0]; if (!f) return; if (!NM.assets){ toast("Le foto si caricano solo con l'app sincronizzata e il permesso di modifica"); return; }
      $("phSt").textContent = "Carico la foto…";
      try{ const bl = await compress(f), r = await NM.assets.upload(bl); const id = Date.now().toString(36);
        tracked(() => { NM.save("ph_"+id, {id:r.id, url:r.url, date:$("phD").value||TODAY}); addEvent("ha aggiunto una foto progressi", "star", share("foto")?{photo:r.url}:{}); }); toast("Foto salvata · +10 XP"); render(); }
      catch(e){ $("phSt").textContent = (e && e.message) || "Caricamento non riuscito, riprova."; } });
    each("[data-ph]", el => el.onclick = () => { const k = el.dataset.ph; cmpSel = cmpSel.includes(k) ? cmpSel.filter(x => x !== k) : [...cmpSel, k].slice(-2); render(); });
    on("phDel","click",() => { const b = $("phDel"); if (!b.dataset.c){ b.dataset.c = 1; b.textContent = "Tocca ancora per eliminare l'ultima selezionata"; return; } const k = cmpSel[cmpSel.length-1]; if (k){ const p = S.ph[k]; NM.save("ph_"+k, null); if (p && p.id && NM.assets) NM.assets.delete(p.id).catch(() => {}); cmpSel = cmpSel.filter(x => x !== k); render(); } });
    const c = $("cmp"); if (c){ const set = x => { const r = c.getBoundingClientRect(), p = Math.max(0, Math.min(1, (x - r.left)/r.width)); c.querySelector(".top2").style.clipPath = `inset(0 0 0 ${p*100}%)`; c.querySelector(".hand").style.left = p*100 + "%"; };
      c.onpointerdown = e => { c.setPointerCapture(e.pointerId); set(e.clientX); c.onpointermove = ev => set(ev.clientX); }; c.onpointerup = () => { c.onpointermove = null; }; }
  });
  if (!NM.assets && !ph.length) return offCard("Foto progressi", "Qui confronterai le tue foto, prima e dopo. Intanto puoi tenerle nella galleria del telefono: stessa luce, stessa posa, stessa ora.");
  return `<div class="card"><h3>Aggiungi una foto</h3><p class="mute">Stessa luce, stessa posa, stessa ora: così il confronto è onesto. ${share("foto")?"Il tuo partner le vede nel tuo profilo.":"Sono visibili solo a te."}</p>
  <div class="g2"><div><label for="phD">Data</label><input type="date" id="phD" value="${TODAY}" max="${TODAY}"></div><div><label for="phIn">Foto</label><label class="pri" style="display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;border-radius:14px;background:var(--grad);color:var(--on);margin:0;font-size:15px;cursor:pointer">${SVGI(I.cam).replace("<svg",'<svg style="width:20px;height:20px"')} Scegli<input type="file" id="phIn" accept="image/*" style="display:none"></label></div></div><p class="mute" id="phSt"></p></div>
  ${ph.length>1&&a&&b&&a!==b?`<div class="card"><h3>Prima e dopo</h3><p class="mute">Trascina la linea. Tocca le foto sotto per sceglierne due.</p><div class="cmp" id="cmp"><img src="${esc(a.url)}" alt="Prima"><img class="top2" src="${esc(b.url)}" alt="Dopo"><div class="hand"></div><span class="lb" style="left:10px">${fmt(a.date)}</span><span class="lb" style="right:10px">${fmt(b.date)}</span></div></div>`:""}
  <div class="card"><div class="row sb"><h3>Le tue foto</h3>${cmpSel.length?`<button class="ghost" id="phDel">Elimina</button>`:""}</div><div class="photos" style="margin-top:10px">${ph.slice().reverse().map(p => `<button data-ph="${p.k}" class="${cmpSel.includes(p.k)?"sel":""}"><img src="${esc(p.url)}" alt="Foto del ${fmt(p.date)}" loading="lazy"><span>${fmt(p.date)}</span></button>`).join("") || '<p class="empty" style="grid-column:1/-1">Ancora nessuna foto.</p>'}</div></div>`;
}

/* ---------- PROGRESSI: medaglie ---------- */
function vMedaglie(){
  const BL = BADGES.filter(b => NM.db || (b[0] !== "Squadra" && b[0] !== "Click")); /* senza database non si possono vincere */
  const L = lvl(), got = new Set(gotBadges());
  return `<div class="hero"><p style="margin:0;font-weight:800">Livello ${L.i+1}</p><h1>${esc(L.n)}</h1><div class="bar" style="margin-top:12px;background:rgba(0,0,0,.2)"><i style="width:${L.pct}%;background:#fff"></i></div><p>${L.x} XP · mancano ${L.next} XP</p></div>
  <div class="card"><h3>Medaglie · ${got.size}/${BL.length}</h3><div class="badges" style="margin-top:12px">${BL.map(b => { const n = G(b[0]), g = got.has(n); return `<div class="badge ${g?"got":""}">${NM.ICON(b[2])}${esc(n)}<small>${esc(b[1])}</small></div>`; }).join("")}</div></div>
  ${xpParts().some(x => x[1])?`<div class="card"><h3>Da dove arrivano i tuoi XP</h3>${bars(xpParts().filter(x => x[1]), {f:v => v+" XP", w:78})}</div>`:""}`;
}

/* ---------- COPPIA ---------- */
let pSel = null, pBody = null;
const partner = () => { const os = others(); return os.find(([id]) => id === pSel) || os[0]; };
function invite(){ return `<div class="card"><h3>Collega il tuo partner</h3><ol style="padding-left:20px"><li>Apri il menu <b>Condividi</b> di questa app su Claude.</li><li>Invitalo con la sua email e il permesso di <b>modificare</b>: serve per salvare i suoi dati.</li><li>Lui apre il link dal suo account Claude e crea il profilo. Comparirà qui.</li></ol><p class="mute">Se apre il link pubblico senza invito, i suoi dati restano solo sul suo telefono.</p></div>`; }
function vProfilo(){
  const os = others(); if (!NM.db) return offCard("Il profilo del partner", "Qui vedrete livello, allenamenti, record e silhouette l'uno dell'altra."); if (!os.length) return invite();
  const [pid, p] = partner(), pal = D.PALS[p.pal] || D.PALS.aurora, days = Math.max(0, Math.ceil((pd(p.goalDate||"2027-08-01") - pd(TODAY))/864e5));
  const lastM = (p.meas||[])[(p.meas||[]).length-1], snaps = p.snaps || [], gh = snaps[snaps.length-1];
  const k7 = (p.kcal||[]).filter(x => x[0] > addD(TODAY,-7));
  bind(() => {
    each("[data-ps]", b => b.onclick = () => { pSel = b.dataset.ps; render(); });
    const el = $("pb3d"); if (el && lastM){ const def = D.DEF[p.sex==="m"?"m":"f"]; pBody = NM.mountBody(el, {current:{...def, ...lastM}, ghosts: gh ? [{m:gh.m}] : [], sex:p.sex, look:p.look, height:p.height, colorA:pal.a, colorB:pal.b}); cleanup.push(() => pBody && pBody.dispose()); }
    on("pCheer","click",() => sendCheer(pid, $("pCh").value)); each("[data-ch]", b => b.onclick = () => sendCheer(pid, b.dataset.ch));
  });
  return `${os.length>1?`<div class="scroll">${os.map(([i,v]) => `<button class="chip ${i===pid?"on":""}" data-ps="${esc(i)}">${esc(v.name)}</button>`).join("")}</div>`:""}
  <div class="prof" style="background:linear-gradient(135deg,${pal.a},${pal.b})"><div class="row nw"><div class="ava">${(p.photos||[]).length?`<img src="${esc(p.photos[p.photos.length-1].url)}" alt="">`:esc(p.name[0].toUpperCase())}</div><div><h1 style="font-size:28px">${esc(p.name)}</h1><p style="margin:2px 0 0;opacity:.9">Livello ${+p.level||1} · ${esc(p.levelName||"")} · ${+p.xp||0} XP</p></div></div>
  <div class="g4" style="margin-top:16px;text-align:center"><div class="stat"><b>${+p.workouts||0}</b><span style="color:inherit;opacity:.85">allenam.</span></div><div class="stat"><b>${+p.streak||0}</b><span style="color:inherit;opacity:.85">di fila</span></div><div class="stat"><b>${(p.badges||[]).length}</b><span style="color:inherit;opacity:.85">medaglie</span></div><div class="stat"><b>${days}</b><span style="color:inherit;opacity:.85">al traguardo</span></div></div></div>
  <div class="card"><h3>Manda una spinta</h3><div class="scroll" style="margin-top:8px">${["Forza, ce la fai!",isM()?"Fiero di te!":"Fiera di te!","Palestra insieme oggi?","Che record!","Stasera cucino io sano"].map(t => `<button class="chip" data-ch="${esc(t)}">${esc(t)}</button>`).join("")}</div><div class="row nw" style="margin-top:8px"><input id="pCh" maxlength="100" placeholder="O scrivi tu"><button class="pri" id="pCheer">Invia</button></div></div>
  ${p.prog!=null?`<div class="card"><div class="row sb"><h3>Obiettivo</h3><span class="pill g">${+p.prog} / ${+p.goal} kg</span></div><div class="bar" style="margin:10px 0"><i style="width:${Math.min(100,Math.max(0,p.prog/p.goal*100))}%"></i></div>${(p.weights||[]).length>1?lineChart(p.weights, {label:"Peso del partner"}):""}</div>`:""}
  ${lastM?`<div class="card"><h3>Silhouette 3D</h3><p class="mute">${gh?`In trasparenza: «${esc(gh.label)}»`:"Quando salverà una silhouette, la vedrai in trasparenza."}</p><div class="b3d" id="pb3d" style="height:400px"></div></div>`:""}
  ${(p.photos||[]).length?`<div class="card"><h3>Foto progressi</h3><div class="photos" style="margin-top:10px">${p.photos.slice().reverse().map(f => `<button><img src="${esc(f.url)}" alt="Foto del ${esc(f.d)}" loading="lazy"><span>${fmt(f.d)}</span></button>`).join("")}</div></div>`:""}
  ${(p.prs||[]).length?`<div class="card"><h3>Record personali</h3>${p.prs.slice(0,8).map(r => `<div class="li"><span>${esc(r[0])}<br><span class="mute">${+r[1]} kg × ${+r[2]} · ${fmt(r[4])}</span></span><b class="gt">${(+r[3]).toLocaleString("it-IT")} kg</b></div>`).join("")}</div>`:""}
  <div class="card"><h3>Ultimi allenamenti</h3>${(p.sessions||[]).slice().reverse().slice(0,8).map(s => `<details class="li" style="display:block"><summary class="row sb"><span><b>${esc(s.n)}</b><br><span class="mute">${fmt(s.d,{weekday:"short",day:"numeric",month:"short"})}${s.dur?` · ${+s.dur} min`:""}</span></span><span><b>${kfmt(+s.vol||0)}</b>${(s.prs||[]).length?` <span class="prtag">${s.prs.length} PR</span>`:""}</span></summary>${(s.ex||[]).map(e => `<p style="margin:6px 0 0;font-size:14px"><b>${esc(e[0])}</b><br><span class="mute">${esc(e[1])}</span></p>`).join("")}</details>`).join("") || '<p class="empty">Ancora nessun allenamento.</p>'}</div>
  ${p.kcalT?`<div class="card"><h3>Calorie · ultimi 7 giorni</h3>${bars([...Array(7)].map((_,i) => { const d = addD(TODAY,-6+i), r = (p.kcal||[]).find(x => x[0]===d); return [pd(d).toLocaleDateString("it-IT",{weekday:"short"}), r?+r[1]:0]; }), {target:+p.kcalT})}<p class="mute">Obiettivo: ${+p.kcalT} kcal · ${k7.length} giorni segnati</p></div>`:""}
  <div class="card"><h3>Acqua e sonno · 7 giorni</h3><div class="g2"><div class="stat"><b>${(() => { const w = (p.water||[]).filter(x => x[0] > addD(TODAY,-7)); return w.length ? r1(w.reduce((a,x) => a+x[1],0)/w.length/1000) + " L" : "–"; })()}</b><span>acqua media</span></div><div class="stat"><b>${(() => { const s = (p.sleep||[]).filter(x => x[0] > addD(TODAY,-7)); return s.length ? r1(s.reduce((a,x) => a+x[1],0)/s.length) + " h" : "–"; })()}</b><span>sonno medio</span></div></div></div>
  ${(p.badges||[]).length?`<div class="card"><h3>Medaglie</h3><div class="badges" style="margin-top:10px">${p.badges.map(n => { const b = BADGES.find(x => G(x[0]).replace(/[ao]$/,"") === String(n).replace(/[ao]$/,"")); return `<div class="badge got">${NM.ICON(b?b[2]:"star")}${esc(n)}</div>`; }).join("")}</div></div>`:""}`;
}
function sendCheer(to, t){ t = String(t||"").trim().slice(0,100); if (!t) return; NM.saveProfile({cheers:[...(S.p.cheers||[]), {ts:Date.now(), to, txt:t}].slice(-30)}); toast("Spinta inviata!"); render(); }
function allPosts(){
  const me = [NM.me || "me", {name:S.p.name, feed:S.p.feed||[], cheers:S.p.cheers||[], likes:S.p.likes||[], comments:S.p.comments||[], pal:S.p.pal}];
  const us = [me, ...others()], names = Object.fromEntries(us.map(([i,v]) => [i, v.name]));
  const likes = {}, cm = {};
  us.forEach(([i,v]) => { (v.likes||[]).forEach(k => (likes[k] = likes[k] || []).push(i)); (v.comments||[]).forEach(c => (cm[c.on] = cm[c.on] || []).push({...c, who:i, name:v.name})); });
  const posts = us.flatMap(([i,v]) => [...(v.feed||[]).map(e => ({key:i+":"+e.ts, who:i, name:v.name, pal:v.pal, ts:+e.ts, txt:e.txt, ic:e.ic, photo:e.photo, post:e.kind==="post"})), ...(v.cheers||[]).map(c => ({key:i+":c"+c.ts, who:i, name:v.name, pal:v.pal, ts:+c.ts, txt:`→ ${names[c.to]||""}: “${c.txt}”`, cheer:1}))]);
  return posts.sort((a,b) => b.ts - a.ts).slice(0,60).map(p => ({...p, likes:likes[p.key]||[], cm:(cm[p.key]||[]).sort((a,b) => a.ts-b.ts)}));
}
function vBacheca(){
  const ps = allPosts(), me = NM.me || "me";
  bind(() => {
    on("postB","click",() => { const t = $("postT").value.trim().slice(0,400); if (!t) return; addEvent(t, "star", {kind:"post"}); $("postT").value = ""; render(); });
    each("[data-lk]", b => b.onclick = () => { const k = b.dataset.lk, l = [...(S.p.likes||[])], i = l.indexOf(k); if (i >= 0) l.splice(i,1); else { l.push(k); if (navigator.vibrate) try{ navigator.vibrate(12); }catch(e){} } NM.saveProfile({likes:l.slice(-300)}); render(); });
    each("[data-cm]", f => f.onsubmit = e => { e.preventDefault(); const i = f.querySelector("input"), t = i.value.trim().slice(0,200); if (!t) return; NM.saveProfile({comments:[...(S.p.comments||[]), {ts:Date.now(), on:f.dataset.cm, txt:t}].slice(-150)}); render(); });
  });
  return `${NM.db?"":`<p class="mute" style="margin:4px 4px 0">Per ora la vedi solo tu: il partner comparirà quando ci sarà un database online.</p>`}<div class="card"><textarea id="postT" rows="2" maxlength="400" placeholder="Scrivi qualcosa: com'è andata oggi?"></textarea><button class="pri" id="postB" style="width:100%;margin-top:8px">Pubblica in bacheca</button></div>
  ${ps.map(p => { const pal = D.PALS[p.pal] || D.PALS.aurora, liked = p.likes.includes(me);
    return `<article class="post"><div class="who"><div class="ava" style="background:linear-gradient(135deg,${pal.a},${pal.b})">${esc((p.name||"?")[0].toUpperCase())}</div><div style="flex:1"><b>${esc(p.name)}</b> <span class="mute">· ${new Date(p.ts).toLocaleString("it-IT",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}</span></div>${p.ic&&!p.post?`<span style="width:26px;color:var(--a)">${NM.ICON(p.ic)}</span>`:""}</div>
    <p style="margin:10px 0 0;${p.post?"font-size:18px;font-weight:600":""}${p.cheer?";font-weight:800":""}">${p.post||p.cheer?"":"<span class=\"mute\">"+esc(p.name)+"</span> "}${esc(p.txt)}</p>
    ${p.photo && /^(https:|\/_blob\/)/.test(p.photo)?`<img src="${esc(p.photo)}" alt="" style="width:100%;border-radius:14px;margin-top:10px;max-height:420px;object-fit:cover">`:""}
    <div class="acts"><button class="${liked?"on":""}" data-lk="${esc(p.key)}" aria-label="Mi piace">${SVGI(I.heart).replace("<svg",`<svg style="width:18px;height:18px;vertical-align:-3px;${liked?"fill:var(--a)":""}"`)} ${p.likes.length||""}</button>${p.cm.length?`<span class="mute" style="align-self:center">${p.cm.length} commenti</span>`:""}</div>
    ${p.cm.map(c => `<div class="cmt"><b>${esc(c.name)}</b> ${esc(c.txt)}</div>`).join("")}
    <form data-cm="${esc(p.key)}" class="row nw" style="margin-top:8px"><input maxlength="200" placeholder="Commenta…" aria-label="Commento"><button type="submit">Invia</button></form></article>`; }).join("") || '<p class="empty">La bacheca si riempie con allenamenti, record e post.</p>'}`;
}
let chatDraft = "";
function allMsgs(){ const n = {}; Object.entries(NM.C).forEach(([i,v]) => n[i] = v.name); return [...others().flatMap(([i,v]) => (v.msgs||[]).map(m => ({...m, ts:+m.ts, who:i, name:n[i]}))), ...(S.p.msgs||[]).map(m => ({...m, who:"me"}))].sort((a,b) => a.ts-b.ts).slice(-200); }
function renderChat(){ const el = $("chatL"); if (!el) return; el.innerHTML = allMsgs().map(m => `<div class="bub ${m.who==="me"?"mine":""}">${m.who==="me"?"":`<b>${esc(m.name)}</b><br>`}${esc(m.txt)}<small>${new Date(m.ts).toLocaleString("it-IT",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}</small></div>`).join("") || '<p class="empty">Ancora nessun messaggio. Rompi il ghiaccio!</p>'; el.scrollTop = el.scrollHeight; setRead(); renderTabs(); }
function vChat(){
  if (!NM.db) return offCard("La vostra chat", "Qui vi scriverete senza uscire dall'app.");
  bind(() => { renderChat(); const t = $("chatT"); t.value = chatDraft;
    t.oninput = () => { chatDraft = t.value; t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, 140) + "px"; };
    const send = () => { const x = t.value.trim().slice(0,500); if (!x) return; t.value = ""; chatDraft = ""; NM.saveProfile({msgs:[...(S.p.msgs||[]), {ts:Date.now(), txt:x}].slice(-200)}); renderChat(); t.focus(); };
    on("chatS","click",send); t.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey && matchMedia("(pointer:fine)").matches){ e.preventDefault(); send(); } }; });
  return `<div class="card"><div class="chat" id="chatL"></div><div class="row nw" style="margin-top:10px;align-items:flex-end"><textarea id="chatT" rows="1" maxlength="500" placeholder="Scrivi un messaggio…" style="resize:none"></textarea><button class="pri" id="chatS">Invia</button></div></div>`;
}
function vSfida(){
  const os = others(); if (!NM.db) return offCard("La sfida della settimana", "Allenamenti, volume, passi, acqua e sonno: chi vince ogni settimana."); if (!os.length) return invite();
  const [, p] = partner(), from = weekStart(TODAY), mine = weekStats(from, TODAY);
  const ps = (p.sessions||[]).filter(s => s.d >= from), pw = (p.water||[]).filter(x => x[0] >= from), psl = (p.sleep||[]).filter(x => x[0] >= from), pst = (p.steps||[]).filter(x => x[0] >= from), pk = (p.kcal||[]).filter(x => x[0] >= from);
  const myst = [...Array(7)].map((_,i) => addD(from,i)).filter(d => d <= TODAY).reduce((a,d) => a + num(day(d).steps), 0);
  const rows = [["Allenamenti", mine.sessions, ps.length], ["Volume (kg)", Math.round(mine.vol), ps.reduce((a,s) => a + (+s.vol||0), 0)], ["Record", mine.prs, ps.reduce((a,s) => a + (s.prs||[]).length, 0)], ["Minuti cardio", mine.cardio, ps.reduce((a,s) => a + (+s.c||0), 0)],
    ["Giorni acqua completa", mine.waterOk, pw.filter(x => x[1] >= (+p.waterT||2000)).length], ["Sonno medio (h)", mine.sleepAvg, psl.length ? r1(psl.reduce((a,x) => a+x[1],0)/psl.length) : 0], ["Passi", myst, pst.reduce((a,x) => a+x[1],0)], ["Giorni di pasti segnati", mine.kcalDays, pk.length]];
  let w1 = 0, w2 = 0; rows.forEach(r => { if (r[1] > r[2]) w1++; else if (r[2] > r[1]) w2++; });
  const mon = TODAY.slice(0,7), cd = sessions().filter(s => s.date.startsWith(mon)).length + (p.month === mon ? (p.sessions||[]).filter(s => s.d.startsWith(mon)).length : 0), cp = suggested(mon).size + (p.month === mon ? +p.monthPlan||0 : 0);
  return `<div class="hero"><p style="margin:0;font-weight:800">Sfida della settimana</p><div class="row sb nw" style="margin-top:8px"><div><div class="big">${w1}</div><b>${esc(S.p.name||"Tu")}</b></div><b style="font-size:20px">VS</b><div style="text-align:end"><div class="big">${w2}</div><b>${esc(p.name)}</b></div></div><p>${w1>w2?G("Sei in vantaggio: non mollare."):w2>w1?"Sei sotto: hai ancora tempo per ribaltarla.":"Parità perfetta. Chi la spunta?"}</p></div>
  <div class="card">${rows.map(([l,a,b]) => `<div class="vs"><b class="l ${a>b?"win":""}">${(+a).toLocaleString("it-IT")}</b><span class="m">${l}</span><b class="r ${b>a?"win":""}">${(+b).toLocaleString("it-IT")}</b></div>`).join("")}</div>
  <div class="card"><h3>Obiettivo di coppia del mese</h3><p class="mute">Allenamenti fatti insieme, sui giorni previsti da tutti e due.</p><div class="row sb"><span class="big">${cd}<span class="unit">/ ${cp||"–"}</span></span><span class="pill ${cp&&cd>=cp?"g":""}">${cp&&cd>=cp?"Missione compiuta!":"Forza squadra"}</span></div><div class="bar" style="margin-top:10px"><i style="width:${cp?Math.min(100,cd/cp*100):0}%"></i></div></div>`;
}

/* ---------- impostazioni ---------- */
function openSettings(first){
  if (document.querySelector(".sheet")) return;
  const P = S.p, sh = document.createElement("div"); sh.className = "sheet";
  const opt = (v, cur, l) => `<option value="${v}" ${cur===v?"selected":""}>${l}</option>`;
  let pal = D.PALS[P.pal] ? P.pal : (OLDPAL[P.pal] || "aurora"), mode = P.mode || "dark";
  sh.innerHTML = `<div class="card" role="dialog" aria-label="Impostazioni">${first?'<img class="logo1" src="icons/logo.webp" alt="NO MERCY" width="720" height="661">':""}<div class="row sb"><h2>${first?"Crea il tuo profilo":"Profilo e impostazioni"}</h2>${first?"":'<button id="xS">Chiudi</button>'}</div>
  ${first?'<p class="mute">Due minuti per creare il profilo: schede, misure, testi e coach si adattano a te.</p>':""}
  ${first?"":'<button id="sGuide" class="pri" type="button" style="width:100%;margin-top:14px">Guida e tutorial</button>'}
  <label for="sName">Nome</label><input id="sName" maxlength="24" value="${esc(P.name||"")}" autocomplete="given-name">
  <label>Sesso</label><div class="g2" id="sSex"><button type="button" data-x="f" class="${P.sex==="f"||(!first&&P.sex!=="m")?"pri":""}">Donna</button><button type="button" data-x="m" class="${P.sex==="m"?"pri":""}">Uomo</button></div>
  <p class="mute">Cambia misure (seno o torace), ciclo, silhouette, schede consigliate e testi.</p>
  <div class="g2"><div><label for="sH">Altezza (cm)</label><input id="sH" inputmode="numeric" value="${esc(P.height||"")}"></div><div><label for="sAge">Età</label><input id="sAge" inputmode="numeric" value="${esc(P.age||"")}"></div></div>
  <label for="sType">Obiettivo</label><select id="sType">${opt("perdere",P.goalType||"perdere","Perdere peso e tonificare")}${opt("aumentare",P.goalType,"Mettere massa muscolare")}</select>
  <div class="g2"><div><label for="sGoal">Quanti kg</label><input id="sGoal" inputmode="decimal" value="${esc(P.goal||15)}"></div><div><label for="sGD">Entro il</label><input type="date" id="sGD" value="${esc(goalDate())}"></div></div>
  <label for="sFocus">Schede con più lavoro su</label><select id="sFocus">${opt("basso",focus(),"Glutei, fianchi e gambe")}${opt("alto",focus(),"Petto, spalle e schiena")}</select>
  <div class="g2"><div><label for="sStart">Inizio programma</label><input type="date" id="sStart" value="${esc(startDate())}"></div><div><label for="sLvl">Livello</label><select id="sLvl"><option value="">Auto (${autoLevel()})</option>${[1,2,3].map(l => `<option value="${l}" ${P.level==l?"selected":""}>Livello ${l}</option>`).join("")}</select></div></div>
  <div id="cyc"><h3 style="margin-top:18px">Ciclo</h3><label for="sCyc">Primo giorno dell'ultimo ciclo</label><input type="date" id="sCyc" value="${esc(P.cycle||"")}">
  <div class="g2"><div><label for="sLen">Durata ciclo</label><input id="sLen" inputmode="numeric" value="${esc(P.cycleLen||28)}"></div><div><label for="sPer">Durata mestruazioni</label><input id="sPer" inputmode="numeric" value="${esc(P.periodLen||5)}"></div></div></div>
  <h3 style="margin-top:18px">Obiettivi giornalieri</h3><div class="g2"><div><label for="sW">Acqua (ml)</label><input id="sW" inputmode="numeric" value="${esc(P.waterT||"")}" placeholder="${waterTarget()}"></div><div><label for="sSl">Sonno (ore)</label><input id="sSl" inputmode="decimal" value="${esc(P.sleepT||"")}" placeholder="7,5"></div></div>
  <h3 style="margin-top:18px">Colori</h3><div class="sw" id="sPal">${Object.entries(D.PALS).map(([k,p]) => `<button type="button" data-p="${k}" class="${pal===k?"on":""}"><i style="background:linear-gradient(135deg,${p.a},${p.b})"></i>${p.n}</button>`).join("")}</div>
  <label>Modalità</label><div class="g3" id="sMode">${Object.entries(D.MODES).map(([k,l]) => `<button type="button" data-m="${k}" class="${mode===k?"pri":""}">${l}</button>`).join("")}</div>
  <h3 style="margin-top:18px">Cosa vede il partner</h3>${NM.db?"":'<p class="mute">Per ora il partner non vede niente: queste scelte varranno quando ci sarà un database online.</p>'}
  ${[["peso","Peso e kg verso l'obiettivo"],["misure","Misure e silhouette 3D"],["foto","Foto progressi"],["cibo","Calorie e pasti"]].map(([k,l]) => `<label class="tog">${l}<input type="checkbox" data-sh="${k}" ${share(k)?"checked":""}></label>`).join("")}
  <p class="mute">Allenamenti, medaglie, acqua e sonno sono sempre condivisi. Diario e note restano privati.</p>
  <label class="tog">Usa l'ultima foto come immagine profilo<input type="checkbox" id="sAva" ${P.avatar?"checked":""}></label>
  <button class="pri" id="sSave" style="width:100%;margin-top:14px;min-height:52px">${first?"Iniziamo":"Salva"}</button>
  <p class="mute" style="margin-top:12px">${NM.db?"I dati si sincronizzano sul tuo account e tra i tuoi dispositivi.":"I dati restano solo su questo telefono. Se cancelli i dati del browser o l'app, li perdi."}</p></div>`;
  document.body.append(sh);
  NM.tut.afterSettings();
  const q = s => sh.querySelector(s); let sex = P.sex || (first ? "" : "f");
  const cyc = () => { q("#cyc").style.display = sex === "f" ? "" : "none"; }; cyc();
  sh.querySelectorAll("[data-x]").forEach(b => b.onclick = () => { sex = b.dataset.x; sh.querySelectorAll("[data-x]").forEach(x => x.classList.toggle("pri", x === b)); q("#sFocus").value = sex === "m" ? "alto" : "basso"; cyc(); });
  const prev = () => { const p = D.PALS[pal], r = document.documentElement; r.style.setProperty("--a", p.a); r.style.setProperty("--b", p.b); r.style.setProperty("--on", p.on || "#fff"); let m = mode; if (m === "auto") m = matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"; r.className = m; };
  sh.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { pal = b.dataset.p; sh.querySelectorAll("[data-p]").forEach(x => x.classList.toggle("on", x === b)); prev(); });
  sh.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { mode = b.dataset.m; sh.querySelectorAll("[data-m]").forEach(x => x.classList.toggle("pri", x === b)); prev(); });
  const close = () => { sh.remove(); applyTheme(); };
  if (!first){ sh.onclick = e => { if (e.target === sh) close(); }; q("#xS").onclick = close; }
  q("#sSave").onclick = () => {
    const v = s => q(s).value.trim(); if (!v("#sName")){ toast("Scrivi il tuo nome"); q("#sName").focus(); return; }
    if (!sex){ toast("Scegli donna o uomo"); q("#sSex").scrollIntoView({block:"center"}); return; }
    const shr = {}; sh.querySelectorAll("[data-sh]").forEach(c => shr[c.dataset.sh] = c.checked);
    NM.saveProfile({name:v("#sName"), sex, height:v("#sH"), age:v("#sAge"), goalType:v("#sType"), goal:num(v("#sGoal"))||15, goalDate:v("#sGD")||"2027-08-01", focus:v("#sFocus"), start:v("#sStart")||startDate(), level:v("#sLvl")?+v("#sLvl"):null,
      cycle: sex === "m" ? null : (v("#sCyc")||null), cycleLen:num(v("#sLen"))||28, periodLen:num(v("#sPer"))||5, waterT:num(v("#sW"))||null, sleepT:num(v("#sSl"))||null, pal, mode, share:shr, avatar:q("#sAva").checked});
    sh.remove(); toast("Salvato"); render();
    if (first) NM.tut.welcome();
  };
}
$("ava").onclick = () => openSettings(false);
NM.openSettings = openSettings;

/* ---------- avvio ---------- */
const VIEWS = {"oggi":vOggi,"allena/sessione":vSessione,"allena/schede":vSchede,"allena/calendario":vCal,"allena/storico":vStorico,"cibo/diario":vDiario,"cibo/ricette":vRicette,
  "progressi/corpo":vCorpo,"progressi/grafici":vGrafici,"progressi/report":vReport,"progressi/foto":vFoto,"progressi/medaglie":vMedaglie,"coppia/profilo":vProfilo,"coppia/bacheca":vBacheca,"coppia/chat":vChat,"coppia/sfida":vSfida};
addEventListener("hashchange", () => { readHash(); editT = null; render(); scrollTo(0,0); });
matchMedia("(prefers-color-scheme: light)").addEventListener?.("change", () => { if (S.p.mode === "auto") applyTheme(); });
new MutationObserver(() => { if (S.p.mode === "auto") applyTheme(); }).observe(document.documentElement, {attributes:true, attributeFilter:["data-theme"]});
NM.onChange = type => {
  if (type === "partner"){
    if (tab === "coppia" && sub === "chat"){ const a = document.activeElement; if (a && a.id === "chatT") renderChat(); else soft(); }
    else if (tab === "coppia" || tab === "oggi") soft(); else renderTabs();
    return;
  }
  if (tab === "allena" && sub === "sessione" && curW()){ const a = document.activeElement; if (a && a.closest && a.closest(".ex")) return; }
  soft();
};
readHash(); render(); NM.connect();
setInterval(() => { if (ds(new Date()) !== TODAY) render(); }, 60000);
})();

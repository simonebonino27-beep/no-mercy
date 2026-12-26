/* NO MERCY — tutorial guidato, punti interrogativi e guida.
   Tutti i testi stanno in TOPICS: il tour, i "?" e la guida leggono da qui. */
(() => {
const NM = window.NM;
const T = NM.tut = {};
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const isM = () => NM.S.p.sex === "m";

/* pagina: [capitolo, nome] */
const PAGES = {
"oggi":["Oggi","Oggi"],
"allena/sessione":["Allena","Allenamento"],"allena/schede":["Allena","Schede"],"allena/calendario":["Allena","Calendario"],"allena/storico":["Allena","Storico"],
"cibo/diario":["Cibo","Diario"],"cibo/ricette":["Cibo","Ricette"],
"progressi/corpo":["Progressi","Corpo 3D"],"progressi/grafici":["Progressi","Grafici"],"progressi/report":["Progressi","Report"],"progressi/foto":["Progressi","Foto"],"progressi/medaglie":["Progressi","Medaglie"],
"coppia/profilo":["Coppia","Profilo"],"coppia/bacheca":["Coppia","Bacheca"],"coppia/chat":["Coppia","Chat"],"coppia/sfida":["Coppia","Sfida"],
"impostazioni":["Impostazioni","Impostazioni"]};
const CHAPS = ["Oggi","Allena","Cibo","Progressi","Coppia","Impostazioni"];

/* p pagina · t titolo · x a cosa serve · f cosa fare
   h inizio del titolo della scheda a cui agganciarsi · s selettore · a dove mettere il "?" (end, corner, no)
   e passo del tour veloce · all "?" su ogni elemento uguale · f_ solo donna · demo esempio disegnato */
const TOPICS = [
{id:"nav",p:"oggi",s:"#tabs",a:"no",e:1,t:"Le cinque sezioni",x:"La barra in basso ti porta ovunque: <b>Oggi</b> per la giornata, <b>Allena</b> per la palestra, <b>Cibo</b> per i pasti, <b>Progressi</b> per i risultati, <b>Coppia</b> per il partner.",f:"Se ti perdi, tocca Oggi: è il punto di partenza."},
{id:"aiuto",p:"oggi",s:"#helpB",a:"no",e:1,t:"Il punto interrogativo",x:"Questo «?» in alto spiega la pagina in cui ti trovi. Ne trovi uno piccolo anche accanto ai titoli delle schede.",f:"Non ricordi cos'è una cosa? Tocca il «?» lì vicino."},
{id:"hero",p:"oggi",s:".hero",a:"corner",e:1,t:"Il riassunto della giornata",x:"Il coach ti dice se oggi si spinge o si recupera. Gli anelli, da fuori verso dentro, sono allenamento, calorie, acqua e sonno: più sono pieni, più sei vicin{a} all'obiettivo.",f:"Guardalo al mattino. Il bottone bianco apre l'allenamento."},
{id:"streak",p:"oggi",s:".flame",a:"end",t:"Giorni di fila",x:"Conta i giorni consecutivi in cui hai segnato qualcosa: check-in, pasto, acqua, sonno o allenamento.",f:"Basta una sola cosa al giorno per non spezzare la serie."},
{id:"traguardo",p:"oggi",s:".g2 .big.gt",a:"end",t:"Giorni al traguardo",x:"Quanto manca alla data che hai scelto. Quando hai inserito il peso compaiono anche i kg fatti sul totale.",f:"Data e kg si cambiano nelle Impostazioni."},
{id:"livello",p:"oggi",h:"Livello",t:"Livello e XP",x:"Ogni cosa che segni dà punti (XP). Ogni 300 XP sali di livello. Un allenamento vale 50, le misure 30, il check-in 10.",f:"Non devi fare niente: sale da solo. La lista completa dei punti è nella guida."},
{id:"acqua",p:"oggi",h:"Acqua",e:1,t:"Acqua",x:"Ogni goccia è un bicchiere da 250 ml. Se hai inserito il peso, l'obiettivo si calcola da lì, altrimenti è 2 litri.",f:"Tocca una goccia per ogni bicchiere. Hai sbagliato? Ritocca l'ultima piena per toglierla."},
{id:"sonno",p:"oggi",h:"Sonno di stanotte",t:"Sonno",x:"Se hai dormito meno di 6 ore, il coach ti consiglia di non cercare record.",f:"Al mattino metti le ore con + e − (mezz'ora alla volta) e scegli la qualità."},
{id:"passi",p:"oggi",h:"Passi",t:"Passi",x:"L'app non legge il contapassi da sola. I passi servono per la sfida con il partner.",f:"La sera copia il numero dal telefono e premi Salva."},
{id:"checkin",p:"oggi",h:"Come stai?",e:1,t:"Check-in",x:"Umore, energia e due righe su come ti senti. Le note restano private: il partner non le vede.",f:"Una volta al giorno scegli l'umore e premi <b>Salva check-in</b>. Sono 10 XP."},

{id:"sessione",p:"allena/sessione",s:".hero",a:"corner",e:1,t:"L'allenamento di oggi",x:"Il coach ha già scelto la scheda giusta e te la mostra con i suoi esercizi.",f:"Quando sei in palestra premi <b>Inizia</b>: parte il cronometro e si aprono gli esercizi."},
{id:"stima",p:"allena/sessione",s:"#go",a:"no",t:"Quanto dura",x:"Prima di iniziare vedi una durata stimata. La prima volta è generica, poi si calcola sui tuoi tempi veri.",f:"Usala per capire se ci stai con gli orari."},
{id:"tempi",p:"allena/sessione",h:"Come segni i tempi",t:"Come segnare i tempi",x:"<b>Ogni serie</b> misura lavoro e riposi. <b>Esercizio intero</b> vuole meno tocchi: misura l'esercizio e la pausa prima del prossimo.",f:"Scegli prima di iniziare. Durante l'allenamento puoi cambiarlo per un singolo esercizio, finché non lo hai cominciato."},
{id:"scegli",p:"allena/sessione",h:"Scegli la scheda",t:"Scegliere un'altra scheda",x:"Quella con scritto «Prossima» è il turno giusto nella rotazione.",f:"Vuoi farne un'altra? Toccala qui, poi premi Inizia."},
{id:"riscaldamento",p:"allena/sessione",h:"Riscaldamento",t:"Riscaldamento",x:"Pochi minuti per preparare articolazioni e muscoli.",f:"Fallo prima della prima serie. Il defaticamento lo trovi in fondo, a fine allenamento."},
{id:"serie",p:"allena/sessione",s:".sets",a:"no",live:1,e:1,demo:"sets",t:"Segnare le serie",x:"Ogni riga è una serie. «Prima» è quello che hai fatto l'ultima volta, così sai cosa battere.",f:"Finita la serie controlla kg e ripetizioni. Con <b>Finito</b> la spunta si mette da sola, oppure toccala tu. Contano solo le serie con la spunta. Se lasci vuote le ripetizioni, le mette l'app."},
{id:"fasi",p:"allena/sessione",s:".ph .phl",a:"end",live:1,e:1,t:"Inizia, Finito e riposo",x:"Il riquadro in alto ti guida: esercizio, conto alla rovescia del riposo, esercizio dopo. A fine riposo senti un suono e, su Android, una vibrazione. Lo schermo resta acceso.",f:"Premi <b>Inizia</b> quando parti e <b>Finito</b> quando smetti. Con −15 e +15 cambi il riposo: l'app se lo ricorda per quell'esercizio."},
{id:"coach",p:"allena/sessione",s:".coach",a:"end",all:1,live:1,t:"Il consiglio del coach",x:"Il peso suggerito nasce dall'ultima volta. Se hai chiuso tutte le serie al massimo delle ripetizioni ti fa salire, altrimenti ti fa consolidare.",f:"La prima volta scegli un peso con cui potresti fare ancora 2 ripetizioni."},
{id:"cronometro",p:"allena/sessione",s:".tb1 > div:first-child",a:"end",live:1,t:"Tempo totale, volume e Fine",x:"In alto vedi il tempo totale e il volume, cioè i kg totali sollevati (peso × ripetizioni).",f:"Alla fine premi <b>Fine</b> o <b>Termina allenamento</b>, prima di mezzanotte: l'allenamento appartiene al giorno in cui lo inizi."},
{id:"modifica",p:"allena/sessione",h:"Aggiungi esercizio",live:1,t:"Cambiare gli esercizi al volo",x:"Macchina occupata? Con le frecce sposti l'esercizio, con <b>+ Serie</b> e <b>− Serie</b> cambi le serie, con <b>Togli</b> lo elimini.",f:"Per aggiungerne uno sceglilo dall'elenco e premi Aggiungi. Vale solo per oggi: la scheda non cambia."},
{id:"cardio",p:"allena/sessione",h:"Cardio",live:1,t:"Cardio",x:"Camminata, bici, corsa e altro. Il coach consiglia un minuto in più ogni settimana, fino a 25.",f:"Scegli il tipo e scrivi i minuti prima di terminare."},

{id:"programma",p:"allena/schede",s:".card h3",a:"end",t:"Il tuo programma",x:"Tre livelli: 2, 3 e 4 allenamenti a settimana. Si passa al successivo da soli dopo 8 e 16 settimane.",f:"Parti dal livello automatico. Puoi fissarne uno nelle Impostazioni."},
{id:"schede",p:"allena/schede",s:".card:nth-of-type(2) .row.sb h3, .card + .card h3",a:"end",t:"Le schede",x:"«Coach» sono quelle pronte, «Tua» quelle che crei tu. «3×10-12» vuol dire 3 serie da 10-12 ripetizioni.",f:"<b>Usa oggi</b> la prepara per l'allenamento. <b>Duplica e modifica</b> ne crea una copia tua, senza toccare l'originale."},
{id:"creascheda",p:"allena/schede",s:"#newT",a:"no",t:"Creare una scheda",x:"Puoi partire da zero con gli esercizi della libreria o scriverne di tuoi.",f:"Dai un nome, aggiungi esercizi con +, metti serie e ripetizioni, poi <b>Salva scheda</b>."},

{id:"calendario",p:"allena/calendario",s:".cal",a:"no",e:1,t:"Turni e giorni di palestra",x:"I giorni colorati sono quelli scelti per la palestra. Il coach preferisce i giorni liberi, evita quelli di lavoro intero e cerca di non metterne due di fila.",f:"Tocca un giorno per cambiare turno: M mattina, P pomeriggio, I giornata intera, L libero, poi di nuovo vuoto. Inseriscili a inizio mese."},
{id:"mese",p:"allena/calendario",s:".card h2",a:"end",t:"Cambiare mese e leggere i simboli",x:"La ✓ è un allenamento fatto, il bordo chiaro è oggi.",xf:" Il pallino colorato è la fase del ciclo.",f:"Con le frecce ai lati cambi mese."},

{id:"numeri",p:"allena/storico",s:".g3",a:"no",t:"I tuoi totali",x:"Allenamenti fatti, kg sollevati in tutto (la «t» sono tonnellate) e record battuti.",f:"Si aggiornano da soli."},
{id:"volume",p:"allena/storico",h:"Volume per settimana",t:"Volume per settimana",x:"I kg totali sollevati in ognuna delle ultime 8 settimane.",f:"Nel tempo dovrebbe salire piano piano. Se una settimana scende, è normale."},
{id:"rm",p:"allena/storico",h:"Progressi per esercizio",t:"Progressi per esercizio",x:"Mostra il massimale stimato: il peso che potresti sollevare una volta sola, calcolato dalle tue serie.",f:"Scegli l'esercizio dal menu. Compare dopo il primo allenamento con i pesi."},
{id:"sessioni",p:"allena/storico",h:"Sessioni",t:"Le sessioni passate",x:"Tutti gli allenamenti finiti, con i tempi di esercizi e riposi. «PR» vuol dire record personale.",f:"Tocca una sessione per rivedere pesi e ripetizioni."},

{id:"giorno",p:"cibo/diario",s:".card h2",a:"end",t:"Il giorno e le calorie rimaste",x:"Vedi quante calorie hai segnato e quante mancano. Se hai inserito il peso compare anche una stima delle proteine.",f:"Con le frecce torni ai giorni scorsi, se hai dimenticato qualcosa."},
{id:"pasto",p:"cibo/diario",h:"Aggiungi un pasto",e:1,t:"Aggiungere un pasto",x:"Le calorie le scrivi tu: l'app non le cerca da sola. Le trovi sull'etichetta. Le proteine sono facoltative.",f:"Scegli il pasto, scrivi cosa e quante calorie, poi Aggiungi. La prossima volta lo ritrovi sotto «Già mangiati» e basta un tocco."},
{id:"settegiorni",p:"cibo/diario",h:"Ultimi 7 giorni",t:"Ultimi 7 giorni",x:"Le calorie di ogni giorno. La riga è il tuo obiettivo.",f:"Compare dopo che hai salvato l'obiettivo calorie."},
{id:"obkcal",p:"cibo/diario",h:"Obiettivo calorie",e:1,t:"Obiettivo calorie",x:"È il numero con cui l'app confronta i tuoi pasti. Il calcolo è solo una stima generale: se ti segue un professionista, vale il suo numero.",f:"Scrivi il numero e premi <b>Salva obiettivo</b>. Per usare <b>Calcola stima</b> serve prima il peso, in Progressi → Corpo 3D."},

{id:"piano",p:"cibo/ricette",h:"Il piano dei giorni liberi",t:"Cucinare in anticipo",x:"Un'idea per preparare i pasti nei giorni liberi e averli pronti quando lavori.",f:"Prendilo come spunto, non come regola."},
{id:"ricette",p:"cibo/ricette",s:".scroll",a:"no",t:"Le ricette",x:"I bottoni filtrano per tipo. Calorie e proteine sono indicative, a porzione.",f:"Tocca una ricetta per ingredienti e passaggi. <b>+ Ai pasti di oggi</b> la segna nel diario, <b>L'ho provata</b> ti dà 15 XP."},

{id:"corpo",p:"progressi/corpo",s:".b3d-ui",a:"end",g:".b3d",t:"Il tuo corpo in 3D",x:"Un corpo realistico costruito con peso, altezza e misure. Finché non le inserisci usa misure standard, quindi non preoccuparti se non ti somiglia.",f:"Trascina col dito per girarla, oppure usa Fronte, Lato, Dietro e Ruota."},
{id:"aspetto",p:"progressi/corpo",h:"Personalizza l'avatar",t:"Personalizzare l'avatar",x:"Capelli, colore, pelle, vestiti e, per gli uomini, la barba.",f:"Tocca le opzioni: l'avatar cambia subito e si salva da solo."},
{id:"chili",p:"progressi/corpo",h:"Dove metti i chili",t:"Dove metti i chili",x:"Due persone con lo stesso peso hanno corpi diversi. I cursori spostano pancia, fianchi, cosce e muscoli.",f:"Prima inserisci peso e misure, poi regola i cursori. Le circonferenze misurate restano quelle, quindi alcuni cursori si notano meno."},
{id:"confronta",p:"progressi/corpo",h:"Confronta con",t:"Salvare e confrontare",x:"La silhouette salvata compare in trasparenza sopra quella nuova, così vedi cosa è cambiato.",f:"Una volta al mese scrivi un nome (o lascia il mese) e premi Salva."},
{id:"misure",p:"progressi/corpo",h:"Nuove misure",e:1,t:"Peso e misure",x:"È la base di tutto: silhouette, grafici, acqua e calorie partono da qui.",f:"Ogni 2 settimane, al mattino, con un metro morbido. L'addome si misura all'ombelico. Puoi compilare anche solo il peso. Poi <b>Salva misure</b>: sono 30 XP."},

{id:"gpeso",p:"progressi/grafici",h:"Peso",t:"Grafico del peso",x:"Partenza, oggi e obiettivo. La linea tratteggiata è dove vuoi arrivare.",f:"Compare dal secondo peso inserito. Guarda la tendenza, non il singolo giorno."},
{id:"gmisure",p:"progressi/grafici",h:"Misure",t:"Grafico delle misure",x:"Una misura alla volta nel tempo.",f:"Tocca vita, fianchi, braccio e così via per cambiare."},
{id:"galtri",p:"progressi/grafici",h:"Calorie",t:"Calorie, sonno, acqua e umore",x:"Più in basso trovi le ultime settimane di tutto quello che segni ogni giorno. Il trattino verticale è l'obiettivo.",f:"Servono solo a capire le tue abitudini: i giorni vuoti non sono un problema."},

{id:"report",p:"progressi/report",s:".story",a:"no",t:"Il report",x:"Un voto da 0 a 10 su allenamenti, calorie, acqua, sonno e record, con un consiglio. Le frecce ▲▼ confrontano con il periodo prima.",f:"Scorri le card di lato. Guardalo la domenica sera."},
{id:"reportp",p:"progressi/report",s:".chip[data-rm=w]",a:"no",t:"Settimana o mese",x:"Puoi vedere il report di una settimana o di un mese intero.",f:"Con le frecce torni indietro. <b>Condividi in bacheca</b> lo pubblica per il partner."},

{id:"foto",p:"progressi/foto",h:"Aggiungi una foto",off:1,t:"Foto progressi",x:"Le foto servono a vedere quello che la bilancia non dice.",f:"Stessa luce, stessa posa, stessa ora. Scegli data e foto."},
{id:"primadopo",p:"progressi/foto",h:"Le tue foto",off:1,t:"Prima e dopo",x:"Con due foto compare il confronto con la linea da trascinare.",f:"Tocca due foto per scegliere quali confrontare."},

{id:"livelli",p:"progressi/medaglie",s:".hero",a:"corner",t:"Il tuo livello",x:"I livelli hanno un nome, da Scintilla a Immortale.",f:"Più in basso vedi da dove arrivano i tuoi XP."},
{id:"medaglie",p:"progressi/medaglie",h:"Medaglie",t:"Medaglie",x:"Quelle colorate sono vinte, quelle grigie da conquistare. Sotto a ognuna c'è scritto come si ottiene.",f:"Arrivano da sole, con tanto di festa."},

{id:"profilo",p:"coppia/profilo",s:"#view",a:"no",off:1,e:1,t:"Il profilo del partner",x:"Livello, allenamenti, record, silhouette e foto del partner, solo per quello che sceglie di mostrare. Da qui puoi mandare una spinta, cioè un messaggio veloce.",f:"Tocca una frase pronta o scrivine una tua."},
{id:"bacheca",p:"coppia/bacheca",s:"#postT",a:"no",off:2,t:"La bacheca",x:"Allenamenti, record, medaglie e livelli finiscono qui da soli.",f:"Scrivi un post, metti un cuore o commenta."},
{id:"chat",p:"coppia/chat",s:"#view",a:"no",off:1,t:"La chat",x:"Messaggi tra voi due. Un pallino sulla sezione Coppia avvisa quando c'è qualcosa di nuovo.",f:"Scrivi e premi Invia."},
{id:"sfida",p:"coppia/sfida",s:"#view",a:"no",off:1,t:"La sfida della settimana",x:"Otto confronti: allenamenti, volume, record, cardio, acqua, sonno, passi e pasti segnati. Sotto c'è l'obiettivo di coppia del mese.",f:"Si riparte ogni lunedì. Vince chi è avanti in più voci."},

{id:"avatar",p:"oggi",s:"#ava",a:"no",ch:"Impostazioni",e:1,t:"Dove sono le impostazioni",x:"Il cerchio in alto a destra apre profilo, obiettivi, colori e privacy.",f:"Toccalo ogni volta che vuoi cambiare qualcosa."},
{id:"sync",p:"oggi",s:"#sync",a:"no",ch:"Impostazioni",t:"Dove finiscono i dati",x:"«Solo qui» vuol dire che i dati sono salvati soltanto su questo telefono e in questo browser. «Sincronizzato» che sono anche online.",f:"Con «Solo qui» non cancellare i dati del browser: perderesti tutto."},
{id:"impguida",p:"impostazioni",s:"#sGuide",a:"no",e:1,t:"Rivedere il tutorial",x:"Qui trovi la guida con tutto spiegato, i primi passi e il tutorial da rifare quando vuoi.",f:"Tocca <b>Guida e tutorial</b>."},
{id:"sesso",p:"impostazioni",h:"Sesso",t:"Sesso",x:"Cambia misure, silhouette, schede consigliate, testi e la parte del ciclo.",f:"Se lo cambi, controlla anche «Schede con più lavoro su»."},
{id:"obiettivo",p:"impostazioni",h:"Obiettivo",t:"Obiettivo",x:"Perdere peso o mettere massa. Cambia i consigli, la stima delle calorie e il modo di leggere i grafici.",f:"Scegli il tipo, quanti kg e la data."},
{id:"focus",p:"impostazioni",h:"Schede con più lavoro su",t:"Zona su cui lavorare",x:"Decide quale programma ti prepara il coach.",f:"Scegli glutei, fianchi e gambe oppure petto, spalle e schiena."},
{id:"inizio",p:"impostazioni",h:"Inizio programma",t:"Inizio programma e livello",x:"Le settimane si contano da questa data. Ogni ottava settimana è di scarico: carichi più leggeri per recuperare.",f:"Metti il giorno in cui cominci. Lascia il livello su Auto se non hai preferenze."},
{id:"ciclo",p:"impostazioni",h:"Ciclo",f_:1,t:"Ciclo",x:"Il coach adatta carichi e consigli alla fase. È una previsione calcolata sui giorni che inserisci. Non viene mostrato al partner.",f:"Facoltativo. Metti il primo giorno dell'ultimo ciclo e aggiornalo ogni mese."},
{id:"giornalieri",p:"impostazioni",h:"Obiettivi giornalieri",t:"Obiettivi giornalieri",x:"Acqua in millilitri e ore di sonno.",f:"Lasciali vuoti per usare i valori consigliati dall'app."},
{id:"colori",p:"impostazioni",h:"Colori",t:"Colori e modalità",x:"Cambiano l'aspetto di tutta l'app e il colore del tuo profilo.",f:"Tocca una palette e scegli scuro, chiaro o automatico."},
{id:"privacy",p:"impostazioni",h:"Cosa vede il partner",t:"Cosa vede il partner",x:"Decidi se mostrare peso, misure, foto e calorie. Allenamenti, medaglie, acqua e sonno si vedono sempre.",f:"Spegni quello che vuoi tenere per te, poi premi <b>Salva</b> in fondo."}];

const GLOSS = [["Serie","Un gruppo di ripetizioni fatte di fila, prima di riposare."],["Ripetizioni","Quante volte fai il movimento in una serie."],["Volume","Kg × ripetizioni, sommati per tutte le serie."],["Massimale stimato (1RM)","Il peso che potresti sollevare una volta sola, calcolato dalle tue serie."],["Record o PR","Il tuo miglior massimale stimato su un esercizio."],["Settimana di scarico","Ogni ottava settimana: carichi più leggeri per recuperare."],["Meal prep","Cucinare in anticipo per più giorni."],["XP","I punti che fanno salire di livello."]];
const XPT = [["Allenamento",50],["Misure",30],["Record",20],["Silhouette salvata",20],["Ricetta provata",15],["Check-in",10],["Foto",10],["Giorno con pasti segnati",5],["Acqua completa",5],["Sonno segnato",3]];

/* ---------- utilità ---------- */
const G = s => s.replace(/\{a\}/g, isM() ? "o" : "a");
const byId = id => TOPICS.find(t => t.id === id);
const chapOf = t => t.ch || PAGES[t.p][0];
const visible = t => !(t.f_ && isM());
const textOf = t => G(t.x) + (t.xf && !isM() ? t.xf : "");
const offNote = t => {
  if (!t.off || NM.db) return "";
  return t.off === 2 ? "Per ora qui vedi solo le tue cose: senza un database online i telefoni non si parlano." : "Questa parte non è ancora attiva: serve collegare un database online.";
};
const curPage = () => { const s = document.querySelector("nav.seg a.on"); return s ? s.getAttribute("href").slice(1) : "oggi"; };
const store = (k, v) => { try{ if (v === undefined) return JSON.parse(localStorage.getItem(k)); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); }catch(e){} return null; };
const DEMO = {sets:`<div class="sets tut-demo" aria-hidden="true"><span class="h">Serie</span><span class="h" style="text-align:center">Prima</span><span class="h" style="text-align:center">Kg</span><span class="h" style="text-align:center">Ripet.</span><span></span><span class="n">1</span><span class="prev">20×10</span><span class="bx">20</span><span class="bx">12</span><span class="ok on">✓</span><span class="n">2</span><span class="prev">20×10</span><span class="bx">20</span><span class="bx">…</span><span class="ok">✓</span></div>`};

function root(t){ return t.p === "impostazioni" ? document.querySelector(".sheet .card") : document; }
function anchors(t){
  const r = root(t); if (!r) return [];
  if (t.s) return [...r.querySelectorAll(t.s)].slice(0, t.all ? 99 : 1);
  const sc = r === document ? document.getElementById("view") : r;
  const own = e => [...e.childNodes].filter(n => !(n.classList && n.classList.contains("q"))).map(n => n.textContent).join("").trim();
  const e = [...sc.querySelectorAll("h3,label")].find(x => { const o = own(x); return o === t.h || o.startsWith(t.h + " ") || o.startsWith(t.h + "\n"); });
  return e ? [e] : [];
}
/* area da illuminare: la scheda intera, se c'è */
function target(t){
  const a = anchors(t)[0]; if (!a) return null;
  if (t.g) return document.querySelector(t.g) || a;
  if (t.a === "no" || t.a === "corner") return t.s === "#view" ? null : a;
  if (t.p === "impostazioni"){ const g = a.closest(".g2"); return g && a.tagName === "LABEL" ? g : a; }
  return a.closest(".card,.timerbar,.ex") || a;
}

/* ---------- punti interrogativi ---------- */
function qBtn(t){
  const b = document.createElement("button"); b.type = "button"; b.className = "q"; b.textContent = "?"; b.setAttribute("aria-label", "Cos'è: " + t.t);
  b.onclick = e => { e.preventDefault(); e.stopPropagation(); T.help(t.id); };
  return b;
}
function decorate(settings){
  const pg = settings ? "impostazioni" : curPage();
  TOPICS.filter(t => t.p === pg && t.a !== "no" && visible(t)).forEach(t => anchors(t).forEach(a => {
    if (a.querySelector(":scope > .q")) return;
    const b = qBtn(t); if (t.a === "corner") b.classList.add("corner"); a.append(b);
  }));
}

/* ---------- finestre ---------- */
function sheet(html, label, cls = ""){
  const back = document.activeElement, el = document.createElement("div"); el.className = "tsheet " + cls;
  el.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="${esc(label)}" tabindex="-1">${html}</div>`;
  const close = () => { el.remove(); removeEventListener("keydown", key); if (back && back.isConnected) back.focus({preventScroll:true}); };
  const key = e => { if (e.key === "Escape" && el === [...document.querySelectorAll(".tsheet")].pop()) close(); };
  addEventListener("keydown", key);
  el.onclick = e => { if (e.target === el || e.target.closest("[data-close]")) close(); };
  document.body.append(el); el.firstElementChild.focus({preventScroll:true});
  return {el, close};
}
T.sheet = sheet;
const topicHtml = t => `<p>${textOf(t)}</p>${t.demo && DEMO[t.demo] ? DEMO[t.demo] : ""}<p class="todo"><b>Cosa fare.</b> ${G(t.f)}</p>${offNote(t) ? `<p class="mute">${offNote(t)}</p>` : ""}`;

T.help = id => {
  const t = byId(id);
  const s = sheet(`<div class="row sb nw"><h2>${esc(t.t)}</h2><button data-close>Chiudi</button></div>${topicHtml(t)}<button class="ghost" data-all style="width:100%;margin-top:8px">Apri la guida completa</button>`, t.t);
  s.el.querySelector("[data-all]").onclick = () => { s.close(); T.guide(); };
};

T.page = () => {
  const pg = curPage(), ts = TOPICS.filter(t => t.p === pg && visible(t) && !t.ch), n = PAGES[pg][1];
  const s = sheet(`<div class="row sb nw"><h2>${n}</h2><button data-close>Chiudi</button></div>
    <button class="pri" data-go style="width:100%;margin:14px 0 6px">Mostrami questa pagina</button>
    ${ts.map(t => `<div class="tp"><h3>${esc(t.t)}</h3>${topicHtml(t)}</div>`).join("")}
    <button class="ghost" data-all style="width:100%;margin-top:12px">Apri la guida completa</button>`, "Aiuto: " + n);
  s.el.querySelector("[data-go]").onclick = () => { s.close(); start(ts); };
  s.el.querySelector("[data-all]").onclick = () => { s.close(); T.guide(); };
};

/* ---------- primi passi ---------- */
function steps(){
  const S = NM.S, d = Object.values(S.d);
  return [["Crea il profilo", !!S.p.name, null],["Inserisci peso e misure", Object.keys(S.m).length > 0, "misure"],["Salva l'obiettivo calorie", !!S.p.kcal, "obkcal"],
    ["Segna i turni del mese", Object.keys(S.s).length > 0, "calendario"],["Fai il primo check-in", d.some(v => v.mood), "checkin"],["Segna il primo pasto", d.some(v => (v.meals||[]).length), "pasto"],["Finisci il primo allenamento", d.some(v => v.workout && v.workout.finished), "sessione"]];
}
const stepsHtml = () => steps().map(([n, ok, id]) => `<button class="st ${ok ? "ok" : ""}" ${ok || !id ? "disabled" : `data-st="${id}"`}><i>${ok ? "✓" : ""}</i><span>${n}</span>${ok ? "" : "<b>Vai</b>"}</button>`).join("");
function goTo(id){
  const t = byId(id); if (location.hash !== "#" + t.p) location.hash = "#" + t.p;
  setTimeout(() => { const e = target(t); if (!e) return; if (e.tagName === "DETAILS") e.open = true; const y = e.getBoundingClientRect().top + scrollY - 80; scrollTo({top:y, behavior:"smooth"}); e.classList.add("flash"); setTimeout(() => e.classList.remove("flash"), 1800); }, 120);
}
function checklist(){
  if (curPage() !== "oggi" || !NM.S.p.name || store("nmSteps") === "hide") return;
  const st = steps(), n = st.filter(x => x[1]).length; if (n === st.length) return;
  const h = document.querySelector("#view .hero"); if (!h) return;
  const el = document.createElement("details"); el.className = "card"; el.id = "firstSteps"; el.open = store("nmSteps") !== "closed";
  el.innerHTML = `<summary><div class="row sb nw"><h3>Primi passi</h3><span class="mute">${n} di ${st.length}</span></div><div class="bar" style="margin-top:10px"><i style="width:${n/st.length*100}%"></i></div></summary><div style="margin-top:8px">${stepsHtml()}</div><div class="row" style="margin-top:10px"><button data-tour>Fai il tutorial</button><button class="ghost" data-hide>Nascondi</button></div>`;
  h.after(el);
  el.ontoggle = () => store("nmSteps", el.open ? "open" : "closed");
  el.querySelectorAll("[data-st]").forEach(b => b.onclick = () => goTo(b.dataset.st));
  el.querySelector("[data-tour]").onclick = T.welcome;
  el.querySelector("[data-hide]").onclick = () => { store("nmSteps", "hide"); el.remove(); NM.toast("Li ritrovi in Guida e tutorial"); };
}

/* ---------- guida completa ---------- */
T.guide = () => {
  const li = a => `<ul>${a.map(x => `<li>${x}</li>`).join("")}</ul>`;
  const s = sheet(`<div class="row sb nw"><h2>Guida e tutorial</h2><button data-close>Chiudi</button></div>
    <input id="gQ" type="search" placeholder="Cerca: acqua, volume, record…" aria-label="Cerca nella guida" style="margin:14px 0 10px">
    <div id="gTop"><div class="g2"><button class="pri" data-full>Tutorial completo</button><button data-fast>Tutorial veloce</button></div>
    <h3>In breve</h3>
    <p style="margin-bottom:0"><b>Ogni giorno</b></p>${li(["Sonno e umore al mattino","Acqua e pasti durante la giornata","Passi la sera, se vuoi"])}
    <p style="margin-bottom:0"><b>In palestra</b></p>${li(["Allena → Inizia","Kg, ripetizioni e spunta per ogni serie","Termina allenamento"])}
    <p style="margin-bottom:0"><b>Ogni 2 settimane:</b> peso e misure.</p>
    <p><b>Ogni mese:</b> turni nel calendario e silhouette salvata.</p>
    <h3>Primi passi</h3>${stepsHtml()}
    <h3>Tutte le pagine</h3></div>
    ${CHAPS.map(c => `<details class="gc"><summary><b>${c}</b><span class="mute">${TOPICS.filter(t => chapOf(t) === c && visible(t)).length} voci</span></summary><button class="ghost" data-ch="${c}" style="width:100%;margin:4px 0 8px">Mostrami ${c}</button>
      ${TOPICS.filter(t => chapOf(t) === c && visible(t)).map(t => `<div class="tp" data-k><span class="mute">${PAGES[t.p][1] === c ? "" : PAGES[t.p][1]}</span><h3>${esc(t.t)}</h3>${topicHtml(t)}</div>`).join("")}</details>`).join("")}
    <details class="gc"><summary><b>Parole della palestra</b><span class="mute">${GLOSS.length} voci</span></summary>${GLOSS.map(([a,b]) => `<div class="tp" data-k><h3>${a}</h3><p>${b}</p></div>`).join("")}</details>
    <details class="gc"><summary><b>Quanti XP vale ogni cosa</b><span class="mute">${XPT.length} voci</span></summary>${XPT.map(([a,b]) => `<div class="li" data-k><span>${a}</span><b>${b} XP</b></div>`).join("")}</details>
    <p class="empty" id="gNo" hidden>Nessun risultato. Prova con una parola più semplice.</p>`, "Guida e tutorial", "full");
  const $ = q => s.el.querySelector(q), leave = f => { s.close(); closeSettings(); f(); };
  $("[data-full]").onclick = () => leave(T.full); $("[data-fast]").onclick = () => leave(T.fast);
  s.el.querySelectorAll("[data-ch]").forEach(b => b.onclick = () => leave(() => start(TOPICS.filter(t => chapOf(t) === b.dataset.ch))));
  s.el.querySelectorAll("[data-st]").forEach(b => b.onclick = () => leave(() => goTo(b.dataset.st)));
  const norm = x => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  $("#gQ").oninput = e => { const q = norm(e.target.value.trim()); let any = false; $("#gTop").hidden = !!q;
    s.el.querySelectorAll(".gc").forEach(d => { let k = 0; d.querySelectorAll("[data-k]").forEach(x => { const hit = !q || norm(x.textContent).includes(q); x.hidden = !hit; if (hit) k++; }); d.hidden = !k; d.open = !!q && !!k; if (k) any = true; const c = d.querySelector("[data-ch]"); if (c) c.hidden = !!q; });
    $("#gNo").hidden = any; };
};

/* ---------- tour ---------- */
let R = null;
const closeSettings = () => { const x = document.getElementById("xS"); if (x) x.click(); };
const saved = () => { const s = store("nmTour"); return s && Array.isArray(s.ids) && s.i > 0 && s.i < s.ids.length ? s : null; };

function start(list, i = 0, keep = false){
  if (R) end(true);
  const L = list.filter(visible); if (!L.length) return;
  const el = document.createElement("div"); el.className = "tour";
  el.innerHTML = `<div class="spot"></div><div class="tbub" role="dialog" aria-modal="true" aria-label="Tutorial" tabindex="-1"></div>`;
  document.body.append(el);
  R = {L, i, el, keep, sp:el.firstElementChild, bub:el.lastElementChild, from:document.activeElement};
  document.body.classList.add("touring");
  show();
}
function end(silent){
  if (!R) return;
  R.el.remove(); document.body.classList.remove("touring"); const k = R.keep, done = R.i >= R.L.length; R = null; closeSettings();
  if (k && done){ store("nmTour", null); store("nmTourDone", 1); }
  if (!silent && done) NM.toast(k ? "Tutorial finito. Ora tocca a te!" : "Fatto!");
  else if (!silent && k) NM.toast("Lo riprendi da Guida e tutorial");
  if (!silent && done && k){ location.hash = "#oggi"; scrollTo(0,0); }
}
function move(n){ if (!R) return; R.i = Math.max(0, R.i + n); if (R.i >= R.L.length) end(); else show(); }
function show(){
  const t = R.L[R.i];
  if (R.keep) store("nmTour", {ids:R.L.map(x => x.id), i:R.i});
  if (t.p === "impostazioni"){ if (!document.querySelector(".sheet")) NM.openSettings(false); }
  else { closeSettings(); if (curPage() !== t.p) location.hash = "#" + t.p; }
  const c = chapOf(t), chaps = [...new Set(R.L.map(chapOf))], last = R.i === R.L.length - 1;
  const nextCh = R.L.findIndex((x, j) => j > R.i && chapOf(x) !== c), miss = t.live && !document.querySelector(".timerbar");
  R.bub.innerHTML = `<div class="row sb nw"><span class="mute">${c}${PAGES[t.p][1] !== c && !t.ch ? " · " + PAGES[t.p][1] : ""}</span><span class="mute">${R.i + 1} di ${R.L.length}</span></div>
    <div class="bar" style="height:4px;margin:6px 0 10px"><i style="width:${(R.i + 1)/R.L.length*100}%"></i></div>
    <div class="tx"><h3>${esc(t.t)}</h3>${topicHtml(t)}${miss ? '<p class="mute">Lo vedrai qui dopo aver premuto Inizia.</p>' : ""}</div>
    <div class="row nw" style="margin-top:10px"><button data-b="x" class="ghost">Esci</button>${R.i ? '<button data-b="p">Indietro</button>' : ""}<button data-b="n" class="pri" style="flex:1">${last ? "Fine" : "Avanti"}</button></div>
    ${chaps.length > 1 && nextCh > 0 ? `<button data-b="s" class="skip">Salta a ${chapOf(R.L[nextCh])}</button>` : ""}`;
  R.bub.onclick = e => { const b = e.target.closest("[data-b]"); if (!b) return; ({x:() => end(), p:() => move(-1), n:() => move(1), s:() => move(nextCh - R.i)})[b.dataset.b](); };
  R.bub.focus({preventScroll:true});
  R.scrolled = false; place(); clearTimeout(R.tm); R.tm = setTimeout(place, 90);
}
/* nelle impostazioni titolo e campi sono fratelli: li unisco in un solo riquadro */
function box(e, set){
  const r = e.getBoundingClientRect(); let bottom = r.bottom;
  if (set && e.tagName === "LABEL" && e.nextElementSibling) bottom = e.nextElementSibling.getBoundingClientRect().bottom;
  if (set && e.tagName === "H3") for (let n = e.nextElementSibling; n && n.tagName !== "H3" && !n.matches("button,#cyc"); n = n.nextElementSibling) bottom = n.getBoundingClientRect().bottom;
  return {top:r.top, left:r.left, right:r.right, width:r.width, bottom};
}
/* il fumetto sta sempre in basso; la scheda spiegata scorre sotto l'intestazione */
function place(){
  if (!R) return;
  const t = R.L[R.i], set = t.p === "impostazioni"; if (!set && curPage() !== t.p) return;
  const e = target(t), sp = R.sp, vh = innerHeight; R.bub.classList.remove("attop");
  if (!e){ sp.className = "spot none"; sp.style.cssText = ""; if (!R.scrolled) scrollTo(0, 0); return; }
  const fixed = !!e.closest(".top,nav.tabs"); if (e.id === "tabs") R.bub.classList.add("attop");
  if (e.tagName === "DETAILS") e.open = true;
  const inSticky = e.closest(".timerbar");
  if (!fixed && !R.scrolled){
    if (set){ const c = document.querySelector(".sheet .card"); c.scrollTop += e.getBoundingClientRect().top - c.getBoundingClientRect().top - 24; }
    else scrollTo(0, inSticky ? 0 : e.getBoundingClientRect().top + scrollY - 84);
  }
  const r = box(e, set), g = 6, bt = R.bub.getBoundingClientRect().top;
  const top = Math.max(r.top - g, 0), bot = Math.min(r.bottom + g, vh, e.id === "tabs" ? vh : bt - 10);
  if (bot - top < 20){ sp.className = "spot none"; sp.style.cssText = ""; return; }
  sp.className = "spot"; sp.style.cssText = `top:${top}px;left:${Math.max(r.left - g, 2)}px;width:${Math.min(r.width + 2*g, innerWidth - 4)}px;height:${bot - top}px;border-radius:${e.id === "ava" || e.id === "helpB" ? 99 : 22}px`;
}
addEventListener("resize", () => R && place());
addEventListener("keydown", e => { if (!R || document.querySelector(".tsheet,.cele")) return; if (e.key === "Escape") end(); else if (e.key === "ArrowRight") move(1); else if (e.key === "ArrowLeft") move(-1);
  else if (e.key === "Tab"){ const f = [...R.bub.querySelectorAll("button")], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } });

T.full = () => start(TOPICS, 0, true);
T.fast = () => start(TOPICS.filter(t => t.e), 0, true);
T.welcome = () => {
  const sv = saved(), nf = TOPICS.filter(visible).length, ne = TOPICS.filter(t => t.e && visible(t)).length;
  const s = sheet(`<h2>${NM.S.p.name ? "Ciao " + esc(NM.S.p.name) + "! " : ""}Ti faccio vedere l'app?</h2><p>Ti porto pagina per pagina e ti dico cosa serve e cosa devi fare. Puoi uscire quando vuoi.</p>
    ${sv ? `<button class="pri" data-r style="width:100%;margin-bottom:8px">Riprendi dal passo ${sv.i + 1}</button>` : ""}
    <button class="${sv ? "" : "pri"}" data-f style="width:100%;margin-bottom:8px">Tutto, spiegato bene · ${nf} passi</button><button data-e style="width:100%;margin-bottom:8px">Solo l'essenziale · ${ne} passi</button><button class="ghost" data-close style="width:100%">Più tardi</button>
    <p class="mute">Lo ritrovi sempre toccando il cerchio in alto a destra, poi «Guida e tutorial».</p>`, "Tutorial");
  const g = (q, f) => { const b = s.el.querySelector(q); if (b) b.onclick = () => { s.close(); f(); }; };
  g("[data-r]", () => start(sv.ids.map(byId).filter(Boolean), sv.i, true)); g("[data-f]", T.full); g("[data-e]", T.fast);
};

/* ---------- agganci usati da app.js ---------- */
T.afterRender = () => { decorate(false); checklist(); if (R) place(); };
T.afterSettings = () => { decorate(true); const b = document.getElementById("sGuide"); if (b) b.onclick = T.guide; };
document.getElementById("helpB").onclick = T.page;
})();

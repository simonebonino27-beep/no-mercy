/* NO MERCY — contenuti */
window.NM = window.NM || {};
(() => {
const D = NM;

D.QUOTES = ["Non devi essere perfett{a}, devi solo esserci.","Ogni allenamento è un voto per la persona che stai diventando.","Piano non vuol dire fermo.","Oggi conta. Anche se è poco.","Le giornate no fanno parte della strada, non la cancellano.","Più forte di ieri basta e avanza.","Non riparti da zero: riparti dall'esperienza.","Una scelta buona alla volta.","La motivazione ti fa partire, l'abitudine ti porta lontano.","Sei {la} protagonista di questa storia: scrivi un bel capitolo oggi.","Il sudore di oggi è la sicurezza del traguardo.","Respira, allaccia le scarpe, il resto viene da sé.","Non serve sentirsi pront{e} per cominciare.","Ogni chilo sollevato è forza in più anche fuori dalla palestra.","Il progresso si vede prima nella testa, poi allo specchio.","Trattati come tratteresti {amica}.","La costanza batte l'intensità.","Hai già superato giornate difficili. Questa è solo un'altra.","Piccoli passi, grandi cambiamenti.","L'unico confronto è con chi eri ieri.","Fier{a} di te per esserti presentat{a}.","Muoversi è il modo più veloce per cambiare umore.","Anche il riposo fa parte del piano.","Il traguardo arriva comunque: arrivaci più forte.","Fai oggi qualcosa di cui ti ringrazierai al traguardo.","Brav{a}, anche solo per aver aperto l'app.","La forza non si trova, si costruisce.","No mercy. Per le scuse.","Il bilanciere non sa che giornata hai avuto. Fagli vedere chi sei.","Disciplina è ricordarti cosa vuoi davvero."];

D.FACTS = ["F:Il gluteo medio, sul lato del fianco, tiene stabile il bacino a ogni passo. Allenarlo aiuta anche a riempire la zona degli hip dips.","Il muscolo consuma più energia del grasso anche a riposo: costruirlo aiuta il metabolismo nel tempo.","Tra i nutrienti, le proteine sono quelle che saziano di più.","Dormire poco fa salire la grelina, l'ormone della fame.","Un bicchiere d'acqua prima dei pasti aiuta a sentirsi sazi prima.","Camminare in salita sul tapis roulant fa lavorare glutei e polpacci molto più che in piano.","Durante l'esercizio il corpo rilascia endorfine, che aiutano a migliorare l'umore.","F:Dopo le mestruazioni, nella fase follicolare, molte donne si sentono più energiche: ottimo momento per aumentare i carichi.","F:Nella fase luteale il corpo consuma un po' più di energia e la fame può aumentare: è normale.","Le misure spesso scendono anche quando la bilancia è ferma: succede quando perdi grasso e costruisci muscolo.","Il peso può oscillare di 1-2 kg in un giorno per acqua e sale: guarda la tendenza, non il singolo numero.","Le verdure grattugiate negli impasti aumentano volume e fibre quasi senza cambiare il sapore.","I gamberetti sono ricchissimi di proteine e poverissimi di grassi.","Rinforzare polpacci e caviglie aiuta molto chi passa tante ore in piedi.","Tonificare vuol dire costruire un po' di muscolo e perdere il grasso sopra: i pesi sono lo strumento migliore.","Non si dimagrisce in un punto solo: il grasso scende ovunque, ma l'allenamento decide la forma.","F:I pesi non fanno diventare grosse: per mettere tanta massa servono anni di allenamento specifico.","Una camminata di 10 minuti dopo i pasti aiuta la glicemia a restare più stabile.","Il fiato migliora in fretta con il cardio regolare, anche partendo da pochi minuti.","Il sovraccarico progressivo è la regola d'oro: un po' più di peso o una ripetizione in più nel tempo.","Durante il sonno profondo il corpo rilascia l'ormone della crescita, che aiuta a riparare i muscoli.","Anche una leggera disidratazione può ridurre la forza e far sembrare l'allenamento più faticoso.","Dopo 6-8 settimane di lavoro duro, una settimana più leggera aiuta il corpo a recuperare e tornare più forte.","Le ripetizioni lente in discesa fanno lavorare il muscolo di più e proteggono le articolazioni.","M:Per mettere massa servono un piccolo surplus di calorie e circa 1,6-2 g di proteine per kg di peso.","Scrivere i pesi che sollevi è il modo più sicuro per progredire: la memoria inganna, il diario no."];

/* Esercizi: n nome, g gruppo, t consiglio, k tipo (kg | bw | time), big = sale di 5 kg */
D.GROUPS = ["Glutei","Gambe","Petto","Schiena","Spalle","Braccia","Addome","Cardio"];
D.EX = {
legpress:{n:"Leg press",g:"Gambe",t:"Piedi larghi quanto le spalle, scendi finché la schiena resta appoggiata.",big:1},
legpressH:{n:"Leg press piedi alti",g:"Glutei",t:"Piedi alti sulla pedana: lavorano di più glutei e femorali.",big:1},
hipthrust:{n:"Hip thrust",g:"Glutei",t:"Spalle sulla panca, spingi coi talloni e stringi i glutei 1 s in alto.",big:1},
abductor:{n:"Abductor (macchina)",g:"Glutei",t:"Busto leggermente in avanti per centrare il gluteo medio. Ritorno lento."},
adductor:{n:"Adductor (macchina)",g:"Gambe",t:"Movimento controllato, senza far sbattere i pesi."},
lat:{n:"Lat machine",g:"Schiena",t:"Petto in fuori, porta la barra al petto pensando a gomiti in tasca."},
shoulder:{n:"Shoulder press manubri",g:"Spalle",t:"Seduta, schiena appoggiata, spingi in alto senza inarcare."},
plank:{n:"Plank",g:"Addome",t:"Pancia tirata dentro e glutei stretti: meglio corto e perfetto.",k:"time"},
goblet:{n:"Goblet squat",g:"Gambe",t:"Manubrio al petto, ginocchia in linea con le punte."},
rdl:{n:"Stacco rumeno",g:"Glutei",t:"Ginocchia morbide, spingi il sedere indietro, schiena dritta.",big:1},
sidelunge:{n:"Affondo laterale",g:"Glutei",t:"Siediti sulla gamba che piega, l'altra resta tesa."},
row:{n:"Pulley basso",g:"Schiena",t:"Petto alto, tira verso l'ombelico e stringi le scapole."},
lateral:{n:"Alzate laterali",g:"Spalle",t:"Manubri leggeri, gomiti morbidi, sali fino alle spalle."},
deadbug:{n:"Dead bug",g:"Addome",t:"Schiena incollata a terra, braccio e gamba opposti si allungano lenti.",k:"bw"},
stepup:{n:"Step-up su panca",g:"Glutei",t:"Spingi col tallone della gamba sopra, senza aiutarti con l'altra."},
kickback:{n:"Kickback al cavo",g:"Glutei",t:"Busto fermo, porta la gamba indietro stringendo il gluteo."},
clam:{n:"Clamshell con elastico",g:"Glutei",t:"Sul fianco, apri il ginocchio lento.",k:"bw"},
facepull:{n:"Face pull",g:"Spalle",t:"Corda all'altezza del viso, tira aprendo i gomiti."},
cablecrunch:{n:"Crunch al cavo",g:"Addome",t:"In ginocchio, arrotola la schiena portando i gomiti verso le cosce."},
revlunge:{n:"Affondo indietro",g:"Gambe",t:"Passo indietro, ginocchio davanti sopra la caviglia."},
dbrow:{n:"Rematore manubrio",g:"Schiena",t:"Mano e ginocchio sulla panca, tira il gomito verso il fianco."},
pushup:{n:"Push-up",g:"Petto",t:"Su rialzo è più facile: abbassalo man mano che diventi più forte.",k:"bw"},
sideplank:{n:"Plank laterale",g:"Addome",t:"Anche alte, linea dritta da testa a piedi.",k:"time"},
squat:{n:"Squat al multipower",g:"Gambe",t:"Scendi con controllo, petto alto, spingi coi talloni.",big:1},
bbsquat:{n:"Squat con bilanciere",g:"Gambe",t:"Bilanciere sui trapezi, scendi almeno a coscia parallela.",big:1},
legcurl:{n:"Leg curl",g:"Gambe",t:"Movimento lento soprattutto in discesa."},
legext:{n:"Leg extension",g:"Gambe",t:"Pausa di 1 s in alto, scendi lento."},
bulgarian:{n:"Affondo bulgaro",g:"Glutei",t:"Piede dietro sulla panca, busto un po' avanti per i glutei."},
chop:{n:"Woodchopper al cavo",g:"Addome",t:"Ruota dal busto tenendo le braccia tese."},
revcrunch:{n:"Reverse crunch",g:"Addome",t:"Porta le ginocchia al petto staccando il bacino.",k:"bw"},
pallof:{n:"Pallof press",g:"Addome",t:"Spingi il cavo avanti e resisti alla rotazione."},
slhip:{n:"Hip thrust una gamba",g:"Glutei",t:"Una gamba sola, a corpo libero o con un disco leggero."},
chest:{n:"Chest press (macchina)",g:"Petto",t:"Scapole indietro e giù, spingi senza staccare la schiena."},
bench:{n:"Panca piana bilanciere",g:"Petto",t:"Piedi a terra, scapole strette, bilanciere a metà petto.",big:1},
incline:{n:"Panca inclinata manubri",g:"Petto",t:"Panca a 30°, scendi lento fino al petto."},
fly:{n:"Croci ai cavi",g:"Petto",t:"Gomiti leggermente piegati, chiudi come per abbracciare un albero."},
triceps:{n:"Pushdown al cavo",g:"Braccia",t:"Gomiti fermi ai fianchi, distendi fino in fondo."},
overhead:{n:"French press manubrio",g:"Braccia",t:"Gomiti verso il soffitto, scendi dietro la testa."},
curl:{n:"Curl manubri",g:"Braccia",t:"Gomiti fermi, sali e scendi lento senza dondolare."},
hammer:{n:"Curl a martello",g:"Braccia",t:"Palmi che si guardano, gomiti fermi."},
calf:{n:"Calf raise in piedi",g:"Gambe",t:"Sali sulle punte, pausa in alto, scendi lento: ottimo anche per le caviglie."},
pullup:{n:"Trazioni assistite",g:"Schiena",t:"Alla macchina assistita: meno contrappeso = più forte."},
deadlift:{n:"Stacco da terra",g:"Schiena",t:"Bilanciere vicino alle tibie, spingi il pavimento via coi piedi.",big:1},
shrug:{n:"Scrollate manubri",g:"Spalle",t:"Sali dritto verso le orecchie, pausa, scendi lento."},
hyper:{n:"Hyperextension",g:"Glutei",t:"Arrotonda leggermente la schiena e spingi con i glutei.",k:"bw"},
crunch:{n:"Crunch",g:"Addome",t:"Stacca solo le scapole, mento lontano dal petto.",k:"bw"}
};

const W=(n,ex)=>({n,ex});
/* ex: [id, serie, ripetizioni "8-12" o "30 s"] */
D.PROG = {
basso:{
1:{name:"Livello 1 · Le basi",days:2,w:[W("Total body A",[["legpress",3,"10-12"],["hipthrust",3,"10-12"],["abductor",3,"12-15"],["lat",3,"10-12"],["shoulder",3,"8-10"],["plank",3,"20 s"]]),W("Total body B",[["goblet",3,"8-10"],["rdl",3,"8-10"],["sidelunge",2,"8"],["row",3,"10-12"],["lateral",3,"12-15"],["deadbug",3,"8"]])]},
2:{name:"Livello 2 · Si sale",days:3,w:[W("Glutei e fianchi",[["hipthrust",4,"8-10"],["abductor",4,"12-15"],["stepup",3,"10"],["kickback",3,"10-12"],["clam",3,"15"]]),W("Parte alta",[["lat",4,"8-10"],["row",3,"10-12"],["shoulder",3,"8-10"],["lateral",3,"12-15"],["facepull",3,"12-15"],["cablecrunch",3,"10-12"]]),W("Total body",[["legpressH",4,"8-10"],["rdl",3,"8-10"],["revlunge",3,"10"],["dbrow",3,"10"],["pushup",3,"8"],["sideplank",3,"20 s"]])]},
3:{name:"Livello 3 · Forma piena",days:4,w:[W("Glutei e fianchi",[["hipthrust",4,"6-8"],["abductor",4,"12-15"],["stepup",3,"10"],["kickback",3,"10-12"],["clam",3,"20"]]),W("Parte alta",[["lat",4,"8-10"],["row",4,"8-10"],["shoulder",3,"8-10"],["lateral",4,"10-12"],["facepull",3,"12-15"],["cablecrunch",3,"10-12"]]),W("Gambe e addome",[["squat",4,"6-8"],["rdl",4,"6-8"],["legcurl",3,"10-12"],["bulgarian",3,"8"],["chop",3,"10"],["revcrunch",3,"10"]]),W("Spalle, schiena e glutei",[["dbrow",3,"10"],["shoulder",3,"8-10"],["lateral",3,"12-15"],["slhip",3,"10"],["kickback",3,"10-12"],["pallof",3,"10"]])]}
},
alto:{
1:{name:"Livello 1 · Le basi",days:2,w:[W("Total body A",[["legpress",3,"10-12"],["chest",3,"8-10"],["lat",3,"10-12"],["shoulder",3,"8-10"],["legcurl",3,"10-12"],["plank",3,"30 s"]]),W("Total body B",[["goblet",3,"8-10"],["rdl",3,"8-10"],["row",3,"10-12"],["pushup",3,"10"],["lateral",3,"12-15"],["deadbug",3,"8"]])]},
2:{name:"Livello 2 · Si sale",days:3,w:[W("Petto, spalle e tricipiti",[["bench",4,"6-8"],["incline",3,"8-10"],["shoulder",3,"8-10"],["lateral",3,"12-15"],["triceps",3,"10-12"],["cablecrunch",3,"10-12"]]),W("Gambe",[["bbsquat",4,"6-8"],["legpress",3,"10-12"],["rdl",3,"8-10"],["legcurl",3,"10-12"],["calf",3,"12-15"]]),W("Schiena e bicipiti",[["pullup",4,"6-8"],["row",3,"10-12"],["dbrow",3,"10"],["facepull",3,"12-15"],["curl",3,"10-12"],["sideplank",3,"30 s"]])]},
3:{name:"Livello 3 · Forma piena",days:4,w:[W("Petto e spalle",[["bench",4,"5-8"],["incline",3,"8-10"],["shoulder",4,"6-8"],["lateral",4,"10-12"],["fly",3,"12-15"],["triceps",3,"10-12"]]),W("Gambe e glutei",[["bbsquat",4,"5-8"],["rdl",4,"6-8"],["bulgarian",3,"8"],["legcurl",3,"10-12"],["calf",4,"12-15"]]),W("Schiena e braccia",[["deadlift",3,"5"],["pullup",4,"6-8"],["row",4,"8-10"],["facepull",3,"12-15"],["curl",3,"10-12"],["hammer",3,"10-12"]]),W("Total body e addome",[["legpressH",3,"10-12"],["pushup",3,"12"],["dbrow",3,"10"],["chop",3,"10"],["revcrunch",3,"12"],["pallof",3,"10"]])]}
}};

D.WARM = ["5 min di camminata o bici","Cerchi con le caviglie, 10 per lato","Sollevamenti sui polpacci lenti, 2×12","Ponte glutei a corpo libero, 2×12","Rotazioni delle spalle, 2×10","1 serie leggera del primo esercizio"];
D.COOL = ["Flessori dell'anca, 30 s per lato","Figura 4 per i glutei, 30 s per lato","Polpacci al muro, 30 s per lato","Pettorali e spalle allo stipite, 30 s"];

D.PHASES = {
mes:{n:"Mestruale",c:"#ff4d8d",msg:"Versione dolce: una serie in meno, carichi comodi, più mobilità. Se oggi va solo una camminata, va benissimo.",soft:true},
fol:{n:"Follicolare",c:"#ffb020",msg:"Energia in salita: è il momento migliore per spingere sui carichi."},
ovu:{n:"Ovulatoria",c:"#ff7a1a",msg:"Picco di forza: ottimo giorno per un record, ma riscaldati bene."},
lut:{n:"Luteale",c:"#b48ead",msg:"Carichi normali e recuperi un po' più lunghi. Negli ultimi giorni ascolta il corpo."}};

D.RECIPES = [
{n:"Polpette di pollo con zucchine nascoste",cat:"Meal prep",carb:false,kcal:280,p:32,t:"35 min · 4 porzioni",ing:["500 g macinato di pollo","2 zucchine grattugiate e strizzate","1 uovo","30 g parmigiano","aglio, prezzemolo, sale","400 g passata di pomodoro"],st:["Mescola tutto (le zucchine spariscono nell'impasto).","Forma 16 polpette e cuoci in forno a 200 °C per 20 min.","Finisci 10 min in padella nella passata con origano."]},
{n:"Bowl gamberetti e avocado",cat:"Pranzo in 10 min",carb:false,kcal:330,p:30,t:"5 min",ing:["150 g gamberetti già cotti","½ avocado","½ cetriolo","pomodorini","rucola","lime, peperoncino, sale"],st:["Taglia tutto a cubetti.","Condisci con lime, peperoncino e un filo d'olio.","Nel box: l'avocado taglialo al momento."]},
{n:"Quadrotti di frittata al forno con spinaci e feta",cat:"Meal prep",carb:false,kcal:210,p:15,t:"30 min · 4 porzioni",ing:["6 uova","200 g spinaci frullati fini","80 g feta","1 cipollotto","pepe"],st:["Frulla gli spinaci con le uova.","Versa in teglia con carta forno, aggiungi feta e cipollotto.","Forno a 180 °C per 25 min, poi taglia a quadrotti."]},
{n:"Burger di tacchino segreti",cat:"Meal prep",carb:false,kcal:230,p:28,t:"25 min · 4 burger",ing:["500 g macinato di tacchino","150 g cavolfiore grattugiato","1 carota grattugiata","paprika dolce, aglio in polvere, sale"],st:["Impasta tutto e forma 4 burger.","Friggitrice ad aria a 190 °C per 12 min, oppure forno a 200 °C per 18 min.","Con salsa yogurt e senape sono una bomba."]},
{n:"Toast avocado e uova",cat:"Pasto con carbo",carb:true,kcal:450,p:20,t:"10 min",ing:["2 fette di pan carré integrale","½ avocado","2 uova","semi di sesamo","lime, sale, pepe"],st:["Tosta il pane.","Strapazza le uova in padella antiaderente, morbide.","Schiaccia l'avocado con lime e sale, poi uova e semi sopra."]},
{n:"Salmone al cartoccio",cat:"Cena",carb:false,kcal:380,p:33,t:"25 min",ing:["150 g salmone","pomodorini","1 zucchina a julienne sottilissima","olive e capperi","origano, limone"],st:["Tutto in un foglio di carta forno, la zucchina sotto il salmone.","Chiudi bene e cuoci a 200 °C per 18 min."]},
{n:"Muffin salati uova e verdure",cat:"Colazione o snack",carb:false,kcal:170,p:13,t:"30 min · 12 muffin (2 a porzione)",ing:["8 uova","1 peperone a dadini piccoli","1 manciata di spinaci tritati","80 g prosciutto cotto a cubetti","40 g parmigiano"],st:["Sbatti le uova con tutto il resto.","Versa negli stampi da muffin.","Forno a 180 °C per 20 min. In frigo durano 4 giorni."]},
{n:"Caesar leggera con pollo al forno",cat:"Pranzo in 10 min",carb:false,kcal:350,p:40,t:"Prep 25 min, poi 5 min",ing:["150 g petto di pollo","2 cucchiai yogurt greco + paprika per marinare","lattuga romana","Salsa: 3 cucchiai yogurt greco, senape, limone, 10 g parmigiano"],st:["Marina il pollo nello yogurt, poi forno a 200 °C per 20 min.","Taglialo a strisce e tienilo in frigo.","Al lavoro: lattuga, pollo e salsa nel barattolo."]},
{n:"Chili di tacchino",cat:"Pasto con carbo",carb:true,kcal:360,p:34,t:"40 min · 4 porzioni",ing:["500 g macinato di tacchino","2 peperoni","1 cipolla","1 carota frullata nella passata","1 lattina di fagioli rossi","passata, cumino, paprika, peperoncino"],st:["Rosola cipolla e carne in pentola.","Aggiungi peperoni, passata con la carota frullata e spezie.","Cuoci 25 min, poi i fagioli per gli ultimi 5."]},
{n:"Pizza di cavolfiore",cat:"Cena",carb:false,kcal:300,p:22,t:"40 min · 2 porzioni",ing:["400 g cavolfiore grattugiato","1 uovo","40 g mozzarella grattugiata","passata, origano","100 g mozzarella light per sopra"],st:["Cuoci il cavolfiore 5 min in padella e strizza benissimo.","Impasta con uovo e mozzarella, stendi sottile: 220 °C per 15 min.","Condisci e rimetti in forno 5 min."]},
{n:"Vellutata arancio con gamberetti",cat:"Cena",carb:false,kcal:260,p:26,t:"35 min · 3 porzioni",ing:["500 g zucca","2 carote","1 porro","brodo vegetale","300 g gamberetti","aglio, paprika affumicata"],st:["Cuoci zucca, carote e porro nel brodo 20 min.","Frulla liscia.","Salta i gamberetti con aglio e paprika e mettili sopra."]},
{n:"Yogurt greco e frutti rossi",cat:"Colazione o snack",carb:false,kcal:180,p:17,t:"2 min",ing:["170 g yogurt greco 0%","80 g frutti rossi","10 g mandorle a lamelle","cannella"],st:["Tutto in una ciotola o in un barattolo."]},
{n:"Wrap di lattuga con gamberetti",cat:"Pranzo in 10 min",carb:false,kcal:220,p:28,t:"5 min",ing:["foglie grandi di lattuga iceberg","150 g gamberetti cotti","2 cucchiai yogurt greco + lime + erba cipollina","cetriolo a bastoncini"],st:["Fai la salsa allo yogurt.","Riempi le foglie, arrotola e mangia."]},
{n:"Pollo alla cacciatora al forno",cat:"Meal prep",carb:false,kcal:320,p:35,t:"50 min · 4 porzioni",ing:["4 sovracosce senza pelle","400 g passata","2 peperoni","1 cipolla","olive nere","rosmarino, aglio"],st:["Tutto in una pirofila.","Forno a 190 °C per 45 min, coperto per i primi 25."]},
{n:"Riso, pollo e verdure saltate",cat:"Pasto con carbo",carb:true,kcal:520,p:42,t:"20 min",ing:["80 g riso basmati crudo","150 g petto di pollo a dadini","verdure miste saltate in padella","salsa di soia, zenzero"],st:["Cuoci il riso.","Salta il pollo in padella con verdure, soia e zenzero.","Unisci tutto: ottimo pasto dopo l'allenamento."]},
{n:"Overnight oats proteici",cat:"Colazione o snack",carb:true,kcal:390,p:30,t:"5 min la sera prima",ing:["50 g fiocchi d'avena","150 g yogurt greco","100 ml latte","1 cucchiaio di burro d'arachidi","frutti rossi"],st:["Mescola avena, yogurt e latte in un barattolo.","Frigo tutta la notte, al mattino frutta e burro d'arachidi."]}];

D.MOODS = ["Giù","Così così","Ok","Bene","Alla grande"];
D.ENERGY = ["A terra","Bassa","Media","Buona","Al top"];
D.SLEEPQ = ["Pessimo","Agitato","Normale","Buono","Profondo"];
D.FIELDS = [["peso","Peso","kg"],["seno","Seno","cm"],["vita","Vita","cm"],["addome","Addome (ombelico)","cm"],["fianchi","Fianchi","cm"],["coscia","Coscia","cm"],["braccio","Braccio","cm"],["polpaccio","Polpaccio","cm"]];
D.DEF = {f:{seno:92,vita:76,addome:90,fianchi:110,coscia:62,braccio:30,polpaccio:37},m:{seno:100,vita:88,addome:92,fianchi:100,coscia:58,braccio:33,polpaccio:38}};
D.SHIFT = {"":["",""],M:["Mattina","M"],P:["Pomeriggio","P"],I:["Giornata intera","I"],L:["Libero","L"]};
D.SHIFT_ORDER = ["","M","P","I","L"];

/* palette: a e b sono i due colori del gradiente */
D.PALS = {
aurora:{n:"Aurora",a:"#ff3d7f",b:"#ff9a3d"},
elettrico:{n:"Elettrico",a:"#2f6bff",b:"#22d3ee"},
veleno:{n:"Veleno",a:"#a3e635",b:"#14b8a6",on:"#0b0f0a"},
lava:{n:"Lava",a:"#ff2d2d",b:"#ffb000"},
viola:{n:"Ultravioletto",a:"#8b5cf6",b:"#ec4899"},
oro:{n:"Oro",a:"#f5b700",b:"#ff7a00",on:"#120d00"},
menta:{n:"Menta",a:"#10b981",b:"#a3e635",on:"#04140d"},
ghiaccio:{n:"Ghiaccio",a:"#7dd3fc",b:"#c4b5fd",on:"#0b1020"}};
D.MODES = {dark:"Scuro",light:"Chiaro",auto:"Automatico"};

D.LVL = ["Scintilla","Fiamma","Brace","Fuoco vivo","Fenice","Leggenda","Immortale"];
})();

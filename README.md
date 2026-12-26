# NO MERCY

App di allenamento per due: schede serie per serie con coach, calorie, acqua e sonno, silhouette 3D, report e profilo di coppia.

## Pubblicarla con GitHub Pages
1. Crea un nuovo repository (anche privato va bene con GitHub Pro, altrimenti pubblico).
2. Carica tutti i file mantenendo la cartella `js/` (Add file → Upload files).
3. Settings → Pages → Source: "Deploy from a branch", branch `main`, cartella `/ (root)` → Save.
4. Dopo un minuto l'app è online su `https://TUO-UTENTE.github.io/NOME-REPO/`.

Nota: fuori da Claude i dati restano salvati sul telefono di chi la usa. La parte di coppia (bacheca, chat, profilo del partner) e le foto online funzionano solo collegando un database esterno.

## Tutorial
Parte da solo dopo la creazione del profilo. Si riapre dal cerchio in alto a destra → **Guida e tutorial**. Tutti i testi sono in `js/tutorial.js`.

## Corpo 3D
`assets/body_f.bin` e `assets/body_m.bin` derivano dai modelli di [MakeHuman](https://github.com/makehumancommunity/makehuman), rilasciati con licenza CC0. Il motore è in `js/body3d.js`.

## Tempi dell'allenamento
Calcoli, suono e schermo acceso sono in `js/tempi.js`. Le icone dell'app sono in `icons/`, il manifest in `manifest.webmanifest`.

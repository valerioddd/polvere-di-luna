# Stile "Officina Lunare"

Guida di stile di Polvere di Luna. **Ogni nuova schermata, pannello, pulsante, elemento dell'HUD, modello 3D o animazione deve seguirla.** Le regole della UI sono nelle variabili CSS in `:root` e nella sezione `/* ===== STILE OFFICINA LUNARE ===== */` di `Polvere di Luna.html`. Le regole 3D sono nella tabella `REAL`, in `toon()`, `astroModel()`, `vehDetails()` e `bldDetails()`. Per un elemento nuovo riusa prima classi e funzioni esistenti.

## Idea

Un cartone animato 3D "pulito" con tanti dettagli, a metà tra il vintage industriale anni '60-'70 e lo spaziale. Sembra un giocattolo di qualità o un modellino: forme morbide e un po' massicce, superfici lisce e opache, niente contorni neri, ma ogni oggetto è pieno di piccoli particolari da veicolo da lavoro: griglie di aerazione, fari, paraurti, strisce colorate, oblò, rivetti, spie.

È uno stile **nostro**: niente loghi, nomi, personaggi o modelli presi da altri giochi. Le visiere sono vetro nero lucido (niente facce o occhi disegnati), l'emblema è quello di Polvere di Luna (falce di Luna con scopa).

## Tavolozza

| Ruolo | Colore | Uso |
|---|---|---|
| Carrozzeria | crema `#eeeae2` | scocche di mezzi, edifici, tute |
| Telaio | antracite `#2c2f36` | paraurti, griglie, ruote, telai, finestrini spenti |
| Accento 1 | ruggine `#d2553a` | strisce, dettagli di sicurezza, pericolo |
| Accento 2 | senape `#e2a93b` | setole delle spazzole, spie, azione principale, soldi |
| Vetro | azzurro `#7fb6d6` | finestre, cupole, fari spenti |
| Metallo | alluminio `#b9bcc2` | mozzi, antenne, tubi |
| Regolite | grigio-lavanda `#b8b6c4` (polvere) e `#8a889a` (pulito) | suolo |
| Ombra | blu-lavanda | le ombre non sono mai nere: hanno una tinta fredda |
| Cielo | nero `#04040a` | stelle, Terra grande e colorata |

Colori dei giocatori (strisce sulla tuta): tu senape, l'amico ruggine.

## 3D

- **Materiali:** `toon()` crea `MeshStandardMaterial` opachi (roughness .5–.8); `paint()` crea vernice lucida da giocattolo (`MeshPhysicalMaterial` con clearcoat) per scocche, caschi e visiere. Metalness solo 0 o 1, mai valori intermedi. Niente contorni.
- **Forme:** scatole con spigoli arrotondati (`rbox()`), gomme con spalla tonda, sfere e capsule per i corpi. Le scatole nette solo per dettagli sottili (strisce, griglie).
- **Prestazioni:** materiali e geometrie condivisi (cache in `toon`, `paint`, `rbox`); un materiale proprio solo se il gioco lo modifica (es. spie con `emissive`). Molti oggetti uguali con `InstancedMesh`.
- **Luce:** illuminazione a tre punti: Sole caldo (con ombre), luce di riempimento fredda dal lato opposto, luce ambiente fredda. Le ombre sono morbide e blu-lavanda. Ombre portate solo su computer.
- **Suolo:** regolite grigio-lavanda chiara con sassolini sparsi. Le zone pulite sono più scure e lisce.
- **Astronauta:** proporzioni un po' tozze, casco grande con visiera nera lucida, scatola di comando sul petto con pulsanti, cintura, zaino grigio, guanti e stivali grigi, fasce colorate su braccia e gambe.
- **Mezzi:** scocca crema, telaio e paraurti antracite, due fari, lampeggiante senape sul tetto, striscia ruggine sui fianchi, ruote massicce con mozzo in alluminio. Le spazzole hanno setole senape.
- **Edifici:** pannelli crema, fasce ruggine, griglie di aerazione antracite, finestre alte azzurre, porte con cornice.
- **Movimento:** gravità lunare: passi lunghi e saltellanti, mezzi che ondeggiano piano, polvere che ricade lenta.

## Interfaccia

- **HUD:** chip antracite semitrasparenti con angoli tondi (12px) e una doppia striscia ruggine-senape in alto. Numeri grandi in Barlow Condensed.
- **Pannelli:** corpo crema, testata antracite con titolo crema MAIUSCOLO e doppia striscia sotto. Le voci sono schede bianche arrotondate con ombra morbida.
- **Pulsanti:** senape con testo antracite MAIUSCOLO, angoli 10px, ombra piena antracite di 3px che si schiaccia alla pressione. Secondari: contorno antracite.
- **Barre:** tonde, riempimento senape, ruggine quando piene.
- **Notifiche:** chip antracite con barra colorata a sinistra.
- **Tasti touch:** tondi, plastica crema con bordo antracite. Il tasto Pulisci è senape.
- **Caratteri:** Barlow Condensed 600–700 per titoli, numeri e pulsanti; Nunito 600–800 per il testo.
- **Focus:** anello azzurro `#4fb3c8` di 3px, uguale per tastiera, controller (`body.gpnav`) e touch.
- **Movimento UI:** comparse rapide con un piccolo rimbalzo (~.2s). Tutto si spegne con `prefers-reduced-motion`.

## Icone

SVG nello sprite all'inizio del `<body>` (simboli `#i-…`), tratto `currentColor` 2.2 con angoli tondi. Si usano con `<svg class="ic"><use href="#i-nome"/></svg>`.

## Accessibilità e comandi

- Testo almeno 12px, contrasto pieno.
- Tasti touch almeno 44px.
- Ogni elemento funziona con tastiera, mouse, controller e touch (vedi `CLAUDE.md`).

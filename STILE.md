# Stile "Officina Lunare"

Guida di stile di Polvere di Luna. **Ogni nuova schermata, pannello, pulsante, elemento dell'HUD, modello 3D o animazione deve seguirla.** Le regole della UI sono nelle variabili CSS in `:root` e nella sezione `/* ===== STILE OFFICINA LUNARE ===== */` di `Polvere di Luna.html`. Le regole 3D sono nella sezione `modelli 3D` del file: la libreria (`initMats`, `accent`, `gLathe`, `gSide`, `gFront`, `gRBox`, `gTube`, `wheelAt`, `rollerAt`…) e i costruttori `mk…` (`mkAstro`, `mkHandTool`, `mkVehicle`, `mkHab`, `mkMachine`, `mkTeresa`, `mkTruck`…). Per un elemento nuovo riusa prima classi e funzioni esistenti.

## Idea

Un cartone animato 3D "pulito" con tanti dettagli, a metà tra il vintage industriale anni '60-'70 e lo spaziale. Sembra un giocattolo di qualità o un modellino: forme morbide e un po' massicce, superfici lisce e opache, niente contorni neri, ma ogni oggetto è pieno di piccoli particolari da veicolo da lavoro: griglie di aerazione, fari, paraurti, strisce colorate, oblò, rivetti, spie.

È uno stile **nostro**: niente loghi, nomi, personaggi o modelli presi da altri giochi. I caschi sono bolle di vetro con dentro una calotta scura (niente facce o occhi disegnati), l'emblema è quello di Polvere di Luna (falce di Luna con scopa).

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

I modelli sono costruiti da zero partendo dalla **funzione** di ogni oggetto: la forma racconta il lavoro che fa.

- **Linguaggio di forme:** profili torniti (`gLathe`, `gLatheAx`) per tutto ciò che è tondo (serbatoi, cupole, gomme, tramogge, pali); sagome laterali estruse con bordi smussati (`gSide`) per le carrozzerie; sagome frontali estruse (`gFront`) per archi, porte e pezzi piatti; tubi curvi (`gTube`) per telai e roll-bar; `gRBox` solo per scatole piccole (consolle, zaini, sedili).
- **Materiali:** pochi materiali condivisi in `MK.mat`: vernice lucida con clearcoat (`shell`, `rust`, `mustard`, `accent(colore)`), opachi (`char`, `gray`, `suit`, `paving`), metalli con metalness 1 (`alu`, `steel`, `copper`, `foil`), vetro trasparente (`glass`) e scuro (`glassD`), luci emissive (`lamp`, `beacon`, `heat`, `screen`). Mai metalness intermedia. Niente contorni. Un materiale proprio solo se il gioco lo modifica (la spia delle macchine).
- **Prestazioni:** geometrie in cache (`G`), pezzi ripetuti uniti in una geometria (`gMerge`: tasselli, cingoli) o con `InstancedMesh` (rocce, sassolini, nastri, capsule).
- **Luce:** tre punti: Sole caldo con ombre (solo su computer), riempimento freddo dal lato opposto, ambiente freddo. Ombre morbide blu-lavanda.
- **Suolo:** regolite grigio-lavanda con sassolini; rocce da icosaedri deformati (`gRock`).
- **Astronauta (`mkAstro`):** casco a bolla di vetro con calotta scura e cuffie, tuta imbottita con giunture a soffietto su gomiti e ginocchia, scatola di comando con tre pulsanti, zaino con due bombole, spalline, polsini e fasce del colore del giocatore (tu senape, l'amico ruggine).
- **Attrezzi (`mkHandTool`):** manico telescopico in alluminio; testa che cresce con la larghezza di pulizia: spazzolino a ciuffi, scopa a ventaglio, spazzolone a spinta con rotelle.
- **Mezzi (`mkVehicle`):** ognuno ha la sua forma: monopattino, carrello a rullo da spingere, moto con serbatoio a goccia, trattore con roll-bar, buggy con gabbia tubolare, livellatrice con lama curva e cabina a bolla, aeroscivolante a disco con ventole intubate, mietitrebbia con aspo a pale, slitta su pattini, gatto delle nevi a cingoli. Ruote a spalla tonda con tasselli che girano con la velocità.
- **Spazzole (`rollerAt`):** rullo a setole senape; magnetico con bobine di rame (zona 1), termico con pale incandescenti (zona 2), polare con punte d'acciaio (zona 3).
- **Edifici:** modulo abitativo a cupola nervata con oblò e camera stagna, chiosco della stazione, museo a rotonda con colonnato, garage ad arco con portone a doghe; impianto con compressore, pressa a portale, forno a campana e trasformatore con gemma sospesa.
- **Dettagli ricorrenti:** fari (`lampAt`), lampeggianti (`beaconAt`), griglie (`ventAt`), anelli di pericolo (`hazardRing`), sedili (`seatAt`).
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

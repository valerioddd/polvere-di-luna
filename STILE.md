# Stile "Officina Lunare"

Guida di stile di Polvere di Luna. **Ogni nuova schermata, pannello, pulsante, elemento dell'HUD, modello 3D o animazione deve seguirla.** Le regole della UI sono nelle variabili CSS in `:root` e nella sezione `/* ===== STILE OFFICINA LUNARE ===== */` di `Polvere di Luna.html`. Le regole 3D sono nella sezione `modelli 3D` del file: la libreria (`initMats`, `accent`, `gLathe`, `gSide`, `gFront`, `gRBox`, `gTube`, `wheelAt`, `rollerAt`…) e i costruttori `mk…` (`mkAstro`, `mkHandTool`, `mkVehicle`, `mkHab`, `mkMachine`, `mkTeresa`, `mkTruck`…). Per un elemento nuovo riusa prima classi e funzioni esistenti.

## Idea

Un cartone animato 3D "pulito" con tanti dettagli, a metà tra il vintage industriale anni '60-'70 e lo spaziale. Sembra un giocattolo di qualità o un modellino: forme morbide e un po' massicce, superfici lisce e opache, niente contorni neri, ma ogni oggetto è pieno di piccoli particolari da veicolo da lavoro: griglie di aerazione, fari, paraurti, strisce colorate, oblò, rivetti, spie.

È uno stile **nostro**: niente loghi, nomi, personaggi o modelli presi da altri giochi. I caschi sono bolle di vetro con dentro una calotta scura su cui si accendono **due occhi nostri**: pillole crema con pupilla antracite e riflesso, su uno schermo curvo (`mkFace`). Si muovono (seguono le curve, da fermi si guardano intorno), sbattono le palpebre e cambiano espressione: felice ad archi, stupito, concentrato mentre pulisci, stanco a sacca piena, imbronciato sui "no", assonnato da fermo. Mai occhi ovali azzurri o altre facce prese da altri giochi, l'emblema è quello di Polvere di Luna (falce di Luna con scopa).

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
- **Sabbia a gradini** (shader del suolo in `setupScene`, stile cartone compatto): la polvere è disegnata in tre gradini netti, pulito (roccia lavanda scura), spazzolato e intatto, decisi da quanta polvere resta rispetto all'inizio (`edgeTex` canale B). Appena la scopa passa, lo strato scende di un gradino; quando la cella è pulita compare la roccia. Mai quadretti o pixel: la griglia delle celle (`dustTex`, filtro lineare) è letta con una curva Catmull-Rom che passa esattamente per il valore di ogni cella, così anche una sola passata di spazzolino resta visibile dove è passata la scopa. Il bordo è appena ondulato (circa 20 cm, meno della spazzola). Sul ciglio di ogni gradino una linea chiara, ai piedi un'ombra lavanda portata dal lato opposto al Sole e un filo di occlusione. Bordi di esagoni e regioni sono linee sottili e lisce (`edgeTex` canali R e G). Su touch `LOWQ` usa meno letture.
- **Astronauta (`mkAstro`):** casco a bolla di vetro con calotta scura e cuffie, tuta imbottita con giunture a soffietto su gomiti e ginocchia, scatola di comando con tre pulsanti, zaino con due bombole, spalline, polsini e fasce del colore del giocatore (tu senape, l'amico ruggine).
- **Attrezzi (`mkHandTool`):** manico telescopico in alluminio; testa che cresce con la larghezza di pulizia: spazzolino a ciuffi, scopa a ventaglio, spazzolone a spinta con rotelle.
- **Mezzi (`mkVehicle`):** ognuno ha la sua forma: monopattino, carrello a rullo da spingere, moto con serbatoio a goccia, trattore con roll-bar, buggy con gabbia tubolare, livellatrice con lama curva e cabina a bolla, aeroscivolante a disco con ventole intubate, mietitrebbia con aspo a pale, slitta su pattini, gatto delle nevi a cingoli. Ruote a spalla tonda con tasselli che girano con la velocità.
- **Spazzole (`rollerAt`):** rullo a setole senape; magnetico con bobine di rame (zona 1), termico con pale incandescenti (zona 2), polare con punte d'acciaio (zona 3).
- **Edifici:** modulo abitativo a cupola nervata con oblò e camera stagna, chiosco della stazione, museo a rotonda con colonnato, garage ad arco con portone a doghe; impianto con compressore, pressa a portale, forno a campana e trasformatore con gemma sospesa.
- **Dettagli ricorrenti:** fari (`lampAt`), lampeggianti (`beaconAt`), griglie (`ventAt`), anelli di pericolo (`hazardRing`), sedili (`seatAt`).
- **Movimento:** gravità lunare: passi lunghi e saltellanti, mezzi che ondeggiano piano, polvere che ricade lenta.

## 3D: dettagli (Officina Lunare 2)

Tutti i modelli sono stati rifatti con molti più particolari. Le forme restano nostre: gli screenshot di altri giochi servono solo come riferimento per la quantità di dettaglio, mai per copiarne personaggi, loghi o veicoli.

- **Kit di dettaglio** (sezione `modelli 3D`): `windowAt` (vetro scuro con cornice e riflesso), `mirrorAt`, `handleAt`, `fenderAt` (parafango con bordino), `bumperAt` (paraurti con indicatori ambra), `lightBarAt`, `stripe2` (doppia striscia ruggine-senape), `steerAt`, `dashAt` (schermo e quadrante), `seatAt` (cuciture, poggiatesta, cintura), `springAt` (molle), `hoseAt`, `bolts`/`boltRing`, `hatchAt` (portelli imbullonati), `discBrushAt`, `dishAt`, `ladderAt`, `railAt`.
- **Decalcomanie su canvas** (`decalAt`): emblema, targa con numero del mezzo, strisce di pericolo, avvisi, quadranti, schermi accesi, scritte. Niente immagini esterne.
- **Ruote** con spalla tonda, tasselli, cerchio a razze con fori, bulloni e coprimozzo senape. **Spazzole** con flange, motorino e setole bicolore. **Cofani** crema con nervature del colore del mezzo e striscia di pericolo.
- **Astronauta:** tuta trapuntata, imbracatura, scatola di comando con schermo, tubi verso lo zaino, collare imbullonato, casco con calotta posteriore e cuffie, guanti con dita, ginocchiere, scarponi con suola scolpita. Gomiti e ginocchia sono cerniere vere (`userData.lower`): seduto piega le ginocchia, camminando le flette.
- **Prestazioni:** `bakeDeep` unisce i pezzi statici per materiale (pochi disegni per modello, geometrie in cache per chiave). Le parti che si muovono (`dyn`: ruote, spazzole, arti, rotori, pistone, gemma) restano separate e vengono unite al loro interno. Anelli, sfere e scatole arrotondate hanno una suddivisione proporzionale alla misura.
- Materiali nuovi: `panel`, `plastic`, `seat`, `grip`, `glove`, `chrome`, `mesh`, luci `amber`, `tail`, `green`, `stat`. Restano le regole: mai metalness intermedia, niente contorni.

## 3D: sopravvivenza (stazione, serra, alieni)

Tutto disegnato da noi con il kit esistente, senza copiare alieni o navicelle di altri giochi o film.

- **Interno della stazione:** stanza circolare con pavimento a tasselli, costole d'alluminio alle pareti, oblò che mostra il cielo vero (giorno, notte, Terra). Mobili con funzione leggibile: letto a cuccetta con coperta senape, armadietto del ripostiglio, dispensa con cucina a piastra, radio con quadranti, terminale, rastrelliera delle armi. Ogni postazione ha una targhetta come quelle esterne.
- **Serra:** volta a botte di vetro con costole d'alluminio, vasche in ruggine con bordo senape, piante che crescono in 4 stadi (`plantMesh3`), lampade LED e riscaldatore visibili quando comprati.
- **Navicelle (`mkSaucer`):** dischi retrò anni '60 in crema e ruggine, cupola di vetro con un nucleo verde luminoso, luci ambra sul bordo, tre zampe. Prima dell'atterraggio un cono di luce chiaro segna il punto. La nave madre è la stessa forma più grande e scura, con quattro torrette.
- **Alieni (`mkAlien`):** sagome tonde e buffe, non spaventose: Verdini a goccia verde con antenna, Cristallini con placche sfaccettate, Ronzoni con ali trasparenti, Scudati con una bolla azzurra che si accende quando lo scudo regge. Barra della salute sopra la testa.
- **Difese:** torrette su treppiede con canna corta senape, antiaerea a doppia canna, cupola scudo azzurra trasparente.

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

## Dettagli (Officina Lunare 2)

Sezione `/* ===== OFFICINA LUNARE 2 ===== */` in fondo allo stile. Tutto quello che è nuovo riusa questi pezzi:

- **Placche:** i chip dell'HUD sono lamiere antracite con luce dall'alto (`--plate`, `--plate-hi`), doppia striscia ruggine-senape e **rivetti** agli angoli (`--rv`, sui riquadri grandi e sulla testata dei pannelli).
- **Etichette strumento:** testo piccolo MAIUSCOLO spaziato con una spia verde (`.hlbl`), come "Fondi della base". Le etichette a destra hanno una spia del loro colore (regione senape, Luna verde, energia azzurra, stanza bianca lampeggiante).
- **Fondi animati:** il numero scorre verso il valore vero (`hudAnim`), fa un piccolo salto dorato quando entrano soldi e trema in ruggine quando escono.
- **Barre:** canale incassato, riempimento verniciato (`--mustard-g`, `--rust-g`) e tacche ogni 10%; piena = ruggine che pulsa.
- **Minimappa:** ghiera metallica con 12 tacche, vetro con riflesso e freccia senape di marcia al centro.
- **Notifiche:** placca con barra colorata a sinistra e una sottile barra in basso che si consuma con la durata.
- **Pannelli:** carta da progetto (griglia leggera), testata zigrinata con emblema tondo e rivetti; le voci acquistabili hanno il bordo sinistro senape; schede con sottolineatura senape; ✕ che ruota.
- **Schermata iniziale:** badge con emblema, titolo a cinque strati (ruggine, senape, antracite), scheda di missione con rivetti, ingresso a cascata.
- **Accesso con Google:** nella scheda di missione, un pulsante senape come gli altri con il logo "G" a colori in un tondo bianco (l'unico colore esterno ammesso, perché è il marchio di Google). Il giocatore collegato appare in una striscia tratteggiata con un gettone tondo senape bordato di antracite (l'iniziale in Barlow Condensed), nome ed email. Il riquadro *Porta nel mio account* è una nota con fondo senape trasparente e bordo senape. Niente foto del profilo: non si caricano immagini da Google.
- **Vignettatura** leggera sul bordo della scena, raggi lenti dietro "Luna pulita!".
- Emblema SVG `#i-emblem` (falce di Luna con scopa e stellina), nota `#i-note`.
- Ogni animazione nuova si spegne con `prefers-reduced-motion`.

## Suono

- **Bus:** musica (filtro che si chiude a 2,6 kHz quando un pannello è aperto, ducking sotto gli eventi grandi), effetti, interfaccia; riverbero condiviso; limitatore sul master (picchi sotto -3 dB, musica intorno a -23 dB RMS). Volumi in Menu → Opzioni, salvati in `pdl-audio`; il cursore è elevato al quadrato.
- **Effetti** tutti sintetizzati (`sfx`): campanelle FM per vendite ed esagoni, intonate sull'accordo che sta suonando; fanfara di ottoni morbidi per regioni, zone e reperti; allarme a due toni per le tempeste; boato per i meteoriti; soffio per il razzo; lancio della capsula; clic, schede, apertura e chiusura dei pannelli, "no" sui pulsanti non disponibili. Spazzola con fruscio "grattato", ronzio elettrico dei veicoli che sale con la velocità.
- **Musica** originale e generativa, "Lounge della Tranquillità": 92 BPM con un po' di swing, Re lidio / Si minore, pad di seghe stonate, basso pizzicato, piano elettrico FM, batteria spazzolata e un theremin con portamento ed eco. Sezioni di 8 battute (intro, A, A2, B, A2, pausa) con una melodia nuova a ogni giro. Notte: armonia in Si minore e suono più scuro. Tempesta: progressione tesa, cassa in quattro e arpeggiatore. La batteria entra quando ti muovi o pulisci. Menu: solo pad e campanelle.
- Lo stile del suono segue quello grafico: anni '60-'70, caldo, morbido, niente suoni aggressivi.

## Icone

SVG nello sprite all'inizio del `<body>` (simboli `#i-…`), tratto `currentColor` 2.2 con angoli tondi. Si usano con `<svg class="ic"><use href="#i-nome"/></svg>`.

## Accessibilità e comandi

- Testo almeno 12px, contrasto pieno.
- Tasti touch almeno 44px.
- Ogni elemento funziona con tastiera, mouse, controller e touch (vedi `CLAUDE.md`).

# Polvere di Luna

Gioco 3D nel browser: pulisci una Luna intera, un esagono alla volta. Si parte con uno spazzolino e si arriva a droni, T.E.R.E.S.A., autocisterne e a un impianto che trasforma la polvere in diamanti. Si gioca da solo o in co-op con un amico.

- **File principale:** `Polvere di Luna.html`. Il gioco sta tutto in questo file, con three.js r128 in `lib/`.
- **Avvio in locale:** doppio clic su `Gioca (Mac).command` o `Gioca (Windows).bat`, oppure apri direttamente il file HTML.
- **Comandi:** tastiera, mouse, controller e touch. L'elenco completo è nel Menu del gioco (tasto `H`).

## ⚠️ Regola di sviluppo: dopo ogni modifica si ricontrolla tutto il bilanciamento

Ogni modifica, anche piccola, può cambiare il ritmo del gioco. **Dopo ogni modifica va riesaminato da capo il bilanciamento**, prima del commit:

1. **Denaro.** Quanto si guadagna al minuto in ogni fase (inizio, Mari, Tycho, Oceano, Polo Sud), da vendite, impianto, esagoni, regioni, ordini e tempeste. Confrontalo con il valore totale della Luna.
2. **Costi e crescita.** Prezzi di attrezzi, mezzi, robot, droni, T.E.R.E.S.A., autocisterne e impianto, e i loro moltiplicatori di crescita. Il prossimo acquisto utile deve essere raggiungibile in pochi minuti, mai in decine.
3. **Potenziamenti.** I reperti del Museo devono dare un salto che si sente subito. Va controllato anche quando si sbloccano (soglie dei siti di scavo e mezzi richiesti).
4. **Velocità di progresso.** Tempo per sbloccare ogni zona (percentuale della zona precedente e produzione dell'impianto), comparsa degli ordini di Houston (3%) e dei siti di scavo (5%), durata complessiva della partita.
5. **Energia.** Il campo solare deve coprire l'impianto, e le batterie la notte lunare.
6. **Co-op.** In due si pulisce più in fretta: le soglie devono reggere anche così.

Per verificare usa le statistiche (Menu → ⚙️ Opzioni → 📊 Esporta statistiche) e una partita di prova. Nel messaggio di commit scrivi cosa hai controllato.

## Pubblicazione su Netlify (si aggiorna a ogni commit)

Il file `netlify.toml` dice già a Netlify cosa fare:
- copia il gioco in `dist/`, con il file principale rinominato `index.html`, insieme a `lib/`;
- fa ricontrollare sempre la pagina ai browser, così ogni nuova versione arriva subito.

**Da fare una volta sola**, perché richiede il tuo account:
1. Vai su [app.netlify.com](https://app.netlify.com) e registrati con **"Sign up with GitHub"**, usando l'account personale `valerioddd`.
2. Scegli **Add new site → Import an existing project → GitHub**. Autorizza Netlify: anche solo per questo repository va bene.
3. Scegli il repository `valerioddd/polvere-di-luna`. Netlify legge da solo `netlify.toml`, quindi non serve cambiare niente. Premi **Deploy**.
4. Facoltativo: in **Site configuration → Change site name** scegli un indirizzo, per esempio `polvere-di-luna.netlify.app`.

Da quel momento **ogni push sul ramo `main` pubblica in automatico la nuova versione**. Il repository può restare privato: Netlify lo legge grazie all'autorizzazione GitHub. Il sito pubblicato invece è visibile a chiunque abbia il link.

## Telefono e tablet: schermo intero

Il gioco è un'app installabile: ha un file `manifest.webmanifest`, le icone e un service worker `sw.js`.
- **Android:** premendo Gioca il browser passa da solo a schermo intero e in orizzontale. Nella schermata iniziale c'è anche il pulsante **📲 Installa il gioco**: dopo l'installazione parte a schermo intero dalla sua icona.
- **iPhone:** Safari non permette lo schermo intero da una pagina web. Bisogna aggiungere il gioco alla Home: **Condividi ⬆️ → Aggiungi alla schermata Home**. Dall'icona parte a tutto schermo. La schermata iniziale lo ricorda.

## Interfaccia essenziale (soprattutto su telefono)

A schermo resta solo quello che serve mentre si pulisce; il resto sta in sottomenu.
- **HUD touch:** fondi, minimappa con la regione, carico, una riga di ordini, levetta e Pulisci. In alto solo 🗺️ Mappa e ☰ Menu; 🚗 Mezzo compare con almeno due mezzi per la zona (con tre o più apre una griglia di scelta), 🏗️ Strutture solo quando c'è qualcosa da piazzare, ♻️ Auto solo dopo lo sblocco. Al massimo due notifiche insieme.
- **Ordini nell'HUD:** una riga con l'ordine più avanti; si aprono tutti con un clic o un tocco, `O` o `◯` del controller.
- **Menu:** riepilogo (Luna, esagoni, regione, ricavi, luce, energia, stanza) e sezioni richiudibili, una aperta alla volta: Mezzi, Amico, Partite, Salvataggi, Comandi, Guida (con sottosezioni), Opzioni (schermo intero, tempeste, statistiche, ricomincia). Con il controller si scorrono solo le voci visibili.
- **Stazione su schermi piccoli** (touch o finestra sotto 700×560): le spiegazioni sono nascoste; *ⓘ Mostra spiegazioni* le riapre, e la descrizione di una voce compare toccandola o selezionandola. Le note di stato (zone bloccate, bonus attivo) restano sempre visibili (classe `note st`).
- Una nuova informazione va nell'HUD solo se serve mentre si gioca; altrimenti va nel riepilogo del Menu o in una sezione.

## Co-op online (2 giocatori)

- **Le stanze sono partite a sé.** Nella schermata iniziale si sceglie **Gioca da solo** oppure **🤝 Nuova stanza**. Una stanza ha un **codice di 6 lettere che non cambia mai**. Una partita singola non può diventare una stanza.
- **Entrare:** l'amico apre il link `…/?stanza=CODICE`, oppure scrive il codice, e preme **Entra nella stanza**. Poi la stanza compare nell'elenco delle sue partite.
- **Chiunque abbia il codice tiene viva la stanza:**
  - ogni giocatore salva sul proprio dispositivo una copia del mondo della stanza;
  - il primo che entra apre la stanza e può giocare anche da solo, chi arriva dopo entra;
  - se chi esce è quello che l'aveva aperta, l'altro riapre la stanza da solo e continua;
  - se chi entra ha una versione più avanzata (più tempo di gioco), la stanza passa a quella, così non si perdono progressi e non nascono partite parallele.
- **Economia della stanza:** i prezzi sono **raddoppiati**, perché si gioca in due. Ogni acquisto (mezzi, edifici, impianto, droni…) vale per entrambi.
- **Cosa è in comune:** polvere, soldi, edifici, mezzi acquistati, robot, droni, T.E.R.E.S.A., impianto, ordini, tempeste e Museo. Vi vedete muovere e pulire. Ognuno ha il proprio mezzo e il contenuto della propria sacca (il livello della sacca è in comune).
- **Aiutanti condivisi:** i droni corriere servono entrambi i giocatori (il secondo segue l'amico e prende il carico di chi ha il contenitore più pieno). Il drone di rifinitura lavora vicino a tutti e due. Senza T.E.R.E.S.A. la seconda autocisterna segue l'amico, e le tempeste colpiscono vicino a uno dei due.
- **Progressi condivisi:** serie di esagoni, ordini (anche quelli con un mezzo specifico e con le capsule), scavi del Museo e vittoria valgono per entrambi.
- **Uscita:** chi chiude la pagina o va su un altro sito esce subito dalla stanza, e l'altro giocatore viene avvisato. Se dall'altro giocatore non arriva nulla per 15 secondi (browser chiuso di colpo, rete persa, app lasciata in background), esce comunque. La stanza dell'host resta aperta per un nuovo ingresso.
- **Tecnologia:** i due browser si collegano direttamente fra loro con WebRTC, tramite [PeerJS](https://peerjs.com/). Il servizio gratuito di PeerJS mette in contatto i due giocatori e, sulle reti difficili, fa passare i dati da un server di inoltro. Non c'è nessun server nostro e nessun costo. Serve una pagina in HTTPS (Netlify lo è) e una connessione a internet.
- **Ruoli:** chi ospita tiene lo stato ufficiale della partita (soldi, acquisti, macchine, impianto, ordini, tempeste). La polvere si sincronizza cella per cella in entrambe le direzioni.

## Mezzi, sacca e Ricerca

- **Mezzi e sacca 🚗** (scheda della stazione, una sola per tutto): in alto la **sacca** e lo **zaino a razzo**, sotto gli attrezzi e i veicoli divisi per zona.
- **La sacca è del personaggio, non del mezzo:** tiene la stessa sabbia con ogni attrezzo e ogni veicolo. Un solo potenziamento a 18 livelli: ogni livello ×1,75 di capienza (da 0,5 kg a circa 12 t), prezzo ×1,55 (da $4, in tutto circa $19.000). Ricerca *Compattatore* e reperto del Museo la moltiplicano ancora. In co-op il livello è in comune, il contenuto è di ciascuno.
- **Potenzia** accanto a ogni veicolo comprato: un solo pulsante, fino a 3 livelli (prezzo ×0,5, ×1 e ×2 quello del mezzo). Ogni livello: +12% velocità, +8% larghezza, +10% pulizia.
- **Niente potenziamenti della luce:** lampada del casco, visore notturno e fari sono stati tolti perché al massimo la luce abbagliava. Nei vecchi salvataggi vengono rimborsati; la sacca parte dal livello pari al contenitore più grande che si aveva e i veicoli prendono il livello migliore fra motori e spazzole.
- **Ricerca 🔬**: cinque rami (Pulizia, Contenitori, Logistica, Economia, Tuta) con prerequisiti. Alcuni chiedono un livello preciso, altri uno qualsiasi fra due. In fondo ai rami ci sono la Passata finale (esagoni completi al 97%), l'Impacchettatore (capsule automatiche a contenitore pieno) e le Suole aderenti.
- **Zaino a razzo:** `Maiusc`, `L3`, `✕` lontano dalla stazione oppure il pulsante 💨.
- **Strutture:** ricevitori, robot e droni spazzini si spostano dove sei (*Sposta qui*). Smontandoli si riottiene tutto quello che si era speso, nastro compreso.
- Tutti i prezzi nuovi passano da `disc()`, quindi nelle stanze co-op sono doppi. Rete fornitori sconta attrezzi, mezzi, sacca, potenziamenti dei mezzi e zaino a razzo.

## T.E.R.E.S.A. e zone

- Costa $9.000 (×1,55 per ognuna in più, fino a 5).
- **La prima T.E.R.E.S.A. comprata lavora nelle zone già sbloccate in quel momento.** Per le zone successive c'è un potenziamento per zona, nella scheda 🤖 Macchine sotto la T.E.R.E.S.A.: Altopiani di Tycho $6.000, Oceano delle Tempeste $13.000, Polo Sud $24.000 (doppi nelle stanze). Vale per tutte le T.E.R.E.S.A.; si compra con la zona sbloccata e almeno una T.E.R.E.S.A.
- **Bordi:** una T.E.R.E.S.A. pulisce solo le celle delle zone che conosce (`terMul`). Se in un esagono resta polvere solo dove non può lavorare, non si ferma: lo salta per 2 minuti (`terSkip`) e passa all'esagono successivo. Se un punto non si raggiunge in 25 secondi ne sceglie un altro.
- Nei vecchi salvataggi con T.E.R.E.S.A. già comprate, le zone sbloccate al momento del caricamento valgono come insegnate.

## Salvataggi e backup (gratis, senza server)

- **Salvataggio automatico** ogni 10 secondi in `localStorage`, come prima.
- **Backup automatici** in IndexedDB: 6 per partita, il primo dopo un minuto e poi uno ogni 10 minuti di gioco. Prima di un ripristino o di un'importazione il gioco ne fa uno in più. Si ripristinano dal Menu → 💾 Salvataggi e backup. IndexedDB non occupa lo spazio di `localStorage` (circa 5 MB, mentre ogni salvataggio pesa circa 0,5 MB). Se `localStorage` si riempie, la partita finisce comunque nei backup e il gioco avvisa.
- **Memoria protetta:** all'avvio il gioco chiede al browser `navigator.storage.persist()`, così i dati non vengono cancellati da soli. Su iPhone, senza protezione, Safari li cancella dopo 7 giorni senza visite. Il Menu dice se la protezione è attiva. Il modo sicuro è installare il gioco nella schermata Home.
- **Esporta e importa:** Menu → 💾 → *Esporta la partita* scarica un file `.json`. *Importa una partita* lo ricarica, anche su un altro dispositivo. L'importazione apre la scelta del file, quindi serve mouse, tastiera o touch, mentre il resto funziona anche con il controller.
- **In co-op** ognuno dei due tiene una copia della stanza, con i propri backup: la partita è su entrambi i dispositivi.
- I file esportati (`polvere-di-luna-*.json`) contengono la partita: non vanno committati.

## Statistiche

Il gioco registra nel salvataggio cosa viene comprato, il tempo e i kg puliti per ogni mezzo, i guadagni per fonte, gli ordini, le tempeste, il dispositivo usato e altro. Dal Menu → ⚙️ Opzioni → **📊 Esporta statistiche** si scarica un file JSON con tutte le partite del browser.

I file esportati (`polvere-di-luna-statistiche-*.json`) sono esclusi da Git: contengono dati personali delle partite.

## Regole del repository

- Gli archivi `.zip` non si committano mai (vedi `.gitignore`).
- `dist/` è generata da Netlify e non va committata.

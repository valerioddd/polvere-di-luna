# Polvere di Luna

Gioco 3D nel browser: pulisci una Luna intera, un esagono alla volta. Si parte con uno spazzolino e si arriva a droni, T.E.R.E.S.A., autocisterne e a un impianto che trasforma la polvere in diamanti. Si gioca da solo o in co-op con un amico.

- **File principale:** `Polvere di Luna.html`. Il gioco sta tutto in questo file, con three.js r187 in `lib/three.r187.js`. È uno script classico (definisce `window.THREE`) generato dai moduli ES ufficiali `three.core.js` e `three.module.js`, perché il gioco si apre anche con doppio clic (`file://`), dove i moduli ES non funzionano. Il gioco tiene la resa di r128: gestione del colore spenta, uscita lineare e luci "legacy" (×π, torce con attenuazione lineare) rimesse nello shader in cima allo script. Per aggiornare three.js: scarica il pacchetto `three` da npm, lancia `python3 -I tools/esm2global.py <cartella build> lib/three.rNNN.js NNN`, cambia il nome del file in `Polvere di Luna.html` e in `sw.js` (con una nuova versione di `CACHE`) e controlla che nella console non compaiano avvisi "Luci legacy".
- **Terreno:** lo shader del suolo disegna la polvere a gradini netti (pulito, spazzolato, intatto) che seguono la scopa (vedi `STILE.md`, "Sabbia a gradini"). I dati restano quelli di sempre: una cella da circa 65 cm per 2 byte in `dustTex` (R = polvere, G = stato), più `edgeTex` (bordi di esagoni e regioni, polvere iniziale). Il costo: sul Mac M5 a 1024×768 il suolo passa da 0,54 a circa 0,7 ms per fotogramma; su touch c'è una versione più leggera (`LOWQ`).
- **Dove si gioca:** su https://polverediluna.netlify.app (serve l'accesso con Google). `Gioca (Mac).command` e `Gioca (Windows).bat` aprono il sito nel browser. Il file HTML aperto con doppio clic parte, ma senza accesso non si gioca: per provare le modifiche in locale serve `netlify dev` (vedi "Accesso con Google e partite nell'account").
- **Comandi:** tastiera, mouse, controller e touch. L'elenco completo è nel Menu del gioco (tasto `H`).

## ⚠️ Regola di sviluppo: dopo ogni modifica si ricontrolla tutto il bilanciamento

Ogni modifica, anche piccola, può cambiare il ritmo del gioco. **Dopo ogni modifica va riesaminato da capo il bilanciamento**, prima del commit:

1. **Denaro.** Quanto si guadagna al minuto in ogni fase (inizio, Mari, Tycho, Oceano, Polo Sud), da vendite, impianto, esagoni, regioni, ordini e tempeste. Confrontalo con il valore totale della Luna.
2. **Costi e crescita.** Prezzi di attrezzi, mezzi, robot, droni, T.E.R.E.S.A., autocisterne e impianto, e i loro moltiplicatori di crescita. Il prossimo acquisto utile deve essere raggiungibile in pochi minuti, mai in decine.
3. **Potenziamenti.** I reperti del Museo devono dare un salto che si sente subito. Va controllato anche quando si sbloccano (soglie dei siti di scavo e mezzi richiesti).
4. **Velocità di progresso.** Tempo per sbloccare ogni zona (percentuale della zona precedente e produzione dell'impianto), comparsa degli ordini di Houston (3%) e dei siti di scavo (5%), durata complessiva della partita.
5. **Energia.** Il campo solare deve coprire l'impianto, e le batterie la notte lunare.
6. **Co-op.** In due si pulisce più in fretta: le soglie devono reggere anche così.
7. **Fame e cibo.** Le razioni iniziali (8 in dispensa più 2 in sacca, circa 40 minuti) devono bastare fino alla serra (secondo messaggio radio) più il primo raccolto. Quattro vasche devono nutrire un giocatore; in co-op ne servono di più. La morte non deve costare più di 1–2 minuti di entrate.
8. **Serra.** Tempi delle colture, durata dell'acqua, prezzi dei semi e dei potenziamenti rispetto alle entrate della fase in cui servono.
9. **Notti e alieni.** Budget per notte (`RAID_TAB`), danni e salute delle razze, armi che arrivano una notte prima della razza che le richiede, tetti ai danni (furti dal silo al 15%, al massimo 2 macchine in avaria e 2 piante mangiate per notte), consumo dello scudo di notte.

Per verificare usa le statistiche (Menu → ⚙️ Opzioni → 📊 Esporta statistiche) e una partita di prova. Nel messaggio di commit scrivi cosa hai controllato.

## Salvataggi e compatibilità fra versioni

Ogni salvataggio porta il numero dell'ultima migrazione applicata (`S.mig`). Quando una nuova versione cambia qualcosa che un giocatore aveva già ottenuto, si aggiunge una migrazione in `MIGRATIONS` (in cima a `newState`) con il numero successivo: al caricamento il gioco applica in ordine quelle mancanti, rimborsa quello che non esiste più e lo spiega con un avviso. Regole:
1. le migrazioni già pubblicate non si cambiano né si tolgono;
2. ogni campo nuovo dello stato ha un default in `newState()` (`fillDefaults` lo aggiunge anche ai salvataggi vecchi);
3. gli `id` di attrezzi, mezzi e macchine non si rinominano: se serve, si aggiunge una conversione (`LEGACY_VEH` o una migrazione);
4. cambiare prezzi o rese non richiede migrazioni; togliere o limitare qualcosa sì (rimborso al prezzo pagato).

Migrazioni: **1** (dicembre 2026) le autocisterne oltre il numero di T.E.R.E.S.A. vengono rimborsate; **2** (dicembre 2026) la stazione diventa abitabile e il ripostiglio si sposta dentro (stesso id `ripostiglio`, niente rimborso).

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

## Accesso con Google e partite nell'account

Per giocare si accede con un account Google: **le partite stanno nell'account, non nel browser**. Accedendo con lo stesso account da un altro browser o dispositivo si ritrovano tutte. Tutto è gratuito e gira su Netlify, senza servizi esterni oltre a Google.

- **Come funziona l'accesso** (`netlify/functions/auth.mjs`): flusso OAuth 2.0 di Google "authorization code + PKCE". Il pulsante *Accedi con Google* è un pulsante del gioco, quindi funziona con tastiera, mouse, controller e touch; la pagina di Google invece si usa con mouse, tastiera o touch. Per chi gioca col controller c'è *Accedi col telefono* (vedi sotto). Al ritorno da Google la funzione crea una sessione: un cookie `pdl_sess` HttpOnly, firmato HMAC con `SESSION_SECRET`, valido 60 giorni. Dentro ci sono solo l'identificativo Google (`sub`), il nome e l'email. Indirizzi: `/api/auth/login`, `/api/auth/callback`, `/api/auth/me`, `/api/auth/logout`. Netlify Identity non si usa perché è deprecato.
- **Accedi col telefono** (per il controller, come sulle console): lo schermo chiede un codice con `POST /api/auth/pair` e mostra un QR verso `/?abbina=CODICE` (oppure l'indirizzo breve `/abbina`, redirect in `netlify.toml`, dove il codice si scrive a mano). Il telefono fa l'accesso con `/api/auth/login?abbina=CODICE`; al ritorno da Google la funzione mette la sessione nel codice. Lo schermo chiede ogni 2,5 s `GET /api/auth/pair?code=…` con il segreto `tok` nell'intestazione `x-tok`: quando il telefono ha finito riceve il cookie di sessione e si ricarica (in partita riprende la stessa partita). I codici (6 caratteri senza 0/O/1/I) stanno 10 minuti nell'archivio Blobs `abbinamenti` e si cancellano appena usati; i vecchi si puliscono a ogni nuovo codice. Il QR è generato nel gioco (`qrMatrix`, nessuna libreria). Il riquadro compare da solo quando il gioco vede un controller nella schermata di accesso, e c'è anche in Menu → 💾 se l'accesso scade mentre giochi.
- **Dove stanno le partite** (`netlify/functions/saves.mjs`): Netlify Blobs, archivio `giocatori`, chiave `u/<sub>/<id>`, compresse come le stanze. Indirizzi: `GET /api/saves` (elenco), `GET`/`PUT`/`DELETE /api/saves/ID`. Le regole su `?base=rev` e `409` sono le stesse delle stanze. Limite: 30 partite per account. Senza sessione ogni richiesta, anche a `/api/room`, riceve `401`.
- **Nel gioco:**
  - ogni partita da solo ha `S.cloud={id,rev}` e va nell'account dopo 4 secondi, poi ogni 30 secondi, quando la scheda va in secondo piano e quando si esce;
  - il browser tiene una copia per giocatore (chiavi `pdl2-u:<sub>:…`) e i backup, separati per giocatore. All'avvio vince la versione dell'account; quella del browser si usa se è più nuova (giocata senza rete) o se il servizio non risponde;
  - se due dispositivi giocano la stessa partita vale l'ultima salvata: l'altra copia finisce nei backup;
  - le stanze compaiono fra le partite dell'account (voce `R<CODICE>`, con posizione, sacca e attrezzi di chi gioca); il mondo comune resta in `/api/room/CODICE`.
- **Partite di prima dell'accesso:** al primo accesso la schermata iniziale propone *Porta nel mio account*. Le partite col vecchio codice ☁️ prendono la versione più nuova fra dispositivo e online. Anche un vecchio codice scritto nella casella del codice diventa una partita dell'account.
- **Uscire dall'account** (schermata iniziale o Menu → 💾): dal dispositivo si tolgono le copie già salvate online; quelle non ancora salvate restano per il prossimo accesso.
- **Sessione scaduta mentre si gioca:** la partita continua sul dispositivo. In Menu → 💾 compare *Accedi di nuovo*, che al ritorno riapre la stessa partita.
- **Aperto da file** (doppio clic su `Polvere di Luna.html`) l'accesso non è possibile: il gioco chiede di aprirlo dal sito.

**Da fare una volta sola** (gratis):
1. [Google Cloud Console](https://console.cloud.google.com/) → nuovo progetto → **APIs & Services → OAuth consent screen**: tipo *External*, nome del gioco, email di contatto, scope `openid`, `email` e `profile`. Poi **Publish app**: con questi scope di base Google non chiede verifiche; in modalità *Testing* invece possono accedere solo gli utenti di prova aggiunti a mano.
2. **Credentials → Create credentials → OAuth client ID**, tipo *Web application*. In *Authorized redirect URIs* aggiungi `https://<il-tuo-sito>.netlify.app/api/auth/callback` (e `http://localhost:8888/api/auth/callback` per le prove locali). Copia *Client ID* e *Client secret*.
3. Netlify → **Site configuration → Environment variables**: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` e `SESSION_SECRET`, una stringa casuale lunga, per esempio il risultato di `openssl rand -base64 48`. Poi rifai il deploy. Se `SESSION_SECRET` cambia, tutti devono rifare l'accesso; le partite restano.
4. Nessun segreto va nel repository. Per provare in locale si usa `netlify dev` (porta 8888) con le stesse variabili in un file `.env`, che è in `.gitignore`.

**Costi:** Google OAuth con questi scope è gratuito. Funzioni e Blobs rientrano nel piano free di Netlify: ogni giocatore fa circa 120 salvataggi all'ora. Se un giorno servisse risparmiare, si alza `CLOUD_EVERY`.

## Telefono e tablet: schermo intero

Il gioco è un'app installabile: ha un file `manifest.webmanifest`, le icone e un service worker `sw.js`.
- **Android:** premendo Gioca il browser passa da solo a schermo intero e in orizzontale. Nella schermata iniziale c'è anche il pulsante **📲 Installa il gioco**: dopo l'installazione parte a schermo intero dalla sua icona.
- **iPhone:** Safari non permette lo schermo intero da una pagina web. Bisogna aggiungere il gioco alla Home: **Condividi ⬆️ → Aggiungi alla schermata Home**. Dall'icona parte a tutto schermo. La schermata iniziale lo ricorda.

## Interfaccia essenziale (soprattutto su telefono)

A schermo resta solo quello che serve mentre si pulisce; il resto sta in sottomenu.
- **HUD touch:** fondi, minimappa con la regione, carico, una riga di ordini, levetta e Pulisci. In alto solo 🗺️ Mappa e ☰ Menu; 🚗 Mezzo compare quando puoi cambiare attrezzo, salire su un veicolo vicino o in garage, o scendere (con tre o più voci apre una griglia di scelta), 🏗️ Strutture solo quando c'è qualcosa da piazzare, ♻️ Auto solo dopo lo sblocco. Al massimo due notifiche insieme.
- **Ordini nell'HUD:** una riga con l'ordine più avanti; si aprono tutti con un clic o un tocco, `O` o `◯` del controller.
- **Menu:** riepilogo (Luna, esagoni, regione, ricavi, luce, energia, stanza) e sezioni richiudibili, una aperta alla volta: Mezzi, Amico, Partite, Salvataggi, Comandi, Guida (con sottosezioni), Opzioni (schermo intero, tempeste, statistiche, ricomincia). Con il controller si scorrono solo le voci visibili.
- **Stazione su schermi piccoli** (touch o finestra sotto 700×560): le spiegazioni sono nascoste; *ⓘ Mostra spiegazioni* le riapre, e la descrizione di una voce compare toccandola o selezionandola. Le note di stato (zone bloccate, bonus attivo) restano sempre visibili (classe `note st`).
- Una nuova informazione va nell'HUD solo se serve mentre si gioca; altrimenti va nel riepilogo del Menu o in una sezione.

## Audio e musica

Tutto il suono è generato nel browser con Web Audio, senza file audio: effetti sintetici e una colonna sonora originale generativa che cambia con il giorno, la notte lunare e le tempeste (dettagli in `STILE.md`, sezione "Suono"). Musica, effetti e interfaccia hanno un volume ciascuno in Menu → ⚙️ Opzioni (con mouse, tastiera, controller e touch); `N` accende e spegne la musica, e nella schermata iniziale c'è il pulsante 🎵. L'audio si ferma quando la pagina va in background. Le skill usate per audio e interfaccia sono in `.claude/skills` (`audio-design`, `game-ui-ux`, `game-feel`, `threejs-game-ui-designer`, `threejs-aaa-graphics-builder`, `threejs-materials-lighting`) e per la modellazione procedurale (`threejs-geometry`, `threejs-materials`, `threejs-textures`, `threejs-performance`).

## Co-op online (2 giocatori)

- **Le stanze sono partite a sé.** Nella schermata iniziale si sceglie **Gioca da solo** oppure **🤝 Nuova stanza**. Una stanza ha un **codice di 6 lettere che non cambia mai**. Una partita singola non può diventare una stanza.
- **Entrare:** l'amico apre il link `…/?stanza=CODICE`, oppure scrive il codice, e preme **Entra nella stanza**. Poi la stanza compare nell'elenco delle sue partite.
- **La stanza è salvata online e c'è sempre:** chi ha il codice ci entra e gioca anche se l'altro è offline, e trova tutti i progressi fatti dall'altro.
  - il primo che entra apre la stanza (fa da host) e gioca anche da solo; chi arriva dopo entra con lui e giocano in diretta;
  - l'host salva il mondo comune online ogni 30 secondi, quando la scheda va in secondo piano e quando esce (Menu principale, *Esci dalla stanza*, chiusura della pagina);
  - se l'host esce, l'altro riapre la stanza da solo e continua a salvarla lui;
  - ognuno tiene anche una copia sul proprio dispositivo, con i backup; all'ingresso vince la versione più nuova fra quella online e quella del dispositivo;
  - **dati personali:** posizione, contenuto della sacca, attrezzo in mano, mezzo e statistiche restano di ciascun giocatore. Chi entra per la prima volta parte dalla base. Un mezzo su cui l'altro era salito risulta parcheggiato dove l'ha lasciato.
- **Codice sbagliato:** se la stanza non esiste online, il gioco lo dice e riprova ogni 5 secondi. Non si può più creare per sbaglio una seconda partita con lo stesso codice. Le stanze create prima del salvataggio online vanno online appena chi le ha sul dispositivo le riapre.
- **Economia della stanza:** i prezzi sono **raddoppiati**, perché si gioca in due. Ogni acquisto (mezzi, edifici, impianto, droni…) vale per entrambi.
- **Cosa è in comune:** polvere, soldi, edifici, mezzi acquistati, robot, droni, T.E.R.E.S.A., impianto, ordini, tempeste e Museo. Vi vedete muovere e pulire. Ognuno ha il proprio mezzo e il contenuto della propria sacca (il livello della sacca è in comune).
- **Aiutanti condivisi:** i droni corriere servono entrambi i giocatori (il secondo segue l'amico e prende il carico di chi ha il contenitore più pieno). Il drone di rifinitura lavora vicino a tutti e due. Le autocisterne seguono solo le T.E.R.E.S.A.; le tempeste colpiscono vicino a uno dei due.
- **Progressi condivisi:** serie di esagoni, ordini (anche quelli con un mezzo specifico e con le capsule), scavi del Museo e vittoria valgono per entrambi.
- **Uscita:** chi chiude la pagina o va su un altro sito esce subito dalla stanza, e l'altro giocatore viene avvisato. Se dall'altro giocatore non arriva nulla per 15 secondi (browser chiuso di colpo, rete persa, app lasciata in background), esce comunque. La stanza dell'host resta aperta per un nuovo ingresso.
- **Tecnologia, in diretta:** i due browser si collegano direttamente fra loro con WebRTC, tramite [PeerJS](https://peerjs.com/). Il servizio gratuito di PeerJS mette in contatto i due giocatori e, sulle reti difficili, fa passare i dati da un server di inoltro. L'identità PeerJS `pdl-CODICE` fa da "chiave": può averla un solo host alla volta.
- **Tecnologia, salvataggio online:** una funzione Netlify (`netlify/functions/room.mjs`, indirizzo `/api/room/CODICE`, solo per chi ha fatto l'accesso con Google) tiene il mondo della stanza in Netlify Blobs, compresso (circa 320 KB). Gratis nel piano free di Netlify. Ogni salvataggio dichiara la versione da cui parte (`?base=N`): se online ce n'è una più nuova (`409`), il gioco mette la propria copia nei backup e carica quella online, così nessuno sovrascrive i progressi dell'altro. La versione sta in `S.room.rev`. Il codice della stanza è la chiave: chi lo conosce può entrare.
  - `package.json` serve solo a Netlify per installare `@netlify/blobs`. Il service worker non mette mai in cache `/api/`.
  - Aperto da file (doppio clic) non si gioca: serve l'accesso con Google, quindi il sito.
  - Per provarlo in locale senza Netlify basta un piccolo server che risponda come le funzioni: stesse regole su `rev`, `409` e `401`, e un `/api/auth/login` finto che imposta il cookie.
- Serve una pagina in HTTPS (Netlify lo è) e una connessione a internet.
- **Ruoli:** chi ospita tiene lo stato ufficiale della partita (soldi, acquisti, macchine, impianto, ordini, tempeste). La polvere si sincronizza cella per cella in entrambe le direzioni.

## Mezzi, sacca e Ricerca

- **Stazione, scheda 🎒 Sacca:** la sacca e lo zaino a razzo. Attrezzi e veicoli non si comprano più qui.
- **Ripostiglio 🧹** (si compra nella scheda 🤖 Macchine, $8; `SLOT.ripostiglio`, accanto alla stazione): davanti alla porta (`nearShed`, `E`, `V`, `✕` o il pulsante touch *Ripostiglio*) si apre il suo menu (`openShed`). Lì si comprano, si potenziano e si prendono gli attrezzi a mano. **Se ne porta uno solo** (`S.hand`, `handTool()`): gli altri restano lì. Scendendo da un veicolo si prosegue con quello. I vecchi salvataggi che avevano già più attrezzi ricevono il ripostiglio in regalo.
- **Potenziamento degli attrezzi a mano:** 3 livelli, ognuno +8% di larghezza e +10% di pulizia (niente velocità), prezzo ×1, ×2 e ×3 quello dell'attrezzo (`VLV_KH`), così conviene prima comprare l'attrezzo successivo.
- **Garage 🚗:** tutti i veicoli. Davanti al portone (`nearGarage`) si apre il menu (`openGarage`): compri, potenzi (fino a 3 livelli, prezzo ×0,5, ×1 e ×2; ogni livello +12% velocità, +8% larghezza, +10% pulizia), prendi, riponi. Un veicolo comprato lì ti fa salire subito.
- **Drone recupera-veicoli 🚁:** si compra al garage, una volta sola, con la Luna pulita al 55% (`RECALL_PCT`), per $40.000 (`RECALL_COST`, doppio nelle stanze). Dal garage, su un mezzo parcheggiato lontano, *Richiama*: il drone vola fino al mezzo, lo aggancia e lo riporta (10–60 s secondo la distanza, `S.recall`). Un richiamo alla volta. In co-op lo decide l'host (`buy` con chiave `recall:…`).
- **Veicoli fisici, non tascabili:** restano parcheggiati dove scendi (`S.vpos`, puntini verdi sulla mappa) e da lì li riprendi (`V`, croce `←` `→` o 🚗 entro 4,5 m). Scendendo davanti al portone tornano in garage e si ricaricano.
- **La sacca è del personaggio, non del mezzo:** tiene la stessa sabbia con ogni attrezzo e ogni veicolo. Un solo potenziamento a 18 livelli: ogni livello ×1,75 di capienza (da 0,5 kg a circa 12 t), prezzo ×1,55 (da $4, in tutto circa $19.000). Ricerca *Compattatore* e reperto del Museo la moltiplicano ancora. In co-op il livello è in comune, il contenuto è di ciascuno.
- **Ricerca 🔬**: cinque rami (Pulizia, Contenitori, Logistica, Economia, Tuta) con prerequisiti. Alcuni chiedono un livello preciso, altri uno qualsiasi fra due. In fondo ai rami ci sono la Passata finale (esagoni attivi al 92%), l'Impacchettatore (capsule automatiche a contenitore pieno) e le Suole aderenti.
- **Mezzi veloci (⚡):** mentre raccolgono polvere vanno al 70% della loro velocità (`FAST_CLEAN`); per spostarsi, o spazzando terreno già pulito, vanno a velocità piena. Così coprono circa quanto i mezzi larghi, ma restano i migliori per viaggiare.
- **Batteria dei veicoli:** 5 minuti di guida (`VEH_AUT`), ricarica 2,5 volte più veloce (`VEH_CH`: da vuoto a pieno 2 minuti) in garage, alla stazione o entro 6 m da un ricevitore, assorbendo `kW × 2,5` dall'impianto. Nel riquadro del mezzo, nel garage e nella scelta rapida si vedono percentuale, velocità di carica (%/min) e tempo al pieno; a carica completa arriva un avviso. Scarico va in riserva: velocità e pulizia ×0,35.
- **Scope dei Mari:** spazzolino (gratis), spazzolino da unghie $8, scopino $25, scopa da casa $70, scopa larga $180, scopa extra larga $400. Ogni passo allarga la spazzola e pulisce più a fondo; la extra larga arriva dopo circa 10-15 minuti, poco prima dei primi veicoli ($300 + garage).
- **Ogni zona nuova si riparte a piedi:** due attrezzi a mano per zona (Tycho $1.500/$4.000, Oceano $4.000/$10.000, Polo $8.000/$20.000). I veicoli della zona ($15.000, $35.000, $70.000) si sbloccano con `ZVEH_NEED` = 8 esagoni completati in quella zona e con l'energia indicata.
- **Teletrasporto:** solo con la Luna pulita al 60% (`TP_UNLOCK`), anche verso stazione e ricevitori; porta solo te, il veicolo resta parcheggiato. Il reperto del teletrasporto libero è nell'Oceano delle Tempeste.
- **Lanciacapsule:** reperto a Tycho, gittata 30 m più 15 m per livello di *Lancio potenziato* (max 60 m). Impacchettatore 25 m.
- **Zaino a razzo:** `Maiusc`, `L3`, `✕` lontano dalla stazione oppure il pulsante 💨.
- **Strutture:** ricevitori, robot e droni spazzini si spostano dove sei (*Sposta qui*). Smontandoli si riottiene tutto quello che si era speso, nastro compreso.
- Tutti i prezzi nuovi passano da `disc()`, quindi nelle stanze co-op sono doppi. Rete fornitori sconta attrezzi, mezzi, sacca, potenziamenti dei mezzi e zaino a razzo.

## T.E.R.E.S.A. e zone

- Costa $15.000 (×1,8 per ognuna in più, **fino a 3**). Batteria da 4 minuti: quando è scarica va a ricaricarsi alla stazione o al ricevitore più vicino. Pulisce con raggio 1,5 m a 4,5 m/s.
- **La prima T.E.R.E.S.A. comprata lavora nelle zone già sbloccate in quel momento.** Per le zone successive c'è un potenziamento per zona, nella scheda 🤖 Macchine sotto la T.E.R.E.S.A.: Altopiani di Tycho $25.000, Oceano delle Tempeste $60.000, Polo Sud $120.000 (doppi nelle stanze).
- **Autocisterne:** sono l'ultimo potenziamento della T.E.R.E.S.A. (Macchine → sotto la T.E.R.E.S.A.), una per ognuna: $15.000 ×1,8, al massimo tante quante le T.E.R.E.S.A. L'autocisterna N segue la T.E.R.E.S.A. N e raccoglie le sue capsule; nessuna segue il giocatore (ci si può comunque scaricare passandoci vicino). Batteria da 6 minuti di marcia, si ricaricano al deposito.
- **Droni di rifinitura eliminati** (rimborsati nei vecchi salvataggi, `migrateBalance3`). Il drone corriere costa $2.500 e ha una batteria da 3 minuti. Vale per tutte le T.E.R.E.S.A.; si compra con la zona sbloccata e almeno una T.E.R.E.S.A.
- **Bordi:** una T.E.R.E.S.A. pulisce solo le celle delle zone che conosce (`terMul`). Se in un esagono resta polvere solo dove non può lavorare, non si ferma: lo salta per 2 minuti (`terSkip`) e passa all'esagono successivo. Se un punto non si raggiunge in 25 secondi ne sceglie un altro.
- Nei vecchi salvataggi con T.E.R.E.S.A. già comprate, le zone sbloccate al momento del caricamento valgono come insegnate.

## Energia e impianto

- **Rete della base:** campo solare e banco batterie alimentano le macchine dell'impianto **e la ricarica** di veicoli, robot, droni, T.E.R.E.S.A. e autocisterne (`chargeStep`, `gridFrac`). Se la potenza non basta, tutto va più piano; di notte serve il banco batterie.
- **Requisiti per comprare** (`PWR_REQ`, [campo solare, banco batterie]): monopattino e rullo [1,0], moto e trattore [3,1], mezzi di Tycho [5,3], dell'Oceano [7,5], del Polo [9,7]; robot [1,0], drone spazzino [2,1], drone corriere [3,2], autocisterna [4,2], T.E.R.E.S.A. [5,3].
- **Sblocco delle zone:** zona precedente al 55%, un prodotto dell'impianto e **tutto l'impianto costruito fin lì** a un livello minimo (`ZONES[z].lv`), non una macchina sola:
  - Tycho: 400 kg di sabbia, compressore 5, silo 3, campo solare 4, batterie 2 (circa $17.000 di impianto in tutto);
  - Oceano: 600 kg di pietra, pressa 5, compressore 7, silo 6, campo solare 7, batterie 5 (circa $120.000);
  - Polo Sud: 500 kg di cristallo, forno 5, incudine 2, pressa 7, compressore 8, silo 9, campo solare 9, batterie 7 (circa $450.000).
  Le voci dell'impianto mostrano il livello che serve per la prossima zona; il messaggio di zona bloccata elenca solo quello che manca.
- **Livelli e prezzi:** campo solare 12 livelli ($150 ×1,85), batterie 10 ($200 ×1,8), silo 12 ($250 ×1,6), compressore, pressa, forno e incudine 8 livelli ciascuno ($600 ×1,8, $2.500 ×1,75, $5.000 ×1,65, $12.000 ×1,7). L'impianto completo costa circa $2,45 milioni: è l'obiettivo lungo della fine partita.
- **Valore dei materiali** (`TIERS`): sabbia ×3, pietra ×5, cristallo ×8, diamante ×13 rispetto alla polvere grezza (prima ×3, ×7, ×16, ×40). Il bonus di un esagono completato è il 35% del suo valore grezzo (`HEX_BONUS`, prima 50%).

## Sopravvivenza: fame, serra, notti e alieni

La partita è anche una storia di sopravvivenza raccontata dalla radio di Houston (`STORY`, 9 capitoli, diario nel Menu e alla radio della stazione).

- **Fame e salute** (personali, in `MINE`): la sazietà cala da 100 a 0 in circa 14 minuti fuori (×0,5 nella stazione, ×1,5 col razzo o i mezzi pesanti), ferma nei menu in solo e durante il sonno. Sopra il 70% "Ben nutrito" (+10% di pulizia, la salute si rigenera); sotto il 25% "Affamato" (−20% di velocità, niente razzo); a 0 si perde salute. A 0 di salute si sviene: rinasci nel letto, perdi la polvere in sacca e min(10% del denaro, max($100, 2 minuti di entrate)).
- **Sacca viveri** (`S.pack`): 4 porzioni, fino a 8 col potenziamento in dispensa. Si mangia con `R`, Select o il pulsante 🥫; sceglie da sola il cibo più adatto.
- **Stazione abitabile:** `E` sulla porta dell'habitat. Dentro (scena 3D a parte): letto, ripostiglio, dispensa e cucina, radio e diario, terminale della stazione, armeria. Gli alieni non entrano.
- **Letto:** si dorme solo di notte e senza alieni vicini; in co-op servono tutti e due a letto. Il sonno porta all'alba: le batterie pagano la notte saltata, le piante crescono a metà ritmo, ci si sveglia con −15 di sazietà.
- **Serra** (`UNITS.serra`, $150, dopo il secondo messaggio radio): 4 vasche (fino a 12). Lattuga 4 min, patata 8, pomodoro 6, fragola 9 (dalla notte 5), riso lunare 10 (dalla notte 9). L'acqua dura 2,5 minuti, a secco la crescita si ferma, dopo 3 minuti la pianta secca e il seme torna. Ha pannelli propri; solo LED (3 kW) e riscaldatore (4 kW di notte) prendono corrente dall'impianto. Regolite grezza −30% finché non si compra il compostatore; di notte ×0,25 senza riscaldatore.
- **Notti** (`S.night`): le prime due tranquille, dalla terza un'incursione ogni notte. Avvisi: orologio arancione e radio prima del tramonto, disco esploratore al tramonto (abbatterlo dimezza l'ondata), coni di luce sui punti di atterraggio, banner. Budget `RAID_TAB[notte]` × zone aperte (fino a ×1,5) × co-op (×1,5) × 0,8 se la notte prima è andata male.
- **Razze:** Verdini (notte 3, deboli), Cristallini (6, corazza: serve il laser), Ronzoni (9, e solo con Tycho aperta; volano: missili o antiaerea), Scudati (12, e solo con l'Oceano aperto; scudo: serve l'EMP), nave madre (capitolo 8, quattro torrette e poi il nucleo). Ogni arma si sblocca in armeria una notte prima della sua razza, con denaro e nuclei alieni.
- **Danni degli alieni:** risporcano esagoni vicini alle navicelle, rubano dal silo (al massimo il 15% a notte), mettono in avaria macchine e serra (al massimo 2 a notte, si riparano con `E`), mangiano piante (al massimo 2 a notte, il seme torna). Difese: torrette, antiaeree, cupola scudo (25 kW di notte).
- **Opzione** Menu → Opzioni → 👽 Alieni sì/no (solo l'host); senza alieni la storia salta i passi di combattimento.
- **Co-op:** dispensa, serra, armeria, difese e incursioni stanno sull'host; l'ospite manda le azioni con `{t:'sv'}` e riceve gli alieni con `{t:'al'}` ogni 0,12 s.

## Ritmo della partita (modello di bilanciamento)

Obiettivo: circa 2 ore, con le zone dopo i Mari di durata simile (circa 20 minuti l'una). Regole seguite, dalla matematica dei giochi incrementali: costi esponenziali con produzione lineare, prezzi di ogni zona proporzionali al guadagno atteso in quella zona, niente premi che crescono con tutto il guadagnato (gli ordini ora pagano un valore fisso per zona, `ORD_BASE`), bonus regionali dimezzati.

**Partita "Astronauta" (dicembre 2026, 2 h 9 min, non finita):** zone a 75, 96, 111 minuti. Guadagnati $4,3 milioni, 13 volte il valore grezzo di tutta la Luna (circa $330.000): $3,36 milioni dall'impianto (78%) e $473.000 dai bonus degli esagoni, più del valore della Luna. A fine partita l'impianto rendeva circa $85.000 al minuto, così negli ultimi minuti si è comprato tutto. Il Polo si apriva con il silo ancora al livello 1. Correzioni: valori dei materiali più bassi (a impianto pieno circa $38.000 al minuto invece di $82.000), forno e incudine meno cari, ogni zona chiede tutto l'impianto, bonus esagoni al 35%. Stima per le fasi dopo i Mari: circa 20 minuti l'una, perché in ognuna serve circa il doppio del guadagno di 5–15 minuti per l'impianto obbligatorio.

Nella partita "Valerio 2" (vecchio bilanciamento, 78 minuti) Tycho si sbloccava a 53 minuti, poi Oceano dopo 11, Polo dopo 6 e la vittoria dopo altri 8, con $2,1 milioni avanzati. Un modello semplificato (1 passo al secondo, rese dei mezzi tarate su quella partita) dà con i nuovi numeri: Tycho a circa 56 minuti, poi circa 20, 17 e 22 minuti per Tycho, Oceano e Polo, con pochi soldi avanzati. Il giocatore reale è più lento del modello (menu, scavi, viaggi), quindi la partita vera dovrebbe durare circa 2 ore o poco più.

## Salvataggi e backup (gratis, senza server)

- **Schermata iniziale:** accanto a ogni partita c'è 🗑: al primo tocco chiede conferma, al secondo cancella per sempre il salvataggio e i suoi backup. Funziona con mouse, tastiera, controller e touch.
- **Menu → 🚪 Menu principale:** salva, esce dalla stanza se sei in co-op e torna alla schermata iniziale.

- **Salvataggio automatico** ogni 10 secondi in `localStorage`, come prima.
- **Backup automatici** in IndexedDB: 6 per partita, il primo dopo un minuto e poi uno ogni 10 minuti di gioco. Prima di un ripristino o di un'importazione il gioco ne fa uno in più. Si ripristinano dal Menu → 💾 Salvataggi e backup. IndexedDB non occupa lo spazio di `localStorage` (circa 5 MB, mentre ogni salvataggio pesa circa 0,5 MB). Se `localStorage` si riempie, la partita finisce comunque nei backup e il gioco avvisa.
- **Memoria protetta:** all'avvio il gioco chiede al browser `navigator.storage.persist()`, così i dati non vengono cancellati da soli. Su iPhone, senza protezione, Safari li cancella dopo 7 giorni senza visite. Il Menu dice se la protezione è attiva. Il modo sicuro è installare il gioco nella schermata Home.
- **Esporta e importa:** Menu → 💾 → *Esporta la partita* scarica un file `.json`. *Importa una partita* lo ricarica, anche su un altro dispositivo. L'importazione apre la scelta del file, quindi serve mouse, tastiera o touch, mentre il resto funziona anche con il controller.
- **In co-op** la stanza è salvata online (vedi *Co-op online*) e in più ognuno dei due ne tiene una copia, con i propri backup. Ripristinare un backup o importare una stanza fa vincere quella copia su quella online.
- I file esportati (`polvere-di-luna-*.json`) contengono la partita: non vanno committati.

## Statistiche

Il gioco registra nel salvataggio cosa viene comprato, il tempo e i kg puliti per ogni mezzo, i guadagni per fonte, gli ordini, le tempeste, il dispositivo usato e altro.

Dalla versione 2 delle statistiche (`STATS_V`) c'è anche **`serie`**: un campione ogni minuto di gioco (`statSample`, al massimo 300; oltre, i più vecchi si diradano), per vedere quando arrivano i soldi e cosa li produce. Ogni campione ha `t` (secondi di gioco), `soldi`, `guadagnato`, `luna` (%), `esagoni`, `zona` (la più avanzata aperta), `zonaPct` (pulizia di ogni zona), `impianto` (livello di ogni voce), `prodotto` (kg di sabbia, pietra, cristallo e diamante), `kgAlDeposito`, `guadagni` e `spese` cumulati per fonte, `rete` (% di potenza), `mezzo`, `sacca`, `teresa`, `reperti`, `ricerca` (livelli in tutto). Nel `log`, lo sblocco di una zona riporta soldi, guadagnato, Luna e livelli dell'impianto in quel momento. Per il bilanciamento basta la differenza fra campioni: guadagno al minuto per fonte e fase.

Dal Menu → ⚙️ Opzioni → **📊 Esporta statistiche** si scarica un file JSON con tutte le partite del browser.

I file esportati (`polvere-di-luna-statistiche-*.json`) sono esclusi da Git: contengono dati personali delle partite.

## Regole del repository

- Gli archivi `.zip` non si committano mai (vedi `.gitignore`).
- `dist/` è generata da Netlify e non va committata.

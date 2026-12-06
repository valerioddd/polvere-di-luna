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

Per verificare usa le statistiche (Menu → 📊 Esporta statistiche) e una partita di prova. Nel messaggio di commit scrivi cosa hai controllato.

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

## Co-op online (2 giocatori)

- **Le stanze sono partite a sé.** Nella schermata iniziale si sceglie **Gioca da solo** oppure **🤝 Nuova stanza**. Una stanza ha un **codice di 6 lettere che non cambia mai**. Una partita singola non può diventare una stanza.
- **Entrare:** l'amico apre il link `…/?stanza=CODICE`, oppure scrive il codice, e preme **Entra nella stanza**. Poi la stanza compare nell'elenco delle sue partite.
- **Chiunque abbia il codice tiene viva la stanza:**
  - ogni giocatore salva sul proprio dispositivo una copia del mondo della stanza;
  - il primo che entra apre la stanza e può giocare anche da solo, chi arriva dopo entra;
  - se chi esce è quello che l'aveva aperta, l'altro riapre la stanza da solo e continua;
  - se chi entra ha una versione più avanzata (più tempo di gioco), la stanza passa a quella, così non si perdono progressi e non nascono partite parallele.
- **Economia della stanza:** i prezzi sono **raddoppiati**, perché si gioca in due. Ogni acquisto (mezzi, edifici, impianto, droni…) vale per entrambi.
- **Cosa è in comune:** polvere, soldi, edifici, mezzi acquistati, robot, droni, T.E.R.E.S.A., impianto, ordini, tempeste e Museo. Vi vedete muovere e pulire. Ognuno ha il proprio contenitore e il proprio mezzo.
- **Aiutanti condivisi:** i droni corriere servono entrambi i giocatori (il secondo segue l'amico e prende il carico di chi ha il contenitore più pieno). Il drone di rifinitura lavora vicino a tutti e due. Senza T.E.R.E.S.A. la seconda autocisterna segue l'amico, e le tempeste colpiscono vicino a uno dei due.
- **Progressi condivisi:** serie di esagoni, ordini (anche quelli con un mezzo specifico e con le capsule), scavi del Museo e vittoria valgono per entrambi.
- **Uscita:** chi chiude la pagina o va su un altro sito esce subito dalla stanza, e l'altro giocatore viene avvisato. Se dall'altro giocatore non arriva nulla per 15 secondi (browser chiuso di colpo, rete persa, app lasciata in background), esce comunque. La stanza dell'host resta aperta per un nuovo ingresso.
- **Tecnologia:** i due browser si collegano direttamente fra loro con WebRTC, tramite [PeerJS](https://peerjs.com/). Il servizio gratuito di PeerJS mette in contatto i due giocatori e, sulle reti difficili, fa passare i dati da un server di inoltro. Non c'è nessun server nostro e nessun costo. Serve una pagina in HTTPS (Netlify lo è) e una connessione a internet.
- **Ruoli:** chi ospita tiene lo stato ufficiale della partita (soldi, acquisti, macchine, impianto, ordini, tempeste). La polvere si sincronizza cella per cella in entrambe le direzioni.

## Statistiche

Il gioco registra nel salvataggio cosa viene comprato, il tempo e i kg puliti per ogni mezzo, i guadagni per fonte, gli ordini, le tempeste, il dispositivo usato e altro. Dal Menu → **📊 Esporta statistiche** si scarica un file JSON con tutte le partite del browser.

I file esportati (`polvere-di-luna-statistiche-*.json`) sono esclusi da Git: contengono dati personali delle partite.

## Regole del repository

- Gli archivi `.zip` non si committano mai (vedi `.gitignore`).
- `dist/` è generata da Netlify e non va committata.

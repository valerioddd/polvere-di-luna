# Istruzioni per Claude su questo progetto

- Rispondi in italiano.
- **Dopo ogni modifica al gioco ricontrolla tutto il bilanciamento**: denaro, costi e crescita, potenziamenti, velocità di progresso, energia, co-op. Segui la checklist in `README.md`, sezione "Regola di sviluppo", e riporta all'utente cosa hai controllato.
- Ogni nuova funzione deve essere usabile con **tastiera, mouse, controller e touch**: menu, campi di testo (tastiera a schermo), scorciatoie.
- In co-op l'host è autoritativo. Ogni nuova azione dell'ospite che cambia lo stato condiviso va inviata all'host (vedi `netSend` e `netRecv`).
- Mai committare file `.zip`, `dist/` o statistiche esportate. Fai commit e push solo quando l'utente lo chiede.

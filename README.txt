================================================================================
                    L'ALCHIMISTA NOTTURNO - DOCUMENTAZIONE
================================================================================

Genere: Gestionale diurno + Roguelite notturno
Engine: HTML5 Canvas + React + TypeScript
Stile: Pixel art procedurale (rendering Canvas)
Piattaforma: Web (PC, browser moderno)
Versione: Milestone 1 - Prototipo giocabile

================================================================================
                            MILESTONE 1 - COMPLETATO
================================================================================

✅ SISTEMA DI MOVIMENTO (Top-Down 8 direzioni)
   - Movimento WASD/Frecce con normalizzazione diagonale
   - Collisioni AABB con tilemap e oggetti del mondo
   - Animazione sprite base (4 frame walk, 4 direzioni)
   - Sprite personaggio: mago con cappello, corpo, gambe animate

✅ SISTEMA DI RACCOLTA INGREDIENTI (Meccanica Unica)
   - 3 tipi di ingredienti: Fungo 🍄, Erba 🌿, Cristallo 💎
   - QTE (Quick Time Event) per raccolta:
     * Raccolta Delicata (barra verde) → Ingrediente PURO
     * Raccolta Brutale (fuori zona) → Ingrediente AGITATO
   - Barra di timing con indicatore mobile e zona target randomica
   - Effetti particellari alla raccolta
   - Ingredienti con glow e animazione bob

✅ SISTEMA DI INVENTARIO
   - Array di oggetti con ID, quantità e variant (pure/agitated)
   - Visualizzazione nel crafting UI
   - Selezione con tasti numerici (1-9)

✅ SISTEMA DI CRAFTING (Alambicco)
   - Ricettario con 6 ricette (3 pozioni × 2 varianti):
     * Pozione di Velocità (Fungo + Erba)
     * Pozione di Cura (Cristallo + Erba)
     * Pozione di Fuoco (Cristallo + Fungo)
   - UI crafting con slot alambicco, inventario, preview ricetta
   - Feedback visivo (particelle colorate) e testuale
   - Gestione ingredienti incompatibili

✅ SISTEMA NPC CLIENTE
   - NPC generato casualmente (7 nomi fantasy)
   - Richiesta specifica (pozione voluta)
   - Sistema di vendita con reward in monete
   +10 reputazione per vendita completata
   - Dialogo fumetto sopra l'NPC
   - Progressione difficoltà (più pozioni richieste col passare dei giorni)

✅ SISTEMA ECONOMICO
   - Monete guadagnate dalla vendita
   - Reputazione del negozio
   - Valore pozioni: Pure (50-75) vs Agitate (25-35)
   - Reward NPC: valore base + bonus random

✅ CAMBIO SCENA GIORNO ↔ NOTTE
   - Porta nella bottega → zona notturna
   - Porta nella zona notturna → bottega
   - Transizione fade nero (60 frame)
   - Generazione procedura area notturna
   - Incremento giorno al ritorno

✅ FASE GIORNO (Bottega)
   - Pavimento legno con texture procedurale
   - Muri, scaffali con pozioni decorative, bancone
   - Alambicco animato (bolle, liquido)
   - Illuminazione calda (gradiente radiale)
   - HUD con monete, reputazione, giorno, inventario

✅ FASE NOTTE (Esplorazione)
   - Area erbosa scura con texture procedurale
   - Ostacoli (rocce/alberi)
   - Ingredienti sparsi con glow e animazione
   - Illuminazione limitata (luce attorno al giocatore)
   - Generazione procedurale (5-8 ingredienti per notte)

✅ SISTEMA DI COLLISIONI
   - AABB (Axis-Aligned Bounding Box)
   - Muri, mobili, ostacoli notturni
   - Player hitbox: 20×20 centrato

✅ UI/HUD
   - Schermata titolo con luna, stelle animate, istruzioni
   - HUD in basso: monete, reputazione, giorno, fase, inventario, pozioni
   - Messaggi contestuali (sopra il player)
   - Dialoghi NPC
   - Hints di interazione [E] quando vicino a oggetti

✅ SISTEMA DI PARTICELLE
   - Effetti raccolta ingredienti
   - Effetti crafting (pozione creata)
   - Gravità, fade, colori dinamici

✅ GAME LOOP
   - requestAnimationFrame per 60fps
   - Update + Render separati
   - State management con useRef (no re-render React)
   - Force update periodico per HUD React

================================================================================
                        MILESTONE 2 - DA IMPLEMENTARE
================================================================================

🔲 NEMICI NOTTURNI CON IA BASE
   - Sprite nemici (2-3 tipi: pipistrello, lupo, slime)
   - IA inseguimento semplice (pathfinding base)
   - Sistema di danno al giocatore
   - Drop di ingredienti alla sconfitta

🔲 SISTEMA DI COMBATTIMENTO CON POZIONI
   - Lancio pozioni come armi (click o tasto)
   - Fisica proiettile (traiettoria, collisione)
   - Effetti per tipo pozione (fuoco, veleno, gelo)
   - Pozioni consumabili in combattimento

🔲 GENERAZIONE PROCEDURALE AVANZATA
   - Multiple zone notturne (Foresta, Caverne, Rovine)
   - Algoritmo BSP o Cellular Automata per caverne
   - Biomi diversi con ingredienti specifici
   - Difficoltà scalabile per zona

🔲 SISTEMA DI REPUTAZIONE E CLIENTI SPECIALI
   - Clienti nobili (pagano di più, richiedono pozioni pure)
   - Clienti sospetti (pagano meno, accettano pozioni agitate)
   - Eventi speciali (festival, epidemia → richiesta alta)
   - Sistema di fama che sblocca nuovi clienti

🔲 UPGRADE BOTTEGA
   - Nuovi alambicchi (crafting più veloce, ricette speciali)
   - Decorazioni (aumentano reputazione passiva)
   - Assistente NPC (aiuta nel crafting)
   - Espansione spazio negozio

🔲 SISTEMA DI SALVATAGGIO
   - Salvataggio stato in localStorage o JSON
   - Progressione permanente (ricette apprese, upgrade)
   - Caricamento partita salvata
   - Auto-save a fine giornata

🔲 AUDIO
   - Musica di sottofondo (giorno: allegra, notte: misteriosa)
   - Effetti sonori (raccolta, crafting, vendita, passi)
   - Volume controllabile
   - Musica adattiva (intensità basata su situazione)

🔲 ANIMAZIONI SPRITE AVANZATE
   - Sprite sheet per personaggio (idle, walk, attack, craft)
   - Animazioni NPC (idle, parlare, andarsene)
   - Animazioni ingredienti (crescita, brillio)
   - Transizioni fluide tra stati

================================================================================
                        MILESTONE 3 - EXPANSIONE
================================================================================

🔲 SISTEMA DI PROGRESSIONE RPG
   - Livelli giocatore (XP da vendite e raccolta)
   - Abilità sbloccabili (raccolta più facile, crafting bonus)
   - Statistiche (velocità, fortuna, carisma)
   - Skill tree

🔲 STORIE E QUEST
   - NPC con storie personali
   - Quest secondarie (trova ingrediente raro, consegna speciale)
   - Dialoghi ramificati
   - Conseguenze delle scelte

🔲 SISTEMA METEO E CICLI
   - Stagioni (inverno, primavera, estate, autunno)
   - Meteo dinamico (pioggia, neve, nebbia)
   - Ingredienti stagionali
   - Effetti sul gameplay (clienti diversi, ingredienti rari)

🔲 MINIGIOCHI AGGIUNTIVI
   - Pesca di ingredienti acquatici
   - Caccia a creature rare
   - Sfide di crafting (tempo limitato, clienti impazienti)
   - Puzzle per sbloccare ricette segrete

🔲 MULTIPLAYER (OPZIONALE)
   - Cooperativa: due giocatori gestiscono la bottega
   - Competitivo: chi guadagna di più in una settimana
   - Trading di ingredienti tra giocatori

================================================================================
                        BUG NOTI E LIMITAZIONI
================================================================================

🐛 BUG CONOSCIUTI:

1. COLLISIONE PORTA NOTTURNA
   - La porta nella fase notturna può essere difficile da raggiungere
   - Posizione: y: CANVAS_HEIGHT - TILE_SIZE (bordo mappa)
   - Workaround: avvicinarsi dal basso
   - Fix suggerito: spostare porta più in alto o allargare area interazione

2. INGREDIENTI GENERATI SOPRA OSTACOLI
   - generateNightIngredients() non controlla collisioni con ostacoli
   - Può generare ingredienti dentro rocce/alberi
   - Fix: aggiungere check collisione con worldObjects

3. NPC NON SI MUOVE DOPO VENDITA
   - Dopo la vendita, l'NPC rimane fermo (npcServed = true)
   - Dovrebbe andarsene con animazione
   - Fix: aggiungere animazione di uscita o fade-out

4. RICETTE MISTE NON GESTITE
   - Non è possibile creare pozioni con ingredienti misti (1 puro + 1 agitato)
   - Solo ricette pure-pure o agitate-agitate
   - Decisione di design: semplificazione per MVP
   - Futuro: aggiungere ricette miste con effetti ibridi

5. HUD NON SI AGGIORNA IN TEMPO REALE
   - Force update ogni 100ms (non ogni frame)
   - Può mostrare dati leggermente obsoleti
   - Fix: usare useState per ogni valore HUD o refactor a Canvas-only

6. QTE TROPPO FACILE/DIFFICILE
   - Zona target sempre 24% della barra (0.12 * 2)
   - Velocità indicatore fissa (0.02 per frame)
   - Non scala con difficoltà
   - Fix: zona target e velocità basate su giorno/reputazione

7. NESSUN FEEDBACK SONORO
   - Completamente muto
   - Mancano feedback per: raccolta, crafting, vendita, errori
   - Priorità alta per Milestone 2

8. SPRITE STATICI
   - Personaggio e NPC sono disegnati con primitive Canvas
   - Non sono veri sprite pixel art
   - Animazione gambe molto basica (sin/cos)
   - Futuro: usare sprite sheet reali

9. NESSUN SISTEMA DI VITA/DANNO
   - Il giocatore non può morire nella fase notturna
   - Mancano nemici e pericolo
   - Elemento roguelite assente nel Milestone 1
   - Priorità: Milestone 2

10. INGREDIENTI INFINITI NELLA NOTTE
    - Non c'è limite a quanti ingredienti raccogliere
    - Potrebbe sbilanciare economia
    - Fix: limite per notte o ingredienti che respawnano

================================================================================
                        DECISIONI DI DESIGN PRESE
================================================================================

📐 ARCHITETTURA:

1. CANVAS vs DOM
   - Scelta: Canvas 2D per rendering gioco
   - Motivo: Performance migliore per molti oggetti, controllo pixel-perfect
   - Trade-off: UI HUD in React (più facile da gestire)
   - Alternativa considerata: Tutto in Canvas (più complesso)

2. STATE MANAGEMENT
   - Scelta: useRef per stato gioco (mutabile, no re-render)
   - Motivo: Performance (60fps senza re-render React)
   - Trade-off: HUD deve fare force update periodico
   - Alternativa considerata: useState per tutto (troppo lento)

3. GAME LOOP
   - Scelta: requestAnimationFrame singolo
   - Motivo: Sincronizzazione con refresh monitor, batteria
   - Update e Render nello stesso loop
   - Fixed timestep non implementato (potrebbe causare inconsistenze)

4. COLLISIONI
   - Scelta: AABB semplice (rettangoli allineati)
   - Motivo: Semplice, veloce, sufficiente per tile-based
   - Trade-off: Non gestisce rotazioni o forme complesse
   - Alternativa considerata: SAT (Separating Axis Theorem) - overkill

5. GENERAZIONE PROCEDURALE
   - Scelta: Random con vincoli (distanza minima tra ingredienti)
   - Motivo: Semplice, risultati ragionevoli
   - Trade-off: Non garantisce sempre soluzioni valide
   - Futuro: Algoritmi più sofisticati (BSP, Wave Function Collapse)

6. QTE MECCANICA
   - Scelta: Barra di timing con zona target
   - Motivo: Intuitivo, skill-based, facile da implementare
   - Trade-off: Può essere frustrante se troppo difficile
   - Alternativa considerata: Sequenza di tasti (tipo DDR) - più complesso

7. RICETTE E CRAFTING
   - Scelta: 2 ingredienti → 1 pozione, combinazione fissa
   - Motivo: Semplice da capire, bilanciare e implementare
   - Trade-off: Poco profondo, poche combinazioni
   - Futuro: Ricette con 3+ ingredienti, ordini di aggiunta

8. ECONOMIA
   - Scelta: Pozioni pure valgono il doppio delle agitate
   - Motivo: Incentiva raccolta delicata (skill)
   - Trade-off: Giocatori scarsi sempre poveri
   - Fix futuro: Clienti che accettano anche pozioni agitate

9. PROGRESSIONE GIORNI
   - Scelta: Giorno incrementa solo tornando dalla notte
   - Motivo: Ciclo chiaro giorno/notte
   - Trade-off: Non c'è pressione temporale
   - Futuro: Timer per giorno, clienti che se ne vanno

10. ASSET GRAFICI
    - Scelta: Primitive Canvas (rettangoli, cerchi, emoji)
    - Motivo: Prototipo veloce, no dipendenze esterne
    - Trade-off: Aspetto amatoriale
    - Futuro: Sprite sheet pixel art reali (16x16 o 32x32)

================================================================================
                        CONTROLLI E GAMEPLAY
================================================================================

🎮 CONTROLLI:

TITOLO:
- ENTER/SPAZIO: Inizia partita

MOVIMENTO:
- W/↑: Su
- S/↓: Giù
- A/←: Sinistra
- D/→: Destra

INTERAZIONE:
- E/SPAZIO: Interagisci (alambicco, NPC, porta, ingredienti)

CRAFTING:
- 1-9: Aggiungi ingrediente dall'inventario all'alambicco
- ESC/E: Rimuovi ultimo ingrediente / Chiudi crafting
- ENTER: Combina ingredienti

QTE (Raccolta):
- SPAZIO: Ferma indicatore nella zona verde

🎯 OBIETTIVO:
1. Giorno: Crea pozioni e vendile all'NPC
2. Notte: Raccogli ingredienti (cerca zona verde nel QTE)
3. Ripeti, guadagna monete e reputazione

================================================================================
                        NOTE TECNICHE
================================================================================

🛠️ STACK TECNOLOGICO:
- React 18.2.0 (UI wrapper, HUD)
- TypeScript (type safety)
- HTML5 Canvas (rendering gioco)
- Vite (build tool)
- Tailwind CSS (styling HUD)

📦 DEPENDENZE:
- react, react-dom
- typescript
- vite
- @tailwindcss/vite

🚀 BUILD:
- npm run build → dist/
- npm run dev → sviluppo con hot reload

📏 DIMENSIONI:
- Canvas: 800×600 pixel
- Tile: 32×32 pixel
- Player hitbox: 20×20 pixel
- FPS target: 60

💾 PERSISTENZA:
- Nessuna (Milestone 1)
- Futuro: localStorage o IndexedDB

🌐 BROWSER SUPPORTATI:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Qualsiasi browser con Canvas 2D e ES6+

================================================================================
                        CREDITI E RISORSE
================================================================================

🎨 ASSET:
- Generati proceduralmente via Canvas
- Emoji per ingredienti (🍄 🌿 💎)
- Futuro: Sprite sheet da itch.io o OpenGameArt

🎵 AUDIO:
- Nessuno (Milestone 1)
- Futuro: Freesound.org, OpenGameArt

📚 ISPIRAZIONI:
- Potion Craft (crafting)
- Moonlighter (gestione negozio + dungeon)
- Stardew Valley (ciclo giorno/notte)
- Hades (roguelite)

📖 DOCUMENTAZIONE:
- React: https://react.dev
- Canvas API: https://developer.mozilla.org/it/docs/Web/API/Canvas_API
- TypeScript: https://www.typescriptlang.org/docs

================================================================================
                        ROADMAP FUTURA
================================================================================

SETTIMANA 2-3: Milestone 2
✅ Nemici base (1 tipo)
✅ Combattimento con pozioni
✅ Sistema vita giocatore
✅ Game over e respawn

SETTIMANA 4-5: Milestone 2.5
✅ 3 zone notturne diverse
✅ 5+ tipi nemici
✅ 10+ ricette
✅ Upgrade bottega (3 livelli)

SETTIMANA 6-8: Milestone 3
✅ Sistema salvataggio
✅ Audio completo
✅ Sprite pixel art reali
✅ 20+ ricette
✅ 5+ tipi clienti

SETTIMANA 9-12: Polish & Content
✅ Balance tuning
✅ Tutorial
✅ Achievements
✅ Leaderboard locale
✅ 50+ minuti di gameplay

================================================================================
                        CONCLUSIONI
================================================================================

Il Milestone 1 è COMPLETO e FUNZIONANTE. Il core loop è giocabile:
- Giorno: crafting + vendita ✓
- Notte: esplorazione + raccolta ✓
- Ciclo giorno/notte ✓
- Progressione base ✓

Il prototipo dimostra la fattibilità del concept e le meccaniche principali
funzionano come previsto. I bug noti sono minori e non bloccanti.

Prossimi passi:
1. Fix bug critici (collisione porta, ingredienti sopra ostacoli)
2. Aggiungere nemici e combattimento
3. Implementare sistema vita/morte
4. Espandere contenuti (ricette, zone, nemici)

Il gioco ha potenziale per diventare un prodotto completo con 2-3 mesi di
sviluppo aggiuntivo. Le meccaniche unique (raccolta pura/agitata) sono
implementate e funzionanti.

================================================================================
Fine del documento.
Ultima modifica: 2026
Versione: 1.0 (Milestone 1)
================================================================================

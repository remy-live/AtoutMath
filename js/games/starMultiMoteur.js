// STAR MULTI 3D — LE MOTEUR, tel que Rémy l'a apporté.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 4 décembre, en joignant « star_multi_3d_escadron_des_tables.html » :
// « intègre moi cela et permet le multi joueur, toujours sur du calcul ».
//
// CE FICHIER EST SA PAGE, PORTÉE, ET PRESQUE RIEN D'AUTRE. Le dessin 3D, les
// vaisseaux, les portes, les sons et les règles sont les siens, ligne pour
// ligne : un jeu qu'on réécrit en l'intégrant n'est plus celui qu'on a reçu, et
// les différences ne se voient qu'en classe. Le portage a changé ce qui suit,
// et seulement cela :
//   · LA PAGE ENTIÈRE DEVIENT UNE BOÎTE. Les styles et le gabarit vivent dans
//     une racine d'ombre (voir starMulti.js) : ses « .hud-btn » et ses « #hud »
//     ne rencontrent jamais ceux du logiciel, et inversement. « :root » devient
//     « :host », « html, body » devient « .sm-app », les fenêtres « fixed »
//     deviennent « absolute » dans la boîte du jeu.
//   · « document.getElementById » devient « this.racine.getElementById ».
//   · CE QUI ÉCOUTAIT LA FENÊTRE SE RETIRE EN PARTANT (`ecouter`, `arreter`) :
//     la page d'origine vivait seule dans son onglet ; ici, la barre d'espace
//     ferait encore des tonneaux dans l'exercice suivant.
//   · QUATRE ACCROCHES : `dire` (chaque calcul, juste ou non, remonte au carnet
//     de l'élève — un vaisseau abattu, une porte franchie, un vaisseau égal
//     laissé passer), `surFin`, le pilote de la démonstration (`piloterSeul`),
//     et la mission sans fin de la classe (`sansFin` : les boucliers se
//     rechargent au lieu de finir la partie).
//
// Le module qui le branche au logiciel est starMulti.js. On retouche ICI le
// jeu ; LÀ, ce qui le relie au reste.

/* GÉNÉRÉ PAR PORTAGE — voir l'en-tête de js/games/starMulti.js. */
export const STYLE_STAR = `
    /* ==========================================================================
       1. ARCHITECTURE STRICTE 100dvh SANS AUCUN DÉFILEMENT (ZÉRO SCROLL)
       ========================================================================== */
    :host {
      --bg-void: #020614;
      --bg-hud: #060d20;
      --bg-card: rgba(8, 17, 38, 0.95);
      --border-holo: rgba(56, 189, 248, 0.34);
      --border-strong: rgba(56, 189, 248, 0.72);

      --text-main: #f8fafc;
      --text-muted: #94a3b8;

      --cyan: #38bdf8;
      --emerald: #34d399;
      --amber: #fbbf24;
      --crimson: #f43f5e;
      --violet: #a78bfa;

      --radius-xl: 18px;
      --radius-lg: 12px;
      --pill: 9999px;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      user-select: none;
      -webkit-user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    .sm-app {
      position: relative;
      width: 100%;
      height: 100%;
      max-height: 100%;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      background: var(--bg-void);
      color: var(--text-main);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }

    .hidden {
      display: none !important;
    }

    /* ==========================================================================
       2. ZONE 1 : #hud (BANDEAU SUPÉRIEUR COMPACT 46px)
       ========================================================================== */
    #hud {
      flex-shrink: 0;
      height: 46px;
      max-height: 46px;
      padding: 0 10px;
      background: linear-gradient(180deg, #0a1632 0%, #050c1d 100%);
      border-bottom: 1.5px solid var(--border-strong);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      z-index: 10;
    }

    .hud-group {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
    }

    .hud-btn {
      height: 30px;
      padding: 0 10px;
      border-radius: var(--pill);
      border: 1px solid var(--border-holo);
      background: rgba(14, 28, 56, 0.96);
      color: var(--text-main);
      font-size: 0.74rem;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      white-space: nowrap;
      transition: transform 0.08s ease, background 0.14s ease, border-color 0.14s ease;
    }

    /* LE SURVOL SOUS @media (hover: hover) — un des écarts du portage : sur
       un téléphone, le doigt le laissait allumé après le toucher
       (tests/survolTactile.test.mjs). */
    @media (hover: hover) {
      .hud-btn:hover {
        background: rgba(24, 46, 90, 0.98);
        border-color: var(--cyan);
      }
    }

    .hud-btn:active {
      transform: scale(0.95);
    }

    .hud-btn.active-toggle {
      background: rgba(6, 95, 70, 0.88);
      border-color: var(--emerald);
      color: #d1fae5;
    }

    .hud-btn.roll-cooldown {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .hud-btn.nova-locked {
      opacity: 0.72;
      border-color: rgba(167, 139, 250, 0.42);
      color: #c4b5fd;
    }

    .hud-btn.nova-ready {
      background: linear-gradient(135deg, #d97706, #fbbf24);
      border-color: #fef08a;
      color: #090d16;
      font-weight: 950;
      box-shadow: 0 0 14px rgba(251, 191, 36, 0.65);
      animation: pulseNova 0.85s infinite alternate;
    }

    @keyframes pulseNova {
      from { transform: scale(1); }
      to { transform: scale(1.04); }
    }

    /* Badge d'objectif central grand format */
    .objective-banner {
      height: 36px;
      padding: 0 13px;
      border-radius: var(--pill);
      background: linear-gradient(135deg, rgba(14, 116, 144, 0.58), rgba(30, 58, 138, 0.8));
      border: 1.5px solid var(--cyan);
      display: inline-flex;
      align-items: center;
      gap: 7px;
      box-shadow: 0 0 16px rgba(56, 189, 248, 0.35);
      white-space: nowrap;
      overflow: hidden;
    }

    .objective-banner.gate-mode {
      background: linear-gradient(135deg, rgba(146, 64, 14, 0.68), rgba(180, 83, 9, 0.84));
      border-color: var(--amber);
      box-shadow: 0 0 16px rgba(251, 191, 36, 0.38);
    }

    .objective-banner.hostile-mode {
      background: linear-gradient(135deg, rgba(136, 19, 55, 0.74), rgba(159, 18, 57, 0.85));
      border-color: var(--crimson);
      box-shadow: 0 0 18px rgba(244, 63, 94, 0.48);
    }

    #objectiveMainText {
      font-size: clamp(0.94rem, 2.2vw, 1.2rem);
      font-weight: 950;
      color: #ffffff;
      text-shadow: 0 0 10px rgba(56, 189, 248, 0.75);
      letter-spacing: 0.02em;
    }

    #objectiveSubText {
      font-size: 0.72rem;
      font-weight: 800;
      color: #bae6fd;
    }

    .objective-banner.gate-mode #objectiveSubText { color: #fef3c7; }
    .objective-banner.hostile-mode #objectiveSubText { color: #fecdd3; }

    #objectiveDots {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin-left: 2px;
    }

    .obj-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--emerald);
      box-shadow: 0 0 6px rgba(52, 211, 153, 0.9);
    }

    .obj-dot.done {
      background: transparent;
      border: 1.5px solid #64748b;
      box-shadow: none;
    }

    .hud-chip {
      height: 28px;
      padding: 0 9px;
      border-radius: var(--pill);
      background: #030712;
      border: 1px solid rgba(148, 163, 184, 0.24);
      font-size: 0.73rem;
      font-weight: 900;
      font-variant-numeric: tabular-nums;
      display: inline-flex;
      align-items: center;
      white-space: nowrap;
    }

    .hud-chip.wave { color: #93c5fd; }
    .hud-chip.wave.boss {
      color: #fda4af;
      border-color: rgba(244, 63, 94, 0.6);
      background: rgba(136, 19, 55, 0.38);
    }
    .hud-chip.biome {
      color: #6ee7b7;
      border-color: rgba(52, 211, 153, 0.35);
    }
    .hud-chip.score { color: var(--amber); }
    .hud-chip.combo { color: var(--emerald); }

    .shields-box {
      height: 28px;
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 0 7px;
      border-radius: var(--pill);
      background: #030712;
      border: 1px solid rgba(56, 189, 248, 0.28);
    }

    .shield-pip {
      width: 13px;
      height: 13px;
      transition: opacity 0.2s ease, transform 0.2s ease;
    }

    .shield-pip.down {
      opacity: 0.18;
      transform: scale(0.75);
    }

    /* ==========================================================================
       3. ZONE 2 : #arena (CANVAS 3D PRENANT TOUT L'ESPACE RESTANT)
       ========================================================================== */
    #arena {
      flex: 1 1 auto;
      min-height: 0;
      position: relative;
      width: 100%;
      overflow: hidden;
      background: #020510;
    }

    #gameCanvas {
      display: block;
      width: 100%;
      height: 100%;
      touch-action: none;
      cursor: crosshair;
    }

    /* ==========================================================================
       4. ZONE 3 : #bottomDock (BARRE INFÉRIEURE FINE 38px)
       ========================================================================== */
    #bottomDock {
      flex-shrink: 0;
      height: 38px;
      max-height: 38px;
      padding: 0 10px;
      background: #050c1d;
      border-top: 1px solid var(--border-holo);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      z-index: 10;
    }

    .dock-controls {
      display: flex;
      align-items: center;
      gap: 5px;
    }

    #pedagogicalBanner {
      flex: 1 1 auto;
      min-width: 0;
      font-size: 0.76rem;
      font-weight: 800;
      padding: 3px 10px;
      border-radius: var(--pill);
      text-align: center;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    #pedagogicalBanner.neutral {
      color: #cbd5e1;
      background: rgba(15, 23, 42, 0.65);
      border: 1px solid rgba(148, 163, 184, 0.2);
    }

    #pedagogicalBanner.good {
      color: #d1fae5;
      background: rgba(6, 95, 70, 0.85);
      border: 1px solid var(--emerald);
    }

    #pedagogicalBanner.error {
      color: #ffe4e6;
      background: rgba(159, 18, 57, 0.88);
      border: 1px solid var(--crimson);
    }

    #pedagogicalBanner.warn {
      color: #fef3c7;
      background: rgba(146, 64, 14, 0.85);
      border: 1px solid var(--amber);
    }

    #bonusesRack {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .bonus-tag {
      height: 24px;
      padding: 0 8px;
      border-radius: var(--pill);
      font-size: 0.69rem;
      font-weight: 900;
      display: inline-flex;
      align-items: center;
      gap: 3px;
      white-space: nowrap;
    }

    .bonus-tag.triple {
      background: rgba(244, 63, 94, 0.26);
      border: 1px solid #fb7185;
      color: #fecdd3;
    }

    .bonus-tag.magnet {
      background: rgba(56, 189, 248, 0.26);
      border: 1px solid #38bdf8;
      color: #bae6fd;
    }

    .bonus-tag.slow {
      background: rgba(167, 139, 250, 0.26);
      border: 1px solid #a78bfa;
      color: #ede9fe;
    }

    /* ==========================================================================
       5. MODALES COMPACTES (TIENNENT À 100 % DANS 100dvh SANS BARRE DE SCROLL)
       ========================================================================== */
    .modal-overlay {
      position: absolute;
      inset: 0;
      z-index: 40;
      background: rgba(2, 6, 20, 0.78);
      backdrop-filter: blur(7px);
      -webkit-backdrop-filter: blur(7px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 8px 12px;
    }

    .modal-panel {
      width: 100%;
      max-width: 670px;
      max-height: 94%;
      overflow-y: auto;
      background: var(--bg-card);
      border: 1.5px solid var(--border-strong);
      border-radius: var(--radius-xl);
      padding: 13px 16px;
      display: flex;
      flex-direction: column;
      gap: 9px;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.78), inset 0 0 24px rgba(56, 189, 248, 0.14);
    }

    .modal-head {
      text-align: center;
    }

    .modal-kicker {
      font-size: 0.68rem;
      font-weight: 900;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--amber);
    }

    .modal-title {
      font-size: clamp(1.32rem, 3.4vw, 1.82rem);
      font-weight: 950;
      letter-spacing: 0.03em;
      background: linear-gradient(135deg, #ffffff 15%, #38bdf8 55%, #34d399 95%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      line-height: 1.1;
    }

    .modal-desc {
      font-size: 0.78rem;
      color: var(--text-muted);
      margin-top: 2px;
    }

    .cfg-card {
      background: rgba(5, 11, 26, 0.88);
      border: 1px solid rgba(148, 163, 184, 0.22);
      border-radius: var(--radius-lg);
      padding: 8px 11px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .cfg-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      flex-wrap: wrap;
    }

    .cfg-lbl {
      font-size: 0.71rem;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--cyan);
    }

    .presets-bar {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
    }

    .preset-btn {
      padding: 3px 8px;
      border-radius: var(--pill);
      border: 1px solid rgba(56, 189, 248, 0.36);
      background: rgba(14, 29, 60, 0.92);
      color: #bae6fd;
      font-size: 0.68rem;
      font-weight: 800;
      cursor: pointer;
    }

    .tables-row {
      display: grid;
      grid-template-columns: repeat(9, 1fr);
      gap: 5px;
    }

    .tbl-btn {
      height: 30px;
      border-radius: 8px;
      border: 1.5px solid rgba(148, 163, 184, 0.28);
      background: rgba(10, 19, 40, 0.96);
      color: #94a3b8;
      font-size: 0.82rem;
      font-weight: 900;
      cursor: pointer;
      transition: all 0.12s ease;
    }

    .tbl-btn.selected {
      background: linear-gradient(135deg, #0284c7, #38bdf8);
      border-color: #e0f2fe;
      color: #030917;
      box-shadow: 0 0 10px rgba(56, 189, 248, 0.35);
    }

    .two-col-cfg {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
      gap: 8px;
    }

    .seg-group {
      display: flex;
      gap: 5px;
      flex-wrap: wrap;
    }

    .seg-opt {
      flex: 1 1 auto;
      padding: 6px 8px;
      border-radius: 8px;
      border: 1px solid rgba(148, 163, 184, 0.25);
      background: rgba(10, 19, 40, 0.96);
      color: #cbd5e1;
      font-size: 0.74rem;
      font-weight: 800;
      cursor: pointer;
      text-align: center;
      transition: all 0.12s ease;
    }

    .seg-opt.selected {
      background: linear-gradient(135deg, #10b981, #34d399);
      border-color: #a7f3d0;
      color: #03120c;
      font-weight: 900;
    }

    .controls-strip {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 6px 12px;
      font-size: 0.72rem;
      color: #cbd5e1;
      background: rgba(15, 29, 58, 0.68);
      border-radius: 10px;
      padding: 6px 10px;
    }

    .cta-gold {
      width: 100%;
      padding: 11px 18px;
      border-radius: var(--pill);
      border: 2px solid #fde68a;
      background: linear-gradient(135deg, #f59e0b, #fbbf24);
      color: #090d16;
      font-size: 0.98rem;
      font-weight: 950;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      cursor: pointer;
      box-shadow: 0 8px 22px rgba(245, 158, 11, 0.36);
      transition: transform 0.1s ease, filter 0.14s ease;
    }

    @media (hover: hover) { .cta-gold:hover { filter: brightness(1.06); } }
    .cta-gold:active { transform: scale(0.98); }

    .stars-box {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      font-size: 1.45rem;
    }

    .kpis-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
    }

    .kpi-box {
      background: #040917;
      border: 1px solid rgba(148, 163, 184, 0.22);
      border-radius: 10px;
      padding: 7px 4px;
      text-align: center;
    }

    .kpi-num {
      font-size: 1.04rem;
      font-weight: 950;
      color: var(--cyan);
    }

    .kpi-txt {
      font-size: 0.65rem;
      font-weight: 700;
      color: var(--text-muted);
      margin-top: 1px;
    }

    .mistakes-box {
      max-height: 125px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 5px;
      background: #040917;
      border: 1px solid rgba(148, 163, 184, 0.2);
      border-radius: 10px;
      padding: 8px;
    }

    .mistake-line {
      font-size: 0.76rem;
      padding: 5px 8px;
      border-radius: 7px;
      background: rgba(159, 18, 57, 0.4);
      border-left: 3px solid var(--crimson);
      color: #ffe4e6;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }

    .perfect-line {
      font-size: 0.8rem;
      font-weight: 800;
      color: #6ee7b7;
      text-align: center;
      padding: 4px;
    }

    .modal-btns {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .cta-secondary {
      width: 100%;
      padding: 9px 14px;
      border-radius: var(--pill);
      border: 1px solid rgba(148, 163, 184, 0.34);
      background: rgba(20, 34, 66, 0.96);
      color: var(--text-main);
      font-size: 0.84rem;
      font-weight: 900;
      cursor: pointer;
    }

    .cta-review {
      width: 100%;
      padding: 9px 14px;
      border-radius: var(--pill);
      border: 1.5px solid #fda4af;
      background: linear-gradient(135deg, #e11d48, #f43f5e);
      color: #ffffff;
      font-size: 0.86rem;
      font-weight: 900;
      cursor: pointer;
    }

    @media (max-width: 820px) {
      #objectiveSubText, #hudWaveChip, #hudComboChip, #hudBiomeChip {
        display: none;
      }
      .tables-row {
        grid-template-columns: repeat(5, 1fr);
      }
      .kpis-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
  `;
export const GABARIT_STAR = `
  <!-- ========================================================================
       ZONE 1 : #hud (BANDEAU SUPÉRIEUR COMPACT 46px)
       ======================================================================== -->
  <header id="hud">
    <div class="hud-group">
      <button type="button" id="pauseBtn" class="hud-btn">❚❚</button>
      <span id="hudWaveChip" class="hud-chip wave">Vague 1/12</span>
      <span id="hudBiomeChip" class="hud-chip biome">🌋 Magma</span>
      <span id="hudScoreChip" class="hud-chip score">0 pts</span>
      <span id="hudComboChip" class="hud-chip combo">×1</span>
    </div>

    <div id="objectiveBanner" class="objective-banner">
      <span id="objectiveMainText">CIBLE : 56</span>
      <span id="objectiveSubText">— Détruis les vaisseaux = 56</span>
      <div id="objectiveDots"></div>
    </div>

    <div class="hud-group">
      <div id="hudShields" class="shields-box" title="Boucliers du chasseur Aigle-X (5)"></div>
      <button type="button" id="muteBtn" class="hud-btn" title="Activer / Couper le son">🔊</button>
    </div>
  </header>

  <!-- ========================================================================
       ZONE 2 : #arena (CANVAS 3D PRENANT TOUT L'ESPACE RESTANT)
       ======================================================================== -->
  <main id="arena">
    <canvas id="gameCanvas"></canvas>
  </main>

  <!-- ========================================================================
       ZONE 3 : #bottomDock (BARRE INFÉRIEURE FINE 38px)
       ======================================================================== -->
  <footer id="bottomDock">
    <div class="dock-controls">
      <button type="button" id="rollBtn" class="hud-btn" title="Clic droit ou Espace">🔄 Tonneau [Espace]</button>
      <button type="button" id="novaBtn" class="hud-btn nova-locked" title="Touche N (5 tirs justes)">💥 Nova [N] 0/5</button>
      <button type="button" id="autoFireBtn" class="hud-btn" title="Tir automatique sur cible alignée">⚡ Auto-Tir : OFF</button>
    </div>

    <div id="pedagogicalBanner" class="neutral">
      Aligne les 3 réticules 3D sur les vaisseaux égaux • Esquive ou détruis les sphères plasma ennemies !
    </div>

    <div id="bonusesRack"></div>
  </footer>

  <!-- ========================================================================
       MODALE D'ACCUEIL COMPACTE (100dvh SANS SCROLL)
       ======================================================================== -->
  <div id="startModal" class="modal-overlay">
    <div class="modal-panel">
      <div class="modal-head">
        <div class="modal-kicker">Escadron Aigle-X • 4 Secteurs Spatiaux 3D</div>
        <h1 class="modal-title">STAR MULTI 3D</h1>
        <p class="modal-desc">Visée en perspective 3D à double réticule, combats contre des escadrons armés et Portes de Multiplication !</p>
      </div>

      <div class="cfg-card">
        <div class="cfg-top">
          <span class="cfg-lbl">1. Tables de multiplication actives</span>
          <div class="presets-bar">
            <button type="button" class="preset-btn" data-preset="all">Toutes (2–10)</button>
            <button type="button" class="preset-btn" data-preset="easy">2–5</button>
            <button type="button" class="preset-btn" data-preset="hard">6–9</button>
          </div>
        </div>
        <div id="tablesRow" class="tables-row"></div>
      </div>

      <div class="cfg-card">
        <span class="cfg-lbl">2. Mode de combat & tirs ennemis</span>
        <div class="seg-group" id="missionModeGroup">
          <button type="button" class="seg-opt selected" data-mode="mixed">Campagne Mixte (Tirs + Portes)</button>
          <button type="button" class="seg-opt" data-mode="hostile">Assaut Armé (Ennemis tirent !)</button>
          <button type="button" class="seg-opt" data-mode="gates">Portes de Multiplication</button>
        </div>
      </div>

      <div class="two-col-cfg">
        <div class="cfg-card">
          <span class="cfg-lbl">3. Vitesse de vol</span>
          <div class="seg-group" id="speedGroup">
            <button type="button" class="seg-opt" data-speed="cadet">Cadet</button>
            <button type="button" class="seg-opt selected" data-speed="pilote">Pilote</button>
            <button type="button" class="seg-opt" data-speed="as">As</button>
          </div>
        </div>

        <div class="cfg-card">
          <span class="cfg-lbl">4. Nombre de vagues</span>
          <div class="seg-group" id="wavesGroup">
            <button type="button" class="seg-opt selected" data-waves="12">12 Vagues</button>
            <button type="button" class="seg-opt" data-waves="18">18 Vagues</button>
            <button type="button" class="seg-opt" data-waves="24">24 Vagues</button>
          </div>
        </div>
      </div>

      <div class="controls-strip">
        <span>🖱️ <strong>Souris :</strong> Triple viseur 3D</span>
        <span>🔫 <strong>Clic gauche :</strong> Tir Laser</span>
        <span>🔄 <strong>Espace / Clic droit :</strong> Tonneau (dévie les tirs !)</span>
        <span>💥 <strong>Touche N :</strong> Onde Nova</span>
      </div>

      <button type="button" id="startBtn" class="cta-gold">Décoller dans la galaxie</button>
    </div>
  </div>

  <!-- ========================================================================
       MODALE PAUSE
       ======================================================================== -->
  <div id="pauseModal" class="modal-overlay hidden">
    <div class="modal-panel" style="max-width: 410px;">
      <div class="modal-head">
        <div class="modal-kicker">Systèmes en attente</div>
        <h2 class="modal-title">Mission en Pause</h2>
      </div>
      <div class="modal-btns">
        <button type="button" id="resumeBtn" class="cta-gold">Reprendre le vol</button>
        <button type="button" id="restartPauseBtn" class="cta-secondary">Recommencer la mission</button>
        <button type="button" id="menuPauseBtn" class="cta-secondary">Configurer les tables</button>
      </div>
    </div>
  </div>

  <!-- ========================================================================
       MODALE BILAN DE FIN DE PARTIE
       ======================================================================== -->
  <div id="reportModal" class="modal-overlay hidden">
    <div class="modal-panel">
      <div class="modal-head">
        <div id="repKicker" class="modal-kicker">Escadron Aigle-X</div>
        <h2 id="repTitle" class="modal-title">Mission Accomplie !</h2>
      </div>

      <div id="repStars" class="stars-box">⭐⭐⭐</div>

      <div class="kpis-grid">
        <div class="kpi-box">
          <div id="repScore" class="kpi-num">0</div>
          <div class="kpi-txt">Score</div>
        </div>
        <div class="kpi-box">
          <div id="repBest" class="kpi-num">0</div>
          <div class="kpi-txt">Record</div>
        </div>
        <div class="kpi-box">
          <div id="repAcc" class="kpi-num">100 %</div>
          <div class="kpi-txt">Précision</div>
        </div>
        <div class="kpi-box">
          <div id="repCombo" class="kpi-num">×1</div>
          <div class="kpi-txt">Combo Max</div>
        </div>
      </div>

      <div id="mistakesList" class="mistakes-box"></div>

      <div class="modal-btns">
        <button type="button" id="reviewBtn" class="cta-review hidden">Réviser mes erreurs</button>
        <button type="button" id="replayBtn" class="cta-gold">Rejouer la mission</button>
        <button type="button" id="menuEndBtn" class="cta-secondary">Changer les tables</button>
      </div>
    </div>
  </div>

  `;

/**
 * ==========================================================================
 * STAR MULTI 3D — MOTEUR 3D POLYGONAL PLEIN OMBRÉ, 4 DÉCORS, 5 VAISSEAUX,
 * TIRS ENNEMIS 3D TÉLÉGRAPHIÉS, PORTES DE MULTIPLICATION & DOUBLE VISEUR 3D
 * ==========================================================================
 */

if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    const rad = Math.min(typeof r === 'number' ? r : 0, Math.abs(w) / 2, Math.abs(h) / 2);
    this.moveTo(x + rad, y);
    this.arcTo(x + w, y, x + w, y + h, rad);
    this.arcTo(x + w, y + h, x, y + h, rad);
    this.arcTo(x, y + h, x, y, rad);
    this.arcTo(x, y, x + w, y, rad);
    this.closePath();
    return this;
  };
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* --------------------------------------------------------------------------
   1. SYNTHÉTISEUR AUDIO WEB AUDIO API (LASERS, PLASMA ENNEMI, PORTES, NOVA)
   -------------------------------------------------------------------------- */
class SpaceAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(f1, f2, dur, type = 'sine', vol = 0.1, delay = 0) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f1, now);
    if (f2 && f2 !== f1) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, f2), now + dur);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(gain);
    gConnect(gain, this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  laser(triple = false) {
    this.tone(triple ? 1220 : 1100, 235, 0.11, 'sawtooth', 0.075, 0);
    this.tone(1380, 290, 0.1, 'square', 0.035, 0.015);
  }

  enemyFire() {
    this.tone(420, 145, 0.16, 'sawtooth', 0.075, 0);
    this.tone(620, 210, 0.12, 'triangle', 0.05, 0.02);
  }

  plasmaIntercept() {
    this.tone(760, 1340, 0.09, 'sine', 0.08, 0);
  }

  lockBlip() {
    this.tone(1300, 1580, 0.045, 'sine', 0.045, 0);
  }

  gateSuccess() {
    this.tone(523.25, 659.25, 0.1, 'triangle', 0.11, 0);
    this.tone(659.25, 783.99, 0.1, 'triangle', 0.11, 0.07);
    this.tone(783.99, 1046.5, 0.22, 'sine', 0.13, 0.14);
  }

  capsulePickup() {
    this.tone(660, 990, 0.09, 'sine', 0.1, 0);
    this.tone(990, 1320, 0.14, 'triangle', 0.11, 0.07);
  }

  barrelRoll() {
    this.tone(260, 660, 0.18, 'triangle', 0.11, 0);
    this.tone(660, 320, 0.18, 'triangle', 0.09, 0.14);
  }

  novaWave() {
    this.tone(175, 38, 0.65, 'sawtooth', 0.17, 0);
    this.tone(520, 1480, 0.42, 'sine', 0.13, 0.04);
  }

  explosion(big = false) {
    this.tone(big ? 145 : 195, 30, big ? 0.45 : 0.3, 'sawtooth', big ? 0.17 : 0.14, 0);
    this.tone(105, 26, big ? 0.38 : 0.26, 'triangle', 0.11, 0.02);
  }

  waveClear() {
    this.tone(523.25, 523.25, 0.08, 'triangle', 0.09, 0);
    this.tone(659.25, 659.25, 0.08, 'triangle', 0.09, 0.07);
    this.tone(783.99, 1046.5, 0.18, 'triangle', 0.11, 0.14);
  }

  errorBuzz() {
    this.tone(220, 86, 0.24, 'sawtooth', 0.14, 0);
    this.tone(160, 72, 0.22, 'square', 0.08, 0.03);
  }
}

function gConnect(node, dest) {
  try { node.connect(dest); } catch (e) {}
}

/* --------------------------------------------------------------------------
   2. CATALOGUE DES 4 DÉCORS 3D VARIÉS (ALTERNANCE AU FIL DES VAGUES)
   -------------------------------------------------------------------------- */
const BIOMES = [
  {
    id: 'magma',
    chip: '🌋 Magma',
    name: 'Canyon de Magma',
    skyTop: '#2b0912',
    skyMid: '#180614',
    skyBot: '#050208',
    nebula: 'rgba(244, 63, 94, 0.2)',
    planetA: '#fb923c',
    planetB: '#9a3412',
    planetC: '#1c0a06',
    ringCol: 'rgba(253, 186, 116, 0.52)',
    floorA: '#291114',
    floorB: '#1c0a0d',
    laneA: 'rgba(251, 146, 60, 0.22)',
    laneB: 'rgba(244, 63, 94, 0.12)',
    wallA: '#3b151a',
    wallB: '#260d11',
    railA: 'rgba(251, 146, 60, 0.65)',
    railB: 'rgba(244, 63, 94, 0.45)',
    propKind: 'volcano',
    propA: '#451a1f',
    propB: '#230b0e',
    archFill: 'rgba(69, 26, 31, 0.78)',
    archStroke: 'rgba(251, 146, 60, 0.65)'
  },
  {
    id: 'ice',
    chip: '❄️ Glace',
    name: 'Anneaux de Glace',
    skyTop: '#0c2c4d',
    skyMid: '#071930',
    skyBot: '#020712',
    nebula: 'rgba(56, 189, 248, 0.22)',
    planetA: '#bae6fd',
    planetB: '#0284c7',
    planetC: '#081b33',
    ringCol: 'rgba(224, 242, 254, 0.62)',
    floorA: '#0e2c44',
    floorB: '#091f33',
    laneA: 'rgba(56, 189, 248, 0.24)',
    laneB: 'rgba(186, 230, 253, 0.12)',
    wallA: '#173e5c',
    wallB: '#0f2b42',
    railA: 'rgba(125, 211, 252, 0.7)',
    railB: 'rgba(56, 189, 248, 0.45)',
    propKind: 'crystal',
    propA: '#38bdf8',
    propB: '#0369a1',
    archFill: 'rgba(14, 58, 92, 0.76)',
    archStroke: 'rgba(186, 230, 253, 0.65)'
  },
  {
    id: 'cyber',
    chip: '🌆 Cyber',
    name: 'Cité Cyber-Néon',
    skyTop: '#1e1042',
    skyMid: '#0f0826',
    skyBot: '#03020d',
    nebula: 'rgba(167, 139, 250, 0.24)',
    planetA: '#e879f9',
    planetB: '#6d28d9',
    planetC: '#15082e',
    ringCol: 'rgba(196, 181, 253, 0.56)',
    floorA: '#161133',
    floorB: '#0e0a24',
    laneA: 'rgba(167, 139, 250, 0.22)',
    laneB: 'rgba(56, 189, 248, 0.14)',
    wallA: '#1f1847',
    wallB: '#140f30',
    railA: 'rgba(232, 121, 249, 0.68)',
    railB: 'rgba(56, 189, 248, 0.5)',
    propKind: 'tower',
    propA: '#31256e',
    propB: '#1b1442',
    archFill: 'rgba(49, 37, 110, 0.8)',
    archStroke: 'rgba(232, 121, 249, 0.7)'
  },
  {
    id: 'emerald',
    chip: '☄️ Astéroïdes',
    name: "Champ d'Astéroïdes Émeraude",
    skyTop: '#062b26',
    skyMid: '#041918',
    skyBot: '#010808',
    nebula: 'rgba(52, 211, 153, 0.2)',
    planetA: '#6ee7b7',
    planetB: '#059669',
    planetC: '#041f18',
    ringCol: 'rgba(167, 243, 208, 0.55)',
    floorA: '#0a2923',
    floorB: '#061c18',
    laneA: 'rgba(52, 211, 153, 0.22)',
    laneB: 'rgba(16, 185, 129, 0.11)',
    wallA: '#103830',
    wallB: '#09241e',
    railA: 'rgba(52, 211, 153, 0.65)',
    railB: 'rgba(16, 185, 129, 0.42)',
    propKind: 'asteroid',
    propA: '#1e4d42',
    propB: '#0d2b24',
    archFill: 'rgba(16, 56, 48, 0.76)',
    archStroke: 'rgba(52, 211, 153, 0.62)'
  }
];

/* --------------------------------------------------------------------------
   3. ALGÈBRE 3D & 5 MODÈLES POLYGONAUX MULTI-FACETTES OMBRÉS
   -------------------------------------------------------------------------- */
// LA FOCALE SUIT LA LARGEUR DE L'ÉCRAN — seul écart au dessin d'origine.
// Réglée pour un écran large, elle faisait, sur un téléphone de 390 px, un
// chasseur plus large que la toile : il CACHAIT les calculs des vaisseaux qu'il
// fallait lire (« 4 × 5 » sous l'aile, REGARDÉ). Voir `setupResizeObserver`.
let FOV = 450;
const Z_FAR = 2650;
const Z_SHIP = 220;

function rotate3D(pt, pitch, yaw, roll) {
  let { x, y, z } = pt;
  if (roll !== 0) {
    const cr = Math.cos(roll);
    const sr = Math.sin(roll);
    const nx = x * cr - y * sr;
    const ny = x * sr + y * cr;
    x = nx;
    y = ny;
  }
  if (pitch !== 0) {
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    const ny = y * cp - z * sp;
    const nz = y * sp + z * cp;
    y = ny;
    z = nz;
  }
  if (yaw !== 0) {
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const nx = x * cy + z * sy;
    const nz = -x * sy + z * cy;
    x = nx;
    z = nz;
  }
  return { x, y, z };
}

function projectRaw3D(wx, wy, wz, cx, cy) {
  const safeZ = Math.max(25, wz);
  const scale = FOV / safeZ;
  return {
    x: cx + wx * scale,
    y: cy + wy * scale,
    scale
  };
}

function faceNormal3D(v0, v1, v2) {
  const ux = v1.x - v0.x;
  const uy = v1.y - v0.y;
  const uz = v1.z - v0.z;
  const vx = v2.x - v0.x;
  const vy = v2.y - v0.y;
  const vz = v2.z - v0.z;
  const nx = uy * vz - uz * vy;
  const ny = uz * vx - ux * vz;
  const nz = ux * vy - uy * vx;
  const len = Math.hypot(nx, ny, nz) || 1;
  return { x: nx / len, y: ny / len, z: nz / len };
}

function shadeHex(hex, intensity) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.max(0, Math.round(((num >> 16) & 255) * intensity)));
  const g = Math.min(255, Math.max(0, Math.round(((num >> 8) & 255) * intensity)));
  const b = Math.min(255, Math.max(0, Math.round((num & 255) * intensity)));
  return `rgb(${r}, ${g}, ${b})`;
}

function drawPolygonalMesh(ctx, mesh, worldPos, rot, scaleModel, cx, cy, lightDir, strokeCol) {
  const transformed = mesh.vertices.map(v => {
    const r = rotate3D(
      { x: v.x * scaleModel, y: v.y * scaleModel, z: v.z * scaleModel },
      rot.pitch,
      rot.yaw,
      rot.roll
    );
    return {
      x: r.x + worldPos.x,
      y: r.y + worldPos.y,
      z: r.z + worldPos.z
    };
  });

  const projected = transformed.map(v => projectRaw3D(v.x, v.y, v.z, cx, cy));

  const sortedFaces = mesh.faces
    .map(face => {
      const avgZ = face.idx.reduce((acc, i) => acc + transformed[i].z, 0) / face.idx.length;
      return { face, avgZ };
    })
    .sort((a, b) => b.avgZ - a.avgZ);

  for (const { face } of sortedFaces) {
    const v0 = transformed[face.idx[0]];
    const v1 = transformed[face.idx[1]];
    const v2 = transformed[face.idx[2]];
    const n = faceNormal3D(v0, v1, v2);
    const dot = n.x * lightDir.x + n.y * lightDir.y + n.z * lightDir.z;
    const spec = dot > 0.72 ? Math.pow((dot - 0.72) / 0.28, 2) * 0.42 : 0;
    const light = face.emissive ? 1.25 : 0.48 + Math.max(0, dot) * 0.68 + spec;

    ctx.fillStyle = shadeHex(face.color, light);
    ctx.strokeStyle = strokeCol || 'rgba(15, 23, 42, 0.5)';
    ctx.lineWidth = 1;

    ctx.beginPath();
    face.idx.forEach((vIdx, k) => {
      const p = projected[vIdx];
      if (k === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

// Chasseur joueur « AIGLE-X » multi-facettes
const AIGLE_X_MESH = {
  vertices: [
    { x: 0, y: 2, z: 64 },
    { x: -12, y: -3, z: 18 },
    { x: 12, y: -3, z: 18 },
    { x: 0, y: 11, z: 10 },
    { x: -18, y: -2, z: -26 },
    { x: 18, y: -2, z: -26 },
    { x: 0, y: 10, z: -26 },
    { x: 0, y: -13, z: 6 },
    { x: 0, y: -12, z: -15 },
    { x: -72, y: -8, z: -18 },
    { x: -70, y: 13, z: -18 },
    { x: -24, y: -1, z: -22 },
    { x: 72, y: -8, z: -18 },
    { x: 70, y: 13, z: -18 },
    { x: 24, y: -1, z: -22 },
    { x: -20, y: -31, z: -24 },
    { x: 20, y: -31, z: -24 },
    { x: -72, y: -8, z: 10 },
    { x: 72, y: -8, z: 10 },
    { x: 0, y: -7, z: -28 }
  ],
  faces: [
    { idx: [0, 2, 7], color: '#f8fafc' },
    { idx: [0, 7, 1], color: '#e2e8f0' },
    { idx: [1, 7, 8, 4], color: '#cbd5e1' },
    { idx: [2, 5, 8, 7], color: '#f1f5f9' },
    { idx: [4, 8, 19], color: '#94a3b8' },
    { idx: [5, 19, 8], color: '#cbd5e1' },
    { idx: [0, 1, 3], color: '#94a3b8' },
    { idx: [0, 3, 2], color: '#cbd5e1' },
    { idx: [1, 4, 6, 3], color: '#64748b' },
    { idx: [2, 3, 6, 5], color: '#94a3b8' },
    { idx: [4, 5, 6], color: '#475569' },
    { idx: [7, 2, 8], color: '#f59e0b', emissive: true },
    { idx: [7, 8, 1], color: '#fbbf24', emissive: true },
    { idx: [1, 11, 9], color: '#f8fafc' },
    { idx: [1, 9, 11], color: '#94a3b8' },
    { idx: [1, 11, 10], color: '#cbd5e1' },
    { idx: [1, 10, 11], color: '#64748b' },
    { idx: [2, 12, 14], color: '#f8fafc' },
    { idx: [2, 14, 12], color: '#94a3b8' },
    { idx: [2, 13, 14], color: '#cbd5e1' },
    { idx: [2, 14, 13], color: '#64748b' },
    { idx: [9, 17, 11], color: '#f43f5e', emissive: true },
    { idx: [12, 14, 18], color: '#f43f5e', emissive: true },
    { idx: [1, 4, 15], color: '#0284c7' },
    { idx: [1, 15, 4], color: '#0369a1' },
    { idx: [2, 16, 5], color: '#0ea5e9' },
    { idx: [2, 5, 16], color: '#0284c7' }
  ]
};

// Ennemi 1 : « INTERCEPTEUR VIPER »
const VIPER_MESH = {
  vertices: [
    { x: 0, y: 0, z: -46 },
    { x: -16, y: -9, z: 2 },
    { x: 16, y: -9, z: 2 },
    { x: 16, y: 9, z: 2 },
    { x: -16, y: 9, z: 2 },
    { x: 0, y: 0, z: 26 },
    { x: -56, y: -14, z: 12 },
    { x: -52, y: 14, z: 12 },
    { x: 56, y: -14, z: 12 },
    { x: 52, y: 14, z: 12 },
    { x: 0, y: -14, z: 10 }
  ],
  faces: [
    { idx: [0, 2, 1], color: '#475569' },
    { idx: [0, 3, 2], color: '#334155' },
    { idx: [0, 4, 3], color: '#1e293b' },
    { idx: [0, 1, 4], color: '#334155' },
    { idx: [1, 2, 10], color: '#64748b' },
    { idx: [5, 1, 10], color: '#475569' },
    { idx: [5, 10, 2], color: '#64748b' },
    { idx: [5, 2, 3], color: '#475569' },
    { idx: [5, 3, 4], color: '#334155' },
    { idx: [5, 4, 1], color: '#475569' },
    { idx: [1, 6, 7, 4], color: '#e11d48' },
    { idx: [1, 4, 7, 6], color: '#9f1239' },
    { idx: [2, 3, 9, 8], color: '#e11d48' },
    { idx: [2, 8, 9, 3], color: '#9f1239' }
  ]
};

// Ennemi 2 : « CHASSEUR LOURD STRIKER »
const STRIKER_MESH = {
  vertices: [
    { x: -22, y: 0, z: -44 },
    { x: 22, y: 0, z: -44 },
    { x: -28, y: -11, z: 6 },
    { x: 28, y: -11, z: 6 },
    { x: 28, y: 11, z: 6 },
    { x: -28, y: 11, z: 6 },
    { x: 0, y: -6, z: -14 },
    { x: 0, y: -8, z: 24 },
    { x: -64, y: 4, z: 16 },
    { x: 64, y: 4, z: 16 }
  ],
  faces: [
    { idx: [0, 6, 2], color: '#64748b' },
    { idx: [0, 5, 6], color: '#475569' },
    { idx: [1, 3, 6], color: '#64748b' },
    { idx: [1, 6, 4], color: '#475569' },
    { idx: [2, 7, 3, 6], color: '#94a3b8' },
    { idx: [5, 4, 7, 2], color: '#334155' },
    { idx: [2, 8, 5], color: '#d97706' },
    { idx: [2, 5, 8], color: '#b45309' },
    { idx: [3, 4, 9], color: '#d97706' },
    { idx: [3, 9, 4], color: '#b45309' }
  ]
};

// Ennemi 3 : « DRONE-FRELON » (rapide et agile, ailes violettes)
const HORNET_MESH = {
  vertices: [
    { x: 0, y: 2, z: -52 },
    { x: -12, y: -8, z: 0 },
    { x: 12, y: -8, z: 0 },
    { x: 0, y: 10, z: 4 },
    { x: 0, y: -4, z: 28 },
    { x: -58, y: -24, z: 14 },
    { x: -46, y: 16, z: 14 },
    { x: 58, y: -24, z: 14 },
    { x: 46, y: 16, z: 14 }
  ],
  faces: [
    { idx: [0, 2, 1], color: '#a78bfa' },
    { idx: [0, 1, 3], color: '#7c3aed' },
    { idx: [0, 3, 2], color: '#6d28d9' },
    { idx: [4, 1, 2], color: '#4c1d95' },
    { idx: [4, 3, 1], color: '#5b21b6' },
    { idx: [4, 2, 3], color: '#6d28d9' },
    { idx: [1, 5, 6], color: '#c084fc' },
    { idx: [1, 6, 5], color: '#7e22ce' },
    { idx: [2, 8, 7], color: '#c084fc' },
    { idx: [2, 7, 8], color: '#7e22ce' }
  ]
};

// Ennemi 4 : « FRÉGATE TOURELLE » (tire des sphères plasma 3D)
const FRIGATE_MESH = {
  vertices: [
    { x: 0, y: -14, z: -48 },
    { x: -34, y: -10, z: -6 },
    { x: 34, y: -10, z: -6 },
    { x: 34, y: 14, z: -6 },
    { x: -34, y: 14, z: -6 },
    { x: -46, y: -14, z: 32 },
    { x: 46, y: -14, z: 32 },
    { x: 46, y: 16, z: 32 },
    { x: -46, y: 16, z: 32 },
    { x: 0, y: -26, z: 8 }
  ],
  faces: [
    { idx: [0, 2, 1], color: '#0ea5e9' },
    { idx: [0, 3, 2], color: '#0284c7' },
    { idx: [0, 4, 3], color: '#0369a1' },
    { idx: [0, 1, 4], color: '#0284c7' },
    { idx: [1, 2, 6, 5], color: '#38bdf8' },
    { idx: [2, 3, 7, 6], color: '#0284c7' },
    { idx: [1, 5, 8, 4], color: '#0369a1' },
    { idx: [4, 8, 7, 3], color: '#0f172a' },
    { idx: [1, 9, 2], color: '#f43f5e', emissive: true },
    { idx: [5, 9, 6], color: '#fb7185', emissive: true }
  ]
};

// Ennemi 5 : « BOSS CUIRASSÉ DREADNOUGHT »
const DREADNOUGHT_MESH = {
  vertices: [
    { x: 0, y: 6, z: -95 },
    { x: -55, y: -12, z: -20 },
    { x: 55, y: -12, z: -20 },
    { x: 55, y: 16, z: -20 },
    { x: -55, y: 16, z: -20 },
    { x: -85, y: -16, z: 55 },
    { x: 85, y: -16, z: 55 },
    { x: 85, y: 20, z: 55 },
    { x: -85, y: 20, z: 55 },
    { x: -24, y: -38, z: 25 },
    { x: 24, y: -38, z: 25 },
    { x: 0, y: -22, z: -5 }
  ],
  faces: [
    { idx: [0, 2, 1], color: '#64748b' },
    { idx: [0, 3, 2], color: '#475569' },
    { idx: [0, 4, 3], color: '#334155' },
    { idx: [0, 1, 4], color: '#475569' },
    { idx: [1, 2, 6, 5], color: '#94a3b8' },
    { idx: [2, 3, 7, 6], color: '#475569' },
    { idx: [1, 5, 8, 4], color: '#475569' },
    { idx: [4, 8, 7, 3], color: '#1e293b' },
    { idx: [5, 6, 7, 8], color: '#334155' },
    { idx: [11, 10, 9], color: '#f43f5e', emissive: true },
    { idx: [1, 11, 9, 5], color: '#be123c' },
    { idx: [2, 6, 10, 11], color: '#e11d48' }
  ]
};

/* --------------------------------------------------------------------------
   4. GÉNÉRATEUR DE VAGUES, ESCADRONS ARMÉS & PORTES DE MULTIPLICATION 3D
   -------------------------------------------------------------------------- */
// EXPORTÉE POUR UNE ÉPREUVE : tests/starMulti.test.mjs tire trois cents vagues
// et vérifie que les vaisseaux « égaux » valent la cible, et les autres non.
export class MultiplicationMissionFactory {
  static generateSmartDistractors(product, a, b, activeTables, count) {
    const candidates = [];
    const nearPairs = [
      { f1: a, f2: Math.max(2, b - 1) },
      { f1: a, f2: b + 1 },
      { f1: Math.max(2, a - 1), f2: b },
      { f1: a + 1, f2: b }
    ];
    for (const p of nearPairs) {
      const val = p.f1 * p.f2;
      if (val !== product) {
        candidates.push({ val, fact: { a: p.f1, b: p.f2 } });
      }
    }
    for (let k = 0; k < 25; k++) {
      const da = pick(activeTables);
      const db = randInt(2, 10);
      const val = da * db;
      if (val !== product) {
        candidates.push({ val, fact: { a: da, b: db } });
      }
    }

    const chosen = [];
    const usedVals = new Set([product]);
    for (const item of shuffle(candidates)) {
      if (chosen.length >= count) break;
      if (!usedVals.has(item.val)) {
        usedVals.add(item.val);
        chosen.push(item);
      }
    }
    let fallback = 4;
    while (chosen.length < count) {
      if (!usedVals.has(fallback)) {
        usedVals.add(fallback);
        chosen.push({ val: fallback, fact: { a, b } });
      }
      fallback += 3;
    }
    return chosen;
  }

  static createSquadronWave(activeTables, forcedFact = null, isBoss = false, isHostile = false) {
    const a = forcedFact ? forcedFact.a : pick(activeTables);
    const b = forcedFact ? forcedFact.b : randInt(2, 10);
    const product = a * b;

    const validPairs = [];
    for (let f1 = 2; f1 <= 12; f1++) {
      if (product % f1 === 0) {
        const f2 = product / f1;
        if (f2 >= 2 && f2 <= 12) {
          validPairs.push({ f1, f2, text: `${f1} × ${f2}` });
        }
      }
    }

    const shuffledValid = shuffle(validPairs);
    const equalCount = Math.min(2, shuffledValid.length);
    const equals = shuffledValid.slice(0, equalCount).map((p, idx) => ({
      label: p.text,
      value: product,
      isEqual: true,
      fact: { a: p.f1, b: p.f2 },
      shipClass: isHostile ? 'frigate' : (idx % 2 === 0 ? 'viper' : 'hornet'),
      canShoot: isHostile || isBoss
    }));

    const totalShips = isBoss ? 4 : randInt(3, 4);
    const distractorCount = Math.max(1, totalShips - equals.length);
    const rawDistractors = this.generateSmartDistractors(product, a, b, activeTables, distractorCount);

    const distractors = rawDistractors.map((d, idx) => ({
      label: `${d.fact.a} × ${d.fact.b}`,
      value: d.val,
      isEqual: false,
      fact: d.fact,
      shipClass: isHostile && idx === 0 ? 'frigate' : (idx % 2 === 0 ? 'striker' : 'hornet'),
      canShoot: (isHostile && idx === 0) || isBoss
    }));

    return {
      kind: 'squadron',
      targetLabel: `${product}`,
      targetValue: product,
      primaryFact: { a, b },
      equalTotal: equals.length,
      units: shuffle([...equals, ...distractors]),
      isBoss,
      isHostile
    };
  }

  static createGateWave(activeTables, forcedFact = null) {
    const a = forcedFact ? forcedFact.a : pick(activeTables);
    const b = forcedFact ? forcedFact.b : randInt(2, 10);
    const product = a * b;

    const wrongTwo = this.generateSmartDistractors(product, a, b, activeTables, 2);
    const portals = shuffle([
      { label: `${product}`, value: product, isCorrect: true, fact: { a, b } },
      { label: `${wrongTwo[0].val}`, value: wrongTwo[0].val, isCorrect: false, fact: wrongTwo[0].fact },
      { label: `${wrongTwo[1].val}`, value: wrongTwo[1].val, isCorrect: false, fact: wrongTwo[1].fact }
    ]);

    return {
      kind: 'gate',
      targetLabel: `${a} × ${b}`,
      targetValue: product,
      primaryFact: { a, b },
      portals
    };
  }
}

/* --------------------------------------------------------------------------
   5. MOTEUR PRINCIPAL DE « STAR MULTI 3D »
   -------------------------------------------------------------------------- */
export class StarMulti3DApp {
  constructor(racine, options = {}) {
    this.racine = racine;
    this.options = options;
    this.detacheurs = [];
    this.sound = new SpaceAudio();

    // Configuration utilisateur
    this.selectedTables = [2, 3, 4, 5, 6, 7, 8, 9, 10];
    this.missionMode = 'mixed'; // 'mixed' | 'hostile' | 'gates'
    this.speedMode = 'pilote';  // 'cadet' | 'pilote' | 'as'
    this.totalWaves = 12;
    this.autoFire = false;

    // État de partie
    this.state = 'MENU';
    this.waveIndex = 1;
    this.score = 0;
    this.combo = 1;
    this.maxCombo = 1;
    this.shields = 5;
    this.novaCharge = 0;
    this.novaFlash = 0;

    this.bonuses = {
      triple: 0,
      magnet: 0,
      slow: 0
    };

    this.shotsFired = 0;
    this.shotsHitEqual = 0;
    this.mistakesLog = [];
    this.reviewQueue = [];
    this.isReviewSession = false;

    // Décor actif (alterne toutes les 3 vagues)
    this.biomeIndex = 0;

    // Virages 3D dynamiques du canyon
    this.trackTime = 0;
    this.curveStrengthX = 0;
    this.curveStrengthY = 0;
    this.targetCurveX = 0;
    this.targetCurveY = 0;
    this.curveSegmentTimer = 4.2;
    this.cameraBankAngle = 0;

    // Pilotage en perspective 3D (coordonnées normalisées -1..+1 -> espace 3D)
    this.targetNormX = 0;
    this.targetNormY = 0.08;

    // Chasseur Aigle-X dans l'espace 3D
    this.ship = {
      x: 0,
      y: 45,
      z: Z_SHIP,
      vx: 0,
      vy: 0,
      pitch: 0,
      yaw: 0,
      roll: 0,
      barrelTimer: 0,
      barrelCooldown: 0,
      turboTimer: 0
    };

    this.keys = {};
    this.autoFireTimer = 0;
    this.lockedEnemyId = null;

    // Vague active (Escadron, Porte de Multiplication 3D, Capsule Bonus & Tirs Plasma Ennemis)
    this.currentWave = null;
    this.enemies = [];
    this.enemyShots = [];
    this.bonusCapsules = [];
    this.activeGate = null;
    this.waveTransitionTimer = 0;

    // Projectiles lasers 3D du joueur & effets
    this.lasers = [];
    this.particles = [];
    this.shockwaves = [];
    this.floatingPopups = [];
    this.screenShake = 0;

    // Environnement 3D plein ombré jusqu'à l'horizon Z_FAR
    this.gridOffset = 0;
    this.stars = Array.from({ length: 140 }, () => ({
      x: (Math.random() - 0.5) * 4200,
      y: (Math.random() - 0.5) * 2400,
      z: 140 + Math.random() * 2500,
      tint: pick(['#f8fafc', '#bae6fd', '#fde68a', '#c4b5fd'])
    }));
    this.cruiserSilhouettes = [
      { x: -780, y: -320, z: 2250, scale: 1.5 },
      { x: 840, y: -260, z: 2450, scale: 1.2 }
    ];
    this.orbitalStationAngle = 0;
    this.comets = Array.from({ length: 3 }, (_, idx) => ({
      x: -1400 + idx * 1200,
      y: -520 - idx * 140,
      z: 1800 + idx * 320,
      vx: 260 + idx * 55,
      vy: 75 + idx * 20
    }));
    this.orbitalArches = [520, 1140, 1760, 2380];
    this.canyonPillars = Array.from({ length: 24 }, (_, i) => ({
      side: i % 2 === 0 ? -1 : 1,
      distOffset: (i % 3) * 65,
      z: 160 + i * 110,
      h: 140 + (i % 5) * 44,
      w: 112 + (i % 3) * 32,
      kind: i % 4 === 0 ? 'monolith' : 'biome'
    }));

    this.lightDir = { x: -0.35, y: -0.78, z: -0.52 };
    const lLen = Math.hypot(this.lightDir.x, this.lightDir.y, this.lightDir.z);
    this.lightDir.x /= lLen;
    this.lightDir.y /= lLen;
    this.lightDir.z /= lLen;

    this.arena = this.racine.getElementById('arena');
    this.canvas = this.racine.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.width = 960;
    this.height = 600;
    this.lastTimestamp = 0;

    this.initStartUI();
    this.bindEvents();
    this.setupResizeObserver();
    this.updateHUD();
  }

  // ── LES ACCROCHES DU LOGICIEL ───────────────────────────────────────
  //
  // La page d'origine était seule dans son onglet : elle écoutait la fenêtre
  // pour toujours et ne s'arrêtait jamais. Ici le jeu vit dans la couche de
  // jeu, et il doit tout rendre en partant — sinon la barre d'espace ferait
  // encore des tonneaux dans l'exercice suivant.

  /** Un écouteur qu'on saura retirer. */
  ecouter(cible, type, fn, opts) {
    cible.addEventListener(type, fn, opts);
    this.detacheurs.push(() => cible.removeEventListener(type, fn, opts));
  }

  /** Arrêter pour de bon : la boucle, les écouteurs, le son. */
  arreter() {
    this.arrete = true;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.detacheurs.forEach((f) => { try { f(); } catch (e) { /* déjà parti */ } });
    this.detacheurs = [];
    this.state = 'ARRETE';
    if (this.sound.ctx && this.sound.ctx.close) this.sound.ctx.close().catch(() => {});
  }

  /** CE QUI REMONTE AU LOGICIEL : un calcul, juste ou non. Voir `surReponse` dans starMulti.js. */
  dire(r) {
    if (this.options.surReponse) this.options.surReponse(r);
  }

  /**
   * LE PILOTE DE LA DÉMONSTRATION : il vise le vaisseau égal le plus proche,
   * tire quand il est aligné, et prend la bonne porte. C'est la règle du jeu,
   * jouée sous les yeux de qui la découvre.
   */
  piloterSeul(dt) {
    // IL ESQUIVE : un tir plasma qui arrive sur lui déclenche le tonneau.
    // Sans cela, la démonstration finissait « Boucliers épuisés » au bout de
    // vingt secondes — MESURÉ —, ce qui n'apprend rien à qui la regarde.
    const menace = this.enemyShots.some((es) => es.z < Z_SHIP + 420
      && Math.hypot(es.x - this.ship.x, es.y - this.ship.y) < 90);
    if (menace) this.triggerBarrelRoll();
    if (this.activeGate && !this.activeGate.resolved) {
      const p = this.activeGate.portals.find((x) => x.isCorrect);
      if (p) { this.targetNormX = p.laneX / 275; this.targetNormY = 0.07; }
      return;
    }
    const egaux = this.enemies
      .filter((e) => e.alive && !e.warpingOut && e.isEqual && e.z > Z_SHIP + 200)
      .sort((a, b) => a.z - b.z);
    const cible = egaux[0];
    if (!cible) return;
    this.targetNormX = Math.max(-1, Math.min(1, cible.x / 275));
    this.targetNormY = Math.max(-1, Math.min(1, cible.y / 145));
    this.tirDuPilote = (this.tirDuPilote || 0) - dt;
    // IL NE TIRE QUE SUR LE VAISSEAU QU'IL VISE, VERROUILLÉ : sans cela, le
    // verrou du jeu (le vaisseau aligné le plus proche) pouvait être un faux, et
    // la démonstration tirait trois fois sur « 8 × 2 » pour une cible de 24 —
    // MESURÉ, et c'est exactement l'erreur qu'elle doit apprendre à éviter.
    // NI À TRAVERS UN FAUX : un laser touche le premier vaisseau sur sa route,
    // et un « 2 × 2 » posé devant le « 4 × 7 » visé le prenait — MESURÉ.
    const masque = this.enemies.some((e) => e.alive && !e.warpingOut && !e.isEqual
      && e.z < cible.z && Math.hypot(e.x - cible.x, e.y - cible.y) < 95);
    if (this.tirDuPilote <= 0 && !masque && this.lockedEnemyId === cible.id
        && Math.hypot(cible.x - this.ship.x, cible.y - this.ship.y) < 40) {
      this.tirDuPilote = 0.45;
      this.firePerspectiveLasers();
    }
  }

  getCurrentBiome() {
    return BIOMES[this.biomeIndex % BIOMES.length];
  }

  /* Spline 3D de virage : décale les coordonnées X/Y en fonction de la profondeur Z */
  getTrackOffsetAtZ(z) {
    const dz = Math.max(0, z - Z_SHIP);
    const factor = (dz * dz) * 0.00018;
    return {
      dx: this.curveStrengthX * factor,
      dy: this.curveStrengthY * factor * 0.62
    };
  }

  projectTrack3D(localX, localY, z, cx, cy) {
    const bend = this.getTrackOffsetAtZ(z);
    return projectRaw3D(localX + bend.dx, localY + bend.dy, z, cx, cy);
  }

  getBestScore() {
    try {
      return parseInt(window.localStorage.getItem('star_multi_3d_best_v3') || '0', 10) || 0;
    } catch (e) {
      return 0;
    }
  }

  saveBestScore(val) {
    if (val > this.getBestScore()) {
      try {
        window.localStorage.setItem('star_multi_3d_best_v3', String(val));
      } catch (e) {}
    }
  }

  getApproachSpeed() {
    const base = this.speedMode === 'cadet' ? 215 : this.speedMode === 'as' ? 375 : 290;
    return this.bonuses.slow > 0 ? base * 0.54 : base;
  }

  initStartUI() {
    const row = this.racine.getElementById('tablesRow');
    row.innerHTML = '';
    for (let n = 2; n <= 10; n++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tbl-btn ${this.selectedTables.includes(n) ? 'selected' : ''}`;
      btn.textContent = `×${n}`;
      btn.dataset.num = String(n);
      btn.addEventListener('click', () => {
        this.sound.unlock();
        this.sound.lockBlip();
        if (this.selectedTables.includes(n)) {
          if (this.selectedTables.length > 1) {
            this.selectedTables = this.selectedTables.filter(x => x !== n);
          }
        } else {
          this.selectedTables.push(n);
          this.selectedTables.sort((a, b) => a - b);
        }
        this.refreshTableButtons();
      });
      row.appendChild(btn);
    }
  }

  refreshTableButtons() {
    this.racine.querySelectorAll('#tablesRow .tbl-btn').forEach(btn => {
      const n = parseInt(btn.dataset.num, 10);
      btn.classList.toggle('selected', this.selectedTables.includes(n));
    });
  }

  bindEvents() {
    this.racine.querySelectorAll('.preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.sound.unlock();
        this.sound.lockBlip();
        const p = btn.dataset.preset;
        if (p === 'all') this.selectedTables = [2, 3, 4, 5, 6, 7, 8, 9, 10];
        else if (p === 'easy') this.selectedTables = [2, 3, 4, 5];
        else if (p === 'hard') this.selectedTables = [6, 7, 8, 9];
        this.refreshTableButtons();
      });
    });

    const bindSeg = (id, attr, setter) => {
      this.racine.querySelectorAll(`#${id} .seg-opt`).forEach(btn => {
        btn.addEventListener('click', () => {
          this.sound.unlock();
          this.sound.lockBlip();
          setter(btn.dataset[attr]);
          this.racine.querySelectorAll(`#${id} .seg-opt`).forEach(b => b.classList.toggle('selected', b === btn));
        });
      });
    };

    bindSeg('missionModeGroup', 'mode', v => { this.missionMode = v; });
    bindSeg('speedGroup', 'speed', v => { this.speedMode = v; });
    bindSeg('wavesGroup', 'waves', v => { this.totalWaves = parseInt(v, 10); });

    this.racine.getElementById('startBtn').addEventListener('click', () => {
      this.sound.unlock();
      this.startMission(false);
    });

    this.racine.getElementById('pauseBtn').addEventListener('click', () => {
      if (this.state === 'PLAYING') {
        this.state = 'PAUSED';
        this.racine.getElementById('pauseModal').classList.remove('hidden');
      }
    });

    this.racine.getElementById('autoFireBtn').addEventListener('click', () => {
      this.autoFire = !this.autoFire;
      const btn = this.racine.getElementById('autoFireBtn');
      btn.textContent = `⚡ Auto-Tir : ${this.autoFire ? 'ON' : 'OFF'}`;
      btn.classList.toggle('active-toggle', this.autoFire);
    });

    this.racine.getElementById('novaBtn').addEventListener('click', () => this.triggerNovaWave());
    this.racine.getElementById('rollBtn').addEventListener('click', () => this.triggerBarrelRoll());

    this.racine.getElementById('muteBtn').addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      this.racine.getElementById('muteBtn').textContent = muted ? '🔇' : '🔊';
    });

    this.racine.getElementById('resumeBtn').addEventListener('click', () => {
      this.racine.getElementById('pauseModal').classList.add('hidden');
      this.state = 'PLAYING';
    });

    this.racine.getElementById('restartPauseBtn').addEventListener('click', () => {
      this.racine.getElementById('pauseModal').classList.add('hidden');
      this.startMission(false);
    });

    this.racine.getElementById('menuPauseBtn').addEventListener('click', () => {
      this.racine.getElementById('pauseModal').classList.add('hidden');
      this.state = 'MENU';
      this.racine.getElementById('startModal').classList.remove('hidden');
    });

    this.racine.getElementById('reviewBtn').addEventListener('click', () => {
      this.racine.getElementById('reportModal').classList.add('hidden');
      this.startMission(true);
    });

    this.racine.getElementById('replayBtn').addEventListener('click', () => {
      this.racine.getElementById('reportModal').classList.add('hidden');
      this.startMission(false);
    });

    this.racine.getElementById('menuEndBtn').addEventListener('click', () => {
      this.racine.getElementById('reportModal').classList.add('hidden');
      this.state = 'MENU';
      this.racine.getElementById('startModal').classList.remove('hidden');
    });

    // Pilotage en perspective 3D à la souris & tactile
    const updatePilotTarget = (clientX, clientY) => {
      const rect = this.canvas.getBoundingClientRect();
      const nx = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      this.targetNormX = Math.max(-1, Math.min(1, nx * 1.12));
      this.targetNormY = Math.max(-1, Math.min(1, ny * 1.12));
    };

    this.canvas.addEventListener('mousemove', (e) => {
      updatePilotTarget(e.clientX, e.clientY);
    });

    this.canvas.addEventListener('mousedown', (e) => {
      if (this.state !== 'PLAYING') return;
      updatePilotTarget(e.clientX, e.clientY);
      if (e.button === 0) {
        this.firePerspectiveLasers();
      } else if (e.button === 2) {
        this.triggerBarrelRoll();
      }
    });

    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    this.canvas.addEventListener('touchstart', (e) => {
      if (this.state !== 'PLAYING') return;
      if (e.touches && e.touches[0]) {
        updatePilotTarget(e.touches[0].clientX, e.touches[0].clientY);
        this.firePerspectiveLasers();
      }
    }, { passive: true });

    this.canvas.addEventListener('touchmove', (e) => {
      if (this.state !== 'PLAYING') return;
      if (e.touches && e.touches[0]) {
        updatePilotTarget(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    // Clavier : Flèches / ZQSD, Espace (Tonneau), N (Nova), Entrée (Tir)
    this.ecouter(window, 'keydown', (e) => {
      this.keys[e.key.toLowerCase()] = true;
      if (this.state !== 'PLAYING') return;
      if (e.key === ' ') {
        e.preventDefault();
        this.triggerBarrelRoll();
      } else if (e.key.toLowerCase() === 'n') {
        this.triggerNovaWave();
      } else if (e.key === 'Enter') {
        this.firePerspectiveLasers();
      }
    });

    this.ecouter(window, 'keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });
  }

  setupResizeObserver() {
    const resize = () => {
      const rect = this.arena.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(300, Math.floor(rect.width));
      FOV = 450 * Math.max(0.72, Math.min(1, this.width / 820));
      this.height = Math.max(240, Math.floor(rect.height));
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    this.ecouter(window, 'resize', resize);
    if (window.ResizeObserver) {
      const oeil = new ResizeObserver(resize);
      oeil.observe(this.arena);
      this.detacheurs.push(() => oeil.disconnect());
    }
  }

  startMission(isReview) {
    this.isReviewSession = isReview;
    if (isReview && this.mistakesLog.length > 0) {
      const map = new Map();
      for (const m of this.mistakesLog) {
        map.set(`${m.a}x${m.b}`, { a: m.a, b: m.b });
      }
      this.reviewQueue = shuffle(Array.from(map.values()));
    } else {
      this.isReviewSession = false;
      this.reviewQueue = [];
    }

    this.waveIndex = 1;
    this.biomeIndex = 0;
    this.score = 0;
    this.combo = 1;
    this.maxCombo = 1;
    this.shields = 5;
    this.novaCharge = 0;
    this.novaFlash = 0;
    this.bonuses = { triple: 0, magnet: 0, slow: 0 };

    this.curveStrengthX = 0;
    this.curveStrengthY = 0;
    this.targetCurveX = 0;
    this.targetCurveY = 0;
    this.curveSegmentTimer = 4.0;
    this.cameraBankAngle = 0;

    this.shotsFired = 0;
    this.shotsHitEqual = 0;
    this.mistakesLog = [];

    this.targetNormX = 0;
    this.targetNormY = 0.08;

    this.ship.x = 0;
    this.ship.y = 45;
    this.ship.vx = 0;
    this.ship.vy = 0;
    this.ship.barrelTimer = 0;
    this.ship.barrelCooldown = 0;
    this.ship.turboTimer = 0;

    this.lasers = [];
    this.enemyShots = [];
    this.bonusCapsules = [];
    this.particles = [];
    this.shockwaves = [];
    this.floatingPopups = [];
    this.activeGate = null;
    this.enemies = [];

    this.racine.getElementById('startModal').classList.add('hidden');
    this.racine.getElementById('pauseModal').classList.add('hidden');
    this.racine.getElementById('reportModal').classList.add('hidden');
    this.setFeedback('neutral', 'Aligne les 3 réticules 3D sur les multiples égaux • Tonneau [Espace] pour dévier les tirs ennemis !');
    this.updateHUD();
    this.renderBonusesRack();
    this.spawnNextWave();
    this.state = 'PLAYING';
  }

  setFeedback(kind, text) {
    const el = this.racine.getElementById('pedagogicalBanner');
    el.className = kind;
    el.textContent = text;
  }

  spawnNextWave() {
    const maxW = this.isReviewSession ? this.reviewQueue.length : this.totalWaves;
    const forcedFact = this.isReviewSession ? this.reviewQueue[this.waveIndex - 1] : null;
    const isBoss = !this.isReviewSession && (this.waveIndex % 5 === 0) && this.missionMode !== 'gates';

    // Changer de décor toutes les 3 vagues
    const newBiomeIdx = Math.floor((this.waveIndex - 1) / 3) % BIOMES.length;
    if (newBiomeIdx !== this.biomeIndex) {
      this.biomeIndex = newBiomeIdx;
      const b = this.getCurrentBiome();
      this.floatingPopups.push({
        x: this.width * 0.5,
        y: this.height * 0.25,
        text: `SECTEUR : ${b.name.toUpperCase()}`,
        color: '#7dd3fc',
        life: 1.5
      });
    }
    this.racine.getElementById('hudBiomeChip').textContent = this.getCurrentBiome().chip;

    // Déterminer le type de vague (Porte 3D, Assaut Armé avec tirs ennemis, ou Escadron classique)
    let spawnGate = false;
    let isHostile = false;
    if (this.missionMode === 'gates') {
      spawnGate = true;
    } else if (this.missionMode === 'hostile') {
      isHostile = true;
    } else if (this.missionMode === 'mixed' && !isBoss) {
      if (this.waveIndex % 4 === 3) spawnGate = true;
      else if (this.waveIndex % 2 === 0) isHostile = true;
    }

    const waveChip = this.racine.getElementById('hudWaveChip');
    const banner = this.racine.getElementById('objectiveBanner');
    const mainTxt = this.racine.getElementById('objectiveMainText');
    const subTxt = this.racine.getElementById('objectiveSubText');
    const dotsBox = this.racine.getElementById('objectiveDots');

    this.enemies = [];
    this.enemyShots = [];
    this.activeGate = null;
    this.waveTransitionTimer = 0;

    // Faire apparaître une capsule bonus 3D toutes les 3 vagues
    if (this.waveIndex > 1 && this.waveIndex % 3 === 1) {
      const types = ['triple', 'magnet', 'slow'];
      this.bonusCapsules.push({
        kind: pick(types),
        x: randInt(-160, 160),
        y: randInt(-70, 60),
        z: 2250,
        rot: 0
      });
    }

    if (spawnGate) {
      this.currentWave = MultiplicationMissionFactory.createGateWave(this.selectedTables, forcedFact);
      waveChip.className = 'hud-chip wave';
      waveChip.textContent = `Porte ${this.waveIndex}${Number.isFinite(maxW) ? '/' + maxW : ''}`;

      banner.className = 'objective-banner gate-mode';
      mainTxt.textContent = `PORTE : ${this.currentWave.targetLabel}`;
      subTxt.textContent = '— Traverse le bon portail';
      dotsBox.innerHTML = '';

      this.activeGate = {
        z: 2550,
        portals: this.currentWave.portals.map((p, idx) => ({
          laneX: (idx - 1) * 205,
          label: p.label,
          value: p.value,
          isCorrect: p.isCorrect,
          fact: p.fact
        })),
        resolved: false
      };
    } else {
      this.currentWave = MultiplicationMissionFactory.createSquadronWave(this.selectedTables, forcedFact, isBoss, isHostile);
      waveChip.className = isBoss ? 'hud-chip wave boss' : 'hud-chip wave';
      waveChip.textContent = isBoss ? `⚠️ BOSS ${this.waveIndex}${Number.isFinite(maxW) ? '/' + maxW : ''}` : `Vague ${this.waveIndex}${Number.isFinite(maxW) ? '/' + maxW : ''}`;

      banner.className = isHostile || isBoss ? 'objective-banner hostile-mode' : 'objective-banner';
      mainTxt.textContent = `CIBLE : ${this.currentWave.targetLabel}`;
      subTxt.textContent = isHostile || isBoss
        ? `— Frégates armées ! Abats = ${this.currentWave.targetLabel}`
        : `— Détruis les vaisseaux = ${this.currentWave.targetLabel}`;
      this.renderObjectiveDots(this.currentWave.equalTotal, this.currentWave.equalTotal);

      const slots = this.generateSpacedSlots(this.currentWave.units.length);
      this.enemies = this.currentWave.units.map((unit, idx) => ({
        id: idx,
        label: unit.label,
        value: unit.value,
        isEqual: unit.isEqual,
        fact: unit.fact,
        shipClass: (isBoss && unit.isEqual) ? 'dreadnought' : unit.shipClass,
        canShoot: unit.canShoot,
        fireCooldown: unit.canShoot ? (1.2 + idx * 0.75) : 999,
        x: slots[idx].x,
        y: slots[idx].y,
        baseX: slots[idx].x,
        baseY: slots[idx].y,
        z: 2480 + idx * 90,
        phase: Math.random() * Math.PI * 2,
        alive: true,
        warpingOut: false,
        shieldFlash: 0
      }));
    }
  }

  generateSpacedSlots(count) {
    if (count === 3) {
      return shuffle([
        { x: -195, y: -62 },
        { x: 0, y: 78 },
        { x: 195, y: -58 }
      ]);
    }
    return shuffle([
      { x: -200, y: -82 },
      { x: 200, y: -78 },
      { x: -165, y: 84 },
      { x: 170, y: 80 }
    ]);
  }

  renderObjectiveDots(remaining, total) {
    const box = this.racine.getElementById('objectiveDots');
    box.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const d = document.createElement('span');
      d.className = `obj-dot ${i < remaining ? '' : 'done'}`;
      box.appendChild(d);
    }
  }

  activateBonus(kind, screenX, screenY) {
    this.sound.capsulePickup();
    if (kind === 'triple') {
      this.bonuses.triple = 12;
      this.floatingPopups.push({ x: screenX, y: screenY - 22, text: 'BONUS TRIPLE LASER !', color: '#fb7185', life: 1.2 });
    } else if (kind === 'magnet') {
      this.bonuses.magnet = 12;
      this.floatingPopups.push({ x: screenX, y: screenY - 22, text: 'BONUS AIMANT 3D !', color: '#38bdf8', life: 1.2 });
    } else {
      this.bonuses.slow = 10;
      this.floatingPopups.push({ x: screenX, y: screenY - 22, text: 'BONUS RALENTISSEUR !', color: '#c4b5fd', life: 1.2 });
    }
    this.renderBonusesRack();
  }

  renderBonusesRack() {
    const rack = this.racine.getElementById('bonusesRack');
    rack.innerHTML = '';
    if (this.bonuses.triple > 0) {
      rack.innerHTML += `<span class="bonus-tag triple">🔥 ×3 ${Math.ceil(this.bonuses.triple)}s</span>`;
    }
    if (this.bonuses.magnet > 0) {
      rack.innerHTML += `<span class="bonus-tag magnet">🧲 Aimant ${Math.ceil(this.bonuses.magnet)}s</span>`;
    }
    if (this.bonuses.slow > 0) {
      rack.innerHTML += `<span class="bonus-tag slow">⏳ Lent ${Math.ceil(this.bonuses.slow)}s</span>`;
    }
  }

  triggerBarrelRoll() {
    if (this.state !== 'PLAYING' || this.ship.barrelCooldown > 0) return;
    this.ship.barrelTimer = 0.58;
    this.ship.barrelCooldown = 1.45;
    this.sound.barrelRoll();
    this.updateHUD();
  }

  triggerNovaWave() {
    if (this.state !== 'PLAYING' || this.novaCharge < 5 || !this.currentWave) return;
    this.novaCharge = 0;
    this.novaFlash = 0.55;
    this.screenShake = 0.42;
    this.sound.novaWave();
    this.enemyShots = [];
    this.updateHUD();

    const cx = this.width * 0.5;
    const cy = this.height * 0.48;

    if (this.currentWave.kind === 'gate' && this.activeGate && !this.activeGate.resolved) {
      const goodPortal = this.activeGate.portals.find(p => p.isCorrect);
      if (goodPortal) {
        this.resolveGatePassage(goodPortal, true);
      }
      return;
    }

    const remaining = this.enemies.filter(e => e.alive && !e.warpingOut && e.isEqual);
    for (const en of remaining) {
      en.alive = false;
      const proj = this.projectTrack3D(en.x, en.y, en.z, cx, cy);
      this.spawnExplosion(proj.x, proj.y, '#fbbf24', '#34d399');
      const pts = 100 * this.combo;
      this.score += pts;
      this.shotsHitEqual++;
      this.floatingPopups.push({ x: proj.x, y: proj.y - 12, text: `+${pts} NOVA`, color: '#fde047', life: 1.0 });
    }

    this.saveBestScore(this.score);
    this.setFeedback('good', `Onde Nova ! Cibles égales à ${this.currentWave.targetLabel} détruites et tirs ennemis pulvérisés !`);
    this.checkWaveCompletion();
  }

  /* Tir en perspective 3D : les lasers partent des ailes et filent tout droit dans l'axe du double réticule */
  firePerspectiveLasers() {
    if (this.state !== 'PLAYING') return;
    const hasTriple = this.bonuses.triple > 0;
    this.sound.laser(hasTriple);
    this.shotsFired++;

    const noseZ = Z_SHIP + 38;
    this.lasers.push(
      { x: this.ship.x - 42, y: this.ship.y + 4, z: noseZ, vx: 18, vy: 0, lockedId: this.lockedEnemyId },
      { x: this.ship.x + 42, y: this.ship.y + 4, z: noseZ, vx: -18, vy: 0, lockedId: this.lockedEnemyId }
    );

    if (hasTriple) {
      this.lasers.push(
        { x: this.ship.x, y: this.ship.y, z: noseZ + 12, vx: 0, vy: 0, lockedId: this.lockedEnemyId },
        { x: this.ship.x - 56, y: this.ship.y + 4, z: noseZ, vx: -175, vy: 0, lockedId: null },
        { x: this.ship.x + 56, y: this.ship.y + 4, z: noseZ, vx: 175, vy: 0, lockedId: null }
      );
    }
  }

  handleEnemyShot(enemy) {
    if (!this.currentWave) return;
    const cx = this.width * 0.5;
    const cy = this.height * 0.48;
    const proj = this.projectTrack3D(enemy.x, enemy.y, enemy.z, cx, cy);

    if (enemy.isEqual) {
      enemy.alive = false;
      this.shotsHitEqual++;
      this.dire({ juste: true, quoi: 'vaisseau', cible: this.currentWave.targetValue,
        donne: enemy.label, attendu: enemy.label, fait: enemy.fact });
      this.sound.explosion(false);
      this.screenShake = 0.22;
      this.spawnExplosion(proj.x, proj.y, '#34d399', '#38bdf8');

      const pts = 100 * this.combo;
      this.score += pts;
      this.saveBestScore(this.score);

      this.combo = Math.min(8, this.combo + 1);
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.novaCharge = Math.min(5, this.novaCharge + 1);

      this.floatingPopups.push({
        x: proj.x,
        y: proj.y - 14,
        text: `+${pts}`,
        color: '#34d399',
        life: 0.95
      });

      this.setFeedback('good', `Bravo ! ${enemy.label} = ${this.currentWave.targetValue} (+${pts} pts)`);
      this.updateHUD();
      this.checkWaveCompletion();
    } else {
      enemy.shieldFlash = 0.55;
      this.sound.errorBuzz();
      this.screenShake = 0.28;
      this.spawnExplosion(proj.x, proj.y, '#f43f5e', '#fbbf24', 16);

      this.combo = 1;
      this.shields = Math.max(0, this.shields - 1);

      this.mistakesLog.push({
        a: enemy.fact.a,
        b: enemy.fact.b,
        detail: `${enemy.label} = ${enemy.value} ≠ ${this.currentWave.targetValue}`
      });
      this.dire({ juste: false, quoi: 'vaisseau', cible: this.currentWave.targetValue,
        donne: enemy.label, valeur: enemy.value, fait: enemy.fact,
        attendu: this.enemies.filter((e) => e.isEqual).map((e) => e.label).join(' ou ') });

      this.floatingPopups.push({
        x: proj.x,
        y: proj.y - 14,
        text: `${enemy.label} = ${enemy.value} ≠ ${this.currentWave.targetValue}`,
        color: '#fb7185',
        life: 1.25
      });

      this.setFeedback('error', `Erreur ! ${enemy.label} = ${enemy.value} (et non ${this.currentWave.targetValue}) !`);
      this.updateHUD();

      if (this.shields <= 0) {
        this.finishMission(false);
      }
    }
  }

  resolveGatePassage(portal, viaNova = false) {
    if (!this.activeGate || this.activeGate.resolved || !this.currentWave) return;
    this.activeGate.resolved = true;

    const cx = this.width * 0.5;
    const cy = this.height * 0.48;
    const proj = this.projectTrack3D(portal.laneX, 10, Z_SHIP, cx, cy);

    if (portal.isCorrect) {
      this.sound.gateSuccess();
      this.ship.turboTimer = 1.6;
      this.shields = Math.min(5, this.shields + 1);
      this.combo = Math.min(8, this.combo + 1);
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.novaCharge = Math.min(5, this.novaCharge + 1);

      const pts = (viaNova ? 200 : 150) * this.combo;
      // LA NOVA PASSE LA PORTE TOUTE SEULE : ce n'est pas un calcul de l'élève.
      if (!viaNova) {
        this.dire({ juste: true, quoi: 'porte', calcul: this.currentWave.targetLabel,
          donne: portal.label, attendu: String(this.currentWave.targetValue), fait: this.currentWave.primaryFact });
      }
      this.score += pts;
      this.saveBestScore(this.score);

      this.shockwaves.push({ x: proj.x, y: proj.y, r: 30, maxR: 170, alpha: 0.95, color: '#34d399' });
      this.floatingPopups.push({
        x: proj.x,
        y: proj.y - 10,
        text: `${this.currentWave.targetLabel} = ${portal.label} • +${pts} & +1 🛡️`,
        color: '#34d399',
        life: 1.3
      });

      this.activateBonus(pick(['triple', 'magnet', 'slow']), proj.x, proj.y);
      this.setFeedback('good', `Portail validé ! ${this.currentWave.targetLabel} = ${portal.label} (+1 Bouclier & Bonus activé) !`);
      this.updateHUD();
    } else {
      this.sound.errorBuzz();
      this.screenShake = 0.34;
      this.combo = 1;
      this.shields = Math.max(0, this.shields - 1);

      const f = this.currentWave.primaryFact;
      this.dire({ juste: false, quoi: 'porte', calcul: this.currentWave.targetLabel,
        donne: portal.label, attendu: String(this.currentWave.targetValue), fait: f });
      this.mistakesLog.push({
        a: f.a,
        b: f.b,
        detail: `Porte ${this.currentWave.targetLabel} = ${this.currentWave.targetValue} (portail ${portal.label} choisi)`
      });

      this.floatingPopups.push({
        x: proj.x,
        y: proj.y - 10,
        text: `Portail ${portal.label} ≠ ${this.currentWave.targetValue} !`,
        color: '#fb7185',
        life: 1.3
      });

      this.setFeedback('error', `Mauvais portail ! ${this.currentWave.targetLabel} = ${this.currentWave.targetValue} (et non ${portal.label}) !`);
      this.updateHUD();

      if (this.shields <= 0) {
        this.finishMission(false);
        return;
      }
    }

    this.waveTransitionTimer = 0.48;
  }

  checkWaveCompletion() {
    if (!this.currentWave) return;
    const remainingEquals = this.enemies.filter(e => e.alive && !e.warpingOut && e.isEqual).length;
    this.renderObjectiveDots(remainingEquals, this.currentWave.equalTotal);

    if (remainingEquals === 0) {
      this.enemyShots = [];
      let hadDistractors = false;
      for (const en of this.enemies) {
        if (en.alive && !en.warpingOut) {
          en.warpingOut = true;
          hadDistractors = true;
        }
      }
      if (this.currentWave.isBoss) {
        const cx = this.width * 0.5;
        const cy = this.height * 0.48;
        const bp = this.projectTrack3D(0, -50, 1650, cx, cy);
        this.spawnExplosion(bp.x, bp.y, '#fbbf24', '#f43f5e', 55);
        this.sound.explosion(true);
        this.score += 300;
        this.saveBestScore(this.score);
        this.updateHUD();
      } else if (hadDistractors) {
        this.sound.waveClear();
        this.score += 50;
        this.saveBestScore(this.score);
        this.updateHUD();
      }
      this.waveTransitionTimer = 0.52;
    }
  }

  advanceToNextWave() {
    const maxW = this.isReviewSession ? this.reviewQueue.length : this.totalWaves;
    if (this.waveIndex >= maxW) {
      this.finishMission(true);
    } else {
      this.waveIndex++;
      this.spawnNextWave();
    }
  }

  finishMission(survived) {
    // EN CLASSE, LA MISSION NE S'ARRÊTE PAS AUX BOUCLIERS : elle dure ce que le
    // professeur a fixé, pour tout le monde. Perdre ses boucliers coûte le
    // combo, pas la fin de la partie — sans quoi le premier à se tromper trois
    // fois regarderait les autres jouer.
    if (!survived && this.options.sansFin) {
      this.shields = 5;
      this.combo = 1;
      this.enemyShots = [];
      this.floatingPopups.push({ x: this.width * 0.5, y: this.height * 0.38, text: 'BOUCLIERS RECHARGÉS', color: '#38bdf8', life: 1.5 });
      this.setFeedback('warn', 'Boucliers rechargés : la mission continue jusqu\'au signal.');
      this.updateHUD();
      return;
    }
    this.state = 'REPORT';
    if (this.options.surFin) this.options.surFin({ survived, score: this.score });
    const acc = this.shotsFired > 0
      ? Math.min(100, Math.round((this.shotsHitEqual / this.shotsFired) * 100))
      : 100;

    let stars = '⭐';
    if (survived && acc >= 85 && this.shields >= 4) stars = '⭐⭐⭐';
    else if (survived && acc >= 60) stars = '⭐⭐';

    this.racine.getElementById('repTitle').textContent = survived ? 'Mission Accomplie !' : 'Boucliers Épuisés !';
    this.racine.getElementById('repKicker').textContent = survived
      ? 'Secteurs galactiques sécurisés avec succès !'
      : 'Ton chasseur Aigle-X doit rentrer au hangar pour réparation.';
    this.racine.getElementById('repStars').textContent = stars;
    this.racine.getElementById('repScore').textContent = `${this.score}`;
    this.racine.getElementById('repBest').textContent = `${this.getBestScore()}`;
    this.racine.getElementById('repAcc').textContent = `${acc} %`;
    this.racine.getElementById('repCombo').textContent = `×${this.maxCombo}`;

    const box = this.racine.getElementById('mistakesList');
    box.innerHTML = '';
    if (this.mistakesLog.length === 0) {
      box.innerHTML = '<div class="perfect-line">Aucune erreur commise ! Maîtrise parfaite des tables !</div>';
    } else {
      this.mistakesLog.forEach(err => {
        const line = document.createElement('div');
        line.className = 'mistake-line';
        line.innerHTML = `<strong>✗ ${err.detail}</strong><span>Table de ${err.a}</span>`;
        box.appendChild(line);
      });
    }

    this.racine.getElementById('reviewBtn').classList.toggle('hidden', this.mistakesLog.length === 0);
    this.racine.getElementById('reportModal').classList.remove('hidden');
  }

  updateHUD() {
    this.racine.getElementById('hudScoreChip').textContent = `${this.score} pts`;
    this.racine.getElementById('hudComboChip').textContent = `×${this.combo}`;

    const box = this.racine.getElementById('hudShields');
    box.innerHTML = '';
    for (let i = 0; i < 5; i++) {
      const active = i < this.shields;
      const span = document.createElement('span');
      span.innerHTML = `<svg class="shield-pip ${active ? '' : 'down'}" viewBox="0 0 24 24" fill="${active ? '#38bdf8' : '#475569'}"><path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"/></svg>`;
      box.appendChild(span);
    }

    const novaBtn = this.racine.getElementById('novaBtn');
    if (this.novaCharge >= 5) {
      novaBtn.className = 'hud-btn nova-ready';
      novaBtn.textContent = '💥 NOVA [N] !';
    } else {
      novaBtn.className = 'hud-btn nova-locked';
      novaBtn.textContent = `💥 Nova [N] ${this.novaCharge}/5`;
    }

    const rollBtn = this.racine.getElementById('rollBtn');
    if (this.ship.barrelCooldown > 0) {
      rollBtn.className = 'hud-btn roll-cooldown';
      rollBtn.textContent = `🔄 ${this.ship.barrelCooldown.toFixed(1)}s`;
    } else {
      rollBtn.className = 'hud-btn';
      rollBtn.textContent = '🔄 Tonneau [Espace]';
    }
  }

  spawnExplosion(x, y, c1, c2, count = 34) {
    this.shockwaves.push({ x, y, r: 8, maxR: 88, alpha: 0.92, color: c1 });
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 65 + Math.random() * 265;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 10,
        color: i % 2 === 0 ? c1 : c2,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8
      });
    }
  }

  update(dt) {
    this.trackTime += dt;
    const turboMult = this.ship.turboTimer > 0 ? 1.85 : 1.0;
    const forwardSpeed = (this.state === 'PLAYING' ? 620 : 240) * turboMult;
    this.gridOffset = (this.gridOffset + forwardSpeed * dt) % 150;

    // Virages 3D dynamiques du canyon
    this.curveSegmentTimer -= dt;
    if (this.curveSegmentTimer <= 0) {
      this.curveSegmentTimer = randInt(4, 6);
      const curves = [
        { cx: -1.1, cy: -0.22 },
        { cx: 1.1, cy: 0.22 },
        { cx: -0.82, cy: 0.3 },
        { cx: 0.9, cy: -0.3 },
        { cx: 0.0, cy: 0.0 }
      ];
      const chosen = pick(curves);
      this.targetCurveX = chosen.cx;
      this.targetCurveY = chosen.cy;
    }

    this.curveStrengthX += (this.targetCurveX - this.curveStrengthX) * Math.min(1, 1.3 * dt);
    this.curveStrengthY += (this.targetCurveY - this.curveStrengthY) * Math.min(1, 1.3 * dt);

    const desiredCamBank = -this.curveStrengthX * 0.085 - (this.ship.x * 0.00018);
    this.cameraBankAngle += (desiredCamBank - this.cameraBankAngle) * Math.min(1, 5 * dt);

    for (const s of this.stars) {
      s.z -= forwardSpeed * 1.45 * dt;
      if (s.z < 60) {
        s.x = (Math.random() - 0.5) * 4200;
        s.y = (Math.random() - 0.5) * 2400;
        s.z = Z_FAR;
      }
    }

    for (let i = 0; i < this.orbitalArches.length; i++) {
      this.orbitalArches[i] -= forwardSpeed * 0.95 * dt;
      if (this.orbitalArches[i] < 90) this.orbitalArches[i] += 2480;
    }

    for (const cp of this.canyonPillars) {
      cp.z -= forwardSpeed * 0.95 * dt;
      if (cp.z < 90) cp.z += 2640;
    }

    this.orbitalStationAngle += 0.38 * dt;
    for (const cm of this.comets) {
      cm.x += cm.vx * dt;
      cm.y += cm.vy * dt;
      if (cm.x > 1900) {
        cm.x = -1900;
        cm.y = -680 + Math.random() * 260;
      }
    }

    if (this.state !== 'PLAYING') return;

    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt);
    if (this.novaFlash > 0) this.novaFlash = Math.max(0, this.novaFlash - dt);
    if (this.ship.turboTimer > 0) this.ship.turboTimer = Math.max(0, this.ship.turboTimer - dt);

    let bonusTicked = false;
    for (const k of ['triple', 'magnet', 'slow']) {
      if (this.bonuses[k] > 0) {
        this.bonuses[k] = Math.max(0, this.bonuses[k] - dt);
        bonusTicked = true;
      }
    }
    if (bonusTicked) this.renderBonusesRack();

    if (this.ship.barrelTimer > 0) this.ship.barrelTimer = Math.max(0, this.ship.barrelTimer - dt);
    if (this.ship.barrelCooldown > 0) {
      this.ship.barrelCooldown = Math.max(0, this.ship.barrelCooldown - dt);
      this.updateHUD();
    }

    // Clavier libre
    let kx = 0;
    let ky = 0;
    if (this.keys['arrowleft'] || this.keys['q'] || this.keys['a']) kx -= 1;
    if (this.keys['arrowright'] || this.keys['d']) kx += 1;
    if (this.keys['arrowup'] || this.keys['z'] || this.keys['w']) ky -= 1;
    if (this.keys['arrowdown'] || this.keys['s']) ky += 1;
    if (kx !== 0 || ky !== 0) {
      this.targetNormX = Math.max(-1, Math.min(1, this.targetNormX + kx * 1.45 * dt));
      this.targetNormY = Math.max(-1, Math.min(1, this.targetNormY + ky * 1.45 * dt));
    }

    if (this.options.autopilote) this.piloterSeul(dt);

    // Déplacement fluide de l'Aigle-X dans l'espace 3D (-275..+275)
    const targetShipX = this.targetNormX * 275;
    const targetShipY = this.targetNormY * 145;

    const prevX = this.ship.x;
    const prevY = this.ship.y;
    this.ship.x += (targetShipX - this.ship.x) * Math.min(1, 13 * dt);
    this.ship.y += (targetShipY - this.ship.y) * Math.min(1, 13 * dt);
    this.ship.vx = (this.ship.x - prevX) / Math.max(0.001, dt);
    this.ship.vy = (this.ship.y - prevY) / Math.max(0.001, dt);

    const desiredRoll = Math.max(-0.95, Math.min(0.95, this.ship.vx * 0.0015 + this.curveStrengthX * 0.22));
    const desiredPitch = Math.max(-0.52, Math.min(0.52, -this.ship.vy * 0.0014 - this.curveStrengthY * 0.2));
    const desiredYaw = Math.max(-0.36, Math.min(0.36, this.ship.vx * 0.0006 + this.curveStrengthX * 0.12));
    this.ship.roll += (desiredRoll - this.ship.roll) * Math.min(1, 14 * dt);
    this.ship.pitch += (desiredPitch - this.ship.pitch) * Math.min(1, 14 * dt);
    this.ship.yaw += (desiredYaw - this.ship.yaw) * Math.min(1, 14 * dt);

    const cx = this.width * 0.5;
    const cy = this.height * 0.48;
    const approachSpd = this.getApproachSpeed();

    // Capsules Bonus 3D en approche
    for (let i = this.bonusCapsules.length - 1; i >= 0; i--) {
      const cap = this.bonusCapsules[i];
      cap.z -= approachSpd * 1.15 * dt;
      cap.rot += 2.6 * dt;

      const dist3D = Math.hypot(this.ship.x - cap.x, this.ship.y - cap.y);
      if (Math.abs(cap.z - Z_SHIP) < 85 && dist3D < 82) {
        const proj = this.projectTrack3D(cap.x, cap.y, cap.z, cx, cy);
        this.activateBonus(cap.kind, proj.x, proj.y);
        this.bonusCapsules.splice(i, 1);
        continue;
      }
      if (cap.z < 60) this.bonusCapsules.splice(i, 1);
    }

    if (this.waveTransitionTimer > 0) {
      this.waveTransitionTimer -= dt;
      for (const en of this.enemies) {
        if (en.alive && en.warpingOut) {
          en.z += 1800 * dt;
          en.y -= 300 * dt;
        }
      }
      if (this.waveTransitionTimer <= 0) {
        this.advanceToNextWave();
      }
      this.updateEffects(dt);
      return;
    }

    // CAS A : Porte de Multiplication 3D
    if (this.activeGate && !this.activeGate.resolved) {
      this.activeGate.z -= approachSpd * 1.18 * dt;
      if (this.activeGate.z <= Z_SHIP + 20) {
        let closestPortal = this.activeGate.portals[1];
        let bestDx = Infinity;
        for (const p of this.activeGate.portals) {
          const d = Math.abs(this.ship.x - p.laneX);
          if (d < bestDx) {
            bestDx = d;
            closestPortal = p;
          }
        }
        this.resolveGatePassage(closestPortal, false);
        this.updateEffects(dt);
        return;
      }
    }

    // CAS B : Escadron 3D & verrouillage sur la ligne de visée en perspective (ship.x, ship.y)
    const lockRadius3D = this.bonuses.magnet > 0 ? 115 : 82;
    let bestEnemy = null;
    let bestDist3D = lockRadius3D;

    for (const en of this.enemies) {
      if (!en.alive || en.warpingOut) continue;
      en.z -= approachSpd * dt;
      en.phase += dt * 1.75;
      en.x = en.baseX + Math.sin(en.phase) * 16;
      en.y = en.baseY + Math.cos(en.phase * 0.85) * 11;
      if (en.shieldFlash > 0) en.shieldFlash = Math.max(0, en.shieldFlash - dt);

      // Tirs plasma ennemis télégraphiés sur les vagues armées / Boss
      if (en.canShoot && en.z > 580 && en.z < 2050) {
        en.fireCooldown -= dt;
        if (en.fireCooldown <= 0) {
          en.fireCooldown = this.speedMode === 'as' ? 2.1 : 2.9;
          this.sound.enemyFire();
          const flightT = Math.max(0.65, (en.z - Z_SHIP) / 860);
          this.enemyShots.push({
            x: en.x,
            y: en.y,
            z: en.z - 35,
            vx: (this.ship.x - en.x) / flightT,
            vy: (this.ship.y - en.y) / flightT,
            vz: -860,
            pulse: 0
          });
        }
      }

      // Alignement 3D dans l'axe de perspective du vaisseau joueur
      const d3D = Math.hypot(en.x - this.ship.x, en.y - this.ship.y);
      if (d3D < bestDist3D && en.z > Z_SHIP + 30) {
        bestDist3D = d3D;
        bestEnemy = en;
      }

      if (en.z <= 95) {
        en.alive = false;
        if (en.isEqual) {
          this.mistakesLog.push({
            a: en.fact.a,
            b: en.fact.b,
            detail: `Manqué : ${en.label} = ${this.currentWave.targetValue}`
          });
          this.dire({ juste: false, quoi: 'manque', cible: this.currentWave.targetValue,
            donne: '(laissé passer)', attendu: en.label, fait: en.fact });
          this.setFeedback('warn', `Vaisseau manqué : ${en.label} = ${this.currentWave.targetValue} !`);
          this.checkWaveCompletion();
          if (this.waveTransitionTimer > 0) break;
        }
      }
    }

    const newLockId = bestEnemy ? bestEnemy.id : null;
    if (newLockId !== null && newLockId !== this.lockedEnemyId) {
      this.sound.lockBlip();
    }
    this.lockedEnemyId = newLockId;

    if (this.autoFire && bestEnemy) {
      this.autoFireTimer -= dt;
      if (this.autoFireTimer <= 0) {
        this.autoFireTimer = 0.32;
        this.firePerspectiveLasers();
      }
    }

    // Déplacement des sphères plasma ennemies 3D (esquivables, déviables au Tonneau ou destructibles au laser !)
    for (let i = this.enemyShots.length - 1; i >= 0; i--) {
      const es = this.enemyShots[i];
      es.z += es.vz * dt;
      es.x += es.vx * dt;
      es.y += es.vy * dt;
      es.pulse += dt * 10;

      if (Math.abs(es.z - Z_SHIP) < 55 && Math.hypot(es.x - this.ship.x, es.y - this.ship.y) < 54) {
        this.enemyShots.splice(i, 1);
        const sp = projectRaw3D(this.ship.x, this.ship.y, Z_SHIP, cx, cy);
        if (this.ship.barrelTimer > 0) {
          this.sound.plasmaIntercept();
          this.spawnExplosion(sp.x, sp.y, '#38bdf8', '#ffffff', 16);
          this.floatingPopups.push({ x: sp.x, y: sp.y - 24, text: 'TIR DÉVIÉ !', color: '#38bdf8', life: 0.9 });
        } else {
          this.sound.errorBuzz();
          this.screenShake = 0.34;
          this.shields = Math.max(0, this.shields - 1);
          this.combo = 1;
          this.spawnExplosion(sp.x, sp.y, '#f43f5e', '#fbbf24', 24);
          this.setFeedback('error', 'Touché par un tir plasma ennemi ! Utilise le Tonneau [Espace] ou détruis la sphère au laser !');
          this.updateHUD();
          if (this.shields <= 0) {
            this.finishMission(false);
            return;
          }
        }
        continue;
      }

      if (es.z < 50) {
        this.enemyShots.splice(i, 1);
      }
    }

    // Déplacement des lasers 3D du joueur & collisions (ennemis + sphères plasma ennemies)
    const hitRadius3D = this.bonuses.magnet > 0 ? 78 : 58;
    for (let i = this.lasers.length - 1; i >= 0; i--) {
      const l = this.lasers[i];
      l.z += 2650 * dt;
      l.x += l.vx * dt;
      l.y += l.vy * dt;

      // Légère assistance magnétique vers la cible alignée dans le double viseur
      if (l.lockedId !== null) {
        const targetEn = this.enemies.find(e => e.id === l.lockedId && e.alive && !e.warpingOut);
        if (targetEn && targetEn.z > l.z) {
          const remT = Math.max(0.03, (targetEn.z - l.z) / 2650);
          l.vx += ((targetEn.x - l.x) / remT - l.vx) * Math.min(1, 14 * dt);
          l.vy += ((targetEn.y - l.y) / remT - l.vy) * Math.min(1, 14 * dt);
        }
      }

      let hit = false;

      // 1. Interception des sphères plasma ennemies en plein vol !
      for (let j = this.enemyShots.length - 1; j >= 0; j--) {
        const es = this.enemyShots[j];
        if (Math.abs(l.z - es.z) < 95 && Math.hypot(l.x - es.x, l.y - es.y) < 55) {
          hit = true;
          const proj = this.projectTrack3D(es.x, es.y, es.z, cx, cy);
          this.sound.plasmaIntercept();
          this.spawnExplosion(proj.x, proj.y, '#fb7185', '#38bdf8', 14);
          this.score += 25;
          this.saveBestScore(this.score);
          this.updateHUD();
          this.floatingPopups.push({ x: proj.x, y: proj.y - 10, text: '+25 TIR INTERCEPTÉ', color: '#7dd3fc', life: 0.8 });
          this.enemyShots.splice(j, 1);
          this.lasers.splice(i, 1);
          break;
        }
      }
      if (hit) continue;

      // 2. Impact sur les chasseurs ennemis
      for (const en of this.enemies) {
        if (!en.alive || en.warpingOut) continue;
        if (Math.abs(l.z - en.z) < 95 && Math.hypot(l.x - en.x, l.y - en.y) < hitRadius3D) {
          hit = true;
          this.lasers.splice(i, 1);
          this.handleEnemyShot(en);
          break;
        }
      }

      if (!hit && l.z > Z_FAR + 100) {
        this.lasers.splice(i, 1);
      }
    }

    this.updateEffects(dt);
  }

  updateEffects(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vRot * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.r += 235 * dt;
      sw.alpha -= 1.8 * dt;
      if (sw.alpha <= 0) this.shockwaves.splice(i, 1);
    }

    for (let i = this.floatingPopups.length - 1; i >= 0; i--) {
      const fp = this.floatingPopups[i];
      fp.y -= 36 * dt;
      fp.life -= dt;
      if (fp.life <= 0) this.floatingPopups.splice(i, 1);
    }
  }

  render() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const cx = w * 0.5;
    const cy = h * 0.48;
    const biome = this.getCurrentBiome();

    ctx.save();
    if (this.screenShake > 0) {
      const mag = this.screenShake * 16;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    ctx.translate(cx, cy);
    ctx.rotate(this.cameraBankAngle);
    ctx.translate(-cx, -cy);

    // 1. Ciel & nébuleuse adaptés au biome actif
    const sky = ctx.createRadialGradient(cx, cy * 0.8, 16, cx, cy, Math.max(w, h) * 0.98);
    sky.addColorStop(0, biome.skyTop);
    sky.addColorStop(0.45, biome.skyMid);
    sky.addColorStop(1, biome.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(-100, -100, w + 200, h + 200);

    const neb = ctx.createRadialGradient(w * 0.22, h * 0.24, 10, w * 0.22, h * 0.24, w * 0.38);
    neb.addColorStop(0, biome.nebula);
    neb.addColorStop(1, 'rgba(2, 6, 20, 0)');
    ctx.fillStyle = neb;
    ctx.fillRect(-100, -100, w + 200, h + 200);

    // 2. Planète à anneaux, station spatiale orbitale, comètes & silhouettes de croiseurs lointains
    this.renderRingedPlanet(
      ctx,
      w * 0.77 - this.curveStrengthX * 50,
      h * 0.21 - this.curveStrengthY * 28,
      Math.min(w, h) * 0.092,
      biome
    );
    this.renderDistantSpaceObjects(ctx, w, h, cx, cy);

    // 3. Sol, parois, arches orbitales et reliefs latéraux du canyon 3D
    this.renderCanyonEnvironment3D(ctx, cx, cy, biome);

    // 4. Porte de multiplication 3D
    if (this.activeGate && !this.activeGate.resolved) {
      this.renderGate3D(ctx, cx, cy);
    }

    // 5. Capsules bonus 3D
    if (this.bonusCapsules.length > 0) {
      this.renderBonusCapsules3D(ctx, cx, cy);
    }

    // 6. Escadron de chasseurs ennemis 3D
    if (this.enemies.length > 0) {
      this.renderEnemies3D(ctx, cx, cy);
    }

    // 7. Sphères plasma ennemies & triple viseur 3D
    if (this.enemyShots.length > 0) {
      this.renderEnemyShots3D(ctx, cx, cy);
    }

    if (this.state === 'PLAYING') {
      // Triple viseur en perspective 3D (Z = 660 proche, Z = 1240 intermédiaire et Z = 1860 lointain)
      this.renderPerspectiveTripleReticle(ctx, cx, cy);
    }

    // 8. Rayons lasers 3D du joueur
    const hasTriple = this.bonuses.triple > 0;
    for (const l of this.lasers) {
      const p1 = this.projectTrack3D(l.x, l.y, l.z, cx, cy);
      const p2 = this.projectTrack3D(l.x + l.vx * 0.06, l.y + l.vy * 0.06, l.z + 170, cx, cy);

      ctx.save();
      ctx.strokeStyle = hasTriple ? '#fb7185' : '#34d399';
      ctx.lineWidth = Math.max(2.5, 8 * p1.scale);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.2, 3 * p1.scale);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      ctx.restore();
    }

    // 9. Chasseur du joueur Aigle-X 3D
    this.renderPlayerAigleX3D(ctx, cx, cy);

    // 10. Ondes de choc, particules, popups flottants & flash Onde Nova
    for (const sw of this.shockwaves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sw.alpha);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
      ctx.restore();
    }

    for (const fp of this.floatingPopups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, fp.life * 1.4);
      ctx.font = '950 15px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = fp.color;
      ctx.shadowColor = 'rgba(2, 6, 20, 0.9)';
      ctx.shadowBlur = 8;
      ctx.fillText(fp.text, fp.x, fp.y);
      ctx.restore();
    }

    if (this.novaFlash > 0) {
      ctx.fillStyle = `rgba(254, 240, 138, ${Math.min(0.65, this.novaFlash)})`;
      ctx.fillRect(-100, -100, w + 200, h + 200);
    }

    ctx.restore();
  }

  renderRingedPlanet(ctx, px, py, radius, biome) {
    ctx.save();

    // Halo atmosphérique
    const halo = ctx.createRadialGradient(px, py, radius * 0.85, px, py, radius * 1.75);
    halo.addColorStop(0, biome.ringCol);
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(px, py, radius * 1.75, 0, Math.PI * 2);
    ctx.fill();

    // Moitié arrière des anneaux
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-0.32);
    ctx.strokeStyle = biome.ringCol;
    ctx.lineWidth = Math.max(3, radius * 0.16);
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 2.15, radius * 0.52, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Sphère planétaire ombrée
    const grad = ctx.createRadialGradient(
      px - radius * 0.35,
      py - radius * 0.35,
      radius * 0.12,
      px,
      py,
      radius
    );
    grad.addColorStop(0, biome.planetA);
    grad.addColorStop(0.55, biome.planetB);
    grad.addColorStop(1, biome.planetC);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();

    // Bandes nuageuses subtiles
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(px - radius, py - radius * 0.25, radius * 2, radius * 0.14);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    ctx.fillRect(px - radius, py + radius * 0.18, radius * 2, radius * 0.18);
    ctx.restore();

    // Moitié avant des anneaux
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-0.32);
    ctx.strokeStyle = biome.ringCol;
    ctx.lineWidth = Math.max(3, radius * 0.16);
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 2.15, radius * 0.52, 0, 0, Math.PI);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  renderDistantSpaceObjects(ctx, w, h, cx, cy) {
    const shiftX = -this.curveStrengthX * 36;
    const shiftY = -this.curveStrengthY * 22;

    // Champ d'étoiles 3D
    for (const s of this.stars) {
      const p = projectRaw3D(s.x + shiftX * 4, s.y + shiftY * 4, s.z, cx, cy);
      if (p.x < -80 || p.x > w + 80 || p.y < -80 || p.y > h + 80) continue;
      const r = Math.max(0.8, Math.min(2.8, 3.2 * p.scale));
      ctx.fillStyle = s.tint;
      ctx.globalAlpha = Math.min(0.95, 0.35 + p.scale * 1.4);
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();

      if (this.ship.turboTimer > 0 && p.scale > 0.35) {
        ctx.strokeStyle = s.tint;
        ctx.lineWidth = r * 0.8;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(cx + (p.x - cx) * 1.06, cy + (p.y - cy) * 1.06);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // Comètes lointaines
    for (const cm of this.comets) {
      const p = projectRaw3D(cm.x + shiftX * 5, cm.y + shiftY * 5, cm.z, cx, cy);
      ctx.save();
      const tailGrad = ctx.createLinearGradient(p.x, p.y, p.x - 44, p.y - 12);
      tailGrad.addColorStop(0, 'rgba(186, 230, 253, 0.85)');
      tailGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.strokeStyle = tailGrad;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - 44, p.y - 12);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Station orbitale en rotation
    const stX = w * 0.18 + shiftX;
    const stY = h * 0.19 + shiftY;
    ctx.save();
    ctx.translate(stX, stY);
    ctx.rotate(this.orbitalStationAngle);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.38)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 28, 11, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(0, 24);
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Silhouettes de croiseurs lointains
    for (const cr of this.cruiserSilhouettes) {
      const p = projectRaw3D(cr.x + shiftX * 6, cr.y + shiftY * 4, cr.z, cx, cy);
      const sc = cr.scale * p.scale * 90;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-sc * 1.4, 0);
      ctx.lineTo(-sc * 0.4, -sc * 0.28);
      ctx.lineTo(sc * 1.2, -sc * 0.1);
      ctx.lineTo(sc * 1.4, sc * 0.14);
      ctx.lineTo(-sc * 1.2, sc * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-sc * 1.32, -2, 3, 4);
      ctx.restore();
    }
  }

  renderCanyonEnvironment3D(ctx, cx, cy, biome) {
    const groundY = 235;
    const floorW = 360;
    const outerWallW = 580;
    const wallTopY = -210;
    const segLen = 150;
    const totalSegs = Math.ceil(Z_FAR / segLen) + 1;

    for (let i = totalSegs; i >= 0; i--) {
      const z1 = Math.max(75, i * segLen - this.gridOffset);
      const z2 = (i + 1) * segLen - this.gridOffset;
      if (z2 <= 75) continue;

      const isEven = (i % 2 === 0);

      const p1L = this.projectTrack3D(-floorW, groundY, z1, cx, cy);
      const p1R = this.projectTrack3D(floorW, groundY, z1, cx, cy);
      const p2R = this.projectTrack3D(floorW, groundY, z2, cx, cy);
      const p2L = this.projectTrack3D(-floorW, groundY, z2, cx, cy);

      // Sol principal du canyon
      ctx.fillStyle = isEven ? biome.floorA : biome.floorB;
      ctx.beginPath();
      ctx.moveTo(p1L.x, p1L.y);
      ctx.lineTo(p1R.x, p1R.y);
      ctx.lineTo(p2R.x, p2R.y);
      ctx.lineTo(p2L.x, p2L.y);
      ctx.closePath();
      ctx.fill();

      const p1CL = this.projectTrack3D(-110, groundY, z1, cx, cy);
      const p1CR = this.projectTrack3D(110, groundY, z1, cx, cy);
      const p2CR = this.projectTrack3D(110, groundY, z2, cx, cy);
      const p2CL = this.projectTrack3D(-110, groundY, z2, cx, cy);

      // Bande centrale lumineuse du couloir de vol
      ctx.fillStyle = isEven ? biome.laneA : biome.laneB;
      ctx.beginPath();
      ctx.moveTo(p1CL.x, p1CL.y);
      ctx.lineTo(p1CR.x, p1CR.y);
      ctx.lineTo(p2CR.x, p2CR.y);
      ctx.lineTo(p2CL.x, p2CL.y);
      ctx.closePath();
      ctx.fill();

      // Parois latérales du canyon 3D
      const p1WallL = this.projectTrack3D(-outerWallW, wallTopY, z1, cx, cy);
      const p2WallL = this.projectTrack3D(-outerWallW, wallTopY, z2, cx, cy);
      const p1WallR = this.projectTrack3D(outerWallW, wallTopY, z1, cx, cy);
      const p2WallR = this.projectTrack3D(outerWallW, wallTopY, z2, cx, cy);

      ctx.fillStyle = isEven ? biome.wallA : biome.wallB;
      ctx.beginPath();
      ctx.moveTo(p1L.x, p1L.y);
      ctx.lineTo(p1WallL.x, p1WallL.y);
      ctx.lineTo(p2WallL.x, p2WallL.y);
      ctx.lineTo(p2L.x, p2L.y);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(p1R.x, p1R.y);
      ctx.lineTo(p1WallR.x, p1WallR.y);
      ctx.lineTo(p2WallR.x, p2WallR.y);
      ctx.lineTo(p2R.x, p2R.y);
      ctx.closePath();
      ctx.fill();

      // Rails énergétiques bordant la piste
      ctx.strokeStyle = isEven ? biome.railA : biome.railB;
      ctx.lineWidth = Math.max(1.2, 3 * p1L.scale);
      ctx.beginPath();
      ctx.moveTo(p1L.x, p1L.y);
      ctx.lineTo(p2L.x, p2L.y);
      ctx.moveTo(p1R.x, p1R.y);
      ctx.lineTo(p2R.x, p2R.y);
      ctx.stroke();
    }

    // Arches orbitales traversant le canyon
    for (const az of [...this.orbitalArches].sort((a, b) => b - a)) {
      const bL = this.projectTrack3D(-floorW, groundY, az, cx, cy);
      const tL = this.projectTrack3D(-floorW + 30, -255, az, cx, cy);
      const tR = this.projectTrack3D(floorW - 30, -255, az, cx, cy);
      const bR = this.projectTrack3D(floorW, groundY, az, cx, cy);

      ctx.save();
      ctx.strokeStyle = biome.archStroke;
      ctx.lineWidth = Math.max(2, 10 * bL.scale);
      ctx.beginPath();
      ctx.moveTo(bL.x, bL.y);
      ctx.lineTo(tL.x, tL.y);
      ctx.lineTo(tR.x, tR.y);
      ctx.lineTo(bR.x, bR.y);
      ctx.stroke();
      ctx.restore();
    }

    // Reliefs 3D latéraux spécifiques au biome (Cratères/Pics volcaniques, Cristaux de glace, Tours néon, Astéroïdes ou Monolithes)
    for (const cp of [...this.canyonPillars].sort((a, b) => b.z - a.z)) {
      const baseX = cp.side * (floorW + 38 + cp.distOffset);
      const baseY = groundY;
      const topY = groundY - cp.h;
      const pBase = this.projectTrack3D(baseX, baseY, cp.z, cx, cy);
      const pTop = this.projectTrack3D(baseX, topY, cp.z, cx, cy);
      const halfW = cp.w * 0.5 * pBase.scale;

      ctx.save();
      if (cp.kind === 'monolith') {
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = biome.railA;
        ctx.lineWidth = 1.4;
        ctx.fillRect(pTop.x - halfW * 0.55, pTop.y, halfW * 1.1, pBase.y - pTop.y);
        ctx.strokeRect(pTop.x - halfW * 0.55, pTop.y, halfW * 1.1, pBase.y - pTop.y);
      } else if (biome.propKind === 'volcano') {
        ctx.fillStyle = biome.propA;
        ctx.beginPath();
        ctx.moveTo(pBase.x - halfW, pBase.y);
        ctx.lineTo(pTop.x - halfW * 0.25, pTop.y);
        ctx.lineTo(pTop.x + halfW * 0.25, pTop.y);
        ctx.lineTo(pBase.x + halfW, pBase.y);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(pTop.x, pTop.y, Math.max(2, halfW * 0.24), 0, Math.PI * 2);
        ctx.fill();
      } else if (biome.propKind === 'crystal') {
        ctx.fillStyle = biome.propA;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.moveTo(pBase.x - halfW * 0.7, pBase.y);
        ctx.lineTo(pTop.x, pTop.y);
        ctx.lineTo(pBase.x + halfW * 0.7, pBase.y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      } else if (biome.propKind === 'tower') {
        ctx.fillStyle = biome.propA;
        ctx.fillRect(pTop.x - halfW * 0.75, pTop.y, halfW * 1.5, pBase.y - pTop.y);
        ctx.strokeStyle = biome.railA;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(pTop.x - halfW * 0.75, pTop.y, halfW * 1.5, pBase.y - pTop.y);
      } else {
        // Astéroïdes flottants
        const midY = (pBase.y + pTop.y) * 0.5;
        const rad = Math.max(6, halfW * 0.75);
        ctx.fillStyle = biome.propA;
        ctx.strokeStyle = biome.railA;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + cp.z * 0.002;
          const rr = rad * (k % 2 === 0 ? 1 : 0.78);
          const vx = pBase.x + Math.cos(ang) * rr;
          const vy = midY + Math.sin(ang) * rr;
          if (k === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  renderGate3D(ctx, cx, cy) {
    const gz = this.activeGate.z;
    const halfPortalW = 84;
    const topY = -125;
    const botY = 185;

    // Identifier le portail vers lequel le chasseur Aigle-X se dirige
    let alignedIdx = 1;
    let bestDx = Infinity;
    this.activeGate.portals.forEach((p, idx) => {
      const d = Math.abs(this.ship.x - p.laneX);
      if (d < bestDx) {
        bestDx = d;
        alignedIdx = idx;
      }
    });

    // Traverse supérieure reliant les 3 portails
    const beamL = this.projectTrack3D(-295, topY - 12, gz, cx, cy);
    const beamR = this.projectTrack3D(295, topY - 12, gz, cx, cy);
    ctx.save();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
    ctx.lineWidth = Math.max(3, 12 * beamL.scale);
    ctx.beginPath();
    ctx.moveTo(beamL.x, beamL.y);
    ctx.lineTo(beamR.x, beamR.y);
    ctx.stroke();

    this.activeGate.portals.forEach((portal, idx) => {
      const isAligned = idx === alignedIdx;
      const pTL = this.projectTrack3D(portal.laneX - halfPortalW, topY, gz, cx, cy);
      const pTR = this.projectTrack3D(portal.laneX + halfPortalW, topY, gz, cx, cy);
      const pBR = this.projectTrack3D(portal.laneX + halfPortalW, botY, gz, cx, cy);
      const pBL = this.projectTrack3D(portal.laneX - halfPortalW, botY, gz, cx, cy);
      const pMid = this.projectTrack3D(portal.laneX, (topY + botY) * 0.45, gz, cx, cy);

      // Champ énergétique du portail
      ctx.fillStyle = isAligned
        ? 'rgba(251, 191, 36, 0.34)'
        : 'rgba(14, 116, 144, 0.24)';
      ctx.beginPath();
      ctx.moveTo(pTL.x, pTL.y);
      ctx.lineTo(pTR.x, pTR.y);
      ctx.lineTo(pBR.x, pBR.y);
      ctx.lineTo(pBL.x, pBL.y);
      ctx.closePath();
      ctx.fill();

      // Pylônes latéraux du portail
      ctx.strokeStyle = isAligned ? '#fde047' : '#38bdf8';
      ctx.lineWidth = Math.max(2.5, 9 * pMid.scale);
      ctx.beginPath();
      ctx.moveTo(pBL.x, pBL.y);
      ctx.lineTo(pTL.x, pTL.y);
      ctx.lineTo(pTR.x, pTR.y);
      ctx.lineTo(pBR.x, pBR.y);
      ctx.stroke();

      // Cartouche numérique du portail
      const fontSize = Math.max(15, Math.min(38, Math.round(52 * pMid.scale)));
      const boxW = Math.max(48, fontSize * 2.3);
      const boxH = Math.max(28, fontSize * 1.38);

      ctx.fillStyle = isAligned ? 'rgba(120, 53, 15, 0.94)' : 'rgba(6, 13, 32, 0.92)';
      ctx.strokeStyle = isAligned ? '#fef08a' : '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(pMid.x - boxW * 0.5, pMid.y - boxH * 0.5, boxW, boxH, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = `950 ${fontSize}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(portal.label, pMid.x, pMid.y + 1);
    });

    ctx.restore();
  }

  renderBonusCapsules3D(ctx, cx, cy) {
    for (const cap of this.bonusCapsules) {
      const p = this.projectTrack3D(cap.x, cap.y, cap.z, cx, cy);
      const r = Math.max(12, 34 * p.scale);
      const col = cap.kind === 'triple' ? '#fb7185' : cap.kind === 'magnet' ? '#38bdf8' : '#c4b5fd';
      const icon = cap.kind === 'triple' ? '×3' : cap.kind === 'magnet' ? '🧲' : '⏳';

      ctx.save();
      ctx.translate(p.x, p.y);

      // Anneau orbital tournant
      ctx.save();
      ctx.rotate(cap.rot);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.rect(-r * 0.85, -r * 0.85, r * 1.7, r * 1.7);
      ctx.stroke();
      ctx.restore();

      // Sphère centrale
      ctx.fillStyle = 'rgba(6, 13, 32, 0.92)';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.font = `950 ${Math.max(11, Math.round(r * 0.75))}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(icon, 0, 1);

      ctx.restore();
    }
  }

  renderEnemies3D(ctx, cx, cy) {
    const sorted = [...this.enemies]
      .filter(e => e.alive)
      .sort((a, b) => b.z - a.z);

    for (const en of sorted) {
      const bend = this.getTrackOffsetAtZ(en.z);
      const worldPos = {
        x: en.x + bend.dx,
        y: en.y + bend.dy,
        z: en.z
      };

      let mesh = VIPER_MESH;
      let modelScale = 1.05;
      if (en.shipClass === 'dreadnought') {
        mesh = DREADNOUGHT_MESH;
        modelScale = 1.25;
      } else if (en.shipClass === 'frigate') {
        mesh = FRIGATE_MESH;
        modelScale = 1.08;
      } else if (en.shipClass === 'striker') {
        mesh = STRIKER_MESH;
        modelScale = 1.0;
      } else if (en.shipClass === 'hornet') {
        mesh = HORNET_MESH;
        modelScale = 1.05;
      }

      const rot = {
        pitch: en.warpingOut ? -0.65 : Math.cos(en.phase * 0.9) * 0.08,
        yaw: Math.sin(en.phase * 0.7) * 0.14,
        roll: Math.sin(en.phase * 1.2) * 0.24
      };

      const pCenter = projectRaw3D(worldPos.x, worldPos.y, worldPos.z, cx, cy);

      // Halo réacteur arrière
      ctx.save();
      const engR = Math.max(4, 18 * pCenter.scale);
      const engGrad = ctx.createRadialGradient(pCenter.x, pCenter.y, 1, pCenter.x, pCenter.y, engR * 1.6);
      engGrad.addColorStop(0, 'rgba(251, 146, 60, 0.9)');
      engGrad.addColorStop(1, 'rgba(244, 63, 94, 0)');
      ctx.fillStyle = engGrad;
      ctx.beginPath();
      ctx.arc(pCenter.x, pCenter.y, engR * 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Maillage 3D polygonal plein ombré
      drawPolygonalMesh(ctx, mesh, worldPos, rot, modelScale, cx, cy, this.lightDir, 'rgba(15, 23, 42, 0.55)');

      // Bouclier déflecteur rouge en cas d'erreur de tir
      if (en.shieldFlash > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.85, en.shieldFlash * 1.5);
        ctx.strokeStyle = '#f43f5e';
        ctx.fillStyle = 'rgba(244, 63, 94, 0.24)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(pCenter.x, pCenter.y, Math.max(22, 68 * pCenter.scale), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Télégraphie visuelle avant un tir ennemi
      if (en.canShoot && !en.warpingOut && en.fireCooldown < 0.6 && en.z > 580) {
        const chargeR = Math.max(5, 16 * pCenter.scale);
        ctx.save();
        ctx.fillStyle = '#fb7185';
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(pCenter.x, pCenter.y - chargeR * 0.4, chargeR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Équerres de verrouillage lorsque l'Aigle-X est aligné
      const isLocked = en.id === this.lockedEnemyId && !en.warpingOut;
      if (isLocked) {
        const br = Math.max(24, 62 * pCenter.scale);
        const len = br * 0.36;
        ctx.save();
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        // Haut gauche
        ctx.moveTo(pCenter.x - br, pCenter.y - br + len);
        ctx.lineTo(pCenter.x - br, pCenter.y - br);
        ctx.lineTo(pCenter.x - br + len, pCenter.y - br);
        // Haut droit
        ctx.moveTo(pCenter.x + br - len, pCenter.y - br);
        ctx.lineTo(pCenter.x + br, pCenter.y - br);
        ctx.lineTo(pCenter.x + br, pCenter.y - br + len);
        // Bas droit
        ctx.moveTo(pCenter.x + br, pCenter.y + br - len);
        ctx.lineTo(pCenter.x + br, pCenter.y + br);
        ctx.lineTo(pCenter.x + br - len, pCenter.y + br);
        // Bas gauche
        ctx.moveTo(pCenter.x - br + len, pCenter.y + br);
        ctx.lineTo(pCenter.x - br, pCenter.y + br);
        ctx.lineTo(pCenter.x - br, pCenter.y + br - len);
        ctx.stroke();
        ctx.restore();
      }

      // Étiquette holographique de multiplication au-dessus du vaisseau
      if (!en.warpingOut) {
        const fontSize = Math.max(13, Math.min(24, Math.round(30 * pCenter.scale)));
        const labelY = pCenter.y - Math.max(22, 46 * pCenter.scale);
        const padX = 10;
        ctx.save();
        ctx.font = `950 ${fontSize}px system-ui, -apple-system, sans-serif`;
        const textW = ctx.measureText(en.label).width;
        const pillW = textW + padX * 2;
        const pillH = fontSize + 10;

        ctx.fillStyle = isLocked ? 'rgba(6, 78, 59, 0.94)' : 'rgba(4, 10, 26, 0.92)';
        ctx.strokeStyle = isLocked ? '#34d399' : (en.canShoot ? '#fb7185' : '#38bdf8');
        ctx.lineWidth = isLocked ? 2.4 : 1.6;
        ctx.beginPath();
        ctx.roundRect(pCenter.x - pillW * 0.5, labelY - pillH * 0.5, pillW, pillH, 999);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(en.label, pCenter.x, labelY + 0.5);
        ctx.restore();
      }
    }
  }

  renderEnemyShots3D(ctx, cx, cy) {
    for (const es of this.enemyShots) {
      const pHead = this.projectTrack3D(es.x, es.y, es.z, cx, cy);
      const pTail = this.projectTrack3D(es.x - es.vx * 0.08, es.y - es.vy * 0.08, es.z + 90, cx, cy);
      const pulseScale = 1 + Math.sin(es.pulse) * 0.16;
      const r = Math.max(6, 20 * pHead.scale * pulseScale);

      ctx.save();
      // Traînée plasma
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.65)';
      ctx.lineWidth = Math.max(3, r * 0.85);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pHead.x, pHead.y);
      ctx.lineTo(pTail.x, pTail.y);
      ctx.stroke();

      // Halo externe
      const grad = ctx.createRadialGradient(pHead.x, pHead.y, r * 0.15, pHead.x, pHead.y, r * 1.6);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, '#fb7185');
      grad.addColorStop(0.75, 'rgba(225, 29, 72, 0.65)');
      grad.addColorStop(1, 'rgba(225, 29, 72, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pHead.x, pHead.y, r * 1.6, 0, Math.PI * 2);
      ctx.fill();

      // Anneau de contraste
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(pHead.x, pHead.y, r * 0.85, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  /* Triple réticule projeté en perspective 3D dans la continuité devant le nez de l'Aigle-X */
  renderPerspectiveTripleReticle(ctx, cx, cy) {
    const zPlanes = [660, 1240, 1860];
    const hasLock = this.lockedEnemyId !== null;
    const baseColor = hasLock ? '#34d399' : '#38bdf8';

    ctx.save();
    const points = zPlanes.map(z => this.projectTrack3D(this.ship.x, this.ship.y, z, cx, cy));

    // Ligne de visée perspective reliant les 3 réticules
    ctx.strokeStyle = hasLock ? 'rgba(52, 211, 153, 0.32)' : 'rgba(56, 189, 248, 0.24)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    ctx.lineTo(points[1].x, points[1].y);
    ctx.lineTo(points[2].x, points[2].y);
    ctx.stroke();
    ctx.setLineDash([]);

    points.forEach((pt, idx) => {
      const half = Math.max(9, (26 - idx * 6) * (0.75 + pt.scale * 0.55));
      ctx.strokeStyle = baseColor;
      ctx.lineWidth = idx === 0 ? 2.2 : 1.5;
      ctx.globalAlpha = 0.92 - idx * 0.18;

      // Losange de visée 3D
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y - half);
      ctx.lineTo(pt.x + half, pt.y);
      ctx.lineTo(pt.x, pt.y + half);
      ctx.lineTo(pt.x - half, pt.y);
      ctx.closePath();
      ctx.stroke();

      // Point central
      ctx.fillStyle = hasLock ? '#fde047' : '#ffffff';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, idx === 0 ? 2.6 : 1.8, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  renderPlayerAigleX3D(ctx, cx, cy) {
    const barrelSpin = this.ship.barrelTimer > 0
      ? (1 - this.ship.barrelTimer / 0.58) * Math.PI * 2
      : 0;

    const rot = {
      pitch: this.ship.pitch,
      yaw: this.ship.yaw,
      roll: this.ship.roll + barrelSpin
    };

    const worldPos = {
      x: this.ship.x,
      y: this.ship.y,
      z: Z_SHIP
    };

    // Tuyères & flammes des réacteurs de l'Aigle-X
    const pRear = projectRaw3D(this.ship.x, this.ship.y - 2, Z_SHIP - 26, cx, cy);
    const turbo = this.ship.turboTimer > 0;
    const flameR = (turbo ? 34 : 20) + Math.sin(this.trackTime * 45) * 4;

    ctx.save();
    for (const offsetX of [-18, 18]) {
      const grad = ctx.createRadialGradient(
        pRear.x + offsetX,
        pRear.y,
        2,
        pRear.x + offsetX,
        pRear.y + 6,
        flameR
      );
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, turbo ? '#fde047' : '#38bdf8');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pRear.x + offsetX, pRear.y + 4, flameR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Rendu 3D polygonal de l'Aigle-X
    drawPolygonalMesh(ctx, AIGLE_X_MESH, worldPos, rot, 1.0, cx, cy, this.lightDir, 'rgba(15, 23, 42, 0.45)');

    // Bulle de déviation énergétique pendant le Tonneau
    if (this.ship.barrelTimer > 0) {
      const pShip = projectRaw3D(this.ship.x, this.ship.y, Z_SHIP, cx, cy);
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(pShip.x, pShip.y, 130, 56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  startLoop() {
    const step = (timestamp) => {
      if (!this.lastTimestamp) this.lastTimestamp = timestamp;
      const dt = Math.min(0.05, Math.max(0.001, (timestamp - this.lastTimestamp) / 1000));
      this.lastTimestamp = timestamp;

      this.update(dt);
      this.render();
      if (!this.arrete) this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }
}


  

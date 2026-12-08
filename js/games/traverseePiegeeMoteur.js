// LA TRAVERSÉE PIÉGÉE — le jeu de Rémy, porté tel quel.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 8 décembre (remarque 113), en joignant trois pages : « 3 jeux que
// j'aimerai intégrer ». Celle-ci est la première intégrée. Ce fichier est SA
// page : ses styles, son gabarit et son script, dans l'ordre, avec ses
// commentaires. Le pont vers le logiciel est dans traverseePiegee.js ; les
// règles mathématiques, corrigées et éprouvées, dans traverseePiegeeRegles.js.
//
// CE QUI A CHANGÉ PAR RAPPORT À SA PAGE, ET POURQUOI — rien d'autre n'a bougé :
//
//   · LE JEU VIT DANS UNE RACINE D'OMBRE, pas dans la fenêtre. Ses styles
//     posaient `*`, `html, body` et des classes que le logiciel emploie déjà
//     (`.card`, `.overlay`, `.badge`, `.icon-btn`) : dans l'ombre, ils ne
//     sortent pas. `:root` devient `:host`, `100dvh` devient la hauteur de la
//     boîte, et la taille du canevas se prend sur la boîte (ResizeObserver),
//     non sur la fenêtre.
//   · TOUT S'ARRÊTE EN QUITTANT : la boucle (sa page la relançait sans fin,
//     même au menu), l'écoute du clavier sur la fenêtre, le son, les minuteurs.
//     Voir `arreter()`. Le clavier n'est écouté que quand le jeu est à
//     l'écran, et jamais quand on tape dans un champ du logiciel.
//   · PAS D'ATTENTE DE `onload` : un module arrive après le chargement.
//   · LE STOCKAGE PEUT ÊTRE REFUSÉ (navigation privée, données bloquées) : sa
//     page tombait dès la première ligne. `lire` et `ecrire` se taisent.
//   · LES FRACTIONS S'EMPILENT ET LE MOINS EST LE VRAI MOINS, sur les radeaux
//     comme dans le bandeau, la pause et l'écran de fin (Rémy, remarque 115 :
//     « 3. Oui »). Les radeaux sont DESSINÉS : `dessinerExpression` empile ce
//     que `morceauxEnColonnes` (js/core/maths/fractionColonne.js) reconnaît
//     comme fraction — la même règle que tout le logiciel.
//   · « 7.0s » s'écrit « 7,0 s ».
//   · TROIS DÉFAUTS VUS EN LISANT : le badge « NOUVEAU RECORD » restait
//     toujours affiché (seule `.overlay.hidden` cachait quelque chose : une
//     règle `.hidden` générale) ; le bonus éclair se dessinait en aimant ; et
//     la chute citait parfois un ANCIEN piège, esquivé bien plus tôt (il
//     s'oublie maintenant à chaque atterrissage réussi).
//   · LA SÉANCE PEUT IMPOSER LE NIVEAU ET LE RYTHME (`options.niveau`,
//     `options.mode`) : les boutons correspondants disparaissent du menu, et
//     le choix imposé ne remplace pas celui que l'élève garde chez lui.
//   · UN PALIER ATTEINT REMONTE au logiciel (`options.surPalier`) ; rien
//     d'autre — Rémy, remarque 115 : « 4. Pas de carnet ».

import { afficherEnColonnes, morceauxEnColonnes } from '../core/maths/fractionColonne.js';
import { NOTIONS_TP, tirerUneRegle, ecrireMoins } from './traverseePiegeeRegles.js';

/** Ses styles. (Sans accent grave dans ce gabarit : il fermerait la chaîne.) */
export const STYLE_TRAVERSEE = `
    :host {
      --bg-deep: #050814;
      --bg-panel: rgba(11, 18, 38, 0.94);
      --border-neon: rgba(56, 189, 248, 0.35);
      --cyan: #22d3ee;
      --emerald: #10b981;
      --amber: #f59e0b;
      --rose: #f43f5e;
      --violet: #a855f7;
      --text-main: #f8fafc;
      --text-dim: #94a3b8;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-tap-highlight-color: transparent;
      user-select: none;
      -webkit-user-select: none;
    }

    :host {
      display: block;
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: var(--bg-deep);
      color: var(--text-main);
      font-family: 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, Roboto, sans-serif;
      touch-action: none;
    }

    #app {
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    /* BANDEAU SUPÉRIEUR PERMANENT (HUD) */
    #hud {
      position: relative;
      z-index: 20;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: max(8px, env(safe-area-inset-top)) 12px 8px 12px;
      background: linear-gradient(180deg, rgba(6, 11, 26, 0.96) 0%, rgba(9, 16, 36, 0.9) 100%);
      border-bottom: 1px solid var(--border-neon);
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.55);
      flex-shrink: 0;
    }

    .hud-left, .hud-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 9px;
      border-radius: 8px;
      background: rgba(15, 23, 42, 0.85);
      border: 1px solid rgba(148, 163, 184, 0.22);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.3px;
      white-space: nowrap;
    }

    .badge-sector {
      border-color: rgba(34, 211, 238, 0.4);
      color: var(--cyan);
    }

    .badge-biome {
      color: #cbd5e1;
      font-weight: 600;
    }

    #rule-banner {
      flex: 1;
      min-width: 0;
      max-width: 490px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 6px 14px;
      border-radius: 12px;
      background: linear-gradient(135deg, rgba(14, 116, 144, 0.38), rgba(16, 185, 129, 0.24));
      border: 1.5px solid var(--cyan);
      box-shadow: 0 0 16px rgba(34, 211, 238, 0.25), inset 0 0 12px rgba(34, 211, 238, 0.12);
      text-align: center;
      transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
    }

    #rule-banner.rule-flash {
      transform: scale(1.06);
      border-color: #fde047;
      box-shadow: 0 0 26px rgba(250, 204, 21, 0.7);
    }

    .rule-tag {
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.9px;
      color: var(--cyan);
      background: rgba(6, 182, 212, 0.18);
      padding: 2px 6px;
      border-radius: 5px;
      flex-shrink: 0;
    }

    #rule-text {
      font-size: clamp(13px, 2.4vw, 17px);
      font-weight: 800;
      color: #ffffff;
      text-shadow: 0 1px 6px rgba(0, 0, 0, 0.65);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .stat-box {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      line-height: 1.1;
    }

    .stat-label {
      font-size: 9px;
      text-transform: uppercase;
      letter-spacing: 0.7px;
      color: var(--text-dim);
      font-weight: 700;
    }

    .stat-val {
      font-size: 15px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      color: #fff;
    }

    #combo-pill {
      padding: 4px 8px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 900;
      background: rgba(16, 185, 129, 0.18);
      border: 1px solid rgba(16, 185, 129, 0.5);
      color: #34d399;
      font-variant-numeric: tabular-nums;
      transition: transform 0.15s ease;
    }

    #combo-pill.boosted {
      background: rgba(245, 158, 11, 0.25);
      border-color: #fbbf24;
      color: #fde047;
    }

    .icon-btn {
      width: 34px;
      height: 34px;
      border-radius: 9px;
      border: 1px solid rgba(148, 163, 184, 0.28);
      background: rgba(15, 23, 42, 0.85);
      color: #e2e8f0;
      font-size: 15px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 0.15s, border-color 0.15s, transform 0.1s;
    }

    /* LES SURVOLS, SOUS (hover: hover) — règle du logiciel : au doigt, un
       survol reste collé après le toucher. Même chose plus bas. */
    @media (hover: hover) {
      .icon-btn:hover {
        background: rgba(30, 41, 59, 0.95);
        border-color: var(--cyan);
      }
    }

    .icon-btn:active {
      transform: scale(0.93);
    }

    /* BARRE DES BONUS ACTIFS */
    #bonus-strip {
      position: absolute;
      top: 56px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 15;
      display: flex;
      gap: 8px;
      pointer-events: none;
    }

    .bonus-chip {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 800;
      background: rgba(9, 15, 34, 0.92);
      border: 1px solid rgba(255, 255, 255, 0.25);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.45);
      backdrop-filter: blur(4px);
    }

    .bonus-chip.shield { border-color: #38bdf8; color: #7dd3fc; }
    .bonus-chip.slow { border-color: #818cf8; color: #c7d2fe; }
    .bonus-chip.magnet { border-color: #f472b6; color: #fbcfe8; }
    .bonus-chip.turbo { border-color: #facc15; color: #fef08a; }

    /* ANNONCE NON BLOQUANTE DE SECTEUR */
    #sector-toast {
      position: absolute;
      top: 90px;
      left: 50%;
      transform: translateX(-50%) translateY(-10px);
      z-index: 16;
      pointer-events: none;
      opacity: 0;
      padding: 6px 16px;
      border-radius: 999px;
      background: rgba(8, 15, 34, 0.92);
      border: 1.5px solid #fde047;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.55), 0 0 18px rgba(250, 204, 21, 0.3);
      color: #fef08a;
      font-size: 12.5px;
      font-weight: 900;
      letter-spacing: 0.5px;
      white-space: nowrap;
      transition: opacity 0.25s ease, transform 0.25s ease;
    }

    #sector-toast.show {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }

    /* ZONE DE JEU (CANVAS) */
    #stage {
      position: relative;
      flex: 1;
      width: 100%;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }

    /* PAVÉ DIRECTIONNEL TACTILE DISCRET */
    #dpad {
      position: absolute;
      right: max(14px, env(safe-area-inset-right));
      bottom: max(14px, env(safe-area-inset-bottom));
      z-index: 18;
      display: grid;
      grid-template-columns: repeat(3, 44px);
      grid-template-rows: repeat(3, 44px);
      gap: 4px;
      opacity: 0.65;
      transition: opacity 0.2s;
    }

    #dpad:active {
      opacity: 0.96;
    }
    @media (hover: hover) {
      #dpad:hover { opacity: 0.96; }
    }

    .pad-btn {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      border: 1px solid rgba(56, 189, 248, 0.42);
      background: rgba(10, 18, 40, 0.74);
      color: #e0f2fe;
      font-size: 17px;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      backdrop-filter: blur(4px);
    }

    .pad-btn:active {
      background: rgba(34, 211, 238, 0.35);
      border-color: #22d3ee;
      transform: scale(0.92);
    }

    .pad-up { grid-column: 2; grid-row: 1; }
    .pad-left { grid-column: 1; grid-row: 2; }
    .pad-right { grid-column: 3; grid-row: 2; }
    .pad-down { grid-column: 2; grid-row: 3; }

    @media (pointer: fine) and (min-width: 900px) {
      #dpad {
        opacity: 0.34;
      }
    }

    /* ÉCRANS SUPERPOSÉS (ACCUEIL / PAUSE / FIN DE PARTIE) */
    .overlay {
      position: absolute;
      inset: 0;
      z-index: 30;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      background: rgba(4, 8, 20, 0.78);
      backdrop-filter: blur(7px);
      transition: opacity 0.2s ease;
    }

    .overlay.hidden {
      display: none;
    }

    .card {
      width: 100%;
      max-width: 440px;
      background: var(--bg-panel);
      border: 1.5px solid rgba(34, 211, 238, 0.45);
      border-radius: 20px;
      padding: 22px 20px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.75), 0 0 30px rgba(34, 211, 238, 0.16);
      text-align: center;
    }

    .game-title {
      font-size: clamp(24px, 5vw, 31px);
      font-weight: 900;
      letter-spacing: 0.6px;
      background: linear-gradient(90deg, #38bdf8, #34d399, #fde047);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 6px;
    }

    .subtitle {
      font-size: 13.5px;
      color: #cbd5e1;
      line-height: 1.4;
      margin-bottom: 16px;
    }

    .grade-label {
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: var(--cyan);
      margin-bottom: 8px;
    }

    .grade-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
      margin-bottom: 16px;
    }

    .grade-btn {
      padding: 10px 4px;
      border-radius: 12px;
      border: 1.5px solid rgba(148, 163, 184, 0.28);
      background: rgba(15, 23, 42, 0.85);
      color: #e2e8f0;
      font-size: 15px;
      font-weight: 800;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    @media (hover: hover) {
      .grade-btn:hover {
        border-color: rgba(34, 211, 238, 0.65);
      }
    }

    .grade-btn.active {
      background: linear-gradient(135deg, rgba(14, 116, 144, 0.55), rgba(16, 185, 129, 0.35));
      border-color: var(--cyan);
      color: #fff;
      box-shadow: 0 0 15px rgba(34, 211, 238, 0.35);
      transform: translateY(-1px);
    }

    .mode-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
      margin-bottom: 12px;
    }

    .mode-btn {
      padding: 8px 10px;
      border-radius: 11px;
      border: 1.5px solid rgba(148, 163, 184, 0.28);
      background: rgba(15, 23, 42, 0.85);
      color: #cbd5e1;
      font-size: 12.5px;
      font-weight: 800;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .mode-btn.active {
      background: linear-gradient(135deg, rgba(168, 85, 247, 0.35), rgba(34, 211, 238, 0.28));
      border-color: #c084fc;
      color: #fff;
      box-shadow: 0 0 14px rgba(192, 132, 252, 0.3);
    }

    .toggle-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 9px 12px;
      border-radius: 11px;
      border: 1.5px solid rgba(148, 163, 184, 0.28);
      background: rgba(15, 23, 42, 0.85);
      margin-bottom: 12px;
      cursor: pointer;
      transition: border-color 0.15s ease, background 0.15s ease;
    }

    .toggle-row.active {
      border-color: var(--cyan);
      background: rgba(14, 116, 144, 0.22);
    }

    .toggle-label {
      font-size: 12.5px;
      font-weight: 800;
      color: #f1f5f9;
      text-align: left;
    }

    .toggle-pill {
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 900;
      background: rgba(51, 65, 85, 0.9);
      color: #94a3b8;
    }

    .toggle-row.active .toggle-pill {
      background: rgba(34, 211, 238, 0.25);
      color: #67e8f9;
    }

    .topic-select {
      width: 100%;
      padding: 9px 12px;
      border-radius: 11px;
      border: 1.5px solid rgba(148, 163, 184, 0.3);
      background: rgba(15, 23, 42, 0.92);
      color: #f8fafc;
      font-size: 13px;
      font-weight: 700;
      margin-bottom: 14px;
      outline: none;
      cursor: pointer;
    }

    .topic-select:focus {
      border-color: var(--cyan);
    }

    .primary-btn {
      width: 100%;
      padding: 13px 18px;
      border-radius: 14px;
      border: none;
      background: linear-gradient(135deg, #06b6d4, #10b981);
      color: #03131a;
      font-size: 16px;
      font-weight: 900;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(16, 185, 129, 0.38);
      transition: transform 0.12s ease, filter 0.15s ease;
    }

    @media (hover: hover) {
      .primary-btn:hover {
        filter: brightness(1.08);
      }
    }

    .primary-btn:active {
      transform: scale(0.97);
    }

    .legend-row {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 14px;
      padding-top: 12px;
      border-top: 1px solid rgba(148, 163, 184, 0.18);
      font-size: 11.5px;
      color: #cbd5e1;
    }

    .legend-item {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: rgba(15, 23, 42, 0.7);
      padding: 3px 8px;
      border-radius: 7px;
    }

    .record-line {
      margin-top: 10px;
      font-size: 12.5px;
      font-weight: 700;
      color: #fbbf24;
    }

    .reason-box {
      background: rgba(244, 63, 94, 0.14);
      border: 1px solid rgba(244, 63, 94, 0.45);
      color: #fecdd3;
      border-radius: 11px;
      padding: 9px 12px;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 14px;
      line-height: 1.35;
    }

    .summary-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin-bottom: 16px;
    }

    .sum-cell {
      background: rgba(15, 23, 42, 0.85);
      border: 1px solid rgba(148, 163, 184, 0.22);
      border-radius: 11px;
      padding: 8px 6px;
    }

    .sum-cell .k {
      font-size: 10px;
      text-transform: uppercase;
      color: var(--text-dim);
      font-weight: 700;
    }

    .sum-cell .v {
      font-size: 17px;
      font-weight: 900;
      color: #fff;
      margin-top: 2px;
    }

    .new-record-badge {
      display: inline-block;
      background: linear-gradient(90deg, #f59e0b, #fde047);
      color: #1e1b04;
      font-size: 11px;
      font-weight: 900;
      padding: 3px 10px;
      border-radius: 999px;
      margin-bottom: 10px;
      letter-spacing: 0.6px;
    }

    @media (max-width: 600px) {
      .badge-biome, .rule-tag {
        display: none;
      }
      #hud {
        padding: max(6px, env(safe-area-inset-top)) 8px 6px 8px;
        gap: 6px;
      }
      #rule-banner {
        padding: 5px 9px;
      }
    }

    /* ── CE QUE LE LOGICIEL AJOUTE (voir l'en-tête de traverseePiegeeMoteur.js) ── */
    .hidden { display: none !important; }
    .fraction { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; line-height: 1.05; }
    .fraction-num { padding: 0 .2em; }
    .fraction-den { padding: 0 .2em; border-top: 2px solid currentColor; }
    #rule-text .fraction { font-size: .86em; }
    [data-tp-verrou] { display: none !important; }

    /* AU TÉLÉPHONE, LA RÈGLE A SA LIGNE. Mesuré à 390 px : 59 px pour le texte
       de la règle, et « Image de −2 par f(x) = 3x + 1 » (165 px) sortait en
       « Image… » — or la règle, c'est tout le jeu. Sous 600 px, le bandeau
       passe en seconde rangée, sur toute la largeur, et tient sur deux lignes
       s'il le faut. Les bonus et l'annonce de secteur descendent d'autant. */
    @media (max-width: 600px) {
      #hud { flex-wrap: wrap; row-gap: 6px; }
      #rule-banner { order: 3; flex: 1 1 100%; max-width: none; }
      /* Le « flash » agrandit le bandeau de 6 % et le laisse ainsi : sur toute
         la largeur, il sortait de la boîte (mesuré : 2 px de chaque côté, en
         pleine transition). La lueur jaune suffit à dire que la règle change. */
      #rule-banner.rule-flash { transform: none; }
      #rule-text { white-space: normal; overflow: visible; text-overflow: clip; line-height: 1.25; }
      #bonus-strip { top: 104px; }
      #sector-toast { top: 138px; }
    }
`;

/** Son gabarit, tel quel. */
export const GABARIT_TRAVERSEE = `<div id="app">
    <!-- BANDEAU SUPÉRIEUR PERMANENT -->
    <header id="hud">
      <div class="hud-left">
        <span class="badge badge-sector" id="hud-sector">SECT. 1 • 6ème</span>
        <span class="badge badge-biome" id="hud-biome">Rivière Néon</span>
      </div>

      <div id="rule-banner" aria-live="polite">
        <span class="rule-tag">Règle</span>
        <span id="rule-text">Multiple de 7</span>
      </div>

      <div class="hud-right">
        <span id="combo-pill">×1</span>
        <div class="stat-box">
          <span class="stat-label">Score</span>
          <span class="stat-val" id="hud-score">0</span>
        </div>
        <button class="icon-btn" id="btn-mute" title="Son activé/coupé" aria-label="Son">🔊</button>
        <button class="icon-btn" id="btn-menu" title="Menu / Pause" aria-label="Menu">⏸</button>
      </div>
    </header>

    <!-- INDICATEURS DES BONUS ACTIFS -->
    <div id="bonus-strip"></div>

    <!-- ANNONCE COURTE ET NON BLOQUANTE DE SECTEUR -->
    <div id="sector-toast" aria-live="polite">★ SECTEUR 2 • LAVE MAGMATIQUE ★</div>

    <!-- ZONE PRINCIPALE DE JEU -->
    <main id="stage">
      <canvas id="gameCanvas"></canvas>

      <!-- PAVÉ DIRECTIONNEL TACTILE DISCRET -->
      <div id="dpad" aria-label="Pavé directionnel">
        <button class="pad-btn pad-up" data-dir="up" aria-label="Haut">▲</button>
        <button class="pad-btn pad-left" data-dir="left" aria-label="Gauche">◀</button>
        <button class="pad-btn pad-right" data-dir="right" aria-label="Droite">▶</button>
        <button class="pad-btn pad-down" data-dir="down" aria-label="Bas">▼</button>
      </div>

      <!-- ÉCRAN D'ACCUEIL -->
      <section class="overlay" id="start-overlay">
        <div class="card">
          <h1 class="game-title">LA TRAVERSÉE PIÉGÉE</h1>
          <p class="subtitle">Bondis de radeau en radeau en choisissant uniquement les expressions qui respectent la règle affichée en haut !</p>

          <div class="grade-label">Choisis ton niveau</div>
          <div class="grade-grid" id="start-grades">
            <button class="grade-btn active" data-grade="6e">6ème</button>
            <button class="grade-btn" data-grade="5e">5ème</button>
            <button class="grade-btn" data-grade="4e">4ème</button>
            <button class="grade-btn" data-grade="3e">3ème</button>
          </div>

          <div class="grade-label">Rythme &amp; notion ciblée</div>
          <div class="mode-grid" id="play-modes">
            <button class="mode-btn active" data-playmode="arcade">⚡ Mode Arcade</button>
            <button class="mode-btn" data-playmode="zen">🧘 Entraînement Zen</button>
          </div>

          <div class="toggle-row" id="toggle-wrap" role="switch" aria-checked="false" tabindex="0">
            <span class="toggle-label">🌀 Téléportation bords</span>
            <span class="toggle-pill" id="wrap-pill">OFF</span>
          </div>

          <select class="topic-select" id="topic-select" aria-label="Notion mathématique ciblée">
            <option value="all">Toutes les notions du niveau</option>
          </select>

          <button class="primary-btn" id="btn-play">▶ JOUER</button>

          <div class="record-line" id="start-record">🏆 Record (6ème) : 0</div>

          <div class="legend-row">
            <span class="legend-item">🛡️ Bouclier</span>
            <span class="legend-item">⏳ Ralenti</span>
            <span class="legend-item">🧲 Aimant ×2</span>
            <span class="legend-item">⚡ Éclair anti-piège</span>
            <span class="legend-item">🚀 Radeau turbo</span>
          </div>
        </div>
      </section>

      <!-- ÉCRAN PAUSE -->
      <section class="overlay hidden" id="pause-overlay">
        <div class="card">
          <h2 class="game-title">PAUSE</h2>
          <p class="subtitle">Règle en cours : <strong id="pause-rule" style="color:#22d3ee;"></strong></p>
          <div style="display:flex; gap:10px;">
            <button class="primary-btn" id="btn-resume">▶ REPRENDRE</button>
            <button class="primary-btn" id="btn-quit" style="background:linear-gradient(135deg,#334155,#1e293b); color:#f8fafc; box-shadow:none;">ACCUEIL</button>
          </div>
        </div>
      </section>

      <!-- ÉCRAN FIN DE PARTIE -->
      <section class="overlay hidden" id="gameover-overlay">
        <div class="card">
          <div class="new-record-badge hidden" id="new-record-badge">🏆 NOUVEAU RECORD !</div>
          <h2 class="game-title" style="background:linear-gradient(90deg,#fb7185,#f59e0b); -webkit-background-clip:text; -webkit-text-fill-color:transparent;">CHUTE FATALE</h2>
          <div class="reason-box" id="gameover-reason">Tu as glissé dans le courant !</div>

          <div class="summary-stats">
            <div class="sum-cell">
              <div class="k">Score</div>
              <div class="v" id="end-score">0</div>
            </div>
            <div class="sum-cell">
              <div class="k">Record</div>
              <div class="v" id="end-best" style="color:#fbbf24;">0</div>
            </div>
            <div class="sum-cell">
              <div class="k">Secteur</div>
              <div class="v" id="end-sector" style="color:#38bdf8;">1</div>
            </div>
          </div>

          <div style="display:flex; gap:8px;">
            <button class="primary-btn" id="btn-replay">↻ REJOUER</button>
            <button class="primary-btn" id="btn-change-grade" style="width:auto; padding:13px 14px; background:linear-gradient(135deg,#334155,#1e293b); color:#f8fafc; box-shadow:none; font-size:13px;">NIVEAU</button>
          </div>
        </div>
      </section>
    </main>
  </div>`;

/**
 * MONTE LE JEU DANS UNE RACINE D'OMBRE qui porte déjà le style et le gabarit.
 *
 * @param {ShadowRoot} racine
 * @param {{ niveau?: string, mode?: string, surPalier?: Function }} [options]
 * @returns {{ arreter: Function, etat: Function, bouger: Function, jouer: Function }}
 */
export function monterTraversee(racine, options = {}) {

      // ── CE QUE LE LOGICIEL AJOUTE AUTOUR DE SON SCRIPT ──────────────────────
      const lire = (cle) => { try { return localStorage.getItem(cle); } catch (e) { return null; } };
      const ecrire = (cle, v) => { try { localStorage.setItem(cle, v); } catch (e) { /* refusé : tant pis */ } };
      const uneDecimale = (v) => v.toFixed(1).replace('.', ',');
      let arrete = false;
      let idBoucle = null;
      const ecouteurs = [];
      const ecouter = (cible, type, f, o) => { cible.addEventListener(type, f, o); ecouteurs.push([cible, type, f, o]); };
      /** Le clavier est à nous quand le jeu est à l'écran, et pas pendant qu'on tape ailleurs. */
      const clavierPourNous = (e) => {
        const hote = racine.host;
        if (!hote || !hote.isConnected || !hote.getClientRects().length) return false;
        const t = e.target;
        return !(t && t !== hote && t.closest && t.closest('input, textarea, select, [contenteditable="true"]'));
      };
      /** La règle qu'on vient de traverser : celle de la rivière sous la berge atteinte. */
      const lanePrecedente = (row) => { const l = state.lanes.get(row - 1); return l && l.rule ? l.rule : state.rule; };
      /** Les réglages imposés par la séance quittent le menu. */
      function verrouillerLesReglages() {
        if (options.niveau) {
          const grille = racine.getElementById('start-grades');
          grille.setAttribute('data-tp-verrou', '');
          if (grille.previousElementSibling) grille.previousElementSibling.setAttribute('data-tp-verrou', '');
          racine.getElementById('btn-change-grade').textContent = 'MENU';
        }
        if (options.mode) racine.getElementById('play-modes').setAttribute('data-tp-verrou', '');
      }
      /**
       * UNE EXPRESSION DE RADEAU, DESSINÉE : le texte en ligne, chaque fraction
       * sur deux étages autour d'un trait. La taille baisse jusqu'à ce que tout
       * tienne dans la largeur du radeau — comme sa page le faisait pour le
       * texte seul —, et, s'il y a une fraction, dans sa hauteur.
       */
      function dessinerExpression(expr, cx, cy, largeurMax, hauteurMax, tailleVoulue) {
        const morceaux = morceauxEnColonnes(ecrireMoins(expr));
        const police = (t) => `800 ${t}px system-ui, -apple-system, sans-serif`;
        const ETAGE = 0.8;
        let t = tailleVoulue;
        if (morceaux.some(m => m.haut !== undefined)) t = Math.min(t, hauteurMax / (2.2 * ETAGE));
        const mesurer = (taille) => {
          let w = 0;
          for (const m of morceaux) {
            if (m.texte !== undefined) { ctx.font = police(taille); w += ctx.measureText(m.texte).width; }
            else {
              ctx.font = police(taille * ETAGE);
              w += Math.max(ctx.measureText(m.haut).width, ctx.measureText(m.bas).width) + taille * 0.32;
            }
          }
          return w;
        };
        let w = mesurer(t);
        if (w > largeurMax && w > 0) { t = Math.max(9, Math.floor(t * largeurMax / w)); w = mesurer(t); }
        let x = cx - w / 2;
        ctx.textBaseline = 'middle';
        for (const m of morceaux) {
          if (m.texte !== undefined) {
            ctx.font = police(t);
            ctx.textAlign = 'left';
            ctx.fillText(m.texte, x, cy);
            x += ctx.measureText(m.texte).width;
            continue;
          }
          const tf = t * ETAGE;
          ctx.font = police(tf);
          const largeur = Math.max(ctx.measureText(m.haut).width, ctx.measureText(m.bas).width) + t * 0.32;
          const milieu = x + largeur / 2;
          ctx.textAlign = 'center';
          ctx.fillText(m.haut, milieu, cy - tf * 0.62);
          ctx.fillText(m.bas, milieu, cy + tf * 0.66);
          const trait = Math.max(1.5, t * 0.09);
          ctx.fillRect(x + t * 0.08, cy - trait / 2, largeur - t * 0.16, trait);
          x += largeur;
        }
        ctx.textAlign = 'center';
      }


      /* =========================================================================
         1. SYNTHÉTISEUR AUDIO RÉTRO WEB AUDIO API (AUCUN FICHIER EXTERNE)
      ========================================================================= */
      class RetroAudio {
        constructor() {
          this.ctx = null;
          this.muted = lire('ltp_muted') === '1';
        }

        unlock() {
          if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
          }
          if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
          }
        }

        toggleMute() {
          this.muted = !this.muted;
          ecrire('ltp_muted', this.muted ? '1' : '0');
          return this.muted;
        }

        playHop() {
          if (this.muted) return;
          this.unlock();
          if (!this.ctx) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(240, now);
          osc.frequency.exponentialRampToValueAtTime(520, now + 0.085);
          gain.gain.setValueAtTime(0.14, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.095);
        }

        playValid(combo) {
          if (this.muted) return;
          this.unlock();
          if (!this.ctx) return;
          const now = this.ctx.currentTime;
          const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
          const base = notes[Math.min(combo - 1, notes.length - 1)];
          [base, base * 1.25].forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.045);
            gain.gain.setValueAtTime(0.15, now + idx * 0.045);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.16);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now + idx * 0.045);
            osc.stop(now + idx * 0.045 + 0.17);
          });
        }

        playCrack() {
          if (this.muted) return;
          this.unlock();
          if (!this.ctx) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(165, now);
          osc.frequency.linearRampToValueAtTime(95, now + 0.24);
          gain.gain.setValueAtTime(0.16, now);
          gain.gain.linearRampToValueAtTime(0.01, now + 0.25);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.25);
        }

        playSplash() {
          if (this.muted) return;
          this.unlock();
          if (!this.ctx) return;
          const now = this.ctx.currentTime;
          const bufferSize = this.ctx.sampleRate * 0.32;
          const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
          const noise = this.ctx.createBufferSource();
          noise.buffer = buffer;
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(600, now);
          filter.frequency.exponentialRampToValueAtTime(140, now + 0.32);
          const gain = this.ctx.createGain();
          gain.gain.setValueAtTime(0.22, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
          noise.connect(filter);
          filter.connect(gain);
          gain.connect(this.ctx.destination);
          noise.start(now);
        }

        playBonus() {
          if (this.muted) return;
          this.unlock();
          if (!this.ctx) return;
          const now = this.ctx.currentTime;
          const freqs = [587.33, 783.99, 987.77, 1318.5];
          freqs.forEach((f, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(f, now + i * 0.045);
            gain.gain.setValueAtTime(0.09, now + i * 0.045);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.12);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now + i * 0.045);
            osc.stop(now + i * 0.045 + 0.13);
          });
        }

        playShieldSave() {
          if (this.muted) return;
          this.unlock();
          if (!this.ctx) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(300, now);
          osc.frequency.exponentialRampToValueAtTime(920, now + 0.22);
          gain.gain.setValueAtTime(0.16, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.25);
        }

        playSectorUp() {
          if (this.muted) return;
          this.unlock();
          if (!this.ctx) return;
          const now = this.ctx.currentTime;
          const notes = [523.25, 659.25, 783.99, 1046.5];
          notes.forEach((f, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, now + i * 0.07);
            gain.gain.setValueAtTime(0.18, now + i * 0.07);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.22);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now + i * 0.07);
            osc.stop(now + i * 0.07 + 0.23);
          });
        }

        playTurbo() {
          if (this.muted) return;
          this.unlock();
          if (!this.ctx) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(320, now);
          osc.frequency.exponentialRampToValueAtTime(1180, now + 0.16);
          gain.gain.setValueAtTime(0.14, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.18);
        }
      }

      const audio = new RetroAudio();

      /* =========================================================================
         2. RÈGLES MATHÉMATIQUES — dans traverseePiegeeRegles.js (corrigées et éprouvées)
      ========================================================================= */
      const GRADE_TOPICS = NOTIONS_TP;
      const generateMathRule = (grade, topic = 'all') => tirerUneRegle(grade, topic);

      /* =========================================================================
         3. BIOMES VISUELS
      ========================================================================= */
      const BIOMES = [
        {
          name: 'Rivière Néon',
          waterBg: '#041226',
          waterWave: 'rgba(34, 211, 238, 0.14)',
          bankBg: '#0c1f35',
          bankEdge: '#22d3ee',
          raftFill: '#0e2947',
          raftBorder: '#38bdf8',
          validFill: '#064e3b',
          validBorder: '#34d399',
          accent: '#22d3ee'
        },
        {
          name: 'Lave Magmatique',
          waterBg: '#230808',
          waterWave: 'rgba(249, 115, 22, 0.2)',
          bankBg: '#1f1518',
          bankEdge: '#fb923c',
          raftFill: '#331814',
          raftBorder: '#f97316',
          validFill: '#064e3b',
          validBorder: '#34d399',
          accent: '#fb923c'
        },
        {
          name: 'Ponts Cyber',
          waterBg: '#120829',
          waterWave: 'rgba(168, 85, 247, 0.18)',
          bankBg: '#1b1138',
          bankEdge: '#c084fc',
          raftFill: '#241447',
          raftBorder: '#a855f7',
          validFill: '#064e3b',
          validBorder: '#2dd4bf',
          accent: '#c084fc'
        }
      ];

      /* =========================================================================
         4. ÉTAT DU JEU & MOTEUR
      ========================================================================= */
      const COLS = 9;
      const canvas = racine.getElementById('gameCanvas');
      const ctx = canvas.getContext('2d');

      const gradeLabels = { '6e': '6ème', '5e': '5ème', '4e': '4ème', '3e': '3ème' };
      let selectedGrade = options.niveau || lire('ltp_grade') || '6e';
      let selectedPlayMode = options.mode || lire('ltp_playmode') || 'arcade';
      let selectedWrap = lire('ltp_wrap') === '1';
      let selectedTopic = 'all';

      function getBestScore(grade) {
        return parseInt(lire(`ltp_best_${grade}`) || '0', 10);
      }
      function setBestScore(grade, val) {
        ecrire(`ltp_best_${grade}`, String(val));
      }

      const state = {
        mode: 'start',
        playMode: selectedPlayMode, // 'arcade' | 'zen'
        wrapEdges: selectedWrap,
        grade: selectedGrade,
        topic: selectedTopic,
        score: 0,
        combo: 1,
        maxRowReached: 0,
        sector: 1,
        biomeIdx: 0,
        rule: generateMathRule(selectedGrade, selectedTopic),
        lanes: new Map(),
        nextBankRow: 7,
        cameraRow: -1.2,
        graceTimer: 0,
        shakeTime: 0,
        shakeMag: 0,
        time: 0,
        lastTrapInfo: null,
        bonuses: {
          shield: false,
          slowTimer: 0,
          magnetTimer: 0,
          turboCharges: 0
        },
        player: {
          col: 4,
          row: 0,
          fromCol: 4,
          fromRow: 0,
          toCol: 4,
          toRow: 0,
          hopping: false,
          hopProgress: 0,
          hopDuration: 0.105,
          facing: 'up',
          queuedDir: null,
          invulnTimer: 0
        },
        trail: [],
        particles: [],
        popups: []
      };

      /* =========================================================================
         5. GÉNÉRATION PROCÉDURALE DES VOIES, RADEAUX ET DRONES PATROUILLEURS
      ========================================================================= */
      function ensureLanesUpTo(maxRow) {
        for (let r = -2; r <= maxRow; r++) {
          if (state.lanes.has(r)) continue;

          if (r <= 0) {
            state.lanes.set(r, {
              row: r,
              type: 'bank',
              sectorNum: 1,
              biomeIdx: 0,
              rule: state.rule
            });
            continue;
          }

          if (r === state.nextBankRow) {
            const sectorNum = (state.lanes.get(r - 1)?.sectorNum || 1) + 1;
            const biomeIdx = (sectorNum - 1) % BIOMES.length;
            const newRule = generateMathRule(state.grade, state.topic);

            state.lanes.set(r, {
              row: r,
              type: 'bank',
              sectorNum,
              biomeIdx,
              rule: newRule,
              visited: false
            });

            const nextSpan = Math.min(9, 6 + Math.floor((sectorNum - 1) / 2));
            state.nextBankRow = r + nextSpan + 1;
            continue;
          }

          const prevLane = state.lanes.get(r - 1);
          const sectorNum = prevLane ? prevLane.sectorNum || 1 : 1;
          const biomeIdx = prevLane ? prevLane.biomeIdx : 0;
          const laneRule = prevLane ? prevLane.rule : state.rule;

          const dir = r % 2 === 1 ? 1 : -1;
          const baseSpeed = (1.1 + Math.min(1.55, (sectorNum - 1) * 0.15)) * (0.88 + Math.random() * 0.28);
          const vx = dir * baseSpeed;

          const raftCount = sectorNum >= 4 ? 4 : 3;
          const validCount = raftCount === 4 ? (Math.random() < 0.5 ? 2 : 1) : (Math.random() < 0.65 ? 2 : 1);
          const items = laneRule.sample(raftCount, validCount);

          const rafts = [];
          const gap = raftCount === 4 ? 1.15 : 1.45;
          let cursor = Math.random() * 3;

          items.forEach((item, idx) => {
            const w = item.expr.length >= 9 ? 3 : 2;
            const isTurboRaft = item.isValid && !rafts.some(rf => rf.isTurbo) && Math.random() < 0.26;
            const raftVx = isTurboRaft ? vx * 1.38 : vx;

            let bonus = null;
            if (item.isValid && !isTurboRaft && Math.random() < 0.18) {
              const rPick = Math.random();
              if (rPick < 0.28) bonus = 'shield';
              else if (rPick < 0.54) bonus = 'slow';
              else if (rPick < 0.78) bonus = 'magnet';
              else bonus = 'turbo';
            }

            rafts.push({
              id: `${r}_${idx}`,
              x: cursor,
              w,
              vx: raftVx,
              isTurbo: isTurboRaft,
              expr: item.expr,
              isValid: item.isValid,
              activated: false,
              neutralized: false,
              cracking: false,
              crackTimer: 0,
              sunk: false,
              bonus
            });
            cursor += w + gap;
          });

          // Drone patrouilleur occasionnel dès le secteur 2 (jamais sur la toute première rivière)
          let drone = null;
          if (r >= 3 && sectorNum >= 2 && r % 3 === 0) {
            drone = {
              x: Math.random() * (COLS - 1),
              vx: -dir * (1.55 + Math.min(1.2, sectorNum * 0.14)),
              phase: Math.random() * Math.PI * 2
            };
          }

          const loopWidth = Math.max(COLS + 2.5, cursor);

          state.lanes.set(r, {
            row: r,
            type: 'river',
            sectorNum,
            biomeIdx,
            rule: laneRule,
            vx,
            loopWidth,
            rafts,
            drone
          });
        }

        for (const key of state.lanes.keys()) {
          if (key < state.cameraRow - 5) {
            state.lanes.delete(key);
          }
        }
      }

      /* =========================================================================
         6. PARTICULES, POPUPS, TOAST SECTEUR ET TREMBLEMENTS
      ========================================================================= */
      let toastTimeout = null;
      function showSectorToast(text) {
        const el = racine.getElementById('sector-toast');
        el.textContent = text;
        el.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
          el.classList.remove('show');
        }, 1900);
      }

      function spawnWarpEffect(col, row) {
        spawnParticles(col, row, '#22d3ee', 14, 3.6);
        spawnPopup(col, row, '🌀 WARP', '#67e8f9');
      }

      function spawnParticles(col, row, color, count = 14, speed = 3.5) {
        for (let i = 0; i < count; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = (0.3 + Math.random() * 0.7) * speed;
          state.particles.push({
            x: col + 0.5,
            y: row + 0.5,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 0.35 + Math.random() * 0.3,
            maxLife: 0.65,
            size: 2.5 + Math.random() * 3.5,
            color
          });
        }
      }

      function spawnPopup(col, row, text, color = '#34d399') {
        state.popups.push({
          x: col + 0.5,
          y: row + 0.3,
          text,
          color,
          life: 0.95,
          maxLife: 0.95
        });
      }

      function triggerShake(mag = 6, duration = 0.2) {
        state.shakeMag = mag;
        state.shakeTime = duration;
      }

      /* =========================================================================
         7. MISE À JOUR DU HUD
      ========================================================================= */
      const hudSector = racine.getElementById('hud-sector');
      const hudBiome = racine.getElementById('hud-biome');
      const ruleBanner = racine.getElementById('rule-banner');
      const ruleText = racine.getElementById('rule-text');
      const comboPill = racine.getElementById('combo-pill');
      const hudScore = racine.getElementById('hud-score');
      const bonusStrip = racine.getElementById('bonus-strip');

      function updateHUD(flashRule = false) {
        const biome = BIOMES[state.biomeIdx % BIOMES.length];
        const modeTag = state.playMode === 'zen' ? 'ZEN' : `SECT. ${state.sector}`;
        hudSector.textContent = `${modeTag} • ${gradeLabels[state.grade]}`;
        hudBiome.textContent = biome.name;
        ruleText.innerHTML = afficherEnColonnes(ecrireMoins(state.rule.label));
        hudScore.textContent = state.score;

        const mult = state.combo * (state.bonuses.magnetTimer > 0 ? 2 : 1);
        comboPill.textContent = `×${mult}`;
        comboPill.classList.toggle('boosted', state.bonuses.magnetTimer > 0 || state.combo >= 4);

        if (flashRule) {
          ruleBanner.classList.remove('rule-flash');
          void ruleBanner.offsetWidth;
          ruleBanner.classList.add('rule-flash');
        }

        let html = '';
        if (state.bonuses.shield) {
          html += `<div class="bonus-chip shield">🛡️ Bouclier actif</div>`;
        }
        if (state.bonuses.slowTimer > 0) {
          html += `<div class="bonus-chip slow">⏳ Ralenti (${uneDecimale(state.bonuses.slowTimer)} s)</div>`;
        }
        if (state.bonuses.magnetTimer > 0) {
          html += `<div class="bonus-chip magnet">🧲 Aimant ×2 (${uneDecimale(state.bonuses.magnetTimer)} s)</div>`;
        }
        if (state.bonuses.turboCharges > 0) {
          html += `<div class="bonus-chip turbo">⚡ Éclair ×${state.bonuses.turboCharges}</div>`;
        }
        bonusStrip.innerHTML = html;
      }

      /* =========================================================================
         8. CYCLE DE VIE DE LA PARTIE (DÉMARRAGE, SAUTS, PIÈGES, GAME OVER)
      ========================================================================= */
      function startGame(grade = state.grade) {
        audio.unlock();
        state.grade = grade;
        selectedGrade = grade;
        state.playMode = selectedPlayMode;
        state.wrapEdges = selectedWrap;
        state.topic = selectedTopic;
        if (!options.niveau) ecrire('ltp_grade', grade);
        if (!options.mode) ecrire('ltp_playmode', selectedPlayMode);
        state.score = 0;
        state.combo = 1;
        state.maxRowReached = 0;
        state.sector = 1;
        state.biomeIdx = 0;
        state.rule = generateMathRule(grade, state.topic);
        state.lanes.clear();
        state.nextBankRow = 7;
        state.cameraRow = -1.2;
        state.graceTimer = 1.6;
        state.shakeTime = 0;
        state.lastTrapInfo = null;
        state.bonuses = { shield: false, slowTimer: 0, magnetTimer: 0, turboCharges: 0 };
        state.trail = [];
        state.particles = [];
        state.popups = [];

        state.player = {
          col: 4,
          row: 0,
          fromCol: 4,
          fromRow: 0,
          toCol: 4,
          toRow: 0,
          hopping: false,
          hopProgress: 0,
          hopDuration: 0.105,
          facing: 'up',
          queuedDir: null,
          invulnTimer: 0
        };

        ensureLanesUpTo(22);
        state.mode = 'playing';
        racine.getElementById('start-overlay').classList.add('hidden');
        racine.getElementById('pause-overlay').classList.add('hidden');
        racine.getElementById('gameover-overlay').classList.add('hidden');
        updateHUD(true);
      }

      function requestMove(dir) {
        if (state.mode !== 'playing') return;
        audio.unlock();
        const p = state.player;
        if (p.hopping) {
          p.queuedDir = dir;
          return;
        }
        executeMove(dir);
      }

      function executeMove(dir) {
        const p = state.player;
        let dCol = 0;
        let dRow = 0;
        if (dir === 'up') dRow = 1;
        else if (dir === 'down') dRow = -1;
        else if (dir === 'left') dCol = -1;
        else if (dir === 'right') dCol = 1;

        p.facing = dir;
        const targetRow = p.row + dRow;
        if (targetRow < Math.floor(state.cameraRow) - 1 || targetRow < 0) return;

        let targetCol = p.col + dCol;
        let wrappedHop = false;
        if (state.wrapEdges) {
          if (targetCol < 0) {
            targetCol = COLS - 1;
            wrappedHop = true;
          } else if (targetCol > COLS - 1) {
            targetCol = 0;
            wrappedHop = true;
          }
        } else {
          if (targetCol < -0.2 || targetCol > COLS - 0.8) return;
        }

        const curLane = state.lanes.get(p.row);
        if (curLane && curLane.type === 'river') {
          const curRaft = findRaftUnderPlayer(curLane, p.col);
          if (curRaft && curRaft.cracking && !curRaft.sunk) {
            spawnPopup(p.col, p.row, 'ESQUIVE !', '#fde047');
          }
        }

        if (wrappedHop) {
          spawnWarpEffect(p.col, p.row);
        }

        state.trail.push({
          col: p.col,
          row: p.row,
          arc: p.hopping ? Math.sin(p.hopProgress * Math.PI) : 0,
          life: 0.16,
          maxLife: 0.16
        });

        p.fromCol = p.col;
        p.fromRow = p.row;
        p.toCol = targetCol;
        p.toRow = targetRow;
        p.hopping = true;
        p.hopProgress = 0;
        audio.playHop();
      }

      function findRaftUnderPlayer(lane, playerCol) {
        const center = playerCol + 0.5;
        for (const raft of lane.rafts) {
          if (raft.sunk) continue;
          if (center >= raft.x - 0.24 && center <= raft.x + raft.w + 0.24) {
            return raft;
          }
        }
        return null;
      }

      function rescueWithShield() {
        const p = state.player;
        state.bonuses.shield = false;
        p.invulnTimer = 0.85;
        audio.playShieldSave();
        triggerShake(5, 0.18);
        spawnParticles(p.col, p.row, '#38bdf8', 22, 4.5);
        spawnPopup(p.col, p.row, 'BOUCLIER !', '#38bdf8');

        const lane = state.lanes.get(p.row);
        if (lane && lane.type === 'river') {
          let bestRaft = null;
          let bestDist = Infinity;
          for (const r of lane.rafts) {
            if (!r.sunk && r.isValid) {
              const rCenter = r.x + r.w / 2 - 0.5;
              const dist = Math.abs(rCenter - p.col);
              if (dist < bestDist && rCenter >= 0 && rCenter <= COLS - 1) {
                bestDist = dist;
                bestRaft = r;
              }
            }
          }
          if (bestRaft) {
            p.col = Math.max(0.1, Math.min(COLS - 1.1, bestRaft.x + bestRaft.w / 2 - 0.5));
            bestRaft.activated = true;
          } else {
            p.row = Math.max(0, p.row - 1);
            p.col = Math.max(0, Math.min(COLS - 1, Math.round(p.col)));
          }
        }
        updateHUD();
      }

      function triggerGameOver(reason) {
        state.mode = 'gameover';
        audio.playSplash();
        triggerShake(9, 0.3);
        spawnParticles(state.player.col, state.player.row, '#f43f5e', 26, 4.8);

        const prevBest = getBestScore(state.grade);
        const isNewRecord = state.score > prevBest;
        const best = isNewRecord ? state.score : prevBest;
        if (isNewRecord) setBestScore(state.grade, best);

        racine.getElementById('gameover-reason').innerHTML = afficherEnColonnes(ecrireMoins(reason));
        racine.getElementById('end-score').textContent = state.score;
        racine.getElementById('end-best').textContent = best;
        racine.getElementById('end-sector').textContent = state.sector;
        racine.getElementById('new-record-badge').classList.toggle('hidden', !isNewRecord);

        syncGradeButtons();
        racine.getElementById('gameover-overlay').classList.remove('hidden');
      }

      function collectBonus(type, col, row) {
        audio.playBonus();
        if (type === 'shield') {
          state.bonuses.shield = true;
          spawnParticles(col, row, '#38bdf8', 18, 3.8);
          spawnPopup(col, row, '🛡️ BOUCLIER', '#38bdf8');
        } else if (type === 'slow') {
          state.bonuses.slowTimer = 7.0;
          spawnParticles(col, row, '#818cf8', 18, 3.8);
          spawnPopup(col, row, '⏳ RALENTI', '#a5b4fc');
        } else if (type === 'magnet') {
          state.bonuses.magnetTimer = 8.0;
          spawnParticles(col, row, '#f472b6', 18, 3.8);
          spawnPopup(col, row, '🧲 POINTS ×2', '#f472b6');
        } else if (type === 'turbo') {
          state.bonuses.turboCharges += 1;
          state.score += 75 * (state.bonuses.magnetTimer > 0 ? 2 : 1);
          spawnParticles(col, row, '#facc15', 20, 4.2);
          spawnPopup(col, row, '⚡ ANTI-PIÈGE +75', '#fef08a');
        }
        updateHUD();
      }

      function onLandComplete() {
        const p = state.player;
        const lane = state.lanes.get(p.row);
        if (!lane) return;

        if (p.row > state.maxRowReached) {
          state.maxRowReached = p.row;
          state.score += 10 * (state.bonuses.magnetTimer > 0 ? 2 : 1);
        }

        if (lane.type === 'bank') {
          p.col = Math.max(0, Math.min(COLS - 1, Math.round(p.col)));
          state.lastTrapInfo = null;

          if (p.row > 0 && !lane.visited) {
            lane.visited = true;
            state.sector = lane.sectorNum;
            state.biomeIdx = lane.biomeIdx;
            state.rule = lane.rule;

            const bankBonus = 100 * state.combo * (state.bonuses.magnetTimer > 0 ? 2 : 1);
            state.score += bankBonus;
            audio.playSectorUp();
            spawnParticles(p.col, p.row, '#fde047', 24, 4.5);
            spawnPopup(p.col, p.row, `SECTEUR ${state.sector} ! +${bankBonus}`, '#fde047');
            if (options.surPalier) options.surPalier({ secteur: state.sector, regle: lanePrecedente(p.row), niveau: state.grade });
            showSectorToast(`★ SECTEUR ${state.sector} • ${BIOMES[state.biomeIdx % BIOMES.length].name.toUpperCase()} ★`);
            updateHUD(true);
          } else {
            updateHUD(false);
          }
          return;
        }

        const raft = findRaftUnderPlayer(lane, p.col);
        if (!raft) {
          if (state.bonuses.shield) {
            rescueWithShield();
          } else {
            triggerGameOver('Tu as sauté dans le vide entre deux radeaux !');
          }
          return;
        }

        if (raft.bonus) {
          collectBonus(raft.bonus, p.col, p.row);
          raft.bonus = null;
        }

        if (raft.isValid || raft.neutralized) {
          state.lastTrapInfo = null;
          if (!raft.activated) {
            raft.activated = true;
            const turboMult = raft.isTurbo ? 2 : 1;
            const mult = state.combo * (state.bonuses.magnetTimer > 0 ? 2 : 1) * turboMult;
            const pts = 50 * mult;
            state.score += pts;
            if (raft.isTurbo) {
              audio.playTurbo();
              spawnParticles(p.col, p.row, '#facc15', 20, 4.4);
              spawnPopup(p.col, p.row, `🚀 TURBO +${pts}`, '#fef08a');
            } else {
              audio.playValid(state.combo);
              spawnParticles(p.col, p.row, '#34d399', 16, 3.6);
              spawnPopup(p.col, p.row, `+${pts}`, '#34d399');
            }
            state.combo = Math.min(10, state.combo + 1);
          }
          updateHUD();
        } else {
          if (state.bonuses.turboCharges > 0 || state.bonuses.shield) {
            if (state.bonuses.turboCharges > 0) {
              state.bonuses.turboCharges -= 1;
              spawnPopup(p.col, p.row, '⚡ PIÈGE NEUTRALISÉ !', '#fef08a');
            } else {
              state.bonuses.shield = false;
              spawnPopup(p.col, p.row, '🛡️ BOUCLIER ACTIVÉ !', '#38bdf8');
            }
            raft.isValid = true;
            raft.neutralized = true;
            raft.activated = true;
            audio.playShieldSave();
            triggerShake(5, 0.18);
            spawnParticles(p.col, p.row, '#38bdf8', 20, 4.2);
            updateHUD();
          } else if (!raft.cracking) {
            raft.cracking = true;
            raft.crackTimer = 0.25;
            state.combo = 1;
            state.lastTrapInfo = {
              expr: raft.expr,
              ruleLabel: lane.rule.label,
              explanation: lane.rule.explain ? lane.rule.explain(raft.expr) : ''
            };
            audio.playCrack();
            triggerShake(4, 0.25);
            spawnPopup(p.col, p.row, '⚠️ 0,25 s !', '#fb7185');
            updateHUD();
          }
        }
      }

      /* =========================================================================
         9. BOUCLE DE MISE À JOUR (LOGIQUE)
      ========================================================================= */
      function update(dt) {
        state.time += dt;
        if (state.mode !== 'playing') return;

        if (state.shakeTime > 0) {
          state.shakeTime = Math.max(0, state.shakeTime - dt);
        }

        let hudDirty = false;
        if (state.bonuses.slowTimer > 0) {
          state.bonuses.slowTimer = Math.max(0, state.bonuses.slowTimer - dt);
          hudDirty = true;
        }
        if (state.bonuses.magnetTimer > 0) {
          state.bonuses.magnetTimer = Math.max(0, state.bonuses.magnetTimer - dt);
          hudDirty = true;
        }
        if (state.player.invulnTimer > 0) {
          state.player.invulnTimer = Math.max(0, state.player.invulnTimer - dt);
        }
        if (hudDirty) updateHUD();

        const speedFactor = state.bonuses.slowTimer > 0 ? 0.48 : 1.0;

        const p = state.player;

        for (const lane of state.lanes.values()) {
          if (lane.type !== 'river') continue;
          for (const raft of lane.rafts) {
            raft.x += raft.vx * speedFactor * dt;

            if (state.wrapEdges) {
              if (raft.x > COLS) {
                raft.x -= COLS + raft.w;
              } else if (raft.x + raft.w < 0) {
                raft.x += COLS + raft.w;
              }
            } else if (raft.vx > 0 && raft.x > COLS + 0.8) {
              raft.x -= lane.loopWidth;
              raft.sunk = false;
              raft.cracking = false;
              raft.crackTimer = 0;
              raft.activated = false;
            } else if (raft.vx < 0 && raft.x + raft.w < -0.8) {
              raft.x += lane.loopWidth;
              raft.sunk = false;
              raft.cracking = false;
              raft.crackTimer = 0;
              raft.activated = false;
            }

            if (state.bonuses.magnetTimer > 0 && raft.bonus && !raft.sunk) {
              const distRow = Math.abs(lane.row - state.player.row);
              const distCol = Math.abs((raft.x + raft.w / 2) - (state.player.col + 0.5));
              if (distRow <= 1.5 && distCol <= 2.4) {
                collectBonus(raft.bonus, raft.x + raft.w / 2 - 0.5, lane.row);
                raft.bonus = null;
              }
            }

            if (raft.cracking && !raft.sunk) {
              raft.crackTimer -= dt;
              if (raft.crackTimer <= 0) {
                raft.sunk = true;
                raft.cracking = false;
                spawnParticles(raft.x + raft.w / 2 - 0.5, lane.row, '#f43f5e', 18, 4.0);
              }
            }
          }

          // Mise à jour des drones patrouilleurs
          if (lane.drone) {
            lane.drone.x += lane.drone.vx * speedFactor * dt;
            if (state.wrapEdges) {
              if (lane.drone.x > COLS - 0.1) lane.drone.x = -0.7;
              else if (lane.drone.x < -0.8) lane.drone.x = COLS - 0.2;
            } else {
              if (lane.drone.x > COLS - 0.4) {
                lane.drone.x = COLS - 0.4;
                lane.drone.vx = -Math.abs(lane.drone.vx);
              } else if (lane.drone.x < -0.4) {
                lane.drone.x = -0.4;
                lane.drone.vx = Math.abs(lane.drone.vx);
              }
            }
          }
        }

        // Déplacement du joueur, sauts et dérive sur les radeaux
        if (p.hopping) {
          p.hopProgress += dt / p.hopDuration;
          if (p.hopProgress >= 1) {
            p.hopProgress = 1;
            p.hopping = false;
            p.col = p.toCol;
            p.row = p.toRow;
            onLandComplete();
            if (state.mode === 'playing' && p.queuedDir) {
              const nextDir = p.queuedDir;
              p.queuedDir = null;
              executeMove(nextDir);
            }
          } else {
            const t = p.hopProgress;
            p.col = p.fromCol + (p.toCol - p.fromCol) * t;
            p.row = p.fromRow + (p.toRow - p.fromRow) * t;
          }
        } else {
          const lane = state.lanes.get(p.row);
          if (lane && lane.type === 'river') {
            // Collision avec un drone patrouilleur
            if (lane.drone && p.invulnTimer <= 0) {
              if (Math.abs((lane.drone.x + 0.5) - (p.col + 0.5)) < 0.55) {
                if (state.bonuses.shield) {
                  rescueWithShield();
                } else {
                  triggerGameOver('Percuté par un drone patrouilleur !');
                  return;
                }
              }
            }

            const raft = findRaftUnderPlayer(lane, p.col);
            if (!raft) {
              if (p.invulnTimer <= 0) {
                if (state.bonuses.shield) {
                  rescueWithShield();
                } else {
                  const trapMsg = state.lastTrapInfo
                    ? `Dalle piège effondrée : « ${state.lastTrapInfo.expr} » ne vérifie pas « ${state.lastTrapInfo.ruleLabel} » ! ${state.lastTrapInfo.explanation}`
                    : 'La dalle s’est effondrée sous tes pieds !';
                  triggerGameOver(trapMsg);
                  return;
                }
              }
            } else {
              p.col += raft.vx * speedFactor * dt;

              if (state.wrapEdges) {
                // LE RADEAU PASSE LE BORD AVEC LE JOUEUR. Sa page téléportait le
                // joueur seul, à mi-chemin du bord, et laissait son radeau de
                // l'autre côté : MESURÉ six fois sur six, la partie s'arrêtait
                // aussitôt sur « La dalle s'est effondrée sous tes pieds ! » —
                // une chute sans piège, avec une explication fausse.
                if (p.col < -0.5) {
                  p.col += COLS;
                  raft.x += COLS;
                  spawnWarpEffect(p.col, p.row);
                } else if (p.col > COLS - 0.5) {
                  p.col -= COLS;
                  raft.x -= COLS;
                  spawnWarpEffect(p.col, p.row);
                }
              } else if (p.col < -0.35 || p.col > COLS - 0.65) {
                if (state.bonuses.shield) {
                  rescueWithShield();
                } else {
                  triggerGameOver('Emporté hors de l’écran par le courant !');
                  return;
                }
              }
            }
          }
        }

        // Caméra : en mode Arcade elle monte ; en mode Entraînement Zen elle suit seulement l'avancée du joueur
        if (state.playMode === 'arcade') {
          if (state.graceTimer > 0) {
            state.graceTimer -= dt;
          } else {
            const autoScroll = (0.34 + Math.min(0.45, (state.sector - 1) * 0.055)) * speedFactor;
            state.cameraRow += autoScroll * dt;
          }
        }

        const followTarget = p.row - 3.3;
        if (followTarget > state.cameraRow) {
          state.cameraRow += (followTarget - state.cameraRow) * Math.min(1, dt * 6.5);
        }

        ensureLanesUpTo(Math.ceil(state.cameraRow) + 18);

        if (state.playMode === 'arcade' && p.row < state.cameraRow - 0.55) {
          triggerGameOver('Rattrapé par le défilement ! Avance plus vite ou passe en mode Entraînement Zen.');
          return;
        }

        for (let i = state.trail.length - 1; i >= 0; i--) {
          state.trail[i].life -= dt;
          if (state.trail[i].life <= 0) state.trail.splice(i, 1);
        }

        for (let i = state.particles.length - 1; i >= 0; i--) {
          const pt = state.particles[i];
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.life -= dt;
          if (pt.life <= 0) state.particles.splice(i, 1);
        }

        for (let i = state.popups.length - 1; i >= 0; i--) {
          const pop = state.popups[i];
          pop.y += 1.15 * dt;
          pop.life -= dt;
          if (pop.life <= 0) state.popups.splice(i, 1);
        }
      }

      /* =========================================================================
         10. RENDU GRAPHIQUE CANVAS 2D
      ========================================================================= */
      function resizeCanvas() {
        const stage = racine.getElementById('stage');
        const rect = stage.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      const observateur = typeof ResizeObserver === 'function' ? new ResizeObserver(() => resizeCanvas()) : null;
      if (observateur) observateur.observe(racine.getElementById('stage'));
      resizeCanvas();

      function drawRoundRect(x, y, w, h, r) {
        const rad = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + rad, y);
        ctx.arcTo(x + w, y, x + w, y + h, rad);
        ctx.arcTo(x + w, y + h, x, y + h, rad);
        ctx.arcTo(x, y + h, x, y, rad);
        ctx.arcTo(x, y, x + w, y, rad);
        ctx.closePath();
      }

      function render() {
        const stage = racine.getElementById('stage');
        const W = stage.clientWidth;
        const H = stage.clientHeight;
        if (W <= 0 || H <= 0) return;

        const tile = Math.min(W / COLS, H / 11.2);
        const gridW = tile * COLS;
        const offsetX = (W - gridW) / 2;

        ctx.save();

        ctx.fillStyle = '#030610';
        ctx.fillRect(0, 0, W, H);

        if (state.shakeTime > 0) {
          const sx = (Math.random() - 0.5) * 2 * state.shakeMag;
          const sy = (Math.random() - 0.5) * 2 * state.shakeMag;
          ctx.translate(sx, sy);
        }

        ctx.beginPath();
        ctx.rect(offsetX, 0, gridW, H);
        ctx.clip();

        const visibleRows = Math.ceil(H / tile) + 3;
        const minRow = Math.floor(state.cameraRow) - 1;
        const maxRow = minRow + visibleRows;

        const rowToY = (r) => H - (r - state.cameraRow + 1) * tile;

        for (let r = minRow; r <= maxRow; r++) {
          const lane = state.lanes.get(r);
          const y = rowToY(r);
          const biome = BIOMES[(lane ? lane.biomeIdx : state.biomeIdx) % BIOMES.length];

          if (!lane || lane.type === 'bank') {
            ctx.fillStyle = biome.bankBg;
            ctx.fillRect(offsetX, y, gridW, tile + 1);

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
            ctx.lineWidth = 1;
            for (let c = 0; c < COLS; c++) {
              ctx.strokeRect(offsetX + c * tile + 2, y + 2, tile - 4, tile - 4);
            }

            ctx.fillStyle = biome.bankEdge;
            ctx.fillRect(offsetX, y, gridW, 2.5);
            ctx.fillRect(offsetX, y + tile - 2.5, gridW, 2.5);

            if (lane && lane.row > 0) {
              ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
              ctx.font = `800 ${Math.max(10, Math.round(tile * 0.23))}px system-ui, sans-serif`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(`★ PALIER SECTEUR ${lane.sectorNum} • ${biome.name.toUpperCase()} ★`, offsetX + gridW / 2, y + tile / 2);
            }
          } else {
            ctx.fillStyle = biome.waterBg;
            ctx.fillRect(offsetX, y, gridW, tile + 1);

            ctx.strokeStyle = biome.waterWave;
            ctx.lineWidth = 2;
            const flow = ((state.time * lane.vx * tile * 0.65) % (tile * 2) + tile * 2) % (tile * 2);
            for (let wx = -tile * 2 + flow; wx < gridW + tile; wx += tile * 2) {
              ctx.beginPath();
              ctx.moveTo(offsetX + wx, y + tile * 0.32);
              ctx.lineTo(offsetX + wx + tile * 0.85, y + tile * 0.32);
              ctx.moveTo(offsetX + wx + tile * 0.4, y + tile * 0.72);
              ctx.lineTo(offsetX + wx + tile * 1.25, y + tile * 0.72);
              ctx.stroke();
            }

            for (const raft of lane.rafts) {
              if (raft.sunk) continue;

              let rx = offsetX + raft.x * tile + 3;
              let ry = y + 4;
              const rw = raft.w * tile - 6;
              const rh = tile - 8;

              if (raft.cracking) {
                const prog = 1 - raft.crackTimer / 0.25;
                rx += (Math.random() - 0.5) * (6 + prog * 8);
                ry += (Math.random() - 0.5) * (4 + prog * 6);
              }

              if (raft.cracking) {
                ctx.fillStyle = '#4c0519';
                ctx.strokeStyle = '#fb7185';
              } else if (raft.activated) {
                ctx.fillStyle = biome.validFill;
                ctx.strokeStyle = biome.validBorder;
              } else if (raft.isTurbo) {
                ctx.fillStyle = '#2a1f05';
                ctx.strokeStyle = '#facc15';
              } else {
                ctx.fillStyle = biome.raftFill;
                ctx.strokeStyle = biome.raftBorder;
              }

              ctx.lineWidth = raft.activated || raft.cracking || raft.isTurbo ? 2.5 : 1.8;
              drawRoundRect(rx, ry, rw, rh, 10);
              ctx.fill();
              ctx.stroke();

              // Chevrons turbo animés sur les radeaux boosteurs
              if (raft.isTurbo && !raft.cracking) {
                ctx.save();
                ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
                ctx.lineWidth = 2;
                const dirSign = raft.vx >= 0 ? 1 : -1;
                const shift = ((state.time * 22 * dirSign) % 16 + 16) % 16;
                for (let cx = rx + 10; cx < rx + rw - 10; cx += 16) {
                  const drawX = cx + shift * 0.25;
                  ctx.beginPath();
                  ctx.moveTo(drawX - 4 * dirSign, ry + 5);
                  ctx.lineTo(drawX + 4 * dirSign, ry + rh / 2);
                  ctx.lineTo(drawX - 4 * dirSign, ry + rh - 5);
                  ctx.stroke();
                }
                ctx.restore();
              }

              ctx.fillStyle = raft.cracking
                ? 'rgba(251, 113, 133, 0.28)'
                : raft.activated
                ? 'rgba(52, 211, 153, 0.28)'
                : 'rgba(255, 255, 255, 0.08)';
              drawRoundRect(rx + 2, ry + 2, rw - 4, rh * 0.36, 7);
              ctx.fill();

              if (raft.cracking) {
                ctx.strokeStyle = '#fda4af';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(rx + rw * 0.25, ry);
                ctx.lineTo(rx + rw * 0.45, ry + rh * 0.5);
                ctx.lineTo(rx + rw * 0.35, ry + rh);
                ctx.moveTo(rx + rw * 0.72, ry);
                ctx.lineTo(rx + rw * 0.58, ry + rh * 0.55);
                ctx.lineTo(rx + rw * 0.78, ry + rh);
                ctx.stroke();
              }

              if (raft.bonus) {
                const bx = rx + rw - 11;
                const by = ry + 11 + Math.sin(state.time * 6) * 2;
                ctx.fillStyle = 'rgba(9, 14, 32, 0.9)';
                ctx.beginPath();
                ctx.arc(bx, by, 10, 0, Math.PI * 2);
                ctx.fill();
                ctx.font = '12px system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                const icon = raft.bonus === 'shield' ? '🛡️' : (raft.bonus === 'slow' ? '⏳' : (raft.bonus === 'turbo' ? '⚡' : '🧲'));
                ctx.fillText(icon, bx, by + 0.5);
              }

              ctx.fillStyle = raft.cracking ? '#ffe4e6' : (raft.activated ? '#ecfdf5' : '#f8fafc');
              dessinerExpression(raft.expr, rx + rw / 2, ry + rh / 2 + 1, rw - 12, rh - 4, Math.round(tile * 0.34));
            }

            // Rendu du drone patrouilleur
            if (lane.drone) {
              const dx = offsetX + (lane.drone.x + 0.5) * tile;
              const dy = y + tile * 0.5 + Math.sin(state.time * 12 + lane.drone.phase) * 2.5;
              const dr = tile * 0.22;
              ctx.save();
              ctx.translate(dx, dy);
              ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
              ctx.beginPath();
              ctx.arc(0, 0, dr * 1.35, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = '#1e1b4b';
              ctx.strokeStyle = '#fb7185';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(0, 0, dr, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();

              ctx.fillStyle = '#fda4af';
              ctx.beginPath();
              ctx.arc(lane.drone.vx >= 0 ? dr * 0.28 : -dr * 0.28, 0, dr * 0.34, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }
        }

        // TRAÎNÉE DE BOND DE L'EXPLORATEUR
        for (const tr of state.trail) {
          const trx = offsetX + (tr.col + 0.5) * tile;
          const tryy = rowToY(tr.row) + tile * 0.5 - tr.arc * tile * 0.36;
          ctx.globalAlpha = Math.max(0, (tr.life / tr.maxLife) * 0.45);
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(trx, tryy, tile * 0.22 * (tr.life / tr.maxLife + 0.3), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // EXPLORATEUR CYBER-NÉON
        const p = state.player;
        const px = offsetX + (p.col + 0.5) * tile;
        const hopArc = p.hopping ? Math.sin(p.hopProgress * Math.PI) * tile * 0.36 : 0;
        const py = rowToY(p.row) + tile * 0.5 - hopArc;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        const shadowScale = p.hopping ? 1 - Math.sin(p.hopProgress * Math.PI) * 0.35 : 1;
        ctx.beginPath();
        ctx.ellipse(px, rowToY(p.row) + tile * 0.72, tile * 0.28 * shadowScale, tile * 0.12 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(px, py);
        const sx = p.hopping ? 1 - Math.sin(p.hopProgress * Math.PI) * 0.14 : 1 + Math.sin(state.time * 7) * 0.03;
        const sy = p.hopping ? 1 + Math.sin(p.hopProgress * Math.PI) * 0.18 : 1 - Math.sin(state.time * 7) * 0.03;
        ctx.scale(sx, sy);

        const rBody = tile * 0.31;

        if (p.hopping) {
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(-rBody * 0.42, rBody * 0.85, rBody * 0.24, 0, Math.PI * 2);
          ctx.arc(rBody * 0.42, rBody * 0.85, rBody * 0.24, 0, Math.PI * 2);
          ctx.fill();
        }

        const grad = ctx.createLinearGradient(0, -rBody, 0, rBody);
        grad.addColorStop(0, '#38bdf8');
        grad.addColorStop(1, '#0284c7');
        ctx.fillStyle = grad;
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2;
        drawRoundRect(-rBody * 0.85, -rBody * 0.85, rBody * 1.7, rBody * 1.7, rBody * 0.55);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#090d16';
        drawRoundRect(-rBody * 0.62, -rBody * 0.42, rBody * 1.24, rBody * 0.55, rBody * 0.25);
        ctx.fill();

        ctx.fillStyle = '#34d399';
        const eyeOffset = p.facing === 'left' ? -3 : (p.facing === 'right' ? 3 : 0);
        ctx.beginPath();
        ctx.arc(-rBody * 0.26 + eyeOffset, -rBody * 0.15, rBody * 0.13, 0, Math.PI * 2);
        ctx.arc(rBody * 0.26 + eyeOffset, -rBody * 0.15, rBody * 0.13, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -rBody * 0.85);
        ctx.lineTo(0, -rBody * 1.22);
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(0, -rBody * 1.26, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        if (state.bonuses.shield) {
          ctx.save();
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
          ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(px, py, tile * 0.44 + Math.sin(state.time * 8) * 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        for (const pt of state.particles) {
          const sxp = offsetX + pt.x * tile;
          const syp = rowToY(pt.y - 0.5) + tile * 0.5;
          ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(sxp, syp, pt.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        for (const pop of state.popups) {
          const sxp = offsetX + pop.x * tile;
          const syp = rowToY(pop.y - 0.5) + tile * 0.5;
          ctx.globalAlpha = Math.min(1, (pop.life / pop.maxLife) * 1.4);
          ctx.font = `900 ${Math.max(13, Math.round(tile * 0.34))}px system-ui, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = 'rgba(3, 7, 18, 0.85)';
          ctx.strokeText(pop.text, sxp, syp);
          ctx.fillStyle = pop.color;
          ctx.fillText(pop.text, sxp, syp);
        }
        ctx.globalAlpha = 1;

        if (state.mode === 'playing' && p.row - state.cameraRow < 0.7) {
          const warnGrad = ctx.createLinearGradient(0, H - 36, 0, H);
          warnGrad.addColorStop(0, 'rgba(244, 63, 94, 0)');
          warnGrad.addColorStop(1, `rgba(244, 63, 94, ${0.35 + Math.sin(state.time * 16) * 0.2})`);
          ctx.fillStyle = warnGrad;
          ctx.fillRect(offsetX, H - 36, gridW, 36);
        }

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
        ctx.lineWidth = 2;
        ctx.strokeRect(offsetX, 0, gridW, H);

        ctx.restore();
      }

      /* =========================================================================
         11. BOUCLE PRINCIPALE
      ========================================================================= */
      let lastTs = performance.now();
      function loop(ts) {
        const dt = Math.min(0.05, (ts - lastTs) / 1000);
        lastTs = ts;
        if (arrete) return;
        update(dt);
        render();
        idBoucle = requestAnimationFrame(loop);
      }

      /* =========================================================================
         12. CONTRÔLES CLAVIER, TACTILE (GLISSER/TAP) ET PAVÉ DIRECTIONNEL
      ========================================================================= */
      ecouter(window, 'keydown', (e) => {
        if (!clavierPourNous(e)) return;
        const key = e.key.toLowerCase();
        if (state.mode === 'start') {
          if (key === 'enter' || key === ' ') {
            e.preventDefault();
            startGame(selectedGrade);
          }
          return;
        }
        if (state.mode === 'gameover') {
          if (key === 'enter' || key === ' ') {
            e.preventDefault();
            startGame(selectedGrade);
          }
          return;
        }
        if (key === 'p' || key === 'escape') {
          e.preventDefault();
          togglePause();
          return;
        }
        if (state.mode !== 'playing') return;

        if (key === 'arrowup' || key === 'z' || key === 'w') {
          e.preventDefault();
          requestMove('up');
        } else if (key === 'arrowdown' || key === 's') {
          e.preventDefault();
          requestMove('down');
        } else if (key === 'arrowleft' || key === 'q' || key === 'a') {
          e.preventDefault();
          requestMove('left');
        } else if (key === 'arrowright' || key === 'd') {
          e.preventDefault();
          requestMove('right');
        }
      });

      let touchStartX = 0;
      let touchStartY = 0;
      let touchMoved = false;

      canvas.addEventListener('touchstart', (e) => {
        if (state.mode !== 'playing') return;
        const t = e.changedTouches[0];
        touchStartX = t.clientX;
        touchStartY = t.clientY;
        touchMoved = false;
      }, { passive: true });

      canvas.addEventListener('touchmove', (e) => {
        if (state.mode !== 'playing' || touchMoved) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - touchStartX;
        const dy = t.clientY - touchStartY;
        if (Math.hypot(dx, dy) > 24) {
          touchMoved = true;
          if (Math.abs(dx) > Math.abs(dy)) {
            requestMove(dx > 0 ? 'right' : 'left');
          } else {
            requestMove(dy > 0 ? 'down' : 'up');
          }
        }
      }, { passive: true });

      canvas.addEventListener('touchend', (e) => {
        if (state.mode !== 'playing' || touchMoved) return;
        const rect = canvas.getBoundingClientRect();
        const t = e.changedTouches[0];
        const relX = (t.clientX - rect.left) / rect.width;
        const relY = (t.clientY - rect.top) / rect.height;
        if (relY > 0.82) requestMove('down');
        else if (relX < 0.26) requestMove('left');
        else if (relX > 0.74) requestMove('right');
        else requestMove('up');
      }, { passive: true });

      racine.querySelectorAll('.pad-btn').forEach(btn => {
        const trigger = (e) => {
          e.preventDefault();
          e.stopPropagation();
          requestMove(btn.dataset.dir);
        };
        btn.addEventListener('touchstart', trigger, { passive: false });
        btn.addEventListener('mousedown', trigger);
      });

      /* =========================================================================
         13. INTERACTIONS DE L'INTERFACE
      ========================================================================= */
      const topicSelect = racine.getElementById('topic-select');

      function populateTopics(grade) {
        const list = GRADE_TOPICS[grade] || [];
        topicSelect.innerHTML = `<option value="all">Toutes les notions (${gradeLabels[grade]})</option>` +
          list.map(t => `<option value="${t.id}">${t.label}</option>`).join('');
        selectedTopic = 'all';
        state.topic = 'all';
      }

      function syncGradeButtons() {
        racine.querySelectorAll('.grade-btn').forEach(btn => {
          btn.classList.toggle('active', btn.dataset.grade === selectedGrade);
        });
        racine.querySelectorAll('#play-modes .mode-btn').forEach(btn => {
          btn.classList.toggle('active', btn.dataset.playmode === selectedPlayMode);
        });
        const wrapEl = racine.getElementById('toggle-wrap');
        const wrapPill = racine.getElementById('wrap-pill');
        wrapEl.classList.toggle('active', selectedWrap);
        wrapEl.setAttribute('aria-checked', selectedWrap ? 'true' : 'false');
        wrapPill.textContent = selectedWrap ? 'ON' : 'OFF';
        racine.getElementById('start-record').textContent =
          `🏆 Record (${gradeLabels[selectedGrade]}) : ${getBestScore(selectedGrade)}`;
      }

      const toggleWrapEl = racine.getElementById('toggle-wrap');
      const handleWrapToggle = (e) => {
        if (e.type === 'keydown' && e.key !== ' ' && e.key !== 'Enter') return;
        if (e.type === 'keydown') e.preventDefault();
        selectedWrap = !selectedWrap;
        state.wrapEdges = selectedWrap;
        ecrire('ltp_wrap', selectedWrap ? '1' : '0');
        syncGradeButtons();
      };
      toggleWrapEl.addEventListener('click', handleWrapToggle);
      toggleWrapEl.addEventListener('keydown', handleWrapToggle);

      racine.querySelectorAll('.grade-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          selectedGrade = btn.dataset.grade;
          state.grade = selectedGrade;
          if (!options.niveau) ecrire('ltp_grade', selectedGrade);
          populateTopics(selectedGrade);
          syncGradeButtons();
        });
      });

      racine.querySelectorAll('#play-modes .mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          selectedPlayMode = btn.dataset.playmode;
          state.playMode = selectedPlayMode;
          if (!options.mode) ecrire('ltp_playmode', selectedPlayMode);
          syncGradeButtons();
        });
      });

      topicSelect.addEventListener('change', () => {
        selectedTopic = topicSelect.value;
        state.topic = selectedTopic;
      });

      racine.getElementById('btn-play').addEventListener('click', () => startGame(selectedGrade));
      racine.getElementById('btn-replay').addEventListener('click', () => startGame(selectedGrade));
      racine.getElementById('btn-change-grade').addEventListener('click', () => {
        state.mode = 'start';
        racine.getElementById('gameover-overlay').classList.add('hidden');
        syncGradeButtons();
        racine.getElementById('start-overlay').classList.remove('hidden');
      });

      const btnMute = racine.getElementById('btn-mute');
      btnMute.textContent = audio.muted ? '🔇' : '🔊';
      btnMute.addEventListener('click', () => {
        const m = audio.toggleMute();
        btnMute.textContent = m ? '🔇' : '🔊';
      });

      function togglePause() {
        if (state.mode === 'playing') {
          state.mode = 'paused';
          racine.getElementById('pause-rule').innerHTML = afficherEnColonnes(ecrireMoins(state.rule.label));
          racine.getElementById('pause-overlay').classList.remove('hidden');
        } else if (state.mode === 'paused') {
          state.mode = 'playing';
          racine.getElementById('pause-overlay').classList.add('hidden');
        }
      }

      racine.getElementById('btn-menu').addEventListener('click', () => {
        if (state.mode === 'playing' || state.mode === 'paused') togglePause();
      });
      racine.getElementById('btn-resume').addEventListener('click', togglePause);
      racine.getElementById('btn-quit').addEventListener('click', () => {
        state.mode = 'start';
        racine.getElementById('pause-overlay').classList.add('hidden');
        syncGradeButtons();
        racine.getElementById('start-overlay').classList.remove('hidden');
      });

      // PAS D’ATTENTE DU CHARGEMENT : le module arrive APRÈS celui de la page,
      // et l'événement ne viendrait jamais. On démarre tout de suite.
      resizeCanvas();
      populateTopics(selectedGrade);
      verrouillerLesReglages();
      syncGradeButtons();
      ensureLanesUpTo(18);
      updateHUD(false);
      lastTs = performance.now();
      idBoucle = requestAnimationFrame(loop);

      return {
        /** Tout s'arrête : boucle, écouteurs, son, minuteurs. */
        arreter() {
          arrete = true;
          if (idBoucle) cancelAnimationFrame(idBoucle);
          for (const [cible, type, f, o] of ecouteurs) cible.removeEventListener(type, f, o);
          ecouteurs.length = 0;
          if (observateur) observateur.disconnect();
          clearTimeout(toastTimeout);
          if (audio.ctx && audio.ctx.state !== 'closed') audio.ctx.close().catch(() => {});
        },
        /** Pour les sondes : l'état du jeu, et un geste. */
        etat: () => state,
        bouger: (dir) => requestMove(dir),
        jouer: () => startGame(selectedGrade)
      };
}

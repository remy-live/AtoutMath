// MICRO-DÉFIS ÉCLAIRS MATH — le jeu de Rémy, porté tel quel.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 8 décembre (remarque 113), en joignant trois pages : « 3 jeux que
// j'aimerai intégrer ». Celle-ci est la deuxième. Ce fichier est SA page : ses
// styles, son gabarit et son script, dans l'ordre. Ses deux banques de
// questions vivent dans microDefisBanques.js, où elles sont corrigées et
// éprouvées ; le pont vers le logiciel est dans microDefis.js.
//
// CE QUI A CHANGÉ PAR RAPPORT À SA PAGE, ET POURQUOI — rien d'autre n'a bougé :
//
//   · LE JEU VIT DANS UNE RACINE D'OMBRE : ses styles posaient `*`,
//     `html, body` et des thèmes sur `body` ; dans l'ombre ils ne sortent
//     pas. `:root` devient `:host`, `body.skin-…` devient `:host(.skin-…)`, et
//     la borne prend la hauteur de la boîte, plus celle de la fenêtre.
//   · TOUT S'ARRÊTE EN QUITTANT : la boucle (sa page la relançait sans fin),
//     la musique, les écouteurs de la fenêtre, la roulette. Voir `arreter()`.
//     Le clavier n'est écouté que quand le jeu est à l'écran.
//   · « TOUCHE LE SOMMET » EST RETIRÉE (accord du 8 décembre, point 5).
//   · LE PROGRAMME DE CHAQUE CLASSE filtre les épreuves (`epreuvePourLeNiveau`).
//   · LE TEMPS MAJORÉ DE L'ÉLÈVE (remarque 107) allonge la mèche, la manche du
//     boss et la roulette ; « sans chrono » éteint la mèche.
//   · LES FRACTIONS S'EMPILENT ET LE MOINS EST LE VRAI MOINS, partout où la
//     page écrivait un calcul (`montrer`, `vraiMoins`).
//   · LE STOCKAGE PEUT ÊTRE REFUSÉ : `lire` et `ecrire` se taisent.
//   · LA SÉANCE PEUT IMPOSER LE NIVEAU, LE MODE ET LE THÈME : leurs boutons
//     quittent le menu.
//   · UNE MANCHE GAGNÉE REMONTE au logiciel (`options.surManche`) ; rien
//     d'autre — Rémy, remarque 115 : « 4. Pas de carnet ».

import { afficherEnColonnes } from '../core/maths/fractionColonne.js';
import {
    MentalBank, GeoBank, makeNumericDistractors, fmtDec, randInt, pick, shuffle,
    vraiMoins, epreuvePourLeNiveau
} from './microDefisBanques.js';

/** Les styles de sa page, pour la racine d'ombre. */
export const STYLE_MICRO = `
  /* ==========================================================================
     1. VARIABLES & THÈMES VISUELS (ARCADE NÉON, DOUX, TABLEAU NOIR, CAHIER)
     ========================================================================== */
  :host {
    --bg-outer: radial-gradient(circle at center, #1b133b 0%, #040308 100%);
    --bg-cabinet: #070512;
    --bg-screen: #100c26;
    --bg-panel: #1b153e;
    --bg-card: #130f30;
    --border-subtle: #352b70;
    --neon-cyan: #00f5ff;
    --neon-pink: #ff2a85;
    --neon-yellow: #ffe600;
    --neon-green: #00ff88;
    --neon-orange: #ff8800;
    --neon-purple: #b84dff;
    --neon-red: #ff2e3b;
    --stage-accent: #00f5ff;
    --text-main: #ffffff;
    --text-muted: #a6a0d6;
    --crt-opacity: 1;
    --font-display: 'Impact', 'Arial Black', system-ui, -apple-system, sans-serif;
    --font-ui: system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  }

  /* Thème 2 : Doux / Pastel */
  :host(.skin-soft) {
    --bg-outer: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
    --bg-cabinet: #1e293b;
    --bg-screen: #263348;
    --bg-panel: #334155;
    --bg-card: #1e293b;
    --border-subtle: #475569;
    --neon-cyan: #7dd3fc;
    --neon-pink: #f472b6;
    --neon-yellow: #fde047;
    --neon-green: #6ee7b7;
    --neon-orange: #fdba74;
    --neon-purple: #c4b5fd;
    --neon-red: #fca5a5;
    --stage-accent: #7dd3fc;
    --text-main: #f8fafc;
    --text-muted: #cbd5e1;
    --crt-opacity: 0;
  }

  /* Thème 3 : Tableau Noir */
  :host(.skin-chalk) {
    --bg-outer: radial-gradient(circle at center, #2c3531 0%, #111614 100%);
    --bg-cabinet: #14211b;
    --bg-screen: #1b2e25;
    --bg-panel: #243b30;
    --bg-card: #16261f;
    --border-subtle: #3d5a4c;
    --neon-cyan: #a5f3fc;
    --neon-pink: #fbcfe8;
    --neon-yellow: #fef08a;
    --neon-green: #bbf7d0;
    --neon-orange: #fed7aa;
    --neon-purple: #ddd6fe;
    --neon-red: #fecaca;
    --stage-accent: #fef08a;
    --text-main: #f5f5f4;
    --text-muted: #a8a29e;
    --crt-opacity: 0;
  }

  /* Thème 4 : Papier Millimétré / Cahier Clair */
  :host(.skin-paper) {
    --bg-outer: linear-gradient(135deg, #cbd5e1 0%, #94a3b8 100%);
    --bg-cabinet: #f8fafc;
    --bg-screen: #ffffff;
    --bg-panel: #f1f5f9;
    --bg-card: #f8fafc;
    --border-subtle: #cbd5e1;
    --neon-cyan: #0284c7;
    --neon-pink: #db2777;
    --neon-yellow: #d97706;
    --neon-green: #059669;
    --neon-orange: #ea580c;
    --neon-purple: #7c3aed;
    --neon-red: #dc2626;
    --stage-accent: #0284c7;
    --text-main: #0f172a;
    --text-muted: #475569;
    --crt-opacity: 0;
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }

  :host {
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: var(--bg-outer);
    color: var(--text-main);
    font-family: var(--font-ui);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* ==========================================================================
     2. BORNE D'ARCADE ADAPTATIVE
     ========================================================================== */
  #arcade-cabinet {
    position: relative;
    width: 100%;
    max-width: 1020px;
    height: 100%;
    background: var(--bg-screen);
    border: 4px solid var(--stage-accent);
    box-shadow: 0 0 0 4px var(--bg-cabinet), 0 14px 40px rgba(0, 0, 0, 0.45);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    transition: border-color 0.35s ease, background 0.3s ease;
  }

  :host(.skin-paper) #arcade-cabinet {
    background-image:
      linear-gradient(to right, rgba(2, 132, 199, 0.08) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(2, 132, 199, 0.08) 1px, transparent 1px);
    background-size: 22px 22px;
  }

  #arcade-cabinet.fever-mode {
    border-color: var(--neon-yellow);
    animation: feverPulse 0.4s infinite alternate;
  }

  @keyframes feverPulse {
    from { box-shadow: 0 0 0 4px var(--bg-cabinet), 0 0 18px rgba(255, 230, 0, 0.5); }
    to { box-shadow: 0 0 0 4px var(--bg-cabinet), 0 0 34px rgba(255, 42, 133, 0.7); }
  }

  #arcade-cabinet.shake {
    animation: cabinetShake 0.32s cubic-bezier(.36,.07,.19,.97) both;
  }

  @keyframes cabinetShake {
    10%, 90% { transform: translate3d(-4px, 0, 0); }
    20%, 80% { transform: translate3d(5px, 2px, 0); }
    30%, 50%, 70% { transform: translate3d(-6px, -2px, 0); }
    40%, 60% { transform: translate3d(6px, 0, 0); }
  }

  #crt-overlay {
    position: absolute;
    inset: 0;
    opacity: var(--crt-opacity);
    background: repeating-linear-gradient(
      to bottom,
      rgba(255, 255, 255, 0) 0px,
      rgba(255, 255, 255, 0) 2px,
      rgba(0, 0, 0, 0.14) 3px,
      rgba(0, 0, 0, 0.14) 4px
    );
    pointer-events: none;
    z-index: 50;
  }

  #fx-canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 45;
  }

  /* ==========================================================================
     3. BANDEAU SUPÉRIEUR (HUD)
     ========================================================================== */
  #top-hud {
    position: relative;
    z-index: 20;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    padding: 7px 12px;
    background: var(--bg-panel);
    border-bottom: 3px solid var(--border-subtle);
    min-height: 52px;
    flex-shrink: 0;
  }

  .hud-group {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  .hud-badge {
    background: var(--bg-cabinet);
    border: 2px solid var(--neon-cyan);
    border-radius: 9px;
    padding: 3px 8px;
    font-weight: 800;
    font-size: clamp(0.7rem, 1.85vw, 0.86rem);
    letter-spacing: 0.4px;
    color: var(--neon-cyan);
    white-space: nowrap;
  }
  .hud-badge.yellow { border-color: var(--neon-yellow); color: var(--neon-yellow); }
  .hud-badge.pink { border-color: var(--neon-pink); color: var(--neon-pink); }
  .hud-badge.green { border-color: var(--neon-green); color: var(--neon-green); }
  .hud-badge.purple { border-color: var(--neon-purple); color: var(--neon-purple); }
  .hud-badge.gold { border-color: var(--neon-orange); color: var(--neon-orange); }

  #batteries-container {
    display: flex;
    align-items: center;
    gap: 5px;
    background: var(--bg-cabinet);
    padding: 4px 8px;
    border-radius: 9px;
    border: 2px solid var(--border-subtle);
  }

  .battery {
    position: relative;
    width: 16px;
    height: 22px;
    border: 2px solid #889;
    border-radius: 3px;
    background: rgba(128, 128, 128, 0.2);
    transition: transform 0.25s ease, opacity 0.25s ease;
  }
  .battery::before {
    content: '';
    position: absolute;
    top: -4px;
    left: 3px;
    width: 6px;
    height: 2px;
    background: #889;
  }
  .battery.active {
    border-color: var(--neon-green);
    background: var(--neon-green);
  }
  .battery.active::before { background: var(--neon-green); }
  .battery.lost {
    opacity: 0.25;
    transform: scale(0.84);
  }

  .hud-icon-btn {
    background: var(--bg-cabinet);
    border: 2px solid var(--border-subtle);
    color: var(--text-main);
    border-radius: 9px;
    padding: 0 9px;
    height: 33px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    cursor: pointer;
    font-size: 0.85rem;
    font-weight: 800;
    transition: transform 0.1s, border-color 0.2s;
  }
  @media (hover: hover) { .hud-icon-btn:hover { border-color: var(--neon-cyan); } }
  .hud-icon-btn:active { transform: scale(0.92); }

  /* ==========================================================================
     4. ÉCRANS PRINCIPAUX
     ========================================================================== */
  #stage {
    position: relative;
    flex: 1;
    width: 100%;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .screen {
    position: absolute;
    inset: 0;
    display: none;
    pointer-events: none;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 10px 14px;
    text-align: center;
    z-index: 10;
  }
  .screen.active {
    display: flex;
    pointer-events: auto;
  }

  /* --- ÉCRAN D'ACCUEIL --- */
  #screen-title {
    justify-content: space-between;
    padding: 10px 16px 12px;
    gap: 6px;
  }

  .arcade-marquee {
    padding: 8px 18px;
    background: var(--bg-panel);
    border: 3px solid var(--neon-yellow);
    border-radius: 16px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
  }

  .game-title {
    font-family: var(--font-display);
    font-size: clamp(1.38rem, 4.3vw, 2.4rem);
    line-height: 1.04;
    letter-spacing: 1.2px;
    text-transform: uppercase;
    color: var(--neon-yellow);
  }

  .game-subtitle {
    margin-top: 3px;
    font-size: clamp(0.68rem, 1.75vw, 0.84rem);
    font-weight: 800;
    color: var(--neon-cyan);
    letter-spacing: 1.1px;
    text-transform: uppercase;
  }

  .config-grid {
    width: 100%;
    max-width: 840px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .config-block {
    background: var(--bg-panel);
    border: 2px solid var(--border-subtle);
    border-radius: 14px;
    padding: 6px 9px;
  }

  .config-label {
    font-size: 0.69rem;
    font-weight: 900;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.8px;
    margin-bottom: 4px;
    text-align: left;
    padding-left: 4px;
  }

  .pill-row { display: grid; gap: 6px; }
  .pill-row.cols-4 { grid-template-columns: repeat(4, 1fr); }
  .pill-row.cols-3 { grid-template-columns: repeat(3, 1fr); }
  .pill-row.cols-2 { grid-template-columns: repeat(2, 1fr); }

  .opt-btn {
    background: var(--bg-card);
    border: 2px solid var(--border-subtle);
    border-radius: 11px;
    padding: 6px 5px;
    color: var(--text-main);
    cursor: pointer;
    font-family: var(--font-ui);
    font-weight: 800;
    font-size: clamp(0.72rem, 1.95vw, 0.86rem);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    transition: transform 0.1s, border-color 0.15s, background 0.15s;
  }
  @media (hover: hover) { .opt-btn:hover { border-color: var(--neon-cyan); transform: translateY(-1px); } }
  .opt-btn.selected {
    background: var(--bg-screen);
    border-color: var(--neon-yellow);
    box-shadow: 0 0 0 2px var(--neon-yellow);
    color: var(--neon-yellow);
  }
  .opt-sub { font-size: 0.64rem; color: var(--text-muted); font-weight: 700; }
  .opt-btn.selected .opt-sub { color: var(--neon-green); }

  .home-actions {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .btn-play-main {
    background: linear-gradient(180deg, #ffe600 0%, #ff9900 100%);
    color: #110b29;
    border: 3px solid #ffffff;
    border-radius: 999px;
    padding: 10px 34px;
    font-family: var(--font-display);
    font-size: clamp(1.2rem, 3.2vw, 1.65rem);
    letter-spacing: 1.5px;
    cursor: pointer;
    box-shadow: 0 5px 0 #8a4b00, 0 8px 20px rgba(0, 0, 0, 0.35);
    transition: transform 0.1s;
  }
  @media (hover: hover) { .btn-play-main:hover { transform: scale(1.03); } }
  .btn-play-main:active { transform: translateY(3px); }

  .btn-secondary {
    background: var(--bg-panel);
    color: var(--text-main);
    border: 3px solid var(--neon-cyan);
    border-radius: 999px;
    padding: 9px 20px;
    font-family: var(--font-display);
    font-size: clamp(0.95rem, 2.5vw, 1.15rem);
    letter-spacing: 1px;
    cursor: pointer;
    box-shadow: 0 3px 0 var(--border-subtle);
  }

  /* --- OVERLAYS --- */
  #overlay-announce {
    position: absolute;
    inset: 0;
    z-index: 30;
    display: none;
    pointer-events: none;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: rgba(8, 6, 22, 0.78);
    padding: 16px;
  }
  #overlay-announce.active { display: flex; }

  #announce-tag {
    font-size: clamp(0.8rem, 2.1vw, 1rem);
    font-weight: 900;
    letter-spacing: 1.8px;
    text-transform: uppercase;
    padding: 4px 14px;
    border-radius: 999px;
    background: var(--neon-pink);
    color: #fff;
    margin-bottom: 10px;
  }

  #announce-text {
    font-family: var(--font-display);
    font-size: clamp(2.1rem, 7vw, 4.3rem);
    line-height: 1.05;
    text-transform: uppercase;
    color: #ffe600;
    text-shadow: 0 4px 0 #a35200, 0 8px 20px rgba(0, 0, 0, 0.6);
    animation: slamIn 0.32s cubic-bezier(0.17, 0.89, 0.32, 1.28) both;
  }

  #announce-sub {
    margin-top: 8px;
    font-size: clamp(0.95rem, 2.5vw, 1.25rem);
    font-weight: 800;
    color: #00f5ff;
  }

  @keyframes slamIn {
    0% { transform: scale(2.1) rotate(-4deg); opacity: 0; }
    100% { transform: scale(1) rotate(0deg); opacity: 1; }
  }

  #overlay-stamp {
    position: absolute;
    inset: 0;
    z-index: 35;
    display: none;
    pointer-events: none;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: rgba(6, 4, 16, 0.55);
  }
  #overlay-stamp.active { display: flex; }

  #stamp-box {
    padding: 12px 30px;
    border-radius: 18px;
    font-family: var(--font-display);
    font-size: clamp(2.4rem, 7.8vw, 4.7rem);
    letter-spacing: 3px;
    text-transform: uppercase;
    border: 6px solid currentColor;
    transform: rotate(-7deg);
    animation: stampImpact 0.25s cubic-bezier(0.18, 0.89, 0.32, 1.28) both;
  }
  #stamp-box.win { color: #00ff88; background: rgba(4, 38, 22, 0.94); }
  #stamp-box.lose { color: #ff2e3b; background: rgba(48, 6, 12, 0.94); transform: rotate(6deg); }

  #stamp-detail {
    margin-top: 10px;
    font-size: clamp(0.95rem, 2.6vw, 1.25rem);
    font-weight: 900;
    color: #fff;
    background: rgba(14, 10, 36, 0.92);
    padding: 5px 16px;
    border-radius: 999px;
    border: 2px solid rgba(255, 255, 255, 0.3);
  }

  @keyframes stampImpact {
    0% { transform: scale(2.3) rotate(-14deg); opacity: 0; }
    100% { transform: scale(1) rotate(-7deg); opacity: 1; }
  }

  /* --- ZONE MICRO-ÉPREUVE --- */
  #screen-play {
    justify-content: space-between;
    padding: 8px 14px 10px;
  }

  #microgame-header {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    z-index: 15;
  }

  #boss-progress { display: none; align-items: center; gap: 8px; }
  #boss-progress.active { display: flex; }
  .boss-pip {
    padding: 3px 11px;
    border-radius: 999px;
    font-size: 0.78rem;
    font-weight: 900;
    background: var(--bg-panel);
    border: 2px solid var(--neon-pink);
    color: var(--neon-pink);
  }
  .boss-pip.done { background: var(--neon-green); border-color: var(--neon-green); color: #082012; }
  .boss-pip.current { background: var(--neon-yellow); border-color: #fff; color: #16102e; transform: scale(1.06); }

  #microgame-prompt {
    font-size: clamp(0.95rem, 2.6vw, 1.38rem);
    font-weight: 900;
    color: var(--text-main);
    background: var(--bg-panel);
    border: 2px solid var(--stage-accent);
    border-radius: 12px;
    padding: 6px 16px;
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.2);
    max-width: 96%;
  }

  #arena {
    position: relative;
    flex: 1;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    padding: 4px;
  }

  /* ==========================================================================
     5. COMPOSANTS D'ÉPREUVES (BOUTONS, FIGURES AGRANDIES, SOLIDES)
     ========================================================================== */
  .choices-grid-4 {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
    width: 100%;
    max-width: 680px;
  }

  .arcade-choice-btn {
    position: relative;
    background: var(--bg-panel);
    border: 3px solid var(--neon-cyan);
    border-radius: 15px;
    padding: 11px 10px;
    color: var(--text-main);
    font-size: clamp(1.05rem, 3vw, 1.5rem);
    font-weight: 900;
    cursor: pointer;
    box-shadow: 0 4px 0 var(--border-subtle);
    transition: transform 0.08s, background 0.12s, border-color 0.12s;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 58px;
  }
  @media (hover: hover) { .arcade-choice-btn:hover { border-color: var(--neon-yellow); transform: translateY(-2px); } }
  .arcade-choice-btn:active { transform: translateY(3px); }
  .arcade-choice-btn.correct-flash { background: #00b359 !important; border-color: #ffffff !important; color: #fff !important; }
  .arcade-choice-btn.wrong-flash { background: #cc1122 !important; border-color: #ffffff !important; color: #fff !important; }

  .key-hint {
    position: absolute;
    top: 4px;
    left: 7px;
    font-size: 0.65rem;
    font-weight: 800;
    color: var(--text-muted);
    opacity: 0.85;
  }

  .calc-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    width: 100%;
    max-width: 680px;
  }

  .calc-display {
    width: 100%;
    max-width: 520px;
    padding: 12px 18px;
    background: var(--bg-card);
    border: 4px solid var(--neon-yellow);
    border-radius: 16px;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.22);
    font-family: var(--font-display);
    font-size: clamp(1.65rem, 4.9vw, 2.75rem);
    color: var(--text-main);
  }

  /* Schéma géométrique SVG AGRANDI */
  .geo-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    width: 100%;
    max-width: 720px;
  }

  .geo-svg-card {
    background: #130f30;
    border: 3px solid var(--neon-purple);
    border-radius: 18px;
    padding: 10px 22px;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28);
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    max-width: 440px;
  }

  .geo-svg-card svg {
    width: 100%;
    height: auto;
    max-height: 225px;
    display: block;
  }

  .geo-interactive-card {
    background: #130f30;
    border: 3px solid var(--neon-cyan);
    border-radius: 18px;
    padding: 12px;
    box-shadow: 0 6px 22px rgba(0, 0, 0, 0.3);
  }

  .geo-interactive-card svg {
    max-width: 100%;
    height: auto;
    max-height: 250px;
    display: block;
  }

  /* Vrai ou Faux */
  .tf-wrapper { display: flex; flex-direction: column; align-items: center; gap: 14px; width: 100%; max-width: 650px; }
  .tf-statement {
    width: 100%;
    padding: 16px 18px;
    background: var(--bg-card);
    border: 4px solid var(--neon-cyan);
    border-radius: 18px;
    font-size: clamp(1.35rem, 4.2vw, 2.4rem);
    font-weight: 900;
    color: var(--text-main);
  }
  .tf-buttons { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; width: 100%; }
  .tf-btn {
    padding: 15px 12px;
    border-radius: 16px;
    font-family: var(--font-display);
    font-size: clamp(1.3rem, 3.8vw, 2rem);
    letter-spacing: 1px;
    cursor: pointer;
    border: 4px solid #fff;
  }
  .tf-btn.true-btn { background: linear-gradient(180deg, #00e676 0%, #00994d 100%); color: #052212; }
  .tf-btn.false-btn { background: linear-gradient(180deg, #ff4d5a 0%, #b3001b 100%); color: #fff; }

  /* Ordre croissant */
  .order-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; max-width: 660px; }
  .order-card {
    position: relative;
    min-width: 106px;
    min-height: 96px;
    padding: 12px 16px;
    border-radius: 16px;
    background: var(--bg-panel);
    border: 4px solid var(--neon-cyan);
    box-shadow: 0 5px 0 var(--border-subtle);
    color: var(--text-main);
    font-size: clamp(1.2rem, 3.4vw, 1.75rem);
    font-weight: 900;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .order-card.picked { background: #008040; border-color: #00ff88; color: #fff; opacity: 0.72; pointer-events: none; }
  .order-rank {
    position: absolute;
    top: -10px;
    right: -10px;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: var(--neon-yellow);
    color: #120d2b;
    font-size: 0.92rem;
    font-weight: 900;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* Sabre laser */
  .slice-field { position: relative; width: 100%; height: 100%; touch-action: none; cursor: crosshair; }
  .slice-token {
    position: absolute;
    transform: translate(-50%, -50%);
    min-width: 78px;
    height: 78px;
    padding: 0 12px;
    border-radius: 50%;
    background: radial-gradient(circle at 30% 30%, #2f266e, #120e30);
    border: 4px solid var(--neon-cyan);
    color: #fff;
    font-size: clamp(1.1rem, 3vw, 1.48rem);
    font-weight: 900;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
  .slice-token.sliced { transform: translate(-50%, -50%) scale(0.15) rotate(45deg); opacity: 0; transition: all 0.22s ease-out; pointer-events: none; }

  /* Stop-Roulette */
  .roulette-wrapper { display: flex; flex-direction: column; align-items: center; gap: 14px; width: 100%; max-width: 680px; }
  .roulette-strip {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 8px;
    width: 100%;
    padding: 10px;
    background: var(--bg-card);
    border: 3px solid var(--neon-cyan);
    border-radius: 16px;
  }
  .roulette-slot {
    padding: 14px 6px;
    border-radius: 12px;
    background: var(--bg-panel);
    border: 3px solid var(--border-subtle);
    font-size: clamp(1.05rem, 3vw, 1.5rem);
    font-weight: 900;
    color: var(--text-main);
  }
  .roulette-slot.cursor {
    background: var(--neon-yellow);
    border-color: #ffffff;
    color: #110b29;
    transform: scale(1.08);
  }
  .btn-stop-action {
    background: linear-gradient(180deg, #ff2a85 0%, #b3004b 100%);
    color: #fff;
    border: 4px solid #fff;
    border-radius: 999px;
    padding: 12px 34px;
    font-family: var(--font-display);
    font-size: clamp(1.2rem, 3.6vw, 1.75rem);
    cursor: pointer;
  }

  /* Balance */
  .balance-wrapper { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; max-width: 680px; }
  .scale-visual { display: flex; flex-direction: column; align-items: center; width: 100%; max-width: 440px; }
  .scale-beam {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    padding: 0 14px 6px;
    border-bottom: 6px solid var(--neon-yellow);
    transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .scale-beam.tilted-left { transform: rotate(-7deg); }
  .scale-beam.balanced { transform: rotate(0deg); border-color: var(--neon-green); }
  .scale-pan {
    min-width: 120px;
    padding: 8px 12px;
    background: var(--bg-panel);
    border: 3px solid var(--neon-cyan);
    border-radius: 12px;
    font-size: clamp(1rem, 2.8vw, 1.35rem);
    font-weight: 900;
    color: var(--text-main);
  }
  .scale-pan.mystery { border-style: dashed; border-color: var(--neon-pink); color: var(--neon-pink); }
  .scale-base { width: 0; height: 0; border-left: 18px solid transparent; border-right: 18px solid transparent; border-bottom: 24px solid var(--neon-yellow); }

  /* Cibles mobiles */
  .target-field { position: relative; width: 100%; height: 100%; }
  .moving-target {
    position: absolute;
    transform: translate(-50%, -50%);
    min-width: 76px;
    height: 76px;
    padding: 0 10px;
    border-radius: 50%;
    background: radial-gradient(circle, #ff2a85 0%, #8f003c 65%, #ffffff 68%, #ffffff 76%, #ff2a85 79%);
    border: 3px solid #fff;
    color: #fff;
    font-size: clamp(1rem, 2.8vw, 1.38rem);
    font-weight: 900;
    text-shadow: 0 2px 4px #000;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  /* Relie les paires */
  .pairs-container {
    position: relative;
    width: 100%;
    max-width: 660px;
    height: 100%;
    max-height: 290px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 4px 10px;
  }
  .pairs-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  .pairs-col { display: flex; flex-direction: column; justify-content: space-around; height: 100%; gap: 8px; z-index: 2; }
  .pair-node {
    min-width: clamp(120px, 32vw, 175px);
    padding: 11px 14px;
    background: var(--bg-panel);
    border: 3px solid var(--neon-cyan);
    border-radius: 13px;
    color: var(--text-main);
    font-size: clamp(0.98rem, 2.7vw, 1.25rem);
    font-weight: 900;
    cursor: pointer;
  }
  .pair-node.selected { background: var(--neon-yellow); border-color: #fff; color: #120d2b; }
  .pair-node.matched { background: #007a3d; border-color: #00ff88; color: #fff; pointer-events: none; }

  /* --- ÉCRAN GAME OVER --- */
  .gameover-card {
    background: var(--bg-panel);
    border: 4px solid var(--neon-pink);
    border-radius: 22px;
    padding: 18px 24px;
    max-width: 540px;
    width: 100%;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
  }
  .gameover-title { font-family: var(--font-display); font-size: clamp(1.9rem, 5.8vw, 3rem); color: var(--neon-red); margin-bottom: 6px; }
  #new-record-badge { display: none; background: var(--neon-yellow); color: #100d26; font-weight: 900; padding: 4px 14px; border-radius: 999px; font-size: 0.88rem; margin-bottom: 10px; }
  .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 12px 0 16px; }
  .stat-box { background: var(--bg-card); border: 2px solid var(--border-subtle); border-radius: 13px; padding: 9px 6px; }
  .stat-label { font-size: 0.7rem; text-transform: uppercase; color: var(--text-muted); font-weight: 800; }
  .stat-val { font-family: var(--font-display); font-size: 1.55rem; color: var(--neon-cyan); margin-top: 2px; }
  .gameover-actions { display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; }

  /* Modale Aide */
  #help-modal {
    position: absolute;
    inset: 0;
    z-index: 42;
    display: none;
    pointer-events: none;
    align-items: center;
    justify-content: center;
    background: rgba(8, 6, 20, 0.88);
    padding: 16px;
  }
  #help-modal.active { display: flex; pointer-events: auto; }
  .help-card {
    background: var(--bg-panel);
    border: 3px solid var(--neon-cyan);
    border-radius: 20px;
    padding: 16px 20px;
    max-width: 560px;
    width: 100%;
    text-align: left;
  }
  .help-card h2 { font-family: var(--font-display); color: var(--neon-yellow); font-size: 1.45rem; margin-bottom: 8px; }
  .help-list { list-style: none; display: flex; flex-direction: column; gap: 7px; font-size: 0.86rem; color: var(--text-main); margin-bottom: 12px; }
  .help-list b { color: var(--neon-cyan); }

  /* Mèche de bombe */
  #bomb-footer {
    position: relative;
    width: 100%;
    height: 42px;
    background: var(--bg-cabinet);
    border-top: 3px solid var(--border-subtle);
    flex-shrink: 0;
    z-index: 20;
  }
  #fuse-canvas { width: 100%; height: 100%; display: block; }

  /* ── CE QUE LE LOGICIEL AJOUTE (voir l'en-tête de microDefisMoteur.js) ── */
  .fraction { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; line-height: 1.05; }
  .fraction-num { padding: 0 .15em; }
  .fraction-den { padding: 0 .15em; border-top: 2px solid currentColor; }
  [data-md-verrou] { display: none !important; }
`;

/** Son gabarit, tel quel. */
export const GABARIT_MICRO = `<div id="arcade-cabinet">
  <div id="crt-overlay"></div>
  <canvas id="fx-canvas"></canvas>

  <!-- Bandeau supérieur (HUD) -->
  <header id="top-hud">
    <div class="hud-group">
      <div id="batteries-container" title="Batteries (Vies)">
        <div class="battery active"></div>
        <div class="battery active"></div>
        <div class="battery active"></div>
        <div class="battery active"></div>
      </div>
      <span class="hud-badge yellow" id="hud-grade">6ème</span>
      <span class="hud-badge purple" id="hud-mode">ARCADE</span>
      <span class="hud-badge" id="hud-round">MANCHE #00</span>
      <span class="hud-badge gold" id="hud-combo">COMBO x1</span>
    </div>

    <div class="hud-group">
      <span class="hud-badge green" id="hud-tempo">120 BPM</span>
      <span class="hud-badge pink" id="hud-score">0 PTS</span>
      <button type="button" id="btn-skin" class="hud-icon-btn" title="Changer le style visuel">🎨</button>
      <button type="button" id="btn-help" class="hud-icon-btn" title="Règles & Commandes">?</button>
      <button type="button" id="btn-mute" class="hud-icon-btn" title="Son ON / OFF">🔊</button>
    </div>
  </header>

  <!-- Zone centrale -->
  <main id="stage">

    <!-- 1. ÉCRAN D'ACCUEIL -->
    <section id="screen-title" class="screen active">
      <div class="arcade-marquee">
        <h1 class="game-title">MICRO-DÉFIS ÉCLAIRS MATH</h1>
        <div class="game-subtitle">⚡ 25 ÉPREUVES • CALCUL MENTAL & GÉOMÉTRIE CODÉE • STYLES AU CHOIX ⚡</div>
      </div>

      <div class="config-grid">
        <div class="config-block">
          <div class="config-label">1. Niveau scolaire (programme officiel) :</div>
          <div class="pill-row cols-4" id="grade-row">
            <button type="button" class="opt-btn selected" data-grade="6">
              <span>6ème</span>
              <span class="opt-sub" id="rec-6">Rec: 0 • Max x1</span>
            </button>
            <button type="button" class="opt-btn" data-grade="5">
              <span>5ème</span>
              <span class="opt-sub" id="rec-5">Rec: 0 • Max x1</span>
            </button>
            <button type="button" class="opt-btn" data-grade="4">
              <span>4ème</span>
              <span class="opt-sub" id="rec-4">Rec: 0 • Max x1</span>
            </button>
            <button type="button" class="opt-btn" data-grade="3">
              <span>3ème</span>
              <span class="opt-sub" id="rec-3">Rec: 0 • Max x1</span>
            </button>
          </div>
        </div>

        <div class="config-block">
          <div class="config-label">2. Mode de jeu :</div>
          <div class="pill-row cols-3" id="mode-row">
            <button type="button" class="opt-btn selected" data-mode="ARCADE">
              <span>🎮 ARCADE (4 🔋)</span>
              <span class="opt-sub" id="mode-rec-arcade">Rec: 0 PTS</span>
            </button>
            <button type="button" class="opt-btn" data-mode="SURVIE">
              <span>🔥 SURVIE (1 🔋)</span>
              <span class="opt-sub" id="mode-rec-survie">Rec: 0 manches</span>
            </button>
            <button type="button" class="opt-btn" data-mode="DOJO">
              <span>🎯 DOJO (Chill ∞)</span>
              <span class="opt-sub" id="mode-rec-dojo">Série max: 0</span>
            </button>
          </div>
        </div>

        <div class="pill-row cols-2">
          <div class="config-block">
            <div class="config-label">3. Difficulté :</div>
            <div class="pill-row cols-2" id="diff-row">
              <button type="button" class="opt-btn selected" data-diff="0">📈 PROGRESSIF</button>
              <button type="button" class="opt-btn" data-diff="1">★ FACILE</button>
              <button type="button" class="opt-btn" data-diff="2">★★ MOYEN</button>
              <button type="button" class="opt-btn" data-diff="3">★★★ DIFFICILE</button>
            </div>
          </div>

          <div class="config-block">
            <div class="config-label">4. Focus / Thème :</div>
            <div class="pill-row cols-3" id="theme-row" style="height: calc(100% - 20px);">
              <button type="button" class="opt-btn selected" data-theme="ALL">🎲 TOUT<br><span class="opt-sub">Mix</span></button>
              <button type="button" class="opt-btn" data-theme="CALC">🧠 CALCUL<br><span class="opt-sub">Mental</span></button>
              <button type="button" class="opt-btn" data-theme="GEO">📐 GÉOM.<br><span class="opt-sub">Figures</span></button>
            </div>
          </div>
        </div>

        <div class="config-block">
          <div class="config-label">5. Style visuel (ambiance au choix) :</div>
          <div class="pill-row cols-4" id="skin-row">
            <button type="button" class="opt-btn selected" data-skin="neon">⚡ ARCADE NÉON</button>
            <button type="button" class="opt-btn" data-skin="soft">🌿 DOUX / PASTEL</button>
            <button type="button" class="opt-btn" data-skin="chalk">🖍️ TABLEAU NOIR</button>
            <button type="button" class="opt-btn" data-skin="paper">📐 CAHIER CLAIR</button>
          </div>
        </div>
      </div>

      <div class="home-actions">
        <button type="button" id="btn-start" class="btn-play-main">▶ JOUER !</button>
        <button type="button" id="btn-home-help" class="btn-secondary">COMMANDES</button>
      </div>
    </section>

    <!-- 2. ZONE DE JEU -->
    <section id="screen-play" class="screen">
      <div id="microgame-header">
        <div id="boss-progress">
          <span class="boss-pip" id="boss-pip-1">ÉTAPE 1</span>
          <span class="boss-pip" id="boss-pip-2">ÉTAPE 2</span>
          <span class="boss-pip" id="boss-pip-3">ÉTAPE 3</span>
        </div>
        <div id="microgame-prompt">PRÊT !</div>
      </div>
      <div id="arena"></div>
    </section>

    <!-- 3. ÉCRAN FIN DE PARTIE -->
    <section id="screen-gameover" class="screen">
      <div class="gameover-card">
        <h2 class="gameover-title">PARTIE TERMINÉE !</h2>
        <div id="new-record-badge">🏆 NOUVEAU RECORD ! 🏆</div>
        <div class="stats-row">
          <div class="stat-box">
            <div class="stat-label">Score Final</div>
            <div class="stat-val" id="final-score">0</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">Manches</div>
            <div class="stat-val" id="final-rounds">0</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">Meilleur Combo</div>
            <div class="stat-val" id="final-combo" style="color: var(--neon-yellow);">x1</div>
          </div>
        </div>
        <div class="gameover-actions">
          <button type="button" id="btn-retry" class="btn-play-main">↻ REJOUER</button>
          <button type="button" id="btn-menu" class="btn-secondary">PARAMÈTRES</button>
        </div>
      </div>
    </section>

    <!-- OVERLAYS -->
    <div id="overlay-announce">
      <div id="announce-tag">MANCHE #01</div>
      <div id="announce-text">CALCUL ÉCLAIR !</div>
      <div id="announce-sub"></div>
    </div>

    <div id="overlay-stamp">
      <div id="stamp-box" class="win">BRAVO !</div>
      <div id="stamp-detail"></div>
    </div>

    <!-- MODALE AIDE -->
    <div id="help-modal">
      <div class="help-card">
        <h2>COMMANDES & RÈGLES EXPRESS</h2>
        <ul class="help-list">
          <li><b>🎮 Arcade (4 batteries) :</b> Enchaîne les défis ! Tous les 5 tours, le tempo accélère. Tous les 10 tours, un <b>Boss en 3 étapes</b> permet de regagner <b>+1 batterie</b>.</li>
          <li><b>🔥 Survie (1 batterie) :</b> Mort subite ! La moindre erreur met fin à la partie et le tempo grimpe toutes les 3 manches.</li>
          <li><b>🎯 Dojo (Chill ∞) :</b> Entraînement libre sans perdre de vie pour travailler un chapitre ou battre son record de série.</li>
          <li><b>⚡ Combo & Surchauffe :</b> 5 réussites d'affilée déclenchent la <b>SURCHAUFFE !</b> (points doublés).</li>
          <li><b>⌨️ Raccourcis :</b> Touches <b>1 à 4</b> pour choisir, <b>Flèches Gauche/Droite</b> pour Vrai/Faux, <b>Espace</b> pour Stop-Roulette, <b>Échap</b> pour quitter.</li>
        </ul>
        <button type="button" id="btn-close-help" class="btn-play-main" style="width:100%; font-size:1.1rem; padding:8px;">C'EST PARTI !</button>
      </div>
    </div>
  </main>

  <!-- Mèche de bombe -->
  <footer id="bomb-footer">
    <canvas id="fuse-canvas"></canvas>
  </footer>
</div>`;

/**
 * MONTE LE JEU dans une racine d'ombre déjà remplie de STYLE et de GABARIT.
 *
 * @param {ShadowRoot} racine
 * @param {object} [options]
 * @param {string} [options.niveau]  '6' | '5' | '4' | '3' — imposé par la séance
 * @param {string} [options.mode]    'ARCADE' | 'SURVIE' | 'DOJO'
 * @param {string} [options.theme]   'ALL' | 'CALC' | 'GEO'
 * @param {number} [options.coefTemps] 1 par défaut ; 1,33 pour un tiers-temps ;
 *        `Infinity` pour « sans chrono »
 * @param {(m:{epreuve:object, niveau:string, manche:number}) => void} [options.surManche]
 */
export function monterMicroDefis(racine, options = {}) {
  // ── CE QUE LE LOGICIEL AJOUTE AUTOUR DE SON SCRIPT ───────────────────────
  const lire = (cle) => { try { return localStorage.getItem(cle); } catch (e) { return null; } };
  const ecrire = (cle, v) => { try { localStorage.setItem(cle, v); } catch (e) { /* refusé : tant pis */ } };
  const alea = Math.random;
  const coefTemps = options.coefTemps === Infinity ? Infinity
    : (Number.isFinite(options.coefTemps) && options.coefTemps >= 1 ? options.coefTemps : 1);
  let arrete = false;
  let idBoucle = null;
  /** La grille à quatre en cours, pour les sondes (voir `bonneCase`). */
  let grilleCourante = null;
  const ecouteurs = [];
  const ecouter = (cible, type, f, o) => { cible.addEventListener(type, f, o); ecouteurs.push([cible, type, f, o]); };
  /** Le clavier est à nous quand le jeu est à l'écran, et pas pendant qu'on tape ailleurs. */
  const clavierPourNous = (e) => {
    const hote = racine.host;
    if (!hote || !hote.isConnected || !hote.getClientRects().length) return false;
    const t = e.target;
    return !(t && t !== hote && t.closest && t.closest('input, textarea, select, [contenteditable="true"]'));
  };
  /** Une touche d'épreuve, seulement si le clavier est à nous. */
  const garderLeClavier = (f) => (e) => { if (clavierPourNous(e)) f(e); };
  /** Un calcul à l'écran : vrai signe moins, fractions en colonnes, le reste échappé. */
  const montrer = (t) => afficherEnColonnes(vraiMoins(t));
  /** Les réglages imposés par la séance quittent le menu. */
  function verrouillerLesReglages() {
    const cacher = (id) => {
      const el = racine.getElementById(id);
      if (el && el.parentElement) el.parentElement.setAttribute('data-md-verrou', '');
    };
    const choisir = (id, attr, v) => racine.querySelectorAll('#' + id + ' .opt-btn')
      .forEach((b) => b.classList.toggle('selected', b.dataset[attr] === v));
    if (options.niveau) { cacher('grade-row'); choisir('grade-row', 'grade', options.niveau); }
    if (options.mode) { cacher('mode-row'); choisir('mode-row', 'mode', options.mode); }
    if (options.theme) { cacher('theme-row'); choisir('theme-row', 'theme', options.theme); }
  }



  /* ==========================================================================
     1. MOTEUR SONORE WEB AUDIO API
     ========================================================================== */
  class SynthArcadeAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.bpm = 120;
      this.isPlayingMusic = false;
      this.step = 0;
      this.timerId = null;
    }

    init() {
      try {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      } catch (e) {}
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.muted) this.stopMusic();
      return this.muted;
    }

    playTone(freq, type, duration, vol = 0.14, delay = 0, slideTo = null) {
      if (this.muted) return;
      try {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (e) {}
    }

    sfxClick() { this.playTone(720, 'triangle', 0.06, 0.12); }
    sfxTick() { this.playTone(980, 'square', 0.045, 0.09); }
    sfxSlash() { this.playTone(1150, 'sawtooth', 0.11, 0.14, 0, 260); }
    sfxAnnounce() {
      this.playTone(392, 'square', 0.08, 0.12, 0);
      this.playTone(523.25, 'square', 0.12, 0.13, 0.07);
    }
    sfxWin() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.playTone(f, 'triangle', 0.11, 0.16, i * 0.055));
    }
    sfxFever() {
      [587.33, 739.99, 880, 1174.66, 1479.98].forEach((f, i) => this.playTone(f, 'sawtooth', 0.12, 0.13, i * 0.05));
    }
    sfxLose() {
      this.playTone(260, 'sawtooth', 0.16, 0.17, 0, 180);
      this.playTone(175, 'sawtooth', 0.28, 0.18, 0.14, 95);
    }
    sfxSpeedUp() {
      [330, 392, 493.88, 587.33, 659.25, 783.99].forEach((f, i) => this.playTone(f, 'square', 0.09, 0.13, i * 0.055));
    }
    sfxBoss() {
      [146.83, 138.59, 130.81, 110].forEach((f, i) => this.playTone(f, 'sawtooth', 0.22, 0.18, i * 0.16));
    }

    startMusic(bpm = 120) {
      this.bpm = bpm;
      if (this.muted) return;
      this.init();
      this.isPlayingMusic = true;
      if (this.timerId) clearTimeout(this.timerId);
      const bass = [130.81, 130.81, 164.81, 196.00, 174.61, 174.61, 196.00, 246.94];
      const lead = [523.25, 0, 659.25, 587.33, 698.46, 0, 783.99, 987.77];

      const loop = () => {
        if (!this.isPlayingMusic || this.muted) return;
        const idx = this.step % 8;
        this.playTone(bass[idx], 'triangle', 0.13, 0.08);
        if (lead[idx] > 0) this.playTone(lead[idx], 'square', 0.08, 0.045);
        this.step++;
        const sixteenthMs = (60 / this.bpm / 2) * 1000;
        this.timerId = setTimeout(loop, sixteenthMs);
      };
      loop();
    }

    setTempo(bpm) { this.bpm = bpm; }
    stopMusic() {
      this.isPlayingMusic = false;
      if (this.timerId) { clearTimeout(this.timerId); this.timerId = null; }
    }
  }

  const audio = new SynthArcadeAudio();

  /* ==========================================================================
     5. EFFETS PARTICULES & MÈCHE DE BOMBE SUR CANVAS
     ========================================================================== */
  const cabinetEl = racine.getElementById('arcade-cabinet');
  const fxCanvas = racine.getElementById('fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');
  const fuseCanvas = racine.getElementById('fuse-canvas');
  const fuseCtx = fuseCanvas.getContext('2d');

  let particles = [];
  let slashTrail = [];

  function resizeCanvases() {
    try {
      const rect = cabinetEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        fxCanvas.width = rect.width;
        fxCanvas.height = rect.height;
      }
      const fRect = fuseCanvas.parentElement.getBoundingClientRect();
      if (fRect.width > 0 && fRect.height > 0) {
        fuseCanvas.width = fRect.width;
        fuseCanvas.height = fRect.height;
      }
    } catch (e) {}
  }
  const observateur = typeof ResizeObserver === 'function' ? new ResizeObserver(() => resizeCanvases()) : null;
  if (observateur) observateur.observe(cabinetEl);
  resizeCanvases();

  function spawnParticles(x, y, color = '#ffe600', count = 18) {
    for (let i = 0; i < count; i++) {
      const angle = alea() * Math.PI * 2;
      const speed = 2 + alea() * 5.5;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        life: 1,
        decay: 0.025 + alea() * 0.03,
        size: 3 + alea() * 4.5,
        color
      });
    }
  }

  function addSlashPoint(x, y) {
    slashTrail.push({ x, y, life: 1 });
    if (slashTrail.length > 16) slashTrail.shift();
  }

  function renderFXAndFuse(timeRatio, isPlaying) {
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);

    if (slashTrail.length > 1) {
      for (let i = 1; i < slashTrail.length; i++) {
        const p0 = slashTrail[i - 1], p1 = slashTrail[i];
        fxCtx.beginPath();
        fxCtx.moveTo(p0.x, p0.y);
        fxCtx.lineTo(p1.x, p1.y);
        fxCtx.strokeStyle = `rgba(0, 245, 255, ${p1.life * 0.9})`;
        fxCtx.lineWidth = p1.life * 9;
        fxCtx.lineCap = 'round';
        fxCtx.stroke();
      }
    }
    slashTrail.forEach((p) => (p.life -= 0.09));
    slashTrail = slashTrail.filter((p) => p.life > 0);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.life -= p.decay;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      fxCtx.globalAlpha = p.life;
      fxCtx.fillStyle = p.color;
      fxCtx.beginPath();
      fxCtx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      fxCtx.fill();
    }
    fxCtx.globalAlpha = 1;

    const w = fuseCanvas.width, h = fuseCanvas.height;
    fuseCtx.clearRect(0, 0, w, h);
    const bombX = 28, startX = w - 26, ropeY = h / 2;

    fuseCtx.fillStyle = '#24293d';
    fuseCtx.beginPath();
    fuseCtx.arc(bombX, ropeY + 2, 13, 0, Math.PI * 2);
    fuseCtx.fill();
    fuseCtx.strokeStyle = '#ff2e3b';
    fuseCtx.lineWidth = 2.5;
    fuseCtx.stroke();
    fuseCtx.fillStyle = '#ffe600';
    fuseCtx.font = 'bold 12px sans-serif';
    fuseCtx.textAlign = 'center';
    fuseCtx.fillText('💣', bombX, ropeY + 6);

    const ratio = isPlaying ? Math.max(0, Math.min(1, timeRatio)) : 1;
    const sparkX = bombX + 14 + (startX - (bombX + 14)) * ratio;

    fuseCtx.beginPath();
    fuseCtx.moveTo(bombX + 14, ropeY);
    fuseCtx.lineTo(startX, ropeY);
    fuseCtx.strokeStyle = 'rgba(130, 140, 175, 0.28)';
    fuseCtx.lineWidth = 5;
    fuseCtx.lineCap = 'round';
    fuseCtx.stroke();

    fuseCtx.beginPath();
    fuseCtx.moveTo(bombX + 14, ropeY);
    fuseCtx.lineTo(sparkX, ropeY);
    fuseCtx.strokeStyle = ratio < 0.25 ? '#ff2e3b' : '#ffb84d';
    fuseCtx.lineWidth = 6;
    fuseCtx.stroke();

    if (isPlaying && ratio > 0) {
      const r = 6 + alea() * 5;
      fuseCtx.fillStyle = ratio < 0.25 ? '#ff2e3b' : '#ffe600';
      fuseCtx.beginPath();
      fuseCtx.arc(sparkX, ropeY, r, 0, Math.PI * 2);
      fuseCtx.fill();
      if (alea() < 0.55) spawnParticles(sparkX, cabinetEl.height - h / 2, '#ffe600', 1);
    }
  }

  /* ==========================================================================
     6. HELPERS D'INTERFACE & CLAVIER
     ========================================================================== */
  const arena = racine.getElementById('arena');
  const microgamePrompt = racine.getElementById('microgame-prompt');
  let activeKeyHandler = null;
  let activeFrameCleanup = null;

  function clearArena() {
    arena.innerHTML = '';
    grilleCourante = null;
    if (activeKeyHandler) {
      window.removeEventListener('keydown', activeKeyHandler);
      activeKeyHandler = null;
    }
    if (activeFrameCleanup) {
      activeFrameCleanup();
      activeFrameCleanup = null;
    }
  }

  function createFourChoiceGrid(options, onSelect) {
    const grid = document.createElement('div');
    grid.className = 'choices-grid-4';
    const buttons = [];
    options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'arcade-choice-btn';
      btn.innerHTML = `<span class="key-hint">${idx + 1}</span><span>${montrer(opt.html)}</span>`;
      btn.addEventListener('click', (e) => {
        const rect = btn.getBoundingClientRect();
        const cx = e.clientX || rect.left + rect.width / 2;
        const cy = e.clientY || rect.top + rect.height / 2;
        onSelect(opt, btn, cx, cy);
      });
      grid.appendChild(btn);
      buttons.push({ opt, btn });
    });

    activeKeyHandler = (e) => {
      const k = parseInt(e.key, 10);
      if (k >= 1 && k <= buttons.length) {
        const target = buttons[k - 1];
        const rect = target.btn.getBoundingClientRect();
        onSelect(target.opt, target.btn, rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
    };
    window.addEventListener('keydown', activeKeyHandler = garderLeClavier(activeKeyHandler));
    grilleCourante = buttons;
    return grid;
  }

  /* ==========================================================================
     7. CATALOGUE DES 25 MICRO-ÉPREUVES (13 GÉOMÉTRIE + 12 CALCUL MENTAL)
     ========================================================================== */
  const MICROGAMES = [
    // --- A. 13 ÉPREUVES DE GÉOMÉTRIE ---
    {
      id: 'geo_angle_nature', category: 'GEO', banner: 'QUEL EST CET ANGLE ?',
      setup(onWin, onLose, diff) {
        const d = GeoBank.getAngleNature(gameState.grade, diff);
        microgamePrompt.textContent = vraiMoins(d.prompt);
        const wrap = document.createElement('div');
        wrap.className = 'geo-wrapper';
        wrap.innerHTML = `<div class="geo-svg-card">${d.svg}</div>`;
        let locked = false;
        const opts = shuffle(d.options.map((o) => ({ html: o, ok: o === d.ans })));
        wrap.appendChild(createFourChoiceGrid(opts, (item, btn, cx, cy) => {
          if (locked) return; locked = true;
          const r = cabinetEl.getBoundingClientRect();
          if (item.ok) { btn.classList.add('correct-flash'); spawnParticles(cx - r.left, cy - r.top, '#00ff88', 22); onWin(); }
          else { btn.classList.add('wrong-flash'); onLose(); }
        }));
        arena.appendChild(wrap);
      }
    },
    {
      id: 'geo_symmetry', category: 'GEO', banner: 'AXES DE SYMÉTRIE !',
      setup(onWin, onLose, diff) {
        const d = GeoBank.getSymmetryAxes(diff);
        microgamePrompt.textContent = vraiMoins(d.prompt);
        const wrap = document.createElement('div');
        wrap.className = 'geo-wrapper';
        wrap.innerHTML = `<div class="geo-svg-card">${d.svg}</div>`;
        let locked = false;
        const opts = shuffle(d.options.map((o) => ({ html: o, ok: o === d.ans })));
        wrap.appendChild(createFourChoiceGrid(opts, (item, btn, cx, cy) => {
          if (locked) return; locked = true;
          const r = cabinetEl.getBoundingClientRect();
          if (item.ok) { btn.classList.add('correct-flash'); spawnParticles(cx - r.left, cy - r.top, '#00ff88', 22); onWin(); }
          else { btn.classList.add('wrong-flash'); onLose(); }
        }));
        arena.appendChild(wrap);
      }
    },
    {
      id: 'geo_perimeter', category: 'GEO', banner: 'PÉRIMÈTRE ÉCLAIR !',
      setup(onWin, onLose, diff) {
        const d = GeoBank.getPerimeter(gameState.grade, diff);
        microgamePrompt.textContent = vraiMoins(d.prompt);
        const wrap = document.createElement('div');
        wrap.className = 'geo-wrapper';
        wrap.innerHTML = `<div class="geo-svg-card">${d.svg}</div>`;
        let locked = false;
        const opts = d.options.map((o) => ({ html: o, ok: o === d.ans }));
        wrap.appendChild(createFourChoiceGrid(opts, (item, btn, cx, cy) => {
          if (locked) return; locked = true;
          const r = cabinetEl.getBoundingClientRect();
          if (item.ok) { btn.classList.add('correct-flash'); spawnParticles(cx - r.left, cy - r.top, '#00ff88', 22); onWin(); }
          else { btn.classList.add('wrong-flash'); onLose(); }
        }));
        arena.appendChild(wrap);
      }
    },
    {
      id: 'geo_area', category: 'GEO', banner: 'AIRE EXPRESS !',
      setup(onWin, onLose, diff) {
        const d = GeoBank.getArea(gameState.grade, diff);
        microgamePrompt.textContent = vraiMoins(d.prompt);
        const wrap = document.createElement('div');
        wrap.className = 'geo-wrapper';
        wrap.innerHTML = `<div class="geo-svg-card">${d.svg}</div>`;
        let locked = false;
        const opts = d.options.map((o) => ({ html: o, ok: o === d.ans }));
        wrap.appendChild(createFourChoiceGrid(opts, (item, btn, cx, cy) => {
          if (locked) return; locked = true;
          const r = cabinetEl.getBoundingClientRect();
          if (item.ok) { btn.classList.add('correct-flash'); spawnParticles(cx - r.left, cy - r.top, '#00ff88', 22); onWin(); }
          else { btn.classList.add('wrong-flash'); onLose(); }
        }));
        arena.appendChild(wrap);
      }
    },
    {
      id: 'geo_missing_angle', category: 'GEO', banner: 'ANGLE MANQUANT !',
      setup(onWin, onLose, diff) {
        const d = GeoBank.getMissingAngle(gameState.grade, diff);
        microgamePrompt.textContent = vraiMoins(d.prompt);
        const wrap = document.createElement('div');
        wrap.className = 'geo-wrapper';
        wrap.innerHTML = `<div class="geo-svg-card">${d.svg}</div>`;
        let locked = false;
        const opts = d.options.map((o) => ({ html: o, ok: o === d.ans }));
        wrap.appendChild(createFourChoiceGrid(opts, (item, btn, cx, cy) => {
          if (locked) return; locked = true;
          const r = cabinetEl.getBoundingClientRect();
          if (item.ok) { btn.classList.add('correct-flash'); spawnParticles(cx - r.left, cy - r.top, '#00ff88', 22); onWin(); }
          else { btn.classList.add('wrong-flash'); onLose(); }
        }));
        arena.appendChild(wrap);
      }
    },
    {
      id: 'geo_coded_fig', category: 'GEO', banner: 'LIS LES CODAGES !',
      setup(onWin, onLose, diff) {
        const d = GeoBank.getCodedFigure(diff);
        microgamePrompt.textContent = vraiMoins(d.prompt);
        const wrap = document.createElement('div');
        wrap.className = 'geo-wrapper';
        wrap.innerHTML = `<div class="geo-svg-card">${d.svg}</div>`;
        let locked = false;
        const opts = shuffle(d.options.map((o) => ({ html: o, ok: o === d.ans })));
        wrap.appendChild(createFourChoiceGrid(opts, (item, btn, cx, cy) => {
          if (locked) return; locked = true;
          const r = cabinetEl.getBoundingClientRect();
          if (item.ok) { btn.classList.add('correct-flash'); spawnParticles(cx - r.left, cy - r.top, '#00ff88', 22); onWin(); }
          else { btn.classList.add('wrong-flash'); onLose(); }
        }));
        arena.appendChild(wrap);
      }
    },
    {
      id: 'geo_solid_3d', category: 'GEO', banner: 'SOLIDE 3D !',
      setup(onWin, onLose, diff) {
        const d = GeoBank.getSolid3D(diff, gameState.grade);
        microgamePrompt.textContent = vraiMoins(d.prompt);
        const wrap = document.createElement('div');
        wrap.className = 'geo-wrapper';
        wrap.innerHTML = `<div class="geo-svg-card">${d.svg}</div>`;
        let locked = false;
        const opts = d.options.map((o) => ({ html: o, ok: o === d.ans }));
        wrap.appendChild(createFourChoiceGrid(opts, (item, btn, cx, cy) => {
          if (locked) return; locked = true;
          const r = cabinetEl.getBoundingClientRect();
          if (item.ok) { btn.classList.add('correct-flash'); spawnParticles(cx - r.left, cy - r.top, '#00ff88', 22); onWin(); }
          else { btn.classList.add('wrong-flash'); onLose(); }
        }));
        arena.appendChild(wrap);
      }
    },
    {
      id: 'geo_pyth_conv', category: 'GEO', banner: 'MESURES & PYTHAGORE !',
      setup(onWin, onLose, diff) {
        const d = GeoBank.getPythagorasOrConv(gameState.grade, diff);
        microgamePrompt.textContent = vraiMoins(d.prompt);
        const wrap = document.createElement('div');
        wrap.className = 'geo-wrapper';
        if (d.svg) wrap.innerHTML = `<div class="geo-svg-card">${d.svg}</div>`;
        else wrap.innerHTML = `<div class="calc-display">${montrer(d.expr)}</div>`;
        let locked = false;
        const opts = shuffle(d.options.map((o) => ({ html: o, ok: o === d.ans })));
        wrap.appendChild(createFourChoiceGrid(opts, (item, btn, cx, cy) => {
          if (locked) return; locked = true;
          const r = cabinetEl.getBoundingClientRect();
          if (item.ok) { btn.classList.add('correct-flash'); spawnParticles(cx - r.left, cy - r.top, '#00ff88', 22); onWin(); }
          else { btn.classList.add('wrong-flash'); onLose(); }
        }));
        arena.appendChild(wrap);
      }
    },
    {
      id: 'geo_central_sym', category: 'GEO', banner: 'SYMÉTRIES !',
      setup(onWin, onLose, diff) {
        const d = GeoBank.getCentralSymmetry(gameState.grade, diff);
        microgamePrompt.textContent = vraiMoins(d.prompt);
        const wrap = document.createElement('div');
        wrap.className = 'geo-wrapper';
        wrap.innerHTML = `<div class="geo-svg-card">${d.svg}</div>`;
        let locked = false;
        const opts = shuffle(d.options.map((o) => ({ html: o, ok: o === d.ans })));
        wrap.appendChild(createFourChoiceGrid(opts, (item, btn, cx, cy) => {
          if (locked) return; locked = true;
          const r = cabinetEl.getBoundingClientRect();
          if (item.ok) { btn.classList.add('correct-flash'); spawnParticles(cx - r.left, cy - r.top, '#00ff88', 22); onWin(); }
          else { btn.classList.add('wrong-flash'); onLose(); }
        }));
        arena.appendChild(wrap);
      }
    },
    {
      id: 'geo_thales_scale', category: 'GEO', banner: 'AGRANDISSEMENT & THALÈS !',
      setup(onWin, onLose, diff) {
        const d = GeoBank.getThalesScale(gameState.grade, diff);
        microgamePrompt.textContent = vraiMoins(d.prompt);
        const wrap = document.createElement('div');
        wrap.className = 'geo-wrapper';
        if (d.svg) wrap.innerHTML = `<div class="geo-svg-card">${d.svg}</div>`;
        else wrap.innerHTML = `<div class="calc-display">${montrer(d.expr)}</div>`;
        let locked = false;
        const opts = shuffle(d.options.map((o) => ({ html: o, ok: o === d.ans })));
        wrap.appendChild(createFourChoiceGrid(opts, (item, btn, cx, cy) => {
          if (locked) return; locked = true;
          const r = cabinetEl.getBoundingClientRect();
          if (item.ok) { btn.classList.add('correct-flash'); spawnParticles(cx - r.left, cy - r.top, '#00ff88', 22); onWin(); }
          else { btn.classList.add('wrong-flash'); onLose(); }
        }));
        arena.appendChild(wrap);
      }
    },
    {
      id: 'geo_quad_props', category: 'GEO', banner: 'QUADRILATÈRES !',
      setup(onWin, onLose, diff) {
        const d = GeoBank.getQuadrilateralProps(gameState.grade, diff);
        microgamePrompt.textContent = vraiMoins(d.prompt);
        const wrap = document.createElement('div');
        wrap.className = 'geo-wrapper';
        wrap.innerHTML = `<div class="geo-svg-card">${d.svg}</div>`;
        let locked = false;
        const opts = shuffle(d.options.map((o) => ({ html: o, ok: o === d.ans })));
        wrap.appendChild(createFourChoiceGrid(opts, (item, btn, cx, cy) => {
          if (locked) return; locked = true;
          const r = cabinetEl.getBoundingClientRect();
          if (item.ok) { btn.classList.add('correct-flash'); spawnParticles(cx - r.left, cy - r.top, '#00ff88', 22); onWin(); }
          else { btn.classList.add('wrong-flash'); onLose(); }
        }));
        arena.appendChild(wrap);
      }
    },
    {
      id: 'geo_grid_point', category: 'GEO', banner: 'REPÈRE DU PLAN !',
      setup(onWin, onLose) {
        const pts = [
          { name: 'M', x: 2, y: 2 },
          { name: 'N', x: 4, y: 1 },
          { name: 'P', x: 1, y: 3 },
          { name: 'K', x: 3, y: 3 }
        ];
        const target = pick(pts);
        microgamePrompt.textContent = vraiMoins(`CLIQUE SUR LE POINT DE COORDONNÉES (${target.x} ; ${target.y}) !`);
        const card = document.createElement('div');
        card.className = 'geo-interactive-card';
        const ox = 52, oy = 182, step = 44;
        let gridLines = '';
        for (let i = 1; i <= 5; i++) {
          gridLines += `<line x1="${ox + i * step}" y1="22" x2="${ox + i * step}" y2="${oy}" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>`;
          gridLines += `<text x="${ox + i * step}" y="${oy + 18}" text-anchor="middle" fill="#a6a0d6" font-size="13">${i}</text>`;
        }
        for (let j = 1; j <= 3; j++) {
          gridLines += `<line x1="${ox}" y1="${oy - j * step}" x2="295" y2="${oy - j * step}" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>`;
          gridLines += `<text x="${ox - 14}" y="${oy - j * step + 5}" text-anchor="end" fill="#a6a0d6" font-size="13">${j}</text>`;
        }
        let dots = '';
        pts.forEach((p) => {
          const cx = ox + p.x * step, cy = oy - p.y * step;
          dots += `<g class="g-pt" data-name="${p.name}" style="cursor:pointer;">
            <circle cx="${cx}" cy="${cy}" r="18" fill="rgba(255,42,133,0.3)" stroke="#ff2a85" stroke-width="2.5"/>
            <text x="${cx}" y="${cy + 5}" text-anchor="middle" fill="#ffe600" font-size="15" font-weight="bold">${p.name}</text>
          </g>`;
        });
        card.innerHTML = `<svg viewBox="0 0 320 215" width="380" height="250">
          ${gridLines}
          <line x1="${ox}" y1="${oy}" x2="295" y2="${oy}" stroke="#00f5ff" stroke-width="3"/>
          <line x1="${ox}" y1="${oy}" x2="${ox}" y2="20" stroke="#00f5ff" stroke-width="3"/>
          <text x="${ox - 12}" y="${oy + 16}" fill="#00f5ff" font-size="13">0</text>
          ${dots}
        </svg>`;
        let locked = false;
        card.querySelectorAll('.g-pt').forEach((g) => {
          g.addEventListener('click', (e) => {
            if (locked) return; locked = true;
            const r = cabinetEl.getBoundingClientRect();
            if (g.dataset.name === target.name) {
              spawnParticles(e.clientX - r.left, e.clientY - r.top, '#00ff88', 24);
              onWin();
            } else { onLose(); }
          });
        });
        arena.appendChild(card);
      }
    },

    // --- B. 12 ÉPREUVES DE CALCUL MENTAL & NOMBRES ---
    {
      id: 'calc_flash', category: 'CALC', banner: 'CALCUL ÉCLAIR !',
      setup(onWin, onLose, diff) {
        const d = MentalBank.getQuickCalc(gameState.grade, diff);
        microgamePrompt.textContent = vraiMoins('CALCULE DE TÊTE LE PLUS VITE POSSIBLE !');
        const wrap = document.createElement('div');
        wrap.className = 'calc-wrapper';
        wrap.innerHTML = `<div class="calc-display">${montrer(d.expr)}</div>`;
        let locked = false;
        const opts = d.pool.map((v) => ({ html: d.fmt(v), ok: v === d.ans }));
        wrap.appendChild(createFourChoiceGrid(opts, (item, btn, cx, cy) => {
          if (locked) return; locked = true;
          const r = cabinetEl.getBoundingClientRect();
          if (item.ok) { btn.classList.add('correct-flash'); spawnParticles(cx - r.left, cy - r.top, '#00ff88', 22); onWin(); }
          else { btn.classList.add('wrong-flash'); onLose(); }
        }));
        arena.appendChild(wrap);
      }
    },
    {
      id: 'calc_comp', category: 'CALC', banner: 'COMPLÉMENT !',
      setup(onWin, onLose, diff) {
        const d = MentalBank.getComplement(gameState.grade, diff);
        microgamePrompt.textContent = vraiMoins(d.prompt);
        const wrap = document.createElement('div');
        wrap.className = 'calc-wrapper';
        wrap.innerHTML = `<div class="calc-display">${montrer(d.expr)}</div>`;
        let locked = false;
        const opts = d.pool.map((v) => ({ html: d.fmt(v), ok: v === d.ans }));
        wrap.appendChild(createFourChoiceGrid(opts, (item, btn, cx, cy) => {
          if (locked) return; locked = true;
          const r = cabinetEl.getBoundingClientRect();
          if (item.ok) { btn.classList.add('correct-flash'); spawnParticles(cx - r.left, cy - r.top, '#00ff88', 22); onWin(); }
          else { btn.classList.add('wrong-flash'); onLose(); }
        }));
        arena.appendChild(wrap);
      }
    },
    {
      id: 'calc_double', category: 'CALC', banner: 'DOUBLE OU MOITIÉ !',
      setup(onWin, onLose, diff) {
        const d = MentalBank.getDoubleHalf(gameState.grade, diff);
        microgamePrompt.textContent = vraiMoins(d.prompt);
        const wrap = document.createElement('div');
        wrap.className = 'calc-wrapper';
        wrap.innerHTML = `<div class="calc-display">${montrer(d.expr)}</div>`;
        let locked = false;
        const opts = d.pool.map((v) => ({ html: d.fmt(v), ok: v === d.ans }));
        wrap.appendChild(createFourChoiceGrid(opts, (item, btn, cx, cy) => {
          if (locked) return; locked = true;
          const r = cabinetEl.getBoundingClientRect();
          if (item.ok) { btn.classList.add('correct-flash'); spawnParticles(cx - r.left, cy - r.top, '#00ff88', 22); onWin(); }
          else { btn.classList.add('wrong-flash'); onLose(); }
        }));
        arena.appendChild(wrap);
      }
    },
    {
      id: 'calc_tf', category: 'CALC', banner: 'VRAI OU FAUX ?',
      setup(onWin, onLose, diff) {
        const d = MentalBank.getTrueFalse(gameState.grade, diff);
        microgamePrompt.textContent = vraiMoins('CETTE ÉGALITÉ EST-ELLE VRAIE OU FAUSSE ?');
        const wrap = document.createElement('div');
        wrap.className = 'tf-wrapper';
        wrap.innerHTML = `<div class="tf-statement">${montrer(d.statement)}</div>`;
        const row = document.createElement('div');
        row.className = 'tf-buttons';
        const btnT = document.createElement('button');
        btnT.type = 'button'; btnT.className = 'tf-btn true-btn'; btnT.textContent = '✔ VRAI (←)';
        const btnF = document.createElement('button');
        btnF.type = 'button'; btnF.className = 'tf-btn false-btn'; btnF.textContent = '✖ FAUX (→)';
        let locked = false;
        const answer = (choice, el) => {
          if (locked) return; locked = true;
          const rect = el.getBoundingClientRect(), r = cabinetEl.getBoundingClientRect();
          if (choice === d.isTrue) { spawnParticles(rect.left - r.left + rect.width / 2, rect.top - r.top + rect.height / 2, '#00ff88', 24); onWin(); }
          else { onLose(); }
        };
        btnT.addEventListener('click', () => answer(true, btnT));
        btnF.addEventListener('click', () => answer(false, btnF));
        activeKeyHandler = (e) => {
          if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'v') answer(true, btnT);
          if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'f') answer(false, btnF);
        };
        window.addEventListener('keydown', activeKeyHandler = garderLeClavier(activeKeyHandler));
        row.appendChild(btnT); row.appendChild(btnF);
        wrap.appendChild(row); arena.appendChild(wrap);
      }
    },
    {
      id: 'calc_prio', category: 'CALC', banner: 'PRIORITÉS !',
      setup(onWin, onLose, diff) {
        const d = MentalBank.getPriority(gameState.grade, diff);
        microgamePrompt.textContent = vraiMoins('RESPECTE LES PRIORITÉS OPÉRATOIRES !');
        const wrap = document.createElement('div');
        wrap.className = 'calc-wrapper';
        wrap.innerHTML = `<div class="calc-display">${montrer(d.expr)}</div>`;
        let locked = false;
        const opts = d.pool.map((v) => ({ html: d.fmt(v), ok: v === d.ans }));
        wrap.appendChild(createFourChoiceGrid(opts, (item, btn, cx, cy) => {
          if (locked) return; locked = true;
          const r = cabinetEl.getBoundingClientRect();
          if (item.ok) { btn.classList.add('correct-flash'); spawnParticles(cx - r.left, cy - r.top, '#00ff88', 22); onWin(); }
          else { btn.classList.add('wrong-flash'); onLose(); }
        }));
        arena.appendChild(wrap);
      }
    },
    {
      id: 'calc_prop', category: 'CALC', banner: 'PROPORTIONNALITÉ !',
      setup(onWin, onLose, diff) {
        const d = MentalBank.getProportionality(gameState.grade, diff);
        microgamePrompt.textContent = vraiMoins(d.prompt);
        const wrap = document.createElement('div');
        wrap.className = 'calc-wrapper';
        wrap.innerHTML = `<div class="calc-display" style="font-size:clamp(1.2rem,3.5vw,1.95rem);">${montrer(d.expr)}</div>`;
        let locked = false;
        const opts = d.pool.map((v) => ({ html: d.fmt(v), ok: v === d.ans }));
        wrap.appendChild(createFourChoiceGrid(opts, (item, btn, cx, cy) => {
          if (locked) return; locked = true;
          const r = cabinetEl.getBoundingClientRect();
          if (item.ok) { btn.classList.add('correct-flash'); spawnParticles(cx - r.left, cy - r.top, '#00ff88', 22); onWin(); }
          else { btn.classList.add('wrong-flash'); onLose(); }
        }));
        arena.appendChild(wrap);
      }
    },
    {
      id: 'calc_eq', category: 'CALC', banner: 'ÉQUATION MYSTÈRE !',
      setup(onWin, onLose, diff) {
        const d = MentalBank.getEquation(gameState.grade, diff);
        microgamePrompt.textContent = vraiMoins(d.prompt);
        const wrap = document.createElement('div');
        wrap.className = 'calc-wrapper';
        wrap.innerHTML = `<div class="calc-display">${montrer(d.expr)}</div>`;
        let locked = false;
        const opts = d.pool.map((v) => ({ html: d.fmt(v), ok: v === d.ans }));
        wrap.appendChild(createFourChoiceGrid(opts, (item, btn, cx, cy) => {
          if (locked) return; locked = true;
          const r = cabinetEl.getBoundingClientRect();
          if (item.ok) { btn.classList.add('correct-flash'); spawnParticles(cx - r.left, cy - r.top, '#00ff88', 22); onWin(); }
          else { btn.classList.add('wrong-flash'); onLose(); }
        }));
        arena.appendChild(wrap);
      }
    },
    {
      id: 'calc_order', category: 'CALC', banner: 'ORDRE CROISSANT !',
      setup(onWin, onLose, diff) {
        const items = MentalBank.getComparisonSet(gameState.grade, diff).slice(0, 3);
        const sortedVals = items.map((x) => x.val).sort((a, b) => a - b);
        microgamePrompt.textContent = vraiMoins('TOUCHE LES 3 NOMBRES DU PLUS PETIT AU PLUS GRAND !');
        const row = document.createElement('div');
        row.className = 'order-row';
        let step = 0, locked = false;
        items.forEach((it) => {
          const card = document.createElement('button');
          card.type = 'button'; card.className = 'order-card'; card.innerHTML = montrer(it.label);
          card.addEventListener('click', (e) => {
            if (locked || card.classList.contains('picked')) return;
            const r = cabinetEl.getBoundingClientRect();
            const cx = e.clientX || r.left + r.width / 2, cy = e.clientY || r.top + r.height / 2;
            if (Math.abs(it.val - sortedVals[step]) < 0.0001) {
              audio.sfxClick(); step++;
              card.classList.add('picked');
              const badge = document.createElement('span');
              badge.className = 'order-rank'; badge.textContent = step;
              card.appendChild(badge);
              spawnParticles(cx - r.left, cy - r.top, '#00ff88', 14);
              if (step === items.length) { locked = true; onWin(); }
            } else { locked = true; card.classList.add('wrong-flash'); onLose(); }
          });
          row.appendChild(card);
        });
        arena.appendChild(row);
      }
    },
    {
      id: 'calc_biggest', category: 'CALC', banner: 'LE PLUS GRAND !',
      setup(onWin, onLose, diff) {
        const items = MentalBank.getComparisonSet(gameState.grade, diff);
        const maxVal = Math.max(...items.map((x) => x.val));
        microgamePrompt.textContent = vraiMoins('CLIQUE SUR LA PLUS GRANDE VALEUR !');
        let locked = false;
        const opts = items.map((it) => ({ html: it.label, ok: it.val === maxVal }));
        arena.appendChild(createFourChoiceGrid(opts, (item, btn, cx, cy) => {
          if (locked) return; locked = true;
          const r = cabinetEl.getBoundingClientRect();
          if (item.ok) { btn.classList.add('correct-flash'); spawnParticles(cx - r.left, cy - r.top, '#00ff88', 22); onWin(); }
          else { btn.classList.add('wrong-flash'); onLose(); }
        }));
      }
    },
    {
      id: 'calc_intruder', category: 'CALC', banner: "L'INTRUS !",
      setup(onWin, onLose) {
        const d = MentalBank.getIntruder(gameState.grade);
        microgamePrompt.textContent = vraiMoins(d.prompt);
        let locked = false;
        const opts = d.items.map((it) => ({ html: it.label, ok: it.isIntruder }));
        arena.appendChild(createFourChoiceGrid(opts, (item, btn, cx, cy) => {
          if (locked) return; locked = true;
          const r = cabinetEl.getBoundingClientRect();
          if (item.ok) { btn.classList.add('correct-flash'); spawnParticles(cx - r.left, cy - r.top, '#ffe600', 22); onWin(); }
          else { btn.classList.add('wrong-flash'); onLose(); }
        }));
      }
    },
    {
      id: 'calc_slice', category: 'CALC', banner: 'SABRE LASER !',
      setup(onWin, onLose) {
        const is6 = gameState.grade === '6';
        microgamePrompt.textContent = vraiMoins(is6 ? 'GLISSE OU TOUCHE TOUS LES NOMBRES < 1 !' : 'GLISSE OU TOUCHE TOUS LES NOMBRES NÉGATIFS !');
        const field = document.createElement('div');
        field.className = 'slice-field';
        const targetPool = is6 ? ['0,4', '0,75', '1/4', '0,09', '1/2'] : ['-4', '-7', '-1,5', '-12', '-0,8'];
        const safePool = is6 ? ['2,5', '4', '1,8', '7', '12'] : ['5', '9', '3,2', '11', '0'];
        const raw = [
          ...shuffle(targetPool).slice(0, 3).map((t) => ({ label: t, isTarget: true })),
          ...shuffle(safePool).slice(0, 2).map((t) => ({ label: t, isTarget: false }))
        ];
        const aRect = arena.getBoundingClientRect();
        const W = Math.max(300, aRect.width || 600), H = Math.max(220, aRect.height || 300);
        let remainingTargets = 3, locked = false;
        const tokens = [];
        shuffle(raw).forEach((item, idx) => {
          const el = document.createElement('div');
          el.className = 'slice-token'; el.innerHTML = montrer(item.label);
          const tok = {
            el, isTarget: item.isTarget, sliced: false,
            x: 85 + ((idx + 0.5) * (W - 170)) / raw.length,
            y: 75 + (idx % 2) * 85,
            vx: (alea() < 0.5 ? 1 : -1) * 0.9,
            vy: (alea() < 0.5 ? 1 : -1) * 0.7
          };
          const handleHit = () => {
            if (locked || tok.sliced) return;
            tok.sliced = true; el.classList.add('sliced');
            audio.sfxSlash();
            spawnParticles(tok.x, tok.y + 80, tok.isTarget ? '#00ff88' : '#ff2e3b', 16);
            if (!tok.isTarget) { locked = true; onLose(); }
            else { remainingTargets--; if (remainingTargets <= 0) { locked = true; onWin(); } }
          };
          el.addEventListener('pointerdown', handleHit);
          field.appendChild(el); tokens.push(tok);
        });

        let pointerDown = false;
        field.addEventListener('pointerdown', () => (pointerDown = true));
        ecouter(window, 'pointerup', () => (pointerDown = false));
        field.addEventListener('pointermove', (e) => {
          const cRect = cabinetEl.getBoundingClientRect();
          addSlashPoint(e.clientX - cRect.left, e.clientY - cRect.top);
          if (!pointerDown && e.pointerType === 'mouse') return;
          const fRect = field.getBoundingClientRect();
          const px = e.clientX - fRect.left, py = e.clientY - fRect.top;
          tokens.forEach((tok) => {
            if (!tok.sliced && Math.hypot(px - tok.x, py - tok.y) < 46) {
              tok.sliced = true; tok.el.classList.add('sliced');
              audio.sfxSlash();
              spawnParticles(tok.x, tok.y + 80, tok.isTarget ? '#00ff88' : '#ff2e3b', 16);
              if (!tok.isTarget && !locked) { locked = true; onLose(); }
              else if (tok.isTarget && !locked) { remainingTargets--; if (remainingTargets <= 0) { locked = true; onWin(); } }
            }
          });
        });

        let rafId = null;
        const tick = () => {
          tokens.forEach((t) => {
            if (t.sliced) return;
            t.x += t.vx; t.y += t.vy;
            if (t.x < 48 || t.x > W - 48) t.vx *= -1;
            if (t.y < 48 || t.y > H - 48) t.vy *= -1;
            t.el.style.left = `${t.x}px`; t.el.style.top = `${t.y}px`;
          });
          rafId = requestAnimationFrame(tick);
        };
        tick();
        activeFrameCleanup = () => { if (rafId) cancelAnimationFrame(rafId); };
        arena.appendChild(field);
      }
    },
    {
      id: 'calc_roulette_balance_pairs', category: 'CALC', banner: 'DÉFI SPÉCIAL !',
      setup(onWin, onLose, diff) {
        const sub = randInt(0, 2);
        if (sub === 0) {
          // Stop-Roulette
          const k = randInt(3, 9);
          microgamePrompt.textContent = vraiMoins(`STOPPE LE CURSEUR SUR UN MULTIPLE DE ${k} !`);
          const wrap = document.createElement('div');
          wrap.className = 'roulette-wrapper';
          const strip = document.createElement('div');
          strip.className = 'roulette-strip';
          const good = k * randInt(2, 9);
          const bads = [];
          while (bads.length < 4) { const cand = randInt(4, 55); if (cand % k !== 0 && !bads.includes(cand)) bads.push(cand); }
          const values = shuffle([good, ...bads]);
          const slots = values.map((v) => { const s = document.createElement('div'); s.className = 'roulette-slot'; s.textContent = v; strip.appendChild(s); return s; });
          const stopBtn = document.createElement('button');
          stopBtn.type = 'button'; stopBtn.className = 'btn-stop-action'; stopBtn.textContent = '⏹ STOP ! (ESPACE)';
          let idx = 0, locked = false;
          const updateCursor = () => slots.forEach((s, i) => s.classList.toggle('cursor', i === idx));
          updateCursor();
          const interval = setInterval(() => { if (!locked) { idx = (idx + 1) % slots.length; updateCursor(); } }, Math.round(240 * coefTemps));
          const triggerStop = () => {
            if (locked) return; locked = true; clearInterval(interval);
            const chosen = values[idx], rect = slots[idx].getBoundingClientRect(), r = cabinetEl.getBoundingClientRect();
            if (chosen % k === 0) { spawnParticles(rect.left - r.left + rect.width / 2, rect.top - r.top + rect.height / 2, '#00ff88', 24); onWin(); }
            else { onLose(); }
          };
          stopBtn.addEventListener('click', triggerStop);
          activeKeyHandler = (e) => { if (e.code === 'Space' || e.key === ' ') { e.preventDefault(); triggerStop(); } };
          window.addEventListener('keydown', activeKeyHandler = garderLeClavier(activeKeyHandler));
          activeFrameCleanup = () => clearInterval(interval);
          wrap.appendChild(strip); wrap.appendChild(stopBtn); arena.appendChild(wrap);
        } else if (sub === 1) {
          // Balance
          const leftTotal = randInt(14, 34), rightKnown = randInt(5, leftTotal - 4), needed = leftTotal - rightKnown;
          microgamePrompt.textContent = vraiMoins('ÉQUILIBRE LES DEUX PLATEAUX !');
          const wrap = document.createElement('div');
          wrap.className = 'balance-wrapper';
          wrap.innerHTML = `<div class="scale-visual">
            <div class="scale-beam tilted-left" id="scale-beam">
              <div class="scale-pan">${leftTotal}</div>
              <div class="scale-pan mystery" id="right-pan">${rightKnown} + ?</div>
            </div>
            <div class="scale-base"></div>
          </div>`;
          let locked = false;
          const opts = makeNumericDistractors(needed, 3, [1, 2, 4, 5]).map((v) => ({ html: `+ ${v}`, ok: v === needed, val: v }));
          wrap.appendChild(createFourChoiceGrid(opts, (item, btn, cx, cy) => {
            if (locked) return; locked = true;
            const r = cabinetEl.getBoundingClientRect();
            if (item.ok) {
              racine.getElementById('scale-beam').className = 'scale-beam balanced';
              racine.getElementById('right-pan').textContent = `${rightKnown} + ${item.val}`;
              btn.classList.add('correct-flash');
              spawnParticles(cx - r.left, cy - r.top, '#00ff88', 22);
              onWin();
            } else { btn.classList.add('wrong-flash'); onLose(); }
          }));
          arena.appendChild(wrap);
        } else {
          // Paires
          microgamePrompt.textContent = vraiMoins('RELIE LES 3 PAIRES ÉQUIVALENTES !');
          const pairs = MentalBank.getPairs(gameState.grade);
          const container = document.createElement('div');
          container.className = 'pairs-container';
          const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          svg.setAttribute('class', 'pairs-svg');
          container.appendChild(svg);
          const colL = document.createElement('div'); colL.className = 'pairs-col';
          const colR = document.createElement('div'); colR.className = 'pairs-col';
          let selL = null, selR = null, matchedCount = 0, locked = false;
          const checkPair = () => {
            if (!selL || !selR || locked) return;
            if (selL.dataset.idx === selR.dataset.idx) {
              audio.sfxClick();
              selL.classList.remove('selected'); selR.classList.remove('selected');
              selL.classList.add('matched'); selR.classList.add('matched');
              const cRect = container.getBoundingClientRect(), lRect = selL.getBoundingClientRect(), rRect = selR.getBoundingClientRect();
              const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
              line.setAttribute('x1', lRect.right - cRect.left); line.setAttribute('y1', lRect.top - cRect.top + lRect.height / 2);
              line.setAttribute('x2', rRect.left - cRect.left); line.setAttribute('y2', rRect.top - cRect.top + rRect.height / 2);
              line.setAttribute('stroke', '#00ff88'); line.setAttribute('stroke-width', '5');
              svg.appendChild(line);
              selL = null; selR = null; matchedCount++;
              if (matchedCount === pairs.length) { locked = true; onWin(); }
            } else { locked = true; onLose(); }
          };
          shuffle(pairs.map((p, idx) => ({ text: p.l, idx }))).forEach((item) => {
            const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'pair-node';
            btn.textContent = item.text; btn.dataset.idx = item.idx;
            btn.addEventListener('click', () => {
              if (locked || btn.classList.contains('matched')) return;
              colL.querySelectorAll('.pair-node').forEach((n) => n.classList.remove('selected'));
              btn.classList.add('selected'); selL = btn; checkPair();
            });
            colL.appendChild(btn);
          });
          shuffle(pairs.map((p, idx) => ({ text: p.r, idx }))).forEach((item) => {
            const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'pair-node';
            btn.textContent = item.text; btn.dataset.idx = item.idx;
            btn.addEventListener('click', () => {
              if (locked || btn.classList.contains('matched')) return;
              colR.querySelectorAll('.pair-node').forEach((n) => n.classList.remove('selected'));
              btn.classList.add('selected'); selR = btn; checkPair();
            });
            colR.appendChild(btn);
          });
          container.appendChild(colL); container.appendChild(colR); arena.appendChild(container);
        }
      }
    }
  ];

  /* ==========================================================================
     8. GESTIONNAIRE DE PARTIE, MODES, THÈMES & BOUCLE TEMPORELLE
     ========================================================================== */
  const gameState = {
    grade: '6',
    mode: 'ARCADE',
    diffSetting: 0,
    theme: 'ALL',
    skin: 'neon',
    score: 0,
    round: 0,
    batteries: 4,
    combo: 0,
    maxCombo: 1,
    feverLeft: 0,
    bpm: 120,
    durationMs: 5500,
    phase: 'TITLE',
    phaseEndTime: 0,
    lastTickSecond: -1,
    lastGameId: '',
    bossStage: 0
  };

  const screenTitle = racine.getElementById('screen-title');
  const screenPlay = racine.getElementById('screen-play');
  const screenGameOver = racine.getElementById('screen-gameover');
  const overlayAnnounce = racine.getElementById('overlay-announce');
  const announceTag = racine.getElementById('announce-tag');
  const announceText = racine.getElementById('announce-text');
  const announceSub = racine.getElementById('announce-sub');
  const overlayStamp = racine.getElementById('overlay-stamp');
  const stampBox = racine.getElementById('stamp-box');
  const stampDetail = racine.getElementById('stamp-detail');
  const bossProgress = racine.getElementById('boss-progress');
  const helpModal = racine.getElementById('help-modal');

  function getRecordKey(grade, mode) {
    return `mdem_v4_${grade}_${mode}`;
  }

  function loadRecord(grade, mode) {
    try {
      const raw = lire(getRecordKey(grade, mode));
      return raw ? JSON.parse(raw) : { val: 0, combo: 1 };
    } catch (e) { return { val: 0, combo: 1 }; }
  }

  function saveRecord(grade, mode, val, combo) {
    try {
      const prev = loadRecord(grade, mode);
      let isNew = false;
      const next = { val: prev.val, combo: prev.combo };
      if (val > prev.val) { next.val = val; isNew = true; }
      if (combo > prev.combo) { next.combo = combo; }
      ecrire(getRecordKey(grade, mode), JSON.stringify(next));
      return isNew;
    } catch (e) { return false; }
  }

  function refreshHomeRecords() {
    ['6', '5', '4', '3'].forEach((g) => {
      const rArc = loadRecord(g, 'ARCADE');
      const el = racine.getElementById(`rec-${g}`);
      if (el) el.textContent = `Rec: ${rArc.val} • Max x${rArc.combo}`;
    });
    const g = gameState.grade;
    racine.getElementById('mode-rec-arcade').textContent = `Rec: ${loadRecord(g, 'ARCADE').val} PTS`;
    racine.getElementById('mode-rec-survie').textContent = `Rec: ${loadRecord(g, 'SURVIE').val} manches`;
    racine.getElementById('mode-rec-dojo').textContent = `Série max: x${loadRecord(g, 'DOJO').combo}`;
  }

  function showScreen(target) {
    [screenTitle, screenPlay, screenGameOver].forEach((s) => s.classList.remove('active'));
    if (target) target.classList.add('active');
  }

  function updateHUD() {
    racine.getElementById('hud-grade').textContent = `${gameState.grade}ème`;
    racine.getElementById('hud-mode').textContent = gameState.mode;
    racine.getElementById('hud-round').textContent = `MANCHE #${String(gameState.round).padStart(2, '0')}`;
    racine.getElementById('hud-tempo').textContent = `${gameState.bpm} BPM`;
    racine.getElementById('hud-score').textContent = `${gameState.score} PTS`;

    const comboEl = racine.getElementById('hud-combo');
    const mult = Math.max(1, gameState.combo);
    comboEl.textContent = gameState.feverLeft > 0 ? `🔥 SURCHAUFFE x${mult}` : `COMBO x${mult}`;
    cabinetEl.classList.toggle('fever-mode', gameState.feverLeft > 0);

    const batContainer = racine.getElementById('batteries-container');
    if (gameState.mode === 'DOJO') {
      batContainer.innerHTML = `<span style="font-weight:900; color:var(--neon-green); font-size:0.85rem;">∞ DOJO</span>`;
    } else if (gameState.mode === 'SURVIE') {
      batContainer.innerHTML = `<div class="battery ${gameState.batteries > 0 ? 'active' : 'lost'}"></div>`;
    } else {
      batContainer.innerHTML = '';
      for (let i = 0; i < 4; i++) {
        const b = document.createElement('div');
        b.className = `battery ${i < gameState.batteries ? 'active' : 'lost'}`;
        batContainer.appendChild(b);
      }
    }
  }

  function getEffectiveDifficulty() {
    if (gameState.diffSetting > 0) return gameState.diffSetting;
    if (gameState.round <= 5) return 1;
    if (gameState.round <= 12) return 2;
    return 3;
  }

  function getFilteredPool() {
    const auNiveau = MICROGAMES.filter((m) => epreuvePourLeNiveau(m.id, gameState.grade));
    if (gameState.theme === 'ALL') return auNiveau;
    return auNiveau.filter((m) => m.category === gameState.theme);
  }

  function pickMicrogame() {
    const pool = getFilteredPool();
    const candidates = pool.filter((m) => m.id !== gameState.lastGameId);
    const chosen = pick(candidates.length > 0 ? candidates : pool);
    gameState.lastGameId = chosen.id;
    return chosen;
  }

  function startGame() {
    audio.init();
    audio.sfxClick();
    gameState.score = 0;
    gameState.round = 0;
    gameState.combo = 0;
    gameState.maxCombo = 1;
    gameState.feverLeft = 0;
    gameState.batteries = gameState.mode === 'SURVIE' ? 1 : 4;
    gameState.bpm = 120;
    gameState.durationMs = 5500 * coefTemps;
    gameState.lastGameId = '';
    overlayAnnounce.classList.remove('active');
    overlayStamp.classList.remove('active');
    bossProgress.classList.remove('active');
    showScreen(screenPlay);
    updateHUD();
    audio.startMusic(gameState.bpm);
    prepareNextRound();
  }

  function prepareNextRound() {
    clearArena();
    overlayStamp.classList.remove('active');
    bossProgress.classList.remove('active');
    gameState.round++;
    updateHUD();

    const accelStep = gameState.mode === 'SURVIE' ? 3 : 5;
    if (gameState.round > 1 && (gameState.round - 1) % accelStep === 0) {
      gameState.bpm = Math.min(185, gameState.bpm + 10);
      gameState.durationMs = Math.max(3300 * coefTemps, gameState.durationMs - 400 * coefTemps);
      audio.setTempo(gameState.bpm);
      audio.sfxSpeedUp();
      announceTag.textContent = `PALIER #${gameState.round}`;
      announceText.textContent = 'TEMPO ACCÉLÉRÉ !';
      announceSub.textContent = `Cadence : ${gameState.bpm} BPM`;
      overlayAnnounce.classList.add('active');
      gameState.phase = 'SPEEDUP';
      gameState.phaseEndTime = performance.now() + 1250;
      return;
    }

    if (gameState.mode === 'ARCADE' && gameState.round % 10 === 0) {
      startBossAnnouncement();
      return;
    }

    launchStandardAnnounce();
  }

  function launchStandardAnnounce() {
    const mg = pickMicrogame();
    gameState.currentMicrogame = mg;
    const diff = getEffectiveDifficulty();
    const stars = '★'.repeat(diff);
    announceTag.textContent = `MANCHE #${String(gameState.round).padStart(2, '0')} • ${stars}`;
    announceText.textContent = mg.banner;
    announceSub.textContent = gameState.feverLeft > 0 ? '🔥 BONUS SURCHAUFFE ×2 ACTIF !' : '';
    overlayAnnounce.classList.add('active');
    audio.sfxAnnounce();
    gameState.phase = 'ANNOUNCE';
    gameState.phaseEndTime = performance.now() + 920;
  }

  function startCurrentMicrogame() {
    overlayAnnounce.classList.remove('active');
    clearArena();
    const diff = getEffectiveDifficulty();
    gameState.phase = 'PLAYING';
    gameState.lastTickSecond = -1;
    gameState.phaseEndTime = performance.now() + gameState.durationMs;
    gameState.currentMicrogame.setup(
      () => resolveMicrogame(true),
      () => resolveMicrogame(false),
      diff
    );
  }

  function resolveMicrogame(won) {
    if (gameState.phase !== 'PLAYING') return;
    gameState.phase = 'STAMP';
    clearArena();

    if (won) {
      if (options.surManche) options.surManche({ epreuve: gameState.currentMicrogame, niveau: gameState.grade, manche: gameState.round });
      gameState.combo++;
      if (gameState.combo > gameState.maxCombo) gameState.maxCombo = gameState.combo;

      if (gameState.combo > 0 && gameState.combo % 5 === 0) {
        gameState.feverLeft = 3;
        audio.sfxFever();
      } else {
        audio.sfxWin();
      }

      const mult = gameState.feverLeft > 0 ? 2 : 1;
      const gained = (100 + gameState.combo * 15) * mult;
      gameState.score += gained;
      if (gameState.feverLeft > 0) gameState.feverLeft--;

      stampBox.textContent = 'BRAVO !';
      stampBox.className = 'win';
      stampDetail.textContent = `+${gained} PTS • COMBO x${gameState.combo}`;
      spawnParticles(fxCanvas.width / 2, fxCanvas.height / 2, '#00ff88', 28);
    } else {
      audio.sfxLose();
      gameState.combo = 0;
      gameState.feverLeft = 0;
      cabinetEl.classList.remove('shake');
      void cabinetEl.offsetWidth;
      cabinetEl.classList.add('shake');

      if (gameState.mode !== 'DOJO') {
        gameState.batteries = Math.max(0, gameState.batteries - 1);
      }

      stampBox.textContent = 'RATÉ !';
      stampBox.className = 'lose';
      stampDetail.textContent = gameState.mode === 'DOJO'
        ? 'Pas grave en mode Dojo !'
        : (gameState.batteries > 0 ? `Il reste ${gameState.batteries} batterie(s)` : 'Plus aucune batterie !');
    }

    updateHUD();
    overlayStamp.classList.add('active');
    gameState.phaseEndTime = performance.now() + 920;
  }

  /* --- ÉPREUVE BOSS (3 ÉTAPES) --- */
  function startBossAnnouncement() {
    gameState.bossStage = 1;
    audio.sfxBoss();
    announceTag.textContent = `MANCHE #${gameState.round} • ÉPREUVE BOSS`;
    announceText.textContent = 'BOSS EN 3 ÉTAPES !';
    announceSub.textContent = 'Réussis les 3 défis pour gagner +1 🔋 !';
    overlayAnnounce.classList.add('active');
    gameState.phase = 'BOSS_ANNOUNCE';
    gameState.phaseEndTime = performance.now() + 1350;
  }

  function startBossStage() {
    overlayAnnounce.classList.remove('active');
    clearArena();
    bossProgress.classList.add('active');
    [1, 2, 3].forEach((n) => {
      const pip = racine.getElementById(`boss-pip-${n}`);
      pip.className = 'boss-pip' + (n < gameState.bossStage ? ' done' : n === gameState.bossStage ? ' current' : '');
    });

    const mg = pickMicrogame();
    gameState.phase = 'BOSS_PLAY';
    gameState.lastTickSecond = -1;
    gameState.phaseEndTime = performance.now() + 4200 * coefTemps;
    mg.setup(
      () => handleBossStepWin(),
      () => resolveBoss(false),
      Math.min(3, getEffectiveDifficulty() + 1)
    );
  }

  function handleBossStepWin() {
    if (gameState.phase !== 'BOSS_PLAY') return;
    audio.sfxClick();
    spawnParticles(fxCanvas.width / 2, fxCanvas.height / 2, '#ffe600', 22);
    if (gameState.bossStage < 3) {
      gameState.bossStage++;
      startBossStage();
    } else {
      resolveBoss(true);
    }
  }

  function resolveBoss(won) {
    if (gameState.phase !== 'BOSS_PLAY') return;
    gameState.phase = 'STAMP';
    clearArena();
    bossProgress.classList.remove('active');

    if (won) {
      audio.sfxFever();
      gameState.score += 500;
      gameState.combo += 2;
      if (gameState.combo > gameState.maxCombo) gameState.maxCombo = gameState.combo;
      const healed = gameState.batteries < 4;
      if (healed) gameState.batteries++;
      stampBox.textContent = 'BOSS VAINCU !';
      stampBox.className = 'win';
      stampDetail.textContent = healed ? '+500 PTS & +1 BATTERIE 🔋 !' : '+500 PTS (Batteries au max) !';
    } else {
      audio.sfxLose();
      gameState.combo = 0;
      gameState.batteries = Math.max(0, gameState.batteries - 1);
      stampBox.textContent = 'BOSS RATÉ !';
      stampBox.className = 'lose';
      stampDetail.textContent = gameState.batteries > 0 ? '-1 batterie !' : 'Plus aucune batterie !';
    }

    updateHUD();
    overlayStamp.classList.add('active');
    gameState.phaseEndTime = performance.now() + 1150;
  }

  function triggerGameOver() {
    gameState.phase = 'GAMEOVER';
    audio.stopMusic();
    overlayAnnounce.classList.remove('active');
    overlayStamp.classList.remove('active');
    bossProgress.classList.remove('active');
    clearArena();

    const completedRounds = Math.max(0, gameState.round - 1);
    const metric = gameState.mode === 'SURVIE' ? completedRounds : gameState.score;
    const isNew = saveRecord(gameState.grade, gameState.mode, metric, gameState.maxCombo);

    racine.getElementById('final-score').textContent = gameState.score;
    racine.getElementById('final-rounds').textContent = completedRounds;
    racine.getElementById('final-combo').textContent = `x${gameState.maxCombo}`;
    racine.getElementById('new-record-badge').style.display = isNew ? 'inline-block' : 'none';
    showScreen(screenGameOver);
  }

  function returnToTitle() {
    gameState.phase = 'TITLE';
    audio.stopMusic();
    overlayAnnounce.classList.remove('active');
    overlayStamp.classList.remove('active');
    bossProgress.classList.remove('active');
    clearArena();
    refreshHomeRecords();
    showScreen(screenTitle);
  }

  /* ==========================================================================
     9. BOUCLE PRINCIPALE
     ========================================================================== */
  function mainLoop(now) {
    let timeRatio = 1;
    let isPlaying = false;

    if (gameState.phase === 'SPEEDUP' && now >= gameState.phaseEndTime) {
      overlayAnnounce.classList.remove('active');
      if (gameState.mode === 'ARCADE' && gameState.round % 10 === 0) startBossAnnouncement();
      else launchStandardAnnounce();
    } else if (gameState.phase === 'ANNOUNCE' && now >= gameState.phaseEndTime) {
      startCurrentMicrogame();
    } else if (gameState.phase === 'BOSS_ANNOUNCE' && now >= gameState.phaseEndTime) {
      startBossStage();
    } else if (gameState.phase === 'PLAYING' || gameState.phase === 'BOSS_PLAY') {
      isPlaying = true;
      const total = gameState.phase === 'BOSS_PLAY' ? 4200 * coefTemps : gameState.durationMs;
      const remaining = gameState.phaseEndTime - now;
      timeRatio = remaining / total;

      if (remaining > 0 && remaining <= 1200) {
        const sec = Math.ceil(remaining / 350);
        if (sec !== gameState.lastTickSecond) {
          gameState.lastTickSecond = sec;
          audio.sfxTick();
        }
      }
      // « SANS CHRONO » (temps majoré du professeur) : la mèche ne brûle pas.
      if (remaining <= 0 && Number.isFinite(coefTemps)) {
        if (gameState.phase === 'BOSS_PLAY') resolveBoss(false);
        else resolveMicrogame(false);
      }
    } else if (gameState.phase === 'STAMP' && now >= gameState.phaseEndTime) {
      if (gameState.mode !== 'DOJO' && gameState.batteries <= 0) triggerGameOver();
      else prepareNextRound();
    }

    renderFXAndFuse(timeRatio, isPlaying);
    if (!arrete) idBoucle = requestAnimationFrame(mainLoop);
  }

  /* ==========================================================================
     10. ÉVÉNEMENTS DE L'INTERFACE & INITIALISATION
     ========================================================================== */
  const SKINS = ['neon', 'soft', 'chalk', 'paper'];
  function applySkin(skinName) {
    gameState.skin = skinName;
    racine.host.classList.remove('skin-soft', 'skin-chalk', 'skin-paper');
    if (skinName !== 'neon') racine.host.classList.add(`skin-${skinName}`);
    racine.querySelectorAll('#skin-row .opt-btn').forEach((b) => {
      b.classList.toggle('selected', b.dataset.skin === skinName);
    });
    ecrire('mdem_skin', skinName);
  }

  racine.querySelectorAll('#skin-row .opt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.sfxClick();
      applySkin(btn.dataset.skin);
    });
  });

  racine.getElementById('btn-skin').addEventListener('click', () => {
    audio.sfxClick();
    const nextIdx = (SKINS.indexOf(gameState.skin) + 1) % SKINS.length;
    applySkin(SKINS[nextIdx]);
  });

  racine.querySelectorAll('#grade-row .opt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.sfxClick();
      racine.querySelectorAll('#grade-row .opt-btn').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      gameState.grade = btn.dataset.grade;
      refreshHomeRecords();
      updateHUD();
    });
  });

  racine.querySelectorAll('#mode-row .opt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.sfxClick();
      racine.querySelectorAll('#mode-row .opt-btn').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      gameState.mode = btn.dataset.mode;
      updateHUD();
    });
  });

  racine.querySelectorAll('#diff-row .opt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.sfxClick();
      racine.querySelectorAll('#diff-row .opt-btn').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      gameState.diffSetting = parseInt(btn.dataset.diff, 10);
    });
  });

  racine.querySelectorAll('#theme-row .opt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.sfxClick();
      racine.querySelectorAll('#theme-row .opt-btn').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      gameState.theme = btn.dataset.theme;
    });
  });

  racine.getElementById('btn-start').addEventListener('click', startGame);
  racine.getElementById('btn-retry').addEventListener('click', startGame);
  racine.getElementById('btn-menu').addEventListener('click', () => { audio.sfxClick(); returnToTitle(); });

  racine.getElementById('btn-mute').addEventListener('click', (e) => {
    const muted = audio.toggleMute();
    e.currentTarget.textContent = muted ? '🔇' : '🔊';
    if (!muted && gameState.phase !== 'TITLE' && gameState.phase !== 'GAMEOVER') audio.startMusic(gameState.bpm);
  });

  racine.getElementById('btn-help').addEventListener('click', () => { audio.sfxClick(); helpModal.classList.add('active'); });
  racine.getElementById('btn-home-help').addEventListener('click', () => { audio.sfxClick(); helpModal.classList.add('active'); });
  racine.getElementById('btn-close-help').addEventListener('click', () => { audio.sfxClick(); helpModal.classList.remove('active'); });

  ecouter(window, 'keydown', (e) => {
    if (!clavierPourNous(e)) return;
    if (e.key === 'Escape') {
      if (helpModal.classList.contains('active')) helpModal.classList.remove('active');
      else if (gameState.phase !== 'TITLE') returnToTitle();
    }
    if (e.key === 'Enter' && !helpModal.classList.contains('active')) {
      if (gameState.phase === 'TITLE' || gameState.phase === 'GAMEOVER') startGame();
    }
  });

  try {
    const savedSkin = lire('mdem_skin');
    if (savedSkin && SKINS.includes(savedSkin)) applySkin(savedSkin);
  } catch (e) {}
  // LA SÉANCE PEUT IMPOSER LE NIVEAU, LE MODE ET LE THÈME.
  if (options.niveau) gameState.grade = options.niveau;
  if (options.mode) gameState.mode = options.mode;
  if (options.theme) gameState.theme = options.theme;
  verrouillerLesReglages();
  refreshHomeRecords();
  updateHUD();
  idBoucle = requestAnimationFrame(mainLoop);

  return {
    /** Tout s'arrête : boucle, écouteurs, musique, minuteurs de l'épreuve. */
    arreter() {
      arrete = true;
      if (idBoucle) cancelAnimationFrame(idBoucle);
      clearArena();
      audio.stopMusic();
      for (const [cible, type, f, o] of ecouteurs) cible.removeEventListener(type, f, o);
      ecouteurs.length = 0;
      if (observateur) observateur.disconnect();
      if (audio.ctx && audio.ctx.state !== 'closed') audio.ctx.close().catch(() => {});
    },
    /** Pour les sondes : l'état, l'épreuve en cours, et un départ. */
    etat: () => gameState,
    jouer: () => startGame(),
    /** Le rang de la bonne case dans la grille à quatre en cours, ou −1. */
    bonneCase: () => (grilleCourante ? grilleCourante.findIndex((b) => b.opt.ok) : -1),
    /** Les boutons de cette grille, pour cliquer comme un élève. */
    cases: () => (grilleCourante ? grilleCourante.map((b) => b.btn) : [])
  };
}

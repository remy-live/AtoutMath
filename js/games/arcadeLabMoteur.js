// DIVI-BULLES ET BUBBLE MATH — la page de Rémy, portée.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 8 décembre (remarque 130) : « il y a deux jeux, tu me les intègres ».
// Ce fichier est SA page, « Arcade Math Lab » : ses styles, son gabarit et son
// script, dans l'ordre. Ses vagues, paires et familles vivent dans
// arcadeLabBanques.js, où elles sont éprouvées ; les ponts vers le logiciel
// sont diviBulles.js et bubbleMath.js.
//
// CE QUI A CHANGÉ PAR RAPPORT À SA PAGE, ET POURQUOI — le reste n'a pas bougé :
//
//   · UN JEU PAR EXERCICE (remarque 115, « un exercice par jeu ») : ses deux
//     onglets disparaissent, chaque exercice monte le sien (`options.jeu`).
//   · « PANG MATH » DEVIENT « DIVI-BULLES » : Pang est le nom d'un jeu
//     d'arcade de 1989, dont il reprend le principe. Rémy a choisi le nom.
//   · LES COULEURS NE DISENT PLUS LA RÉPONSE (Rémy : « Couleurs sans lien ») :
//     dans Bubble Math, chaque famille avait sa couleur ; dans Divi-Bulles,
//     une bulle avait la couleur du diviseur qui la coupait. Elles se tirent
//     au hasard. Et l'anneau doré qui entourait, AVANT le tir, les billes
//     compatibles avec celle du canon disait la même chose : il est retiré.
//     La bille fantôme, qui montre où la bille se posera, reste.
//   · LE JEU VIT DANS UNE RACINE D'OMBRE : ses styles posaient `*`,
//     `html, body` et `:root`. Ses boutons portaient leur gestionnaire dans
//     un attribut du gabarit : la politique de sécurité du site le refuse.
//     Ils portent maintenant un `data-action`, lu par un seul écouteur.
//   · TOUT S'ARRÊTE EN QUITTANT : la boucle, les écouteurs de la fenêtre, le
//     son. Voir `arreter()`. Le clavier n'est à nous que quand le jeu est à
//     l'écran et qu'on ne tape pas ailleurs.
//   · LES FRACTIONS S'EMPILENT ET LE MOINS EST LE VRAI MOINS (remarque 115,
//     « 3. ») : sur les bulles, les billes, les textes qui s'envolent
//     (`ecrireTexte`), comme dans les bandeaux (`montrer`).
//   · CE QUE DISAIT UNE ERREUR : « 12 ÷ 5 ✗ » se lit comme un calcul faux, or
//     12 ÷ 5 = 2,4. Le jeu dit maintenant « 5 ne divise pas 12 » ; pour une
//     fraction, « 12/18 ne se simplifie pas par 5 » au lieu de « 12/18 ÷ 5 ✗ »
//     (qui est une division de fraction, et vaut 2/15).
//   · LE PLAFOND DE BUBBLE MATH RAPPROCHE VRAIMENT LE DANGER : sa ligne
//     rouge descendait AVEC le plafond, si bien que la descente ne coûtait
//     rien. Elle est maintenant fixe.
//   · AU TÉLÉPHONE, Bubble Math joue sur 7 colonnes au lieu de 9, et le
//     texte d'une bille prend toute la place qu'elle offre.
//   · LA SÉANCE PEUT IMPOSER LE MODE (et le rythme, ou les tables) : leurs
//     pastilles quittent le bandeau.
//   · UNE VAGUE NETTOYÉE (Divi-Bulles) ou UNE ASSOCIATION JUSTE (Bubble
//     Math) remonte au logiciel (`options.surReussite`) ; rien d'autre —
//     Rémy, remarque 115 : « 4. Pas de carnet ».
//   · LE STOCKAGE PEUT ÊTRE REFUSÉ : `lire` et `ecrire` se taisent.

import { afficherEnColonnes, morceauxEnColonnes } from '../core/maths/fractionColonne.js';
import {
    DIVISEURS, pgcd, plusPetitFacteurPremier, MODES_DIVI, RYTHMES_DIVI, VAGUES_NOMBRES,
    VAGUES_FRACTIONS, BOSS, COULEURS_BULLES, MODES_BUBBLE, FILTRES_TABLES, PAIRES_100, PAIRES_90,
    FAMILLES, faitsDesTables
} from './arcadeLabBanques.js';

/** Les noms des deux jeux, tels que l'élève les lit. */
export const NOMS_LAB = { divi: '⚡ DIVI-BULLES', bubble: '🔮 BUBBLE MATH' };

/** Les styles de sa page, pour la racine d'ombre. */
export const STYLE_LAB = `
  :host {
    --bg-dark: #060913;
    --bg-panel: #0e1526;
    --neon-cyan: #38bdf8;
    --neon-pink: #f43f5e;
    --neon-green: #10b981;
    --neon-yellow: #fbbf24;
    --neon-purple: #a855f7;
    --brass-gold: #f59e0b;
    --text-main: #f8fafc;
    --text-muted: #94a3b8;
    --nav-h: 44px;
    --bar-h: 54px;
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    user-select: none;
    -webkit-user-select: none;
    touch-action: manipulation;
  }

  /* Sa page posait ceci sur html et body : c'est la boîte, ici. */
  :host {
    display: block;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background-color: var(--bg-dark);
    color: var(--text-main);
    font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  }

  #app {
    width: 100%;
    height: 100%;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  /* ==========================================================================
     BARRE SUPÉRIEURE (44px)
     ========================================================================== */
  #topbar {
    flex-shrink: 0;
    width: 100%;
    min-height: var(--nav-h);
    background: linear-gradient(180deg, #16223e 0%, #0a1020 100%);
    border-bottom: 2px solid rgba(56, 189, 248, 0.3);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 10px;
    gap: 6px;
    z-index: 100;
    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.8);
  }

  .brand-and-tabs {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }

  .logo-badge {
    background: linear-gradient(135deg, rgba(56, 189, 248, 0.2), rgba(168, 85, 247, 0.2));
    border: 1px solid rgba(56, 189, 248, 0.45);
    color: #e0f2fe;
    padding: 3px 8px;
    border-radius: 7px;
    font-size: 11px;
    font-weight: 900;
    letter-spacing: 0.6px;
    white-space: nowrap;
    text-shadow: 0 0 8px rgba(56, 189, 248, 0.5);
  }

  /* Pilules dynamiques de modes & options au centre */
  #dynamic-modes {
    display: flex;
    align-items: center;
    gap: 5px;
    overflow-x: auto;
    scrollbar-width: none;
    padding: 2px 0;
    min-width: 0;
    flex: 1 1 auto;
  }
  #dynamic-modes::-webkit-scrollbar { display: none; }

  .mode-pill {
    background: rgba(15, 23, 42, 0.85);
    border: 1px solid rgba(255, 255, 255, 0.18);
    color: #cbd5e1;
    height: 27px;
    padding: 0 9px;
    border-radius: 99px;
    font-size: 11px;
    font-weight: 800;
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.13s;
    display: flex;
    align-items: center;
    gap: 4px;
    font-family: inherit;
  }
  @media (hover: hover) {
    .mode-pill:hover {
      border-color: var(--neon-cyan);
      color: #fff;
    }
  }
  .mode-pill.active {
    background: rgba(16, 185, 129, 0.22);
    border-color: var(--neon-green);
    color: #ffffff;
    box-shadow: 0 0 10px rgba(16, 185, 129, 0.32);
  }
  .mode-pill.sub-active {
    background: rgba(251, 191, 36, 0.22);
    border-color: var(--neon-yellow);
    color: #fef3c7;
    box-shadow: 0 0 10px rgba(251, 191, 36, 0.28);
  }
  .mode-pill.pace-active {
    background: rgba(56, 189, 248, 0.22);
    border-color: var(--neon-cyan);
    color: #e0f2fe;
  }

  .mode-sep {
    width: 1px;
    height: 18px;
    background: rgba(255, 255, 255, 0.16);
    flex-shrink: 0;
  }

  /* HUD Score / Record / Actions droite */
  .right-hud {
    display: flex;
    align-items: center;
    gap: 5px;
    flex-shrink: 0;
  }

  .stat-badge {
    background: rgba(4, 7, 15, 0.78);
    border: 1px solid rgba(255, 255, 255, 0.16);
    height: 28px;
    padding: 0 8px;
    border-radius: 7px;
    font-family: 'Courier New', Courier, monospace;
    font-weight: 900;
    font-size: 11px;
    white-space: nowrap;
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .stat-badge.score {
    border-color: rgba(251, 191, 36, 0.45);
    color: var(--neon-yellow);
  }
  .stat-badge.record {
    border-color: rgba(16, 185, 129, 0.45);
    color: #6ee7b7;
  }

  .icon-btn {
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.22);
    color: var(--text-main);
    height: 28px;
    padding: 0 8px;
    border-radius: 7px;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
    transition: all 0.13s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    font-family: inherit;
  }
  @media (hover: hover) {
    .icon-btn:hover {
      border-color: var(--neon-cyan);
      background: rgba(56, 189, 248, 0.18);
    }
  }
  .icon-btn.muted {
    opacity: 0.55;
    border-color: #64748b;
  }

  /* ==========================================================================
     SCÈNE CENTRALE CANVAS (FLEX: 1)
     ========================================================================== */
  #main-stage {
    flex: 1;
    min-height: 0;
    width: 100%;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    position: relative;
    background: radial-gradient(circle at 50% 45%, #101933 0%, #050811 100%);
  }

  #canvas-wrapper {
    flex: 1;
    min-height: 0;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 6px 12px;
    position: relative;
    overflow: hidden;
  }

  #gameCanvas {
    display: block;
    border-radius: 12px;
    border: 2px solid rgba(56, 189, 248, 0.3);
    box-shadow:
      0 0 0 1px rgba(0, 0, 0, 0.9),
      0 10px 30px rgba(0, 0, 0, 0.85),
      0 0 22px rgba(56, 189, 248, 0.12);
    touch-action: none;
  }

  /* ==========================================================================
     BARRE ERGONOMIQUE INFÉRIEURE (54px)
     ========================================================================== */
  #bottom-bar {
    flex-shrink: 0;
    width: 100%;
    height: var(--bar-h);
    min-height: var(--bar-h);
    padding: 4px 12px;
    background: linear-gradient(180deg, #111a33 0%, #070b15 100%);
    border-top: 2px solid rgba(255, 255, 255, 0.14);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    z-index: 20;
    box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.65);
  }

  .bar-left-info {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .combo-badge {
    background: linear-gradient(135deg, #1e293b, #0f172a);
    border: 1.5px solid rgba(251, 191, 36, 0.45);
    color: var(--neon-yellow);
    padding: 4px 10px;
    border-radius: 8px;
    font-family: 'Courier New', monospace;
    font-weight: 900;
    font-size: 12px;
    white-space: nowrap;
    box-shadow: 0 0 10px rgba(251, 191, 36, 0.18);
  }
  .combo-badge.hot {
    background: linear-gradient(135deg, rgba(244, 63, 94, 0.35), rgba(251, 191, 36, 0.3));
    border-color: #fbbf24;
    color: #fff;
    box-shadow: 0 0 14px rgba(251, 191, 36, 0.5);
  }

  .rule-banner {
    font-size: 12px;
    font-weight: 700;
    color: #cbd5e1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 340px;
  }

  .bar-actions {
    display: flex;
    align-items: center;
    gap: 7px;
    justify-content: center;
    flex: 1;
    min-width: 0;
  }

  .action-btn {
    background: linear-gradient(180deg, #1e2c50 0%, #10182e 100%);
    border: 2px solid rgba(255, 255, 255, 0.22);
    color: #fff;
    height: 40px;
    padding: 0 13px;
    border-radius: 10px;
    font-size: 13.5px;
    font-weight: 900;
    cursor: pointer;
    transition: all 0.11s ease;
    box-shadow: 0 3px 0 rgba(0,0,0,0.65), 0 4px 10px rgba(0, 0, 0, 0.45);
    display: flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
    font-family: inherit;
  }

  @media (hover: hover) {
    .action-btn:hover {
      transform: translateY(-1px);
      border-color: var(--neon-cyan);
    }
  }

  .action-btn:active, .action-btn.pressed {
    transform: translateY(1px);
  }

  .action-btn.selected {
    background: linear-gradient(180deg, rgba(56, 189, 248, 0.28) 0%, rgba(16, 24, 46, 0.96) 100%);
    border-color: var(--neon-cyan);
    box-shadow: 0 0 15px rgba(56, 189, 248, 0.42), inset 0 1px 0 rgba(255,255,255,0.3);
    transform: translateY(-1px) scale(1.03);
  }

  .action-btn.locked {
    background: linear-gradient(180deg, rgba(251, 191, 36, 0.26) 0%, rgba(16, 24, 46, 0.98) 100%);
    box-shadow: 0 0 18px rgba(251, 191, 36, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.35);
    transform: translateY(-1px) scale(1.04);
  }

  .action-btn.joker-slot {
    background: linear-gradient(135deg, rgba(244,63,94,0.3), rgba(251,191,36,0.3), rgba(16,185,129,0.3), rgba(56,189,248,0.3));
    border-color: #fbbf24;
  }

  .key-tag {
    font-size: 10px;
    font-family: 'Courier New', monospace;
    font-weight: 900;
    background: rgba(255, 255, 255, 0.16);
    border: 1px solid rgba(255,255,255,0.22);
    padding: 1px 5px;
    border-radius: 4px;
    color: #e2e8f0;
  }

  /* ==========================================================================
     MODALS (GAME OVER / PAUSE / AIDE)
     ========================================================================== */
  #overlay-modal {
    position: absolute;
    inset: 0;
    background: rgba(5, 8, 17, 0.84);
    backdrop-filter: blur(6px);
    display: none;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    z-index: 60;
    padding: 16px;
    text-align: center;
  }

  .modal-card {
    background: linear-gradient(165deg, #182342 0%, #0b1122 100%);
    border: 2px solid var(--neon-cyan);
    border-radius: 16px;
    padding: 20px 26px;
    max-width: 470px;
    width: 100%;
    max-height: 100%;
    overflow-y: auto;
    box-shadow: 0 0 40px rgba(56, 189, 248, 0.3), inset 0 1px 0 rgba(255,255,255,0.2);
  }

  .modal-title {
    font-size: 24px;
    font-weight: 900;
    margin-bottom: 8px;
    letter-spacing: 0.8px;
  }

  .modal-body {
    font-size: 13.5px;
    color: #cbd5e1;
    margin-bottom: 16px;
    line-height: 1.5;
  }

  .help-grid {
    text-align: left;
    background: rgba(6, 10, 22, 0.65);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 10px;
    padding: 10px 14px;
    margin-bottom: 14px;
    font-size: 12.5px;
    line-height: 1.55;
  }

  .modal-btns {
    display: flex;
    gap: 10px;
    justify-content: center;
    flex-wrap: wrap;
  }

  .m-btn {
    padding: 9px 18px;
    border-radius: 9px;
    font-weight: 900;
    font-size: 13px;
    cursor: pointer;
    border: none;
    transition: transform 0.12s;
    font-family: inherit;
  }
  @media (hover: hover) {
    .m-btn:hover { transform: scale(1.04); }
  }
  .m-btn.primary {
    background: linear-gradient(180deg, #38bdf8 0%, #0284c7 100%);
    color: #040812;
  }
  .m-btn.secondary {
    background: rgba(255, 255, 255, 0.12);
    color: #fff;
    border: 1px solid rgba(255, 255, 255, 0.24);
  }

  @media (max-width: 960px) {
    .logo-badge { display: none; }
    .rule-banner { display: none; }
  }
  @media (max-width: 680px) {
    .stat-badge.record { display: none; }
    .action-btn { padding: 0 8px; font-size: 12px; height: 36px; }
  }

  /* ── CE QUE LE LOGICIEL AJOUTE (voir l'en-tête de arcadeLabMoteur.js) ── */
  .fraction { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; line-height: 1.05; }
  .fraction-num { padding: 0 .2em; }
  .fraction-den { padding: 0 .2em; border-top: 2px solid currentColor; }

  /* AU TÉLÉPHONE, LA BARRE DU BAS TIENT SUR UNE LIGNE : les touches du
     clavier (« 2 », « ESPACE ») ne servent à rien au doigt, et le mot
     « Échanger » laisse la place à son icône. */
  @media (max-width: 560px) {
    /* LES PASTILLES DE MODE PRENNENT UNE SECONDE RANGÉE : sur une seule,
       le score les coupait (« 💯 Co… », MESURÉ à 390 px). */
    #topbar { padding: 4px 6px; gap: 4px; flex-wrap: wrap; }
    #dynamic-modes { order: 3; flex-basis: 100%; }
    #dynamic-modes:empty { display: none; }
    .key-tag { display: none; }
    .mot-long { display: none; }
    #bottom-bar { padding: 4px 6px; gap: 6px; }
    .bar-actions { gap: 5px; }
    .action-btn { padding: 0 7px; }
    .combo-badge { padding: 4px 6px; font-size: 11px; }
    /* La pastille de couleur des billes de la réserve s'efface : à 390 px,
       quatre billes et « Échanger » sortaient de la barre (MESURÉ : la
       dernière touche coupée). Le liseré de la bille choisie reste. */
    .pastille-bille { display: none !important; }
  }
`;

/** Le gabarit de sa page, sans ses onglets : un jeu par exercice. */
export const GABARIT_LAB = `
<div id="app">
  <header id="topbar">
    <div class="brand-and-tabs">
      <div class="logo-badge" id="lab-titre">ARCADE MATH LAB</div>
    </div>

    <div id="dynamic-modes"></div>

    <div class="right-hud">
      <div class="stat-badge score" id="hud-score">SCORE 0000</div>
      <div class="stat-badge record" id="hud-record">🏆 0000</div>
      <button type="button" class="icon-btn" data-action="recommencer" title="Recommencer (R)">↻</button>
      <button type="button" class="icon-btn" data-action="pause" title="Pause (P / Échap)">⏸</button>
      <button type="button" class="icon-btn" data-action="aide" title="Règles et commandes">?</button>
      <button type="button" class="icon-btn" id="btn-sound" data-action="son" title="Son">🔊</button>
    </div>
  </header>

  <main id="main-stage">
    <div id="canvas-wrapper">
      <canvas id="gameCanvas"></canvas>
    </div>

    <div id="bottom-bar">
      <div class="bar-left-info">
        <div class="combo-badge" id="hud-combo">COMBO ×1</div>
        <div class="rule-banner" id="hud-rule"></div>
      </div>
      <div class="bar-actions" id="bottom-actions"></div>
    </div>

    <div id="overlay-modal">
      <div class="modal-card">
        <div class="modal-title" id="modal-title">PAUSE</div>
        <div class="modal-body" id="modal-body"></div>
        <div class="modal-btns" id="modal-btns"></div>
      </div>
    </div>
  </main>
</div>
`;

/** Un réglage valide, ou rien. */
const valide = (valeurs, v) => (v != null && Object.prototype.hasOwnProperty.call(valeurs, v) ? v : null);

/**
 * Monte le jeu dans `racine` (une racine d'ombre qui porte déjà STYLE_LAB et
 * GABARIT_LAB). Options : `jeu` ('divi' ou 'bubble'), `mode`, `rythme`
 * (Divi-Bulles), `filtre` (les tables de Bubble Math), `surReussite(r)`.
 */
export function monterArcadeLab(racine, options = {}) {
  // ── CE QUE LE LOGICIEL AJOUTE AUTOUR DE SON SCRIPT ───────────────────────
  const $ = (id) => racine.getElementById(id);
  const lire = (cle) => { try { return localStorage.getItem(cle); } catch (e) { return null; } };
  const ecrire = (cle, v) => { try { localStorage.setItem(cle, v); } catch (e) { /* refusé : tant pis */ } };
  const JEU = options.jeu === 'bubble' ? 'bubble' : 'divi';
  const IMPOSE = {
    mode: valide(JEU === 'divi' ? MODES_DIVI : MODES_BUBBLE, options.mode),
    rythme: JEU === 'divi' ? valide(RYTHMES_DIVI, options.rythme) : null,
    // Une liste de tables (les cases, remarque 145) ou l'un des trois paquets.
    filtre: JEU === 'bubble'
        ? (Array.isArray(options.filtre) && options.filtre.length ? options.filtre : valide(FILTRES_TABLES, options.filtre))
        : null
  };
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
  /** Un texte à l'écran (HTML) : vrai signe moins, fractions en colonnes, le reste échappé. */
  const montrer = (t) => afficherEnColonnes(String(t).replace(/(^|[\s(])-(?=\d)/g, '$1−'));
  /** Une couleur sans lien avec la réponse (Rémy : « Couleurs sans lien »). */
  const auHasard = (liste) => liste[Math.floor(Math.random() * liste.length)];
  const rapporter = (r) => {
    if (typeof options.surReussite === 'function') {
      try { options.surReussite(r); } catch (e) { /* le jeu continue */ }
    }
  };

  /**
   * UN TEXTE SUR LE CANEVAS, fractions empilées : « 12/18 = 6/9 » s'y écrit
   * sur deux étages, comme partout dans le logiciel (morceauxEnColonnes).
   * Centré sur (x, y). `largeurTexte` en rend la largeur.
   */
  const POLICE = (taille, poids = 900) => `${poids} ${taille}px system-ui, -apple-system, sans-serif`;
  // LES ÉTAGES D'UNE FRACTION NE DESCENDENT PAS SOUS 10 PX : à 78 % du corps,
  // une bille de 12 px les peignait en 9,5 px (mesuré par la sonde, qui lit
  // chaque fillText) — le numérateur d'une bille de la réserve se devinait.
  const ETAGE = (taille) => Math.max(10, taille * 0.78);
  function largeurTexte(c, texte, taille, poids = 900) {
    let w = 0;
    for (const m of morceauxEnColonnes(texte)) {
      if (m.texte !== undefined) { c.font = POLICE(taille, poids); w += c.measureText(m.texte).width; }
      else {
        c.font = POLICE(ETAGE(taille), poids);
        w += Math.max(c.measureText(m.haut).width, c.measureText(m.bas).width) + taille * 0.3;
      }
    }
    return w;
  }
  const aDesEtages = (texte) => morceauxEnColonnes(texte).some((m) => m.haut !== undefined);
  function ecrireTexte(c, texte, x, y, taille, { poids = 900, couleur = '#ffffff', contour = null, epaisseur = 4 } = {}) {
    const morceaux = morceauxEnColonnes(texte);
    let cx = x - largeurTexte(c, texte, taille, poids) / 2;
    c.save();
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    for (const m of morceaux) {
      if (m.texte !== undefined) {
        c.font = POLICE(taille, poids);
        c.textAlign = 'left';
        if (contour) { c.lineWidth = epaisseur; c.strokeStyle = contour; c.strokeText(m.texte, cx, y); }
        c.fillStyle = couleur;
        c.fillText(m.texte, cx, y);
        cx += c.measureText(m.texte).width;
        continue;
      }
      const tf = ETAGE(taille);
      c.font = POLICE(tf, poids);
      c.textAlign = 'center';
      const lw = Math.max(c.measureText(m.haut).width, c.measureText(m.bas).width) + taille * 0.3;
      const mx = cx + lw / 2;
      const trait = Math.max(1.5, taille * 0.09);
      if (contour) {
        c.lineWidth = epaisseur;
        c.strokeStyle = contour;
        c.strokeText(m.haut, mx, y - tf * 0.62);
        c.strokeText(m.bas, mx, y + tf * 0.66);
        c.strokeRect(cx + taille * 0.06, y - trait / 2, lw - taille * 0.12, trait);
      }
      c.fillStyle = couleur;
      c.fillText(m.haut, mx, y - tf * 0.62);
      c.fillText(m.bas, mx, y + tf * 0.66);
      c.fillRect(cx + taille * 0.06, y - trait / 2, lw - taille * 0.12, trait);
      cx += lw;
    }
    c.restore();
  }

  /**
   * ============================================================================
   * 1. MOTEUR SONORE PROCÉDURAL WEB AUDIO API (ZÉRO DÉPENDANCE)
   * ============================================================================
   */
  class ArcadeAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    init() {
      if (arrete) return;
      if (!this.ctx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        this.ctx = new Ctx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    tone(freq, type, dur, vol = 0.13, slideTo = null, delay = 0) {
      if (this.muted) return;
      try {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (slideTo) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
        }
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + dur);
      } catch (e) {}
    }

    harpoonZip() {
      this.tone(480, 'sawtooth', 0.14, 0.09, 1080);
      this.tone(760, 'sine', 0.11, 0.08, 1420);
    }

    splitChime(combo = 1) {
      const mult = Math.pow(1.09, Math.min(combo, 10));
      this.tone(440 * mult, 'triangle', 0.11, 0.14, 660 * mult);
      this.tone(660 * mult, 'sine', 0.14, 0.13, 990 * mult, 0.04);
    }

    popSparkle(combo = 1) {
      const mult = Math.pow(1.08, Math.min(combo, 8));
      this.tone(587.33 * mult, 'triangle', 0.12, 0.15, 880 * mult);
      this.tone(880 * mult, 'sine', 0.16, 0.14, 1318.5 * mult, 0.05);
      this.tone(1174.66 * mult, 'sine', 0.18, 0.11, 1760 * mult, 0.09);
    }

    clang() {
      this.tone(185, 'square', 0.22, 0.16, 110);
      this.tone(262, 'sawtooth', 0.24, 0.14, 145);
    }

    powerup() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((f, i) => this.tone(f, 'sine', 0.12, 0.12, f * 1.05, i * 0.045));
    }

    cannonThump() {
      this.tone(240, 'triangle', 0.13, 0.18, 72);
      this.tone(620, 'sine', 0.08, 0.08, 310);
    }

    glassClack() {
      this.tone(920, 'sine', 0.05, 0.1, 640);
      this.tone(1380, 'triangle', 0.04, 0.07, 980, 0.015);
    }

    selectSlot() {
      this.tone(540, 'sine', 0.055, 0.09, 760);
    }

    aimLock() {
      this.tone(360, 'sine', 0.09, 0.11, 640);
      this.tone(720, 'triangle', 0.07, 0.08, 920, 0.03);
    }

    radialTick(idx = 0) {
      const f = 520 + idx * 85;
      this.tone(f, 'sine', 0.045, 0.09, f * 1.18);
    }

    avalancheChime(count = 1) {
      const steps = Math.min(6, Math.max(2, count));
      for (let i = 0; i < steps; i++) {
        const f = 523.25 * Math.pow(1.15, i);
        this.tone(f, 'triangle', 0.13, 0.12, f * 1.2, i * 0.055);
      }
    }

    jokerBoom() {
      const freqs = [330, 440, 554.37, 659.25, 880, 1108.73];
      freqs.forEach((f, i) => this.tone(f, 'triangle', 0.2, 0.12, f * 1.3, i * 0.03));
    }

    levelUp() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => this.tone(n, 'triangle', 0.18, 0.14, null, i * 0.085));
    }

    damage() {
      this.tone(175, 'sawtooth', 0.34, 0.22, 44);
      this.tone(130, 'square', 0.28, 0.14, 38, 0.04);
    }
  }

  const sfx = new ArcadeAudio();

  function toggleAudio() {
    sfx.muted = !sfx.muted;
    const btn = $('btn-sound');
    btn.textContent = sfx.muted ? '🔇' : '🔊';
    btn.classList.toggle('muted', sfx.muted);
    if (!sfx.muted) sfx.selectSlot();
  }


  /**
   * ============================================================================
   * 2. SYSTÈME GLOBAL : CANVAS HIDPI, FX, RECORDS & MODALS
   * ============================================================================
   */
  const canvas = $('gameCanvas');
  const ctx = canvas.getContext('2d');
  // UN NAVIGATEUR SANS « roundRect » (Safari avant la version 16) : on le
  // donne à CE canevas seulement, sans toucher au prototype de la page.
  if (!ctx.roundRect) {
    ctx.roundRect = function (x, y, w, h, r) {
      const rr = Math.max(0, Math.min(Number(r) || 0, w / 2, h / 2));
      this.moveTo(x + rr, y);
      this.arcTo(x + w, y, x + w, y + h, rr);
      this.arcTo(x + w, y + h, x, y + h, rr);
      this.arcTo(x, y + h, x, y, rr);
      this.arcTo(x, y, x + w, y, rr);
      this.closePath();
    };
  }

  let W = 960;
  let H = 540;
  let activeGame = null;
  let globalTime = 0;
  let isPaused = false;
  let modalKind = null; // 'pause' | 'help' | 'gameover'

  function resizeCanvas() {
    const wrapper = $('canvas-wrapper');
    if (!wrapper || wrapper.clientWidth === 0 || wrapper.clientHeight === 0) return;

    const availW = wrapper.clientWidth - 24;
    const availH = wrapper.clientHeight - 12;

    // Maintien d'un format panoramique fluide (~16:9 adaptable) sans débordement
    const targetRatio = 16 / 9;
    let drawW = availW;
    let drawH = availH;
    if (drawW / drawH > 1.95) {
      drawW = Math.min(availW, drawH * targetRatio);
    }
    // Sa page ne descendait pas sous 360 px de large : sur un téléphone de
    // 390 px, le canevas débordait de sa boîte. 280 au plus petit.
    W = Math.max(280, Math.floor(drawW));
    H = Math.max(240, Math.floor(drawH));

    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (activeGame && activeGame.onResize) {
      activeGame.onResize(W, H);
    }
  }

  const observateur = new ResizeObserver(() => resizeCanvas());
  observateur.observe($('canvas-wrapper'));

  // Gestion des records persistants par jeu et mode — sur l'appareil.
  let currentScore = 0;
  function getRecordKey() {
    if (!activeGame) return 'aml_rec_default';
    if (JEU === 'divi') return `aml_rec_divi_${activeGame.mathMode}`;
    return `aml_rec_bubble_${activeGame.mode}`;
  }

  function getBestScore() {
    return parseInt(lire(getRecordKey()) || '0', 10) || 0;
  }

  function setBestScore(val) {
    ecrire(getRecordKey(), String(val));
  }

  function updateTopStats(scoreOverride = null) {
    if (scoreOverride !== null) {
      currentScore = Math.max(0, Math.floor(scoreOverride));
    }
    let best = getBestScore();
    if (currentScore > best) {
      best = currentScore;
      setBestScore(best);
    }
    $('hud-score').textContent = 'SCORE ' + String(currentScore).padStart(4, '0');
    $('hud-record').textContent = '🏆 ' + String(best).padStart(4, '0');
  }

  function addScore(pts) {
    updateTopStats(currentScore + pts);
  }

  function updateBottomInfo(combo, ruleText) {
    const cb = $('hud-combo');
    const displayCombo = Math.min(8, Math.max(1, combo));
    cb.textContent = `COMBO ×${displayCombo}`;
    cb.classList.toggle('hot', displayCombo >= 3);
    if (ruleText !== undefined) {
      $('hud-rule').innerHTML = montrer(ruleText);
    }
  }

  // Système d'effets visuels ("Juice")
  const fx = {
    particles: [],
    shockwaves: [],
    texts: [],
    shakeTime: 0,
    shakeMag: 0,

    clear() {
      this.particles = [];
      this.shockwaves = [];
      this.texts = [];
      this.shakeTime = 0;
    },

    shake(mag = 8, dur = 0.2) {
      this.shakeMag = Math.max(this.shakeMag, mag);
      this.shakeTime = Math.max(this.shakeTime, dur);
    },

    ring(x, y, color = '#38bdf8', maxR = 70) {
      this.shockwaves.push({ x, y, color, r: 8, maxR, life: 0.34, maxLife: 0.34 });
    },

    burst(x, y, color, count = 18, speed = 250, shape = 'circle') {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = (0.3 + Math.random() * 0.85) * speed;
        const life = 0.42 + Math.random() * 0.4;
        this.particles.push({
          x, y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - (shape === 'confetti' ? 65 : 0),
          size: shape === 'confetti' ? (4 + Math.random() * 4) : (2.5 + Math.random() * 3.5),
          color,
          shape,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 14,
          life,
          maxLife: life
        });
      }
    },

    popup(x, y, text, color = '#fff', size = 18) {
      // UN TEXTE QUI S'ENVOLE NE SORT PAS DU CANEVAS : sa page le tenait à 70
      // px des bords, ce qui ne suffit pas à une phrase de trente signes sur
      // un téléphone. On le mesure, et on le retient de sa demi-largeur.
      const demi = Math.min(W / 2 - 4, largeurTexte(ctx, text, size) / 2 + 8);
      this.texts.push({
        x: Math.max(demi, Math.min(W - demi, x)),
        y: Math.max(36, Math.min(H - 36, y)),
        text, color, size,
        vy: -54,
        scale: 0.5,
        life: 1.05,
        maxLife: 1.05
      });
    },

    update(dt) {
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
        if (this.shakeTime === 0) this.shakeMag = 0;
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.life -= dt;
        const t = 1 - Math.max(0, sw.life / sw.maxLife);
        sw.r = 8 + (sw.maxR - 8) * (1 - Math.pow(1 - t, 3));
        if (sw.life <= 0) this.shockwaves.splice(i, 1);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += (p.shape === 'confetti' ? 230 : 320) * dt;
        p.vx *= 0.985;
        p.rot += p.vRot * dt;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.texts.length - 1; i >= 0; i--) {
        const t = this.texts[i];
        t.y += t.vy * dt;
        t.vy *= 0.96;
        t.scale += (1.0 - t.scale) * Math.min(1, dt * 16);
        t.life -= dt;
        if (t.life <= 0) this.texts.splice(i, 1);
      }
    },

    render(c) {
      for (const sw of this.shockwaves) {
        const a = Math.max(0, sw.life / sw.maxLife);
        c.save();
        c.globalAlpha = a * 0.85;
        c.strokeStyle = sw.color;
        c.shadowColor = sw.color;
        c.shadowBlur = 12;
        c.lineWidth = 3.2 * a;
        c.beginPath();
        c.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }
      for (const p of this.particles) {
        c.save();
        c.globalAlpha = Math.max(0, p.life / p.maxLife);
        c.translate(p.x, p.y);
        c.rotate(p.rot);
        c.fillStyle = p.color;
        c.shadowColor = p.color;
        c.shadowBlur = 7;
        if (p.shape === 'confetti') {
          c.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size);
        } else if (p.shape === 'star') {
          c.beginPath();
          for (let s = 0; s < 5; s++) {
            const ang = (s * 4 * Math.PI) / 5;
            const rOut = p.size * 1.35;
            if (s === 0) c.moveTo(Math.cos(ang) * rOut, Math.sin(ang) * rOut);
            else c.lineTo(Math.cos(ang) * rOut, Math.sin(ang) * rOut);
          }
          c.closePath();
          c.fill();
        } else {
          c.beginPath();
          c.arc(0, 0, p.size, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();
      }
      for (const t of this.texts) {
        c.save();
        c.globalAlpha = Math.min(1, (t.life / t.maxLife) * 1.45);
        c.translate(t.x, t.y);
        c.scale(t.scale, t.scale);
        c.shadowColor = t.color;
        c.shadowBlur = 10;
        ecrireTexte(c, t.text, 0, 0, t.size, { couleur: t.color, contour: 'rgba(5, 8, 17, 0.92)', epaisseur: 5 });
        c.restore();
      }
    }
  };

  // Modals centralisés
  function openModal({ kind, title, titleColor = '#38bdf8', htmlBody, buttons }) {
    modalKind = kind;
    isPaused = true;
    const modal = $('overlay-modal');
    const tEl = $('modal-title');
    tEl.textContent = title;
    tEl.style.color = titleColor;
    $('modal-body').innerHTML = htmlBody;
    const btnsEl = $('modal-btns');
    btnsEl.innerHTML = '';
    buttons.forEach((b) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'm-btn ' + (b.primary ? 'primary' : 'secondary');
      el.textContent = b.label;
      el.addEventListener('click', b.onClick);
      btnsEl.appendChild(el);
    });
    modal.style.display = 'flex';
  }

  function closeModal() {
    modalKind = null;
    isPaused = false;
    $('overlay-modal').style.display = 'none';
  }

  function togglePause() {
    if (activeGame && activeGame.gameOver) return;
    if (isPaused && modalKind === 'pause') {
      closeModal();
    } else if (!isPaused) {
      openModal({
        kind: 'pause',
        title: '⏸ JEU EN PAUSE',
        titleColor: '#38bdf8',
        htmlBody: 'Appuie sur <b>P</b>, <b>Échap</b> ou clique sur Reprendre pour continuer la partie.',
        buttons: [
          { label: '▶ Reprendre', primary: true, onClick: closeModal },
          { label: '↻ Recommencer', primary: false, onClick: () => { closeModal(); restartCurrentGame(); } }
        ]
      });
    }
  }

  function openHelpModal() {
    const isDivi = JEU === 'divi';
    openModal({
      kind: 'help',
      title: isDivi ? '⚡ COMMANDES — DIVI-BULLES' : '🔮 COMMANDES — BUBBLE MATH',
      titleColor: '#fbbf24',
      htmlBody: isDivi
        ? `<div class="help-grid">
            • <b>But</b> : divise chaque bulle par 2, 3, 5 ou 7 jusqu'à ce qu'il ne reste que 1 — ou, en Fractions, simplifie-la jusqu'à ce qu'elle soit irréductible.<br>
            • <b>Tirer</b> : un appui COURT (souris ou doigt) place le héros et tire avec le diviseur affiché au-dessus de lui.<br>
            • <b>Choisir le diviseur</b> : un appui LONG ouvre la roue ; glisse vers <b>÷2</b> (haut), <b>÷3</b> (droite), <b>÷5</b> (bas) ou <b>÷7</b> (gauche) et relâche — rien ne part. Ou touche <b>÷2</b>, <b>÷3</b>, <b>÷5</b>, <b>÷7</b> en bas.<br>
            • <b>Clavier</b> : <b>◀</b> <b>▶</b> (ou <b>Q</b>/<b>D</b>) pour bouger, <b>▲</b>/<b>▼</b> aux échelles, <b>2</b>, <b>3</b>, <b>5</b>, <b>7</b> pour tirer.<br>
            • <b>Un diviseur qui ne divise pas</b> rebondit (« CLANG ! ») et accélère la bulle.
          </div>`
        : `<div class="help-grid">
            • <b>But</b> : accroche chaque bille à celle qui lui est ASSOCIÉE — un produit et son calcul, deux nombres qui font 100, deux angles complémentaires, deux écritures du même nombre.<br>
            • <b>Viser et tirer</b> : déplace la souris (ou <b>◀</b> / <b>▶</b>) puis clique (ou <b>▲</b> / <b>Entrée</b>) ; au doigt, touche là où tu veux tirer.<br>
            • <b>À deux doigts</b> : un doigt conduit le héros ; de l'autre, touche <b>÷2</b>, <b>÷3</b>, <b>÷5</b> ou <b>÷7</b> : le harpon part aussitôt avec ce diviseur.<br>
            • <b>Choisir parmi 4 billes</b> : touches <b>1</b> à <b>4</b>, molette, <b>Espace</b>, ou un toucher sur une bille du barillet.<br>
            • <b>Boule Étoile 🌈</b> : tous les 6 combos, la bille 4 devient un joker !<br>
            • <b>Avalanche</b> : décroche les grappes suspendues pour les faire tomber dans les calices (+50 points par bille). Six tirs sans association, et le plafond descend.
          </div>`,
      buttons: [
        { label: 'Compris, jouer !', primary: true, onClick: closeModal }
      ]
    });
  }

  // LES BOUTONS DU GABARIT, lus par un seul écouteur (plus d'« onclick » écrit
  // dans le gabarit : la politique de sécurité du site le refuse).
  $('app').addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-action]');
    if (!b) return;
    sfx.init();
    const a = b.dataset.action, v = b.dataset.valeur;
    if (a === 'recommencer') restartCurrentGame();
    else if (a === 'pause') togglePause();
    else if (a === 'aide') openHelpModal();
    else if (a === 'son') toggleAudio();
    else if (activeGame && a === 'mode') activeGame.setMode(v);
    else if (activeGame && a === 'rythme') activeGame.togglePace();
    else if (activeGame && a === 'controle') activeGame.cycleControlMode();
    else if (activeGame && a === 'filtre') activeGame.setTableFilter(v);
  });

  // Gestion clavier & souris
  let keys = {};
  const pointer = { x: W / 2, y: H / 2, down: false };

  ecouter(window, 'keydown', (e) => {
    if (!clavierPourNous(e)) return;
    keys[e.code] = true;
    // Les flèches et l'espace jouent : la page ne doit pas défiler.
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (e.code === 'KeyP' || e.code === 'Escape') {
      e.preventDefault();
      if (e.code === 'Escape' && !isPaused && activeGame && activeGame.aimLock && activeGame.aimLock.active) {
        activeGame.cancelAimLock();
        return;
      }
      if (modalKind === 'help') closeModal();
      else togglePause();
      return;
    }
    if (e.code === 'KeyR' && !isPaused) {
      restartCurrentGame();
      return;
    }
    if (!isPaused && activeGame && activeGame.onKeyDown) {
      activeGame.onKeyDown(e);
    }
  });

  ecouter(window, 'keyup', (e) => {
    keys[e.code] = false;
  });
  // Une touche relâchée hors du jeu (on a changé d'onglet) ne doit pas
  // laisser le héros marcher tout seul.
  ecouter(window, 'blur', () => { keys = {}; });

  function getCanvasPos(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  // PLUSIEURS DOIGTS. Rémy, 13 décembre : « si le doigt est sur le personnage
  // pour le déplacer et qu'on clique sur un nombre, ça tire tout de suite ».
  // Le moteur n'écoutait qu'un pointeur : un second doigt déplaçait le héros
  // à sa place, et le relâcher d'un doigt quelconque terminait l'appui du
  // premier. Le PREMIER doigt posé sur le canevas conduit ; les autres
  // n'agissent que par `onAutreDoigt` (un tir), et leur relâché ne compte pas.
  let doigtQuiConduit = null;
  canvas.addEventListener('pointerdown', (e) => {
    sfx.init();
    if (isPaused) return;
    if (doigtQuiConduit !== null && e.pointerId !== doigtQuiConduit) {
      if (activeGame && activeGame.onAutreDoigt) activeGame.onAutreDoigt();
      return;
    }
    doigtQuiConduit = e.pointerId;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* déjà relâché */ }
    const pos = getCanvasPos(e.clientX, e.clientY);
    pointer.x = pos.x;
    pointer.y = pos.y;
    pointer.down = true;
    if (activeGame && activeGame.onPointerDown) {
      activeGame.onPointerDown(pos.x, pos.y, e);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (isPaused) return;
    if (doigtQuiConduit !== null && e.pointerId !== doigtQuiConduit) return;
    const pos = getCanvasPos(e.clientX, e.clientY);
    pointer.x = pos.x;
    pointer.y = pos.y;
    if (activeGame && activeGame.onPointerMove) {
      activeGame.onPointerMove(pos.x, pos.y, pointer.down);
    }
  });

  const relacher = (e) => {
    // LE RELÂCHÉ D'UN AUTRE DOIGT (un bouton ÷ touché pendant qu'on conduit)
    // ne termine pas l'appui de celui qui conduit.
    if (doigtQuiConduit !== null && e.pointerId !== doigtQuiConduit) return;
    doigtQuiConduit = null;
    pointer.down = false;
    if (activeGame && activeGame.onPointerUp) {
      activeGame.onPointerUp();
    }
  };
  ecouter(window, 'pointerup', relacher);
  ecouter(window, 'pointercancel', relacher);

  canvas.addEventListener('wheel', (e) => {
    if (isPaused) return;
    if (activeGame && activeGame.onWheel) {
      e.preventDefault();
      activeGame.onWheel(e.deltaY);
    }
  }, { passive: false });

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (!isPaused && activeGame) {
      if (activeGame.aimLock && activeGame.aimLock.active) {
        activeGame.cancelAimLock();
        return;
      }
      if (activeGame.onRightClick) {
        activeGame.onRightClick();
      }
    }
  });


  /**
   * ============================================================================
   * 3. JEU 1 : DIVI-BULLES (3 MODES, PLATEFORMES, ÉCHELLES, CAPSULES BONUS, BOSS)
   * ============================================================================
   */
  const gcd = pgcd;
  const smallestPrimeFactor = plusPetitFacteurPremier;

  // DEUX GESTES, DEUX SENS — remarque 143. Rémy : « l'appui long avec la
  // souris propose les choix, on choisit et l'appui court, fait le tir et on
  // voit évidemment ce que l'on a sélectionné comme diviseur ».
  //
  // AVANT, chaque appui ouvrait la roue des diviseurs et TIRAIT au relâché :
  // choisir et tirer étaient le même geste. Pour changer de diviseur sans
  // tirer, il n'y avait aucun moyen ; pour tirer vite, il fallait passer par
  // la roue à chaque coup. Désormais :
  //   · appui COURT (moins de APPUI_LONG) : on tire, avec le diviseur choisi ;
  //   · appui LONG : la roue s'ouvre, on glisse vers ÷2, ÷3, ÷5 ou ÷7, on
  //     relâche — le diviseur est choisi, rien ne part ;
  //   · au doigt, glisser de plus de GLISSE avant le délai déplace le héros,
  //     et ne tire pas : un doigt qui bouge ne vise pas encore.
  // 350 ms : l'appui long des systèmes de téléphone est à 400-500 ms ; un clic
  // de souris dure moins de 150 ms. Entre les deux, aucun geste ne se trompe.
  const APPUI_LONG = 350;
  const GLISSE = 24;

  class DiviBullesGame {
    constructor() {
      this.divisors = DIVISEURS.slice();
      this.colors = {
        2: '#38bdf8', // Cyan
        3: '#a855f7', // Violet
        5: '#f59e0b', // Ambre
        7: '#10b981'  // Émeraude
      };
      this.selectedIdx = 0;
      this.divisorLocked = false;
      this.mathMode = IMPOSE.mode || 'arith'; // 'arith' | 'frac' | 'boss'
      this.paceMode = IMPOSE.rythme || 'pose';  // 'pose' | 'arcade'
      this.controlMode = 'hybrid'; // 'hybrid' | 'mouse' | 'keyboard'

      this.lives = 3;
      this.wave = 1;
      this.combo = 1;
      this.gameOver = false;

      // États spéciaux & capsules
      this.invuln = 0;
      this.shield = false;
      this.freezeTimer = 0;
      this.doubleShotTimer = 0;
      this.touchMoveDir = 0;

      // État du Mode Souris : suivi curseur + verrouillage du tir + roue radiale
      this.mouseFollowActive = false;
      this.mouseTargetX = W / 2;
      this.mouseTargetY = H - 46;
      this.aimLock = {
        active: false,
        lockedX: W / 2,
        centerX: W / 2,
        centerY: H / 2,
        curX: W / 2,
        curY: H / 2,
        openAnim: 0,
        hoveredIdx: -1
      };

      this.player = {
        x: W / 2,
        y: H - 48,
        vx: 0,
        speed: 430,
        walkPhase: 0,
        facing: 1,
        recoil: 0,
        onPlatform: false
      };

      this.harpoons = [];
      this.bubbles = [];
      this.capsules = [];
      this.platforms = [];
      this.ladders = [];

      // Décor parallaxe
      this.stars = Array.from({ length: 44 }, () => ({
        rx: Math.random(),
        ry: Math.random() * 0.56,
        size: 0.8 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2
      }));
      this.clouds = Array.from({ length: 5 }, (_, i) => ({
        x: (i / 5) * 1200 + Math.random() * 120,
        ry: 0.13 + (i % 3) * 0.08,
        scale: 0.75 + (i % 3) * 0.25,
        speed: 8 + (i % 3) * 4
      }));

      this.setupTopModes();
      this.setupBottomControls();
      this.startWave(1);
    }

    onResize() {
      const floorY = H - 26;
      this.buildStageGeometry(this.wave);
      this.player.x = Math.max(28, Math.min(W - 28, this.player.x));
      if (!this.player.onPlatform) {
        this.player.y = floorY - 22;
      }
      for (const b of this.bubbles) {
        b.r = this.getRadiusForBubble(b);
        b.x = Math.max(12 + b.r, Math.min(W - 12 - b.r, b.x));
        b.y = Math.min(floorY - b.r, b.y);
      }
    }

    setupTopModes() {
      const top = $('dynamic-modes');
      const ctrlLabels = {
        hybrid: '🖱️ Souris : auto',
        mouse: '🖱️ Souris active',
        keyboard: '⌨️ Clavier'
      };
      // LA SÉANCE PEUT IMPOSER LE MODE ET LE RYTHME : leurs pastilles partent.
      const modes = IMPOSE.mode ? '' : Object.entries(MODES_DIVI).map(([k, nom]) =>
        `<button type="button" class="mode-pill ${this.mathMode === k ? 'active' : ''}" data-action="mode" data-valeur="${k}">${nom}</button>`).join('')
        + '<div class="mode-sep"></div>';
      const rythme = IMPOSE.rythme ? '' : `
        <button type="button" class="mode-pill ${this.paceMode === 'pose' ? 'pace-active' : 'sub-active'}" data-action="rythme">
          ${RYTHMES_DIVI[this.paceMode]}
        </button>`;
      top.innerHTML = `${modes}${rythme}
        <button type="button" class="mode-pill ${this.controlMode !== 'keyboard' ? 'pace-active' : ''}" data-action="controle" title="Mode de contrôle (Souris auto / Souris active / Clavier)">
          ${ctrlLabels[this.controlMode]}
        </button>`;
    }

    setupBottomControls() {
      const curDiv = this.divisors[this.selectedIdx];
      const ruleMap = this.divisorLocked
        ? {
            arith: `🔒 ÷${curDiv} verrouillé : touche l'écran pour tirer · retouche ÷${curDiv} en bas pour déverrouiller`,
            frac: `🔒 ÷${curDiv} verrouillé : touche l'écran pour simplifier par ${curDiv} · retouche ÷${curDiv} pour déverrouiller`,
            boss: `🔒 ÷${curDiv} verrouillé : touche l'écran pour attaquer le Boss · retouche ÷${curDiv} pour déverrouiller`
          }
        : {
            arith: 'Divise chaque bulle jusqu\'à 1 · appui court : tirer · appui long : choisir ÷2..÷7',
            frac: 'Simplifie chaque fraction jusqu\'à l\'irréductible · appui court : tirer · appui long : choisir',
            boss: 'Décompose le Boss jusqu\'à 1 · appui court : tirer · appui long : choisir le diviseur'
          };
      updateBottomInfo(this.combo, ruleMap[this.mathMode]);

      const bar = $('bottom-actions');
      bar.innerHTML = '';

      // Bouton Gauche tactile
      const leftBtn = document.createElement('button');
      leftBtn.type = 'button';
      leftBtn.className = 'action-btn';
      leftBtn.innerHTML = '◀';
      leftBtn.title = 'Gauche (Q / Flèche Gauche)';
      leftBtn.onpointerdown = (e) => { e.stopPropagation(); this.touchMoveDir = -1; };
      leftBtn.onpointerup = () => { if (this.touchMoveDir === -1) this.touchMoveDir = 0; };
      leftBtn.onpointerleave = () => { if (this.touchMoveDir === -1) this.touchMoveDir = 0; };
      leftBtn.onpointercancel = leftBtn.onpointerup;
      bar.appendChild(leftBtn);

      // 4 boutons de verrouillage du diviseur (÷2, ÷3, ÷5, ÷7)
      this.divisors.forEach((d, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isSel = idx === this.selectedIdx;
        const isLocked = this.divisorLocked && isSel;
        btn.className = 'action-btn' + (isLocked ? ' locked' : (isSel ? ' selected' : ''));
        btn.style.borderColor = isSel ? this.colors[d] : 'rgba(255,255,255,0.22)';
        btn.title = isSel ? `÷${d} : le diviseur choisi` : `Choisir le diviseur ÷${d}`;
        btn.dataset.diviseur = String(d);
        const lockPrefix = isLocked ? '<span style="font-size:12px;">🔒</span>' : '';
        btn.innerHTML = `${lockPrefix}<span style="color:${this.colors[d]};font-size:17px;text-shadow:0 0 8px ${this.colors[d]};">÷${d}</span> <span class="key-tag">${d}</span>`;
        // UN DOIGT TIENT LE HÉROS ET UN AUTRE TOUCHE ÷N : ÇA TIRE, TOUT DE
        // SUITE, avec ce diviseur. Sans doigt sur le jeu, le bouton choisit
        // seulement (remarque 143), comme avant.
        btn.onpointerdown = (e) => {
          if (!pointer.down || e.pointerType === 'mouse') return;
          e.stopPropagation();
          btn.dataset.aTire = '1';
          this.tirerPendantQuOnConduit(idx);
        };
        btn.onclick = () => {
          if (btn.dataset.aTire) { delete btn.dataset.aTire; return; }
          this.toggleDivisorLock(idx);
        };
        bar.appendChild(btn);
      });

      // Bouton Droite tactile
      const rightBtn = document.createElement('button');
      rightBtn.type = 'button';
      rightBtn.className = 'action-btn';
      rightBtn.innerHTML = '▶';
      rightBtn.title = 'Droite (D / Flèche Droite)';
      rightBtn.onpointerdown = (e) => { e.stopPropagation(); this.touchMoveDir = 1; };
      rightBtn.onpointerup = () => { if (this.touchMoveDir === 1) this.touchMoveDir = 0; };
      rightBtn.onpointerleave = () => { if (this.touchMoveDir === 1) this.touchMoveDir = 0; };
      rightBtn.onpointercancel = rightBtn.onpointerup;
      bar.appendChild(rightBtn);
    }

    setMode(mode) {
      if (IMPOSE.mode || this.mathMode === mode || !MODES_DIVI[mode]) return;
      this.mathMode = mode;
      this.combo = 1;
      this.lives = 3;
      updateTopStats(0);
      sfx.selectSlot();
      this.setupTopModes();
      this.setupBottomControls();
      this.startWave(1);
    }

    togglePace() {
      if (IMPOSE.rythme) return;
      this.paceMode = this.paceMode === 'pose' ? 'arcade' : 'pose';
      sfx.selectSlot();
      this.setupTopModes();
    }

    cycleControlMode() {
      const order = ['hybrid', 'mouse', 'keyboard'];
      this.controlMode = order[(order.indexOf(this.controlMode) + 1) % order.length];
      if (this.controlMode === 'keyboard') {
        this.mouseFollowActive = false;
        this.cancelAimLock();
      } else if (this.controlMode === 'mouse') {
        this.mouseFollowActive = true;
      }
      sfx.selectSlot();
      this.setupTopModes();
    }

    cancelAimLock() {
      if (!this.aimLock.active) return;
      this.aimLock.active = false;
      this.aimLock.openAnim = 0;
      this.aimLock.hoveredIdx = -1;
      sfx.glassClack();
    }

    getPaceMult() {
      return this.paceMode === 'pose' ? 1.0 : 1.48;
    }

    getScoreMult() {
      return this.paceMode === 'pose' ? 1.0 : 1.5;
    }

    selectDivisor(idx) {
      if (idx < 0 || idx >= 4) return;
      this.selectedIdx = idx;
      this.setupBottomControls();
    }

    toggleDivisorLock(idx) {
      if (this.gameOver || isPaused || idx < 0 || idx >= 4) return;
      const div = this.divisors[idx];
      const col = this.colors[div];

      // LES BOUTONS DU BAS CHOISISSENT, ILS NE VERROUILLENT PLUS (remarque
      // 143). Le verrou servait à « tirer à chaque toucher avec ce diviseur » :
      // c'est maintenant ce que fait TOUT appui court. Il ne reste qu'à choisir.
      this.selectedIdx = idx;
      this.divisorLocked = false;
      this.cancelAimLock();
      sfx.aimLock();
      fx.ring(this.player.x, this.player.y - 16, col, 42);
      fx.popup(this.player.x, this.player.y - 38, `÷${div} CHOISI`, col, 16);
      this.setupBottomControls();
    }

    selectAndFire(idx) {
      if (this.gameOver || isPaused) return;
      this.selectDivisor(idx);
      this.fireHarpoon();
    }

    /**
     * UN SECOND DOIGT PENDANT QU'ON CONDUIT LE HÉROS. L'appui du premier ne
     * deviendra ni un tir à son relâché, ni la roue des diviseurs s'il reste
     * immobile : il ne sert plus qu'à déplacer.
     */
    tirerPendantQuOnConduit(idx) {
      if (this.gameOver || isPaused) return;
      this.appui = null;
      this.cancelAimLock();
      if (Number.isInteger(idx)) this.selectDivisor(idx);
      this.fireHarpoon();
    }

    /** Un autre doigt TOUCHE LE JEU pendant qu'on conduit : il tire avec le diviseur choisi. */
    onAutreDoigt() {
      this.tirerPendantQuOnConduit(null);
    }

    onKeyDown(e) {
      if (this.gameOver) return;
      if (e.key === '2' || e.code === 'Numpad2' || e.code === 'Digit2') {
        e.preventDefault(); this.selectAndFire(0);
      } else if (e.key === '3' || e.code === 'Numpad3' || e.code === 'Digit3') {
        e.preventDefault(); this.selectAndFire(1);
      } else if (e.key === '5' || e.code === 'Numpad5' || e.code === 'Digit5') {
        e.preventDefault(); this.selectAndFire(2);
      } else if (e.key === '7' || e.code === 'Numpad7' || e.code === 'Digit7') {
        e.preventDefault(); this.selectAndFire(3);
      } else if (e.code === 'Space') {
        e.preventDefault(); this.fireHarpoon();
      }
    }

    onPointerDown(x, y, e) {
      if (this.gameOver) return;
      if (e && e.button === 2) {
        if (this.aimLock.active) {
          this.cancelAimLock();
        } else if (this.divisorLocked) {
          this.divisorLocked = false;
          sfx.glassClack();
          fx.popup(this.player.x, this.player.y - 38, '🔓 DIVISEUR DÉVERROUILLÉ', '#94a3b8', 15);
          this.setupBottomControls();
        }
        return;
      }
      if (this.controlMode === 'keyboard') {
        this.player.x = Math.max(28, Math.min(W - 28, x));
        this.fireHarpoon();
        return;
      }

      // Déplacement immédiat à l'abscisse touchée
      this.mouseFollowActive = true;
      this.mouseTargetX = Math.max(28, Math.min(W - 28, x));
      this.mouseTargetY = y;
      this.player.x = this.mouseTargetX;

      // L'APPUI COMMENCE : sa durée décidera s'il tire (court) ou s'il ouvre
      // la roue (long). `update` regarde l'horloge à chaque image.
      this.appui = { t: performance.now(), x, y, bouge: false };
    }

    /** L'appui est devenu LONG : la roue des diviseurs s'ouvre là où l'on appuie. */
    ouvrirLaRoue(x, y) {
      const wheelMargin = 86;
      const clampedCX = Math.max(wheelMargin, Math.min(W - wheelMargin, x));
      const clampedCY = Math.max(wheelMargin, Math.min(H - wheelMargin - 10, y));

      this.aimLock.active = true;
      this.aimLock.lockedX = this.player.x;
      this.aimLock.centerX = clampedCX;
      this.aimLock.centerY = clampedCY;
      this.aimLock.curX = clampedCX;
      this.aimLock.curY = clampedCY;
      this.aimLock.openAnim = 0.15;
      this.aimLock.hoveredIdx = -1;

      sfx.aimLock();
      fx.ring(this.player.x, this.player.y - 16, this.colors[this.divisors[this.selectedIdx]], 44);
    }

    onPointerMove(x, y, isDown) {
      if (this.gameOver || this.controlMode === 'keyboard') return;
      this.mouseTargetX = Math.max(28, Math.min(W - 28, x));
      this.mouseTargetY = y;
      // UN DOIGT QUI GLISSE AVANT LE DÉLAI DÉPLACE LE HÉROS : ce n'est ni un
      // tir ni un choix.
      if (this.appui && !this.aimLock.active && isDown
          && Math.hypot(x - this.appui.x, y - this.appui.y) > GLISSE) {
        this.appui.bouge = true;
      }

      if (this.aimLock.active && isDown) {
        this.aimLock.curX = x;
        this.aimLock.curY = y;

        const dx = x - this.aimLock.centerX;
        const dy = y - this.aimLock.centerY;
        const dist = Math.hypot(dx, dy);

        if (dist >= 16) {
          // 4 cadrans : Haut (÷2), Droite (÷3), Bas (÷5), Gauche (÷7)
          let sector = 0;
          if (Math.abs(dx) > Math.abs(dy)) {
            sector = dx > 0 ? 1 : 3;
          } else {
            sector = dy < 0 ? 0 : 2;
          }
          if (this.aimLock.hoveredIdx !== sector) {
            this.aimLock.hoveredIdx = sector;
            this.selectDivisor(sector);
            sfx.radialTick(sector);
          }
        } else {
          this.aimLock.hoveredIdx = -1;
        }
      } else if (!this.aimLock.active) {
        this.mouseFollowActive = true;
      }
    }

    onPointerUp() {
      this.touchMoveDir = 0;
      const appui = this.appui;
      this.appui = null;
      if (this.aimLock.active) {
        // LA ROUE SE REFERME SUR LE DIVISEUR CHOISI — ET RIEN NE PART.
        // C'était le défaut : le relâché tirait, choisir coûtait un coup.
        const chosenDiv = this.divisors[this.selectedIdx];
        const col = this.colors[chosenDiv];
        const cx = this.aimLock.centerX;
        const cy = this.aimLock.centerY;
        this.player.x = this.aimLock.lockedX;

        this.aimLock.active = false;
        this.aimLock.openAnim = 0;
        this.aimLock.hoveredIdx = -1;

        if (!this.gameOver && !isPaused) {
          fx.burst(cx, cy, col, 12, 160, 'star');
          fx.popup(this.player.x, this.player.y - 40, `÷${chosenDiv} CHOISI`, col, 16);
        }
        return;
      }
      // L'APPUI COURT TIRE, avec le diviseur choisi, là où l'on a touché.
      if (appui && !appui.bouge && !this.gameOver && !isPaused
          && performance.now() - appui.t < APPUI_LONG) {
        this.fireHarpoon();
      }
    }

    fireHarpoon() {
      if (this.gameOver) return;
      const maxHarpoons = this.doubleShotTimer > 0 ? 2 : 1;
      if (this.harpoons.length >= maxHarpoons) {
        this.harpoons.shift();
      }
      const div = this.divisors[this.selectedIdx];
      const col = this.colors[div];
      this.harpoons.push({
        x: this.player.x,
        bottomY: this.player.y - 10,
        topY: this.player.y - 24,
        speed: Math.max(980, H * 2.25),
        divisor: div,
        color: col
      });
      this.player.recoil = 1.0;
      sfx.harpoonZip();
    }

    buildStageGeometry(w) {
      const floorY = H - 26;
      this.platforms = [];
      this.ladders = [];

      if (w >= 2 && this.mathMode !== 'boss') {
        const platY = Math.round(floorY - Math.min(130, H * 0.27));
        const platW = Math.min(170, Math.max(115, W * 0.18));
        const leftX = Math.round(W * 0.24 - platW / 2);
        const rightX = Math.round(W * 0.76 - platW / 2);

        this.platforms.push({ x: leftX, y: platY, w: platW, h: 14 });
        this.platforms.push({ x: rightX, y: platY, w: platW, h: 14 });

        // Échelles lumineuses reliant le sol aux plateformes
        this.ladders.push({
          x: leftX + platW - 26,
          topY: platY,
          bottomY: floorY,
          w: 22
        });
        this.ladders.push({
          x: rightX + 4,
          topY: platY,
          bottomY: floorY,
          w: 22
        });
      }
    }

    getRadiusForBubble(b) {
      const scale = Math.min(1.05, H / 470);
      if (b.isBoss) {
        return Math.max(36, Math.round(54 * scale));
      }
      let base = 22;
      if (this.mathMode === 'arith') {
        if (b.val >= 80) base = 46;
        else if (b.val >= 40) base = 40;
        else if (b.val >= 20) base = 34;
        else if (b.val >= 10) base = 29;
        else base = 24;
      } else {
        const g = gcd(b.num, b.den);
        if (g >= 12) base = 44;
        else if (g >= 6) base = 37;
        else if (g >= 2) base = 31;
        else base = 25;
      }
      return Math.max(18, Math.round(base * scale));
    }

    /**
     * LA COULEUR D'UNE BULLE NE DIT PLUS QUEL DIVISEUR LA COUPE. Sa page la
     * peignait de la couleur du bouton du diviseur (vert pour un multiple de
     * 7, comme « ÷7 ») : il suffisait d'assortir. Elle est tirée au hasard à
     * la naissance de la bulle, hors des quatre couleurs des boutons, et ses
     * deux moitiés en héritent. Le boss reste doré.
     */
    getColorForBubble(b) {
      if (b.isBoss) return '#fbbf24';
      return b.couleur || COULEURS_BULLES[0];
    }

    isOneStepFromPop(b) {
      if (b.isBoss) return false;
      if (this.mathMode === 'arith') {
        return this.divisors.includes(b.val);
      } else {
        const g = gcd(b.num, b.den);
        return this.divisors.includes(g);
      }
    }

    spawnBubble(x, y, data, vx = 70, vy = -140, grace = 0.75) {
      const b = {
        x, y, vx, vy,
        val: data.val || 1,
        num: data.num || 1,
        den: data.den || 1,
        isBoss: !!data.isBoss,
        maxVal: data.maxVal || data.val || 1,
        couleur: data.couleur || auHasard(COULEURS_BULLES),
        boostTimer: 0,
        graceTimer: grace,
        squashX: 1,
        squashY: 1,
        pulsePhase: Math.random() * Math.PI * 2
      };
      b.r = this.getRadiusForBubble(b);
      this.bubbles.push(b);
    }

    maybeSpawnCapsule(x, y, isBoss = false) {
      const chance = isBoss ? 0.65 : 0.25;
      if (Math.random() > chance) return;
      const pool = [
        { type: 'freeze', icon: '⏳', label: 'GEL 5 s', color: '#38bdf8' },
        { type: 'double', icon: '⚡', label: 'DOUBLE TIR', color: '#fbbf24' },
        { type: 'shield', icon: '🛡️', label: 'BOUCLIER', color: '#10b981' },
        { type: 'bomb', icon: '💣', label: 'ONDE PREMIÈRE', color: '#f43f5e' }
      ];
      const picked = pool[Math.floor(Math.random() * pool.length)];
      this.capsules.push({
        x,
        y,
        vy: -70,
        life: 9.0,
        ...picked
      });
    }

    applyCapsule(cap) {
      sfx.powerup();
      addScore(100);
      fx.ring(cap.x, cap.y, cap.color, 64);
      fx.burst(cap.x, cap.y, cap.color, 18, 220, 'star');
      fx.popup(cap.x, cap.y - 24, `${cap.icon} ${cap.label} !`, cap.color, 18);

      if (cap.type === 'freeze') {
        this.freezeTimer = 5.0;
      } else if (cap.type === 'double') {
        this.doubleShotTimer = 12.0;
      } else if (cap.type === 'shield') {
        this.shield = true;
      } else if (cap.type === 'bomb') {
        // Divise toutes les bulles de l'écran par leur plus petit facteur premier compatible
        for (let i = this.bubbles.length - 1; i >= 0; i--) {
          const b = this.bubbles[i];
          const target = (this.mathMode === 'arith' || this.mathMode === 'boss') ? b.val : gcd(b.num, b.den);
          const spf = smallestPrimeFactor(target);
          if (this.divisors.includes(spf)) {
            this.splitBubbleAt(i, spf, false);
          }
        }
      }
    }

    startWave(w) {
      this.wave = w;
      this.bubbles = [];
      this.harpoons = [];
      this.capsules = [];
      this.buildStageGeometry(w);

      const floorY = H - 26;
      this.player.y = floorY - 22;
      this.player.onPlatform = false;

      if (this.mathMode === 'arith') {
        const list = VAGUES_NOMBRES[(w - 1) % VAGUES_NOMBRES.length];
        list.forEach((item, idx) => {
          const startX = W * (0.24 + (idx * 0.52) / Math.max(1, list.length - 1));
          const dir = idx % 2 === 0 ? 1 : -1;
          this.spawnBubble(startX, H * 0.22, item, dir * (66 + idx * 8), -65, 0.85);
        });
      } else if (this.mathMode === 'frac') {
        const list = VAGUES_FRACTIONS[(w - 1) % VAGUES_FRACTIONS.length];
        list.forEach((item, idx) => {
          const startX = W * (0.25 + (idx * 0.5) / Math.max(1, list.length - 1));
          const dir = idx % 2 === 0 ? 1 : -1;
          this.spawnBubble(startX, H * 0.22, item, dir * (64 + idx * 8), -65, 0.85);
        });
      } else {
        // Défi Boss
        const bv = BOSS[(w - 1) % BOSS.length];
        this.spawnBubble(W * 0.5, H * 0.24, { val: bv, isBoss: true, maxVal: bv }, 62, -55, 1.0);
      }

      const label = this.mathMode === 'boss' ? `👑 BOSS NIVEAU ${w}` : `VAGUE ${w}`;
      fx.popup(W / 2, H * 0.34, label, '#38bdf8', 26);
    }

    splitBubbleAt(idx, div, allowDrop = true) {
      const b = this.bubbles[idx];
      if (!b) return;
      const col = this.colors[div];
      const pace = this.getPaceMult();
      const sMult = this.getScoreMult();

      if (this.mathMode === 'arith' || this.mathMode === 'boss') {
        const q = b.val / div;
        this.bubbles.splice(idx, 1);
        this.combo = Math.min(8, this.combo + 1);
        updateBottomInfo(this.combo);

        if (q === 1) {
          const pts = Math.round((b.isBoss ? 600 : 100) * this.combo * sMult);
          sfx.popSparkle(this.combo);
          fx.shake(8, 0.2);
          fx.ring(b.x, b.y, '#10b981', b.r * 2.8);
          fx.burst(b.x, b.y, col, 24, 270, 'confetti');
          fx.burst(b.x, b.y, '#fbbf24', 10, 210, 'star');
          fx.popup(b.x, b.y - 6, `${b.val} ÷ ${div} = 1 💥 +${pts}`, '#10b981', 19);
          addScore(pts);
          if (allowDrop) this.maybeSpawnCapsule(b.x, b.y, b.isBoss);
        } else {
          const pts = Math.round((b.isBoss ? 120 : 50) * this.combo * sMult);
          sfx.splitChime(this.combo);
          fx.ring(b.x, b.y, col, b.r * 2.1);
          fx.burst(b.x, b.y, col, 16, 200, 'star');
          fx.popup(b.x, b.y - 10, `${b.val} ÷ ${div} = ${q}`, col, 18);
          addScore(pts);
          if (b.isBoss && allowDrop) this.maybeSpawnCapsule(b.x, b.y, true);

          const baseVx = Math.max(64, Math.min(84, Math.abs(b.vx)));
          const couleur = b.isBoss ? undefined : b.couleur;
          this.spawnBubble(b.x - 14, b.y, { val: q, couleur }, -baseVx, -175 * Math.sqrt(pace), 0.75);
          this.spawnBubble(b.x + 14, b.y, { val: q, couleur }, baseVx, -175 * Math.sqrt(pace), 0.75);
        }
      } else {
        // Mode Fractions : on divise le numérateur ET le dénominateur.
        const nn = b.num / div;
        const nd = b.den / div;
        this.bubbles.splice(idx, 1);
        this.combo = Math.min(8, this.combo + 1);
        updateBottomInfo(this.combo);

        if (gcd(nn, nd) === 1) {
          const pts = Math.round(120 * this.combo * sMult);
          sfx.popSparkle(this.combo);
          fx.shake(8, 0.2);
          fx.ring(b.x, b.y, '#fbbf24', b.r * 2.8);
          fx.burst(b.x, b.y, '#fbbf24', 26, 270, 'confetti');
          fx.popup(b.x, b.y - 6, `${nn}/${nd} IRRÉDUCTIBLE ! +${pts}`, '#fbbf24', 19);
          addScore(pts);
          if (allowDrop) this.maybeSpawnCapsule(b.x, b.y, false);
        } else {
          const pts = Math.round(60 * this.combo * sMult);
          sfx.splitChime(this.combo);
          fx.ring(b.x, b.y, col, b.r * 2.1);
          fx.burst(b.x, b.y, col, 16, 200, 'star');
          // « ÷2 → 6/9 » disait le geste ; l'égalité dit aussi ce qu'il vaut.
          fx.popup(b.x, b.y - 10, `${b.num}/${b.den} = ${nn}/${nd}`, col, 18);
          addScore(pts);
          const baseVx = Math.max(64, Math.min(84, Math.abs(b.vx)));
          this.spawnBubble(b.x - 14, b.y, { num: nn, den: nd, couleur: b.couleur }, -baseVx, -175 * Math.sqrt(pace), 0.75);
          this.spawnBubble(b.x + 14, b.y, { num: nn, den: nd, couleur: b.couleur }, baseVx, -175 * Math.sqrt(pace), 0.75);
        }
      }
    }

    update(dt) {
      // Nuages dérivants
      for (const c of this.clouds) {
        c.x += c.speed * dt;
        if (c.x > W + 140) c.x = -140;
      }

      if (this.gameOver) return;
      const floorY = H - 26;

      // L'APPUI DEVIENT LONG : la roue s'ouvre, sans attendre que le doigt bouge.
      if (this.appui && !this.appui.bouge && !this.aimLock.active
          && performance.now() - this.appui.t >= APPUI_LONG) {
        this.ouvrirLaRoue(this.appui.x, this.appui.y);
      }

      // Timers bonus
      if (this.invuln > 0) this.invuln = Math.max(0, this.invuln - dt);
      if (this.freezeTimer > 0) this.freezeTimer = Math.max(0, this.freezeTimer - dt);
      if (this.doubleShotTimer > 0) this.doubleShotTimer = Math.max(0, this.doubleShotTimer - dt);
      if (this.player.recoil > 0) this.player.recoil = Math.max(0, this.player.recoil - dt * 6);
      if (this.aimLock.active) {
        this.aimLock.openAnim = Math.min(1, this.aimLock.openAnim + dt * 11);
      }

      // Déplacement horizontal joueur (clavier prioritaire, suivi souris fluide sinon, verrouillé pendant aimLock)
      let move = this.touchMoveDir;
      const kbLeft = keys['ArrowLeft'] || keys['KeyA'] || keys['KeyQ'];
      const kbRight = keys['ArrowRight'] || keys['KeyD'];
      if (kbLeft) move -= 1;
      if (kbRight) move += 1;
      move = Math.max(-1, Math.min(1, move));

      if (kbLeft || kbRight || this.touchMoveDir !== 0) {
        this.mouseFollowActive = false;
        if (this.aimLock.active) {
          this.cancelAimLock();
        }
      }

      if (this.aimLock.active) {
        this.player.x = this.aimLock.lockedX;
        this.player.vx = 0;
        this.player.walkPhase = 0;
      } else if (!this.mouseFollowActive || this.controlMode === 'keyboard') {
        this.player.vx = move * this.player.speed;
        this.player.x += this.player.vx * dt;
        this.player.x = Math.max(28, Math.min(W - 28, this.player.x));

        if (move !== 0) {
          this.player.facing = move;
          this.player.walkPhase += dt * 15;
          if (Math.random() < 0.25) {
            fx.burst(this.player.x - move * 8, this.player.y + 18, 'rgba(203,213,225,0.45)', 1, 35);
          }
        } else {
          this.player.walkPhase = 0;
        }
      } else {
        const dx = this.mouseTargetX - this.player.x;
        if (Math.abs(dx) > 2.5) {
          const dir = Math.sign(dx);
          const step = Math.min(Math.abs(dx), this.player.speed * 1.35 * dt);
          this.player.x += dir * step;
          this.player.vx = dir * this.player.speed;
          this.player.facing = dir;
          this.player.walkPhase += dt * 15;
        } else {
          this.player.x = this.mouseTargetX;
          this.player.vx = 0;
          this.player.walkPhase = 0;
        }
      }

      // Échelles & plateformes surélevées
      let climb = 0;
      if (keys['ArrowUp'] || keys['KeyW'] || keys['KeyZ']) climb -= 1;
      if (keys['ArrowDown'] || keys['KeyS']) climb += 1;

      const nearLadder = this.ladders.find(
        (ld) => Math.abs(this.player.x - (ld.x + ld.w / 2)) < 22
      );

      if (climb === 0 && nearLadder && this.mouseFollowActive && !this.aimLock.active && this.controlMode !== 'keyboard') {
        const dyMouse = this.mouseTargetY - this.player.y;
        if (dyMouse < -34) climb = -1;
        else if (dyMouse > 34) climb = 1;
      }

      if (nearLadder && climb !== 0 && !this.aimLock.active) {
        this.player.y += climb * 230 * dt;
        this.player.y = Math.max(nearLadder.topY - 22, Math.min(floorY - 22, this.player.y));
        this.player.onPlatform = this.player.y <= nearLadder.topY - 18;
      } else {
        // Vérifie si le joueur reste sur une plateforme ou redescend au sol
        const onPlat = this.platforms.find(
          (pl) => this.player.x >= pl.x - 6 && this.player.x <= pl.x + pl.w + 6 &&
                Math.abs((this.player.y + 22) - pl.y) <= 10
        );
        if (onPlat) {
          this.player.y = onPlat.y - 22;
          this.player.onPlatform = true;
        } else if (!nearLadder) {
          this.player.onPlatform = false;
          if (this.player.y < floorY - 22) {
            this.player.y = Math.min(floorY - 22, this.player.y + 520 * dt);
          } else {
            this.player.y = floorY - 22;
          }
        }
      }

      // Mise à jour des harpons actifs
      for (let hi = this.harpoons.length - 1; hi >= 0; hi--) {
        const h = this.harpoons[hi];
        h.topY -= h.speed * dt;
        if (h.topY <= 12) {
          this.harpoons.splice(hi, 1);
        }
      }

      // Mise à jour des capsules bonus
      for (let ci = this.capsules.length - 1; ci >= 0; ci--) {
        const cap = this.capsules[ci];
        cap.life -= dt;
        cap.vy += 260 * dt;
        cap.y += cap.vy * dt;
        if (cap.y > floorY - 13) {
          cap.y = floorY - 13;
          cap.vy = 0;
        }
        if (Math.hypot(cap.x - this.player.x, cap.y - this.player.y) < 30) {
          this.applyCapsule(cap);
          this.capsules.splice(ci, 1);
          continue;
        }
        if (cap.life <= 0) {
          this.capsules.splice(ci, 1);
        }
      }

      // Physique des bulles (ralenti Focus Visée 0.5x tant que le joueur verrouille son tir à la souris)
      const focusMult = this.aimLock.active ? 0.5 : 1.0;
      const pace = this.getPaceMult() * focusMult;
      const gravity = 225 * pace;
      const frozen = this.freezeTimer > 0;

      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        if (b.graceTimer > 0) b.graceTimer = Math.max(0, b.graceTimer - dt);
        if (b.boostTimer > 0) b.boostTimer = Math.max(0, b.boostTimer - dt);

        b.squashX += (1 - b.squashX) * Math.min(1, dt * 14);
        b.squashY += (1 - b.squashY) * Math.min(1, dt * 14);

        if (!frozen) {
          const boostMult = b.boostTimer > 0 ? 1.38 : 1.0;
          b.vy += gravity * dt;
          b.x += b.vx * pace * boostMult * dt;
          b.y += b.vy * dt;

          // Rebonds parois latérales
          if (b.x - b.r < 12) {
            b.x = 12 + b.r;
            b.vx = Math.abs(b.vx);
            b.squashX = 0.78;
            b.squashY = 1.22;
          } else if (b.x + b.r > W - 12) {
            b.x = W - 12 - b.r;
            b.vx = -Math.abs(b.vx);
            b.squashX = 0.78;
            b.squashY = 1.22;
          }

          // Rebond sol
          if (b.y + b.r > floorY) {
            b.y = floorY - b.r;
            const maxBounce = Math.max(150, (floorY - 26) * 0.86);
            const bounceH = Math.min(maxBounce, (floorY * 0.54) + b.r * 2.8);
            b.vy = -Math.sqrt(2 * gravity * bounceH);
            b.squashX = 1.26;
            b.squashY = 0.76;
          }

          // Rebonds sur les plateformes surélevées
          for (const pl of this.platforms) {
            if (b.x + b.r > pl.x && b.x - b.r < pl.x + pl.w) {
              if (b.vy > 0 && b.y + b.r >= pl.y && b.y - b.r < pl.y) {
                b.y = pl.y - b.r;
                b.vy = -Math.max(195, Math.abs(b.vy) * 0.92);
                b.squashX = 1.24;
                b.squashY = 0.78;
              } else if (b.vy < 0 && b.y - b.r <= pl.y + pl.h && b.y + b.r > pl.y + pl.h) {
                b.y = pl.y + pl.h + b.r;
                b.vy = Math.abs(b.vy) * 0.75;
              }
            }
          }

          if (b.y - b.r < 12) {
            b.y = 12 + b.r;
            b.vy = Math.abs(b.vy) * 0.5;
          }
        }

        // Collisions avec les harpons actifs
        let hitHandled = false;
        for (let hi = this.harpoons.length - 1; hi >= 0; hi--) {
          const h = this.harpoons[hi];
          const closestY = Math.max(h.topY, Math.min(h.bottomY, b.y));
          const dx = b.x - h.x;
          const dy = b.y - closestY;
          if (dx * dx + dy * dy <= (b.r + 6) * (b.r + 6)) {
            const div = h.divisor;
            this.harpoons.splice(hi, 1);
            hitHandled = true;

            const valid = (this.mathMode === 'arith' || this.mathMode === 'boss')
              ? (b.val % div === 0)
              : (b.num % div === 0 && b.den % div === 0);

            if (valid) {
              this.splitBubbleAt(i, div, true);
            } else {
              // CLANG ! Anti-spam
              this.combo = 1;
              updateBottomInfo(1);
              sfx.clang();
              fx.shake(8, 0.2);
              fx.ring(h.x, closestY, '#f43f5e', 46);
              fx.burst(h.x, closestY, '#f43f5e', 14, 210, 'star');
              // « 12 ÷ 5 ✗ » se lisait comme un calcul faux (12 ÷ 5 = 2,4).
              const errTxt = (this.mathMode === 'arith' || this.mathMode === 'boss')
                ? `${div} ne divise pas ${b.val} ✗`
                : `${b.num}/${b.den} ne se simplifie pas par ${div} ✗`;
              fx.popup(b.x, b.y - b.r - 10, errTxt, '#f43f5e', 17);
              b.boostTimer = 1.6;
              b.squashX = 1.24;
              b.squashY = 0.78;
              b.vy = Math.min(b.vy, -170 * Math.sqrt(pace));
            }
            break;
          }
        }
        if (hitHandled) continue;

        // Collision bulle / joueur (ignorée si gelé, invulnérable ou grâce 0.75s)
        if (!frozen && this.invuln <= 0 && b.graceTimer <= 0) {
          const dist = Math.hypot(b.x - this.player.x, b.y - this.player.y);
          if (dist < b.r + 13) {
            if (this.shield) {
              this.shield = false;
              this.invuln = 1.5;
              sfx.clang();
              fx.ring(this.player.x, this.player.y, '#10b981', 70);
              fx.popup(this.player.x, this.player.y - 30, '🛡️ BOUCLIER ABSORBÉ !', '#10b981', 18);
            } else {
              this.lives--;
              this.combo = 1;
              updateBottomInfo(1);
              this.invuln = 2.0;
              sfx.damage();
              fx.shake(14, 0.35);
              fx.ring(this.player.x, this.player.y, '#f43f5e', 75);
              fx.burst(this.player.x, this.player.y, '#f43f5e', 24, 270);
              fx.popup(this.player.x, this.player.y - 30, 'AÏE ! −1 VIE', '#f43f5e', 20);
              if (this.lives <= 0) {
                this.gameOver = true;
                openModal({
                  kind: 'gameover',
                  title: '💀 PARTIE TERMINÉE',
                  titleColor: '#f43f5e',
                  htmlBody: `Vague atteinte : <b>${this.wave}</b><br>Score final : <b>${currentScore}</b> (Record : <b>${getBestScore()}</b>)`,
                  buttons: [
                    { label: '↻ Rejouer (R)', primary: true, onClick: () => { closeModal(); restartCurrentGame(); } }
                  ]
                });
                return;
              }
            }
          }
        }
      }

      // Vague terminée — UNE VAGUE NETTOYÉE REMONTE AU LOGICIEL.
      if (this.bubbles.length === 0 && !this.gameOver) {
        sfx.levelUp();
        addScore(250);
        rapporter({ jeu: 'divi', mode: this.mathMode, vague: this.wave });
        this.startWave(this.wave + 1);
      }
    }

    renderBackdrop(c, floorY) {
      // 1. Ciel crépusculaire indigo -> violet -> ambre
      const sky = c.createLinearGradient(0, 0, 0, floorY);
      sky.addColorStop(0, '#070b1e');
      sky.addColorStop(0.55, '#19163e');
      sky.addColorStop(0.86, '#362052');
      sky.addColorStop(1, '#58294c');
      c.fillStyle = sky;
      c.fillRect(0, 0, W, floorY);

      // 2. Étoiles
      for (const s of this.stars) {
        const a = 0.35 + 0.55 * Math.sin(globalTime * 2.5 + s.phase);
        c.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
        c.beginPath();
        c.arc(s.rx * W, s.ry * floorY, s.size, 0, Math.PI * 2);
        c.fill();
      }

      // 3. Lune lumineuse
      const mx = W * 0.83, my = floorY * 0.22;
      const mg = c.createRadialGradient(mx, my, 6, mx, my, 52);
      mg.addColorStop(0, 'rgba(255, 248, 220, 0.95)');
      mg.addColorStop(0.35, 'rgba(251, 191, 36, 0.32)');
      mg.addColorStop(1, 'rgba(251, 191, 36, 0)');
      c.fillStyle = mg;
      c.beginPath();
      c.arc(mx, my, 52, 0, Math.PI * 2);
      c.fill();

      // 4. Nuages stylisés dérivants
      c.fillStyle = 'rgba(255, 224, 238, 0.08)';
      for (const cl of this.clouds) {
        const cx = (cl.x % (W + 260)) - 130;
        const cy = cl.ry * floorY;
        const sc = cl.scale;
        c.beginPath();
        c.arc(cx, cy, 24 * sc, 0, Math.PI * 2);
        c.arc(cx + 22 * sc, cy - 6 * sc, 28 * sc, 0, Math.PI * 2);
        c.arc(cx + 48 * sc, cy, 22 * sc, 0, Math.PI * 2);
        c.fill();
      }

      // 5. Montagnes & Temple antique
      c.fillStyle = '#121533';
      c.beginPath();
      c.moveTo(0, floorY);
      c.lineTo(0, floorY * 0.64);
      c.lineTo(W * 0.16, floorY * 0.44);
      c.lineTo(W * 0.34, floorY * 0.62);
      c.lineTo(W * 0.54, floorY * 0.40);
      c.lineTo(W * 0.74, floorY * 0.60);
      c.lineTo(W * 0.90, floorY * 0.46);
      c.lineTo(W, floorY * 0.58);
      c.lineTo(W, floorY);
      c.closePath();
      c.fill();

      const tx = W * 0.5, ty = floorY * 0.52;
      c.fillStyle = '#1b1f44';
      c.fillRect(tx - 54, ty + 24, 108, 12);
      c.fillRect(tx - 44, ty + 14, 88, 10);
      for (let k = -36; k <= 36; k += 18) {
        c.fillRect(tx + k - 3, ty - 16, 6, 30);
      }
      c.beginPath();
      c.moveTo(tx - 52, ty - 16);
      c.lineTo(tx, ty - 36);
      c.lineTo(tx + 52, ty - 16);
      c.closePath();
      c.fill();

      // 6. Collines proches
      c.fillStyle = '#0c1126';
      c.beginPath();
      c.moveTo(0, floorY);
      c.quadraticCurveTo(W * 0.25, floorY * 0.68, W * 0.52, floorY * 0.78);
      c.quadraticCurveTo(W * 0.78, floorY * 0.86, W, floorY * 0.70);
      c.lineTo(W, floorY);
      c.closePath();
      c.fill();

      // 7. Sol dallé en pierre + bordure runique cyan
      const stone = c.createLinearGradient(0, floorY, 0, H);
      stone.addColorStop(0, '#2a3c64');
      stone.addColorStop(0.28, '#192440');
      stone.addColorStop(1, '#0b1020');
      c.fillStyle = stone;
      c.fillRect(0, floorY, W, H - floorY);

      c.fillStyle = '#38bdf8';
      c.fillRect(0, floorY, W, 2.5);
    }

    drawHero(c, px, py, curCol) {
      const walkSin = Math.sin(this.player.walkPhase);
      const bob = Math.abs(walkSin) * 2.5;
      const tilt = (this.player.vx / this.player.speed) * 0.14;
      const recoilY = this.player.recoil * 4;

      c.save();
      c.translate(px, py + recoilY - bob);
      c.rotate(tilt);

      // Dôme de Bouclier actif
      if (this.shield) {
        c.save();
        c.strokeStyle = '#10b981';
        c.fillStyle = 'rgba(16, 185, 129, 0.14)';
        c.shadowColor = '#10b981';
        c.shadowBlur = 12;
        c.lineWidth = 2.2;
        c.beginPath();
        c.arc(0, -4, 30 + Math.sin(globalTime * 10) * 2, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.restore();
      }

      // Jambes animées
      c.fillStyle = '#0f172a';
      const legSwing = walkSin * 5;
      c.beginPath();
      c.roundRect(-9, 8 + legSwing * 0.4, 7, 13, 3);
      c.roundRect(2, 8 - legSwing * 0.4, 7, 13, 3);
      c.fill();

      // Tunique du héros
      const tunic = c.createLinearGradient(0, -10, 0, 12);
      tunic.addColorStop(0, '#38bdf8');
      tunic.addColorStop(1, '#0284c7');
      c.fillStyle = tunic;
      c.beginPath();
      c.roundRect(-12, -8, 24, 19, 6);
      c.fill();

      // Ceinture & boucle dorée
      c.fillStyle = '#fbbf24';
      c.fillRect(-11, 3, 22, 3.5);

      // Tête & bandeau de visée
      c.fillStyle = '#fde68a';
      c.beginPath();
      c.arc(0, -16, 10, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = curCol;
      c.fillRect(-10, -21, 20, 4.5);

      // Yeux expressifs
      c.fillStyle = '#0f172a';
      const eyeOff = this.player.facing * 2.5;
      c.fillRect(-4 + eyeOff, -16, 2.5, 3);
      c.fillRect(2 + eyeOff, -16, 2.5, 3);

      // Lance-harpon énergétique
      c.fillStyle = '#e2e8f0';
      c.strokeStyle = curCol;
      c.lineWidth = 2;
      c.beginPath();
      c.roundRect(-3.5, -34, 7, 22, 3);
      c.fill();
      c.stroke();

      c.restore();
    }

    render(c) {
      const floorY = H - 26;
      const curDiv = this.divisors[this.selectedIdx];
      const curCol = this.colors[curDiv];

      this.renderBackdrop(c, floorY);

      // Voile glacé si capsule Gel active
      if (this.freezeTimer > 0) {
        c.fillStyle = 'rgba(56, 189, 248, 0.09)';
        c.fillRect(0, 0, W, floorY);
      }

      // Échelles énergétiques
      for (const ld of this.ladders) {
        c.save();
        c.strokeStyle = 'rgba(56, 189, 248, 0.72)';
        c.lineWidth = 2.6;
        c.beginPath();
        c.moveTo(ld.x, ld.topY);
        c.lineTo(ld.x, ld.bottomY);
        c.moveTo(ld.x + ld.w, ld.topY);
        c.lineTo(ld.x + ld.w, ld.bottomY);
        c.stroke();

        c.strokeStyle = 'rgba(224, 242, 254, 0.65)';
        c.lineWidth = 2;
        for (let ry = ld.topY + 12; ry < ld.bottomY; ry += 14) {
          c.beginPath();
          c.moveTo(ld.x, ry);
          c.lineTo(ld.x + ld.w, ry);
          c.stroke();
        }
        c.restore();
      }

      // Plateformes de pierre flottantes
      for (const pl of this.platforms) {
        c.save();
        const grad = c.createLinearGradient(0, pl.y, 0, pl.y + pl.h);
        grad.addColorStop(0, '#475569');
        grad.addColorStop(1, '#1e293b');
        c.fillStyle = grad;
        c.strokeStyle = '#38bdf8';
        c.lineWidth = 1.8;
        c.beginPath();
        c.roundRect(pl.x, pl.y, pl.w, pl.h, 5);
        c.fill();
        c.stroke();
        c.restore();
      }
      // Repère laser vertical pointillé (renforcé & verrouillé quand aimLock ou divisorLocked est actif)
      if (!this.gameOver) {
        const aimX = this.aimLock.active ? this.aimLock.lockedX : this.player.x;
        const isBeamLocked = this.aimLock.active || this.divisorLocked;
        c.save();
        c.strokeStyle = curCol;
        c.globalAlpha = this.aimLock.active ? 0.88 : (this.divisorLocked ? 0.65 : 0.42);
        c.lineWidth = this.aimLock.active ? 3.2 : (this.divisorLocked ? 2.4 : 1.8);
        if (isBeamLocked) {
          c.shadowColor = curCol;
          c.shadowBlur = this.aimLock.active ? 12 : 8;
        }
        c.setLineDash(isBeamLocked ? [8, 5] : [6, 7]);
        c.beginPath();
        c.moveTo(aimX, this.player.y - 34);
        c.lineTo(aimX, 12);
        c.stroke();

        // LE DIVISEUR CHOISI SE VOIT TOUJOURS, au-dessus du héros, à la
        // couleur de son harpon (remarque 143 : « on voit évidemment ce que
        // l'on a sélectionné comme diviseur »). Il ne s'affichait que pendant
        // la visée : entre deux tirs, rien ne disait avec quoi on allait tirer.
        {
          const mot = this.aimLock.active ? `🎯 ÷${curDiv}` : `÷${curDiv}`;
          c.setLineDash([]);
          c.font = '900 15px system-ui, sans-serif';
          const large = Math.max(46, c.measureText(mot).width + 18);
          c.fillStyle = '#090d1a';
          c.strokeStyle = curCol;
          c.lineWidth = 2.4;
          c.globalAlpha = 1;
          c.shadowBlur = 0;
          c.beginPath();
          c.roundRect(aimX - large / 2, this.player.y - 72, large, 26, 8);
          c.fill();
          c.stroke();
          c.fillStyle = curCol;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(mot, aimX, this.player.y - 59);
        }
        c.restore();
      }

      // Harpons énergétiques en vol
      for (const h of this.harpoons) {
        c.save();
        c.strokeStyle = h.color;
        c.shadowColor = h.color;
        c.shadowBlur = 12;
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(h.x, h.bottomY);
        c.lineTo(h.x, h.topY);
        c.stroke();

        // Pointe de harpon
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.moveTo(h.x, h.topY - 8);
        c.lineTo(h.x - 7, h.topY + 6);
        c.lineTo(h.x + 7, h.topY + 6);
        c.closePath();
        c.fill();
        c.restore();
      }

      // Capsules bonus tombantes
      for (const cap of this.capsules) {
        c.save();
        c.translate(cap.x, cap.y);
        c.fillStyle = '#0f172a';
        c.strokeStyle = cap.color;
        c.shadowColor = cap.color;
        c.shadowBlur = 12;
        c.lineWidth = 2.2;
        c.beginPath();
        c.arc(0, 0, 14, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        c.shadowBlur = 0;
        c.font = '14px system-ui, sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(cap.icon, 0, 1);
        c.restore();
      }

      // Héros
      const blinkHide = this.invuln > 0 && Math.floor(this.invuln * 14) % 2 === 1;
      if (!blinkHide) {
        this.drawHero(c, this.player.x, this.player.y, curCol);
      }

      // Bulles mathématiques 3D
      for (const b of this.bubbles) {
        const col = this.freezeTimer > 0 ? '#38bdf8' : this.getColorForBubble(b);
        const readyPop = this.isOneStepFromPop(b);

        c.save();
        c.translate(b.x, b.y);
        c.scale(b.squashX, b.squashY);

        if (readyPop) {
          const pulse = 3 + Math.sin(globalTime * 9 + b.pulsePhase) * 2;
          c.strokeStyle = '#fbbf24';
          c.lineWidth = 2;
          c.beginPath();
          c.arc(0, 0, b.r + pulse, 0, Math.PI * 2);
          c.stroke();
        }

        const grad = c.createRadialGradient(-b.r * 0.3, -b.r * 0.35, b.r * 0.1, 0, 0, b.r);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.26, col);
        grad.addColorStop(0.82, col);
        grad.addColorStop(1, '#060a17');

        c.fillStyle = grad;
        c.strokeStyle = b.boostTimer > 0 ? '#f43f5e' : '#ffffff';
        c.lineWidth = b.boostTimer > 0 ? 3 : 2;
        c.shadowColor = col;
        c.shadowBlur = 14;
        c.beginPath();
        c.arc(0, 0, b.r, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        // Reflet spéculaire
        c.shadowBlur = 0;
        c.fillStyle = 'rgba(255, 255, 255, 0.52)';
        c.beginPath();
        c.ellipse(-b.r * 0.32, -b.r * 0.35, b.r * 0.28, b.r * 0.14, -Math.PI / 4, 0, Math.PI * 2);
        c.fill();

        c.restore();

        // Texte net sans déformation squash — UNE FRACTION S'EMPILE.
        const label = (this.mathMode === 'arith' || this.mathMode === 'boss')
          ? String(b.val)
          : `${b.num}/${b.den}`;
        const fontSize = aDesEtages(label)
          ? Math.max(12, Math.floor(b.r * 0.62))
          : Math.max(12, Math.floor(b.r * (label.length >= 5 ? 0.44 : 0.6)));
        ecrireTexte(c, label, b.x, b.y + 1, fontSize, { contour: 'rgba(5, 8, 17, 0.92)', epaisseur: 4 });

        if (b.isBoss) {
          c.save();
          c.font = '15px system-ui, sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('👑', b.x, b.y - b.r - 10);
          c.restore();
        }
      }

      // HUD supérieur sur le canvas (Vague, Vies, Bonus actifs)
      c.save();
      c.font = '900 13px system-ui, sans-serif';
      c.textAlign = 'left';
      c.fillStyle = '#e0f2fe';
      const waveTxt = this.mathMode === 'boss' ? `👑 BOSS ${this.wave}` : `⚡ VAGUE ${this.wave}`;
      c.fillText(`${waveTxt}   ${'❤️'.repeat(Math.max(0, this.lives))}`, 16, 22);

      const statusTags = [];
      if (this.freezeTimer > 0) statusTags.push(`⏳ ${this.freezeTimer.toFixed(1).replace('.', ',')} s`);
      if (this.doubleShotTimer > 0) statusTags.push(`⚡ ${this.doubleShotTimer.toFixed(1).replace('.', ',')} s`);
      if (this.shield) statusTags.push('🛡️ Actif');
      if (this.aimLock.active) statusTags.push('🎯 VISÉE (ralenti)');
      else if (this.divisorLocked) statusTags.push(`🔒 ÷${curDiv}`);

      if (statusTags.length > 0) {
        c.textAlign = 'right';
        c.fillStyle = '#fbbf24';
        c.fillText(statusTags.join('  ·  '), W - 16, 40);
      }
      c.restore();

      // Roue Radiale des Diviseurs (quand le doigt ou le clic est maintenu)
      if (this.aimLock.active && !this.gameOver) {
        this.renderRadialDivisorWheel(c);
      }
    }

    renderRadialDivisorWheel(c) {
      const { centerX: cx, centerY: cy, curX, curY, openAnim, hoveredIdx } = this.aimLock;
      const outerR = 74 * openAnim;
      const innerR = 23 * openAnim;
      const activeDiv = this.divisors[this.selectedIdx];
      const activeCol = this.colors[activeDiv];

      // 4 secteurs centrés sur Haut (-PI/2), Droite (0), Bas (PI/2), Gauche (PI)
      const sectorAngles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];

      c.save();

      // Halo sombre derrière la roue pour une lisibilité parfaite
      c.fillStyle = 'rgba(5, 9, 20, 0.72)';
      c.beginPath();
      c.arc(cx, cy, outerR + 6, 0, Math.PI * 2);
      c.fill();

      for (let i = 0; i < 4; i++) {
        const div = this.divisors[i];
        const col = this.colors[div];
        const isSelected = i === this.selectedIdx;
        const isHovered = i === hoveredIdx;
        const midA = sectorAngles[i];
        const startA = midA - Math.PI / 4 + 0.04;
        const endA = midA + Math.PI / 4 - 0.04;
        const popOffset = isHovered ? 6 : 0;
        const ox = Math.cos(midA) * popOffset;
        const oy = Math.sin(midA) * popOffset;

        c.save();
        c.translate(cx + ox, cy + oy);

        c.beginPath();
        c.arc(0, 0, outerR, startA, endA);
        c.arc(0, 0, innerR, endA, startA, true);
        c.closePath();

        c.fillStyle = isHovered ? col : (isSelected ? 'rgba(30, 41, 59, 0.94)' : 'rgba(15, 23, 42, 0.88)');
        c.globalAlpha = isHovered ? 0.92 : 0.86;
        c.fill();

        c.lineWidth = isHovered ? 3 : 1.8;
        c.strokeStyle = isHovered ? '#ffffff' : col;
        if (isHovered) {
          c.shadowColor = col;
          c.shadowBlur = 14;
        }
        c.stroke();

        // Médaillon & texte ÷d au centre du secteur
        const labelDist = (innerR + outerR) * 0.52;
        const lx = Math.cos(midA) * labelDist;
        const ly = Math.sin(midA) * labelDist;
        c.globalAlpha = 1;
        c.shadowBlur = 0;
        c.fillStyle = '#ffffff';
        c.font = `900 ${isHovered ? 18 : 15}px system-ui, sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.lineWidth = 3.5;
        c.strokeStyle = 'rgba(5, 8, 17, 0.9)';
        c.strokeText(`÷${div}`, lx, ly);
        c.fillText(`÷${div}`, lx, ly);

        c.restore();
      }

      // Ligne élastique entre le centre de la roue et le curseur
      const dx = curX - cx;
      const dy = curY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > 4) {
        const clampedDist = Math.min(outerR + 8, dist);
        const tx = cx + (dx / dist) * clampedDist;
        const ty = cy + (dy / dist) * clampedDist;
        c.strokeStyle = activeCol;
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(cx, cy);
        c.lineTo(tx, ty);
        c.stroke();

        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(tx, ty, 4.5, 0, Math.PI * 2);
        c.fill();
      }

      // Moyeu central affichant le diviseur prêt à tirer au relâchement
      c.fillStyle = '#090d1a';
      c.strokeStyle = activeCol;
      c.shadowColor = activeCol;
      c.shadowBlur = 12;
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(cx, cy, innerR, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      c.shadowBlur = 0;
      c.fillStyle = activeCol;
      c.font = '900 13px system-ui, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(`÷${activeDiv}`, cx, cy + 1);

      c.restore();
    }
  }


  /**
   * ============================================================================
   * 4. JEU 2 : BUBBLE MATH (OBSERVATOIRE ASTRAL, 4 BILLES & TABLES MULTIPLICATION)
   * ============================================================================
   */
  /** Les couleurs des billes, tirées au hasard (Rémy : « Couleurs sans lien »). */
  const PALETTE_BILLES = ['#38bdf8', '#f43f5e', '#10b981', '#fbbf24', '#a855f7', '#fb923c', '#2dd4bf'];

  class BubbleMathGame {
    constructor() {
      this.mode = IMPOSE.mode || 'tables';      // 'tables' | 'comp100' | 'comp90' | 'equiv'
      this.tableFilter = IMPOSE.filtre || 'all'; // 'all' (2-9) | 'hard' (6-9) | 'easy' (2-5)

      this.rows = 8;
      // AU TÉLÉPHONE, 7 COLONNES AU LIEU DE 9 : sur 342 px de canevas, neuf
      // colonnes laissaient des billes de 15 px de rayon, et leur texte à
      // 9 px. Le nombre se choisit une fois, au départ : la grille ne change
      // pas de forme si l'écran pivote.
      this.cols = W < 480 ? 7 : 9;
      this.level = 1;
      this.grid = [];
      this.fallingBubbles = [];
      this.aimAngle = -Math.PI / 2;
      this.projectile = null;
      this.cannonRecoil = 0;

      // Barillet à 4 billes sélectionnables
      this.rack = [null, null, null, null];
      this.selectedSlot = 0;
      this.rackHitboxes = [];

      this.combo = 1;
      this.shotsUntilDrop = 6;
      this.ceilingDrops = 0;
      this.gameOver = false;

      this.stars = Array.from({ length: 48 }, () => ({
        rx: Math.random(),
        ry: Math.random(),
        size: 0.7 + Math.random() * 1.5,
        phase: Math.random() * Math.PI * 2
      }));

      this.setupTopModes();
      this.resetBoard();
    }

    setupTopModes() {
      const top = $('dynamic-modes');
      // LA SÉANCE PEUT IMPOSER LE MODE ET LES TABLES : leurs pastilles partent.
      let html = IMPOSE.mode ? '' : Object.entries(MODES_BUBBLE).map(([k, nom]) =>
        `<button type="button" class="mode-pill ${this.mode === k ? 'active' : ''}" data-action="mode" data-valeur="${k}">${nom}</button>`).join('');
      if (this.mode === 'tables' && !IMPOSE.filtre) {
        html += '<div class="mode-sep"></div>' + Object.entries(FILTRES_TABLES).map(([k, nom]) =>
          `<button type="button" class="mode-pill ${this.tableFilter === k ? 'sub-active' : ''}" data-action="filtre" data-valeur="${k}">${nom}</button>`).join('');
      }
      top.innerHTML = html;
    }

    setupBottomControls() {
      const ruleMap = {
        tables: 'Associe un produit et son calcul (ex : 56 et 7×8)',
        comp100: 'Associe deux nombres dont la somme vaut 100',
        comp90: 'Associe deux angles complémentaires (somme : 90°)',
        equiv: 'Associe les écritures d\'un même nombre (1/2 = 0,5 = 50 %)'
      };
      updateBottomInfo(this.combo, ruleMap[this.mode]);

      const bar = $('bottom-actions');
      bar.innerHTML = '';

      this.rack.forEach((item, idx) => {
        if (!item) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        const isSel = idx === this.selectedSlot;
        btn.className = 'action-btn' + (isSel ? ' selected' : '') + (item.isJoker ? ' joker-slot' : '');
        btn.style.borderColor = isSel ? item.color : 'rgba(255,255,255,0.22)';
        btn.dataset.bille = String(idx);
        btn.innerHTML = `
          <span class="pastille-bille" style="display:inline-block;width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 30% 30%, #fff, ${item.color});box-shadow:0 0 8px ${item.color};"></span>
          <span style="color:#fff;font-size:15px;">${montrer(item.label)}</span>
          <span class="key-tag">${idx + 1}</span>
        `;
        btn.onclick = () => this.selectSlot(idx);
        bar.appendChild(btn);
      });

      const swapBtn = document.createElement('button');
      swapBtn.type = 'button';
      swapBtn.className = 'action-btn';
      swapBtn.title = 'Échanger de bille (Espace)';
      swapBtn.innerHTML = `🔄<span class="mot-long"> Échanger</span> <span class="key-tag">ESPACE</span>`;
      swapBtn.onclick = () => this.cycleSlot(1);
      bar.appendChild(swapBtn);
    }

    setMode(newMode) {
      if (IMPOSE.mode || this.mode === newMode || !MODES_BUBBLE[newMode]) return;
      this.mode = newMode;
      this.level = 1;
      this.combo = 1;
      updateTopStats(0);
      sfx.selectSlot();
      this.setupTopModes();
      this.resetBoard();
    }

    setTableFilter(f) {
      if (IMPOSE.filtre || this.tableFilter === f || !FILTRES_TABLES[f]) return;
      this.tableFilter = f;
      sfx.selectSlot();
      this.setupTopModes();
      this.resetBoard();
    }

    selectSlot(idx) {
      if (idx < 0 || idx >= 4 || this.gameOver) return;
      this.selectedSlot = idx;
      sfx.selectSlot();
      this.setupBottomControls();
    }

    cycleSlot(dir = 1) {
      this.selectSlot((this.selectedSlot + dir + 4) % 4);
    }

    getMetrics() {
      const topBase = 34;
      const ceilingOffset = this.ceilingDrops * 14;
      const top = topBase + ceilingOffset;
      const rackAreaH = 44;
      const cannonY = H - rackAreaH - 12;
      const availH = Math.max(170, cannonY - topBase - 22);
      const maxRByH = availH / ((this.rows - 1) * Math.sqrt(3) + 2);
      const maxPlayW = Math.min(W - 36, 540);
      const maxRByW = maxPlayW / (this.cols * 2 + 1);
      const r = Math.max(12, Math.floor(Math.min(maxRByH, maxRByW)));
      const boardW = r * (this.cols * 2 + 1);
      const left = (W - boardW) / 2;
      const rowH = r * Math.sqrt(3);
      const cannonX = W / 2;
      const rackY = H - 22;
      // LA LIGNE DE DANGER EST FIXE : sa page la calculait AVEC le plafond, si
      // bien qu'elle descendait d'autant que lui, et que la descente ne coûtait
      // rien. Elle se pose là où serait la dernière rangée, plafond en haut.
      const dangerY = topBase + r + (this.rows - 1) * rowH;
      return { r, boardW, left, top, topBase, rowH, cannonX, cannonY, rackY, dangerY };
    }

    getCellCenter(row, col) {
      const { r, left, top, rowH } = this.getMetrics();
      const offset = (row % 2 === 1) ? r : 0;
      return {
        x: left + r + col * (r * 2) + offset,
        y: top + r + row * rowH
      };
    }

    getTableFactsPool() {
      return faitsDesTables(this.tableFilter);
    }

    createBoardItem() {
      const color = auHasard(PALETTE_BILLES);
      if (this.mode === 'tables') {
        const pool = this.getTableFactsPool();
        const fact = pool[Math.floor(Math.random() * pool.length)];
        // Sur les vagues avancées, 20% des bulles de la grille affichent directement le produit
        const showProdOnBoard = this.level >= 2 && Math.random() < 0.2;
        return {
          label: showProdOnBoard ? String(fact.prod) : fact.expr,
          expr: fact.expr,
          val: fact.prod,
          key: fact.key,
          color
        };
      } else if (this.mode === 'comp100') {
        const [a, b] = PAIRES_100[Math.floor(Math.random() * PAIRES_100.length)];
        const first = Math.random() < 0.5 ? a : b;
        const second = first === a ? b : a;
        return { label: String(first), val: first, targetVal: second, key: `${a}+${b}`, color };
      } else if (this.mode === 'comp90') {
        const [a, b] = PAIRES_90[Math.floor(Math.random() * PAIRES_90.length)];
        const first = Math.random() < 0.5 ? a : b;
        const second = first === a ? b : a;
        return { label: `${first}°`, val: first, targetVal: second, key: `${a}+${b}`, color };
      } else {
        const f = FAMILLES[Math.floor(Math.random() * FAMILLES.length)];
        const lbl = f.labels[Math.floor(Math.random() * f.labels.length)];
        return { label: lbl, key: f.key, color };
      }
    }

    createMatchingProjectileFor(boardItem) {
      // Une couleur NEUVE, pas celle de la bille visée : c'est le calcul qui associe.
      const color = auHasard(PALETTE_BILLES);
      if (this.mode === 'tables') {
        // Si la bulle de la grille affiche un produit (ex: "56"), le joueur peut tirer "7×8" !
        if (!boardItem.label.includes('×')) {
          return {
            label: boardItem.expr || String(boardItem.val),
            expr: boardItem.expr,
            val: boardItem.val,
            key: boardItem.key,
            color
          };
        }
        return {
          label: String(boardItem.val),
          expr: boardItem.expr,
          val: boardItem.val,
          key: boardItem.key,
          color
        };
      } else if (this.mode === 'comp100') {
        return {
          label: String(boardItem.targetVal),
          val: boardItem.targetVal,
          targetVal: boardItem.val,
          key: boardItem.key,
          color
        };
      } else if (this.mode === 'comp90') {
        return {
          label: `${boardItem.targetVal}°`,
          val: boardItem.targetVal,
          targetVal: boardItem.val,
          key: boardItem.key,
          color
        };
      } else {
        const fam = FAMILLES.find((f) => f.key === boardItem.key) || FAMILLES[0];
        const diff = fam.labels.filter((l) => l !== boardItem.label);
        const lbl = diff.length > 0 ? diff[Math.floor(Math.random() * diff.length)] : fam.labels[0];
        return { label: lbl, key: boardItem.key, color };
      }
    }

    createRandomProjectile() {
      const sample = this.createBoardItem();
      return this.createMatchingProjectileFor(sample);
    }

    isMatch(proj, boardItem) {
      if (!proj || !boardItem) return false;
      if (proj.isJoker || boardItem.isJoker) return true;
      if (this.mode === 'tables') return proj.val === boardItem.val;
      if (this.mode === 'comp100') return (proj.val + boardItem.val) === 100;
      if (this.mode === 'comp90') return (proj.val + boardItem.val) === 90;
      return proj.key === boardItem.key;
    }

    getExposedBoardItems() {
      const exposed = [];
      for (let r = 0; r < this.rows; r++) {
        const maxC = r % 2 === 1 ? this.cols - 1 : this.cols;
        for (let c = 0; c < maxC; c++) {
          const it = this.grid[r][c];
          if (!it) continue;
          if (this.getNeighbors(r, c).some(([nr, nc]) => !this.grid[nr][nc])) {
            exposed.push(it);
          }
        }
      }
      return exposed;
    }

    refillRackSmart(specificSlot = null) {
      const exposed = this.getExposedBoardItems();

      const pickOne = (forceUseful, usedLabels) => {
        for (let attempt = 0; attempt < 22; attempt++) {
          let cand;
          if (forceUseful && exposed.length > 0) {
            const target = exposed[Math.floor(Math.random() * exposed.length)];
            cand = this.createMatchingProjectileFor(target);
          } else {
            cand = this.createRandomProjectile();
          }
          if (!usedLabels.has(cand.label)) return cand;
        }
        return this.createRandomProjectile();
      };

      if (specificSlot !== null) {
        const otherLabels = new Set();
        let usefulCount = 0;
        for (let i = 0; i < 4; i++) {
          if (i !== specificSlot && this.rack[i]) {
            otherLabels.add(this.rack[i].label);
            if (this.rack[i].isJoker || exposed.some((b) => this.isMatch(this.rack[i], b))) {
              usefulCount++;
            }
          }
        }
        this.rack[specificSlot] = pickOne(usefulCount < 2, otherLabels);
      } else {
        const used = new Set();
        for (let i = 0; i < 4; i++) {
          const it = pickOne(i < 2, used);
          this.rack[i] = it;
          used.add(it.label);
        }
      }

      // Tous les 6 combos consécutifs, le slot 4 devient une Boule Étoile Joker !
      if (this.combo > 1 && this.combo % 6 === 0 && (!this.rack[3] || !this.rack[3].isJoker)) {
        this.rack[3] = {
          label: '🌈',
          key: 'joker',
          color: '#fbbf24',
          isJoker: true
        };
        fx.popup(W / 2, H - 86, '🌈 BOULE ÉTOILE JOKER (bille 4) !', '#fbbf24', 17);
      }

      this.setupBottomControls();
    }

    resetBoard() {
      this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));
      this.fallingBubbles = [];
      this.projectile = null;
      this.gameOver = false;
      this.selectedSlot = 0;
      this.shotsUntilDrop = 6;
      this.ceilingDrops = 0;

      const initialRows = Math.min(5, 3 + Math.floor((this.level - 1) / 2));
      for (let r = 0; r < initialRows; r++) {
        const maxC = r % 2 === 1 ? this.cols - 1 : this.cols;
        for (let c = 0; c < maxC; c++) {
          this.grid[r][c] = this.createBoardItem();
        }
      }
      this.refillRackSmart(null);
    }

    updateAim(x, y) {
      const { cannonX, cannonY } = this.getMetrics();
      let ang = Math.atan2(y - cannonY, x - cannonX);
      if (ang > -0.18 && ang <= Math.PI / 2) ang = -0.18;
      if (ang > Math.PI / 2 || ang < -Math.PI + 0.18) ang = -Math.PI + 0.18;
      this.aimAngle = ang;
    }

    onKeyDown(e) {
      if (this.gameOver) return;
      if (e.key === '1' || e.code === 'Digit1' || e.code === 'Numpad1') {
        e.preventDefault(); this.selectSlot(0);
      } else if (e.key === '2' || e.code === 'Digit2' || e.code === 'Numpad2') {
        e.preventDefault(); this.selectSlot(1);
      } else if (e.key === '3' || e.code === 'Digit3' || e.code === 'Numpad3') {
        e.preventDefault(); this.selectSlot(2);
      } else if (e.key === '4' || e.code === 'Digit4' || e.code === 'Numpad4') {
        e.preventDefault(); this.selectSlot(3);
      } else if (e.code === 'Space') {
        // Sa page échangeait aussi avec Tab : Tab reste à la navigation du
        // logiciel, qui en a besoin pour qu'on puisse sortir du jeu au clavier.
        e.preventDefault(); this.cycleSlot(1);
      } else if (e.code === 'Enter' || e.code === 'ArrowUp') {
        e.preventDefault(); this.fireCurrentBubble();
      }
    }

    onWheel(deltaY) {
      if (this.gameOver) return;
      this.cycleSlot(deltaY > 0 ? 1 : -1);
    }

    onRightClick() {
      if (this.gameOver) return;
      this.cycleSlot(1);
    }

    onPointerMove(x, y) {
      const { cannonY } = this.getMetrics();
      if (y < cannonY + 14) {
        this.updateAim(x, y);
      }
    }

    onPointerDown(x, y) {
      if (this.gameOver) return;

      for (let i = 0; i < this.rackHitboxes.length; i++) {
        const hb = this.rackHitboxes[i];
        if (hb && Math.hypot(x - hb.x, y - hb.y) <= hb.r + 7) {
          this.selectSlot(i);
          return;
        }
      }

      this.updateAim(x, y);
      this.fireCurrentBubble();
    }

    fireCurrentBubble() {
      if (this.gameOver || this.projectile) return;
      const chosen = this.rack[this.selectedSlot];
      if (!chosen) return;

      const { cannonX, cannonY } = this.getMetrics();
      const speed = 880;
      this.projectile = {
        x: cannonX,
        y: cannonY,
        vx: Math.cos(this.aimAngle) * speed,
        vy: Math.sin(this.aimAngle) * speed,
        item: chosen
      };
      this.cannonRecoil = 1.0;

      this.refillRackSmart(this.selectedSlot);
      sfx.cannonThump();
    }

    getNeighbors(r, c) {
      const even = r % 2 === 0;
      const deltas = even
        ? [[-1, -1], [-1, 0], [0, -1], [0, 1], [1, -1], [1, 0]]
        : [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, 0], [1, 1]];
      const res = [];
      for (const [dr, dc] of deltas) {
        const nr = r + dr;
        const nc = c + dc;
        const maxC = nr % 2 === 1 ? this.cols - 1 : this.cols;
        if (nr >= 0 && nr < this.rows && nc >= 0 && nc < maxC) {
          res.push([nr, nc]);
        }
      }
      return res;
    }

    computeAimTrajectory() {
      const { r, left, boardW, top, cannonX, cannonY } = this.getMetrics();
      const points = [{ x: cannonX, y: cannonY }];
      let sx = cannonX;
      let sy = cannonY;
      let vx = Math.cos(this.aimAngle);
      let vy = Math.sin(this.aimAngle);
      let hitFound = false;

      for (let step = 0; step < 170; step++) {
        sx += vx * 6;
        sy += vy * 6;

        if (sx - r < left) {
          sx = left + r;
          vx = Math.abs(vx);
          points.push({ x: sx, y: sy });
        } else if (sx + r > left + boardW) {
          sx = left + boardW - r;
          vx = -Math.abs(vx);
          points.push({ x: sx, y: sy });
        }

        if (sy <= top + r) {
          sy = top + r;
          hitFound = true;
          break;
        }

        for (let row = 0; row < this.rows; row++) {
          const maxC = row % 2 === 1 ? this.cols - 1 : this.cols;
          for (let col = 0; col < maxC; col++) {
            if (this.grid[row][col]) {
              const pos = this.getCellCenter(row, col);
              if (Math.hypot(sx - pos.x, sy - pos.y) <= r * 1.82) {
                hitFound = true;
                break;
              }
            }
          }
          if (hitFound) break;
        }
        if (hitFound) break;
      }

      points.push({ x: sx, y: sy });

      let targetCell = null;
      let bestDist = Infinity;
      for (let row = 0; row < this.rows; row++) {
        const maxC = row % 2 === 1 ? this.cols - 1 : this.cols;
        for (let col = 0; col < maxC; col++) {
          if (!this.grid[row][col]) {
            const pos = this.getCellCenter(row, col);
            const d = Math.hypot(sx - pos.x, sy - pos.y);
            if (d < bestDist) {
              bestDist = d;
              targetCell = { row, col, x: pos.x, y: pos.y };
            }
          }
        }
      }

      return { points, targetCell };
    }

    snapProjectile() {
      const p = this.projectile;
      this.projectile = null;
      const { r, dangerY } = this.getMetrics();

      let bestCell = null;
      let bestDist = Infinity;
      for (let row = 0; row < this.rows; row++) {
        const maxC = row % 2 === 1 ? this.cols - 1 : this.cols;
        for (let col = 0; col < maxC; col++) {
          if (!this.grid[row][col]) {
            const pos = this.getCellCenter(row, col);
            const d = Math.hypot(p.x - pos.x, p.y - pos.y);
            if (d < bestDist) {
              bestDist = d;
              bestCell = [row, col];
            }
          }
        }
      }

      if (!bestCell) return;
      const [sr, sc] = bestCell;
      this.grid[sr][sc] = p.item;
      const snapPos = this.getCellCenter(sr, sc);

      const neighbors = this.getNeighbors(sr, sc);
      const directMatches = neighbors.filter(([nr, nc]) => this.isMatch(p.item, this.grid[nr][nc]));

      if (directMatches.length > 0) {
        const firstMatchItem = this.grid[directMatches[0][0]][directMatches[0][1]];
        const toPop = new Set([`${sr},${sc}`]);
        const queue = [...directMatches];

        // Si Joker, on adopte la famille de la première bulle touchée
        const targetKey = p.item.isJoker ? firstMatchItem.key : p.item.key;

        while (queue.length > 0) {
          const [cr, cc] = queue.shift();
          const k = `${cr},${cc}`;
          if (toPop.has(k)) continue;
          toPop.add(k);

          for (const [nr, nc] of this.getNeighbors(cr, cc)) {
            const nbItem = this.grid[nr][nc];
            if (nbItem && nbItem.key === targetKey && !toPop.has(`${nr},${nc}`)) {
              queue.push([nr, nc]);
            }
          }
        }

        toPop.forEach((coordStr) => {
          const [mr, mc] = coordStr.split(',').map(Number);
          const item = this.grid[mr][mc];
          if (item) {
            const pos = this.getCellCenter(mr, mc);
            fx.ring(pos.x, pos.y, item.color, r * 2.2);
            fx.burst(pos.x, pos.y, item.color, 15, 220, 'star');
            this.grid[mr][mc] = null;
          }
        });

        this.combo = Math.min(8, this.combo + 1);
        updateBottomInfo(this.combo);

        if (p.item.isJoker) sfx.jokerBoom();
        else sfx.splitChime(this.combo);

        const pairPts = toPop.size * 60 * this.combo;
        addScore(pairPts);

        // Équation pédagogique flottante
        let egalite = '';
        if (this.mode === 'tables') {
          const expr = firstMatchItem.expr || firstMatchItem.label;
          egalite = `${expr} = ${firstMatchItem.val}`;
        } else if (this.mode === 'comp100') {
          egalite = `${p.item.label} + ${firstMatchItem.label} = 100`;
        } else if (this.mode === 'comp90') {
          egalite = `${p.item.label} + ${firstMatchItem.label} = 90°`;
        } else {
          egalite = `${p.item.label} = ${firstMatchItem.label}`;
        }
        const eqText = `${egalite} ${this.mode === 'comp90' ? '📐' : '✨'} +${pairPts}`;
        fx.popup(snapPos.x, snapPos.y, eqText, '#10b981', 18);
        // UNE ASSOCIATION JUSTE REMONTE AU LOGICIEL — un joker ne compte pas :
        // il associe sans calcul.
        if (!p.item.isJoker) rapporter({ jeu: 'bubble', mode: this.mode, egalite, item: firstMatchItem });

        // Recherche des grappes détachées du plafond (Avalanche)
        const visited = Array.from({ length: this.rows }, () => Array(this.cols).fill(false));
        const bfsQueue = [];
        for (let c = 0; c < this.cols; c++) {
          if (this.grid[0][c]) {
            visited[0][c] = true;
            bfsQueue.push([0, c]);
          }
        }
        while (bfsQueue.length > 0) {
          const [cr, cc] = bfsQueue.shift();
          for (const [nr, nc] of this.getNeighbors(cr, cc)) {
            if (this.grid[nr][nc] && !visited[nr][nc]) {
              visited[nr][nc] = true;
              bfsQueue.push([nr, nc]);
            }
          }
        }

        let dropped = 0;
        for (let row = 0; row < this.rows; row++) {
          const maxC = row % 2 === 1 ? this.cols - 1 : this.cols;
          for (let col = 0; col < maxC; col++) {
            if (this.grid[row][col] && !visited[row][col]) {
              const pos = this.getCellCenter(row, col);
              this.fallingBubbles.push({
                x: pos.x,
                y: pos.y,
                vx: (Math.random() - 0.5) * 115,
                vy: -95,
                rot: 0,
                vRot: (Math.random() - 0.5) * 9,
                item: this.grid[row][col],
                r,
                collected: false
              });
              this.grid[row][col] = null;
              dropped++;
            }
          }
        }

        if (dropped > 0) {
          sfx.avalancheChime(dropped);
          fx.shake(8, 0.22);
          fx.popup(W / 2, H * 0.42, `AVALANCHE ×${dropped} !`, '#fbbf24', 22);
        }

        this.refillRackSmart(null);
      } else {
        // Aucun match : réinitialise le combo et décrémente le compteur du piston
        this.combo = 1;
        updateBottomInfo(1);
        sfx.glassClack();
        this.shotsUntilDrop--;
        if (this.shotsUntilDrop <= 0) {
          this.shotsUntilDrop = 6;
          this.ceilingDrops++;
          fx.shake(6, 0.18);
          fx.popup(W / 2, 70, '⚙️ LE PLAFOND DESCEND !', '#f43f5e', 16);
        }
      }

      // Vérifier victoire ou dépassement de la ligne de danger (FIXE, voir getMetrics)
      let anyBubble = false;
      for (let row = 0; row < this.rows; row++) {
        const maxC = row % 2 === 1 ? this.cols - 1 : this.cols;
        for (let col = 0; col < maxC; col++) {
          if (this.grid[row][col]) {
            anyBubble = true;
            const pos = this.getCellCenter(row, col);
            if (row >= this.rows - 1 || pos.y >= dangerY - 2) {
              this.gameOver = true;
              openModal({
                kind: 'gameover',
                title: '🔮 PLAFOND ATTEINT',
                titleColor: '#f43f5e',
                htmlBody: `Grille atteinte : <b>${this.level}</b><br>Score final : <b>${currentScore}</b> (Record : <b>${getBestScore()}</b>)`,
                buttons: [
                  { label: '↻ Rejouer (R)', primary: true, onClick: () => { closeModal(); restartCurrentGame(); } }
                ]
              });
              return;
            }
          }
        }
      }

      if (!anyBubble) {
        sfx.levelUp();
        addScore(500);
        this.level++;
        fx.burst(W / 2, H * 0.35, '#fbbf24', 36, 300, 'confetti');
        fx.popup(W / 2, H * 0.38, `GRILLE ${this.level - 1} NETTOYÉE ! +500`, '#10b981', 25);
        this.resetBoard();
      }
    }

    update(dt) {
      if (this.cannonRecoil > 0) {
        this.cannonRecoil = Math.max(0, this.cannonRecoil - dt * 6);
      }

      if (!this.gameOver) {
        if (keys['ArrowLeft'] || keys['KeyA'] || keys['KeyQ']) {
          this.aimAngle = Math.max(-Math.PI + 0.18, this.aimAngle - 1.85 * dt);
        }
        if (keys['ArrowRight'] || keys['KeyD']) {
          this.aimAngle = Math.min(-0.18, this.aimAngle + 1.85 * dt);
        }
      }

      // Chute gravitationnelle & collecte dans les calices du bas (+50 pts/bille)
      const { left, boardW } = this.getMetrics();
      const chaliceY = H - 16;

      for (let i = this.fallingBubbles.length - 1; i >= 0; i--) {
        const fb = this.fallingBubbles[i];
        fb.vy += 680 * dt;
        fb.x += fb.vx * dt;
        fb.y += fb.vy * dt;
        fb.rot += fb.vRot * dt;

        if (Math.random() < 0.35) {
          fx.burst(fb.x, fb.y, fb.item.color, 1, 50, 'star');
        }

        if (!fb.collected && fb.y >= chaliceY - 12 && fb.x >= left && fb.x <= left + boardW) {
          fb.collected = true;
          addScore(50);
          sfx.selectSlot();
          fx.ring(fb.x, chaliceY, '#fbbf24', 38);
          fx.popup(fb.x, chaliceY - 16, '+50', '#fbbf24', 15);
          this.fallingBubbles.splice(i, 1);
          continue;
        }

        if (fb.y > H + 40) {
          this.fallingBubbles.splice(i, 1);
        }
      }

      if (!this.projectile || this.gameOver) return;
      const p = this.projectile;
      const { r, top } = this.getMetrics();

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Rebonds rails en laiton
      if (p.x - r < left) {
        p.x = left + r;
        p.vx = Math.abs(p.vx);
        fx.burst(p.x - r, p.y, p.item.color, 6, 120);
        sfx.glassClack();
      } else if (p.x + r > left + boardW) {
        p.x = left + boardW - r;
        p.vx = -Math.abs(p.vx);
        fx.burst(p.x + r, p.y, p.item.color, 6, 120);
        sfx.glassClack();
      }

      if (p.y - r <= top) {
        p.y = top + r;
        this.snapProjectile();
        return;
      }

      for (let row = 0; row < this.rows; row++) {
        const maxC = row % 2 === 1 ? this.cols - 1 : this.cols;
        for (let col = 0; col < maxC; col++) {
          if (this.grid[row][col]) {
            const pos = this.getCellCenter(row, col);
            if (Math.hypot(p.x - pos.x, p.y - pos.y) <= r * 1.82) {
              this.snapProjectile();
              return;
            }
          }
        }
      }
    }

    drawJewelBubble(c, x, y, r, item, highlighted = false, rot = 0, ghostAlpha = 1) {
      c.save();
      c.globalAlpha = ghostAlpha;
      c.translate(x, y);
      if (rot !== 0) c.rotate(rot);

      if (highlighted) {
        c.shadowColor = item.isJoker ? '#fbbf24' : item.color;
        c.shadowBlur = 16;
      }

      if (item.isJoker) {
        // Dégradé arc-en-ciel pour la Boule Étoile Joker
        const jGrad = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
        jGrad.addColorStop(0, '#ffffff');
        jGrad.addColorStop(0.35, '#fbbf24');
        jGrad.addColorStop(0.7, '#f43f5e');
        jGrad.addColorStop(1, '#38bdf8');
        c.fillStyle = jGrad;
        c.strokeStyle = '#ffffff';
      } else {
        const grad = c.createRadialGradient(-r * 0.3, -r * 0.34, r * 0.08, 0, 0, r);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.24, item.color);
        grad.addColorStop(0.78, item.color);
        grad.addColorStop(1, '#080d1b');
        c.fillStyle = grad;
        c.strokeStyle = highlighted ? '#ffffff' : item.color;
      }

      c.lineWidth = highlighted ? 2.8 : 2;
      c.beginPath();
      c.arc(0, 0, r - 1.5, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      // Réfraction interne
      c.shadowBlur = 0;
      c.strokeStyle = 'rgba(255, 255, 255, 0.38)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.arc(0, 0, r * 0.74, 0.15 * Math.PI, 0.72 * Math.PI);
      c.stroke();

      // Reflet spéculaire
      c.fillStyle = 'rgba(255, 255, 255, 0.62)';
      c.beginPath();
      c.ellipse(-r * 0.33, -r * 0.35, r * 0.26, r * 0.13, -Math.PI / 4, 0, Math.PI * 2);
      c.fill();

      // Texte net — AUSSI GRAND QUE LA BILLE LE PERMET (sa page le fixait à
      // 56 % du rayon, soit 9 px sur un téléphone), et la fraction empilée.
      if (rot !== 0) c.rotate(-rot);
      if (ghostAlpha > 0.5) {
        const etages = aDesEtages(item.label);
        const largeur1 = largeurTexte(c, item.label, 1);
        let taille = Math.floor(Math.min(r * (etages ? 0.66 : 0.8), (r * 1.62) / Math.max(0.01, largeur1)));
        taille = Math.max(10, taille);
        ecrireTexte(c, item.label, 0, 1, taille, { contour: 'rgba(5, 8, 17, 0.92)', epaisseur: 3.5 });
      }

      c.restore();
    }

    renderObservatory(c, left, top, topBase, boardW, boardBottom, dangerY) {
      // 1. Fond dôme étoilé + anneaux d'astrolabe rotatifs
      const bg = c.createLinearGradient(0, topBase, 0, boardBottom);
      bg.addColorStop(0, '#0a1228');
      bg.addColorStop(0.5, '#111c3a');
      bg.addColorStop(1, '#080d1d');
      c.fillStyle = bg;
      c.fillRect(left, topBase, boardW, boardBottom - topBase);

      for (const s of this.stars) {
        const a = 0.25 + 0.45 * Math.sin(globalTime * 2 + s.phase);
        c.fillStyle = `rgba(224, 242, 254, ${a.toFixed(2)})`;
        c.beginPath();
        c.arc(left + s.rx * boardW, topBase + s.ry * (boardBottom - topBase), s.size, 0, Math.PI * 2);
        c.fill();
      }

      // Anneaux d'astrolabe subtils au centre
      c.save();
      c.translate(left + boardW / 2, topBase + (boardBottom - topBase) * 0.44);
      c.rotate(globalTime * 0.08);
      c.strokeStyle = 'rgba(245, 158, 11, 0.09)';
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(0, 0, boardW * 0.34, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([8, 12]);
      c.beginPath();
      c.arc(0, 0, boardW * 0.24, 0, Math.PI * 2);
      c.stroke();
      c.restore();

      // 2. Rails latéraux en laiton avec graduations
      const railW = 14;
      const drawRail = (rx, isLeft) => {
        const grad = c.createLinearGradient(rx, 0, rx + railW, 0);
        grad.addColorStop(0, '#78350f');
        grad.addColorStop(0.5, '#f59e0b');
        grad.addColorStop(1, '#451a03');
        c.fillStyle = grad;
        c.fillRect(rx, topBase - 6, railW, boardBottom - topBase + 6);

        c.fillStyle = '#fef3c7';
        for (let y = topBase + 16; y < boardBottom - 16; y += 24) {
          c.fillRect(isLeft ? rx + 8 : rx + 2, y, 4, 2);
        }
      };
      drawRail(left - railW, true);
      drawRail(left + boardW, false);

      // 3. Piston mécanique du plafond (qui descend tous les 6 tirs sans match)
      if (top > topBase) {
        c.fillStyle = 'rgba(245, 158, 11, 0.14)';
        c.fillRect(left, topBase, boardW, top - topBase);
        // Tiges de piston
        c.fillStyle = '#b45309';
        c.fillRect(left + boardW * 0.25 - 4, topBase, 8, top - topBase);
        c.fillRect(left + boardW * 0.75 - 4, topBase, 8, top - topBase);
      }

      const ceilGrad = c.createLinearGradient(0, top - 10, 0, top + 2);
      ceilGrad.addColorStop(0, '#fbbf24');
      ceilGrad.addColorStop(1, '#92400e');
      c.fillStyle = ceilGrad;
      c.fillRect(left - railW, top - 8, boardW + railW * 2, 10);

      // 4. Ligne de danger pulsée — elle ne descend plus avec le plafond.
      let maxY = 0;
      for (let r = 0; r < this.rows; r++) {
        const maxC = r % 2 === 1 ? this.cols - 1 : this.cols;
        for (let col = 0; col < maxC; col++) if (this.grid[r][col]) maxY = Math.max(maxY, this.getCellCenter(r, col).y);
      }
      const rowH = this.getMetrics().rowH;
      const alert = maxY >= dangerY - rowH * 2.2;
      const dAlpha = alert ? (0.55 + 0.35 * Math.sin(globalTime * 10)) : 0.42;
      c.save();
      c.strokeStyle = `rgba(244, 63, 94, ${dAlpha.toFixed(2)})`;
      c.lineWidth = alert ? 2.5 : 1.5;
      c.setLineDash([8, 6]);
      c.beginPath();
      c.moveTo(left, dangerY);
      c.lineTo(left + boardW, dangerY);
      c.stroke();
      c.restore();

      // 5. Calices collecteurs lumineux en bas pour récupérer les billes d'avalanche
      const chaliceCount = 4;
      const stepW = boardW / chaliceCount;
      for (let i = 0; i < chaliceCount; i++) {
        const cx = left + stepW * (i + 0.5);
        const cy = H - 8;
        c.save();
        c.strokeStyle = 'rgba(251, 191, 36, 0.45)';
        c.fillStyle = 'rgba(251, 191, 36, 0.08)';
        c.lineWidth = 1.8;
        c.beginPath();
        c.arc(cx, cy - 6, stepW * 0.34, 0, Math.PI, false);
        c.fill();
        c.stroke();
        c.restore();
      }
    }

    drawAstrolabeCannon(c, cannonX, cannonY, r, activeItem) {
      const recoil = this.cannonRecoil * 7;
      const gearAngle = this.aimAngle * 2.5;

      c.save();
      c.translate(cannonX, cannonY);

      const drawGear = (gx, gy, gr, teeth, ang) => {
        c.save();
        c.translate(gx, gy);
        c.rotate(ang);
        c.fillStyle = '#b45309';
        c.strokeStyle = '#fbbf24';
        c.lineWidth = 1.5;
        c.beginPath();
        for (let i = 0; i < teeth * 2; i++) {
          const rad = i % 2 === 0 ? gr : gr * 0.76;
          const a = (i * Math.PI) / teeth;
          if (i === 0) c.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();
      };

      drawGear(-r - 12, 4, 13, 8, gearAngle);
      drawGear(r + 12, 4, 13, 8, -gearAngle);

      c.save();
      c.rotate(this.aimAngle + Math.PI / 2);
      c.translate(0, recoil);

      const barrel = c.createLinearGradient(-12, 0, 12, 0);
      barrel.addColorStop(0, '#1e293b');
      barrel.addColorStop(0.5, '#475569');
      barrel.addColorStop(1, '#0f172a');
      c.fillStyle = barrel;
      c.strokeStyle = activeItem ? activeItem.color : '#fbbf24';
      c.lineWidth = 2.2;
      c.beginPath();
      c.roundRect(-11, -r - 16, 22, 26, 4);
      c.fill();
      c.stroke();

      c.fillStyle = '#f59e0b';
      c.fillRect(-13, -r - 17, 26, 5);
      c.restore();

      c.fillStyle = '#0f172a';
      c.strokeStyle = '#f59e0b';
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(0, 0, r + 4, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      c.restore();
    }

    render(c) {
      const { r, boardW, left, top, topBase, cannonX, cannonY, rackY, dangerY } = this.getMetrics();
      const boardBottom = H - 4;
      const activeItem = this.rack[this.selectedSlot];

      this.renderObservatory(c, left, top, topBase, boardW, boardBottom, dangerY);

      // HUD compact en haut du canvas (Grille + Jauge avant descente du plafond)
      c.save();
      c.font = '900 12.5px system-ui, sans-serif';
      c.textAlign = 'left';
      c.fillStyle = '#e0f2fe';
      c.fillText(`🔮 GRILLE ${this.level}`, 16, 22);

      c.textAlign = 'right';
      c.fillStyle = this.shotsUntilDrop <= 2 ? '#f43f5e' : '#fbbf24';
      c.fillText(`⚙️ Descente : ${'●'.repeat(this.shotsUntilDrop)}${'○'.repeat(6 - this.shotsUntilDrop)}`, W - 16, 22);
      c.restore();

      // Trajectoire laser rebondissante + bille fantôme à l'arrivée
      const { points, targetCell } = this.computeAimTrajectory();

      if (!this.projectile && !this.gameOver && activeItem) {
        c.save();
        c.strokeStyle = activeItem.color;
        c.globalAlpha = 0.72;
        c.lineWidth = 2.4;
        c.setLineDash([7, 7]);
        c.lineDashOffset = -globalTime * 45;
        c.beginPath();
        points.forEach((pt, idx) => {
          if (idx === 0) c.moveTo(pt.x, pt.y);
          else c.lineTo(pt.x, pt.y);
        });
        c.stroke();
        c.restore();

        if (targetCell) {
          // Bille fantôme translucide sur la cellule hexagonale d'impact
          this.drawJewelBubble(c, targetCell.x, targetCell.y, r * 0.92, activeItem, false, 0, 0.34);
        }
      }

      // Grille de billes-joyaux. (Sa page entourait d'un anneau doré, AVANT le
      // tir, les voisines compatibles avec la bille du canon : c'était donner
      // la réponse. Retiré avec les couleurs, remarque 130.)
      for (let row = 0; row < this.rows; row++) {
        const maxC = row % 2 === 1 ? this.cols - 1 : this.cols;
        for (let col = 0; col < maxC; col++) {
          const item = this.grid[row][col];
          if (item) {
            const pos = this.getCellCenter(row, col);
            this.drawJewelBubble(c, pos.x, pos.y, r, item, false);
          }
        }
      }

      // Billes d'avalanche en chute
      for (const fb of this.fallingBubbles) {
        this.drawJewelBubble(c, fb.x, fb.y, fb.r, fb.item, true, fb.rot);
      }

      // Projectile en vol
      if (this.projectile) {
        this.drawJewelBubble(c, this.projectile.x, this.projectile.y, r, this.projectile.item, true);
      }

      // Canon astrolabe & bille chargée
      this.drawAstrolabeCannon(c, cannonX, cannonY, r, activeItem);
      if (activeItem) {
        this.drawJewelBubble(c, cannonX, cannonY, r * 0.92, activeItem, true);
      }

      // Barillet visuel à 4 billes cliquables sous le canon
      const slotR = Math.max(13, Math.floor(r * 0.78));
      const spacing = slotR * 2.65;
      const startRackX = cannonX - (spacing * 1.5);
      this.rackHitboxes = [];

      c.save();
      c.fillStyle = 'rgba(12, 19, 36, 0.88)';
      c.strokeStyle = 'rgba(245, 158, 11, 0.48)';
      c.lineWidth = 1.5;
      c.beginPath();
      c.roundRect(startRackX - slotR - 10, rackY - slotR - 5, spacing * 3 + slotR * 2 + 20, slotR * 2 + 10, 99);
      c.fill();
      c.stroke();
      c.restore();

      for (let i = 0; i < 4; i++) {
        const item = this.rack[i];
        if (!item) continue;
        const sx = startRackX + i * spacing;
        const sy = rackY;
        const isSel = i === this.selectedSlot;
        this.rackHitboxes[i] = { x: sx, y: sy, r: slotR };

        if (isSel) {
          c.save();
          c.strokeStyle = '#fbbf24';
          c.shadowColor = '#fbbf24';
          c.shadowBlur = 10;
          c.lineWidth = 2.2;
          c.beginPath();
          c.arc(sx, sy, slotR + 4, 0, Math.PI * 2);
          c.stroke();
          c.restore();
        }

        this.drawJewelBubble(c, sx, sy, slotR, item, isSel);

        // LE NUMÉRO DE TOUCHE (1 à 4) : peint en 9,5 px dans sa page, il se
        // devinait (MESURÉ par la sonde) ; 11 px, et seulement quand il y a
        // un clavier à côté — au téléphone, il ne désigne aucune touche.
        if (W >= 560) {
          c.fillStyle = isSel ? '#fbbf24' : '#94a3b8';
          c.font = '900 11px monospace';
          c.textAlign = 'center';
          c.fillText(String(i + 1), sx - slotR - 4, sy - slotR + 4);
        }
      }
    }
  }


  /**
   * ============================================================================
   * 5. LE JEU, ET LA BOUCLE 60 FPS
   * ============================================================================
   */
  $('lab-titre').textContent = NOMS_LAB[JEU];

  function startGame() {
    sfx.init();
    closeModal();
    fx.clear();
    resizeCanvas();
    activeGame = JEU === 'divi' ? new DiviBullesGame() : new BubbleMathGame();
    updateTopStats(0);
  }

  function restartCurrentGame() {
    sfx.selectSlot();
    startGame();
  }

  let lastTime = performance.now();
  function gameLoop(now) {
    if (arrete) return;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (activeGame) {
      if (!isPaused) {
        globalTime += dt;
        fx.update(dt);
        activeGame.update(dt);
      }

      ctx.save();
      ctx.fillStyle = '#060913';
      ctx.fillRect(0, 0, W, H);

      if (!isPaused && fx.shakeTime > 0) {
        const sx = (Math.random() * 2 - 1) * fx.shakeMag;
        const sy = (Math.random() * 2 - 1) * fx.shakeMag;
        ctx.translate(sx, sy);
      }

      activeGame.render(ctx);
      fx.render(ctx);
      ctx.restore();
    }

    idBoucle = requestAnimationFrame(gameLoop);
  }

  // Sa page attendait « window.onload » : un module arrive après, et il
  // n'aurait jamais démarré.
  resizeCanvas();
  startGame();
  idBoucle = requestAnimationFrame(gameLoop);

  return {
    /** Tout s'arrête : boucle, écouteurs, son. */
    arreter() {
      arrete = true;
      if (idBoucle) cancelAnimationFrame(idBoucle);
      for (const [cible, type, f, o] of ecouteurs) cible.removeEventListener(type, f, o);
      ecouteurs.length = 0;
      observateur.disconnect();
      if (sfx.ctx && sfx.ctx.state !== 'closed') sfx.ctx.close().catch(() => {});
    },
    /** Pour les sondes : le jeu en cours, ses dimensions, et ce que dit l'écran. */
    jeu: () => activeGame,
    dimensions: () => ({ W, H }),
    enPause: () => isPaused,
    textes: () => fx.texts.map((t) => t.text)
  };
}

// BOMBER-MATH — le jeu de Rémy, porté.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 8 décembre (remarque 113), en joignant trois pages : « 3 jeux que
// j'aimerai intégrer ». Celle-ci est la troisième. Ce fichier est SA page : ses
// styles, son gabarit et son script, dans l'ordre. Ses règles vivent dans
// bomberMathRegles.js, où elles sont corrigées et éprouvées ; le pont vers le
// logiciel est dans bomberMath.js.
//
// CE QUI A CHANGÉ PAR RAPPORT À SA PAGE, ET POURQUOI — le reste n'a pas bougé :
//
//   · LE JEU VIT DANS UNE RACINE D'OMBRE : ses styles posaient `*`,
//     `html, body` et `:root` ; dans l'ombre ils ne sortent pas. `:root`
//     devient `:host`, l'appli prend la hauteur de la boîte, plus celle de la
//     fenêtre, et ses fenêtres se posent sur le jeu, plus sur la page.
//   · TOUT S'ARRÊTE EN QUITTANT : la boucle (sa page la relançait sans fin),
//     la musique, le son, les écouteurs du clavier. Voir `arreter()`. Le
//     clavier n'est à nous que quand le jeu est à l'écran et qu'on ne tape pas
//     ailleurs ; la taille suit la boîte (ResizeObserver), plus la fenêtre.
//   · LE HÉROS EST REDESSINÉ. Le sien — casque blanc, pompon rose, visière —
//     était celui d'un jeu existant (remarque 114). C'est une chouette.
//   · UN PIÈGE DÉTRUIT COÛTE DES POINTS (`PENALITE_PIEGE`), et l'arène se
//     gagne toujours SANS piège (`poserLesCaisses`) : sinon l'élève qui a bien
//     lu aurait payé quand même.
//   · LE TEXTE DES CAISSES SE LIT. Sa page écrivait tout sur une ligne en
//     baissant la police jusqu'à 7 px, puis débordait : un calcul se coupe
//     maintenant sur deux ou trois lignes (`disposerSurLaCaisse`) ; au
//     téléphone, les cases ne descendent plus sous `CASE_MIN` et l'arène
//     défile avec le héros ; et « Devant toi » répète, en grand, la caisse
//     que le héros regarde.
//   · LE VRAI SIGNE MOINS partout où un calcul se montre, et une fraction
//     s'empilerait (`montrer`, `dessinerEmpile`) — Rémy, remarque 115, « 3. ».
//   · LA CROIX ET LES BOUTONS écoutent le pointeur (doigt, souris, stylet) :
//     sa croix ne répondait qu'au toucher.
//   · LA FIN DE PARTIE NE SE SAUTE PLUS : Espace est la touche de la bombe,
//     et sa page relançait aussitôt une partie, écran de fin compris.
//   · LA SÉANCE PEUT IMPOSER LE NIVEAU : ses boutons quittent l'accueil.
//   · UN STAGE RÉUSSI REMONTE au logiciel (`options.surStage`) ; rien
//     d'autre — Rémy, remarque 115 : « 4. Pas de carnet ».
//   · LE STOCKAGE PEUT ÊTRE REFUSÉ : `lire` et `ecrire` se taisent.

import { afficherEnColonnes, morceauxEnColonnes } from '../core/maths/fractionColonne.js';
import {
    BANQUES_BM, NIVEAUX_BM, RESUMES_BM, PENALITE_PIEGE, COLS, ROWS, VIDE as TILE_EMPTY, MUR as TILE_WALL,
    CAISSE as TILE_CRATE, tirerUneRegle, poserLesCaisses, disposerSurLaCaisse, ecrireMoins,
    chevaucheLaCase, pasVersLeDoigt
} from './bomberMathRegles.js';

/**
 * LA PLUS PETITE CASE. Sa page laissait l'arène entière à l'écran quelle que
 * soit sa largeur : 29 px par case à 390 px, MESURÉ, et le texte des caisses
 * à 7 px. Sous CASE_MIN, l'arène garde des cases de CASE_MIN et DÉFILE avec
 * le héros.
 *
 * POURQUOI 54 : MESURÉ avec les largeurs réelles de la police des caisses
 * (tools/tmp/bomberTaille.mjs), le calcul le plus large de toutes les
 * listes, « 2 × (4 + 4) », tient en 7,9 px dans une case de 44 px, 9,6 px
 * dans 52, 10,1 px dans 54 — la première taille où AUCUN calcul ne descend
 * sous 10 px. À 390 px de large, on voit alors 7 colonnes sur 13.
 */
export const CASE_MIN = 54;

/**
 * EN DESSOUS DE CETTE LARGEUR DE JEU, ON EST AU TÉLÉPHONE — et là seulement
 * l'arène défile. Remarque 142, Rémy : « je ne veux pas scroller pour bomber
 * math, sur écran ou tablette ». MESURÉ avant (`tools/tmp/r142jeu.mjs`) : à
 * 1430 × 732, sa fenêtre, l'arène avait 494 px de haut pour onze rangées —
 * 45 px la case, moins que CASE_MIN —, le moteur passait donc en mode
 * « téléphone » : cases de 54 px et une arène coupée en bas, qui défilait.
 * Une tablette en mode portrait fait 780 px de jeu : elle reste au-dessus.
 */
export const LARGEUR_TELEPHONE = 700;

/**
 * LA DISPOSITION LARGE : le bandeau passe en colonne À GAUCHE de l'arène, qui
 * prend alors TOUTE la hauteur. C'est « la place dispo dans la fenêtre » :
 * l'écran d'un poste est large, et la moitié de sa largeur était vide pendant
 * que l'arène manquait de hauteur. Il faut au moins 900 px de jeu et un
 * format nettement couché (1,45 : un 4/3 de tablette y entre, pas un carré).
 */
export function dispositionLarge(largeur, hauteur) {
    return largeur >= 900 && largeur >= 1.45 * hauteur;
}

/**
 * La place du calcul dans une caisse de `ts` px : le panneau sombre, moins
 * 2 px de chaque côté. Le dessin ET l'épreuve s'en servent.
 */
export const CADRE_CAISSE = 0.07;
export const zoneDeTexte = (ts) => Math.floor(ts - 2 * CADRE_CAISSE * ts - 4);

/** Les styles de sa page, pour la racine d'ombre. */
export const STYLE_BOMBER = `
  :host {
    --bg-dark: #0b0f19;
    --bg-panel: #131b2e;
    --bg-panel-light: #1c2742;
    --accent-gold: #fbbf24;
    --accent-orange: #f97316;
    --accent-red: #ef4444;
    --accent-emerald: #10b981;
    --accent-cyan: #06b6d4;
    --accent-purple: #a855f7;
    --text-main: #f8fafc;
    --text-muted: #94a3b8;
    --border-subtle: rgba(255, 255, 255, 0.12);
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    -webkit-tap-highlight-color: transparent;
  }

  /* Sa page posait ceci sur html et body : c'est la boîte, ici. */
  :host {
    display: block;
    height: 100%;
    width: 100%;
    overflow: hidden;
    user-select: none;
    -webkit-user-select: none;
    background-color: var(--bg-dark);
    color: var(--text-main);
    font-family: 'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif;
  }

  #app {
    position: relative;
    display: flex;
    flex-direction: column;
    height: 100%;
    width: 100%;
    overflow: hidden;
    touch-action: none;
    background: radial-gradient(circle at 50% 30%, #17223b 0%, #090d16 100%);
  }

  /* ================= HUD SUPÉRIEUR ================= */
  #hud {
    flex: 0 0 auto;
    display: flex;
    flex-direction: column;
    background: linear-gradient(180deg, #162038 0%, #0f1626 100%);
    border-bottom: 2px solid #263559;
    padding: max(4px, env(safe-area-inset-top)) 10px 6px 10px;
    z-index: 10;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.5);
  }

  .hud-top-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    font-size: clamp(0.75rem, 2.2vw, 0.95rem);
    margin-bottom: 4px;
  }

  .hud-stats {
    display: flex;
    align-items: center;
    gap: clamp(6px, 2vw, 14px);
    flex-wrap: wrap;
  }

  .stat-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    background: rgba(15, 23, 42, 0.8);
    border: 1px solid var(--border-subtle);
    padding: 2px 8px;
    border-radius: 999px;
    font-weight: 700;
    letter-spacing: 0.3px;
    white-space: nowrap;
  }

  .stat-pill.gold { color: var(--accent-gold); border-color: rgba(251, 191, 36, 0.35); }
  .stat-pill.emerald { color: #34d399; border-color: rgba(16, 185, 129, 0.35); }
  .stat-pill.cyan { color: #22d3ee; border-color: rgba(6, 182, 212, 0.35); }
  .stat-pill.red { color: #f87171; border-color: rgba(239, 68, 68, 0.35); }
  .stat-pill.purple { color: #d8b4fe; border-color: rgba(192, 132, 252, 0.35); }
  .stat-pill.combo-active {
    background: linear-gradient(90deg, #065f46, #047857);
    color: #fff;
    border-color: #34d399;
    transform: scale(1.05);
    transition: transform 0.15s ease;
  }
  .stat-pill.perte {
    background: linear-gradient(90deg, #7f1d1d, #991b1b);
    color: #fff;
    border-color: #f87171;
  }

  .hud-actions {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .icon-btn {
    background: #1e293b;
    color: #e2e8f0;
    border: 1px solid #334155;
    border-radius: 8px;
    padding: 4px 8px;
    font-size: 0.8rem;
    font-weight: 700;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    transition: all 0.12s ease;
    font-family: inherit;
  }

  @media (hover: hover) {
    .icon-btn:hover { background: #2d3d59; border-color: #475569; }
  }
  .icon-btn:active { transform: scale(0.94); }
  .icon-btn.active { background: #0284c7; border-color: #38bdf8; color: #fff; }

  /* BANNIÈRE RÈGLE MATHÉMATIQUE */
  .rule-banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    background: linear-gradient(90deg, rgba(16, 185, 129, 0.16) 0%, rgba(6, 182, 212, 0.18) 50%, rgba(16, 185, 129, 0.16) 100%);
    border: 1.5px solid rgba(52, 211, 153, 0.45);
    border-radius: 10px;
    padding: 4px 10px;
    box-shadow: inset 0 0 12px rgba(16, 185, 129, 0.15);
  }

  .rule-label {
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.8px;
    color: #6ee7b7;
    font-weight: 800;
    display: block;
  }

  .rule-text {
    font-size: clamp(0.88rem, 2.7vw, 1.15rem);
    font-weight: 800;
    color: #ffffff;
    text-shadow: 0 1px 4px rgba(0, 0, 0, 0.7);
    line-height: 1.15;
  }

  .crates-counter {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    gap: 6px;
    background: rgba(15, 23, 42, 0.85);
    border: 1.5px solid #34d399;
    border-radius: 8px;
    padding: 3px 9px;
    font-weight: 800;
    font-size: clamp(0.85rem, 2.4vw, 1.05rem);
    color: #34d399;
    white-space: nowrap;
  }

  .crates-counter.portal-ready {
    background: linear-gradient(135deg, #059669, #0284c7);
    color: #fff;
    border-color: #fde047;
    animation: pulseGlow 1.1s infinite alternate;
  }

  @keyframes pulseGlow {
    from { box-shadow: 0 0 6px rgba(52, 211, 153, 0.5); }
    to { box-shadow: 0 0 16px rgba(253, 224, 71, 0.9); }
  }

  /* ================= ZONE ARÈNE CANVAS ================= */
  #arena-wrapper {
    flex: 1 1 auto;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    min-height: 0;
    padding: 6px;
    overflow: hidden;
  }

  #game-canvas {
    display: block;
    border-radius: 10px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.75), 0 0 0 2px #29385c;
    background: #141c2e;
  }

  /* ================= CONTRÔLES TACTILES BAS ================= */
  #touch-controls {
    flex: 0 0 auto;
    display: none;
    align-items: center;
    justify-content: space-between;
    padding: 6px 18px max(10px, env(safe-area-inset-bottom)) 18px;
    background: linear-gradient(0deg, #0a0f1c 0%, #11192c 100%);
    border-top: 1px solid #233152;
    height: clamp(118px, 21dvh, 155px);
    z-index: 15;
  }

  #touch-controls.visible {
    display: flex;
  }

  /* Croix directionnelle (D-Pad) */
  .dpad-container {
    position: relative;
    width: clamp(104px, 18dvh, 134px);
    height: clamp(104px, 18dvh, 134px);
    touch-action: none;
  }

  .dpad-btn {
    position: absolute;
    width: 36%;
    height: 36%;
    background: linear-gradient(145deg, #273659, #19233c);
    border: 2px solid #41568a;
    border-radius: 10px;
    color: #e2e8f0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.15rem;
    box-shadow: 0 4px 8px rgba(0,0,0,0.45), inset 0 1px 1px rgba(255,255,255,0.15);
    pointer-events: none;
    transition: transform 0.06s, background 0.06s;
  }

  .dpad-btn.active {
    background: linear-gradient(145deg, #0ea5e9, #0284c7);
    border-color: #7dd3fc;
    color: #fff;
    transform: scale(0.93);
  }

  .dpad-up { top: 0; left: 32%; }
  .dpad-down { bottom: 0; left: 32%; }
  .dpad-left { top: 32%; left: 0; }
  .dpad-right { top: 32%; right: 0; }
  .dpad-center {
    position: absolute;
    top: 34%; left: 34%; width: 32%; height: 32%;
    background: #151e33;
    border-radius: 50%;
    border: 1px solid #2c3d66;
    pointer-events: none;
  }

  /* Bouton Bombe tactile */
  .bomb-btn-touch {
    width: clamp(86px, 15dvh, 112px);
    height: clamp(86px, 15dvh, 112px);
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #f87171, #dc2626 65%, #991b1b 100%);
    border: 3px solid #fca5a5;
    box-shadow: 0 6px 18px rgba(220, 38, 38, 0.55), inset 0 3px 6px rgba(255, 255, 255, 0.35);
    color: #fff;
    font-weight: 900;
    font-size: clamp(0.85rem, 2.2dvh, 1.05rem);
    letter-spacing: 0.6px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    cursor: pointer;
    touch-action: none;
    transition: transform 0.08s ease;
    font-family: inherit;
  }

  .bomb-btn-touch:active, .bomb-btn-touch.pressed {
    transform: scale(0.91);
    box-shadow: 0 2px 8px rgba(220, 38, 38, 0.7);
  }

  .touch-right-group {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .detonate-btn-touch {
    width: clamp(56px, 10dvh, 72px);
    height: clamp(56px, 10dvh, 72px);
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #38bdf8, #0284c7 70%, #0369a1 100%);
    border: 2.5px solid #bae6fd;
    box-shadow: 0 4px 14px rgba(14, 165, 233, 0.5);
    color: #fff;
    font-weight: 900;
    font-size: 0.72rem;
    display: none;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    touch-action: none;
    font-family: inherit;
  }
  .detonate-btn-touch.visible { display: flex; }
  .detonate-btn-touch:active { transform: scale(0.9); }

  /* ================= MODALES & ÉCRAN D'ACCUEIL ================= */
  /* Sur le jeu, plus sur la page : « fixed » devient « absolute ». */
  .overlay {
    position: absolute;
    inset: 0;
    background: rgba(7, 11, 20, 0.86);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 12px;
    z-index: 50;
  }

  .overlay.hidden {
    display: none !important;
  }

  .modal-card {
    background: linear-gradient(165deg, #17223b 0%, #0f172a 100%);
    border: 2px solid #334155;
    border-radius: 20px;
    width: 100%;
    max-width: 490px;
    max-height: 100%;
    padding: clamp(14px, 3dvh, 24px);
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(14, 165, 233, 0.15);
    display: flex;
    flex-direction: column;
    gap: clamp(10px, 2.2dvh, 16px);
    text-align: center;
    /* Sa page coupait (« hidden ») ce qui ne tenait pas : ici, on défile. */
    overflow-y: auto;
  }

  /* Logo Rétro-Arcade */
  .arcade-logo {
    font-size: clamp(1.75rem, 6vw, 2.5rem);
    font-weight: 900;
    letter-spacing: 1.5px;
    line-height: 1.05;
    background: linear-gradient(180deg, #fde047 0%, #f59e0b 48%, #ef4444 100%);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
    filter: drop-shadow(0 3px 0 #7f1d1d) drop-shadow(0 6px 12px rgba(245, 158, 11, 0.35));
  }

  .arcade-subtitle {
    font-size: clamp(0.78rem, 2.3vw, 0.92rem);
    color: #94a3b8;
    font-weight: 600;
    margin-top: 2px;
  }

  /* Sélecteur de classe */
  .grade-section-title {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #38bdf8;
    font-weight: 800;
    margin-bottom: 6px;
  }

  .grade-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }

  .grade-btn {
    background: #1e293b;
    border: 2px solid #334155;
    border-radius: 12px;
    padding: clamp(8px, 1.8dvh, 12px) 4px;
    color: #cbd5e1;
    font-weight: 800;
    font-size: clamp(0.95rem, 2.8vw, 1.15rem);
    cursor: pointer;
    transition: all 0.15s ease;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    font-family: inherit;
  }

  .grade-btn span.grade-desc {
    font-size: 0.65rem;
    font-weight: 600;
    color: #94a3b8;
  }

  @media (hover: hover) {
    .grade-btn:hover {
      border-color: #64748b;
      background: #26354d;
    }
  }

  .grade-btn.selected {
    background: linear-gradient(180deg, #0284c7 0%, #0369a1 100%);
    border-color: #7dd3fc;
    color: #ffffff;
    box-shadow: 0 0 15px rgba(14, 165, 233, 0.45);
    transform: translateY(-2px);
  }

  .grade-btn.selected span.grade-desc {
    color: #e0f2fe;
  }

  /* Légende visuelle rapide */
  .legend-box {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    background: rgba(15, 23, 42, 0.75);
    border: 1px solid #26344d;
    border-radius: 12px;
    padding: 8px 10px;
    text-align: left;
    font-size: clamp(0.72rem, 2.1vw, 0.82rem);
    line-height: 1.3;
  }

  .legend-item {
    display: flex;
    align-items: flex-start;
    gap: 7px;
  }

  .legend-badge {
    flex: 0 0 auto;
    width: 24px;
    height: 24px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 900;
    font-size: 0.85rem;
    margin-top: 1px;
  }

  .legend-badge.valid {
    background: rgba(16, 185, 129, 0.2);
    border: 1.5px solid #10b981;
    color: #34d399;
  }

  .legend-badge.trap {
    background: rgba(239, 68, 68, 0.2);
    border: 1.5px solid #ef4444;
    color: #f87171;
  }

  /* Boutons d'action principaux */
  .start-actions {
    display: flex;
    gap: 10px;
    align-items: stretch;
  }

  .btn-primary {
    flex: 1;
    background: linear-gradient(180deg, #10b981 0%, #059669 100%);
    border: 2px solid #6ee7b7;
    border-radius: 14px;
    padding: clamp(10px, 2dvh, 14px) 16px;
    color: #ffffff;
    font-size: clamp(1.05rem, 3.2vw, 1.25rem);
    font-weight: 900;
    letter-spacing: 1px;
    cursor: pointer;
    box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
    transition: transform 0.1s ease, filter 0.15s ease;
    font-family: inherit;
  }

  @media (hover: hover) {
    .btn-primary:hover { filter: brightness(1.08); }
  }
  .btn-primary:active { transform: scale(0.97); }

  .btn-secondary {
    background: #1e293b;
    border: 2px solid #475569;
    border-radius: 14px;
    padding: 10px 14px;
    color: #f8fafc;
    font-weight: 800;
    font-size: 0.9rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    transition: background 0.15s;
    font-family: inherit;
  }

  @media (hover: hover) {
    .btn-secondary:hover { background: #2d3c54; }
  }

  .controls-hint {
    font-size: 0.72rem;
    color: #8b9ab0;
  }

  /* Modale Pause / Game Over / Victoire Stage */
  .modal-title {
    font-size: clamp(1.4rem, 4.5vw, 1.9rem);
    font-weight: 900;
  }

  .modal-title.victory { color: #34d399; }
  .modal-title.gameover { color: #f87171; }
  .modal-title.pause { color: #38bdf8; }

  .summary-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
    background: rgba(15, 23, 42, 0.75);
    padding: 10px;
    border-radius: 12px;
    border: 1px solid #293752;
  }

  .summary-stat {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .summary-stat span:first-child {
    font-size: 0.72rem;
    color: #94a3b8;
    text-transform: uppercase;
  }

  .summary-stat span:last-child {
    font-size: 1.15rem;
    font-weight: 800;
    color: #f8fafc;
  }

  /* Bonus bar compacte dans le HUD */
  .powerups-strip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.75rem;
    color: #cbd5e1;
  }
  .pu-badge {
    background: rgba(30, 41, 59, 0.9);
    border: 1px solid #3b4d6b;
    border-radius: 6px;
    padding: 1px 6px;
    font-weight: 700;
    white-space: nowrap;
  }
  .pu-badge.shield-on {
    border-color: #38bdf8;
    color: #38bdf8;
    background: rgba(14, 165, 233, 0.18);
  }

  /* ── CE QUE LE LOGICIEL AJOUTE (voir l'en-tête de bomberMathMoteur.js) ── */
  .fraction { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; line-height: 1.05; }
  .fraction-num { padding: 0 .2em; }
  .fraction-den { padding: 0 .2em; border-top: 2px solid currentColor; }
  [data-bm-verrou] { display: none !important; }
  #pu-shield[hidden], #pu-remote[hidden] { display: none !important; }

  /* « DEVANT TOI » : la caisse que le héros regarde, écrite en grand. Sa
     place est réservée (une ligne) : le bandeau ne change pas de hauteur
     quand elle apparaît, et l'arène ne saute pas. */
  .en-vue {
    margin-top: 3px;
    min-height: 1.5em;
    font-size: clamp(0.85rem, 2.6vw, 1.05rem);
    font-weight: 700;
    color: #bae6fd;
    line-height: 1.5;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .en-vue b { color: #ffffff; font-weight: 900; }
  .en-vue .rien { color: #7d8fa8; font-weight: 600; }

  /* AU TÉLÉPHONE, LE BANDEAU SE SERRE. Mesuré à 390 px sur sa page : 147 à
     163 px de bandeau, dont l'étiquette « Objectif mathématique — Détruis
     uniquement : » sur deux lignes. Elle garde sa seconde moitié. */
  @media (max-width: 560px) {
    .rule-label .long { display: none; }
    #hud { padding-left: 8px; padding-right: 8px; }
    .hud-stats { gap: 5px; }
    .stat-pill { padding: 1px 6px; }
    .powerups-strip { gap: 4px; }
    /* DEUX RANGÉES AU LIEU DE TROIS (mesuré : trois rangées de pastilles,
       et 7,5 lignes d'arène visibles sur 11). Le record se lit sur l'écran
       de fin ; le combo ne se montre qu'à partir de ×2, quand il compte ; le
       bouton tactile garde son icône. */
    #hud-best { display: none; }
    #hud-combo:not(.combo-active) { display: none; }
    #btn-toggle-touch .mot { display: none; }
  }

  /* LA DISPOSITION LARGE (remarque 142) — le bandeau passe À GAUCHE, l'arène
     prend toute la hauteur. Rémy : « regarde la place dispo dans la
     fenetre ». MESURÉ à 1430 × 732 : le bandeau du haut prenait 115 px sur
     622, l'arène 494 — 45 px la case ; à sa gauche et à sa droite, 688 px
     vides. En colonne, l'arène a 610 px : 55 px la case, toute l'arène. La
     classe est posée par le moteur d'après la taille du JEU (voir
     dispositionLarge). Les fenêtres par-dessus (début, pause, fin) sont en
     position absolue : la grille ne les range nulle part. */
  #app.bm-large {
    display: grid;
    grid-template-columns: clamp(220px, 22%, 290px) minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr) auto;
  }
  #app.bm-large #hud {
    grid-column: 1; grid-row: 1;
    min-height: 0; overflow-y: auto;
    justify-content: flex-start; gap: 12px;
    padding: 12px 10px;
    border-bottom: none; border-right: 2px solid #263559;
  }
  #app.bm-large .hud-top-row { flex-direction: column; align-items: stretch; gap: 10px; }
  #app.bm-large .hud-stats { gap: 6px; }
  #app.bm-large .hud-actions { justify-content: flex-start; }
  #app.bm-large .rule-banner { flex-direction: column; align-items: stretch; gap: 10px; padding: 10px; }
  #app.bm-large .crates-counter { align-self: flex-start; }
  #app.bm-large #arena-wrapper { grid-column: 2; grid-row: 1; }
  #app.bm-large #touch-controls { grid-column: 1 / -1; grid-row: 2; }
`;

/** Le gabarit de sa page (le corps de son <body>), avec « Devant toi » en plus. */
export const GABARIT_BOMBER = `
<div id="app">
  <!-- HUD SUPÉRIEUR -->
  <header id="hud">
    <div class="hud-top-row">
      <div class="hud-stats">
        <span class="stat-pill cyan" id="hud-stage">6ème • Stage 1</span>
        <span class="stat-pill red" id="hud-lives">❤️❤️❤️</span>
        <span class="stat-pill gold" id="hud-score">0 pts</span>
        <span class="stat-pill purple" id="hud-best" title="Meilleur score sauvegardé">🏆 0</span>
        <span class="stat-pill" id="hud-combo">Combo ×1</span>
        <span class="powerups-strip" id="hud-powerups">
          <span class="pu-badge" id="pu-bombs" title="Bombes max">💣 1</span>
          <span class="pu-badge" id="pu-range" title="Portée de flamme">🔥 2</span>
          <span class="pu-badge" id="pu-speed" title="Vitesse">⚡ 1</span>
          <span class="pu-badge" id="pu-shield" hidden title="Bouclier actif">🛡️ Actif</span>
          <span class="pu-badge" id="pu-remote" hidden style="border-color:#f59e0b; color:#fbbf24;" title="Détonateur à distance (touche E ou R)">📡 Télécom.</span>
        </span>
      </div>
      <div class="hud-actions">
        <button type="button" class="icon-btn" id="btn-toggle-touch" title="Afficher ou masquer les contrôles tactiles" aria-label="Contrôles tactiles">🎮<span class="mot"> Tactile</span></button>
        <button type="button" class="icon-btn" id="btn-sound-hud" title="Activer ou couper le son">🔊</button>
        <button type="button" class="icon-btn" id="btn-pause" title="Pause (P ou Échap)">⏸️</button>
      </div>
    </div>

    <div class="rule-banner">
      <div style="min-width:0; flex:1 1 auto;">
        <span class="rule-label"><span class="long">Objectif mathématique — </span>Détruis uniquement :</span>
        <div class="rule-text" id="hud-rule">Multiples de 4</div>
        <div class="en-vue" id="hud-en-vue"><span class="rien">Tourne-toi vers une caisse pour la lire ici.</span></div>
      </div>
      <div class="crates-counter" id="hud-crates-counter" title="Caisses valides détruites / Total">
        <span>🎯</span>
        <span id="hud-crates">0 / 8</span>
      </div>
    </div>
  </header>

  <!-- ARÈNE CANVAS -->
  <main id="arena-wrapper">
    <canvas id="game-canvas"></canvas>
  </main>

  <!-- CONTRÔLES TACTILES INTÉGRÉS EN BAS -->
  <footer id="touch-controls">
    <div class="dpad-container" id="dpad-zone">
      <div class="dpad-btn dpad-up" id="dpad-up">▲</div>
      <div class="dpad-btn dpad-down" id="dpad-down">▼</div>
      <div class="dpad-btn dpad-left" id="dpad-left">◀</div>
      <div class="dpad-btn dpad-right" id="dpad-right">▶</div>
      <div class="dpad-center"></div>
    </div>
    <div class="touch-right-group">
      <button class="detonate-btn-touch" id="btn-touch-detonate" type="button" title="Faire exploser les bombes à distance">
        <span style="font-size: 1.15rem; line-height: 1;">📡</span>
        <span>BOOM</span>
      </button>
      <button class="bomb-btn-touch" id="btn-touch-bomb" type="button">
        <span style="font-size: 1.5rem; line-height: 1;">💣</span>
        <span>BOMBE</span>
      </button>
    </div>
  </footer>

  <!-- ÉCRAN D'ACCUEIL COMPACT -->
  <div class="overlay" id="start-overlay">
    <div class="modal-card">
      <div>
        <div class="arcade-logo">💣 BOMBER-MATH</div>
        <div class="arcade-subtitle">L'arcade explosif des mathématiques au collège</div>
      </div>

      <div id="grade-zone">
        <div class="grade-section-title">1. Choisis ton niveau scolaire</div>
        <div class="grade-grid" id="grade-selector"></div>
        <div id="grade-preview-rules" style="margin-top:7px; font-size:0.74rem; color:#93c5fd; font-weight:600; min-height:1.1em;"></div>
      </div>

      <div class="legend-box">
        <div class="legend-item">
          <div class="legend-badge valid">✓</div>
          <div>
            <strong style="color:#34d399;">Caisse valide :</strong><br>
            Étincelles émeraude, bonus et ouverture du Portail !
          </div>
        </div>
        <div class="legend-item">
          <div class="legend-badge trap">!</div>
          <div>
            <strong style="color:#f87171;">Caisse piège :</strong><br>
            −${PENALITE_PIEGE} points, combo remis à 1 et un monstre de plus !
          </div>
        </div>
      </div>

      <div class="start-actions">
        <button type="button" class="btn-primary" id="btn-play">▶ JOUER</button>
        <button type="button" class="btn-secondary" id="btn-sound-start">🔊 Son ON</button>
      </div>

      <div class="controls-hint">
        Clavier : <strong>Flèches / ZQSD</strong> bouger • <strong>Espace</strong> bombe • <strong>E</strong> détonateur • <strong>P</strong> pause
      </div>
    </div>
  </div>

  <!-- MODALE PAUSE -->
  <div class="overlay hidden" id="pause-overlay">
    <div class="modal-card">
      <div class="modal-title pause">⏸️ JEU EN PAUSE</div>
      <p style="color:#cbd5e1; font-size:0.95rem;">
        Règle en cours : <strong id="pause-rule-text" style="color:#34d399;"></strong>
      </p>
      <div style="display:flex; flex-direction:column; gap:10px;">
        <button type="button" class="btn-primary" id="btn-resume">▶ REPRENDRE</button>
        <button type="button" class="btn-secondary" id="btn-restart-from-pause">🔄 RECOMMENCER LE STAGE</button>
        <button type="button" class="btn-secondary" id="btn-menu-from-pause">🏠 CHANGER DE CLASSE</button>
      </div>
    </div>
  </div>

  <!-- MODALE FIN DE PARTIE / VICTOIRE STAGE -->
  <div class="overlay hidden" id="end-overlay">
    <div class="modal-card">
      <div class="modal-title gameover" id="end-title">💥 PARTIE TERMINÉE</div>
      <p id="end-subtitle" style="color:#cbd5e1; font-size:0.92rem;">Tu as été touché dans l'arène !</p>
      <div class="summary-grid">
        <div class="summary-stat">
          <span>Score Final</span>
          <span id="end-score" style="color:#fbbf24;">0</span>
        </div>
        <div class="summary-stat">
          <span>Stage Atteint</span>
          <span id="end-stage" style="color:#38bdf8;">Stage 1</span>
        </div>
        <div class="summary-stat">
          <span>Caisses Valides</span>
          <span id="end-valid" style="color:#34d399;">0</span>
        </div>
        <div class="summary-stat">
          <span>Pièges détruits</span>
          <span id="end-traps" style="color:#f87171;">0</span>
        </div>
        <div class="summary-stat">
          <span>Meilleur Combo</span>
          <span id="end-combo" style="color:#c084fc;">×1</span>
        </div>
        <div class="summary-stat">
          <span>Record</span>
          <span id="end-best" style="color:#d8b4fe;">0</span>
        </div>
      </div>
      <div style="display:flex; gap:10px;">
        <button type="button" class="btn-primary" id="btn-replay">🔄 REJOUER</button>
        <button type="button" class="btn-secondary" id="btn-menu-from-end">🏠 ACCUEIL</button>
      </div>
    </div>
  </div>
</div>
`;

/** Un nombre de points, avec le vrai signe moins quand un piège l'a fait passer sous 0. */
const points = (n) => (n < 0 ? `−${-n}` : String(n));

/**
 * Monte le jeu dans `racine` (une racine d'ombre qui porte déjà STYLE_BOMBER
 * et GABARIT_BOMBER). Options : `niveau` ('6e'…'3e' ou rien : l'élève
 * choisit), `surStage({ stage, regle, niveau })`.
 */
export function monterBomberMath(racine, options = {}) {
  // ── CE QUE LE LOGICIEL AJOUTE AUTOUR DE SON SCRIPT ───────────────────────
  const $ = (id) => racine.getElementById(id);
  const lire = (cle) => { try { return localStorage.getItem(cle); } catch (e) { return null; } };
  const ecrire = (cle, v) => { try { localStorage.setItem(cle, v); } catch (e) { /* refusé : tant pis */ } };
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
  /** Un calcul à l'écran : vrai signe moins, fractions en colonnes, le reste échappé. */
  const montrer = (t) => afficherEnColonnes(ecrireMoins(t));
  const niveauImpose = options.niveau && BANQUES_BM[options.niveau] ? options.niveau : null;

  // Les boutons de niveau, depuis la liste des niveaux (sa page les écrivait à la main).
  $('grade-selector').innerHTML = Object.entries(NIVEAUX_BM).map(([k, nom], i) =>
    `<button type="button" class="grade-btn${i === 0 ? ' selected' : ''}" data-grade="${k}">`
    + `<span>${nom}</span><span class="grade-desc">${RESUMES_BM[k]}</span></button>`).join('');

  /* --------------------------------------------------------------------------
   * 1. SYNTHÉTISEUR AUDIO WEB AUDIO API (100% Procédural, zéro dépendance)
   * -------------------------------------------------------------------------- */
  let game = null;

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.bgmInterval = null;
      this.bgmStep = 0;
      this.isPlayingBgm = false;
    }

    init() {
      if (arrete) return;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    toggle() {
      this.enabled = !this.enabled;
      if (!this.enabled) {
        this.stopMusic();
      } else if (game && game.state === 'PLAYING') {
        this.startMusic();
      }
      return this.enabled;
    }

    playTone(freq, type, duration, gainVal = 0.15, slideFreq = null, delay = 0) {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideFreq), now + duration);
      }

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playBombPlace() {
      this.playTone(220, 'triangle', 0.12, 0.18, 95);
    }

    playExplosion() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const duration = 0.48;
      // Bruit blanc filtré passe-bas
      const bufferSize = Math.floor(this.ctx.sampleRate * duration);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(650, now);
      filter.frequency.exponentialRampToValueAtTime(75, now + duration);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.38, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(now);

      // Sub-bass punch
      this.playTone(110, 'sine', 0.35, 0.25, 32);
    }

    playValidCrate(combo) {
      // Carillon ascendant selon le combo
      const baseNotes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
      const pitchShift = Math.min(combo - 1, 6) * 45;
      this.playTone(baseNotes[0] + pitchShift, 'triangle', 0.14, 0.16, null, 0);
      this.playTone(baseNotes[1] + pitchShift, 'triangle', 0.14, 0.16, null, 0.06);
      this.playTone(baseNotes[2] + pitchShift, 'sine', 0.24, 0.20, null, 0.12);
    }

    playTrapAlarm() {
      // Sirène bitonale d'alarme
      this.playTone(580, 'sawtooth', 0.14, 0.16, 390, 0);
      this.playTone(580, 'sawtooth', 0.18, 0.16, 340, 0.16);
    }

    playPowerup() {
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((n, idx) => {
        this.playTone(n, 'square', 0.11, 0.11, null, idx * 0.055);
      });
    }

    playPortalOpen() {
      const notes = [392, 493.88, 587.33, 783.99, 987.77];
      notes.forEach((n, idx) => {
        this.playTone(n, 'triangle', 0.22, 0.18, null, idx * 0.08);
      });
    }

    playStageClear() {
      this.stopMusic();
      const melody = [
        { f: 523.25, d: 0.12, t: 0 },
        { f: 659.25, d: 0.12, t: 0.13 },
        { f: 783.99, d: 0.12, t: 0.26 },
        { f: 1046.5, d: 0.35, t: 0.39 },
        { f: 783.99, d: 0.12, t: 0.76 },
        { f: 1046.5, d: 0.45, t: 0.90 }
      ];
      melody.forEach(m => this.playTone(m.f, 'square', m.d, 0.13, null, m.t));
    }

    playHurt() {
      this.playTone(300, 'sawtooth', 0.28, 0.2, 85, 0);
    }

    playBossHit() {
      this.playTone(180, 'square', 0.22, 0.22, 65, 0);
    }

    playGameOver() {
      this.stopMusic();
      const notes = [392, 369.99, 349.23, 329.63, 261.63];
      notes.forEach((n, i) => {
        this.playTone(n, 'sawtooth', i === 4 ? 0.5 : 0.18, 0.14, null, i * 0.2);
      });
    }

    startMusic() {
      if (!this.enabled || this.isPlayingBgm || arrete) return;
      this.init();
      this.isPlayingBgm = true;
      this.bgmStep = 0;

      // Boucle chiptune légère et entraînante (135 BPM)
      const bassLine = [
        130.81, 0, 130.81, 164.81, 196.00, 0, 164.81, 0,
        174.61, 0, 174.61, 220.00, 196.00, 0, 146.83, 0
      ];
      const leadLine = [
        523.25, 0, 659.25, 587.33, 523.25, 392.00, 0, 440.00,
        523.25, 0, 587.33, 659.25, 587.33, 0, 493.88, 0
      ];

      this.bgmInterval = setInterval(() => {
        if (!this.enabled || !this.isPlayingBgm) return;
        const idx = this.bgmStep % bassLine.length;
        if (bassLine[idx] > 0) {
          this.playTone(bassLine[idx], 'triangle', 0.16, 0.045);
        }
        if (leadLine[idx] > 0) {
          this.playTone(leadLine[idx], 'sine', 0.14, 0.035);
        }
        this.bgmStep++;
      }, 215);
    }

    stopMusic() {
      this.isPlayingBgm = false;
      if (this.bgmInterval) {
        clearInterval(this.bgmInterval);
        this.bgmInterval = null;
      }
    }
  }

  const sound = new SoundEngine();

  /* --------------------------------------------------------------------------
   * 2. LA BANQUE PÉDAGOGIQUE — dans bomberMathRegles.js (corrigée, éprouvée).
   * 3. LES CONSTANTES DE GRILLE — elles aussi (COLS, ROWS, MUR, CAISSE).
   * -------------------------------------------------------------------------- */
  const GRADE_NAMES = NIVEAUX_BM;

  /* --------------------------------------------------------------------------
   * 4. CLASSE PRINCIPALE DU JEU BOMBER-MATH
   * -------------------------------------------------------------------------- */
  class BomberMathGame {
    constructor() {
      this.canvas = $('game-canvas');
      this.ctx = this.canvas.getContext('2d');
      this.arenaWrapper = $('arena-wrapper');
      this.app = $('app');

      this.state = 'MENU'; // MENU, PLAYING, PAUSED, GAME_OVER
      this.grade = niveauImpose || '6e';
      this.stage = 1;
      this.score = 0;
      this.bestScore = this.loadBestScore();
      this.lives = 3;
      this.combo = 1;
      this.maxCombo = 1;
      this.totalValidDestroyed = 0;
      this.totalTrapsDestroyed = 0;

      // Dimensions dynamiques — et, au téléphone, la fenêtre sur l'arène.
      this.tileSize = 48;
      this.viewW = this.tileSize * COLS;
      this.viewH = this.tileSize * ROWS;
      this.camX = 0;
      this.camY = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);

      // Grille & Données du niveau
      this.grid = [];
      this.cratesMap = new Map(); // clé "c,r" -> { text, isValid }
      this.currentRule = '';
      this.currentRuleObj = null;
      this.validTotal = 0;
      this.validRemaining = 0;
      /** La caisse que le héros regarde (« Devant toi »), ou null. */
      this.cleDevant = null;
      /** Les mises en caisse déjà calculées : un calcul ne se recoupe pas à chaque image. */
      this.misesEnCaisse = new Map();

      // Portail de sortie
      this.portal = { c: 11, r: 9, active: false, pulse: 0 };

      // Joueur
      this.player = {
        x: 1.5,
        y: 1.5,
        radius: 0.34,
        speed: 4.3, // cases/sec
        maxBombs: 1,
        activeBombs: 0,
        flameRange: 2,
        shield: false,
        remote: false,
        invulnTimer: 0,
        dir: 'down',
        walkAnim: 0,
        isMoving: false
      };

      // Entités dynamiques
      this.bombs = [];
      this.explosions = [];
      this.shockwaves = [];
      this.enemies = [];
      this.spawners = []; // Alertes d'apparition de monstres pièges
      this.powerups = [];
      this.particles = [];
      this.floatingTexts = [];
      this.boss = null;
      this.stageBannerTimer = 0;

      // Effets visuels globaux
      this.shakeTimer = 0;
      this.shakeIntensity = 0;
      this.alarmFlashTimer = 0;
      this.lastRuleIndex = -1;
      this.globalTime = 0;
      this.lastTime = 0;
      this.gameOverAt = 0;

      // Contrôles actifs
      this.keys = { up: false, down: false, left: false, right: false };
      this.touchInput = { up: false, down: false, left: false, right: false };

      this.bindEvents();
      this.resizeCanvas();
      this.updateGradePreview();
      this.loadStage(1); // Prépare une arène valide dès l'écran d'accueil
      this.loop = this.loop.bind(this);
      idBoucle = requestAnimationFrame(this.loop);
    }

    loadBestScore() {
      return parseInt(lire('bombermath_best_score') || '0', 10) || 0;
    }

    saveBestScore() {
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        ecrire('bombermath_best_score', String(this.bestScore));
      }
    }

    updateGradePreview() {
      const bank = BANQUES_BM[this.grade] || [];
      const sample = bank.slice(0, 3).map(item => item.regle).join(' • ');
      const el = $('grade-preview-rules');
      if (el) {
        el.innerHTML = sample ? `Exemples : ${montrer(sample)}` : '';
      }
    }

    /* ---------------- GESTION DU REDIMENSIONNEMENT ---------------- */
    resizeCanvas() {
      // LA TAILLE DE MISE EN PAGE, PAS LA BOÎTE À L'ÉCRAN : dans l'aperçu du
      // volet de Préparer, l'écran entier est réduit d'un bloc (transform), et
      // getBoundingClientRect rendait la taille RÉDUITE — le jeu se croyait au
      // téléphone et ne montrait que trois cases de l'arène (mesuré, v1453).
      const rect = { width: this.arenaWrapper.offsetWidth, height: this.arenaWrapper.offsetHeight };
      if (!rect.width || !rect.height) return;
      const availW = Math.max(200, rect.width - 12);
      const availH = Math.max(180, rect.height - 12);

      const rawTile = Math.floor(Math.min(availW / COLS, availH / ROWS));
      // SUR UN POSTE OU UNE TABLETTE, TOUTE L'ARÈNE TIENT, TOUJOURS. Rémy,
      // remarque 142 : « je ne veux pas scroller ». Les cases y descendent sous
      // CASE_MIN plutôt que l'arène ne défile ; la disposition large (bandeau à
      // gauche) est là pour que cela n'arrive presque jamais.
      const auTelephone = this.app && this.app.offsetWidth < LARGEUR_TELEPHONE;
      if (rawTile >= CASE_MIN || !auTelephone) {
        // Toute l'arène tient : comme sa page.
        this.tileSize = Math.max(16, rawTile);
      } else {
        // AU TÉLÉPHONE : des cases d'au moins CASE_MIN, et l'arène défile.
        // On prend la hauteur quand elle le permet (toute l'arène en hauteur,
        // elle ne défile qu'en largeur), sans montrer moins de 7 colonnes.
        this.tileSize = Math.max(CASE_MIN, Math.min(Math.floor(availH / ROWS), Math.floor(availW / 7)));
      }
      const cssW = Math.min(this.tileSize * COLS, Math.floor(availW));
      const cssH = Math.min(this.tileSize * ROWS, Math.floor(availH));
      this.viewW = cssW;
      this.viewH = cssH;

      this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      this.canvas.style.width = cssW + 'px';
      this.canvas.style.height = cssH + 'px';
      this.canvas.width = Math.floor(cssW * this.dpr);
      this.canvas.height = Math.floor(cssH * this.dpr);
      this.misesEnCaisse.clear();
    }

    /* ---------------- GESTION DES ÉVÉNEMENTS CLAVIER / TACTILE ---------------- */
    bindEvents() {
      // La boîte, plus la fenêtre : le jeu peut changer de taille sans elle
      // (plein écran du logiciel, barre latérale repliée).
      this.observateur = new ResizeObserver(() => this.resizeCanvas());
      this.observateur.observe(this.arenaWrapper);
      // LA DISPOSITION SE DÉCIDE SUR LA BOÎTE DU JEU, PAS SUR LA FENÊTRE : dans
      // l'aperçu « tablette » de Préparer, la fenêtre est large et le jeu ne
      // l'est pas. Changer de disposition change la place de l'arène, que
      // l'observateur du dessus voit, et la taille des cases suit.
      if (this.app) {
        this.observateurDisposition = new ResizeObserver(() => {
          this.app.classList.toggle('bm-large', dispositionLarge(this.app.offsetWidth, this.app.offsetHeight));
        });
        this.observateurDisposition.observe(this.app);
      }

      // Clavier
      ecouter(window, 'keydown', (e) => {
        if (!clavierPourNous(e)) return;
        const code = e.code;
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
          e.preventDefault();
        }

        if (code === 'ArrowUp' || code === 'KeyW') this.keys.up = true;
        if (code === 'ArrowDown' || code === 'KeyS') this.keys.down = true;
        if (code === 'ArrowLeft' || code === 'KeyA') this.keys.left = true;
        if (code === 'ArrowRight' || code === 'KeyD') this.keys.right = true;

        if (code === 'Space' || code === 'Enter') {
          if (this.state === 'MENU') {
            this.startNewGame();
          } else if (this.state === 'PLAYING') {
            this.placeBomb();
          } else if (this.state === 'GAME_OVER' && code === 'Enter' && performance.now() - this.gameOverAt > 1200) {
            // Entrée seulement, et pas tout de suite : Espace est la bombe, et
            // sa page sautait l'écran de fin sous les doigts de l'élève.
            this.startNewGame();
          }
        }

        if (code === 'KeyE' || code === 'KeyR' || code === 'ShiftLeft' || code === 'ShiftRight') {
          if (this.state === 'PLAYING' && this.player.remote) {
            this.detonateOldestBomb();
          }
        }

        if (code === 'KeyP' || code === 'Escape') {
          if (this.state === 'PLAYING') {
            this.pauseGame();
          } else if (this.state === 'PAUSED') {
            this.resumeGame();
          }
        }
      });

      ecouter(window, 'keyup', (e) => {
        const code = e.code;
        if (code === 'ArrowUp' || code === 'KeyW') this.keys.up = false;
        if (code === 'ArrowDown' || code === 'KeyS') this.keys.down = false;
        if (code === 'ArrowLeft' || code === 'KeyA') this.keys.left = false;
        if (code === 'ArrowRight' || code === 'KeyD') this.keys.right = false;
      });
      // Une touche relâchée hors du jeu (on a changé d'onglet) ne doit pas
      // laisser le héros marcher tout seul.
      ecouter(window, 'blur', () => {
        this.keys = { up: false, down: false, left: false, right: false };
        this.resetTouchDpad();
      });

      // Sélection niveau scolaire
      const gradeBtns = racine.querySelectorAll('.grade-btn');
      gradeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          gradeBtns.forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');
          this.grade = btn.dataset.grade;
          this.updateGradePreview();
          sound.playTone(440, 'sine', 0.08, 0.1);
        });
      });

      // Boutons UI
      $('btn-play').addEventListener('click', () => this.startNewGame());
      $('btn-replay').addEventListener('click', () => this.startNewGame());
      $('btn-pause').addEventListener('click', () => {
        if (this.state === 'PLAYING') this.pauseGame();
        else if (this.state === 'PAUSED') this.resumeGame();
      });
      $('btn-resume').addEventListener('click', () => this.resumeGame());
      $('btn-restart-from-pause').addEventListener('click', () => {
        $('pause-overlay').classList.add('hidden');
        this.loadStage(this.stage);
        this.state = 'PLAYING';
        sound.startMusic();
      });
      $('btn-menu-from-pause').addEventListener('click', () => this.returnToMenu());
      $('btn-menu-from-end').addEventListener('click', () => this.returnToMenu());

      // Boutons Son
      const updateSoundButtons = () => {
        const on = sound.enabled;
        $('btn-sound-hud').textContent = on ? '🔊' : '🔇';
        $('btn-sound-start').textContent = on ? '🔊 Son ON' : '🔇 Son OFF';
      };
      $('btn-sound-hud').addEventListener('click', () => {
        sound.toggle();
        updateSoundButtons();
      });
      $('btn-sound-start').addEventListener('click', () => {
        sound.toggle();
        updateSoundButtons();
      });

      // Contrôles tactiles (auto-détection mobile ou bouton manuel)
      const touchBar = $('touch-controls');
      const btnToggleTouch = $('btn-toggle-touch');
      const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
      if (isTouchDevice) {
        touchBar.classList.add('visible');
        btnToggleTouch.classList.add('active');
      }

      btnToggleTouch.addEventListener('click', () => {
        touchBar.classList.toggle('visible');
        btnToggleTouch.classList.toggle('active');
        this.resizeCanvas();
      });

      // CROIX DIRECTIONNELLE, AU POINTEUR. Sa page n'écoutait que le toucher
      // (« touchstart ») : un écran tactile piloté au stylet ou une souris n'y
      // faisaient rien. Le pointeur couvre les trois, et la capture garde le
      // doigt même s'il glisse hors de la croix — ce que sa page obtenait en
      // élargissant la zone de 35 px.
      const dpadZone = $('dpad-zone');
      let doigtCroix = null;
      const lireCroix = (e) => {
        const rect = dpadZone.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        const deadZone = rect.width * 0.14;

        this.touchInput.up = dy < -deadZone && Math.abs(dy) >= Math.abs(dx) * 0.65;
        this.touchInput.down = dy > deadZone && Math.abs(dy) >= Math.abs(dx) * 0.65;
        this.touchInput.left = dx < -deadZone && Math.abs(dx) >= Math.abs(dy) * 0.65;
        this.touchInput.right = dx > deadZone && Math.abs(dx) >= Math.abs(dy) * 0.65;
        this.updateDpadVisuals();
      };
      dpadZone.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        doigtCroix = e.pointerId;
        try { dpadZone.setPointerCapture(e.pointerId); } catch (err) { /* déjà relâché */ }
        lireCroix(e);
      });
      dpadZone.addEventListener('pointermove', (e) => { if (e.pointerId === doigtCroix) lireCroix(e); });
      const lacherCroix = (e) => {
        if (e.pointerId !== doigtCroix) return;
        doigtCroix = null;
        this.resetTouchDpad();
      };
      dpadZone.addEventListener('pointerup', lacherCroix);
      dpadZone.addEventListener('pointercancel', lacherCroix);
      dpadZone.addEventListener('lostpointercapture', lacherCroix);

      // Bouton Bombe tactile
      const btnTouchBomb = $('btn-touch-bomb');
      btnTouchBomb.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        btnTouchBomb.classList.add('pressed');
        if (this.state === 'PLAYING') this.placeBomb();
      });
      const relacherBombe = () => btnTouchBomb.classList.remove('pressed');
      btnTouchBomb.addEventListener('pointerup', relacherBombe);
      btnTouchBomb.addEventListener('pointercancel', relacherBombe);
      btnTouchBomb.addEventListener('pointerleave', relacherBombe);

      // LE HÉROS SUIT LE DOIGT. Rémy : « ce serait bien que ça suive aussi le
      // doigt ». Un doigt posé sur l'arène tire le héros vers lui, couloir par
      // couloir ; on le lâche, il s'arrête. Une TAPE sur le héros lui-même
      // pose une bombe : on joue alors d'une seule main. La croix et le
      // bouton BOMBE restent, pour qui les préfère.
      this.doigt = null;
      const canvas = this.canvas;
      canvas.style.touchAction = 'none';
      // LA CASE VISÉE EST PRISE SUR L'ARÈNE, AU MOMENT DU GESTE. Calculée à
      // chaque image depuis l'écran, elle glissait avec la caméra — qui suit
      // le héros au téléphone — et le héros courait au-delà du doigt (mesuré :
      // doigt sur la case 4, héros parti jusqu'à la case 7).
      const poser = (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left, y = e.clientY - rect.top;
        return { x, y, cx: (x + this.camX) / this.tileSize, cy: (y + this.camY) / this.tileSize };
      };
      canvas.addEventListener('pointerdown', (e) => {
        if (this.state !== 'PLAYING' || (e.pointerType === 'mouse' && e.button !== 0)) return;
        e.preventDefault();
        try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* déjà relâché */ }
        const p = poser(e);
        const ts = this.tileSize;
        const surLeHeros = Math.floor((p.x + this.camX) / ts) === Math.floor(this.player.x)
          && Math.floor((p.y + this.camY) / ts) === Math.floor(this.player.y);
        this.doigt = { ...p, id: e.pointerId, t: performance.now(), x0: p.x, y0: p.y, surLeHeros };
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!this.doigt || e.pointerId !== this.doigt.id) return;
        Object.assign(this.doigt, poser(e));
      });
      const lacherDoigt = (e) => {
        const d = this.doigt;
        if (!d || e.pointerId !== d.id) return;
        this.doigt = null;
        const tape = performance.now() - d.t < 280 && Math.hypot(d.x - d.x0, d.y - d.y0) < 12;
        if (tape && d.surLeHeros && this.state === 'PLAYING') this.placeBomb();
      };
      canvas.addEventListener('pointerup', lacherDoigt);
      canvas.addEventListener('pointercancel', lacherDoigt);

      const btnTouchDetonate = $('btn-touch-detonate');
      btnTouchDetonate.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (this.state === 'PLAYING' && this.player.remote) this.detonateOldestBomb();
      });
    }

    detonateOldestBomb() {
      const target = this.bombs.find(b => !b.detonated);
      if (target) {
        target.timer = 0.01;
      }
    }

    resetTouchDpad() {
      this.touchInput = { up: false, down: false, left: false, right: false };
      this.updateDpadVisuals();
    }

    updateDpadVisuals() {
      $('dpad-up').classList.toggle('active', this.touchInput.up);
      $('dpad-down').classList.toggle('active', this.touchInput.down);
      $('dpad-left').classList.toggle('active', this.touchInput.left);
      $('dpad-right').classList.toggle('active', this.touchInput.right);
    }

    /* ---------------- DÉMARRAGE & GESTION DES STAGES ---------------- */
    startNewGame() {
      sound.init();
      this.stage = 1;
      this.score = 0;
      this.lives = 3;
      this.combo = 1;
      this.maxCombo = 1;
      this.totalValidDestroyed = 0;
      this.totalTrapsDestroyed = 0;
      this.lastRuleIndex = -1;

      // Stats de départ du joueur
      this.player.maxBombs = 1;
      this.player.flameRange = 2;
      this.player.speed = 4.3;
      this.player.shield = false;
      this.player.remote = false;

      $('start-overlay').classList.add('hidden');
      $('end-overlay').classList.add('hidden');
      $('pause-overlay').classList.add('hidden');

      this.resizeCanvas();
      this.loadStage(1);
      this.state = 'PLAYING';
      sound.startMusic();
    }

    pauseGame() {
      this.state = 'PAUSED';
      sound.stopMusic();
      $('pause-rule-text').innerHTML = montrer(this.currentRule);
      $('pause-overlay').classList.remove('hidden');
    }

    resumeGame() {
      $('pause-overlay').classList.add('hidden');
      this.lastTime = performance.now();
      this.state = 'PLAYING';
      sound.startMusic();
    }

    returnToMenu() {
      this.state = 'MENU';
      sound.stopMusic();
      $('pause-overlay').classList.add('hidden');
      $('end-overlay').classList.add('hidden');
      $('start-overlay').classList.remove('hidden');
    }

    loadStage(stageNum) {
      this.stage = stageNum;
      const isBossStage = (stageNum % 3 === 0);

      // Réinitialisation des listes
      this.cratesMap.clear();
      this.bombs = [];
      this.explosions = [];
      this.shockwaves = [];
      this.enemies = [];
      this.spawners = [];
      this.powerups = [];
      this.particles = [];
      this.floatingTexts = [];
      this.boss = null;
      this.alarmFlashTimer = 0;
      this.stageBannerTimer = 2.2;
      this.player.x = 1.5;
      this.player.y = 1.5;
      this.player.activeBombs = 0;
      this.player.invulnTimer = 1.5;
      this.player.dir = 'down';
      this.cleDevant = null;

      // Sélection d'une règle mathématique adaptée à la classe (jamais la même deux fois de suite)
      const { indice, regle } = tirerUneRegle(this.grade, this.lastRuleIndex);
      this.lastRuleIndex = indice;
      this.currentRuleObj = regle;
      this.currentRule = regle.regle;

      // LES CAISSES : posées comme sa page, et tirées de nouveau tant que
      // l'arène ne se gagne pas SANS détruire un piège (bomberMathRegles.js).
      const arene = poserLesCaisses(regle, stageNum);
      this.grid = arene.grille;
      const crateCoords = [];
      for (const k of arene.caisses) {
        this.cratesMap.set(`${k.c},${k.r}`, { text: k.texte, isValid: k.valide });
        crateCoords.push({ c: k.c, r: k.r });
      }
      this.validTotal = arene.caisses.filter(k => k.valide).length;
      this.validRemaining = this.validTotal;

      // Placement du Portail de sortie (caché sous une caisse valide de préférence, ou libre loin du joueur)
      const validCrates = crateCoords.filter(p => this.cratesMap.get(`${p.c},${p.r}`).isValid);
      if (validCrates.length > 0) {
        const chosen = validCrates[Math.floor(Math.random() * validCrates.length)];
        this.portal = { c: chosen.c, r: chosen.r, active: false, pulse: 0 };
      } else {
        this.portal = { c: 11, r: 9, active: false, pulse: 0 };
      }

      // Apparition du Boss tous les 3 stages
      if (isBossStage) {
        const bossHp = 3 + Math.floor(stageNum / 3);
        this.boss = {
          x: 6.5,
          y: 5.5,
          hp: bossHp,
          maxHp: bossHp,
          speed: 1.65,
          dir: { x: 1, y: 0 },
          invulnTimer: 0,
          anim: 0,
          name: `MEGA-CALCULUS Mk.${Math.floor(stageNum / 3)}`
        };
      }

      // Placement des ennemis patrouilleurs sur les cases vides restantes
      const remainingEmpty = arene.restantes.filter(p => (p.c + p.r) >= 6);
      const enemyCount = isBossStage ? 2 : Math.min(2 + Math.floor(stageNum * 0.6), 6);
      const enemyTypes = ['wanderer', 'chaser', 'fast'];

      for (let i = 0; i < enemyCount && i < remainingEmpty.length; i++) {
        const pos = remainingEmpty[i];
        const type = stageNum === 1 ? 'wanderer' : enemyTypes[i % enemyTypes.length];
        this.spawnEnemyAt(pos.c + 0.5, pos.r + 0.5, type);
      }

      this.updateHUD();
      this.majDevantToi();
    }

    spawnEnemyAt(x, y, type = 'wanderer') {
      const dirs = [
        { x: 1, y: 0 },
        { x: -1, y: 0 },
        { x: 0, y: 1 },
        { x: 0, y: -1 }
      ];
      const baseSpeed = type === 'fast' ? 2.85 : (type === 'chaser' ? 2.25 : 2.0);
      this.enemies.push({
        x,
        y,
        type,
        speed: baseSpeed + Math.min(this.stage * 0.08, 0.7),
        dir: dirs[Math.floor(Math.random() * dirs.length)],
        anim: Math.random() * 6
      });
    }

    /* ---------------- MISE À JOUR DU HUD ---------------- */
    updateHUD() {
      const isBoss = (this.stage % 3 === 0);
      $('hud-stage').textContent =
        `${GRADE_NAMES[this.grade]} • Stage ${this.stage}${isBoss ? ' 👑 BOSS' : ''}`;

      let hearts = '';
      for (let i = 0; i < Math.max(0, this.lives); i++) hearts += '❤️';
      $('hud-lives').textContent = hearts || '💀';

      $('hud-score').textContent = `${points(this.score)} pts`;
      $('hud-score').classList.toggle('perte', this.score < 0);
      const bestEl = $('hud-best');
      if (bestEl) bestEl.textContent = `🏆 ${this.bestScore}`;

      const comboEl = $('hud-combo');
      comboEl.textContent = `Combo ×${this.combo}`;
      comboEl.classList.toggle('combo-active', this.combo > 1);

      $('pu-bombs').textContent = `💣 ${this.player.maxBombs}`;
      $('pu-range').textContent = `🔥 ${this.player.flameRange}`;
      const speedLvl = Math.round((this.player.speed - 4.3) / 0.55) + 1;
      $('pu-speed').textContent = `⚡ ${speedLvl}`;
      $('pu-shield').hidden = !this.player.shield;
      $('pu-shield').classList.toggle('shield-on', this.player.shield);
      $('pu-remote').hidden = !this.player.remote;
      const btnDetonate = $('btn-touch-detonate');
      if (btnDetonate) btnDetonate.classList.toggle('visible', this.player.remote);

      if (this.regleAffichee !== this.currentRule) {
        this.regleAffichee = this.currentRule;
        $('hud-rule').innerHTML = montrer(this.currentRule);
      }

      const counterBox = $('hud-crates-counter');
      const destroyed = this.validTotal - this.validRemaining;
      if (this.portal.active) {
        $('hud-crates').textContent = 'PORTAIL OUVERT !';
        counterBox.classList.add('portal-ready');
      } else {
        $('hud-crates').textContent = `${destroyed} / ${this.validTotal}`;
        counterBox.classList.remove('portal-ready');
      }
    }

    /**
     * « DEVANT TOI » : la première caisse dans la direction du regard, sans
     * pilier entre les deux — celle que le héros « voit ». Son calcul s'écrit
     * en grand dans le bandeau, et la caisse s'entoure sur l'arène.
     */
    caisseDevant() {
      const pas = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[this.player.dir] || [0, 1];
      let c = Math.floor(this.player.x), r = Math.floor(this.player.y);
      for (let i = 0; i < Math.max(COLS, ROWS); i++) {
        c += pas[0]; r += pas[1];
        if (!this.grid[r] || this.grid[r][c] === undefined || this.grid[r][c] === TILE_WALL) return null;
        if (this.grid[r][c] === TILE_CRATE) return `${c},${r}`;
      }
      return null;
    }

    majDevantToi() {
      const cle = this.state === 'MENU' ? null : this.caisseDevant();
      if (cle === this.cleDevant && this.devantAffiche) return;
      this.cleDevant = cle;
      this.devantAffiche = true;
      const caisse = cle ? this.cratesMap.get(cle) : null;
      $('hud-en-vue').innerHTML = caisse
        ? `Devant toi : <b>${montrer(caisse.text)}</b>`
        : '<span class="rien">Tourne-toi vers une caisse pour la lire ici.</span>';
    }

    /* ---------------- LOGIQUE DES BOMBES ET EXPLOSIONS ---------------- */
    placeBomb() {
      if (this.player.activeBombs >= this.player.maxBombs) return;

      const c = Math.floor(this.player.x);
      const r = Math.floor(this.player.y);

      // Empêcher deux bombes sur la même case
      if (this.bombs.some(b => b.c === c && b.r === r)) return;

      this.bombs.push({
        c,
        r,
        timer: 2.35,
        range: this.player.flameRange,
        ownerPassed: false, // Tant que le joueur est dessus, il peut en sortir librement
        pulse: 0
      });
      this.player.activeBombs++;
      sound.playBombPlace();
    }

    detonateBomb(bomb) {
      if (bomb.detonated) return;
      bomb.detonated = true;
      this.player.activeBombs = Math.max(0, this.player.activeBombs - 1);
      sound.playExplosion();
      this.triggerShake(0.28, 6);
      this.shockwaves.push({
        x: bomb.c + 0.5,
        y: bomb.r + 0.5,
        radius: 0.2,
        maxRadius: bomb.range + 0.8,
        life: 0.35,
        maxLife: 0.35
      });

      const flameCells = [{ c: bomb.c, r: bomb.r, isCenter: true }];
      const directions = [
        { dc: 1, dr: 0 },
        { dc: -1, dr: 0 },
        { dc: 0, dr: 1 },
        { dc: 0, dr: -1 }
      ];

      directions.forEach(d => {
        for (let step = 1; step <= bomb.range; step++) {
          const nc = bomb.c + d.dc * step;
          const nr = bomb.r + d.dr * step;
          if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) break;

          const tile = this.grid[nr][nc];
          if (tile === TILE_WALL) {
            break; // Bloqué par un pilier métallique
          }

          flameCells.push({ c: nc, r: nr, isCenter: false });

          // Réaction en chaîne immédiate si une autre bombe est touchée
          const chainBomb = this.bombs.find(b => !b.detonated && b.c === nc && b.r === nr);
          if (chainBomb) {
            chainBomb.timer = Math.min(chainBomb.timer, 0.04);
          }

          if (tile === TILE_CRATE) {
            this.destroyCrate(nc, nr);
            break; // L'explosion s'arrête sur la première caisse rencontrée
          }
        }
      });

      this.explosions.push({
        cells: flameCells,
        timer: 0.45,
        maxTimer: 0.45
      });
    }

    destroyCrate(c, r) {
      this.grid[r][c] = TILE_EMPTY;
      const key = `${c},${r}`;
      const crateData = this.cratesMap.get(key);
      this.cratesMap.delete(key);
      if (!crateData) return;

      const worldX = c + 0.5;
      const worldY = r + 0.5;

      if (crateData.isValid) {
        // CAISSE VALIDE !
        const gained = 100 * this.combo;
        this.score += gained;
        this.totalValidDestroyed++;
        this.validRemaining = Math.max(0, this.validRemaining - 1);

        sound.playValidCrate(this.combo);
        this.spawnParticles(worldX, worldY, '#10b981', 22);
        this.spawnParticles(worldX, worldY, '#fde047', 10);
        this.addFloatingText(worldX, worldY - 0.2, `+${gained} (×${this.combo})`, '#34d399');

        this.combo++;
        if (this.combo > this.maxCombo) this.maxCombo = this.combo;

        // Chance d'apparition d'un bonus (42% si pas sur le portail)
        if (!(this.portal.c === c && this.portal.r === r) && Math.random() < 0.42) {
          this.spawnRandomPowerup(worldX, worldY);
        }

        // Vérifier si toutes les caisses valides sont détruites
        this.checkPortalActivation();
      } else {
        // CAISSE PIÈGE ! Elle coûte des points (remarque 113, proposition 4) :
        // le score peut passer sous 0, et le dit avec le vrai signe moins.
        this.combo = 1;
        this.score -= PENALITE_PIEGE;
        this.totalTrapsDestroyed++;
        this.alarmFlashTimer = 0.65;
        sound.playTrapAlarm();
        this.triggerShake(0.35, 8);
        this.spawnParticles(worldX, worldY, '#ef4444', 20);
        this.addFloatingText(worldX, worldY - 0.2, `⚠️ PIÈGE ! −${PENALITE_PIEGE}`, '#f87171');

        // Programmer l'apparition d'un monstre supplémentaire avec 1,1s de préavis
        this.spawners.push({
          x: worldX,
          y: worldY,
          timer: 1.1,
          maxTimer: 1.1
        });
      }

      this.updateHUD();
      this.majDevantToi();
    }

    spawnRandomPowerup(x, y) {
      const types = ['bomb', 'flame', 'speed', 'shield', 'remote', 'heart'];
      const weights = [0.26, 0.26, 0.18, 0.12, 0.10, 0.08];
      const rnd = Math.random();
      let acc = 0;
      let chosen = 'bomb';
      for (let i = 0; i < types.length; i++) {
        acc += weights[i];
        if (rnd <= acc) {
          chosen = types[i];
          break;
        }
      }
      this.powerups.push({
        x,
        y,
        type: chosen,
        bob: 0,
        graceTimer: 0.5 // Protégé de l'explosion qui vient de révéler la caisse
      });
    }

    checkPortalActivation() {
      const bossDefeated = !this.boss || this.boss.hp <= 0;
      if (this.validRemaining === 0 && bossDefeated && !this.portal.active) {
        this.portal.active = true;
        sound.playPortalOpen();
        this.addFloatingText(this.portal.c + 0.5, this.portal.r + 0.2, '🌀 PORTAIL OUVERT !', '#38bdf8');
        this.spawnParticles(this.portal.c + 0.5, this.portal.r + 0.5, '#38bdf8', 26);
        this.updateHUD();
      }
    }

    /* ---------------- DÉPLACEMENTS FLUIDES & CORNER SLIDING ---------------- */
    isTileWalkableForPlayer(c, r) {
      if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return false;
      if (this.grid[r][c] !== TILE_EMPTY) return false;

      // Vérifier si une bombe bloque cette case
      const bomb = this.bombs.find(b => b.c === c && b.r === r);
      if (bomb && bomb.ownerPassed) {
        return false;
      }
      return true;
    }

    movePlayer(dt) {
      let vx = 0;
      let vy = 0;
      if (this.keys.left || this.touchInput.left) vx -= 1;
      if (this.keys.right || this.touchInput.right) vx += 1;
      if (this.keys.up || this.touchInput.up) vy -= 1;
      if (this.keys.down || this.touchInput.down) vy += 1;

      // LE DOIGT SUR L'ARÈNE, quand ni le clavier ni la croix ne parlent.
      if (vx === 0 && vy === 0 && this.doigt) {
        const pas = pasVersLeDoigt(this.player.x, this.player.y, this.doigt.cx, this.doigt.cy);
        let choix = pas.premier;
        // LE PREMIER AXE BOUCHÉ, ON ESSAIE L'AUTRE : sans quoi le héros
        // resterait collé au mur qui le sépare du doigt.
        if (choix && pas.second) {
          const d = this.player.speed * dt;
          if (this.collidesWithGrid(this.player.x + choix.vx * d, this.player.y + choix.vy * d, this.player.radius)) {
            choix = pas.second;
          }
        }
        if (choix) { vx = choix.vx; vy = choix.vy; }
      }

      if (vx === 0 && vy === 0) {
        this.player.isMoving = false;
        return;
      }
      this.player.isMoving = true;

      // Normalisation diagonale
      if (vx !== 0 && vy !== 0) {
        const inv = 1 / Math.SQRT2;
        vx *= inv;
        vy *= inv;
      }

      if (Math.abs(vx) > Math.abs(vy)) {
        this.player.dir = vx < 0 ? 'left' : 'right';
      } else {
        this.player.dir = vy < 0 ? 'up' : 'down';
      }

      this.player.walkAnim += dt * 11;
      const dist = this.player.speed * dt;
      const r = this.player.radius;

      // Déplacement axe X avec glissement automatique autour des coins (Corner Sliding)
      if (vx !== 0) {
        const nextX = this.player.x + vx * dist;
        if (!this.collidesWithGrid(nextX, this.player.y, r)) {
          this.player.x = nextX;
        } else if (vy === 0) {
          // Glissement vers le centre de la ligne si proche d'un couloir libre
          const cellY = Math.floor(this.player.y);
          const centerOffset = (cellY + 0.5) - this.player.y;
          const targetCol = vx > 0 ? Math.floor(nextX + r) : Math.floor(nextX - r);
          if (Math.abs(centerOffset) <= 0.44 && this.isTileWalkableForPlayer(targetCol, cellY)) {
            const slide = Math.sign(centerOffset) * Math.min(Math.abs(centerOffset), dist * 0.9);
            if (!this.collidesWithGrid(this.player.x, this.player.y + slide, r)) {
              this.player.y += slide;
            }
          }
        }
      }

      // Déplacement axe Y avec glissement automatique autour des coins
      if (vy !== 0) {
        const nextY = this.player.y + vy * dist;
        if (!this.collidesWithGrid(this.player.x, nextY, r)) {
          this.player.y = nextY;
        } else if (vx === 0) {
          const cellX = Math.floor(this.player.x);
          const centerOffset = (cellX + 0.5) - this.player.x;
          const targetRow = vy > 0 ? Math.floor(nextY + r) : Math.floor(nextY - r);
          if (Math.abs(centerOffset) <= 0.44 && this.isTileWalkableForPlayer(cellX, targetRow)) {
            const slide = Math.sign(centerOffset) * Math.min(Math.abs(centerOffset), dist * 0.9);
            if (!this.collidesWithGrid(this.player.x + slide, this.player.y, r)) {
              this.player.x += slide;
            }
          }
        }
      }
    }

    collidesWithGrid(px, py, radius) {
      const minC = Math.floor(px - radius);
      const maxC = Math.floor(px + radius);
      const minR = Math.floor(py - radius);
      const maxR = Math.floor(py + radius);

      for (let r = minR; r <= maxR; r++) {
        for (let c = minC; c <= maxC; c++) {
          if (!this.isTileWalkableForPlayer(c, r)) {
            // Collision AABB précise entre le cercle joueur et la tuile [c, c+1] x [r, r+1]
            const closestX = Math.max(c, Math.min(px, c + 1));
            const closestY = Math.max(r, Math.min(py, r + 1));
            const dx = px - closestX;
            const dy = py - closestY;
            if ((dx * dx + dy * dy) < (radius * radius)) {
              return true;
            }
          }
        }
      }
      return false;
    }

    /* ---------------- IA DES ENNEMIS PATROUILLEURS & BOSS ---------------- */
    isTileWalkableForEnemy(c, r) {
      if (c < 1 || c >= COLS - 1 || r < 1 || r >= ROWS - 1) return false;
      if (this.grid[r][c] !== TILE_EMPTY) return false;
      if (this.bombs.some(b => b.c === c && b.r === r)) return false;
      return true;
    }

    updateEnemies(dt) {
      const dirs = [
        { x: 1, y: 0 },
        { x: -1, y: 0 },
        { x: 0, y: 1 },
        { x: 0, y: -1 }
      ];

      this.enemies.forEach(en => {
        en.anim += dt * 7;
        const step = en.speed * dt;
        const currC = Math.floor(en.x);
        const currR = Math.floor(en.y);
        const centerX = currC + 0.5;
        const centerY = currR + 0.5;

        const prevDistToCenter = Math.hypot(en.x - centerX, en.y - centerY);
        let nextX = en.x + en.dir.x * step;
        let nextY = en.y + en.dir.y * step;
        const nextDistToCenter = Math.hypot(nextX - centerX, nextY - centerY);

        // Vérifier blocage devant
        const aheadC = Math.floor(nextX + en.dir.x * 0.42);
        const aheadR = Math.floor(nextY + en.dir.y * 0.42);
        const blocked = !this.isTileWalkableForEnemy(aheadC, aheadR);

        // Changement de direction aux intersections ou si bloqué
        const crossedCenter = (prevDistToCenter > 0.02 && nextDistToCenter <= step) || prevDistToCenter < 0.04;

        if (blocked || (crossedCenter && Math.random() < (en.type === 'chaser' ? 0.65 : 0.35))) {
          if (blocked) {
            en.x = centerX;
            en.y = centerY;
          }
          const validDirs = dirs.filter(d => this.isTileWalkableForEnemy(currC + d.x, currR + d.y));
          if (validDirs.length > 0) {
            // Éviter le demi-tour immédiat sauf si cul-de-sac
            const nonReverse = validDirs.filter(d => !(d.x === -en.dir.x && d.y === -en.dir.y));
            const candidates = nonReverse.length > 0 ? nonReverse : validDirs;

            if (en.type === 'chaser') {
              // Choisir la direction qui rapproche du joueur
              candidates.sort((a, b) => {
                const da = Math.hypot((currC + a.x + 0.5) - this.player.x, (currR + a.y + 0.5) - this.player.y);
                const db = Math.hypot((currC + b.x + 0.5) - this.player.x, (currR + b.y + 0.5) - this.player.y);
                return da - db;
              });
              en.dir = candidates[0];
            } else {
              en.dir = candidates[Math.floor(Math.random() * candidates.length)];
            }
          }
        } else {
          en.x = nextX;
          en.y = nextY;
        }

        // Collision avec le joueur
        if (Math.hypot(en.x - this.player.x, en.y - this.player.y) < 0.62) {
          this.damagePlayer();
        }
      });

      // Mise à jour du Boss (Stages 3, 6, 9...)
      if (this.boss && this.boss.hp > 0) {
        const b = this.boss;
        b.anim += dt * 4;
        if (b.invulnTimer > 0) b.invulnTimer -= dt;

        const step = b.speed * dt;
        const nextX = b.x + b.dir.x * step;
        const nextY = b.y + b.dir.y * step;
        const aheadC = Math.floor(nextX + b.dir.x * 0.65);
        const aheadR = Math.floor(nextY + b.dir.y * 0.65);

        if (!this.isTileWalkableForEnemy(aheadC, aheadR) || Math.random() < dt * 0.8) {
          const currC = Math.floor(b.x);
          const currR = Math.floor(b.y);
          const validDirs = dirs.filter(d => this.isTileWalkableForEnemy(currC + d.x, currR + d.y));
          if (validDirs.length > 0) {
            validDirs.sort((d1, d2) => {
              const dist1 = Math.hypot((currC + d1.x + 0.5) - this.player.x, (currR + d1.y + 0.5) - this.player.y);
              const dist2 = Math.hypot((currC + d2.x + 0.5) - this.player.x, (currR + d2.y + 0.5) - this.player.y);
              return dist1 - dist2;
            });
            b.dir = Math.random() < 0.7 ? validDirs[0] : validDirs[Math.floor(Math.random() * validDirs.length)];
          }
        } else {
          b.x = nextX;
          b.y = nextY;
        }

        if (Math.hypot(b.x - this.player.x, b.y - this.player.y) < 0.85) {
          this.damagePlayer();
        }
      }
    }

    damagePlayer() {
      if (this.player.invulnTimer > 0) return;

      if (this.player.shield) {
        this.player.shield = false;
        this.player.invulnTimer = 2.0;
        sound.playHurt();
        this.triggerShake(0.25, 6);
        this.spawnParticles(this.player.x, this.player.y, '#38bdf8', 22);
        this.addFloatingText(this.player.x, this.player.y - 0.3, '🛡️ BOUCLIER BRISÉ !', '#38bdf8');
        this.updateHUD();
        return;
      }

      this.lives--;
      this.combo = 1;
      this.player.invulnTimer = 2.4;
      sound.playHurt();
      this.triggerShake(0.4, 9);
      this.spawnParticles(this.player.x, this.player.y, '#ef4444', 25);
      this.addFloatingText(this.player.x, this.player.y - 0.3, '−1 ❤️', '#f87171');
      this.updateHUD();

      if (this.lives <= 0) {
        this.triggerGameOver();
      }
    }

    triggerGameOver() {
      this.saveBestScore();
      this.state = 'GAME_OVER';
      this.gameOverAt = performance.now();
      sound.playGameOver();
      $('end-title').textContent = '💥 PARTIE TERMINÉE';
      $('end-title').className = 'modal-title gameover';
      $('end-subtitle').textContent = `Niveau ${GRADE_NAMES[this.grade]}`;
      $('end-score').textContent = `${points(this.score)} pts`;
      $('end-stage').textContent = `Stage ${this.stage}`;
      $('end-valid').textContent = this.totalValidDestroyed;
      $('end-traps').textContent = this.totalTrapsDestroyed;
      $('end-combo').textContent = `×${this.maxCombo}`;
      $('end-best').textContent = `${this.bestScore} pts`;
      $('end-overlay').classList.remove('hidden');
    }

    /* ---------------- BOUCLE DE MISE À JOUR PRINCIPALE ---------------- */
    update(dt) {
      this.globalTime += dt;
      if (this.state !== 'PLAYING') return;

      // Timers globaux
      if (this.shakeTimer > 0) this.shakeTimer -= dt;
      if (this.alarmFlashTimer > 0) this.alarmFlashTimer -= dt;
      if (this.stageBannerTimer > 0) this.stageBannerTimer -= dt;
      if (this.player.invulnTimer > 0) this.player.invulnTimer -= dt;

      // Déplacement joueur
      this.movePlayer(dt);
      this.majDevantToi();

      // Mise à jour des bombes
      for (let i = this.bombs.length - 1; i >= 0; i--) {
        const b = this.bombs[i];
        b.timer -= dt;
        b.pulse += dt * 10;

        // Vérifier si le joueur a quitté la case de la bombe
        // LA BOMBE DEVIENT SOLIDE QUAND LE HÉROS NE LA TOUCHE PLUS — et pas
        // avant : voir `chevaucheLaCase`. Avec l'ancien seuil (0,72 case du
        // centre), elle se refermait sur lui et il restait figé.
        if (!b.ownerPassed
            && !chevaucheLaCase(this.player.x, this.player.y, this.player.radius, b.c, b.r)) {
          b.ownerPassed = true;
        }

        if (b.timer <= 0) {
          this.detonateBomb(b);
          this.bombs.splice(i, 1);
        }
      }

      // Mise à jour des explosions et dégâts
      for (let i = this.explosions.length - 1; i >= 0; i--) {
        const exp = this.explosions[i];
        exp.timer -= dt;

        // Vérifier collisions flammes -> Joueur, Ennemis, Boss
        exp.cells.forEach(cell => {
          const cx = cell.c + 0.5;
          const cy = cell.r + 0.5;

          // Joueur
          if (Math.abs(this.player.x - cx) < 0.52 && Math.abs(this.player.y - cy) < 0.52) {
            this.damagePlayer();
          }

          // Ennemis
          for (let eIdx = this.enemies.length - 1; eIdx >= 0; eIdx--) {
            const en = this.enemies[eIdx];
            if (Math.abs(en.x - cx) < 0.55 && Math.abs(en.y - cy) < 0.55) {
              this.score += 150;
              this.spawnParticles(en.x, en.y, '#f97316', 18);
              this.addFloatingText(en.x, en.y - 0.2, '+150', '#fbbf24');
              this.enemies.splice(eIdx, 1);
              this.updateHUD();
            }
          }

          // Boss
          if (this.boss && this.boss.hp > 0 && this.boss.invulnTimer <= 0) {
            if (Math.abs(this.boss.x - cx) < 0.85 && Math.abs(this.boss.y - cy) < 0.85) {
              this.boss.hp--;
              this.boss.invulnTimer = 1.2;
              this.score += 300;
              sound.playBossHit();
              this.triggerShake(0.35, 8);
              this.spawnParticles(this.boss.x, this.boss.y, '#a855f7', 28);
              if (this.boss.hp <= 0) {
                this.score += 1000;
                this.addFloatingText(this.boss.x, this.boss.y, '👑 BOSS VAINCU +1000 !', '#fde047');
                this.checkPortalActivation();
              } else {
                this.addFloatingText(this.boss.x, this.boss.y - 0.3, `BOSS −1 PV (${this.boss.hp}/${this.boss.maxHp})`, '#e879f9');
              }
              this.updateHUD();
            }
          }
        });

        if (exp.timer <= 0) {
          this.explosions.splice(i, 1);
        }
      }

      // Ondes de choc visuelles
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.life -= dt;
        const progress = 1 - (sw.life / sw.maxLife);
        sw.radius = 0.2 + progress * sw.maxRadius;
        if (sw.life <= 0) this.shockwaves.splice(i, 1);
      }

      // Mise à jour des spawners de monstres pièges
      for (let i = this.spawners.length - 1; i >= 0; i--) {
        const sp = this.spawners[i];
        sp.timer -= dt;
        if (sp.timer <= 0) {
          this.spawnEnemyAt(sp.x, sp.y, 'chaser');
          this.spawnParticles(sp.x, sp.y, '#ef4444', 15);
          this.spawners.splice(i, 1);
        }
      }

      // Mise à jour des ennemis
      this.updateEnemies(dt);
      if (this.state !== 'PLAYING') return;

      // Mise à jour des bonus ramassables
      for (let i = this.powerups.length - 1; i >= 0; i--) {
        const pu = this.powerups[i];
        pu.bob += dt * 5;
        if (pu.graceTimer > 0) pu.graceTimer -= dt;

        if (Math.hypot(this.player.x - pu.x, this.player.y - pu.y) < 0.62) {
          this.applyPowerup(pu);
          this.powerups.splice(i, 1);
        }
      }

      // Vérifier l'entrée dans le Portail de Sortie actif
      if (this.portal.active) {
        this.portal.pulse += dt * 5;
        const distPortal = Math.hypot(this.player.x - (this.portal.c + 0.5), this.player.y - (this.portal.r + 0.5));
        if (distPortal < 0.55) {
          this.score += 500;
          this.saveBestScore();
          sound.playStageClear();
          this.addFloatingText(this.player.x, this.player.y - 0.3, `STAGE ${this.stage} RÉUSSI +500 !`, '#fde047');
          // UN STAGE RÉUSSI REMONTE AU LOGICIEL — c'est le travail fini.
          if (typeof options.surStage === 'function') {
            try {
              options.surStage({ stage: this.stage, regle: this.currentRuleObj, niveau: this.grade });
            } catch (e) { /* le jeu continue */ }
          }
          this.loadStage(this.stage + 1);
          sound.startMusic();
        }
      }

      // Mise à jour continue du meilleur score affiché
      this.saveBestScore();

      // Particules & Textes flottants
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.y -= dt * 0.9;
        ft.life -= dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }
    }

    applyPowerup(pu) {
      sound.playPowerup();
      this.score += 75;
      this.spawnParticles(pu.x, pu.y, '#38bdf8', 16);

      if (pu.type === 'bomb') {
        this.player.maxBombs = Math.min(5, this.player.maxBombs + 1);
        this.addFloatingText(pu.x, pu.y - 0.2, '+1 BOMBE 💣', '#fbbf24');
      } else if (pu.type === 'flame') {
        this.player.flameRange = Math.min(6, this.player.flameRange + 1);
        this.addFloatingText(pu.x, pu.y - 0.2, '+1 PORTÉE 🔥', '#f97316');
      } else if (pu.type === 'speed') {
        this.player.speed = Math.min(6.5, this.player.speed + 0.55);
        this.addFloatingText(pu.x, pu.y - 0.2, '+1 VITESSE ⚡', '#fde047');
      } else if (pu.type === 'shield') {
        this.player.shield = true;
        this.addFloatingText(pu.x, pu.y - 0.2, 'BOUCLIER 🛡️', '#38bdf8');
      } else if (pu.type === 'remote') {
        this.player.remote = true;
        this.addFloatingText(pu.x, pu.y - 0.2, 'TÉLÉCOMMANDE 📡', '#fbbf24');
      } else if (pu.type === 'heart') {
        this.lives = Math.min(5, this.lives + 1);
        this.addFloatingText(pu.x, pu.y - 0.2, '+1 VIE ❤️', '#f87171');
      }
      this.updateHUD();
    }

    triggerShake(duration, intensity) {
      this.shakeTimer = duration;
      this.shakeIntensity = intensity;
    }

    spawnParticles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 3.5;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color,
          size: 2.5 + Math.random() * 3.5,
          life: 0.35 + Math.random() * 0.35,
          maxLife: 0.7
        });
      }
    }

    addFloatingText(x, y, text, color) {
      this.floatingTexts.push({
        x,
        y,
        text,
        color,
        life: 1.0
      });
    }

    /* ---------------- RENDU GRAPHIQUE CANVAS 2D ---------------- */
    render() {
      const ctx = this.ctx;
      const ts = this.tileSize;
      if (!this.grid || this.grid.length === 0) return;

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      ctx.scale(this.dpr, this.dpr);

      // LA FENÊTRE SUR L'ARÈNE : au téléphone, elle suit le héros (et reste
      // dans l'arène). Quand toute l'arène tient, elle ne bouge pas.
      const arenaW = COLS * ts;
      const arenaH = ROWS * ts;
      this.camX = Math.max(0, Math.min(arenaW - this.viewW, this.player.x * ts - this.viewW / 2));
      this.camY = Math.max(0, Math.min(arenaH - this.viewH, this.player.y * ts - this.viewH / 2));
      ctx.translate(-this.camX, -this.camY);

      // Tremblement de caméra lors des explosions
      if (this.shakeTimer > 0) {
        const dx = (Math.random() - 0.5) * this.shakeIntensity * 2;
        const dy = (Math.random() - 0.5) * this.shakeIntensity * 2;
        ctx.translate(dx, dy);
      }

      // 1. Sol de l'arène haute définition (dalles métalliques sci-fi + grille néon subtile)
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const x = c * ts;
          const y = r * ts;
          const isEven = (r + c) % 2 === 0;
          ctx.fillStyle = isEven ? '#162036' : '#11192b';
          ctx.fillRect(x, y, ts, ts);

          // Biseau subtil et point central technologique
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.05)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, ts - 1, ts - 1);

          if (r > 0 && r < ROWS - 1 && c > 0 && c < COLS - 1) {
            ctx.fillStyle = isEven ? 'rgba(148, 163, 184, 0.08)' : 'rgba(56, 189, 248, 0.06)';
            ctx.fillRect(x + ts * 0.47, y + ts * 0.47, ts * 0.06, ts * 0.06);
          }
        }
      }

      // Ombre portée projetée sous les murs et caisses pour donner du relief 2.5D
      ctx.fillStyle = 'rgba(4, 7, 15, 0.42)';
      for (let r = 0; r < ROWS - 1; r++) {
        for (let c = 0; c < COLS; c++) {
          if (this.grid[r][c] !== TILE_EMPTY && this.grid[r + 1][c] === TILE_EMPTY) {
            ctx.fillRect(c * ts + 2, (r + 1) * ts, ts - 4, ts * 0.18);
          }
        }
      }

      // 2. Portail de Sortie (s'il est révélé ou actif)
      if (this.grid[this.portal.r] && this.grid[this.portal.r][this.portal.c] === TILE_EMPTY) {
        this.drawPortal(ctx, this.portal.c * ts, this.portal.r * ts, ts);
      }

      // 3. Murs métalliques indestructibles et Caisses mathématiques
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const tile = this.grid[r][c];
          const px = c * ts;
          const py = r * ts;

          if (tile === TILE_WALL) {
            this.drawMetalPillar(ctx, px, py, ts);
          } else if (tile === TILE_CRATE) {
            const crate = this.cratesMap.get(`${c},${r}`);
            this.drawMathCrate(ctx, px, py, ts, crate ? crate.text : '?', this.cleDevant === `${c},${r}`);
          }
        }
      }

      // 4. Bonus ramassables
      this.powerups.forEach(pu => {
        this.drawPowerup(ctx, pu, ts);
      });

      // 5. Indicateurs d'apparition de monstres pièges
      this.spawners.forEach(sp => {
        const sx = sp.x * ts;
        const sy = sp.y * ts;
        const ratio = 1 - (sp.timer / sp.maxTimer);
        ctx.save();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(sx, sy, ts * (0.2 + ratio * 0.28), 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
        ctx.beginPath();
        ctx.arc(sx, sy, ts * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 6. Bombes posées (avec aperçu de portée juste avant explosion)
      this.bombs.forEach(b => {
        this.drawBombRangePreview(ctx, b, ts);
        this.drawBomb(ctx, b, ts);
      });

      // 7. Explosions en croix (+) & Ondes de choc
      this.explosions.forEach(exp => {
        this.drawExplosion(ctx, exp, ts);
      });
      this.shockwaves.forEach(sw => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, (sw.life / sw.maxLife) * 0.55);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(sw.x * ts, sw.y * ts, sw.radius * ts, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // 8. Ennemis patrouilleurs
      this.enemies.forEach(en => {
        this.drawEnemy(ctx, en, ts);
      });

      // 9. Boss (Stages 3, 6, 9...)
      if (this.boss && this.boss.hp > 0) {
        this.drawBoss(ctx, this.boss, ts);
      }

      // 10. Joueur + guide vers le portail quand il est actif
      this.drawPlayer(ctx, ts);
      if (this.portal.active) {
        this.drawPortalGuideArrow(ctx, ts);
      }

      // 11. Particules
      this.particles.forEach(p => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x * ts, p.y * ts, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 12. Textes flottants (+points, Piège, Bonus)
      this.floatingTexts.forEach(ft => {
        ctx.save();
        ctx.globalAlpha = Math.min(1, ft.life * 1.4);
        ctx.font = `900 ${Math.max(13, Math.floor(ts * 0.32))}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#090d16';
        ctx.fillText(ft.text, ft.x * ts + 1.5, ft.y * ts + 1.5);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x * ts, ft.y * ts);
        ctx.restore();
      });

      // Ce qui suit se pose sur la FENÊTRE, pas sur l'arène.
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      const vueW = this.viewW;
      const vueH = this.viewH;

      // 13. Flash rouge d'alarme en cas de caisse piège
      if (this.alarmFlashTimer > 0) {
        ctx.fillStyle = `rgba(239, 68, 68, ${this.alarmFlashTimer * 0.32})`;
        ctx.fillRect(0, 0, vueW, vueH);
      }

      // 14. Bannière d'annonce de début de Stage
      if (this.stageBannerTimer > 0 && this.state === 'PLAYING') {
        const alpha = Math.min(1, this.stageBannerTimer * 1.6);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = 'rgba(9, 13, 22, 0.82)';
        const bannerH = Math.max(58, ts * 1.35);
        ctx.fillRect(0, vueH / 2 - bannerH / 2, vueW, bannerH);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, vueH / 2 - bannerH / 2);
        ctx.lineTo(vueW, vueH / 2 - bannerH / 2);
        ctx.moveTo(0, vueH / 2 + bannerH / 2);
        ctx.lineTo(vueW, vueH / 2 + bannerH / 2);
        ctx.stroke();

        const isBoss = (this.stage % 3 === 0);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `900 ${Math.max(16, Math.floor(ts * 0.48))}px system-ui, sans-serif`;
        ctx.fillStyle = isBoss ? '#f43f5e' : '#fde047';
        ctx.fillText(isBoss ? `⚠️ STAGE ${this.stage} — BOSS MATH !` : `STAGE ${this.stage} — PRÊT !`, vueW / 2, vueH / 2 - bannerH * 0.16, vueW - 12);

        ctx.font = `700 ${Math.max(13, Math.floor(ts * 0.28))}px system-ui, sans-serif`;
        ctx.fillStyle = '#6ee7b7';
        ctx.fillText(ecrireMoins(this.currentRule), vueW / 2, vueH / 2 + bannerH * 0.22, vueW - 12);
        ctx.restore();
      }

      ctx.restore();
    }

    drawPortal(ctx, x, y, ts) {
      const cx = x + ts / 2;
      const cy = y + ts / 2;
      const maxR = ts * 0.42;
      const t = this.globalTime * 3.5;

      ctx.save();
      // Socle circulaire du portail
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
      ctx.fill();

      if (this.portal.active) {
        // Vortex dimensionnel cyan/émeraude animé
        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, maxR);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.35, '#38bdf8');
        grad.addColorStop(0.75, '#0284c7');
        grad.addColorStop(1, 'rgba(16, 185, 129, 0.2)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * (0.9 + Math.sin(t * 2) * 0.08), 0, Math.PI * 2);
        ctx.fill();

        // Anneaux rotatifs
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * 0.72, t, t + Math.PI * 1.2);
        ctx.stroke();

        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * 0.48, -t * 1.4, -t * 1.4 + Math.PI * 1.3);
        ctx.stroke();
      } else {
        // Portail verrouillé (en attente de destruction des caisses valides)
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * 0.75, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#64748b';
        ctx.font = `800 ${Math.floor(ts * 0.3)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🔒', cx, cy + 1);
      }
      ctx.restore();
    }

    drawMetalPillar(ctx, x, y, ts) {
      const pad = 1.5;
      const w = ts - pad * 2;
      const grad = ctx.createLinearGradient(x, y, x + ts, y + ts);
      grad.addColorStop(0, '#64748b');
      grad.addColorStop(0.45, '#334155');
      grad.addColorStop(1, '#0f172a');

      ctx.fillStyle = grad;
      this.roundRect(ctx, x + pad, y + pad, w, w, ts * 0.14);
      ctx.fill();

      // Reflet supérieur métallique
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Plaque centrale en relief
      const inset = ts * 0.18;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      this.roundRect(ctx, x + inset, y + inset, ts - inset * 2, ts - inset * 2, ts * 0.08);
      ctx.fill();

      // Rivets métalliques aux 4 coins
      ctx.fillStyle = '#cbd5e1';
      const rOff = ts * 0.22;
      const rSize = Math.max(1.5, ts * 0.045);
      [[rOff, rOff], [ts - rOff, rOff], [rOff, ts - rOff], [ts - rOff, ts - rOff]].forEach(([rx, ry]) => {
        ctx.beginPath();
        ctx.arc(x + rx, y + ry, rSize, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    /** La police des caisses — celle de sa page. */
    policeCaisse(taille) {
      return `800 ${taille}px system-ui, -apple-system, sans-serif`;
    }

    /** Comment ce calcul se pose sur une caisse de cette taille (calculé une fois). */
    miseEnCaisse(text, largeur, hauteur) {
      const cle = `${text}|${largeur}|${hauteur}`;
      let m = this.misesEnCaisse.get(cle);
      if (m) return m;
      const ctx = this.ctx;
      const morceaux = morceauxEnColonnes(text);
      if (morceaux.some(x => x.haut !== undefined)) {
        m = { empile: morceaux };
      } else {
        ctx.save();
        ctx.font = this.policeCaisse(100);
        const mesurer = (t) => ctx.measureText(t).width / 100;
        m = disposerSurLaCaisse(text, { largeur, hauteur, mesurer, tailleMax: Math.floor(this.tileSize * 0.36) });
        ctx.restore();
        m.taille = Math.floor(m.taille * 10) / 10;
      }
      this.misesEnCaisse.set(cle, m);
      return m;
    }

    drawMathCrate(ctx, x, y, ts, text, enVue = false) {
      const pad = 2;
      const w = ts - pad * 2;

      // Caisse énergétique ambrée-cuivrée avec effet de relief 3D
      const grad = ctx.createLinearGradient(x, y, x, y + ts);
      grad.addColorStop(0, '#fbbf24');
      grad.addColorStop(0.55, '#d97706');
      grad.addColorStop(1, '#92400e');

      ctx.fillStyle = grad;
      this.roundRect(ctx, x + pad, y + pad, w, w, ts * 0.16);
      ctx.fill();

      // Bordure lumineuse supérieure
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Panneau écran intérieur haute lisibilité — plus large que dans sa
      // page (un cadre de 0,07 case au lieu de 0,11), pour laisser la place
      // au calcul.
      const innerPad = ts * CADRE_CAISSE;
      const innerGrad = ctx.createLinearGradient(x, y + innerPad, x, y + ts - innerPad);
      innerGrad.addColorStop(0, '#1e2433');
      innerGrad.addColorStop(1, '#111520');
      ctx.fillStyle = innerGrad;
      this.roundRect(ctx, x + innerPad, y + innerPad, ts - innerPad * 2, ts - innerPad * 2, ts * 0.11);
      ctx.fill();

      ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // LE CALCUL, sur une, deux ou trois lignes (voir `disposerSurLaCaisse`).
      const largeur = zoneDeTexte(ts);
      const hauteur = zoneDeTexte(ts);
      const m = this.miseEnCaisse(ecrireMoins(text), largeur, hauteur);
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (m.empile) {
        ctx.fillStyle = '#ffffff';
        this.dessinerEmpile(ctx, m.empile, x + ts / 2, y + ts / 2, largeur, hauteur);
      } else {
        ctx.font = this.policeCaisse(m.taille);
        const pasLigne = m.taille * 1.06;
        const y0 = y + ts / 2 - (pasLigne * (m.lignes.length - 1)) / 2;
        m.lignes.forEach((ligne, i) => {
          ctx.fillStyle = '#090d16';
          ctx.fillText(ligne, x + ts / 2 + 0.8, y0 + i * pasLigne + 1.3);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(ligne, x + ts / 2, y0 + i * pasLigne + 0.5);
        });
      }
      ctx.restore();

      // LA CAISSE QUE LE HÉROS REGARDE : celle que « Devant toi » écrit en grand.
      if (enVue) {
        ctx.save();
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([5, 4]);
        this.roundRect(ctx, x + 0.5, y + 0.5, ts - 1, ts - 1, ts * 0.18);
        ctx.stroke();
        ctx.restore();
      }
    }

    /**
     * UN CALCUL QUI PORTE UNE FRACTION, DESSINÉ : chaque fraction sur deux
     * étages autour d'un trait — la Traversée Piégée fait de même. Aucune
     * caisse de Rémy n'en porte aujourd'hui ; la première qui en portera ne
     * s'écrira pas à plat (remarque 115, « 3. »).
     */
    dessinerEmpile(ctx, morceaux, cx, cy, largeurMax, hauteurMax) {
      const ETAGE = 0.8;
      let t = Math.min(Math.floor(this.tileSize * 0.34), hauteurMax / (2.2 * ETAGE));
      const mesurer = (taille) => {
        let w = 0;
        for (const m of morceaux) {
          if (m.texte !== undefined) { ctx.font = this.policeCaisse(taille); w += ctx.measureText(m.texte).width; }
          else {
            ctx.font = this.policeCaisse(taille * ETAGE);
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
          ctx.font = this.policeCaisse(t);
          ctx.textAlign = 'left';
          ctx.fillText(m.texte, x, cy);
          x += ctx.measureText(m.texte).width;
          continue;
        }
        const tf = t * ETAGE;
        ctx.font = this.policeCaisse(tf);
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

    drawBombRangePreview(ctx, bomb, ts) {
      if (bomb.timer > 0.9) return;
      ctx.save();
      ctx.fillStyle = 'rgba(251, 146, 60, 0.14)';
      const dirs = [
        { dc: 1, dr: 0 },
        { dc: -1, dr: 0 },
        { dc: 0, dr: 1 },
        { dc: 0, dr: -1 }
      ];
      dirs.forEach(d => {
        for (let step = 1; step <= bomb.range; step++) {
          const nc = bomb.c + d.dc * step;
          const nr = bomb.r + d.dr * step;
          if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) break;
          if (this.grid[nr][nc] === TILE_WALL) break;
          ctx.fillRect(nc * ts + 3, nr * ts + 3, ts - 6, ts - 6);
          if (this.grid[nr][nc] === TILE_CRATE) break;
        }
      });
      ctx.restore();
    }

    drawPortalGuideArrow(ctx, ts) {
      const px = this.player.x * ts;
      const py = this.player.y * ts;
      const targetX = (this.portal.c + 0.5) * ts;
      const targetY = (this.portal.r + 0.5) * ts;
      const dist = Math.hypot(targetX - px, targetY - py);
      if (dist < ts * 1.4) return;

      const angle = Math.atan2(targetY - py, targetX - px);
      const orbit = ts * 0.72;
      const ax = px + Math.cos(angle) * orbit;
      const ay = py + Math.sin(angle) * orbit;

      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(angle);
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(-5, -5.5);
      ctx.lineTo(-2.5, 0);
      ctx.lineTo(-5, 5.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    drawBomb(ctx, bomb, ts) {
      const cx = (bomb.c + 0.5) * ts;
      const cy = (bomb.r + 0.5) * ts;
      const scale = 1 + Math.sin(bomb.pulse) * 0.08;
      const radius = ts * 0.34 * scale;

      ctx.save();
      // Ombre
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + radius * 0.85, radius * 0.8, radius * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Corps de la bombe
      const grad = ctx.createRadialGradient(cx - radius * 0.3, cy - radius * 0.3, 2, cx, cy, radius);
      grad.addColorStop(0, '#475569');
      grad.addColorStop(0.5, '#1e293b');
      grad.addColorStop(1, '#090d16');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Alerte rouge imminente
      if (bomb.timer < 0.75) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.55)';
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Mèche et étincelle
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx + radius * 0.4, cy - radius * 0.6);
      ctx.quadraticCurveTo(cx + radius * 0.8, cy - radius * 1.1, cx + radius * 0.95, cy - radius * 0.85);
      ctx.stroke();

      ctx.fillStyle = Math.floor(bomb.pulse * 2) % 2 === 0 ? '#fde047' : '#ef4444';
      ctx.beginPath();
      ctx.arc(cx + radius * 0.95, cy - radius * 0.85, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawExplosion(ctx, exp, ts) {
      const ratio = exp.timer / exp.maxTimer;
      exp.cells.forEach(cell => {
        const x = cell.c * ts;
        const y = cell.r * ts;
        const inset = (1 - ratio) * ts * 0.18;

        ctx.save();
        ctx.fillStyle = cell.isCenter ? '#fef08a' : '#f97316';
        this.roundRect(ctx, x + inset, y + inset, ts - inset * 2, ts - inset * 2, ts * 0.2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        const coreInset = inset + ts * 0.18;
        if (ts - coreInset * 2 > 0) {
          this.roundRect(ctx, x + coreInset, y + coreInset, ts - coreInset * 2, ts - coreInset * 2, ts * 0.15);
          ctx.fill();
        }
        ctx.restore();
      });
    }

    drawPowerup(ctx, pu, ts) {
      const cx = pu.x * ts;
      const cy = pu.y * ts + Math.sin(pu.bob) * 3.5;
      const r = ts * 0.36;

      const colors = {
        bomb: '#f59e0b',
        flame: '#ef4444',
        speed: '#eab308',
        shield: '#0ea5e9',
        remote: '#8b5cf6',
        heart: '#f43f5e'
      };
      const icons = {
        bomb: '💣',
        flame: '🔥',
        speed: '⚡',
        shield: '🛡️',
        remote: '📡',
        heart: '❤️'
      };

      ctx.save();
      // Halo lumineux pulsant autour du bonus
      ctx.fillStyle = colors[pu.type] || '#10b981';
      ctx.globalAlpha = 0.28 + Math.sin(pu.bob * 1.5) * 0.12;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      this.roundRect(ctx, cx - r, cy - r, r * 2, r * 2, r * 0.45);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = `${Math.floor(ts * 0.42)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(icons[pu.type], cx, cy + 1);
      ctx.restore();
    }

    drawEnemy(ctx, en, ts) {
      const cx = en.x * ts;
      const cy = en.y * ts;
      const r = ts * 0.36;
      const bounce = Math.abs(Math.sin(en.anim)) * 3.5;

      ctx.save();
      // Ombre au sol
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + r * 0.85, r * 0.8, r * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Corps dégradé selon le type d'ennemi
      const grad = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.3 - bounce, 2, cx, cy - bounce, r * 1.1);
      if (en.type === 'chaser') {
        grad.addColorStop(0, '#fca5a5');
        grad.addColorStop(0.5, '#ef4444');
        grad.addColorStop(1, '#991b1b');
      } else if (en.type === 'fast') {
        grad.addColorStop(0, '#e9d5ff');
        grad.addColorStop(0.5, '#a855f7');
        grad.addColorStop(1, '#581c87');
      } else {
        grad.addColorStop(0, '#fbcfe8');
        grad.addColorStop(0.5, '#ec4899');
        grad.addColorStop(1, '#9d174d');
      }

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy - bounce, r, Math.PI, 0);
      // Base ondulée style fantôme/slime arcade
      const wave = Math.sin(en.anim * 1.5) * 2.5;
      ctx.lineTo(cx + r, cy + r * 0.72 - bounce);
      ctx.quadraticCurveTo(cx + r * 0.5, cy + r * 0.5 - bounce + wave, cx, cy + r * 0.75 - bounce);
      ctx.quadraticCurveTo(cx - r * 0.5, cy + r * 0.5 - bounce - wave, cx - r, cy + r * 0.72 - bounce);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Antenne ou cornes selon le type
      if (en.type === 'chaser') {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.55, cy - r * 0.7 - bounce);
        ctx.lineTo(cx - r * 0.85, cy - r * 1.2 - bounce);
        ctx.lineTo(cx - r * 0.25, cy - r * 0.88 - bounce);
        ctx.moveTo(cx + r * 0.55, cy - r * 0.7 - bounce);
        ctx.lineTo(cx + r * 0.85, cy - r * 1.2 - bounce);
        ctx.lineTo(cx + r * 0.25, cy - r * 0.88 - bounce);
        ctx.fill();
      }

      // Yeux expressifs
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx - r * 0.35, cy - r * 0.15 - bounce, r * 0.24, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.35, cy - r * 0.15 - bounce, r * 0.24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(cx - r * 0.35 + en.dir.x * 2, cy - r * 0.15 - bounce + en.dir.y * 2, r * 0.12, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.35 + en.dir.x * 2, cy - r * 0.15 - bounce + en.dir.y * 2, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawBoss(ctx, boss, ts) {
      const cx = boss.x * ts;
      const cy = boss.y * ts;
      const r = ts * 0.62;

      ctx.save();
      if (boss.invulnTimer > 0 && Math.floor(boss.invulnTimer * 16) % 2 === 0) {
        ctx.globalAlpha = 0.45;
      }

      // Aura du Boss
      const grad = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
      grad.addColorStop(0, '#c084fc');
      grad.addColorStop(0.7, '#7e22ce');
      grad.addColorStop(1, '#3b0764');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Couronne & Visage
      ctx.font = `${Math.floor(ts * 0.65)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🤖', cx, cy + 2);

      // Barre de PV au-dessus du Boss
      const barW = ts * 1.3;
      const barH = 6;
      const bx = cx - barW / 2;
      const by = cy - r - 10;
      ctx.fillStyle = '#090d16';
      ctx.fillRect(bx, by, barW, barH);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(bx, by, barW * (boss.hp / boss.maxHp), barH);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, barW, barH);
      ctx.restore();
    }

    /**
     * LE HÉROS : UNE CHOUETTE. Celui de sa page reprenait le personnage d'un
     * jeu existant (casque blanc, pompon rose, visière, corps bleu) — voir la
     * remarque 114 : le nom reste, le héros est redessiné. Une chouette, parce
     * qu'elle est l'oiseau de la réflexion ; violette, pour ne ressembler à
     * aucun monstre de l'arène (rose, rouge, pourpre) ni aux caisses (ambre).
     * Ses yeux regardent où elle va ; de dos, on ne les voit plus.
     */
    drawPlayer(ctx, ts) {
      const p = this.player;
      if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 16) % 2 === 0) {
        return; // Clignotement d'invulnérabilité
      }

      const cx = p.x * ts;
      const cy = p.y * ts;
      const r = ts * 0.36;
      const pas = p.isMoving ? Math.sin(p.walkAnim) : 0;
      const bob = p.isMoving ? Math.abs(Math.cos(p.walkAnim)) * 2.2 : 0;
      const battement = p.isMoving ? Math.sin(p.walkAnim * 1.3) * 0.35 : 0;
      const corpsY = cy + r * 0.05 - bob;

      ctx.save();

      // Bulle de Bouclier énergétique si actif
      if (p.shield) {
        ctx.strokeStyle = '#38bdf8';
        ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 1.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Ombre au sol
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + r * 0.9, r * 0.8, r * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Pattes : deux petites serres orange, qui avancent l'une après l'autre
      ctx.fillStyle = '#f59e0b';
      for (const s of [-1, 1]) {
        const px = cx + s * r * 0.3;
        const py = cy + r * 0.86 + s * pas * r * 0.12;
        ctx.beginPath();
        ctx.ellipse(px, py, r * 0.2, r * 0.11, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ailes, derrière le corps : elles battent quand elle marche
      ctx.fillStyle = '#5b21b6';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(cx + s * r * 0.74, corpsY + r * 0.12, r * 0.22, r * 0.46, s * (0.35 + battement), 0, Math.PI * 2);
        ctx.fill();
      }

      // Corps : un œuf violet
      const corps = ctx.createRadialGradient(cx - r * 0.25, corpsY - r * 0.35, 2, cx, corpsY, r * 0.95);
      corps.addColorStop(0, '#c4b5fd');
      corps.addColorStop(0.55, '#8b5cf6');
      corps.addColorStop(1, '#6d28d9');
      ctx.fillStyle = corps;
      ctx.beginPath();
      ctx.ellipse(cx, corpsY, r * 0.78, r * 0.88, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ede9fe';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Aigrettes : les deux plumes dressées sur la tête
      ctx.fillStyle = '#6d28d9';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + s * r * 0.62, corpsY - r * 0.48);
        ctx.lineTo(cx + s * r * 0.72, corpsY - r * 1.08);
        ctx.lineTo(cx + s * r * 0.22, corpsY - r * 0.78);
        ctx.closePath();
        ctx.fill();
      }

      if (p.dir === 'up') {
        // De dos : un dos plus sombre, des plumes en chevrons, pas de visage.
        ctx.strokeStyle = 'rgba(237, 233, 254, 0.55)';
        ctx.lineWidth = Math.max(1.2, r * 0.07);
        for (let i = 0; i < 3; i++) {
          const yy = corpsY - r * 0.1 + i * r * 0.26;
          ctx.beginPath();
          ctx.moveTo(cx - r * 0.24, yy);
          ctx.lineTo(cx, yy + r * 0.12);
          ctx.lineTo(cx + r * 0.24, yy);
          ctx.stroke();
        }
      } else {
        // Ventre clair, aux plumes en chevrons
        ctx.fillStyle = '#ede9fe';
        ctx.beginPath();
        ctx.ellipse(cx, corpsY + r * 0.32, r * 0.46, r * 0.46, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#a78bfa';
        ctx.lineWidth = Math.max(1, r * 0.06);
        for (let i = 0; i < 2; i++) {
          const yy = corpsY + r * 0.2 + i * r * 0.22;
          ctx.beginPath();
          ctx.moveTo(cx - r * 0.16, yy);
          ctx.lineTo(cx, yy + r * 0.1);
          ctx.lineTo(cx + r * 0.16, yy);
          ctx.stroke();
        }

        // Le disque du visage et les deux grands yeux
        let ox = 0, oy = 0;
        if (p.dir === 'left') ox = -r * 0.07;
        if (p.dir === 'right') ox = r * 0.07;
        if (p.dir === 'down') oy = r * 0.04;
        const yeuxY = corpsY - r * 0.3;
        for (const s of [-1, 1]) {
          const ex = cx + s * r * 0.3 + ox * 0.6;
          ctx.fillStyle = '#f5f3ff';
          ctx.beginPath();
          ctx.arc(ex, yeuxY, r * 0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(ex + ox, yeuxY + oy, r * 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#1e1b4b';
          ctx.beginPath();
          ctx.arc(ex + ox * 1.4, yeuxY + oy * 1.4, r * 0.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ex + ox * 1.4 - r * 0.04, yeuxY + oy * 1.4 - r * 0.04, r * 0.035, 0, Math.PI * 2);
          ctx.fill();
        }

        // Le bec
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.1 + ox, yeuxY + r * 0.12);
        ctx.lineTo(cx + r * 0.1 + ox, yeuxY + r * 0.12);
        ctx.lineTo(cx + ox, yeuxY + r * 0.34);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    }

    roundRect(ctx, x, y, w, h, radius) {
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.arcTo(x + w, y, x + w, y + h, radius);
      ctx.arcTo(x + w, y + h, x, y + h, radius);
      ctx.arcTo(x, y + h, x, y, radius);
      ctx.arcTo(x, y, x + w, y, radius);
      ctx.closePath();
    }

    /* ---------------- BOUCLE D'ANIMATION ---------------- */
    loop(timestamp) {
      if (arrete) return;
      if (!this.lastTime) this.lastTime = timestamp;
      const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05); // Cap à 50ms pour éviter tout saut physique
      this.lastTime = timestamp;

      this.update(dt);
      this.render();

      idBoucle = requestAnimationFrame(this.loop);
    }
  }

  // LA SÉANCE PEUT IMPOSER LE NIVEAU : ses boutons quittent l'accueil, et
  // « Changer de classe » devient « Accueil ».
  game = new BomberMathGame();
  if (niveauImpose) {
    $('grade-zone').setAttribute('data-bm-verrou', '');
    $('btn-menu-from-pause').textContent = '🏠 ACCUEIL';
  }

  return {
    /** Tout s'arrête : boucle, écouteurs, musique, son. */
    arreter() {
      arrete = true;
      if (idBoucle) cancelAnimationFrame(idBoucle);
      sound.stopMusic();
      for (const [cible, type, f, o] of ecouteurs) cible.removeEventListener(type, f, o);
      ecouteurs.length = 0;
      if (game && game.observateur) game.observateur.disconnect();
      if (game && game.observateurDisposition) game.observateurDisposition.disconnect();
      if (sound.ctx && sound.ctx.state !== 'closed') sound.ctx.close().catch(() => {});
    },
    /** Pour les sondes : le jeu lui-même (état, grille, héros, caisses). */
    jeu: () => game
  };
}

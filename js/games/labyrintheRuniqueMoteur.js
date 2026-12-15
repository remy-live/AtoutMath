// LE LABYRINTHE DES CLÉS RUNIQUES — le jeu de Rémy, porté.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 15 décembre, en joignant sa page et une liste d'idées : « Dans atout
// math tu mets ce jeu (peut être en cachant l'éditeur) et en ajoutant ces
// améliorations ». Ce fichier est SA page — ses styles, son gabarit, son
// script dans l'ordre. Le pont vers la séance est dans labyrintheRunique.js.
//
// CE QUI A CHANGÉ PAR RAPPORT À SA PAGE, ET POURQUOI :
//
//   · LE JEU VIT DANS UNE RACINE D'OMBRE : ses styles posaient `*`, `body`,
//     `.modal-overlay`, `.hud-btn`… Dans l'ombre, ils ne sortent pas.
//     `:root` devient `:host`, `100vh` la hauteur de la boîte, les modales
//     `fixed` deviennent `absolute`.
//   · L'ATELIER EST CACHÉ (« peut être en cachant l'éditeur ») : panneau et
//     bouton masqués, Tab et M n'y mènent plus, le partage par lien n'est pas
//     porté.
//   · LES COMMANDES AU DOIGT : sa page ne se jouait qu'au clavier. Une croix
//     et un bouton Action paraissent au doigt (voir `brancherLeDoigt`).
//   · TOUT S'ARRÊTE EN QUITTANT : la boucle, le clavier, le son.
//   · LE VRAI SIGNE MOINS dans les dégâts (« −1 »), « 3 s » et non « 3s ».
//
// LES IDÉES D'AMÉLIORATION, LOT 1 (celles qui touchent aux calculs) :
//
//   · LES RECETTES À TROIS CLÉS, « (a + b) × c » : un chaudron `ops` à deux
//     opérations, calculées de gauche à droite à mesure qu'on verse.
//   · LA POTION DE SOIN : une porte ouverte avec une clé BRASSÉE, sans avoir
//     demandé l'indice de l'étage, rend un cœur.
//   · LA PORTE QUI CORRESPOND à la clé tenue brillait déjà ; elle pulse
//     maintenant, deux fois plus large.
//   · LES RECORDS sur l'appareil : meilleur étage, salles d'initiation,
//     reliques découvertes.

/** Ses styles. (Sans accent grave dans ce gabarit : il fermerait la chaîne.) */
/* ==========================================================================
   RÈGLES PURES DU LOT 2 — exportées pour être éprouvées sans navigateur.
   ========================================================================== */

// LES SIX RELIQUES. Rémy, idées d'amélioration : « Bouclier Miroir qui renvoie
// les projectiles sans coup d'épée, Aimant à Clés qui attire légèrement les
// clés proches, Pas de Plume qui réduit l'effet glissant de la glace ».
export const RELIQUES = [
  { id: 'boots', title: 'Bottes d’Hermès', desc: '+22 % de vitesse' },
  { id: 'blade', title: 'Lame Runique', desc: 'Épée plus longue' },
  { id: 'heart', title: 'Cœur de Cristal', desc: '+1 cœur et soin complet' },
  { id: 'mirror', title: 'Bouclier Miroir', desc: 'Renvoie seul un projectile (toutes les 2,5 s)' },
  { id: 'magnet', title: 'Aimant à Clés', desc: 'Les clés proches glissent vers vous' },
  { id: 'feather', title: 'Pas de Plume', desc: 'Presque plus de glissade sur la glace' }
];

// TROIS RELIQUES AU CHOIX, JAMAIS UNE QU'ON A DÉJÀ — sauf le Cœur, qui soigne
// encore quand tout est pris : un choix vide bloquerait l'étage.
export function choisirReliques(possedees, alea = Math.random, n = 3) {
  const libres = RELIQUES.filter(r => !possedees.has(r.id));
  const tas = libres.length ? libres : RELIQUES.filter(r => r.id === 'heart');
  const melange = tas.slice();
  for (let i = melange.length - 1; i > 0; i--) {
    const j = Math.floor(alea() * (i + 1));
    [melange[i], melange[j]] = [melange[j], melange[i]];
  }
  return melange.slice(0, n);
}

// LA GLACE GLISSE AUSSI SOUS LE CHEVALIER, sans quoi le Pas de Plume ne
// changerait rien : hors glace, la vitesse voulue est prise tout de suite ;
// sur la glace, elle s'en approche lentement (inertie), et vite avec la plume.
export function glisser(vx, vy, voulueX, voulueY, dt, surGlace, plume) {
  if (!surGlace) return { vx: voulueX, vy: voulueY };
  const k = Math.min(1, dt * (plume ? 14 : 2.4));
  return { vx: vx + (voulueX - vx) * k, vy: vy + (voulueY - vy) * k };
}

// LA CLÉ JOKER ouvre n'importe quelle porte. Rémy : « une clé rare qui
// ouvre n'importe quelle porte ». Sa valeur est un nombre qu'aucune porte ne
// porte (les cibles sont positives) : toutes les copies de clé du jeu
// recopient { expr, value }, et elle reste joker sans qu'on les touche.
export const JOKER = -1;

// LES SALLES D'UN DONJON. CORRIGÉ : sa page donnait 4 cases de large aux
// salles 1, 2, 3… avec un pas de 4 colonnes — chaque salle MANGEAIT le mur
// qui la séparait de la suivante, et l'on contournait les portes par
// au-dessus (mesuré sur la grille dessinée par la sonde : « #.kA..kS.....# »
// sans un seul mur entre les salles 1 à 3). Seule la règle « toutes les
// portes avant l'escalier » cachait le défaut. Un pas de 5 colonnes : 4 de
// sol, 1 de mur, où s'ouvre la porte.
export function sallesDuDonjon(nombre) {
  const H = nombre >= 5 ? 15 : 13;
  const W = 5 * nombre + 1;
  const rooms = [];
  for (let i = 0; i < nombre; i++) {
    const x = 1 + 5 * i;
    const y = 2;
    const w = 4;
    const h = H - 4;
    rooms.push({ x, y, w, h, cx: x + 2, cy: y + Math.floor(h / 2) });
  }
  return { W, H, rooms };
}

// LA HERSE est ouverte tant qu'une dalle est pressée (par une caisse ou par
// le chevalier) ou qu'un levier est abaissé.
export function herseVoulueOuverte(dalles, leviers, caisses, joueur) {
  const surDalle = (d) => caisses.some(c => !c.sunk && c.x === d.x && c.y === d.y)
    || (joueur && Math.floor(joueur.x) === d.x && Math.floor(joueur.y) === d.y);
  return dalles.some(surDalle) || leviers.some(l => l.actif);
}

export const STYLE_LABYRINTHE = `

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    user-select: none;
    -webkit-user-select: none;
  }

  :host {
    display: block; position: relative; width: 100%; height: 100%; overflow: hidden;
    --bg-main: #ebe3d3;
    --bg-panel: #fcf9f2;
    --bg-panel-soft: #f4eee1;
    --lr-bordure: #d4c7af;
    --text-main: #2d261e;
    --text-muted: #6e6152;
    --accent: #c87424;
    --accent-hover: #b26217;
    --emerald: #1f8a5b;
    --danger: #c63b3b;
  }

  .lr-app {
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    background-color: var(--bg-main);
    color: var(--text-main);
    height: 100%;
    width: 100%;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  /* BARRE SUPÉRIEURE */
  #top-bar {
    background: var(--bg-panel);
    border-bottom: 1px solid var(--lr-bordure);
    padding: 8px 14px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    z-index: 20;
    box-shadow: 0 2px 8px rgba(45, 38, 30, 0.06);
  }

  .hud-group {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .hud-pill {
    background: var(--bg-panel-soft);
    border: 1px solid var(--lr-bordure);
    border-radius: 999px;
    padding: 5px 12px;
    font-size: 13px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--text-main);
  }

  .hud-pill.key-active {
    background: #fef3c7;
    border-color: #f59e0b;
    color: #78350f;
  }

  .hud-pill.cauldron-pill {
    background: #ecfdf5;
    border-color: #6ee7b7;
    color: #065f46;
  }

  .hud-btn {
    background: var(--bg-panel);
    border: 1px solid var(--lr-bordure);
    border-radius: 10px;
    padding: 6px 11px;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--text-main);
    cursor: pointer;
    transition: all 0.14s ease;
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }

  @media (hover: hover) {
    .hud-btn:hover:not(:disabled) {
      background: var(--bg-panel-soft);
      transform: translateY(-1px);
    }
  }

  .hud-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .hud-btn.primary {
    background: var(--accent);
    border-color: var(--accent);
    color: #fff;
  }

  @media (hover: hover) {
    .hud-btn.primary:hover:not(:disabled) {
      background: var(--accent-hover);
    }
  }

  /* CONTENEUR PRINCIPAL */
  #main-area {
    flex: 1;
    display: flex;
    position: relative;
    overflow: hidden;
  }

  /* PANNEAU LATÉRAL ATELIER (REPLIABLE) */
  #editor-sidebar {
    width: 270px;
    background: var(--bg-panel);
    border-right: 1px solid var(--lr-bordure);
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    z-index: 15;
    overflow-y: auto;
    transition: margin-left 0.2s ease;
  }

  #editor-sidebar.collapsed {
    display: none;
  }

  .sidebar-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--lr-bordure);
  }

  .sidebar-header h3 {
    font-size: 14px;
    font-weight: 800;
  }

  .tool-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 6px;
  }

  .tool-btn {
    background: var(--bg-panel-soft);
    border: 1px solid var(--lr-bordure);
    border-radius: 8px;
    padding: 7px 8px;
    font-size: 12px;
    font-weight: 700;
    text-align: left;
    cursor: pointer;
    color: var(--text-main);
  }

  .tool-btn.active {
    background: #fef3c7;
    border-color: var(--accent);
    color: #78350f;
  }

  #btn-open-sidebar {
    position: absolute;
    top: 12px;
    left: 12px;
    z-index: 14;
    background: rgba(252, 249, 242, 0.94);
    border: 1px solid var(--lr-bordure);
    border-radius: 10px;
    padding: 6px 11px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  }

  /* PLATEAU DE JEU */
  #game-wrapper {
    flex: 1;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--bg-main);
    overflow: hidden;
  }

  canvas#game-canvas {
    display: block;
    width: 100%;
    height: 100%;
    cursor: default;
  }

  /* BANNIÈRE DE NOTIFICATION */
  #banner-msg {
    position: absolute;
    top: 14px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(45, 38, 30, 0.92);
    color: #fcf9f2;
    padding: 8px 16px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 700;
    z-index: 18;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.2s ease;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);
    max-width: 90%;
    text-align: center;
  }

  #banner-msg.visible {
    opacity: 1;
  }

  #banner-msg.success {
    background: #065f46;
  }

  #banner-msg.error {
    background: #991b1b;
  }

  /* BARRE D'AIDE BASSE */
  #bottom-controls {
    background: var(--bg-panel);
    border-top: 1px solid var(--lr-bordure);
    padding: 6px 14px;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 14px;
    font-size: 12px;
    color: var(--text-muted);
    z-index: 20;
  }

  kbd {
    background: var(--bg-panel-soft);
    border: 1px solid var(--lr-bordure);
    border-radius: 5px;
    padding: 1px 5px;
    font-family: inherit;
    font-weight: 800;
    color: var(--text-main);
    font-size: 11px;
  }

  /* MODALES */
  .modal-overlay {
    position: absolute;
    overflow-y: auto;
    inset: 0;
    background: rgba(34, 28, 22, 0.58);
    backdrop-filter: blur(3px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 50;
    padding: 16px;
  }

  .modal-overlay.hidden {
    display: none;
  }

  .modal-card {
    background: var(--bg-panel);
    border: 1px solid var(--lr-bordure);
    border-radius: 20px;
    max-width: 540px;
    width: 100%;
    padding: 24px;
    box-shadow: 0 18px 40px rgba(0, 0, 0, 0.22);
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .modal-card h2 {
    font-size: 22px;
    font-weight: 900;
    color: var(--text-main);
  }

  .modal-card p {
    font-size: 14px;
    color: var(--text-muted);
    line-height: 1.5;
  }

  .option-row {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }

  .choice-card {
    background: var(--bg-panel-soft);
    border: 2px solid var(--lr-bordure);
    border-radius: 12px;
    padding: 10px 8px;
    text-align: center;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .choice-card.selected {
    background: #fef3c7;
    border-color: var(--accent);
  }

  .choice-card strong {
    display: block;
    font-size: 13px;
    margin-bottom: 2px;
  }

  .choice-card span {
    font-size: 11px;
    color: var(--text-muted);
  }

  /* ── CE QUE LE LOGICIEL AJOUTE ─────────────────────────────────────── */
  /* L'ATELIER EST CACHÉ. Rémy : « peut-être en cachant l'éditeur ». Le
     panneau, son bouton et le partage par lien restent dans le code — rien
     n'y mène plus. */
  #editor-sidebar, #btn-open-sidebar { display: none !important; }
  button:focus-visible, .choice-card:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
  .choice-card { min-height: 44px; }
  .hud-btn { min-height: 36px; }
  .choice-card[data-lr-verrou], .option-row[data-lr-verrou], [data-lr-verrou-titre] { display: none !important; }
  #lr-records { font-size: 13px; font-weight: 700; color: var(--accent-hover); }
  #lr-records:empty { display: none; }

  /* LES COMMANDES AU DOIGT. Sa page ne se jouait qu'au clavier ; sur une
     tablette, un élève ne pouvait pas faire un pas. Une croix à gauche, le
     bouton d'action à droite — garder le doigt dessus fait la frappe
     tourbillon, comme garder Espace. Elles ne paraissent qu'au doigt. */
  .lr-pad { position: absolute; left: 12px; bottom: 12px; z-index: 16; display: none;
    grid-template-columns: repeat(3, 54px); grid-template-rows: repeat(3, 54px); gap: 4px; touch-action: none; }
  .lr-pad button, .lr-act { border: 2px solid var(--lr-bordure); background: rgba(252, 249, 242, .9);
    border-radius: 14px; font-size: 22px; font-weight: 900; color: var(--text-main);
    box-shadow: 0 3px 10px rgba(0, 0, 0, .12); touch-action: none; -webkit-tap-highlight-color: transparent; }
  .lr-pad button[data-lr-dir="haut"] { grid-column: 2; grid-row: 1; }
  .lr-pad button[data-lr-dir="gauche"] { grid-column: 1; grid-row: 2; }
  .lr-pad button[data-lr-dir="droite"] { grid-column: 3; grid-row: 2; }
  .lr-pad button[data-lr-dir="bas"] { grid-column: 2; grid-row: 3; }
  .lr-pad button.lr-appui, .lr-act.lr-appui { background: #fef3c7; border-color: var(--accent); }
  .lr-act { position: absolute; right: 14px; bottom: 26px; z-index: 16; display: none;
    width: 84px; height: 84px; border-radius: 50%; font-size: 15px; background: var(--accent); color: #fff; border-color: var(--accent-hover); }
  @media (pointer: coarse) {
    .lr-pad { display: grid; }
    .lr-act { display: block; }
    #bottom-controls { display: none; }
    /* AU DOIGT, LE GROS BOUTON ACTION REMPLACE « ÉPÉE / ACTION », et
       « Nouveau » quitte la barre : mesuré à 390 px, elle prenait cinq
       lignes au-dessus du donjon. */
    #btn-primary-action, #btn-new { display: none; }
  }
  @media (max-width: 767px) {
    #top-bar { padding: 6px 8px; gap: 6px; }
    .hud-pill { font-size: 12px; padding: 4px 9px; }
    .hud-btn { font-size: 12px; padding: 6px 8px; }
    .option-row { grid-template-columns: 1fr; }
  }
`;

/** Son gabarit. */
export const GABARIT_LABYRINTHE = `
<div class="lr-app">


  <!-- BARRE SUPÉRIEURE -->
  <div id="top-bar">
    <div class="hud-group">
      <div class="hud-pill" id="hud-hearts">❤️❤️❤️❤️</div>
      <div class="hud-pill" id="hud-floor">Étage 1 • Initiation</div>
      <div class="hud-pill key-active" id="hud-key-slot">Aucune clé</div>
      <div class="hud-pill cauldron-pill" id="hud-cauldron-status">Aucun chaudron</div>
    </div>

    <div class="hud-group">
      <button class="hud-btn primary" id="btn-primary-action" title="Action contextuelle : Épée, Chaudron, Prendre / Échanger / Poser une clé (Espace)">
        <span id="lbl-primary-action">Épée / Action (Espace)</span>
      </button>
      <button class="hud-btn" id="btn-cauldron-clear" disabled title="Vider le chaudron proche et récupérer les clés (X)">
        <span>Vider (X)</span>
      </button>
      <button class="hud-btn" id="btn-hint" title="Afficher un sillage d'indice vers la prochaine étape (H)">
        <span>Indice (H)</span>
      </button>
      <button class="hud-btn" id="btn-undo" title="Annuler le dernier coup (U)">
        <span>Annuler (U)</span>
      </button>
      <button class="hud-btn" id="btn-new" title="Générer un nouveau labyrinthe (G)">
        <span>Nouveau (G)</span>
      </button>
      <button class="hud-btn" id="btn-grimoire" title="Ouvrir le Grimoire des Règles & Ennemis">
        <span>Grimoire</span>
      </button>
      <button class="hud-btn" id="btn-main-menu" title="Revenir au menu principal">
        <span>🏠 Menu</span>
      </button>
      <button class="hud-btn" id="btn-mute" title="Activer / Couper le son">
        <span>🔊 Son</span>
      </button>
    </div>
  </div>

  <!-- ZONE CENTRALE -->
  <div id="main-area">
    <!-- PANNEAU LATÉRAL ATELIER / ÉDITEUR (REPLIÉ PAR DÉFAUT) -->
    <aside id="editor-sidebar" class="collapsed">
      <div class="sidebar-header">
        <h3>Atelier Runique</h3>
        <button class="hud-btn" id="btn-close-sidebar">✕ Fermer</button>
      </div>
      <p style="font-size:12px; color:var(--text-muted);">
        Cliquez sur le plateau en mode Éditeur pour dessiner votre propre salle.
      </p>
      <button class="hud-btn primary" id="btn-toggle-editor">Activer Mode Éditeur</button>
      <div class="tool-grid" id="editor-tools">
        <button class="tool-btn active" data-tool=".">Sol</button>
        <button class="tool-btn" data-tool="#">Mur</button>
        <button class="tool-btn" data-tool="~">Eau</button>
        <button class="tool-btn" data-tool="I">Glace</button>
        <button class="tool-btn" data-tool="C">Caisse</button>
        <button class="tool-btn" data-tool="K">Clé</button>
        <button class="tool-btn" data-tool="D">Porte</button>
        <button class="tool-btn" data-tool="+">Chaudron +</button>
        <button class="tool-btn" data-tool="*">Chaudron ×</button>
        <button class="tool-btn" data-tool="E">Escalier</button>
      </div>
      <button class="hud-btn" id="btn-share-level">🔗 Copier le lien du niveau</button>
    </aside>

    <!-- PLATEAU DE JEU -->
    <div id="game-wrapper">
      <button id="btn-open-sidebar">Atelier (Tab)</button>
      <div id="banner-msg"></div>
      <canvas id="game-canvas"></canvas>
      <div class="lr-pad" aria-label="Se déplacer">
        <button type="button" data-lr-dir="haut" aria-label="Haut">▲</button>
        <button type="button" data-lr-dir="gauche" aria-label="Gauche">◀</button>
        <button type="button" data-lr-dir="droite" aria-label="Droite">▶</button>
        <button type="button" data-lr-dir="bas" aria-label="Bas">▼</button>
      </div>
      <button type="button" class="lr-act" aria-label="Action : épée, clé, chaudron">Action</button>
    </div>
  </div>

  <!-- BARRE D'AIDE BASSE -->
  <div id="bottom-controls">
    <span><kbd>ZQSD</kbd> ou <kbd>Flèches</kbd> Déplacer &amp; Pousser</span>
    <span><kbd>Espace</kbd> Action (Épée, Chaudron, Prendre/Poser clé)</span>
    <span><kbd>X</kbd> Vider chaudron</span>
    <span><kbd>U</kbd> Annuler</span>
    <span><kbd>H</kbd> Indice</span>
  </div>

  <!-- MODALE D'ACCUEIL -->
  <div class="modal-overlay" id="modal-start">
    <div class="modal-card">
      <h2>Le Labyrinthe des Clés Runiques</h2>
      <p>
        Explorez des salles 2.5D, résolvez les calculs des clés pour ouvrir les portes runiques, poussez des caisses dans l'eau pour bâtir des ponts, brassez des clés dans les chaudrons alchimiques et terrassez les gardiens à l'épée !
      </p>

      <div>
        <div style="font-size:12px; font-weight:800; margin-bottom:6px;" data-lr-titre-rang>Rang mathématique</div>
        <div class="option-row" id="rank-choices">
          <div class="choice-card selected" data-rank="apprentice">
            <strong>Apprenti</strong>
            <span>Calculs directs (+, −, ×)</span>
          </div>
          <div class="choice-card" data-rank="adventurer">
            <strong>Aventurier</strong>
            <span>Priorités simples</span>
          </div>
          <div class="choice-card" data-rank="master">
            <strong>Maître</strong>
            <span>Parenthèses &amp; ÷</span>
          </div>
        </div>
      </div>

      <div>
        <div style="font-size:12px; font-weight:800; margin-bottom:6px;" data-lr-titre-format>Format des étages</div>
        <div class="option-row" id="size-choices">
          <div class="choice-card selected" data-size="tutorial">
            <strong>Initiation (6 Salles)</strong>
            <span>6 salles progressives puis donjons</span>
          </div>
          <div class="choice-card" data-size="compact">
            <strong>Compact</strong>
            <span>Donjons 4 salles</span>
          </div>
          <div class="choice-card" data-size="large">
            <strong>Grand Donjon</strong>
            <span>Donjons 5 salles</span>
          </div>
        </div>
      </div>

      <p id="lr-records"></p>
      <button class="hud-btn primary" id="btn-start-adventure" style="justify-content:center; padding:11px; font-size:15px;">
        ⚔️ Commencer l'Aventure
      </button>
    </div>
  </div>

  <!-- MODALE CHOIX DE RELIQUE ENTRE LES ÉTAGES -->
  <div class="modal-overlay hidden" id="modal-relic">
    <div class="modal-card">
      <h2>Étage franchi ! Choisissez une relique</h2>
      <p>Votre progression continue vers l'étage supérieur. Sélectionnez une bénédiction permanente :</p>
      <div class="option-row" id="relic-options"></div>
    </div>
  </div>

  <!-- MODALE GRIMOIRE -->
  <div class="modal-overlay hidden" id="modal-grimoire">
    <div class="modal-card">
      <h2>Grimoire Runique</h2>
      <p>
        • <strong>Déplacement &amp; Poussée</strong> : Utilisez <kbd>ZQSD</kbd> ou les <kbd>Flèches</kbd>. Pousser une caisse dans l'eau bâtit un pont en bois sur pilotis.<br>
        • <strong>Action Unique (<kbd>Espace</kbd>)</strong> : Donne un coup d'épée (maintenir pour une Frappe Tourbillon 360°), verse ou récupère une clé dans un chaudron, ou pose/échange une clé au sol.<br>
        • <strong>Ennemis &amp; Chaudrons</strong> : Contournez le bouclier frontal des Scarabées, renvoyez les flèches à l'épée et brassez vos clés dans les chaudrons (<kbd>X</kbd> pour vider).
      </p>
      <button class="hud-btn primary" id="btn-close-grimoire" style="justify-content:center;">Fermer le Grimoire</button>
    </div>
  </div>

  <!-- MODALE DÉFAITE -->
  <div class="modal-overlay hidden" id="modal-gameover">
    <div class="modal-card">
      <h2>Vous êtes tombé au combat...</h2>
      <p id="gameover-summary">Les gardiens du labyrinthe ont eu raison de votre bravoure.</p>
      <button class="hud-btn primary" id="btn-restart-run" style="justify-content:center; padding:10px;">
        🔄 Recommencer l'Expédition
      </button>
    </div>
  </div>

</div>
`;

export function monterLabyrinthe(racine, options = {}) {

  // ── CE QUE LE LOGICIEL AJOUTE AUTOUR DE SON SCRIPT ──────────────────────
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
  const lire = (cle) => { try { return localStorage.getItem(cle); } catch (e) { return null; } };
  const ecrire = (cle, v) => { try { localStorage.setItem(cle, v); } catch (e) { /* refusé : tant pis */ } };

  /**
   * UNE RECETTE ÉCRITE COMME AU CAHIER : « (4 + 3) × ? », « 5 + 2 + ? ». Les
   * valeurs manquantes sont des « ? ». Les parenthèses ne paraissent que là
   * où elles changent le calcul (une somme suivie d'un produit).
   */
  function ecrireRecette(ops, vals) {
    const v = (k) => (vals[k] === undefined ? '?' : String(vals[k]).replace('-', '−'));
    if (ops.length === 1) return `${v(0)} ${ops[0]} ${v(1)}`;
    const additif = (o) => o === '+' || o === '−' || o === '-';
    const multiplicatif = (o) => o === '×' || o === '÷';
    const debut = `${v(0)} ${ops[0]} ${v(1)}`;
    const tete = additif(ops[0]) && multiplicatif(ops[1]) ? `(${debut})` : debut;
    return `${tete} ${ops[1]} ${v(2)}`;
  }

  // ── LES RÉGLAGES DE LA SÉANCE ───────────────────────────────────────────
  // Imposés, le rang et le format quittent le menu ; laissés à l'élève, ils
  // restent comme dans sa page.
  const RANGS = { apprentice: 1, adventurer: 1, master: 1 };
  const FORMATS = { tutorial: 1, compact: 1, large: 1 };
  function appliquerLesReglages() {
    if (RANGS[options.rang]) {
      STATE.rank = options.rang;
      racine.getElementById('rank-choices').setAttribute('data-lr-verrou', '');
      racine.querySelector('[data-lr-titre-rang]').setAttribute('data-lr-verrou-titre', '');
    }
    if (FORMATS[options.format]) {
      STATE.sizePreset = options.format;
      racine.getElementById('size-choices').setAttribute('data-lr-verrou', '');
      racine.querySelector('[data-lr-titre-format]').setAttribute('data-lr-verrou-titre', '');
    }
    racine.querySelectorAll('#rank-choices .choice-card').forEach(c => c.classList.toggle('selected', c.dataset.rank === STATE.rank));
    racine.querySelectorAll('#size-choices .choice-card').forEach(c => c.classList.toggle('selected', c.dataset.size === STATE.sizePreset));
    racine.querySelectorAll('.choice-card').forEach(c => {
      c.tabIndex = 0;
      c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); } });
    });
  }

  // ── LES RECORDS, SUR L'APPAREIL ─────────────────────────────────────────
  // Rémy, idées d'amélioration : « garder en mémoire le meilleur étage
  // atteint, le nombre de salles d'initiation terminées et les reliques
  // découvertes ». Sur l'appareil, comme les records de la Traversée.
  const CLE_RECORDS = 'labyrinthe-runique-records';
  const NOMS_RELIQUES = Object.fromEntries(RELIQUES.map(r => [r.id, r.title]));
  function lireRecords() {
    try { return Object.assign({ etage: 0, initiation: 0, reliques: [] }, JSON.parse(lire(CLE_RECORDS) || '{}')); }
    catch (e) { return { etage: 0, initiation: 0, reliques: [] }; }
  }
  function noterRecord(relique) {
    const r = lireRecords();
    r.etage = Math.max(r.etage, STATE.floor);
    if (STATE.sizePreset === 'tutorial') r.initiation = Math.max(r.initiation, Math.min(6, STATE.floor - 1));
    if (relique && !r.reliques.includes(relique)) r.reliques.push(relique);
    ecrire(CLE_RECORDS, JSON.stringify(r));
  }
  function ecrireRecords() {
    const el = racine.getElementById('lr-records');
    if (!el) return;
    const r = lireRecords();
    if (!r.etage) { el.textContent = ''; return; }
    const rel = r.reliques.map(id => NOMS_RELIQUES[id] || id);
    el.textContent = `🏆 Meilleur étage : ${r.etage} · Initiation : ${r.initiation}/6 salles`
      + (r.sansErreur ? ` · Étages sans erreur : ${r.sansErreur}` : '')
      + (rel.length ? ` · Reliques découvertes : ${rel.join(', ')}` : '');
  }

  // ── LES COMMANDES AU DOIGT ──────────────────────────────────────────────
  // La croix tient une touche enfoncée tant qu'on appuie ; le bouton Action
  // fait ce que fait Espace — une tape pour l'action, un appui long pour la
  // frappe tourbillon.
  const TOUCHE_DE = { haut: 'ArrowUp', bas: 'ArrowDown', gauche: 'ArrowLeft', droite: 'ArrowRight' };
  function brancherLeDoigt() {
    racine.querySelectorAll('[data-lr-dir]').forEach(b => {
      const code = TOUCHE_DE[b.dataset.lrDir];
      const lacher = () => { KEYS_DOWN[code] = false; b.classList.remove('lr-appui'); };
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault(); sfx.init();
        try { b.setPointerCapture(e.pointerId); } catch (_) { /* pas grave */ }
        KEYS_DOWN[code] = true; b.classList.add('lr-appui');
      });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => b.addEventListener(t, lacher));
    });
    const act = racine.querySelector('.lr-act');
    if (!act) return;
    act.addEventListener('pointerdown', (e) => {
      e.preventDefault(); sfx.init();
      try { act.setPointerCapture(e.pointerId); } catch (_) { /* pas grave */ }
      act.classList.add('lr-appui');
      if (STATE.paused) return;
      KEYS_DOWN['Space'] = true;
      spaceHoldStart = performance.now();
      spaceTriggered = false;
    });
    const fin = () => {
      act.classList.remove('lr-appui');
      if (!KEYS_DOWN['Space']) return;
      KEYS_DOWN['Space'] = false;
      if (!spaceTriggered && !STATE.paused) performContextualAction();
      spaceHoldStart = 0;
      spaceTriggered = false;
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => act.addEventListener(t, fin));
  }

  // ── SON SCRIPT, DANS L'ORDRE ────────────────────────────────────────────


  /* ==========================================================================
     3. PALETTES VISUELLES 2.5D (5 BIOMES RICHES)
     ========================================================================== */
  const PALETTES = [
    {
      name: 'Temple Solaire',
      bgOuter: '#e5dccb',
      floorA: '#f2eadc',
      floorB: '#ebe1cf',
      floorBorder: '#dfd3be',
      wallTop: '#c8b698',
      wallFront: '#9c896c',
      wallOutline: '#7d6c53',
      detailColor: '#d9c6a3',
      accentGem: '#f59e0b'
    },
    {
      name: 'Ruines Moussuës',
      bgOuter: '#d8e3d4',
      floorA: '#e6ede3',
      floorB: '#dce6d8',
      floorBorder: '#cbd8c5',
      wallTop: '#9cb096',
      wallFront: '#73876e',
      wallOutline: '#566852',
      detailColor: '#65a30d',
      accentGem: '#10b981'
    },
    {
      name: 'Crypte Saphir',
      bgOuter: '#d5dfec',
      floorA: '#e4ecf5',
      floorB: '#dae4f0',
      floorBorder: '#c5d3e3',
      wallTop: '#8fa3bd',
      wallFront: '#647994',
      wallOutline: '#475970',
      detailColor: '#38bdf8',
      accentGem: '#0284c7'
    },
    {
      name: 'Désert d’Ocre',
      bgOuter: '#ebd7c1',
      floorA: '#f6e7d6',
      floorB: '#eedbc6',
      floorBorder: '#dec6ad',
      wallTop: '#d49a6a',
      wallFront: '#ad7144',
      wallOutline: '#85512b',
      detailColor: '#ea580c',
      accentGem: '#f97316'
    },
    {
      name: 'Sanctuaire d’Améthyste',
      bgOuter: '#dfd8e8',
      floorA: '#ede8f2',
      floorB: '#e3dceb',
      floorBorder: '#d2c8de',
      wallTop: '#aba0bd',
      wallFront: '#817594',
      wallOutline: '#625675',
      detailColor: '#a855f7',
      accentGem: '#9333ea'
    }
  ];

  /* ==========================================================================
     3B. FABRIQUE MATHÉMATIQUE & SYNTHÈSE AUDIO WEB AUDIO
     ========================================================================== */
  const MathFactory = {
    randInt(min, max) {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    createKeyPair(rank = 'apprentice', usedValues = new Set()) {
      for (let attempt = 0; attempt < 30; attempt++) {
        let value = 6;
        let expr = '3 + 3';
        let decoyValue = 5;
        let decoyExpr = '2 + 3';

        if (rank === 'apprentice') {
          const mode = this.randInt(0, 2);
          if (mode === 0) {
            const a = this.randInt(2, 9);
            const b = this.randInt(2, 9);
            value = a + b;
            expr = `${a} + ${b}`;
            decoyValue = value + 2;
            decoyExpr = `${a} + ${b + 2}`;
          } else if (mode === 1) {
            const b = this.randInt(2, 7);
            const diff = this.randInt(3, 8);
            const a = b + diff;
            value = diff;
            expr = `${a} − ${b}`;
            decoyValue = diff + 2;
            decoyExpr = `${a + 2} − ${b}`;
          } else {
            const a = this.randInt(2, 6);
            const b = this.randInt(2, 5);
            value = a * b;
            expr = `${a} × ${b}`;
            decoyValue = a + b;
            decoyExpr = `${a} + ${b}`;
          }
        } else if (rank === 'adventurer') {
          const mode = this.randInt(0, 1);
          if (mode === 0) {
            const a = this.randInt(2, 6);
            const b = this.randInt(2, 4);
            const c = this.randInt(2, 4);
            value = a + b * c;
            expr = `${a} + ${b} × ${c}`;
            decoyValue = (a + b) * c;
            decoyExpr = `(${a} + ${b}) × ${c}`;
          } else {
            const a = this.randInt(2, 4);
            const b = this.randInt(2, 5);
            const c = this.randInt(2, 4);
            value = a * (b + c);
            expr = `${a} × (${b} + ${c})`;
            decoyValue = a * b + c;
            decoyExpr = `${a} × ${b} + ${c}`;
          }
        } else {
          const mode = this.randInt(0, 1);
          if (mode === 0) {
            const q = this.randInt(2, 6);
            const d = this.randInt(2, 5);
            const sum = q * d;
            const x = this.randInt(1, sum - 1);
            const y = sum - x;
            value = q;
            expr = `(${x} + ${y}) ÷ ${d}`;
            decoyValue = q + 1;
            decoyExpr = `(${x} + ${y + d}) ÷ ${d}`;
          } else {
            const x = this.randInt(3, 8);
            const y = this.randInt(1, x - 1);
            const m = this.randInt(2, 4);
            value = (x - y) * m;
            expr = `(${x} − ${y}) × ${m}`;
            decoyValue = x - y * m;
            decoyExpr = `${x} − ${y} × ${m}`;
          }
        }

        if (value > 0 && decoyValue !== value && !usedValues.has(value)) {
          return { expr, value, decoyExpr, decoyValue };
        }
      }
      return { expr: '4 + 3', value: 7, decoyExpr: '4 + 2', decoyValue: 6 };
    }
  };

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    init() {
      if (this.muted) return;
      try {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume();
        }
      } catch (_) {}
    }

    tone(freq, dur = 0.12, type = 'sine', gainVal = 0.08, slideTo = null) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
        gain.gain.setValueAtTime(gainVal, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + dur);
      } catch (_) {}
    }

    playPushCrate() { this.tone(140, 0.09, 'triangle', 0.07, 95); }
    playSplashBridge() { this.tone(320, 0.2, 'sine', 0.09, 140); }
    playPickupKey() { this.tone(587, 0.11, 'triangle', 0.08, 880); }
    playBrewStep(done) {
      if (done) {
        this.tone(523, 0.11, 'triangle', 0.08);
        setTimeout(() => this.tone(784, 0.16, 'triangle', 0.09), 90);
      } else {
        this.tone(392, 0.11, 'sine', 0.07, 494);
      }
    }
    playClearCauldron() { this.tone(300, 0.12, 'sine', 0.06, 180); }
    playWrongKey() { this.tone(190, 0.18, 'sawtooth', 0.06, 130); }
    playDoorOpen() {
      this.tone(440, 0.12, 'triangle', 0.08, 660);
      setTimeout(() => this.tone(660, 0.18, 'triangle', 0.08, 880), 90);
    }
    playSwordSwing() { this.tone(420, 0.09, 'sawtooth', 0.06, 160); }
    playEnemyHit() { this.tone(240, 0.1, 'square', 0.06, 110); }
    playDeflect() { this.tone(920, 0.08, 'triangle', 0.08, 1240); }
    playPlayerHurt() { this.tone(160, 0.2, 'sawtooth', 0.09, 80); }
    playPas(sol) {
      const v = 0.9 + Math.random() * 0.2;
      if (sol === 'B') {
        // Planches qui sonnent creux, et l'eau dessous.
        this.tone(170 * v, 0.07, 'triangle', 0.035, 130 * v);
        setTimeout(() => this.tone(520 * v, 0.12, 'sine', 0.012, 300), 40);
      } else if (sol === 'I') {
        this.tone(900 * v, 0.05, 'sine', 0.012, 1300 * v);
      } else {
        this.tone(95 * v, 0.05, 'triangle', 0.03, 70 * v);
      }
    }
    playLevier() { this.tone(260, 0.06, 'square', 0.04, 200); setTimeout(() => this.tone(340, 0.08, 'triangle', 0.05), 60); }
    playHerse(ouverte) { this.tone(ouverte ? 120 : 200, 0.28, 'sawtooth', 0.04, ouverte ? 220 : 90); }
    playAccord() {
      // L'accord doux d'une salle d'initiation franchie : do, mi, sol.
      [523, 659, 784].forEach((f, k) => setTimeout(() => this.tone(f, 0.5, 'sine', 0.045), k * 70));
    }
    playStairs() {
      this.tone(440, 0.12, 'sine', 0.08, 587);
      setTimeout(() => this.tone(659, 0.18, 'sine', 0.08, 880), 100);
    }
  }

  const sfx = new SoundEngine();

  /* ==========================================================================
     4. GÉNÉRATEUR DE NIVEAUX (6 SALLES D'INITIATION + DONJONS ROOM-AND-CORRIDOR)
     ========================================================================== */
  const DungeonGenerator = {
    getTutorialStage(floor, rank) {
      if (floor === 1) {
        const k1 = MathFactory.createKeyPair(rank);
        return {
          width: 11,
          height: 8,
          tutorialTip: 'Salle 1/6 : Prenez la clé correspondant à la porte, puis franchissez l’escalier !',
          rows: [
            '###########',
            '#....#....#',
            '#.P..#..E.#',
            '#....D....#',
            '#..K.#....#',
            '#....#..k.#',
            '#....#....#',
            '###########'
          ],
          keys: [
            { char: 'K', expr: k1.expr, value: k1.value },
            { char: 'k', expr: k1.decoyExpr, value: k1.decoyValue }
          ],
          doors: [
            { char: 'D', target: k1.value, style: 'B' }
          ],
          cauldrons: [],
          enemies: [
            { type: 'blob', x: 8.5, y: 5.5 }
          ]
        };
      }

      if (floor === 2) {
        const k1 = MathFactory.createKeyPair(rank);
        return {
          width: 12,
          height: 8,
          tutorialTip: 'Salle 2/6 : Poussez la caisse dans l’eau pour créer un pont vers la clé !',
          rows: [
            '############',
            '#.....~....#',
            '#.P.C.~..K.#',
            '#.....~....#',
            '#######D####',
            '#..........#',
            '#........E.#',
            '############'
          ],
          keys: [
            { char: 'K', expr: k1.expr, value: k1.value }
          ],
          doors: [
            { char: 'D', target: k1.value, style: 'C' }
          ],
          cauldrons: [],
          enemies: [
            { type: 'archer', x: 4.5, y: 5.5 }
          ]
        };
      }

      if (floor === 3) {
        const a = 4;
        const b = 3;
        const targetVal = a * b;
        return {
          width: 12,
          height: 8,
          tutorialTip: 'Salle 3/6 : Versez les deux clés dans le chaudron (×) avec Espace pour forger 12 !',
          rows: [
            '############',
            '#.P....#...#',
            '#..K...#...#',
            '#...M..D.E.#',
            '#..k...#...#',
            '#......#...#',
            '############'
          ],
          keys: [
            { char: 'K', expr: `${a}`, value: a },
            { char: 'k', expr: `${b}`, value: b }
          ],
          doors: [
            { char: 'D', target: targetVal, style: 'B' }
          ],
          cauldrons: [
            { char: 'M', op: '×' }
          ],
          enemies: [
            { type: 'shield', x: 5.5, y: 2.5 }
          ]
        };
      }

      if (floor === 4) {
        const k1 = MathFactory.createKeyPair(rank);
        const used = new Set([k1.value]);
        const k2 = MathFactory.createKeyPair(rank, used);
        return {
          width: 14,
          height: 8,
          tutorialTip: 'Salle 4/6 : Deux portes runiques gardent la sortie — ouvrez-les dans l’ordre !',
          rows: [
            '##############',
            '#....#...#...#',
            '#.P..D...d.E.#',
            '#..K.#.Q.#...#',
            '#..k.#...#...#',
            '#....#...#...#',
            '##############'
          ],
          keys: [
            { char: 'K', expr: k1.expr, value: k1.value },
            { char: 'k', expr: k1.decoyExpr, value: k1.decoyValue },
            { char: 'Q', expr: k2.expr, value: k2.value }
          ],
          doors: [
            { char: 'D', target: k1.value, style: 'B' },
            { char: 'd', target: k2.value, style: 'C' }
          ],
          cauldrons: [],
          enemies: [
            { type: 'blob', x: 7.5, y: 4.5 }
          ]
        };
      }

      if (floor === 5) {
        const a = MathFactory.randInt(5, 8);
        const b = MathFactory.randInt(4, 7);
        return {
          width: 14,
          height: 9,
          tutorialTip: 'Salle 5/6 : Bâtissez un pont vers la deuxième clé, puis additionnez-les dans le chaudron (+) !',
          rows: [
            '##############',
            '#.....~......#',
            '#.P.C.~..k...#',
            '#.....~......#',
            '#..K..####.###',
            '#..M.....D.E.#',
            '#........#...#',
            '##############'
          ],
          keys: [
            { char: 'K', expr: `${a}`, value: a },
            { char: 'k', expr: `${b}`, value: b }
          ],
          doors: [
            { char: 'D', target: a + b, style: 'B' }
          ],
          cauldrons: [
            { char: 'M', op: '+' }
          ],
          enemies: [
            { type: 'archer', x: 10.5, y: 3.5 }
          ]
        };
      }

      // Salle 6/6 : Patinoire de glace + Chaudron de soustraction (−)
      const big = MathFactory.randInt(13, 18);
      const sub = MathFactory.randInt(4, 7);
      return {
        width: 15,
        height: 9,
        tutorialTip: 'Salle 6/6 : Poussez la caisse sur la glace pour qu’elle glisse jusqu’à l’eau, puis utilisez le chaudron (−) !',
        rows: [
          '###############',
          '#......III~...#',
          '#.P..C.III~.k.#',
          '#......III~...#',
          '#..K...####.###',
          '#...M.....D.E.#',
          '#.........#...#',
          '###############'
        ],
        keys: [
          { char: 'K', expr: `${big}`, value: big },
          { char: 'k', expr: `${sub}`, value: sub }
        ],
        doors: [
          { char: 'D', target: big - sub, style: 'C' }
        ],
        cauldrons: [
          { char: 'M', op: '−' }
        ],
        enemies: [
          { type: 'shield', x: 6.5, y: 5.5 }
        ]
      };
    },

    generate(floor, rank = 'apprentice', sizePreset = 'tutorial') {
      if (sizePreset === 'tutorial' && floor <= 6) {
        return this.getTutorialStage(floor, rank);
      }

      const plan = sallesDuDonjon(sizePreset === 'large' ? 5 : 4);
      const W = plan.W;
      const H = plan.H;
      const grid = Array.from({ length: H }, () => Array(W).fill('#'));
      const rooms = plan.rooms;
      for (const r of rooms) {
        for (let y = r.y; y < r.y + r.h; y++) {
          for (let x = r.x; x < r.x + r.w; x++) grid[y][x] = '.';
        }
      }

      const usedValues = new Set();
      const keys = [];
      const doors = [];
      const cauldrons = [];
      const enemies = [];

      // Joueur dans la première salle
      const r0 = rooms[0];
      grid[r0.cy][r0.x + 1] = 'P';

      // Escalier dans la dernière salle
      const rLast = rooms[rooms.length - 1];
      grid[rLast.cy][rLast.x + rLast.w - 2] = 'E';

      // DOUZE LETTRES ET NON HUIT : une recette à trois clés en ajoute une, et
      // un Grand Donjon en demandait alors neuf. La neuvième reprenait le « K »
      // de la première salle, et la carte des clés en perdait une.
      const keyChars = ['K', 'k', 'Q', 'q', 'J', 'j', 'V', 'v', 'Y', 'y', 'W', 'w'];
      const doorChars = ['D', 'd', 'G', 'g'];
      let kIdx = 0;
      let dIdx = 0;

      // Relier chaque salle à la suivante par un couloir fermé par une porte runique
      for (let i = 0; i < rooms.length - 1; i++) {
        const curr = rooms[i];
        const next = rooms[i + 1];
        const doorX = next.x - 1;
        const doorY = curr.cy;

        // Ouvrir le passage entre curr et doorX
        for (let x = curr.x + curr.w; x <= doorX; x++) {
          grid[doorY][x] = '.';
        }

        const doorChar = doorChars[dIdx++ % doorChars.length];
        grid[doorY][doorX] = doorChar;

        // Une salle sur deux utilise un chaudron alchimique pour forger la clé
        const useCauldron = (i === 1 && rooms.length >= 4);
        // ET UNE RECETTE À TROIS CLÉS dans la salle suivante (idées de Rémy :
        // « (a + b) × c »). À l'Apprenti, a + b + c : les priorités viennent
        // au rang suivant.
        const useRecette = (i === 2 && rooms.length >= 4 && curr.h >= 5);
        if (useRecette) {
          const a = MathFactory.randInt(2, 6);
          const b = MathFactory.randInt(2, 5);
          const c = MathFactory.randInt(2, 4);
          const ops = rank === 'apprentice' ? ['+', '+'] : ['+', '×'];
          const targetVal = ops[1] === '×' ? (a + b) * c : a + b + c;
          usedValues.add(targetVal);
          const c1 = keyChars[kIdx++ % keyChars.length];
          const c2 = keyChars[kIdx++ % keyChars.length];
          const c3 = keyChars[kIdx++ % keyChars.length];
          grid[curr.y + 1][curr.x + 1] = c1;
          grid[curr.y + curr.h - 2][curr.x + 1] = c2;
          grid[curr.y + 1][curr.x + curr.w - 2] = c3;
          grid[curr.cy][curr.cx] = 'R';
          keys.push({ char: c1, expr: `${a}`, value: a });
          keys.push({ char: c2, expr: `${b}`, value: b });
          keys.push({ char: c3, expr: `${c}`, value: c });
          cauldrons.push({ char: 'R', ops });
          doors.push({ char: doorChar, target: targetVal, style: i % 2 === 0 ? 'B' : 'C' });
        } else if (useCauldron) {
          const a = MathFactory.randInt(2, 5);
          const b = MathFactory.randInt(2, 4);
          const targetVal = a * b;
          usedValues.add(targetVal);

          const c1 = keyChars[kIdx++ % keyChars.length];
          const c2 = keyChars[kIdx++ % keyChars.length];
          grid[curr.y + 1][curr.x + 1] = c1;
          grid[curr.y + curr.h - 2][curr.x + 1] = c2;
          grid[curr.cy][curr.cx] = 'M';

          keys.push({ char: c1, expr: `${a}`, value: a });
          keys.push({ char: c2, expr: `${b}`, value: b });
          cauldrons.push({ char: 'M', op: '×' });
          doors.push({ char: doorChar, target: targetVal, style: i % 2 === 0 ? 'B' : 'C' });
        } else {
          const pair = MathFactory.createKeyPair(rank, usedValues);
          usedValues.add(pair.value);

          const cGood = keyChars[kIdx++ % keyChars.length];
          grid[curr.y + 1][curr.x + 1] = cGood;
          keys.push({ char: cGood, expr: pair.expr, value: pair.value });

          // Ajouter une clé leurre dans un coin spacieux
          if (curr.h >= 5) {
            const cDecoy = keyChars[kIdx++ % keyChars.length];
            grid[curr.y + curr.h - 2][curr.x + 1] = cDecoy;
            keys.push({ char: cDecoy, expr: pair.decoyExpr, value: pair.decoyValue });
          }

          doors.push({ char: doorChar, target: pair.value, style: i % 2 === 0 ? 'B' : 'C' });
        }

        // Ajouter un ennemi varié dans les salles intermédiaires. DEUX NOUVEAUX
        // (idées de Rémy) : le Gardien runique, qui tourne autour de la clé
        // de la salle et charge quand on approche ; le Sapeur, qui fend une
        // caisse si on le laisse faire.
        if (i >= 1) {
          const pool = ['blob', 'guardian', 'archer', 'shield', 'sapper', 'wisp', 'golem', 'inverter'];
          const eType = pool[(floor + i) % pool.length];
          if (eType === 'guardian') {
            const ax = curr.x + 1.5;
            const ay = curr.y + 1.5;
            enemies.push({ type: 'guardian', x: ax + 1.2, y: ay + 1, ax, ay });
          } else if (eType === 'sapper') {
            // Sa caisse, dans le coin bas-droit — JAMAIS sur la rangée du
            // couloir (cy), où elle pourrait boucher le passage vers la porte.
            const kx = curr.x + curr.w - 2;
            const ky = curr.y + curr.h - 2;
            if (ky !== curr.cy && grid[ky][kx] === '.') grid[ky][kx] = 'C';
            enemies.push({ type: 'sapper', x: curr.cx + 0.5, y: curr.y + 1.5 });
          } else {
            enemies.push({
              type: eType,
              x: curr.cx + 0.5,
              y: curr.y + 1.5
            });
          }
        }

        // UNE FLAQUE DE GLACE une salle sur trois, au milieu de la rangée du
        // couloir : sans elle, le Pas de Plume, offert après l'initiation, ne
        // servirait jamais (le générateur ne posait de glace nulle part).
        if (i >= 1 && (floor + i) % 3 === 0 && !useRecette && !useCauldron) {
          for (let y = curr.cy + 1; y <= curr.cy + 2 && y < curr.y + curr.h - 2; y++) {
            for (let x = curr.x + 1; x <= curr.x + 2; x++) {
              if (grid[y][x] === '.') grid[y][x] = 'I';
            }
          }
        }
      }

      // Ajouter une caisse et une petite mare décorative / pont dans la salle 1
      if (r0.w >= 4 && r0.h >= 6) {
        grid[r0.y + r0.h - 2][r0.x + r0.w - 2] = 'C';
      }

      // LA HERSE DE LA PREMIÈRE SALLE. Rémy : « des dalles à maintenir
      // appuyées avec une caisse (pour libérer l'accès à une clé ou ouvrir
      // une herse) » et des « leviers runiques ». La bonne clé est en haut de
      // la salle, derrière une herse sur toute la largeur. Étage impair : un
      // levier. Étage pair : une dalle, juste au-dessus de la caisse — on
      // passe dessous et l'on pousse vers le haut. Une fausse poussée se
      // rattrape par « Annuler », ou en tenant soi-même la dalle un instant.
      if (r0.w >= 4 && r0.h >= 8) {
        for (let x = r0.x; x < r0.x + r0.w; x++) grid[r0.y + 2][x] = 'H';
        if (floor % 2 === 1) grid[r0.y + r0.h - 3][r0.x + r0.w - 1] = 'L';
        else grid[r0.y + r0.h - 3][r0.x + r0.w - 2] = 'O';
        // UNE CLÉ JOKER, RARE : un étage sur trois, derrière la herse.
        if (floor % 3 === 0) {
          grid[r0.y][r0.x + r0.w - 1] = 'Z';
          keys.push({ char: 'Z', expr: '★ Joker', value: JOKER });
        }
      }

      return {
        width: W,
        height: H,
        rows: grid.map(r => r.join('')),
        keys,
        doors,
        cauldrons,
        enemies
      };
    }
  };

  /* ==========================================================================
     5. ÉTAT GLOBAL DU JEU
     ========================================================================== */
  const STATE = {
    floor: 1,
    rank: 'apprentice',
    sizePreset: 'tutorial',
    palette: PALETTES[0],
    grid: [],
    player: null,
    keys: [],
    doors: [],
    crates: [],
    cauldrons: [],
    chests: [],
    enemies: [],
    projectiles: [],
    particles: [],
    floatingTexts: [],
    exitPos: null,
    time: 0,
    shakeTime: 0,
    paused: true,
    editorMode: false,
    editorTool: '.',
    relics: new Set(),
    undoStack: []
  };

  const canvas = racine.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const KEYS_DOWN = {};
  let spaceHoldStart = 0;
  let spaceTriggered = false;
  let bannerTimeout = null;
  let cratePushHint = null;

  function showBanner(text, type = 'info', duration = 2600) {
    const el = racine.getElementById('banner-msg');
    if (!el) return;
    el.textContent = text;
    el.className = 'visible ' + (type === 'success' ? 'success' : type === 'error' ? 'error' : '');
    if (bannerTimeout) clearTimeout(bannerTimeout);
    bannerTimeout = setTimeout(() => {
      el.classList.remove('visible');
    }, duration);
  }

  function spawnParticles(wx, wy, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1 + Math.random() * 2.6;
      STATE.particles.push({
        x: wx,
        y: wy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.35 + Math.random() * 0.3,
        maxLife: 0.65,
        color,
        size: 2.5 + Math.random() * 2.5
      });
    }
  }

  function addFloatingText(wx, wy, text, color = '#2d261e') {
    STATE.floatingTexts.push({
      x: wx,
      y: wy,
      text,
      color,
      life: 1.15
    });
  }

  /* ==========================================================================
     6. CHARGEMENT D'UN NIVEAU & HISTORIQUE D'ANNULATION
     ========================================================================== */
  function loadLevelData(lvl, keepHp = true) {
    STATE.palette = PALETTES[(STATE.floor - 1) % PALETTES.length];
    const H = lvl.rows.length;
    const W = lvl.rows[0].length;
    STATE.grid = Array.from({ length: H }, () => Array(W).fill('.'));

    const prevHp = keepHp && STATE.player ? STATE.player.hp : 4 + (STATE.relics.has('heart') ? 1 : 0);
    const maxHp = 4 + (STATE.relics.has('heart') ? 1 : 0);

    STATE.player = {
      x: 2.5,
      y: 2.5,
      hp: Math.min(maxHp, prevHp),
      maxHp,
      facingAngle: 0,
      isMoving: false,
      heldKey: null,
      swingTimer: 0,
      swingCooldown: 0,
      isWhirlwind: false,
      invulnTimer: 0,
      invertTimer: 0,
      pushCooldown: 0
    };

    STATE.keys = [];
    STATE.doors = [];
    STATE.crates = [];
    STATE.cauldrons = [];
    STATE.chests = [];
    STATE.enemies = [];
    STATE.projectiles = [];
    STATE.particles = [];
    STATE.floatingTexts = [];
    STATE.undoStack = [];
    STATE.indiceUtilise = false;
    STATE.herses = [];
    STATE.dalles = [];
    STATE.leviers = [];
    STATE.herseOuverte = false;
    // LE DÉFI « SANS ERREUR ». Rémy : « un petit bonus si l'étage est terminé
    // sans toucher de mauvaise porte ni perdre de cœur ».
    STATE.fautesEtage = 0;
    STATE.coeursPerdusEtage = 0;
    STATE.exitPos = { x: W - 3, y: Math.floor(H / 2) };

    const keyMap = new Map((lvl.keys || []).map(k => [k.char, k]));
    const doorMap = new Map((lvl.doors || []).map(d => [d.char, d]));
    const caulMap = new Map((lvl.cauldrons || []).map(c => [c.char, c]));

    let keyIdCounter = 1;
    for (let y = 0; y < H; y++) {
      const row = lvl.rows[y];
      for (let x = 0; x < W; x++) {
        const ch = row[x] || '#';
        if (ch === '#' || ch === '~' || ch === 'I' || ch === 'B') {
          STATE.grid[y][x] = ch;
        } else if (ch === 'P') {
          STATE.player.x = x + 0.5;
          STATE.player.y = y + 0.5;
          STATE.grid[y][x] = '.';
        } else if (ch === 'E') {
          STATE.exitPos = { x, y };
          STATE.grid[y][x] = 'E';
        } else if (ch === 'H') {
          STATE.herses.push({ x, y });
          STATE.grid[y][x] = '.';
        } else if (ch === 'O') {
          STATE.dalles.push({ x, y });
          STATE.grid[y][x] = '.';
        } else if (ch === 'L') {
          STATE.leviers.push({ x, y, actif: false });
          STATE.grid[y][x] = '.';
        } else if (ch === 'C') {
          STATE.crates.push({ x, y, rx: x, ry: y, x0: x, y0: y, sunk: false, sliding: false, felure: 0 });
          STATE.grid[y][x] = '.';
        } else if (keyMap.has(ch)) {
          const kd = keyMap.get(ch);
          STATE.keys.push({
            id: keyIdCounter++,
            x,
            y,
            expr: kd.expr,
            value: kd.value,
            collected: false
          });
          STATE.grid[y][x] = '.';
        } else if (doorMap.has(ch)) {
          const dd = doorMap.get(ch);
          STATE.doors.push({
            x,
            y,
            target: dd.target,
            style: dd.style || 'B',
            opened: false
          });
          STATE.grid[y][x] = '.';
        } else if (caulMap.has(ch)) {
          const cd = caulMap.get(ch);
          // UNE RECETTE À TROIS CLÉS porte deux opérations : (a + b) × c.
          const ops = cd.ops && cd.ops.length ? cd.ops : [cd.op || '+'];
          STATE.cauldrons.push({
            x,
            y,
            ops,
            op: ops.length > 1 ? `(□ ${ops[0]} □) ${ops[1]} □` : ops[0],
            ingredients: [],
            brewedKey: null
          });
          STATE.grid[y][x] = '.';
        } else {
          STATE.grid[y][x] = '.';
        }
      }
    }

    for (const en of (lvl.enemies || [])) {
      const maxHpEn = en.type === 'golem' || en.type === 'guardian' ? 3 : en.type === 'blob' ? 1 : 2;
      STATE.enemies.push({
        type: en.type || 'blob',
        x: en.x,
        y: en.y,
        hp: maxHpEn,
        maxHp: maxHpEn,
        vx: 0,
        vy: 0,
        facing: Math.PI,
        aiTimer: 1 + Math.random(),
        hurtTimer: 0,
        ax: en.ax ?? en.x,
        ay: en.ay ?? en.y,
        mode: 'patrouille',
        modeT: 0,
        recharge: 1,
        travail: 0
      });
    }

    updateHUD();
  }

  function saveUndoSnapshot() {
    if (!STATE.player) return;
    STATE.undoStack.push({
      grid: STATE.grid.map(r => [...r]),
      player: {
        x: STATE.player.x,
        y: STATE.player.y,
        heldKey: STATE.player.heldKey ? { ...STATE.player.heldKey } : null
      },
      crates: STATE.crates.map(c => ({ ...c })),
      keys: STATE.keys.map(k => ({ ...k })),
      cauldrons: STATE.cauldrons.map(c => ({
        ...c,
        ingredients: c.ingredients.map(i => ({ ...i })),
        brewedKey: c.brewedKey ? { ...c.brewedKey } : null
      }))
    });
    if (STATE.undoStack.length > 25) STATE.undoStack.shift();
  }

  function undoLastAction() {
    const snap = STATE.undoStack.pop();
    if (!snap) {
      showBanner('Rien à annuler.', 'info', 1400);
      return;
    }
    STATE.grid = snap.grid;
    STATE.player.x = snap.player.x;
    STATE.player.y = snap.player.y;
    STATE.player.heldKey = snap.player.heldKey;
    STATE.crates = snap.crates;
    STATE.keys = snap.keys;
    STATE.cauldrons = snap.cauldrons;
    updateHUD();
    showBanner('Dernière action annulée !', 'info', 1500);
  }

  /* ==========================================================================
     7. COLLISIONS & POUSSÉE DE CAISSES
     ========================================================================== */
  function herseFermeeEn(gx, gy) {
    return !STATE.herseOuverte && (STATE.herses || []).some(h => h.x === gx && h.y === gy);
  }

  function isCellFreeForCrate(gx, gy) {
    if (gy < 0 || gy >= STATE.grid.length || gx < 0 || gx >= STATE.grid[0].length) return false;
    const cell = STATE.grid[gy][gx];
    if (cell === '#' || cell === 'E') return false;
    if (herseFermeeEn(gx, gy)) return false;
    if (STATE.doors.some(d => !d.opened && d.x === gx && d.y === gy)) return false;
    if (STATE.cauldrons.some(c => c.x === gx && c.y === gy)) return false;
    if (STATE.crates.some(c => !c.sunk && c.x === gx && c.y === gy)) return false;
    return true;
  }

  function canPlayerOccupy(wx, wy, radius = 0.28) {
    const samples = [
      [wx - radius, wy - radius],
      [wx + radius, wy - radius],
      [wx - radius, wy + radius],
      [wx + radius, wy + radius]
    ];
    for (const [sx, sy] of samples) {
      const gx = Math.floor(sx);
      const gy = Math.floor(sy);
      if (gy < 0 || gy >= STATE.grid.length || gx < 0 || gx >= STATE.grid[0].length) return false;
      const cell = STATE.grid[gy][gx];
      if (cell === '#' || cell === '~') return false;
      if (herseFermeeEn(gx, gy)) return false;
      if (STATE.doors.some(d => !d.opened && d.x === gx && d.y === gy)) return false;
      if (STATE.cauldrons.some(c => c.x === gx && c.y === gy)) return false;
      if (STATE.crates.some(c => !c.sunk && c.x === gx && c.y === gy)) return false;
    }
    return true;
  }

  function tryPushCrateAt(gx, gy, dx, dy) {
    const crate = STATE.crates.find(c => !c.sunk && c.x === gx && c.y === gy);
    if (!crate) return false;
    const destX = gx + dx;
    const destY = gy + dy;
    if (!isCellFreeForCrate(destX, destY)) return false;

    saveUndoSnapshot();
    crate.x = destX;
    crate.y = destY;
    crate.pushAnim = 1.0;
    sfx.playPushCrate();
    spawnParticles(gx + 0.5, gy + 0.5, '#b45309', 8);

    if (STATE.grid[destY][destX] === '~') {
      STATE.grid[destY][destX] = 'B';
      crate.sunk = true;
      sfx.playSplashBridge();
      spawnParticles(destX + 0.5, destY + 0.5, '#38bdf8', 22);
      spawnParticles(destX + 0.5, destY + 0.5, '#e0f2fe', 10);
      addFloatingText(destX + 0.5, destY - 0.2, 'Pont bâti !', '#0284c7');
    } else if (STATE.grid[destY][destX] === 'I') {
      crate.sliding = true;
      crate.slideDx = dx;
      crate.slideDy = dy;
    }
    return true;
  }

  /* ==========================================================================
     8. INTERACTIONS CONTEXTUELLES (CLÉS, CHAUDRONS, ÉPÉE, INDICE)
     ========================================================================== */
  function findNearbyGroundKey(radius = 1.2) {
    const p = STATE.player;
    if (!p) return null;
    let best = null;
    let bestDist = radius;
    for (const key of STATE.keys) {
      if (key.collected) continue;
      const d = Math.hypot(key.x + 0.5 - p.x, key.y + 0.5 - p.y);
      if (d <= bestDist) {
        bestDist = d;
        best = key;
      }
    }
    return best;
  }

  function dropOrSwapKey() {
    const p = STATE.player;
    if (!p) return;
    const nearKey = findNearbyGroundKey(1.2);

    if (nearKey) {
      saveUndoSnapshot();
      nearKey.collected = true;
      const picked = { id: nearKey.id, expr: nearKey.expr, value: nearKey.value };
      if (p.heldKey) {
        STATE.keys.push({
          id: p.heldKey.id || Date.now(),
          x: nearKey.x,
          y: nearKey.y,
          expr: p.heldKey.expr,
          value: p.heldKey.value,
          collected: false
        });
        addFloatingText(nearKey.x + 0.5, nearKey.y - 0.25, `Échangée : ${picked.expr}`, '#059669');
      } else {
        addFloatingText(nearKey.x + 0.5, nearKey.y - 0.25, `Clé : ${picked.expr}`, '#b26217');
      }
      p.heldKey = picked;
      sfx.playPickupKey();
      spawnParticles(nearKey.x + 0.5, nearKey.y + 0.5, '#f6c453', 12);
      updateHUD();
      return;
    }

    if (p.heldKey) {
      const gx = Math.floor(p.x);
      const gy = Math.floor(p.y);
      const cell = STATE.grid[gy]?.[gx];
      if (!cell || cell === '#' || cell === '~' || cell === 'E') {
        showBanner('Impossible de poser la clé ici.', 'error', 1600);
        return;
      }
      saveUndoSnapshot();
      const dropped = p.heldKey;
      p.heldKey = null;
      STATE.keys.push({
        id: dropped.id || Date.now(),
        x: gx,
        y: gy,
        expr: dropped.expr,
        value: dropped.value,
        collected: false
      });
      sfx.playPickupKey();
      spawnParticles(gx + 0.5, gy + 0.5, '#f6c453', 10);
      addFloatingText(gx + 0.5, gy - 0.2, `Posée : ${dropped.expr}`, '#b26217');
      updateHUD();
    }
  }

  function findNearbyCauldron(radius = 1.55) {
    const p = STATE.player;
    if (!p) return null;
    let best = null;
    let bestDist = radius;
    for (const caul of STATE.cauldrons) {
      const d = Math.hypot(caul.x + 0.5 - p.x, caul.y + 0.5 - p.y);
      if (d <= bestDist) {
        bestDist = d;
        best = caul;
      }
    }
    return best;
  }

  function interactWithCauldron(caul) {
    const p = STATE.player;
    if (!p || !caul) return;

    // 1. Récupérer une clé déjà brassée
    if (caul.brewedKey) {
      saveUndoSnapshot();
      const crafted = caul.brewedKey;
      caul.brewedKey = null;
      caul.ingredients = [];
      if (p.heldKey) {
        STATE.keys.push({
          id: p.heldKey.id || Date.now(),
          x: Math.floor(p.x),
          y: Math.floor(p.y),
          expr: p.heldKey.expr,
          value: p.heldKey.value,
          collected: false
        });
      }
      p.heldKey = crafted;
      sfx.playPickupKey();
      spawnParticles(caul.x + 0.5, caul.y + 0.5, '#34d399', 16);
      addFloatingText(caul.x + 0.5, caul.y - 0.3, `Clé brassée : ${crafted.value}`, '#059669');
      showBanner(`Clé ${crafted.value} récupérée !`, 'success', 2000);
      updateHUD();
      return;
    }

    // 2. Reprendre directement le 1er ingrédient déposé si le joueur a les mains vides
    if (!p.heldKey && caul.ingredients.length > 0) {
      saveUndoSnapshot();
      const retrieved = caul.ingredients.pop();
      p.heldKey = {
        id: Date.now(),
        expr: retrieved.expr,
        value: retrieved.value
      };
      sfx.playPickupKey();
      spawnParticles(caul.x + 0.5, caul.y + 0.5, '#f6c453', 12);
      addFloatingText(caul.x + 0.5, caul.y - 0.3, `Reprise : ${retrieved.expr}`, '#b26217');
      showBanner(`Clé ${retrieved.expr} récupérée du chaudron !`, 'info', 2000);
      updateHUD();
      return;
    }

    if (!p.heldKey) {
      showBanner('Portez une clé pour l’ajouter au chaudron.', 'info', 1800);
      return;
    }
    if (p.heldKey.value === JOKER) {
      showBanner('La clé joker ne se verse pas : elle ouvre une porte telle quelle.', 'info', 2400);
      return;
    }

    // ── LA RECETTE, D'UNE À TROIS CLÉS ───────────────────────────────────
    // Sa page versait deux clés et calculait « a op b ». Une recette à trois
    // clés (Rémy, idées d'amélioration : « des chaudrons qui demandent 3 clés
    // (ex. (a + b) × c) ») calcule de gauche à droite, une opération par clé
    // versée : (a + b) d'abord, puis × c. Tant qu'il manque une clé, le
    // chaudron montre où l'on en est.
    const ops = caul.ops || [caul.op];
    const appliquer = (x, op, y) => {
      if (op === '+') return x + y;
      if (op === '−' || op === '-') return x - y;
      if (op === '×' || op === '*') return x * y;
      if (op === '÷' || op === '/') return (y !== 0 && x % y === 0) ? x / y : null;
      return null;
    };
    const valeurs = [...caul.ingredients.map(g => g.value), p.heldKey.value];
    let res = valeurs[0];
    for (let k = 1; k < valeurs.length; k++) {
      const op = ops[k - 1];
      const suivant = appliquer(res, op, valeurs[k]);
      if (suivant === null) {
        sfx.playWrongKey();
        showBanner(op === '÷' ? `Division impossible : ${res} n'est pas divisible par ${valeurs[k]}.` : `Opération impossible.`, 'error', 2400);
        return;
      }
      res = suivant;
    }
    if (res <= 0) {
      sfx.playWrongKey();
      showBanner(`Résultat invalide (${ecrireRecette(ops, valeurs)} = ${String(res).replace('-', '−')}).`, 'error', 2400);
      return;
    }

    saveUndoSnapshot();
    const versee = { expr: p.heldKey.expr, value: p.heldKey.value };
    p.heldKey = null;
    caul.ingredients.push(versee);

    if (caul.ingredients.length < ops.length + 1) {
      sfx.playBrewStep(false);
      spawnParticles(caul.x + 0.5, caul.y + 0.5, '#f59e0b', 12);
      addFloatingText(caul.x + 0.5, caul.y - 0.3, ecrireRecette(ops, caul.ingredients.map(g => g.value)), '#d97706');
      updateHUD();
      return;
    }

    caul.brewedKey = {
      id: Date.now(),
      expr: `${res}`,
      value: res,
      sourceIngredients: caul.ingredients.map(g => ({ ...g })),
      brassee: true
    };
    sfx.playBrewStep(true);
    spawnParticles(caul.x + 0.5, caul.y + 0.5, '#34d399', 20);
    addFloatingText(caul.x + 0.5, caul.y - 0.35, `${ecrireRecette(ops, caul.ingredients.map(g => g.value))} = ${res} !`, '#10b981');
    showBanner(`Potion réussie ! Appuyez sur Espace pour prendre la clé ${res}.`, 'success', 2400);
    updateHUD();
  }

  function clearNearestCauldron() {
    const caul = findNearbyCauldron(1.8);
    if (!caul || (caul.ingredients.length === 0 && !caul.brewedKey)) return;

    // Si le joueur a les mains vides et qu'un seul ingrédient est dans le chaudron, le rendre directement en main
    if (STATE.player && !STATE.player.heldKey && !caul.brewedKey && caul.ingredients.length === 1) {
      interactWithCauldron(caul);
      return;
    }

    saveUndoSnapshot();
    const toRestore = caul.brewedKey && caul.brewedKey.sourceIngredients
      ? caul.brewedKey.sourceIngredients
      : caul.ingredients;

    const offsets = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1]];
    let idx = 0;
    for (const ing of toRestore) {
      let placed = false;
      while (idx < offsets.length) {
        const tx = caul.x + offsets[idx][0];
        const ty = caul.y + offsets[idx][1];
        idx++;
        const cell = STATE.grid[ty]?.[tx];
        if (cell && cell !== '#' && cell !== '~' && cell !== 'E') {
          STATE.keys.push({
            id: Date.now() + idx,
            x: tx,
            y: ty,
            expr: ing.expr,
            value: ing.value,
            collected: false
          });
          placed = true;
          break;
        }
      }
      if (!placed) {
        STATE.keys.push({
          id: Date.now() + Math.random(),
          x: Math.floor(STATE.player.x),
          y: Math.floor(STATE.player.y),
          expr: ing.expr,
          value: ing.value,
          collected: false
        });
      }
    }

    caul.ingredients = [];
    caul.brewedKey = null;
    sfx.playClearCauldron();
    spawnParticles(caul.x + 0.5, caul.y + 0.5, '#94a3b8', 12);
    showBanner('Chaudron vidé : clés restituées au sol.', 'info', 1800);
    updateHUD();
  }

  function damageEnemy(en, dmg, attackAngle = null) {
    // Le Scarabée Bouclier bloque les attaques frontales : il faut le contourner
    if (en.type === 'shield' && attackAngle !== null) {
      const hitFromDir = attackAngle + Math.PI;
      const diff = Math.abs(Math.atan2(Math.sin(hitFromDir - en.facing), Math.cos(hitFromDir - en.facing)));
      if (diff < 1.05) {
        sfx.playDeflect();
        spawnParticles(en.x + Math.cos(en.facing) * 0.35, en.y + Math.sin(en.facing) * 0.35, '#fbbf24', 10);
        addFloatingText(en.x, en.y - 0.4, 'Bouclier ! Contournez-le', '#d97706');
        return;
      }
    }

    en.hp -= dmg;
    // UN COUP SE SENT. Rémy : « un petit recul visuel et un flash blanc plus
    // marqué sur les ennemis touchés, avec des combos légers ». Recul 3,2 →
    // 4,8, flash 0,22 → 0,3 s (et un anneau blanc au dessin), et un arrêt de
    // 60 ms de toute la scène : c'est lui qui fait « sentir » l'impact.
    en.hurtTimer = 0.3;
    en.vx = Math.cos(attackAngle ?? STATE.player.facingAngle) * 4.8;
    en.vy = Math.sin(attackAngle ?? STATE.player.facingAngle) * 4.8;
    if (en.mode === 'charge' || en.mode === 'prepare') { en.mode = 'souffle'; en.modeT = 0.9; }
    STATE.arret = 0.06;
    STATE.combo = STATE.time - (STATE.dernierCoup ?? -9) < 1.1 ? (STATE.combo || 1) + 1 : 1;
    STATE.dernierCoup = STATE.time;
    if (STATE.combo >= 2) addFloatingText(STATE.player.x, STATE.player.y - 0.75, `Combo ×${STATE.combo}`, '#7c3aed');
    sfx.playEnemyHit();
    spawnParticles(en.x, en.y, '#ef4444', 12);
    addFloatingText(en.x, en.y - 0.35, `−${dmg}`, '#dc2626');
    if (en.hp <= 0) {
      spawnParticles(en.x, en.y, '#f59e0b', 20);
    }
  }

  function performSwordAttack(isWhirlwind = false) {
    const p = STATE.player;
    if (!p || p.swingCooldown > 0) return;

    p.swingTimer = isWhirlwind ? 0.32 : 0.22;
    p.swingCooldown = isWhirlwind ? 0.42 : 0.28;
    p.isWhirlwind = isWhirlwind;
    sfx.playSwordSwing();

    const reach = (isWhirlwind ? 1.85 : 1.55) + (STATE.relics.has('blade') ? 0.35 : 0);
    const dmg = isWhirlwind ? 2 : 1;

    for (const pr of STATE.projectiles) {
      if (pr.fromPlayer) continue;
      if (Math.hypot(pr.x - p.x, pr.y - p.y) <= reach + 0.35) {
        pr.fromPlayer = true;
        pr.vx = -pr.vx * 1.45;
        pr.vy = -pr.vy * 1.45;
        sfx.playDeflect();
        spawnParticles(pr.x, pr.y, '#38bdf8', 12);
        addFloatingText(pr.x, pr.y - 0.3, 'Parade !', '#0284c7');
      }
    }

    for (const en of STATE.enemies) {
      if (en.hp <= 0) continue;
      const dx = en.x - p.x;
      const dy = en.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= reach) {
        const atkAng = Math.atan2(dy, dx);
        const angDiff = Math.abs(Math.atan2(Math.sin(atkAng - p.facingAngle), Math.cos(atkAng - p.facingAngle)));
        if (isWhirlwind || angDiff <= Math.PI * 0.65 || dist < 0.8) {
          damageEnemy(en, dmg, isWhirlwind ? atkAng : p.facingAngle);
        }
      }
    }
  }

  function performContextualAction() {
    const p = STATE.player;
    if (!p || STATE.paused) return;

    // 0. Un levier tout proche : on l'abaisse, ou on le relève.
    const levier = (STATE.leviers || []).find(l => Math.hypot(l.x + 0.5 - p.x, l.y + 0.5 - p.y) < 1.15);
    if (levier) {
      levier.actif = !levier.actif;
      sfx.playLevier();
      spawnParticles(levier.x + 0.5, levier.y + 0.5, '#facc15', 10);
      addFloatingText(levier.x + 0.5, levier.y - 0.3, levier.actif ? 'Levier abaissé' : 'Levier relevé', '#a16207');
      return;
    }

    // 1. Priorité au chaudron tout proche si on peut y verser ou en reprendre une clé
    const caul = findNearbyCauldron(1.55);
    if (caul && (caul.brewedKey || p.heldKey || caul.ingredients.length > 0)) {
      interactWithCauldron(caul);
      return;
    }

    const enemyNear = STATE.enemies.some(en => en.hp > 0 && Math.hypot(en.x - p.x, en.y - p.y) < 1.95);
    const projectileNear = STATE.projectiles.some(pr => !pr.fromPlayer && Math.hypot(pr.x - p.x, pr.y - p.y) < 2.1);

    if (enemyNear || projectileNear) {
      performSwordAttack(false);
      return;
    }

    const nearKey = findNearbyGroundKey(1.2);
    if (nearKey) {
      dropOrSwapKey();
      return;
    }

    const frontX = Math.floor(p.x + Math.cos(p.facingAngle) * 0.75);
    const frontY = Math.floor(p.y + Math.sin(p.facingAngle) * 0.75);
    const facingDoor = STATE.doors.some(d => !d.opened && d.x === frontX && d.y === frontY);
    if (p.heldKey && !facingDoor) {
      dropOrSwapKey();
      return;
    }

    performSwordAttack(false);
  }

  function triggerHintTrail() {
    const p = STATE.player;
    if (!p) return;
    STATE.indiceUtilise = true;
    let target = null;

    if (p.heldKey) {
      const matchingDoor = STATE.doors.find(d => !d.opened && d.target === p.heldKey.value);
      if (matchingDoor) target = { x: matchingDoor.x + 0.5, y: matchingDoor.y + 0.5, label: `Porte ${matchingDoor.target}` };
    }
    if (!target) {
      const readyCaul = STATE.cauldrons.find(c => c.brewedKey);
      if (readyCaul) target = { x: readyCaul.x + 0.5, y: readyCaul.y + 0.5, label: 'Chaudron prêt' };
    }
    if (!target) {
      const freeKey = STATE.keys.find(k => !k.collected);
      if (freeKey) target = { x: freeKey.x + 0.5, y: freeKey.y + 0.5, label: `Clé ${freeKey.expr}` };
    }
    if (!target && STATE.exitPos) {
      target = { x: STATE.exitPos.x + 0.5, y: STATE.exitPos.y + 0.5, label: 'Escalier de sortie' };
    }

    if (target) {
      for (let i = 1; i <= 14; i++) {
        const t = i / 14;
        spawnParticles(p.x + (target.x - p.x) * t, p.y + (target.y - p.y) * t, '#f59e0b', 2);
      }
      showBanner(`Indice : dirigez-vous vers ${target.label}`, 'info', 2200);
    }
  }

  /* ==========================================================================
     9. SIMULATION PHYSIQUE & IA ENNEMIS
     ========================================================================== */
  function hurtPlayer(amount = 1) {
    const p = STATE.player;
    if (!p || p.invulnTimer > 0) return;
    p.hp = Math.max(0, p.hp - amount);
    STATE.coeursPerdusEtage = (STATE.coeursPerdusEtage || 0) + amount;
    noterFaute();
    p.invulnTimer = 1.05;
    STATE.shakeTime = 0.22;
    sfx.playPlayerHurt();
    spawnParticles(p.x, p.y, '#ef4444', 16);
    updateHUD();

    if (p.hp <= 0) {
      STATE.paused = true;
      racine.getElementById('gameover-summary').textContent = `Vous avez atteint l'étage ${STATE.floor} dans le ${STATE.palette.name}.`;
      racine.getElementById('modal-gameover').classList.remove('hidden');
    }
  }

  function deplacerEnnemi(en, ang, v, dt) {
    const nx = en.x + Math.cos(ang) * v * dt;
    const ny = en.y + Math.sin(ang) * v * dt;
    let bouge = false;
    if (canPlayerOccupy(nx, en.y, 0.25)) { en.x = nx; bouge = true; }
    if (canPlayerOccupy(en.x, ny, 0.25)) { en.y = ny; bouge = true; }
    return bouge;
  }

  // LE GARDIEN RUNIQUE. Rémy : « patrouille autour d'une clé ou d'un chaudron
  // et charge brièvement lorsqu'il repère le joueur ». Quatre temps lisibles :
  // il tourne (patrouille), s'arrête et rougit 0,55 s (prépare — c'est la
  // fenêtre pour s'écarter), fonce tout droit 0,42 s (charge), puis reste
  // étourdi 1,1 s (souffle — c'est la fenêtre pour frapper).
  function iaGardien(en, dx, dy, dist, dt) {
    en.modeT -= dt;
    en.recharge = Math.max(0, en.recharge - dt);
    if (en.mode === 'prepare') {
      if (en.modeT <= 0) { en.mode = 'charge'; en.modeT = 0.42; sfx.playSwordSwing(); }
      return;
    }
    if (en.mode === 'charge') {
      const bouge = deplacerEnnemi(en, en.facing, 7.2, dt);
      if (!bouge || en.modeT <= 0) {
        en.mode = 'souffle';
        en.modeT = 1.1;
        if (!bouge) {
          STATE.shakeTime = 0.12;
          spawnParticles(en.x + Math.cos(en.facing) * 0.4, en.y + Math.sin(en.facing) * 0.4, '#94a3b8', 10);
        }
      }
      return;
    }
    if (en.mode === 'souffle') {
      if (en.modeT <= 0) en.mode = 'patrouille';
      return;
    }
    if (dist < 4.2 && en.recharge <= 0) {
      en.mode = 'prepare';
      en.modeT = 0.55;
      en.recharge = 2.8;
      en.facing = Math.atan2(dy, dx);
      addFloatingText(en.x, en.y - 0.6, '!', '#dc2626');
      return;
    }
    en.angPatrouille = (en.angPatrouille || 0) + dt * 1.1;
    const tx = en.ax + Math.cos(en.angPatrouille) * 1.25;
    const ty = en.ay + Math.sin(en.angPatrouille) * 1.25;
    if (Math.hypot(tx - en.x, ty - en.y) > 0.1) {
      en.facing = Math.atan2(ty - en.y, tx - en.x);
      deplacerEnnemi(en, en.facing, 1.5, dt);
    }
  }

  // LE SAPEUR DE CAISSE. Rémy : « peut pousser ou briser légèrement une caisse
  // si on le laisse faire trop longtemps ». Il va à la caisse la plus proche
  // et la fend toutes les 3,5 s ; à la troisième fêlure, elle se brise et se
  // REFORME À SA PLACE DE DÉPART. Il ne la pousse jamais : une caisse poussée
  // dans un coin peut rendre l'étage impossible, une caisse remise à sa place
  // ne coûte que le chemin déjà fait.
  function iaSapeur(en, dx, dy, dist, dt) {
    let cible = null;
    let dmin = Infinity;
    for (const c of STATE.crates) {
      if (c.sunk) continue;
      const d = Math.hypot(c.x + 0.5 - en.x, c.y + 0.5 - en.y);
      if (d < dmin) { dmin = d; cible = c; }
    }
    en.cible = cible;
    if (!cible || dist < 1.6) {
      // Sans caisse, ou le chevalier tout près : il se défend, lentement.
      en.travail = Math.max(0, en.travail - dt);
      if (dist < 6.8 && dist > 0.55) {
        en.facing = Math.atan2(dy, dx);
        deplacerEnnemi(en, en.facing, 1.3, dt);
      }
      return;
    }
    if (dmin > 0.98) {
      en.travail = 0;
      en.facing = Math.atan2(cible.y + 0.5 - en.y, cible.x + 0.5 - en.x);
      deplacerEnnemi(en, en.facing, 1.5, dt);
      return;
    }
    en.facing = Math.atan2(cible.y + 0.5 - en.y, cible.x + 0.5 - en.x);
    en.travail += dt;
    if (en.travail < 3.5) return;
    en.travail = 0;
    cible.felure = (cible.felure || 0) + 1;
    sfx.playDeflect();
    spawnParticles(cible.x + 0.5, cible.y + 0.5, '#92400e', 10);
    if (cible.felure < 3) {
      addFloatingText(cible.x + 0.5, cible.y - 0.1, 'Crac !', '#92400e');
      return;
    }
    cible.felure = 0;
    const p = STATE.player;
    const chezLui = cible.x === cible.x0 && cible.y === cible.y0;
    const occupe = Math.floor(p.x) === cible.x0 && Math.floor(p.y) === cible.y0;
    if (cible.x0 === undefined || chezLui || occupe || !isCellFreeForCrate(cible.x0, cible.y0)) {
      addFloatingText(cible.x + 0.5, cible.y - 0.1, 'La caisse tient bon', '#92400e');
      return;
    }
    spawnParticles(cible.x + 0.5, cible.y + 0.5, '#b45309', 18);
    cible.x = cible.rx = cible.x0;
    cible.y = cible.ry = cible.y0;
    cible.sliding = false;
    showBanner('Le Sapeur a brisé la caisse : elle se reforme à sa place de départ !', 'error', 2600);
  }

  function noterFaute() {
    STATE.fautesEtage = (STATE.fautesEtage || 0) + 1;
    if (STATE.fautesEtage === 1 && STATE.player) {
      addFloatingText(STATE.player.x, STATE.player.y - 1.05, 'Défi « Sans erreur » perdu pour cet étage', '#64748b');
    }
  }

  function recompenserSansErreur() {
    const p = STATE.player;
    const avant = p.hp;
    p.hp = Math.min(p.maxHp, p.hp + 1);
    STATE.score = (STATE.score || 0) + 3;
    const r = lireRecords();
    r.sansErreur = (r.sansErreur || 0) + 1;
    ecrire(CLE_RECORDS, JSON.stringify(r));
    showBanner(p.hp > avant ? 'Étage précédent sans erreur : +1 ❤️' : 'Étage précédent sans erreur : bravo !', 'success', 3000);
    updateHUD();
  }

  function advanceToNextFloor() {
    const sansErreur = !STATE.fautesEtage;
    if (STATE.sizePreset === 'tutorial' && STATE.floor <= 6) sfx.playAccord();
    else sfx.playStairs();
    STATE.floor += 1;
    noterRecord();
    STATE.bonusSansErreur = sansErreur;

    if (STATE.floor > 6 || (STATE.sizePreset !== 'tutorial' && STATE.floor > 2)) {
      STATE.paused = true;
      openRelicChoiceModal();
    } else {
      const lvl = DungeonGenerator.generate(STATE.floor, STATE.rank, STATE.sizePreset);
      loadLevelData(lvl, true);
      showBanner(lvl.tutorialTip || `Étage ${STATE.floor} atteint !`, 'success', 3200);
      if (STATE.bonusSansErreur) { STATE.bonusSansErreur = false; setTimeout(recompenserSansErreur, 3300); }
    }
  }

  function openRelicChoiceModal() {
    const modal = racine.getElementById('modal-relic');
    const container = racine.getElementById('relic-options');
    const catalog = choisirReliques(STATE.relics);
    container.innerHTML = '';
    for (const rel of catalog) {
      const card = document.createElement('div');
      card.tabIndex = 0;
      card.className = 'choice-card';
      card.innerHTML = `<strong>${rel.title}</strong><span>${rel.desc}</span>`;
      card.addEventListener('click', () => {
        STATE.relics.add(rel.id);
        noterRecord(rel.id);
        modal.classList.add('hidden');
        const lvl = DungeonGenerator.generate(STATE.floor, STATE.rank, STATE.sizePreset);
        loadLevelData(lvl, true);
        if (rel.id === 'heart') STATE.player.hp = STATE.player.maxHp;
        updateHUD();
        STATE.paused = false;
        showBanner(`Relique équipée : ${rel.title} !`, 'success', 2600);
        if (STATE.bonusSansErreur) { STATE.bonusSansErreur = false; setTimeout(recompenserSansErreur, 2700); }
      });
      container.appendChild(card);
    }
    modal.classList.remove('hidden');
  }

  function updateSimulation(dt) {
    if (STATE.paused || STATE.editorMode || !STATE.player) return;
    if (STATE.arret > 0) { STATE.arret -= dt; return; }
    STATE.time += dt;
    if (STATE.shakeTime > 0) STATE.shakeTime = Math.max(0, STATE.shakeTime - dt);

    const p = STATE.player;
    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.invertTimer > 0) p.invertTimer = Math.max(0, p.invertTimer - dt);
    if (p.pushCooldown > 0) p.pushCooldown = Math.max(0, p.pushCooldown - dt);
    if (p.miroir > 0) p.miroir = Math.max(0, p.miroir - dt);

    // Frappe tourbillon automatique sur maintien d'Espace
    if (KEYS_DOWN['Space'] && !spaceTriggered && spaceHoldStart > 0 && performance.now() - spaceHoldStart >= 340) {
      spaceTriggered = true;
      performSwordAttack(true);
    }

    // Lecture des entrées de déplacement (100 % Clavier ZQSD / Flèches)
    let moveX = 0;
    let moveY = 0;
    if (KEYS_DOWN['ArrowUp'] || KEYS_DOWN['KeyW'] || KEYS_DOWN['KeyZ']) moveY -= 1;
    if (KEYS_DOWN['ArrowDown'] || KEYS_DOWN['KeyS']) moveY += 1;
    if (KEYS_DOWN['ArrowLeft'] || KEYS_DOWN['KeyA'] || KEYS_DOWN['KeyQ']) moveX -= 1;
    if (KEYS_DOWN['ArrowRight'] || KEYS_DOWN['KeyD']) moveX += 1;

    if (p.invertTimer > 0) {
      moveX = -moveX;
      moveY = -moveY;
    }

    p.isMoving = (moveX !== 0 || moveY !== 0);
    cratePushHint = null;

    const speed = 4.35 * (STATE.relics.has('boots') ? 1.22 : 1.0);
    const surGlace = STATE.grid[Math.floor(p.y)]?.[Math.floor(p.x)] === 'I';
    {
      const len = Math.hypot(moveX, moveY) || 1;
      const v = glisser(p.vx || 0, p.vy || 0, moveX / len * speed, moveY / len * speed, dt, surGlace, STATE.relics.has('feather'));
      p.vx = v.vx;
      p.vy = v.vy;
    }
    // Lâcher les touches sur la glace : le chevalier continue sur son élan.
    if (!p.isMoving && Math.hypot(p.vx, p.vy) > 0.08) {
      const gx = p.x + p.vx * dt;
      const gy = p.y + p.vy * dt;
      if (canPlayerOccupy(gx, p.y)) p.x = gx; else p.vx = 0;
      if (canPlayerOccupy(p.x, gy)) p.y = gy; else p.vy = 0;
    }

    if (p.isMoving) {
      const len = Math.hypot(moveX, moveY);
      moveX /= len;
      moveY /= len;
      p.facingAngle = Math.atan2(moveY, moveX);

      const nextX = p.x + p.vx * dt;
      const nextY = p.y + p.vy * dt;

      if (canPlayerOccupy(nextX, p.y)) {
        p.x = nextX;
      } else if (Math.abs(moveX) > 0.45) {
        const dirX = Math.sign(moveX);
        const probeX = Math.floor(p.x + dirX * 0.62);
        const probeY = Math.floor(p.y);
        const touchCrate = STATE.crates.find(c => !c.sunk && c.x === probeX && c.y === probeY);
        if (touchCrate) {
          cratePushHint = { x: probeX, y: probeY, dx: dirX, dy: 0, blocked: !isCellFreeForCrate(probeX + dirX, probeY) };
          if (p.pushCooldown <= 0 && tryPushCrateAt(probeX, probeY, dirX, 0)) {
            p.pushCooldown = 0.16;
          }
        }
      }

      if (canPlayerOccupy(p.x, nextY)) {
        p.y = nextY;
      } else if (Math.abs(moveY) > 0.45) {
        const dirY = Math.sign(moveY);
        const probeX = Math.floor(p.x);
        const probeY = Math.floor(p.y + dirY * 0.62);
        const touchCrate = STATE.crates.find(c => !c.sunk && c.x === probeX && c.y === probeY);
        if (touchCrate) {
          cratePushHint = { x: probeX, y: probeY, dx: 0, dy: dirY, blocked: !isCellFreeForCrate(probeX, probeY + dirY) };
          if (p.pushCooldown <= 0 && tryPushCrateAt(probeX, probeY, 0, dirY)) {
            p.pushCooldown = 0.16;
          }
        }
      }
    }

    // Ouverture des portes runiques au contact avec la bonne clé
    for (const door of STATE.doors) {
      if (door.opened) continue;
      if (Math.hypot(door.x + 0.5 - p.x, door.y + 0.5 - p.y) < 0.92) {
        const joker = Boolean(p.heldKey && p.heldKey.value === JOKER);
        if (p.heldKey && (p.heldKey.value === door.target || joker)) {
          door.opened = true;
          const usedExpr = p.heldKey.expr;
          const brassee = Boolean(p.heldKey.brassee);
          // La clé joker n'a rien calculé : rien ne part au carnet.
          if (options.surPorte && !joker) {
            try { options.surPorte({ cible: door.target, expr: usedExpr, brassee, rang: STATE.rank }); } catch (e) { /* le jeu continue */ }
          }
          // UNE CLÉ BRASSÉE SANS INDICE SOIGNE. Rémy, idées d'amélioration :
          // « une potion de soin lorsqu'on réussit un calcul sans utiliser
          // l'indice ». Le chaudron est le vrai calcul du jeu ; c'est lui
          // qu'on récompense.
          if (brassee && !STATE.indiceUtilise) {
            const avant = p.hp;
            p.hp = Math.min(p.maxHp, p.hp + 1);
            STATE.score = (STATE.score || 0) + 1;
            addFloatingText(door.x + 0.5, door.y - 0.75, p.hp > avant ? 'Sans indice : +1 ❤️' : 'Sans indice : bravo !', '#be185d');
          }
          p.heldKey = null;
          sfx.playDoorOpen();
          spawnParticles(door.x + 0.5, door.y + 0.5, '#34d399', 22);
          addFloatingText(door.x + 0.5, door.y - 0.3, `Porte ${door.target} ouverte !`, '#059669');
          showBanner(`Porte ${door.target} déverrouillée avec ${usedExpr} !`, 'success', 2200);
          updateHUD();
        } else if (p.heldKey && (!door.lastWarnTime || performance.now() - door.lastWarnTime > 1800)) {
          door.lastWarnTime = performance.now();
          sfx.playWrongKey();
          noterFaute();
          addFloatingText(door.x + 0.5, door.y - 0.3, `Clé = ${p.heldKey.value} ≠ ${door.target}`, '#dc2626');
        }
      }
    }

    // Vérification de l'escalier de sortie
    if (STATE.exitPos) {
      const allDoorsOpen = STATE.doors.every(d => d.opened);
      if (Math.hypot(STATE.exitPos.x + 0.5 - p.x, STATE.exitPos.y + 0.5 - p.y) < 0.52) {
        if (allDoorsOpen) {
          advanceToNextFloor();
          return;
        } else if (!STATE.exitWarnTime || performance.now() - STATE.exitWarnTime > 2000) {
          STATE.exitWarnTime = performance.now();
          showBanner('Ouvrez toutes les portes runiques avant de descendre !', 'info', 2000);
        }
      }
    }

    // L'AIMANT À CLÉS : une clé à moins de 2,6 cases glisse vers les mains
    // vides, doucement (1,4 case/s) — on la voit venir, on peut s'écarter.
    if (!p.heldKey && STATE.relics.has('magnet')) {
      for (const key of STATE.keys) {
        if (key.collected) continue;
        const kx = key.x + 0.5;
        const ky = key.y + 0.5;
        const d = Math.hypot(kx - p.x, ky - p.y);
        if (d < 2.6 && d > 0.3) {
          key.x += (p.x - kx) / d * 1.4 * dt;
          key.y += (p.y - ky) / d * 1.4 * dt;
        }
      }
    }

    // LA HERSE suit dalles et leviers — mais ne retombe jamais sur quelqu'un :
    // tant que le chevalier, une caisse ou un ennemi est dessous, elle attend.
    if (STATE.herses.length) {
      const voulue = herseVoulueOuverte(STATE.dalles, STATE.leviers, STATE.crates, p);
      if (voulue !== STATE.herseOuverte) {
        const dessous = (h) => (Math.abs(p.x - (h.x + 0.5)) < 0.8 && Math.abs(p.y - (h.y + 0.5)) < 0.8)
          || STATE.crates.some(c => !c.sunk && c.x === h.x && c.y === h.y)
          || STATE.enemies.some(en => en.hp > 0 && Math.abs(en.x - (h.x + 0.5)) < 0.8 && Math.abs(en.y - (h.y + 0.5)) < 0.8);
        if (voulue || !STATE.herses.some(dessous)) {
          STATE.herseOuverte = voulue;
          sfx.playHerse(voulue);
          for (const h of STATE.herses) spawnParticles(h.x + 0.5, h.y + 0.3, '#94a3b8', 3);
        }
      }
    }

    // LES PAS. Rémy : « petites variations de hauteur sur les pas, bruit
    // d'eau distinct quand on marche sur un pont en bois ».
    if (p.isMoving) {
      p.pas = (p.pas || 0) - dt;
      if (p.pas <= 0) {
        p.pas = 0.3;
        sfx.playPas(STATE.grid[Math.floor(p.y)]?.[Math.floor(p.x)]);
      }
    }

    // Ramassage automatique uniquement si le joueur a les mains vides
    if (!p.heldKey) {
      for (const key of STATE.keys) {
        if (key.collected) continue;
        if (Math.hypot(key.x + 0.5 - p.x, key.y + 0.5 - p.y) < 0.44) {
          saveUndoSnapshot();
          key.collected = true;
          p.heldKey = { id: key.id, expr: key.expr, value: key.value };
          sfx.playPickupKey();
          spawnParticles(key.x + 0.5, key.y + 0.5, '#f6c453', 14);
          addFloatingText(key.x + 0.5, key.y - 0.2, `Clé : ${key.expr}`, '#b26217');
          showBanner(`Clé ramassée : ${key.expr} (Espace pour la poser)`, 'info', 2200);
          updateHUD();
          break;
        }
      }
    }

    if (p.swingTimer > 0) p.swingTimer = Math.max(0, p.swingTimer - dt);
    if (p.swingCooldown > 0) p.swingCooldown = Math.max(0, p.swingCooldown - dt);

    // Interpolation fluide et glisse sur glace des caisses
    for (const crate of STATE.crates) {
      if (crate.sunk) continue;
      crate.rx += (crate.x - crate.rx) * Math.min(1, dt * 18);
      crate.ry += (crate.y - crate.ry) * Math.min(1, dt * 18);
      if (crate.pushAnim > 0) crate.pushAnim = Math.max(0, crate.pushAnim - dt * 5);

      if (crate.sliding && crate.slideDx !== undefined) {
        const nextGx = crate.x + crate.slideDx;
        const nextGy = crate.y + crate.slideDy;
        if (isCellFreeForCrate(nextGx, nextGy)) {
          crate.x = nextGx;
          crate.y = nextGy;
          if (STATE.grid[nextGy]?.[nextGx] === '~') {
            STATE.grid[nextGy][nextGx] = 'B';
            crate.sunk = true;
            crate.sliding = false;
            sfx.playSplashBridge();
            spawnParticles(nextGx + 0.5, nextGy + 0.5, '#38bdf8', 22);
          } else if (STATE.grid[nextGy]?.[nextGx] !== 'I') {
            crate.sliding = false;
          }
        } else {
          crate.sliding = false;
        }
      }
    }

    // IA expressive des ennemis
    for (const en of STATE.enemies) {
      if (en.hp <= 0) continue;
      if (en.hurtTimer > 0) en.hurtTimer = Math.max(0, en.hurtTimer - dt);
      en.aiTimer -= dt;

      // Recul physique quand frappé
      if (Math.hypot(en.vx, en.vy) > 0.05) {
        const kx = en.x + en.vx * dt;
        const ky = en.y + en.vy * dt;
        if (canPlayerOccupy(kx, en.y, 0.25)) en.x = kx;
        if (canPlayerOccupy(en.x, ky, 0.25)) en.y = ky;
        en.vx *= Math.pow(0.05, dt);
        en.vy *= Math.pow(0.05, dt);
      }

      const dx = p.x - en.x;
      const dy = p.y - en.y;
      const dist = Math.hypot(dx, dy);

      if (en.type === 'guardian' || en.type === 'sapper') {
        if (en.type === 'guardian') iaGardien(en, dx, dy, dist, dt);
        else iaSapeur(en, dx, dy, dist, dt);
        if (dist < 0.62) hurtPlayer(1);
        continue;
      }

      if (dist < 6.8) {
        // Le Scarabée tourne lentement pour laisser une fenêtre de contournement
        const targetAng = Math.atan2(dy, dx);
        if (en.type === 'shield') {
          const diff = Math.atan2(Math.sin(targetAng - en.facing), Math.cos(targetAng - en.facing));
          en.facing += Math.sign(diff) * Math.min(Math.abs(diff), 1.35 * dt);
        } else {
          en.facing = targetAng;
        }

        const spd = en.type === 'golem' ? 1.05 : en.type === 'shield' ? 1.35 : en.type === 'wisp' ? 2.1 : 1.75;
        if (en.type === 'archer' || en.type === 'inverter') {
          en.aiming = en.aiTimer > 0 && en.aiTimer < 0.65;
          if (en.aiTimer <= 0) {
            en.aiTimer = 2.4;
            en.aiming = false;
            const ang = Math.atan2(dy, dx);
            STATE.projectiles.push({
              x: en.x,
              y: en.y,
              vx: Math.cos(ang) * 4.5,
              vy: Math.sin(ang) * 4.5,
              fromPlayer: false,
              invert: en.type === 'inverter'
            });
          }
        } else if (dist > 0.55) {
          const moveAng = en.type === 'shield' ? en.facing : targetAng;
          const nx = en.x + Math.cos(moveAng) * spd * dt;
          const ny = en.y + Math.sin(moveAng) * spd * dt;
          if (canPlayerOccupy(nx, en.y, 0.25)) en.x = nx;
          if (canPlayerOccupy(en.x, ny, 0.25)) en.y = ny;
        }
      }

      if (dist < 0.62) {
        hurtPlayer(1);
      }
    }

    // Projectiles
    for (let i = STATE.projectiles.length - 1; i >= 0; i--) {
      const pr = STATE.projectiles[i];
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      const gx = Math.floor(pr.x);
      const gy = Math.floor(pr.y);
      if (STATE.grid[gy]?.[gx] === '#') {
        STATE.projectiles.splice(i, 1);
        continue;
      }

      if (pr.fromPlayer) {
        let hit = false;
        for (const en of STATE.enemies) {
          if (en.hp > 0 && Math.hypot(en.x - pr.x, en.y - pr.y) < 0.55) {
            damageEnemy(en, 2);
            hit = true;
            break;
          }
        }
        if (hit) {
          STATE.projectiles.splice(i, 1);
          continue;
        }
      } else if (Math.hypot(p.x - pr.x, p.y - pr.y) < 0.45) {
        if (STATE.relics.has('mirror') && !(p.miroir > 0)) {
          pr.fromPlayer = true;
          pr.vx = -pr.vx * 1.45;
          pr.vy = -pr.vy * 1.45;
          p.miroir = 2.5;
          sfx.playDeflect();
          spawnParticles(pr.x, pr.y, '#38bdf8', 12);
          addFloatingText(p.x, p.y - 0.6, 'Miroir !', '#0284c7');
          continue;
        }
        if (pr.invert) {
          p.invertTimer = 3.0;
          showBanner('Sort d’inversion ! Commandes inversées 3 s.', 'error', 2000);
        } else {
          hurtPlayer(1);
        }
        STATE.projectiles.splice(i, 1);
      }
    }

    // Particules et textes flottants
    for (let i = STATE.particles.length - 1; i >= 0; i--) {
      const pt = STATE.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) STATE.particles.splice(i, 1);
    }

    for (let i = STATE.floatingTexts.length - 1; i >= 0; i--) {
      const ft = STATE.floatingTexts[i];
      ft.y -= 0.7 * dt;
      ft.life -= dt;
      if (ft.life <= 0) STATE.floatingTexts.splice(i, 1);
    }

    updateHUD();
  }

  /* ==========================================================================
     10. RENDU GRAPHIQUE 2.5D (PORTES FACE/PROFIL B&C, TRAPPE RUNIQUE, CHEVALIER)
     ========================================================================== */
  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
    }
  }

  // LES DÉCORS VIVANTS. Rémy : « torches murales vacillantes dans les cryptes,
  // nénuphars ou roseaux sur l'eau dans les ruines moussues, dunes/rochers
  // sculptés dans le désert d'ocre, lucioles ou cristaux pulsants dans le
  // sanctuaire ». Un décor par biome, posé par une règle fixe sur la grille
  // (jamais au hasard à chaque image : il ne doit pas sautiller), et jamais
  // sur une case où l'on joue — les clés, portes et chaudrons restent nets.
  function caseDecor(x, y, n) { return ((x * 7 + y * 13 + x * y * 3) % n) === 0; }
  function dessinerDecor(t, W, H, phase) {
    const biome = STATE.palette.name;
    const g = STATE.grid;
    const temps = STATE.time;
    const libre = (x, y) => g[y]?.[x] === '.'
      && !STATE.keys.some(k => !k.collected && Math.floor(k.x) === x && Math.floor(k.y) === y)
      && !STATE.doors.some(d => d.x === x && d.y === y)
      && !STATE.cauldrons.some(c => c.x === x && c.y === y)
      && !(STATE.exitPos && STATE.exitPos.x === x && STATE.exitPos.y === y);
    ctx.save();
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const px = x * t;
        const py = y * t;
        const c = g[y][x];
        if (phase === 'sol') {
          if (biome.startsWith('Ruines')) {
            if (c === '~' && caseDecor(x, y, 2)) {
              // Nénuphar qui dérive doucement
              const dx = Math.sin(temps * 0.8 + x) * 3;
              ctx.fillStyle = '#4d7c0f';
              ctx.beginPath();
              ctx.arc(px + t * 0.5 + dx, py + t * 0.55, t * 0.17, 0.4, Math.PI * 2 - 0.1);
              ctx.lineTo(px + t * 0.5 + dx, py + t * 0.55);
              ctx.fill();
              ctx.fillStyle = '#f9a8d4';
              ctx.beginPath();
              ctx.arc(px + t * 0.42 + dx, py + t * 0.48, 3, 0, Math.PI * 2);
              ctx.fill();
            } else if (libre(x, y) && caseDecor(x, y, 5)) {
              // Touffe d'herbe qui ondule
              ctx.strokeStyle = '#65a30d';
              ctx.lineWidth = 1.6;
              for (let k = -1; k <= 1; k++) {
                const sway = Math.sin(temps * 2 + x + k) * 2;
                ctx.beginPath();
                ctx.moveTo(px + t * 0.25 + k * 3, py + t * 0.85);
                ctx.quadraticCurveTo(px + t * 0.25 + k * 3, py + t * 0.7, px + t * 0.25 + k * 4 + sway, py + t * 0.6);
                ctx.stroke();
              }
            }
          } else if (biome.startsWith('Désert')) {
            if (libre(x, y) && caseDecor(x, y, 3)) {
              // Rides de dune
              ctx.strokeStyle = 'rgba(180, 83, 9, 0.28)';
              ctx.lineWidth = 1.5;
              for (let k = 0; k < 2; k++) {
                ctx.beginPath();
                ctx.moveTo(px + 5, py + t * (0.35 + k * 0.3));
                ctx.quadraticCurveTo(px + t * 0.5, py + t * (0.25 + k * 0.3), px + t - 5, py + t * (0.35 + k * 0.3));
                ctx.stroke();
              }
            } else if (libre(x, y) && caseDecor(x, y, 11)) {
              ctx.fillStyle = '#a8a29e';
              ctx.beginPath();
              ctx.ellipse(px + t * 0.7, py + t * 0.75, t * 0.12, t * 0.08, 0, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (biome.startsWith('Sanctuaire')) {
            const contreMur = g[y - 1]?.[x] === '#';
            if (libre(x, y) && contreMur && caseDecor(x, y, 3)) {
              // Cristal pulsant au pied du mur
              const a = 0.55 + Math.sin(temps * 2.5 + x) * 0.3;
              ctx.globalAlpha = a;
              ctx.fillStyle = '#c084fc';
              ctx.beginPath();
              ctx.moveTo(px + t * 0.2, py + t * 0.35);
              ctx.lineTo(px + t * 0.28, py + 4);
              ctx.lineTo(px + t * 0.36, py + t * 0.35);
              ctx.closePath();
              ctx.fill();
              ctx.globalAlpha = 1;
            }
          } else if (biome.startsWith('Temple')) {
            if (libre(x, y) && caseDecor(x, y, 9)) {
              // Rayon de soleil tombé d'une meurtrière
              const a = 0.12 + Math.sin(temps * 1.2 + y) * 0.05;
              ctx.fillStyle = `rgba(253, 224, 71, ${a})`;
              ctx.beginPath();
              ctx.ellipse(px + t * 0.5, py + t * 0.5, t * 0.42, t * 0.28, 0, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        } else if (c === '#' && g[y + 1]?.[x] && g[y + 1][x] !== '#' && (x * 3 + y * 5) % 4 === 0
                   && (biome.startsWith('Crypte') || biome.startsWith('Temple'))) {
          // Torche murale vacillante
          const fx = px + t * 0.5;
          const fy = py + t * 0.55;
          ctx.fillStyle = '#57534e';
          ctx.fillRect(fx - 2, fy, 4, t * 0.25);
          const vac = Math.sin(temps * 17 + x * 3) * 1.5 + Math.sin(temps * 11 + y) * 1;
          const halo = ctx.createRadialGradient(fx, fy - 4, 1, fx, fy - 4, t * 0.55);
          halo.addColorStop(0, biome.startsWith('Crypte') ? 'rgba(125, 211, 252, 0.45)' : 'rgba(253, 186, 116, 0.5)');
          halo.addColorStop(1, 'rgba(253, 186, 116, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(fx, fy - 4, t * 0.55, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = biome.startsWith('Crypte') ? '#38bdf8' : '#f97316';
          ctx.beginPath();
          ctx.ellipse(fx, fy - 5 + vac * 0.3, 4 + vac * 0.4, 7 + vac, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fef3c7';
          ctx.beginPath();
          ctx.ellipse(fx, fy - 3, 2, 3.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    if (phase === 'mur' && biome.startsWith('Sanctuaire')) {
      // Lucioles : dix, qui flottent sur toute la salle
      for (let k = 0; k < 10; k++) {
        const fx = ((k * 0.37 + Math.sin(temps * 0.3 + k) * 0.08) % 1) * W * t;
        const fy = ((k * 0.61 + Math.cos(temps * 0.25 + k * 2) * 0.08 + 1) % 1) * H * t;
        ctx.globalAlpha = 0.4 + Math.sin(temps * 3 + k) * 0.35;
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(fx, fy, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function dessinerMecanismes(t) {
    for (const d of STATE.dalles || []) {
      const px = d.x * t;
      const py = d.y * t;
      const pressee = herseVoulueOuverte([d], [], STATE.crates, STATE.player);
      ctx.fillStyle = pressee ? '#a3a3a3' : '#d6d3d1';
      drawRoundedRect(px + 6, py + 6 + (pressee ? 2 : 0), t - 12, t - 12, 4);
      ctx.fill();
      ctx.strokeStyle = pressee ? '#16a34a' : '#78716c';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = pressee ? '#16a34a' : '#57534e';
      ctx.font = `900 ${Math.round(t * 0.32)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ᚱ', px + t / 2, py + t / 2 + (pressee ? 2 : 0));
    }
    for (const l of STATE.leviers || []) {
      const px = l.x * t + t / 2;
      const py = l.y * t + t * 0.7;
      ctx.fillStyle = '#57534e';
      drawRoundedRect(px - 9, py - 3, 18, 8, 3);
      ctx.fill();
      const a = l.actif ? 0.7 : -0.7;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + Math.sin(a) * t * 0.4, py - Math.cos(a) * t * 0.4);
      ctx.stroke();
      ctx.fillStyle = l.actif ? '#16a34a' : '#dc2626';
      ctx.beginPath();
      ctx.arc(px + Math.sin(a) * t * 0.4, py - Math.cos(a) * t * 0.4, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function dessinerHerses(t) {
    for (const h of STATE.herses || []) {
      const px = h.x * t;
      const py = h.y * t;
      if (STATE.herseOuverte) {
        ctx.fillStyle = 'rgba(71, 85, 105, 0.55)';
        ctx.fillRect(px + 2, py + 2, t - 4, 5);
        continue;
      }
      ctx.fillStyle = 'rgba(30, 41, 59, 0.18)';
      ctx.fillRect(px, py + t - 4, t, 4);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let k = 1; k <= 3; k++) {
        ctx.moveTo(px + (t * k) / 4, py - t * 0.2);
        ctx.lineTo(px + (t * k) / 4, py + t - 3);
      }
      ctx.moveTo(px + 2, py + t * 0.15);
      ctx.lineTo(px + t - 2, py + t * 0.15);
      ctx.moveTo(px + 2, py + t * 0.6);
      ctx.lineTo(px + t - 2, py + t * 0.6);
      ctx.stroke();
    }
  }

  // LE PETIT PLAN. Rémy : « un petit plan ou un indicateur de direction vers
  // les salles restantes pour éviter de tourner en rond ». Il ne sert que
  // quand la caméra défile — au poste, le donjon entier tient à l'écran et
  // le plan ne ferait que le répéter ; au téléphone, on n'en voit qu'un bout.
  function dessinerPlan(viewW, viewH, worldW, worldH) {
    if (worldW <= viewW + 1 && worldH <= viewH + 1) return;
    const g = STATE.grid;
    const H = g.length;
    const W = g[0].length;
    const c = Math.max(3, Math.min(6, Math.floor(120 / W)));
    const pw = W * c;
    const ph = H * c;
    const ox = viewW - pw - 10;
    const oy = 10;
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = 'rgba(252, 249, 242, 0.92)';
    drawRoundedRect(ox - 4, oy - 4, pw + 8, ph + 8, 6);
    ctx.fill();
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const v = g[y][x];
        ctx.fillStyle = v === '#' ? '#78716c' : v === '~' ? '#38bdf8' : v === 'I' ? '#bae6fd' : '#ede4d3';
        ctx.fillRect(ox + x * c, oy + y * c, c, c);
      }
    }
    for (const d of STATE.doors) {
      ctx.fillStyle = d.opened ? '#16a34a' : '#dc2626';
      ctx.fillRect(ox + d.x * c, oy + d.y * c, c, c);
    }
    for (const k of STATE.keys) {
      if (k.collected) continue;
      ctx.fillStyle = '#d97706';
      ctx.fillRect(ox + Math.floor(k.x) * c + 1, oy + Math.floor(k.y) * c + 1, Math.max(2, c - 2), Math.max(2, c - 2));
    }
    if (STATE.exitPos) {
      ctx.fillStyle = '#7c3aed';
      ctx.fillRect(ox + STATE.exitPos.x * c, oy + STATE.exitPos.y * c, c, c);
    }
    const p = STATE.player;
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.arc(ox + p.x * c, oy + p.y * c, Math.max(2.5, c * 0.7), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderFrame() {
    if (!STATE.grid.length || !STATE.player) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.floor(rect.width * dpr) || canvas.height !== Math.floor(rect.height * dpr)) {
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    const viewW = rect.width;
    const viewH = rect.height;

    ctx.fillStyle = STATE.palette.bgOuter || '#e5dccb';
    ctx.fillRect(0, 0, viewW, viewH);

    const H = STATE.grid.length;
    const W = STATE.grid[0].length;
    const tileSize = Math.max(36, Math.min(56, Math.floor(Math.min((viewW - 40) / Math.min(W, 20), (viewH - 40) / Math.min(H, 14)))));
    const wallDepth = Math.round(tileSize * 0.24);
    const worldW = W * tileSize;
    const worldH = H * tileSize;

    const shakeX = STATE.shakeTime > 0 ? (Math.random() - 0.5) * 8 : 0;
    const shakeY = STATE.shakeTime > 0 ? (Math.random() - 0.5) * 8 : 0;

    const camX = worldW <= viewW
      ? (worldW - viewW) / 2
      : Math.max(0, Math.min(worldW - viewW, STATE.player.x * tileSize - viewW / 2));
    const camY = worldH <= viewH
      ? (worldH - viewH) / 2
      : Math.max(0, Math.min(worldH - viewH, STATE.player.y * tileSize - viewH / 2));

    ctx.translate(-camX + shakeX, -camY + shakeY);

    // 1. Sols, Eau, Glace, Ponts 2.5D détaillés et Escalier Style 3 (Trappe Runique)
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const px = x * tileSize;
        const py = y * tileSize;
        const cell = STATE.grid[y][x];

        if (cell === '~' || cell === 'B') {
          // Eau animée profonde avec caustiques et bordures soignées
          const waterGrad = ctx.createLinearGradient(px, py, px, py + tileSize);
          waterGrad.addColorStop(0, '#38bdf8');
          waterGrad.addColorStop(0.65, '#0284c7');
          waterGrad.addColorStop(1, '#0369a1');
          ctx.fillStyle = waterGrad;
          ctx.fillRect(px, py, tileSize, tileSize);

          // Caustiques et vaguelettes ondulantes
          ctx.strokeStyle = 'rgba(224, 242, 254, 0.42)';
          ctx.lineWidth = 1.6;
          const wave1 = Math.sin(STATE.time * 2.8 + x * 1.4 + y * 0.9) * 3;
          const wave2 = Math.cos(STATE.time * 2.3 + x * 0.8 - y * 1.5) * 2.5;
          ctx.beginPath();
          ctx.moveTo(px + 6 + wave1, py + tileSize * 0.28);
          ctx.quadraticCurveTo(px + tileSize * 0.5 + wave1, py + tileSize * 0.22, px + tileSize - 7 + wave1, py + tileSize * 0.30);
          ctx.moveTo(px + 8 + wave2, py + tileSize * 0.66);
          ctx.quadraticCurveTo(px + tileSize * 0.5 + wave2, py + tileSize * 0.72, px + tileSize - 8 + wave2, py + tileSize * 0.64);
          ctx.stroke();

          // Écume / bordure légère là où l'eau touche une case non-eau
          ctx.strokeStyle = 'rgba(240, 249, 255, 0.55)';
          ctx.lineWidth = 1.5;
          if (y > 0 && STATE.grid[y - 1][x] !== '~' && STATE.grid[y - 1][x] !== 'B') {
            ctx.beginPath();
            ctx.moveTo(px, py + 1.5);
            ctx.lineTo(px + tileSize, py + 1.5);
            ctx.stroke();
          }
          if (y < H - 1 && STATE.grid[y + 1][x] !== '~' && STATE.grid[y + 1][x] !== 'B') {
            ctx.beginPath();
            ctx.moveTo(px, py + tileSize - 1.5);
            ctx.lineTo(px + tileSize, py + tileSize - 1.5);
            ctx.stroke();
          }

          if (cell === 'B') {
            // Pont en bois 2.5D avec pilotis, planches cloutées et rambardes
            const horizWater = (STATE.grid[y]?.[x - 1] === '~' || STATE.grid[y]?.[x - 1] === 'B') ||
                               (STATE.grid[y]?.[x + 1] === '~' || STATE.grid[y]?.[x + 1] === 'B');
            // Pilotis dans l'eau
            ctx.fillStyle = '#451a03';
            ctx.fillRect(px + 4, py + tileSize - 9, 5, 8);
            ctx.fillRect(px + tileSize - 9, py + tileSize - 9, 5, 8);

            // Tablier en chêne
            ctx.fillStyle = '#92400e';
            ctx.fillRect(px + 1, py + 3, tileSize - 2, tileSize - 8);
            ctx.fillStyle = '#b45309';
            ctx.fillRect(px + 2, py + 4, tileSize - 4, tileSize - 11);

            // Planches transversales + clous
            ctx.strokeStyle = '#78350f';
            ctx.lineWidth = 1.4;
            const planks = 4;
            for (let pIdx = 1; pIdx < planks; pIdx++) {
              const offset = (pIdx / planks) * (tileSize - 6);
              ctx.beginPath();
              if (horizWater) {
                ctx.moveTo(px + 2 + offset, py + 4);
                ctx.lineTo(px + 2 + offset, py + tileSize - 7);
              } else {
                ctx.moveTo(px + 2, py + 4 + offset);
                ctx.lineTo(px + tileSize - 2, py + 4 + offset);
              }
              ctx.stroke();
            }

            // Rambardes latérales légères
            ctx.fillStyle = '#d97706';
            if (horizWater) {
              ctx.fillRect(px + 1, py + 2, tileSize - 2, 3.5);
              ctx.fillRect(px + 1, py + tileSize - 10, tileSize - 2, 3.5);
            } else {
              ctx.fillRect(px + 1, py + 3, 3.5, tileSize - 8);
              ctx.fillRect(px + tileSize - 4.5, py + 3, 3.5, tileSize - 8);
            }
          }
        } else if (cell === 'I') {
          ctx.fillStyle = '#dbeafe';
          ctx.fillRect(px, py, tileSize, tileSize);
          ctx.strokeStyle = '#93c5fd';
          ctx.strokeRect(px + 1, py + 1, tileSize - 2, tileSize - 2);
          // Reflets diagonaux cristallins sur la glace
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(px + 8, py + 14);
          ctx.lineTo(px + 18, py + 6);
          ctx.moveTo(px + tileSize - 18, py + tileSize - 8);
          ctx.lineTo(px + tileSize - 8, py + tileSize - 18);
          ctx.stroke();
        } else {
          ctx.fillStyle = (x + y) % 2 === 0 ? STATE.palette.floorA : STATE.palette.floorB;
          ctx.fillRect(px, py, tileSize, tileSize);
          ctx.strokeStyle = STATE.palette.floorBorder;
          ctx.lineWidth = 1;
          ctx.strokeRect(px + 0.5, py + 0.5, tileSize - 1, tileSize - 1);

          // Décors environnementaux déterministes selon le biome (herbes, cristaux, dalles gravées)
          const decoHash = ((x * 73856093) ^ (y * 19349663) ^ (STATE.floor * 83492791)) >>> 0;
          if (cell === '.' && (decoHash % 7 === 0)) {
            if (STATE.palette.name === 'Ruines Moussuës') {
              // Touffe d'herbe et petite fleur sauvage
              ctx.strokeStyle = STATE.palette.detailColor;
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(px + 10, py + tileSize - 8);
              ctx.lineTo(px + 8, py + tileSize - 14);
              ctx.moveTo(px + 12, py + tileSize - 8);
              ctx.lineTo(px + 14, py + tileSize - 15);
              ctx.stroke();
              ctx.fillStyle = '#fbbf24';
              ctx.beginPath();
              ctx.arc(px + 14, py + tileSize - 16, 2, 0, Math.PI * 2);
              ctx.fill();
            } else if (STATE.palette.name === 'Crypte Saphir' || STATE.palette.name === 'Sanctuaire d’Améthyste') {
              // Petit éclat de cristal au sol
              ctx.fillStyle = STATE.palette.detailColor;
              ctx.globalAlpha = 0.45;
              ctx.beginPath();
              ctx.moveTo(px + 12, py + 16);
              ctx.lineTo(px + 16, py + 9);
              ctx.lineTo(px + 20, py + 16);
              ctx.lineTo(px + 16, py + 20);
              ctx.closePath();
              ctx.fill();
              ctx.globalAlpha = 1;
            } else {
              // Jointure de dalle ancienne
              ctx.strokeStyle = STATE.palette.detailColor;
              ctx.lineWidth = 1.1;
              ctx.beginPath();
              ctx.moveTo(px + 8, py + 10);
              ctx.lineTo(px + 16, py + 10);
              ctx.lineTo(px + 16, py + 15);
              ctx.stroke();
            }
          }
        }

        if (cell === 'E') {
          const allOpen = STATE.doors.every(d => d.opened);
          const pulse = 0.5 + 0.5 * Math.sin(STATE.time * 4.2);

          // Trappe runique Style 3 : encadrement en pierre biseautée & marches plongeantes
          const outerGrad = ctx.createLinearGradient(px + 3, py + 3, px + tileSize - 3, py + tileSize - 3);
          outerGrad.addColorStop(0, '#94a3b8');
          outerGrad.addColorStop(1, '#334155');
          ctx.fillStyle = outerGrad;
          drawRoundedRect(px + 3, py + 3, tileSize - 6, tileSize - 6, 8);
          ctx.fill();

          // Puits sombre de l'escalier
          ctx.fillStyle = '#0f172a';
          drawRoundedRect(px + 7, py + 7, tileSize - 14, tileSize - 14, 6);
          ctx.fill();

          // Marches dégressives avec arêtes éclairées
          for (let s = 0; s < 4; s++) {
            const insetS = 9 + s * 2.5;
            const sy = py + 9 + s * 7.5;
            const sw = tileSize - insetS * 2;
            ctx.fillStyle = s % 2 === 0 ? '#475569' : '#334155';
            ctx.fillRect(px + insetS, sy, sw, 5.5);
            ctx.fillStyle = 'rgba(226, 232, 240, 0.35)';
            ctx.fillRect(px + insetS, sy, sw, 1.2);
          }

          // Aura runique émeraude ou ambrée
          ctx.strokeStyle = allOpen ? `rgba(52, 211, 153, ${0.65 + pulse * 0.35})` : `rgba(245, 158, 11, ${0.45 + pulse * 0.25})`;
          ctx.lineWidth = 2.6;
          drawRoundedRect(px + 4, py + 4, tileSize - 8, tileSize - 8, 8);
          ctx.stroke();

          // Flèche / vortex lumineux quand toutes les portes sont ouvertes
          if (allOpen) {
            ctx.fillStyle = `rgba(52, 211, 153, ${0.22 + pulse * 0.18})`;
            drawRoundedRect(px + 8, py + 8, tileSize - 16, tileSize - 16, 6);
            ctx.fill();
            ctx.fillStyle = '#a7f3d0';
            ctx.font = '900 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('▼', px + tileSize * 0.5, py + tileSize * 0.5 + 4);
          }
        }
      }
    }

    dessinerDecor(tileSize, W, H, 'sol');
    dessinerMecanismes(tileSize);

    // 2. Murs 2.5D et Portes Runiques (Styles B & C, orientation automatique Face / Profil) triés par rangée Y
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const px = x * tileSize;
        const py = y * tileSize;

        if (STATE.grid[y][x] === '#') {
          const hasWallBelow = y < H - 1 && STATE.grid[y + 1][x] === '#';
          const hasWallAbove = y > 0 && STATE.grid[y - 1][x] === '#';
          const hasWallLeft = x > 0 && STATE.grid[y][x - 1] === '#';
          const hasWallRight = x < W - 1 && STATE.grid[y][x + 1] === '#';

          if (!hasWallBelow) {
            ctx.fillStyle = 'rgba(28, 25, 23, 0.2)';
            ctx.fillRect(px, py + tileSize, tileSize, 4);
          }

          // Face avant verticale du mur en relief 2.5D
          ctx.fillStyle = STATE.palette.wallFront;
          ctx.fillRect(px + 1, py - wallDepth + 1, tileSize - 2, tileSize + wallDepth - 2);

          // Dessus du mur en pierre taillée bien délimité par tuile
          const topH = tileSize - 2;
          ctx.fillStyle = STATE.palette.wallTop;
          ctx.fillRect(px + 1.5, py - wallDepth + 1.5, tileSize - 3, topH - 2);

          const blockHash = ((x * 374761393) ^ (y * 668265263) ^ (STATE.floor * 1442695041)) >>> 0;
          const toneShift = ((blockHash % 15) - 7) / 100; // -0.07 à +0.07
          if (toneShift > 0) {
            ctx.fillStyle = `rgba(255, 255, 255, ${toneShift})`;
            ctx.fillRect(px + 2, py - wallDepth + 2, tileSize - 4, topH - 3);
          } else {
            ctx.fillStyle = `rgba(30, 24, 18, ${Math.abs(toneShift)})`;
            ctx.fillRect(px + 2, py - wallDepth + 2, tileSize - 4, topH - 3);
          }

          // Joints internes de pierres sur le dessus du mur
          ctx.strokeStyle = STATE.palette.wallOutline;
          ctx.globalAlpha = 0.35;
          ctx.lineWidth = 1;
          const midTopY = py - wallDepth + topH * 0.5;
          ctx.beginPath();
          ctx.moveTo(px + 3, midTopY);
          ctx.lineTo(px + tileSize - 3, midTopY);
          if (blockHash % 2 === 0) {
            ctx.moveTo(px + tileSize * 0.45, py - wallDepth + 3);
            ctx.lineTo(px + tileSize * 0.45, midTopY);
            ctx.moveTo(px + tileSize * 0.65, midTopY);
            ctx.lineTo(px + tileSize * 0.65, py - wallDepth + topH - 3);
          } else {
            ctx.moveTo(px + tileSize * 0.55, py - wallDepth + 3);
            ctx.lineTo(px + tileSize * 0.55, midTopY);
            ctx.moveTo(px + tileSize * 0.35, midTopY);
            ctx.lineTo(px + tileSize * 0.35, py - wallDepth + topH - 3);
          }
          ctx.stroke();
          ctx.globalAlpha = 1;

          // Biseau supérieur clair et arête inférieure d'épaisseur
          ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
          ctx.fillRect(px + 2, py - wallDepth + 2, tileSize - 4, 2);
          ctx.fillStyle = 'rgba(20, 16, 12, 0.28)';
          ctx.fillRect(px + 1, py - wallDepth + topH - 1.5, tileSize - 2, 1.5);

          // Joints de maçonnerie discrets sur la façade avant
          ctx.strokeStyle = STATE.palette.wallOutline;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(px + tileSize * 0.5, py + tileSize - wallDepth);
          ctx.lineTo(px + tileSize * 0.5, py + tileSize - 1);
          ctx.stroke();

          // Contour complet autour de chaque tuile de mur pour bien séparer les blocs
          ctx.strokeStyle = STATE.palette.wallOutline;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(px + 1, py - wallDepth + 1, tileSize - 2, tileSize + wallDepth - 2);
        }

        const door = STATE.doors.find(d => !d.opened && d.x === x && d.y === y);
        if (door) {
          const cx = px + tileSize / 2;
          const cy = py + tileSize / 2;
          const matchesHeld = Boolean(STATE.player.heldKey && (STATE.player.heldKey.value === door.target || STATE.player.heldKey.value === JOKER));
          const runeColor = matchesHeld ? '#34d399' : '#f59e0b';
          const hasTopWall = y > 0 && STATE.grid[y - 1][x] === '#';
          const hasBottomWall = y < H - 1 && STATE.grid[y + 1][x] === '#';
          const isVerticalProfile = hasTopWall || hasBottomWall;

          if (matchesHeld) {
            // ELLE BRILLAIT DÉJÀ ; ELLE PULSE MAINTENANT, et deux fois plus
            // large : on la repère de loin (Rémy, idées d'amélioration :
            // « faire briller discrètement cette porte »).
            const pulse = 0.5 + 0.5 * Math.sin(STATE.time * 4);
            const dGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, tileSize * (0.9 + 0.35 * pulse));
            dGlow.addColorStop(0, `rgba(52, 211, 153, ${0.38 + 0.22 * pulse})`);
            dGlow.addColorStop(1, 'rgba(52, 211, 153, 0)');
            ctx.fillStyle = dGlow;
            ctx.beginPath();
            ctx.arc(cx, cy, tileSize * (0.9 + 0.35 * pulse), 0, Math.PI * 2);
            ctx.fill();
          }

          if (isVerticalProfile) {
            const slabW = Math.round(tileSize * 0.36);
            const slabX = cx - slabW / 2;
            ctx.fillStyle = '#78716c';
            drawRoundedRect(px + 5, py + 2, tileSize - 10, tileSize - 4, 4);
            ctx.fill();

            if (door.style === 'C') {
              // Herse métallique de profil avec barreaux & rivets
              ctx.fillStyle = '#1e293b';
              ctx.fillRect(cx - 5, py - wallDepth + 2, 10, tileSize + wallDepth - 2);
              ctx.fillStyle = matchesHeld ? '#34d399' : '#94a3b8';
              for (let ry = py - wallDepth + 4; ry < py + tileSize - 5; ry += 8) {
                ctx.beginPath();
                ctx.arc(cx, ry, 3.6, 0, Math.PI * 2);
                ctx.fill();
              }
            } else {
              // Monolithe runique de profil avec rainure lumineuse & biseau
              const stoneGrad = ctx.createLinearGradient(slabX, py - wallDepth, slabX + slabW, py + tileSize);
              stoneGrad.addColorStop(0, '#78716c');
              stoneGrad.addColorStop(1, '#44403c');
              ctx.fillStyle = stoneGrad;
              drawRoundedRect(slabX, py - wallDepth + 2, slabW, tileSize + wallDepth - 2, 3);
              ctx.fill();
              ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
              ctx.fillRect(slabX + 1, py - wallDepth + 3, slabW - 2, 2);
              ctx.fillStyle = runeColor;
              ctx.fillRect(cx - 2, py - wallDepth + 6, 4, tileSize - 10);
              ctx.strokeStyle = '#1c1917';
              ctx.lineWidth = 1.4;
              drawRoundedRect(slabX, py - wallDepth + 2, slabW, tileSize + wallDepth - 2, 3);
              ctx.stroke();
            }
          } else {
            ctx.fillStyle = STATE.palette.wallFront;
            ctx.fillRect(px, py - wallDepth, tileSize, tileSize + wallDepth);
            ctx.fillStyle = STATE.palette.wallTop;
            ctx.fillRect(px, py - wallDepth, tileSize, wallDepth);

            const inset = 6;
            const innerX = px + inset;
            const innerW = tileSize - inset * 2;
            if (door.style === 'C') {
              // Herse en fer forgé vue de face avec traverses rivetées
              ctx.fillStyle = '#0f172a';
              ctx.fillRect(innerX, py, innerW, tileSize - 2);
              const ironGrad = ctx.createLinearGradient(innerX, py, innerX + innerW, py);
              ironGrad.addColorStop(0, '#475569');
              ironGrad.addColorStop(0.5, '#94a3b8');
              ironGrad.addColorStop(1, '#334155');
              ctx.fillStyle = ironGrad;
              for (let bx = innerX + 4; bx < innerX + innerW - 2; bx += 7) {
                ctx.fillRect(bx, py + 1, 3.2, tileSize - 4);
              }
              ctx.fillStyle = matchesHeld ? '#10b981' : '#64748b';
              ctx.fillRect(innerX, py + 9, innerW, 3.5);
              ctx.fillRect(innerX, py + tileSize - 13, innerW, 3.5);
            } else {
              // Monolithe runique sculpté vu de face
              const slabGrad = ctx.createLinearGradient(innerX, py, innerX, py + tileSize);
              slabGrad.addColorStop(0, '#68625b');
              slabGrad.addColorStop(1, '#3f3b36');
              ctx.fillStyle = slabGrad;
              drawRoundedRect(innerX, py, innerW, tileSize - 2, 4);
              ctx.fill();
              ctx.strokeStyle = runeColor;
              ctx.lineWidth = 2;
              drawRoundedRect(innerX + 3, py + 3, innerW - 6, tileSize - 8, 3);
              ctx.stroke();
              // Motifs runiques latéraux subtils
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(innerX + 7, py + 8);
              ctx.lineTo(innerX + 7, py + tileSize - 10);
              ctx.moveTo(innerX + innerW - 7, py + 8);
              ctx.lineTo(innerX + innerW - 7, py + tileSize - 10);
              ctx.stroke();
            }
            ctx.strokeStyle = STATE.palette.wallOutline;
            ctx.lineWidth = 1.2;
            ctx.strokeRect(px + 0.5, py - wallDepth + 0.5, tileSize - 1, tileSize + wallDepth - 1);
          }

          ctx.fillStyle = matchesHeld ? '#065f46' : '#292524';
          ctx.beginPath();
          ctx.arc(cx, cy, 11.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = runeColor;
          ctx.lineWidth = 2.2;
          ctx.stroke();
          ctx.fillStyle = '#fef3c7';
          ctx.font = '900 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(door.target), cx, cy + 0.5);
        }
      }
    }

    dessinerHerses(tileSize);
    dessinerDecor(tileSize, W, H, 'mur');

    // 3. Chaudrons Alchimiques 2.5D Orfèvrés (+, −, ×, ÷)
    const nearCaul = findNearbyCauldron(1.55);
    for (const caul of STATE.cauldrons) {
      const cx = (caul.x + 0.5) * tileSize;
      const cy = (caul.y + 0.5) * tileSize;
      const r = tileSize * 0.37;

      if (nearCaul === caul) {
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.65)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Ombre portée au sol
      ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + r * 0.9, r * 1.02, r * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();

      // Anses en fonte sur les côtés
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(cx - r * 0.92, cy, r * 0.26, Math.PI * 0.6, Math.PI * 1.4);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + r * 0.92, cy, r * 0.26, -Math.PI * 0.4, Math.PI * 0.4);
      ctx.stroke();

      // Marmite en fonte dégradée avec bordure rivetée
      const potGrad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 2, cx, cy, r);
      potGrad.addColorStop(0, '#475569');
      potGrad.addColorStop(0.75, '#1e293b');
      potGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = potGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Liquide alchimique bouillonnant
      const liqColor = caul.brewedKey ? '#10b981' : caul.ingredients.length > 0 ? '#f59e0b' : '#0284c7';
      const liqBright = caul.brewedKey ? '#6ee7b7' : caul.ingredients.length > 0 ? '#fde68a' : '#7dd3fc';
      const liqR = r * 0.7;
      ctx.fillStyle = liqColor;
      ctx.beginPath();
      ctx.arc(cx, cy - 1.5, liqR, 0, Math.PI * 2);
      ctx.fill();

      // Bulles ascendantes & reflets dans le liquide
      for (let b = 0; b < 3; b++) {
        const phase = (STATE.time * 1.3 + b * 0.33 + caul.x) % 1;
        const bx = cx + Math.sin(STATE.time * 3 + b * 2.1) * (liqR * 0.45);
        const by = cy + liqR * 0.45 - phase * liqR * 0.95;
        const br = 1.5 + phase * 2.2;
        ctx.fillStyle = liqBright;
        ctx.globalAlpha = Math.max(0, 1 - phase * 0.7);
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Symbole opérateur (+, −, ×, ÷)
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((caul.ops || [caul.op]).join(''), cx, cy - 1.5);

      const preview = caul.brewedKey
        ? `Clé prête : ${caul.brewedKey.value}`
        : caul.ingredients.length > 0
          ? (!STATE.player.heldKey && nearCaul === caul
              ? `[Espace] Reprendre : ${caul.ingredients[caul.ingredients.length - 1].expr}`
              : ecrireRecette(caul.ops || [caul.op], caul.ingredients.map(g => g.value)))
          : `Chaudron ${ecrireRecette(caul.ops || [caul.op], [])}`;
      ctx.font = '800 11px sans-serif';
      const pw = ctx.measureText(preview).width + 12;
      ctx.fillStyle = 'rgba(255, 251, 235, 0.96)';
      drawRoundedRect(cx - pw / 2, cy - r - 23, pw, 16, 6);
      ctx.fill();
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#451a03';
      ctx.fillText(preview, cx, cy - r - 15);
    }

    // 4. Caisses Poussables 2.5D avec relief, cerclages métalliques et indicateur de poussée
    for (const crate of STATE.crates) {
      if (crate.sunk) continue;
      const bounce = crate.pushAnim > 0 ? Math.sin(crate.pushAnim * Math.PI) * 3 : 0;
      const cx = crate.rx * tileSize + 4;
      const cy = crate.ry * tileSize + 2 - bounce;
      const cw = tileSize - 8;
      const depth = 6;

      // Ombre portée au sol
      ctx.fillStyle = 'rgba(28, 25, 23, 0.24)';
      drawRoundedRect(cx + 1, cy + depth + 2, cw, cw - depth, 5);
      ctx.fill();

      // Face avant sombre 2.5D
      ctx.fillStyle = '#78350f';
      drawRoundedRect(cx, cy + depth, cw, cw - depth, 5);
      ctx.fill();

      // Plateau supérieur en chêne clair
      ctx.fillStyle = '#d97706';
      drawRoundedRect(cx, cy, cw, cw - depth, 5);
      ctx.fill();

      // Panneau intérieur et planches
      ctx.fillStyle = '#b45309';
      ctx.fillRect(cx + 4, cy + 4, cw - 8, cw - depth - 8);
      if (crate.felure > 0) {
        ctx.strokeStyle = '#1c1917';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + cw * 0.3, cy + 3);
        ctx.lineTo(cx + cw * 0.45, cy + cw * 0.3);
        ctx.lineTo(cx + cw * 0.35, cy + cw * 0.5);
        if (crate.felure > 1) {
          ctx.moveTo(cx + cw * 0.75, cy + 4);
          ctx.lineTo(cx + cw * 0.6, cy + cw * 0.35);
          ctx.lineTo(cx + cw * 0.7, cy + cw * 0.6);
        }
        ctx.stroke();
      }
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx + 4, cy + (cw - depth) * 0.5);
      ctx.lineTo(cx + cw - 4, cy + (cw - depth) * 0.5);
      ctx.moveTo(cx + 5, cy + 5);
      ctx.lineTo(cx + cw - 5, cy + cw - depth - 5);
      ctx.stroke();

      // Cerclages d'angle en fer + rivets
      ctx.fillStyle = '#475569';
      const rivet = 4;
      ctx.fillRect(cx + 2, cy + 2, rivet, rivet);
      ctx.fillRect(cx + cw - 2 - rivet, cy + 2, rivet, rivet);
      ctx.fillRect(cx + 2, cy + cw - depth - 2 - rivet, rivet, rivet);
      ctx.fillRect(cx + cw - 2 - rivet, cy + cw - depth - 2 - rivet, rivet, rivet);

      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.6;
      drawRoundedRect(cx, cy, cw, cw, 5);
      ctx.stroke();

      // Flèche directionnelle quand le joueur pousse la caisse
      if (cratePushHint && cratePushHint.x === crate.x && cratePushHint.y === crate.y) {
        const ax = (crate.rx + 0.5 + cratePushHint.dx * 0.65) * tileSize;
        const ay = (crate.ry + 0.5 + cratePushHint.dy * 0.65) * tileSize;
        ctx.fillStyle = cratePushHint.blocked ? '#ef4444' : '#10b981';
        ctx.beginPath();
        ctx.arc(ax, ay, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 5. Clés Runiques Orfèvrées au sol
    const nearGroundKey = findNearbyGroundKey(1.2);
    for (const key of STATE.keys) {
      if (key.collected) continue;
      const kx = (key.x + 0.5) * tileSize;
      const ky = (key.y + 0.5) * tileSize + Math.sin(STATE.time * 3.5 + key.id) * 2.5;
      const isNearSwap = nearGroundKey && nearGroundKey.id === key.id && STATE.player.heldKey;
      const gemColors = ['#ef4444', '#10b981', '#3b82f6', '#a855f7'];
      const gemColor = gemColors[key.id % gemColors.length];

      // Halo lumineux pulsant sous la clé
      const haloGrad = ctx.createRadialGradient(kx, ky, 2, kx, ky, tileSize * (isNearSwap ? 0.48 : 0.38));
      haloGrad.addColorStop(0, isNearSwap ? 'rgba(52, 211, 153, 0.55)' : 'rgba(251, 191, 36, 0.45)');
      haloGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(kx, ky, tileSize * (isNearSwap ? 0.48 : 0.38), 0, Math.PI * 2);
      ctx.fill();

      // Ombre portée de la clé
      ctx.fillStyle = 'rgba(28, 25, 23, 0.2)';
      ctx.beginPath();
      ctx.ellipse(kx, ky + 10, 12, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tige dorée avec dégradé métallique et double panneton runique
      const goldGrad = ctx.createLinearGradient(kx - 13, ky - 6, kx + 14, ky + 6);
      goldGrad.addColorStop(0, '#fef08a');
      goldGrad.addColorStop(0.5, '#f59e0b');
      goldGrad.addColorStop(1, '#b45309');

      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 4.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(kx - 2, ky);
      ctx.lineTo(kx + 12, ky);
      ctx.lineTo(kx + 12, ky + 5);
      ctx.moveTo(kx + 8, ky);
      ctx.lineTo(kx + 8, ky + 4);
      ctx.stroke();

      ctx.strokeStyle = goldGrad;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(kx - 2, ky);
      ctx.lineTo(kx + 12, ky);
      ctx.lineTo(kx + 12, ky + 5);
      ctx.moveTo(kx + 8, ky);
      ctx.lineTo(kx + 8, ky + 4);
      ctx.stroke();

      // Anneau ciselé en or
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(kx - 7, ky, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = goldGrad;
      ctx.beginPath();
      ctx.arc(kx - 7, ky, 6.2, 0, Math.PI * 2);
      ctx.fill();

      // Gemme précieuse sertie au cœur de l'anneau
      ctx.fillStyle = gemColor;
      ctx.beginPath();
      ctx.arc(kx - 7, ky, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.beginPath();
      ctx.arc(kx - 8, ky - 1, 1.1, 0, Math.PI * 2);
      ctx.fill();

      // Étiquette parcheminée du calcul
      const labelText = isNearSwap ? `[Espace] Échanger : ${key.expr}` : key.expr;
      ctx.font = '800 11.5px sans-serif';
      const labelW = ctx.measureText(labelText).width + 14;
      ctx.fillStyle = isNearSwap ? 'rgba(236, 253, 245, 0.97)' : 'rgba(255, 251, 235, 0.96)';
      drawRoundedRect(kx - labelW / 2, ky - 27, labelW, 18, 7);
      ctx.fill();
      ctx.strokeStyle = isNearSwap ? '#10b981' : '#d97706';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = isNearSwap ? '#065f46' : '#451a03';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelText, kx, ky - 18);
    }

    // 6. Bestiaire d'Ennemis Expressifs 2.5D
    for (const en of STATE.enemies) {
      if (en.hp <= 0) continue;
      const ex = en.x * tileSize;
      const ey = en.y * tileSize;
      const er = tileSize * (en.type === 'golem' ? 0.37 : 0.31);
      const hop = Math.abs(Math.sin(STATE.time * 5 + ex)) * 2.5;

      // Ombre au sol
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.beginPath();
      ctx.ellipse(ex, ey + er * 0.85, er * 0.92, er * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();

      if (en.type === 'blob') {
        // Blob Émeraude rebondissant avec noyau et couronne de bulles
        ctx.fillStyle = en.hurtTimer > 0 ? '#ffffff' : '#10b981';
        ctx.beginPath();
        ctx.ellipse(ex, ey - hop * 0.5, er * 1.06, er * 0.86, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#065f46';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        // Cœur lumineux intérieur
        ctx.fillStyle = 'rgba(167, 243, 208, 0.35)';
        ctx.beginPath();
        ctx.ellipse(ex, ey - hop * 0.5 + 2, er * 0.58, er * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
        // Reflet gélatineux
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath();
        ctx.ellipse(ex - er * 0.34, ey - er * 0.32 - hop * 0.5, 4.2, 2.5, -0.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (en.type === 'archer') {
        // Squelette Archer avec ligne de visée, carquois et arc
        if (en.aiming) {
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.65)';
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(ex, ey);
          ctx.lineTo(ex + Math.cos(en.facing) * tileSize * 3.5, ey + Math.sin(en.facing) * tileSize * 3.5);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        // Carquois dans le dos
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ex - Math.cos(en.facing) * 6 - 3, ey - Math.sin(en.facing) * 6 - 6);
        ctx.lineTo(ex - Math.cos(en.facing) * 6 + 3, ey - Math.sin(en.facing) * 6 + 5);
        ctx.stroke();

        ctx.fillStyle = en.hurtTimer > 0 ? '#ffffff' : '#334155';
        ctx.beginPath();
        ctx.arc(ex, ey, er, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(ex, ey - 2, er * 0.65, 0, Math.PI * 2);
        ctx.fill();
        // Arc tendu & corde
        const bowX = ex + Math.cos(en.facing) * 6.5;
        const bowY = ey + Math.sin(en.facing) * 6.5;
        ctx.strokeStyle = 'rgba(241, 245, 249, 0.55)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bowX + Math.cos(en.facing - 0.9) * er * 0.8, bowY + Math.sin(en.facing - 0.9) * er * 0.8);
        ctx.lineTo(bowX + Math.cos(en.facing + 0.9) * er * 0.8, bowY + Math.sin(en.facing + 0.9) * er * 0.8);
        ctx.stroke();
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(bowX, bowY, er * 0.8, en.facing - 0.9, en.facing + 0.9);
        ctx.stroke();
      } else if (en.type === 'shield') {
        // Scarabée Bouclier Frontal avec élytres et grand bouclier en bronze
        ctx.fillStyle = en.hurtTimer > 0 ? '#ffffff' : '#b45309';
        ctx.beginPath();
        ctx.arc(ex, ey, er, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        // Séparation des élytres
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(ex - Math.cos(en.facing) * er * 0.7, ey - Math.sin(en.facing) * er * 0.7);
        ctx.lineTo(ex + Math.cos(en.facing) * er * 0.6, ey + Math.sin(en.facing) * er * 0.6);
        ctx.stroke();
        // Grand bouclier frontal en bronze
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.arc(ex, ey, er + 3.5, en.facing - 0.95, en.facing + 0.95);
        ctx.stroke();
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(ex, ey, er + 5.5, en.facing - 0.9, en.facing + 0.9);
        ctx.stroke();
      } else if (en.type === 'golem') {
        // Golem de Pierre massif avec épaules en relief et fissure incandescente
        ctx.fillStyle = en.hurtTimer > 0 ? '#ffffff' : '#64748b';
        drawRoundedRect(ex - er, ey - er, er * 2, er * 2, 7);
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = 'rgba(226, 232, 240, 0.25)';
        ctx.fillRect(ex - er + 2, ey - er + 2, er * 2 - 4, 3);
        // Fissure runique lumineuse
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(ex - 5, ey - 4);
        ctx.lineTo(ex + 2, ey + 3);
        ctx.lineTo(ex + 6, ey - 2);
        ctx.stroke();
      } else if (en.type === 'wisp') {
        // Feu Follet Spectral flottant avec halo violet
        const floatY = Math.sin(STATE.time * 6 + ex) * 3;
        const wGlow = ctx.createRadialGradient(ex, ey + floatY, 2, ex, ey + floatY, er * 1.45);
        wGlow.addColorStop(0, 'rgba(168, 85, 247, 0.45)');
        wGlow.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.fillStyle = wGlow;
        ctx.beginPath();
        ctx.arc(ex, ey + floatY, er * 1.45, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = en.hurtTimer > 0 ? '#ffffff' : '#a855f7';
        ctx.beginPath();
        ctx.arc(ex, ey + floatY, er * 0.88, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f3e8ff';
        ctx.beginPath();
        ctx.arc(ex, ey + floatY - 1, er * 0.42, 0, Math.PI * 2);
        ctx.fill();
      } else if (en.type === 'guardian') {
        // Gardien runique : un bloc de pierre, une rune qui rougit avant la
        // charge, des étoiles quand il est étourdi.
        const prep = en.mode === 'prepare';
        ctx.fillStyle = en.hurtTimer > 0 ? '#ffffff' : prep ? '#b91c1c' : '#0f766e';
        drawRoundedRect(ex - er, ey - er * 1.1, er * 2, er * 1.9, 6);
        ctx.fill();
        ctx.strokeStyle = '#134e4a';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = prep ? '#fde68a' : '#5eead4';
        ctx.beginPath();
        ctx.moveTo(ex, ey - er * 0.75);
        ctx.lineTo(ex + er * 0.35, ey - er * 0.2);
        ctx.lineTo(ex, ey + er * 0.35);
        ctx.lineTo(ex - er * 0.35, ey - er * 0.2);
        ctx.closePath();
        ctx.fill();
        if (en.mode === 'souffle') {
          ctx.fillStyle = '#facc15';
          for (let k = 0; k < 3; k++) {
            const a = STATE.time * 4 + k * 2.1;
            ctx.beginPath();
            ctx.arc(ex + Math.cos(a) * er * 0.9, ey - er * 1.35 + Math.sin(a) * 3, 2.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (en.type === 'sapper') {
        // Sapeur : une taupe brune, une pioche, et l'avancée de son travail.
        ctx.fillStyle = en.hurtTimer > 0 ? '#ffffff' : '#a16207';
        ctx.beginPath();
        ctx.ellipse(ex, ey - hop * 0.3, er * 0.95, er * 0.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#713f12';
        ctx.lineWidth = 2;
        ctx.stroke();
        const ang = en.facing + Math.sin(STATE.time * (en.travail > 0 ? 14 : 3)) * 0.5;
        ctx.strokeStyle = '#57534e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ex, ey);
        ctx.lineTo(ex + Math.cos(ang) * er * 1.5, ey + Math.sin(ang) * er * 1.5);
        ctx.stroke();
        if (en.travail > 0) {
          ctx.strokeStyle = '#dc2626';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(ex, ey - er * 1.45, 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, en.travail / 3.5));
          ctx.stroke();
        }
      } else {
        // Mage Inverseur avec chapeau pointu et étoile dorée
        ctx.fillStyle = en.hurtTimer > 0 ? '#ffffff' : '#4f46e5';
        ctx.beginPath();
        ctx.arc(ex, ey, er * 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#312e81';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.fillStyle = '#312e81';
        ctx.beginPath();
        ctx.moveTo(ex, ey - er * 1.48);
        ctx.lineTo(ex - er * 0.74, ey - 2);
        ctx.lineTo(ex + er * 0.74, ey - 2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(ex, ey - er * 0.65, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // L'anneau blanc du coup reçu, qui s'élargit et s'efface.
      if (en.hurtTimer > 0) {
        const k = 1 - en.hurtTimer / 0.3;
        ctx.save();
        ctx.globalAlpha = 0.9 * (1 - k);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(ex, ey, er * (1.1 + k), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Yeux expressifs de l'ennemi
      if (en.type !== 'wisp') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 4.5, ey - 1, 2.6, 0, Math.PI * 2);
        ctx.arc(ex + 4.5, ey - 1, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(ex - 4.5 + Math.cos(en.facing) * 0.8, ey - 1 + Math.sin(en.facing) * 0.8, 1.3, 0, Math.PI * 2);
        ctx.arc(ex + 4.5 + Math.cos(en.facing) * 0.8, ey - 1 + Math.sin(en.facing) * 0.8, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Jauge de PV si blessé
      if (en.hp < en.maxHp) {
        const bw = er * 1.8;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
        ctx.fillRect(ex - bw / 2, ey - er - 11, bw, 4);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(ex - bw / 2, ey - er - 11, bw * Math.max(0, en.hp / en.maxHp), 4);
      }
    }

    // 7. Projectiles (flèches & orbes renvoyables)
    for (const pr of STATE.projectiles) {
      const px = pr.x * tileSize;
      const py = pr.y * tileSize;
      ctx.fillStyle = pr.fromPlayer ? '#38bdf8' : pr.invert ? '#c084fc' : '#f97316';
      ctx.beginPath();
      ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // LA PARADE SE LIT : à portée d'épée, le projectile s'entoure d'un
      // anneau bleu pointillé — c'est le moment de frapper.
      const pj = STATE.player;
      const portee = 1.55 + (STATE.relics.has('blade') ? 0.35 : 0) + 0.35;
      if (!pr.fromPlayer && pj && Math.hypot(pr.x - pj.x, pr.y - pj.y) <= portee) {
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, 11, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 8. Joueur Chevalier Aventurier 2.5D Orfèvré
    {
      const p = STATE.player;
      const px = p.x * tileSize;
      const py = p.y * tileSize;
      const pr = 0.32 * tileSize;
      const bob = p.isMoving ? Math.sin(STATE.time * 15) * 2.3 : Math.sin(STATE.time * 3) * 0.7;

      if (STATE.relics.has('mirror') && !(p.miroir > 0)) {
        ctx.save();
        ctx.globalAlpha = 0.45 + Math.sin(STATE.time * 4) * 0.15;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(px, py, pr * 1.55, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Arc d'attaque à l'épée
      if (p.swingTimer > 0) {
        ctx.save();
        ctx.strokeStyle = p.isWhirlwind ? 'rgba(56, 189, 248, 0.8)' : 'rgba(251, 191, 36, 0.85)';
        ctx.lineWidth = 6.5;
        ctx.beginPath();
        if (p.isWhirlwind) {
          ctx.arc(px, py, tileSize * 1.48, 0, Math.PI * 2);
        } else {
          ctx.arc(px, py, tileSize * 1.28, p.facingAngle - 1.1, p.facingAngle + 1.1);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Ombre au sol
      ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
      ctx.beginPath();
      ctx.ellipse(px, py + pr * 0.88, pr * 0.95, pr * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cape cramoisie ondulante dans le dos
      const capeWave = Math.sin(STATE.time * (p.isMoving ? 14 : 4)) * 2;
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.arc(px - Math.cos(p.facingAngle) * 5 + capeWave * 0.4, py - Math.sin(p.facingAngle) * 5 + bob + 1, pr * 0.96, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Épaulières métalliques & cuirasse d'azur
      const armorGrad = ctx.createLinearGradient(px - pr, py - pr, px + pr, py + pr);
      armorGrad.addColorStop(0, p.invulnTimer > 0 && Math.floor(STATE.time * 16) % 2 === 0 ? '#fecaca' : '#3b82f6');
      armorGrad.addColorStop(1, '#1d4ed8');
      ctx.fillStyle = armorGrad;
      ctx.beginPath();
      ctx.arc(px, py + bob, pr * 0.84, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1e3a8a';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Épaulières dorées/argentées
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(px - pr * 0.72, py + bob - 1, pr * 0.34, 0, Math.PI * 2);
      ctx.arc(px + pr * 0.72, py + bob - 1, pr * 0.34, 0, Math.PI * 2);
      ctx.fill();

      // Casque à visière & panache doré
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(px, py - 4 + bob, pr * 0.58, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Fente de visière sombre & panache
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(px + Math.cos(p.facingAngle) * 2.5 - 4, py - 5 + bob + Math.sin(p.facingAngle) * 2, 8, 2.5);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(px - Math.cos(p.facingAngle) * 3, py - 8 + bob, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Épée runique avec garde dorée et lame brillante
      const swordAng = p.facingAngle + (p.swingTimer > 0 ? Math.sin(p.swingTimer * 25) * 1.4 : 0.45);
      const sx1 = px + Math.cos(swordAng) * (pr * 0.65);
      const sy1 = py + bob + Math.sin(swordAng) * (pr * 0.65);
      const sx2 = px + Math.cos(swordAng) * (pr * 1.9);
      const sy2 = py + bob + Math.sin(swordAng) * (pr * 1.9);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.stroke();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.stroke();
      // Garde dorée
      const gx = px + Math.cos(swordAng) * (pr * 0.85);
      const gy = py + bob + Math.sin(swordAng) * (pr * 0.85);
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(gx, gy, 3.6, 0, Math.PI * 2);
      ctx.fill();

      // Badge clé tenue au-dessus du héros
      if (p.heldKey) {
        const badge = `🔑 ${p.heldKey.expr}`;
        ctx.font = '800 11px sans-serif';
        const bw = ctx.measureText(badge).width + 10;
        ctx.fillStyle = '#fef3c7';
        drawRoundedRect(px - bw / 2, py - pr - 25 + bob, bw, 16, 6);
        ctx.fill();
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#78350f';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badge, px, py - pr - 17 + bob);
      }
    }

    // 9. Particules & Textes flottants
    for (const pt of STATE.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x * tileSize, pt.y * tileSize, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (const ft of STATE.floatingTexts) {
      ctx.font = '900 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x * tileSize, ft.y * tileSize);
    }

    ctx.restore();

    ctx.save();
    ctx.scale(dpr, dpr);
    dessinerPlan(viewW, viewH, worldW, worldH);
    ctx.restore();
  }

  /* ==========================================================================
     11. MISE À JOUR HUD & CONTRÔLES UTILISATEUR
     ========================================================================== */
  function updateHUD() {
    const p = STATE.player;
    if (!p) return;

    const heartsEl = racine.getElementById('hud-hearts');
    if (heartsEl) {
      let heartsHtml = '';
      for (let i = 0; i < p.maxHp; i++) {
        heartsHtml += i < p.hp ? '❤️' : '🖤';
      }
      heartsEl.textContent = heartsHtml;
    }

    const floorEl = racine.getElementById('hud-floor');
    if (floorEl) {
      floorEl.textContent = `Étage ${STATE.floor} • ${STATE.palette.name}`;
    }

    const keySlotEl = racine.getElementById('hud-key-slot');
    if (keySlotEl) {
      keySlotEl.textContent = p.heldKey ? `Clé : ${p.heldKey.expr}` : 'Aucune clé';
    }

    const lblPrimary = racine.getElementById('lbl-primary-action');
    const near = findNearbyCauldron(1.55);
    const nearKey = findNearbyGroundKey(1.2);
    if (lblPrimary) {
      if (near && near.brewedKey) {
        lblPrimary.textContent = `Prendre Clé ${near.brewedKey.value} (Espace)`;
      } else if (near && p.heldKey) {
        lblPrimary.textContent = `Verser dans le chaudron (Espace)`;
      } else if (near && !p.heldKey && near.ingredients.length > 0) {
        lblPrimary.textContent = `Reprendre Clé ${near.ingredients[near.ingredients.length - 1].expr} (Espace)`;
      } else if (nearKey) {
        lblPrimary.textContent = p.heldKey ? 'Échanger clé (Espace)' : 'Prendre clé (Espace)';
      } else if (p.heldKey) {
        lblPrimary.textContent = 'Poser clé / Épée (Espace)';
      } else {
        lblPrimary.textContent = 'Épée / Action (Espace)';
      }
    }

    const caulStatusEl = racine.getElementById('hud-cauldron-status');
    const btnClear = racine.getElementById('btn-cauldron-clear');
    if (caulStatusEl) {
      const activeCaul = STATE.cauldrons.find(c => c.brewedKey || c.ingredients.length > 0);
      if (activeCaul) {
        if (activeCaul.brewedKey) {
          caulStatusEl.textContent = `Chaudron (${activeCaul.op}) : Clé ${activeCaul.brewedKey.value} prête !`;
        } else {
          caulStatusEl.textContent = `Chaudron : ${ecrireRecette(activeCaul.ops || [activeCaul.op], activeCaul.ingredients.map(g => g.value))}`;
        }
      } else if (STATE.cauldrons.length > 0) {
        caulStatusEl.textContent = `Chaudron (${STATE.cauldrons[0].op}) prêt`;
      } else {
        caulStatusEl.textContent = 'Aucun chaudron';
      }
    }
    if (btnClear) {
      btnClear.disabled = !near || (near.ingredients.length === 0 && !near.brewedKey);
    }
  }

  function screenToWorldCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const viewW = rect.width;
    const viewH = rect.height;
    const H = STATE.grid.length;
    const W = STATE.grid[0].length;
    const tileSize = Math.max(36, Math.min(56, Math.floor(Math.min((viewW - 40) / Math.min(W, 20), (viewH - 40) / Math.min(H, 14)))));
    const worldW = W * tileSize;
    const worldH = H * tileSize;
    const camX = worldW <= viewW ? (worldW - viewW) / 2 : Math.max(0, Math.min(worldW - viewW, STATE.player.x * tileSize - viewW / 2));
    const camY = worldH <= viewH ? (worldH - viewH) / 2 : Math.max(0, Math.min(worldH - viewH, STATE.player.y * tileSize - viewH / 2));
    return {
      tx: Math.floor((clientX - rect.left + camX) / tileSize),
      ty: Math.floor((clientY - rect.top + camY) / tileSize),
      wx: (clientX - rect.left + camX) / tileSize,
      wy: (clientY - rect.top + camY) / tileSize
    };
  }

  // Souris active uniquement en Mode Éditeur pour placer des tuiles
  canvas.addEventListener('mousedown', (ev) => {
    if (ev.button !== 0 || !STATE.grid.length || !STATE.player || STATE.paused || !STATE.editorMode) return;
    sfx.init();
    const pos = screenToWorldCoords(ev.clientX, ev.clientY);
    if (pos.ty > 0 && pos.ty < STATE.grid.length - 1 && pos.tx > 0 && pos.tx < STATE.grid[0].length - 1) {
      const t = STATE.editorTool;
      if (t === '.' || t === '#' || t === '~' || t === 'I') {
        STATE.grid[pos.ty][pos.tx] = t;
      } else if (t === 'C') {
        STATE.crates.push({ x: pos.tx, y: pos.ty, rx: pos.tx, ry: pos.ty, sunk: false, sliding: false });
      } else if (t === 'K') {
        const val = MathFactory.randInt(3, 12);
        STATE.keys.push({ id: Date.now(), x: pos.tx, y: pos.ty, expr: String(val), value: val, collected: false });
      } else if (t === 'D') {
        const target = STATE.keys[0]?.value || 6;
        STATE.doors.push({ x: pos.tx, y: pos.ty, target, style: 'B', opened: false });
      } else if (t === '+' || t === '*') {
        STATE.cauldrons.push({ x: pos.tx, y: pos.ty, op: t === '*' ? '×' : '+', ingredients: [], brewedKey: null });
      } else if (t === 'E') {
        STATE.grid[STATE.exitPos.y][STATE.exitPos.x] = '.';
        STATE.exitPos = { x: pos.tx, y: pos.ty };
        STATE.grid[pos.ty][pos.tx] = 'E';
      }
    }
  });

  function toggleEditorSidebar() {
    const sidebar = racine.getElementById('editor-sidebar');
    const openBtn = racine.getElementById('btn-open-sidebar');
    const isCollapsed = sidebar.classList.toggle('collapsed');
    openBtn.style.display = isCollapsed ? 'inline-flex' : 'none';
  }

  racine.getElementById('btn-open-sidebar').addEventListener('click', toggleEditorSidebar);
  racine.getElementById('btn-close-sidebar').addEventListener('click', toggleEditorSidebar);

  racine.getElementById('btn-toggle-editor').addEventListener('click', (e) => {
    STATE.editorMode = !STATE.editorMode;
    e.target.textContent = STATE.editorMode ? '✅ Quitter Mode Éditeur' : 'Activer Mode Éditeur';
    showBanner(STATE.editorMode ? 'Mode Éditeur actif : cliquez sur la grille.' : 'Retour au mode jeu.', 'info', 2000);
  });

  racine.querySelectorAll('#editor-tools .tool-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      racine.querySelectorAll('#editor-tools .tool-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      STATE.editorTool = btn.dataset.tool;
    });
  });

  // LE PARTAGE D'UN NIVEAU PAR LIEN N'EST PAS PORTÉ : il servait l'éditeur,
  // que Rémy a voulu caché, et copiait dans le presse-papiers hors du jeu.

  ecouter(window, 'keydown', (e) => {
    if (!clavierPourNous(e)) return;
    // TAB N'EST PLUS VOLÉ : il ouvrait l'atelier, que Rémy a voulu caché, et
    // il sert à l'élève qui navigue au clavier.
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    if (!KEYS_DOWN[e.code]) {
      KEYS_DOWN[e.code] = true;
      if (e.code === 'Space' && !STATE.paused && !STATE.editorMode) {
        sfx.init();
        spaceHoldStart = performance.now();
        spaceTriggered = false;
      }
    }

    if (STATE.paused) return;

    if (e.code === 'KeyE') {
      const caul = findNearbyCauldron(1.55);
      if (caul) interactWithCauldron(caul);
    } else if (e.code === 'KeyX') {
      clearNearestCauldron();
    } else if (e.code === 'KeyH') {
      triggerHintTrail();
    } else if (e.code === 'KeyU') {
      undoLastAction();
    } else if (e.code === 'KeyG') {
      const lvl = DungeonGenerator.generate(STATE.floor, STATE.rank, STATE.sizePreset);
      loadLevelData(lvl, true);
      showBanner('Nouveau labyrinthe généré !', 'info', 2000);
    }
  });

  ecouter(window, 'keyup', (e) => {
    if (e.code === 'Space') {
      if (!spaceTriggered && !STATE.paused && !STATE.editorMode) {
        performContextualAction();
      }
      spaceHoldStart = 0;
      spaceTriggered = false;
    }
    KEYS_DOWN[e.code] = false;
  });

  // Modales et boutons HUD
  racine.querySelectorAll('#rank-choices .choice-card').forEach(card => {
    card.addEventListener('click', () => {
      racine.querySelectorAll('#rank-choices .choice-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      STATE.rank = card.dataset.rank;
    });
  });

  racine.querySelectorAll('#size-choices .choice-card').forEach(card => {
    card.addEventListener('click', () => {
      racine.querySelectorAll('#size-choices .choice-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      STATE.sizePreset = card.dataset.size;
    });
  });

  racine.getElementById('btn-start-adventure').addEventListener('click', () => {
    sfx.init();
    racine.getElementById('modal-start').classList.add('hidden');
    STATE.floor = 1;
    STATE.relics.clear();
    const lvl = DungeonGenerator.generate(STATE.floor, STATE.rank, STATE.sizePreset);
    loadLevelData(lvl, false);
    STATE.paused = false;
    showBanner(lvl.tutorialTip || `Bienvenue dans le ${STATE.palette.name} !`, 'success', 3600);
  });

  racine.getElementById('btn-primary-action').addEventListener('click', performContextualAction);
  racine.getElementById('btn-cauldron-clear').addEventListener('click', clearNearestCauldron);
  racine.getElementById('btn-hint').addEventListener('click', triggerHintTrail);
  racine.getElementById('btn-undo').addEventListener('click', undoLastAction);
  racine.getElementById('btn-new').addEventListener('click', () => {
    const lvl = DungeonGenerator.generate(STATE.floor, STATE.rank, STATE.sizePreset);
    loadLevelData(lvl, true);
    showBanner('Nouveau labyrinthe généré !', 'info', 2000);
  });

  racine.getElementById('btn-grimoire').addEventListener('click', () => {
    racine.getElementById('modal-grimoire').classList.remove('hidden');
  });
  racine.getElementById('btn-close-grimoire').addEventListener('click', () => {
    racine.getElementById('modal-grimoire').classList.add('hidden');
  });

  racine.getElementById('btn-main-menu').addEventListener('click', () => {
    STATE.paused = true;
    ecrireRecords();
    racine.getElementById('modal-start').classList.remove('hidden');
  });

  racine.getElementById('btn-restart-run').addEventListener('click', () => {
    racine.getElementById('modal-gameover').classList.add('hidden');
    STATE.floor = 1;
    STATE.relics.clear();
    const lvl = DungeonGenerator.generate(STATE.floor, STATE.rank, STATE.sizePreset);
    loadLevelData(lvl, false);
    STATE.paused = false;
  });

  // Initialisation au chargement
  let lastFrameTime = performance.now();
  function mainLoop(now) {
    if (arrete) return;
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    updateSimulation(dt);
    renderFrame();
    idBoucle = requestAnimationFrame(mainLoop);
  }

  // PAS D'ATTENTE DE « onload » : un module arrive après le chargement.
  appliquerLesReglages();
  ecrireRecords();
  brancherLeDoigt();
  const initialLevel = DungeonGenerator.generate(1, STATE.rank, STATE.sizePreset);
  loadLevelData(initialLevel, false);
  idBoucle = requestAnimationFrame(mainLoop);

  // ── TOUT S'ARRÊTE EN QUITTANT ───────────────────────────────────────────
  function arreter() {
    if (arrete) return;
    arrete = true;
    if (idBoucle) cancelAnimationFrame(idBoucle);
    ecouteurs.forEach(([c, t, f, o]) => c.removeEventListener(t, f, o));
    ecouteurs.length = 0;
    sfx.muted = true;
    try { if (sfx.ctx) sfx.ctx.close(); } catch (e) { /* déjà fermé */ }
  }

  return { arreter, etat: () => STATE };
}

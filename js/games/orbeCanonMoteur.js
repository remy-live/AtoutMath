// ORBE-CANON : OVERDRIVE — le jeu de Rémy, porté.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 15 décembre, en joignant sa page : « tu peux me l'inclure en tant que
// jeu ». Puis, devant le choix entre des billes à calculs (A) et le jeu tel
// quel (C) : « le A et le C, ce serait un réglage ». Ce fichier est SA page —
// son script dans l'ordre, ses mondes, ses ennemis, ses bonus — ; les valeurs
// et leurs écritures sont dans orbeCanonRegles.js, le pont vers la séance dans
// orbeCanon.js.
//
// CE QUI A CHANGÉ PAR RAPPORT À SA PAGE, ET POURQUOI :
//
//   · LE JEU VIT DANS UNE RACINE D'OMBRE, pas dans la fenêtre : ses styles
//     posaient `*` et `html, body`. Sa taille se prend sur la boîte
//     (ResizeObserver), non sur la fenêtre.
//   · PLUS DE TAILWIND NI DE POLICES DISTANTES : sa page chargeait les deux
//     depuis un CDN, que la politique de sécurité du site refuse, et que le
//     mode hors ligne n'aurait pas eus. Ses classes sont traduites en une
//     feuille à elle (préfixe `oc-`, vérifié libre), aux mêmes couleurs.
//   · TOUT S'ARRÊTE EN QUITTANT : la boucle, le clavier, le son, l'observateur.
//     Le clavier n'est écouté que quand le jeu est à l'écran.
//   · PAS D'ATTENTE DE `onload` : un module arrive après le chargement.
//   · « 7.0s » s'écrit « 7,0 s », et « 45% » « 45 % ».
//   · LE MODE CALCUL : une écriture sur chaque bille, une seule teinte pour
//     toutes, pas de halo sur deux billes voisines égales (il donnait la
//     réponse), des billes d'un tiers plus grandes. Voir orbeCanonRegles.js.
//   · UN ÉCLAT ET UNE VICTOIRE REMONTENT au logiciel (`options.surEclat`,
//     `options.surVictoire`), rien d'autre.

import { OPERATIONS_OC, tirerValeurs, etiquette, ecrituresDe } from './orbeCanonRegles.js';

/** Ses styles, traduits. (Sans accent grave dans ce gabarit : il fermerait la chaîne.) */
export const STYLE_ORBE = `
    :host { display: block; position: relative; width: 100%; height: 100%; overflow: hidden;
      background: #030612; color: #f1f5f9;
      font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      -webkit-font-smoothing: antialiased; }
    * { box-sizing: border-box; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
    .hidden { display: none !important; }
    canvas { position: absolute; inset: 0; display: block; width: 100%; height: 100%; touch-action: none; }
    button { font: inherit; color: inherit; cursor: pointer; }
    button:focus-visible { outline: 3px solid #fde047; outline-offset: 2px; }

    .oc-panneau { background: rgba(10, 16, 34, 0.82); border: 1px solid rgba(148, 163, 184, 0.22);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45); border-radius: 16px;
      -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); }
    .oc-etiq { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: .06em; color: #94a3b8; }
    .oc-val { font-weight: 900; font-size: 20px; line-height: 1.15; color: #fff; font-variant-numeric: tabular-nums; }
    .oc-petit { font-size: 15px; }
    .oc-gras { font-weight: 800; font-size: 13px; }
    .oc-ambre { color: #fbbf24; } .oc-ciel { color: #7dd3fc; } .oc-vert { color: #34d399; } .oc-rose { color: #fb7185; }
    .oc-sep { width: 1px; height: 28px; background: rgba(51, 65, 85, .8); flex: none; }

    .oc-haut { position: absolute; top: 0; left: 0; right: 0; z-index: 2; pointer-events: none;
      padding: 10px 12px 0; display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 8px; }
    .oc-hud { pointer-events: auto; display: flex; align-items: center; gap: 14px; padding: 8px 14px; }
    .oc-jauge-mots { display: flex; justify-content: space-between; gap: 8px; font-size: 11px; font-weight: 800; margin-bottom: 4px; }
    .oc-jauge-fond { width: 160px; height: 10px; border-radius: 99px; padding: 2px; background: rgba(15, 23, 42, .9); border: 1px solid rgba(51, 65, 85, .8); }
    .oc-jauge-plein { height: 100%; border-radius: 99px; background: linear-gradient(90deg, #34d399, #38bdf8, #f43f5e); transition: width .15s; }
    .oc-banniere { padding: 8px 14px; font-size: 13px; font-weight: 800; color: #67e8f9; border-color: rgba(34, 211, 238, .4); }
    .oc-coin { pointer-events: auto; display: flex; align-items: center; gap: 6px; }
    .oc-plasma { padding: 8px 12px; font-size: 12px; font-weight: 800; color: #fda4af; border-color: rgba(244, 63, 94, .5); }
    .oc-plasma.flex { display: flex; }
    .oc-btn-haut { min-height: 40px; padding: 8px 12px; font-size: 14px; font-weight: 800; border-radius: 14px; }
    @media (hover: hover) {
      .oc-btn-haut:hover { border-color: rgba(56, 189, 248, .6); }
    }

    .oc-bas { position: absolute; bottom: 0; left: 0; right: 0; z-index: 2; pointer-events: none;
      padding: 0 8px 10px; display: flex; justify-content: center; }
    .oc-barre { pointer-events: auto; display: flex; align-items: center; gap: 8px; padding: 8px 12px;
      border-radius: 22px; max-width: 100%; overflow-x: auto; }
    .oc-bonus { position: relative; flex: none; display: flex; flex-direction: column; align-items: center; justify-content: center;
      min-width: 60px; min-height: 48px; padding: 6px 10px; border-radius: 14px;
      background: rgba(15, 23, 42, .92); border: 1px solid rgba(51, 65, 85, .85);
      transition: transform .14s, box-shadow .18s, opacity .18s; }
    @media (hover: hover) {
      .oc-bonus:not(:disabled):hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(56, 189, 248, .28); }
    }
    .oc-bonus:not(:disabled):active { transform: scale(.94); }
    .oc-bonus:disabled { opacity: .38; cursor: not-allowed; }
    .oc-bonus--demi { flex-direction: row; gap: 6px; font-weight: 900; font-size: 14px; color: #bae6fd;
      background: linear-gradient(180deg, rgba(14, 165, 233, .3), rgba(79, 70, 229, .3)); border-color: rgba(56, 189, 248, .5); }
    .oc-bonus--nova { background: linear-gradient(180deg, rgba(245, 158, 11, .25), rgba(88, 28, 135, .4)); border-color: rgba(251, 191, 36, .5); }
    .oc-bonus--tir { flex-direction: row; gap: 6px; font-weight: 900; font-size: 14px; color: #ffe4e6;
      background: linear-gradient(180deg, rgba(244, 63, 94, .4), rgba(136, 19, 55, .5)); border-color: rgba(251, 113, 133, .6); }
    .oc-ico { font-size: 18px; line-height: 1; }
    .oc-nom { font-size: 12px; font-weight: 800; color: #cbd5e1; margin-top: 2px; }
    .oc-compte { position: absolute; top: -6px; right: -6px; min-width: 20px; height: 20px; padding: 0 4px; border-radius: 99px;
      font-size: 12px; font-weight: 900; color: #020617; display: flex; align-items: center; justify-content: center; }
    .oc-c-ciel { background: #38bdf8; } .oc-c-cyan { background: #22d3ee; } .oc-c-fuchsia { background: #e879f9; }
    .oc-c-ambre { background: #fbbf24; } .oc-c-rose { background: #fb7185; }
    .oc-suivante { min-width: 22px; height: 22px; padding: 0 4px; border-radius: 99px; border: 1px solid rgba(255, 255, 255, .6);
      display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 900; color: #fff; }

    .oc-voile { position: absolute; inset: 0; z-index: 3; display: flex; align-items: center; justify-content: center;
      padding: 14px; background: rgba(2, 6, 23, .78); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); overflow-y: auto; }
    .oc-voile--galerie { z-index: 4; }
    .oc-carte { max-width: 520px; width: 100%; padding: 22px; text-align: center; border-radius: 24px;
      border-color: rgba(56, 189, 248, .3); margin: auto; }
    .oc-carte--large { max-width: 860px; text-align: left; }
    .oc-carte-tete { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
    .oc-pastille { display: inline-flex; padding: 3px 12px; border-radius: 99px; font-size: 12px; font-weight: 800;
      text-transform: uppercase; letter-spacing: .06em; background: rgba(14, 165, 233, .16); border: 1px solid rgba(56, 189, 248, .3); margin-bottom: 8px; }
    .oc-titre { margin: 0 0 6px; font-size: clamp(24px, 6vw, 34px); font-weight: 900; color: #fff; letter-spacing: -.01em; }
    .oc-titre2 { margin: 0; font-size: 22px; font-weight: 900; color: #fff; }
    .oc-sous-titre { margin: 0 0 14px; font-size: 15px; line-height: 1.45; color: #cbd5e1; }
    .oc-modes { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 12px; }
    .oc-mode { display: flex; flex-direction: column; gap: 2px; padding: 10px; border-radius: 14px; text-align: center;
      background: rgba(15, 23, 42, .85); border: 2px solid rgba(51, 65, 85, .9); }
    .oc-mode b { font-size: 15px; } .oc-mode span { font-size: 12.5px; color: #94a3b8; }
    .oc-mode[aria-pressed="true"] { border-color: #fbbf24; background: rgba(245, 158, 11, .14); }
    .oc-monde-boite { background: rgba(2, 6, 23, .8); border: 1px solid rgba(30, 41, 59, .9); border-radius: 16px; padding: 10px; margin-bottom: 12px; }
    .oc-monde-ligne { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 6px; }
    .oc-lien { background: none; border: 0; padding: 4px 0; color: #7dd3fc; font-weight: 800; font-size: 13px; text-decoration: underline; }
    .oc-orbes { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: 4px 0; }
    .oc-orbes--centre { justify-content: center; }
    .oc-regles { text-align: left; background: rgba(2, 6, 23, .75); border: 1px solid rgba(30, 41, 59, .9); border-radius: 16px;
      padding: 12px 14px; display: grid; gap: 8px; font-size: 14px; line-height: 1.4; color: #cbd5e1; margin-bottom: 14px; }
    .oc-regles p { margin: 0; } .oc-regles b { color: #fff; }
    .oc-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; background: rgba(2, 6, 23, .8);
      border: 1px solid rgba(30, 41, 59, .9); border-radius: 16px; padding: 12px; margin-bottom: 14px; }
    .oc-actions { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
    .oc-btn-pri { flex: 1 1 200px; min-height: 52px; padding: 12px 18px; border: 0; border-radius: 16px; font-size: 17px; font-weight: 900;
      color: #020617; background: linear-gradient(90deg, #34d399, #38bdf8, #818cf8); box-shadow: 0 10px 24px rgba(14, 165, 233, .25); }
    .oc-btn-pri--monde { background: linear-gradient(90deg, #fcd34d, #34d399, #22d3ee); }
    @media (hover: hover) {
      .oc-btn-pri:hover { filter: brightness(1.08); }
    }
    .oc-btn-sec { min-height: 44px; padding: 8px 16px; border-radius: 14px; font-weight: 800; font-size: 14px;
      background: #1e293b; border: 1px solid #475569; color: #e2e8f0; }
    .oc-btn-sec--grand { flex: 1 1 200px; min-height: 52px; font-size: 17px; }
    .oc-mondes { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; margin-bottom: 14px; }
    .oc-monde { text-align: left; border-radius: 16px; padding: 14px; background: rgba(15, 23, 42, .78); border: 1px solid rgba(51, 65, 85, .85); }
    .oc-monde[aria-pressed="true"] { background: rgba(14, 165, 233, .14); border-color: #fbbf24; }
    .oc-monde-nom { display: flex; justify-content: space-between; gap: 8px; font-weight: 900; color: #fff; margin-bottom: 4px; }
    .oc-monde-nom small { font-size: 11.5px; font-weight: 800; color: #cbd5e1; }
    .oc-monde p { margin: 0 0 8px; font-size: 13px; color: #cbd5e1; line-height: 1.4; }
    .oc-apercu { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;
      background: rgba(2, 6, 23, .8); border: 1px solid rgba(30, 41, 59, .9); border-radius: 16px; padding: 14px; }

    @media (max-width: 767px) {
      .oc-large { display: none !important; }
      .oc-hud { gap: 10px; padding: 6px 10px; }
      .oc-val { font-size: 17px; } .oc-petit { font-size: 13px; }
      .oc-btn-haut { padding: 8px 10px; }
      /* LES NEUF BOUTONS TIENNENT SUR UNE LIGNE DE 350 PX. Mesuré : à
         60 px chacun, la barre défilait de côté et « Tirer » comme l'échange
         de bille sortaient de l'écran. Au téléphone, l'icône suffit — le
         titre de chaque bouton reste dans son infobulle et son nom lu. */
      .oc-barre { gap: 4px; padding: 6px; overflow-x: visible; }
      .oc-barre .oc-sep { display: none; }
      .oc-bonus { min-width: 0; flex: 1 1 0; min-height: 46px; padding: 4px 2px; border-radius: 12px; }
      .oc-nom:not(.oc-nom--garde), .oc-txt { display: none; }
      .oc-compte { top: -5px; right: -3px; min-width: 18px; height: 18px; font-size: 11px; }
      .oc-carte { padding: 16px; }
    }
    @media (prefers-reduced-motion: reduce) { .oc-bonus, .oc-jauge-plein { transition: none; } }
    .oc-egal { font-weight: 900; font-size: 20px; color: #fbbf24; }
`;

/** Son gabarit. */
export const GABARIT_ORBE = `
  <canvas id="gameCanvas"></canvas>

  <header class="oc-haut">
    <div class="oc-panneau oc-hud">
      <div><div class="oc-etiq">Score</div><div id="hudScore" class="oc-val">0</div></div>
      <div class="oc-sep"></div>
      <div><div class="oc-etiq">Combo</div><div id="hudCombo" class="oc-val oc-ambre">x1</div></div>
      <div class="oc-sep"></div>
      <div><div class="oc-etiq">Phase</div><div id="hudStage" class="oc-val oc-ciel oc-petit">1 • Calme</div></div>
      <div class="oc-sep oc-large"></div>
      <div class="oc-jauge oc-large">
        <div class="oc-jauge-mots"><span id="ocVictoire" class="oc-vert">Victoire ≤ 12</span><span id="hudBallCount">22 billes</span><span id="ocMax" class="oc-rose">Max 44</span></div>
        <div class="oc-jauge-fond"><div id="radiusBarFill" class="oc-jauge-plein" style="width: 31%;"></div></div>
      </div>
    </div>

    <div id="statusBanner" class="hidden oc-panneau oc-banniere"><span id="statusBannerText">⏳ RALENTI TEMPOREL ACTIF</span></div>

    <div class="oc-coin">
      <div id="plasmaBadge" class="hidden oc-panneau oc-plasma">⚡ TIR PLASMA • BILLE CONSERVÉE</div>
      <button id="btnOpenWorlds" type="button" class="oc-panneau oc-btn-haut oc-ambre" title="Changer de monde et de dessin d'orbes">🪐 <span class="oc-large">Mondes</span></button>
      <button id="btnSoundToggle" type="button" class="oc-panneau oc-btn-haut" title="Activer ou couper le son" aria-label="Son">🔊</button>
      <button id="btnPauseHelp" type="button" class="oc-panneau oc-btn-haut oc-ciel" title="Pause et règles">⏸ Aide</button>
    </div>
  </header>

  <footer class="oc-bas">
    <div class="oc-panneau oc-barre">
      <button id="btnUturn" type="button" class="oc-bonus oc-bonus--demi" title="Demi-tour 180° (Espace)"><span class="oc-ico">↻</span><span class="oc-txt">180°</span></button>
      <div class="oc-sep"></div>
      <button id="bonusReverse" type="button" class="oc-bonus" title="Inverse le sens et repousse les ennemis (touche 1)"><span class="oc-ico">🔄</span><span class="oc-nom">Sens</span><span id="countReverse" class="oc-compte oc-c-ciel">2</span></button>
      <button id="bonusSlow" type="button" class="oc-bonus" title="Ralenti pendant 7 s (touche 2)"><span class="oc-ico">⏳</span><span class="oc-nom">Ralenti</span><span id="countSlow" class="oc-compte oc-c-cyan">2</span></button>
      <button id="bonusJoker" type="button" class="oc-bonus" title="Une bille Joker (touche 3)"><span class="oc-ico">🌈</span><span class="oc-nom">Joker</span><span id="countJoker" class="oc-compte oc-c-fuchsia">1</span></button>
      <button id="bonusBomb" type="button" class="oc-bonus" title="Une bille Bombe (touche 4)"><span class="oc-ico">💥</span><span class="oc-nom">Bombe</span><span id="countBomb" class="oc-compte oc-c-ambre">1</span></button>
      <button id="bonusLaser" type="button" class="oc-bonus" title="Méga-laser (touche 5)"><span class="oc-ico">⚡</span><span class="oc-nom">Laser</span><span id="countLaser" class="oc-compte oc-c-rose">1</span></button>
      <button id="btnNova" type="button" disabled class="oc-bonus oc-bonus--nova" title="Onde de choc Nova à 100 % (touche N)"><span class="oc-ico">🌟</span><span id="novaChargeLabel" class="oc-nom oc-nom--garde oc-ambre">0 %</span></button>
      <div class="oc-sep"></div>
      <button id="btnSwapBall" type="button" class="oc-bonus oc-bonus--demi" title="Échanger la bille chargée et la suivante (C)"><span id="nextBallDot" class="oc-suivante"></span><span>⇄</span></button>
      <button id="btnFireBall" type="button" class="oc-bonus oc-bonus--tir" title="Tirer (Entrée)"><span class="oc-ico">🔥</span><span class="oc-txt">Tirer</span></button>
    </div>
  </footer>

  <section id="worldGalleryModal" class="hidden oc-voile oc-voile--galerie">
    <div class="oc-panneau oc-carte oc-carte--large">
      <div class="oc-carte-tete">
        <div><div class="oc-pastille oc-ambre">🎨 Mondes et dessins d'orbes</div><h2 class="oc-titre2">Choisis un monde</h2></div>
        <button id="btnCloseWorlds" type="button" class="oc-btn-sec">✕ Fermer</button>
      </div>
      <div id="worldsGrid" class="oc-mondes"></div>
      <div class="oc-apercu">
        <div><div class="oc-etiq oc-ciel">Les orbes du monde choisi :</div><div id="detailedOrbShowcase" class="oc-orbes"></div></div>
        <button id="btnApplyWorld" type="button" class="oc-btn-pri oc-btn-pri--monde">✨ Jouer dans ce monde</button>
      </div>
    </div>
  </section>

  <div id="overlayModal" class="oc-voile">
    <div class="oc-panneau oc-carte">
      <div id="modalBadge" class="oc-pastille oc-ciel">🌌 STATION ORBITALE • ARÈNE COSMIQUE</div>
      <h1 id="modalTitle" class="oc-titre">Orbe-Canon : Overdrive</h1>
      <p id="modalSubtitle" class="oc-sous-titre"></p>
      <div id="modeChoix" class="oc-modes" role="group" aria-label="Le jeu">
        <button type="button" class="oc-mode" data-oc-mode="calcul"><b>🔢 Billes à calculs</b><span>12, 3×4 et 2×6 vont ensemble</span></button>
        <button type="button" class="oc-mode" data-oc-mode="couleurs"><b>🎨 Couleurs seules</b><span>trois billes de même couleur</span></button>
      </div>
      <div class="oc-monde-boite">
        <div class="oc-monde-ligne"><span id="modalWorldLabel" class="oc-ambre oc-gras">🌌 Monde : Nébuleuse Orbitale</span>
          <button id="btnModalPickWorld" type="button" class="oc-lien">Changer de monde →</button></div>
        <div id="modalOrbStrip" class="oc-orbes oc-orbes--centre"></div>
      </div>
      <div id="modalRulesBox" class="oc-regles"></div>
      <div id="modalStatsBox" class="hidden oc-stats">
        <div><div class="oc-etiq">Score</div><div id="statFinalScore" class="oc-val">0</div></div>
        <div><div class="oc-etiq">Ennemis</div><div id="statFinalKills" class="oc-val oc-rose">0</div></div>
        <div><div class="oc-etiq">Meilleur combo</div><div id="statFinalCombo" class="oc-val oc-ambre">x1</div></div>
      </div>
      <div class="oc-actions">
        <button id="btnStartGame" type="button" class="oc-btn-pri">🚀 Lancer la mission</button>
        <button id="btnNextWorld" type="button" class="hidden oc-btn-pri oc-btn-pri--monde">🪐 Monde suivant →</button>
        <button id="btnResumeGame" type="button" class="hidden oc-btn-sec oc-btn-sec--grand">▶ Reprendre</button>
      </div>
    </div>
  </div>
`;

export function monterOrbe(racine, options = {}) {

      // ── CE QUE LE LOGICIEL AJOUTE AUTOUR DE SON SCRIPT ──────────────────────
      let arrete = false;
      let idBoucle = null;
      const ecouteurs = [];
      const ecouter = (cible, type, f, o) => { cible.addEventListener(type, f, o); ecouteurs.push([cible, type, f, o]); };
      const uneDecimale = (v) => v.toFixed(1).replace('.', ',');
      /** Le clavier est à nous quand le jeu est à l'écran, et pas pendant qu'on tape ailleurs. */
      const clavierPourNous = (e) => {
        const hote = racine.host;
        if (!hote || !hote.isConnected || !hote.getClientRects().length) return false;
        const t = e.target;
        return !(t && t !== hote && t.closest && t.closest('input, textarea, select, [contenteditable="true"]'));
      };
      const lire = (cle) => { try { return localStorage.getItem(cle); } catch (e) { return null; } };
      const ecrire = (cle, v) => { try { localStorage.setItem(cle, v); } catch (e) { /* refusé : tant pis */ } };

      // ── LE MODE : BILLES À CALCULS, OU COULEURS SEULES ──────────────────────
      // Rémy : « le A et le C, ce serait un réglage ». Imposé par la séance,
      // le choix quitte le menu ; laissé à l'élève, son dernier choix revient.
      const MODES = { calcul: 1, couleurs: 1 };
      const impose = MODES[options.mode] ? options.mode : null;
      let modeJeu = impose || (MODES[lire('orbe-canon-mode')] ? lire('orbe-canon-mode') : 'calcul');
      const opCalcul = OPERATIONS_OC[options.operations] ? options.operations : 'tables';
      const enCalcul = () => modeJeu === 'calcul';
      const hasard = () => Math.random();
      const modeChoix = racine.getElementById('modeChoix');

      /** Les valeurs d'une partie, une par famille de billes. */
      function preparerValeurs() {
        reglerLesComptes();
        state.valeurs = enCalcul() ? tirerValeurs(hasard, opCalcul, 5) : [];
      }
      /** Une bille neuve reçoit son écriture : un calcul, ou la valeur nue. */
      function habiller(bille) {
        if (enCalcul() && bille && bille.colorIdx >= 0 && state.valeurs && state.valeurs.length) {
          bille.label = etiquette(hasard, state.valeurs[bille.colorIdx % state.valeurs.length], opCalcul);
        }
        return bille;
      }
      /** UNE SEULE TEINTE en mode calcul : la couleur ne doit rien dire. */
      function teinteCalcul(world) {
        const rim = (world.colors[1] || world.colors[0]).rim;
        return { id: 'calcul', fill: '#3b4a63', light: '#a5b4cc', dark: '#0b1222', rim, symbol: '' };
      }
      /** Trois écritures d'une même valeur, pour l'exemple du menu. */
      function exempleDeFamille() {
        const v = (state.valeurs && state.valeurs[0]) || 12;
        const toutes = ecrituresDe(v, opCalcul);
        return [toutes[0], toutes[1] || toutes[0], toutes[2] || toutes[0]];
      }
      function orbeCalculSvg(world, texte, size) {
        const c = teinteCalcul(world);
        const half = size / 2, r = half - 2;
        const t = Math.min(r * 0.9, (r * 1.62) / Math.max(1, String(texte).length * 0.62));
        return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
            <circle cx="${half}" cy="${half}" r="${r}" fill="${c.fill}" stroke="${c.rim}" stroke-width="1.6"/>
            <text x="${half}" y="${half + 1}" text-anchor="middle" dominant-baseline="middle" fill="#fff"
              stroke="rgba(2,6,23,.85)" stroke-width="2.4" paint-order="stroke" font-size="${Math.round(t)}"
              font-weight="900" font-family="system-ui, sans-serif">${texte}</text></svg>`;
      }
      /** La règle, selon le mode. Texte écrit ici, jamais tiré d'un réglage. */
      function ecrireRegles() {
        const sous = racine.getElementById('modalSubtitle');
        const regles = racine.getElementById('modalRulesBox');
        if (enCalcul()) {
          const ex = exempleDeFamille();
          sous.innerHTML = `Aligne <b>trois billes de même valeur</b> : ${ex.join(', ')} vont ensemble. La couleur ne dit rien — c'est le calcul qui décide.`;
        } else {
          sous.innerHTML = 'Aligne <b>trois billes de même couleur</b> pour les faire éclater, et contracte l\'anneau jusqu\'au cercle vert.';
        }
        regles.innerHTML = `
          <p>🎯 <b>Gagner :</b> fais tomber l'anneau sous le <b>cercle vert</b> (${WIN_BALL_COUNT} billes au plus) avant qu'il n'atteigne le <b>cercle rouge</b> (${LOSE_BALL_COUNT} billes).</p>
          <p>🖱️ <b>Tirer :</b> touche ou clique où tu veux viser. Touche le <b>canon</b> pour échanger la bille chargée et la suivante ; <b>Espace</b> fait un demi-tour.</p>
          <p>🌟 <b>Bonus :</b> tire sur les capsules qui tournent autour de l'anneau ; la <b>Nova</b> se charge à chaque éclat.</p>
          <p>⚡ <b>Ennemis :</b> vise-les quand la visée devient rouge : le tir les détruit sans dépenser ta bille.</p>`;
      }
      function brancherLeChoixDuMode() {
        if (impose) { modeChoix.classList.add('hidden'); return; }
        const marquer = () => modeChoix.querySelectorAll('[data-oc-mode]').forEach(b =>
          b.setAttribute('aria-pressed', String(b.dataset.ocMode === modeJeu)));
        marquer();
        modeChoix.addEventListener('click', (e) => {
          const b = e.target.closest('[data-oc-mode]');
          if (!b || state.mode !== 'menu') return;
          modeJeu = b.dataset.ocMode;
          ecrire('orbe-canon-mode', modeJeu);
          marquer();
          preparerValeurs();
          resizeCanvas();
          initRing();
          state.activeBall = createRandomBall();
          state.nextBall = createRandomBall();
          ecrireRegles();
          updateHud();
          renderOutOfCanvasPreviews();
        });
      }

      // ── SON SCRIPT, DANS L'ORDRE ────────────────────────────────────────────
      // =========================================================================
      // 1. RÉFÉRENCES DOM & CONTEXTE CANEVAS
      // =========================================================================
      const canvas = racine.getElementById('gameCanvas');
      const ctx = canvas.getContext('2d');

      const hudScore = racine.getElementById('hudScore');
      const hudCombo = racine.getElementById('hudCombo');
      const hudStage = racine.getElementById('hudStage');
      const hudBallCount = racine.getElementById('hudBallCount');
      const radiusBarFill = racine.getElementById('radiusBarFill');
      const plasmaBadge = racine.getElementById('plasmaBadge');
      const statusBanner = racine.getElementById('statusBanner');
      const statusBannerText = racine.getElementById('statusBannerText');

      const btnOpenWorlds = racine.getElementById('btnOpenWorlds');
      const btnSoundToggle = racine.getElementById('btnSoundToggle');
      const btnPauseHelp = racine.getElementById('btnPauseHelp');
      const btnUturn = racine.getElementById('btnUturn');
      const btnNova = racine.getElementById('btnNova');
      const novaChargeLabel = racine.getElementById('novaChargeLabel');
      const btnSwapBall = racine.getElementById('btnSwapBall');
      const btnFireBall = racine.getElementById('btnFireBall');
      const nextBallDot = racine.getElementById('nextBallDot');

      const worldGalleryModal = racine.getElementById('worldGalleryModal');
      const btnCloseWorlds = racine.getElementById('btnCloseWorlds');
      const btnApplyWorld = racine.getElementById('btnApplyWorld');
      const worldsGrid = racine.getElementById('worldsGrid');
      const detailedOrbShowcase = racine.getElementById('detailedOrbShowcase');
      const modalWorldLabel = racine.getElementById('modalWorldLabel');
      const btnModalPickWorld = racine.getElementById('btnModalPickWorld');
      const modalOrbStrip = racine.getElementById('modalOrbStrip');

      const overlayModal = racine.getElementById('overlayModal');
      const modalBadge = racine.getElementById('modalBadge');
      const modalTitle = racine.getElementById('modalTitle');
      const modalSubtitle = racine.getElementById('modalSubtitle');
      const modalRulesBox = racine.getElementById('modalRulesBox');
      const modalStatsBox = racine.getElementById('modalStatsBox');
      const statFinalScore = racine.getElementById('statFinalScore');
      const statFinalKills = racine.getElementById('statFinalKills');
      const statFinalCombo = racine.getElementById('statFinalCombo');
      const btnStartGame = racine.getElementById('btnStartGame');
      const btnNextWorld = racine.getElementById('btnNextWorld');
      const btnResumeGame = racine.getElementById('btnResumeGame');

      const bonusButtons = {
        reverse: racine.getElementById('bonusReverse'),
        slow: racine.getElementById('bonusSlow'),
        joker: racine.getElementById('bonusJoker'),
        bomb: racine.getElementById('bonusBomb'),
        laser: racine.getElementById('bonusLaser')
      };

      const bonusCounts = {
        reverse: racine.getElementById('countReverse'),
        slow: racine.getElementById('countSlow'),
        joker: racine.getElementById('countJoker'),
        bomb: racine.getElementById('countBomb'),
        laser: racine.getElementById('countLaser')
      };

      // =========================================================================
      // 2. SYNTHÉTISEUR AUDIO WEB AUDIO API (SANS FICHIER EXTERNE)
      // =========================================================================
      const sound = {
        ctx: null,
        enabled: true,
        init() {
          if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
          }
          if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
          }
        },
        tone(freq, type, duration, vol = 0.12, slideTo = null) {
          if (!this.enabled || arrete) return;
          try {
            this.init();
            if (!this.ctx) return;
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);
            if (slideTo) {
              osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
            }
            gain.gain.setValueAtTime(vol, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + duration);
          } catch (_) {
            // Ignorer si l'audio est bloqué avant la première interaction
          }
        },
        shoot() {
          this.tone(420, 'triangle', 0.11, 0.14, 170);
        },
        plasma() {
          this.tone(880, 'sawtooth', 0.14, 0.13, 240);
        },
        swap() {
          this.tone(520, 'sine', 0.08, 0.11, 740);
        },
        uturn() {
          this.tone(320, 'sine', 0.13, 0.13, 660);
        },
        insert() {
          this.tone(260, 'sine', 0.09, 0.10, 340);
        },
        pop(combo = 1) {
          const base = 360 + Math.min(combo, 6) * 75;
          this.tone(base, 'sine', 0.18, 0.16, base * 1.45);
        },
        enemyHit() {
          this.tone(240, 'square', 0.10, 0.12, 130);
        },
        enemyKill() {
          this.tone(520, 'triangle', 0.22, 0.16, 980);
        },
        bonus() {
          this.tone(440, 'sine', 0.25, 0.15, 880);
        },
        hurt() {
          this.tone(180, 'sawtooth', 0.22, 0.15, 70);
        },
        win() {
          [523, 659, 784, 1046].forEach((f, idx) => {
            setTimeout(() => this.tone(f, 'triangle', 0.26, 0.15), idx * 95);
          });
        },
        lose() {
          [320, 260, 200, 140].forEach((f, idx) => {
            setTimeout(() => this.tone(f, 'sawtooth', 0.28, 0.14), idx * 110);
          });
        }
      };

      // =========================================================================
      // 3. MONDES, DESIGNS DE BOULES & PALETTES
      // =========================================================================
      const WORLDS = {
        nebula: {
          id: 'nebula',
          icon: '🌌',
          name: 'Nébuleuse Orbitale',
          ballDesignName: 'Cristaux Plasma',
          description: 'Sphères cristallines translucides cerclées d’un anneau orbital lumineux au cœur d’une nébuleuse.',
          bgInner: '#0d1730',
          bgMid: '#070c1c',
          bgOuter: '#02040b',
          nebulaA: 'rgba(56, 189, 248, 0.14)',
          nebulaB: 'rgba(168, 85, 247, 0.13)',
          structColor: 'rgba(56, 189, 248, 0.18)',
          secondaryStruct: 'rgba(129, 140, 248, 0.13)',
          pylonGlow: '56, 189, 248',
          moteHueA: '#38bdf8',
          moteHueB: '#34d399',
          colors: [
            { id: 'ruby',    fill: '#f43f5e', light: '#fda4af', dark: '#881337', rim: '#fecdd3', symbol: '◆' },
            { id: 'azure',   fill: '#38bdf8', light: '#bae6fd', dark: '#0c4a6e', rim: '#e0f2fe', symbol: '●' },
            { id: 'emerald', fill: '#10b981', light: '#6ee7b7', dark: '#064e3b', rim: '#d1fae5', symbol: '▲' },
            { id: 'amber',   fill: '#f59e0b', light: '#fde68a', dark: '#78350f', rim: '#fef3c7', symbol: '■' },
            { id: 'violet',  fill: '#a855f7', light: '#e9d5ff', dark: '#4c1d95', rim: '#f3e8ff', symbol: '✦' }
          ]
        },
        magma: {
          id: 'magma',
          icon: '🌋',
          name: 'Forge Magmatique',
          ballDesignName: 'Obsidienne & Lave Runique',
          description: 'Noyaux de lave en fusion fissurant une croûte d’obsidienne sertie d’une bague de bronze forgé.',
          bgInner: '#2d0f12',
          bgMid: '#18070a',
          bgOuter: '#090204',
          nebulaA: 'rgba(249, 115, 22, 0.16)',
          nebulaB: 'rgba(225, 29, 72, 0.14)',
          structColor: 'rgba(251, 146, 60, 0.22)',
          secondaryStruct: 'rgba(244, 63, 94, 0.14)',
          pylonGlow: '251, 146, 60',
          moteHueA: '#fb923c',
          moteHueB: '#fde047',
          colors: [
            { id: 'crimson', fill: '#ef4444', light: '#fecaca', dark: '#450a0a', rim: '#f59e0b', symbol: 'ᛟ' },
            { id: 'solar',   fill: '#f97316', light: '#fed7aa', dark: '#431407', rim: '#fde047', symbol: 'ᚦ' },
            { id: 'gold',    fill: '#eab308', light: '#fef08a', dark: '#422006', rim: '#fdba74', symbol: 'ᚱ' },
            { id: 'jade',    fill: '#14b8a6', light: '#99f6e4', dark: '#042f2e', rim: '#fcd34d', symbol: 'ᚲ' },
            { id: 'magenta', fill: '#ec4899', light: '#fbcfe8', dark: '#500724', rim: '#fbbf24', symbol: 'ᛉ' }
          ]
        },
        forest: {
          id: 'forest',
          icon: '🌿',
          name: 'Sanctuaire Sylvestre',
          ballDesignName: 'Perles de Sève & Ambre',
          description: 'Gouttes de rosée bioluminescente ornées d’une couronne botanique dorée et de motifs floraux.',
          bgInner: '#082923',
          bgMid: '#041715',
          bgOuter: '#010908',
          nebulaA: 'rgba(16, 185, 129, 0.16)',
          nebulaB: 'rgba(234, 179, 8, 0.11)',
          structColor: 'rgba(52, 211, 153, 0.20)',
          secondaryStruct: 'rgba(250, 204, 21, 0.13)',
          pylonGlow: '52, 211, 153',
          moteHueA: '#6ee7b7',
          moteHueB: '#fde047',
          colors: [
            { id: 'blossom', fill: '#fb7185', light: '#ffe4e6', dark: '#881337', rim: '#fde68a', symbol: '❀' },
            { id: 'lagoon',  fill: '#2dd4bf', light: '#ccfbf1', dark: '#115e59', rim: '#fef08a', symbol: '✿' },
            { id: 'moss',    fill: '#22c55e', light: '#dcfce7', dark: '#14532d', rim: '#fde047', symbol: '❁' },
            { id: 'honey',   fill: '#f59e0b', light: '#fef3c7', dark: '#78350f', rim: '#fef08a', symbol: '✾' },
            { id: 'orchid',  fill: '#c084fc', light: '#f3e8ff', dark: '#581c87', rim: '#fde68a', symbol: '❃' }
          ]
        },
        cyber: {
          id: 'cyber',
          icon: '💠',
          name: 'Matrice Cyber-Néon',
          ballDesignName: 'Noyaux Holographiques Hexa',
          description: 'Sphères numériques à grille hexagonale interne, double contour laser et glyphes cybernétiques.',
          bgInner: '#1b1038',
          bgMid: '#0d0720',
          bgOuter: '#04020c',
          nebulaA: 'rgba(217, 70, 239, 0.16)',
          nebulaB: 'rgba(6, 182, 212, 0.16)',
          structColor: 'rgba(34, 211, 238, 0.24)',
          secondaryStruct: 'rgba(232, 121, 249, 0.16)',
          pylonGlow: '232, 121, 249',
          moteHueA: '#22d3ee',
          moteHueB: '#f472b6',
          colors: [
            { id: 'neonPink',  fill: '#f43f5e', light: '#fecdd3', dark: '#4c0519', rim: '#22d3ee', symbol: '◈' },
            { id: 'neonCyan',  fill: '#06b6d4', light: '#cffafe', dark: '#083344', rim: '#f472b6', symbol: '◉' },
            { id: 'neonLime',  fill: '#84cc16', light: '#ecfccb', dark: '#1a2e05', rim: '#38bdf8', symbol: '⬡' },
            { id: 'neonGold',  fill: '#facc15', light: '#fef9c3', dark: '#422006', rim: '#e879f9', symbol: '❖' },
            { id: 'neonPulse', fill: '#d946ef', light: '#fae8ff', dark: '#4a044e', rim: '#67e8f9', symbol: '✵' }
          ]
        }
      };

      // LES TROIS COMPTES SUIVENT LE MODE. Rémy, en voyant les billes à
      // calculs : « il faut que les calculs rentrent quitte à faire moins de
      // boules et un peu plus grosses ». Ses 22 billes de départ (victoire à
      // 12, défaite à 44) sont gardées pour les couleurs ; en calcul, 16, 8 et
      // 30 — un anneau plus court, donc des billes plus grosses (resizeCanvas).
      let WIN_BALL_COUNT = 12;
      let START_BALL_COUNT = 22;
      let LOSE_BALL_COUNT = 44;
      function reglerLesComptes() {
        const calcul = modeJeu === 'calcul';
        WIN_BALL_COUNT = calcul ? 8 : 12;
        START_BALL_COUNT = calcul ? 16 : 22;
        LOSE_BALL_COUNT = calcul ? 30 : 44;
        racine.getElementById('ocVictoire').textContent = `Victoire ≤ ${WIN_BALL_COUNT}`;
        racine.getElementById('ocMax').textContent = `Max ${LOSE_BALL_COUNT}`;
      }
      const TIGHT_PITCH_FACTOR = 2.04;

      // =========================================================================
      // 4. ÉTAT GLOBAL DU JEU & DÉCOR COSMIQUE
      // =========================================================================
      const state = {
        mode: 'menu', // 'menu' | 'playing' | 'paused' | 'gameover' | 'victory'
        worldId: 'nebula',
        previewWorldId: 'nebula',
        wave: 1,
        isHoveringCannon: false,
        novaCharge: 0,
        width: 0,
        height: 0,
        centerX: 0,
        centerY: 0,
        ringRadius: 120,
        targetRingRadius: 120,
        winRadius: 68,
        loseRadius: 230,
        ballRadius: 16,
        cannonR: 26,

        ring: [],
        ringAngle: 0,
        ringDir: 1,
        baseRingSpeed: 0.19,

        cannonAngle: -Math.PI / 2,
        uturnRemaining: 0,
        activeBall: null,
        nextBall: null,

        projectiles: [],
        incomingBalls: [],
        bonusCapsules: [],
        enemies: [],
        enemyDarts: [],
        particles: [],
        shockwaves: [],
        popups: [],
        laserBeams: [],

        score: 0,
        combo: 1,
        maxCombo: 1,
        kills: 0,
        elapsedTime: 0,
        stage: 1,
        activeColorCount: 4,

        slowTimer: 0,
        freezeTimer: 0,
        screenShake: 0,
        spawnReinforceTimer: 4.5,
        spawnEnemyTimer: 7.5,
        shootCooldown: 0,

        lockedEnemy: null,
        lockedDart: null,
        lockedCapsule: null,
        aimPreview: null,

        bonuses: {
          reverse: 2,
          slow: 2,
          joker: 1,
          bomb: 1,
          laser: 1
        },

        nebulae: [],
        stars: [],
        shootingStars: [],
        pylons: [],
        ambientMotes: [],
        astrolabeAngle: 0,
        parallaxX: 0,
        parallaxY: 0
      };

      function getCurrentWorld() {
        return WORLDS[state.worldId] || WORLDS.nebula;
      }

      function getActiveColors() {
        return getCurrentWorld().colors;
      }

      function normalizeAngle(a) {
        let res = a % (Math.PI * 2);
        if (res < 0) res += Math.PI * 2;
        return res;
      }

      function shortestAngleDiff(from, to) {
        let diff = (to - from + Math.PI) % (Math.PI * 2);
        if (diff < 0) diff += Math.PI * 2;
        return diff - Math.PI;
      }

      function swapBalls(showFeedback = false) {
        if (state.mode !== 'playing' || !state.activeBall || !state.nextBall) return;
        const tmp = state.activeBall;
        state.activeBall = state.nextBall;
        state.nextBall = tmp;
        sound.swap();
        if (showFeedback) {
          spawnShockwave(state.centerX, state.centerY, state.cannonR * 2.1, '#38bdf8');
          addPopup(state.centerX, state.centerY - 30, '⇄ BILLE ÉCHANGÉE', '#7dd3fc');
        }
        updateHud();
      }

      function buildScenery() {
        const w = state.width;
        const h = state.height;
        const world = getCurrentWorld();

        state.nebulae = [
          { x: w * 0.18, y: h * 0.24, r: Math.max(w, h) * 0.34, color1: world.nebulaA, color2: 'rgba(15, 23, 42, 0.03)', depth: 0.025 },
          { x: w * 0.82, y: h * 0.74, r: Math.max(w, h) * 0.36, color1: world.nebulaB, color2: 'rgba(15, 23, 42, 0.03)', depth: 0.035 },
          { x: w * 0.76, y: h * 0.20, r: Math.max(w, h) * 0.26, color1: world.nebulaA, color2: 'rgba(15, 23, 42, 0.02)', depth: 0.02 }
        ];

        const starCount = Math.min(150, Math.max(65, Math.floor((w * h) / 11000)));
        state.stars = Array.from({ length: starCount }, (_, idx) => {
          const layer = idx % 3;
          return {
            x: Math.random() * w,
            y: Math.random() * h,
            r: layer === 2 ? 1.8 + Math.random() * 1.1 : layer === 1 ? 1.1 + Math.random() * 0.8 : 0.6 + Math.random() * 0.6,
            alpha: 0.25 + Math.random() * 0.65,
            twinkleSpeed: 1.2 + Math.random() * 2.8,
            phase: Math.random() * Math.PI * 2,
            depth: 0.008 + layer * 0.012,
            tint: idx % 7 === 0 ? world.moteHueA : idx % 11 === 0 ? world.moteHueB : '#f8fafc'
          };
        });

        state.shootingStars = [];

        const pylonDist = state.loseRadius + 58;
        state.pylons = [0, 1, 2, 3].map(i => ({
          angle: (i * Math.PI) / 2 + Math.PI / 4,
          dist: pylonDist,
          phase: i * 1.3
        }));

        state.ambientMotes = Array.from({ length: 28 }, () => ({
          angle: Math.random() * Math.PI * 2,
          radius: state.winRadius * 0.8 + Math.random() * (pylonDist - state.winRadius * 0.5),
          speed: (0.04 + Math.random() * 0.08) * (Math.random() < 0.5 ? 1 : -1),
          size: 1.2 + Math.random() * 1.8,
          alpha: 0.2 + Math.random() * 0.45,
          hue: Math.random() < 0.5 ? world.moteHueA : world.moteHueB
        }));
      }

      function computeTightRingRadius(count) {
        const n = Math.max(count, 8);
        const raw = (n * state.ballRadius * TIGHT_PITCH_FACTOR) / (2 * Math.PI);
        return Math.max(state.winRadius * 0.85, raw);
      }

      function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        // LA BOÎTE, PAS LA FENÊTRE : le jeu vit dans le plateau du logiciel.
        const boite = racine.host.getBoundingClientRect();
        state.width = Math.max(1, Math.round(boite.width));
        state.height = Math.max(1, Math.round(boite.height));
        canvas.width = Math.floor(state.width * dpr);
        canvas.height = Math.floor(state.height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        state.centerX = state.width * 0.5;
        state.centerY = state.height * 0.5;

        const minDim = Math.min(state.width, state.height);
        // EN MODE CALCUL, LA BILLE PORTE UNE ÉCRITURE (« 10×4 ») : elle grandit
        // de moitié (18 à 28 px de rayon, contre 12 à 18), et l'anneau compte
        // moins de billes pour lui laisser la place. Rémy : « il faut que les
        // calculs rentrent ».
        state.ballRadius = enCalcul()
          ? Math.max(18, Math.min(28, Math.round(minDim * 0.042)))
          : Math.max(12, Math.min(18, Math.round(minDim * 0.023)));
        state.cannonR = Math.round(state.ballRadius * 1.65);

        state.winRadius = Math.max(
          state.cannonR + state.ballRadius * 1.45,
          (WIN_BALL_COUNT * state.ballRadius * TIGHT_PITCH_FACTOR) / (2 * Math.PI)
        );
        state.loseRadius = Math.min(
          minDim * 0.38,
          (LOSE_BALL_COUNT * state.ballRadius * TIGHT_PITCH_FACTOR) / (2 * Math.PI)
        );

        state.targetRingRadius = computeTightRingRadius(state.ring.length || START_BALL_COUNT);
        state.ringRadius = state.targetRingRadius;
        buildScenery();
      }

      function makeRingBall(colorIdx, special = null) {
        return {
          colorIdx,
          special,
          visAngle: 0,
          visRadius: state.ringRadius,
          spawnScale: 1,
          duoPulse: 0,
          pendingMatchTimer: 0
        };
      }

      function createRandomBall(special = null) {
        if (special === 'joker') {
          return makeRingBall(-1, 'joker');
        }
        if (special === 'bomb') {
          return makeRingBall(-2, 'bomb');
        }
        const palette = getActiveColors();
        const availableColors = new Set(state.ring.map(b => b.colorIdx).filter(idx => idx >= 0));
        const maxColors = Math.min(palette.length, state.activeColorCount);
        const defaultPool = Array.from({ length: maxColors }, (_, i) => i);
        const pool = availableColors.size > 0 ? Array.from(availableColors) : defaultPool;
        const colorIdx = pool[Math.floor(Math.random() * pool.length)];
        return habiller(makeRingBall(colorIdx, null));
      }

      function initRing() {
        state.ring = [];
        let lastColor = -1;
        let streak = 0;
        const palette = getActiveColors();
        const maxColors = Math.min(palette.length, state.activeColorCount);
        const initR = computeTightRingRadius(START_BALL_COUNT);

        for (let i = 0; i < START_BALL_COUNT; i++) {
          let c = Math.floor(Math.random() * maxColors);
          if (c === lastColor) {
            streak++;
            if (streak >= 2) {
              c = (c + 1 + Math.floor(Math.random() * (maxColors - 1))) % maxColors;
              streak = 1;
            }
          } else {
            streak = 1;
          }
          lastColor = c;
          const b = habiller(makeRingBall(c, null));
          const a = (i * Math.PI * 2) / START_BALL_COUNT;
          b.visAngle = a;
          b.visRadius = initR;
          state.ring.push(b);
        }

        state.ringRadius = initR;
        state.targetRingRadius = initR;
      }

      // =========================================================================
      // 5. GÉOMÉTRIE DE L'ANNEAU, INSERTION FLUIDE & COMBOS
      // =========================================================================
      function getRingBallPos(index) {
        const b = state.ring[index];
        const a = b ? b.visAngle : state.ringAngle + (index * Math.PI * 2) / Math.max(1, state.ring.length);
        const r = b ? b.visRadius : state.ringRadius;
        return {
          x: state.centerX + Math.cos(a) * r,
          y: state.centerY + Math.sin(a) * r,
          angle: a
        };
      }

      function findInsertionIndex(impactAngle) {
        const count = state.ring.length;
        if (count === 0) return 0;
        const step = (Math.PI * 2) / count;
        let bestIdx = 0;
        let bestDist = Infinity;

        for (let i = 0; i < count; i++) {
          const slotAngle = normalizeAngle(state.ringAngle + i * step);
          const diff = Math.abs(shortestAngleDiff(slotAngle, impactAngle));
          if (diff < bestDist) {
            bestDist = diff;
            bestIdx = i;
          }
        }
        const closestSlot = normalizeAngle(state.ringAngle + bestIdx * step);
        const signedDiff = shortestAngleDiff(closestSlot, impactAngle);
        return signedDiff >= 0 ? (bestIdx + 1) % (count + 1) : bestIdx;
      }

      function insertBallIntoRing(ball, impactAngle, impactRadius = state.ringRadius, isReinforcement = false) {
        const insertIdx = findInsertionIndex(impactAngle);
        ball.visAngle = impactAngle;
        ball.visRadius = impactRadius;
        ball.spawnScale = isReinforcement ? 0.45 : 0.72;
        ball.pendingMatchTimer = ball.special === 'bomb' ? 0.14 : 0.22;

        state.ring.splice(insertIdx, 0, ball);
        state.targetRingRadius = computeTightRingRadius(state.ring.length);
        sound.insert();

        if (!isReinforcement) {
          state.combo = 1;
        }
        updateHud();
      }

      function explodeBombAt(centerIdx) {
        const count = state.ring.length;
        if (count === 0) return;
        const pos = getRingBallPos(centerIdx);
        const toRemove = new Set([centerIdx]);
        const radiusSteps = Math.min(2, Math.floor((count - 1) / 2));

        for (let offset = 1; offset <= radiusSteps; offset++) {
          toRemove.add((centerIdx + offset) % count);
          toRemove.add((centerIdx - offset + count) % count);
        }

        const sorted = Array.from(toRemove).sort((a, b) => b - a);
        const palette = getActiveColors();
        for (const idx of sorted) {
          const p = getRingBallPos(idx);
          const b = state.ring[idx];
          const c = b.colorIdx >= 0 ? palette[b.colorIdx].fill : '#fbbf24';
          spawnParticles(p.x, p.y, c, 8);
          state.ring.splice(idx, 1);
        }

        // Détruit aussi les ennemis proches de l'explosion
        for (let i = state.enemies.length - 1; i >= 0; i--) {
          const e = state.enemies[i];
          if (Math.hypot(e.x - pos.x, e.y - pos.y) <= state.ballRadius * 6.5) {
            damageEnemy(i, 4);
          }
        }

        const gained = sorted.length * 45 * state.combo;
        state.score += gained;
        state.screenShake = Math.max(state.screenShake, 11);
        spawnShockwave(pos.x, pos.y, state.ballRadius * 5.2, '#f59e0b');
        addPopup(pos.x, pos.y - 16, `💥 +${gained}`, '#fde047');
        sound.pop(3);

        state.targetRingRadius = computeTightRingRadius(state.ring.length);
        updateHud();
      }

      function colorsMatch(a, b) {
        if (!a || !b) return false;
        if (a.special === 'joker' || b.special === 'joker') return true;
        return a.colorIdx >= 0 && a.colorIdx === b.colorIdx;
      }

      function resolveMatchesAt(startIndex) {
        if (state.ring.length === 0) return;
        let currentIndex = ((startIndex % state.ring.length) + state.ring.length) % state.ring.length;
        let chainStep = 0;

        while (state.ring.length > 0) {
          const count = state.ring.length;
          if (count < 3) break;
          currentIndex = ((currentIndex % count) + count) % count;
          const seed = state.ring[currentIndex];
          const matchedSet = new Set([currentIndex]);

          if (seed.special === 'joker') {
            // Un Joker fusionne avec la couleur de son voisin gauche ET de son voisin droit
            const leftIdx = (currentIndex - 1 + count) % count;
            const rightIdx = (currentIndex + 1) % count;
            const leftBall = state.ring[leftIdx];
            const rightBall = state.ring[rightIdx];

            if (leftBall && leftBall.colorIdx >= 0) {
              const targetColor = leftBall.colorIdx;
              let idx = leftIdx;
              while (matchedSet.size < count && (state.ring[idx].colorIdx === targetColor || state.ring[idx].special === 'joker')) {
                matchedSet.add(idx);
                idx = (idx - 1 + count) % count;
              }
            }
            if (rightBall && rightBall.colorIdx >= 0) {
              const targetColor = rightBall.colorIdx;
              let idx = rightIdx;
              while (matchedSet.size < count && (state.ring[idx].colorIdx === targetColor || state.ring[idx].special === 'joker')) {
                matchedSet.add(idx);
                idx = (idx + 1) % count;
              }
            }
          } else if (seed.colorIdx >= 0) {
            const targetColor = seed.colorIdx;
            let leftIdx = (currentIndex - 1 + count) % count;
            while (matchedSet.size < count && (state.ring[leftIdx].colorIdx === targetColor || state.ring[leftIdx].special === 'joker')) {
              matchedSet.add(leftIdx);
              leftIdx = (leftIdx - 1 + count) % count;
            }
            let rightIdx = (currentIndex + 1) % count;
            while (matchedSet.size < count && (state.ring[rightIdx].colorIdx === targetColor || state.ring[rightIdx].special === 'joker')) {
              matchedSet.add(rightIdx);
              rightIdx = (rightIdx + 1) % count;
            }
          }

          if (matchedSet.size < 3) break;

          // UN ÉCLAT REMONTE AU LOGICIEL : la valeur commune et les écritures
          // qu'on a rapprochées. C'est la réponse juste de l'élève.
          if (options.surEclat) {
            const billes = Array.from(matchedSet).map(k => state.ring[k]);
            const temoin = billes.find(x => x && x.colorIdx >= 0);
            try {
              options.surEclat({
                mode: modeJeu,
                valeur: temoin && enCalcul() ? state.valeurs[temoin.colorIdx] : null,
                ecritures: billes.filter(x => x && x.label).map(x => x.label)
              });
            } catch (e) { /* le jeu continue quoi qu'il arrive */ }
          }

          chainStep++;
          state.combo = Math.max(state.combo, chainStep);
          state.maxCombo = Math.max(state.maxCombo, state.combo);

          const sortedIndices = Array.from(matchedSet).sort((a, b) => b - a);
          let sumX = 0;
          let sumY = 0;
          let burstColor = '#38bdf8';
          const palette = getActiveColors();

          for (const idx of sortedIndices) {
            const pos = getRingBallPos(idx);
            const ball = state.ring[idx];
            sumX += pos.x;
            sumY += pos.y;
            burstColor = ball.colorIdx >= 0 ? palette[ball.colorIdx].fill : '#e879f9';
            spawnParticles(pos.x, pos.y, burstColor, 9);
            state.ring.splice(idx, 1);
          }

          const avgX = sumX / sortedIndices.length;
          const avgY = sumY / sortedIndices.length;
          const pts = sortedIndices.length * 30 * state.combo;
          state.score += pts;
          state.novaCharge = Math.min(100, state.novaCharge + sortedIndices.length * 5 * chainStep);
          state.screenShake = Math.max(state.screenShake, 4 + chainStep * 2.5);
          spawnShockwave(avgX, avgY, state.ballRadius * 3.4, burstColor);
          addPopup(
            avgX,
            avgY - 12,
            chainStep > 1 ? `COMBO x${chainStep} • +${pts}` : `+${pts}`,
            chainStep > 1 ? '#fde047' : '#ffffff'
          );
          sound.pop(chainStep);

          if (chainStep >= 2 || sortedIndices.length >= 4) {
            spawnBonusCapsule(avgX, avgY);
          }

          if (state.ring.length === 0) break;
          currentIndex = sortedIndices[sortedIndices.length - 1] % state.ring.length;
          state.combo++;
        }

        state.targetRingRadius = computeTightRingRadius(state.ring.length);
        updateHud();
      }

      function spawnBonusCapsule(x, y) {
        if (state.bonusCapsules.length >= 3) return;
        const catalog = [
          { type: 'reverse', icon: '🔄', label: '+1 SENS', color: '#38bdf8' },
          { type: 'slow', icon: '⏳', label: '+1 RALENTI', color: '#22d3ee' },
          { type: 'joker', icon: '🌈', label: '+1 JOKER', color: '#e879f9' },
          { type: 'bomb', icon: '💥', label: '+1 BOMBE', color: '#f59e0b' },
          { type: 'laser', icon: '⚡', label: '+1 LASER', color: '#fb7185' }
        ];
        const pick = catalog[Math.floor(Math.random() * catalog.length)];
        const angle = Math.atan2(y - state.centerY, x - state.centerX);
        const orbitR = Math.max(state.ringRadius + 46, Math.min(state.loseRadius + 16, Math.hypot(x - state.centerX, y - state.centerY) + 34));
        state.bonusCapsules.push({
          ...pick,
          orbitAngle: angle,
          orbitRadius: orbitR,
          orbitSpeed: (Math.random() < 0.5 ? 1 : -1) * 0.32,
          radius: 16,
          life: 11.0,
          maxLife: 11.0,
          x: state.centerX + Math.cos(angle) * orbitR,
          y: state.centerY + Math.sin(angle) * orbitR
        });
      }

      function collectBonusCapsule(index) {
        const cap = state.bonusCapsules[index];
        if (!cap) return;
        state.bonuses[cap.type] = (state.bonuses[cap.type] || 0) + 1;
        state.score += 120;
        state.novaCharge = Math.min(100, state.novaCharge + 12);
        spawnParticles(cap.x, cap.y, cap.color, 14);
        spawnShockwave(cap.x, cap.y, 48, cap.color);
        addPopup(cap.x, cap.y - 14, `${cap.label} • +120`, '#fde047');
        sound.bonus();
        state.bonusCapsules.splice(index, 1);
        updateHud();
      }

      function activateNova() {
        if (state.mode !== 'playing' || state.novaCharge < 100) return;
        state.novaCharge = 0;
        sound.win();
        state.screenShake = Math.max(state.screenShake, 12);
        spawnShockwave(state.centerX, state.centerY, state.loseRadius * 1.25, '#fde047');
        spawnShockwave(state.centerX, state.centerY, state.ringRadius * 1.5, '#38bdf8');

        // Repousse tous les ennemis et détruit les dards givrants
        state.enemyDarts = [];
        for (const e of state.enemies) {
          e.orbitRadius = Math.min(Math.min(state.width, state.height) * 0.45, e.orbitRadius + 75);
        }

        // Vaporise jusqu'à 4 billes de l'anneau sans exiger de couleur
        const removeCount = Math.min(4, Math.max(0, state.ring.length - WIN_BALL_COUNT));
        const palette = getActiveColors();
        for (let k = 0; k < removeCount; k++) {
          const idx = Math.floor(Math.random() * state.ring.length);
          const pos = getRingBallPos(idx);
          const b = state.ring[idx];
          const col = b.colorIdx >= 0 ? palette[b.colorIdx].fill : '#fde047';
          spawnParticles(pos.x, pos.y, col, 9);
          state.ring.splice(idx, 1);
        }

        state.score += 250;
        state.targetRingRadius = computeTightRingRadius(state.ring.length);
        addPopup(state.centerX, state.centerY - 42, '🌟 NOVA RÉACTEUR ! +250', '#fde047');
        updateHud();
      }

      function updateDuoPulses() {
        const count = state.ring.length;
        for (let i = 0; i < count; i++) {
          const prev = state.ring[(i - 1 + count) % count];
          const curr = state.ring[i];
          const next = state.ring[(i + 1) % count];
          // PAS DE HALO EN MODE CALCUL : il désignerait deux billes égales
          // avant que l'élève ait calculé quoi que ce soit.
          const isDuo = !enCalcul() && count >= 2 && (colorsMatch(curr, prev) || colorsMatch(curr, next));
          curr.duoPulse = isDuo ? 1 : 0;
        }
      }

      function activateBonus(type) {
        if (state.mode !== 'playing') return;
        if (!state.bonuses[type] || state.bonuses[type] <= 0) return;

        state.bonuses[type]--;
        sound.bonus();

        if (type === 'reverse') {
          state.ringDir *= -1;
          state.score += 50;
          for (const e of state.enemies) {
            e.orbitRadius = Math.min(Math.min(state.width, state.height) * 0.45, e.orbitRadius + 48);
          }
          spawnShockwave(state.centerX, state.centerY, state.ringRadius * 1.35, '#38bdf8');
          addPopup(state.centerX, state.centerY - 36, '🔄 SENS INVERSÉ !', '#38bdf8');
        } else if (type === 'slow') {
          state.slowTimer = 7.0;
          spawnShockwave(state.centerX, state.centerY, state.loseRadius * 1.1, '#22d3ee');
          addPopup(state.centerX, state.centerY - 36, '⏳ RALENTI 7 s !', '#22d3ee');
        } else if (type === 'joker') {
          state.activeBall = createRandomBall('joker');
          spawnShockwave(state.centerX, state.centerY, state.cannonR * 2.2, '#e879f9');
          addPopup(state.centerX, state.centerY - 36, '🌈 BILLE JOKER !', '#f0abfc');
        } else if (type === 'bomb') {
          state.activeBall = createRandomBall('bomb');
          spawnShockwave(state.centerX, state.centerY, state.cannonR * 2.2, '#f59e0b');
          addPopup(state.centerX, state.centerY - 36, '💥 BILLE BOMBE !', '#fde047');
        } else if (type === 'laser') {
          const dirX = Math.cos(state.cannonAngle);
          const dirY = Math.sin(state.cannonAngle);
          const maxLen = Math.max(state.width, state.height);
          const endX = state.centerX + dirX * maxLen;
          const endY = state.centerY + dirY * maxLen;

          state.laserBeams.push({
            x1: state.centerX + dirX * state.cannonR,
            y1: state.centerY + dirY * state.cannonR,
            x2: endX,
            y2: endY,
            life: 0.34,
            maxLife: 0.34,
            color: '#f43f5e',
            width: 14
          });

          // Détruit tous les ennemis sur la trajectoire
          for (let i = state.enemies.length - 1; i >= 0; i--) {
            const e = state.enemies[i];
            const dist = pointToRayDistance(e.x, e.y, state.centerX, state.centerY, dirX, dirY);
            if (dist <= e.radius + 18) {
              damageEnemy(i, 5);
            }
          }

          // Vaporise jusqu'à 4 billes alignées sur le rayon
          const scored = [];
          for (let i = 0; i < state.ring.length; i++) {
            const p = getRingBallPos(i);
            const dist = pointToRayDistance(p.x, p.y, state.centerX, state.centerY, dirX, dirY);
            if (dist <= state.ballRadius * 1.45) {
              scored.push({ idx: i, dist });
            }
          }
          scored.sort((a, b) => a.dist - b.dist);
          const toRemove = scored.slice(0, Math.min(4, scored.length)).map(s => s.idx).sort((a, b) => b - a);
          const palette = getActiveColors();
          for (const idx of toRemove) {
            const pos = getRingBallPos(idx);
            const ball = state.ring[idx];
            const col = ball.colorIdx >= 0 ? palette[ball.colorIdx].fill : '#f43f5e';
            spawnParticles(pos.x, pos.y, col, 10);
            state.ring.splice(idx, 1);
          }

          if (toRemove.length > 0) {
            state.score += toRemove.length * 40;
            state.targetRingRadius = computeTightRingRadius(state.ring.length);
          }
          state.screenShake = Math.max(state.screenShake, 10);
          addPopup(state.centerX + dirX * 90, state.centerY + dirY * 90, '⚡ MÉGA-LASER !', '#fda4af');
        }

        updateHud();
      }

      // =========================================================================
      // 6. VISÉE LASER, VERROUILLAGE PLASMA & TIR
      // =========================================================================
      function pointToRayDistance(px, py, rx, ry, dx, dy) {
        const vx = px - rx;
        const vy = py - ry;
        const proj = vx * dx + vy * dy;
        if (proj < 0) return Infinity;
        const cx = rx + dx * proj;
        const cy = ry + dy * proj;
        return Math.hypot(px - cx, py - cy);
      }

      function updateAimForecast() {
        const dx = Math.cos(state.cannonAngle);
        const dy = Math.sin(state.cannonAngle);

        let bestEnemy = null;
        let bestEnemyProj = Infinity;
        for (const e of state.enemies) {
          const vx = e.x - state.centerX;
          const vy = e.y - state.centerY;
          const proj = vx * dx + vy * dy;
          if (proj > state.cannonR) {
            const perp = Math.abs(vx * -dy + vy * dx);
            if (perp <= e.radius + 10 && proj < bestEnemyProj) {
              bestEnemyProj = proj;
              bestEnemy = e;
            }
          }
        }

        let bestDart = null;
        let bestDartProj = Infinity;
        for (const d of state.enemyDarts) {
          const vx = d.x - state.centerX;
          const vy = d.y - state.centerY;
          const proj = vx * dx + vy * dy;
          if (proj > state.cannonR) {
            const perp = Math.abs(vx * -dy + vy * dx);
            if (perp <= d.radius + 10 && proj < bestDartProj) {
              bestDartProj = proj;
              bestDart = d;
            }
          }
        }

        state.lockedEnemy = bestEnemy;
        state.lockedDart = bestDart;

        let bestCap = null;
        let bestCapProj = Infinity;
        for (const c of state.bonusCapsules) {
          const vx = c.x - state.centerX;
          const vy = c.y - state.centerY;
          const proj = vx * dx + vy * dy;
          if (proj > state.cannonR) {
            const perp = Math.abs(vx * -dy + vy * dx);
            if (perp <= c.radius + 10 && proj < bestCapProj) {
              bestCapProj = proj;
              bestCap = c;
            }
          }
        }
        state.lockedCapsule = bestCap;

        if (plasmaBadge) {
          if (bestEnemy || bestDart || bestCap) {
            plasmaBadge.classList.remove('hidden');
            plasmaBadge.classList.add('flex');
          } else {
            plasmaBadge.classList.add('hidden');
            plasmaBadge.classList.remove('flex');
          }
        }

        const impactAngle = normalizeAngle(state.cannonAngle);
        const insertIdx = findInsertionIndex(impactAngle);
        const count = Math.max(1, state.ring.length);
        const step = (Math.PI * 2) / count;
        const previewAngle = state.ring.length > 0
          ? state.ringAngle + (insertIdx - 0.5) * step
          : impactAngle;

        state.aimPreview = {
          x: state.centerX + Math.cos(previewAngle) * state.ringRadius,
          y: state.centerY + Math.sin(previewAngle) * state.ringRadius
        };
      }

      function fireCannon() {
        if (state.mode !== 'playing' || state.shootCooldown > 0) return;

        // Tir Plasma instantané si un ennemi, dard givrant ou capsule bonus est verrouillé (bille conservée !)
        if (state.lockedEnemy || state.lockedDart || state.lockedCapsule) {
          const target = state.lockedCapsule || state.lockedDart || state.lockedEnemy;
          state.laserBeams.push({
            x1: state.centerX + Math.cos(state.cannonAngle) * state.cannonR,
            y1: state.centerY + Math.sin(state.cannonAngle) * state.cannonR,
            x2: target.x,
            y2: target.y,
            life: 0.18,
            maxLife: 0.18,
            color: state.lockedCapsule ? '#fde047' : '#f43f5e',
            width: 7
          });
          sound.plasma();
          state.shootCooldown = 0.14;
          state.screenShake = Math.max(state.screenShake, 3.5);

          if (state.lockedCapsule) {
            const cIdx = state.bonusCapsules.indexOf(state.lockedCapsule);
            if (cIdx !== -1) collectBonusCapsule(cIdx);
          } else if (state.lockedDart) {
            const dIdx = state.enemyDarts.indexOf(state.lockedDart);
            if (dIdx !== -1) {
              spawnParticles(state.lockedDart.x, state.lockedDart.y, '#38bdf8', 7);
              addPopup(state.lockedDart.x, state.lockedDart.y - 10, 'DARD DÉTRUIT +25', '#7dd3fc');
              state.score += 25;
              state.enemyDarts.splice(dIdx, 1);
              updateHud();
            }
          } else if (state.lockedEnemy) {
            const eIdx = state.enemies.indexOf(state.lockedEnemy);
            if (eIdx !== -1) damageEnemy(eIdx, 1);
          }
          updateAimForecast();
          return;
        }

        if (!state.activeBall) return;
        const speed = state.freezeTimer > 0 ? 540 : 780;
        const dirX = Math.cos(state.cannonAngle);
        const dirY = Math.sin(state.cannonAngle);

        state.projectiles.push({
          x: state.centerX + dirX * (state.cannonR + 4),
          y: state.centerY + dirY * (state.cannonR + 4),
          vx: dirX * speed,
          vy: dirY * speed,
          ball: state.activeBall
        });

        sound.shoot();
        state.shootCooldown = state.freezeTimer > 0 ? 0.24 : 0.15;
        state.activeBall = state.nextBall;
        state.nextBall = createRandomBall();
        updateHud();
      }

      function triggerUturn() {
        if (state.mode !== 'playing') return;
        state.uturnRemaining += Math.PI;
        sound.uturn();
        spawnShockwave(state.centerX, state.centerY, state.cannonR * 1.9, '#38bdf8');
      }

      // =========================================================================
      // 7. EFFETS VISUELS, ENNEMIS & RENFORTS
      // =========================================================================
      function spawnParticles(x, y, color, count = 10) {
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 45 + Math.random() * 170;
          state.particles.push({
            x,
            y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            r: 2 + Math.random() * 3.5,
            color,
            life: 0.35 + Math.random() * 0.35,
            maxLife: 0.7
          });
        }
      }

      function spawnShockwave(x, y, maxR, color) {
        state.shockwaves.push({
          x,
          y,
          r: 8,
          maxR,
          color,
          life: 0.35,
          maxLife: 0.35
        });
      }

      function addPopup(x, y, text, color = '#ffffff') {
        state.popups.push({
          x,
          y,
          vy: -42,
          text,
          color,
          life: 0.95,
          maxLife: 0.95
        });
      }

      function spawnReinforcement() {
        const angle = Math.random() * Math.PI * 2;
        const startR = Math.max(state.loseRadius + 85, Math.min(state.width, state.height) * 0.47);
        state.incomingBalls.push({
          angle,
          radius: startR,
          speed: 36 + state.stage * 5,
          ball: createRandomBall()
        });
      }

      function spawnEnemy() {
        if (state.enemies.length >= 2 + state.stage) return;
        const roll = Math.random();
        let type = 'drone';
        if (state.stage >= 3 && roll > 0.68) {
          type = 'cruiser';
        } else if (state.stage >= 2 && roll > 0.42) {
          type = 'wasp';
        }

        const angle = Math.random() * Math.PI * 2;
        const startR = Math.max(state.loseRadius + 95, Math.min(state.width, state.height) * 0.48);
        const specs = {
          drone: { hp: 1, maxHp: 1, radius: 16, orbitSpeed: 0.55, radialSpeed: 13, fireCd: 99 },
          wasp: { hp: 2, maxHp: 2, radius: 18, orbitSpeed: 0.85, radialSpeed: 8, fireCd: 3.4 },
          cruiser: { hp: 4, maxHp: 4, radius: 23, orbitSpeed: 0.34, radialSpeed: 10, fireCd: 4.6 }
        }[type];

        state.enemies.push({
          type,
          hp: specs.hp,
          maxHp: specs.maxHp,
          radius: specs.radius,
          orbitAngle: angle,
          orbitRadius: startR,
          orbitDir: Math.random() < 0.5 ? 1 : -1,
          orbitSpeed: specs.orbitSpeed,
          radialSpeed: specs.radialSpeed,
          fireTimer: specs.fireCd * 0.7,
          fireCd: specs.fireCd,
          wobblePhase: Math.random() * Math.PI * 2,
          hitFlash: 0,
          x: state.centerX + Math.cos(angle) * startR,
          y: state.centerY + Math.sin(angle) * startR
        });
      }

      function damageEnemy(index, dmg) {
        const e = state.enemies[index];
        if (!e) return;
        e.hp -= dmg;
        e.hitFlash = 0.16;

        if (e.hp <= 0) {
          const pts = e.type === 'cruiser' ? 300 : e.type === 'wasp' ? 160 : 100;
          const color = e.type === 'cruiser' ? '#f59e0b' : e.type === 'wasp' ? '#a855f7' : '#f43f5e';
          state.score += pts;
          state.kills++;
          state.novaCharge = Math.min(100, state.novaCharge + (e.type === 'cruiser' ? 28 : 15));
          state.screenShake = Math.max(state.screenShake, e.type === 'cruiser' ? 9 : 5);
          spawnParticles(e.x, e.y, color, e.type === 'cruiser' ? 20 : 12);
          spawnShockwave(e.x, e.y, e.radius * 3.2, color);
          addPopup(e.x, e.y - 14, `+${pts}`, '#fde047');
          sound.enemyKill();

          if (e.type === 'cruiser' || Math.random() < 0.45) {
            spawnBonusCapsule(e.x, e.y);
          }
          state.enemies.splice(index, 1);
          updateHud();
        } else {
          spawnParticles(e.x, e.y, '#fda4af', 6);
          sound.enemyHit();
        }
      }

      // =========================================================================
      // 8. BOUCLE DE MISE À JOUR (LOGIQUE & PHYSIQUE)
      // =========================================================================
      function update(dt) {
        // Animation continue du décor spatial (même sur l'écran d'accueil)
        state.astrolabeAngle += 0.04 * dt;
        for (const mote of state.ambientMotes) {
          mote.angle += mote.speed * dt;
        }
        if (Math.random() < dt * 0.35 && state.shootingStars.length < 2) {
          state.shootingStars.push({
            x: Math.random() * state.width,
            y: Math.random() * state.height * 0.45,
            vx: 320 + Math.random() * 220,
            vy: 140 + Math.random() * 120,
            life: 0.7,
            maxLife: 0.7
          });
        }
        for (let i = state.shootingStars.length - 1; i >= 0; i--) {
          const ss = state.shootingStars[i];
          ss.x += ss.vx * dt;
          ss.y += ss.vy * dt;
          ss.life -= dt;
          if (ss.life <= 0) state.shootingStars.splice(i, 1);
        }

        if (state.mode !== 'playing') return;

        state.elapsedTime += dt;

        // Progression douce en 3 phases
        if (state.elapsedTime >= 48 && state.stage < 3) {
          state.stage = 3;
          state.activeColorCount = 5;
          state.baseRingSpeed = 0.29;
          state.bonuses.bomb++;
          addPopup(state.centerX, state.centerY - 56, '🔥 PHASE 3 : OVERDRIVE (+1 BOMBE)', '#fbbf24');
          sound.bonus();
        } else if (state.elapsedTime >= 20 && state.stage < 2) {
          state.stage = 2;
          state.activeColorCount = 5;
          state.baseRingSpeed = 0.24;
          state.bonuses.slow++;
          addPopup(state.centerX, state.centerY - 56, '⚡ PHASE 2 : ALERTE (+1 RALENTI)', '#38bdf8');
          sound.bonus();
        }

        if (state.shootCooldown > 0) state.shootCooldown = Math.max(0, state.shootCooldown - dt);
        if (state.slowTimer > 0) state.slowTimer = Math.max(0, state.slowTimer - dt);
        if (state.freezeTimer > 0) state.freezeTimer = Math.max(0, state.freezeTimer - dt);
        if (state.screenShake > 0) state.screenShake = Math.max(0, state.screenShake - dt * 28);

        // Demi-tour éclair animé
        if (state.uturnRemaining > 0) {
          const step = Math.min(state.uturnRemaining, (Math.PI / 0.12) * dt);
          state.cannonAngle = normalizeAngle(state.cannonAngle + step);
          state.uturnRemaining -= step;
        }

        // Bannière d'état
        if (state.slowTimer > 0) {
          statusBanner.classList.remove('hidden');
          statusBannerText.textContent = `⏳ RALENTI TEMPOREL : ${uneDecimale(state.slowTimer)} s`;
        } else if (state.freezeTimer > 0) {
          statusBanner.classList.remove('hidden');
          statusBannerText.textContent = `❄️ CANON GIVRÉ : ${uneDecimale(state.freezeTimer)} s`;
        } else {
          statusBanner.classList.add('hidden');
        }

        const threatScale = state.slowTimer > 0 ? 0.25 : 1.0;

        // Interpolation fluide du rayon et de chaque bille de l'anneau
        state.ringRadius += (state.targetRingRadius - state.ringRadius) * Math.min(1, dt * 10);
        state.ringAngle = normalizeAngle(state.ringAngle + state.ringDir * state.baseRingSpeed * threatScale * dt);

        const count = state.ring.length;
        const stepAngle = count > 0 ? (Math.PI * 2) / count : 0;
        for (let i = 0; i < count; i++) {
          const b = state.ring[i];
          const targetA = normalizeAngle(state.ringAngle + i * stepAngle);
          const diff = shortestAngleDiff(b.visAngle, targetA);
          b.visAngle = normalizeAngle(b.visAngle + diff * Math.min(1, dt * 15));
          b.visRadius += (state.ringRadius - b.visRadius) * Math.min(1, dt * 14);
          b.spawnScale += (1 - b.spawnScale) * Math.min(1, dt * 14);

          if (b.pendingMatchTimer > 0) {
            b.pendingMatchTimer -= dt;
            if (b.pendingMatchTimer <= 0) {
              b.pendingMatchTimer = 0;
              if (b.special === 'bomb') {
                explodeBombAt(i);
              } else {
                resolveMatchesAt(i);
              }
              break;
            }
          }
        }

        updateDuoPulses();

        // Renforts entrants qui agrandissent le cercle
        for (let i = state.incomingBalls.length - 1; i >= 0; i--) {
          const inc = state.incomingBalls[i];
          inc.radius -= inc.speed * threatScale * dt;
          if (inc.radius <= state.ringRadius + state.ballRadius * 1.15) {
            insertBallIntoRing(inc.ball, inc.angle, inc.radius, true);
            state.incomingBalls.splice(i, 1);
          }
        }

        // Mise à jour des projectiles tirés par le canon
        for (let i = state.projectiles.length - 1; i >= 0; i--) {
          const p = state.projectiles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const distFromCenter = Math.hypot(p.x - state.centerX, p.y - state.centerY);
          let hitHandled = false;

          // Collision directe avec une capsule bonus
          for (let cIdx = state.bonusCapsules.length - 1; cIdx >= 0; cIdx--) {
            const cap = state.bonusCapsules[cIdx];
            if (Math.hypot(p.x - cap.x, p.y - cap.y) <= cap.radius + state.ballRadius * 0.8) {
              collectBonusCapsule(cIdx);
              state.projectiles.splice(i, 1);
              hitHandled = true;
              break;
            }
          }
          if (hitHandled) continue;

          // Collision avec un dard ennemi
          for (let dIdx = state.enemyDarts.length - 1; dIdx >= 0; dIdx--) {
            const d = state.enemyDarts[dIdx];
            if (Math.hypot(p.x - d.x, p.y - d.y) <= d.radius + state.ballRadius * 0.7) {
              spawnParticles(d.x, d.y, '#38bdf8', 6);
              state.enemyDarts.splice(dIdx, 1);
              state.projectiles.splice(i, 1);
              hitHandled = true;
              break;
            }
          }
          if (hitHandled) continue;

          // Collision directe avec un ennemi
          for (let eIdx = state.enemies.length - 1; eIdx >= 0; eIdx--) {
            const e = state.enemies[eIdx];
            if (Math.hypot(p.x - e.x, p.y - e.y) <= e.radius + state.ballRadius * 0.75) {
              damageEnemy(eIdx, 1);
              state.projectiles.splice(i, 1);
              hitHandled = true;
              break;
            }
          }
          if (hitHandled) continue;

          // Impact sur l'anneau central
          if (distFromCenter >= Math.max(state.cannonR + 12, state.ringRadius - state.ballRadius * 0.7)) {
            const impactAngle = normalizeAngle(Math.atan2(p.y - state.centerY, p.x - state.centerX));
            insertBallIntoRing(p.ball, impactAngle, distFromCenter, false);
            state.projectiles.splice(i, 1);
            continue;
          }

          if (p.x < -60 || p.x > state.width + 60 || p.y < -60 || p.y > state.height + 60) {
            state.projectiles.splice(i, 1);
          }
        }

        // Mise à jour des ennemis
        for (let i = state.enemies.length - 1; i >= 0; i--) {
          const e = state.enemies[i];
          if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
          e.wobblePhase += dt * 4.5;
          e.orbitAngle = normalizeAngle(e.orbitAngle + e.orbitDir * e.orbitSpeed * threatScale * dt);

          const wobbleOffset = e.type === 'wasp' ? Math.sin(e.wobblePhase) * 14 : 0;
          const minOrbit = state.ringRadius + state.ballRadius + e.radius + 14;

          if (e.orbitRadius > minOrbit) {
            e.orbitRadius -= e.radialSpeed * threatScale * dt;
          } else if (e.type === 'drone') {
            // Le Drone Parasite injecte 2 billes dans l'anneau puis se dissipe
            insertBallIntoRing(createRandomBall(), e.orbitAngle, e.orbitRadius, true);
            insertBallIntoRing(createRandomBall(), normalizeAngle(e.orbitAngle + 0.16), e.orbitRadius, true);
            spawnParticles(e.x, e.y, '#f43f5e', 12);
            addPopup(e.x, e.y - 12, 'PARASITE +2 BILLES !', '#fda4af');
            sound.hurt();
            state.enemies.splice(i, 1);
            continue;
          }

          const rEff = e.orbitRadius + wobbleOffset;
          e.x = state.centerX + Math.cos(e.orbitAngle) * rEff;
          e.y = state.centerY + Math.sin(e.orbitAngle) * rEff;

          // Tirs des Guêpes et Croiseurs vers le canon central
          if (e.type === 'wasp' || e.type === 'cruiser') {
            e.fireTimer -= threatScale * dt;
            if (e.fireTimer <= 0) {
              e.fireTimer = e.fireCd;
              const toCenter = Math.atan2(state.centerY - e.y, state.centerX - e.x);
              state.enemyDarts.push({
                x: e.x,
                y: e.y,
                vx: Math.cos(toCenter) * 165,
                vy: Math.sin(toCenter) * 165,
                radius: 7
              });
            }
          }
        }

        // Dards givrants ennemis
        for (let i = state.enemyDarts.length - 1; i >= 0; i--) {
          const d = state.enemyDarts[i];
          d.x += d.vx * threatScale * dt;
          d.y += d.vy * threatScale * dt;
          if (Math.hypot(d.x - state.centerX, d.y - state.centerY) <= state.cannonR + d.radius) {
            state.freezeTimer = 2.6;
            spawnParticles(state.centerX, state.centerY, '#38bdf8', 10);
            addPopup(state.centerX, state.centerY - 34, '❄️ CANON RALENTI 2,6 s', '#7dd3fc');
            sound.hurt();
            state.enemyDarts.splice(i, 1);
          }
        }

        // Ondes de choc, capsules bonus, particules, popups et rayons laser
        for (let i = state.shockwaves.length - 1; i >= 0; i--) {
          const sw = state.shockwaves[i];
          sw.life -= dt;
          sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 12);
          if (sw.life <= 0) state.shockwaves.splice(i, 1);
        }

        for (let i = state.bonusCapsules.length - 1; i >= 0; i--) {
          const cap = state.bonusCapsules[i];
          cap.life -= dt;
          cap.orbitAngle = normalizeAngle(cap.orbitAngle + cap.orbitSpeed * dt);
          cap.x = state.centerX + Math.cos(cap.orbitAngle) * cap.orbitRadius;
          cap.y = state.centerY + Math.sin(cap.orbitAngle) * cap.orbitRadius;
          if (cap.life <= 0) state.bonusCapsules.splice(i, 1);
        }

        for (let i = state.particles.length - 1; i >= 0; i--) {
          const pt = state.particles[i];
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vx *= 0.94;
          pt.vy *= 0.94;
          pt.life -= dt;
          if (pt.life <= 0) state.particles.splice(i, 1);
        }

        for (let i = state.popups.length - 1; i >= 0; i--) {
          const pop = state.popups[i];
          pop.y += pop.vy * dt;
          pop.life -= dt;
          if (pop.life <= 0) state.popups.splice(i, 1);
        }

        for (let i = state.laserBeams.length - 1; i >= 0; i--) {
          state.laserBeams[i].life -= dt;
          if (state.laserBeams[i].life <= 0) state.laserBeams.splice(i, 1);
        }

        // Minuteries d'apparition progressive
        state.spawnReinforceTimer -= threatScale * dt;
        if (state.spawnReinforceTimer <= 0) {
          spawnReinforcement();
          state.spawnReinforceTimer = Math.max(3.4, 6.8 - state.stage * 0.9);
        }

        state.spawnEnemyTimer -= threatScale * dt;
        if (state.spawnEnemyTimer <= 0) {
          spawnEnemy();
          state.spawnEnemyTimer = Math.max(4.8, 9.2 - state.stage * 1.4);
        }

        updateAimForecast();
        updateHud();

        // Conditions de Victoire & Défaite basées sur la taille du cercle
        if (state.ring.length <= WIN_BALL_COUNT) {
          state.mode = 'victory';
          state.score += 500 * state.wave;
          if (options.surVictoire) {
            try { options.surVictoire({ mode: modeJeu, monde: getCurrentWorld().name, vague: state.wave }); } catch (e) { /* rien */ }
          }
          sound.win();
          modalBadge.textContent = `🏆 VICTOIRE • MONDE ${state.wave} SÉCURISÉ`;
          modalTitle.textContent = 'Anneau Contracté !';
          modalSubtitle.textContent = `Bravo ! Vous avez réduit l'anneau sous le seuil vert (${state.ring.length} billes restantes).`;
          modalRulesBox.classList.add('hidden');
          modalStatsBox.classList.remove('hidden');
          statFinalScore.textContent = state.score.toLocaleString('fr-FR');
          statFinalKills.textContent = String(state.kills);
          statFinalCombo.textContent = `x${state.maxCombo}`;
          btnResumeGame.classList.add('hidden');
          btnNextWorld.classList.remove('hidden');
          btnStartGame.textContent = '🔄 Rejouer ce monde';
          overlayModal.classList.remove('hidden');
          updateHud();
        } else if (state.ring.length >= LOSE_BALL_COUNT) {
          state.mode = 'gameover';
          sound.lose();
          modalBadge.textContent = '💥 SURCHARGE DE L’ANNEAU';
          modalTitle.textContent = 'Cercle Trop Grand !';
          modalSubtitle.textContent = `L'anneau a atteint la limite critique rouge (${state.ring.length} billes).`;
          modalRulesBox.classList.add('hidden');
          modalStatsBox.classList.remove('hidden');
          statFinalScore.textContent = state.score.toLocaleString('fr-FR');
          statFinalKills.textContent = String(state.kills);
          statFinalCombo.textContent = `x${state.maxCombo}`;
          btnResumeGame.classList.add('hidden');
          btnNextWorld.classList.add('hidden');
          btnStartGame.textContent = '🚀 Retenter la mission';
          overlayModal.classList.remove('hidden');
          updateHud();
        }
      }

      // =========================================================================
      // 9. RENDU GRAPHIQUE (DÉCOR, ORBES MULTI-MONDES, ENNEMIS & CANON)
      // =========================================================================
      function drawOrb(x, y, r, ball, pulse = 0, alpha = 1) {
        if (!ball) return;
        const world = getCurrentWorld();
        const palette = world.colors;
        const col = ball.colorIdx >= 0 ? (enCalcul() ? teinteCalcul(world) : palette[ball.colorIdx % palette.length]) : null;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(x, y);

        // Halo externe pour duos prêts à exploser ou billes spéciales
        if (pulse > 0 || ball.special) {
          const glowColor = ball.special === 'joker'
            ? 'rgba(232, 121, 249, 0.55)'
            : ball.special === 'bomb'
              ? 'rgba(245, 158, 11, 0.6)'
              : col.fill + '66';
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.28, 0, Math.PI * 2);
          ctx.fillStyle = glowColor;
          ctx.fill();
        }

        // Corps sphérique principal
        const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.12, 0, 0, r);
        if (ball.special === 'joker') {
          grad.addColorStop(0, '#ffffff');
          grad.addColorStop(0.35, '#f0abfc');
          grad.addColorStop(0.7, '#38bdf8');
          grad.addColorStop(1, '#9333ea');
        } else if (ball.special === 'bomb') {
          grad.addColorStop(0, '#fef08a');
          grad.addColorStop(0.45, '#f97316');
          grad.addColorStop(1, '#451a03');
        } else {
          grad.addColorStop(0, col.light);
          grad.addColorStop(0.48, col.fill);
          grad.addColorStop(1, col.dark);
        }

        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // Détails visuels propres au monde sélectionné
        if (!ball.special && col) {
          if (world.id === 'nebula') {
            ctx.strokeStyle = col.rim;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
            ctx.stroke();
          } else if (world.id === 'magma') {
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
            ctx.stroke();
          } else if (world.id === 'forest') {
            ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
            ctx.lineWidth = 1.6;
            ctx.setLineDash([3, 2.5]);
            ctx.beginPath();
            ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
          } else if (world.id === 'cyber') {
            ctx.strokeStyle = col.rim;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
              const a = (k * Math.PI) / 3;
              const hx = Math.cos(a) * r * 0.76;
              const hy = Math.sin(a) * r * 0.76;
              if (k === 0) ctx.moveTo(hx, hy);
              else ctx.lineTo(hx, hy);
            }
            ctx.closePath();
            ctx.stroke();
          }
        }

        // Contour externe
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = ball.special ? '#ffffff' : 'rgba(255, 255, 255, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, r - 0.6, 0, Math.PI * 2);
        ctx.stroke();

        // Reflet spéculaire
        ctx.beginPath();
        ctx.ellipse(-r * 0.3, -r * 0.34, r * 0.32, r * 0.18, -Math.PI / 5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.fill();

        // Glyphe central
        ctx.fillStyle = '#ffffff';
        ctx.font = `900 ${Math.round(r * 0.86)}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const glyph = ball.special === 'joker' ? '★' : ball.special === 'bomb' ? '💥' : col.symbol;
        if (enCalcul() && !ball.special && ball.label) {
          // L'ÉCRITURE TIENT DANS LA BILLE : la taille baisse avec sa longueur,
          // et un liseré sombre la détache du reflet.
          const lab = ball.label;
          const taille = Math.min(r * 0.9, (r * 1.62) / Math.max(1, lab.length * 0.62));
          ctx.font = `900 ${Math.round(taille)}px system-ui, -apple-system, sans-serif`;
          ctx.lineWidth = Math.max(2, taille * 0.16);
          ctx.strokeStyle = 'rgba(2, 6, 23, 0.85)';
          ctx.lineJoin = 'round';
          ctx.strokeText(lab, 0, 1);
          ctx.fillText(lab, 0, 1);
        } else {
          ctx.fillText(glyph, 0, 1);
        }

        ctx.restore();
      }

      function render() {
        const world = getCurrentWorld();
        ctx.save();

        if (state.screenShake > 0.2) {
          const sx = (Math.random() - 0.5) * state.screenShake;
          const sy = (Math.random() - 0.5) * state.screenShake;
          ctx.translate(sx, sy);
        }

        // 1. Fond spatial radial
        const bgGrad = ctx.createRadialGradient(
          state.centerX,
          state.centerY,
          state.winRadius * 0.4,
          state.centerX,
          state.centerY,
          Math.max(state.width, state.height) * 0.75
        );
        bgGrad.addColorStop(0, world.bgInner);
        bgGrad.addColorStop(0.55, world.bgMid);
        bgGrad.addColorStop(1, world.bgOuter);
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, state.width, state.height);

        // Nébuleuses avec parallaxe douce
        for (const neb of state.nebulae) {
          const nx = neb.x + state.parallaxX * neb.depth * 180;
          const ny = neb.y + state.parallaxY * neb.depth * 180;
          const ng = ctx.createRadialGradient(nx, ny, 10, nx, ny, neb.r);
          ng.addColorStop(0, neb.color1);
          ng.addColorStop(1, neb.color2);
          ctx.fillStyle = ng;
          ctx.beginPath();
          ctx.arc(nx, ny, neb.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Étoiles scintillantes
        const nowSec = performance.now() * 0.001;
        for (const st of state.stars) {
          const sx = (st.x + state.parallaxX * st.depth * 140 + state.width) % state.width;
          const sy = (st.y + state.parallaxY * st.depth * 140 + state.height) % state.height;
          const tw = 0.55 + 0.45 * Math.sin(nowSec * st.twinkleSpeed + st.phase);
          ctx.globalAlpha = st.alpha * tw;
          ctx.fillStyle = st.tint;
          ctx.beginPath();
          ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Étoiles filantes
        for (const ss of state.shootingStars) {
          const alpha = Math.max(0, ss.life / ss.maxLife);
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.75})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(ss.x, ss.y);
          ctx.lineTo(ss.x - ss.vx * 0.12, ss.y - ss.vy * 0.12);
          ctx.stroke();
        }

        // 2. Architecture orbitale (Astrolabe + Pylônes énergétiques)
        ctx.save();
        ctx.translate(state.centerX, state.centerY);
        ctx.rotate(state.astrolabeAngle);
        ctx.strokeStyle = world.structColor;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, state.loseRadius + 34, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = world.secondaryStruct;
        ctx.setLineDash([8, 12]);
        ctx.beginPath();
        ctx.arc(0, 0, (state.winRadius + state.loseRadius) * 0.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        for (const py of state.pylons) {
          const px = state.centerX + Math.cos(py.angle) * py.dist;
          const pyY = state.centerY + Math.sin(py.angle) * py.dist;
          const pulse = 0.5 + 0.5 * Math.sin(nowSec * 2.5 + py.phase);
          ctx.strokeStyle = `rgba(${world.pylonGlow}, ${0.14 + pulse * 0.14})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(state.centerX + Math.cos(py.angle) * (state.loseRadius + 10), state.centerY + Math.sin(py.angle) * (state.loseRadius + 10));
          ctx.lineTo(px, pyY);
          ctx.stroke();

          ctx.fillStyle = `rgba(${world.pylonGlow}, ${0.45 + pulse * 0.4})`;
          ctx.beginPath();
          ctx.arc(px, pyY, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Particules ambiantes en orbite
        for (const mote of state.ambientMotes) {
          const mx = state.centerX + Math.cos(mote.angle) * mote.radius;
          const my = state.centerY + Math.sin(mote.angle) * mote.radius;
          ctx.globalAlpha = mote.alpha;
          ctx.fillStyle = mote.hue;
          ctx.beginPath();
          ctx.arc(mx, my, mote.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // 3. Cercles seuils de Victoire (vert intérieur) & Défaite (rouge extérieur)
        ctx.save();
        ctx.setLineDash([7, 7]);
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
        ctx.beginPath();
        ctx.arc(state.centerX, state.centerY, state.winRadius, 0, Math.PI * 2);
        ctx.stroke();

        const dangerRatio = Math.min(1, Math.max(0, (state.ring.length - START_BALL_COUNT) / (LOSE_BALL_COUNT - START_BALL_COUNT)));
        ctx.strokeStyle = `rgba(244, 63, 94, ${0.42 + dangerRatio * 0.45})`;
        ctx.lineWidth = 2 + dangerRatio * 1.5;
        ctx.beginPath();
        ctx.arc(state.centerX, state.centerY, state.loseRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // 4. Visée laser & aperçu d'insertion
        if (state.mode === 'playing') {
          const lockedTarget = state.lockedCapsule || state.lockedDart || state.lockedEnemy;
          const dirX = Math.cos(state.cannonAngle);
          const dirY = Math.sin(state.cannonAngle);
          const endX = lockedTarget ? lockedTarget.x : (state.aimPreview ? state.aimPreview.x : state.centerX + dirX * state.ringRadius);
          const endY = lockedTarget ? lockedTarget.y : (state.aimPreview ? state.aimPreview.y : state.centerY + dirY * state.ringRadius);

          ctx.save();
          ctx.setLineDash([6, 6]);
          ctx.lineWidth = lockedTarget ? 2.6 : 1.8;
          ctx.strokeStyle = state.lockedCapsule
            ? 'rgba(253, 224, 71, 0.85)'
            : lockedTarget
              ? 'rgba(244, 63, 94, 0.9)'
              : 'rgba(148, 163, 184, 0.45)';
          ctx.beginPath();
          ctx.moveTo(state.centerX + dirX * state.cannonR, state.centerY + dirY * state.cannonR);
          ctx.lineTo(endX, endY);
          ctx.stroke();
          ctx.restore();

          if (lockedTarget) {
            ctx.save();
            ctx.strokeStyle = state.lockedCapsule ? '#fde047' : '#f43f5e';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(lockedTarget.x, lockedTarget.y, lockedTarget.radius + 7 + Math.sin(nowSec * 12) * 2, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          } else if (state.aimPreview && state.activeBall) {
            drawOrb(state.aimPreview.x, state.aimPreview.y, state.ballRadius * 0.85, state.activeBall, 0, 0.38);
          }
        }

        // 5. Renforts entrants
        for (const inc of state.incomingBalls) {
          const ix = state.centerX + Math.cos(inc.angle) * inc.radius;
          const iy = state.centerY + Math.sin(inc.angle) * inc.radius;
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.25)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(ix, iy);
          ctx.lineTo(state.centerX + Math.cos(inc.angle) * state.ringRadius, state.centerY + Math.sin(inc.angle) * state.ringRadius);
          ctx.stroke();
          drawOrb(ix, iy, state.ballRadius * 0.9, inc.ball, 0, 0.9);
        }

        // 6. Anneau principal de billes
        for (let i = 0; i < state.ring.length; i++) {
          const b = state.ring[i];
          const pos = getRingBallPos(i);
          drawOrb(pos.x, pos.y, state.ballRadius * b.spawnScale, b, b.duoPulse, 1);
        }

        // 7. Projectiles en vol
        for (const p of state.projectiles) {
          drawOrb(p.x, p.y, state.ballRadius * 0.95, p.ball, 1, 1);
        }

        // 8. Capsules bonus en orbite
        for (const cap of state.bonusCapsules) {
          ctx.save();
          ctx.translate(cap.x, cap.y);
          const pulse = 1 + 0.08 * Math.sin(nowSec * 8);
          ctx.scale(pulse, pulse);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
          ctx.strokeStyle = cap.color;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(0, 0, cap.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.font = '16px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(cap.icon, 0, 1);
          ctx.restore();
        }

        // 9. Ennemis & Dards givrants
        for (const d of state.enemyDarts) {
          ctx.save();
          ctx.fillStyle = '#38bdf8';
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        for (const e of state.enemies) {
          ctx.save();
          ctx.translate(e.x, e.y);
          const baseCol = e.hitFlash > 0
            ? '#ffffff'
            : e.type === 'cruiser'
              ? '#f59e0b'
              : e.type === 'wasp'
                ? '#a855f7'
                : '#f43f5e';

          ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
          ctx.strokeStyle = baseCol;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.font = `${Math.round(e.radius * 1.1)}px Inter, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const icon = e.type === 'cruiser' ? '🛸' : e.type === 'wasp' ? '🐝' : '👾';
          ctx.fillText(icon, 0, 1);

          // Points de vie au-dessus de l'ennemi
          if (e.maxHp > 1) {
            ctx.font = '900 10px Inter, sans-serif';
            ctx.fillStyle = '#fda4af';
            ctx.fillText('♥'.repeat(Math.max(0, e.hp)), 0, -e.radius - 8);
          }
          ctx.restore();
        }

        // 10. Rayons laser / plasma
        for (const beam of state.laserBeams) {
          const alpha = Math.max(0, beam.life / beam.maxLife);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = beam.color;
          ctx.lineWidth = beam.width * alpha;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(beam.x1, beam.y1);
          ctx.lineTo(beam.x2, beam.y2);
          ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = Math.max(2, beam.width * 0.35 * alpha);
          ctx.beginPath();
          ctx.moveTo(beam.x1, beam.y1);
          ctx.lineTo(beam.x2, beam.y2);
          ctx.stroke();
          ctx.restore();
        }

        // 11. Canon central interactif (clic sur le canon = échange de bille)
        ctx.save();
        ctx.translate(state.centerX, state.centerY);

        // Anneau de charge Nova Réacteur
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, state.cannonR + 8, 0, Math.PI * 2);
        ctx.stroke();

        if (state.novaCharge > 0) {
          ctx.strokeStyle = state.novaCharge >= 100 ? '#fde047' : '#38bdf8';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(0, 0, state.cannonR + 8, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * state.novaCharge) / 100);
          ctx.stroke();
        }

        // Surbrillance au survol pour indiquer l'échange au clic
        if (state.isHoveringCannon && state.mode === 'playing') {
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, state.cannonR + 13, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Tourelle orientable
        ctx.save();
        ctx.rotate(state.cannonAngle);
        ctx.fillStyle = state.freezeTimer > 0 ? '#0284c7' : '#1e293b';
        ctx.strokeStyle = state.isHoveringCannon ? '#34d399' : '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(4, -state.ballRadius * 0.62, state.cannonR + 10, state.ballRadius * 1.24, 6);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Socle circulaire du canon
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = state.isHoveringCannon ? '#34d399' : '#64748b';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, state.cannonR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Bille active chargée au centre
        if (state.activeBall) {
          drawOrb(0, 0, state.ballRadius * 0.88, state.activeBall, 0, 1);
        }

        if (state.isHoveringCannon && state.mode === 'playing') {
          ctx.fillStyle = '#6ee7b7';
          ctx.font = '900 10px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('⇄ ÉCHANGER', 0, state.cannonR + 24);
        }

        ctx.restore();

        // 12. Ondes de choc, particules & popups
        for (const sw of state.shockwaves) {
          const alpha = Math.max(0, sw.life / sw.maxLife);
          ctx.save();
          ctx.globalAlpha = alpha * 0.8;
          ctx.strokeStyle = sw.color;
          ctx.lineWidth = 3 * alpha;
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        for (const pt of state.particles) {
          const alpha = Math.max(0, pt.life / pt.maxLife);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r * alpha, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        for (const pop of state.popups) {
          const alpha = Math.max(0, pop.life / pop.maxLife);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.font = '900 13px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = pop.color;
          ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
          ctx.shadowBlur = 6;
          ctx.fillText(pop.text, pop.x, pop.y);
          ctx.restore();
        }

        ctx.restore();
      }

      // =========================================================================
      // 10. MISE À JOUR DU HUD, DÉMARRAGE & GALERIE HORS-CANVAS
      // =========================================================================
      function updateHud() {
        hudScore.textContent = state.score.toLocaleString('fr-FR');
        hudCombo.textContent = `x${state.combo}`;
        const stageNames = ['1 • Calme', '2 • Alerte', '3 • Overdrive'];
        hudStage.textContent = stageNames[Math.min(2, state.stage - 1)];

        const count = state.ring.length;
        hudBallCount.textContent = `${count} bille${count > 1 ? 's' : ''}`;
        const pct = Math.min(100, Math.max(0, ((count - WIN_BALL_COUNT) / (LOSE_BALL_COUNT - WIN_BALL_COUNT)) * 100));
        radiusBarFill.style.width = `${pct}%`;

        for (const key of Object.keys(bonusCounts)) {
          const val = state.bonuses[key] || 0;
          bonusCounts[key].textContent = String(val);
          bonusButtons[key].disabled = state.mode !== 'playing' || val <= 0;
        }

        novaChargeLabel.textContent = state.novaCharge >= 100 ? 'PRÊT !' : `${Math.round(state.novaCharge)} %`;
        btnNova.disabled = state.mode !== 'playing' || state.novaCharge < 100;

        if (state.nextBall) {
          const palette = getActiveColors();
          if (state.nextBall.special === 'joker') {
            nextBallDot.style.background = 'linear-gradient(135deg, #f43f5e, #38bdf8, #a855f7)';
          } else if (state.nextBall.special === 'bomb') {
            nextBallDot.style.background = '#f59e0b';
          } else if (enCalcul()) {
            nextBallDot.style.background = teinteCalcul(getCurrentWorld()).fill;
          } else {
            const c = palette[state.nextBall.colorIdx % palette.length];
            nextBallDot.style.background = c ? c.fill : '#38bdf8';
          }
          nextBallDot.textContent = enCalcul() && state.nextBall.label ? state.nextBall.label : '';
        }
      }

      function startNewGame(advanceWorld = false) {
        preparerValeurs();
        modeChoix.classList.add('hidden');
        if (advanceWorld) {
          const keys = Object.keys(WORLDS);
          const nextIdx = (keys.indexOf(state.worldId) + 1) % keys.length;
          state.worldId = keys[nextIdx];
          state.previewWorldId = state.worldId;
          state.wave++;
        } else {
          state.score = 0;
          state.kills = 0;
          state.maxCombo = 1;
          state.wave = 1;
          state.bonuses = { reverse: 2, slow: 2, joker: 1, bomb: 1, laser: 1 };
        }

        state.mode = 'playing';
        state.combo = 1;
        state.novaCharge = 0;
        state.elapsedTime = 0;
        state.stage = 1;
        state.activeColorCount = 4;
        state.baseRingSpeed = 0.19;
        state.ringDir = 1;
        state.slowTimer = 0;
        state.freezeTimer = 0;
        state.uturnRemaining = 0;
        state.shootCooldown = 0.15;
        state.spawnReinforceTimer = 4.5;
        state.spawnEnemyTimer = 7.0;

        state.projectiles = [];
        state.incomingBalls = [];
        state.bonusCapsules = [];
        state.enemies = [];
        state.enemyDarts = [];
        state.particles = [];
        state.shockwaves = [];
        state.popups = [];
        state.laserBeams = [];

        resizeCanvas();
        initRing();
        state.activeBall = createRandomBall();
        state.nextBall = createRandomBall();

        btnNextWorld.classList.add('hidden');
        overlayModal.classList.add('hidden');
        sound.init();
        updateHud();
        renderOutOfCanvasPreviews();
      }

      function buildOrbSvg(world, colorObj, special = null, size = 34) {
        const half = size / 2;
        const r = half - 2;
        const fill = special === 'joker' ? '#d946ef' : special === 'bomb' ? '#f97316' : colorObj.fill;
        const light = special === 'joker' ? '#fae8ff' : special === 'bomb' ? '#fef08a' : colorObj.light;
        const glyph = special === 'joker' ? '★' : special === 'bomb' ? '💥' : colorObj.symbol;
        const ringStyle = world.id === 'forest' ? 'stroke-dasharray="3 2"' : '';
        return `
          <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" class="shrink-0 drop-shadow">
            <defs>
              <radialGradient id="g_${world.id}_${colorObj ? colorObj.id : special}" cx="32%" cy="30%" r="70%">
                <stop offset="0%" stop-color="${light}" />
                <stop offset="60%" stop-color="${fill}" />
                <stop offset="100%" stop-color="#090d16" />
              </radialGradient>
            </defs>
            <circle cx="${half}" cy="${half}" r="${r}" fill="url(#g_${world.id}_${colorObj ? colorObj.id : special})" stroke="rgba(255,255,255,0.45)" stroke-width="1.4" />
            <circle cx="${half}" cy="${half}" r="${r * 0.78}" fill="none" stroke="${colorObj ? colorObj.rim : '#ffffff'}" stroke-width="1.2" ${ringStyle} opacity="0.85" />
            <text x="${half}" y="${half + 1}" text-anchor="middle" dominant-baseline="middle" fill="#ffffff" font-size="${Math.round(r * 0.85)}" font-weight="900" font-family="Inter, sans-serif">${glyph}</text>
          </svg>
        `;
      }

      function renderOutOfCanvasPreviews() {
        const activeWorld = getCurrentWorld();
        modalWorldLabel.textContent = `${activeWorld.icon} Monde : ${activeWorld.name} (${activeWorld.ballDesignName})`;
        // EN MODE CALCUL, LA BANDE MONTRE UNE FAMILLE : trois écritures d'une
        // même valeur — c'est la règle du jeu, dessinée.
        modalOrbStrip.innerHTML = enCalcul()
          ? exempleDeFamille().map(t => orbeCalculSvg(activeWorld, t, 40)).join('<span class="oc-egal">=</span>')
          : activeWorld.colors.map(c => buildOrbSvg(activeWorld, c, null, 30)).join('');

        worldsGrid.innerHTML = Object.values(WORLDS).map(w => {
          const isSelected = w.id === state.previewWorldId;
          return `
            <button type="button" data-world-id="${w.id}" class="world-card oc-monde" aria-pressed="${isSelected}">
              <div class="oc-monde-nom"><span>${w.icon} ${w.name}</span><small>${isSelected ? 'Choisi' : w.ballDesignName}</small></div>
              <p>${w.description}</p>
              <div class="oc-orbes">${w.colors.map(c => buildOrbSvg(w, c, null, 28)).join('')}</div>
            </button>
          `;
        }).join('');

        worldsGrid.querySelectorAll('.world-card').forEach(card => {
          card.addEventListener('click', () => {
            state.previewWorldId = card.getAttribute('data-world-id');
            renderOutOfCanvasPreviews();
          });
        });

        const previewWorld = WORLDS[state.previewWorldId] || activeWorld;
        detailedOrbShowcase.innerHTML = [
          ...previewWorld.colors.map(c => buildOrbSvg(previewWorld, c, null, 36)),
          buildOrbSvg(previewWorld, null, 'joker', 36),
          buildOrbSvg(previewWorld, null, 'bomb', 36)
        ].join('');
      }

      function applySelectedWorld(worldId) {
        if (!WORLDS[worldId]) return;
        state.worldId = worldId;
        state.previewWorldId = worldId;
        buildScenery();
        updateHud();
        renderOutOfCanvasPreviews();
      }

      function openWorldGallery() {
        state.previewWorldId = state.worldId;
        renderOutOfCanvasPreviews();
        worldGalleryModal.classList.remove('hidden');
      }

      function closeWorldGallery() {
        worldGalleryModal.classList.add('hidden');
      }

      // =========================================================================
      // 11. CONTRÔLES SOURIS, TRACKPAD MAC, TACTILE & CLAVIER
      // =========================================================================
      function updatePointerAim(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        const dx = x - state.centerX;
        const dy = y - state.centerY;

        state.parallaxX = (x / Math.max(1, state.width)) - 0.5;
        state.parallaxY = (y / Math.max(1, state.height)) - 0.5;

        const dist = Math.hypot(dx, dy);
        state.isHoveringCannon = dist <= state.cannonR + 10;

        if (state.uturnRemaining <= 0 && dist > 6) {
          state.cannonAngle = normalizeAngle(Math.atan2(dy, dx));
        }
      }

      canvas.addEventListener('pointermove', (e) => {
        updatePointerAim(e.clientX, e.clientY);
      });

      canvas.addEventListener('pointerdown', (e) => {
        if (state.mode !== 'playing') return;
        sound.init();
        updatePointerAim(e.clientX, e.clientY);

        if (e.button === 2) {
          triggerUturn();
          return;
        }

        const rect = canvas.getBoundingClientRect();
        const dist = Math.hypot(e.clientX - rect.left - state.centerX, e.clientY - rect.top - state.centerY);
        if (dist <= state.cannonR + 10) {
          swapBalls(true);
        } else {
          fireCannon();
        }
      });

      canvas.addEventListener('contextmenu', (e) => {
        e.preventDefault();
      });

      canvas.addEventListener('wheel', (e) => {
        if (state.mode === 'playing') {
          e.preventDefault();
          swapBalls(true);
        }
      }, { passive: false });

      ecouter(window, 'keydown', (e) => {
        if (!clavierPourNous(e)) return;
        if (e.code === 'Space') {
          e.preventDefault();
          triggerUturn();
        } else if (e.code === 'Enter') {
          e.preventDefault();
          fireCannon();
        } else if (e.key === 'c' || e.key === 'C' || e.key === 'Shift') {
          swapBalls(true);
        } else if (e.key === 'n' || e.key === 'N') {
          activateNova();
        } else if (e.key === '1') {
          activateBonus('reverse');
        } else if (e.key === '2') {
          activateBonus('slow');
        } else if (e.key === '3') {
          activateBonus('joker');
        } else if (e.key === '4') {
          activateBonus('bomb');
        } else if (e.key === '5') {
          activateBonus('laser');
        } else if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          if (!worldGalleryModal.classList.contains('hidden')) {
            closeWorldGallery();
          } else if (state.mode === 'playing') {
            btnPauseHelp.click();
          } else if (state.mode === 'paused') {
            btnResumeGame.click();
          }
        }
      });

      // =========================================================================
      // 12. ÉCOUTEURS DES BOUTONS D'INTERFACE
      // =========================================================================
      btnOpenWorlds.addEventListener('click', openWorldGallery);
      btnModalPickWorld.addEventListener('click', openWorldGallery);
      btnCloseWorlds.addEventListener('click', closeWorldGallery);

      btnApplyWorld.addEventListener('click', () => {
        applySelectedWorld(state.previewWorldId);
        closeWorldGallery();
      });

      btnSoundToggle.addEventListener('click', () => {
        sound.enabled = !sound.enabled;
        btnSoundToggle.textContent = sound.enabled ? '🔊' : '🔇';
        if (sound.enabled) sound.init();
      });

      btnPauseHelp.addEventListener('click', () => {
        if (state.mode === 'playing') {
          state.mode = 'paused';
          modalBadge.textContent = '⏸ PAUSE • RÈGLES DE L’ARÈNE';
          modalTitle.textContent = 'Mission en Pause';
          modalSubtitle.textContent = 'Relis la règle, ou change de monde.';
          modalRulesBox.classList.remove('hidden');
          modalStatsBox.classList.add('hidden');
          btnResumeGame.classList.remove('hidden');
          btnStartGame.textContent = '🔄 Recommencer';
          overlayModal.classList.remove('hidden');
          updateHud();
        }
      });

      btnStartGame.addEventListener('click', () => startNewGame(false));
      btnNextWorld.addEventListener('click', () => startNewGame(true));
      btnResumeGame.addEventListener('click', () => {
        if (state.mode === 'paused') {
          state.mode = 'playing';
          overlayModal.classList.add('hidden');
          updateHud();
        }
      });

      btnUturn.addEventListener('click', triggerUturn);
      btnNova.addEventListener('click', activateNova);
      btnSwapBall.addEventListener('click', () => swapBalls(true));
      btnFireBall.addEventListener('click', fireCannon);
      bonusButtons.reverse.addEventListener('click', () => activateBonus('reverse'));
      bonusButtons.slow.addEventListener('click', () => activateBonus('slow'));
      bonusButtons.joker.addEventListener('click', () => activateBonus('joker'));
      bonusButtons.bomb.addEventListener('click', () => activateBonus('bomb'));
      bonusButtons.laser.addEventListener('click', () => activateBonus('laser'));

      // LA BOÎTE CHANGE DE TAILLE (plein écran, panneau, rotation) : on
      // remesure. Pas d'écoute de la fenêtre, qui ne dit rien de la boîte.
      let observateur = null;
      if (typeof ResizeObserver !== 'undefined') {
        observateur = new ResizeObserver(() => { if (!arrete) resizeCanvas(); });
        observateur.observe(racine.host);
      }

      // =========================================================================
      // 14. INITIALISATION & BOUCLE PRINCIPALE
      // =========================================================================
      preparerValeurs();
      brancherLeChoixDuMode();
      ecrireRegles();
      resizeCanvas();
      initRing();
      state.activeBall = createRandomBall();
      state.nextBall = createRandomBall();
      updateHud();
      renderOutOfCanvasPreviews();

      let lastTimestamp = 0;
      function gameLoop(timestamp) {
        if (arrete) return;
        if (!lastTimestamp) lastTimestamp = timestamp;
        const dt = Math.min(0.05, Math.max(0.001, (timestamp - lastTimestamp) / 1000));
        lastTimestamp = timestamp;

        update(dt);
        render();
        idBoucle = requestAnimationFrame(gameLoop);
      }

      // PAS D'ATTENTE DE « onload » : un module arrive après le chargement.
      idBoucle = requestAnimationFrame(gameLoop);

      // ── TOUT S'ARRÊTE EN QUITTANT ───────────────────────────────────────────
      function arreter() {
        if (arrete) return;
        arrete = true;
        if (idBoucle) cancelAnimationFrame(idBoucle);
        if (observateur) observateur.disconnect();
        ecouteurs.forEach(([c, t, f, o]) => c.removeEventListener(t, f, o));
        ecouteurs.length = 0;
        sound.enabled = false;
        try { if (sound.ctx) sound.ctx.close(); } catch (e) { /* déjà fermé */ }
      }

      return { arreter, etat: () => state, mode: () => modeJeu };
}

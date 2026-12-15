// L'ASCENSEUR DES RELATIFS — L'ÉCRAN.
//
// ───────────────────────────────────────────────────────────────────────────
//
// La maquette validée par Rémy (tools/tmp/maquette-3-ascenseur.png), en DOM :
// à gauche la coupe du donjon — le ciel, la tour au-dessus de la surface, la
// terre en dessous, les étages de +5 à −10, la cage dans son puits et la clé
// à son étage — ; à droite le tableau de commande — l'étage actuel, les
// boutons de déplacement, la carte où s'écrit le calcul.
//
// LES RÈGLES SONT AILLEURS : js/core/ascenseurRelatifs.js tire le trajet,
// l'écrit et l'explique. Ce fichier ne calcule rien qu'il n'y demande.
//
// POURQUOI DU DOM ET PAS UN CANEVAS : la coupe doit s'étirer dans les DEUX
// sens — large à l'ordinateur, haute et étroite au téléphone où elle passe
// AU-DESSUS du tableau. Des étages placés en pourcentage de la hauteur le font
// sans rien recalculer, et les boutons restent de vrais boutons (clavier,
// lecteur d'écran, cibles de 44 px au moins).
//
// LE JEU VIT DANS UNE RACINE D'OMBRE, comme l'Orbe-Canon et le Labyrinthe :
// son style ne fuit pas dans la page et celle de la page ne l'atteint pas.
// Préfixe « asc- », vérifié libre (tools/prefixeLibre.mjs).
//
// LE BOUTON QUI RELANCE PASSE AVANT L'EXPLICATION (`order`) : mesuré, une
// explication de deux boutons ou de soustraction le poussait sous le pli du
// panneau, à 1366 × 768 comme à 390 × 844 — l'élève devait faire défiler pour
// recommencer. L'explication, elle, peut défiler.
//
// AU TOUR PAR TOUR : rien ne bouge tant que l'élève n'a pas appuyé sur
// « Partir ». L'explication d'un trajet raté reste donc affichée le temps
// qu'il faut, sous le calcul, et la coupe garde la trace du trajet.

import {
    ETAGE_HAUT, ETAGE_BAS, MOINS, tirerTrajet, solutions, etage, texteBouton, effet,
    ecrireCalcul, etapes, expliquerEssai, expliquerPrevision
} from '../core/ascenseurRelatifs.js';

/** Le style. (Aucun accent grave dans ce gabarit : il fermerait la chaîne.) */
export const STYLE_ASCENSEUR = `
    :host { display: block; position: relative; width: 100%; height: 100%; overflow: hidden;
      background: #f7f3ea; color: #1f2937;
      font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      -webkit-font-smoothing: antialiased; }
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    button { font: inherit; color: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; }
    button:focus-visible { outline: 3px solid #fbbf24; outline-offset: 2px; }
    button:disabled { cursor: default; }

    .asc-jeu { position: absolute; inset: 0; display: flex; gap: 12px; padding: 12px; }
    .asc-jeu.asc-etroit { flex-direction: column; gap: 8px; padding: 8px; }

    .asc-coupe { position: relative; flex: 1 1 auto; min-width: 0; min-height: 0;
      border-radius: 16px; overflow: hidden; background: #d6e6f7; }
    .asc-etroit .asc-coupe { flex: 1 1 0; min-height: 250px; border-radius: 12px; }
    .asc-zone { position: absolute; top: 24px; bottom: 6px; left: 0; right: 0; display: flex; }
    .asc-paysage { position: relative; flex: 1 1 0; min-width: 0; }
    .asc-etroit .asc-paysage { display: none; }
    .asc-grad { position: relative; flex: 0 0 60px; background: rgba(255, 255, 255, .45); }
    .asc-etroit .asc-grad { flex-basis: 46px; }
    .asc-tour { position: relative; flex: 3 1 0; min-width: 210px; }
    .asc-etroit .asc-tour { min-width: 0; }

    .asc-surface-mot { position: absolute; right: 10px; transform: translateY(-100%);
      font-size: 15px; font-weight: 800; color: #334155; padding-bottom: 4px; }
    .asc-herbe { position: absolute; left: 0; right: 0; height: 6px; background: #5d7f3a; }
    .asc-caillou { position: absolute; width: 12px; height: 12px; border-radius: 50%; opacity: .85; }

    .asc-num { position: absolute; left: 4px; right: 4px; display: flex; align-items: center; justify-content: center; }
    .asc-num span { min-width: 44px; padding: 1px 6px; border-radius: 99px; text-align: center;
      font-weight: 800; font-size: 16px; font-variant-numeric: tabular-nums; color: #1f2937; line-height: 1.25; }
    .asc-etroit .asc-num span { min-width: 36px; font-size: 13px; padding: 0 4px; }
    .asc-serre .asc-num span { font-size: 12px; line-height: 1.1; }
    .asc-num.asc-ici span { background: #f59e0b; color: #1f1300; }
    .asc-num.asc-but span { background: #15803d; color: #fff; }
    .asc-num.asc-pari span { outline: 3px solid #2563eb; outline-offset: -1px; }
    .asc-num.asc-ici.asc-but span { background: #15803d; color: #fff; box-shadow: 0 0 0 3px #f59e0b; }

    .asc-mur { position: absolute; left: 0; right: 0; top: 0; background: #ebe1cb; }
    .asc-creneaux { position: absolute; left: 0; right: 0; top: -14px; height: 14px;
      background: repeating-linear-gradient(90deg, #ebe1cb 0 26px, transparent 26px 44px); }
    .asc-sous { position: absolute; left: 0; right: 0; bottom: 0; background: rgba(40, 24, 10, .22); }
    .asc-ligne { position: absolute; left: 0; right: 0; border-bottom: 2px solid rgba(120, 95, 60, .55); }
    .asc-ligne.asc-terre { border-bottom-color: rgba(30, 18, 6, .55); }
    .asc-sol { position: absolute; left: 0; right: 0; height: 3px; background: #5d7f3a; }

    .asc-puits { position: absolute; top: -14px; bottom: 0; left: 10px; width: 66px;
      background: rgba(40, 30, 22, .82); border-left: 3px solid #9ca3af; border-right: 3px solid #9ca3af; }
    .asc-etroit .asc-puits { left: 6px; width: 56px; }
    .asc-cable { position: absolute; left: 50%; width: 2px; margin-left: -1px; top: 0; background: #cbd5e1; }
    .asc-cage { position: absolute; left: 3px; right: 3px; display: flex; align-items: center; justify-content: center;
      border: 3px solid #f59e0b; border-radius: 4px; background: rgba(120, 60, 0, .55);
      transition: top .24s linear; }
    .asc-cage.asc-vite { transition-duration: .06s; }
    .asc-robot { height: 72%; aspect-ratio: 1; border-radius: 50%; background: #e2e8f0; position: relative;
      border: 2px solid #334155; }
    .asc-robot::before { content: ''; position: absolute; left: 12%; right: 12%; top: 34%; height: 30%;
      border-radius: 6px; background: #1e293b; }
    .asc-robot::after { content: ''; position: absolute; left: 30%; right: 30%; top: -18%; height: 22%;
      border-radius: 6px 6px 0 0; background: #dc2626; }

    .asc-voyant { position: absolute; left: 88px; width: 16px; border-radius: 8px; background: rgba(30, 20, 12, .55); }
    .asc-etroit .asc-voyant { left: 70px; width: 12px; }
    .asc-voyant.asc-hors { background: rgba(120, 95, 60, .35); }
    .asc-voyant.asc-allume { background: #fbbf24; box-shadow: 0 0 8px #fbbf24; }

    .asc-fleche { position: absolute; width: 0; border-left: 4px dashed #f87171; }
    .asc-fleche::after { content: ''; position: absolute; left: -10px; border: 8px solid transparent; }
    .asc-fleche.asc-desc::after { bottom: -12px; border-top: 12px solid #f87171; border-bottom-width: 0; }
    .asc-fleche.asc-mont::after { top: -12px; border-bottom: 12px solid #f87171; border-top-width: 0; }
    .asc-fleche.asc-ok { border-left-color: #34d399; }
    .asc-fleche.asc-ok.asc-desc::after { border-top-color: #34d399; }
    .asc-fleche.asc-ok.asc-mont::after { border-bottom-color: #34d399; }
    .asc-badge { position: absolute; transform: translateY(-50%); padding: 2px 8px; border-radius: 8px;
      background: #7f1d1d; color: #fee2e2; font-weight: 900; font-size: 16px; white-space: nowrap; }
    .asc-badge.asc-ok { background: #065f46; color: #d1fae5; }
    .asc-etroit .asc-badge { font-size: 13px; padding: 1px 5px; }

    .asc-cle { position: absolute; display: flex; align-items: center; gap: 6px; transform: translateY(-50%);
      color: #fde68a; font-weight: 800; font-size: 16px; transition: opacity .5s, transform .5s; }
    .asc-cle svg { width: 70px; height: 30px; filter: drop-shadow(0 0 10px rgba(251, 191, 36, .9)); }
    .asc-etroit .asc-cle svg { width: 48px; height: 22px; }
    .asc-etroit .asc-cle b { display: none; }
    .asc-cle.asc-prise { opacity: 0; transform: translateY(-50%) scale(1.6); }
    .asc-marque { position: absolute; transform: translateY(-50%); font-weight: 900; font-size: 13px;
      padding: 1px 6px; border-radius: 6px; background: #fee2e2; color: #7f1d1d; white-space: nowrap; }

    .asc-panneau { flex: 0 0 312px; display: flex; flex-direction: column; gap: 10px; min-height: 0;
      overflow-y: auto; padding: 14px; border-radius: 18px; background: #2b231d; color: #f5f0e6;
      border: 4px solid #b26b12; }
    .asc-etroit .asc-panneau { flex: 0 0 auto; max-height: 58%; gap: 7px; padding: 9px 10px; border-width: 3px; border-radius: 14px; }
    .asc-tete { display: flex; gap: 10px; align-items: stretch; }
    .asc-ecran { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 6px 10px; border-radius: 12px; background: #0f172a; }
    .asc-etroit .asc-ecran { flex-direction: row; gap: 10px; padding: 4px 10px; }
    .asc-ecran span { font-size: 14px; color: #cbd5e1; }
    .asc-ecran b { font-size: 34px; line-height: 1.1; color: #fbbf24; font-variant-numeric: tabular-nums; }
    .asc-etroit .asc-ecran b { font-size: 26px; }
    .asc-compte { display: flex; align-items: center; gap: 4px; padding: 0 10px; border-radius: 12px;
      background: #3d322a; font-weight: 800; font-size: 18px; color: #fde68a; }
    .asc-mission { margin: 0; font-size: 15px; line-height: 1.35; text-align: center; color: #f5f0e6; }
    .asc-mission b { color: #86efac; white-space: nowrap; }

    .asc-boutons { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; justify-items: center; }
    .asc-etroit .asc-boutons { grid-template-columns: repeat(4, 1fr); gap: 6px; }
    .asc-bouton { position: relative; width: 92px; height: 92px; border-radius: 50%; border: 5px solid;
      font-weight: 900; font-size: 30px; font-variant-numeric: tabular-nums; white-space: nowrap;
      transition: transform .12s, box-shadow .12s; }
    .asc-etroit .asc-bouton { width: 100%; max-width: 84px; height: 60px; border-radius: 30px; font-size: 22px; border-width: 4px; }
    .asc-bouton.asc-sous-bouton { font-size: 21px; border-radius: 22px; width: 118px; height: 76px; }
    .asc-etroit .asc-bouton.asc-sous-bouton { width: 100%; height: 60px; font-size: 16px; border-radius: 16px; padding: 0 2px; }
    .asc-monte { background: #6ee7b7; border-color: #065f46; color: #053b2c; }
    .asc-descend { background: #fca5a5; border-color: #991b1b; color: #5c0f0f; }
    .asc-moins { background: #c4b5fd; border-color: #4c1d95; color: #2a0e5c; }
    .asc-bouton.asc-choisi { box-shadow: 0 0 0 4px #2b231d, 0 0 0 8px #fbbf24; transform: scale(1.04); }
    .asc-bouton:disabled:not(.asc-choisi) { opacity: .55; }
    .asc-rang { position: absolute; top: -6px; right: -6px; width: 26px; height: 26px; border-radius: 50%;
      background: #fbbf24; color: #1f1300; font-size: 15px; line-height: 26px; text-align: center; }
    @media (hover: hover) {
      .asc-bouton:not(:disabled):hover { transform: translateY(-2px); box-shadow: 0 6px 14px rgba(0, 0, 0, .35); }
      .asc-pri:not(:disabled):hover { background: #fcd34d; }
      .asc-sec:not(:disabled):hover { background: #4a3d33; }
    }

    .asc-carte { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 10px;
      border-radius: 14px; background: #fbf8f1; color: #1f2937; }
    .asc-etroit .asc-carte { padding: 6px 8px; }
    .asc-carte-titre { font-size: 14px; color: #6b5a48; }
    .asc-calcul { font-size: 24px; font-weight: 900; font-variant-numeric: tabular-nums; text-align: center; }
    .asc-etroit .asc-calcul { font-size: 20px; }
    .asc-calcul.asc-attente { font-size: 15px; font-weight: 600; color: #6b5a48; }
    .asc-message { order: 2; font-size: 15px; line-height: 1.4; }
    .asc-etroit .asc-message { font-size: 14px; line-height: 1.35; }
    .asc-etroit .asc-bouton.asc-choisi { box-shadow: 0 0 0 3px #2b231d, 0 0 0 6px #fbbf24; transform: none; }
    .asc-message:empty { display: none; }
    .asc-message p { margin: 0 0 4px; }
    .asc-message .asc-bravo { color: #86efac; font-weight: 800; }
    .asc-message .asc-faux { color: #fca5a5; font-weight: 800; }
    .asc-actions { order: 1; display: flex; gap: 8px; }
    .asc-pri, .asc-sec { flex: 1; min-height: 48px; padding: 8px 12px; border-radius: 14px; font-weight: 800; font-size: 17px; }
    .asc-pri { background: #fbbf24; color: #1f1300; border: 0; }
    .asc-pri:disabled { background: #6b5a48; color: #d6cbbb; }
    .asc-sec { background: #3d322a; color: #f5f0e6; border: 2px solid #6b5a48; flex: 0 0 auto; }
    .asc-sec:disabled { opacity: .45; }

    @media (prefers-reduced-motion: reduce) {
      .asc-cage, .asc-cle, .asc-bouton { transition: none; }
    }
`;

/** La clé, dessinée. */
const CLE_SVG = '<svg viewBox="0 0 64 28" aria-hidden="true"><circle cx="11" cy="14" r="8" fill="none" stroke="#f59e0b" stroke-width="5"/>'
    + '<rect x="18" y="11" width="42" height="6" rx="2" fill="#f59e0b"/><rect x="44" y="16" width="5" height="9" fill="#f59e0b"/>'
    + '<rect x="53" y="16" width="5" height="7" fill="#f59e0b"/></svg>';

/** Le gabarit. Les étages, la cage et les boutons se posent depuis le code. */
export const GABARIT_ASCENSEUR = `
  <div class="asc-jeu" id="ascJeu">
    <div class="asc-coupe" id="ascCoupe" aria-hidden="true">
      <div class="asc-zone" id="ascZone">
        <div class="asc-paysage" id="ascPaysage"></div>
        <div class="asc-grad" id="ascGrad"></div>
        <div class="asc-tour" id="ascTour">
          <div class="asc-mur" id="ascMur"><div class="asc-creneaux"></div></div>
          <div class="asc-sous" id="ascSous"></div>
          <div class="asc-puits" id="ascPuits"><div class="asc-cable" id="ascCable"></div>
            <div class="asc-cage" id="ascCage"><div class="asc-robot"></div></div></div>
          <div class="asc-cle" id="ascCle">${CLE_SVG}<b>clé</b></div>
        </div>
      </div>
    </div>

    <div class="asc-panneau" id="ascPanneau">
      <div class="asc-tete">
        <div class="asc-ecran"><span>Étage actuel</span><b id="ascEtage">0</b></div>
        <div class="asc-compte" title="Clés trouvées"><span aria-hidden="true">🔑</span><b id="ascCles">0</b></div>
      </div>
      <p class="asc-mission" id="ascMission"></p>
      <div class="asc-boutons" id="ascBoutons" role="group" aria-label="Tableau de commande"></div>
      <div class="asc-carte">
        <span class="asc-carte-titre" id="ascCarteTitre">Ton trajet :</span>
        <span class="asc-calcul" id="ascCalcul"></span>
      </div>
      <div class="asc-message" id="ascMessage" aria-live="polite"></div>
      <div class="asc-actions">
        <button type="button" class="asc-sec" id="ascEffacer">Effacer</button>
        <button type="button" class="asc-pri" id="ascPartir">Partir ▶</button>
        <button type="button" class="asc-pri" id="ascReessayer" hidden>↺ Réessayer</button>
        <button type="button" class="asc-pri" id="ascSuivant" hidden>Clé suivante ▶</button>
      </div>
    </div>
  </div>
`;

const NB = ETAGE_HAUT - ETAGE_BAS + 1;
/** Le haut d'un étage, en pourcentage de la hauteur de la zone. */
const haut = (f) => ((ETAGE_HAUT - f) / NB) * 100;
const RANG = 100 / NB;
const milieu = (f) => haut(f) + RANG / 2;

/**
 * Monte le jeu dans `racine` (une racine d'ombre qui contient déjà le style et
 * le gabarit).
 *
 * @param {ShadowRoot} racine
 * @param {{ niveau?: string, hasard?: () => number,
 *           surCle?: (e: object) => void, surRate?: (e: object) => void }} options
 * @returns {{ arreter: () => void, etat: () => object, neuf: () => boolean }}
 */
export function monterAscenseur(racine, options = {}) {
    const $ = (id) => racine.getElementById(id);
    const hasard = options.hasard || Math.random;
    const niveau = ['un', 'deux', 'prevoir', 'soustraction'].includes(options.niveau) ? options.niveau : 'un';
    const lent = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const PAS = lent ? 70 : 280;

    const jeu = $('ascJeu'), zone = $('ascZone'), grad = $('ascGrad'), tour = $('ascTour');
    const cage = $('ascCage'), cable = $('ascCable'), cle = $('ascCle');
    const elEtage = $('ascEtage'), elCles = $('ascCles'), mission = $('ascMission');
    const boite = $('ascBoutons'), calcul = $('ascCalcul'), carteTitre = $('ascCarteTitre');
    const message = $('ascMessage');
    const bEffacer = $('ascEffacer'), bPartir = $('ascPartir'), bReessayer = $('ascReessayer'), bSuivant = $('ascSuivant');

    let arrete = false;
    const minuteurs = new Set();
    const plusTard = (f, ms) => {
        const id = setTimeout(() => { minuteurs.delete(id); if (!arrete) f(); }, ms);
        minuteurs.add(id);
    };

    const st = {
        niveau, trajet: null, phase: 'choix', etage: 0, cles: 0, essais: 0,
        choix: [], pari: null, traces: []
    };

    // ── LA COUPE, POSÉE UNE FOIS ─────────────────────────────────────────────
    const nums = new Map(), voyants = new Map();
    const SOL = haut(0) + RANG; // la surface : le bas de l'étage 0
    $('ascMur').style.height = `${SOL}%`;
    $('ascSous').style.top = `${SOL}%`;
    zone.style.background = `linear-gradient(to bottom, #d6e6f7 0%, #eef4fb ${SOL}%, #9c7a55 ${SOL}%, #5b4330 100%)`;
    for (let f = ETAGE_HAUT; f >= ETAGE_BAS; f--) {
        const n = document.createElement('div');
        n.className = 'asc-num';
        n.style.top = `${haut(f)}%`; n.style.height = `${RANG}%`;
        n.innerHTML = `<span>${etage(f)}</span>`;
        grad.appendChild(n); nums.set(f, n);
        const l = document.createElement('div');
        l.className = 'asc-ligne' + (f < 0 ? ' asc-terre' : '');
        l.style.top = `${haut(f)}%`; l.style.height = `${RANG}%`;
        tour.insertBefore(l, $('ascPuits'));
        const v = document.createElement('div');
        v.className = 'asc-voyant' + (f >= 0 ? ' asc-hors' : '');
        v.style.top = `${haut(f) + RANG * 0.18}%`; v.style.height = `${RANG * 0.64}%`;
        tour.insertBefore(v, $('ascPuits'));
        voyants.set(f, v);
    }
    const sol = document.createElement('div');
    sol.className = 'asc-sol'; sol.style.top = `calc(${SOL}% - 1px)`;
    tour.appendChild(sol);
    // Le paysage de gauche (à l'ordinateur seulement) : l'herbe, le mot
    // « surface » et quelques cailloux — rien qui se confonde avec un étage.
    const paysage = $('ascPaysage');
    paysage.innerHTML = `<div class="asc-herbe" style="top:calc(${SOL}% - 3px)"></div>`
        + `<div class="asc-surface-mot" style="top:${SOL}%">surface</div>`
        + [[28, 52, '#93c5fd'], [62, 72, '#c4b5fd'], [38, 88, '#93c5fd']]
            .map(([x, y, c]) => `<div class="asc-caillou" style="left:${x}%;top:${y}%;background:${c}"></div>`).join('');

    function placerCage(f, vite = false) {
        cage.classList.toggle('asc-vite', vite);
        cage.style.top = `${haut(f) + RANG * 0.06}%`;
        cage.style.height = `${RANG * 0.88}%`;
        cable.style.height = `calc(${haut(f) + RANG * 0.06}% + 14px)`;
        st.etage = f;
        elEtage.textContent = etage(f);
        nums.forEach((n, k) => n.classList.toggle('asc-ici', k === f));
    }

    function effacerTraces() {
        st.traces.forEach(t => t.remove());
        st.traces = [];
        voyants.forEach(v => v.classList.remove('asc-allume'));
    }

    /** Une flèche en pointillés de `de` à `a`, avec le bouton écrit à côté. */
    function tracer(de, a, texte, k, juste) {
        const etroit = jeu.classList.contains('asc-etroit');
        const x = (etroit ? 94 : 118) + k * (etroit ? 56 : 74);
        const f = document.createElement('div');
        const desc = a < de;
        f.className = `asc-fleche ${desc ? 'asc-desc' : 'asc-mont'}${juste ? ' asc-ok' : ''}`;
        const y1 = milieu(Math.max(de, a)), y2 = milieu(Math.min(de, a));
        f.style.left = `${x}px`; f.style.top = `${y1}%`; f.style.height = `${y2 - y1}%`;
        const b = document.createElement('div');
        b.className = 'asc-badge' + (juste ? ' asc-ok' : '');
        b.textContent = texte;
        b.style.left = `${x + 10}px`; b.style.top = `${(y1 + y2) / 2}%`;
        tour.appendChild(f); tour.appendChild(b);
        st.traces.push(f, b);
    }

    function marquer(f, texte) {
        const m = document.createElement('div');
        m.className = 'asc-marque';
        m.textContent = texte;
        m.style.right = '8px'; m.style.top = `${milieu(f)}%`;
        tour.appendChild(m);
        st.traces.push(m);
    }

    // ── LE TABLEAU DE COMMANDE ───────────────────────────────────────────────
    const besoin = () => (st.niveau === 'deux' ? 2 : 1);

    function dessinerBoutons() {
        const t = st.trajet;
        boite.innerHTML = '';
        if (t.niveau === 'prevoir') {
            t.choix.forEach((c) => {
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'asc-bouton ' + (c.etage > 0 ? 'asc-monte' : c.etage < 0 ? 'asc-descend' : 'asc-moins');
                b.dataset.ascEtage = String(c.etage);
                b.textContent = etage(c.etage);
                b.setAttribute('aria-label', `Arrivée à l'étage ${etage(c.etage)}`);
                b.addEventListener('click', () => choisirPari(c.etage));
                boite.appendChild(b);
            });
            return;
        }
        t.boutons.forEach((bt, i) => {
            const b = document.createElement('button');
            b.type = 'button';
            // LA COULEUR SUIT LE SIGNE QU'ON LIT, pas le sens où l'on va : en
            // soustraction, « − (−3) » monte, et le peindre en vert donnerait
            // la réponse. Ces boutons-là ont donc tous la même teinte.
            b.className = 'asc-bouton ' + (bt.op === MOINS ? 'asc-moins asc-sous-bouton'
                : bt.n > 0 ? 'asc-monte' : 'asc-descend');
            b.dataset.ascBouton = String(i);
            b.textContent = texteBouton(bt);
            b.addEventListener('click', () => choisirBouton(i));
            boite.appendChild(b);
        });
    }

    function rafraichirChoix() {
        const t = st.trajet;
        const enRoute = st.phase !== 'choix';
        boite.querySelectorAll('.asc-bouton').forEach((b) => {
            const i = b.dataset.ascBouton != null ? Number(b.dataset.ascBouton) : null;
            const choisi = i != null ? st.choix.includes(i) : Number(b.dataset.ascEtage) === st.pari;
            b.classList.toggle('asc-choisi', choisi);
            b.disabled = enRoute;
            b.setAttribute('aria-pressed', choisi ? 'true' : 'false');
            const vieux = b.querySelector('.asc-rang');
            if (vieux) vieux.remove();
            if (choisi && st.niveau === 'deux') {
                const r = document.createElement('span');
                r.className = 'asc-rang';
                r.textContent = String(st.choix.indexOf(i) + 1);
                b.appendChild(r);
            }
        });
        nums.forEach((n, k) => n.classList.toggle('asc-pari', t.niveau === 'prevoir' && k === st.pari));
        const pret = t.niveau === 'prevoir' ? st.pari != null : st.choix.length === besoin();
        bPartir.disabled = enRoute || !pret;
        bEffacer.disabled = enRoute || (st.choix.length === 0 && st.pari == null);
        bPartir.hidden = st.phase === 'rate' || st.phase === 'reussi';
        bEffacer.hidden = bPartir.hidden;
        if (st.phase === 'choix') {
            if (t.niveau === 'prevoir') {
                calcul.textContent = ecrireCalcul(t.depart, t.boutons, { avecResultat: false });
                calcul.classList.remove('asc-attente');
            } else if (st.choix.length) {
                const ecrit = ecrireCalcul(t.depart, st.choix.map(i => t.boutons[i]), { avecResultat: false });
                // Un seul des deux boutons choisi : la place du second se voit.
                calcul.textContent = st.choix.length < besoin() ? ecrit.replace(/ = \?$/, ' + … = ?') : ecrit;
                calcul.classList.remove('asc-attente');
            } else {
                calcul.textContent = st.niveau === 'deux' ? 'Choisis deux boutons, dans l\'ordre.' : 'Choisis un bouton.';
                calcul.classList.add('asc-attente');
            }
        }
    }

    function choisirBouton(i) {
        if (st.phase !== 'choix') return;
        if (st.niveau === 'deux') {
            const k = st.choix.indexOf(i);
            if (k >= 0) st.choix.splice(k, 1);
            else if (st.choix.length < 2) st.choix.push(i);
            else st.choix = [st.choix[0], i];
        } else {
            st.choix = st.choix[0] === i ? [] : [i];
        }
        message.textContent = '';
        rafraichirChoix();
    }

    function choisirPari(e) {
        if (st.phase !== 'choix') return;
        st.pari = st.pari === e ? null : e;
        rafraichirChoix();
    }

    // ── UNE NOUVELLE CLÉ ─────────────────────────────────────────────────────
    function nouvelleCle(depuis) {
        const t = tirerTrajet(hasard, st.niveau, { depart: depuis });
        st.trajet = t; st.phase = 'choix'; st.choix = []; st.pari = null; st.essais = 0;
        effacerTraces();
        placerCage(t.depart, true);
        nums.forEach((n, k) => n.classList.toggle('asc-but', t.niveau !== 'prevoir' && k === t.cible));
        cle.classList.remove('asc-prise');
        cle.hidden = t.niveau === 'prevoir';
        cle.style.top = `${milieu(t.cible)}%`;
        cle.style.left = jeu.classList.contains('asc-etroit') ? '62%' : '64%';
        if (t.niveau === 'prevoir') {
            mission.innerHTML = `La cage est à <b>${etage(t.depart)}</b> ; on appuie sur <b>${texteBouton(t.boutons[0])}</b>. À quel étage arrivera-t-elle ?`;
            carteTitre.textContent = 'Le trajet :';
        } else {
            const quoi = t.niveau === 'deux' ? 'avec DEUX boutons' : 'avec un seul bouton';
            mission.innerHTML = `Va chercher la clé à l'étage <b>${etage(t.cible)}</b>, ${quoi}.`;
            carteTitre.textContent = 'Ton trajet :';
        }
        message.textContent = '';
        bReessayer.hidden = true; bSuivant.hidden = true;
        dessinerBoutons();
        rafraichirChoix();
    }

    // ── LE TRAJET ────────────────────────────────────────────────────────────
    function partir() {
        const t = st.trajet;
        if (st.phase !== 'choix') return;
        const boutons = t.niveau === 'prevoir' ? t.boutons : st.choix.map(i => t.boutons[i]);
        if (t.niveau !== 'prevoir' && boutons.length !== besoin()) return;
        if (t.niveau === 'prevoir' && st.pari == null) return;
        st.phase = 'route';
        st.essais++;
        rafraichirChoix();
        const jambes = etapes(t.depart, boutons);
        let e = t.depart;
        let delai = 120;
        jambes.forEach((jambe, k) => {
            const de = e, a = e + effet(boutons[k]);
            plusTard(() => tracer(de, a, texteBouton(boutons[k]), k, false), delai);
            for (const f of jambe) {
                delai += PAS;
                plusTard(() => {
                    placerCage(f);
                    const v = voyants.get(f);
                    if (v) v.classList.add('asc-allume');
                }, delai);
            }
            e = a;
            delai += 380;
        });
        plusTard(() => arrive(boutons), delai);
    }

    function arrive(boutons) {
        const t = st.trajet;
        const ex = t.niveau === 'prevoir'
            ? expliquerPrevision(t, st.pari)
            : expliquerEssai(t, st.choix);
        calcul.textContent = ex.calcul;
        calcul.classList.remove('asc-attente');
        const lignes = ex.lignes.map(l => `<p>${l}</p>`).join('');
        const attendu = t.niveau === 'prevoir' ? etage(t.cible) : (() => {
            const s = solutions(t)[0];
            return ecrireCalcul(t.depart, s.map(i => t.boutons[i]));
        })();
        if (ex.juste) {
            st.phase = 'reussi';
            st.cles++;
            elCles.textContent = String(st.cles);
            st.traces.forEach(el => el.classList.add('asc-ok'));
            cle.hidden = false;
            cle.style.top = `${milieu(t.cible)}%`;
            plusTard(() => cle.classList.add('asc-prise'), 250);
            message.innerHTML = `<p class="asc-bravo">Clé trouvée !</p>`
                + (t.niveau === 'prevoir' ? `<p>${ex.lignes[0]}</p>` : '');
            bSuivant.hidden = false;
            bSuivant.textContent = 'Clé suivante ▶';
            if (options.surCle) {
                options.surCle({
                    niveau: t.niveau, depart: t.depart, cible: t.cible, calcul: ex.calcul,
                    essais: st.essais, donne: t.niveau === 'prevoir' ? etage(st.pari) : ex.calcul
                });
            }
        } else {
            st.phase = 'rate';
            if (t.niveau === 'prevoir') {
                marquer(st.pari, `ton choix : ${etage(st.pari)}`);
                cle.hidden = true;
                bSuivant.hidden = false;
                bSuivant.textContent = 'Autre trajet ▶';
            } else {
                marquer(ex.arrivee, 'pas de clé ici');
                bReessayer.hidden = false;
                bReessayer.textContent = `↺ Revenir à ${etage(t.depart)}`;
            }
            message.innerHTML = `<p class="asc-faux">Raté !</p>${lignes}`;
            if (options.surRate) {
                options.surRate({
                    niveau: t.niveau, depart: t.depart, cible: t.cible, calcul: ex.calcul,
                    donne: t.niveau === 'prevoir' ? etage(st.pari) : ex.calcul, attendu
                });
            }
        }
        rafraichirChoix();
    }

    /** Après un raté : la cage remonte (ou redescend) au départ, vite, et l'on rechoisit. */
    function reessayer() {
        const t = st.trajet;
        if (st.phase !== 'rate') return;
        st.phase = 'route';
        bReessayer.hidden = true;
        rafraichirChoix();
        const chemin = etapes(st.etage, [{ op: '+', n: t.depart - st.etage }])[0];
        let delai = 0;
        for (const f of chemin) { delai += 70; plusTard(() => placerCage(f, true), delai); }
        plusTard(() => {
            effacerTraces();
            st.phase = 'choix'; st.choix = []; st.pari = null;
            message.textContent = '';
            rafraichirChoix();
        }, delai + 120);
    }

    bPartir.addEventListener('click', partir);
    bEffacer.addEventListener('click', () => {
        if (st.phase !== 'choix') return;
        st.choix = []; st.pari = null;
        rafraichirChoix();
    });
    bReessayer.addEventListener('click', reessayer);
    bSuivant.addEventListener('click', () => {
        if (st.phase !== 'reussi' && st.phase !== 'rate') return;
        nouvelleCle(st.etage);
    });

    // ── LA BOÎTE CHANGE DE TAILLE : au-dessous de 680 px, la coupe passe
    // au-dessus du tableau. On mesure la BOÎTE, pas la fenêtre : le jeu peut
    // vivre dans un panneau étroit d'un grand écran.
    let observateur = null;
    function mesurer() {
        const r = racine.host.getBoundingClientRect();
        const etroit = r.width < 680;
        jeu.classList.toggle('asc-etroit', etroit);
        const h = zone.getBoundingClientRect().height;
        jeu.classList.toggle('asc-serre', h > 0 && h / NB < 22);
        if (st.trajet) cle.style.left = etroit ? '62%' : '64%';
    }
    if (typeof ResizeObserver !== 'undefined') {
        observateur = new ResizeObserver(() => { if (!arrete) mesurer(); });
        observateur.observe(racine.host);
    }
    mesurer();
    nouvelleCle(null);

    function arreter() {
        if (arrete) return;
        arrete = true;
        minuteurs.forEach(id => clearTimeout(id));
        minuteurs.clear();
        if (observateur) observateur.disconnect();
    }

    /** Une autre clé, tout de suite (la barre d'auteur « question suivante »). */
    function neuf() {
        if (arrete || st.phase === 'route') return false;
        nouvelleCle(st.etage);
        return true;
    }

    return {
        arreter, neuf,
        etat: () => ({
            niveau: st.niveau, phase: st.phase, etage: st.etage, cles: st.cles,
            trajet: st.trajet, solutions: st.trajet ? solutions(st.trajet) : []
        })
    };
}

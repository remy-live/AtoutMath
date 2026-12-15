// LA FORGE DES PROPORTIONS — l'écran.
//
// ───────────────────────────────────────────────────────────────────────────
//
// Maquette validée par Rémy : tools/tmp/maquette-4-forge.png. Une forge (le
// foyer, l'enclume), un parchemin qui donne la recette, une commande, et un
// tableau de proportionnalité à compléter case par case, avec des flèches
// au-dessus des colonnes. Les règles — quels nombres, juste ou faux, et
// pourquoi — sont dans js/core/forgeProportions.js ; le pont vers la séance
// dans forgeProportions.js.
//
// CE QUI N'EST PAS DANS LA MAQUETTE, ET POURQUOI :
//
//   · UN PAVÉ NUMÉRIQUE À SOI. Au téléphone, un champ de saisie ouvre le
//     clavier du système, qui mange la moitié de l'écran — le tableau qu'on
//     est en train de remplir disparaît dessous. Le pavé est dans le jeu, et
//     le clavier d'un ordinateur marche aussi (chiffres, virgule, Entrée).
//   · LES FLÈCHES SE POSENT, ELLES NE S'IMPOSENT PAS. L'élève touche le « ? »
//     d'une flèche et tape « ÷ 2 » : il DIT ce qu'il fait avant de le faire.
//     S'il remplit la colonne sans l'avoir posée, la flèche s'écrit d'elle-
//     même une fois la colonne juste : c'est la leçon qu'on veut voir, « même
//     opération sur toute la colonne », et elle reste sous ses yeux.
//   · UNE COLONNE À LA FOIS. L'explication d'une case fausse refait le calcul
//     à partir de la colonne de GAUCHE (« 6 ÷ 2 = 3, pas 4 »). Si l'on pouvait
//     remplir la commande avant la colonne intermédiaire, cette explication
//     donnerait la réponse de la colonne qu'on a sautée.
//   · LE GROS BOUTON DE LA MAQUETTE, « Même opération sur toute la colonne »,
//     EST L'INDICE : il montre la flèche de la colonne en cours et pose le
//     calcul à faire, sans son résultat.
//   · TOUT S'ARRÊTE EN QUITTANT : le clavier, les minuteurs.

import {
    tirerCommande, casesARemplir, attendu, verifierCase, verifierFleche, textes,
    ecrireDecimal, ecrireOperation, quantite, FOIS, DIVISE
} from '../core/forgeProportions.js';

/** Le style du jeu. (Sans accent grave dans ce gabarit : il fermerait la chaîne.) */
export const STYLE_FORGE = `
    :host { display: block; position: relative; width: 100%; height: 100%; overflow: auto;
      background: #ead5b5; color: #3b2412;
      font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      -webkit-font-smoothing: antialiased; }
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    button { font: inherit; color: inherit; cursor: pointer; touch-action: manipulation;
      -webkit-tap-highlight-color: transparent; }
    button:focus-visible { outline: 3px solid #c2410c; outline-offset: 2px; }

    .fg-jeu { position: relative; container-type: inline-size; min-height: 100%; padding: 14px;
      display: flex; flex-direction: column; justify-content: center; }
    .fg-briques { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
    .fg-cadre { position: relative; display: grid; gap: 14px; align-items: start;
      grid-template-columns: minmax(200px, 30%) 1fr; grid-template-areas: "forge atelier"; }

    .fg-forge { grid-area: forge; position: relative; border-radius: 16px; overflow: hidden; align-self: stretch;
      min-height: 360px; display: flex; flex-direction: column; justify-content: flex-end; }
    .fg-scene { display: block; width: 100%; height: auto; flex: 1 1 auto; min-height: 0; }
    .fg-sol { display: flex; justify-content: space-around; gap: 8px; padding: 6px 8px 10px;
      background: #7a5a3c; color: #fff7ed; font-weight: 800; font-size: 15px; text-align: center; }
    .fg-sol span { display: flex; flex-direction: column; align-items: center; gap: 2px; }
    .fg-sol svg { width: 64px; height: 30px; }
    .fg-compteur { position: absolute; top: 8px; left: 8px; padding: 4px 10px; border-radius: 99px;
      background: rgba(59, 36, 18, .82); color: #fde68a; font-weight: 800; font-size: 13px; }
    .fg-cpt-court { display: none; }

    .fg-flamme { transform-origin: 50% 100%; animation: fg-flamme 1.1s ease-in-out infinite alternate; }
    .fg-flamme.fg-f2 { animation-duration: .8s; animation-delay: -.3s; }
    .fg-flamme.fg-f3 { animation-duration: 1.4s; animation-delay: -.6s; }
    @keyframes fg-flamme { from { transform: scaleY(.9) scaleX(1.02); } to { transform: scaleY(1.07) scaleX(.96); } }
    .fg-marteau { transform-box: view-box; transform-origin: 262px 214px; transition: transform .2s; }
    .fg-frappe .fg-marteau { animation: fg-frappe .42s ease-in 3; }
    @keyframes fg-frappe { 0% { transform: rotate(0); } 45% { transform: rotate(-38deg); } 80% { transform: rotate(8deg); } 100% { transform: rotate(0); } }
    .fg-bouclier { transition: filter .4s, opacity .4s; opacity: .55; }
    .fg-forge.fg-forge-ok .fg-bouclier { opacity: 1; filter: drop-shadow(0 0 10px #fde047); }
    .fg-etincelles { position: absolute; left: 62%; top: 46%; width: 0; height: 0; pointer-events: none; }
    .fg-etincelle { position: absolute; width: 6px; height: 6px; border-radius: 50%;
      background: #fde047; box-shadow: 0 0 6px #f97316; opacity: 0;
      animation: fg-etincelle .7s ease-out forwards; }
    @keyframes fg-etincelle { 0% { transform: translate(0, 0); opacity: 1; }
      100% { transform: translate(var(--dx), var(--dy)); opacity: 0; } }

    .fg-atelier { grid-area: atelier; display: grid; gap: 10px; align-items: start;
      grid-template-columns: minmax(0, 1fr) minmax(200px, 236px);
      grid-template-areas: "parchemin parchemin" "tableau pave" "message pave" "consigne pave"; }
    .fg-parchemin { grid-area: parchemin; position: relative; background: #fdf3d7; border: 3px solid #c9a86a;
      border-radius: 14px; padding: 10px 16px; text-align: center; box-shadow: 0 3px 0 rgba(120, 80, 30, .25); }
    .fg-recette-titre { font-weight: 900; font-size: 20px; color: #5b3512; }
    .fg-recette { font-size: 19px; margin-top: 2px; }
    .fg-commande { margin-top: 8px; display: inline-block; padding: 4px 14px; border-radius: 99px;
      background: #9a3412; color: #fff7ed; font-weight: 800; font-size: 17px; }

    .fg-tableau { grid-area: tableau; display: grid; position: relative; min-width: 0;
      grid-template-rows: 60px repeat(3, minmax(50px, auto)); }
    .fg-fleche { grid-row: 1; position: relative; display: flex; justify-content: center; align-items: flex-start; }
    .fg-arc { position: absolute; left: 22%; right: 22%; bottom: 2px; height: 30px; overflow: visible; }
    .fg-arc path { fill: none; stroke: #c2410c; stroke-width: 3.5; stroke-linecap: round; }
    .fg-arc.fg-vide path { stroke: #b08b62; stroke-dasharray: 6 6; }
    .fg-puce { position: relative; z-index: 1; min-width: 64px; min-height: 44px; padding: 0 10px;
      border-radius: 12px; border: 2px dashed #b08b62; background: rgba(253, 243, 215, .92);
      color: #9a3412; font-weight: 900; font-size: 19px; white-space: nowrap; }
    .fg-puce.fg-juste { border: 2px solid #15803d; background: #dcfce7; color: #14532d; }
    .fg-puce.fg-montree { border: 2px solid #c2410c; background: #fff7ed; color: #9a3412; }
    .fg-puce.fg-faux { border: 2px solid #b91c1c; background: #fee2e2; color: #7f1d1d; }
    .fg-puce.fg-active { border: 3px solid #f59e0b; background: #fef3c7; }
    .fg-titre-coef { grid-row: 1; align-self: end; text-align: center; font-size: 13px; font-weight: 800;
      color: #7c2d12; padding-bottom: 4px; }

    .fg-c { display: flex; align-items: center; justify-content: center; min-height: 50px; min-width: 0;
      border: 2px solid #7a5a3c; margin: 0 -1px -2px 0; background: #fffaf0;
      font-weight: 900; font-size: 24px; color: #2a1a0c; font-variant-numeric: tabular-nums; }
    .fg-c.fg-entete { background: #f4e3c4; font-size: 17px; color: #4a2c12; justify-content: flex-start; padding: 0 10px; }
    .fg-c.fg-haut { background: #fde68a; }
    .fg-c.fg-haut.fg-entete { background: #f2cf8a; }
    .fg-c.fg-coef-tete { background: #f4e3c4; font-size: 14px; color: #7c2d12; }
    button.fg-c { padding: 0; border-radius: 0; }
    .fg-c.fg-vide { color: #a8a29e; }
    .fg-c.fg-ferme { background: #efe6d6; color: #c4b8a6; cursor: not-allowed; }
    .fg-c.fg-active { position: relative; z-index: 1; outline: 4px solid #f59e0b; outline-offset: -5px; background: #fef3c7; color: #9a3412; }
    .fg-c.fg-juste { background: #bbf7d0; color: #14532d; }
    .fg-c.fg-faux { background: #fecaca; color: #7f1d1d; text-decoration: line-through; text-decoration-thickness: 2px; }
    .fg-c.fg-active.fg-faux { text-decoration: none; }
    .fg-c.fg-vient { animation: fg-vient .45s ease-out; }
    @keyframes fg-vient { 0% { transform: scale(1.18); } 100% { transform: scale(1); } }
    .fg-curseur { display: inline-block; width: 2px; height: 1em; margin-left: 2px; background: currentColor;
      animation: fg-clignote 1s steps(1) infinite; }
    @keyframes fg-clignote { 50% { opacity: 0; } }

    .fg-message { grid-area: message; min-height: 48px; margin: 0; padding: 8px 12px; border-radius: 12px;
      background: rgba(255, 250, 240, .9); font-size: 17px; line-height: 1.35; color: #4a2c12; }
    .fg-message.fg-erreur { background: #fee2e2; color: #7f1d1d; border: 2px solid #fca5a5; }
    .fg-message.fg-bravo { background: #dcfce7; color: #14532d; border: 2px solid #86efac; }
    .fg-consigne { grid-area: consigne; min-height: 48px; width: 100%; border-radius: 14px; border: 3px solid #f59e0b;
      background: #fef3c7; color: #7c2d12; font-weight: 900; font-size: 17px; padding: 6px 12px; }

    .fg-pave { grid-area: pave; display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px;
      padding: 8px; border-radius: 16px; background: #5b4128; box-shadow: inset 0 2px 0 rgba(255, 255, 255, .12); }
    .fg-touche { min-height: 52px; border-radius: 10px; border: 0; background: #fdf3d7; color: #2a1a0c;
      font-weight: 900; font-size: 22px; box-shadow: 0 3px 0 #b08b62; }
    .fg-touche:active { transform: translateY(2px); box-shadow: 0 1px 0 #b08b62; }
    .fg-touche:disabled { opacity: .35; cursor: default; }
    .fg-touche.fg-op { background: #fed7aa; color: #9a3412; }
    .fg-touche.fg-efface { background: #e7d5bd; font-size: 20px; }
    .fg-touche.fg-ok { grid-column: span 2; background: #15803d; color: #fff; box-shadow: 0 3px 0 #14532d; }

    .fg-fini { grid-area: pave; padding: 14px; border-radius: 16px; background: #fff7ed;
      border: 3px solid #f59e0b; text-align: center; }
    .fg-fini-titre { font-size: 22px; font-weight: 900; color: #9a3412; }
    .fg-fini-texte { margin: 6px 0 12px; font-size: 16px; }
    .fg-suivante { min-height: 48px; width: 100%; border-radius: 12px; border: 0; background: #c2410c;
      color: #fff; font-weight: 900; font-size: 17px; box-shadow: 0 3px 0 #7c2d12; }

    @media (hover: hover) {
      .fg-touche:hover:not(:disabled) { filter: brightness(1.06); }
      .fg-puce:hover { border-color: #f59e0b; }
      button.fg-c:not(.fg-ferme):not(.fg-juste):hover { background: #fef9c3; }
      .fg-consigne:hover { background: #fde68a; }
      .fg-suivante:hover { background: #9a3412; }
    }

    @container (max-width: 760px) {
      .fg-jeu { padding: 8px; }
      .fg-cadre { grid-template-columns: 92px minmax(0, 1fr); gap: 8px;
        grid-template-areas: "forge parchemin" "tableau tableau" "message message" "consigne consigne" "pave pave"; }
      .fg-atelier { display: contents; }
      .fg-forge { min-height: 0; border-radius: 12px; }
      .fg-scene { height: 100%; }
      .fg-sol { display: none; }
      .fg-compteur { top: auto; bottom: 3px; left: 3px; padding: 2px 6px; font-size: 11px; white-space: nowrap; }
      .fg-cpt-long { display: none; }
      .fg-cpt-court { display: inline; }
      .fg-etincelles { left: 62%; top: 60%; }
      .fg-parchemin { padding: 6px 10px; }
      .fg-recette-titre { font-size: 17px; }
      .fg-recette { font-size: 16px; }
      .fg-commande { font-size: 15px; margin-top: 4px; }
      .fg-tableau { grid-template-rows: 56px repeat(3, minmax(46px, auto)); }
      .fg-c { min-height: 46px; font-size: 21px; }
      .fg-c.fg-entete { font-size: 15px; padding: 0 6px; }
      .fg-puce { min-width: 56px; font-size: 17px; padding: 0 6px; }
      .fg-message { font-size: 15px; min-height: 44px; }
      .fg-consigne { font-size: 15px; min-height: 44px; }
      .fg-touche { min-height: 46px; }
      .fg-pave { max-width: 420px; width: 100%; justify-self: center; }
      .fg-fini { max-width: 420px; width: 100%; justify-self: center; }
    }

    @media (prefers-reduced-motion: reduce) {
      .fg-flamme, .fg-frappe .fg-marteau, .fg-etincelle, .fg-c.fg-vient, .fg-curseur { animation: none; }
    }
`;

/** La forge, dessinée. Les nombres du sol suivent la recette. */
export const GABARIT_FORGE = `
<div class="fg-jeu">
  <svg class="fg-briques" aria-hidden="true">
    <defs>
      <pattern id="fg-motif" width="64" height="40" patternUnits="userSpaceOnUse">
        <rect width="64" height="40" fill="#ecd8ba"/>
        <path d="M0 0.5H64 M0 20.5H64 M0.5 0V20 M32.5 20V40" stroke="#dcc29e" stroke-width="2"/>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#fg-motif)"/>
  </svg>
  <div class="fg-cadre">
    <div class="fg-forge" id="fg-forge">
      <svg class="fg-scene" viewBox="0 0 320 300" preserveAspectRatio="xMidYMax meet" role="img" aria-label="La forge : le foyer et l'enclume">
        <defs>
          <linearGradient id="fg-braise" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#7c2d12"/><stop offset=".55" stop-color="#c2410c"/><stop offset="1" stop-color="#f59e0b"/>
          </linearGradient>
        </defs>
        <rect x="58" y="0" width="56" height="110" fill="#8b6f4e"/>
        <path d="M22 300V150a64 64 0 0 1 128 0V300Z" fill="#7a6248" stroke="#4a3622" stroke-width="4"/>
        <path d="M40 300V158a46 46 0 0 1 92 0V300Z" fill="url(#fg-braise)"/>
        <path class="fg-flamme" d="M52 300c-6-40 18-52 14-86 22 22 30 50 22 86Z" fill="#f59e0b"/>
        <path class="fg-flamme fg-f2" d="M74 300c-8-44 24-62 30-104 18 34 20 74 8 104Z" fill="#fbbf24"/>
        <path class="fg-flamme fg-f3" d="M84 300c-4-24 8-36 12-56 10 22 12 40 6 56Z" fill="#fef3c7"/>
        <path d="M150 196h120l-6 14c-12 2-22 8-26 18v28h16v18h-96v-18h16v-28c-4-10-14-16-26-18Z" fill="#334155" stroke="#1e293b" stroke-width="3"/>
        <path d="M150 196l-26 -4 26 10Z" fill="#1e293b"/>
        <g class="fg-bouclier">
          <path d="M160 150h44v20c0 16-10 24-22 30-12-6-22-14-22-30Z" fill="#b45309" stroke="#5b2a0a" stroke-width="3"/>
          <path d="M182 152v46 M162 172h40" stroke="#fbbf24" stroke-width="4"/>
        </g>
        <g class="fg-marteau">
          <rect x="226" y="150" width="7" height="68" rx="3" fill="#8b5a2b" transform="rotate(-38 230 184)"/>
          <rect x="230" y="134" width="34" height="18" rx="3" fill="#64748b" stroke="#334155" stroke-width="3" transform="rotate(-38 247 143)"/>
        </g>
      </svg>
      <div class="fg-sol">
        <span><svg viewBox="0 0 64 30" aria-hidden="true"><path d="M2 28l6-10h18l6 10Z M32 28l6-10h18l6 10Z M17 17l6-10h18l6 10Z" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/></svg><b id="fg-sol-lingots"></b></span>
        <span><svg viewBox="0 0 64 30" aria-hidden="true"><path d="M12 16v-14 M24 16v-14 M36 16v-14 M48 16v-14" stroke="#cbd5e1" stroke-width="4"/><rect x="4" y="14" width="56" height="14" rx="3" fill="#8b5a2b" stroke="#5b3a1a" stroke-width="2"/></svg><b id="fg-sol-clous"></b></span>
      </div>
      <div class="fg-compteur" id="fg-compteur" hidden></div>
      <div class="fg-etincelles" id="fg-etincelles"></div>
    </div>
    <div class="fg-atelier">
      <div class="fg-parchemin">
        <div class="fg-recette-titre" id="fg-recette-titre"></div>
        <div class="fg-recette" id="fg-recette"></div>
        <div class="fg-commande" id="fg-commande"></div>
      </div>
      <div class="fg-tableau" id="fg-tableau" role="grid" aria-label="Tableau de proportionnalité"></div>
      <p class="fg-message" id="fg-message" aria-live="polite"></p>
      <button type="button" class="fg-consigne" id="fg-consigne">Même opération sur toute la colonne</button>
      <div class="fg-pave" id="fg-pave" aria-label="Pavé numérique">
        <button type="button" class="fg-touche" data-touche="7">7</button>
        <button type="button" class="fg-touche" data-touche="8">8</button>
        <button type="button" class="fg-touche" data-touche="9">9</button>
        <button type="button" class="fg-touche fg-efface" data-touche="efface" aria-label="Effacer">⌫</button>
        <button type="button" class="fg-touche" data-touche="4">4</button>
        <button type="button" class="fg-touche" data-touche="5">5</button>
        <button type="button" class="fg-touche" data-touche="6">6</button>
        <button type="button" class="fg-touche fg-op" data-touche="×" aria-label="multiplier">×</button>
        <button type="button" class="fg-touche" data-touche="1">1</button>
        <button type="button" class="fg-touche" data-touche="2">2</button>
        <button type="button" class="fg-touche" data-touche="3">3</button>
        <button type="button" class="fg-touche fg-op" data-touche="÷" aria-label="diviser">÷</button>
        <button type="button" class="fg-touche" data-touche="0">0</button>
        <button type="button" class="fg-touche" data-touche="," aria-label="virgule">,</button>
        <button type="button" class="fg-touche fg-ok" data-touche="ok">✓ Valider</button>
      </div>
      <div class="fg-fini" id="fg-fini" hidden>
        <div class="fg-fini-titre">Bouclier forgé !</div>
        <p class="fg-fini-texte" id="fg-fini-texte"></p>
        <button type="button" class="fg-suivante" id="fg-suivante" data-neuf>Commande suivante</button>
      </div>
    </div>
  </div>
</div>
`;

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const echapper = (s) => String(s).replace(/[&<>"]/g, (ch) => ESC[ch]);
const NOMS = { boucliers: 'Boucliers', lingots: 'Lingots', clous: 'Clous' };

/**
 * Monte le jeu dans `racine` (une racine d'ombre qui porte déjà STYLE et
 * GABARIT). Options : `niveau`, `surForge(details)` à chaque commande
 * réussie, `surErreur(details)` à chaque case ou flèche fausse, `alea`.
 */
export function monterForge(racine, options = {}) {
    const alea = options.alea || Math.random;
    const niveau = options.niveau || 'intermediaire';
    const $ = (id) => racine.getElementById(id);
    const ecouteurs = [];
    const minuteurs = [];
    const ecouter = (cible, type, f, o) => { cible.addEventListener(type, f, o); ecouteurs.push([cible, type, f, o]); };
    const plusTard = (f, ms) => { const t = setTimeout(f, ms); minuteurs.push(t); return t; };
    let arrete = false;

    const etat = {
        commande: null,
        cases: new Map(),     // clé → { cas, etat, texte }
        fleches: [],          // { etat, texte }
        active: null,         // clé de la case ou de la flèche choisie
        saisie: '',
        efface: false,        // la prochaine touche remplace la saisie (après une erreur)
        vient: null,          // la case qui vient d'être juste : elle « tombe » une fois
        fini: false,
        forgees: 0,
        erreurs: 0
    };

    const cleCase = (cas) => (cas.coef ? `k:${cas.ligne}` : `c:${cas.col}:${cas.ligne}`);
    const estFleche = (cle) => cle && cle.startsWith('f:');

    /** La colonne d'une case est-elle ouverte ? Toutes celles d'avant doivent être justes. */
    function ouverte(cas) {
        for (const [, e] of etat.cases) {
            if (e.etat === 'juste') continue;
            if (cas.coef) return true;
            if (e.cas.coef) return false;
            if (e.cas.col < cas.col) return false;
        }
        return true;
    }

    /** La première case à remplir qui ne l'est pas encore, ou null. */
    function prochaine() {
        for (const [cle, e] of etat.cases) if (e.etat !== 'juste') return cle;
        return null;
    }

    function nouvelle() {
        const c = tirerCommande(alea, niveau);
        etat.commande = c;
        etat.cases = new Map(casesARemplir(c).map((cas) => [cleCase(cas), { cas, etat: 'vide', texte: '' }]));
        etat.fleches = c.pas.map(() => ({ etat: 'vide', texte: '' }));
        etat.active = prochaine();
        etat.saisie = '';
        etat.efface = false;
        etat.fini = false;
        etat.vient = null;
        const t = textes(c);
        $('fg-recette-titre').textContent = t.recetteTitre;
        $('fg-recette').textContent = t.recette;
        $('fg-commande').textContent = t.commande;
        $('fg-sol-lingots').textContent = quantite(c.recette.lingots * 10, 'lingots');
        $('fg-sol-clous').textContent = quantite(c.recette.clous * 10, 'clous');
        $('fg-forge').classList.remove('fg-forge-ok', 'fg-frappe');
        $('fg-pave').hidden = false;
        $('fg-fini').hidden = true;
        $('fg-consigne').disabled = false;
        // AU NIVEAU COEFFICIENT, ce qui ne change pas, c'est le multiplicateur
        // d'une LIGNE : la phrase de la maquette y dirait le contraire.
        $('fg-consigne').textContent = c.coefficients
            ? 'Même coefficient sur toute la ligne'
            : 'Même opération sur toute la colonne';
        dire(c.coefficients
            ? 'Trouve d\'abord le coefficient : ce que demande UN bouclier en lingots, puis en clous.'
            : 'Complète le tableau colonne par colonne. Touche une flèche pour dire ce que tu fais.');
        dessiner();
    }

    function dire(texte, ton = '') {
        const m = $('fg-message');
        m.textContent = texte;
        m.className = 'fg-message' + (ton ? ` fg-${ton}` : '');
    }

    // ── LE TABLEAU ──────────────────────────────────────────────────────────
    function dessiner() {
        const c = etat.commande;
        const n = c.colonnes.length;
        const coef = !!c.coefficients;
        const t = $('fg-tableau');
        t.style.gridTemplateColumns = `minmax(78px, 1.15fr) repeat(${n}, minmax(0, 1fr))${coef ? ' minmax(0, 1fr)' : ''}`;
        let h = '';
        // LA RANGÉE DES FLÈCHES : chacune enjambe deux colonnes, centrée sur
        // leur frontière, et son arc va du milieu de l'une au milieu de l'autre.
        c.pas.forEach((p, j) => {
            const f = etat.fleches[j];
            const cle = `f:${j}`;
            const active = etat.active === cle && !etat.fini;
            let texte = '?';
            if (active) texte = etat.saisie || '?';
            else if (f.etat === 'juste' || f.etat === 'montree' || f.etat === 'faux') texte = f.texte;
            const classe = ['fg-puce', f.etat !== 'vide' ? `fg-${f.etat}` : '', active ? 'fg-active' : ''].join(' ');
            h += `<div class="fg-fleche" style="grid-column:${2 + j} / span 2">`
                + `<svg class="fg-arc${f.etat === 'juste' || f.etat === 'montree' ? '' : ' fg-vide'}" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">`
                + '<path d="M2 28 C 25 0, 75 0, 96 26"/><path d="M88 22 L97 28 L95 17"/></svg>'
                + `<button type="button" class="${classe}" data-case="${cle}" aria-label="Flèche de la colonne ${j + 1} à la colonne ${j + 2}">`
                + `${echapper(texte)}${active ? '<span class="fg-curseur"></span>' : ''}</button></div>`;
        });
        if (coef) h += `<div class="fg-titre-coef" style="grid-column:${n + 2}">coefficient</div>`;
        ['boucliers', 'lingots', 'clous'].forEach((ligne, r) => {
            const rang = r + 2;
            const haut = ligne === 'boucliers' ? ' fg-haut' : '';
            h += `<div class="fg-c fg-entete${haut}" style="grid-row:${rang};grid-column:1">${NOMS[ligne]}</div>`;
            for (let j = 0; j < n; j++) {
                const pos = `grid-row:${rang};grid-column:${j + 2}`;
                if (ligne === 'boucliers' || j === 0) {
                    h += `<div class="fg-c${haut}" style="${pos}">${ecrireDecimal(c.colonnes[j][ligne])}</div>`;
                } else {
                    h += caseHtml({ col: j, ligne }, pos);
                }
            }
            if (coef) {
                const pos = `grid-row:${rang};grid-column:${n + 2}`;
                h += ligne === 'boucliers'
                    ? `<div class="fg-c fg-coef-tete" style="${pos}">pour 1</div>`
                    : caseHtml({ coef: true, ligne }, pos, `${FOIS} `);
            }
        });
        t.innerHTML = h;
        etat.vient = null;
        // Les touches d'opération ne servent qu'aux flèches.
        const surFleche = estFleche(etat.active);
        racine.querySelectorAll('.fg-op').forEach((b) => { b.disabled = !surFleche || etat.fini; });
        racine.querySelectorAll('.fg-touche:not(.fg-op)').forEach((b) => { b.disabled = etat.fini || !etat.active; });
        const cpt = $('fg-compteur');
        cpt.hidden = etat.forgees === 0;
        // AU TÉLÉPHONE, LA FORGE N'A QUE 92 PIXELS : la phrase longue y passait
        // sur deux lignes et cachait le foyer. Le mot court la remplace.
        cpt.innerHTML = `<span class="fg-cpt-long">Boucliers forgés</span><span class="fg-cpt-court">Forgés</span> : ${etat.forgees}`;
    }

    function caseHtml(cas, pos, prefixe = '') {
        const cle = cleCase(cas);
        const e = etat.cases.get(cle);
        const active = etat.active === cle && !etat.fini;
        const ferme = e.etat !== 'juste' && !ouverte(cas);
        let texte = '?';
        if (e.etat === 'juste') texte = ecrireDecimal(attendu(etat.commande, cas));
        else if (active && !etat.efface) texte = etat.saisie || '?';
        else if (e.etat === 'faux') texte = e.texte;
        const classes = ['fg-c',
            e.etat === 'juste' ? 'fg-juste' : '',
            e.etat === 'faux' ? 'fg-faux' : '',
            texte === '?' && !active ? 'fg-vide' : '',
            ferme ? 'fg-ferme' : '',
            active ? 'fg-active' : '',
            etat.vient === cle ? 'fg-vient' : ''].filter(Boolean).join(' ');
        const nom = cas.coef ? `coefficient des ${cas.ligne}` : `${cas.ligne} pour ${ecrireDecimal(etat.commande.colonnes[cas.col].boucliers)} boucliers`;
        return `<button type="button" class="${classes}" style="${pos}" data-case="${cle}" aria-label="${echapper(nom)}"`
            + `${e.etat === 'juste' ? ' aria-disabled="true"' : ''}>${echapper(prefixe + texte)}`
            + `${active && e.etat !== 'juste' ? '<span class="fg-curseur"></span>' : ''}</button>`;
    }

    // ── CHOISIR UNE CASE ────────────────────────────────────────────────────
    function choisir(cle) {
        if (etat.fini) return;
        if (estFleche(cle)) {
            const f = etat.fleches[Number(cle.slice(2))];
            if (f.etat === 'juste') return;
        } else {
            const e = etat.cases.get(cle);
            if (!e || e.etat === 'juste') return;
            if (!ouverte(e.cas)) {
                const c = etat.commande;
                const avant = etat.commande.coefficients
                    ? 'Trouve d\'abord les deux coefficients.'
                    : `Complète d'abord la colonne de ${ecrireDecimal(c.colonnes[e.cas.col - 1].boucliers)} boucliers.`;
                dire(avant);
                return;
            }
        }
        etat.active = cle;
        etat.saisie = '';
        etat.efface = false;
        dessiner();
    }

    // ── LE PAVÉ ─────────────────────────────────────────────────────────────
    function toucher(t) {
        if (etat.fini || !etat.active) return;
        if (t === 'ok') { valider(); return; }
        if (etat.efface) { etat.saisie = ''; etat.efface = false; }
        const fleche = estFleche(etat.active);
        if (t === 'efface') {
            etat.saisie = etat.saisie.slice(0, -1);
        } else if (t === FOIS || t === DIVISE) {
            if (!fleche) return;
            // Le signe d'abord : en retoucher un remplace le premier.
            etat.saisie = t + ' ' + etat.saisie.replace(/^[×÷]\s?/, '');
        } else if (t === ',') {
            if (/,/.test(etat.saisie)) return;
            const corps = etat.saisie.replace(/^[×÷]\s?/, '');
            etat.saisie += corps === '' ? '0,' : ',';
        } else if (/^\d$/.test(t)) {
            if (fleche && !/^[×÷]/.test(etat.saisie)) {
                dire(`Une flèche commence par ${FOIS} ou ${DIVISE} : touche le signe, puis le nombre.`);
                return;
            }
            if (etat.saisie.replace(/[^\d]/g, '').length >= 6) return;
            etat.saisie += t;
        }
        dessiner();
    }

    function valider() {
        const c = etat.commande;
        const cle = etat.active;
        const saisie = etat.saisie.trim();
        if (!saisie || /,$/.test(saisie) || /^[×÷]\s?$/.test(saisie)) {
            dire(estFleche(cle) ? `Écris la flèche : ${FOIS} ou ${DIVISE}, puis un nombre.` : 'Tape un nombre, puis ✓.');
            return;
        }
        if (estFleche(cle)) {
            const j = Number(cle.slice(2));
            const r = verifierFleche(c, j, saisie);
            const f = etat.fleches[j];
            if (r.juste) {
                f.etat = 'juste';
                f.texte = ecrireOperation(r.op, r.facteur);
                const a = c.colonnes[j].boucliers;
                const b = c.colonnes[j + 1].boucliers;
                dire(`Oui : ${ecrireDecimal(a)} ${f.texte} = ${ecrireDecimal(b)}. Même opération sur toute la colonne.`, 'bravo');
                etat.active = prochaine();
            } else {
                f.etat = 'faux';
                f.texte = saisie;
                etat.efface = true;
                etat.erreurs++;
                dire(r.explication, 'erreur');
                signalerErreur(`Flèche de ${ecrireDecimal(c.colonnes[j].boucliers)} à ${ecrireDecimal(c.colonnes[j + 1].boucliers)} boucliers`,
                    saisie, ecrireOperation(c.pas[j].op, c.pas[j].facteur));
            }
            etat.saisie = '';
            dessiner();
            return;
        }
        const e = etat.cases.get(cle);
        const r = verifierCase(c, e.cas, saisie);
        if (r.juste) {
            e.etat = 'juste';
            etat.vient = cle;
            etat.saisie = '';
            etat.efface = false;
            // UNE COLONNE JUSTE ÉCRIT SA FLÈCHE si l'élève ne l'a pas posée :
            // la leçon reste sous ses yeux.
            if (!e.cas.coef) {
                const j = e.cas.col;
                const complete = [...etat.cases.values()].every((x) => x.cas.coef || x.cas.col !== j || x.etat === 'juste');
                const f = etat.fleches[j - 1];
                if (complete && f && f.etat !== 'juste') {
                    f.etat = 'montree';
                    f.texte = ecrireOperation(c.pas[j - 1].op, c.pas[j - 1].facteur);
                }
            }
            etat.active = prochaine();
            if (!etat.active) { forger(); return; }
            dire(phraseJuste(e.cas), 'bravo');
            dessiner();
            return;
        }
        e.etat = 'faux';
        e.texte = saisie;
        etat.efface = true;
        etat.erreurs++;
        dire(r.explication, 'erreur');
        signalerErreur(intitule(e.cas), saisie, ecrireDecimal(attendu(c, e.cas)));
        dessiner();
    }

    function intitule(cas) {
        const c = etat.commande;
        const r = c.recette;
        const base = `Recette : ${r.boucliers} boucliers pour ${r.lingots} lingots et ${r.clous} clous. `;
        return base + (cas.coef
            ? `Coefficient des ${cas.ligne} (pour 1 bouclier)`
            : `Nombre de ${cas.ligne} pour ${ecrireDecimal(c.colonnes[cas.col].boucliers)} boucliers`);
    }

    function phraseJuste(cas) {
        const c = etat.commande;
        if (cas.coef) return `Oui : un bouclier demande ${quantite(attendu(c, cas), cas.ligne)}.`;
        return `Oui : ${quantite(attendu(c, cas), cas.ligne)} pour ${quantite(c.colonnes[cas.col].boucliers, 'boucliers')}.`;
    }

    function signalerErreur(questionText, input, expected) {
        if (options.surErreur) {
            try {
                options.surErreur({ questionText, input, expected, concept: etat.commande.competence });
            } catch (err) { console.error('[forge] surErreur', err); }
        }
    }

    // ── L'INDICE : « MÊME OPÉRATION SUR TOUTE LA COLONNE » ──────────────────
    function indice() {
        if (etat.fini) return;
        const c = etat.commande;
        const cle = (etat.active && !estFleche(etat.active)) ? etat.active : prochaine();
        if (!cle) return;
        const cas = etat.cases.get(cle).cas;
        if (cas.coef) {
            dire(`Pour UN bouclier, on divise par ${r10(c.recette.boucliers)} : `
                + `${r10(c.recette[cas.ligne])} ${DIVISE} ${r10(c.recette.boucliers)}.`);
            return;
        }
        if (c.coefficients) {
            dire(`Chaque bouclier demande ${quantite(c.coefficients[cas.ligne], cas.ligne)} : `
                + `${ecrireDecimal(c.colonnes[cas.col].boucliers)} ${FOIS} ${ecrireDecimal(c.coefficients[cas.ligne])}.`);
            return;
        }
        const j = cas.col;
        const p = c.pas[j - 1];
        const f = etat.fleches[j - 1];
        const op = ecrireOperation(p.op, p.facteur);
        if (f.etat !== 'juste') { f.etat = 'montree'; f.texte = op; }
        const a = c.colonnes[j - 1];
        dire(`De ${ecrireDecimal(a.boucliers)} à ${ecrireDecimal(c.colonnes[j].boucliers)} boucliers : ${op}. `
            + `Fais pareil pour les ${cas.ligne} : ${ecrireDecimal(a[cas.ligne])} ${op} = ?`);
        dessiner();
    }
    const r10 = (n) => ecrireDecimal(n * 10);

    // ── LE BOUCLIER EST FORGÉ ───────────────────────────────────────────────
    function forger() {
        const c = etat.commande;
        etat.fini = true;
        etat.forgees++;
        const fin = c.colonnes[c.colonnes.length - 1];
        const phrase = `${quantite(fin.boucliers, 'boucliers')} : ${quantite(fin.lingots, 'lingots')} et ${quantite(fin.clous, 'clous')}.`;
        dire(`La commande est juste — ${phrase}`, 'bravo');
        $('fg-fini-texte').textContent = phrase;
        $('fg-pave').hidden = true;
        $('fg-fini').hidden = false;
        $('fg-consigne').disabled = true;
        const forge = $('fg-forge');
        forge.classList.remove('fg-frappe');
        void forge.getBoundingClientRect();
        forge.classList.add('fg-frappe', 'fg-forge-ok');
        etincelles();
        plusTard(() => forge.classList.remove('fg-frappe'), 1400);
        dessiner();
        if (options.surForge) {
            try {
                options.surForge({
                    commande: c,
                    erreurs: etat.erreurs,
                    texte: `${textes(c).recetteTitre} ${textes(c).recette}. ${textes(c).commande}.`,
                    attendu: `${ecrireDecimal(fin.lingots)} lingots, ${ecrireDecimal(fin.clous)} clous`
                });
            } catch (err) { console.error('[forge] surForge', err); }
        }
        etat.erreurs = 0;
    }

    function etincelles() {
        const zone = $('fg-etincelles');
        zone.innerHTML = '';
        for (let k = 0; k < 3; k++) {
            plusTard(() => {
                for (let i = 0; i < 9; i++) {
                    const s = racine.ownerDocument.createElement('span');
                    s.className = 'fg-etincelle';
                    const ang = -Math.PI * (0.1 + 0.8 * alea());
                    const d = 30 + 50 * alea();
                    s.style.setProperty('--dx', `${Math.round(Math.cos(ang) * d)}px`);
                    s.style.setProperty('--dy', `${Math.round(Math.sin(ang) * d)}px`);
                    zone.appendChild(s);
                    plusTard(() => s.remove(), 800);
                }
            }, k * 420 + 180);
        }
    }

    // ── LES ÉCOUTEURS ───────────────────────────────────────────────────────
    ecouter(racine, 'click', (ev) => {
        const t = ev.target.closest ? ev.target.closest('button') : null;
        if (!t || t.disabled) return;
        if (t.dataset.touche) toucher(t.dataset.touche);
        else if (t.dataset.case) choisir(t.dataset.case);
        else if (t.id === 'fg-consigne') indice();
        else if (t.id === 'fg-suivante') nouvelle();
    });

    const clavierPourNous = (e) => {
        const hote = racine.host;
        if (!hote || !hote.isConnected || !hote.getClientRects().length) return false;
        const t = e.target;
        return !(t && t !== hote && t.closest && t.closest('input, textarea, select, [contenteditable="true"]'));
    };
    const vue = racine.host && racine.host.ownerDocument && racine.host.ownerDocument.defaultView;
    if (vue) {
        ecouter(vue, 'keydown', (e) => {
            if (!clavierPourNous(e) || e.ctrlKey || e.metaKey || e.altKey) return;
            const k = e.key;
            let t = null;
            if (/^\d$/.test(k)) t = k;
            else if (k === ',' || k === '.') t = ',';
            else if (k === 'Backspace') t = 'efface';
            else if (k === 'Enter') t = etat.fini ? null : 'ok';
            else if (k === '*' || k === 'x' || k === 'X') t = FOIS;
            else if (k === '/' || k === ':') t = DIVISE;
            if (!t) return;
            e.preventDefault();
            toucher(t);
        });
    }

    nouvelle();

    function arreter() {
        if (arrete) return;
        arrete = true;
        ecouteurs.forEach(([c, t, f, o]) => c.removeEventListener(t, f, o));
        ecouteurs.length = 0;
        minuteurs.forEach(clearTimeout);
        minuteurs.length = 0;
    }

    return { arreter, etat: () => etat, suivante: nouvelle };
}

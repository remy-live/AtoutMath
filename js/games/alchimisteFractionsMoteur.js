// L'ALCHIMISTE DES FRACTIONS — L'ÉCRAN.
//
// ───────────────────────────────────────────────────────────────────────────
//
// La maquette validée par Rémy (tools/tmp/maquette-2-alchimiste.png) : au
// centre une grande fiole graduée et son trait doré, à gauche le panneau
// « Ton mélange », à droite l'étagère des fioles, et la table en bois qui
// rappelle l'objectif. Les règles (quelle potion, quelle somme, quel verdict)
// sont dans js/core/alchimisteFractions.js ; le pont vers la séance dans
// alchimisteFractions.js.
//
// CE QUE CET ÉCRAN DÉCIDE, ET POURQUOI :
//
//   · IL VIT DANS UNE RACINE D'OMBRE, comme les autres jeux portés : son
//     style (préfixe « alc- », vérifié libre par tools/prefixeLibre.mjs) ne
//     peut ni gagner ni perdre contre une feuille du site.
//   · LES FRACTIONS SONT EN COLONNES PARTOUT. Dans le HTML, par
//     `afficherEnColonnes`, qui échappe le reste — sa feuille de style n'entre
//     pas dans l'ombre, d'où les trois petites règles .fraction du STYLE. Dans
//     le dessin SVG de la grande fiole, par `fractionSvg` : un numérateur, une
//     barre, un dénominateur — un <text> ne sait pas ce qu'est un <span>.
//   · CHAQUE VERSEMENT GARDE SA COULEUR dans la grande fiole : on voit la
//     moitié violette occuper quatre huitièmes, puis le quart orange en
//     occuper deux. C'est l'équivalence 1/2 = 4/8, montrée au lieu d'être dite.
//   · LA GRADUATION EST AU DÉNOMINATEUR COMMUN (des huitièmes, des douzièmes),
//     un trait par part. Au-delà de six parts, une étiquette sur deux : à douze,
//     toutes les étiquettes se chevauchaient. L'étiquette dorée dit le trait
//     IRRÉDUCTIBLE, et sa valeur sur la graduation quand elle diffère
//     (« 3/4 = 9/12 ») : la graduation impaire n'a pas d'étiquette à gauche.
//   · AUCUNE MINUTERIE NE PRESSE L'ÉLÈVE : un versement s'anime une demi-
//     seconde, puis le jeu attend. Le jeu n'est pas « temps réel ».

import {
    tirerPotion, sommeDe, verdict, etapesDuMelange, ecrireEtape, ecrireMelange,
    expliquerDebordement, ecrire, surDen, simplifier, comparer
} from '../core/alchimisteFractions.js';
import { afficherEnColonnes } from '../core/maths/fractionColonne.js';

/** Le style de la racine d'ombre. (Aucun accent grave ici : il fermerait la chaîne.) */
export const STYLE_ALCHIMISTE = `
  :host { display: block; position: relative; width: 100%; height: 100%; overflow: auto;
    color: #2e1065; background: #efe9fa; -webkit-font-smoothing: antialiased; }
  * { box-sizing: border-box; }
  [hidden] { display: none !important; }
  button { font: inherit; color: inherit; cursor: pointer; }
  button:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }

  .fraction { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle;
    line-height: 1.05; margin: 0 .08em; }
  .fraction-num { padding: 0 .18em .04em; }
  .fraction-den { padding: .04em .18em 0; border-top: .1em solid currentColor; }

  .alc-cadre { container-type: inline-size; min-height: 100%; display: flex; flex-direction: column;
    background: linear-gradient(180deg, #f3eefc 0%, #e9e1f7 100%); }
  .alc-scene { flex: 1; display: grid; gap: 14px 18px; padding: 16px 18px 12px;
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: "tete" "fiole" "etagere" "melange" "actions"; }
  @container (min-width: 760px) {
    .alc-scene { grid-template-columns: minmax(230px, 1fr) minmax(300px, 1.15fr) minmax(230px, 1fr);
      grid-template-rows: auto 1fr auto;
      grid-template-areas: "tete tete tete" "melange fiole etagere" "actions fiole etagere";
      padding: 20px 26px 14px; }
  }

  .alc-tete { grid-area: tete; }
  .alc-titre { margin: 0; font-size: 26px; font-weight: 900; color: #6d28d9; letter-spacing: -.01em; }
  .alc-consigne { margin: 4px 0 0; font-size: 16px; color: #5b4b7a; display: flex; flex-wrap: wrap;
    align-items: center; gap: 6px; }
  .alc-consigne .fraction { font-weight: 800; color: #a16207; }

  .alc-melange { grid-area: melange; align-self: start; background: #fff; border: 2px solid #ddd6fe;
    border-radius: 18px; padding: 14px 16px; box-shadow: 0 6px 18px rgba(76, 29, 149, .08); min-width: 0; }
  .alc-etiq { margin: 0 0 8px; font-size: 16px; font-weight: 800; color: #6b5b8a; }
  .alc-calcul { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; min-height: 64px;
    font-size: 26px; font-weight: 800; color: #1e1b2e; }
  .alc-etape { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; }
  .alc-egal { color: #6b5b8a; font-weight: 800; }
  .alc-resultat { color: #b45309; }
  .alc-vide-texte { font-size: 16px; font-weight: 600; color: #7c6f99; }
  .alc-niveau { margin: 8px 0 0; font-size: 15px; color: #6b5b8a; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  .alc-message { margin: 10px 0 0; font-size: 16px; line-height: 1.5; padding: 10px 12px; border-radius: 12px;
    background: #f5f3ff; color: #3b2a63; }
  .alc-message .fraction { font-weight: 700; }
  .alc-message--ok { background: #dcfce7; color: #14532d; }
  .alc-message--deborde { background: #fee2e2; color: #7f1d1d; }

  .alc-fiole-zone { grid-area: fiole; display: flex; align-items: flex-end; justify-content: center; min-width: 0; }
  .alc-fiole { width: 100%; height: auto; max-height: 300px; display: block; overflow: visible; }
  @container (min-width: 760px) { .alc-fiole { max-height: 440px; } }

  .alc-etagere-zone { grid-area: etagere; display: flex; flex-direction: column; justify-content: center; min-width: 0; }
  .alc-etagere-zone .alc-etiq { text-align: center; }
  .alc-etagere { display: flex; flex-direction: row; justify-content: center; align-items: flex-end; gap: 4px; }
  @container (min-width: 760px) {
    .alc-etagere-zone .alc-etiq { text-align: left; }
    .alc-etagere { flex-direction: row; flex-wrap: wrap; justify-content: center; align-items: flex-end;
      gap: 6px 10px; padding: 0 6px; }
    .alc-planche { display: block; height: 14px; margin-top: -4px; border-radius: 4px; background: #8b5a2b;
      box-shadow: 0 4px 0 #6b4220; }
  }
  .alc-planche { display: none; }

  .alc-petite { position: relative; width: 60px; height: 70px; padding: 0; border: none; background: none;
    border-radius: 16px; transition: transform .15s; flex: none; }
  @container (min-width: 760px) { .alc-petite { width: 92px; height: 104px; } }
  .alc-petite svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .alc-petite .alc-etiquette { position: absolute; left: 50%; top: 63%; transform: translate(-50%, -50%);
    min-width: 34px; min-height: 34px; border-radius: 50%; background: #fff; display: flex;
    align-items: center; justify-content: center; font-size: 15px; font-weight: 900; color: #1e1b2e;
    box-shadow: 0 1px 3px rgba(0, 0, 0, .2); }
  @container (min-width: 760px) { .alc-petite .alc-etiquette { min-width: 44px; min-height: 44px; font-size: 19px; } }
  .alc-petite:disabled { cursor: default; }
  .alc-petite.alc-videe svg { opacity: .28; }
  .alc-petite.alc-videe .alc-etiquette { background: transparent; color: #b8aed0; box-shadow: none;
    border: 2px dashed #c4b8de; }
  .alc-petite.alc-verse { animation: alc-verser .65s ease-in-out; z-index: 2; }
  @keyframes alc-verser { 0% { transform: none; } 45% { transform: translate(-10px, -18px) rotate(-55deg); }
    70% { transform: translate(-10px, -18px) rotate(-55deg); } 100% { transform: none; } }
  .alc-touche { display: none; position: absolute; top: 2px; right: 4px; font-size: 12px; font-weight: 800; color: #8b7fb0; }
  @container (min-width: 760px) { .alc-touche { display: block; } }
  @media (hover: hover) {
    .alc-petite:not(:disabled):hover { transform: translateY(-4px); }
    .alc-bouton:not(:disabled):hover { background: #ede9fe; }
    .alc-bouton--pri:not(:disabled):hover { background: #5b21b6; }
  }

  .alc-actions { grid-area: actions; display: flex; flex-wrap: wrap; gap: 10px; align-self: start; }
  .alc-bouton { min-height: 46px; padding: 10px 16px; border-radius: 14px; border: 2px solid #c4b5fd;
    background: #fff; font-size: 16px; font-weight: 800; color: #4c1d95; }
  .alc-bouton:disabled { opacity: .45; cursor: default; }
  .alc-bouton--pri { background: #6d28d9; border-color: #6d28d9; color: #fff; }

  .alc-table { padding: 12px 16px; text-align: center; font-size: 17px; font-weight: 800; color: #fff7ed;
    background: #a9764b; border-top: 8px solid #c08a5a; }

  .alc-couche { transform-box: fill-box; transform-origin: 50% 100%; }
  .alc-couche--neuve { animation: alc-monte .6s ease-out; }
  @keyframes alc-monte { from { transform: scaleY(0); } }
  .alc-flot { opacity: 0; }
  .alc-flot--on { animation: alc-flot .65s ease-in-out; }
  @keyframes alc-flot { 0% { opacity: 0; } 15% { opacity: 1; } 80% { opacity: 1; } 100% { opacity: 0; } }
  .alc-goutte { animation: alc-goutte 1.4s ease-in infinite; }
  @keyframes alc-goutte { 0% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(60px); opacity: 0; } }
  .alc-reussi .alc-trait { stroke: #16a34a; }
  @media (prefers-reduced-motion: reduce) {
    .alc-couche--neuve, .alc-flot--on, .alc-goutte, .alc-petite.alc-verse { animation: none; }
  }
`;

/** Le gabarit : la scène, puis la table. */
export const GABARIT_ALCHIMISTE = `
  <div class="alc-cadre">
    <div class="alc-scene">
      <header class="alc-tete">
        <h2 class="alc-titre">Potion n° <span id="alcNumero">1</span></h2>
        <p class="alc-consigne" id="alcConsigne"></p>
      </header>
      <section class="alc-melange" aria-live="polite">
        <h3 class="alc-etiq">Ton mélange</h3>
        <div id="alcCalcul" class="alc-calcul"></div>
        <p id="alcNiveau" class="alc-niveau" hidden></p>
        <p id="alcMessage" class="alc-message"></p>
      </section>
      <div class="alc-fiole-zone"><svg id="alcFiole" class="alc-fiole" viewBox="0 0 372 466" role="img" aria-label="La grande fiole graduée"></svg></div>
      <section class="alc-etagere-zone">
        <h3 class="alc-etiq">Tes fioles</h3>
        <div id="alcEtagere" class="alc-etagere"></div>
        <div class="alc-planche"></div>
      </section>
      <div class="alc-actions">
        <button id="alcAnnuler" type="button" class="alc-bouton">↶ Annuler le dernier versement</button>
        <button id="alcVider" type="button" class="alc-bouton">Vider et recommencer</button>
        <button id="alcSuivante" type="button" class="alc-bouton alc-bouton--pri" data-neuf hidden>Potion suivante →</button>
      </div>
    </div>
    <footer class="alc-table">Objectif : atteindre le trait doré, sans déborder</footer>
  </div>
`;

// LA GÉOMÉTRIE DE LA GRANDE FIOLE, en unités du viewBox. Le zéro est au fond,
// l'unité (la fiole pleine) au bas des épaules : au-dessus, c'est déjà trop.
const Y0 = 438, Y1 = 162, H = Y0 - Y1;
const X_G = 84, X_D = 254;
const CORPS = 'M139,30 L139,96 Q139,112 122,118 L104,125 Q84,133 84,154 L84,424 Q84,446 106,446 '
    + 'L232,446 Q254,446 254,424 L254,154 Q254,133 234,125 L216,118 Q199,112 199,96 L199,30 Z';
const yDe = (niveau) => Y0 - niveau * H;

/** Les couleurs des fioles : une par place sur l'étagère, la même dans la grande fiole. */
const TEINTES = ['#a855f7', '#fb923c', '#38bdf8', '#f472b6', '#34d399', '#facc15'];

/**
 * UNE FRACTION EN COLONNE, DESSINÉE : numérateur, barre, dénominateur, centrés
 * sur (x, y) — y est la hauteur de la barre.
 */
function fractionSvg(x, y, { n, d }, taille = 17, couleur = '#3b3355') {
    const larg = Math.max(String(n).length, String(d).length) * taille * 0.62 + 6;
    return `<g class="alc-frac" font-size="${taille}" font-weight="800" fill="${couleur}" text-anchor="middle">`
        + `<text x="${x}" y="${y - taille * 0.28}">${n}</text>`
        + `<line x1="${x - larg / 2}" x2="${x + larg / 2}" y1="${y}" y2="${y}" stroke="${couleur}" stroke-width="2.2"/>`
        + `<text x="${x}" y="${y + taille * 0.98}">${d}</text></g>`;
}
const largeurFraction = ({ n, d }, taille) => Math.max(String(n).length, String(d).length) * taille * 0.62 + 6;

/** Une petite fiole de l'étagère : un ballon, un bouchon, un fond coloré. */
function petiteFioleSvg(teinte, idClip) {
    return `<svg viewBox="0 0 80 92" aria-hidden="true">
      <defs><clipPath id="${idClip}"><circle cx="40" cy="58" r="27"/></clipPath></defs>
      <rect x="30" y="3" width="20" height="10" rx="3" fill="#92400e"/>
      <path d="M33,13 L33,33 A28,28 0 1,0 47,33 L47,13 Z" fill="#f8fafc" stroke="#475569" stroke-width="3.5" stroke-linejoin="round"/>
      <rect x="0" y="54" width="80" height="40" fill="${teinte}" clip-path="url(#${idClip})"/>
      <circle cx="40" cy="58" r="27" fill="none" stroke="#475569" stroke-width="3.5"/>
    </svg>`;
}

/**
 * MONTE LE JEU dans la racine d'ombre.
 *
 * @param {ShadowRoot} racine
 * @param {{niveau?: string, reutiliser?: boolean, hasard?: () => number,
 *          surPotion?: (r: object) => void}} [options]
 */
export function monterAlchimiste(racine, options = {}) {
    let arrete = false;
    const minuteries = new Set();
    const plus_tard = (f, ms) => { const id = setTimeout(() => { minuteries.delete(id); if (!arrete) f(); }, ms); minuteries.add(id); };
    const ecouteurs = [];
    const ecouter = (cible, type, f) => { cible.addEventListener(type, f); ecouteurs.push([cible, type, f]); };
    const hasard = typeof options.hasard === 'function' ? options.hasard : Math.random;
    const $ = (id) => racine.getElementById(id);
    const el = {
        numero: $('alcNumero'), consigne: $('alcConsigne'), calcul: $('alcCalcul'), niveau: $('alcNiveau'),
        message: $('alcMessage'), fiole: $('alcFiole'), etagere: $('alcEtagere'),
        annuler: $('alcAnnuler'), vider: $('alcVider'), suivante: $('alcSuivante')
    };

    const etat = {
        numero: 0, potion: null, verses: [], phase: 'jeu', debordements: 0, occupe: false,
        get total() { return sommeDe(this.verses.map(i => this.potion.etagere[i])); },
        get verdict() { return this.potion ? verdict(this.total, this.potion.cible) : 'vide'; }
    };

    // ── LA GRANDE FIOLE : ce qui ne change pas pendant une potion ──────────
    function dessinerFiole() {
        const { graduation: D, cible } = etat.potion;
        const pas = D > 6 ? 2 : 1;
        let traits = '', etiquettes = '';
        for (let k = 0; k <= D; k++) {
            const y = yDe(k / D);
            const marque = k % pas === 0;
            if (k > 0 && k < D) {
                traits += `<line x1="${X_D - (marque ? 30 : 18)}" x2="${X_D - 3}" y1="${y}" y2="${y}" stroke="#475569" stroke-width="${marque ? 3 : 2}" stroke-linecap="round"/>`;
            }
            if (k === 0) etiquettes += `<text x="44" y="${y + 6}" font-size="18" font-weight="800" fill="#3b3355" text-anchor="middle">0</text>`;
            else if (k === D) etiquettes += `<text x="44" y="${y + 6}" font-size="18" font-weight="800" fill="#3b3355" text-anchor="middle">1</text>`;
            else if (marque) etiquettes += fractionSvg(44, y, { n: k, d: D });
        }
        // LE TRAIT DORÉ, et son étiquette : irréductible, puis sur la graduation.
        const yT = yDe(cible.n / cible.d);
        const surGrad = surDen(cible, D);
        const TAILLE = 22;
        const l1 = largeurFraction(cible, TAILLE);
        const memeEcriture = surGrad.d === cible.d;
        const l2 = memeEcriture ? 0 : largeurFraction(surGrad, 18);
        const largeur = l1 + (memeEcriture ? 0 : 22 + l2) + 18;
        const xTag = 270;
        let tag = `<rect x="${xTag}" y="${yT - 34}" width="${largeur}" height="68" rx="12" fill="#fef9c3" stroke="#ca8a04" stroke-width="3.5"/>`
            + fractionSvg(xTag + 9 + l1 / 2, yT - 2, cible, TAILLE, '#92400e');
        if (!memeEcriture) {
            tag += `<text x="${xTag + 9 + l1 + 11}" y="${yT + 6}" font-size="18" font-weight="800" fill="#92400e" text-anchor="middle">=</text>`
                + fractionSvg(xTag + 9 + l1 + 22 + l2 / 2, yT - 2, surGrad, 18, '#a16207');
        }
        el.fiole.setAttribute('viewBox', `0 0 ${Math.max(372, xTag + largeur + 4)} 466`);
        el.fiole.setAttribute('aria-label', `La grande fiole graduée en ${D} parts ; le trait doré est à ${cible.n} sur ${cible.d}.`);
        el.fiole.innerHTML = `
          <defs>
            <clipPath id="alcClip"><path d="${CORPS}"/></clipPath>
            <pattern id="alcHachures" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="10" height="10" fill="rgba(220, 38, 38, .25)"/><line x1="0" y1="0" x2="0" y2="10" stroke="#dc2626" stroke-width="4"/>
            </pattern>
          </defs>
          <ellipse cx="169" cy="452" rx="104" ry="9" fill="rgba(76, 29, 149, .14)"/>
          <path d="${CORPS}" fill="#f8fafc"/>
          <g clip-path="url(#alcClip)" id="alcLiquide"></g>
          <rect id="alcFlot" class="alc-flot" x="163" y="0" width="12" height="10" rx="6"/>
          <g id="alcGouttes"></g>
          <rect x="${X_G + 12}" y="${Y1 + 20}" width="12" height="${Y0 - Y1 - 40}" rx="6" fill="rgba(255, 255, 255, .55)"/>
          <path d="${CORPS}" fill="none" stroke="#475569" stroke-width="6" stroke-linejoin="round"/>
          <rect x="130" y="16" width="78" height="16" rx="5" fill="#e2e8f0" stroke="#475569" stroke-width="4"/>
          ${traits}
          ${etiquettes}
          <line class="alc-trait" x1="${X_G - 14}" x2="${xTag}" y1="${yT}" y2="${yT}" stroke="#ca8a04" stroke-width="5" stroke-linecap="round"/>
          ${tag}`;
    }

    // ── LE LIQUIDE : une couche par versement, de la couleur de sa fiole ───
    function dessinerLiquide(anime) {
        const g = $('alcLiquide');
        if (!g) return;
        const { etagere, cible } = etat.potion;
        let bas = 0, html = '';
        etat.verses.forEach((i, rang) => {
            const f = etagere[i];
            const haut = bas + f.n / f.d;
            const yHaut = yDe(haut), yBas = rang === 0 ? 450 : yDe(bas);
            const neuve = anime && rang === etat.verses.length - 1;
            html += `<rect class="alc-couche${neuve ? ' alc-couche--neuve' : ''}" x="${X_G - 4}" y="${yHaut}" width="${X_D - X_G + 8}" height="${yBas - yHaut}" fill="${TEINTES[i % TEINTES.length]}"/>`
                + `<line x1="${X_G}" x2="${X_D}" y1="${yHaut}" y2="${yHaut}" stroke="rgba(255, 255, 255, .7)" stroke-width="2"/>`;
            bas = haut;
        });
        // CE QUI DÉPASSE LE TRAIT SE HACHURE EN ROUGE : c'est l'excès, montré.
        const v = etat.verdict;
        if (v === 'deborde') {
            const yT = yDe(cible.n / cible.d), yHaut = yDe(bas);
            html += `<rect x="${X_G - 4}" y="${yHaut}" width="${X_D - X_G + 8}" height="${yT - yHaut}" fill="url(#alcHachures)"/>`;
        }
        g.innerHTML = html;
        // AU-DELÀ D'UNE FIOLE PLEINE, ÇA COULE PAR LE GOULOT.
        const gouttes = $('alcGouttes');
        const teinte = etat.verses.length ? TEINTES[etat.verses[etat.verses.length - 1] % TEINTES.length] : '#a855f7';
        gouttes.innerHTML = v === 'deborde' && comparer(etat.total, { n: 1, d: 1 }) > 0
            ? [[128, 40, 0], [212, 40, .5], [96, 140, .25], [242, 140, .8]].map(([x, y, retard]) =>
                `<path class="alc-goutte" style="animation-delay:${retard}s" d="M${x},${y} q-6,10 0,16 q6,-6 0,-16 Z" fill="${teinte}" stroke="#475569" stroke-width="1"/>`).join('')
            : '';
        el.fiole.classList.toggle('alc-reussi', v === 'exact');
    }

    function couler(teinte) {
        const flot = $('alcFlot');
        if (!flot) return;
        flot.setAttribute('fill', teinte);
        flot.setAttribute('height', String(Math.max(10, yDe(Math.min(1.2, etat.total.n / etat.total.d)) - 6)));
        flot.classList.remove('alc-flot--on');
        // Relancer l'animation : retirer, laisser le navigateur le voir, remettre.
        requestAnimationFrame(() => { if (!arrete) flot.classList.add('alc-flot--on'); });
    }

    // ── L'ÉTAGÈRE ───────────────────────────────────────────────────────────
    function dessinerEtagere() {
        const { etagere } = etat.potion;
        el.etagere.innerHTML = etagere.map((f, i) => `
          <button type="button" class="alc-petite" data-fiole="${i}" aria-label="Verser la fiole de ${f.n} sur ${f.d}">
            ${petiteFioleSvg(TEINTES[i % TEINTES.length], `alcPetite${i}`)}
            <span class="alc-etiquette">${afficherEnColonnes(ecrire(f))}</span>
            <span class="alc-touche" aria-hidden="true">${i + 1}</span>
          </button>`).join('');
        majEtagere();
    }
    function majEtagere() {
        const jouable = etat.phase === 'jeu' && !etat.occupe;
        el.etagere.querySelectorAll('[data-fiole]').forEach(b => {
            const i = Number(b.dataset.fiole);
            const videe = !etat.potion.reutiliser && etat.verses.includes(i);
            b.classList.toggle('alc-videe', videe);
            b.disabled = !jouable || videe;
        });
    }

    // ── LE PANNEAU « TON MÉLANGE » ─────────────────────────────────────────
    function ecrireMelangeAffiche() {
        const fioles = etat.verses.map(i => etat.potion.etagere[i]);
        const etapes = etapesDuMelange(fioles);
        if (!etapes.length) {
            el.calcul.innerHTML = '<span class="alc-vide-texte">Rien encore : touche une fiole pour la verser.</span>';
            el.niveau.hidden = true;
            return;
        }
        // LE SIGNE « = » VOYAGE AVEC L'ÉTAPE QU'IL ANNONCE : posé seul entre deux
        // étapes, il restait en bout de ligne quand la suivante passait dessous
        // (vu à la sonde, 1366 × 768, trois fioles en douzièmes).
        el.calcul.innerHTML = etapes.map((termes, k) => {
            const dernier = k === etapes.length - 1 && etapes.length > 1;
            return `<span class="alc-etape${dernier ? ' alc-resultat' : ''}">`
                + (k ? '<span class="alc-egal">=</span>' : '')
                + `${afficherEnColonnes(ecrireEtape(termes))}</span>`;
        }).join('');
        // SUR LA GRADUATION : la même quantité, comptée en parts de la grande fiole.
        const D = etat.potion.graduation;
        const total = simplifier(etat.total);
        const surGrad = surDen(total, D);
        el.niveau.hidden = false;
        el.niveau.innerHTML = `Dans la grande fiole : ${afficherEnColonnes(ecrire(surGrad))} (graduée en ${D} parts)`;
    }

    function ecrireMessage(texte, genre) {
        el.message.className = 'alc-message' + (genre ? ` alc-message--${genre}` : '');
        el.message.innerHTML = afficherEnColonnes(texte);
        // AU TÉLÉPHONE, LE PANNEAU EST SOUS LA FIOLE ET L'ÉTAGÈRE : l'explication
        // d'un débordement tombait hors de l'écran (mesuré à 390 × 844). On la
        // fait venir AVEC LES BOUTONS QUI LA SUIVENT (Annuler, Vider, Potion
        // suivante) : on amène le bas des actions, du plus petit défilement
        // possible, et rien ne bouge si tout se voit déjà.
        const actions = el.annuler.parentElement;
        if (genre && actions && typeof actions.scrollIntoView === 'function') {
            actions.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
    }

    function majBoutons() {
        const fini = etat.phase === 'reussie';
        el.annuler.hidden = fini;
        el.vider.hidden = fini;
        el.suivante.hidden = !fini;
        el.annuler.disabled = etat.occupe || !etat.verses.length;
        el.vider.disabled = etat.occupe || !etat.verses.length;
    }

    function toutRedessiner(anime = false) {
        dessinerLiquide(anime);
        majEtagere();
        ecrireMelangeAffiche();
        majBoutons();
    }

    // ── UNE POTION NEUVE ────────────────────────────────────────────────────
    function potionSuivante() {
        etat.numero++;
        etat.potion = tirerPotion(hasard, { niveau: options.niveau, reutiliser: options.reutiliser });
        etat.verses = [];
        etat.phase = 'jeu';
        etat.debordements = 0;
        etat.occupe = false;
        el.numero.textContent = String(etat.numero);
        const { cible } = etat.potion;
        el.consigne.innerHTML = `Verse les fioles jusqu'au trait doré : ${afficherEnColonnes(ecrire(cible))}`
            + (etat.potion.reutiliser ? ' — une fiole peut servir plusieurs fois.' : '');
        dessinerFiole();
        dessinerEtagere();
        ecrireMessage('Touche une fiole pour la verser dans la grande fiole.');
        toutRedessiner(false);
    }

    // ── VERSER ──────────────────────────────────────────────────────────────
    function verser(i) {
        if (arrete || etat.phase !== 'jeu' || etat.occupe) return;
        const f = etat.potion.etagere[i];
        if (!f || (!etat.potion.reutiliser && etat.verses.includes(i))) return;
        const avant = simplifier(etat.total);
        etat.verses.push(i);
        etat.occupe = true;
        const bouton = el.etagere.querySelector(`[data-fiole="${i}"]`);
        if (bouton) { bouton.classList.remove('alc-verse'); void bouton.offsetWidth; bouton.classList.add('alc-verse'); }
        toutRedessiner(true);
        couler(TEINTES[i % TEINTES.length]);
        // LE VERDICT ARRIVE QUAND LE LIQUIDE EST MONTÉ : dire « réussie » avant
        // que le niveau ait atteint le trait, c'est annoncer ce qu'on ne voit pas.
        plus_tard(() => {
            if (bouton) bouton.classList.remove('alc-verse');
            etat.occupe = false;
            juger(avant, f);
        }, 650);
    }

    function juger(avant, versee) {
        const v = etat.verdict;
        const { cible } = etat.potion;
        const fioles = etat.verses.map(i => etat.potion.etagere[i]);
        if (v === 'exact') {
            etat.phase = 'reussie';
            ecrireMessage(`Potion réussie ! ${ecrireMelange(fioles)} : exactement le trait doré.`, 'ok');
            toutRedessiner(false);
            if (typeof options.surPotion === 'function') {
                options.surPotion({
                    numero: etat.numero, cible: ecrire(cible), melange: ecrireMelange(fioles),
                    fioles: fioles.map(ecrire), debordements: etat.debordements, graduation: etat.potion.graduation
                });
            }
            plus_tard(() => { if (!el.suivante.hidden) el.suivante.focus({ preventScroll: true }); }, 0);
        } else if (v === 'deborde') {
            etat.phase = 'deborde';
            etat.debordements++;
            ecrireMessage(`${expliquerDebordement(avant, versee, cible)} Annule le dernier versement, ou vide la fiole.`, 'deborde');
            toutRedessiner(false);
        } else {
            ecrireMessage('Pas encore au trait doré : verse une autre fiole.');
            toutRedessiner(false);
        }
    }

    function annuler() {
        if (arrete || etat.occupe || !etat.verses.length || etat.phase === 'reussie') return;
        etat.verses.pop();
        etat.phase = 'jeu';
        ecrireMessage(etat.verses.length
            ? 'Dernier versement annulé. Choisis une autre fiole.'
            : 'La fiole est vide. Touche une fiole pour la verser.');
        toutRedessiner(false);
    }

    function vider() {
        if (arrete || etat.occupe || !etat.verses.length || etat.phase === 'reussie') return;
        etat.verses = [];
        etat.phase = 'jeu';
        ecrireMessage('La fiole est vide. Touche une fiole pour la verser.');
        toutRedessiner(false);
    }

    // ── LES GESTES ──────────────────────────────────────────────────────────
    ecouter(el.etagere, 'click', (e) => {
        const b = e.target.closest && e.target.closest('[data-fiole]');
        if (b && !b.disabled) verser(Number(b.dataset.fiole));
    });
    ecouter(el.annuler, 'click', annuler);
    ecouter(el.vider, 'click', vider);
    ecouter(el.suivante, 'click', () => { if (etat.phase === 'reussie') potionSuivante(); });

    /** Le clavier est à nous quand le jeu est à l'écran, et pas pendant qu'on tape ailleurs. */
    const clavierPourNous = (e) => {
        const hote = racine.host;
        if (!hote || !hote.isConnected || !hote.getClientRects().length) return false;
        const t = e.target;
        return !(t && t !== hote && t.closest && t.closest('input, textarea, select, [contenteditable="true"]'));
    };
    if (typeof window !== 'undefined') {
        ecouter(window, 'keydown', (e) => {
            if (!clavierPourNous(e) || e.ctrlKey || e.metaKey || e.altKey) return;
            if (/^[1-6]$/.test(e.key)) { verser(Number(e.key) - 1); e.preventDefault(); }
            else if (e.key === 'Backspace') { annuler(); e.preventDefault(); }
            else if (e.key === 'Enter' && etat.phase === 'reussie' && racine.activeElement !== el.suivante) {
                potionSuivante(); e.preventDefault();
            }
        });
    }

    potionSuivante();

    // ── TOUT S'ARRÊTE EN QUITTANT ───────────────────────────────────────────
    function arreter() {
        if (arrete) return;
        arrete = true;
        minuteries.forEach(id => clearTimeout(id));
        minuteries.clear();
        ecouteurs.forEach(([c, t, f]) => c.removeEventListener(t, f));
        ecouteurs.length = 0;
    }

    return {
        arreter,
        potionSuivante: () => { if (!arrete) potionSuivante(); },
        /** POUR LES SONDES : une copie, jamais l'objet vivant. */
        etat: () => ({
            numero: etat.numero, phase: etat.phase, occupe: etat.occupe, debordements: etat.debordements,
            verses: etat.verses.slice(), total: ecrire(simplifier(etat.total)), verdict: etat.verdict,
            potion: etat.potion && JSON.parse(JSON.stringify(etat.potion))
        })
    };
}

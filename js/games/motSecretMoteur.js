// LE MOT SECRET — l'écran du jeu : une page, un carnet, trois cadenas.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY avait fait, sur papier, un escape game d'une page : des labyrinthes qui
// cachent des chiffres, une table de Pythagore qui les attend, une étagère de
// livres qui change des nombres en lettres. « Tu m'en fais 50 différentes »,
// puis « pour l'instant, ne le fais que sous la forme d'un jeu ».
//
// CE QUI VIENT DU PAPIER ET QU'ON GARDE :
//   · ON ÉCRIT SUR LA PAGE. Un nombre trouvé se pose dans le trou de sa carte ;
//     une grille se colorie, un labyrinthe se suit, des points se relient.
//     Et au crayon, partout, ou sur un brouillon : voir motSecretEncre.js.
//
// UNE HISTOIRE, TROIS PANNEAUX NUMÉROTÉS, UNE CONSIGNE SUR CHACUN. La première
// version n'expliquait rien et mélangeait les panneaux ; Rémy, devant la page 1 :
// « Je ne comprends pas », puis « revois les énigmes pour être sûr qu'elles
// aient un sens et un bon déroulement ». Le réglage « Consignes sur la page »
// éteint tout cela pour qui veut l'énigme nue.
//
// CE QUE L'ÉCRAN AJOUTE : LE CARNET, toujours visible, parce qu'on ne peut pas
// voir les trois panneaux à la fois ; et TROIS CADENAS. Chacun se contrôle TOUT
// SEUL dès que sa ligne est pleine : les valeurs des dessins, les calculs, le
// mot. Il dit qu'il résiste, jamais où est l'erreur — sur le papier, c'est un
// mot qui ne veut rien dire qui prévient ; ici on le sait une étape plus tôt,
// et le professeur voit dans le direct où chacun en est.
//
// CE FICHIER NE CONNAÎT NI LE PARCOURS NI LE RÉSEAU : il rend compte par
// `surCadenas`, `surResiste` et `surProgres`. L'exercice (motSecret.js), la
// zone d'essai (ui/motSecretEssais.js) et le jeu de classe
// (ui/motSecretDeClasseUI.js) montent le même écran.

import {
    fabriquer, disposer, image, vignette, gommette, avecGommettes, calculResolu, consigneDe, consignes, pageNumero, TEINTES
} from '../core/motSecret/pages.js';
import { ligne, larg, nb } from '../core/motSecret/base.js';
import { FINS } from '../core/motSecret/fins.js';
import { MILIEUX } from '../core/motSecret/milieux.js';
import { creerLEncre, STYLE_ENCRE } from './motSecretEncre.js';

const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const NOMS_CADENAS = ['des dessins', 'des calculs', 'du mot'];

export const STYLE_MOT = `
:host { display: block; }
[hidden] { display: none !important; }
* { box-sizing: border-box; }
.ms { --fond: #e9ecf1; --fort: #3d4759; position: relative; display: flex; flex-direction: column; width: 100%; height: 100%;
    background: var(--fond); color: #1d2430; font: 500 16px/1.35 Outfit, system-ui, sans-serif; overflow: hidden;
    -webkit-user-select: none; user-select: none; }
.ms-tete { display: flex; align-items: center; gap: 10px; padding: 7px 12px; background: var(--fort); color: #fff; flex: none; }
.ms-num { flex: none; min-width: 34px; height: 34px; padding: 0 6px; border-radius: 17px; background: #fff; color: var(--fort);
    font-weight: 800; font-size: 18px; display: grid; place-items: center; }
.ms-titres { flex: 1; min-width: 0; }
.ms-titres b { display: block; font-size: 20px; font-weight: 800; line-height: 1.1; }
.ms-titres small { display: block; font-size: 14px; opacity: .95; }
.ms-decor { display: flex; gap: 4px; flex: none; }
.ms-verrous { display: flex; gap: 2px; flex: none; }
.ms-verrou { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 10px; background: rgba(255,255,255,.16); }
.ms-verrou--ouvert { background: #fff; }
.ms-verrou--ouvert svg { animation: ms-ouvre .5s ease-out; }
@keyframes ms-ouvre { 0% { transform: scale(.4) rotate(-20deg); } 60% { transform: scale(1.25) rotate(8deg); } }
.ms-milieu { flex: 1; min-height: 0; display: flex; }
.ms--bas .ms-milieu { flex-direction: column; }
.ms-page { flex: 1; min-width: 0; min-height: 0; overflow: auto; padding: 14px; overscroll-behavior: contain; }
.ms-ligne { display: flex; gap: 14px; margin-bottom: 14px; align-items: stretch; }
.ms-panneau { position: relative; flex: none; background: #fff; border: 3px solid var(--fort); border-radius: 16px; padding: 11px;
    display: flex; flex-direction: column; }
.ms-panneau > div:last-of-type { margin-block: 0 auto; }
.ms-quoi { display: flex; align-items: center; gap: 9px; margin: 0 0 10px; font-size: 16.5px; line-height: 1.28; font-weight: 600; }
.ms-quoi i { flex: none; width: 30px; height: 30px; border-radius: 50%; background: var(--fort); color: #fff; font: 800 18px/30px Outfit, sans-serif; text-align: center; }
.ms-panneau--dit .ms-quoi { margin: 2px 0; }
.ms-defile { overflow-x: auto; }
.ms-panneau svg { display: block; margin: 0 auto; }
.ms-panneau text { pointer-events: none; }
.ms-gomme { position: absolute; top: -11px; right: 12px; border: 2px solid var(--fort); border-radius: 13px; background: #fff; color: var(--fort);
    font: 700 13px Outfit, sans-serif; padding: 2px 10px; min-height: 26px; cursor: pointer; }

/* CE QUI SE TOUCHE SUR LA PAGE */
.cel, .pt, .tg, .td, .trou, .cache { cursor: pointer; }
.cel.on { fill: #ffd873; }
[data-m="laby"] .cel.on { fill: #ffb27a; }
[data-m="pixels"] .cel.on, [data-m="mur"] .cel.on { fill: #0f8f7a; }
[data-m="pixels"] .cel.on + text, [data-m="mur"] .cel.on + text { fill: #fff; }
[data-m="laby"] svg { touch-action: none; }
@media (hover: hover) { .pt:hover, .tg:hover, .td:hover { fill: rgba(47, 111, 208, .14); } }
.tg.choisi { fill: rgba(47, 111, 208, .22); }
.trace { fill: none; stroke: #d8432f; stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; pointer-events: none; }
.trait { stroke: #2f6fd0; stroke-width: 3; stroke-linecap: round; pointer-events: none; opacity: .75; }
.trou.actif, .cache.actif { stroke: #e08a00; stroke-width: 4; stroke-dasharray: none; fill: #fff8e4; }
.ecrit { font-weight: 800; fill: #1d2430; text-anchor: middle; }

/* LE CARNET */
.ms-carnet { flex: none; width: 262px; background: #fff; border-left: 3px solid var(--fort); padding: 10px 12px; overflow-y: auto;
    display: flex; flex-direction: column; gap: 9px; }
.ms--bas .ms-carnet { width: auto; border-left: 0; border-top: 3px solid var(--fort); padding: 8px 10px; gap: 6px; max-height: 62%; }
.ms-rang { display: flex; flex-wrap: wrap; gap: 6px; }
.ms-rang--mot { flex-wrap: nowrap; gap: 5px; }
.ms-eti { font-size: 13px; font-weight: 700; color: #55607a; }
.ms-un { display: flex; align-items: center; gap: 3px; }
.ms-col { display: flex; align-items: center; gap: 5px; }
.ms-cols { display: grid; gap: 5px; }
.ms--bas .ms-cols { display: flex; gap: 5px; }
.ms--bas .ms-col { flex-direction: column; flex: 1 1 0; min-width: 0; gap: 3px; }
.ms-case { min-width: 40px; height: 38px; padding: 0 5px; border: 2px solid #b9c2d3; border-radius: 9px; background: #fff; color: #1d2430;
    font: 800 20px Outfit, sans-serif; cursor: pointer; flex: none; }
.ms-case--n { min-width: 62px; }
.ms-case--l { min-width: 42px; background: #f4f6fb; border-color: #8a94a8; }
.ms--bas .ms-col .ms-case { min-width: 0; width: 100%; padding: 0; font-size: 18px; }
.ms-rang--mot .ms-case { flex: 1 1 0; min-width: 0; padding: 0; }
.ms-case.actif { border-color: #e08a00; background: #fff8e4; box-shadow: 0 0 0 3px rgba(224, 138, 0, .25); }
.ms-case.sur { border-color: #1f8a5a; background: #e6f5ec; }
.ms-case.donne { font-style: italic; }
.ms-case:focus-visible, .ms-btn:focus-visible, .ms-gomme:focus-visible, .ms-touche:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
.ms-dit { min-height: 2.7em; font-size: 15px; line-height: 1.35; }
.ms-dit--bien { color: #14633f; font-weight: 700; }
.ms-dit--non { color: #a3341f; font-weight: 700; }
.ms-dit svg { display: block; max-width: 100%; height: auto; }
.ms-btn { min-height: 44px; border: 2px solid var(--fort); border-radius: 11px; background: #fff; color: var(--fort);
    font: 700 16px Outfit, sans-serif; padding: 6px 14px; cursor: pointer; }
.ms-btn--plein { background: var(--fort); color: #fff; }
.ms-gestes { display: flex; gap: 8px; flex-wrap: wrap; }
.ms-gestes .ms-btn { flex: 1; }
.ms--bas .ms-dit { min-height: 0; font-size: 14.5px; }
.ms--bas .ms-haut { display: flex; gap: 10px; align-items: flex-end; justify-content: space-between; }
.ms--bas:not(.ms--etroit) .ms-haut { flex-wrap: wrap; }
.ms--bas .ms-haut .ms-gestes { flex: none; }

/* LE CLAVIER AU DOIGT */
.ms-pave { display: grid; gap: 6px; }
.ms:not(.ms--bas) .ms-pave { position: absolute; right: 278px; bottom: 14px; width: 262px; background: #fff; border: 3px solid var(--fort);
    border-radius: 16px; padding: 10px; box-shadow: 0 10px 30px rgba(20, 30, 50, .3); z-index: 5; }
.ms:not(.ms--bas) .ms-pave--lettres { width: 430px; }
.ms-pave--chiffres { grid-template-columns: repeat(3, 1fr); }
.ms--bas .ms-pave--chiffres { grid-template-columns: repeat(6, 1fr); }
.ms-pave--lettres { grid-template-columns: repeat(9, 1fr); }
.ms-touche { height: 44px; border: 0; border-radius: 9px; background: #e6eaf2; color: #1d2430; font: 700 20px Outfit, sans-serif; padding: 0;
    cursor: pointer; touch-action: manipulation; }
.ms-touche:active { background: #cbd3e2; }

.ms-bravo { position: absolute; inset: 0; background: rgba(20, 28, 45, .72); display: grid; place-items: center; z-index: 8; padding: 16px; }
.ms-bravo > div { background: #fff; border-radius: 22px; padding: 22px 26px; text-align: center; max-width: 560px; display: grid; gap: 12px; justify-items: center; }
.ms-bravo h2 { margin: 0; font-size: 28px; font-weight: 800; }
.ms-lettres { display: flex; gap: 6px; flex-wrap: wrap; justify-content: center; }
.ms-lettres span { width: 50px; height: 56px; border-radius: 10px; background: var(--fort); color: #fff; font-weight: 800; font-size: 32px;
    display: grid; place-items: center; animation: ms-tombe .45s ease-out backwards; }
@keyframes ms-tombe { from { transform: translateY(-40px) rotate(-12deg); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .ms * { animation: none !important; } }
/* AU TÉLÉPHONE, C'EST LA LARGEUR DU JEU QUI COMPTE, pas celle de l'écran : le
   logiciel garde vingt points de marge de chaque côté. Mesuré à 390 : le coup de
   pouce sortait à droite, et le clavier recouvrait « Le cadenas s'ouvre ! ». */
.ms-carnet > * { flex: none; }
.ms--etroit .ms-decor, .ms--etroit .ms-court { display: none; }
.ms--etroit .ms-tete { flex-wrap: wrap; gap: 3px 9px; padding: 6px 10px; }
.ms--etroit .ms-titres { display: contents; }
.ms--etroit .ms-titres b { flex: 1 1 0; min-width: 0; font-size: 17px; }
.ms--etroit .ms-titres small { order: 3; flex: 0 0 100%; font-size: 13px; line-height: 1.25; }
.ms--etroit.ms--clavier .ms-titres small { display: none; }
.ms--etroit .ms-num { width: 28px; height: 28px; font-size: 15px; }
.ms--etroit .ms-verrou { width: 32px; height: 32px; }
.ms--etroit .ms-haut { gap: 6px; }
.ms--etroit .ms-haut .ms-rang { gap: 3px; flex-wrap: nowrap; }
.ms--etroit .ms-haut .ms-un { gap: 1px; }
.ms--etroit .ms-haut .ms-un svg { width: 24px; height: 24px; }
.ms--etroit .ms-haut .ms-case { min-width: 30px; padding: 0; }
.ms--etroit .ms-haut .ms-btn { padding: 4px 7px; }
.ms--etroit .ms-page { padding: 10px; }
.ms--etroit.ms--clavier .ms-carnet { max-height: 74%; }
.ms--etroit .ms-touche { height: 40px; }
.ms--etroit .ms-lettres span { width: 38px; height: 44px; font-size: 25px; }
.ms-barre { display: flex; flex-wrap: wrap; gap: 8px; }
.ms--bas:not(.ms--etroit) .ms-barre .ms-btn { white-space: nowrap; }
.ms--bas:not(.ms--etroit) .ms-encrier { justify-content: flex-start; gap: 7px; }
.ms-barre .ms-gestes { flex: 1 1 auto; }
.ms-barre .ms-encrier { flex: 1 1 auto; }
.ms:not(.ms--bas) .ms-gestes .ms-btn { padding: 6px 8px; }
.ms:not(.ms--bas) .ms-gestes [data-aide], .ms-gestes [data-fini] { flex: 1 0 100%; }
.ms--etroit .ms-barre { flex-wrap: nowrap; gap: 6px; }
.ms--etroit .ms-gestes { flex-wrap: nowrap; gap: 5px; }
.ms--etroit .ms-gestes .ms-btn { padding: 4px 6px; min-height: 40px; font-size: 17px; }
.ms--etroit .ms-barre--encre .ms-gestes { flex: 0 0 auto; }
.ms--etroit .ms-encrier { flex: 1 1 0; }
.ms:not(.ms--bas) .ms-encrier { flex: 1 0 100%; }
.ms--etroit .ms-encrier, .ms:not(.ms--bas) .ms-encrier { gap: 3px; }
.ms--etroit .ms-outil, .ms:not(.ms--bas) .ms-outil { width: auto; flex: 1 1 0; min-width: 0; font-size: 15px; }
.ms:not(.ms--bas) .ms-gestes .ms-btn { min-height: 40px; }
.ms--etroit .ms-barre--encre [data-aide] { display: none; }
${STYLE_ENCRE}
`;

export const GABARIT_MOT = '<div class="ms" data-ms></div>';

/** Une ligne de calcul (des jetons) en image, pour le coup de pouce. */
const calculEnImage = (l) => {
    const z = 22, w = Math.max(80, l.reduce((a, k) => a + larg(k, z), 0) + (l.length - 1) * z * .24 + 8);
    return image(Math.round(w), 46, ligne(4, 23, l, z, 1e9, '#1d2430', 700, 'start'));
};

/**
 * MONTER LE JEU.
 *
 * @param {ShadowRoot|HTMLElement} racine contient déjà STYLE_MOT et GABARIT_MOT
 * @param {object} o
 * @param {number} o.page       le numéro de la page, 1 à 50
 * @param {string} o.graine     ses nombres
 * @param {string} [o.mot]      le mot du professeur ; sinon celui de la page
 * @param {boolean} [o.evaluation] pas de cadenas qui répond, un bouton « J'ai fini »
 * @param {boolean} [o.sansAide]   pas de coup de pouce
 * @param {boolean} [o.sansConsignes] l'énigme nue : ni numéro ni consigne, panneaux mélangés
 * @param {object} [o.reprise]  ce que `surEtat` avait rendu : on reprend là
 * @param {(e: object) => void} [o.surEtat]    à chaque geste, de quoi reprendre
 * @param {(e: object) => void} [o.surCadenas] { rang, donne, essais, coups }
 * @param {(e: object) => void} [o.surResiste] { rang, donne, attendu }
 * @param {(e: object) => void} [o.surProgres] { ouverts, part, fini, ms }
 * @param {(e: object) => void} [o.surFin]     évaluation : { justes: [bool, bool, bool], mot }
 * @param {{mot: string, geste: () => void}} [o.suite] le bouton de l'écran de fin
 */
export function monterMotSecret(racine, o = {}) {
    const ms = racine.querySelector('[data-ms]');
    const el = (q) => ms.querySelector(q);
    let P = null, S = null, actif = null, doigt = false, arrete = false, enSide = true, larPose = 0, mode = null, gauche = -1;
    let suite = o.suite || null;

    const neuf = () => ({ c: P.cl.map(() => ''), n: P.vm ? Array(P.n).fill('') : [], l: [...P.mot].map(() => ''),
        cadenas: [false, false, false], cel: { D: [], M: [], F: [] }, pts: {}, traits: {}, donnes: [], pousses: {}, coups: 0, essais: [0, 0, 0],
        vus: ['', '', ''], ms: 0, fini: false, encre: [] });

    function ouvrir(page, graine, mot, reprise) {
        clearTimeout(attente);
        P = fabriquer(page, graine, mot) || fabriquer(page, graine);
        S = neuf();
        if (reprise && reprise.S && reprise.page === P.c.n && reprise.graine === graine && reprise.mot === P.mot) S = { ...S, ...reprise.S };
        S.graine = graine;
        debut = Date.now() - (S.ms || 0);
        actif = null; gauche = -1; encre.neuve();
        const [f, b] = TEINTES[P.c.teinte];
        ms.style.setProperty('--fond', f); ms.style.setProperty('--fort', b);
        peindre();
        const d = premierVide();
        if (d) choisir(d, false);
    }
    let debut = Date.now();
    const duree = () => Date.now() - debut;

    // ── LES CHAMPS : « c0 » un dessin, « n2 » une carte, « l4 » une lettre ────
    const T = () => P.ordre.map(i => P.T[i]);                    // le nombre attendu, carte par carte
    const attendu = (k) => { const i = +k.slice(1); return k[0] === 'c' ? String(P.cl[i]) : k[0] === 'n' ? nb(T()[i]) : P.mot[i]; };
    const rangDe = { c: 0, n: 1, l: 2 };
    const carteDe = (i) => P.ordre.indexOf(i);                    // la carte de la lettre i
    /** L'ordre de saisie : les dessins, les calculs (dans l'ordre des gommettes), le mot. */
    const tous = () => [...S.c.map((_, i) => 'c' + i), ...S.n.map((_, i) => 'n' + (avecGommettes(P) ? carteDe(i) : i)), ...S.l.map((_, i) => 'l' + i)];
    const lu = (k) => S[k[0]][+k.slice(1)];
    const premierVide = () => tous().find(k => !S.cadenas[rangDe[k[0]]] && lu(k) === '');

    // ── PEINDRE ──────────────────────────────────────────────────────────────
    function peindre() {
        const c = P.c, large = ms.clientWidth || 900, haut = ms.clientHeight || 600;
        enSide = large >= 820 && large / haut > 1.05;
        ms.classList.toggle('ms--bas', !enSide);
        ms.classList.toggle('ms--etroit', large < 560);
        const defil = el('.ms-page') ? el('.ms-page').scrollTop : 0;
        ms.innerHTML = `
            <header class="ms-tete">
                <span class="ms-num">${c.n}</span>
                <div class="ms-titres"><b>${esc(c.titre)}</b><small>${esc(c.phrase)}</small></div>
                <span class="ms-decor">${c.tete.map(d => vignette(d, 40)).join('')}</span>
                <span class="ms-verrous" role="img">${[0, 1, 2].map(i => `<span class="ms-verrou" data-verrou="${i}"></span>`).join('')}</span>
            </header>
            <div class="ms-milieu">
                <div class="ms-plan"><div class="ms-page"></div></div>
                <aside class="ms-carnet" aria-label="Le carnet"></aside>
            </div>
            <div class="ms-bravo" hidden></div>`;
        const page = el('.ms-page');
        larPose = large;
        const W = (enSide ? large - 262 : large) - (large < 560 ? 20 : 28) - 14;
        const dit3 = o.sansConsignes ? null : consignes(P), tete = (i) => (dit3 ? `<p class="ms-quoi"><i>${i + 1}</i><span>${esc(dit3[i])}</span></p>` : '');
        page.innerHTML = disposer(P, W, !!o.sansConsignes).map(l => `<div class="ms-ligne">${l.map(q => {
            const quoi = q.etape === 'D' ? c.D : q.etape === 'M' ? c.M : c.F, dedans = q.largeur - 28;
            return `<section class="ms-panneau" data-etape="${q.etape}" data-m="${quoi}" style="width:${q.largeur}px">${tete('DMF'.indexOf(q.etape))}
                <div class="${q.w > dedans + 1 ? 'ms-defile' : ''}">${image(q.w, q.h, q.s, q.vue)}</div></section>`;
        }).join('')}</div>`).join('')
            // RANGER LES ÉTIQUETTES n'a pas de dessin à lui : la troisième consigne a son panneau quand même.
            + (dit3 && !FINS[c.F].des ? `<div class="ms-ligne"><section class="ms-panneau ms-panneau--dit" style="width:${W}px">${tete(2)}</section></div>` : '');
        page.querySelectorAll('.ms-panneau[data-etape]').forEach(pan => {
            const k = pan.dataset.etape;
            pan.querySelectorAll('.cel').forEach((r, i) => { r.dataset.k = i; if (S.cel[k].includes(i)) r.classList.add('on'); });
            pan.querySelectorAll('.trou').forEach((r, i) => { r.dataset.k = 'n' + i; });
            pan.querySelectorAll('.cache').forEach((r, i) => { r.dataset.k = 'c' + i; });
        });
        for (const f of Object.keys(S.pts)) tracer(f);
        for (const i of Object.keys(S.traits)) trait(i);
        encre.peindre();
        page.querySelectorAll('.ms-panneau[data-etape]').forEach(gomme);
        page.scrollTop = defil;
        carnet();
        verrous();
        if (S.fini && !o.evaluation) bravo();
    }

    function carnet() {
        const c = P.c, tg = avecGommettes(P), F = FINS[c.F];
        const cas = (k, cl) => {
            const v = lu(k), sur = S.cadenas[rangDe[k[0]]];
            const nom = k[0] === 'c' ? `valeur du dessin ${+k.slice(1) + 1}` : k[0] === 'n' ? `résultat ${+k.slice(1) + 1}` : `lettre ${+k.slice(1) + 1}`;
            return `<button type="button" class="ms-case ${cl}${sur ? ' sur' : ''}${actif === k ? ' actif' : ''}${S.donnes.includes(k) ? ' donne' : ''}" data-champ="${k}"
                aria-label="${nom}${v ? ' : ' + v : ', vide'}">${esc(v)}</button>`;
        };
        const mot = `<div class="ms-rang ms-rang--mot">${S.l.map((_, i) => cas('l' + i, 'ms-case--l')).join('')}</div>`;
        const dessins = `<div><span class="ms-eti">Les dessins</span><div class="ms-rang">${P.cl.map((_, i) =>
            `<span class="ms-un">${vignette(c.ic[i], 34)}${cas('c' + i, '')}</span>`).join('')}</div></div>`;
        const calculs = tg
            ? `<div><span class="ms-eti">Les calculs et le mot</span><div class="ms-cols">${S.l.map((_, i) =>
                `<div class="ms-col">${gommette(i, 26)}${cas('n' + carteDe(i), 'ms-case--n')}${cas('l' + i, 'ms-case--l')}</div>`).join('')}</div></div>`
            : `<div><span class="ms-eti">${F.tri ? 'Les calculs' : 'Les nombres trouvés'}</span><div class="ms-rang">${S.n.map((_, i) =>
                `<span class="ms-un">${F.tri ? `<b>${esc(P.tags[i])}</b>` : ''}${cas('n' + i, 'ms-case--n')}</span>`).join('')}</div></div>
               <div><span class="ms-eti">${F.tri ? 'Le mot, du plus petit au plus grand' : 'Le mot'}</span>${mot}</div>`;
        const outils = encre.outils();
        const gestes = [encre.boutons(), o.sansAide || o.evaluation ? '' : '<button type="button" class="ms-btn" data-aide aria-label="Coup de pouce">💡<span class="ms-court"> Coup de pouce</span></button>',
            o.evaluation ? '<button type="button" class="ms-btn ms-btn--plein" data-fini>J\'ai fini</button>' : ''].join('');
        const gestesHtml = `<div class="ms-barre${outils ? ' ms-barre--encre' : ''}"><div class="ms-gestes">${gestes}</div>${outils}</div>`;
        const ditHtml = `<div class="ms-dit${dit.ton ? ' ms-dit--' + dit.ton : ''}" aria-live="polite">${dit.html}</div>`;
        // EN BAS D'UNE TABLETTE, les boutons se rangent à droite des dessins : une
        // ligne de moins, et c'est la page qu'on voit. Au téléphone, il n'y a pas
        // la place : ils ont leur ligne.
        el('.ms-carnet').innerHTML = enSide ? `${dessins}${calculs}${ditHtml}${gestesHtml}${paveHtml()}`
            : ms.classList.contains('ms--etroit') ? `<div class="ms-haut">${dessins}</div>${calculs}${ditHtml}${gestesHtml}${paveHtml()}`
                : `<div class="ms-haut">${dessins}${gestesHtml}</div>${calculs}${ditHtml}${paveHtml()}`;
        ms.classList.toggle('ms--clavier', !!el('.ms-pave'));
        // CE QU'ON TROUVE S'ÉCRIT AUSSI SUR LA PAGE, dans le trou de sa carte.
        ms.querySelectorAll('.trou, .cache').forEach(r => {
            const k = r.dataset.k, v = lu(k);
            r.classList.toggle('actif', actif === k);
            let tx = r.parentNode.querySelector(`.ecrit[data-de="${k}"]`);
            if (!v) { if (tx) tx.remove(); return; }
            const x = +r.getAttribute('x'), y = +r.getAttribute('y'), w = +r.getAttribute('width'), h = +r.getAttribute('height');
            if (!tx) { tx = document.createElementNS('http://www.w3.org/2000/svg', 'text'); tx.setAttribute('class', 'ecrit'); tx.dataset.de = k; r.after(tx); }
            const z = Math.min(h * .68, w / (v.length * .62 + .4));
            tx.setAttribute('x', x + w / 2); tx.setAttribute('y', y + h / 2 + z * .35); tx.setAttribute('font-size', z);
            tx.textContent = v;
        });
    }

    let dit = { html: '', ton: '' };
    const dire = (html, ton = '') => { dit = { html, ton }; };
    const encre = creerLEncre(ms, { lire: () => S, garder: () => rendreCompte(), redire: () => carnet(), dire: (m) => dire(esc(m)), auDoigt: () => doigt,
        // LE CLAVIER À L'ÉCRAN CACHERAIT CE QU'ON VEUT ÉCRIRE : il revient dès qu'on touche une case.
        prendre: () => { if (doigt) actif = null; } });

    function verrous() {
        ms.querySelectorAll('[data-verrou]').forEach(v => {
            const ok = !o.evaluation && S.cadenas[+v.dataset.verrou];
            if (v.classList.contains('ms-verrou--ouvert') !== ok || !v.innerHTML) v.innerHTML = vignette(ok ? 'unlocked' : 'locked', 28);
            v.classList.toggle('ms-verrou--ouvert', ok);
        });
        el('.ms-verrous').setAttribute('aria-label', `${S.cadenas.filter(Boolean).length} cadenas ouverts sur 3`);
    }

    // ── LE CLAVIER AU DOIGT ───────────────────────────────────────────────────
    //
    // IL NE SE MONTRE QU'À QUI TOUCHE L'ÉCRAN : à la souris, le clavier du poste
    // est là, et le pavé cacherait la page.
    function paveHtml() {
        if (!doigt || !actif || S.fini) return '';
        const t = (k, x, nom) => `<button type="button" class="ms-touche" data-touche="${k}"${nom ? ` aria-label="${nom}"` : ''}>${x}</button>`;
        if (actif[0] === 'l') return `<div class="ms-pave ms-pave--lettres">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(L => t(L, L)).join('')}${t('Backspace', '⌫', 'effacer')}</div>`;
        const moins = actif[0] === 'n' && MILIEUX[P.c.M].neg;
        return `<div class="ms-pave ms-pave--chiffres">${[...'123456789'].map(d => t(d, d)).join('')}${moins ? t('-', '−', 'signe moins') : t('Enter', '↵', 'suivant')}${t('0', '0')}${t('Backspace', '⌫', 'effacer')}</div>`;
    }

    // ── ÉCRIRE ───────────────────────────────────────────────────────────────
    function choisir(k, montrer = true) {
        if (S.fini || (S.cadenas[rangDe[k[0]]] && !o.evaluation)) return;
        actif = k; carnet();
        if (!montrer) return;
        // LA CARTE QU'ON REMPLIT VIENT SOUS LES YEUX, si elle n'y est pas.
        const r = k[0] !== 'l' && ms.querySelector(`.trou[data-k="${k}"], .cache[data-k="${k}"]`);
        if (r) r.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    }
    function suivant(sens = 1) {
        const l = tous().filter(k => o.evaluation || !S.cadenas[rangDe[k[0]]]);
        if (!l.length) return;
        const i = l.indexOf(actif);
        choisir(l[(i + sens + l.length) % l.length]);
    }
    /** Une touche, du clavier ou du pavé. Rend vrai si elle a servi. */
    function taper(t) {
        if (!actif || S.fini) return false;
        const g = actif[0], i = +actif.slice(1);
        if (t === 'Enter' || t === 'Tab') { suivant(); return true; }
        if (t === 'Backspace') {
            if (S[g][i] === '') { const l = tous(), a = l.indexOf(actif) - 1; if (a >= 0 && l[a][0] === g) actif = l[a]; carnet(); return true; }
            S[g][i] = S[g][i].slice(0, -1); apres(); return true;
        }
        if (g === 'l') {
            const L = t.length === 1 ? t.normalize('NFD').replace(/[^a-z]/gi, '').toUpperCase() : '';
            if (!L) return false;
            S.l[i] = L; avancer(); return true;
        }
        if (t === '-' || t === '−') {
            if (g !== 'n') return false;
            S.n[i] = S.n[i].startsWith('−') ? S.n[i].slice(1) : '−' + S.n[i]; apres(); return true;
        }
        if (!/^\d$/.test(t)) return false;
        if (g === 'c') { S.c[i] = t; avancer(); return true; }
        if (S.n[i].replace('−', '').length < 3) S.n[i] = S.n[i] === '0' ? t : S.n[i] + t;
        apres(); return true;
    }
    /** Un chiffre, une lettre : une case pleine, et l'on passe à la suivante de la même ligne. */
    function avancer() {
        const l = tous().filter(k => k[0] === actif[0]), i = l.indexOf(actif), v = [...l.slice(i + 1), ...l.slice(0, i)].find(k => lu(k) === '');
        if (v) actif = v;
        apres();
    }

    // ── LES CADENAS ──────────────────────────────────────────────────────────
    const lignePleine = (g) => S[g].every(v => v !== '' && v !== '−');
    const ligneJuste = (g) => S[g].every((v, i) => v === attendu(g + i));
    const donneDe = (g) => (g === 'l' ? S.l.join('') : S[g].join(' ; '));

    function apres() {
        if (!o.evaluation) controler();
        carnet(); verrous(); rendreCompte();
    }
    //
    // UN NOMBRE À DEUX CHIFFRES S'ÉCRIT EN DEUX FOIS. À la dernière case, le
    // « 1 » de « 15 » remplissait la ligne : le cadenas « résistait » et une
    // erreur partait au carnet, pour un élève qui avait tout juste (vu en jouant
    // la page 1, 24 décembre). Une ligne de calculs fausse attend donc qu'on ait
    // fini de taper ; une ligne juste, elle, s'ouvre aussitôt.
    let attente = 0, minuteur = 0;
    function controler(posee = false) {
        clearTimeout(attente);
        // LE MOT JUSTE OUVRE TOUT : qui l'a lu a forcément fait le reste, même
        // s'il n'a pas tout recopié dans le carnet.
        const mot = lignePleine('l') && ligneJuste('l');
        ['c', 'n', 'l'].forEach((g, rang) => {
            if (S.cadenas[rang]) return;
            const juste = lignePleine(g) && ligneJuste(g) || mot || (rang === 0 && lignePleine('n') && ligneJuste('n'));
            if (juste) {
                S.cadenas[rang] = true;
                if (rang < 2) {
                    dire(`Le cadenas ${NOMS_CADENAS[rang]} s'ouvre !`, 'bien');
                    const v = premierVide(); if (v) actif = v;
                }
                if (o.surCadenas) o.surCadenas({ rang, donne: donneDe(g), attendu: attendus(g), essais: S.essais[rang], coups: S.coups, page: P.c, mot: P.mot });
                return;
            }
            if (!lignePleine(g)) { S.vus[rang] = ''; return; }
            // UNE LIGNE PLEINE ET FAUSSE SE DIT UNE FOIS, pas à chaque touche.
            const e = donneDe(g);
            if (S.vus[rang] === e) return;
            if (rang === 1 && !posee) {
                attente = setTimeout(() => { if (arrete) return; controler(true); carnet(); rendreCompte(); }, 1200);
                return;
            }
            S.vus[rang] = e; S.essais[rang]++;
            dire(rang === 0 ? 'Le cadenas des dessins résiste : une valeur au moins est fausse.'
                : rang === 1 ? 'Le cadenas des calculs résiste : un résultat au moins est faux.'
                    : 'Ce n\'est pas le mot secret.', 'non');
            if (o.surResiste) o.surResiste({ rang, donne: e, attendu: attendus(g), page: P.c });
        });
        if (S.cadenas.every(Boolean) && !S.fini) { S.fini = true; S.ms = duree(); actif = null; bravo(); }
    }
    const attendus = (g) => S[g].map((_, i) => attendu(g + i)).join(g === 'l' ? '' : ' ; ');

    function rendreCompte() {
        S.ms = S.fini ? S.ms : duree();
        const bons = (g) => S[g].filter((v, i) => v === attendu(g + i)).length / S[g].length;
        const part = S.fini ? 1 : ['c', 'n', 'l'].reduce((a, g, r) => a + (S.cadenas[r] ? 1 : bons(g) * .95), 0) / 3;
        if (o.surEtat) o.surEtat({ page: P.c.n, graine: S.graine, mot: P.mot, S });
        if (o.surProgres) o.surProgres({ ouverts: S.cadenas.filter(Boolean).length, part, fini: S.fini, ms: S.ms, coups: S.coups });
    }

    function bravo() {
        const b = el('.ms-bravo'), mn = Math.max(1, Math.round(S.ms / 60000));
        b.hidden = false;
        b.innerHTML = `<div role="dialog" aria-label="Page résolue">${vignette('unlocked', 74)}<h2>C'est ouvert !</h2>
            <div class="ms-lettres">${[...P.mot].map((L, i) => `<span style="animation-delay:${i * 90}ms">${L}</span>`).join('')}</div>
            <p style="margin:0">En ${mn} minute${mn > 1 ? 's' : ''}${S.coups ? `, avec ${S.coups} coup${S.coups > 1 ? 's' : ''} de pouce` : ', sans aucun coup de pouce'}.</p>
            <div class="ms-gestes">${suite ? `<button type="button" class="ms-btn ms-btn--plein" data-suite>${esc(suite.mot)}</button>` : ''}
            <button type="button" class="ms-btn" data-revoir>Revoir la page</button></div></div>`;
        const s = b.querySelector('[data-suite]'); if (s) s.focus();
    }

    // ── LE COUP DE POUCE ─────────────────────────────────────────────────────
    //
    // TROIS DEGRÉS, ET JAMAIS LE DERNIER D'ABORD : ce que l'étape demande ; où
    // regarder (et, pour un calcul, le calcul écrit avec les valeurs) ; la
    // réponse, pour UNE case. Un élève coincé repart ; il ne finit pas la page
    // en appuyant.
    function coupDePouce() {
        if (S.fini) return;
        const rang = S.cadenas.indexOf(false), g = 'cnl'[rang];
        const cles = tous().filter(k => k[0] === g);
        const k = cles.find(q => lu(q) !== '' && lu(q) !== attendu(q)) || cles.find(q => lu(q) === '');
        S.coups++;
        const deja = S.pousses[g] = (S.pousses[g] || 0) + 1;
        if (deja === 1 || !k) {
            dire(esc(consigneDe(P, rang)));
        } else {
            const vu = S.pousses[k] = (S.pousses[k] || 0) + 1, i = +k.slice(1);
            actif = k;
            if (vu === 1 && rang < 2) {
                dire(rang === 0 ? `${lu(k) ? 'Cette valeur est fausse' : 'Cherche celle-ci'} : ${vignette(P.c.ic[i], 30)}`
                    : `${lu(k) ? 'Ce résultat est faux. ' : ''}Le calcul à faire : ${calculEnImage(calculResolu(P, i))}`);
                choisir(k); rendreCompte(); return;
            }
            S[g][i] = attendu(k); if (!S.donnes.includes(k)) S.donnes.push(k);
            dire('Je te donne cette case. À toi pour les autres.');
            avancer(); return;
        }
        carnet(); rendreCompte();
    }

    // ── DESSINER SUR LA PAGE ─────────────────────────────────────────────────
    //
    // CE N'EST PAS DE LA CONSTRUCTION AUX OUTILS (la ligne rouge de Rémy) : on
    // colorie une case, on relie des points et des étiquettes en les touchant.
    function tracer(f) {
        const pts = [...ms.querySelectorAll(`.pt[data-fig="${f}"]`)];
        if (!pts.length) return;
        const g = pts[0].parentNode, vieux = g.querySelector('.trace'); if (vieux) vieux.remove();
        const l = S.pts[f] || []; if (!l.length) return;
        const d = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        d.setAttribute('class', 'trace');
        d.setAttribute('d', 'M' + l.map(i => `${pts[i].dataset.x} ${pts[i].dataset.y}`).join('L') + (l.length === 1 ? `l.1 0` : ''));
        g.insertBefore(d, g.querySelector('.pt'));
    }
    function trait(i) {
        const a = ms.querySelector(`.tg[data-i="${i}"]`), b = ms.querySelector(`.td[data-j="${S.traits[i]}"]`);
        const vieux = ms.querySelector(`.trait[data-de="${i}"]`); if (vieux) vieux.remove();
        if (!a || !b) return;
        const d = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        d.setAttribute('class', 'trait'); d.dataset.de = i;
        d.setAttribute('d', `M100 ${a.dataset.y}L800 ${b.dataset.y}`);
        a.parentNode.insertBefore(d, a.parentNode.firstChild);
    }
    function poser(cel, on) {
        const k = cel.closest('[data-etape]').dataset.etape, i = +cel.dataset.k, l = S.cel[k];
        cel.classList.toggle('on', on);
        const a = l.indexOf(i);
        if (on && a < 0) l.push(i); if (!on && a >= 0) l.splice(a, 1);
        gomme(cel.closest('[data-etape]'));
    }
    /** « Tout effacer », sur le panneau où l'on a dessiné, et seulement là. */
    function gomme(pan) {
        const k = pan.dataset.etape, plein = S.cel[k].length || (k === 'D' && Object.values(S.pts).some(l => l.length)) || (k === 'F' && Object.keys(S.traits).length);
        let b = pan.querySelector('.ms-gomme');
        if (!plein) { if (b) b.remove(); return; }
        if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'ms-gomme'; b.dataset.gomme = k; b.textContent = 'Effacer'; pan.appendChild(b); }
    }

    // ── LES GESTES ───────────────────────────────────────────────────────────
    const surPointeur = (e) => {
        const au = e.pointerType !== 'mouse';
        if (au !== doigt) { doigt = au; }
        if (e.target.closest && encre.surPointeur(e)) return;
        const cel = e.target.closest && e.target.closest('.cel');
        if (cel && !S.fini) {
            const on = !cel.classList.contains('on');
            poser(cel, on);
            // ON GLISSE DE CASE EN CASE à la souris, et au doigt dans le
            // labyrinthe seulement : ailleurs, le doigt fait défiler la page.
            if (!au || cel.closest('[data-m="laby"]')) { mode = { on, pan: cel.closest('[data-etape]') }; e.preventDefault(); }
            if (e.target.releasePointerCapture && e.pointerId !== undefined) { try { e.target.releasePointerCapture(e.pointerId); } catch (x) { /* pas capturé */ } }
        }
    };
    const surGlisse = (e) => {
        if (!mode) return;
        const v = (racine.elementFromPoint ? racine : document).elementFromPoint(e.clientX, e.clientY);
        const cel = v && v.closest && v.closest('.cel');
        if (cel && cel.closest('[data-etape]') === mode.pan && cel.classList.contains('on') !== mode.on) poser(cel, mode.on);
    };
    const surLache = () => { if (mode) { mode = null; rendreCompte(); } };
    const surClic = (e) => {
        const q = (s) => e.target.closest && e.target.closest(s);
        let b;
        if (e.target.closest && encre.surClic(e)) return;
        if ((b = q('[data-champ]'))) { choisir(b.dataset.champ); return; }
        if ((b = q('[data-touche]'))) { taper(b.dataset.touche); return; }
        if (q('[data-aide]')) { coupDePouce(); return; }
        if (q('[data-suite]')) { if (suite) suite.geste(); return; }
        if (q('[data-revoir]')) { el('.ms-bravo').hidden = true; return; }
        if (q('[data-fini]')) { rendre(); return; }
        if ((b = q('.trou, .cache'))) { choisir(b.dataset.k); return; }
        if (q('.cel')) { rendreCompte(); return; }
        if ((b = q('[data-gomme]'))) {
            const k = b.dataset.gomme, pan = b.closest('[data-etape]');
            S.cel[k] = []; pan.querySelectorAll('.cel.on').forEach(x => x.classList.remove('on'));
            if (k === 'D') { const f = Object.keys(S.pts); S.pts = {}; f.forEach(tracer); }
            if (k === 'F') { const t = Object.keys(S.traits); S.traits = {}; t.forEach(trait); }
            gomme(pan); rendreCompte(); return;
        }
        if ((b = q('.pt'))) {
            const f = b.dataset.fig, i = [...ms.querySelectorAll(`.pt[data-fig="${f}"]`)].indexOf(b), l = S.pts[f] || (S.pts[f] = []);
            const a = l.indexOf(i);
            // TOUCHER UN POINT DÉJÀ RELIÉ ramène le trait jusqu'à lui ; le dernier s'enlève.
            if (a < 0) l.push(i); else if (a === l.length - 1) l.pop(); else l.length = a + 1;
            tracer(f); gomme(b.closest('[data-etape]')); rendreCompte(); return;
        }
        if ((b = q('.tg'))) {
            ms.querySelectorAll('.tg.choisi').forEach(x => x.classList.remove('choisi'));
            gauche = gauche === +b.dataset.i ? -1 : +b.dataset.i;
            if (gauche >= 0) b.classList.add('choisi');
            return;
        }
        if ((b = q('.td')) && gauche >= 0) {
            S.traits[gauche] = +b.dataset.j; trait(gauche);
            ms.querySelectorAll('.tg.choisi').forEach(x => x.classList.remove('choisi')); gauche = -1;
            gomme(b.closest('[data-etape]')); rendreCompte();
        }
    };
    const surTouche = (e) => {
        if (!arrete && (e.ctrlKey || e.metaKey) && e.key === 'z' && ms.offsetParent && encre.annuler()) { e.preventDefault(); return; }
        if (arrete || e.ctrlKey || e.metaKey || e.altKey || !ms.isConnected || !ms.offsetParent) return;
        // ON N'ÉCOUTE PAS PAR-DESSUS UN CHAMP DU LOGICIEL (la calculatrice, un message).
        // (Même au fond d'une racine d'ombre : la table d'essai du professeur a la sienne.)
        let a = document.activeElement;
        while (a && a.shadowRoot && a.shadowRoot.activeElement) a = a.shadowRoot.activeElement;
        if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
        const surBouton = racine.activeElement && racine.activeElement.closest('button') && !racine.activeElement.dataset.champ;
        if (e.key === 'Enter' && surBouton) return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { if (actif) { suivant(e.key === 'ArrowRight' ? 1 : -1); e.preventDefault(); } return; }
        if (e.key === 'Tab') return;
        if (doigt && e.key.length === 1) { doigt = false; }
        if (taper(e.key)) e.preventDefault();
    };

    /** L'évaluation : on rend sa page, les trois lignes sont jugées d'un coup. */
    function rendre() {
        if (S.fini) return;
        S.fini = true; S.ms = duree(); actif = null;
        const mot = ligneJuste('l'), n = mot || ligneJuste('n'), justes = [n || ligneJuste('c'), n, mot];
        dire(mot ? 'Le mot est juste.' : 'Page rendue.', mot ? 'bien' : '');
        carnet(); rendreCompte();
        if (o.surFin) o.surFin({ justes, donnes: ['c', 'n', 'l'].map(donneDe), attendus: ['c', 'n', 'l'].map(attendus), page: P.c, mot: P.mot });
    }

    ms.addEventListener('pointerdown', surPointeur);
    ms.addEventListener('click', surClic);
    window.addEventListener('pointermove', surGlisse);
    window.addEventListener('pointerup', surLache);
    window.addEventListener('pointercancel', surLache);
    document.addEventListener('keydown', surTouche);
    // LA PAGE SE REFAIT QUAND SA LARGEUR CHANGE : une tablette qu'on tourne, le
    // plein écran. La hauteur seule (le clavier, une barre) n'y change rien.
    const oeil = new ResizeObserver(() => {
        if (!P || arrete) return;
        const large = ms.clientWidth, side = large >= 820 && large / (ms.clientHeight || 1) > 1.05;
        if (large && (Math.abs(large - larPose) > 6 || side !== enSide)) peindre();
    });
    oeil.observe(ms);

    const depart = pageNumero(o.page);
    ouvrir(depart.n, String(o.graine || 'essai'), o.mot || '', o.reprise);

    return {
        /** Une autre page, d'autres nombres, un autre mot. Rend le mot vraiment caché. */
        changer: (x = {}) => { dire(''); ouvrir(x.page || P.c.n, String(x.graine || S.graine), x.mot === undefined ? P.mot : x.mot); if ('suite' in x) suite = x.suite; return P.mot; },
        pageCourante: () => P,
        etat: () => ({ page: P.c.n, graine: S.graine, mot: P.mot, cadenas: [...S.cadenas], c: [...S.c], n: [...S.n], l: [...S.l], actif, fini: S.fini, coups: S.coups, ms: S.fini ? S.ms : duree(), dit: dit.html, doigt }),
        taper, choisir,
        /**
         * LE ROBOT FAIT LA PAGE, en disant ce qu'il fait — la même phrase, le même
         * calcul écrit que le coup de pouce. L'écran d'apprentissage propose « Voir
         * le robot le faire » : sans cela, il montrait une page immobile.
         * `fige` rend vrai quand le professeur a mis la démonstration en pause.
         */
        montrer: (fige = () => false) => {
            let rang = -1;
            const pas = () => {
                if (arrete || S.fini) return;
                if (fige()) { minuteur = setTimeout(pas, 300); return; }
                const k = premierVide(); if (!k) return;
                const i = +k.slice(1), g = k[0], r = rangDe[g], neuf = r !== rang;
                rang = r; actif = k;
                if (g === 'n') dire(`Le calcul à faire : ${calculEnImage(calculResolu(P, i))}`);
                else dire(esc(consigneDe(P, r)));
                choisir(k);
                minuteur = setTimeout(() => { if (arrete) return; actif = k; S[g][i] = attendu(k); apres(); minuteur = setTimeout(pas, g === 'l' ? 260 : 500); },
                    g === 'l' && !neuf ? 420 : g === 'c' && !neuf ? 900 : 2200);
            };
            minuteur = setTimeout(pas, 1200);
        },
        /** La table d'essai : écrit la première ligne encore fermée, comme si l'élève l'avait trouvée. */
        remplirUneLigne: () => {
            const rang = S.cadenas.indexOf(false); if (rang < 0) return;
            const g = 'cnl'[rang]; S[g] = S[g].map((_, i) => attendu(g + i)); apres();
        },
        arreter: () => {
            arrete = true; clearTimeout(attente); clearTimeout(minuteur); oeil.disconnect(); encre.arreter();
            window.removeEventListener('pointermove', surGlisse); window.removeEventListener('pointerup', surLache); window.removeEventListener('pointercancel', surLache);
            document.removeEventListener('keydown', surTouche);
        }
    };
}

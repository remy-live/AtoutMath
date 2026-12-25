// L'ÉNIGME SUR SA FEUILLE — l'écran de l'élève.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 25 décembre : « idéalement, l'élève voit la feuille et peut écrire dessus, il faut que ce soit facile », puis, devant
// les deux maquettes : « j'adore tes maquettes, sur ordi, on peut avoir de quoi taper le texte (T) ».
//
// LES DEUX MAQUETTES SONT LÀ, ET C'EST L'ÉCRAN QUI CHOISIT. Debout (tablette, téléphone), la feuille prend tout et les outils se
// rangent au bord. Couché ou à l'ordinateur, la feuille est à gauche, le carnet à droite : outils, brouillon à carreaux, coups
// de pouce sous les yeux.
//
// UN OUTIL EST DÉJÀ EN MAIN. Au doigt et au stylet, le crayon. À la souris, le T : on clique n'importe où et l'on tape ; dans
// une case, le texte s'y met tout seul. Les lettres du cadenas s'écrivent au clavier sans rien toucher.
//
// UN DOIGT ÉCRIT, DEUX DOIGTS ZOOMENT ET DÉPLACENT. Dès qu'un stylet s'est montré, le doigt ne fait plus que déplacer : la
// paume posée sur la tablette laissait des traits partout (même règle qu'au Mot secret, motSecretEncre.js).
//
// NI RÈGLE NI COMPAS : on écrit, on ne construit pas (docs/architecture.md §0).

import { chemin, alleger, touche } from './motSecretEncre.js';
import { pageDe, solutionDe } from '../core/enigmes/pages.js';

const L = 1050, H = 1485, BL = 1000, BH = 1900, NS = 'http://www.w3.org/2000/svg';
export const COULEURS = [['#d61f45', 'rouge'], ['#1d4ed8', 'bleu'], ['#15803d', 'vert']];
/** Le surligneur a ses couleurs à lui : on doit lire dessous. */
export const FLUOS = [['#fb7185', 'rose'], ['#fde047', 'jaune'], ['#4ade80', 'vert']];
const TRAITS_MAX = 900, RETOURS_MAX = 60;
const r1 = (v) => Math.round(v * 10) / 10;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
/** Les cases du cadenas : « SOUS LE BANC » en a dix, et deux blancs. */
export const lettresDe = (reponse) => [...reponse].filter(k => k !== ' ');

export const STYLE_FEUILLE = `
:host { display: block; }
[hidden] { display: none !important; }
* { box-sizing: border-box; }
.ef { --fort: #4338ca; position: relative; display: flex; flex-direction: column; width: 100%; height: 100%; background: #dfe4f0; color: #1e2338;
    font: 600 16px/1.35 Outfit, system-ui, sans-serif; overflow: hidden; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
:where(.ef button) { font: inherit; color: inherit; cursor: pointer; }
.ef button:focus-visible, .ef-carreaux:focus-visible { outline: 3px solid #4338ca; outline-offset: 2px; }
.ef-tete { flex: none; display: flex; align-items: center; gap: 10px; min-height: 46px; padding: 4px 12px; background: #fff; border-bottom: 1px solid #d5daea; }
.ef-tete b { font-weight: 800; font-size: 17px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ef-rang { border: 1px solid #c9cfe0; border-radius: 99px; padding: 2px 12px; font-size: 14px; font-weight: 700; white-space: nowrap; flex: none; }
.ef-loupes { margin-left: auto; display: flex; gap: 6px; }
.ef-loupes button { width: 40px; height: 38px; border: 0; border-radius: 10px; background: #eef0f7; font-size: 20px; font-weight: 800; line-height: 1; }
.ef-corps { flex: 1; min-height: 0; display: flex; }
.ef-gauche { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; }
.ef-vue { flex: 1; min-height: 0; position: relative; overflow: hidden; touch-action: none; overscroll-behavior: contain; }
.ef-feuille { position: absolute; left: 0; top: 0; transform-origin: 0 0; background: #fff; border-radius: 6px; box-shadow: 0 3px 16px #1e233840; }
.ef-feuille > svg, .ef-feuille > div, .ef-feuille > div > svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; font-family: Outfit, sans-serif; pointer-events: none; }
.ef-attente { position: absolute; inset: 0; display: grid; place-content: center; gap: 12px; justify-items: center; text-align: center; padding: 20px; }
.ef--crayon .ef-vue, .ef--fluo .ef-vue, .ef-carreaux { cursor: crosshair; }
.ef--texte .ef-vue, .ef--texte .ef-carreaux { cursor: text; }
.ef--main .ef-vue { cursor: grab; }
.ef--gomme .ef-vue, .ef--gomme .ef-carreaux { cursor: cell; }
.encre path { fill: none; stroke-linecap: round; stroke-linejoin: round; }
.encre .fluo { opacity: .55; stroke-linecap: butt; }
.encre text { font-family: Outfit, sans-serif; font-weight: 700; stroke: #fff; stroke-width: .2em; stroke-linejoin: round; paint-order: stroke; }

/* LES OUTILS : une colonne au bord de la feuille, une ligne en haut du carnet, une ligne sous la feuille au téléphone. */
.ef-outils { flex: none; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 7px; padding: 8px 7px; background: #fff; }
.ef--large .ef-outils, .ef--etroit .ef-outils { flex-direction: row; justify-content: flex-start; flex-wrap: wrap; }
.ef--large .ef-outils { gap: 5px; border-radius: 14px; box-shadow: 0 2px 10px #1e233822; }
.ef--etroit .ef-outils { justify-content: space-between; gap: 3px; padding: 5px 8px; border-top: 1px solid #d5daea; flex-wrap: nowrap; }
.ef-outil { width: 44px; height: 44px; border: 2px solid transparent; border-radius: 11px; background: #eef0f7; padding: 0; display: grid; place-items: center; font-size: 20px; font-weight: 800; }
.ef--large .ef-outil { width: 41px; }
.ef--etroit .ef-outil { width: 35px; height: 40px; }
.ef-outil[aria-pressed="true"] { background: #e0e7ff; border-color: #4338ca; }
.ef-outil:disabled { opacity: .35; cursor: default; }
.ef-outil svg { width: 26px; height: 26px; }
.ef-encre { width: 32px; height: 32px; border: 3px solid #fff; border-radius: 50%; padding: 0; box-shadow: 0 0 0 1px #c9cfe0; }
.ef--etroit .ef-encre { width: 27px; height: 27px; }
.ef-encre[aria-pressed="true"] { box-shadow: 0 0 0 3px #1e2338; }

/* LE CARNET */
.ef-cote { flex: none; width: 40%; max-width: 560px; min-height: 0; display: flex; flex-direction: column; gap: 10px; padding: 10px 10px 10px 0; }
.ef-brouillon { flex: 1; min-height: 0; display: flex; flex-direction: column; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 10px #1e233822; }
.ef-brouillon header { flex: none; display: flex; align-items: center; justify-content: space-between; min-height: 38px; padding: 2px 6px 2px 14px; font-weight: 800; border-bottom: 1px solid #d9e2f5; }
.ef-brouillon header button { border: 0; background: none; width: 44px; height: 36px; font-size: 19px; }
.ef--debout .ef-brouillon { flex: 0 0 46%; border-radius: 0; border-top: 3px solid var(--fort); box-shadow: none; }
.ef-carreaux { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
.ef-carreaux svg { display: block; width: 100%; height: auto; touch-action: none; }
.ef-pouces { flex: none; max-height: 38%; overflow-y: auto; background: #fef3c7; border-radius: 12px; padding: 11px 15px; user-select: text; -webkit-user-select: text; }
.ef-pouces b { display: block; font-weight: 800; }
.ef-pouces p { margin: 2px 0 0; }
.ef-pouces p + b { margin-top: 9px; }
.ef--debout .ef-pouces { max-height: 34%; border-radius: 0; border-top: 1px solid #f0d98a; padding-right: 52px; position: relative; }
.ef-pouces button { position: sticky; float: right; top: 0; margin: -6px -46px 0 0; width: 40px; height: 36px; border: 0; background: none; font-size: 18px; }

/* LE CADENAS */
.ef-dit { flex: none; padding: 8px 16px; background: #1e2338; color: #fff; text-align: center; }
.ef-dit--juste { background: #166534; }
.ef-dit--faux { background: #9a3412; }
.ef-pied { flex: none; display: flex; align-items: center; gap: 12px; padding: 8px 14px; background: #fff; border-top: 1px solid #d5daea; }
.ef-verrou { font-size: 24px; line-height: 1; }
.ef-cases { display: flex; gap: 6px; flex-wrap: nowrap; min-width: 0; }
.ef-case { width: 44px; height: 48px; flex: 0 1 44px; min-width: 0; padding: 0; border: 2px solid #aab2cb; border-radius: 9px; background: #fff; font-size: 26px; font-weight: 800; color: #a3201a; }
.ef-case + .ef-case--mot { margin-left: 14px; }
.ef-case--actif { border-color: #4338ca; box-shadow: 0 0 0 3px #c7d2fe; }
.ef-pied > .ef-bt:last-child, .ef-fini > .ef-bt:first-of-type { margin-left: auto; }
.ef-bt { min-height: 46px; padding: 8px 18px; border: 0; border-radius: 11px; background: #eef0f7; font-weight: 700; }
.ef-bt--fort { background: #4338ca; color: #fff; font-weight: 800; }
.ef--etroit .ef-bt { padding: 8px 11px; font-size: 15px; }
.ef--etroit .ef-pied { gap: 7px; padding: 7px 8px; flex-wrap: wrap; }
.ef--etroit .ef-cases { order: -1; flex: 1 0 100%; justify-content: center; gap: 4px; }
.ef--etroit .ef-case { height: 42px; font-size: 22px; }
.ef--etroit .ef-verrou { display: none; }
.ef--secoue .ef-cases { animation: ef-secoue .45s; }
@keyframes ef-secoue { 20%, 60% { transform: translateX(-7px); } 40%, 80% { transform: translateX(7px); } }
.ef--ouvert .ef-case { border-color: #16a34a; background: #dcfce7; color: #166534; }
.ef--ouvert .ef-verrou { animation: ef-ouvre .5s ease-out; }
@keyframes ef-ouvre { 0% { transform: scale(.4) rotate(-20deg); } 60% { transform: scale(1.5) rotate(8deg); } }
.ef-pave { flex: none; display: grid; gap: 5px; padding: 6px 6px 8px; background: #cfd6e6; grid-template-columns: repeat(20, 1fr); }
.ef-pave button { grid-column: span 2; height: 44px; border: 0; border-radius: 8px; background: #fff; font-size: 19px; font-weight: 700; padding: 0; box-shadow: 0 1px 0 #8d97b3; }
.ef-pave button.ef-large { grid-column: span 8; }
.ef-pave--chiffres { grid-template-columns: repeat(12, 1fr); }
.ef-pave--chiffres button { grid-column: span 2; }
.ef-pave--chiffres button.ef-large { grid-column: span 4; }
.ef-plume { position: absolute; z-index: 5; height: 34px; border: 2px solid #4338ca; border-radius: 7px; padding: 0 6px; background: #fff; font: 700 17px Outfit, sans-serif; }
.ef-plume--case { text-align: center; }
@media (prefers-reduced-motion: reduce) { .ef * { animation: none !important; } }`;

export const GABARIT_FEUILLE = '<div class="ef" data-ef></div>';

const D = {
    main: '<svg viewBox="0 0 24 24" fill="none" stroke="#1e2338" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5a1.5 1.5 0 0 1 3 0V11m0-5a1.5 1.5 0 0 1 3 0v7m0-4a1.5 1.5 0 0 1 3 0v6c0 4-2.5 7-6.500 7S9 20.500 7.500 18L4.600 13.600a1.500 1.500 0 0 1 2.500-1.700L8 13"/></svg>',
    crayon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.200-4.600L16 4.600a1.700 1.700 0 0 1 2.400 0l1 1a1.700 1.700 0 0 1 0 2.400L8.600 18.800z" fill="#f6b73c" stroke="#1e2338" stroke-width="1.600" stroke-linejoin="round"/><path d="M4 20l1.200-4.600 3.400 3.400z" fill="#1e2338"/></svg>',
    fluo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18" stroke="#fde047" stroke-width="5"/><path d="M7 17l-1-4 8.500-9.500 5 4.500L11 17.500z" fill="#a7f3d0" stroke="#1e2338" stroke-width="1.600" stroke-linejoin="round"/></svg>',
    gomme: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 16l9-11a2 2 0 0 1 3 0l5 4a2 2 0 0 1 0 3l-7 8H7z" fill="#f3a3b5" stroke="#1e2338" stroke-width="1.700" stroke-linejoin="round"/><path d="M8 10l8 7" stroke="#1e2338" stroke-width="1.700"/></svg>'
};
const OUTILS = [['main', 'Déplacer la feuille'], ['crayon', 'Écrire à la main'], ['fluo', 'Surligner'], ['texte', 'Taper du texte : clique où tu veux écrire'], ['gomme', 'Gomme']];

/**
 * @param {ShadowRoot|HTMLElement} racine contient déjà STYLE_FEUILLE et GABARIT_FEUILLE
 * @param {object} o
 * @param {object} o.fiche       l'énigme (js/core/enigmes/liste.js)
 * @param {number} [o.rang]      la combientième, à partir de 0
 * @param {number} [o.total]     combien l'élève en a
 * @param {boolean} [o.evaluation] rien ne répond : l'élève rend sa feuille
 * @param {boolean} [o.sansEcrire] ni outils ni brouillon : la feuille et le cadenas
 * @param {boolean} [o.sansAide]
 * @param {boolean} [o.corrige]  la solution se montre quand c'est fini
 * @param {object} [o.reprise]   ce que `surEtat` avait rendu
 * @param {(S: object) => void} [o.surEtat]
 * @param {(e: object) => void} [o.surResiste] { donne, essais }
 * @param {(e: object) => void} [o.surFin]     { juste, donne, essais, pouces, abandon } — une seule fois par énigme
 * @param {{mot: string, geste: () => void}} [o.suite]
 */
export function monterFeuille(racine, o = {}) {
    const ef = racine.querySelector('[data-ef]'), $ = (q) => ef.querySelector(q);
    let fiche, R, chiffres, S, page = '', retours = [];
    let outil, couleur = 1, brouillon = false, doigt = false, stylet = false, actif = null, geste = null, champ = null, cadre = [];
    let k = 1, x = 0, y = 0, k0 = 1, large = true, etroit = false, taille = 0, dit = null, sur = '', arrete = false, minuteur = 0, rendu = false, montree = false, pli = false;
    const doigts = new Map(), souris = typeof matchMedia !== 'function' || matchMedia('(hover: hover) and (pointer: fine)').matches;

    const titre = () => (fiche.id[0] === 'd' ? fiche.titre : `Énigme ${fiche.id.slice(1)}`);
    const neuf = () => ({ id: fiche.id, rep: R.map(() => ''), encre: [], cases: {}, pouces: 0, essais: 0, dernier: '', fini: false, juste: false });

    function ouvrir(f, reprise) {
        fermerLaPlume(false); clearTimeout(minuteur);
        fiche = f; R = lettresDe(f.reponse); chiffres = R.every(c => /\d/.test(c)); S = neuf();
        if (reprise && reprise.id === f.id && Array.isArray(reprise.rep) && reprise.rep.length === R.length) S = { ...S, ...reprise };
        retours = []; geste = null; actif = null; dit = null; page = ''; rendu = S.fini; montree = false; brouillon = false; sur = ''; pli = false; taille = 0;
        outil = o.sansEcrire ? 'main' : souris ? 'texte' : 'crayon';
        ef.style.setProperty('--fort', f.teinte || '#4338ca');
        batir(); charger();
    }
    function charger() {
        const id = fiche.id, a = $('.ef-attente'); if (a) a.innerHTML = 'La feuille arrive…';
        pageDe(id).then(t => { if (arrete || fiche.id !== id) return; page = t; poserLaPage(); })
            .catch(() => { const b = $('.ef-attente'); if (b && fiche.id === id) b.innerHTML = '<span>La feuille n\'est pas arrivée : vérifie la connexion.</span><button type="button" class="ef-bt ef-bt--fort" data-ef-a="recharger">Réessayer</button>'; });
    }

    // ── LA MISE EN PAGE ───────────────────────────────────────────────────────
    function batir() {
        const w = ef.clientWidth || 1000, h = ef.clientHeight || 700;
        large = w >= 860 && w / h > 1.05; etroit = w < 560;
        ef.className = `ef ${large ? 'ef--large' : 'ef--debout'}${etroit ? ' ef--etroit' : ''}`;
        const outils = o.sansEcrire ? '' : '<div class="ef-outils" role="toolbar" aria-label="Les outils"></div>';
        const papier = `<section class="ef-brouillon" aria-label="Mon brouillon"${large || brouillon ? '' : ' hidden'}><header><span>Mon brouillon</span>${large ? '' : '<button type="button" data-ef-a="brouillon" aria-label="Fermer le brouillon">✕</button>'}</header>
            <div class="ef-carreaux"><svg viewBox="0 0 ${BL} ${BH}" xmlns="${NS}"><defs><pattern id="ef-car" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#d3def2" stroke-width="1.600"/></pattern></defs><rect width="${BL}" height="${BH}" fill="url(#ef-car)"/><g class="encre"></g></svg></div></section>`;
        const vue = `<div class="ef-vue"><div class="ef-feuille" hidden><div class="ef-page"></div><svg class="ef-sur" viewBox="0 0 ${L} ${H}" xmlns="${NS}"><g class="encre"></g><g class="ef-lettres"></g></svg><div class="ef-solution"></div></div><div class="ef-attente"></div></div>`;
        ef.innerHTML = `<div class="ef-tete"><b>${esc(titre())}</b>${o.total > 1 ? `<span class="ef-rang">${(o.rang || 0) + 1} / ${o.total}</span>` : ''}<span class="ef-loupes"><button type="button" data-ef-a="moins" aria-label="Plus petit">−</button><button type="button" data-ef-a="entiere" aria-label="Toute la feuille">⤢</button><button type="button" data-ef-a="plus" aria-label="Plus grand">+</button></span></div>
            <div class="ef-corps">${!large && !etroit ? outils : ''}<div class="ef-gauche">${vue}${large ? '' : (o.sansEcrire ? '' : papier) + '<div class="ef-pouces" hidden></div>'}</div>${large && !(o.sansEcrire && sansPouce()) ? `<aside class="ef-cote">${outils}${o.sansEcrire ? '' : papier}<div class="ef-pouces" hidden></div></aside>` : ''}</div>
            ${etroit ? outils : ''}<div class="ef-dit" role="status" aria-live="polite" hidden></div><div class="ef-pied"></div><div class="ef-pave" hidden></div>`;
        peindre(); if (page) poserLaPage(); else charger();
    }
    const sansPouce = () => o.sansAide || o.evaluation || !fiche.pouces.length;

    function poserLaPage() {
        const f = $('.ef-feuille'); if (!f || !page) return;
        $('.ef-page').innerHTML = page; f.hidden = false; $('.ef-attente').hidden = true;
        // LES CASES SE LISENT SUR LA PAGE POSÉE, dans son repère : elles peuvent être au fond d'une carte tournée.
        k0 = 1; f.style.width = L + 'px'; f.style.height = H + 'px'; f.style.transform = 'none';
        const o0 = f.getBoundingClientRect(), u = o0.width / L || 1;
        const lire = (r, s, i) => { const b = r.getBoundingClientRect(); return { s, i, n: r.classList.contains('n'), x: (b.left - o0.left) / u, y: (b.top - o0.top) / u, w: b.width / u, h: b.height / u }; };
        cadre = [...f.querySelectorAll('.ef-page .rep')].map((r, i) => lire(r, 'rep', i)).concat([...f.querySelectorAll('.ef-page .case')].map((r, i) => lire(r, 'case', i)));
        cadrer(); peindre(); if (montree) poserLaSolution();
    }

    // ── VOIR : le cadrage, le zoom, le déplacement ───────────────────────────
    const vue = () => $('.ef-vue').getBoundingClientRect();
    const entiere = () => { const v = vue(); return Math.min((v.width - 16) / L, (v.height - 16) / H); };
    const enLargeur = () => (vue().width - 16) / L;
    /** Au départ, un texte qu'on peut lire : la feuille entière si elle reste assez grande, sinon plus large, et l'on fait défiler. */
    function cadrer(tout = false) {
        const assez = (large ? 780 : 640) / L;
        k = tout ? entiere() : Math.min(enLargeur(), Math.max(entiere(), assez)); const v = vue(); x = (v.width - L * k) / 2; y = 8; poser(true);
    }
    function poser(fini = false) {
        const f = $('.ef-feuille'); if (!f) return; const v = vue(), w = L * k, h = H * k, m = 8;
        x = w <= v.width - 2 * m ? (v.width - w) / 2 : Math.min(m, Math.max(v.width - w - m, x));
        y = h <= v.height - 2 * m ? (v.height - h) / 2 : Math.min(m, Math.max(v.height - h - m, y));
        if (fini) { k0 = k; f.style.width = w + 'px'; f.style.height = h + 'px'; }
        f.style.transform = `translate(${r1(x)}px, ${r1(y)}px)${k0 === k ? '' : ` scale(${k / k0})`}`;
        if (champ) caler(champ);
    }
    function zoomer(f, X, Y, fini = true) {
        const v = vue(), cx = X === undefined ? v.width / 2 : X - v.left, cy = Y === undefined ? v.height / 2 : Y - v.top, n = Math.max(Math.min(entiere(), .3), Math.min(3, k * f));
        x = cx - (cx - x) * n / k; y = cy - (cy - y) * n / k; k = n; poser(fini);
    }
    /** Du doigt à la feuille, ou au brouillon. */
    function ici(e, s) {
        if (s === 'B') { const b = $('.ef-carreaux svg').getBoundingClientRect(), u = b.width / BL; return { x: r1((e.clientX - b.left) / u), y: r1((e.clientY - b.top) / u), u }; }
        const v = vue(); return { x: r1((e.clientX - v.left - x) / k), y: r1((e.clientY - v.top - y) / k), u: k };
    }
    /** Montre un endroit de la feuille s'il est hors de vue. */
    function amener(b) {
        const v = vue(), hy = b.y * k + y, hx = b.x * k + x;
        if (hy < 4) y += 24 - hy; else if (hy + b.h * k > v.height - 4) y -= hy + b.h * k - v.height + 24;
        if (hx < 4) x += 24 - hx; else if (hx + b.w * k > v.width - 4) x -= hx + b.w * k - v.width + 24;
        poser(true);
    }

    // ── L'ENCRE ──────────────────────────────────────────────────────────────
    const couche = (s) => (s === 'B' ? $('.ef-carreaux .encre') : $('.ef-sur .encre'));
    function tracer(t) {
        const c = couche(t.s); if (!c) return null; const f = ((t.o === 'f' ? FLUOS : COULEURS)[t.c] || COULEURS[0])[0], e = document.createElementNS(NS, t.t !== undefined ? 'text' : 'path');
        if (t.t !== undefined) { e.setAttribute('x', t.p[0]); e.setAttribute('y', t.p[1]); e.setAttribute('font-size', t.z); e.setAttribute('fill', f); e.textContent = t.t; }
        else {
            e.setAttribute('d', chemin(t.p)); e.setAttribute('stroke', f); e.setAttribute('stroke-width', t.e); if (t.o === 'f') e.setAttribute('class', 'fluo');
            // UN LISERÉ BLANC SOUS LE TRAIT : la moitié des pages sont des nuits, et le crayon bleu y disparaissait.
            else if (t.s === 'P') { const b = e.cloneNode(); b.setAttribute('stroke', '#fff'); b.setAttribute('stroke-width', r1(t.e * 2)); b.setAttribute('opacity', '.8'); c.appendChild(b); e.lisere = b; }
        }
        c.appendChild(e); return e;
    }
    function encrer() {
        for (const s of ['P', 'B']) { const c = couche(s); if (c) c.innerHTML = ''; }
        S.encre.forEach(tracer);
        for (const b of cadre) if (b.s === 'case' && S.cases[b.i]) ecrireEn(couche('P'), b, S.cases[b.i], COULEURS[1][0], .62);
        const l = $('.ef-lettres'); if (!l) return; l.innerHTML = '';
        for (const b of cadre) if (b.s === 'rep') {
            if (S.rep[b.i] && !montree) ecrireEn(l, b, S.rep[b.i], S.juste ? '#166534' : '#a3201a', .68);
            if (actif === b.i && !S.fini) { const c = document.createElementNS(NS, 'rect'); for (const [n, v] of [['x', b.x - 3], ['y', b.y - 3], ['width', b.w + 6], ['height', b.h + 6], ['rx', 13], ['fill', 'none'], ['stroke', '#4338ca'], ['stroke-width', 6]]) c.setAttribute(n, v); l.appendChild(c); }
        }
    }
    /** Un mot au milieu d'une case, à la taille où il y tient. */
    function ecrireEn(c, b, mot, f, part) {
        const t = document.createElementNS(NS, 'text'), z = Math.min(b.h * part, (b.w - 6) / (Math.max(1, mot.length) * .6));
        for (const [n, v] of [['x', r1(b.x + b.w / 2)], ['y', r1(b.y + b.h / 2 + z * .35)], ['font-size', r1(z)], ['fill', f], ['text-anchor', 'middle'], ['font-weight', 800]]) t.setAttribute(n, v);
        t.style.fontFamily = 'Outfit, sans-serif'; t.style.stroke = 'none'; t.textContent = mot; c.appendChild(t);
    }
    const retenir = () => { retours.push(JSON.stringify([S.encre, S.cases])); if (retours.length > RETOURS_MAX) retours.shift(); };
    const garder = () => { if (o.surEtat) o.surEtat(S); };
    const fait = () => { garder(); encrer(); lesOutils(); };
    function annuler() { if (!retours.length) return; [S.encre, S.cases] = JSON.parse(retours.pop()); fait(); }

    // ── LE GESTE ─────────────────────────────────────────────────────────────
    const lieuDe = (e) => (e.target.closest('.ef-carreaux') ? 'B' : e.target.closest('.ef-vue') && !$('.ef-feuille').hidden ? 'P' : null);
    /** La case sous le doigt : du cadenas, ou à remplir. Un doigt vise à dix pixels près. */
    function caseSous(q, s) {
        if (s === 'B') return null; const m = doigt ? 9 / k : 3; let mieux = null, d = Infinity;
        for (const b of cadre) if (q.x > b.x - m && q.x < b.x + b.w + m && q.y > b.y - m && q.y < b.y + b.h + m) { const e = Math.hypot(q.x - b.x - b.w / 2, q.y - b.y - b.h / 2); if (e < d) { d = e; mieux = b; } }
        return mieux;
    }
    const oter = (e) => { if (e.lisere) e.lisere.remove(); e.remove(); };
    function lacherLeTrait() { if (geste && geste.vue) oter(geste.vue); geste = null; }
    function pincer() {
        lacherLeTrait(); const p = [...doigts.values()].slice(0, 2);
        geste = { pince: true, s: 'P', d: Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) || 1, cx: (p[0][0] + p[1][0]) / 2, cy: (p[0][1] + p[1][1]) / 2 };
    }
    function surPointeur(e) {
        if (e.target.closest('.ef-plume')) return;
        const s = lieuDe(e); if (e.pointerType !== 'mouse' || e.isTrusted === false) doigt = e.pointerType !== 'mouse';
        if (!s || e.button > 0 || e.target.closest('button')) return;
        e.preventDefault(); fermerLaPlume(true);
        if (e.pointerType === 'pen') stylet = true;
        if (e.pointerType === 'touch') { doigts.set(e.pointerId, [e.clientX, e.clientY]); if (doigts.size === 2) { if (s === 'P') pincer(); else { lacherLeTrait(); geste = { glisse: true, s }; } return; } if (doigts.size > 2) return; }
        const a = stylet && e.pointerType === 'touch' ? 'main' : outil, q = ici(e, s); geste = { id: e.pointerId, s, a, X: e.clientX, Y: e.clientY, lx: e.clientX, ly: e.clientY, bouge: false, q };
        if (S.fini) { geste.a = 'main'; return; }
        if (a === 'crayon' || a === 'fluo') { geste.trait = { s, o: a === 'fluo' ? 'f' : 'c', c: couleur, e: r1((a === 'fluo' ? 17 : 3) / q.u), p: [q.x, q.y] }; geste.vue = tracer(geste.trait); }
        else if (a === 'gomme') { geste.avant = JSON.stringify([S.encre, S.cases]); gommer(q, s); }
    }
    function gommer(q, s) {
        const r = 12 / q.u, n = S.encre.length; S.encre = S.encre.filter(t => t.s !== s || !touche(t, q.x, q.y, r + (t.o === 'f' ? t.e / 2 : 0)));
        const b = caseSous(q, s); let vide = false; if (b && b.s === 'case' && S.cases[b.i]) { delete S.cases[b.i]; vide = true; }
        if (n !== S.encre.length || vide) { geste.efface = true; encrer(); }
    }
    function surMouvement(e) {
        if (doigts.has(e.pointerId)) doigts.set(e.pointerId, [e.clientX, e.clientY]);
        if (!geste) return;
        if (geste.pince) {
            if (doigts.size < 2) return; const p = [...doigts.values()].slice(0, 2), d = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) || 1, cx = (p[0][0] + p[1][0]) / 2, cy = (p[0][1] + p[1][1]) / 2;
            x += cx - geste.cx; y += cy - geste.cy; zoomer(d / geste.d, cx, cy, false); geste.d = d; geste.cx = cx; geste.cy = cy; return;
        }
        if (geste.glisse) { if (e.movementY) $('.ef-carreaux').scrollTop -= e.movementY / Math.max(1, doigts.size); return; }
        if (geste.id !== e.pointerId) return;
        if (Math.hypot(e.clientX - geste.X, e.clientY - geste.Y) > (doigt ? 7 : 4)) geste.bouge = true;
        if (geste.trait) {
            const l = (e.getCoalescedEvents && e.getCoalescedEvents()) || []; for (const p of (l.length ? l : [e])) { const q = ici(p, geste.s); geste.trait.p.push(q.x, q.y); }
            const d = chemin(geste.trait.p); geste.vue.setAttribute('d', d); if (geste.vue.lisere) geste.vue.lisere.setAttribute('d', d);
        } else if (geste.a === 'gomme') gommer(ici(e, geste.s), geste.s);
        else if (geste.bouge) { const dx = e.clientX - geste.lx, dy = e.clientY - geste.ly; if (geste.s === 'B') $('.ef-carreaux').scrollTop -= dy; else { x += dx; y += dy; poser(); } }
        geste.lx = e.clientX; geste.ly = e.clientY;
    }
    function surLever(e) {
        doigts.delete(e.pointerId); if (!geste) return;
        if (geste.pince || geste.glisse) { if (!doigts.size) { const p = geste.pince; geste = null; if (p) poser(true); } return; }
        if (geste.id !== e.pointerId) return; const g = geste; geste = null;
        if (e.type === 'pointercancel') { if (g.vue) oter(g.vue); return; }
        if (S.fini) return;
        const b = !g.bouge && caseSous(g.q, g.s);
        // UN APPUI SUR UNE CASE, quel que soit l'outil : le cadenas prend la lettre, la case s'écrit au clavier. Le stylet, lui, écrit.
        if (b && g.a !== 'gomme' && (b.s === 'rep' || (e.pointerType !== 'pen' && !o.sansEcrire))) { if (g.vue) oter(g.vue); if (b.s === 'rep') choisir(b.i); else ecrireDans(b); return; }
        if (g.trait) { if (S.encre.length >= TRAITS_MAX) { oter(g.vue); return; } retenir(); g.trait.p = alleger(g.trait.p, 1.600 / g.q.u); S.encre.push(g.trait); fait(); }
        else if (g.a === 'gomme' && g.efface) { retours.push(g.avant); fait(); }
        else if (g.a === 'texte' && !g.bouge) ecrireIci(g.q, g.s);
    }
    function surRoue(e) {
        if (!e.target.closest('.ef-vue')) return; e.preventDefault();
        if (e.ctrlKey || e.metaKey) zoomer(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .006)), e.clientX, e.clientY); else { const m = e.deltaMode ? 24 : 1; x -= e.deltaX * m; y -= e.deltaY * m; poser(); }
    }

    // ── TAPER DU TEXTE : n'importe où, ou dans une case ───────────────────────
    function caler(c) {
        const b = ef.getBoundingClientRect(), v = c.lieu === 'B' ? $('.ef-carreaux svg').getBoundingClientRect() : vue(), u = c.lieu === 'B' ? v.width / BL : k, X = v.left - b.left + (c.lieu === 'B' ? 0 : x), Y = v.top - b.top + (c.lieu === 'B' ? 0 : y);
        if (c.boite) { const w = Math.max(66, c.boite.w * u + 8); c.style.width = w + 'px'; c.style.left = Math.max(3, Math.min(b.width - w - 3, X + (c.boite.x + c.boite.w / 2) * u - w / 2)) + 'px'; c.style.top = Y + (c.boite.y + c.boite.h / 2) * u - 17 + 'px'; }
        else { c.style.width = '176px'; c.style.left = Math.max(3, Math.min(b.width - 179, X + c.q.x * u - 8)) + 'px'; c.style.top = Math.max(3, Y + c.q.y * u - 24) + 'px'; }
    }
    function plume(lieu, valeur, nom) {
        fermerLaPlume(true); champ = document.createElement('input'); Object.assign(champ, { type: 'text', className: 'ef-plume', maxLength: 60, autocomplete: 'off', spellcheck: false, value: valeur, lieu });
        champ.setAttribute('aria-label', nom); champ.setAttribute('autocapitalize', 'off'); champ.onblur = () => fermerLaPlume(true);
        champ.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Escape') fermerLaPlume(false); else if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); const b = champ.boite; fermerLaPlume(true); if (b) caseSuivante(b, e.shiftKey ? -1 : 1); } };
        actif = null; dit = null; peindre(); return champ;
    }
    const montrer = (c) => { caler(c); ef.appendChild(c); c.focus({ preventScroll: true }); c.select(); };
    function ecrireDans(b) { amener(b); const c = plume('P', S.cases[b.i] || '', 'Écrire dans la case'); c.boite = b; c.classList.add('ef-plume--case'); c.style.color = COULEURS[1][0]; if (b.n) c.inputMode = 'numeric'; montrer(c); }
    /** Entrée ou Tab passe à la case d'après, dans le sens de la lecture. */
    function caseSuivante(b, sens) {
        const l = cadre.filter(c => c.s === 'case').sort((p, q) => (Math.abs(p.y - q.y) > 24 ? p.y - q.y : p.x - q.x)), n = l[l.indexOf(b) + sens]; if (n && !S.fini) ecrireDans(n);
    }
    function ecrireIci(q, s) {
        const la = S.encre.find(t => t.s === s && t.t !== undefined && touche(t, q.x, q.y, 4 / q.u)), c = plume(s, la ? la.t : '', 'Écrire à cet endroit');
        c.q = la ? { x: la.p[0], y: la.p[1] - la.z * .3 } : q; c.refait = la; c.z = la ? la.z : r1(Math.max(s === 'P' ? 25 : 30, 17 / q.u)); c.teinte = la ? la.c : couleur; c.style.color = COULEURS[c.teinte][0]; montrer(c);
    }
    function fermerLaPlume(garde) {
        if (!champ) return; const c = champ, t = c.value.trim(); champ = null; c.onblur = null; c.remove(); if (!garde || S.fini) return;
        if (c.boite) { if (t === (S.cases[c.boite.i] || '')) return; retenir(); if (t) S.cases[c.boite.i] = t; else delete S.cases[c.boite.i]; fait(); return; }
        if (c.refait ? t === c.refait.t : !t) return;
        retenir(); S.encre = S.encre.filter(e => e !== c.refait); if (t && S.encre.length < TRAITS_MAX) S.encre.push({ s: c.lieu, c: c.teinte, z: c.z, p: c.refait ? c.refait.p : [c.q.x, r1(c.q.y + c.z * .3)], t }); fait();
    }

    // ── LE CADENAS ───────────────────────────────────────────────────────────
    const plein = () => S.rep.every(Boolean);
    function choisir(i) { if (S.fini) return; fermerLaPlume(true); actif = i; dit = null; if (!large) pli = true; /* le clavier arrive : il faut lui laisser la place */ peindre(); }
    /** Une touche, du clavier ou du pavé. Rend vrai si elle a servi. */
    function taper(t) {
        if (S.fini || !page) return false;
        if (t === 'Enter') { if (!plein() && actif === null) return false; ouvrirLeCadenas(); return true; }
        if (t === 'Backspace') { if (actif === null && !S.rep.some(Boolean)) return false; let i = actif ?? S.rep.findLastIndex(Boolean); if (!S.rep[i] && i > 0) i--; S.rep[i] = ''; actif = i; dit = null; garder(); peindre(); return true; }
        if (t === 'ArrowLeft' || t === 'ArrowRight') { if (actif === null) return false; actif = Math.max(0, Math.min(R.length - 1, actif + (t === 'ArrowLeft' ? -1 : 1))); peindre(); return true; }
        const c = t.length === 1 ? t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase() : ''; if (!(chiffres ? /^\d$/ : /^[A-Z]$/).test(c)) return false;
        const i = actif ?? S.rep.findIndex(v => !v); if (i < 0) return false;
        S.rep[i] = c; const suivante = S.rep.findIndex((v, j) => j > i && !v); actif = suivante >= 0 ? suivante : S.rep.some(v => !v) ? S.rep.findIndex(v => !v) : i; dit = null; garder(); peindre(); return true;
    }
    function dire(texte, genre = '') { dit = { texte, genre }; }
    function ouvrirLeCadenas() {
        if (S.fini) return; fermerLaPlume(true); const manque = S.rep.filter(v => !v).length, donne = S.rep.join('');
        if (o.evaluation) {
            if (manque && sur !== 'rendre') { sur = 'rendre'; dire(`Il manque ${manque} ${chiffres ? 'chiffre' : 'lettre'}${manque > 1 ? 's' : ''}. Appuie encore une fois pour rendre quand même.`); peindre(); return; }
            finir(donne === R.join(''), {}); return;
        }
        if (manque) { dire(`Il manque encore ${manque} ${chiffres ? 'chiffre' : 'lettre'}${manque > 1 ? 's' : ''}.`); actif = S.rep.findIndex(v => !v); peindre(); return; }
        if (donne === R.join('')) { finir(true, {}); return; }
        if (S.dernier !== donne) { S.dernier = donne; S.essais++; garder(); if (o.surResiste) o.surResiste({ donne, essais: S.essais }); }
        dire('Le cadenas résiste. Relis ta feuille : une étape ne tombe pas juste.', 'faux'); peindre(); ef.classList.remove('ef--secoue'); void ef.offsetWidth; ef.classList.add('ef--secoue');
    }
    function finir(juste, { abandon = false }) {
        const donne = S.rep.join(''); S.fini = true; S.juste = juste && !o.evaluation; actif = null; fermerLaPlume(false);
        if (o.evaluation) dire('Ta feuille est rendue.'); else if (juste) dire(`Le cadenas s'ouvre ! ${fiche.reponse}`, 'juste'); else dire(`C'était ${fiche.reponse}.`);
        fin = { juste, donne, essais: S.essais, pouces: S.pouces, abandon }; garder();
        // LA SOLUTION D'ABORD, LE COMPTE ENSUITE. Compter ferme l'étape, et le bilan recouvrirait la solution que le professeur a
        // justement demandé de montrer : on attend que l'élève dise qu'il a lu. S'il part avant, `arreter` compte quand même.
        if (o.corrige && !o.evaluation) { montree = true; poserLaSolution(); } else compter();
        peindre();
    }
    let fin = null;
    function compter() { if (rendu || !fin) return; rendu = true; if (o.surFin) o.surFin(fin); }
    function poserLaSolution() { const id = fiche.id; encrer(); solutionDe(id).then(t => { const c = $('.ef-solution'); if (c && fiche.id === id && !arrete) c.innerHTML = t; }).catch(() => { }); }

    // ── LE COUP DE POUCE ─────────────────────────────────────────────────────
    function pouce() { if (S.pouces < fiche.pouces.length) S.pouces++; pli = false; dit = null; garder(); peindre(); const z = $('.ef-pouces'); if (z) z.scrollTop = z.scrollHeight; }
    /** On peut renoncer quand on a tout demandé, ou beaucoup essayé : personne ne reste bloqué sur une feuille. */
    const peutRenoncer = () => !o.evaluation && !S.fini && (sansPouce() ? S.essais >= 3 : S.pouces >= fiche.pouces.length || S.essais >= 5);

    // ── PEINDRE CE QUI CHANGE ────────────────────────────────────────────────
    function lesOutils() {
        ['main', 'crayon', 'fluo', 'texte', 'gomme'].forEach(a => ef.classList.toggle('ef--' + a, outil === a && !S.fini)); const z = $('.ef-outils'); if (!z) return;
        const b = (a, dedans, nom, on, non) => `<button type="button" class="ef-outil" data-ef-a="${a}" title="${nom}" aria-label="${nom}"${on === undefined ? '' : ` aria-pressed="${on}"`}${non ? ' disabled' : ''}>${dedans}</button>`;
        z.innerHTML = OUTILS.map(([a, nom]) => b('o-' + a, D[a] || 'T', nom, outil === a)).join('') + b('annuler', '↶', 'Annuler', undefined, !retours.length)
            + (outil === 'fluo' ? FLUOS : COULEURS).map(([f, nom], i) => `<button type="button" class="ef-encre" style="background:${f}" data-ef-a="c${i}" title="En ${nom}" aria-label="En ${nom}" aria-pressed="${couleur === i}"></button>`).join('') + (large ? '' : b('brouillon', '📝', 'Mon brouillon', brouillon));
    }
    function peindre() {
        lesOutils(); encrer(); ef.classList.toggle('ef--ouvert', S.fini && S.juste);
        const d = $('.ef-dit'); d.hidden = !dit; d.className = `ef-dit${dit && dit.genre ? ' ef-dit--' + dit.genre : ''}`; d.textContent = dit ? dit.texte : '';
        const z = $('.ef-pouces'); if (z) { z.hidden = !S.pouces || sansPouce() || pli; z.innerHTML = (large ? '' : '<button type="button" data-ef-a="plier" aria-label="Ranger les coups de pouce">✕</button>') + fiche.pouces.slice(0, S.pouces).map((p, i) => `<b>💡 Coup de pouce ${i + 1} sur ${fiche.pouces.length}</b><p>${esc(p)}</p>`).join(''); }
        let n = -1, neufMot = false; const cases = [...fiche.reponse].map(c => { if (c === ' ') { neufMot = true; return ''; } n++; const q = neufMot ? ' ef-case--mot' : ''; neufMot = false; return `<button type="button" class="ef-case${q}${actif === n ? ' ef-case--actif' : ''}" data-ef-l="${n}" aria-label="${chiffres ? 'Chiffre' : 'Lettre'} ${n + 1} sur ${R.length}${S.rep[n] ? ' : ' + S.rep[n] : ', vide'}"${S.fini ? ' disabled' : ''}>${S.rep[n]}</button>`; }).join('');
        const reste = fiche.pouces.length - S.pouces, aide = sansPouce() || S.fini ? '' : reste ? `<button type="button" class="ef-bt" data-ef-a="pouce">💡 Coup de pouce</button>` : pli ? '<button type="button" class="ef-bt" data-ef-a="plier">💡 Relire</button>' : '';
        const boutons = S.fini ? (montree && !rendu ? '<button type="button" class="ef-bt ef-bt--fort" data-ef-a="lu">J\'ai lu la solution</button>' : o.suite ? `<button type="button" class="ef-bt ef-bt--fort" data-ef-a="suite">${esc(o.suite.mot)}</button>` : '')
            : (peutRenoncer() ? `<button type="button" class="ef-bt" data-ef-a="renoncer">${sur === 'renoncer' ? 'Oui, montre-moi' : large ? 'Je donne ma langue au chat' : 'Langue au chat'}</button>` : '') + `<button type="button" class="ef-bt ef-bt--fort" data-ef-a="ouvrir">${o.evaluation ? 'Rendre ma feuille' : 'Ouvrir'}</button>`;
        const p = $('.ef-pied'); p.classList.toggle('ef-fini', S.fini); p.innerHTML = `${aide}<span class="ef-verrou" aria-hidden="true">${S.fini && S.juste ? '🔓' : '🔒'}</span><span class="ef-cases" role="group" aria-label="Le cadenas">${cases}</span>${boutons}`;
        lePave();
    }
    /** LE CLAVIER À L'ÉCRAN : pour le cadenas, au doigt seulement. À la souris, celui du poste est là. */
    function lePave() {
        const z = $('.ef-pave'), on = doigt && actif !== null && !S.fini, avant = !z.hidden; z.hidden = !on; z.classList.toggle('ef-pave--chiffres', chiffres);
        if (on) { const t = (c, m = c, q = '') => `<button type="button" data-ef-t="${c}"${q}>${m}</button>`, efface = t('Backspace', '⌫', ' class="ef-large" aria-label="Effacer"'); z.innerHTML = chiffres ? [...'1234567890'].map(c => t(c)).join('') + efface : [...'AZERTYUIOPQSDFGHJKLMWXCVBN'].map(c => t(c)).join('') + efface; }
        if (on !== avant && page) requestAnimationFrame(() => { if (!arrete) poser(true); });
    }
    function surClic(e) {
        const t = e.target.closest('[data-ef-t]'); if (t) { taper(t.dataset.efT); return; }
        const l = e.target.closest('[data-ef-l]'); if (l) { choisir(+l.dataset.efL); return; }
        const b = e.target.closest('[data-ef-a]'); if (!b) return; const a = b.dataset.efA; if (a !== 'renoncer' && a !== 'ouvrir') sur = ''; fermerLaPlume(true);
        if (a.startsWith('o-')) { outil = a.slice(2); actif = null; peindre(); }
        else if (/^c\d$/.test(a)) { couleur = +a[1]; if (!['crayon', 'fluo', 'texte'].includes(outil)) outil = souris && !doigt ? 'texte' : 'crayon'; lesOutils(); }
        else if (a === 'annuler') annuler(); else if (a === 'plus') zoomer(1.250); else if (a === 'moins') zoomer(.8); else if (a === 'entiere') cadrer(Math.abs(k - entiere()) > .004);
        else if (a === 'brouillon') { brouillon = !brouillon; actif = null; $('.ef-brouillon').hidden = !brouillon; peindre(); poser(true); }
        else if (a === 'pouce') pouce(); else if (a === 'plier') { pli = !pli; peindre(); } else if (a === 'recharger') charger(); else if (a === 'ouvrir') ouvrirLeCadenas();
        else if (a === 'renoncer') { if (sur !== 'renoncer') { sur = 'renoncer'; peindre(); } else finir(false, { abandon: true }); }
        else if (a === 'lu') { compter(); peindre(); } else if (a === 'suite') o.suite.geste();
    }
    function surTouche(e) {
        if (arrete || e.altKey || e.defaultPrevented) return; const c = e.composedPath()[0]; if (c && c.matches && c.matches('input, textarea, select, [contenteditable]')) return;
        if (!ef.isConnected || !ef.offsetParent) return;
        if (e.ctrlKey || e.metaKey) { if (e.key.toLowerCase() === 'z' && !e.shiftKey && !S.fini) { annuler(); e.preventDefault(); } return; }
        if (e.key === 'Enter' && c && c.matches && c.matches('button')) return;
        if (taper(e.key)) { e.preventDefault(); e.stopPropagation(); }
    }
    ef.addEventListener('pointerdown', surPointeur); ef.addEventListener('click', surClic); ef.addEventListener('wheel', surRoue, { passive: false });
    window.addEventListener('pointermove', surMouvement); window.addEventListener('pointerup', surLever); window.addEventListener('pointercancel', surLever); // EN CAPTURE : le Ctrl+Z du logiciel (la séance qu'on prépare) passait devant celui de la feuille.
    document.addEventListener('keydown', surTouche, true);
    // ON REFAIT L'ÉCRAN QUAND SA LARGEUR CHANGE (tablette tournée, plein écran) ; la hauteur seule recale la feuille, pas plus.
    const oeil = new ResizeObserver(() => { if (arrete || !fiche) return; const w = ef.clientWidth; if (!w) return; if (!taille) { taille = w; if (page) cadrer(); return; } if (Math.abs(w - taille) > 6) { taille = w; fermerLaPlume(true); batir(); } else if (page && !champ) poser(true); });
    oeil.observe(ef);
    ouvrir(o.fiche, o.reprise);

    return {
        /** Une autre énigme, dans le même écran. */
        changer: (x = {}) => { compter(); fin = null; Object.assign(o, x); ouvrir(o.fiche, x.reprise || null); taille = ef.clientWidth; },
        etat: () => ({ ...S, outil, actif, large, etroit, k, page: !!page, cadre, dit: dit && dit.texte, brouillon }),
        taper, choisir, ouvrir: ouvrirLeCadenas, pouce,
        /** LE ROBOT FAIT LA FEUILLE : il demande les coups de pouce, un par un, puis écrit le mot. */
        montrer: (fige = () => false) => {
            const pas = () => {
                if (arrete || S.fini) return; if (fige() || !page) { minuteur = setTimeout(pas, 300); return; }
                if (S.pouces < fiche.pouces.length && !sansPouce()) { pouce(); minuteur = setTimeout(pas, 3400); return; }
                const i = S.rep.findIndex(v => !v); if (i >= 0) { actif = i; taper(R[i]); minuteur = setTimeout(pas, 380); return; } ouvrirLeCadenas();
            };
            minuteur = setTimeout(pas, 1500);
        },
        arreter: () => {
            compter(); fermerLaPlume(false); arrete = true; clearTimeout(minuteur); oeil.disconnect();
            window.removeEventListener('pointermove', surMouvement); window.removeEventListener('pointerup', surLever); window.removeEventListener('pointercancel', surLever); document.removeEventListener('keydown', surTouche, true);
        }
    };
}

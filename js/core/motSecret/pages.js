// LE MOT SECRET — fabriquer une page, la disposer à l'écran, l'expliquer.
//
// UNE PAGE TIENT EN QUATRE CHOSES : son numéro, une graine, un mot, et c'est
// tout. La même graine redonne la même page au chiffre près — c'est ce qui
// permet de reprendre une page quittée, et au professeur d'ouvrir celle d'un
// élève. Deux graines donnent deux pages où rien ne se copie.
//
// CE QUE L'ON DESSINE NE SAIT PAS LA RÉPONSE. `fabriquer` range à part ce qui
// se VOIT (`vd`, `vm`, `vf` : les trois étapes) et ce qui se CHERCHE (`cl`,
// `T`, `mot`) ; les dessinateurs ne reçoivent que le premier. L'épreuve
// (tests/motSecret.test.mjs) résout donc chaque page avec ce seul morceau.

import {
    hasard, melange, ent, suite, nb, essaie, t, rr, ro, ico, gom, ligne, cartes
} from './base.js';
import { DEBUTS, REGLES } from './debuts.js';
import { MILIEUX, chiffre } from './milieux.js';
import { FINS, PIX } from './fins.js';
import { PAGES } from './liste.js';

/** Fond de page, couleur forte — douze univers. */
export const TEINTES = {
    mer: ['#dff1f5', '#0f6f82'], nuit: ['#e4e7f5', '#26325a'], bois: ['#f6ead8', '#7d4a22'], foret: ['#e4f0dc', '#2f6a45'],
    rouge: ['#fbe6e1', '#b23a2c'], soleil: ['#fdf2d0', '#a35f06'], violet: ['#eee6f8', '#5b3a94'], rose: ['#fbe4ef', '#b5386f'],
    ciel: ['#e2eefb', '#2563ab'], gris: ['#e9ecf1', '#3d4759'], menthe: ['#dcf3ea', '#127a63'], brique: ['#f7e5da', '#a4512d']
};

/** Un réglage de mécanisme peut dépendre de sa variante : « nombres premiers », « multiples de 7 ». */
export const lire = (o, v) => (typeof o === 'function' ? o(v) : o);

/** Le mot, tel qu'une page peut le cacher : des capitales sans accent, quatre à huit. '' sinon. */
export function nettoyerMot(brut) {
    const m = String(brut || '').normalize('NFD').replace(/[^a-z]/gi, '').toUpperCase();
    return m.length >= 4 && m.length <= 8 ? m : '';
}

export const pageNumero = (n) => PAGES.find(p => p.n === Number(n)) || PAGES[0];

/**
 * FABRIQUER UNE PAGE.
 *
 * On tire les valeurs des dessins, puis les nombres de l'étape 2 — imposés par
 * le décodeur (le rang de la lettre) ou libres (un numéro de casier) —, puis
 * les calculs qui les donnent. Un tirage qui ne tombe pas juste se jette et se
 * recommence : aucun nombre n'est arrangé après coup.
 *
 * @returns {null|object} null quand ce mot ne peut pas se cacher dans cette page
 */
export function fabriquer(numero, graine, motVoulu = '') {
    const c = typeof numero === 'object' ? numero : pageNumero(numero);
    const mot = nettoyerMot(motVoulu) || c.mot;
    const P = chercher(c, graine, mot);
    // LE DÉCODEUR CÈDE AVANT LE MOT. Le professeur a tapé « CAHIER » : si le rang
    // dans l'alphabet ne sait pas donner un C avec des flacons, on range les
    // mêmes lettres dans des casiers — l'énigme garde ses deux premières étapes.
    if (P || !FINS[c.F].cibles || mot === c.mot) return P;
    return chercher({ ...c, F: 'casiers', fs: undefined }, graine, mot);
}

function chercher(c, graine, mot) {
    let h = 2166136261;
    for (const k of `${c.n}|${graine}|${mot}`) { h ^= k.charCodeAt(0); h = Math.imul(h, 16777619); }
    const r = hasard(h >>> 0), D = DEBUTS[c.D], M = MILIEUX[c.M], F = FINS[c.F];
    if (c.F === 'mur' && [...mot].some(L => !PIX[L])) return null;
    // UN MOT QUI NE PEUT PAS SE CACHER ICI SE DIT VITE. « A » est la lettre 1 :
    // aucun flacon de dessins valant au moins 2 ne la donne, et l'on
    // chercherait longtemps. MESURÉ sur les cinquante mots d'origine, soixante
    // graines chacun : le plus capricieux (les angles du cadran) aboutit au 248e.
    for (let i = 0; i < ESSAIS; i++) {
        try { const P = unTirage({ ...c, mot }, r, D, M, F); if (P) { P.essais = i; return P; } } catch (e) { /* un tirage sans issue : au suivant */ }
    }
    return null;
}

/** Combien de tirages on jette avant de dire « ce mot ne va pas dans cette page ». */
const ESSAIS = 1500;

function unTirage(c, r, D, M, F) {
    const mot = c.mot;
    const valeurs = suite(8, i => i + 2).filter(v => !D.ok || D.ok(v));
    const cl = essaie(() => { const q = melange(r, valeurs).slice(0, D.k); return (!D.ok2 || D.ok2(q, c.dv)) && q; });
    const n = F.combien || mot.length;
    const ks = melange(r, suite(cl.length));
    const calculPour = (T, k) => { for (let a = 0; a < 200; a++) { const q = M.item(r, cl, T, k); if (q) return q; } return null; };
    let T, vf, libres = null;
    if (F.cibles) {
        const q = F.cibles(mot, r); T = q.T; vf = q.vu;
    } else if (M.libre) {
        const vus = new Set();
        libres = suite(n, i => {
            const q = essaie(() => { const v = calculPour(null, ks[i % ks.length]), x = v && M.val(v, cl); return v && Number.isInteger(x) && x > 5 && x < 400 && !vus.has(x) && [v, x]; }, 300);
            vus.add(q[1]); return q;
        });
        if (F.tri) libres.sort((a, b) => a[1] - b[1]);
        T = libres.map(q => q[1]); libres = libres.map(q => q[0]);
    } else {
        const S = new Set();
        while (S.size < n) S.add(M.neg ? ent(r, -18, 30) : ent(r, M.min || (M.max ? 1 : 11), M.max || 79));
        T = [...S]; if (F.tri) T.sort((a, b) => a - b);
    }
    if (F.place) vf = F.place(mot, r, T);
    // LES CARTES SONT BATTUES : `ordre[s]` est le rang, dans le mot, de la carte
    // posée en `s`. La gommette dit ce rang à l'élève ; quand le décodeur le
    // donne lui-même (un mur à colorier, une grille à trier), il n'y en a pas.
    const ordre = melange(r, suite(n));
    const sansGommette = c.F === 'mur' || c.F === 'barrer';
    const tags = ordre.map(i => (F.tri ? mot[i] : sansGommette ? -1 : i));
    const To = ordre.map(i => T[i]);
    let vm;
    if (M.item) { vm = libres ? ordre.map(i => libres[i]) : To.map((x, s) => calculPour(x, ks[s % ks.length])); if (vm.some(q => !q)) return null; }
    else vm = M.fab(r, cl, To);
    // TOUT DESSIN DOIT SERVIR : chercher une valeur dont on n'a jamais besoin
    // serait une punition, et ferait douter de l'étape suivante.
    const sert = (k) => (M.item ? vm.some(q => q.k === k || q.j === k || JSON.stringify(q).includes(`{"k":${k}}`)
        || (q.L && q.L.includes && q.L.includes(k)) || (q.o && q.o.some(o => o[0] === k)) || (q.v && q.v[0] === k))
        : c.M === 'graph' ? vm.Q.some(q => q[0] === k) : true);
    // (Avec un mot de quatre lettres et cinq dessins, l'un d'eux reste sans emploi.)
    if (cl.filter((_, k) => sert(k)).length < Math.min(cl.length, n)) return null;
    return { c, mot, cl, T, ordre, tags, n, vd: D.fab(cl, r, c.dv), vm, vf };
}

/** Ce que porte chaque gommette dans le carnet : la même forme que sur la carte. */
export const avecGommettes = (P) => !FINS[P.c.F].tri && P.c.F !== 'mur' && P.c.F !== 'barrer';

// ─── À L'ÉCRAN ───────────────────────────────────────────────────────────────

/** Les façons de dessiner une étape dans une largeur : [{ h, s, ech, pose? }]. */
function facons(P, etape, W) {
    const { c } = P, D = DEBUTS[c.D], M = MILIEUX[c.M], F = FINS[c.F];
    if (etape === 'D') return D.des(P.vd, c.ic, W);
    if (etape === 'M') return M.item ? cartes(P.vm.map((q, i) => M.des(q, c.ic, P.tags[i])), W) : M.des(P.vm, c.ic, P.tags, W);
    return F.des(P.vf, W, c.fs, suite(8));
}

/**
 * LA MEILLEURE FAÇON DANS CETTE LARGEUR, en points d'écran.
 *
 * « 1 » est la taille d'origine (chiffres de 24 à 30 points). On cherche à
 * rester entre 0,85 et 1,15 : plus petit ne se lit pas du premier coup, plus
 * grand fait défiler pour rien. Un grand dessin d'un seul tenant — le
 * quadrillage, la courbe — qui ne tient pas sur un téléphone garde une taille
 * lisible et défile de côté, plutôt que de rétrécir jusqu'à l'illisible.
 */
function meilleure(P, etape, W) {
    const peine = (e) => Math.max(0, .85 - e) * 1900 + Math.max(0, .7 - e) * 4000 + Math.max(0, e - 1.15) * 1200;
    const note = (o) => o.h + peine(o.ech);
    for (const L of [W, W * 1.12, W * 1.25, 460, 560, 640, 700, 780, 860, 960].filter(x => x >= W)) {
        const l = facons(P, etape, L).filter(o => o.ech >= .6);
        if (!l.length) continue;
        const o = l.reduce((a, b) => (note(b) < note(a) ? b : a));
        const s = o.pose ? o.pose(0).s : o.s;
        // JUSQU'À UN QUART DE PLUS, ON RÉDUIT L'IMAGE ; au-delà, elle défile.
        const e = L <= W * 1.26 && o.ech * W / L >= .6 ? W / L : 1;
        return { w: Math.round(L * e), h: Math.round(o.h * e), s, vue: [L, o.h], ech: o.ech * e, peine: peine(o.ech * e) };
    }
    return null;
}

/** Ce qu'il faut faire à chaque étape, en une phrase courte : elle s'écrit EN TÊTE du panneau. */
export const consignes = (P) => {
    const { c } = P;
    // L'espace d'avant « ? » et « : » ne se coupe pas : au bout d'une ligne, le
    // signe partait seul à la suivante (« Que cachent les dessins / ? »).
    return [DEBUTS[c.D].fais, MILIEUX[c.M].fais, lire(FINS[c.F].fais, c.fs)].map(x => x.replace(/ ([?!:;%»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (s|h|cm)\b/g, '$1\u00a0$2'));
};

/**
 * LES PANNEAUX POUR UNE LARGEUR D'ÉCRAN : des lignes d'un ou deux.
 *
 * DANS L'ORDRE DES ÉTAPES, par défaut. La première version les mélangeait, sans
 * numéro ni consigne, pour que trouver par où commencer fasse partie de
 * l'énigme ; Rémy, qui les a commandées, ne s'y retrouvait pas : « revois les
 * énigmes pour être sûr qu'elles aient un sens et un bon déroulement ».
 * `melees` rend l'ancien ordre à qui éteint les consignes.
 */
export function disposer(P, W, melees = false, gap = 14, bord = 14) {
    const etapes = FINS[P.c.F].des ? ['D', 'M', 'F'] : ['D', 'M'];
    const r = hasard(P.c.n * 31 + 5), sols = [];
    const mesure = {}, voir = (k, w) => (mesure[k + w] ??= meilleure(P, k, w - 2 * bord));
    const permute = (l) => (!melees ? [l] : toutesLes(l));
    const toutesLes = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => toutesLes([...l.slice(0, i), ...l.slice(i + 1)]).map(q => [x, ...q])));
    const ajoute = (lignes) => {
        if (lignes.some(l => l.some(q => !q.v || q.v.w > q.w - 2 * bord + 1 && l.length > 1))) return;
        const cout = lignes.reduce((a, l) => a + Math.max(...l.map(q => q.v.h)) + l.reduce((z, q) => z + q.v.peine, 0) + gap, 0) + r() * 90;
        sols.push({ lignes, cout });
    };
    for (const o of permute(etapes)) ajoute(o.map(k => [{ k, w: W, v: voir(k, W) }]));
    if (W >= 640 && etapes.length === 3) {
        for (const o of permute(etapes)) {
            for (const part of [.3, .36, .42, .5, .58, .64, .7]) {
                const a = Math.round((W - gap) * part), b = W - gap - a;
                const paire = (x, y) => [{ k: x, w: a, v: voir(x, a) }, { k: y, w: b, v: voir(y, b) }], seul = (x) => [{ k: x, w: W, v: voir(x, W) }];
                ajoute([paire(o[0], o[1]), seul(o[2])]); ajoute([seul(o[0]), paire(o[1], o[2])]);
            }
        }
    } else if (W >= 640) {
        for (const o of permute(etapes)) for (const part of [.4, .5, .6]) { const a = Math.round((W - gap) * part); ajoute([[{ k: o[0], w: a, v: voir(o[0], a) }, { k: o[1], w: W - gap - a, v: voir(o[1], W - gap - a) }]]); }
    }
    sols.sort((a, b) => a.cout - b.cout);
    return sols[0].lignes.map(l => l.map(q => ({ etape: q.k, largeur: q.w, ...q.v })));
}

/** Une image SVG autour d'un morceau de dessin. */
export const image = (w, h, s, vue = [w, h], q = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${+vue[0].toFixed(1)} ${+vue[1].toFixed(1)}" ${q}>${s}</svg>`;
/** Un dessin de la page, seul, dans un carré de `z` points. */
export const vignette = (nom, z = 32) => image(z, z, ico(nom, 16, 16, 32), [32, 32], 'aria-hidden="true"');
/** Une gommette seule. */
export const gommette = (i, z = 26) => image(z, z, gom(i, 15, 15, 1.05), [30, 30], 'aria-hidden="true"');

// ─── CE QU'IL FALLAIT TROUVER ────────────────────────────────────────────────

/** Le calcul de la carte `s`, avec les valeurs à la place des dessins (des jetons : voir `ligne`). */
export function calculResolu(P, s) {
    const M = MILIEUX[P.c.M];
    if (!M.item) return M.sol(P.vm, P.cl)[s];
    const q = P.vm[s];
    if (M.sol) return M.sol(q, P.cl);
    return P.c.M === 'litteral' ? ['x = ' + P.cl[q.k] + ' :', ...q.l] : chiffre(q.l, P.cl);
}

/** Ce que dit chaque étape, en une phrase d'élève — le premier coup de pouce. */
export const consigneDe = (P, etape) => {
    const { c } = P;
    return etape === 0 ? lire(DEBUTS[c.D].dit, c.dv) : etape === 1 ? MILIEUX[c.M].dit : FINS[c.F].dit;
};

/** Le corrigé du professeur, en une image de 978 points de large : { s, h }. */
export function solution(P) {
    const { c } = P, cl = TEINTES[c.teinte][1], ENC = '#1d2430', W = 978, D = DEBUTS[c.D], M = MILIEUX[c.M], F = FINS[c.F];
    let s = '', y = 22;
    const puce = (k, Y) => ro(18, Y, 14, cl, '') + t(18, Y, k, 17, '#fff', 800);
    const phrase = (dit) => {
        const mots = dit.split(' '), L = [''];
        for (const m of mots) { if (((L.at(-1) + ' ' + m).length) * 8.5 > W - 60) L.push(m); else L[L.length - 1] += (L.at(-1) ? ' ' : '') + m; }
        s += L.map((l, i) => t(42, y + i * 22, l, 17, ENC, 500, 'start')).join(''); y += L.length * 22;
    };
    s += puce(1, y); phrase(D.nom + '. ' + consigneDe(P, 0)); y += 20;
    P.cl.forEach((v, i) => { s += ligne(46 + i * 150, y, [{ i: c.ic[i] }, '=', nb(v)], 27, 1e9, ENC, 800, 'start'); }); y += 38;
    s += puce(2, y); phrase(M.nom + '. ' + M.dit); y += 14;
    const n = P.n, cw = (W - 42) / 3, sansEgal = ['table', 'trajets', 'graph'].includes(c.M);
    suite(n).forEach(i => {
        const q = P.ordre.indexOf(i), X = 42 + (i % 3) * cw, Y = y + Math.floor(i / 3) * 36 + 4, tag = P.tags[q], l = calculResolu(P, q);
        s += rr(X, Y - 16, cw - 8, 32, 7, i % 2 ? '#f3f5fa' : '#e9edf5');
        if (typeof tag === 'number' && tag >= 0) s += gom(tag, X + 16, Y, .85);
        s += ligne(X + 32, Y, l, l.some(k => k && k.f) ? 14 : 18, cw - 126, ENC, 600, 'start')
            + t(X + cw - (F.combien ? 20 : 52), Y, (sansEgal ? '' : '= ') + nb(P.T[i]), 19, cl, 800, 'end') + (F.combien ? '' : t(X + cw - 28, Y, P.mot[i], 21, ENC, 800));
    });
    y += Math.ceil(n / 3) * 36 + 12;
    s += puce(3, y); phrase(F.nom + '. ' + F.dit);
    return { s, h: y + 6 };
}

export { PAGES, REGLES };

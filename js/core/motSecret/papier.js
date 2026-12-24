// LE MOT SECRET SUR PAPIER — une page A4, et son corrigé.
//
// RÉMY avait reçu les cinquante pages en PDF, à part, avant que le jeu n'entre
// dans le logiciel. Le 24 décembre : « au fait la fiche pdf du mot secret n'est
// pas fait ». C'est la même mise en page, venue ici : la fiche d'un exercice la
// demande, avec ses propres nombres et le mot du professeur.
//
// LA FEUILLE SE REMPLIT. À l'écran une page défile, sur le papier elle a une
// fin. On essaie donc toutes les façons de ranger les trois panneaux — empilés,
// deux côte à côte et le troisième dessous ou dessus, deux empilés à côté d'un
// grand —, on garde celle qui remplit le mieux sans rapetisser un chiffre, et
// l'air qui reste se partage entre les panneaux.
//
// Une page fait 1050 × 1485 points, cinq par millimètre. PUR : des chaînes SVG.

import { ENC, hasard, suite, t, rr, p, ro, g, fleche, ico, gom, cartes } from './base.js';
import { DEBUTS, etoile } from './debuts.js';
import { MILIEUX } from './milieux.js';
import { FINS } from './fins.js';
import { TEINTES, avecGommettes, consignes, solution } from './pages.js';

export const LARGE = 1050, HAUTE = 1485;
const LT = 978, PAD = 14, GAP = 12, HAUT = 146, BAS = HAUTE - 20 - 122, PLACE = BAS - HAUT - GAP, ZT = 20.5;

// ─── Le décor : un motif pâle, un bandeau dont le bord change ────────────────
const MOTIFS = {
    vagues: (i, j) => `<path d="M${i * 100 + (j % 2) * 50 - 30} ${j * 74}q12-14 25 0t25 0" fill="none" stroke-width="5"/>`,
    rayures: (i, j) => (j ? '' : `<path d="M${i * 100 + 25} 0V1485" stroke-width="46" fill="none"/>`),
    // CHAQUE LIGNE UNE SEULE FOIS : l'écran fond le groupe entier à 9 %, le PDF fond
    // chaque trait. Repassée vingt fois au même endroit, la ligne s'imprimait foncée.
    carreaux: (i, j) => (j && i ? '' : `<path d="${j ? '' : `M${i * 100} 0V1485`}${i ? '' : `M0 ${j * 74}H1050`}" stroke-width="3" fill="none"/>`),
    pois: (i, j, b) => `<circle cx="${i * 100 + (j % 2) * 50}" cy="${j * 74}" r="13" stroke="none" fill="${b}"/>`,
    etoiles: (i, j, b) => `<path d="${etoile(5, 15, 6, i * 100 + (j % 2) * 50, j * 74)}" stroke="none" fill="${b}"/>`,
    chevrons: (i, j) => `<path d="M${i * 100} ${j * 74}l50 34 50-34" stroke-width="7" fill="none"/>`,
    feuilles: (i, j, b) => `<path d="M${i * 100 + (j % 2) * 50} ${j * 74}q22-34 44-4-26 26-44 4z" stroke="none" fill="${b}"/>`,
    hexagones: (i, j) => `<path d="M${i * 100 + (j % 2) * 50} ${j * 74}l28 17v32l-28 17-28-17v-32z" stroke-width="4" fill="none"/>`
};
const fond = (c) => { const [a, b] = TEINTES[c.teinte]; return `<rect width="1050" height="1485" fill="${a}"/><g stroke="${b}" opacity=".09">${suite(21, j => suite(12, i => MOTIFS[c.motif](i, j, b)).join('')).join('')}</g>`; };
const BORDS = [() => 'M0 0H1050V122H0z', () => 'M0 0H1050V116' + suite(15, () => 'q-35 26-70 0').join('') + 'z', () => 'M0 0H1050V112' + suite(21, () => 'l-25 16-25-16').join('') + 'z', () => 'M0 0H1050V108Q525 150 0 108z', () => 'M0 0H1050V128L0 108z'];

const couper = (s, z, max) => { const L = ['']; for (const m of s.split(' ')) { if (((L.at(-1) + ' ' + m).length) * z * .495 > max && L.at(-1)) L.push(m); else L[L.length - 1] += (L.at(-1) ? ' ' : '') + m; } return L; };
const teteDe = (dit, W) => { const l = couper(dit, ZT, W - 2 * PAD - 48); return { l, h: Math.max(38, l.length * ZT * 1.28 + 4) + 8 }; };

/** Où vont les trois panneaux : `[{ k, x, y, w, h, q }]`. */
export function mettreEnPage(P) {
    const { c } = P, D = DEBUTS[c.D], M = MILIEUX[c.M], F = FINS[c.F], r = hasard(c.n * 31 + 5), dits = consignes(P);
    const el = {
        D: W => D.des(P.vd, c.ic, W),
        M: W => (M.item ? cartes(P.vm.map((q, i) => M.des(q, c.ic, P.tags[i])), W) : M.des(P.vm, c.ic, P.tags, W)),
        F: W => (F.des ? F.des(P.vf, W, c.fs, suite(8)) : [{ h: 0, s: '', ech: 1 }])
    };
    const memo = {}, opt = (k, W) => (memo[k + W] ??= [1, .92, .84, .76].flatMap(e => el[k]((W - 2 * PAD) / e).map(o => (e === 1 ? o : { h: o.h * e, ech: o.ech * e, s: g(0, 0, o.s, e), pose: o.pose && (q => { const z = o.pose(q / e); return { h: z.h * e, s: g(0, 0, z.s, e) }; }) }))).filter(o => o.ech >= .6).map(o => { const T = teteDe(dits['DMF'.indexOf(k)], W); return { o, T, h: o.h + T.h + 2 * PAD, ech: o.ech }; }));
    const sols = [], pousser = (B, bonus) => { const h = Math.max(...B.map(b => b.y + b.h)); if (h > PLACE + .5) return; sols.push({ B, h, cout: 2.2 * (1 - h / PLACE) + B.reduce((a, b) => a + 2.4 * Math.max(0, .98 - b.q.ech) + 14 * Math.max(0, .76 - b.q.ech), 0) + bonus + r() * .08 }); };
    const pile = (ks, W, x, cb) => { const go = (i, y, acc) => { if (i === ks.length) { cb(acc, y - GAP); return; } for (const q of opt(ks[i], W)) if (y + q.h <= PLACE + 1) go(i + 1, y + q.h + GAP, [...acc, { k: ks[i], x, y, w: W, h: q.h, q }]); }; go(0, 0, []); };
    pile(['D', 'M', 'F'], LT, 0, B => pousser(B, .1));
    for (const u of [.3, .34, .38, .42, .46, .5, .54, .58, .62, .66, .7]) {
        const wa = Math.round((LT - GAP) * u), wb = LT - GAP - wa;
        const paire = (a, b, z, dessus, plus) => {
            for (const oa of opt(a, wa)) for (const ob of opt(b, wb)) {
                const H = Math.max(oa.h, ob.h), perte = Math.abs(oa.h - ob.h) / H; if (perte > .42) continue;
                for (const oz of opt(z, LT)) { const y0 = dessus ? oz.h + GAP : 0; pousser([{ k: a, x: 0, y: y0, w: wa, h: H, q: oa }, { k: b, x: wa + GAP, y: y0, w: wb, h: H, q: ob }, { k: z, x: 0, y: dessus ? 0 : H + GAP, w: LT, h: oz.h, q: oz }], perte * .5 + plus); }
            }
        };
        paire('D', 'M', 'F', false, 0);
        if (!F.des) continue;
        paire('M', 'F', 'D', true, 0); paire('D', 'F', 'M', false, .9);
        for (const [ks, z, cote] of [[['D', 'M'], 'F', 1], [['M', 'F'], 'D', 0]]) for (const oz of opt(z, wa)) pile(ks, wb, cote ? 0 : wa + GAP, (B, h) => { const H = Math.max(h, oz.h), perte = Math.abs(h - oz.h) / H; if (perte <= .34) pousser([...B, { k: z, x: cote ? wb + GAP : 0, y: 0, w: wa, h: oz.h, q: oz }], perte * .6); });
    }
    if (!sols.length) return null;
    sols.sort((a, b) => a.cout - b.cout);
    // L'AIR QUI RESTE SE PARTAGE — sauf autour d'une étape sans dessin (les lettres
    // se lisent sur les cartes) : sa ligne va se coller en bas.
    const S = sols[0], fixe = F.des ? 0 : S.B.find(b => b.k === 'F').h + GAP, k = (PLACE - fixe) / (S.h - fixe);
    const B = S.B.map(b => (b.k === 'F' && !F.des ? { ...b, y: PLACE - b.h } : { ...b, y: b.y * k }));
    for (const b of B) { const dessous = B.filter(z => z.y > b.y + 1 && z.x < b.x + b.w - 1 && b.x < z.x + z.w - 1).map(z => z.y); b.h = (dessous.length ? Math.min(...dessous) - GAP : PLACE) - b.y; }
    return B;
}

const feuille = (s, dit) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LARGE} ${HAUTE}" font-family="Outfit, system-ui, sans-serif" role="img" aria-label="${dit}">${s}</svg>`;

/** La page de l'élève. `rang` : son numéro, quand chacun a la sienne — c'est par lui qu'on retrouve le corrigé. */
export function pageEleve(P, rang = 0) {
    const { c } = P, b = TEINTES[c.teinte][1], F = FINS[c.F], n = P.mot.length, B = mettreEnPage(P);
    if (!B) throw new Error(`mot secret : la page ${c.n} ne tient pas sur la feuille`);
    const tete = p(BORDS[c.n % 5](), b, '') + ro(58, 56, 34, '#fff', '') + t(58, 56, c.n, 36, b, 800) + t(108, 31, c.titre, Math.min(41, 640 / (c.titre.length * .53)), '#fff', 800, 'start')
        + couper(c.phrase, 20.5, 745).map((l, i, L) => t(108, (L.length > 1 ? 66 : 76) + i * 24, l, 20.5, '#fff', 600, 'start')).join('') + c.tete.map((q, i) => ico(q, 990 - i * 90, 60, 84)).join('');
    const panneaux = B.map(q => {
        const x = 36 + q.x, y = HAUT + q.y, i = 'DMF'.indexOf(q.k), T = q.q.T, reste = q.h - 2 * PAD - T.h, o = q.q.o.pose ? q.q.o.pose(Math.max(0, reste - q.q.o.h)) : q.q.o, m = y + PAD + (T.h - 8) / 2, yt = m - (T.l.length - 1) * ZT * .64;
        return rr(x, +y.toFixed(1), q.w, +q.h.toFixed(1), 18, '#fff', b, 3) + ro(x + PAD + 18, m, 18, b, '') + t(x + PAD + 18, m, i + 1, 23, '#fff', 800)
            + T.l.map((l, j) => t(x + PAD + 46, yt + j * ZT * 1.28, l, ZT, ENC, 600, 'start')).join('') + (o.h ? g(x + PAD, y + PAD + T.h + (reste - o.h) / 2, o.s) : '');
    }).join('');
    const w = Math.min(104, 760 / n), x0 = 560 - n * w / 2, y0 = BAS + 8, marques = avecGommettes(P);
    const reponse = rr(36, y0, 978, 114, 18, b) + ico('locked-with-key', 84, y0 + 44, 58) + t(84, y0 + 92, 'Le mot', 20, '#fff', 800)
        + (F.tri ? t(x0 + 6, y0 + 92, 'petit', 21, '#fff', 700, 'start') + fleche(x0 + 66, y0 + 93, x0 + n * w - 76, y0 + 93, '#fff', 5) + t(x0 + n * w - 6, y0 + 92, 'grand', 21, '#fff', 700, 'end') : '')
        + suite(n, i => { const y = F.tri ? y0 + 10 : marques ? y0 + 40 : y0 + 22, h = F.tri ? 58 : marques ? 66 : 70; return (marques ? ro(x0 + i * w + w / 2, y0 + 21, 16, '#fff', '') + gom(i, x0 + i * w + w / 2, y0 + 21, 1.02) : '') + rr(x0 + i * w + 5, y, w - 10, h, 9, '#fff'); }).join('')
        + (rang ? t(980, y0 + 46, 'feuille', 15, '#fff', 600) + t(980, y0 + 70, rang, 25, '#fff', 800) : '');
    return feuille(fond(c) + tete + panneaux + reponse, `Page ${c.n}, ${c.titre}`);
}

/** Un corrigé : le mot, la valeur des dessins, chaque calcul, chaque lettre. `rang` : « feuille 3 », quand il y en a plusieurs. */
function corrige(P, rang) {
    const { c } = P, b = TEINTES[c.teinte][1], s = solution(P), n = P.mot.length;
    return {
        h: 96 + s.h,
        s: rr(0, 0, 978, 54, 13, b) + ro(30, 27, 19, '#fff', '') + t(30, 27, c.n, 21, b, 800) + t(62, 27, c.titre + (rang ? ` — feuille ${rang}` : ''), 25, '#fff', 800, 'start')
            + [...P.mot].map((L, i) => { const x = 964 - (n - i) * 39; return rr(x, 10, 35, 34, 6, '#fff') + t(x + 17.5, 27, L, 25, b, 800); }).join('')
            + t(6, 74, `${c.niveau}e : ${c.maths.join(', ')}`, 16, '#55607a', 600, 'start') + g(0, 94, s.s)
    };
}

/**
 * LES CORRIGÉS, PLUSIEURS PAR FEUILLE. Un corrigé tient dans un quart de page :
 * trente élèves, trente jeux de nombres, et le professeur n'imprime que dix
 * feuilles pour lui au lieu de trente.
 */
export function pagesCorrige(liste) {
    const pages = [[]]; let y = 40;
    liste.forEach((P, i) => {
        const q = corrige(P, liste.length > 1 ? i + 1 : 0);
        if (y + q.h > HAUTE - 40 && pages.at(-1).length) { pages.push([]); y = 40; }
        pages.at(-1).push(g(36, y, q.s)); y += q.h + 34;
    });
    return pages.map(l => feuille(rr(0, 0, LARGE, HAUTE, 0, '#fff') + l.join('') + t(36, HAUTE - 24, 'Dessins : Fluent Emoji (Microsoft, licence MIT).', 13, '#55607a', 600, 'start'), 'Corrigés'));
}

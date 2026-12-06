// LES VECTEURS SUR LE PAPIER — la relation de Chasles, flèches comprises.
//
// RÉMY, 6 décembre. À « ces exercices ne s'impriment pas en fiche : la fiche
// imprimée ne sait pas dessiner le pavage ni les flèches au-dessus des
// lettres. Si tu veux une version papier, je peux la faire » : « Oui fais le ».
//
// ── CE QUI MANQUAIT, ET CE QUE CE FICHIER APPORTE ────────────────────────
//
// La feuille de questions écrit du TEXTE. Or un vecteur ne s'écrit pas en
// texte : c'est deux lettres SOUS UNE FLÈCHE, et une fraction devant lui
// s'empile (« aucune fraction à plat »). Les générateurs donnent donc chaque
// égalité en JETONS (`sommeJetons`, `jetonsDuTexte`) : un vecteur, un signe,
// un coefficient. Ici on les POSE — une seule fois, en millimètres — et deux
// rendus lisent la même pose : l'aperçu (SVG) et la feuille (jsPDF). Ils ne
// peuvent donc pas diverger.
//
// ── SUR LE PAPIER, ON ÉCRIT ──────────────────────────────────────────────
//
// À l'écran on choisit parmi des propositions. Sur la feuille il n'y en a
// pas : un pointillé SOUS LA FLÈCHE, là où l'élève écrit ses deux lettres —
// ou la lettre qui manque, sur le pavage. Le corrigé l'écrit en vert.
//
// ── LE PAVAGE : UN PAR BLOC, QUATRE ÉGALITÉS ─────────────────────────────
//
// Comme l'exercice 69 du manuel. Vingt-quatre nœuds imprimés pour une seule
// lettre à trouver gâcheraient la page.

import { ENCRE, boiteDe, couperEnLignes, echapperSheet } from './socle.js';
import { pourPdf } from '../ficheRendu.js';
import {
    COLONNES, RANGEES, lettreDe, PAS_X, PAS_HX, PAS_HY
} from '../../core/generators/vecteursPavage.js';

const VERT = [47, 133, 90];
const NOIR = ENCRE.trait;
const POINTILLE = ENCRE.grille;
// LE PAVAGE EN POINTILLE SOUTENU : l'orange de l'écran tombe trop pâle à la
// photocopieuse, et ce sont ces côtés-là qu'on suit du doigt.
const COTE = [120, 128, 142];

/* ───────────────────────────── LA POSE DES JETONS ───────────────────────── */

/**
 * Les « … » pleins reçoivent la réponse quand on montre le corrigé. Deux
 * places, deux vecteurs : un chacun (AB = … + …). Une seule place : toute la
 * réponse y va (« 2 AC », « 0 »).
 */
function avecLaReponse(jetons, reponse) {
    const places = jetons.filter(j => j.t === 'vec' && j.nom === '…').length;
    if (!reponse || !places) return jetons;
    const vecs = reponse.filter(j => j.t === 'vec');
    let k = 0;
    const out = [];
    for (const j of jetons) {
        if (!(j.t === 'vec' && j.nom === '…')) { out.push(j); continue; }
        if (places > 1 && vecs.length === places) out.push({ ...vecs[k++], vert: true });
        else if (k++ === 0) out.push(...reponse.map(r => ({ ...r, vert: true })));
    }
    return out;
}

/**
 * LA POSE : les jetons deviennent des tracés, ligne de base en y = 0, départ
 * en x = 0. `mesure(texte, corps)` rend la largeur en millimètres — c'est la
 * seule chose que les deux rendus ne partagent pas.
 *
 * @param {Array} jetons
 * @param {number} corps   la hauteur des lettres, en mm
 * @param {Function} mesure
 * @param {object} [o]
 * @param {string} [o.lettre]   la lettre du corrigé, pour un « R… » du pavage
 * @returns {{largeur:number, traces:Array}}
 */
export function poserJetons(jetons, corps, mesure, o = {}) {
    const traces = [];
    let x = 0;
    const texte = (s, vert, c = corps, dy = 0) => {
        const w = mesure(s, c);
        traces.push({ k: 'texte', x, y: dy, s, corps: c, vert: !!vert });
        return w;
    };
    const place = corps * 1.25;          // la largeur d'UNE lettre à écrire
    jetons.forEach((j, i) => {
        if (j.t === 'op') {
            const marge = j.colle ? 0 : corps * 0.32;
            x += marge;
            x += texte(j.s, j.vert);
            x += j.colle ? corps * 0.08 : corps * 0.32;
        } else if (j.t === 'coef') {
            if (j.b) {
                // LA FRACTION S'EMPILE — jamais à plat.
                const c = corps * 0.72;
                const wh = mesure(j.h, c), wb = mesure(j.b, c);
                const w = Math.max(wh, wb) + corps * 0.2;
                traces.push({ k: 'texte', x: x + (w - wh) / 2, y: -corps * 0.52, s: j.h, corps: c, vert: !!j.vert });
                traces.push({ k: 'texte', x: x + (w - wb) / 2, y: corps * 0.5, s: j.b, corps: c, vert: !!j.vert });
                traces.push({ k: 'ligne', x1: x, y1: -corps * 0.36, x2: x + w, y2: -corps * 0.36, ep: 0.3, vert: !!j.vert });
                x += w;
            } else {
                x += texte(j.h, j.vert);
            }
            x += corps * 0.14;
        } else if (j.t === 'vec') {
            const x0 = x;
            const morceaux = j.nom.split('…');
            const aTrou = morceaux.length > 1;
            if (!aTrou) {
                x += texte(j.nom, j.vert);
            } else {
                const manque = 2 - j.nom.replace('…', '').length;   // 1 lettre (pavage) ou 2
                if (morceaux[0]) x += texte(morceaux[0], false);
                if (o.lettre) {
                    x += texte(o.lettre, true);
                } else {
                    const w = place * Math.max(1, manque);
                    traces.push({ k: 'pointille', x1: x + corps * 0.1, x2: x + w, y: corps * 0.14 });
                    x += w + corps * 0.1;
                }
                if (morceaux[1]) x += texte(morceaux[1], false);
            }
            // LA FLÈCHE, au-dessus de tout le vecteur — pointillé compris :
            // c'est elle qui dit « ce que tu écris ici est un vecteur ».
            const yf = -corps * 1.02;
            const x1 = x - corps * 0.02;
            const t = corps * 0.3;
            traces.push({ k: 'ligne', x1: x0 + corps * 0.04, y1: yf, x2: x1 - t * 0.8, y2: yf, ep: Math.max(0.25, corps * 0.07), vert: !!j.vert });
            traces.push({ k: 'pointe', pts: [[x1, yf], [x1 - t, yf - t * 0.42], [x1 - t, yf + t * 0.42]], vert: !!j.vert });
        }
        void i;
    });
    return { largeur: x, traces };
}

/** La pose, réduite jusqu'à tenir dans `dispo` millimètres. */
function poserDans(jetons, corps, dispo, mesure, o) {
    let c = corps;
    let p = poserJetons(jetons, c, mesure, o);
    for (let essai = 0; essai < 6 && p.largeur > dispo; essai++) {
        c *= Math.max(0.6, dispo / p.largeur) * 0.98;
        p = poserJetons(jetons, c, mesure, o);
    }
    return { ...p, corps: c };
}

/** Des tracés posés à l'origine, déplacés en (dx ; dy). */
const deplacer = (traces, dx, dy) => traces.map(t => {
    if (t.k === 'texte') return { ...t, x: t.x + dx, y: t.y + dy };
    if (t.k === 'ligne') return { ...t, x1: t.x1 + dx, x2: t.x2 + dx, y1: t.y1 + dy, y2: t.y2 + dy };
    if (t.k === 'pointille') return { ...t, x1: t.x1 + dx, x2: t.x2 + dx, y: t.y + dy };
    if (t.k === 'pointe') return { ...t, pts: t.pts.map(([x, y]) => [x + dx, y + dy]) };
    return t;
});

/* ───────────────────────────── LES DEUX BLOCS ───────────────────────────── */

/** « Simplifier avec Chasles » : la consigne, l'égalité, parfois le parallélogramme. */
export function blocCalcul(item, slot, solution, mesure) {
    const b = boiteDe(slot);
    const p = (item.meta && item.meta.papier) || { consigne: '', jetons: [], reponse: [] };
    const traces = [];
    const corpsQ = Math.max(2.6, Math.min(b.w / 30, 3.3));
    const lignes = couperEnLignes(p.consigne, Math.floor(b.w / (corpsQ * 0.5)), 2);
    lignes.forEach((l, i) => traces.push({
        k: 'texte', x: b.x + 1, y: b.y + corpsQ * (1.1 + i * 1.3), s: l, corps: corpsQ, maigre: true
    }));
    const haut = b.y + lignes.length * corpsQ * 1.3 + 1.5;
    const reste = b.y + b.h - haut;
    // LE PARALLÉLOGRAMME À DROITE, quand l'énoncé en parle : sans lui, « ABCD
    // est un parallélogramme » ne dit pas dans quel ordre tournent les lettres.
    let dispo = b.w - 4;
    if (p.parallelogramme) {
        const w = Math.min(b.w * 0.4, reste * 2.1, 46);
        const u = w / 280;
        const x0 = b.x + b.w - w - 1, y0 = haut + (reste - 140 * u) / 2;
        const [A, B, C, D] = p.parallelogramme;
        const P = { [A]: [30, 112], [B]: [190, 112], [C]: [250, 34], [D]: [90, 34] };
        const pt = (l) => [x0 + P[l][0] * u, y0 + P[l][1] * u];
        [[A, B], [B, C], [C, D], [D, A]].forEach(([m, n]) => {
            const [x1, y1] = pt(m), [x2, y2] = pt(n);
            traces.push({ k: 'ligne', x1, y1, x2, y2, ep: 0.4 });
        });
        const cl = Math.max(2.4, 30 * u);
        for (const l of [A, B, C, D]) {
            const [x, y] = pt(l);
            traces.push({ k: 'rond', x, y, r: 0.5 });
            traces.push({ k: 'texte', x, y: P[l][1] > 70 ? y + cl * 1.15 : y - cl * 0.45, s: l, corps: cl, centre: true });
        }
        dispo -= w + 3;
    }
    const jetons = solution ? avecLaReponse(p.jetons, p.reponse) : p.jetons;
    const corps = Math.max(3.2, Math.min(5.2, reste * 0.3, b.w / 17));
    const pose = poserDans(jetons, corps, dispo, mesure);
    // La ligne de base : au milieu de ce qui reste, la flèche comptée.
    const y = haut + reste / 2 + pose.corps * 0.55;
    traces.push(...deplacer(pose.traces, b.x + 3, y));
    return traces;
}

/** Le pavage, à l'échelle `u`, coin haut-gauche de sa boîte en (x0 ; y0). */
function tracesDuPavage(x0, y0, u) {
    const GAUCHE = 18, HAUT = 16;
    const xy = (i, j) => [x0 + (GAUCHE + i * PAS_X + j * PAS_HX) * u,
        y0 + (HAUT + (RANGEES - 1 - j) * PAS_HY) * u];
    const traces = [];
    const cote = (a, c) => traces.push({ k: 'ligne', x1: a[0], y1: a[1], x2: c[0], y2: c[1], ep: Math.max(0.25, 1.3 * u), teinte: COTE });
    for (let j = 0; j < RANGEES; j++) cote(xy(0, j), xy(COLONNES - 1, j));
    for (let i = 0; i < COLONNES; i++) cote(xy(i, 0), xy(i, RANGEES - 1));
    const cl = Math.max(2.3, 13.5 * u);
    for (let i = 0; i < COLONNES; i++) {
        for (let j = 0; j < RANGEES; j++) {
            const [x, y] = xy(i, j);
            traces.push({ k: 'rond', x, y, r: Math.max(0.45, 2.8 * u) });
            // LA LETTRE EN HAUT À GAUCHE DU NŒUD, comme dans le manuel : elle
            // tombe dans le parallélogramme voisin, jamais sur un côté.
            traces.push({ k: 'texte', x: x - 4.5 * u, y: y - 5 * u, s: lettreDe(i, j), corps: cl, droite: true });
        }
    }
    return traces;
}
/** L'encombrement du pavage, en unités du dessin. */
const PAVAGE_L = 18 + (COLONNES - 1) * PAS_X + (RANGEES - 1) * PAS_HX + 8;
const PAVAGE_H = 16 + (RANGEES - 1) * PAS_HY + 6;

/** « La Relation de Chasles » sur le pavage : le pavage et ses quatre égalités. */
export function blocPavage(item, slot, solution, mesure) {
    const b = boiteDe(slot);
    const egalites = (item.meta && item.meta.egalites) || [];
    const traces = [];
    // CÔTE À CÔTE quand le bloc est large (une colonne en portrait), L'UN SOUS
    // L'AUTRE sinon : le pavage ne doit jamais descendre sous sept millimètres
    // par parallélogramme, ou l'on ne suit plus un côté du doigt.
    const large = b.w / b.h > 1.7;
    const zoneP = large ? { x: b.x, y: b.y, w: b.w * 0.56, h: b.h }
        : { x: b.x, y: b.y, w: b.w, h: b.h * 0.56 };
    const u = Math.min(zoneP.w / PAVAGE_L, zoneP.h / PAVAGE_H);
    traces.push(...tracesDuPavage(zoneP.x + (zoneP.w - PAVAGE_L * u) / 2, zoneP.y + (zoneP.h - PAVAGE_H * u) / 2, u));
    const zoneE = large ? { x: b.x + b.w * 0.58, y: b.y, w: b.w * 0.42, h: b.h }
        : { x: b.x, y: b.y + b.h * 0.58, w: b.w, h: b.h * 0.42 };
    const cols = large ? 1 : 2;
    const rangs = Math.ceil(egalites.length / cols) || 1;
    const hr = zoneE.h / rangs, wc = zoneE.w / cols;
    egalites.forEach((e, k) => {
        const col = k % cols, rang = Math.floor(k / cols);
        const corps = Math.max(3, Math.min(4.8, hr * 0.3, wc / 12));
        const x = zoneE.x + col * wc + 1;
        const y = zoneE.y + rang * hr + hr / 2 + corps * 0.75;
        const num = `${k + 1}.`;
        const cn = corps * 0.8;
        traces.push({ k: 'texte', x, y, s: num, corps: cn, maigre: true });
        const dx = mesure(num, cn) + corps * 0.6;
        const pose = poserDans(e.jetons, corps, wc - dx - 3, mesure, solution ? { lettre: e.reponse } : {});
        traces.push(...deplacer(pose.traces, x + dx, y));
    });
    return traces;
}

/* ───────────────────────────── LES DEUX RENDUS ──────────────────────────── */

// L'APERÇU MESURE AVEC UN CANEVAS : c'est le navigateur qui dessinera, autant
// lui demander la largeur. Hors navigateur (une épreuve), une estimation.
let toile = null;
function mesureEcran(s, corps) {
    if (typeof document === 'undefined') return String(s).length * corps * 0.62;
    if (!toile) toile = document.createElement('canvas').getContext('2d');
    toile.font = 'bold 100px Helvetica, Arial, sans-serif';
    return toile.measureText(String(s)).width / 100 * corps;
}

const css = (t) => `rgb(${(t.vert ? VERT : (t.teinte || NOIR)).join(',')})`;

function enSvg(traces, k) {
    const T = (v) => (v * k).toFixed(2);
    let d = '';
    for (const t of traces) {
        if (t.k === 'texte') {
            const ancre = t.centre ? 'middle' : (t.droite ? 'end' : 'start');
            d += `<text x="${T(t.x)}" y="${T(t.y)}" font-size="${T(t.corps)}" text-anchor="${ancre}" `
                + `font-weight="${t.maigre ? 400 : 700}" fill="${css(t)}" `
                + `font-family="Helvetica, Arial, sans-serif">${echapperSheet(t.s)}</text>`;
        } else if (t.k === 'ligne') {
            d += `<line x1="${T(t.x1)}" y1="${T(t.y1)}" x2="${T(t.x2)}" y2="${T(t.y2)}" stroke="${css(t)}" `
                + `stroke-width="${T(t.ep)}" stroke-linecap="round"/>`;
        } else if (t.k === 'pointille') {
            d += `<line x1="${T(t.x1)}" y1="${T(t.y)}" x2="${T(t.x2)}" y2="${T(t.y)}" stroke="rgb(${POINTILLE.join(',')})" `
                + `stroke-width="${Math.max(1, 0.3 * k).toFixed(2)}" stroke-dasharray="${T(0.6)} ${T(0.9)}"/>`;
        } else if (t.k === 'pointe') {
            d += `<polygon points="${t.pts.map(([x, y]) => `${T(x)},${T(y)}`).join(' ')}" fill="${css(t)}"/>`;
        } else if (t.k === 'rond') {
            d += `<circle cx="${T(t.x)}" cy="${T(t.y)}" r="${T(t.r)}" fill="${css(t)}"/>`;
        }
    }
    return `<svg style="position:absolute; left:0; top:0; width:100%; height:100%; `
        + `overflow:visible; pointer-events:none">${d}</svg>`;
}

function enPdf(doc, traces, champ) {
    for (const t of traces) {
        const teinte = t.vert ? VERT : (t.teinte || NOIR);
        if (t.k === 'texte') {
            doc.setFont('helvetica', t.maigre ? 'normal' : 'bold');
            doc.setFontSize(t.corps / 0.3528);
            doc.setTextColor(...teinte);
            doc.text(pourPdf(t.s), t.x, t.y, t.centre ? { align: 'center' } : (t.droite ? { align: 'right' } : undefined));
        } else if (t.k === 'ligne') {
            doc.setDrawColor(...teinte);
            doc.setLineWidth(t.ep);
            doc.setLineCap('round');
            doc.line(t.x1, t.y1, t.x2, t.y2);
            doc.setLineCap('butt');
        } else if (t.k === 'pointille') {
            doc.setDrawColor(...POINTILLE);
            doc.setLineWidth(0.25);
            if (doc.setLineDashPattern) doc.setLineDashPattern([0.6, 0.9], 0);
            doc.line(t.x1, t.y, t.x2, t.y);
            if (doc.setLineDashPattern) doc.setLineDashPattern([], 0);
            // ON ÉCRIT SUR LE POINTILLÉ — voir `ligneReponsePdf` dans socle.js.
            if (typeof champ === 'function') champ(t.x1, t.y - 4.6, t.x2 - t.x1, 5);
        } else if (t.k === 'pointe') {
            doc.setFillColor(...teinte);
            doc.triangle(t.pts[0][0], t.pts[0][1], t.pts[1][0], t.pts[1][1], t.pts[2][0], t.pts[2][1], 'F');
        } else if (t.k === 'rond') {
            doc.setFillColor(...teinte);
            doc.circle(t.x, t.y, t.r, 'F');
        }
    }
    doc.setTextColor(...ENCRE.texte);
}

/** jsPDF mesure dans le corps courant : on le règle, on mesure. */
const mesurePdf = (doc) => (s, corps) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(corps / 0.3528);
    return doc.getTextWidth(pourPdf(String(s)));
};

export const RENDUS_VECTEURS = {
    vecteursCalcul: {
        // COURT : « — Solutions » s'y ajoute sur le corrigé, et le titre long
        // passait sous « Nom : » (vu sur la feuille).
        titre: 'La relation de Chasles',
        consigne: () => 'ÉCRIS LE VECTEUR QUI CONVIENT sur les pointillés, sous la flèche. '
            + 'La relation de Chasles : AB + BC = AC — quand un vecteur part du point où le '
            + 'précédent arrive, on ne garde que le premier point et le dernier. Soustraire un '
            + 'vecteur, c\'est ajouter son opposé : − AB = BA. Le vecteur nul se note 0.',
        previewGrille: (item, slot, k, solution) => enSvg(blocCalcul(item, slot, solution, mesureEcran), k),
        pdfGrille: (doc, item, slot, solution, champ) => enPdf(doc, blocCalcul(item, slot, solution, mesurePdf(doc)), champ),
        nomBloc: 'Calcul', nomBlocs: 'calculs',
        // LARGE ET BAS : une égalité tient sur une ligne, et l'on en veut douze
        // par page — c'est une feuille d'entraînement, pas une planche.
        proportions: { w: 1, h: 0.3 },
        disposition: { cols: 2, rows: 6, maxCols: 3, maxRows: 8 },
        parLigneDefaut: 2,
        titreAGauche: true
    },
    vecteursPavage: {
        titre: 'Vecteurs — sur le pavage',
        consigne: () => 'COMPLÈTE CHAQUE ÉGALITÉ PAR LA LETTRE QUI CONVIENT, en suivant les côtés '
            + 'du pavage avec le doigt — sans rien tracer. Un vecteur est un déplacement : on '
            + 'peut le faire partir de n\'importe quel point. Un signe moins retourne la flèche.',
        previewGrille: (item, slot, k, solution) => enSvg(blocPavage(item, slot, solution, mesureEcran), k),
        pdfGrille: (doc, item, slot, solution, champ) => enPdf(doc, blocPavage(item, slot, solution, mesurePdf(doc)), champ),
        nomBloc: 'Pavage', nomBlocs: 'pavages',
        proportions: { w: 1, h: 0.4 },
        // TROIS PAVAGES PAR PAGE, DOUZE ÉGALITÉS. En portrait de préférence :
        // couché, le pavage se tasse.
        disposition: { cols: 1, rows: 3, maxCols: 2, maxRows: 4 },
        parLigneDefaut: 1,
        portrait: true,
        titreAGauche: true
    }
};

// LA RELATION DE CHASLES, SUR UN PAVAGE DE PARALLÉLOGRAMMES — seconde.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 6 décembre : « As tu fais des exercices sur la relation de Chasles ? »
// — non, rien ne portait le mot —, puis « Le 1 » (les vecteurs de seconde)
// et « Je te donne des idées », avec deux photos de son manuel. L'idée qui
// porte tout ce fichier est l'exercice 69 : un pavage de parallélogrammes, des
// nœuds nommés A à X, et « Compléter les égalités suivantes par la lettre qui
// convient » — FS − NU = R… ; P… = −2/3 IL ; A… = 3AE + 2AB.
//
// ── LE PAVAGE, ET POURQUOI IL EST PENCHÉ ─────────────────────────────────
//
// Six colonnes de quatre nœuds, nommés colonne par colonne comme dans le
// manuel : A, B, C, D montent la première colonne, E, F, G, H la deuxième… Le
// nœud (i ; j) porte donc la lettre de rang 4i + j. MESURÉ sur la photo avant
// de l'écrire : les quatre égalités de l'exercice 69 tombent juste avec cette
// numérotation — FS − NU = RX, P… = −2/3 IL donne N, 3AE + 2AB donne O,
// −2AI − 2/3 AD depuis T donne B (voir tests/vecteursPavage.test.mjs).
//
// PENCHÉ, ET NON EN CARRÉS : sur un quadrillage droit, l'élève compte des
// carreaux « vers la droite, vers le haut » et croit que les vecteurs sont des
// coordonnées. Le pavage oblige à suivre les CÔTÉS — c'est toute la leçon : un
// vecteur est un déplacement, pas une position.
//
// ── LA LIGNE ROUGE ───────────────────────────────────────────────────────
//
// Rémy : « Je ne veux pas de construction géométrique avec des outils
// virtuels. » On ne TRACE donc rien : l'élève LIT le pavage et NOMME le point
// d'arrivée. L'exercice 68 du manuel, qui fait construire B, C et D sur un
// quadrillage, reste au cahier — c'est le geste.
//
// ── QUATRE PROPOSITIONS, ET CHAQUE LEURRE NOMME UNE FAUTE ────────────────
//
// La réponse est une lettre : elle ne se tape pas au pavé, elle se choisit.
// Les leurres ne sont pas tirés au hasard — chacun est le point où mène une
// faute précise du chapitre, et son `why` la nomme : recoller XY + ZW en XW
// sans que les lettres se touchent, ajouter au lieu de soustraire, oublier le
// signe d'un coefficient, échanger les deux coefficients d'une combinaison.
//
// ── SUR LA FEUILLE ───────────────────────────────────────────────────────
//
// Rémy : « Oui fais le ». Un bloc porte le pavage et QUATRE égalités, comme
// l'exercice 69 (`blocPapier`) ; ui/fiches/vecteurs.js le dessine. `ecrit`
// reste faux : la feuille de questions, elle, n'écrit que du texte.

import { makeItem, finalizeChoices } from '../items.js';
import {
    paramMarches, marchesCochees, marcheAuRang, conseilProgression, totalDe
} from '../progression.js';
import { fractionColonne } from '../maths/fractionColonne.js';

/* ───────────────────────────── LE PAVAGE ────────────────────────────────── */

export const COLONNES = 6;
export const RANGEES = 4;
export const LETTRES = 'ABCDEFGHIJKLMNOPQRSTUVWX';

/** La lettre du nœud (i ; j) — colonne i, rangée j —, ou null hors du pavage. */
export const lettreDe = (i, j) =>
    (i >= 0 && i < COLONNES && j >= 0 && j < RANGEES) ? LETTRES[RANGEES * i + j] : null;
/** Le nœud d'une lettre. */
export const noeudDe = (l) => {
    const k = LETTRES.indexOf(l);
    return k < 0 ? null : [Math.floor(k / RANGEES), k % RANGEES];
};
const dans = (p) => !!lettreDe(p[0], p[1]);
const plus = (p, v) => [p[0] + v[0], p[1] + v[1]];
const moins = (p, v) => [p[0] - v[0], p[1] - v[1]];
const vec = (a, b) => { const p = noeudDe(a), q = noeudDe(b); return [q[0] - p[0], q[1] - p[1]]; };
const nul = (v) => v[0] === 0 && v[1] === 0;
const egal = (p, q) => p[0] === q[0] && p[1] === q[1];
const lettre = (p) => lettreDe(p[0], p[1]);

/* ───────────────────────────── LES COEFFICIENTS ─────────────────────────── */

// Un coefficient est une fraction [haut, bas], bas > 0. Un vecteur multiplié
// doit tomber sur un nœud : on ne garde que ceux qui divisent juste.
const fois = (c, v) => {
    const x = c[0] * v[0], y = c[0] * v[1];
    if (x % c[1] !== 0 || y % c[1] !== 0) return null;
    return [x / c[1], y / c[1]];
};
const oppose = (c) => [-c[0], c[1]];

/** Le coefficient écrit en TEXTE — pour la voix, le carnet, la recherche. */
function coefTexte(c, premier) {
    const signe = c[0] < 0 ? '−' : (premier ? '' : '+');
    const a = Math.abs(c[0]);
    const corps = c[1] === 1 ? (a === 1 ? '' : String(a)) : `${a}/${c[1]}`;
    return { signe, corps };
}
/** Le même, MONTRÉ : la fraction en colonnes, jamais à plat. */
function coefHtml(c) {
    const a = Math.abs(c[0]);
    if (c[1] === 1) return a === 1 ? '' : String(a);
    return fractionColonne(String(a), String(c[1]));
}

/* ───────────────────────────── L'ÉCRITURE ───────────────────────────────── */

// UN VECTEUR SE MONTRE AVEC SA FLÈCHE. Une flèche de CSS au-dessus des deux
// lettres (`.vp-vec`, css/modules.css) : le texte reste deux lettres, il se
// copie, se lit à voix haute, et le « … » de la case à compléter se loge
// dessous comme une lettre.
export const vecHtml = (nom) => `<span class="vp-vec">${nom.replace('…', '<span class="vp-trou">…</span>')}</span>`;
export const vecTexte = (nom) => `vecteur ${nom}`;

/** Une somme de termes { c, nom } — en texte, et montrée. */
export function sommeTexte(termes) {
    return termes.map((t, k) => {
        const { signe, corps } = coefTexte(t.c, k === 0);
        // « −2/3 vecteur IL » collé en tête, « − vecteur NU » espacé ensuite :
        // c'est ainsi qu'on l'écrit, et c'est ce que la voix lit.
        const s = k === 0 ? signe : `${signe} `;
        return `${s}${corps ? `${corps} ` : ''}${vecTexte(t.nom)}`;
    }).join(' ');
}
export function sommeHtml(termes) {
    return termes.map((t, k) => {
        const neg = t.c[0] < 0;
        const signe = k === 0 ? (neg ? '−' : '') : (neg ? ' − ' : ' + ');
        const coef = coefHtml(t.c);
        return `${signe}${coef ? `<span class="vp-coef">${coef}</span>` : ''}${vecHtml(t.nom)}`;
    }).join('');
}

/**
 * LA MÊME SOMME EN JETONS, POUR LE PAPIER. La fiche PDF ne lit pas de HTML :
 * elle pose des morceaux — un vecteur (sa flèche se trace), un signe, un
 * coefficient (sa fraction s'empile). Rémy, 6 décembre, à « Si tu veux une
 * version papier, je peux la faire » : « Oui fais le ».
 *
 * Un « … » dans le nom d'un vecteur est la place où l'élève écrit.
 */
export function sommeJetons(termes) {
    const out = [];
    termes.forEach((t, k) => {
        const neg = t.c[0] < 0;
        if (k > 0 || neg) out.push({ t: 'op', s: neg ? '−' : '+', colle: k === 0 });
        const a = Math.abs(t.c[0]);
        if (t.c[1] !== 1) out.push({ t: 'coef', h: String(a), b: String(t.c[1]) });
        else if (a !== 1) out.push({ t: 'coef', h: String(a) });
        out.push({ t: 'vec', nom: t.nom });
    });
    return out;
}
/** Un côté d'égalité : une somme de termes, ou le nom du vecteur à compléter. */
const coteTexte = (c) => (Array.isArray(c) ? sommeTexte(c) : vecTexte(c));
const coteHtml = (c) => (Array.isArray(c) ? sommeHtml(c) : vecHtml(c));
const coteJetons = (c) => (Array.isArray(c) ? sommeJetons(c) : [{ t: 'vec', nom: c }]);

/* ───────────────────────────── LES PAS ──────────────────────────────────── */

// UN DÉPLACEMENT SE DIT EN PAS LE LONG DES CÔTÉS — c'est ce qu'on fait avec le
// doigt sur le pavage. « Vers le haut » suit les côtés penchés.
export function enPas(v) {
    const morceau = (n, plusMot, moinsMot) => {
        if (n === 0) return null;
        const k = Math.abs(n);
        return `${k} pas ${n > 0 ? plusMot : moinsMot}`;
    };
    const m = [morceau(v[0], 'vers la droite', 'vers la gauche'),
        morceau(v[1], 'vers le haut', 'vers le bas')].filter(Boolean);
    return m.length ? m.join(' et ') : 'aucun pas';
}

/* ───────────────────────────── LE DESSIN ────────────────────────────────── */

export const PAS_X = 52;      // un pas « vers la droite »
export const PAS_HX = 24;     // le décalage d'une rangée : c'est ce qui penche le pavage
export const PAS_HY = 40;     // un pas « vers le haut »
const BORD = 22;
const LARGEUR = BORD * 2 + (COLONNES - 1) * PAS_X + (RANGEES - 1) * PAS_HX;
const HAUTEUR = BORD * 2 + (RANGEES - 1) * PAS_HY + 6;
const xy = (p) => [BORD + p[0] * PAS_X + p[1] * PAS_HX, HAUTEUR - BORD - p[1] * PAS_HY];

export const TEINTES_VP = { a: '#2563eb', b: '#ea580c', chemin: '#7c3aed', resultat: '#0d9488' };

/**
 * Le pavage, et ce qu'on dessine dessus.
 * @param {object} [o]
 * @param {Array<{de:number[], a:number[], teinte:string, pointilles?:boolean, nom?:string}>} [o.fleches]
 * @param {number[]} [o.depart]   le nœud entouré d'où l'on part
 * @param {number[]} [o.arrivee]  le nœud entouré où l'on arrive (la réponse)
 */
export function pavageSvg(o = {}) {
    let g = '';
    // LES CÔTÉS : les « horizontales » d'abord, puis les côtés penchés.
    for (let j = 0; j < RANGEES; j++) {
        const [x1, y1] = xy([0, j]); const [x2, y2] = xy([COLONNES - 1, j]);
        g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    }
    for (let i = 0; i < COLONNES; i++) {
        const [x1, y1] = xy([i, 0]); const [x2, y2] = xy([i, RANGEES - 1]);
        g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    }
    let pts = '';
    for (let i = 0; i < COLONNES; i++) {
        for (let j = 0; j < RANGEES; j++) {
            const [x, y] = xy([i, j]);
            pts += `<circle cx="${x}" cy="${y}" r="2.6"/>`
                + `<text x="${x - 6}" y="${y - 6}" text-anchor="end">${lettreDe(i, j)}</text>`;
        }
    }
    let marques = '';
    const rond = (p, teinte) => {
        const [x, y] = xy(p);
        return `<circle cx="${x}" cy="${y}" r="8" fill="none" stroke="${teinte}" stroke-width="2.5"/>`;
    };
    if (o.depart) marques += rond(o.depart, TEINTES_VP.chemin);
    if (o.arrivee) marques += rond(o.arrivee, TEINTES_VP.resultat);
    for (const f of (o.fleches || [])) {
        if (egal(f.de, f.a)) continue;
        const [x1, y1] = xy(f.de); const [x2, y2] = xy(f.a);
        const L = Math.hypot(x2 - x1, y2 - y1);
        const ux = (x2 - x1) / L, uy = (y2 - y1) / L;
        // LA POINTE S'ARRÊTE AU BORD DU NŒUD, pour ne pas cacher sa lettre.
        const xf = x2 - ux * 4, yf = y2 - uy * 4;
        const xb = xf - ux * 10, yb = yf - uy * 10;
        marques += `<line x1="${x1}" y1="${y1}" x2="${xb}" y2="${yb}" stroke="${f.teinte}" stroke-width="3"`
            + `${f.pointilles ? ' stroke-dasharray="6 4"' : ''} stroke-linecap="round"/>`
            + `<path d="M ${xf} ${yf} L ${xb - uy * 5} ${yb + ux * 5} L ${xb + uy * 5} ${yb - ux * 5} z" fill="${f.teinte}"/>`;
    }
    return `<svg class="vp-pavage" viewBox="0 0 ${LARGEUR} ${HAUTEUR}" width="100%" role="img" `
        + 'aria-label="Un pavage de parallélogrammes, nœuds nommés de A à X">'
        + `<g stroke="#d97706" stroke-width="1.6" opacity=".75">${g}</g>`
        + `<g fill="currentColor" font-size="13" font-weight="700" font-family="system-ui, sans-serif">${pts}</g>`
        + marques + '</svg>';
}

/** Les flèches d'un chemin mises bout à bout depuis `depart`. */
function cheminDe(depart, pas, teinte = TEINTES_VP.chemin) {
    const fl = [];
    let p = depart;
    for (const v of pas) {
        const q = plus(p, v);
        fl.push({ de: p, a: q, teinte, pointilles: true });
        p = q;
    }
    return { fleches: fl, fin: p };
}

/* ───────────────────────────── LES MARCHES ──────────────────────────────── */

const S_CHASLES = 'geo.vecteur.chasles';
const S_MULTIPLE = 'geo.vecteur.multiple';

export const FAMILLES = {
    C: 'La relation de Chasles',
    M: 'Multiplier un vecteur'
};

export const MARCHES = [
    { id: 'chasles', nom: 'Chasles : les lettres se touchent (AB + BC = AC)', groupe: 'C', skill: S_CHASLES, diff: 1 },
    { id: 'somme', nom: 'Une somme dont les lettres ne se touchent pas', groupe: 'C', skill: S_CHASLES, diff: 2 },
    { id: 'debut', nom: 'Retrouver le point de DÉPART', groupe: 'C', skill: S_CHASLES, diff: 2 },
    { id: 'difference', nom: 'Une différence : FS − NU = R…', groupe: 'C', skill: S_CHASLES, diff: 3 },
    { id: 'multiple', nom: 'Un multiple : P… = −2/3 IL', groupe: 'M', skill: S_MULTIPLE, diff: 3 },
    { id: 'combinaison', nom: 'Une combinaison : A… = 3AE + 2AB', groupe: 'M', skill: S_MULTIPLE, diff: 4 }
];
const PAR_ID = new Map(MARCHES.map(m => [m.id, m]));
const LISTE = MARCHES.map(m => ({ id: m.id, nom: m.nom, groupe: m.groupe }));
export const marchesDeLaFamille = (groupe) => MARCHES.filter(m => m.groupe === groupe).map(m => m.id);

/** Un nœud au hasard. */
const unNoeud = (rng) => [rng.int(0, COLONNES - 1), rng.int(0, RANGEES - 1)];
/** Deux nœuds distincts, dont le vecteur n'est pas nul. */
function unVecteur(rng) {
    for (;;) {
        const p = unNoeud(rng), q = unNoeud(rng);
        if (!egal(p, q)) return { de: lettre(p), a: lettre(q), v: [q[0] - p[0], q[1] - p[1]] };
    }
}

export const vecteursPavageGenerator = {
    id: 'geo.vecteurs-pavage',
    label: 'Vecteurs sur un pavage',
    skills: [S_CHASLES, S_MULTIPLE],
    answerKinds: ['choice'],
    ecrit: false,
    conseil: (p) => conseilProgression(marchesCochees(p, LISTE).length),
    params: [paramMarches({ marches: LISTE, groupes: FAMILLES, mot: 'marche' })],

    generate(params = {}, ctx = {}) {
        const rng = ctx.rng;
        const id = marcheAuRang(Number(ctx.index) || 0, marchesCochees(params, LISTE),
            totalDe(ctx, params), params) || MARCHES[0].id;
        // SUR LA FEUILLE, UN BLOC = UN PAVAGE ET QUATRE ÉGALITÉS, comme
        // l'exercice 69 du manuel. Imprimer vingt-quatre nœuds pour une seule
        // lettre à trouver gâcherait la page ; et l'élève qui a repéré les
        // lettres une fois s'en sert quatre fois.
        if (ctx.papier) return blocPapier(rng, params, ctx);
        for (let essai = 0; essai < 400; essai++) {
            const q = FABRIQUES[PAR_ID.has(id) ? id : 'chasles'](rng);
            if (q) return item(rng, PAR_ID.has(id) ? id : 'chasles', q);
        }
        // Une garde, jamais atteinte en pratique (tests/vecteursPavage.test.mjs
        // tire mille questions par marche) : l'égalité du manuel.
        return item(rng, 'combinaison', COMBINAISON_DU_MANUEL());
    }
};

export const EGALITES_PAR_BLOC = 4;

function blocPapier(rng, params, ctx) {
    const cochees = marchesCochees(params, LISTE);
    const total = totalDe(ctx, params) * EGALITES_PAR_BLOC;
    const egalites = [];
    const vues = new Set();
    for (let j = 0; j < EGALITES_PAR_BLOC; j++) {
        const rang = (Number(ctx.index) || 0) * EGALITES_PAR_BLOC + j;
        const id = marcheAuRang(rang, cochees, total, params) || MARCHES[0].id;
        const marche = PAR_ID.has(id) ? id : 'chasles';
        let it = null;
        for (let essai = 0; essai < 600 && !it; essai++) {
            const q = FABRIQUES[marche](rng);
            if (!q) continue;
            const cand = item(rng, marche, q);
            // Pas deux fois la même égalité sous le même pavage.
            if (vues.has(cand.meta.clef) && essai < 500) continue;
            it = cand;
        }
        if (!it) it = item(rng, 'combinaison', COMBINAISON_DU_MANUEL());
        vues.add(it.meta.clef);
        egalites.push({ jetons: it.meta.jetons, reponse: it.answer, marche: it.meta.marche, texte: it.prompt.text });
    }
    const texte = egalites.map((e, k) => `${k + 1}. ${e.texte.slice(e.texte.indexOf(':') + 2)}`).join(' ');
    return makeItem({
        seed: rng.seed,
        generatorId: 'geo.vecteurs-pavage',
        skillId: PAR_ID.get(egalites[0].marche).skill,
        // `text`, ET NON `choice` : sur la feuille on ÉCRIT la lettre, il n'y a
        // pas de propositions — et `makeItem` refuse un choix sans choix.
        answerKind: 'text',
        prompt: { text: `Sur le pavage, complète par la lettre qui convient. ${texte}` },
        answer: egalites.map(e => e.reponse).join(' '),
        hints: [],
        meta: { egalites, theme: `vp-bloc-${ctx.index || 0}` }
    });
}

/* ──────────────────────────── L'ITEM, UNE FOIS ────────────────────────── */

/**
 * @param {object} q
 * @param {Array|string} q.gauche, q.droite   une somme de termes, ou le nom du vecteur à compléter
 * @param {string} q.reponse     la lettre
 * @param {Array<{lettre:string, why:string}>} q.fautes   les leurres qui nomment une faute
 * @param {string[]} q.hints
 * @param {string[]} q.schemas
 */
function item(rng, marche, q) {
    const m = PAR_ID.get(marche);
    const egalite = `${coteTexte(q.gauche)} = ${coteTexte(q.droite)}`;
    const text = `Sur le pavage, complète par la lettre qui convient : ${egalite}.`;
    const html = '<div class="game-question">Complète par la lettre qui convient :</div>'
        + `<div class="vp-egalite">${coteHtml(q.gauche)} = ${coteHtml(q.droite)}</div>`
        + `<div class="vp-figure">${pavageSvg()}</div>`;
    const vus = new Set([q.reponse]);
    const fautes = [];
    for (const f of q.fautes) {
        if (!f.lettre || vus.has(f.lettre)) continue;
        vus.add(f.lettre);
        fautes.push({ value: f.lettre, label: f.lettre, why: f.why });
    }
    const arrivee = noeudDe(q.reponse);
    return makeItem({
        seed: rng.seed,
        generatorId: 'geo.vecteurs-pavage',
        skillId: m.skill,
        answerKind: 'choice',
        prompt: { text, papier: text, html },
        answer: q.reponse,
        // LES BOUCHE-TROUS SONT DES VOISINS DE LA RÉPONSE : une lettre au bout
        // du pavage se repérerait comme absurde d'un regard, et la question se
        // jouerait à l'élimination plutôt qu'à la lecture.
        choices: finalizeChoices(rng, [
            { value: q.reponse, label: q.reponse, correct: true },
            ...fautes
        ], {
            count: 4,
            filler: (r) => {
                const p = [arrivee[0] + r.int(-2, 2), arrivee[1] + r.int(-1, 1)];
                return dans(p) ? lettre(p) : null;
            }
        }),
        hints: q.hints,
        schemas: q.schemas,
        explanation: q.hints[q.hints.length - 1],
        difficulty: m.diff,
        meta: { marche, famille: m.groupe, theme: `vp-${marche}`, clef: `${marche}|${egalite}`,
            // POUR LA FEUILLE — voir `jetonsDe` : l'égalité en morceaux, que
            // ui/fiches/vecteurs.js dessine avec ses flèches.
            jetons: [...coteJetons(q.gauche), { t: 'op', s: '=' }, ...coteJetons(q.droite)],
            schemaCorrection: q.schemas[q.schemas.length - 1] }
    });
}

const figure = (o) => `<div class="vp-figure">${pavageSvg(o)}</div>`;

/* ───────────────── C · CHASLES : LES LETTRES SE TOUCHENT ───────────────── */

function chasles(rng) {
    const n = rng.int(0, 2) === 0 ? 3 : 2;
    const pts = [unNoeud(rng)];
    while (pts.length < n + 1) {
        const p = unNoeud(rng);
        if (pts.some(x => egal(x, p))) continue;
        pts.push(p);
    }
    const L = pts.map(lettre);
    const termes = [];
    for (let k = 0; k < n; k++) termes.push({ c: [1, 1], nom: L[k] + L[k + 1] });
    const inconnue = `${L[0]}…`;
    const fin = L[n];
    const fl = [];
    for (let k = 0; k < n; k++) fl.push({ de: pts[k], a: pts[k + 1], teinte: k % 2 ? TEINTES_VP.b : TEINTES_VP.a });
    return {
        gauche: termes, droite: inconnue,
        reponse: fin,
        fautes: [
            { lettre: L[1], why: `Tu t'es arrêté au bout du premier vecteur. Les ${n} flèches se mettent BOUT À BOUT : on va jusqu'au bout de la dernière.` },
            { lettre: L[n - 1], why: `${L[n - 1]} est le début du dernier vecteur, pas sa fin. Chasles garde la PREMIÈRE lettre et la DERNIÈRE.` }
        ],
        hints: [
            'LA RELATION DE CHASLES : AB + BC = AC. Quand un vecteur part du point où le précédent arrive, on les met bout à bout. On ne garde que le premier point et le dernier : les lettres du milieu « se touchent » et disparaissent.',
            `Ici, les lettres du milieu se touchent : ${termes.map(t => t.nom).join(', ')}. On part de ${L[0]} et l'on suit les flèches.`,
            `${termes.map(t => t.nom).join(' + ')} = ${L[0]}${fin} : la lettre qui convient est ${fin}.`
        ],
        schemas: [
            figure({ fleches: fl }),
            figure({ fleches: fl, depart: pts[0] }),
            figure({ fleches: [...fl, { de: pts[0], a: pts[n], teinte: TEINTES_VP.resultat }], depart: pts[0], arrivee: pts[n] })
        ]
    };
}

/* ───────────── C · UNE SOMME DONT LES LETTRES NE SE TOUCHENT PAS ───────── */

function somme(rng) {
    const u = unVecteur(rng), w = unVecteur(rng);
    if (u.a === w.de || u.de === w.de) return null;   // ce serait la marche précédente, ou un piège flou
    const X = noeudDe(u.de), Y = noeudDe(u.a);
    const T = plus(Y, w.v);
    if (!dans(T) || egal(T, X)) return null;
    const recolle = w.a;                       // XY + ZW « = XW »
    const signe = moins(Y, w.v);
    const termes = [{ c: [1, 1], nom: u.de + u.a }, { c: [1, 1], nom: w.de + w.a }];
    const inconnue = `${u.de}…`;
    return {
        gauche: termes, droite: inconnue,
        reponse: lettre(T),
        fautes: [
            { lettre: recolle, why: `Tu as recollé les lettres : ${u.de}${u.a} + ${w.de}${w.a} n'est PAS ${u.de}${w.a}. Chasles ne colle deux vecteurs que si le second part du point où le premier arrive — ici, ${w.de}${w.a} ne part pas de ${u.a}.` },
            { lettre: dans(signe) ? lettre(signe) : null, why: `Tu as fait ${w.de}${w.a} à l'envers : depuis ${u.a}, il faut aller dans le MÊME sens que de ${w.de} vers ${w.a}.` }
        ],
        hints: [
            `${w.de}${w.a} ne part pas de ${u.a} : on ne peut pas encore appliquer Chasles. Mais un vecteur se DÉPLACE sans changer — même direction, même sens, même longueur. On le fait partir de ${u.a}.`,
            `${w.de}${w.a}, c'est ${enPas(w.v)}. Depuis ${u.a}, ces mêmes pas mènent en ${lettre(T)} : ${w.de}${w.a} = ${u.a}${lettre(T)}.`,
            `${u.de}${u.a} + ${w.de}${w.a} = ${u.de}${u.a} + ${u.a}${lettre(T)} = ${u.de}${lettre(T)} (Chasles) : la lettre qui convient est ${lettre(T)}.`
        ],
        schemas: [
            figure({ fleches: [{ de: X, a: Y, teinte: TEINTES_VP.a }, { de: noeudDe(w.de), a: noeudDe(w.a), teinte: TEINTES_VP.b }] }),
            figure({ fleches: [{ de: X, a: Y, teinte: TEINTES_VP.a }, { de: noeudDe(w.de), a: noeudDe(w.a), teinte: TEINTES_VP.b },
                { de: Y, a: T, teinte: TEINTES_VP.b, pointilles: true }], depart: Y }),
            figure({ fleches: [{ de: X, a: Y, teinte: TEINTES_VP.a }, { de: Y, a: T, teinte: TEINTES_VP.b, pointilles: true },
                { de: X, a: T, teinte: TEINTES_VP.resultat }], depart: X, arrivee: T })
        ]
    };
}

/* ───────────────────── C · RETROUVER LE POINT DE DÉPART ────────────────── */

function debut(rng) {
    const u = unVecteur(rng);
    const K = unNoeud(rng);
    const D = moins(K, u.v);
    if (!dans(D) || egal(K, noeudDe(u.a))) return null;
    const aLEnvers = plus(K, u.v);
    const inconnue = `…${lettre(K)}`;
    const termes = [{ c: [1, 1], nom: u.de + u.a }];
    return {
        gauche: inconnue, droite: termes,
        reponse: lettre(D),
        fautes: [
            { lettre: dans(aLEnvers) ? lettre(aLEnvers) : null, why: `Tu es PARTI de ${lettre(K)}. Or ${lettre(K)} est la fin du vecteur cherché : la lettre manquante est son DÉBUT. On remonte la flèche.` },
            { lettre: u.de, why: `${u.de} est le début de ${u.de}${u.a}, pas celui du vecteur cherché : les deux flèches sont pareilles, mais elles ne partent pas du même endroit.` }
        ],
        hints: [
            `La lettre manquante est la PREMIÈRE : on cherche le point d'où part une flèche qui ARRIVE en ${lettre(K)} et qui est la même que ${u.de}${u.a}.`,
            `${u.de}${u.a}, c'est ${enPas(u.v)}. Pour trouver le départ, on part de ${lettre(K)} et l'on fait le chemin à l'envers : ${enPas([-u.v[0], -u.v[1]])}.`,
            `On arrive en ${lettre(D)} : ${lettre(D)}${lettre(K)} = ${u.de}${u.a}. La lettre qui convient est ${lettre(D)}.`
        ],
        schemas: [
            figure({ fleches: [{ de: noeudDe(u.de), a: noeudDe(u.a), teinte: TEINTES_VP.a }], arrivee: null, depart: K }),
            figure({ fleches: [{ de: noeudDe(u.de), a: noeudDe(u.a), teinte: TEINTES_VP.a },
                { de: K, a: D, teinte: TEINTES_VP.chemin, pointilles: true }], depart: K }),
            figure({ fleches: [{ de: noeudDe(u.de), a: noeudDe(u.a), teinte: TEINTES_VP.a },
                { de: D, a: K, teinte: TEINTES_VP.resultat }], arrivee: D })
        ]
    };
}

/* ──────────────────── C · UNE DIFFÉRENCE : FS − NU = R… ────────────────── */

function difference(rng) {
    const u = unVecteur(rng), w = unVecteur(rng);
    if (u.de === w.de && u.a === w.a) return null;
    const R = unNoeud(rng);
    const d = [u.v[0] - w.v[0], u.v[1] - w.v[1]];
    if (nul(d)) return null;
    const fin = plus(R, d);
    const mi = plus(R, u.v);
    if (!dans(fin) || !dans(mi)) return null;
    const ajoute = plus(R, [u.v[0] + w.v[0], u.v[1] + w.v[1]]);
    const envers = moins(R, d);
    const oubli = mi;
    const termes = [{ c: [1, 1], nom: u.de + u.a }, { c: [-1, 1], nom: w.de + w.a }];
    const inconnue = `${lettre(R)}…`;
    return {
        gauche: termes, droite: inconnue,
        reponse: lettre(fin),
        fautes: [
            { lettre: dans(ajoute) ? lettre(ajoute) : null, why: `Tu as AJOUTÉ ${w.de}${w.a}. Le signe moins le retourne : − ${w.de}${w.a} = ${w.a}${w.de}, la même flèche dans l'autre sens.` },
            { lettre: dans(envers) ? lettre(envers) : null, why: `Tu as fait ${w.de}${w.a} − ${u.de}${u.a}, à l'envers : c'est ${u.de}${u.a} qu'on garde tel quel, et ${w.de}${w.a} qu'on retourne.` },
            { lettre: dans(oubli) ? lettre(oubli) : null, why: `Tu t'es arrêté après ${u.de}${u.a} : il reste à ajouter ${w.a}${w.de}.` }
        ],
        hints: [
            `SOUSTRAIRE UN VECTEUR, C'EST AJOUTER SON OPPOSÉ : − ${w.de}${w.a} = ${w.a}${w.de}. Donc ${u.de}${u.a} − ${w.de}${w.a} = ${u.de}${u.a} + ${w.a}${w.de}. Et l'on part de ${lettre(R)}.`,
            `Depuis ${lettre(R)} : ${u.de}${u.a}, c'est ${enPas(u.v)} — on arrive en ${lettre(mi)}. Puis ${w.a}${w.de}, c'est ${enPas([-w.v[0], -w.v[1]])}.`,
            `On arrive en ${lettre(fin)} : ${u.de}${u.a} − ${w.de}${w.a} = ${lettre(R)}${lettre(fin)}. La lettre qui convient est ${lettre(fin)}.`
        ],
        schemas: [
            figure({ fleches: [{ de: noeudDe(u.de), a: noeudDe(u.a), teinte: TEINTES_VP.a },
                { de: noeudDe(w.a), a: noeudDe(w.de), teinte: TEINTES_VP.b }], depart: R }),
            figure({ fleches: [{ de: R, a: mi, teinte: TEINTES_VP.a, pointilles: true },
                { de: mi, a: fin, teinte: TEINTES_VP.b, pointilles: true }], depart: R }),
            figure({ fleches: [{ de: R, a: mi, teinte: TEINTES_VP.a, pointilles: true },
                { de: mi, a: fin, teinte: TEINTES_VP.b, pointilles: true },
                { de: R, a: fin, teinte: TEINTES_VP.resultat }], depart: R, arrivee: fin })
        ]
    };
}

/* ─────────────────── M · UN MULTIPLE : P… = −2/3 IL ────────────────────── */

const COEFS_MULTIPLE = [[2, 1], [3, 1], [-1, 1], [-2, 1], [1, 2], [-1, 2], [3, 2], [-3, 2],
    [1, 3], [2, 3], [-2, 3], [4, 3]];

const ditCoef = (c) => {
    const a = Math.abs(c[0]);
    return `${c[0] < 0 ? '−' : ''}${c[1] === 1 ? a : `${a}/${c[1]}`}`;
};

function multiple(rng) {
    const c = rng.pick(COEFS_MULTIPLE);
    const u = unVecteur(rng);
    const kv = fois(c, u.v);
    if (!kv || nul(kv)) return null;
    const P = unNoeud(rng);
    const fin = plus(P, kv);
    if (!dans(fin)) return null;
    const signe = plus(P, [-kv[0], -kv[1]]);
    const sans = plus(P, u.v);
    const termes = [{ c, nom: u.de + u.a }];
    const inconnue = `${lettre(P)}…`;
    const sens = c[0] < 0
        ? `Le coefficient est NÉGATIF : on va dans le sens CONTRAIRE, de ${u.a} vers ${u.de}.`
        : `Le coefficient est positif : on garde le sens, de ${u.de} vers ${u.a}.`;
    const longueur = c[1] === 1
        ? `On fait ${Math.abs(c[0])} fois le trajet.`
        : `On fait ${Math.abs(c[0])} fois le ${c[1] === 2 ? 'demi' : 'tiers du'} trajet — ${u.de}${u.a} se coupe en ${c[1]} morceaux égaux, et l'on en prend ${Math.abs(c[0])}.`;
    return {
        gauche: inconnue, droite: termes,
        reponse: lettre(fin),
        fautes: [
            { lettre: dans(signe) ? lettre(signe) : null, why: c[0] < 0
                ? `Tu as oublié le signe moins : il RETOURNE la flèche. On va de ${u.a} vers ${u.de}, pas de ${u.de} vers ${u.a}.`
                : `Tu as retourné la flèche, alors que le coefficient est positif : on va de ${u.de} vers ${u.a}.` },
            { lettre: dans(sans) && !egal(sans, fin) ? lettre(sans) : null, why: `Tu as fait ${u.de}${u.a} une seule fois, sans le coefficient ${ditCoef(c)}. Il change la LONGUEUR du trajet.` }
        ],
        hints: [
            `${ditCoef(c)} × ${u.de}${u.a} a la MÊME DIRECTION que ${u.de}${u.a}. ${sens} ${longueur}`,
            `${u.de}${u.a}, c'est ${enPas(u.v)}. Donc ${ditCoef(c)} × ${u.de}${u.a}, c'est ${enPas(kv)} — et l'on part de ${lettre(P)}.`,
            `Depuis ${lettre(P)}, ${enPas(kv)} : on arrive en ${lettre(fin)}. La lettre qui convient est ${lettre(fin)}.`
        ],
        schemas: [
            figure({ fleches: [{ de: noeudDe(u.de), a: noeudDe(u.a), teinte: TEINTES_VP.a }], depart: P }),
            figure({ fleches: [{ de: noeudDe(u.de), a: noeudDe(u.a), teinte: TEINTES_VP.a },
                { de: P, a: fin, teinte: TEINTES_VP.chemin, pointilles: true }], depart: P }),
            figure({ fleches: [{ de: P, a: fin, teinte: TEINTES_VP.resultat }], depart: P, arrivee: fin })
        ]
    };
}

/* ─────────────── M · UNE COMBINAISON : A… = 3AE + 2AB ──────────────────── */

// Les vecteurs partent tous du même point, comme dans le manuel (AE, AB, AI,
// AD) : la combinaison se lit dans le repère du pavage. Le point de départ de
// l'inconnue, lui, peut être ailleurs — c'est « T… = −2AI − 2/3 AD ».
const BASES = [
    { nom: 'AE', v: [1, 0], coefs: [[1, 1], [2, 1], [3, 1], [-1, 1], [-2, 1], [-3, 1]] },
    { nom: 'AI', v: [2, 0], coefs: [[1, 1], [2, 1], [-1, 1], [-2, 1], [1, 2], [-1, 2], [3, 2], [-3, 2]] },
    { nom: 'AB', v: [0, 1], coefs: [[1, 1], [2, 1], [3, 1], [-1, 1], [-2, 1], [-3, 1]] },
    { nom: 'AD', v: [0, 3], coefs: [[1, 1], [-1, 1], [1, 3], [-1, 3], [2, 3], [-2, 3]] },
    { nom: 'AC', v: [0, 2], coefs: [[1, 1], [-1, 1], [1, 2], [-1, 2], [3, 2], [-3, 2]] }
];

function terme(rng, b) { return { c: rng.pick(b.coefs), b }; }

function combinaisonAvec(S, t1, t2) {
    const v1 = fois(t1.c, t1.b.v), v2 = fois(t2.c, t2.b.v);
    if (!v1 || !v2) return null;
    const fin = plus(plus(S, v1), v2);
    const mi = plus(S, v1);
    if (!dans(fin) || !dans(mi) || egal(fin, S)) return null;
    const echange = (() => {
        const a = fois(t2.c, t1.b.v), b = fois(t1.c, t2.b.v);
        return a && b ? plus(plus(S, a), b) : null;
    })();
    const signe1 = plus(plus(S, [-v1[0], -v1[1]]), v2);
    const signe2 = plus(plus(S, v1), [-v2[0], -v2[1]]);
    const termes = [{ c: t1.c, nom: t1.b.nom }, { c: t2.c, nom: t2.b.nom }];
    const inconnue = `${lettre(S)}…`;
    const ecrit = (t) => `${ditCoef(t.c)} × ${t.b.nom}`;
    return {
        gauche: inconnue, droite: termes,
        reponse: lettre(fin),
        fautes: [
            { lettre: echange && dans(echange) && !egal(echange, fin) ? lettre(echange) : null,
                why: `Tu as échangé les coefficients : ${ditCoef(t1.c)} va avec ${t1.b.nom}, et ${ditCoef(t2.c)} avec ${t2.b.nom}.` },
            { lettre: dans(signe1) ? lettre(signe1) : null, why: `Le signe de ${ecrit(t1)} s'est perdu : un coefficient ${t1.c[0] < 0 ? 'négatif' : 'positif'} ${t1.c[0] < 0 ? 'retourne' : 'garde'} le sens de ${t1.b.nom}.` },
            { lettre: dans(signe2) ? lettre(signe2) : null, why: `Le signe de ${ecrit(t2)} s'est perdu : un coefficient ${t2.c[0] < 0 ? 'négatif' : 'positif'} ${t2.c[0] < 0 ? 'retourne' : 'garde'} le sens de ${t2.b.nom}.` }
        ],
        hints: [
            `On traite chaque morceau SÉPARÉMENT. ${t1.b.nom}, c'est ${enPas(t1.b.v)} ; ${t2.b.nom}, c'est ${enPas(t2.b.v)}. Un coefficient négatif retourne la flèche.`,
            `${ecrit(t1)}, c'est ${enPas(v1)}. ${ecrit(t2)}, c'est ${enPas(v2)}. On les met BOUT À BOUT depuis ${lettre(S)} — c'est Chasles.`,
            `Depuis ${lettre(S)} : ${enPas(v1)} mène en ${lettre(mi)}, puis ${enPas(v2)} mène en ${lettre(fin)}. La lettre qui convient est ${lettre(fin)}.`
        ],
        schemas: [
            figure({ fleches: [{ de: [0, 0], a: t1.b.v, teinte: TEINTES_VP.a }, { de: [0, 0], a: t2.b.v, teinte: TEINTES_VP.b }], depart: S }),
            figure({ fleches: [{ de: S, a: mi, teinte: TEINTES_VP.a, pointilles: true },
                { de: mi, a: fin, teinte: TEINTES_VP.b, pointilles: true }], depart: S }),
            figure({ fleches: [{ de: S, a: mi, teinte: TEINTES_VP.a, pointilles: true },
                { de: mi, a: fin, teinte: TEINTES_VP.b, pointilles: true },
                { de: S, a: fin, teinte: TEINTES_VP.resultat }], depart: S, arrivee: fin })
        ]
    };
}

function combinaison(rng) {
    const i = rng.int(0, BASES.length - 1);
    let k = rng.int(0, BASES.length - 1);
    // DEUX DIRECTIONS DIFFÉRENTES : AE et AI sont colinéaires, AB, AC et AD aussi.
    const horizontale = (b) => b.v[1] === 0;
    if (horizontale(BASES[i]) === horizontale(BASES[k])) return null;
    const S = rng.int(0, 2) === 0 ? [0, 0] : unNoeud(rng);
    return combinaisonAvec(S, terme(rng, BASES[i]), terme(rng, BASES[k]));
}

/** « A… = 3AE + 2AB », mot pour mot : la garde du générateur. */
function COMBINAISON_DU_MANUEL() {
    return combinaisonAvec([0, 0], { c: [3, 1], b: BASES[0] }, { c: [2, 1], b: BASES[2] });
}

const FABRIQUES = { chasles, somme, debut, difference, multiple, combinaison };

/** Pour l'épreuve : les quatre égalités du manuel, recalculées sur ce pavage. */
export const pourLEpreuve = { vec, plus, fois, noeudDe, lettreDe, combinaisonAvec, BASES };

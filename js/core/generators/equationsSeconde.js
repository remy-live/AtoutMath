// ÉQUATIONS, INÉQUATIONS, SIGNES — le chapitre de calcul de la Seconde.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, 15 décembre : « commence par les trous du collège puis tous les trous
// du lycée ». Le programme de Seconde (BO spécial n° 1 du 22 janvier 2019,
// « Nombres et calculs », « Fonctions ») demande de résoudre une équation
// produit nul, une équation x² = a, une inéquation du premier degré, de
// donner le signe d'une expression affine, puis celui d'un produit ou d'un
// quotient par un tableau de signes. Le logiciel factorisait (l'échelle en sept
// barreaux) ; il ne résolvait rien.
//
// ── UNE MARCHE PAR GESTE, ET LES LEURRES SONT LES FAUTES DU CHAPITRE ────────
//
//   · produit nul : le signe gardé (x − 3 = 0 donne 3, pas −3), le « b/a » au
//     lieu de « −b/a », une seule solution sur deux ;
//   · x² = a : la racine négative oubliée, et « −√a » donnée pour a < 0 ;
//   · inéquation : le sens NON retourné quand on divise par un négatif — la
//     faute reine, et le premier leurre de chaque question où a < 0 ;
//   · tableau de signes : la règle des signes du produit appliquée de travers.
//
// Les ensembles s'écrivent comme au tableau : S = {−3 ; 5}, S = ∅, et les
// solutions d'une inéquation en intervalle, ]−∞ ; 3[, comme dans « Intervalles :
// les trois écritures ». Les fractions sont MONTRÉES en colonnes par l'activité
// (`afficherEnColonnes` sur chaque libellé) ; le texte les garde en ligne.
//
// Module sans DOM : il se teste sous Node.

import { makeItem, finalizeChoices } from '../items.js';
import { afficherEnColonnes } from '../maths/fractionColonne.js';
import {
    paramMarches, marchesCochees, marcheAuRang, conseilProgression, totalDe
} from '../progression.js';

export const MARCHES_EQUATIONS = [
    { id: 'produit-nul', nom: '1. Équation produit nul' },
    { id: 'carre', nom: '2. L\'équation x² = a' },
    { id: 'inequation', nom: '3. Inéquation du premier degré' },
    { id: 'signe-affine', nom: '4. Le signe de ax + b' },
    { id: 'tableau', nom: '5. Tableau de signes d\'un produit' },
    { id: 'quotient-nul', nom: '6. Équation quotient nul' }
];

const SKILL = 'alg.equations.seconde';

/* ── ÉCRIRE ─────────────────────────────────────────────────────────────── */

const pgcd = (a, b) => (b ? pgcd(b, a % b) : Math.abs(a));
/** Une fraction p/q réduite, signe au numérateur : « −3/2 », « 4 ». */
export function frac(p, q) {
    if (q < 0) { p = -p; q = -q; }
    const g = pgcd(p, q) || 1;
    p /= g; q /= g;
    const s = p < 0 ? '−' : '';
    return q === 1 ? `${s}${Math.abs(p)}` : `${s}${Math.abs(p)}/${q}`;
}
const valeur = (p, q) => p / q;
/** « 2x − 3 », « −x + 5 », « x » : une expression affine écrite comme au tableau. */
export function affine(a, b) {
    const ax = a === 1 ? 'x' : a === -1 ? '−x' : `${a < 0 ? '−' : ''}${Math.abs(a)}x`;
    if (b === 0) return ax;
    return `${ax} ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
}
/** Un ensemble de solutions, rangé dans l'ordre croissant. */
export function ensemble(sols) {
    if (!sols.length) return 'S = ∅';
    const tri = [...sols].sort((u, v) => valeur(...u) - valeur(...v));
    return `S = {${tri.map(s => frac(...s)).join(' ; ')}}`;
}
const INF = '+∞', MINF = '−∞';

/* ── TIRER ──────────────────────────────────────────────────────────────── */

const nonNul = (rng, a, b) => { let v = 0; while (v === 0) v = rng.int(a, b); return v; };

export function tirerEquation(rng, marche) {
    const choisir = (l) => l[rng.int(0, l.length - 1)];
    if (marche === 'produit-nul' || marche === 'tableau') {
        // (ax + b)(cx + d) avec des racines simples : a et c parmi ±1, ±2, ±3.
        const a = choisir([1, 1, 2, 3, -1]), c = choisir([1, 1, 2, -1]);
        const r1 = nonNul(rng, -6, 6), r2 = nonNul(rng, -6, 6);
        // b = −a·r1 donne la racine r1 quand a la divise ; sinon r1 devient −b/a fractionnaire.
        const b = -a * r1 + (a === 2 && rng.int(0, 2) === 0 ? 1 : 0);
        const d = -c * r2;
        if (-b * c === -d * a) return tirerEquation(rng, marche);   // deux fois la même racine
        return { marche, a, b, c, d };
    }
    if (marche === 'carre') {
        const cas = choisir(['carre', 'carre', 'non-carre', 'negatif', 'zero']);
        const n = rng.int(2, 12);
        const v = cas === 'carre' ? n * n : cas === 'non-carre' ? choisir([2, 3, 5, 7, 10, 11, 13]) : cas === 'negatif' ? -n * n : 0;
        return { marche, v, cas };
    }
    if (marche === 'inequation') {
        // ax + b (<, ≤, >, ≥) c, avec a négatif une fois sur deux : c'est là qu'on retourne.
        const a = nonNul(rng, -5, 5), b = rng.int(-9, 9);
        const k = rng.int(-6, 6);
        const c = a * k + b;                       // la borne tombe juste : x (op) k
        const op = choisir(['<', '≤', '>', '≥']);
        return { marche, a, b, c, op, k };
    }
    if (marche === 'signe-affine') {
        const a = nonNul(rng, -4, 4), r = nonNul(rng, -6, 6);
        return { marche, a, b: -a * r, r, demande: choisir(['positif', 'negatif']) };
    }
    // quotient nul : (ax + b)/(cx + d) = 0 → x = −b/a, à condition que cx + d ≠ 0.
    const a = choisir([1, 2, 3, -1]), r = nonNul(rng, -6, 6), c = choisir([1, 2, -1]), r2 = nonNul(rng, -6, 6);
    const piege = rng.int(0, 3) === 0;   // une fois sur quatre, la racine du numérateur est interdite
    return { marche, a, b: -a * r, c, d: -c * (piege ? r : r2 === r ? r + 1 : r2), r };
}

/* ── RÉSOUDRE ───────────────────────────────────────────────────────────── */

const SENS = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
/** L'ensemble solution d'une inéquation x (op) k, en intervalle. */
export function intervalle(op, k) {
    const kk = frac(k, 1);
    return {
        '<': `]${MINF} ; ${kk}[`, '≤': `]${MINF} ; ${kk}]`,
        '>': `]${kk} ; ${INF}[`, '≥': `[${kk} ; ${INF}[`
    }[op];
}

export function reponseEquation(t) {
    if (t.marche === 'produit-nul') return ensemble([[-t.b, t.a], [-t.d, t.c]]);
    if (t.marche === 'carre') {
        if (t.v < 0) return ensemble([]);
        if (t.v === 0) return ensemble([[0, 1]]);
        if (t.cas === 'carre') { const n = Math.sqrt(t.v); return ensemble([[-n, 1], [n, 1]]); }
        return `S = {−√${t.v} ; √${t.v}}`;
    }
    if (t.marche === 'inequation') return `S = ${intervalle(t.a > 0 ? t.op : SENS[t.op], t.k)}`;
    if (t.marche === 'signe-affine') {
        // ax + b ≥ 0 si et seulement si x ≥ r si a > 0, x ≤ r si a < 0.
        const op = (t.demande === 'positif') === (t.a > 0) ? '≥' : '≤';
        return `x ${op} ${frac(t.r, 1)}`;
    }
    if (t.marche === 'tableau') return signeProduitEntre(t);
    const interdit = -t.d / t.c === t.r;
    return interdit ? ensemble([]) : ensemble([[t.r, 1]]);
}

/** TABLEAU : le signe du produit ENTRE les deux racines — la case du milieu. */
export function signeProduitEntre(t) {
    // ON LIT LE SIGNE EN UN POINT DU MILIEU, comme l'élève le ferait avec une
    // valeur test : plus sûr qu'une formule sur les signes de a et c.
    const m = milieu(t);
    return (t.a * m + t.b) * (t.c * m + t.d) > 0 ? 'Positif' : 'Négatif';
}
/** Un x strictement entre les deux racines. */
export const milieu = (t) => (-t.b / t.a + -t.d / t.c) / 2;

export function enonceEquation(t) {
    if (t.marche === 'produit-nul') return `Résous l'équation (${affine(t.a, t.b)})(${affine(t.c, t.d)}) = 0.`;
    if (t.marche === 'carre') return `Résous l'équation x² = ${t.v < 0 ? '−' : ''}${Math.abs(t.v)}.`;
    if (t.marche === 'inequation') return `Résous l'inéquation ${affine(t.a, t.b)} ${t.op} ${t.c < 0 ? '−' : ''}${Math.abs(t.c)}.`;
    if (t.marche === 'signe-affine') return `Pour quelles valeurs de x l'expression ${affine(t.a, t.b)} est-elle ${t.demande === 'positif' ? 'positive' : 'négative'} ?`;
    if (t.marche === 'tableau') {
        const [g, d] = [-t.b / t.a, -t.d / t.c].sort((u, v) => u - v);
        return `Quel est le signe de (${affine(t.a, t.b)})(${affine(t.c, t.d)}) quand x est compris entre ${frac(...fracDe(g))} et ${frac(...fracDe(d))} ?`;
    }
    return `Résous l'équation (${affine(t.a, t.b)})/(${affine(t.c, t.d)}) = 0.`;
}
/** Un décimal simple (demis, tiers) → [p, q]. */
function fracDe(x) {
    for (const q of [1, 2, 3]) if (Math.abs(Math.round(x * q) - x * q) < 1e-9) return [Math.round(x * q), q];
    return [Math.round(x * 6), 6];
}

/* ── EXPLIQUER, ET LES LEURRES ──────────────────────────────────────────── */

export function expliquerEquation(t) {
    if (t.marche === 'produit-nul') {
        return `Un produit est nul si et seulement si l'un de ses facteurs est nul : ${affine(t.a, t.b)} = 0 ou ${affine(t.c, t.d)} = 0, `
            + `soit x = ${frac(-t.b, t.a)} ou x = ${frac(-t.d, t.c)}. ${reponseEquation(t)}.`;
    }
    if (t.marche === 'carre') {
        if (t.v < 0) return `Un carré n'est jamais négatif : x² = ${t.v < 0 ? '−' : ''}${Math.abs(t.v)} n'a pas de solution. S = ∅.`;
        if (t.v === 0) return 'Seul 0 a pour carré 0. S = {0}.';
        return `Deux nombres ont pour carré ${t.v} : la racine et son opposé. ${reponseEquation(t)}. Oublier la solution négative est la faute la plus fréquente.`;
    }
    if (t.marche === 'inequation') {
        // LE VRAI SIGNE MOINS PARTOUT, et pas d'étape « − 0 » quand b est nul.
        const n = (x) => frac(x, 1);
        const etape = t.b === 0 ? ''
            : `On ${t.b > 0 ? 'retire' : 'ajoute'} ${Math.abs(t.b)} des deux côtés : ${affine(t.a, 0)} ${t.op} ${n(t.c - t.b)}. `;
        const div = t.a > 0
            ? `On divise par ${t.a}, qui est POSITIF : le sens ne change pas. x ${t.op} ${n(t.k)}.`
            : `On divise par ${n(t.a)}, qui est NÉGATIF : le sens de l'inégalité CHANGE. x ${SENS[t.op]} ${n(t.k)}.`;
        return `${etape}${div} ${reponseEquation(t)}.`;
    }
    if (t.marche === 'signe-affine') {
        return `${affine(t.a, t.b)} s'annule en x = ${frac(t.r, 1)}. Son coefficient de x, ${frac(t.a, 1)}, est ${t.a > 0 ? 'positif : l\'expression est négative avant, positive après' : 'négatif : l\'expression est positive avant, négative après'}. `
            + `Elle est donc ${t.demande === 'positif' ? 'positive' : 'négative'} pour ${reponseEquation(t)}.`;
    }
    if (t.marche === 'tableau') {
        const m = milieu(t);
        const s1 = t.a * m + t.b > 0 ? 'positif' : 'négatif', s2 = t.c * m + t.d > 0 ? 'positif' : 'négatif';
        const mm = String(Math.round(m * 100) / 100).replace('.', ',').replace('-', '−');
        return `Chaque facteur garde son signe entre les deux racines. Prends une valeur test entre elles, x = ${mm} : `
            + `${affine(t.a, t.b)} est ${s1}, ${affine(t.c, t.d)} est ${s2}. `
            + `${s1 === s2 ? 'Deux signes pareils' : 'Deux signes contraires'} : le produit est ${reponseEquation(t).toLowerCase()}.`;
    }
    const interdit = -t.d / t.c === t.r;
    return `Un quotient est nul si et seulement si son numérateur est nul ET son dénominateur ne l'est pas. `
        + `${affine(t.a, t.b)} = 0 donne x = ${frac(t.r, 1)} ; `
        + (interdit ? `mais pour x = ${frac(t.r, 1)}, le dénominateur vaut 0 : cette valeur est INTERDITE. S = ∅.`
            : `pour cette valeur, ${affine(t.c, t.d)} ≠ 0. ${reponseEquation(t)}.`);
}

export function leurresEquation(t) {
    const juste = reponseEquation(t);
    let brut;
    if (t.marche === 'produit-nul') {
        brut = [
            { value: ensemble([[t.b, t.a], [t.d, t.c]]), why: 'Le signe est resté : x − 3 = 0 donne x = 3, pas −3.' },
            { value: ensemble([[-t.a, t.b || 1], [-t.c, t.d || 1]]), why: 'Tu as divisé à l\'envers : ax + b = 0 donne x = −b/a.' },
            { value: ensemble([[-t.b, t.a]]), why: 'Il y a DEUX facteurs : chacun donne une solution.' },
            { value: ensemble([[-t.d, t.c]]), why: 'Il y a DEUX facteurs : chacun donne une solution.' },
            { value: ensemble([[t.b, t.a], [-t.d, t.c]]), why: 'Le signe est resté dans le premier facteur.' }
        ];
    } else if (t.marche === 'carre') {
        const n = Math.sqrt(Math.abs(t.v));
        const r = Number.isInteger(n) ? String(n) : `√${Math.abs(t.v)}`;
        brut = t.v < 0
            ? [{ value: `S = {−${r} ; ${r}}`, why: 'Un carré n\'est jamais négatif : aucun nombre n\'a pour carré un nombre négatif.' },
                { value: `S = {−${r}}`, why: '(−a)² est POSITIF : le carré d\'un négatif n\'est pas négatif.' },
                { value: 'S = {0}', why: '0² = 0, pas un nombre négatif.' }]
            : t.v === 0
                ? [{ value: 'S = ∅', why: '0² = 0 : 0 est solution.' }, { value: 'S = {−1 ; 1}', why: '1² = 1, pas 0.' }]
                : [{ value: `S = {${r}}`, why: 'Il manque la solution NÉGATIVE : (−a)² = a² aussi.' },
                    { value: `S = {${t.v / 2}}`, why: 'x² n\'est pas 2x : on cherche un nombre qui, multiplié par lui-même, donne le résultat.' },
                    { value: 'S = ∅', why: `Il y a des solutions : ${t.v} est positif.` }];
    } else if (t.marche === 'inequation') {
        brut = [
            { value: `S = ${intervalle(t.a > 0 ? SENS[t.op] : t.op, t.k)}`, why: t.a < 0 ? 'Tu as divisé par un NÉGATIF sans changer le sens de l\'inégalité.' : 'On divise par un positif : le sens ne change pas.' },
            { value: `S = ${intervalle(t.a > 0 ? t.op : SENS[t.op], -t.k)}`, why: 'Le signe du nombre a changé en route : refais le passage de b de l\'autre côté.' },
            { value: `S = ${intervalle({ '<': '≤', '≤': '<', '>': '≥', '≥': '>' }[t.a > 0 ? t.op : SENS[t.op]], t.k)}`, why: 'Le crochet n\'est pas le bon : « strictement » exclut la borne, « ou égal » l\'inclut.' }
        ];
    } else if (t.marche === 'signe-affine') {
        const autre = { '≥': '≤', '≤': '≥' };
        const op = juste.includes('≥') ? '≥' : '≤';
        brut = [
            { value: `x ${autre[op]} ${frac(t.r, 1)}`, why: t.a < 0 ? 'Le coefficient de x est NÉGATIF : l\'expression DÉCROÎT, elle est positive avant sa racine.' : 'Le coefficient de x est positif : l\'expression est négative avant sa racine, positive après.' },
            { value: `x ${op} ${frac(-t.r, 1)}`, why: `L'expression s'annule en ${frac(t.r, 1)}, pas en ${frac(-t.r, 1)} : résous ${affine(t.a, t.b)} = 0.` },
            { value: `x ${autre[op]} ${frac(-t.r, 1)}`, why: 'Le signe de la racine et le sens sont tous deux à revoir.' }
        ];
    } else if (t.marche === 'tableau') {
        brut = [{ value: juste === 'Positif' ? 'Négatif' : 'Positif', why: 'Regarde le signe de CHAQUE facteur entre les deux racines, puis applique la règle des signes.' },
            { value: 'Nul', why: 'Le produit n\'est nul qu\'AUX racines, pas entre elles.' }];
    } else {
        const interdit = -t.d / t.c === t.r;
        brut = interdit
            ? [{ value: ensemble([[t.r, 1]]), why: `Pour x = ${frac(t.r, 1)}, le dénominateur est nul : on ne divise pas par 0.` },
                { value: ensemble([[-t.r, 1]]), why: 'Le signe de la racine est faux, et cette valeur ne rend pas le numérateur nul.' }]
            : [{ value: ensemble([[t.r, 1], [-t.d, t.c]]), why: 'La racine du DÉNOMINATEUR est une valeur interdite, pas une solution.' },
                { value: ensemble([[-t.d, t.c]]), why: 'C\'est la valeur interdite : elle annule le dénominateur.' },
                { value: ensemble([]), why: `Le numérateur s'annule en ${frac(t.r, 1)}, et le dénominateur n'y est pas nul.` }];
    }
    const vus = new Set([juste]);
    return brut.filter(l => { if (vus.has(l.value)) return false; vus.add(l.value); return true; });
}

function indicesDe(t) {
    return {
        'produit-nul': ['Un produit est nul si l\'un de ses facteurs est nul.', 'Résous chaque facteur = 0 séparément.'],
        carre: ['Un carré n\'est jamais négatif.', 'Si a > 0, deux nombres ont pour carré a : √a et −√a.'],
        inequation: ['Isole x comme dans une équation.', 'Quand on multiplie ou divise par un NÉGATIF, le sens de l\'inégalité change.'],
        'signe-affine': ['Cherche d\'abord où l\'expression s\'annule.', 'Puis regarde le signe du coefficient de x : positif, elle monte ; négatif, elle descend.'],
        tableau: ['Fais une ligne par facteur dans le tableau de signes.', 'Entre les racines, lis le signe de chaque facteur, puis multiplie les signes.'],
        'quotient-nul': ['Un quotient est nul si son numérateur est nul…', '… ET si son dénominateur n\'est pas nul : cherche la valeur interdite.']
    }[t.marche];
}

export const equationsSecondeGenerator = {
    id: 'alg.equations-seconde',
    label: 'Équations, inéquations, signes',
    skills: [SKILL],
    answerKinds: ['choice'],
    fractions: true,
    conseil: (p) => conseilProgression(marchesCochees(p, MARCHES_EQUATIONS).length),
    params: [paramMarches({ marches: MARCHES_EQUATIONS, mot: 'étape' })],

    generate(params, ctx) {
        const rng = ctx.rng;
        const id = marcheAuRang(ctx.index ?? 0, marchesCochees(params, MARCHES_EQUATIONS),
            totalDe(ctx, params), params);
        const t = tirerEquation(rng, id);
        const enonce = enonceEquation(t);
        const juste = reponseEquation(t);
        const leurres = leurresEquation(t);
        const choix = id === 'tableau'
            ? ['Positif', 'Négatif', 'Nul'].map(v => ({ value: v, label: v, correct: v === juste,
                why: v === juste ? undefined : (leurres.find(l => l.value === v) || {}).why }))
            : finalizeChoices(rng, [
                { value: juste, label: juste, correct: true },
                ...leurres.slice(0, 3).map(l => ({ value: l.value, label: l.value, correct: false, why: l.why }))
            ]);
        return makeItem({
            seed: rng.seed,
            generatorId: 'alg.equations-seconde',
            skillId: SKILL,
            answerKind: 'choice',
            prompt: { text: enonce, html: `<div class="game-question">${afficherEnColonnes(enonce)}</div>` },
            answer: juste,
            choices: choix,
            reponsePapier: juste,
            hints: indicesDe(t),
            explanation: expliquerEquation(t),
            difficulty: { 'produit-nul': 2, carre: 2, inequation: 3, 'signe-affine': 3, tableau: 4, 'quotient-nul': 4 }[id] || 3,
            meta: { marche: id, titre: (MARCHES_EQUATIONS.find(m => m.id === id) || {}).nom }
        });
    }
};

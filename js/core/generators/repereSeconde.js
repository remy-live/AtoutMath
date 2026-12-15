// LA GÉOMÉTRIE REPÉRÉE DE SECONDE : milieu, distance, vecteurs, droites.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, 15 décembre : « commence par les trous du collège puis tous les trous
// du lycée ». Le programme de Seconde (« Géométrie », « Vecteurs et repérage »,
// « Droites et systèmes ») : coordonnées du milieu, distance dans un repère
// orthonormé, coordonnées d'un vecteur, colinéarité (déterminant), quatrième
// sommet d'un parallélogramme ; puis coefficient directeur, équation réduite,
// droites parallèles, système de deux équations. Les vecteurs de la maison
// (Chasles, combinaisons) ne travaillaient pas avec des coordonnées.
//
// DEUX EXERCICES, UN MODULE : `repere` et `droites` partagent le dessin du
// repère et les écritures. Chaque question qui parle de points les MONTRE dans
// un repère gradué — Rémy, au premier chapitre de Seconde : « il faut toujours
// un support visuel ».
//
// LA LIGNE ROUGE TIENT : on calcule et on lit, on ne construit rien.
//
// Module sans DOM : il se teste sous Node.

import { makeItem, finalizeChoices } from '../items.js';
import {
    paramMarches, marchesCochees, marcheAuRang, conseilProgression, totalDe
} from '../progression.js';
import { figure } from '../figures.js';
import { afficherEnColonnes } from '../maths/fractionColonne.js';

export const MARCHES_REPERE = [
    { id: 'milieu', nom: '1. Les coordonnées du milieu' },
    { id: 'vecteur', nom: '2. Les coordonnées d\'un vecteur' },
    { id: 'distance', nom: '3. La distance AB' },
    { id: 'parallelogramme', nom: '4. Le quatrième sommet' },
    { id: 'colineaires', nom: '5. Vecteurs colinéaires ?' }
];
export const MARCHES_DROITES = [
    { id: 'coef', nom: '1. Le coefficient directeur' },
    { id: 'lire', nom: '2. Lire l\'équation sur le graphique' },
    { id: 'equation', nom: '3. L\'équation par deux points' },
    { id: 'appartient', nom: '4. Le point est-il sur la droite ?' },
    { id: 'parallele', nom: '5. Droites parallèles' },
    { id: 'systeme', nom: '6. Système de deux équations' }
];

/* ── ÉCRIRE ─────────────────────────────────────────────────────────────── */

const m = (n) => (n < 0 ? `−${-n}` : `${n}`);
/** UN NÉGATIF QUI SUIT UNE OPÉRATION, OU QU'ON ÉLÈVE AU CARRÉ, PREND SES PARENTHÈSES : « −4² » vaut −16. */
const pm = (n) => (n < 0 ? `(−${-n})` : `${n}`);
const pgcd = (a, b) => (b ? pgcd(b, a % b) : Math.abs(a));
/** Une fraction réduite, signe devant : « −3/2 », « 4 ». */
export function frac(p, q) {
    if (q < 0) { p = -p; q = -q; }
    const g = pgcd(p, q) || 1;
    p /= g; q /= g;
    return q === 1 ? m(p) : `${p < 0 ? '−' : ''}${Math.abs(p)}/${q}`;
}
/** Une demi-somme : « 3 », « 5/2 ». */
const demi = (s) => frac(s, 2);
const point = (x, y) => `(${x} ; ${y})`;
/** « y = 2x − 3 », « y = −x/2 + 1 », « y = 4 ». */
export function eqReduite(pn, pd, b) {
    // pente pn/pd, ordonnée à l'origine b (entier).
    const g = pgcd(pn, pd) || 1; let n = pn / g, d = pd / g;
    if (d < 0) { n = -n; d = -d; }
    let ax;
    if (n === 0) ax = '';
    else if (d === 1) ax = n === 1 ? 'x' : n === -1 ? '−x' : `${m(n)}x`;
    else ax = `${n < 0 ? '−' : ''}${Math.abs(n)}/${d} x`;
    if (!ax) return `y = ${m(b)}`;
    return b === 0 ? `y = ${ax}` : `y = ${ax} ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
}

/* ── LE REPÈRE ──────────────────────────────────────────────────────────── */

const N = 7;   // le repère va de −N à N sur chaque axe
/**
 * UN REPÈRE ORTHONORMÉ GRADUÉ, ses points nommés, et peut-être une droite.
 * Les teintes sont dans le dessin (une ligne SVG sans couleur est invisible).
 */
export function repereSvg({ points = [], droites = [], fleches = [] } = {}) {
    const P = 17, O = N * P + 14, L = 2 * O;
    const X = (x) => O + x * P, Y = (y) => O - y * P;
    let g = '';
    for (let i = -N; i <= N; i++) {
        g += `<line x1="${X(i)}" y1="${Y(N)}" x2="${X(i)}" y2="${Y(-N)}"/><line x1="${X(-N)}" y1="${Y(i)}" x2="${X(N)}" y2="${Y(i)}"/>`;
    }
    const dr = droites.map(({ a, b, teinte }) => {
        // y = a x + b, coupée au cadre.
        const x1 = -N, x2 = N;
        return `<line x1="${X(x1)}" y1="${Y(a * x1 + b)}" x2="${X(x2)}" y2="${Y(a * x2 + b)}" stroke="${teinte || 'var(--primary, #4f46e5)'}" stroke-width="2.6"/>`;
    }).join('');
    const fl = fleches.map(({ de, a }) => {
        const [x1, y1] = [X(de[0]), Y(de[1])], [x2, y2] = [X(a[0]), Y(a[1])];
        const lg = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / lg, uy = (y2 - y1) / lg;
        return `<line x1="${x1}" y1="${y1}" x2="${(x2 - ux * 8).toFixed(1)}" y2="${(y2 - uy * 8).toFixed(1)}" stroke="var(--primary, #4f46e5)" stroke-width="2.4"/>`
            + `<path d="M ${x2} ${y2} L ${(x2 - ux * 10 - uy * 5).toFixed(1)} ${(y2 - uy * 10 + ux * 5).toFixed(1)} L ${(x2 - ux * 10 + uy * 5).toFixed(1)} ${(y2 - uy * 10 - ux * 5).toFixed(1)} Z" fill="var(--primary, #4f46e5)"/>`;
    }).join('');
    // DES POINTS ET DES LETTRES QUI SE LISENT AU TÉLÉPHONE : le repère y est
    // réduit de moitié, et des lettres de 14 y faisaient sept pixels. Les deux
    // « 1 » des unités aussi : en 11, ils tombaient à 7 px (audit du 15
    // décembre) ; en 17, ils passent à 11.
    const pts = points.map(({ x, y, nom }) => `<circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="var(--danger, #dc2626)"/>`
        + `<text x="${X(x) + 6}" y="${Y(y) - 7}" font-size="20" font-weight="800" fill="currentColor" font-family="system-ui, sans-serif">${nom}</text>`).join('');
    return `<svg class="fig-svg rp-repere" viewBox="0 0 ${L} ${L}" role="img" aria-label="Un repère orthonormé">
        <g stroke="var(--text-soft, #94a3b8)" stroke-width="1" opacity=".3">${g}</g>
        <g stroke="currentColor" stroke-width="1.6"><line x1="${X(-N)}" y1="${Y(0)}" x2="${X(N)}" y2="${Y(0)}"/><line x1="${X(0)}" y1="${Y(-N)}" x2="${X(0)}" y2="${Y(N)}"/></g>
        <text x="${X(1)}" y="${Y(0) + 19}" font-size="17" font-weight="700" text-anchor="middle" fill="currentColor" font-family="system-ui, sans-serif">1</text>
        <text x="${X(0) - 6}" y="${Y(1) + 6}" font-size="17" font-weight="700" text-anchor="end" fill="currentColor" font-family="system-ui, sans-serif">1</text>
        ${dr}${fl}${pts}</svg>`;
}

/* ── LE REPÈRE : TIRER, RÉPONDRE, LEURRER ───────────────────────────────── */

const TRIPLETS = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]];
const dans = (x, y) => Math.abs(x) <= N && Math.abs(y) <= N;

export function tirerRepere(rng, marche) {
    const choisir = (l) => l[rng.int(0, l.length - 1)];
    for (let essai = 0; essai < 500; essai++) {
        const A = [rng.int(-6, 6), rng.int(-6, 6)];
        if (marche === 'distance') {
            const exact = rng.int(0, 2) > 0;
            let [dx, dy] = exact ? choisir(TRIPLETS).slice(0, 2) : [rng.int(1, 5), rng.int(1, 5)];
            if (rng.int(0, 1)) dx = -dx; if (rng.int(0, 1)) dy = -dy;
            const B = [A[0] + dx, A[1] + dy];
            if (!dans(...B)) continue;
            return { marche, A, B };
        }
        const B = [rng.int(-6, 6), rng.int(-6, 6)];
        if (A[0] === B[0] && A[1] === B[1]) continue;
        if (marche === 'parallelogramme') {
            const C = [rng.int(-6, 6), rng.int(-6, 6)];
            const D = [A[0] + C[0] - B[0], A[1] + C[1] - B[1]];
            if (!dans(...D) || (C[0] === B[0] && C[1] === B[1])) continue;
            // Les trois points ne sont pas alignés.
            if ((B[0] - A[0]) * (C[1] - A[1]) === (B[1] - A[1]) * (C[0] - A[0])) continue;
            return { marche, A, B, C, D };
        }
        if (marche === 'colineaires') {
            const u = [nz(rng, -5, 5), nz(rng, -5, 5)];
            const oui = rng.int(0, 1) === 0;
            const k = choisir([2, 3, -1, -2, 0.5]);
            let v = [u[0] * k, u[1] * k];
            if (!Number.isInteger(v[0]) || !Number.isInteger(v[1])) v = [u[0] * 2, u[1] * 2];
            if (!oui) v = [v[0], v[1] + choisir([1, -1, 2])];
            return { marche, u, v };
        }
        return { marche, A, B };
    }
    return { marche, A: [1, 2], B: [4, 6], C: [5, -1], D: [2, -5], u: [2, 3], v: [4, 6] };
}
function nz(rng, a, b) { let v = 0; while (v === 0) v = rng.int(a, b); return v; }

export function reponseRepere(t) {
    const [A, B] = [t.A, t.B];
    if (t.marche === 'milieu') return point(demi(A[0] + B[0]), demi(A[1] + B[1]));
    if (t.marche === 'vecteur') return point(m(B[0] - A[0]), m(B[1] - A[1]));
    if (t.marche === 'distance') {
        const d2 = (B[0] - A[0]) ** 2 + (B[1] - A[1]) ** 2;
        const r = Math.sqrt(d2);
        return Number.isInteger(r) ? String(r) : `√${d2}`;
    }
    if (t.marche === 'parallelogramme') return point(m(t.D[0]), m(t.D[1]));
    return t.u[0] * t.v[1] - t.u[1] * t.v[0] === 0 ? 'Colinéaires' : 'Non colinéaires';
}

export function enonceRepere(t) {
    const [A, B] = [t.A, t.B];
    if (t.marche === 'milieu') return `A${point(m(A[0]), m(A[1]))} et B${point(m(B[0]), m(B[1]))}. Quelles sont les coordonnées du milieu I de [AB] ?`;
    if (t.marche === 'vecteur') return `A${point(m(A[0]), m(A[1]))} et B${point(m(B[0]), m(B[1]))}. Quelles sont les coordonnées du vecteur AB ?`;
    if (t.marche === 'distance') return `Dans un repère orthonormé, A${point(m(A[0]), m(A[1]))} et B${point(m(B[0]), m(B[1]))}. Combien vaut la distance AB ?`;
    if (t.marche === 'parallelogramme') return `A${point(m(A[0]), m(A[1]))}, B${point(m(B[0]), m(B[1]))} et C${point(m(t.C[0]), m(t.C[1]))}. Quelles sont les coordonnées de D pour que ABCD soit un parallélogramme ?`;
    return `Les vecteurs u${point(m(t.u[0]), m(t.u[1]))} et v${point(m(t.v[0]), m(t.v[1]))} sont-ils colinéaires ?`;
}

export function expliquerRepere(t) {
    const [A, B] = [t.A, t.B];
    if (t.marche === 'milieu') return `Le milieu a pour coordonnées les MOYENNES : ((${m(A[0])} + ${pm(B[0])}) ÷ 2 ; (${m(A[1])} + ${pm(B[1])}) ÷ 2) = ${reponseRepere(t)}.`;
    if (t.marche === 'vecteur') return `AB a pour coordonnées « arrivée moins départ » : (${m(B[0])} − ${pm(A[0])} ; ${m(B[1])} − ${pm(A[1])}) = ${reponseRepere(t)}.`;
    if (t.marche === 'distance') {
        const dx = B[0] - A[0], dy = B[1] - A[1];
        return `AB = √((xB − xA)² + (yB − yA)²) = √(${pm(dx)}² + ${pm(dy)}²) = √(${dx * dx} + ${dy * dy}) = √${dx * dx + dy * dy}${Number.isInteger(Math.sqrt(dx * dx + dy * dy)) ? ` = ${Math.sqrt(dx * dx + dy * dy)}` : ''}. C'est Pythagore dans le repère.`;
    }
    if (t.marche === 'parallelogramme') return `ABCD est un parallélogramme si AD = BC (en vecteurs) : D = A + (C − B) = (${m(A[0])} + ${pm(t.C[0])} − ${pm(B[0])} ; ${m(A[1])} + ${pm(t.C[1])} − ${pm(B[1])}) = ${reponseRepere(t)}.`;
    const det = t.u[0] * t.v[1] - t.u[1] * t.v[0];
    return `Deux vecteurs sont colinéaires si et seulement si leur déterminant est nul : ${m(t.u[0])} × ${pm(t.v[1])} − ${pm(t.u[1])} × ${pm(t.v[0])} = ${m(det)}. `
        + (det === 0 ? 'Il est nul : ils sont colinéaires.' : 'Il n\'est pas nul : ils ne sont pas colinéaires.');
}

export function leurresRepere(t) {
    const [A, B] = [t.A, t.B];
    const juste = reponseRepere(t);
    let brut;
    if (t.marche === 'milieu') {
        brut = [
            { value: point(m(A[0] + B[0]), m(A[1] + B[1])), why: 'Il faut diviser la somme par 2 : le milieu est une MOYENNE.' },
            { value: point(demi(B[0] - A[0]), demi(B[1] - A[1])), why: 'Le milieu se calcule avec une SOMME, pas une différence.' },
            { value: point(demi(A[1] + B[1]), demi(A[0] + B[0])), why: 'Abscisse et ordonnée sont échangées.' }
        ];
    } else if (t.marche === 'vecteur') {
        brut = [
            { value: point(m(A[0] - B[0]), m(A[1] - B[1])), why: 'C\'est « départ moins arrivée » : ce sont les coordonnées de BA.' },
            { value: point(m(A[0] + B[0]), m(A[1] + B[1])), why: 'On soustrait les coordonnées, on ne les additionne pas.' },
            { value: point(m(B[1] - A[1]), m(B[0] - A[0])), why: 'Abscisse et ordonnée sont échangées.' }
        ];
    } else if (t.marche === 'distance') {
        const dx = B[0] - A[0], dy = B[1] - A[1];
        brut = [
            { value: String(Math.abs(dx) + Math.abs(dy)), why: 'On n\'additionne pas les écarts : c\'est Pythagore, avec les carrés.' },
            { value: String(dx * dx + dy * dy), why: 'Il manque la racine carrée : c\'est AB², pas AB.' },
            { value: `√${Math.abs(dx * dx - dy * dy) || 1}`, why: 'Les carrés s\'additionnent sous la racine.' }
        ];
    } else if (t.marche === 'parallelogramme') {
        brut = [
            { value: point(m(B[0] + t.C[0] - A[0]), m(B[1] + t.C[1] - A[1])), why: 'C\'est le sommet opposé à A dans un AUTRE ordre des lettres : ABCD se lit dans l\'ordre.' },
            { value: point(m(A[0] + B[0] - t.C[0]), m(A[1] + B[1] - t.C[1])), why: 'Ce point fait de ABDC un parallélogramme, pas de ABCD.' },
            { value: point(demi(A[0] + t.C[0]), demi(A[1] + t.C[1])), why: 'C\'est le CENTRE du parallélogramme, milieu de [AC].' }
        ];
    } else {
        brut = [{ value: juste === 'Colinéaires' ? 'Non colinéaires' : 'Colinéaires', why: expliquerRepere(t) }];
    }
    const vus = new Set([juste]);
    return brut.filter(l => { if (vus.has(l.value)) return false; vus.add(l.value); return true; });
}

/* ── LES DROITES ────────────────────────────────────────────────────────── */

export function tirerDroite(rng, marche) {
    const choisir = (l) => l[rng.int(0, l.length - 1)];
    // UNE PENTE SIMPLE ET UNE ORDONNÉE À L'ORIGINE ENTIÈRE : on lit sur un
    // quadrillage, il faut que la droite passe par des nœuds.
    const [pn, pd] = choisir([[1, 1], [2, 1], [3, 1], [-1, 1], [-2, 1], [1, 2], [-1, 2], [3, 2], [-3, 2], [0, 1]]);
    const b = rng.int(-4, 4);
    if (marche === 'systeme') {
        const x = rng.int(-5, 5), y = rng.int(-5, 5);
        let a1, b1, a2, b2;
        do { a1 = nz(rng, -4, 4); b1 = nz(rng, -4, 4); a2 = nz(rng, -4, 4); b2 = nz(rng, -4, 4); } while (a1 * b2 - a2 * b1 === 0);
        return { marche, x, y, a1, b1, c1: a1 * x + b1 * y, a2, b2, c2: a2 * x + b2 * y };
    }
    // DEUX POINTS DE LA DROITE, À ABSCISSES MULTIPLES DE pd, ET DANS LE
    // REPÈRE : vu au téléphone, B(4 ; 8) tombait hors du dessin.
    let x1 = 0, x2 = pd;
    for (let essai = 0; essai < 50; essai++) {
        x1 = pd * rng.int(-2, 0); x2 = x1 + pd * rng.int(1, 2);
        if (dans(x1, b + pn * x1 / pd) && dans(x2, b + pn * x2 / pd)) break;
    }
    if (!dans(x1, b + pn * x1 / pd) || !dans(x2, b + pn * x2 / pd)) { x1 = 0; x2 = pd; }
    const A = [x1, b + pn * x1 / pd], B = [x2, b + pn * x2 / pd];
    if (marche === 'appartient') {
        let xs = pd * rng.int(-3, 3);
        if (!dans(xs, b + pn * xs / pd)) xs = 0;
        const sur = rng.int(0, 1) === 0;
        const yd = b + pn * xs / pd;
        // LE DÉCALAGE QUI RESTE DANS LE REPÈRE : sinon P sortait du dessin.
        const decal = [1, -1, 2, -2].filter(d => dans(xs, yd + d));
        const ys = yd + (sur ? 0 : choisir(decal.length ? decal : [1]));
        return { marche, pn, pd, b, P: [xs, ys], sur };
    }
    return { marche, pn, pd, b, A, B };
}

export function reponseDroite(t) {
    if (t.marche === 'coef') return frac(t.pn, t.pd);
    if (t.marche === 'lire' || t.marche === 'equation') return eqReduite(t.pn, t.pd, t.b);
    if (t.marche === 'appartient') return t.sur ? 'Oui, il est sur la droite' : 'Non, il n\'est pas sur la droite';
    if (t.marche === 'parallele') return eqReduite(t.pn, t.pd, t.b + (t.b > 0 ? -3 : 3));
    return point(m(t.x), m(t.y));
}

const ecrireEq = (a, b, c) => `${a === 1 ? '' : a === -1 ? '−' : m(a)}x ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y = ${m(c)}`;

export function enonceDroite(t) {
    if (t.marche === 'coef') return `La droite (AB) passe par A${point(m(t.A[0]), m(t.A[1]))} et B${point(m(t.B[0]), m(t.B[1]))}. Quel est son coefficient directeur ?`;
    if (t.marche === 'lire') return 'Quelle est l\'équation réduite de la droite tracée ?';
    if (t.marche === 'equation') return `Quelle est l'équation réduite de la droite passant par A${point(m(t.A[0]), m(t.A[1]))} et B${point(m(t.B[0]), m(t.B[1]))} ?`;
    if (t.marche === 'appartient') return `Le point P${point(m(t.P[0]), m(t.P[1]))} est-il sur la droite d'équation ${eqReduite(t.pn, t.pd, t.b)} ?`;
    if (t.marche === 'parallele') return `Laquelle de ces droites est parallèle à la droite d'équation ${eqReduite(t.pn, t.pd, t.b)} ?`;
    return `Résous le système : ${ecrireEq(t.a1, t.b1, t.c1)} et ${ecrireEq(t.a2, t.b2, t.c2)}. Donne le couple (x ; y).`;
}

export function expliquerDroite(t) {
    if (t.marche === 'coef') {
        const dy = t.B[1] - t.A[1], dx = t.B[0] - t.A[0];
        const brut = `${m(dy)}/${m(dx)}`, net = frac(dy, dx);
        return `Le coefficient directeur vaut (yB − yA)/(xB − xA) = (${m(t.B[1])} − ${pm(t.A[1])})/(${m(t.B[0])} − ${pm(t.A[0])}) = ${brut}${brut === net ? '' : ` = ${net}`}.`;
    }
    if (t.marche === 'lire') {
        return `La droite coupe l'axe des ordonnées en ${m(t.b)} : c'est l'ordonnée à l'origine. Quand x augmente de ${t.pd}, y ${t.pn >= 0 ? 'augmente' : 'diminue'} de ${Math.abs(t.pn)} : le coefficient directeur vaut ${frac(t.pn, t.pd)}. ${reponseDroite(t)}.`;
    }
    if (t.marche === 'equation') {
        return `D'abord le coefficient directeur : ${frac(t.B[1] - t.A[1], t.B[0] - t.A[0])}. Puis on écrit que A est sur la droite pour trouver l'ordonnée à l'origine : ${m(t.b)}. ${reponseDroite(t)}.`;
    }
    if (t.marche === 'appartient') {
        const y = t.b + t.pn * t.P[0] / t.pd;
        return `On remplace x par ${m(t.P[0])} : y = ${m(y)}. ${t.sur ? `C'est l'ordonnée de P : il est sur la droite.` : `L'ordonnée de P est ${m(t.P[1])}, pas ${m(y)} : il n'est pas sur la droite.`}`;
    }
    if (t.marche === 'parallele') return `Deux droites sont parallèles si et seulement si elles ont le MÊME coefficient directeur : ${frac(t.pn, t.pd)}. L'ordonnée à l'origine, elle, peut changer.`;
    return `On vérifie le couple (${m(t.x)} ; ${m(t.y)}) dans les deux équations : ${m(t.a1)} × ${pm(t.x)} + ${pm(t.b1)} × ${pm(t.y)} = ${m(t.c1)} et ${m(t.a2)} × ${pm(t.x)} + ${pm(t.b2)} × ${pm(t.y)} = ${m(t.c2)}. `
        + 'Pour le trouver : par substitution (isoler x ou y dans une équation) ou par combinaison (éliminer une inconnue).';
}

export function leurresDroite(t) {
    const juste = reponseDroite(t);
    let brut;
    if (t.marche === 'coef') {
        const dy = t.B[1] - t.A[1], dx = t.B[0] - t.A[0];
        brut = [{ value: dy === 0 ? '1' : frac(dx, dy), why: 'C\'est Δx/Δy : le coefficient directeur est Δy/Δx, la variation de y sur celle de x.' },
            { value: frac(-dy, dx), why: 'Le signe est faux : soustrais dans le MÊME ordre en haut et en bas.' },
            { value: m(t.b), why: 'C\'est l\'ordonnée à l\'origine, pas le coefficient directeur.' }];
    } else if (t.marche === 'lire' || t.marche === 'equation') {
        brut = [{ value: eqReduite(t.pn, t.pd, -t.b), why: 'L\'ordonnée à l\'origine a le mauvais signe : lis où la droite coupe l\'axe des ordonnées.' },
            { value: t.pn === 0 ? eqReduite(1, 1, t.b) : eqReduite(t.pd, t.pn, t.b), why: 'C\'est Δx/Δy : le coefficient directeur est Δy/Δx.' },
            { value: eqReduite(-t.pn || 1, t.pd, t.b), why: 'La droite monte-t-elle ou descend-elle de gauche à droite ? Cela donne le signe du coefficient.' },
            { value: eqReduite(t.pn, t.pd, t.b + 1), why: 'L\'ordonnée à l\'origine est décalée d\'une unité.' }];
    } else if (t.marche === 'appartient') {
        brut = [{ value: t.sur ? 'Non, il n\'est pas sur la droite' : 'Oui, il est sur la droite', why: expliquerDroite(t) }];
    } else if (t.marche === 'parallele') {
        brut = [{ value: eqReduite(-t.pn || 1, t.pd, t.b), why: 'Le coefficient directeur a changé de signe : ce n\'est pas la même direction.' },
            { value: eqReduite(t.pd, t.pn || 1, t.b), why: 'Ce coefficient directeur n\'est pas le même.' },
            { value: eqReduite(t.pn + t.pd, t.pd, t.b), why: 'Même ordonnée à l\'origine ne veut pas dire parallèle : c\'est le coefficient directeur qui compte.' }];
    } else {
        brut = [{ value: point(m(t.y), m(t.x)), why: 'x et y sont échangés : vérifie dans les deux équations.' },
            { value: point(m(-t.x), m(t.y)), why: 'Ce couple ne vérifie pas les deux équations : remplace pour voir.' },
            { value: point(m(t.x), m(-t.y)), why: 'Ce couple ne vérifie pas les deux équations : remplace pour voir.' },
            { value: point(m(t.x + 1), m(t.y)), why: 'Ce couple ne vérifie pas les deux équations : remplace pour voir.' },
            { value: point(m(t.x), m(t.y - 1)), why: 'Ce couple ne vérifie pas les deux équations : remplace pour voir.' }];
    }
    const vus = new Set([juste]);
    return brut.filter(l => { if (vus.has(l.value)) return false; vus.add(l.value); return true; });
}

/* ── LES DEUX GÉNÉRATEURS ───────────────────────────────────────────────── */

const INDICES_REPERE = {
    milieu: ['Le milieu a pour coordonnées les moyennes des coordonnées.'],
    vecteur: ['Coordonnées de AB : arrivée moins départ.'],
    distance: ['C\'est Pythagore : AB² = (xB − xA)² + (yB − yA)².'],
    parallelogramme: ['ABCD parallélogramme si et seulement si les vecteurs AB et DC sont égaux.', 'Ou : ses diagonales [AC] et [BD] ont le même milieu.'],
    colineaires: ['Calcule le déterminant : x × y\' − y × x\'.', 'Il est nul si et seulement si les vecteurs sont colinéaires.']
};
const INDICES_DROITES = {
    coef: ['Coefficient directeur = (yB − yA)/(xB − xA).'],
    lire: ['L\'ordonnée à l\'origine se lit sur l\'axe des ordonnées.', 'Avance d\'un carreau vers la droite : de combien la droite monte-t-elle ?'],
    equation: ['Calcule d\'abord le coefficient directeur.', 'Puis remplace x et y par les coordonnées de A pour trouver l\'ordonnée à l\'origine.'],
    appartient: ['Remplace x par l\'abscisse de P, et compare le y obtenu à son ordonnée.'],
    parallele: ['Deux droites parallèles ont le même coefficient directeur.'],
    systeme: ['Isole une inconnue dans une équation, et remplace-la dans l\'autre.', 'Vérifie ton couple dans LES DEUX équations.']
};

function generateur(id, label, skill, marches, tirer, reponse, enonce, expliquer, leurres, indices, dessin) {
    return {
        id, label, skills: [skill], answerKinds: ['choice'], fractions: true,
        conseil: (p) => conseilProgression(marchesCochees(p, marches).length),
        params: [paramMarches({ marches, mot: 'étape' })],
        generate(params, ctx) {
            const rng = ctx.rng;
            const mid = marcheAuRang(ctx.index ?? 0, marchesCochees(params, marches), totalDe(ctx, params), params);
            const t = tirer(rng, mid);
            const e = enonce(t), juste = reponse(t);
            const fau = leurres(t);
            const svg = dessin(t);
            const choix = fau.length >= 3
                ? finalizeChoices(rng, [{ value: juste, label: juste, correct: true },
                    ...fau.slice(0, 3).map(l => ({ value: l.value, label: l.value, correct: false, why: l.why }))])
                : [{ value: juste, label: juste, correct: true }, ...fau.map(l => ({ value: l.value, label: l.value, correct: false, why: l.why }))]
                    .sort((a, b) => a.label.localeCompare(b.label));
            return makeItem({
                seed: rng.seed, generatorId: id, skillId: skill, answerKind: 'choice',
                // UNE QUESTION QUI DIT « LAQUELLE DE CES DROITES » DOIT MONTRER
                // CES DROITES SUR LE PAPIER : à l'écran ce sont des boutons, et une
                // feuille n'en a pas. L'épreuve du catalogue l'a vu avant le PDF.
                prompt: {
                    text: e,
                    html: `<div class="game-question">${afficherEnColonnes(e)}</div>${svg ? figure(svg, 'fig-volume') : ''}`,
                    ...(/de ces/i.test(e) ? { papier: `${e} ${choix.map(c => c.label).join(' ; ')}.` } : {})
                },
                answer: juste, choices: choix, reponsePapier: juste,
                hints: indices[t.marche] || [], explanation: expliquer(t),
                difficulty: 2 + marches.findIndex(x => x.id === mid) / 2,
                meta: { marche: mid, titre: (marches.find(x => x.id === mid) || {}).nom }
            });
        }
    };
}

export const repereSecondeGenerator = generateur('geo.repere-seconde', 'Milieu, distance, vecteurs',
    'geo.repere.seconde', MARCHES_REPERE, tirerRepere, reponseRepere, enonceRepere, expliquerRepere, leurresRepere,
    INDICES_REPERE,
    (t) => t.marche === 'colineaires'
        ? repereSvg({ fleches: [{ de: [0, 0], a: t.u }, { de: [0, 0], a: t.v }].filter(f => dans(...f.a)) })
        : repereSvg({ points: [{ x: t.A[0], y: t.A[1], nom: 'A' }, { x: t.B[0], y: t.B[1], nom: 'B' },
            ...(t.C ? [{ x: t.C[0], y: t.C[1], nom: 'C' }] : [])] }));

export const droitesSecondeGenerator = generateur('alg.droites-seconde', 'Droites et systèmes',
    'alg.droites.seconde', MARCHES_DROITES, tirerDroite, reponseDroite, enonceDroite, expliquerDroite, leurresDroite,
    INDICES_DROITES,
    (t) => t.marche === 'lire' ? repereSvg({ droites: [{ a: t.pn / t.pd, b: t.b }] })
        : t.marche === 'coef' || t.marche === 'equation' ? repereSvg({ points: [{ x: t.A[0], y: t.A[1], nom: 'A' }, { x: t.B[0], y: t.B[1], nom: 'B' }] })
        : t.marche === 'appartient' ? repereSvg({ droites: [{ a: t.pn / t.pd, b: t.b }], points: [{ x: t.P[0], y: t.P[1], nom: 'P' }].filter(q => dans(q.x, q.y)) })
        : '');

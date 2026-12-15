// LES FONCTIONS DE RÉFÉRENCE (Seconde) : carré, inverse, racine, cube.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, 15 décembre : « commence par les trous du collège puis tous les trous
// du lycée ». Le programme de Seconde (« Fonctions de référence », « Variations
// et extremums ») : connaître les courbes de x², 1/x, √x et x³, leurs sens de
// variation, s'en servir pour COMPARER deux images sans calculer, résoudre
// graphiquement f(x) = k ou f(x) ≤ k, et lire un tableau de variations. Le
// logiciel avait l'affine en 3e ; rien de tout ceci.
//
// ── LE DESSIN EST LA LEÇON ───────────────────────────────────────────────────
//
// Chaque question qui parle d'une courbe la MONTRE, tracée dans un repère
// gradué : c'est en regardant la parabole qu'on comprend que (−3)² < (−5)², pas
// en récitant « décroissante sur ]−∞ ; 0] ». Les teintes sont dans le dessin
// (une ligne SVG sans couleur est invisible).
//
// Module sans DOM : il se teste sous Node.

import { makeItem, finalizeChoices } from '../items.js';
import {
    paramMarches, marchesCochees, marcheAuRang, conseilProgression, totalDe
} from '../progression.js';
import { figure } from '../figures.js';
import { afficherEnColonnes } from '../maths/fractionColonne.js';

export const MARCHES_REFERENCE = [
    { id: 'reconnaitre', nom: '1. Reconnaître la courbe' },
    { id: 'variations', nom: '2. Le sens de variation' },
    { id: 'comparer', nom: '3. Comparer sans calculer' },
    { id: 'graphique', nom: '4. Résoudre graphiquement' },
    { id: 'tableau', nom: '5. Lire un tableau de variations' }
];

const SKILL = 'alg.fonctions.reference';

/** Les quatre fonctions, et l'affine pour les leurres de la première marche. */
export const FONCTIONS = {
    carre: { nom: 'la fonction carré', expr: 'x²', f: (x) => x * x, dom: [-3.2, 3.2], img: [-1, 10] },
    inverse: { nom: 'la fonction inverse', expr: '1/x', f: (x) => 1 / x, dom: [-4, 4], img: [-4, 4] },
    racine: { nom: 'la fonction racine carrée', expr: '√x', f: (x) => Math.sqrt(x), dom: [-0.5, 9.5], img: [-0.5, 3.6] },
    cube: { nom: 'la fonction cube', expr: 'x³', f: (x) => x * x * x, dom: [-2.2, 2.2], img: [-9, 9] }
};
export const NOMS = ['La fonction carré', 'La fonction inverse', 'La fonction racine carrée', 'La fonction cube'];
const NOM_DE = { carre: NOMS[0], inverse: NOMS[1], racine: NOMS[2], cube: NOMS[3] };

/** Les sens de variation, tels qu'on les écrit au tableau. */
export const VARIATIONS = {
    carre: 'Décroissante sur ]−∞ ; 0], croissante sur [0 ; +∞[',
    inverse: 'Décroissante sur ]−∞ ; 0[ et sur ]0 ; +∞[',
    racine: 'Croissante sur [0 ; +∞[',
    cube: 'Croissante sur ℝ'
};
const VARIATIONS_FAUSSES = [
    'Croissante sur ℝ', 'Décroissante sur ℝ',
    'Croissante sur ]−∞ ; 0], décroissante sur [0 ; +∞[',
    'Décroissante sur [0 ; +∞[', 'Croissante sur ]−∞ ; 0[ et sur ]0 ; +∞['
];

/* ── LE REPÈRE ET LA COURBE ─────────────────────────────────────────────── */

/**
 * UNE COURBE DANS UN REPÈRE GRADUÉ. On découpe la courbe là où elle sort du
 * cadre ou n'est pas définie (1/x en 0, √x avant 0) : un seul chemin relierait
 * les deux branches de l'hyperbole par un trait vertical qui n'existe pas.
 */
export function courbeSvg(cle, { horizontale = null } = {}) {
    const F = FONCTIONS[cle];
    const [x0, x1] = F.dom, [y0, y1] = F.img;
    const L = 280, H = 240, M = 16;
    const X = (x) => M + (x - x0) / (x1 - x0) * (L - 2 * M);
    const Y = (y) => H - M - (y - y0) / (y1 - y0) * (H - 2 * M);
    let grille = '';
    for (let x = Math.ceil(x0); x <= x1; x++) grille += `<line x1="${X(x).toFixed(1)}" y1="${M}" x2="${X(x).toFixed(1)}" y2="${H - M}"/>`;
    const pas = y1 - y0 > 12 ? 2 : 1;
    for (let y = Math.ceil(y0 / pas) * pas; y <= y1; y += pas) grille += `<line x1="${M}" y1="${Y(y).toFixed(1)}" x2="${L - M}" y2="${Y(y).toFixed(1)}"/>`;
    const morceaux = [];
    let cur = [];
    for (let i = 0; i <= 400; i++) {
        const x = x0 + (x1 - x0) * i / 400;
        const y = F.f(x);
        if (!Number.isFinite(y) || y < y0 - 0.5 || y > y1 + 0.5) { if (cur.length > 1) morceaux.push(cur); cur = []; continue; }
        cur.push(`${X(x).toFixed(1)} ${Y(y).toFixed(1)}`);
    }
    if (cur.length > 1) morceaux.push(cur);
    const courbe = morceaux.map(c => `<path d="M ${c.join(' L ')}" fill="none" stroke="var(--primary, #4f46e5)" stroke-width="3" stroke-linejoin="round"/>`).join('');
    const h = horizontale === null ? ''
        : `<line x1="${M}" y1="${Y(horizontale).toFixed(1)}" x2="${L - M}" y2="${Y(horizontale).toFixed(1)}" stroke="var(--danger, #dc2626)" stroke-width="2" stroke-dasharray="6 4"/>`
            + `<text x="${L - M - 4}" y="${(Y(horizontale) - 6).toFixed(1)}" text-anchor="end" font-size="17" font-weight="700" fill="var(--danger, #dc2626)" font-family="system-ui, sans-serif">y = ${horizontale}</text>`;
    // Les graduations 1 sur chaque axe : on lit en carreaux, il faut l'unité.
    // LES « 1 » DES UNITÉS EN 17 et non 12 : au téléphone, la courbe est
    // réduite d'un tiers, et ils tombaient à 9 px (audit du 15 décembre).
    const unites = `<text x="${X(1).toFixed(1)}" y="${(Y(0) + 19).toFixed(1)}" text-anchor="middle" font-size="17" font-weight="700" fill="currentColor" font-family="system-ui, sans-serif">1</text>`
        + `<text x="${(X(0) - 6).toFixed(1)}" y="${(Y(1) + 6).toFixed(1)}" text-anchor="end" font-size="17" font-weight="700" fill="currentColor" font-family="system-ui, sans-serif">1</text>`;
    return `<svg class="fig-svg fr-courbe" viewBox="0 0 ${L} ${H}" role="img" aria-label="La courbe d'une fonction dans un repère">
        <g stroke="var(--text-soft, #94a3b8)" stroke-width="1" opacity=".35">${grille}</g>
        <g stroke="currentColor" stroke-width="1.6">
            <line x1="${M}" y1="${Y(0).toFixed(1)}" x2="${L - M}" y2="${Y(0).toFixed(1)}"/>
            <line x1="${X(0).toFixed(1)}" y1="${M}" x2="${X(0).toFixed(1)}" y2="${H - M}"/></g>
        ${unites}${courbe}${h}</svg>`;
}

/**
 * UN TABLEAU DE VARIATIONS, dessiné comme au tableau : la ligne des x, puis
 * les flèches entre les valeurs extrêmes, hautes ou basses selon leur rang.
 */
export function tableauSvg(points) {
    // points : [{ x, y }], dans l'ordre ; les flèches vont d'un point au suivant.
    const L = 300, H = 120, C = 50;
    // LES VALEURS NE TOUCHENT NI LE TRAIT DE GAUCHE NI LE BORD : vu sur la
    // première planche, « −4 » et « −3 » collaient à la colonne des titres.
    const larg = (L - C - 56) / (points.length - 1);
    const xs = points.map((_, i) => C + 28 + i * larg);
    const ys = points.map(q => q.y);
    const yHaut = 58, yBas = 106;
    const yDe = (v) => (v === Math.max(...ys) ? yHaut : v === Math.min(...ys) ? yBas : (yHaut + yBas) / 2);
    let fl = '';
    for (let i = 0; i < points.length - 1; i++) {
        const a = [xs[i] + 14, yDe(ys[i]) + (yDe(ys[i]) === yHaut ? 4 : -12)];
        const b = [xs[i + 1] - 14, yDe(ys[i + 1]) + (yDe(ys[i + 1]) === yHaut ? 4 : -12)];
        const lg = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / lg, uy = (b[1] - a[1]) / lg;
        fl += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="currentColor" stroke-width="1.8"/>`
            + `<path d="M ${b[0].toFixed(1)} ${b[1].toFixed(1)} L ${(b[0] - ux * 8 - uy * 4).toFixed(1)} ${(b[1] - uy * 8 + ux * 4).toFixed(1)} L ${(b[0] - ux * 8 + uy * 4).toFixed(1)} ${(b[1] - uy * 8 - ux * 4).toFixed(1)} Z" fill="currentColor"/>`;
    }
    const t = (x, y, s, a = 'middle') => `<text x="${x.toFixed(1)}" y="${y}" text-anchor="${a}" font-size="15" font-weight="700" fill="currentColor" font-family="system-ui, sans-serif">${s}</text>`;
    const m = (v) => (v < 0 ? '−' : '') + Math.abs(v);
    return `<svg class="fig-svg fr-tableau" viewBox="0 0 ${L} ${H}" role="img" aria-label="Un tableau de variations">
        <rect x="1" y="1" width="${L - 2}" height="${H - 2}" fill="none" stroke="currentColor" stroke-width="1.5"/>
        <line x1="1" y1="30" x2="${L - 1}" y2="30" stroke="currentColor" stroke-width="1.5"/>
        <line x1="${C}" y1="1" x2="${C}" y2="${H - 1}" stroke="currentColor" stroke-width="1.5"/>
        ${t(C / 2, 21, 'x')}${t(C / 2, 76, 'f(x)')}
        ${points.map((q, i) => t(xs[i], 21, m(q.x))).join('')}
        ${points.map((q, i) => t(xs[i], yDe(q.y), m(q.y))).join('')}
        ${fl}</svg>`;
}

/* ── TIRER ──────────────────────────────────────────────────────────────── */

export function tirerReference(rng, marche) {
    const choisir = (l) => l[rng.int(0, l.length - 1)];
    const cle = choisir(Object.keys(FONCTIONS));
    if (marche === 'reconnaitre' || marche === 'variations') return { marche, cle };
    if (marche === 'comparer') {
        // Deux nombres du MÊME côté de 0 (là où la monotonie tranche), sauf pour
        // le carré où l'on prend une fois sur deux deux négatifs : le piège.
        const c = choisir(['carre', 'carre', 'inverse', 'racine', 'cube']);
        let a, b;
        if (c === 'racine') { a = rng.int(2, 30); b = a + rng.int(1, 9); }
        else { a = rng.int(2, 9); b = a + rng.int(1, 5); if (rng.int(0, 1)) { a = -a; b = -b; } }
        if (rng.int(0, 1)) [a, b] = [b, a];
        return { marche, cle: c, a, b };
    }
    if (marche === 'graphique') {
        const c = choisir(['carre', 'carre', 'racine', 'inverse']);
        if (c === 'carre') { const n = rng.int(1, 3); return { marche, cle: c, k: n * n, n, op: choisir(['=', '≤', '>']) }; }
        if (c === 'racine') { const n = rng.int(1, 3); return { marche, cle: c, k: n, n, op: choisir(['=', '≤']) }; }
        const n = choisir([1, 2, 4]); return { marche, cle: c, k: n, n, op: '=' };
    }
    // TABLEAU : une fonction qui monte puis descend (ou l'inverse), sur [a ; b].
    const xs = [rng.int(-6, -2), rng.int(-1, 2), rng.int(3, 7)];
    const monte = rng.int(0, 1) === 0;
    const ext = rng.int(2, 9) * (monte ? 1 : -1);
    const ys = monte ? [ext - rng.int(3, 8), ext, ext - rng.int(2, 9)] : [ext + rng.int(3, 8), ext, ext + rng.int(2, 9)];
    const demande = choisir(['max', 'min', 'ou']);
    return { marche, points: xs.map((x, i) => ({ x, y: ys[i] })), demande };
}

/* ── RÉPONDRE ───────────────────────────────────────────────────────────── */

const carre = (n) => (n < 0 ? `(−${-n})` : `${n}`);
const ecrireImage = (cle, n) => ({ carre: `${carre(n)}²`, inverse: `1/${carre(n)}`, racine: `√${n}`, cube: `${carre(n)}³` })[cle];

export function reponseReference(t) {
    if (t.marche === 'reconnaitre') return NOM_DE[t.cle];
    if (t.marche === 'variations') return VARIATIONS[t.cle];
    if (t.marche === 'comparer') {
        const fa = FONCTIONS[t.cle].f(t.a), fb = FONCTIONS[t.cle].f(t.b);
        return `${ecrireImage(t.cle, t.a)} ${fa < fb ? '<' : '>'} ${ecrireImage(t.cle, t.b)}`;
    }
    if (t.marche === 'graphique') {
        if (t.cle === 'carre') {
            if (t.op === '=') return `S = {−${t.n} ; ${t.n}}`;
            if (t.op === '≤') return `S = [−${t.n} ; ${t.n}]`;
            return `S = ]−∞ ; −${t.n}[ ∪ ]${t.n} ; +∞[`;
        }
        if (t.cle === 'racine') return t.op === '=' ? `S = {${t.n * t.n}}` : `S = [0 ; ${t.n * t.n}]`;
        return `S = {1/${t.n}}`;
    }
    const ys = t.points.map(q => q.y);
    if (t.demande === 'max') return String(Math.max(...ys)).replace('-', '−');
    if (t.demande === 'min') return String(Math.min(...ys)).replace('-', '−');
    const i = ys.indexOf(t.points[1].y);
    return `En x = ${String(t.points[i].x).replace('-', '−')}`;
}

export function enonceReference(t) {
    if (t.marche === 'reconnaitre') return 'Quelle fonction a cette courbe ?';
    if (t.marche === 'variations') return `Quel est le sens de variation de ${FONCTIONS[t.cle].nom} (f(x) = ${FONCTIONS[t.cle].expr}) ?`;
    if (t.marche === 'comparer') return `Sans calculer, compare ${ecrireImage(t.cle, t.a)} et ${ecrireImage(t.cle, t.b)}.`;
    if (t.marche === 'graphique') {
        const e = { carre: 'x²', racine: '√x', inverse: '1/x' }[t.cle];
        return `À l'aide de la courbe, résous ${e} ${t.op} ${t.k}.`;
    }
    const mot = { max: 'Quel est le maximum de f', min: 'Quel est le minimum de f', ou: 'Pour quelle valeur de x f atteint-elle son extremum' }[t.demande];
    return `Voici le tableau de variations d'une fonction f. ${mot} ?`;
}

export function expliquerReference(t) {
    const r = reponseReference(t);
    if (t.marche === 'reconnaitre') {
        return {
            carre: 'Une parabole, symétrique par rapport à l\'axe des ordonnées, qui touche l\'origine : c\'est x².',
            inverse: 'Deux branches séparées, qui ne touchent jamais les axes : c\'est 1/x, qui n\'est pas définie en 0.',
            racine: 'Une demi-courbe qui part de l\'origine vers la droite et monte de moins en moins vite : c\'est √x, définie pour x ≥ 0.',
            cube: 'Une courbe qui traverse l\'origine en montant, symétrique par rapport à l\'origine : c\'est x³.'
        }[t.cle];
    }
    if (t.marche === 'variations') return `${NOM_DE[t.cle]} : ${r.charAt(0).toLowerCase() + r.slice(1)}. Regarde sa courbe de gauche à droite.`;
    if (t.marche === 'comparer') {
        const sens = {
            carre: t.a < 0 ? 'décroissante sur ]−∞ ; 0] : elle INVERSE l\'ordre des nombres négatifs' : 'croissante sur [0 ; +∞[ : elle garde l\'ordre',
            inverse: 'décroissante sur chacun de ses intervalles : elle INVERSE l\'ordre de deux nombres de même signe',
            racine: 'croissante : elle garde l\'ordre',
            cube: 'croissante sur ℝ : elle garde l\'ordre'
        }[t.cle];
        return `${t.a < t.b ? `${t.a} < ${t.b}` : `${t.a} > ${t.b}`} et ${NOM_DE[t.cle].toLowerCase()} est ${sens}. Donc ${r}.`.replace(/-/g, '−');
    }
    if (t.marche === 'graphique') {
        if (t.cle === 'carre') return `La droite y = ${t.k} coupe la parabole en x = −${t.n} et x = ${t.n}. ${t.op === '=' ? 'Ce sont les solutions' : t.op === '≤' ? 'La courbe est SOUS la droite entre ces deux valeurs' : 'La courbe est AU-DESSUS de la droite à l\'extérieur'} : ${r}.`;
        if (t.cle === 'racine') return `La droite y = ${t.k} coupe la courbe en x = ${t.n * t.n} (car √${t.n * t.n} = ${t.n}). ${t.op === '=' ? '' : 'La courbe est sous la droite de 0 à cette valeur. '}${r}.`;
        return `La droite y = ${t.k} coupe une seule branche de l'hyperbole, en x = 1/${t.n}. ${r}.`;
    }
    // L'EXTREMUM DU MILIEU est un maximum si la fonction monte puis descend,
    // un minimum sinon : on le nomme, plutôt que de dire « maximum » toujours.
    const sorte = t.demande === 'ou' ? (t.points[1].y > t.points[0].y ? 'maximum' : 'minimum')
        : (t.demande === 'min' ? 'minimum' : 'maximum');
    const fleche = sorte === 'minimum' ? 'basse' : 'haute';
    return `Le ${sorte} se lit dans la ligne de f(x), à l'extrémité de flèche la plus ${fleche}. `
        + `Ici : ${t.demande === 'ou' ? `le ${sorte}, ${t.points[1].y}, est atteint en x = ${t.points[1].x}` : r}.`.replace(/-/g, '−');
}

export function leurresReference(t) {
    const juste = reponseReference(t);
    let brut = [];
    if (t.marche === 'comparer') {
        const inv = juste.includes('<') ? juste.replace('<', '>') : juste.replace('>', '<');
        brut = [{ value: inv, why: t.cle === 'carre' && t.a < 0 ? 'Pour des NÉGATIFS, la fonction carré inverse l\'ordre : (−5)² = 25 est plus grand que (−3)² = 9.' : 'Le sens de variation décide : regarde si la fonction monte ou descend ici.' },
            { value: juste.replace(/[<>]/, '='), why: 'Deux nombres différents du même côté de 0 n\'ont pas la même image.' }];
    } else if (t.marche === 'graphique') {
        if (t.cle === 'carre') {
            brut = [{ value: `S = {${t.n}}`, why: 'La parabole est symétrique : il y a aussi la solution négative.' },
                { value: `S = [−${t.n} ; ${t.n}]`, why: 'C\'est là que la courbe est SOUS la droite.' },
                { value: `S = {−${t.n} ; ${t.n}}`, why: 'Ce sont les points d\'intersection seulement.' },
                { value: `S = ]−∞ ; −${t.n}[ ∪ ]${t.n} ; +∞[`, why: 'C\'est là que la courbe est AU-DESSUS de la droite.' },
                { value: `S = [0 ; ${t.k}]`, why: 'On lit les solutions sur l\'axe des ABSCISSES, pas des ordonnées.' }];
        } else if (t.cle === 'racine') {
            brut = [{ value: `S = {${t.n}}`, why: 'On lit l\'abscisse du point d\'intersection, pas son ordonnée.' },
                { value: `S = [0 ; ${t.n}]`, why: 'On lit les abscisses : √x ≤ ' + t.n + ' jusqu\'à x = ' + t.n * t.n + '.' },
                { value: `S = {${t.n * t.n}}`, why: 'Ce n\'est que le point d\'intersection.' },
                { value: `S = [${t.n * t.n} ; +∞[`, why: 'Là, la courbe est AU-DESSUS de la droite.' }];
        } else {
            brut = [{ value: `S = {${t.n}}`, why: `1/${t.n} n'est pas égal à ${t.k} : lis l'abscisse du point d'intersection.` },
                { value: `S = {−1/${t.n} ; 1/${t.n}}`, why: 'La droite ne coupe qu\'UNE branche : 1/x est négatif pour x négatif.' },
                { value: 'S = ∅', why: 'La droite coupe bien la branche de droite.' }];
        }
    } else if (t.marche === 'tableau') {
        const ys = t.points.map(q => q.y), xs = t.points.map(q => q.x);
        const v = (n) => String(n).replace('-', '−');
        brut = t.demande === 'ou'
            ? [{ value: `En x = ${v(t.points[1].y)}`, why: 'C\'est la VALEUR de l\'extremum, pas l\'endroit où il est atteint.' },
                { value: `En x = ${v(xs[0])}`, why: 'C\'est une borne de l\'intervalle.' }, { value: `En x = ${v(xs[2])}`, why: 'C\'est une borne de l\'intervalle.' }]
            : [{ value: v(t.demande === 'max' ? Math.min(...ys) : Math.max(...ys)), why: `C'est le ${t.demande === 'max' ? 'minimum' : 'maximum'}.` },
                { value: v(xs[1]), why: 'C\'est la valeur de x où il est atteint, pas la valeur de f.' },
                { value: v(t.demande === 'max' ? Math.max(...xs) : Math.min(...xs)), why: 'On lit la ligne de f(x), pas celle de x.' },
                { value: v(ys[0]), why: 'C\'est la valeur au bord gauche : compare-la aux autres.' },
                { value: v(ys[2]), why: 'C\'est la valeur au bord droit : compare-la aux autres.' }];
    }
    const vus = new Set([juste]);
    return brut.filter(l => { if (vus.has(l.value)) return false; vus.add(l.value); return true; });
}

function indicesDe(t) {
    return {
        reconnaitre: ['Regarde si la courbe passe par l\'origine, si elle a deux branches, si elle est symétrique.'],
        variations: ['Parcours la courbe de gauche à droite : monte-t-elle ou descend-elle ?'],
        comparer: ['Les deux nombres sont du même côté de 0.', 'Si la fonction est croissante là, elle garde l\'ordre ; décroissante, elle l\'inverse.'],
        graphique: ['Trace la droite horizontale y = k.', 'Les solutions se lisent sur l\'axe des abscisses.'],
        tableau: ['La ligne du haut donne x, celle du bas f(x).', 'Le maximum est en haut d\'une flèche, le minimum en bas.']
    }[t.marche];
}

export const fonctionsReferenceGenerator = {
    id: 'alg.fonctions-reference',
    label: 'Fonctions de référence',
    skills: [SKILL],
    answerKinds: ['choice'],
    fractions: true,
    conseil: (p) => conseilProgression(marchesCochees(p, MARCHES_REFERENCE).length),
    params: [paramMarches({ marches: MARCHES_REFERENCE, mot: 'étape' })],

    generate(params, ctx) {
        const rng = ctx.rng;
        const id = marcheAuRang(ctx.index ?? 0, marchesCochees(params, MARCHES_REFERENCE),
            totalDe(ctx, params), params);
        const t = tirerReference(rng, id);
        const enonce = enonceReference(t);
        const juste = reponseReference(t);
        let choix, svg = '';
        if (id === 'reconnaitre') {
            svg = courbeSvg(t.cle);
            choix = NOMS.map(n => ({ value: n, label: n, correct: n === juste }));
        } else if (id === 'variations') {
            svg = courbeSvg(t.cle);
            const faux = VARIATIONS_FAUSSES.filter(v => v !== juste);
            const pris = [];
            while (pris.length < 3) { const v = faux[rng.int(0, faux.length - 1)]; if (!pris.includes(v)) pris.push(v); }
            choix = finalizeChoices(rng, [{ value: juste, label: juste, correct: true },
                ...pris.map(v => ({ value: v, label: v, correct: false, why: `Regarde la courbe de gauche à droite : ${VARIATIONS[t.cle].toLowerCase()}.` }))]);
        } else {
            if (id === 'graphique') svg = courbeSvg(t.cle, { horizontale: t.k });
            if (id === 'tableau') svg = tableauSvg(t.points);
            if (id === 'comparer') svg = courbeSvg(t.cle);
            choix = finalizeChoices(rng, [{ value: juste, label: juste, correct: true },
                ...leurresReference(t).slice(0, 3).map(l => ({ value: l.value, label: l.value, correct: false, why: l.why }))]);
        }
        // SUR LA FEUILLE, NI COURBE NI TABLEAU : chaque étape qui lit un dessin
        // reçoit un énoncé qui se fait sans lui.
        const v = (n) => String(n).replace('-', '−');
        const papier = id === 'reconnaitre'
            ? `Trace l'allure de la courbe de ${FONCTIONS[t.cle].nom} (f(x) = ${FONCTIONS[t.cle].expr}).`
            : id === 'graphique' ? `Résous ${({ carre: 'x²', racine: '√x', inverse: '1/x' })[t.cle]} ${t.op} ${t.k}.`
            : id === 'tableau'
                ? `Une fonction f est définie sur [${v(t.points[0].x)} ; ${v(t.points[2].x)}]. Elle ${t.points[1].y > t.points[0].y ? 'croît' : 'décroît'} `
                    + `de ${v(t.points[0].y)} (en x = ${v(t.points[0].x)}) à ${v(t.points[1].y)} (en x = ${v(t.points[1].x)}), puis `
                    + `${t.points[2].y > t.points[1].y ? 'croît' : 'décroît'} jusqu'à ${v(t.points[2].y)} (en x = ${v(t.points[2].x)}). `
                    + ({ max: 'Quel est son maximum ?', min: 'Quel est son minimum ?', ou: 'Où atteint-elle son extremum ?' })[t.demande]
                : null;
        return makeItem({
            seed: rng.seed,
            generatorId: 'alg.fonctions-reference',
            skillId: SKILL,
            answerKind: 'choice',
            prompt: {
                text: enonce,
                html: `<div class="game-question">${afficherEnColonnes(enonce)}</div>${svg ? figure(svg, 'fig-volume') : ''}`,
                ...(papier ? { papier } : {})
            },
            answer: juste,
            choices: choix,
            reponsePapier: juste,
            hints: indicesDe(t),
            explanation: expliquerReference(t),
            difficulty: { reconnaitre: 1, variations: 2, comparer: 3, graphique: 3, tableau: 2 }[id] || 2,
            meta: { marche: id, titre: (MARCHES_REFERENCE.find(m => m.id === id) || {}).nom }
        });
    }
};

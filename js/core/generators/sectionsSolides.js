// LES SECTIONS DE SOLIDES (3e) : la forme de la coupe, puis ses dimensions.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, 15 décembre : « commence par les trous du collège ». Le bilan du
// 16 novembre (docs/couverture-programme.md, § 2.10) : « Sections de solides
// (3ème) : section d'un pavé, d'un cylindre » — aucun exercice.
//
// ── CE QUE LE PROGRAMME DEMANDE ──────────────────────────────────────────────
//
// Reconnaître la NATURE d'une section par un plan parallèle à une face, à une
// base ou à l'axe, puis en calculer les dimensions : la section d'un pavé
// parallèle à une face est un rectangle de mêmes dimensions que la face ; celle
// d'un cône ou d'une pyramide parallèle à la base est une RÉDUCTION de la base
// (rapport = distance au sommet ÷ hauteur) ; celle d'une boule est un disque
// dont le rayon se calcule avec Pythagore. C'est là que les chapitres se
// rejoignent, et c'est pour cela qu'il est en 3e.
//
// ── LE DESSIN EST LE SUPPORT, PAS LA RÉPONSE ─────────────────────────────────
//
// La coupe est TEINTÉE dans le solide dessiné en perspective cavalière, avec
// les conventions des volumes (arêtes cachées en pointillés, moitié arrière
// d'une base ronde en pointillés : voir `core/volumes.js`). L'énoncé dit
// toujours, en mots, à quoi le plan est parallèle : on ne devine pas une
// position dans l'espace sur un dessin plat.
//
// Module sans DOM : il se teste sous Node.

import { makeItem, finalizeChoices } from '../items.js';
import {
    paramMarches, marchesCochees, marcheAuRang, conseilProgression, totalDe,
    valeurParMarche
} from '../progression.js';
import { figure } from '../figures.js';

export const MARCHES_SECTIONS = [
    { id: 'forme', nom: '1. La forme de la section' },
    { id: 'pave', nom: '2. La section d\'un pavé' },
    { id: 'reduction', nom: '3. Cône et pyramide : une réduction' },
    { id: 'cylindre', nom: '4. Cylindre coupé parallèlement à l\'axe' },
    { id: 'boule', nom: '5. La section d\'une boule' }
];

const SKILL = 'geo.espace.sections';

export const FORMES = ['Un rectangle', 'Un carré', 'Un disque', 'Un triangle'];

/** Les cas de la première marche : le solide, le plan, la forme. */
export const CAS_FORME = [
    { solide: 'pave', plan: 'face', nom: 'un pavé droit', parallele: 'à une face', forme: 'Un rectangle' },
    { solide: 'cube', plan: 'face', nom: 'un cube', parallele: 'à une face', forme: 'Un carré' },
    { solide: 'cylindre', plan: 'base', nom: 'un cylindre', parallele: 'à sa base', forme: 'Un disque' },
    { solide: 'cylindre', plan: 'axe', nom: 'un cylindre', parallele: 'à son axe', forme: 'Un rectangle' },
    { solide: 'cone', plan: 'base', nom: 'un cône', parallele: 'à sa base', forme: 'Un disque' },
    { solide: 'pyramide', plan: 'base', nom: 'une pyramide à base carrée', parallele: 'à sa base', forme: 'Un carré' },
    { solide: 'boule', plan: 'base', nom: 'une boule', parallele: 'à l\'équateur', forme: 'Un disque' }
];

/** Les triplets de Pythagore : un rayon, une distance, une demi-corde entières. */
const TRIPLETS = [[5, 3, 4], [5, 4, 3], [10, 6, 8], [10, 8, 6], [13, 5, 12], [13, 12, 5], [15, 9, 12], [17, 8, 15], [25, 7, 24]];

export function tirerSection(rng, marche) {
    const choisir = (l) => l[rng.int(0, l.length - 1)];
    if (marche === 'forme') return { marche, ...choisir(CAS_FORME) };
    if (marche === 'pave') {
        const L = rng.int(4, 12), l = rng.int(2, 8), h = rng.int(3, 10);
        // La coupe est parallèle à la face AVANT (L × h) ou à la face du DESSUS (L × l).
        const plan = choisir(['avant', 'dessus']);
        return { marche, L, l, h, plan };
    }
    if (marche === 'reduction') {
        const solide = choisir(['cone', 'pyramide']);
        // Hauteur et distance au sommet avec un rapport simple : 1/2, 1/3, 2/3, 1/4, 3/4.
        const [num, den] = choisir([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]);
        const h = den * rng.int(2, 5);
        const dimension = den * rng.int(1, 4);
        return { marche, solide, h, hp: h * num / den, dim: dimension, k: [num, den] };
    }
    const [R, d, demi] = choisir(TRIPLETS);
    if (marche === 'cylindre') return { marche, R, d, demi, H: rng.int(6, 15) };
    return { marche, R, d, demi };
}

export function reponseSection(t) {
    if (t.marche === 'forme') return t.forme;
    if (t.marche === 'pave') return t.plan === 'avant' ? t.L * t.h : t.L * t.l;
    if (t.marche === 'reduction') return t.dim * t.k[0] / t.k[1];
    if (t.marche === 'cylindre') return 2 * t.demi;
    return t.demi;
}

export const uniteSection = (t) => ({ forme: '', pave: 'cm²', reduction: 'cm', cylindre: 'cm', boule: 'cm' })[t.marche];

export function enonceSection(t) {
    if (t.marche === 'forme') return `On coupe ${t.nom} par un plan parallèle ${t.parallele}. Quelle est la forme de la section ?`;
    if (t.marche === 'pave') {
        // SOUS LE PLAFOND DE 160 SIGNES (`tests/enoncesCourts.test.mjs`) : la
        // première phrase en tenait 163 avec des dimensions à deux chiffres.
        return `Un pavé droit fait ${t.L} cm de long, ${t.l} cm de large, ${t.h} cm de haut. On le coupe parallèlement `
            + `à sa face ${t.plan === 'avant' ? 'avant' : 'du dessus'}. Aire de la section, en cm² ?`;
    }
    if (t.marche === 'reduction') {
        const quoi = t.solide === 'cone' ? `un cône de hauteur ${t.h} cm dont la base a pour rayon ${t.dim} cm`
            : `une pyramide de hauteur ${t.h} cm dont la base est un carré de ${t.dim} cm de côté`;
        return `On coupe ${quoi} par un plan parallèle à la base, à ${t.hp} cm du sommet. `
            + `${t.solide === 'cone' ? 'Quel est le rayon' : 'Quel est le côté'} de la section, en cm ?`;
    }
    if (t.marche === 'cylindre') {
        return `Un cylindre a pour rayon ${t.R} cm et pour hauteur ${t.H} cm. On le coupe par un plan parallèle à son axe, `
            + `à ${t.d} cm de l'axe. La section est un rectangle : quelle est sa largeur, en cm ?`;
    }
    return `Une boule a pour rayon ${t.R} cm. On la coupe par un plan à ${t.d} cm de son centre. `
        + 'Quel est le rayon de la section, en cm ?';
}

export function expliquerSection(t) {
    const r = reponseSection(t);
    if (t.marche === 'forme') {
        const pourquoi = {
            'pave-face': 'chaque coupe parallèle à une face reproduit cette face, un rectangle',
            'cube-face': 'chaque face d\'un cube est un carré, et la coupe la reproduit',
            'cylindre-base': 'la coupe reproduit la base, un disque de même rayon',
            'cylindre-axe': 'le plan coupe les deux disques le long d\'un segment, et descend tout droit de l\'un à l\'autre',
            'cone-base': 'la coupe est une réduction de la base : un disque plus petit',
            'pyramide-base': 'la coupe est une réduction de la base carrée : un carré plus petit',
            'boule-base': 'toute section plane d\'une boule est un disque'
        }[`${t.solide}-${t.plan}`];
        return `${t.forme} : ${pourquoi}.`;
    }
    if (t.marche === 'pave') {
        return t.plan === 'avant'
            ? `La section est un rectangle de mêmes dimensions que la face avant : ${t.L} cm sur ${t.h} cm. Aire : ${t.L} × ${t.h} = ${r} cm².`
            : `La section est un rectangle de mêmes dimensions que la face du dessus : ${t.L} cm sur ${t.l} cm. Aire : ${t.L} × ${t.l} = ${r} cm².`;
    }
    if (t.marche === 'reduction') {
        return `La section est une réduction de la base, de rapport k = ${t.hp} ÷ ${t.h} = ${t.k[0]}/${t.k[1]} `
            + `(distance au sommet ÷ hauteur). ${t.dim} × ${t.k[0]}/${t.k[1]} = ${r} cm.`;
    }
    const nomR = t.marche === 'cylindre' ? 'le rayon de la base' : 'le rayon de la boule';
    const fin = t.marche === 'cylindre' ? ` La largeur vaut le DOUBLE : 2 × ${t.demi} = ${r} cm.` : '';
    return `Le centre, le pied de la distance et un point du bord forment un triangle rectangle : `
        + `${nomR} (${t.R} cm) est l'hypoténuse. ${t.R}² − ${t.d}² = ${t.R * t.R} − ${t.d * t.d} = ${t.demi * t.demi}, `
        + `et √${t.demi * t.demi} = ${t.demi} cm.${fin}`;
}

export function leurresSection(t) {
    const r = reponseSection(t);
    const brut = (() => {
        if (t.marche === 'pave') {
            return [
                { value: t.plan === 'avant' ? t.L * t.l : t.L * t.h, why: 'C\'est l\'aire d\'une AUTRE face : regarde à quelle face le plan est parallèle.' },
                { value: t.L * t.l * t.h, why: 'C\'est le volume du pavé, pas l\'aire de la coupe.' },
                { value: t.plan === 'avant' ? 2 * (t.L + t.h) : 2 * (t.L + t.l), why: 'C\'est le périmètre de la section, pas son aire.' },
                { value: t.plan === 'avant' ? t.L + t.h : t.L + t.l, why: 'Tu as additionné les deux dimensions : une aire se calcule en les MULTIPLIANT.' }
            ];
        }
        if (t.marche === 'reduction') {
            return [
                { value: t.dim, why: 'La coupe est plus petite que la base : c\'est une réduction.' },
                { value: t.dim * (t.k[1] - t.k[0]) / t.k[1], why: 'Le rapport se calcule depuis le SOMMET, pas depuis la base.' },
                { value: t.hp, why: 'C\'est la distance au sommet, pas une dimension de la coupe.' },
                { value: t.dim * t.k[1] / t.k[0], why: 'Tu as divisé par le rapport : une réduction MULTIPLIE par k, qui est plus petit que 1.' }
            ];
        }
        if (t.marche === 'cylindre') {
            return [
                { value: t.demi, why: 'C\'est la MOITIÉ de la largeur : le rectangle s\'étend des deux côtés.' },
                { value: 2 * t.R, why: 'C\'est le diamètre : la coupe passerait par l\'axe.' },
                { value: t.R - t.d, why: 'Pythagore ne se soustrait pas sur les longueurs : il faut les carrés.' }
            ];
        }
        return [
            { value: t.R - t.d, why: 'On soustrait les CARRÉS, pas les longueurs : R² − d².' },
            { value: t.R, why: 'C\'est le rayon de la boule : la coupe passerait par le centre.' },
            { value: 2 * t.demi, why: 'C\'est le diamètre de la section.' }
        ];
    })();
    const vus = new Set([r]);
    return brut.filter(l => {
        if (!(l.value > 0) || vus.has(l.value)) return false;
        vus.add(l.value);
        return true;
    });
}

/* ── LES DESSINS ─────────────────────────────────────────────────────────── */
//
// LES TEINTES SONT DANS LE DESSIN (`vecteursPavage.js`, `homothetie.js`) : une
// ligne SVG sans couleur est invisible. Le solide en trait, la coupe teintée.

const TRAIT = 'stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"';
const CACHE = 'stroke="currentColor" stroke-width="1.4" stroke-dasharray="5 4" fill="none" opacity=".75"';
const COUPE = 'fill="var(--primary, #4f46e5)" fill-opacity=".28" stroke="var(--primary, #4f46e5)" stroke-width="2.2"';
const p = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;
const enveloppe = (corps, l = 260, h = 220, aria = 'Un solide et sa section') =>
    `<svg class="fig-svg ss-svg" viewBox="0 0 ${l} ${h}" role="img" aria-label="${aria}">${corps}</svg>`;

/** Un pavé (ou un cube) en perspective cavalière, et une coupe parallèle à la face avant ou au-dessus. */
function paveSvg(L, H, P, plan) {
    const f = P * 0.5, x0 = 40, y0 = 40 + f;
    const A = [x0, y0 + H], B = [x0 + L, y0 + H], C = [x0 + L, y0], D = [x0, y0];
    const d = (q) => [q[0] + f, q[1] - f];
    const coupe = plan === 'dessus'
        ? [[A[0], A[1] - H / 2], [B[0], B[1] - H / 2], d([B[0], B[1] - H / 2]), d([A[0], A[1] - H / 2])]
        : [A, B, C, D].map(q => [q[0] + f / 2, q[1] - f / 2]);
    return enveloppe(
        `<polygon points="${coupe.map(q => p(...q)).join(' ')}" ${COUPE}/>`
        + `<path d="M ${p(...d(A))} L ${p(...A)} M ${p(...d(A))} L ${p(...d(B))} M ${p(...d(A))} L ${p(...d(D))}" ${CACHE}/>`
        + `<path d="M ${p(...A)} L ${p(...B)} L ${p(...C)} L ${p(...D)} Z M ${p(...B)} L ${p(...d(B))} L ${p(...d(C))} L ${p(...C)} `
        + `M ${p(...D)} L ${p(...d(D))} L ${p(...d(C))}" ${TRAIT}/>`,
        // LE CADRE SUIT LE DESSIN : à taille fixe, un pavé haut et profond
        // sortait par le bas — vu sur la planche des sections.
        Math.ceil(x0 + L + f + 40), Math.ceil(y0 + H + 40));
}

/** Un cylindre debout ; coupe parallèle à la base (ellipse) ou à l'axe (rectangle). */
function cylindreSvg(plan) {
    const cx = 130, R = 70, ry = 20, haut = 40, bas = 180;
    const coupe = plan === 'axe'
        ? `<rect x="${cx - 50}" y="${haut - 10}" width="100" height="${bas - haut}" ${COUPE}/>`
        : `<ellipse cx="${cx}" cy="${(haut + bas) / 2}" rx="${R}" ry="${ry}" ${COUPE}/>`;
    return enveloppe(
        `<path d="M ${p(cx - R, bas)} A ${R} ${ry} 0 0 1 ${p(cx + R, bas)}" ${CACHE}/>` + coupe
        + `<ellipse cx="${cx}" cy="${haut}" rx="${R}" ry="${ry}" ${TRAIT}/>`
        + `<path d="M ${p(cx - R, haut)} L ${p(cx - R, bas)} A ${R} ${ry} 0 0 0 ${p(cx + R, bas)} L ${p(cx + R, haut)}" ${TRAIT}/>`);
}

/** Un cône ou une pyramide, coupé parallèlement à la base au rapport k depuis le sommet. */
function pointeSvg(solide, k = 0.5) {
    const cx = 130, sommet = 25, bas = 185, R = 80, ry = 22;
    const yc = sommet + (bas - sommet) * k;
    if (solide === 'cone') {
        return enveloppe(
            `<path d="M ${p(cx - R, bas)} A ${R} ${ry} 0 0 1 ${p(cx + R, bas)}" ${CACHE}/>`
            + `<ellipse cx="${cx}" cy="${yc}" rx="${R * k}" ry="${ry * k}" ${COUPE}/>`
            + `<path d="M ${p(cx - R, bas)} L ${p(cx, sommet)} L ${p(cx + R, bas)} A ${R} ${ry} 0 0 1 ${p(cx - R, bas)}" ${TRAIT}/>`);
    }
    // Base carrée en cavalière : avant-gauche, avant-droit, arrière-droit, arrière-gauche.
    const base = [[cx - 75, bas], [cx + 45, bas], [cx + 85, bas - 40], [cx - 35, bas - 40]];
    const S = [cx + 5, sommet];
    const vers = (q) => [S[0] + (q[0] - S[0]) * k, S[1] + (q[1] - S[1]) * k];
    return enveloppe(
        `<path d="M ${p(...base[3])} L ${p(...base[0])} M ${p(...base[3])} L ${p(...base[2])} M ${p(...base[3])} L ${p(...S)}" ${CACHE}/>`
        + `<polygon points="${base.map(vers).map(q => p(...q)).join(' ')}" ${COUPE}/>`
        + `<path d="M ${p(...base[0])} L ${p(...base[1])} L ${p(...base[2])} M ${p(...base[0])} L ${p(...S)} L ${p(...base[1])} `
        + `M ${p(...S)} L ${p(...base[2])}" ${TRAIT}/>`);
}

/** Une boule, son équateur, et une coupe parallèle à l'équateur. */
function bouleSvg(k = 0.45) {
    const cx = 130, cy = 110, R = 85, ry = R * 0.28;
    const yc = cy - R * k, rc = R * Math.sqrt(1 - k * k);
    return enveloppe(
        `<path d="M ${p(cx - R, cy)} A ${R} ${ry} 0 0 1 ${p(cx + R, cy)}" ${CACHE}/>`
        + `<path d="M ${p(cx - R, cy)} A ${R} ${ry} 0 0 0 ${p(cx + R, cy)}" ${TRAIT}/>`
        + `<ellipse cx="${cx}" cy="${yc.toFixed(1)}" rx="${rc.toFixed(1)}" ry="${(rc * 0.28).toFixed(1)}" ${COUPE}/>`
        + `<circle cx="${cx}" cy="${cy}" r="${R}" ${TRAIT}/>`
        + `<circle cx="${cx}" cy="${cy}" r="2.6" fill="currentColor"/>`, 260, 220);
}

/** Le dessin d'une question. */
export function dessinSection(t) {
    if (t.marche === 'forme') {
        if (t.solide === 'pave') return paveSvg(150, 90, 90, 'avant');
        if (t.solide === 'cube') return paveSvg(110, 110, 110, 'avant');
        if (t.solide === 'cylindre') return cylindreSvg(t.plan);
        if (t.solide === 'boule') return bouleSvg();
        return pointeSvg(t.solide, 0.55);
    }
    if (t.marche === 'pave') {
        const k = 130 / Math.max(t.L, t.h, t.l);
        return paveSvg(t.L * k, t.h * k, t.l * k, t.plan);
    }
    if (t.marche === 'reduction') return pointeSvg(t.solide, t.k[0] / t.k[1]);
    if (t.marche === 'cylindre') return cylindreSvg('axe');
    return bouleSvg(t.d / t.R);
}

function indicesDe(t) {
    if (t.marche === 'forme') return ['Regarde la face, la base ou l\'axe auquel le plan est parallèle.', 'Une coupe parallèle à une face ou à une base la reproduit, en vraie grandeur ou réduite.'];
    if (t.marche === 'pave') return ['La section a les mêmes dimensions que la face à laquelle elle est parallèle.', 'Repère les deux dimensions de cette face.'];
    if (t.marche === 'reduction') return ['La section est une réduction de la base.', 'Le rapport vaut : distance au sommet ÷ hauteur.'];
    return ['Trace le triangle rectangle : le centre, le pied de la distance, un point du bord.', 'Le rayon est l\'hypoténuse : utilise Pythagore.'];
}

export const sectionsSolidesGenerator = {
    id: 'geo.sections',
    label: 'Sections de solides',
    skills: [SKILL],
    answerKinds: ['numeric', 'choice'],
    ecrit: true,
    conseil: (p2) => conseilProgression(marchesCochees(p2, MARCHES_SECTIONS).length),
    params: [
        paramMarches({ marches: MARCHES_SECTIONS, mot: 'étape' }),
        {
            id: 'reponse', type: 'select', label: 'Réponse', papier: false,
            parMarche: true,
            options: [
                { value: 'saisie', label: 'À saisir (clavier de nombres)', court: 'Clavier', clavier: true },
                { value: 'choix', label: 'À choisir parmi quatre', court: '4' }
            ],
            default: 'saisie'
        }
    ],

    generate(params, ctx) {
        const rng = ctx.rng;
        const id = marcheAuRang(ctx.index ?? 0, marchesCochees(params, MARCHES_SECTIONS),
            totalDe(ctx, params), params);
        const t = tirerSection(rng, id);
        const enonce = enonceSection(t);
        const juste = reponseSection(t);
        const unite = uniteSection(t);
        const titre = (MARCHES_SECTIONS.find(m => m.id === id) || {}).nom;
        const html = `<div class="game-question">${enonce}</div>${figure(dessinSection(t), 'fig-volume')}`;
        const commun = {
            seed: rng.seed, generatorId: 'geo.sections', skillId: SKILL,
            prompt: { text: enonce, html },
            hints: indicesDe(t), explanation: expliquerSection(t),
            difficulty: { forme: 1, pave: 2, reduction: 3, cylindre: 4, boule: 4 }[id] || 2
        };
        if (id === 'forme') {
            return makeItem({
                ...commun, answerKind: 'choice', answer: juste,
                choices: FORMES.map(f => ({
                    value: f, label: f, correct: f === juste,
                    why: f === juste ? undefined : expliquerSection(t)
                })),
                meta: { marche: id, titre }
            });
        }
        const auChoix = valeurParMarche(params, 'reponse', id, 'saisie') === 'choix';
        const leurres = leurresSection(t);
        return makeItem({
            ...commun,
            answerKind: auChoix ? 'choice' : 'numeric',
            answer: juste,
            choices: auChoix ? finalizeChoices(rng, [
                { value: juste, label: `${juste} ${unite}`, correct: true },
                ...leurres.slice(0, 3).map(l => ({ value: l.value, label: `${l.value} ${unite}`, correct: false, why: l.why }))
            ]) : null,
            diagnostics: auChoix ? null : leurres,
            meta: { marche: id, titre, unit: unite, decimal: true }
        });
    }
};

// LES TRIANGLES PARTICULIERS, DANS LES DEUX SENS (remarque 238).
//
// Rémy : « on n'a pas d'exercice de codage de triangle particulier ou
// réciproquement si ? » — puis, sur la proposition des deux exercices : « les 2 ».
//
//   « Code le triangle »       : le triangle est NOMMÉ, l'élève pose le codage
//                                 (même activité que « Code la figure »).
//   « Quel est ce triangle ? » : le triangle est CODÉ, l'élève dit sa nature.
//
// UNE SEULE FABRIQUE POUR LES DEUX : la figure de l'un est exactement celle de
// l'autre, et tout ce qui se corrige se MESURE sur ses coordonnées
// (core/codage.js) — rien n'est écrit en dur, pas même « l'équilatéral a trois
// côtés égaux ».
//
// LE SOMMET PRINCIPAL N'EST PAS TOUJOURS A. Les noms sont tirés : sinon l'élève
// apprendrait « on marque [AB] et [AC] », une place, et non « les deux côtés
// qui partent du sommet principal », une propriété. C'est d'ailleurs pourquoi
// la consigne NOMME ce sommet (« isocèle en B ») : sans lui, on ne saurait pas
// quels côtés sont égaux.
//
// LES DIMENSIONS NE MENTENT PAS. Un « isocèle » dont l'angle au sommet vaudrait
// 60° serait équilatéral, et à 90° rectangle : l'élève coderait juste et serait
// compté faux. On tire donc l'angle au sommet loin de 60° et de 90°, et un
// triangle rectangle « simple » loin de l'isocèle.

import { makeItem, finalizeChoices } from '../items.js';
import { casesCochees } from '../casesCochees.js';
import {
    TYPES_TRIANGLE, PROPRIETES, construireFigure, classesDeLongueur, anglesDroitsDe,
    codageAttendu, marquesAttendues, COTES_TRIANGLE, POINTS_TRIANGLE
} from '../codage.js';
import { codageSvg } from '../codageSvg.js';
import { figure as encadrer } from '../figures.js';

const RAD = Math.PI / 180;

/** Combien de paquets de longueurs, et combien d'angles droits, chaque type doit montrer. */
const ATTENDU = {
    'tri-isocele': { paquets: 2, droits: 0 },
    'tri-equilateral': { paquets: 1, droits: 0 },
    'tri-rectangle': { paquets: 3, droits: 1 },
    'tri-rectangle-isocele': { paquets: 2, droits: 1 },
    'tri-quelconque': { paquets: 3, droits: 0 }
};

/** Les trois sommets d'un triangle du type demandé ; P0 est le sommet principal. */
function sommetsCanoniques(type, rng) {
    if (type === 'tri-rectangle') {
        // Deux côtés de l'angle droit franchement différents : un rapport
        // entre 1,4 et 2,2. Plus près de 1, il ressemblerait à un isocèle.
        const a = rng.int(5, 8);
        const b = Math.round(a * (1.4 + rng.next() * 0.8) * 10) / 10;
        return [{ x: 0, y: 0 }, { x: a, y: 0 }, { x: 0, y: b }];
    }
    if (type === 'tri-quelconque') {
        // LE PIÈGE HONNÊTE : un angle « presque droit » (80 à 84° ou 96 à
        // 100°) que rien ne code. La figure est à l'échelle — l'angle n'est
        // vraiment pas droit —, et l'élève apprend qu'on lit le codage, pas
        // l'impression.
        const angle = (rng.bool() ? rng.int(80, 84) : rng.int(96, 100)) * RAD;
        const a = rng.int(5, 7);
        const b = Math.round(a * (1.35 + rng.next() * 0.6) * 10) / 10;
        return [{ x: 0, y: 0 }, { x: a, y: 0 }, { x: b * Math.cos(angle), y: b * Math.sin(angle) }];
    }
    // Isocèles, équilatéral, rectangle isocèle : par l'angle au sommet principal.
    const angleSommet = {
        'tri-equilateral': 60,
        'tri-rectangle-isocele': 90,
        // Loin de 60° et de 90° : sinon ce serait un autre triangle.
        'tri-isocele': rng.pick([rng.int(34, 48), rng.int(70, 80), rng.int(104, 124)])
    }[type];
    const L = rng.int(7, 11);
    const demi = (angleSommet / 2) * RAD;
    return [
        { x: 0, y: 0 },
        { x: -L * Math.sin(demi), y: -L * Math.cos(demi) },
        { x: L * Math.sin(demi), y: -L * Math.cos(demi) }
    ];
}

/**
 * Un triangle du type demandé : ses sommets nommés au hasard, penché ou non.
 * @returns {{fig:Object, sommet:string}} `sommet` : le sommet principal (ou celui de l'angle droit)
 */
export function tirerTriangle(type, rng, penchee) {
    for (let essai = 0; essai < 40; essai++) {
        const [p0, p1, p2] = sommetsCanoniques(type, rng);
        const noms = rng.shuffle(['A', 'B', 'C']);
        const dims = { [noms[0]]: p0, [noms[1]]: p1, [noms[2]]: p2 };
        const rotation = penchee ? rng.int(0, 359) * RAD : (rng.bool() ? 0 : Math.PI);
        const fig = construireFigure(type, dims, rotation);
        const a = ATTENDU[type];
        if (classesDeLongueur(fig, COTES_TRIANGLE).length === a.paquets
            && anglesDroitsDe(fig, POINTS_TRIANGLE).length === a.droits) {
            return { fig, sommet: noms[0] };
        }
    }
    throw new Error(`[codageTriangle] aucun ${type} honnête en 40 essais`);
}

/** « isocèle en B », « équilatéral »… : la nature, telle qu'on la dit. */
export function natureDite(type, sommet) {
    return {
        'tri-isocele': `isocèle en ${sommet}`,
        'tri-equilateral': 'équilatéral',
        'tri-rectangle': `rectangle en ${sommet}`,
        'tri-rectangle-isocele': `rectangle isocèle en ${sommet}`,
        'tri-quelconque': 'quelconque'
    }[type];
}

/** La consigne de codage : le triangle nommé, avec ce qu'il faut pour le coder. */
function nomPourCoder(type, sommet) {
    return type === 'tri-equilateral' ? 'le triangle équilatéral ABC'
        : `le triangle ABC ${natureDite(type, sommet)}`;
}

const FAMILLES_OPTIONS = [
    { value: 'tri-isocele', label: 'Isocèle' },
    { value: 'tri-equilateral', label: 'Équilatéral' },
    { value: 'tri-rectangle', label: 'Rectangle' },
    { value: 'tri-rectangle-isocele', label: 'Rectangle isocèle' }
];

const PENCHEE = {
    id: 'penchee', type: 'select', label: 'Triangles penchés', default: 'parfois',
    aide: 'Posé sur sa base, un triangle isocèle se reconnaît à sa silhouette. Tourné, '
        + 'il faut le LIRE — c\'est là qu\'on voit qui a compris.',
    options: [
        { value: 'jamais', label: 'Jamais — posés sur un côté' },
        { value: 'parfois', label: 'Une fois sur deux' },
        { value: 'toujours', label: 'Toujours tournés' }
    ]
};

const penche = (p, rng) => (p.penchee === 'toujours' ? true : p.penchee === 'jamais' ? false : rng.bool());

// ─────────────────────────────── CODE LE TRIANGLE ───────────────────────────

function indicesCoder(type, sommet) {
    const liste = [];
    if (type === 'tri-equilateral') {
        liste.push('Équilatéral : les trois côtés ont la même longueur. Une seule marque, sur les trois.');
    } else if (type === 'tri-rectangle') {
        liste.push(`Rectangle en ${sommet} : le petit carré se pose en ${sommet}, et nulle part ailleurs.`);
        liste.push('Aucun côté n\'est égal à un autre : on ne pose AUCUNE marque d\'égalité.');
    } else {
        liste.push(`${type === 'tri-isocele' ? 'Isocèle' : 'Isocèle aussi'} en ${sommet} : les deux côtés qui `
            + `PARTENT de ${sommet} ont la même longueur. Même marque sur ces deux-là.`);
        liste.push('Le troisième côté, la base, n\'est égal à aucun autre : il reste nu.');
        if (type === 'tri-rectangle-isocele') liste.push(`Et rectangle en ${sommet} : le petit carré en ${sommet}.`);
    }
    return liste;
}

export const codageTriangleGenerator = {
    id: 'geo.codage-triangle',
    label: 'Coder un triangle particulier',
    skills: ['geo.triangles.coder'],
    answerKinds: ['grid'],
    params: [
        {
            id: 'familles', type: 'multiselect', label: 'Les triangles', default: [...TYPES_TRIANGLE],
            aide: 'L\'isocèle et le rectangle isocèle demandent de trouver le sommet '
                + 'principal ; l\'équilatéral et le rectangle se codent d\'un seul geste.',
            options: FAMILLES_OPTIONS
        },
        PENCHEE
    ],

    generate(params, ctx) {
        const rng = ctx.rng;
        const p = params || {};
        const familles = casesCochees(p.familles, TYPES_TRIANGLE);
        const type = rng.pick(familles);
        const penchee = penche(p, rng);
        const { fig, sommet } = tirerTriangle(type, rng, penchee);
        const nom = nomPourCoder(type, sommet);
        const texte = `Code ${nom} : même marque sur les côtés de même longueur, `
            + 'et le petit carré sur l\'angle droit.';

        return makeItem({
            seed: rng.seed,
            generatorId: 'geo.codage-triangle',
            skillId: 'geo.triangles.coder',
            answerKind: 'grid',
            prompt: {
                text: texte,
                html: `<div class="game-question">Code ${nom.replace('ABC', '<b>ABC</b>')}</div>`
            },
            answer: codageAttendu(fig, COTES_TRIANGLE, POINTS_TRIANGLE),
            hints: indicesCoder(type, sommet),
            explanation: `Dans ${nom} : ${PROPRIETES[type].join(' ; ')}.`,
            difficulty: { 'tri-equilateral': 1, 'tri-rectangle': 1, 'tri-isocele': 2, 'tri-rectangle-isocele': 3 }[type]
                + (penchee ? 1 : 0),
            meta: {
                type, dims: fig.dims, rotation: fig.rotation, sommet,
                avecDiagonales: false, segments: COTES_TRIANGLE, points: POINTS_TRIANGLE,
                // Pour la feuille : le nom sous la figure doit suffire à la coder.
                nom: `Triangle ${nom.replace(/^le triangle /, '')}`
            }
        });
    }
};

// ─────────────────────────────── QUEL EST CE TRIANGLE ? ─────────────────────

const TYPES_NATURE = [...TYPES_TRIANGLE, 'tri-quelconque'];

/**
 * LES LEURRES SONT LES ERREURS DE LA CLASSE, et chacun dit pourquoi ce n'est
 * pas lui. Le premier de chaque liste est le plus instructif (voir le rang que
 * garde `finalizeChoices`).
 */
function leurres(type, s, autre) {
    const L = (nature, why) => ({ value: nature, label: `Triangle ${nature}`, why });
    if (type === 'tri-isocele') return [
        L('équilatéral', 'Deux côtés seulement portent la même marque : le troisième n\'en a pas, il n\'est pas égal aux deux autres.'),
        L(`isocèle en ${autre}`, `Le sommet principal est celui d'où PARTENT les deux côtés égaux : c'est ${s}.`),
        L('quelconque', 'Deux côtés portent la même marque : ils sont égaux, le triangle est isocèle.'),
        L(`rectangle isocèle en ${s}`, `Aucun petit carré n'est codé en ${s} : on ne sait pas que l'angle est droit.`)
    ];
    if (type === 'tri-equilateral') return [
        L(`isocèle en ${s}`, 'Il est bien isocèle — mais les TROIS côtés portent la même marque : « équilatéral » en dit plus.'),
        L('quelconque', 'Les trois côtés portent la même marque : ils sont égaux.'),
        L(`rectangle en ${s}`, 'Aucun petit carré n\'est codé : rien ne dit qu\'un angle est droit.')
    ];
    if (type === 'tri-rectangle') return [
        L(`rectangle isocèle en ${s}`, 'Aucun côté ne porte de marque : on ne sait pas que deux côtés sont égaux.'),
        L(`rectangle en ${autre}`, `Le petit carré est en ${s} : c'est là que l'angle est droit.`),
        L(`isocèle en ${s}`, 'Aucune marque d\'égalité : rien ne dit que deux côtés sont égaux.'),
        L('quelconque', `Le petit carré en ${s} dit que l'angle y est droit : le triangle est rectangle.`)
    ];
    if (type === 'tri-rectangle-isocele') return [
        L(`isocèle en ${s}`, `Il est bien isocèle en ${s} — mais le petit carré dit aussi que l'angle est droit : « rectangle isocèle » en dit plus.`),
        L(`rectangle en ${s}`, `Il est bien rectangle en ${s} — mais deux côtés portent aussi la même marque : « rectangle isocèle » en dit plus.`),
        L('équilatéral', 'Deux côtés seulement sont égaux, et un angle droit ne se trouve jamais dans un triangle équilatéral.')
    ];
    // Quelconque : le piège est l'angle « presque droit » ou les côtés « presque égaux ».
    return [
        L(`rectangle en ${s}`, `Aucun petit carré n'est codé : l'angle en ${s} a l'air droit, mais on ne lit que le codage — et il n'est pas droit.`),
        L(`isocèle en ${s}`, 'Aucun côté ne porte de marque : rien ne dit que deux côtés sont égaux.'),
        L('équilatéral', 'Aucune marque d\'égalité : rien ne dit que les côtés sont égaux.')
    ];
}

export const natureTriangleGenerator = {
    id: 'geo.nature-triangle',
    label: 'Reconnaître un triangle à son codage',
    skills: ['geo.triangles.reconnaitre'],
    answerKinds: ['choice'],
    params: [
        {
            id: 'familles', type: 'multiselect', label: 'Les triangles', default: [...TYPES_NATURE],
            aide: '« Quelconque » montre un triangle dont un angle A L\'AIR droit, sans petit '
                + 'carré : c\'est lui qui apprend qu\'on lit le codage, pas l\'impression.',
            options: [...FAMILLES_OPTIONS, { value: 'tri-quelconque', label: 'Quelconque (le piège)' }]
        },
        PENCHEE
    ],

    generate(params, ctx) {
        const rng = ctx.rng;
        const p = params || {};
        const familles = casesCochees(p.familles, TYPES_NATURE);
        // ON PARCOURT LA LISTE, COMME « LE NOM DES ANGLES » : sur une fiche de
        // six figures, un tirage en donnerait trois fois le même.
        const i = Number(ctx.index) || 0;
        const type = familles[i % familles.length];
        const penchee = penche(p, rng);
        const { fig, sommet } = tirerTriangle(type, rng, penchee);
        const autre = rng.pick(['A', 'B', 'C'].filter(n => n !== sommet));
        const bonne = natureDite(type, sommet);
        const pose = { marques: marquesAttendues(fig, COTES_TRIANGLE), angles: {} };
        anglesDroitsDe(fig, POINTS_TRIANGLE).forEach(n => { pose.angles[n] = true; });
        const enonce = 'Quelle est la nature du triangle ABC ? Donne la plus précise.';

        return makeItem({
            seed: rng.seed,
            generatorId: 'geo.nature-triangle',
            skillId: 'geo.triangles.reconnaitre',
            answerKind: 'choice',
            prompt: {
                text: enonce,
                papier: enonce,
                html: `<div class="game-question">${enonce}</div>`
                    + encadrer(codageSvg(fig, {
                        segments: COTES_TRIANGLE, points: POINTS_TRIANGLE, pose,
                        // LA BORNE COMMUNE DES FIGURES D'ÉNONCÉ. Mesuré à 1440 px :
                        // un triangle haut et étroit montait à 730 px dans un
                        // plateau de 830, et la première ligne de la question
                        // passait sous l'en-tête.
                        classe: 'fig-svg'
                    }))
            },
            answer: bonne,
            choices: finalizeChoices(rng, [
                { value: bonne, label: `Triangle ${bonne}`, correct: true },
                ...leurres(type, sommet, autre)
            ], { count: 4 }),
            hints: [
                'On ne lit QUE ce qui est codé : les marques d\'égalité et le petit carré. '
                    + 'Ce qui « a l\'air » égal ou droit ne compte pas.',
                'Compte les côtés qui portent la même marque, puis cherche un petit carré.',
                `Ce triangle est ${bonne}.`
            ],
            explanation: type === 'tri-quelconque'
                ? 'Aucune marque, aucun petit carré : rien n\'est codé, le triangle est quelconque. '
                    + 'Ce qui a l\'air droit ne l\'est pas forcément — ici, il ne l\'est pas.'
                : `Ce triangle est ${bonne} : ${PROPRIETES[type][0]}.`,
            difficulty: { 'tri-equilateral': 1, 'tri-rectangle': 1, 'tri-isocele': 2,
                'tri-rectangle-isocele': 3, 'tri-quelconque': 3 }[type] + (penchee ? 1 : 0),
            meta: {
                type, dims: fig.dims, rotation: fig.rotation, sommet,
                avecDiagonales: false, segments: COTES_TRIANGLE, points: POINTS_TRIANGLE,
                nature: bonne
            }
        });
    }
};

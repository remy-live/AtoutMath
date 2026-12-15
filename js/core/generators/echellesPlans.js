// LES ÉCHELLES DES PLANS ET DES CARTES : 1/25 000, et ce qu'on en tire.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, 15 décembre : « commence par les trous du collège ». Le bilan du
// 16 novembre (docs/couverture-programme.md, § 2.9) le disait : « Les échelles
// (plans, cartes, maquettes) — rien ». Deux faux amis le cachaient : « L'Échelle
// des Tailles » parle des puissances de 10, et le mot « échelle » revient
// partout où l'on gradue un axe. Il n'y avait rien sur une carte au 1/25 000.
//
// ── UNE ÉCHELLE EST UN COEFFICIENT DE PROPORTIONNALITÉ ─────────────────────
//
// « 1/25 000 » veut dire : 1 cm sur la carte représente 25 000 cm en vrai.
// Tout le chapitre tient dans ce tableau à deux lignes, et dans UNE difficulté
// qui n'est pas la proportionnalité : la CONVERSION. 25 000 cm, c'est 250 m,
// c'est 0,25 km — et c'est là que l'élève se trompe, pas dans le produit. Les
// leurres de chaque marche sont donc d'abord des fautes de conversion
// (un rang de trop, un rang de moins), puis la division faite à l'envers.
//
// LES NOMBRES TOMBENT JUSTE : distance sur la carte entière ou en demi-cm,
// échelles « rondes » de la vraie vie (plans de maison au 1/100, cartes de
// randonnée au 1/25 000, routières au 1/250 000), et la réponse s'écrit avec
// au plus deux décimales dans l'unité demandée.
//
// Module sans DOM : il se teste sous Node.

import { makeItem, finalizeChoices } from '../items.js';
import {
    paramMarches, marchesCochees, marcheAuRang, conseilProgression, totalDe,
    valeurParMarche
} from '../progression.js';
import { afficherEnColonnes } from '../maths/fractionColonne.js';

export const MARCHES_ECHELLES = [
    { id: 'sens', nom: '1. Ce que veut dire 1/n' },
    { id: 'reelle', nom: '2. Distance réelle' },
    { id: 'plan', nom: '3. Distance sur le plan' },
    { id: 'trouver', nom: '4. Retrouver l\'échelle' },
    { id: 'agrandi', nom: '5. Une échelle plus grande que 1' }
];

const SKILL = 'mes.echelle';

/** Les échelles de la vraie vie, avec ce qu'elles dessinent et l'unité naturelle du réel. */
export const ECHELLES = [
    { n: 50, objet: 'le plan d\'une chambre', unite: 'm' },
    { n: 100, objet: 'le plan d\'une maison', unite: 'm' },
    { n: 200, objet: 'le plan d\'un appartement', unite: 'm' },
    { n: 500, objet: 'le plan d\'un collège', unite: 'm' },
    { n: 1000, objet: 'le plan d\'un quartier', unite: 'm' },
    { n: 5000, objet: 'le plan d\'une ville', unite: 'm' },
    { n: 10000, objet: 'le plan d\'une ville', unite: 'km' },
    { n: 25000, objet: 'une carte de randonnée', unite: 'km' },
    { n: 50000, objet: 'une carte de randonnée', unite: 'km' },
    { n: 100000, objet: 'une carte de la région', unite: 'km' },
    { n: 250000, objet: 'une carte routière', unite: 'km' }
];

/** Les échelles supérieures à 1 : un dessin PLUS GRAND que l'objet. */
const AGRANDIS = [
    { k: 2, objet: 'une coccinelle', de: 'd\'une coccinelle', reel: [0.5, 0.8, 1] },
    { k: 5, objet: 'une fourmi', de: 'd\'une fourmi', reel: [0.4, 0.6, 0.8, 1.2] },
    { k: 10, objet: 'un grain de riz', de: 'd\'un grain de riz', reel: [0.5, 0.6, 0.7] },
    { k: 20, objet: 'une puce', de: 'd\'une puce', reel: [0.2, 0.25, 0.3] }
];

/** « 1 500 », « 12,5 » : la virgule, et l'espace insécable des milliers. */
export const fr = (x) => {
    const r = Math.round(Number(x) * 1000) / 1000;
    const [ent, dec] = String(Math.abs(r)).split('.');
    const groupe = ent.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (r < 0 ? '−' : '') + (dec ? `${groupe},${dec}` : groupe);
};
const ech = (n) => `1/${fr(n)}`;

/** Centimètres → unité demandée. */
const DANS = { cm: 1, m: 100, km: 100000 };
const convertir = (cm, unite) => Math.round(cm / DANS[unite] * 1000) / 1000;

export function tirerEchelle(rng, marche) {
    const choisir = (l) => l[rng.int(0, l.length - 1)];
    if (marche === 'agrandi') {
        const a = choisir(AGRANDIS);
        return { marche, k: a.k, objet: a.objet, de: a.de, reel: choisir(a.reel) };
    }
    const e = choisir(ECHELLES);
    // UNE DEMI-UNITÉ UNE FOIS SUR TROIS : 4,5 cm se mesure à la règle.
    const d = rng.int(2, 14) + (rng.int(0, 2) === 0 ? 0.5 : 0);
    const reelCm = d * e.n;
    return { marche, n: e.n, objet: e.objet, unite: e.unite, d, reelCm, reel: convertir(reelCm, e.unite) };
}

export function enonceEchelle(t) {
    if (t.marche === 'sens') {
        const sur = t.objet.includes('carte') ? 'Sur cette carte' : 'Sur ce plan';
        return `${majuscule(t.objet)} est à l'échelle ${ech(t.n)}. ${sur}, 1 cm représente combien `
            + 'dans la réalité ? Réponds en mètres.';
    }
    if (t.marche === 'reelle') {
        return `Sur ${t.objet} à l'échelle ${ech(t.n)}, deux points sont à ${fr(t.d)} cm l'un de l'autre. `
            + `Quelle est leur distance réelle, en ${t.unite === 'km' ? 'kilomètres' : 'mètres'} ?`;
    }
    if (t.marche === 'plan') {
        return `Deux lieux sont à ${fr(t.reel)} ${t.unite} l'un de l'autre. À quelle distance sont-ils sur `
            + `${t.objet} à l'échelle ${ech(t.n)} ? Réponds en centimètres.`;
    }
    if (t.marche === 'trouver') {
        return `Sur un plan, ${fr(t.d)} cm représentent ${fr(t.reel)} ${t.unite} dans la réalité. `
            + `L'échelle s'écrit 1/n. Combien vaut n ?`;
    }
    return `Le dessin ${t.de} est à l'échelle ${t.k}. ${t.k === 10 ? 'Le grain' : 'L\'insecte'} mesure ${fr(t.reel)} cm en vrai. `
        + `Combien mesure-t-il sur le dessin, en centimètres ?`;
}

/** La réponse, dans l'unité que l'énoncé demande. */
export function reponseEchelle(t) {
    if (t.marche === 'sens') return t.n / 100;
    if (t.marche === 'reelle') return t.reel;
    if (t.marche === 'plan') return t.d;
    if (t.marche === 'trouver') return t.n;
    return Math.round(t.reel * t.k * 100) / 100;
}

export const uniteEchelle = (t) => ({ sens: 'm', reelle: t.unite, plan: 'cm', trouver: '', agrandi: 'cm' })[t.marche];

/** L'explication : le tableau de proportionnalité, puis la conversion, écrite. */
export function expliquerEchelle(t) {
    if (t.marche === 'sens') {
        return `${ech(t.n)} : 1 cm sur le plan représente ${fr(t.n)} cm dans la réalité, `
            + `c'est-à-dire ${fr(t.n / 100)} m (on divise par 100).`;
    }
    if (t.marche === 'reelle') {
        return `${fr(t.d)} × ${fr(t.n)} = ${fr(t.reelCm)} cm dans la réalité. Puis on convertit : `
            + `${fr(t.reelCm)} cm = ${fr(t.reel)} ${t.unite}.`;
    }
    if (t.marche === 'plan') {
        return `On convertit d'abord en centimètres : ${fr(t.reel)} ${t.unite} = ${fr(t.reelCm)} cm. `
            + `Puis on divise par ${fr(t.n)} : ${fr(t.reelCm)} ÷ ${fr(t.n)} = ${fr(t.d)} cm.`;
    }
    if (t.marche === 'trouver') {
        return `Dans la MÊME unité : ${fr(t.reel)} ${t.unite} = ${fr(t.reelCm)} cm. `
            + `${fr(t.reelCm)} ÷ ${fr(t.d)} = ${fr(t.n)} : 1 cm représente ${fr(t.n)} cm, l'échelle est ${ech(t.n)}.`;
    }
    return `Échelle ${t.k} : le dessin est ${t.k} fois PLUS GRAND que l'objet. `
        + `${fr(t.reel)} × ${t.k} = ${fr(reponseEchelle(t))} cm.`;
}

/** Les leurres : les fautes de conversion d'abord, puis l'opération à l'envers. */
export function leurresEchelle(t) {
    const juste = reponseEchelle(t);
    const brut = (() => {
        if (t.marche === 'sens') {
            return [
                { value: t.n, why: `${fr(t.n)}, c'est en CENTIMÈTRES. En mètres, on divise par 100.` },
                { value: t.n / 1000, why: 'Tu as divisé par 1 000 : c\'est le passage des mètres aux kilomètres, pas des centimètres aux mètres.' },
                { value: t.n / 10, why: 'Tu as divisé par 10 : de centimètres en mètres, on divise par 100.' }
            ];
        }
        if (t.marche === 'reelle') {
            const autre = t.unite === 'km' ? 1000 : 100;
            return [
                { value: t.reelCm, why: `${fr(t.reelCm)}, c'est en centimètres. Il reste à convertir en ${t.unite}.` },
                { value: t.reel * 10, why: 'Un rang de trop : refais la conversion, rang par rang.' },
                { value: t.reel / 10, why: 'Un rang de moins : refais la conversion, rang par rang.' },
                { value: Math.round(t.reelCm / autre * 1000) / 1000, why: `Tu as divisé par ${fr(autre)} : ce n'est pas le bon passage de cm en ${t.unite}.` }
            ];
        }
        if (t.marche === 'plan') {
            return [
                { value: Math.round(t.reel / t.n * 1e6) / 1e6, why: `Tu as divisé des ${t.unite} par ${fr(t.n)} : convertis d'abord en centimètres.` },
                { value: t.d * 10, why: 'Un rang de trop : refais la conversion en centimètres.' },
                { value: t.d / 10, why: 'Un rang de moins : refais la conversion en centimètres.' }
            ];
        }
        if (t.marche === 'trouver') {
            return [
                { value: Math.round(t.reel / t.d * 1000) / 1000, why: `Tu as divisé des ${t.unite} par des cm : il faut la MÊME unité des deux côtés.` },
                { value: t.n / 10, why: 'Un rang de moins : refais la conversion en centimètres.' },
                { value: t.n * 10, why: 'Un rang de trop : refais la conversion en centimètres.' }
            ];
        }
        return [
            { value: Math.round(t.reel / t.k * 1000) / 1000, why: `Une échelle ${t.k} AGRANDIT : le dessin est plus grand que l'insecte, on multiplie.` },
            { value: t.reel + t.k, why: `On ne rajoute pas ${t.k} : le dessin est ${t.k} FOIS plus grand.` },
            { value: juste * 10, why: 'Un rang de trop.' }
        ];
    })();
    const vus = new Set([juste]);
    return brut.filter(l => {
        const v = Math.round(l.value * 1e6) / 1e6;
        if (!Number.isFinite(v) || v <= 0 || vus.has(v)) return false;
        vus.add(v);
        l.value = v;
        return true;
    });
}

function indicesDe(t) {
    if (t.marche === 'agrandi') {
        return ['Une échelle plus grande que 1 veut dire que le dessin est PLUS GRAND que l\'objet.',
            `Échelle ${t.k} : chaque longueur est multipliée par ${t.k} sur le dessin.`];
    }
    return [
        `${ech(t.n ?? 1)} : 1 cm sur le plan représente ${fr(t.n ?? 1)} cm dans la réalité.`,
        'Fais le calcul en centimètres, et ne convertis qu\'à la fin.',
        '1 m = 100 cm et 1 km = 100 000 cm.'
    ];
}

export const echellesPlansGenerator = {
    id: 'mes.echelles-plans',
    label: 'Plans et cartes à l\'échelle',
    // LA FEUILLE EMPILE SES FRACTIONS : « aucune fraction à plat », Rémy —
    // sur le papier aussi (voir `fractions` dans core/fiche.js).
    fractions: true,
    skills: [SKILL],
    answerKinds: ['numeric', 'choice'],
    ecrit: true,
    conseil: (p) => conseilProgression(marchesCochees(p, MARCHES_ECHELLES).length),
    params: [
        paramMarches({ marches: MARCHES_ECHELLES, mot: 'étape' }),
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
        const id = marcheAuRang(ctx.index ?? 0, marchesCochees(params, MARCHES_ECHELLES),
            totalDe(ctx, params), params);
        const t = tirerEchelle(rng, id);
        const enonce = enonceEchelle(t);
        const juste = reponseEchelle(t);
        const unite = uniteEchelle(t);
        const auChoix = valeurParMarche(params, 'reponse', id, 'saisie') === 'choix';
        const etiquette = (v) => `${fr(v)}${unite ? ` ${unite}` : ''}`;
        const leurres = leurresEchelle(t);
        return makeItem({
            seed: rng.seed,
            generatorId: 'mes.echelles-plans',
            skillId: SKILL,
            answerKind: auChoix ? 'choice' : 'numeric',
            // L'ÉCHELLE S'AFFICHE EN COLONNES. Règle du dépôt : « je ne veux que
            // des fractions en colonnes ». Le texte, lui, garde « 1/25 000 » :
            // il part aussi dans la feuille et dans la voix.
            prompt: { text: enonce, html: `<div class="game-question">${afficherEnColonnes(enonce)}</div>` },
            answer: juste,
            choices: auChoix ? finalizeChoices(rng, [
                { value: juste, label: etiquette(juste), correct: true },
                ...leurres.slice(0, 3).map(l => ({ value: l.value, label: etiquette(l.value), correct: false, why: l.why }))
            ]) : null,
            diagnostics: auChoix ? null : leurres,
            hints: indicesDe(t),
            explanation: expliquerEchelle(t),
            difficulty: { sens: 1, reelle: 2, plan: 3, trouver: 4, agrandi: 2 }[id] || 2,
            meta: {
                marche: id, titre: (MARCHES_ECHELLES.find(m => m.id === id) || {}).nom,
                unit: unite, decimal: true
            }
        });
    }
};

const majuscule = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);

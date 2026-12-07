// AGRANDIR, RÉDUIRE : les longueurs × k, les aires × k², les volumes × k³.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, remarque 100 : « 2? oui » — combler la 3e avant le brevet
// (docs/audit-2026-12.md, partie G : « volumes » en 3e). « Le Volume des
// Solides » calcule déjà le volume de chacun des sept solides ; ce que le
// brevet demande EN PLUS, et que rien ne posait, c'est l'effet d'un
// agrandissement ou d'une réduction : une maquette, un ballon deux fois plus
// grand, un cône coupé à mi-hauteur.
//
// UNE SEULE IDÉE, ET UNE SEULE ERREUR. L'idée : chaque dimension est
// multipliée par k, donc une aire (deux dimensions) par k × k, un volume
// (trois) par k × k × k. L'erreur : multiplier l'aire ou le volume par k
// lui-même. C'est le premier leurre de chaque marche, et c'est lui que les
// explications nomment.
//
// LES NOMBRES TOMBENT JUSTE : le rapport est entier pour un agrandissement
// (2 à 5) ou vaut 0,5 pour une réduction, et la mesure de départ est choisie
// pour que la réponse soit un entier ou un demi. On n'apprend pas k³ en même
// temps qu'une division décimale.
//
// Module sans DOM : il se teste sous Node.

import { makeItem, finalizeChoices } from '../items.js';
import {
    paramMarches, marchesCochees, marcheAuRang, conseilProgression, totalDe,
    valeurParMarche
} from '../progression.js';

export const MARCHES_AGRANDISSEMENT = [
    { id: 'longueur', nom: '1. Les longueurs, × k' },
    { id: 'aire', nom: '2. Les aires, × k²' },
    { id: 'volume', nom: '3. Les volumes, × k³' },
    { id: 'coefficient', nom: '4. Par combien est-ce multiplié ?' },
    { id: 'retrouver-k', nom: '5. Retrouver le rapport' }
];

const SKILL = 'mes.agrandissement';
const MOT = 'étape';

/** Les objets qu'on agrandit, avec leur grandeur et des mesures de départ plausibles. */
const FIGURES = [
    { nom: 'un triangle', f: false, cote: 'un côté' },
    { nom: 'un rectangle', f: false, cote: 'la longueur' },
    { nom: 'une figure', f: true, cote: 'un côté' }
];
const SOLIDES = [
    { nom: 'un cube', f: false }, { nom: 'une pyramide', f: true },
    { nom: 'un cône', f: false }, { nom: 'un pavé droit', f: false }
];

/** « 1 500 », « 12,5 » : la virgule, et l'espace des milliers. */
const fr = (x) => {
    const [ent, dec] = String(Math.round(Number(x) * 100) / 100).split('.');
    const groupe = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
    return dec ? `${groupe},${dec}` : groupe;
};
const ecrireK = (k) => fr(k);
const puissance = (n) => (n === 2 ? '²' : n === 3 ? '³' : '');

/**
 * TIRER UNE QUESTION. Le rapport, puis une mesure de départ qui fait tomber
 * la réponse juste — pour une réduction à 0,5, une mesure multiple de 2ⁿ.
 */
export function tirerAgrandissement(rng, marche) {
    const choisir = (l) => l[rng.int(0, l.length - 1)];
    const reduction = rng.int(0, 3) === 0;
    const k = reduction ? 0.5 : choisir([2, 3, 4, 5]);
    const n = marche === 'longueur' ? 1 : marche === 'aire' ? 2 : 3;
    if (marche === 'coefficient') {
        const dim = choisir([2, 3]);
        return { marche, k: choisir([2, 3, 4, 5, 10]), dim, reduction: false };
    }
    if (marche === 'retrouver-k') {
        const dim = choisir([2, 3]);
        const kk = choisir([2, 3, 4, 5]);
        return { marche, k: kk, dim, facteur: kk ** dim, reduction: false };
    }
    // La mesure de départ : entière, et divisible par 2ⁿ en cas de réduction.
    const base = reduction ? (2 ** n) * rng.int(2, 12) : rng.int(2, n === 3 ? 12 : 20);
    const objet = n === 3 ? choisir(SOLIDES) : choisir(FIGURES);
    return { marche, k, n, reduction, depart: base, arrivee: base * k ** n, objet };
}

/** L'énoncé. */
export function enonceAgrandissement(t) {
    if (t.marche === 'coefficient') {
        return `On agrandit un ${t.dim === 2 ? 'dessin' : 'solide'} : ses longueurs sont multipliées par ${t.k}. `
            + `Par combien ${t.dim === 2 ? 'son aire est-elle multipliée' : 'son volume est-il multiplié'} ?`;
    }
    if (t.marche === 'retrouver-k') {
        return `On agrandit un ${t.dim === 2 ? 'dessin' : 'solide'} : ${t.dim === 2 ? 'son aire' : 'son volume'} est `
            + `multiplié${t.dim === 2 ? 'e' : ''} par ${fr(t.facteur)}. Par combien ses longueurs ont-elles été multipliées ?`;
    }
    const verbe = t.reduction ? 'On le réduit' : 'On l’agrandit';
    const verbeF = t.reduction ? 'On la réduit' : 'On l’agrandit';
    const v = t.objet.f ? verbeF : verbe;
    const rapport = `avec le rapport k = ${ecrireK(t.k)}`;
    if (t.marche === 'longueur') {
        return `${majuscule(t.objet.cote)} d’${t.objet.nom} mesure ${fr(t.depart)} cm. `
            + `${v} ${rapport}. Combien mesure cette longueur ensuite ?`;
    }
    if (t.marche === 'aire') {
        return `${majuscule(t.objet.nom)} a une aire de ${fr(t.depart)} cm². ${v} ${rapport}. `
            + `Quelle est son aire ensuite ?`;
    }
    return `${majuscule(t.objet.nom)} a un volume de ${fr(t.depart)} cm³. ${v} ${rapport}. `
        + `Quel est son volume ensuite ?`;
}

export function reponseAgrandissement(t) {
    if (t.marche === 'coefficient') return t.k ** t.dim;
    if (t.marche === 'retrouver-k') return t.k;
    return t.arrivee;
}

export const uniteAgrandissement = (t) => (['coefficient', 'retrouver-k'].includes(t.marche) ? ''
    : `cm${puissance(t.n)}`);

/** L'explication : le calcul, puis la raison — et la raison nomme la puissance. */
export function expliquerAgrandissement(t) {
    if (t.marche === 'coefficient') {
        return `${t.dim === 2 ? 'Une aire a deux dimensions' : 'Un volume a trois dimensions'}, chacune × ${t.k} : `
            + `${Array(t.dim).fill(t.k).join(' × ')} = ${fr(t.k ** t.dim)}.`;
    }
    if (t.marche === 'retrouver-k') {
        return `On cherche le nombre qui, multiplié ${t.dim === 2 ? 'par lui-même' : 'deux fois par lui-même'}, donne ${fr(t.facteur)} : `
            + `${Array(t.dim).fill(t.k).join(' × ')} = ${fr(t.facteur)}, donc k = ${t.k}.`;
    }
    const k = ecrireK(t.k);
    if (t.n === 1) return `${fr(t.depart)} × ${k} = ${fr(t.arrivee)} cm. Une longueur est multipliée par k.`;
    const chaine = Array(t.n).fill(k).join(' × ');
    return `${t.n === 2 ? 'Une aire' : 'Un volume'} est multiplié${t.n === 2 ? 'e' : ''} par k${puissance(t.n)} = ${chaine} = ${fr(t.k ** t.n)} : `
        + `${fr(t.depart)} × ${fr(t.k ** t.n)} = ${fr(t.arrivee)} cm${puissance(t.n)}. Pas par k : ${t.n === 2 ? 'deux' : 'trois'} dimensions changent.`;
}

/** Les leurres : d'abord « × k » (l'erreur du chapitre), puis les voisines. */
export function leurresAgrandissement(t) {
    const brut = (() => {
        if (t.marche === 'coefficient') {
            return [
                { value: t.k, why: `Les longueurs sont × ${t.k}, mais ${t.dim === 2 ? 'l’aire' : 'le volume'} a ${t.dim === 2 ? 'deux' : 'trois'} dimensions.` },
                { value: t.k * t.dim, why: `${t.k} × ${t.dim} : tu as multiplié par le nombre de dimensions. Il faut multiplier ${t.k} par lui-même.` },
                { value: t.dim === 2 ? t.k ** 3 : t.k ** 2, why: t.dim === 2 ? 'C’est pour un volume (trois dimensions). Une aire n’en a que deux.' : 'C’est pour une aire (deux dimensions). Un volume en a trois.' }
            ];
        }
        if (t.marche === 'retrouver-k') {
            return [
                { value: t.facteur, why: `C’est le coefficient ${t.dim === 2 ? 'de l’aire' : 'du volume'}. Celui des longueurs est plus petit.` },
                { value: Math.round(t.facteur / t.dim * 100) / 100, why: `Tu as divisé par ${t.dim}. Il faut le nombre qui, multiplié par lui-même, redonne ${fr(t.facteur)}.` },
                { value: t.k + 1, why: `${Array(t.dim).fill(t.k + 1).join(' × ')} = ${fr((t.k + 1) ** t.dim)}, pas ${fr(t.facteur)}.` }
            ];
        }
        const n = t.n;
        const autre = [
            { value: t.depart * t.k, why: n === 1 ? '' : `Tu as multiplié par k. ${n === 2 ? 'Une aire' : 'Un volume'} se multiplie par k${puissance(n)}.` },
            { value: n === 3 ? t.depart * t.k ** 2 : t.depart * t.k ** 3,
                why: n === 3 ? 'Tu as multiplié par k² : c’est pour une aire. Un volume se multiplie par k³.' : (n === 2 ? 'Tu as multiplié par k³ : c’est pour un volume.' : 'Tu as multiplié par k³ : c’est pour un volume, pas une longueur.') },
            { value: t.reduction ? t.depart / 2 ** (n === 1 ? 2 : 1) : t.depart + t.k,
                why: t.reduction ? 'Ce n’est pas le bon nombre de divisions par 2.' : `Tu as ajouté ${ecrireK(t.k)} au lieu de multiplier.` },
            { value: t.depart, why: 'C’est la mesure de départ, avant l’agrandissement ou la réduction.' }
        ];
        return n === 1 ? autre.slice(1) : autre;
    })();
    const juste = reponseAgrandissement(t);
    const vus = new Set([juste]);
    return brut.filter(l => {
        const v = Math.round(l.value * 100) / 100;
        if (!Number.isFinite(v) || v <= 0 || vus.has(v)) return false;
        vus.add(v);
        l.value = v;
        return true;
    });
}

function indicesDe(t) {
    if (t.marche === 'coefficient' || t.marche === 'retrouver-k') {
        return [
            'Une longueur a une dimension, une aire deux, un volume trois.',
            'Chaque dimension est multipliée par k.',
            t.dim === 2 ? 'Une aire est donc multipliée par k × k.' : 'Un volume est donc multiplié par k × k × k.'
        ];
    }
    return [
        `${t.reduction ? 'Réduire' : 'Agrandir'} avec le rapport k = ${ecrireK(t.k)} multiplie chaque longueur par ${ecrireK(t.k)}.`,
        t.n === 1 ? 'Ici, on cherche une longueur.' : `Ici, ${t.n === 2 ? 'une aire : deux dimensions' : 'un volume : trois dimensions'}.`,
        t.n === 1 ? `Le calcul : ${fr(t.depart)} × ${ecrireK(t.k)}.` : `Le calcul : ${fr(t.depart)} × ${Array(t.n).fill(ecrireK(t.k)).join(' × ')}.`
    ];
}

export const agrandissementGenerator = {
    id: 'mes.agrandissement',
    label: 'Agrandir, réduire',
    skills: [SKILL],
    answerKinds: ['numeric', 'choice'],
    ecrit: true,
    conseil: (p) => conseilProgression(marchesCochees(p, MARCHES_AGRANDISSEMENT).length),
    params: [
        paramMarches({ marches: MARCHES_AGRANDISSEMENT, mot: MOT }),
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
        const id = marcheAuRang(ctx.index ?? 0, marchesCochees(params, MARCHES_AGRANDISSEMENT),
            totalDe(ctx, params), params);
        const t = tirerAgrandissement(rng, id);
        const enonce = enonceAgrandissement(t);
        const juste = reponseAgrandissement(t);
        const unite = uniteAgrandissement(t);
        const auChoix = valeurParMarche(params, 'reponse', id, 'saisie') === 'choix';
        const etiquette = (v) => `${fr(v)}${unite ? ` ${unite}` : ''}`;
        const choix = auChoix ? finalizeChoices(rng, [
            { value: juste, label: etiquette(juste), correct: true },
            ...leurresAgrandissement(t).slice(0, 3).map(l => ({ value: l.value, label: etiquette(l.value), correct: false, why: l.why }))
        ]) : null;
        return makeItem({
            seed: rng.seed,
            generatorId: 'mes.agrandissement',
            skillId: SKILL,
            answerKind: auChoix ? 'choice' : 'numeric',
            prompt: { text: enonce, html: `<div class="game-question">${enonce}</div>` },
            answer: juste,
            choices: choix,
            hints: indicesDe(t),
            explanation: expliquerAgrandissement(t),
            difficulty: { longueur: 1, aire: 2, volume: 3, coefficient: 3, 'retrouver-k': 4 }[id] || 2,
            meta: {
                marche: id, titre: (MARCHES_AGRANDISSEMENT.find(m => m.id === id) || {}).nom,
                unit: unite, decimal: true
            }
        });
    }
};

const majuscule = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);

// VOLUMES ET CONTENANCES : 1 dm³ = 1 L, et le pont entre les deux tableaux.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, remarque 100 : « 2? oui » — combler la 3e avant le brevet, dont les
// « contenances ». MESURÉ avant d'écrire : le Tableau de Conversion a déjà
// ses contenances (hL → mL) et ses volumes (m³ → mm³), chacun dans sa
// famille. Ce que rien ne posait, c'est le PASSAGE de l'un à l'autre — « une
// cuve de 2,5 m³, combien de litres ? », la question du brevet — et c'est
// là que l'élève se trompe : il convertit des m³ comme des mètres, un rang
// par unité, et trouve 25 L.
//
// UNE SEULE ÉGALITÉ À RETENIR : 1 dm³ = 1 L. Tout le reste en découle —
// 1 m³ = 1 000 dm³ = 1 000 L, 1 cm³ = 1 mL — et chaque explication y revient.
//
// LES LEURRES SONT LES RANGS OUBLIÉS : × 10 ou × 100 au lieu de × 1 000
// (convertir un volume comme une longueur ou une aire), et le nombre recopié
// tel quel.
//
// Module sans DOM : il se teste sous Node.

import { makeItem, finalizeChoices } from '../items.js';
import {
    paramMarches, marchesCochees, marcheAuRang, conseilProgression, totalDe,
    valeurParMarche
} from '../progression.js';

export const MARCHES_CONTENANCE = [
    { id: 'dm3-L', nom: '1. Des dm³ en litres' },
    { id: 'cm3-mL', nom: '2. Des cm³ en mL' },
    { id: 'm3-L', nom: '3. Des m³ en litres' },
    { id: 'L-m3', nom: '4. Des litres en m³' },
    { id: 'cm3-L', nom: '5. Des cm³ en litres' },
    { id: 'probleme', nom: '6. Combien de litres dans ce pavé ?' }
];

const SKILL = 'mes.volume.contenance';
const MOT = 'étape';

/** « 2 500 », « 0,33 » : la virgule, et l'espace insécable des milliers. */
export const fr = (x) => {
    const [ent, dec] = String(Math.round(Number(x) * 1000) / 1000).split('.');
    const groupe = ent.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return dec ? `${groupe},${dec}` : groupe;
};

/** Arrondi d'affichage : 0.1 × 3 vaut 0,30000000000000004 en flottant. */
const net = (x) => Math.round(x * 1e6) / 1e6;

const choisir = (rng, l) => l[rng.int(0, l.length - 1)];

/** LES RÉCIPIENTS : un objet que l'élève connaît, et la mesure qui lui va. */
const CUVES_M3 = [
    { quoi: 'Une cuve à eau', v: [1, 2, 3, 5, 1.5, 2.5] },
    { quoi: 'Une piscine gonflable', v: [4, 6, 8, 12, 7.5] },
    { quoi: 'Un camion-citerne', v: [20, 25, 30, 18] }
];
const LITRES = [500, 750, 1500, 2000, 2500, 3000, 12000, 250];
const CM3 = [
    { quoi: 'Une canette', v: [330, 250, 500] },
    { quoi: 'Une bouteille', v: [750, 1500, 2000, 500] },
    { quoi: 'Un pot de yaourt', v: [125, 150] }
];

export function tirerContenance(rng, marche) {
    if (marche === 'dm3-L') {
        const v = choisir(rng, [2, 5, 12, 25, 40, 75, 1.5, 3.5, 0.5]);
        return { marche, depart: v, de: 'dm³', vers: 'L', facteur: 1, reponse: v };
    }
    if (marche === 'cm3-mL') {
        const v = choisir(rng, [25, 50, 125, 250, 330, 15, 7.5]);
        return { marche, depart: v, de: 'cm³', vers: 'mL', facteur: 1, reponse: v };
    }
    if (marche === 'm3-L') {
        const c = choisir(rng, CUVES_M3);
        const v = choisir(rng, c.v);
        return { marche, quoi: c.quoi, depart: v, de: 'm³', vers: 'L', facteur: 1000, reponse: net(v * 1000) };
    }
    if (marche === 'L-m3') {
        const v = choisir(rng, LITRES);
        return { marche, depart: v, de: 'L', vers: 'm³', facteur: 1 / 1000, reponse: net(v / 1000) };
    }
    if (marche === 'cm3-L') {
        const c = choisir(rng, CM3);
        const v = choisir(rng, c.v);
        return { marche, quoi: c.quoi, depart: v, de: 'cm³', vers: 'L', facteur: 1 / 1000, reponse: net(v / 1000) };
    }
    // 'probleme' : un aquarium en cm, ou un bassin en m. Les dimensions sont
    // choisies pour que le volume tombe sur un nombre entier de litres.
    if (rng.int(0, 1)) {
        const [a, b, c] = [choisir(rng, [40, 50, 60, 80, 100]), choisir(rng, [20, 25, 30, 40]),
            choisir(rng, [20, 30, 40, 50])];
        const cm3 = a * b * c;
        return { marche, cadre: 'aquarium', dims: [a, b, c], unite: 'cm', volume: cm3, de: 'cm³',
            vers: 'L', facteur: 1 / 1000, reponse: net(cm3 / 1000) };
    }
    const [a, b, c] = [choisir(rng, [2, 3, 4, 5, 10]), choisir(rng, [2, 3, 4]), choisir(rng, [1, 2, 1.5])];
    const m3 = net(a * b * c);
    return { marche, cadre: 'bassin', dims: [a, b, c], unite: 'm', volume: m3, de: 'm³',
        vers: 'L', facteur: 1000, reponse: net(m3 * 1000) };
}

export function enonceContenance(t) {
    if (t.marche === 'm3-L') return `${t.quoi} contient ${fr(t.depart)} m³ d’eau. Combien de litres ?`;
    if (t.marche === 'cm3-L') return `${t.quoi} a un volume de ${fr(t.depart)} cm³. Combien de litres ?`;
    if (t.marche === 'probleme') {
        const [a, b, c] = t.dims.map(fr);
        return t.cadre === 'aquarium'
            ? `Un aquarium en forme de pavé mesure ${a} cm de long, ${b} cm de large et ${c} cm de haut. `
                + 'Combien de litres d’eau peut-il contenir ?'
            : `Un bassin en forme de pavé mesure ${a} m de long, ${b} m de large et ${c} m de profondeur. `
                + 'Combien de litres d’eau peut-il contenir ?';
    }
    // « Combien de litres font 1,5 dm³ ? » et non « 1,5 dm³, combien de
    // litres ? » : lu sur la feuille, le second se lisait comme une note.
    const unite = { L: 'litres', mL: 'mL', 'm³': 'm³' }[t.vers];
    return `Combien de ${unite} font ${fr(t.depart)} ${t.de} ?`;
}

export const uniteContenance = (t) => t.vers;

/** L'explication revient toujours à 1 dm³ = 1 L. */
export function expliquerContenance(t) {
    const r = fr(t.reponse);
    switch (t.marche) {
        case 'dm3-L': return `1 dm³ = 1 L : ${fr(t.depart)} dm³ = ${r} L. Le nombre ne change pas.`;
        case 'cm3-mL': return `1 cm³ = 1 mL (un millième de dm³, un millième de litre) : ${fr(t.depart)} cm³ = ${r} mL.`;
        case 'm3-L': return `1 m³ = 1 000 dm³, et 1 dm³ = 1 L : 1 m³ = 1 000 L. `
            + `${fr(t.depart)} × 1 000 = ${r} L.`;
        case 'L-m3': return `1 000 L = 1 000 dm³ = 1 m³ : on divise par 1 000. ${fr(t.depart)} ÷ 1 000 = ${r} m³.`;
        case 'cm3-L': return `1 cm³ = 1 mL, et 1 000 mL = 1 L : on divise par 1 000. `
            + `${fr(t.depart)} cm³ = ${fr(t.depart)} mL = ${r} L.`;
        default: {
            const [a, b, c] = t.dims.map(fr);
            return t.cadre === 'aquarium'
                ? `Volume : ${a} × ${b} × ${c} = ${fr(t.volume)} cm³. 1 000 cm³ = 1 dm³ = 1 L : `
                    + `${fr(t.volume)} ÷ 1 000 = ${r} L.`
                : `Volume : ${a} × ${b} × ${c} = ${fr(t.volume)} m³. 1 m³ = 1 000 L : `
                    + `${fr(t.volume)} × 1 000 = ${r} L.`;
        }
    }
}

/** Les leurres : les rangs oubliés, puis le nombre recopié. */
export function leurresContenance(t) {
    const d = t.marche === 'probleme' ? t.volume : t.depart;
    const multiplie = t.facteur > 1;
    const brut = t.facteur === 1
        ? [
            { value: net(d * 1000), why: `1 ${t.de} vaut exactement 1 ${t.vers} : rien à multiplier. `
                + 'Le × 1 000, c’est pour passer des m³ aux litres.' },
            { value: net(d / 1000), why: `1 ${t.de} vaut exactement 1 ${t.vers} : le nombre ne change pas.` },
            { value: net(d * 10), why: `1 ${t.de} vaut exactement 1 ${t.vers} : le nombre ne change pas.` }
        ]
        : [
            { value: net(multiplie ? d * 10 : d / 10),
                why: 'Tu as décalé d’UN rang, comme pour une longueur. Entre un volume et des litres, '
                    + 'c’est 1 000 : 1 m³ = 1 000 L, 1 000 cm³ = 1 L.' },
            { value: net(multiplie ? d * 100 : d / 100),
                why: 'Tu as décalé de DEUX rangs, comme pour une aire. Ici c’est 1 000.' },
            { value: net(d), why: t.marche === 'probleme'
                ? `C’est le volume en ${t.de}. Il reste à le convertir en litres.`
                : `C’est le nombre de ${t.de}. Il faut le convertir : 1 dm³ = 1 L.` },
            { value: net(multiplie ? d / 1000 : d * 1000),
                why: 'Tu as converti dans le mauvais sens.' }
        ];
    const vus = new Set([t.reponse]);
    return brut.filter(l => {
        if (!(l.value > 0) || vus.has(l.value)) return false;
        vus.add(l.value);
        return true;
    });
}

function indicesDe(t) {
    return [
        'La seule égalité à retenir : 1 dm³ = 1 L.',
        t.marche === 'dm3-L' || t.marche === 'cm3-mL'
            ? '1 cm³ = 1 mL : un millième de chaque côté.'
            : '1 m³ = 1 000 dm³ = 1 000 L, et 1 000 cm³ = 1 dm³ = 1 L.',
        t.marche === 'probleme'
            ? 'Calcule d’abord le volume du pavé (longueur × largeur × hauteur), puis convertis.'
            : (t.facteur === 1 ? 'Le nombre ne change pas.'
                : t.facteur > 1 ? 'On multiplie par 1 000.' : 'On divise par 1 000.')
    ];
}

export const volumeContenanceGenerator = {
    id: 'mes.volume-contenance',
    label: 'Volumes et contenances',
    skills: [SKILL],
    answerKinds: ['numeric', 'choice'],
    ecrit: true,
    conseil: (p) => conseilProgression(marchesCochees(p, MARCHES_CONTENANCE).length),
    params: [
        paramMarches({ marches: MARCHES_CONTENANCE, mot: MOT }),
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
        const id = marcheAuRang(ctx.index ?? 0, marchesCochees(params, MARCHES_CONTENANCE),
            totalDe(ctx, params), params);
        const t = tirerContenance(rng, id);
        const enonce = enonceContenance(t);
        const unite = uniteContenance(t);
        const auChoix = valeurParMarche(params, 'reponse', id, 'saisie') === 'choix';
        const etiquette = (v) => `${fr(v)} ${unite}`;
        const leurres = leurresContenance(t);
        const choix = auChoix ? finalizeChoices(rng, [
            { value: t.reponse, label: etiquette(t.reponse), correct: true },
            ...leurres.slice(0, 3).map(l => ({ value: l.value, label: etiquette(l.value), correct: false, why: l.why }))
        ]) : null;
        return makeItem({
            seed: rng.seed,
            generatorId: 'mes.volume-contenance',
            skillId: SKILL,
            answerKind: auChoix ? 'choice' : 'numeric',
            prompt: { text: enonce, html: `<div class="game-question">${enonce}</div>` },
            answer: t.reponse,
            choices: choix,
            // AU CLAVIER AUSSI, LA FAUTE SE NOMME : un élève qui tape 25 pour
            // 2,5 m³ apprend qu'il a converti comme des mètres.
            diagnostics: auChoix ? null : leurres.map(l => ({ value: l.value, why: l.why })),
            hints: indicesDe(t),
            explanation: expliquerContenance(t),
            difficulty: { 'dm3-L': 1, 'cm3-mL': 1, 'm3-L': 2, 'L-m3': 3, 'cm3-L': 3, probleme: 3 }[id] || 2,
            meta: {
                marche: id, titre: (MARCHES_CONTENANCE.find(m => m.id === id) || {}).nom,
                unit: unite, decimal: true
            }
        });
    }
};

// FONCTIONS LINÉAIRES ET AFFINES — calculer, lire, croiser.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 2 décembre : « fais moi des exercices sur les fonctions (image
// antécédent), explique bien, fonction affine, fonctione linéaire,
// intersection, dessin en calculant, lire sur un tableau, résoudre des
// équations, il faut que les indices soit visuel et clair et que ca puiise
// rentrer dans les automatismes. »
//
// ── CE QUI EXISTAIT, ET QUE CE FICHIER NE REFAIT PAS ──────────────────────
//
// « Les Fonctions : Image et Antécédent » (`fonctions.js`) tient le VOCABULAIRE
// — lire f(3) = 11 dans le bon sens, compléter la phrase, remplir un tableau.
// « Tracer une Fonction » (`fonctionRepere.js`) est le « dessin en calculant » :
// on calcule une image, on clique le nœud du repère. Ce fichier-ci prend ce
// qui manquait : la fonction LINÉAIRE, l'AFFINE et ses deux nombres, LIRE un
// tableau ou un graphique déjà faits, et l'INTERSECTION de deux droites.
//
// ── DIX-HUIT MARCHES, UNE SEULE FORME DE RÉPONSE ──────────────────────────
//
// TOUT SE TAPE : un nombre, avec son signe. C'est ce qui fait entrer ces
// questions dans l'épreuve d'automatismes (`seTape`, dans core/automatismes.js)
// — dix questions, une réponse chacune, pas de justification.
//
// ── UN DESSIN PAR INDICE ──────────────────────────────────────────────────
//
// Chaque question a trois indices, et chacun vient avec son dessin
// (`schemas`) : la MACHINE (départ → opération → arrivée), le TABLEAU dont une
// colonne s'allume, le REPÈRE avec le chemin du doigt en pointillés,
// l'ÉQUATION résolue ligne à ligne. Voir `fonctionsDessins.js`. Le troisième
// indice montre la réponse dans le dessin : c'est celui qu'on regarde quand on
// a cherché, et il reste posé sous l'énoncé.
//
// ── SUR LA FEUILLE ────────────────────────────────────────────────────────
//
// La fiche jsPDF ne sait pas poser un graphique : les marches qui se LISENT
// sur un repère y deviennent leur jumelle au tableau (même geste, autre
// support). Le sujet d'automatismes, lui, est imprimé par le navigateur — il
// garde ses graphiques.

import { makeItem, finalizeChoices } from '../items.js';
import {
    paramMarches, marchesCochees, marcheAuRang, conseilProgression, totalDe
} from '../progression.js';
import { machineSvg, tableauSvg, repereSvg, equationSvg, fenetrePour, TEINTES } from './fonctionsDessins.js';

const nb = (v) => String(v).replace('-', '−');
/** « 3 × (−2) » : un facteur négatif se parenthèse. */
const facteur = (x) => (x < 0 ? `(${nb(x)})` : nb(x));

/** L'écriture d'une fonction affine, sans « 1x » ni « + −3 ». */
export function ecrireAffine(a, b) {
    const partA = a === 1 ? 'x' : (a === -1 ? '−x' : `${a < 0 ? '−' : ''}${Math.abs(a)}x`);
    if (b === 0) return partA;
    return `${partA} ${b > 0 ? '+' : '−'} ${Math.abs(b)}`;
}

/** L'opération d'une flèche, et sa contraire : « × 3 » / « ÷ 3 », « + 5 » / « − 5 ». */
const fois = (a) => `× ${facteur(a)}`;
const divise = (a) => `÷ ${facteur(a)}`;
const plus = (b) => (b >= 0 ? `+ ${b}` : `− ${-b}`);
const moins = (b) => (b >= 0 ? `− ${b}` : `+ ${-b}`);

const S_LIN = 'alg.fonction.lineaire';
const S_AFF = 'alg.fonction.affine';
const S_IMAGE = 'alg.fonction.image';
const S_ANTE = 'alg.fonction.antecedent';
const S_GRAPH = 'alg.fonction.graphique';
const S_INTER = 'alg.fonction.intersection';

/** Les quatre familles, dans l'ordre où on les enseigne. */
export const FAMILLES = {
    L: 'La fonction linéaire',
    A: 'La fonction affine',
    T: 'Lire un tableau, lire un graphique',
    X: 'Deux droites : l\'intersection',
    // REMARQUE 123 — Rémy : « pour les fonctions affines, ce serait bien aussi
    // d'avoir des graphiques et il faut trouver quel graphique pour quelle
    // fonction ». Des propositions DESSINÉES : elles se posent dans le QCM à
    // boutons (« Quel Graphique pour Quelle Fonction ? »), pas au pavé.
    G: 'Graphique et fonction : les associer',
    // REMARQUE 124 — « on peut aussi avoir autre chose que des fonctions
    // linéaires et affines ». Des COURBES, et ce qu'elles seules apprennent :
    // un nombre peut avoir DEUX antécédents.
    C: 'Lire une courbe, qui n\'est pas une droite'
};

/**
 * LES DIX-HUIT MARCHES. `papier` nomme la marche qui la remplace sur la fiche,
 * quand la sienne a besoin d'un graphique que la fiche ne sait pas poser.
 */
export const MARCHES = [
    { id: 'lin-image', nom: 'Linéaire : calculer une image', groupe: 'L', skill: S_LIN, diff: 1 },
    { id: 'lin-coef', nom: 'Linéaire : retrouver le coefficient', groupe: 'L', skill: S_LIN, diff: 2 },
    { id: 'lin-proportion', nom: 'Linéaire : une image à partir d\'une autre', groupe: 'L', skill: S_LIN, diff: 3 },
    { id: 'lin-antecedent', nom: 'Linéaire : chercher un antécédent', groupe: 'L', skill: S_LIN, diff: 2 },
    { id: 'aff-image', nom: 'Affine : calculer une image', groupe: 'A', skill: S_AFF, diff: 2 },
    { id: 'aff-lire', nom: 'Affine : lire a et b dans l\'écriture', groupe: 'A', skill: S_AFF, diff: 1 },
    { id: 'aff-coef', nom: 'Affine : le coefficient, depuis deux images', groupe: 'A', skill: S_AFF, diff: 3 },
    { id: 'aff-equation', nom: 'Affine : résoudre f(x) = k', groupe: 'A', skill: S_AFF, diff: 3 },
    { id: 'graph-b', nom: 'Graphique : lire l\'ordonnée à l\'origine', groupe: 'A', skill: S_GRAPH, diff: 2, papier: 'aff-lire' },
    { id: 'graph-a', nom: 'Graphique : lire le coefficient directeur', groupe: 'A', skill: S_GRAPH, diff: 3, papier: 'aff-coef' },
    { id: 'tab-image', nom: 'Tableau : lire une image', groupe: 'T', skill: S_IMAGE, diff: 1 },
    { id: 'tab-antecedent', nom: 'Tableau : lire un antécédent', groupe: 'T', skill: S_ANTE, diff: 1 },
    { id: 'graph-image', nom: 'Graphique : lire une image', groupe: 'T', skill: S_GRAPH, diff: 2, papier: 'tab-image' },
    { id: 'graph-antecedent', nom: 'Graphique : lire un antécédent', groupe: 'T', skill: S_GRAPH, diff: 2, papier: 'tab-antecedent' },
    { id: 'inter-y', nom: 'Intersection : l\'ordonnée du point', groupe: 'X', skill: S_INTER, diff: 2 },
    { id: 'inter-x', nom: 'Intersection : résoudre f(x) = g(x)', groupe: 'X', skill: S_INTER, diff: 4 },
    { id: 'graph-inter', nom: 'Graphique : lire le point d\'intersection', groupe: 'X', skill: S_INTER, diff: 2, papier: 'inter-y' },
    { id: 'inter-axe', nom: 'Où la droite coupe l\'axe horizontal', groupe: 'X', skill: S_INTER, diff: 3 },
    // SUR LA FEUILLE, « lire a et b dans l'écriture » : c'est ce qu'il faut savoir
    // lire pour associer. MESURÉ (tools/ficheEnPdf.mjs) : sans jumelle, la fiche
    // imprimait « Quelle droite la représente ? » sans aucune droite.
    { id: 'assoc-droite', nom: 'Quelle droite pour cette fonction ?', groupe: 'G', skill: S_GRAPH, diff: 2, choix: true, papier: 'aff-lire' },
    { id: 'assoc-formule', nom: 'Quelle fonction pour cette droite ?', groupe: 'G', skill: S_GRAPH, diff: 2, choix: true, papier: 'aff-lire' },
    { id: 'tab-antecedents', nom: 'Tableau : un nombre qui a DEUX antécédents', groupe: 'C', skill: S_ANTE, diff: 2 },
    { id: 'graph-courbe-image', nom: 'Courbe : lire une image', groupe: 'C', skill: S_GRAPH, diff: 2, papier: 'tab-image' },
    { id: 'graph-courbe-antecedents', nom: 'Courbe : lire les DEUX antécédents', groupe: 'C', skill: S_GRAPH, diff: 3, papier: 'tab-antecedents' }
];
const PAR_ID = new Map(MARCHES.map(m => [m.id, m]));
const LISTE = MARCHES.map(m => ({ id: m.id, nom: m.nom, groupe: m.groupe }));
const MOT = 'question';

/** Les marches d'une famille — c'est ce que chaque exercice du catalogue coche. */
export const marchesDeLaFamille = (groupe) => MARCHES.filter(m => m.groupe === groupe).map(m => m.id);

export const fonctionsAffinesGenerator = {
    id: 'alg.fonctions-affines',
    label: 'Fonctions linéaires et affines',
    skills: [S_LIN, S_AFF, S_IMAGE, S_ANTE, S_GRAPH, S_INTER],
    // `choice` POUR LA SEULE FAMILLE G, dont les propositions sont des dessins.
    // Tout le reste se tape, et c'est ce qui le fait entrer dans l'épreuve
    // d'automatismes (`seTape` écarte d'elle-même une réponse à choisir).
    answerKinds: ['numeric', 'choice'],
    ecrit: true,
    conseil: (p) => conseilProgression(marchesCochees(p, LISTE).length),
    params: [paramMarches({ marches: LISTE, groupes: FAMILLES, mot: MOT })],

    generate(params, ctx) {
        const rng = ctx.rng;
        let id = marcheAuRang(ctx.index ?? 0, marchesCochees(params, LISTE), totalDe(ctx, params), params)
            || MARCHES[0].id;
        // SUR LA FEUILLE, UNE LECTURE DE GRAPHIQUE DEVIENT SA JUMELLE — voir
        // l'en-tête. Le geste est le même ; seul le support change.
        const m = PAR_ID.get(id) || MARCHES[0];
        if (ctx && ctx.papier && m.papier) id = m.papier;
        return FABRIQUES[id](rng);
    }
};

/* ──────────────────────────── L'ITEM, UNE FOIS ────────────────────────── */

const question = (lignes) => lignes.join('\n');
const questionHtml = (lignes, figure = '') =>
    `<div class="game-question">${lignes.join('<br>')}</div>${figure}`;
const figure = (svg) => `<div class="fd-figure">${svg}</div>`;

function item(rng, marche, o) {
    const m = PAR_ID.get(marche);
    return makeItem({
        seed: rng.seed,
        generatorId: 'alg.fonctions-affines',
        skillId: m.skill,
        answerKind: o.choices ? 'choice' : 'numeric',
        ...(o.choices ? { choices: o.choices } : {}),
        // DEUX ANTÉCÉDENTS SE DONNENT DANS L'ORDRE QU'ON VEUT — `memeEnsemble`.
        ...(o.casesSansOrdre ? { casesSansOrdre: true } : {}),
        ...(o.reponsePapier ? { reponsePapier: o.reponsePapier } : {}),
        diagnostics: (o.diagnostics || []).filter(d => d && Number(d.value) !== Number(o.reponse)),
        prompt: {
            text: question(o.lignes),
            papier: question(o.lignesPapier || o.lignes),
            ...(o.tableau ? { tableau: o.tableau } : {}),
            html: questionHtml(o.lignesHtml || o.lignes, o.figure || '')
        },
        answer: o.reponse,
        hints: o.hints,
        schemas: o.schemas,
        explanation: o.explanation,
        difficulty: m.diff,
        // LE PAVÉ GARDE LA MÊME FORME D'UN BOUT À L'AUTRE : la touche « − »
        // toujours là (une image peut être négative), pas de virgule (toutes
        // les réponses tombent juste — on travaille le geste, pas la division).
        //
        // LA CLEF DIT LA QUESTION, FIGURE COMPRISE. La session reconnaît une
        // question déjà posée à son texte ; or « Lis l'image de 2 » sur deux
        // droites différentes sont deux questions. Le texte porte donc les
        // deux points qui font la droite — voir `ditLaDroite`.
        //
        // LE DERNIER DESSIN EST CELUI DE LA CORRECTION. Les trois indices
        // montent vers lui — le dernier montre le geste fini, nombres posés.
        // La copie d'automatismes n'a pas d'indices (c'est une épreuve) : elle
        // le montre sous « Voir comment faire », une fois la copie rendue.
        meta: { marche, famille: m.groupe, theme: `fa-${marche}`, clef: `${marche}|${question(o.lignes)}`,
            signe: true, decimal: false,
            ...(o.schemas && o.schemas.length ? { schemaCorrection: o.schemas[o.schemas.length - 1] } : {}),
            ...(o.meta || {}) }
    });
}

/** « Soit f(x) = … » en gras, sur sa ligne — comme dans `fonctions.js`. */
const soit = (ecrit) => `Soit ${ecrit}.`;
const soitHtml = (ecrit) => `Soit <b>${ecrit}</b>.`;

/* ─────────────────────────── L · LA FONCTION LINÉAIRE ─────────────────── */

const COEFS_LIN = [2, 3, 4, 5, 6, 7, 8, 9, -2, -3, -4, -5];

function linImage(rng) {
    const a = rng.pick(COEFS_LIN);
    const x = a > 0 && rng.int(0, 3) === 0 ? -rng.int(2, 6) : rng.int(2, 9);
    const y = a * x;
    const ecrit = `f(x) = ${ecrireAffine(a, 0)}`;
    return item(rng, 'lin-image', {
        reponse: y,
        lignes: [soit(ecrit), `Calcule f(${nb(x)}).`],
        lignesHtml: [soitHtml(ecrit), `Calcule f(${nb(x)}).`],
        diagnostics: [{ value: a + x, why: `Tu as ajouté : ${nb(a)} + ${facteur(x)}. Dans « ${ecrireAffine(a, 0)} », le ${nb(a)} et le x sont collés : c'est une MULTIPLICATION.` }],
        hints: [
            `Une fonction LINÉAIRE fait une seule chose : elle MULTIPLIE par son coefficient. Ici, elle multiplie par ${nb(a)}.`,
            `Remplace x par ${nb(x)} : f(${nb(x)}) = ${nb(a)} × ${facteur(x)}.`,
            `f(${nb(x)}) = ${nb(a)} × ${facteur(x)} = ${nb(y)}.`
        ],
        schemas: [
            machineSvg({ cases: ['x', 'f(x)'], fleches: [fois(a)], titre: `La machine : x, multiplié par ${nb(a)}, donne f(x)` }),
            machineSvg({ cases: [nb(x), '?'], fleches: [fois(a)], cherche: [1], titre: `${nb(x)} multiplié par ${nb(a)}` }),
            machineSvg({ cases: [nb(x), nb(y)], fleches: [fois(a)], cherche: [1], titre: `${nb(x)} multiplié par ${nb(a)} donne ${nb(y)}` })
        ],
        explanation: `f(${nb(x)}) = ${nb(a)} × ${facteur(x)} = ${nb(y)}. Une fonction linéaire multiplie toujours par le même nombre, son coefficient : c'est une situation de proportionnalité.`
    });
}

function linCoef(rng) {
    const a = rng.pick(COEFS_LIN);
    const x = rng.int(2, 6);
    const y = a * x;
    return item(rng, 'lin-coef', {
        reponse: a,
        lignes: [`f est une fonction linéaire, et f(${x}) = ${nb(y)}.`, 'Quel est son coefficient ?'],
        diagnostics: [
            { value: y - x, why: `Tu as soustrait : ${nb(y)} − ${x}. Une fonction linéaire ne fait qu'une MULTIPLICATION : cherche par combien on multiplie ${x} pour obtenir ${nb(y)}.` },
            { value: y, why: `${nb(y)} est l'IMAGE de ${x}. Le coefficient, c'est le nombre par lequel on multiplie ${x} pour l'obtenir.` }
        ],
        hints: [
            'Une fonction linéaire s\'écrit f(x) = a × x. Le coefficient a est le nombre par lequel on multiplie TOUJOURS.',
            `On part de ${x}, on arrive à ${nb(y)} : par combien a-t-on multiplié ?`,
            `a = ${nb(y)} ÷ ${x} = ${nb(a)}. Donc f(x) = ${ecrireAffine(a, 0)}.`
        ],
        schemas: [
            machineSvg({ cases: ['x', 'f(x)'], fleches: ['× a'], titre: 'La machine : x multiplié par a donne f(x)' }),
            machineSvg({ cases: [String(x), nb(y)], fleches: ['× ?'], titre: `${x} multiplié par quel nombre donne ${nb(y)} ?` }),
            machineSvg({ cases: [String(x), nb(y)], fleches: [fois(a)], retour: [`${nb(y)} ÷ ${x} = ${nb(a)}`], titre: `${nb(y)} divisé par ${x} donne ${nb(a)}` })
        ],
        explanation: `f(${x}) = a × ${x} = ${nb(y)}, donc a = ${nb(y)} ÷ ${x} = ${nb(a)}. Le coefficient d'une fonction linéaire, c'est toujours « image ÷ nombre de départ ».`
    });
}

function linProportion(rng) {
    const a = rng.pick([2, 3, 4, 5, 6, 7, -2, -3]);
    const x1 = rng.int(2, 5);
    const x2 = rng.pick([3, 4, 6, 7, 8, 9, 10].filter(v => v !== x1));
    const y1 = a * x1, y2 = a * x2;
    return item(rng, 'lin-proportion', {
        reponse: y2,
        lignes: [`f est une fonction linéaire, et f(${x1}) = ${nb(y1)}.`, `Calcule f(${x2}).`],
        tableau: { lignes: [['x', String(x1), String(x2)], ['f(x)', nb(y1), '']] },
        diagnostics: [{ value: y1 + (x2 - x1), why: `Tu as ajouté ${x2 - x1}, parce que x a augmenté de ${x2 - x1}. Mais une fonction linéaire MULTIPLIE : trouve d'abord son coefficient.` }],
        hints: [
            'Fonction linéaire = PROPORTIONNALITÉ : toutes les images s\'obtiennent en multipliant par le MÊME nombre.',
            `Trouve ce nombre avec ce que tu connais : ${nb(y1)} ÷ ${x1} = ${nb(a)}.`,
            `f(${x2}) = ${nb(a)} × ${x2} = ${nb(y2)}.`
        ],
        schemas: [
            tableauSvg({ xs: [x1, x2], ys: [y1, '?'], vu: 1, titre: `Un tableau : ${x1} donne ${nb(y1)}, ${x2} donne ?` }),
            machineSvg({ cases: [String(x1), nb(y1)], fleches: [fois(a)], titre: `${x1} multiplié par ${nb(a)} donne ${nb(y1)}` }),
            machineSvg({ cases: [String(x2), nb(y2)], fleches: [fois(a)], cherche: [1], titre: `${x2} multiplié par ${nb(a)} donne ${nb(y2)}` })
        ],
        explanation: `Le coefficient est ${nb(y1)} ÷ ${x1} = ${nb(a)}, donc f(x) = ${ecrireAffine(a, 0)} et f(${x2}) = ${nb(a)} × ${x2} = ${nb(y2)}. On n'ajoute jamais : dans une fonction linéaire, tout passe par la multiplication.`
    });
}

function linAntecedent(rng) {
    const a = rng.pick(COEFS_LIN);
    const x = rng.int(2, 9);
    const y = a * x;
    const ecrit = `f(x) = ${ecrireAffine(a, 0)}`;
    return item(rng, 'lin-antecedent', {
        reponse: x,
        lignes: [soit(ecrit), `Quel nombre a pour image ${nb(y)} ?`],
        lignesHtml: [soitHtml(ecrit), `Quel nombre a pour image ${nb(y)} ?`],
        diagnostics: [{ value: a * y, why: `Tu as calculé l'image de ${nb(y)}. Or ${nb(y)} est déjà une IMAGE : on cherche le nombre de DÉPART.` }],
        hints: [
            `On connaît l'ARRIVÉE (${nb(y)}), on cherche le DÉPART : c'est un antécédent.`,
            'Pour remonter une multiplication, on DIVISE.',
            `${nb(y)} ÷ ${facteur(a)} = ${x}. Vérifie : ${nb(a)} × ${x} = ${nb(y)}.`
        ],
        schemas: [
            machineSvg({ cases: ['?', nb(y)], fleches: [fois(a)], cherche: [0], titre: `Quel nombre, multiplié par ${nb(a)}, donne ${nb(y)} ?` }),
            machineSvg({ cases: ['?', nb(y)], fleches: [fois(a)], retour: [divise(a)], cherche: [0], titre: 'On remonte la flèche en divisant' }),
            machineSvg({ cases: [String(x), nb(y)], fleches: [fois(a)], retour: [divise(a)], cherche: [0], titre: `${nb(y)} divisé par ${nb(a)} donne ${x}` })
        ],
        explanation: `${nb(a)} × x = ${nb(y)}, donc x = ${nb(y)} ÷ ${facteur(a)} = ${x}. Chercher un antécédent, c'est remonter la machine : la multiplication devient une division.`
    });
}

/* ─────────────────────────── A · LA FONCTION AFFINE ───────────────────── */

const COEFS_AFF = [2, 3, 4, 5, -2, -3];
const ORIGINES = [-9, -7, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 8];

function affImage(rng) {
    const a = rng.pick(COEFS_AFF), b = rng.pick(ORIGINES);
    const x = rng.pick([-3, -2, 2, 3, 4, 5, 6]);
    const y = a * x + b;
    const ecrit = `f(x) = ${ecrireAffine(a, b)}`;
    return item(rng, 'aff-image', {
        reponse: y,
        lignes: [soit(ecrit), `Calcule f(${nb(x)}).`],
        lignesHtml: [soitHtml(ecrit), `Calcule f(${nb(x)}).`],
        diagnostics: [{ value: a * (x + b), why: `Tu as fait l'addition d'abord. La MULTIPLICATION passe avant : ${nb(a)} × ${facteur(x)} = ${nb(a * x)}, et seulement ensuite ${plus(b)}.` }],
        hints: [
            `Une fonction AFFINE fait deux choses, dans cet ordre : elle multiplie par ${nb(a)}, puis elle ${b > 0 ? `ajoute ${b}` : `enlève ${-b}`}.`,
            `Remplace x par ${nb(x)} : d'abord ${nb(a)} × ${facteur(x)} = ${nb(a * x)}.`,
            `Puis ${nb(a * x)} ${plus(b)} = ${nb(y)}. Donc f(${nb(x)}) = ${nb(y)}.`
        ],
        schemas: [
            machineSvg({ cases: ['x', '', 'f(x)'], fleches: [fois(a), plus(b)], titre: `La machine : multiplier par ${nb(a)}, puis ${plus(b)}` }),
            machineSvg({ cases: [nb(x), nb(a * x), '?'], fleches: [fois(a), plus(b)], cherche: [2], titre: `${nb(x)} multiplié par ${nb(a)} donne ${nb(a * x)}` }),
            machineSvg({ cases: [nb(x), nb(a * x), nb(y)], fleches: [fois(a), plus(b)], cherche: [2], titre: `${nb(a * x)} ${plus(b)} donne ${nb(y)}` })
        ],
        explanation: `f(${nb(x)}) = ${nb(a)} × ${facteur(x)} ${plus(b)} = ${nb(a * x)} ${plus(b)} = ${nb(y)}. On multiplie d'abord ; l'addition (ou la soustraction) vient ensuite.`
    });
}

/**
 * LA DROITE, DITE EN MOTS — pour le texte de la question, celui que lisent la
 * synthèse vocale, le relevé du professeur et la session. À l'écran, c'est le
 * dessin qui la montre ; sans cette phrase, « Lis l'image de 2 » ne dirait pas
 * de quelle droite on parle, et dix graphiques différents auraient le même
 * énoncé.
 */
const ditLaDroite = (a, b, nom = 'Elle') => `${nom} passe par les points (0 ; ${nb(b)}) et (1 ; ${nb(a + b)}).`;

/** La fenêtre et le dessin d'UNE droite, avec ce qu'on veut y montrer. */
function repereDUneDroite(a, b, plusO = {}, aVoir = []) {
    const f = fenetrePour([{ x: 0, y: b }, ...aVoir]);
    return repereSvg({ ...f, droites: [{ a, b, nom: 'f' }], ...plusO });
}

function affLire(rng) {
    const { a, b } = droiteCarree(rng, [2, 3, -2, -3, 4], [-4, -3, -2, -1, 1, 2, 3, 4, 5]);
    const quoi = rng.bool() ? 'a' : 'b';
    const ecrit = `f(x) = ${ecrireAffine(a, b)}`;
    const demande = quoi === 'a' ? 'Quel est le coefficient directeur de f ?' : 'Quelle est l\'ordonnée à l\'origine de f ?';
    return item(rng, 'aff-lire', {
        reponse: quoi === 'a' ? a : b,
        lignes: [soit(ecrit), demande],
        lignesHtml: [soitHtml(ecrit), demande],
        diagnostics: [{ value: quoi === 'a' ? b : a, why: quoi === 'a'
            ? `${nb(b)} est le nombre TOUT SEUL : c'est l'ordonnée à l'origine. Le coefficient directeur est celui qui multiplie x.`
            : `${nb(a)} multiplie x : c'est le coefficient directeur. L'ordonnée à l'origine est le nombre TOUT SEUL, avec son signe.` }],
        hints: [
            'Une fonction affine s\'écrit f(x) = a × x + b. Le nombre qui MULTIPLIE x est le coefficient directeur ; le nombre TOUT SEUL est l\'ordonnée à l\'origine.',
            quoi === 'a'
                ? 'Sur le dessin, le coefficient directeur est la MARCHE : quand x avance de 1, de combien la droite monte ou descend.'
                : 'Sur le dessin, l\'ordonnée à l\'origine est l\'endroit où la droite coupe l\'axe vertical : c\'est f(0).',
            quoi === 'a'
                ? `Dans ${ecrireAffine(a, b)}, c'est ${nb(a)} qui multiplie x : le coefficient directeur est ${nb(a)}.`
                : `Dans ${ecrireAffine(a, b)}, le nombre tout seul est ${nb(b)} : f(0) = ${nb(b)}.`
        ],
        schemas: [
            machineSvg({ cases: ['x', '', 'f(x)'], fleches: ['× a', '+ b'], titre: 'La machine d\'une fonction affine : multiplier par a, puis ajouter b' }),
            quoi === 'a'
                ? repereDUneDroite(a, b, { escalier: { x: 0, y: b, a } }, [{ x: 1, y: a + b }])
                : repereDUneDroite(a, b, { points: [{ x: 0, y: b, nom: 'f(0)' }] }, [{ x: 1, y: a + b }]),
            quoi === 'a'
                ? repereDUneDroite(a, b, { escalier: { x: 0, y: b, a } }, [{ x: 1, y: a + b }])
                : repereDUneDroite(a, b, { points: [{ x: 0, y: b, nom: `f(0) = ${nb(b)}` }] }, [{ x: 1, y: a + b }])
        ],
        explanation: `Dans f(x) = ${ecrireAffine(a, b)}, le coefficient directeur est ${nb(a)} (il multiplie x) et l'ordonnée à l'origine est ${nb(b)} (c'est f(0), le nombre tout seul).`
    });
}

function affCoef(rng) {
    const a = rng.pick([2, 3, 4, 5, -2, -3]), b = rng.pick([-5, -3, -2, -1, 1, 2, 3, 4, 6]);
    const x1 = rng.int(0, 3), d = rng.pick([2, 3, 4]), x2 = x1 + d;
    const y1 = a * x1 + b, y2 = a * x2 + b, dy = y2 - y1;
    return item(rng, 'aff-coef', {
        reponse: a,
        lignes: [`f est une fonction affine. On sait que f(${x1}) = ${nb(y1)} et f(${x2}) = ${nb(y2)}.`, 'Quel est son coefficient directeur ?'],
        tableau: { lignes: [['x', String(x1), String(x2)], ['f(x)', nb(y1), nb(y2)]] },
        diagnostics: [{ value: dy, why: `${nb(dy)} est le changement de f(x) quand x augmente de ${d}. Le coefficient directeur, c'est le changement quand x augmente de 1 : divise par ${d}.` }],
        hints: [
            'Le coefficient directeur dit de combien f(x) change quand x augmente de 1.',
            `Ici, x passe de ${x1} à ${x2} : il augmente de ${d}. Et f(x) passe de ${nb(y1)} à ${nb(y2)} : il ${dy > 0 ? 'augmente' : 'diminue'} de ${Math.abs(dy)}.`,
            `Pour 1 de plus en x : ${nb(dy)} ÷ ${d} = ${nb(a)}. Le coefficient directeur est ${nb(a)}.`
        ],
        schemas: [
            tableauSvg({ xs: [x1, x2], ys: [y1, y2], titre: 'Les deux images connues' }),
            tableauSvg({ xs: [x1, x2], ys: [y1, y2], ecarts: { rangs: [0, 1], haut: `+${d}`, bas: `${dy > 0 ? '+' : '−'}${Math.abs(dy)}` }, titre: `x augmente de ${d}, f(x) change de ${nb(dy)}` }),
            tableauSvg({ xs: [x1, x2], ys: [y1, y2], ecarts: { rangs: [0, 1], haut: `+${d}`, bas: `${nb(dy)} ÷ ${d} = ${nb(a)}` }, titre: `${nb(dy)} divisé par ${d} donne ${nb(a)}` })
        ],
        explanation: `Quand x augmente de ${d}, f(x) change de ${nb(y2)} − ${facteur(y1)} = ${nb(dy)}. Pour 1 de plus : ${nb(dy)} ÷ ${d} = ${nb(a)}. C'est le coefficient directeur.`
    });
}

function affEquation(rng) {
    const a = rng.pick(COEFS_AFF), b = rng.pick(ORIGINES);
    const x = rng.pick([-3, -2, 2, 3, 4, 5, 6]);
    const y = a * x + b;
    const ecrit = `f(x) = ${ecrireAffine(a, b)}`;
    return item(rng, 'aff-equation', {
        reponse: x,
        lignes: [soit(ecrit), `Résous l'équation f(x) = ${nb(y)}.`],
        lignesHtml: [soitHtml(ecrit), `Résous l'équation f(x) = ${nb(y)}.`],
        diagnostics: [{ value: a * y + b, why: `Tu as calculé f(${nb(y)}), l'image de ${nb(y)}. Résoudre f(x) = ${nb(y)}, c'est chercher le nombre de DÉPART qui donne ${nb(y)}.` }],
        hints: [
            `Résoudre f(x) = ${nb(y)}, c'est chercher le nombre de départ qui ARRIVE à ${nb(y)} : un antécédent.`,
            `On remonte la machine en commençant par la FIN : ${nb(y)} ${moins(b)} = ${nb(y - b)}.`,
            `Puis ${nb(y - b)} ${divise(a)} = ${nb(x)}. Vérifie : ${nb(a)} × ${facteur(x)} ${plus(b)} = ${nb(y)}.`
        ],
        schemas: [
            machineSvg({ cases: ['?', '', nb(y)], fleches: [fois(a), plus(b)], cherche: [0], titre: `Quel nombre arrive à ${nb(y)} ?` }),
            machineSvg({ cases: ['?', nb(y - b), nb(y)], fleches: [fois(a), plus(b)], retour: [divise(a), moins(b)], cherche: [0], titre: `On défait la dernière opération : ${nb(y)} ${moins(b)}` }),
            equationSvg([
                { gauche: ecrireAffine(a, b), droite: nb(y), note: `${moins(b)} de chaque côté` },
                { gauche: ecrireAffine(a, 0), droite: nb(y - b), note: `${divise(a)} de chaque côté` },
                { gauche: 'x', droite: nb(x) }
            ], `La résolution : x = ${nb(x)}`)
        ],
        explanation: `${ecrireAffine(a, b)} = ${nb(y)}. On fait ${moins(b)} des deux côtés : ${ecrireAffine(a, 0)} = ${nb(y - b)}. On divise par ${facteur(a)} : x = ${nb(x)}. Vérification : f(${nb(x)}) = ${nb(y)}.`
    });
}

/** Une droite qui se lit bien : coefficient entier, ordonnée à l'origine petite. */
function droiteLisible(rng) {
    return { a: rng.pick([1, 2, -1, -2, 3]), b: rng.pick([-3, -2, -1, 1, 2, 3, 4]) };
}

/**
 * LA MÊME, DONT LE REPÈRE RESTE CARRÉ quand on y montre un carreau de part et
 * d'autre de l'axe vertical. Avec f(x) = 3x + 4 et le point d'abscisse 2, la
 * fenêtre montait à dix : huit carreaux de large pour douze de haut — une
 * colonne (tests/fonctionsAffines.test.mjs).
 */
function droiteCarree(rng, choixA = [1, 2, -1, -2, 3], choixB = [-3, -2, -1, 1, 2, 3, 4]) {
    for (let essai = 0; essai < 60; essai++) {
        const a = rng.pick(choixA), b = rng.pick(choixB);
        const hauts = [0, b, a + b, -a + b];
        if (a !== b && Math.max(...hauts) - Math.min(...hauts) <= 8) return { a, b };
    }
    return { a: 2, b: 1 };
}

function graphB(rng) {
    const { a, b } = droiteCarree(rng);
    const aVoir = [{ x: 1, y: a + b }, { x: -1, y: -a + b }];
    return item(rng, 'graph-b', {
        reponse: b,
        lignes: ['Voici la droite qui représente une fonction affine f.', ditLaDroite(a, b), 'Quelle est son ordonnée à l\'origine ?'],
        lignesHtml: ['Quelle est l\'ordonnée à l\'origine de cette droite ?'],
        figure: figure(repereDUneDroite(a, b, {}, aVoir)),
        hints: [
            'L\'ordonnée à l\'origine, c\'est f(0) : la hauteur de la droite quand x vaut 0.',
            'x = 0, c\'est l\'axe VERTICAL. Regarde où la droite le coupe.',
            `La droite coupe l'axe vertical en ${nb(b)} : l'ordonnée à l'origine est ${nb(b)}.`
        ],
        schemas: [
            repereDUneDroite(a, b, {}, aVoir),
            repereDUneDroite(a, b, { points: [{ x: 0, y: b, nom: 'f(0)' }] }, aVoir),
            repereDUneDroite(a, b, { points: [{ x: 0, y: b, nom: `f(0) = ${nb(b)}` }] }, aVoir)
        ],
        explanation: `La droite coupe l'axe vertical au point (0 ; ${nb(b)}) : f(0) = ${nb(b)}. C'est le « b » de f(x) = ax + b.`
    });
}

function graphA(rng) {
    const { a, b } = droiteCarree(rng);
    const aVoir = [{ x: 1, y: a + b }, { x: -1, y: -a + b }];
    return item(rng, 'graph-a', {
        reponse: a,
        lignes: ['Voici la droite qui représente une fonction affine f.', ditLaDroite(a, b), 'Quel est son coefficient directeur ?'],
        lignesHtml: ['Quel est le coefficient directeur de cette droite ?'],
        figure: figure(repereDUneDroite(a, b, {}, aVoir)),
        diagnostics: [
            { value: b, why: `${nb(b)} est l'endroit où la droite coupe l'axe vertical : c'est l'ordonnée à l'origine. Le coefficient directeur est la MARCHE de la droite.` },
            { value: -a, why: `C'est le bon nombre, mais pas le bon signe : cette droite ${a > 0 ? 'MONTE, son coefficient est positif' : 'DESCEND, son coefficient est négatif'}.` }
        ],
        hints: [
            'Le coefficient directeur dit de combien la droite monte (ou descend) quand x avance de 1.',
            'Pars d\'un point de la droite posé sur un nœud du quadrillage. Avance de 1 carreau vers la droite, puis rejoins la droite.',
            `Pour 1 carreau vers la droite, la droite ${a > 0 ? `monte de ${a}` : `descend de ${-a}`} : le coefficient directeur est ${nb(a)}.`
        ],
        schemas: [
            repereDUneDroite(a, b, {}, aVoir),
            repereDUneDroite(a, b, { points: [{ x: 0, y: b }] }, aVoir),
            repereDUneDroite(a, b, { escalier: { x: 0, y: b, a } }, aVoir)
        ],
        explanation: `En avançant de 1 vers la droite, on ${a > 0 ? `monte de ${a}` : `descend de ${-a}`} pour retrouver la droite : le coefficient directeur est ${nb(a)}. ${a > 0 ? 'Positif : la droite monte.' : 'Négatif : la droite descend.'}`
    });
}

/* ───────────────────── T · LIRE UN TABLEAU, LIRE UN GRAPHIQUE ─────────── */

/**
 * UN TABLEAU OÙ LE NOMBRE DEMANDÉ FIGURE DANS LES DEUX LIGNES.
 *
 * C'EST LE PIÈGE DU CHAPITRE, POSÉ EXPRÈS : « l'image de 2 » quand 2 est aussi
 * écrit dans la ligne du bas. L'élève qui lit dans le mauvais sens tombe sur
 * un AUTRE nombre du tableau — et le diagnostic le lui dit. Un tableau où le
 * nombre n'apparaît qu'en haut se lit juste sans avoir rien compris.
 */
function tableauPiege(rng) {
    // QUATRE COLONNES, PAS CINQ. À cinq, le tableau ne tenait plus dans une
    // demi-page : la fiche repassait sur une seule colonne, et neuf questions
    // prenaient cinq feuilles — vu sur le PDF. Quatre colonnes laissent encore
    // trois nombres où se tromper.
    const depart = rng.int(-2, 1);
    const xs = [0, 1, 2, 3].map(k => depart + k);
    const i = rng.int(0, 3);
    const j = rng.pick([0, 1, 2, 3].filter(k => k !== i));
    const libres = rng.shuffle([-6, -5, -4, 5, 6, 7, 8, 9, 10, 11, 12].filter(v => !xs.includes(v)));
    const ys = xs.map((_, k) => libres[k]);
    return { xs, ys, i, j };
}

const tableHtml = (xs, ys) => '<table class="fn-valeurs"><tbody>'
    + `<tr><th>x</th>${xs.map(v => `<td>${nb(v)}</td>`).join('')}</tr>`
    + `<tr><th>f(x)</th>${ys.map(v => `<td>${nb(v)}</td>`).join('')}</tr></tbody></table>`;
const tablePapier = (xs, ys) => ({ lignes: [['x', ...xs.map(nb)], ['f(x)', ...ys.map(nb)]] });
const tableTexte = (xs, ys) => `x : ${xs.map(nb).join(' | ')}\nf(x) : ${ys.map(nb).join(' | ')}`;

function tabImage(rng) {
    const { xs, ys, i, j } = tableauPiege(rng);
    const t = xs[i];
    ys[j] = t;                      // t est aussi une image — celle de xs[j]
    const y = ys[i];
    return item(rng, 'tab-image', {
        reponse: y,
        lignes: ['Voici un tableau de valeurs d\'une fonction f.', `Quelle est l'image de ${nb(t)} ?`, tableTexte(xs, ys)],
        lignesHtml: ['Voici un tableau de valeurs d\'une fonction f.', `Quelle est l'image de ${nb(t)} ?`],
        lignesPapier: ['Voici un tableau de valeurs d\'une fonction f.', `Quelle est l'image de ${nb(t)} ?`],
        figure: tableHtml(xs, ys),
        tableau: tablePapier(xs, ys),
        diagnostics: [{ value: xs[j], why: `Tu as cherché ${nb(t)} dans la ligne du BAS : tu as trouvé le nombre qui a pour image ${nb(t)}. Pour l'image DE ${nb(t)}, on part de la ligne du HAUT.` }],
        hints: [
            'Dans un tableau de valeurs, chaque COLONNE est un couple : en haut le nombre de départ x, en bas son image f(x).',
            `L'image de ${nb(t)} : cherche ${nb(t)} dans la ligne du HAUT, puis DESCENDS dans sa colonne.`,
            `Sous ${nb(t)}, on lit ${nb(y)} : f(${nb(t)}) = ${nb(y)}.`
        ],
        schemas: [
            tableauSvg({ xs, ys, titre: 'Le tableau de valeurs' }),
            tableauSvg({ xs, ys: ys.map((v, k) => (k === i ? '?' : v)), vu: i, sens: 'image', titre: `La colonne de ${nb(t)}, lue vers le bas` }),
            tableauSvg({ xs, ys, vu: i, sens: 'image', titre: `Sous ${nb(t)}, on lit ${nb(y)}` })
        ],
        explanation: `On part de ${nb(t)} dans la ligne des x et l'on descend : f(${nb(t)}) = ${nb(y)}. L'image se lit TOUJOURS de haut en bas.`
    });
}

function tabAntecedent(rng) {
    const { xs, ys, i, j } = tableauPiege(rng);
    ys[i] = xs[j];                  // le nombre demandé est aussi un x du tableau
    const v = ys[i], x = xs[i];
    return item(rng, 'tab-antecedent', {
        reponse: x,
        lignes: ['Voici un tableau de valeurs d\'une fonction f.', `Quel nombre a pour image ${nb(v)} ?`, tableTexte(xs, ys)],
        lignesHtml: ['Voici un tableau de valeurs d\'une fonction f.', `Quel nombre a pour image ${nb(v)} ?`],
        lignesPapier: ['Voici un tableau de valeurs d\'une fonction f.', `Quel nombre a pour image ${nb(v)} ?`],
        figure: tableHtml(xs, ys),
        tableau: tablePapier(xs, ys),
        diagnostics: [{ value: ys[j], why: `Tu as cherché ${nb(v)} dans la ligne du HAUT : tu as lu l'image DE ${nb(v)}. Ici ${nb(v)} est une image : on le cherche dans la ligne du BAS, et l'on remonte.` }],
        hints: [
            `« A pour image ${nb(v)} » : ${nb(v)} est une ARRIVÉE. On cherche le nombre de départ — un antécédent.`,
            `Cherche ${nb(v)} dans la ligne du BAS (celle de f(x)), puis REMONTE dans sa colonne.`,
            `Au-dessus de ${nb(v)}, on lit ${nb(x)} : f(${nb(x)}) = ${nb(v)}.`
        ],
        schemas: [
            tableauSvg({ xs, ys, titre: 'Le tableau de valeurs' }),
            tableauSvg({ xs: xs.map((w, k) => (k === i ? '?' : w)), ys, vu: i, sens: 'antecedent', titre: `La colonne de ${nb(v)}, lue vers le haut` }),
            tableauSvg({ xs, ys, vu: i, sens: 'antecedent', titre: `Au-dessus de ${nb(v)}, on lit ${nb(x)}` })
        ],
        explanation: `${nb(v)} est dans la ligne des images ; on remonte : c'est ${nb(x)} qui a pour image ${nb(v)}. Un antécédent se lit de bas en haut.`
    });
}

/**
 * UNE DROITE ET UN POINT À Y LIRE, tous deux sur des nœuds du quadrillage —
 * et où l'abscisse et l'ordonnée diffèrent : sinon lire dans le mauvais sens
 * donnerait la bonne réponse.
 */
function lectureSurDroite(rng) {
    for (let essai = 0; essai < 60; essai++) {
        const { a, b } = droiteLisible(rng);
        const x = rng.pick([-3, -2, -1, 1, 2, 3, 4]);
        const y = a * x + b;
        if (y === x || y === 0 || Math.abs(y) > 7) continue;
        // LA FENÊTRE RESTE À PEU PRÈS CARRÉE : au-delà de huit carreaux de
        // haut entre ce qu'on doit voir, le repère devient une colonne, et
        // sur un téléphone ses carreaux tombent à douze pixels.
        const hauts = [0, y, b, a + b, -a + b];
        if (Math.max(...hauts) - Math.min(...hauts) > 8) continue;
        return { a, b, x, y };
    }
    return { a: 2, b: 1, x: 2, y: 5 };
}

function graphImage(rng) {
    const { a, b, x, y } = lectureSurDroite(rng);
    const aVoir = [{ x, y }, { x: -1, y: -a + b }, { x: 1, y: a + b }];
    // L'ERREUR DE SENS : lire l'antécédent de x au lieu de son image.
    const inverse = (x - b) / a;
    return item(rng, 'graph-image', {
        reponse: y,
        lignes: ['Voici la droite qui représente une fonction f.', ditLaDroite(a, b), `Lis sur le graphique l'image de ${nb(x)}.`],
        lignesHtml: ['Voici la droite d\'une fonction f.', `Lis l'image de ${nb(x)}.`],
        figure: figure(repereDUneDroite(a, b, {}, aVoir)),
        diagnostics: Number.isInteger(inverse) ? [{ value: inverse, why: `Tu es parti de ${nb(x)} sur l'axe VERTICAL : tu as lu le nombre qui a pour image ${nb(x)}. L'image DE ${nb(x)} se lit en partant de l'axe HORIZONTAL.` }] : [],
        hints: [
            `L'image de ${nb(x)} : on PART de ${nb(x)} sur l'axe horizontal, celui des x.`,
            `Depuis ${nb(x)}, ${y > 0 ? 'monte' : 'descends'} jusqu'à la droite, puis tourne vers l'axe vertical.`,
            `On arrive à ${nb(y)} sur l'axe vertical : f(${nb(x)}) = ${nb(y)}.`
        ],
        schemas: [
            repereDUneDroite(a, b, { points: [{ x, y: 0, nom: nb(x) }] }, aVoir),
            repereDUneDroite(a, b, { lectures: [{ x, y, sens: 'image' }] }, aVoir),
            repereDUneDroite(a, b, { lectures: [{ x, y, sens: 'image' }], points: [{ x: 0, y, nom: nb(y), teinte: TEINTES.lu }] }, aVoir)
        ],
        explanation: `On part de ${nb(x)} sur l'axe horizontal, on rejoint la droite, on lit ${nb(y)} sur l'axe vertical : f(${nb(x)}) = ${nb(y)}.`
    });
}

function graphAntecedent(rng) {
    const { a, b, x, y } = lectureSurDroite(rng);
    const aVoir = [{ x, y }, { x: -1, y: -a + b }, { x: 1, y: a + b }];
    return item(rng, 'graph-antecedent', {
        reponse: x,
        lignes: ['Voici la droite qui représente une fonction f.', ditLaDroite(a, b), `Lis sur le graphique le nombre qui a pour image ${nb(y)}.`],
        lignesHtml: ['Voici la droite d\'une fonction f.', `Lis le nombre qui a pour image ${nb(y)}.`],
        figure: figure(repereDUneDroite(a, b, {}, aVoir)),
        diagnostics: Math.abs(a * y + b) <= 9 ? [{ value: a * y + b, why: `Tu es parti de ${nb(y)} sur l'axe HORIZONTAL : tu as lu l'image de ${nb(y)}. Ici ${nb(y)} est une image : on part de l'axe VERTICAL.` }] : [],
        hints: [
            `${nb(y)} est une IMAGE : on part de ${nb(y)} sur l'axe vertical, celui des f(x).`,
            `Depuis ${nb(y)}, va jusqu'à la droite, puis ${y > 0 ? 'descends' : 'monte'} vers l'axe horizontal.`,
            `On arrive à ${nb(x)} sur l'axe horizontal : c'est ${nb(x)} qui a pour image ${nb(y)}.`
        ],
        schemas: [
            repereDUneDroite(a, b, { points: [{ x: 0, y, nom: nb(y) }] }, aVoir),
            repereDUneDroite(a, b, { lectures: [{ x, y, sens: 'antecedent' }] }, aVoir),
            repereDUneDroite(a, b, { lectures: [{ x, y, sens: 'antecedent' }], points: [{ x, y: 0, nom: nb(x), teinte: TEINTES.lu }] }, aVoir)
        ],
        explanation: `On part de ${nb(y)} sur l'axe vertical, on rejoint la droite, on lit ${nb(x)} sur l'axe horizontal : f(${nb(x)}) = ${nb(y)}.`
    });
}

/* ─────────────────────── X · DEUX DROITES : L'INTERSECTION ────────────── */

/**
 * DEUX DROITES QUI SE COUPENT SUR UN NŒUD, et qui tiennent dans un repère
 * qu'on peut lire : coefficients petits, ordonnées à l'origine à moins de
 * sept carreaux.
 */
function deuxDroites(rng) {
    for (let essai = 0; essai < 80; essai++) {
        const a = rng.pick([1, 2, 3, -1, -2]);
        const c = rng.pick([1, 2, -1, -2, -3].filter(v => v !== a));
        const x0 = rng.pick([-2, -1, 1, 2, 3, 4]);
        const y0 = rng.pick([-2, -1, 1, 2, 3, 4, 5, 6]);
        const b = y0 - a * x0, d = y0 - c * x0;
        if (Math.abs(b) > 7 || Math.abs(d) > 7 || b === 0 || d === 0 || x0 === y0) continue;
        // HUIT CARREAUX DE HAUT AU PLUS entre le point et les deux ordonnées à
        // l'origine — voir `lectureSurDroite`. Mesuré sur un téléphone : à
        // treize carreaux de haut, le graphique faisait 103 px de large.
        const hauts = [0, y0, b, d];
        if (Math.max(...hauts) - Math.min(...hauts) > 8) continue;
        // ET ELLES SE CROISENT FRANCHEMENT. Deux droites de coefficients −2 et
        // −3 se coupent sous un angle de huit degrés : REGARDÉ sur la carte
        // d'indice, on ne voyait plus où était le point. Vingt-trois degrés
        // au moins — 1 et 3, ou deux pentes de signes contraires.
        if (Math.abs(Math.atan(a) - Math.atan(c)) < 0.4) continue;
        return { a, b, c, d, x0, y0 };
    }
    return { a: 2, b: 1, c: -1, d: 7, x0: 2, y0: 5 };
}

function repereDeDeuxDroites(q, plusO = {}) {
    const f = fenetrePour([{ x: q.x0, y: q.y0 }, { x: 0, y: q.b }, { x: 0, y: q.d }]);
    return repereSvg({
        ...f,
        droites: [{ a: q.a, b: q.b, nom: 'f', teinte: TEINTES.f }, { a: q.c, b: q.d, nom: 'g', teinte: TEINTES.g }],
        ...plusO
    });
}

function interY(rng) {
    const q = deuxDroites(rng);
    const ef = `f(x) = ${ecrireAffine(q.a, q.b)}`, eg = `g(x) = ${ecrireAffine(q.c, q.d)}`;
    return item(rng, 'inter-y', {
        reponse: q.y0,
        lignes: [`Soit ${ef} et ${eg}.`, `Leurs droites se coupent au point d'abscisse ${nb(q.x0)}.`, 'Quelle est l\'ordonnée de ce point ?'],
        lignesHtml: [`Soit <b>${ef}</b> et <b>${eg}</b>.`, `Leurs droites se coupent au point d'abscisse ${nb(q.x0)}.`, 'Quelle est l\'ordonnée de ce point ?'],
        hints: [
            'Le point d\'intersection est SUR les deux droites : en cette abscisse, f et g donnent la MÊME image.',
            `Calcule l'image de ${nb(q.x0)} par f : ${nb(q.a)} × ${facteur(q.x0)} ${plus(q.b)}.`,
            `f(${nb(q.x0)}) = ${nb(q.y0)}, et g(${nb(q.x0)}) = ${nb(q.y0)} aussi : le point est (${nb(q.x0)} ; ${nb(q.y0)}).`
        ],
        schemas: [
            repereDeDeuxDroites(q, { points: [{ x: q.x0, y: q.y0, teinte: TEINTES.lu }] }),
            machineSvg({ cases: [nb(q.x0), nb(q.a * q.x0), '?'], fleches: [fois(q.a), plus(q.b)], cherche: [2], titre: `L'image de ${nb(q.x0)} par f` }),
            repereDeDeuxDroites(q, { lectures: [{ x: q.x0, y: q.y0, sens: 'image', teinte: TEINTES.lu }] })
        ],
        explanation: `f(${nb(q.x0)}) = ${nb(q.a)} × ${facteur(q.x0)} ${plus(q.b)} = ${nb(q.y0)}. On vérifie avec g : g(${nb(q.x0)}) = ${nb(q.c)} × ${facteur(q.x0)} ${plus(q.d)} = ${nb(q.y0)}. Les deux droites passent par (${nb(q.x0)} ; ${nb(q.y0)}).`
    });
}

function interX(rng) {
    const q0 = deuxDroites(rng);
    // f EST CELLE DES DEUX QUI A LE PLUS GRAND COEFFICIENT : en rassemblant les
    // x à gauche, il en reste alors un nombre POSITIF. Sinon la dernière ligne
    // serait « −x = −1 », et il faudrait encore diviser par −1 — un geste de
    // plus, qui n'apprend rien sur l'intersection.
    const q = q0.a > q0.c ? q0 : { ...q0, a: q0.c, b: q0.d, c: q0.a, d: q0.b };
    const ef = `f(x) = ${ecrireAffine(q.a, q.b)}`, eg = `g(x) = ${ecrireAffine(q.c, q.d)}`;
    // ON REGROUPE LES x À GAUCHE : on enlève « cx » des deux côtés, puis « b ».
    const k = q.a - q.c, r = q.d - q.b;
    // « − 2x », « + x » : ce qu'on fait aux deux membres pour faire passer cx.
    const passeX = `${q.c > 0 ? '−' : '+'} ${Math.abs(q.c) === 1 ? '' : Math.abs(q.c)}x`;
    const etapes = [
        { gauche: ecrireAffine(q.a, q.b), droite: ecrireAffine(q.c, q.d), note: `${passeX} de chaque côté` },
        { gauche: ecrireAffine(k, q.b), droite: nb(q.d), note: `${moins(q.b)} de chaque côté` },
        // QUAND IL RESTE « x » TOUT SEUL, c'est fini : on n'écrit pas « ÷ 1 ».
        k === 1 ? { gauche: 'x', droite: nb(q.x0) } : { gauche: ecrireAffine(k, 0), droite: nb(r), note: `${divise(k)} de chaque côté` },
        ...(k === 1 ? [] : [{ gauche: 'x', droite: nb(q.x0) }])
    ];
    return item(rng, 'inter-x', {
        reponse: q.x0,
        lignes: [`Soit ${ef} et ${eg}.`, 'Pour quelle valeur de x a-t-on f(x) = g(x) ?'],
        lignesHtml: [`Soit <b>${ef}</b> et <b>${eg}</b>.`, 'Pour quelle valeur de x a-t-on f(x) = g(x) ?'],
        diagnostics: [{ value: q.y0, why: `${nb(q.y0)} est l'ORDONNÉE du point d'intersection — l'image commune. On demande x, son abscisse.` }],
        hints: [
            'f(x) = g(x) : on cherche le x où les deux droites se CROISENT. Là, elles ont la même hauteur.',
            `Écris l'équation ${ecrireAffine(q.a, q.b)} = ${ecrireAffine(q.c, q.d)}, puis rassemble les x d'un côté et les nombres de l'autre.`,
            k === 1 ? `Il reste x = ${nb(q.x0)}.`
                : `${ecrireAffine(k, 0)} = ${nb(r)}, donc x = ${nb(r)} ÷ ${facteur(k)} = ${nb(q.x0)}.`
        ],
        schemas: [
            repereDeDeuxDroites(q, { points: [{ x: q.x0, y: q.y0, teinte: TEINTES.lu }] }),
            equationSvg(etapes, `La résolution : x = ${nb(q.x0)}`),
            repereDeDeuxDroites(q, { lectures: [{ x: q.x0, y: q.y0, sens: 'antecedent', teinte: TEINTES.lu }] })
        ],
        explanation: `${ecrireAffine(q.a, q.b)} = ${ecrireAffine(q.c, q.d)}. On rassemble les x d'un côté, les nombres de l'autre : ${k === 1 ? `x = ${nb(q.x0)}` : `${ecrireAffine(k, 0)} = ${nb(r)}, donc x = ${nb(q.x0)}`}. Vérification : f(${nb(q.x0)}) = ${nb(q.y0)} et g(${nb(q.x0)}) = ${nb(q.y0)}.`
    });
}

function graphInter(rng) {
    const q = deuxDroites(rng);
    const quoi = rng.bool() ? 'x' : 'y';
    return item(rng, 'graph-inter', {
        reponse: quoi === 'x' ? q.x0 : q.y0,
        // UNE SEULE PHRASE POUR LES DEUX DROITES : dites chacune en entier,
        // l'énoncé passait les 160 caractères que le catalogue s'accorde
        // (tests/enoncesCourts.test.mjs).
        lignes: [`Deux droites : celle de f passe par (0 ; ${nb(q.b)}) et (1 ; ${nb(q.a + q.b)}), celle de g par (0 ; ${nb(q.d)}) et (1 ; ${nb(q.c + q.d)}).`,
            quoi === 'x' ? 'Lis l\'abscisse de leur point d\'intersection.' : 'Lis l\'ordonnée de leur point d\'intersection.'],
        // À L'ÉCRAN, UNE SEULE PHRASE. Sur un téléphone, l'énoncé complet
        // prenait quatre lignes au-dessus du graphique, et « Valider » sortait
        // de l'écran de 126 px — mesuré par tools/sondeFonctions.mjs. Les deux
        // droites sont sous les yeux : pas besoin de les annoncer.
        lignesHtml: [quoi === 'x' ? 'Lis l\'abscisse du point où les deux droites se croisent.'
            : 'Lis l\'ordonnée du point où les deux droites se croisent.'],
        figure: figure(repereDeDeuxDroites(q)),
        diagnostics: [{ value: quoi === 'x' ? q.y0 : q.x0, why: quoi === 'x'
            ? `${nb(q.y0)} est l'ORDONNÉE du point (elle se lit sur l'axe vertical). L'abscisse se lit sur l'axe HORIZONTAL.`
            : `${nb(q.x0)} est l'ABSCISSE du point (elle se lit sur l'axe horizontal). L'ordonnée se lit sur l'axe VERTICAL.` }],
        hints: [
            'Le point d\'intersection est l\'endroit où les deux droites se croisent.',
            quoi === 'x' ? 'L\'abscisse se lit en descendant (ou en montant) du point vers l\'axe HORIZONTAL.'
                : 'L\'ordonnée se lit en allant du point vers l\'axe VERTICAL.',
            `Le point est (${nb(q.x0)} ; ${nb(q.y0)}) : son ${quoi === 'x' ? `abscisse est ${nb(q.x0)}` : `ordonnée est ${nb(q.y0)}`}.`
        ],
        schemas: [
            repereDeDeuxDroites(q, { points: [{ x: q.x0, y: q.y0, teinte: TEINTES.lu }] }),
            repereDeDeuxDroites(q, { lectures: [{ x: q.x0, y: q.y0, sens: quoi === 'x' ? 'antecedent' : 'image', teinte: TEINTES.lu }] }),
            repereDeDeuxDroites(q, { lectures: [{ x: q.x0, y: q.y0, sens: quoi === 'x' ? 'antecedent' : 'image', teinte: TEINTES.lu }],
                points: [quoi === 'x' ? { x: q.x0, y: 0, nom: nb(q.x0), teinte: TEINTES.lu } : { x: 0, y: q.y0, nom: nb(q.y0), teinte: TEINTES.lu }] })
        ],
        explanation: `Les droites se coupent au point (${nb(q.x0)} ; ${nb(q.y0)}) : abscisse ${nb(q.x0)} (axe horizontal), ordonnée ${nb(q.y0)} (axe vertical). C'est là que f(x) = g(x).`
    });
}

function interAxe(rng) {
    // PAS DE COEFFICIENT 1 NI −1 : la dernière ligne serait « ÷ 1 de chaque
    // côté », un geste qui ne change rien et qu'on ne fait pas.
    const a = rng.pick([2, 3, -2, -3, 4]);
    const x0 = rng.pick([-4, -3, -2, 2, 3, 4, 5]);
    const b = -a * x0;
    const ecrit = `f(x) = ${ecrireAffine(a, b)}`;
    // LA FENÊTRE EST AUTOUR DU POINT CHERCHÉ : un carreau de part et d'autre
    // suffit à voir la droite traverser l'axe. Y mettre l'ordonnée à l'origine
    // (jusqu'à vingt) écraserait tout le reste.
    const f = fenetrePour([{ x: x0, y: 0 }, { x: x0 - 1, y: -a }, { x: x0 + 1, y: a }], { minLargeur: 8, minHauteur: 8 });
    const dessin = (plusO = {}) => repereSvg({ ...f, droites: [{ a, b, nom: 'f' }], ...plusO });
    return item(rng, 'inter-axe', {
        reponse: x0,
        lignes: [soit(ecrit), 'En quelle abscisse sa droite coupe-t-elle l\'axe horizontal ?'],
        lignesHtml: [soitHtml(ecrit), 'En quelle abscisse sa droite coupe-t-elle l\'axe horizontal ?'],
        diagnostics: [{ value: b, why: `${nb(b)} est l'ordonnée à l'origine : c'est là que la droite coupe l'axe VERTICAL. Sur l'axe horizontal, c'est f(x) qui vaut 0.` }],
        hints: [
            'Sur l\'axe horizontal, la hauteur vaut 0. On cherche donc le x pour lequel f(x) = 0.',
            `Résous ${ecrireAffine(a, b)} = 0 : d'abord ${moins(b)} de chaque côté.`,
            `${ecrireAffine(a, 0)} = ${nb(-b)}, donc x = ${nb(-b)} ÷ ${facteur(a)} = ${nb(x0)}.`
        ],
        schemas: [
            dessin({ points: [{ x: x0, y: 0, nom: '?', teinte: TEINTES.cherche }] }),
            equationSvg([
                { gauche: ecrireAffine(a, b), droite: '0', note: `${moins(b)} de chaque côté` },
                { gauche: ecrireAffine(a, 0), droite: nb(-b), note: `${divise(a)} de chaque côté` },
                { gauche: 'x', droite: nb(x0) }
            ], `La résolution : x = ${nb(x0)}`),
            dessin({ points: [{ x: x0, y: 0, nom: nb(x0), teinte: TEINTES.lu }] })
        ],
        explanation: `${ecrireAffine(a, b)} = 0, donc ${ecrireAffine(a, 0)} = ${nb(-b)} et x = ${nb(x0)}. La droite coupe l'axe horizontal au point (${nb(x0)} ; 0).`
    });
}

/* ──────────────── G · GRAPHIQUE ET FONCTION : LES ASSOCIER ─────────────── */
//
// RÉMY, remarque 123 : « il faut trouver quel graphique pour quelle fonction ».
//
// LES TROIS LEURRES SONT LES TROIS FAUTES DU CHAPITRE, chacune isolée : le
// signe du coefficient (la droite monte au lieu de descendre), le signe de
// l'ordonnée à l'origine (elle coupe l'axe vertical du mauvais côté), et a et
// b échangés. Un leurre quelconque se reconnaîtrait sans rien lire ; celui-ci
// ne se démasque qu'en lisant EXACTEMENT ce qui le distingue.

/**
 * LA VALEUR D'UNE DROITE : « a;b ». PAS « a,b » — MESURÉ par l'épreuve :
 * « 1,3 » (pente 1, ordonnée 3) se lit comme le DÉCIMAL 1,3, et `seTape` la
 * laissait entrer dans l'épreuve d'automatismes, où elle n'a aucun sens.
 */
const cle = (a, b) => `${a};${b}`;

/** La bonne droite et ses trois leurres, tous différents et tous lisibles. */
function quatreDroites(rng) {
    for (let essai = 0; essai < 80; essai++) {
        const a = rng.pick([1, 2, 3, -1, -2, -3]);
        const b = rng.pick([-3, -2, -1, 1, 2, 3]);
        if (Math.abs(a) === Math.abs(b)) continue;
        const pente = (x) => (x > 0 ? 'monte' : 'descend');
        const leurres = [
            { a: -a, b, faute: 'signe-a', why: `Cette droite coupe bien l'axe vertical en ${nb(b)}, mais elle ${pente(-a)} : son coefficient est ${nb(-a)}, pas ${nb(a)}.` },
            { a, b: -b, faute: 'signe-b', why: `Cette droite a bien la marche ${nb(a)}, mais elle coupe l'axe vertical en ${nb(-b)}, pas en ${nb(b)}.` },
            { a: b, b: a, faute: 'echange', why: `Ici a et b sont échangés : elle coupe l'axe vertical en ${nb(a)} et sa marche est ${nb(b)}.` },
            { a: -a, b: -b, faute: 'deux-signes', why: `Les DEUX signes sont faux : elle ${pente(-a)}, et coupe l'axe vertical en ${nb(-b)}.` }
        ];
        const vus = new Set([cle(a, b)]);
        const gardes = [];
        for (const l of leurres) {
            const k = cle(l.a, l.b);
            if (vus.has(k)) continue;
            vus.add(k);
            gardes.push(l);
        }
        if (gardes.length < 3) continue;
        return { a, b, leurres: gardes.slice(0, 3) };
    }
    return { a: 2, b: -1, leurres: [
        { a: -2, b: -1, why: 'Le signe du coefficient est faux.' },
        { a: 2, b: 1, why: 'Le signe de l\'ordonnée à l\'origine est faux.' },
        { a: -1, b: 2, why: 'a et b sont échangés.' }] };
}

/** LA MÊME FENÊTRE POUR LES QUATRE : sinon on comparerait des cadres, pas des droites. */
const FENETRE_ASSOC = { xmin: -4, xmax: 4, ymin: -5, ymax: 5 };
const vignette = (a, b, plus = {}) => repereSvg({ ...FENETRE_ASSOC, droites: [{ a, b }], ...plus,
    titre: plus.titre || `Une droite qui coupe l'axe vertical en ${nb(b)} et dont la marche est ${nb(a)}` });

function assocDroite(rng) {
    const { a, b, leurres } = quatreDroites(rng);
    const ecrit = `f(x) = ${ecrireAffine(a, b)}`;
    const dire = (u, v) => `la droite qui coupe l'axe vertical en ${nb(v)} et ${u > 0 ? 'monte' : 'descend'} de ${Math.abs(u)} pour 1 carreau`;
    const choices = finalizeChoices(rng, [
        { value: cle(a, b), label: vignette(a, b), texte: dire(a, b), correct: true },
        ...leurres.map(l => ({ value: cle(l.a, l.b), label: vignette(l.a, l.b), texte: dire(l.a, l.b), why: l.why }))
    ], { count: 4 });
    return item(rng, 'assoc-droite', {
        reponse: cle(a, b),
        choices,
        lignes: [soit(ecrit), 'Quelle droite la représente ?'],
        lignesHtml: [soitHtml(ecrit), 'Quelle droite la représente ?'],
        hints: [
            `Commence par le nombre TOUT SEUL : ${nb(b)}. La droite coupe l'axe vertical en ${nb(b)}.`,
            `Puis le nombre qui multiplie x : ${nb(a)}. Quand x avance de 1, la droite ${a > 0 ? `MONTE de ${a}` : `DESCEND de ${-a}`}.`,
            `C'est la droite qui passe par (0 ; ${nb(b)}) et (1 ; ${nb(a + b)}).`
        ],
        schemas: [
            repereSvg({ ...FENETRE_ASSOC, points: [{ x: 0, y: b, nom: nb(b) }], titre: `Le point (0 ; ${nb(b)})` }),
            repereSvg({ ...FENETRE_ASSOC, points: [{ x: 0, y: b }], escalier: { x: 0, y: b, a }, titre: `La marche : ${nb(a)}` }),
            vignette(a, b, { points: [{ x: 0, y: b }, { x: 1, y: a + b }], escalier: { x: 0, y: b, a } })
        ],
        explanation: `Dans f(x) = ${ecrireAffine(a, b)}, b = ${nb(b)} : la droite coupe l'axe vertical en ${nb(b)}. `
            + `Et a = ${nb(a)} : elle ${a > 0 ? 'monte' : 'descend'} de ${Math.abs(a)} quand x avance de 1. `
            + `Elle passe donc par (0 ; ${nb(b)}) et (1 ; ${nb(a + b)}).`,
        meta: { reponseLisible: dire(a, b) }
    });
}

function assocFormule(rng) {
    const { a, b, leurres } = quatreDroites(rng);
    const formule = (u, v) => `f(x) = ${ecrireAffine(u, v)}`;
    const choices = finalizeChoices(rng, [
        { value: cle(a, b), label: formule(a, b), correct: true },
        ...leurres.map(l => ({ value: cle(l.a, l.b), label: formule(l.a, l.b), why: l.why
            .replace('Cette droite', 'Avec cette écriture, la droite').replace('Ici a et b', 'Dans cette écriture, a et b') }))
    ], { count: 4 });
    return item(rng, 'assoc-formule', {
        reponse: cle(a, b),
        choices,
        lignes: ['Voici la droite qui représente une fonction affine f.', ditLaDroite(a, b), 'Quelle est son expression ?'],
        lignesHtml: ['Quelle fonction cette droite représente-t-elle ?'],
        figure: figure(vignette(a, b)),
        hints: [
            'Regarde d\'abord où la droite coupe l\'axe VERTICAL : c\'est le nombre tout seul, b.',
            'Puis sa marche : avance de 1 carreau vers la droite et regarde de combien elle monte (ou descend). C\'est a, le nombre qui multiplie x.',
            `Elle coupe l'axe vertical en ${nb(b)} et ${a > 0 ? `monte de ${a}` : `descend de ${-a}`} : f(x) = ${ecrireAffine(a, b)}.`
        ],
        schemas: [
            vignette(a, b, { points: [{ x: 0, y: b, nom: `b = ${nb(b)}` }] }),
            vignette(a, b, { points: [{ x: 0, y: b }], escalier: { x: 0, y: b, a } }),
            vignette(a, b, { points: [{ x: 0, y: b, nom: `b = ${nb(b)}` }], escalier: { x: 0, y: b, a } })
        ],
        explanation: `La droite coupe l'axe vertical en ${nb(b)} (b = ${nb(b)}) et ${a > 0 ? 'monte' : 'descend'} de `
            + `${Math.abs(a)} quand x avance de 1 (a = ${nb(a)}) : f(x) = ${ecrireAffine(a, b)}.`,
        meta: { reponseLisible: formule(a, b) }
    });
}

/* ───────────── C · LIRE UNE COURBE, QUI N'EST PAS UNE DROITE ──────────── */
//
// RÉMY, remarque 124 : « Pour lire un tableau, lire un graphique, on peut
// aussi avoir autre chose que des fonctions linéaires et affines ».
//
// MESURÉ AVANT : les tableaux de « Lire un tableau » n'étaient déjà pas
// affines — leurs valeurs sont tirées au hasard (`tableauPiege`). Les
// graphiques, eux, n'étaient QUE des droites. Ce qui manquait n'est donc pas
// « d'autres nombres » mais ce qu'une courbe seule apprend : une image n'a
// qu'un antécédent sur une droite, et souvent DEUX sur une courbe. C'est la
// question du brevet sur les courbes, et la faute qu'on y fait — n'en donner
// qu'un.

/** Une case du pavé dans la phrase — voir `aTrous` dans activities/numeric.js. */
const trou = (i) => `<u class="np-trou" data-trou="${i}">&nbsp;?&nbsp;</u>`;

/**
 * UNE PARABOLE LISIBLE : x ↦ ±(x − h)² + c, entière sur les nœuds, dont on
 * montre les cinq nœuds autour du sommet. Au-delà, la courbe sort du cadre —
 * comme sur une copie, où l'on ne voit qu'un morceau de la courbe.
 */
function parabole(rng) {
    const s = rng.pick([1, -1]);
    const h = rng.pick([0, 0, 1, -1]);
    const c = s > 0 ? rng.pick([-4, -3, -2, -1]) : rng.pick([2, 3, 4]);
    const f = (x) => s * (x - h) * (x - h) + c;
    const noeuds = [-2, -1, 0, 1, 2].map(k => ({ x: h + k, y: f(h + k) }));
    const fenetre = fenetrePour(noeuds, { minLargeur: 8, minHauteur: 8 });
    return { f, noeuds, fenetre, s, h, c, sorte: 'parabole' };
}

/**
 * UNE COURBE QUELCONQUE : une vague qui passe EXACTEMENT par des nœuds du
 * quadrillage (Catmull-Rom). On n'y lit que des images, en ces nœuds : entre
 * deux, la courbe peut repasser par une même hauteur, et une question
 * d'antécédents y aurait des réponses qu'on ne lit pas.
 */
function vague(rng) {
    for (let essai = 0; essai < 40; essai++) {
        const xs = [-3, -2, -1, 0, 1, 2, 3];
        const ys = xs.map(() => rng.int(-3, 4));
        // ELLE ONDULE VRAIMENT : au moins deux changements de sens.
        let virages = 0;
        for (let k = 1; k < ys.length - 1; k++) if ((ys[k] - ys[k - 1]) * (ys[k + 1] - ys[k]) < 0) virages++;
        if (virages < 2 || new Set(ys).size < 4) continue;
        const P = (k) => ys[Math.max(0, Math.min(ys.length - 1, k))];
        const f = (x) => {
            const t0 = Math.floor(x - xs[0]), t = x - xs[0] - t0;
            const p0 = P(t0 - 1), p1 = P(t0), p2 = P(t0 + 1), p3 = P(t0 + 2);
            return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t
                + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
        };
        const noeuds = xs.map((x, k) => ({ x, y: ys[k] }));
        const fenetre = fenetrePour(noeuds.map(n => ({ x: n.x, y: n.y + Math.sign(n.y) })), { minLargeur: 8, minHauteur: 8 });
        return { f, noeuds, fenetre, sorte: 'vague' };
    }
    return parabole(rng);
}

const courbe = (k, plus = {}) => repereSvg({ ...k.fenetre, courbes: [{ f: k.f, nom: 'f' }], ...plus,
    titre: plus.titre || 'La courbe d\'une fonction f' });

/** Ce que dit le texte de la question, pour que deux courbes différentes fassent deux questions. */
// SANS « Voici la courbe… » devant : MESURÉ, sept nœuds et deux phrases
// faisaient 163 caractères, au-delà du plafond du catalogue (160,
// tests/enoncesCourts.test.mjs).
const ditLaCourbe = (k) => `La courbe de f passe par les points ${k.noeuds.map(n => `(${nb(n.x)} ; ${nb(n.y)})`).join(', ')}.`;

function graphCourbeImage(rng) {
    const k = rng.bool() ? parabole(rng) : vague(rng);
    // UN NŒUD OÙ L'ABSCISSE ET L'ORDONNÉE DIFFÈRENT, et pas sur un axe : lu
    // dans le mauvais sens, il ne donnerait pas la bonne réponse par hasard.
    const candidats = k.noeuds.filter(n => n.x !== 0 && n.y !== n.x && n.y !== 0);
    const p = rng.pick(candidats.length ? candidats : k.noeuds);
    return item(rng, 'graph-courbe-image', {
        reponse: p.y,
        lignes: [ditLaCourbe(k), `Lis sur le graphique l'image de ${nb(p.x)}.`],
        // AUSSI COURT QUE SA JUMELLE SUR UNE DROITE : MESURÉ au téléphone, une
        // ligne de plus poussait « Valider » de 820 à 860 px (écran de 844).
        lignesHtml: ['Voici la courbe d\'une fonction f.', `Lis l'image de ${nb(p.x)}.`],
        lignesPapier: ['Lis l\'image dans le tableau de valeurs.'],
        figure: figure(courbe(k)),
        hints: [
            `Le geste est le même que pour une droite : on PART de ${nb(p.x)} sur l'axe horizontal.`,
            `Depuis ${nb(p.x)}, ${p.y > 0 ? 'monte' : 'descends'} jusqu'à la courbe, puis tourne vers l'axe vertical.`,
            `On arrive à ${nb(p.y)} : f(${nb(p.x)}) = ${nb(p.y)}.`
        ],
        schemas: [
            courbe(k, { points: [{ x: p.x, y: 0, nom: nb(p.x) }] }),
            courbe(k, { lectures: [{ x: p.x, y: p.y, sens: 'image' }] }),
            courbe(k, { lectures: [{ x: p.x, y: p.y, sens: 'image' }], points: [{ x: 0, y: p.y, nom: nb(p.y), teinte: TEINTES.lu }] })
        ],
        explanation: `On part de ${nb(p.x)} sur l'axe horizontal, on rejoint la courbe, on lit ${nb(p.y)} sur l'axe vertical : f(${nb(p.x)}) = ${nb(p.y)}. Sur une courbe comme sur une droite, l'image se lit de la même façon.`
    });
}

function graphCourbeAntecedents(rng) {
    const k = parabole(rng);
    const n = rng.pick([1, 2]);
    const x1 = k.h - n, x2 = k.h + n, y = k.f(x2);
    return item(rng, 'graph-courbe-antecedents', {
        reponse: `${x1}|${x2}`,
        casesSansOrdre: true,
        reponsePapier: `${nb(x1)} et ${nb(x2)}`,
        lignes: [ditLaCourbe(k), `Lis les deux nombres qui ont pour image ${nb(y)}.`],
        // DEUX CASES DISENT « DEUX » : la phrase n'a pas besoin de le répéter.
        // MESURÉ au téléphone : à trois lignes, « Valider » tombait à 894 px.
        lignesHtml: [`Quels nombres ont pour image ${nb(y)} par f ?`, `${trou(0)} et ${trou(1)}`],
        figure: figure(courbe(k)),
        diagnostics: [],
        hints: [
            `${nb(y)} est une IMAGE : pars de ${nb(y)} sur l'axe vertical, et suis la ligne horizontale.`,
            'Cette ligne rencontre la courbe DEUX fois. Chaque rencontre donne un antécédent : descends vers l\'axe horizontal à chacune.',
            `On lit ${nb(x1)} et ${nb(x2)} : f(${nb(x1)}) = f(${nb(x2)}) = ${nb(y)}.`
        ],
        schemas: [
            courbe(k, { points: [{ x: 0, y, nom: nb(y) }] }),
            courbe(k, { lectures: [{ x: x1, y, sens: 'antecedent' }, { x: x2, y, sens: 'antecedent' }] }),
            courbe(k, { lectures: [{ x: x1, y, sens: 'antecedent' }, { x: x2, y, sens: 'antecedent' }],
                points: [{ x: x1, y: 0, nom: nb(x1), teinte: TEINTES.lu }, { x: x2, y: 0, nom: nb(x2), teinte: TEINTES.lu }] })
        ],
        explanation: `La ligne horizontale de hauteur ${nb(y)} coupe la courbe en deux points, d'abscisses ${nb(x1)} et ${nb(x2)} : `
            + `${nb(y)} a DEUX antécédents. Sur une droite, il n'y en aurait qu'un.`,
        meta: { cases: 2 }
    });
}

function tabAntecedents(rng) {
    // CINQ COLONNES, des valeurs au hasard — ce n'est pas une fonction affine —,
    // et le nombre demandé DEUX fois dans la ligne du bas.
    const depart = rng.int(-3, 0);
    const xs = [0, 1, 2, 3, 4].map(k => depart + k);
    const [i, j] = rng.shuffle([0, 1, 2, 3, 4]).slice(0, 2).sort((u, v) => u - v);
    const libres = rng.shuffle([-6, -5, -4, -3, 5, 6, 7, 8, 9, 10, 11].filter(v => !xs.includes(v)));
    const ys = xs.map((_, k) => libres[k]);
    ys[j] = ys[i];
    const v = ys[i];
    return item(rng, 'tab-antecedents', {
        reponse: `${xs[i]}|${xs[j]}`,
        casesSansOrdre: true,
        reponsePapier: `${nb(xs[i])} et ${nb(xs[j])}`,
        lignes: ['Voici un tableau de valeurs d\'une fonction f.', `Quels sont les deux nombres qui ont pour image ${nb(v)} ?`, tableTexte(xs, ys)],
        lignesHtml: ['Voici un tableau de valeurs d\'une fonction f.', `Quels sont les DEUX nombres qui ont pour image ${nb(v)} ?`,
            `${trou(0)} et ${trou(1)}`],
        lignesPapier: ['Voici un tableau de valeurs d\'une fonction f.', `Quels sont les deux nombres qui ont pour image ${nb(v)} ?`],
        figure: tableHtml(xs, ys),
        tableau: tablePapier(xs, ys),
        hints: [
            `${nb(v)} est une image : cherche-le dans la ligne du BAS. Il y est DEUX fois.`,
            'Au-dessus de chacun, dans la ligne du haut, se lit un antécédent.',
            `Au-dessus des deux ${nb(v)}, on lit ${nb(xs[i])} et ${nb(xs[j])}.`
        ],
        schemas: [
            tableauSvg({ xs, ys, titre: 'Le tableau de valeurs' }),
            tableauSvg({ xs, ys, vu: i, sens: 'antecedent', titre: `Un premier ${nb(v)}, lu vers le haut` }),
            tableauSvg({ xs, ys, vu: j, sens: 'antecedent', titre: `Et le second : ${nb(xs[i])} et ${nb(xs[j])}` })
        ],
        explanation: `${nb(v)} apparaît deux fois dans la ligne des images : f(${nb(xs[i])}) = f(${nb(xs[j])}) = ${nb(v)}. `
            + `${nb(v)} a donc deux antécédents, ${nb(xs[i])} et ${nb(xs[j])}. Une image peut avoir plusieurs antécédents ; un nombre n'a jamais qu'une image.`,
        meta: { cases: 2 }
    });
}

const FABRIQUES = {
    'lin-image': linImage, 'lin-coef': linCoef, 'lin-proportion': linProportion, 'lin-antecedent': linAntecedent,
    'aff-image': affImage, 'aff-lire': affLire, 'aff-coef': affCoef, 'aff-equation': affEquation,
    'graph-b': graphB, 'graph-a': graphA,
    'tab-image': tabImage, 'tab-antecedent': tabAntecedent, 'graph-image': graphImage, 'graph-antecedent': graphAntecedent,
    'inter-y': interY, 'inter-x': interX, 'graph-inter': graphInter, 'inter-axe': interAxe,
    'assoc-droite': assocDroite, 'assoc-formule': assocFormule,
    'tab-antecedents': tabAntecedents, 'graph-courbe-image': graphCourbeImage,
    'graph-courbe-antecedents': graphCourbeAntecedents
};

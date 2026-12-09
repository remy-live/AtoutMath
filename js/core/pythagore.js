// LE THÉORÈME DE PYTHAGORE — très progressivement.
//
// Pythagore est le premier théorème que l'élève doit APPLIQUER en rédigeant,
// et tout y est nouveau à la fois : un vocabulaire (l'hypoténuse), une phrase
// de cours, une égalité à écrire pour SON triangle, un calcul en trois lignes,
// et une racine carrée. L'erreur classique de l'enseignement est de demander
// tout cela d'un coup. Ici, CHAQUE MARCHE EST UN NIVEAU :
//
//   1. L'HYPOTÉNUSE      la montrer du doigt : le côté en face de l'angle droit.
//   2. LA PHRASE         remettre le théorème dans l'ordre.
//   3. L'ÉGALITÉ         l'écrire pour CE triangle : BC² = AB² + AC².
//   4. L'HYPOTÉNUSE, EN NOMBRE   BC² = 36 + 64 = 100, donc BC = 10.
//   5. UN CÔTÉ DE L'ANGLE DROIT  c'est l'égalité qu'on retourne : AB² = BC² − AC².
//   6. LA RÉDACTION      Je sais que / Or / Donc, avec le calcul dedans.
//
// Les longueurs viennent de TRIPLETS PYTHAGORICIENS : la racine tombe toujours
// juste. La racine « moche » (√52 ≈ 7,2) est un obstacle réel mais c'est un
// AUTRE obstacle — il viendra quand la mécanique sera là.
//
// Ce module ne connaît ni le DOM ni le SVG : la phrase, les triangles, les
// égalités, les étapes de calcul, les vérifications.

import { marchesCochees, marcheAuRang } from './progression.js';

export const THEOREME = {
    id: 'pythagore',
    titre: 'Le théorème de Pythagore',
    enonce: 'Si un triangle est rectangle, alors le carré de l\'hypoténuse est égal à la somme des carrés des deux autres côtés.',
    // Les groupes de mots, dans l'ordre — une IDÉE par étiquette.
    groupes: [
        'Si un triangle',
        'est rectangle,',
        'alors le carré',
        'de l\'hypoténuse',
        'est égal à la somme',
        'des carrés des deux autres côtés.'
    ],
    lecon: 'L\'HYPOTÉNUSE est le côté en face de l\'angle droit — c\'est toujours le plus long. '
        + 'Le théorème dit UNE chose : son carré vaut la somme des carrés des deux autres côtés. '
        + 'Pour l\'hypoténuse on ADDITIONNE les deux carrés ; pour un côté de l\'angle droit on '
        + 'SOUSTRAIT du carré de l\'hypoténuse. Et on n\'oublie jamais la dernière ligne : '
        + 'revenir du carré à la longueur, avec la racine carrée.'
};

// Les triplets : (a, b, c) avec a² + b² = c². Les multiples élargissent le
// choix sans casser la promesse de la racine exacte.
export const TRIPLETS = [
    [3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17],
    [12, 16, 20], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]
];

const LETTRES = ['ABC', 'DEF', 'MNP', 'RST', 'IJK', 'EFG', 'KLM', 'PQR'];

export const NIVEAUX = [
    { id: 1, cle: 'hypotenuse', label: 'Montrer l\'hypoténuse', consigne: 'Clique le côté qui est l\'hypoténuse.' },
    { id: 2, cle: 'phrase', label: 'La phrase du théorème', consigne: 'Remets le théorème dans l\'ordre.' },
    { id: 3, cle: 'egalite', label: 'Écrire l\'égalité', consigne: 'Écris l\'égalité de Pythagore pour ce triangle.' },
    { id: 4, cle: 'hypo-calcul', label: 'Calculer l\'hypoténuse', consigne: 'Calcule la longueur de l\'hypoténuse, étape par étape.' },
    { id: 5, cle: 'cote-calcul', label: 'Calculer un côté', consigne: 'Calcule le côté demandé : cette fois, on soustrait.' },
    { id: 6, cle: 'redaction', label: 'Rédiger en entier', consigne: 'Rédige : Je sais que, Or, Donc — avec le calcul.' }
];

export const niveauDe = (n) => NIVEAUX.find(x => x.id === Number(n)) || NIVEAUX[0];

/**
 * LES SIX MARCHES, TELLES QUE LE PANNEAU LES COCHE.
 *
 * Rémy, remarque 145 : « dans les exercices avec les marches, on ne peut
 * sélectionner les marches, alors que pour d'autres, on peut sélectionner (par
 * exemple je peux avoir envie de faire la marche 4 et 6) ».
 *
 * Pythagore était le DERNIER à les offrir en menu — « Progressif — les 6
 * marches à la suite », puis 1 à 6 : toutes, ou une seule. Mesuré sur le
 * catalogue (`tools/tmp/r145inventaire.mjs`) : cinquante menus de niveau, et
 * celui-ci le seul dont les options étaient des marches d'un même escalier.
 * Les autres disent une difficulté, un point de départ ou l'ordinateur
 * adverse — des choix uniques par nature.
 *
 * Il passe donc au mécanisme commun (`core/progression.js`) : une liste à
 * cocher, la barre qui montre le partage, et la borne qu'on tire. La liste vit
 * ICI et le catalogue l'importe : une seconde liste écrite là-bas finirait par
 * ne plus dire la même chose que le jeu.
 */
//
// LA BULLE DE LA BARRE MONTRE LA CONSIGNE DU JEU sur les marches que le
// générateur ne sait pas écrire. Il est celui de la FEUILLE et ne pose que des
// calculs : la 4 et la 5 en donnent un vrai, avec ses nombres ; la 1, la 2,
// la 3 et la 6 répondaient « Calcule NP. », ce que l'élève n'y fait pas.
const consigneDe = (id) => niveauDe(id).consigne;
export const MARCHES_PYTHAGORE = [
    { id: '1', nom: '1. Montrer l’hypoténuse', apercu: consigneDe(1) },
    { id: '2', nom: '2. La phrase du théorème', apercu: consigneDe(2) },
    { id: '3', nom: '3. Écrire l’égalité', apercu: consigneDe(3) },
    { id: '4', nom: '4. Calculer l’hypoténuse' },
    { id: '5', nom: '5. Calculer un côté de l’angle droit' },
    { id: '6', nom: '6. Rédiger en entier', apercu: consigneDe(6) }
];

/**
 * LE RÉGLAGE D'AVANT LES CASES. Un parcours enregistré porte `niveau:
 * 'progressif'` — toutes les marches — ou `niveau: 4` — la quatrième seule.
 * `marchesCochees` les relit l'un et l'autre : rien de ce que le professeur a
 * préparé ne change de sens.
 */
export const ANCIEN_PYTHAGORE = { cle: 'niveau' };

/** Deux questions par marche quand on ne sait pas encore la longueur. */
export const PAR_MARCHE_PYTHAGORE = 2;

/** Les marches cochées, dans l'ordre de l'escalier — jamais vide. */
export const marchesPythagore = (params) =>
    marchesCochees(params, MARCHES_PYTHAGORE, ANCIEN_PYTHAGORE);

/**
 * LE NIVEAU À POSER pour la question numéro `rang` (1 pour la première).
 *
 * C'est toujours l'ESCALIER qui enseigne — on ne demande jamais deux choses
 * nouvelles à la fois —, mais l'escalier ne passe plus que par les marches
 * cochées : la 4 puis la 6, sans la 5, si c'est ce qu'on travaille
 * aujourd'hui. Elles se partagent l'exercice comme partout ailleurs
 * (`decoupeMarches`), et la barre du panneau le montre.
 *
 * @param {number} rang   1 pour la première question
 * @param {number} total  nombre de questions de l'exercice
 */
export function niveauPour(params, rang, total) {
    const r = Math.max(1, Math.round(Number(rang)) || 1);
    return niveauDe(marcheAuRang(r - 1, marchesPythagore(params), total, params,
        PAR_MARCHE_PYTHAGORE));
}

/**
 * Un triangle rectangle : trois sommets, l'angle droit sur l'un d'eux, et un
 * triplet pour les longueurs. `angleDroit` est l'INDICE du sommet (0, 1 ou 2)
 * — jamais toujours le premier, sinon l'élève apprend une place au lieu d'une
 * définition.
 */
export function tirerTriangle(rng, options = {}) {
    const nom = rng.pick(LETTRES);
    const triplet = options.triplet || rng.pick(TRIPLETS);
    const angleDroit = rng.int(0, 2);
    const orientation = rng.int(0, 359);
    return { nom, sommets: nom.split(''), triplet, angleDroit, orientation };
}

/** Le nom d'un côté : les deux sommets, dans l'ordre du nom du triangle. */
const cote = (t, i, j) => t.sommets[Math.min(i, j)] + t.sommets[Math.max(i, j)];

/**
 * Les trois côtés et leurs longueurs. L'hypoténuse relie les deux sommets qui
 * ne portent PAS l'angle droit ; les cathètes partent de l'angle droit.
 */
export function cotesDe(t) {
    const [a, b, c] = t.triplet;                 // a² + b² = c²
    const droit = t.angleDroit;
    const autres = [0, 1, 2].filter(i => i !== droit);
    return {
        hypo: { nom: cote(t, autres[0], autres[1]), longueur: c },
        cathetes: [
            { nom: cote(t, droit, autres[0]), longueur: a },
            { nom: cote(t, droit, autres[1]), longueur: b }
        ],
        sommetDroit: t.sommets[droit]
    };
}

/** « Le triangle ABC est rectangle en A » — la phrase qui pose les données. */
export function direTriangle(t) {
    return `Le triangle ${t.nom} est rectangle en ${t.sommets[t.angleDroit]}`;
}

/** L'égalité de Pythagore de ce triangle, prête à afficher ou à vérifier. */
export function egaliteDe(t) {
    const { hypo, cathetes } = cotesDe(t);
    return {
        gauche: hypo.nom,
        droits: [cathetes[0].nom, cathetes[1].nom],
        texte: `${hypo.nom}² = ${cathetes[0].nom}² + ${cathetes[1].nom}²`
    };
}

/**
 * L'égalité proposée par l'élève est-elle la bonne ?
 * Les deux carrés de droite s'échangent librement — l'addition est commutative
 * et refuser AB² + AC² au profit d'AC² + AB² n'apprendrait qu'un ordre.
 */
export function verifierEgalite(t, gauche, d1, d2) {
    const e = egaliteDe(t);
    const juste = gauche === e.gauche
        && ((d1 === e.droits[0] && d2 === e.droits[1]) || (d1 === e.droits[1] && d2 === e.droits[0]));
    if (juste) return { juste: true, message: e.texte };
    if (gauche !== e.gauche) {
        return {
            juste: false,
            message: `Le carré tout seul, à gauche, est celui de l'HYPOTÉNUSE — le côté en face de `
                + `l'angle droit ${cotesDe(t).sommetDroit} : c'est [${e.gauche}].`
        };
    }
    return { juste: false, message: `À droite, ce sont les DEUX côtés de l'angle droit : [${e.droits[0]}] et [${e.droits[1]}].` };
}

/**
 * LE CALCUL, LIGNE À LIGNE — celles qu'on écrit au cahier.
 *
 * Rémy, capture à l'appui : « tu donnes la réponse sous la racine carrée », et
 * « j'aimerais que l'élève remplace les longueurs en lettres par les mesures et
 * calcule le carré de chaque longueur ».
 *
 * Les deux remarques n'en font qu'une. On sautait de l'égalité littérale au
 * résultat en une seule saisie — « FG² = 8² + 15² = ▭ » — et la ligne d'après,
 * déjà écrite en dessous, affichait « FG = √289 » : la réponse à la question
 * du dessus était donnée deux centimètres plus bas. L'élève n'avait plus qu'à
 * la recopier.
 *
 * La descente se fait donc marche par marche, et chaque marche ne s'ouvre
 * qu'une fois la précédente juste :
 *
 *     FG² = EF² + EG²          (l'égalité, donnée : elle vient du niveau 3)
 *     FG² = ▭² + ▭²            on REMPLACE les lettres par les mesures
 *     FG² = ▭ + ▭              on calcule le carré de CHAQUE longueur
 *     FG² = ▭                  on additionne
 *     FG  = √289 = ▭ cm        on revient du carré à la longueur
 *
 * Le radicande, lui, n'apparaît qu'une fois trouvé : c'est la réponse de la
 * ligne du dessus, pas un cadeau.
 *
 * Chaque ligne est une suite de MORCEAUX — du texte, ou un champ à remplir :
 *   { texte }              un bout de rédaction
 *   { champ, aide }        une case, sa valeur attendue et ce qu'on dit si elle
 *                          est ratée
 *   { racine }             le radicande, sous le trait, révélé quand il est su
 */
/**
 * DEUX ÉCRITURES DE LA MÊME CHOSE SE VALENT.
 *
 * L'élève tape « 8²+15² », « 8² + 15² » ou « 8^2 + 15^2 » : c'est le même
 * calcul, et refuser l'un des trois n'enseignerait que la mise en page. On
 * ramène donc tout à une forme unique — sans espaces, le petit deux partout,
 * un seul signe moins — avant de comparer. Ce qui reste refusé est ce qui
 * compte : un carré oublié, un chiffre faux, une addition à la place d'une
 * soustraction.
 */
export function normaliserEcriture(v) {
    return String(v ?? '')
        .replace(/\s+/g, '')
        .replace(/\^2|\*\*2/g, '²')
        .replace(/[-\u2010-\u2015\u2212]/g, '−')
        .replace(/,/g, '.');
}

/** L'écriture donnée est-elle l'une des écritures acceptées ? */
export function memeEcriture(donne, attendus) {
    const n = normaliserEcriture(donne);
    return (Array.isArray(attendus) ? attendus : [attendus])
        .some(a => normaliserEcriture(a) === n);
}

/**
 * LE PETIT DEUX, C'EST L'ÉLÈVE QUI L'ÉCRIT.
 *
 * Rémy : « il faut un pavé numérique avec la touche ², pour que l'élève ait le
 * réflexe de le mettre ; là c'est trop guidé. » Les deux lignes du milieu
 * étaient découpées en cases d'un chiffre, avec les « ² », les « + » et les
 * « − » déjà imprimés entre elles : on remplissait des trous dans une écriture
 * qu'on n'avait jamais eu à produire. Elles n'ont plus qu'UNE case, et c'est
 * la LIGNE ENTIÈRE qui s'y écrit — carrés compris.
 */
const EXPR = (attendus, aide) => ({ champ: attendus[0], attendus, aide, expression: true });

export function etapesCalcul(t, chercher) {
    const { hypo, cathetes } = cotesDe(t);
    const [c1, c2] = cathetes;
    const T = (texte) => ({ texte });
    const C = (champ, aide) => ({ champ, aide });

    if (!chercher || chercher === hypo.nom) {
        const carre = c1.longueur ** 2 + c2.longueur ** 2;
        return {
            cherche: hypo.nom, resultat: hypo.longueur, carre,
            egalite: `${hypo.nom}² = ${c1.nom}² + ${c2.nom}²`,
            lignes: [
                { morceaux: [T(`${hypo.nom}² = ${c1.nom}² + ${c2.nom}²`)] },
                { morceaux: [
                    T(`${hypo.nom}² = `),
                    EXPR([`${c1.longueur}² + ${c2.longueur}²`, `${c2.longueur}² + ${c1.longueur}²`],
                        `Remplace les lettres par les mesures, et garde les carrés : `
                        + `${c1.nom} mesure ${c1.longueur} cm, ${c2.nom} mesure ${c2.longueur} cm. `
                        + `Cela s'écrit ${c1.longueur}² + ${c2.longueur}².`)
                ] },
                { morceaux: [
                    T(`${hypo.nom}² = `),
                    EXPR([`${c1.longueur ** 2} + ${c2.longueur ** 2}`, `${c2.longueur ** 2} + ${c1.longueur ** 2}`],
                        `Calcule chaque carré : ${c1.longueur}² c'est ${c1.longueur} × ${c1.longueur}, `
                        + `pas ${c1.longueur} × 2. Il n'y a plus de petit deux sur cette ligne.`)
                ] },
                { morceaux: [
                    T(`${hypo.nom}² = `),
                    C(carre, `${c1.longueur ** 2} + ${c2.longueur ** 2}, c'est la somme des deux carrés.`)
                ] },
                { morceaux: [
                    T(`${hypo.nom} = `), { racine: carre }, T(' = '),
                    C(hypo.longueur, `Cherche le nombre qui, multiplié par lui-même, donne ${carre}.`),
                    T(' cm')
                ] }
            ]
        };
    }
    const garde = cathetes.find(x => x.nom !== chercher);
    const perdu = cathetes.find(x => x.nom === chercher);
    const carre = hypo.longueur ** 2 - garde.longueur ** 2;
    return {
        cherche: perdu.nom, resultat: perdu.longueur, carre,
        egalite: `${hypo.nom}² = ${perdu.nom}² + ${garde.nom}²`,
        lignes: [
            { morceaux: [T(`${hypo.nom}² = ${perdu.nom}² + ${garde.nom}²`)] },
            // On RETOURNE l'égalité avant de chiffrer : c'est l'étape qu'on
            // saute, et c'est celle où l'on additionne au lieu de soustraire.
            { morceaux: [T(`${perdu.nom}² = ${hypo.nom}² − ${garde.nom}²`)] },
            { morceaux: [
                T(`${perdu.nom}² = `),
                EXPR([`${hypo.longueur}² − ${garde.longueur}²`],
                    `Remplace les lettres par les mesures, et garde les carrés : `
                    + `${hypo.nom} est l'hypoténuse et mesure ${hypo.longueur} cm, ${garde.nom} mesure `
                    + `${garde.longueur} cm. Cela s'écrit ${hypo.longueur}² − ${garde.longueur}². `
                    + `L'ordre compte : on SOUSTRAIT.`)
            ] },
            { morceaux: [
                T(`${perdu.nom}² = `),
                EXPR([`${hypo.longueur ** 2} − ${garde.longueur ** 2}`],
                    `Calcule chaque carré : ${hypo.longueur}² c'est ${hypo.longueur} × ${hypo.longueur}, `
                    + `et ${garde.longueur}² c'est ${garde.longueur} × ${garde.longueur}. `
                    + `Il n'y a plus de petit deux sur cette ligne.`)
            ] },
            { morceaux: [
                T(`${perdu.nom}² = `),
                C(carre, `${hypo.longueur ** 2} − ${garde.longueur ** 2} : ici on SOUSTRAIT, le côté cherché est plus court que l'hypoténuse.`)
            ] },
            { morceaux: [
                T(`${perdu.nom} = `), { racine: carre }, T(' = '),
                C(perdu.longueur, `Cherche le nombre qui, multiplié par lui-même, donne ${carre}.`),
                T(' cm')
            ] }
        ]
    };
}

/** Les groupes de la phrase, mélangés — jamais dans l'ordre par accident. */
export function groupesMelanges(rng) {
    const bon = THEOREME.groupes;
    for (let essai = 0; essai < 20; essai++) {
        const m = rng.shuffle(bon);
        if (m.some((g, i) => g !== bon[i])) return m;
    }
    return [...bon].reverse();
}

/** La phrase proposée est-elle la bonne — et sinon, où est la première faute ? */
export function verifierPhrase(proposition) {
    const bon = THEOREME.groupes;
    const premierFaux = bon.findIndex((g, i) => proposition[i] !== g);
    return {
        juste: premierFaux === -1 && proposition.length === bon.length,
        premierFaux: premierFaux === -1 ? null : premierFaux
    };
}

/**
 * LA RÉDACTION EST TOUJOURS LA MÊME. Rémy : « la rédaction doit être toujours
 * la même : Je sais que : ABC est un triangle rectangle en A / Or : D'après le
 * théorème de Pythagore ». Trois amorces, dans cet ordre, à l'écran comme sur
 * la feuille de correction — c'est le squelette qu'on veut voir revenir chez
 * l'élève, et il ne l'apprendra pas s'il change de forme d'un exercice à
 * l'autre.
 */
export const AMORCES = { sais: 'Je sais que :', or: 'Or :', donc: 'Donc :' };

/** Les données de l'énoncé : les deux longueurs connues. */
export function donneesDe(t, chercher) {
    const { hypo, cathetes } = cotesDe(t);
    const connus = chercher && chercher !== hypo.nom
        ? [hypo, cathetes.find(x => x.nom !== chercher)]
        : cathetes;
    return connus.map(c => `${c.nom} = ${c.longueur} cm`).join(' et ');
}

/** « EFG est un triangle rectangle en E, avec EF = 8 cm et EG = 15 cm. » */
export function ceQueJeSais(t, chercher) {
    return `${t.nom} est un triangle rectangle en ${t.sommets[t.angleDroit]}, `
        + `avec ${donneesDe(t, chercher)}.`;
}

/** Le texte d'une ligne de calcul, champs remplis — pour la correction. */
export function ligneEnTexte(ligne) {
    return ligne.morceaux.map(m => {
        if (m.texte !== undefined) return m.texte;
        if (m.racine !== undefined) return `√${m.racine}`;
        return String(m.champ);
    }).join('');
}

/**
 * La rédaction complète, celle du cahier — pour l'écran, où c'est la RÉDACTION
 * qu'on apprend et qu'on note.
 */
export function redactionComplete(t, chercher) {
    const calc = etapesCalcul(t, chercher);
    return [
        `${AMORCES.sais} ${ceQueJeSais(t, chercher)}`,
        // LE « OR » NOMME LA PROPRIÉTÉ, IL NE LA RÉCITE PAS. Rémy : « pour le
        // Or dans la rédaction complète, enlève "si un triangle est
        // rectangle…". Écris juste : Or : d'après le théorème de Pythagore. »
        // Le « Je sais que » vient de dire que le triangle est rectangle : la
        // condition du théorème est déjà posée, et la répéter dans le « Or »
        // donne une ligne de trois lignes que personne n'écrit au tableau.
        `${AMORCES.or} d'après le théorème de Pythagore`,
        `${AMORCES.donc} ${calc.lignes.map(ligneEnTexte).join(' ; ')}.`
    ];
}

/**
 * LA CORRECTION IMPRIMÉE : RIEN QUE LES CALCULS, UNE ÉTAPE PAR LIGNE.
 *
 * Rémy : « la correction du théorème de Pythagore n'est pas bonne. Ne récite
 * pas le théorème, fais les calculs détaillés. » La feuille de solutions
 * posait la rédaction du cahier telle quelle : deux lignes de texte — dont
 * une qui ne fait que renommer le théorème — puis les cinq étapes du calcul
 * écrasées sur une seule ligne, séparées par des points-virgules. On y
 * cherchait le passage de 7² + 24² à 49 + 576 à la loupe.
 *
 * Le corrigé sert à comparer SON calcul à celui du professeur : ce sont donc
 * les étapes qu'il doit montrer, l'une sous l'autre, alignées sur leur signe
 * « = » comme au tableau. L'énoncé est écrit deux centimètres plus haut sur la
 * même feuille : le redire n'apprend rien. Et le théorème, on ne le récite pas
 * dans un corrigé — on l'applique.
 */
export function correctionPapier(t, chercher) {
    return etapesCalcul(t, chercher).lignes.map(ligneEnTexte);
}

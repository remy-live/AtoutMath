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

import { marchesCochees, marcheAuRang, zoneDeMarche } from './progression.js';
import {
    etatDepart, etatDeMarche, apresReponse, aideSelonEtat, escalierParMarche,
    zonesEcrites, zonesALaLongueur, zoneDuRang, modeZone, plafonnerClavier, filetPropre, avecLaFriseDe
} from './aide.js';
import { makeRng } from './ids.js';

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
    // AVANT TOUT, LE VOIR. Rémy : « tu peux l'améliorer et l'intégrer en
    // marche pour Pythagore où on doit remplir les deux petits carrés »
    // (remarque 154, sa page « Pythagore à liquide »). L'eau du carré de
    // l'hypoténuse remplit exactement les deux autres : c'est la découverte,
    // et la phrase du cours (marche 2) n'en sera que la mise en mots. Son
    // identifiant est 0 pour que les six autres gardent leur numéro — Rémy
    // parle de « la marche 4 et 6 ».
    { id: 0, cle: 'liquide', label: 'Remplir les deux petits carrés', consigne: 'Tourne la figure pour que l’eau du grand carré remplisse les deux petits.' },
    // LE PARI, remarque 156. Rémy, devant la marche de l'eau : « là c'est cool
    // mais un peu con con ». L'élève retournait la figure et regardait. Ici le
    // triangle n'est droit qu'une fois sur deux, et l'élève PARIE avant de
    // verser : pile, il en manquera, il en restera. Seul l'angle droit tombe
    // juste — la réciproque, vue avant d'être dite. Identifiant 10, hors de la
    // suite 1 à 6, que le jeu compare (« niveau.id >= 4 » : les marches à
    // calcul) ; il ne passe jamais par ces comparaisons (pythagore_theoreme.js).
    { id: 10, cle: 'pari', label: 'Parier, puis verser', consigne: 'Avant de verser : que va faire l’eau du grand carré ?' },
    { id: 1, cle: 'hypotenuse', label: 'Montrer l\'hypoténuse', consigne: 'Clique le côté qui est l\'hypoténuse.' },
    { id: 2, cle: 'phrase', label: 'La phrase du théorème', consigne: 'Remets le théorème dans l\'ordre.' },
    { id: 3, cle: 'egalite', label: 'Écrire l\'égalité', consigne: 'Écris l\'égalité de Pythagore pour ce triangle.' },
    { id: 4, cle: 'hypo-calcul', label: 'Calculer l\'hypoténuse', consigne: 'Calcule la longueur de l\'hypoténuse, étape par étape.' },
    { id: 5, cle: 'cote-calcul', label: 'Calculer un côté', consigne: 'Calcule le côté demandé : cette fois, on soustrait.' },
    { id: 6, cle: 'redaction', label: 'Rédiger en entier', consigne: 'Rédige : Je sais que, Or, Donc — avec le calcul.' }
];

// UN NIVEAU INCONNU REPART DE LA MARCHE 1, pas de la 0 : `Number(null)` et
// `Number('')` valent 0, et un réglage absent ne doit pas devenir la marche
// facultative de l'eau.
export const niveauDe = (n) => {
    const k = n === null || n === undefined || String(n).trim() === '' ? NaN : Number(n);
    return NIVEAUX.find(x => x.id === k) || NIVEAUX.find(x => x.id === 1);
};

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
    // FACULTATIVE : décochée tant qu'on ne la coche pas — les séances déjà
    // prêtes ne changent pas (core/progression.js, `marchesParDefaut`).
    { id: '0', nom: '0. Remplir les deux petits carrés', apercu: consigneDe(0), facultative: true },
    { id: '10', nom: '0 bis. Parier, puis verser', apercu: consigneDe(10), facultative: true },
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
const EXPR = (attendus, aide, leurres = []) =>
    ({ champ: attendus[0], attendus, aide, expression: true, leurres });

/**
 * LES LEURRES D'UNE LIGNE, rangés du plus instructif au moins — remarque 148.
 *
 * Rémy : « comment mettre sur le début du qcm puis clavier ? » Dans les
 * marches 3, 4 et 5, chaque ligne se CHOISIT d'abord parmi deux, puis parmi
 * quatre, avant de se taper. À deux propositions, il ne reste que le premier
 * leurre : il doit donc être L'erreur de la ligne, celle qu'on voit au tableau
 * — le petit deux perdu, le carré pris pour un double, la racine oubliée.
 * Chaque leurre porte ce qu'on dit à l'élève qui le choisit : une phrase sur
 * SON erreur, pas « faux ».
 *
 * Ils vivent ICI, à côté de la bonne réponse qu'ils imitent : une liste écrite
 * dans le jeu finirait par ne plus suivre le calcul.
 */
const L = (texte, message) => ({ texte: String(texte), message });

/** Un nombre écrit à la française : « 144,5 », jamais « 144.5 ». */
const enFrancais = (x) => String(Math.round(x * 100) / 100).replace('.', ',');

/**
 * L'ADDITION SANS RETENUE : 36 + 64 donne 90 au lieu de 100. C'est l'erreur
 * de calcul d'une somme de carrés ; `null` quand il n'y a pas de retenue —
 * le leurre serait alors la bonne réponse.
 */
export function sansRetenue(x, y) {
    let a = Math.abs(Math.round(x)), b = Math.abs(Math.round(y)), r = 0, rang = 1;
    while (a > 0 || b > 0) {
        r += ((a % 10 + b % 10) % 10) * rang;
        a = Math.floor(a / 10); b = Math.floor(b / 10); rang *= 10;
    }
    return r === x + y ? null : r;
}

/** Les leurres de la dernière ligne : « BC = √289 = ? ». */
const leurresRacine = (carre, longueur) => [
    L(enFrancais(carre / 2), `La racine carrée n'est pas la moitié : cherche le nombre qui, `
        + `multiplié par LUI-MÊME, donne ${carre}.`),
    L(carre, `${carre}, c'est le CARRÉ de la longueur. Il reste la dernière marche : la racine carrée.`),
    L(longueur + 1, `${longueur + 1} × ${longueur + 1} = ${(longueur + 1) ** 2}, pas ${carre}.`)
];

export function etapesCalcul(t, chercher) {
    const { hypo, cathetes } = cotesDe(t);
    const [c1, c2] = cathetes;
    const T = (texte) => ({ texte });
    const C = (champ, aide, leurres = []) => ({ champ, aide, leurres });

    if (!chercher || chercher === hypo.nom) {
        const carre = c1.longueur ** 2 + c2.longueur ** 2;
        const [a, b] = [c1.longueur, c2.longueur];
        const garderCarres = 'Garde les petits deux : ce sont les CARRÉS des longueurs qui s\'ajoutent.';
        return {
            cherche: hypo.nom, resultat: hypo.longueur, carre,
            egalite: `${hypo.nom}² = ${c1.nom}² + ${c2.nom}²`,
            lignes: [
                { morceaux: [T(`${hypo.nom}² = ${c1.nom}² + ${c2.nom}²`)] },
                { morceaux: [
                    T(`${hypo.nom}² = `),
                    EXPR([`${a}² + ${b}²`, `${b}² + ${a}²`],
                        `Remplace les lettres par les mesures, et garde les carrés : `
                        + `${c1.nom} mesure ${a} cm, ${c2.nom} mesure ${b} cm. `
                        + `Cela s'écrit ${a}² + ${b}².`,
                        [
                            L(`${a} + ${b}`, garderCarres),
                            L(`(${a} + ${b})²`, 'Ce n\'est pas le carré de la somme : c\'est la somme des deux carrés.'),
                            L(`${Math.max(a, b)}² − ${Math.min(a, b)}²`, `On cherche l'hypoténuse : on ADDITIONNE les deux carrés.`)
                        ])
                ] },
                { morceaux: [
                    T(`${hypo.nom}² = `),
                    EXPR([`${a ** 2} + ${b ** 2}`, `${b ** 2} + ${a ** 2}`],
                        `Calcule chaque carré : ${a}² c'est ${a} × ${a}, `
                        + `pas ${a} × 2. Il n'y a plus de petit deux sur cette ligne.`,
                        [
                            L(`${2 * a} + ${2 * b}`, `${a}², c'est ${a} × ${a}, pas ${a} × 2.`),
                            L(`${a} + ${b}`, `Les carrés ont disparu : ${a}² vaut ${a} × ${a}.`),
                            L(`${2 * a} + ${b ** 2}`, `${a}², c'est ${a} × ${a}, pas ${a} × 2.`)
                        ])
                ] },
                { morceaux: [
                    T(`${hypo.nom}² = `),
                    C(carre, `${a ** 2} + ${b ** 2}, c'est la somme des deux carrés.`, [
                        L(Math.abs(b ** 2 - a ** 2), 'C\'est une addition : ici les deux carrés s\'AJOUTENT.'),
                        L(sansRetenue(a ** 2, b ** 2) ?? carre - 10, `Refais l'addition ${a ** 2} + ${b ** 2} en posant les retenues.`),
                        L(carre + 10, `Refais l'addition ${a ** 2} + ${b ** 2} en posant les retenues.`)
                    ])
                ] },
                { morceaux: [
                    T(`${hypo.nom} = `), { racine: carre }, T(' = '),
                    C(hypo.longueur, `Cherche le nombre qui, multiplié par lui-même, donne ${carre}.`,
                        leurresRacine(carre, hypo.longueur)),
                    T(' cm')
                ] }
            ]
        };
    }
    const garde = cathetes.find(x => x.nom !== chercher);
    const perdu = cathetes.find(x => x.nom === chercher);
    const carre = hypo.longueur ** 2 - garde.longueur ** 2;
    const [h, g] = [hypo.longueur, garde.longueur];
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
                EXPR([`${h}² − ${g}²`],
                    `Remplace les lettres par les mesures, et garde les carrés : `
                    + `${hypo.nom} est l'hypoténuse et mesure ${h} cm, ${garde.nom} mesure `
                    + `${g} cm. Cela s'écrit ${h}² − ${g}². `
                    + `L'ordre compte : on SOUSTRAIT.`,
                    [
                        L(`${h}² + ${g}²`, `On cherche un côté de l'angle droit : on SOUSTRAIT le carré `
                            + `connu de celui de l'hypoténuse.`),
                        L(`${g}² − ${h}²`, `L'hypoténuse d'abord : c'est son carré, le plus grand, dont on retire l'autre.`),
                        L(`${h} − ${g}`, 'Garde les petits deux : ce sont les CARRÉS des longueurs.')
                    ])
            ] },
            { morceaux: [
                T(`${perdu.nom}² = `),
                EXPR([`${h ** 2} − ${g ** 2}`],
                    `Calcule chaque carré : ${h}² c'est ${h} × ${h}, `
                    + `et ${g}² c'est ${g} × ${g}. `
                    + `Il n'y a plus de petit deux sur cette ligne.`,
                    [
                        L(`${2 * h} − ${2 * g}`, `${h}², c'est ${h} × ${h}, pas ${h} × 2.`),
                        L(`${h} − ${g}`, `Les carrés ont disparu : ${h}² vaut ${h} × ${h}.`),
                        L(`${2 * h} − ${g ** 2}`, `${h}², c'est ${h} × ${h}, pas ${h} × 2.`)
                    ])
            ] },
            { morceaux: [
                T(`${perdu.nom}² = `),
                C(carre, `${h ** 2} − ${g ** 2} : ici on SOUSTRAIT, le côté cherché est plus court que l'hypoténuse.`, [
                    L(h ** 2 + g ** 2, 'C\'est une soustraction : on RETIRE le carré connu de celui de l\'hypoténuse.'),
                    L(carre + 10, `Refais la soustraction ${h ** 2} − ${g ** 2} en posant les retenues.`),
                    L(carre - 10, `Refais la soustraction ${h ** 2} − ${g ** 2} en posant les retenues.`)
                ])
            ] },
            { morceaux: [
                T(`${perdu.nom} = `), { racine: carre }, T(' = '),
                C(perdu.longueur, `Cherche le nombre qui, multiplié par lui-même, donne ${carre}.`,
                    leurresRacine(carre, perdu.longueur)),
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

// ── QCM À 2, PUIS À 4, PUIS LE PAVÉ — marches 3, 4 et 5 (remarque 148) ──────
//
// Rémy : « comment mettre sur le début du qcm puis clavier ? » Pythagore
// n'avait pas de QCM : chaque marche avait son geste, et le réglage « L'aide »
// des autres exercices n'y paraissait pas. À la question « où ? », il a choisi
// les marches 3, 4 et 5 — l'égalité et chaque ligne du calcul —, d'abord parmi
// deux, puis parmi quatre, puis au pavé, l'escalier repartant à chaque marche.
// Les marches 1 et 2 sont déjà des choix ; la 6 est la rédaction : elle se tape.

/** Les marches où l'on choisit avant de taper. */
export const MARCHES_A_QCM = new Set([3, 4, 5]);

/** Les crans du réglage, ceux des autres exercices (`core/aide.js`). */
export const CRANS_QCM = ['deux', 'propositions', 'progressive', 'clavier'];

/**
 * LE CRAN CHOISI. C'est `aide`, le réglage commun (remarque 149 : « le même
 * bloc » qu'ailleurs). La v1381 l'appelait `qcm`, dans un menu à part : un
 * parcours réglé ce jour-là se relit sans rien perdre.
 */
export const cranDe = (params = {}) => (CRANS_QCM.includes(params.aide) ? params.aide
    : CRANS_QCM.includes(params.qcm) ? params.qcm : 'progressive');


/**
 * LES PROPOSITIONS D'UNE CASE DE LA RÉDACTION : la bonne en tête, puis ses
 * leurres dans l'ordre où l'auteur les a rangés. On écarte ce qui ne peut pas
 * en être : un leurre qui s'écrit comme la bonne réponse (36 + 64 n'a pas de
 * retenue à oublier dans 90 + 10…), un doublon, une longueur nulle ou négative
 * (9 − 10 dans le triangle 3, 4, 5). Il en faut trois : un nombre manquant se
 * comble par ses voisins, qui disent au moins « refais le calcul ».
 */
export function propositionsDuChamp(m) {
    const bonne = m.expression ? m.attendus[0] : String(m.champ);
    const vus = new Set((m.attendus || [bonne]).map(normaliserEcriture));
    const liste = [{ texte: bonne, juste: true }];
    const garder = (l) => {
        const cle = normaliserEcriture(l.texte);
        if (vus.has(cle)) return;
        if (!m.expression && !(Number(cle.replace(',', '.')) > 0)) return;
        vus.add(cle);
        liste.push({ texte: l.texte, message: l.message || m.aide, juste: false });
    };
    (m.leurres || []).forEach(garder);
    for (let k = 1; liste.length < 4 && !m.expression && k < 20; k++) {
        garder({ texte: String(m.champ + k) });
        if (liste.length < 4) garder({ texte: String(m.champ - k) });
    }
    return liste;
}

/**
 * LES PROPOSITIONS DE L'ÉGALITÉ, marche 3. À deux, le leurre est l'erreur du
 * chapitre : le carré seul n'est pas celui de l'hypoténuse.
 */
export function propositionsEgalite(t) {
    const e = egaliteDe(t);
    const { sommetDroit } = cotesDe(t);
    const [a, b] = e.droits;
    const h = e.gauche;
    return [
        { texte: e.texte, juste: true },
        { texte: `${a}² = ${h}² + ${b}²`, juste: false,
            message: `Le carré tout seul est celui de l'HYPOTÉNUSE — le côté en face de l'angle `
                + `droit ${sommetDroit} : c'est [${h}].` },
        { texte: `${h} = ${a} + ${b}`, juste: false,
            message: 'Ce sont les CARRÉS des longueurs qui s\'ajoutent : chaque côté porte son petit deux.' },
        { texte: `${h}² = ${a}² − ${b}²`, juste: false,
            message: 'Les carrés des deux côtés de l\'angle droit s\'ADDITIONNENT.' }
    ];
}

/**
 * GARDER `n` PROPOSITIONS : la bonne et les `n − 1` premiers leurres, puis
 * mélanger — sans quoi la bonne serait toujours la première.
 */
export function choixParmi(liste, n, rng) {
    const gardes = liste.slice(0, Math.max(2, n));
    return rng && typeof rng.shuffle === 'function' ? rng.shuffle(gardes) : gardes;
}

/**
 * L'ÉGALITÉ TAPÉE AU PAVÉ, marche 3, dernier palier. Le pavé porte les trois
 * lettres du triangle, « ² », « = » et « + ».
 *
 * Ce qui se vaut est accepté : les espaces, « AB » ou « BA » (c'est le même
 * segment), les deux carrés de droite dans un ordre ou dans l'autre, et les
 * deux membres de part et d'autre du « = » (« AB² + AC² = BC² » est la même
 * égalité). Ce qui est refusé dit POURQUOI, dans l'ordre où l'on se trompe :
 * la forme, les carrés, les noms, puis la place de l'hypoténuse.
 */
export function lireEgaliteTapee(t, texte) {
    const n = normaliserEcriture(String(texte ?? '').toUpperCase());
    const forme = 'Un carré seul d\'un côté du « = », la somme des deux autres carrés de l\'autre.';
    const membres = n.split('=');
    if (membres.length !== 2 || !membres[0] || !membres[1]) {
        return { juste: false, message: 'Une égalité a deux membres, de part et d\'autre d\'un seul « = ». ' + forme };
    }
    if (n.includes('−')) {
        return { juste: false, message: 'Les carrés des deux côtés de l\'angle droit s\'ADDITIONNENT.' };
    }
    const [g, d] = membres;
    const seul = g.includes('+') ? d : g;
    const somme = g.includes('+') ? g : d;
    const termes = somme.split('+');
    if (seul.includes('+') || termes.length !== 2) return { juste: false, message: forme };
    const tous = [seul, ...termes];
    if (tous.some(x => !x.endsWith('²'))) {
        return { juste: false, message: 'Ce sont les CARRÉS des longueurs : chaque nom de côté porte son petit deux.' };
    }
    // LE NOM OFFICIEL DU CÔTÉ, quel que soit l'ordre des lettres tapées.
    const { hypo, cathetes } = cotesDe(t);
    const officiels = [hypo.nom, cathetes[0].nom, cathetes[1].nom];
    const trie = (s) => s.split('').sort().join('');
    const noms = tous.map(x => officiels.find(o => trie(o) === trie(x.slice(0, -1))));
    if (noms.some(x => !x)) {
        return { juste: false, message: `Un côté se nomme par deux sommets du triangle ${t.nom} : `
            + `${officiels.join(', ')}.` };
    }
    return verifierEgalite(t, noms[0], noms[1], noms[2]);
}

/** Les marches du panneau, pour savoir dans laquelle tombe une question. */
const PARAM_MARCHES = { type: 'marches', marches: MARCHES_PYTHAGORE, ancien: ANCIEN_PYTHAGORE };

/**
 * L'ESCALIER DE PYTHAGORE : quelle forme pour la question `rang` ?
 *
 * C'est celui de tous les exercices (`core/aide.js`), avec ses règles : en
 * « progressive », il monte avec les réussites du PREMIER COUP (une réussite
 * après une erreur n'est ni une preuve ni un échec) ; il repart de deux
 * propositions au début de chaque marche de trois questions ou plus, et se
 * règle sur sa longueur ; en évaluation, il ne s'adapte pas — le calendrier
 * est le même pour tous. Une marche plus courte garde l'escalier où il en
 * était : six marches de deux questions ne resteraient sinon qu'en QCM.
 *
 * Il ne voit QUE les marches 3, 4 et 5 : les autres n'y montent ni n'y
 * descendent.
 *
 * @param {Object} params  les réglages de l'étape (`qcm`, `marches`…)
 * @param {number} total   le nombre de questions
 * @param {{evaluation?: boolean}} [o]
 */
export function escalierPythagore(params = {}, total = 10, o = {}) {
    const reglage = { aide: cranDe(params), clavier: params.clavier };
    let etat = etatDepart();
    let enCours = false;
    let crans = 0;
    return {
        /** `{ propositions: 2|3|4|null, clavier }`, ou `null` hors des marches 3 à 5. */
        forme(rang) {
            enCours = false;
            if (!MARCHES_A_QCM.has(niveauPour(params, rang, total).id)) return null;
            const marche = zoneDeMarche(PARAM_MARCHES, params, rang, total);
            enCours = true;
            // LA FRISE DESSINÉE (« Je définis ») DE CETTE MARCHE-CI : la sienne
            // si on l'a retouchée, sinon la frise commune (remarque 157, voir
            // `friseDeLaMarche`). Elle a été écrite sur la longueur d'une
            // marche à QCM (remarque 149), et se pose ici à ses proportions.
            const frise = zonesEcrites(avecLaFriseDe(params, marche ? marche.id : null));
            let f;
            if (frise) {
                // « JE DÉFINIS » : la frise d'UNE marche, posée sur celle-ci à
                // ses proportions. Une seule marche cochée : l'exercice est la
                // marche. Le professeur a décidé ; seul le FILET coché sous la
                // zone (remarque 152) peut faire descendre l'élève qui galère —
                // jamais en évaluation, et il repart de la frise à chaque marche.
                if (marche && marche.de === rang && etat.filet) etat = { ...etat, filet: null };
                const n = marche ? marche.n : Math.max(1, Math.round(Number(total)) || 1);
                const ici = marche ? rang - marche.de + 1 : rang;
                const zone = zoneDuRang(zonesALaLongueur(frise, n), ici).zone;
                const echelle = [zone.mode, ...filetPropre(zone.filet, zone.mode)];
                crans = echelle.length - 1;
                const bas = o.evaluation || !etat.filet ? 0 : Math.min(crans, etat.filet.bas);
                const m = modeZone(echelle[bas]);
                f = plafonnerClavier(m.clavier ? { propositions: 4, clavier: true }
                    : { propositions: m.propositions, clavier: false }, reglage);
            } else {
                if (escalierParMarche(reglage, marche) && marche.de === rang) etat = etatDeMarche(marche.n);
                f = aideSelonEtat(reglage, o.evaluation ? null : etat, rang, total, marche);
            }
            if (f.clavier) return { propositions: null, clavier: true };
            // « Toutes » vaut quatre ici : chaque ligne en a quatre, pas plus.
            const p = Number(f.propositions);
            return { propositions: p >= 2 && p <= 4 ? p : 4, clavier: false };
        },
        /** La question est close : juste du premier coup, ou après une erreur. */
        apres(duPremierCoup) {
            if (!enCours) return;
            enCours = false;
            etat = apresReponse(etat, { reussi: true, duPremierCoup: !!duPremierCoup, crans });
        },
        get etat() { return etat; }
    };
}

/**
 * L'APERÇU DU PANNEAU — remarque 149. La bulle au-dessus de la frise montre
 * « la vraie question » ; elle la tirait du générateur de l'exercice, qui est
 * pour Pythagore celui de la FEUILLE et ne pose que « Calcule BC » : on aurait
 * vu un QCM de nombres, jamais l'égalité ni une ligne de la rédaction. On
 * montre donc l'écran du jeu, sur un triangle fixe — l'égalité à choisir si la
 * première marche à QCM cochée est la 3, sinon la première ligne du calcul.
 *
 * @param {{propositions:number|null, clavier:boolean}} p  le palier de la zone
 * @param {Object} params  les réglages du panneau (`marches`)
 * @returns {{texte:string, choix:string[]}}
 */
export function apercuAidePythagore(p = {}, params = {}) {
    const t = { nom: 'ABC', sommets: ['A', 'B', 'C'], triplet: [6, 8, 10], angleDroit: 0, orientation: 0 };
    const rng = makeRng('apercu-pythagore');
    const n = p.clavier ? 0 : Math.max(2, Math.min(4, Number(p.propositions) || 4));
    const marche = marchesPythagore(params).map(m => Number(m.id)).find(id => MARCHES_A_QCM.has(id)) || 4;
    if (marche === 3) {
        return {
            // UNE LIGNE, PAS DEUX : la bulle a une hauteur réservée au-dessus de
            // la frise, et deux lignes plus le pavé dessiné la faisaient
            // déborder sur la frise (photo de la sonde, à 390 px).
            texte: `${t.nom} rectangle en ${t.sommets[t.angleDroit]}. L'égalité ?`,
            choix: n ? choixParmi(propositionsEgalite(t), n, rng).map(c => c.texte) : []
        };
    }
    const chercher = marche === 5 ? cotesDe(t).cathetes[0].nom : null;
    const calc = etapesCalcul(t, chercher);
    const ligne = calc.lignes.find(l => l.morceaux.some(m => m.champ !== undefined));
    const m = ligne.morceaux.find(x => x.champ !== undefined);
    const debut = ligne.morceaux.filter(x => x.texte !== undefined).map(x => x.texte).join('');
    return {
        texte: `${donneesDe(t, chercher).replace(' et ', ', ')}. ${debut}…`,
        choix: n ? choixParmi(propositionsDuChamp(m), n, rng).map(c => c.texte) : []
    };
}

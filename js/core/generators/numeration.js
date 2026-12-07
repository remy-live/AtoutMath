// Générateurs du chapitre « Nombres entiers et décimaux » (6ᵉ).
//
// Construits à partir de la fiche de cours : rang des chiffres, parties
// entière et décimale, zéros inutiles, décomposition, conversions de rang,
// écriture en lettres, ordre de grandeur, numération égyptienne.
//
// Comme partout, les distracteurs sont typés : sur ce chapitre les erreurs
// sont très stéréotypées (confondre dizaines et dixièmes, compter les rangs
// depuis la gauche, supprimer un zéro significatif), et les nommer vaut mieux
// que de signaler « faux ».

import { makeItem, finalizeChoices } from '../items.js';
import {
    spellInteger, spellDecimalRank, valueOfRank,
    digitAtRank, RANK_NAMES, formatFr, stripUselessZeros
} from '../numberWords.js';
import { egyptianSvg, figure } from '../figures.js';

// --- Outils communs ---------------------------------------------------------

/** Décimal aléatoire dont on maîtrise exactement les chiffres. */
function randomDecimal(rng, { intDigits = 4, decDigits = 2 } = {}) {
    const intPart = rng.int(10 ** (intDigits - 1), 10 ** intDigits - 1);
    const decPart = decDigits > 0 ? rng.int(1, 10 ** decDigits - 1) : 0;
    const value = Number(`${intPart}.${String(decPart).padStart(decDigits, '0')}`);
    return { value, intPart, decPart };
}

// --- 1. Chiffre d'un rang ---------------------------------------------------

const RANKS_DECIMAL = [-1, -2, -3];

/**
 * LA TAILLE DES NOMBRES, ET POURQUOI LES GRANDS N'ONT PAS DE DÉCIMALES.
 *
 * RÉMY, premier bloc de sa progression de sixième : les grands nombres vont
 * « jusqu'aux centaines de milliards ». L'exercice tirait quatre chiffres —
 * 9 999 au plus —, soit le quart de son chapitre.
 *
 * ET LA PARTIE DÉCIMALE DISPARAÎT AU-DELÀ DES MILLIERS. Deux raisons, et la
 * seconde est un défaut qui ne se voit pas :
 *
 *   · le chapitre des grands nombres est celui des ENTIERS ; les décimaux
 *     arrivent plus tard, et mêler les deux ferait du rang un terrain glissant
 *     là où l'on veut d'abord qu'il soit solide ;
 *   · douze chiffres entiers et trois décimales font QUINZE chiffres
 *     significatifs, c'est-à-dire la limite même du nombre à virgule flottante
 *     de JavaScript. `digitAtRank` lit `value.toFixed(6)` : au-delà, il
 *     rendrait des chiffres inventés, et l'exercice compterait faux un élève
 *     qui a raison. Les tailles au-dessus des milliers n'ont donc PAS de
 *     décimales, et ce n'est pas un choix de confort.
 */
const TAILLES = {
    milliers: { label: 'Jusqu\'à 9 999', chiffres: 4, decimales: true },
    millions: { label: 'Jusqu\'aux centaines de millions', chiffres: 9, decimales: false },
    milliards: { label: 'Jusqu\'aux centaines de milliards', chiffres: 12, decimales: false }
};

const rangsEntiers = (chiffres) => Array.from({ length: chiffres }, (_, i) => i);

/**
 * LE TABLEAU DE NUMÉRATION, À LA DEMANDE.
 *
 * Rémy, en revue de la Chasse au Chiffre : « pour cet exercice, on pourrait
 * proposer un bouton pour afficher un tableau de numération pour placer son
 * nombre ».
 *
 * IL EST VIDE, ET C'EST TOUT L'INTÉRÊT — mais il SE REMPLIT. Un tableau où le
 * nombre serait DÉJÀ posé donnerait la réponse à lire dans une case :
 * l'exercice n'existerait plus. Un tableau que l'élève remplit lui-même est
 * tout le contraire — c'est le geste même du chapitre, et s'il place les
 * chiffres dans les bonnes colonnes, il a fait le travail qu'on lui demande.
 *
 * RÉMY, DEVANT CE TABLEAU : « dans cet exercice, on ne peut mettre le
 * nombre ». Il avait raison, et le reproche était d'autant plus juste que la
 * phrase sous le tableau dit « POSE TON NOMBRE : un chiffre par colonne » —
 * une consigne qui commande un geste que l'écran ne permettait pas. J'avais
 * lu « vide » comme « non modifiable », ce qui n'était ni ce qu'il demandait
 * (« un tableau de numération POUR PLACER SON NOMBRE ») ni ce que la phrase
 * promettait. Chaque colonne porte donc une case d'un seul chiffre.
 *
 * ET CE N'EST PAS UN INDICE : il ne dit rien de la question, il n'écrit rien
 * tout seul, et placer correctement les chiffres EST la compétence évaluée.
 * Comme la calculatrice ailleurs, il ne coûte rien à la note.
 *
 * LA VIRGULE EST UNE FRONTIÈRE, PAS UNE COLONNE. Elle est dessinée sur le bord
 * entre unités et dixièmes, comme dans le jeu du glissement (js/games/
 * virgule.js) : les deux exercices du chapitre disent alors la même chose du
 * même objet, et l'élève qui passe de l'un à l'autre reconnaît son tableau.
 *
 * ET LES DEUX CÔTÉS NE SE RESSEMBLENT PAS. La partie décimale est teintée :
 * c'est exactement la confusion du chapitre — dizaines contre dixièmes — et
 * une couleur dit d'un coup d'œil de quel côté de la virgule on regarde.
 */
const COLONNES_TABLEAU = [
    { court: 'milliers', dec: false },
    { court: 'centaines', dec: false },
    { court: 'dizaines', dec: false },
    { court: 'unités', dec: false },
    { court: 'dixièmes', dec: true },
    { court: 'centièmes', dec: true },
    { court: 'millièmes', dec: true }
];

const TABLEAU_HTML = `<div class="tn-cadre"><table class="tn-tab"><thead><tr>${
    COLONNES_TABLEAU.map(c => `<th class="${c.dec ? 'tn-dec' : ''}${
        c.court === 'unités' ? ' tn-avant-virgule' : ''}">${c.court}</th>`).join('')
}</tr></thead><tbody><tr>${
    COLONNES_TABLEAU.map(c => `<td class="${c.dec ? 'tn-dec' : ''}${
        c.court === 'unités' ? ' tn-avant-virgule' : ''}"><input class="tn-case"
        type="text" inputmode="numeric" maxlength="1" autocomplete="off"
        data-case-outil aria-label="Chiffre des ${c.court}"></td>`).join('')
}</tr></tbody></table></div>
<p class="tn-mot">Pose ton nombre : un chiffre par colonne, en partant de la virgule.</p>`;

const OUTIL_TABLEAU = {
    id: 'tableau', label: 'Tableau de numération', html: TABLEAU_HTML
};

/**
 * LE MÊME TABLEAU POUR LES GRANDS NOMBRES — ET IL CHANGE DE FORME, PARCE QUE
 * LA PLACE L'EXIGE.
 *
 * Sept colonnes nommées en toutes lettres tiennent dans un téléphone, et la
 * feuille de style le dit chiffres à l'appui : 45,4 px par colonne à 390 px,
 * quand « centièmes » en demande 52,4 à sa taille d'origine — d'où son clamp
 * à 2,7 cqi, et l'avertissement que la marge y est MINCE. DOUZE COLONNES EN
 * DONNENT 26, et quinze 21 : aucun de ces noms n'y entre, à aucune taille
 * encore lisible.
 *
 * Au-delà des milliers, le tableau prend donc la forme qu'ont tous les manuels
 * de sixième et que Rémy trace au tableau : LES CLASSES EN BANDEAU — milliards,
 * millions, mille, unités — et sous chacune trois colonnes « c d u ». Une
 * lettre tient dans 21 px, le bandeau porte le nom en entier au-dessus de ses
 * trois colonnes, et l'élève y retrouve le tableau de son cahier.
 *
 * LES CLASSES SONT TOUJOURS COMPLÈTES, même quand le nombre n'a pas de quoi
 * les remplir : un nombre de sept chiffres laisse vides les deux premières
 * colonnes de la classe des millions, et c'est exactement ce qu'on veut lui
 * faire voir — une classe incomplète est une classe qui commence par des zéros
 * qu'on n'écrit pas.
 */
const CLASSES = ['unités', 'mille', 'millions', 'milliards'];
const CDU = ['c', 'd', 'u'];
const DEC_COURT = ['d', 'c', 'm'];

function tableauParClasses(intDigits, decDigits) {
    const combien = Math.min(CLASSES.length, Math.ceil(intDigits / 3));
    const noms = CLASSES.slice(0, combien).reverse();
    const tetes = noms.map(n => `<th class="tn-classe" colspan="3">${n}</th>`).join('')
        + (decDigits ? `<th class="tn-classe tn-dec" colspan="${decDigits}">décimales</th>` : '');
    const sous = noms.map((n, i) => CDU.map((l, j) => {
        // LA VIRGULE EST UNE FRONTIÈRE : elle se dessine sur le bord droit de
        // la colonne des unités, la dernière de la dernière classe entière.
        // SANS DÉCIMALE, PAS DE VIRGULE À MARQUER. Le trait rouge tombait
        // alors sur le bord DROIT du tableau, où il ne sépare plus rien : vu
        // sur la photo au doigt, il se lit comme une erreur d'affichage.
        const virgule = decDigits > 0 && i === noms.length - 1 && j === CDU.length - 1;
        return `<th${virgule ? ' class="tn-avant-virgule"' : ''}>${l}</th>`;
    }).join('')).join('')
        + DEC_COURT.slice(0, decDigits).map(l => `<th class="tn-dec">${l}</th>`).join('');

    // Les cases, de la plus grande à la plus petite : le rang de chacune sert
    // à l'étiquette que lit un lecteur d'écran.
    const rangs = [];
    for (let r = combien * 3 - 1; r >= 0; r--) rangs.push(r);
    for (let d = 1; d <= decDigits; d++) rangs.push(-d);
    const cases = rangs.map(r => `<td class="${r < 0 ? 'tn-dec' : ''}${
        r === 0 && decDigits > 0 ? ' tn-avant-virgule' : ''}"><input class="tn-case" type="text"
        inputmode="numeric" maxlength="1" autocomplete="off" data-case-outil
        aria-label="Chiffre des ${RANK_NAMES[r]}"></td>`).join('');

    return `<div class="tn-cadre tn-cadre--classes"><table class="tn-tab tn-tab--classes">
        <thead><tr>${tetes}</tr><tr>${sous}</tr></thead>
        <tbody><tr>${cases}</tr></tbody></table></div>
<p class="tn-mot">Pose ton nombre : un chiffre par colonne, en partant des unités.</p>`;
}

/** L'outil qui convient à la taille des nombres de l'exercice. */
function outilTableau(intDigits, decDigits) {
    return intDigits <= 4
        ? OUTIL_TABLEAU
        : { id: 'tableau', label: 'Tableau de numération', html: tableauParClasses(intDigits, decDigits) };
}

export const chiffreRangGenerator = {
    id: 'num.chiffre-rang',
    label: 'Chiffre d\'un rang donné',
    skills: ['num.numeration.rang'],
    answerKinds: ['choice', 'numeric'],
    ecrit: true,
    params: [
        {
            id: 'taille', type: 'select', label: 'Taille des nombres', default: 'milliers',
            options: Object.entries(TAILLES).map(([value, t]) => ({ value, label: t.label }))
        },
        { id: 'partie', type: 'select', label: 'Rangs interrogés', options: ['entière', 'décimale', 'les deux'], default: 'les deux' },
        { id: 'decimales', type: 'number', label: 'Nombre de décimales', default: 3, min: 1, max: 3 }
    ],
    generate(params, ctx) {
        const rng = ctx.rng;
        const taille = TAILLES[params.taille] || TAILLES.milliers;
        const intDigits = taille.chiffres;
        // AU-DELÀ DES MILLIERS, AUCUNE DÉCIMALE — voir `TAILLES`. Un réglage
        // « Rangs interrogés » resté sur « décimale » demanderait alors un rang
        // qui n'existe pas dans le nombre, et `digitAtRank` rendrait 0 pour
        // toutes les questions.
        const decDigits = taille.decimales ? (params.decimales || 3) : 0;
        const RANKS_ENTIER = rangsEntiers(intDigits);
        // UN NOMBRE ASSEZ VARIÉ POUR PORTER SES PROPRES LEURRES.
        //
        // Les propositions sont désormais tirées des chiffres DU NOMBRE (voir
        // plus bas) : encore faut-il qu'il en ait quatre différents. « 8 888,88 »
        // n'en a qu'un, et la question n'aurait plus qu'une seule proposition —
        // elle serait d'ailleurs sans intérêt, puisque la réponse y est la même
        // à tous les rangs. On retire donc, au plus dix fois : sur sept chiffres
        // tirés au hasard, en avoir quatre distincts est le cas ordinaire.
        let value;
        for (let essai = 0; essai < 10; essai++) {
            value = randomDecimal(rng, { intDigits, decDigits }).value;
            if (new Set(String(value).replace(/[^0-9]/g, '')).size >= 4) break;
        }

        const pool = (params.partie === 'entière' || !decDigits) ? RANKS_ENTIER
            : params.partie === 'décimale' ? RANKS_DECIMAL
                : [...RANKS_ENTIER, ...RANKS_DECIMAL.slice(0, decDigits)];
        const rank = rng.pick(pool);
        const answer = digitAtRank(value, rank);
        const affiche = formatFr(value, decDigits);

        // Le rang « miroir » : dizaines ↔ dixièmes, centaines ↔ centièmes.
        // C'est LA confusion du chapitre, celle que le tableau de numération
        // sert justement à lever.
        //
        // ENCORE FAUT-IL QUE LE RANG MIROIR EXISTE DANS LE NOMBRE. En millions
        // et en milliards, il n'y a pas de virgule : le miroir des dizaines de
        // mille n'a pas de nom, et la carte disait « dizaines de mille et
        // undefined, ce n'est pas le même rang », avec un « 0 » qui n'était
        // pas dans le nombre — 1 036 questions sur 2 000 en millions
        // (balayage de décembre, ligne A4). Le leurre que Rémy avait interdit,
        // revenu par cette porte-là.
        const nbEntiers = String(Math.trunc(Math.abs(value))).length;
        const existe = (r) => (r >= 0 ? r < nbEntiers : -r <= decDigits) && !!RANK_NAMES[r];
        const miroir = rank !== 0 && existe(-rank) ? -rank : null;
        const chiffreMiroir = miroir !== null ? digitAtRank(value, miroir) : null;
        // LES CHIFFRES DU NOMBRE, DANS L'ORDRE OÙ ON LES LIT. C'est la chaîne
        // affichée qu'on découpe, et non `String(value)` : un nombre comme
        // 4 528,900 s'écrit « 4528.9 » en JavaScript, et les deux zéros de fin —
        // que l'élève voit pourtant — disparaîtraient du jeu de leurres.
        const chiffres = [...affiche.replace(/[^0-9]/g, '')].map(Number);

        // COMPTER LES RANGS DEPUIS LA GAUCHE AU LIEU DE LA VIRGULE — la seconde
        // erreur du chapitre, et un leurre qui doit donc exister.
        //
        // La formule d'avant, `3 - Math.min(rank, 3)`, sortait du nombre dès
        // qu'on interrogeait un rang décimal : pour les millièmes elle demandait
        // le rang 6 d'un nombre qui s'arrête au rang 3, et `digitAtRank` rendait
        // alors 0. Mesuré : 985 leurres sur 12 000 étaient hors du nombre, et
        // c'était TOUJOURS ce zéro-là. On compte donc les chiffres à partir de
        // la gauche, ce qui est précisément l'erreur qu'on veut proposer, et
        // rend forcément un chiffre du nombre.
        const parLaGauche = chiffres[Math.min(chiffres.length - 1,
            rank >= 0 ? rank : (-rank) - 1)];

        // LES LEURRES SORTENT DU NOMBRE LUI-MÊME, ET DE NULLE PART AILLEURS.
        //
        // Retour d'un professeur, capture à l'appui : « Quel est le chiffre des
        // unités de 8 788,13 ? » proposait 0, 8, 4, 7. Le 0 et le 4 ne SONT PAS
        // dans le nombre. Un élève qui ignore tout du rang des unités les écarte
        // d'un coup d'œil et il lui reste une chance sur deux — « 2 chiffres qui
        // ne se trouvent pas dans les chiffres du nombre à analyser c'est trop
        // facilitant, ça vide l'exo de sa substance ».
        //
        // Il a raison, et c'est exactement le reproche qu'un inspecteur ferait :
        // la question ne mesurait plus la capacité à SITUER un rang, elle
        // mesurait celle à reconnaître un chiffre déjà vu.
        //
        // MESURÉ sur 4 000 questions, en simulant l'élève qui ne sait rien du
        // rang mais écarte les chiffres absents du nombre, puis répond au
        // hasard parmi ce qui reste :
        //
        //     avant : 4 295 leurres sur 12 000 absents du nombre (36 %)
        //             → 37 réussites sur 100, contre 25 au pur hasard
        //     après : 0 leurre sur 12 000 absent du nombre
        //             → 25 sur 100, c'est-à-dire le hasard et rien d'autre
        //
        // Douze points de réussite qui ne venaient d'aucun savoir : c'est cela,
        // « vider l'exo de sa substance ».
        //
        // Les deux leurres écrits à la main ci-dessus en viennent déjà (le rang
        // miroir, le comptage par la gauche) ; c'est le BOUCHE-TROU qui tirait
        // un chiffre entre 0 et 9 sans regarder le nombre.
        const autresChiffres = rng.shuffle([...new Set(chiffres)].filter(d => d !== answer));

        return makeItem({
            seed: rng.seed, generatorId: 'num.chiffre-rang', skillId: 'num.numeration.rang',
            answerKind: 'choice',
            prompt: {
                text: `Quel est le chiffre des ${RANK_NAMES[rank]} de ${affiche} ?`,
                html: `<div class="game-question">Chiffre des <b>${RANK_NAMES[rank]}</b> de
                       <span class="nb-highlight">${affiche}</span> ?</div>`
            },
            answer,
            choices: finalizeChoices(rng, [
                { value: answer, correct: true },
                chiffreMiroir !== null && chiffreMiroir !== answer
                    ? {
                        value: chiffreMiroir,
                        why: `Attention : ${RANK_NAMES[rank]} et ${RANK_NAMES[miroir]}, ce n'est pas le même rang. Les dizaines sont à gauche de la virgule, les dixièmes juste à droite.`
                    }
                    : null,
                { value: parLaGauche, why: 'Les rangs se comptent à partir de la virgule, pas depuis le début du nombre.' }
            ].filter(Boolean), { count: 4, filler: () => autresChiffres.pop() ?? null }),
            // UN INDICE QUI COMMANDE DOIT NOMMER SUR QUOI. « Place le nombre
            // dans le tableau » ne désigne rien — et c'est le PREMIER indice,
            // donc la phrase que le robot prononce, sans montrer quoi que ce
            // soit. On nomme le nombre ET la colonne à lire.
            hints: [
                `Place ${affiche} dans le tableau de numération : la colonne des ${RANK_NAMES[rank]}.`,
                rank >= 0
                    ? 'Les unités sont juste à gauche de la virgule, puis dizaines, centaines…'
                    : 'Juste à droite de la virgule : dixièmes, puis centièmes, puis millièmes.'
            ],
            explanation: `Dans ${affiche}, le chiffre des ${RANK_NAMES[rank]} est ${answer}.`,
            difficulty: rank < 0 ? 3 : 2,
            meta: { value, rank, decimal: false, outils: [outilTableau(intDigits, decDigits)] }
        });
    }
};

// --- 2. Partie entière / partie décimale ------------------------------------

export const partiesGenerator = {
    id: 'num.parties',
    label: 'Partie entière et partie décimale',
    skills: ['num.decimal.parties'],
    answerKinds: ['choice'],
    ecrit: true,
    // DEUX RÉGLAGES, PARCE QU'ILS FONT DEUX EXERCICES DIFFÉRENTS. Une série
    // qui ne demande QUE la partie décimale se corrige d'un coup d'œil et
    // s'installe dans la tête ; mélangée, elle oblige à relire la question à
    // chaque ligne — ce n'est pas le même moment de la séance. Et le nombre de
    // décimales fait toute la difficulté : 12,4 et 12,405 ne se lisent pas
    // pareil. Sans ces réglages, l'exercice était le seul du catalogue à ne
    // rien proposer sur la fiche.
    params: [
        {
            id: 'quoi', type: 'select', label: 'Ce qu\'on demande', default: 'melange',
            options: [
                { value: 'entiere', label: 'La partie entière' },
                { value: 'decimale', label: 'La partie décimale' },
                { value: 'melange', label: 'Les deux, mélangées' }
            ]
        },
        {
            id: 'decimales', type: 'select', label: 'Chiffres après la virgule', default: '2-3',
            options: [
                { value: '1', label: 'Un seul — 12,4' },
                { value: '2', label: 'Deux — 12,45' },
                { value: '3', label: 'Trois — 12,456' },
                { value: '2-3', label: 'Deux ou trois' }
            ]
        }
    ],
    generate(params, ctx) {
        const rng = ctx.rng;
        const p = params || {};
        const combien = String(p.decimales || '2-3');
        const decDigits = combien === '2-3' ? rng.int(2, 3) : Math.min(3, Math.max(1, +combien || 2));
        const { value, intPart, decPart } = randomDecimal(rng, { intDigits: rng.int(2, 3), decDigits });
        const quoi = ['entiere', 'decimale'].includes(p.quoi) ? p.quoi : 'melange';
        const cherchePartieEntiere = quoi === 'melange' ? rng.bool() : quoi === 'entiere';

        const decStr = `0,${String(decPart).padStart(decDigits, '0')}`;
        const answer = cherchePartieEntiere ? String(intPart) : decStr;
        const affiche = formatFr(value, decDigits);

        return makeItem({
            seed: rng.seed, generatorId: 'num.parties', skillId: 'num.decimal.parties',
            answerKind: 'choice',
            prompt: {
                text: `Quelle est la partie ${cherchePartieEntiere ? 'entière' : 'décimale'} de ${affiche} ?`,
                html: `<div class="game-question">Partie <b>${cherchePartieEntiere ? 'entière' : 'décimale'}</b> de
                       <span class="nb-highlight">${affiche}</span> ?</div>`
            },
            answer,
            choices: finalizeChoices(rng, [
                { value: answer, correct: true },
                cherchePartieEntiere
                    ? { value: decStr, why: 'C\'est la partie décimale : celle qui est APRÈS la virgule.' }
                    : { value: String(intPart), why: 'C\'est la partie entière : celle qui est AVANT la virgule.' },
                cherchePartieEntiere
                    ? { value: String(decPart), why: 'La partie décimale commence par « 0, » : elle est plus petite que 1.' }
                    : { value: String(decPart), why: 'Il manque le « 0, » : la partie décimale est plus petite que 1.' },
                { value: affiche, why: 'C\'est le nombre entier, pas seulement l\'une de ses deux parties.' }
            ], { count: 4 }),
            hints: [
                'La virgule sépare les deux parties.',
                'La partie décimale s\'écrit avec un 0 devant la virgule : 0,16.'
            ],
            explanation: `Pour ${affiche} : ${intPart} est la partie entière et ${decStr} la partie décimale.`,
            difficulty: 2,
            meta: { value, intPart, decStr }
        });
    }
};

// --- 3. Zéros inutiles ------------------------------------------------------

export const zerosGenerator = {
    id: 'num.zeros',
    label: 'Supprimer les zéros inutiles',
    skills: ['num.decimal.zeros'],
    answerKinds: ['numeric', 'choice'],
    ecrit: true,
    // LES DEUX ZÉROS NE S'APPRENNENT PAS EN MÊME TEMPS. Celui de gauche
    // (032,4) se comprend tout de suite ; celui de droite (32,40) demande
    // d'avoir admis que la partie décimale se lit de gauche à droite, et c'est
    // là que se logent les erreurs. Les séparer, c'est pouvoir travailler l'un
    // sans l'autre — et un exercice qui n'offre aucun réglage ne le permet pas.
    params: [
        {
            id: 'ou', type: 'select', label: 'Où sont les zéros inutiles', default: 'deux',
            options: [
                { value: 'gauche', label: 'Devant le nombre — 032,4' },
                { value: 'droite', label: 'À la fin des décimales — 32,40' },
                { value: 'deux', label: 'Des deux côtés' }
            ]
        },
        {
            id: 'nombres', type: 'select', label: 'Nombres', default: 'melange',
            options: [
                { value: 'decimaux', label: 'Décimaux seulement' },
                { value: 'entiers', label: 'Entiers seulement' },
                { value: 'melange', label: 'Mélangés' }
            ]
        }
    ],
    generate(params, ctx) {
        const rng = ctx.rng;
        const p = params || {};
        let ou = ['gauche', 'droite', 'deux'].includes(p.ou) ? p.ou : 'deux';
        const nombres = ['decimaux', 'entiers'].includes(p.nombres) ? p.nombres : 'melange';
        // UN ENTIER N'A PAS DE ZÉRO INUTILE À DROITE : 320 vaut 320, et en
        // retirer le zéro changerait le nombre. Les deux réglages se
        // contredisent donc parfois, et c'est « à la fin des décimales » qui
        // l'emporte — c'est celui qu'on a choisi exprès.
        const decimal = ou === 'droite' ? true
            : (nombres === 'entiers' ? false : (nombres === 'decimaux' ? true : rng.bool()));
        if (!decimal && ou === 'deux') ou = 'gauche';
        // On fabrique un nombre propre, puis on l'habille de zéros inutiles.
        const base = decimal
            ? `${rng.int(1, 99)},${rng.int(1, 99)}`
            : String(rng.int(2, 400));
        const zerosGauche = ou === 'droite' ? '' : '0'.repeat(rng.int(1, 3));
        const zerosDroite = (decimal && ou !== 'gauche') ? '0'.repeat(rng.int(1, 2)) : '';
        const affiche = `${zerosGauche}${base}${zerosDroite}`;
        const answer = stripUselessZeros(affiche);

        // LES FAUSSES RÉPONSES, ET CE QU'ELLES DISENT. Une seule liste sert aux
        // DEUX chemins — la réponse tapée (`diagnostics`) et la proposition
        // cliquée (`choices`) — pour qu'ils ne puissent pas dire deux choses
        // différentes de la même erreur.
        //
        // RÉMY : « dans les zéros inutiles, tu considères comme bon comme
        // réponse 53,300 ». Elles étaient comptées justes parce que la
        // comparaison porte sur le NOMBRE, et que 53,300 EST 53,3 (voir
        // `ecritureExacte` dans core/items.js). Ici la réponse n'est pas un
        // nombre, c'est une ÉCRITURE.
        //
        // ET EN CHERCHANT CE QU'ON N'AVAIT PAS CORRIGÉ, ON A TROUVÉ PIRE : ces
        // fausses réponses étaient écartées de la liste des propositions
        // PARCE QU'ELLES VALAIENT LE MÊME NOMBRE que la bonne. Mesuré sur
        // quatre-vingts questions : soixante-treize n'offraient qu'UNE SEULE
        // proposition — un bouton, toujours juste. Maintenant qu'on juge
        // l'écriture, ce sont les meilleurs leurres qui existent, et ils
        // reviennent dans la liste.
        //
        // On les dérive de la RÈGLE, pas des morceaux qu'on a collés : quand la
        // base finit elle-même par un zéro (94,90), l'élève qui enlève « les
        // zéros de la fin » en enlève deux, et un leurre calculé sur
        // `zerosDroite` ne l'aurait pas reconnu.
        const sansCeuxDeGauche = (x) => x.replace(/^0+(?=\d)/, '');
        const sansCeuxDeDroite = (x) => x.includes(',')
            ? x.replace(/0+$/, '').replace(/,$/, '') : x;
        // Un zéro qui compte, retiré : celui du milieu s'il y en a un, sinon
        // celui qui tient le rang des unités (250 → 25).
        const trop = answer.includes(',')
            ? answer.replace(/0/g, '') || '0'
            : answer.replace(/0+$/, '') || '0';
        const fausses = [
            { value: sansCeuxDeGauche(affiche),
                why: 'Bien pour les zéros de devant — mais il en reste à la FIN des décimales, et ceux-là ne changent rien non plus.' },
            { value: sansCeuxDeDroite(affiche),
                why: 'Bien pour les zéros de la fin — mais il en reste DEVANT le nombre, et un zéro devant la partie entière ne change rien.' },
            { value: affiche,
                why: 'Tu as recopié le nombre sans rien enlever. Cherche les zéros qui ne changent rien : ceux tout à gauche de la partie entière, et ceux tout à droite de la partie décimale.' },
            // Il en reste UN : l'erreur de celui qui a compris la règle et s'est
            // arrêté trop tôt.
            { value: zerosGauche ? `0${answer}` : null,
                why: 'Il en reste un devant : ils partent tous, même le dernier — 0147 s\'écrit 147.' },
            { value: zerosDroite ? `${answer}0` : null,
                why: 'Il en reste un à la fin : ils partent tous, même le dernier — 3,470 s\'écrit 3,47.' },
            { value: trop,
                why: 'Tu en as enlevé un qui compte : il tient la place d\'un rang. On ne supprime que ceux tout à gauche de la partie entière et tout à droite de la partie décimale.' }
        ].filter(d => d.value && d.value !== answer);

        return makeItem({
            seed: rng.seed, generatorId: 'num.zeros', skillId: 'num.decimal.zeros',
            answerKind: 'numeric',
            prompt: {
                text: `${affiche} =`,
                html: `<div class="game-question">Enlève les zéros inutiles<br>
                       <span class="nb-highlight nb-highlight--lg">${affiche}</span></div>`
            },
            answer,
            // C'EST L'ÉCRITURE QU'ON JUGE, PAS LE NOMBRE — sans quoi toutes les
            // fausses réponses ci-dessus sont des bonnes réponses.
            ecritureExacte: true,
            diagnostics: fausses,
            // `finalizeChoices` écarte tout seul ce qui s'écrit comme la bonne
            // réponse : on lui donne les candidats, il garde ceux qui tiennent.
            choices: finalizeChoices(rng, [{ value: answer, correct: true }, ...fausses],
                { count: 4, filler: () => null }),
            hints: [
                'Un zéro tout à gauche de la partie entière ne change rien : 032,12 = 32,12.',
                'Un zéro tout à droite de la partie décimale ne change rien non plus : 3,470 = 3,47.',
                'Mais un zéro entre deux chiffres compte : 17,070 garde son zéro du milieu.'
            ],
            explanation: `${affiche} = ${answer}.`,
            difficulty: 3,
            meta: { affiche, decimal: answer.includes(',') }
        });
    }
};

// --- 4. Conversion de rang (785 centaines = 78 500) -------------------------

const CONVERSIONS = [
    { label: 'dizaines', factor: 10 },
    { label: 'centaines', factor: 100 },
    { label: 'unités de mille', factor: 1000 },
    { label: 'dizaines de mille', factor: 10000 },
    { label: 'dixièmes', factor: 0.1 },
    { label: 'centièmes', factor: 0.01 }
];

export const conversionGenerator = {
    id: 'num.conversion',
    label: 'Convertir des unités de numération',
    skills: ['num.numeration.conversion'],
    answerKinds: ['numeric', 'choice'],
    ecrit: true,
    params: [
        { id: 'decimaux', type: 'select', label: 'Inclure dixièmes et centièmes', options: ['oui', 'non'], default: 'non' }
    ],
    generate(params, ctx) {
        const rng = ctx.rng;
        const pool = params.decimaux === 'oui' ? CONVERSIONS : CONVERSIONS.filter(c => c.factor >= 1);
        const conv = rng.pick(pool);
        const count = rng.int(2, conv.factor >= 1000 ? 40 : 900);
        const answer = Number((count * conv.factor).toFixed(3));

        return makeItem({
            seed: rng.seed, generatorId: 'num.conversion', skillId: 'num.numeration.conversion',
            answerKind: 'numeric',
            prompt: {
                text: `${count} ${conv.label} = ?`,
                html: `<div class="game-question"><span class="nb-highlight">${formatFr(count)}</span> ${conv.label} = ?</div>`
            },
            answer,
            choices: finalizeChoices(rng, [
                { value: answer, correct: true },
                { value: count, why: `Il faut multiplier par ${formatFr(conv.factor)} : une ${conv.label.replace(/s$/, '')} vaut ${formatFr(conv.factor)} unités.` },
                { value: Number((answer * 10).toFixed(3)), why: 'Un rang de trop : recompte les zéros.' },
                { value: Number((answer / 10).toFixed(3)), why: 'Un rang de moins : recompte les zéros.' }
            ], { count: 4 }),
            hints: [
                `Une ${conv.label.replace(/s$/, '')} vaut ${formatFr(conv.factor)} unité${conv.factor > 1 ? 's' : ''}.`,
                `Calcule ${formatFr(count)} × ${formatFr(conv.factor)}.`
            ],
            explanation: `${formatFr(count)} ${conv.label} = ${formatFr(count)} × ${formatFr(conv.factor)} = ${formatFr(answer)}.`,
            difficulty: conv.factor < 1 ? 4 : 3,
            meta: { count, conv: conv.label, decimal: conv.factor < 1 }
        });
    }
};

// --- 5. Décomposition additive ----------------------------------------------

/**
 * LES RANGS OÙ L'ON PEUT POSER UN TERME, selon la taille choisie.
 *
 * Les trois tailles sont celles de « Chasse au Chiffre », et ce n'est pas une
 * coïncidence : les deux exercices servent le même bloc de la progression de
 * sixième, et un professeur qui règle l'un sur les milliards doit retrouver le
 * même mot dans l'autre.
 */
const TAILLES_DECOMPO = {
    milliers: { label: 'Jusqu\'à 99 999', rangs: [1, 10, 100, 1000, 10000] },
    millions: {
        label: 'Jusqu\'aux centaines de millions',
        rangs: [1, 10, 100, 1000, 10000, 100000, 1000000, 10000000, 100000000]
    },
    milliards: {
        label: 'Jusqu\'aux centaines de milliards',
        rangs: [1, 10, 100, 1000, 10000, 100000, 1000000, 10000000, 100000000,
            1000000000, 10000000000, 100000000000]
    }
};

export const decompositionGenerator = {
    id: 'num.decomposition',
    label: 'Décomposer un nombre',
    skills: ['num.numeration.decomposition'],
    answerKinds: ['numeric', 'choice'],
    ecrit: true,
    params: [
        { id: 'sens', type: 'select', label: 'Sens', options: ['recomposer', 'terme manquant', 'libre'], default: 'libre' },
        {
            id: 'taille', type: 'select', label: 'Taille des nombres', default: 'milliers',
            options: Object.entries(TAILLES_DECOMPO).map(([value, t]) => ({ value, label: t.label }))
        }
    ],
    generate(params, ctx) {
        const rng = ctx.rng;
        // Trois à quatre rangs non nuls, comme dans les exercices de la fiche.
        //
        // ET LES RANGS DISPONIBLES MONTENT JUSQU'AUX MILLIARDS. RÉMY, premier
        // bloc de sa progression de sixième : les grands nombres y vont
        // « jusqu'aux centaines de milliards ». L'exercice s'arrêtait aux
        // dizaines de mille — 99 999 au plus, mesuré sur quatre-vingts tirages.
        //
        // ON NE PREND QUE TROIS À QUATRE RANGS, quelle que soit la taille : une
        // décomposition de douze termes ne se lit plus, et ce n'est pas ce que
        // le chapitre demande. Les rangs sont tirés DANS toute l'étendue
        // choisie, ce qui fait des nombres troués — « 400 000 000 + 7 000 + 60 »
        // — et le trou est justement ce qui se travaille.
        const taille = TAILLES_DECOMPO[params.taille] || TAILLES_DECOMPO.milliers;
        const rangs = rng.shuffle(taille.rangs).slice(0, rng.int(3, 4)).sort((a, b) => b - a);
        const termes = rangs.map(r => rng.int(1, 9) * r);
        const total = termes.reduce((s, t) => s + t, 0);

        const mode = params.sens === 'libre' ? rng.pick(['recomposer', 'terme manquant']) : params.sens;

        if (mode === 'recomposer') {
            return makeItem({
                seed: rng.seed, generatorId: 'num.decomposition', skillId: 'num.numeration.decomposition',
                answerKind: 'numeric',
                prompt: {
                    text: `${termes.map(t => formatFr(t)).join(' + ')} = ?`,
                    html: `<div class="game-question">${termes.map(t => formatFr(t)).join(' + ')} = ?</div>`
                },
                answer: total,
                hints: ['Chaque terme donne le chiffre d\'un rang.', `Le plus grand terme est ${formatFr(termes[0])}.`],
                explanation: `${termes.map(t => formatFr(t)).join(' + ')} = ${formatFr(total)}.`,
                difficulty: 3,
                meta: { total, termes }
            });
        }

        const cache = rng.int(0, termes.length - 1);
        const affichés = termes.map((t, i) => (i === cache ? '?' : formatFr(t)));
        return makeItem({
            seed: rng.seed, generatorId: 'num.decomposition', skillId: 'num.numeration.decomposition',
            answerKind: 'numeric',
            prompt: {
                text: `${formatFr(total)} = ${affichés.join(' + ')}`,
                html: `<div class="game-question"><span class="nb-highlight">${formatFr(total)}</span> =
                       ${affichés.map(t => t === '?' ? '<span class="nb-slot">?</span>' : t).join(' + ')}</div>`
            },
            answer: termes[cache],
            hints: [
                'Repère le rang qui manque dans la décomposition.',
                `Additionne les termes affichés, puis compare à ${formatFr(total)}.`
            ],
            explanation: `${formatFr(total)} = ${termes.map(t => formatFr(t)).join(' + ')}.`,
            difficulty: 3,
            meta: { total, termes, cache }
        });
    }
};

// --- 6. Écriture en lettres -------------------------------------------------

export const lettresGenerator = {
    id: 'num.lettres',
    label: 'Écriture en lettres',
    skills: ['num.ecriture.lettres'],
    answerKinds: ['numeric', 'choice'],
    ecrit: true,
    params: [
        { id: 'max', type: 'select', label: 'Jusqu\'à', options: [1000, 100000, 1000000], default: 100000 },
        { id: 'decimaux', type: 'select', label: 'Rangs décimaux', options: ['non', 'parfois', 'toujours'], default: 'non' }
    ],
    generate(params, ctx) {
        const rng = ctx.rng;

        // Variante « trois dixièmes = 0,3 » de l'exercice 19. « toujours »
        // existe pour qu'un exercice intitulé « Dixièmes et centièmes » ne
        // serve pas un entier une fois sur deux.
        const veutDecimal = params.decimaux === 'toujours'
            || ((params.decimaux === 'oui' || params.decimaux === 'parfois') && rng.bool(0.5));
        if (veutDecimal) {
            const rank = rng.int(1, 2);
            const count = rng.int(2, rank === 1 ? 9 : 250);
            const answer = valueOfRank(count, rank);
            const mots = spellDecimalRank(count, rank);
            return makeItem({
                seed: rng.seed, generatorId: 'num.lettres', skillId: 'num.ecriture.lettres',
                answerKind: 'numeric',
                prompt: {
                    text: `${mots} =`,
                    html: `<div class="game-question"><span class="nb-consigne">Écris en chiffres</span><br><span class="nb-words">${mots}</span></div>`
                },
                answer,
                hints: [
                    rank === 1 ? 'Un dixième s\'écrit 0,1.' : 'Un centième s\'écrit 0,01.',
                    `Calcule ${count} × ${rank === 1 ? '0,1' : '0,01'}.`
                ],
                explanation: `${mots} = ${count} × ${rank === 1 ? '0,1' : '0,01'} = ${formatFr(answer)}.`,
                difficulty: 4,
                meta: { decimal: true }
            });
        }

        const max = Number(params.max) || 100000;
        const n = rng.int(21, max);
        const mots = spellInteger(n);

        return makeItem({
            seed: rng.seed, generatorId: 'num.lettres', skillId: 'num.ecriture.lettres',
            answerKind: 'numeric',
            prompt: {
                text: `${mots} =`,
                html: `<div class="game-question"><span class="nb-consigne">Écris en chiffres</span><br><span class="nb-words">${mots}</span></div>`
            },
            answer: n,
            choices: finalizeChoices(rng, [
                { value: n, label: formatFr(n), correct: true },
                { value: n * 10, label: formatFr(n * 10), why: 'Un rang de trop : recompte les zéros.' },
                { value: Math.floor(n / 10), label: formatFr(Math.floor(n / 10)), why: 'Un rang de moins : recompte les zéros.' }
            ], { count: 3 }),
            hints: [
                'Découpe la phrase par tranches : millions, milliers, puis unités.',
                'Écris le nombre par tranches de 3 chiffres en partant de la droite.'
            ],
            explanation: `${mots} s'écrit ${formatFr(n)}.`,
            difficulty: n > 10000 ? 4 : 3,
            meta: { n, decimal: false }
        });
    }
};

// --- 7. Ordre de grandeur ---------------------------------------------------

export const ordreGrandeurGenerator = {
    id: 'num.ordre-grandeur',
    label: 'Ordre de grandeur',
    skills: ['num.ordre-grandeur'],
    answerKinds: ['choice'],
    ecrit: true,
    params: [
        { id: 'decimaux', type: 'select', label: 'Nombres décimaux', options: ['oui', 'non'], default: 'non' }
    ],
    generate(params, ctx) {
        const rng = ctx.rng;
        const avecDecimales = params.decimaux === 'oui' && rng.bool();

        let affiche, answer, voisin;
        if (avecDecimales) {
            const entier = rng.int(1, 99);
            const proche = rng.bool();          // proche de l'entier du dessus
            const value = proche ? entier + 1 - rng.int(1, 4) / 100 : entier + rng.int(1, 4) / 100;
            affiche = formatFr(Number(value.toFixed(3)));
            answer = Math.round(value);
            voisin = answer + (proche ? -1 : 1);
        } else {
            const puissance = rng.pick([100, 1000, 10000]);
            const proche = rng.bool();
            const value = proche ? puissance - rng.int(1, 4) : puissance + rng.int(1, 4);
            affiche = formatFr(value);
            answer = puissance;
            voisin = proche ? puissance - 10 : puissance + 10;
        }

        return makeItem({
            seed: rng.seed, generatorId: 'num.ordre-grandeur', skillId: 'num.ordre-grandeur',
            answerKind: 'choice',
            prompt: {
                text: `${affiche} ≈ ?`,
                html: `<div class="game-question"><span class="nb-highlight">${affiche}</span> &asymp; ?</div>`
            },
            answer,
            // QUATRE PROPOSITIONS, demande de Rémy. Avec trois, une élimination
            // suffisait : on écarte le nombre manifestement trop grand, il en
            // reste deux, et l'on tranche à pile ou face. La quatrième est
            // l'erreur symétrique de la troisième — un rang en dessous plutôt
            // qu'un rang au-dessus : il faut alors vraiment compter les zéros.
            choices: finalizeChoices(rng, [
                { value: answer, label: formatFr(answer), correct: true },
                { value: voisin, label: formatFr(voisin), why: 'Ce n\'est pas le nombre rond le plus proche : regarde de quel côté il penche.' },
                { value: answer * 10, label: formatFr(answer * 10), why: 'Attention au nombre de zéros : c\'est un rang trop haut.' },
                {
                    value: Number((answer / 10).toFixed(2)),
                    label: formatFr(Number((answer / 10).toFixed(2))),
                    why: 'Attention au nombre de zéros : c\'est un rang trop bas.'
                }
            ], { count: 4 }),
            hints: [
                'Un ordre de grandeur, c\'est le nombre rond le plus proche.',
                'Il sert à vérifier qu\'on n\'a pas fait une erreur grossière.'
            ],
            explanation: `${affiche} ≈ ${formatFr(answer)}.`,
            difficulty: 2,
            meta: { affiche, answer }
        });
    }
};

// --- 8. Numération égyptienne -----------------------------------------------

export const EGYPTE = [
    { value: 1, nom: 'bâton' },
    { value: 10, nom: 'anse' },
    { value: 100, nom: 'corde enroulée' },
    { value: 1000, nom: 'fleur de lotus' },
    { value: 10000, nom: 'doigt' },
    // Les deux derniers rangs existent aussi, et ce sont les plus beaux à
    // montrer : le têtard, dont le Nil charriait des milliers après la crue,
    // et le dieu Heh qui tient les années dans ses bras levés.
    { value: 100000, nom: 'têtard' },
    { value: 1000000, nom: 'dieu Heh' }
];

export const egypteGenerator = {
    id: 'num.egypte',
    label: 'Numération égyptienne',
    skills: ['num.numeration.egypte'],
    answerKinds: ['numeric', 'choice'],
    params: [
        { id: 'max', type: 'select', label: 'Jusqu\'à',
          options: [1000, 10000, 100000, 1000000], default: 10000 }
    ],
    generate(params, ctx) {
        const rng = ctx.rng;
        const max = Number(params.max) || 10000;
        const symboles = EGYPTE.filter(s => s.value <= max);

        // On compose un nombre à partir de 2 ou 3 rangs, avec peu de symboles
        // par rang : un nombre égyptien se lit en comptant, il ne doit pas
        // devenir un exercice de dénombrement.
        const choisis = rng.shuffle(symboles).slice(0, rng.int(2, 3));
        const compte = choisis.map(s => ({ ...s, n: rng.int(1, 4) }));
        const total = compte.reduce((sum, s) => sum + s.value * s.n, 0);
        const ordonne = [...compte].sort((a, b) => b.value - a.value);

        // Erreur classique : compter les symboles au lieu de les additionner.
        const nbSymboles = compte.reduce((s, c) => s + c.n, 0);

        return makeItem({
            seed: rng.seed, generatorId: 'num.egypte', skillId: 'num.numeration.egypte',
            answerKind: 'numeric',
            prompt: {
                text: `Quel nombre les Égyptiens écrivaient-ils ainsi ?`,
                html: `<div class="game-question">Quel nombre est écrit ici ?</div>
                       ${figure(egyptianSvg(ordonne))}`
            },
            answer: total,
            choices: finalizeChoices(rng, [
                { value: total, label: formatFr(total), correct: true },
                { value: nbSymboles, label: String(nbSymboles), why: 'Tu as compté les symboles. Chaque symbole a sa propre valeur : un bâton vaut 1, une anse 10, une corde 100…' },
                { value: total * 10, label: formatFr(total * 10), why: 'Attention à la valeur de chaque symbole.' }
            ], { count: 3 }),
            hints: [
                `Chaque symbole a sa valeur : ${EGYPTE.filter(x => x.value <= max)
                    .map(x => `${x.nom} ${formatFr(x.value)}`).join(', ')}.`,
                `Additionne : ${ordonne.map(s => `${s.n} × ${formatFr(s.value)}`).join(' + ')}.`
            ],
            explanation: `${ordonne.map(s => `${s.n} × ${formatFr(s.value)}`).join(' + ')} = ${formatFr(total)}.`,
            difficulty: 3,
            meta: { total, symboles: ordonne, decimal: false }
        });
    }
};

// --- 9. Compléments à 10, 100, 1000 -----------------------------------------

export const complementGenerator = {
    id: 'num.complement',
    // RÉFLEXE : la répétition EST l'exercice. Voir core/duree.js — vingt
    // questions, pas dix, parce qu'un automatisme ne se construit pas en dix.
    duree: 'reflexe',
    label: 'Compléments à 10, 100, 1000',
    skills: ['num.complement'],
    answerKinds: ['numeric', 'choice'],
    ecrit: true,
    params: [
        { id: 'cible', type: 'multiselect', label: 'Compléter à', options: [10, 100, 1000], default: [10, 100] }
    ],
    generate(params, ctx) {
        const rng = ctx.rng;
        const cibles = (params.cible && params.cible.length) ? params.cible : [10, 100];
        const cible = rng.pick(cibles);
        // À 100 et 1000, on reste sur des dizaines rondes : c'est le calcul
        // mental visé par la fiche, pas une soustraction posée.
        const pas = cible === 10 ? 1 : 10;
        const a = rng.int(1, cible / pas - 1) * pas;
        const answer = cible - a;

        return makeItem({
            seed: rng.seed, generatorId: 'num.complement', skillId: 'num.complement',
            answerKind: 'numeric',
            prompt: {
                text: `${a} + ? = ${cible}`,
                html: `<div class="game-question">${a} + <span class="nb-slot">?</span> = ${cible}</div>`
            },
            answer,
            choices: finalizeChoices(rng, [
                { value: answer, correct: true },
                { value: cible + a, why: 'Tu as additionné : ici il faut chercher ce qu\'il manque.' },
                { value: answer + pas, why: 'Un pas de trop : recompte.' },
                { value: Math.max(0, answer - pas), why: 'Un pas de moins : recompte.' }
            ], { count: 4 }),
            hints: [
                `Cherche ce qu'il faut ajouter à ${a} pour atteindre ${cible}.`,
                cible === 10 ? 'Appuie-toi sur ta table d\'addition.' : `${a} + ? = ${cible}, raisonne par dizaines.`
            ],
            explanation: `${a} + ${answer} = ${cible}.`,
            difficulty: cible === 10 ? 1 : 2,
            meta: { a, cible, decimal: false }
        });
    }
};

// --- 10. Pair ou impair -----------------------------------------------------

export const pariteGenerator = {
    id: 'num.parite',
    label: 'Pair ou impair',
    skills: ['num.parite'],
    answerKinds: ['choice'],
    ecrit: true,
    params: [
        { id: 'max', type: 'number', label: 'Nombre maximum', default: 99, min: 20, max: 999 }
    ],
    generate(params, ctx) {
        const rng = ctx.rng;
        const n = rng.int(2, params.max || 99);
        const pair = n % 2 === 0;

        return makeItem({
            seed: rng.seed, generatorId: 'num.parite', skillId: 'num.parite',
            answerKind: 'choice',
            prompt: {
                text: `${n} est-il pair ou impair ?`,
                html: `<div class="game-question"><span class="nb-highlight nb-highlight--lg">${n}</span><br>pair ou impair ?</div>`
            },
            answer: pair ? 'pair' : 'impair',
            choices: rng.shuffle([
                { value: 'pair', label: 'Pair', correct: pair },
                {
                    value: 'impair', label: 'Impair', correct: !pair,
                    why: pair ? 'Regarde seulement le chiffre des unités : 0, 2, 4, 6 ou 8 signifie pair.' : undefined
                }
            ].map(c => (c.correct ? { ...c, why: undefined } : c))),
            hints: [
                'Seul le chiffre des unités compte.',
                'Un nombre est pair s\'il se termine par 0, 2, 4, 6 ou 8.'
            ],
            explanation: `${n} se termine par ${n % 10}, donc il est ${pair ? 'pair' : 'impair'}.`,
            difficulty: 1,
            meta: { n }
        });
    }
};

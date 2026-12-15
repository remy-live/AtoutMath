import { TAGS } from './tags.js';
import { paramMarches } from '../core/progression.js';
import { MARCHES_SERPENT, ANCIEN_SERPENT } from '../core/serpent.js';
import { FAMILLES as FAMILLES_CONSIGNES } from '../core/consignes.js';

// Chapitre « Nombres entiers et décimaux » (6ᵉ), d'après la fiche de cours.
//
// Chaque exercice reprend une activité de la fiche. Les mêmes générateurs
// servent plusieurs exercices avec des paramètres différents : c'est ce qui
// permet d'avoir une progression (entiers seuls, puis décimaux) sans écrire
// de code supplémentaire.

const D = TAGS.DOMAINE.NUMERIQUE;
const NUM = TAGS.SOUS_DOMAINE.NUMERATION;

// ── LES RÉGLAGES DES TROIS JEUX VIFS, ÉCRITS UNE FOIS ─────────────────────
//
// Les trois se règlent EXACTEMENT de la même façon : une famille de consignes,
// un nombre de joueurs, une durée, un plafond. Recopier la liste trois fois,
// c'est s'assurer qu'elle finira par ne plus dire la même chose aux trois — et
// ce dépôt a déjà payé cette leçon sur les règles écrites à deux endroits.
//
// LE PREMIER RÉGLAGE EST CELUI QUI ACCORDE LE JEU À LA SÉANCE : « les
// multiples » en sixième, « premiers et carrés » en quatrième. Sans lui, un
// jeu vif enverrait une classe de sixième courir après des carrés parfaits.
//
// `id`, PAS `key`. Les quatre réglages étaient déclarés `key:`, que le panneau
// ne lit pas : mesuré le 9 décembre, chacun s'écrivait sous le nom
// « undefined » — le dernier menu touché écrasait les autres, et le jeu n'en
// recevait aucun. On réglait « premiers et carrés », on jouait les consignes
// faciles.
//
// ET LES CONSIGNES SE COCHENT. Rémy, remarque 145 : « je peux avoir envie de
// faire la marche 4 et 6 ». Le menu ne donnait que quatre paquets tout faits
// (« faciles », « toutes », « multiples », « premiers et carrés ») ; les six
// familles du noyau se cochent maintenant une à une — les multiples et les
// carrés, sans le reste. Les anciens paquets se relisent (`famillesDuJeu`).
const JEU_VIF_REGLAGES = [
    {
        id: 'familles', label: 'Les consignes',
        type: 'multiselect', default: ['parite', 'comparaison', 'multiples'],
        aide: 'Coche les familles de consignes que le jeu crie. Rien de coché : toutes.',
        options: Object.entries(FAMILLES_CONSIGNES).map(([value, f]) => ({ value, label: f.nom }))
    },
    {
        id: 'joueurs', label: 'Combien de joueurs',
        type: 'select', default: 12,
        options: [
            { value: 6, label: '6 joueurs' },
            { value: 12, label: '12 joueurs' },
            { value: 24, label: '24 joueurs' },
            { value: 30, label: '30 joueurs' }
        ]
    },
    {
        id: 'secondes', label: 'Combien de temps',
        type: 'select', default: 150,
        options: [
            { value: 90, label: '1 min 30' },
            { value: 150, label: '2 min 30' },
            { value: 240, label: '4 minutes' }
        ]
    },
    {
        id: 'maxi', label: 'Jusqu\u2019à quel nombre',
        type: 'select', default: 99,
        options: [
            { value: 50, label: 'jusqu\u2019à 50' },
            { value: 99, label: 'jusqu\u2019à 99' },
            { value: 200, label: 'jusqu\u2019à 200' }
        ]
    }
];
const DEC = TAGS.SOUS_DOMAINE.DECIMAUX;

/**
 * LES RÉGLAGES DU NINJA, PARTAGÉS PAR SES DEUX ENTRÉES.
 *
 * Le jeu a trois règles pour un seul geste, et deux portes d'entrée au
 * catalogue — une par rubrique. Recopier quarante lignes de réglages donnerait
 * deux listes qui divergeraient au premier ajout ; on les fabrique donc, et
 * seul le mode par DÉFAUT change.
 */
const NINJA_REGLAGES = (mode) => ([

            {
                id: 'mode', type: 'select', label: 'Ce qu\'on coupe', default: mode,
                // LE POURQUOI VA ICI, PAS DANS L'AIDE : une aide de réglage
                // tient en deux phrases courtes, et une épreuve le garde.
                // « Sommes ET produits » est le seul mode où l'élève doit
                // CHOISIR sa règle avant de l'appliquer — et appliquer celle
                // du produit à une somme est l'erreur reine de la 4ᵉ.
                aide: 'Cinq règles pour le même geste. « Zéros inutiles » travaille l\'écriture décimale ; les autres, le signe d\'un calcul de relatifs — et « sommes ET produits » fait CHOISIR la règle.',
                options: [
                    { value: 'negatifs', label: 'Les sommes négatives' },
                    { value: 'positifs', label: 'Les sommes positives (au tir)' },
                    { value: 'produits', label: 'Les produits négatifs' },
                    { value: 'meles', label: 'Les résultats négatifs — sommes ET produits' },
                    { value: 'zeros', label: 'Les zéros inutiles' }
                ]
            },
            {
                id: 'vitesse', type: 'select', label: 'Allure', default: 'normale',
                aide: 'Le temps de vol, pas la difficulté du calcul. « Posée » laisse un tiers de temps en plus pour lire et décider — c\'est souvent ce qu\'il faut la première fois.',
                options: [
                    // UN CRAN DE PLUS QUE « Tranquille ». Rémy : « il faudrait
                    // aussi pour les exercices à chrono rajouter encore une
                    // option qui est plus lente que le plus bas ». Le facteur
                    // vit dans `core/allure.js` ; cette liste n'est que le
                    // menu, et les deux doivent offrir les mêmes crans.
                    { value: 'ralenti', label: 'Au ralenti — deux fois et demie le temps' },
                    { value: 'tranquille', label: 'Tranquille — tout le temps de réfléchir' },
                    { value: 'posee', label: 'Posée — un tiers de temps en plus' },
                    { value: 'normale', label: 'Normale' },
                    { value: 'rapide', label: 'Rapide — pour ceux qui s\'ennuient' }
                ]
            },
            {
                id: 'vies', type: 'select', label: 'Vies',
                options: [{ value: 1, label: '1 vie' }, { value: 3, label: '3 vies' }, { value: 5, label: '5 vies' }],
                default: 3
            },
            {
                id: 'parVague', type: 'select', label: 'Objets par vague',
                options: [{ value: 3, label: '3' }, { value: 5, label: '5' }, { value: 7, label: '7' }],
                default: 5
            }
]);

const REL = TAGS.SOUS_DOMAINE.RELATIFS;
const MENTAL = TAGS.SOUS_DOMAINE.CALCUL_MENTAL;
const LITT = TAGS.SOUS_DOMAINE.LITTERAL;
const SIXIEME = TAGS.NIVEAU.SIXIEME;
const CM2 = TAGS.NIVEAU.CM2;
const CINQUIEME = TAGS.NIVEAU.CINQUIEME;
const QUATRIEME = TAGS.NIVEAU.QUATRIEME;
const TROISIEME = TAGS.NIVEAU.TROISIEME;
// Le chapitre « développer » enjambe le collège et le lycée : la double
// distributivité se voit en 3ème et se réutilise en Seconde pour factoriser.
const SECONDE = TAGS.NIVEAU.SECONDE;

export const numerationExercises = [
    // --- Écriture des nombres (fiche § 1, 2, 3, 19) ---
    // Un seul exercice, et non trois. « Les Grands Nombres » et « Dixièmes et
    // Centièmes » n'étaient pas d'autres exercices : c'était CELUI-CI avec
    // `max` poussé au million et `decimaux` sur « toujours » — deux réglages
    // que le générateur offrait déjà et que personne ne pouvait atteindre,
    // faute d'être exposés. Les anciens titres passent en mots-clefs pour que
    // la recherche continue de mener ici.
    {
        id: 'num-lettres',
        cree: '2026-07-29',
        consignePapier: "Écris en chiffres.",
        colonnesPapier: 2,
        title: 'Des Lettres aux Chiffres',
        generatorId: 'num.lettres', activityId: 'numpad',
        params: { max: 1000, decimaux: 'non' },
        motsClefs: ['grands nombres', 'millions', 'milliers', 'dixièmes', 'centièmes', 'décimaux'],
        tags: { chemin: [D, NUM], niveaux: [CM2, SIXIEME] },
        instruction: "Lis le nombre écrit en toutes lettres et saisis-le en chiffres. "
            + "Le réglage « Jusqu'à » monte jusqu'au million ; « Rangs décimaux » ajoute les dixièmes et les centièmes."
    },

    // --- Rang des chiffres (fiche § 17, 27) ---
    {
        id: 'num-rang',
        cree: '2026-07-29',
        consignePapier: "",
        title: 'Chasse au Chiffre',
        generatorId: 'num.chiffre-rang', activityId: 'bubbles',
        params: { partie: 'entière', decimales: 2 },
        motsClefs: ['rang', 'dizaines', 'dixièmes', 'centièmes', 'partie décimale'],
        tags: { chemin: [D, NUM], niveaux: [CM2, SIXIEME] },
        instruction: "Trouve le chiffre qui occupe le rang demandé. Passe « Rangs interrogés » sur « les deux » pour affronter le piège du chapitre : dizaines et dixièmes ne sont pas le même rang. Et le réglage « Taille des nombres » monte jusqu'aux centaines de milliards : le tableau de numération change alors de forme et prend celle du cahier — les CLASSES en bandeau (milliards, millions, mille, unités) et sous chacune trois colonnes c, d, u. Au-delà des milliers il n'y a plus de décimales : le chapitre des grands nombres est celui des entiers."
    },

    // --- La fraction décimale (demandée après une séance) ---
    //
    // RÉMY : « on a fait des exercices où il faut convertir 3,5 en 35/10 etc
    // et inversement ».
    //
    // LE CATALOGUE N'AVAIT RIEN, et c'est la lacune la plus surprenante du
    // chapitre : neuf exercices de fractions, cinq de décimaux, et pas un seul
    // qui dise que ce sont les MÊMES nombres. L'élève apprenait les deux
    // écritures côte à côte sans qu'on les lui montre jamais égales.
    {
        id: 'num-fraction-decimale', title: 'Virgule ou Fraction ?',
        cree: '2026-10-13',
        // LA FICHE, AVEC UN VRAI TRAIT DE FRACTION — Rémy : « Faire le pdf
        // pour … Virgule ou fractions ». L'exercice s'imprimait déjà, mais en
        // LIGNE DE TEXTE : « 441/100 = … » écrit à plat demande exactement ce
        // que cet exercice existe pour empêcher — lire une fraction comme deux
        // nombres séparés par une barre. Voir `fractionDecimale` dans
        // `js/ui/fiches/nombres.js`.
        printable: 'fractionDecimale',
        consignePapier: 'Complète l\'égalité entre l\'écriture à virgule et la fraction.',
        colonnesPapier: 3,
        generatorId: 'num.fraction-decimale', activityId: 'numpad',
        // LES DEUX SENS, ET LES DEUX TROUS, DÈS LE DÉPART. Un réglage par
        // défaut qui ne poserait qu'un seul sens enseignerait une recette —
        // c'est précisément ce que cet exercice existe pour empêcher. Le
        // professeur peut les figer pour une remédiation de dix minutes.
        // LES TROIS RANGS COCHÉS, MILLIÈMES COMPRIS — arbitrage de Rémy, le
        // 13 octobre : « cocher par défaut ». Les millièmes existaient dès le
        // premier jour mais partaient décochés, si bien qu'un élève n'en
        // voyait AUCUN tant que le professeur ne les demandait pas. Un rang
        // disponible et jamais tiré est un rang absent.
        params: { sens: 'les-deux', trou: 'les-deux',
            rangs: ['dixiemes', 'centiemes', 'milliemes'], maxEntier: 9, piegeZero: true },
        motsClefs: ['fraction décimale', 'dixièmes', 'centièmes', 'millièmes',
            'écriture à virgule', 'numérateur', 'dénominateur'],
        tags: { chemin: [D, NUM], niveaux: [CM2, SIXIEME] },
        instruction: 'Un nombre à virgule EST une fraction décimale : 3,5 = 35/10. '
            + 'Le numérateur est le nombre écrit sans sa virgule, et le dénominateur '
            + 'porte autant de zéros qu\'il y a de chiffres après la virgule. '
            + 'Attention au zéro qui tient le rang : 7/100 fait 0,07, pas 0,7.'
    },

    // --- Décimaux (fiche § 5, 6) ---
    {
        id: 'num-parties',
        colonnesPapier: 2,
        cree: '2026-07-29',
        consignePapier: "",
        title: 'Entière ou Décimale ?',
        generatorId: 'num.parties', activityId: 'bubbles',
        params: {},
        tags: { chemin: [D, DEC], niveaux: [SIXIEME] },
        instruction: "La virgule sépare les deux parties du nombre. Laquelle te demande-t-on ?"
    },
    {
        id: 'num-zeros',
        cree: '2026-07-29',
        consignePapier: "Enlève les zéros inutiles.",
        colonnesPapier: 3,
        title: 'La Chasse aux Zéros',
        generatorId: 'num.zeros', activityId: 'numpad',
        params: {},
        tags: { chemin: [D, DEC], niveaux: [SIXIEME] },
        instruction: "Enlève les zéros inutiles — mais seulement ceux qui ne changent rien !"
    },

    {
        // COMPTER L'ARGENT — Rémy : « j'aimerai bien aussi un exercice où il
        // faut compter l'argent et par exemple si j'ai 7 centimes, il faut
        // marquer 0,07 ».
        //
        // CE N'EST PAS UN EXERCICE SUR L'ARGENT, C'EST L'EXERCICE SUR LES
        // RANGS DÉCIMAUX — et l'euro en est le meilleur support qui existe :
        // il a exactement deux décimales, la pièce de 1 centime EST le
        // centième, et l'élève a déjà tenu ces pièces dans sa main.
        //
        // IL FAUT TAPER LA RÉPONSE, ET C'EST LE SUJET. Un QCM où l'on choisit
        // entre 0,07 et 0,7 pose une question VOISINE mais pas celle-là : « il
        // faut marquer 0,07 » demande d'ÉCRIRE le zéro qui tient le rang. D'où
        // le pavé numérique, et sa virgule (`meta.decimal`).
        id: 'num-argent',
        cree: '2026-10-15',
        consignePapier: 'Écris le prix en euros.',
        colonnesPapier: 3,
        title: 'Compter l\'Argent',
        generatorId: 'num.argent', activityId: 'numpad',
        motsClefs: ['argent', 'euros', 'centimes', 'prix', 'monnaie', 'pièces',
            'billets', 'centièmes', 'dixièmes', 'virgule'],
        tags: { chemin: [D, DEC], niveaux: [CM2, SIXIEME] },
        instruction: "Neuf marches, en trois temps. On écrit d'abord des centimes seuls (7 centimes, c'est 0,07 € — le zéro des dixièmes n'est pas décoratif), puis des dizaines de centimes, qui sont le piège INVERSE (70 centimes, c'est 0,70 € et non 0,07 €), puis des euros ET des centimes. LE DERNIER TEMPS COMPTE DE VRAIES PIÈCES : un tas est dessiné, à sa vraie taille et dans son vrai métal, et il faut trouver le total — c'est la seule façon de rencontrer les pièces de 20 et de 2 centimes. Le deuxième indice est un tableau de rangs qui montre où va chaque chiffre."
    },

    {
        // LES PETITS PROBLÈMES D'ARGENT — Rémy : « et après tu peux faire des
        // petits problèmes avec calcul », puis « Dans la même catégorie que
        // les billets, l'argent et les prix ».
        //
        // POURQUOI UN EXERCICE DE PLUS, ALORS QUE « HISTOIRES EN PAGAILLE »
        // EXISTE. Vérifié avant d'écrire : ses onze familles travaillent des
        // prix ENTIERS. Or la monnaie rendue sur un billet de 10 € pour un
        // article à 7,40 € est exactement l'endroit où un élève de sixième
        // écrit 3,60 au lieu de 2,60 — ou 2,6 au lieu de 2,60. C'est le rang
        // décimal de « Compter l'Argent », mais dans un problème.
        id: 'num-argent-problemes',
        cree: '2026-10-15',
        consignePapier: 'Lis bien, écris ton calcul, puis la réponse avec son unité.',
        lignesReponsePapier: 2,
        colonnesPapier: 1,
        title: 'Histoires d\'Argent',
        generatorId: 'num.argent-problemes', activityId: 'numpad',
        motsClefs: ['problème', 'argent', 'monnaie', 'euros', 'prix', 'rendre la monnaie',
            'acheter', 'payer', 'reste', 'combien'],
        tags: { chemin: [D, DEC], niveaux: [CM2, SIXIEME] },
        instruction: "Huit situations qu'on rencontre vraiment à une caisse. On commence par une seule opération — le total de deux achats, ce qu'il reste, la monnaie rendue —, puis on multiplie et on partage : plusieurs articles identiques, le prix d'un seul, et combien on peut en acheter avec ce qu'on a. Les deux dernières demandent DEUX calculs : payer deux choses avec un billet, et savoir combien il manque. Les prix sont des décimaux, et c'est tout le sujet : la monnaie rendue sur un billet de 10 € est l'endroit où l'on écrit 3,60 au lieu de 2,60."
    },

    // ── DÉCOMPOSER, PGCD ET PPCM — LE CHAPITRE DE TROISIÈME ────────────────
    //
    // RÉMY : « J'aimerai bien des exercices pour décomposer un nombre et pgcd
    // et ppcm niveau 3ème. Des exercices d'application direct et des petits
    // problèmes ».
    //
    // DEUX ENTRÉES, ET C'EST SA DEMANDE MOT POUR MOT. Le même générateur, deux
    // portes : l'une ouvre sur les marches de technique, l'autre sur les
    // problèmes seuls. Un seul exercice portant les dix marches aurait obligé
    // à décocher sept cases pour donner un travail de problèmes — c'est-à-dire
    // à faire à la main, chaque fois, ce qu'une seconde entrée fait une fois.
    {
        id: 'num-pgcd-ppcm',
        cree: '2026-10-20',
        consignePapier: 'Décompose, puis réponds.',
        colonnesPapier: 2,
        title: 'Décomposer, PGCD et PPCM',
        generatorId: 'num.pgcd-ppcm', activityId: 'numpad',
        // DIX-SEPT MARCHES, ET LE PETIT BAIN D'ABORD. Rémy, une heure après la
        // première version : « le décomposer pgcd et ppcm est bien trop
        // difficile ! ». Les sept marches d'alors étaient toutes au niveau d'un
        // exercice de fin de chapitre, et la première était la plus dure — « 91
        // est-il premier ? ».
        //
        // ON NE DÉCOUPE PAS EN DEUX EXERCICES pour autant : `decoupeMarches`
        // partage les questions DANS L'ORDRE de la progression, et en donne une
        // chacune aux PREMIÈRES quand il y en a moins que de marches. Dix
        // questions sur dix-sept marches jouent donc les dix premières, c'est-à-
        // dire le petit bain, sans aucun réglage ; et le temps C se coche d'un
        // geste quand on veut le haut de l'escalier.
        params: { marches: ['divisible', 'qui-divise', 'liste-diviseurs', 'premier-petit',
            'par-quoi', 'le-quotient', 'decomposer-petit', 'premier', 'decomposer',
            'recomposer', 'pgcd-liste', 'ppcm-liste', 'exposant', 'pgcd', 'ppcm',
            'entre-eux', 'irreductible'] },
        motsClefs: ['pgcd', 'ppcm', 'décomposition', 'facteurs premiers', 'premier',
            'diviseur', 'multiple', 'irréductible', 'premiers entre eux', 'arithmétique',
            'divisibilité', 'critère', 'troisième', '3ème'],
        tags: { chemin: [D, MENTAL], niveaux: [TROISIEME] },
        instruction: "Dix-sept marches, et un escalier qui commence en bas. Le temps A se répond SANS MÉTHODE, par les tables : divisible ou non, lequel divise, la liste des diviseurs, premier ou non sous trente. Le temps B décompose, et en deux gestes d'abord — par quel premier commencer, puis la première division — avant de demander l'écriture entière. Le temps C calcule le PGCD et le PPCM, et là encore il commence par le SENS : les deux listes de diviseurs sont écrites, on y cherche le plus grand commun ; les deux listes de multiples aussi, on y cherche le premier commun. La règle des exposants ne vient qu'après, et une marche la fait LIRE avant qu'on l'applique. Les deux dernières sont les deux usages du PGCD en troisième : « premiers entre eux ? » et la fraction irréductible. Un parcours court joue les premières marches : il suffit de régler le nombre de questions."
    },
    {
        id: 'num-pgcd-ppcm-problemes',
        cree: '2026-10-20',
        consignePapier: 'Lis bien, écris ton calcul, puis la réponse.',
        lignesReponsePapier: 2,
        colonnesPapier: 1,
        title: 'Problèmes de PGCD et de PPCM',
        generatorId: 'num.pgcd-ppcm', activityId: 'numpad',
        params: { marches: ['melange'] },
        motsClefs: ['problème', 'pgcd', 'ppcm', 'paquets', 'bouquets', 'ensemble',
            'carrelage', 'dalles', 'troisième', '3ème'],
        tags: { chemin: [D, MENTAL], niveaux: [TROISIEME] },
        instruction: "Trois situations, et elles sont MÉLANGÉES exprès : savoir calculer les deux ne sert à rien si l'on ne sait pas lequel l'énoncé demande, et c'est là que le contrôle se joue. La règle tient en une phrase : on PARTAGE en parts égales sans reste, donc on cherche un diviseur commun, donc le PGCD — et la réponse est plus PETITE que les nombres de départ ; on ATTEND que deux rythmes se retrouvent, ou l'on AGRANDIT jusqu'à ce que ça tombe juste, donc un multiple commun, donc le PPCM — et la réponse est plus GRANDE. Un élève dont la réponse est du mauvais côté s'est trompé de notion, pas de calcul."
    },

    // --- Décomposition et conversions (fiche § 10, 11, 18, 20, 21) ---
    {
        id: 'num-decomposition',
        cree: '2026-07-29',
        consignePapier: "Complète.",
        title: 'Décomposer, Recomposer',
        generatorId: 'num.decomposition', activityId: 'numpad',
        params: { sens: 'libre' },
        motsClefs: ['décomposition', 'grands nombres', 'milliards', 'millions'],
        tags: { chemin: [D, NUM], niveaux: [SIXIEME] },
        instruction: "Retrouve le nombre, ou le terme qui manque dans sa décomposition. Le réglage « Taille des nombres » monte jusqu'aux centaines de milliards. On ne pose jamais plus de quatre termes, quelle que soit la taille : ce sont donc des nombres TROUÉS — « 100 000 000 + 80 000 000 + 8 » —, et les zéros qu'on ne voit pas sont exactement ce qui se travaille."
    },
    {
        id: 'num-conversion', title: 'Dizaines, Centaines, Milliers',
        cree: '2026-07-29',
        generatorId: 'num.conversion', activityId: 'numpad',
        params: { decimaux: 'non' },
        motsClefs: ['conversions décimales', 'dixièmes', 'centièmes'],
        tags: { chemin: [D, NUM], niveaux: [SIXIEME] },
        instruction: "Combien font 785 centaines ? Convertis en unités. "
            + "Le réglage « Nombres décimaux » ajoute les dixièmes et les centièmes."
    },

    // --- Numération égyptienne (fiche § 8, 9) ---
    {
        id: 'num-egypte', title: 'Les Nombres des Pharaons',
        colonnesPapier: 3,
        cree: '2026-07-29',
        generatorId: 'num.egypte', activityId: 'numpad',
        // SUR LE PAPIER : les glyphes tracés au PDF, à partir du dessin de
        // Rémy. Deux sens — lire les symboles, ou les écrire ; c'est en les
        // CHOISISSANT qu'on découvre que leur position ne compte pas.
        printable: 'egypte', printGeneratorId: 'num.egypte-fiche',
        printParams: { max: 10000, sens: 'lire' },
        consignePapier: 'Quel nombre est écrit ?',
        params: { max: 10000 },
        motsClefs: ['égypte', 'hiéroglyphes'],
        tags: { chemin: [D, NUM], niveaux: [SIXIEME] },
        instruction: "Bâton = 1, anse = 10, corde = 100, lotus = 1 000, doigt = 10 000. Additionne !"
    },
    {
        id: 'num-egypte-qcm', title: 'Hiéroglyphes Express',
        cree: '2026-07-29',
        generatorId: 'num.egypte', activityId: 'bubbles',
        // SUR LE PAPIER : les glyphes tracés au PDF, à partir du dessin de
        // Rémy. Deux sens — lire les symboles, ou les écrire ; c'est en les
        // CHOISISSANT qu'on découvre que leur position ne compte pas.
        printable: 'egypte', printGeneratorId: 'num.egypte-fiche',
        printParams: { max: 10000, sens: 'ecrire' },
        consignePapier: 'Écris chaque nombre en hiéroglyphes.',
        params: { max: 1000 },
        motsClefs: ['égypte', 'hiéroglyphes'],
        tags: { chemin: [D, NUM], niveaux: [CM2, SIXIEME] },
        instruction: "Lis le nombre égyptien et choisis la bonne réponse."
    },

    // --- Ordre de grandeur (fiche § 23, 24) ---
    {
        id: 'num-ordre-grandeur',
        cree: '2026-07-29',
        consignePapier: "Donne l'ordre de grandeur.",
        colonnesPapier: 3,
        title: 'À Peu Près',
        generatorId: 'num.ordre-grandeur', activityId: 'bubbles',
        params: { decimaux: 'non' },
        motsClefs: ['virgule', 'arrondi', 'entier le plus proche'],
        tags: { chemin: [D, MENTAL], niveaux: [SIXIEME] },
        instruction: "Donne le nombre rond le plus proche : c'est l'ordre de grandeur. "
            + "Avec « Nombres décimaux », on cherche l'entier le plus proche : 7,98 est presque 8."
    },

    // --- La valeur approchée : par défaut, par excès, arrondie ---
    //
    // Rémy, au bout d'une remarque sur le disque : « D'ailleurs tu feras un
    // exercice d'arrondi avec valeur par excès, valeur par défaut, valeur
    // approchée (au dixième, centième, millième). » Il l'a demandé LÀ, et ce
    // n'est pas un hasard : l'erreur d'arrondi du disque est celle-ci, et elle
    // n'a rien à voir avec les disques.
    //
    // « À PEU PRÈS » EST À CÔTÉ, ET CE N'EST PAS LE MÊME EXERCICE. L'ordre de
    // grandeur cherche le nombre ROND le plus proche pour vérifier un calcul ;
    // ici on cherche une valeur au RANG demandé, et l'on distingue trois mots
    // que l'ordre de grandeur confond exprès.
    {
        id: 'num-arrondi',
        cree: '2026-09-07',
        title: 'Par Défaut, par Excès, Arrondi',
        generatorId: 'num.arrondi', activityId: 'numpad',
        consignePapier: 'Donne la valeur demandée. Tu peux écrire l\'encadrement au brouillon.',
        // UNE SEULE COLONNE — Rémy, après relecture du polycopié : « par
        // défaut : 1 colonne ». J'en donnais deux, en me disant qu'un nombre à
        // recopier laissait la place d'écrire la valeur en face. C'est vrai du
        // NOMBRE et faux de la QUESTION : « 3,478 arrondi au centième » tient
        // sur une demi-largeur, mais « la valeur approchée par excès au
        // dixième de 12,0649 » n'y tient pas, et la question se coupait en
        // deux au milieu d'un mot.
        colonnesPapier: 1,
        // LES CINQ ÉTAPES SONT COCHÉES AU DÉPART, l'unité comprise. Rémy a
        // nommé le dixième, le centième et le millième ; l'unité est la marche
        // d'avant, celle où l'on voit l'encadrement sans virgule du tout, et
        // elle prépare les trois autres en deux minutes. Le professeur la
        // décoche s'il l'a déjà passée.
        //
        // ET ON NE LA RETIRE PAS PAR `params` : la fiche ne lit pas `params`,
        // elle lit `printParams` — l'écran et le papier auraient alors deux
        // progressions différentes sans que rien ne le dise.
        motsClefs: ['arrondi', 'valeur approchée', 'par défaut', 'par excès', 'troncature',
            'encadrement', 'dixième', 'centième', 'millième', 'décimal'],
        tags: { chemin: [D, NUM], niveaux: [SIXIEME, CINQUIEME] },
        instruction: 'Un nombre décimal est toujours pris ENTRE DEUX voisins du rang qu\'on '
            + 'demande : au centième, 3,1416 est entre 3,14 et 3,15. La valeur approchée par '
            + 'DÉFAUT est celle du dessous — on garde les chiffres jusqu\'au rang, on coupe le '
            + 'reste. La valeur approchée par EXCÈS est celle du dessus. La valeur ARRONDIE est '
            + 'celle des deux dont on est le plus PROCHE : on regarde le chiffre qui SUIT le '
            + 'rang, et lui seul — 5 ou plus, on monte ; moins de 5, on reste en dessous. '
            + 'ARRONDIR N\'EST PAS COUPER, et c\'est là que tout se joue : les deux donnent le '
            + 'même résultat une fois sur deux, ce qui laisse croire longtemps qu\'on sait faire.'
    },

    // --- L'arrondi sur la droite graduée ---
    //
    // Rémy, 29 novembre : « clique sur la valeur arrondie de 2,52 au dixième et
    // sur l'axe on voit le 2,52 placé entre 2,5 et 2,6 […] il faut que
    // visuellement l'élève comprenne ». Un exercice À CÔTÉ du précédent, pas à
    // sa place : celui-là fait écrire la valeur, celui-ci la fait VOIR. Rien
    // ne se tape — on touche des traits déjà tracés. Voir core/arrondiDroite.js.
    //
    // PAS DE FICHE PAPIER pour l'instant : l'exercice est le geste de toucher
    // le trait, et un polycopié en ferait « entoure la bonne réponse ».
    {
        id: 'num-arrondi-droite',
        cree: '2026-11-29',
        title: 'L\'Arrondi sur la Droite',
        generatorId: 'num.arrondi-droite', activityId: 'arrondi-droite',
        skills: ['num.arrondi'],
        motsClefs: ['arrondi', 'arrondir', 'droite graduée', 'axe', 'encadrement', 'milieu',
            'le plus proche', 'dixième', 'centième', 'unité', 'valeur approchée'],
        tags: { chemin: [D, NUM], niveaux: [SIXIEME, CINQUIEME] },
        instruction: 'Le nombre est placé sur une droite graduée, entre deux traits. Arrondir, '
            + 'c\'est choisir celui des deux traits qui est le plus PROCHE du nombre. D\'abord tu '
            + 'encadres : tu touches le trait juste avant, puis celui juste après — 2,52 est entre '
            + '2,5 et 2,6. Ensuite la loupe agrandit ce morceau, et tu VOIS lequel est le plus près : '
            + '2,52 est à 0,02 de 2,5 et à 0,08 de 2,6, donc 2,52 arrondi au dixième, c\'est 2,5. '
            + 'Pile au milieu — 2,55 —, on prend celui du DESSUS : 2,6.'
    },

    // --- Les critères de divisibilité (sixième, bloc 8) ---
    //
    // RÉMY, dans sa progression de sixième : « les critères de divisibilité
    // par 2, 5, 10 ». Et ma note de travail disait déjà comment le faire —
    // « réutiliser les marches d'entrée du PGCD ».
    //
    // ON NE RÉÉCRIT DONC PAS UN GÉNÉRATEUR. « Décomposer, PGCD et PPCM »
    // ouvre par trois marches qui sont exactement ce chapitre-ci — est-ce
    // divisible, lequel divise, la liste des diviseurs — mais cet exercice est
    // étiqueté TROISIÈME, et un professeur de sixième ne le voit pas. Un
    // second exercice, sur le même générateur, avec ces trois marches cochées
    // et la bonne étiquette de niveau : il travaille, et il se trouve.
    //
    // C'EST LE MÊME GÉNÉRATEUR, DONC LA MÊME PROGRESSION. Le jour où les
    // marches d'entrée changent, les deux exercices changent ensemble — ce
    // qu'une copie n'aurait jamais fait.
    {
        id: 'num-divisibilite',
        cree: '2026-10-21',
        consignePapier: 'Réponds.',
        // DEUX COLONNES, ET C'EST LUI QUI L'A VU SUR PAPIER. Rémy, carnet de
        // son relevé du 23 octobre : « met l'impression sur deux colonnes ».
        // Trois colonnes coupaient les questions les plus longues de ce
        // chapitre — « Les diviseurs de 42 sont : 1, 2, 3, 6, 7, 14, ?, 42 » —
        // en quatre lignes hachées.
        colonnesPapier: 2,
        title: 'Divisible, oui ou non ?',
        generatorId: 'num.pgcd-ppcm', activityId: 'bubbles',
        params: { marches: ['divisible', 'qui-divise', 'liste-diviseurs'] },
        motsClefs: ['divisible', 'diviseur', 'critère', 'multiple', 'pair'],
        tags: { chemin: [D, MENTAL], niveaux: [CM2, SIXIEME, CINQUIEME] },
        instruction: "Un nombre est divisible par 2 s'il se termine par 0, 2, 4, 6 ou 8 ; par 5 s'il se termine par 0 ou 5 ; par 10 s'il se termine par 0 ; par 3 si la somme de ses chiffres est elle-même divisible par 3. Ces critères se lisent sur l'ÉCRITURE du nombre, sans poser la moindre division — c'est ce qui les rend utiles. Les mêmes marches ouvrent « Décomposer, PGCD et PPCM », en troisième : ce sont les mêmes questions, apprises ici pour elles-mêmes."
    },

    // --- La division euclidienne (sixième, bloc 8) ---
    //
    // RÉMY, dans sa progression de sixième. Le logiciel savait poser une
    // division et savait les fractions ; il ne savait pas ce qui les RELIE —
    // le reste.
    //
    // 47 = 6 × 7 + 5, AVEC 0 ⩽ 5 < 6. La condition sur le reste n'est pas une
    // formalité d'adulte : c'est elle qui rend le couple unique, et c'est elle
    // qui attrape l'erreur la plus fréquente — un quotient trop petit laisse
    // un reste plus GRAND que le diviseur, et la division n'est pas finie.
    // La dernière marche donne son sens à tout le reste : 47/6 n'est pas
    // « 7 et des poussières », c'est 7 + 5/6, exactement.
    {
        id: 'num-euclidienne',
        cree: '2026-10-21',
        consignePapier: 'Complète.',
        colonnesPapier: 2,
        title: 'Quotient et Reste',
        generatorId: 'num.euclidienne', activityId: 'bubbles',
        motsClefs: ['division euclidienne', 'quotient', 'reste', 'dividende', 'diviseur', 'fraction'],
        tags: { chemin: [D, MENTAL], niveaux: [CM2, SIXIEME, CINQUIEME] },
        instruction: "Une division euclidienne donne DEUX nombres : un quotient et un reste, liés par l'égalité « dividende = diviseur × quotient + reste ». Le reste est toujours PLUS PETIT que le diviseur — s'il ne l'est pas, la division n'est pas finie, et c'est l'erreur la plus fréquente. La dernière marche montre le lien avec les fractions : 47 = 6 × 7 + 5 s'écrit aussi 47/6 = 7 + 5/6."
    },

    // --- Inégalité large ou stricte, et encadrement (sixième, bloc 3) ---
    //
    // RÉMY, dans sa progression de sixième. Le logiciel savait COMPARER deux
    // nombres — choisir entre <, = et > — mais jamais distinguer < de ⩽.
    //
    // « 7 ⩽ 7 » EST VRAI, et c'est la phrase qui fait trébucher une classe
    // entière. Elle n'est pas un détail de notation : tout le collège s'appuie
    // dessus — un encadrement, une condition d'arrêt, plus tard un
    // intervalle. L'élève qui lit ⩽ comme « strictement plus petit, ou alors
    // je ne sais pas » se trompera sur chacun.
    {
        id: 'num-encadrement',
        cree: '2026-10-21',
        // LA CONSIGNE SUIT CE QUE LA FEUILLE DEMANDE VRAIMENT. Elle annonçait
        // « VRAI ou FAUX » du temps où la feuille recopiait les bulles de
        // l'écran ; depuis que le signe est à compléter (voir
        // `core/generators/encadrement.js`), elle décrivait un exercice qui
        // n'y est plus. Une consigne fausse coûte plus cher qu'une consigne
        // absente : l'élève la croit.
        consignePapier: 'Complète par <, > ou =, puis complète les encadrements.',
        colonnesPapier: 2,
        title: 'Plus Petit, Plus Grand… ou Égal',
        generatorId: 'num.encadrement', activityId: 'bubbles',
        motsClefs: ['inégalité', 'stricte', 'large', 'encadrer', 'encadrement', 'comparer', 'ou égal'],
        tags: { chemin: [D, DEC], niveaux: [CM2, SIXIEME, CINQUIEME] },
        instruction: "La barre SOUS le signe veut dire « ou égal » : ⩽ se lit « plus petit OU ÉGAL ». C'est pour cela que « 7 ⩽ 7 » est VRAI alors que « 7 < 7 » est faux — et une question sur trois porte justement sur deux nombres égaux, parce que c'est le seul cas où les deux signes ne disent pas la même chose. Encadrer, ensuite, c'est écrire DEUX inégalités d'un coup : on cherche le voisin juste en dessous, puis celui juste au-dessus, au rang demandé."
    },

    // --- La loupe sur la droite graduée (fiche 4ᵉ § C) ---
    // Entre 3 et 4 les dixièmes, entre 3,5 et 3,6 les centièmes : le même
    // geste à deux échelles. C'est ainsi qu'on installe l'idée qu'entre deux
    // décimaux il y en a toujours d'autres — le tableau de numération, lui,
    // ne la donne jamais.
    {
        id: 'num-graduations',
        cree: '2026-08-17',
        consignePapier: "Écris l'abscisse du point.",
        colonnesPapier: 2,
        title: 'La Loupe sur la Droite',
        // SUR LE PAPIER, L'AXE SE DESSINE. Sans rendu imprimé, la feuille
        // sortait la question toute seule — « Sur l'axe ci-dessus, écris
        // l'abscisse du point » — au-dessus de rien. Elle était donc, mot pour
        // mot, impossible à faire.
        printable: 'graduation',
        generatorId: 'num.graduations', activityId: 'numpad',

        motsClefs: ['graduation', 'abscisse', 'décimaux', 'intercaler', 'axe', 'centièmes', 'loupe'],
        tags: { chemin: [D, DEC], niveaux: [CM2, SIXIEME, CINQUIEME, QUATRIEME] },
        instruction: "Entre les deux grands traits, l'axe est coupé en DIX. On compte les INTERVALLES depuis le trait de gauche, jamais les traits. Puis on recommence un cran plus bas : entre 3,5 et 3,6, il y a encore dix intervalles, et un intervalle vaut 0,01. Le réglage « Le pas de la graduation » permet de rester aux centièmes du début à la fin."
    },

    // --- GRADUER UN AXE (sa page « Ordre · Axe », exercices 13 et 15) ---
    //
    // RÉMY envoie une page de ses fiches et demande : « on a ce genre
    // d'exercice ? ». Deux de ses trois colonnes étaient couvertes — « La
    // Loupe sur la Droite » LIT une abscisse, « Le Dessin Gradué » POSE un
    // point. La troisième ne l'était pas.
    //
    // LIRE UNE CROIX ET GRADUER NE SONT PAS LE MÊME SAVOIR. Lire se fait en
    // comptant des intervalles jusqu'à la croix ; graduer demande de tenir le
    // pas sur toute la longueur de l'axe. Un élève peut lire juste et, à qui
    // lui demande la graduation suivante de 8,13, répondre 8,14 puis 8,15.
    //
    // LA MÊME COMPÉTENCE QUE LA LOUPE, et c'est voulu : les deux citent
    // `num.dec.graduations`, pour que le bilan les réunisse.
    {
        id: 'num-graduer-axe',
        cree: '2026-11-13',
        title: 'Graduer un Axe',
        consignePapier: 'Complète les graduations.',
        colonnesPapier: 1,
        printable: 'graduer',
        generatorId: 'num.graduer-axe', activityId: 'numpad',
        skills: ['num.dec.graduations'],
        motsClefs: ['graduation', 'graduer', 'axe', 'droite graduée', 'décimaux',
            'dixièmes', 'centièmes', 'millièmes', 'intercaler', 'compléter'],
        tags: { chemin: [D, DEC], niveaux: [CM2, SIXIEME, CINQUIEME] },
        instruction: "Les deux grands traits portent leur nombre ; entre eux, l'axe est coupé en DIX intervalles égaux. On lit d'abord le PAS : si l'axe va de 8,1 à 8,2, un intervalle vaut 0,01. Puis, pour chaque case, on compte les intervalles DEPUIS LE TRAIT DE GAUCHE — jamais les traits. Trois cases et non une : une seule se devine par symétrie, trois obligent à compter à chaque fois. Les trois marches sont les trois zooms — dixièmes entre deux entiers, centièmes entre deux dixièmes, millièmes entre deux centièmes — et elles montrent ce que le tableau de numération ne dit jamais : entre deux décimaux, il y en a toujours d'autres."
    },

    // --- Le dessin gradué (demandé par Rémy le 27 octobre) ---
    //
    // RÉMY, quatre captures d'une publication de collègues : « Tu pourrais
    // créer ce genre d'exercice pour vec des dessins simplifiées pour
    // téléphone portable et évidemment on peut relier les points etc… »
    //
    // LA MÊME COMPÉTENCE QUE « La Loupe sur la Droite », juste au-dessus, et
    // c'est voulu : les deux citent num.dec.graduations, pour que le bilan par
    // compétence les réunisse. La Loupe fait LIRE une abscisse ; celui-ci fait
    // POSER un point à une abscisse donnée — le même savoir dans l'autre
    // sens, et c'est ce sens-là qui résiste.
    {
        id: 'num-dessin-gradue',
        cree: '2026-10-27',
        title: 'Le Dessin Gradué',
        consignePapier: "Place les points, puis trace et colorie.",
        colonnesPapier: 1,
        printable: 'dessinGradue',
        generatorId: 'num.dessin-gradue', activityId: 'dessinGradue',
        // UN DESSIN NE SE RÉVISE PAS : refaire le même ne corrige pas la
        // lecture d'échelle qui l'avait raté. Ce qu'on remonte, c'est le
        // réglage des échelles, et cela se décide au catalogue — pas dans le
        // carnet d'erreurs.
        sansRevision: true,
        params: { nbQuestions: 2, dessin: 'tous', echelles: 'entiers', ecriture: 'nombre' },
        motsClefs: ['droite graduée', 'abscisse', 'graduation', 'échelle', 'placer',
            'dessin', 'points', 'relier', 'décimaux', 'coloriage'],
        tags: { chemin: [D, DEC], niveaux: [CM2, SIXIEME, CINQUIEME] },
        instruction: "Chaque droite a SON échelle, et elle change d'une ligne à l'autre : lis d'abord les deux nombres écrits sous ses bouts. Placer 0,4 sur une droite de 0 à 1 et 40 sur une droite de 0 à 100, c'est le même geste et deux nombres différents. On compte les INTERVALLES depuis le bout gauche, jamais les traits. Touche la droite à l'endroit voulu : le point se range sur la graduation la plus proche, et son abscisse se relit en dessous — pour que tu puisses te corriger AVANT de valider. Quand tout est posé, le dessin apparaît. Le réglage « Comment l'abscisse est écrite » demande le même nombre de plusieurs façons : « 0,4 », « quatre dixièmes », « 4/10 », « le double de 0,2 »."
    },

    // --- Pose la loupe (demandé le 14 novembre, refait le 16) ---
    //
    // RÉMY, après la cascade : « pour le zoom, il faudrait que ce soit l'élève
    // qui pose la loupe et gère le zoom quand il se rend compte que ca ne tombe
    // pas encore juste. »
    //
    // DANS LA CASCADE, LES TROIS AXES ÉTAIENT DONNÉS : l'élève lisait un
    // raisonnement déjà fait, et regardait quelqu'un d'autre zoomer. Ici c'est
    // lui qui promène le verre — « la croix est par là, je regarde ».
    //
    // LA PREMIÈRE VERSION ÉTIRAIT LA DROITE, ET IL L'A REFUSÉE : « je préfèrerai
    // que l'élève puisse avoir une loupe et que ce soit pas un étirement
    // vertical qui déforme la croix ». L'étirement ne tirait que l'horizontale,
    // et la croix — un X — devenait un X aplati. Une loupe agrandit les deux
    // directions du même facteur : une croix y reste une croix.
    //
    // ON S'ARRÊTE DONC AUX CENTIÈMES, et c'est un échange : une loupe a une
    // puissance, et elle l'a une fois pour toutes. Les millièmes sont servis par
    // « L'Axe au Centième », qui a un réglage pour eux.
    //
    // PAS DE FICHE PAPIER, ET CE N'EST PAS UN OUBLI : une feuille ne glisse pas.
    // Imprimer cet exercice donnerait un axe et une croix à lire, c'est-à-dire
    // « L'Axe au Centième », qui existe et qui est fait pour ça.
    {
        id: 'num-poser-la-loupe',
        cree: '2026-11-14',
        revisions: [
            {
                date: '2026-11-16',
                quoi: 'La loupe GLISSE au lieu d’étirer la droite. Rémy : « je préfèrerai '
                    + 'que l’élève puisse avoir une loupe et que ce soit pas un étirement '
                    + 'vertical qui déforme la croix ». On tape, elle s’y rend, et le trajet '
                    + 'se voit ; on tire, elle suit. La droite montre aussi ses centièmes, '
                    + 'pâles — c’est ce qui dit à quoi sert la loupe. On s’arrête aux '
                    + 'centièmes : les millièmes restent à « L’Axe au Centième ».'
            }
        ],
        title: 'Pose la Loupe',
        generatorId: 'num.poser-la-loupe', activityId: 'poserLaLoupe',
        skills: ['num.dec.graduations'],
        params: { nbQuestions: 6, marches: ['repere', 'pres', 'partout'] },
        motsClefs: ['droite graduée', 'abscisse', 'loupe', 'agrandir', 'graduation',
            'décimaux', 'centièmes', 'encadrer'],
        tags: { chemin: [D, DEC], niveaux: [CM2, SIXIEME, CINQUIEME] },
        instruction: "La droite va de 6 à 7 et ne porte que ses dixièmes ; la croix tombe entre deux d'entre eux. La droite porte aussi ses centièmes, mais tout pâles et vers le bas : on voit qu'il y en a dix par dixième, on ne peut pas les compter — c'est ce qui dit à quoi sert la loupe. L'élève TOUCHE la droite là où est la croix et la loupe s'y rend en glissant, trajet visible ; il peut aussi l'attraper et la tirer. Sous le verre, le morceau couvert apparaît agrandi six fois, avec ses petits traits des centièmes et un trait rouge au milieu de chaque dixième. Rien n'est déformé, c'est un agrandissement uniforme — la croix y garde sa forme et son épaisseur. Il la fait glisser jusqu'à la croix, repère le grand trait qui porte un nombre, compte les petits traits, et écrit l'abscisse au pavé. Poser le verre au mauvais endroit n'est pas compté comme une faute : on le promène autant qu'on veut, ce qui est jugé c'est le nombre écrit, une seule fois, à la fin. Les trois marches sont trois distances à un repère : pile sur le trait rouge, puis à un seul cran d'un repère, puis n'importe où — et la troisième seule contient 2, 3, 7 et 8, c'est-à-dire les quatre centièmes à deux crans d'un repère, qui est le plus loin qu'on puisse être quand il y en a un tous les cinq centièmes."
    },

    // --- L'axe au centième (demandé le 14 novembre) ---
    //
    // RÉMY, après avoir essayé la cascade de loupes : « Cascade de loupe, on
    // comprend pas trop en fait. » Et, dans le même souffle :
    //
    // > « on peut faire un exercice où on a un axe qui va de 8 à 9 donc 10
    // > séparations et entre chaque dixième encore dix séparations (avec un
    // > trait rouge pour les milieux) et on place un point et il faut lire »
    //
    // LA CASCADE RACONTAIT LE ZOOM EN TROIS TEMPS, et l'élève regardait
    // quelqu'un d'autre zoomer. Ici il n'y a pas de zoom : les deux précisions
    // sont là, ensemble, sur une seule droite.
    {
        id: 'num-lire-au-centieme',
        cree: '2026-11-14',
        title: 'L\u2019Axe au Centième',
        consignePapier: 'Écris l\u2019abscisse de chaque croix.',
        colonnesPapier: 1,
        printable: 'auCentieme',
        generatorId: 'num.lire-au-centieme', activityId: 'numpad',
        skills: ['num.dec.graduations'],
        params: { nbQuestions: 6, marches: ['reperes', 'cote', 'entre'], echelle: 'melange', points: '2' },
        motsClefs: ['droite graduée', 'abscisse', 'graduation', 'centième', 'dixième',
            'lire', 'décimaux', 'précision'],
        tags: { chemin: [D, DEC], niveaux: [CM2, SIXIEME, CINQUIEME] },
        instruction: "Les deux précisions sont sur la MÊME droite : un grand trait vaut un dixième, un petit trait vaut un centième. Lire 8,47, c'est aller au grand trait juste à gauche de la croix — il donne 8,4 — puis compter les petits traits à partir de lui. Le trait ROUGE est au milieu de chaque dixième : il en vaut cinq, et il évite de compter jusqu'à neuf sans se tromper. Les deux bouts seuls portent leur nombre, et c'est voulu : écrire 8,1 … 8,9 sous chaque grand trait donnerait la moitié de la réponse. Les trois marches ne changent pas la taille du nombre, elles changent la DISTANCE AU REPÈRE — sur un repère, à un ou deux traits, puis n'importe où."
    },

    // --- Ranger, et le mot apparaît (sa page « Ordre · Axe », exercice 17) ---
    //
    // LE TROISIÈME DES TROIS, ET C'EST LUI QUI SE CORRIGE TOUT SEUL. Rémy :
    // « on place les points, on range les abscisses dans l'ordre, et les
    // lettres donnent un mot. C'est un exercice qui se corrige tout seul : si
    // le mot ne sort pas, l'élève le sait avant le professeur. »
    //
    // SUR UNE SEULE DROITE, IL N'Y AURAIT RIEN À RANGER : l'ordre des points
    // serait l'ordre de gauche à droite. Le travail n'existe qu'avec plusieurs
    // ÉCHELLES, et c'est pour cela que les droites se chevauchent — à la
    // troisième marche, le même cran vaut 10, 1 ou 0,1 selon la droite.
    {
        id: 'num-ranger-le-mot',
        cree: '2026-11-13',
        title: 'Ranger, et le Mot Apparaît',
        consignePapier: 'Range les abscisses, puis recopie les lettres.',
        colonnesPapier: 1,
        printable: 'rangerLeMot',
        generatorId: 'num.ranger-le-mot', activityId: 'rangerLeMot',
        skills: ['num.dec.graduations'],
        params: { nbQuestions: 4, marches: ['deux', 'trois', 'melees'] },
        motsClefs: ['droite graduée', 'abscisse', 'graduation', 'échelle', 'ranger',
            'ordre croissant', 'comparer', 'décimaux', 'mot', 'lettres'],
        tags: { chemin: [D, DEC], niveaux: [CM2, SIXIEME, CINQUIEME] },
        instruction: "Les droites n'ont PAS la même échelle, et c'est tout l'exercice : un point dessiné loin à droite sur une droite qui va de 0 à 1 vaut moins qu'un point dessiné tout à gauche sur une droite qui va de 0 à 100. On lit donc d'abord les deux nombres des bouts de chaque droite, on en déduit ce que vaut un intervalle, puis on compte les intervalles depuis le bout GAUCHE — jamais les traits. On touche ensuite les points du plus petit au plus grand : chaque lettre vient se poser dans la case suivante, et le mot se construit sous les yeux de l'élève. Toucher un point déjà posé reprend sa lettre, et les suivantes se resserrent. Si le mot ne sort pas, il le sait avant vous : c'est la seule correction dont cet exercice ait besoin."
    },

    // --- Le vocabulaire du calcul (fiche 4ᵉ § 4, 5, 6, N) ---
    // Le seul chapitre où la bonne réponse ne se déduit de rien : elle se sait.
    // Un élève qui ignore « différence » rate une soustraction qu'il savait
    // faire — c'est un exercice de lecture déguisé en exercice de calcul.
    {
        id: 'num-vocabulaire',
        cree: '2026-08-17',
        consignePapier: "Complète.",
        colonnesPapier: 1,
        title: 'Le Mot Juste',
        generatorId: 'num.vocabulaire', activityId: 'bubbles',
        params: { volets: ['resultat', 'nombres', 'phrase-vers-calcul', 'calcul-vers-phrase', 'multiples', 'posee'] },
        motsClefs: ['somme', 'différence', 'produit', 'quotient', 'termes', 'facteurs',
            'dividende', 'vocabulaire', 'double', 'triple', 'moitié', 'traduire', 'phrase'],
        tags: { chemin: [D, MENTAL], niveaux: [SIXIEME, CINQUIEME, QUATRIEME] },
        instruction: "Somme, différence, produit, quotient : ces mots nomment le RÉSULTAT d'une opération, pas l'opération elle-même. Les nombres, eux, s'appellent les termes dans une addition et les facteurs dans une multiplication. Attention au petit mot de liaison : la somme de 3 ET 2, mais le produit de 3 PAR 2. Le réglage « Ce qu'on demande » permet de ne garder que la traduction phrase ↔ calcul."
    },

    // --- Questions flash (fiche § E, F, 29) ---
    {
        id: 'num-complement-10',
        cree: '2026-07-29',
        consignePapier: "Complète.",
        colonnesPapier: 4,
        title: 'Amis de 10',
        generatorId: 'num.complement', activityId: 'bubbles',
        params: { cible: [10] },
        tags: { chemin: [D, MENTAL], niveaux: [CM2, SIXIEME] },
        instruction: "Combien faut-il ajouter pour faire 10 ?"
    },
    {
        // LES PAIRES. Le complément est un réflexe, et un réflexe se construit
        // en CHERCHANT des paires, pas en répondant à des questions : une
        // table de cartes, on tape 3 puis 7, elles s'envolent. La table vidée,
        // une plus grande arrive.
        id: 'num-amis-de-dix',
        jeu: false, title: 'Les Amis de Dix',
        cree: '2026-08-12',
        activityId: 'dix',
        // Sur le papier, on TRACE le trait au lieu de taper deux cartes : c'est
        // la forme qu'on retrouve en évaluation.
        printable: 'paires', printGeneratorId: 'num.paires-fiche',
        sansRevision: true,
        skills: ['num.complement'],
        params: { cible: [10], vies: 3, mouvement: 'apres' },
        paramSchema: [
            {
                id: 'cible', type: 'multiselect', label: 'Compléter à',
                options: [10, 100, 1000], default: [10]
            },
            {
                id: 'vies', type: 'select', label: 'Vies',
                options: [
                    { value: 3, label: '3 vies' },
                    { value: 5, label: '5 vies' }
                ],
                default: 3
            },
            {
                id: 'mouvement', type: 'select', label: 'Les cartes qui bougent', default: 'apres',
                aide: 'Sur une table immobile, l\'élève retient où sont les cartes au lieu de '
                    + 'calculer. Dès qu\'elles dérivent, il ne reste que « quel nombre va avec '
                    + 'celui-là ». La dérive commence après deux tables.',
                options: [
                    { value: 'apres', label: 'Après deux tables vidées' },
                    { value: 'jamais', label: 'Jamais — table immobile' },
                    { value: 'toujours', label: 'Dès la première table' }
                ]
            }
        ],
        tags: { chemin: [D, MENTAL], niveaux: [CM2, SIXIEME] },
        instruction: "Toutes les cartes sont visibles, et chacune a son amie : tape deux cartes dont la somme fait la cible. Ne cherche pas au hasard — choisis UNE carte, calcule ce qui lui manque, puis cherche ce nombre des yeux. Au bout de deux tables vidées, les cartes se mettent à DÉRIVER : on ne peut plus retenir où elles sont, il faut vraiment calculer."
    },
    {
        // LE CANON. Le complément se PRÉPARE avant de tirer : un boulet
        // ennemi porte 23, la cible est 100, on charge 77 au pavé, on touche
        // le boulet, et le nôtre part à sa rencontre. Somme juste : explosion.
        // Fausse : l'ennemi continue sa route. Le calcul précède le geste.
        id: 'num-canon-complements',
        jeu: false, title: 'Le Canon des Compléments',
        cree: '2026-08-12',
        activityId: 'canon',
        sansRevision: true,
        skills: ['num.complement'],
        params: { cible: 100, vies: 3, vitesse: 'normale' },
        paramSchema: [
            {
                id: 'vitesse', type: 'select', label: 'Allure',
                aide: 'Le temps de descente d\'un astéroïde, pas la difficulté du calcul. « Tranquille » laisse presque le double de temps — c\'est souvent ce qu\'il faut pour découvrir les compléments à 100.',
                options: [
                    // Voir `core/allure.js` : le cran le plus lent n'était pas
                    // assez lent, et c'est la troisième fois qu'on l'entend.
                    { value: 'ralenti', label: 'Au ralenti — deux fois et demie le temps' },
                    { value: 'tranquille', label: 'Tranquille — tout le temps de calculer' },
                    { value: 'posee', label: 'Posée — un quart de temps en plus' },
                    { value: 'normale', label: 'Normale' },
                    { value: 'rapide', label: 'Rapide — pour ceux qui s\'ennuient' }
                ],
                default: 'normale'
            },
            {
                id: 'cible', type: 'select', label: 'Compléter à',
                options: [
                    { value: 10, label: '10 — une voie' },
                    { value: 100, label: '100 — deux voies' },
                    { value: 1000, label: '1 000 — trois voies' }
                ],
                default: 100
            },
            {
                id: 'vies', type: 'select', label: 'Vies',
                options: [
                    { value: 3, label: '3 vies' },
                    { value: 5, label: '5 vies' }
                ],
                default: 3
            }
        ],
        tags: { chemin: [D, MENTAL], niveaux: [CM2, SIXIEME] },
        instruction: "Des astéroïdes foncent sur ton canon orbital, chacun porte un nombre. PRÉPARE ta charge au pavé — un 23 approche et la cible est 100 : charge 77 — puis touche l'astéroïde visé. Si la somme fait la cible, il éclate ; sinon il continue sa route. Le calcul d'abord, le tir ensuite. Au fil des niveaux ils arrivent de plus en plus nombreux, sur plusieurs voies à la fois : c'est là qu'il faut choisir lequel traiter d'abord."
    },
    {
        id: 'num-complement-100',
        cree: '2026-07-29',
        consignePapier: "Complète.",
        colonnesPapier: 3,
        title: 'Amis de 100 et 1000',
        generatorId: 'num.complement', activityId: 'moles',
        params: { cible: [100, 1000], timeLimit: 60, minScore: 10 },
        tags: { chemin: [D, MENTAL], niveaux: [SIXIEME] },
        instruction: "Touche le disque qui porte le complément à 100 ou à 1 000 — avant qu'il ne redescende !"
    },
    {
        id: 'num-parite', title: 'Pair ou Impair',
        cree: '2026-07-29',
        generatorId: 'num.parite', activityId: 'buttons',
        params: { max: 99 },
        tags: { chemin: [D, NUM], niveaux: [CM2, SIXIEME] },
        instruction: "Regarde seulement le chiffre des unités."
    },

    // --- Nombres relatifs ---------------------------------------------------
    // Quatre portes d'entrée sur la même notion, et donc UN exercice : le
    // réglage « Niveau » choisit le modèle. En progressif on traverse
    // l'ascenseur, le thermomètre, les pastilles puis l'écriture ; en fixant un
    // niveau on REVIENT sur le modèle où l'élève bloque. C'était déjà exactement
    // ce que faisaient les quatre entrées séparées, à ceci près qu'aucune ne
    // laissait passer d'un modèle à l'autre sans ressortir de l'exercice.
    {
        id: 'num-relatifs', title: 'Nombres Relatifs',
        cree: '2026-08-07',
        consignePapier: "Calcule.",
        colonnesPapier: 2,
        generatorId: 'num.relatifs', activityId: 'relatifs',
        params: { reponse: 'saisie' },
        motsClefs: ['thermomètre', 'ascenseur', 'pastilles', 'températures',
            'sommes de relatifs', 'négatifs', 'la montée'],
        tags: { chemin: [D, REL], niveaux: [CINQUIEME, QUATRIEME] },
        instruction: "Un nombre relatif, c'est une POSITION. L'addition, c'est un DÉPLACEMENT : compte les crans, n'additionne pas les distances. Le réglage « Niveau » choisit le modèle — l'ascenseur, le thermomètre, les pastilles qui s'annulent, ou l'écriture (+3) + (−5) — ou les enchaîne tous."
    },
    {
        // L'ASCENSEUR DES RELATIFS — la maquette validée par Rémy
        // (tools/tmp/maquette-3-ascenseur.png). L'ascenseur de « Nombres
        // Relatifs » DEMANDE un résultat ; celui-ci fait CHOISIR un
        // déplacement pour atteindre un étage, puis le montre : la cage part,
        // et l'on voit si elle tombe juste. Les règles :
        // js/core/ascenseurRelatifs.js ; l'écran : js/games/ascenseurRelatifsMoteur.js.
        id: 'num-ascenseur-relatifs', title: 'L\'Ascenseur des relatifs',
        cree: '2026-12-15',
        activityId: 'ascenseur-relatifs',
        skills: ['num.relatifs.somme', 'num.relatifs.sens'],
        params: { niveau: 'un' },
        paramSchema: [
            {
                id: 'niveau', type: 'select', label: 'Le trajet', default: 'un',
                aide: 'Un ou deux boutons pour atteindre la clé, prévoir l\'étage d\'arrivée, ou des boutons qui soustraient, comme − (−3).',
                options: [
                    { value: 'un', label: 'Un bouton (le bon parmi quatre)' },
                    { value: 'deux', label: 'Deux boutons à enchaîner' },
                    { value: 'prevoir', label: 'Prévoir l\'arrivée' },
                    { value: 'soustraction', label: 'Avec soustraction, − (−3)' }
                ]
            }
        ],
        motsClefs: ['ascenseur', 'étages', 'donjon', 'clé', 'déplacement', 'relatifs',
            'somme', 'soustraction', 'opposé', 'négatifs'],
        tags: { chemin: [D, REL], niveaux: [CINQUIEME, QUATRIEME] },
        instruction: "La cage est à un étage, la clé à un autre. Choisis le bouton qui l'y emmène AVANT de partir : le calcul s'écrit, −2 + (−3) = −5, et la cage descend étage par étage. Un bouton est un DÉPLACEMENT, pas un étage. Si elle ne tombe pas juste, la coupe montre où elle est allée, et tu recommences."
    },
    {
        id: 'num-dictee',
        jeu: false, title: 'Dictée de Grands Nombres',
        cree: '2026-08-10',
        activityId: 'dictee', skills: ['num.ecriture.lettres'],
        params: { palier: 'grands' },
        paramSchema: [
            {
                id: 'palier', type: 'select', label: 'Taille des nombres',
                options: [
                    { value: 'milliers', label: 'Jusqu\'à 99 999' },
                    { value: 'grands', label: 'Jusqu\'à 999 999' },
                    { value: 'millions', label: 'Jusqu\'aux millions' },
                    { value: 'centaines_millions', label: 'Jusqu\'aux centaines de millions' },
                    { value: 'milliards', label: 'Jusqu\'aux centaines de milliards' }
                ],
                default: 'grands'
            }
        ],
        tags: { chemin: [D, NUM], niveaux: [CM2, SIXIEME] },
        instruction: "Le nombre n'est pas écrit : il est DIT. Appuie sur le haut-parleur, écoute, puis écris-le en chiffres. On peut réécouter autant de fois qu'on veut, et ralentir la voix. La correction affiche le nombre en lettres à côté des chiffres : c'est là qu'on voit ce qu'on avait mal entendu. Si l'appareil n'a pas de voix, le nombre s'affiche en lettres."
    },
    {
        // LE MÊME JEU, TROIS RÈGLES — donc un exercice, et non quatre.
        //
        // Le geste est identique dans tous les cas : des objets traversent
        // l'écran, on décide de chacun. Seule la RÈGLE change, et elle tenait
        // déjà dans le paramètre `mode` que le jeu lisait. Les quatre entrées
        // séparées cachaient d'ailleurs un défaut : « Ninja des Nombres »
        // réglait `cibleMax` et `lives`, deux noms que rien dans le code ne
        // lisait, et ne disait pas son mode — il servait donc les résultats
        // négatifs, à l'identique du « Ninja des Résultats Négatifs », avec
        // deux curseurs sans effet.
        id: 'num-ninja', title: 'Ninja des Relatifs',
        cree: '2026-08-10',
        // Trois règles pour le même geste : les zéros inutiles d'un côté, le
        // signe d'une somme de relatifs de l'autre. Les deux sont déclarées.
        activityId: 'ninja', skills: ['num.decimal.zeros', 'num.relatifs.somme'],
        // Un objet raté est une erreur de règle, pas une erreur de calcul : on
        // l'affiche tout de suite, mais on ne surcharge pas le carnet avec les
        // ratés de vitesse.
        sansRevision: true,
        params: { vitesse: 'normale', mode: 'negatifs', vies: 3, parVague: 5 },
        paramSchema: NINJA_REGLAGES('negatifs'),
        motsClefs: ['zéros inutiles', 'décimaux', 'relatifs', 'négatifs', 'positifs', 'tir', 'trancher'],
        tags: { chemin: [D, REL], niveaux: [CM2, SIXIEME, CINQUIEME, QUATRIEME] },
        instruction: "Des objets traversent l'écran, chacun porte un nombre ou un calcul, et la règle est écrite en haut du début à la fin. Coupe ceux qu'elle désigne, laisse filer les autres : se tromper coûte une vie, laisser passer aussi — ne rien faire n'est pas une stratégie. Le réglage « Ce qu'on coupe » change la règle : les résultats négatifs, les résultats positifs (on tire au lieu de trancher), ou les zéros inutiles d'une écriture décimale."
    },
    // LE MÊME JEU, UNE AUTRE RUBRIQUE — Rémy : « y a plus le jeu où on coupe
    // les zéros », puis « un exercice peut appartenir à plusieurs catégories
    // mais avec un paramètre qui lui permet d'être dans une rubrique et un
    // autre paramètre dans l'ordre ».
    //
    // C'EST EXACTEMENT LE CAS DU NINJA, ET C'EST LE SEUL DU CATALOGUE. Audité
    // sur les 153 exercices : quatre sont à cheval sur deux rubriques, mais
    // trois le sont EN PERMANENCE — les Arpenteurs multiplient et calculent des
    // aires à chaque partie — et les chapitres, qui se rangent par compétence,
    // les placent déjà des deux côtés. Le Ninja est le seul dont un RÉGLAGE
    // change ce qu'on travaille : « zéros inutiles » relève de l'écriture
    // décimale, « résultats négatifs » des relatifs.
    //
    // Quatre entrées avaient été fusionnées en une, et la fusion corrigeait un
    // vrai défaut — deux d'entre elles servaient la même chose avec des
    // curseurs sans effet. Mais elle a coûté la VISIBILITÉ des zéros : le mode
    // survivait dans un réglage d'un exercice qui porte le nom d'autre chose,
    // et Rémy l'a cherché en vain. Deux entrées, donc, une par rubrique — même
    // activité, même écran, un défaut de réglage différent. On garde le menu
    // complet dans les deux : ce n'est pas une amputation, c'est une porte
    // d'entrée de plus.
    {
        id: 'num-ninja-zeros', title: 'Ninja des Zéros',
        cree: '2026-09-04',
        activityId: 'ninja', skills: ['num.decimal.zeros'],
        sansRevision: true,
        params: { vitesse: 'normale', mode: 'zeros', vies: 3, parVague: 5 },
        paramSchema: NINJA_REGLAGES('zeros'),
        motsClefs: ['zéros inutiles', 'décimaux', 'écriture décimale', 'trancher', 'ninja',
            'barrer les zéros', 'zéro'],
        tags: { chemin: [D, DEC], niveaux: [CM2, SIXIEME] },
        instruction: "Des nombres traversent l'écran et tu tranches LES ZÉROS INUTILES, ceux qu'on peut effacer sans changer le nombre. Un zéro est inutile s'il est DEVANT le nombre — 048 s'écrit 48 — ou tout à la FIN après la virgule : 2,90 s'écrit 2,9. Les autres tiennent la place d'un rang et doivent rester : dans 4,08 le zéro dit qu'il n'y a pas de dixième, et dans 250 qu'il n'y a pas d'unité. Attention, laisser filer un zéro inutile coûte une vie, comme trancher un zéro utile : ne rien faire n'est pas une stratégie."
    },
    {
        // LE NINJA DES DEUX RÈGLES — « et aussi des jeux en rapport avec cela ».
        //
        // LE MOTEUR SAVAIT DÉJÀ TRIER DES CALCULS ; il ne savait tirer que des
        // SOMMES. Deux modes de plus dans `js/core/tri.js`, et le jeu qui
        // existait depuis août devient celui de la règle des signes.
        //
        // UNE PORTE À PART, ET NON UN RÉGLAGE DE PLUS. Les deux modes sont
        // accessibles depuis « Ninja des Relatifs » en changeant « ce qu'on
        // coupe » — mais un réglage que personne ne déplie n'existe pas : 87
        // exercices portent un dessin sous leurs indices que personne ne voit,
        // on connaît la leçon. Celui-ci s'ouvre déjà réglé sur « mêlés », qui
        // est le seul mode où l'élève doit CHOISIR sa règle avant de
        // l'appliquer.
        id: 'num-ninja-relatifs-meles', title: 'Le Ninja des Deux Règles',
        cree: '2026-10-15',
        activityId: 'ninja', skills: ['num.relatifs.somme', 'num.relatifs.produit'],
        sansRevision: true,
        params: { vitesse: 'posee', mode: 'meles', vies: 3, parVague: 5 },
        paramSchema: NINJA_REGLAGES('meles'),
        motsClefs: ['règle des signes', 'relatifs', 'somme', 'produit', 'négatif',
            'trancher', 'ninja', 'arcade'],
        tags: { chemin: [D, REL], niveaux: [QUATRIEME] },
        instruction: "Des bulles traversent l'écran, et chacune porte une somme OU un produit de relatifs. Tu coupes celles dont le résultat est négatif. Le piège est tout le chapitre : dans une somme, c'est le nombre le plus éloigné de zéro qui donne le signe ; dans un produit, ce sont les signes des deux facteurs. Regarde l'opération AVANT les signes. L'allure part en « posée » — un tiers de temps en plus — parce qu'ici il faut d'abord CHOISIR la règle."
    },
    {
        id: 'num-relatifs-addition',
        cree: '2026-08-10',
        consignePapier: "Simplifie et calcule.",
        colonnesPapier: 3,
        title: 'Additionner des Relatifs, pas à pas',
        generatorId: 'num.relatifs.addition', activityId: 'add-relatifs',
        params: { reponse: 'saisie' },
        motsClefs: ['signes différents', 'pastilles', 'simplifier', 'écriture'],
        tags: { chemin: [D, REL], niveaux: [CINQUIEME, QUATRIEME] },
        instruction: "Douze marches, deux questions chacune. D'abord des pastilles toutes de la même couleur — il n'y a qu'à compter, et on apprend l'écriture. Puis des pastilles des DEUX couleurs : une rouge et une bleue valent zéro ensemble, on les élimine par paires, et la soustraction apparaît toute seule. Ensuite on simplifie les écritures, et on finit avec une virgule. Le réglage « Étape » permet de se poser sur le passage difficile — (+7) + (−3) — et d'y rester."
    },
    {
        // MULTIPLIER DES RELATIFS. Rémy : « j'aimerais bien des exercices sur
        // les produits de nombres relatifs ».
        //
        // LA PREMIÈRE MARCHE NE DEMANDE PAS DE CALCULER, elle demande le SIGNE.
        // C'est là que se joue le contresens du chapitre : l'élève qui vient
        // d'apprendre que (−3) + (−4) = −7 écrit tout naturellement
        // (−3) × (−4) = −12. Séparer les deux gestes — trouver le signe, puis
        // multiplier les distances à zéro — est ce qui permet de travailler
        // celui qui coince sans le noyer dans l'autre.
        id: 'num-relatifs-produit',
        cree: '2026-08-27',
        consignePapier: "Compte d'abord les facteurs négatifs : leur nombre décide du signe.",
        colonnesPapier: 3,
        title: 'Multiplier des Relatifs, pas à pas',
        generatorId: 'num.relatifs.produit', activityId: 'bubbles',
        motsClefs: ['règle des signes', 'produit', 'multiplication', 'négatif', 'positif',
            'facteurs', 'carré', 'opposé'],
        tags: { chemin: [D, REL], niveaux: [QUATRIEME] },
        instruction: "Douze marches, deux questions chacune. LES CINQ PREMIÈRES NE DEMANDENT PAS DE CALCULER : seulement de dire si le produit sera positif ou négatif. C'est le vrai sujet du chapitre — (−3) + (−4) fait −7, mais (−3) × (−4) fait +12, et ce n'est pas la même règle. Ensuite on calcule, d'abord avec les parenthèses puis sans. Les trois dernières marches passent à plusieurs facteurs : on ne récite plus une règle, on COMPTE les facteurs négatifs, et leur parité décide. La dernière garde les cas à part : le zéro, le 1, le −1, et le carré d'un négatif — (−4)² vaut +16, mais −4² vaut −16."
    },
    {
        // DIVISER DES RELATIFS — un trou du programme de 4e : la division
        // n'avait pas sa compétence, et aucun générateur ne divisait un
        // relatif. Rémy, 15 décembre : « commence par les trous du collège ».
        // Voir core/generators/relatifsQuotient.js.
        id: 'num-relatifs-quotient',
        cree: '2026-12-15',
        consignePapier: "D'abord le signe, ensuite le nombre.",
        title: 'Diviser des Relatifs',
        generatorId: 'num.relatifs.quotient', activityId: 'numpad',
        skills: ['num.relatifs.quotient'],
        motsClefs: ['règle des signes', 'quotient', 'division', 'négatif', 'positif',
            'écriture fractionnaire', 'signe moins', 'quatrième'],
        tags: { chemin: [D, REL], niveaux: [QUATRIEME] },
        instruction: "La règle des signes de la division est CELLE DU PRODUIT : deux signes pareils "
            + "donnent un quotient positif, deux signes contraires un quotient négatif. La première "
            + "étape ne demande que le signe. Ensuite on calcule, puis on passe à l'écriture "
            + "fractionnaire. La dernière étape fait compter les signes moins : −3/4, (−3)/4 et "
            + "3/(−4) sont le même nombre, mais (−3)/(−4) est positif."
    },
    {
        // SOMME OU PRODUIT ? — celui qui fait CHOISIR la règle.
        //
        // RÉMY : « en ce moment avec mes 4ᵉ, je fais les additions,
        // soustractions, simplification et multiplications de nombres
        // relatifs, c'est pas simple pour eux. Quel type d'exercice
        // pourrait-on faire pour bien les entraîner ».
        //
        // NEUF EXERCICES TOUCHAIENT DÉJÀ LES RELATIFS, et le calcul était
        // couvert. Le trou : chacun ANNONCE son opération. On entre dans
        // « Multiplier », donc on multiplie. Or l'erreur reine de la 4ᵉ n'est
        // pas d'ignorer une règle, c'est d'appliquer celle du produit à une
        // somme — « moins et moins font plus », donc −3 − 5 = 8. Un élève qui
        // ne rencontre jamais les deux opérations dans la même minute
        // s'entraîne à appliquer celle qu'on lui a annoncée.
        //
        // ET LE RÉSULTAT VIENT APRÈS LE SIGNE, Rémy : « et après on peut aussi
        // demander le résultat ».
        id: 'num-relatifs-melange',
        cree: '2026-10-15',
        consignePapier: 'Regarde l’opération AVANT les signes : la règle n’est pas la même.',
        colonnesPapier: 3,
        title: 'Somme ou Produit ?',
        generatorId: 'num.relatifs.melange', activityId: 'buttons',
        motsClefs: ['règle des signes', 'somme', 'produit', 'addition', 'multiplication',
            'négatif', 'positif', 'confusion'],
        tags: { chemin: [D, REL], niveaux: [QUATRIEME] },
        instruction: "Onze marches. LES TROIS PREMIÈRES MONTRENT LES DEUX ÉCRITURES CÔTE À CÔTE : les mêmes deux nombres, avec + et avec ×, et une seule question — lequel donne un résultat positif ? On ne calcule rien, on choisit la règle. Ensuite le signe d’une seule expression, somme ou produit au hasard, puis sans les parenthèses — c’est là que −3 − 5 et −3 × (−5) se ressemblent le plus. Les quatre dernières demandent le résultat, et le premier piège y est toujours le résultat de L’AUTRE opération."
    },
    {
        // LE RÉFLEXE DU SIGNE, CONTRE LA MONTRE.
        //
        // RÉMY, juste après avoir choisi l'exercice d'apprentissage : « et
        // puis après viser des automatismes, au début on applique, comment
        // après rendre cela un peu ludique et vraiment ancrer les réflexes ».
        //
        // RIEN À ÉCRIRE POUR ÇA, ET C'EST LE POINT : un exercice, dans ce
        // logiciel, est un GÉNÉRATEUR plus une ACTIVITÉ. Le même générateur
        // rejoué en contre-la-montre devient l'entraînement au réflexe, et il
        // garde tout — les pièges qui nomment la confusion, l'explication, le
        // carnet d'erreurs. C'est déjà ce que font « Sprint des Notations » et
        // « Attrape le Résultat ».
        //
        // ET SEULEMENT LES MARCHES DU SIGNE. Un chronomètre sur un calcul
        // mental demande deux choses à la fois ; ce qu'on veut ancrer ici, et
        // qui doit devenir instantané, c'est « quelle règle s'applique ? ».
        id: 'num-relatifs-melange-sprint',
        cree: '2026-10-15',
        consignePapier: 'Donne le SIGNE du résultat, sans calculer.',
        // TROIS COLONNES, PAS QUATRE. Rémy, carnet du 24 octobre :
        // « en impression , 3 colonnes de base ». Les énoncés de cet
        // exercice tiennent sur une ligne — « (−7) × (+3) » — mais à quatre
        // colonnes la place pour écrire le signe se réduit à quelques
        // millimètres, et un élève de cinquième écrit au crayon, pas au
        // millimètre.
        colonnesPapier: 3,
        title: 'Réflexe des Signes',
        generatorId: 'num.relatifs.melange', activityId: 'sprint',
        params: { marches: ['signe-somme', 'signe-produit', 'signe-melange', 'signe-simple'] },
        motsClefs: ['règle des signes', 'automatisme', 'réflexe', 'chrono', 'somme', 'produit'],
        tags: { chemin: [D, REL], niveaux: [QUATRIEME] },
        instruction: "Le même travail que « Somme ou Produit ? », mais contre la montre et sur le SIGNE seul. On ne calcule rien : on regarde l'opération, et l'on répond. C'est l'étape d'après celle où l'on applique la règle — celle où elle doit devenir instantanée."
    },
    {
        // LE MÊME, EN ARCADE — « un peu ludique », demandé le même jour.
        //
        // ICI ON CALCULE, et c'est voulu : la taupe apporte le jeu, donc la
        // question peut redemander un résultat sans que la séance devienne un
        // contrôle. Les marches mêlées seulement : attraper le bon nombre
        // quand la série alterne sommes et produits, c'est exactement le
        // réflexe qu'on cherche, avec la main en plus.
        //
        // LE TITRE MENTAIT, ET RÉMY L'A DIT AUTREMENT : « il faut aussi faire
        // faire des calculs pas que le signe ». Cette porte-ci DEMANDE le
        // résultat depuis le premier jour — ses marches sont `calcul-melange`
        // et `calcul-simple` — mais elle s'appelait « Attrape le Bon Signe ».
        // Un professeur qui la prenait pour travailler le signe recevait du
        // calcul mental ; un titre qui ment coûte une séance.
        id: 'num-relatifs-melange-arcade',
        cree: '2026-10-15',
        consignePapier: 'Calcule. Attention : somme ou produit, ce n’est pas la même règle.',
        colonnesPapier: 4,
        title: 'Attrape le Résultat Relatif',
        generatorId: 'num.relatifs.melange', activityId: 'moles',
        params: { marches: ['calcul-melange', 'calcul-simple'] },
        motsClefs: ['règle des signes', 'automatisme', 'arcade', 'somme', 'produit',
            'calcul mental', 'résultat'],
        tags: { chemin: [D, REL], niveaux: [QUATRIEME] },
        instruction: "Les sommes et les produits se suivent sans prévenir, et l'on attrape le bon résultat. Le piège est toujours là : la proposition la plus tentante est le résultat de L'AUTRE opération."
    },
    {
        // LE CALCUL CONTRE LA MONTRE — ET C'EST UN ARBITRAGE DE RÉMY QUI
        // RENVERSE LE MIEN.
        //
        // J'avais écrit, en montant « Réflexe des Signes » : « un chronomètre
        // sur un calcul mental demande deux choses à la fois, et n'ancre ni
        // l'une ni l'autre » — et noté dans les remarques « à revoir si Rémy
        // constate le contraire en classe ». Il l'a constaté : « pour les
        // sommes et produits il faut aussi faire faire des calculs pas que le
        // signe ».
        //
        // LES DEUX PORTES RESTENT, ET ELLES NE FONT PAS DOUBLON : l'une ancre
        // le CHOIX de la règle, l'autre son APPLICATION. C'est l'ordre dans
        // lequel on les prend qui compte — le signe d'abord, le résultat
        // ensuite.
        id: 'num-relatifs-melange-calcul',
        cree: '2026-10-15',
        consignePapier: 'Calcule. Regarde l’opération AVANT les signes.',
        colonnesPapier: 4,
        title: 'Calcul Express des Relatifs',
        generatorId: 'num.relatifs.melange', activityId: 'sprint',
        params: { marches: ['calcul-somme', 'calcul-produit', 'calcul-melange', 'calcul-simple'] },
        motsClefs: ['règle des signes', 'calcul mental', 'chrono', 'automatisme',
            'somme', 'produit', 'résultat'],
        tags: { chemin: [D, REL], niveaux: [QUATRIEME] },
        instruction: "Le RÉSULTAT, contre la montre. On commence par des sommes seules, puis des produits seuls, puis les deux mêlés, et enfin sans les parenthèses — c'est là que −3 − 5 et −3 × (−5) se ressemblent le plus. À prendre APRÈS « Réflexe des Signes » : tant que la règle ne se choisit pas toute seule, la chronométrer fait deux choses à la fois."
    },
    {
        // LE DÉTOUR PAR LE NOMBRE ROND.
        //
        // RÉMY : « j'aimerai bien des exercices de calcul mentaux du genre
        // 76 + 9 ou 76 + 99 ou 156 − 9 ou 156 − 99, il faut que l'élève
        // comprenne qu'on retire un et qu'on ajoute 10 (en tout cas pour le
        // 9), etc, et qu'on en fasse des ludiques, voire des challenges
        // vitesse mais facultatif ».
        //
        // CE QU'IL DEMANDE N'EST PAS « CALCULE 76 + 9 » : c'est la STRATÉGIE.
        // Le résultat n'est que la preuve qu'on l'a employée — un exercice qui
        // ne demanderait que lui laisserait l'élève poser son addition en
        // colonne dans sa tête, ce qu'il fait déjà.
        //
        // ET LA DIFFICULTÉ EST À UN POINT PRÉCIS : la compensation change de
        // sens avec l'opération. 76 + 9 = 76 + 10 − 1, mais 156 − 9 =
        // 156 − 10 + 1. Les marches 2 et 3 ne travaillent que ce renversement,
        // et sans aucun calcul.
        id: 'calc-detour-rond',
        cree: '2026-10-15',
        consignePapier: 'Passe par le nombre rond, puis fais le petit pas qui reste.',
        // TROIS COLONNES, PAS QUATRE — Rémy, carnet du 24 octobre :
        // « en impression, 3 colonnes de base ». Même raison que pour
        // « Réflexe des Signes » : le calcul est court, la RÉPONSE a besoin
        // de place, et la quatrième colonne la prend.
        colonnesPapier: 3,
        title: 'Le Détour par le Nombre Rond',
        generatorId: 'calc.detour', activityId: 'buttons',
        // LES NOMBRES SONT DES MOTS-CLEFS, et c'est Rémy qui l'a vu : « le nom
        // Détour Express n'est pas évident car si je tape 99 dans la barre de
        // recherche, j'aurai pu espérer tomber dessus ».
        //
        // MESURÉ AVANT DE CORRIGER : « 99 » rendait ZÉRO résultat, « 101 » et
        // « 19 » aussi. L'exercice existe précisément pour 76 + 99, et le
        // nombre 99 n'était écrit nulle part de cherchable — ni dans le
        // titre, ni dans les mots-clefs, ni dans la consigne. Seuls 9, 8 et 98
        // se trouvaient, et par accident : ils figuraient dans une phrase
        // d'exemple.
        //
        // UNE GARDE LES TIENT À LA TABLE `VOISINS` du générateur : ajouter un
        // voisin sans ajouter son nombre ici fait rougir l'épreuve.
        motsClefs: ['calcul mental', 'ajouter 9', 'retirer 9', 'compensation',
            'nombre rond', 'dizaine', 'centaine', 'astuce',
            '9', '99', '8', '98', '11', '101', '19', '21'],
        tags: { chemin: [D, MENTAL], niveaux: [CM2, SIXIEME, CINQUIEME] },
        instruction: "Dix marches. LES TROIS PREMIÈRES NE DEMANDENT AUCUN CALCUL : trouver le nombre rond caché (9 c'est 10 − 1, 98 c'est 100 − 2), puis dire ce qu'on fait APRÈS le grand saut. C'est là qu'est le piège du chapitre : pour ajouter 9 on ajoute 10 puis on retire 1, mais pour RETIRER 9 on retire 10 puis on AJOUTE 1. Ensuite on écrit la ligne du milieu — 76 + 10 − 1 —, et seulement après on calcule. Le deuxième indice est un dessin : le grand saut, puis le petit pas en arrière."
    },
    {
        // LE MÊME, CONTRE LA MONTRE — « voire des challenges vitesse mais
        // facultatif ». Facultatif : c'est un exercice à part, que Rémy met
        // dans une séance ou n'y met pas. L'apprentissage ne dépend pas de lui.
        id: 'calc-detour-sprint',
        cree: '2026-10-15',
        consignePapier: 'Calcule de tête, en passant par le nombre rond.',
        colonnesPapier: 5,
        title: 'Détour Express',
        generatorId: 'calc.detour', activityId: 'sprint',
        params: { marches: ['calcul-plus', 'calcul-moins', 'calcul-melange', 'calcul-voisins'] },
        // LES MÊMES NOMBRES QUE LA PORTE D'APPRENTISSAGE : c'est cette
        // porte-ci que Rémy cherchait en tapant « 99 ».
        motsClefs: ['calcul mental', 'chrono', 'automatisme', 'ajouter 9', 'retirer 9',
            '9', '99', '8', '98', '11', '101', '19', '21'],
        tags: { chemin: [D, MENTAL], niveaux: [CM2, SIXIEME, CINQUIEME] },
        instruction: "Le même calcul, contre la montre. On ne travaille plus la méthode — on vérifie qu'elle est devenue automatique. À prendre quand les trois premières marches du « Détour » sont acquises, pas avant."
    },
    {
        // ET EN ARCADE — « qu'on en fasse des ludiques ».
        id: 'calc-detour-arcade',
        cree: '2026-10-15',
        consignePapier: 'Attrape le bon résultat.',
        colonnesPapier: 5,
        title: 'Attrape le Détour',
        generatorId: 'calc.detour', activityId: 'moles',
        params: { marches: ['calcul-melange', 'calcul-voisins'] },
        motsClefs: ['calcul mental', 'arcade', 'ajouter 9', 'retirer 9', 'compensation',
            '9', '99', '8', '98', '11', '101', '19', '21'],
        tags: { chemin: [D, MENTAL], niveaux: [CM2, SIXIEME, CINQUIEME] },
        instruction: "Les additions et les soustractions se suivent sans prévenir. Le piège est toujours le même : le nombre où l'on s'arrête quand on a sauté sans revenir."
    },
    {
        // LE SERPENT LITTÉRAL. Rémy : « Quel jeu sympa comme Nova ou le
        // Peintre pourrait-on mettre en place ? »
        //
        // CE QUE CES DEUX JEUX ONT EN COMMUN, et qui commande tout : LE CALCUL
        // EST LE MOUVEMENT. On ne pose pas une question entre deux tirs — c'est
        // le déplacement lui-même qui est le calcul. Un « shoot'em up où l'on
        // répond à un QCM entre deux vagues » n'aurait été ni l'un ni l'autre.
        //
        // ET LE CHOIX DU CHAPITRE EST MESURÉ, pas deviné : la 4e comptait SIX
        // jeux d'arcade contre vingt-sept en 6e, et cinq de ces six étaient du
        // calcul mental. Le calcul littéral n'en avait aucun.
        //
        // LA TROUVAILLE : LE CORPS DU SERPENT EST L'EXPRESSION. Chaque anneau
        // porte un terme, dans l'ordre où on l'a ramassé, et deux anneaux
        // VOISINS qui se ressemblent fusionnent — le serpent raccourcit.
        // Ramasser 2x, 3x, puis 5 donne deux anneaux ; ramasser 2x, 5, puis 3x
        // en donne trois, parce que le 5 s'est glissé entre les deux x.
        //
        // L'ORDRE DE RAMASSAGE EST DONC L'ORDRE DE RÉDUCTION. « On regroupe les
        // termes semblables » cesse d'être une consigne à retenir : c'est ce
        // qui garde en vie. Un élève qui croit que 2x + 3 se réduit ramasse
        // dans le désordre, s'allonge, et se mord — sans qu'on lui ait rien
        // dit, et c'est le but.
        //
        // ON NE DIT JAMAIS « FAUX ». Ramasser un terme qui ne se regroupe avec
        // rien est un choix légitime, parfois le seul possible. Il coûte un
        // anneau, et l'anneau se voit. La sanction est dans la mécanique.
        id: 'num-serpent',
        cree: '2026-09-04',
        title: 'Le Serpent Littéral',
        activityId: 'serpent',
        skills: ['num.litteral.reduire'],
        sansRevision: true,
        // LES TERRAINS SE COCHENT — remarque 145 : « je peux avoir envie de
        // faire la marche 4 et 6 ». « Commencer au terrain » ne disait que par
        // où l'on entrait. Un parcours enregistré avec `depuis: 3` se relit
        // « le 4 et la suite ».
        params: { vies: 3 },
        paramSchema: [
            paramMarches({ marches: MARCHES_SERPENT, mot: 'terrain',
                ancien: ANCIEN_SERPENT, partage: false }),
            {
                id: 'vies', type: 'number', label: 'Nombre de vies', default: 3, min: 1, max: 9,
                aide: 'Une vie perdue rejoue LE MÊME terrain : recommencer ailleurs '
                    + 'punirait sans laisser retenter le rangement qu\'on vient de rater.'
            }
        ],
        motsClefs: ['calcul littéral', 'réduire', 'termes semblables', 'expression',
            'serpent', 'regrouper', 'coefficient', 'carré', 'cube', 'arcade'],
        tags: { chemin: [D, LITT], niveaux: [CINQUIEME, QUATRIEME] },
        instruction: "Tu es un serpent, et CHAQUE ANNEAU DE TON CORPS PORTE UN TERME — dans l'ordre où tu l'as ramassé. Deux anneaux VOISINS qui se ressemblent fusionnent aussitôt, et tu raccourcis. C'est là tout le jeu. Ramasse 2x, puis 3x, puis 5 : les deux x se touchent, ils fusionnent, il te reste deux anneaux. Ramasse 2x, puis 5, puis 3x : le 5 s'est glissé entre les deux x, plus rien ne fusionne, et te voilà à trois anneaux. L'ordre dans lequel tu ramasses EST l'ordre dans lequel tu réduis. Un serpent long est un serpent qui se mord, alors ramasse les termes semblables À LA SUITE. La couleur t'aide : même couleur, même famille. Et deux opposés — 3x puis −3x — ne laissent pas un anneau à zéro : ils ne laissent RIEN, l'anneau disparaît. C'est le meilleur coup du jeu. Flèches du clavier, ZQSD, ou glisse le doigt sur le terrain."
    },
    {
        // LA BALANCE — parce que le chapitre « Équations » de 4e était VIDE.
        //
        // Pas « à venir » : structurellement inatteignable. Onze chapitres de la
        // progression ne déclaraient aucune compétence, et `chapitresDe`
        // associe PAR compétence — un chapitre à la liste vide ne peut donc
        // s'accrocher à rien, quel qu'en soit le contenu. Rémy a choisi ce
        // chapitre-là parmi les onze, et c'est le plus lourd : celui où le plus
        // d'élèves décrochent.
        //
        // POURQUOI UNE BALANCE PLUTÔT QU'UNE SUITE DE RÈGLES. « On fait la même
        // chose des deux côtés » est la phrase que tout le monde récite et que
        // presque personne ne comprend : elle énonce le résultat, elle
        // n'explique rien. Sur une balance il n'y a rien à expliquer — retirer
        // trois poids d'un seul plateau fait pencher le fléau, et la seule
        // façon de le redresser est de retirer les trois autres.
        //
        // ON LAISSE DONC FAIRE LA FAUTE. Le geste porte sur UN plateau, la
        // balance penche pour de bon, l'égalité cesse d'être vraie, et l'écran
        // attend le geste jumeau. Appliquer chaque geste aux deux côtés à la
        // fois aurait été plus simple à écrire et aurait tout gâché : l'élève
        // n'aurait jamais vu ce qu'il évite.
        //
        // ET L'ORDRE DES GESTES S'APPREND PAR UN REFUS. « 2x + 5 = 17 » ne se
        // partage pas en deux — 5 et 17 sont impairs —, et le bouton le dit.
        // C'est exactement pourquoi on retire les poids AVANT de diviser :
        // la règle n'est pas récitée, elle est rencontrée.
        // --- Tester, et les programmes de calcul : le trou de la quatrième ---
        //
        // RÉMY : « Equations (tester et retour - Résolution et programme de
        // calcul (Exercices type de brevet)) ». Mesuré avant d'écrire : la
        // Balance RÉSOUT, et ne fait ni l'un ni l'autre des deux autres.
        id: 'alg-equations',
        cree: '2026-10-20',
        title: 'Tester, Programmes et Équations',
        generatorId: 'alg.equations', activityId: 'numpad',
        consignePapier: 'Remplace, déroule, ou résous — selon ce qu\'on demande.',
        colonnesPapier: 1,
        lignesReponsePapier: 2,
        params: { marches: ['tester', 'lequel', 'programme-direct', 'programme-retour',
            'programme-ecrire', 'resoudre', 'probleme'] },
        motsClefs: ['équation', 'solution', 'tester', 'programme de calcul', 'inconnue',
            'brevet', 'quatrième', '4ème'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LITTERAL],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Sept marches, et les deux premières ne résolvent rien. TESTER n'est pas une petite résolution : résoudre demande d'isoler l'inconnue, avec un ordre de gestes à respecter ; tester ne demande que de remplacer, calculer, comparer. C'est le petit bain parfait — et c'est aussi le geste qui VÉRIFIE une résolution, celui qu'on ne fait jamais et qui attrape l'erreur de signe. Viennent ensuite les programmes de calcul, et tout le chapitre tient dans une confusion : « multiplie par 3 puis ajoute 4 » s'écrit 3x + 4, « ajoute 4 puis multiplie par 3 » s'écrit 3(x + 4). Les deux se ressemblent et ne valent jamais la même chose. La marche qui demande l'expression propose donc toujours les quatre programmes possibles avec les MÊMES nombres : rien d'autre que l'ordre des lignes ne départage les réponses. Les deux dernières résolvent, puis posent l'équation à partir d'un énoncé — l'exercice du brevet."
    },
    {
        id: 'alg-balance',
        jeu: false,
        cree: '2026-09-04',
        title: 'La Balance des Équations',
        activityId: 'balance',
        skills: ['alg.equation.resoudre'],
        // LE POLYCOPIÉ D'ÉQUATIONS. Rémy : « Tu peux faire un polycopé
        // d'équations. Plusieurs colonnes et 3 lignes de pointillés en
        // dessous. » La balance n'a pas de générateur — elle a une activité —,
        // donc la fiche en reçoit un à elle, qui tire les MÊMES treize formes.
        //
        // QUATRE COLONNES, ET TROIS LIGNES. Rémy, sur la fiche imprimée :
        // « par défaut 4 colonnes ».
        //
        // J'en donnais deux, et j'avais écrit pourquoi : les trois lignes sous
        // chaque équation sont la rédaction — l'équation, le geste porté sur
        // les deux membres, « x = … » —, et l'on n'écrit pas cela dans cinq
        // centimètres. Ce raisonnement compte la largeur d'une LIGNE
        // D'ÉCRITURE ; il oublie que les trois lignes sont l'une SOUS l'autre.
        // Un élève qui rédige n'a pas besoin de la largeur d'une équation
        // entière par ligne : il écrit « 5x − 5 = 2x + 10 », puis « 3x = 15 »
        // en dessous, puis « x = 5 ». Ce sont des lignes courtes, et une
        // feuille de quatre colonnes en porte quatre fois plus.
        printGeneratorId: 'alg.equation-fiche',
        consignePapier: 'Résous chaque équation. Écris chaque étape, en faisant '
            + 'la même chose des deux côtés.',
        colonnesPapier: 4,
        lignesReponsePapier: 3,
        // LE CORRIGÉ DONNE LE CHEMIN, PAS LE NOMBRE. « x = 6 » ne dit pas si
        // l'élève a rassemblé les boîtes avant de partager — et c'est cela
        // qu'on lui a demandé d'écrire sur les trois lignes.
        solutionsPapier: 'detaille',
        params: { symboles: 'toujours' },
        paramSchema: [
            {
                id: 'familles', type: 'multiselect', deroulant: true, tout: 'familles',
                label: 'Les gestes disponibles',
                default: ['unites', 'partage', 'deuxTemps', 'deuxCotes', 'negatifs'],
                aide: 'Coche ce que la classe a déjà vu : les niveaux qui réclameraient un geste '
                    + 'absent disparaissent. Avec les seuls poids, il reste les deux premiers '
                    + 'niveaux.',
                options: [
                    { value: 'unites', label: 'Enlever des poids (x + 3 = 8)' },
                    { value: 'partage', label: 'Partager en parts égales (3x = 12)' },
                    { value: 'deuxTemps', label: 'Enlever puis partager (2x + 5 = 17)' },
                    { value: 'deuxCotes', label: 'Des boîtes des deux côtés (4x + 2 = x + 14)' },
                    { value: 'negatifs', label: 'Des poids qui manquent (5x − 5 = 2x + 10)' }
                ]
            },
            {
                id: 'symboles', type: 'select', label: 'La ligne d\'algèbre',
                options: ['toujours', 'jamais'], default: 'toujours',
                aide: 'Affichée, l\'équation change en même temps que les poids : c\'est le pont '
                    + 'entre la balance et le cahier. Coupée, il ne reste que la manipulation.'
            }
        ],
        motsClefs: ['équation', 'balance', 'équilibre', 'inconnue', 'résoudre', 'x',
            'premier degré', 'membre', 'isoler', 'même chose des deux côtés'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LITTERAL],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Une équation est une balance en équilibre : les deux plateaux pèsent pareil. La boîte bleue cache un nombre — le même dans toutes les boîtes —, et les jetons dorés valent 1. DEUX FAÇONS DE JOUER, et elles disent la même chose. Tu peux cliquer un jeton pour l'enlever d'un seul plateau : la balance PENCHE, l'égalité est cassée, et le seul geste qui la répare est d'enlever la même chose en face — c'est toute la règle du chapitre, vue plutôt que récitée. Ou tu peux utiliser les boutons « − x », « + x », « − 1 », « + 1 », qui agissent sur LES DEUX MEMBRES d'un coup : c'est le geste qu'on écrit au cahier, et le journal de bord l'écrit pour toi, ligne après ligne. LES JETONS ROUGES SONT DES POIDS QUI MANQUENT : « x − 5 » veut dire qu'il manque cinq poids, et pour les faire disparaître il faut en AJOUTER cinq, pas en enlever. Ton but : amener une seule boîte, seule, sur un plateau — ce qui reste en face est sa valeur. Et si tu ne sais pas par où commencer, le curseur « et si x valait… » te laisse essayer un nombre : la balance penche tant que ce n'est pas le bon, et s'équilibre quand tu tombes juste. C'est exactement ce que veut dire le mot SOLUTION. L'ORDRE COMPTE, et un refus te l'apprendra mieux qu'une consigne : « 2x + 5 = 17 » ne se partage pas en deux parts égales tant que le 5 est là, parce que 5 et 17 sont impairs. On rassemble donc les boîtes, PUIS on règle les jetons, ET SEULEMENT ENSUITE on partage."
    },
    {
        // LES FONCTIONS. Rémy : « et des exercices sur les fonctions ».
        //
        // CE CHAPITRE SE JOUE SUR DEUX MOTS. « f(3) = 11 » se lit « 11 est
        // l'IMAGE de 3 », et donc « 3 est un ANTÉCÉDENT de 11 ». Les élèves les
        // échangent, et ce n'est pas de l'étourderie : rien dans l'écriture ne
        // dit lequel est lequel, il faut avoir compris que la fonction PART de
        // x et ARRIVE à f(x). Tout le reste — tableaux, courbes, programmes de
        // calcul — s'écroule si ces deux mots ne sont pas tenus.
        //
        // D'OÙ UN TYPE DE QUESTION QUI NE CALCULE RIEN : « f(3) = 11, quelle
        // est l'image de 3 ? » La réponse est écrite dans l'énoncé ; la seule
        // question est de la lire dans le bon sens. C'est là que les points se
        // perdent, et le mélange la fait revenir aussi souvent que les autres.
        //
        // ET CHERCHER UN ANTÉCÉDENT, C'EST REMONTER LE PROGRAMME À L'ENVERS —
        // les mêmes opérations, dans l'ordre inverse, chacune remplacée par son
        // contraire. C'est la seconde idée du chapitre, et l'explication la
        // déroule étape par étape plutôt que de poser une équation.
        id: 'alg-fonctions',
        cree: '2026-09-01',
        title: 'Les Fonctions : Image et Antécédent',
        generatorId: 'alg.fonctions', activityId: 'numpad',
        consignePapier: 'Écris le calcul, puis la réponse. Pour un antécédent, remonte le programme à l\'envers et vérifie.',
        colonnesPapier: 2,
        lignesReponsePapier: 2,
        skills: ['alg.fonction.image', 'alg.fonction.antecedent'],
        params: { quoi: ['lire', 'phrase', 'image', 'programme', 'tableau', 'tableau-complet', 'antecedent'] },
        motsClefs: ['fonction', 'image', 'antécédent', 'programme de calcul',
            'tableau de valeurs', 'notation'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LITTERAL],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Une fonction est une machine : on lui donne un nombre, elle en rend un autre. « f(3) = 11 » se lit « 11 est l'IMAGE de 3 », et donc aussi « 3 est un ANTÉCÉDENT de 11 ». Retiens le sens de la marche : on PART du nombre entre parenthèses, on ARRIVE au résultat — c'est le seul moyen de ne pas inverser les deux mots. Pour calculer une image, tu REMPLACES x par le nombre donné, puis tu calcules. Pour chercher un antécédent, tu fais le chemin INVERSE : tu reprends le programme de calcul et tu le défais en commençant par la fin, chaque opération remplacée par son contraire. Et tu vérifies toujours en recalculant l'image — c'est gratuit, et cela attrape l'erreur d'ordre, qui est la plus fréquente."
    },
    {
        // TRACER UNE FONCTION — et la réponse de Rémy tient le fichier.
        //
        // Bloc 12 de sa progression de quatrième : « Tracé de fonction ». La
        // question que je lui ai posée touchait LA LIGNE ROUGE — l'écran a-t-il
        // le droit de faire placer un point, ou le tracé doit-il rester sur la
        // feuille ? SA RÉPONSE : « les deux ».
        //
        // D'OÙ DEUX MOITIÉS QUI NE SE RECOUVRENT PAS. À l'écran, l'élève CALCULE
        // une image et CLIQUE un nœud du repère : ni règle, ni compas, ni tracé
        // à la souris — « Placer un Point » fait déjà ce geste depuis la
        // sixième. Sur la feuille (`printable`), il complète un tableau de
        // valeurs, marque ses croix et TIRE LA DROITE À LA RÈGLE. Le logiciel
        // n'en trace aucune.
        id: 'alg-fonction-repere',
        cree: '2026-10-20',
        title: 'Tracer une Fonction',
        generatorId: 'alg.fonction-repere', activityId: 'repere',
        // LA FEUILLE A SON PROPRE GÉNÉRATEUR, et ce n'est pas un détail de
        // mise en page : l'écran pose UNE question par point, la feuille en
        // pose CINQ sur le même repère — en imprimer un par question gâcherait
        // la page et ferait retracer des axes au lieu de tracer des droites.
        printable: 'fonction', printGeneratorId: 'alg.fonction-fiche',
        printParams: { max: 6 },
        // LES SIX MARCHES SONT ÉCRITES ICI, et ce n'est pas une redite du
        // générateur : les gardes du catalogue tirent marche par marche EN LES
        // LISANT. Sans cette ligne elles n'en voient qu'un échantillon, et
        // celle des deux signes moins a laissé passer « l'abscisse est -2 »
        // dans la première marche. C'est aussi ce que le professeur voit
        // coché en ouvrant le panneau.
        params: { marches: ['tableau', 'image', 'image-relatifs', 'ordonnee-origine',
            'antecedent-simple', 'antecedent', 'zero'] },
        // « PLACER DES POINTS » — les mots de Rémy (remarque 123 : « voire même
        // de placer des points de la fonction »). C'est ce que fait cet
        // exercice : on calcule, on clique le nœud. Les mots ne changent rien
        // aux séances données ; ils le font seulement trouver.
        motsClefs: ['fonction', 'affine', 'droite', 'repère', 'coefficient',
            'ordonnée à l\'origine', 'tracer', 'graphique', 'placer des points', 'représentation graphique'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LITTERAL],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Une fonction affine se DESSINE, et son écriture dit tout du dessin. Les points de coordonnées (x ; f(x)) sont ALIGNÉS : ils forment une DROITE. Ici on en place un à la fois — on calcule d'abord, on clique ensuite, et le premier nombre est toujours l'ABSCISSE. DEUX CHOSES SE LISENT SANS CALCUL, et elles font gagner du temps toute l'année. Dans « f(x) = 2x − 3 », le nombre tout seul (−3) est l'endroit où la droite coupe l'axe VERTICAL : c'est une marche de l'exercice. Et le nombre devant le x (2) est un PAS — un carreau vers la droite, deux carreaux vers le haut : avec ce pas et ce point de départ, une droite se trace en dix secondes et sans tableau de valeurs. Les trois dernières marches font le chemin INVERSE : on donne la hauteur, on cherche où aller sur l'axe horizontal. La première ne défait qu'une opération ; la suivante en défait deux, dans l'ordre inverse ; la dernière demande où la droite coupe l'axe horizontal, c'est-à-dire là où l'ordonnée est NULLE — la question devient alors une équation, on résout f(x) = 0. Sur la feuille imprimée, c'est toi qui traces la droite à la règle, après avoir complété un tableau de valeurs — vérifie que tes points sont alignés avant de poser la règle, un point hors de la ligne signale un calcul faux."
    },
    // ── LINÉAIRE, AFFINE, LECTURES, INTERSECTION ─────────────────────────
    //
    // RÉMY, 2 décembre : « fais moi des exercices sur les fonctions (image
    // antécédent), explique bien, fonction affine, fonctione linéaire,
    // intersection, dessin en calculant, lire sur un tableau, résoudre des
    // équations, il faut que les indices soit visuel et clair et que ca puiise
    // rentrer dans les automatismes. »
    //
    // QUATRE EXERCICES, UN SEUL GÉNÉRATEUR (`alg.fonctions-affines`, dix-huit
    // marches en quatre familles). Chaque exercice coche SA famille : c'est ce
    // qu'on met dans une séance — « aujourd'hui, la fonction linéaire » — et
    // le panneau laisse cocher les marches d'une autre, pour qui veut mêler.
    //
    // TOUTES LES RÉPONSES SE TAPENT, et chaque indice a son dessin : la
    // machine, le tableau dont une colonne s'allume, le repère avec le chemin
    // du doigt, l'équation résolue ligne à ligne. « Dessin en calculant » est
    // l'exercice juste au-dessus ; « image, antécédent » celui d'avant.
    {
        id: 'alg-fonction-lineaire',
        cree: '2026-12-02',
        title: 'La Fonction Linéaire',
        generatorId: 'alg.fonctions-affines', activityId: 'numpad',
        consignePapier: 'Écris le calcul, puis la réponse.',
        colonnesPapier: 2,
        lignesReponsePapier: 2,
        skills: ['alg.fonction.lineaire'],
        params: { marches: ['lin-image', 'lin-coef', 'lin-proportion', 'lin-antecedent'] },
        motsClefs: ['fonction', 'linéaire', 'coefficient', 'proportionnalité', 'image', 'antécédent'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LITTERAL],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Une fonction LINÉAIRE ne fait qu'une chose : elle MULTIPLIE par un nombre, toujours le même — son coefficient. f(x) = 4x veut dire « multiplie par 4 ». Pour une image, on multiplie. Pour un antécédent, on remonte en DIVISANT. Et pour retrouver le coefficient, une seule image suffit : image ÷ nombre de départ. C'est une situation de proportionnalité. Chaque indice te montre la machine : le départ, la flèche, l'arrivée."
    },
    {
        id: 'alg-fonction-affine',
        cree: '2026-12-02',
        title: 'La Fonction Affine',
        generatorId: 'alg.fonctions-affines', activityId: 'numpad',
        consignePapier: 'Écris le calcul, puis la réponse. Pour une équation, écris chaque ligne.',
        colonnesPapier: 2,
        lignesReponsePapier: 3,
        skills: ['alg.fonction.affine', 'alg.fonction.graphique'],
        params: { marches: ['aff-image', 'aff-lire', 'aff-coef', 'aff-equation', 'graph-b', 'graph-a'] },
        motsClefs: ['fonction', 'affine', 'coefficient directeur', 'ordonnée à l\'origine', 'équation', 'droite'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LITTERAL],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Une fonction AFFINE fait deux choses, dans cet ordre : elle multiplie par a, puis elle ajoute b. Dans f(x) = 3x + 5, le 3 qui MULTIPLIE x est le coefficient directeur : il dit de combien f(x) change quand x augmente de 1 — c'est la marche de la droite. Le 5 TOUT SEUL est l'ordonnée à l'origine : c'est f(0), là où la droite coupe l'axe vertical. Résoudre f(x) = 11, c'est remonter la machine : on défait d'abord le + 5, puis le × 3."
    },
    {
        id: 'alg-fonction-lectures',
        cree: '2026-12-02',
        title: 'Lire un Tableau, Lire un Graphique',
        generatorId: 'alg.fonctions-affines', activityId: 'numpad',
        consignePapier: 'Lis la réponse dans le tableau : entoure la colonne que tu as lue.',
        colonnesPapier: 2,
        lignesReponsePapier: 1,
        skills: ['alg.fonction.image', 'alg.fonction.antecedent', 'alg.fonction.graphique'],
        params: { marches: ['tab-image', 'tab-antecedent', 'graph-image', 'graph-antecedent'] },
        motsClefs: ['fonction', 'tableau de valeurs', 'graphique', 'lecture graphique', 'image', 'antécédent'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LITTERAL],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Ici on ne calcule rien : on LIT. Dans un tableau de valeurs, chaque colonne est un couple — en haut le nombre de départ x, en bas son image f(x). L'image se lit en DESCENDANT, l'antécédent en REMONTANT. Sur un graphique, c'est le même geste avec le doigt : pour une image, on part de l'axe horizontal, on rejoint la droite, on tourne vers l'axe vertical ; pour un antécédent, on fait le chemin inverse. Attention : le nombre demandé est souvent écrit des deux côtés. C'est fait exprès."
    },
    {
        // REMARQUE 123 — Rémy : « pour les fonctions affines, ce serait bien
        // aussi d'avoir des graphiques et il faut trouver quel graphique pour
        // quelle fonction ». Les propositions sont des DESSINS : ce QCM-ci est à
        // boutons, pas au pavé. Les trois leurres sont les trois fautes du
        // chapitre — le signe de a, le signe de b, a et b échangés.
        id: 'alg-fonction-associer',
        cree: '2026-12-08',
        title: 'Quel Graphique pour Quelle Fonction ?',
        generatorId: 'alg.fonctions-affines', activityId: 'buttons',
        skills: ['alg.fonction.graphique', 'alg.fonction.affine'],
        // QUATRE PROPOSITIONS D'EMBLÉE, ET JAMAIS LE CLAVIER. MESURÉ : l'escalier
        // par défaut n'en montrait que DEUX aux trois premières questions — une
        // chance sur deux de deviner —, puis passait au pavé en fin d'exercice,
        // où une droite ne se tape pas.
        params: { marches: ['assoc-droite', 'assoc-formule'], aide: 'propositions' },
        motsClefs: ['fonction', 'affine', 'graphique', 'droite', 'associer', 'représentation graphique',
            'coefficient directeur', 'ordonnée à l\'origine'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LITTERAL],
            niveaux: [TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Une fonction affine f(x) = ax + b se reconnaît sur son dessin à DEUX choses, et elles suffisent. Le nombre tout seul, b, est l'endroit où la droite coupe l'axe VERTICAL. Le nombre qui multiplie x, a, est sa MARCHE : quand x avance de 1, la droite monte de a (ou descend, si a est négatif). Dans un sens, on lit l'écriture et l'on cherche la droite ; dans l'autre, on regarde la droite et l'on cherche l'écriture. Les mauvaises propositions ne sont pas prises au hasard : l'une a le mauvais signe pour a, une autre le mauvais signe pour b, une autre échange a et b — on ne les écarte qu'en lisant les deux nombres."
    },
    {
        // REMARQUE 124 — Rémy : « Pour lire un tableau, lire un graphique, on
        // peut aussi avoir autre chose que des fonctions linéaires et affines ».
        // Des courbes, et ce qu'elles seules apprennent : DEUX antécédents.
        id: 'alg-fonction-courbes',
        cree: '2026-12-08',
        title: 'Lire une Courbe',
        generatorId: 'alg.fonctions-affines', activityId: 'numpad',
        consignePapier: 'Lis la réponse dans le tableau : entoure les colonnes que tu as lues.',
        colonnesPapier: 2,
        lignesReponsePapier: 1,
        skills: ['alg.fonction.image', 'alg.fonction.antecedent', 'alg.fonction.graphique'],
        params: { marches: ['tab-antecedents', 'graph-courbe-image', 'graph-courbe-antecedents'] },
        motsClefs: ['fonction', 'courbe', 'parabole', 'graphique', 'lecture graphique', 'tableau de valeurs',
            'image', 'antécédent', 'deux antécédents', 'brevet'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LITTERAL],
            niveaux: [TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Une fonction ne se dessine pas toujours en ligne droite. Sur une courbe, on LIT exactement comme sur une droite : pour une image, on part de l'axe horizontal, on rejoint la courbe, on tourne vers l'axe vertical. Mais l'antécédent réserve une surprise : la ligne horizontale qui part d'une image peut rencontrer la courbe DEUX fois — et chaque rencontre donne un antécédent. Un nombre n'a jamais qu'UNE image ; une image peut avoir PLUSIEURS antécédents. C'est la faute classique du brevet : n'en donner qu'un. Dans un tableau, c'est le même nombre écrit deux fois dans la ligne du bas. Les deux antécédents se tapent dans l'ordre qu'on veut."
    },
    {
        id: 'alg-fonction-intersection',
        cree: '2026-12-02',
        title: 'Deux Droites qui se Croisent',
        generatorId: 'alg.fonctions-affines', activityId: 'numpad',
        consignePapier: 'Écris l\'équation f(x) = g(x), puis chaque ligne de sa résolution.',
        colonnesPapier: 2,
        lignesReponsePapier: 3,
        skills: ['alg.fonction.intersection'],
        params: { marches: ['inter-y', 'inter-x', 'graph-inter', 'inter-axe'] },
        motsClefs: ['fonction', 'intersection', 'droites', 'équation', 'système', 'graphique'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LITTERAL],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Deux droites se coupent au point où les deux fonctions donnent la MÊME image. Sur le graphique, on lit ses coordonnées : l'abscisse sur l'axe horizontal, l'ordonnée sur l'axe vertical. Par le calcul, on écrit f(x) = g(x) et l'on résout : on rassemble les x d'un côté et les nombres de l'autre, en faisant la même chose des deux côtés. Et une droite coupe l'axe horizontal là où f(x) = 0."
    },
    {
        // SIMPLIFIER ET RÉDUIRE. Rémy : « j'aimerais bien un exercice qui
        // entraîne à simplifier et à réduire des expressions littérales
        // (d'abord 2*x = 2x) — ATTENTION ON UTILISE LE SIGNE FOIS. »
        //
        // La majuscule est de lui, et elle commande l'exercice : l'énoncé écrit
        // « 2 × x », jamais « 2x ». C'est précisément le signe qu'on apprend à
        // faire disparaître, et l'exercice n'aurait plus d'objet si la question
        // l'avait déjà supprimé.
        id: 'num-litteral-reduire',
        cree: '2026-08-27',
        consignePapier: "Écris chaque expression le plus simplement possible.",
        colonnesPapier: 3,
        title: 'Simplifier et Réduire',
        generatorId: 'num.litteral.reduire', activityId: 'bubbles',
        motsClefs: ['calcul littéral', 'expression', 'réduire', 'simplifier', 'lettre',
            'coefficient', 'terme', 'facteur', 'signe fois'],
        tags: { chemin: [D, LITT], niveaux: [CINQUIEME, QUATRIEME] },
        instruction: "Treize marches, deux questions chacune, et TROIS GESTES qu'on confond tout le temps. D'abord on ENLÈVE le signe × : 3 × x s'écrit 3x, et le nombre se range devant la lettre — rien n'est calculé, c'est une convention. Ensuite on REGROUPE des facteurs : 3 × x × 4 = 12x, et là les nombres se multiplient. Enfin on RÉDUIT une somme : 2x + 3x = 5x, et là on ajoute — c'est le contraire du geste précédent, et c'est là qu'on se trompe. Deux pièges à retenir : x + x = 2x mais x × x = x², et « 2x + 3 » ne se réduit pas du tout."
    },
    {
        // LA SUITE DIRECTE DU PRÉCÉDENT, et Rémy l'a demandée en ces termes :
        // « j'aimerais bien un exercice pour simplifier une expression
        // littérale du genre 3x² + 2x − 12x etc., mets des boutons carrés voire
        // cube. On essaie d'être progressif. »
        //
        // SON EXEMPLE EST TOUTE LA LEÇON : trois termes, et deux seulement se
        // regroupent. C'est la faute la plus tenace du chapitre, et elle ne se
        // travaille qu'en posant des questions dont la réponse est parfois
        // « on ne peut pas aller plus loin ».
        //
        // ET LA RÉPONSE SE TAPE. « Mets des boutons carrés voire cube » est une
        // demande d'ÉCRITURE : reconnaître « 3x² − 10x » parmi quatre lignes ne
        // prouve pas qu'on sache l'écrire, et c'est écrire qu'on demandera au
        // contrôle. D'où l'activité `litteral-saisie` et son clavier, où ² et ³
        // sont des touches — sur une tablette, elles n'existent nulle part
        // ailleurs.
        id: 'num-litteral-puissances',
        cree: '2026-08-28',
        consignePapier: "Réduis chaque expression. Attention : on ne regroupe que ce qui a le même exposant.",
        colonnesPapier: 3,
        title: 'Carrés, Cubes et Réduction',
        generatorId: 'num.litteral.puissances', activityId: 'litteral-saisie',

        motsClefs: ['calcul littéral', 'puissance', 'carré', 'cube', 'exposant', 'degré',
            'réduire', 'terme', 'expression'],
        tags: { chemin: [D, LITT], niveaux: [QUATRIEME] },
        instruction: "Dix marches, deux questions chacune, et une seule règle : on ne regroupe QUE ce qui a le même exposant. On apprend d'abord à écrire une puissance (x × x, c'est x²), puis à regrouper ce qui se regroupe (2x² + 5x² = 7x², et l'exposant ne bouge pas), puis — c'est la marche décisive — à NE PAS regrouper ce qui ne se regroupe pas : 3x² + 2x est déjà réduit. Si x vaut 5, alors x vaut 5 et x² en vaut 25 ; les additionner reviendrait à ajouter des mètres à des mètres carrés. La réponse s'écrit, avec des touches x, x² et x³."
    },
    // ── DÉVELOPPER : ONZE BARREAUX, ET UNE AIRE À CHACUN ────────────────────
    //
    // Rémy : « j'aimerais bien des exercices très progressifs et visuels sur le
    // développement simple et double développement ».
    //
    // LE CHAPITRE MANQUAIT ENTRE LES DEUX QUI ENCADRENT CETTE PLACE : réduire
    // une expression est juste au-dessus, factoriser est en Seconde, et rien
    // n'apprenait à ouvrir une parenthèse. C'est pourtant le geste dont la
    // factorisation est l'inverse, et celui par lequel on la VÉRIFIE.
    //
    // ── DÉVELOPPER : UN EXERCICE, ONZE BARREAUX À COCHER ────────────────────
    //
    // RÉMY : « on a quand même beaucoup d'exercices pour la même chose ».
    //
    // Quinze cartes ici — onze barreaux, deux révisions, deux pas à pas — pour
    // deux réglages qui existaient déjà. La progression n'est pas perdue, elle
    // change de place : elle était dans l'ordre où l'on posait les cartes, elle
    // est maintenant dans les cases cochées. Les onze barreaux se plient en
    // deux temps — la distributivité simple, la double —, et cocher un temps
    // entier fait exactement ce que faisaient « dev-simple » et « dev-double ».
    {
        id: 'dev',
        cree: '2026-09-25',
        title: 'Développer : distributivité simple et double',
        consignePapier: 'Développer et réduire les expressions suivantes.',
        colonnesPapier: 2,
        generatorId: 'lit.developpement', activityId: 'buttons',
        params: {},
        motsClefs: ['développer', 'développement', 'distributivité', 'parenthèse',
            'calcul littéral', 'identité remarquable', 'aire', 'rectangle',
            'double distributivité', 'carré', 'progression'],
        tags: { chemin: [D, LITT], niveaux: [QUATRIEME, TROISIEME, SECONDE] },
        instruction: "Onze barreaux en deux temps, et tu choisis ceux que la classe "
            + "travaille. La distributivité simple d'abord — 3(x + 2), puis le moins "
            + "dans la parenthèse, le coefficient devant la lettre, le facteur négatif, "
            + "deux distributions à réunir. Puis la double : (x + 2)(x + 3) jusqu'au "
            + "carré (x + 4)² et à la différence (x − 5)(x + 5), qu'on relira à "
            + "l'envers pour factoriser."
    },
    // ── ET LA MÊME CHOSE, LIGNE À LIGNE ─────────────────────────────────────
    //
    // RÉMY : « on peut proposer une ligne pour pouvoir le taper », puis
    // « c'est génial ton idée de carte "pas à pas" prête ».
    //
    // C'est la ligne que les flèches dessinent : les produits ÉCRITS avant
    // d'être calculés. Celui qui la saute est celui qui oublie les deux
    // produits du milieu, et un « faux » sur la réponse entière ne dit pas
    // lequel des quatre a manqué.
    //
    // LE PAS À PAS RESTE UN RÉGLAGE, disponible sur les onze barreaux ; cette
    // carte-ci est ce réglage déjà posé, pour qu'on l'attrape sans ouvrir le
    // panneau quand on prépare une remédiation.
    {
        id: 'dev-pas',
        cree: '2026-09-25',
        title: 'Développer pas à pas',
        consignePapier: 'Développer et réduire les expressions suivantes.',
        colonnesPapier: 2,
        generatorId: 'lit.developpement', activityId: 'buttons',
        params: { etapes: 'oui' },
        motsClefs: ['développer', 'pas à pas', 'étapes', 'étape', 'détaillé', 'méthode',
            'distributivité', 'double distributivité', 'parenthèse', 'calcul littéral'],
        tags: { chemin: [D, LITT], niveaux: [QUATRIEME, TROISIEME, SECONDE] },
        instruction: "Les mêmes questions, écrites ligne à ligne : les produits "
            + "d'abord, sans les calculer, puis on calcule, puis on réunit. Le champ "
            + "montre la FORME attendue, et seule la dernière ligne compte pour la "
            + "séance — les autres sont l'écriture du raisonnement."
    },
    // ── LA SÉQUENCE LABOMEP DE RÉMY — 6 décembre ────────────────────────
    // « On a ce genre d exercice la c est sur labomep », deux photos d'une
    // séquence « calcul algébrique ». Sept de ses dix exercices existaient ;
    // voici ce qui manquait côté développement : le BILAN des identités, avec
    // un coefficient devant x (« les 8 configurations possibles »), et le
    // BROUILLON — on écrit ses lignes, chacune est testée, on valide à la fin.
    {
        id: 'dev-bilan',
        cree: '2026-12-06',
        title: 'Identités remarquables : le bilan',
        consignePapier: 'Développer et réduire les expressions suivantes.',
        colonnesPapier: 2,
        generatorId: 'lit.identites', activityId: 'buttons',
        params: {},
        motsClefs: ['identité remarquable', 'identités remarquables', 'carré d\'une somme',
            'carré d\'une différence', 'double produit', 'développer', 'bilan', 'calcul littéral'],
        tags: { chemin: [D, LITT], niveaux: [TROISIEME, SECONDE] },
        instruction: "Les trois identités, d'abord avec x tout seul — (x + 4)², "
            + "(x − 5)(x + 5) — puis avec un coefficient et tous les signes : (3x − 2)², "
            + "(−3x + 2)², (2 − 3x)², (3x − 2)(3x + 2). C'est le même carré huit fois ; "
            + "la faute reine reste d'oublier le double produit."
    },
    {
        id: 'dev-brouillon',
        cree: '2026-12-06',
        title: 'Développer au brouillon',
        consignePapier: 'Développer et réduire les expressions suivantes.',
        colonnesPapier: 2,
        generatorId: 'lit.developpement', activityId: 'buttons',
        params: { etapes: 'libre' },
        motsClefs: ['développer', 'brouillon', 'tester', 'lignes', 'étapes', 'labomep',
            'distributivité', 'double distributivité', 'calcul littéral'],
        tags: { chemin: [D, LITT], niveaux: [TROISIEME, SECONDE] },
        instruction: "Tu écris l'expression ENTIÈRE, ligne après ligne, comme sur ta "
            + "copie. « Tester ma ligne » (ou la touche Entrée) dit seulement si elle est "
            + "encore égale à l'expression de départ — six essais. Quand tu penses avoir "
            + "fini, « C'est ma réponse » : tu as deux validations, et la réponse doit "
            + "être développée ET réduite."
    },
    {
        // TROIS TEMPS, ET L'ORDRE EST LE SUJET. « ×10, on ajoute un zéro » est
        // une règle qui marche pour les entiers et casse dès la première
        // décimale. On ne la déloge pas en la contredisant : on la déloge en
        // faisant MANIPULER ce qui se passe — la virgule se décale d'un rang
        // vers la droite — assez longtemps pour que l'image remplace la
        // formule. Ensuite seulement on demande de choisir, puis d'écrire.
        // On dit « la virgule se décale » et non « les chiffres glissent » :
        // les deux lectures sont vraies et donnent le même nombre, mais c'est
        // la première que l'élève entend en classe, et l'exercice ne doit pas
        // dire le contraire du professeur.
        id: 'num-virgule',
        jeu: false, title: 'La Virgule qui se décale',
        cree: '2026-08-11',
        activityId: 'virgule',
        // Sur le papier, le glissement dans le tableau de numération n'a pas
        // d'équivalent — c'est justement ce que l'écran apporte. Reste
        // l'égalité à compléter, qui est l'entraînement classique du chapitre.
        printGeneratorId: 'num.virgule-fiche',
        consignePapier: "Complète. Attention : « ×10, on ajoute un zéro » est faux dès qu'il y a une virgule.",
        colonnesPapier: 3,
        params: { niveau: 'facile', parPhase: 3 },
        paramSchema: [
            {
                id: 'niveau', type: 'select', label: 'Difficulté',
                aide: 'En facile, on ne fait que multiplier, par 10 ou par 100 : on installe le '
                    + 'sens du décalage avant d\'ajouter la division. Le nombre de départ a toujours '
                    + 'une partie décimale.',
                options: [
                    { value: 'facile', label: '× 10 et × 100 seulement' },
                    { value: 'moyen', label: '× et ÷ par 10, 100, 1000' },
                    { value: 'difficile', label: 'Idem, jusqu\'aux millièmes' }
                ],
                default: 'facile'
            },
            {
                id: 'parPhase', type: 'number', label: 'Réussites par temps', min: 1, max: 8, default: 3,
                aide: "Combien de fois il faut réussir avant de passer au temps suivant : d'abord faire glisser, puis choisir parmi quatre, puis écrire de tête."
            }
        ],
        skills: ['num.dec.puissances10'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.DECIMAUX], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Trois temps. D'abord tu DÉCALES LA VIRGULE dans le tableau de numération avec les flèches : × 10 la pousse d'un rang vers la DROITE, ÷ 10 d'un rang vers la gauche. Les chiffres, eux, ne bougent pas — et c'est ce qui rend la règle visible : le chiffre qui valait des dixièmes se retrouve à gauche de la virgule, il vaut maintenant des unités. Ensuite on te demandera de choisir le résultat parmi quatre, puis de l'écrire toi-même. Attention au piège : « multiplier par 10, on ajoute un zéro » est faux dès qu'il y a une virgule — 2,5 et 2,50 sont le même nombre."
    },
    {
        // LES PUISSANCES DE 10 — PREMIER TEMPS : RECONNAÎTRE.
        //
        // Rémy : « Des exercices sur les puissances de 10 dont l'écriture
        // scientifique, hyper progressif : déjà reconnaître puis transformer. »
        // Ce sont ses deux mots qui font les deux exercices, et c'est le bon
        // découpage : la faute de quatrième n'est pas de mal calculer, c'est
        // d'écrire 34 × 10³ et de croire que c'est une écriture scientifique.
        // L'élève transforme avant de savoir ce qu'il doit obtenir.
        //
        // QUATRE MARCHES ICI, et la dernière est la plus précieuse : « dis
        // POURQUOI ce n'en est pas une ». Tant qu'un élève ne sait pas nommer
        // le défaut — trop grand, ou trop petit —, il déplace sa virgule au
        // hasard et tombe juste une fois sur deux.
        id: 'num-puissances-reconnaitre',        title: 'Puissances de 10 — reconnaître',
        cree: '2026-08-25',
        // Rémy : « mets juste calcule ». L'`instruction` ci-dessous explique
        // les quatre marches à l'écran, où l'on a le temps de lire ; sur le
        // papier, elle faisait neuf cents caractères en tête d'exercice.
        consignePapier: 'Calcule.',
        colonnesPapier: 3,
        generatorId: 'num.puissances-reconnaitre', activityId: 'buttons',
        skills: ['num.puissances.dix'],
        motsClefs: ['puissances', 'puissance de 10', 'exposant', 'écriture scientifique',
            'notation scientifique', 'reconnaître', 'grands nombres', 'petits nombres'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.DECIMAUX],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Quatre marches, dans l'ordre, et l'on monte tout seul toutes les trois questions. D'abord LIRE une puissance de 10 : 10⁴ vaut 10 000, un 1 suivi de quatre zéros, et 10⁻³ vaut 0,001 — le 1 descend au troisième rang après la virgule. Attention au piège du signe : un exposant négatif ne donne JAMAIS un nombre négatif, il donne un nombre tout petit mais positif. Ensuite l'inverse : 1 000, c'est 10 puissance combien ? Puis on aborde l'écriture scientifique, mais SANS RIEN TRANSFORMER : on apprend d'abord à la reconnaître. Elle s'écrit a × 10ⁿ avec un seul chiffre avant la virgule, et ce chiffre n'est pas zéro — 34 × 10³ n'en est pas une, 0,34 × 10⁵ non plus. Enfin la marche qui compte vraiment : dire POURQUOI. Le nombre devant est-il trop grand, ou trop petit ? Les deux ne se corrigent pas dans le même sens, et tant qu'on ne les distingue pas, on déplace sa virgule au hasard."
    },
    {
        // LES PUISSANCES DE 10 — SECOND TEMPS : TRANSFORMER.
        //
        // Trois marches : fabriquer l'écriture scientifique, revenir au
        // décimal, comparer deux écritures. La dernière porte un piège qu'on
        // fabrique EXPRÈS une fois sur deux — deux exposants égaux — parce
        // qu'un élève qui a bien retenu « le plus grand exposant gagne » cesse
        // aussitôt de regarder le nombre de devant.
        id: 'num-puissances-transformer',        title: 'Puissances de 10 — écriture scientifique',
        cree: '2026-08-25',
        // Trois marches — fabriquer, revenir au décimal, comparer — et un seul
        // verbe qui les couvre toutes les trois.
        consignePapier: 'Complète.',
        colonnesPapier: 2,
        generatorId: 'num.puissances-transformer', activityId: 'buttons',
        skills: ['num.puissances.scientifique'],
        motsClefs: ['écriture scientifique', 'notation scientifique', 'puissances de 10',
            'exposant', 'transformer', 'comparer', 'ordre de grandeur', 'mantisse'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.DECIMAUX],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Maintenant on transforme, et il n'y a que deux gestes à faire, toujours les mêmes. Un : place la virgule juste après le PREMIER chiffre qui n'est pas zéro — 34 000 donne 3,4, et 0,0052 donne 5,2. Deux : compte de combien de rangs elle a bougé. Et surtout, VÉRIFIE le signe au lieu de le retenir : le nombre de départ est-il plus grand ou plus petit que 1 ? Plus grand, l'exposant est positif ; plus petit, il est négatif. 34 000 = 3,4 × 10⁴, et 0,0052 = 5,2 × 10⁻³. Ensuite on fait le chemin inverse, puis on compare. Pour comparer, regarde l'EXPOSANT d'abord : 2,1 × 10⁵ bat 9,8 × 10⁴, et le 9,8 n'y peut rien — le nombre de devant reste toujours entre 1 et 10, il ne rattrapera jamais un rang entier. Mais si les deux exposants sont égaux, alors c'est le nombre de devant qui décide, et c'est précisément le cas qu'on oublie."
    },
    {
        // LES PRÉFIXES. Rémy : « je ne veux pour l'instant que des exercices
        // sur les puissances sur les préfixes ». Sa fiche en fait une colonne
        // entière — pico à trillion —, puis les remet en jeu sur les codes
        // couleur des résistances et dans le devoir : « un cheveu fait 50 µm,
        // exprime-le en mètres », « 8 To = 8 × 10¹² ».
        //
        // TROIS CHOSES DIFFÉRENTES, ET ON LES CONFOND : le symbole qu'on lit
        // (M), le préfixe qu'on prononce (méga), la puissance avec laquelle on
        // calcule (10⁶). Un élève sait presque toujours dire « méga, c'est un
        // million » et reste bloqué sur « 3 Mo = … octets », faute d'avoir fait
        // le troisième pas.
        id: 'num-puissances-prefixes',        title: 'Kilo, Méga, Giga, Micro, Nano',
        cree: '2026-08-27',
        generatorId: 'num.puissances-prefixes', activityId: 'buttons',
        skills: ['num.puissances.prefixes'],
        // LE RAPPEL DOIT COUVRIR TOUT CE QUE LA FEUILLE DEMANDE. Il n'en
        // nommait que six, et les questions tiraient aussi téra et centi :
        // l'élève lisait la consigne, cherchait « c », et ne le trouvait pas.
        // « centi » est mis à part parce qu'il EST à part — la seule marche
        // qui ne soit pas de trois, héritée du centimètre.
        consignePapier: "Complète. Les préfixes vont de trois en trois : kilo 10³, méga 10⁶, giga 10⁹, téra 10¹² ; milli 10⁻³, micro 10⁻⁶, nano 10⁻⁹. Seul « centi » fait exception : c'est 10⁻², comme dans centimètre.",
        colonnesPapier: 3,
        motsClefs: ['préfixe', 'kilo', 'méga', 'giga', 'téra', 'milli', 'micro', 'nano',
            'pico', 'symbole', 'unité', 'conversion', 'octet', 'watt', 'micromètre'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.DECIMAUX],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Six marches, et l'on monte tout seul toutes les trois questions. On commence par LIRE un symbole — M, µ, n, T — parce que c'est ce qu'on trouve sur un emballage. Puis on passe du préfixe à la puissance (méga = 10⁶), et de la puissance au préfixe. Les préfixes vont de TROIS EN TROIS dans les deux sens, et c'est la seule chose à retenir : kilo 10³, méga 10⁶, giga 10⁹, téra 10¹² ; milli 10⁻³, micro 10⁻⁶, nano 10⁻⁹. Une seule exception, centi (10⁻²), héritée du centimètre. La quatrième marche est un piège qui vaut un milliard : « m » minuscule est MILLI, « M » majuscule est MÉGA. Les deux dernières font ce à quoi tout cela sert : convertir. 50 µm = 50 × 10⁻⁶ m, et 3 Go = 3 000 Mo."
    },
    {
        // CALCULER AVEC DES PUISSANCES. Trois règles, et une seule raison
        // derrière les trois : une puissance COMPTE des facteurs. Le produit
        // ajoute les exposants, le quotient les soustrait, la puissance de
        // puissance les multiplie.
        //
        // LA FAUTE UNIVERSELLE — 10⁵ × 10³ = 10¹⁵ — n'est pas de
        // l'étourderie : le signe × est écrit sous les yeux de l'élève, et il
        // l'applique à ce qu'il voit. C'est donc le distracteur de CHAQUE
        // question de la marche du produit.
        id: 'num-puissances-calcul',        title: 'Calculer avec des Puissances',
        cree: '2026-08-27',
        generatorId: 'num.puissances-calcul', activityId: 'buttons',
        skills: ['num.puissances.regles'],
        // TROIS SORTES DE RÉPONSES, ET LA CONSIGNE DOIT LES ANNONCER TOUTES.
        // « Sous la forme d'une seule puissance » était juste pour 10⁴ × 10⁸,
        // faux pour 2⁵ — dont on attend 32 — et piégeur pour 3⁴ × 5³, dont la
        // bonne réponse est qu'il n'y en a pas. Un élève qui lit une consigne
        // et à qui l'on reproche de l'avoir suivie n'apprend rien.
        consignePapier: "Écris le résultat le plus simple : sa valeur quand elle se calcule (2⁵ = 32), une seule puissance sinon (10⁴ × 10⁸ = 10¹²). Si c'est impossible, écris-le. Tu écriras le calcul !",
        colonnesPapier: 4,
        motsClefs: ['puissances', 'exposant', 'produit', 'quotient', 'multiplier', 'diviser',
            'puissance de puissance', 'règles de calcul', 'même base', 'inverse', 'carré'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.DECIMAUX],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Neuf marches, en trois temps. D'ABORD CE QU'EST UNE PUISSANCE : 2⁵ n'est pas 2 × 5, c'est 2 × 2 × 2 × 2 × 2. Et (−3)² vaut +9 quand −3² vaut −9 : la parenthèse dit si le signe fait partie du nombre qu'on élève au carré. ENSUITE LES DEUX RÈGLES QU'ON ÉCHANGE TOUT LE TEMPS. Le produit AJOUTE les exposants — 10⁵ × 10³ = 10⁸, parce que cinq dix suivis de trois dix font huit dix. Le quotient les SOUSTRAIT — 10⁸ ÷ 10³ = 10⁵. Le signe de l'opération n'est PAS celui qu'on fait sur les exposants, et c'est la faute la plus fréquente du chapitre. ENFIN la puissance de puissance, qui les MULTIPLIE — (10⁴)³ = 10¹², trois paquets de quatre dix —, l'inverse qui change le signe de l'exposant, et la condition qu'on oublie : il faut la MÊME base. 2³ × 5³ ne s'écrit pas sous la forme d'une seule puissance."
    },
    // ── LES PUISSANCES, LIGNE À LIGNE ───────────────────────────────────────
    //
    // RÉMY, EN ROUGE SUR SA FICHE DE QUATRIÈME : « TU ÉCRIRAS LE CALCUL ! »
    //
    // C'est écrit sur chacun de ses exercices, et c'est la demande de cette
    // carte : il ne veut pas le résultat, il veut voir 10³ × 10² = 10³⁺² = 10⁵.
    // La ligne du milieu est celle où la règle se montre — et celle où l'on
    // voit, quand elle est fausse, que l'élève a appliqué le signe de
    // l'opération aux exposants.
    {
        id: 'num-puissances-calcul-pas',
        title: 'Calculer avec des Puissances, pas à pas',
        cree: '2026-09-25',
        generatorId: 'num.puissances-calcul', activityId: 'buttons',
        skills: ['num.puissances.regles'],
        params: { etapes: 'oui' },
        consignePapier: "Écris le résultat le plus simple. Tu écriras le calcul !",
        colonnesPapier: 4,
        motsClefs: ['puissances', 'exposant', 'pas à pas', 'étapes', 'étape', 'détaillé',
            'méthode', 'produit', 'quotient', 'règles de calcul', 'écrire le calcul'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.DECIMAUX],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Les mêmes questions, avec la ligne du milieu : 10⁵ × 10² = 10⁵⁺² = 10⁷. Le 10 est écrit par le logiciel et l'élève ne tape QUE l'exposant : il écrit « 5 + 2 », il lit 10⁵⁺². Rémy : « j'aime pas l'écriture 10^3 pour les élèves » — il n'y a donc ni accent circonflexe ni parenthèses de clavier sur le pavé. Seule la dernière ligne compte pour la séance ; les autres sont la trace qu'on demande sur la copie."
    },

    {
        // ── LES RÈGLES, ET RIEN QU'ELLES ──────────────────────────────────
        //
        // RÉMY : « et un exercice sur les règles sur les puissances
        // 10^3 * 10^2 = 10^(3+2) = 10^5 et on écrit l'opération sur les
        // exposants à chaque fois ».
        //
        // LE MOTEUR FAISAIT DÉJÀ EXACTEMENT CELA. « Calculer avec des
        // Puissances, pas à pas » écrit la ligne du milieu depuis septembre.
        // MESURÉ AU NAVIGATEUR AVANT D'ÉCRIRE QUOI QUE CE SOIT : il ouvre sur
        // « Combien vaut 10³ ? », la première de ses NEUF marches, et la règle
        // du produit n'arrive qu'à la troisième. On peut cocher les marches
        // une par une dans le panneau du professeur — encore faut-il savoir
        // qu'il est là, et c'est beaucoup demander pour une demande aussi
        // simple que « je veux les règles ».
        //
        // CETTE ENTRÉE N'A DONC PAS UNE LIGNE DE MOTEUR À ELLE : c'est le même
        // générateur, avec les cinq marches où l'on écrit vraiment une
        // opération SUR LES EXPOSANTS — produit, quotient, les deux avec des
        // exposants négatifs, et la puissance de puissance.
        //
        // LES MARCHES 1 ET 2 EN SONT EXCLUES, et ce n'est pas un oubli : 2⁵ et
        // (−3)² n'ont AUCUNE opération sur les exposants à écrire. La ligne du
        // milieu y dit autre chose (2 × 2 × 2 × 2 × 2), ce qui est juste mais
        // n'est pas ce qu'il demande ici. Elles restent dans « Calculer avec
        // des Puissances », où elles sont à leur place.
        id: 'num-puissances-regles',
        title: 'Les Règles des Puissances',
        cree: '2026-11-12',
        generatorId: 'num.puissances-calcul', activityId: 'buttons',
        skills: ['num.puissances.regles'],
        params: {
            etapes: 'oui',
            marches: ['produit', 'quotient', 'produitRelatif', 'quotientRelatif',
                'puissanceDePuissance']
        },
        consignePapier: "Écris le résultat sous la forme d'une seule puissance. Tu écriras l'opération sur les exposants !",
        colonnesPapier: 4,
        motsClefs: ['puissances', 'règles', 'règle', 'exposant', 'exposants', 'produit',
            'quotient', 'multiplier', 'diviser', 'puissance de puissance', 'ajouter les exposants',
            'soustraire les exposants', 'pas à pas', 'écrire le calcul', 'même base'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.DECIMAUX],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Les trois règles, et seulement elles — avec l'opération sur les exposants ÉCRITE à chaque fois : 10³ × 10² = 10³⁺² = 10⁵. Rémy : « on écrit l'opération sur les exposants à chaque fois ». Le produit AJOUTE les exposants, le quotient les SOUSTRAIT, la puissance de puissance les MULTIPLIE — et le signe de l'opération n'est JAMAIS celui qu'on fait sur les exposants, ce qui est la faute la plus fréquente du chapitre. Le 10 est écrit par le logiciel et l'élève ne tape QUE l'exposant : il écrit « 3 + 2 », il lit 10³⁺². Seule la dernière ligne compte pour la séance ; celle du milieu est la trace qu'on demande sur la copie. Pour travailler d'abord ce qu'EST une puissance — 2⁵, (−3)² —, prendre « Calculer avec des Puissances »."
    },

    {
        // ── RELIER 10² À 100 ──────────────────────────────────────────────
        //
        // RÉMY : « J'aimerai bien un jeu où on relie 10² à 100, 10⁻³ à 0,001,
        // etc ». C'est l'exercice qu'il donne sur papier depuis toujours, et
        // le dépôt n'avait rien pour : le Memory CACHE ses cartes — on y
        // cherche de mémoire — alors qu'ici tout doit rester sous les yeux.
        // Regarder douze écritures posées à plat et voir lesquelles désignent
        // le même nombre, c'est précisément le travail.
        //
        // QUATRE FAMILLES DE CARTES, et la première est sa demande mot pour
        // mot. Les trois autres suivent le chapitre : les écritures
        // scientifiques, les préfixes, et les MOTS — « un million » ↔ 10⁶,
        // parce qu'un élève qui sait dire « méga, c'est un million » ne sait
        // pas toujours l'écrire en puissance de 10.
        id: 'num-puissances-relier',
        title: 'Relier les Puissances de 10',
        cree: '2026-11-12',
        activityId: 'apparier',
        skills: ['num.puissances.dix'],
        // PAS DE FICHE PAPIER DEPUIS CET EXERCICE, et ce n'est pas un oubli :
        // relier deux colonnes sur une feuille, Rémy le fait déjà à la main en
        // trente secondes, et mieux que nous — il choisit ses nombres.
        sansRevision: true,
        params: { famille: ['puissances'], paires: 6 },
        paramSchema: [
            {
                id: 'famille', type: 'multiselect', label: 'Quelles cartes',
                // LES FAMILLES SE COCHENT — remarque 145 : « je peux avoir envie
                // de faire la marche 4 et 6 ». Le menu donnait une famille, ou
                // « de tout » ; les puissances et l'écriture scientifique sans
                // les préfixes ne se disaient pas. Préfixes et mots ne
                // cohabitent jamais dans un même jeu de cartes (voir
                // `tirerDesPaires`) : cochés ensemble, ils alternent.
                options: [
                    { value: 'puissances', label: '10² ↔ 100' },
                    { value: 'scientifique', label: '5 × 10² ↔ 500' },
                    { value: 'prefixes', label: 'milli ↔ 10⁻³' },
                    { value: 'mots', label: 'un million ↔ 10⁶' }
                ],
                default: ['puissances']
            },
            {
                id: 'paires', type: 'select', label: 'Combien de paires',
                aide: 'Quatre pour commencer. Huit, et le tableau se lit en entier avant de tracer.',
                options: [
                    { value: 4, label: '4 paires' },
                    { value: 6, label: '6 paires' },
                    { value: 8, label: '8 paires' }
                ],
                default: 6
            },
            {
                // RÉMY : « on peut faire un mode rigolo ou les cases bougent 🙂 ».
                //
                // CE N'EST PAS LE DÉFAUT, et c'est voulu : une carte qui
                // dérive demande de VISER, ce qui n'est pas ce qu'on travaille
                // le premier jour. Coché, il transforme une relecture en jeu
                // d'adresse — et c'est très bien pour la deuxième séance, ou
                // pour celui qui a déjà fini.
                id: 'bougent', type: 'checkbox', label: 'Mode rigolo : les cases bougent',
                aide: 'Les cartes dérivent lentement et les traits les suivent. Quand tout est '
                    + 'relié, l’écran se pose : le tableau fini se relit tranquillement.',
                default: false
            },
            {
                // RÉMY : « j'aimerai des cases qui bougent plus vite et
                // partout (on peut régler la vitesse) ».
                //
                // UNE GLISSIÈRE, ET PLUS TROIS CHOIX. Rémy : « tu peux pas
                // mettre un slide de vitesse ». Un `number` borné en forme une
                // tout seul — voir `core/echelle.js`, et c'est lui qui l'avait
                // demandée : « je pensais à qqch, un slider de paramètres ».
                //
                // ET CE N'EST PLUS UNE AMPLITUDE MAIS UNE VITESSE DE VOL. La
                // version d'hier faisait osciller la carte autour de sa place,
                // de 17 à 36 pixels — mesuré, et c'est un frémissement. « Là ça
                // bouge mais vraiment peu » : une oscillation entre deux points
                // ne déplace rien, quelle que soit sa course. Les cartes volent
                // maintenant d'un bord à l'autre du tableau, et le cran règle
                // leur allure : 20 pixels par seconde en bas, 200 en haut.
                id: 'vitesse', type: 'number', label: 'À quelle vitesse ça bouge',
                min: 1, max: 10, default: 4,
                // DEUX PHRASES COURTES, et c'est une règle du dépôt que `npm test`
                // garde : l'aide dit ce que le réglage CHANGE, le pourquoi va ici.
                // Ce qui n'y tient pas : les cartes traversent tout le tableau à
                // tous les crans — c'est l'allure qui change, pas le territoire —,
                // le réglage est sans effet si le mode rigolo est décoché, et un
                // appareil réglé sur « moins d'animations » les laisse en place.
                aide: 'De 1, une dérive qu’on suit sans effort, à 10, où il faut viser. '
                    + 'Les cartes traversent tout le tableau dans les deux cas.'
            }
        ],
        motsClefs: ['relier', 'associer', 'paires', 'puissances de 10', 'exposant',
            'million', 'millième', 'milli', 'méga', 'écriture scientifique', 'jeu',
            'rigolo', 'bougent', 'glisser', 'tirer un trait'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.DECIMAUX],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Deux gestes au choix, et ils font la même chose : TOUCHER une écriture à gauche puis le nombre qui lui correspond à droite, ou APPUYER sur l'une et TIRER le trait jusqu'à l'autre avant de relâcher — le trait se dessine pendant qu'on tire, et la carte visée s'allume. Un trait lâché dans le vide n'est pas une erreur : il s'efface, et rien n'est compté. Rémy : « on pourrait aussi relier en appuyant et relachant ». Le réglage « Mode rigolo » fait DÉRIVER les cartes, chacune à sa cadence, et les traits les suivent ; quand tout est relié, l'écran se pose, parce que le tableau fini est justement celui qu'on vient relire.\n\nTouche une écriture à gauche, puis le nombre qui lui correspond à droite : un trait se trace. 10² va avec 100, 10⁻³ avec 0,001. Si tu te trompes, le trait rouge s'efface et la phrase du milieu te dit POURQUOI la paire ne va pas ensemble — c'est elle qu'il faut lire, pas le score. Un exposant POSITIF donne un grand nombre, un 1 suivi d'autant de zéros ; un exposant NÉGATIF donne un nombre tout petit, mais JAMAIS un nombre négatif. Quand tout est relié, relis le tableau de haut en bas : c'est là que la règle se voit d'un coup."
    },
    {
        // ── RANGER SUR L'ÉCHELLE DES TAILLES ──────────────────────────────
        //
        // RÉMY : « j'aime le fait de ranger sur une échelle de taille. On
        // donne l'objet (en svg) sa valeur sous la forme de 10^... et on
        // range. »
        //
        // LA VALEUR EST DONNÉE, ET C'EST LE MOT QUI DÉCIDE DE TOUT. On ne
        // demande jamais de deviner la taille d'un virus : ce serait de la
        // culture générale, et un élève qui ne la sait pas serait arrêté par
        // autre chose que des mathématiques. La carte porte « Un virus ·
        // 10⁻⁷ m », et le travail est de LIRE cet exposant et de le placer.
        //
        // CE QUE LE RANGEMENT APPREND, ET QU'UN TABLEAU N'APPREND PAS : à la
        // fin, la frise porte toute la collection, et l'on VOIT ce que trois
        // exposants d'écart représentent. C'est précisément ce qu'une liste de
        // nombres ne montre jamais.
        //
        // PLUS DE CASES QUE D'OBJETS — neuf contre cinq. Si la frise était
        // pleine, les deux dernières cartes se placeraient PAR ÉLIMINATION,
        // sans rien lire.
        //
        // PAS DE FICHE PAPIER POUR L'INSTANT, et ce n'est pas un oubli : une
        // frise imprimée serait belle, mais elle demande de porter les dessins
        // dans le PDF, ce qui est un vrai chantier de géométrie. À proposer à
        // Rémy plutôt qu'à bâcler.
        id: 'num-echelle-tailles',
        title: 'L\u2019Échelle des Tailles',
        cree: '2026-11-12',
        activityId: 'frise-puissances',
        skills: ['num.puissances.dix'],
        // ── ET SUR LE PAPIER ──────────────────────────────────────────
        //
        // RÉMY : « Oui fais les deux » — la fraction, et la frise sur papier.
        //
        // À L'ÉCRAN ON DÉPOSE, SUR LA FEUILLE ON ÉCRIT : l'élève inscrit la
        // LETTRE de l'objet dans la case de sa taille. Même travail, geste du
        // papier. Les dessins restent à l'écran, et c'est dit dans
        // `generators/echelleFiche.js` : une image tramée sur une photocopie
        // donne des traits gris et baveux.
        printable: 'echelleTailles', printGeneratorId: 'num.echelle-fiche',
        printParams: { monde: 'nous', objets: 5 },
        consignePapier: 'Écris la lettre de chaque objet dans la case de sa taille.',
        params: { monde: 'nous', objets: 5, carte: 'decimale' },
        paramSchema: [
            {
                // RÉMY, après l'avoir essayé : « c'est hyper facile l'échelle
                // des tailles, il suffit de placer 10^4 à 10^4, où est la
                // recherche ? » Il avait raison : la carte disait « 10⁴ m »,
                // la case disait « 10⁴ m ». C'était apparier deux étiquettes
                // identiques.
                //
                // LA RECHERCHE VIENT DE L'ÉCART entre ce que porte la carte et
                // ce que porte l'échelle. Et il a tranché : « par contre reste
                // sur des puissances de 10 » — donc des puissances PURES,
                // jamais 1,27 × 10⁷.
                id: 'carte', type: 'select', label: 'Ce qui est écrit sur la carte',
                aide: 'L\u2019échelle, elle, porte toujours 10\u207F : c\u2019est l\u2019écart entre les '
                    + 'deux écritures qui fait l\u2019exercice.',
                options: [
                    { value: 'decimale', label: '0,000 1 m — compter les rangs' },
                    { value: 'nom', label: 'Rien que le nom — chercher la taille' },
                    { value: 'puissance', label: '10\u207B\u2074 m — pour la première fois seulement' }
                ],
                default: 'decimale'
            },
            {
                id: 'monde', type: 'select', label: 'Quel monde',
                aide: 'Chaque monde couvre neuf puissances de 10, de la plus grande en haut '
                    + 'à la plus petite en bas.',
                options: [
                    { value: 'nous', label: 'Autour de nous — du cheveu à la ville' },
                    { value: 'petit', label: 'L\u2019infiniment petit — de l\u2019atome au cheveu' },
                    { value: 'univers', label: 'L\u2019Univers — de la ville au système solaire' }
                ],
                default: 'nous'
            },
            {
                id: 'objets', type: 'select', label: 'Combien d\u2019objets à ranger',
                aide: 'Jamais plus de six : au-delà, les dernières cartes se placent par '
                    + 'élimination au lieu de se lire.',
                options: [
                    { value: 3, label: '3 objets — pour commencer' },
                    { value: 5, label: '5 objets' },
                    { value: 6, label: '6 objets' }
                ],
                default: 5
            }
        ],
        motsClefs: ['échelle', 'tailles', 'ordre de grandeur', 'ranger', 'ordonner',
            'puissances de 10', 'exposant', 'atome', 'virus', 'cheveu', 'Terre', 'Soleil',
            'système solaire', 'jeu', 'frise', 'comparer'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.DECIMAUX],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "L'échelle porte des puissances de 10 — 10⁴ m, 10³ m, … — et les cartes portent la MÊME taille écrite autrement : « 0,000 1 m » pour un cheveu. Tout l'exercice est là : compter les rangs pour retrouver 10⁻⁴, puis poser la carte. Rémy : « c'est hyper facile de placer 10^4 à 10^4, où est la recherche ? » — elle est dans l'écart entre les deux écritures. Le réglage « Ce qui est écrit sur la carte » la règle : l'écriture décimale pour travailler les rangs ; RIEN QUE LE NOM pour chercher la taille, et alors une erreur écrit la mesure sur la carte, ce qui laisse l'exercice entier ; la puissance toute faite pour la toute première fois. Un exposant négatif ne donne jamais un nombre négatif : il donne un nombre tout petit, mais positif. On touche la carte puis sa case, ou on tire la carte jusqu'à elle. Si l'on se trompe, on ne dit pas « c'est faux » : on dit DE COMBIEN — « cent fois trop grand ». Quand tout est rangé, relis l'échelle de haut en bas : chaque case vaut DIX FOIS la précédente."
    },

    {
        // ── LE TABLEAU DES PRÉFIXES ───────────────────────────────────────
        //
        // RÉMY : « j'aimerai bien des exercices de conversion avec milli,
        // million (on peut proposer un tableau) ».
        //
        // C'EST LE TABLEAU DE CONVERSION QU'IL CONNAÎT DÉJÀ, avec une famille
        // de plus. Pas un second tableau écrit à côté : le même moteur, les
        // mêmes gestes, les mêmes colonnes — seule la liste des unités change.
        // Un élève qui a converti des longueurs en sixième retrouve ici le
        // geste exact, et c'est précisément ce qui fait comprendre que les
        // préfixes ne sont pas une nouveauté mais la MÊME chose, en plus large.
        //
        // TROIS COLONNES PAR PRÉFIXE, parce qu'ils vont de mille en mille. Les
        // aires en coiffent deux, les volumes trois : la forme existait.
        //
        // SUR LE WATT, et le commentaire de `core/conversion.js` dit pourquoi :
        // c'est la seule unité courante où les quatre marches existent
        // vraiment — 20 mW une diode, 9 W une ampoule, 2 kW une bouilloire,
        // 3 MW une éolienne. Et « méga », c'est le MILLION qu'il demande.
        id: 'num-prefixes-tableau',
        title: 'Milli, Kilo, Méga — le tableau',
        cree: '2026-11-12',
        activityId: 'conversion',
        skills: ['num.puissances.prefixes'],
        printable: 'conversion', printGeneratorId: 'mes.conversion-fiche',
        printParams: { famille: 'prefixes', lignes: 8, entetes: true, ecart: 3, tableau: true },
        consignePapier: 'Complète le tableau et effectue les conversions.',
        params: { famille: 'prefixes', ecart: 3, decimales: false },
        paramSchema: [
            {
                id: 'ecart', type: 'select', label: 'Écart entre les unités',
                aide: 'Une seule marche pour commencer : W → kW. Trois marches, c\u2019est mW → kW.',
                options: [
                    { value: 3, label: '1 marche — pour commencer (W → kW)' },
                    { value: 6, label: 'Jusqu\u2019à 2 marches (W → MW)' },
                    { value: 9, label: 'Tout le tableau (mW → MW)' }
                ],
                default: 3
            },
            {
                id: 'decimales', type: 'checkbox', label: 'Nombres à virgule au départ',
                aide: 'Sans cela, on part toujours d\u2019un entier — la virgule n\u2019apparaît qu\u2019à l\u2019arrivée.',
                default: false
            }
        ],
        motsClefs: ['préfixe', 'milli', 'kilo', 'méga', 'million', 'millième', 'watt',
            'tableau', 'conversion', 'puissances de 10', 'mW', 'kW', 'MW'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.DECIMAUX],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Le tableau que tu connais, avec les préfixes à la place des unités — et ils y sont DÉJÀ POSÉS, chacun avec son nom entier et ce qu'il vaut : MW, mégawatt, 1 000 000 W. Rémy : « Mets le nom dans le tableau et leur équivalent non minifié, il faut que ce soit plus simple ». CHAQUE PRÉFIXE COIFFE TROIS COLONNES, parce qu'ils vont de MILLE EN MILLE : du watt au kilowatt il y a trois rangs, et du kilowatt au mégawatt trois autres. C'est la seule chose à retenir, et elle explique tout le reste. On place d'abord le nombre dans le tableau — le chiffre des unités sous la colonne de son unité —, puis on lit la conversion sous le préfixe demandé, en complétant par des zéros. 2 kW = 2 000 W, et 2 000 W = 0,002 MW. Les quatre marches existent pour de vrai : une diode fait 20 mW, une ampoule 9 W, une bouilloire 2 kW, une éolienne 3 MW."
    },
    {
        // ── MULTIPLIER PAR UNE PUISSANCE DE 10 ────────────────────────────
        //
        // RÉMY, en préparant son chapitre : « je ne crois pas qu'il y ait des
        // calculs du genre 5 × 10² ou 6 × 10⁻⁵ etc. »
        //
        // IL AVAIT RAISON, ET C'EST VÉRIFIÉ : « Puissances de 10 — écriture
        // scientifique » demande bien « écris 3,47 × 10⁴ sans puissance de 10 »,
        // mais il tire TOUJOURS deux ou trois chiffres significatifs — jamais
        // « 5 × 10² » — et il présente le geste comme un changement d'écriture.
        // « Calculer avec des Puissances », lui, travaille 10⁵ × 10³, des
        // puissances SEULES. Le produit d'un nombre PAR une puissance, qui est
        // le calcul le plus courant du chapitre, n'était nulle part.
        //
        // CINQ MARCHES, et les deux dernières sont son « etc. » : le produit et
        // le quotient de deux écritures, là où la règle des nombres et celle
        // des exposants se rencontrent.
        id: 'num-puissances-produit',
        title: 'Multiplier par une Puissance de 10',
        cree: '2026-11-12',
        generatorId: 'num.puissances-produit', activityId: 'buttons',
        skills: ['num.puissances.scientifique'],
        // « a × 10ⁿ » NE S'IMPRIME PAS : le « ⁿ » en exposant Unicode sort
        // « 10^n » sur la fiche, là où 10⁻² s'imprime très bien. On donne donc
        // la forme attendue par un EXEMPLE, ce qui est de toute façon plus
        // clair pour un élève de quatrième qu'une formule avec des lettres.
        consignePapier: "Calcule. Les produits et les quotients s'écrivent comme 6 × 10⁻² : un nombre, puis une puissance de 10.",
        colonnesPapier: 3,
        motsClefs: ['puissances de 10', 'multiplier', 'exposant', 'écriture scientifique',
            'produit', 'quotient', 'virgule', 'déplacer la virgule', 'physique',
            'notation scientifique', 'grands nombres', 'petits nombres'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.DECIMAUX],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Cinq marches, et l'on monte tout seul toutes les trois questions. D'ABORD EFFECTUER : 5 × 10² = 500. Multiplier par 10², c'est déplacer la virgule de DEUX rangs vers la droite, en complétant par des zéros. PUIS LE CAS QUI PIÈGE : 6 × 10⁻⁵ = 0,000 06. L'exposant est négatif, donc la virgule part vers la GAUCHE et le nombre devient tout petit — mais il ne devient JAMAIS négatif, et c'est la faute qu'on voit le plus. TROISIÈME MARCHE, le chemin inverse : 4 500 = 4,5 × 10 puissance combien ? Compte les rangs, et regarde si le nombre a grandi ou rapetissé — c'est cela qui donne le signe. ENFIN LES DEUX DERNIÈRES, où tout se rencontre : (3 × 10⁴) × (2 × 10⁻⁶). Range d'un côté les nombres, de l'autre les puissances : 3 × 2 = 6, et 10⁴ × 10⁻⁶ = 10⁻². Le signe × est écrit entre les deux nombres, pas entre les exposants : un produit de puissances AJOUTE les exposants, un quotient les SOUSTRAIT."
    },
    {
        // ── L'ÉCRITURE SCIENTIFIQUE EN DEUX TEMPS ──────────────────────────
        //
        // RÉMY, 26 novembre : « J'aimerais bien un exercice dans les puissances
        // du genre : on a 134 × 10⁵, on met d'abord 134 sous forme scientifique
        // en laissant le 10⁵, puis après on applique la règle des puissances
        // pour avoir à la fin 1,34 × 10⁷. »
        //
        // CE QUI N'EXISTAIT PAS : « Multiplier par une Puissance de 10 », juste
        // au-dessus, multiplie deux écritures DÉJÀ scientifiques, en QCM ; et
        // « Puissances de 10 — écriture scientifique » transforme un nombre
        // SEUL. Le nombre qui n'est pas entre 1 et 10 ET déjà multiplié par une
        // puissance — le bout de chaque calcul de physique — n'était nulle part.
        //
        // ON ÉCRIT LA LIGNE DU MILIEU, au lieu de choisir le résultat : c'est
        // elle que l'élève saute quand il écrit 1,34 × 10⁵.
        id: 'num-puissances-deux-temps',
        title: 'Écriture Scientifique en Deux Temps',
        cree: '2026-11-26',
        generatorId: 'num.puissances-deux-temps', activityId: 'scientifique-deux-temps',
        skills: ['num.puissances.scientifique', 'num.puissances.regles'],
        consignePapier: 'Écris chaque nombre en écriture scientifique, en deux temps : d\'abord le nombre de devant, puis la règle des puissances.',
        colonnesPapier: 1,
        motsClefs: ['écriture scientifique', 'notation scientifique', 'puissances de 10', 'deux temps',
            'exposant', 'produit de puissances', 'ajouter les exposants', 'règle des puissances',
            'mantisse', 'physique', 'grands nombres', 'petits nombres'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.DECIMAUX],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Le nombre de départ s'écrit déjà avec une puissance de 10, mais le nombre de DEVANT n'est pas entre 1 et 10 : 134 × 10⁵. On le met en écriture scientifique en DEUX TEMPS, ligne par ligne, comme au cahier. PREMIER TEMPS : 134 tout seul, SANS TOUCHER au 10⁵. On place la virgule après le premier chiffre qui n'est pas zéro — 1,34 — et l'on compte de combien de rangs elle a bougé : 134 = 1,34 × 10². On écrit donc 1,34 × 10² × 10⁵, le 10⁵ toujours là. Vérifie le signe : le nombre de devant était-il plus grand ou plus petit que 1 ? 0,045 = 4,5 × 10⁻². SECOND TEMPS, la règle des puissances : 10² × 10⁵, un produit de puissances de 10 AJOUTE les exposants, 2 + 5 = 7. Le nombre de devant ne change plus, il se recopie tout seul : 1,34 × 10⁷. Touche une case pour l'écrire ; la touche − met ou enlève le signe moins d'un exposant. Le piège est d'écrire 1,34 × 10⁵ : la virgule a bougé, et ce déplacement se paie dans l'exposant. Cinq marches : un entier devant, un décimal, un nombre plus petit que 1, un exposant négatif, puis les deux à la fois."
    },

    // ── LES TROIS JEUX VIFS, DANS LE CATALOGUE ────────────────────────────
    //
    // RÉMY : « Je préfère un jeu assez rapide fun », puis « Les 3 sont top tu
    // peux y aller », puis « j'aimerai bien avoir les jeux plateaux dispo/demo
    // dans les derniers jeux ». Ils ne vivaient que dans sa barre de pilotage.
    //
    // LES TROIS PARTAGENT UNE CONSIGNE QUI CHANGE toutes les vingt secondes —
    // LES MULTIPLES DE 7, LES NOMBRES PREMIERS, PLUS GRAND QUE 40 — et c'est
    // elle qui les rend mathématiques : le terrain ne bouge pas, les mêmes
    // nombres changent de camp, et tout le monde doit repartir.
    //
    // AUCUNE COMPÉTENCE N'Y EST ACCROCHÉE, ET C'EST UNE DÉCISION.
    //
    // La consigne est tirée dans SIX familles — parité, comparaison,
    // multiples, encadrement, carrés, premiers — et le réglage décide
    // lesquelles. En nommer une décrirait un sixième du jeu, et le bilan par
    // compétence se remplirait de lignes qui ne mesurent pas ce qu'elles
    // annoncent. C'est le raisonnement que ce dépôt a déjà écrit pour Les
    // Petites Ailes, et il vaut ici pour la raison inverse : non pas parce
    // qu'il n'y a rien à travailler, mais parce qu'il y en a trop pour une
    // seule ligne.
    {
        id: 'num-chat-perche', title: 'Le Chat Perché',
        cree: '2026-11-11',
        activityId: 'chat-perche',
        skills: [], horsProgression: true,
        sansRevision: true,
        paramSchema: JEU_VIF_REGLAGES,
        params: { familles: ['parite', 'comparaison', 'multiples'], joueurs: 12, secondes: 150, maxi: 99 },
        motsClefs: ['chat perché', 'consigne', 'multiples', 'premiers', 'pairs',
            'carrés', 'à plusieurs', 'jeu de classe', 'poursuite', 'perchoir'],
        tags: { chemin: [D, NUM],
                niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "LE CHAT ARRIVE, et tu n'es sauvé que PERCHÉ SUR UN NOMBRE QUI OBÉIT à la consigne du haut de l'écran. Perché sur un bon nombre, tu marques des points tant que tu y restes. Perché sur un mauvais, tu es figé deux secondes et tu perds des points — alors vérifie avant de monter. LA CONSIGNE CHANGE TOUTES LES VINGT SECONDES, et les nombres du terrain ne bougent pas : ton perchoir d'avant peut devenir mauvais sous tes pieds, et il faut repartir. Pour te déplacer : pose le doigt sur le terrain, ou tiens les flèches."
    },
    {
        id: 'num-la-ruee', title: 'La Ruée',
        cree: '2026-11-11',
        activityId: 'la-ruee',
        skills: [], horsProgression: true,
        sansRevision: true,
        paramSchema: JEU_VIF_REGLAGES,
        params: { familles: ['parite', 'comparaison', 'multiples'], joueurs: 12, secondes: 150, maxi: 99 },
        motsClefs: ['ruée', 'ramasser', 'consigne', 'multiples', 'premiers', 'pairs',
            'carrés', 'à plusieurs', 'jeu de classe', 'course'],
        tags: { chemin: [D, NUM],
                niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "RAMASSE LES NOMBRES QUI OBÉISSENT à la consigne du haut de l'écran, en passant dessus. Chaque bon nombre rapporte des points. UN MAUVAIS COÛTE CHER : tu es figé deux secondes et tu perds des points, donc il vaut mieux ralentir une seconde que ramasser au hasard. La consigne change toutes les vingt secondes. Pour te déplacer : pose le doigt sur le terrain, ou tiens les flèches."
    },
    {
        id: 'num-pluie-nombres', title: 'La Pluie de Nombres',
        cree: '2026-11-11',
        activityId: 'pluie-nombres',
        skills: [], horsProgression: true,
        sansRevision: true,
        paramSchema: JEU_VIF_REGLAGES,
        params: { familles: ['parite', 'comparaison', 'multiples'], joueurs: 12, secondes: 150, maxi: 99 },
        motsClefs: ['pluie', 'attraper', 'panier', 'consigne', 'multiples', 'premiers',
            'pairs', 'carrés', 'à plusieurs', 'jeu de classe'],
        tags: { chemin: [D, NUM],
                niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "DES NOMBRES TOMBENT. Attrape avec ton panier CEUX QUI OBÉISSENT à la consigne du haut de l'écran, et LAISSE FILER LES AUTRES — attraper un mauvais te fige deux secondes et te coûte des points. Ici tu ne te déplaces qu'EN LARGEUR : le panier est sur une ligne. La consigne change toutes les vingt secondes, et ce qui tombait pour toi tombe alors pour personne. Pose le doigt sous le nombre que tu veux, ou tiens les flèches gauche et droite."
    }
];

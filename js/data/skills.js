// Référentiel de compétences : la colonne vertébrale didactique.
//
// Avant, les "notions" étaient des chaînes devinées à partir de la forme des
// données (`qd.t !== undefined` => `mult:7`). Ici elles deviennent des données
// de premier ordre, avec un libellé, un niveau, un rappel de cours et surtout
// des PRÉREQUIS. Le graphe de prérequis permet de :
//   - proposer une notion seulement quand ses prérequis sont acquis,
//   - remonter en amont quand un élève bloque (remédiation ciblée),
//   - produire un bilan par compétence exploitable par le professeur.
//
// Tout le reste de l'application (statistiques, parcours, notation, bulletin)
// s'accroche à ces identifiants.

import { TAGS } from './tags.js';

const N = TAGS.NIVEAU;
const D = TAGS.DOMAINE;
const SD = TAGS.SOUS_DOMAINE;

/**
 * @typedef {Object} Skill
 * @property {string} id
 * @property {string} label            - libellé affiché à l'élève
 * @property {string[]} chemin         - domaine > sous-domaine [> thème]
 * @property {string[]} niveaux
 * @property {string[]} prereqs        - ids des compétences préalables
 * @property {string} [descriptor]     - formulation "attendu" pour le prof
 * @property {string} [lesson]         - rappel de cours court, affichable en jeu
 */

/** @type {Record<string, Skill>} */
const BASE = {
    // L'ÉPREUVE D'AUTOMATISMES : chaque question garde la compétence de son
    // exercice d'origine ; celle-ci ne nomme que l'épreuve elle-même.
    'auto.automatismes': {
        label: 'Automatismes',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.SIXIEME, N.CINQUIEME, N.QUATRIEME, N.TROISIEME],
        prereqs: [],
        descriptor: 'Répondre vite et juste, sans calculatrice, à des questions courtes de tous les thèmes de l\'année.',
        lesson: 'Une épreuve d\'automatismes ne demande pas de justification : seule la réponse compte. Commence par ce que tu sais faire tout de suite, saute ce qui te bloque, et reviens-y à la fin. Relis chaque réponse : une virgule oubliée ou un signe moins perdu coûtent autant qu\'une erreur de méthode.'
    },
    // LE QCM DU PROFESSEUR : chaque question est la sienne, et il n'a pas
    // d'autre compétence à dire que celle-ci. Voir docs/qcm.md.
    'auto.qcm': {
        label: 'QCM du professeur',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.SIXIEME, N.CINQUIEME, N.QUATRIEME, N.TROISIEME],
        prereqs: [],
        descriptor: 'Répondre aux questions à choix que le professeur a écrites.',
        lesson: 'Lis toutes les propositions avant de cocher. Une case ronde : une seule bonne réponse. Une case carrée : il peut y en avoir plusieurs, et une case cochée à tort retire des points.'
    },
    'num.add.entiers': {
        label: 'Additionner des entiers',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.CM2, N.SIXIEME],
        prereqs: [],
        descriptor: 'Calculer mentalement la somme de deux nombres entiers.',
        lesson: 'Pour additionner, on peut décomposer : 8 + 7 = 8 + 2 + 5 = 10 + 5 = 15.'
    },
    'num.sub.entiers': {
        label: 'Soustraire des entiers',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.CM2, N.SIXIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Calculer mentalement la différence de deux nombres entiers.',
        lesson: 'Soustraire, c\'est chercher ce qu\'il manque : 15 − 8, c\'est « 8 pour aller à 15 » = 7.'
    },
    'num.mult.sens': {
        label: 'Sens de la multiplication',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.CM2, N.SIXIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Comprendre la multiplication comme une addition répétée.',
        lesson: '4 × 3, c\'est 3 + 3 + 3 + 3. C\'est aussi 4 lignes de 3 objets.'
    },
    'num.mult.facteur-manquant': {
        label: 'Trouver un facteur manquant',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.mult.sens'],
        descriptor: 'Résoudre 7 × ? = 56 en mobilisant la table correspondante.',
        lesson: 'Chercher le facteur manquant, c\'est diviser : 7 × ? = 56 donc ? = 56 ÷ 7 = 8.'
    },
    'num.div.quotient': {
        label: 'Diviser (quotient exact)',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.mult.facteur-manquant'],
        descriptor: 'Calculer un quotient exact en s\'appuyant sur les tables.',
        lesson: '56 ÷ 8, c\'est chercher combien de fois 8 tient dans 56 : 7 fois.'
    },
    'num.logique.strimko': {
        label: 'D\u00e9duire sans calculer (Strimko)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: [],
        descriptor: 'Remplir une grille en croisant trois contraintes de placement \u2014 ligne, colonne et ruisseau \u2014 sans aucun calcul.',
        lesson: "LE STRIMKO NE DEMANDE AUCUN CALCUL, ET C'EST TOUT SON INT\u00c9R\u00caT. Chaque ligne, chaque colonne et chaque RUISSEAU \u2014 la cha\u00eene de cases reli\u00e9es \u2014 portent les nombres de 1 \u00e0 n, une fois chacun. Il ne reste donc que la d\u00e9duction, toute nue : un \u00e9l\u00e8ve que le calcul encombre peut y r\u00e9ussir brillamment, et c'est souvent la premi\u00e8re fois qu'il se voit raisonner. LA M\u00c9THODE EST TOUJOURS LA M\u00caME, et elle ne consiste JAMAIS \u00e0 deviner : on cherche la case o\u00f9 il ne reste qu'UNE SEULE possibilit\u00e9. Pour cela on prend une case vide et l'on barre, dans sa t\u00eate, tous les nombres d\u00e9j\u00e0 pr\u00e9sents dans sa ligne, dans sa colonne ET dans son ruisseau \u2014 les trois, pas deux. S'il en reste un seul, il est forc\u00e9 ; s'il en reste plusieurs, on passe \u00e0 la case suivante et l'on y reviendra. LE RUISSEAU EST LA CONTRAINTE QU'ON OUBLIE, parce qu'il serpente : on le suit du doigt, perle apr\u00e8s perle, jusqu'au bout. Une case remplie en d\u00e9bloque d'autres, de proche en proche \u2014 et la grille se termine sans qu'on ait jamais essay\u00e9 au hasard."
    },
    // L'APPROXDOKU. Rémy : « et un approxdoku ».
    //
    // C'EST LA SEULE COMPÉTENCE DE LA FAMILLE « LOGIQUE » QUI TRAVAILLE LES
    // PRIORITÉS, et c'est ce qui la distingue du Mathdoku d'à côté : là-bas on
    // calcule une cage et l'on cherche où la poser ; ici on calcule DEUX côtés
    // et l'on compare, en sachant qu'ils ne doivent surtout pas être égaux.
    'num.logique.approxdoku': {
        label: 'Approxdoku — rater de un',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Remplir un carré latin dont les chaînes de calcul doivent être fausses d\'exactement un.',
        lesson: "LE « ≈ » NE VEUT PAS DIRE « ÉGAL » : il veut dire « à un près ». Les deux côtés d'une chaîne valent des entiers positifs qui SE SUIVENT — 6 et 5, 2 et 1. Une égalité parfaite est donc FAUSSE ici, et c'est tout le sel du jeu : il faut calculer juste pour rater de un. Par-dessus, chaque ligne et chaque colonne portent les nombres de 1 à n, une fois chacun, comme dans un sudoku. LES PRIORITÉS S'APPLIQUENT : dans « 2+3×4 », on fait d'abord 3×4. ET CHAQUE ÉTAPE DOIT TOMBER SUR UN ENTIER POSITIF — une division juste, jamais de soustraction qui passe sous zéro : « 5÷2 » et « 2−5 » n'existent pas dans ce jeu, ce qui élimine d'un coup des quantités de possibilités. COMMENCE PAR LA CHAÎNE LA PLUS LONGUE : plus elle a de cases, moins elle laisse de combinaisons possibles, et c'est elle qui se résout la première."
    },
    // LE SHIKAKU — et ce n'est pas qu'un jeu de logique.
    //
    // RÉMY : « Tu pourrais me créer ce jeu là ». Pour poser le rectangle d'un
    // 12, il faut savoir en combien de façons 12 s'écrit comme produit de
    // deux facteurs — 1 × 12, 2 × 6, 3 × 4 —, puis choisir laquelle tient à
    // cet endroit. C'est la recherche des DIVISEURS, et l'aire du rectangle,
    // dans un seul geste.
    'num.logique.shikaku': {
        label: 'Découper en rectangles (Shikaku)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.mult.sens'],
        descriptor: 'Découper une grille en rectangles dont l\'aire est donnée.',
        lesson: 'L\'aire d\'un rectangle est longueur × largeur. Pour chaque nombre, cherche '
            + 'toutes les façons de l\'écrire comme un produit de deux facteurs : un nombre '
            + 'premier n\'en a qu\'une, et c\'est par lui qu\'il faut commencer.'
    },
    // LES SIX JEUX DE LA NUIT DU 26 OCTOBRE. Rémy : « tout est une excellente
    // idée, tu me les fais tous ». Ils sont rangés en LOGIQUE, mais chacun
    // porte une notion de calcul qui lui est propre — c'est elle qui les a
    // fait choisir.
    'num.logique.kakuro': {
        label: 'Décomposer une somme (Kakuro)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Écrire une somme comme un total de chiffres tous différents.',
        lesson: 'Certaines sommes n\'ont qu\'une écriture : 3 en deux cases c\'est 1 + 2, '
            + '17 en deux cases c\'est 8 + 9, 24 en trois cases c\'est 7 + 8 + 9. Ce sont les '
            + 'sommes EXTRÊMES qui décident, pas les moyennes.'
    },
    'num.logique.yohaku': {
        label: 'Retrouver des nombres par leurs totaux (Yohaku)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Compléter une grille dont on connaît les sommes ou les produits.',
        lesson: 'Commence par la rangée où il ne manque qu\'une case : son total donne le '
            + 'nombre d\'un coup. En produit, décompose le total en facteurs — un total '
            + 'impair interdit tous les nombres pairs de sa rangée.'
    },
    'num.logique.suguru': {
        label: 'Zones et voisinages (Suguru)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.logique.sudoku'],
        descriptor: 'Remplir des zones sans que deux nombres égaux se touchent.',
        lesson: 'Une zone de n cases contient 1 à n. Un nombre interdit les HUIT cases autour '
            + 'de lui, diagonales comprises — c\'est cette seconde règle qui fait tout le jeu.'
    },
    'num.logique.gratte-ciel': {
        label: 'Raisonner sur un ordre (Gratte-ciel)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.logique.sudoku'],
        descriptor: 'Déduire des hauteurs à partir du nombre d\'immeubles visibles.',
        lesson: 'Un 1 au bord veut dire que le plus haut est juste là : il cache tout. Un n au '
            + 'bord veut dire qu\'on les voit tous, donc qu\'ils montent dans l\'ordre.'
    },
    'num.logique.chemin': {
        label: 'La chaîne des entiers (Chemin des Nombres)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Placer les entiers de 1 à n de proche en proche.',
        lesson: 'Chaque nombre a un avant et un après, et les deux le touchent. Quand deux '
            + 'nombres donnés sont proches, compte ce qui manque entre eux : le chemin est '
            + 'souvent forcé.'
    },
    'num.logique.allumettes': {
        label: 'Une stratégie gagnante (Allumettes)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.div.quotient'],
        descriptor: 'Trouver et justifier la position gagnante d\'un jeu de retrait.',
        lesson: 'Laisse toujours un multiple de 4 : quoi que l\'autre retire — 1, 2 ou 3 —, tu '
            + 'complètes à 4. Le tas descend de quatre en quatre et arrive à zéro après TON '
            + 'coup. Tout se lit dans le reste de la division par 4.'
    },
    'num.logique.allumettes-egalite': {
        label: 'Réparer une égalité (Allumettes à déplacer)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Rendre vraie une égalité fausse en déplaçant une seule allumette.',
        lesson: 'Cherche d\'abord les égalités VRAIES voisines de celle qu\'on te montre. '
            + 'Puis regarde quels chiffres ne diffèrent que d\'une allumette : 6 et 5, 9 et 3, '
            + '7 et 1, 8 et 9. Et n\'oublie pas le signe — la barre verticale du + est une '
            + 'allumette comme les autres.'
    },
    'num.logique.pendu': {
        label: 'Le vocabulaire mathématique (Pendu)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Retrouver un mot du vocabulaire à partir de sa définition.',
        lesson: 'C\'est la DÉFINITION qui donne le mot, pas les lettres — les lettres ne '
            + 'font que le confirmer. Commence par les voyelles : elles sont nombreuses, '
            + 'elles coûtent peu, et elles découpent le mot en morceaux qu\'on reconnaît.'
    },
    'num.logique.traversee': {
        label: 'Planifier une suite de coups (La Traversée)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Trouver une suite de traversées qui respecte toutes les contraintes.',
        lesson: 'Commence par celui qui est au milieu des disputes : c\'est lui qu\'il faut '
            + 'séparer des autres. Et accepte de RAMENER quelqu\'un en arrière — c\'est le '
            + 'coup auquel personne ne pense, et c\'est celui qui débloque tout.'
    },
    // LE PONT ET LA LAMPE. Rémy, 4 novembre : « Oui super et il faut que ce
    // soit joli ». Ce n'est PAS la même compétence que La Traversée, et c'est
    // la raison d'ajouter l'exercice : celle-là demande qu'un chemin existe,
    // celle-ci demande le chemin le moins CHER. On passe de réussir à
    // optimiser, et le prérequis le dit — on y arrive depuis La Traversée.
    'num.logique.pont': {
        label: 'Choisir le chemin le moins coûteux (Le Pont et la lampe)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.logique.traversee'],
        descriptor: 'Trouver la suite de traversées qui coûte le moins de minutes.',
        lesson: 'Quand deux personnes traversent ensemble, le groupe va au rythme de la '
            + 'PLUS LENTE : son temps ne s\'ajoute pas, il remplace l\'autre. C\'est ce qui '
            + 'donne l\'idée à laquelle personne ne pense — faire traverser LES DEUX PLUS '
            + 'LENTS ENSEMBLE, pour ne payer leur lenteur qu\'une seule fois.'
    },
    'num.logique.transvasements': {
        label: 'Mesurer en transvasant (Les Transvasements)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Obtenir une quantité exacte en versant d\'un bidon dans l\'autre.',
        lesson: 'Un versement s\'arrête tout seul : soit le premier bidon est vide, soit '
            + 'le second est plein. Il n\'y a jamais de demi-mesure. Et ce qu\'on peut '
            + 'mesurer, ce sont exactement les multiples du PGCD des deux bidons — avec '
            + '6 L et 4 L, on n\'obtiendra jamais 3 L.'
    },
    'num.logique.pentaminos': {
        label: 'Paver un rectangle (Les Pentaminos)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Faire tenir des pièces de cinq cases dans un rectangle, sans trou.',
        lesson: 'Chaque pièce vaut cinq cases : l\'aire du rectangle te dit combien il en '
            + 'faut. Commence par un COIN — une case de coin ne se remplit que de deux '
            + 'façons, alors qu\'une case du milieu s\'en offre huit.'
    },
    'num.logique.cavaliers': {
        label: 'Échanger les cavaliers (énigme de Guarini)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Échanger quatre cavaliers sur un damier 3 × 3.',
        lesson: 'Sur un damier 3 × 3, la case du milieu ne sert à rien : aucun saut de '
            + 'cavalier n\'y mène. Les huit autres n\'ont chacune que DEUX voisines, si '
            + 'bien qu\'elles forment un seul anneau. Les cavaliers y tournent comme des '
            + 'perles sur un collier et ne peuvent jamais se dépasser : pour les échanger, '
            + 'il faut les faire tourner tous dans le même sens, seize coups en tout.'
    },
    'num.logique.mathodu': {
        label: 'Grilles à contraintes (Mathdoku)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Remplir une grille en croisant des contraintes de calcul et de placement.',
        lesson: 'Commence par les zones d\'une seule case, puis cherche les zones où une seule combinaison est possible.'
    },
    // DEUX ÉGALITÉS QUI SE CROISENT — la première marche vers les systèmes.
    //
    // Ce n'est pas un exercice de calcul : il n'y a pas de question, il y a une
    // CONTRAINTE, et l'on cherche ce qui la satisfait. On essaie, ça ne tombe
    // pas, on recommence ailleurs. Le chiffre du croisement appartient aux deux
    // calculs à la fois, et c'est lui qui fait tout le raisonnement.
    'num.logique.croises': {
        label: 'Deux égalités qui se croisent',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Placer des chiffres pour rendre vraies deux égalités qui partagent une case.',
        lesson: 'Commence par la case du CROISEMENT : son chiffre sert aux deux calculs, donc c\'est elle qui décide le plus. Essaie ensuite un chiffre, regarde si le calcul tombe juste, et recommence avec un autre — c\'est un essai ORGANISÉ, pas un essai au hasard : chaque chiffre posé en élimine d\'autres.'
    },
    // LE SERPENT SE COMPTE AVANT DE SE TRACER.
    //
    // Rangée avec les autres grilles de logique, parce que c'en est une — mais
    // ce qu'elle demande en propre, c'est de tenir une LONGUEUR en tête :
    // combien de cases, et où elles peuvent tenir sans que le serpent
    // s'épaississe. Avec le réglage « calculs », la longueur n'est plus écrite,
    // elle est calculée : « 2 × 3 » avant de savoir qu'on cherche six cases.
    'num.logique.serpents': {
        label: 'Serpents de longueur donnée (grille)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Remplir une grille de chemins dont la longueur est imposée, sans jamais les épaissir.',
        lesson: 'Commence par les serpents les plus courts et par les coins : ce sont eux qui ont le moins de chemins possibles. Un serpent ne remplit jamais un carré de quatre cases — dès que tu en vois un, c\'est que deux serpents doivent passer là, ou que celui-ci doit tourner ailleurs.'
    },
    'num.logique.binairo': {
        label: 'Grilles binaires (Binairo)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Compléter une grille de 0 et de 1 en raisonnant sur l\'équilibre et les interdits.',
        lesson: 'Deux chiffres identiques côte à côte forcent leurs deux voisines. Une ligne qui a tous ses 1 se finit avec des 0.'
    },
    'num.calc.decomposition': {
        label: 'Décomposer un nombre (calcul mental)',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.CM2, N.SIXIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Reconnaître rapidement les écritures d\'un nombre : sommes, différences, produits.',
        lesson: 'Un même nombre s\'écrit de mille façons : 12 = 8 + 4 = 15 − 3 = 3 × 4. Les reconnaître d\'un coup d\'œil, c\'est ça, le calcul mental.'
    },
    'num.calc.detour': {
        label: 'Calculer de tête en passant par le nombre rond',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.calc.decomposition'],
        descriptor: 'Ajouter ou retirer 9, 99, 11, 101… en passant par la dizaine ou la centaine, et compenser.',
        lesson: 'AJOUTER 9, C\'EST AJOUTER 10 PUIS RETIRER 1. 76 + 9 = 76 + 10 − 1 = 86 − 1 = 85. Le détour par le nombre rond est facile ; le petit pas qui suit remet les comptes. ET IL CHANGE DE SENS AVEC L\'OPÉRATION, c\'est tout le piège : pour RETIRER 9, on retire 10 — donc 1 de trop — et on le rend. 156 − 9 = 156 − 10 + 1 = 146 + 1 = 147. La méthode ne vaut pas que pour 9 : 8 = 10 − 2, 11 = 10 + 1, 98 = 100 − 2, 101 = 100 + 1. On cherche le nombre rond le plus proche, et l\'on compense de l\'écart.'
    },
    'num.logique.sudoku': {
        label: 'Sudoku',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Compléter une grille de sudoku par élimination : chaque chiffre une seule fois par ligne, colonne et bloc.',
        lesson: 'Cherche une case dont la ligne, la colonne et le bloc contiennent déjà tous les autres chiffres : il n\'en reste qu\'un possible. Chaque case remplie en débloque d\'autres.'
    },
    'num.logique.hashi': {
        label: 'Hashi — les ponts',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Relier des îles par des ponts en respectant le chiffre de chacune, sans '
            + 'croisement, et de façon que tout tienne d\'un seul tenant.',
        lesson: 'Commence par les îles qui ne laissent aucun choix : une île « 4 » qui n\'a que '
            + 'deux voisines prend deux ponts vers chacune ; une île « 1 » ne peut pas doubler. '
            + 'Et n\'oublie pas la dernière règle : à la fin, on doit pouvoir aller de '
            + 'n\'importe quelle île à n\'importe quelle autre — c\'est elle qui tranche quand '
            + 'les chiffres ne suffisent plus.'
    },
    'num.logique.garam': {
        label: 'Égalités croisées (Garam)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Compléter un treillis d\'égalités en calculant dans les deux sens : résultat ou opérande manquant.',
        lesson: 'Commence par les égalités où il ne manque qu\'une case : chaque case trouvée en débloque d\'autres.'
    },
    'num.prio': {
        label: 'Priorités opératoires',
        chemin: [D.NUMERIQUE, SD.PRIORITES],
        niveaux: [N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.mult.sens', 'num.add.entiers'],
        descriptor: 'Appliquer les règles de priorité dans un calcul sans parenthèses.',
        lesson: 'La multiplication et la division passent avant l\'addition et la soustraction. Dans 2 + 3 × 4, on calcule d\'abord 3 × 4.'
    },
    'num.prio.relatifs': {
        label: 'Priorités et nombres relatifs',
        chemin: [D.NUMERIQUE, SD.PRIORITES],
        niveaux: [N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.prio', 'num.relatifs.produit'],
        descriptor: 'Calculer une expression où la règle de priorité et la règle des signes se rencontrent.',
        lesson: 'CE N\'EST PAS LA SOMME DE DEUX LEÇONS, C\'EST UNE TROISIÈME. On peut savoir que « × passe avant − », savoir que « − (−6) = + 6 », et se tromper quand même sur 5 − 3 × (−2) : il faut faire les trois pas DANS L\'ORDRE. 1. La règle de priorité désigne l\'opération : c\'est 3 × (−2), pas le 5 − 3. 2. La règle des signes la calcule : 3 × (−2) = −6. 3. On réécrit la ligne entière : 5 − (−6). 4. Et seulement là, soustraire un négatif revient à ajouter : 5 + 6 = 11. Le résultat surprend tout le monde la première fois. DEUX PIÈGES D\'ÉCRITURE. Le « − » collé à un nombre entre parenthèses est son SIGNE, pas une opération : dans 5 − 3 × (−2), il n\'y a que deux opérations, pas trois. Et deux signes ne se suivent jamais : on écrit 3 × (−2), jamais 3 × −2 — les parenthèses du nombre négatif font partie de son écriture, elles ne groupent aucun calcul.'
    },
    // LA COMPÉTENCE QUE L'ARBRE DE CALCULS TRAVAILLE, ET ELLE N'EXISTAIT PAS.
    //
    // 'num.prio' dit en toutes lettres « dans un calcul SANS parenthèses » :
    // c'est l'autre moitié du sujet. Savoir que × passe avant +, et savoir
    // écrire en une ligne un calcul qui a la forme d'un arbre, ce sont deux
    // choses — la seconde se rate en contrôle par des élèves qui réussissent
    // la première. Elle garde donc sa ligne au bilan, comme les priorités et
    // les relatifs ont été séparés pour la même raison.
    'num.prio.parentheses': {
        label: 'Écrire en ligne un calcul à plusieurs étages',
        chemin: [D.NUMERIQUE, SD.PRIORITES],
        niveaux: [N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.prio'],
        descriptor: 'Passer d\'un arbre de calculs à son expression en ligne, et poser les parenthèses qui changent le résultat.',
        lesson: 'UNE PARENTHÈSE NE DÉCORE PAS, ELLE CHANGE LE RÉSULTAT. Dans un arbre, la case du BAS porte la dernière opération : c\'est elle qui coupe le calcul en deux morceaux, et chacun de ces morceaux devient une parenthèse dès qu\'il contient une opération plus faible. (−0,6 × (−5) + (−0,4)) × (−8 − 2) vaut −26 ; les mêmes nombres sans les parenthèses valent tout autre chose, parce que le × se servirait d\'abord. LA MÉTHODE QUI NE SE TROMPE PAS : on remonte depuis la case du bas, et à chaque case qui n\'est pas un nombre donné on se demande « est-ce que ce morceau doit être fini AVANT que l\'opération du dessous le prenne ? ». Si oui, il prend ses parenthèses. On n\'en met pas autour d\'un morceau qui serre déjà plus fort : dans (a + b) × c, la parenthèse est indispensable ; dans a × b + c, elle ne sert à rien. ENFIN, DEUX SIGNES NE SE SUIVENT PAS : on écrit × (−5), jamais × −5 — les parenthèses d\'un nombre négatif font partie de son écriture et ne groupent aucun calcul.'
    },
    'num.frac.sens': {
        label: 'Sens d\'une fraction',
        chemin: [D.NUMERIQUE, SD.FRACTIONS],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.div.quotient'],
        descriptor: 'Interpréter a/b comme un partage en b parts dont on prend a.',
        lesson: '3/4, c\'est partager en 4 parts égales et en prendre 3.'
    },
    'num.frac.compare': {
        label: 'Comparer deux fractions',
        chemin: [D.NUMERIQUE, SD.FRACTIONS],
        niveaux: [N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.frac.sens'],
        descriptor: 'Comparer deux fractions, de même dénominateur ou non.',
        lesson: 'Même dénominateur : la plus grande est celle qui a le plus grand numérateur. Sinon, on réduit au même dénominateur.'
    },
    'num.frac.add-meme-denom': {
        label: 'Additionner des fractions de même dénominateur',
        chemin: [D.NUMERIQUE, SD.FRACTIONS],
        niveaux: [N.CINQUIEME],
        prereqs: ['num.frac.sens'],
        descriptor: 'Additionner deux fractions ayant le même dénominateur.',
        lesson: '2/7 + 3/7 = 5/7 : on additionne les numérateurs, le dénominateur ne change pas.'
    },
    'num.frac.equivalentes': {
        label: 'Compléter une égalité de fractions',
        chemin: [D.NUMERIQUE, SD.FRACTIONS],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.frac.sens'],
        descriptor: 'Trouver le nombre manquant dans une égalité du type 3/2 = …/33.',
        lesson: 'Multiplier le numérateur ET le dénominateur par un même nombre ne change pas la fraction : '
            + 'la longueur reste la même, on l\'a seulement coupée plus fin. Pour compléter 3/2 = …/22, on '
            + 'regarde le côté où les DEUX nombres sont écrits : de 2 à 22 on multiplie par 11, donc le '
            + 'numérateur suit — 3 × 11 = 33. Dans l\'autre sens, on divise : c\'est simplifier.'
    },
    'num.frac.denominateur-commun': {
        label: 'Mettre des fractions au même dénominateur',
        chemin: [D.NUMERIQUE, SD.FRACTIONS],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.frac.sens'],
        descriptor: 'Trouver le PPCM de deux dénominateurs et convertir chaque fraction sur ce découpage commun.',
        // ── LA LEÇON D'UN EXERCICE DE PIZZAS NE PARLAIT PAS DE PIZZA ───────
        //
        // RÉMY : « l'explication pour les pizzas des fractions est une
        // horreur ». Mesurée à l'écran, l'ancienne faisait 90 mots d'une
        // seule venue et accumulait quatre défauts :
        //
        //   · elle OUVRAIT SUR UNE NÉGATION — « ne se comparent ni ne
        //     s'additionnent » — à propos d'une opération que l'exercice ne
        //     demande pas : on y pose des parts, on n'additionne rien ;
        //   · elle criait PPCM en pastille de couleur, un mot que l'élève de
        //     sixième rencontre ici pour la première fois et qui n'est pas au
        //     programme de son année ;
        //   · elle écrivait « 2/3 = (2×4)/(3×4) = 8/12 », des parenthèses
        //     imbriquées sur une seule ligne, là où le geste se compte en
        //     parts de pizza ;
        //   · et elle ne nommait la pizza qu'à la DERNIÈRE phrase, comme une
        //     illustration de ce qui précède, alors que c'est elle qui est à
        //     l'écran.
        //
        // CELLE-CI PART DE LA PIZZA ET SUIT LE GESTE. Trois temps nommés — le
        // découpage, le compte, la règle —, parce que l'élève bloqué cherche
        // « j'en suis où ? » et doit le trouver en balayant la page : c'est
        // la mise en page que `core/lecon.js` sait fabriquer à partir d'un
        // intertitre en capitales suivi de deux-points.
        //
        // ET LA DIVISION EST ÉCRITE. « 2 × 4 = 8 » tombait du ciel ; le robot
        // du jeu avait déjà appris à dire d'OÙ vient le 4 (« explication du
        // robot pas claire ») — la leçon, elle, ne l'avait pas appris.
        //
        // UN INTERTITRE NE PORTE PAS DE VIRGULE. Mesuré : « LE COMPTE, PART
        // PAR PART : » ressortait en gras AVEC ses deux-points au fil du
        // texte, pendant que ses deux voisins devenaient de vraies entrées à
        // pastille. `core/lecon.js` n\'ouvre un cas que sur des capitales
        // d\'affilée — une virgule coupe la suite, et le titre redevient une
        // phrase. On n\'y touche pas : trois titres sur quatre mots valent
        // mieux qu\'une règle de plus dans le découpeur.
        //
        // ET ELLE TIENT SANS DÉFILER. Première réécriture mesurée à 181 mots,
        // 512 px dans une zone de 492 : l\'élève arrivait au bas de la boîte
        // avant la fin de la leçon. Un texte qu\'il faut faire défiler pour
        // finir une phrase n\'est pas plus lu qu\'un pavé — c\'est le même
        // reproche sous une autre forme.
        lesson: 'Des tiers et des quarts ne sont pas les mêmes parts : tant que la pizza n\'est pas coupée pour les deux à la fois, il n\'y a rien à comparer ni à additionner. LE DÉCOUPAGE COMMUN : on cherche le premier nombre de parts qui convient aux deux dénominateurs. Les tiers vont avec 3, 6, 9, 12… et les quarts avec 4, 8, 12… : le premier des deux listes est 12. LE COMPTE : sur 12 parts, un tiers en vaut 12 ÷ 3 = 4, donc deux tiers en valent 2 × 4 = 8 ; un quart en vaut 12 ÷ 4 = 3. On écrit 2/3 = 8/12 et 1/4 = 3/12. LE HAUT ET LE BAS : on multiplie les deux par le même nombre, jamais l\'un sans l\'autre — chaque part coupée en 4, c\'est la même pizza, recoupée.'
    },
    'num.frac.simplification': {
        label: 'Simplifier une fraction',
        chemin: [D.NUMERIQUE, SD.FRACTIONS],
        niveaux: [N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.frac.sens'],
        descriptor: 'Rendre une fraction irréductible en divisant numérateur et dénominateur par leurs facteurs communs.',
        lesson: 'On cherche un diviseur commun au numérateur et au dénominateur : 36/48 = (12×3)/(12×4) = 3/4. Quand il n\'y a plus aucun diviseur commun, la fraction est irréductible.'
    },
    // DEUX COMPÉTENCES POUR LA DIVISION, ET NON UNE. Rémy, progression de
    // quatrième : « Multiplication et division de fraction ». Un élève qui
    // rate une division par une fraction se trompe presque toujours AVANT de
    // diviser : il retourne la mauvaise fraction, ou les deux. « Division de
    // fractions : non acquis » ne lui dit pas lequel des deux gestes manque ;
    // « l'inverse d'un nombre : non acquis » si.
    // LA RÉCIPROQUE EST UNE AUTRE COMPÉTENCE QUE LE THÉORÈME, et non un niveau
    // de plus. Le théorème part d'un triangle rectangle et donne une longueur ;
    // la réciproque part de trois longueurs et dit s'il est rectangle. Un élève
    // qui applique l'un là où il faut l'autre écrit « donc BC = 10 » alors
    // qu'on lui donnait BC — il ne lui manque pas un calcul, il lui manque de
    // savoir ce qu'il cherche. Le bilan doit pouvoir le nommer.
    'geo.pythagore.reciproque': {
        label: 'La réciproque de Pythagore',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: [],
        descriptor: 'Dire si un triangle est rectangle à partir de ses trois longueurs, et nommer le sommet de l\'angle droit.',
        lesson: 'ON COMPARE LE CARRÉ DU PLUS LONG CÔTÉ À LA SOMME DES CARRÉS DES DEUX AUTRES. S\'ils sont ÉGAUX, le triangle est rectangle — et il l\'est au sommet qui n\'est pas sur le plus long côté, car l\'angle droit est toujours EN FACE de l\'hypoténuse. S\'ils sont différents, il ne l\'est pas : il n\'y a pas de « presque rectangle ». Le piège est de prendre les côtés dans l\'ordre de l\'énoncé au lieu de chercher le plus long ; on compare alors n\'importe quoi, et l\'on conclut faux sans qu\'aucun calcul ne soit faux.'
    },
    'num.frac.inverse': {
        label: 'L\'inverse d\'un nombre',
        chemin: [D.NUMERIQUE, SD.FRACTIONS],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['num.frac.multiplication'],
        descriptor: 'Donner l\'inverse d\'une fraction ou d\'un entier, et reconnaître deux nombres dont le produit vaut 1.',
        lesson: 'L\'inverse d\'une fraction, c\'est la même fraction RETOURNÉE : l\'inverse de 3/5 est 5/3. Deux nombres sont inverses l\'un de l\'autre quand leur produit vaut 1 — c\'est la définition, et c\'est aussi la façon de vérifier. ET TOUT ENTIER EST UNE FRACTION : 4 s\'écrit 4/1, son inverse est donc 1/4. C\'est là qu\'on bloque, parce qu\'on ne voit pas de fraction à retourner.'
    },
    'num.frac.division': {
        label: 'Diviser par une fraction',
        chemin: [D.NUMERIQUE, SD.FRACTIONS],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['num.frac.inverse'],
        descriptor: 'Diviser une fraction par une fraction ou un entier, et reconnaître une division dans un problème de partage.',
        lesson: 'DIVISER PAR UN NOMBRE, C\'EST MULTIPLIER PAR SON INVERSE. On garde la première fraction telle quelle, on retourne LA SECONDE, et on multiplie : 3/4 ÷ 2/3 = 3/4 × 3/2 = 9/8. On ne retourne que la seconde — retourner les deux est la faute la plus fréquente du chapitre. Et attention au sens : diviser ne rend pas toujours plus petit. Quand le diviseur est inférieur à 1, le résultat est plus GRAND que le nombre de départ ; « combien de demis dans 3 ? » en fait six.'
    },
    'num.frac.multiplication': {
        label: 'Multiplier deux fractions',
        chemin: [D.NUMERIQUE, SD.FRACTIONS],
        niveaux: [N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.frac.sens', 'num.frac.simplification'],
        descriptor: 'Multiplier deux fractions, en simplifiant en diagonale avant de calculer.',
        lesson: 'On multiplie les numérateurs entre eux et les dénominateurs entre eux — '
            + 'aucun dénominateur commun à chercher, contrairement à l\'addition : '
            + '2/3 × 5/7 = (2×5)/(3×7) = 10/21. Quand un facteur du haut se retrouve en bas, '
            + 'on le BARRE avant de calculer : 3/4 × 8/9 = (3×8)/(4×9), où 3 se simplifie avec '
            + '9 et 4 avec 8, donc il reste 2/3. Multiplier d\'abord donnerait 24/36, qu\'il '
            + 'faudrait ensuite simplifier par 12 — le même résultat, mais un PGCD à chercher. '
            + 'C\'est pour cela qu\'on décompose avant : la méthode tient encore quand les '
            + 'nombres grandissent.'
    },
    // --- Les chapitres de Seconde du 15 décembre (Rémy : « tous les trous du lycée ») ---
    'alg.equations.seconde': {
        label: 'Équations, inéquations et signes',
        chemin: [D.NUMERIQUE, SD.LITTERAL],
        niveaux: [N.SECONDE],
        prereqs: [],
        descriptor: 'Résoudre une équation produit nul, x² = a, une inéquation du premier degré, et étudier un signe.',
        lesson: 'Un produit est nul si et seulement si l\'un de ses facteurs est nul. x² = a a deux solutions √a et −√a '
            + 'si a > 0, une seule (0) si a = 0, aucune si a < 0. Dans une inéquation, multiplier ou diviser par un '
            + 'NÉGATIF change le sens de l\'inégalité. ax + b change de signe en −b/a : il a le signe de a après, '
            + 'le signe contraire avant. Un quotient est nul si son numérateur l\'est ET si son dénominateur ne l\'est pas.'
    },
    'alg.fonctions.reference': {
        label: 'Les fonctions de référence',
        chemin: [D.NUMERIQUE, SD.LITTERAL],
        niveaux: [N.SECONDE],
        prereqs: [],
        descriptor: 'Connaître les courbes et les variations des fonctions carré, inverse, racine et cube, et s\'en servir.',
        lesson: 'La fonction carré décroît sur ]−∞ ; 0] et croît sur [0 ; +∞[. La fonction inverse décroît sur ]−∞ ; 0[ '
            + 'et sur ]0 ; +∞[. Les fonctions racine carrée et cube sont croissantes. Une fonction croissante garde '
            + 'l\'ordre des nombres, une fonction décroissante l\'inverse : c\'est ainsi qu\'on compare deux images sans calculer.'
    },
    'geo.repere.seconde': {
        label: 'Milieu, distance et vecteurs dans un repère',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.SECONDE],
        prereqs: ['geo.pythagore'],
        descriptor: 'Calculer les coordonnées d\'un milieu, d\'un vecteur, une distance, et tester la colinéarité.',
        lesson: 'Milieu de [AB] : ((xA + xB)/2 ; (yA + yB)/2). Vecteur AB : (xB − xA ; yB − yA). Distance dans un repère '
            + 'orthonormé : AB = √((xB − xA)² + (yB − yA)²). Deux vecteurs u(x ; y) et v(x\' ; y\') sont colinéaires si et '
            + 'seulement si xy\' − yx\' = 0.'
    },
    'alg.droites.seconde': {
        label: 'Droites et systèmes',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.SECONDE],
        prereqs: ['geo.repere.seconde'],
        descriptor: 'Trouver le coefficient directeur et l\'équation réduite d\'une droite, et résoudre un système.',
        lesson: 'Le coefficient directeur de (AB) vaut (yB − yA)/(xB − xA). L\'équation réduite s\'écrit y = mx + p : m est le '
            + 'coefficient directeur, p l\'ordonnée à l\'origine. Deux droites sont parallèles si et seulement si elles ont le '
            + 'même coefficient directeur. Un système de deux équations se résout par substitution ou par combinaison.'
    },

    'num.evolutions': {
        label: 'Évolutions et pourcentages',
        chemin: [D.NUMERIQUE, SD.PROBLEMES],
        niveaux: [N.SECONDE],
        prereqs: [],
        descriptor: 'Coefficient multiplicateur, taux d\'évolution, évolutions successives et réciproques, proportion de proportion.',
        lesson: 'Augmenter de t %, c\'est multiplier par 1 + t/100 ; diminuer de t %, par 1 − t/100. Le taux d\'évolution vaut '
            + '(valeur finale − valeur initiale) ÷ valeur initiale. Deux évolutions successives MULTIPLIENT leurs coefficients : '
            + '+20 % puis −20 % donne 1,2 × 0,8 = 0,96, soit −4 %. Pour revenir au départ, on DIVISE par le coefficient. '
            + 'Une proportion d\'une proportion se calcule par un produit.'
    },
    'don.stats.seconde': {
        label: 'Statistiques de Seconde',
        chemin: [D.DONNEES, SD.STATISTIQUES],
        niveaux: [N.SECONDE],
        prereqs: [],
        descriptor: 'Moyenne pondérée, médiane, quartiles, écart interquartile, effet d\'une transformation sur la moyenne.',
        lesson: 'La moyenne pondérée compte chaque valeur autant de fois que son effectif, et divise par l\'effectif total. '
            + 'Médiane et quartiles se lisent sur la série RANGÉE : Q1 est la valeur de rang n ÷ 4 (arrondi au-dessus), '
            + 'Q3 celle de rang 3n ÷ 4. L\'écart interquartile vaut Q3 − Q1. Ajouter k à chaque valeur ajoute k à la '
            + 'moyenne ; multiplier chaque valeur par k multiplie la moyenne par k.'
    },
    'don.probas.seconde': {
        label: 'Probabilités et échantillonnage',
        chemin: [D.DONNEES, SD.PROBABILITES],
        niveaux: [N.SECONDE],
        prereqs: [],
        descriptor: 'Probabilité d\'un événement, du contraire, de A ∪ B, tableau croisé, échantillonnage.',
        lesson: 'Quand les issues sont équiprobables, p = issues favorables ÷ issues possibles. p(contraire) = 1 − p. '
            + 'p(A ∪ B) = p(A) + p(B) − p(A ∩ B) : l\'intersection serait comptée deux fois. Dans un échantillon de '
            + 'taille n, la fréquence tombe dans [p − 1/√n ; p + 1/√n] environ 95 fois sur 100.'
    },
    // --- Chapitre « Ensembles et intervalles » (2de) ---
    //
    // TROIS COMPÉTENCES ET NON UNE, parce que ce sont trois gestes distincts et
    // qu'un élève peut en tenir un sans les autres. Celui qui LIT un axe sans
    // hésiter écrit souvent ]2 ; 5[ pour [2 ; 5[ ; celui qui écrit juste ne
    // sait pas toujours retrouver le dessin. Le bilan par compétence doit le
    // dire au professeur, sinon il refait travailler les trois pour un seul.
    'nb.intervalle.lire': {
        label: 'Lire et représenter un intervalle sur un axe',
        chemin: [D.NUMERIQUE, SD.ENSEMBLES],
        niveaux: [N.SECONDE],
        // `num.relatifs.sens` et non un identifiant inventé : j'avais écrit
        // `num.relatifs.comparaison`, qui n'existe pas. Un prérequis fantôme ne
        // lève aucune erreur — il rend seulement la remédiation muette, ce qui
        // est exactement ce qu'on ne verrait jamais.
        prereqs: ['num.relatifs.sens'],
        descriptor: 'Passer de la droite graduée à l\'intervalle, et retrouver le dessin à partir de l\'écriture.',
        lesson: 'Un crochet tourné VERS L\'INTÉRIEUR prend la borne ; tourné vers l\'extérieur, il la laisse dehors. Vers l\'infini on dessine une flèche : on ne s\'arrête jamais.'
    },
    'nb.intervalle.ecrire': {
        label: 'Écrire un intervalle avec les bons crochets',
        chemin: [D.NUMERIQUE, SD.ENSEMBLES],
        niveaux: [N.SECONDE],
        prereqs: ['nb.intervalle.lire'],
        descriptor: 'Écrire l\'intervalle correspondant à une inégalité ou à un dessin, crochets compris.',
        lesson: 'Du plus petit vers le plus grand. Crochet fermé [ ou ] quand la borne est PRISE, ouvert quand elle est laissée. Et le crochet de l\'infini est toujours ouvert : l\'infini n\'est pas un nombre, on ne l\'atteint jamais.'
    },
    'nb.intervalle.inegalite': {
        label: 'Traduire un intervalle en inégalité',
        chemin: [D.NUMERIQUE, SD.ENSEMBLES],
        niveaux: [N.SECONDE],
        prereqs: ['nb.intervalle.lire'],
        descriptor: 'Écrire la condition sur x — avec ⩽ ou < selon que la borne est prise ou non.',
        lesson: '⩽ se lit « inférieur OU ÉGAL » : il prend la borne. < la laisse. [2 ; 5[ s\'écrit donc 2 ⩽ x < 5.'
    },
    'nb.intervalle.ensembliste': {
        label: 'Union et intersection de deux intervalles',
        chemin: [D.NUMERIQUE, SD.ENSEMBLES],
        niveaux: [N.SECONDE],
        // Savoir ÉCRIRE un intervalle est le prérequis, pas savoir le lire :
        // la réponse à « I ∩ J » est une écriture, crochets compris.
        prereqs: ['nb.intervalle.ecrire'],
        descriptor: 'Trouver la partie commune à deux intervalles, et leur réunion — y compris quand elle est vide ou en deux morceaux.',
        lesson: '∩ garde ce qui est dans les DEUX ; ∪ garde ce qui est dans l\'un OU l\'autre. À une borne partagée, l\'intersection prend le crochet le plus SÉVÈRE et l\'union le plus GÉNÉREUX. Une intersection peut être vide (∅), et une union peut rester en deux morceaux.'
    },
    // ── LA VALEUR ABSOLUE, DEUX COMPÉTENCES ET NON UNE ──────────────────
    //
    // Elles se tiennent, mais un élève peut tenir la première sans la seconde,
    // et le bilan doit le dire. Celui qui LIT « |x + 4| » comme la distance à
    // −4 peut encore dessiner le segment du mauvais côté du crochet ; celui
    // qui dessine juste par habitude ne sait pas forcément ce qu'il dessine.
    // Les confondre ferait refaire travailler la lecture à qui ne rate que le
    // crochet — la faute du chapitre PRÉCÉDENT.
    'nb.valeur-absolue.distance': {
        label: 'Lire |x − a| comme une distance',
        chemin: [D.NUMERIQUE, SD.ENSEMBLES],
        niveaux: [N.SECONDE],
        prereqs: ['num.relatifs.sens'],
        descriptor: 'Reconnaître le centre : |x − a| est la distance entre x et a, et |x + 4| celle entre x et −4.',
        lesson: 'Deux barres autour d\'une différence, c\'est une DISTANCE : |7 − 2| = 5, et 5 est bien ce qui sépare 2 de 7 sur la droite graduée. Le piège tient en un signe : |x + 4| s\'écrit aussi |x − (−4)|, donc son centre est −4, pas 4.'
    },
    'nb.valeur-absolue.representer': {
        label: 'Représenter |x − a| ⋈ r sur un axe',
        chemin: [D.NUMERIQUE, SD.ENSEMBLES],
        niveaux: [N.SECONDE],
        // Lire la distance d'abord : sans le centre, il n'y a rien à dessiner.
        // Et les crochets viennent du chapitre des intervalles, où ils se
        // travaillent seuls.
        prereqs: ['nb.valeur-absolue.distance', 'nb.intervalle.lire'],
        descriptor: 'Dessiner l\'ensemble des x : deux points pour une égalité, un segment centré pour ⩽, deux morceaux pour ⩾.',
        lesson: 'Le centre, puis le rayon, puis le signe. |x − a| = r donne DEUX nombres, a − r et a + r, et rien entre eux. |x − a| ⩽ r donne le segment centré sur a, de rayon r des deux côtés. |x − a| ⩾ r donne le contraire : ce qui est LOIN de a, donc deux morceaux et un trou au milieu.'
    },
    'nb.fractions.calculer': {
        label: 'Calculer une expression avec des fractions',
        chemin: [D.NUMERIQUE, SD.FRACTIONS],
        niveaux: [N.SECONDE],
        // QUATRIÈME PRÉREQUIS FANTÔME DE LA SEMAINE, et j'écris le compte
        // parce qu'il dit quelque chose : j'avais posé
        // `frac.addition.denominateurs`, qui n'existe pas — comme
        // `lit.developper.simple` hier et `num.relatifs.comparaison` avant.
        // La cause est toujours la même : j'invente un identifiant qui SONNE
        // juste au lieu d'ouvrir la liste. Et rien ne tombe : un prérequis
        // fantôme ne lève aucune erreur, il rend seulement la remédiation
        // muette — l'élève en difficulté ne se voit jamais proposer ce qui
        // lui manque, et c'est précisément ce qu'on ne verrait jamais.
        //
        // Les deux vrais prérequis, lus dans la liste : mettre au même
        // dénominateur, et multiplier deux fractions. Tout le reste de ce
        // chapitre de Seconde s'appuie dessus.
        prereqs: ['num.frac.denominateur-commun', 'num.frac.multiplication'],
        descriptor: 'Mener un calcul à plusieurs étages — parenthèses, priorités, fraction de fractions — et donner un résultat réduit.',
        lesson: 'Un dénominateur COMMUN pour additionner, jamais la somme des dénominateurs. Pour multiplier, on simplifie AVANT. Diviser, c\'est multiplier par l\'inverse. Et la grande barre d\'une fraction de fractions est une division : on calcule le haut, puis le bas, puis on divise.'
    },
    'lit.developper.simple': {
        label: 'Développer avec la distributivité simple',
        chemin: [D.NUMERIQUE, SD.LITTERAL],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        // `num.litteral.reduire` — VÉRIFIÉ DANS LA LISTE. Qui ne sait pas que
        // 3 × x s'écrit 3x ne peut pas écrire le résultat d'une distribution,
        // et qui ne sait pas réduire ne peut pas finir le barreau 5.
        prereqs: ['num.litteral.reduire'],
        descriptor: 'Ouvrir une parenthèse précédée d\'un facteur, en multipliant CHAQUE terme, et réduire ce qu\'on obtient.',
        lesson: 'k(a + b) = ka + kb. LE FACTEUR MULTIPLIE TOUT CE QUI EST DANS LA PARENTHÈSE, pas seulement le premier terme : c\'est la faute qui coûte le plus cher, et le dessin la montre. Car la distributivité EST une aire : 3(x + 2) est un rectangle de hauteur 3 et de largeur x + 2 ; on le coupe en deux morceaux, 3x et 6, et leur somme est l\'aire entière parce qu\'on a découpé sans rien changer. Un signe moins dans la parenthèse est un morceau qu\'on RETIRE ; un facteur négatif change le signe des DEUX morceaux — −2(x − 5) = −2x + 10, et le second devient positif.',
        // Note : cet identifiant avait été écrit par erreur, puis retiré, avant
        // d'exister vraiment. Il existe maintenant, et un test balaie tout le
        // registre pour qu'aucun prérequis ne redevienne fantôme.
    },
    'lit.developper.double': {
        label: 'Développer un produit de deux parenthèses',
        chemin: [D.NUMERIQUE, SD.LITTERAL],
        niveaux: [N.TROISIEME, N.SECONDE],
        prereqs: ['lit.developper.simple', 'num.litteral.puissances'],
        descriptor: 'Multiplier deux parenthèses terme à terme — quatre produits — puis réunir ceux qui portent le même x.',
        lesson: '(a + b)(c + d) = ac + ad + bc + bd : QUATRE produits, pas deux. Le rectangle est coupé dans les deux sens, et les deux morceaux du MILIEU sont ceux qu\'on oublie — (x + 2)(x + 3) ne fait pas x² + 6, il fait x² + 5x + 6. Chaque case prend le signe du produit de ses deux bords : deux bords négatifs donnent une case POSITIVE, et c\'est là que le dessin vaut mieux qu\'une règle. Deux cas se reconnaissent ensuite à l\'œil : (x + a)² a un double produit au milieu — x² + 2ax + a², jamais x² + a² — et (x − a)(x + a) voit ses deux cases du milieu s\'annuler, ce qui ne laisse que x² − a². Ce dernier est l\'identité qu\'on utilise à l\'envers pour factoriser.'
    },
    'lit.factoriser.identite': {
        label: 'Factoriser avec a² − b²',
        chemin: [D.NUMERIQUE, SD.LITTERAL],
        niveaux: [N.SECONDE],
        // `num.litteral.reduire` ET NON UN IDENTIFIANT INVENTÉ. J'avais écrit
        // `lit.developper.simple`, qui n'existe pas — la même faute que
        // `num.relatifs.comparaison` il y a une semaine. Un prérequis fantôme
        // ne lève AUCUNE erreur : il rend seulement la remédiation muette,
        // c'est-à-dire qu'un élève en difficulté ne se voit jamais proposer
        // ce qui lui manque. C'est exactement ce qu'on ne verrait jamais.
        //
        // Et le prérequis réel est bien celui-là : qui ne sait pas réduire
        // une expression ne peut pas vérifier sa factorisation en la
        // redéveloppant, donc apprend une règle au lieu d'un raisonnement.
        prereqs: ['num.litteral.reduire'],
        descriptor: 'Reconnaître une différence de deux carrés et l\'écrire comme un produit, même quand a et b sont des parenthèses.',
        lesson: 'a² − b² = (a − b)(a + b). Le piège est de confondre avec (a − b)², qui a un double produit. Pour factoriser, on cherche CE QUI EST AU CARRÉ des deux côtés du moins : dans (6 − 5x)² − 1, a vaut 6 − 5x et b vaut 1.'
    },
    'lit.factoriser.commun': {
        label: 'Factoriser par un facteur commun, même caché',
        chemin: [D.NUMERIQUE, SD.LITTERAL],
        niveaux: [N.SECONDE],
        prereqs: ['lit.factoriser.identite'],
        descriptor: 'Sortir ce qui est écrit dans tous les termes — quitte à factoriser un terme d\'abord pour le faire apparaître.',
        lesson: 'k·A + k·B = k(A + B). Le facteur commun ne se voit pas toujours : x² − 9 cache (x − 3), et −4x + 12 cache −4(x − 3). On factorise d\'abord le morceau qui le dissimule, et le facteur commun apparaît dans tous les termes.'
    },
    'nb.racines.simplifier': {
        label: 'Simplifier une racine carrée',
        chemin: [D.NUMERIQUE, SD.RACINES],
        niveaux: [N.SECONDE],
        // `num.arith.decomposition` — VÉRIFIÉ DANS LA LISTE AVANT D'ÊTRE ÉCRIT.
        // C'est la quatrième fois dans ce projet qu'un prérequis est inventé de
        // bonne foi (`num.relatifs.comparaison`, `lit.developper.simple`,
        // `frac.addition.denominateurs`) ; aucun ne lève d'erreur, ils rendent
        // seulement la remédiation muette. Un test balaie désormais tout le
        // registre, mais la vérification se fait d'abord ici.
        //
        // Et ce prérequis-là n'est pas décoratif : il EST la méthode. Simplifier
        // √72, c'est décomposer 72 en facteurs premiers et voir quelles paires
        // en sortent. Qui ne sait pas décomposer ne peut que reconnaître les
        // cas qu'il a déjà vus.
        prereqs: ['num.arith.decomposition'],
        descriptor: 'Sortir de dessous la racine tout ce qui peut en sortir, et savoir qu\'on a fini.',
        lesson: 'On décompose le nombre en facteurs premiers : chaque PAIRE de facteurs identiques sort un facteur, ce qui reste seul demeure dedans. √72 = √(2×2×2×3×3) = 2 × 3 × √2 = 6√2. On peut aussi s\'y prendre en plusieurs fois — sortir un carré, puis recommencer sur ce qui reste : c\'est plus long et c\'est juste. On a fini quand il ne reste plus aucun carré sous la racine ; 3√8 est exact mais pas terminé.'
    },
    'nb.racines.calculer': {
        label: 'Calculer avec des racines carrées',
        chemin: [D.NUMERIQUE, SD.RACINES],
        niveaux: [N.SECONDE],
        prereqs: ['nb.racines.simplifier'],
        descriptor: 'Multiplier, additionner et diviser des racines — et ne pas distribuer la racine sur une somme.',
        lesson: '√a × √b = √(ab) et √a ÷ √b = √(a/b) : la racine traverse le produit et le quotient. Elle NE TRAVERSE PAS l\'addition — √(9 + 16) = √25 = 5, et non 3 + 4 = 7 ; on a toujours √(a+b) < √a + √b. Pour additionner, il faut d\'abord simplifier : 2√8 + √18 = 4√2 + 3√2 = 7√2. Et l\'on ne laisse pas de racine au dénominateur : on multiplie en haut et en bas par cette racine.'
    },
    'nb.ensembles.appartenance': {
        label: 'Le plus petit ensemble de nombres',
        chemin: [D.NUMERIQUE, SD.ENSEMBLES],
        niveaux: [N.SECONDE],
        // Le vrai prérequis n'est pas une définition, c'est de savoir CALCULER
        // avant de classer : √64 vaut 8, −18/3 vaut −6. Sans cela on répond à
        // la forme écrite au lieu de la valeur.
        prereqs: ['nb.intervalle.lire'],
        descriptor: 'Reconnaître si un nombre est entier, décimal, rationnel ou seulement réel — après l\'avoir calculé.',
        lesson: 'ℕ ⊂ ℤ ⊂ 𝔻 ⊂ ℚ ⊂ ℝ : chaque ensemble contient le précédent. On calcule D\'ABORD : √64 = 8 est un entier, pas un irrationnel. Un décimal est un nombre dont l\'écriture décimale S\'ARRÊTE ; 1/3 = 0,333… ne s\'arrête pas, mais reste un quotient d\'entiers, donc rationnel.'
    },

    // --- Chapitre « Nombres entiers et décimaux » (6ᵉ) ---
    'num.ecriture.lettres': {
        label: 'Écrire un nombre en chiffres et en lettres',
        chemin: [D.NUMERIQUE, SD.NUMERATION],
        niveaux: [N.SIXIEME],
        prereqs: [],
        descriptor: 'Passer de l\'écriture en toutes lettres à l\'écriture chiffrée, et inversement.',
        lesson: 'On regroupe les chiffres par tranches de 3 en partant de la droite : 123456 s\'écrit 123 456.'
    },
    'num.numeration.rang': {
        label: 'Rang des chiffres',
        chemin: [D.NUMERIQUE, SD.NUMERATION],
        niveaux: [N.SIXIEME],
        prereqs: [],
        descriptor: 'Donner le chiffre d\'un rang donné, de part et d\'autre de la virgule.',
        lesson: 'À gauche de la virgule : unités, dizaines, centaines. À droite : dixièmes, centièmes, millièmes. Dizaines et dixièmes ne sont pas le même rang.'
    },
    'num.decimal.parties': {
        label: 'Partie entière et partie décimale',
        chemin: [D.NUMERIQUE, SD.DECIMAUX],
        niveaux: [N.SIXIEME],
        prereqs: ['num.numeration.rang'],
        descriptor: 'Distinguer la partie entière de la partie décimale d\'un nombre.',
        lesson: 'Pour 125,16 : 125 est la partie entière, 0,16 la partie décimale. Un nombre entier a une partie décimale nulle.'
    },
    'num.decimal.fraction': {
        label: 'Fraction décimale et écriture à virgule',
        chemin: [D.NUMERIQUE, SD.DECIMAUX],
        niveaux: [N.SIXIEME],
        prereqs: ['num.numeration.rang'],
        descriptor: 'Passer de 3,5 à 35/10 et de 35/10 à 3,5.',
        lesson: 'Un nombre à virgule EST une fraction décimale : ce sont deux écritures du '
            + 'même nombre, pas deux nombres. 3,5 se lit « trente-cinq dixièmes », et '
            + 'c\'est exactement 35/10. Pour passer de la virgule à la fraction, on compte '
            + 'les chiffres APRÈS la virgule : un chiffre, c\'est un dénominateur 10 ; deux '
            + 'chiffres, 100 ; trois, 1000 — et le numérateur est le nombre écrit sans sa '
            + 'virgule. Ainsi 3,5 = 35/10, 3,05 = 305/100, et 0,7 = 7/10. Dans l\'autre '
            + 'sens, le dénominateur dit combien de chiffres mettre après la virgule : '
            + '305/100 a deux zéros, donc deux décimales, donc 3,05. Attention au zéro qui '
            + 'tient le rang : 7/100 n\'est pas 0,7 mais 0,07.'
    },
    'num.decimal.argent': {
        label: 'Écrire un prix en euros',
        chemin: [D.NUMERIQUE, SD.DECIMAUX],
        niveaux: [N.SIXIEME],
        prereqs: ['num.numeration.rang'],
        descriptor: 'Écrire en euros un montant donné en centimes, et compter un tas de pièces.',
        lesson: 'Il faut CENT centimes pour faire un euro : un centime est donc un '
            + 'CENTIÈME d\'euro, et le prix s\'écrit avec DEUX chiffres après la virgule. '
            + '7 centimes, c\'est 7 centièmes : le 7 va dans la colonne des centièmes, et '
            + 'la colonne des dixièmes, qui reste vide, reçoit un zéro — 0,07 €. Écrire '
            + '0,7 € voudrait dire 7 dixièmes d\'euro, c\'est-à-dire 70 centimes. Dans '
            + 'l\'autre sens : 70 centimes, ce sont 7 dixièmes, donc 0,70 €. Et quand il y '
            + 'a des euros devant, rien ne change à droite de la virgule : 2 € et 5 '
            + 'centimes font 2,05 €, pas 2,5 €.'
    },
    'num.decimal.zeros': {
        label: 'Zéros inutiles',
        chemin: [D.NUMERIQUE, SD.DECIMAUX],
        niveaux: [N.SIXIEME],
        prereqs: ['num.decimal.parties'],
        descriptor: 'Supprimer les zéros qui ne changent pas la valeur d\'un décimal.',
        lesson: 'On supprime les zéros tout à gauche de la partie entière et tout à droite de la partie décimale : 032,120 = 32,12. Mais 17,070 garde son zéro du milieu.'
    },
    'num.numeration.conversion': {
        label: 'Convertir des unités de numération',
        chemin: [D.NUMERIQUE, SD.NUMERATION],
        niveaux: [N.SIXIEME],
        prereqs: ['num.numeration.rang'],
        descriptor: 'Passer de « 785 centaines » à 78 500, et inversement.',
        lesson: 'Une dizaine vaut 10 unités, une centaine 100, un millier 1 000. Donc 785 centaines = 785 × 100 = 78 500.'
    },
    'num.numeration.decomposition': {
        label: 'Décomposer un nombre',
        chemin: [D.NUMERIQUE, SD.NUMERATION],
        niveaux: [N.SIXIEME],
        prereqs: ['num.numeration.rang'],
        descriptor: 'Écrire un nombre comme somme des valeurs de ses rangs.',
        lesson: '25 367 = 20 000 + 5 000 + 300 + 60 + 7. Chaque terme donne le chiffre d\'un rang.'
    },
    'num.numeration.egypte': {
        label: 'Numération égyptienne',
        chemin: [D.NUMERIQUE, SD.NUMERATION],
        niveaux: [N.SIXIEME],
        prereqs: [],
        descriptor: 'Lire un nombre écrit avec les hiéroglyphes égyptiens.',
        lesson: 'Bâton = 1, anse = 10, corde = 100, lotus = 1 000, doigt = 10 000. On additionne les valeurs : il n\'y a pas de rang, seulement des symboles à compter.'
    },
    // TROIS MOTS, UNE COMPÉTENCE. Rémy : « un exercice d'arrondi avec valeur
    // par excès, valeur par défaut, valeur approchée ». On ne les sépare pas :
    // ils portent sur le même encadrement, et c'est justement de savoir
    // LEQUEL des trois on demande qu'il s'agit. Trois compétences distinctes
    // diraient au carnet d'erreurs « il ne sait pas arrondir » quand le
    // problème est qu'il n'a pas lu le mot.
    'num.arrondi': {
        label: 'Valeur approchée : par défaut, par excès, arrondie',
        chemin: [D.NUMERIQUE, SD.NUMERATION],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Encadrer un nombre décimal au rang demandé et donner la valeur par '
            + 'défaut, par excès ou arrondie.',
        lesson: '3,14 < 3,1416 < 3,15. La valeur par DÉFAUT au centième est celle du dessous '
            + '(3,14) : on garde les chiffres jusqu\'au rang, on coupe le reste. La valeur par '
            + 'EXCÈS est celle du dessus (3,15). La valeur ARRONDIE est celle des deux dont on '
            + 'est le plus PROCHE — on regarde le chiffre qui SUIT le rang : 5 ou plus, on '
            + 'monte ; moins de 5, on reste. Arrondir n\'est pas couper : cela ne tombe pareil '
            + 'qu\'une fois sur deux.'
    },
    'num.ordre-grandeur': {
        label: 'Ordre de grandeur',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.SIXIEME],
        prereqs: [],
        descriptor: 'Donner le nombre rond le plus proche pour vérifier un calcul.',
        lesson: '999 ≈ 1 000 et 7,98 ≈ 8. Estimer avant de calculer permet de repérer une erreur grossière.'
    },
    // LE VOCABULAIRE, cinq compétences distinctes. Un élève peut savoir dire
    // « produit » et ignorer « facteurs » : les séparer permet au carnet
    // d'erreurs de dire lequel des cinq manque, plutôt que « vocabulaire ».
    'num.vocabulaire.resultat': {
        label: 'Somme, différence, produit, quotient',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Nommer le résultat de chacune des quatre opérations.',
        lesson: 'Une addition a pour résultat la SOMME, une soustraction la DIFFÉRENCE, une multiplication le PRODUIT, une division le QUOTIENT. Le calcul EST l\'opération ; le mot nomme son résultat.'
    },
    'num.vocabulaire.nombres': {
        label: 'Termes et facteurs',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.vocabulaire.resultat'],
        descriptor: 'Nommer les nombres d\'un calcul selon l\'opération.',
        lesson: 'Les nombres d\'une addition ou d\'une soustraction sont les TERMES ; ceux d\'une multiplication sont les FACTEURS.'
    },
    'num.vocabulaire.traduire': {
        label: 'De la phrase au calcul',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.vocabulaire.resultat'],
        descriptor: 'Passer d\'un énoncé en toutes lettres au calcul, et l\'inverse.',
        lesson: 'La somme de 3 ET 2 s\'écrit 3 + 2 ; le produit de 3 PAR 2 s\'écrit 3 × 2. Somme et différence vont avec « et », produit et quotient avec « par ».'
    },
    'num.arith.decomposition': {
        label: 'Diviseurs et décomposition en facteurs premiers',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.vocabulaire.division'],
        descriptor: 'Trouver un diviseur d\'un nombre, et le casser jusqu\'à ses facteurs premiers.',
        lesson: 'Un nombre PREMIER n\'a que deux diviseurs : 1 et lui-même. Tous les autres se cassent : 60 = 4 × 15 = 4 × 3 × 5 = 2 × 2 × 3 × 5. On s\'arrête quand il ne reste que des premiers — et l\'on trouve toujours les mêmes, quel que soit l\'ordre où l\'on s\'y prend.'
    },
    // ── LE PGCD ET LE PPCM, DEUX COMPÉTENCES ET NON UNE ────────────────────
    //
    // RÉMY : « J'aimerai bien des exercices pour décomposer un nombre et pgcd
    // et ppcm niveau 3ème. Des exercices d'application direct et des petits
    // problèmes ».
    //
    // DEUX ENTRÉES PARCE QUE L'ÉCHEC EST DIFFÉRENT. Un élève qui calcule très
    // bien les deux et qui, devant un problème, prend le PGCD là où il fallait
    // le PPCM a zéro — et son bilan doit le DIRE, sinon le professeur relit
    // « n'a pas acquis le PGCD » pour quelqu'un qui le calcule parfaitement.
    // Une compétence unique « PGCD et PPCM » mélangerait les deux diagnostics
    // en un seul, qui n'en est plus un.
    'num.arith.pgcd': {
        label: 'PGCD : partager en parts égales',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.TROISIEME],
        prereqs: ['num.arith.decomposition'],
        descriptor: 'Calculer un PGCD, et reconnaître un problème qui en demande un.',
        lesson: 'Le PGCD se lit sur les deux décompositions : on garde les facteurs COMMUNS, au plus PETIT exposant. Il DIVISE les deux nombres, donc il est plus petit qu\'eux. Dans un problème, il arrive quand on PARTAGE en parts égales sans qu\'il reste rien — le nombre de parts divise les deux quantités.'
    },
    'num.arith.ppcm': {
        label: 'PPCM : quand deux rythmes se retrouvent',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.TROISIEME],
        prereqs: ['num.arith.decomposition'],
        descriptor: 'Calculer un PPCM, et reconnaître un problème qui en demande un.',
        lesson: 'Le PPCM se lit sur les deux décompositions : on garde TOUS les facteurs, au plus GRAND exposant. Il est un MULTIPLE des deux nombres, donc plus grand qu\'eux. Dans un problème, il arrive quand on ATTEND que deux cycles retombent ensemble, ou qu\'on AGRANDIT jusqu\'à ce que ça tombe juste.'
    },
    'num.vocabulaire.multiples': {
        label: 'Double, triple, moitié, tiers',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.CM2, N.SIXIEME],
        prereqs: [],
        descriptor: 'Reconnaître les mots qui cachent une multiplication ou une division.',
        lesson: 'Le double, c\'est × 2 ; le triple, × 3. La moitié, c\'est ÷ 2 ; le tiers, ÷ 3. Ces mots ne s\'ajoutent jamais.'
    },
    'num.vocabulaire.division': {
        label: 'Dividende, diviseur, quotient, reste',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.vocabulaire.resultat'],
        descriptor: 'Nommer les quatre nombres d\'une division posée.',
        lesson: 'On partage le DIVIDENDE par le DIVISEUR ; on obtient le QUOTIENT et il reste le RESTE. Toujours : dividende = diviseur × quotient + reste.'
    },
    // LA NOTATION DES OBJETS DE BASE. Trois compétences, parce qu'écrire
    // [AB] devant un dessin, reconnaître le dessin de [AB) et lire [AB) à voix
    // haute ne s'acquièrent pas ensemble — et que la demi-droite, seule des
    // trois à avoir une origine, se rate d'une autre façon que les autres.
    'geo.notation.ecrire': {
        label: 'Noter un segment, une droite, une demi-droite',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Écrire la notation qui correspond à une figure tracée.',
        lesson: 'Le crochet est un mur, la parenthèse laisse filer : [AB] s\'arrête aux deux points, (AB) ne s\'arrête jamais, [AB) part de A et continue après B.'
    },
    'geo.notation.lire': {
        label: 'Reconnaître la figure d\'une notation',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['geo.notation.ecrire'],
        descriptor: 'Retrouver le dessin que désigne [AB], (AB) ou [AB).',
        lesson: 'Dans [AB), le premier point nommé est l\'ORIGINE : le trait s\'arrête en A et continue au-delà de B. [BA) est une autre demi-droite.'
    },
    // ── LES TROIS NOTIONS DE SA FICHE « ÉLÉMENTS DE GÉOMÉTRIE » ─────────────
    //
    // Elles manquaient toutes les trois, et l'appartenance tient une page
    // entière de sa fiche. Elles s'appuient sur la notation : on ne peut pas
    // dire si un point est sur [AB] avant de savoir ce qu'est [AB].
    'geo.appartenance': {
        label: 'Dire si un point appartient à une droite, un segment, une demi-droite',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['geo.notation.lire'],
        descriptor: 'Écrire A ∈ (BC) ou A ∉ (BC) en lisant une figure.',
        lesson: 'Un point peut être sur la DROITE sans être sur le SEGMENT : le segment s\'arrête à ses deux extrémités, la droite ne s\'arrête jamais. Et [AB) part de A : un point de l\'autre côté de A n\'y est pas.'
    },
    'geo.codage.lire': {
        label: 'Lire un codage',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['geo.notation.ecrire'],
        descriptor: 'Dire quelles égalités de longueurs un codage donne.',
        lesson: 'Deux segments qui portent la même marque ont la même longueur. On écrit AB = CD, sans crochets : [AB] est un objet, AB est un nombre — sa longueur.'
    },
    'geo.milieu': {
        label: 'Reconnaître le milieu d\'un segment',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['geo.codage.lire', 'geo.appartenance'],
        descriptor: 'Dire si un point est le milieu d\'un segment, et pourquoi.',
        lesson: 'Le milieu de [AB] demande DEUX choses : être SUR le segment, et être à égale distance de A et de B. Un point équidistant de A et de B qui n\'est pas sur [AB] n\'en est pas le milieu.'
    },
    'geo.notation.dire': {
        label: 'Lire une notation en toutes lettres',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['geo.notation.ecrire'],
        descriptor: 'Dire « le segment [AB] », « la droite (AB) », « la demi-droite [AB) ».',
        lesson: 'Deux crochets fermants : un segment. Deux parenthèses : une droite. Un crochet puis une parenthèse : une demi-droite.'
    },
    'num.dec.graduations': {
        label: 'Lire une graduation décimale',
        chemin: [D.NUMERIQUE, SD.DECIMAUX],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Lire l\'abscisse d\'un point sur un axe gradué de 1 en 1, de 0,1 en 0,1 puis de 0,01 en 0,01.',
        lesson: 'Entre deux grands traits, l\'axe est coupé en DIX. Entre 3 et 4, un intervalle vaut 0,1 ; entre 3,5 et 3,6, il vaut 0,01. On compte les INTERVALLES depuis le grand trait de gauche, jamais les traits — et l\'on peut toujours recommencer un cran plus bas : entre deux décimaux, il y en a encore une infinité.'
    },
    'num.pyramide-additive': {
        label: 'La pyramide additive (somme des deux du dessous)',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.add.entiers', 'num.sub.entiers'],
        descriptor: 'Compl\u00e9ter une pyramide o\u00f9 chaque case est la somme des deux du dessous, en additionnant vers le haut et en soustrayant vers le bas.',
        lesson: "UNE SEULE R\u00c8GLE, ET ELLE SE LIT DANS LES DEUX SENS. Chaque case est la somme des deux qui la portent. Vers le HAUT, on additionne : 7 et 5 donnent 12. Vers le BAS, on SOUSTRAIT : si la case du dessus vaut 12 et que l'une des deux du dessous vaut 7, l'autre vaut 12 \u2212 7 = 5. C'est l\u00e0 tout l'exercice, et c'est aussi ce qui bloque : celui qui n'a jamais fait que des additions s'arr\u00eate \u00e0 la premi\u00e8re case creuse du bas. Soustraire, ce n'est pas « enlever » ici, c'est CHERCHER CE QUI MANQUE \u2014 12 \u2212 7, c'est « 7 pour aller \u00e0 12 ». La m\u00e9thode qui ne bloque jamais : cherche un petit triangle o\u00f9 DEUX cases sur trois sont d\u00e9j\u00e0 remplies, et compl\u00e8te la troisi\u00e8me. Il y en a toujours un, et chaque case remplie en ouvre d'autres. Enfin, une v\u00e9rification qui vaut la peine : plus on monte, plus les nombres grossissent \u2014 une case plus petite que l'une des deux du dessous est forc\u00e9ment fausse."
    },
    'num.complement': {
        label: 'Compléments à 10, 100, 1000',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.CM2, N.SIXIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Trouver ce qu\'il manque pour atteindre 10, 100 ou 1 000.',
        lesson: 'Ce qu\'il faut ajouter à 3 pour faire 10, c\'est 7. À 30 pour faire 100, c\'est 70.'
    },
    'num.parite': {
        label: 'Nombres pairs et impairs',
        chemin: [D.NUMERIQUE, SD.NUMERATION],
        niveaux: [N.CM2, N.SIXIEME],
        prereqs: [],
        descriptor: 'Reconnaître un nombre pair à son chiffre des unités.',
        lesson: 'Un nombre est pair s\'il se termine par 0, 2, 4, 6 ou 8. Seul le chiffre des unités compte.'
    },

    'num.dec.puissances10': {
        label: 'Multiplier et diviser par 10, 100, 1000',
        chemin: [D.NUMERIQUE, SD.DECIMAUX],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.numeration.rang'],
        descriptor: 'Multiplier ou diviser un décimal par une puissance de 10, en raisonnant sur le changement de rang.',
        lesson: "« On ajoute un zéro » ne marche que pour les entiers : 2,5 × 10 ne fait pas 2,50, qui est le MÊME nombre. Ce qui se passe vraiment : chaque chiffre change de rang. Multiplier par 10, c'est faire glisser tous les chiffres d'une colonne vers la gauche dans le tableau de numération — chacun vaut alors dix fois plus. Par 100, deux colonnes ; par 1000, trois. Diviser fait glisser dans l'autre sens. Et la virgule, elle, ne bouge JAMAIS : elle marque la frontière entre les unités et les dixièmes, et cette frontière est fixe. Vérifie toujours l'ordre de grandeur : multiplier donne un nombre plus grand, diviser un nombre plus petit."
    },
    // LES PUISSANCES DE 10 : deux compétences, et la première n'est pas du
    // calcul. Rémy : « hyper progressif : déjà reconnaître, puis transformer. »
    // Les séparer, c'est pouvoir constater qu'un élève sait parfaitement
    // reconnaître une écriture scientifique et se trompe encore en la
    // fabriquant — ou l'inverse, qui est plus grave.
    'num.puissances.dix': {
        label: 'Lire et écrire les puissances de 10',
        chemin: [D.NUMERIQUE, SD.DECIMAUX],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['num.dec.puissances10'],
        descriptor: 'Passer d\'une puissance de 10 \u00e0 sa valeur d\u00e9cimale et r\u00e9ciproquement, et reconna\u00eetre si une \u00e9criture a \u00d7 10\u207f est scientifique.',
        lesson: "L'EXPOSANT COMPTE DES RANGS, PAS DES Z\u00c9ROS \u2014 la nuance para\u00eet mince et elle explique presque toutes les fautes. 10\u2074, c'est 10 multipli\u00e9 QUATRE FOIS par lui-m\u00eame, ce qui donne 10 000 : un 1 suivi de quatre z\u00e9ros. Et 10\u207b\u00b3, c'est l'inverse, 0,001 : le 1 descend au troisi\u00e8me rang apr\u00e8s la virgule. ATTENTION AU PI\u00c8GE DU SIGNE : un exposant n\u00e9gatif ne donne JAMAIS un nombre n\u00e9gatif. 10\u207b\u00b3 n'est pas \u22120,001, c'est un nombre positif, simplement tout petit. L'exposant dit de quel c\u00f4t\u00e9 de 1 l'on se trouve, pas de quel c\u00f4t\u00e9 de z\u00e9ro. ENSUITE, ET SEULEMENT ENSUITE, L'\u00c9CRITURE SCIENTIFIQUE. Elle s'\u00e9crit a \u00d7 10\u207f, et sa r\u00e8gle tient en une ligne : 1 \u2a7d a < 10. Autrement dit UN SEUL chiffre avant la virgule, et ce chiffre n'est pas z\u00e9ro. Apprends d'abord \u00e0 la RECONNA\u00ceTRE : 34 \u00d7 10\u00b3 n'en est pas une \u2014 34 est trop grand \u2014 et 0,34 \u00d7 10\u2075 non plus \u2014 0,34 est trop petit. Tant qu'on ne sait pas dire lequel des deux d\u00e9fauts on a sous les yeux, on d\u00e9place sa virgule au hasard."
    },
    'num.puissances.scientifique': {
        label: '\u00c9crire un nombre en \u00e9criture scientifique',
        chemin: [D.NUMERIQUE, SD.DECIMAUX],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['num.puissances.dix'],
        descriptor: 'Transformer un d\u00e9cimal en \u00e9criture scientifique et r\u00e9ciproquement, puis comparer deux nombres \u00e9crits ainsi.',
        lesson: "POUR TRANSFORMER, DEUX GESTES, TOUJOURS LES M\u00caMES. D'abord on place la virgule juste apr\u00e8s le PREMIER chiffre qui n'est pas z\u00e9ro : 34 000 donne 3,4 et 0,005 2 donne 5,2. Ensuite on compte de combien de rangs elle a boug\u00e9 \u2014 et l\u00e0 il n'y a rien \u00e0 retenir, il y a une chose \u00e0 V\u00c9RIFIER : le nombre de d\u00e9part est-il plus grand ou plus petit que 1 ? Plus grand, l'exposant est positif ; plus petit, il est n\u00e9gatif. 34 000 = 3,4 \u00d7 10\u2074, et 0,005 2 = 5,2 \u00d7 10\u207b\u00b3. Cette v\u00e9rification prend deux secondes et rattrape la seule faute vraiment co\u00fbteuse. POUR COMPARER, ON REGARDE L'EXPOSANT D'ABORD. 2,1 \u00d7 10\u2075 est plus grand que 9,8 \u00d7 10\u2074, et le 9,8 n'y change rien : le nombre devant reste toujours entre 1 et 10, il ne peut donc jamais rattraper un rang entier. Ce n'est QUE si les exposants sont \u00e9gaux qu'on compare les nombres de devant \u2014 et c'est le cas qu'on oublie, parce qu'on a trop bien retenu la r\u00e8gle pr\u00e9c\u00e9dente."
    },
    'num.puissances.regles': {
        label: 'Calculer avec des puissances',
        chemin: [D.NUMERIQUE, SD.DECIMAUX],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['num.puissances.dix'],
        descriptor: 'Calculer un produit, un quotient ou une puissance de puissance, et donner le résultat sous la forme 10ⁿ.',
        lesson: "TROIS RÈGLES, ET UNE SEULE RAISON DERRIÈRE LES TROIS : une puissance COMPTE des facteurs. 10⁵ × 10³, c'est cinq dix suivis de trois dix, donc huit dix : ON AJOUTE LES EXPOSANTS. 10⁸ ÷ 10³, c'est huit dix dont trois s'en vont, donc cinq : ON SOUSTRAIT. Et (10⁴)³, c'est trois paquets de quatre dix, donc douze : ON MULTIPLIE. La faute la plus fréquente est d'échanger les deux premières — ou pire, de multiplier les exposants dans un produit, parce que le signe × est écrit devant les yeux. Le signe de l'opération n'est PAS celui qu'on fait sur les exposants : le produit fait une addition, le quotient une soustraction. LES EXPOSANTS NÉGATIFS N'AJOUTENT AUCUNE RÈGLE, ils ne font qu'appliquer celles-là avec des relatifs : 10⁻⁵ × 10³ = 10⁻⁵⁺³ = 10⁻², et 10⁻¹² ÷ 10⁻⁵ = 10⁻¹²⁻⁽⁻⁵⁾ = 10⁻⁷. ENFIN, RIEN DE TOUT CELA NE MARCHE SUR DES BASES DIFFÉRENTES : 2³ × 5³ ne s'écrit pas sous la forme d'une seule puissance de 2 ni de 5. Il faut la MÊME base pour ajouter des exposants — c'est ce qui rend la règle vraie, et c'est ce qu'on oublie."
    },
    'num.puissances.prefixes': {
        label: 'Les préfixes : kilo, méga, giga, milli, micro, nano',
        chemin: [D.NUMERIQUE, SD.DECIMAUX],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['num.puissances.dix'],
        descriptor: 'Associer un préfixe, son symbole et sa puissance de 10, et convertir une mesure d\'une unité à l\'autre.',
        lesson: "TROIS CHOSES DIFFÉRENTES, ET ON LES CONFOND. Le SYMBOLE est ce qu'on lit sur un emballage : M, G, µ, n. Le PRÉFIXE est ce qu'on prononce : méga, giga, micro, nano. La PUISSANCE est ce avec quoi on calcule : 10⁶, 10⁹, 10⁻⁶, 10⁻⁹. Savoir dire « méga, c'est un million » ne suffit pas : il faut aussi savoir écrire 3 Mo = 3 × 10⁶ octets, et c'est ce troisième pas qui manque presque toujours. LES SIX À CONNAÎTRE : kilo 10³, méga 10⁶, giga 10⁹, téra 10¹² pour les grands ; milli 10⁻³, micro 10⁻⁶, nano 10⁻⁹ pour les petits. Ils vont de TROIS EN TROIS, dans les deux sens, et ce pas de trois est la seule chose à retenir. Attention à deux pièges : « m » minuscule est MILLI (10⁻³) alors que « M » majuscule est MÉGA (10⁶) — un facteur d'un milliard entre les deux ; et centi (10⁻²) ne suit pas le pas de trois, c'est une exception héritée du centimètre. POUR CONVERTIR, ON PASSE PAR LA PUISSANCE : 5 µm en mètres, c'est 5 × 10⁻⁶ m ; et 3 Go en Mo, c'est 10⁹ ÷ 10⁶ = 10³ fois plus, donc 3 000 Mo."
    },
    'num.dec.compare': {
        label: 'Comparer des nombres décimaux',
        chemin: [D.NUMERIQUE, SD.DECIMAUX],
        niveaux: [N.SIXIEME],
        prereqs: [],
        descriptor: 'Comparer deux décimaux en s\'appuyant sur la valeur des chiffres.',
        lesson: '2,5 et 2,45 : on compare rang par rang. 5 dixièmes > 4 dixièmes, donc 2,5 > 2,45.'
    },
    'geo.repere.coord': {
        label: 'Lire et placer des coordonnées',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.SIXIEME],
        prereqs: [],
        descriptor: 'Repérer un point du plan à l\'aide d\'un couple de coordonnées (x ; y).',
        lesson: 'On lit toujours l\'abscisse (axe horizontal) en premier, puis l\'ordonnée (axe vertical) : le point (3 ; 2) est à 3 vers la droite et 2 vers le haut.'
    },
    'geo.repere.relatifs': {
        label: 'Coordonnées négatives',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.CINQUIEME],
        prereqs: ['geo.repere.coord'],
        descriptor: 'Repérer un point dans les quatre quadrants, avec des coordonnées relatives.',
        lesson: 'À gauche de l\'origine, l\'abscisse est négative ; en dessous, l\'ordonnée est négative. Le point (−3 ; 2) est à 3 vers la gauche et 2 vers le haut.'
    },
    // --- Défis et énigmes ---------------------------------------------------
    // Deux compétences qui ne parlent pas d'un chapitre mais d'une MANIÈRE de
    // chercher. C'est pour cela qu'elles vivent dans leur propre domaine :
    // rangées sous « calcul mental » ou « logique », elles auraient laissé
    // croire qu'on y révise une notion, alors qu'on y apprend à raisonner.
    'defi.recursion': {
        label: 'Ramener un probl\u00e8me \u00e0 lui-m\u00eame, en plus petit',
        chemin: [D.DEFIS, SD.CASSE_TETE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: [],
        descriptor: 'R\u00e9soudre un probl\u00e8me en le ramenant au m\u00eame probl\u00e8me avec un objet de moins, et compter les \u00e9tapes qui en r\u00e9sultent.',
        lesson: "IL Y A DES PROBL\u00c8MES QU'ON NE R\u00c9SOUT PAS EN AVAN\u00c7ANT, MAIS EN RECULANT. Pour amener quatre boules \u00e0 droite, inutile de chercher le premier coup : demande-toi plut\u00f4t ce qu'il faut AVANT de pouvoir d\u00e9placer la plus grosse. Il faut que le conduit de droite soit libre, donc que les trois autres boules soient ailleurs \u2014 et te voil\u00e0 avec le m\u00eame probl\u00e8me, une boule de moins. C'est cela, r\u00e9currer : ramener un probl\u00e8me \u00e0 lui-m\u00eame en plus petit, jusqu'\u00e0 un cas si simple qu'il n'y a plus rien \u00e0 faire \u2014 ici, UNE boule, qu'on pose directement. Le compte suit la m\u00eame logique : d\u00e9placer n boules co\u00fbte deux fois ce que co\u00fbtent n \u2212 1 boules, plus un coup pour la grosse. D'o\u00f9 1, 3, 7, 15, 31, 63 \u2014 le double plus un \u00e0 chaque fois, c'est-\u00e0-dire 2\u207f \u2212 1. Avec les soixante-quatre disques de la l\u00e9gende, cela fait plus de cinq cents milliards d'ann\u00e9es."
    },
    'defi.trefles': {
        label: 'Chercher en balayant, au lieu de chercher au hasard',
        chemin: [D.DEFIS, SD.CASSE_TETE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Retrouver quelques formes différentes au milieu de deux cents semblables, en parcourant la page avec méthode plutôt qu’au hasard.',
        lesson: "CE N'EST PAS UN EXERCICE DE MATHÉMATIQUES, ET POURTANT IL S'Y JOUE QUELQUE CHOSE QU'ON TRAVAILLE TOUTE L'ANNÉE. Chercher trois trèfles à quatre feuilles parmi deux cents à trois feuilles, au hasard, prend une éternité : on repasse vingt fois au même endroit sans le savoir, et l'on saute des zones entières. Les chercher LIGNE PAR LIGNE, de gauche à droite, prend trente secondes — et l'on sait, à la fin, qu'on a tout regardé. C'est exactement le geste qui manque à l'élève qui compte une collection en désordre : il en oublie, ou il en compte deux fois, et il ne peut pas dire lequel des deux. La leçon tient en une phrase : QUAND IL Y A BEAUCOUP DE CHOSES À REGARDER, CE N'EST PAS L'ŒIL QUI DÉCIDE, C'EST LE PARCOURS. On choisit un ordre, on s'y tient, et l'on n'a plus besoin de se souvenir de ce qu'on a déjà vu."
    },
    'defi.grenouilles': {
        label: 'Anticiper un coup qui bloque tout',
        chemin: [D.DEFIS, SD.CASSE_TETE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Trouver l\'ordre des coups dans un casse-t\u00eate sans retour en arri\u00e8re, o\u00f9 une seule maladresse rend la suite impossible.',
        lesson: "UN CASSE-T\u00caTE SANS RETOUR EN ARRI\u00c8RE NE SE PERD PAS : IL SE BLOQUE. Les grenouilles vertes ne vont qu'\u00e0 droite, les rouges qu'\u00e0 gauche, et un saut ne franchit qu'UNE b\u00eate. Deux grenouilles de la m\u00eame couleur c\u00f4te \u00e0 c\u00f4te devant une autre, et plus personne ne passera jamais \u2014 alors qu'il reste des coups possibles, et qu'on peut s'acharner un quart d'heure sur une partie termin\u00e9e depuis le troisi\u00e8me coup. C'est l\u00e0 toute la le\u00e7on : dans ce genre de probl\u00e8me, il faut regarder ce que le coup REND IMPOSSIBLE, pas seulement ce qu'il fait gagner. La r\u00e8gle qui sauve tient en un mot : ALTERNER. Une verte, une rouge, une verte \u2014 jamais deux fois la m\u00eame couleur de suite. Et le nombre de coups se d\u00e9montre au lieu de se compter : chaque verte doit d\u00e9passer chaque rouge, ce qui fait n \u00d7 n sauts, et chaque grenouille glisse une fois, ce qui fait 2n glissades. Total : n\u00b2 + 2n. Pour quatre contre quatre, 24 coups, jamais moins."
    },
    'defi.pousseur': {
        label: 'Voir un coup irr\u00e9versible avant de le jouer',
        chemin: [D.DEFIS, SD.CASSE_TETE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: [],
        descriptor: 'Ranger des caisses qu\'on ne peut que POUSSER, en rep\u00e9rant \u00e0 l\'avance les coups qui rendent la suite impossible.',
        lesson: "ON POUSSE, ON NE TIRE JAMAIS \u2014 et toute la difficult\u00e9 tient dans cette absence. Une caisse plaqu\u00e9e contre un mur ne pourra plus JAMAIS s'en \u00e9loigner : elle ne se d\u00e9placera que le long de ce mur. Dans un COIN, elle ne bougera plus du tout. Et si elle n'est pas sur un but \u00e0 ce moment-l\u00e0, la partie est perdue \u2014 sauf que le jeu continue de proposer des coups, et qu'on peut s'acharner un quart d'heure sur une partie termin\u00e9e depuis le troisi\u00e8me coup. LA BONNE QUESTION N'EST DONC PAS \u00ab EST-CE QUE \u00c7A AVANCE ? \u00bb MAIS \u00ab EST-CE QUE JE POURRAI REVENIR ? \u00bb. Avant chaque pouss\u00e9e, regarde ce qu'elle rend IMPOSSIBLE : c'est la m\u00eame le\u00e7on que les grenouilles, mais il faut ici la voir plusieurs coups \u00e0 l'avance. Deux r\u00e9flexes qui sauvent : ne colle jamais une caisse contre un mur sans y \u00eatre oblig\u00e9, et commence par les caisses les plus proches d'un coin \u2014 ce sont elles qui ont le moins de libert\u00e9, donc le moins de choix. ENFIN, ON COMPTE LES POUSS\u00c9ES, PAS LES PAS. Marcher ne co\u00fbte rien : ce qui compte, c'est ce qu'on fait des caisses."
    },
    'defi.embouteillage': {
        label: 'D\u00e9m\u00ealer une cha\u00eene de blocages',
        chemin: [D.DEFIS, SD.CASSE_TETE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: [],
        descriptor: 'Trouver l\'ordre des d\u00e9placements dans un encombrement o\u00f9 chaque pi\u00e8ce ne bouge que dans son axe, en remontant la cha\u00eene de ce qui bloque quoi.',
        lesson: "ON NE REGARDE PAS CE QU'ON VEUT D\u00c9PLACER, ON REGARDE CE QUI L'EN EMP\u00caCHE. La voiture rouge doit sortir \u00e0 droite : inutile de la pousser, elle est bloqu\u00e9e. La bonne question est \u00ab QUI la bloque ? \u00bb, puis, aussit\u00f4t, \u00ab et qui bloque celle-l\u00e0 ? \u00bb. On remonte ainsi une cha\u00eene jusqu'\u00e0 un v\u00e9hicule qui, lui, peut bouger tout de suite \u2014 et c'est par LUI qu'on commence. Ce raisonnement \u00e0 rebours n'est pas un truc de casse-t\u00eate : c'est celui de toute planification, du rangement d'un garage \u00e0 l'ordre des \u00e9tapes d'un probl\u00e8me. CE QUI MANQUE ICI N'EST PAS LA PLACE, C'EST LA LIBERT\u00c9. Chaque v\u00e9hicule est prisonnier de son axe : une voiture couch\u00e9e ne montera jamais, m\u00eame si tout est vide au-dessus d'elle. Une case libre ne sert donc \u00e0 rien si elle n'est pas libre DANS LE BON AXE, et c'est ce qui distingue ce jeu du parking o\u00f9 tout le monde va partout. ENFIN, LE COMPTEUR NE MENT PAS. Le minimum affich\u00e9 est calcul\u00e9 en explorant toutes les positions possibles du plateau : personne ne peut faire mieux. S'il monte apr\u00e8s ton coup, ce n'\u00e9tait pas une faute \u2014 il n'y a pas de faute dans ce jeu \u2014 c'\u00e9tait un d\u00e9tour."
    },
    'defi.parking': {
        label: 'Trouver l\'ordre des coups quand la place manque',
        chemin: [D.DEFIS, SD.CASSE_TETE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: [],
        descriptor: 'Organiser une suite de d\u00e9placements dans un espace o\u00f9 l\'on ne se croise qu\'en un seul endroit, et rep\u00e9rer la case qui rend tout possible.',
        lesson: "CE N'EST PAS UN SENS INTERDIT QUI BLOQUE ICI, C'EST LE MANQUE DE PLACE. Une voiture va o\u00f9 elle veut, en avant comme en arri\u00e8re \u2014 mais elle ne saute par-dessus personne, et la voie du milieu ne fait qu'une case de large. Deux voitures qui s'y rencontrent en sens contraires n'ont aucun moyen de se d\u00e9passer. Tout le jeu tient donc dans UNE case : celle qui d\u00e9passe sous la voie. C'est le seul endroit o\u00f9 une voiture peut se garer pour en laisser passer une autre, et sans elle le probl\u00e8me n'a tout simplement pas de solution. La m\u00e9thode qui marche : ne pense pas \u00ab je fais avancer celle-ci \u00bb, pense \u00ab qui doit se ranger pour que celle-l\u00e0 passe \u00bb. Et n'engage jamais deux voitures dans la voie sans avoir gard\u00e9 la place libre. Le compte, lui, est impitoyable : d\u00e9j\u00e0 36 coups \u00e0 deux contre deux, 104 \u00e0 quatre contre quatre \u2014 parce que chaque croisement co\u00fbte tout un aller-retour par la place de d\u00e9gagement."
    },
    'num.logique.tasuko': {
        label: 'Le tasuko : d\u00e9couper une grille en sommes',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Relier les cases voisines d\'une grille deux par deux de fa\u00e7on que les sommes obtenues soient 1, 2, 3, \u2026 chacune une seule fois, et qu\'aucun chiffre ne reste inutilis\u00e9.',
        lesson: "UN TASUKO N'EST PAS UNE CHASSE AUX ADDITIONS, C'EST UN D\u00c9COUPAGE. On relie deux cases VOISINES \u2014 c\u00f4te \u00e0 c\u00f4te ou l'une sur l'autre, jamais en diagonale \u2014 et l'on regarde leur somme. Ce qui fait la r\u00e8gle n'est \u00e9crit nulle part dans la grille : les sommes obtenues doivent \u00eatre 1, 2, 3, \u2026 jusqu'au nombre de paires, CHACUNE UNE SEULE FOIS, et tous les chiffres doivent servir. Seize cases, ce sont donc huit paires et les sommes de 1 \u00e0 8. On peut le v\u00e9rifier avant m\u00eame de commencer : le total de tous les chiffres de la grille vaut 1+2+\u22ef+8, soit 36. LE PI\u00c8GE EST DE CHERCHER \u00c0 PARTIR DES CHIFFRES. Des paires qui tombent juste, il y en a partout, et la plupart sont fausses \u2014 parce qu'elles volent un chiffre dont une autre avait besoin, ou parce qu'elles refont une somme d\u00e9j\u00e0 employ\u00e9e. LA BONNE M\u00c9THODE PART DE LA LISTE DES SOMMES, et elle se lit dans les deux sens, exactement comme un sudoku : \u00ab le 7, o\u00f9 peut-il bien se faire ? \u00bb \u2014 s'il n'y a qu'un seul endroit, c'est l\u00e0, sans h\u00e9siter ; et \u00ab ce 4-l\u00e0, quels voisins lui restent ? \u00bb \u2014 s'il n'en reste qu'un, la paire est forc\u00e9e. Commence par les coins et les bords, qui ont moins de voisins, et par les sommes extr\u00eames : la plus grande ne s'\u00e9crit souvent que d'une seule mani\u00e8re, et la plus petite aussi."
    },
    'num.logique.mastermind': {
        label: 'D\u00e9duire un code cach\u00e9',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: [],
        descriptor: 'Retrouver une suite de couleurs cach\u00e9e \u00e0 partir du nombre de jetons bien plac\u00e9s et mal plac\u00e9s.',
        lesson: "ON NE DEVINE PAS UN CODE, ON L'\u00c9LIMINE. Au d\u00e9part il y a beaucoup de codes possibles \u2014 1296 pour quatre cases et six couleurs \u2014 et chaque r\u00e9ponse en supprime une partie. Le bon r\u00e9flexe n'est donc pas « quel code est-ce ? » mais « lesquels sont encore possibles ? ». Trois id\u00e9es suffisent. D'abord, le PREMIER essai ne sert pas \u00e0 trouver, il sert \u00e0 savoir : deux couleurs seulement, et la r\u00e9ponse dit d\u00e9j\u00e0 combien il y en a de chacune. Ensuite, le total \u00ab bien plac\u00e9s + mal plac\u00e9s \u00bb ne parle QUE des couleurs, pas des places : s'il vaut 2, il y a exactement deux jetons de ces couleurs-l\u00e0 dans le code, o\u00f9 qu'ils soient. Enfin, une r\u00e9ponse \u00e0 z\u00e9ro est la plus pr\u00e9cieuse de toutes : elle raye d'un coup toutes les couleurs de cette ligne. Attention \u00e0 un pi\u00e8ge : quand une couleur para\u00eet deux fois dans ta proposition mais une seule fois dans le code, elle ne compte qu'une fois \u2014 chaque jeton cach\u00e9 ne sert qu'\u00e0 un jeton propos\u00e9."
    },
    'num.dec.encadrer': {
        label: 'Encadrer un d\u00e9cimal entre deux graduations',
        chemin: [D.NUMERIQUE, SD.DECIMAUX],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Dire entre quelles graduations tombe un nombre \u00e0 virgule.',
        lesson: "UNE ERREUR TR\u00c8S PR\u00c9CISE, ET C'EST PRESQUE TOUJOURS LA M\u00caME : on lit ce qu'il y a apr\u00e8s la virgule comme un nombre entier. 3,15 devient « trois et quinze », donc on le place vers 3,5, ou m\u00eame apr\u00e8s 3,9. Or apr\u00e8s la virgule, chaque chiffre a sa place et son nom : le PREMIER dit les dixi\u00e8mes, le deuxi\u00e8me les centi\u00e8mes, le troisi\u00e8me les milli\u00e8mes. Pour savoir entre quels dixi\u00e8mes tombe un nombre, il suffit donc de regarder LE PREMIER chiffre apr\u00e8s la virgule, et rien d'autre : 3,15 commence par 1, il est donc entre 3,1 et 3,2 \u2014 quoi qu'il y ait derri\u00e8re. Le m\u00eame raisonnement d'un cran plus fin : pour les centi\u00e8mes on regarde les DEUX premiers chiffres, 3,157 est entre 3,15 et 3,16. Et une v\u00e9rification qui ne trompe jamais : le nombre cherch\u00e9 doit \u00eatre plus grand que la borne de gauche et plus petit que celle de droite. Si ce n'est pas le cas, ce n'est pas le bon intervalle. Attention enfin aux n\u00e9gatifs, o\u00f9 tout se renverse : \u22124,7 est \u00c0 GAUCHE de \u22124,6, parce que plus on descend, plus c'est petit."
    },
    'num.logique.enquete': {
        label: 'Déduire sur un plan',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: [],
        descriptor: 'Placer des personnages sur un quadrillage à partir d\'indices de position.',
        lesson: "DEUX RÈGLES, ET ELLES NE BOUGENT JAMAIS : un seul personnage par rangée, un seul par colonne. Poser quelqu'un, c'est donc interdire toute une rangée et toute une colonne à tous les autres — c'est là qu'est la force de ce jeu, et c'est la première chose à se dire. Ensuite, le vocabulaire du plan : le nord est en HAUT, le sud en bas, l'ouest à gauche, l'est à droite ; « à côté » veut dire par un côté, jamais en diagonale ; et le nombre de pas se compte en se déplaçant comme dans un couloir — deux cases à droite et une en bas font trois pas, pas un. Enfin la méthode, qui est celle de tous les jeux de déduction : on n'écrit que ce qui est CERTAIN. Devant un indice, on ne cherche pas où quelqu'un est, on cherche où il NE PEUT PAS être, et l'on barre. Quand il ne reste qu'une case pour quelqu'un, ou qu'une personne pour une case, c'est gagné — même si aucun indice ne l'a dit en toutes lettres. Et si rien ne s'impose, ce n'est jamais qu'il faut deviner : c'est qu'un indice n'a pas encore été croisé avec un autre."
    },
    'num.logique.mot-secret': {
        label: 'Résoudre une énigme en plusieurs étapes',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.SIXIEME, N.CINQUIEME, N.QUATRIEME, N.TROISIEME],
        prereqs: [],
        descriptor: 'Trouver par où commencer, enchaîner des étapes et contrôler son résultat.',
        lesson: "UNE ÉNIGME EN PLUSIEURS ÉTAPES NE DIT PAS PAR OÙ COMMENCER, et c'est la première question à se poser : qu'est-ce que je peux trouver SANS rien savoir d'autre ? Un panneau où des dessins n'ont pas encore de valeur, mais où tout le reste est écrit, est un bon départ. Un panneau qui emploie ces dessins dans des calculs attend, lui, qu'on les connaisse. Ensuite, on ÉCRIT ce qu'on trouve : la valeur de chaque dessin, puis le résultat de chaque calcul, à côté de sa marque. Garder un nombre de tête pour s'en servir dix minutes plus tard, c'est la façon la plus sûre de se tromper. Enfin, on se CONTRÔLE avant d'avancer. Une seule valeur fausse au début fausse tout ce qui suit : si la dernière étape donne quelque chose d'impossible — un nombre qui n'est dans aucune case, un mot qui ne veut rien dire —, on ne recommence pas tout, on remonte le fil et l'on refait le calcul qui a donné cette lettre-là."
    },
    'num.logique.enigme-feuille': {
        label: 'Résoudre une énigme sur une feuille',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME, N.QUATRIEME, N.TROISIEME],
        prereqs: [],
        descriptor: 'Chercher dans une image ce qui sert, faire un essai, garder une trace et vérifier.',
        lesson: "DEVANT UNE FEUILLE QUI NE DIT PAS TOUT, ON NE CHERCHE PAS LA RÉPONSE : on cherche ce qui se répète. Un signe qu'on voit deux fois, une couleur qu'on retrouve en bas de la page, un exemple déjà fait dans un coin : c'est presque toujours par là qu'on entre. Ensuite, on ÉCRIT sur la feuille. On entoure, on relie, on note un nombre à côté de son dessin ; une idée qu'on garde de tête se perd à la troisième. Puis on ESSAIE sur un seul morceau, le plus simple, avant de tout faire : si l'idée marche pour une lettre, elle marchera pour les autres ; si elle donne n'importe quoi, on n'a perdu qu'une minute. Enfin, on se sert de la réponse pour se contrôler. Un mot à trous qui commence bien, comme « T, R, A, … », dit qu'on est sur la bonne voie ; trois consonnes de suite disent qu'une étape est à relire."
    },
    'num.logique.logigramme': {
        label: 'Déduire dans un logigramme',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Croiser des indices dans une grille et n\'écrire que ce qui est certain.',
        lesson: 'Deux règles font tout, et il n\'y en a pas d\'autres. UNE VALEUR NE SERT QU\'UNE FOIS : dès qu\'une case est cochée, toute sa ligne et toute sa colonne se barrent. S\'IL NE RESTE QU\'UNE CASE non barrée dans une ligne, c\'est elle — même si aucun indice ne le dit. La troisième idée est celle qui fait la différence : quand deux cases parlent de la MÊME personne, tout ce qui vaut pour l\'une vaut pour l\'autre. « Celui qui a pris le chocolat a neuf ans » et « Léa a neuf ans » donnent ensemble « Léa a pris le chocolat », sans que personne l\'ait écrit. On ne devine jamais : si rien ne s\'impose, c\'est qu\'on n\'a pas encore relu le bon indice.'
    },
    'num.calc.doublements': {
        label: 'Doublements et puissances de deux',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Doubler mentalement, et reconna\u00eetre la suite 2, 4, 8, 16, \u2026, 2048.',
        lesson: 'Doubler, c\'est ajouter le nombre \u00e0 lui-m\u00eame \u2014 et la suite des doublements va tr\u00e8s vite : 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048. Onze doublements suffisent pour passer de 2 \u00e0 plus de 2000. Pour doubler vite, d\u00e9compose : 128 + 128, c\'est 250 + 6 = 256. Ces nombres sont les PUISSANCES DE DEUX \u2014 tu les recroiseras partout, de l\'informatique aux tournois.'
    },
    'num.logique.carre-magique': {
        label: 'Carr\u00e9s magiques',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Compl\u00e9ter un carr\u00e9 dont toutes les lignes, colonnes et diagonales ont la m\u00eame somme.',
        lesson: 'Un carr\u00e9 magique se r\u00e9sout toujours par le M\u00caME raisonnement : cherche une ligne \u2014 rang\u00e9e, colonne ou diagonale \u2014 o\u00f9 il ne manque qu\'UNE case. Additionne ce que tu connais, soustrais de la somme magique : la case est trouv\u00e9e. Et chaque case \u00e9crite d\u00e9bloque de nouvelles lignes \u00e0 une seule case. Si aucune ligne n\'a un seul trou, c\'est que tu as rat\u00e9 une diagonale \u2014 elles comptent aussi.'
    },
    'num.logique.futoshiki': {
        label: 'Futoshiki (in\u00e9galit\u00e9s)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Compl\u00e9ter un carr\u00e9 latin en s\'appuyant sur des in\u00e9galit\u00e9s entre cases voisines.',
        lesson: 'Chaque chiffre appara\u00eet UNE fois par ligne et par colonne, et les signes < et > doivent \u00eatre respect\u00e9s. Le secret : un signe \u00c9LIMINE. La case du petit c\u00f4t\u00e9 ne peut jamais porter le plus grand chiffre, celle du grand c\u00f4t\u00e9 jamais le 1. Et les signes se PROPAGENT : dans une cha\u00eene a < b < c, la case a perd ses deux plus grands chiffres. Commence toujours par les bouts des cha\u00eenes de signes.'
    },
    'num.logique.slitherlink': {
        label: 'Slitherlink (la boucle unique)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Tracer une boucle unique sur un quadrillage, en respectant le nombre de c\u00f4t\u00e9s annonc\u00e9 par chaque chiffre.',
        lesson: 'Le Slitherlink se joue avec DEUX r\u00e8gles, jamais avec de la chance. Le chiffre : il dit combien des quatre c\u00f4t\u00e9s de sa case font partie de la boucle \u2014 un 0 les interdit tous les quatre, un 3 n\'en laisse qu\'un seul de libre. Le point : la boucle ne s\'arr\u00eate jamais, donc chaque point du quadrillage porte deux segments ou aucun \u2014 jamais un seul, jamais trois. Barre d\'une croix tout c\u00f4t\u00e9 dont tu es s\u00fbr : une croix te fait avancer autant qu\'un trait. Et si tracer un segment refermait une petite boucle alors qu\'il reste du chemin ailleurs, c\'est qu\'il est impossible : la solution n\'en fait qu\'UNE.'
    },
    'geo.aires.tangram': {
        label: 'Tangram (aires et recomposition)',
        chemin: [D.GRANDEURS, SD.PERIMETRE_AIRE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Comparer des aires en recomposant une figure avec les sept pi\u00e8ces du tangram.',
        lesson: 'Le tangram apprend une chose que le dessin cache : L\'AIRE NE SE LIT PAS \u00c0 LA FORME. Le carr\u00e9 et le triangle moyen n\'ont rien en commun \u00e0 l\'\u0153il, et pourtant ils couvrent exactement la m\u00eame surface \u2014 un huiti\u00e8me de la figure chacun. Retiens les parts : un grand triangle vaut 1/4, le triangle moyen, le carr\u00e9 et le parall\u00e9logramme valent 1/8, un petit triangle vaut 1/16. Il faut donc quatre petits triangles pour recouvrir un grand, et les deux grands \u00e0 eux seuls font la moiti\u00e9 de la figure. Quand une pi\u00e8ce ne rentre pas, elle est presque toujours mal TOURN\u00c9E ; et le parall\u00e9logramme est la seule pi\u00e8ce qu\'il faut parfois retourner, parce que son image dans un miroir ne se superpose pas \u00e0 lui.'
    },
    'mes.aire.proportion': {
        label: 'Proportions d\'aire et pourcentages',
        chemin: [D.GRANDEURS, SD.PERIMETRE_AIRE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Lire et estimer une part d\'aire exprim\u00e9e en pourcentage.',
        lesson: 'Un pourcentage d\'aire, c\'est une PART : 75 %, c\'est trois quarts du terrain. Pour estimer, d\u00e9coupe en morceaux simples \u2014 la moiti\u00e9 fait 50 %, le quart 25 %, le dixi\u00e8me 10 % \u2014 et additionne. Et retiens ce que montre le jeu : couper en deux CE QUI RESTE rapporte de moins en moins. Passer de 50 % \u00e0 75 %, c\'est reconqu\u00e9rir la moiti\u00e9 du reste ; de 75 % \u00e0 87 %, encore la moiti\u00e9 du reste \u2014 chaque pas vaut moiti\u00e9 moins.'
    },
    'num.conversion': {
        label: 'Convertir avec le tableau',
        chemin: [D.GRANDEURS, SD.PERIMETRE_AIRE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Passer d\'une unit\u00e9 \u00e0 une autre en lisant le m\u00eame nombre dans une autre colonne.',
        lesson: 'Convertir n\'est pas multiplier par une puissance de dix apprise par c\u0153ur : c\'est LIRE LE M\u00caME NOMBRE dans une autre colonne. Trois gestes, toujours les m\u00eames. UN : le chiffre des unit\u00e9s va dans la colonne de SON unit\u00e9 \u2014 3,45 m, le 3 sous les m\u00e8tres, et le reste suit. DEUX : la virgule se pose juste apr\u00e8s la colonne de l\'unit\u00e9 demand\u00e9e, jamais ailleurs. TROIS : toute case vide ENTRE les chiffres et la virgule prend un z\u00e9ro \u2014 c\'est le 0,00 de 0,00345 km, et un seul oubli fait perdre un facteur dix. V\u00e9rifie toujours le sens : vers une plus petite unit\u00e9, le nombre grandit.'
    },
    // CHERCHER LE CALCUL QUI VAUT UN NOMBRE, c'est l'inverse du geste
    // habituel : on ne part plus de l'opération pour trouver le résultat, on
    // part du résultat et l'on balaie les opérations. Un élève qui sait ses
    // tables « dans le sens de la récitation » et pas dans l'autre butera ici,
    // et c'est précisément ce qu'on veut voir.
    'num.calc.recherche': {
        label: 'Chercher le calcul qui vaut un nombre',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Parmi plusieurs calculs, reconnaître celui dont le résultat est un nombre donné.',
        lesson: 'Trouver « le calcul qui vaut 12 » ne se fait pas en calculant les vingt calculs un par un jusqu\'à tomber dessus. On lit d\'abord le nombre cherché et on se demande ce qu\'il peut ÊTRE : 12, c\'est 2 × 6, 3 × 4, 10 + 2, le double de 6, la moitié de 24. Ces écritures-là viennent en tête d\'un coup quand on connaît ses tables dans les deux sens. Ensuite seulement on balaie les calculs proposés, et l\'on saute d\'un coup d\'œil tous ceux qui sont manifestement trop grands ou trop petits — un ordre de grandeur suffit à éliminer, sans calculer.'
    },
    'num.calc.tri': {
        label: 'Trier des r\u00e9sultats selon une r\u00e8gle',
        chemin: [D.NUMERIQUE, SD.CALCUL_MENTAL],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Calculer puis d\u00e9cider si le r\u00e9sultat v\u00e9rifie une r\u00e8gle : parit\u00e9, multiple, comparaison.',
        lesson: 'Trier demande DEUX gestes, pas un : d\'abord calculer, ensuite comparer \u00e0 la r\u00e8gle. Le pi\u00e8ge est d\'oublier le second \u2014 on calcule 6 \u00d7 4 = 24, on est content, et on oublie de se demander si 24 est un multiple de 5. Les r\u00e8gles utiles se reconnaissent vite : un nombre est PAIR si son chiffre des unit\u00e9s est 0, 2, 4, 6 ou 8 ; multiple de 5 s\'il finit par 0 ou 5 ; multiple de 3 si la somme de ses chiffres l\'est. Ces raccourcis \u00e9vitent de refaire la division \u00e0 chaque fois.'
    },
    'num.logique.dominos': {
        label: 'Enchaîner des dominos mathématiques',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Poser bout à bout des pièces où chaque question touche sa réponse.',
        lesson: 'Une pièce de dominos porte DEUX MOITIÉS, et elles ne disent pas la même chose : à droite une question, à gauche la réponse d\'une AUTRE question. On ne cherche donc jamais au hasard. On lit le bout ouvert de la chaîne — c\'est une question —, on la calcule dans sa tête, et on cherche ce résultat À GAUCHE d\'une pièce de la réserve. Il n\'y en a qu\'une : deux questions n\'ont jamais la même réponse dans un jeu de dominos bien fait. Et c\'est ce qui rend le jeu auto-correctif — si la dernière pièce porte ARRIVÉE et qu\'il ne reste rien en main, tout est juste, sans que personne ait à le vérifier. Quand on bloque, ce n\'est pas la bonne pièce qu\'il faut chercher : c\'est le calcul du bout ouvert qu\'il faut refaire.'
    },
    'num.logique.demineur': {
        label: 'Déduction certaine (démineur)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Conclure à coup sûr à partir de nombres qui comptent : savoir quand on sait, et quand on devine.',
        lesson: 'Chaque chiffre est une petite équation : il annonce combien de mines se cachent parmi ses huit voisines. Deux cas suffisent à tout démarrer. Si les drapeaux déjà posés atteignent le chiffre, toutes ses autres voisines sont sûres. S\'il reste autant de cases cachées que de mines à trouver, ce sont toutes des mines. Le troisième cas est le plus puissant : quand les cases d\'un chiffre sont toutes comprises dans celles d\'un autre, on soustrait — 2 mines ici, 1 déjà comptée là, il en reste 1 pour la différence.'
    },
    'num.logique.colorier': {
        label: 'Colorier par les nombres',
        // Rangée avec le démineur : c'est la même compétence, et elle n'a pas
        // d'autre nom que celui-là — conclure à coup sûr, et savoir qu'on le
        // fait à coup sûr. Ce qui change est la forme du renseignement : un
        // compte de voisines là-bas, une longueur de bloc ici.
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Déduire des cases certaines à partir de longueurs de blocs, sans jamais deviner.',
        lesson: 'Les nombres d\'une ligne donnent la longueur de ses BLOCS coloriés, dans l\'ordre, séparés d\'au moins une case blanche. On ne devine jamais : on cherche ce qui est CERTAIN. LE RECOUVREMENT EST LA TECHNIQUE DE DÉPART, et c\'est un calcul. Un bloc large ne peut pas beaucoup bouger : dans une ligne de 5, un bloc de 4 ne peut se poser que de deux façons, et les deux couvrent les mêmes 3 cases du milieu. La formule tient en une ligne : bloc + bloc − largeur. Un 4 sur 5 donne 3 cases sûres, un 3 sur 5 en donne 1, un 2 sur 5 n\'en donne aucune — il faudra croiser avec une colonne. DEUX AUTRES CAS SE VOIENT D\'UN COUP : si la somme des blocs vaut la largeur, la ligne est pleine ; si l\'indice est 0, elle est vide, et c\'est souvent le renseignement le plus utile de la grille. BARRE CE QUE TU SAIS BLANC. Une croix n\'est pas une décoration : elle interdit des placements, donc elle fait avancer la déduction exactement comme une case coloriée. Un joueur qui ne barre pas refait dix fois le même raisonnement. ET QUAND ÇA COINCE, on croise : une ligne à moitié faite renseigne les colonnes qu\'elle traverse, et celles-ci renseignent les autres lignes.'
    },
    'geo.para-perp': {
        label: 'Parallèles et perpendiculaires (rédiger)',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Justifier par écrit qu\'une droite est perpendiculaire à une autre, en citant la propriété du cours.',
        lesson: 'Une justification a trois lignes, toujours les mêmes. JE SAIS QUE : les données lues sur la figure. OR : la propriété du cours, écrite EN ENTIER — c\'est elle qui autorise le pas suivant, et une propriété à moitié citée n\'autorise rien. DONC : la conclusion, qui ne dit rien de plus que ce que la propriété permet. Ici : si deux droites sont parallèles, toute perpendiculaire à l\'une est perpendiculaire à l\'autre.'
    },
    'mes.vitesse': {
        label: 'Temps, distance, vitesse',
        chemin: [D.GRANDEURS, SD.DUREES],
        niveaux: [N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: [],
        descriptor: 'Calculer une distance, une vitesse ou une dur\u00e9e \u00e0 partir de d = v \u00d7 t.',
        lesson: 'UNE seule formule suffit : d = v \u00d7 t \u2014 la distance, c\'est la vitesse multipli\u00e9e par le temps. Les deux autres s\'en d\u00e9duisent en divisant : v = d \u00f7 t et t = d \u00f7 v. Devant un \u00e9nonc\u00e9, \u00e9cris la formule, entoure ce que tu connais, et la question te dit quoi calculer. LE PI\u00c8GE du chapitre : le temps se met en HEURES D\u00c9CIMALES \u2014 1 h 30 n\'est pas 1,3 h mais 1,5 h, et 15 minutes font 0,25 h. Enfin, v\u00e9rifie l\'ordre de grandeur : un cycliste ne roule pas \u00e0 200 km/h.'
    },
    'geo.thales': {
        label: 'Le th\u00e9or\u00e8me de Thal\u00e8s',
        chemin: [D.GEOMETRIQUE, SD.PERIMETRE_AIRE],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: [],
        descriptor: 'Reconna\u00eetre une configuration de Thal\u00e8s, \u00e9crire l\'\u00e9galit\u00e9 des rapports, calculer une longueur, et d\u00e9montrer un parall\u00e9lisme par la r\u00e9ciproque.',
        lesson: "LE TH\u00c9OR\u00c8ME TIENT EN UNE PHRASE : deux droites s\u00e9cantes en A, coup\u00e9es par deux parall\u00e8les, donnent TROIS rapports \u00e9gaux \u2014 AD/AC = AE/AB = DE/BC. Il y a deux figures et un seul th\u00e9or\u00e8me : les TRIANGLES EMBO\u00ceT\u00c9S, o\u00f9 le petit triangle est dans le grand, et le PAPILLON, o\u00f9 le point A est entre les deux parall\u00e8les et o\u00f9 les triangles se font face. Un seul signe les s\u00e9pare, l'\u00e9galit\u00e9 s'\u00e9crit pareil. LA FAUTE ORDINAIRE N'EST PAS UN CALCUL, C'EST UN APPARIEMENT : on \u00e9crit AD/DC au lieu de AD/AC, c'est-\u00e0-dire le petit morceau sur le RESTE au lieu du TOUT. Le produit en croix qui suit tombe alors parfaitement juste sur une \u00e9galit\u00e9 fausse, et rien ne pr\u00e9vient. Chaque petit segment se compare au segment ENTIER qui le contient, et les trois rapports vont tous dans le m\u00eame sens. LA R\u00c9CIPROQUE EST UNE AUTRE QUESTION. Le th\u00e9or\u00e8me part de \u00ab les droites sont parall\u00e8les \u00bb pour donner des longueurs ; la r\u00e9ciproque part des longueurs pour D\u00c9MONTRER le parall\u00e9lisme. On compare alors AD/AC et AE/AB \u2014 et l'on compare des FRACTIONS, par produit en croix : 1/3 n'est pas 0,33, et une valeur arrondie d\u00e9clarerait parall\u00e8le ce qui ne l'est pas."
    },
    'geo.pythagore': {
        label: 'Théorème de Pythagore',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: [],
        descriptor: 'Identifier l\'hypoténuse, écrire l\'égalité de Pythagore et calculer une longueur dans un triangle rectangle.',
        lesson: 'Tout commence par l\'ANGLE DROIT : le côté d\'en face est l\'hypoténuse, toujours le plus long. Le théorème dit une seule chose : son carré vaut la somme des carrés des deux autres côtés. Pour CALCULER, deux cas et pas trois : on cherche l\'hypoténuse, on ADDITIONNE les deux carrés ; on cherche un côté de l\'angle droit, on SOUSTRAIT du carré de l\'hypoténuse. Et la dernière ligne est celle qu\'on oublie : le calcul donne un CARRÉ, il faut la racine carrée pour revenir à la longueur. Un résultat de 100 n\'est pas une longueur de 100 cm — c\'est 10 cm.'
    },
    'geo.trigo.cotes': {
        label: 'Repérer les côtés d\'un triangle rectangle',
        // Rangé avec Pythagore : c'est la même figure, et la même première
        // lecture — l'angle droit, puis le côté d'en face. Ce qui change, c'est
        // qu'ici les deux autres côtés prennent un nom qui DÉPEND de l'angle
        // qu'on regarde, et c'est précisément là que tout se joue.
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['geo.pythagore'],
        descriptor: 'Nommer l\'hypoténuse, le côté opposé et le côté adjacent à un angle aigu donné, sur une figure quelconque.',
        lesson: 'AVANT TOUTE FORMULE, il faut savoir nommer. Trois côtés, trois noms, et un seul ordre pour les trouver. L\'HYPOTÉNUSE D\'ABORD : c\'est le côté en face de l\'ANGLE DROIT, le plus long, et surtout le seul qui ne change JAMAIS de nom — quel que soit l\'angle qu\'on considère, c\'est toujours le même. C\'est pour cela qu\'on la cherche en premier : c\'est le point d\'appui. LES DEUX AUTRES DÉPENDENT DE L\'ANGLE. On choisit un angle aigu — jamais l\'angle droit, la question n\'aurait pas de sens. Le CÔTÉ OPPOSÉ est celui qui ne le touche pas, celui d\'en face. Le CÔTÉ ADJACENT est celui qui le touche ET qui touche aussi l\'angle droit. LA FAUTE DU CHAPITRE EST LÀ : l\'hypoténuse touche l\'angle elle aussi, et « adjacent » veut dire « à côté de » — alors on la donne pour adjacente. Ce qui les sépare tient en un mot : l\'adjacent touche AUSSI l\'angle droit, l\'hypoténuse est en face de lui. Et changer d\'angle ÉCHANGE l\'opposé et l\'adjacent, sans toucher à l\'hypoténuse : c\'est la même figure, lue depuis l\'autre coin. DERNIER PIÈGE, celui des figures : « adjacent » n\'est pas « horizontal » et « opposé » n\'est pas « vertical ». Un triangle toujours dessiné dans le même sens fabrique cette règle fausse, qui s\'effondre au premier contrôle où la figure est penchée.'
    },
    // ── LA TRIGONOMÉTRIE QUI CALCULE ───────────────────────────────────
    //
    // RÉMY, 18 novembre : « tu as d'autres idées ? ». L'inventaire du programme
    // répondait : « Trigonométrie (3ème) — on nomme, on ne calcule pas ».
    //
    // TROIS COMPÉTENCES, ET NON UNE SEULE « trigonométrie ». Elles se ratent
    // pour trois raisons différentes, et c'est le bilan qui doit le dire :
    // choisir le mauvais RAPPORT, multiplier là où il fallait DIVISER, ou
    // rendre le rapport au lieu de l'ANGLE. Un bilan qui dit « trigonométrie :
    // non acquis » n'apprend rien à personne.
    'geo.trigo.choisir': {
        label: 'Choisir le bon rapport trigonométrique',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.TROISIEME],
        prereqs: ['geo.trigo.cotes'],
        descriptor: 'Dire lequel du cosinus, du sinus ou de la tangente relie le côté donné au côté cherché.',
        lesson: 'ON NE CHOISIT PAS LE RAPPORT AU HASARD NI PAR HABITUDE : on le lit sur les DEUX côtés en jeu. Celui qu\'on te donne, celui que tu cherches — et le rapport à écrire est celui qui porte ces deux-là, il n\'y en a qu\'un. CAH · SOH · TOA : Cosinus Adjacent Hypoténuse, Sinus Opposé Hypoténuse, Tangente Opposé Adjacent. L\'hypoténuse est au dénominateur des deux premiers et ABSENTE du troisième : dès que l\'hypoténuse n\'est pas dans l\'affaire, c\'est la tangente. Et le troisième côté, celui dont on ne parle pas, ne sert à RIEN — le chercher d\'abord est la perte de temps la plus fréquente du chapitre.'
    },
    'geo.trigo.longueur': {
        label: 'Calculer une longueur avec la trigonométrie',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.TROISIEME],
        prereqs: ['geo.trigo.choisir'],
        descriptor: 'Trouver la longueur d\'un côté d\'un triangle rectangle à partir d\'un angle et d\'un autre côté.',
        lesson: 'UNE FOIS LE RAPPORT ÉCRIT, TOUT SE JOUE SUR UNE PLACE : le côté cherché est-il EN HAUT ou EN BAS de la fraction ? En haut, on MULTIPLIE — cos(A) = AB/AC donne AB = AC × cos(A). En bas, on DIVISE — la même égalité donne AC = AB ÷ cos(A). C\'est la seule chose qui change, et c\'est la faute la plus coûteuse du chapitre : multiplier à la place de diviser donne un résultat PLUS PETIT que la donnée alors qu\'on cherchait l\'hypoténuse, qui est le plus grand côté. UN RÉSULTAT SE REGARDE AVANT D\'ÊTRE RECOPIÉ : l\'hypoténuse est toujours le plus long côté, et un côté de l\'angle droit est toujours plus court qu\'elle. ET LA MACHINE DOIT ÊTRE EN DEGRÉS : si cos(35) affiche −0,903 au lieu de 0,819, elle est en radians, et tout le reste du calcul est juste pour rien.'
    },
    'geo.trigo.angle': {
        label: 'Calculer un angle avec la trigonométrie',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.TROISIEME],
        prereqs: ['geo.trigo.choisir'],
        descriptor: 'Trouver la mesure d\'un angle aigu à partir de deux côtés d\'un triangle rectangle.',
        lesson: 'DEUX CÔTÉS DONNÉS, ET L\'ANGLE SE DÉDUIT. On écrit le rapport qui porte ces deux côtés — par exemple cos(A) = 4/7 —, on calcule le quotient, puis on demande à la machine QUEL ANGLE a ce cosinus-là : c\'est la touche « seconde » (ou « shift ») suivie de cos, qu\'on écrit cos⁻¹. LA FAUTE À NE PAS FAIRE est de recopier le quotient : 0,57 n\'est pas un angle, c\'est un cosinus. Un angle de triangle rectangle se lit entre 0 et 90 degrés, jamais 0,57. Et si la réponse tombe sur l\'autre angle aigu — le complémentaire —, c\'est qu\'on a regardé la figure depuis le mauvais sommet : l\'opposé et l\'adjacent s\'échangent quand on change d\'angle.'
    },
    'geo.figures.coder': {
        label: 'Coder un quadrilatère',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Écrire sur la figure, avec les marques d\'égalité et l\'angle droit, les propriétés d\'un carré, d\'un rectangle, d\'un losange ou d\'un parallélogramme.',
        lesson: 'Coder, c\'est ÉCRIRE ce que la figure a de vrai, avec deux signes seulement. Les MARQUES D\'ÉGALITÉ — un trait, deux traits, trois traits — se posent sur les segments de même longueur : mêmes marques, mêmes longueurs, et des marques différentes annoncent des longueurs différentes. Le PETIT CARRÉ se pose là où l\'angle est droit, et nulle part ailleurs. Les quatre quadrilatères se distinguent alors d\'un coup d\'œil. Le CARRÉ a tout : quatre côtés égaux, quatre angles droits, des diagonales égales, perpendiculaires, qui se coupent en leur milieu. Le RECTANGLE garde les angles droits et les diagonales égales, mais ses côtés vont deux par deux. Le LOSANGE garde les quatre côtés égaux et les diagonales perpendiculaires, mais ses angles ne sont plus droits et ses diagonales n\'ont plus la même longueur. Le PARALLÉLOGRAMME ne garde que le minimum : côtés opposés égaux, diagonales qui se coupent en leur milieu. Dans les quatre, cette dernière propriété est là — c\'est la famille commune.'
    },
    // LES TRIANGLES PARTICULIERS, DANS LES DEUX SENS (remarque 238). Rémy : « on
    // n'a pas d'exercice de codage de triangle particulier ou réciproquement
    // si ? » — et le codage ne parlait que des quadrilatères.
    'geo.triangles.coder': {
        label: 'Coder un triangle particulier',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Poser sur un triangle isocèle, équilatéral, rectangle ou rectangle isocèle les marques d\'égalité et l\'angle droit qui disent sa nature.',
        lesson: 'ISOCÈLE EN A : les deux côtés qui partent de A, [AB] et [AC], ont la même longueur — même marque sur eux deux ; la base [BC] reste nue, elle n\'est égale à aucun autre côté. ÉQUILATÉRAL : les trois côtés ont la même longueur, une seule marque sur les trois. RECTANGLE EN A : le petit carré en A, et aucune marque d\'égalité. RECTANGLE ISOCÈLE EN A : le petit carré en A ET la même marque sur [AB] et [AC]. On ne code que ce qu\'on affirme : une marque seule ne dit rien.'
    },
    'geo.triangles.reconnaitre': {
        label: 'Reconnaître un triangle à son codage',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: ['geo.codage.lire'],
        descriptor: 'Dire la nature la plus précise d\'un triangle codé, en ne lisant que son codage.',
        lesson: 'On ne lit QUE le codage. Deux côtés de même marque : isocèle, au sommet d\'où ils partent. Trois : équilatéral. Un petit carré : rectangle, au sommet où il est posé. Un petit carré ET deux côtés de même marque : rectangle isocèle — c\'est le nom le plus précis, « isocèle » seul en dit moins. Rien de codé : quelconque, même si un angle A L\'AIR droit.'
    },
    // ÉCRIRE le programme, et non l'EXÉCUTER. C'est le geste inverse de
    // « geo.construire.instruments » — là on suit une consigne, ici on la
    // rédige — et il est nettement plus exigeant : il faut nommer les objets
    // ([AB] le segment, (AB) la droite) et les ORDONNER, puisqu'on ne trace pas
    // un milieu avant le segment qui le porte.
    //
    // À ne pas confondre avec « geo.figure.programme », qui est le Chat
    // Géomètre : celui-là décrit une figure par des AVANCES et des ROTATIONS,
    // c'est la tortue et l'angle qui referme. Ici on parle de constructions à la
    // règle et au compas, et le vocabulaire n'est pas le même.
    'geo.construction.programme': {
        label: 'Écrire un programme de construction',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['geo.notation.ecrire'],
        descriptor: 'Rédiger la suite d\'instructions qui construit une figure donnée, en nommant correctement points, segments, droites et cercles.',
        lesson: 'Un programme de construction se lit comme une recette : chaque ligne trace UN objet, et l\'ordre compte. DEUX RÈGLES SUFFISENT. La NOTATION d\'abord : [AB] est le segment, (AB) la droite qui le prolonge des deux côtés, AB la longueur — trois choses différentes que trois écritures distinguent. L\'ORDRE ensuite : on ne peut nommer que ce qui existe déjà. Le milieu de [AB] suppose A et B ; le point d\'intersection de deux cercles suppose les deux cercles tracés. Écris donc les objets DONNÉS en premier, puis ce qui s\'en déduit. Et souviens-toi qu\'un cercle se donne par son CENTRE et par un point de son bord : « le cercle de centre A passant par B » n\'est pas « le cercle de centre B passant par A ». Enfin, plusieurs programmes différents construisent souvent la même figure : ce qui compte, c\'est le dessin obtenu.'
    },
    'geo.construire.instruments': {
        label: 'Construire aux instruments',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Construire à la règle, à l\'équerre et au compas : milieu, médiatrice, perpendiculaire, parallèle, cercle.',
        lesson: 'Chaque instrument sert à garder une chose fixe. Le COMPAS garde une distance : deux points tracés du même écartement sont à la même distance du centre — c\'est ce qui fait le cercle, et c\'est ce qui fait la médiatrice (deux points à égale distance de A et de B suffisent à la tenir). L\'ÉQUERRE garde l\'angle droit : un côté le long de la droite, on glisse jusqu\'au point, on trace le long de l\'autre. La RÈGLE ne mesure pas seulement, elle joint. Et la médiatrice de [AB], c\'est les deux à la fois : elle passe par le milieu de [AB] ET elle lui est perpendiculaire — les deux conditions, pas une seule.'
    },
    // --- Les transformations, aux carreaux ---------------------------------
    //
    // Quatre compétences distinctes, et non une seule « transformations » :
    // savoir tracer un symétrique par rapport à un axe ne donne pas le
    // demi-tour, et le quart de tour résiste encore quand les trois autres
    // sont acquises. Les séparer est ce qui permet au carnet de dire LAQUELLE
    // manque, et au plan de révision de ne retravailler que celle-là.
    'geo.transfo.axiale': {
        label: 'Tracer un symétrique par rapport à un axe',
        chemin: [D.GEOMETRIQUE, SD.TRANSFORMATIONS],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Tracer l\'image d\'une figure par une symétrie axiale, sur quadrillage.',
        lesson: 'Le miroir. On travaille CASE PAR CASE : pour chacune, on compte les carreaux qui la séparent de l\'axe, et on reporte le même nombre de l\'autre côté. Attention, le miroir INVERSE l\'ordre : la case la plus proche de l\'axe reste la plus proche, donc la figure se retourne. Un axe vertical échange la gauche et la droite sans rien changer aux lignes ; un axe horizontal échange le haut et le bas sans rien changer aux colonnes ; un axe à 45° échange la ligne et la colonne, donc ce qui était couché se retrouve debout.',
        // LE CROQUIS : un exemple FAIT, là où la leçon décrit. Rémy : « il faut
        // que tant que faire se peut que ce soit visuel pour les explications ».
        // L'image n'est pas écrite ici — elle est calculée par le code qui
        // corrige l'exercice (voir `croquisHtml` dans `ui/leconHtml.js`) : des
        // coordonnées recopiées à la main finiraient par contredire la
        // correction, et c'est la leçon qui aurait l'air d'avoir raison.
        croquis: {
            largeur: 9, hauteur: 7,
            depart: [[2, 3], [2, 4], [2, 5], [3, 5]],
            transfo: { genre: 'axiale', axe: { type: 'v', a: 5 } },
            repere: [2, 3],
            legende: 'La case marquée est à 3 carreaux de l\'axe : son image aussi, de l\'autre côté, sur la même ligne.'
        }
    },
    'geo.transfo.centrale': {
        label: 'Tracer un symétrique par rapport à un point',
        chemin: [D.GEOMETRIQUE, SD.TRANSFORMATIONS],
        niveaux: [N.CINQUIEME, N.QUATRIEME],
        prereqs: ['geo.transfo.axiale'],
        descriptor: 'Tracer l\'image d\'une figure par une symétrie centrale, sur quadrillage.',
        lesson: 'Le demi-tour. Chaque case part vers le centre O et continue de l\'autre côté, à la même distance : si une case est 3 carreaux à droite et 2 au-dessus de O, son image est 3 carreaux à gauche et 2 au-dessous. La figure se retrouve à l\'envers DANS LES DEUX SENS À LA FOIS — c\'est ce qui la distingue du miroir, qui n\'en retourne qu\'un. Autre nom du même geste : la rotation d\'un demi-tour.',
        croquis: {
            largeur: 9, hauteur: 7,
            depart: [[2, 3], [2, 4], [2, 5], [3, 5]],
            transfo: { genre: 'centrale', centre: { x: 5, y: 4 } },
            repere: [2, 3],
            legende: 'La case marquée est à 3 carreaux à gauche de O et 1 au-dessus ; son image est à 3 à droite et 1 au-dessous. Tout se retourne, dans les deux sens à la fois.'
        }
    },
    'geo.transfo.translation': {
        label: 'Tracer l\'image par une translation',
        chemin: [D.GEOMETRIQUE, SD.TRANSFORMATIONS],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['geo.transfo.axiale'],
        descriptor: 'Tracer l\'image d\'une figure par une translation, sur quadrillage.',
        lesson: 'Le glissement. TOUTES les cases font exactement le même déplacement — tant de carreaux horizontalement, tant verticalement — et la figure ne tourne pas et ne se retourne pas : elle garde son allure. Le plus sûr est de déplacer UNE case, puis de redessiner la figure autour d\'elle. C\'est la seule des quatre transformations qui ne change rien au sens de la figure.',
        croquis: {
            largeur: 9, hauteur: 7,
            depart: [[2, 3], [2, 4], [2, 5], [3, 5]],
            transfo: { genre: 'translation', vecteur: { x: 4, y: -1 } },
            repere: [2, 3],
            legende: 'La flèche part de la case marquée : 4 carreaux à droite et 1 vers le haut. Toutes les autres font exactement le même trajet.'
        }
    },
    'geo.transfo.rotation': {
        label: 'Tracer l\'image par un quart de tour',
        chemin: [D.GEOMETRIQUE, SD.TRANSFORMATIONS],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['geo.transfo.centrale'],
        descriptor: 'Tracer l\'image d\'une figure par une rotation d\'un quart de tour, sur quadrillage.',
        lesson: 'Le quart de tour fait BASCULER la figure : ce qui était couché se met debout. La règle qui ne trompe pas : repère une case par ses deux écarts au centre O — tant de carreaux en largeur, tant en hauteur — et après un quart de tour ces deux nombres S\'ÉCHANGENT, l\'un d\'eux changeant de signe selon le sens. Et n\'appelle jamais « rotation » un demi-tour : un demi-tour est une symétrie centrale, et les deux mots désignent le même geste.',
        croquis: {
            largeur: 9, hauteur: 7,
            depart: [[2, 3], [2, 4], [2, 5], [3, 5]],
            transfo: { genre: 'rotation', centre: { x: 5, y: 5 }, quarts: 1 },
            repere: [2, 3],
            legende: 'La case marquée est à 3 carreaux à gauche de O et 2 au-dessus ; son image est à 2 à droite et 3 au-dessus. Les deux nombres se sont échangés.'
        }
    },
    'geo.transfo.quart-tour': {
        label: 'Anticiper un quart de tour',
        chemin: [D.GEOMETRIQUE, SD.TRANSFORMATIONS],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Prévoir ce que devient une pièce après un quart de tour, et choisir le sens le plus court.',
        lesson: 'UN QUART DE TOUR FAIT BASCULER : ce qui partait vers le haut part vers la droite, '
            + 'la droite vers le bas, et ainsi de suite. Quatre quarts de tour ramènent toujours '
            + 'au point de départ — c\'est pourquoi trois quarts de tour dans un sens font exactement '
            + 'un seul quart de tour dans l\'autre, et c\'est le calcul qui fait gagner du temps. '
            + 'Attention aux pièces qui se ressemblent après rotation : un tuyau droit revient sur '
            + 'lui-même en un DEMI-tour, il n\'a donc que deux positions, pas quatre.'
    },
    // LE REBOND SUR UN MIROIR — Rémy : « j'aimerai bien un jeu dans ce style
    // avec des lasers et des miroirs ». Ce n'est pas la symétrie axiale du
    // programme, et cela ne prétend pas l'être : c'est le quart de tour, vu du
    // côté du DÉPLACEMENT plutôt que du côté de la figure. La composition de
    // deux rebonds est ce qui se travaille vraiment.
    'geo.transfo.reflexion': {
        label: 'Prévoir un rebond sur un miroir',
        chemin: [D.GEOMETRIQUE, SD.TRANSFORMATIONS],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Prévoir la direction d’un rayon après un miroir posé à 45°, et enchaîner les rebonds.',
        lesson: 'UN MIROIR À 45° FAIT FAIRE UN QUART DE TOUR. Le miroir « / » va du coin en bas '
            + 'à gauche au coin en haut à droite : ce qui allait vers la DROITE repart vers le '
            + 'HAUT, et ce qui allait vers le haut repart vers la droite. Le miroir « \\ » est '
            + 'l’autre diagonale, et échange la droite et le BAS. La difficulté n’est jamais un '
            + 'rebond, c’est d’en enchaîner deux ou trois : après le premier miroir, il faut '
            + 'raisonner sur la NOUVELLE direction, pas sur celle de départ. Et quand il y a '
            + 'plusieurs points à atteindre, l’ordre n’est pas au choix : un rayon ne revient '
            + 'jamais en arrière, donc la figure impose par lequel on commence. Le moyen sûr est '
            + 'de suivre le rayon du doigt, case après case.'
    },
    'geo.transfo.reconnaitre': {
        label: 'Reconnaître la transformation',
        chemin: [D.GEOMETRIQUE, SD.TRANSFORMATIONS],
        niveaux: [N.CINQUIEME, N.QUATRIEME, N.TROISIEME],
        prereqs: ['geo.transfo.axiale'],
        descriptor: 'Dire par quelle transformation une figure est l\'image d\'une autre, dans un pavage.',
        lesson: 'Trois questions, dans cet ordre, et la réponse tombe. UN : la figure a-t-elle gardé son sens, ou a-t-elle été RETOURNÉE ? Si elle est retournée, c\'est une symétrie axiale — c\'est la seule des quatre qui retourne. DEUX : sinon, est-elle restée DROITE, dans la même position ? Alors c\'est une translation. TROIS : sinon elle a tourné — d\'un demi-tour, et c\'est une symétrie centrale ; d\'un quart de tour, et c\'est une rotation. Pour vérifier qu\'une figure a été retournée, suis un détail asymétrique : s\'il passe de la gauche à la droite, il y a eu miroir.'
    },
    'voc.anagramme': {
        label: 'Retrouver un mot dont les lettres sont mélangées',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: [],
        descriptor: 'Reconna\u00eetre un mot sous un autre ordre de ses lettres, et suivre une cha\u00eene o\u00f9 chaque mot gagne une lettre.',
        lesson: "UN MOT N'EST PAS UNE IMAGE, C'EST UN ENSEMBLE DE LETTRES DANS UN ORDRE. Tant qu'on lit CODE de gauche \u00e0 droite, on ne voit pas qu'il contient d\u00e9j\u00e0 tout CORDE sauf le R. La m\u00e9thode qui d\u00e9bloque tout : \u00e9cris les lettres du mot connu EN D\u00c9SORDRE, par exemple par ordre alphab\u00e9tique \u2014 C D E O \u2014, ajoute la nouvelle, et relis l'ensemble comme un stock dans lequel piocher. On cherche alors un ARRANGEMENT, plus un mot. Et compte toujours les lettres avant d'\u00e9crire : si la ligne a cinq cases, un mot de quatre lettres est faux m\u00eame s'il colle \u00e0 la d\u00e9finition. C'est aussi de l\u00e0 que vient une question de math\u00e9matiques : combien de mots diff\u00e9rents peut-on \u00e9crire avec ces lettres ? Pour trois lettres toutes diff\u00e9rentes, il y en a 3 \u00d7 2 \u00d7 1 = 6."
    },
    'voc.mathematique': {
        label: 'Vocabulaire mathématique',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: [],
        descriptor: 'Reconnaître et savoir dire les mots du cours : hypoténuse, quotient, médiatrice, dénominateur.',
        lesson: 'Un mot de mathématiques désigne UNE chose précise, et cette précision est ce qui rend les énoncés lisibles. « Somme » n\'est pas « produit », « diviseur » n\'est pas « division », « médiatrice » n\'est pas « bissectrice ». La plupart des blocages en résolution de problème ne viennent pas du calcul mais d\'un mot de la question qu\'on n\'a pas su relier à ce qu\'on sait faire.'
    },
    'num.logique.hexagrille': {
        label: 'L\'hexagrille',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: [],
        descriptor: 'Placer les chiffres de 1 à 9 pour que chaque file atteigne la somme fléchée.',
        lesson: 'On ne devine jamais : on cherche une file où il ne manque QU\'UNE case, on additionne ce qu\'on y a déjà, et on soustrait de la somme visée. Les files courtes sont les plus bavardes — une somme de 3 sur deux cases, c\'est 1 et 2, et rien d\'autre.'
    },
    'num.logique.dichotomie': {
        label: 'Encadrer un nombre (dichotomie)',
        chemin: [D.NUMERIQUE, SD.LOGIQUE],
        niveaux: [N.CM2, N.SIXIEME],
        prereqs: [],
        descriptor: 'Trouver un nombre inconnu en resserrant un encadrement par essais « plus / moins ».',
        lesson: 'Propose toujours le MILIEU de la zone possible : chaque réponse « plus » ou « moins » élimine la moitié des nombres. Entre 1 et 100, sept essais suffisent toujours.'
    },
    'mes.heure.lire': {
        label: 'Lire l\'heure sur une pendule',
        chemin: [D.GRANDEURS, SD.DUREES],
        niveaux: [N.CM2, N.SIXIEME],
        prereqs: [],
        descriptor: 'Lire l\'heure sur un cadran à aiguilles, jusqu\'à la minute près, et en 24 heures.',
        lesson: 'Deux aiguilles, deux lectures. La PETITE donne les heures : quand elle est entre deux nombres, on garde le plus petit. La GRANDE donne les minutes : chaque nombre du cadran en vaut 5, donc sur le 7 il est 35 minutes. L\'après-midi, on ajoute 12 à ce que montre la pendule : 3 h devient 15 h.'
    },
    'mes.heure.placer': {
        label: 'Placer les aiguilles sur une heure donnée',
        chemin: [D.GRANDEURS, SD.DUREES],
        niveaux: [N.CM2, N.SIXIEME],
        prereqs: ['mes.heure.lire'],
        descriptor: 'Placer les deux aiguilles d\'une pendule sur une heure donnée, y compris en 24 heures.',
        lesson: 'On place d\'abord la GRANDE aiguille : les minutes divisées par 5 donnent le nombre visé (35 min → le 7). Puis la petite sur l\'heure. Elle ne reste pas pile sur le nombre : les minutes l\'entraînent vers le suivant, et c\'est ainsi qu\'une pendule fonctionne. Pour une heure de l\'après-midi, on retire 12 : 15 h se place comme 3 h.'
    },
    'mes.duree.calcul': {
        label: 'Calculer avec des durées',
        chemin: [D.GRANDEURS, SD.DUREES],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['mes.heure.lire'],
        descriptor: 'Additionner et soustraire des durées, et passer des minutes aux heures.',
        lesson: 'LA RETENUE NE VAUT PLUS DIX, ELLE VAUT SOIXANTE, et c\'est tout le chapitre. 1 h 45 + 2 h 30 : les heures font 3, les minutes font 75 — mais 75 minutes ne s\'écrivent pas. Ce sont 1 h 15, et cette heure-là se reporte : le résultat est 4 h 15. Dans l\'autre sens, on EMPRUNTE soixante minutes et non dix. Et pour passer de minutes à heures, on fait une division euclidienne par 60 : le quotient donne les heures, le reste donne les minutes. C\'est le seul endroit du programme où l\'on calcule dans une base qui n\'est pas dix — ce qu\'on y apprend resservira pour les angles.'
    },
    'num.relatifs.sens': {
        label: 'Comprendre un nombre relatif (position et déplacement)',
        chemin: [D.NUMERIQUE, SD.RELATIFS],
        niveaux: [N.CINQUIEME],
        prereqs: [],
        descriptor: 'Situer un nombre relatif sur une droite graduée et interpréter un déplacement vers le haut ou vers le bas.',
        lesson: 'Un nombre relatif dit d\'ABORD une position : le 0 n\'est pas le début de la droite, c\'est un repère au milieu. À gauche (ou en dessous), les nombres continuent : −1, −2, −3… Additionner, c\'est alors se DÉPLACER depuis sa position : +5, c\'est cinq crans vers le haut ; −5, cinq crans vers le bas. Le thermomètre et l\'ascenseur disent exactement la même chose.'
    },
    'num.relatifs.somme': {
        label: 'Additionner des nombres relatifs',
        chemin: [D.NUMERIQUE, SD.RELATIFS],
        niveaux: [N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.relatifs.sens'],
        descriptor: 'Calculer la somme de deux ou trois nombres relatifs, avec ou sans support.',
        lesson: 'La distance à zéro d\'un nombre s\'appelle aussi sa VALEUR ABSOLUE, et se note entre deux barres : |−5| = 5, |+5| = 5. Deux cas, et deux seulement. MÊME SIGNE : on ajoute les distances à zéro (les valeurs absolues) et on garde le signe — (−3) + (−4) = −7. SIGNES DIFFÉRENTS : on retire la plus petite distance à zéro de la plus grande, et on garde le signe du plus éloigné de zéro — (−7) + (+4) = −3, parce que 7 − 4 = 3 et que le 7 était négatif. Les pastilles expliquent pourquoi : une bleue et une rouge forment une paire qui vaut 0, et il ne reste que le surplus.'
    },
    'num.relatifs.produit': {
        label: 'Multiplier des nombres relatifs',
        chemin: [D.NUMERIQUE, SD.RELATIFS],
        niveaux: [N.QUATRIEME],
        prereqs: ['num.relatifs.somme'],
        descriptor: 'Calculer le produit de deux ou plusieurs nombres relatifs, et en donner le signe.',
        lesson: 'DEUX GESTES SÉPARÉS, et c\'est ce qui rend la chose simple. D\'ABORD LE SIGNE : on compte combien de facteurs sont négatifs. Un nombre PAIR de facteurs négatifs (0, 2, 4…) donne un produit POSITIF ; un nombre IMPAIR donne un produit négatif. ENSUITE LE NOMBRE : on multiplie les distances à zéro, sans plus s\'occuper des signes. (−3) × (−4) : deux facteurs négatifs, donc positif ; 3 × 4 = 12 ; le produit vaut +12. ATTENTION, CE N\'EST PAS LA RÈGLE DE L\'ADDITION : (−3) + (−4) = −7, mais (−3) × (−4) = +12. C\'est la faute la plus fréquente du chapitre, et elle vient de ce qu\'on applique une règle juste au mauvais endroit. Deux cas à part : un facteur nul rend tout le produit nul, et multiplier par −1 revient à prendre l\'opposé. Enfin (−4)² = +16 alors que −4² = −16 : la parenthèse dit lequel des deux nombres est élevé au carré.'
    },
    // LE QUOTIENT, une compétence à part du produit : la règle est la même,
    // mais l'écriture fractionnaire et la place du signe moins sont un
    // chapitre en soi. Rémy, 15 décembre : « les trous du collège ».
    'num.relatifs.quotient': {
        label: 'Diviser des nombres relatifs',
        chemin: [D.NUMERIQUE, SD.RELATIFS],
        niveaux: [N.QUATRIEME],
        prereqs: ['num.relatifs.produit'],
        descriptor: 'Calculer le quotient de deux relatifs, et reconnaître les écritures égales d\'une fraction négative.',
        lesson: 'La règle des signes de la division est celle du produit : deux signes pareils donnent '
            + 'un quotient positif, deux signes contraires un quotient négatif. D\'abord le signe, '
            + 'ensuite le nombre : (−24) ÷ 6 = −4. Dans une écriture fractionnaire, UN seul signe moins '
            + 'rend la fraction négative, où qu\'il soit : −3/4 = (−3)/4 = 3/(−4). Deux signes moins se '
            + 'compensent : (−3)/(−4) = 3/4.'
    },
    'num.litteral.reduire': {
        label: 'Simplifier et réduire une expression littérale',
        chemin: [D.NUMERIQUE, SD.LITTERAL],
        niveaux: [N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.mult.sens', 'num.add.entiers'],
        descriptor: 'Supprimer le signe × d\'une expression littérale, regrouper les facteurs et réduire une somme de termes.',
        lesson: 'TROIS GESTES DIFFÉRENTS, qu\'on confond tout le temps. 1. SIMPLIFIER L\'ÉCRITURE : devant une lettre, le signe × ne s\'écrit pas — 3 × x s\'écrit 3x, et le nombre se range DEVANT la lettre. Rien n\'est calculé, c\'est une convention. Le coefficient 1 ne s\'écrit pas non plus : 1 × x s\'écrit x. 2. REGROUPER DES FACTEURS : dans un produit, on peut changer l\'ordre, donc les nombres se MULTIPLIENT entre eux — 3 × x × 4 = 12x. 3. RÉDUIRE UNE SOMME : on regroupe ce qui porte la même lettre, et là on AJOUTE les coefficients — 2x + 3x = 5x. C\'est le contraire du geste précédent, et c\'est là qu\'on se trompe. DEUX PIÈGES À CONNAÎTRE : x + x = 2x (une somme) mais x × x = x² (un produit) ; et « 2x + 3 » ne se réduit PAS — un nombre de x et un nombre tout court ne vont pas dans le même sac.'
    },
    'num.litteral.puissances': {
        label: 'Réduire une expression avec des puissances',
        chemin: [D.NUMERIQUE, SD.LITTERAL],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['num.litteral.reduire'],
        descriptor: 'Écrire x × x sous la forme x², et réduire une somme dont les termes n\'ont pas tous le même degré.',
        lesson: 'UN EXPOSANT COMPTE LES FACTEURS. x × x s\'écrit x², x × x × x s\'écrit x³ : l\'exposant dit COMBIEN DE FOIS la lettre est facteur, rien d\'autre. ON NE REGROUPE QUE CE QUI A LE MÊME DEGRÉ. 2x² + 5x² = 7x² : même partie littérale, donc on additionne les nombres de devant — et l\'exposant NE BOUGE PAS. En revanche 3x² + 2x ne se réduit pas du tout : si x vaut 5, alors x vaut 5 et x² en vaut 25, ce ne sont pas les mêmes objets. Ajouter des x² et des x reviendrait à ajouter des mètres à des mètres carrés. LA MÉTHODE : un sac par degré. On range x³ avec x³, x² avec x², x avec x, les nombres tout seuls avec les nombres tout seuls ; on additionne DANS chaque sac, jamais entre deux sacs ; on écrit du plus haut degré au plus bas. Ainsi 3x² + 2x − 12x donne 3x² − 10x. DEUX PIÈGES. Le premier : tout mettre dans le même sac, et écrire 3x² + 2x = 5x². Le second : ajouter les exposants, et écrire x² + x² = x⁴. Les exposants s\'ajoutent quand on MULTIPLIE (x² × x² = x⁴), jamais quand on additionne — x² + x² = 2x².'
    },
    // LES VECTEURS DE SECONDE — Rémy, 6 décembre : « As tu fais des exercices
    // sur la relation de Chasles ? », puis les photos de son manuel (le pavage
    // de parallélogrammes de l'exercice 69). Deux compétences, et non une :
    // un élève peut très bien mettre deux flèches bout à bout et ne pas savoir
    // ce que fait un coefficient négatif — le bilan doit pouvoir le dire.
    'geo.vecteur.chasles': {
        label: 'La relation de Chasles',
        chemin: [D.GEOMETRIQUE, SD.VECTEURS],
        niveaux: [N.SECONDE],
        prereqs: ['geo.transfo.translation'],
        descriptor: 'Additionner et soustraire des vecteurs avec la relation de Chasles, en les mettant bout à bout.',
        lesson: 'UN VECTEUR EST UN DÉPLACEMENT, PAS UNE POSITION : une direction, un sens, une longueur. On peut donc le faire partir de n\'importe quel point sans le changer. LA RELATION DE CHASLES : AB + BC = AC. Quand un vecteur part du point où le précédent arrive, on les met bout à bout, et on ne garde que le premier point et le dernier — les lettres du milieu se touchent et disparaissent. LE PIÈGE : AB + CD n\'est PAS AD. Les lettres ne se touchent pas : il faut d\'abord déplacer CD pour qu\'il parte de B. SOUSTRAIRE, C\'EST AJOUTER L\'OPPOSÉ : − CD = DC, la même flèche dans l\'autre sens. Donc AB − CD = AB + DC.'
    },
    'geo.vecteur.multiple': {
        label: 'Multiplier un vecteur par un nombre',
        chemin: [D.GEOMETRIQUE, SD.VECTEURS],
        niveaux: [N.SECONDE],
        prereqs: ['geo.vecteur.chasles'],
        descriptor: 'Lire k × AB et une combinaison a × u + b × v sur une figure, coefficients négatifs et fractionnaires compris.',
        lesson: 'k × AB A LA MÊME DIRECTION QUE AB. Si k est positif, même sens ; si k est NÉGATIF, sens contraire — c\'est le signe qui retourne la flèche. La longueur est multipliée par la valeur de k sans son signe : 2/3 × AB, c\'est AB coupé en trois morceaux égaux, dont on prend deux. UNE COMBINAISON, comme 3 × AE + 2 × AB, se lit en deux temps : chaque morceau séparément, puis bout à bout depuis le point de départ — c\'est Chasles.'
    },
    'geo.angles.mesure': {
        label: 'Mesurer un angle au rapporteur',
        chemin: [D.GEOMETRIQUE, SD.ANGLES],
        niveaux: [N.SIXIEME],
        prereqs: [],
        descriptor: 'Mesurer un angle avec un rapporteur, au degré près.',
        lesson: 'Centre du rapporteur sur le sommet, zéro aligné sur un côté : l\'autre côté croise la graduation. Entre les deux échelles, choisis selon la nature de l\'angle — aigu (moins de 90°) ou obtus (plus de 90°).'
    },
    // ESTIMER VIENT AVANT MESURER, et n'a donc aucun prérequis. C'est
    // l'estimation qui rend la mesure VÉRIFIABLE : un élève qui sait qu'un
    // angle « fait dans les 60° » voit tout de suite qu'une lecture à 120° est
    // fausse — il a pris la mauvaise graduation du rapporteur. Sans repères,
    // il recopie ce qu'il lit et ne peut rien contrôler.
    'geo.angles.estimer': {
        label: 'Estimer la mesure d\'un angle à vue d\'œil',
        chemin: [D.GEOMETRIQUE, SD.ANGLES],
        niveaux: [N.SIXIEME],
        prereqs: [],
        descriptor: 'Donner à vue d\'œil la mesure d\'un angle, à quelques degrés près.',
        lesson: 'ON SE DONNE DES REPÈRES, ET L\'ON COMPARE. L\'angle droit en est un : c\'est le coin d\'une feuille, et il fait 90°. L\'angle plat en est un autre : les deux côtés sont alignés, et il fait 180°. Entre les deux, 45° est la moitié d\'un droit, 135° est un droit plus sa moitié. LA MÉTHODE TIENT EN DEUX TEMPS. D\'abord on situe : plus fermé qu\'un droit, ou plus ouvert ? Ensuite on affine : est-ce la moitié d\'un droit, le tiers, les deux tiers ? ET POUR LES ANGLES RENTRANTS — ceux qui dépassent 180° — on ne mesure pas l\'angle lui-même : on regarde CE QUI MANQUE pour faire un tour entier, et on le retire de 360. À quoi cela sert : quand on mesurera au rapporteur, l\'estimation dira si l\'on a lu la bonne graduation. Un angle qu\'on avait vu « dans les 60° » et qu\'on lit 120° n\'est pas un angle de 120° : c\'est une erreur de lecture.'
    },
    'geo.angles.construire': {
        label: 'Construire un angle au rapporteur',
        chemin: [D.GEOMETRIQUE, SD.ANGLES],
        niveaux: [N.SIXIEME],
        prereqs: ['geo.angles.mesure'],
        descriptor: 'Construire un angle de mesure donnée à l\'aide du rapporteur.',
        lesson: 'Centre sur le sommet, zéro sur le côté déjà tracé : repère la graduation voulue en partant de ce zéro, puis trace le second côté qui passe par elle.'
    },
    // LE THÉORÈME DE CINQUIÈME QUI MANQUAIT — Rémy, le 16 novembre : « tu me
    // fais […] la somme des angles d'un triangle ». Mesuré avant d'écrire :
    // ni compétence ni exercice. « La Valeur Manquante » traitait les cinq
    // autres relations, pas celle-là.
    //
    // UNE COMPÉTENCE À PART, et non une marche de plus sous les angles
    // remarquables : les cinq autres se LISENT sur la figure — deux droites
    // qui se croisent, une sécante — et celle-ci se DÉMONTRE. Un élève peut
    // très bien reconnaître des alternes-internes et ignorer que les trois
    // angles font 180° ; le bilan doit pouvoir le dire.
    'geo.triangle.somme': {
        label: 'La somme des angles d\'un triangle',
        chemin: [D.GEOMETRIQUE, SD.ANGLES],
        niveaux: [N.CINQUIEME, N.QUATRIEME],
        prereqs: ['geo.angles.mesure'],
        descriptor: 'Calculer le troisième angle d\'un triangle connaissant les deux autres.',
        lesson: 'Dans TOUT triangle, la somme des trois angles vaut 180° — quelle que soit sa '
            + 'forme, et c\'est bien ce qui rend le théorème utile. Connaissant deux angles, '
            + 'on retire leur somme à 180°. La faute la plus fréquente est de n\'en retirer '
            + 'qu\'un : les trois font 180° ENSEMBLE. Un cas se retient : dans un triangle '
            + 'rectangle, les deux angles aigus font 90° à eux deux.'
    },
    // L'INÉGALITÉ TRIANGULAIRE (5e). Rémy, 15 décembre : « les trous du
    // collège ». Elle se raisonne, elle ne se construit pas.
    // TROIS TROUS DE 3E, comblés le 15 décembre (Rémy : « les trous du collège »).
    'geo.homothetie': {
        label: 'L\'homothétie',
        chemin: [D.GEOMETRIQUE, SD.TRANSFORMATIONS],
        niveaux: [N.TROISIEME],
        prereqs: ['mes.agrandissement'],
        descriptor: 'Trouver l\'image d\'un point par une homothétie, retrouver son rapport, et connaître son effet sur les longueurs et les aires.',
        lesson: 'L\'image A\' de A par l\'homothétie de centre O et de rapport k vérifie : OA\' = k × OA, en partant de O. '
            + 'Si k est positif, A\' est du même côté de O que A ; si k est négatif, de l\'autre côté. Les longueurs '
            + 'sont multipliées par la distance à zéro de k, les aires par k².'
    },
    'geo.espace.sections': {
        label: 'Sections de solides',
        chemin: [D.GEOMETRIQUE, SD.ESPACE],
        niveaux: [N.TROISIEME],
        prereqs: ['geo.pythagore'],
        descriptor: 'Reconnaître la section d\'un solide par un plan, et en calculer les dimensions.',
        lesson: 'Coupée parallèlement à une face ou à une base, la section reproduit cette face : un rectangle pour un '
            + 'pavé, un disque pour un cylindre. Pour un cône ou une pyramide coupés parallèlement à la base, la section '
            + 'est une réduction de la base, de rapport « distance au sommet ÷ hauteur ». Toute section d\'une boule est '
            + 'un disque ; son rayon r vérifie r² = R² − d², où d est la distance du plan au centre.'
    },
    'geo.espace.sphere': {
        label: 'Se repérer sur une sphère',
        chemin: [D.GEOMETRIQUE, SD.ESPACE],
        niveaux: [N.TROISIEME],
        prereqs: [],
        descriptor: 'Utiliser la latitude et la longitude, et le vocabulaire du globe.',
        lesson: 'La latitude se compte en degrés depuis l\'équateur, vers le Nord ou le Sud (de 0° à 90°). La longitude '
            + 'se compte depuis le méridien de Greenwich, vers l\'Est ou l\'Ouest (de 0° à 180°). Un parallèle relie les '
            + 'points de même latitude ; un méridien va d\'un pôle à l\'autre et relie les points de même longitude.'
    },
    'geo.triangle.inegalite': {
        label: 'L\'inégalité triangulaire',
        chemin: [D.GEOMETRIQUE, SD.ANGLES],
        niveaux: [N.CINQUIEME, N.QUATRIEME],
        prereqs: [],
        descriptor: 'Savoir si trois longueurs permettent de construire un triangle.',
        lesson: 'Un triangle existe si son PLUS GRAND côté est plus petit que la somme des deux '
            + 'autres. Une seule comparaison suffit : les autres sont toujours vraies. Si le plus '
            + 'grand côté est ÉGAL à la somme, les trois points sont alignés et le triangle est '
            + 'aplati. S\'il est plus grand, les deux petits côtés ne se rejoignent pas.'
    },
    'geo.angles.relations': {
        label: 'Reconnaître et utiliser les angles remarquables',
        chemin: [D.GEOMETRIQUE, SD.ANGLES],
        niveaux: [N.CINQUIEME],
        prereqs: ['geo.angles.mesure'],
        descriptor: 'Nommer un couple d\'angles — opposés par le sommet, correspondants, '
            + 'alternes-internes, complémentaires, supplémentaires — et s\'en servir pour '
            + 'trouver une mesure sans rapporteur.',
        lesson: 'Deux droites qui se croisent font quatre angles : ceux qui se font face sont '
            + 'OPPOSÉS PAR LE SOMMET, et ils sont ÉGAUX ; deux voisins forment un angle plat, '
            + 'ils sont donc SUPPLÉMENTAIRES et leur somme vaut 180°. Deux angles qui forment '
            + 'ensemble un angle droit sont COMPLÉMENTAIRES : leur somme vaut 90°. Autour d\'un '
            + 'point, le tour complet vaut 360°. Enfin, quand une sécante coupe DEUX DROITES '
            + 'PARALLÈLES, les angles CORRESPONDANTS (même coin des deux croisements) sont '
            + 'égaux, et les ALTERNES-INTERNES (coins opposés, entre les deux parallèles) '
            + 'aussi. Toute la difficulté est de reconnaître la relation : le calcul, ensuite, '
            + 'n\'est qu\'une soustraction — et souvent même pas.'
    },
    'geo.figure.programme': {
        label: 'Construire une figure par un programme',
        chemin: [D.GEOMETRIQUE, SD.ANGLES],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['geo.angles.mesure'],
        descriptor: "Décrire une figure par une suite d'avances et de rotations, et trouver l'angle qui la referme.",
        lesson: "En faisant le tour complet d'une figure, on tourne en tout de 360°. Pour un polygone régulier à n côtés, on tourne n fois du même angle : chaque rotation vaut donc 360 ÷ n. Un carré, 360 ÷ 4 = 90° ; un triangle équilatéral, 360 ÷ 3 = 120° ; un hexagone, 360 ÷ 6 = 60°. Attention : c'est l'angle dont on TOURNE, pas l'angle intérieur de la figure."
    },
    'geo.espace.orientation': {
        label: 'Se représenter un solide dans l\'espace',
        chemin: [D.GEOMETRIQUE, SD.ESPACE],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Anticiper mentalement l\'effet d\'une rotation d\'un quart de tour sur un solide.',
        lesson: 'Un quart de tour = 90°. Avant d\'agir, imagine le mouvement dans ta tête : que devient la face de devant ? Quatre quarts de tour ramènent toujours le solide à sa position de départ.'
    },
    'geo.espace.denombrer': {
        label: 'Dénombrer sommets, arêtes et faces',
        chemin: [D.GEOMETRIQUE, SD.ESPACE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Compter les sommets, les arêtes et les faces d\'un solide dessiné en perspective cavalière.',
        lesson: "Sur une perspective cavalière, une partie du solide est DERRIÈRE : elle se dessine en pointillés. Celui qui compte seulement ce qu'il voit trouve toujours trop peu. Compte donc en marquant, une par une, sans oublier les pointillés. Et surtout, raisonne par familles plutôt que d'apprendre des nombres : un PRISME a deux bases identiques, donc 2 × n sommets, 3 × n arêtes (les n côtés du bas, les n du haut, les n montants) et n + 2 faces. Une PYRAMIDE a une base et un sommet, donc n + 1 sommets, 2 × n arêtes (les n côtés de la base, les n qui montent) et n + 1 faces. Enfin, une vérification vaut pour tous ces solides : sommets − arêtes + faces = 2. Si tu ne tombes pas sur 2, l'un des trois comptes est faux."
    },
    'geo.espace.nommer': {
        label: 'Reconnaître et nommer les solides',
        chemin: [D.GEOMETRIQUE, SD.ESPACE],
        niveaux: [N.SIXIEME, N.CINQUIEME, N.QUATRIEME, N.TROISIEME],
        prereqs: [],
        descriptor: 'Nommer un cube, un pavé droit, un prisme droit, une pyramide, un cylindre, un cône, une sphère ou une boule — sur un dessin, dans un objet, par ses propriétés.',
        lesson: "COMMENCE PAR LES BASES, c'est elles qui rangent les solides en familles. DEUX BASES identiques et parallèles : si ce sont des polygones, c'est un PRISME DROIT (ses autres faces sont des rectangles) ; si ce sont des disques, c'est un CYLINDRE. UNE SEULE BASE et un sommet : si la base est un polygone, c'est une PYRAMIDE (ses autres faces sont des triangles) ; si c'est un disque, c'est un CÔNE. Le PAVÉ DROIT est un prisme droit dont toutes les faces sont des rectangles, et le CUBE un pavé droit dont toutes les faces sont des carrés — comme le carré est un rectangle particulier. Enfin, la SPHÈRE et la BOULE sont la même paire que le cercle et le disque : la sphère est la surface seule (les points à exactement r du centre), la boule est la sphère et tout ce qu'elle contient (à r ou moins)."
    },
    'geo.espace.cubes': {
        label: 'Compter les cubes d\'un empilement',
        chemin: [D.GEOMETRIQUE, SD.ESPACE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'D\u00e9nombrer les cubes d\'un empilement dessin\u00e9 en perspective, y compris ceux qu\'on ne voit pas.',
        lesson: "UN DESSIN D'EMPILEMENT MENT TOUJOURS UN PEU : il montre les cubes de devant et cache ceux de derri\u00e8re et de dessous. Celui qui compte les faces trouve trop, celui qui compte les cubes visibles trouve trop peu. La m\u00e9thode qui ne trompe pas : compter COLONNE par colonne. Chaque case du sol porte une pile ; on lit la hauteur de chaque pile et on additionne. Deux raccourcis valent la peine. D'abord, si l'empilement est un PAV\u00c9 PLEIN, le compte est une multiplication : longueur \u00d7 profondeur \u00d7 hauteur \u2014 c'est exactement la formule du volume, rencontr\u00e9e ici pour de vrai. Ensuite, s'il ressemble \u00e0 un pav\u00e9 auquel il manque des cubes, on compte le pav\u00e9 entier et on retire ce qui manque : une soustraction est souvent plus s\u00fbre qu'une longue addition. Enfin, ne confonds jamais deux questions diff\u00e9rentes : le nombre de cubes qui TOUCHENT LE SOL est le nombre de cases occup\u00e9es de la base \u2014 une pile de quatre cubes n'en pose qu'un par terre."
    },
    'geo.espace.patron': {
        label: 'Patron du cube et faces opposées',
        chemin: [D.GEOMETRIQUE, SD.ESPACE],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['geo.espace.denombrer'],
        descriptor: 'Reconnaître si une figure de six carrés se plie en cube, et repérer les faces qui se feront face.',
        lesson: "UN PATRON NE SE RECONNAÎT PAS À L'ŒIL : il se plie. Il existe trente-cinq façons d'assembler six carrés bord à bord, et onze seulement se ferment en cube — rien dans l'allure d'une figure ne dit à quelle famille elle appartient. Le RECTANGLE 2 × 3 est la réponse que tout le monde donne, et c'est faux : plié, deux carrés retombent sur la même face du cube. La méthode qui ne trompe pas est de faire ROULER un cube en pensée sur la figure : on le pose sur un carré, on le bascule vers le carré voisin, et l'on note quelle face se retrouve dessous. Si deux carrés reçoivent la même face, le patron se recouvre ; si les six faces sont prises une seule fois, il se ferme. Les onze patrons se rangent en quatre familles selon leurs bandes : 1-4-1 (six patrons, une bande de quatre avec un carré de chaque côté, les plus faciles à voir), 2-3-1 (trois), 3-3 (un, deux bandes de trois décalées) et l'escalier 2-2-2 (un, le plus déroutant). Enfin, les FACES OPPOSÉES : sur une bande de quatre, un carré sur deux se fait face — la première et la troisième case, la deuxième et la quatrième. Deux carrés qui se touchent ne peuvent jamais être opposés, puisqu'ils partagent une arête une fois pliés."
    },
    'geo.espace.reperage': {
        label: 'Se repérer et tracer un chemin sur une grille',
        chemin: [D.GEOMETRIQUE, SD.ESPACE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Tracer des chemins sur un quadrillage sous une contrainte de non-croisement et de recouvrement complet.',
        lesson: "Relier deux points est facile ; les relier DE FAÇON QUE TOUS LES AUTRES PUISSENT ENCORE PASSER est un vrai raisonnement. Deux idées suffisent presque toujours. D'abord, les COINS : une case de coin n'a que deux voisines, donc le chemin qui y passe est pratiquement forcé — commence par là, et remonte le long des bords, qui n'ont que trois voisines. Ensuite, le chemin le plus COURT est rarement le bon : puisqu'aucune case ne doit rester vide, un chemin doit souvent faire un détour pour occuper une zone que personne d'autre n'atteindrait. Quand il te reste une case vide alors que tout est relié, ne recommence pas tout : cherche le chemin qui passe à côté d'elle et fais-lui faire le crochet."
    },
    'geo.espace.deplacement': {
        label: 'Suivre un déplacement sur un plan',
        chemin: [D.GEOMETRIQUE, SD.ESPACE],
        niveaux: [N.CM2, N.SIXIEME],
        prereqs: [],
        descriptor: 'Exécuter un itinéraire donné en gauche / droite / tout droit sur un plan fixe.',
        lesson: 'La gauche d\'un véhicule n\'est pas la gauche du plan : elle dépend du sens dans lequel il roule. Quand la voiture monte, sa gauche est bien à gauche de l\'écran ; quand elle descend, sa gauche est à DROITE de l\'écran. Avant de tourner, mets-toi à la place du conducteur : tourne la tête dans le sens de la voiture, puis choisis. Et « la deuxième à gauche » compte les RUES qui partent à gauche, pas les carrefours traversés.'
    },
    // LES PROBLÈMES. Une compétence par TYPE DE SITUATION, et non une seule
    // « résoudre un problème » : un élève peut être à l'aise sur les
    // compositions et perdu sur les comparaisons, et c'est exactement ce que
    // le bilan doit pouvoir dire au professeur.
    'num.probleme.composition': {
        label: 'Problème : réunir ou compléter',
        chemin: [D.NUMERIQUE, SD.PROBLEMES],
        niveaux: [N.CM2, N.SIXIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Trouver le tout à partir des parts, ou la part qui manque.',
        lesson: "Deux parts forment un tout. Si on connaît les deux parts, on ADDITIONNE pour trouver le tout. Si on connaît le tout et une part, on SOUSTRAIT pour trouver l'autre. Attention : « en tout » ne veut pas dire « additionne » — quand le total est déjà donné dans l'énoncé, c'est qu'on cherche une part. Fais le schéma en barres : le tout dessus, les parts dessous, et ce qu'on cherche saute aux yeux."
    },
    'num.probleme.transformation': {
        label: 'Problème : un changement d\'état',
        chemin: [D.NUMERIQUE, SD.PROBLEMES],
        niveaux: [N.CM2, N.SIXIEME],
        prereqs: ['num.probleme.composition'],
        descriptor: 'Trouver l\'état final, ou la transformation, quand une quantité augmente ou diminue.',
        lesson: "Il y a un état de départ, un changement, un état d'arrivée. Recevoir, gagner, ajouter : la quantité AUGMENTE. Dépenser, perdre, donner : elle DIMINUE. Si on cherche l'arrivée, on applique le changement au départ. Si on cherche le changement, on prend l'écart entre le départ et l'arrivée. Dessine une flèche entre deux cases : le sens de la flèche donne l'opération."
    },
    'num.probleme.comparaison': {
        label: 'Problème : comparer deux quantités',
        chemin: [D.NUMERIQUE, SD.PROBLEMES],
        niveaux: [N.CM2, N.SIXIEME],
        prereqs: ['num.probleme.composition'],
        descriptor: 'Trouver une quantité connaissant l\'autre et leur écart.',
        lesson: "« A a 6 de plus que B » ne veut PAS dire qu'il faut ajouter 6 à tout. Cela dit que la barre de A est plus longue que celle de B de 6 unités. Si on connaît A et qu'on cherche B, on ENLÈVE l'écart. Le mot « plus » est un piège : c'est le schéma qui décide, pas le mot. Dessine deux barres l'une sous l'autre, alignées à gauche."
    },
    'num.probleme.multiplication': {
        label: 'Problème : des groupes tous pareils',
        chemin: [D.NUMERIQUE, SD.PROBLEMES],
        niveaux: [N.CM2, N.SIXIEME],
        prereqs: ['num.mult.sens'],
        descriptor: 'Reconnaître une situation de groupes égaux et la traiter par une multiplication.',
        lesson: "Quand on a plusieurs groupes qui contiennent tous la MÊME chose, on multiplie : nombre de groupes × contenu d'un groupe. « 6 boîtes de 8 » ne fait pas 14 : cela fait 6 × 8 = 48. Dessine les boîtes, écris le même nombre dans chacune : on voit tout de suite qu'additionner les deux nombres n'a aucun sens."
    },
    'num.probleme.division': {
        label: 'Problème : partager ou grouper',
        chemin: [D.NUMERIQUE, SD.PROBLEMES],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.probleme.multiplication'],
        descriptor: 'Distinguer le partage (combien dans chaque part) du groupement (combien de parts), et gérer le reste.',
        lesson: "Deux questions différentes, la même division. PARTAGER : on connaît le nombre de parts, on cherche ce qu'il y a dans une part. GROUPER : on connaît le contenu d'un paquet, on cherche combien de paquets. Quand ça ne tombe pas juste, il RESTE quelque chose, et le reste est toujours plus petit que le paquet. Vérifie toujours : quotient × diviseur + reste = total."
    },
    // Le TABLEAU est un objet à part : on peut résoudre un problème de
    // proportionnalité en rédigeant, sans jamais avoir manipulé un tableau —
    // et réciproquement. D'où une compétence distincte.
    'num.proportion.tableau': {
        label: 'Compléter un tableau de proportionnalité',
        chemin: [D.NUMERIQUE, SD.PROBLEMES],
        niveaux: [N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.mult.sens'],
        descriptor: 'Trouver le coefficient de proportionnalité et compléter les cases manquantes, dans les deux sens.',
        lesson: "Dans un tableau de proportionnalité, on passe de la ligne du haut à la ligne du bas en MULTIPLIANT toujours par le même nombre : le coefficient. Pour le trouver, il faut une colonne complète, et on divise la valeur du bas par celle du haut. Ensuite on l'applique partout. Pour remonter du bas vers le haut, on divise par ce même coefficient. Le piège à éviter absolument : ajouter l'écart d'une colonne à l'autre. « 4 stylos coûtent 6 €, donc 5 stylos coûtent 7 € » est faux — 5 stylos coûtent 5 × 1,50 = 7,50 €. On multiplie, on n'ajoute jamais. Autre chemin toujours possible : passer par 1 (la valeur unitaire), puis multiplier."
    },
    // LES ÉCHELLES : un coefficient de proportionnalité, et une conversion.
    // Rémy, 15 décembre : « les trous du collège ».
    'mes.echelle': {
        label: 'Utiliser l\'échelle d\'un plan ou d\'une carte',
        chemin: [D.NUMERIQUE, SD.PROBLEMES],
        niveaux: [N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.proportion.tableau'],
        descriptor: 'Calculer une distance réelle ou une distance sur le plan, et retrouver une échelle.',
        lesson: 'Une échelle 1/25 000 veut dire : 1 cm sur la carte représente 25 000 cm dans la '
            + 'réalité. Pour une distance réelle on MULTIPLIE par 25 000, pour une distance sur la '
            + 'carte on DIVISE. Le piège est la conversion : on calcule en centimètres, puis on '
            + 'convertit (1 m = 100 cm, 1 km = 100 000 cm). Une échelle plus grande que 1, comme 5, '
            + 'veut dire que le dessin est 5 fois plus grand que l\'objet.'
    },
    // LES POURCENTAGES — trois compétences, parce que ce sont trois moments.
    //
    // Rémy : « calculer une réduction, calculer une augmentation, se rendre
    // compte que 120 % c'est multiplié par 1,20 ». Prendre un pourcentage,
    // reconnaître le coefficient et appliquer une variation ne se ratent pas
    // aux mêmes endroits : un élève peut calculer 20 % de 40 € sans savoir
    // qu'une baisse de 20 % se multiplie par 0,80, et l'inverse arrive aussi.
    // Une seule compétence aurait dit « pourcentages : à revoir », ce qui
    // n'aide personne à savoir quoi revoir.
    'num.pourcentage.part': {
        label: 'Prendre un pourcentage d\'une quantité',
        chemin: [D.NUMERIQUE, SD.PROBLEMES],
        niveaux: [N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.probleme.proportion'],
        descriptor: 'Calculer p % d\'un nombre.',
        lesson: 'Un pourcentage est une part sur 100. Prendre 25 % de 80, c\'est faire '
            + '80 × 25 ÷ 100 = 20. Les repères à connaître par cœur : 50 % c\'est la moitié, '
            + '25 % le quart, 10 % le dixième — et 10 %, il suffit de décaler la virgule.'
    },
    'num.pourcentage.coefficient': {
        label: 'Le coefficient multiplicateur',
        chemin: [D.NUMERIQUE, SD.PROBLEMES],
        niveaux: [N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.pourcentage.part'],
        descriptor: 'Traduire une hausse ou une baisse en une seule multiplication.',
        lesson: 'Le prix de départ, c\'est 100 %. Augmenter de 20 %, c\'est en avoir 120 %, '
            + 'donc multiplier par 1,20. Réduire de 20 %, c\'est n\'en garder que 80 %, donc '
            + 'multiplier par 0,80. L\'erreur la plus fréquente est de multiplier par 0,20 : '
            + 'cela ne garderait que ce qu\'on enlève.'
    },
    'num.pourcentage.variation': {
        label: 'Réduction, augmentation, TVA',
        chemin: [D.NUMERIQUE, SD.PROBLEMES],
        niveaux: [N.CINQUIEME, N.QUATRIEME],
        prereqs: ['num.pourcentage.coefficient'],
        descriptor: 'Calculer un prix soldé, un prix augmenté, un prix TTC.',
        lesson: 'Lis d\'abord ce qu\'on demande : ce qu\'on ENLÈVE, ou ce qu\'on PAIE ? '
            + 'C\'est là que se perdent la moitié des points. Pour ce qu\'on paie, un seul '
            + 'calcul suffit : × 0,70 pour −30 %, × 1,20 pour +20 %. La TVA s\'ajoute au prix '
            + 'hors taxes : 150 € HT avec 20 % de TVA font 150 × 1,20 = 180 € à payer.'
    },
    'num.probleme.proportion': {
        label: 'Problème : proportionnalité simple',
        chemin: [D.NUMERIQUE, SD.PROBLEMES],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.probleme.multiplication'],
        descriptor: 'Passer par la valeur unitaire pour changer de quantité.',
        lesson: "Si 4 stylos coûtent 6 €, on ne peut rien faire directement avec 7 stylos. On passe par UN stylo : 6 ÷ 4 = 1,50 €. Puis 1,50 × 7 = 10,50 €. C'est le « retour à l'unité », et il marche toujours. Range les données dans un tableau à deux lignes : la quantité au-dessus, le prix en dessous."
    },
    'num.probleme.fraction': {
        label: 'Problème : une fraction d\'une quantité',
        chemin: [D.NUMERIQUE, SD.PROBLEMES],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.frac.sens'],
        descriptor: 'Calculer les n/d d\'une quantité.',
        lesson: "Prendre les 3/4 de 20, c'est deux gestes dans cet ordre : on partage en 4 (20 ÷ 4 = 5), puis on en prend 3 (5 × 3 = 15). Le dénominateur dit en combien de parts on coupe, le numérateur dit combien on en garde. Dessine la barre coupée en 4 et colorie 3 morceaux."
    },
    'num.probleme.duree': {
        label: 'Problème : horaires et durées',
        chemin: [D.NUMERIQUE, SD.PROBLEMES],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.probleme.transformation'],
        descriptor: 'Calculer une heure de fin ou une durée, en base 60.',
        lesson: "Les heures ne se comptent pas comme les euros : une heure fait 60 minutes, pas 100. 14 h 40 + 30 min ne fait pas 14 h 70 mais 15 h 10. Le plus sûr est la ligne du temps : on part de l'heure de début et on avance par bonds ronds — d'abord jusqu'à l'heure pleine, puis les heures entières, puis les minutes qui restent."
    },
    'num.probleme.etapes': {
        label: 'Problème à deux étapes',
        chemin: [D.NUMERIQUE, SD.PROBLEMES],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.probleme.multiplication', 'num.probleme.composition'],
        descriptor: 'Fabriquer une donnée intermédiaire absente de l\'énoncé, puis conclure.',
        lesson: "Certains problèmes ne se résolvent pas d'un seul calcul : la donnée dont on a besoin n'est pas écrite, il faut la FABRIQUER. « 3 cahiers à 2 €, payés avec un billet de 10 € » : le prix total n'est nulle part, on le calcule d'abord (3 × 2 = 6 €), et seulement ensuite la monnaie (10 − 6 = 4 €). Écris toujours l'étape 1 avant de chercher la réponse."
    },
    // LE PROBLÈME DU BREVET : quatre questions sur une seule histoire, où le
    // résultat de l'une sert à la suivante, et où l'énoncé donne plus de
    // nombres qu'il n'en faut. Rémy a dit oui à cette piste le 24 décembre.
    'num.probleme.enchaine': {
        label: 'Problème à plusieurs questions',
        chemin: [D.NUMERIQUE, SD.PROBLEMES],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['num.probleme.etapes'],
        descriptor: 'Trier les données d\'un long énoncé et réinvestir un résultat déjà trouvé.',
        lesson: "Un long énoncé donne plus de nombres qu'il n'en faut. Lis d'abord la question, puis reviens chercher dans l'histoire ce qui lui sert, et seulement cela. Le résultat d'une question sert souvent à la suivante : garde-le sous les yeux, avec son unité. Et avant de valider, demande-toi si la réponse est possible : un pot de peinture ne se coupe pas, un arbre ne mesure pas 200 m."
    },
    'geo.espace.programme': {
        label: 'Exécuter un programme de déplacement',
        chemin: [D.GEOMETRIQUE, SD.ESPACE],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: ['geo.espace.deplacement'],
        descriptor: 'Dérouler pas à pas un programme de déplacement, boucle comprise, et dire où arrive le robot.',
        lesson: 'Exécuter un programme, c\'est faire UNE chose à la fois, dans l\'ordre, en sachant toujours où on en est. « Répéter 4 fois » ne recopie pas les blocs plus bas : quand on arrive au bout du corps de la boucle, on REMONTE au premier bloc de ce corps, et on recommence — jusqu\'à avoir fait les quatre tours. Compte les tours à voix haute. Et « tourner à gauche », c\'est la gauche du ROBOT : quand il descend l\'écran, sa gauche est à droite du dessin.'
    },
    // ── ALGORITHMIQUE ET PROGRAMMATION ────────────────────────────────────
    //
    // RÉMY, 18 novembre : « J'aimerai bien des exercices pour apprendre
    // python. L'idéal serait de faire des qcm et après que l'élève tape,
    // l'aider sur l'indentation. Être hyper hyper hyper progressif. »
    //
    // TROIS COMPÉTENCES, ET NON UNE SEULE « SAVOIR PROGRAMMER ». L'élève qui
    // bute n'a presque jamais un problème de « programmation » : il a un
    // problème précis, et les trois qui suivent sont celui-là. Un bilan qui
    // dirait « Python : 4/10 » n'apprendrait rien à Rémy ; « il lit bien les
    // programmes, il ne tient pas les variables » lui dit quoi faire lundi.
    'algo.python.lire': {
        label: 'Lire un programme Python',
        chemin: [D.DONNEES, SD.PROGRAMMATION],
        niveaux: [N.CINQUIEME, N.QUATRIEME, N.TROISIEME],
        prereqs: [],
        descriptor: 'Dire ce qu’affiche un programme de quelques lignes, en suivant les instructions dans l’ordre.',
        lesson: 'Un programme s’exécute ligne par ligne, de haut en bas. print(...) affiche ce qu’il y a dans ses parenthèses. Et les GUILLEMETS décident de tout : print("3 + 4") affiche 3 + 4 — le texte tel quel —, alors que print(3 + 4) affiche 7, parce que sans guillemets Python calcule.'
    },
    'algo.python.variable': {
        label: 'Suivre une variable Python',
        chemin: [D.DONNEES, SD.PROGRAMMATION],
        niveaux: [N.CINQUIEME, N.QUATRIEME, N.TROISIEME],
        prereqs: ['algo.python.lire'],
        descriptor: 'Savoir ce que contient chaque variable à chaque ligne, y compris après une saisie ou un remplacement.',
        lesson: 'Une variable est une boîte qui porte un nom. Le signe = RANGE une valeur dedans : a = 5 met 5 dans la boîte a. Une boîte ne garde qu’une chose à la fois, donc un second rangement EFFACE le premier : après a = 2 puis a = 5, la boîte contient 5. Et input() met dans la boîte ce que l’élève a tapé au clavier.'
    },
    'algo.python.bloc': {
        label: 'Lire l’indentation d’un programme',
        chemin: [D.DONNEES, SD.PROGRAMMATION],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['algo.python.lire'],
        descriptor: 'Dire quelles lignes sont DANS une boucle ou sous un « si », à partir de leur décalage.',
        lesson: 'En Python, le décalage n’est pas de la présentation : c’est le sens. Une ligne qui finit par « : » ouvre un bloc, et les lignes DÉCALÉES en dessous sont dans ce bloc — donc répétées par la boucle, ou exécutées seulement si le test est vrai. Une ligne revenue à gauche en est sortie. Deux programmes qui ont exactement les mêmes mots mais pas le même décalage ne font pas la même chose.'
    },
    'don.tableur.reperage': {
        label: 'Se repérer dans un tableur',
        chemin: [D.DONNEES, SD.TABLEUR],
        niveaux: [N.SIXIEME],
        prereqs: [],
        descriptor: 'Identifier une cellule (B3) et une plage de cellules (A1:B2) dans une feuille de calcul.',
        lesson: 'Une cellule se nomme colonne puis ligne : B3 = colonne B, ligne 3. Une plage se nomme par ses deux coins séparés par deux-points : A1:B2.'
    },
    'don.tableur.formules': {
        label: 'Écrire une formule de tableur',
        chemin: [D.DONNEES, SD.TABLEUR],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['don.tableur.reperage', 'num.add.entiers'],
        descriptor: 'Écrire une formule utilisant des références de cellules et les fonctions SOMME et MOYENNE.',
        lesson: 'Une formule commence par = et utilise les RÉFÉRENCES des cases : =A1+B1, =SOMME(A1:A4). Si une case change, le tableur recalcule tout seul — c\'est toute sa force.'
    },
    'don.tableau.croise': {
        label: 'Compléter un tableau à double entrée',
        chemin: [D.DONNEES, SD.TABLEUR],
        niveaux: [N.CM2, N.SIXIEME, N.CINQUIEME],
        prereqs: ['num.add.entiers', 'num.sub.entiers'],
        descriptor: 'Retrouver les valeurs manquantes d\'un tableau croisé en bouclant, une par une, les lignes et les colonnes où il ne manque qu\'une information.',
        lesson: 'Dans un tableau à double entrée, chaque ligne se termine par son total et chaque colonne aussi ; la case du coin porte le total général, et on l\'obtient aussi bien en additionnant la dernière colonne que la dernière ligne. Pour le compléter, on ne commence JAMAIS par la première case vide : on cherche la ligne ou la colonne où il ne manque qu\'UNE SEULE information. Si la case qui manque est un total, on additionne le reste de la ligne ; si elle est dans le corps du tableau, on part du total et on retire ce qui est déjà écrit. Le nombre qu\'on vient d\'écrire en ouvre alors d\'autres, et de proche en proche tout se remplit — sans jamais deviner. À la fin, on vérifie : la dernière ligne et la dernière colonne doivent toutes deux tomber sur le total général.'
    },
    // ── STATISTIQUES ET PROBABILITÉS ───────────────────────────────────────
    //
    // RÉMY, progression de quatrième : « Statistique (Médiane, moyenne,
    // étendue, fréquence: listes) » et « Probabilités ». Deux chapitres sans
    // une seule compétence déclarée jusqu'ici.
    //
    // QUATRE COMPÉTENCES POUR LES STATISTIQUES, ET NON UNE. Un élève qui
    // calcule très bien une moyenne et se trompe de médiane n'a pas « raté les
    // statistiques » : il a raté UNE chose, et c'est toujours la même — on ne
    // range pas la série avant de chercher le milieu. Un bilan qui dit
    // « statistiques : non acquis » ne lui apprend rien ; un bilan qui dit
    // « médiane : non acquis » lui dit quoi relire.
    'don.stat.lire': {
        label: 'Lire une série et son étendue',
        chemin: [D.DONNEES, SD.STATISTIQUES],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: [],
        descriptor: 'Compter l\'effectif d\'une valeur dans une série, et calculer l\'étendue.',
        lesson: 'L\'EFFECTIF d\'une valeur, c\'est le nombre de fois où elle apparaît. L\'ÉTENDUE, c\'est la plus grande valeur MOINS la plus petite : elle ne dit pas où sont les données, elle dit si elles sont serrées ou éparpillées. Deux classes peuvent avoir la même moyenne et des étendues très différentes — l\'une est régulière, l\'autre pas.'
    },
    'don.stat.moyenne': {
        label: 'Calculer une moyenne',
        chemin: [D.DONNEES, SD.STATISTIQUES],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['don.stat.lire'],
        descriptor: 'Calculer la moyenne d\'une série, et retrouver une valeur manquante quand la moyenne est donnée.',
        lesson: 'La moyenne, c\'est la somme de toutes les valeurs DIVISÉE PAR LEUR NOMBRE. On additionne tout, on divise par combien il y en a — et l\'on n\'oublie aucune valeur, pas même celles qui se répètent. Si la moyenne est donnée et qu\'une valeur manque, on fait le chemin à l\'envers : la somme vaut la moyenne MULTIPLIÉE par le nombre de valeurs, et l\'on retire ce qu\'on connaît déjà.'
    },
    'don.stat.mediane': {
        label: 'Déterminer une médiane',
        chemin: [D.DONNEES, SD.STATISTIQUES],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['don.stat.lire'],
        descriptor: 'Ranger une série puis en donner la médiane, série paire comprise.',
        lesson: 'ON RANGE D\'ABORD. La médiane de 7 ; 2 ; 9 vaut 7, pas 2 : c\'est la valeur du milieu de la série RANGÉE, et prendre le terme du milieu de la liste telle qu\'elle est écrite donne un nombre qui ne veut rien dire. ET SI LA SÉRIE A UN NOMBRE PAIR DE VALEURS, la médiane n\'est pas dans la série : il y a DEUX valeurs au milieu, et la médiane est leur moyenne — pour 10 ; 11 ; 12 ; 13, elle vaut 11,5.'
    },
    'don.stat.frequence': {
        label: 'Calculer une fréquence',
        chemin: [D.DONNEES, SD.STATISTIQUES],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['don.stat.lire'],
        descriptor: 'Donner la fréquence d\'une valeur, en pourcentage de l\'effectif total.',
        lesson: 'La fréquence répond à « quelle PART du total ? », pas à « combien ? ». Trois élèves sur douze, c\'est 3 ÷ 12 = 0,25, donc 25 %. L\'effectif dépend de la taille du groupe ; la fréquence, non — c\'est elle qui permet de comparer deux classes de tailles différentes.'
    },
    // ── LIRE UN DIAGRAMME ──────────────────────────────────────────────
    //
    // RÉMY, 18 novembre : « tu as d'autres idées ? ». L'inventaire du programme
    // répondait depuis le 16 : « Les diagrammes statistiques — rien. » Mesuré
    // de nouveau le 18 sur les 284 exercices : chercher « diagramme » ne
    // sortait RIEN.
    //
    // TROIS COMPÉTENCES, ET NON UNE SEULE « lire un diagramme ». Elles ne se
    // ratent pas pour la même raison : on rate un diagramme en bâtons sur la
    // GRADUATION de l'axe, un diagramme circulaire parce qu'on y cherche un
    // effectif qu'il ne donne pas, et le choix d'une représentation parce qu'on
    // ne sait pas ce que chacune MONTRE. Trois remèdes différents, donc trois
    // lignes différentes dans le bilan.
    'don.diagramme.lire': {
        label: 'Lire un diagramme en bâtons ou un histogramme',
        chemin: [D.DONNEES, SD.STATISTIQUES],
        niveaux: [N.SIXIEME, N.CINQUIEME, N.QUATRIEME, N.TROISIEME],
        prereqs: [],
        descriptor: 'Lire une valeur sur un diagramme en bâtons ou un histogramme, comparer deux colonnes, et calculer un total.',
        lesson: 'ON LIT D\'ABORD L\'AXE, PAS LA BARRE. Un axe gradué de 5 en 5 n\'a rien à voir avec un axe gradué de 1 en 1 : trois graduations y valent 15, pas 3 — et compter les traits au lieu de lire les nombres écrits est LA faute du chapitre. Quand le haut d\'une barre tombe ENTRE deux graduations, sa valeur est entre les deux nombres écrits, à la moitié si elle est au milieu. ET DANS UN HISTOGRAMME, LES BARRES SE TOUCHENT : l\'axe du bas est continu, chaque barre couvre un INTERVALLE — « de 150 à 160 cm » — et non une valeur unique.'
    },
    'don.diagramme.circulaire': {
        label: 'Lire un diagramme circulaire',
        chemin: [D.DONNEES, SD.STATISTIQUES],
        niveaux: [N.CINQUIEME, N.QUATRIEME, N.TROISIEME],
        prereqs: ['num.frac.sens'],
        descriptor: 'Reconnaître la part qu\'occupe un secteur, et passer d\'un pourcentage à un effectif quand le total est donné.',
        lesson: 'UN DISQUE NE DONNE JAMAIS UN EFFECTIF : il donne des PARTS. On y voit la moitié, le quart, le tiers — et pour savoir combien d\'élèves cela fait, il faut le TOTAL, qui est écrit dans l\'énoncé et nulle part sur le dessin. De 25 % à un nombre d\'élèves, le chemin est toujours le même : total × pourcentage ÷ 100. Et un pourcentage n\'est pas un nombre d\'élèves : répondre « 25 » quand on a lu « 25 % » revient à dire que la classe compte 25 élèves parce que le quart est colorié.'
    },
    'don.diagramme.choisir': {
        label: 'Choisir la représentation qui convient',
        chemin: [D.DONNEES, SD.STATISTIQUES],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['don.diagramme.lire'],
        descriptor: 'Dire quel diagramme convient à une situation : bâtons, circulaire, histogramme ou courbe.',
        lesson: 'TROIS QUESTIONS SUFFISENT. Compare-t-on des CATÉGORIES indépendantes — des sports, des couleurs, des jours ? Ce sont des bâtons, séparés les uns des autres. Partage-t-on un MÊME TOUT en parts — un budget, un effectif, une journée ? C\'est un disque. Groupe-t-on des mesures en CLASSES qui se suivent — des tailles, des durées, des masses ? C\'est un histogramme, dont les barres se touchent. Et si l\'on suit une grandeur DANS LE TEMPS, c\'est une courbe : on relie les points pour voir monter et descendre.'
    },
    'don.proba.vocabulaire': {
        label: 'Le vocabulaire des probabilités',
        chemin: [D.DONNEES, SD.PROBABILITES],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: [],
        descriptor: 'Dire si un événement est certain, impossible ou possible, et reconnaître ce qui peut être une probabilité.',
        lesson: 'Une probabilité se place entre 0 et 1, bornes comprises. 0, c\'est IMPOSSIBLE ; 1, c\'est CERTAIN ; entre les deux, c\'est possible, et plus le nombre est grand, plus l\'événement a de chances d\'arriver. Un nombre plus grand que 1 — ou négatif — n\'est donc JAMAIS une probabilité, quelle que soit la façon dont on l\'a obtenu : si le calcul en donne un, c\'est le calcul qui est faux.'
    },
    'don.proba.calculer': {
        label: 'Calculer une probabilité',
        chemin: [D.DONNEES, SD.PROBABILITES],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['don.proba.vocabulaire'],
        descriptor: 'Donner la probabilité d\'un événement dans une situation d\'équiprobabilité : dé, urne, roue.',
        lesson: 'Quand toutes les issues ont la même chance, la probabilité d\'un événement est le nombre de cas FAVORABLES divisé par le nombre de cas POSSIBLES. Sur un dé à six faces, obtenir un nombre pair, c\'est 3 cas favorables sur 6 possibles. Le dénominateur ne change pas : c\'est le nombre total d\'issues, et l\'on ne le recompte pas à chaque question.'
    },
    'don.proba.contraire': {
        label: 'L\'événement contraire',
        chemin: [D.DONNEES, SD.PROBABILITES],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['don.proba.calculer'],
        descriptor: 'Passer de la probabilité d\'un événement à celle de son contraire.',
        lesson: 'Un événement arrive, ou il n\'arrive pas : il n\'y a pas de troisième possibilité. Les deux probabilités font donc 1 à elles deux, et celle du contraire vaut 1 MOINS celle de l\'événement. C\'est souvent le chemin le plus court : « au moins une rouge » est long à compter, « aucune rouge » ne l\'est pas.'
    },
    'don.proba.deux-epreuves': {
        label: 'Deux épreuves : l\'arbre et le tableau',
        chemin: [D.DONNEES, SD.PROBABILITES],
        niveaux: [N.TROISIEME],
        prereqs: ['don.proba.calculer', 'don.proba.contraire'],
        descriptor: 'Calculer une probabilité dans une expérience à deux épreuves : deux dés, une pièce puis un dé, deux tirages avec ou sans remise.',
        lesson: 'Deux épreuves de suite se représentent par un ARBRE, ou par un tableau à double entrée. Le nombre d\'issues se MULTIPLIE : une pièce puis un dé, c\'est 2 × 6 = 12 issues, pas 2 + 6. Sur un chemin de l\'arbre, on multiplie les probabilités des branches : Pile puis un 6, c\'est 1/2 × 1/6 = 1/12. Sans remise, le sac a changé au second tirage. Et « au moins un » se calcule par le contraire : 1 − P(aucun).'
    },
    // PARALLÈLES, PERPENDICULAIRES, SÉCANTES. Rémy, 28 novembre : « On a fait
    // aucun exercice sur les parallèles et perpendiculaires. Je ne veux pas de
    // tracé. » Rangé avec le vocabulaire du cercle : c'est le même travail —
    // dire juste ce qu'on a sous les yeux, et l'écrire comme en mathématiques.
    'geo.droites.vocabulaire': {
        label: 'Parallèles, perpendiculaires, sécantes',
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Dire si deux droites sont parallèles, perpendiculaires ou sécantes, lire le codage, écrire // et ⊥, et nommer « la perpendiculaire à (d) passant par A ».',
        lesson: 'Deux droites qui se COUPENT sont SÉCANTES. Si elles se coupent à angle droit, elles sont PERPENDICULAIRES, et l\'on écrit (d) ⊥ (d\') : c\'est le mot le plus précis, et on le préfère. Deux droites qui ne se coupent JAMAIS, même prolongées, sont PARALLÈLES : (d) // (d\'). MAIS ON N\'AFFIRME QUE CE QUE LA FIGURE DIT : un angle droit seulement si un PETIT CARRÉ le code, des parallèles seulement si le quadrillage ou l\'énoncé le montrent. « Ça se voit » n\'est pas une preuve. Par un point A, il passe UNE SEULE perpendiculaire à (d), et une seule parallèle : c\'est pour cela qu\'on dit LA perpendiculaire à (d) passant par A. La MÉDIATRICE de [AB] est la perpendiculaire à [AB] qui passe par son milieu. Trois propriétés : deux droites perpendiculaires à une même droite sont parallèles ; deux droites parallèles à une même droite sont parallèles ; si deux droites sont parallèles, toute perpendiculaire à l\'une est perpendiculaire à l\'autre.'
    },
    'geo.cercle.vocabulaire': {
        label: 'Le vocabulaire du cercle',
        // Rangé avec la notation des segments et des droites : c'est le même
        // travail — dire juste le nom d'un objet qu'on a sous les yeux.
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.SIXIEME, N.CINQUIEME, N.QUATRIEME],
        prereqs: [],
        descriptor: 'Nommer le centre, un rayon, un diamètre, une corde, un arc — et distinguer le cercle du disque.',
        lesson: 'Le CERCLE est une LIGNE : tous ses points sont à la même distance du centre. Le DISQUE est la SURFACE pleine qu\'elle entoure ; c\'est la première confusion à lever. Un RAYON va du centre à un point du cercle. Un DIAMÈTRE joint deux points du cercle en passant par le centre : il vaut deux rayons, et c\'est la plus longue des cordes. Une CORDE joint deux points du cercle en ligne droite — un diamètre est donc une corde, mais on lui donne son nom précis. Un ARC est un morceau du cercle lui-même, donc une ligne COURBE : l\'arc et la corde relient les deux mêmes points, l\'un en suivant le cercle, l\'autre en coupant tout droit. Plus tard : une TANGENTE touche le cercle en un seul point, une SÉCANTE le coupe en deux.'
    },
    'geo.quadrilateres.familles': {
        label: 'Les familles de quadrilatères',
        // Rangé avec la notation et le vocabulaire du cercle : c'est le même
        // travail — dire juste le nom d'un objet qu'on a sous les yeux, et
        // savoir ce qu'il est aussi.
        chemin: [D.GEOMETRIQUE, SD.REPERAGE],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: [],
        descriptor: 'Situer les quadrilatères les uns par rapport aux autres, et dire quelle condition fait passer de l\'un à l\'autre.',
        lesson: 'Les quadrilatères ne sont pas cinq familles côte à côte : elles s\'EMBOÎTENT. On part du quadrilatère quelconque, et chaque cran ajoute UNE condition. Les côtés opposés parallèles deux à deux → le parallélogramme. Un angle droit → le rectangle. Deux côtés consécutifs de même longueur → le losange. Et le carré se rejoint PAR DEUX CHEMINS : depuis le rectangle en ajoutant les longueurs égales, depuis le losange en ajoutant l\'angle droit — chacun apporte ce que l\'autre avait déjà. C\'est pourquoi tout carré est un rectangle, et aussi un losange, et aussi un parallélogramme. L\'inverse est faux : un rectangle n\'est pas forcément un carré. Dans un parallélogramme, un seul angle droit suffit pour avoir les quatre, et deux côtés consécutifs égaux suffisent pour les avoir tous les quatre.'
    },
    'mes.grandeurs.composees': {
        label: 'Les grandeurs composées',
        chemin: [D.GRANDEURS, SD.PERIMETRE_AIRE],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['num.mult.sens', 'num.div.quotient'],
        descriptor: 'Lire une unité composée, et retrouver l\'opération qu\'elle dicte.',
        lesson: 'Une grandeur composée est un QUOTIENT de deux grandeurs, et son unité le dit : la barre « / » se lit « pour un ». « 7,9 g/cm³ » veut dire 7,9 grammes POUR UN centimètre cube ; « 2,40 €/kg », 2,40 € pour un kilogramme. De là, plus aucune formule à retenir : pour trouver la grandeur composée on DIVISE le haut par le bas ; si on connaît la valeur « pour un » et qu\'on en veut plusieurs, on MULTIPLIE ; si on connaît la valeur « pour un » et le total, on DIVISE pour savoir combien d\'unités. Et une unité composée se CONVERTIT en convertissant ses deux unités l\'une après l\'autre : des m/s en km/h, les mètres deviennent des kilomètres (÷ 1 000) et les secondes des heures (÷ 3 600), donc le rapport est multiplié par 3 600 ÷ 1 000 = 3,6. On ne retient pas le 3,6 : on le retrouve.'
    },
    'alg.fonction.image': {
        label: 'Image d\'un nombre par une fonction',
        chemin: [D.NUMERIQUE, SD.LITTERAL],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['num.litteral.reduire'],
        descriptor: 'Calculer f(a) en remplaçant x, et lire correctement l\'égalité obtenue.',
        lesson: 'Une fonction est une machine : on lui donne un nombre, elle en rend un autre. « f(3) = 11 » se lit « 11 est l\'IMAGE de 3 », et donc aussi « 3 est un ANTÉCÉDENT de 11 ». On part du nombre entre parenthèses, on arrive au résultat — c\'est le seul moyen de ne pas inverser les deux mots. Calculer une image, c\'est REMPLACER x par le nombre donné, puis calculer : si f(x) = 3x − 5, alors f(4) = 3 × 4 − 5 = 7. Un tableau de valeurs range ces couples en colonnes : la ligne du haut donne x, celle du bas f(x).'
    },
    'alg.fonction.antecedent': {
        label: 'Antécédent d\'un nombre par une fonction',
        chemin: [D.NUMERIQUE, SD.LITTERAL],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['alg.fonction.image'],
        descriptor: 'Remonter le programme de calcul à l\'envers pour retrouver le nombre de départ.',
        lesson: 'Chercher un antécédent, c\'est faire le chemin INVERSE. Calculer une image consiste à appliquer les opérations dans l\'ordre ; chercher un antécédent consiste à les DÉFAIRE dans l\'ordre inverse, en remplaçant chacune par son contraire. Pour f(x) = 3x − 5, le programme est « multiplie par 3, puis enlève 5 » ; pour remonter de 7, on commence par la fin : on ajoute 5 (on obtient 12), puis on divise par 3 (on obtient 4). Et l\'on vérifie : f(4) = 7. Toujours vérifier — c\'est gratuit, et cela attrape l\'erreur d\'ordre, qui est la plus fréquente.'
    },
    'alg.fonction.graphique': {
        label: 'Lire et placer un point de la droite',
        chemin: [D.NUMERIQUE, SD.LITTERAL],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['alg.fonction.image', 'geo.repere.relatifs'],
        descriptor: 'Passer de l\'écriture d\'une fonction affine à son dessin, et retour.',
        lesson: 'Une fonction affine se DESSINE, et son écriture dit tout du dessin. Les points de coordonnées (x ; f(x)) sont ALIGNÉS : ils forment une DROITE, et deux points suffisent donc à la tracer — le troisième ne sert qu\'à vérifier. Dans « f(x) = ax + b », les deux nombres se LISENT sur le dessin au lieu de se calculer. Le nombre tout seul, b, est l\'ordonnée du point où la droite coupe l\'axe VERTICAL : c\'est f(0), et c\'est le point de départ. Le nombre devant le x, a, est un PAS : un carreau vers la droite, et la droite monte de a carreaux — ou descend, si a est négatif. Avec ces deux-là, on trace sans aucun tableau de valeurs. Et dans l\'autre sens : l\'endroit où la droite coupe l\'axe HORIZONTAL est celui où f(x) = 0, ce qui est une équation à résoudre. Attention à ne pas confondre les deux axes — sur l\'un c\'est l\'abscisse qui est nulle, sur l\'autre c\'est l\'ordonnée.'
    },
    // LINÉAIRE, AFFINE, INTERSECTION — Rémy, 2 décembre : « fonction affine,
    // fonctione linéaire, intersection ». Trois compétences et non une : le
    // bilan doit pouvoir dire qu'un élève tient la proportionnalité et bute
    // sur le « + b », ce qu'une seule ligne « fonctions » cacherait.
    'alg.fonction.lineaire': {
        label: 'La fonction linéaire',
        chemin: [D.NUMERIQUE, SD.LITTERAL],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['alg.fonction.image'],
        descriptor: 'Calculer avec f(x) = ax : une image, un antécédent, et retrouver le coefficient.',
        lesson: 'Une fonction LINÉAIRE ne fait qu\'une chose : elle MULTIPLIE par un nombre, toujours le même, son coefficient. f(x) = 4x, c\'est « multiplie par 4 ». Pour une image, on multiplie ; pour un antécédent, on remonte en DIVISANT ; et le coefficient se retrouve avec une seule image : image ÷ nombre de départ. C\'est exactement une situation de proportionnalité — et sa droite passe par l\'origine du repère.'
    },
    'alg.fonction.affine': {
        label: 'La fonction affine',
        chemin: [D.NUMERIQUE, SD.LITTERAL],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['alg.fonction.lineaire', 'alg.fonction.antecedent'],
        descriptor: 'Lire et utiliser les deux nombres de f(x) = ax + b : le coefficient directeur et l\'ordonnée à l\'origine.',
        lesson: 'Une fonction AFFINE fait deux choses, dans cet ordre : elle multiplie par a, puis elle ajoute b. Le nombre a, qui multiplie x, est le COEFFICIENT DIRECTEUR : il dit de combien f(x) change quand x augmente de 1 — c\'est la marche de la droite. Le nombre b, tout seul, est l\'ORDONNÉE À L\'ORIGINE : c\'est f(0), l\'endroit où la droite coupe l\'axe vertical. Résoudre f(x) = k, c\'est remonter la machine : on défait d\'abord le « + b », puis le « × a ».'
    },
    'alg.fonction.intersection': {
        label: 'L\'intersection de deux droites',
        chemin: [D.NUMERIQUE, SD.LITTERAL],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['alg.fonction.affine', 'alg.fonction.graphique'],
        descriptor: 'Trouver où deux droites se coupent : par le calcul (f(x) = g(x)) et sur le graphique.',
        lesson: 'Deux droites se coupent au point où les deux fonctions donnent la MÊME image. Sur le graphique, on lit ses coordonnées : l\'abscisse sur l\'axe horizontal, l\'ordonnée sur l\'axe vertical. Par le calcul, on écrit f(x) = g(x) et l\'on résout : on rassemble les x d\'un côté, les nombres de l\'autre. Et une droite coupe l\'axe horizontal là où f(x) = 0.'
    },
    // LE CHAPITRE « ÉQUATIONS » DE 4e NE DÉCLARAIT AUCUNE COMPÉTENCE.
    //
    // Il n'était pas « à venir » : il était structurellement inatteignable —
    // `chapitresDe` associe par compétence, et un chapitre à la liste vide ne
    // peut s'accrocher à rien. La carte des chapitres l'annonçait donc comme
    // une notion « qu'AtoutMath ne couvre pas encore », ce qui resterait vrai
    // même en ajoutant dix exercices d'équations.
    // TESTER N'EST PAS UNE PETITE RÉSOLUTION, et c'est pour cela que c'est une
    // compétence à part. Résoudre demande d'isoler l'inconnue — une technique,
    // avec un ordre de gestes. Tester ne demande rien de tout cela : on
    // remplace, on calcule, on compare. C'est aussi le geste qui VÉRIFIE une
    // résolution, celui qu'on ne fait jamais.
    'alg.equation.tester': {
        label: 'Tester si un nombre est solution',
        chemin: [D.NUMERIQUE, SD.LITTERAL],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: [],
        descriptor: 'Remplacer l\'inconnue par un nombre et dire si l\'égalité est vraie.',
        lesson: 'Tester ne demande AUCUNE technique : on remplace x par le nombre, on calcule le membre de gauche, on calcule celui de droite, et l\'on regarde s\'ils sont égaux. S\'ils le sont, le nombre est solution ; sinon, il ne l\'est pas. C\'est aussi la façon de VÉRIFIER une résolution — on remplace dans l\'équation de DÉPART, pas dans une ligne intermédiaire, et cela attrape l\'erreur de signe, qui est la plus fréquente.'
    },
    'alg.equation.programme': {
        label: 'Les programmes de calcul',
        chemin: [D.NUMERIQUE, SD.LITTERAL],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['num.litteral.reduire'],
        descriptor: 'Dérouler un programme de calcul, le remonter à partir du résultat, et l\'écrire avec une lettre.',
        lesson: 'ON SUIT LES LIGNES DANS L\'ORDRE OÙ ELLES SONT ÉCRITES, et tout le chapitre tient dans cette phrase : « multiplie par 3 puis ajoute 4 » s\'écrit 3x + 4, tandis que « ajoute 4 puis multiplie par 3 » s\'écrit 3(x + 4). Les deux se ressemblent et ne valent jamais la même chose. LES PARENTHÈSES DISENT L\'ORDRE : si l\'on multiplie en premier il n\'en faut pas, si l\'on multiplie en dernier il en faut — sinon la multiplication ne porterait que sur x. Pour REMONTER un programme, on part de la fin et l\'on défait chaque ligne par son contraire : l\'inverse d\'« ajoute 4 » est « retire 4 », celui de « multiplie par 3 » est « divise par 3 ».'
    },
    'alg.equation.resoudre': {
        label: 'Résoudre une équation du premier degré',
        chemin: [D.NUMERIQUE, SD.LITTERAL],
        niveaux: [N.QUATRIEME, N.TROISIEME],
        prereqs: ['num.litteral.reduire'],
        descriptor: 'Isoler l\'inconnue en effectuant le même geste sur les deux membres.',
        lesson: 'Une équation est une BALANCE en équilibre : les deux membres pèsent pareil. Tout est là, et le reste en découle. Si l\'on retire trois poids d\'un seul plateau, la balance penche — l\'égalité est fausse ; si l\'on retire les trois de chaque côté, elle reste droite. C\'est la seule règle : ON FAIT LA MÊME CHOSE DES DEUX CÔTÉS. Résoudre, c\'est se servir de cette règle pour amener l\'inconnue seule d\'un côté, et l\'ordre des gestes n\'est pas libre. D\'ABORD on rassemble les x d\'un même côté en retirant les moins nombreux des deux membres ; ENSUITE on retire les nombres qui accompagnent les x ; EN DERNIER seulement on partage les deux membres par le nombre de x. Cet ordre a une raison qu\'on voit sur la balance : 2x + 5 = 17 ne se partage pas en deux parts égales tant que le 5 est là — 5 et 17 sont impairs. On enlève donc les poids AVANT de diviser, jamais l\'inverse. Et l\'on vérifie toujours en remplaçant x par la valeur trouvée dans l\'équation de DÉPART : c\'est gratuit, et cela attrape l\'erreur de signe, qui est la plus fréquente.'
    },
    'geo.notation.objets': {
        label: 'Segment, droite et demi-droite',
        chemin: [D.GEOMETRIQUE, SD.NOTATIONS],
        niveaux: [N.SIXIEME],
        prereqs: [],
        descriptor: 'Distinguer et écrire (AB), [AB], [AB) et AB.',
        lesson: 'Le crochet ferme la ligne, la parenthèse la laisse filer : [AB] est le segment (il s\'arrête en A et en B), (AB) est la droite (elle file des deux côtés), [AB) est la demi-droite d\'origine A. Sans rien autour, AB est la longueur du segment [AB] : un nombre.'
    },
    'mes.perimetre.rectangle': {
        label: 'Périmètre d\'un rectangle',
        chemin: [D.GRANDEURS, SD.PERIMETRE_AIRE],
        niveaux: [N.SIXIEME],
        prereqs: ['num.add.entiers', 'num.mult.sens'],
        descriptor: 'Calculer le périmètre d\'un rectangle à partir de ses dimensions.',
        lesson: 'Périmètre = 2 × (Longueur + largeur). On fait le tour de la figure.'
    },
    'mes.perimetre.triangle': {
        label: 'Périmètre d\'un triangle',
        chemin: [D.GRANDEURS, SD.PERIMETRE_AIRE],
        niveaux: [N.SIXIEME],
        prereqs: ['num.add.entiers'],
        descriptor: 'Faire le tour d\'un triangle, y compris quand un côté se déduit du codage.',
        lesson: 'Le périmètre, c\'est le TOUR : on ajoute les trois côtés, il n\'y a pas de formule '
            + 'à retenir. Sur un triangle isocèle, les marques disent que deux côtés sont égaux — '
            + 'une seule mesure est écrite, l\'autre se lit sur le codage. Sur un équilatéral, '
            + 'les trois sont égaux : côté × 3. Et si l\'on connaît le périmètre, un côté manquant '
            + 'se retrouve en enlevant les deux autres.'
    },
    'mes.perimetre.disque': {
        label: 'Périmètre d\'un disque',
        chemin: [D.GRANDEURS, SD.PERIMETRE_AIRE],
        niveaux: [N.SIXIEME, N.CINQUIEME],
        prereqs: ['geo.cercle.vocabulaire'],
        descriptor: 'Calculer la longueur d\'un cercle, en valeur exacte puis approchée.',
        lesson: 'Périmètre = 2 × π × r, ou π × d puisque le diamètre vaut deux rayons. La valeur '
            + 'EXACTE garde le π — on écrit 10π cm ; la valeur APPROCHÉE se calcule ensuite, et '
            + 'l\'arrondi ne se fait qu\'à la toute fin. L\'erreur la plus fréquente est d\'oublier '
            + 'le 2 quand on part du rayon.'
    },
    'mes.aire.disque': {
        label: 'Aire d\'un disque',
        chemin: [D.GRANDEURS, SD.PERIMETRE_AIRE],
        niveaux: [N.CINQUIEME, N.QUATRIEME],
        prereqs: ['mes.perimetre.disque'],
        descriptor: 'Calculer l\'aire d\'un disque, en valeur exacte puis approchée.',
        lesson: 'Aire = π × r × r. Le carré est la marque d\'une surface : une aire se mesure en '
            + 'cm², un périmètre en cm. Quand l\'énoncé donne le DIAMÈTRE, on prend d\'abord sa '
            + 'moitié — c\'est là que se perdent le plus de points, parce que le calcul, lui, '
            + 'marche très bien avec le mauvais nombre.'
    },
    'mes.aire.rectangle': {
        label: 'Aire d\'un rectangle',
        chemin: [D.GRANDEURS, SD.PERIMETRE_AIRE],
        niveaux: [N.SIXIEME],
        prereqs: ['num.mult.sens'],
        descriptor: 'Calculer l\'aire d\'un rectangle à partir de ses dimensions.',
        lesson: 'Aire = Longueur × largeur. On compte les carreaux qui remplissent la figure.'
    },

    // ── LES DEUX AIRES DE CINQUIÈME, ET LA HAUTEUR QUI LES PORTE ─────────
    //
    // Rémy, le 16 novembre : « tu me fais […] les aires et préimètres ».
    // Mesuré : l'aire du rectangle existait, celle du disque aussi, et le
    // triangle n'avait que son PÉRIMÈTRE.
    //
    // DEUX COMPÉTENCES ET NON UNE, bien que les deux formules se ressemblent :
    // l'élève qui réussit le parallélogramme et rate le triangle n'a pas
    // oublié ce qu'est une hauteur, il a oublié le ÷ 2 — et l'inverse arrive
    // tout autant. Ce sont deux fautes différentes, donc deux lignes de bilan.
    'mes.aire.triangle': {
        label: 'Aire d\'un triangle',
        chemin: [D.GRANDEURS, SD.PERIMETRE_AIRE],
        niveaux: [N.CINQUIEME],
        prereqs: ['mes.aire.rectangle'],
        descriptor: 'Calculer l\'aire d\'un triangle à partir d\'une base et de la hauteur '
            + 'correspondante.',
        lesson: 'Aire = (base × hauteur) ÷ 2. Un triangle est la MOITIÉ du rectangle de même '
            + 'base et même hauteur — c\'est de là que vient le ÷ 2. La hauteur n\'est pas un '
            + 'côté : c\'est le segment qui descend du sommet PERPENDICULAIREMENT à la base, '
            + 'et prendre le côté oblique à sa place donne un calcul juste sur de mauvais '
            + 'nombres.'
    },
    'mes.aire.parallelogramme': {
        label: 'Aire d\'un parallélogramme',
        chemin: [D.GRANDEURS, SD.PERIMETRE_AIRE],
        niveaux: [N.CINQUIEME],
        prereqs: ['mes.aire.rectangle'],
        descriptor: 'Calculer l\'aire d\'un parallélogramme à partir d\'une base et de la '
            + 'hauteur correspondante.',
        lesson: 'Aire = base × hauteur, SANS diviser par 2. On découpe le triangle qui '
            + 'dépasse d\'un côté et on le recolle de l\'autre : on obtient un rectangle de '
            + 'même base et même hauteur, en entier. La hauteur est le segment '
            + 'perpendiculaire à la base, jamais le côté oblique.'
    },

    // ── LES VOLUMES ──────────────────────────────────────────────────────
    //
    // QUATRE COMPÉTENCES ET NON SEPT, bien qu'il y ait sept solides : ce sont
    // les quatre FORMULES, et c'est ce qu'un bilan doit dire. Le pavé et le
    // cube sont la même multiplication ; le prisme et le cylindre sont « aire
    // de la base × hauteur » ; la pyramide et le cône sont cela divisé par
    // trois. La boule est seule, et c'est pour cela qu'elle a sa ligne.
    //
    // Un élève qui sait faire le cylindre et rate le prisme n'a pas un trou de
    // formule : il a un trou sur l'aire du disque ou sur celle du triangle, et
    // c'est ce que les prérequis disent.
    'mes.volume.pave': {
        label: 'Volume du pavé droit et du cube',
        chemin: [D.GRANDEURS, SD.VOLUMES],
        niveaux: [N.SIXIEME],
        prereqs: ['mes.aire.rectangle'],
        descriptor: 'Calculer le volume d\'un pavé droit et d\'un cube.',
        lesson: 'Volume = Longueur × largeur × hauteur. C\'est le nombre de petits cubes '
            + 'd\'un centimètre d\'arête qui remplissent le solide — d\'où les cm³. Pour un '
            + 'cube, les trois mesures sont la même : a × a × a.'
    },
    'mes.volume.prisme': {
        label: 'Volume du prisme droit et du cylindre',
        chemin: [D.GRANDEURS, SD.VOLUMES],
        niveaux: [N.CINQUIEME],
        prereqs: ['mes.volume.pave', 'mes.aire.disque'],
        descriptor: 'Calculer le volume d\'un prisme droit et d\'un cylindre.',
        lesson: 'Volume = aire de la base × hauteur. Un prisme, c\'est une base qu\'on fait '
            + 'glisser : toute la difficulté est de calculer SA BASE d\'abord — un triangle, '
            + 'un disque — et de ne multiplier par la hauteur qu\'ensuite. Le pavé droit en '
            + 'est le cas où la base est un rectangle.'
    },
    'mes.volume.pyramide': {
        label: 'Volume de la pyramide et du cône',
        chemin: [D.GRANDEURS, SD.VOLUMES],
        niveaux: [N.QUATRIEME],
        prereqs: ['mes.volume.prisme'],
        descriptor: 'Calculer le volume d\'une pyramide et d\'un cône.',
        lesson: 'Volume = (aire de la base × hauteur) ÷ 3. Il n\'y a qu\'une chose de neuve : '
            + 'une pyramide tient TROIS FOIS dans le prisme de même base et même hauteur, et '
            + 'un cône trois fois dans le cylindre. Oublier le ÷ 3 est la faute du chapitre, '
            + 'et elle donne un nombre parfaitement crédible.'
    },
    // AGRANDIR, RÉDUIRE — la 3e (remarque 100). Voir core/generators/agrandissement.js.
    'mes.agrandissement': {
        label: 'Agrandissement et réduction',
        chemin: [D.GRANDEURS, SD.VOLUMES],
        niveaux: [N.TROISIEME],
        prereqs: ['mes.volume.pyramide'],
        descriptor: 'Connaître l\'effet d\'un agrandissement ou d\'une réduction de rapport k sur les longueurs, les aires et les volumes.',
        lesson: 'Avec le rapport k, les longueurs sont multipliées par k, les aires par k × k (k²), les volumes par k × k × k (k³). Un agrandissement a k > 1, une réduction 0 < k < 1.'
    },
    'mes.volume.contenance': {
        label: 'Volumes et contenances',
        chemin: [D.GRANDEURS, SD.VOLUMES],
        niveaux: [N.CINQUIEME, N.QUATRIEME, N.TROISIEME],
        prereqs: [],
        descriptor: 'Passer d\'un volume (m³, dm³, cm³) à une contenance (L, mL), et retour.',
        lesson: '1 dm³ = 1 L : c\'est la seule égalité à retenir. Comme 1 m³ = 1 000 dm³, 1 m³ = 1 000 L ; comme 1 dm³ = 1 000 cm³, 1 cm³ = 1 mL. Entre un volume et des litres, on décale donc de TROIS rangs à la fois, pas d\'un seul comme pour une longueur.'
    },
    'mes.volume.boule': {
        label: 'Volume de la boule',
        chemin: [D.GRANDEURS, SD.VOLUMES],
        niveaux: [N.TROISIEME],
        prereqs: ['mes.volume.pyramide'],
        descriptor: 'Calculer le volume d\'une boule à partir de son rayon.',
        lesson: 'Volume = (4 ÷ 3) × π × r × r × r. La boule n\'a qu\'une mesure, son rayon, '
            + 'et il y sert TROIS fois — c\'est un volume. Le mettre au carré donne une aire, '
            + 'et c\'est la faute la plus fréquente.'
    }
};

// Les 10 tables de multiplication sont générées : même structure, pas de
// copier-coller, et l'ajout d'une table 11/12 tient en une ligne.
const TABLE_NIVEAUX = { 1: [N.CM2], 2: [N.CM2], 3: [N.CM2], 4: [N.CM2], 5: [N.CM2] };
for (let t = 1; t <= 10; t++) {
    BASE[`num.mult.table.${t}`] = {
        label: `Table de ${t}`,
        chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL],
        niveaux: [...(TABLE_NIVEAUX[t] || []), N.SIXIEME],
        prereqs: ['num.mult.sens'],
        descriptor: `Restituer instantanément les produits de la table de ${t}.`,
        lesson: t === 9
            ? 'Astuce table de 9 : 9 × n = 10 × n − n. Par exemple 9 × 7 = 70 − 7 = 63.'
            : `Table de ${t} : on ajoute ${t} à chaque fois. ${t} × 4 = ${t * 4}.`
    };
}

/** @type {Record<string, Skill>} */
export const SKILLS = Object.fromEntries(
    Object.entries(BASE).map(([id, s]) => [id, { id, ...s }])
);

export function getSkill(id) {
    return SKILLS[id] || null;
}

/**
 * LE LIBELLÉ D'UNE COMPÉTENCE — JAMAIS SON IDENTIFIANT.
 *
 * Rémy, en voyant ses points forts : « Tu notes num.mult.table, ce n'est pas
 * du tout parlant pour l'utilisateur. » Il avait joué aux dominos sur les
 * tables, et le jeu avait enregistré le MOTIF `num.mult.table.*` au lieu de la
 * table elle-même : sans entrée au référentiel, l'affichage retombait sur
 * l'identifiant. La cause est corrigée là où elle est — mais un identifiant
 * brut sous les yeux d'un élève reste une faute d'affichage, et il ne doit
 * plus être possible d'en montrer un.
 *
 * Le dernier repli fabrique donc une phrase à partir de l'identifiant : on
 * jette le domaine, on garde le reste, et l'on rend les tirets à l'espace.
 * « num.frac.add-meme-denom » devient « Frac add meme denom » — laid, mais
 * lisible, et surtout repérable : un libellé de cette forme signale qu'il
 * manque une entrée au référentiel.
 */
export function skillLabel(id) {
    const s = SKILLS[id];
    if (s) return s.label;
    if (!id) return 'Notion inconnue';
    const mots = String(id).replace(/\*/g, '').split('.').filter(Boolean).slice(1);
    if (!mots.length) return 'Notion inconnue';
    const phrase = mots.join(' ').replace(/-/g, ' ').trim();
    return phrase.charAt(0).toUpperCase() + phrase.slice(1);
}

export function allSkills() {
    return Object.values(SKILLS);
}

/** Résout un motif de compétence : 'num.mult.table.*' -> les 10 tables. */
export function matchSkills(pattern) {
    if (!pattern.includes('*')) return SKILLS[pattern] ? [pattern] : [];
    const rx = new RegExp('^' + pattern.split('*').map(escapeRx).join('.*') + '$');
    return Object.keys(SKILLS).filter(id => rx.test(id));
}

function escapeRx(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Prérequis directs puis transitifs (ordre : du plus profond au plus proche). */
export function prereqChain(id, seen = new Set()) {
    const s = SKILLS[id];
    if (!s || seen.has(id)) return [];
    seen.add(id);
    const out = [];
    for (const p of s.prereqs || []) {
        out.push(...prereqChain(p, seen));
        if (!out.includes(p)) out.push(p);
    }
    return out;
}

/** Compétences qui dépendent directement de `id`. */
export function dependentsOf(id) {
    return allSkills().filter(s => (s.prereqs || []).includes(id)).map(s => s.id);
}

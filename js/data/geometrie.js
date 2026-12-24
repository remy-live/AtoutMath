import { elementsGeometrieGenerator } from '../core/generators/elementsGeometrie.js';
import { casesDeSolides } from '../core/generators/solides.js';
import { TAGS } from './tags.js';
// Les paliers du quadrilatère qui se transforme viennent du noyau : deux listes
// d'options qui se répondent finissent toujours par diverger.
import { PALIERS as MORPH_PALIERS } from '../core/quadriMorph.js';
// LES PALIERS DE LA TRIGONOMÉTRIE VIENNENT DU NOYAU, jamais du jeu : un
// fichier de js/data/ qui importe js/games/ fait tomber TOUS les tests sur
// « document is not defined ».
import { MARCHES_TRIGO, ANCIEN_TRIGO } from '../core/trigonometrie.js';
import { MARCHES_PYTHAGORE, ANCIEN_PYTHAGORE, MARCHES_A_QCM, marchesPythagore } from '../core/pythagore.js';
import { PARAMS_AIDE } from '../core/aide.js';
import { MARCHES_PROGRAMME, TEMPS_PROGRAMME, ANCIEN_PROGRAMME } from '../core/programmeConstruction.js';
import { paramMarches } from '../core/progression.js';

// Les anciens exercices « grille » (cases à cliquer dans un quadrillage) sont
// remplacés par un vrai repère du plan : axes fléchés, origine, graduations
// entières. Deux questions symétriques sur la même compétence — placer un
// point, lire des coordonnées — et une déclinaison en nombres relatifs.

// La leçon des notations, partagée par les deux exercices qui la travaillent :
// on apprend la même chose, qu'on la révise au calme ou contre la montre. Les
// deux premiers paliers passent par la version tranquille — découvrir une
// écriture avec un chronomètre sur le dos, c'est la découvrir mal.
const NOTATIONS_APPRENTISSAGE = {
    intro: "Quatre écritures, deux points. Tout tient dans une idée : un crochet FERME la ligne, une parenthèse la laisse FILER.",
    regles: [
        {
            titre: 'Le segment : [AB]',
            texte: "Deux crochets, donc fermé des deux côtés : la ligne s'arrête en A et en B.",
            figure: { type: 'notation', objet: 'segment' }
        },
        {
            titre: 'La droite : (AB)',
            texte: "Deux parenthèses, donc ouverte des deux côtés : la ligne passe par A et B et se prolonge sans fin.",
            figure: { type: 'notation', objet: 'droite' }
        },
        {
            titre: 'La demi-droite : [AB)',
            texte: "Un crochet, une parenthèse : elle part de A et file au-delà de B. L'ORIGINE S'ÉCRIT EN PREMIER — [BA) serait l'autre demi-droite, celle qui part de B.",
            figure: { type: 'notation', objet: 'demi_pq' }
        },
        {
            titre: 'La longueur : AB',
            texte: "Sans crochet ni parenthèse, AB n'est pas une ligne : c'est un NOMBRE, la longueur du segment [AB]. On l'écrit avec une unité : AB = 5 cm.",
            exemple: '<span class="lec-calcul">AB = 5 cm</span>'
        }
    ],
    paliers: [
        { titre: 'Reconnaître', exerciseId: 'geo-notations', overrides: { sens: 'lecture', longueur: 'non' }, nbItems: 4 },
        { titre: 'Lire une figure', exerciseId: 'geo-notations', overrides: { sens: 'figure', longueur: 'oui' }, nbItems: 5 },
        { titre: 'Défi contre la montre', exerciseId: 'geo-notations-sprint', overrides: { sens: 'mixte', longueur: 'oui' }, nbItems: 6 }
    ]
};

/**
 * Les réglages qu'une notation de `geo.elements` gouverne vraiment.
 *
 * Le générateur sert trois notions et déclare les réglages des trois. Les
 * poser tous sur chaque exercice donnerait à l'exercice du milieu un bouton
 * « quels objets » qui ne change rien à sa feuille — et
 * `ficheReglages.test.mjs` le refuse, à raison : « un bouton qui ne fait rien
 * est pire qu'un bouton absent ».
 *
 * `notion` n'est jamais offerte : c'est l'exercice qui la fixe, et elle est
 * dans son titre. La proposer reviendrait à offrir de changer d'exercice
 * depuis l'exercice.
 */
function reglagesDeGeoElements(notion) {
    const gen = () => (elementsGeometrieGenerator.params || []);
    const garder = { appartenance: ['sortes'], codage: ['familles'], milieu: ['piege'] };
    const veut = garder[notion] || [];
    return gen().filter(p => veut.includes(p.id));
}

export const geometrieExercises = [
    // --- Les angles remarquables (fiche 5ᵉ « Les angles ») ---
    //
    // Rémy, sa fiche en main : « j'aimerais bien des exercices comme le 8 et du
    // 15 au 21 ». C'est LE chapitre où la géométrie cesse d'être du dessin :
    // on ne mesure plus, on DÉDUIT. Une figure, un angle donné, et la relation
    // qui donne l'autre.
    {
        id: 'geo-angles-manquants',
        colonnesPapier: 5,
        cree: '2026-08-25',
        revisions: [
            {
                date: '2026-11-16',
                quoi: 'Une quatrième marche : LA SOMME DES ANGLES D’UN TRIANGLE, demandée '
                    + 'par Rémy. Deux angles donnés, le troisième à trouver — et la figure '
                    + 'part des angles pour que le rapporteur confirme ce qui est écrit. '
                    + 'ATTENTION : « mélangé » veut dire TOUTES les marches, donc une série '
                    + 'réglée ainsi tirera désormais des triangles. Sur douze questions, '
                    + 'trois par marche au lieu de quatre.'
            }
        ],
        title: 'La Valeur Manquante',
        generatorId: 'geo.angles-manquants', activityId: 'numpad',
        printable: 'anglesManquants',
        consignePapier: 'Trouve la mesure de l\'angle vert. Les droites en pointillés sont parallèles.',
        params: { niveau: 'melange' },
        skills: ['geo.angles.relations', 'geo.triangle.somme'],
        // LES TROIS TOTAUX SONT DES MOTS-CLEFS, pour la même raison que les
        // nombres du Détour : « 360 » ne rendait AUCUN résultat alors que la
        // première marche de cet exercice s'appelle « Une soustraction : 90°,
        // 180° ou 360° ». Le nombre vivait dans le générateur et dans la tête
        // de qui l'a écrit, nulle part sur la page.
        motsClefs: ['angles', 'opposés par le sommet', 'correspondants', 'alternes-internes',
            'complémentaires', 'supplémentaires', 'parallèles', 'sécante',
            '90', '180', '360', 'degrés', 'tour complet', 'angle plat', 'angle droit',
            'triangle', 'somme des angles', 'troisième angle'],
        // ET IL VA JUSQU'À LA SIXIÈME, PARCE QUE LE RÉGLAGE EXISTE DÉJÀ.
        //
        // RÉMY, onzième bloc de sa progression de sixième : les angles. Mesuré
        // sur quarante tirages, l'exercice sert six relations — opposés,
        // correspondants, alternes-internes, complémentaires, supplémentaires,
        // et la chaîne. DEUX D'ENTRE ELLES NE SONT PAS DE SIXIÈME :
        // correspondants et alternes-internes demandent deux parallèles et une
        // sécante, qui arrivent en cinquième.
        //
        // ON NE COUPE PAS L'EXERCICE EN DEUX POUR AUTANT. « Les relations
        // travaillées » est un réglage qui existe depuis le premier jour : le
        // professeur décoche les deux, d'un geste, et l'instruction dit
        // lesquelles. C'est la décision déjà prise pour le PGCD — deux entrées
        // de catalogue pour la même notion se mettent à diverger, et celle qui
        // reçoit la correction suivante n'est jamais les deux.
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ANGLES],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        // LE PARALLÉLISME S'ÉCRIT, IL NE SE CODE PLUS SUR LE TRAIT. Rémy, deux
        // fois : « je ne comprends pas pourquoi tu mets des flèches », puis
        // « ne mets pas de flèche sur les tracés ». Le chevron est pourtant le
        // codage des manuels — mais posé sur une droite qui s'arrête au bord du
        // cadre, il se lit comme une pointe, et un codage qu'on lit de travers
        // est pire que pas de codage. Le POINTILLÉ distingue les deux
        // parallèles de la sécante, et la phrase dit le reste.
        instruction: 'Un angle est donné, un autre est à trouver. Cherche d\'abord COMMENT '
            + 'les deux sont placés : c\'est la relation qui donne la réponse. Les deux '
            + 'droites tracées EN POINTILLÉS sont PARALLÈLES ; celle qui les coupe est la '
            + 'sécante. C\'est de là que tout part. EN SIXIÈME, on décoche « correspondants » '
            + 'et « alternes-internes » dans « Les relations travaillées » : celles-là '
            + 'demandent les parallèles, qui arrivent en cinquième. Restent les opposés par '
            + 'le sommet, les complémentaires et les supplémentaires, qui se lisent sur un '
            + 'seul croisement.'
    },

    // L'AUTRE MOITIÉ DU CHAPITRE, et la première dans l'ordre : l'exercice 8,
    // « Classe les angles ». On ne calcule rien, on NOMME — et un élève qui ne
    // sait pas nommer ne peut pas calculer.
    {
        id: 'geo-angles-nommer',
        cree: '2026-08-25',
        title: 'Le Nom des Angles',
        generatorId: 'geo.angles-nommer', activityId: 'buttons',
        printable: 'anglesNommer',
        consignePapier: 'Comment s\'appellent les angles 1 et 2 ? Donne le nom le plus '
            + 'précis. Les droites en pointillés sont parallèles.',
        skills: ['geo.angles.relations'],
        motsClefs: ['angles', 'adjacents', 'opposés par le sommet', 'correspondants',
            'alternes-internes', 'complémentaires', 'supplémentaires', 'nommer', 'vocabulaire'],
        // Jusqu'à la sixième, pour la même raison que « La Valeur Manquante » :
        // le réglage des relations existe, et NOMMER vient avant CALCULER — un
        // élève qui ne sait pas nommer ne peut pas calculer.
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ANGLES],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: 'Rien à mesurer : tout est dans la POSITION des deux angles l\'un '
            + 'par rapport à l\'autre. Commence toujours par le sommet. EN SIXIÈME, on '
            + 'décoche « correspondants » et « alternes-internes » dans « Les relations '
            + 'travaillées » : ces deux-là demandent de repérer des parallèles, qui arrivent '
            + 'en cinquième. Les quatre autres — adjacents, opposés par le sommet, '
            + 'complémentaires et supplémentaires — se lisent sur un seul croisement.'
    },

    // --- Les familles de quadrilatères ---
    // Rémy : « des exercices pour comprendre comment on passe d'un
    // quadrilatère à un parallélogramme. J'aime l'organigramme avec les cartes
    // à replacer. Il faut des choses visuelles quitte à avoir des animations. »
    //
    // CE QUE L'ORGANIGRAMME DIT, ET QU'UNE LISTE DE DÉFINITIONS NE DIT PAS :
    // les familles s'EMBOÎTENT. Un élève qui apprend six définitions séparées
    // croit avoir six familles côte à côte, et bute sur « est-ce qu'un carré
    // est un rectangle ? » — la question qui départage.
    //
    // ET LE CARRÉ SE REJOINT PAR DEUX CHEMINS. C'est le cœur de la figure :
    // depuis le rectangle en ajoutant les longueurs égales, depuis le losange
    // en ajoutant l'angle droit. Chaque chemin apporte ce que l'autre avait
    // déjà. Le plateau les met côte à côte pour qu'on ne puisse pas ne pas le
    // voir.
    //
    // L'ANIMATION N'EST PAS UN ORNEMENT : quand le nom tombe juste, le contour
    // du quadrilatère SE TRACE dans sa case, côté après côté. L'élève voit ce
    // qu'il vient de nommer. Et les cases vides montrent déjà leur figure en
    // pointillé — sans quoi l'exercice serait un jeu de mémoire, six mots pour
    // six trous, au lieu d'un raisonnement sur ce qu'on voit.
    {
        // LE QUADRILATÈRE QUI SE TRANSFORME — l'organigramme pris à l'envers.
        //
        // Rémy : « on a un quadrilatère qui n'a rien de particulier, et on a
        // des vignettes que l'on peut faire glisser sur le quadrilatère du
        // genre côté opposé parallèle, et on voit le quadrilatère se
        // transformer en absorbant la nouvelle propriété et on doit deviner ce
        // que ça va devenir. »
        //
        // L'AUTRE EXERCICE FAIT CLASSER, CELUI-CI FAIT CONSTRUIRE. Une
        // propriété n'y est plus une étiquette, c'est une CONTRAINTE — et
        // l'élève voit de ses yeux qu'ajouter une contrainte rétrécit la
        // famille. C'est l'idée que les élèves n'ont pas, et qu'aucun manuel ne
        // peut montrer parce qu'il faudrait que la figure bouge. Il vient donc
        // AVANT l'organigramme dans la progression, pas après.
        id: 'geo-quadri-morph',
        jeu: false,        title: 'Le Quadrilatère qui se Transforme',
        cree: '2026-09-01',
        activityId: 'quadri-morph',
        sansRevision: true,
        params: { palier: 'decouverte' },
        paramSchema: [
            {
                id: 'palier', type: 'select', label: 'Jusqu\'où on descend', default: 'decouverte',
                aide: 'Une seule propriété fait déjà rétrécir la famille. Deux à la suite font '
                    + 'descendre l\'arbre : un angle droit sur un parallélogramme ne dit pas la même '
                    + 'chose que sur un quadrilatère quelconque.',
                options: Object.entries(MORPH_PALIERS).map(([value, p]) => ({ value, label: p.label }))
            }
        ],
        skills: ['geo.quadrilateres.familles'],
        motsClefs: ['quadrilatère', 'parallélogramme', 'losange', 'rectangle', 'carré',
            'propriété', 'diagonales', 'côtés parallèles', 'transformation'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ESPACE],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Tu pars d'une figure — souvent un quadrilatère qui n'a rien de particulier, parfois un parallélogramme déjà rangé — et son nom est écrit dessous. Tu travailles en DEUX TEMPS. 1. Tu poses une vignette sur la figure, et elle se déforme AUSSITÔT pour respecter la propriété : tu vois les sommets glisser. 2. Tu dis ce qu'elle est DEVENUE, et pour cela tu lis son codage — les chevrons marquent les côtés parallèles, les petits traits les longueurs égales, le petit carré l'angle droit. Le nom ne réapparaît qu'après ta réponse. Chaque vignette porte une PROPRIÉTÉ : la figure se déforme pour la respecter — c'est là qu'est le travail, l'animation n'est que la correction. Une propriété n'est pas une étiquette qu'on colle : c'est une contrainte, et chaque contrainte en plus RÉTRÉCIT la famille. Attention : certaines ne disent rien toutes seules. Des diagonales perpendiculaires dans un quadrilatère quelconque ne donnent aucune figure du cours ; les mêmes dans un parallélogramme font un losange. Et plusieurs chemins mènent au même endroit — côtés opposés parallèles, côtés opposés égaux, diagonales qui se coupent en leur milieu : trois propriétés différentes, un seul parallélogramme."
    },
    // LE PROGRAMME DE CONSTRUCTION — Rémy : « j'aimerais bien un exercice où on
    // a un tracé (points, segments, cercle) et il faut faire le programme de
    // construction. »
    //
    // ON JUGE LA FIGURE, PAS LA RÉDACTION : le programme s'exécute, et l'on
    // compare le dessin obtenu à celui qu'on montre. C'est la même règle que le
    // Chat Géomètre (« c'est le tracé obtenu qui compte ») et que l'atelier
    // d'instruments (« c'est la figure obtenue qui est jugée »). Voir
    // core/programmeConstruction.js.
    {
        id: 'geo-programme-construction',
        colonnesPapier: 4,
        title: 'Écris le programme de construction',
        cree: '2026-09-04',
        activityId: 'programme-construction',
        // LA FEUILLE NE FAIT PAS LE MÊME TRAVAIL QUE L'ÉCRAN. À l'écran on POSE
        // des blocs qui portent la phrase toute faite ; sur le papier on l'ÉCRIT.
        // C'est l'exercice du contrôle, et c'est le seul endroit où l'élève doit
        // produire la tournure lui-même. Voir generators/programmeConstructionFiche.js.
        printGeneratorId: 'geo.construction.programme.fiche',
        printable: 'programme-construction',
        skills: ['geo.construction.programme'],
        params: { familles: ['points', 'traits', 'cercles', 'milieux', 'perpendiculaires', 'paralleles', 'intersections'], assembler: 3 },
        paramSchema: [
            {
                id: 'familles', type: 'multiselect', deroulant: true, tout: 'familles',
                label: 'Les blocs disponibles',
                default: ['points', 'traits', 'cercles', 'milieux', 'perpendiculaires', 'paralleles', 'intersections'],
                aide: 'Coche ce que la classe a déjà vu : la palette suit, et les niveaux qui '
                    + 'réclameraient un bloc absent disparaissent. Avec les seuls segments et '
                    + 'droites, il reste le début de sixième.',
                options: [
                    { value: 'points', label: 'Placer des points' },
                    { value: 'traits', label: 'Segments, droites et demi-droites' },
                    { value: 'cercles', label: 'Cercles' },
                    { value: 'milieux', label: 'Milieu et médiatrice' },
                    { value: 'perpendiculaires', label: 'Perpendiculaires' },
                    { value: 'paralleles', label: 'Parallèles' },
                    { value: 'intersections', label: 'Points d\'intersection' }
                ]
            },
            {
                // ON ASSEMBLE AVANT D'ÉCRIRE — Rémy : « on pourrait commencer
                // par du drag drop pour que l'élève voit bien les
                // formulations ».
                id: 'assembler', type: 'number', label: 'Figures à composer avant d\'écrire',
                default: 3, min: 0, max: 13,
                aide: 'Sur ces figures, l\'élève ne tape rien : il remet dans l\'ordre des phrases '
                    + 'toutes faites. Trouver la suite des tracés et savoir l\'écrire deviennent '
                    + 'deux exercices. À 0, on écrit dès la première figure.'
            },
            // LES TREIZE FIGURES SE COCHENT, comme sur la feuille. « Commencer
            // au niveau » n'offrait que cinq entrées sur treize, et ne disait
            // que par où l'on entrait. Rémy, remarque 145 : « je peux avoir
            // envie de faire la marche 4 et 6 ». Un parcours enregistré avec
            // `depuis: 7` se relit « la 8 et la suite ».
            paramMarches({ marches: MARCHES_PROGRAMME, groupes: TEMPS_PROGRAMME,
                mot: 'figure', ancien: ANCIEN_PROGRAMME, partage: false })
        ],
        motsClefs: ['programme de construction', 'construire', 'segment', 'droite', 'cercle',
            'milieu', 'médiatrice', 'perpendiculaire', 'parallèle', 'intersection', 'rédiger'],
        tags: { chemin: ['Espace et géométrie', 'Repérage'], niveaux: ['6ème', '5ème'] },
        instruction: 'Une figure est dessinée : à toi d\'écrire le PROGRAMME qui la construit. '
            + 'Tu composes chaque phrase EN CLIQUANT, mot après mot : d\'abord « Place » ou '
            + '« Trace », puis ce que tu traces — « le segment [__] », « le cercle de centre _ '
            + 'passant par _ » —, puis les points. À chaque fois, seuls les mots qui peuvent '
            + 'suivre te sont proposés : ta phrase est donc toujours bien écrite, et '
            + 'l\'ordinateur l\'EXÉCUTE aussitôt — ta figure se dessine à côté du modèle, et tu '
            + 'vois tout de suite ce qui manque. DEUX CHOSES À RETENIR. D\'abord la NOTATION : '
            + '[AB] est le segment, (AB) la droite, AB la longueur — les phrases l\'écrivent '
            + 'pour toi, lis-la. Ensuite l\'ORDRE : on ne trace pas [AB] avant d\'avoir A et B, '
            + 'on ne prend pas le milieu d\'un segment qui n\'existe pas — c\'est pour cela que '
            + 'seuls les points DÉJÀ PLACÉS te sont proposés. Il y a souvent PLUSIEURS programmes '
            + 'justes pour la même figure : c\'est le dessin obtenu qui compte, pas la façon de '
            + 'l\'écrire. Et la NOTATION est la troisième chose à lire sur la figure : le '
            + 'petit carré rouge dit l\'angle droit, les tirets disent deux longueurs égales, '
            + 'les chevrons disent que deux droites sont parallèles. Ce qui n\'est pas codé '
            + 'n\'est pas su : c\'est la règle du chapitre, et le modèle la respecte.'
    },

    {
        id: 'geo-quadrilateres',
        jeu: false,
        cree: '2026-09-01',
        title: 'L\'Organigramme des Quadrilatères',
        activityId: 'quadrilateres',
        sansRevision: true,
        // LA FICHE PAPIER A SON PROPRE GÉNÉRATEUR. Rémy l'a demandée pour son
        // PDF : c'est la feuille qu'on colle dans le cahier de leçons. À
        // l'écran on glisse des cartes, sur le papier on reporte une lettre —
        // découper treize étiquettes n'est pas une leçon de géométrie.
        printGeneratorId: 'geo.quadrilateres.organigramme',
        printable: 'organigramme-quadri',
        skills: ['geo.quadrilateres.familles'],
        // LE DÉFAUT EST L'ÉTAPE PAR ÉTAPE, ET NON L'ORGANIGRAMME ENTIER.
        //
        // Rémy, devant la carte complète : « c'est carrément illisible ».
        // Mesuré, et il a raison : sur un écran d'ordinateur, le plan de
        // l'organigramme ne fait que 400 px de large, chacune de ses treize
        // cases en fait 62, et huit d'entre elles ne peuvent pas contenir leur
        // phrase — « diagonales perpendiculaires » n'y tient à aucune taille
        // lisible. Ce n'est pas un défaut de police : treize conditions et cinq
        // figures ne se lisent pas d'un coup sur un écran.
        //
        // L'étape par étape, elle, zoome sur DEUX figures et trois cases : la
        // même leçon, une question à la fois, et tout tient en grand. C'est
        // aussi ce que Rémy décrit : « tu as un quadrilatère et le
        // parallélogramme et les 3 cases vides pour le transformer ».
        // LES PARTIES SE COCHENT, ELLES NE SE CHOISISSENT PLUS.
        //
        // Rémy : « pour les paramètres, on a l'étape organigramme que l'on peut
        // mettre ou non et après celle où il faut compléter les propriétés.
        // Dans les paramètres, il faut pouvoir paramétrer les exercices à
        // étape. »
        //
        // Les six paliers n'étaient pas six exercices : ce sont six MOMENTS de
        // la même leçon. Le menu déroulant obligeait à n'en donner qu'un, donc
        // à créer quatre entrées de catalogue pour donner une leçon entière —
        // ou à les lancer à la main l'un après l'autre. Le défaut ne change
        // pas : une seule case cochée, la construction étape par étape.
        // UN SEUL ORGANIGRAMME, COMPLET. Rémy : « ne fais qu'un seul organigramme
        // au complet. » Le compte par défaut en donnait trois — et trois fois la
        // MÊME carte : c'est une hiérarchie, elle ne se tire pas au sort. La
        // construire une fois demande déjà onze étapes ; la refaire à
        // l'identique deux fois de plus n'apprend rien et fait passer pour une
        // punition ce qui est une leçon.
        params: { parties: ['conditions'], codage: 'premier', reprise: 'debut', nbQuestions: 1 },
        paramSchema: [
            {
                id: 'parties', type: 'multiselect', deroulant: true, tout: 'parties',
                label: 'Les parties de la leçon', default: ['conditions'],
                aide: 'Coche ce que l\'élève traversera, dans l\'ordre de la leçon. Placer les noms '
                    + 'travaille la hiérarchie, construire l\'organigramme travaille les '
                    + 'définitions, reconstruire ne guide plus du tout.',
                options: [
                    { value: 'decouverte', label: 'Placer trois noms' },
                    { value: 'noms', label: 'Placer tous les noms' },
                    { value: 'conditions', label: 'Construire l\'organigramme, étape par étape' },
                    { value: 'tout', label: 'Étape par étape, avec des intrus' },
                    { value: 'assembler', label: 'Reconstruire l\'organigramme entier' },
                    { value: 'questions', label: 'Une série de questions (la carte à portée)' }
                ]
            },
            // CODER LA FIGURE ENTRE DEUX ÉTAPES. Rémy : « ensuite, on lui
            // demande de coder le parallélogramme. Puis on passe au rectangle
            // […]. On code le rectangle puis après on met les vignettes. »
            {
                // PAS UNE ÉCHELLE : C'EST UNE FRÉQUENCE. « echelle: true »
                // annonce une PROGRESSION, des barreaux qu'on gravit et qu'une
                // colonne de cases sait composer. Ici on règle COMBIEN DE FOIS
                // on demande de coder — aucune, la première, toutes — et une
                // partie ne peut pas être « aucune et toutes ».
                //
                // LA VRAIE PROGRESSION DE CE JEU EST AILLEURS, et elle marche
                // déjà : « partiesDe » rend une SUITE de moments qui
                // s'enchaînent (placer les noms, construire pas à pas, tout
                // reconstruire, répondre aux questions). C'est très exactement
                // ce qu'une colonne de cases ferait — en moins bien, puisqu'il
                // faudrait la cocher.
                id: 'codage', type: 'select', label: 'Coder les figures', default: 'premier',
                aide: 'Quand une case apparaît, l\'élève code la figure : mêmes marques sur les '
                    + 'côtés égaux, petit carré sur les angles droits. Ne concerne que le mode '
                    + 'étape par étape.',
                options: [
                    { value: 'aucun', label: 'Aucun — on passe directement aux vignettes', court: 'Aucun' },
                    { value: 'premier', label: 'Le premier seulement', court: 'Premier' },
                    { value: 'tous', label: 'Toutes les figures', court: 'Toutes' }
                ]
            },
            {
                id: 'reprise', type: 'select', label: 'Quand on se trompe', default: 'debut',
                aide: 'Tout reprendre, c\'est tout relire — l\'organigramme est une chaîne, et c\'est '
                    + 'ainsi qu\'on le retient. Refaire la seule étape ratée est plus doux pour qui '
                    + 'découvre.',
                options: [
                    { value: 'debut', label: 'On recommence depuis le début' },
                    { value: 'etape', label: 'On refait seulement l\'étape' }
                ]
            }
        ],
        motsClefs: ['quadrilatère', 'parallélogramme', 'rectangle', 'losange',
            'carré', 'organigramme', 'familles', 'propriétés'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.REPERAGE],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Les quadrilatères ne sont pas cinq familles côte à côte : elles s'EMBOÎTENT. On part du quadrilatère quelconque, à gauche, et chaque flèche avance d'un cran en ajoutant UNE SEULE condition. Les côtés opposés parallèles donnent le parallélogramme ; un angle droit donne alors le rectangle ; deux côtés consécutifs de même longueur donnent le losange. Et attention : on peut atteindre la même case de PLUSIEURS façons. Il y a trois manières d'être un parallélogramme — par les côtés parallèles, par les côtés égaux, ou par les diagonales qui se coupent en leur milieu — et un élève qui n'en connaît qu'une ne reconnaît pas les deux autres dans un exercice. Regarde enfin la droite : on arrive au carré PAR DEUX CHEMINS, et chacun ajoute ce que l'autre avait déjà. C'est pour cela que tout carré est un rectangle, et aussi un losange — alors qu'un rectangle n'est pas forcément un carré."
    },

    // --- Le vocabulaire du cercle ---
    // Rémy : « j'aimerai bien un exercice sur le vocabulaire du cercle ».
    //
    // CE CHAPITRE NE SE RATE PAS PAR MANQUE DE MÉMOIRE, il se rate par
    // VOISINAGE. Le diamètre EST une corde — celle qui passe par le centre ;
    // l'arc et la corde joignent les deux mêmes points, l'un courbe et l'autre
    // droit ; la tangente et la sécante ne diffèrent que par le nombre de
    // points de contact. Et par-dessus tout, le CERCLE est une ligne quand le
    // DISQUE est une surface. Chaque mot porte donc ce qu'on répond à l'élève
    // qui l'a choisi par erreur : c'est cette phrase-là qui enseigne.
    //
    // « LE PLUS PRÉCISÉMENT POSSIBLE » EST DANS LA QUESTION, et ce n'est pas
    // une formule : devant un diamètre, « une corde » n'est pas faux, c'est
    // moins précis. Sans ce mot, l'exercice serait injuste — et l'élève qui
    // répond « corde » s'entend dire qu'il a raison, avant qu'on lui donne le
    // nom exact.
    {
        id: 'geo-cercle-vocabulaire',
        cree: '2026-09-01',
        title: 'Le Vocabulaire du Cercle',
        generatorId: 'geo.cercle-vocabulaire', activityId: 'cercle-element',
        printable: 'cercleVocabulaire',
        consignePapier: 'Complète : réponds à la question posée sous chaque figure.',
        skills: ['geo.cercle.vocabulaire'],
        params: {
            mots: ['centre', 'rayon', 'diametre', 'corde', 'arc', 'cercle', 'disque'],
            sens: 'les-deux', reponse: 'progressive'
        },
        motsClefs: ['cercle', 'disque', 'rayon', 'diamètre', 'corde', 'arc', 'tangente',
            'sécante', 'centre', 'vocabulaire'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.REPERAGE],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: 'Deux questions différentes reviennent en alternance : dire ce que REPRÉSENTE un objet nommé — « que représente le segment [OA] ? » —, et TROUVER lequel des tracés porte le nom demandé. La seconde est la plus dure, parce que la corde et le diamètre sont alors sous les yeux en même temps. Pour t\'y retrouver, pose-toi toujours les deux mêmes questions : OÙ commence et où finit le tracé (au centre ? sur le cercle ? de part et d\'autre ?), et est-il DROIT ou COURBE. Et donne toujours le nom le plus précis : un diamètre est bien une corde, mais on l\'appelle un diamètre. Enfin, quand tu ÉCRIS la réponse, écris-la comme on l\'écrit en mathématiques : [AB] est le SEGMENT qui joint A et B, alors que AB tout seul est une LONGUEUR, c\'est-à-dire un nombre. Un rayon est un segment : il s\'écrit [OA]. Un arc, lui, se nomme avec son mot — arc AB — parce qu\'il est courbe. Les touches sous le champ posent tout cela, pour ne pas le chercher au clavier.'
    },

    // PARALLÈLES, PERPENDICULAIRES, SÉCANTES — ET LA DROITE ROUGE.
    //
    // Rémy, 28 novembre : « On a fait aucun exercice sur les parallèles et
    // perpendiculaires. Je ne veux pas de tracé. Rien ne remplace l'usage des
    // outils mais par contre, je veux bien qu'on apprenne à écrire les
    // notations à dire, la droite en rouge est la perpendiculaire à (d)
    // passant par A. » Puis : « Oui pour les 5, médiatrice aussi. Oui pour LA
    // plutôt que une, j'adore le plan ».
    //
    // DEUX EXERCICES QUI VONT PAR PAIRE, parce qu'un exercice n'a qu'un écran :
    // le QCM en cinq marches, et la phrase à composer. Tout est dans
    // `core/droites.js`. On n'y trace rien : on REGARDE et on DIT.
    {
        id: 'geo-droites',
        title: 'Parallèles, Perpendiculaires, Sécantes',
        cree: '2026-11-28',
        generatorId: 'geo.droites', activityId: 'buttons',
        printable: 'droites',
        consignePapier: 'Réponds sous chaque figure.',
        skills: ['geo.droites.vocabulaire'],
        motsClefs: ['parallèles', 'perpendiculaires', 'sécantes', 'droites', 'codage', 'angle droit',
            'petit carré', 'notation', '//', '⊥', 'propriétés', 'plan', 'rues', 'vocabulaire'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.REPERAGE],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Cinq marches. D'abord LE MOT JUSTE, sur quadrillage : parallèles, perpendiculaires ou sécantes — et toujours le plus précis, car deux perpendiculaires sont aussi sécantes. Puis ON LIT LE CODAGE, PAS L'ALLURE : sans petit carré, on ne peut pas affirmer qu'un angle est droit, même s'il en a l'air ; et deux droites qui semblent ne pas se couper peuvent se couper plus loin que le dessin. Ensuite LES NOTATIONS : (d) // (d') se lit « est parallèle à », (AB) ⊥ (CD) « est perpendiculaire à », et une droite garde ses parenthèses. On y apprend aussi pourquoi l'on dit LA perpendiculaire passant par A : il n'y en a qu'une. Puis RAISONNER SANS TRACER, avec les trois propriétés du cours. Enfin LE PLAN DU QUARTIER : les mêmes mots, sur des rues."
    },
    {
        id: 'geo-droite-rouge',
        title: 'La Droite Rouge',
        cree: '2026-11-28',
        generatorId: 'geo.droite-rouge', activityId: 'droite-rouge',
        printable: 'droites',
        consignePapier: 'Complète : la droite en gras est…',
        skills: ['geo.droites.vocabulaire'],
        motsClefs: ['perpendiculaire', 'parallèle', 'médiatrice', 'passant par', 'droite rouge',
            'phrase', 'rédaction', 'vocabulaire', 'droites'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.REPERAGE],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Une figure déjà tracée, et une droite en rouge. Tu dis ce qu'elle est, en trois morceaux : CE QU'ELLE EST (la parallèle, la perpendiculaire, la médiatrice), PAR RAPPORT À QUOI (à (d), à (d'), de [AB]) et PAR QUEL POINT. Le petit carré dit « perpendiculaire » ; la même pente sur le quadrillage dit « parallèle » ; le carré ET les deux codages du milieu disent « médiatrice ». On dit LA perpendiculaire, et non « une » : par un point donné, il n'en passe qu'une. C'est aussi pour cela qu'il faut dire le point — sans lui, il y en aurait une infinité. La médiatrice, elle, est déjà unique : rien à ajouter."
    },

    // --- La notation des objets de base (fiche 4ᵉ § G) ---
    // [AB], (AB), [AB) : une notation ne se devine pas, et c'est pour cela
    // qu'on la perd. Des points partent chaque année sur « (AB) » écrit à la
    // place de « [AB] », dans des copies où la construction est juste.
    {
        id: 'geo-notation',
        colonnesPapier: 4,
        cree: '2026-08-17',
        title: 'Segment, Droite ou Demi-droite ?',
        generatorId: 'geo.notation', activityId: 'bubbles',
        // SUR LE PAPIER, C'EST UNE FIGURE. « Comment note-t-on ceci ? » n'a
        // aucun sens sans le trait qu'on montre : la feuille écrite ne sait
        // poser que du texte, et l'élève lisait « Note la figure ci-dessus »
        // au-dessus de rien. Le bloc dessine le schéma des trois sens.
        printable: 'notation',
        params: {
            objets: ['segment', 'droite', 'demi-droite'],
            sens: ['ecrire', 'dessin', 'dire']
        },
        motsClefs: ['segment', 'droite', 'demi-droite', 'notation', 'crochet'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.REPERAGE],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Le crochet est un mur, la parenthèse laisse filer. [AB] s'arrête aux deux points, (AB) ne s'arrête jamais, [AB) part de A et continue au-delà de B. Attention à la demi-droite : le PREMIER point nommé est l'origine, donc [AB) et [BA) ne sont pas la même chose. "
            + "Pour commencer, on peut retirer la demi-droite dans le réglage « Objets » : elle seule a une origine, et l'on ne comprend pas ce que code un crochet en découvrant en même temps qu'il y a un sens de parcours."
    },
    {
        // UNE PROPRIÉTÉ ET SA RÉCIPROQUE, dans le même exercice. Même figure,
        // même rédaction en trois lignes ; ce qui change est le sens de la
        // déduction — partir de deux parallèles, ou partir de deux angles
        // droits. C'est la confusion la plus fréquente en sixième, et la
        // séparer en deux entrées la rendait invisible : chacune s'annonçait
        // dans son titre, donc il n'y avait plus rien à discriminer. Le
        // réglage « Propriété travaillée » les offre côte à côte.
        id: 'geo-redaction', title: 'Rédiger une Justification',
        cree: '2026-08-11',
        activityId: 'redaction',
        // Le générateur ne sert PAS à l'écran (l'activité est autonome) : il
        // sert au papier. Rédiger une justification, c'est écrire à la main —
        // c'est l'exercice qui gagne le plus à sortir de l'écran.
        generatorId: 'geo.redaction', printable: 'redaction',
        params: { propriete: 'para-perp' },
        printParams: { propriete: 'para-perp', miseEnPage: 'empile' },
        motsClefs: ['parallèles', 'perpendiculaires', 'réciproque', 'je sais que', 'or', 'donc'],
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.REPERAGE], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Une justification de géométrie a toujours trois lignes : JE SAIS QUE, OR, DONC. On les écrit une par une. D'abord tu remets la propriété du cours dans l'ordre, puis tu lis la figure — les droites en POINTILLÉS sont parallèles — puis la propriété s'écrit pendant que la figure montre de quoi elle parle, et enfin tu conclus. Le réglage « Propriété travaillée » choisit le sens : partir de deux parallèles pour conclure un angle droit, ou partir de deux angles droits pour conclure un parallélisme."
    },
    {
        // PYTHAGORE, TRÈS PROGRESSIVEMENT. Six niveaux, six marches : montrer
        // l'hypoténuse du doigt, remettre la phrase du cours dans l'ordre,
        // écrire l'égalité pour SON triangle, calculer l'hypoténuse, calculer
        // un côté (on soustrait), rédiger en entier. On ne demande jamais deux
        // choses nouvelles à la fois — le modèle des exercices de rédaction.
        // --- La réciproque : le trou de la quatrième ---
        //
        // RÉMY : « Réciproque du théorème de Pythagore ». Mesuré avant
        // d'écrire : les SIX niveaux de l'exercice voisin vont de « montrer
        // l'hypoténuse » à « rédiger en entier », et tous sont du CALCUL. « Ce
        // triangle est-il rectangle ? » n'y était nulle part.
        id: 'geo-pythagore-reciproque',
        cree: '2026-10-20',
        title: 'La Réciproque de Pythagore',
        generatorId: 'geo.pythagore-reciproque', activityId: 'numpad',
        consignePapier: 'Compare le carré du plus long côté à la somme des deux autres.',
        // DEUX COLONNES, PAS UNE. Rémy, carnet du 24 octobre : « par défaut,
        // mets 2 colonnes dans l'impression ». Une seule colonne laissait la
        // moitié droite de la feuille vide sur des questions qui tiennent en
        // une ligne — et une feuille à moitié blanche se lit comme un
        // exercice inachevé, pas comme de la place pour réfléchir.
        colonnesPapier: 2,
        lignesReponsePapier: 2,
        params: { marches: ['le-plus-long', 'les-deux-carres', 'conclure-donne',
            'conclure', 'le-sommet', 'probleme'] },
        motsClefs: ['pythagore', 'réciproque', 'rectangle', 'triangle', 'hypoténuse',
            'équerre', 'quatrième', '4ème'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.REPERAGE],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Six marches, et la première ne calcule rien. Le théorème et sa réciproque ne servent pas à la même chose : le théorème part d'un triangle qu'on SAIT rectangle et donne une longueur ; la réciproque part de trois longueurs et dit s'il EST rectangle. Un élève qui les confond écrit « donc BC = 10 » alors qu'on lui donnait BC — il ne lui manque pas un calcul, il lui manque de savoir ce qu'il cherche. D'où la marche d'ouverture : repérer le PLUS LONG côté, sans rien calculer. C'est là que tout se joue, parce que celui qui prend les côtés dans l'ordre de l'énoncé compare n'importe quoi et conclut faux sans qu'aucun de ses calculs soit faux. Vient ensuite la comparaison, puis la conclusion — et le sommet de l'angle droit, qui est toujours EN FACE de l'hypoténuse. La dernière marche dit à quoi ça sert : vérifier un angle droit avec un mètre et rien d'autre."
    },
    {
        id: 'geo-pythagore', title: 'Le Théorème de Pythagore',
        cree: '2026-08-12',
        revisions: [{
            date: '2026-08-19',
            quoi: 'Les deux lignes du milieu ne sont plus des cases d\'un chiffre entre des « ² » '
                + 'imprimés d\'avance : l\'élève écrit la ligne entière, carrés compris, sur un pavé '
                + 'qui porte la touche x².'
        }],
        activityId: 'pythagore-theoreme',
        // LA CALCULATRICE EST OFFERTE ICI. Rémy : « La calculatrice n'a pas à
        // être dans les exercices autre que Pythagore, et le problème de temps
        // distance vitesse. » Ce qui s'apprend est la rédaction — je sais que,
        // or, donc — et le choix entre additionner et soustraire les carrés ;
        // extraire à la main la racine de 1 156 ne vérifie rien de plus et
        // mange le temps qu'on voulait passer à raisonner.
        calculatrice: true,
        // Le générateur sert au PAPIER : les énoncés de calcul, avec la
        // correction en trois lignes.
        // Le générateur sert au PAPIER, et la feuille porte la RÉDACTION :
        // énoncé à gauche — en toutes lettres ou en figure codée —, puis « Je
        // sais que / Or / Donc » et la place d'écrire. Une fiche de Pythagore
        // qui se corrige par un nombre n'apprend pas ce qu'on note.
        generatorId: 'geo.pythagore', printable: 'pythagore',
        // ET LA FEUILLE PORTE LA FIGURE, pas seulement l'énoncé. Rémy :
        // « n'hésite pas à faire des énoncés avec figures ». Le réglage existait
        // — « le texte ET la figure » — et la fiche ne le demandait pas : elle
        // sortait six énoncés en toutes lettres et six colonnes de blanc à leur
        // gauche. Or traduire l'énoncé en figure est le premier geste du
        // chapitre ; la donner toute faite libère le temps pour le second, qui
        // est de choisir entre additionner et soustraire les carrés. Le
        // professeur garde les trois choix dans le panneau.
        printParams: { presentation: 'les-deux' },
        sansRevision: true,
        skills: ['geo.pythagore'],
        // LES MARCHES SE COCHENT, elles ne se choisissent plus une à une dans
        // un menu. Rémy, remarque 145 : « je peux avoir envie de faire la
        // marche 4 et 6 ». Le menu « Progressif / 1 / … / 6 » n'offrait que
        // toutes ou une seule. La liste vient du noyau, où le jeu la lit ; un
        // parcours enregistré avec `niveau: 4` se relit « la 4 seule ».
        params: {},
        paramSchema: [
            paramMarches({ marches: MARCHES_PYTHAGORE, mot: 'marche',
                ancien: ANCIEN_PYTHAGORE }),
            // LES DEUX RÉGLAGES DE L'EAU — remarque 156. Ils ne paraissent que si
            // leur marche est cochée : ailleurs, ce seraient des boutons qui ne
            // changent rien.
            {
                id: 'angleEcrit', type: 'checkbox', label: 'Pari : écrire la mesure de l’angle',
                default: true,
                aide: 'L’angle se voit toujours : un petit carré s’il est droit, un arc sinon. '
                    + 'Décoché, l’élève doit le reconnaître à l’œil avant de parier.',
                visibleSi: (r) => marchesPythagore(r).some(m => m.id === '10')
            },
            {
                id: 'houle', type: 'select', label: 'L’équilibriste : la figure tangue toute seule',
                default: 'aucune',
                options: [
                    { value: 'aucune', label: 'Non' },
                    { value: 'calme', label: 'Calme' },
                    { value: 'houle', label: 'Houle' },
                    { value: 'tempete', label: 'Tempête' }
                ],
                // Rémy : « un numéro d'équilibrisme où il faut essayer de
                // compenser une rotation continue ». Un défi d'adresse : il ne
                // change rien aux maths, il est donc éteint d'office.
                aide: 'Un défi d’adresse : la figure tourne d’elle-même, et l’élève la retient '
                    + 'dans la bande verte pendant que l’eau coule.',
                visibleSi: (r) => marchesPythagore(r).some(m => m.id === '0' || m.id === '10')
            },
            // DEUX PROPOSITIONS, PUIS QUATRE, PUIS LE PAVÉ — remarques 148 et 149.
            // Rémy : « comment mettre sur le début du qcm puis clavier ? », pour
            // l'égalité et chaque ligne du calcul (marches 3, 4 et 5). La v1381
            // l'offrait dans un menu à part ; Rémy : « on n'avait pas fait quelque
            // chose où […] on pouvait avec la barre choisir dans l'étape (on
            // définit), le QCM 2/4 et clavier ? » C'est donc le MÊME bloc
            // qu'ailleurs — « L'exercice s'adapte » ou « Je définis », la frise, la
            // bulle —, sa frise réglée dans UNE marche (`aideParMarche`, plus bas).
            // « Recommencer à chaque marche » n'y est pas : ici, l'escalier
            // recommence toujours.
            ...PARAMS_AIDE.filter(p => p.id !== 'escalierParMarche')
        ],
        // LA FRISE DE « JE DÉFINIS » SE RÈGLE DANS UNE MARCHE — l'une de
        // celles où l'on choisit avant de taper —, et vaut pour chacune
        // (configUI.js, « La frise d'une marche »). La bulle montre l'écran du
        // jeu, non la feuille (`apercuAidePythagore`).
        aideParMarche: [...MARCHES_A_QCM].map(String),
        apercuAide: 'pythagore',
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.REPERAGE], niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME] },
        instruction: "Tout part de l'angle droit : le côté d'en face est l'hypoténuse. Son carré vaut la somme des carrés des deux autres côtés. Chaque niveau ajoute UNE seule chose. Une marche facultative ouvre le chapitre, à cocher : l'élève tourne la figure pour que l'eau du carré de l'hypoténuse remplisse les deux autres — 25 = 16 + 9. Puis montrer l'hypoténuse du doigt, puis la phrase du cours, puis l'égalité, puis les calculs — additionner pour l'hypoténuse, soustraire pour un côté — et enfin la rédaction complète. La racine carrée est la dernière marche : le calcul donne un carré, pas une longueur."
    },
    {
        // L'ATELIER : les vrais instruments, à l'écran. La consigne est posée
        // par l'application (le segment [AB] est déjà là), la construction est
        // libre — compas, équerre, règle, peu importe — et c'est la FIGURE
        // obtenue qui est jugée, pas la méthode employée.
        id: 'geo-atelier-instruments',        cree: '2026-08-12',
        title: 'Atelier de Géométrie : Règle, Équerre et Compas',
        activityId: 'geometrie',
        params: { consigne: 'aleatoire' },
        skills: ['geo.construire.instruments'],
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.REPERAGE], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Les quatre instruments sont en haut de la feuille : règle, équerre, compas, rapporteur. On les prend, on les pose, on les tourne — à la souris comme au doigt — et on trace le long de leur bord. La figure de départ est déjà placée : lis la consigne, construis, puis appuie sur « Valider ma construction ». C'est la figure obtenue qui est jugée, pas l'outil choisi : la médiatrice au compas et la médiatrice à l'équerre valent pareil."
    },
    // DEUX EXERCICES, ET NON QUATRE. Placer et lire sont bien deux gestes —
    // deux activités, qui n'acceptent même pas le même type de réponse — mais
    // « avec des négatifs » n'en est pas un troisième : c'est le réglage
    // « Coordonnées ». `printParams` ne le répète plus, sans quoi la feuille
    // imprimée restait dans les positifs quoi qu'on ait choisi à l'écran.
    {
        id: 'geo-repere-placer', title: 'Placer un Point',
        colonnesPapier: 3,
        cree: '2026-07-28',
        generatorId: 'geo.repere',
        // Sur le papier, UN repère porte SIX points : retracer des axes à
        // chaque question n'apprend rien, et gâche la moitié de la page.
        printable: 'repere', printGeneratorId: 'geo.repere-fiche',
        printParams: { mode: 'placer', points: 6 }, activityId: 'repere',
        params: { relatifs: 'positives', max: 5, mode: 'placer' },
        motsClefs: ['relatifs', 'négatifs', 'abscisse', 'ordonnée', 'coordonnées'],
        // ET IL VA JUSQU'À LA QUATRIÈME. Ce n'est pas un rappel : on ne trace
        // pas une fonction dans un repère qu'on ne sait pas lire, et le bloc 12
        // de la progression de quatrième de Rémy en a besoin tel quel. Le
        // repérage s'arrêtait à la cinquième, donc le chapitre des fonctions
        // n'avait rien pour s'y appuyer.
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.REPERAGE], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Clique dans le repère à l'endroit indiqué par les coordonnées. On lit l'abscisse en premier. "
            + "Le réglage « Coordonnées » fait passer le repère dans les négatifs : attention alors aux signes."
    },
    {
        id: 'geo-repere-lire', title: 'Lire des Coordonnées',
        cree: '2026-07-28',
        generatorId: 'geo.repere',
        // Sur le papier, UN repère porte SIX points : retracer des axes à
        // chaque question n'apprend rien, et gâche la moitié de la page.
        printable: 'repere', printGeneratorId: 'geo.repere-fiche',
        printParams: { mode: 'lire', points: 6 }, activityId: 'repere-lecture',
        params: { relatifs: 'positives', max: 5, mode: 'lire' },
        motsClefs: ['relatifs', 'négatifs', 'abscisse', 'ordonnée', 'coordonnées'],
        // Jusqu'à la quatrième, pour la même raison que « Placer un Point » :
        // lire des coordonnées est le socle du tracé de fonction.
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.REPERAGE], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Lis les coordonnées du point tracé et choisis le bon couple. "
            + "Avec « Coordonnées » sur les relatives, il ne faut plus oublier les signes."
    },

    // --- Les transformations, aux carreaux (fiche 4ᵉ) ---
    //
    // Rémy : « je ne suis pas très chaud pour la géométrie [aux instruments],
    // il faut les manipuler en vrai, pas à l'ordi. Je suis pour le
    // quadrillage. » Le partage est juste, et c'est déjà celui de sa fiche :
    // la moitié de ses exercices se font aux carreaux, l'autre au compas.
    //
    // DEUX ENTRÉES, PARCE QUE CE SONT DEUX CHAPITRES. « Symétrie axiale »
    // ouvre la sixième et ne connaît qu'un miroir ; « Transformations » arrive
    // en cinquième puis en quatrième et en compte quatre. Un exercice unique
    // réglé au cas par cas les aurait fondus l'un dans l'autre, et le rangement
    // par chapitre n'aurait plus rien eu à ranger.
    {
        id: 'geo-symetrie-quadrillage',
        colonnesPapier: 4,
        revisions: [
            {
                date: '2026-08-19',
                quoi: 'Le sens de rotation était annoncé À L\'ENVERS du calcul — consigne et '
                    + 'flèche —, il est corrigé et se dit maintenant « sens direct » ou '
                    + '« indirect ». L\'axe et le centre tombent sur les traits du quadrillage, '
                    + 'et la figure ne pousse plus « Valider » hors de l\'écran en paysage.'
            }
        ], title: 'Le Symétrique aux Carreaux',
        cree: '2026-08-18',
        consignePapier: 'Colorie l\'image de la figure grise par la symétrie d\'axe (d).',
        generatorId: 'geo.transfo.quadrillage', activityId: 'quadrillage',
        printable: 'quadrillage',
        skills: ['geo.transfo.axiale'],
        // Pas d'obliques en sixième : devant une diagonale à 45°, on ne compte
        // plus ni lignes ni colonnes, et la méthode qu'on vient d'apprendre ne
        // sert plus. C'est un autre exercice, et il se règle d'une case.
        params: { genres: ['axiale'], obliques: false, taille: 'moyen' },
        motsClefs: ['symétrie', 'axe', 'miroir', 'quadrillage', 'carreaux', 'image'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.TRANSFORMATIONS],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Clique sur les cases pour colorier l'image ; reclique pour effacer. "
            + "La méthode est toujours la même : UNE case à la fois. Pour chacune, compte les "
            + "carreaux qui la séparent de l'axe rouge, puis reporte le même nombre de l'autre côté. "
            + "Quand ta figure est complète, appuie sur « Valider » — rien n'est jugé avant. "
            + "Le réglage « axes obliques » ajoute les diagonales à 45° : gardez-le décoché tant "
            + "que le miroir droit n'est pas acquis, car on n'y compte plus ni lignes ni colonnes."
    },
    {
        id: 'geo-transfo-quadrillage',
        colonnesPapier: 4,
        revisions: [
            {
                date: '2026-08-19',
                quoi: 'Le sens de rotation était annoncé À L\'ENVERS du calcul — consigne et '
                    + 'flèche —, il est corrigé et se dit maintenant « sens direct » ou '
                    + '« indirect ». L\'axe et le centre tombent sur les traits du quadrillage, '
                    + 'et la figure ne pousse plus « Valider » hors de l\'écran en paysage.'
            },
            {
                date: '2026-08-20',
                quoi: 'Quand les phrases d\'aide sont épuisées, le bouton d\'indice devient '
                    + '« Trace une case » et POSE une case de l\'image, dans l\'ordre de lecture. '
                    + 'L\'élève qui bloque ne bloque pas sur la règle mais sur le premier report, '
                    + 'celui qui n\'a aucun repère avant lui ; une case donnée, et tout le reste se '
                    + 'compte à partir d\'elle. Elle compte dans la figure, mais garde un liseré '
                    + 'orange : on doit distinguer ce qu\'on a trouvé de ce qu\'on a reçu.'
            }
        ], title: 'Tracer l\'Image d\'une Figure',
        cree: '2026-08-18',
        consignePapier: 'Colorie l\'image de la figure grise par la transformation indiquée.',
        generatorId: 'geo.transfo.quadrillage', activityId: 'quadrillage',
        printable: 'quadrillage',
        skills: ['geo.transfo.axiale', 'geo.transfo.centrale', 'geo.transfo.translation', 'geo.transfo.rotation'],
        params: { genres: ['axiale', 'translation', 'centrale', 'rotation'], obliques: true, taille: 'moyen' },
        motsClefs: ['symétrie', 'centrale', 'translation', 'rotation', 'quart de tour',
            'transformation', 'quadrillage', 'pavage'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.TRANSFORMATIONS],
            niveaux: [TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Les quatre transformations du collège, sur le même quadrillage. Ce qui est "
            + "en rouge est la DONNÉE : l'axe (d), le centre O, ou la flèche du vecteur. "
            + "Le réglage « Transformations » choisit lesquelles tomberont — n'en laissez qu'une "
            + "pour travailler un chapitre, toutes les quatre pour une révision, car c'est alors "
            + "de reconnaître laquelle qu'il s'agit. La symétrie centrale et le quart de tour "
            + "se confondent souvent : le demi-tour est une symétrie centrale, jamais une rotation."
    },

    {
        // LE RAYON ET LES MIROIRS — le jeu bonus que Rémy a décrit sans le
        // nommer : « j'aimerai bien un jeu dans ce style avec des lasers et des
        // miroirs, je ne connais pas le nom. C'est un exercice bonus comme le
        // sudoku. »
        //
        // CE QU'IL Y A DE MATHÉMATIQUE DEDANS, ET IL FALLAIT LE CHERCHER. Un
        // miroir posé à 45° change un déplacement horizontal en déplacement
        // vertical : c'est un quart de tour, vu du côté du DÉPLACEMENT plutôt
        // que du côté de la figure. La règle s'énonce en une phrase ; ce qui
        // s'apprend, c'est de l'ENCHAÎNER — après le premier rebond, il faut
        // raisonner sur la nouvelle direction, et c'est là que tout le monde
        // se trompe.
        //
        // ET LE BUDGET EST LE JEU. Sans lui, on couvrirait la grille de miroirs
        // jusqu'à ce que ça marche : le raisonnement disparaîtrait derrière
        // l'essai. Le nombre de miroirs est donc exactement celui qu'il faut, et
        // le geste qui dépasserait est refusé avec sa raison.
        //
        // LE BUDGET N'A PAS SUFFI. Rémy, après avoir joué la première
        // version : « les rayons et les miroirs sont hyper faciles, tu ne peux
        // pas compliquer un peu ». Il avait raison, et la raison est précise :
        // avec UN cristal, on regarde par où il peut être atteint et l'on
        // remonte — un problème à une inconnue. Trois choses ont été ajoutées,
        // et la première est le vrai saut : PLUSIEURS CRISTAUX dans le même
        // trajet. Le rayon ne revient jamais en arrière, donc l'ordre dans
        // lequel il les rencontre est imposé par la figure, et il faut le
        // trouver avant de poser quoi que ce soit. Ensuite les MINES, posées
        // là où l'on file tout droit en oubliant de tourner — un mur annule un
        // trajet qu'on n'avait pas choisi, une mine punit l'erreur qu'on
        // allait faire. Enfin les miroirs VISSÉS, avec lesquels il faut
        // composer.
        //
        // Mesuré, parce qu'une difficulté se mesure : un tâtonneur aveugle —
        // qui pose le premier miroir allumant un cristal de plus, sans jamais
        // rien prévoir — gagnait 100 % des grilles de la première version. Il
        // en gagne encore 100 % au niveau 1, ce qui est voulu, et 25 % au
        // niveau 6. Le test le vérifie à chaque livraison.
        id: 'geo-lasers', title: 'Le Rayon et les Miroirs',
        cree: '2026-09-06',
        generatorId: 'logique.lasers', activityId: 'lasers',
        // Une grille se cherche dans SA grille : « le miroir en haut à droite »
        // n'est pas une question qu'on peut reposer ailleurs. Comme le sudoku,
        // ce jeu entraîne un raisonnement, pas une connaissance.
        sansRevision: true,
        // Cinq grilles : une par niveau coché, et une grille est une question
        // longue. Voir `conseilProgression` dans core/progression.js.
        params: { nbQuestions: 5 },
        motsClefs: ['laser', 'rayon', 'miroir', 'rebond', 'réflexion', 'quart de tour',
            'jeu', 'logique', 'bonus'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.TRANSFORMATIONS],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Un rayon part de l'émetteur et file tout droit. Touche une case pour y "
            + "poser un miroir : une première fois pour « / », une deuxième pour « \\ », une "
            + "troisième pour l'enlever. UN MIROIR FAIT FAIRE UN QUART DE TOUR au rayon — « / » "
            + "envoie vers le HAUT ce qui allait à droite, « \\ » l'envoie vers le BAS. Ton but : "
            + "allumer TOUS les cristaux, et le rayon les traverse — un cristal n'est pas un mur. "
            + "C'est là qu'est la difficulté : le rayon ne revient JAMAIS en arrière, donc l'ordre "
            + "dans lequel il rencontre les cristaux n'est pas au choix, il est imposé par la "
            + "figure. Trouve-le avant de poser quoi que ce soit. Le nombre de miroirs est COMPTÉ : "
            + "on ne peut pas en semer partout. Méfie-toi des ÉTOILES ROUGES : ce sont des mines, "
            + "et elles sont posées exactement là où le rayon file quand on oublie de le faire "
            + "tourner — s'il en touche une, tout s'éteint. Les blocs gris, eux, arrêtent le rayon, "
            + "et les miroirs DORÉS sont vissés : ils ne bougent pas, il faut faire avec leur "
            + "rebond. Le moyen sûr est de suivre le rayon du doigt, case après case. Rien à "
            + "valider : les cristaux s'allument tout seuls quand le rayon les atteint."
    },

    {
        // LE JEU QUI FAIT FAIRE DES QUARTS DE TOUR SANS LE DIRE.
        //
        // Rémy, capture d'écran d'un jeu mobile à l'appui : « j'aimerais bien
        // avoir un jeu dans ce style-là, il faut tourner des tuyaux pour faire
        // un chemin. » Et, sur ce qu'il en attend : le jeu reste un jeu, et un
        // réglage de plus compte les quarts de tour.
        //
        // IL EST RANGÉ DANS LES TRANSFORMATIONS, ET CE N'EST PAS UN HABILLAGE.
        // Chaque appui EST un quart de tour : l'élève en fait cent dans une
        // partie, et il finit par anticiper — « celui-là, c'est un quart à
        // gauche, pas trois à droite ». C'est exactement ce que demande la
        // compétence, et c'est le seul exercice du catalogue où le quart de
        // tour se fait au doigt plutôt qu'au crayon.
        id: 'geo-tuyaux', title: 'Le Circuit d\'Eau',
        cree: '2026-09-06',
        generatorId: 'logique.tuyaux', activityId: 'tuyaux',
        // Une grille se cherche dans SA grille : « la pièce en haut à droite »
        // n'est pas une question qu'on peut reposer ailleurs. Comme le sudoku
        // et le binairo, ce jeu entraîne un raisonnement, pas une connaissance.
        sansRevision: true,
        // Quatre grilles : une par niveau coché, et une grille est une question
        // longue. Voir `conseilProgression` dans core/progression.js.
        params: { nbQuestions: 4 },
        motsClefs: ['quart de tour', 'rotation', 'tuyaux', 'circuit', 'jeu', 'logique'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.TRANSFORMATIONS],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Touche un tuyau : il fait un quart de tour. L'eau part de la pastille "
            + "blanche et doit atteindre TOUTES les cases sans une seule fuite — une goutte "
            + "tombe partout où un tuyau plein s'ouvre dans le vide. Le bouton « ↻ » change le "
            + "sens des quarts de tour, et c'est lui qui rend le dernier niveau intéressant : "
            + "les quarts de tour y sont COMPTÉS, avec un budget à ne pas dépasser, et trois "
            + "quarts de tour à droite valent un seul quart de tour à gauche. Rien à valider : "
            + "le circuit se déclare gagné quand l'eau arrive partout."
    },

    {
        // LA TRANSLATION SEULE, ET LA FLÈCHE QUI SE DÉPLACE.
        //
        // Rémy : « j'aimerais bien un exercice juste avec les translations où la
        // flèche démarre d'un sommet de la figure puis après à un autre endroit. »
        //
        // C'est un exercice à part, et non un réglage de « Tracer l'Image » :
        // les deux poses de la flèche forment une PROGRESSION qui n'a de sens
        // que sur la translation. Partant d'un sommet, la flèche montre où va ce
        // sommet-là — on suit la pointe, on pose la première case, le reste se
        // recopie. Posée ailleurs, elle ne touche plus rien, et il faut avoir
        // compris qu'un vecteur est un DÉPLACEMENT, pas un trajet entre deux
        // points donnés. C'est précisément la marche que les élèves ratent, et
        // elle méritait sa propre porte d'entrée.
        id: 'geo-translation-fleche',
        colonnesPapier: 4,
        title: 'La Flèche qui Glisse',
        cree: '2026-09-01',
        consignePapier: 'Colorie l\'image de la figure grise par la translation que montre la flèche.',
        generatorId: 'geo.transfo.quadrillage', activityId: 'quadrillage',
        printable: 'quadrillage',
        skills: ['geo.transfo.translation'],
        // L'alternance par défaut : une question sur deux part d'un sommet.
        // C'est en voyant les deux poses se suivre qu'on comprend ce que la
        // seconde enlève.
        params: { genres: ['translation'], fleche: 'melange', motsDuVecteur: false, taille: 'moyen' },
        motsClefs: ['translation', 'vecteur', 'flèche', 'glisser', 'quadrillage',
            'carreaux', 'déplacement'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.TRANSFORMATIONS],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: "La translation, et elle seule. La flèche rouge donne le déplacement : "
            + "toutes les cases font EXACTEMENT le même, sans tourner ni se retourner. "
            + "Le réglage « D'où part la flèche » est la vraie progression de l'exercice. "
            + "Partant d'un sommet de la figure, elle montre où va ce sommet-là, et il n'y a "
            + "qu'à la suivre. Posée ailleurs sur le quadrillage, elle ne touche plus rien : "
            + "il faut alors avoir compris qu'un vecteur est un déplacement, et non un trajet "
            + "entre deux points précis. Commencez par les sommets, passez au mélange, "
            + "finissez par « posée ailleurs »."
    },

    // ── LA RELATION DE CHASLES — seconde ────────────────────────────────
    // Rémy, 6 décembre : « As tu fais des exercices sur la relation de
    // Chasles ? » — non. Puis « Le 1 » (les vecteurs) et « Je te donne des
    // idées », avec l'exercice 69 de son manuel : un pavage de
    // parallélogrammes, « Compléter les égalités suivantes par la lettre qui
    // convient » (core/generators/vecteursPavage.js, deux exercices : mettre
    // bout à bout, puis multiplier). On LIT le pavage et l'on NOMME un point —
    // rien ne se trace (la ligne rouge).
    //
    // Puis « Classe seconde », « Oui mais fais aussi des exercices
    // classiques » : ceux du tableau, lettres seules — simplifier, compléter,
    // décomposer, le parallélogramme et le milieu (vecteursCalcul.js). Rangés
    // EN PREMIER : c'est par eux qu'on ouvre le chapitre, le pavage vient après.
    {
        id: 'geo-vecteurs-calcul',
        cree: '2026-12-06',
        title: 'Simplifier avec Chasles',
        generatorId: 'geo.vecteurs-calcul', activityId: 'buttons',
        printable: 'vecteursCalcul',
        skills: ['geo.vecteur.chasles'],
        motsClefs: ['vecteur', 'vecteurs', 'Chasles', 'relation de Chasles', 'simplifier',
            'vecteur nul', 'opposé', 'parallélogramme', 'milieu', 'somme de vecteurs'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.VECTEURS],
            niveaux: [TAGS.NIVEAU.SECONDE]
        },
        instruction: 'Les exercices du tableau, lettres seules : AB + BC = AC. Quand les '
            + 'lettres ne se touchent pas, on remet la somme dans l\'ordre ; quand il y a un '
            + 'moins, on retourne le vecteur (− AB = BA). Le vecteur nul vient d\'un chemin qui '
            + 'revient à son départ — et seulement de lui. Chaque indice DESSINE la chaîne de '
            + 'flèches mises bout à bout.'
    },
    {
        id: 'geo-vecteurs-chasles',
        cree: '2026-12-06',
        title: 'La Relation de Chasles',
        generatorId: 'geo.vecteurs-pavage', activityId: 'buttons',
        printable: 'vecteursPavage',
        skills: ['geo.vecteur.chasles'],
        params: { marches: ['chasles', 'somme', 'debut', 'difference'] },
        motsClefs: ['vecteur', 'vecteurs', 'Chasles', 'relation de Chasles', 'somme de vecteurs',
            'différence', 'opposé', 'pavage', 'parallélogramme'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.VECTEURS],
            niveaux: [TAGS.NIVEAU.SECONDE]
        },
        instruction: 'Sur le pavage, chaque égalité a une lettre qui manque : on la trouve en '
            + 'suivant les flèches avec le doigt, le long des côtés. AB + BC = AC : quand les '
            + 'lettres du milieu se touchent, on garde la première et la dernière. Quand elles '
            + 'ne se touchent pas, on DÉPLACE le second vecteur pour qu\'il parte du bout du '
            + 'premier. Et soustraire un vecteur, c\'est ajouter la même flèche retournée.'
    },
    {
        id: 'geo-vecteurs-multiples',
        cree: '2026-12-06',
        title: 'Multiples et Combinaisons de Vecteurs',
        generatorId: 'geo.vecteurs-pavage', activityId: 'buttons',
        printable: 'vecteursPavage',
        skills: ['geo.vecteur.multiple'],
        params: { marches: ['multiple', 'combinaison'] },
        motsClefs: ['vecteur', 'vecteurs', 'colinéaire', 'multiple', 'combinaison linéaire',
            'Chasles', 'pavage', 'coefficient'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.VECTEURS],
            niveaux: [TAGS.NIVEAU.SECONDE]
        },
        instruction: 'P… = −2/3 IL, A… = 3AE + 2AB : le coefficient dit combien de fois on fait '
            + 'le trajet, et son SIGNE dit dans quel sens — négatif, on retourne la flèche. Une '
            + 'combinaison se lit morceau par morceau, puis bout à bout depuis le point de départ : '
            + 'c\'est encore Chasles.'
    },

    {
        // LA COURSE DE VECTEURS, demandée par Rémy : « j'aimerais bien le jeu
        // course de vecteur Vector Racer / Racetrack ».
        //
        // Le jeu de course sur papier quadrillé, avec sa règle en une phrase :
        // la voiture GARDE sa vitesse d'un tour sur l'autre, et l'on ne choisit
        // que comment la changer — d'une case au plus sur chaque axe. Un
        // déplacement d'un tour est donc exactement une translation de vecteur
        // (vx ; vy), et le tour suivant ajoute l'accélération à ce vecteur.
        // Toute la leçon sur les vecteurs est dans le jeu, et personne n'a
        // besoin qu'on la lui récite après y avoir joué deux fois.
        //
        // À DEUX SUR LA MÊME TABLETTE, ou contre le robot — qui, lui, cherche
        // vraiment le plus court chemin (parcours en largeur sur position ET
        // vitesse), et qu'on peut rendre « mou » pour laisser une chance.
        id: 'geo-course-vecteurs', title: 'La Course de Vecteurs',
        cree: '2026-08-20',
        activityId: 'course-vecteurs',
        // UNE QUESTION, C'EST UNE COURSE. Le meneur compte les tentatives pour
        // arrêter l'étape : à dix, la série se terminait au dixième virage,
        // avant la ligne d'arrivée. Trois courses font une séance honnête.
        params: { piste: 'echauffement', adversaire: 'seul', robot: 'moyen', nbQuestions: 3 },
        paramSchema: [
            {
                id: 'piste', type: 'select', label: 'La piste', default: 'echauffement',
                aide: 'L\'Échauffement est une ligne droite et un virage. La Chicane enchaîne deux '
                    + 'virages en sens contraire. Le Grand Tour ajoute un couloir étroit, où '
                    + 'arriver vite ne sert à rien si l\'on n\'arrive pas placé.',
                options: [
                    { value: 'echauffement', label: 'L\'Échauffement — un seul virage' },
                    { value: 'chicane', label: 'La Chicane — deux virages opposés' },
                    { value: 'circuit', label: 'Le Grand Tour — trois virages' },
                    { value: 'toutes', label: 'Au hasard' }
                ]
            },
            {
                id: 'adversaire', type: 'select', label: 'Contre qui', default: 'seul',
                aide: 'Seul, on court après le record théorique de la piste — le nombre de tours '
                    + 'du meilleur parcours possible, calculé et affiché. À deux, on joue sur la '
                    + 'même tablette, chacun son tour.',
                options: [
                    { value: 'seul', label: 'Seul, contre le record' },
                    { value: 'robot', label: 'Contre le robot' },
                    { value: 'deux', label: 'À deux sur la même tablette' }
                ]
            },
            {
                id: 'robot', type: 'select', label: 'Le robot', default: 'moyen',
                aide: 'Un robot parfait gagne toujours, et un jeu qu\'on ne peut pas gagner ne '
                    + 'se joue pas deux fois. « Facile » et « moyen » lui font perdre des tours '
                    + 'exprès, sans jamais le faire sortir de la piste.',
                options: [
                    { value: 'facile', label: 'Facile — il flâne' },
                    { value: 'moyen', label: 'Moyen' },
                    { value: 'fort', label: 'Sans pitié — le parcours parfait' }
                ]
            }
        ],
        skills: ['geo.transfo.translation', 'geo.repere.coord'],
        motsClefs: ['vecteur', 'translation', 'coordonnées', 'course', 'quadrillage',
            'vitesse', 'accélération', 'relatifs'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.TRANSFORMATIONS],
            niveaux: [TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: 'La voiture garde sa vitesse d\'un tour sur l\'autre : tu ne choisis que '
            + 'comment la changer, d\'une case au plus vers la gauche ou la droite, et d\'une '
            + 'case au plus vers le haut ou le bas. Les neuf points montrent où tu arriverais '
            + 'pour chacun des neuf choix — ceux qui sont barrés en rouge t\'enverraient dans le '
            + 'décor. Au clavier, le pavé numérique EST le carré des neuf points. Le piège est '
            + 'toujours le même : il faut freiner AVANT le virage, jamais dedans.'
    },

    {
        // LA MOSAÏQUE DES TRANSFORMATIONS — et pourquoi c'est un TROISIÈME
        // exercice, à côté de « Tracer l'image » et de « Symétrique par rapport
        // à quoi ».
        //
        // RÉMY, photo de sa fiche à l'appui : « je sais que l'on a déjà un
        // exercice sur les transformations mais tu pourrais refaire ce pavage et
        // poser différentes questions et si l'élève se trompe, lui compter faux
        // mais aussi montrer la transformation ».
        //
        // LES TROIS QUESTIONS NE SE RESSEMBLENT PAS, et c'est l'ordre d'un
        // chapitre :
        //
        //   TRACER L'IMAGE        on donne la règle, l'élève l'APPLIQUE.
        //   PAR RAPPORT À QUOI    on donne le résultat, l'élève RETROUVE la règle.
        //   LA MOSAÏQUE           on donne la règle et une mosaïque entière, et
        //                         l'élève doit SUIVRE la pièce des yeux.
        //
        // La troisième est la plus difficile des trois, et c'est celle d'un
        // contrôle : rien à tracer, rien à comparer, il faut tenir une figure,
        // un centre et un sens dans sa tête à la fois.
        //
        // ET LA CORRECTION EST UNE ANIMATION, parce qu'écrire « c'était la 9 »
        // n'apprend rien ici : l'élève voit bien que ce n'est pas ce qu'il a
        // touché, et il ne sait toujours pas pourquoi. Ce qui lui manque est le
        // TRAJET — voir sa pièce passer de l'autre côté de l'axe et se poser.
        id: 'geo-mosaique', title: 'La Mosaïque des Transformations',
        cree: '2026-10-06',
        // PLUSIEURS QUESTIONS POUR UN MÊME TABLEAU, demandé par Rémy dans sa
        // revue du catalogue.
        //
        // La feuille écrivait « Quelle est l'image de la pièce 10 par la
        // symétrie de centre K ? » suivi d'un pointillé, et RIEN d'autre — ni
        // mosaïque, ni pièces, ni point K. La question était insoluble, et elle
        // occupait quand même sa place : le défaut qu'il avait déjà relevé sur
        // les quatre fiches de géométrie.
        //
        // `colonnesPapier` est parti avec : ce n'est plus une colonne de
        // questions écrites, c'est un DESSIN avec ses questions à côté.
        printable: 'mosaique', printGeneratorId: 'geo.mosaique-fiche',
        generatorId: 'geo.transfo.pavageImage', activityId: 'pavage-image',
        skills: ['geo.transfo.axiale', 'geo.transfo.centrale',
            'geo.transfo.translation', 'geo.transfo.rotation'],
        params: { genres: ['axiale', 'centrale', 'translation', 'rotation'], montrer: 'si-faux' },
        motsClefs: ['pavage', 'mosaïque', 'image', 'symétrie', 'axe', 'centre',
            'translation', 'vecteur', 'rotation', 'quart de tour', 'transformation'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.TRANSFORMATIONS],
            niveaux: [TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Une pièce de la mosaïque est allumée, et l'énoncé donne une "
            + "transformation. Touche la pièce sur laquelle elle se pose. L'axe, le centre "
            + "ou le vecteur sont tracés sur le dessin : ils font partie de l'énoncé. Le "
            + "conseil qui change tout : ne suis pas la pièce entière, choisis UN de ses "
            + "coins et cherche où il tombe — le reste se recopie. Si tu te trompes, la "
            + "pièce fera le trajet sous tes yeux."
    },
    {
        // L'EXERCICE INVERSE DU PRÉCÉDENT, et c'est tout son intérêt. Tracer,
        // c'est appliquer une règle qu'on vous donne ; reconnaître, c'est la
        // retrouver. Encore faut-il demander la bonne chose : une première
        // version demandait le GENRE de transformation, ce que Rémy a jugé
        // « pas terrible » — et il avait raison. Nommer la famille ne demande
        // que de reconnaître une allure ; trouver L'ÉLÉMENT — cette droite-là,
        // ce point-là — demande de savoir qu'il passe au MILIEU de chaque paire
        // de points correspondants. C'est la définition, et c'est elle qu'on
        // travaille.
        id: 'geo-pavage', title: 'Symétrique par Rapport à Quoi ?',
        colonnesPapier: 3,
        cree: '2026-08-18',
        // UNE RÉVISION SE NOTE QUAND L'EXERCICE CHANGE DE NATURE, jamais pour
        // une faute d'orthographe : sinon la liste devient un journal de
        // commits, et l'on ne voit plus ce qui compte.
        revisions: [
            {
                date: '2026-08-19',
                quoi: 'La question change : au lieu de nommer la famille de la transformation, '
                    + 'on cherche PAR RAPPORT À QUOI. Trois façons de répondre — choisir le nom, '
                    + 'cliquer la droite sur le dessin, écrire son équation.'
            }
        ],
        consignePapier: 'Écris par rapport à quelle droite ou à quel point les deux pièces sont symétriques.',
        generatorId: 'geo.transfo.pavage', activityId: 'symetrie-element',
        printable: 'pavage',
        skills: ['geo.transfo.reconnaitre'],
        params: { especes: ['axe', 'point'], taille: 'moyen' },
        motsClefs: ['pavage', 'symétrie', 'axe', 'centre', 'par rapport à',
            'reconnaître', 'médiatrice', 'milieu', 'damier'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.TRANSFORMATIONS],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: "Plusieurs droites et plusieurs points sont tracés sur le pavage, tous de la "
            + "même façon : un seul envoie la première pièce sur la seconde. La méthode tient en "
            + "deux gestes. D'abord, la figure a-t-elle été RETOURNÉE, comme dans un miroir ? "
            + "Si oui, cherche une droite ; sinon, elle a fait un demi-tour, cherche un point. "
            + "Ensuite, prends UN point et son image : ce que tu cherches est au MILIEU des deux. "
            + "Le réglage « Comment on répond » donne trois marches — choisir parmi les noms, "
            + "cliquer l'élément sur le dessin, écrire son équation. En progressif, l'exercice "
            + "les monte tout seul. Aucune question n'a deux réponses : les paires reliées par "
            + "plusieurs éléments sont écartées avant d'être posées."
    },

    // --- Angle Master : le rapporteur interactif ---
    {
        // Mesurer et construire sont les deux sens du même geste, et le
        // générateur les offre depuis toujours dans son réglage « Question » —
        // qui propose même de les ALTERNER, ce qu'aucune des deux entrées
        // séparées ne permettait d'atteindre.
        id: 'geo-estimer-angle', title: 'À vue d\'œil',
        cree: '2026-11-05',
        generatorId: 'geo.estimerAngle', activityId: 'estimer-angle',
        // SUR LE PAPIER, L'EXERCICE SE DOUBLE : l'élève écrit d'abord son
        // estimation, puis mesure au rapporteur et note l'écart. C'est le même
        // travail, et c'est là qu'il prend tout son sens — l'estimation sert à
        // CONTRÔLER la mesure, et sur la feuille les deux sont côte à côte.
        printable: 'estimerAngle',
        params: { niveau: '1', premierCote: 'auto', tolerance: 5 },
        motsClefs: ['estimer', 'angle', 'degrés', 'à vue d\'œil', 'ordre de grandeur',
            'repère', 'droit', 'plat', 'points'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ANGLES],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "PAS D'INSTRUMENT, PAS DE GRADUATIONS : tu regardes l'angle et tu paries sa mesure. Plus tu es près, plus tu marques de points — cent si tu tombes pile, et huit de moins par degré d'écart. Après ton pari, ton trait apparaît en pointillé sur l'angle vrai, et l'écart se voit : c'est lui qui te construit un repère pour la fois d'après. LA MÉTHODE : situe d'abord l'angle par rapport au coin d'une feuille, qui fait 90°, puis affine. Un angle plat en fait 180 ; la moitié d'un droit, 45. Le réglage « Angles proposés » passe des repères (30, 45, 60, 90…) à n'importe quel angle, puis aux angles rentrants ; « Premier côté » décide si un des côtés reste horizontal — dès qu'il ne l'est plus, il n'y a plus de repère extérieur et c'est l'angle lui-même qu'on estime."
    },
    {
        id: 'geo-angles', title: 'Angle Master',
        colonnesPapier: 3,
        cree: '2026-08-04',
        revisions: [{
            date: '2026-08-19',
            quoi: 'Un seul doigt posé à côté du rapporteur tire la feuille (le pinch reste), '
                + 'la loupe bloque ce déplacement, et la mesure se tape sur un pavé en page — '
                + 'le clavier de la tablette recouvrait la figure qu\'on est en train de mesurer.'
        }, {
            date: '2026-08-20',
            quoi: 'Le pavé de chiffres passe AVANT la barre d\'aide : posé après, ses quarante-cinq '
                + 'pixels suffisaient à pousser hors de l\'écran la rangée qui porte le 0 et le OK. '
                + 'La figure devient élastique au lieu d\'avoir une hauteur fixe, et tout tient '
                + 'jusque sur un écran de 320 × 568 — indice et « Montre-moi » côte à côte compris.'
        }],
        generatorId: 'geo.angles', activityId: 'angles',
        // C'est l'exercice qu'un écran ne remplace pas : le rapporteur de
        // plastique se pose de travers, et c'est en le redressant qu'on
        // comprend à quoi sert son repère central.
        printable: 'angles',
        params: { mode: 'mesurer', plage: 'tous', tolerance: 3 },
        motsClefs: ['mesurer', 'construire', 'rapporteur', 'aigu', 'obtus', 'degrés'],
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ANGLES], niveaux: [TAGS.NIVEAU.SIXIEME] },
        instruction: "Estime d'abord si l'angle est aigu ou obtus, puis mesure-le : déplace le rapporteur sur le sommet, tourne-le par ses poignées pour aligner le zéro, et saisis la valeur lue. Le réglage « Question » passe à la construction — placer le rapporteur, repérer la graduation, amener le côté rouge dessus — ou fait alterner les deux."
    },
    {
        id: 'geo-chat-geometre', title: 'Le Chat Géomètre',
        cree: '2026-08-05',
        // DES MOTS-CLEFS AJOUTÉS LE 16 NOVEMBRE, ET VOICI POURQUOI. Rémy
        // demandait ce qui manquait au programme ; un inventaire a répondu
        // « rien en algorithmique », ce qui était faux — cet exercice et
        // « L'Automate » font les deux moitiés du thème. Ils avaient été
        // ratés parce qu'ils n'avaient AUCUN mot-clef, et que ni leur titre
        // ni leur instruction ne disent « scratch » ou « algorithmique ».
        // `rechercheUI.js` indexe titre + mots-clefs + instruction : ces deux
        // mots-là ne sortaient donc rien, alors que le logiciel les fait.
        // L'exercice reste rangé dans les ANGLES, qui est ce qu'il enseigne ;
        // on ne change que ce par quoi on le trouve.
        motsClefs: ['scratch', 'algorithmique', 'programmation', 'programmer',
            'blocs', 'boucle', 'répéter', 'robot', 'angle', 'tracé'],
        generatorId: 'geo.scratch', activityId: 'scratch',
        // SUR LE PAPIER, ON RENVERSE L'EXERCICE : le programme est donné, la
        // figure est à tracer. Tant qu'on peut lancer, on ne prévoit pas ; ici
        // rien ne s'exécute, et c'est exactement le « programme de
        // construction » du brevet.
        printable: 'chat', printGeneratorId: 'geo.chat-fiche',
        // PAS DE `niveau` ICI. Il épinglait la feuille sur une bande de
        // figures ; depuis que la fiche a sa colonne de cases, ne rien
        // dire veut dire « les trois bandes », c'est-à-dire une feuille
        // qui part du carré et finit sur l'étoile. `quoi` reste, lui :
        // « mélangés » y veut dire un tirage à chaque figure, et c'est
        // justement ce que des cases ne savent pas dire.
        printParams: { quoi: 'melange' },
        consignePapier: "Trace au crayon, côté par côté, en comptant les carreaux.",
        params: { depart: 1, saisie: 'auto' },
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ANGLES], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Programme le chat pour qu'il repasse la figure : pose des blocs « avancer » et « tourner », puis lance. Dix-sept figures, du trait unique à la rosace, sur un quadrillage où un carreau vaut 10 pas (ou 1 pas, au choix du professeur) : on compte les carreaux, et c'est le tracé obtenu qui compte, pas la forme du programme."
    },
    {
        // LE STUDIO, QUI A REMPLACÉ L'ATELIER LIBRE le 24 décembre. Rémy : « que
        // tu ajoutes les fonctions qui n'y sont pas variables comprise pour que
        // l'on ait presque comme le scratch d'origine ». L'identifiant est resté :
        // les séances et les liens déjà donnés ouvrent le studio. Les vingt et une
        // figures du Chat Géomètre, juste au-dessus, n'ont pas bougé.
        id: 'geo-chat-libre', title: 'Le studio Scratch',
        cree: '2026-08-06',
        motsClefs: ['scratch', 'algorithmique', 'programmation', 'programmer', 'variable', 'liste',
            'blocs', 'boucle', 'répéter', 'atelier', 'libre', 'rosace', 'lutin', 'jeu', 'chat géomètre'],
        activityId: 'studio-scratch',
        skills: ['geo.figure.programme'],
        // On y crée : rien à réviser, rien à noter.
        sansRevision: true,
        params: { depart: '' },
        paramSchema: [
            {
                id: 'depart', type: 'select', label: 'Pour commencer',
                aide: 'Ce que l\'élève trouve en ouvrant. Son propre projet s\'enregistre tout seul sur son appareil, et il le retrouve à la fois suivante.',
                options: [
                    { value: '', label: 'Son dernier projet, ou une page vide' },
                    { value: 'rosace', label: 'Un exemple : la rosace (boucles et stylo)' },
                    { value: 'polygones', label: 'Un exemple : un bloc « polygone » (blocs fabriqués)' },
                    { value: 'table', label: 'Un exemple : la table de multiplication (variables, questions)' },
                    { value: 'moyenne', label: 'Un exemple : la moyenne d\'une liste (listes)' },
                    { value: 'balle', label: 'Un exemple : le jeu de la balle (conditions, capteurs)' }
                ],
                default: ''
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ANGLES], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME] },
        instruction: "Programme ce que tu veux : fais glisser les blocs, serre-les, et clique sur le drapeau vert. Variables, listes, conditions, messages, clones, stylo : tout y est. Le menu « Projet » a cinq exemples à ouvrir et à modifier. Ton travail s'enregistre tout seul sur cet appareil."
    },
    {
        id: 'geo-galactic', title: 'Galactic : Tir aux Angles',
        cree: '2026-08-04',
        activityId: 'galactic', skills: ['geo.angles.mesure'],
        params: { startLevel: 1, lives: 3 },
        paramSchema: [
            { id: 'startLevel', type: 'number', label: 'Niveau de départ', min: 1, max: 6, default: 1 },
            { id: 'lives', type: 'number', label: 'Vies', min: 1, max: 5, default: 3 }
        ],
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ANGLES], niveaux: [TAGS.NIVEAU.SIXIEME] },
        instruction: "Un ennemi apparaît au-dessus d'un rapporteur géant : lis l'angle sur la bonne échelle, tape-le au clavier et tire ! Attention aux niveaux à échelle inversée où le canon tire à 180 − x, aux astéroïdes qui bloquent les tirs, et aux cibles mouvantes."
    },
    {
        // LE PLAN NE BOUGE PAS, LA VOITURE TOURNE. Toute la difficulté est là :
        // quand la voiture descend, sa gauche est à DROITE de l'écran. Un plan
        // qui pivoterait avec le véhicule — comme un GPS — supprimerait
        // l'exercice au lieu de l'aider.
        id: 'geo-ville', title: 'Le Plan de Ville',
        cree: '2026-08-11',
        activityId: 'ville', skills: ['geo.espace.deplacement', 'geo.espace.orientation'],
        params: { taille: 'moyen', capNord: false },
        paramSchema: [
            {
                id: 'taille', type: 'select', label: 'Taille de la ville',
                aide: 'Plus la ville est grande, plus il y a de virages à enchaîner sans se tromper.',
                options: [
                    { value: 'petit', label: '4 × 4 — deux virages' },
                    { value: 'moyen', label: '5 × 5 — trois virages' },
                    { value: 'grand', label: '6 × 5 — quatre virages' }
                ],
                default: 'moyen'
            },
            {
                id: 'capNord', type: 'checkbox', label: 'Toujours partir vers le haut',
                aide: 'Départ vers le haut du plan : tant que la voiture monte, sa gauche est celle de l\'écran. À décocher dès que le mécanisme est compris — c\'est en descendant qu\'on apprend.',
                default: false
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ESPACE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME] },
        instruction: "Conduis la voiture jusqu'au lieu demandé en suivant la feuille de route : « prends la deuxième à gauche », « puis la première à droite ». Les trois boutons — et les flèches du clavier — sont ceux du CONDUCTEUR : quand la voiture descend, sa gauche est à droite de l'écran. Avant chaque virage, demande-toi dans quel sens elle roule. Et « la deuxième à gauche » compte les rues qui partent à gauche, pas les carrefours."
    },
    {
        // CODER LA FIGURE. L'exercice que Rémy a décrit : un quadrilatère, ses
        // diagonales, et des marques à poser dessus.
        //
        // Ce n'est pas un exercice de reconnaissance — la figure est NOMMÉE
        // dans la consigne. C'est un exercice de PROPRIÉTÉS : savoir qu'un
        // losange est nommé losange ne sert à rien tant qu'on ne sait pas ce
        // que cela oblige. Le codage force à le dire, segment par segment, et
        // il ne pardonne pas l'à-peu-près : une marque de plus affirme une
        // égalité fausse, une marque de moins en oublie une vraie.
        id: 'geo-coder-figure', title: 'Code la figure',
        cree: '2026-08-24',
        activityId: 'codage',
        // La même figure à l'écran et sur la feuille : le codage se fait au
        // crayon depuis toujours, et c'est l'exercice qu'on photocopie.
        generatorId: 'geo.codage', printable: 'codage',
        params: { familles: ['carre', 'rectangle', 'losange', 'parallelogramme'], diagonales: true, penchee: 'parfois' },
        skills: ['geo.figures.coder'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.REPERAGE],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Code la figure : pose la MÊME marque sur les segments qui ont la même longueur, et le petit carré sur les angles droits. Glisse un symbole depuis la palette, ou touche directement un segment — la marque défile alors : un trait, deux traits, trois traits, la croix, rien. Les diagonales comptent pour deux segments chacune, coupés au point O. Commence par faire le tour des côtés, puis compare les deux diagonales entre elles, et finis par les angles. Attention : une marque n'est pas une décoration, elle AFFIRME une égalité — deux segments de longueurs différentes ne peuvent pas porter la même."
    },
    // LES TRIANGLES PARTICULIERS, DANS LES DEUX SENS (remarque 238). Rémy : « on
    // n'a pas d'exercice de codage de triangle particulier ou réciproquement
    // si ? », puis « les 2 ». Ils partagent la fabrique de leurs figures
    // (core/generators/codageTriangle.js) : la figure qu'on code dans l'un est
    // celle qu'on lit dans l'autre.
    {
        id: 'geo-coder-triangle', title: 'Code le Triangle',
        cree: '2026-12-19',
        // La même activité que « Code la figure » : la palette, le petit carré,
        // la correction qui dit ce qui cloche. Seule la figure change.
        activityId: 'codage',
        generatorId: 'geo.codage-triangle', printable: 'codageTriangle',
        params: { familles: ['tri-isocele', 'tri-equilateral', 'tri-rectangle', 'tri-rectangle-isocele'], penchee: 'parfois' },
        skills: ['geo.triangles.coder'],
        motsClefs: ['triangle', 'isocèle', 'équilatéral', 'rectangle', 'codage', 'coder', 'angle droit'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.REPERAGE],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Le triangle est NOMMÉ — « isocèle en B », « rectangle en C » — et l'élève pose son codage : la même marque sur les côtés de même longueur, le petit carré sur l'angle droit. Le sommet principal est tiré au hasard, pour qu'on apprenne une propriété (« les deux côtés qui partent de B ») et non une place. Un côté égal à aucun autre — la base d'un isocèle, l'hypoténuse — ne se code pas : une marque seule n'affirme rien, et la correction le dit."
    },
    {
        id: 'geo-nature-triangle', title: 'Quel est ce Triangle ?',
        cree: '2026-12-19',
        generatorId: 'geo.nature-triangle', activityId: 'buttons',
        printable: 'natureTriangle',
        consignePapier: 'Donne la nature la plus précise de chaque triangle. On ne lit que le codage.',
        params: { familles: ['tri-isocele', 'tri-equilateral', 'tri-rectangle', 'tri-rectangle-isocele', 'tri-quelconque'], penchee: 'parfois' },
        skills: ['geo.triangles.reconnaitre'],
        motsClefs: ['triangle', 'isocèle', 'équilatéral', 'rectangle', 'quelconque', 'nature', 'codage', 'lire'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.REPERAGE],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "L'inverse de « Code le Triangle » : le triangle est CODÉ, l'élève dit sa nature la plus précise, sommet compris (« isocèle en A »). Les leurres sont les erreurs de la classe : « équilatéral » quand deux côtés seulement sont marqués, « isocèle » seul pour un rectangle isocèle, le mauvais sommet. « Quelconque » montre un angle qui A L'AIR droit, sans petit carré : la figure est à l'échelle, il ne l'est vraiment pas — on lit le codage, pas l'impression."
    },
    {
        // LE LABYRINTHE DES NOMBRES. La seconde image envoyée par Rémy : la
        // couverture d'un recueil de « number mazes ».
        //
        // Le nombre d'une case n'est pas une étiquette, c'est un ORDRE : sur
        // un 3, on saute de trois cases. Les murs n'existent pas — ce qui
        // bloque, c'est l'arithmétique. Une case portant 4 au milieu d'une
        // grille de cinq est une impasse, non parce qu'on l'a fermée, mais
        // parce que quatre cases dans n'importe quelle direction tombent hors
        // du plateau. C'est ce qui le distingue des deux autres labyrinthes du
        // logiciel, où l'on bute sur des cloisons.
        id: 'geo-laby-nombres', title: 'Le labyrinthe des nombres',
        cree: '2026-08-24',
        activityId: 'laby-nombres',
        generatorId: 'logique.laby-nombres', printable: 'laby-nombres',
        params: { taille: 'moyen', montrerSauts: true },
        paramSchema: [
            {
                id: 'taille', type: 'select', label: 'La grille',
                aide: 'Plus la grille est grande, plus les sauts sont longs et plus il faut anticiper : un saut mène vite dans un coin d\'où plus rien ne part.',
                options: [
                    { value: 'petit', label: '5 × 5 — pour découvrir' },
                    { value: 'moyen', label: '6 × 6 — la taille habituelle' },
                    { value: 'grand', label: '7 × 7 — il faut anticiper' },
                    { value: 'geant', label: '8 × 8 — pour ceux qui aiment ça' }
                ],
                default: 'moyen'
            },
            {
                id: 'montrerSauts', type: 'checkbox', label: 'Montrer les sauts possibles',
                // Rien ne s'éclaire en vert sur une photocopie : c'est une aide
                // de l'écran, et l'aide ci-dessous le dit déjà.
                papier: false,
                aide: 'Les quatre cases atteignables s\'éclairent en vert. Au début cela apprend à '
                    + 'compter juste, ensuite c\'est une béquille. Le bouton de la barre le bascule '
                    + 'aussi en cours de partie.',
                default: true
            }
        ],
        skills: ['geo.espace.reperage'],
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ESPACE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Le nombre écrit dans ta case dit DE COMBIEN DE CASES tu sautes : sur un 3, tu sautes de trois cases. Tu choisis la direction — haut, bas, gauche ou droite — mais pas la distance, et jamais la diagonale. Touche la case où tu veux atterrir ; si ce n'est pas un saut valable, le logiciel te dit pourquoi. Le but est l'étoile. L'erreur la plus fréquente est de compter la case où l'on est : la première case comptée est celle juste à côté. Et méfie-toi des impasses — une case dont tous les sauts sortent de la grille ne mène nulle part."
    },
    {
        // LE CHEMIN NUMÉROTÉ. Le jeu de la capture d'écran envoyée par Rémy
        // (« Zip Master : Number Path Puzzle »). La règle tient en une phrase
        // et le raisonnement est réel : ce n'est pas un jeu de vitesse, c'est
        // un jeu de PLACE — il faut prévoir, revenir, et comprendre qu'une
        // case de coin n'a que deux voisines, donc que le chemin y est presque
        // toujours forcé.
        //
        // Même famille que « relier les points », et le même geste : on pose
        // le doigt et l'on glisse. Un élève qui sait jouer à l'un sait jouer à
        // l'autre sans qu'on lui explique.
        id: 'geo-chemin-numerote', title: 'Le chemin numéroté',
        cree: '2026-08-24',
        activityId: 'chemin-numerote',
        // La même grille à l'écran et sur la feuille : Rémy est parti d'un
        // LIVRE de labyrinthes de nombres, le papier est la forme d'origine.
        generatorId: 'logique.chemin', printable: 'chemin',
        params: { taille: 'moyen' },
        paramSchema: [
            {
                id: 'taille', type: 'select', label: 'La grille',
                aide: 'En 4 × 4, le chemin se voit presque d\'un coup d\'œil ; en 7 × 7, il faut '
                    + 'commencer par les coins et compter les voisines. Plus de nombres pour '
                    + 'guider, mais plus de cases à ne pas oublier.',
                options: [
                    { value: 'petit', label: '4 × 4 — pour découvrir' },
                    { value: 'moyen', label: '5 × 5 — la taille habituelle' },
                    { value: 'grand', label: '6 × 6 — il faut prévoir' },
                    { value: 'geant', label: '7 × 7 — pour ceux qui aiment ça' }
                ],
                default: 'moyen'
            }
        ],
        skills: ['geo.espace.reperage'],
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ESPACE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Trace UN SEUL chemin qui part du 1, passe par 2, 3, 4… dans l'ordre, et remplit TOUTES les cases. Pose le doigt sur le 1 et glisse : le chemin suit les cases, sans diagonale. Pour effacer, reviens en arrière ; pour couper, touche une case du milieu de ton chemin. La règle qu'on oublie est la seconde : il ne doit rester aucune case en dehors du chemin. Commence par regarder les COINS — un coin n'a que deux voisines, donc si le chemin ne le prend pas en passant, il ne pourra plus jamais y aller."
    },
    {
        // RELIER SANS CROISER. Rémy : « j'aime bien aussi ce genre d'exercice,
        // où il faut relier sans croiser et sans sortir ni passer sur le
        // carré », avec une image : un cadre, six carrés étiquetés A, B, C —
        // deux de chaque — et rien d'autre.
        //
        // CE N'EST PAS « RELIER LES POINTS » EN PLUS PETIT. Là-bas on avance de
        // case en case et il faut REMPLIR toute la grille ; ici on trace à main
        // levée, il n'y a pas de grille, et le troisième interdit change tout :
        // un carré est un OBSTACLE, pas une étiquette, et il bouche des
        // passages qu'on croyait libres.
        //
        // CE QUE ÇA TRAVAILLE. Rien de numérique : anticiper, se représenter
        // l'espace, comprendre qu'un trait posé DIVISE le cadre en deux régions
        // et que ce qui est d'un côté ne rejoindra plus jamais l'autre. C'est
        // le raisonnement du théorème de Jordan, dix ans avant de le
        // rencontrer.
        //
        // UNE FIGURE PROPOSÉE EST RÉSOLUBLE ET N'EST PAS TRIVIALE — et les deux
        // ensemble ont demandé de refaire le générateur. Tracer des chemins
        // séparés puis poser les carrés à leurs bouts garantissait la solution
        // mais donnait des figures nulles : mesuré, zéro croisement sur
        // quatre-vingts figures, chaque paire dans son coin. On pose donc les
        // carrés d'abord, on les apparie au hasard — c'est cela qui les
        // entrelace — et l'on CHERCHE un routage sans croisement.
        id: 'geo-sans-croiser', title: 'Relier sans Croiser',
        cree: '2026-09-01',
        activityId: 'sans-croiser',
        // SUR LE PAPIER AUSSI, et c'est sa forme d'origine : un cadre, des
        // carrés, on trace au crayon et l'on gomme.
        printable: 'sans-croiser', printGeneratorId: 'logique.sans-croiser',
        consignePapier: 'Relie chaque lettre à sa jumelle sans croiser, sans sortir, sans passer sur un carré.',
        sansRevision: true,
        skills: ['geo.espace.reperage'],
        params: { palier: 'moyen' },
        paramSchema: [
            {
                id: 'palier', type: 'select', label: 'La difficulté', default: 'moyen',
                aide: 'Ce n\'est pas le nombre de paires qui compte, c\'est leur entrelacement : deux '
                    + 'paires bien enchevêtrées valent trois paires posées côte à côte.',
                options: [
                    { value: 'facile', label: '3 paires — pour comprendre la règle' },
                    { value: 'moyen', label: '4 paires — comme sur la fiche, en plus dense' },
                    { value: 'difficile', label: '5 paires — il faut vraiment prévoir' },
                    { value: 'expert', label: '6 paires — le cadre est plein' }
                ]
            }
        ],
        motsClefs: ['relier', 'croiser', 'traits', 'obstacle', 'topologie', 'logique', 'espace'],
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ESPACE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Relie chaque lettre à sa jumelle. Trois interdits : les traits ne se croisent jamais (ni entre eux, ni eux-mêmes), ils ne sortent pas du cadre, et ils ne passent pas sur un carré — pas même sur les tiens, sauf pour en partir et y arriver. C'est ce troisième qu'on oublie : un carré n'est pas une étiquette posée là, c'est un obstacle. Regarde bien AVANT de tracer, parce qu'un trait posé coupe le cadre en deux : tout ce qui est d'un côté ne pourra plus jamais rejoindre l'autre. Commence par la paire qui a le MOINS de chemins possibles — souvent celle qui est coincée dans un coin ou derrière un carré — et pas par la plus proche. Si un trait te gêne, touche-le : il s'efface."
    },
    {
        // RELIER LES POINTS. Le jeu de liens, avec sa règle complète : les
        // chemins ne se croisent pas ET aucune case ne reste vide. C'est la
        // seconde moitié qui fait le raisonnement — relier deux points est
        // facile, les relier de façon que tous les autres puissent encore
        // passer ne l'est pas. La grille est tirée d'un chemin qui couvre
        // déjà toute la surface : elle est donc résoluble par construction.
        id: 'geo-relier-points', title: 'Relie les points',
        colonnesPapier: 3,
        cree: '2026-08-14',
        activityId: 'relier',
        // La même grille sert à l'écran et sur le papier : le générateur la
        // fabrique, l'activité la joue, le rendu l'imprime.
        generatorId: 'logique.relier', printable: 'relier',
        params: { taille: 'moyen', marques: 'les-deux' },
        paramSchema: [
            {
                id: 'taille', type: 'select', label: 'La grille',
                aide: 'Plus la grille est grande, plus les chemins doivent se céder la place. En 5×5 à trois paires, on voit la solution ; en 8×8 à six paires, il faut vraiment commencer par les coins.',
                options: [
                    { value: 'petit', label: '5 × 5 — trois paires' },
                    { value: 'moyen', label: '6 × 6 — quatre paires' },
                    { value: 'grand', label: '7 × 7 — cinq paires' },
                    { value: 'geant', label: '8 × 8 — six paires' }
                ],
                default: 'moyen'
            },
            {
                id: 'marques', type: 'select', label: 'Comment les paires se distinguent',
                // « Symboles seuls » EST le polycopié, comme l'explique l'aide :
                // la feuille imprimée porte toujours les symboles, et le choix
                // ne concerne donc que l'écran.
                papier: false,
                aide: 'La couleur seule exclut ceux qui distinguent mal le rouge du vert, et '
                    + 'disparaît sur une photocopie. « Symboles seuls » donne à l\'écran ce que '
                    + 'donnera le polycopié en noir et blanc.',
                options: [
                    { value: 'les-deux', label: 'Couleurs et symboles' },
                    { value: 'couleurs', label: 'Couleurs seules' },
                    { value: 'symboles', label: 'Symboles seuls' }
                ],
                default: 'les-deux'
            }
        ],
        skills: ['geo.espace.reperage'],
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ESPACE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Relie les deux points qui portent la m\u00eame marque par un chemin qui suit les cases, sans diagonale. Pose le doigt sur un point et glisse ; pour effacer, reviens en arri\u00e8re ou touche le milieu d'un chemin. Deux r\u00e8gles, et c'est la seconde qui fait chercher : les chemins ne se croisent JAMAIS, et \u00e0 la fin il ne doit rester AUCUNE case vide. Commence par les coins : un coin n'a que deux voisines, le chemin qui y passe est donc presque toujours oblig\u00e9."
    },
    {
        // COMBIEN DE CUBES ? Rémy : « j'aimerais un exercice de comptage de
        // cube ». C'est l'exercice où l'on apprend qu'un dessin CACHE : on voit
        // dix cubes, il y en a seize, parce que six sont derrière et dessous.
        //
        // Et c'est la première rencontre honnête avec le volume. L'élève qui a
        // compté une fois un pavé plein colonne par colonne, puis vu que
        // 4 × 3 × 3 donnait le même nombre, n'apprendra pas L × p × h comme une
        // formule tombée du ciel : il l'aura vérifiée.
        id: 'geo-cubes-compter', cree: '2026-08-25',
        title: 'Combien de Cubes ?',
        generatorId: 'geo.cubes', activityId: 'numpad',
        printable: 'cubes',
        consignePapier: 'Compte les cubes de chaque empilement. Attention : certains cubes '
            + 'sont cachés derrière ou dessous — ils comptent aussi.',
        params: { taille: 'moyen', formes: ['pave', 'couche', 'escalier', 'creux'], question: 'total' },
        skills: ['geo.espace.cubes'],
        motsClefs: ['cubes', 'empilement', 'compter', 'dénombrer', 'volume', 'pavé',
            'perspective', 'cachés', 'solide'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ESPACE],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: 'Ne compte pas les cubes un par un : compte les COLONNES. Chaque case du '
            + 'sol porte une pile ; additionne les hauteurs et rien ne t\'échappe. Si c\'est un '
            + 'pavé plein, c\'est encore plus court : longueur × profondeur × hauteur.'
    },
    {
        // LE PATRON DU CUBE. Rémy, sur trois propositions de jeux : « J'adore
        // le 1 et 3. » Voici le 3.
        //
        // POURQUOI CETTE QUESTION-LÀ NE S'APPREND QU'EN PLIANT. Un patron ne se
        // reconnaît pas à l'œil. Il existe trente-cinq façons d'assembler six
        // carrés bord à bord, onze seulement se ferment en cube, et rien dans
        // l'allure d'une figure ne dit à quelle famille elle appartient. Le
        // rectangle 2 × 3 est la réponse que tout le monde donne, et c'est
        // faux — deux carrés y retombent sur la même face.
        //
        // ON DÉCIDE D'ABORD, ON PLIE ENSUITE, et l'ordre fait tout l'exercice.
        // Un bouton « plier » disponible avant la réponse en ferait une
        // manipulation sans enjeu : on plierait pour voir, puis on cocherait.
        // Ici l'élève s'engage, puis regarde s'il avait raison — c'est une
        // conjecture suivie d'une vérification, ce qui est le geste qu'on veut.
        //
        // ET QUAND ÇA NE SE FERME PAS, ON MONTRE OÙ. Les carrés qui se
        // recouvrent restent en l'air, en rouge : « ce n'est pas un patron » se
        // subit, « ces deux-là retombent au même endroit » se comprend.
        //
        // AUCUN PATRON N'EST RECOPIÉ DANS LE CODE. Le module énumère les
        // trente-cinq hexominos et PLIE chacun d'eux ; un test vérifie qu'on
        // retrouve bien 35 et 11, deux nombres établis de longue date. S'ils
        // tombent juste, c'est que la simulation est correcte — une liste
        // recopiée aurait été juste sans rien prouver.
        id: 'geo-patrons',
        cree: '2026-09-04',
        title: 'Le Patron qui se Plie',
        activityId: 'patrons',
        skills: ['geo.espace.patron'],
        params: { combien: 8 },
        paramSchema: [
            {
                // LES SYMBOLES SUR LES FACES. Rémy : « pour le patron on
                // pourrait mettre les symboles sur toutes les faces, pas qu'une
                // seule (mais au départ un seul) ». Une fois plié, un cube dont
                // les six faces sont nommées se LIT — on tourne autour et l'on
                // retrouve chaque carré ; pendant le dépliage, le symbole est
                // la seule chose qu'on puisse suivre des yeux d'une face
                // jusqu'à sa case.
                id: 'symboles', type: 'select', label: 'Les symboles sur les faces',
                default: 'progressif',
                aide: 'Six symboles sur un patron qu\'on découvre, c\'est six choses à '
                    + 'regarder avant d\'avoir compris qu\'il faut plier.',
                options: [
                    { value: 'progressif', label: 'Un seul d\'abord, puis les six', court: 'Progressif' },
                    { value: 'un', label: 'Le carré marqué seulement', court: 'Un' },
                    { value: 'tous', label: 'Les six, dès la première figure', court: 'Tous' }
                ]
            },
            {
                id: 'familles', type: 'multiselect', deroulant: true, tout: 'familles',
                label: 'Ce qu\'on demande',
                default: ['reconnaitre', 'opposees'],
                aide: 'La reconnaissance seule suffit pour une première séance. Les faces '
                    + 'opposées sont la question qui reste difficile même quand on sait '
                    + 'reconnaître un patron, parce qu\'elle ne se lit pas sur le dessin.',
                options: [
                    { value: 'reconnaitre', label: 'Est-ce un patron de cube ?' },
                    { value: 'opposees', label: 'Quelle face sera en face ?' }
                ]
            },
            {
                id: 'combien', type: 'number', label: 'Nombre de figures',
                default: 8, min: 2, max: 20,
                aide: 'Les figures vont de la plus évidente à la plus retorse, et la série '
                    + 'garde toujours autant de patrons que d\'intrus — dans un ordre tiré '
                    + 'au sort, pour qu\'on ne puisse pas répondre au rythme.'
            }
        ],
        motsClefs: ['patron', 'cube', 'pliage', 'hexomino', 'faces opposées', 'solide',
            'perspective', 'plier', 'développement'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ESPACE],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Six carrés posés à plat : est-ce que ça se plie en cube ? Tu réponds d'abord, et ENSUITE la figure se plie sous tes yeux — c'est le seul moyen d'apprendre, parce qu'un patron ne se reconnaît pas à l'allure. Méfie-toi du rectangle de 2 sur 3 : c'est la réponse que tout le monde donne, et deux de ses carrés retombent sur la même face. La méthode qui ne trompe jamais est de faire ROULER un cube en pensée : pose-le sur un carré, bascule-le vers le carré voisin, et note quelle face arrive dessous. Deux carrés sur la même face, le patron se recouvre ; les six faces prises une seule fois, il se ferme. Quand la figure ne se ferme pas, le carré rouge reste en l'air à la fin du pliage : il retombe sur une place déjà prise, et c'est là qu'est l'erreur. Une fois plié, les carrés de même teinte sont ceux qui se FONT FACE : et tu remarqueras que deux carrés qui se touchent ne peuvent jamais être opposés, puisqu'ils partagent une arête."
    },
    {
        // LE NOM DES SOLIDES. Rémy, 27 novembre : « il n'y a pas grand-chose
        // sur les solides de manière générale », puis la liste : « cube, pavé
        // droit, cylindre, prisme droit, pyramide, cône, sphère, boule ». On
        // comptait, on pliait, on calculait — on ne NOMMAIT nulle part. Voir
        // `core/nomDesSolides.js` pour les quatre marches et les leurres.
        id: 'geo-solides-nommer',
        title: 'Le Nom des Solides',
        cree: '2026-11-27',
        generatorId: 'geo.solides-nommer', activityId: 'buttons',
        skills: ['geo.espace.nommer'],
        consignePapier: 'Donne le nom de chaque solide.',
        motsClefs: ['solides', 'cube', 'pavé droit', 'prisme droit', 'pyramide', 'cylindre', 'cône',
            'sphère', 'boule', 'perspective cavalière', 'vocabulaire', 'nommer', 'reconnaître',
            'base', 'face', 'sommet'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ESPACE],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME,
                TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Quatre marches, de ce qu'on voit à ce qu'on définit. D'abord un DESSIN en perspective cavalière, les arêtes cachées en pointillés : on nomme le solide. Puis des OBJETS du quotidien — une boîte de conserve, un dé, un cornet de glace. Puis des PROPRIÉTÉS : « j'ai deux bases qui sont des disques ». Enfin SPHÈRE OU BOULE, mises en regard du cercle et du disque : la sphère est la surface seule, la boule est la sphère et tout ce qu'elle contient. La méthode est toujours la même : commence par les BASES. Deux bases identiques et parallèles, c'est un prisme droit (polygones) ou un cylindre (disques) ; une seule base et un sommet, une pyramide (polygone) ou un cône (disque). Aucun leurre n'est jamais vrai : un cube étant un pavé droit particulier, « pavé droit » n'est pas proposé pour un cube. En sixième, on décoche la quatrième marche ; elle est au programme de troisième."
    },
    {
        // DÉNOMBRER SUR UN SOLIDE. L'exercice a l'air simple et ne l'est pas :
        // sur une perspective cavalière, une partie du solide est derrière, et
        // l'élève qui compte ce qu'il voit trouve toujours trop peu. Le jeu
        // donne le geste qui manque sur le papier — toucher ce qu'on compte —
        // et la correction montre CE QU'ON A OUBLIÉ plutôt que d'annoncer un
        // nombre.
        id: 'geo-solides-denombrer', cree: '2026-08-13',
        colonnesPapier: 3,
        revisions: [{
            date: '2026-08-19',
            quoi: 'Les aides s\'effacent en deux temps : le numéro sur la marque après trois '
                + 'réussites, puis la marque elle-même après six — on compte alors des yeux, '
                + 'comme sur une feuille.'
        }],
        title: 'Compter sur un solide',
        activityId: 'solides',
        // Sur le papier, on compte au crayon et l'on écrit trois nombres dans
        // un tableau : c'est l'exercice que l'écran ne sait pas donner, où le
        // compte s'efface avec la marque.
        generatorId: 'geo.solides', printable: 'solides',
        params: { niveau: 'tous', aspect: ['sommets', 'aretes', 'faces'], numeros: 'progressif', marques: 'progressif', facesColorees: true },
        paramSchema: [
            // LA CARTE RÉÉCRIT SON PANNEAU, ELLE NE RÉÉCRIT PAS LA PROGRESSION
            // — voir le logigramme, même cas. L'aide reste ici : c'est elle
            // qui dit ce que chaque bande apporte.
            {
                ...casesDeSolides(),
                label: 'Les solides proposés',
                aide: 'Les solides usuels d\'abord — cube, pavé, prisme, pyramide. Les bases à cinq '
                    + 'et six côtés obligent à raisonner par familles ; l\'octaèdre force à vraiment '
                    + 'regarder le dessin.'
            },
            {
                id: 'aspect', type: 'multiselect', label: 'Ce qu\'on demande de compter',
                // CE QU'ON COMPTE SE COCHE — remarque 145 : « je peux avoir
                // envie de faire la marche 4 et 6 ». Les arêtes et les sommets,
                // sans les faces, ne se disaient pas. Toutes cochées : les trois
                // en alternance, comme avant.
                //
                // LA FEUILLE DEMANDE TOUJOURS LES TROIS, dans un tableau : c'est
                // justement l'exercice que l'écran ne sait pas donner, celui où
                // le compte s'efface avec la marque. Le choix reste à l'écran.
                papier: false,
                aide: 'On ne demande jamais les trois d\'un coup : la correction ne pourrait plus '
                    + 'rien montrer. Les catégories cochées alternent d\'une question à l\'autre — '
                    + 'les arêtes sont les plus difficiles.',
                options: [
                    { value: 'sommets', label: 'Les sommets' },
                    { value: 'aretes', label: 'Les arêtes' },
                    { value: 'faces', label: 'Les faces' }
                ],
                default: ['sommets', 'aretes', 'faces']
            },
            {
                id: 'numeros', type: 'select', label: 'Le numéro sur chaque marque',
                papier: false,
                aide: 'Le numéro inscrit sur la marque fait la moitié du travail : l\'élève lit son '
                    + 'total au lieu de le compter. Par défaut, il disparaît après trois questions '
                    + 'réussies.',
                options: [
                    { value: 'progressif', label: 'Il disparaît après 3 réussites' },
                    { value: 'toujours', label: 'Toujours affiché' },
                    { value: 'jamais', label: 'Jamais affiché' }
                ],
                default: 'progressif'
            },
            {
                id: 'marques', type: 'select', label: 'Marquer ce qu\'on compte',
                // « sur le papier, il n'y aura ni marque ni compteur » — l'aide
                // le disait déjà ; le réglage le dit maintenant au programme.
                papier: false,
                aide: 'Marquer une par une installe la méthode : n\'oublier personne, ne compter '
                    + 'personne deux fois. Mais la machine additionne à notre place. Par défaut, '
                    + 'les marques disparaissent après six réussites.',
                options: [
                    { value: 'progressif', label: 'Elles disparaissent après 6 réussites' },
                    { value: 'toujours', label: 'Toujours possibles' },
                    { value: 'jamais', label: 'Jamais — on compte des yeux' }
                ],
                default: 'progressif'
            },
            {
                id: 'facesColorees', type: 'checkbox', label: 'Colorer les faces comptées',
                papier: false,
                aide: 'Une face comptée se remplit d\'un vert transparent au lieu de porter une simple pastille : on voit d\'un coup d\'œil celles qui restent, et les arêtes continuent de se lire dessous.',
                default: true
            }
        ],
        skills: ['geo.espace.denombrer'],
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ESPACE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Le solide est dessiné en perspective cavali\u00e8re : les traits en POINTILL\u00c9S sont les ar\u00eates de derri\u00e8re, celles qu'on ne voit pas mais qui existent. Touche ce qu'on te demande de compter, une par une : chaque marque porte son num\u00e9ro, tu ne comptes donc jamais deux fois la m\u00eame et tu vois ce qu'il te reste \u00e0 prendre. \u00c9cris ensuite ton total. Si tu te trompes, ce que tu as oubli\u00e9 se met \u00e0 clignoter. Et pour v\u00e9rifier tout seul : sommets \u2212 ar\u00eates + faces = 2, toujours."
    },
    {
        // LE RENVERSEMENT : on n'écrit pas le programme, on l'EXÉCUTE. Un élève
        // qui empile des blocs jusqu'à ce que « ça marche » peut réussir sans
        // avoir jamais compris ce que fait la machine. Du côté de la machine,
        // trois choses deviennent inévitables : il y a un endroit du programme
        // où l'on se trouve, la boucle y REMONTE, et la gauche est celle du
        // robot.
        id: 'geo-automate',
        jeu: false, title: 'L\'Automate',
        cree: '2026-08-11',
        // Voir « Le Chat Géomètre » : sans mots-clefs, un exercice est
        // trouvable par accident et non par intention. Celui-ci est la
        // moitié « exécuter » du thème, l'autre étant la moitié « écrire ».
        motsClefs: ['algorithmique', 'programmation', 'programme', 'exécuter',
            'boucle', 'répéter', 'scratch', 'blocs', 'robot', 'déplacement'],
        activityId: 'automate',
        params: { niveau: ['moyen'], mode: 'progressif' },
        paramSchema: [
            {
                // EN CASES — remarque 160 : chaque programme se tire parmi les
                // formes cochées.
                id: 'niveau', type: 'multiselect', label: 'Les programmes',
                aide: 'Ce qu\'il y a dans le programme. La boucle apparaît au niveau moyen : c\'est '
                    + 'elle qui fait tout l\'intérêt. Ignoré en mode progressif, où chaque étape '
                    + 'apporte sa forme de programme.',
                options: [
                    { value: 'decouverte', label: 'Deux ou trois blocs, sans boucle' },
                    { value: 'facile', label: 'Sans boucle — 3 ou 4 blocs' },
                    { value: 'poser', label: 'Sans boucle, avec des pastilles à poser' },
                    { value: 'boucleSimple', label: 'Une boucle, et rien d\'autre' },
                    { value: 'moyen', label: 'Une boucle de 2 blocs' },
                    { value: 'long', label: 'Une boucle de 3 blocs, programme long' },
                    { value: 'difficile', label: 'Une boucle de 3 blocs, grande grille' },
                    { value: 'deuxBoucles', label: 'DEUX boucles dans le même programme' }
                ],
                default: ['moyen']
            },
            {
                id: 'mode', type: 'select', label: 'Comment on exécute',
                aide: 'Le surligneur montre où en est le programme ; le retirer demande de tenir '
                    + 'soi-même le compte des tours. La prédiction demande de tout dérouler dans sa '
                    + 'tête. En progressif, le jeu les retire lui-même.',
                options: [
                    { value: 'progressif', label: 'Progressif — sept étapes, annoncées' },
                    { value: 'guide', label: 'Guidé — le bloc en cours s\'allume' },
                    { value: 'seul', label: 'Sans surligneur — je suis le fil moi-même' },
                    { value: 'arrivee', label: 'Prédiction — je dis seulement où il arrive' }
                ],
                default: 'progressif'
            }
        ],
        skills: ['geo.espace.programme'],
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ESPACE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Le programme est déjà écrit : c'est toi l'ordinateur. Exécute-le bloc après bloc. Pour « avancer de 3 », touche la case où le robot arrive — trois cases droit devant LUI, pas devant toi. Pour tourner, utilise les boutons (ou les flèches du clavier). Le bloc allumé dit où on en est dans le programme : quand la boucle arrive au bout de son corps, il REMONTE, et le compteur passe au tour suivant. C'est ça, répéter."
    },
    {
        // LES DÉDALES DE FORME. Un labyrinthe PARFAIT — un seul chemin entre
        // deux cases — creusé dans un cœur, une étoile, un rond. Se déplacer
        // dans un plan sans le voir d'en haut, c'est la compétence ; la forme,
        // elle, est là pour qu'on ait envie de la traverser.
        id: 'geo-dedale-forme', title: 'Les Dédales',
        colonnesPapier: 2,
        cree: '2026-08-14',
        activityId: 'dedale',
        // SUR LE PAPIER : le dédale imprimé, à parcourir au crayon. C'est
        // l'exercice d'origine — l'écran n'y ajoutait que le fil qui se
        // rembobine.
        printable: 'dedale', printGeneratorId: 'geo.dedale-fiche',
        // `taille: 15` datait d'un schéma où c'était un nombre de cases ; le
        // réglage est devenu un choix ('petit', 'moyen', 'grand') et personne
        // ne comprenait plus 15. `forme`, lui, se règle à l'écran : depuis que
        // le panneau du professeur l'emporte, le répéter ici ne servirait qu'à
        // le figer une fois sur deux.
        printParams: {},
        consignePapier: 'Va du rond au carré sans traverser de mur.',
        sansRevision: true,
        skills: ['geo.espace.deplacement'],
        params: { mode: 'forme', forme: '', taille: 'moyen', trace: 'fil' },
        paramSchema: [
            {
                id: 'forme', type: 'select', label: 'Forme du dédale',
                options: [
                    { value: '', label: 'Au hasard, une forme différente à chaque fois' },
                    { value: 'rectangle', label: 'Rectangle' },
                    { value: 'rond', label: 'Rond' },
                    { value: 'coeur', label: 'Cœur' },
                    { value: 'losange', label: 'Losange' },
                    { value: 'croix', label: 'Croix' },
                    { value: 'etoile', label: 'Étoile' }
                ],
                default: ''
            },
            {
                id: 'taille', type: 'select', label: 'Taille',
                aide: 'Le départ et l\'arrivée sont toujours les deux cases LES PLUS ÉLOIGNÉES du dédale : une grande grille est vraiment plus longue, pas seulement plus large.',
                options: [
                    { value: 'petit', label: '11 × 11 — pour commencer' },
                    { value: 'moyen', label: '15 × 15' },
                    { value: 'grand', label: '21 × 21 — long' }
                ],
                default: 'moyen'
            },
            {
                id: 'trace', type: 'select', label: 'La trace laissée derrière soi',
                aide: 'Le fil se rembobine quand on revient sur ses pas : il ne montre donc que la route qu\'on garde. Tout garder aide à ne pas tourner en rond ; ne rien laisser oblige à retenir où l\'on est passé.',
                options: [
                    { value: 'fil', label: 'Le fil d\'Ariane — il se rembobine' },
                    { value: 'tout', label: 'Tout ce que j\'ai exploré reste marqué' },
                    { value: 'rien', label: 'Aucune trace' }
                ],
                default: 'fil'
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ESPACE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME] },
        instruction: "Va du rond vert à l'étoile. Flèches du clavier, croix tactile, ou promène ton doigt sur le dédale — on ne traverse jamais un mur. Entre deux cases il n'existe qu'un seul chemin : si tu tournes en rond, c'est que tu es dans une impasse, et il faut revenir. Le fil rose derrière toi se rembobine quand tu reviens sur tes pas : ce qui reste tracé est toujours la route que tu tiens."
    },
    {
        // MAT EN UN, MAT EN DEUX. Un problème d'échecs, ce n'est pas jouer :
        // c'est CHERCHER, dans une position figée, le coup qui ne laisse aucune
        // issue. On y raisonne exactement comme sur une figure — j'énumère les
        // cases, j'élimine celles qui sont couvertes, je conclus — et l'on
        // vérifie une propriété (« aucun coup légal ET en échec ») au lieu de
        // deviner.
        //
        // Chaque position est passée au solveur par les tests : une solution,
        // et une seule. Un problème à deux solutions donnerait tort à l'élève
        // qui trouve l'autre.
        id: 'geo-mat-echecs', title: 'Échecs : mat en un, mat en deux',
        colonnesPapier: 4,
        cree: '2026-08-14',
        // C'EST LE JEU D'ÉCHECS LUI-MÊME, en mode exercice. Un second écran
        // aurait redemandé à l'élève d'apprendre un damier, des pièces et des
        // gestes qu'il connaît déjà — et il aurait fallu les tenir à jour deux
        // fois.
        activityId: 'echecs',
        // Sur le papier, c'est le MÊME problème, en plus exigeant : devant
        // l'écran on essaie et l'on voit ; sur la feuille il faut tout prévoir
        // avant d'écrire le coup.
        generatorId: 'logi.mat-fiche', printable: 'mat',
        consignePapier: 'Les Blancs jouent et matent. Écris le coup en notation.',
        sansRevision: true,
        skills: ['geo.espace.reperage'],
        params: { mode: 'exercice', depart: 'debut', niveau: 'moyen' },
        paramSchema: [
            {
                id: 'depart', type: 'select', label: 'Où commencer',
                aide: 'La progression est dans le matériel : une dame qui fait tout le travail, '
                    + 'puis les tours qui ont besoin du roi, puis deux tours à coordonner. Cent '
                    + 'neuf positions, une solution chacune.',
                options: [
                    { value: 'debut', label: 'Au début — la dame qui mate seule' },
                    { value: 'milieu', label: 'Plus loin — tours et cavaliers' },
                    { value: 'deux', label: 'Directement aux mats en deux coups' }
                ],
                default: 'debut'
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ESPACE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Les Blancs jouent et matent. Clique une pièce blanche : ses cases d'arrivée s'allument, un point pour une case vide, un anneau pour une prise. Un mat, c'est un échec dont le roi ne peut pas sortir — ni FUIR, ni PARER en s'interposant, ni PRENDRE la pièce qui attaque. Quand ton coup n'est pas le bon, on ne te donne pas la réponse : on te dit ce qui manque, par exemple « le roi s'échappe en g7 ». Attention au PAT : les Noirs sans coup mais SANS être en échec, c'est une partie nulle, pas une victoire."
    },
    {
        // LE THÉORÈME DE THALÈS. Rémy : « Un exercice sur le théorème de
        // Thalès. »
        //
        // MÊME PRINCIPE QUE PYTHAGORE, ET POUR LA MÊME RAISON : on ne commence
        // pas par le calcul. La faute ordinaire de quatrième n'est pas une
        // erreur de calcul, c'est un APPARIEMENT — on écrit AD/DC au lieu de
        // AD/AC, le petit morceau sur le RESTE au lieu du TOUT. Le produit en
        // croix qui suit tombe alors parfaitement juste sur une égalité
        // fausse, et rien ne prévient l'élève. D'où l'ordre : reconnaître la
        // configuration, choisir l'égalité, calculer, puis la réciproque.
        //
        // LA FIGURE N'EST PAS À L'ÉCHELLE, et c'est ce que font tous les
        // manuels : une figure à l'échelle se mesure à la règle, et l'élève
        // cesse d'appliquer le théorème. Seul le rapport est respecté.
        id: 'geo-thales', title: 'Le Théorème de Thalès',
        cree: '2026-08-25',
        generatorId: 'geo.thales', activityId: 'buttons',
        // LA FICHE PORTE LA FIGURE : sans elle, « quelle est la configuration
        // de cette figure ? » n'est pas une question, c'est une devinette.
        printable: 'thales', sansRevision: true,
        skills: ['geo.thales'],
        params: { config: 'melange' },
        motsClefs: ['thalès', 'thales', 'triangles emboîtés', 'papillon', 'rapports',
            'proportionnalité', 'parallèles', 'réciproque', 'longueur manquante',
            'agrandissement', 'réduction'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.PERIMETRE_AIRE],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Trois marches, dans l'ordre, et l'on monte tout seul toutes les trois questions. UNE : écrire l'égalité, et c'est la marche qui compte. AD/AC = AE/AB = DE/BC. Chaque petit segment se compare au segment ENTIER qui le contient — AD avec AC, jamais avec DC. C'est LÀ qu'on se trompe, et le calcul qui suit ne le rattrapera pas : il tombera parfaitement juste sur une égalité fausse. DEUX : calculer, par produit en croix. TROIS : la réciproque, qui est une autre question — on ne part plus de « les droites sont parallèles », on le DÉMONTRE en comparant AD/AC et AE/AB. Compare des fractions, pas des valeurs arrondies : 1/3 n'est pas 0,33, et un arrondi déclarerait parallèle ce qui ne l'est pas. La figure prend deux formes — triangles emboîtés quand A est en dehors des deux parallèles, papillon quand il est entre les deux —, mais le théorème s'y écrit pareil : un seul signe les sépare, et il n'y a rien à reconnaître de plus."
    },

    {
        // THALÈS : LA RÉDACTION — un exercice à part, et Rémy l'a demandé deux
        // fois. « On va rédiger en 3 parties dans la progression de
        // l'exercice », puis « tu n'as toujours pas fait l'exercice de
        // rédaction ». Il en avait donné le plan ligne à ligne, jusqu'au
        // « (on remplace par les valeurs <- ne le note pas) » et au
        // « calculatrice autorisée ».
        //
        // POURQUOI UN EXERCICE SÉPARÉ, et non une marche de plus. Les trois
        // marches du Théorème de Thalès sont des QUESTIONS : une figure, une
        // réponse, on passe à la suivante. Rédiger n'est pas une question,
        // c'est une page qu'on remplit de haut en bas et dont chaque partie
        // dépend de la précédente. Les deux formes ne tiennent pas dans le
        // même moule, et forcer la seconde dans le premier aurait donné quatre
        // questions sans rapport apparent au lieu d'une démonstration.
        id: 'geo-thales-redaction',
        jeu: false,        title: 'Thalès : la Rédaction', cree: '2026-09-01',
        activityId: 'thales-redaction', sansRevision: true,
        // LA FICHE PAPIER A SON PROPRE GÉNÉRATEUR. Rémy : « et pour
        // l'impression, il faut aussi proposer un exercice de rédaction ».
        //
        // À l'écran l'élève CHOISIT ses hypothèses parmi six et POSE des
        // étiquettes pour écrire l'égalité : la machine l'empêche d'écrire une
        // bêtise et lui explique chaque refus. C'est un échafaudage, fait pour
        // être retiré. Sur la feuille il n'y a plus que trois cadres et des
        // lignes — c'est ce qui l'attend au contrôle, et le seul endroit où
        // l'on vérifie qu'il sait encore le faire seul.
        printGeneratorId: 'geo.thales.redaction.fiche',
        printable: 'thales-redaction',
        skills: ['geo.thales'],
        params: { config: 'melange' },
        paramSchema: [
            {
                id: 'config', type: 'select', label: 'Configuration', default: 'melange',
                aide: 'Le papillon est le même théorème avec le point A entre les deux '
                    + 'parallèles. La rédaction y est mot pour mot la même — et c\'est '
                    + 'justement ce qu\'il faut voir.',
                options: [
                    { value: 'melange', label: 'Les deux, mélangées' },
                    { value: 'emboites', label: 'Triangles emboîtés seulement' },
                    { value: 'papillon', label: 'Papillon seulement' }
                ]
            }
        ],
        // LA CALCULATRICE EST AUTORISÉE : Rémy l'a écrit. La dernière ligne est
        // une division, et ce n'est pas elle qu'on évalue.
        calculatrice: true,
        motsClefs: ['thalès', 'thales', 'rédaction', 'démonstration', 'je sais que',
            'produit en croix', 'justifier', 'rédiger', 'parallèles'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.PERIMETRE_AIRE],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "On ne cherche pas seulement le nombre, on écrit la DÉMONSTRATION, en trois parties — c'est elle qui rapporte les points sur une copie. JE SAIS QUE : ce qui vient de l'énoncé, et rien d'autre. Thalès n'exige que deux choses : deux droites sécantes en A, et deux droites parallèles. Une hypothèse vraie mais inutile n'a pas sa place. OR : ce qui vient du cours. Tu écris toi-même l'égalité des trois rapports, chaque petit segment sur le segment ENTIER qui le contient — AD avec AC, jamais avec DC. DONC : ce que tu en déduis. On isole l'inconnue par le produit en croix, on pose le calcul, on conclut avec l'unité. La ligne où l'on remplace par les valeurs ne se recopie pas : c'est un geste de tête, pas une ligne de copie. La calculatrice est autorisée."
    },

    // --- Trigonométrie : repérer les côtés ---
    // Rémy : « On va commencer un exercice sur la trigonométrie où il faut
    // repérer le côté adjacent, l'opposé et l'hypoténuse ».
    //
    // « COMMENCER » EST LE MOT. Avant sinus, cosinus et tangente, avant la
    // moindre formule, il y a un travail de LECTURE : sur cette figure-là,
    // quel côté porte quel nom. Un élève qui se trompe de côté applique une
    // formule juste à des longueurs fausses, et rien dans son calcul ne le
    // prévient — la calculatrice rend un nombre, l'angle est plausible, la
    // copie est fausse. C'est pour cela que ce repérage mérite un exercice à
    // lui seul, et pas trois lignes d'introduction au chapitre suivant.
    {
        id: 'geo-trigo-cotes',
        jeu: false,        title: 'Hypoténuse, Opposé, Adjacent',
        colonnesPapier: 4,
        // LA FEUILLE N'EST PAS L'ÉCRAN. À l'écran on CLIQUE le côté ; sur le
        // papier on l'ÉCRIT — le premier palier n'a pas de traduction papier,
        // et la fiche part donc du second. Voir generators/trigoCotes.js.
        printGeneratorId: 'geo.trigo.cotes',
        printable: 'trigo-cotes',
        cree: '2026-09-02',
        activityId: 'trigo-cotes',
        // PAS DE RÉVISION ESPACÉE : ce n'est pas un fait à retenir, c'est une
        // lecture à refaire à chaque figure. On le reverra dans le chapitre
        // qui s'en sert, pas dans une pile de rappels.
        sansRevision: true,
        skills: ['geo.trigo.cotes'],
        params: { palier: 'reperer', tourner: true },
        paramSchema: [
            // TROIS PALIERS, LE MÊME TRIANGLE. Rémy : « tu peux aussi poser une
            // question quel est le côté opposé à G […] et il peut aussi
            // l'écrire avec les crochets. On pourrait y inclure l'écriture des
            // formules, en aidant au départ. »
            //
            // ILS SE COCHENT, ILS NE SE CHOISISSENT PLUS. Montrer prouve qu'on
            // a lu la figure ; écrire prouve en plus qu'on sait nommer un
            // segment par ses extrémités ; le troisième fait écrire cos, sin
            // ou tan. Ce sont trois GESTES différents sur la même figure, et
            // une séance de révision veut souvent les deux derniers sans le
            // premier — ce qu'un menu à choix unique ne sait pas dire.
            //
            // La liste vient du jeu, où les paliers sont définis : une seconde
            // liste écrite ici finirait par ne plus dire la même chose.
            paramMarches({ marches: MARCHES_TRIGO, mot: 'palier',
                ancien: ANCIEN_TRIGO }),
            {
                id: 'tourner', type: 'boolean', label: 'Faire tourner la figure', default: true,
                aide: 'Un triangle toujours posé l\'angle droit en bas à gauche enseigne une règle '
                    + 'fausse : « adjacent = horizontal ». On peut le figer le temps de la '
                    + 'découverte, puis il faut le faire tourner.'
            }
        ],
        motsClefs: ['trigonométrie', 'trigo', 'hypoténuse', 'opposé', 'adjacent',
            'triangle rectangle', 'côté', 'sinus', 'cosinus', 'tangente', 'sohcahtoa'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.REPERAGE],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Trois côtés, trois noms, et un ordre pour les trouver. COMMENCE PAR L'HYPOTÉNUSE : c'est le côté en face de l'ANGLE DROIT, le plus long, et le seul qui ne change jamais de nom quel que soit l'angle qu'on regarde — c'est ton point d'appui. Les deux autres, eux, DÉPENDENT DE L'ANGLE marqué sur la figure. Le côté OPPOSÉ est celui qui ne le touche pas, celui d'en face. Le côté ADJACENT est celui qui le touche ET qui touche aussi l'angle droit. ATTENTION, C'EST LÀ QU'ON SE TROMPE : l'hypoténuse touche l'angle elle aussi, et « adjacent » veut dire « à côté de » — beaucoup la donnent donc pour adjacente. Un seul mot les sépare : l'adjacent touche AUSSI l'angle droit. Et la figure TOURNE d'une question à l'autre : « adjacent » n'est pas « horizontal ». Si tu apprends une position au lieu d'une définition, le premier triangle penché du contrôle te le fera payer. SELON LE RÉGLAGE, on te demandera de CLIQUER le côté, de l'ÉCRIRE — deux lettres, celles de ses extrémités, et les crochets si tu les connais : [AB] est le SEGMENT, (AB) la droite, AB la longueur — ou d'écrire la FORMULE. Pour la formule, deux gestes dans cet ordre, et ils se ratent séparément : d'abord LE RAPPORT (CAH SOH TOA : cosinus = adjacent sur hypoténuse, sinus = opposé sur hypoténuse, tangente = opposé sur adjacent), ensuite LA FIGURE (quel côté joue ce rôle pour l'angle marqué). Se tromper de rapport et se tromper de côté ne sont pas la même faute, et ne se rattrapent pas de la même façon."
    },
    // ── LA TRIGONOMÉTRIE QUI CALCULE ───────────────────────────────────────
    //
    // RÉMY, 18 novembre : « tu as d'autres idées ? » — et l'inventaire du
    // programme répondait depuis le 16 : « Trigonométrie (3ème) : on nomme, on
    // ne calcule pas. “Hypoténuse, Opposé, Adjacent” apprend à repérer les
    // côtés. Il manque ensuite tout : choisir entre cosinus, sinus et tangente,
    // calculer une longueur, calculer un angle. »
    //
    // UN EXERCICE À PART, ET NON DEUX MARCHES DE PLUS CHEZ LE VOISIN. « Clique
    // le côté » et « tape 6,9 » ne sont pas le même geste, pas le même clavier
    // et pas les mêmes fautes — et le réglage « quelles marches » perdrait son
    // sens à les mêler. C'est la même décision que pour « La Médiane au
    // Doigt », prise pour la même raison.
    {
        id: 'geo-trigo-calcul',
        cree: '2026-11-18',
        title: 'Trigonométrie : la Longueur et l’Angle',
        generatorId: 'geo.trigo.calcul', activityId: 'numpad',
        // LA CALCULATRICE EST OUVERTE, ET SANS ELLE CET EXERCICE N'EXISTE PAS :
        // cos(35°) ne se calcule pas de tête. Ce qu'on mesure est le CHOIX du
        // rapport et la PLACE du côté cherché — pas la table des cosinus.
        calculatrice: true,
        consignePapier: 'Écris le rapport, puis le calcul, puis la réponse arrondie. '
            + 'Vérifie que ta calculatrice est en DEGRÉS.',
        colonnesPapier: 2,
        lignesReponsePapier: 2,
        skills: ['geo.trigo.choisir', 'geo.trigo.longueur', 'geo.trigo.angle'],
        params: { nbQuestions: 6,
            marches: ['choisir', 'longueur-produit', 'longueur-quotient',
                'longueur-melange', 'angle'] },
        motsClefs: ['trigonométrie', 'trigo', 'cosinus', 'sinus', 'tangente',
            'sohcahtoa', 'calculer une longueur', 'calculer un angle', 'arccos',
            'triangle rectangle', 'hypoténuse', 'opposé', 'adjacent', 'degrés',
            'troisième', '3ème', 'brevet'],
        tags: {
            chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.REPERAGE],
            niveaux: [TAGS.NIVEAU.TROISIEME]
        },
        instruction: "LE RAPPORT SE LIT SUR LES DEUX CÔTÉS EN JEU, et sur eux seuls : celui qu'on te donne, celui que tu cherches. Le troisième côté ne sert à RIEN — le chercher d'abord est la perte de temps la plus fréquente du chapitre. CAH · SOH · TOA : cosinus = adjacent sur hypoténuse, sinus = opposé sur hypoténuse, tangente = opposé sur adjacent. L'hypoténuse est au dénominateur des deux premiers et ABSENTE du troisième : dès qu'elle n'est pas dans l'affaire, c'est la tangente. LA PREMIÈRE MARCHE NE DEMANDE AUCUN CALCUL, exprès : se tromper de rapport et se tromper de calcul ne sont pas la même faute, et mélangées elles deviennent invisibles. ENSUITE, TOUT SE JOUE SUR UNE PLACE : le côté cherché est-il en HAUT ou en BAS de la fraction ? En haut on multiplie, en bas on DIVISE — et c'est le seul moment du chapitre où le geste change, d'où une marche pour chacun puis une qui les mélange. REGARDE TON RÉSULTAT AVANT DE LE RECOPIER : l'hypoténuse est toujours le plus long côté. POUR UN ANGLE, on calcule le quotient puis on demande à la machine quel angle a ce cosinus-là : touche « seconde » puis cos. Le quotient n'est pas l'angle — 0,57 n'est pas une mesure. ET LA MACHINE DOIT ÊTRE EN DEGRÉS : si cos(35) affiche −0,903 au lieu de 0,819, elle est en radians, et tout ton calcul est juste pour rien."
    },
    {
        id: 'geo-repere-relatifs-lire', title: 'Coordonnées Négatives',
        cree: '2026-08-03',
        generatorId: 'geo.repere', activityId: 'repere-lecture',
        params: { relatifs: 'relatives', max: 5, mode: 'lire' },
        // LES QUATRE QUADRANTS VONT JUSQU'À LA QUATRIÈME, et c'est celui-là qui
        // comptait le plus : une droite affine descend sous l'axe dès que son
        // coefficient est négatif, et un élève qui n'a lu que des coordonnées
        // positives ne sait pas où la suivre.
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.REPERAGE], niveaux: [TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Lis les coordonnées du point, sans oublier les signes."
    },
    {
        // La même notion, au calme : on apprend une écriture sans chronomètre.
        // C'est aussi ce que le mode apprentissage du sprint utilise pour ses
        // deux premiers paliers — la difficulté d'un apprentissage n'est pas
        // seulement dans les réglages, elle est dans le jeu qu'on affronte.
        id: 'geo-notations', title: 'Segment, Droite, Demi-droite',
        cree: '2026-08-03',
        generatorId: 'geo.notations', activityId: 'buttons',
        params: { sens: 'mixte', longueur: 'oui' },
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.NOTATIONS], niveaux: [TAGS.NIVEAU.SIXIEME] },
        instruction: "Un crochet ferme la ligne, une parenthèse la laisse filer. L'origine d'une demi-droite s'écrit toujours en premier.",
        apprentissage: NOTATIONS_APPRENTISSAGE
    },
    {
        id: 'geo-notations-sprint', title: 'Sprint des Notations',
        cree: '2026-08-03',
        generatorId: 'geo.notations', activityId: 'sprint',
        params: { sens: 'mixte', longueur: 'oui' },
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.NOTATIONS], niveaux: [TAGS.NIVEAU.SIXIEME] },
        instruction: "Crochet = la ligne s'arrête, parenthèse = elle continue. Réponds avant que la jauge ne se vide : elle se remplit de moins en moins longtemps à mesure que tu enchaînes.",
        apprentissage: NOTATIONS_APPRENTISSAGE
    },
    // ── LES ÉLÉMENTS DE GÉOMÉTRIE ───────────────────────────────────────────
    //
    // RÉMY, sa fiche de 6e à l'appui : « on pourrait faire quoi comme
    // exercice ? » J'avais croisé ses vingt-cinq exercices avec le catalogue ;
    // il a retenu l'appartenance, la lecture d'un codage et le milieu.
    //
    // CE QUI RESTE SUR SA FEUILLE : l'étoile, le badge, le pavage, les figures
    // au compas. C'est sa ligne rouge — « rien ne remplace le geste ». L'écran
    // prend ce qu'il fait mieux qu'une photocopie : une figure neuve à chaque
    // question, et la correction qui NOMME la confusion.
    ...[
        ['geo-appartenance', 'appartenance', 'segment-droite',
            'Le point est-il dessus ? (∈ et ∉)',
            "Une figure, quatre affirmations, une seule vraie. Le cœur n'est pas le "
            + "symbole : c'est qu'un point peut être sur la DROITE (AB) sans être sur le "
            + "SEGMENT [AB], qui s'arrête à ses deux bouts."],
        ['geo-appartenance-demi', 'appartenance', 'tous',
            'Le point est-il dessus ? avec les demi-droites',
            "Le même exercice, la demi-droite en plus. [AB) part de A et file du côté de "
            + "B : un point de l'autre côté de A est sur la droite, mais pas sur la "
            + "demi-droite. C'est la confusion la plus tenace du chapitre."],
        ['geo-codage-lire', 'codage', 'tous',
            'Lire un codage',
            "L'application savait POSER un codage ; voici l'inverse — le lire. Deux "
            + "segments qui portent la même marque ont la même longueur, et cela s'écrit "
            + "AB = CD, sans crochets : [AB] est un objet, AB est un nombre."],
        ['geo-milieu', 'milieu', 'tous',
            'Le milieu d\'un segment',
            "Être le milieu demande DEUX choses : être sur le segment, ET être à égale "
            + "distance des deux bouts. Une question sur cinq pose le point équidistant "
            + "qui n'est pas sur le segment — il n'est dans aucun manuel, et c'est lui "
            + "qui sépare ceux qui savent la définition de ceux qui l'ont à moitié "
            + "retenue."]
    ].map(([id, notion, sortes, title, instruction]) => ({
        id, title,
        cree: '2026-09-24',
        consignePapier: notion === 'milieu' ? 'Quelle phrase est vraie ?'
            : (notion === 'codage' ? 'Que donne le codage ?'
                : 'Quelle affirmation est vraie ?'),
        // LA FIGURE S'IMPRIME, et il a fallu un rendu pour ça.
        //
        // RÉMY : « tu oublies toutes les figures sur la version imprimé ». La
        // feuille tombait sur le rendu générique « questions écrites », qui
        // n'écrit que `prompt.papier` — d'où dix lignes « Quelle affirmation
        // est vraie ? » sans figure NI affirmations. Une question dont
        // l'énoncé entier a disparu n'est pas incomplète, elle est insoluble.
        printable: 'geoElements',
        // ET PLUS DE `colonnesPapier` : c'est le RENDU qui dispose.
        //
        // Le « 1 » qui s'y trouvait datait du rendu générique, où un bloc ne
        // portait qu'une ligne de texte. Depuis que la figure s'imprime, la
        // forme d'un bloc n'est plus une affaire de colonnes mais de
        // PROPORTIONS — une figure, puis quatre affirmations —, et seul le
        // rendu les connaît.
        generatorId: 'geo.elements', activityId: 'buttons',
        params: { notion, sortes },
        // CHAQUE EXERCICE N'OFFRE QUE LES RÉGLAGES QUI LE GOUVERNENT. Un
        // générateur qui sert trois notions déclare les réglages des trois ;
        // les poser tous sur chaque exercice donnerait à l'exercice du milieu
        // un bouton « quels objets » qui ne change rien — ce que
        // `ficheReglages.test.mjs` refuse, et à raison.
        //
        // `notion` n'y est jamais : c'est l'exercice qui la fixe, et elle est
        // dans son titre. La proposer reviendrait à offrir de changer
        // d'exercice depuis l'exercice.
        paramSchema: reglagesDeGeoElements(notion),
        motsClefs: ['appartient', 'appartenance', 'codage', 'milieu', 'segment', 'droite',
            'demi-droite', 'point', 'notation', 'géométrie', 'sixième', 'aligné'],
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.NOTATIONS],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction
    })),
    {
        // L'INÉGALITÉ TRIANGULAIRE — un trou du programme de 5e. Rémy,
        // 15 décembre : « commence par les trous du collège ». Voir
        // core/generators/inegaliteTriangulaire.js : on compare, on ne
        // construit pas (la ligne rouge).
        id: 'geo-inegalite-triangulaire', title: 'Le Triangle Existe-t-il ?',
        cree: '2026-12-15',
        generatorId: 'geo.inegalite-triangulaire', activityId: 'numpad',
        consignePapier: 'Réponds aux questions. Écris la comparaison qui justifie ta réponse.',
        skills: ['geo.triangle.inegalite'],
        motsClefs: ['inégalité triangulaire', 'triangle', 'construire', 'constructible',
            'longueurs', 'alignés', 'aplati', 'cinquième'],
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ANGLES],
            niveaux: [TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Trois longueurs font-elles un triangle ? On ne vérifie qu'UNE chose : le PLUS "
            + "GRAND côté doit être plus petit que la somme des deux autres. Comparer un autre côté "
            + "ne prouve rien — la comparaison serait toujours vraie. Et attention à l'égalité : "
            + "4 + 5 = 9 donne trois points ALIGNÉS, un triangle aplati. Les deux dernières étapes "
            + "cherchent la plus grande et la plus petite longueur possible du troisième côté."
    },
    {
        // L'HOMOTHÉTIE (3e) — un trou du programme. Rémy, 15 décembre :
        // « commence par les trous du collège ». On LIT le quadrillage, on ne
        // construit rien : voir core/generators/homothetie.js.
        id: 'geo-homothetie', title: 'L\'Homothétie sur Quadrillage',
        cree: '2026-12-15',
        generatorId: 'geo.homothetie', activityId: 'numpad',
        consignePapier: 'Réponds aux questions. Écris le calcul.',
        skills: ['geo.homothetie'],
        motsClefs: ['homothétie', 'centre', 'rapport', 'image', 'agrandissement', 'réduction',
            'rapport négatif', 'quadrillage', 'troisième'],
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.TRANSFORMATIONS],
            niveaux: [TAGS.NIVEAU.TROISIEME] },
        instruction: "L'image de A par l'homothétie de centre O et de rapport k : on compte les carreaux "
            + "pour aller de O à A, on multiplie ce trajet par k, et l'on repart de O. Un rapport "
            + "NÉGATIF retourne le trajet : l'image est de l'autre côté de O. Les dernières étapes "
            + "retrouvent le rapport sur la figure, puis son effet sur les longueurs (× la distance à "
            + "zéro de k) et sur les aires (× k²)."
    },
    {
        // LES SECTIONS DE SOLIDES (3e) — un trou du programme. Voir
        // core/generators/sectionsSolides.js.
        id: 'geo-sections', title: 'Sections de Solides',
        cree: '2026-12-15',
        generatorId: 'geo.sections', activityId: 'numpad',
        consignePapier: 'Réponds aux questions. Écris le calcul.',
        skills: ['geo.espace.sections'],
        motsClefs: ['section', 'coupe', 'plan', 'pavé', 'cylindre', 'cône', 'pyramide', 'boule',
            'sphère', 'réduction', 'Pythagore', 'espace', 'troisième'],
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ESPACE],
            niveaux: [TAGS.NIVEAU.TROISIEME] },
        instruction: "On coupe un solide par un plan, et la coupe est teintée sur le dessin. Parallèle "
            + "à une face ou à une base, la section la reproduit : un rectangle pour un pavé, un disque "
            + "pour un cylindre. Pour un cône ou une pyramide, c'est une RÉDUCTION de la base, de "
            + "rapport « distance au sommet ÷ hauteur ». Pour une boule ou un cylindre coupé le long "
            + "de l'axe, le rayon de la coupe se calcule avec Pythagore."
    },
    {
        // SE REPÉRER SUR LA SPHÈRE (3e) — un trou du programme. Voir
        // core/generators/reperageSphere.js.
        id: 'geo-sphere', title: 'Latitude et Longitude',
        cree: '2026-12-15',
        generatorId: 'geo.sphere', activityId: 'numpad',
        consignePapier: 'Réponds aux questions.',
        skills: ['geo.espace.sphere'],
        motsClefs: ['latitude', 'longitude', 'équateur', 'méridien', 'Greenwich', 'parallèle',
            'globe', 'sphère', 'hémisphère', 'coordonnées', 'troisième'],
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.ESPACE],
            niveaux: [TAGS.NIVEAU.TROISIEME] },
        instruction: "Sur le globe, la LATITUDE se compte depuis l'équateur, vers le Nord ou vers le "
            + "Sud ; la LONGITUDE se compte depuis le méridien de Greenwich, vers l'Est (à droite) "
            + "ou vers l'Ouest (à gauche). Les lignes sont tracées tous les 30°. On écrit toujours la "
            + "latitude d'abord : (30° N ; 60° O)."
    }
];

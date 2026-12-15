import { TAGS } from './tags.js';

// Chapitre « Ensembles et intervalles » — le premier de Seconde.
//
// Rémy : « on va faire des exercices de seconde. Premier type : placer des
// nombres dans le bon ensemble de nombres et aussi sur les intervalles, sur un
// axe, avec inégalité, union et intersection, il faut toujours un support
// visuel. » Puis : « il faut faire toutes les possibilités et aussi savoir
// écrire avec les signes inférieurs ou égal et le bon côté du crochet. »
//
// TROIS ENTRÉES POUR UN SEUL GÉNÉRATEUR, et c'est la façon de faire de la
// maison : les mêmes questions, réglées différemment. « Toutes les
// traductions » est celle qu'on donne en classe — c'est le mélange qui fait
// comprendre que l'inégalité, le dessin et l'intervalle sont trois écritures
// d'une même chose. Les deux autres existent pour le jour où l'on veut ne
// travailler qu'un geste : celui qui lit l'axe sans hésiter écrit encore
// ]2 ; 5[ pour [2 ; 5[.

const D = TAGS.DOMAINE.NUMERIQUE;
const ENS = TAGS.SOUS_DOMAINE.ENSEMBLES;
const LIT = TAGS.SOUS_DOMAINE.LITTERAL;
const FRAC = TAGS.SOUS_DOMAINE.FRACTIONS;
const RAC = TAGS.SOUS_DOMAINE.RACINES;
const SECONDE = TAGS.NIVEAU.SECONDE;
// Les chapitres de Seconde ajoutés le 15 décembre (Rémy : « tous les trous du
// lycée ») : la géométrie repérée et les fonctions.
const GEO = TAGS.DOMAINE.GEOMETRIQUE;
const REP = TAGS.SOUS_DOMAINE.REPERAGE;
const DON = TAGS.DOMAINE.DONNEES;
const STAT = TAGS.SOUS_DOMAINE.STATISTIQUES;
const PROB = TAGS.SOUS_DOMAINE.PROBABILITES;
const PB = TAGS.SOUS_DOMAINE.PROBLEMES;

// ── FACTORISER : SEPT BARREAUX, ET LA PROGRESSION EST LE PARCOURS ──────────
//
// Rémy, photo d'une feuille à l'appui : « peux-tu faire des exercices du type
// seconde avec factorisation de x² − y² ? Je veux que ce soit hyper progressif
// pour arriver à cela en photo. »
//
// SEPT EXERCICES ET NON UN SEUL À SEPT NIVEAUX, et c'est la réponse à « hyper
// progressif ». Un curseur de difficulté qui mélangerait tout ne serait pas
// une progression : ce serait une loterie où l'élève tombe sur le barreau 6
// avant d'avoir monté le 2. Ici, le professeur pose les sept dans une séance,
// dans l'ordre, et chacun ne travaille QU'UNE chose de plus que le précédent.
//
// Les quatre premiers montent l'identité a² − b² ; les trois derniers
// apprennent à s'en servir pour autre chose, et c'est le vrai saut de la
// Seconde. Les barreaux 3, 4 et 7 produisent exactement les formes A(x),
// D(x), B(x) et C(x) de la feuille.

export const secondeExercises = [
    {
        id: 'sec-intervalles',
        cree: '2026-09-22',
        title: 'Intervalles : les trois écritures',
        // SUR LE PAPIER ON N'ENTOURE RIEN, ON ÉCRIT.
        //
        // RÉMY, sa feuille à la main : « il manque qqch ? ». Il manquait
        // deux choses, et celle-ci était la plus trompeuse : la consigne
        // disait « Entoure la bonne réponse » devant des lignes où rien
        // n'est proposé. À l'écran c'est un choix entre quatre écritures ;
        // la feuille générique n'imprime pas les propositions, et trois
        // d'entre elles sont des DESSINS qui ne s'impriment pas du tout.
        consignePapier: 'Écris la réponse demandée.',
        colonnesPapier: 1,
        generatorId: 'nb.intervalles', activityId: 'buttons',
        params: { sens: 'toutes', forme: 'les-deux' },
        motsClefs: ['intervalle', 'crochet', 'inégalité', 'droite graduée', 'axe',
            'borne', 'infini', 'inclus', 'exclu', 'seconde', 'lycée'],
        tags: { chemin: [D, ENS], niveaux: [SECONDE] },
        instruction: "Un même ensemble de nombres s'écrit de trois façons : une inégalité, "
            + "un dessin sur la droite graduée, un intervalle. On te montre l'une, tu "
            + "reconnais l'autre — dans les six sens."
    },
    {
        id: 'sec-intervalles-ecrire',
        cree: '2026-09-22',
        title: 'Le bon côté du crochet',
        consignePapier: 'Écris l\'intervalle correspondant.',
        colonnesPapier: 1,
        generatorId: 'nb.intervalles', activityId: 'buttons',
        // C'est la demande précise de Rémy : « savoir écrire […] le bon côté du
        // crochet ». On ne demande QUE l'écriture, et les leurres sont les
        // quatre fautes de crochet — c'est l'exercice de remédiation.
        params: { sens: 'intervalle', forme: 'les-deux' },
        motsClefs: ['crochet', 'intervalle', 'inclus', 'exclu', 'borne', 'seconde'],
        tags: { chemin: [D, ENS], niveaux: [SECONDE] },
        instruction: "Écris l'intervalle. Le crochet TOURNÉ VERS L'INTÉRIEUR prend la "
            + "borne ; tourné vers l'extérieur, il la laisse dehors." 
    },
    {
        id: 'sec-intervalles-demi',
        cree: '2026-09-22',
        title: 'Demi-droites et infini',
        // Voir `sec-intervalles` : sur le papier on écrit, on n'entoure pas.
        consignePapier: 'Écris la réponse demandée.',
        colonnesPapier: 1,
        generatorId: 'nb.intervalles', activityId: 'buttons',
        // LES DEMI-DROITES SEULES, parce que la faute qu'on y fait n'est pas la
        // même : ce n'est plus « quel crochet pour 5 ? », c'est « le crochet de
        // l'infini ». Mélangée aux intervalles bornés, elle passe une fois sur
        // trois et ne se travaille jamais.
        params: { sens: 'toutes', forme: 'demi' },
        motsClefs: ['infini', 'demi-droite', 'intervalle', 'crochet', 'seconde'],
        tags: { chemin: [D, ENS], niveaux: [SECONDE] },
        instruction: "Les demi-droites, celles qui vont jusqu'à l'infini. Le crochet de "
            + "l'infini est toujours ouvert : on ne l'atteint jamais." 
    },
    {
        // ── LA FEUILLE DE RÉMY, EXACTEMENT ──────────────────────────────
        //
        // « j'aimerai ce style d'exercice », avec la photo de son énoncé :
        // « Dans chaque cas, représenter l'ensemble des nombres réels x tels
        // que : a. |x − 2| = 5 · b. |x + 4| = 1 · c. |x − 3| ⩽ 1,5 ·
        // d. |x + 2| < 4,5 ». Les quatre lignes sont tirables telles quelles :
        // a et b au barreau 2 puis 5, c et d aux barreaux 3, 4 et 6.
        //
        // IL VIENT APRÈS LES INTERVALLES, et pas seulement dans l'ordre du
        // chapitre : il s'appuie dessus. Les crochets se travaillent là-bas,
        // seuls ; ici on ne travaille QUE la distance, sur un dessin dont
        // l'élève connaît déjà la lecture.
        id: 'sec-valeur-absolue',
        cree: '2026-09-30',
        title: 'Valeur absolue : représenter sur un axe',
        consignePapier: 'Dans chaque cas, représente sur un axe l\'ensemble des nombres réels x tels que :',
        // RÉMY : « présente-le sous forme de tableau pour avoir la même taille à
        // gauche et la place à droite. Tu peux dessiner l'axe avec ou sans
        // valeur pour l'impression. » L'énoncé tenait sur une ligne écrite
        // suivie d'un pointillé — alors que ce qu'on demande est un DESSIN.
        printable: 'valeurAbsolueAxe',
        // PLUS DE `colonnesPapier` : une droite graduée coupée en deux colonnes
        // fait seize graduations sur six centimètres, et l'on n'y trace plus
        // rien à la main. C'est au rendu de disposer.
        generatorId: 'nb.valeur-absolue', activityId: 'buttons',
        // PAS DE `paramSchema` : le générateur déclare ses barreaux lui-même,
        // par `paramMarches`. Un réglage redéclaré ici gagnerait en silence
        // sur celui du générateur, qui ne le lirait plus.
        params: {},
        motsClefs: ['valeur absolue', 'distance', 'axe', 'droite graduée', 'intervalle',
            'barres', 'module', 'centre', 'rayon', 'seconde', 'lycée'],
        tags: { chemin: [D, ENS], niveaux: [SECONDE] },
        instruction: "|x − a| est la DISTANCE entre x et a : c'est la seule chose à "
            + "retenir, tout le reste en découle. |x − 2| = 5, ce sont les deux nombres "
            + "à 5 de 2 — un de chaque côté. |x − 3| ⩽ 1,5, ce sont ceux qui sont PROCHES "
            + "de 3 : le segment centré sur 3, de rayon 1,5 des deux côtés. Et attention "
            + "au signe : |x + 4| s'écrit aussi |x − (−4)|, son centre est −4."
    },
    {
        id: 'sec-ensembles',
        cree: '2026-09-22',
        title: 'Le plus petit ensemble de nombres',
        consignePapier: 'Entoure le plus petit ensemble auquel le nombre appartient.',
        colonnesPapier: 2,
        generatorId: 'nb.ensembles', activityId: 'buttons',
        // LE PIÈGE N'EST PAS LA DÉFINITION, C'EST LE CALCUL. √64 n'est pas un
        // irrationnel : il vaut 8. −18/3 n'est pas une fraction : il vaut −6.
        // L'élève qui répond à la forme ÉCRITE au lieu de la VALEUR se trompe
        // presque à tous les coups — et c'est exactement ce que le manuel de
        // Rémy (exercices 45 à 47) cherche à déclencher.
        params: { portee: 'tous' },
        motsClefs: ['ensemble', 'entier', 'naturel', 'relatif', 'décimal', 'rationnel',
            'réel', 'irrationnel', 'racine', 'fraction', 'seconde', 'lycée'],
        tags: { chemin: [D, ENS], niveaux: [SECONDE] },
        instruction: "Calcule d'abord, classe ensuite. √64 n'est pas un irrationnel : "
            + "il vaut 8, c'est un entier. Le dessin des cadres emboîtés rappelle que "
            + "chaque ensemble contient le précédent."
    },
    {
        id: 'sec-union-inter',
        cree: '2026-09-22',
        title: 'Union et intersection d\'intervalles',
        // LA CONSIGNE CHANGE AVEC LA FEUILLE. « Écris l'ensemble demandé »
        // valait quand la réponse était une ligne de texte ; on la TRACE
        // maintenant, et le rendu dit sur quelle droite.
        consignePapier: 'Trace l\'ensemble demandé sur la troisième droite.',
        // RÉMY : « présente en tableau et dessine les axes ».
        printable: 'unionInterAxe',
        generatorId: 'nb.intervalles.ensemblistes', activityId: 'buttons',
        params: { operation: 'toutes', cas: 'tous' },
        motsClefs: ['union', 'intersection', 'intervalle', 'réunion', 'commun',
            'vide', 'crochet', 'seconde', 'lycée'],
        tags: { chemin: [D, ENS], niveaux: [SECONDE] },
        instruction: "Deux intervalles dessinés l'un sous l'autre, sur la même "
            + "graduation. ∩ garde ce qui est dans les DEUX, ∪ ce qui est dans l'un OU "
            + "l'autre. Regarde où les deux traits se superposent."
    },
    {
        id: 'sec-union-inter-vide',
        cree: '2026-09-22',
        title: 'Quand l\'intersection est vide',
        consignePapier: 'Écris l\'ensemble demandé.',
        colonnesPapier: 1,
        generatorId: 'nb.intervalles.ensemblistes', activityId: 'buttons',
        // LES DEUX CAS QU'ON NE VOIT JAMAIS VENIR, isolés pour être travaillés.
        // Mélangés aux autres ils sortent une fois sur cinq, et l'élève n'a
        // jamais l'occasion d'y réfléchir deux fois de suite : il répond « il
        // n'y a pas de réponse » ou bouche le trou, et passe à la suivante.
        params: { operation: 'toutes', cas: 'separes' },
        motsClefs: ['vide', 'ensemble vide', 'union', 'intersection', 'disjoint',
            'intervalle', 'seconde'],
        tags: { chemin: [D, ENS], niveaux: [SECONDE] },
        instruction: "Deux intervalles qui ne se croisent pas, ou qui se touchent "
            + "juste. L'intersection peut être VIDE — cela s'écrit ∅ — et l'union peut "
            + "rester en deux morceaux : on ne bouche pas le trou."
    },
    // ── FACTORISER : UN EXERCICE, SEPT BARREAUX À COCHER ────────────────────
    //
    // RÉMY : « est-ce que ce ne serait pas pertinent, pour l'identité x² − a²,
    // de regrouper les exercices et de plutôt mettre des étapes avec un nombre
    // de questions ? Là on a quand même beaucoup d'exercices pour la même
    // chose. »
    //
    // Il avait raison, et le compte le disait : SEPT cartes pour les sept
    // barreaux, QUATRE pour les mêmes en pas à pas, UNE pour la révision — et
    // `barreau` était déjà un réglage. Douze cartes pour deux menus.
    //
    // La progression n'est pas perdue pour autant, elle change de place : elle
    // était dans l'ORDRE OÙ L'ON POSAIT LES CARTES, elle est maintenant dans
    // les cases cochées et la barre de partage — le mécanisme que Rémy a
    // lui-même demandé pour les relatifs et que vingt générateurs utilisent.
    // « Poser les sept dans une séance, dans l'ordre » devient « cocher les
    // sept, vingt questions » : c'est le même parcours, en un geste.
    {
        id: 'fac',
        cree: '2026-09-25',
        title: 'Factoriser : a² − b² et facteur commun',
        consignePapier: 'Factoriser les expressions suivantes.',
        colonnesPapier: 1,
        generatorId: 'lit.factorisation', activityId: 'buttons',
        // AUCUN RÉGLAGE POSÉ : toutes les cases sont cochées par défaut, et le
        // conseil de longueur suit (sept barreaux, quatorze questions). Le
        // professeur décoche ce qu'il ne travaille pas aujourd'hui.
        params: {},
        motsClefs: ['factoriser', 'factorisation', 'identité remarquable',
            'différence de carrés', 'facteur commun', 'calcul littéral',
            'progression', 'seconde', 'lycée'],
        tags: { chemin: [D, LIT], niveaux: [SECONDE] },
        instruction: "Sept barreaux, du plus simple au plus complet, et tu choisis "
            + "ceux que la classe travaille aujourd'hui. 1 : x² − 36. 2 : 9x² − 16, où "
            + "a n'est plus x tout seul. 3 : (6 − 5x)² − 1, a devient une parenthèse. "
            + "4 : (3x − 2)² − (x + 4)², b aussi. 5, 6, 7 : le facteur commun, visible "
            + "puis caché, puis à trois termes — les expressions de la feuille."
    },
    // ── ET LA MÊME CHOSE, LIGNE À LIGNE ─────────────────────────────────────
    //
    // RÉMY : « c'est génial ton idée de carte "pas à pas" prête ».
    //
    // Le pas à pas reste un RÉGLAGE — il s'applique donc à n'importe quel
    // barreau, y compris les deux premiers, qui n'y avaient pas droit quand
    // c'étaient des cartes séparées. Mais une carte déjà cochée se POSE : on
    // la prend dans le catalogue sans ouvrir les réglages, ce qui est
    // exactement ce qu'on veut quand on prépare une remédiation en fin
    // d'heure.
    //
    // RÉMY, À L'ORIGINE : « Pour les factorisations compliqué du genre
    // (x+3)² − (3x + 5)², on pourrait proposer plusieurs étapes non ? » Ces
    // questions-là ne sont pas difficiles, elles sont LONGUES : qui échoue sur
    // (x + 3)² − (3x + 5)² n'a presque jamais raté l'identité, il a perdu un
    // signe en réduisant a − b trois lignes plus bas. Seule la dernière ligne
    // est notée ; les autres sont l'écriture du raisonnement.
    {
        id: 'fac-pas',
        cree: '2026-09-25',
        title: 'Factoriser pas à pas',
        consignePapier: 'Factoriser les expressions suivantes.',
        colonnesPapier: 1,
        generatorId: 'lit.factorisation', activityId: 'buttons',
        params: { etapes: 'oui' },
        motsClefs: ['factoriser', 'factorisation', 'pas à pas', 'étapes', 'étape',
            'détaillé', 'méthode', 'identité remarquable', 'facteur commun',
            'calcul littéral', 'seconde', 'lycée'],
        tags: { chemin: [D, LIT], niveaux: [SECONDE] },
        instruction: "Les mêmes questions, écrites ligne à ligne : les deux carrés, "
            + "puis (a − b)(a + b) sans rien réduire, puis on réduit. Le champ montre "
            + "la FORME attendue — (…)² − □² — et chaque ligne est corrigée sur place. "
            + "Seule la dernière compte pour la séance."
    },
    // ── LA SÉQUENCE LABOMEP DE RÉMY — 6 décembre ────────────────────────
    // « On a ce genre d exercice la c est sur labomep ». Ce qui manquait côté
    // factorisation : RECONNAÎTRE un carré remarquable (x² + 6x + 9, puis
    // 4x² − 12x + 9), et le BROUILLON de son écran — « Appuie sur la touche
    // Entrée pour tester tes calculs. Clique sur OK seulement pour répondre ».
    {
        id: 'fac-carre',
        cree: '2026-12-06',
        title: 'Reconnaître un carré remarquable',
        consignePapier: 'Factoriser les expressions suivantes.',
        colonnesPapier: 1,
        generatorId: 'lit.carre-remarquable', activityId: 'buttons',
        params: {},
        motsClefs: ['factoriser', 'carré remarquable', 'identité remarquable', 'trinôme',
            'double produit', 'carré parfait', 'calcul littéral', 'seconde'],
        tags: { chemin: [D, LIT], niveaux: [SECONDE] },
        instruction: "x² + 6x + 9 = (x + 3)², puis 4x² − 12x + 9 = (2x − 3)². On repère "
            + "les DEUX carrés, aux deux bouts, et l'on VÉRIFIE que le terme du milieu est "
            + "bien leur double produit — c'est ce contrôle qui fait l'exercice. Le signe "
            + "du milieu donne celui de la parenthèse."
    },
    {
        id: 'fac-brouillon',
        cree: '2026-12-06',
        title: 'Factoriser au brouillon',
        consignePapier: 'Factoriser les expressions suivantes.',
        colonnesPapier: 1,
        generatorId: 'lit.factorisation', activityId: 'buttons',
        params: { etapes: 'libre' },
        motsClefs: ['factoriser', 'factorisation', 'brouillon', 'tester', 'lignes', 'étapes',
            'labomep', 'facteur commun', 'identité remarquable', 'calcul littéral', 'seconde'],
        tags: { chemin: [D, LIT], niveaux: [SECONDE] },
        instruction: "Tu écris l'expression ENTIÈRE, ligne après ligne, comme sur ta "
            + "copie. « Tester ma ligne » (ou la touche Entrée) dit seulement si elle est "
            + "encore égale à l'expression de départ — six essais. Quand tu penses avoir "
            + "fini, « C'est ma réponse » : tu as deux validations, et la factorisation "
            + "doit aller JUSQU'AU BOUT — (x − 2)(−4x + 6) n'est pas fini, il reste un 2 "
            + "à sortir."
    },
    ...[
        ['cf-1', '1. Même dénominateur',
            "La marche zéro, et la plus importante : les deux fractions sont déjà "
            + "sur le même dénominateur. On ajoute les NUMÉRATEURS, et le dénominateur "
            + "ne bouge pas. C'est ici que se décide si l'on additionnera un jour les "
            + "dénominateurs."],
        ['cf-2', '2. Un dénominateur multiple de l\'autre',
            "L'un des deux dénominateurs est déjà un multiple de l'autre : on ne "
            + "convertit qu'UNE fraction, et l'on retombe sur le cas précédent."],
        ['cf-3', '3. Dénominateurs quelconques',
            "Ni l'un ni l'autre n'est multiple : on prend leur produit comme "
            + "dénominateur commun, on convertit LES DEUX, et alors seulement on "
            + "additionne les numérateurs."],
        ['cf-4', '4. Fraction × entier',
            "La multiplication au plus simple : l'entier multiplie le NUMÉRATEUR "
            + "seulement. Multiplier le haut et le bas ne changerait rien du tout."],
        ['cf-5', '5. Fraction × fraction',
            "Haut × haut, bas × bas. Mais on SIMPLIFIE d'abord : sinon on manipule "
            + "des nombres à quatre chiffres pour rien."],
        ['cf-6', '6. Plusieurs facteurs, simplifier avant',
            "Trois facteurs, entiers et fractions mêlés. La simplification croisée "
            + "n'est plus un confort : sans elle, le calcul devient impraticable."],
        ['cf-7', '7. Diviser par un entier',
            "La division au plus simple : diviser par 3, c'est multiplier par 1/3. "
            + "C'est le DÉNOMINATEUR qui grandit — le résultat est plus petit."],
        ['cf-8', '8. Diviser par une fraction',
            "Diviser par une fraction, c'est multiplier par son inverse. On retourne "
            + "la SECONDE, jamais la première : la division n'est pas commutative."],
        ['cf-9', '9. Un entier devant une parenthèse',
            "5(2 − 7/3) : le 5 multiplie TOUTE la parenthèse. On calcule la "
            + "parenthèse d'abord, ou l'on distribue sur les deux termes — pas sur un "
            + "seul."],
        ['cf-10', '10. Les priorités',
            "Une multiplication passe avant une soustraction, même quand elle est "
            + "écrite après. On repère les morceaux, on les calcule séparément, et "
            + "l'on assemble à la fin."],
        ['cf-11', '11. Produit de deux parenthèses',
            "Deux parenthèses collées se multiplient : il n'y a pas de signe entre "
            + "elles parce qu'il est sous-entendu. On calcule chacune, puis on "
            + "multiplie."],
        ['cf-12', '12. Une fraction de fractions',
            "La grande barre est une DIVISION. On calcule le haut, puis le bas, puis "
            + "on divise l'un par l'autre — c'est-à-dire qu'on multiplie par "
            + "l'inverse du bas. C'est le barreau le plus haut : il demande tout ce "
            + "qui précède."]
    ].map(([id, titre, instruction], i) => ({
        id,
        cree: '2026-09-23',
        title: titre,
        consignePapier: 'Calculer et donner le résultat sous forme réduite.',
        colonnesPapier: 1,
        generatorId: 'nb.calculFractions', activityId: 'buttons',
        params: { barreau: String(i + 1) },
        motsClefs: ['fraction', 'fractions', 'calcul', 'dénominateur commun',
            'priorités', 'inverse', 'seconde', 'lycée', 'devoir'],
        tags: { chemin: [D, FRAC], niveaux: [SECONDE] },
        instruction
    })),
    {
        // LA QUESTION DU DEVOIR, EN ENTIER — et elle a son identifiant propre
        // plutôt qu'un numéro de barreau : elle ne monte pas d'un cran sur la
        // précédente, elle demande autre chose. Un numéro l'aurait rangée dans
        // l'échelle, où elle n'est pas.
        id: 'cf-ensemble',
        cree: '2026-09-23',
        title: 'Calculer, puis dire l\'ensemble',
        consignePapier: 'Calculer, puis préciser le plus petit ensemble auquel '
            + 'appartient le résultat.',
        colonnesPapier: 1,
        generatorId: 'nb.calculFractions', activityId: 'buttons',
        params: { barreau: 'ensemble' },
        motsClefs: ['fraction', 'ensemble', 'décimal', 'rationnel', 'seconde', 'devoir'],
        tags: { chemin: [D, FRAC], niveaux: [SECONDE] },
        instruction: "La question du devoir, en entier. On calcule, et l'on range le "
            + "RÉSULTAT dans le plus petit ensemble qui le contient. Une fraction "
            + "réduite est décimale si son dénominateur ne garde que des 2 et des 5."
    },
    // ── LES FRACTIONS, LIGNE À LIGNE ────────────────────────────────────────
    //
    // RÉMY : « oui fais les ». Trois gestes dans une somme de fractions — le
    // dénominateur commun, les numérateurs, la simplification —, et un « faux »
    // sur le résultat ne dit pas lequel a lâché. Découpé, on le voit.
    {
        id: 'cf-pas',
        cree: '2026-09-25',
        title: 'Fractions pas à pas',
        consignePapier: 'Calculer et donner le résultat sous forme réduite.',
        colonnesPapier: 2,
        generatorId: 'nb.calculFractions', activityId: 'buttons',
        // LES HUIT PREMIERS BARREAUX : les quatre opérations, chacune dans
        // tous ses cas. Les quatre du haut — priorités, deux parenthèses,
        // fraction de fractions — n'ont pas encore de chaîne : leur découpage
        // demande de NOMMER des morceaux, ce qui est un autre travail.
        params: { barreau: 'revision', etapes: 'oui' },
        motsClefs: ['fraction', 'fractions', 'pas à pas', 'étapes', 'étape', 'détaillé',
            'méthode', 'dénominateur commun', 'addition', 'produit', 'division',
            'seconde', 'lycée'],
        tags: { chemin: [D, FRAC], niveaux: [SECONDE] },
        instruction: "Les mêmes questions, écrites ligne à ligne : le dénominateur "
            + "commun, puis les numérateurs, puis la forme réduite. Le champ montre la "
            + "FORME attendue, et seule la dernière ligne compte pour la séance."
    },
    {
        id: 'cf-revision',
        cree: '2026-09-23',
        title: 'Fractions : les quatre opérations',
        consignePapier: 'Calculer et donner le résultat sous forme réduite.',
        colonnesPapier: 2,
        generatorId: 'nb.calculFractions', activityId: 'buttons',
        params: { barreau: 'revision' },
        motsClefs: ['fraction', 'révision', 'calcul', 'seconde'],
        tags: { chemin: [D, FRAC], niveaux: [SECONDE] },
        instruction: "Les huit premiers barreaux mélangés — les quatre opérations, "
            + "chacune dans tous ses cas. La question n'est plus « comment » mais "
            + "« laquelle » : regarde le signe avant de commencer."
    },
    ...[
        ['rc-1', '1. Les carrés parfaits',
            "Avant tout le reste : reconnaître un carré. √81, c'est le nombre qui, "
            + "multiplié par lui-même, donne 81 — et le dessin le dit autrement : "
            + "c'est le côté d'un carré d'aire 81."],
        ['rc-2', '2. √a × √b, quand tout tombe juste',
            "La racine traverse un produit : √4 × √25 = √100. Ici les deux sont des "
            + "carrés parfaits, donc rien ne reste dessous — on installe la règle sur "
            + "des nombres où l'on peut tout vérifier."],
        ['rc-3', '3. Sortir un carré, en un seul pas',
            "√8 = √(4 × 2) = 2√2. On cherche le carré caché dans le nombre, on le sort, "
            + "et ce qui n'est pas un carré reste dessous. C'est le geste de base, sur "
            + "des nombres où il n'y a qu'un carré à trouver."],
        ['rc-4', '4. Le plus grand carré, ou plusieurs fois de suite',
            "√72 = 6√2 — l'exercice de la photo. Deux carrés sont cachés dedans : on "
            + "peut les sortir d'un coup, ou sortir le premier puis recommencer sur ce "
            + "qui reste. Les deux chemins donnent la même réponse ; ce qui compte, "
            + "c'est de ne pas s'arrêter avant la fin. 3√8 est exact et pas terminé."],
        ['rc-5', '5. Multiplier deux racines',
            "3√2 × 5√6 : les nombres devant se multiplient entre eux, les racines entre "
            + "elles. Et l'on simplifie APRÈS, car le produit des deux radicandes cache "
            + "souvent un carré que ni l'un ni l'autre ne contenait."],
        ['rc-6', '6. Additionner : simplifier d\'abord',
            "2√8 + √18 ne s'additionne pas tel quel : on n'ajoute que des racines "
            + "SEMBLABLES. On simplifie les deux — 4√2 et 3√2 —, et alors seulement on "
            + "ajoute les nombres devant. Le √2 ne bouge pas, comme un x."],
        ['rc-7', '7. La racine ne traverse pas une addition',
            "√(9 + 16) vaut 5, et non 3 + 4. C'est le piège du haut de la page : la "
            + "barre couvre TOUTE la somme, on calcule donc ce qui est dessous avant "
            + "d'en prendre la racine. Et l'on a toujours √(a + b) < √a + √b."],
        ['rc-8', '8. Diviser, et le dénominateur qu\'on rend entier',
            "√50 ÷ √2 = √25 = 5 : la racine traverse le quotient comme le produit. Puis "
            + "la règle d'écriture du lycée : on ne laisse pas de racine en bas d'une "
            + "fraction, on multiplie en haut ET en bas par cette racine."]
    ].map(([id, titre, instruction], i) => ({
        id,
        cree: '2026-09-23',
        title: titre,
        consignePapier: 'Écrire sous la forme la plus simple.',
        colonnesPapier: 2,
        generatorId: 'nb.racines', activityId: 'buttons',
        params: { barreau: String(i + 1) },
        motsClefs: ['racine', 'racines', 'racine carrée', 'radical', 'simplifier',
            'facteurs premiers', 'seconde', 'lycée'],
        tags: { chemin: [D, RAC], niveaux: [SECONDE] },
        instruction
    })),
    // ── LES RACINES, LIGNE À LIGNE ──────────────────────────────────────────
    //
    // RÉMY, capture de 3√80 − 2√125 à l'appui, puis « oui fais les ».
    //
    // C'est le chapitre où le pas à pas paie le plus : qui rate 3√80 − 2√125
    // n'a presque jamais raté l'addition — il a raté la SIMPLIFICATION, deux
    // lignes plus haut, et un « faux » sur la réponse entière ne le dit pas.
    // Découpé, on voit laquelle des deux racines a résisté.
    {
        id: 'rc-pas',
        cree: '2026-09-25',
        title: 'Racines carrées pas à pas',
        consignePapier: 'Écrire sous la forme la plus simple.',
        colonnesPapier: 2,
        generatorId: 'nb.racines', activityId: 'buttons',
        // TOUS LES BARREAUX : le découpage vaut pour les sept qui ont plus
        // d'un geste, et le premier — √144 = 12 — se tape simplement.
        params: { barreau: 'toutes', etapes: 'oui' },
        motsClefs: ['racine', 'racines', 'racine carrée', 'radical', 'simplifier',
            'pas à pas', 'étapes', 'étape', 'détaillé', 'méthode', 'seconde', 'lycée'],
        tags: { chemin: [D, RAC], niveaux: [SECONDE] },
        instruction: "Les mêmes questions, écrites ligne à ligne : on montre le carré "
            + "caché sous la racine, on le sort, puis on calcule. Le champ montre la "
            + "FORME attendue, et chaque ligne est corrigée sur place — seule la "
            + "dernière compte pour la séance."
    },
    {
        id: 'rc-revision',
        cree: '2026-09-23',
        title: 'Racines : les quatre premiers barreaux',
        consignePapier: 'Écrire sous la forme la plus simple.',
        colonnesPapier: 2,
        generatorId: 'nb.racines', activityId: 'buttons',
        params: { barreau: 'revision' },
        motsClefs: ['racine', 'racine carrée', 'révision', 'simplifier', 'seconde'],
        tags: { chemin: [D, RAC], niveaux: [SECONDE] },
        instruction: "Les quatre premiers barreaux mélangés. La question n'est plus "
            + "« comment » mais « combien de carrés y a-t-il là-dedans » : un, deux, ou "
            + "le nombre entier en est un."
    },
    // ── LES TROUS DU LYCÉE, 15 décembre ─────────────────────────────────────
    //
    // Rémy : « commence par les trous du collège puis tous les trous du
    // lycée ». Le programme de Seconde (BO spécial n° 1 du 22 janvier 2019)
    // demandait ces quatre chapitres, et rien ne les couvrait : on factorisait
    // sans jamais résoudre, et les vecteurs ne connaissaient pas de
    // coordonnées.
    {
        id: 'sec-equations',
        cree: '2026-12-15',
        title: 'Équations, Inéquations, Signes',
        consignePapier: 'Résous, et écris l\'ensemble des solutions.',
        generatorId: 'alg.equations-seconde', activityId: 'numpad',
        skills: ['alg.equations.seconde'],
        motsClefs: ['équation', 'produit nul', 'inéquation', 'tableau de signes', 'signe',
            'x² = a', 'quotient nul', 'valeur interdite', 'ensemble des solutions', 'seconde', 'lycée'],
        tags: { chemin: [D, LIT], niveaux: [SECONDE] },
        instruction: "Six étapes : l'équation produit nul, x² = a (deux solutions, une, ou aucune), "
            + "l'inéquation du premier degré — on CHANGE le sens quand on divise par un négatif —, "
            + "le signe de ax + b, le signe d'un produit entre ses racines, et l'équation quotient nul, "
            + "où la valeur qui annule le dénominateur est interdite."
    },
    {
        id: 'sec-fonctions-reference',
        cree: '2026-12-15',
        title: 'Les Fonctions de Référence',
        consignePapier: 'Réponds aux questions.',
        generatorId: 'alg.fonctions-reference', activityId: 'numpad',
        skills: ['alg.fonctions.reference'],
        motsClefs: ['fonction carré', 'fonction inverse', 'racine carrée', 'fonction cube',
            'courbe', 'parabole', 'hyperbole', 'variations', 'croissante', 'décroissante',
            'tableau de variations', 'maximum', 'minimum', 'résolution graphique', 'seconde', 'lycée'],
        tags: { chemin: [D, LIT], niveaux: [SECONDE] },
        instruction: "x², 1/x, √x et x³ : reconnaître leurs courbes, donner leur sens de variation, "
            + "s'en servir pour COMPARER deux images sans calculer — (−3)² < (−5)² parce que la "
            + "fonction carré décroît sur les négatifs —, résoudre graphiquement, et lire un tableau "
            + "de variations. Chaque courbe est tracée dans un repère gradué."
    },
    {
        id: 'sec-repere',
        cree: '2026-12-15',
        title: 'Milieu, Distance, Vecteurs',
        consignePapier: 'Réponds aux questions. Écris le calcul.',
        generatorId: 'geo.repere-seconde', activityId: 'numpad',
        skills: ['geo.repere.seconde'],
        motsClefs: ['repère', 'coordonnées', 'milieu', 'distance', 'vecteur', 'colinéaires',
            'déterminant', 'parallélogramme', 'seconde', 'lycée'],
        tags: { chemin: [GEO, REP], niveaux: [SECONDE] },
        instruction: "Dans un repère orthonormé : le milieu (les moyennes des coordonnées), les "
            + "coordonnées d'un vecteur (arrivée moins départ), la distance (Pythagore dans le "
            + "repère), le quatrième sommet d'un parallélogramme, et la colinéarité par le "
            + "déterminant. Les points sont toujours placés dans le repère dessiné."
    },
    {
        id: 'sec-droites',
        cree: '2026-12-15',
        title: 'Droites et Systèmes',
        consignePapier: 'Réponds aux questions. Écris le calcul.',
        generatorId: 'alg.droites-seconde', activityId: 'numpad',
        skills: ['alg.droites.seconde'],
        motsClefs: ['droite', 'coefficient directeur', 'pente', 'ordonnée à l\'origine',
            'équation réduite', 'parallèles', 'système', 'deux équations', 'seconde', 'lycée'],
        tags: { chemin: [GEO, REP], niveaux: [SECONDE] },
        instruction: "Le coefficient directeur (Δy/Δx), l'équation réduite lue sur un graphique ou "
            + "trouvée par deux points, un point sur la droite ou non, les droites parallèles (même "
            + "coefficient directeur), et le système de deux équations à deux inconnues."
    },
    // LES DONNÉES DE SECONDE (15 décembre) — « Proportions et pourcentages » et
    // « Statistiques et probabilités » du programme. Le générateur commun est
    // dans `core/generators/donneesSeconde.js` ; ses leurres sont les fautes
    // du chapitre (+20 % puis −20 % « revient au même », la médiane d'une
    // série non rangée, p(A ∪ B) = p(A) + p(B)).
    {
        id: 'sec-evolutions',
        cree: '2026-12-15',
        title: 'Évolutions et Pourcentages',
        consignePapier: 'Réponds aux questions. Écris le calcul.',
        generatorId: 'num.evolutions', activityId: 'numpad',
        skills: ['num.evolutions'],
        motsClefs: ['pourcentage', 'évolution', 'coefficient multiplicateur', 'taux', 'hausse', 'baisse',
            'évolutions successives', 'réciproque', 'proportion', 'seconde', 'lycée'],
        tags: { chemin: [D, PB], niveaux: [SECONDE] },
        instruction: "Six étapes : le coefficient multiplicateur (une hausse de t % multiplie par 1 + t/100), "
            + "appliquer une évolution, calculer un taux, enchaîner deux évolutions (les coefficients se "
            + "MULTIPLIENT : +20 % puis −20 %, c'est −4 %), l'évolution réciproque (celle de +25 % est −20 %), "
            + "et la proportion d'une proportion."
    },
    {
        id: 'sec-statistiques',
        cree: '2026-12-15',
        title: 'Statistiques de Seconde',
        consignePapier: 'Réponds aux questions. Écris le calcul.',
        generatorId: 'don.stats-seconde', activityId: 'numpad',
        skills: ['don.stats.seconde'],
        motsClefs: ['statistiques', 'moyenne pondérée', 'médiane', 'quartile', 'écart interquartile',
            'effectif', 'série', 'seconde', 'lycée'],
        tags: { chemin: [DON, STAT], niveaux: [SECONDE] },
        instruction: "Cinq étapes : la moyenne pondérée par les effectifs, la médiane (on RANGE d'abord), "
            + "les quartiles au sens du programme (Q1 : la valeur de rang n ÷ 4 arrondi au-dessus), "
            + "l'écart interquartile Q3 − Q1, et ce que devient la moyenne quand on ajoute ou multiplie "
            + "chaque valeur."
    },
    {
        id: 'sec-probabilites',
        cree: '2026-12-15',
        title: 'Probabilités et Échantillonnage',
        consignePapier: 'Réponds aux questions. Écris le calcul.',
        generatorId: 'don.probas-seconde', activityId: 'numpad',
        skills: ['don.probas.seconde'],
        motsClefs: ['probabilité', 'événement contraire', 'réunion', 'intersection', 'tableau croisé',
            'échantillonnage', 'fréquence', 'fluctuation', 'seconde', 'lycée'],
        tags: { chemin: [DON, PROB], niveaux: [SECONDE] },
        instruction: "Cinq étapes : la probabilité d'un événement (issues favorables sur issues possibles), "
            + "celle du contraire (1 − p), de A ∪ B (on retire l'intersection, comptée deux fois), la lecture "
            + "d'un tableau croisé d'effectifs, et l'échantillonnage : la fréquence observée tombe-t-elle "
            + "dans [p − 1/√n ; p + 1/√n] ?"
    }
];

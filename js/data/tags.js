// LES NOMS DE RANGEMENT S'ÉCRIVENT EN FRANÇAIS.
//
// « Calcul Mental », « Nombres Décimaux », « Priorités Opératoires » : c'est la
// capitale anglaise, celle des titres de journaux américains. Le français ne
// met la majuscule qu'au premier mot et aux noms propres — les programmes de
// collège écrivent « Calcul mental » et « Résolution de problèmes ». Une
// dizaine de rubriques sur vingt-trois étaient dans ce cas, ce qui donnait au
// catalogue deux orthographes pour une même sorte de chose.
//
// Les trois dernières rubriques ajoutées — « Casse-tête », « Stratégie et
// raisonnement », « Adresse et réflexes » — étaient déjà écrites ainsi : la
// règle n'est pas nouvelle, elle est simplement appliquée partout.
//
// LES TITRES D'EXERCICES NE SONT PAS CONCERNÉS : « Additions Mystères », « La
// Balance des Équations » sont des noms d'œuvres, pas des rubriques, et c'est
// leur auteur qui les orthographie.

export const TAGS = {
    DOMAINE: {
        // DEUX ADJECTIFS AU MILIEU DE TROIS GROUPES NOMINAUX.
        //
        // « Défis et énigmes », « Grandeurs et mesures », « Organisation de
        // données » nomment des CHOSES ; « Numérique » et « Géométrique »
        // qualifiaient un nom absent. Cinq rubriques de même rang, trois
        // grammaires — et l'œil qui parcourt la colonne bute sans savoir sur
        // quoi.
        //
        // On prend les mots des PROGRAMMES DE COLLÈGE, qui nomment ces deux
        // thèmes « Nombres et calculs » et « Espace et géométrie ». Ce ne sont
        // pas des synonymes choisis au hasard : c'est le vocabulaire que Rémy
        // écrit déjà dans ses progressions, et celui que les élèves voient sur
        // leurs manuels.
        NUMERIQUE: "Nombres et calculs",
        GEOMETRIQUE: "Espace et géométrie",
        GRANDEURS: "Grandeurs et mesures",
        DONNEES: "Organisation de données",
        // RÉMY : « j'aimerai ces deux jeux là en catégorie défi ou énigme ».
        // Un cinquième domaine, et il ne double aucun des quatre autres : la
        // tour de Brahma n'est ni du numérique ni de la géométrie, c'est un
        // problème qu'on résout — le raisonnement y est le sujet, pas l'outil.
        DEFIS: "Défis et énigmes"
    },
    SOUS_DOMAINE: {
        CALCUL_MENTAL: "Calcul mental",
        NUMERATION: "Numération",
        FRACTIONS: "Fractions",
        DECIMAUX: "Nombres décimaux",
        RELATIFS: "Nombres relatifs",
        // LE CHAPITRE QUI OUVRE LA SECONDE. Rémy : « on va faire des exercices
        // de seconde. Premier type : placer des nombres dans le bon ensemble de
        // nombres et aussi sur les intervalles, sur un axe, avec inégalité,
        // union et intersection. »
        //
        // Rangé à part, et non sous « Numération » : ce n'est plus l'écriture
        // d'un nombre qu'on travaille, c'est son APPARTENANCE — à ℕ, à ℤ, à un
        // intervalle. Les deux se ressemblent de loin et ne se répondent pas.
        ENSEMBLES: "Ensembles et intervalles",
        // Le chapitre où le nombre laisse la place à la lettre. Rangé sous
        // « Calcul mental », il aurait disparu au milieu des tables — c'est
        // pourtant l'entrée en algèbre, et elle se travaille pour elle-même.
        LITTERAL: "Calcul littéral",
        // Rémy, photo d'un cahier : « et ce genre de chose aussi » — √(a+b) et
        // √a + √b d'un côté, la descente √72 = … = 6√2 de l'autre. Rangé à
        // part plutôt que sous « Calcul mental » : une racine n'est pas une
        // opération de plus à savoir poser, c'est une écriture qu'on apprend à
        // rendre plus simple, et cela se travaille pour soi.
        RACINES: "Racines carrées",
        REPERAGE: "Repérage",
        // La symétrie axiale ouvre la sixième, la centrale la cinquième, la
        // translation et la rotation la quatrième : quatre chapitres qui se
        // suivent d'une année sur l'autre et se répondent. Rangés sous
        // « Repérage », ils disparaissaient au milieu des coordonnées.
        TRANSFORMATIONS: "Transformations",
        // LE CHAPITRE DE SECONDE QUI MANQUAIT. Rémy, 6 décembre : « As tu fais
        // des exercices sur la relation de Chasles ? » — rien ne portait le mot.
        // À part des transformations : la translation de quatrième DÉPLACE une
        // figure ; en seconde, le vecteur devient un objet qu'on additionne et
        // qu'on multiplie, et c'est cela qui se travaille ici.
        VECTEURS: "Vecteurs",
        ANGLES: "Angles",
        NOTATIONS: "Notations et vocabulaire",
        PRIORITES: "Priorités opératoires",
        LOGIQUE: "Logique",
        PERIMETRE_AIRE: "Périmètre et aire",
        // LE TROISIÈME TROU QUE L'INVENTAIRE DU 16 NOVEMBRE A TROUVÉ, et le plus
        // gros : pas une compétence, pas un exercice, à aucun niveau. Rémy :
        // « tu me fais les volumes ».
        //
        // UNE RUBRIQUE À PART, ET NON SOUS « PÉRIMÈTRE ET AIRE ». Elles se
        // ressemblent de loin — on mesure, on applique une formule — et c'est
        // justement pour cela : toute l'année se passe à faire comprendre
        // qu'une aire se compte en cm² et un volume en cm³, et qu'on ne les
        // additionne pas. Les ranger ensemble serait dire le contraire.
        VOLUMES: "Volumes",
        ESPACE: "Géométrie dans l'espace",
        TABLEUR: "Tableur",
        // RÉMY, 18 novembre : « J'aimerai bien des exercices pour apprendre
        // python ». Une rubrique à part, et non sous « Tableur » : les deux
        // sont de l'outillage, mais un tableur se REMPLIT quand un programme
        // s'EXÉCUTE, ligne après ligne — et c'est justement cette exécution
        // pas à pas que les treize marches de « Python pas à pas » apprennent
        // à suivre.
        //
        // Le nom est celui des programmes de collège, comme les domaines
        // au-dessus : « Algorithmique et programmation ».
        PROGRAMMATION: "Algorithmique et programmation",
        // LES DEUX CHAPITRES QUE LE CATALOGUE N'AVAIT PAS DU TOUT. Rémy, dans sa
        // progression de quatrième : « Statistique (Médiane, moyenne, étendue,
        // fréquence: listes) » et « Probabilités ». Mesuré avant d'écrire une
        // ligne : zéro exercice sur 238 pour l'un comme pour l'autre.
        //
        // DEUX RUBRIQUES ET NON UNE, bien que les programmes les annoncent
        // ensemble (« Statistiques et probabilités »). Elles ne se répondent
        // pas : une statistique RÉSUME ce qui est arrivé, une probabilité
        // PRÉVOIT ce qui peut arriver. Les ranger sous un même nom obligerait
        // l'élève qui cherche « médiane » à traverser les tirages de dés.
        STATISTIQUES: "Statistiques",
        PROBABILITES: "Probabilités",
        DUREES: "Heures et durées",
        PROBLEMES: "Résolution de problèmes",
        // Les deux familles de défis, et elles ne se mélangent pas : un
        // casse-tête se cherche seul et se gagne en un nombre de coups, une
        // énigme se raconte et se démontre.
        CASSE_TETE: "Casse-tête",
        STRATEGIE: "Stratégie et raisonnement",
        // ET UNE TROISIÈME FAMILLE, QUI N'EST PAS DES MATHS DU TOUT. Rémy, sur
        // Les Petites Ailes : « n'en fais pas un jeu mathématiques […] c'est
        // plus un jeu de réflexe ». Le ranger sous « Calcul mental » était le
        // mensonge d'avant : il n'y a rien à calculer, il y a un geste à
        // sentir. Une récréation assumée se range à sa place plutôt que de se
        // déguiser en exercice.
        ADRESSE: "Adresse et réflexes"
    },
    // Le troisième niveau de chemin a été retiré : « Tables de Multiplication »
    // coupait le calcul mental en deux dans l'arbre, et l'on ne trouvait plus
    // les tables sous « Calcul mental ». C'est devenu un MOT-CLEF, qui se
    // cherche et ne range rien.
    NIVEAU: {
        CM2: "CM2",
        SIXIEME: "6ème",
        CINQUIEME: "5ème",
        QUATRIEME: "4ème",
        TROISIEME: "3ème",
        // LE LYCÉE COMMENCE ICI. Rémy : « oui rajoute le niveau seconde ».
        //
        // Presque tout le code lit `Object.values(TAGS.NIVEAU)` pour ordonner
        // les niveaux — filtres du catalogue, arbre, tri des dossiers — donc
        // cette seule ligne les met tous à jour, dans l'ordre de la scolarité.
        // Un seul endroit recopiait la liste à la main (`ui/choisirExercice`) ;
        // il lit désormais ici comme les autres.
        SECONDE: "2nde"
    }
};

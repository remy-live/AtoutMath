import { PALIERS_SERPENTS } from '../core/serpents.js';
import { PALIERS_CROISES } from '../core/croises.js';
import { TAGS } from './tags.js';
import { STATUS } from './status.js';
import { REGLAGE_SAISIE } from '../ui/champsGrille.js';
import { NIVEAUX as NIVEAUX_CHANTIER } from '../core/chantier.js';
// Les dominos empruntent leurs questions aux autres notions : la liste des
// sources est tenue là où elle est vérifiée, pas recopiée ici.
import { SOURCES as SOURCES_DOMINOS } from '../core/generators/dominos.js';
import { casesDeNiveau } from '../core/generators/logigramme.js';
// LES BARREAUX DES PRIORITÉS VIENNENT DU MOTEUR, pas d'une copie : ils
// vivaient en trois exemplaires identiques — ici deux fois, et une troisième
// dans la feuille papier — et rien ne les tenait d'accord.
import { MARCHES_PRIORITES, MARCHES_OPPOSE, ANCIEN_NIVEAU } from '../core/priorites.js';
import { paramMarches } from '../core/progression.js';
import { MARCHES_SKWEEK, ANCIEN_SKWEEK } from '../core/skweek.js';
import { CHOIX_DE_PAGE } from '../core/generators/motSecretFiche.js';
import { ORDRES } from '../core/generators/enigmeFeuilleFiche.js';

// `status` absent = validé. Ne sont marqués que les exercices qui ne le sont
// pas encore — ici les jeux autonomes, qui n'ont pas été portés sur le contrat
// Item : ils n'ont ni aides graduées ni distracteurs expliqués.

// Un exercice n'est plus du code : c'est un assemblage déclaratif
//   générateur (quelle question)  ×  activité (comment on y répond)
// plus des paramètres. Aucun `gameType` pointant vers un fichier, aucun
// `paramSchema` recopié : le schéma de configuration est déduit du registre
// (voir js/games/configUI.js).
//
// Conséquence : proposer « les fractions dans le jeu des taupes » ne demande
// aucun développement, seulement une ligne de plus dans ce fichier.

export const calculExercises = [
    // L'ÉPREUVE D'AUTOMATISMES. Rémy, 28 novembre : « On pourrait faire des
    // épreuves à automatismes comme c'est demandé. 10 questions de 10 thèmes
    // différents ». Dix questions tirées des exercices du catalogue, une par
    // thème, sur une seule copie : vingt minutes, sans calculatrice, réponses
    // tapées, une note sur 10. Voir `core/automatismes.js`.
    {
        id: 'auto-epreuve',
        cree: '2026-11-28',
        title: 'Épreuve d\'Automatismes',
        generatorId: 'auto.epreuve', activityId: 'epreuve-automatismes',
        // UNE ÉPREUVE, MÊME DANS UN PARCOURS D'ENTRAÎNEMENT : elle se note et ne
        // se recommence pas. Lu par l'écran de fin d'étape et par la carte
        // d'encouragement ; sa forme d'étape (dix questions, aucun seuil, un
        // sujet pour la classe) vient de `etapeImposee`, dans son générateur.
        epreuve: true,
        skills: ['auto.automatismes'],
        params: { niveau: '3ème' },
        motsClefs: ['automatismes', 'brevet', 'DNB', 'questions flash', 'sans calculatrice',
            'rituel', 'épreuve', 'interrogation', 'révisions'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Comme la première partie du brevet : dix questions de dix thèmes différents, vingt minutes, sans calculatrice. Tout est sur une seule copie : réponds dans l'ordre que tu veux, saute une question qui te bloque et reviens-y. Seule la réponse compte — pas de justification. Quand tu as fini, ou quand le temps est écoulé, tu rends ta copie, et la correction arrive d'un coup, avec ta note sur 10."
    },
    // LE QCM DU PROFESSEUR. Rémy, remarque 95 : « la possibilité de générer
    // facilement un qcm pour un prof et que ça puisse être noté ». Ses
    // questions sont celles du professeur, rangées au serveur avec leur clé
    // (docs/qcm.md) : ajouté à un parcours, il ouvre la fenêtre où l'on en
    // choisit un ou en colle un nouveau. `professeurSeul` : il n'est proposé
    // qu'au professeur — un élève qui l'ouvrirait sans séance n'aurait rien à
    // faire —, et une séance qui le contient tourne comme les autres.
    {
        id: 'qcm-prof',
        cree: '2026-12-07',
        title: 'QCM du Professeur',
        professeurSeul: true,
        generatorId: 'qcm.prof', activityId: 'qcm-copie',
        epreuve: true,
        sansRevision: true,
        skills: ['auto.qcm'],
        params: {},
        motsClefs: ['qcm', 'questionnaire', 'choix multiple', 'interrogation', 'évaluation', 'quiz'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Les questions de ton professeur, sur une seule copie. Une case ronde : une seule bonne réponse. Une case carrée : il peut y en avoir plusieurs. Réponds dans l'ordre que tu veux, puis rends ta copie : la correction arrive d'un coup."
    },
    {
        id: 'calc-add',
        cree: '2026-07-26',
        consignePapier: "Calcule.",
        colonnesPapier: 4,
        title: 'Additions Mystères',
        generatorId: 'calc.addition', activityId: 'bubbles',
        params: { max: 10 },
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME] },
        instruction: "Trouve la somme des deux nombres affichés et sélectionne la bonne bulle."
    },
    {
        id: 'calc-sub',
        cree: '2026-07-28',
        consignePapier: "Calcule.",
        colonnesPapier: 4,
        title: 'Soustractions Éclair',
        generatorId: 'calc.soustraction', activityId: 'bubbles',
        // La seconde moitié se répond au pavé : reconnaître 13 parmi trois
        // nombres n'est pas produire 13.
        params: { max: 20 },
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME] },
        instruction: "Calcule la différence et clique sur la bonne bulle."
    },
    {
        id: 'calc-mult-flash',
        cree: '2026-07-26',
        consignePapier: "Calcule.",
        colonnesPapier: 4,
        title: 'Flash Mult',
        generatorId: 'calc.mult.fact', activityId: 'bubbles',
        params: { tables: [2, 3, 4, 5, 6, 7, 8, 9, 10] },
        motsClefs: ['tables', 'multiplication'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME] },
        instruction: "Choisis la bulle qui contient le résultat correct de la multiplication."
    },
    {
        id: 'calc-pythagore',
        cree: '2026-07-26',
        consignePapier: "Calcule.",
        colonnesPapier: 3,
        title: 'Table de Pythagore',
        generatorId: 'calc.mult.fact', activityId: 'pythagore',
        params: { tables: [2, 3, 4, 5, 6, 7, 8, 9, 10] },
        motsClefs: ['tables', 'multiplication'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME] },
        instruction: "Le résultat est donné, la table est vide : clique une case dont ligne × colonne fait ce résultat. Toutes les décompositions justes sont acceptées (6×7 comme 7×6)."
    },
    {
        id: 'calc-mult-missing',
        cree: '2026-07-26',
        revisions: [
            {
                date: '2026-08-19',
                quoi: 'Des bulles comme tous les autres exercices à propositions : il était le '
                    + 'seul à porter de petites cases carrées, héritées d\'un digicode qui '
                    + 'n\'avait plus de clavier à montrer.'
            }
        ],
        consignePapier: "Complète.",
        colonnesPapier: 4,
        title: 'Facteur Manquant',
        // DES BULLES, COMME SES DIX-HUIT VOISINS. Rémy : « la présentation
        // avec les bulles ou rectangle de choix n'est pas la même ». Il était
        // le SEUL exercice à propositions à sortir du lot, avec la variante
        // « digicode » — de petites cases blanches carrées là où Flash Mult,
        // Divisions Express et Sprint Chrono posent tous de grandes bulles.
        //
        // La métaphore du digicode se tenait quand la grille montrait tout un
        // clavier de chiffres, comme un code de porte. Elle ne se tient plus
        // depuis que l'aide progressive n'affiche que deux propositions puis
        // quatre : deux petits carrés ne sont pas un digicode, ce sont deux
        // boutons ratés.
        generatorId: 'calc.mult.missing', activityId: 'bubbles',
        params: { tables: [2, 3, 4, 5, 6, 7, 8, 9, 10] },
        motsClefs: ['tables', 'multiplication'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Trouve le nombre manquant dans l'égalité, puis choisis-le parmi les propositions. "
            + "Pour y arriver, on ne multiplie pas au hasard : on DIVISE. Le facteur cherché, "
            + "c'est le résultat divisé par le facteur connu — et c'est ce raccourci qu'on veut "
            + "voir s'installer, parce qu'il est la table lue à l'envers."
    },
    {
        id: 'calc-division',
        cree: '2026-07-28',
        consignePapier: "Calcule.",
        colonnesPapier: 4,
        title: 'Divisions Express',
        generatorId: 'calc.division', activityId: 'bubbles',
        params: { tables: [2, 3, 4, 5, 6, 7, 8, 9, 10] },
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Trouve le quotient exact de la division affichée."
    },
    {
        id: 'calc-prio',
        cree: '2026-07-26',
        consignePapier: "Quelle opération faut-il effectuer en premier ?",
        colonnesPapier: 1,
        title: 'Prio-Bot Express',
        generatorId: 'calc.priorites', activityId: 'buttons',
        // Les niveaux et la taille des nombres se règlent : les expressions
        // venaient de quatre gabarits fixes, à trois nombres de moins de dix.
        //
        // LA CARTE NE REDIT PLUS LE SCHÉMA DU GÉNÉRATEUR. Elle en recopiait le
        // menu « Difficulté » mot pour mot ; depuis que ce menu est une
        // colonne de cases, la recopie l'aurait fait réapparaître ici seul.
        // La carte pose seulement les cases cochées à l'ouverture.
        params: { mode: 'operation', marches: ['1', '2'], parentheses: false, grands: false },
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.PRIORITES], niveaux: [TAGS.NIVEAU.CINQUIEME] },
        instruction: "Sélectionne l'opération à effectuer en premier selon les règles de priorité."
    },
    {
        // LES PARENTHÈSES, À PART. Rémy : « tu m'en fais un autre avec des
        // parenthèses ». C'est bien un autre exercice, et non un réglage caché
        // du premier : la règle change de nature. « × et ÷ avant + et − » se
        // décide en regardant les SIGNES ; « les parenthèses d'abord » se
        // décide en regardant la FORME, avant même de lire les signes. Un
        // élève peut tenir la seconde et rater la première, ou l'inverse — et
        // c'est ce qu'on veut voir séparément.
        id: 'calc-prio-parentheses',
        cree: '2026-08-15',
        consignePapier: "Quelle opération faut-il effectuer en premier ?",
        colonnesPapier: 2,
        title: 'Prio-Bot Parenthèses',
        generatorId: 'calc.priorites', activityId: 'buttons',
        // LES DEUX DERNIERS NIVEAUX COCHÉS, ET EUX SEULS : ce sont ceux où les
        // parenthèses existent. Les deux premiers restent visibles dans le
        // panneau — décochés — parce qu'un professeur qui veut réviser la
        // règle des signes avant d'ouvrir les parenthèses n'a plus à changer
        // d'exercice pour cela.
        params: { mode: 'operation', marches: ['3', '4'], parentheses: true, grands: false },
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.PRIORITES], niveaux: [TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Les parenthèses passent AVANT tout le reste — avant même les multiplications. "
            + "S'il y en a plusieurs, on commence par le groupe le plus intérieur. Sélectionne "
            + "l'opération à effectuer en premier."
    },
    {
        id: 'calc-prio-resultat',
        cree: '2026-07-28',
        consignePapier: "Calcule en respectant les priorités, et détaille.",
        colonnesPapier: 2,
        title: 'Prio-Bot Calcul',
        generatorId: 'calc.priorites', activityId: 'bubbles',
        params: { mode: 'resultat', marches: ['1', '2'] },
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.PRIORITES], niveaux: [TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Calcule l'expression en respectant les priorités opératoires."
    },
    {
        // LES DEUX CHAPITRES QUI SE PIÈGENT L'UN L'AUTRE. Rémy : « on va coupler
        // deux exercices, celui de priorités opératoires et aussi les nombres
        // relatifs. Tu le rajoutes en exercice à part. »
        //
        // À PART, ET NON UNE CASE À COCHER DU PREMIER. Mêlé aux séries de
        // priorités pures, on n'aurait jamais su ce qui coince : la règle de
        // priorité, la règle des signes, ou leur rencontre. Séparé, il a sa
        // compétence et sa ligne au bilan — et le professeur voit lequel des
        // deux il doit reprendre.
        id: 'calc-prio-relatifs',
        jeu: false,
        cree: '2026-09-02',
        consignePapier: "Calcule en respectant les priorités, écris les calculs. Attention aux signes.",
        colonnesPapier: 4,
        title: 'Prio-Bot Relatifs',
        // LA CASCADE, ET NON LE QCM. Rémy : « sur les Prio-Bot relatifs, ne
        // mets pas de QCM mais plutôt des calculs en ligne par étape ».
        //
        // Il a raison, et pour une raison qui tient à ce chapitre-là. La faute
        // des relatifs se commet À UNE LIGNE PRÉCISE : on calcule 3 × (−2)
        // correctement, puis on recopie « 5 − 6 » au lieu de « 5 − (−6) ». Le
        // QCM ne voit que le résultat final — il dit « faux » sans pouvoir dire
        // où. La cascade s'arrête sur la ligne fautive, et c'est là que la
        // règle des signes se corrige.
        //
        // LE GÉNÉRATEUR RESTE, POUR LE PAPIER : les distracteurs qu'il fabrique
        // — l'ordre de gauche à droite, le signe du produit oublié, les deux
        // moins qui ne s'annulent pas — n'ont plus d'emploi à l'écran, mais
        // c'est lui qui sait tirer une expression avec des négatifs.
        activityId: 'priorites',
        printable: 'priorites', printGeneratorId: 'calc.priorites-fiche',
        printParams: { relatifs: true },
        skills: ['num.prio.relatifs'],
        params: { niveau: 2, parentheses: false, relatifs: true },
        paramSchema: [
            // LA MÊME ÉCHELLE QUE « Priorités : ligne par ligne », cochée —
            // voir là-bas. Elle est partagée, et non recopiée : deux listes
            // identiques au mot près finissent toujours par diverger.
            paramMarches({ marches: MARCHES_PRIORITES, mot: 'barreau',
                ancien: ANCIEN_NIVEAU }),
            {
                id: 'parentheses', type: 'checkbox', label: 'Avec des parenthèses',
                aide: 'Sans elles, seule la rencontre des deux règles est en jeu : '
                    + 'la priorité désigne l\'opération, les signes la calculent.',
                default: false
            }
        ],
        tags: {
            // AUSSI DANS « Nombres relatifs » — voir cheminsDe() dans
            // core/rangement.js. Rémy : « il était dans priorités mais il
            // peut être aussi dans nombre relatifs ».
            aussi: [[TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.RELATIFS]],
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.PRIORITES],
            niveaux: [TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: "Calcule l'expression en respectant les priorités — et cette fois les nombres "
            + "peuvent être négatifs. Fais les trois pas dans l'ordre : la règle de priorité "
            + "DÉSIGNE l'opération, la règle des signes la CALCULE, puis on réécrit la ligne "
            + "entière. Le « − » collé à un nombre entre parenthèses est son SIGNE, pas une "
            + "opération : dans 5 − 3 × (−2), il n'y a que deux opérations. Et soustraire un "
            + "nombre négatif revient à ajouter son opposé : 5 − (−6) = 5 + 6 = 11."
    },
    {
        // LA RÉÉCRITURE LIGNE À LIGNE. Les deux exercices ci-dessus posent la
        // question en QCM : quelle opération, ou quel résultat. Celui-ci fait
        // ÉCRIRE la suite du calcul — et c'est là qu'apparaît la faute qui
        // coûte vraiment des points : calculer 4 × 5 juste, puis oublier le
        // « − 2 » en passant à la ligne. Un QCM ne la voit jamais.
        id: 'calc-prio-cascade',
        jeu: false, title: 'Priorités : ligne par ligne',
        colonnesPapier: 4,
        cree: '2026-08-14',
        activityId: 'priorites',
        // Sur le papier, c'est le MÊME exercice en plus exigeant : à l'écran
        // la machine recopie le reste de la ligne, sur la feuille personne ne
        // le fait à la place de l'élève — et c'est là qu'on perd ses points.
        printable: 'priorites', printGeneratorId: 'calc.priorites-fiche',
        // PAS DE `printParams` ICI. Il ÉCRASE les réglages du panneau
        // (`{...params, ...printParams}` dans printSheet.js) : y répéter
        // `puissances: false` rendait la case « Avec des puissances » sans
        // effet sur la feuille — on la cochait, et le PDF sortait sans une
        // seule puissance. Les trois réglages viennent du panneau, et `params`
        // ci-dessous porte déjà les valeurs par défaut.
        consignePapier: 'Calcule en respectant les priorités, écris les calculs.',
        skills: ['num.prio'],
        params: { niveau: 2, parentheses: true, puissances: false },
        paramSchema: [
            // L'ÉCHELLE SE COCHE, ELLE NE SE CHOISIT PLUS DANS UN MENU.
            //
            // Rémy : « il faudrait pouvoir faire les check box comme pour le
            // calcul littéral ». Un menu à choix unique ne sait dire qu'un
            // barreau ; la colonne de cases dit « les trois premiers », « le 2
            // et le 4 », « le dernier tout seul » — et c'est très exactement
            // comment on prépare une séance après une leçon.
            //
            // LES BARREAUX SONT CEUX DU MOTEUR, pas une copie : ils vivaient
            // en trois exemplaires identiques (ici, dans « Prio-Bot Relatifs »
            // et dans la feuille papier), et rien ne les tenait d'accord.
            paramMarches({ marches: MARCHES_PRIORITES, mot: 'barreau',
                ancien: ANCIEN_NIVEAU }),
            {
                id: 'parentheses', type: 'checkbox', label: 'Avec des parenthèses',
                aide: 'Sans elles, seule la règle « × et ÷ avant + et − » est en jeu — et le tirage garantit qu\'un calcul de gauche à droite donne toujours faux.',
                default: true
            },
            {
                // LES PUISSANCES DANS LA CASCADE. Rémy : « des priorités avec les
                // puissances. Tu as déjà un moteur hyper complet sur les priorités. »
                // C'est un RÉGLAGE de l'exercice existant, pas un second exercice :
                // la règle qu'on ajoute — la puissance avant le × — n'a de sens
                // qu'au milieu de toutes les autres.
                id: 'puissances', type: 'checkbox', label: 'Avec des puissances',
                aide: 'Ajoute une ou deux puissances dans les expressions. Elles se calculent après '
                    + 'les parenthèses et avant les multiplications.',
                default: false
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.PRIORITES], niveaux: [TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Clique sur l'opération qu'il faut faire EN PREMIER : elle se souligne. Donne son résultat dans le trou, et la ligne suivante s'écrit — en RECOPIANT tout le reste. C'est la recopie qui coûte des points en contrôle, pas la règle : on calcule 4 × 5 correctement, et on oublie le « − 2 ». Avec le réglage « Avec des puissances », un cran s'ajoute à la règle : les parenthèses d'abord, PUIS les puissances, puis les multiplications et les divisions, et enfin les additions et les soustractions. Une puissance se clique comme un signe — c'est elle, l'opération."
    },
    {
        // L'ARBRE DE CALCULS — demandé par Rémy le 27 octobre, d'après un fil
        // de profs où une collègue cherche des arbres « éditables » et où la
        // seule réponse est « Latex… Le super package ProfCollege ».
        //
        // DEUX QUESTIONS, ET C'EST LE MANUEL QUI LES POSE AINSI : « Recopier
        // et compléter », puis « écrire l'expression en ligne ». La seconde
        // est celle qui apprend quelque chose — un élève sait calculer
        // −0,6 × (−5), il ne sait pas parenthéser — et c'est pour elle que la
        // compétence 'num.prio.parentheses' a été créée : 'num.prio' dit en
        // toutes lettres « dans un calcul SANS parenthèses ».
        //
        // ET IL S'IMPRIME, parce que c'est de cela qu'il s'agissait depuis le
        // début : « Recopier et compléter » est une consigne de photocopie, et
        // la collègue cherchait une fiche réglable, pas un écran.
        id: 'calc-arbre',
        jeu: false,
        cree: '2026-10-27',
        title: 'L\'Arbre de Calculs',
        consignePapier: 'Complète l\'arbre, puis écris l\'expression en ligne.',
        colonnesPapier: 2,
        printable: 'arbreCalcul',
        generatorId: 'num.arbre-calcul', activityId: 'arbreCalcul',
        skills: ['num.prio.parentheses'],
        // UN ARBRE NE SE RÉVISE PAS : refaire le même ne corrige pas la
        // parenthèse oubliée. Ce qu'on remonte, c'est le réglage « Ce qu'on
        // demande », et cela se décide au catalogue.
        sansRevision: true,
        params: { nbQuestions: 4, taille: 'moyen', nombres: 'relatifs',
            operations: 'sans-division', question: 'completer' },
        motsClefs: ['arbre', 'arbre de calculs', 'priorités', 'parenthèses', 'expression',
            'en ligne', 'relatifs', 'compléter', 'calcul'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.PRIORITES], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Les cases bleues du haut portent les nombres donnés. Chaque rond est une opération : elle prend les deux cases qui pointent vers elle et descend son résultat dans la case du dessous. La dernière case est ROUGE — c'est le résultat de tout l'arbre. Avec le réglage « Ce qu'on demande », l'exercice bascule sur la vraie difficulté : ÉCRIRE CE CALCUL EN UNE SEULE LIGNE. Pars de la case du bas, qui porte la dernière opération : c'est elle qui coupe la ligne en deux morceaux, et chaque morceau prend ses parenthèses dès qu'il contient une opération plus faible. (−0,6 × (−5) + (−0,4)) × (−8 − 2) vaut −26 ; les mêmes nombres sans parenthèses valent tout autre chose. Toute écriture juste est acceptée, parenthèses en plus comprises."
    },
    {
        // LE MOINS DEVANT UNE PARENTHÈSE, UN BARREAU À LA FOIS.
        //
        // Rémy : « les élèves galèrent aux exercices −(−3+5×6)−(−7). Comment les
        // aider ? Peut-être commencer par remplacer +(−3), puis faire −(−3+7) en
        // les guidant sur les parenthèses puis faire les priorités opératoires »
        // — puis, une fois l'échelle proposée : « oui et je pense qu'il faut
        // être progressif ».
        //
        // CETTE EXPRESSION-LÀ N'ÉTAIT PAS TIRABLE. Toutes les formes du moteur
        // commencent par un nombre ou par une parenthèse ouvrante : un moins
        // appliqué à un GROUPE n'existait pas. Le barreau 4 est exactement ce
        // qu'il écrit au tableau.
        //
        // POURQUOI UN EXERCICE À PART, ET NON UN CRAN DE PLUS SUR « Prio-Bot
        // Relatifs ». Le geste n'est pas le même : là-bas on tranche un ORDRE
        // (× avant +), ici on supprime une PARENTHÈSE en changeant un signe. Les
        // deux se piègent l'un l'autre, et c'est déjà pour cela que les
        // priorités et les relatifs ont été séparés. Chacun garde sa ligne au
        // bilan, et Rémy voit lequel des deux reprendre.
        //
        // L'ORDRE DES BARREAUX S'ÉCARTE DE SA PREMIÈRE IDÉE, ET C'EST ASSUMÉ.
        // Il proposait −(−3+7) AVANT les priorités ; on l'a mis après. Dans
        // −(−3 + 5 × 6), la règle du signe est inapplicable tant que l'intérieur
        // n'est pas un seul nombre — un élève à qui l'on montre −(−3+7) d'abord
        // écrit « 3 − 5 × 6 », ce qui est faux et plausible. Le moteur le lui
        // refuse désormais en toutes lettres (« on calcule d'abord ce qu'il y a
        // dedans ») ; l'échelle doit dire la même chose que lui.
        id: 'calc-prio-oppose',
        jeu: false,
        cree: '2026-09-29',
        title: 'Le Moins devant la Parenthèse',
        consignePapier: 'Calcule en respectant les priorités, écris les calculs. '
            + 'Attention au moins devant la parenthèse.',
        colonnesPapier: 4,
        activityId: 'priorites',
        // ET IL S'IMPRIME — relevé par Rémy dans sa revue du catalogue.
        //
        // L'exercice portait DÉJÀ sa consigne papier et ses quatre colonnes :
        // il lui manquait seulement un générateur, parce qu'il n'existe qu'à
        // l'écran. Le moteur savait pourtant tout faire — `tirerExpression`
        // prend `avecOppose`, `etapesMax` aussi. Il n'y avait rien à écrire,
        // seulement à brancher, et `printParams` est fait pour ça.
        printable: 'priorites', printGeneratorId: 'calc.priorites-fiche',
        printParams: { oppose: true, relatifs: true },
        skills: ['num.prio.relatifs'],
        // `niveauOppose` DIT AU MOTEUR OÙ EN EST L'ÉCHELLE COMPLÈTE. Cet
        // exercice ne porte plus que ses deux derniers barreaux ; ses formes
        // sont celles qui, dans `FORMES_OPPOSE`, portent une priorité.
        params: { niveau: 1, oppose: true, relatifs: true },
        paramSchema: [
            // LES DEUX DERNIERS CRANS DE L'ÉCHELLE, cochés plutôt que choisis
            // dans un menu. Les quatre premiers sont dans « La règle du signe »
            // et « Enlever les parenthèses » : cet exercice ne porte que ceux
            // où une priorité entre en jeu.
            paramMarches({ marches: MARCHES_OPPOSE, mot: 'barreau',
                ancien: ANCIEN_NIVEAU })
        ],
        motsClefs: ['opposé', 'moins devant une parenthèse', 'supprimer les parenthèses',
            'relatifs', 'priorités', 'signe', 'parenthèses'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.PRIORITES],
            // AUSSI DANS « Nombres relatifs » — voir cheminsDe() dans
            // core/rangement.js. Rémy : « il était dans priorités mais il
            // peut être aussi dans nombre relatifs ».
            aussi: [[TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.RELATIFS]],
            niveaux: [TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Un moins qui n'a rien à sa gauche n'est pas une soustraction : il prend "
            + "l'OPPOSÉ de ce qui le suit. Et il ne peut s'appliquer qu'à UN SEUL nombre — "
            + "tant qu'il reste un calcul dans la parenthèse, c'est lui qu'on fait d'abord. "
            + "Clique sur l'opération à faire en premier, donne son résultat, et la ligne "
            + "suivante s'écrit. C'est le DERNIER barreau de l'échelle : la règle du signe "
            + "se travaille d'abord dans « La règle du signe », puis dans « Enlever les "
            + "parenthèses »."
    },
    {
        // ═══════════════════════════════════════════════════════════════════
        // BARREAU 1 — LA RÈGLE DU SIGNE, EN QCM, PAR LE SYSTÈME DE QCM.
        //
        // RÉMY, DEVANT LA PREMIÈRE VERSION : « pourquoi n'utilises tu pas le
        // système de QCM, pourquoi as tu tout refait », puis « ce n'est pas
        // trop joli non plus ».
        //
        // Il avait raison. J'avais écrit un QCM à la main dans le jeu des
        // priorités, alors que `activities/choice.js` existe et dit lui-même
        // qu'il est « une seule implémentation pour tous les jeux à
        // propositions cliquables ». Le mien n'avait ni les essais, ni
        // l'échelle d'aide, ni la réduction des propositions après une erreur,
        // ni la barre d'outils, ni le robot — et il ne ressemblait à aucun
        // autre écran du logiciel.
        //
        // POURQUOI UN EXERCICE À PART, ET NON UN CRAN DE L'AUTRE. Une
        // activité est choisie UNE FOIS par exercice
        // (`runner.js` : `getActivity(step.exercise.activityId)`) : un même
        // exercice ne peut pas être un QCM au cran 1 et une saisie au cran 2.
        // Et c'est tant mieux ici — chacun garde sa ligne au bilan, et Rémy
        // voit lequel des trois reprendre.
        // ═══════════════════════════════════════════════════════════════════
        id: 'calc-oppose-regle',
        jeu: false,
        cree: '2026-09-30',
        title: 'La règle du signe',
        consignePapier: 'Écris le résultat. Attention au moins devant la parenthèse.',
        colonnesPapier: 6,
        // `bubbles` EST LA VARIANTE ORDINAIRE DU SYSTÈME DE QCM — celle que
        // voient les élèves partout ailleurs dans le logiciel. C'est tout
        // l'intérêt : un écran de plus qui ressemble aux autres, au lieu d'un
        // écran de plus qui ne ressemble à rien.
        activityId: 'bubbles',
        generatorId: 'num.oppose.regle',
        skills: ['num.prio.relatifs'],
        params: {},
        motsClefs: ['opposé', 'moins devant une parenthèse', 'règle des signes',
            'relatifs', 'signe', 'parenthèses'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.PRIORITES],
            // AUSSI DANS « Nombres relatifs » — voir cheminsDe() dans
            // core/rangement.js. Rémy : « il était dans priorités mais il
            // peut être aussi dans nombre relatifs ».
            aussi: [[TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.RELATIFS]],
            niveaux: [TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Un moins qui n'a rien à sa gauche n'est pas une soustraction : il "
            + "prend l'OPPOSÉ de ce qui le suit. Rien d'autre à penser ici : un seul "
            + "nombre dans la parenthèse, et quatre propositions. C'est le premier "
            + "barreau — ensuite viennent « Enlever les parenthèses », puis « Le Moins "
            + "devant la Parenthèse » avec les priorités."
    },
    {
        // ═══════════════════════════════════════════════════════════════════
        // BARREAUX 2 À 4 — ON ENLÈVE LES PARENTHÈSES, LIGNE À LIGNE.
        //
        // RÉMY : « puis −(−4) + (−5) = .......... = ; l'élève écrit +4 − 5 et
        // donne le résultat. Puis −(−3+5) = −(....) […] Puis −(−3+5) − (−9−5)
        // = −(....) − (....) = .................... ».
        //
        // C'est `meta.etapes` de `activities/litteralSaisie.js`, mot pour
        // mot : « la question s'écrit alors ligne à ligne, chacune validée sur
        // place. SEULE LA DERNIÈRE COMPTE POUR LA SÉANCE ». Les précédentes
        // sont l'ÉCRITURE du raisonnement, pas trois questions déguisées — les
        // noter ferait valoir une question trois points de statistiques.
        //
        // LE CŒUR DU BARREAU 2 : on réécrit AVANT de calculer. Répondre « −1 »
        // à la ligne « 4 − 5 » n'est pas une erreur, c'est un saut : l'activité
        // le dit par `inacheve` et laisse finir, sans retirer de vie.
        // ═══════════════════════════════════════════════════════════════════
        id: 'calc-oppose-enlever',
        jeu: false,
        cree: '2026-09-30',
        title: 'Enlever les parenthèses',
        consignePapier: 'Réécris sans parenthèses, puis calcule. Écris toutes les lignes.',
        colonnesPapier: 3,
        activityId: 'litteral-saisie',
        generatorId: 'num.oppose.enlever',
        skills: ['num.prio.relatifs'],
        // PAS DE `paramSchema` ICI : le générateur déclare ses marches à cocher
        // lui-même, par `paramMarches` — la convention de la maison, suivie par
        // trente-huit générateurs. Rémy : « tu ne fais pas les étapes à cocher,
        // on avait convenu de cela de manière globale ». Un menu écrit ici
        // aurait doublé le réglage du générateur, et c'est le catalogue qui
        // aurait gagné.
        params: {},
        motsClefs: ['opposé', 'moins devant une parenthèse', 'supprimer les parenthèses',
            'relatifs', 'signe', 'parenthèses'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.PRIORITES],
            // AUSSI DANS « Nombres relatifs » — voir cheminsDe() dans
            // core/rangement.js. Rémy : « il était dans priorités mais il
            // peut être aussi dans nombre relatifs ».
            aussi: [[TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.RELATIFS]],
            niveaux: [TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "On enlève les parenthèses AVANT de calculer, et l'on écrit la ligne "
            + "obtenue. « −(−4) + (−5) » devient « 4 − 5 », et seulement après on trouve "
            + "−1. Écrire le résultat tout de suite n'est pas compté faux — on vous dit "
            + "simplement qu'il manque la ligne du milieu, celle où l'on se trompe."
    },
    {
        // LE COMPTE EST BON. Le tirage est fabriqué à l'endroit : le compte est
        // donc toujours atteignable, et l'on sait en combien d'opérations —
        // c'est le réglage de difficulté. Les grandes plaques sont garanties :
        // 25, 50, 75 et 100 sont celles dont les multiples doivent devenir des
        // réflexes.
        id: 'calc-compte-est-bon',
        jeu: false, title: 'Le Compte est Bon',
        cree: '2026-08-14',
        activityId: 'compte-est-bon',
        // SUR LE PAPIER, c'est l'exercice d'origine : on cherche au crayon,
        // on rature, on recommence — ce que l'écran ne remplace pas.
        printable: 'compte', printGeneratorId: 'calc.compte-fiche',
        printParams: { operations: 3, grands: 1 },
        consignePapier: 'Trouve le compte. Une opération par ligne.',
        skills: ['num.calc.tri'],
        // DEUX OPÉRATIONS PAR DÉFAUT, pas trois. Le compte est bon est un jeu
        // d'adultes : à trois opérations, l'élève de CM2 cherche à l'aveugle et
        // renonce avant d'avoir rien calculé. À deux, il voit le chemin, il le
        // pose, il gagne — et c'est en gagnant qu'on accepte d'en faire trois.
        params: { operations: 2, tous: false, grands: 1 },
        paramSchema: [
            {
                id: 'operations', type: 'select', label: 'Opérations pour y arriver',
                aide: 'C\'est le vrai réglage de difficulté : chaque opération de plus multiplie le nombre de chemins à essayer.',
                options: [
                    { value: 2, label: '2 — pour commencer' },
                    { value: 3, label: '3' },
                    { value: 4, label: '4' },
                    { value: 5, label: '5 — le tirage complet' }
                ],
                default: 2
            },
            {
                id: 'tous', type: 'checkbox', label: 'Utiliser TOUTES les plaques',
                aide: 'Atteindre le compte ne suffit plus : il ne doit rien rester sur la table. Cela impose cinq opérations, et transforme « trouve un chemin » en « trouve LE chemin ».',
                default: false
            },
            {
                id: 'grands', type: 'select', label: 'Grandes plaques (25, 50, 75, 100)',
                options: [
                    { value: 1, label: 'Une au moins' },
                    { value: 2, label: 'Deux au moins' }
                ],
                default: 1
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Touche une plaque, un signe, une seconde plaque — puis ÉCRIS le résultat toi-même : la machine ne calcule jamais à ta place. Deux règles seulement : jamais de nombre négatif, et une division doit tomber juste. Une plaque ne sert qu'une fois, et le résultat obtenu revient sur la table."
    },
    {
        // UN SEUL « POSER », le signe est un réglage. Le geste enseigné est le
        // même — aligner les nombres, puis descendre colonne par colonne — et
        // c'est justement ce qu'on veut faire sentir : ce qui change entre + et
        // −, ce n'est pas la méthode, c'est l'endroit où se note la retenue.
        // Les deux règles sont dites dans la consigne, l'une après l'autre.
        id: 'calc-poser',
        jeu: false, title: 'Poser une opération',
        // LE BROUILLON NE PROPOSE PAS « POSER » ICI : sa grille SERAIT
        // l'exercice. Ce n'est pas du calcul mental — le tag ne l'aurait donc
        // pas écarté —, c'est le seul cas où il faut le dire à la main.
        poserAuBrouillon: false,
        colonnesPapier: 5,
        cree: '2026-08-14',
        revisions: [
            {
                date: '2026-08-19',
                quoi: 'À l\'addition, l\'ordre des lignes est libre : 47 + 128 et 128 + 47 sont la '
                    + 'même opération posée. La soustraction, elle, garde son ordre.'
            }
        ],
        activityId: 'poser-operation',
        // SUR LE PAPIER, c'est le même exercice sans l'alignement : la fiche
        // imprime les nombres déjà en colonnes et laisse toute la place
        // d'écrire les retenues. « Pose et effectue » est l'exercice le plus
        // banal d'une feuille de calcul — et il manquait.
        //
        // `printParams` ÉCRASE les réglages de l'écran (`{...params,
        // ...printParams}` dans printSheet.js) : tout ce qu'on y répète devient
        // un réglage sans effet sur la feuille. On n'y laisse donc QUE ce que
        // l'écran ne règle pas — l'opération, la taille et le nombre de termes
        // viennent maintenant du panneau, comme on s'y attend en le réglant.
        printable: 'pose', printGeneratorId: 'calc.poser-fiche',
        printParams: { retenue: true },
        consignePapier: 'Effectue ces opérations posées.',
        skills: ['num.add.entiers'],
        params: { operation: '+', decimales: false, chiffres: 3, termes: 2,
            methode: 'compensation' },
        paramSchema: [
            {
                id: 'operation', type: 'select', label: 'Opération',
                options: [
                    { value: '+', label: 'Addition' },
                    { value: '-', label: 'Soustraction' }
                ],
                default: '+'
            },
            {
                id: 'decimales', type: 'checkbox', label: 'Nombres à virgule',
                aide: 'On aligne sur la virgule, pas sur le bord droit. Les deux nombres n\'ont pas '
                    + 'le même nombre de décimales, sinon la difficulté s\'efface. La '
                    + 'multiplication, elle, ne s\'aligne pas.',
                default: false
            },
            {
                id: 'chiffres', type: 'select', label: 'Taille des nombres',
                options: [
                    { value: 2, label: '2 chiffres' },
                    { value: 3, label: '3 chiffres' },
                    { value: 4, label: '4 chiffres' }
                ],
                default: 3
            },
            {
                id: 'termes', type: 'select', label: 'Combien de nombres',
                aide: 'À trois nombres, la retenue peut valoir 2 — et le petit rond le sait. Sans effet sur une soustraction.',
                options: [
                    { value: 2, label: 'Deux' },
                    { value: 3, label: 'Trois' }
                ],
                default: 2
            },
            {
                // LES DEUX MÉTHODES DE RETENUE — Rémy : « j'ai des élèves qui
                // font une autre méthode où pour 53 − 17, il mette le 1 à 3 et
                // au lieu du 5, il barre et mette 4 ». Les deux s'enseignent,
                // et un élève qui applique CORRECTEMENT celle qu'on lui a
                // apprise ne pouvait pas l'écrire dans la grille.
                //
                // L'ÉLÈVE EN CHANGE AUSSI, par le bouton « ⇄ Méthode » du jeu :
                // le réglage dit avec laquelle on OUVRE, pas laquelle on
                // impose. Une classe où les deux cohabitent est le cas normal.
                id: 'methode', type: 'select', label: 'Retenue de la soustraction',
                aide: 'Pour 53 − 17 : « on compense » ajoute 1 au 1 de 17 ; « on emprunte » barre le 5 et écrit 4. Les deux donnent 36. Sans effet sur une addition.',
                options: [
                    { value: 'compensation', label: 'On compense (+1 en bas)' },
                    { value: 'emprunt', label: 'On emprunte (le haut barré)' }
                ],
                default: 'compensation'
            }
        ],
        motsClefs: ['addition posée', 'soustraction posée', 'retenue', 'colonnes', 'aligner',
            'emprunt', 'compensation', 'barrer', 'méthode'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME] },
        instruction: "D'abord ALIGNER : fais glisser chaque NOMBRE ENTIER dans la grille. Attrape-le par n'importe lequel de ses chiffres — celui que tu tiens tombe dans la colonne que tu survoles, et les autres suivent. Un fantôme te montre où il tomberait avant que tu lâches. Les unités sous les unités : c'est la virgule qui aligne, pas le bord droit. Puis calculer, colonne par colonne, en partant de la droite. Dans une ADDITION, la retenue s'écrit dans le petit rond EN HAUT de la colonne suivante — à deux nombres elle vaut 0 ou 1, à trois elle peut valoir 2. Dans une SOUSTRACTION, quand le chiffre du haut est trop petit, on lui ajoute dix — et pour ne rien changer, on ajoute un au chiffre du BAS de la colonne suivante : la retenue se note contre le nombre du dessous. DEUX MÉTHODES EXISTENT POUR CETTE RETENUE, et le bouton « ⇄ Méthode » montre les deux sur 53 − 17 : on peut compenser (+1 au chiffre du bas) ou emprunter (on barre le chiffre du haut et on écrit ce qu'il devient). Prends celle que tu as apprise — elles donnent le même résultat."
    },
    {
        // POSER UNE MULTIPLICATION. Une LIGNE par chiffre du multiplicateur,
        // décalée d'un rang à chaque fois, puis l'addition des lignes. Et une
        // retenue qui ne se comporte pas comme celle de l'addition : elle
        // s'ajoute APRÈS le produit, jamais au chiffre avant de multiplier.
        // C'est l'erreur qu'on ne voit pas si l'on ne fait écrire que le total.
        id: 'calc-poser-multiplication',
        jeu: false, title: 'Poser une multiplication',
        colonnesPapier: 4,
        cree: '2026-08-14',
        revisions: [
            {
                date: '2026-08-19',
                quoi: 'Une touche ⌫ pour reprendre le dernier chiffre — il n\'y en avait aucune — '
                    + 'et le libre qui s\'ouvre à qui vient de poser une multiplication entière '
                    + 'sans une faute.'
            }
        ],
        activityId: 'poser-multiplication',
        // SUR LE PAPIER, c'est le même exercice sans l'alignement : la fiche
        // imprime les nombres déjà en colonnes et laisse toute la place
        // d'écrire les retenues. « Pose et effectue » est l'exercice le plus
        // banal d'une feuille de calcul — et il manquait.
        printable: 'pose', printGeneratorId: 'calc.poser-fiche',
        // On n'y laisse QUE ce que l'écran ne règle pas : répéter `chiffres`
        // ici en faisait un réglage sans effet, et le professeur qui passait
        // le premier nombre à quatre chiffres retrouvait trois sur sa feuille.
        printParams: { operation: '×', retenue: true },
        consignePapier: 'Effectue ces multiplications posées.',
        skills: ['num.mult.sens'],
        params: { chiffres: 3, chiffresB: 2, decimales: false, verification: 'merite' },
        paramSchema: [
            {
                id: 'chiffres', type: 'select', label: 'Taille du premier nombre',
                options: [
                    { value: 2, label: '2 chiffres' },
                    { value: 3, label: '3 chiffres' },
                    { value: 4, label: '4 chiffres' }
                ],
                default: 3
            },
            {
                id: 'chiffresB', type: 'select', label: 'Taille du multiplicateur',
                aide: 'À un chiffre, il n\'y a qu\'une ligne et aucune addition : c\'est par là qu\'on commence. Chaque chiffre de plus ajoute une ligne, et un décalage.',
                options: [
                    { value: 1, label: '1 chiffre — une seule ligne' },
                    { value: 2, label: '2 chiffres — deux lignes' },
                    { value: 3, label: '3 chiffres — trois lignes' }
                ],
                default: 2
            },
            {
                id: 'decimales', type: 'checkbox', label: 'Nombres à virgule',
                aide: 'La virgule ne sert à RIEN pendant le calcul : on multiplie les entiers, et on la place à la fin en comptant les décimales des deux facteurs. C\'est une étape de plus à l\'écran.',
                default: false
            },
            {
                id: 'verification', type: 'select', label: 'Quand corriger', default: 'merite',
                aide: 'Au fur et à mesure, un chiffre faux est refusé dès qu\'il est tapé. À la fin, '
                    + 'on pose la multiplication entière avant qu\'elle soit relue. Le défaut passe '
                    + 'de l\'un à l\'autre selon les réussites.',
                options: [
                    { value: 'merite', label: 'Guidé, puis libre quand c\'est réussi' },
                    { value: 'fin', label: 'Toujours libre : à la fin de chaque ligne' },
                    { value: 'immediate', label: 'Toujours guidé : à chaque chiffre tapé' }
                ]
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Une ligne par chiffre du multiplicateur, en commençant par les unités. Attention à la retenue : elle s'ajoute APRÈS le produit — 2 × 4 + 2, et jamais (2 + 2) × 4. Écris-la dans le petit rond, elle doit se voir. Chaque ligne suivante se DÉCALE d'une colonne, parce que son chiffre vaut des dizaines, puis des centaines : les points marquent les colonnes sautées. On additionne enfin les lignes, et s'il y a des virgules, on les compte à la toute fin."
    },
    {
        // POSER UNE DIVISION. La potence, et la même étape recommencée :
        // j'abaisse, je cherche combien de fois, je multiplie, je soustrais.
        // Le rang du chiffre abaissé donne le rang du chiffre du quotient —
        // d'où la virgule du quotient, qu'on récite d'ordinaire sans la
        // comprendre.
        id: 'calc-poser-division', title: 'Poser une division',
        colonnesPapier: 4,
        cree: '2026-08-14',
        activityId: 'poser-division',
        // SUR LE PAPIER, c'est le même exercice sans l'alignement : la fiche
        // imprime les nombres déjà en colonnes et laisse toute la place
        // d'écrire les retenues. « Pose et effectue » est l'exercice le plus
        // banal d'une feuille de calcul — et il manquait.
        printable: 'pose', printGeneratorId: 'calc.poser-fiche',
        printParams: { operation: '÷', retenue: true },
        consignePapier: 'Effectue ces divisions posées.',
        skills: ['num.div.quotient'],
        params: { chiffres: 3, diviseurMax: 9, decimalesQuotient: 0 },
        paramSchema: [
            {
                id: 'chiffres', type: 'select', label: 'Taille du dividende',
                options: [
                    { value: 2, label: '2 chiffres' },
                    { value: 3, label: '3 chiffres' },
                    { value: 4, label: '4 chiffres' }
                ],
                default: 3
            },
            {
                id: 'diviseurMax', type: 'select', label: 'Diviseur',
                aide: 'Jusqu\'à 9, tout se lit dans les tables. Au-delà, il faut estimer — c\'est un autre travail, et il vient plus tard.',
                options: [
                    { value: 5, label: 'Jusqu\'à 5' },
                    { value: 9, label: 'Jusqu\'à 9 — dans les tables' },
                    { value: 25, label: 'Jusqu\'à 25 — à deux chiffres' }
                ],
                default: 9
            },
            {
                id: 'decimalesQuotient', type: 'select', label: 'Quotient décimal',
                aide: 'À zéro, la division tombe juste et l\'on s\'arrête au quotient entier. Sinon on continue en abaissant des zéros — et la virgule du quotient tombe pile quand on abaisse celle du dividende.',
                options: [
                    { value: 0, label: 'Non — division exacte' },
                    { value: 1, label: 'Un chiffre après la virgule' },
                    { value: 2, label: 'Deux chiffres après la virgule' }
                ],
                default: 0
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "La potence, et toujours la même étape : j'abaisse un chiffre, je cherche combien de fois le diviseur tient dedans, je multiplie, je soustrais. Trois réponses par étape, dans cet ordre. La vérification qui ne trompe pas : le reste est TOUJOURS plus petit que le diviseur — s'il est plus grand, c'est que le chiffre du quotient était trop petit. Et le chiffre du quotient se place à la colonne du chiffre qu'on vient d'abaisser : c'est pour cela que la virgule du quotient tombe pile quand on abaisse celle du dividende."
    },


    // --- Arcade : mêmes notions, autre présentation ---
    {
        id: 'calc-arcade-sprint',
        cree: '2026-07-26',
        consignePapier: "Calcule.",
        colonnesPapier: 4,
        title: 'Sprint Chrono',
        generatorId: 'calc.mixte', activityId: 'bubbles',
        params: { operations: ['+', '-'], max: 20, timeLimit: 60, minScore: 10 },
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.SIXIEME] },
        instruction: "Réponds au plus grand nombre de calculs possible avant la fin du chronomètre !"
    },
    {
        id: 'calc-arcade-moles',
        cree: '2026-07-26',
        consignePapier: "Calcule.",
        colonnesPapier: 3,
        // LE TITRE DIT LE GESTE, PAS L'ANIMAL. Rémy, en regardant le robot :
        // « Ce n'est pas des taupes, mets "Je touche ici" » — et ce n'en est
        // pas, en effet : ce qui sort du trou est un disque coloré qui porte un
        // nombre, et qui redescend au bout de deux secondes et demie. « Chasse »
        // était de surcroît le quatrième du catalogue, après la Chasse au
        // Chiffre, la Chasse aux Zéros et le Chasseur de Diviseurs.
        //
        // « ATTRAPE » PARCE QUE ÇA S'ÉCHAPPE. C'est toute la différence avec un
        // QCM, et aucun titre ne la portait : le nombre ne se choisit pas, il se
        // prend avant qu'il ne replonge. La consigne le dit maintenant.
        title: 'Attrape le Résultat',
        generatorId: 'calc.mixte', activityId: 'moles',
        params: { operations: ['+', '-'], max: 20, timeLimit: 60, minScore: 10 },
        // Le mot d'avant reste cherchable : on a appelé ce jeu « les taupes »
        // pendant des mois, et c'est encore par là qu'on le cherchera.
        motsClefs: ['taupes', 'calcul mental', 'rapidité'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.SIXIEME] },
        instruction: "Touche le disque qui porte le bon résultat — avant qu'il ne redescende !"
    },
    {
        id: 'calc-moles-tables',
        cree: '2026-07-28',
        consignePapier: "Calcule.",
        colonnesPapier: 3,
        title: 'Attrape le Produit',
        generatorId: 'calc.mult.fact', activityId: 'moles',
        params: { tables: [6, 7, 8, 9], timeLimit: 60, minScore: 10 },
        motsClefs: ['tables', 'multiplication', 'taupes'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.SIXIEME] },
        instruction: "Touche le disque qui porte le bon produit — avant qu'il ne redescende !"
    },

    // --- Jeux autonomes : logique de plateau propre, contenu interne ---
    //
    // UN JEU AUSSI DIT CE QU'IL TRAVAILLE. Sans générateur pour la porter, la
    // compétence se déclare ici, à la main. Elle ne change rien au bilan — une
    // tentative est rattachée à la compétence de SA question, pas à celle de
    // l'exercice — mais elle décide de trois choses : la leçon que le mode
    // Apprentissage propose avant de jouer, la présence du jeu dans « des
    // exercices pour cette compétence », et sa place dans la remédiation.
    //
    // Les jeux qui ne travaillent aucune notion du programme — Othello, les
    // Dames, les Échecs — le disent par `horsProgression: true`. C'est le seul
    // autre choix possible : un exercice muet est refusé par les tests.
    {
        id: 'calc-arcade-shooter', title: 'Météorites Mathématiques',
        cree: '2026-07-26',
        activityId: 'shooter', skills: ['num.mult.table.*'],
        params: { tables: [2, 3, 4, 5, 6, 7, 8, 9, 10], difficulty: 'medium', leurres: 3 },
        paramSchema: [
            { id: 'tables', type: 'multiselect', label: 'Tables à travailler', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], default: [2, 3, 4, 5, 6, 7, 8, 9, 10] },
            {
                // « easy / medium / hard » s'affichait tel quel, en anglais, et
                // ne disait pas de QUOI il s'agissait : ce réglage ne change
                // pas les tables, il change la vitesse d'approche.
                id: 'difficulty', type: 'select', label: 'Vitesse des météorites', default: 'medium',
                aide: 'C\'est le temps qu\'on a pour calculer avant de tirer. Trop rapide, l\'élève vise ce qui arrive au lieu de viser ce qui est faux.',
                options: [
                    { value: 'tres-lente', label: 'Très lente — tout le temps de calculer' },
                    { value: 'easy', label: 'Lente' },
                    { value: 'medium', label: 'Normale' },
                    { value: 'hard', label: 'Rapide' }
                ]
            },
            {
                id: 'leurres', type: 'select', label: 'Météorites par question', default: 3,
                options: [
                    { value: 2, label: '3 météorites' },
                    { value: 3, label: '4 météorites' },
                    { value: 4, label: '5 météorites' },
                    { value: 5, label: '6 météorites' }
                ]
            }
        ],
        motsClefs: ['tables', 'multiplication'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.SIXIEME] },
        instruction: "Ton vaisseau suit ta souris (ou ton doigt). Tire sur toutes les météorites qui portent un MAUVAIS résultat, et attrape la BONNE réponse avec ton vaisseau !"
    },
    {
        id: 'calc-math-memory', title: 'Memory des Tables',
        cree: '2026-07-26',
        activityId: 'memory', skills: ['num.mult.table.*'],
        // SUR LE PAPIER, ON FABRIQUE LE JEU. Page 1 : les cartes, une paire par
        // bloc — le calcul et son résultat. Page 2 : les dos, aux mêmes
        // emplacements. On découpe, on colle dos à dos (ou l'on imprime en
        // recto-verso), et le paquet resservira toute l'année.
        printable: 'memory', printGeneratorId: 'calc.memory-fiche',
        printParams: { tables: [2, 3, 4, 5, 6, 7, 8, 9, 10], maxFacteur: 10 },
        params: { tables: [2, 3, 4, 5, 6, 7, 8, 9, 10], pairs: 6 },
        paramSchema: [
            { id: 'tables', type: 'multiselect', label: 'Tables à travailler', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], default: [2, 3, 4, 5, 6, 7, 8, 9, 10] },
            { id: 'pairs', type: 'select', label: 'Nombre de paires', options: [4, 6, 8, 10], default: 6 }
        ],
        motsClefs: ['tables', 'multiplication'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.SIXIEME] },
        instruction: "Associe chaque opération à son résultat pour nettoyer le plateau !"
    },
    {
        id: 'calc-labyrinthe',
        jeu: false, title: 'Labyrinthe Mathématique',
        cree: '2026-07-26',
        activityId: 'labyrinthe', skills: ['num.mult.table.*'],
        params: { timeLimit: 60, timeReduction: 5, operations: ['*'], tables: [2, 3, 4, 5, 6, 7, 8, 9, 10] },
        paramSchema: [
            { id: 'timeLimit', type: 'number', label: 'Temps initial (s)', default: 60 },
            { id: 'timeReduction', type: 'number', label: 'Temps perdu par niveau (s)', default: 5 },
            { id: 'operations', type: 'multiselect', label: 'Opérations', options: [{ value: '+', label: '+ addition' }, { value: '-', label: '− soustraction' }, { value: '*', label: '× multiplication' }, { value: '/', label: '÷ division' }], default: ['*'] },
            { id: 'tables', type: 'multiselect', label: 'Tables (si multiplication)', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], default: [2, 3, 4, 5, 6, 7, 8, 9, 10] }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.SIXIEME] },
        instruction: "Déplace-toi vers la case contenant la bonne réponse pour atteindre la sortie."
    },
    {
        // LE STRIMKO — le Mathdoku sans le calcul.
        //
        // RÉMY : « tu me fais le jeu strimko ».
        //
        // CE QU'IL APPORTE À CÔTÉ DU MATHDOKU, qui est juste au-dessous. Le
        // Mathdoku fait CALCULER avant de déduire : une cage « 12× » occupe la
        // tête pendant qu'on cherche où la poser, et l'élève qui bute sur la
        // table de 3 rate un exercice de raisonnement. Le Strimko ne demande
        // aucun calcul — il ne reste que la déduction, toute nue.
        //
        // C'EST DONC LE MÊME EXERCICE POUR UN AUTRE ÉLÈVE, et c'est pour cela
        // que les deux restent : celui que le calcul encombre peut réussir
        // brillamment ici, et c'est souvent la première fois qu'il se voit
        // raisonner.
        id: 'logi-strimko', title: 'Strimko',
        cree: '2026-10-05',
        generatorId: 'logique.strimko', activityId: 'strimko',
        // SUR LE PAPIER AUSSI. Rémy l'a relevé dans sa revue : la grille
        // n'existait qu'à l'écran. Les ruisseaux y sont des BANDES et non des
        // couleurs, parce qu'une feuille passe à la photocopieuse — voir
        // `ui/fiches/latins.js`.
        printable: 'strimko',
        // Une erreur de placement dans une grille ne se révise pas : « case B3 »
        // n'est pas une question qu'on peut reposer hors de SA grille. Comme le
        // Mathdoku, le sudoku et le binairo.
        sansRevision: true,
        // 3 grilles par défaut : une grille est une « question » longue, dix
        // seraient une punition.
        params: { nbQuestions: 3, palier: 'facile' },
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME,
                TAGS.NIVEAU.QUATRIEME]
        },
        motsClefs: ['strimko', 'ruisseau', 'carré latin', 'déduction', 'logique',
            'sudoku', 'grille', 'sans calcul'],
        instruction: "Remplis la grille : chaque LIGNE, chaque COLONNE et chaque RUISSEAU portent les nombres une fois chacun. Un ruisseau, c'est la chaîne de perles reliées par un trait de couleur — suis-la du doigt, elle serpente. IL N'Y A AUCUN CALCUL ICI, rien que de la déduction, et elle ne consiste JAMAIS à deviner : on cherche la case où il ne reste qu'UNE seule possibilité. Pour cela, prends une case vide et barre dans ta tête tous les nombres déjà présents dans sa ligne, dans sa colonne ET dans son ruisseau — les trois, pas deux. S'il en reste un seul, il est forcé ; s'il en reste plusieurs, passe à la suivante et reviens-y. C'est le ruisseau qu'on oublie, parce qu'il serpente. Une case remplie en débloque d'autres, de proche en proche. « Vérifier » ne dit jamais la réponse : il montre seulement les nombres qui se répètent, trois fois par grille.",
        apprentissage: {
            intro: "Un Strimko se remplit sans jamais deviner : chaque case se déduit des trois contraintes.",
            regles: [
                {
                    titre: 'Chaque nombre une seule fois par ligne et par colonne',
                    texte: "Dans une grille 4 × 4, chaque ligne contient 1, 2, 3 et 4 — une fois chacun. Idem pour chaque colonne. C'est la règle du sudoku.",
                    exemple: '<span class="lec-suite"><b>1</b><b>3</b><b>4</b><b>2</b></span>'
                },
                {
                    titre: 'Et chaque RUISSEAU aussi',
                    texte: "Le ruisseau est la chaîne de cases reliées par un trait de couleur. Il serpente dans la grille, et lui aussi porte tous les nombres une fois chacun. C'est la contrainte qu'on oublie.",
                    exemple: '<span class="lec-suite"><b>2</b><b>4</b><b>1</b><b>3</b></span>'
                },
                {
                    titre: 'On cherche la case où il ne reste qu\'un seul nombre',
                    texte: "Barre les nombres déjà présents dans la ligne, dans la colonne et dans le ruisseau de la case. S'il n'en reste qu'un, il est forcé — et il en débloque d'autres.",
                    exemple: '<span class="lec-suite"><b>?</b></span>'
                }
            ]
        }
    },
    {
        // ─────────────────────────────────────────────────────────────────
        // RÉMY : « et un approxdoku », avec la page d'Erich Friedman en capture.
        //
        // LE JEU OÙ L'ÉGALITÉ PARFAITE EST UNE FAUTE. Les deux côtés d'une
        // chaîne doivent SE SUIVRE — 6 et 5, 2 et 1 — jamais être égaux. C'est
        // une inversion complète de ce qu'un élève croit chercher depuis le
        // CP, et c'est exactement ce qui l'oblige à calculer pour de bon : on
        // ne peut pas rater de un sans savoir où l'on tombe.
        //
        // LE SEUL DE LA FAMILLE QUI TRAVAILLE LES PRIORITÉS. Le Mathdoku fait
        // calculer une cage puis chercher où la poser ; le Strimko ne fait
        // rien calculer. Ici, « 2+3×4 » apparaît pour de vrai et il faut le
        // lire juste. Le palier Découverte n'a qu'une opération par côté :
        // la question ne s'y pose pas, et c'est par là qu'on commence.
        // ─────────────────────────────────────────────────────────────────
        id: 'logi-approxdoku', title: 'Approxdoku',
        cree: '2026-10-05',
        generatorId: 'logique.approxdoku', activityId: 'approxdoku',
        // SUR LE PAPIER AUSSI — voir `ui/fiches/latins.js`. La capsule y est
        // DESSINÉE : sans elle, une chaîne n'est qu'une rangée de ronds et le
        // « ≈ » du milieu ne sépare plus rien.
        printable: 'approxdoku',
        // Une erreur de placement dans une grille ne se révise pas : « case B3 »
        // n'est pas une question qu'on peut reposer hors de SA grille. Comme le
        // Mathdoku, le Strimko, le sudoku et le binairo.
        sansRevision: true,
        // 3 grilles par défaut : une grille est une « question » longue, dix
        // seraient une punition.
        params: { nbQuestions: 3, palier: 'facile' },
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        motsClefs: ['approxdoku', 'carré latin', 'priorités', 'à un près', 'logique',
            'sudoku', 'grille', 'calcul mental', 'friedman'],
        instruction: "Écris les nombres de 1 à n dans les ronds : chacun une fois par LIGNE et une fois par COLONNE. Les chaînes enfermées dans une capsule sont des calculs, et le signe « ≈ » au milieu NE VEUT PAS DIRE « égal » : il veut dire « à un près ». Les deux côtés valent des entiers positifs qui se suivent — 6 et 5, 2 et 1 —, donc une égalité parfaite est FAUSSE ici. Les priorités s'appliquent : dans 2+3×4 on fait d'abord 3×4. Et chaque étape tombe sur un entier positif : une division juste, jamais de soustraction qui passe sous zéro — 5÷2 et 2−5 n'existent pas, ce qui supprime d'un coup des quantités de possibilités. Commence par la chaîne la plus longue, c'est elle qui laisse le moins de choix. « Vérifier » ne dit jamais la réponse : il montre les nombres qui se répètent et les chaînes fausses, trois fois par grille.",
        apprentissage: {
            intro: "Dans un Approxdoku, les calculs sont faux — et ils doivent l'être d'exactement un.",
            regles: [
                {
                    titre: 'Chaque nombre une seule fois par ligne et par colonne',
                    texte: "Dans une grille 4 × 4, chaque ligne contient 1, 2, 3 et 4 — une fois chacun. Idem pour chaque colonne. C'est la règle du sudoku.",
                    exemple: '<span class="lec-suite"><b>1</b><b>3</b><b>4</b><b>2</b></span>'
                },
                {
                    titre: 'Le « ≈ » veut dire « à un près », pas « égal »',
                    texte: "Les deux côtés d'une chaîne se suivent. 2+3+1 fait 6, et en face il y a 5 : la chaîne est juste. Si les deux côtés étaient égaux, elle serait fausse.",
                    exemple: '<span class="lec-suite"><b>2</b><b>+</b><b>3</b><b>+</b><b>1</b><b>≈</b><b>5</b></span>'
                },
                {
                    titre: 'Jamais de reste, jamais de négatif',
                    texte: "Chaque étape doit tomber sur un entier positif. 4÷2 vaut 2, mais 5÷2 n'existe pas ici ; 5−4 vaut 1, mais 4−5 n'existe pas. C'est ce qui élimine le plus de possibilités.",
                    exemple: '<span class="lec-suite"><b>4</b><b>÷</b><b>2</b><b>≈</b><b>1</b></span>'
                },
                {
                    titre: 'Et les priorités s\'appliquent',
                    texte: "Dans une chaîne comme 1+2×3, on fait d'abord la multiplication : 1+6, donc 7. Au palier Découverte, il n'y a qu'une opération de chaque côté et la question ne se pose pas.",
                    exemple: '<span class="lec-suite"><b>1</b><b>+</b><b>2</b><b>×</b><b>3</b><b>≈</b><b>8</b></span>'
                }
            ]
        }
    },
    {
        id: 'calc-mathodu', title: 'Mathdoku',
        cree: '2026-07-30',
        generatorId: 'logique.mathodu', activityId: 'kenken',
        // Une erreur de placement dans une grille ne se révise pas : « case B3 »
        // n'est pas une question qu'on peut reposer hors de SA grille. Comme le
        // sudoku et le binairo, le Mathdoku entraîne le raisonnement, pas une
        // connaissance ; ses entrées noyaient un carnet qui doit se lire vite.
        sansRevision: true,
        // Fiche imprimable : des grilles à raturer, pour travailler sur papier.
        printable: 'mathdoku',
        // 3 grilles par défaut : une grille est une « question » longue, dix
        // seraient une punition.
        params: { nbQuestions: 3, chiffres: '1-4', operations: ['add', 'sub'], difficulte: 'facile' },
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Remplis la grille : chaque chiffre une fois par ligne et par colonne, et chaque zone doit donner le résultat écrit dans son coin.",
        apprentissage: {
            intro: "Une grille de Mathdoku se remplit sans jamais deviner : chaque case se déduit.",
            regles: [
                {
                    titre: 'Chaque chiffre une seule fois par ligne et par colonne',
                    texte: "Dans une grille 4 × 4, chaque ligne contient 1, 2, 3 et 4 — une fois chacun. Idem pour chaque colonne.",
                    exemple: '<span class="lec-suite"><b>1</b><b>3</b><b>4</b><b>2</b></span>'
                },
                {
                    titre: 'Chaque zone donne le résultat écrit dans son coin',
                    texte: "Le petit calcul en haut à gauche d'une zone porte sur TOUTES ses cases. Une zone marquée 7+ sur deux cases, ce sont deux chiffres dont la somme fait 7.",
                    exemple: '<span class="lec-suite"><b class="lec-coin" data-coin="7+">3</b><b>4</b></span>'
                },
                {
                    titre: 'Un même chiffre peut revenir dans une zone',
                    texte: "À condition qu'il ne soit ni sur la même ligne, ni sur la même colonne. C'est la question que tout le monde pose : la réponse est oui.",
                    exemple: '<span class="lec-suite"><b>2</b><b class="lec-vide">·</b></span><span class="lec-suite"><b class="lec-vide">·</b><b>2</b></span>'
                }
            ],
            paliers: [
                { titre: 'Découverte', overrides: { chiffres: '1-3', operations: ['add'], difficulte: 'facile' }, nbItems: 2 },
                { titre: 'On s\'entraîne', overrides: { chiffres: '1-4', operations: ['add', 'sub'], difficulte: 'facile' }, nbItems: 3 },
                { titre: 'Défi', overrides: { chiffres: '1-4', operations: ['add', 'sub', 'mul'], difficulte: 'moyen' }, nbItems: 3 }
            ]
        }
    },
    {
        id: 'calc-binairo', title: 'Binairo',
        cree: '2026-07-30',
        generatorId: 'logique.binairo', activityId: 'binairo',
        sansRevision: true,
        printable: 'binairo',
        params: { nbQuestions: 3, taille: 6, difficulte: 'facile' },
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Remplis la grille avec des 0 et des 1 : autant de chaque sur chaque ligne et chaque colonne, jamais trois identiques à la suite.",
        apprentissage: {
            intro: "Deux règles suffisent à remplir toute la grille. Aucune ne demande de calculer : on observe, et on déduit.",
            regles: [
                {
                    titre: 'Des 0 et des 1, rien d\'autre',
                    texte: "Chaque case reçoit un 0 ou un 1. Certaines sont déjà données : ce sont elles qui lancent le raisonnement.",
                    exemple: '<span class="lec-suite"><b>0</b><b>1</b><b class="lec-vide">·</b><b>1</b></span>'
                },
                {
                    titre: 'Jamais trois identiques à la suite',
                    texte: "Ni sur une ligne, ni sur une colonne. C'est la règle qui fait tout le travail : dès que deux chiffres pareils se suivent, la case d'à côté est forcée.",
                    exemple: '<span class="lec-suite"><b>0</b><b>0</b><b class="lec-ko">0</b></span>'
                        + '<span class="lec-fleche" aria-hidden="true">→</span>'
                        + '<span class="lec-suite"><b>0</b><b>0</b><b class="lec-ok">1</b></span>'
                },
                {
                    titre: 'Autant de 0 que de 1',
                    texte: "Sur chaque ligne et sur chaque colonne. Dans une grille 6 × 6, cela fait trois 0 et trois 1 par ligne — dès que les trois 0 sont posés, tout le reste de la ligne est des 1.",
                    exemple: '<span class="lec-suite"><b>0</b><b>1</b><b>1</b><b>0</b><b>1</b><b>0</b></span>'
                }
            ],
            paliers: [
                { titre: 'Découverte', overrides: { taille: 4, difficulte: 'facile' }, nbItems: 2 },
                { titre: 'On s\'entraîne', overrides: { taille: 6, difficulte: 'facile' }, nbItems: 3 },
                { titre: 'Défi', overrides: { taille: 6, difficulte: 'moyen' }, nbItems: 3 }
            ]
        }
    },
    {
        id: 'calc-nova', title: 'Nova',
        cree: '2026-08-06',
        activityId: 'nova', skills: ['num.mult.table.*'],
        params: { tables: [2, 3, 4, 5, 6, 7, 8, 9, 10], lives: 3, entrePortes: 18 },
        paramSchema: [
            // Le réglage de la saisie clavier est déclaré sur l'ACTIVITÉ ;
            // un paramSchema explicite le masquerait, on le reprend donc ici.
            REGLAGE_SAISIE,
            { id: 'tables', type: 'multiselect', label: 'Tables des portes', options: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], default: [2, 3, 4, 5, 6, 7, 8, 9, 10] },
            { id: 'lives', type: 'number', label: 'Vies', min: 1, max: 5, default: 3 },
            { id: 'entrePortes', type: 'number', label: 'Secondes entre deux murs', min: 8, max: 40, default: 18 }
        ],
        motsClefs: ['tables', 'multiplication'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME] },
        instruction: "Un shoot'em up : glisse pour piloter, le canon tire tout seul — doigt posé pour charger le rayon lourd, double tape pour la bombe NOVA. Deux épreuves de calcul alternent : les MURS (franchis la porte du bon résultat) et les CONVOIS (place-toi sous le transporteur du bon résultat pour l'abattre). Chaque bonne porte ouvre le secteur suivant, plus dur : chasseurs, plongeurs kamikazes, blindés, tireurs d'élite — et tout ce qui te touche fait mal."
    },
    {
        id: 'calc-escadrille', title: 'Escadrille des Tables',
        cree: '2026-08-05',
        activityId: 'escadrille', skills: ['num.mult.table.*'],
        params: { table: 7, lives: 3, rythme: 'lent' },
        paramSchema: [
            {
                id: 'table', type: 'select', label: 'Table à défendre', default: 7,
                options: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => ({ value: n, label: `Table de ${n}` }))
            },
            { id: 'lives', type: 'number', label: 'Vies', min: 1, max: 5, default: 3 },
            {
                id: 'rythme', type: 'select', label: 'Rythme', default: 'lent',
                options: [
                    { value: 'lent', label: 'Lent (temps de calculer)' },
                    { value: 'normal', label: 'Normal' },
                    { value: 'rapide', label: 'Rapide' }
                ]
            }
        ],
        motsClefs: ['tables', 'multiplication'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME] },
        instruction: "Une escadrille descend, chaque appareil portant un nombre. Abats tout ce qui n'est PAS dans la table choisie et laisse passer les multiples — ce sont des amis. Glisse pour piloter, tape pour tirer. Tirer sur un ami coûte une vie ; laisser un intrus atteindre la base aussi."
    },
    {
        // LE SHIKAKU — découper au lieu de remplir.
        //
        // RÉMY, 26 octobre, avec une capture d'écran d'une publicité : « Tu
        // pourrais me créer ce jeu là ».
        //
        // CE N'EST PAS QU'UN JEU DE LOGIQUE, et c'est pour cela qu'il entre au
        // catalogue plutôt qu'à la boîte à jeux : pour poser le rectangle d'un
        // 12, il faut connaître ses diviseurs — 1 × 12, 2 × 6, 3 × 4 — puis
        // choisir la forme qui tient à cet endroit. Décomposition en produit,
        // diviseurs, aire du rectangle : trois notions de sixième dans un seul
        // geste, et l'élève les redécouvre à chaque rectangle.
        id: 'logi-shikaku', title: 'Shikaku',
        cree: '2026-10-26',
        generatorId: 'logique.shikaku', activityId: 'shikaku',
        // Il se fait très bien au crayon : c'est même un jeu de papier.
        printable: 'shikaku',
        sansRevision: true,
        params: { nbQuestions: 2, format: 'classique', difficulte: 'moyen' },
        motsClefs: ['shikaku', 'rectangles', 'découper', 'aire', 'diviseurs',
            'multiplication', 'produit', 'logique', 'grille', 'japonais'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Découpe TOUTE la grille en rectangles : chaque rectangle contient un seul nombre, et ce nombre est son nombre de cases. Aucun trou, aucun chevauchement. On glisse d'un coin à l'autre pour poser un rectangle, on appuie dessus pour l'effacer. COMMENCE PAR LES NOMBRES PREMIERS — 2, 3, 5, 7, 11, 13 : ils n'ont qu'une seule forme possible, une ligne ou une colonne de cases, et ils bloquent tout de suite leurs voisins. Pour les autres, cherche en combien de façons le nombre s'écrit « longueur × largeur » : 12 en a trois (1 × 12, 2 × 6, 3 × 4), et les bords de la grille en éliminent souvent deux. Quatre tailles de grille et trois difficultés — ce sont les GRANDS rectangles qui font chercher, pas les petits.",
        apprentissage: {
            intro: "Le Shikaku se joue à l'envers d'un sudoku : on ne remplit pas des cases, on les découpe. Chaque nombre est l'AIRE du rectangle qui le contient.",
            regles: [
                {
                    titre: 'Le nombre dit combien de cases',
                    texte: "Un rectangle contient un seul nombre, et ce nombre est son nombre de cases — c'est-à-dire longueur × largeur.",
                    exemple: '<span class="lec-calcul">3 × 4 = <b class="lec-ok">12</b></span>'
                },
                {
                    titre: 'Commence par les nombres premiers',
                    texte: "2, 3, 5, 7, 11, 13 : ils ne s'écrivent que « 1 × le nombre ». Leur rectangle est donc une seule ligne ou une seule colonne — il n'y a presque rien à choisir.",
                    exemple: '<span class="lec-calcul">7 = <b class="lec-ok">1 × 7</b></span>'
                },
                {
                    titre: 'Toute la grille, sans trou',
                    texte: "Il ne doit rester aucune case libre et aucun rectangle ne doit en recouvrir un autre. Une case que personne ne peut atteindre appartient au seul nombre qui peut la toucher : regarde les coins.",
                    exemple: ''
                }
            ]
        }
    },
    {
        // LE KAKURO — une machine à décomposer les sommes.
        //
        // RÉMY, 26 octobre : « tout est une excellente idée, tu me les fais
        // tous ». C'est celui que j'ai mis en tête de mes propositions : un
        // élève qui en fait quatre connaît par cœur les décompositions
        // forcées, et ce sont exactement celles qu'on travaille au tableau.
        id: 'logi-kakuro', title: 'Kakuro',
        cree: '2026-10-26',
        generatorId: 'logique.kakuro', activityId: 'grilleNombres',
        printable: 'kakuro',
        sansRevision: true,
        params: { nbQuestions: 2, format: 'petit', difficulte: 'facile' },
        motsClefs: ['kakuro', 'sommes', 'croisés', 'décomposition', 'chiffres', 'logique', 'japonais'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Des mots croisés dont les mots sont des sommes. Chaque suite de cases blanches doit donner le total écrit dans la case noire qui la précède — à droite de la diagonale pour la ligne, en dessous pour la colonne — et tous les chiffres d'une même suite sont DIFFÉRENTS. Le zéro n'existe pas : chaque case vaut au moins 1. COMMENCE PAR LES SOMMES EXTRÊMES, ce sont elles qui ouvrent la grille : 3 en deux cases ne peut être que 1 + 2, 17 en deux cases que 8 + 9, 24 en trois cases que 7 + 8 + 9. Une somme moyenne, elle, a quatre écritures et ne décide rien. Chaque case appartient à DEUX suites à la fois : ce qu'une ligne interdit, la colonne l'élimine."
    },
    {
        // LE YOHAKU — le meilleur rapport mathématiques / effort du lot.
        //
        // Neuf cases, six totaux, aucune règle à apprendre, et dix minutes de
        // calcul mental dense. La version en PRODUIT est une machine à
        // factoriser : une ligne qui fait 36 et une colonne qui fait 24 n'ont
        // qu'une poignée de solutions communes.
        id: 'logi-yohaku', title: 'Yohaku',
        cree: '2026-10-26',
        generatorId: 'logique.yohaku', activityId: 'grilleNombres',
        printable: 'yohaku',
        sansRevision: true,
        params: { nbQuestions: 2, operation: 'somme', format: 'petit', difficulte: 'facile' },
        motsClefs: ['yohaku', 'fubuki', 'sommes', 'produits', 'calcul mental', 'grille', 'logique'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Une grille, et en marge de chaque ligne et de chaque colonne son total. On écrit un nombre dans chaque case vide pour que tous les totaux tombent juste — et chaque nombre ne sert qu'UNE fois dans la grille. COMMENCE PAR LA RANGÉE OÙ IL NE MANQUE QU'UNE CASE : son total donne le nombre d'un coup, et il en débloque d'autres. En mode PRODUIT, il faut décomposer chaque total en facteurs : c'est bien plus difficile, et c'est le meilleur entraînement à la factorisation du catalogue. Un total impair interdit d'ailleurs tous les nombres pairs de sa rangée."
    },
    {
        // LE SUGURU — le compagnon du Shikaku : même geste de zones,
        // raisonnement tout différent. La règle tient en deux lignes et un CM2
        // y entre seul ; la contrainte de VOISINAGE (les huit cases autour,
        // diagonales comprises) travaille une notion que le sudoku ignore.
        id: 'logi-suguru', title: 'Suguru',
        cree: '2026-10-26',
        generatorId: 'logique.suguru', activityId: 'grilleNombres',
        printable: 'suguru',
        sansRevision: true,
        params: { nbQuestions: 2, format: 'petit', difficulte: 'facile' },
        motsClefs: ['suguru', 'tectonic', 'zones', 'voisins', 'diagonale', 'logique', 'grille'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Deux règles, et c'est tout : une zone de n cases contient les nombres de 1 à n, une fois chacun ; et deux nombres ÉGAUX ne se touchent jamais, même en diagonale. COMMENCE PAR LES ZONES LES PLUS PETITES : une zone de deux cases ne contient que 1 et 2, il n'y a que deux façons de les poser. Ensuite, souviens-toi qu'un nombre interdit les HUIT cases autour de lui — c'est cette seconde règle, que le sudoku n'a pas, qui fait tout le jeu."
    },
    {
        // LES GRATTE-CIEL — le seul jeu d'ici où l'on raisonne sur un
        // ORDRE plutôt que sur une somme : « plus grand que tous les
        // précédents ». Et il se dessine : on peut imaginer la rue.
        id: 'logi-gratte-ciel', title: 'Les Gratte-ciel',
        cree: '2026-10-26',
        generatorId: 'logique.gratte-ciel', activityId: 'grilleNombres',
        printable: 'gratteCiel',
        sansRevision: true,
        params: { nbQuestions: 2, format: 'petit', difficulte: 'facile' },
        motsClefs: ['gratte-ciel', 'skyscrapers', 'hauteurs', 'carré latin', 'ordre', 'logique'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Chaque case porte la hauteur d'un immeuble, de 1 à n, une seule fois par ligne et par colonne. Les nombres écrits tout autour disent COMBIEN d'immeubles on voit depuis ce bord : un immeuble cache tous ceux qui sont derrière et moins hauts que lui. DEUX INDICES SE LISENT SANS CALCUL, et ils ouvrent la grille : un 1 au bord veut dire que le plus haut est juste là, contre le bord, et qu'il cache tout le reste ; un n au bord veut dire qu'on les voit tous, donc qu'ils montent dans l'ordre — toute la rangée d'un coup. Un 2, lui, interdit au plus haut d'être en première position."
    },
    {
        // LE CHEMIN DES NOMBRES — celui que je donnerais aux élèves les
        // plus fragiles. On ne calcule pas, on COMPTE, et la réussite est à
        // portée dès la première grille. Ce qu'il travaille vraiment : la
        // suite des entiers comme une CHAÎNE, où chacun a un avant et un
        // après, plutôt que comme une liste qu'on récite.
        id: 'logi-chemin-nombres', title: 'Le Chemin des Nombres',
        cree: '2026-10-26',
        generatorId: 'logique.chemin-nombres', activityId: 'grilleNombres',
        printable: 'cheminNombres',
        sansRevision: true,
        params: { nbQuestions: 2, format: 'petit', difficulte: 'facile' },
        motsClefs: ['hidato', 'chemin', 'suite', 'entiers', 'compter', 'logique', 'grille'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME] },
        instruction: "Écris tous les nombres de 1 jusqu'au dernier, de sorte que deux nombres qui SE SUIVENT occupent deux cases qui se touchent — par un côté ou par un coin. PARS DU 1 et cherche où peut aller le 2 : il n'y a souvent qu'une ou deux cases possibles. Puis regarde deux nombres donnés proches l'un de l'autre, 7 et 10 par exemple : il manque 8 et 9 entre eux, et le chemin qui les relie est presque forcé. Une case coincée dans un coin ne touche que trois voisines — c'est souvent elle qui décide."
    },
    {
        // LE JEU DES ALLUMETTES (Nim) — une stratégie qui se DÉMONTRE.
        //
        // Ce n'est pas un jeu de calcul : c'est le seul du catalogue où
        // l'élève doit trouver une RÈGLE et la justifier, et où la
        // justification est une division euclidienne. Puissance 4, Othello et
        // les Dames sont des jeux de stratégie, mais aucun ne se résout par un
        // reste.
        id: 'logi-pendu', title: 'Le Pendu Mathématique',
        cree: '2026-10-27',
        generatorId: 'logique.pendu', activityId: 'pendu',
        printable: 'pendu',
        sansRevision: true,
        params: { nbQuestions: 4, niveau: '1', indice: 'toujours', decor: 'bonhomme' },
        motsClefs: ['pendu', 'vocabulaire', 'mots', 'lettres', 'définition', 'lexique', 'jeu'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Un mot du vocabulaire mathématique est caché : on ne voit que le nombre de ses lettres. Propose une lettre ; si elle y est, elle se place PARTOUT où elle apparaît. Six erreurs, et c'est perdu. CE N'EST PAS UN JEU D'ORTHOGRAPHE : c'est la DÉFINITION qui donne le mot, et les lettres ne font que le confirmer. Un élève qui sait ce qu'est une médiatrice la trouve en trois lettres ; un élève qui a seulement croisé le mot la cherche jusqu'au bout. COMMENCE PAR LES VOYELLES — elles sont nombreuses dans les mots longs, elles coûtent peu, et elles découpent le mot en morceaux qu'on reconnaît. Les mots viennent du même vocabulaire que les Mots Cachés et les Anagrammes."
    },
    {
        id: 'logi-allumettes-egalite', title: 'Les Allumettes à Déplacer',
        cree: '2026-10-27',
        generatorId: 'logique.allumettes-egalite', activityId: 'allumettesEgalite',
        printable: 'allumettesEgalite',
        sansRevision: true,
        params: { nbQuestions: 4, format: 'court', signe: 'plus' },
        motsClefs: ['allumettes', 'égalité', 'sept segments', 'chiffres', 'calcul mental',
            'logique', 'énigme'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Une égalité est écrite en allumettes, avec des chiffres comme sur un réveil. Elle est FAUSSE. Déplace UNE seule allumette pour la rendre vraie — elle doit se reposer ailleurs, pas disparaître. DEUX CHOSES À CHERCHER EN MÊME TEMPS : quelles égalités VRAIES sont proches de celle-là, et quels chiffres ne diffèrent que d'une allumette. 6 et 5, 9 et 3, 7 et 1, 8 et 9 : apprends ces voisinages, ils ouvrent presque toutes les énigmes. ET LE SIGNE COMPTE : la barre verticale du + est une allumette comme les autres, elle peut partir ailleurs — ou arriver sur un − pour en faire un +. C'est le coup que personne ne voit la première fois. Il n'y a qu'une seule réparation possible."
    },
    // LE PONT ET LA LAMPE. Rémy, 4 novembre : « Oui super et il faut que ce
    // soit joli ». Il est rangé juste à côté de La Traversée parce qu'on y
    // arrive depuis elle : la première demande qu'un chemin EXISTE, celle-ci
    // demande le chemin le moins CHER.
    //
    // PAS DE RÉVISION (`sansRevision`) : une énigme ne se revoit pas comme une
    // table de multiplication. On la refait quand on veut, on ne la « doit »
    // jamais.
    {
        id: 'logi-pont-lampe', title: 'Le Pont et la lampe',
        cree: '2026-11-04',
        generatorId: 'logique.pontLampe', activityId: 'pontLampe',
        printable: 'pontLampe',
        sansRevision: true,
        params: { nbQuestions: 2, niveau: '2' },
        motsClefs: ['pont', 'lampe', 'lanterne', 'traverser', 'minutes', 'optimiser',
            'logique', 'énigme', 'le plus lent'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Il fait nuit, il n'y a qu'une lampe, et le pont ne porte que deux personnes à la fois. Qui traverse doit porter la lampe — donc quelqu'un doit toujours la RAPPORTER, et ces retours coûtent des minutes eux aussi. DEUX QUI TRAVERSENT ENSEMBLE VONT AU RYTHME DU PLUS LENT : leurs deux temps ne s'additionnent pas, le plus grand remplace l'autre. C'est de là que vient l'idée à laquelle personne ne pense. La stratégie qui vient toute seule — le plus rapide accompagne chacun et revient — est honnête et ce n'est pas la meilleure : essaie de faire traverser LES DEUX PLUS LENTS ENSEMBLE, pour ne payer leur lenteur qu'une seule fois. Ici on ne cherche pas à réussir, on cherche à payer le moins cher : le nombre de minutes est la réponse."
    },
    {
        id: 'logi-traversee', title: 'La Traversée',
        cree: '2026-10-27',
        generatorId: 'logique.traversee', activityId: 'traversee',
        printable: 'traversee',
        sansRevision: true,
        params: { nbQuestions: 2, scenario: 'classique' },
        motsClefs: ['traversée', 'loup', 'chèvre', 'chou', 'barque', 'logique', 'planifier',
            'énigme'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Tout le monde est sur la rive de départ, il faut tout amener en face. La barque ne porte qu'un passager en plus du passeur, et le passeur doit toujours être à bord — une barque ne traverse pas toute seule. Certains ne peuvent pas rester ensemble sans surveillance : le loup mangerait la chèvre, la chèvre mangerait le chou. COMMENCE PAR CELUI QUI EST AU MILIEU DES DISPUTES, c'est lui qu'il faut séparer des autres. ET ACCEPTE DE RAMENER QUELQU'UN EN ARRIÈRE : c'est le coup auquel personne ne pense, et c'est celui qui débloque tout. Plusieurs chemins mènent à l'autre rive ; sept traversées suffisent."
    },
    {
        // LES TRANSVASEMENTS. Rémy, 29 octobre : « j'aime bien les transvasements
        // […] il faudra faire du drag drop plutôt ». On prend un bidon et on le
        // penche — sur un autre bidon, sur le robinet, sur l'évier. Un seul geste.
        //
        // CE QUE L'ÉLÈVE RENCONTRE SANS QU'ON LE LUI NOMME : avec 5 L et 3 L on
        // obtient tout ; avec 6 L et 4 L on n'obtiendra jamais 3 L. Ce qui est
        // mesurable, ce sont les multiples du PGCD — et le niveau 2 sert exprès
        // des bidons dont le PGCD vaut 2 ou 3.
        //
        // AUCUNE ÉNIGME SERVIE N'EST IMPOSSIBLE : chaque tirage est parcouru en
        // largeur avant d'être servi, et l'on garde le nombre de coups de la plus
        // courte solution pour pouvoir le dire à la fin.
        id: 'logi-transvasements', title: 'Les Transvasements',
        cree: '2026-10-29',
        generatorId: 'logique.transvasements', activityId: 'transvasements',
        printable: 'transvasements',
        colonnesPapier: 2,
        sansRevision: true,
        params: { niveau: '1' },
        skills: ['num.logique.transvasements'],
        motsClefs: ['transvasement', 'transvasements', 'bidon', 'bidons', 'verser', 'litre',
            'mesurer', 'PGCD', 'logique', 'eau', 'seau'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Prends un bidon et penche-le : sur un AUTRE BIDON pour verser, sur le ROBINET pour le remplir, sur l'ÉVIER pour le vider. Un versement s'arrête tout seul — soit le premier bidon se vide, soit le second déborde — donc il n'y a jamais de demi-mesure à estimer : c'est de l'arithmétique, pas de l'adresse. COMMENCE PAR REMPLIR LE GRAND ET LE VERSER DANS LE PETIT : ce qui reste dans le grand est la différence des deux, et c'est de là que tout part. Au niveau 3 il n'y a ni robinet ni évier : tout le liquide est déjà là, rien ne se perd, et l'on PARTAGE au lieu de mesurer."
    },
    {
        // LES PENTAMINOS. Rémy, 29 octobre, devant la maquette : « les penamios,
        // ca me va ». Douze pièces de cinq cases ; on en pose quatre, cinq ou six
        // dans un rectangle, sans trou et sans chevauchement.
        //
        // LE JEU DE PIÈCES N'EST JAMAIS TIRÉ AU HASARD. La plupart des paquets de
        // quatre pentaminos ne pavent AUCUN 4 × 5 : on fabrique donc d'abord un
        // pavage, et les pièces servies sont celles qu'il emploie. L'élève cherche
        // toujours une solution qui existe — souvent plusieurs.
        id: 'logi-pentaminos', title: 'Les Pentaminos',
        cree: '2026-10-29',
        generatorId: 'logique.pentaminos', activityId: 'pentaminos',
        printable: 'pentaminos',
        // DEUX PAR LIGNE À L'IMPRESSION : il faut la place du rectangle ET celle
        // des pièces à côté, sans quoi l'élève n'a pas de quoi les dessiner.
        colonnesPapier: 2,
        sansRevision: true,
        params: { niveau: '1' },
        skills: ['num.logique.pentaminos'],
        motsClefs: ['pentamino', 'pentaminos', 'pavage', 'paver', 'aire', 'puzzle',
            'logique', 'symétrie', 'rectangle', 'pièces'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Chaque pièce est faite de CINQ cases, et il faut qu'elles remplissent le rectangle entièrement : pas un trou, pas un chevauchement. Les pièces vivent sur une table et tu les poses où tu veux ; dès qu'une pièce arrive sur le cadre, elle s'y aimante. Touche-la pour la choisir. « Tourner » et « Retourner » agissent sur la pièce choisie — et si rien ne change, ce n'est pas une panne : c'est que la pièce est symétrique, comme la croix qui a la même forme dans les quatre sens. COMMENCE PAR UN COIN : une case de coin ne se remplit que de deux façons, une case du milieu s'en offre huit. Et compte avant de poser — l'aire du rectangle te dit combien de pièces il faut."
    },
    {
        // L'ÉNIGME DES CAVALIERS. Rémy, 31 octobre, avec la photo d'un livre
        // d'énigmes : « j'aimeri bien aussi cette enigme ». C'est le problème de
        // Guarini, posé en 1512, et sa légende disait le résultat : « Sixteen
        // moves is the minimum. Note that the knights have to move around in a
        // cycle in the same direction. »
        //
        // ON NE RECOPIE PAS CE SEIZE : il est calculé par un parcours en largeur
        // à chaque tirage. Une énigme dont on écrirait la réponse à la main
        // serait la seule du catalogue que rien ne vérifie.
        id: 'logi-cavaliers', title: 'L\u2019énigme des cavaliers',
        cree: '2026-11-02',
        generatorId: 'logique.cavaliers', activityId: 'cavaliers',
        printable: 'cavaliers',
        // DEUX PAR LIGNE : il faut le damier de départ, celui d'arrivée, et la
        // suite de petits damiers où l'élève note ses coups.
        colonnesPapier: 2,
        sansRevision: true,
        params: { niveau: '2' },
        skills: ['num.logique.cavaliers'],
        motsClefs: ['cavalier', 'cavaliers', 'échiquier', 'damier', 'Guarini', 'échanger',
            'saut', 'logique', 'graphe', 'anneau', 'énigme'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Touche un cavalier : ses cases d'arrivée s'allument. Touche l'une d'elles, il y saute. Un cavalier va toujours à deux cases d'un côté et une de l'autre — rien d'autre. REGARDE COMBIEN DE CASES S'ALLUMENT à chaque fois : il y en a toujours DEUX, jamais trois. C'est là qu'est l'énigme. Si chaque case n'a que deux voisines, alors les huit cases utiles forment un seul anneau, les cavaliers y tournent comme des perles sur un collier, et aucun ne peut en dépasser un autre. Pour les échanger, il n'y a donc qu'une chose à faire : les faire tourner TOUS DANS LE MÊME SENS. La case du milieu, elle, ne sert jamais : aucun saut n'y mène."
    },
    {
        id: 'logi-allumettes', title: 'Le Jeu des Allumettes',
        cree: '2026-10-26',
        generatorId: 'logique.allumettes', activityId: 'allumettes',
        sansRevision: true,
        params: { nbQuestions: 3, format: 'court', robot: 'apprend' },
        motsClefs: ['nim', 'allumettes', 'stratégie', 'multiple', 'division', 'reste', 'logique'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Un tas d'allumettes, deux joueurs. Chacun son tour, on en retire une, deux ou trois. Celui qui prend la DERNIÈRE a gagné. Il existe une façon de gagner à coup sûr, et c'est elle qu'il faut trouver : laisse toujours à la machine un MULTIPLE DE 4. Pourquoi cela marche — et c'est là que ce jeu devient des mathématiques : quoi qu'elle retire, 1, 2 ou 3, tu peux toujours compléter à 4. Le tas descend donc de quatre en quatre et arrive à zéro APRÈS ton coup. Tout se lit dans le reste de la division par 4. Au début, la machine se trompe une fois sur deux ; règle-la sur « parfaite » quand tu crois avoir trouvé."
    },
    {
        id: 'calc-sudoku', title: 'Sudoku',
        cree: '2026-08-04',
        generatorId: 'logique.sudoku', activityId: 'sudoku',
        // Le sudoku se fait très bien sur papier — c'est même là qu'il est né.
        printable: 'sudoku',
        sansRevision: true,
        params: { nbQuestions: 2, taille: 6, difficulte: 'facile' },
        // LES TAILLES SE CHERCHENT. Rémy : « y a-t-il des sudoku 4×4 ? » — il y
        // en a depuis le début, c'est le premier choix du réglage « Taille de
        // la grille », mais rien dans la fiche ne portait le mot. Un réglage
        // qu'on ne trouve qu'en ouvrant l'exercice au hasard n'existe qu'à
        // moitié.
        motsClefs: ['sudoku', '4x4', '6x6', '9x9', 'carré latin', 'grille', 'logique',
            'déduction', 'chiffres'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Chaque chiffre ne doit apparaître qu'une seule fois par ligne, par colonne et par bloc. Trois tailles au choix : 4 × 4 (blocs de 2 × 2) pour découvrir, 6 × 6, puis le 9 × 9 classique. Commence par les cases où un seul chiffre est encore possible : chacune en débloque d'autres."
    },
    {
        id: 'calc-garam', title: 'Garam',
        cree: '2026-07-30',
        generatorId: 'logique.garam', activityId: 'garam',
        sansRevision: true,
        printable: 'garam',
        params: { nbQuestions: 2, taille: 'complet', operations: ['add', 'sub', 'mul'], difficulte: 'facile' },
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Le Garam des fiches officielles : quatre blocs d'égalités reliés par des ponts. Complète les cases avec des chiffres pour que TOUTES les égalités soient vraies, horizontales comme verticales. Une égalité verticale dépasse toujours dix : son résultat s'écrit sur deux cases empilées, dizaines au-dessus, unités en dessous — et la case du bas sert aussi à l'égalité horizontale.",
        // LE MODE APPRENTISSAGE, repris de la branche principale : le Garam
        // est exactement l'exercice qui le mérite — une règle qu'on ne devine
        // pas, et qu'on ne devrait pas avoir à deviner en même temps que la
        // réponse.
        apprentissage: {
            intro: "Le Garam est un treillis d'égalités : chaque case appartient à deux calculs à la fois, et c'est ce croisement qui donne la solution.",
            regles: [
                {
                    titre: 'Toutes les égalités doivent être vraies',
                    texte: "On lit chaque ligne et chaque colonne de chiffres comme un calcul complet. Commence par celles auxquelles il ne manque qu'une case.",
                    exemple: '<span class="lec-calcul">7 − <b class="lec-vide">?</b> = 3</span>'
                        + '<span class="lec-fleche" aria-hidden="true">→</span>'
                        + '<span class="lec-calcul">7 − <b class="lec-ok">4</b> = 3</span>'
                },
                {
                    titre: 'Chaque case sert deux fois',
                    texte: "Une case appartient à une égalité horizontale ET à une égalité verticale. Ce qu'une case t'apprend d'un côté, tu le réutilises de l'autre.",
                    exemple: ''
                },
                {
                    titre: 'Deux cases collées font un nombre à deux chiffres',
                    texte: "Quand deux cases se touchent sans signe entre elles, elles s'écrivent l'une après l'autre : un 1 et un 2 côte à côte, cela fait 12, pas 3.",
                    exemple: '<span class="lec-suite"><b>1</b><b>2</b></span><span class="lec-fleche" aria-hidden="true">=</span><span class="lec-calcul">12</span>'
                }
            ],
            paliers: [
                { titre: 'Découverte', overrides: { taille: 'demi', operations: ['add'], difficulte: 'facile' }, nbItems: 1 },
                { titre: 'On s\'entraîne', overrides: { taille: 'demi', operations: ['add', 'sub'], difficulte: 'facile' }, nbItems: 2 },
                { titre: 'Défi', overrides: { taille: 'demi', operations: ['add', 'sub', 'mul'], difficulte: 'moyen' }, nbItems: 2 }
            ]
        }
    },
    {
        id: 'calc-course', title: 'Course Mathématique',
        cree: '2026-07-26',
        activityId: 'course', skills: ['num.mult.table.*'],
        // Plus de `internalStudentConfig` : les réglages du jeu (voies, calculs)
        // étaient définis dans le schéma mais inatteignables — ni l'élève ni le
        // professeur ne pouvaient les changer, le jeu démarrait toujours sur
        // trois voies de tables de multiplication.
        params: { mode: 'survival', lanes: 3, speed: 3, operations: ['mul'] },
        paramSchema: [
            // Le réglage de la saisie clavier est déclaré sur l'ACTIVITÉ ;
            // un paramSchema explicite le masquerait, on le reprend donc ici.
            REGLAGE_SAISIE,
            {
                id: 'mode', type: 'select', label: 'Mode de jeu', default: 'survival',
                options: [
                    { value: 'survival', label: 'Survie (3 vies)' },
                    { value: 'chrono', label: 'Contre la montre (60 s)' },
                    { value: 'sprint', label: 'Sprint (20 questions)' }
                ]
            },
            { id: 'lanes', type: 'number', label: 'Nombre de voies', default: 3, min: 2, max: 5 },
            { id: 'speed', type: 'number', label: 'Vitesse de départ', default: 3, min: 2, max: 8 },
            {
                // Les puces portent l'OPÉRATION, pas son nom. « Tables de
                // multiplication » tient sur toute une ligne et se lit moins
                // vite que « 7 × 8 » : un exemple dit le type de calcul en
                // trois caractères, et six réglages tiennent alors sur deux
                // rangées au lieu de quatre.
                id: 'operations', type: 'multiselect', label: 'Types de calcul', default: ['mul'],
                options: [
                    { value: 'mul', label: '7 × 8', aide: 'Tables de multiplication' },
                    { value: 'div', label: '56 ÷ 7', aide: 'Divisions' },
                    { value: '+9', label: '+9 / −9', aide: 'Ajouter ou retirer 9' },
                    { value: 'c10', label: '? + 3 = 10', aide: 'Compléments à 10' },
                    { value: 'rel', label: '−3 + 5', aide: 'Nombres relatifs' },
                    { value: 'dec', label: '× 10 / × 0,1', aide: 'Multiplier par 10 ou par 0,1' }
                ]
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.SIXIEME] },
        instruction: "Dirige le véhicule vers la bonne réponse pour continuer la course !"
    },
    {
        // ── MULTIKART ─────────────────────────────────────────────────────
        //
        // RÉMY, 23 novembre, en collant un jeu complet écrit ailleurs : « voilà
        // un jeu canon, tu me l'améliores, le rends encore plus beau, plus
        // cohérent, ne mets pas le son ». Puis : « il faut que tout passe dans
        // la fenêtre et que ce soit compatible téléphone portable ».
        //
        // IL NE REMPLACE PAS LA « COURSE MATHÉMATIQUE » : celle-ci se joue vue
        // de dessus, sur six types de calcul, avec des vies. MultiKart est une
        // course contre trois rivaux QUI CALCULENT EUX AUSSI, sur les tables
        // seulement, et elle a une ligne d'arrivée.
        id: 'calc-multikart', title: 'MultiKart',
        cree: '2026-11-23',
        activityId: 'multikart',
        skills: ['num.mult.table.*', 'num.div.quotient', 'num.add.entiers', 'num.sub.entiers', 'num.dec.puissances10'],
        params: {
            operations: ['mul'], tables: [2, 3, 4, 5, 6, 7, 8, 9, 10], sens: 'resultat',
            voies: 'progressif', allure: 'tranquille', circuit: 'prairie'
        },
        paramSchema: [
            {
                // RÉMY, devant la première version : « configurer pour ne pas
                // avoir que des tables de pythagore (addition, x10, x100,
                // etc ». Les puces portent un EXEMPLE, pas un nom : « 3,4 ×
                // 100 » dit la famille en six caractères.
                id: 'operations', type: 'multiselect', label: 'Calculs posés', default: ['mul'],
                aide: 'On peut en cocher plusieurs : la course les mélange. Les leurres sont ceux de chaque famille — pour « 3,4 × 100 », l\'un des panneaux propose « 3,400 ».',
                options: [
                    { value: 'mul', label: '7 × 8', aide: 'Tables de multiplication' },
                    { value: 'div', label: '56 ÷ 7', aide: 'Divisions : les tables à l\'envers' },
                    { value: 'add', label: '47 + 8', aide: 'Additions de tête' },
                    { value: 'sub', label: '53 − 7', aide: 'Soustractions de tête' },
                    { value: 'dix', label: '3,4 × 100', aide: 'Multiplier par 10, 100, 1 000' },
                    { value: 'dixieme', label: '340 ÷ 100', aide: 'Diviser par 10, 100' }
                ]
            },
            { id: 'tables', type: 'multiselect', label: 'Tables (multiplications et divisions)', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], default: [2, 3, 4, 5, 6, 7, 8, 9, 10] },
            {
                // « on a le résultat et il faut trouver le calcul ».
                id: 'sens', type: 'select', label: 'Ce qu\'on cherche', default: 'resultat',
                aide: 'Dans le sens inverse, « 56 » est écrit en haut et les panneaux portent des calculs : 7 × 8, 6 × 9, 8 × 8. Un seul fait 56.',
                options: [
                    { value: 'resultat', label: 'Le résultat — on donne le calcul' },
                    { value: 'calcul', label: 'Le calcul — on donne le résultat' },
                    { value: 'mixte', label: 'Les deux, un portique sur deux' }
                ]
            },
            {
                // « pas forcément que 3 passages, ça peut être 2, puis 3 puis 4 ».
                id: 'voies', type: 'select', label: 'Nombre de voies', default: 'progressif',
                aide: 'Le calcul ne change pas : ce qui monte, c\'est le nombre de mauvaises réponses à écarter. « Progressif » fait un tiers de la course à deux voies, un tiers à trois, un tiers à quatre.',
                options: [
                    { value: 'progressif', label: 'Progressif — 2, puis 3, puis 4' },
                    { value: '2', label: '2 voies' },
                    { value: '3', label: '3 voies' },
                    { value: '4', label: '4 voies' }
                ]
            },
            {
                // LE NOM DIT LE TEMPS QU'ON A. Le jeu reçu parlait de « 50cc,
                // 100cc, 150cc » : cela ne dit rien à qui ne connaît pas le
                // jeu d'où ces mots viennent, et ce n'est pas la vitesse du
                // kart que ce réglage commande — c'est le temps de calcul.
                id: 'allure', type: 'select', label: 'Allure de la course', default: 'tranquille',
                aide: 'C\'est le temps qu\'on a pour calculer entre deux portiques. Les rivaux roulent à la même allure : aller plus vite ne rend pas la course plus facile à gagner, seulement plus pressée.',
                options: [
                    { value: 'ralenti', label: 'Ralentie — 8 secondes par calcul' },
                    { value: 'tranquille', label: 'Tranquille — 6 secondes par calcul' },
                    { value: 'normale', label: 'Normale — 4 secondes et demie' },
                    { value: 'rapide', label: 'Rapide — moins de 4 secondes' }
                ]
            },
            {
                id: 'circuit', type: 'select', label: 'Circuit', default: 'prairie',
                aide: 'L\'élève peut en changer sur l\'écran de départ : c\'est un paysage, pas un niveau.',
                options: [
                    { value: 'prairie', label: 'Prairie ensoleillée' },
                    { value: 'plage', label: 'Plage des cocotiers' },
                    { value: 'canyon', label: 'Canyon au crépuscule' },
                    { value: 'neige', label: 'Sommets enneigés' },
                    { value: 'automne', label: 'Forêt d\'automne' },
                    { value: 'volcan', label: 'Volcan en colère' },
                    { value: 'neon', label: 'Nuit néon' },
                    { value: 'espace', label: 'Piste des étoiles' },
                    { value: 'surprise', label: 'Au hasard' }
                ]
            }
        ],
        motsClefs: ['multikart', 'kart', 'course', 'tables', 'multiplication', 'division', 'addition',
            'soustraction', 'multiplier par 10', 'diviser par 100', 'portique', 'voiture', 'circuit',
            'rivaux', 'podium', 'calcul mental', 'bonus'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Une course de karts, et un calcul à chaque portique. Le calcul est écrit en haut de l'écran ; des résultats arrivent, un par voie — deux voies au début, puis trois, puis quatre. PLACE TON KART DANS LA VOIE DU BON RÉSULTAT avant de passer dessous : TOUCHE le résultat, ou sers-toi des flèches ← → du clavier (les touches 1, 2, 3, 4 choisissent aussi la voie). Selon le réglage, c'est parfois l'inverse : le RÉSULTAT est écrit en haut, et il faut trouver LE CALCUL qui le donne. Juste, ton kart accélère ; faux, il tousse une seconde, l'arche du bon résultat s'allume en vert et la correction s'écrit sous le calcul. Pas sûr de toi ? Tiens le FREIN — le bouton en bas à gauche, ou la flèche ↓ : tu ralentis, et tu as le temps de finir ton calcul. Mieux vaut arriver deuxième avec le bon résultat. TROIS bons résultats d'affilée te donnent un BONUS, à lancer avec le bouton en bas à droite ou la barre d'ESPACE ; les boules marquées « ? » sur la piste en donnent aussi. Il y en a dix : le turbo, la carapace, l'étoile, le bouclier, l'éclair, la banane, le glaçon, l'échange — et deux pour réfléchir : le SABLIER ralentit le temps, l'INDICE barre les mauvais résultats jusqu'à n'en laisser que deux. Aucun ne donne la réponse. Léo, Mia et Sacha font la même course que toi, mais CHACUN A SON PROPRE CALCUL : la voie qu'ils prennent ne te dit rien de la tienne, inutile de les suivre. Léo se trompe rarement, Sacha souvent. Huit circuits au choix sur l'écran de départ : la prairie, la plage, le canyon, la neige, la forêt d'automne, le volcan, la ville de nuit et l'espace. À l'arrivée, le podium — et la liste des calculs à revoir, avec une course pour les réviser."
    },
    {
        // ── MICRO MATH ────────────────────────────────────────────────────
        //
        // RÉMY, 21 décembre, en joignant son jeu (React, vue de dessus, sur
        // un bureau d'écolier) : « J'aimerai que tu intègres ce jeu ». Puis :
        // « A côté de multi kart », « Appelle le Micro Math ».
        //
        // IL NE REMPLACE PAS MULTIKART : MultiKart se joue derrière le kart,
        // sur les tables et le calcul de tête, et chaque portique ouvre deux à
        // quatre voies. Ici la piste se voit DE DESSUS, on conduit soi-même —
        // volant, frein, dérapage —, et les calculs viennent de DIX
        // exercices du catalogue, relatifs, fractions et puissances compris
        // (js/games/microMath/questions.js). La course se juge sur la
        // justesse, comme le Sprint numérique.
        id: 'calc-micro-math', title: 'Micro Math',
        cree: '2026-12-21',
        activityId: 'micro-math',
        skills: ['num.mult.table.*', 'num.div.quotient', 'num.add.entiers', 'num.sub.entiers', 'num.complement',
            'num.ordre-grandeur', 'num.prio', 'num.relatifs.somme', 'num.frac.add-meme-denom', 'num.puissances.regles'],
        params: { calculs: ['tables', 'addition', 'soustraction'], circuit: 'bureau', decor: 'ensoleille', reussite: 70 },
        paramSchema: [
            {
                // LES PUCES PORTENT UN EXEMPLE, PAS UN NOM, comme dans MultiKart :
                // « (−4) + 7 » dit la famille en six caractères.
                id: 'calculs', type: 'multiselect', label: 'Calculs posés', default: ['tables', 'addition', 'soustraction'],
                aide: 'On peut en cocher plusieurs : la course les fait tourner. Chaque calcul vient d\'un exercice du catalogue, avec ses leurres et sa compétence.',
                options: [
                    { value: 'tables', label: '7 × 8', aide: 'Tables de multiplication' },
                    { value: 'division', label: '56 ÷ 7', aide: 'Divisions : les tables à l\'envers' },
                    { value: 'addition', label: '47 + 8', aide: 'Additions de tête' },
                    { value: 'soustraction', label: '53 − 7', aide: 'Soustractions de tête' },
                    { value: 'complement', label: '37 + ? = 100', aide: 'Compléments à 10, 100, 1 000' },
                    { value: 'ordre', label: '9 998 ≈ ?', aide: 'Ordres de grandeur' },
                    { value: 'priorites', label: '6 + 3 × 4', aide: 'Priorités opératoires' },
                    { value: 'relatifs', label: '(−4) + 7', aide: 'Additions de relatifs' },
                    { value: 'fractions', label: '3/7 + 1/7', aide: 'Additions de fractions de même dénominateur' },
                    { value: 'puissances', label: '3⁴', aide: 'Puissances' }
                ]
            },
            {
                id: 'circuit', type: 'select', label: 'Circuit', default: 'bureau',
                aide: 'L\'élève peut en changer sur l\'écran de départ : c\'est un paysage, pas un niveau.',
                options: [
                    { value: 'bureau', label: 'Le bureau' },
                    { value: 'geometrie', label: 'L\'atelier de géométrie' },
                    { value: 'cahier', label: 'Le cahier d\'été' },
                    { value: 'cour', label: 'La cour de récré — grand circuit, deux tours' },
                    // Rémy : « tu peux faire d'autres circuits un peu plus grand ».
                    { value: 'stade', label: 'Le stade — grand circuit, deux tours' },
                    { value: 'salle', label: 'La grande salle — grand circuit, deux tours' },
                    { value: 'tableau', label: 'Le tableau noir — un seul très long tour' },
                    // Rémy : « Et la possibilité de se balader dans la ville ».
                    { value: 'ville', label: 'La ville — balade libre, douze calculs dans les rues' }
                    // « NOTRE QUARTIER » EST RETIRÉ DES RÉGLAGES POUR L'INSTANT.
                    // Rémy, le 21 décembre : « et pour l'instant on désactive le
                    // quartier ». Tout le reste est en place (le type de champ
                    // `quartier` de configUI, ui/choisirQuartier.js,
                    // microMath/quartier.js) : pour le rendre, remettre ici
                    // l'option { value: 'quartier', … } et, après ce réglage, le
                    // champ { id: 'quartier', type: 'quartier', … } — puis
                    // rouvrir les deux adresses d'OpenStreetMap dans tools/csp.mjs.
                ]
            },
            {
                // Rémy, sur la balade : « oui go » (un réglage du nombre de calculs).
                id: 'calculsBalade', type: 'select', label: 'Calculs de la balade en ville', default: 12,
                aide: 'Seulement quand le circuit est « La ville » : la balade finit au dernier calcul.',
                options: [
                    { value: 12, label: '12 calculs' },
                    { value: 20, label: '20 calculs' },
                    { value: 30, label: '30 calculs' }
                ]
            },
            {
                // Rémy : « il faudrait pouvoir régler la vitesse dans les réglages ».
                // Toutes les voitures ensemble, rivaux compris : la course reste
                // juste, seul le temps de lire le calcul change.
                id: 'vitesse', type: 'select', label: 'Vitesse des voitures', default: 'normale',
                aide: 'Plus lente, l\'élève a plus de temps pour lire le calcul et viser sa voie. Les rivaux ralentissent aussi.',
                options: [
                    { value: 'tres-lente', label: 'Très lente' },
                    { value: 'lente', label: 'Lente' },
                    { value: 'normale', label: 'Normale' },
                    { value: 'rapide', label: 'Rapide' }
                ]
            },
            {
                id: 'decor', type: 'select', label: 'Ambiance', default: 'ensoleille',
                options: [
                    { value: 'ensoleille', label: 'Soleil' },
                    { value: 'nuit', label: 'Nuit' },
                    { value: 'aquarelle', label: 'Pastel' },
                    { value: 'retro', label: 'Plan' }
                ]
            },
            {
                id: 'reussite', type: 'select', label: 'Course réussie à', default: 70,
                aide: 'La part de calculs réussis (bonne voie, ou bonne réponse touchée) sur une course de douze calculs, quel que soit le circuit.',
                options: [
                    { value: 50, label: '50 % de bonnes voies' },
                    { value: 70, label: '70 % de bonnes voies' },
                    { value: 80, label: '80 % de bonnes voies' },
                    { value: 90, label: '90 % de bonnes voies' }
                ]
            }
        ],
        motsClefs: ['micro math', 'voiture', 'course', 'circuit', 'portique', 'calcul mental', 'tables', 'relatifs',
            'fractions', 'puissances', 'priorités', 'compléments', 'vue de dessus', 'turbo', 'arcade'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: "Une course de petites voitures vue de dessus, trois tours de circuit. Le calcul est écrit en haut de l'écran ; sur la piste, chaque portique a TROIS VOIES, une réponse par voie : PASSE DANS LA VOIE DE LA BONNE RÉPONSE. Juste, c'est le turbo ; faux, ta voiture ralentit et la correction s'écrit au-dessus d'elle. Tu conduis avec les flèches (ou Z, Q, S, D), la barre d'espace pour déraper ; à la souris, en gardant le clic sur la piste — la voiture suit le pointeur ; ou au doigt, le volant à gauche et les pédales à droite. La première fois, un TOUR D'ESSAI guidé t'apprend tout cela ; il ne compte pas. Pas le temps de viser ? Touche la réponse sous le calcul, ou tape 1, 2 ou 3. La course se juge sur les bonnes voies, pas sur la place : mieux vaut arriver deuxième en ayant bien calculé. Sur l'écran de départ, LA VILLE propose une balade libre : pas de rivaux ni de tours, tu vas où tu veux ; une flèche jaune autour de ta voiture montre le prochain portique, posé en travers d'une rue, et la balade finit au dernier calcul. Attention aux maisons ! Au GARAGE (bouton de l'écran de départ), tes étoiles achètent d'autres voitures — chacune demande aussi des courses RÉUSSIES — et ta première course réussie ouvre la peinture. À l'arrivée, les calculs à revoir avec leur correction."
    },
    {
        // RÉMY, 4 décembre, en joignant son jeu : « intègre moi cela et permet
        // le multi joueur, toujours sur du calcul ». Le jeu est le sien, porté
        // tel quel (js/games/starMultiMoteur.js) ; le multijoueur se lance
        // depuis la classe, onglet « Star Multi », et oppose deux escadrons.
        //
        // IL NE REMPLACE NI L'ESCADRILLE NI NOVA : l'Escadrille se joue vue de
        // dessus sur UNE table (« détruis ce qui n'est pas dans la table de 7 »),
        // Nova sur des murs et des convois. Ici on est dans le cockpit, et la
        // cible est un PRODUIT : « 56 » en haut, et l'on abat 7 × 8 et 8 × 7.
        id: 'calc-star-multi', title: 'Star Multi 3D',
        cree: '2026-12-04',
        activityId: 'star-multi',
        skills: ['num.mult.table.*'],
        params: { tables: [2, 3, 4, 5, 6, 7, 8, 9, 10], mode: 'mixed', vitesse: 'pilote', vagues: 12 },
        paramSchema: [
            { id: 'tables', type: 'multiselect', label: 'Tables', options: [2, 3, 4, 5, 6, 7, 8, 9, 10], default: [2, 3, 4, 5, 6, 7, 8, 9, 10] },
            {
                id: 'mode', type: 'select', label: 'Mission', default: 'mixed',
                aide: 'Les portes posent « 7 × 8 = ? » et l\'on passe par le bon résultat ; les escadrons posent « 56 » et l\'on abat les vaisseaux qui le valent.',
                options: [
                    { value: 'mixed', label: 'Campagne mixte — escadrons et portes' },
                    { value: 'hostile', label: 'Assaut armé — les ennemis tirent' },
                    { value: 'gates', label: 'Portes de multiplication seulement' }
                ]
            },
            {
                id: 'vitesse', type: 'select', label: 'Vitesse de vol', default: 'pilote',
                aide: 'C\'est le temps qu\'on a pour calculer avant que les vaisseaux arrivent.',
                options: [
                    { value: 'cadet', label: 'Cadet — le plus lent' },
                    { value: 'pilote', label: 'Pilote' },
                    { value: 'as', label: 'As — le plus rapide' }
                ]
            },
            {
                id: 'vagues', type: 'select', label: 'Nombre de vagues', default: 12,
                options: [{ value: 12, label: '12 vagues' }, { value: 18, label: '18 vagues' }, { value: 24, label: '24 vagues' }]
            }
        ],
        motsClefs: ['star', 'espace', 'vaisseau', 'tir', 'tables', 'multiplication', 'produit', 'escadron',
            'porte', '3D', 'à plusieurs', 'multijoueur', 'classe'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Dans le cockpit : un nombre s'affiche en haut, et des vaisseaux arrivent, chacun portant un calcul. Vise et abats ceux qui valent ce nombre — 7 × 8 et 8 × 7 pour 56 —, épargne les autres. Aux portes, passe par le bon résultat. Tonneau (Espace) pour esquiver les tirs, Nova (N) après cinq bons tirs."
    },
    {
        // RÉMY, 7 décembre, en joignant sa page : « j'ai fait ce jeu ». Le jeu
        // est le sien, porté tel quel (js/games/prismaMoteur.js) ; ce qui a
        // changé pour qu'il vive ici est dit en tête de js/games/prisma.js.
        //
        // IL NE DOUBLE AUCUN EXERCICE : c'est un CHEMIN DE CALCULS. Chaque dalle
        // change le nombre du gardien, les ponts ne s'ouvrent qu'à un nombre
        // pair, divisible par 3, compris entre 3,6 et 3,7… et l'on cherche
        // l'ordre des dalles qui mène au nombre du portail. Le calcul juste ne
        // suffit pas : il faut le bon chemin, ce qu'aucun autre exercice de
        // sixième ne demande.
        id: 'calc-prisma', title: 'PRISMA 6ème',
        cree: '2026-12-07',
        activityId: 'prisma',
        skills: ['num.arith.decomposition', 'num.parite', 'num.dec.puissances10', 'num.decimal.fraction',
            'num.probleme.fraction', 'num.dec.encadrer', 'num.decimal.parties', 'num.pourcentage.part'],
        params: { depart: 'menu', chapitre: ['1', '2', '3', '4', '5', '6', '7'], theme: ['div', 'dec', 'frac'], difficulte: 1, presentation: 'choix', propositions: 'choix' },
        paramSchema: [
            {
                id: 'depart', type: 'select', label: 'Mode de jeu', default: 'menu',
                aide: 'La campagne enchaîne 56 sanctuaires dessinés à la main. Le défi infini en fabrique sans fin, sur le thème choisi.',
                options: [
                    { value: 'menu', label: 'L\'élève choisit' },
                    { value: 'campagne', label: 'Campagne — les niveaux du chapitre' },
                    { value: 'infini', label: 'Défi infini' }
                ]
            },
            {
                id: 'chapitre', type: 'multiselect', label: 'Chapitres (campagne)',
                // LES CHAPITRES ET LES THÈMES SE COCHENT — remarque 145 : « je
                // peux avoir envie de faire la marche 4 et 6 ». Le chapitre 3 et
                // le 5, les décimaux et les fractions : le menu n'en prenait
                // qu'un. Tout coché : tous les chapitres, tout mélangé.
                default: ['1', '2', '3', '4', '5', '6', '7'],
                aide: 'Dans la campagne, l\'élève ne voit que les niveaux des chapitres cochés.',
                options: [
                    { value: '1', label: 'Ch.1 Divisibilité' },
                    { value: '2', label: 'Ch.2 ×10 / ×100' },
                    { value: '3', label: 'Ch.3 Fractions' },
                    { value: '4', label: 'Ch.4 Encadrer' },
                    { value: '5', label: 'Ch.5 Cycles' },
                    { value: '6', label: 'Ch.6 Maîtrise' },
                    { value: '7', label: 'Ch.7 Chemins & Limite' }
                ]
            },
            {
                id: 'theme', type: 'multiselect', label: 'Thèmes (défi infini)',
                default: ['div', 'dec', 'frac'],
                aide: 'Le défi infini alterne les thèmes cochés, un niveau chacun.',
                options: [
                    { value: 'div', label: 'Divisibilité' },
                    { value: 'dec', label: 'Décimaux' },
                    { value: 'frac', label: 'Fractions & %' }
                ]
            },
            {
                id: 'difficulte', type: 'select', label: 'Difficulté (défi infini)', default: 1,
                aide: 'Archimède limite le nombre de coups au plus court chemin.',
                options: [
                    { value: 1, label: 'Apprenti' },
                    { value: 2, label: 'Architecte' },
                    { value: 3, label: 'Archimède' }
                ]
            },
            // LA PRÉSENTATION ET LE NOMBRE DE PROPOSITIONS — remarque 144. Rémy :
            // « il faudrait pour prima que je puisse définir le nombre de
            // possibilités le nombre de gems dans les paramètres », « et aussi
            // le mode (pont calcul, arc celeste...) avec un apercu ».
            //
            // L'APERÇU EST UNE PHOTO DU JEU, le même calcul (2 + 2) dans les neuf
            // présentations : tools/apercusPrisma.mjs les refait. Les clés sont
            // celles de STYLES_PRISMA (js/games/prismaRegles.js) — recopiées
            // parce qu'un fichier de données ne charge rien de js/games/ ;
            // tests/prisma.test.mjs compare les deux listes.
            {
                id: 'presentation', type: 'select', label: 'Présentation des propositions', default: 'choix',
                aide: 'Comment les résultats possibles s\'affichent autour du gardien. Imposée, l\'élève ne peut plus en changer.',
                options: [
                    { value: 'choix', label: 'L\'élève choisit' },
                    { value: 'linked3d', label: '🔗 Rayons 3D' },
                    { value: 'constellation', label: '⚡ Constellation' },
                    { value: 'bridges', label: '🌉 Ponts Calcul' },
                    { value: 'prism', label: '🔮 Prisme' },
                    { value: 'arc', label: '🌈 Arc Céleste' },
                    { value: 'scale', label: '📏 Droite 6ème' },
                    { value: 'astrolabe', label: '🧭 Astrolabe' },
                    { value: 'gems3d', label: '💎 Gemmes 3D' },
                    { value: 'target', label: '🎯 Rosace Cible' }
                ],
                apercus: {
                    linked3d: 'icones/prisma/linked3d.jpg', constellation: 'icones/prisma/constellation.jpg',
                    bridges: 'icones/prisma/bridges.jpg', prism: 'icones/prisma/prism.jpg',
                    arc: 'icones/prisma/arc.jpg', scale: 'icones/prisma/scale.jpg',
                    astrolabe: 'icones/prisma/astrolabe.jpg', gems3d: 'icones/prisma/gems3d.jpg',
                    target: 'icones/prisma/target.jpg'
                }
            },
            {
                id: 'propositions', type: 'select', label: 'Nombre de propositions (gemmes)', default: 'choix',
                aide: 'Combien de résultats possibles avant chaque pas. Progressif : 2 au chapitre 1, puis un de plus à chaque chapitre, jusqu\'à 6.',
                options: [
                    { value: 'choix', label: 'L\'élève choisit' },
                    { value: 'prog', label: 'Progressif (2 → 6)' },
                    { value: '2', label: '2' },
                    { value: '3', label: '3' },
                    { value: '4', label: '4' },
                    { value: '5', label: '5' },
                    { value: '6', label: '6' }
                ]
            }
        ],
        motsClefs: ['prisma', 'sanctuaire', 'portail', 'gardien', 'pont', '3D', 'chemin', 'divisibilité',
            'critères', 'pair', 'impair', 'multiplier par 10', 'virgule', 'fraction', 'encadrer',
            'pourcentage', 'énigme', 'casse-tête'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL],
            niveaux: [TAGS.NIVEAU.SIXIEME]
        },
        instruction: "Mène le gardien jusqu'au portail. Il porte un nombre, et chaque dalle le change : + 2, × 10, × 3/4… Avant chaque pas, choisis le bon résultat parmi les propositions. Un pont ne s'ouvre que si ton nombre vérifie sa condition : PAIR, DIV. 3, ENTIER, 3,6 < x < 3,7. Le portail s'ouvre quand ton nombre est égal à sa cible. Cherche le bon ordre des dalles ! Le bouton Plan montre tout le sanctuaire, Annuler reprend un pas, Indice aide quand on bloque."
    },
    {
        // LA TRAVERSÉE PIÉGÉE — le jeu de Rémy (remarque 113), porté tel quel
        // (js/games/traverseePiegeeMoteur.js), ses règles corrigées et
        // éprouvées (js/games/traverseePiegeeRegles.js). Un seul exercice pour
        // les quatre niveaux : « un exercice par jeu », le niveau se règle ici
        // (remarque 115). Les compétences sont celles de ses vingt-cinq règles,
        // écrites à la main : un fichier de js/data n'importe pas js/games.
        id: 'calc-traversee-piegee', title: 'La Traversée Piégée',
        cree: '2026-12-08',
        activityId: 'traversee-piegee',
        skills: ['num.arith.decomposition', 'num.parite', 'num.decimal.fraction', 'num.dec.compare',
            'num.calc.recherche', 'num.relatifs.somme', 'num.frac.equivalentes', 'num.prio',
            'num.relatifs.produit', 'num.puissances.regles', 'num.puissances.dix', 'num.puissances.scientifique',
            'alg.equation.tester', 'nb.fractions.calculer', 'nb.racines.calculer', 'alg.fonction.image',
            'lit.developper.double', 'lit.developper.simple', 'nb.ensembles.appartenance'],
        params: { niveau: 'choix', mode: 'choix' },
        paramSchema: [
            {
                id: 'niveau', type: 'select', label: 'Niveau', default: 'choix',
                aide: 'Les règles du niveau choisi : multiples et fractions en 6e, relatifs et priorités en 5e, puissances et équations en 4e, identités et fonctions en 3e.',
                options: [
                    { value: 'choix', label: 'L\'élève choisit' },
                    { value: '6e', label: '6ème' },
                    { value: '5e', label: '5ème' },
                    { value: '4e', label: '4ème' },
                    { value: '3e', label: '3ème' }
                ]
            },
            {
                id: 'mode', type: 'select', label: 'Rythme', default: 'choix',
                aide: 'En Arcade, le décor monte tout seul et pousse à avancer. En Zen, rien ne presse : on lit chaque radeau.',
                options: [
                    { value: 'choix', label: 'L\'élève choisit' },
                    { value: 'arcade', label: 'Arcade' },
                    { value: 'zen', label: 'Zen (sans défilement)' }
                ]
            }
        ],
        motsClefs: ['traversée', 'radeau', 'rivière', 'piège', 'règle', 'arcade', 'multiple', 'diviseur',
            'pair', 'impair', 'premier', 'fraction', 'décimal', 'relatif', 'priorités', 'puissance',
            'écriture scientifique', 'équation', 'image', 'fonction', 'identité remarquable', 'rationnel'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Bondis de radeau en radeau en ne prenant que les expressions qui respectent la règle affichée en haut. Un radeau piège craque et coule : quitte-le vite ! À chaque berge, une nouvelle règle. Flèches ou ZQSD au clavier ; au doigt, glisse ou touche le haut, la gauche, la droite ou le bas de l'écran."
    },
    {
        // MICRO-DÉFIS — le deuxième jeu de Rémy (remarque 113), porté tel quel
        // (js/games/microDefisMoteur.js), ses deux banques de questions
        // corrigées et éprouvées (js/games/microDefisBanques.js). Un seul
        // exercice pour les quatre niveaux (remarque 115). Les compétences sont
        // celles de ses épreuves, écrites à la main : un fichier de js/data
        // n'importe pas js/games.
        id: 'calc-micro-defis', title: 'Micro-Défis Éclairs',
        cree: '2026-12-08',
        activityId: 'micro-defis',
        skills: ['geo.angles.relations', 'geo.transfo.axiale', 'mes.perimetre.rectangle', 'mes.aire.rectangle',
            'geo.triangle.somme', 'geo.codage.lire', 'geo.espace.denombrer', 'geo.pythagore',
            'geo.transfo.centrale', 'mes.agrandissement', 'geo.quadrilateres.familles', 'geo.repere.coord',
            'num.calc.recherche', 'num.complement', 'num.calc.doublements', 'num.prio', 'num.proportion.tableau',
            'alg.equation.tester', 'num.dec.compare', 'num.vocabulaire.multiples'],
        params: { niveau: 'choix', mode: 'choix', theme: 'choix' },
        paramSchema: [
            {
                id: 'niveau', type: 'select', label: 'Niveau', default: 'choix',
                aide: 'Les épreuves du programme de la classe : la géométrie suit le niveau (pas de Pythagore en 6e, pas de pyramide avant la 4e).',
                options: [
                    { value: 'choix', label: 'L\'élève choisit' },
                    { value: '6', label: '6ème' },
                    { value: '5', label: '5ème' },
                    { value: '4', label: '4ème' },
                    { value: '3', label: '3ème' }
                ]
            },
            {
                id: 'mode', type: 'select', label: 'Mode', default: 'choix',
                aide: 'Arcade : quatre batteries et un boss toutes les dix manches. Survie : une seule erreur. Dojo : sans perdre, pour s\'entraîner.',
                options: [
                    { value: 'choix', label: 'L\'élève choisit' },
                    { value: 'ARCADE', label: 'Arcade (4 batteries)' },
                    { value: 'SURVIE', label: 'Survie (1 batterie)' },
                    { value: 'DOJO', label: 'Dojo (sans perdre)' }
                ]
            },
            {
                id: 'theme', type: 'select', label: 'Thème', default: 'choix',
                options: [
                    { value: 'choix', label: 'L\'élève choisit' },
                    { value: 'ALL', label: 'Tout' },
                    { value: 'CALC', label: 'Calcul mental' },
                    { value: 'GEO', label: 'Géométrie' }
                ]
            }
        ],
        motsClefs: ['micro-défis', 'éclair', 'arcade', 'mèche', 'calcul mental', 'géométrie', 'angle',
            'périmètre', 'aire', 'symétrie', 'solide', 'codage', 'quadrilatère', 'priorités', 'complément',
            'double', 'moitié', 'proportionnalité', 'équation', 'repère', 'Pythagore', 'Thalès'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Une épreuve de cinq secondes, puis une autre : calcul éclair, angle, périmètre, intrus… Choisis la bonne réponse avant que la mèche n'arrive au bout. Toutes les cinq manches, le tempo accélère ; en Arcade, un boss en trois étapes rend une batterie. Touches 1 à 4 pour choisir, flèches gauche et droite pour Vrai ou Faux, Espace pour la roulette."
    },
    {
        // BOMBER-MATH — le troisième jeu de Rémy (remarque 113), porté
        // (js/games/bomberMathMoteur.js), ses règles corrigées et éprouvées
        // (js/games/bomberMathRegles.js). Un seul exercice pour les quatre
        // niveaux (remarque 115). Les compétences sont celles de ses règles,
        // écrites à la main : un fichier de js/data n'importe pas js/games.
        id: 'calc-bomber-math', title: 'Bomber-Math',
        cree: '2026-12-08',
        activityId: 'bomber-math',
        skills: ['num.arith.decomposition', 'num.dec.compare', 'num.calc.recherche', 'num.parite',
            'num.relatifs.somme', 'num.relatifs.sens', 'num.prio', 'num.relatifs.produit',
            'num.puissances.regles', 'num.litteral.reduire', 'num.prio.relatifs', 'nb.racines.calculer',
            'alg.fonction.image', 'alg.equation.tester', 'lit.developper.double', 'num.puissances.scientifique'],
        params: { niveau: 'choix' },
        paramSchema: [
            {
                id: 'niveau', type: 'select', label: 'Niveau', default: 'choix',
                aide: 'Les règles du niveau choisi : multiples, diviseurs et décimaux en 6e, premiers, relatifs et priorités en 5e, signes, carrés et puissances en 4e, racines, fonctions et identités en 3e.',
                options: [
                    { value: 'choix', label: 'L\'élève choisit' },
                    { value: '6e', label: '6ème' },
                    { value: '5e', label: '5ème' },
                    { value: '4e', label: '4ème' },
                    { value: '3e', label: '3ème' }
                ]
            }
        ],
        motsClefs: ['bomber', 'bombe', 'caisse', 'piège', 'arène', 'arcade', 'règle', 'multiple', 'diviseur',
            'pair', 'premier', 'décimal', 'relatif', 'priorités', 'signe', 'carré', 'puissance',
            'racine carrée', 'image', 'fonction', 'équation', 'identité remarquable', 'écriture scientifique'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Pose des bombes pour ne détruire QUE les caisses qui respectent la règle affichée en haut. Une caisse piège coûte 100 points et fait naître un monstre. Quand toutes les bonnes caisses ont sauté, le portail s'ouvre : file au stage suivant. « Devant toi » écrit en grand la caisse que tu regardes. Flèches ou ZQSD pour bouger, Espace pour la bombe ; au doigt, la croix et le bouton BOMBE — ou pose le doigt sur l'arène : le héros va vers lui, et une tape sur le héros pose une bombe."
    },
    {
        // DIVI-BULLES — le premier jeu de « Arcade Math Lab » (remarque 130),
        // porté (js/games/arcadeLabMoteur.js), ses vagues éprouvées
        // (js/games/arcadeLabBanques.js). Sa page l'appelait « Pang Math » :
        // Pang est un jeu d'arcade de 1989 ; Rémy a choisi ce nom-ci.
        id: 'calc-divi-bulles', title: 'Divi-Bulles',
        cree: '2026-12-08',
        activityId: 'divi-bulles',
        skills: ['num.arith.decomposition', 'num.frac.simplification'],
        params: { mode: 'choix', rythme: 'choix' },
        paramSchema: [
            {
                id: 'mode', type: 'select', label: 'Mode', default: 'choix',
                aide: 'Nombres : diviser chaque bulle par 2, 3, 5 ou 7 jusqu\'à 1 (la décomposition en facteurs premiers). Fractions : simplifier jusqu\'à l\'irréductible. Boss : une seule grosse bulle, de 420 à 2 520.',
                options: [
                    { value: 'choix', label: 'L\'élève choisit' },
                    { value: 'arith', label: 'Nombres' },
                    { value: 'frac', label: 'Fractions' },
                    { value: 'boss', label: 'Défi Boss' }
                ]
            },
            {
                id: 'rythme', type: 'select', label: 'Rythme', default: 'choix',
                aide: 'En Arcade, les bulles vont une fois et demie plus vite, et rapportent une fois et demie plus de points.',
                options: [
                    { value: 'choix', label: 'L\'élève choisit' },
                    { value: 'pose', label: 'Posé' },
                    { value: 'arcade', label: 'Arcade' }
                ]
            }
        ],
        motsClefs: ['bulles', 'harpon', 'diviseur', 'décomposition', 'facteurs premiers', 'nombre premier',
            'simplifier', 'fraction irréductible', 'arcade', 'boss'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL],
            niveaux: [TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Des bulles rebondissent. Tire sur chacune avec le bon diviseur — 2, 3, 5 ou 7 — pour la couper en deux bulles plus petites, jusqu'à ce qu'il ne reste que 1 ; en Fractions, simplifie-la jusqu'à ce qu'elle soit irréductible. Un diviseur qui ne divise pas rebondit et accélère la bulle. Au doigt : touche l'écran, garde le doigt posé et glisse vers ÷2 (haut), ÷3 (droite), ÷5 (bas) ou ÷7 (gauche), puis relâche ; ou verrouille un diviseur en bas. Au clavier : flèches pour bouger, 2, 3, 5, 7 pour tirer."
    },
    {
        // BUBBLE MATH — le second jeu de « Arcade Math Lab » (remarque 130).
        // Ses billes ont des couleurs SANS LIEN avec la réponse (Rémy) : c'est
        // le calcul qui associe.
        id: 'calc-bubble-math', title: 'Bubble Math',
        cree: '2026-12-08',
        activityId: 'bubble-math',
        skills: ['num.mult.table.*', 'num.complement', 'geo.angles.relations', 'num.decimal.fraction'],
        params: { mode: 'choix', tables: [] },
        paramSchema: [
            {
                id: 'mode', type: 'select', label: 'Mode', default: 'choix',
                aide: 'Ce qu\'on associe : un produit et son calcul (7×8 et 56), deux nombres dont la somme fait 100, deux angles complémentaires, deux écritures d\'un même nombre (1/2, 0,5 et 50 %).',
                options: [
                    { value: 'choix', label: 'L\'élève choisit' },
                    { value: 'tables', label: 'Tables de multiplication' },
                    { value: 'comp100', label: 'Compléments à 100' },
                    { value: 'comp90', label: 'Angles complémentaires' },
                    { value: 'equiv', label: 'Équivalences' }
                ]
            },
            {
                id: 'tables', type: 'multiselect', label: 'Tables', default: [],
                // LES TABLES SE COCHENT — remarque 145 : « je peux avoir envie de
                // faire la marche 4 et 6 ». Trois paquets (2–9, 6–9, 2–5) ne
                // disaient pas « la 7 et la 8 ». Rien de coché : l'élève choisit
                // sur l'accueil du jeu, comme avant.
                aide: 'Pour le mode Tables seulement. Rien de coché : l\'élève choisit sur l\'accueil du jeu.',
                options: [2, 3, 4, 5, 6, 7, 8, 9]
            }
        ],
        motsClefs: ['bulles', 'billes', 'canon', 'associer', 'tables', 'multiplication', 'compléments',
            'angles complémentaires', 'fraction', 'décimal', 'pourcentage', 'équivalence', 'arcade'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Un canon tire des billes vers la grille. Accroche chaque bille à celle qui lui est ASSOCIÉE : un produit et son calcul (56 et 7×8), deux nombres qui font 100, deux angles complémentaires, deux écritures du même nombre (1/2, 0,5 et 50 %). Les couleurs ne disent rien : c'est le calcul qui associe. Tu as quatre billes au choix (touches 1 à 4, ou touche-les). Six tirs sans association, et le plafond descend. Vise avec la souris ou le doigt, tire d'un clic ou d'un toucher."
    },
    {
        // LE LABYRINTHE DES CLÉS RUNIQUES — la page de Rémy (15 décembre :
        // « Dans atout math tu mets ce jeu (peut être en cachant l'éditeur)
        // et en ajoutant ces améliorations »), portée
        // (js/games/labyrintheRuniqueMoteur.js), l'atelier caché.
        id: 'calc-labyrinthe-runique', title: 'Le Labyrinthe des Clés Runiques',
        cree: '2026-12-15',
        activityId: 'labyrinthe-runique',
        skills: ['num.add.entiers', 'num.prio'],
        params: { rang: 'choix', format: 'choix' },
        paramSchema: [
            {
                id: 'rang', type: 'select', label: 'Rang', default: 'choix',
                aide: 'Ce qu\'il faut calculer sur les clés : des calculs directs, les priorités, puis les parenthèses et la division.',
                options: [
                    { value: 'choix', label: 'L\'élève choisit' },
                    { value: 'apprentice', label: 'Apprenti (+, −, ×)' },
                    { value: 'adventurer', label: 'Aventurier (priorités)' },
                    { value: 'master', label: 'Maître (parenthèses et ÷)' }
                ]
            },
            {
                id: 'format', type: 'select', label: 'Format', default: 'choix',
                aide: 'Initiation : six salles qui apprennent chaque règle, puis des donjons. Compact et Grand Donjon : des donjons tout de suite.',
                options: [
                    { value: 'choix', label: 'L\'élève choisit' },
                    { value: 'tutorial', label: 'Initiation (6 salles)' },
                    { value: 'compact', label: 'Compact (4 salles)' },
                    { value: 'large', label: 'Grand Donjon (5 salles)' }
                ]
            }
        ],
        motsClefs: ['labyrinthe', 'clés', 'portes', 'chaudron', 'priorités', 'parenthèses', 'calcul mental', 'aventure'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: "Chaque porte runique porte un nombre : trouve la clé dont le calcul vaut ce nombre et marche jusqu'à la porte. Certaines clés se forgent dans un chaudron — verse deux clés (ou trois, dans une recette comme (a + b) × c) et prends la clé obtenue. Pousse les caisses dans l'eau pour bâtir des ponts, et défends-toi à l'épée. Une clé forgée sans demander l'indice rend un cœur. Au clavier : flèches ou ZQSD, Espace pour agir ; au doigt : la croix et le bouton Action."
    },
    {
        // ORBE-CANON — la page de Rémy (15 décembre : « tu peux me l'inclure
        // en tant que jeu »), portée (js/games/orbeCanonMoteur.js). Sa page
        // n'avait pas de mathématiques ; Rémy : « le A et le C, ce serait un
        // réglage » — des billes à calculs, ou ses couleurs seules. Les
        // valeurs et leurs écritures : js/games/orbeCanonRegles.js.
        id: 'calc-orbe-canon', title: 'Orbe-Canon',
        cree: '2026-12-15',
        activityId: 'orbe-canon',
        skills: ['num.mult.table.*', 'num.add.entiers'],
        params: { mode: 'choix', operations: 'tables' },
        paramSchema: [
            {
                id: 'mode', type: 'select', label: 'Le jeu', default: 'choix',
                aide: 'Billes à calculs : on aligne trois billes de même valeur (12, 3×4 et 2×6), toutes de la même couleur. Couleurs seules : le jeu sans calcul.',
                options: [
                    { value: 'choix', label: 'L\'élève choisit' },
                    { value: 'calcul', label: 'Billes à calculs' },
                    { value: 'couleurs', label: 'Couleurs seules' }
                ]
            },
            {
                id: 'operations', type: 'select', label: 'Les calculs', default: 'tables',
                aide: 'Ce qui s\'écrit sur les billes en mode calcul.',
                options: [
                    { value: 'tables', label: 'Tables de multiplication (3×4, 2×6…)' },
                    { value: 'additions', label: 'Additions (7+5, 9+3…)' },
                    { value: 'melange', label: 'Les deux' }
                ]
            }
        ],
        motsClefs: ['billes', 'anneau', 'canon', 'aligner', 'tables', 'multiplication', 'addition',
            'égalité', 'même valeur', 'arcade'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Un anneau de billes tourne autour du canon. Tire une bille dans l'anneau : trois billes voisines qui VALENT la même chose éclatent — 12, 3×4 et 2×6 vont ensemble. Toutes les billes ont la même couleur : c'est le calcul qui décide. Fais tomber l'anneau sous le cercle vert avant qu'il n'atteigne le rouge. Touche le canon pour échanger la bille chargée et la suivante ; vise les ennemis quand la visée devient rouge. En « Couleurs seules », on aligne trois billes de même couleur."
    },
    {
        // SPRINT NUMÉRIQUE — la page de Rémy (16 décembre : « j'ai fait ce
        // jeu, j'aimerais bien l'adapter en exercice pour parcours mais aussi
        // à un jeu en groupe »), portée (js/games/sprintNumeriqueMoteur.js).
        // Chaque calcul se résout d'UNE touche ; les calculs et l'allure sont
        // dans js/games/sprintNumeriqueRegles.js. Une étape est une course.
        id: 'calc-sprint-numerique', title: 'Sprint numérique',
        cree: '2026-12-16',
        activityId: 'sprint-numerique',
        skills: ['num.mult.table.*', 'num.div.quotient', 'num.add.entiers', 'num.sub.entiers'],
        params: { themes: ['muldiv', 'addsub'], format: 'chrono60', reussite: 70, adversaires: 0 },
        paramSchema: [
            {
                id: 'themes', type: 'multiselect', label: 'Calculs', default: ['muldiv', 'addsub'],
                aide: 'Chaque calcul se résout d\'une seule touche, de 0 à 9. Cocher les deux, c\'est le « Mixte » du jeu.',
                options: [
                    { value: 'muldiv', label: '5 × ? = 15', aide: 'Tables et divisions exactes : 5 × ? = 15, 24 : 6 = ?' },
                    { value: 'addsub', label: '7 + ? = 13', aide: 'Additions et soustractions : 7 + ? = 13, 14 − 8 = ?' }
                ]
            },
            {
                id: 'format', type: 'select', label: 'La course', default: 'chrono60',
                aide: 'Chrono : aller le plus loin en une minute. Épreuves : dix calculs justes, au meilleur temps. 100, 200, 400 m : arriver le plus vite, ligne d\'arrivée et podium.',
                options: [
                    { value: 'chrono60', label: 'Chrono 60 s — la plus grande distance' },
                    { value: 'epreuves10', label: '10 épreuves — le meilleur temps' },
                    { value: 'm100', label: '100 m — arriver le plus vite' },
                    { value: 'm200', label: '200 m — arriver le plus vite' },
                    { value: 'm400', label: '400 m — arriver le plus vite' }
                ]
            },
            {
                id: 'reussite', type: 'select', label: 'Course réussie à', default: 70,
                aide: 'La part de calculs justes parmi ceux posés — une mauvaise touche et un portique laissé fermé comptent comme ratés —, avec cinq justes au moins.',
                options: [
                    { value: 50, label: '50 % de calculs justes' },
                    { value: 70, label: '70 % de calculs justes' },
                    { value: 80, label: '80 % de calculs justes' },
                    { value: 90, label: '90 % de calculs justes' }
                ]
            },
            {
                id: 'adversaires', type: 'select', label: 'Adversaires', default: 0,
                aide: 'Des coureurs robots dans les couloirs voisins, et la barre de classement : l\'avant-goût de la course de classe.',
                options: [
                    { value: 0, label: 'Seul sur la piste' },
                    { value: 3, label: '3 coureurs robots' },
                    { value: 5, label: '5 coureurs robots' }
                ]
            }
        ],
        motsClefs: ['sprint', 'course', 'athlétisme', 'stade', 'calcul mental', 'tables', 'division',
            'addition', 'soustraction', 'chiffre', 'rapidité', 'chrono', 'podium', 'arcade'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Ton athlète court tout seul : à toi de lui ouvrir les portiques. Chaque calcul se résout d'UNE touche, de 0 à 9, au clavier ou sur le pavé. Une bonne réponse le fait accélérer, jusqu'au Turbo ; une erreur le freine ; un portique encore fermé quand il l'atteint le fait trébucher. Un portique sur trois est un saut en hauteur. Selon la course : aller le plus loin en 60 secondes, franchir dix épreuves au meilleur temps, ou arriver le premier au bout des 100, 200 ou 400 m."
    },
    {
        id: 'calc-tetris', title: 'La Chute des Nombres',
        // LE NOM EST DE RÉMY (remarque 136) : « Tetris » est une marque, et le
        // jeu ne lui emprunte que le principe des pièces qui tombent.
        cree: '2026-07-26',
        activityId: 'tetris', skills: ['num.mult.table.*'],
        params: { tables: [2, 3, 4, 5, 6, 7, 8, 9, 10], speed: 1000 },
        paramSchema: [
            { id: 'tables', type: 'multiselect', label: 'Tables', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], default: [2, 3, 4, 5, 6, 7, 8, 9, 10] },
            { id: 'speed', type: 'number', label: 'Vitesse de chute (ms)', default: 1000 }
        ],
        motsClefs: ['tables', 'multiplication'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.SIXIEME] },
        instruction: "Combine les blocs pour que leur produit donne la cible demandée !"
    },
    {
        id: 'calc-vault',
        jeu: false, title: 'Le Coffre-Fort',
        cree: '2026-08-04',
        // « Propose toujours le milieu de la zone possible » : c'est la
        // dichotomie, et le jeu ne fait que ça.
        activityId: 'vault', skills: ['num.logique.dichotomie'],
        params: { maxNumber: 100, attempts: 10 },
        paramSchema: [
            { id: 'maxNumber', type: 'select', label: 'Code entre 1 et…', options: [50, 100, 200, 500, 1000], default: 100 },
            { id: 'attempts', type: 'number', label: 'Essais par coffre', default: 10, min: 4, max: 15 }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME] },
        instruction: "Trouve le code secret ! À chaque essai, le coffre répond « c'est plus » ou « c'est moins ». Astuce de champion : propose toujours le milieu de la zone possible."
    },
    {
        id: 'calc-duel', title: 'Duel des Tables (à deux)',
        cree: '2026-08-07',
        revisions: [{
            date: '2026-08-19',
            quoi: 'Un renvoi réussi se VOIT — anneau d\'impact et camp qui flashe ; la brique porte '
                + 'la couleur de celui qui l\'a envoyée ; le rythme se règle (tranquille par défaut) ; '
                + 'et un mode où chacun compose son calcul au clavier avant de le lancer.'
        }, {
            date: '2026-08-20',
            quoi: 'UNE SEULE RANGÉE DE CHIFFRES, partout — c\'est la demande, et je l\'avais reprise '
                + 'd\'une main en repliant le pavé en deux rangées « pour élargir les touches ». Le '
                + 'couloir récupère soixante pixels par camp. Ce qu\'on tape s\'affiche dans un écran '
                + 'encadré aux couleurs du camp, visible avant même d\'avoir tapé. Et sur un téléphone '
                + 'couché, les camps ne pivotent plus d\'un quart de tour : la bande n\'y faisait que '
                + 'cent soixante-dix pixels de profondeur et tout y était tronqué.'
        }],
        activityId: 'duel', skills: ['num.mult.table.*'],
        params: {
            tables: [2, 3, 4, 5, 6, 7, 8, 9, 10], cible: 7, operations: 'mul',
            envoi: 'auto', rythme: 'tranquille'
        },
        paramSchema: [
            { id: 'tables', type: 'multiselect', label: 'Tables jouables', options: [2, 3, 4, 5, 6, 7, 8, 9, 10], default: [2, 3, 4, 5, 6, 7, 8, 9, 10] },
            { id: 'cible', type: 'select', label: 'Partie en', options: [5, 7, 11], default: 7 },
            {
                id: 'envoi', type: 'select', label: 'Qui fabrique le calcul ?',
                aide: 'En automatique, la machine tire un produit dans les tables choisies. En '
                    + 'composé, celui qui frappe tape lui-même son calcul — un des deux facteurs '
                    + 'doit rester dans les tables.',
                options: [
                    { value: 'auto', label: 'La machine tire le calcul' },
                    { value: 'compose', label: 'Le joueur compose sa brique' }
                ],
                default: 'auto'
            },
            {
                id: 'rythme', type: 'select', label: 'Rythme de la balle',
                aide: 'La vitesse de départ, mais aussi jusqu\'où la balle accélère. Tranquille '
                    + 'laisse le temps de lire et de taper ; Rapide s\'adresse à qui connaît déjà '
                    + 'ses tables.',
                options: [
                    // Voir `core/duel.js` : Rémy a redemandé un cran plus lent
                    // que le plus lent, et c'était la troisième fois.
                    { value: 'ralenti', label: 'Au ralenti — neuf secondes au départ' },
                    { value: 'tranquille', label: 'Tranquille — on a le temps de penser' },
                    { value: 'normal', label: 'Normal' },
                    { value: 'rapide', label: 'Rapide — pour qui sait ses tables' }
                ],
                default: 'tranquille'
            },
            {
                id: 'operations', type: 'select', label: 'Opérations',
                aide: 'Sans effet en mode composé : on n\'y compose que des multiplications.',
                options: [
                    { value: 'mul', label: 'Multiplications seules' },
                    { value: 'muldiv', label: 'Multiplications et divisions' }
                ],
                default: 'mul'
            }
        ],
        motsClefs: ['tables', 'multiplication'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        deuxJoueurs: true,
        instruction: "À DEUX, sur une tablette posée à plat entre vous. Le serveur choisit une table, puis la balle fait des allers-retours : celui qui la reçoit tape le résultat avant qu'elle n'atteigne sa ligne. Elle accélère à chaque renvoi. Rien n'est enregistré dans le carnet — c'est un duel."
    },
    {
        id: 'calc-arpenteurs',
        jeu: false, title: 'Les Arpenteurs',
        cree: '2026-08-10',
        // Clôturer une parcelle rectangulaire, c'est lire un produit comme une
        // aire : les deux compétences travaillent ensemble, sur le même geste.
        activityId: 'arpenteurs', skills: ['num.mult.table.*', 'mes.aire.rectangle'],
        deuxJoueurs: true,
        // À deux sur un seul compte : attribuer les coups de l'un aux
        // statistiques de l'autre ne voudrait rien dire. Rien n'est enregistré,
        // comme pour le Duel des Tables.
        sansRevision: true,
        params: { terrain: 'moyen', table: 10, bandes: false, joueurs: 2, forceIA: 'normal' },
        paramSchema: [
            {
                id: 'joueurs', type: 'select', label: 'Qui joue ?',
                aide: 'Contre l\'ordinateur, il cherche les parcelles qui abîment le moins le '
                    + 'terrain. Seul, on clôture jusqu\'à ce que plus rien ne rentre, et la partie '
                    + 'se juge à la surface conquise.',
                options: [
                    { value: 2, label: 'À deux, sur la même tablette' },
                    { value: 'ia', label: 'Contre l\'ordinateur' },
                    { value: 1, label: 'Seul, contre le terrain' }
                ],
                default: 2
            },
            {
                id: 'forceIA', type: 'select', label: 'Force de l\'ordinateur', default: 'normal',
                aide: 'Débutant pose au hasard, Normal cherche les bords et les clôtures, Fort '
                    + 'prend toujours la meilleure parcelle. Sans effet quand on joue seul.',
                options: [
                    { value: 'debutant', label: 'Débutant — joue au hasard' },
                    { value: 'normal', label: 'Normal' },
                    { value: 'fort', label: 'Fort — ne laisse rien' }
                ]
            },
            {
                id: 'terrain', type: 'select', label: 'Taille du terrain',
                options: [
                    { value: 'petit', label: '18 × 12 — partie rapide' },
                    { value: 'moyen', label: '24 × 16' },
                    { value: 'grand', label: '30 × 20 — partie longue' }
                ],
                default: 'moyen'
            },
            {
                id: 'table', type: 'select', label: 'Nombres tirés',
                aide: 'Les nombres viennent de la table de Pythagore. En s\'arrêtant à 7, les parcelles restent petites et la partie plus longue.',
                options: [
                    { value: 7, label: 'Jusqu\'à 7 × 7' },
                    { value: 10, label: 'Toute la table (jusqu\'à 10 × 10)' }
                ],
                default: 10
            },
            {
                id: 'bandes', type: 'checkbox', label: 'Autoriser les bandes d\'une case',
                aide: 'Une bande de 1 case de large reste presque toujours posable : la fin de partie devient un remplissage mécanique, sans plus rien à décomposer.',
                default: false
            }
        ],
        motsClefs: ['tables', 'multiplication'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "À DEUX sur la même tablette, ou CONTRE L'ORDINATEUR. Un nombre de la table de Pythagore tombe — 36 — et celui dont c'est le tour clôture une parcelle de 36 cases : 6 × 6, 4 × 9, 3 × 12, comme il veut, où il veut. Glisse le doigt d'un coin à l'autre : l'aire s'affiche pendant le tracé. Le premier qui ne peut plus poser a perdu. Rien n'est enregistré dans le profil : c'est un duel."
    },
    {
        // LES ANAGRAMMES DU VOCABULAIRE. Rémy : « j'aimerais bien aussi un
        // anagramme de mot mathématique, par exemple RACER est l'anagramme de
        // CARRE. » Les mots cachés font chercher des LETTRES dans une grille ;
        // ici on a déjà toutes les lettres, et c'est le MOT DU COURS qu'on
        // cherche — celui que la définition décrit. Deux exercices voisins,
        // deux travaux différents, un seul lexique.
        id: 'voc-anagrammes',
        // Sur le papier, on écrit le mot dans les cases : personne ne valide,
        // donc on s'engage. Rémy : « tu pourrais faire un pdf ».
        printable: 'anagrammes', printGeneratorId: 'voc.anagrammes-fiche',
        printParams: { nbMots: 8 }, title: 'Anagrammes du Vocabulaire',
        cree: '2026-08-19',
        activityId: 'anagrammes', skills: ['voc.mathematique'],
        // Un mot cherché puis trouvé n'a rien à réviser : ce qui compte est de
        // l'avoir rencontré. Les essais restent au compteur de la séance.
        sansRevision: true,
        params: { theme: ['geometrie', 'angles', 'nombres', 'calcul', 'mesures', 'litteral'], niveauMax: 3, longueurMin: 4, definition: 'toujours', nbQuestions: 8 },
        paramSchema: [
            {
                // LES THÈMES SE COCHENT — remarque 145 : « je peux avoir envie
                // de faire la marche 4 et 6 ». Le menu disait « tout » ou UN
                // chapitre ; les angles et la géométrie ensemble ne se disaient
                // pas. Rien de coché : tout le vocabulaire.
                id: 'theme', type: 'multiselect', label: 'Vocabulaire',
                options: [
                    { value: 'geometrie', label: 'Géométrie' },
                    { value: 'angles', label: 'Le vocabulaire des angles' },
                    { value: 'nombres', label: 'Les nombres' },
                    { value: 'calcul', label: 'Les opérations' },
                    { value: 'mesures', label: 'Grandeurs et mesures' },
                    // « Tout le vocabulaire » l'incluait : tout coché doit dire
                    // la même chose.
                    { value: 'litteral', label: 'Le calcul littéral' }
                ],
                default: ['geometrie', 'angles', 'nombres', 'calcul', 'mesures', 'litteral']
            },
            {
                id: 'definition', type: 'select', label: 'La définition',
                aide: 'Affichée d\'emblée, on reconnaît le mot du cours et on le compose. Différée, '
                    + 'il faut d\'abord chercher dans les lettres : c\'est bien plus difficile.',
                options: [
                    { value: 'toujours', label: 'Donnée tout de suite' },
                    { value: 'apres', label: 'Après un premier essai' },
                    { value: 'jamais', label: 'Jamais — les lettres seules' }
                ],
                default: 'toujours'
            },
            {
                id: 'longueurMin', type: 'select', label: 'Longueur des mots',
                aide: 'Les mots courts se retrouvent en essayant ; à partir de sept lettres, on ne peut plus procéder au hasard — il faut avoir le mot en tête.',
                options: [
                    { value: 4, label: 'À partir de 4 lettres' },
                    { value: 6, label: 'À partir de 6 lettres' },
                    { value: 8, label: 'À partir de 8 lettres — les mots longs' }
                ],
                default: 4
            },
            {
                id: 'niveauMax', type: 'select', label: 'Jusqu\'à quel niveau',
                options: [
                    { value: 1, label: 'Le vocabulaire de base' },
                    { value: 2, label: 'Jusqu\'au cycle 3' },
                    { value: 3, label: 'Tout, collège compris' }
                ],
                default: 3
            },
            {
                // COMBIEN DE MOTS. Rémy : « on devrait pouvoir choisir le
                // nombre de mots ». Le compte n'était réglable que dans le
                // constructeur de parcours, côté professeur : en jeu libre,
                // l'élève subissait le défaut. `nbQuestions` est lu par
                // `launchFreePlay` (games/engine.js), qui s'en sert comme
                // nombre d'étapes de la séance.
                id: 'nbQuestions', type: 'select', label: 'Combien de mots',
                aide: 'Une séance courte tient en cinq mots ; au-delà de quinze, l\'attention retombe avant la fin.',
                options: [
                    { value: 5, label: '5 mots — une séance courte' },
                    { value: 8, label: '8 mots' },
                    { value: 12, label: '12 mots' },
                    { value: 20, label: '20 mots — la série longue' }
                ],
                default: 8
            }
        ],
        motsClefs: ['anagramme', 'vocabulaire', 'lettres', 'mots', 'lexique'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: "Les lettres d'un mot de mathématiques, dans le désordre — RACER, c'est CARRE. Elles y sont TOUTES, et chacune une seule fois : le tas se vide exactement quand le mot est écrit. Lis la définition, puis pose les lettres une à une ; touche une lettre déjà posée pour la reprendre. L'indice découvre le début du mot, jamais une lettre au milieu — on ne saurait pas où la rattacher."
    },
    {
        // LES MOTS CROISÉS. Rémy : « des mots croisés — par exemple sur le
        // vocabulaire d'angle. Il faut que la grille soit optimisée. Ou sur le
        // vocabulaire des opérations. » Une grille où les mots ne se touchent
        // presque pas est une liste de définitions déguisée : on répond dans
        // le désordre et rien n'aide rien. Le générateur fabrique donc une
        // dizaine de grilles et garde la plus SERRÉE — c'est le chaînage qui
        // fait l'exercice.
        // ─────────────────────────────────────────────────────────────────
        // LE JARDIN — Rémy : « j'adore le jeu rows garden qui était souvent sur
        // world of puzzles, on pourrait le faire en français avec des mots de
        // math ».
        //
        // DEUX RESSORTS, ET IL FAUT RÉSISTER À L'ENVIE DE LES ADOUCIR. Une
        // rangée porte DEUX réponses bout à bout et l'on ne dit pas où la
        // première s'arrête ; une fleur se lit dans le sens horaire et l'on ne
        // dit pas par quel pétale. Et les définitions des fleurs sont rangées
        // par COULEUR, mélangées dedans : savoir qu'une définition va sur une
        // fleur claire ne dit pas laquelle. C'est le croisement des deux qui
        // fait tout le jeu.
        //
        // L'ARRIVÉE EST EN MATHS, LE CHEMIN EST EN FRANÇAIS — la règle que la
        // pyramide avait déjà trouvée. Les fleurs sont au centre du dessin et
        // viennent d'abord du lexique de cours ; les rangées acceptent en plus
        // le français courant, sans quoi aucun jardin n'existerait : mesuré,
        // avec le seul vocabulaire de maths, la recherche exhaustive ne trouve
        // AUCUN remplissage, même sur le plus petit jardin possible.
        //
        // UN SEUL JARDIN PAR DÉFAUT : il est long. Trois d'affilée font l'heure.
        // ─────────────────────────────────────────────────────────────────
        id: 'voc-jardin', title: 'Le Jardin',
        cree: '2026-10-05',
        // ── DÉSACTIVÉ, À LA DEMANDE DE RÉMY — 6 octobre 2026 ──────────────
        //
        // RÉMY : « désactive le jardin ».
        //
        // IL L'A DIT APRÈS AVOIR VU L'ÉCRAN, et c'est le seul avis qui compte
        // ici : il venait de signaler que les fleurs n'étaient pas claires —
        // « on ne sait pas où mettre les définitions » — et l'on avait corrigé
        // le jour même (la fleur dit maintenant son départ, son sens et sa
        // définition). Il juge que cela ne suffit pas pour une classe. C'est
        // son métier, pas le mien.
        //
        // `BROUILLON` ET NON `TEST`, parce qu'il a dit « désactive » :
        // `brouillon` le retire à TOUT LE MONDE, lui compris ; `test` l'aurait
        // laissé dans SON catalogue, et il aurait cru que je n'avais rien fait.
        // Pour le ressortir, un mot à changer — et il reste entier : l'exercice,
        // ses dix-huit jardins composés, ses épreuves et son apprentissage sont
        // intacts.
        //
        // ET UNE SÉANCE QUI LE CONTIENDRAIT DÉJÀ CONTINUE DE TOURNER :
        // `getExerciseById` cherche dans le catalogue NON filtré. Le statut
        // décide de ce qu'on PROPOSE, pas de ce qui existe — sans quoi
        // désactiver un exercice casserait les parcours enregistrés.
        status: STATUS.BROUILLON,
        generatorId: 'jeu.jardin', activityId: 'jardin',
        // Une lettre posée dans un jardin ne se révise pas : « case 2,1 » n'est
        // pas une question qu'on peut reposer hors de SON jardin. Comme les
        // mots croisés d'à côté.
        sansRevision: true,
        params: { nbQuestions: 1 },
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME,
                TAGS.NIVEAU.TROISIEME]
        },
        motsClefs: ['jardin', 'rows garden', 'mots', 'vocabulaire', 'hexagone',
            'fleurs', 'rangées', 'croisés', 'lettres'],
        instruction: "Remplis le jardin avec des LETTRES. Chaque RANGÉE se lit de gauche à droite et porte DEUX réponses bout à bout : leurs définitions sont données dans l'ordre, mais on ne te dit pas où la première s'arrête. Chaque FLEUR est la COURONNE des six hexagones blancs qui entourent un hexagone COLORÉ : elle porte un mot de six lettres qui se lit dans le sens des aiguilles d'une montre, et on ne te dit pas par quel pétale il commence. UN HEXAGONE BLANC APPARTIENT SOUVENT À DEUX FLEURS À LA FOIS — c'est ce qui les fait s'entraider : une lettre trouvée pour l'une sert aussitôt à l'autre. L'hexagone coloré, lui, n'entre dans aucun mot de six ; il ne se lit que dans sa rangée. Les définitions des fleurs sont rangées PAR COULEUR et mélangées entre elles : savoir qu'une définition va sur une fleur claire ne dit pas sur laquelle. Commence par les rangées, elles te donneront des lettres ; une fleur à moitié remplie n'a plus souvent qu'une seule façon de se poser. « Vérifier » dit quelles réponses COMPLÈTES sont fausses, trois fois par jardin.",
        apprentissage: {
            intro: "Un jardin se remplit par les rangées, et se termine par les fleurs.",
            regles: [
                {
                    titre: 'Une rangée porte deux réponses',
                    texte: "Les deux définitions sont données dans l'ordre, de gauche à droite. Tu connais le nombre total de cases, pas la coupure : une rangée de sept peut être 3 + 4 ou 4 + 3.",
                    exemple: '<span class="lec-suite"><b>R</b><b>U</b><b>E</b><b>M</b><b>O</b><b>T</b><b>S</b></span>'
                },
                {
                    titre: 'Une fleur tourne dans le sens des aiguilles',
                    texte: "Six hexagones blancs autour d'un hexagone coloré, un mot de six lettres. Le départ n'est pas donné : c'est aux lettres déjà posées par les rangées de le trahir.",
                    exemple: '<span class="lec-suite"><b>D</b><b>R</b><b>O</b><b>I</b><b>T</b><b>E</b></span>'
                },
                {
                    titre: 'Deux fleurs se partagent des pétales',
                    texte: "Les couronnes se chevauchent : un même hexagone blanc sert à DEUX mots de six. Une lettre trouvée pour l'une des deux fleurs est aussitôt donnée à l'autre — c'est là que le jardin se débloque.",
                    exemple: '<span class="lec-suite"><b>E</b><b>?</b><b>?</b></span>'
                },
                {
                    titre: 'Les définitions sont rangées par couleur',
                    texte: "Tu sais qu'une définition va sur une fleur claire, pas laquelle. Il faut croiser avec les rangées pour trancher — c'est là que se fait le travail.",
                    exemple: '<span class="lec-suite"><b>?</b><b>?</b><b>?</b><b>?</b><b>?</b><b>?</b></span>'
                }
            ]
        }
    },
    {
        // ─────────────────────────────────────────────────────────────────
        // LES DINGBATS — Rémy : « j'aimerais bien un jeu de dingbats, idéalement
        // dans le thème mathématique mais dans les réglages on peut avoir le
        // choix. Une centaine serait bien. Classe aussi par niveau. »
        //
        // POURQUOI CE JEU A SA PLACE DANS UN LOGICIEL DE MATHÉMATIQUES. Parce
        // que le vocabulaire de la géométrie est DÉJÀ spatial : « périmètre »
        // veut dire « la mesure autour », « diamètre » « la mesure à travers »,
        // « médiatrice » « celle qui coupe au milieu ». Ce ne sont pas des mots
        // à retenir, ce sont des POSITIONS — et c'est exactement ce qu'un
        // dingbat sait écrire. Un élève qui a vu MÈTRE faire le tour d'un carré
        // ne confondra plus périmètre et aire.
        //
        // CENT NEUF ÉNIGMES, dont 69 de mathématiques et 40 de culture
        // générale, sur quatre niveaux. Le thème se règle, et le défaut est les
        // mathématiques — « idéalement dans le thème mathématique ».
        // ─────────────────────────────────────────────────────────────────
        id: 'voc-dingbats', title: 'Dingbats',
        cree: '2026-10-06',
        generatorId: 'jeu.dingbat', activityId: 'dingbat',
        // LA FICHE PAPIER — Rémy : « Faire le pdf pour … Ding Bats ». C'est le
        // jeu du catalogue qui demandait le moins à l'écran et qui n'avait
        // pourtant aucune feuille : rien n'y est animé, rien ne s'y clique, on
        // REGARDE et l'on dit ce qu'on lit. La mise en page vient de
        // `js/core/dingbatPlan.js`, qui sert aux DEUX rendus.
        printable: 'dingbat',
        colonnesPapier: 2,
        // UNE ÉNIGME NE SE RÉVISE PAS. Une fois qu’on a vu que RACINE dans un
        // carré se lit « racine carrée », on le sait pour toujours : la reposer
        // en révision ne mesure plus rien. Comme les mots croisés et le Jardin,
        // d’à côté.
        sansRevision: true,
        params: {},
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME,
                TAGS.NIVEAU.TROISIEME]
        },
        motsClefs: ['dingbat', 'dingbats', 'rébus', 'énigme', 'vocabulaire', 'mots',
            'devinette', 'expression', 'jeu de mots'],
        instruction: "Un DINGBAT cache une expression dans la FAÇON dont les mots sont posés. Rien n’est dessiné : ce sont des mots, et c’est leur place qui parle. RACINE écrit dans un carré se lit « racine carrée ». Regarde d’abord le MOT, puis ce qui lui arrive : est-il dans une forme, autour d’une forme, répété, retourné, coupé, écarté, au-dessus d’un autre ? Dis-le à voix haute — beaucoup se résolvent par l’oreille. Écris ensuite ce que tu lis : les accents, les articles et les pluriels ne comptent pas, seuls les mots comptent. En mathématiques, la disposition n’est jamais décorative : « périmètre » veut dire la mesure AUTOUR, « diamètre » la mesure À TRAVERS, « médiatrice » celle qui coupe AU MILIEU.",
        apprentissage: {
            intro: 'Un dingbat ne se lit pas, il se regarde.',
            regles: [
                {
                    titre: 'Le mot, puis sa place',
                    texte: 'Lis le mot écrit. Puis demande-toi ce qu’on lui a FAIT : '
                        + 'il est dans une forme, il en fait le tour, il la traverse, '
                        + 'il est répété, retourné, coupé, écarté. C’est cela, la moitié '
                        + 'cachée de la phrase.',
                    exemple: '<span class="dg-apercu">RACINE dans un carré → racine carrée</span>'
                },
                {
                    titre: 'Dis-le à voix haute',
                    texte: 'Beaucoup de dingbats se résolvent par l’oreille et non par '
                        + 'l’œil : POUR écrit sur CENT se lit « pour cent ».',
                    exemple: '<span class="dg-apercu">POUR sur CENT → pourcentage</span>'
                },
                {
                    titre: 'En maths, la place EST le sens',
                    texte: 'MÈTRE autour d’un carré, c’est le périmètre ; MÈTRE à travers '
                        + 'un cercle, c’est le diamètre. Les mots de la géométrie disent '
                        + 'où l’on mesure — c’est pour cela qu’on ne doit pas les '
                        + 'confondre.',
                    exemple: '<span class="dg-apercu">MÈTRE autour → périmètre · MÈTRE à travers → diamètre</span>'
                }
            ]
        }
    },
    {
        id: 'voc-mots-croises',
        // Une grille de mots croisés EST un objet de papier ; l'écran n'en est
        // qu'une transcription. Rémy : « on pourrait avoir un pdf ».
        printable: 'motscroises', printGeneratorId: 'voc.mots-croises-fiche',
        printParams: { nbMots: 10, niveauMax: 3, lettresDonnees: 0 }, title: 'Mots Croisés Mathématiques',
        cree: '2026-08-19',
        activityId: 'mots-croises', skills: ['voc.mathematique'],
        sansRevision: true,
        params: { theme: ['angles'], niveauMax: 3, nbMots: 10 },
        paramSchema: [
            {
                // LES THÈMES SE COCHENT — remarque 145 : « je peux avoir envie
                // de faire la marche 4 et 6 ». Le menu disait « tout » ou UN
                // chapitre ; les angles et la géométrie ensemble ne se disaient
                // pas. Rien de coché : tout le vocabulaire.
                id: 'theme', type: 'multiselect', label: 'Vocabulaire',
                aide: 'Une grille sur UN chapitre vaut mieux qu\'une grille sur tout : les mots se ressemblent, se croisent mieux, et la révision porte sur une leçon précise.',
                options: [
                    { value: 'angles', label: 'Le vocabulaire des angles' },
                    { value: 'calcul', label: 'Les opérations' },
                    { value: 'geometrie', label: 'Géométrie' },
                    { value: 'nombres', label: 'Les nombres' },
                    { value: 'mesures', label: 'Grandeurs et mesures' },
                    { value: 'litteral', label: 'Le calcul littéral' }
                ],
                default: ['angles']
            },
            {
                id: 'nbMots', type: 'select', label: 'Nombre de mots',
                aide: 'Plus il y a de mots, plus la grille est grande — et plus elle se croise. Six mots tiennent sur un téléphone ; quatorze demandent une tablette.',
                options: [
                    { value: 6, label: '6 mots — grille courte' },
                    { value: 10, label: '10 mots' },
                    { value: 14, label: '14 mots — grille de journal' }
                ],
                default: 10
            },
            {
                id: 'niveauMax', type: 'select', label: 'Jusqu\'à quel niveau',
                options: [
                    { value: 1, label: 'Le vocabulaire de base' },
                    { value: 2, label: 'Jusqu\'au cycle 3' },
                    { value: 3, label: 'Tout, collège compris' }
                ],
                default: 3
            }
        ],
        motsClefs: ['mots croisés', 'vocabulaire', 'définitions', 'grille', 'lexique', 'angles'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: "Une grille de mots croisés dont toutes les définitions portent sur le même chapitre. Touche une case pour viser le mot qui passe par elle ; touche-la une seconde fois pour passer à l'autre sens. Les lettres se tapent sur le pavé du bas — une case fait une lettre, et le clavier de la tablette recouvrirait la grille. On ne répond pas dans l'ordre des numéros : on commence par le mot dont on est sûr, et chaque lettre posée en donne d'autres aux mots qui le croisent. « Vérifier » ne montre que les lettres FAUSSES."
    },
    {
        // LE TASUKO. Rémy : « Fais un tasuko » — un jeu qui « mélange des
        // mécaniques de Sudoku, de recherche de mots et de calcul de sommes ».
        //
        // J'AVAIS COMPRIS DE TRAVERS, ET SA CAPTURE DU VRAI JEU L'A PROUVÉ. Je
        // lisais « les additions de deux nombres » comme des additions écrites
        // sur trois cases — deux termes et leur résultat. Non : les pièces sont
        // des DOMINOS de deux cases, et ce qui les rend justes n'est pas écrit
        // dans la grille — ce sont leurs SOMMES qui doivent faire 1, 2, 3, …
        // jusqu'à n, chacune une seule fois. La démonstration tient en une
        // ligne : sur sa capture, le total des seize chiffres valait 36,
        // c'est-à-dire exactement 1+2+⋯+8. Voir js/core/tasuko.js.
        //
        // ET C'EST LE SUDOKU QUI APPARAÎT LÀ. Le joueur ne cherche plus « une
        // addition qui marche » — il en verrait trente — il cherche OÙ CASER
        // UNE SOMME DONNÉE. Deux lectures se répondent, exactement comme le
        // chiffre-dans-la-case et la case-pour-le-chiffre d'un sudoku : « ce
        // 4-là n'a plus qu'un voisin possible » et « le 7 ne peut se faire qu'à
        // cet endroit ».
        id: 'log-tasuko',
        jeu: false, title: 'Tasuko',
        colonnesPapier: 4,
        cree: '2026-08-25',
        activityId: 'tasuko', skills: ['num.logique.tasuko'],
        sansRevision: true,
        printable: 'tasuko', printGeneratorId: 'log.tasuko-fiche',
        printParams: { taille: 'moyenne' },
        params: { taille: 'moyenne' },
        paramSchema: [
            {
                id: 'taille', type: 'select', label: 'Taille de la grille',
                aide: 'La difficulté vient du nombre de pièges — des paires justes qui volent un '
                    + 'chiffre à une autre —, pas des calculs. Plus la grille est grande, plus il y '
                    + 'en a.',
                options: [
                    { value: 'petite', label: '4 × 3 — six sommes, pour découvrir' },
                    { value: 'moyenne', label: '4 × 4 — huit sommes, la grille du vrai jeu' },
                    { value: 'grande', label: '6 × 4 — douze sommes' },
                    { value: 'geante', label: '6 × 6 — dix-huit sommes' }
                ],
                default: 'moyenne'
            }
        ],
        motsClefs: ['tasuko', 'sommes', 'paires', 'dominos', 'additions', 'grille',
            'découpage', 'logique', 'calcul mental', 'pavage', 'sudoku'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Relie les cases VOISINES deux par deux — côte à côte ou l'une sur l'autre, jamais en diagonale. Les sommes obtenues doivent faire 1, 2, 3… jusqu'au bout : sur une grille de seize cases, ce sont huit paires et les sommes de 1 à 8, chacune une seule fois. Et TOUS les chiffres doivent servir. Touche une case, puis sa voisine ; touche une paire déjà tracée pour l'effacer. NE CHERCHE PAS UNE ADDITION QUI TOMBE JUSTE — il y en a partout — pars de la liste des sommes qui restent et demande-toi où celle-ci peut bien tenir. C'est le raisonnement du sudoku, dans les deux sens : « le 7, il ne peut se faire qu'ici » et « ce 4-là n'a plus qu'un seul voisin possible ». Une paire juste peut être au mauvais endroit — elle vole un chiffre, ou refait une somme déjà employée — et le jeu te le dira en rouge plutôt que de la refuser. « Un indice » te montre laquelle des deux lectures conclut."
    },
    {
        // LA PYRAMIDE DE NOMBRES — la jumelle arithmétique de la pyramide de
        // mots, et le second des « deux jeux dans ces styles ».
        //
        // UNE SEULE RÈGLE, LUE DANS LES DEUX SENS, et c'est tout l'exercice :
        // vers le haut on additionne, vers le bas on SOUSTRAIT. L'élève qui n'a
        // jamais fait que des additions bute à la première case creuse du bas ;
        // celui qui a compris que soustraire, c'est chercher ce qui manque, la
        // remplit sans hésiter. C'est la leçon des « nombres à trous », posée
        // sur un objet qu'on a envie de finir.
        id: 'calc-pyramide-nombres',
        jeu: false, title: 'La Pyramide des Nombres',
        cree: '2026-08-25',
        activityId: 'pyramide-nombres', skills: ['num.pyramide-additive'],
        sansRevision: true,
        printable: 'pyramideNombres', printGeneratorId: 'calc.pyramide-nombres-fiche',
        printParams: { taille: 'moyenne', difficulte: 'melange' },
        params: { taille: 'moyenne', difficulte: 'melange' },
        paramSchema: [
            {
                id: 'taille', type: 'select', label: 'Hauteur de la pyramide',
                aide: 'Plus la pyramide est haute, plus une erreur du bas se paie cher en haut. Les '
                    + 'nombres de la base sont donc plus petits quand on monte.',
                options: [
                    { value: 'petite', label: '4 étages — pour découvrir' },
                    { value: 'moyenne', label: '5 étages' },
                    { value: 'grande', label: '6 étages — le sommet passe 100' }
                ],
                default: 'moyenne'
            },
            {
                id: 'difficulte', type: 'select', label: 'Où sont les trous',
                aide: 'Base donnée, on ne fait qu\'additionner. Trous dans la base, il faut '
                    + 'soustraire pour redescendre. C\'est ce réglage qui change la nature de '
                    + 'l\'exercice.',
                options: [
                    { value: 'addition', label: 'La base est donnée — on ne fait qu\'additionner' },
                    { value: 'melange', label: 'Des trous partout — il faut aussi soustraire' },
                    { value: 'soustraction', label: 'Surtout le haut — beaucoup de soustractions' }
                ],
                default: 'melange'
            }
        ],
        motsClefs: ['pyramide', 'addition', 'soustraction', 'somme', 'calcul mental',
            'nombres à trous', 'triangle', 'additive'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Chaque case est la SOMME DES DEUX DU DESSOUS. Touche une case, tape le nombre. La règle se lit dans les deux sens, et c'est là tout l'exercice : vers le HAUT on additionne — 7 et 5 donnent 12 —, vers le BAS on SOUSTRAIT — si le dessus vaut 12 et l'une des deux du dessous 7, l'autre vaut 12 − 7. Ne remplis pas la pyramide dans l'ordre : cherche un petit TRIANGLE où deux cases sur trois sont déjà là, et complète la troisième. Il y en a toujours un, et chaque case remplie en ouvre d'autres. Une vérification qui vaut la peine : plus on monte, plus les nombres grossissent — une case plus petite que l'une des deux du dessous est forcément fausse. « Un indice » ne remplit rien : il te montre le triangle et écrit le calcul."
    },
    {
        // LE MASTERMIND. Rémy : « Et un master mind ».
        //
        // UN JEU QUI NE SE JOUE PAS SEUL, et c'est justement ce que l'écran
        // apporte : l'adversaire. Quelqu'un doit cacher un code et compter sans
        // se tromper — et c'est le COMPTE qui est difficile, pas le code.
        //
        // SUR LE PAPIER, ON IMPRIME LA PARTIE DÉJÀ JOUÉE et l'on demande le
        // code. Le jeu devient un exercice de logique pure — et il y gagne : à
        // l'écran on s'en tire en tâtonnant, sur la feuille il faut raisonner,
        // parce qu'il n'y a plus d'essai à dépenser.
        id: 'log-mastermind', title: 'Mastermind',
        cree: '2026-08-25',
        activityId: 'mastermind', skills: ['num.logique.mastermind'],
        sansRevision: true,
        printable: 'mastermind', printGeneratorId: 'log.mastermind-fiche',
        printParams: { format: 'moyen', repetitions: true },
        params: { format: 'moyen', repetitions: true },
        paramSchema: [
            {
                id: 'format', type: 'select', label: 'Taille du code',
                aide: 'C\'est la palette qui fait la difficulté, pas le nombre de cases : quatre '
                    + 'cases et quatre couleurs font 256 codes, quatre cases et six couleurs en '
                    + 'font 1 296.',
                options: [
                    { value: 'facile', label: '4 cases, 4 couleurs — pour découvrir' },
                    { value: 'moyen', label: '4 cases, 6 couleurs — le jeu classique' },
                    { value: 'difficile', label: '5 cases, 8 couleurs — le vrai casse-tête' }
                ],
                default: 'moyen'
            },
            {
                id: 'repetitions', type: 'boolean', label: 'Une couleur peut se répéter',
                aide: 'Sans répétition, le jeu est nettement plus facile. Avec, une couleur vue '
                    + 'deux fois dans la proposition mais une seule dans le code ne compte qu\'une '
                    + 'fois.',
                default: true
            }
        ],
        motsClefs: ['mastermind', 'code', 'couleurs', 'déduction', 'logique', 'éliminer',
            'bien placés', 'mal placés', 'jetons'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: "Un code de couleurs est caché. Compose une proposition en touchant les pastilles du bas, puis « Proposer ». On te répond par deux nombres : combien de jetons sont de la bonne couleur À LA BONNE PLACE, et combien sont de la bonne couleur MAIS AILLEURS. On ne devine pas un code, on l'ÉLIMINE : le premier essai ne sert pas à trouver mais à savoir — deux couleurs seulement, et tu sauras déjà combien il y en a de chacune. Ensuite, le total « bien placés + mal placés » ne parle QUE des couleurs : s'il vaut 2, il y a exactement deux jetons de ces couleurs-là dans le code, où qu'ils soient. Une réponse à zéro est la plus précieuse : elle raye d'un coup toutes les couleurs de la ligne. « Un indice » ne donne jamais une couleur au hasard — il montre une case déjà DÉMONTRÉE par tes essais précédents."
    },
    {
        // LA PYRAMIDE. Rémy, avec la page de son « Coin des jeux
        // mathématiques » : « Deux jeux dans ces styles. » Celui-ci en est un —
        // « à chaque ligne, tu rajoutes une lettre pour faire un nouveau mot »,
        // et surtout « les lettres PEUVENT ÊTRE MÉLANGÉES ».
        //
        // C'EST CETTE DERNIÈRE PHRASE QUI EN FAIT DES MATHÉMATIQUES. Sans elle,
        // on colle une lettre au bout du mot précédent et trois essais
        // suffisent. Avec elle, il faut reconnaître un ENSEMBLE de lettres sous
        // un ordre nouveau — CODE, CORDE, DECORS —, c'est-à-dire penser
        // arrangement : le dénombrement qu'on retrouvera en troisième.
        id: 'voc-pyramide', title: 'La Pyramide des Mots',
        cree: '2026-08-25',
        activityId: 'pyramide', skills: ['voc.anagramme'],
        sansRevision: true,
        printable: 'pyramide', printGeneratorId: 'voc.pyramide-fiche',
        printParams: { hauteur: 6, difficulte: 'moyen' },
        params: { hauteur: 6, difficulte: 'moyen' },
        paramSchema: [
            {
                id: 'hauteur', type: 'select', label: 'Hauteur de la pyramide',
                aide: 'Ce n\'est pas la hauteur qui fait la difficulté, c\'est le nombre de lignes À TROUVER : une pyramide de sept lignes dont quatre sont écrites est plus facile qu\'une de quatre lignes toute vide.',
                options: [
                    { value: 4, label: '4 lignes — pour découvrir' },
                    { value: 5, label: '5 lignes' },
                    { value: 6, label: '6 lignes — comme dans la revue' },
                    { value: 7, label: '7 lignes — la grande' }
                ],
                default: 6
            },
            {
                id: 'difficulte', type: 'select', label: 'Lignes déjà écrites',
                aide: 'Les lignes données sont toujours les premières : chaque mot se cherche à '
                    + 'partir du précédent, et un trou au milieu couperait la chaîne.',
                options: [
                    { value: 'facile', label: 'Facile — la moitié est écrite' },
                    { value: 'moyen', label: 'Moyen — les deux premières lignes' },
                    { value: 'difficile', label: 'Difficile — le sommet seul' }
                ],
                default: 'moyen'
            }
        ],
        motsClefs: ['pyramide', 'mots', 'anagramme', 'lettres', 'vocabulaire', 'escalier',
            'définitions', 'arrangement', 'jeu de lettres'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: "À chaque ligne, une lettre de plus : le mot du dessous reprend TOUTES les lettres du dessus, plus une — mais pas forcément dans le même ordre. La définition de gauche dit lequel. Touche une ligne pour y écrire, puis tape les lettres. Le vrai geste du jeu est celui-ci : n'essaie pas de coller une lettre au bout du mot précédent. Écris ses lettres EN DÉSORDRE — le jeu te les montre déjà mélangées sous la pyramide —, ajoute la nouvelle, et cherche l'arrangement qui colle à la définition. « Un indice » ne donne pas le mot : il donne la lettre qui arrive, et c'est presque toujours assez."
    },
    {
        // LE MOT CODÉ. Rémy : « fais-moi aussi le jeu (par thématique ou
        // mélange) du jeu que je t'ai montré avec les lettres et les chiffres ».
        // C'est celui qu'il fabrique à la main pour ses fiches : chaque lettre
        // remplacée par un numéro, le même partout, et un alphabet à
        // reconstituer.
        //
        // CE N'EST PAS UN MOTS CROISÉS SANS DÉFINITIONS. On n'y cherche pas un
        // mot mais un ALPHABET, et une lettre trouvée se pose d'un coup dans
        // toute la grille : c'est ce ricochet qui fait le jeu, et c'est pour
        // cela que l'état est un dictionnaire numéro → lettre, pas des cases.
        id: 'voc-mot-code', title: 'Le Mot Codé',
        colonnesPapier: 2,
        cree: '2026-08-25',
        activityId: 'mot-code', skills: ['voc.mathematique'],
        sansRevision: true,
        printable: 'motcode', printGeneratorId: 'voc.mot-code-fiche',
        printParams: { taille: 'moyenne', niveauMax: 3 },
        params: { theme: ['litteral'], niveauMax: 3, taille: 'moyenne', aide: 'normale' },
        paramSchema: [
            {
                // LES THÈMES SE COCHENT — remarque 145 : « je peux avoir envie
                // de faire la marche 4 et 6 ». Le menu disait « tout » ou UN
                // chapitre ; les angles et la géométrie ensemble ne se disaient
                // pas. Rien de coché : tout le vocabulaire.
                id: 'theme', type: 'multiselect', label: 'Vocabulaire',
                aide: 'Sur un seul chapitre, l\'élève reconnaît le mot par le sens autant que par la '
                    + 'déduction. Mélangé, il ne reste que la déduction — c\'est plus dur.',
                options: [
                    { value: 'litteral', label: 'Le calcul littéral' },
                    { value: 'angles', label: 'Le vocabulaire des angles' },
                    { value: 'calcul', label: 'Les opérations' },
                    { value: 'geometrie', label: 'Géométrie' },
                    { value: 'nombres', label: 'Les nombres' },
                    { value: 'mesures', label: 'Grandeurs et mesures' }
                ],
                default: ['litteral']
            },
            {
                // PAS UNE ÉCHELLE : C'EST UNE TAILLE. Une grille est petite,
                // moyenne ou grande ; elle ne peut pas être « petite et
                // grande », et il n'y a pas de progression à composer. Le
                // drapeau `echelle` annonce des barreaux qu'on gravit — il a
                // été posé ici comme s'il voulait dire « réglage qui change la
                // difficulté », ce qu'il ne veut pas dire.
                id: 'taille', type: 'select', label: 'Taille de la grille',
                aide: 'La grille est un ANNEAU : un cadre de bandes, le centre laissé vide. Ce qu\'on règle, c\'est le nombre de bandes par côté — donc le nombre de mots, et la largeur de l\'alphabet à retrouver.',
                options: [
                    { value: 'petite', label: 'Petite — 8 mots', court: 'Petite' },
                    { value: 'moyenne', label: 'Moyenne — 12 mots', court: 'Moyenne' },
                    { value: 'grande', label: 'Grande — 16 mots', court: 'Grande' }
                ],
                default: 'moyenne'
            },
            {
                // NI CELUI-CI, pour la même raison : une part d'alphabet
                // donnée d'avance, et une seule à la fois.
                id: 'aide', type: 'select', label: 'Lettres offertes',
                aide: 'La part de l\'alphabet donnée d\'avance pour démarrer. Les lettres les plus '
                    + 'fréquentes remplissent beaucoup de cases : une part modeste suffit.',
                options: [
                    { value: 'large', label: 'Généreuse — on démarre vite', court: 'Généreuse' },
                    { value: 'normale', label: 'Une amorce', court: 'Amorce' },
                    { value: 'mince', label: 'Le strict minimum', court: 'Minimum' }
                ],
                default: 'normale'
            },
            {
                id: 'niveauMax', type: 'select', label: 'Jusqu\'à quel niveau', echelle: true,
                options: [
                    { value: 1, label: 'Le vocabulaire de base' },
                    { value: 2, label: 'Jusqu\'au cycle 3' },
                    { value: 3, label: 'Tout, collège compris' }
                ],
                default: 3
            },
        ],
        motsClefs: ['mot codé', 'codeword', 'code', 'lettres', 'chiffres', 'vocabulaire',
            'grille', 'lexique', 'déduction'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: "Chaque lettre de la grille est remplacée par un numéro, le MÊME partout : le 14 est toujours la même lettre. Les mots se lisent en anneau autour du cadre — une flèche marque le début de chacun et le sens dans lequel il se lit. LA CLÉ, sous la grille, COMMENCE PAR UN MOT : ses lettres sont déjà posées partout où leur numéro reparaît, et c'est de là qu'on part. Une lettre qui ne paraît qu'une seule fois dans toute la grille est écrite en clair, sans numéro : elle ne se devinerait pas. Touche un numéro — dans la grille ou dans la clé —, puis la lettre que tu crois qu'il cache : elle se pose d'un coup dans toutes les cases qui portent ce numéro. Deux numéros différents ne peuvent jamais cacher la même lettre : les lettres déjà employées s'estompent sur le clavier. « Vérifier » ne montre que les numéros FAUX."
    },
    {
        // LE CHASSEUR DE DIVISEURS. Rémy : « je pense à un jeu un peu futuriste
        // pour travailler la décomposition et la divisibilité, où il y a des
        // nombres qui arrivent et on peut tirer des diviseurs dessus. Exemple
        // 30 : on peut tirer 6, du coup ça se transforme en 5, et on ne peut
        // capturer que les nombres premiers. »
        //
        // C'est la décomposition en facteurs premiers jouée à l'envers : on ne
        // l'écrit pas, on la FAIT — et le bilan de fin de partie la réécrit
        // comme au tableau, à côté du chemin réellement pris.
        id: 'calc-diviseurs',
        jeu: false, title: 'Le Chasseur de Diviseurs',
        cree: '2026-08-19',
        activityId: 'diviseurs', skills: ['num.arith.decomposition'],
        params: { niveau: ['facile'], boucliers: 3 },
        paramSchema: [
            {
                // EN CASES — remarque 160 : chaque cible se tire parmi les
                // facteurs cochés.
                id: 'niveau', type: 'multiselect', label: 'Les facteurs en jeu',
                aide: 'Au premier niveau, les critères de divisibilité par 2, 3 et 5 suffisent. Au '
                    + 'dernier, il faut chercher un facteur 7, 11 ou 13 en essayant.',
                options: Object.entries({
                    facile: 'Les tables — facteurs 2, 3 et 5',
                    moyen: 'Jusqu\'à 7 — les critères ne suffisent plus',
                    difficile: 'Jusqu\'à 13 — il faut chercher'
                }).map(([value, label]) => ({ value, label })),
                default: ['facile']
            },
            {
                id: 'boucliers', type: 'select', label: 'Boucliers',
                aide: 'Un tir qui ne divise pas coûte un bouclier — sans quoi la stratégie gagnante serait de tirer 2, puis 3, puis 4, jusqu\'à ce que ça passe, et le jeu n\'enseignerait plus la divisibilité mais la patience.',
                options: [
                    { value: 3, label: '3 — la partie va vite' },
                    { value: 5, label: '5' },
                    { value: 8, label: '8 — on a le droit de chercher' }
                ],
                default: 3
            }
        ],
        motsClefs: ['diviseurs', 'décomposition', 'facteurs premiers', 'divisibilité', 'premiers', 'arcade'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: "Des nombres descendent. On ne les détruit pas : on les CASSE. Compose un diviseur au pavé, appuie sur FEU, et le nombre se divise — tire 6 sur 30, il devient 5. Un nombre PREMIER s'allume en jaune : lui seul se capture, en tirant son propre nombre dessus. Un tir qui ne divise pas coûte un bouclier, et le message dit toujours ce qui reste : « 7 ne divise pas 30, il reste 2 ». À la fin, l'écran réécrit tout ce que tu as cassé — c'est la décomposition en facteurs premiers."
    },
    {
        // LA PIPOPIPETTE. Rémy : « j'aimerai bien le jeu pipopipette ». Le jeu
        // d'Édouard Lucas (1889) — et un vrai problème de PARITÉ : passé la
        // moitié de la partie, le plateau se découpe en chaînes de carrés, et
        // celui qui doit en ouvrir une la donne tout entière. Le « double
        // croix » — laisser deux carrés au lieu d'en prendre quatre, pour
        // garder la main — est souvent la première fois qu'un enfant renonce à
        // un gain immédiat par calcul.
        id: 'logi-pipopipette', title: 'La Pipopipette',
        // LE PDF DU JEU — Rémy : « on pourrait faire le pdf ». La pipopipette
        // est née sur du papier (Édouard Lucas, 1889) : la feuille lui rend son
        // support, et c'est le jeu qu'on donne en fin d'heure ou à emporter.
        printable: 'pipopipette', printGeneratorId: 'jeux.plateaux-fiche',
        printParams: { jeu: 'pipopipette', colonnes: 5, rangees: 4 },
        cree: '2026-08-19',
        activityId: 'pipopipette', horsProgression: true, sansRevision: true,
        params: { mode: 'ia', niveau: 'moyen', taille: 'moyen' },
        paramSchema: [
            {
                id: 'mode', type: 'select', label: 'Ce qu\'on fait',
                options: [
                    { value: 'ia', label: 'Une partie contre l\'ordinateur' },
                    { value: 'deux', label: 'Une partie à deux sur le même écran' }
                ],
                default: 'ia'
            },
            {
                id: 'niveau', type: 'select', label: 'Niveau de l\'ordinateur',
                aide: 'Deux réglages en un : jusqu\'où l\'ordinateur calcule, et sa part de coups joués au hasard — c\'est elle qui le rend battable.',
                options: [
                    { value: 'facile', label: 'Débutant — il se trompe souvent' },
                    { value: 'moyen', label: 'Moyen' },
                    { value: 'fort', label: 'Fort — il ne se trompe plus' }
                ],
                default: 'moyen'
            },
            {
                id: 'taille', type: 'select', label: 'Taille du plateau',
                aide: 'Un petit plateau se finit en cinq minutes et laisse déjà voir les chaînes ; le grand est une vraie partie.',
                options: [
                    { value: 'petit', label: '3 × 3 carrés — partie rapide' },
                    { value: 'moyen', label: '5 × 4 carrés' },
                    { value: 'grand', label: '7 × 6 carrés — partie longue' }
                ],
                default: 'moyen'
            }
        ],
        motsClefs: ['pipopipette', 'petits carrés', 'lucas', 'parité', 'deux joueurs'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Trace un trait entre deux points voisins. Celui qui pose le QUATRIÈME côté d'un carré le marque à son nom — et il REJOUE. Tout le jeu est là : poser le troisième côté d'un carré l'offre à l'adversaire, et comme il rejoue, il prend toute la file derrière. En fin de partie, il ne reste que des chaînes, et celui qui doit en ouvrir une la donne entièrement : on compte donc les chaînes avant de poser."
    },
    {
        // LE PUISSANCE 4. « Et aussi le puissance 4. » Le jeton TOMBE : on ne
        // choisit pas la case, on choisit la colonne — et poser sous une case
        // gagnante la donne à l'adversaire.
        id: 'logi-puissance4',
        colonnesPapier: 3,
        // Un plateau vide à imprimer : deux élèves, deux crayons de couleur.
        printable: 'puissance4', printGeneratorId: 'jeux.plateaux-fiche',
        printParams: { jeu: 'puissance4', colonnes: 7, rangees: 6 }, title: 'Puissance 4',
        cree: '2026-08-19',
        activityId: 'puissance4', horsProgression: true, sansRevision: true,
        params: { mode: 'ia', niveau: 'moyen' },
        paramSchema: [
            {
                id: 'mode', type: 'select', label: 'Ce qu\'on fait',
                options: [
                    { value: 'ia', label: 'Une partie contre l\'ordinateur' },
                    { value: 'deux', label: 'Une partie à deux sur le même écran' }
                ],
                default: 'ia'
            },
            {
                id: 'niveau', type: 'select', label: 'Niveau de l\'ordinateur',
                aide: 'Deux réglages en un : jusqu\'où l\'ordinateur calcule, et sa part de coups joués au hasard — c\'est elle qui le rend battable.',
                options: [
                    { value: 'facile', label: 'Débutant — il se trompe souvent' },
                    { value: 'moyen', label: 'Moyen' },
                    { value: 'fort', label: 'Fort — il ne se trompe plus' }
                ],
                default: 'moyen'
            }
        ],
        motsClefs: ['puissance 4', 'aligner', 'quatre', 'deux joueurs', 'connect'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Touche une colonne : ton jeton tombe au fond. Le premier qui en aligne QUATRE gagne — en ligne, en colonne ou en diagonale. Ce qui rend le jeu difficile est la gravité : on ne choisit pas la case, et poser un jeton sous une case gagnante la donne à l'adversaire. Le centre vaut plus que les bords, parce que c'est par là que passent le plus d'alignements possibles."
    },
    {
        // LE SIM. « Et le sim. » Un jeu qu'on ne gagne pas, qu'on ÉVITE de
        // perdre — et surtout une illustration jouable du théorème de Ramsey :
        // R(3,3) = 6, donc sur les quinze arêtes d'un hexagone complet
        // coloriées de deux couleurs, un triangle monochrome est INÉVITABLE.
        // Le match nul n'existe pas, et c'est démontrable.
        id: 'logi-sim',
        colonnesPapier: 3,
        printable: 'sim', printGeneratorId: 'jeux.plateaux-fiche',
        printParams: { jeu: 'sim' }, title: 'Le Sim',
        cree: '2026-08-19',
        activityId: 'sim', horsProgression: true, sansRevision: true,
        params: { mode: 'ia', niveau: 'moyen' },
        paramSchema: [
            {
                id: 'mode', type: 'select', label: 'Ce qu\'on fait',
                options: [
                    { value: 'ia', label: 'Une partie contre l\'ordinateur' },
                    { value: 'deux', label: 'Une partie à deux sur le même écran' }
                ],
                default: 'ia'
            },
            {
                id: 'niveau', type: 'select', label: 'Niveau de l\'ordinateur',
                aide: 'Deux réglages en un : jusqu\'où l\'ordinateur calcule, et sa part de coups joués au hasard — c\'est elle qui le rend battable.',
                options: [
                    { value: 'facile', label: 'Débutant — il se trompe souvent' },
                    { value: 'moyen', label: 'Moyen' },
                    { value: 'fort', label: 'Fort — il ne se trompe plus' }
                ],
                default: 'moyen'
            }
        ],
        motsClefs: ['sim', 'triangle', 'ramsey', 'graphe', 'deux joueurs', 'hexagone'],
        tags: { chemin: [TAGS.DOMAINE.GEOMETRIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME] },
        instruction: "Six points, et les quinze segments qui les relient tous. Chacun son tour, on colorie un segment de SA couleur — et celui qui forme le premier un triangle de sa propre couleur A PERDU. On ne cherche donc pas à construire, on cherche à ne pas construire, ce qui est déroutant. Et l'on ne peut pas y couper indéfiniment : sur quinze segments de deux couleurs, un triangle d'une seule couleur est inévitable. C'est un théorème (Ramsey, R(3,3) = 6), et il se vérifie à la main."
    },
    {
        id: 'voc-mots-caches', title: 'Mots Cachés Mathématiques',
        colonnesPapier: 2,
        cree: '2026-08-10',
        activityId: 'motscaches', skills: ['voc.mathematique'],
        // SUR LE PAPIER, PERSONNE NE VALIDE : il faut entourer, donc être sûr.
        // Et la fiche sait faire ce que l'écran ne fait pas — ne donner que les
        // DÉFINITIONS, et laisser retrouver le mot du cours avant de le
        // chercher dans la grille.
        printable: 'motscaches', printGeneratorId: 'voc.mots-caches-fiche',
        printParams: { taille: 12, nbMots: 10, indices: 'mots', diagonales: true },
        // Les erreurs n'ont rien à réviser ici : un tracé raté est un essai, pas
        // une faute, et le jeu n'en enregistre aucun.
        sansRevision: true,
        params: { theme: ['geometrie', 'angles', 'nombres', 'calcul', 'mesures', 'litteral'], taille: 12, nbMots: 10, diagonales: true, envers: false },
        paramSchema: [
            {
                // LES THÈMES SE COCHENT — remarque 145 : « je peux avoir envie
                // de faire la marche 4 et 6 ». Le menu disait « tout » ou UN
                // chapitre ; les angles et la géométrie ensemble ne se disaient
                // pas. Rien de coché : tout le vocabulaire.
                id: 'theme', type: 'multiselect', label: 'Vocabulaire',
                options: [
                    { value: 'geometrie', label: 'Géométrie' },
                    { value: 'angles', label: 'Le vocabulaire des angles' },
                    { value: 'nombres', label: 'Les nombres' },
                    { value: 'calcul', label: 'Les opérations' },
                    { value: 'mesures', label: 'Grandeurs et mesures' },
                    // « Tout le vocabulaire » l'incluait : tout coché doit dire
                    // la même chose.
                    { value: 'litteral', label: 'Le calcul littéral' }
                ],
                default: ['geometrie', 'angles', 'nombres', 'calcul', 'mesures', 'litteral']
            },
            {
                id: 'taille', type: 'select', label: 'Taille de la grille',
                options: [
                    { value: 10, label: '10 × 10' },
                    { value: 12, label: '12 × 12' },
                    { value: 14, label: '14 × 14' },
                    { value: 16, label: '16 × 16 — pour les mots longs' }
                ],
                default: 12
            },
            {
                id: 'nbMots', type: 'select', label: 'Nombre de mots',
                options: [
                    { value: 6, label: '6 mots' },
                    { value: 10, label: '10 mots' },
                    { value: 14, label: '14 mots' }
                ],
                default: 10
            },
            {
                id: 'diagonales', type: 'checkbox', label: 'Mots en diagonale',
                aide: 'Sans les diagonales, la grille se lit uniquement en lignes et en colonnes — nettement plus facile.',
                default: true
            },
            {
                id: 'envers', type: 'checkbox', label: 'Mots écrits à l\'envers',
                aide: 'De droite à gauche et de bas en haut : à réserver aux élèves qui trouvent la grille trop rapide.',
                default: false
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Glisse ton doigt de la première à la dernière lettre pour tracer un mot. Chaque mot trouvé affiche SA DÉFINITION : c'est le vocabulaire que ton cours emploie sans toujours l'expliquer. Le bouton 💡 fait l'inverse — il donne la définition, à toi de retrouver le mot."
    },
    {
        id: 'calc-chantier',
        jeu: false, title: 'Le Chantier des Blocs',
        cree: '2026-08-10',
        activityId: 'chantier', skills: ['num.mult.table.*'],
        params: { depart: 'ch1' },
        paramSchema: [
            {
                id: 'depart', type: 'select', label: 'Commencer au niveau',
                aide: 'Les niveaux s\'enchaînent tout seuls, du plus court au plus long ; ce réglage sert à reprendre plus loin ou à montrer directement un niveau à deux résultats identiques.',
                // La liste se CONSTRUIT depuis les niveaux, et chaque ligne
                // porte sa longueur de solution : cent titres dans un menu
                // déroulant ne se choisissent pas sans savoir lequel demande
                // trois poussées et lequel en demande douze. Recopiée à la
                // main, la liste avait déjà divergé une fois.
                options: NIVEAUX_CHANTIER.map((n, i) => ({ value: n.id, label: `${i + 1} · ${n.titre} — ${n.coups} coup${n.coups > 1 ? 's' : ''}` })),
                default: 'ch1'
            }
        ],
        motsClefs: ['tables', 'multiplication'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Chaque bloc porte une multiplication, chaque dalle creuse porte un résultat. Un bloc poussé GLISSE jusqu'au premier obstacle : s'il s'arrête sur la dalle qui porte son résultat, il se pose — et devient lui-même un mur. Touche un bloc, puis la case d'arrivée (ou balaye du doigt). Sur les derniers niveaux, deux blocs valent la même chose : le calcul ne suffit plus, il faut choisir lequel va où."
    },
    {
        // Trois jeux de plateau, un seul moteur d'affichage (games/plateau.js)
        // et une seule IA (core/ia.js). Les règles, testées sans navigateur,
        // vivent chacune dans leur module — les échecs validés au perft.
        //
        // HORS PROGRESSION, ET ASSUMÉ. Othello, les Dames et les Échecs
        // n'entraînent aucune notion du programme : ce sont des jeux de la
        // réserve, ceux qu'on donne en récompense ou en fin d'heure. Le
        // déclarer est obligatoire — un exercice qui ne dit rien est refusé.
        id: 'logi-othello', title: 'Othello',
        cree: '2026-08-11',
        activityId: 'othello', horsProgression: true,
        params: { mode: 'ia', niveau: 'moyen', depart: 'debut' },
        paramSchema: [
            {
                id: 'mode', type: 'select', label: 'Ce qu\'on fait',
                aide: 'Le mode Exercice ne joue pas de partie : il pose une position figée et '
                    + 'demande le mat. Cent neuf positions, de la plus simple à la plus difficile.',
                options: [
                    { value: 'ia', label: "Une partie contre l'ordinateur" },
                    { value: 'deux', label: 'Une partie à deux sur le même écran' },
                    { value: 'exercice', label: 'Exercices : mat en un, mat en deux' }
                ],
                default: 'ia'
            },
            {
                id: 'depart', type: 'select', label: 'Où commencer les exercices',
                aide: 'La progression est dans le matériel : on commence par une dame qui fait tout le travail, on finit par deux tours qui doivent se coordonner en deux coups.',
                options: [
                    { value: 'debut', label: 'Au début — la dame qui mate seule' },
                    { value: 'milieu', label: 'Plus loin — tours et cavaliers' },
                    { value: 'deux', label: 'Directement aux mats en deux coups' }
                ],
                default: 'debut'
            },
            {
                id: 'niveau', type: 'select', label: "Niveau de l'ordinateur",
                aide: "Deux réglages en un : jusqu'où l'ordinateur calcule, et sa part de coups joués au hasard — c'est elle qui le rend battable.",
                options: [
                    { value: 'facile', label: 'Débutant — il se trompe souvent' },
                    { value: 'moyen', label: 'Moyen' },
                    { value: 'fort', label: 'Fort — il ne se trompe plus' }
                ],
                default: 'moyen'
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Un pion posé ENCADRE : tous les pions adverses pris entre lui et un autre de tes pions se retournent. On ne joue que là où l'on retourne au moins un pion — les cases allumées te les montrent. À la fin, celui qui a le plus de pions gagne. Les coins ne se reprennent jamais : vise-les, et méfie-toi des cases qui les touchent."
    },
    {
        id: 'logi-dames', title: 'Jeu de Dames',
        cree: '2026-08-11',
        activityId: 'dames', horsProgression: true,
        params: { mode: 'ia', niveau: 'moyen', depart: 'debut' },
        paramSchema: [
            {
                id: 'mode', type: 'select', label: 'Ce qu\'on fait',
                aide: 'Le mode Exercice ne joue pas de partie : il pose une position figée et '
                    + 'demande le mat. Cent neuf positions, de la plus simple à la plus difficile.',
                options: [
                    { value: 'ia', label: "Une partie contre l'ordinateur" },
                    { value: 'deux', label: 'Une partie à deux sur le même écran' },
                    { value: 'exercice', label: 'Exercices : mat en un, mat en deux' }
                ],
                default: 'ia'
            },
            {
                id: 'depart', type: 'select', label: 'Où commencer les exercices',
                aide: 'La progression est dans le matériel : on commence par une dame qui fait tout le travail, on finit par deux tours qui doivent se coordonner en deux coups.',
                options: [
                    { value: 'debut', label: 'Au début — la dame qui mate seule' },
                    { value: 'milieu', label: 'Plus loin — tours et cavaliers' },
                    { value: 'deux', label: 'Directement aux mats en deux coups' }
                ],
                default: 'debut'
            },
            {
                id: 'niveau', type: 'select', label: "Niveau de l'ordinateur",
                aide: "Deux réglages en un : jusqu'où l'ordinateur calcule, et sa part de coups joués au hasard — c'est elle qui le rend battable.",
                options: [
                    { value: 'facile', label: 'Débutant — il se trompe souvent' },
                    { value: 'moyen', label: 'Moyen' },
                    { value: 'fort', label: 'Fort — il ne se trompe plus' }
                ],
                default: 'moyen'
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Les vraies règles françaises, sur le damier 10 × 10 : la prise est OBLIGATOIRE, et quand plusieurs rafles sont possibles, on joue celle qui prend le PLUS de pièces — compte avant de bouger. Le pion avance tout droit mais prend aussi en arrière ; arrivé au bout, il devient dame, et la dame vole sur toute la diagonale. Touche une pièce : ses coups s'allument."
    },
    {
        id: 'logi-echecs', title: 'Échecs',
        cree: '2026-08-11',
        // La partie elle-même n'est pas au programme. Le REPÉRAGE l'est, et
        // c'est l'exercice « mat en un » qui le travaille, pas celui-ci.
        activityId: 'echecs', horsProgression: true,
        // L'ÉCHIQUIER EST UN REPÈRE. « e4 » n'est pas du jargon : c'est une
        // lettre de colonne et un chiffre de ligne, la même chose qu'un couple
        // de coordonnées — et qu'un B3 de tableur.
        printable: 'echiquier', printGeneratorId: 'logi.echecs-fiche',
        printParams: { quoi: 'melange', pieces: 4 },
        consignePapier: "La lettre d'abord, le chiffre ensuite : e4.",
        params: { mode: 'ia', niveau: 'moyen', depart: 'debut' },
        paramSchema: [
            {
                id: 'mode', type: 'select', label: 'Ce qu\'on fait',
                aide: 'Le mode Exercice ne joue pas de partie : il pose une position figée et '
                    + 'demande le mat. Cent neuf positions, de la plus simple à la plus difficile.',
                options: [
                    { value: 'ia', label: "Une partie contre l'ordinateur" },
                    { value: 'deux', label: 'Une partie à deux sur le même écran' },
                    { value: 'exercice', label: 'Exercices : mat en un, mat en deux' }
                ],
                default: 'ia'
            },
            {
                id: 'depart', type: 'select', label: 'Où commencer les exercices',
                aide: 'La progression est dans le matériel : on commence par une dame qui fait tout le travail, on finit par deux tours qui doivent se coordonner en deux coups.',
                options: [
                    { value: 'debut', label: 'Au début — la dame qui mate seule' },
                    { value: 'milieu', label: 'Plus loin — tours et cavaliers' },
                    { value: 'deux', label: 'Directement aux mats en deux coups' }
                ],
                default: 'debut'
            },
            {
                id: 'niveau', type: 'select', label: "Niveau de l'ordinateur",
                aide: "Deux réglages en un : jusqu'où l'ordinateur calcule, et sa part de coups joués au hasard — c'est elle qui le rend battable.",
                options: [
                    { value: 'facile', label: 'Débutant — il se trompe souvent' },
                    { value: 'moyen', label: 'Moyen' },
                    { value: 'fort', label: 'Fort — il ne se trompe plus' }
                ],
                default: 'moyen'
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME] },
        instruction: "Trois usages. UNE PARTIE, contre l'ordinateur ou à deux : touche une pièce, ses coups s'allument, touche la case d'arrivée. Toutes les règles y sont, roque et prise en passant compris. Ou bien les EXERCICES : cent neuf positions figées où les Blancs jouent et matent, rangées du plus simple au plus difficile. Un mat, c'est un échec dont le roi ne peut pas sortir — ni fuir, ni parer en s'interposant, ni prendre la pièce qui attaque. Quand ton coup n'est pas le bon, on ne te donne pas la réponse : on te dit ce qui manque. Et méfie-toi du PAT — les Noirs sans coup mais SANS être en échec, c'est une partie nulle, pas une victoire."
    },
    {
        // LE LOGIGRAMME. Un seul exercice, six niveaux : c'est la MÊME grille de
        // déduction qui grandit, et l'élève retrouve à chaque fois les deux
        // règles qu'il connaît déjà. Un exercice par niveau aurait éparpillé
        // dans le catalogue ce qui est une seule progression.
        id: 'logi-logigramme', title: 'Le Logigramme',
        colonnesPapier: 3,
        cree: '2026-08-12',
        activityId: 'logigramme',
        // Le générateur ne sert PAS à l'écran (l'activité mène son propre jeu) :
        // il sert au PAPIER. Un logigramme se fait d'abord au crayon, en rayant
        // et en revenant en arrière — c'est un des exercices qui gagnent le
        // plus à sortir de l'écran.
        generatorId: 'logique.logigramme', printable: 'logigramme',
        sansRevision: true,
        skills: ['num.logique.logigramme'],
        params: { niveau: 1, auto: false },
        paramSchema: [
            // LA CARTE RÉÉCRIT SON PANNEAU, ELLE NE RÉÉCRIT PAS LA PROGRESSION.
            // Les six niveaux étaient recopiés ici, mot pour mot ou presque ;
            // depuis qu'ils sont une colonne de cases, la copie aurait fait
            // réapparaître l'ancien menu sur cette carte seule — et l'écran
            // comme la feuille seraient restés sur un niveau du début à la fin.
            casesDeNiveau(),
            {
                id: 'auto', type: 'bool', label: 'Barrer la ligne automatiquement',
                // Personne ne barre une case à la place de l'élève sur du papier :
                // c'est justement le travail qu'on lui demande de faire à la main.
                papier: false,
                default: false
            },
            {
                id: 'theme', type: 'select', label: 'Histoire',
                options: [
                    { value: '', label: 'Au hasard' },
                    { value: 'gouter', label: 'Le goûter d\'anniversaire' },
                    { value: 'mediatheque', label: 'À la médiathèque' },
                    { value: 'potager', label: 'Le potager de l\'école' },
                    { value: 'kermesse', label: 'La kermesse' },
                    { value: 'club', label: 'Le club du mercredi' }
                ],
                default: ''
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME] },
        instruction: "On croise des listes : chaque personne a UNE valeur dans chaque colonne, et chaque valeur ne sert qu'une fois. Clique une case pour la barrer (impossible), clique encore pour la cocher (certain). Deux règles suffisent : dès qu'une case est cochée, sa ligne et sa colonne se barrent ; et s'il ne reste qu'une case non barrée dans une ligne, c'est elle. On ne devine JAMAIS — si rien ne s'impose, c'est qu'un indice n'a pas encore été relu."
    },
    {
        // LE PEINTRE. D'après Skweek, le jeu de Loriciels : une bête rose
        // repeint le sol en marchant dessus. Ici chaque dalle porte un calcul
        // et le niveau annonce sa règle : marcher sur une dalle qui la vérifie
        // la repeint, marcher sur une autre la fait s'effriter. Soixante
        // dalles, soixante calculs — et l'élève TRIE en se déplaçant au lieu
        // de répondre.
        //
        // L'identifiant reste « calc-skweek » : le renommer effacerait les
        // statistiques et les parcours déjà enregistrés sous ce nom.
        id: 'calc-skweek', title: 'Le Peintre',
        cree: '2026-08-12',
        activityId: 'skweek',
        sansRevision: true,
        skills: ['num.calc.tri'],
        // LES NIVEAUX SE COCHENT — remarque 145 : « je peux avoir envie de
        // faire la marche 4 et 6 ». « Niveau de départ » ne disait que par où
        // l'on entrait ; un parcours enregistré avec `niveau: 4` se relit « le
        // 4 et la suite ».
        params: { vies: 3, ennemis: 'non' },
        paramSchema: [
            paramMarches({ marches: MARCHES_SKWEEK, mot: 'niveau',
                ancien: ANCIEN_SKWEEK, partage: false }),
            {
                id: 'vies', type: 'select', label: 'Vies',
                options: [
                    { value: 3, label: '3 vies' },
                    { value: 5, label: '5 vies' }
                ],
                default: 3
            },
            {
                id: 'ennemis', type: 'select', label: 'Les blobs verts',
                aide: 'Au doigt, esquiver un blob pendant qu\'on calcule fait un jeu d\'adresse '
                    + 'plutôt qu\'un jeu de calcul. Retirés par défaut ; au clavier, ils rendent les '
                    + 'derniers niveaux plus vifs.',
                options: [
                    { value: 'non', label: 'Pas de blobs — que du calcul' },
                    { value: 'oui', label: 'Avec les blobs, à partir du niveau 2' }
                ],
                default: 'non'
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "La règle est écrite en haut : repeins SEULEMENT les dalles dont le calcul la vérifie. Marcher sur une bonne dalle la repeint en rose ; marcher sur une autre la fait s'effriter et tu perds du terrain. Lis avant d'avancer ! Flèches du clavier, croix tactile ou glissé sur le terrain. Les blobs verts sont retirés par défaut — le réglage les rend, et alors le bouton TIR les élimine, tandis que le bouton 🎯 (ou MAJ + flèche au clavier) tourne la tête SANS avancer : on vise un blob sans repeindre au passage une dalle qu'on n'avait pas choisie."
    },
    // LES CROISÉS DU CALCUL — un jeu de Rémy, rapporté d'un magazine.
    //
    // Il s'appelait « Cross Wits » : on y place des lettres dans une petite
    // croix pour former deux mots qui se définissent l'un l'autre. Les lettres
    // deviennent ici des CHIFFRES, et les mots des ÉGALITÉS.
    //
    // CE N'EST PAS UN EXERCICE DE CALCUL. Un exercice demande « combien font
    // 3 + 4 ? » et l'élève répond. Ici il n'y a pas de question : il y a une
    // contrainte, et l'on cherche ce qui la satisfait. On essaie, on voit que
    // ça ne tombe pas, on recommence ailleurs — du raisonnement par essais
    // ORGANISÉS, et la première marche vers les systèmes d'équations.
    {
        id: 'calc-croises', title: 'Les Croisés du Calcul', cree: '2026-09-26',
        activityId: 'croises',
        skills: ['num.logique.croises'],
        params: { palier: 'facile' },
        paramSchema: [
            {
                id: 'palier', type: 'select', label: 'La difficulté', default: 'facile',
                aide: 'Ajoute des opérations, puis retire le chiffre donné. Sans chiffre donné, '
                    + 'il faut commencer par le croisement.',
                options: Object.entries(PALIERS_CROISES)
                    .map(([value, p]) => ({ value, label: p.label }))
            }
        ],
        motsClefs: ['égalité', 'calcul mental', 'croisés', 'contrainte', 'essais',
            'addition', 'soustraction', 'multiplication'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Place les chiffres du bas dans les cases vides pour que la LIGNE et la "
            + "COLONNE soient toutes les deux des égalités vraies. Touche un chiffre, puis la "
            + "case où tu le veux ; retouche une case pour reprendre son chiffre. Commence par "
            + "la case du croisement : son chiffre sert aux deux calculs, donc c'est elle qui "
            + "décide le plus. Les signes ne bougent pas."
    },
    // LES SERPENTS — un jeu de Rémy, rapporté d'un magazine.
    //
    // Rémy, quatre pages arrachées à un magazine de jeux : « j'aimerais bien ces
    // jeux en français et en rapport avec les maths ». Celui-ci s'appelait
    // « Snakes in Boxes ».
    //
    // CE QUI EN FAIT UN JEU DE MATHÉMATIQUES, et pas seulement de logique : le
    // réglage « calculs ». La longueur d'un serpent n'est alors plus écrite,
    // elle est CALCULÉE — « 2 × 3 » à sa tête —, et il faut savoir que six
    // cases suivront avant de commencer à tracer. Le calcul mental cesse d'être
    // un exercice pour devenir un moyen.
    //
    // LA RÈGLE DU CARRÉ DE QUATRE EST LA PLUS BELLE, et c'est celle qu'on
    // oublie : sans elle, un « serpent » de huit cases pourrait être un
    // rectangle 2 × 4, et le jeu se réduirait à découper la grille en
    // rectangles. Avec elle, le chemin doit rester un chemin.
    {
        id: 'logi-serpents', title: 'Les Serpents', cree: '2026-09-26',
        activityId: 'serpents',
        // ET SUR LE PAPIER. Relevé par Rémy dans sa revue du catalogue : le jeu
        // n'existait qu'à l'écran, alors qu'on le fait au crayon bien plus
        // volontiers qu'à la souris. Le jeu n'a pas de générateur — il a une
        // activité —, donc sa fiche en a un à elle, comme la balance.
        // Le corrigé y trace le CONTOUR de chaque serpent : à l'écran on les
        // distingue par la couleur, et une feuille passe à la photocopieuse.
        printable: 'serpents', printGeneratorId: 'logique.serpents-fiche',
        skills: ['num.logique.serpents'],
        params: { palier: 'facile', etiquettes: 'nombres' },
        paramSchema: [
            {
                id: 'palier', type: 'select', label: 'La difficulté', default: 'facile',
                aide: 'Agrandit la grille et allonge les serpents. Un serpent long a beaucoup '
                    + 'de chemins possibles : c\'est là que le raisonnement commence.',
                options: Object.entries(PALIERS_SERPENTS)
                    .map(([value, p]) => ({ value, label: p.label }))
            },
            {
                id: 'etiquettes', type: 'select', label: 'La longueur est donnée',
                default: 'nombres',
                aide: 'En calculs, la tête du serpent porte « 2 × 3 » au lieu de 6 : il faut '
                    + 'calculer avant de pouvoir tracer.',
                options: [
                    { value: 'nombres', label: 'En nombres — 6' },
                    { value: 'calculs', label: 'En calculs — 2 × 3' }
                ]
            }
        ],
        motsClefs: ['serpents', 'longueur', 'chemin', 'angle droit', 'grille', 'logique',
            'calcul mental', 'snakes'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Remplis toute la grille de serpents. Chaque nombre est la TÊTE d'un "
            + "serpent et dit sa longueur en cases. Un serpent va tout droit ou tourne à angle "
            + "droit, et il ne remplit jamais un carré de quatre cases : il reste mince partout. "
            + "Touche un nombre pour choisir son serpent, puis colorie ses cases en glissant le "
            + "doigt. Commence par les serpents courts et par les coins — ce sont eux qui ont le "
            + "moins de chemins possibles. Le réglage « en calculs » remplace le nombre par une "
            + "opération : il faut alors calculer avant de tracer."
    },
    {
        // LE HASHI — Hashiwokakero, « construire des ponts ». Rémy : « je
        // voulais le hashi ». Des îles numérotées, des ponts droits, et trois
        // règles qui se tiennent : le compte de chaque île, jamais de
        // croisement, et TOUT d'un seul tenant. C'est cette dernière qui en
        // fait un exercice de raisonnement et pas un exercice d'addition.
        //
        // La grille est fabriquée puis VÉRIFIÉE : solution unique, et — sauf en
        // difficile — trouvable par propagation pure, sans jamais essayer.
        id: 'logi-hashi', title: 'Le Hashi',        cree: '2026-08-25',
        colonnesPapier: 3,
        activityId: 'hashi',
        generatorId: 'logique.hashi-fiche', printable: 'hashi',
        printGeneratorId: 'logique.hashi-fiche',
        printParams: { taille: 'moyen', difficulte: 'moyen' },
        sansRevision: true,
        skills: ['num.logique.hashi'],
        params: { taille: 'moyen', difficulte: 'moyen' },
        paramSchema: [
            {
                id: 'taille', type: 'select', label: 'Taille de la grille',
                aide: 'C\'est le nombre d\'îles qui fait la durée, pas le nombre de cases : une petite grille se fait en cinq minutes, une grande occupe un quart d\'heure.',
                options: [
                    { value: 'petit', label: '7 × 7 — 9 îles' },
                    { value: 'moyen', label: '9 × 9 — 14 îles' },
                    { value: 'grand', label: '12 × 12 — 18 îles' }
                ],
                default: 'moyen'
            },
            {
                id: 'difficulte', type: 'select', label: 'Difficulté',
                aide: 'La difficulté est une densité de ponts : plus il y en a, plus la grille se '
                    + 'déduit vite. En difficile elle est clairsemée, et la règle « tout d\'un seul '
                    + 'tenant » devient nécessaire.',
                options: [
                    { value: 'facile', label: 'Facile — beaucoup de ponts' },
                    { value: 'moyen', label: 'Moyen' },
                    { value: 'difficile', label: 'Difficile — il faut raisonner sur l\'ensemble' }
                ],
                default: 'moyen'
            }
        ],
        motsClefs: ['hashi', 'hashiwokakero', 'ponts', 'iles', 'îles', 'bridges',
            'logique', 'énigme', 'connexité', 'graphe'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Relie les îles par des ponts droits, horizontaux ou verticaux. Le chiffre d'une île dit COMBIEN de ponts y arrivent. Deux ponts au plus entre deux îles, et jamais de croisement. Touche deux îles voisines pour poser un pont, encore une fois pour le doubler, encore une fois pour l'enlever — ou touche directement un pont existant. Une île finie verdit, une île qui déborde rougit. Et n'oublie pas la dernière règle, celle qui tranche quand les chiffres ne suffisent plus : à la fin, on doit pouvoir aller de n'importe quelle île à n'importe quelle autre."
    },
    {
        // LE SLITHERLINK. Une seule boucle fermée sur un quadrillage de points,
        // dictée par des chiffres qui comptent les côtés. Deux règles suffisent
        // — le chiffre et le point — et jamais besoin de deviner : la grille
        // est fabriquée pour se déduire par propagation pure.
        id: 'logi-slitherlink', title: 'Le Slitherlink',
        colonnesPapier: 4,
        cree: '2026-08-13',
        activityId: 'slitherlink',
        generatorId: 'logique.slitherlink', printable: 'slitherlink',
        sansRevision: true,
        skills: ['num.logique.slitherlink'],
        params: { taille: 'moyen', difficulte: 'moyen' },
        paramSchema: [
            {
                id: 'taille', type: 'select', label: 'Taille de la grille',
                options: [
                    { value: 'petit', label: '5 \u00d7 5' },
                    { value: 'moyen', label: '7 \u00d7 7' },
                    { value: 'grand', label: '10 \u00d7 8' }
                ],
                default: 'moyen'
            },
            {
                id: 'difficulte', type: 'select', label: 'Difficult\u00e9',
                options: [
                    { value: 'facile', label: 'Facile \u2014 beaucoup de chiffres' },
                    { value: 'moyen', label: 'Moyen' },
                    { value: 'difficile', label: 'Difficile \u2014 peu de chiffres' }
                ],
                default: 'moyen'
            }
        ],
        motsClefs: ['slitherlink', 'boucle', 'loop the loop', 'points', 'segments',
            'logique', 'énigme', 'tracé', 'fil unique'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Trace UNE seule boucle ferm\u00e9e qui ne se croise ni ne se touche. Chaque chiffre dit combien des quatre c\u00f4t\u00e9s de sa case font partie de la boucle ; une case sans chiffre ne dit rien. Touche un segment pour le tracer, encore une fois pour le barrer d'une croix, encore une fois pour l'effacer \u2014 et glisse le doigt pour encha\u00eener. Un point porte toujours deux segments ou aucun."
    },
    {
        // LE FUTOSHIKI. Un carré latin sous inégalités : le puzzle qui fait de
        // la COMPARAISON un outil de déduction. Généré à solution unique,
        // résoluble par propagation pure — jamais d'essai-erreur.
        id: 'logi-futoshiki', title: 'Le Futoshiki',
        colonnesPapier: 4,
        cree: '2026-08-12',
        activityId: 'futoshiki',
        generatorId: 'logique.futoshiki', printable: 'futoshiki',
        sansRevision: true,
        skills: ['num.logique.futoshiki'],
        params: { taille: 4, difficulte: 'facile' },
        paramSchema: [
            {
                id: 'taille', type: 'select', label: 'Taille',
                options: [
                    { value: 4, label: '4 \u00d7 4' },
                    { value: 5, label: '5 \u00d7 5' },
                    { value: 6, label: '6 \u00d7 6' }
                ],
                default: 4
            },
            {
                id: 'difficulte', type: 'select', label: 'Difficult\u00e9',
                aide: 'En facile, un tiers des cases est déjà rempli. En difficile, il ne reste que '
                    + 'les indices strictement nécessaires : c\'est le vrai futoshiki, et c\'est bien '
                    + 'plus dur.',
                options: [
                    { value: 'facile', label: 'Facile \u2014 des chiffres pour commencer' },
                    { value: 'moyen', label: 'Moyen' },
                    { value: 'difficile', label: 'Difficile \u2014 le strict n\u00e9cessaire' }
                ],
                default: 'facile'
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Chaque chiffre une fois par ligne et par colonne, comme un sudoku — mais les signes < et > entre les cases doivent être respectés. Un signe ÉLIMINE : la case du petit côté ne peut pas porter le plus grand chiffre. Pour écrire : touche une case et son chiffre monte (1, 2, 3… puis vide), ou glisse un chiffre du pavé dessus."
    },
    {
        // LA CHUTE DES DÉCIMAUX. Rémy : « Je pensais à un jeu sympa, un
        // [segment] en dessous séparé en 10, exemple 3 jusque 4, ça fait dix
        // espaces. Des briques tombent du ciel et il faut les placer entre les
        // graduations des axes. Exemple 3,15 le placer entre 3,1 et 3,2 ».
        //
        // C'EST L'ENCADREMENT, ET C'EST UNE DES CHOSES QUI RÉSISTENT LE PLUS.
        // Un élève de sixième sait lire 3,15 ; il sait beaucoup moins dire entre
        // quels dixièmes il tombe, et il se trompe d'une façon très précise :
        // il lit « 15 » après la virgule et le place vers 3,5, parce qu'il
        // traite la partie décimale comme un entier. Le jeu attaque exactement
        // cette erreur — la brique ne peut se poser que dans un INTERVALLE, et
        // un intervalle se désigne par ses deux bornes.
        //
        // TOUT EST COMPTÉ EN MILLIÈMES ENTIERS. 3,1 + 0,1 ne fait pas 3,2 en
        // virgule flottante : il fait 3.3000000000000003. Une droite graduée
        // calculée en flottants finit par afficher « 3,30000000000004 » au
        // tableau, ou par refuser une réponse juste. Voir core/chuteDecimaux.js.
        id: 'dec-chute', title: 'La Chute des Décimaux',
        cree: '2026-09-15',
        activityId: 'chute-decimaux',
        sansRevision: true,
        skills: ['num.dec.encadrer'],
        params: { niveau: ['1'] },
        paramSchema: [
            {
                // EN CASES — remarque 160 : chaque brique se tire parmi les
                // segments cochés.
                id: 'niveau', type: 'multiselect', label: 'Les segments',
                aide: 'Chaque niveau ne change QU\'UNE chose : d\'abord la partie entière, '
                    + 'puis la finesse des graduations, puis le signe. Un niveau qui change '
                    + 'deux choses à la fois ne dit pas laquelle n\'est pas comprise.',
                options: [
                    { value: '1', label: '1 — Des dixièmes, entre 0 et 1' },
                    { value: '2', label: '2 — Des dixièmes, plus loin sur la droite' },
                    { value: '3', label: '3 — Des centièmes' },
                    { value: '4', label: '4 — Avec des nombres négatifs' }
                ],
                default: ['1']
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.DECIMAUX], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        motsClefs: ['encadrer', 'encadrement', 'décimaux', 'decimaux', 'droite graduée',
            'graduation', 'dixième', 'centième', 'virgule', 'intervalle', 'briques', 'chute'],
        instruction: "Une brique tombe du ciel avec un nombre écrit dessus. En bas, une droite graduée : elle va d'un nombre à un autre, coupée en dix morceaux. Touche le morceau où la brique doit se poser — celui qui est ENTRE les deux bonnes graduations. Pour 3,15, c'est entre 3,1 et 3,2 : c'est le PREMIER chiffre après la virgule qui décide, pas les suivants. Au clavier : ← → pour viser, Entrée pour poser. La brique tombe lentement, mais elle tombe."
    },
    {
        // L'ENQUÊTE. Rémy : « Connais tu aussi le jeu murdoku », puis « ne
        // l'appelle pas comme cela ».
        //
        // Le Murdoku est un jeu de Manuel Garand, déposé, avec ses grilles et
        // ses illustrations : on ne le copie pas. Le MÉCANISME, lui, est celui
        // des grilles de déduction, vieux comme les mathématiques récréatives
        // — une bijection à retrouver sous contraintes. On le reprend avec un
        // décor de collège et un objet égaré : trente élèves de quatrième, ce
        // n'est pas le public d'un roman noir.
        //
        // REFAITE LE 13 DÉCEMBRE sur les photos d'un livre de grilles que Rémy
        // a envoyées : un plan meublé et en volume, des pièces en L ou en T,
        // un indice CONCRET par suspect (« sur un banc », « devant une
        // fenêtre »), l'objet dans la seule case qui reste. Trois scènes par
        // niveau, la difficulté par la taille (4, 5 puis 6 cases de côté).
        //
        // UNE SEULE SOLUTION, ET UN CHEMIN SANS DEVINER : le noyau compte les
        // dispositions par retour arrière et exige que la grille se résolve
        // par déduction. Voir core/enquete.js.
        id: 'logi-enquete', title: "L'Enquête",
        // DEUX PAR LIGNE. Rémy : « pour l'enquête mets deux colonnes par
        // défaut ». Une enquête, c'est une liste d'indices qu'on relit dix
        // fois : au-delà de deux par ligne la colonne devient trop étroite
        // pour la phrase, et l'élève lit en escalier.
        colonnesPapier: 2,
        cree: '2026-09-14',
        activityId: 'enquete',
        // ET SUR LE PAPIER. Relevé par Rémy dans sa revue. C'est l'exercice de
        // la série qui s'y prête le mieux : on relit les indices dix fois, on
        // barre, on écrit un prénom au crayon et on l'efface. À l'écran on
        // clique et le logiciel refuse ; sur une feuille on RATURE, et la
        // rature est une trace du raisonnement.
        printable: 'enquete', printGeneratorId: 'logique.enquete-fiche',
        sansRevision: true,
        skills: ['num.logique.enquete'],
        params: { niveau: 1 },
        paramSchema: [
            {
                id: 'niveau', type: 'select', label: 'La scène',
                aide: 'La taille du plan EST la difficulté : trois suspects se placent '
                    + 'presque de tête, cinq demandent d\'éliminer méthodiquement case par case.',
                // CINQ SCÈNES PAR NIVEAU, tirées au sort (refonte du 13 décembre,
                // photos du livre de Rémy : « commence plus petit avec moins de
                // suspects », « fais-en d'autres aussi » ; six décors de plus le
                // 14 décembre, deux par niveau : « tu peux y aller »).
                options: [
                    { value: 1, label: '1 — Plan 4 × 4, trois suspects (récréation, sciences, CDI, classe de mer, musée)' },
                    { value: 2, label: '2 — Plan 5 × 5, quatre suspects (cantine, musique, jardin, classe de neige, ferme)' },
                    { value: 3, label: '3 — Plan 6 × 6, cinq suspects (arts, gymnase, kermesse, marché de Noël, salle informatique)' }
                ],
                default: 1
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        motsClefs: ['enquête', 'enquete', 'déduction', 'deduction', 'logique', 'plan',
            'repérage', 'reperage', 'indices', 'coupable', 'suspects', 'murdoku'],
        instruction: "Un objet a disparu au collège. Chaque suspect a une carte qui dit où il était : sur un banc, devant une fenêtre, à côté d'une plante, dans une pièce. Il n'y a qu'une personne par rangée et qu'une par colonne, et l'objet occupe la seule case qui reste. On ne se tient pas sur un meuble, sauf un siège ou un tapis ; « à côté » veut dire par un côté, jamais en diagonale. Touche une carte, puis la case où tu places le suspect ; touche son pion pour le reprendre. Croix et Notes servent de brouillon. Quand tout le monde est placé, l'objet apparaît : qui se trouvait dans sa pièce ?"
    },
    {
        // LE MOT SECRET. Rémy avait fait un escape game sur une feuille : six
        // labyrinthes, une table de Pythagore, une bibliothèque, un mot. « Tu
        // m'en fais 50 différentes qui peuvent se résoudre en plusieurs
        // étapes », puis « inclus-le sous la forme d'exercice pour que je
        // puisse l'inclure dans un parcours pour un élève évidemment ». Et le
        // soir même : « au fait la fiche pdf du mot secret n'est pas fait » —
        // elle se fabrique ici comme les autres, une page A4 par feuille.
        id: 'logi-mot-secret', title: 'Le mot secret',
        cree: '2026-12-24',
        activityId: 'mot-secret', nature: 'cadenas',
        printable: 'mot-secret', printGeneratorId: 'logique.mot-secret-fiche',
        sansRevision: true,
        brouillonDansLeJeu: true,
        skills: ['num.logique.mot-secret'],
        params: { page: 'niveau-6', mot: '', guide: true, aide: true },
        paramSchema: [
            {
                id: 'page', type: 'select', label: 'Quelle page',
                aide: 'Trois cadenas font une page. « Au hasard » : chaque élève reçoit la sienne. '
                    + 'Une page choisie est la même pour tous, mais chacun a ses propres nombres.',
                // `galerie` : un bouton sous le menu ouvre les pages en image
                // (js/ui/choisirMotSecret.js). Rémy : « il n'y a pas d'apercu ».
                galerie: 'mot-secret',
                options: CHOIX_DE_PAGE,
                default: 'niveau-6'
            },
            {
                id: 'mot', type: 'text', label: 'Votre mot (facultatif)',
                aide: 'De 4 à 8 lettres, sans espace. Il se cache dans la première page ; laissez vide pour garder le sien.',
                default: ''
            },
            { id: 'guide', type: 'bool', papier: false, label: 'Consignes sur la page', aide: 'Trois panneaux numérotés, une phrase sur chacun. Éteint : ni numéro ni consigne, l\'élève cherche lui-même par où commencer.', default: true },
            { id: 'aide', type: 'bool', papier: false, label: 'Coup de pouce', aide: 'Un bouton aide l\'élève bloqué, par degrés. Il est toujours absent en évaluation.', default: true }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME] },
        motsClefs: ['escape game', 'énigme', 'enigme', 'mot secret', 'cadenas', 'code', 'mystère', 'mystere', 'labyrinthe'],
        instruction: "Un mot est caché dans la page, derrière trois cadenas. Le premier : trouve la valeur de chaque dessin. Le deuxième : sers-toi de ces valeurs pour faire les calculs, et écris chaque résultat à côté de sa marque. Le troisième : change chaque nombre en lettre. Les trois panneaux sont numérotés, et chacun dit ce qu'il faut faire. Tu peux colorier les cases, relier les points et écrire sur la page. Un cadenas s'ouvre tout seul quand toute sa ligne est juste ; s'il résiste, il y a une erreur à retrouver."
    },
    {
        // LES ÉNIGMES SUR FEUILLE. Rémy : « As tu intégré les énigmes dans
        // atout math, et je peux les choisir dans les réglages où dans
        // l'apercu, j'ai l'énigme, le déroulé et la solution on et on navigue »,
        // « l'élève voit la feuille et peut écrire dessus », « on peut les
        // propopser en parcours ». Un seul exercice, cent vingt-six pages : le
        // réglage « enigmes » ouvre la fenêtre où on les choisit
        // (js/ui/choisirEnigmes.js).
        id: 'logi-enigme-feuille', title: 'Énigmes sur feuille',
        cree: '2026-12-25',
        activityId: 'enigme-feuille', nature: 'enigme',
        printable: 'enigme-feuille', printGeneratorId: 'logique.enigme-feuille-fiche',
        sansRevision: true,
        brouillonDansLeJeu: true,
        skills: ['num.logique.enigme-feuille'],
        params: { feuilles: 'd1', ordre: 'suite', ecrire: true, aide: true, corrige: false },
        paramSchema: [
            {
                id: 'feuilles', type: 'enigmes', label: 'Les énigmes',
                aide: '126 énigmes, classées par série, par classe et par ce qu\'elles font travailler. '
                    + 'Pour chacune : la feuille, le déroulé et la solution.',
                default: 'd1'
            },
            {
                id: 'ordre', type: 'select', papier: false, label: 'Si vous en choisissez plusieurs',
                aide: 'À la suite : l\'étape compte autant d\'énigmes que vous en avez choisi. Au hasard : deux voisins n\'ont pas la même feuille.',
                options: ORDRES,
                default: 'suite'
            },
            { id: 'ecrire', type: 'bool', papier: false, label: 'Écrire sur la feuille', aide: 'Crayon, surligneur, texte au clavier, gomme, et un brouillon à carreaux.', default: true },
            { id: 'aide', type: 'bool', papier: false, label: 'Coup de pouce', aide: 'Deux ou trois indices par énigme, du plus discret au plus clair. Toujours absents en évaluation.', default: true },
            { id: 'corrige', type: 'bool', papier: false, label: 'Voir la solution à la fin', aide: 'La feuille remplie en rouge, une fois le cadenas ouvert. Jamais en évaluation.', default: false }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME] },
        motsClefs: ['escape game', 'énigme', 'enigme', 'énigmes', 'enigmes', 'feuille', 'cadenas', 'code secret', 'mystère', 'mystere', 'muette', 'décor', 'decor', 'recherche'],
        instruction: "Une feuille, un cadenas : tout ce qu'il faut pour l'ouvrir est dans l'image. Regarde ce qui se répète, essaie ton idée sur un seul morceau, et écris sur la feuille : entoure, relie, note tes résultats. Le brouillon à carreaux est là pour les calculs. Quand tu as le mot ou le code, écris-le dans les cases du cadenas et appuie sur Ouvrir. S'il résiste, une étape est à relire."
    },
    {
        // LE CARRÉ MAGIQUE. Trente soustractions à trous qui se donnent la
        // main : on cherche la ligne où il ne manque qu'une case, on soustrait
        // de la somme magique, et chaque case écrite en débloque d'autres. Le
        // générateur garantit la résolubilité par déduction pure.
        id: 'logi-carre-magique', title: 'Le Carré Magique',
        colonnesPapier: 4,
        cree: '2026-08-12',
        activityId: 'carre-magique',
        generatorId: 'logique.carre-magique', printable: 'carre-magique',
        sansRevision: true,
        skills: ['num.logique.carre-magique'],
        params: { taille: 3, difficulte: 'normal' },
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Toutes les lignes, colonnes ET diagonales font la même somme — elle est affichée. Cherche une ligne où il ne manque qu'une case : additionne ce que tu connais, soustrais de la somme magique, écris. Chaque case trouvée en débloque d'autres. On ne devine jamais."
    },
    {
        // L'HEXAGRILLE. À côté du carré magique, elle apporte ce qu'il n'a
        // pas : des files de LONGUEURS DIFFÉRENTES, chacune avec sa propre
        // somme. Une somme de 3 sur deux cases ne laisse aucun choix, et c'est
        // par là qu'on entre. On ne récite pas une somme magique, on croise
        // des décompositions.
        id: 'logi-hexagrille',
        jeu: false, title: 'L\'Hexagrille',
        colonnesPapier: 4,
        cree: '2026-08-17',
        revisions: [{
            date: '2026-08-19',
            quoi: 'Les flèches vont maintenant du nombre jusqu\'au bord de la première case, '
                + 'le total courant « déjà 8 » a disparu — il rendait la soustraction gratuite — '
                + 'et un appui sur un nombre éclaire la file qu\'il désigne.'
        }],
        activityId: 'hexagrille',
        // SUR LE PAPIER AUSSI. Rémy, banc d'essai : « Pas de pdf ». Neuf
        // cases, huit sommes, aucune manipulation : la grille se cherche très
        // bien au crayon — mieux, même, parce qu'on y rature. La feuille
        // dessine la MÊME figure que l'écran, calculée au même endroit.
        printable: 'hexagrille', printGeneratorId: 'logi.hexagrille-fiche',
        consignePapier: 'Place les chiffres de 1 à 9, un par case.',
        sansRevision: true,
        skills: ['num.logique.hexagrille'],
        params: { niveau: 'facile' },
        paramSchema: [
            {
                id: 'niveau', type: 'select', label: 'Difficulté', default: 'facile',
                aide: 'La difficulté tient au nombre d\'appuis — cases déjà écrites et flèches '
                    + 'données —, pas aux calculs. Chaque grille reste résoluble sans jamais '
                    + 'deviner.',
                options: [
                    { value: 'facile', label: 'Trois cases données' },
                    { value: 'moyen', label: 'Une seule case donnée' },
                    { value: 'difficile', label: 'Aucune case donnée' }
                ]
            }
        ],
        motsClefs: ['hexagrille', 'sommes', 'logique', 'addition'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Les neuf cases portent les chiffres de 1 à 9, chacun une seule fois. Chaque flèche donne la somme de la file qu'elle désigne. On ne devine jamais : on cherche une file où il ne manque QU'UNE case, on additionne ce qu'on y a déjà, et on soustrait de la somme visée. Les files courtes sont les plus bavardes — une somme de 3 sur deux cases, c'est 1 et 2, et rien d'autre."
    },
    {
        // LES BONS CHEMINS. Rémy est parti d'une fiche : une grille de nombres,
        // un D dans un coin, un A dans l'autre, et « trouve le bon chemin en
        // multipliant les chiffres le long du chemin ».
        //
        // CE QUE ÇA TRAVAILLE VRAIMENT, c'est la DÉCOMPOSITION EN FACTEURS.
        // Chercher 240 au hasard est désespérant ; voir que 240 = 2⁴ × 3 × 5,
        // donc que le 3 est forcément sur le chemin et que le 7 ne peut pas y
        // être, transforme la fouille en raisonnement. Le jeu pousse dans ce
        // sens : il écrit la décomposition de la cible, il dit à chaque pas ce
        // qu'il RESTE à faire, et il arrête net dès que le produit courant ne
        // divise plus la cible — parce qu'à partir de là, plus aucun chemin ne
        // peut aboutir.
        //
        // La règle des DIAGONALES ne figurait pas sur la fiche : on l'a
        // retrouvée en vérifiant ses six cibles. Sans les diagonales, la
        // première (« Trouve 8 ») est impossible. Un test le démontre.
        id: 'calc-bons-chemins',
        jeu: false, title: 'Les Bons Chemins',
        cree: '2026-08-31',
        activityId: 'bons-chemins',
        // SUR LE PAPIER AUSSI, et c'est même sa forme d'origine : une grille
        // par bloc, la cible dessous, le chemin se trace au crayon.
        printable: 'bons-chemins', printGeneratorId: 'logique.bons-chemins',
        consignePapier: 'Trouve le chemin de D à A dont le produit vaut le nombre écrit dessous.',
        sansRevision: true,
        skills: ['num.arith.decomposition'],
        params: { palier: 'moyen' },
        paramSchema: [
            {
                id: 'palier', type: 'select', label: 'La difficulté', default: 'moyen',
                aide: 'Ce qui rend la recherche difficile, c\'est la longueur du chemin : deux '
                    + 'nombres se voient d\'un coup d\'œil, cinq obligent à casser la cible en '
                    + 'facteurs.',
                options: [
                    { value: 'facile', label: '3 × 3 — deux ou trois nombres' },
                    { value: 'moyen', label: '3 × 3 — la fiche d\'origine' },
                    { value: 'difficile', label: '3 × 3 — le grand tour' },
                    { value: 'grand', label: '4 × 4 — la grande grille' }
                ]
            }
        ],
        motsClefs: ['chemin', 'produit', 'multiplication', 'facteurs', 'décomposition', 'diviseurs'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Pars du D, rejoins le A, et multiplie les nombres que tu traverses : le produit doit tomber exactement sur le nombre demandé. Tu peux aller sur n'importe quelle case voisine, EN DIAGONALE AUSSI, mais jamais deux fois sur la même case. Ne cherche pas au hasard : casse d'abord la cible en facteurs. 240 = 2 × 2 × 2 × 2 × 3 × 5 te dit qu'il y a forcément un 3 sur le chemin, et qu'un 7 n'y sera jamais. Et souviens-toi qu'une multiplication ne fait que grandir : si ton produit ne divise plus la cible, c'est fichu, reviens en arrière."
    },
    {
        // 2048. Un jeu de puissances de deux qui n'a pas besoin d'être
        // déguisé : chaque fusion est un doublement énoncé, et chaque coup
        // s'anticipe. Le robot montre la seule chose qui compte : on ne glisse
        // pas au hasard, on cherche AVANT quelles tuiles vont se retrouver.
        id: 'calc-2048', title: '2048',
        cree: '2026-08-12',
        activityId: 'deuxmille',
        sansRevision: true,
        skills: ['num.calc.doublements'],
        params: { objectif: 2048 },
        paramSchema: [
            {
                id: 'objectif', type: 'select', label: 'Objectif',
                options: [
                    { value: 256, label: 'La tuile 256 — partie courte' },
                    { value: 512, label: 'La tuile 512' },
                    { value: 1024, label: 'La tuile 1024' },
                    { value: 2048, label: 'La tuile 2048 — le vrai défi' }
                ],
                default: 2048
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Glisse la grille dans une des quatre directions : tout se tasse, et deux tuiles égales fusionnent en leur double. Chaque tuile ne fusionne qu'une fois par coup. Ne joue pas au hasard : avant de glisser, cherche quelles tuiles vont se retrouver — c'est du calcul mental déguisé en réflexe."
    },
    {
        // LES DOMINOS. Le jeu ne fabrique aucune question : il emprunte une
        // notion du catalogue et en fait une chaîne. Un seul exercice, dix-sept
        // jeux de dominos — et le jour où l'on ajoute un générateur qui écrit
        // ses questions, il suffit de l'inscrire dans la liste des sources.
        id: 'logi-dominos', title: 'Les Dominos',
        cree: '2026-08-12',
        activityId: 'dominos',
        // Le générateur sert au PAPIER : la planche de pièces à découper, qui
        // est l'usage historique de ce jeu en classe.
        generatorId: 'jeu.dominos', printable: 'dominos',
        sansRevision: true,
        skills: ['num.logique.dominos'],
        params: { source: 'calc.mult.fact', pieces: 9 },
        paramSchema: [
            {
                id: 'source', type: 'select', label: 'Notion',
                options: SOURCES_DOMINOS.map(s => ({ value: s.id, label: s.label })),
                default: 'calc.mult.fact'
            },
            {
                id: 'pieces', type: 'select', label: 'Longueur de la chaîne',
                options: [
                    { value: 7, label: '7 dominos — 6 calculs' },
                    { value: 9, label: '9 dominos — 8 calculs' },
                    { value: 11, label: '11 dominos — 10 calculs' },
                    { value: 13, label: '13 dominos — 12 calculs' }
                ],
                default: 9
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Une pièce porte une question à droite et la réponse d'une AUTRE question à gauche. On lit le bout ouvert de la chaîne, on calcule dans sa tête, et on cherche ce résultat à gauche d'une pièce de la réserve — il n'y en a qu'une, car deux questions n'ont jamais la même réponse. Quand la dernière pièce porte ARRIVÉE et que la réserve est vide, tout est juste : personne n'a besoin de te le dire."
    },
    // --- Colorier par les nombres ---
    // Rémy : « on pourrait faire un paint by numbers où on donne le nombre de
    // cases à colorier. Il faut commencer par hyper simple. »
    //
    // CE N'EST PAS UN COLORIAGE, c'est une déduction — et le calcul du
    // RECOUVREMENT en est le cœur : un bloc de 4 dans une ligne de 5 couvre les
    // mêmes 3 cases où qu'on le pose, et 4 + 4 − 5 = 3 le dit. L'élève ne
    // devine jamais ; il calcule ce qu'il sait déjà.
    //
    // TOUTE GRILLE PROPOSÉE SE TERMINE PAR DÉDUCTION SEULE, vérifié à la
    // génération. Un nonogramme tiré au hasard réclame très souvent un
    // essai-erreur à quinze coups de profondeur : un élève qui bloque là-dessus
    // ne bloque pas sur une notion, il bloque sur une grille mal faite.
    {
        id: 'logi-colorier-nombres',        title: 'Colorier par les Nombres',
        colonnesPapier: 4,
        cree: '2026-09-02',
        activityId: 'colorier-nombres', skills: ['num.logique.colorier'],
        // SUR LE PAPIER, ET C'EST L'EXERCICE QUI LE DEMANDE LE PLUS. Rémy :
        // « pour colorier par les nombres, on ne pourrait pas faire un pdf ». À
        // l'écran on tapote une case ; sur la feuille on colorie au crayon et
        // l'on BARRE ce qu'on sait blanc — le geste que la méthode réclame, et
        // celui qu'on oublie devant un écran.
        printGeneratorId: 'logique.colorier-nombres',
        printable: 'colorier',
        consignePapier: 'Colorie les blocs donnés par les nombres. Barre les cases que tu sais blanches.',
        sansRevision: true,
        params: { palier: 'decouverte' },
        paramSchema: [
            {
                id: 'palier', type: 'select', label: 'Grille', default: 'decouverte',
                aide: 'Cinq sur cinq avec un seul bloc par ligne et par colonne : il n\'y a qu\'à '
                    + 'compter. Le palier suivant coupe les blocs en deux, et il faut croiser '
                    + 'lignes et colonnes.',
                options: [
                    { value: 'decouverte', label: 'Cinq sur cinq, un seul bloc par ligne' },
                    { value: 'simple', label: 'Cinq sur cinq, plusieurs blocs' },
                    { value: 'image', label: 'Dix sur dix : ça dessine quelque chose' }
                ]
            }
        ],
        motsClefs: ['colorier', 'paint by numbers', 'nonogramme', 'picross', 'logimage',
            'grille', 'blocs', 'déduction', 'coloriage', 'logique'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Les nombres écrits devant chaque ligne et au-dessus de chaque colonne donnent la longueur des BLOCS coloriés, dans l'ordre, séparés d'au moins une case blanche. « 2 1 » veut dire : un bloc de deux, puis au moins une blanche, puis un bloc d'un. ON NE DEVINE JAMAIS, on cherche ce qui est CERTAIN. Commence par les grands nombres : un bloc large ne peut pas beaucoup bouger. Dans une ligne de 5, un bloc de 4 ne se pose que de deux façons, et les deux couvrent les mêmes 3 cases du milieu — c'est le RECOUVREMENT, et il se calcule : bloc + bloc − largeur. Un 4 sur 5 donne 3 cases sûres, un 3 en donne 1, un 2 n'en donne aucune. Regarde aussi les cas évidents : si la somme des blocs vaut la largeur, la ligne est pleine ; si l'indice est 0, elle est entièrement blanche — et c'est souvent le renseignement le plus utile de la grille. BARRE LES CASES QUE TU SAIS BLANCHES : une croix vaut autant qu'une case coloriée, parce qu'elle interdit des placements et fait avancer la déduction. Enfin, quand une ligne ne dit plus rien, croise : ce que tu viens de poser renseigne les colonnes qu'elle traverse."
    },
    {
        id: 'logi-demineur', title: 'Le Démineur',
        cree: '2026-08-07',
        activityId: 'demineur', skills: ['num.logique.demineur'],
        sansRevision: true,
        params: { niveau: 'debutant', vies: 3 },
        paramSchema: [
            {
                id: 'vies', type: 'select', label: 'Vies',
                options: [
                    { value: 1, label: '1 — à l\'ancienne, une mine et c\'est fini' },
                    { value: 3, label: '3 vies' },
                    { value: 5, label: '5 vies' }
                ],
                default: 3
            },
            {
                id: 'niveau', type: 'select', label: 'Grille',
                options: [
                    { value: 'debutant', label: 'Débutant · 9 × 9 · 10 mines' },
                    { value: 'confirme', label: 'Confirmé · 12 × 12 · 22 mines' },
                    { value: 'expert', label: 'Expert · 16 × 16 · 46 mines' }
                ],
                default: 'debutant'
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.LOGIQUE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Les règles du démineur d'origine. Chaque chiffre compte les mines des 8 cases voisines : appui long (ou clic droit) pour poser un drapeau, 💡 pour faire expliquer la prochaine déduction certaine."
    },
    {
        id: 'calc-math-crush', title: 'Math Crush',
        cree: '2026-07-26',
        // Le réglage par défaut est l'addition ; la table est là dès qu'on
        // bascule le mode, et les deux compétences se valent pour la leçon.
        activityId: 'crush', skills: ['num.add.entiers', 'num.mult.table.*'],
        params: { mode: 'addition', difficulty: 'progressive' },
        paramSchema: [
            {
                // PAS UNE ÉCHELLE : C'EST UN CHOIX.
                //
                // `echelle: true` annonce une PROGRESSION — des barreaux qu'on
                // gravit, et qu'une colonne de cases sait composer (« les
                // trois premiers », « le 2 et le 4 »). Ici il n'y a rien à
                // gravir : on joue à l'addition OU à la multiplication, et une
                // partie ne peut pas être les deux. Le drapeau a été posé
                // comme s'il voulait dire « réglage qui change la
                // difficulté » ; il ne veut pas dire cela, et l'outil de
                // cohérence réclamait une conversion impossible.
                id: 'mode', type: 'select', label: 'Opération',
                aide: 'L\'opération choisie est écrite partout : dans le jeton à côté de la cible, '
                    + 'dans le calcul en cours, et entre deux gemmes de la chaîne.',
                options: ['addition', 'multiplication'], default: 'addition'
            },
            // NI CELUI-CI : deux valeurs, et « progressive » n'est pas un
            // barreau sous « difficile » — c'est une autre façon de monter.
            { id: 'difficulty', type: 'select', label: 'Difficulté', options: ['progressive', 'difficile'], default: 'progressive' }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Glisse ton doigt d'une gemme à l'autre, en passant par des cases VOISINES, pour atteindre la cible. Le jeton coloré à côté de la cible dit l'opération : + pour additionner, × pour multiplier — et le signe se pose entre chaque paire de gemmes pendant que tu traces. Le calcul s'écrit en entier sous la cible : il devient rouge dès que tu dépasses. Une erreur coûte deux secondes, une réussite en rend autant que ta chaîne compte de gemmes."
    },
    {
        // LE BOUTON SCHÉMA EST L'EXERCICE. Un problème ne se rate presque
        // jamais faute de savoir calculer : il se rate faute de savoir QUELLE
        // opération faire. Alors l'élève attrape un mot — « en tout », « de
        // plus » — et le mot décide à sa place. Le schéma est la seule chose
        // qui puisse reprendre cette décision : il est donc gratuit, sans
        // pénalité et sans condition. Le cacher derrière un coût apprendrait à
        // s'en passer, exactement l'inverse du but.
        // « Histoires en pagaille » et non « atelier des problèmes » : les
        // élèves ont bien assez de problèmes comme ça, et le mot suffit à
        // fermer la porte avant d'avoir lu la première ligne. Ce sont des
        // histoires — courtes, mélangées, et c'est justement le mélange qui
        // empêche de reconnaître l'opération sans lire.
        id: 'num-problemes',
        jeu: false, title: 'Histoires en Pagaille',
        // DEUX LIGNES SOUS CHAQUE HISTOIRE. Rémy : « laisse une ligne en
        // pointillés sous chaque question pour écrire les calculs ». Il n'y en
        // avait aucune : la réponse se posait au bout de l'énoncé, sur les
        // pointillés d'une question ordinaire — or un problème ne se répond pas
        // au bout d'une ligne, il se POSE. Deux, parce que la consigne en
        // demande deux : « écris ton calcul, puis la réponse avec son unité ».
        lignesReponsePapier: 2,
        cree: '2026-08-11',
        activityId: 'problemes',
        // C'est l'exercice qui appelle le plus la feuille : un problème se
        // relit, se souligne, se schématise dans la marge. Sur le papier on
        // ÉCRIT la réponse — reconnaître la bonne dans une liste de quatre
        // n'est pas la trouver.
        printGeneratorId: 'num.problemes-fiche',
        consignePapier: "Lis chaque énoncé, écris ton calcul, puis la réponse avec son unité.",
        colonnesPapier: 1,
        params: { niveau: ['CM2', '6ème', '5ème'], familles: [] },
        paramSchema: [
            {
                id: 'niveau', type: 'multiselect', label: 'Familles proposées',
                // LES NIVEAUX SE COCHENT — remarque 145. Le CM2 et la 5ᵉ, sans la
                // 6ᵉ, ne se disaient pas. Tous cochés : les onze familles.
                aide: "Filtre les types de situations selon le niveau. Tout coché brasse les onze familles : c'est ce qui empêche l'élève de reconnaître l'opération à la place de l'énoncé.",
                options: [
                    { value: 'CM2', label: 'CM2 — réunir, changer, comparer, grouper' },
                    { value: '6ème', label: '6ème' },
                    { value: '5ème', label: '5ème — proportionnalité, durées, deux étapes' }
                ],
                default: ['CM2', '6ème', '5ème']
            },
            {
                id: 'familles', type: 'multiselect', deroulant: true, tout: 'familles',
                label: 'Familles précises (facultatif)',
                aide: 'Coche les familles à travailler ; aucune cochée = toutes. L\'opération '
                    + 'demandée est rappelée entre parenthèses, pour isoler par exemple les '
                    + 'problèmes de durée.',
                options: [
                    { value: 'composition', label: 'Réunir deux quantités (+)' },
                    { value: 'complement', label: 'Trouver la part qui manque (−)' },
                    { value: 'transformation', label: 'Un changement (gagner, perdre, dépenser) (+ ou −)' },
                    { value: 'comparaison', label: 'Comparer deux quantités (−)' },
                    { value: 'groupes', label: 'Des groupes tous pareils (×)' },
                    { value: 'partage', label: 'Partager équitablement (÷)' },
                    { value: 'quotition', label: 'Combien de paquets, et le reste (÷ et reste)' },
                    { value: 'proportion', label: 'Le prix de plusieurs articles (×)' },
                    { value: 'fraction', label: 'Une fraction d\'une quantité (÷ puis ×)' },
                    { value: 'duree', label: 'Des horaires et des durées (+ ou −)' },
                    { value: 'deuxEtapes', label: 'Deux étapes : la monnaie rendue (× puis −)' }
                ],
                default: []
            }
        ],
        skills: ['num.probleme.composition', 'num.probleme.transformation',
            'num.probleme.comparaison', 'num.probleme.multiplication',
            'num.probleme.division', 'num.probleme.proportion',
            'num.probleme.fraction', 'num.probleme.duree', 'num.probleme.etapes'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.PROBLEMES], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Lis l'histoire, puis la question — ce sont deux lectures différentes, et c'est la question qu'on oublie. Les nombres de l'énoncé sont en gras : ce sont les données. Si tu hésites sur l'opération, appuie sur « Voir le schéma » : il est fait pour ça, il ne coûte rien, et c'est lui qui doit décider — pas le mot « en tout » ni le mot « de plus ». Chaque mauvaise réponse te dit quelle erreur elle correspond."
    },
    {
        // LES PROBLÈMES TYPE BREVET. Le relevé du catalogue de décembre : trois
        // cents exercices, et pas un seul qui pose QUATRE questions sur la même
        // histoire — ce que fait chaque exercice du brevet. Rémy : « propose des
        // exercices pour le 2 », puis « 1 oui » aux sept problèmes proposés.
        //
        // CE QUI CHANGE D'AVEC « HISTOIRES EN PAGAILLE » : l'énoncé donne des
        // nombres qui ne servent à rien, et chaque résultat sert à la suite. Une
        // erreur ne gâche pas le problème : la correction donne le bon nombre, et
        // la question d'après part de lui (core/problemesEnchaines.js).
        id: 'num-problemes-brevet',
        title: 'Problèmes type Brevet',
        cree: '2026-12-25',
        generatorId: 'num.problemes-enchaines', activityId: 'numpad',
        // SUR LA FEUILLE, le problème est entier, avec ses quatre questions — et
        // le corrigé donne les calculs : quatre nombres à la suite ne disent pas
        // où l'élève s'est trompé.
        printGeneratorId: 'num.problemes-enchaines-fiche',
        solutionsPapier: 'detaille',
        brouillonParProbleme: true,   // ce que dit le bas du brouillon ; le meneur, lui, demande au générateur
        // La calculatrice est permise au brevet pour ces exercices-là, et l'on
        // travaille ici le raisonnement, pas la multiplication posée.
        calculatrice: true,
        consignePapier: 'Lis tout l’énoncé. Pour chaque question, écris ton calcul, puis une phrase. Calculatrice autorisée.',
        colonnesPapier: 1,
        skills: ['num.probleme.enchaine'],
        motsClefs: ['problème', 'brevet', 'DNB', 'tâche complexe', 'plusieurs questions', 'enchaîner',
            'peinture', 'cuve', 'vitesse', 'statistiques', 'abonnement', 'Thalès', 'programme de calcul',
            'quatrième', 'troisième', '4ème', '3ème'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.PROBLEMES],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Une histoire, quatre questions, comme au brevet. L'énoncé reste à l'écran, et il donne plus de nombres qu'il n'en faut : à toi de trier. Lis la question, puis cherche dans l'histoire ce qui lui sert. Chaque résultat s'ajoute sous l'énoncé, parce qu'il sert souvent à la question suivante. Si tu te trompes, on te donne le bon résultat et tu continues avec lui. Le brouillon et la calculatrice sont permis."
    },
    {
        // « DANS UN TABLEAU DE PROPORTIONNALITÉ, ON MULTIPLIE TOUJOURS PAR LE
        // MÊME NOMBRE. » Tant que cette phrase n'est pas installée, l'élève
        // complète en AJOUTANT l'écart de la colonne voisine — et ça donne
        // juste assez souvent pour ne pas l'alerter. Le bouton « Montrer le
        // lien » existe pour que chercher le coefficient devienne le premier
        // geste, pas le dernier recours.
        id: 'num-proportion-tableau',
        jeu: false, title: 'Tableau de Proportionnalité',
        cree: '2026-08-11',
        activityId: 'proportion',
        // Le seul de ces exercices qui se photocopie tel quel : deux lignes,
        // des cases vides, et le lien à retrouver.
        printable: 'proportion', printGeneratorId: 'num.proportion-fiche',
        params: { niveau: 'facile' },
        paramSchema: [
            {
                id: 'niveau', type: 'select', label: 'Difficulté',
                aide: 'En facile, le coefficient est entier et on ne complète que la ligne du bas. '
                    + 'Plus haut, le tableau se complète aussi vers le haut, et le coefficient peut '
                    + 'être décimal ou plus petit que 1.',
                options: [
                    { value: 'facile', label: 'Coefficient entier, 2 cases en bas' },
                    { value: 'moyen', label: 'Coefficient décimal, 3 cases dans les deux sens' },
                    { value: 'difficile', label: '5 colonnes, 4 cases, coefficients difficiles' }
                ],
                default: 'facile'
            }
        ],
        skills: ['num.proportion.tableau'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.PROBLEMES], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Touche une case bleue, tape le nombre au pavé, puis ✓. La colonne surlignée en jaune est complète : c'est elle qui donne le lien entre les deux lignes. Le piège à éviter : compléter en ajoutant l'écart d'une colonne à l'autre. Dans un tableau de proportionnalité, on passe d'une ligne à l'autre en MULTIPLIANT, toujours par le même nombre. Appuie sur « Montrer le lien » pour faire apparaître ce coefficient — et la valeur pour 1, qui est l'autre chemin."
    },
    {
        // LA FORGE DES PROPORTIONS — maquette validée par Rémy
        // (tools/tmp/maquette-4-forge.png). Le même tableau que l'exercice
        // ci-dessus, mais on le remplit EN SUIVANT UN CHEMIN : les flèches
        // « ÷ 2 », « × 3 » au-dessus des colonnes disent ce qu'on fait, et la
        // même opération vaut pour toute la colonne. Une question = une
        // commande forgée. Règles : js/core/forgeProportions.js ; écran :
        // js/games/forgeProportionsMoteur.js.
        id: 'calc-forge-proportions', title: 'La Forge des proportions',
        cree: '2026-12-15',
        activityId: 'forge-proportions',
        skills: ['num.proportion.tableau', 'num.probleme.proportion'],
        params: { niveau: 'intermediaire' },
        paramSchema: [
            {
                id: 'niveau', type: 'select', label: 'Le chemin', default: 'intermediaire',
                aide: 'Par quelle colonne on passe : un multiple (× 3), l\'unité (÷ 4 puis × 6), une colonne '
                    + 'intermédiaire (4 → 2 → 6), ou le coefficient décimal de chaque ligne (× 1,5).',
                options: [
                    { value: 'multiple', label: 'Par un multiple (× 2, × 3…)' },
                    { value: 'unite', label: 'Par l\'unité (÷ 4 puis × 6)' },
                    { value: 'intermediaire', label: 'Par une colonne intermédiaire (4 → 2 → 6)' },
                    { value: 'coefficient', label: 'Avec le coefficient (× 1,5)' }
                ]
            }
        ],
        motsClefs: ['proportionnalité', 'tableau', 'forge', 'recette', 'coefficient', 'unité',
            'multiple', 'colonne', 'boucliers'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.PROBLEMES],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "Le parchemin donne la recette ; la commande dit combien de boucliers forger. Complète le tableau colonne par colonne avec le pavé : touche une case, tape le nombre, puis ✓. Touche une flèche pour écrire ce que tu fais (÷ 2, × 3) : c'est la même opération sur toute la colonne. Une case juste devient verte ; une case fausse s'explique, et tu la reprends. Quand toute la colonne de la commande est juste, le bouclier est forgé."
    },
    {
        // LES POURCENTAGES, DANS L'ORDRE QUE RÉMY A DICTÉ.
        //
        // « Calculer une réduction, calculer une augmentation, se rendre compte
        // que 120 % c'est multiplié par 1,20, que prendre 80 % [c'est] 0,20 [de
        // moins] ; puis des exercices avec des calculs de réduction et le calcul
        // final, des exercices avec des augmentations, puis des exercices avec
        // les taxes […] il faut les explications très simples. »
        //
        // Sept étapes, et le pivot est au milieu. Les quatre dernières — la
        // réduction, le prix soldé, le prix augmenté, la TVA — sont la MÊME
        // multiplication habillée de quatre phrases : c'est ce que l'élève doit
        // finir par voir, et c'est pour cela qu'elles se cochent séparément.
        // Une classe qui découvre ne fait que les trois premières ; une classe
        // qui révise coche tout et retrouve la TVA en dernier.
        id: 'num-pourcentages', title: 'Pourcentages',
        cree: '2026-09-06',
        generatorId: 'num.pourcentages', activityId: 'numpad',
        // LES SEPT MARCHES D'ORIGINE, ÉPINGLÉES. Le générateur en a trois de plus
        // depuis le 7 décembre (la troisième : évolutions successives, prix de
        // départ, taux) ; elles vivent dans « Pourcentages : évolutions », plus
        // bas. Sans cette ligne, toutes les marches étant cochées par défaut, une
        // classe de sixième les aurait reçues dans ses séances déjà faites.
        params: { marches: ['part', 'hausse-coef', 'baisse-coef', 'reduction', 'prix-reduit', 'prix-augmente', 'taxe'] },
        // LA FEUILLE DEMANDE LE CALCUL ET LA PHRASE, PAS LE NOMBRE.
        //
        // Rémy : « Énoncé : Réponds aux questions. Tu écriras le calcul et une
        // phrase réponse. » C'est la différence entre l'écran et le papier :
        // le pavé numérique ne peut recevoir qu'un nombre, la copie reçoit un
        // raisonnement — et c'est le raisonnement qu'on note.
        //
        // Deux lignes pleine largeur, donc : une pour le calcul, une pour la
        // phrase. Le trait s'arrêtait au ras de la question, ce qui laissait
        // trois centimètres pour écrire « 140 × 0,60 = 84, le manteau coûte
        // 84 € ».
        consignePapier: 'Réponds aux questions. Tu écriras le calcul et une phrase réponse.',
        lignesReponsePapier: 2,
        skills: ['num.pourcentage.part', 'num.pourcentage.coefficient', 'num.pourcentage.variation'],
        motsClefs: ['pourcentage', 'réduction', 'solde', 'augmentation', 'TVA', 'taxe',
            'coefficient', 'prix', 'proportionnalité'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.PROBLEMES],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: "Sept étapes, dans l'ordre du chapitre : prendre un pourcentage, "
            + "reconnaître le coefficient d'une hausse puis d'une baisse, calculer une "
            + "réduction, le prix soldé, le prix augmenté, et enfin la TVA. Tout tient sur "
            + "une seule idée : le prix de départ vaut 100 %, donc +20 % se multiplie par "
            + "1,20 et −20 % par 0,80. Les nombres tombent toujours juste — on n'apprend "
            + "pas le sens d'un coefficient en même temps que la division décimale. "
            + "Chaque étape a sa propre façon de répondre : les deux étapes du coefficient "
            + "se posent bien parmi quatre propositions, les calculs de prix se tapent."
    },
    {
        // LES POURCENTAGES DE TROISIÈME. Rémy, remarque 100 : « 2? oui » —
        // combler la 3e avant le brevet (docs/audit-2026-12.md, partie G). Le
        // même générateur que « Pourcentages », avec les marches que le brevet
        // demande et que les sept premières ne posaient pas : deux évolutions
        // de suite (elles se multiplient, et +10 % puis −10 % ne ramènent pas
        // au départ), le prix d'avant (on divise par le coefficient, on ne
        // retire pas le pourcentage du nouveau prix) et le taux d'une évolution
        // (l'écart sur le prix de DÉPART). Le coefficient d'une hausse et d'une
        // baisse ouvre la série : tout le reste s'appuie dessus.
        id: 'num-pourcentages-3e', title: 'Pourcentages : évolutions',
        cree: '2026-12-07',
        generatorId: 'num.pourcentages', activityId: 'numpad',
        // LA CONVERSION D'ABORD, ET LA CALCULATRICE. Rémy, remarque 117 :
        // « d'abord convertir des pourcentages en nombre décimal. Exemple 105%
        // = 1,05. Autoriser la calculatrice ». La marche ouvre la série parce
        // que les marches cochées se jouent dans l'ordre du générateur. Et la
        // calculatrice parce que ce chapitre apprend le SENS d'un coefficient :
        // 140 × 0,85 de tête mesurerait la multiplication, pas l'évolution.
        params: { marches: ['pourcent-decimal', 'hausse-coef', 'baisse-coef', 'successives', 'prix-initial', 'taux-evolution'] },
        calculatrice: true,
        consignePapier: 'Réponds aux questions. Tu écriras le calcul et une phrase réponse. Calculatrice autorisée.',
        lignesReponsePapier: 2,
        skills: ['num.pourcentage.coefficient', 'num.pourcentage.variation'],
        motsClefs: ['pourcentage', 'évolution', 'évolutions successives', 'coefficient multiplicateur',
            'prix initial', 'taux', 'augmentation', 'baisse', 'brevet', 'troisième'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.PROBLEMES],
            niveaux: [TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Six étapes, sur une seule idée : une évolution est une multiplication. "
            + "D'abord, un pourcentage est un nombre : 105 % = 105 ÷ 100 = 1,05, et 5 % = 0,05. "
            + "+20 % se multiplie par 1,20, −20 % par 0,80. Deux évolutions de suite se "
            + "multiplient — +10 % puis −10 %, c'est × 0,99, pas un retour au départ. Pour "
            + "retrouver le prix d'avant, on divise par le coefficient. Et le taux d'une "
            + "évolution, c'est l'écart divisé par le prix de DÉPART."
    },
    {
        // LE POINT À POINT. Les pastilles ne portent pas de numéro : elles
        // portent un CALCUL, et son résultat donne le rang. Chercher « celui
        // qui vaut 13 » retourne le geste habituel — on part du résultat et
        // l'on balaie les opérations — et l'élève calcule vingt fois de tête
        // sans qu'on le lui demande, parce qu'il veut voir l'image.
        id: 'calc-point-a-point',
        jeu: false, title: 'Le Point à Point',
        cree: '2026-08-14',
        activityId: 'point-a-point',
        // SUR LE PAPIER, c'est l'exercice d'origine : on cherche au crayon,
        // on rature, on recommence — ce que l'écran ne remplace pas.
        printable: 'pointapoint', printGeneratorId: 'calc.point-a-point-fiche',
        printParams: { dessin: '', famille: 'melange' },
        consignePapier: 'Relie les points dans l’ordre des résultats.',
        sansRevision: true,
        skills: ['num.calc.recherche'],
        params: { dessin: '', famille: ['melange'], verification: 'immediate' },
        paramSchema: [
            {
                id: 'famille', type: 'multiselect', label: 'Calculs sur les points',
                // LES CALCULS SE COCHENT — remarque 145. Additions ET
                // soustractions, sans les tables, ne se disaient pas : chaque
                // point tire sa famille parmi celles qui sont cochées.
                options: [
                    { value: 'melange', label: 'Mélange — les quatre opérations' },
                    { value: 'addition', label: 'Additions' },
                    { value: 'soustraction', label: 'Soustractions' },
                    { value: 'tables', label: 'Tables de multiplication' },
                    { value: 'doubles', label: 'Doubles et moitiés' }
                ],
                default: ['melange']
            },
            {
                id: 'dessin', type: 'select', label: 'Image à faire apparaître',
                options: [
                    { value: '', label: 'Au hasard — surprise' },
                    { value: 'maison', label: 'La maison (11 points)' },
                    { value: 'poisson', label: 'Le poisson (9 points)' },
                    { value: 'etoile', label: 'L\'étoile (10 points)' },
                    { value: 'voilier', label: 'Le voilier (12 points)' },
                    { value: 'fusee', label: 'La fusée (11 points)' },
                    { value: 'chat', label: 'Le chat (12 points)' },
                    { value: 'cle', label: 'La clé (16 points)' }
                ],
                default: ''
            },
            {
                id: 'verification', type: 'select', label: 'Correction',
                aide: 'Au fur et à mesure, un mauvais point est refusé tout de suite, sans dire '
                    + 'lequel il fallait. À la fin, tout passe et les fautes se découvrent au bout '
                    + ': c\'est un contrôle.',
                options: [
                    { value: 'immediate', label: 'Au fur et à mesure' },
                    { value: 'fin', label: 'À la fin — plus difficile' }
                ],
                default: 'immediate'
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME] },
        instruction: "Les points ne sont pas numérotés : chacun porte un calcul, et son résultat donne son rang. Cherche le calcul qui vaut 1, clique dessus ; puis celui qui vaut 2, et ainsi de suite. Le truc, c'est de ne pas calculer les vingt étiquettes une par une : demande-toi d'abord ce que le nombre cherché peut être — 12, c'est 3 × 4, le double de 6, 10 + 2 — puis balaie le dessin. À la fin, les calculs s'effacent et l'image reste."
    },
    {
        // LES PETITES AILES. Rémy : « J'adorerai le jeu Tiny Wings sur
        // iPhone. »
        //
        // UNE SEULE TOUCHE, ET LES MATHS DANS LE DÉCOR. Poser une question au
        // clavier arrêterait le vol : c'est un jeu à une touche, il doit le
        // rester. Alors une consigne est annoncée — « avale les multiples de
        // 7 » — et les nombres flottent au-dessus des collines. Décider en une
        // fraction de seconde si 63 convient EST le jeu, et c'est exactement
        // l'automatisme qu'on veut installer.
        //
        // LE RELIEF EST UNE SOMME DE SINUS, donc on connaît sa pente ET sa
        // courbure exactement. C'est la courbure qui décide du décollage :
        // suivre le sol demande une accélération vers le bas de v² fois la
        // courbure, et si la gravité ne fournit pas autant, l'oiseau part tout
        // droit. Aucun saut à programmer.
        // BUMPY. Rémy, 5 novembre : « quand j'étais jeune, je jouais à un jeu
        // Bumpy, je l'adorai, c'est un chouette jeu pour ceux qui vont vite et
        // ca fait les réflexes », puis « le A seulement » — la récréation, pas
        // l'arcade qui calcule.
        //
        // PAS DE COMPÉTENCE, pour la même raison qu'aux Petites Ailes juste en
        // dessous : une récréation qui porterait une compétence remplirait le
        // bilan de lignes qui ne mesurent rien. Elle se range en « Adresse et
        // réflexes », hors progression et hors révision.
        id: 'jeu-bumpy', title: 'Mathy',
        // LE NOM EST DE RÉMY (remarque 136) : « Bumpy » est le nom d'un jeu de
        // 1989, qu'il cite plus haut — le principe reste, le nom change.
        cree: '2026-11-05',
        activityId: 'bumpy', skills: [], horsProgression: true,
        sansRevision: true,
        params: {},
        motsClefs: ['mathy', 'balle', 'rebond', 'plateformes', 'arcade', 'réflexe',
            'adresse', 'récréation', 'tableaux'],
        tags: {
            chemin: [TAGS.DOMAINE.DEFIS, TAGS.SOUS_DOMAINE.ADRESSE],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "IL N'Y A RIEN À CALCULER : c'est un jeu d'adresse. La balle rebondit TOUTE SEULE et tu ne peux pas l'arrêter — tu la diriges seulement à gauche et à droite, avec les flèches ou les deux moitiés de l'écran. Il n'y a pas de bouton pour sauter, et c'est toute l'idée du jeu : il faut avoir décidé où aller AVANT qu'elle retombe. LE PANNEAU DE DROITE DIT CE QU'IL TE FAUT : des clés. Quand tu les as toutes, la porte devient verte et tu peux sortir. LES MURS DE COULEUR SE CASSENT quand tu retombes dessus, une case à la fois, par le haut — c'est ainsi qu'on s'ouvre un passage. Les barres grises, elles, ne se cassent pas. ATTENTION AUX PICS ROUGES : ils coûtent une vie. Les fruits ne servent qu'à marquer des points, mais ils sont souvent posés là où c'est risqué. Tu as trois vies, et quand tu en perds une tu reprends le tableau où tu en étais."
    },
    {
        id: 'jeu-boulder-dash', title: 'Boulder Math',
        // LE NOM EST DE RÉMY (remarque 136) : « Boulder Dash » est le nom d'un
        // jeu de 1984 — le principe reste, le nom change.
        cree: '2026-11-05',
        // PAS DE COMPÉTENCE, ET C'EST VOULU. Rémy a choisi « B — la partie » :
        // grand tableau, chronomètre, trois vies, rien de noté. C'est une
        // récréation, comme Bumpy et Les Petites Ailes. Lui accrocher une
        // compétence mentirait deux fois : à l'élève, qui croirait travailler
        // quelque chose, et au professeur, dont le bilan se remplirait de
        // lignes qui ne mesurent rien.
        //
        // ET POURTANT CE N'EST PAS LE MÊME JEU QUE BUMPY. Bumpy est un jeu de
        // RÉFLEXE — on ne peut pas s'arrêter. Boulder Dash est un jeu
        // d'ANTICIPATION : on creuse, un rocher perd son appui, et il nous
        // écrase trois secondes plus tard. C'est, de tous les jeux du
        // catalogue, le plus proche des Pentaminos et de La Traversée.
        activityId: 'boulder-dash', skills: [], horsProgression: true,
        sansRevision: true,
        params: {},
        motsClefs: ['boulder math', 'mine', 'rochers', 'diamants', 'creuser',
            'anticipation', 'arcade', 'réflexe', 'récréation', 'tableaux'],
        tags: {
            chemin: [TAGS.DOMAINE.DEFIS, TAGS.SOUS_DOMAINE.ADRESSE],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "IL N'Y A RIEN À CALCULER : c'est un jeu de mine. Tu creuses la terre avec les quatre flèches, et tu ramasses les diamants bleus. Quand tu en as assez — le compteur te dit combien il en faut — LA PORTE DEVIENT VERTE et tu peux sortir. LES ROCHERS GRIS TOMBENT dès que plus rien ne les retient : tant que tu es dessous, c'est TOI qui les retiens, mais si tu t'en vas vers le bas, le rocher te suit et t'écrase. Alors écarte-toi sur le côté, laisse-le tomber, et passe après. Tu peux aussi POUSSER un rocher sur le côté, à condition que la case d'après soit libre. Un chronomètre tourne, et tu as trois vies."
    },
    {
        id: 'jeu-petites-ailes',
        revisions: [
            {
                date: '2026-11-23',
                quoi: 'LES GRAINES DANS LA COURBE, LE VOL PLANÉ PLUS LONG — Rémy : « les '
                    + 'bonus devraient être dans la courbure […] ce serait cool que entre '
                    + 'les mondes le vol plané soit encore plus long ». Les graines suivent '
                    + 'le fond du creux à 34 pixels du sol au lieu d’y faire une arche : '
                    + 'on les ramasse en glissant, plus en sautant. Le vol plané passe de '
                    + '2,15 à 3,1 secondes et de 2 840 à 4 270 pixels ; la mer s’élargit '
                    + 'avec, pour que la traversée se mérite toujours.'
            },
            {
                date: '2026-11-22',
                quoi: 'LE JEU EST REFAIT — Rémy, en envoyant un Tiny Wings complet écrit '
                    + 'ailleurs : « je préfère ce tiny wings […] Tu refais tout le jeu à '
                    + 'partir de ce que j’ai donné. Avant la fin d’un monde je veux juste '
                    + 'une plus longue descente et un tremplin qui permet de faire un '
                    + 'super long saut. Ne mets pas le son. » Les mondes deviennent des '
                    + 'ÎLES séparées par la mer, le relief est peint en strates parallèles '
                    + 'à la colline, et la nuit ne court plus derrière l’oiseau : le jour '
                    + 'PASSE, et chaque mer franchie sans toucher l’eau en rend. Mesuré : '
                    + 'le bon geste tient 174 s contre 55 à celui qui ne fait rien, et son '
                    + 'saut de fin d’île porte à 3 000 pixels contre 2 100.'
            },
            {
                date: '2026-11-17',
                quoi: 'SEPT MONDES DE PLUS — Rémy : « rajoute des mondes kawai, '
                    + 'fantaisiste et 5 de ton choix ». Le pays kawaï, le royaume '
                    + 'fantaisiste, la banquise, les terres de braise, la canopée, le '
                    + 'désert de sel et la mer de nuages. Les six premiers continuent de '
                    + 'monter en difficulté ; les sept nouveaux VARIENT — mesuré : au-delà '
                    + 'du sixième, un relief plus dur ralentit tellement l’oiseau que la '
                    + 'nuit ne peut plus accélérer, et la pente y touche déjà la borne de '
                    + 'la falaise.'
            }
        ], title: 'Les Petites Ailes',
        cree: '2026-08-25',
        // PAS DE COMPÉTENCE, ET C'EST VOULU. Rémy : « n'en fais pas un jeu
        // mathématiques […] c'est plus un jeu de réflexe ». Lui accrocher une
        // compétence pour la forme mentirait deux fois : à l'élève, qui
        // croirait travailler quelque chose, et au professeur, dont le bilan se
        // remplirait de lignes qui ne mesurent rien. C'est une récréation, elle
        // se range en « Adresse et réflexes ».
        activityId: 'petites-ailes', skills: [], horsProgression: true,
        sansRevision: true,
        params: {},
        motsClefs: ['petites ailes', 'tiny wings', 'oiseau', 'collines', 'vol', 'arcade',
            'réflexe', 'adresse', 'mondes', 'vitesse', 'récréation'],
        tags: {
            chemin: [TAGS.DOMAINE.DEFIS, TAGS.SOUS_DOMAINE.ADRESSE],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "UNE SEULE TOUCHE, et il n'y a rien à calculer : c'est un jeu d'adresse. Appuie — clic, doigt ou barre d'ESPACE — pour PLONGER, relâche pour planer. Appuie dans la DESCENTE : c'est là, et nulle part ailleurs, que la vitesse se fabrique. Relâche avant le sommet : la bosse te met en l'air, et tu sautes toute la côte suivante — rester collé au sol te fait payer chaque montée. Au bout de chaque ÎLE t'attendent un très haut sommet, une immense descente et un tremplin : plonge dans la descente, et le tremplin t'envoie par-dessus la mer d'un seul vol. Traverser sans toucher l'eau te rend beaucoup de jour ; ricocher sur les vagues t'en rend deux fois moins. Et il faut se dépêcher, parce que LE SOLEIL DESCEND : regarde-le traverser le ciel, et la barre en haut de l'écran. Quand LA NUIT tombe, l'oiseau se pose et la partie s'arrête. Il y a TREIZE îles, chacune avec son relief et ses couleurs : les dunes, les collines, les crêtes, la montagne, le grand large, le pays de nuit, le pays kawaï, le royaume fantaisiste, la banquise, les terres de braise, la canopée, le désert de sel au couchant, et tout en haut la mer de nuages. Les graines dorées se ramassent au fond des creux ; les éclats de soleil, eux, ne s'attrapent qu'en volant."
    },
    {
        // ── LE PLATEAU DES NOMBRES, DANS LE CATALOGUE ─────────────────────
        //
        // RÉMY : « j'aimerai bien avoir les jeux plateaux dispo/demo dans les
        // derniers jeux ». Il ne vivait que dans sa barre de pilotage — ouvrir
        // une classe, aller au direct, trouver l'onglet. Le voici là où l'on
        // cherche un exercice.
        //
        // SA RÈGLE EST DE RÉMY, mot pour mot : « sur le plateau chaque joueur
        // porte un chiffre […] il y a un 56 sur le plateau et il faut qu'il se
        // retrouve pour prendre le 56 », puis « Si c'est un rouge et un bleu
        // qui se rejoignent les points sont partagés ».
        //
        // LA COMPÉTENCE EST CELLE DU FACTEUR MANQUANT, et ce n'est pas un
        // rapprochement de façade : porter 7 et chercher QUI porte le 8 pour
        // prendre le 56, c'est résoudre 7 × ? = 56 en mobilisant la table —
        // la définition même de cette compétence. (En réglage « + », c'est
        // l'addition qu'on travaille ; le réglage par défaut est « × », et
        // c'est lui que la compétence décrit.)
        id: 'calc-plateau-nombres', title: 'Le Plateau des Nombres',
        cree: '2026-11-11',
        activityId: 'plateau-nombres',
        skills: ['num.mult.facteur-manquant'],
        // PAS DE FICHE PAPIER, et ce n'est pas un manque : le jeu est une
        // RENCONTRE entre deux élèves sur une case. Sur le papier, il ne
        // resterait qu'une table de multiplication — qui existe déjà, en mieux.
        sansRevision: true,
        // LES RÉGLAGES SONT CEUX DE LA BARRE DE PILOTAGE, dans le même ordre et
        // avec les mêmes mots : le professeur qui a réglé sa partie en classe
        // doit retrouver ses repères ici, et inversement.
        //
        // `id`, PAS `key` : déclarés `key:`, que le panneau ne lit pas, les six
        // réglages s'écrivaient sous le nom « undefined » (mesuré le 9
        // décembre) et le jeu n'en recevait aucun — « table de 7 » donnait
        // toutes les tables.
        //
        // ET LES TABLES SE COCHENT. Rémy, remarque 145 : « je peux avoir envie
        // de faire la marche 4 et 6 ». Le menu offrait une table, toutes, ou
        // deux paquets tout faits (« les dures », « les petites ») ; la 7 et
        // la 8 sans la 6 ne se disaient pas. Les grands nombres, qui ne sont
        // pas une table, deviennent une case à part.
        paramSchema: [
            {
                id: 'tables', label: 'Les tables', type: 'multiselect',
                default: [2, 3, 4, 5, 6, 7, 8, 9], options: [2, 3, 4, 5, 6, 7, 8, 9],
                aide: 'Un nombre se pose sur le plateau s’il appartient à une table cochée : '
                    + '56 sort pour la 7 comme pour la 8. Rien de coché : toutes.'
            },
            // L'ENTRAÎNEMENT PAS À PAS. Rémy : « il faut un mode entrainement où
            // l'élève s'entraine tout seul et ou on explique, étape par étape
            // car ils n'ont pas compris ». Par défaut, l'élève choisit. En
            // DEUXIÈME : le premier reste « ce qu'on travaille » (les tables).
            {
                id: 'mode', label: 'À l’ouverture', type: 'select', default: 'choix',
                options: [
                    { value: 'choix', label: 'l’élève choisit' },
                    { value: 'entrainement', label: 'entraînement pas à pas' },
                    { value: 'partie', label: 'la partie directement' }
                ],
                aide: 'L’entraînement explique étape par étape comment trouver le nombre qui manque '
                    + '(7 × ? = 56), puis fait jouer huit manches seul, sans chrono.'
            },
            {
                id: 'grands', label: 'Seulement au-delà de 50', type: 'checkbox', default: false,
                aide: 'Ne garde que les résultats plus grands que 50 — la plage où les tables '
                    + 'cessent d’être des réflexes.'
            },
            {
                id: 'operation', label: 'L\u2019opération',
                type: 'select', default: '\u00d7',
                options: [
                    { value: '\u00d7', label: '\u00d7 multiplication' },
                    { value: '+', label: '+ addition' }
                ]
            },
            {
                id: 'style', label: 'Comment on change de nombre',
                type: 'select', default: 'question',
                options: [
                    { value: 'question', label: 'en répondant' },
                    { value: 'jetons', label: 'en ramassant' },
                    { value: 'libre', label: 'librement' }
                ]
            },
            {
                id: 'penalite', label: 'Ce que coûte une erreur',
                type: 'select', default: 'fige',
                options: [
                    { value: 'fige', label: 'figé 4 s' },
                    { value: 'points', label: '\u221220 points' },
                    { value: 'deux', label: 'figé ET \u221220' },
                    { value: 'aucune', label: 'sans pénalité' }
                ]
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
                type: 'select', default: 180,
                options: [
                    { value: 120, label: '2 minutes' },
                    { value: 180, label: '3 minutes' },
                    { value: 300, label: '5 minutes' }
                ]
            }
        ],
        params: { mode: 'choix', tables: [2, 3, 4, 5, 6, 7, 8, 9], grands: false, operation: '\u00d7',
                  style: 'question', penalite: 'fige', joueurs: 12, secondes: 180 },
        motsClefs: ['plateau', 'tables', 'multiplication', 'équipes', 'à plusieurs',
            'jeu de classe', 'rencontre', 'facteur manquant', 'décomposition'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.CALCUL_MENTAL],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: "TU PORTES UN NOMBRE, écrit dans ton rond. Des nombres sont posés sur le terrain. Pour en prendre un, il faut être DEUX dessus, et que vos deux nombres le donnent : 7 et 8 prennent le 56. À TROIS, ça vaut le double — 2, 4 et 7 prennent le 56 aussi. Si un Bleu et un Orange se retrouvent, les points sont PARTAGÉS entre les deux équipes : on n'est donc jamais bloqué faute de coéquipier. Pour te déplacer : POSE LE DOIGT sur le terrain et ton rond vient vers lui, ou tiens les flèches du clavier, ou la manette du bas. L'écran te dit ce qu'il manque sous tes pieds : « 56 — il manque un 8 ». Les autres ronds sont tenus par l'ordinateur : ils lisent le plateau avec les mêmes règles que toi, et ils se trompent aussi. PAS COMPRIS ? Choisis « S'entraîner, pas à pas » : une leçon de sept étapes, puis huit manches seul, sans chrono, où chaque essai à côté est expliqué."
    }
];

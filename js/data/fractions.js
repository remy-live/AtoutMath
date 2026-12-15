import { TAGS } from './tags.js';

// Domaine entièrement nouveau, ajouté sans écrire un seul moteur de jeu :
// trois générateurs et trois lignes de catalogue. C'est la démonstration
// concrète de ce que le contrat Item apporte — auparavant, chaque notion
// impliquait un fichier de jeu dédié.

export const fractionsExercises = [
    {
        // LA FRACTION SUR LA DROITE GRADUÉE — sixième, bloc 10 de sa
        // progression.
        //
        // « La Loupe sur la Droite » existait déjà, mais elle ne place que des
        // DÉCIMAUX, et son axe écrit ses graduations en décimaux. Trois choses
        // changent ici, et aucune n'est un réglage : l'axe n'a plus dix
        // intervalles mais autant que le dénominateur, l'étiquette est une
        // fraction EMPILÉE, et la réponse se choisit au lieu de se taper —
        // « 3/4 » au pavé numérique n'est pas une réponse, c'est une
        // négociation avec le clavier.
        //
        // ET C'EST LÀ QU'ON VOIT QU'UNE FRACTION EST UN NOMBRE. Beaucoup
        // d'élèves de sixième la lisent comme deux nombres superposés ; posée
        // sur une droite, entre 0 et 1, elle prend une PLACE — et le palier
        // « au-delà de 1 » achève de le montrer.
        id: 'frac-graduation',
        cree: '2026-10-21',
        consignePapier: 'Écris la fraction de chaque point.',
        // DEUX AXES DE FRONT, comme la droite des décimaux. MESURÉ : à un seul
        // par rangée, la feuille portait DEUX axes et deux tiers de blanc ;
        // à deux, elle en porte dix, chacun lisible. C'est Rémy qui a posé la
        // règle, sur cet exercice-là : « car là ça gâche du papier ».
        colonnesPapier: 2,
        title: 'La Fraction sur la Droite',
        generatorId: 'frac.graduation', activityId: 'bubbles',
        // SUR LE PAPIER, C'EST LE MÊME RENDU QUE LA DROITE DES DÉCIMAUX : un
        // axe, ses crans, deux ou trois croix nommées, et une ligne par point.
        // Il a appris à compter autre chose que dix intervalles et à écrire
        // une fraction empilée dans le corrigé.
        printable: 'graduation',
        motsClefs: ['fraction', 'droite graduée', 'abscisse', 'partage', 'unité', 'numérateur', 'dénominateur'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.FRACTIONS], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "L'unité, c'est le segment de 0 au trait suivant. Le DÉNOMINATEUR dit en combien de parts égales on l'a coupée : compte les INTERVALLES d'une unité, jamais les traits. Le NUMÉRATEUR dit combien d'intervalles on parcourt depuis 0. Le réglage des paliers ajoute les dénominateurs jusqu'à dix, puis les fractions qui dépassent 1 — car une fraction est un nombre, et rien ne l'oblige à rester sous l'unité."
    },
    {
        // Le réglage « Dénominateurs » EST la progression : identiques d'abord
        // (on compare les numérateurs, rien d'autre), puis différents. C'était
        // deux entrées de catalogue pour ce seul mot ; on part du plus facile,
        // et le professeur ouvre quand la classe est prête.
        id: 'frac-compare',
        cree: '2026-07-28',
        consignePapier: "Compare : écris <, = ou >.",
        colonnesPapier: 5,
        title: 'Duel de Fractions',
        generatorId: 'frac.compare', activityId: 'signs',
        params: { memeDenominateur: 'identiques', maxDen: 10 },
        motsClefs: ['même dénominateur', 'comparer', 'numérateur'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.FRACTIONS], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Compare les deux fractions et choisis le bon signe : <, = ou >. "
            + "Tant que les dénominateurs sont identiques, il suffit de comparer les numérateurs ; "
            + "le réglage « Dénominateurs » fait passer aux dénominateurs différents."
    },
    {
        // RÉMY : « il n'y a pas d'addition de fraction avec dénominateur
        // multiple ou ppcm non ? »
        //
        // IL Y EN AVAIT, mais pas ici — et c'est ICI qu'il a cherché. Mesuré
        // dans la fenêtre de choix : en tapant « addition de fractions », cet
        // exercice est le PREMIER résultat, et il ne faisait que le même
        // dénominateur, pour toujours, sans réglage. « Poser une Addition de
        // Fractions », qui va jusqu'au PPCM, arrivait en troisième — et son
        // titre s'entend comme une variante de présentation, pas comme un champ
        // plus large.
        //
        // IL FAIT MAINTENANT LES QUATRE MARCHES, et le défaut reste le même
        // dénominateur : une séance préparée avant ce jour ne doit pas se mettre
        // à poser des PPCM dans le dos du professeur.
        id: 'frac-add',
        cree: '2026-07-28',
        revisions: [{
            date: '2026-11-12',
            quoi: 'Les quatre marches du dénominateur commun — même dénominateur, un '
                + 'dénominateur multiple de l\'autre, premiers entre eux, il faut chercher le '
                + 'PPCM — au lieu du seul même dénominateur. C\'est le pendant RAPIDE de '
                + '« Poser une Addition de Fractions » : on ne convertit pas ligne par ligne, '
                + 'on reconnaît parmi quatre propositions, dont les leurres portent les '
                + 'erreurs du chapitre.'
        }],
        // VRAIE AUX QUATRE MARCHES. Une consigne papier est une chaîne, pas
        // une fonction : elle ne sait pas quelle marche a été cochée. « Quand il
        // le faut » ne ment donc ni sur 3/8 + 2/8, ni sur 1/4 + 5/6.
        consignePapier: "Additionne les fractions. Mets-les au même dénominateur quand il le faut.",
        colonnesPapier: 4,
        title: 'Addition de Fractions',
        generatorId: 'frac.add', activityId: 'bubbles',
        params: { marches: ['meme'], maxDen: 12 },
        // SANS CES MOTS, L'EXERCICE NE SE TROUVE PAS PAR CE QU'IL SAIT FAIRE.
        // Mesuré : en cherchant « ppcm », il n'était pas dans les résultats,
        // alors que la recherche lit les mots clefs.
        motsClefs: ['PPCM', 'dénominateur commun', 'dénominateur multiple',
            'même dénominateur', 'additionner', 'mettre au même dénominateur'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.FRACTIONS],
            niveaux: [TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: "Additionne les deux fractions et choisis le bon résultat. Le réglage "
            + "« Les marches travaillées » décide de la difficulté du dénominateur : identique "
            + "des deux côtés, multiple de l'autre (6 est déjà dans la table de 3), premiers "
            + "entre eux (3 et 4 se rencontrent à 12), ou à chercher (4 et 6 se rencontrent à "
            + "12, pas à 24). Le résultat est donné brut, sans simplification — comme dans "
            + "« Poser une Addition de Fractions », où le même calcul s'écrit ligne par ligne."
    },
    {
        // MULTIPLIER DES FRACTIONS — Rémy : « on fait les multiplications de
        // fractions avec et sans décomposition ».
        //
        // LA RÈGLE EST LA PLUS FACILE DU CHAPITRE, ET C'EST LE PIÈGE. Pour
        // additionner il faut un dénominateur commun ; pour multiplier, on
        // multiplie en haut et en bas, et c'est tout. L'élève l'applique dès la
        // première question. Ce qu'il ne sait pas faire, c'est s'ARRÊTER avant
        // de calculer — et c'est cela que le réglage sépare.
        //
        //   3/4 × 8/9 = (3 × 8)/(4 × 9) = 24/36 = 2/3      ← il faut trouver 12
        //   3/4 × 8/9 = (3 × 8)/(4 × 9) = 2/3              ← on barre d'abord
        //
        // Le même résultat par les deux chemins, et pas le même travail : à
        // droite on cherche un PGCD sur des nombres à deux chiffres, à gauche
        // on reconnaît des facteurs déjà écrits. C'est la seule méthode qui
        // tienne quand les nombres grandissent, et c'est pour cela qu'on
        // l'apprend AVANT d'en avoir besoin. Le corrigé montre donc toujours
        // les deux.
        //
        // ON COMMENCE SANS. La règle d'abord, seule ; la diagonale ensuite,
        // quand elle n'est plus qu'une économie et non une deuxième idée à
        // tenir en même temps que la première.
        id: 'frac-produit', title: 'Multiplier des Fractions',
        cree: '2026-09-05',
        // LA CONSIGNE VAUT POUR LES DEUX RÉGLAGES. Vu sur la feuille imprimée
        // du cas de sixième : « Simplifie avant de multiplier quand c'est
        // possible » au-dessus de vingt « 3 × 1/2 », où rien ne se simplifie
        // jamais. Une consigne fausse envoie l'élève chercher ce qui n'existe
        // pas, et c'est pire qu'une consigne absente.
        consignePapier: 'Calcule. Avec deux fractions, on peut simplifier en diagonale avant '
            + 'de multiplier ; avec un entier, le dénominateur ne bouge pas.',
        colonnesPapier: 4,
        generatorId: 'frac.produit', activityId: 'bubbles',
        params: { decomposition: 'sans', maxDen: 9, maxNum: 10, facteurs: 'deux-fractions' },
        motsClefs: ['multiplier des fractions', 'produit de fractions', 'simplifier avant',
            'décomposition', 'barrer en diagonale', 'fraction par un entier'],
        // ET IL DESCEND JUSQU'À LA SIXIÈME, par le réglage « Ce qu'on
        // multiplie ». RÉMY, dix-huitième bloc de sa progression de sixième :
        // « multiplier une fraction par un nombre ».
        //
        // LE CAS DE SIXIÈME N'EST PAS UNE VERSION FACILE DU CAS DE CINQUIÈME :
        // « 3 × 2/5 », c'est « 2/5 + 2/5 + 2/5 ». Le nombre de parts est
        // multiplié, leur TAILLE ne change pas — donc le dénominateur ne bouge
        // pas. Un élève qui écrit 6/15 n'a pas raté une règle de calcul : il a
        // cru que le 3 agissait sur les deux étages. Les leurres, les indices
        // et le corrigé sont donc les siens, et non ceux du produit de deux
        // fractions.
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.FRACTIONS],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: 'LE RÉGLAGE « Ce qu\'on multiplie » OUVRE LE CAS DE SIXIÈME : une '
            + 'fraction par un ENTIER. Ce n\'est pas le même geste. 3 × 2/5, c\'est '
            + '2/5 + 2/5 + 2/5 : on prend trois fois deux cinquièmes. Le NOMBRE de parts est '
            + 'multiplié, leur TAILLE ne change pas — donc le dénominateur ne bouge pas, et '
            + 'la réponse est 6/5. Qui écrit 6/15 a multiplié les deux étages, et retombe sur '
            + '2/5, c\'est-à-dire le nombre de départ : la multiplication n\'aurait servi à '
            + 'rien. '
            + 'Multiplier deux fractions ne demande AUCUN dénominateur commun — c\'est '
            + 'ce qui la sépare de l\'addition, et ce qu\'on oublie le plus vite. On multiplie '
            + 'les numérateurs entre eux, les dénominateurs entre eux : 2/3 × 5/7 = 10/21. Le '
            + 'réglage « Décomposer avant de calculer » change ce qui se passe ensuite. Sans, '
            + 'rien ne se croise et le calcul est fini. Avec, un facteur du haut se retrouve '
            + 'en bas — 3/4 × 8/9 — et il faut le BARRER avant de multiplier : 3 avec 9, 4 '
            + 'avec 8, il reste 2/3. Tu peux aussi multiplier d\'abord et simplifier après : '
            + 'tu trouveras 24/36, et il faudra chercher que 24 et 36 ont 12 en commun. Le '
            + 'résultat est le même, le travail non — et sur des nombres plus grands, seule '
            + 'la première méthode reste faisable.'
    },
    {
        // « 3/2 = 33/… » — l'exemple est de Rémy, et il est bien choisi : la
        // fraction est IMPROPRE, donc la bande dépasse l'unité, et le facteur
        // (11) n'est pas dans les petites tables. On ne s'en tire pas de tête.
        //
        // ON COMPTE D'ABORD, ON MULTIPLIE ENSUITE. Rémy : « tu peux mettre les
        // bandes l'une en dessous de l'autre et découper la seconde bande,
        // l'élève aura juste à compter dans un premier temps (2-3 questions),
        // et après tu les enlèves pour qu'il multiplie ». Les deux longueurs
        // coloriées s'arrêtent alors à la même abscisse : l'élève CONSTATE que
        // 1/3 et 4/12 sont la même chose avant qu'on lui demande de le
        // démontrer. Puis les bandes s'en vont, et il ne reste que les deux
        // flèches de multiplication, en haut et en bas, portant le même
        // facteur — la notation du cahier.
        id: 'frac-egalite', title: 'L\'Égalité à Compléter',
        cree: '2026-08-20',
        consignePapier: 'Complète l\'égalité entre les deux fractions.',
        colonnesPapier: 4,
        generatorId: 'frac.egalite', activityId: 'fraction-egalite',
        // De petits dénominateurs de départ et un facteur dans les tables : la
        // bande reste LISIBLE. À 9 × 12, on tombe sur 14/9 = 126/81, où les
        // traits se serrent au point de ne plus rien montrer — et où l'exercice
        // n'est plus la règle des fractions mais une multiplication à deux
        // chiffres. Le professeur peut ouvrir, le défaut reste montrable.
        params: { sens: 'agrandir', trou: 'les-deux', maxFacteur: 10, maxBase: 6, bandes: 3 },
        motsClefs: ['fractions égales', 'fraction équivalente', 'produit en croix', 'simplifier'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.FRACTIONS],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        revisions: [{
            date: '2026-08-20',
            quoi: 'Les bandes sont l\'une AU-DESSUS de l\'autre et la seconde est découpée : '
                + 'les deux longueurs coloriées s\'arrêtent à la même abscisse, et les premières '
                + 'questions se répondent en COMPTANT. Après trois questions (réglable) les '
                + 'bandes s\'en vont et il ne reste que les deux flèches de multiplication, en '
                + 'haut et en bas, qui portent le même facteur.'
        }],
        instruction: 'Les trois premières questions se répondent en COMPTANT : les deux bandes '
            + 'font la même longueur, le coloriage s\'arrête au même endroit, et la seconde est '
            + 'juste coupée plus fin. Ensuite les bandes disparaissent et il reste les deux '
            + 'flèches : le facteur se lit du côté où les deux nombres sont écrits, et la flèche '
            + 'd\'en face dit qu\'on applique le MÊME de l\'autre côté. Le réglage « Questions '
            + 'avec les bandes » allonge ou supprime la phase du comptage ; « Dans quel sens » '
            + 'fait passer de la multiplication à la division.'
    },

    {
        // PAR COMBIEN ? — Rémy : « il faudrait un exercice du style 2/3 = 22/…
        // On demande par combien il faut multiplier ou diviser. Toujours les
        // fractions en colonnes. »
        //
        // C'EST LA MARCHE QUE « L'ÉGALITÉ À COMPLÉTER » ENJAMBE, et il faut un
        // exercice à part pour elle. Devant 2/3 = 22/…, un élève à qui l'on
        // demande le dénominateur peut arriver au bon nombre par plusieurs
        // chemins, dont un mauvais qui marche souvent : ajouter la même
        // différence en haut et en bas (2 → 22, donc 3 → 23), ou essayer les
        // tables jusqu'à tomber juste. Lui demander LE FACTEUR ne laisse qu'un
        // chemin — lire la ligne écrite des deux côtés, et voir par combien on
        // passe de l'un à l'autre.
        //
        // ET C'EST LE GESTE DE TOUT LE CHAPITRE. Mettre au même dénominateur,
        // simplifier, comparer deux fractions, additionner : à chaque fois on
        // cherche par combien multiplier. Un exercice qui ne travaille que cela
        // se fait en cinq minutes et débloque tout le reste.
        id: 'frac-facteur', title: 'Par Combien ?',
        cree: '2026-09-05',
        consignePapier: 'Par combien faut-il multiplier (ou diviser) pour passer d\'une '
            + 'fraction à l\'autre ?',
        colonnesPapier: 4,
        // L'ÉGALITÉ FLÉCHÉE, PAS LE PAVÉ. Rémy : « l'élève doit taper dans les
        // cases des flèches ». Le pavé numérique posait la réponse dans un
        // écran noir à côté de la figure ; ici le nombre s'écrit sur l'arc, à
        // sa place, et la seconde étape n'ajoute qu'une case de plus.
        generatorId: 'frac.facteur', activityId: 'egalite-fleches',
        // On multiplie d'abord, et seulement : c'est le geste dont on se sert
        // pour mettre au même dénominateur. La division est le même
        // raisonnement lu à l'envers, et elle attend d'être demandée.
        params: { sens: 'agrandir', trou: 'les-deux', maxFacteur: 12, maxBase: 9 },
        motsClefs: ['fraction équivalente', 'par combien', 'multiplier', 'simplifier',
            'même dénominateur'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.FRACTIONS],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: 'Les deux fractions sont ÉGALES, et les deux flèches disent comment on '
            + 'passe de l\'une à l\'autre : celle du haut relie les numérateurs, celle du bas '
            + 'relie les dénominateurs. Elles portent le MÊME nombre, et c\'est lui qu\'on te '
            + 'demande — de 2 à 22, on multiplie par 11, donc en bas aussi. Que les deux lignes '
            + 'suivent le même nombre, c\'est exactement ce qui fait qu\'une fraction ne change '
            + 'pas de valeur. Quand les nombres RAPETISSENT, on divise — c\'est le même '
            + 'raisonnement à l\'envers.'
    },
    {
        // EST-CE LA MÊME FRACTION ? — Rémy : « je ne veux pas de duel, juste un
        // exercice d'égalité de fractions à dénominateur multiple ».
        //
        // C'est le pendant des deux exercices d'à côté, et il pose la question
        // dans l'autre sens. « L'Égalité à Compléter » et « Par Combien ? »
        // affichent un signe = : l'élève SAIT que les deux fractions sont
        // égales et cherche comment. Ici on ne lui dit rien, les deux fractions
        // sont écrites en entier, et c'est à lui de trancher — donc de faire le
        // geste pour de bon.
        //
        // UN DÉNOMINATEUR MULTIPLE DE L'AUTRE, ET C'EST LE POINT : aucun PPCM à
        // chercher, le dénominateur commun est déjà écrit, il est le plus grand
        // des deux. Toute la difficulté tient dans le geste — multiplier le
        // haut ET le bas — et dans les quatre façons de le rater : ajouter le
        // même nombre des deux côtés, ne multiplier qu'une ligne, se tromper
        // d'un cran de table, ou se tromper d'une part. Chacune est une erreur
        // de copie, donc chacune se NOMME quand l'élève tombe dedans.
        //
        // ON COMMENCE PAR AGRANDIR, avec un facteur dans les tables. C'est le
        // geste du cours ; simplifier demande de trouver le facteur au lieu de
        // le lire, et attend d'être demandé.
        id: 'frac-egales', title: 'Est-ce la Même Fraction ?',
        cree: '2026-09-05',
        consignePapier: 'Ces deux fractions sont-elles égales ? Entoure OUI ou NON, '
            + 'et justifie en une ligne.',
        // DEUX COLONNES, et c'est ce que la feuille compose vraiment : deux
        // fractions empilées, « OUI ou NON » et la ligne de justification ne
        // tiennent pas trois fois dans une largeur de page.
        colonnesPapier: 2,
        lignesReponse: 1,
        generatorId: 'frac.egales', activityId: 'buttons',
        params: { sens: 'agrandir', maxFacteur: 10, maxBase: 8 },
        motsClefs: ['fractions égales', 'fraction équivalente', 'même dénominateur',
            'dénominateur multiple', 'vrai ou faux'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.FRACTIONS],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME]
        },
        instruction: 'Deux fractions sont écrites, et l\'un des dénominateurs est dans la '
            + 'table de l\'autre : 12, c\'est 4 × 3. Il n\'y a donc pas de dénominateur '
            + 'commun à chercher, il est déjà là. Prends la fraction en quarts, multiplie '
            + 'son numérateur ET son dénominateur par 3, et compare ce que tu obtiens à '
            + 'l\'autre fraction. Attention : les fausses ne sont pas au hasard. Ce sont '
            + 'les quatre erreurs qu\'on fait vraiment — avoir ajouté le même nombre en '
            + 'haut et en bas au lieu de multiplier, n\'avoir multiplié que le '
            + 'dénominateur, s\'être trompé d\'un cran dans la table, ou s\'être trompé '
            + 'd\'une seule part. La dernière ne se voit pas : il faut poser le calcul.'
    },
    {
        // L'ATELIER DU PRODUIT — Rémy, après avoir essayé le QCM : « je trouve
        // que multiplier des fractions en barrant en diagonale n'est pas
        // clair, il faut pouvoir décomposer les nombres, mais un QCM ce n'est
        // pas terrible. »
        //
        //   On écrit la multiplication, on a : 33/22 × 45/25
        //   On clique sur le 33 et il apparaît (… × …)/22 × 45/25
        //   On a un bouton décomposer ou barrer ; barrer permet de barrer les
        //   mêmes nombres en haut et en bas. Dans un premier temps, on peut
        //   appeler la table de Pythagore pour chercher le nombre.
        //
        // LE QCM DEMANDAIT LE RÉSULTAT, ET C'ÉTAIT LE DÉFAUT. On pouvait le
        // trouver en multipliant tout puis en simplifiant à la fin —
        // c'est-à-dire par la méthode qu'on voulait justement faire
        // abandonner. « Barrer en diagonale » n'était qu'un conseil dans un
        // corrigé qu'on lit après coup. Ici décomposer et barrer sont les
        // seuls gestes offerts : la méthode n'est plus racontée, elle est
        // faite. « Multiplier des Fractions » reste à côté, pour la classe qui
        // travaille la règle seule sans l'atelier.
        //
        // LES FRACTIONS NE SONT PLUS IRRÉDUCTIBLES, et c'est le point. 33/22
        // se simplifie déjà tout seul : dans un produit posé, on ne distingue
        // plus « simplifier dans une fraction » de « simplifier en diagonale ».
        // Il n'y a qu'un numérateur, qu'un dénominateur, et des facteurs qui
        // se barrent où qu'ils soient — ce que la barre de fraction veut dire,
        // et que le QCM cachait.
        id: 'frac-produit-pose', title: 'Poser un Produit de Fractions',
        cree: '2026-09-06',
        consignePapier: 'Décompose, barre les facteurs communs, puis écris le résultat.',
        // DEUX COLONNES, PAS TROIS. Rémy : « ne mets que deux colonnes par défaut
        // (on peut en ajouter) sur le pdf ». Une multiplication de fractions
        // POSÉE s'écrit en hauteur — numérateurs, dénominateurs, la
        // simplification — et trois colonnes serraient chaque calcul dans un
        // tiers de page. Le réglage reste, pour une fiche de révision rapide.
        colonnesPapier: 2,
        lignesReponse: 2,
        generatorId: 'frac.produit-pose', activityId: 'produit-pose',
        params: { maxFacteur: 11 },
        motsClefs: ['multiplier des fractions', 'décomposer', 'barrer', 'simplifier avant',
            'table de Pythagore', 'produit de fractions'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.FRACTIONS],
            niveaux: [TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: 'Une multiplication de fractions n\'a qu\'UN numérateur et qu\'UN '
            + 'dénominateur : tout ce qui est en haut se multiplie, tout ce qui est en bas '
            + 'aussi, et la barre du milieu ne sépare pas deux mondes. Un nombre qui se '
            + 'trouve en haut ET en bas se barre — le diviser des deux côtés par lui-même ne '
            + 'change rien. Deux boutons, et c\'est tout l\'outillage. DÉCOMPOSER ouvre un '
            + 'nombre en deux facteurs à écrire : clique sur 33, il devient « … × … », tu '
            + 'écris 3 et 11. BARRER raye le même nombre en haut et en bas : clique-le d\'un '
            + 'côté, puis de l\'autre. Quand plus rien ne se barre, tu multiplies ce qui '
            + 'reste. La table de Pythagore est là si tu cherches dans quelle multiplication '
            + 'un nombre apparaît : choisis-le d\'abord, elle allumera ses cases. Et 45 = 5 × 9 '
            + 'ou 45 = 3 × 15 : les deux sont justes, la table est une aide, pas une règle.'
    },
    {
        // « UN EXERCICE D'ADDITION DE FRACTIONS PROGRESSIF », puis, après essai
        // des bandes : « je ne suis pas convaincu par les bandes pour les
        // fractions, on va proposer l'addition de fraction sans support visuel,
        // car on peut tomber sur des choses incohérentes ». Il a raison : passé
        // une vingtaine de parts, le dessin devient une hachure — une image qui
        // cesse de montrer au moment où le calcul devient difficile n'aide
        // personne.
        //
        // L'addition se POSE donc, ligne par ligne, sur le modèle qu'il a écrit
        // lui-même : le dénominateur commun, par quoi multiplier chaque
        // fraction, les deux fractions converties, puis le calcul. Chaque ligne
        // se valide avant que la suivante s'ouvre.
        //
        // L'AIDE EST LA TABLE DE PYTHAGORE — son idée : la ligne des 4 et celle
        // des 3 se rencontrent en 12, et le premier rendez-vous est le
        // dénominateur commun. C'est aussi pour elle que les dénominateurs
        // restent entre 2 et 10.
        id: 'frac-somme-posee', title: 'Poser une Addition de Fractions',
        cree: '2026-08-20',
        consignePapier: 'Mets au même dénominateur, puis calcule.',
        colonnesPapier: 2,
        generatorId: 'frac.somme-progressive', activityId: 'fraction-somme',
        // « Pas besoin de simplifier dans un premier temps » : le résultat brut
        // suffit, et mettre au même dénominateur est déjà tout l'exercice.
        params: { operation: 'somme', simplifier: 'non', maxDen: 10 },
        motsClefs: ['PPCM', 'dénominateur commun', 'additionner', 'soustraire',
            'même dénominateur', 'table de Pythagore'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.FRACTIONS],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: 'On ne peut additionner que des parts de MÊME taille. Le calcul s\'écrit '
            + 'ligne par ligne, comme au cahier : d\'abord le dénominateur commun — le bouton '
            + '« Voir la table de Pythagore » ouvre la table et allume la LIGNE de chaque '
            + 'dénominateur ; les nombres coloriés en vert sont dans les deux tables, et le plus '
            + 'petit est celui qu\'on cherche —, puis par quoi '
            + 'multiplier chaque fraction (le MÊME facteur en haut et en bas), puis les deux '
            + 'fractions converties, puis le calcul. Le réglage « L\'opération » ajoute les '
            + 'soustractions : le résultat reste toujours positif.'
    },
    {
        // « On propose un exercice où il y a des énoncés très simples où on
        // additionne ou soustrait des fractions. » TRÈS SIMPLES est la
        // consigne, et c'est la difficile : un énoncé ajoute une lecture, et la
        // lecture ne doit pas devenir l'exercice. Une phrase, deux fractions,
        // une question — et un contexte où la fraction se VOIT (une tarte, un
        // bidon, un trajet), jamais un habillage posé sur un calcul.
        //
        // Le calcul se pose ensuite exactement comme dans l'exercice d'à côté :
        // c'est la même compétence, on ne la réapprend pas parce qu'elle arrive
        // dans une histoire.
        id: 'frac-probleme', title: 'Histoires de Fractions',
        cree: '2026-08-20',
        consignePapier: 'Lis l\'énoncé, pose le calcul et réponds par une phrase.',
        colonnesPapier: 2,
        // UNE LIGNE POUR LA PHRASE RÉPONSE. Rémy : « laisse une ligne de
        // pointillés en dessous pour faire une phrase réponse. » Un problème
        // ne se répond pas par une fraction posée au bout des pointillés du
        // calcul : « il lui reste 4/5 du mur à peindre » est la réponse, et
        // c'est elle qu'on note.
        // DEUX LIGNES : LE CALCUL, PUIS LA PHRASE. Rémy, deux fois — « mets une
        // ligne pour la phrase réponse », « laisse une ligne sous les questions
        // pour répondre ». Une seule ligne servait au calcul de fractions, et
        // la phrase réponse que la consigne réclame n'avait nulle part où
        // aller.
        lignesReponsePapier: 2,
        generatorId: 'frac.probleme', activityId: 'fraction-somme',
        params: {
            operation: 'les-deux', simplifier: 'non',
            complements: 3, maxDen: 10
        },
        revisions: [{
            date: '2026-08-20',
            quoi: 'Les trois premières questions sont des COMPLÉMENTS À UN — « il a parcouru '
                + '4/9 du trajet, combien lui reste-t-il ? » —, posés en deux lignes : 1 = 9/9, '
                + 'puis 9/9 − 4/9 = 5/9. Un seul dénominateur, aucun PPCM : c\'est le cas le '
                + 'plus facile, et pourtant celui qui fait buter. Dix contextes de plus, tous '
                + 'concrets (chocolat, billes, puzzle, livre, bouteille, argent de poche), et '
                + 'les fractions s\'écrivent en colonnes jusque dans la phrase.'
        }],
        motsClefs: ['problème', 'énoncé', 'fractions', 'additionner', 'soustraire', 'part',
            'complément à un', 'combien reste-t-il'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.FRACTIONS],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: 'Une phrase, une question, et un calcul à poser. On commence par le plus '
            + 'facile : « il a parcouru 4/9 du trajet, combien lui reste-t-il ? » — un seul '
            + 'dénominateur, mais il faut voir que le TOUT s\'écrit en neuvièmes : 1 = 9/9, '
            + 'puis 9/9 − 4/9 = 5/9. Viennent ensuite les problèmes à deux fractions, où il '
            + 'faut trouver le dénominateur commun ; le travail est alors le même que dans '
            + '« Poser une Addition de Fractions », et c\'est l\'histoire qui dit si l\'on '
            + 'ajoute ou si l\'on retire. Le réglage « Questions combien reste-t-il ? » allonge '
            + 'ou supprime la première phase.'
    },
    {
        id: 'frac-samurai',
        jeu: false, title: 'Le Samouraï des Fractions',
        cree: '2026-08-04',
        revisions: [{
            date: '2026-08-20',
            quoi: 'L\'égalité finale s\'écrit EN COLONNES — la fraction de départ pâlie, la '
                + 'simplifiée en vert — au lieu d\'une phrase à barres obliques, la seule écriture '
                + 'qu\'on demande à l\'élève de ne pas employer. Et l\'exercice ne saute plus à la '
                + 'fraction suivante au bout d\'une seconde et demie : un bouton « Fraction '
                + 'suivante » laisse le temps de regarder ce qu\'on vient de fabriquer.'
        }],
        activityId: 'samurai',
        params: { startLevel: 1, goal: 4 },
        paramSchema: [
            {
                id: 'startLevel', type: 'number', label: 'Difficulté de départ', min: 1, max: 5, default: 1,
                aide: "Le samouraï monte en grade au fil de la partie. Rang 1 : petites fractions, "
                    + "un seul facteur commun évident (6/8). Rang 5 : grands nombres et pièges. "
                    + "Commencer plus haut, c'est sauter l'échauffement."
            },
            {
                id: 'goal', type: 'number', label: 'Fractions à réussir par rang', min: 2, max: 8, default: 4,
                aide: "Combien de fractions il faut simplifier correctement avant de passer au rang suivant. "
                    + "Plus le nombre est grand, plus on s'entraîne longtemps à chaque difficulté."
            }
        ],
        skills: ['num.frac.simplification'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.FRACTIONS], niveaux: [TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Rends la fraction irréductible ! Décompose le numérateur et le dénominateur (36/48 = 12×3 / 12×4), puis barre le facteur commun d'un coup de sabre. Attention aux pièges : si rien ne se simplifie, lève le bouclier 🛡️."
    },
    {
        // ── ASTRO-SIMPLIF ─────────────────────────────────────────────────
        //
        // RÉMY, 24 novembre, en collant un jeu complet écrit ailleurs : « c'est
        // ça que tu m'intègres ». Des astéroïdes portent une fraction ; les
        // canons du vaisseau tirent des diviseurs, qui divisent le haut ET le
        // bas ; une fraction devenue irréductible explose.
        //
        // IL NE REMPLACE PAS LE SAMOURAÏ, juste au-dessus : le samouraï fait
        // ÉCRIRE la décomposition, puis barrer le facteur commun ; ici, on la
        // FAIT par petits pas, sous la pression de l'astéroïde qui descend, et
        // c'est le CRITÈRE de divisibilité qui décide du canon. Les deux se
        // répondent : le bilan d'Astro-Simplif réécrit les chaînes comme au
        // tableau, 36/48 → 18/24 → 9/12 → 3/4.
        id: 'frac-astro-simplif', title: 'Astro-Simplif',
        cree: '2026-11-24',
        activityId: 'astro-simplif',
        skills: ['num.frac.simplification'],
        params: { grade: 'cadet', allure: 'normale', visee: 'auto' },
        paramSchema: [
            {
                // LE GRADE SE RÈGLE ICI, et plus sur l'écran d'accueil du jeu :
                // c'est le professeur qui sait si sa classe connaît la table de 11.
                id: 'grade', type: 'select', label: 'Grade', default: 'cadet',
                aide: 'Le grade dit quels canons on a, et la taille des nombres. Les fractions sont fabriquées avec ces canons-là : elles se simplifient toujours avec ceux qu\'on a.',
                options: [
                    { value: 'cadet', label: 'Cadet — canons ÷ 2, 3, 5, 7, 10 ; une ou deux étapes' },
                    { value: 'pilote', label: 'Pilote — canons ÷ 2, 3, 5, 7, 11 ; deux ou trois étapes' },
                    { value: 'commandant', label: 'Commandant — canons ÷ 2, 3, 5, 7, 11, 13 ; grands nombres' }
                ]
            },
            {
                id: 'allure', type: 'select', label: 'Allure des astéroïdes', default: 'normale',
                aide: 'C\'est le temps qu\'on a pour simplifier une fraction avant qu\'elle touche le vaisseau : de vingt-quatre secondes (cadet, allure normale) à une quinzaine.',
                options: [
                    { value: 'lente', label: 'Lente — on a le temps de chercher' },
                    { value: 'normale', label: 'Normale' },
                    { value: 'rapide', label: 'Rapide — les critères doivent être sus' }
                ]
            },
            {
                // RÉMY : « ce serait bien d'avoir un mode auto (comme maintenant)
                // où ça vise, mais aussi là où le vaisseau tire droit, et on
                // pourrait alors avoir plusieurs fractions ».
                id: 'visee', type: 'select', label: 'Visée', default: 'auto',
                aide: 'En automatique, le canon vise la fraction touchée, sinon la plus menaçante. En tir droit, il part tout droit : on se place sous la fraction, et il en tombe deux de plus à la fois.',
                options: [
                    { value: 'auto', label: 'Automatique — le vaisseau vise pour toi' },
                    { value: 'droit', label: 'Tir droit — on se place dessous, plus de fractions à la fois' }
                ]
            }
        ],
        motsClefs: ['astro', 'simplifier', 'simplification', 'irréductible', 'fraction', 'critères de divisibilité',
            'diviseur commun', 'pgcd', 'astéroïdes', 'vaisseau', 'arcade', 'espace'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.FRACTIONS],
            niveaux: [TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Chaque astéroïde porte une fraction et descend vers ton vaisseau. Rends-la IRRÉDUCTIBLE avant qu'il ne te touche : il explose. Les canons du bas — ÷ 2, ÷ 3, ÷ 5… — divisent le numérateur ET le dénominateur de l'astéroïde visé. Un canon ne passe que s'il divise LES DEUX : sinon le tir rebondit, l'astéroïde fait un bond vers toi, les canons chauffent un instant, et le bandeau du bas dit pourquoi (« 18 se divise par 2, mais 25 est impair »). Selon le réglage, la visée est AUTOMATIQUE — TOUCHE un astéroïde pour le viser, sans cela le vaisseau vise le plus menaçant — ou en TIR DROIT : le canon tire tout droit, sur la fraction la plus basse au-dessus du vaisseau ; glisse le doigt ou touche une fraction pour aller dessous, et il en tombe davantage à la fois. Au clavier, on TAPE LE DIVISEUR : 2 pour ÷ 2, 5 pour ÷ 5, 1 puis 0 pour ÷ 10 (de même 11 et 13) ; ← → pour bouger, P pour la pause — qui montre aussi les critères de divisibilité. Des capsules tombent parfois : le PGCD s'écrit sur l'astéroïde visé (à toi de le casser en canons), le rempart repousse le prochain astéroïde qui touche, le RALENTI fait descendre les astéroïdes deux fois moins vite, le × 2 double les points. Un astéroïde géant arrive toutes les cinq fractions. À la fin, le rapport de mission réécrit tes chaînes de simplification comme au tableau, et propose de refaire les fractions ratées."
    },
    {
        // LIRE LA FRACTION D'UNE FIGURE — le tout premier geste du chapitre,
        // et il manquait.
        //
        // RÉMY : « on a même pas fait d'exercice de fraction où il faut écrire
        // la fraction en fonction d'un camembert, pavage et avec la difficulté
        // que parfois les parts ne sont pas identiques et que du coup, on
        // sépare mentalement et en indice on peut voir la découpe ».
        //
        // AUDITÉ AVANT D'ÉCRIRE, ET IL AVAIT RAISON : vingt-huit exercices de
        // fractions au catalogue, et pas un seul ne demandait de LIRE une
        // figure. « La Pizzeria », juste en dessous, fait l'inverse — on lui
        // donne 3/4 et l'élève colorie.
        //
        // LA DIFFICULTÉ QU'IL DEMANDE EST LA BONNE : une figure aux morceaux
        // inégaux ne se COMPTE pas, elle se redécoupe. Un élève qui compte
        // « 1 sur 3 » sans regarder la taille des morceaux écrit une fraction
        // fausse — et c'est exactement ce que le temps B attrape.
        id: 'frac-lire',
        cree: '2026-10-15',
        title: 'Lis la Fraction',
        generatorId: 'frac.lire', activityId: 'numpad',
        // LA FICHE PAPIER — Rémy : « Faire le pdf pour Lis la fraction ». Le
        // rendu redessine le camembert ou le pavage en jsPDF à partir des
        // morceaux rangés dans `meta` ; voir `lireFraction` dans
        // `js/ui/fiches/nombres.js`.
        printable: 'lireFraction',
        // NEUF FIGURES PAR PAGE, en trois colonnes.
        colonnesPapier: 3,
        motsClefs: ['fraction', 'camembert', 'pavage', 'numérateur', 'dénominateur',
            'parts égales', 'lire une fraction', 'partage', 'colorié'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.FRACTIONS],
            niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME] },
        instruction: "Une figure est coloriée en partie : écris la fraction qu'elle montre. Le nombre du BAS dit en combien de parts ÉGALES la figure est coupée, celui du HAUT combien sont coloriées. Les trois premières marches coupent en parts toutes pareilles : il n'y a qu'à compter. LES TROIS DERNIÈRES NE LE FONT PAS — un morceau peut en valoir deux ou trois autres, et compter les morceaux donne alors une fraction fausse. Il faut d'abord trouver la plus petite part et voir combien de fois elle tient dans la figure. Le deuxième indice redessine la figure AVEC toutes ses coupes."
    },
    {
        // LE PPCM RENDU MANGEABLE. Deux fractions de dénominateurs différents
        // ne se posent pas sur la même pizza tant qu'on n'a pas trouvé le
        // découpage commun. L'élève ne calcule pas une fraction équivalente sur
        // une feuille : il compte des parts, et le nombre trouvé EST le
        // numérateur.
        id: 'frac-pizza',
        jeu: false, title: 'La Pizzeria des Fractions',
        colonnesPapier: 3,
        cree: '2026-08-11',
        activityId: 'pizza',
        // Sur le papier, la fraction se CONVERTIT avant de se colorier : « la
        // moitié d'une pizza en 6 parts, c'est 3 parts ». Ce passage est
        // invisible à l'écran, où l'on tape sur des secteurs jusqu'à ce que le
        // compte tombe juste.
        printable: 'pizza', printGeneratorId: 'frac.pizza-fiche',
        params: { niveau: 'moyen' },
        paramSchema: [
            {
                id: 'niveau', type: 'select', label: 'Difficulté',
                aide: 'Le nombre de fractions à poser et les dénominateurs tirés. Plus ils sont variés, plus le PPCM devient grand — et plus la pizza compte de parts.',
                options: [
                    { value: 'facile', label: '2 fractions · moitiés, tiers, quarts' },
                    { value: 'moyen', label: '2 fractions · jusqu\'aux sixièmes' },
                    { value: 'difficile', label: '3 fractions · jusqu\'aux huitièmes' }
                ],
                default: 'moyen'
            }
        ],
        skills: ['num.frac.denominateur-commun'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.FRACTIONS], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        // PAS DE PPCM DANS LA CONSIGNE. Rémy : « l'explication pour les pizzas
        // des fractions est une horreur ». Le mot criait au milieu de la
        // première chose que l'élève lit, alors qu'il ne lui sert à rien ici :
        // la pizza est DÉJÀ coupée quand il arrive, le découpage n'est pas la
        // question qu'on lui pose. Elle dit donc ce qu'il a sous les yeux et ce
        // qu'il doit chercher — combien de parts —, et rien de plus.
        instruction: "Une commande arrive : « les deux tiers de champignons et le quart de sauce tomate ». Les tiers et les quarts ne sont pas les mêmes parts, alors la pizza est coupée pour les deux à la fois : en douze parts, puisque douze se divise par 3 et par 4. À toi de trouver combien de ces parts font les deux tiers, et combien font le quart. Choisis un ingrédient et tape les parts (tu peux balayer pour en garnir plusieurs), ou fais glisser l'ingrédient depuis la caisse. Puis au four !"
    },
    {
        id: 'dec-compare',
        cree: '2026-07-28',
        consignePapier: "Compare : écris <, = ou >.",
        colonnesPapier: 4,
        title: 'Décimaux en Duel',
        generatorId: 'dec.compare', activityId: 'signs',
        params: { decimales: 2 },
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.DECIMAUX], niveaux: [TAGS.NIVEAU.SIXIEME] },
        instruction: "Compare les deux nombres décimaux rang par rang."
    },

    // --- Diviser par une fraction : le trou de la quatrième ---
    //
    // RÉMY : « Multiplication et division de fraction ». Multiplier existait,
    // DIVISER n'existait qu'en seconde — et la quatrième est l'année où la
    // règle s'apprend.
    {
        id: 'frac-division',
        cree: '2026-10-20',
        title: 'Diviser par une Fraction',
        generatorId: 'frac.division', activityId: 'numpad',
        consignePapier: 'Retourne, puis multiplie.',
        colonnesPapier: 2,
        lignesReponsePapier: 2,
        params: { marches: ['inverse', 'inverse-entier', 'produit-un', 'par-un-entier',
            'par-une-fraction', 'entier-par', 'probleme'] },
        motsClefs: ['division', 'fraction', 'inverse', 'quotient', 'diviser',
            'quatrième', '4ème'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.FRACTIONS],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Sept marches, et les trois premières ne divisent pas une seule fois. Diviser par une fraction demande DEUX gestes — retourner le diviseur, puis multiplier — et l'élève qui se trompe rate presque toujours le premier : il retourne la mauvaise fraction, ou les deux. Le temps A ne fait donc que retourner. « L'inverse d'un entier » y a sa marche à lui, parce que c'est le piège du chapitre : on sait retourner 3/5 et on bloque devant 4, faute de voir la fraction — il faut d'abord lire 4 comme 4/1. Le temps B divise, dans l'ordre : par un entier, par une fraction, puis un entier par une fraction — et là le résultat est plus GRAND que le nombre de départ, ce qui surprend et doit surprendre. Aucun résultat ne se simplifie : 8/12 et 2/3 sont tous les deux justes, et un logiciel qui en choisit un compte faux la moitié des élèves qui ont raison."
    },
    {
        // L'ALCHIMISTE DES FRACTIONS — la maquette validée par Rémy
        // (tools/tmp/maquette-2-alchimiste.png). On verse des petites fioles
        // dans une grande fiole graduée jusqu'à un trait doré : l'addition de
        // fractions dont les dénominateurs sont MULTIPLES l'un de l'autre,
        // faite au geste et écrite en colonnes à chaque versement. Les règles
        // (potion toujours solvable, somme exacte en entiers) :
        // js/core/alchimisteFractions.js ; l'écran : js/games/alchimisteFractionsMoteur.js.
        id: 'frac-alchimiste', title: 'L\'Alchimiste des fractions',
        cree: '2026-12-15',
        activityId: 'alchimiste-fractions',
        skills: ['num.frac.denominateur-commun', 'num.frac.add-meme-denom'],
        params: { niveau: 'moities', reutiliser: 'non' },
        paramSchema: [
            {
                id: 'niveau', type: 'select', label: 'Les fioles', default: 'moities',
                aide: 'Les dénominateurs d\'une potion sont toujours multiples l\'un de l\'autre. Mélangés : quarts, sixièmes, huitièmes, dixièmes ou douzièmes, une seule famille par potion.',
                options: [
                    { value: 'moities', label: 'Moitiés et quarts (2, 4, 8)' },
                    { value: 'tiers', label: 'Tiers et sixièmes (3, 6, 12)' },
                    { value: 'melanges', label: 'Mélangés (2 à 12)' }
                ]
            },
            {
                id: 'reutiliser', type: 'select', label: 'Une fiole peut servir plusieurs fois', default: 'non',
                aide: 'Non : une fiole versée reste vide. Oui : elle se reverse, et 1/4 + 1/4 devient possible.',
                options: [
                    { value: 'non', label: 'Non' },
                    { value: 'oui', label: 'Oui' }
                ]
            }
        ],
        motsClefs: ['alchimiste', 'potion', 'fioles', 'addition', 'additionner', 'dénominateur commun',
            'dénominateur multiple', 'même dénominateur', 'fraction', 'graduation', 'jeu'],
        tags: {
            chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.FRACTIONS],
            niveaux: [TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: "Une grande fiole graduée porte un trait doré : verse les petites fioles de l'étagère pour l'atteindre EXACTEMENT. Touche une fiole (ou tape son numéro) : elle se verse, le niveau monte, et le panneau « Ton mélange » écrit la somme, mise au même dénominateur — 1/2 + 1/4 = 2/4 + 1/4 = 3/4. Si tu dépasses le trait, la potion déborde et l'on t'explique pourquoi : annule le dernier versement, ou vide la fiole et recommence. Chaque potion a au moins une solution avec les fioles offertes."
    }
];

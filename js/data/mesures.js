import { TAGS } from './tags.js';
import { FAMILLES, NIVEAUX } from '../core/tangramFamilles.js';

// Grandeurs et mesures : deux notions posées avec le pavé numérique, où
// l'élève produit la réponse au lieu de la reconnaître. Le même générateur
// sait aussi fournir des choix (`answerKinds: ['numeric','choice']`), d'où la
// variante QCM ci-dessous — utile en début d'apprentissage.

export const mesuresExercises = [
    {
        id: 'mes-perimetre', title: 'Le Tour du Rectangle',
        cree: '2026-07-28',
        generatorId: 'mes.perimetre', activityId: 'numpad',
        // Sur le papier, le rectangle est DESSINÉ : c'est en le regardant qu'on
        // comprend que le périmètre fait le tour.
        printable: 'rectangle', printGeneratorId: 'mes.rectangle-fiche',
        printParams: { quoi: 'perimetre', max: 12, unite: 'cm' },
        consignePapier: "Écris le calcul, puis le résultat avec son unité.",
        params: { max: 12, unite: 'cm' },
        tags: { chemin: [TAGS.DOMAINE.GRANDEURS, TAGS.SOUS_DOMAINE.PERIMETRE_AIRE], niveaux: [TAGS.NIVEAU.SIXIEME] },
        instruction: "Calcule le périmètre du rectangle et saisis ta réponse."
    },
    {
        id: 'mes-perimetre-qcm', title: 'Périmètre : à toi de choisir',
        cree: '2026-07-28',
        generatorId: 'mes.perimetre', activityId: 'bubbles',
        // SUR LE PAPIER, MÊME FEUILLE QUE SON JUMEAU : le rectangle dessiné,
        // coté et colorié. Choisir entre trois nombres est un geste d'écran ;
        // sur une feuille, ce qu'on regarde c'est la figure — et une fiche de
        // périmètre sans figure n'apprend pas que le périmètre fait le tour.
        printable: 'rectangle', printGeneratorId: 'mes.rectangle-fiche',
        printParams: { quoi: 'perimetre', max: 10, unite: 'cm' },
        consignePapier: "Écris le calcul, puis le résultat avec son unité.",
        params: { max: 10, unite: 'cm' },
        tags: { chemin: [TAGS.DOMAINE.GRANDEURS, TAGS.SOUS_DOMAINE.PERIMETRE_AIRE], niveaux: [TAGS.NIVEAU.SIXIEME] },
        instruction: "Choisis le bon périmètre parmi les propositions."
    },
    {
        // LE TOUR DU TRIANGLE. Rémy : « nous avons déjà fait un exercice sur les
        // périmètres et les aires du rectangle. J'aimerais bien faire un
        // exercice sur le périmètre du triangle. »
        //
        // SUR LE TRIANGLE, IL N'Y A PAS DE FORMULE À RETENIR — on ajoute les
        // trois côtés —, et c'est précisément ce qui en fait le bon exercice
        // pour installer l'idée de tour. Sur le rectangle, 2 × (L + l) finit
        // par la masquer.
        //
        // La quatrième étape retourne la question : on donne le périmètre, on
        // cherche un côté. Celui qui n'a retenu qu'une addition ne sait pas
        // quoi faire d'une soustraction, et cela se voit là.
        id: 'mes-perimetre-triangle', title: 'Le Tour du Triangle',
        cree: '2026-09-06',
        generatorId: 'mes.perimetre-triangle', activityId: 'numpad',
        // LA FIGURE PART SUR LE PAPIER, ELLE AUSSI. Rémy : « n'oublie pas non
        // plus d'en faire des fiches papier ». Une fiche de périmètre sans
        // figure n'apprend pas que le périmètre fait le tour — c'est la leçon
        // du rectangle, et elle vaut deux fois pour un triangle, dont le
        // codage EST la moitié du travail.
        printable: 'triangle',
        // Rémy, sur le PDF : « Calcule le périmètre des figures. » La consigne
        // d'écran parlait du calcul à poser ; sur la feuille, la figure est là
        // et c'est le TRAVAIL qu'il faut annoncer, pas la mise en forme.
        consignePapier: 'Calcule le périmètre des figures.',
        skills: ['mes.perimetre.triangle'],
        motsClefs: ['périmètre', 'triangle', 'isocèle', 'équilatéral', 'codage', 'tour'],
        params: { max: 12, unite: 'cm' },
        tags: { chemin: [TAGS.DOMAINE.GRANDEURS, TAGS.SOUS_DOMAINE.PERIMETRE_AIRE], niveaux: [TAGS.NIVEAU.SIXIEME] },
        instruction: "Quatre étapes qui se cochent : trois côtés donnés, le triangle isocèle, "
            + "le triangle équilatéral, puis le côté qui manque. La figure est dessinée à "
            + "l'échelle et CODÉE : sur l'isocèle, une seule mesure est écrite et ce sont les "
            + "marques qui disent que l'autre côté vaut pareil — lire le codage fait partie du "
            + "travail. Le triangle est posé chaque fois dans une position différente, pour "
            + "qu'on regarde la figure au lieu d'apprendre une place."
    },
    {
        // LE DISQUE, EN DEUX TEMPS. Rémy : « un exercice sur le périmètre et
        // l'aire du disque : au départ on donne la valeur exacte, faire des QCM
        // après. Et après on a le droit à la calculatrice pour pouvoir calculer
        // la valeur approchée. »
        //
        // Tant qu'on écrit 10π, on travaille la FORMULE, et l'on voit d'un coup
        // d'œil si l'élève a pris le rayon pour le diamètre ou l'aire pour le
        // périmètre. Dès qu'on écrit 31,4, ces deux erreurs se noient dans la
        // frappe et l'arrondi.
        id: 'mes-disque', title: 'Le Périmètre et l\'Aire du Disque',
        colonnesPapier: 5,
        cree: '2026-09-06',
        generatorId: 'mes.disque', activityId: 'numpad',
        // Sur la feuille, les étapes cochées décident des questions : une fiche
        // de valeurs exactes, une fiche de valeurs arrondies, ou les deux — la
        // consigne s'ajuste toute seule.
        printable: 'disque',
        consignePapier: 'Écris le calcul, puis le résultat avec son unité.',
        skills: ['mes.perimetre.disque', 'mes.aire.disque'],
        // LA CALCULATRICE EST LE SUJET DES DEUX DERNIÈRES ÉTAPES, pas un
        // service rendu : « et après on a le droit à la calculatrice pour
        // pouvoir calculer la valeur approchée ». Sur les quatre premières elle
        // ne sert à rien — on n'y écrit que des π.
        calculatrice: true,
        motsClefs: ['disque', 'cercle', 'périmètre', 'aire', 'pi', 'rayon', 'diamètre',
            'valeur exacte', 'valeur approchée', 'arrondi'],
        tags: {
            chemin: [TAGS.DOMAINE.GRANDEURS, TAGS.SOUS_DOMAINE.PERIMETRE_AIRE],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME]
        },
        instruction: "Six étapes qui se cochent. Les quatre premières demandent la valeur EXACTE "
            + "— « 25π cm² » — et se répondent parmi quatre propositions : un pavé de chiffres "
            + "ne sait pas écrire π. Les deux dernières demandent la valeur ARRONDIE, et c'est là "
            + "que la calculatrice sert : le bouton apparaît en haut de l'écran. Le périmètre "
            + "s'arrondit au dixième, l'aire à l'unité — et les rayons sont choisis pour que "
            + "l'élève qui prend 3,14 et celui qui appuie sur la touche π trouvent le même "
            + "résultat. L'étape 4 est le piège du chapitre : on donne le diamètre, et le rayon "
            + "en est la moitié."
    },
    {
        id: 'mes-aire', title: 'Carreaux et Surfaces',
        cree: '2026-07-28',
        generatorId: 'mes.aire', activityId: 'numpad',
        // La fiche demande les DEUX sur la même figure : c'est la confusion du
        // périmètre et de l'aire qui coûte le plus cher, et on ne la lève qu'en
        // les faisant cohabiter.
        printable: 'rectangle', printGeneratorId: 'mes.rectangle-fiche',
        printParams: { quoi: 'les-deux', max: 10, unite: 'cm' },
        consignePapier: "Écris le calcul, puis le résultat avec son unité.",
        params: { max: 10, unite: 'cm' },
        tags: { chemin: [TAGS.DOMAINE.GRANDEURS, TAGS.SOUS_DOMAINE.PERIMETRE_AIRE], niveaux: [TAGS.NIVEAU.SIXIEME] },
        instruction: "Calcule l'aire du rectangle et saisis ta réponse."
    },
    {
        // CALCULER AVEC DES DURÉES — sixième, bloc 8 de sa progression.
        //
        // RÉMY : la pendule se lit déjà dans le logiciel ; rien n'y faisait
        // ADDITIONNER 1 h 45 et 2 h 30.
        //
        // PARCE QUE LA RETENUE NE VAUT PLUS DIX. 45 + 30 = 75, et 75 minutes
        // ne s'écrivent pas : ce sont 1 h 15. L'élève qui a passé cinq ans à
        // retenir « au-delà de 9, je retiens 1 » répond « 3 h 75 ». C'est donc
        // un chapitre de BASE SOIXANTE déguisé en chapitre d'horloge — le seul
        // endroit du programme où l'on calcule dans une base qui n'est pas
        // dix, et ce qu'on y apprend resservira pour les angles.
        id: 'mes-duree',
        cree: '2026-10-21',
        consignePapier: 'Calcule.',
        colonnesPapier: 3,
        title: 'Heures et Minutes',
        generatorId: 'mes.durees', activityId: 'bubbles',
        motsClefs: ['durée', 'heure', 'minute', 'ajouter', 'retenue', 'soixante'],
        tags: { chemin: [TAGS.DOMAINE.GRANDEURS, TAGS.SOUS_DOMAINE.DUREES], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "La retenue ne vaut plus dix, elle vaut SOIXANTE. 1 h 45 + 2 h 30 : les heures font 3, les minutes font 75 — mais 75 minutes ne s'écrivent pas, ce sont 1 h 15, et cette heure-là se reporte. Résultat : 4 h 15. Dans l'autre sens, on emprunte soixante minutes, pas dix. Et pour passer des minutes aux heures, c'est une division euclidienne par 60 : le quotient donne les heures, le reste donne les minutes."
    },
    {
        // LE TABLEAU DE CONVERSION, en trois temps. Chaque \u00e9tape isole une
        // erreur : l'ordre des unit\u00e9s, le rang du nombre, la place de la
        // virgule. Les m\u00e9langer, c'est ne jamais savoir laquelle a co\u00fbt\u00e9 la
        // r\u00e9ponse.
        id: 'mes-conversion',
        jeu: false, title: 'Le Tableau de Conversion',
        cree: '2026-08-14',
        activityId: 'conversion',
        // SUR LE PAPIER : le tableau des cahiers, une ligne par conversion.
        // Les en-têtes se donnent ou se laissent vides — donnés, on travaille
        // la conversion ; à remplir, on travaille l'ordre des unités, et c'est
        // là qu'on se trompe.
        printable: 'conversion', printGeneratorId: 'mes.conversion-fiche',
        printParams: { famille: 'longueur', lignes: 8, entetes: true, ecart: 3, tableau: true },
        consignePapier: 'Complète le tableau et effectue les conversions.',
        skills: ['num.conversion'],
        params: { famille: 'longueur', ecart: 3, decimales: false },
        paramSchema: [
            {
                id: 'famille', type: 'select', label: 'Unit\u00e9s',
                options: [
                    { value: 'longueur', label: 'Longueurs (km \u2192 mm)' },
                    { value: 'masse', label: 'Masses (kg \u2192 mg)' },
                    { value: 'capacite', label: 'Contenances (hL \u2192 mL)' },
                    // DEUX COLONNES PAR UNITÉ, ET C'EST TOUT LE SUJET. Rémy, dans
                    // sa progression de sixième : « ← À voir 1 m = 100 cm,
                    // 1 m² = 100 dm² ». L'élève qui applique au carré la règle du
                    // simple perd un facteur dix PAR COLONNE — et le tableau est le
                    // seul endroit où cela se voit.
                    { value: 'aire', label: 'Aires (km² → mm²) — deux colonnes par unité' },
                    { value: 'volume', label: 'Volumes (m³ → mm³) — trois colonnes par unité' },
                    // LES PRÉFIXES. Rémy : « j'aimerai bien des exercices de
                    // conversion avec milli, million (on peut proposer un
                    // tableau) ». Ils ont leur propre entrée au catalogue —
                    // « Milli, Kilo, Méga » —, et ils sont aussi ici : qui
                    // ouvre LE tableau de conversion doit pouvoir y aller sans
                    // chercher ailleurs.
                    { value: 'prefixes', label: 'Préfixes (MW → mW) — trois colonnes par préfixe' }
                ],
                default: 'longueur'
            },
            {
                id: 'ecart', type: 'select', label: '\u00c9cart entre les unit\u00e9s',
                aide: 'Une seule colonne d\'\u00e9cart pour commencer : m \u2192 dm. Trois colonnes, c\'est d\u00e9j\u00e0 m \u2192 km.',
                options: [
                    { value: 1, label: '1 colonne \u2014 pour commencer' },
                    { value: 2, label: 'Jusqu\'\u00e0 2 colonnes' },
                    { value: 3, label: 'Jusqu\'\u00e0 3 colonnes' },
                    { value: 6, label: 'Tout le tableau' }
                ],
                default: 3
            },
            {
                id: 'decimales', type: 'checkbox', label: 'Nombres \u00e0 virgule au d\u00e9part',
                aide: 'Sans cela, on part toujours d\'un entier \u2014 la virgule n\'appara\u00eet qu\'\u00e0 l\'arriv\u00e9e.',
                default: false
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.GRANDEURS, TAGS.SOUS_DOMAINE.PERIMETRE_AIRE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Trois \u00e9tapes, et chacune sert \u00e0 quelque chose. D'abord tu ranges les unit\u00e9s dans les colonnes \u2014 une seule fois, le tableau reste ensuite. Puis tu fais glisser le nombre : le chiffre des unit\u00e9s va dans la colonne de SON unit\u00e9, et le fant\u00f4me te montre o\u00f9 il tomberait. Enfin tu poses la virgule apr\u00e8s la colonne demand\u00e9e, tu combles de z\u00e9ros les cases vides qui la pr\u00e9c\u00e8dent, et tu lis la r\u00e9ponse."
    },
    {
        // LES GRANDEURS COMPOSÉES. Rémy : « je pense qu'il faudrait des
        // exercices sur les grandeurs composées ».
        //
        // CE CHAPITRE N'EST PAS UN CHAPITRE DE CALCUL, C'EST UN CHAPITRE DE
        // LECTURE. Les opérations sont une division et une multiplication ; ce
        // qui se rate, c'est de savoir LAQUELLE. Et la réponse est écrite dans
        // l'unité : « g/cm³ » se lit « des grammes POUR UN centimètre cube ».
        // Un élève qui lit l'unité n'a plus de formule à retenir — il les
        // retrouve toutes, y compris pour des grandeurs qu'il n'a jamais vues.
        //
        // LA VITESSE N'EST PAS DANS LA LISTE, volontairement. Elle a son propre
        // exercice juste en dessous, et elle est si familière qu'elle masque le
        // reste : on sait faire des km/h sans avoir compris ce qu'est une
        // grandeur composée. On travaille donc les autres — masse volumique,
        // débit, prix au kilo, densité, rendement — là où il faut vraiment lire
        // l'unité pour choisir l'opération.
        id: 'mes-grandeurs-composees',
        cree: '2026-09-01',
        title: 'Les Grandeurs Composées',
        generatorId: 'mes.grandeurs-composees', activityId: 'numpad',
        consignePapier: 'Relis l\'unité : la barre « / » se lit « pour un ». Écris le calcul, puis la réponse avec son unité.',
        colonnesPapier: 2,
        lignesReponsePapier: 2,
        skills: ['mes.grandeurs.composees'],
        params: { chercher: 'melange' },
        motsClefs: ['grandeur composée', 'masse volumique', 'débit', 'densité', 'rendement',
            'prix au kilo', 'unité', 'quotient', 'conversion'],
        tags: {
            chemin: [TAGS.DOMAINE.GRANDEURS, TAGS.SOUS_DOMAINE.PERIMETRE_AIRE],
            niveaux: [TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Une grandeur composée est un QUOTIENT de deux grandeurs, et son unité le dit : la barre « / » se lit « pour un ». « 7,9 g/cm³ » veut dire 7,9 grammes POUR UN centimètre cube. À partir de là, tu n'as plus aucune formule à retenir. Pour trouver la grandeur composée, tu DIVISES le haut par le bas. Si tu connais la valeur « pour un » et que tu en veux plusieurs, tu MULTIPLIES. Si tu connais la valeur « pour un » et le total, tu DIVISES pour savoir combien d'unités. Et pour convertir une unité composée, tu convertis SES DEUX unités l'une après l'autre : des m/s en km/h, les mètres deviennent des kilomètres (÷ 1 000) et les secondes des heures (÷ 3 600), donc on multiplie par 3 600 ÷ 1 000 = 3,6. Ne retiens pas le 3,6 : retrouve-le."
    },
    {
        // TEMPS, DISTANCE, VITESSE. Une seule formule (d = v × t), la question
        // qui tourne, et les nombres qui tombent juste par construction : on
        // tire la vitesse et la durée, la distance en découle.
        id: 'mes-vitesse',
        cree: '2026-08-12',
        revisions: [
            {
                date: '2026-08-20',
                quoi: 'La calculatrice, en petite fenêtre qu\'on pose à côté de l\'énoncé. '
                    + 'Ce qui s\'apprend ici est la formule d = v × t et le choix de '
                    + 'l\'opération : diviser 132 par 2,2 à la main ne le vérifie pas.'
            }
        ],
        consignePapier: "Écris la formule, remplace, calcule, et n'oublie pas l'unité.",
        colonnesPapier: 1,
        // DEUX LIGNES POUR RÉDIGER : le calcul, puis la phrase réponse.
        //
        // Rémy : « pour le temps distance vitesse, mets deux lignes, pour le
        // calcul et la phrase réponse. » Il y en avait trois — on comptait la
        // formule, le remplacement et le calcul chacun pour une ligne. En
        // classe, la formule et le remplacement s'écrivent sur la MÊME ligne
        // (« d = v × t = 120 × 2 = 240 »), et la troisième ne servait qu'à
        // faire tenir quatre questions par page au lieu de six.
        lignesReponsePapier: 2,
        title: 'Temps, Distance, Vitesse',
        // LA CALCULATRICE EST OFFERTE ICI, et c'est le premier exercice à
        // l'avoir. Ce qui s'apprend est la formule d = v × t et le choix de
        // l'opération ; poser 132 ÷ 2,2 à la main ne vérifie rien de plus et
        // mange le temps qu'on voulait passer à raisonner. Ailleurs — sur les
        // tables, sur le calcul mental — elle répondrait à la place de l'élève,
        // d'où le réglage exercice par exercice.
        calculatrice: true,
        generatorId: 'mes.vitesse', activityId: 'numpad',
        params: { chercher: 'melange', difficulte: 1 },
        tags: { chemin: [TAGS.DOMAINE.GRANDEURS, TAGS.SOUS_DOMAINE.DUREES], niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Tout vient d'une seule formule : d = v × t. Écris-la, entoure ce que l'énoncé te donne, et la question te dit quoi calculer — multiplier pour la distance, diviser pour la vitesse ou la durée. Attention aux durées : 1 h 30, c'est 1,5 h."
    },
    {
        // JEZZBALL. Le casse-brique territorial : des balles rebondissent, on
        // coupe le terrain, toute région fermée sans balle est conquise. Le
        // score EST un pourcentage d'aire, et c'est ce qu'il enseigne.
        id: 'mes-jezzball', title: 'JezzBall',
        cree: '2026-08-12',
        activityId: 'jezzball',
        sansRevision: true,
        skills: ['mes.aire.proportion'],
        params: { vies: 4 },
        paramSchema: [
            {
                id: 'vies', type: 'select', label: 'Vies',
                options: [
                    { value: 3, label: '3 vies' },
                    { value: 4, label: '4 vies' },
                    { value: 6, label: '6 vies' }
                ],
                default: 4
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.GRANDEURS, TAGS.SOUS_DOMAINE.PERIMETRE_AIRE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Touche le terrain pour lancer un mur — il pousse des deux côtés. Si une balle le touche avant qu'il soit fini, il est perdu (et une vie avec). Toute région fermée SANS balle est conquise. Objectif : 75 % de l'aire. Le bouton sous le terrain change le sens du mur."
    },
    {
        // LE TANGRAM. Sept pièces, une figure — et surtout la découverte que
        // deux formes différentes peuvent couvrir la même surface. Chaque
        // pièce porte sa fraction de la figure, et la figure terminée pose une
        // question d'aire : sans elle, il ne resterait qu'un casse-tête.
        id: 'geo-tangram', title: 'Le Tangram',
        cree: '2026-08-13',
        activityId: 'tangram',
        // SUR LE PAPIER : le carré à découper une fois, puis les silhouettes à
        // remplir avec les pièces découpées. C'est ainsi que le tangram vit en
        // classe, et l'écran ne remplace pas le geste de tourner une pièce
        // entre ses doigts pour voir si elle rentre.
        printable: 'tangram', printGeneratorId: 'geo.tangram-fiche',
        // À la MÊME ÉCHELLE par défaut : c'est la seule façon que les pièces
        // découpées dans le carré recouvrent vraiment les silhouettes.
        printParams: { depart: 'decouper', echelle: 'commune' },
        sansRevision: true,
        skills: ['geo.aires.tangram'],
        params: {},
        motsClefs: ['puzzle', 'animaux', 'silhouette', 'convexe', 'pavage', 'aire', 'périmètre'],
        paramSchema: [
            {
                id: 'familles', type: 'multiselect', deroulant: true, tout: 'familles', label: 'Les figures',
                default: FAMILLES.map(f => f.id),
                aide: 'Les figures passent de la plus facile à la plus difficile, dans un ordre '
                    + 'différent d\'un élève à l\'autre. L\'élève peut aussi en choisir une dans la galerie.',
                options: FAMILLES.map(f => ({ value: f.id, label: f.nom }))
            },
            {
                id: 'niveaux', type: 'multiselect', deroulant: true, tout: 'difficultés', label: 'Difficulté',
                default: NIVEAUX.map(n => n.id),
                options: NIVEAUX.map(n => ({ value: n.id, label: n.nom }))
            },
            {
                id: 'aide', type: 'select', label: 'Ce que l\'élève voit', default: 'silhouette',
                aide: 'Avec les traits, il pose chaque pièce sur son dessin. Avec le petit modèle, il n\'y a '
                    + 'plus rien à recouvrir : il reproduit la figure à côté, en estimant les longueurs.',
                options: [
                    { value: 'traits', label: 'La silhouette et ses traits de découpe (pour débuter)' },
                    { value: 'silhouette', label: 'La silhouette seule' },
                    { value: 'modele', label: 'Un petit modèle à reproduire à côté' },
                    { value: 'progressif', label: 'Un peu moins d\'aide toutes les deux figures' }
                ]
            },
            {
                id: 'question', type: 'checkbox', label: 'Une question d\'aire après chaque figure', default: true,
                aide: 'Sans elle, c\'est la figure montée qui compte — sauf si l\'aide en a posé plus de la moitié.'
            }
        ],
        tags: { chemin: [TAGS.DOMAINE.GRANDEURS, TAGS.SOUS_DOMAINE.PERIMETRE_AIRE], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Remplis la silhouette avec les sept pièces, sans trou ni chevauchement. Prends une pièce au doigt et approche-la : elle se cale toute seule. Pour la tourner, touche-la une seconde fois (ou ↻, ou la touche R) ; seul le parallélogramme se retourne, avec ⇄. Si tu bloques, « Aide-moi » pose une pièce, et « Choisir » montre toutes les figures. À la fin, une question sur les aires : retiens que le carré et le triangle moyen couvrent la même surface."
    },
    // LA PENDULE À AIGUILLES, en un exercice. Lire et placer sont deux gestes
    // différents et le professeur doit pouvoir donner l'un sans l'autre — c'est
    // exactement ce que fait le réglage « Question », qui offre en prime
    // l'alternance des deux. Les trois entrées d'avant portaient un
    // `paramSchema` écrit à la main qui ne montrait QUE les nombres des
    // minutes : le niveau et le type de question, pourtant déclarés sur le
    // générateur, restaient hors d'atteinte. En le retirant, les trois
    // réglages remontent d'eux-mêmes.
    {
        id: 'mes-heure', title: 'Quelle heure est-il ?',
        colonnesPapier: 5,
        cree: '2026-08-06',
        generatorId: 'mes.horloge', activityId: 'horloge',
        printable: 'horloge',
        params: { question: 'lire', reperes: 'auto' },
        motsClefs: ['pendule', 'aiguilles', 'placer', 'régler', '24 heures', 'après-midi'],
        tags: { chemin: [TAGS.DOMAINE.GRANDEURS, TAGS.SOUS_DOMAINE.DUREES], niveaux: [TAGS.NIVEAU.CM2, TAGS.NIVEAU.SIXIEME] },
        instruction: "Lis l'heure sur la pendule : la petite aiguille donne les heures, la grande les minutes. Le réglage « Question » passe au geste inverse — tirer les aiguilles pour afficher une heure donnée — ou fait alterner les deux. Le réglage « Niveau » mène jusqu'au tour de midi : la pendule ne compte que jusqu'à 12, l'après-midi il faut ajouter 12 pour donner l'heure en 24 heures."
    },

    // --- L'aire des figures (demandé le 16 novembre) ---
    //
    // RÉMY, après l'inventaire du programme : « tu me fais […] les aires et
    // préimètres ».
    //
    // CE QUI MANQUAIT EXACTEMENT, mesuré avant d'écrire : l'aire du rectangle
    // existait, celle du disque aussi, et le triangle n'avait que son
    // PÉRIMÈTRE. L'aire du triangle et celle du parallélogramme n'avaient ni
    // compétence ni exercice — les deux formules de cinquième, et les deux
    // seules où intervient une HAUTEUR.
    //
    // LE CÔTÉ OBLIQUE PORTE SA MESURE SUR LA FIGURE, et ce n'est pas une
    // politesse : c'est lui que prend l'élève qui confond la hauteur avec un
    // côté. Sans lui, la faute du chapitre est impossible — donc invisible,
    // et l'exercice ne mesure plus rien.
    {
        id: 'mes-aires', title: 'L’Aire des Figures',
        cree: '2026-11-16',
        generatorId: 'mes.aires', activityId: 'numpad',
        colonnesPapier: 2,
        consignePapier: 'Écris le calcul, puis le résultat avec son unité.',
        skills: ['mes.aire.rectangle', 'mes.aire.triangle', 'mes.aire.parallelogramme',
            'mes.perimetre.rectangle'],
        calculatrice: true,
        params: { nbQuestions: 6,
            marches: ['rectangle', 'triangle', 'parallelogramme', 'ou'] },
        motsClefs: ['aire', 'périmètre', 'rectangle', 'triangle', 'parallélogramme',
            'hauteur', 'base', 'cm2', 'centimètres carrés', 'surface', 'tour'],
        tags: { chemin: [TAGS.DOMAINE.GRANDEURS, TAGS.SOUS_DOMAINE.PERIMETRE_AIRE],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME] },
        instruction: "Quatre marches. Le rectangle en sixième, puis les deux formules de cinquième — le triangle et le parallélogramme —, puis la question qui les mélange. LA HAUTEUR EST TOUT LE CHAPITRE : dans « base × hauteur », la hauteur n'est pas un côté, c'est la distance entre la base et le sommet opposé, perpendiculairement. Elle est donc TRACÉE en pointillés avec son angle droit, et le côté oblique porte lui aussi sa mesure — sans quoi la faute la plus fréquente serait impossible à commettre, donc invisible. Le triangle est la MOITIÉ du rectangle de même base et même hauteur, d'où le ÷ 2 ; le parallélogramme se découpe et se recolle en rectangle ENTIER, d'où l'absence de ÷ 2. La quatrième marche demande tantôt l'aire, tantôt le périmètre sur la MÊME figure : tant qu'un exercice ne demande qu'une des deux, l'élève applique la formule du jour sans jamais se demander laquelle — et l'unité le dit, des cm pour un tour, des cm² pour une surface."
    },

    // --- Le volume des solides (demandé le 16 novembre) ---
    //
    // RÉMY, après l'inventaire du programme : « tu me fais les volumes ».
    //
    // C'ÉTAIT LE PLUS GROS TROU DU LOGICIEL : ni compétence ni exercice, à
    // aucun niveau. Le seul voisin, « Combien de Cubes ? », DÉNOMBRE un
    // empilement et ne calcule aucun volume.
    //
    // SEPT SOLIDES, ET L'ORDRE EST CELUI DES FORMULES, pas celui du hasard :
    // les quatre premiers sont « aire de la base × hauteur » — le pavé et le
    // cube en sont le cas où la base est un rectangle —, les deux suivants
    // sont la même chose divisée par trois, et la boule est seule. Un élève
    // qui a compris les quatre premiers n'a qu'UNE chose de neuve à retenir
    // en quatrième.
    //
    // AGRANDIR, RÉDUIRE — la 3e. Rémy, remarque 100 : « 2? oui » à « combler
    // la 3e avant le brevet ». Le volume de chaque solide se calcule plus bas ;
    // ce que le brevet demande en plus, c'est l'effet d'un agrandissement :
    // les longueurs × k, les aires × k², les volumes × k³. Voir
    // core/generators/agrandissement.js.
    {
        id: 'mes-agrandissement', title: 'Agrandir, Réduire',
        cree: '2026-12-07',
        generatorId: 'mes.agrandissement', activityId: 'numpad',
        // LA CALCULATRICE EST OUVERTE. Rémy, remarque 118 : « Pour agrandir
        // réduire, autorise la calculatrice ». Ce qui s'apprend ici, c'est
        // QUEL nombre multiplier — k, k² ou k³ —, pas le calcul de 1,5³.
        calculatrice: true,
        consignePapier: 'Réponds aux questions. Tu écriras le calcul. Calculatrice autorisée.',
        skills: ['mes.agrandissement'],
        motsClefs: ['agrandissement', 'réduction', 'rapport', 'échelle', 'maquette', 'k²', 'k³',
            'aire', 'volume', 'brevet', 'troisième'],
        tags: {
            chemin: [TAGS.DOMAINE.GRANDEURS, TAGS.SOUS_DOMAINE.VOLUMES],
            niveaux: [TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Quand on agrandit ou qu'on réduit avec le rapport k, chaque longueur est "
            + "multipliée par k. Une aire a deux dimensions : elle est multipliée par k × k. "
            + "Un volume en a trois : k × k × k. Le piège, c'est de multiplier l'aire ou le "
            + "volume par k tout seul."
    },
    {
        // LE PONT ENTRE LES DEUX TABLEAUX. Rémy, remarque 100 : « 2? oui » —
        // combler la 3e, dont les contenances. Le Tableau de Conversion avait
        // les contenances (hL → mL) et les volumes (m³ → mm³), chacun chez
        // soi ; « une cuve de 2,5 m³, combien de litres ? » n'était nulle part.
        id: 'mes-contenances', title: 'Volumes et Contenances',
        cree: '2026-12-07',
        generatorId: 'mes.volume-contenance', activityId: 'numpad',
        consignePapier: 'Réponds aux questions. Tu écriras la conversion.',
        skills: ['mes.volume.contenance'],
        motsClefs: ['contenance', 'capacité', 'litre', 'volume', 'dm³', 'm³', 'cm³', 'mL',
            '1 dm³ = 1 L', 'conversion', 'brevet', 'troisième'],
        tags: {
            chemin: [TAGS.DOMAINE.GRANDEURS, TAGS.SOUS_DOMAINE.VOLUMES],
            niveaux: [TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME, TAGS.NIVEAU.TROISIEME]
        },
        instruction: "Une seule égalité à retenir : 1 dm³ = 1 L. Tout le reste en découle : "
            + "1 m³ = 1 000 dm³ = 1 000 L, et 1 cm³ = 1 mL. Entre un volume et des litres, on "
            + "décale de TROIS rangs à la fois — 2,5 m³ font 2 500 L, pas 25. La dernière étape "
            + "calcule d'abord le volume d'un pavé, puis le convertit."
    },
    // SIX QUESTIONS PAR DÉFAUT ET NON DIX : un volume se pose, se calcule et
    // s'écrit avec son unité — c'est trois minutes, pas trente secondes.
    {
        id: 'mes-volumes', title: 'Le Volume des Solides',
        cree: '2026-11-16',
        generatorId: 'mes.volumes', activityId: 'numpad',
        // PAS DE `printable` : la feuille donne les dimensions en toutes
        // lettres plutôt qu'un dessin — voir l'en-tête du générateur, qui dit
        // pourquoi et ce qu'il faudrait pour le dessiner.
        colonnesPapier: 2,
        consignePapier: 'Écris le calcul, puis le résultat avec son unité.',
        skills: ['mes.volume.pave', 'mes.volume.prisme', 'mes.volume.pyramide',
            'mes.volume.boule'],
        // LA CALCULATRICE EST AUTORISÉE : les nombres sont choisis pour tomber
        // juste, mais 12 × 9 × 6 n'est pas du calcul mental et ce n'est pas ce
        // qu'on mesure ici. Ce qu'on mesure, c'est la formule et l'unité.
        calculatrice: true,
        params: { nbQuestions: 6, marches: ['pave', 'cube', 'prisme', 'cylindre',
            'pyramide', 'cone', 'boule'] },
        motsClefs: ['volume', 'solide', 'pavé droit', 'cube', 'prisme', 'cylindre',
            'pyramide', 'cône', 'boule', 'sphère', 'cm3', 'centimètres cubes',
            'aire de la base', 'hauteur', 'espace'],
        tags: { chemin: [TAGS.DOMAINE.GRANDEURS, TAGS.SOUS_DOMAINE.VOLUMES],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME,
                TAGS.NIVEAU.TROISIEME] },
        instruction: "Sept solides, un par marche, et chacun arrive à son niveau : le pavé droit et le cube en sixième, le prisme droit et le cylindre en cinquième, la pyramide et le cône en quatrième, la boule en troisième. Le solide est dessiné en perspective cavalière avec ses cotes — les arêtes cachées sont en pointillés, et la HAUTEUR est tracée, pas seulement écrite : sans ce trait, l'élève la confond avec une arête, qui est plus longue. Les quatre premières marches sont une seule et même formule, « aire de la base × hauteur » ; les deux suivantes sont cela divisé par trois, et c'est tout ce qu'il y a de neuf en quatrième. Oublier ce ÷ 3 est la faute du chapitre, et elle donne un nombre parfaitement crédible — elle est donc proposée, avec son explication. Pour le cylindre, le cône et la boule on demande la valeur EXACTE, avec son π : le pavé porte alors sa touche π. Les nombres sont choisis pour que la réponse soit entière — hauteurs multiples de trois, aire de base paire — afin qu'un élève qui se trompe cherche sa faute dans la formule et non dans son écriture."
    },
    {
        // LES ÉCHELLES DES PLANS ET DES CARTES — un trou du programme
        // (proportionnalité, 6e à 4e). Rémy, 15 décembre : « commence par les
        // trous du collège ». Voir core/generators/echellesPlans.js.
        id: 'mes-echelles-plans', title: 'Plans et Cartes à l\'Échelle',
        cree: '2026-12-15',
        generatorId: 'mes.echelles-plans', activityId: 'numpad',
        consignePapier: 'Réponds aux questions. Écris le calcul et la conversion.',
        skills: ['mes.echelle'],
        motsClefs: ['échelle', 'plan', 'carte', '1/25 000', 'distance réelle', 'maquette',
            'proportionnalité', 'conversion', 'km', 'sixième', 'cinquième', 'quatrième'],
        tags: { chemin: [TAGS.DOMAINE.NUMERIQUE, TAGS.SOUS_DOMAINE.PROBLEMES],
            niveaux: [TAGS.NIVEAU.SIXIEME, TAGS.NIVEAU.CINQUIEME, TAGS.NIVEAU.QUATRIEME] },
        instruction: "Une échelle 1/25 000 veut dire : 1 cm sur la carte représente 25 000 cm dans "
            + "la réalité. C'est un tableau de proportionnalité, et le calcul est facile. Le piège est "
            + "ailleurs : la CONVERSION. 25 000 cm font 250 m, soit 0,25 km. Calcule en centimètres et "
            + "convertis à la fin. La dernière étape montre une échelle plus grande que 1 : le dessin "
            + "d'un insecte, plus grand que l'insecte."
    }
];

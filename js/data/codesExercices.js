// La table des IDENTITÉS : deux lettres par exercice, figées une fois pour toutes.
//
// Rémy voulait un code dictable : « pourquoi pas 2 caractères, ça FAIT 26*26
// possibilités de jeu ». Deux caractères suffisent en effet — 23 lettres au
// carré font 529 places pour 139 exercices — mais deux caractères SEULS se
// trompent en silence : sur cette table, deux fois sur cinq, une lettre mal
// recopiée tombe sur un AUTRE exercice, qui s'ouvre sans un mot. D'où la forme
// retenue : deux lettres d'identité + une lettre de contrôle, calculée dans
// shortcodes.js, qui rejette toute faute d'une lettre.
//
// POURQUOI UNE TABLE ÉCRITE, ET NON UN CALCUL. Un code se note dans un carnet,
// se colle sur un cahier de textes, se dicte en fin d'heure. Il ne doit JAMAIS
// changer. Un code calculé à partir du titre changerait le jour où l'on
// reformule le titre ; un code calculé à partir du rang changerait le jour où
// l'on insère un exercice avant. Écrit ici, il ne change que si on le change.
//
// Les deux lettres viennent des initiales du titre — « Table de Pythagore » →
// TP, « Le Mot Codé » → CD — parce qu'un code qu'on devine à moitié se retient.
// Là où les initiales étaient déjà prises, on a pris la lettre suivante du
// premier mot ; le titre en commentaire dit ce que le code désigne.
//
// LES LETTRES I, O ET Q N'Y SONT PAS : recopiées à la main elles deviennent 1,
// 0 et O. L'alphabet retenu compte donc 23 lettres — et 23 est premier, ce qui
// est exactement ce qui rend le caractère de contrôle démontrable.
//
// AJOUTER UN EXERCICE, c'est ajouter sa ligne ici. Un test le rappelle : il
// échoue tant qu'un exercice du catalogue n'a pas son identité.

export const CODES_EXERCICES = {
    'num-lettres':                'LC',   // Des Lettres aux Chiffres
    'num-rang':                   'CC',   // Chasse au Chiffre
    'num-parties':                'ED',   // Entière ou Décimale ?
    'num-zeros':                  'CZ',   // La Chasse aux Zéros
    'num-decomposition':          'DR',   // Décomposer, Recomposer
    'num-conversion':             'DC',   // Dizaines, Centaines, Milliers
    'num-egypte':                 'NP',   // Les Nombres des Pharaons
    'num-egypte-qcm':             'HE',   // Hiéroglyphes Express
    'num-ordre-grandeur':         'PP',   // À Peu Près
    'num-arrondi':                'VA',   // Valeur Approchée
    'num-arrondi-droite':         'ZR',   // aRrondi en Zoom (AD, AR, AY, RA, DA… pris)
    'num-fraction-decimale':      'VF',   // Virgule ou Fraction ?
    'num-graduations':            'LD',   // La Loupe sur la Droite
    'num-graduer-axe':            'GY',   // Graduer un Axe (GA, GD, GR sont pris)
    'num-dessin-gradue':          'LP',   // Les Points à placer (DG est pris)
    'num-ranger-le-mot':          'RV',   // RangeR le mot (RG, RM, MR sont pris)
    'num-lire-au-centieme':       'NC',   // Nombre au Centième (CM est pris)
    'num-poser-la-loupe':         'ZM',   // ZooM (PL, LP sont pris)
    'num-vocabulaire':            'MJ',   // Le Mot Juste
    'num-complement-10':          'AM',   // Amis de 10
    'num-amis-de-dix':            'AD',   // Les Amis de Dix
    'num-canon-complements':      'CA',   // Le Canon des Compléments
    'num-complement-100':         'AS',   // Amis de 100 et 1000
    'num-parite':                 'PM',   // Pair ou Impair
    'num-relatifs':               'NR',   // Nombres Relatifs
    'num-dictee':                 'DG',   // Dictée de Grands Nombres
    'num-ninja':                  'NN',   // Ninja des Nombres
    'num-ninja-zeros':           'NZ',   // le Ninja des Zéros
    'alg-balance':               'BA',   // la BAlance des équations
    'geo-patrons':               'CW',   // le patron du CuBe — « PT », « PA » et « CB » étaient pris
    'num-serpent':               'SP',   // le SerPent littéral — « SR » et « SL » étaient pris
    'num-relatifs-addition':      'AR',   // Additionner des Relatifs, pas à pas
    'num-relatifs-produit':       'MR',   // Multiplier des Relatifs, pas à pas
    'num-relatifs-quotient':      'DK',   // Diviser des Relatifs (15 décembre)
    'num-relatifs-melange':       'SX',   // Somme ou produit ? — Somme et le signe ×
    'num-relatifs-melange-sprint': 'RX',  // Réflexe des signes — le même, contre la montre
    'num-relatifs-melange-arcade': 'VX',  // Attrape le Résultat Relatif — le même, en arcade
    // « RE », « RX » et « CK » étaient pris : on garde « ER », les deux
    // lettres d'Express et de Relatifs.
    'num-relatifs-melange-calcul': 'ER',  // calcul Express des Relatifs — chrono sur le résultat
    'num-ninja-relatifs-meles':   'NM',   // le Ninja des deux règles — Négatifs Mêlés
    // « CA » (Canon des compléments) et « AR » (Additionner des Relatifs) étaient
    // pris, et toutes les initiales de « Compter » aussi : A comme Argent, C
    // comme Centimes.
    'num-argent':                 'AC',   // Compter l'Argent — les Centimes
    // « HA » est le Hashi et « HP » les Histoires en Pagaille : on garde
    // « HG », Histoires d'arGent.
    'num-argent-problemes':       'HG',   // Histoires d'arGent
    // Tous les codes en P sont pris : BreVet.
    'num-problemes-brevet':       'BV',   // Problèmes type Brevet
    'num-pgcd-ppcm':              'DP',   // Décomposer, Pgcd et ppcm
    'num-pgcd-ppcm-problemes':    'MP',   // probleMes de Pgcd et ppcm
    'don-statistiques':           'SA',   // StAtistiques
    'don-statistiques-3e':        'KU',   // les effectifs cUmulés — « CU » était pris
    'don-mediane-doigt':          'MN',   // MédiaNe — « MD » et « ME » étaient pris
    // Python, et ni « PY » ni aucune paire commençant par P n'était libre :
    // les vingt-deux étaient prises. « YP » se lit encore comme Python à
    // l'envers, et c'est tout ce qu'on peut faire d'un alphabet à 23 lettres.
    'algo-python':                'YP',   // le serPent
    // Le second temps : on Tape. « YT » se lit à côté de « YP » dans la
    // liste dictée, et les deux exercices se suivent toujours.
    'algo-python-ecrire':         'YT',   // le serpent qu'on Tape
    'don-diagrammes':             'DU',   // le Diagramme, à lire — « DG » et « DI » sont pris ou hors alphabet
    'don-probabilites':           'HZ',   // haZard — « PB » et « PR » étaient pris
    'don-probabilites-3e':        'HD',   // le Hasard, Deux fois
    'frac-division':              'FD',   // Fraction, Division
    'geo-pythagore-reciproque':   'VS',   // la réciproque : le théorème à l'enVerS
    'alg-equations':              'TS',   // TeSter, et les programmes de calcul
    'calc-detour-rond':           'DN',   // le Détour par le Nombre rond
    'calc-detour-sprint':         'DJ',   // Détour express — le même, chrono
    'calc-detour-arcade':         'NB',   // attrape le détour — Nombre à Battre
    'alg-fonctions':              'FN',   // Les Fonctions : Image et Antécédent
    'alg-fonction-repere':        'FT',   // Fonction Tracée
    'alg-fonction-lineaire':      'FL',   // La Fonction Linéaire
    'alg-fonction-affine':        'FF',   // La Fonction aFFine
    'alg-fonction-lectures':      'FV',   // Fonctions : lire des Valeurs (tableau, graphique)
    'alg-fonction-intersection':  'FX',   // Fonctions : deux droites qui se croisent (X)
    'alg-fonction-associer':      'FJ',   // Fonctions : Joindre un graphique à son écriture (FA, FG pris)
    'alg-fonction-courbes':       'FY',   // Fonctions : une courbe (FC pris ; Y, l'axe des images)
    'num-litteral-reduire':       'SR',   // Simplifier et Réduire
    'num-litteral-puissances':    'CR',   // Carrés, Cubes et Réduction
    'num-virgule':                'VD',   // La Virgule qui se décale
    'num-puissances-reconnaitre': 'PR',   // Puissances de 10 — reconnaître
    'num-puissances-transformer': 'PE',   // Puissances de 10 — écriture scientifique
    'num-puissances-prefixes':    'KM',   // Kilo, Méga, Giga, Micro, Nano
    'num-puissances-calcul':      'CP',   // Calculer avec des Puissances
    'num-puissances-calcul-pas':  'CK',   // …et la Trace du calcul
    'calc-add':                   'AT',   // Additions Mystères
    'calc-sub':                   'SE',   // Soustractions Éclair
    'calc-mult-flash':            'FM',   // Flash Mult
    'calc-pythagore':             'TP',   // Table de Pythagore
    'calc-mult-missing':          'FA',   // Facteur Manquant
    'calc-division':              'DV',   // Divisions Express
    'calc-prio':                  'PB',   // Prio-Bot Express
    'calc-prio-parentheses':      'BT',   // Prio-Bot Parenthèses
    'calc-prio-resultat':         'PC',   // Prio-Bot Calcul
    'calc-prio-cascade':          'PL',   // Priorités : ligne par ligne
    'calc-arbre':                 'BR',   // les BRanches de l'arbre de calculs
    // « PR » va aux puissances et « PS » n'est pas libre : le X marque la
    // rencontre des deux chapitres.
    'calc-prio-relatifs':         'PX',   // Prio-Bot Relatifs — Priorités × relatifs
    // « M » COMME MOINS, ET NON COMME PRIORITÉS : tous les « P? » utiles étaient
    // pris, et ce chapitre-ci ne porte de toute façon pas sur l'ordre des
    // opérations mais sur la suppression d'une parenthèse.
    'calc-oppose-regle':          'MD',   // La règle du signe : −(−4) = ?
    'calc-oppose-enlever':        'MF',   // Enlever les parenthèses, ligne à ligne
    'calc-prio-oppose':           'MB',   // Le Moins devant la Parenthèse (priorités)
    'calc-compte-est-bon':        'CB',   // Le Compte est Bon
    'calc-poser':                 'PS',   // Poser une opération
    'calc-poser-multiplication':  'MU',   // Poser une multiplication
    'calc-poser-division':        'PD',   // Poser une division
    'calc-arcade-sprint':         'SC',   // Sprint Chrono
    'calc-arcade-moles':          'CT',   // Attrape le Résultat (ex-Chasse aux Taupes)
    'calc-moles-tables':          'TT',   // Attrape le Produit (ex-Taupes des Tables)
    'calc-arcade-shooter':        'MM',   // Météorites Mathématiques
    'calc-math-memory':           'MT',   // Memory des Tables
    'calc-labyrinthe':            'LM',   // Labyrinthe Mathématique
    'calc-mathodu':               'MA',   // Mathdoku
    'logi-strimko':               'SH',   // Strimko
    'logi-approxdoku':            'AX',   // ApproXdoku
    'voc-jardin':                 'JR',   // le JaRdin
    'voc-dingbats':               'DZ',   // DingbatZ — « DG » est déjà la Dictée de Grands nombres
    'calc-binairo':               'BN',   // Binairo
    'calc-nova':                  'NV',   // Nova
    'calc-escadrille':            'ET',   // Escadrille des Tables
    'calc-sudoku':                'SU',   // Sudoku
    // LES SIX JEUX DE LA NUIT DU 26 OCTOBRE.
    'logi-kakuro':                   'KK',
    'logi-yohaku':                   'YK',
    'logi-suguru':                   'SZ',
    'logi-gratte-ciel':              'AA',
    'logi-chemin-nombres':           'AB',
    'logi-allumettes':               'AH',
    'logi-allumettes-egalite':       'AJ',   // Les Allumettes à Déplacer
    'logi-traversee':                'TV',   // La Traversée
    'logi-pont-lampe':               'AK',   // Le Pont et la lampe (PL, PT et PN sont pris)
    'jeu-bumpy':                     'AW',   // Mathy (ex-Bumpy) — la balle qui rebondit
    'jeu-boulder-dash':              'AY',
    'geo-estimer-angle':             'AZ',   // À vue d'œil — estimer un angle   // Boulder Dash — la mine et les rochers
    'logi-pendu':                    'ME',   // Le Pendu Mathématique (MOT)
    'logi-shikaku':               'RT',   // RecTangles — « SK » est aux serpents, « RE » au carré
    'calc-garam':                 'GA',   // Garam
    'calc-course':                'CM',   // Course Mathématique
    'calc-multikart':             'KT',   // multiKarT — « MK » est Milli, Kilo, Méga
    'calc-micro-math':            'MX',   // Micro Math — « MM » et « MC » sont pris
    'calc-star-multi':            'XS',   // Star multi, à l'envers — « SM » est le Sim, « SX » le signe ×
    'calc-prisma':                'RY',   // pRisme — PR, RS, RM, SP, MP, AM, PM sont pris
    'calc-traversee-piegee':      'VG',   // VaGues (La Traversée Piégée) — TP et tous les P sont pris
    'calc-micro-defis':           'EZ',   // ÉclairZ (Micro-Défis Éclairs) — MD, EM et DF étaient pris
    'calc-bomber-math':           'BM',   // Bomber-Math
    'calc-divi-bulles':           'DX',   // DiviX (Divi-Bulles) — DB, DV et DL étaient pris
    'calc-bubble-math':           'BU',   // BUbble Math — BL était pris
    'calc-orbe-canon':            'ZB',   // Zone des Billes (Orbe-Canon) — tous les O sont interdits
    'calc-sprint-numerique':      'SB',   // Sprint, saut à la Barre — SN, SP, SR et ST étaient pris ; SB est le seul S libre
    'calc-labyrinthe-runique':    'KL',   // Clés du Labyrinthe (runique) — LR et RU étaient pris
    'num-ascenseur-relatifs':     'XD',   // L'Ascenseur des relatifs — code imposé
    'calc-forge-proportions':     'FH',   // Forge, Haut-fourneau — FO était voulu, mais le O est hors de l'alphabet ; FH est le seul F libre
    'calc-tetris':                'MH',   // La Chute des Nombres (ex-Math Tetris)
    'calc-vault':                 'CF',   // Le Coffre-Fort
    'calc-duel':                  'DT',   // Duel des Tables (à deux)
    'calc-arpenteurs':            'AP',   // Les Arpenteurs
    'voc-anagrammes':             'AV',   // Anagrammes du Vocabulaire
    'voc-mots-croises':           'MC',   // Mots Croisés Mathématiques
    'log-tasuko':                 'TA',   // Tasuko
    'calc-pyramide-nombres':      'PN',   // La Pyramide des Nombres
    'log-mastermind':             'MS',   // Mastermind
    'voc-pyramide':               'PY',   // La Pyramide des Mots
    'voc-mot-code':               'CD',   // Le Mot Codé
    'calc-diviseurs':             'CH',   // Le Chasseur de Diviseurs
    'logi-pipopipette':           'PT',   // La Pipopipette
    'logi-puissance4':            'PU',   // Puissance 4
    'logi-sim':                   'SM',   // Le Sim
    'voc-mots-caches':            'CE',   // Mots Cachés Mathématiques
    'calc-chantier':              'CN',   // Le Chantier des Blocs
    'logi-othello':               'TH',   // Othello
    'logi-dames':                 'JD',   // Jeu de Dames
    'logi-echecs':                'EC',   // Échecs
    'logi-logigramme':            'LG',   // Le Logigramme
    'calc-skweek':                'PA',   // Le Peintre
    'logi-hashi':                 'HA',   // Le Hashi
    'logi-slitherlink':           'SL',   // Le Slitherlink
    'logi-futoshiki':             'FU',   // Le Futoshiki
    'logi-enquete':               'EN',   // L'Enquête
    'logi-mot-secret':            'MY',   // Le mot secret, le MYstère — MS, MO et ME étaient pris
    'logi-enigme-feuille':        'NF',   // éNigme sur Feuille — EN et EF étaient pris
    'logi-pentaminos':            'NS',   // Les Pentaminos
    'logi-transvasements':        'NW',   // Les Transvasements
    'logi-cavaliers':             'CY',   // L'énigme des cavaliers
    'dec-chute':                  'ND',   // La Chute des Décimaux
    'logi-carre-magique':         'MG',   // Le Carré Magique
    'logi-hexagrille':            'HX',   // L'Hexagrille
    'calc-bons-chemins':          'BC',   // Les Bons Chemins
    'calc-2048':                  'XA',   // 2048
    'logi-dominos':               'DM',   // Les Dominos
    'logi-demineur':              'DE',   // Le Démineur
    // « CN » et « CB » sont pris (le Chantier des Blocs, le Compte est Bon) :
    // on garde « BL », comme les BLocs qu'on colorie.
    'logi-colorier-nombres':      'BL',   // colorier les BLocs
    'calc-math-crush':            'CU',   // Math Crush
    'num-problemes':              'HP',   // Histoires en Pagaille
    'num-proportion-tableau':     'TB',   // Tableau de Proportionnalité
    'num-pourcentages':           'PW',   // les POurcentages (les autres P étaient pris)
    // Les pourcentages de troisième : EV, les ÉVolutions.
    'num-pourcentages-3e':        'EV',   // Pourcentages : évolutions
    'calc-point-a-point':         'PF',   // Le Point à Point
    'jeu-petites-ailes':          'AL',   // Les Petites Ailes
    'frac-compare':               'DF',   // Duel de Fractions
    'frac-add':                   'AF',   // Addition de Fractions
    'frac-egalite':               'EG',   // L'Égalité à Compléter
    'frac-facteur':               'FK',   // Par Combien ?
    'frac-egales':                'FE',   // Est-ce la Même Fraction ?
    'frac-produit':               'FP',   // Multiplier des Fractions
    'frac-produit-pose':          'BF',   // Poser un Produit de Fractions (Barrer)
    'frac-graduation':            'FR',   // FRaction sur la droite graduée
    'num-encadrement':            'NE',   // Inégalités et Encadrement
    'num-euclidienne':            'EF',   // Euclidienne : quotient et reste
    'mes-duree':                  'DH',   // Durées en Heures
    'num-divisibilite':           'CJ',   // Critères de divisibilité
    'frac-somme-posee':           'AN',   // Poser une Addition de Fractions
    'frac-probleme':              'HF',   // Histoires de Fractions
    'frac-samurai':               'SF',   // Le Samouraï des Fractions
    'frac-astro-simplif':         'FS',   // Fractions Simplifiées — « AS » est déjà pris
    'frac-pizza':                 'PZ',   // La Pizzeria des Fractions
    'frac-alchimiste':            'XC',   // l'alchimiste : « AF » et « AC » pris, code imposé
    'frac-lire':                  'LF',   // Lis la Fraction
    'dec-compare':                'DD',   // Décimaux en Duel
    'geo-inegalite-triangulaire': 'TX',   // le Triangle eXiste-t-il ? (15 décembre)
    'geo-angles-manquants':       'VM',   // La Valeur Manquante
    'geo-angles-nommer':          'NA',   // Le Nom des Angles
    'geo-quadrilateres':          'RG',   // L'oRGanigramme des Quadrilatères
    'geo-programme-construction': 'GP',   // Géométrie : le Programme de construction
    // « QM » serait plus parlant, mais Q ne fait pas partie des vingt-trois
    // lettres : on garde « TF », comme TransFormation.
    'geo-quadri-morph':           'TF',   // Le quadrilatère qui se TransForme
    'geo-thales-redaction':       'TZ',   // ThalÈs : la rédaction
    // « TG » aurait été plus parlant, mais il est déjà pris par la Flèche qui
    // Glisse : on garde « HY », comme HYpoténuse — c'est le côté par lequel on
    // commence, et celui qui donne son nom au reste.
    'geo-trigo-cotes':            'HY',   // HYpoténuse, opposé, adjacent
    'geo-trigo-calcul':           'TJ',   // TrigonométrieJ — « TG », « TR » et « TC » sont pris

    // --- Repris de la branche principale à la fusion du 10/09 ---------------
    'geo-repere-relatifs-lire':   'NG',   // coordonnées NéGatives
    'geo-notations':              'SN',   // Segment, droite, demi-droite — « SD » était pris
    'geo-notations-sprint':       'SG',   // Sprint des notations — « SN » vient d'être pris
    'geo-cercle-vocabulaire':     'VC',   // Le Vocabulaire du Cercle
    'geo-notation':               'SD',   // Segment, Droite ou Demi-droite ?
    'geo-redaction':              'RJ',   // Rédiger une Justification
    'geo-pythagore':              'TE',   // Le Théorème de Pythagore
    'geo-atelier-instruments':    'AG',   // Atelier de Géométrie : Règle, Équerre et Compas
    'geo-repere-placer':          'PG',   // Placer un Point
    'geo-repere-lire':            'LR',   // Lire des Coordonnées
    'geo-symetrie-quadrillage':   'SY',   // Le Symétrique aux Carreaux
    'geo-transfo-quadrillage':    'TM',   // Tracer l'Image d'une Figure
    'geo-tuyaux':                 'TY',   // les TuYaux à tourner
    'geo-lasers':                 'LZ',   // le rayon LaZer et les miroirs
    'geo-translation-fleche':     'TG',   // La Flèche qui Glisse
    'geo-course-vecteurs':        'CV',   // La Course de Vecteurs
    'geo-vecteurs-chasles':       'VT',   // les Vecteurs bouT à bouT (Chasles)
    'geo-vecteurs-multiples':     'VK',   // les Vecteurs multipliés par K
    'geo-vecteurs-calcul':        'VH',   // les vecteurs (cHasles) au tableau
    'geo-homothetie':             'HM',   // l'HoMothétie sur quadrillage (15 décembre)
    'geo-sections':               'SJ',   // Sections de solides (15 décembre)
    'geo-sphere':                 'LL',   // Latitude et Longitude (15 décembre)
    'geo-pavage':                 'ST',   // Symétrique par Rapport à Quoi ?
    'geo-mosaique':               'MZ',   // La Mosaïque des Transformations
    'geo-angles':                 'AE',   // Angle Master
    'geo-chat-geometre':          'CG',   // Le Chat Géomètre
    'geo-chat-libre':             'GE',   // Le Chat Géomètre — atelier libre
    'geo-galactic':               'GT',   // Galactic : Tir aux Angles
    'geo-ville':                  'PV',   // Le Plan de Ville
    'geo-coder-figure':           'FG',   // Code la figure
    'geo-coder-triangle':         'KY',   // Code le Triangle (TC, TR, TG, TV, TY pris ; ni I, ni O, ni Q)
    'geo-nature-triangle':        'NY',   // Quel est ce Triangle ? (la Nature)
    'geo-laby-nombres':           'LN',   // Le labyrinthe des nombres
    'geo-chemin-numerote':        'NU',   // Le chemin numéroté
    'geo-sans-croiser':           'RC',   // Relier sans Croiser
    'geo-relier-points':          'RP',   // Relie les points
    'geo-cubes-compter':          'CS',   // Combien de Cubes ?
    'geo-solides-denombrer':      'CL',   // Compter sur un solide
    'geo-solides-nommer':         'SV',   // les Solides et leur Vocabulaire
    // L'épreuve d'automatismes : AT, AM, EA, AU étaient pris. UT, aUTomatismes.
    'auto-epreuve':               'UT',   // Épreuve d'Automatismes
    // Le QCM du professeur : QC est interdit (le Q ne se dicte pas), CM, KM,
    // MC étaient pris. XM, la croix qu'on coche dans un QCM.
    'qcm-prof':                   'XM',   // QCM du Professeur
    // Parallèles, perpendiculaires, sécantes : PS, PP, PD, SC étaient pris. DY
    // pour les DroYtes — le Y est le croisement de deux sécantes.
    'geo-droites':                'DY',   // Parallèles, Perpendiculaires, Sécantes
    // La Droite Rouge : DR, RD, RG, RE, RU étaient pris. RZ, le Rouge.
    'geo-droite-rouge':           'RZ',   // La Droite Rouge
    'geo-automate':               'AU',   // L'Automate
    'geo-dedale-forme':           'DA',   // Les Dédales
    'geo-mat-echecs':             'EM',   // Échecs : mat en un, mat en deux
    'geo-thales':                 'TR',   // Le Théorème de Thalès
    'mes-perimetre-triangle':     'RD',   // le touR D'un triangle (TR et TP étaient pris)
    'mes-disque':                 'DS',   // le DiSque (Q ne fait pas partie de l'alphabet)
    'mes-volumes':                'VE',   // le VolumE (VL est pris par les intervalles)
    // Agrandir, réduire : AR, AG, GR, RD, KK étaient pris. KC, le rapport K
    // et ses puissanCes.
    'mes-agrandissement':         'KC',   // Agrandir, Réduire
    'mes-echelles-plans':         'KP',   // plans et Cartes à l'échelle (15 décembre)
    'mes-contenances':            'LV',   // Litres et Volumes
    'mes-aires':                  'FC',   // les Figures et leur Contenu (AI, AR sont pris)
    'mes-perimetre':              'TU',   // Le Tour du Rectangle
    'mes-perimetre-qcm':          'PH',   // Périmètre : à toi de choisir
    'mes-aire':                   'CX',   // Carreaux et Surfaces
    'mes-conversion':             'TC',   // Le Tableau de Conversion
    'mes-grandeurs-composees':    'GC',   // Les Grandeurs Composées
    'mes-vitesse':                'TD',   // Temps, Distance, Vitesse
    'mes-jezzball':               'JE',   // JezzBall
    'geo-tangram':                'TN',   // Le Tangram
    'mes-heure':                  'UH',   // Quelle heure est-il ?
    'don-tableau-croise':         'TL',   // Le Tableau à Double Entrée (TabLeau)
    'logi-serpents':              'SK',   // les serpents (SnaKes, son nom d'origine)
    'calc-croises':               'XK',   // les croiXés du calcul
    'don-tableur':                'EL',   // L'École du Tableur
    'defi-tour-brahma':           'HN',   // La Tour de Hanoï (Tour de Brahma)
    'defi-grenouilles':           'GR',   // Les Grenouilles
    'defi-parking':               'PK',   // Le Parking
    'defi-embouteillage':         'EB',   // L'Embouteillage
    'defi-pousseur':              'PJ',   // Le Pousseur
    'defi-trefles':               'TK',   // Le Trèfle à Quatre Feuilles

    // --- Seconde : ensembles et intervalles ---
    //
    // PAS DE I, PAS DE O, PAS DE Q. J'avais d'abord écrit IV, IC et ID —
    // mnémoniques pour « intervalle », et silencieusement invalides : la lettre
    // de contrôle rend `null` sur une lettre hors alphabet, `codeCourt` rend
    // alors la chaîne VIDE, et mes trois exercices « partageaient » ce vide.
    // L'alphabet de ces codes en compte vingt-trois, parce qu'ils se DICTENT en
    // classe et qu'un I, un O ou un Q s'entendent comme un autre.
    'sec-intervalles':            'VL',   // Intervalles : les trois écritures
    'sec-equations':              'EJ',   // Équations, inéquations, signes (15 décembre)
    'sec-fonctions-reference':    'FZ',   // les Fonctions de référence (15 décembre)
    'sec-repere':                 'MV',   // Milieu, distance, Vecteurs (15 décembre)
    'sec-droites':                'YD',   // droites, « Y = … », et systèmes (15 décembre)
    'sec-evolutions':             'EW',   // Évolutions (15 décembre)
    'sec-statistiques':           'SW',   // Statistiques de Seconde (15 décembre)
    'sec-probabilites':           'BP',   // proBabilités de Seconde (15 décembre)
    'sec-intervalles-ecrire':     'NT',   // Le bon côté du crochet
    'sec-intervalles-demi':       'ZA',   // Demi-droites et infini
    'rc-pas':                     'RS',   // Racines carrées, pas à pas (Simplifier)
    'sec-valeur-absolue':         'VB',   // Valeur absolue : représenter sur un axe
    'sec-ensembles':              'EA',   // Le plus petit ensemble de nombres
    'sec-union-inter':            'EU',   // Union et intersection d'intervalles
    'sec-union-inter-vide':       'EX',   // Quand l'intersection est vide
    // LES DOUZE CARTES DE FACTORISATION SONT DEVENUES DEUX — Rémy : « on a
    // quand même beaucoup d'exercices pour la même chose ». Les barreaux sont
    // des cases à cocher, pas des exercices.
    //
    // LES DEUX CODES SONT REPRIS À CE QU'ILS DÉSIGNAIENT DÉJÀ, et c'est le
    // moindre mal. La règle de cette table est qu'un code ne change jamais ;
    // un exercice supprimé la met en défaut de toute façon — son code
    // n'ouvrirait plus rien. En donnant FB (le barreau 1) à la carte
    // « Factoriser » et EE (le 3 pas à pas) à « Factoriser pas à pas », un
    // code dicté l'an dernier ouvre encore l'exercice qui contient sa
    // question, réglages à cocher près. Les dix autres sont retirés : ils ne
    // désignent plus rien, et un code qui ouvre le vide vaut moins qu'un code
    // refusé.
    'fac':                        'FB',   // Factoriser : a² − b² et facteur commun
    'fac-pas':                    'EE',   // Factoriser pas à pas
    'fac-carre':                  'KR',   // le KaRré remarquable, à reconnaître
    'fac-brouillon':              'FW',   // Factoriser au brouillon — W : la lettre restée libre, la même que DW
    'geo-appartenance':           'KA',   // appartenance : le point est-il dessus ?
    'geo-appartenance-demi':      'KD',   // …avec les Demi-droites
    'geo-codage-lire':            'LE',   // Lire un codagE
    'geo-milieu':                 'ML',   // Le MiLieu
    'cf-1':                       'GB',   // Deux fractions, dénominateur multiple
    'cf-2':                       'GD',   // Dénominateurs quelconques
    'cf-3':                       'GF',   // Produit : simplifier avant
    'cf-4':                       'GG',   // Diviser par une fraction
    'cf-5':                       'GH',   // Un entier devant une parenthèse
    'cf-6':                       'GJ',   // Les priorités
    'cf-7':                       'GK',   // Une fraction de fractions
    'cf-8':                       'GL',   // Produit de deux parenthèses
    'cf-9':                       'GM',   // Un entier devant une parenthèse
    'cf-10':                      'GS',   // Les priorités
    'cf-11':                      'GU',   // Produit de deux parenthèses
    'cf-12':                      'GV',   // Une fraction de fractions
    'cf-ensemble':                'GW',   // Calculer, puis dire l'ensemble
    'cf-revision':                'GN',   // Les quatre opérations
    'cf-pas':                     'GX',   // Fractions, pas à pas
    // DÉVELOPPER — les quinze cartes sont devenues deux, pour la même raison
    // que la factorisation ci-dessus. DB désignait le barreau 1 et désigne
    // maintenant l'exercice entier ; EK, le pas à pas de la simple, désigne le
    // pas à pas tout court.
    'dev':                        'DB',   // Développer : simple et double
    'dev-pas':                    'EK',   // Développer pas à pas
    'dev-bilan':                  'DL',   // Développer : Le bilan des identités
    'dev-brouillon':              'DW',   // Développer au brouillon (même lettre que FW)
    // LES RACINES CARRÉES — R comme racine, et la seconde lettre monte avec le
    // barreau, de sorte que l'ordre dicté soit celui de la progression.
    'rc-1':                       'RA',   // Les carrés parfaits
    'rc-2':                       'RB',   // √a × √b
    'rc-3':                       'RE',   // Sortir un carré, en un pas
    'rc-4':                       'RF',   // Le plus grand carré — √72 = 6√2
    'rc-5':                       'RH',   // Multiplier deux racines
    'rc-6':                       'RK',   // Additionner : simplifier d'abord
    'rc-7':                       'RL',   // La racine ne traverse pas une addition
    'rc-8':                       'RM',   // Diviser, et le dénominateur
    'rc-revision':                'RN',   // Les quatre premiers barreaux
    // ── LES QUATRE JEUX DE CLASSE ──────────────────────────────────────────
    //
    // Leurs initiales étaient toutes prises : les 23 codes commençant par P
    // sont pris depuis longtemps. On applique donc la règle écrite en tête de
    // ce fichier — « la lettre suivante du premier mot » :
    // pLaTeau, cHat perChé, RUée, pLUie.
    // MP et PM étaient pris : on applique la règle de ce fichier — la lettre
    // suivante du premier mot. mUltiplier Par une Puissance.
    // RP, PR, RL et LR étaient pris : rElier les Puissances.
    'num-puissances-relier':      'EP',   // Relier les Puissances de 10
    // eXposants : RG, RE, RS et PG étaient pris.
    'num-puissances-regles':      'XP',   // Les Règles des Puissances
    // ÉcHelle : EC, ET et EL étaient pris.
    'num-echelle-tailles':        'EH',   // L'Échelle des Tailles
    'num-prefixes-tableau':       'MK',   // Milli, Kilo, Méga — le tableau
    'num-puissances-produit':     'UP',   // Multiplier par une Puissance de 10
    'num-puissances-deux-temps':  'ES',   // Écriture Scientifique en deux temps
    'calc-plateau-nombres':       'LT',   // Le Plateau des Nombres
    'num-chat-perche':            'HC',   // Le Chat Perché
    'num-la-ruee':                'RU',   // La Ruée
    'num-pluie-nombres':          'LU',   // La Pluie de Nombres
};

/** L'exercice que désignent ces deux lettres, ou undefined. */
export const EXERCICE_PAR_IDENTITE = new Map(
    Object.entries(CODES_EXERCICES).map(([id, identite]) => [identite, id])
);

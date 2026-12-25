# Les cent énigmes de Mamie Jo : le plan

Rémy, 25 décembre : « tu m'en refais 100 nouvelles très progressive avec plein de concepts d'énigmes, de tout ce qui est à tracer,
relier, […] décripter, avec des chouettes décors détaillés, avec plein de concept mathématique et peut être des mots/bout de phrase ».
Puis, sur l'île : « pas clair la page 3 et je préfère qu'on ne plie pas ». Puis : « C est génial fais moi 9 autres mondes ».

Un lieu, c'est onze pages : une ouverture (0), neuf énigmes (1 à 9) qui donnent chacune un morceau de phrase, et une dernière (10) où la
phrase entière dit quoi faire et donne la clé du lieu suivant. Réponses, phrases et clés : `lieux.mjs`. L'île (`ile/`) est le modèle.

## Les règles, chacune payée

1. **Une seule chose à deviner par page.** Au premier regard, un élève doit savoir quoi faire. La page 3 de l'île demandait un angle, une
   origine, un sens et un tableau : « pas clair ».
2. **Une phrase par page**, 150 signes au plus, qui dit le geste avec ses mots (« Relie à la règle… », « Range… du plus petit au plus
   grand »). Elle tutoie. Pas de jargon, pas d'écriture inclusive ni de genre pour l'élève (« trouvé », jamais « tu es arrivé »).
3. **L'ordre des lettres se voit** : un dessin au-dessus de chaque case (`marque`), des numéros, ou « de haut en bas » dans la phrase.
4. **Rien à plier, rien à découper.**
5. **Aucune longueur en centimètres** sans une échelle dessinée sur la page : la feuille s'imprime à toutes les tailles.
6. **Le noir et blanc suffit** : jamais une réponse, un ordre ou une distinction par la seule couleur (forme, motif, pointillé, nom).
7. **Les fractions en colonne** (`K.fraction`), le vrai signe moins « − », la virgule décimale, les unités avec une espace.
8. **Les pièges sont des erreurs d'élève** (la mauvaise opération, l'autre graduation), jamais des ambiguïtés du dessin. Une fausse
   lettre est à au moins 60 px d'une bonne quand on mesure. Deux réponses défendables, c'est une page à refaire.
9. **Chaque page porte `verifier()`**, qui RÉSOUT la page à partir des données dessinées (il recalcule, il ne recopie pas la réponse) et
   jette si une seconde solution existe.
10. **Le décor est une scène**, pas un fond : premier plan, plan moyen, lointain, lumière, ombres, trois à dix objets du lieu. Il ne passe
    jamais sur un texte, ne ressemble jamais à un élément du jeu, et n'ajoute pas de fausses lettres.
11. Rien d'inventé qui se donnerait pour vrai : une donnée réelle (une distance d'astre, un alphabet) est exacte, ou n'est pas dite réelle.

## 1. Le grenier (CM2-6e) — clé BALANCE
Poutres, lucarne, poussière dans la lumière, malles, vieux jouets, toiles d'araignée.
1. DANS — *Les tiroirs*. Quatre clés portent une multiplication ; un meuble de seize tiroirs porte des produits et des lettres. Clés au-dessus des cases. Pièges : produits voisins (54, 56, 63, 72…).
2. LA MALLE — *Les vieilles photos*. Sept photos datées en chiffres romains, à ranger de la plus ancienne à la plus récente ; une ardoise donne I, V, X, L, C, D, M.
3. DU HIBOU — *Les bouliers*. Sept bouliers à trois tiges (centaines, dizaines, unités) ; des boîtes numérotées portent les lettres. Pièges : une tige vide (305, 350, 35).
4. LIS — *La broderie*. Noircir les multiples de 9 dans une toile de 17 × 7 : trois lettres apparaissent.
5. UNE PERLE — *La lettre de Mamie Jo*. Une vraie petite lettre manuscrite, sans apostrophe ni trait d'union ; huit codes « ligne, mot, lettre ».
6. SUR — *Les mots mêlés*. Mots de maths à barrer (trois directions) ; il reste exactement trois lettres.
7. QUATRE — *La souris*. Elle ne marche que sur les lattes multiples de 6 (un seul chemin) et ramasse des lettres.
8. APRES — *La machine à écrire*. Mamie a tapé une touche trop à droite sur un clavier français dessiné (^ est à droite de P).
9. LA CLOCHE — *L'arbre de la famille*. Pyramide : chaque portrait vaut la somme des deux du dessous ; huit portraits numérotés à compléter (additions et soustractions), une table nombre → lettre.
10. *Les colliers*. Quatre malles ouvertes (hibou, chat, ours, souris), dans chacune un collier fermé de perles à lettres avec une cloche, une étoile, une clé. Une perle sur quatre après la cloche.

## 2. Le marché (6e) — clé VOYAGEUR
Place pavée, étals à rayures, cageots, balances, guirlandes, façades.
1. PASSE — *Les balances*. Cinq cadrans à aiguille (graduations 0,1 kg) ; des étiquettes de masse portent les lettres.
2. DU MIEL — *Les pots de miel*. Six pots de même hauteur, gradués en parts égales, chacun avec sa fraction : on les remplit, puis on les range du moins plein au plus plein.
3. AU PAIN — *Les dominos*. Une chaîne de dominos-fractions : deux moitiés qui se touchent valent la même chose ; départ marqué ; chaque domino a sa lettre.
4. PUIS — *Le ticket taché*. Une addition de prix posée ; quatre chiffres sous des taches numérotées ; une ardoise chiffre → lettre.
5. AUX OLIVES — *Le mètre du drapier*. Un ruban de 0 à 3 m sur trois rangs ; neuf longueurs (1,25 m ; 0,8 m…) ; pièges 1,05 et 1,5.
6. PAR — *Le carrelage*. Noircir les carreaux plus grands que 0,5 (17 × 7) ; pièges 0,45 ; 0,125 ; 0,09.
7. LE TRAJET — *Au même prix*. Huit pancartes « 3 kg, 6 €, donc 5 kg ? » ; les pièces portent les lettres.
8. LE PLUS — *Les piles de cageots*. Six piles en perspective, tous les sommets visibles ; compter aussi les cageots cachés ; table nombre → lettre.
9. COURT — *Les cinq fruits*. Quatre balances dessinées (égalités et inégalités) ; ranger les fruits du plus léger au plus lourd (ordre unique).
10. *Le plan du marché*. Un réseau d'allées avec des longueurs ; aller du miel au pain, puis aux olives par le plus court : les lettres des carrefours traversés. Plus court chemin unique, prouvé.

## 3. La gare (6e) — clé FUNAMBULE
Verrière, horloge, vapeur, wagons, valises, panneaux.
1. MONTE — *Les horloges*. Cinq horloges à aiguilles, avec un soleil ou une lune (matin, après-midi) ; un tableau des départs sur 24 h.
2. A BORD — *Les billets*. Départ et durée : trouver l'heure d'arrivée ; retenue de 60.
3. DU TRAIN — *Les aiguillages*. Sept wagons, un ticket « G D D » chacun ; les voies MONTENT dans la page, pour que gauche reste à gauche ; huit quais.
4. DE ONZE — *Le métro*. Six trajets « [dessin] vers [dessin] : 4 stations », les deux dessins étant sur la même ligne.
5. HEURES — *Le tableau à palettes*. Chaque lettre a avancé de trois ; une bande d'alphabet.
6. ET NOTE — *Les voyages*. Six trains, heures de départ et d'arrivée ; ranger du plus court au plus long voyage.
7. LA LETTRE — *Les places*. Une voiture vue d'en haut, 60 sièges à lettres, numérotés seulement au début (quatre par rang) ; huit billets.
8. DE CHAQUE — *À vol d'oiseau*. Une carte avec échelle ; « [ville] : 40 km » : la lettre est à cette distance exacte (compas) ; quatre villes de départ au plus.
9. ARRET — *La file d'attente*. Des morceaux de file (« [ours] [?] [chat] ») ; remettre cinq voyageurs dans l'ordre (unique, prouvé).
10. *Le graphique des trains*. Distance en fonction du temps, six trains ; celui de onze heures s'arrête neuf fois (paliers) : une lettre par arrêt.

## 4. Le cirque (6e-5e) — clé NAUFRAGE
Chapiteau rayé, piste de sciure, projecteurs, gradins, roulottes, affiches.
1. TOURNE — *Les cerceaux*. Pour chaque case, un dessin au centre et un dessin sur le cercle : le cercle tracé passe par une seule lettre.
2. LA ROUE — *Le reflet du fil*. Symétrie d'axe, l'axe étant un fil tendu oblique ; six acrobates, leur image est une lettre.
3. DU LION — *Les enclos*. Six polygones à côtés comptables sur un quadrillage ; ranger par périmètre ; les aires trompent.
4. DE CINQ — *Les cadres des clowns*. Douze quadrilatères codés, dessinés de travers ; seuls les losanges gardent leur lettre (le carré en est un), de gauche à droite.
5. CRANS — *D'un seul trait*. Dix figures numérotées ; garder celles qu'on trace sans lever le crayon ni repasser.
6. COMME — *Les cartes du magicien*. Cinq cartes de nombres (binaire, 1 à 26) ; « mon nombre est sur ces cartes-là, et pas sur les autres » : c'est le rang de la lettre.
7. UNE MONTRE — *Le carré magique*. Quatre nombres donnés, neuf cases ; table nombre → lettre ; lire les cases dans l'ordre.
8. PUIS — *Tes yeux se trompent*. Quatre illusions d'optique ; au compas, quel trait est aussi long que le modèle ?
9. REGARDE — *Un tour de roue*. Sept roues de diamètres donnés font un tour complet sur une piste graduée (π ≈ 3,14) ; pièges : 2 fois et 3 fois le diamètre, le rayon.
10. *Les quatre roues*. Lion, tigre, ours, éléphant : un disque percé de huit trous dans une couronne de vingt-quatre lettres. Tourner le disque du lion de cinq crans dans le sens d'une montre, lire à partir du repère.

## 6. La forêt (5e) — clé NAUTILUS
Futaie, rais de lumière, champignons, fougères, animaux, ruisseau, souches.
1. TRACE — *Les tentes*. Cinq triangles, deux angles donnés (dont un isocèle codé) ; l'angle qui manque ; table degrés → lettre.
2. LA DROITE — *Les sentiers parallèles*. Des sentiers parallèles (codés) coupés par d'autres ; garder les lettres des angles de 65°, de haut en bas ; pièges 115° et un sentier non parallèle.
3. PARALLELE — *Les clairières*. Neuf surfaces sur quadrillage (triangles, parallélogrammes) ; aire → lettre.
4. A LA — *Un seul est juste*. Trois rangées de cinq calculs à priorités ; dans chaque rangée un seul est juste.
5. RIVIERE — *Le quatrième piquet*. Deux côtés dessinés d'un parallélogramme : la lettre est au quatrième sommet.
6. QUI — *Les feuilles*. Trois rangées de cinq motifs ; dans chaque rangée un seul a un centre de symétrie ; pièges : des axes sans centre.
7. PASSE — *Le plus court jusqu'à l'eau*. Cinq animaux vont boire par le plus court chemin : la perpendiculaire à la rive, qui porte les lettres.
8. PAR LE — *Le chêne creux*. Programme de calcul (× 3, − 4…) ; cinq glands ; souche → lettre.
9. CHENE — *Le gué des nombres premiers*. Un seul chemin de pierres premières ; lettres sur la route.
10. *La carte du garde*. Rivière, clôture, route ; plusieurs arbres ; tracer la parallèle à la rivière passant par le vieux chêne : huit lettres dessus.

## 7. Le sous-marin (4e) — clé DONJON
Cuivre, hublots, cadrans, vannes, lumière verte, abysses, créatures.
1. REMPLACE — *Les cadrans*. Écriture scientifique ↔ nombre décimal ; huit étiquettes.
2. X PAR — *Les vannes*. Quatre tuyaux multiplient par des relatifs ; le résultat → lettre.
3. MOINS — *Les sas*. Cinq équations ; la solution → lettre (relatifs).
4. DEUX — *La bataille navale en solitaire*. Nombres au bout des lignes et colonnes, flotte donnée, bateaux jamais côte à côte ; les quatre sous-marins d'une case gardent les lettres. Solution unique, prouvée.
5. DANS — *L'écran du sonar*. Quatre petits nonogrammes (5 × 5), solution unique ; chacun dessine une lettre.
6. CHAQUE — *Les bouteilles d'air*. Six plongeurs, fractions de fractions ; ranger de la bouteille la plus vide à la plus pleine.
7. HUBLOT — *Par le hublot*. Six hublots montrent en gros un morceau du grand paysage, avec un point rouge : quelle lettre est à cet endroit ?
8. PUIS — *La table des machines*. Table de multiplication à trous avec des relatifs ; quatre cases numérotées ; table nombre → lettre.
9. RANGE — *Les torpilles*. Cinq puissances à ranger dans l'ordre croissant.
10. *Les six hublots*. Une expression en x par hublot ; pour x = −2, ranger dans l'ordre croissant.

## 8. Le château fort (4e) — clé TELESCOPE
Pierre, douves, bannières, armures, torches, banquet.
1. PIQUE — *Les échelles*. Pythagore : longueur de cinq échelles.
2. TON COMPAS — *Les blasons*. Hachures héraldiques (vraies : traits verticaux gueules, horizontaux azur, points or, vide argent, quadrillé sable, diagonales sinople) croisées avec un animal ; tableau à double entrée.
3. SUR — *Les bannières*. Neuf triangles donnés par leurs trois longueurs ; garder les triangles rectangles, de gauche à droite (réciproque de Pythagore).
4. LA TOUR — *Le banquet*. Une recette pour 6, le banquet pour un autre nombre ; six quantités.
5. DU ROI — *Les cinq gardes*. Un par ligne, un par colonne, un par salle, jamais côte à côte ; lire de haut en bas. Unique, prouvé.
6. OUVRE — *Les ombres*. Un bâton et son ombre donnent la hauteur de cinq tours.
7. LE DE — *Les tours de dés*. Faces opposées = 7 ; combien de points cachés entre les dés et dessous ?
8. TREIZE — *Les salles carrées*. Aire → côté (carrés parfaits, dont un décimal).
9. METRES — *Les oubliettes*. Vrai : porte de droite ; faux : porte de gauche ; six affirmations de 4e ; lettres des salles.
10. *Le plan du château*. Sur un quadrillage d'un mètre, un cercle de rayon 13 autour de la tour du roi (couronne) passe exactement par neuf lettres (5-12-13) ; autres tours pièges ; lecture dans le sens d'une montre depuis le drapeau.

## 9. L'observatoire (3e) — clé SERRURE
Coupole ouverte, télescope de laiton, voie lactée, instruments, cartes du ciel.
1. SUIS — *La comète*. Une courbe : lire quatre images ; lettres sur l'axe des ordonnées.
2. LES ETOILES — *Du plus proche au plus lointain*. Dix astres, distances vraies en écriture scientifique, au plus près de la Terre.
3. DE LA — *Les éclipses*. Quatre configurations de Thalès ; une longueur → lettre.
4. FONCTION — *Le chiffre de l'astronome*. Le rang x de chaque lettre a été changé en 3x + 2 ; huit nombres à défaire.
5. QUI — *La hauteur des étoiles*. Trigonométrie ; trois triangles ; valeur arrondie → lettre.
6. DOUBLE — *Les météores*. Six expériences ; ranger de la moins probable à la plus probable.
7. PUIS — *Les alignements*. Quatre couples de planètes, deux périodes : dans combien de jours de nouveau ensemble (plus petit multiple commun) ?
8. ENLEVE — *Les étoiles jumelles*. Seize expressions ; dix vont par deux (développer, factoriser, identités) ; les six seules gardent leur lettre, de haut en bas.
9. TROIS — *Les messages de lumière*. d = 300 000 km/s × t ; cinq durées → lettres.
10. *La carte du ciel*. Les étoiles de la fonction x ↦ 2x − 3 : sept points d'un repère, de gauche à droite ; pièges : 2x + 3, 3x − 2, 2(x − 3).

## 10. La salle des coffres (3e) — clé CONFIANCE
Acier brossé, roues de coffre, lasers, billets, lumière dorée, vrais procédés de cryptographie.
1. ECRIS — *Le carré de Vigenère*. Le vrai tableau 26 × 26, un mot-clé, un exemple fléché ; cinq lettres.
2. LES NEUF — *Le message en colonnes*. Transposition : on range par colonnes dans l'ordre des numéros, on lit en lignes ; « LE MOT EST LES NEUF ».
3. CLES — *Le mastermind*. Essais de mots de quatre lettres, bien placées, mal placées ; un seul mot possible.
4. DANS — *Les codes-barres*. Clé de contrôle EAN-13 (vraie règle, un exemple résolu) ; quatre chiffres effacés → lettres.
5. LE GRAND — *Les circuits*. Portes ET, OU, NON ; lampe allumée : lettre de gauche, éteinte : lettre de droite ; sept circuits.
6. COFFRE — *Les pesées*. Trois systèmes de deux équations dessinés sur des balances ; six masses → lettres.
7. PUIS — *La grille de six*. Sudoku 6 × 6 à solution unique ; quatre cases marquées ; chiffre → lettre.
8. LIS EN — *Les deux clés*. Deux grilles : noircir quand une seule des deux cases est noire (masque jetable) ; cinq lettres.
9. COLONNE — *Le programme*. Un script de blocs avec des boucles ; le lutin s'arrête sept fois sur une grille de lettres.
10. *Le grand coffre*. Neuf rangées décalées, un dessin de lieu devant chacune ; les neuf clés écrites, la colonne du milieu dit CONFIANCE.
11. *La lettre de Mamie Jo*. Pas d'énigme : la fin de l'histoire.

// LE CLASSEMENT DES ÉNIGMES — ce que chacune fait travailler, et les coups de pouce des pages en décor.
//
// RÉMY, 25 décembre : « li faur bien classer pour pas trop galérer à rechercher, er mettre aussi ce que ca expl;oite
// (calcul/angle) ». Les pages portent déjà leurs notions en toutes lettres (`maths`), mais « critères de divisibilité » et
// « multiples de 7 » ne se rangent pas ensemble tout seuls : on range donc à la main, dans dix-huit tiroirs
// (js/core/enigmes/choix.js en donne les noms). Une page peut être dans deux tiroirs.

/** Clé : d = décor, m = muette, e = pour les petits, puis le numéro de la page. */
const RANGE = {
    calcul: 'd1 d2 d8 d9 d26 m13 m20 m36 m44 e39 e42', nombres: 'd1 d5 d8 d21 d23 d24 d26 m8 m13 m32 m37 e36',
    fractions: 'd3 d10 d11 d16 m35', relatifs: 'd4 d13 m23', proportion: 'd6 d11 m29', algebre: 'd7 d12 d17 m9 m36',
    angles: 'd22 m2 m25 m27', figures: 'd9 d23 m4 m6 m12 m17 m20 m24 m26 m28 m43 e20 e30 e32 e34 e49', triangles: 'd15 d22 m29 m40',
    aires: 'd14 d18 d19 d25 m33', espace: 'm3 m15 m18 m42 m45 e37 e46', reperage: 'd4 d20 m2 m5 m14 m16 m21 m43 m49 e13 e38 e41',
    donnees: 'm5 m14 m37 m39 m48 e41', codes: 'd2 m1 m5 m8 m11 m19 m31 m32 m34 m38 m48 e28 e47 e50',
    logique: 'm7 m10 m22 m30 m31 m41 m42 m45 m46 m47 m49 m50 e21 e44 e45',
    compter: 'e7 e9 e11 e16 e18 e22 e33 e36 e39', comparer: 'e1 e12 e24 e25 e26 e27 e29 e42 e43',
    observer: 'e2 e3 e4 e5 e6 e8 e10 e14 e15 e17 e19 e20 e23 e31 e32 e35 e40 e48'
};
export const themesDe = (id) => Object.keys(RANGE).filter(k => RANGE[k].split(' ').includes(id));

/** TROIS COUPS DE POUCE PAR PAGE EN DÉCOR, un par étape : ils disent par où commencer, jamais le résultat. */
export const POUCES = {
    1: ['Repère un N dans la guirlande, puis le N suivant : combien d\'ampoules avant que tout recommence ?', 'Commence par les produits que tu connais par cœur.', 'Exemple avec 17 : dans 17, il y a 2 fois 7, et il reste 3. L\'ampoule 17 est donc comme la troisième.'],
    2: ['Pars de la droite : 1, puis le double, puis encore le double…', 'Une ampoule éteinte ne compte pas du tout, même si elle vaut beaucoup.', 'Le rang 1, c\'est A ; le rang 2, c\'est B. Compte sur tes doigts ou sers-toi de l\'alphabet de la page.'],
    3: ['Compte les parts coloriées, puis toutes les parts du disque. Peut-on dire la même chose avec des nombres plus petits ?', 'Multiplie en haut et en bas par le même nombre : tu obtiens une fraction égale.', 'Les mots se lisent stand par stand : d\'abord tous les fanions du stand A, puis ceux du B, puis ceux du C.'],
    4: ['Cherche le zéro sur le fil. À gauche, les nombres sont négatifs.', 'Soustraire un nombre, c\'est ajouter son opposé.', 'Un panier, un nombre, un vêtement, une lettre. Va dans l\'ordre des paniers.'],
    5: ['Commence par le bracelet où une seule forme se répète : 12, c\'est quel nombre fois lui-même, fois un autre ?', 'Divise par 2 tant que tu peux, puis par 3, puis par 5…', 'Mets les deux fils côte à côte et barre les perles deux par deux, une sur chaque fil.'],
    6: ['Ratio 2 : 3, cela fait 2 parts pour l\'un et 3 parts pour l\'autre. Combien de parts en tout ?', 'Trouve ce que vaut une seule part, puis multiplie. Les deux nombres ensemble doivent refaire le sac.', 'Un nombre peut servir deux fois : deux enfants peuvent avoir autant.'],
    7: ['Commence par la photo qui donne un âge sans rien demander à personne.', 'Appelle x l\'âge que tu cherches, et écris la phrase en calcul.', 'Du plus jeune au plus vieux. Vérifie : la grand-mère et le grand-père sont à la fin.'],
    8: ['Attention aux opérations : une lanterne additionne, une autre soustrait.', 'Les puissances de 2 : 2, 4, 8, 16… Continue la liste, et barre les lanternes qui n\'y sont pas.', 'Une fois écrites avec la même base, il suffit de comparer les exposants.'],
    9: ['Un axe de symétrie passe toujours par le milieu du flocon. Compte aussi ceux qui passent entre deux branches.', 'La multiplication se fait avant l\'addition. Et un flocon qui tourne sans se plier n\'a aucun axe.', 'Le rang 1, c\'est A. Le rang 26, c\'est Z.'],
    10: ['Un fil rempli par deux oiseaux pareils : quelle part du fil prend chacun ?', 'Mets toutes les fractions sur 16. Le fil entier vaut alors 16 sur 16.', 'Compare ce qui manque avec la part de chaque espèce.'],
    11: ['Compte d\'abord toutes les cases du pavillon, puis les cases coloriées.', 'Essaie d\'arriver à 100 en bas de la fraction, ou passe par 10.', 'Du plus petit pourcentage au plus grand. Aucun n\'est en double.'],
    12: ['Quatre multiplications par pierre : chaque terme de la première parenthèse avec chaque terme de la seconde.', 'Réduis avant de chercher : les termes en x s\'additionnent entre eux.', 'Si deux pierres te donnent la même expression, ce n\'est pas une erreur.'],
    13: ['Commence là où deux boules voisines sont déjà écrites : leur somme va juste au-dessus.', 'Quand la boule du haut est connue et pas celle du bas, fais une soustraction. Fais bien attention aux signes.', 'Suis les numéros des boules, de 1 à 5, et non leur place dans le sapin.'],
    14: ['Aire d\'un triangle : base fois hauteur, divisé par 2. Ici la baguette sert de base aux deux triangles.', 'Additionne les deux triangles : tu as toute la voile.', 'Compte les nœuds en partant de la voile, jamais du bout de la queue.'],
    15: ['La différence de hauteur, c\'est le crochet le plus haut moins le plus bas.', 'Les deux côtés de l\'angle droit : la largeur du passage et la différence de hauteur. Au carré, on additionne, puis on cherche la racine.', 'Deux guirlandes peuvent avoir la même longueur.'],
    16: ['Coche les bougies une par une, étage par étage.', 'Pour prendre trois quarts : divise par 4, puis multiplie par 3.', 'Chaque résultat est une place dans la guirlande : compte depuis le début.'],
    17: ['Compte seulement les allumettes qu\'on ajoute pour faire le motif suivant.', 'Ce qu\'on ajoute à chaque fois multiplie n. Il reste le petit bout du tout début.', 'Enlève d\'abord ce petit bout de la réserve, puis divise.'],
    18: ['Un côté entier moins les morceaux connus donne le morceau qui manque.', 'Longueur fois largeur. Pour les rectangles du milieu, cherche leurs mesures au bord de la toile.', 'L\'étiquette donne l\'ordre : trouve chaque aire, et note sa lettre.'],
    19: ['Rayon au carré pour le grand disque, rayon au carré pour le petit, et on enlève. Garde π à part.', 'Écris les neuf nombres sur une ligne, puis barre-les un à un, du plus petit au plus grand.', 'Une même lettre peut revenir : garde bien l\'ordre des nombres.'],
    20: ['Le premier nombre se lit de gauche à droite, le second de bas en haut.', 'Pars de l\'origine : avance d\'abord sur la ligne, puis monte ou descends.', 'Trace sans lever la règle de l\'ordre donné. Chaque dessin est un chiffre d\'affichage.'],
    21: ['Pour 5, le dernier chiffre suffit.', 'Pour 3, additionne tous les chiffres du nombre. Un nombre qui finit par 3 n\'est pas forcément bon.', 'Pour 9, additionne encore, et plisse les yeux pour voir le chiffre apparaître.'],
    22: ['Additionne les deux angles connus, puis enlève de 180. Le petit carré vaut 90.', 'Dans un triangle isocèle, les deux angles égaux sont au pied des côtés marqués pareil.', 'Un même angle peut revenir deux fois.'],
    23: ['Chaque case noire a une jumelle, à la même distance du trait rouge.', 'Compte ligne par ligne, d\'un seul côté. Et l\'autre côté ?', 'As-tu bien compté les tesselles des deux côtés ?'],
    24: ['Regarde le nombre traduit le plus simple : quel signe y est répété, et combien de fois ?', 'Compte chaque sorte de signe, multiplie par sa valeur, puis ajoute tout. Un rang sans signe s\'écrit 0.', 'Six cartouches, six lettres, dans l\'ordre des numéros.'],
    25: ['Deux fonds ronds et des bords droits : cylindre. Une pointe : cône.', 'Un cône, c\'est le tiers du cylindre de même base et de même hauteur. N\'oublie pas le carré du rayon.', 'Compare seulement les nombres placés devant π.'],
    26: ['Écris le résultat sous chaque portrait avant d\'écouter les témoins.', 'Multiple de 3 : la somme des chiffres est dans la table de 3. Reste 2 dans la division par 5 : le nombre finit par 2 ou par 7.', 'Il ne reste que trois portraits ? Double leurs numéros.']
};

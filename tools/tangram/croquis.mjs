// LES CROQUIS DES TANGRAMS. On dessine à peu près ce qu'on veut, en carreaux
// et demi-carreaux (◢ ◣ ◤ ◥) ; le chercheur (`proches`) trouve la vraie figure
// de sept pièces la plus ressemblante. `rang` dit laquelle garder quand
// plusieurs se valent : ce choix-là se fait à l'œil, sur la planche.
//
//   grille 'A' : carreau de 2, les carrés sont sur la pointe ;
//   grille 'B' : carreau du petit carré, la figure est posée bien droite
//                (rangée tournée de 45° : c'est le champ `tour`).
const f = (famille, grille) => (id, nom, indice, dessin, rang = 0) => ({ id, nom, indice, famille, grille, dessin, rang });
const animal = f('animaux', 'A'), qui = f('personnages', 'A'), objetA = f('objets', 'A'), objet = f('objets', 'B'), signe = f('signes', 'B');

export const CROQUIS = [
    animal('chat', 'Le chat', 'Une des deux oreilles est la pointe d\'un grand triangle.', ['◣◢....', '██....', '◥█◣...', '.██◣..', '.███◣.', '.████◣']),
    animal('chien', 'Le chien', 'Commence par la tête et la queue : elles ne laissent pas le choix.', ['◢█◣...◢', '◥██...█', '..█████', '..████.', '..█..█.'], 1),
    animal('lapin', 'Le lapin', 'Il dresse l\'oreille : la tête est un triangle à elle seule.', ['◣.....', '█◣....', '◥██...', '.◥◤...', '.███..', '.████.', '◢█████'], 1),
    animal('cheval', 'Le cheval', 'Cherche d\'abord les pattes, puis le poitrail.', ['.◢◣....', '◢██....', '.◥██...', '..████◣', '..█..█.', '..█..█.'], 1),
    animal('canard', 'Le canard', 'Le bec est le triangle moyen, la queue un petit.', ['.◢◣....', '◢██....', '..█...◢', '.█████◤', '.◥███◤.']),
    animal('cygne', 'Le cygne', 'Un long cou tout fin : quelle pièce est assez étroite ?', ['◢█◣.....', '◤.█.....', '..█..◢█.', '..█████◤', '..◥███◤.'], 2),
    animal('poisson', 'Le poisson', 'La queue est un grand triangle.', ['.◢█◣..◢', '◢███◣◢█', '◥███◤◥█', '.◥█◤..◥']),
    animal('girafe', 'La girafe', 'Le cou se fait avec deux pièces de la même largeur.', ['◢█◣..', '..█..', '..█..', '..██◣', '..███', '..█.█'], 3),
    animal('dinosaure', 'Le dinosaure', 'La queue traîne par terre : elle est toute fine.', ['◢██◣...', '◥█◤....', '.██◣...', '.███◣.◢', '.█████◤', '.█.█...']),
    animal('chameau', 'Le chameau', 'La tête ne touche le corps que par un coin.', ['◢◣.◢◣...', '██◢██◣..', '.██████.', '..████..', '..█..█..', '..█..█..'], 1),
    animal('crabe', 'Le crabe', 'Il lève ses deux pinces, mais elles ne se ressemblent pas.', ['◣◢..◣◢', '◥◣..◢◤', '.████.', '.████.', '.◤..◥.']),
    animal('oiseau', 'L\'oiseau', 'Il vole, les ailes écartées : le bec est tout à gauche.', ['....◢█.', '...◢█◤.', '◢█████◣', '...██..', '....██.']),
    animal('pingouin', 'Le pingouin', 'Tout son corps est étroit : range les grands triangles debout.', ['◢█.', '.██', '◢██', '███', '◥██', '.██', '◢◤.'], 1),
    animal('chevre', 'La chèvre', 'Quatre pattes, une barbiche : regarde où la tête s\'accroche.', ['◢█....◢', '◥█████◤', '..████.', '..█..█.', '..█..█.'], 1),

    qui('bonhomme', 'Le bonhomme', 'La tête est le carré, posé sur la pointe.', ['..◢◣..', '..◥◤..', '◢████◣', '..██..', '.◢██◣.', '.█..█.'], 3),
    qui('coureur', 'Le coureur', 'Il se penche en avant : ses jambes sont à l\'opposé l\'une de l\'autre.', ['....◢◣.', '....◥◤.', '..◢██◣.', '◢████.◥', '.◢███..', '◢◤..◥█.', '.....◥.'], 1),
    qui('danseur', 'Le danseur', 'Ses jambes s\'ouvrent sous un grand triangle.', ['...◢◣.', '...◥◤.', '◥███◤.', '..██..', '..██◣.', '.◢◤◥█.', '◢◤...◥']),
    qui('robe', 'La dame en robe', 'Sa robe est faite des deux plus grandes pièces.', ['..◢◣..', '..◥◤..', '◥████◤', '..██..', '.◢██◣.', '◢████◣'], 1),
    qui('assis', 'L\'élève assis', 'La tête est le carré ; les jambes se plient au genou.', ['.◢◣....', '.◥◤....', '.██....', '.██◣...', '.█████.', '....◥█.', '.....█◣'], 3),
    qui('footballeur', 'Le footballeur', 'Il lève la jambe pour tirer.', ['..◢◣...', '..◥◤...', '◢████..', '◤.██...', '..███◣.', '..█.◥█.', '.◢◤....'], 3),
    qui('sauteur', 'Le sauteur', 'Bras et jambes écartés : les deux grands triangles se touchent par la pointe.', ['..◢◣..', '..██..', '◥████◤', '.◥██◤.', '.◢██◣.', '◢◤..◥◣'], 3),
    qui('jardinier', 'Le jardinier au chapeau', 'Son chapeau de paille est un triangle.', ['..◢◣..', '.◢██◣.', '..◥◤..', '.◢██◣.', '.████.', '◢████◣']),

    objet('maison', 'La maison', 'La cheminée est le carré, posé bien droit.', ['..█.', '◢██◣', '████']),
    objet('sapin', 'Le sapin', 'Tout le haut se fait avec deux pièces seulement.', ['.◢◣.', '◢██◣', '◢██◣', '.◥◤.']),
    objet('fleche', 'La flèche', 'Remplis la pointe d\'abord, puis descends.', ['.◢◣.', '◢██◣', '.██.', '.██.']),
    objet('fusee', 'La fusée', 'Le nez est le triangle moyen.', ['.◢◣.', '.██.', '.██.', '◢██◣']),
    objet('voilier', 'Le voilier', 'La voile est d\'un seul côté du mât.', ['..█◣.', '..██◣', '◥███◤']),
    objet('chateau', 'Le château', 'Une des deux tours est le carré.', ['█.█', '███', '███']),
    objet('lit', 'Le lit', 'Tout est étroit : les grands triangles se cachent dans les coins.', ['█....', '█████', '█...█']),
    objetA('lampe', 'La lampe', 'Le pied est un triangle entier.', ['.◢██◣.', '◢████◣', '..◥◤..', '..◢◣..', '.◢██◣.'], 1),
    objetA('coeur', 'Le cœur', 'Les deux bosses du haut ne se font pas avec les mêmes pièces.', ['◢█◣◢█◣', '██████', '◥████◤', '.◥██◤.', '..◥◤..']),
    objet('teeshirt', 'Le tee-shirt', 'La manche de droite est un triangle.', ['◢██◣', '.██.', '.██.'], 1),
    objet('coupe', 'La coupe', 'Le pied et le haut s\'évasent de la même façon.', ['███', '◥█◤', '.█.', '◢█◣']),
    objet('bougie', 'La bougie', 'La flamme ne touche la bougie que par un point.', ['◢◣.', '◥◤.', '██.', '██.', '██◣'], 1),
    objet('parapluie', 'Le parapluie', 'Le manche est tout droit, sous le milieu.', ['..◢◣..', '◢████◣', '..█...', '..█...', '.◥█...'], 1),
    objet('cle', 'La clé', 'L\'anneau est carré : deux pièces suffisent à le remplir.', ['██...', '█████', '....█']),
    objetA('sousmarin', 'Le sous-marin', 'Le périscope est un petit triangle.', ['...█...', '◢█████◣', '◥█████◤', '..◥█◤..'], 1),
    objet('sablier', 'Le sablier', 'Le pied est le triangle moyen.', ['████', '◥██◤', '.◢◣.']),
    objet('diamant', 'Le diamant', 'La pointe du bas est le triangle moyen.', ['◢██◣', '████', '.◥◤.']),
    objet('chaise', 'La chaise', 'Le dossier est à gauche.', ['█..', '█..', '██◣', '█.█']),

    signe('un', 'Le chiffre 1', 'Commence par le socle.', ['.◢█', '◢██', '..█', '..█', '.███'], 2),
    signe('deux', 'Le chiffre 2', 'Le haut penche, le bas reste plat.', ['◥█◣', '.◢█', '◢█◤', '███'], 1),
    signe('trois', 'Le chiffre 3', 'Le haut et le bas ne se touchent que par un point.', ['███', '.◢◤', '.██', '██◤']),
    signe('quatre', 'Le chiffre 4', 'Les deux branches du haut sont étroites.', ['█.█', '█.█', '███', '..█', '..█'], 2),
    signe('cinq', 'Le chiffre 5', 'Commence par le haut, bien plat.', ['███', '██.', '.█◣', '██◤']),
    signe('six', 'Le chiffre 6', 'Le ventre est en bas.', ['██.', '█..', '██◣', '██◤']),
    signe('sept', 'Le chiffre 7', 'La barre du haut, puis on descend.', ['███', '..█', '.◢◤', '.█.', '.█.']),
    signe('huit', 'Le chiffre 8', 'Il se resserre au milieu.', ['◢█◣', '◥█◤', '◢█◣', '◥█◤'], 3),
    signe('neuf', 'Le chiffre 9', 'La tête est en haut, la queue se recourbe.', ['◢█◣', '███', '.◢█', '.█◤']),
    signe('lettreC', 'La lettre C', 'Trois barres, et rien au milieu.', ['◢██', '██.', '██.', '◥██'], 2),
    signe('lettreF', 'La lettre F', 'Elle ressemble à un drapeau.', ['███', '██.', '██.', '█..']),
    signe('lettreJ', 'La lettre J', 'Le crochet est en bas, à gauche.', ['.██', '..█', '█.█', '◥█◤'], 2),
    signe('lettreK', 'La lettre K', 'La barre de gauche est droite, l\'autre côté s\'ouvre.', ['█.█', '███', '█.█']),
    signe('lettreL', 'La lettre L', 'Une seule encoche, en haut à droite.', ['██..', '██..', '████']),
    signe('lettreN', 'La lettre N', 'Deux encoches en triangle, une en haut, une en bas.', ['█◣█', '███', '█◥█'], 3),
    signe('lettreP', 'La lettre P', 'Attention au trou : il doit rester vide.', ['██◣', '█.█', '██◤', '█..', '█..'], 1),
    signe('lettreR', 'La lettre R', 'Il y a un trou, et une jambe en biais.', ['██◣', '█.█', '██◤', '█◥◣'], 1),
    signe('lettreS', 'La lettre S', 'Elle est la même quand on la tourne d\'un demi-tour.', ['.███', '.██.', '███.']),
    signe('lettreT', 'La lettre T', 'La barre du haut est longue et étroite.', ['████', '.██.', '.██.']),
    signe('lettreU', 'La lettre U', 'Les deux branches montent droit.', ['█..█', '█◣◢█', '◥██◤']),
    signe('lettreV', 'La lettre V', 'La pointe est en bas.', ['█..█', '█◣◢█', '◥██◤', '.◥◤.']),
    signe('lettreZ', 'La lettre Z', 'C\'est un S dans un miroir.', ['███.', '.██.', '.███'])
];

// LES CINQ FIGURES D'AVANT gardent leur découpage : celui du carré est celui
// qu'on découpe sur la feuille depuis toujours.
export const POSEES = [
    { id: 'noeud', nom: 'Le nœud papillon', famille: 'objets',
        indice: 'Deux pointes rentrantes, une de chaque côté : les grands triangles les encadrent.',
        placements: [['grand1', 0, 0, 0, 0], ['moyen', 1, 0, 12, 0], ['parallelo', 0, 1, 8, 0], ['petit1', 2, 0, 6, 6], ['carre', 0, 0, 2, 4], ['grand2', 2, 0, 12, 8], ['petit2', 3, 0, 0, 8]] },
    { id: 'bateau', nom: 'Le bateau', famille: 'objets',
        indice: 'La voile est un grand triangle posé sur la pointe ; la coque est un trapèze.',
        placements: [['grand1', 1, 0, 4, 4], ['parallelo', 0, 0, 4, 4], ['petit1', 0, 0, 6, 6], ['grand2', 0, 0, 8, 8], ['moyen', 0, 0, 4, 8], ['carre', 0, 0, 6, 8], ['petit2', 3, 0, 8, 12]] }
];

// LES TREIZE POLYGONES CONVEXES, dans l'ordre où `convexes()` les trouve.
// Deux mathématiciens, Fu Traing Wang et Chuan-Chih Hsiung, ont démontré en
// 1942 qu'il n'y en a pas un de plus. `tour` les pose sur un grand côté.
export const CONVEXES = [
    { id: 'carre', nom: 'Le carré', tour: 0, indice: 'La figure de départ : c\'est le carré d\'origine, celui qu\'on a découpé.',
        placements: [['grand1', 0, 0, 0, 0], ['grand2', 3, 0, 0, 8], ['parallelo', 0, 1, 8, 0], ['petit1', 2, 0, 6, 6], ['carre', 0, 0, 2, 4], ['moyen', 3, 0, 4, 8], ['petit2', 3, 0, 0, 8]] },
    { id: 'pentagone', nom: 'Le pentagone en maison', tour: 1, indice: 'Il a deux angles droits en bas et un en haut.' },
    { id: 'hexagoneLong', nom: 'L\'hexagone allongé', tour: 7, indice: 'Ses deux longs côtés sont parallèles.' },
    { id: 'hexagonePointe', nom: 'L\'hexagone à la pointe', tour: 4, indice: 'Il a un seul angle droit, tout en haut.' },
    { id: 'trapezeRectangle', nom: 'Le trapèze rectangle', tour: 4, indice: 'Deux angles droits, d\'un seul côté.' },
    { id: 'hexagoneDouble', nom: 'L\'hexagone à deux axes', tour: 0, indice: 'Il a deux axes de symétrie : cherche une moitié d\'abord.' },
    { id: 'trapezeIsocele', nom: 'Le trapèze isocèle', tour: 7, indice: 'C\'est le grand triangle à qui on a coupé la pointe.' },
    { id: 'rectangle', nom: 'Le rectangle', tour: 7, indice: 'Il est deux fois plus long que large : coupe-le en deux carrés dans ta tête.' },
    { id: 'pentagoneCouche', nom: 'Le pentagone couché', tour: 0, indice: 'Sa pointe la plus fine est à gauche.' },
    { id: 'hexagonePlat', nom: 'L\'hexagone aplati', tour: 0, indice: 'Très peu de place en hauteur : les grands triangles sont couchés.' },
    { id: 'trapezeLong', nom: 'Le trapèze rectangle allongé', tour: 7, indice: 'Un carré, puis un triangle qui le prolonge.' },
    { id: 'triangle', nom: 'Le grand triangle', tour: 4, indice: 'Il est la moitié d\'un carré : ses deux côtés égaux ont la même longueur.' },
    { id: 'parallelogramme', nom: 'Le parallélogramme', tour: 0, indice: 'Un carré poussé de côté : même aire, mais plus rien n\'est droit.' }
];

// LES FAMILLES ET LES NIVEAUX DU TANGRAM, à part des figures : le catalogue en a
// besoin pour ses réglages, et il se charge sur TOUTES les pages. Les figures
// elles-mêmes (trente kilooctets) n'arrivent qu'avec le jeu ou la feuille.

/** Les familles de figures, dans l'ordre où on les propose. */
export const FAMILLES = [
    { id: 'animaux', nom: 'Les animaux' },
    { id: 'personnages', nom: 'Les personnages' },
    { id: 'objets', nom: 'Les objets' },
    { id: 'signes', nom: 'Les chiffres et les lettres' },
    { id: 'convexes', nom: 'Les polygones convexes (il y en a treize, pas un de plus)' }
];
export const NIVEAUX = [
    { id: 'facile', nom: 'Facile : beaucoup de coins, les pièces se devinent', rang: 1 },
    { id: 'moyen', nom: 'Moyen', rang: 2 },
    { id: 'difficile', nom: 'Difficile : un contour lisse qui ne montre rien', rang: 3 }
];

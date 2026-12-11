// LES CARTES DE FIGURES — la collection, sans écran. Remarque 166.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY : « Pour les cartes à collection oui, il faut que ce soit hyper beau et
// du coup chaque élève a une collection. Et on peut donner la carte à un ami de
// la classe et ça fonctionne par famille, solide, quadrilatères, triangles. »
// Puis, sur les maquettes : « holographique », « ok pour le nombre de cartes »
// (dix-huit), et pour les gagner : « Finir une séance ».
//
// ── CE QUE PORTE UNE CARTE ────────────────────────────────────────────────
//
// LA FIGURE, CODÉE JUSTE, ET SES PROPRIÉTÉS. L'album est aussi une fiche de
// révision : un élève qui le feuillette lit « Losange — 4 côtés égaux, 2 axes,
// diagonales perpendiculaires » trente fois dans l'année. Chaque propriété a
// été vérifiée sur la maquette (tableau de contrôle en bas de page, relation
// d'Euler pour les polyèdres) ; les dessins sont ceux de la maquette.
//
// ── CE QUI N'EST PAS ICI ──────────────────────────────────────────────────
//
// LE TIRAGE. C'est le SERVEUR qui tire la carte gagnée (api/lib/cartes.php) :
// tirée sur l'appareil, elle se tricherait d'une ligne dans la console. Ce
// module ne dit que ce qu'est la collection, et ce qu'on a le droit d'en faire.

export const FAMILLES = [
    { id: 'triangles', nom: 'Triangles', couleur: '#e5412f' },
    { id: 'quadrilateres', nom: 'Quadrilatères', couleur: '#2457e6' },
    { id: 'solides', nom: 'Solides', couleur: '#0c9566' }
];

// Les dessins, dans un repère de 160 × 120. Classes : p1/p2/p3 (faces), ax
// (axe de symétrie), k (codage), h (arête cachée), d (diagonale), pt (point).
const F = {
    'tri-q': '<polygon class="p1" points="22,100 142,100 60,22"/>',
    'tri-iso': '<polygon class="p1" points="30,102 130,102 80,16"/><line class="ax" x1="80" y1="6" x2="80" y2="114"/><line class="k" x1="50.7" y1="56.5" x2="59.3" y2="61.5"/><line class="k" x1="100.7" y1="61.5" x2="109.3" y2="56.5"/><path class="k fin" d="M44 102 A14 14 0 0 0 37 89.9"/><path class="k fin" d="M116 102 A14 14 0 0 1 123 89.9"/>',
    'tri-equi': '<polygon class="p1" points="30,104 130,104 80,17.4"/><line class="ax" x1="80" y1="6" x2="80" y2="114"/><line class="ax" x1="22.2" y1="108.5" x2="118" y2="53.2"/><line class="ax" x1="137.8" y1="108.5" x2="42" y2="53.2"/><line class="k" x1="80" y1="99" x2="80" y2="109"/><line class="k" x1="50.7" y1="58.2" x2="59.3" y2="63.2"/><line class="k" x1="100.7" y1="63.2" x2="109.3" y2="58.2"/>',
    'tri-rect': '<polygon class="p1" points="30,100 140,100 30,30"/><path class="k" d="M41 100 V89 H30"/>',
    'tri-isorect': '<polygon class="p1" points="40,104 124,104 40,20"/><line class="ax" x1="30" y1="114" x2="100" y2="44"/><path class="k" d="M51 104 V93 H40"/><line class="k" x1="82" y1="99" x2="82" y2="109"/><line class="k" x1="35" y1="62" x2="45" y2="62"/>',
    'trapeze': '<polygon class="p1" points="18,98 142,98 100,30 36,30"/>',
    'parallelo': '<polygon class="p1" points="18,96 112,96 142,30 48,30"/><line class="d" x1="18" y1="96" x2="142" y2="30"/><line class="d" x1="112" y1="96" x2="48" y2="30"/><circle class="pt" cx="80" cy="63" r="3"/><line class="k" x1="65" y1="91" x2="65" y2="101"/><line class="k" x1="95" y1="25" x2="95" y2="35"/><line class="k" x1="29.7" y1="58.2" x2="38.8" y2="62.4"/><line class="k" x1="27.2" y1="63.6" x2="36.3" y2="67.8"/><line class="k" x1="123.7" y1="58.2" x2="132.8" y2="62.4"/><line class="k" x1="121.2" y1="63.6" x2="130.3" y2="67.8"/>',
    'rect': '<polygon class="p1" points="20,28 140,28 140,96 20,96"/><line class="ax" x1="80" y1="14" x2="80" y2="110"/><line class="ax" x1="8" y1="62" x2="152" y2="62"/><path class="k" d="M29 28 V37 H20 M131 28 V37 H140 M131 96 V87 H140 M29 96 V87 H20"/>',
    'losange': '<polygon class="p1" points="80,10 140,62 80,114 20,62"/><line class="ax" x1="80" y1="2" x2="80" y2="119"/><line class="ax" x1="8" y1="62" x2="152" y2="62"/><path class="k fin" d="M88 62 V54 H80"/><line class="k" x1="106.7" y1="39.8" x2="113.3" y2="32.2"/><line class="k" x1="106.7" y1="84.2" x2="113.3" y2="91.8"/><line class="k" x1="53.3" y1="84.2" x2="46.7" y2="91.8"/><line class="k" x1="53.3" y1="39.8" x2="46.7" y2="32.2"/>',
    'carre': '<polygon class="p1" points="34,14 126,14 126,106 34,106"/><line class="ax" x1="80" y1="3" x2="80" y2="117"/><line class="ax" x1="22" y1="60" x2="138" y2="60"/><line class="ax" x1="25" y1="5" x2="135" y2="115"/><line class="ax" x1="135" y1="5" x2="25" y2="115"/><path class="k" d="M43 14 V23 H34 M117 14 V23 H126 M117 106 V97 H126 M43 106 V97 H34"/><line class="k" x1="57" y1="9" x2="57" y2="19"/><line class="k" x1="103" y1="101" x2="103" y2="111"/><line class="k" x1="29" y1="83" x2="39" y2="83"/><line class="k" x1="121" y1="37" x2="131" y2="37"/>',
    'cerf': '<polygon class="p1" points="80,10 122,46 80,112 38,46"/><line class="ax" x1="80" y1="2" x2="80" y2="119"/><line class="d" x1="38" y1="46" x2="122" y2="46"/><path class="k fin" d="M88 46 V38 H80"/><line class="k" x1="97.7" y1="31.8" x2="104.3" y2="24.2"/><line class="k" x1="62.3" y1="31.8" x2="55.7" y2="24.2"/><line class="k" x1="95.2" y1="78.8" x2="103.6" y2="84.2"/><line class="k" x1="98.4" y1="73.8" x2="106.8" y2="79.2"/><line class="k" x1="64.8" y1="78.8" x2="56.4" y2="84.2"/><line class="k" x1="61.6" y1="73.8" x2="53.2" y2="79.2"/>',
    'cube': '<g transform="translate(7 2)"><polygon class="p1" points="30,50 90,50 90,110 30,110"/><polygon class="p2" points="30,50 56,24 116,24 90,50"/><polygon class="p3" points="90,50 116,24 116,84 90,110"/><path class="h" d="M56 24 V84 H116 M56 84 L30 110"/></g>',
    'pave': '<g transform="translate(5 4)"><polygon class="p1" points="20,58 104,58 104,108 20,108"/><polygon class="p2" points="20,58 46,32 130,32 104,58"/><polygon class="p3" points="104,58 130,32 130,82 104,108"/><path class="h" d="M46 32 V82 H130 M46 82 L20 108"/></g>',
    'prisme': '<g transform="translate(5 -2)"><polygon class="p1" points="20,106 80,106 40,52"/><polygon class="p2" points="80,106 40,52 90,22 130,76"/><path class="h" d="M20 106 L70 76 L130 76 M70 76 L90 22"/></g>',
    'cylindre': '<path class="p1" d="M40 24 V96 A40 12 0 0 0 120 96 V24 Z"/><ellipse class="p2" cx="80" cy="24" rx="40" ry="12"/><path class="h" d="M40 96 A40 12 0 0 1 120 96 M80 96 H120"/><circle class="pt" cx="80" cy="96" r="2.2"/>',
    'pyramide': '<g transform="translate(6 2)"><polygon class="p1" points="74,12 24,100 96,100"/><polygon class="p2" points="74,12 96,100 124,76"/><path class="h" d="M24 100 L52 76 L124 76 M52 76 L74 12 M74 12 V88"/><circle class="pt" cx="74" cy="88" r="2.2"/></g>',
    'cone': '<path class="p1" d="M36 96 L80 12 L124 96 A44 13 0 0 1 36 96 Z"/><path class="h" d="M36 96 A44 13 0 0 1 124 96 M80 12 V96 H124"/><circle class="pt" cx="80" cy="96" r="2.2"/>',
    'boule': '<circle class="p1" cx="80" cy="60" r="50"/><path class="t fin" d="M30 60 A50 14 0 0 0 130 60"/><path class="h" d="M30 60 A50 14 0 0 1 130 60 M80 60 H130"/><circle class="pt" cx="80" cy="60" r="2.2"/>'
};

// LE VOLUME SE DIT EN MOTS, sans fraction à plat : « un tiers » s'écrit en
// colonne à l'écran (`afficherEnColonnes`, à l'affichage), et ici en texte.
export const CARTES = [
    { id: 'tri-q', nom: 'Triangle quelconque', famille: 'triangles', rarete: 'commune',
      props: [['Côtés égaux', 'aucun'], ['Angles droits', '0'], ['Axes de symétrie', '0'], ['Somme des angles', '180°']] },
    { id: 'tri-iso', nom: 'Triangle isocèle', famille: 'triangles', rarete: 'commune',
      props: [['Côtés égaux', '2'], ['Angles égaux', '2, à la base'], ['Axes de symétrie', '1']] },
    { id: 'tri-equi', nom: 'Triangle équilatéral', famille: 'triangles', rarete: 'rare',
      props: [['Côtés égaux', '3'], ['Angles', '3 angles de 60°'], ['Axes de symétrie', '3']] },
    { id: 'tri-rect', nom: 'Triangle rectangle', famille: 'triangles', rarete: 'commune',
      props: [['Angles droits', '1'], ['Côté le plus long', 'l\'hypoténuse'], ['Axes de symétrie', '0']] },
    { id: 'tri-isorect', nom: 'Triangle isocèle rectangle', famille: 'triangles', rarete: 'rare',
      props: [['Côtés égaux', '2, autour de l\'angle droit'], ['Angles', '90°, 45° et 45°'], ['Axes de symétrie', '1']] },
    { id: 'trapeze', nom: 'Trapèze', famille: 'quadrilateres', rarete: 'commune',
      props: [['Côtés parallèles', '1 paire'], ['Axes de symétrie', '0 (en général)']] },
    { id: 'parallelo', nom: 'Parallélogramme', famille: 'quadrilateres', rarete: 'commune',
      props: [['Côtés parallèles', '2 paires'], ['Côtés égaux', 'opposés, 2 à 2'], ['Axes de symétrie', '0'], ['Diagonales', 'même milieu, centre de symétrie']] },
    { id: 'rect', nom: 'Rectangle', famille: 'quadrilateres', rarete: 'commune',
      props: [['Angles droits', '4'], ['Axes de symétrie', '2'], ['Diagonales', 'même longueur, même milieu']] },
    { id: 'losange', nom: 'Losange', famille: 'quadrilateres', rarete: 'rare',
      props: [['Côtés égaux', '4'], ['Axes de symétrie', '2, ses diagonales'], ['Diagonales', 'perpendiculaires, même milieu']] },
    { id: 'carre', nom: 'Carré', famille: 'quadrilateres', rarete: 'commune',
      props: [['Côtés égaux', '4'], ['Angles droits', '4'], ['Axes de symétrie', '4'], ['Diagonales', 'égales, perpendiculaires']] },
    { id: 'cerf', nom: 'Cerf-volant', famille: 'quadrilateres', rarete: 'rare',
      props: [['Côtés égaux', '2 paires consécutives'], ['Axes de symétrie', '1, une diagonale'], ['Diagonales', 'perpendiculaires']] },
    { id: 'cube', nom: 'Cube', famille: 'solides', rarete: 'commune',
      props: [['Faces', '6 carrés'], ['Arêtes', '12'], ['Sommets', '8'], ['Volume', 'c × c × c']] },
    { id: 'pave', nom: 'Pavé droit', famille: 'solides', rarete: 'commune',
      props: [['Faces', '6 rectangles'], ['Arêtes', '12'], ['Sommets', '8'], ['Volume', 'L × l × h']] },
    { id: 'prisme', nom: 'Prisme droit', famille: 'solides', rarete: 'commune',
      props: [['Faces', '5 (2 triangles, 3 rectangles)'], ['Arêtes', '9'], ['Sommets', '6'], ['Volume', 'aire de la base × h']] },
    { id: 'cylindre', nom: 'Cylindre', famille: 'solides', rarete: 'commune',
      props: [['Surfaces', '2 disques, 1 surface courbe'], ['Arêtes droites', 'aucune'], ['Volume', 'π × r × r × h']] },
    { id: 'pyramide', nom: 'Pyramide à base carrée', famille: 'solides', rarete: 'commune',
      props: [['Faces', '5 (1 carré, 4 triangles)'], ['Arêtes', '8'], ['Sommets', '5'], ['Volume', '1/3 × aire de la base × h']] },
    { id: 'cone', nom: 'Cône', famille: 'solides', rarete: 'rare',
      props: [['Surfaces', '1 disque, 1 surface courbe'], ['Sommet', '1, la pointe'], ['Volume', '1/3 × π × r × r × h']] },
    { id: 'boule', nom: 'Boule', famille: 'solides', rarete: 'rare',
      props: [['Surface', 'une seule, courbe'], ['Arêtes, sommets', 'aucun'], ['Volume', '4/3 × π × r × r × r']] }
].map((c, i) => ({ ...c, numero: i + 1 }));

export const TOTAL = CARTES.length;

export const carte = (id) => CARTES.find(c => c.id === id) || null;

/** Le dessin d'une carte : un `<svg>` complet, à colorer par la feuille de style. */
export function dessinDe(id, label = '') {
    const c = carte(id);
    if (!c) return '';
    return `<svg class="cfig-fig" viewBox="0 0 160 120" role="img" aria-label="${(label || c.nom).replace(/"/g, '&quot;')}">${F[id]}</svg>`;
}

/**
 * L'ALBUM D'UN ÉLÈVE, à partir de ce qu'il possède.
 *
 * @param {Object<string, number>} possede  { carteId: nombre d'exemplaires }
 * @returns {{familles: Array, obtenues:number, total:number}}
 *   Pour chaque famille : ses cartes ({ carte, nombre, brillante }), combien
 *   en sont obtenues, et si elle est COMPLÈTE — c'est la carte dorée.
 */
export function album(possede = {}) {
    const n = (id) => Math.max(0, Number(possede[id]) || 0);
    const familles = FAMILLES.map(f => {
        const cartes = CARTES.filter(c => c.famille === f.id)
            .map(c => ({ carte: c, nombre: n(c.id), brillante: n(c.id) >= 2 }));
        const obtenues = cartes.filter(x => x.nombre > 0).length;
        return { ...f, cartes, obtenues, total: cartes.length, doree: obtenues === cartes.length };
    });
    return {
        familles,
        obtenues: familles.reduce((s, f) => s + f.obtenues, 0),
        total: TOTAL
    };
}

/**
 * PEUT-IL LA DONNER ? Seulement un DOUBLON : on ne perd jamais une case de sa
 * collection en donnant. Rémy a validé la règle avec le reste.
 */
export function peutDonner(possede, id) {
    return !!carte(id) && (Number((possede || {})[id]) || 0) >= 2;
}

/** Et seulement à qui elle MANQUE : un don qui ne remplit rien ne sert à rien. */
export function peutRecevoir(possede, id) {
    return !!carte(id) && !(Number((possede || {})[id]) || 0);
}

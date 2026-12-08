// LE CHEMIN EN LACETS — un module sans DOM, pour qu'une épreuve le lise.
//
// `pathView.js` ne se charge pas hors d'un navigateur (« document is not
// defined ») : la règle de placement vit donc ici, seule, et la vue
// l'importe. Voir css/modules.css (« LE CHEMIN EN LACETS ») pour la taille.

/**
 * LE CHEMIN EN LACETS — où chaque étape se pose sur un écran couché.
 *
 * Rémy, 8 décembre (remarque 125) : « pourquoi le parcours de l'élève n'occupe
 * pas tout l'écran […] et juste une partie de la fenêtre ». MESURÉ ce jour-là
 * à 1366 × 768, l'écran d'une salle : le chemin vertical d'une séance de huit
 * étapes faisait 162 % de la hauteur, celui de quinze 295 % — l'élève en
 * voyait deux ou trois, et pendant la séance la carte tenait dans 900 px au
 * milieu. Ce n'était pas la largeur qui manquait, c'était la forme : une
 * colonne sur un écran couché. Maquettes montrées, réponse : « parfait sur la
 * largeur et la taille des étapes ».
 *
 * LES RANGÉES SE LISENT COMME UN SENTIER DE JEU : de gauche à droite, puis de
 * droite à gauche — la rangée suivante repart d'où l'on est arrivé, et le
 * sentier fait un virage au bout. Le nombre de colonnes suit la séance : une
 * seule rangée jusqu'à cinq étapes, quatre de front jusqu'à huit, cinq
 * jusqu'à quinze, six au-delà. La taille des pastilles suit le nombre de
 * rangées (`--lacets-rangees`, dans la feuille de style).
 *
 * @param {number} n
 * @returns {{colonnes:number, rangees:number, places:{rang:number, col:number, virage:boolean}[]}}
 */
export function placementEnLacets(n) {
    const total = Math.max(0, n | 0);
    const colonnes = total <= 5 ? Math.max(1, total) : total <= 8 ? 4 : total <= 15 ? 5 : 6;
    const rangees = Math.max(1, Math.ceil(total / colonnes));
    const places = [];
    for (let k = 0; k < total; k++) {
        const r = Math.floor(k / colonnes), c = k % colonnes;
        places.push({
            rang: r + 1,
            col: (r % 2 ? colonnes - 1 - c : c) + 1,
            // Le premier de chaque rangée, sauf la première : c'est là que le
            // sentier tourne (voir `tracerSentier`).
            virage: c === 0 && r > 0
        });
    }
    return { colonnes, rangees, places };
}

// UN QUARTIER FACTICE, AU FORMAT D'OVERPASS — pour les épreuves et les sondes
// de « Notre quartier » (Micro Math).
//
// POURQUOI FACTICE : ce conteneur n'a pas le droit d'appeler OpenStreetMap
// (le mandataire répond 403 pour nominatim.openstreetmap.org et
// overpass-api.de, mesuré le 21 décembre). On fabrique donc une réponse qui a
// la FORME exacte d'une vraie : des nœuds en degrés, des voies qui les citent,
// les étiquettes d'OSM — et les pièges d'une vraie ville : des façades à
// 5 m de l'axe, une allée de parking, un sentier, une maison à cheval sur une
// rue, un étang, un parc.
//
//   import { osmFactice, LIEU_FACTICE, rechercheFactice } from './tools/quartierFactice.mjs';

export const LIEU_FACTICE = { lat: 45.764, lon: 4.8357, nom: 'Collège des Essais' };

/** La réponse d'Overpass pour un quartier inventé autour de LIEU_FACTICE. */
export function osmFactice() {
    const { lat: lat0, lon: lon0 } = LIEU_FACTICE;
    const kx = 111320 * Math.cos((lat0 * Math.PI) / 180);
    const ky = 110574;
    const elements = [];
    let id = 1;
    const noeud = (x, y) => {
        const n = { type: 'node', id: id++, lat: lat0 - y / ky, lon: lon0 + x / kx };
        elements.push(n);
        return n.id;
    };
    const voie = (pts, tags) => elements.push({ type: 'way', id: id++, nodes: pts.map(([x, y]) => noeud(x, y)), tags });
    const ferme = (pts, tags) => {
        const ids = pts.map(([x, y]) => noeud(x, y));
        elements.push({ type: 'way', id: id++, nodes: [...ids, ids[0]], tags });
    };
    const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

    // LES RUES : trois horizontales, trois verticales, une en biais qui sort
    // du carré (elle doit être COUPÉE au bord, pas jetée).
    voie([[-260, -120], [260, -120]], { highway: 'residential', name: 'Rue des Tilleuls' });
    voie([[-260, 0], [-60, 2], [140, -3], [260, 0]], { highway: 'tertiary', name: 'Avenue du Collège' });
    voie([[-260, 115], [260, 115]], { highway: 'residential', name: 'Rue Sophie Germain' });
    voie([[-150, -260], [-150, 260]], { highway: 'residential', name: 'Rue Émilie du Châtelet' });
    voie([[-20, -260], [-20, 260]], { highway: 'secondary', name: 'Boulevard Monge' });
    voie([[130, -260], [130, 260]], { highway: 'living_street', name: 'Allée des Écoliers' });
    voie([[-300, 260], [0, 60], [300, -140]], { highway: 'unclassified', name: 'Chemin de Traverse' });
    // CE QUI N'EST PAS UNE RUE : un sentier, une allée de parking.
    voie([[-100, -60], [-60, -60], [-60, -20]], { highway: 'footway', name: 'Sentier' });
    voie([[60, 40], [100, 40], [100, 80]], { highway: 'service', service: 'parking_aisle' });

    // LES MAISONS : deux rangées par pâté, l'une en retrait, l'autre à 5 m de
    // l'axe (elle doit être rétrécie ou retirée).
    const xs = [-150, -20, 130];
    const ys = [-120, 0, 115];
    for (let i = 0; i < xs.length - 1; i++) {
        for (let j = 0; j < ys.length - 1; j++) {
            const x0 = xs[i], x1 = xs[i + 1], y0 = ys[j], y1 = ys[j + 1];
            ferme(rect(x0 + 16, y0 + 16, 30, 18), { building: 'yes' });
            ferme(rect(x1 - 48, y1 - 36, 30, 20), { building: 'house' });
            ferme(rect(x0 + 50, y0 + 5, 24, 14), { building: 'yes' });        // la façade sur la rue
            ferme(rect((x0 + x1) / 2 - 10, (y0 + y1) / 2 - 8, 20, 16), { building: 'apartments' });
        }
    }
    ferme(rect(-40, -30, 40, 50), { building: 'school', name: 'Collège des Essais' }); // à cheval sur le boulevard
    ferme(rect(200, 150, 3, 4), { building: 'shed' });                                  // un abri de jardin : jeté
    // UN PARC, UN ÉTANG.
    ferme(rect(150, 20, 80, 80), { leisure: 'park', name: 'Square Hypatie' });
    ferme([[170, 40], [210, 38], [215, 70], [175, 80]], { natural: 'water' });
    return { version: 0.6, generator: 'factice', elements };
}

/** Ce que Nominatim répondrait à « collège des essais ». */
export function rechercheFactice() {
    return [
        { lat: String(LIEU_FACTICE.lat), lon: String(LIEU_FACTICE.lon), name: LIEU_FACTICE.nom,
          display_name: `${LIEU_FACTICE.nom}, Boulevard Monge, Lyon, Métropole de Lyon, France` },
        { lat: '48.8566', lon: '2.3522', name: 'Paris', display_name: 'Paris, Île-de-France, France' }
    ];
}

// MICRO MATH — LA VILLE OÙ L'ON SE BALADE.
//
// Rémy, 21 décembre : « Et la possibilité de se balader dans la ville ».
//
// Ton moteur savait déjà DESSINER une ville — rues, toits, parcs, eau, noms
// de rues : c'était « Ma rue », tirée d'OpenStreetMap (drawStreetBackdrop).
// Ce qui manquait, c'est d'y ROULER : la physique enfermait la voiture dans
// une boucle, entre deux murs. Ici, la ville est un quadrillage de rues où
// l'on va où l'on veut ; les maisons arrêtent la voiture, l'herbe et l'eau la
// freinent. Les calculs sont des portiques posés dans les rues, un à la fois,
// et une flèche autour de la voiture montre où est le prochain.
//
// La ville a le format que le dessin attend déjà (`streetMap`) : le jour où
// « notre quartier » arrivera (lot 4), ce sera la même balade dans de vraies
// rues.
//
// Ce module est PUR : ni document, ni canevas.
//
// LE QUARTIER (lot 4) passe par les mêmes fonctions : sa ville porte
// `quartier: true`, et la route, l'eau et les maisons s'y testent sur des
// segments et des polygones (voir quartier.js).

import { surLaRueDuQuartier, dansLePolygone, heurterLesPolygones } from './quartier.js';

/** Les rues portent des noms de mathématiciens et de notions. */
const NOMS_VERTICAUX = ['rue Pythagore', 'rue Thalès', 'avenue Hypatie', 'rue Euclide', 'rue Fermat', 'rue Descartes', 'rue Pascal'];
const NOMS_HORIZONTAUX = ['boulevard des Fractions', 'rue des Relatifs', 'avenue des Puissances', 'rue du Calcul mental', 'rue des Tables', 'quai des Nombres'];

export const PAS_VILLE = 600;          // d'une rue à la suivante
export const DEMI_RUE = 130;           // demi-largeur d'une rue (trois voies de portique)
const MARGE = 300;                     // de la bordure du monde à la première rue
const TROTTOIR = 34;                   // de la chaussée aux maisons

/** Un petit générateur pseudo-aléatoire, pour que la ville soit toujours la même. */
function hasardDe(graine) {
    let s = graine >>> 0;
    return () => { s = (1664525 * s + 1013904223) >>> 0; return s / 0xffffffff; };
}

const rect = (x0, y0, x1, y1) => ({ x0, y0, x1, y1, points: [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }] });

/**
 * LA VILLE : 7 rues verticales, 6 horizontales, 30 pâtés de maisons dont deux
 * parcs et un étang.
 */
export function construireVille() {
    const xs = NOMS_VERTICAUX.map((_, i) => MARGE + i * PAS_VILLE);
    const ys = NOMS_HORIZONTAUX.map((_, j) => MARGE + j * PAS_VILLE);
    const largeur = xs[xs.length - 1] + MARGE;
    const hauteur = ys[ys.length - 1] + MARGE;
    const hasard = hasardDe(2112);

    const roads = [];
    const labels = [];
    xs.forEach((x, i) => {
        roads.push({ name: NOMS_VERTICAUX[i], width: DEMI_RUE * 2, points: [{ x, y: ys[0] - DEMI_RUE }, { x, y: ys[ys.length - 1] + DEMI_RUE }] });
        labels.push({ text: NOMS_VERTICAUX[i], x: x + DEMI_RUE + 4, y: ys[0] + PAS_VILLE / 2 + i * 37, angle: Math.PI / 2 });
    });
    ys.forEach((y, j) => {
        roads.push({ name: NOMS_HORIZONTAUX[j], width: DEMI_RUE * 2, points: [{ x: xs[0] - DEMI_RUE, y }, { x: xs[xs.length - 1] + DEMI_RUE, y }] });
        labels.push({ text: NOMS_HORIZONTAUX[j], x: xs[0] + PAS_VILLE / 2 + (j % 3) * PAS_VILLE, y: y - DEMI_RUE - 14, angle: 0 });
    });

    // LES PÂTÉS : maisons, sauf deux parcs et un étang.
    const parks = [];
    const water = [];
    const buildings = [];
    const parcs = new Set(['1,1', '4,3']);
    const etangs = new Set(['2,3']);
    for (let i = 0; i < xs.length - 1; i++) {
        for (let j = 0; j < ys.length - 1; j++) {
            const x0 = xs[i] + DEMI_RUE + TROTTOIR;
            const x1 = xs[i + 1] - DEMI_RUE - TROTTOIR;
            const y0 = ys[j] + DEMI_RUE + TROTTOIR;
            const y1 = ys[j + 1] - DEMI_RUE - TROTTOIR;
            const cle = `${i},${j}`;
            if (parcs.has(cle)) { parks.push(rect(x0, y0, x1, y1)); continue; }
            if (etangs.has(cle)) {
                parks.push(rect(x0, y0, x1, y1));
                water.push(rect(x0 + 50, y0 + 50, x1 - 50, y1 - 50));
                continue;
            }
            // Deux, trois ou quatre maisons par pâté, séparées par une ruelle.
            const coupeX = hasard() < 0.6;
            const coupeY = hasard() < 0.6;
            const mx = x0 + (x1 - x0) * (0.4 + hasard() * 0.2);
            const my = y0 + (y1 - y0) * (0.4 + hasard() * 0.2);
            const g = 14;
            const colonnes = coupeX ? [[x0, mx - g], [mx + g, x1]] : [[x0, x1]];
            const lignes = coupeY ? [[y0, my - g], [my + g, y1]] : [[y0, y1]];
            for (const [a, b] of colonnes) for (const [c, d] of lignes) buildings.push(rect(a, c, b, d));
        }
    }

    // LES PORTIQUES POSSIBLES : le milieu de chaque tronçon de rue.
    const portiques = [];
    xs.forEach((x) => ys.slice(0, -1).forEach((y, j) => portiques.push(porte(portiques.length, x, (y + ys[j + 1]) / 2, Math.PI / 2))));
    ys.forEach((y) => xs.slice(0, -1).forEach((x, i) => portiques.push(porte(portiques.length, (x + xs[i + 1]) / 2, y, 0))));

    return {
        libre: true,
        largeur, hauteur, xs, ys,
        depart: { x: xs[0] + 120, y: ys[ys.length - 1], angle: 0 },
        portiques,
        streetMap: { placeTitle: 'La ville', roads, parks, water, buildings, labels, streetCount: roads.length }
    };
}

/** Un portique en travers de la rue, au format des portiques de circuit. */
function porte(id, x, y, angle) {
    const tx = Math.cos(angle), ty = Math.sin(angle);
    return { id, sampleIndex: 0, x, y, angle, tx, ty, nx: -ty, ny: tx, droit: true };
}

/** Le point est-il sur la chaussée ? */
export function surLaRoute(ville, x, y) {
    if (ville.quartier) return surLaRueDuQuartier(ville, x, y);
    const { xs, ys } = ville;
    const dansY = y >= ys[0] - DEMI_RUE && y <= ys[ys.length - 1] + DEMI_RUE;
    const dansX = x >= xs[0] - DEMI_RUE && x <= xs[xs.length - 1] + DEMI_RUE;
    return (dansY && xs.some((rx) => Math.abs(x - rx) <= DEMI_RUE))
        || (dansX && ys.some((ry) => Math.abs(y - ry) <= DEMI_RUE));
}

/** Le point est-il dans l'eau ? */
export function dansLEau(ville, x, y) {
    if (ville.quartier) return ville.streetMap.water.some((w) => x >= w.x0 && x <= w.x1 && y >= w.y0 && y <= w.y1 && dansLePolygone(w.points, x, y));
    return ville.streetMap.water.some((w) => x >= w.x0 && x <= w.x1 && y >= w.y0 && y <= w.y1);
}

/**
 * LES MAISONS ARRÊTENT LA VOITURE : on la repousse hors du toit le plus
 * enfoncé, par le plus court chemin, et l'on rend la vitesse qui allait dans
 * le mur (comme le mur du circuit de Rémy).
 *
 * @returns {number} l'intensité du choc (0 sans choc)
 */
export function heurterLesMaisons(ville, voiture) {
    if (ville.quartier) return heurterLesPolygones(ville.streetMap.buildings, voiture);
    const r = voiture.radius || 22;
    let choc = 0;
    for (const b of ville.streetMap.buildings) {
        if (voiture.x < b.x0 - r || voiture.x > b.x1 + r || voiture.y < b.y0 - r || voiture.y > b.y1 + r) continue;
        // Le point de la maison le plus proche du centre de la voiture.
        const px = Math.max(b.x0, Math.min(voiture.x, b.x1));
        const py = Math.max(b.y0, Math.min(voiture.y, b.y1));
        let dx = voiture.x - px, dy = voiture.y - py;
        let d = Math.hypot(dx, dy);
        if (d >= r) continue;
        if (d < 0.001) {
            // Le centre est DANS la maison : on sort par le côté le plus proche.
            const sorties = [[voiture.x - b.x0, -1, 0], [b.x1 - voiture.x, 1, 0], [voiture.y - b.y0, 0, -1], [b.y1 - voiture.y, 0, 1]];
            sorties.sort((a, c) => a[0] - c[0]);
            dx = sorties[0][1]; dy = sorties[0][2]; d = 0;
            voiture.x += dx * (sorties[0][0] + r);
            voiture.y += dy * (sorties[0][0] + r);
        } else {
            dx /= d; dy /= d;
            voiture.x += dx * (r - d);
            voiture.y += dy * (r - d);
        }
        const vers = voiture.vx * dx + voiture.vy * dy;
        if (vers < 0) {
            choc = Math.max(choc, Math.min(1, -vers / 260));
            voiture.vx -= dx * vers * 1.45;
            voiture.vy -= dy * vers * 1.45;
            voiture.vx *= 0.84;
            voiture.vy *= 0.84;
        }
    }
    return choc;
}

/**
 * LE PROCHAIN PORTIQUE : ni trop près (on n'a pas le temps de lire), ni trop
 * loin (on se perd), et jamais celui qu'on vient de passer.
 */
export function prochainPortique(ville, x, y, hasard, dernier = -1) {
    const bons = ville.portiques.filter((p) => {
        if (p.id === dernier) return false;
        const d = Math.hypot(p.x - x, p.y - y);
        return d >= 700 && d <= 1700;
    });
    const liste = bons.length ? bons : ville.portiques.filter((p) => p.id !== dernier);
    return liste[Math.floor(hasard() * liste.length) % liste.length];
}

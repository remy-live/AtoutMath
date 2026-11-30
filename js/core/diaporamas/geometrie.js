// LES DIAPORAMAS DE GÉOMÉTRIE — Pythagore, la somme des angles d'un triangle.
//
// Voir `core/diaporama.js` pour la règle (un titre, un dessin qui se construit,
// UNE phrase) et `core/diaporamaOutils.js` pour les outils.
//
// RIEN NE SE TRACE À LA MAIN ICI, et c'est conforme à la ligne rouge : l'élève
// REGARDE une figure se construire, il ne construit rien.

import { app, pose, texte, scene, secteur } from '../diaporamaOutils.js';

// ── LE THÉORÈME DE PYTHAGORE ─────────────────────────────────────────────
//
// LE TRIANGLE 3-4-5, parce que ses trois carrés tombent juste : 9, 16, 25.
// L'angle droit est en C ; un carré se pose sur chaque côté.

function vuesPythagore() {
    const U = 30;
    const C = [330, 250], B = [C[0] + 4 * U, C[1]], A = [C[0], C[1] - 3 * U];
    const tri = `<path class="dp-forme dp-forme--fort" d="M${A} L${B} L${C} Z"/>`
        + `<path class="dp-pointille dp-droit" d="M${C[0] + 16} ${C[1]} l0 -16 l-16 0"/>`;
    // Le carré du grand côté, posé vers l'extérieur.
    const A2 = [A[0] + 3 * U, A[1] - 4 * U], B2 = [B[0] + 3 * U, B[1] - 4 * U];
    const carres = {
        bas: `<path class="dp-plein dp-bleu" d="M${C} L${B} L${B[0]} ${B[1] + 4 * U} L${C[0]} ${C[1] + 4 * U} Z"/>`,
        gauche: `<path class="dp-plein dp-chaud" d="M${C} L${A} L${A[0] - 3 * U} ${A[1]} L${C[0] - 3 * U} ${C[1]} Z"/>`,
        grand: `<path class="dp-plein dp-vert" d="M${A} L${B} L${B2} L${A2} Z"/>`
    };
    const aire = {
        bas: texte(C[0] + 2 * U, C[1] + 2 * U + 12, '16', 'dp-grand dp-gras dp-nu'),
        gauche: texte(C[0] - 1.5 * U, C[1] - 1.5 * U + 12, '9', 'dp-grand dp-gras dp-nu'),
        grand: (mot) => texte((A[0] + B2[0]) / 2, (A[1] + B2[1]) / 2 + 12, mot, 'dp-grand dp-gras dp-nu')
    };
    // LES MESURES SONT DEHORS, le long de leur côté. Vu sur la planche : posées
    // dedans, « 3 » et « 4 » se serraient dans un triangle de 120 sur 90 et
    // touchaient presque l'hypoténuse.
    const cotes = texte(C[0] + 2 * U, C[1] + 32, '4', 'dp-gras dp-bleu') + texte(C[0] - 14, C[1] - 1.5 * U + 9, '3', 'dp-gras dp-chaud', 'end');
    return [
        {
            titre: 'Un triangle rectangle',
            legende: 'Deux côtés connus, 3 et 4. Combien mesure le troisième ?',
            pas: 4,
            svg: scene(tri + app(1, cotes) + app(2.4, texte(A[0] + 2 * U + 26, A[1] + 1.5 * U - 18, '?', 'dp-grand dp-gras dp-rouge')),
                'Un triangle rectangle dont les côtés de l\'angle droit mesurent trois et quatre')
        },
        {
            titre: 'Un carré sur chaque côté',
            legende: 'Les deux petits carrés ont pour aires 9 et 16.',
            pas: 5,
            svg: scene(app(1, carres.gauche + aire.gauche) + app(2, carres.bas + aire.bas)
                + app(3, carres.grand + aire.grand('?')) + tri,
                'Un carré construit sur chacun des trois côtés du triangle')
        },
        {
            titre: 'Le grand vaut les deux petits',
            legende: 'L\'aire du grand carré : 9 + 16 = 25.',
            pas: 5,
            svg: scene(carres.gauche + aire.gauche + carres.bas + aire.bas + carres.grand + tri
                + app(1.4, aire.grand('25'))
                + app(2.6, texte(640, 330, '9 + 16 = 25', 'dp-grand dp-gras')),
                'Neuf plus seize égale vingt-cinq : l\'aire du grand carré')
        },
        {
            titre: 'Donc le côté mesure 5',
            legende: 'Le côté du carré d\'aire 25 : √25 = 5.',
            pas: 5,
            svg: scene(pose(0, `M${A} L${B} L${B2} L${A2} Z`, 'dp-pointille') + tri + cotes
                + app(1, texte(A[0] + 2 * U + 26, A[1] + 1.5 * U - 18, '5', 'dp-grand dp-gras dp-vert'))
                + app(2, texte(610, 250, '3² + 4² = 5²', 'dp-grand dp-gras'))
                + app(3.2, texte(610, 310, '9 + 16 = 25', 'dp-gris')),
                'Le troisième côté mesure cinq : trois au carré plus quatre au carré égale cinq au carré')
        }
    ];
}

// ── LA SOMME DES ANGLES D'UN TRIANGLE ────────────────────────────────────
//
// LES TROIS ANGLES, DÉCOUPÉS ET POSÉS CÔTE À CÔTE : ils font un angle plat.
// C'est la manipulation de la feuille déchirée, que la classe fait une fois ;
// le diaporama la remontre sans ciseaux.

function vuesAngles() {
    const A = [250, 210], B = [550, 210], Cc = [345, 55];
    const deg = (v) => Math.atan2(v[1], v[0]) * 180 / Math.PI;
    const alpha = deg([Cc[0] - A[0], A[1] - Cc[1]]);            // en A
    const beta = deg([B[0] - Cc[0], B[1] - Cc[1]]);             // en B (mesuré depuis l'horizontale)
    const tri = `<path class="dp-forme dp-forme--fort" d="M${A} L${B} L${Cc} Z"/>`;
    const r = 46;
    const coins = (t) => {
        const a = secteur(A[0], A[1], r, 0, alpha, 'dp-bleu');
        const b = secteur(B[0], B[1], r, 180 - beta, 180, 'dp-chaud');
        const c = secteur(Cc[0], Cc[1], r, 180 + alpha, 360 - beta, 'dp-vert');
        return t === null ? a + b + c : app(t, a) + app(t + 0.8, b) + app(t + 1.6, c);
    };
    // L'éventail : les trois secteurs autour d'un même point, sur une droite.
    const P = [400, 372], R = 78;
    const eventail = (t) => `<line class="dp-axe" x1="${P[0] - 130}" y1="${P[1]}" x2="${P[0] + 130}" y2="${P[1]}"/>`
        + app(t, secteur(P[0], P[1], R, 0, alpha, 'dp-bleu'))
        + app(t + 0.8, secteur(P[0], P[1], R, alpha, 180 - beta, 'dp-vert'))
        + app(t + 1.6, secteur(P[0], P[1], R, 180 - beta, 180, 'dp-chaud'));
    return [
        {
            titre: 'Trois angles',
            legende: 'Un triangle a trois angles : un à chaque sommet.',
            pas: 5,
            svg: scene(coins(1) + tri, 'Un triangle dont les trois angles sont coloriés')
        },
        {
            titre: 'On les pose côte à côte',
            legende: 'Les trois angles, réunis autour d\'un même point.',
            pas: 5,
            svg: scene(coins(null) + tri + eventail(1), 'Les trois angles du triangle posés côte à côte sur une droite')
        },
        {
            titre: 'Ils font un angle plat',
            legende: 'La somme des trois angles vaut toujours 180°.',
            pas: 4,
            svg: scene(coins(null) + tri
                + `<line class="dp-axe" x1="${P[0] - 130}" y1="${P[1]}" x2="${P[0] + 130}" y2="${P[1]}"/>`
                + secteur(P[0], P[1], R, 0, alpha, 'dp-bleu') + secteur(P[0], P[1], R, alpha, 180 - beta, 'dp-vert') + secteur(P[0], P[1], R, 180 - beta, 180, 'dp-chaud')
                + app(1.4, texte(640, 350, '180°', 'dp-formule dp-gras')),
                'Les trois angles réunis forment un demi-tour : cent quatre-vingts degrés')
        },
        {
            titre: 'Trouver le troisième',
            legende: 'Deux angles connus donnent le troisième.',
            pas: 5,
            svg: scene(coins(null) + tri
                + app(1, texte(A[0] - 34, A[1] + 30, '58°', 'dp-gras dp-bleu'))
                + app(1.8, texte(B[0] + 34, B[1] + 30, '37°', 'dp-gras dp-chaud'))
                + app(2.6, texte(Cc[0] - 8, Cc[1] - 14, '?', 'dp-grand dp-gras dp-vert'))
                + app(3.6, texte(400, 330, '180 − 58 − 37 = 85', 'dp-grand dp-gras')),
                'Avec cinquante-huit et trente-sept degrés, le troisième angle mesure quatre-vingt-cinq degrés')
        }
    ];
}

export const DIAPORAMAS_GEOMETRIE = [
    { id: 'pythagore', titre: 'Le théorème de Pythagore',
        retenir: 'Dans un triangle rectangle, le carré de l\'hypoténuse est égal à la somme des carrés des deux autres côtés. Si ABC est rectangle en A, alors BC² = AB² + AC².',
        generateurs: ['geo.pythagore', 'geo.pythagore-reciproque'], vues: vuesPythagore },
    { id: 'angles-triangle', titre: 'Les angles d\'un triangle',
        retenir: 'La somme des mesures des trois angles d\'un triangle vaut 180°. Quand on connaît deux angles, on trouve le troisième en les retirant de 180°.',
        generateurs: ['geo.angles-manquants'], vues: vuesAngles }
];

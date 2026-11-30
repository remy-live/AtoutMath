// LES DIAPORAMAS DES GRANDEURS — le périmètre, le volume du pavé.
//
// Voir `core/diaporama.js` pour la règle (un titre, un dessin qui se construit,
// UNE phrase) et `core/diaporamaOutils.js` pour les outils.

import { app, trace, texte, scene } from '../diaporamaOutils.js';

// ── LE PÉRIMÈTRE ─────────────────────────────────────────────────────────
//
// UN RECTANGLE DE 5 SUR 3, ET PAS DE 6 SUR 3 : celui-là a 18 pour périmètre ET
// pour aire, et la dernière vue — « ne pas confondre » — n'aurait rien montré.

function vuesPerimetre() {
    const U = 60, X = 250, Y = 110, W = 5 * U, Ht = 3 * U;
    const cadre = `<rect class="dp-forme" x="${X}" y="${Y}" width="${W}" height="${Ht}"/>`;
    const cotes = [
        [`M${X} ${Y} L${X + W} ${Y}`, X + W / 2, Y - 16, '5'],
        [`M${X + W} ${Y} L${X + W} ${Y + Ht}`, X + W + 24, Y + Ht / 2 + 8, '3'],
        [`M${X + W} ${Y + Ht} L${X} ${Y + Ht}`, X + W / 2, Y + Ht + 36, '5'],
        [`M${X} ${Y + Ht} L${X} ${Y}`, X - 24, Y + Ht / 2 + 8, '3']
    ];
    return [
        {
            titre: 'Le tour de la figure',
            legende: 'Le périmètre, c\'est la longueur du tour.',
            pas: 5,
            svg: scene(cadre
                + `<path class="dp-trace dp-tour dp-bleu" pathLength="1" style="animation-delay:0.55s;animation-duration:2.2s" d="M${X} ${Y} L${X + W} ${Y} L${X + W} ${Y + Ht} L${X} ${Y + Ht} Z"/>`,
                'Un trait de couleur fait le tour complet d\'un rectangle')
        },
        {
            titre: 'Côté après côté',
            legende: 'On ajoute les quatre côtés : 16 cm.',
            pas: 7,
            svg: scene(cadre
                + cotes.map(([d, tx, ty, n], i) => trace(1 + i, d, `dp-tour ${i % 2 ? 'dp-chaud' : 'dp-bleu'}`)
                    + app(1.4 + i, texte(tx, ty, n, `dp-gras ${i % 2 ? 'dp-chaud' : 'dp-bleu'}`))).join('')
                + app(5.4, texte(400, 380, '5 + 3 + 5 + 3 = 16', 'dp-grand dp-gras')),
                'Les quatre côtés mesurent cinq, trois, cinq et trois : seize en tout')
        },
        {
            titre: 'Plus court',
            legende: 'Deux longueurs et deux largeurs : 2 × (5 + 3) = 16 cm.',
            pas: 5,
            svg: scene(cadre
                + trace(1, `M${X} ${Y} L${X + W} ${Y} L${X + W} ${Y + Ht}`, 'dp-tour dp-bleu')
                + trace(2.2, `M${X + W} ${Y + Ht} L${X} ${Y + Ht} L${X} ${Y}`, 'dp-tour dp-chaud')
                + app(1.6, texte(X + W + 70, Y + 20, '5 + 3', 'dp-gras dp-bleu'))
                + app(2.8, texte(X - 70, Y + Ht - 6, '5 + 3', 'dp-gras dp-chaud'))
                + app(3.6, texte(400, 380, '2 × (5 + 3) = 16', 'dp-grand dp-gras')),
                'Le tour se fait en deux moitiés identiques : deux fois cinq plus trois')
        },
        {
            titre: 'À ne pas confondre',
            legende: 'Le périmètre : le tour, en cm. L\'aire : l\'intérieur, en cm².',
            pas: 4,
            svg: scene(
                app(1, `<rect class="dp-forme" x="110" y="120" width="250" height="150"/>`
                    + `<rect class="dp-tour dp-bleu" x="110" y="120" width="250" height="150"/>`
                    + texte(235, 320, 'le tour : 16 cm', 'dp-gras dp-bleu'))
                + app(2, `<rect class="dp-plein dp-chaud" x="440" y="120" width="250" height="150"/>`
                    + `<rect class="dp-forme" x="440" y="120" width="250" height="150"/>`
                    + texte(565, 320, 'dedans : 15 cm²', 'dp-gras dp-chaud')),
                'À gauche le tour du rectangle, seize centimètres ; à droite son intérieur, quinze centimètres carrés')
        }
    ];
}

// ── LE VOLUME DU PAVÉ ────────────────────────────────────────────────────
//
// UN PAVÉ DE 4 × 3 × 2 EN CUBES D'UN CENTIMÈTRE, vu en perspective cavalière :
// une rangée, puis une couche, puis deux. La formule n'arrive qu'à la fin —
// c'est le COMPTE des cubes qu'on veut voir, et elle n'en est que le raccourci.

function vuesVolume() {
    const U = 54, DX = 26, DY = 16, X0 = 250, Y0 = 300;
    // Le coin avant-bas-gauche du cube (i, j, k) : i vers la droite, j vers
    // le fond, k vers le haut.
    const cube = (i, j, k, cls) => {
        const x = X0 + i * U + j * DX, y = Y0 - k * U - j * DY;
        return `<g class="dp-cube ${cls}">`
            + `<path class="dp-face dp-face--dessus" d="M${x} ${y - U} l${DX} ${-DY} l${U} 0 l${-DX} ${DY} Z"/>`
            + `<path class="dp-face dp-face--cote" d="M${x + U} ${y} l${DX} ${-DY} l0 ${-U} l${-DX} ${DY} Z"/>`
            + `<path class="dp-face dp-face--devant" d="M${x} ${y} l${U} 0 l0 ${-U} l${-U} 0 Z"/>`
            + '</g>';
    };
    // Une rangée de 4, à la profondeur j et à l'étage k. LE FOND D'ABORD dans
    // la page (c'est l'ordre du peintre), quel que soit l'ordre d'apparition.
    const rangee = (j, k, cls) => [0, 1, 2, 3].map(i => cube(i, j, k, cls)).join('');
    const couche = (k, cls, t0) => [2, 1, 0].map(j => {
        const r = rangee(j, k, cls);
        return t0 === null ? r : app(t0 + j, r);
    }).join('');
    return [
        {
            titre: 'Une rangée de cubes',
            legende: 'Quatre cubes d\'un centimètre de côté, alignés.',
            pas: 5,
            svg: scene([0, 1, 2, 3].map(i => app(1 + i * 0.6, cube(i, 0, 0, 'dp-bleu'))).join('')
                + app(3.6, texte(X0 + 2 * U, Y0 + 40, '4', 'dp-gras dp-grand')),
                'Quatre petits cubes alignés')
        },
        {
            titre: 'Une couche',
            legende: 'Trois rangées de 4 cubes : 4 × 3 = 12 cubes.',
            pas: 5,
            svg: scene(couche(0, 'dp-bleu', 1)
                + texte(X0 + 2 * U, Y0 + 40, '4', 'dp-gras')
                + app(3, texte(X0 + 4 * U + 3 * DX + 20, Y0 - 3 * DY + 30, '3', 'dp-gras'))
                + app(3.6, texte(600, 120, '4 × 3 = 12', 'dp-grand dp-gras')),
                'Une couche de douze cubes : quatre sur trois')
        },
        {
            titre: 'Deux couches',
            legende: 'Deux couches de 12 cubes : 12 × 2 = 24 cubes.',
            pas: 5,
            svg: scene(couche(0, 'dp-bleu', null)
                + app(1.2, couche(1, 'dp-chaud', null))
                + app(2.6, texte(X0 - 22, Y0 - U + 8, '2', 'dp-gras'))
                + app(3.4, texte(600, 100, '12 × 2 = 24', 'dp-grand dp-gras')),
                'Une seconde couche se pose sur la première : vingt-quatre cubes')
        },
        {
            titre: 'Le raccourci',
            legende: 'Longueur × largeur × hauteur : 4 × 3 × 2 = 24 cm³.',
            pas: 5,
            svg: scene(couche(0, 'dp-bleu', null) + couche(1, 'dp-bleu', null)
                + app(1, texte(X0 + 2 * U, Y0 + 40, '4', 'dp-gras dp-rouge'))
                + app(1.8, texte(X0 + 4 * U + 3 * DX + 20, Y0 - 3 * DY + 30, '3', 'dp-gras dp-rouge'))
                + app(2.6, texte(X0 - 22, Y0 - U + 8, '2', 'dp-gras dp-rouge'))
                + app(3.6, texte(610, 90, '4 × 3 × 2 = 24', 'dp-grand dp-gras')),
                'Le pavé entier : quatre fois trois fois deux, vingt-quatre centimètres cubes')
        }
    ];
}

export const DIAPORAMAS_MESURES = [
    { id: 'perimetre', titre: 'Le périmètre',
        retenir: 'Le périmètre d\'une figure est la longueur de son tour : on ajoute les longueurs de tous ses côtés. Pour un rectangle : 2 × (longueur + largeur). Avec des longueurs en cm, il s\'exprime en cm ; une aire, en cm².',
        generateurs: ['mes.perimetre', 'mes.perimetre-triangle'], vues: vuesPerimetre },
    { id: 'volume-pave', titre: 'Le volume du pavé',
        retenir: 'Le volume d\'un pavé droit est le nombre de cubes unités qu\'il contient : volume = longueur × largeur × hauteur. Avec des longueurs en cm, il s\'exprime en cm³.',
        generateurs: ['mes.volumes'], vues: vuesVolume }
];

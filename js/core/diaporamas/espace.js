// LES DIAPORAMAS DE L'ESPACE ET DES DONNÉES — la symétrie axiale, le repère,
// la moyenne et la médiane.
//
// Voir `core/diaporama.js` pour la règle (un titre, un dessin qui se construit,
// UNE phrase) et `core/diaporamaOutils.js` pour les outils.
//
// LA LIGNE ROUGE TIENT ICI AUSSI : ces images MONTRENT une symétrie, elles ne
// la font pas tracer. « Rien ne remplace le geste » — le diaporama se regarde
// avant de prendre l'équerre, il ne la remplace pas.

import { app, trace, pose, texte, scene, frac, fleche, flecheV, saut, jeton } from '../diaporamaOutils.js';

// ── LA SYMÉTRIE AXIALE ───────────────────────────────────────────────────

function vuesSymetrie() {
    const C = 36, X = 148, Y = 40, NC = 14, NR = 9;
    const gx = (i) => X + i * C, gy = (j) => Y + j * C;
    let quadrillage = '';
    for (let i = 0; i <= NC; i++) quadrillage += `<line class="dp-quadrillage" x1="${gx(i)}" y1="${Y}" x2="${gx(i)}" y2="${gy(NR)}"/>`;
    for (let j = 0; j <= NR; j++) quadrillage += `<line class="dp-quadrillage" x1="${X}" y1="${gy(j)}" x2="${gx(NC)}" y2="${gy(j)}"/>`;
    const axe = `<line class="dp-coupe" x1="${gx(7)}" y1="${Y - 14}" x2="${gx(7)}" y2="${gy(NR) + 14}"/>`;
    const point = (i, j, cls, nom) => jeton(gx(i), gy(j), cls, 8)
        + (nom ? texte(gx(i) + (i < 7 ? -14 : 14), gy(j) - 12, nom, `dp-gras ${cls}`, i < 7 ? 'end' : 'start') : '');
    const lien = (i, j, k) => `<path class="dp-pointille" d="M${gx(i)} ${gy(j)} L${gx(k)} ${gy(j)}"/>`;
    const droit = (j) => `<path class="dp-pointille dp-droit" d="M${gx(7) + 12} ${gy(j)} l0 -12 l-12 0"/>`;
    // La figure : un triangle à gauche de l'axe, et ses trois images.
    const S = [[4, 1], [6, 5], [2, 7]];
    const image = ([i, j]) => [14 - i, j];
    const tri = (pts, cls) => {
        const d = `M${pts.map(([i, j]) => `${gx(i)} ${gy(j)}`).join(' L')} Z`;
        return `<path class="dp-plein ${cls}" d="${d}"/><path class="dp-forme" d="${d}"/>`;
    };
    return [
        {
            titre: 'Un point et un axe',
            legende: 'On compte les carreaux du point jusqu\'à l\'axe : 3.',
            pas: 5,
            svg: scene(quadrillage + axe + app(1, point(4, 3, 'dp-bleu', 'A'))
                + app(2, lien(4, 3, 7) + droit(3))
                + app(3, texte(gx(5.5), gy(3) + 32, '3', 'dp-gras dp-bleu')),
                'Un point A sur un quadrillage, à trois carreaux d\'un axe vertical')
        },
        {
            titre: 'Autant de l\'autre côté',
            legende: 'Même distance de l\'autre côté, bien en face.',
            pas: 5,
            svg: scene(quadrillage + axe + point(4, 3, 'dp-bleu', 'A') + lien(4, 3, 7) + droit(3)
                + texte(gx(5.5), gy(3) + 32, '3', 'dp-gras dp-bleu')
                + app(1, lien(7, 3, 10) + texte(gx(8.5), gy(3) + 32, '3', 'dp-gras dp-chaud'))
                + app(2.4, point(10, 3, 'dp-chaud', 'A′')),
                'Le symétrique de A est à trois carreaux de l\'axe, de l\'autre côté, sur la même ligne')
        },
        {
            titre: 'Sommet par sommet',
            legende: 'Une figure se retourne sommet par sommet.',
            pas: 7,
            svg: scene(quadrillage + tri(S, 'dp-bleu') + axe
                + S.map((p, k) => app(1 + k, lien(p[0], p[1], image(p)[0]) + point(image(p)[0], p[1], 'dp-chaud'))).join('')
                + app(4.4, tri(S.map(image), 'dp-chaud')),
                'Un triangle et son symétrique, construit sommet par sommet')
        },
        {
            titre: 'Comme un pliage',
            legende: 'En pliant le long de l\'axe, les deux figures se superposent.',
            pas: 4,
            svg: scene(quadrillage + tri(S, 'dp-bleu') + tri(S.map(image), 'dp-chaud') + axe
                + app(1.2, saut(gx(5), gx(9), gy(1) - 14, 44, 'dp-gris')),
                'Les deux triangles de part et d\'autre de l\'axe : l\'un se rabat sur l\'autre')
        }
    ];
}

// ── LE REPÈRE ────────────────────────────────────────────────────────────

function vuesRepere() {
    const U = 44, px = (v) => 400 + v * U, py = (v) => 240 - v * U;
    let quadrillage = '', crans = '';
    for (let v = -5; v <= 5; v++) {
        quadrillage += `<line class="dp-quadrillage" x1="${px(v)}" y1="${py(4)}" x2="${px(v)}" y2="${py(-3)}"/>`;
        if (v) crans += `<line class="dp-cran" x1="${px(v)}" y1="${py(0) - 6}" x2="${px(v)}" y2="${py(0) + 6}"/>`;
    }
    for (let v = -3; v <= 4; v++) {
        quadrillage += `<line class="dp-quadrillage" x1="${px(-5)}" y1="${py(v)}" x2="${px(5)}" y2="${py(v)}"/>`;
        if (v) crans += `<line class="dp-cran" x1="${px(0) - 6}" y1="${py(v)}" x2="${px(0) + 6}" y2="${py(v)}"/>`;
    }
    const dX = `M${px(-5) - 18} ${py(0)} L${px(5) + 20} ${py(0)}`, dY = `M${px(0)} ${py(-3) + 18} L${px(0)} ${py(4) - 20}`;
    const pointes = `<path class="dp-pointe" d="M${px(5) + 32} ${py(0)} l-13 -7 l0 14 Z"/><path class="dp-pointe" d="M${px(0)} ${py(4) - 32} l-7 13 l14 0 Z"/>`;
    const nombres = [-4, -2, 2, 4].map(v => texte(px(v), py(0) + 28, String(v).replace('-', '−'), 'dp-petit')).join('')
        + [-2, 2, 4].map(v => texte(px(0) - 14, py(v) + 7, String(v).replace('-', '−'), 'dp-petit', 'end')).join('')
        + texte(px(0) - 12, py(0) + 28, 'O', 'dp-gras', 'end');
    const axes = `<path class="dp-axe" d="${dX}"/><path class="dp-axe" d="${dY}"/>` + pointes + crans + nombres;
    const A = jeton(px(3), py(2), 'dp-vert', 9) + texte(px(3) + 14, py(2) - 12, 'A(3 ; 2)', 'dp-gras dp-vert', 'start');
    return [
        {
            titre: 'Deux axes',
            legende: 'Deux axes gradués se coupent à l\'origine O.',
            pas: 5,
            svg: scene(quadrillage + trace(0.6, dX, 'dp-axe') + trace(1.8, dY, 'dp-axe') + app(3, pointes + crans + nombres),
                'Un axe horizontal et un axe vertical gradués, qui se coupent en O')
        },
        {
            titre: 'D\'abord l\'abscisse',
            legende: 'On avance sur l\'axe horizontal : l\'abscisse, ici 3.',
            pas: 4,
            svg: scene(quadrillage + axes
                + app(1, fleche(px(0), px(3), py(0), 'dp-chaud'))
                + app(2, texte(px(1.5), py(0) - 16, 'abscisse 3', 'dp-gras dp-chaud')),
                'Depuis l\'origine, trois pas vers la droite sur l\'axe horizontal')
        },
        {
            titre: 'Puis l\'ordonnée',
            legende: 'Puis on monte : l\'ordonnée, ici 2.',
            pas: 5,
            svg: scene(quadrillage + axes + fleche(px(0), px(3), py(0), 'dp-chaud')
                + app(1, flecheV(px(3), py(0), py(2), 'dp-bleu'))
                + app(2, texte(px(3) + 14, py(1) + 8, 'ordonnée 2', 'dp-gras dp-bleu', 'start'))
                + app(3.2, `<path class="dp-pointille" d="M${px(0)} ${py(2)} L${px(3)} ${py(2)}"/>` + A),
                'Trois pas à droite puis deux pas vers le haut : le point A de coordonnées trois et deux')
        },
        {
            titre: 'Avec des négatifs',
            legende: 'À gauche de O l\'abscisse est négative, en dessous l\'ordonnée aussi.',
            pas: 5,
            svg: scene(quadrillage + axes + A
                + app(1, fleche(px(0), px(-3), py(0), 'dp-chaud'))
                + app(2, flecheV(px(-3), py(0), py(-2), 'dp-bleu'))
                + app(3, jeton(px(-3), py(-2), 'dp-rouge', 9) + texte(px(-3) - 14, py(-2) + 8, 'B(−3 ; −2)', 'dp-gras dp-rouge', 'end')),
                'Le point B : trois pas à gauche, deux pas vers le bas, coordonnées moins trois et moins deux')
        }
    ];
}

// ── LA MOYENNE, LA MÉDIANE, L'ÉTENDUE ────────────────────────────────────
//
// LA MOYENNE EST UN PARTAGE ÉQUITABLE : on égalise les piles. Le calcul
// (la somme divisée par le nombre de valeurs) n'en est que l'écriture —
// Rémy : « la moyenne s'écrit comme un calcul ». La médiane, elle, se trouve
// en barrant des deux bouts, comme dans « La Médiane au Doigt ».

function vuesStatistiques() {
    const C = 40, BASE = 330, X0 = 240;
    const brique = (k, n, cls) => `<rect class="dp-face dp-face--devant ${cls}" x="${X0 + k * 80}" y="${BASE - (n + 1) * C}" width="${C}" height="${C}"/>`;
    const fantome = (k, n) => `<rect class="dp-pointille" x="${X0 + k * 80}" y="${BASE - (n + 1) * C}" width="${C}" height="${C}"/>`;
    const pile = (k, n, cls = 'dp-bleu', de = 0) => Array.from({ length: n - de }, (_, i) => brique(k, de + i, cls)).join('');
    const V = [2, 6, 3, 5];
    const sol = `<line class="dp-axe" x1="${X0 - 30}" y1="${BASE}" x2="${X0 + 3 * 80 + C + 30}" y2="${BASE}"/>`;
    const serie = [2, 3, 5, 6, 9];
    const rang = (i, cls = '') => texte(200 + i * 100, 190, String(serie[i]), `dp-formule ${cls}`);
    const barre = (i) => `<path class="dp-croix" d="M${182 + i * 100} ${196} L${218 + i * 100} ${152}"/>`;
    return [
        {
            titre: 'Quatre valeurs',
            legende: 'Quatre valeurs inégales : 2, 6, 3 et 5.',
            pas: 5,
            svg: scene(sol + V.map((v, k) => app(0.6 + k * 0.8, pile(k, v) + texte(X0 + k * 80 + C / 2, BASE - v * C - 14, String(v), 'dp-gras'))).join(''),
                'Quatre piles de briques, hautes de deux, six, trois et cinq')
        },
        {
            titre: 'On égalise',
            legende: 'On partage équitablement : chaque pile en a 4.',
            pas: 6,
            svg: scene(sol + pile(0, 2) + pile(1, 4) + pile(2, 3) + pile(3, 4)
                + fantome(1, 4) + fantome(1, 5) + fantome(3, 4)
                + app(1.2, pile(0, 4, 'dp-chaud', 2)) + app(2.4, pile(2, 4, 'dp-chaud', 3))
                + app(3.6, `<path class="dp-milieu" d="M${X0 - 30} ${BASE - 4 * C} L${X0 + 3 * 80 + C + 30} ${BASE - 4 * C}"/>`
                    + texte(X0 + 3 * 80 + C + 46, BASE - 4 * C + 10, '4', 'dp-grand dp-gras dp-vert', 'start')),
                'Les briques en trop des grandes piles complètent les petites : quatre partout')
        },
        {
            titre: 'Le calcul',
            legende: 'La moyenne : la somme des valeurs divisée par leur nombre.',
            pas: 5,
            svg: scene(frac(255, 200, '2 + 6 + 3 + 5', '4', 'dp-grand')
                + app(1.4, texte(400, 212, '=', 'dp-grand dp-gras') + frac(470, 200, '16', '4', 'dp-grand'))
                + app(2.8, texte(540, 212, '=', 'dp-grand dp-gras') + texte(610, 216, '4', 'dp-formule dp-vert')),
                'Deux plus six plus trois plus cinq, divisé par quatre : seize sur quatre, soit quatre')
        },
        {
            titre: 'La médiane',
            legende: 'La médiane : la valeur du milieu, une fois la série rangée.',
            pas: 5,
            svg: scene(serie.map((_, i) => rang(i)).join('')
                + app(1, barre(0) + barre(4)) + app(2, barre(1) + barre(3))
                + app(3.2, `<rect class="dp-cadre dp-vert" x="360" y="134" width="80" height="78" rx="14"/>` + texte(400, 262, 'médiane', 'dp-gras dp-vert')),
                'Cinq valeurs rangées ; on barre des deux bouts, il reste celle du milieu : cinq')
        },
        {
            titre: 'L\'étendue',
            legende: 'L\'étendue : la plus grande valeur moins la plus petite.',
            pas: 4,
            svg: scene(serie.map((_, i) => rang(i, i === 0 || i === 4 ? 'dp-chaud' : 'dp-gris')).join('')
                + pose(1, 'M200 212 L200 232 L600 232 L600 212', 'dp-pointille')
                + app(2.2, texte(400, 320, '9 − 2 = 7', 'dp-formule')),
                'De la plus petite valeur, deux, à la plus grande, neuf : une étendue de sept')
        }
    ];
}

export const DIAPORAMAS_ESPACE = [
    { id: 'symetrie-axiale', titre: 'La symétrie axiale',
        retenir: 'Le symétrique d\'un point par rapport à une droite est de l\'autre côté de cette droite, à la même distance, sur la perpendiculaire à l\'axe. Une figure et sa symétrique se superposent par pliage le long de l\'axe.',
        generateurs: ['geo.transfo.quadrillage'],
        // SEULEMENT QUAND L'EXERCICE NE FAIT QUE DES SYMÉTRIES AXIALES : le même
        // générateur fait aussi glisser et tourner, et cette image n'en dit rien.
        si: { 'geo.transfo.quadrillage': (p) => Array.isArray(p.genres) && p.genres.length === 1 && p.genres[0] === 'axiale' },
        vues: vuesSymetrie },
    { id: 'repere', titre: 'Se repérer dans le plan',
        retenir: 'Dans un repère, un point se repère par deux nombres : son abscisse, lue sur l\'axe horizontal, puis son ordonnée, lue sur l\'axe vertical. On écrit A(3 ; 2), l\'abscisse en premier.',
        generateurs: ['geo.repere'], vues: vuesRepere },
    { id: 'statistiques', titre: 'Moyenne, médiane, étendue',
        retenir: 'La moyenne est la somme des valeurs divisée par leur nombre. La médiane partage la série rangée en deux groupes de même effectif. L\'étendue est la différence entre la plus grande et la plus petite valeur.',
        generateurs: ['don.statistiques'], vues: vuesStatistiques }
];

// LE TANGRAM — sept pièces, une figure, et des aires qui se comparent.
//
// Le tangram n'est pas un puzzle décoratif : c'est l'outil qui fait TOUCHER
// l'aire. Deux pièces de formes différentes peuvent couvrir exactement la même
// surface — le carré et le triangle moyen valent tous deux un huitième de la
// figure — et il faut quatre petits triangles pour recouvrir un grand. Un
// élève qui a posé les pièces sait cela avec ses mains avant de le lire.
//
// LA DÉCOUPE. Tout est exprimé dans un carré de côté 8, d'aire 64, où chaque
// sommet tombe sur un entier. Les sept pièces valent alors 16, 16, 8, 8, 8, 4
// et 4 : le quart, le quart, le huitième trois fois, le seizième deux fois.
//
// LES FIGURES ne sont pas écrites à la main. On dessine un croquis, un solveur
// trouve la figure de sept pièces la plus ressemblante (tools/tangram/), et le
// test du dépôt revérifie chacune : aucun trou, aucun chevauchement, rien qui
// dépasse. Une figure fausse ne peut donc pas se glisser dans le jeu.
//
// DES QUARTS DE TOUR SEULEMENT, plus le retournement du seul parallélogramme —
// qui est justement la pièce dont l'image miroir n'est pas superposable à
// elle-même. Une maison bien droite demanderait des huitièmes : on ne tourne
// pas ses pièces, on tourne TOUTE la figure à l'affichage (`tour`), réserve
// comprise. Les sommets restent des entiers pairs, donc l'aimant et le contrôle
// se font au compte, sans arrondi.

import { FIGURES } from './tangramFigures.js';
import { FAMILLES, NIVEAUX } from './tangramFamilles.js';

export { FIGURES, FAMILLES, NIVEAUX };

/** Les sept pièces, dans le carré de référence de côté 8. */
export const PIECES = [
    {
        id: 'grand1', nom: 'Grand triangle', famille: 'grand',
        sommets: [[0, 0], [8, 0], [4, 4]], aire: 16, fraction: '1/4', couleur: '#ef4444'
    },
    {
        id: 'grand2', nom: 'Grand triangle', famille: 'grand',
        sommets: [[0, 0], [8, 0], [4, 4]], aire: 16, fraction: '1/4', couleur: '#f97316'
    },
    {
        id: 'moyen', nom: 'Triangle moyen', famille: 'moyen',
        sommets: [[0, 0], [0, 4], [4, 4]], aire: 8, fraction: '1/8', couleur: '#22c55e'
    },
    {
        id: 'parallelo', nom: 'Parallélogramme', famille: 'parallelo',
        sommets: [[0, 0], [2, 2], [2, 6], [0, 4]], aire: 8, fraction: '1/8', couleur: '#a855f7'
    },
    {
        id: 'carre', nom: 'Carré', famille: 'carre',
        sommets: [[2, 0], [4, 2], [2, 4], [0, 2]], aire: 8, fraction: '1/8', couleur: '#eab308'
    },
    {
        id: 'petit1', nom: 'Petit triangle', famille: 'petit',
        sommets: [[0, 0], [2, 2], [0, 4]], aire: 4, fraction: '1/16', couleur: '#3b82f6'
    },
    {
        id: 'petit2', nom: 'Petit triangle', famille: 'petit',
        sommets: [[0, 0], [2, 2], [0, 4]], aire: 4, fraction: '1/16', couleur: '#06b6d4'
    }
];

export const AIRE_TOTALE = 64;
export const pieceDe = (id) => PIECES.find(p => p.id === id) || PIECES[0];
/** Le parallélogramme est la seule pièce que son miroir ne recouvre pas. */
export const retournable = (id) => pieceDe(id).famille === 'parallelo';

export const figureDe = (id) => FIGURES.find(f => f.id === id) || FIGURES[0];

// --- Géométrie ---------------------------------------------------------------

export function aire(poly) {
    let s = 0;
    for (let i = 0; i < poly.length; i++) {
        const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length];
        s += x1 * y2 - x2 * y1;
    }
    return Math.abs(s) / 2;
}

export function dedans(poly, x, y) {
    let ok = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, yi] = poly[i], [xj, yj] = poly[j];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ok = !ok;
    }
    return ok;
}

export function boite(poly) {
    return {
        x0: Math.min(...poly.map(p => p[0])), y0: Math.min(...poly.map(p => p[1])),
        x1: Math.max(...poly.map(p => p[0])), y1: Math.max(...poly.map(p => p[1]))
    };
}

export function centre(poly) {
    return [poly.reduce((s, p) => s + p[0], 0) / poly.length,
        poly.reduce((s, p) => s + p[1], 0) / poly.length];
}

/** Dans une figure à plusieurs boucles : un trou est un « dedans » de moins. */
export const dansFigure = (boucles, x, y) => boucles.reduce((n, l) => n !== dedans(l, x, y), false);

/** Un quart de tour à la fois : (x, y) → (−y, x). */
export function tourner(poly, quarts) {
    return poly.map(([x, y]) => {
        for (let k = 0; k < ((quarts % 4) + 4) % 4; k++) { const t = x; x = -y; y = t; }
        return [x, y];
    });
}

export const retourner = (poly) => poly.map(([x, y]) => [-x, y]);

/** Les sommets d'une pièce posée : retournée, tournée, puis décalée. */
export function sommetsPlaces(idPiece, quarts, flip, dx, dy) {
    const base = pieceDe(idPiece).sommets;
    return tourner(flip ? retourner(base) : base, quarts).map(([x, y]) => [x + dx, y + dy]);
}

/** Tourner l'AFFICHAGE d'un nombre de huitièmes de tour (voir `tour`). */
export function tournerVue(poly, tour) {
    if (!tour) return poly.map(p => [...p]);
    const c = Math.cos(tour * Math.PI / 4), s = Math.sin(tour * Math.PI / 4);
    return poly.map(([x, y]) => [x * c - y * s, x * s + y * c]);
}
/** Ce qu'on MONTRE d'une figure : ses bords et ses pièces, tournés comme il faut. */
export const contoursVus = (figure) => figure.contours.map(l => tournerVue(l, figure.tour));
export const piecesVues = (figure) => piecesPlacees(figure)
    .map(p => ({ id: p.id, sommets: tournerVue(p.sommets, figure.tour) }));

/** Les sept pièces d'une figure, déjà posées. */
export function piecesPlacees(figure) {
    return figure.placements.map(([id, q, f, dx, dy]) => ({
        id, quarts: q, flip: f, dx, dy, sommets: sommetsPlaces(id, q, f, dx, dy)
    }));
}

/**
 * Le contrôle qui protège le jeu : la figure est-elle un VRAI pavage ?
 * On échantillonne finement — décalé d'un tiers pour ne jamais tomber sur une
 * arête — et on compte les trous, les chevauchements et les débordements.
 */
export function verifierFigure(figure, pas = 0.1) {
    return verifierPavage(figure.contours, piecesPlacees(figure).map(p => p.sommets), pas);
}

/**
 * LE MÊME CONTRÔLE, MAIS SUR LE PAVAGE QU'ON LUI DONNE.
 *
 * Rémy : « fais attention, pour une même figure il peut y avoir plusieurs
 * solutions ; du coup l'aimantation ne fonctionne pas si c'est une autre
 * solution ». C'est vrai de presque toutes les silhouettes de tangram, et
 * c'était une faute de conception : le jeu comparait le travail de l'élève à
 * UNE disposition de référence, celle qu'on avait écrite dans le catalogue.
 * Une autre solution, aussi juste, n'était pas reconnue.
 *
 * La règle du tangram ne parle pas de disposition de référence : les sept
 * pièces couvrent la silhouette, sans trou, sans chevauchement et sans
 * déborder. C'est cela qu'on mesure ici, et c'est vrai de TOUTES les
 * solutions — y compris celles auxquelles personne n'avait pensé.
 *
 * @param {Array} silhouette  les boucles du contour à remplir
 * @param {Array} polys       les pièces posées, en coordonnées du monde
 * @param {number} pas        la finesse de l'échantillonnage
 */
export function verifierPavage(silhouette, polys, pas = 0.1) {
    const b = boite(silhouette.flat());
    let trous = 0, doubles = 0, dehors = 0;
    // Décalé d'un tiers de rien : on ne veut jamais tomber pile sur une arête,
    // où « dedans » n'a pas de réponse franche.
    for (let x = b.x0 - 1; x < b.x1 + 1; x += pas) for (let y = b.y0 - 1; y < b.y1 + 1; y += pas) {
        const px = x + 0.0371, py = y + 0.0613;
        const dansSilhouette = dansFigure(silhouette, px, py);
        let n = 0;
        for (const p of polys) if (dedans(p, px, py)) n++;
        if (dansSilhouette && n === 0) trous++;
        if (n > 1) doubles++;
        if (!dansSilhouette && n > 0) dehors++;
    }
    return { trous, doubles, dehors };
}

// --- LES CARREAUX : le même contrôle, mais EXACT --------------------------------
//
// Toutes les pièces, tournées par quarts, ont leurs sommets sur des nœuds pairs
// et leurs côtés à 0, 45 ou 90°. Un carreau de côté 2 coupé par ses deux
// diagonales donne quatre quarts d'aire 1 : chaque pièce est une réunion de ces
// quarts, et la figure entière en compte 64. On n'échantillonne donc plus : on
// compte. C'est ce que le jeu emploie à chaque pièce lâchée.
const QUARTS = [[1, 1 / 3], [5 / 3, 1], [1, 5 / 3], [1 / 3, 1]];

/** Les quarts de carreau que couvre un polygone (ou les boucles d'une figure). */
export function carreaux(forme) {
    const boucles = typeof forme[0][0] === 'number' ? [forme] : forme;
    const b = boite(boucles.flat()); const out = [];
    for (let i = Math.round(b.x0 / 2); i < b.x1 / 2; i++) for (let j = Math.round(b.y0 / 2); j < b.y1 / 2; j++) {
        // Un cheveu d'écart : le centre d'un quart ne tombe jamais sur un côté,
        // mais il peut être à la hauteur exacte d'un sommet.
        QUARTS.forEach(([x, y], k) => { if (dansFigure(boucles, 2 * i + x + 0.0011, 2 * j + y + 0.0007)) out.push(`${i},${j},${k}`); });
    }
    return out;
}

/** Deux assemblages dessinent-ils la même figure, à un glissement près ? */
export function memeFigure(a, b) {
    if (a.length !== b.length) return false;
    const cale = (l) => {
        const t = l.map(c => c.split(',').map(Number));
        const i0 = Math.min(...t.map(c => c[0])), j0 = Math.min(...t.map(c => c[1]));
        return new Set(t.map(([i, j, k]) => `${i - i0},${j - j0},${k}`));
    };
    const A = cale(a), B = cale(b);
    return A.size === B.size && [...A].every(c => B.has(c));
}

/** La longueur de tous les bords : le périmètre, que l'aire ne dit pas. */
export const perimetre = (figure) => figure.contours.reduce((s, l) => s + l.reduce((t, [x, y], i) => {
    const [X, Y] = l[(i + 1) % l.length]; return t + Math.hypot(X - x, Y - y);
}, 0), 0);

/**
 * LES FIGURES D'UNE ÉTAPE, de la plus facile à la plus difficile. Dans un même
 * niveau, elles sont mélangées quand on donne un tirage : deux voisins n'ont
 * alors pas la même sous les yeux. Rien de coché vaut tout : une étape ne doit
 * jamais être vide.
 */
export function figuresPour({ familles, niveaux } = {}, rng = null) {
    const F = Array.isArray(familles) && familles.length ? familles : FAMILLES.map(f => f.id);
    const N = NIVEAUX.filter(n => !Array.isArray(niveaux) || !niveaux.length || niveaux.includes(n.id)).map(n => n.rang);
    let l = FIGURES.filter(f => F.includes(f.famille) && N.includes(f.niveau));
    if (!l.length) l = FIGURES.filter(f => F.includes(f.famille));
    if (!l.length) l = FIGURES.slice();
    if (rng) l = rng.shuffle([...l]);
    return [...l].sort((a, b) => a.niveau - b.niveau);
}

// --- Ce que le tangram fait apprendre ----------------------------------------

/**
 * Une question d'aire posée à la fin, tirée des pièces elles-mêmes. Le tangram
 * ne sert à rien si l'on repart sans avoir vu que le carré et le triangle
 * moyen couvrent la même surface.
 */
export const QUESTIONS = [
    {
        id: 'petits-dans-grand',
        texte: 'Combien de PETITS triangles faut-il pour recouvrir exactement un GRAND triangle ?',
        choix: ['2', '3', '4', '8'], reponse: '4',
        explication: 'Le petit triangle vaut 4 et le grand 16 : 16 ÷ 4 = 4. Pose-les l\'un sur l\'autre, tu verras.'
    },
    {
        id: 'carre-et-moyen',
        texte: 'Le CARRÉ et le TRIANGLE MOYEN ont-ils la même aire ?',
        choix: ['Oui, exactement', 'Non, le carré est plus grand', 'Non, le triangle est plus grand'],
        reponse: 'Oui, exactement',
        explication: 'Deux formes différentes, la même surface : 8 chacune, soit un huitième de la figure. '
            + 'C\'est toute la leçon du tangram — l\'aire ne se lit pas à la forme.'
    },
    {
        id: 'fraction-grand',
        texte: 'Quelle fraction de la figure entière un GRAND triangle occupe-t-il ?',
        choix: ['1/4', '1/6', '1/8', '1/16'], reponse: '1/4',
        explication: '16 sur 64, soit un quart. Les deux grands triangles font donc à eux seuls la moitié.'
    },
    {
        id: 'fraction-petit',
        texte: 'Quelle fraction de la figure entière un PETIT triangle occupe-t-il ?',
        choix: ['1/8', '1/12', '1/16', '1/32'], reponse: '1/16',
        explication: '4 sur 64, soit un seizième. Il en faudrait seize pour refaire la figure.'
    },
    {
        id: 'moitie',
        texte: 'Quelles pièces suffisent, à elles deux, à couvrir la MOITIÉ de la figure ?',
        choix: ['Les deux grands triangles', 'Le carré et le parallélogramme',
            'Les deux petits triangles', 'Le carré et le triangle moyen'],
        reponse: 'Les deux grands triangles',
        explication: '16 + 16 = 32, et la figure entière vaut 64. Les cinq autres pièces se partagent l\'autre moitié.'
    },
    {
        id: 'parallelo-miroir',
        texte: 'Quelle est la seule pièce qu\'il faut parfois RETOURNER pour qu\'elle rentre ?',
        choix: ['Le parallélogramme', 'Le carré', 'Le triangle moyen', 'Un grand triangle'],
        reponse: 'Le parallélogramme',
        explication: 'Toutes les autres pièces se superposent à leur image dans un miroir. '
            + 'Pas le parallélogramme : il en existe deux versions, et une seule convient.'
    },
    {
        id: 'aire-petit-un',
        texte: 'Si le petit triangle a une aire de 1 cm², quelle est l\'aire de la figure entière ?',
        choix: ['7 cm²', '8 cm²', '16 cm²', '32 cm²'], reponse: '16 cm²',
        explication: 'Il faut seize petits triangles pour couvrir la figure. Sept, c\'est le nombre de pièces, pas l\'aire.'
    },
    {
        id: 'carre-parallelo',
        texte: 'Quelle fraction de la figure le CARRÉ et le PARALLÉLOGRAMME couvrent-ils à eux deux ?',
        choix: ['1/4', '1/8', '2/7', '1/2'], reponse: '1/4',
        explication: 'Un huitième chacun, donc 1/8 + 1/8 = 2/8 = 1/4. Autant qu\'un seul grand triangle.'
    },
    {
        id: 'carre-en-petits',
        texte: 'Avec quelles pièces peut-on recouvrir exactement le CARRÉ ?',
        choix: ['Les deux petits triangles', 'Le triangle moyen', 'Un grand triangle', 'Le parallélogramme'],
        reponse: 'Les deux petits triangles',
        explication: 'Deux petits triangles accolés par leur grand côté font le carré. Le triangle moyen a la '
            + 'même aire, mais pas la même forme : il dépasserait.'
    }
];

/**
 * LES DEUX QUESTIONS QUI PARLENT DE LA FIGURE QU'ON VIENT DE MONTER. C'est là
 * que l'aire et le périmètre se séparent : sept mêmes pièces, donc toujours la
 * même aire, et un contour qui change à chaque fois.
 */
export function questionsSur(figure) {
    if (!figure || figure.id === 'carre') return [];
    const p = perimetre(figure), c = 32;
    const plus = p > c + 0.01, moins = p < c - 0.01;
    const nom = nomDansLaPhrase(figure);
    return [
        {
            id: 'meme-aire',
            texte: `Compare ${nom} et le grand carré du tangram : lequel a la plus grande AIRE ?`,
            choix: ['Ils ont la même aire', 'Le grand carré', 'La figure montée'],
            reponse: 'Ils ont la même aire',
            explication: 'Ce sont les mêmes sept pièces, sans trou ni chevauchement : l\'aire n\'a pas changé, seule la forme a changé.'
        },
        {
            id: 'perimetre',
            texte: `Compare ${nom} et le grand carré du tangram : lequel a le plus grand PÉRIMÈTRE ?`,
            choix: ['Ils ont le même périmètre', 'Le grand carré', 'La figure montée'],
            reponse: plus ? 'La figure montée' : moins ? 'Le grand carré' : 'Ils ont le même périmètre',
            explication: plus
                ? 'Même aire, mais un contour plus long : il fait plus de détours. L\'aire et le périmètre ne vont pas toujours ensemble.'
                : moins ? 'Même aire, mais un contour plus court : plus une figure se rapproche d\'un disque, plus son contour est court.'
                    : 'Même aire, et ici même longueur de contour.'
        }
    ];
}

/** « Le chat » au milieu d'une phrase : « le chat » ; « La lettre R » garde son R. */
export const nomDansLaPhrase = (figure) => figure.nom[0].toLowerCase() + figure.nom.slice(1);

export const questionDe = (rng, figure = null) => {
    const propres = questionsSur(figure);
    return propres.length && rng.next() < 0.4 ? rng.pick(propres) : rng.pick(QUESTIONS);
};

// PYTHAGORE À LIQUIDE — la simulation, sans DOM.
//
// Rémy, en joignant sa page « pythagore-liquide-v6_1.html » : « tu peux
// l'améliorer et l'intégrer en marche pour Pythagore où on doit remplir les
// deux petits carrés ».
//
// LA DÉMONSTRATION QU'ON FAIT EN CLASSE AVEC UNE MAQUETTE ET DE L'EAU : trois
// réservoirs carrés posés sur les côtés d'un triangle rectangle 3-4-5, reliés
// par deux goulots aux sommets de l'hypoténuse. Le grand carré est plein ; on
// retourne la maquette, et son eau remplit EXACTEMENT les deux petits. Ici,
// c'est l'élève qui tourne la figure, au doigt — et l'aire devient un volume
// qu'on voit couler : 25 carreaux d'eau font 9 + 16.
//
// CE QUI VIENT DE LA PAGE DE RÉMY, et qu'on garde tel quel parce que c'est ce
// qui la fait tenir : le domaine fluide est une union de zones CONVEXES ; une
// goutte n'appartient qu'à une zone et n'est contrainte que par SES parois —
// jamais deux contraintes contradictoires, donc ni explosion ni fuite ; les
// « bouches » sont les arêtes partagées, où la goutte change de zone. Pas de
// canal en A : les deux petits carrés ne communiquent que par le grand.
//
// CE QUI CHANGE, et ce qui a été mesuré (banc sans écran, 60 images par
// seconde, six sous-pas, la figure retournée en une seconde puis tenue) :
//   · les goulots s'élargissent, demi-largeur 3,2 → 4,5, et la pesanteur monte,
//     150 → 250 : retournée sur sa bonne pente, la figure a fini de couler en
//     9 s au lieu de 28 s. Une marche où l'on attend une demi-minute par
//     question n'est plus une marche ;
//   · et les petits carrés se remplissent aussi juste qu'avant : 904 et
//     1 596 gouttes pour 900 et 1 600 (889 et 1 610 avec la page de Rémy) ;
//   · moins de gouttes plus grosses (1 600) va plus vite à calculer, mais un
//     film d'eau reste collé au fond du grand carré (20 gouttes) : on garde
//     les 2 500 de la page, une goutte par unité d'aire ;
//   · les gouttes se tassent moins (`RAIDEUR`) : sans cela, le carré le plus
//     profond avalait le trop-plein, et l'autre restait à 94 % le grand vide.
//
// CE QUI RESTE VRAI DE LA PHYSIQUE, et que l'élève rencontre : retournée
// penchée du mauvais côté et tenue ainsi, la figure remplit un petit carré
// avant l'autre, et l'eau du goulot reste au-dessus du plein. Il faut alors
// pencher vers celui qui manque — c'est ce que dit l'indice (`indiceEau`).
//
// LA GÉOMÉTRIE, POUR TOUT ANGLE EN A (remarque 156). Les deux côtés de l'angle
// en A restent 3 et 4, à l'échelle 10 : 30 et 40. L'angle droit donne le
// triangle 3-4-5 de la page ; un autre angle donne le triangle du PARI, où le
// grand carré contient plus, ou moins, que les deux petits.

const CA = 30, CB = 40;
/**
 * La demi-largeur des goulots — voir l'en-tête. 4,5 POUR LA VITESSE (remarque
 * 154), puis 4 pour l'œil — remarque 159, Rémy : « fais des ouvertures un tout
 * petit peu plus petites ». Remesuré sur les deux bancs (`tools/bancLiquide.mjs`,
 * `tools/bancPari.mjs`) : voir la remarque 159.
 */
export const GOULOT = 4;

/**
 * LES ANGLES DU PARI : ceux où le carré du troisième côté tombe sur un nombre
 * ENTIER de carreaux, pour que l'élève compte ce qui manque ou ce qui reste.
 * BC² = 3² + 4² − 2 × 3 × 4 × cos Â = 25 − 24 cos Â.
 *
 * LE CARRÉ PLEIN AU DÉPART EST TOUJOURS LE PLUS GRAND — remarque 159. Rémy :
 * « un truc important c'est toujours le plus grand carré qui doit être plein
 * en premier ! ». À 60°, le carré de BC ne comptait que 13 carreaux, moins
 * que celui de AC (16) : l'eau partait d'un carré moyen. Il faut BC² > 16,
 * donc cos Â < 3/8 : l'angle aigu le plus fermé est 70,5° (17 carreaux).
 * cos Â vaut donc ⅓, ¼, 0, −⅓ ou −½ : 17, 19, 25, 33 et 37 carreaux — il en
 * manquera 8 ou 6, il en restera 8 ou 12. Les angles en degrés — 70,5,
 * 75,5, 90, 109,5 et 120 — sont ce qu'on écrit sous la figure, au dixième.
 */
export const ANGLES_PARI = [1 / 3, 1 / 4, -1 / 3, -0.5].map(c => Math.acos(c) * 180 / Math.PI);

const cacheGeo = new Map();

/**
 * LA FIGURE D'UN ANGLE EN A, en degrés : les sommets, les trois carrés, les
 * cinq zones convexes, les parois, le contour du triangle, le centre de la
 * rotation, et les deux poses (plein, retourné).
 */
export function geometrieLiquide(angle = 90) {
    const cle = Math.round(Number(angle) * 1e6) / 1e6;
    if (cacheGeo.has(cle)) return cacheGeo.get(cle);
    const g = GOULOT;
    const al = cle * Math.PI / 180;
    const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
    const A = [0, 0], B = [CB, 0];
    const uAC = [Math.cos(al), Math.sin(al)];
    const C = [CA * uAC[0], CA * uAC[1]];
    const uAB = [1, 0];
    // Les normales EXTÉRIEURES, chacune du côté opposé au troisième sommet.
    const dehors = (u, P, R) => {
        let n = [-u[1], u[0]];
        if ((R[0] - P[0]) * n[0] + (R[1] - P[1]) * n[1] > 0) n = [-n[0], -n[1]];
        return n;
    };
    const nAB = dehors(uAB, A, C), nAC = dehors(uAC, A, B);
    const Lc = Math.hypot(C[0] - B[0], C[1] - B[1]);
    const uBC = [(C[0] - B[0]) / Lc, (C[1] - B[1]) / Lc];
    const nBC = dehors(uBC, B, A);
    const Bh = add(B, nBC, Lc), Ch = add(C, nBC, Lc);

    const CARRES = {
        a: { cote: 3, coins: [A, C, add(C, nAC, CA), add(A, nAC, CA)] },
        b: { cote: 4, coins: [A, add(A, nAB, CB), add(B, nAB, CB), B] },
        c: { cote: Lc / 10, coins: [B, Bh, Ch, C] }
    };
    // Les points des goulots : aux deux bouts de l'hypoténuse, sur les côtés
    // et sur les normales, à la demi-largeur `GOULOT`.
    const bAB = add(B, uAB, -g), bN = add(B, nAB, g), bn = add(B, nBC, g), bg = add(B, uBC, g);
    const cAC = add(C, uAC, -g), cN = add(C, nAC, g), cn = add(C, nBC, g), cu = add(C, uBC, -g);
    // `e` : arête par arête, une paroi (« p ») ou la bouche vers quelle zone.
    const BRUTES = [
        { nom: 'a', v: [A, cAC, cN, add(C, nAC, CA), add(A, nAC, CA)], e: ['p', 4, 'p', 'p', 'p'] },
        { nom: 'b', v: [A, add(A, nAB, CB), add(B, nAB, CB), bN, bAB], e: ['p', 'p', 'p', 3, 'p'] },
        { nom: 'c', v: [bn, Bh, Ch, cn, cu, bg], e: ['p', 'p', 'p', 4, 'p', 3] },
        { nom: 'goulot B', v: [bN, bn, bg, bAB], e: ['p', 2, 'p', 1] },
        { nom: 'goulot C', v: [cAC, cu, cn, cN], e: ['p', 2, 'p', 0] }
    ];
    const ZONES = BRUTES.map(z0 => zoneConvexe(z0));
    const TOUS = [...CARRES.a.coins, ...CARRES.b.coins, ...CARRES.c.coins];
    const CENTRE = TOUS.reduce((s, p) => [s[0] + p[0], s[1] + p[1]], [0, 0]).map(v => v / TOUS.length);
    const RAYON = Math.max(...TOUS.map(p => Math.hypot(p[0] - CENTRE[0], p[1] - CENTRE[1])));
    const THETA_PLEIN = Math.PI + Math.atan2(nBC[0], nBC[1]);
    const bc2 = Math.round(Lc * Lc / 100 * 1e6) / 1e6;
    const geo = {
        angle: cle,
        // « aigu », « droit » ou « obtus » : ce que l'eau va montrer.
        cas: Math.abs(bc2 - 25) < 1e-6 ? 'droit' : bc2 < 25 ? 'aigu' : 'obtus',
        SOMMETS: { A, B, C }, CARRES, ZONES,
        PAROIS: ZONES.flatMap(z => z.parois),
        TRIANGLE: [A, bAB, bg, cu, cAC],
        CENTRE, RAYON, THETA_PLEIN,
        THETA_VIDE: THETA_PLEIN + Math.PI + INCLIN,
        AIRE: { a: CA * CA, b: CB * CB, c: Lc * Lc },
        // La base du grand carré, d'où l'on empile ses gouttes.
        BASE: { B, uBC, nBC, Lc },
        // Les carreaux de chaque carré : 9, 16, et BC² (13, 17, 25, 33 ou 37).
        CARREAUX: { a: 9, b: 16, c: Math.round(bc2) }
    };
    cacheGeo.set(cle, geo);
    return geo;
}

/**
 * UNE ZONE, ORIENTÉE dans le sens antihoraire, et CONVEXE — sans quoi une
 * goutte pourrait sortir par un angle rentrant. Le triangle obtus pince les
 * goulots ; on jette plutôt que de laisser fuir.
 */
function zoneConvexe(z0) {
    let v = z0.v, e = z0.e;
    const n = v.length;
    let aire2 = 0;
    for (let i = 0; i < n; i++) {
        const p = v[i], q = v[(i + 1) % n];
        aire2 += p[0] * q[1] - q[0] * p[1];
    }
    if (aire2 < 0) {
        // À rebours : l'arête j du polygone retourné est l'arête n − 2 − j.
        v = [...v].reverse();
        e = v.map((_, j) => z0.e[(2 * n - 2 - j) % n]);
    }
    for (let i = 0; i < n; i++) {
        const p = v[i], q = v[(i + 1) % n], r = v[(i + 2) % n];
        const croix = (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]);
        if (croix < -1e-9) throw new Error(`${z0.nom} n'est pas convexe`);
    }
    const ax = new Float64Array(n), ay = new Float64Array(n);
    const nx = new Float64Array(n), ny = new Float64Array(n);
    const mur = new Uint8Array(n);
    const bouche = new Int8Array(n).fill(-1);   // la zone de l'autre côté, ou -1
    const parois = [];
    for (let i = 0; i < n; i++) {
        const p = v[i], q = v[(i + 1) % n];
        const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
        ax[i] = p[0]; ay[i] = p[1];
        nx[i] = -dy / L; ny[i] = dx / L;      // antihoraire : la normale gauche rentre
        mur[i] = e[i] === 'p' ? 1 : 0;
        if (!mur[i]) bouche[i] = e[i];
        if (mur[i]) parois.push([p, q]);
    }
    return {
        nom: z0.nom, v, ax, ay, nx, ny, mur, bouche, parois,
        vois: e.filter(x => x !== 'p'),
        cx: v.reduce((s, p) => s + p[0], 0) / n,
        cy: v.reduce((s, p) => s + p[1], 0) / n
    };
}

/**
 * LE DEMI-TOUR PENCHÉ DE 9°. Retourné bien à plat, le fond du grand carré est
 * horizontal et le dernier film d'eau n'a aucune pente vers les goulots, qui
 * sont aux deux bouts (page de Rémy). Mesuré, la figure retournée en une
 * seconde puis tenue 25 s : penchée de 9° de ce côté, tout descend en 8,8 s
 * (904 et 1 596 gouttes) ; à plat, 49 gouttes restent en haut ; de 9° de
 * l'autre côté, 352 ; de 25° d'un côté ou de l'autre, le premier petit carré
 * se remplit, l'eau reste dans son goulot, et l'autre n'en reçoit que la
 * moitié. C'est ce que l'élève cherche du doigt — et la figure lâchée à
 * l'envers se pose d'elle-même sur cette pente, une fois (vue).
 */
export const INCLIN = -9 * Math.PI / 180;

// LE TRIANGLE RECTANGLE, celui de la marche 0 : ses noms d'avant restent.
const DROIT = geometrieLiquide(90);
/** Les sommets du triangle, dans le repère de la simulation (y vers le haut). */
export const SOMMETS = DROIT.SOMMETS;
/**
 * LES TROIS CARRÉS, pour le dessin : quatre coins, et le nombre de carreaux par
 * côté — la grille qu'on trace dedans fait voir 9, 16 et 25.
 */
export const CARRES = DROIT.CARRES;
/** Les cinq zones convexes, orientées dans le sens antihoraire. */
export const ZONES = DROIT.ZONES;
/** Les murs de toutes les zones, pour le dessin. */
export const PAROIS = DROIT.PAROIS;
/** Le contour du triangle, goulots compris. */
export const TRIANGLE = DROIT.TRIANGLE;
/** Le centre de la figure, autour duquel on la tourne, et son rayon. */
export const CENTRE = DROIT.CENTRE;
export const RAYON = DROIT.RAYON;
/**
 * L'ANGLE OÙ LE GRAND CARRÉ EST EN BAS, plein : la pesanteur suit la normale
 * de l'hypoténuse. À un demi-tour près, ce sont les petits qui sont en bas.
 */
export const THETA_PLEIN = DROIT.THETA_PLEIN;
export const THETA_VIDE = DROIT.THETA_VIDE;

/**
 * CE QU'ON DEMANDE : les deux petits pleins à 96 %, le grand vide à 1 % près.
 *
 * Avec la bouche qui se ferme (`PLAFOND`), un petit carré ne prend jamais
 * plus que sa part : 900 et 1 600 gouttes. Ce qui dépasse attend dans son
 * goulot — et compte pour lui, puisque c'est vers lui qu'il coule. Le pire
 * mesuré, sur seize gestes : 30 gouttes dans le goulot du carré moyen, plein,
 * et le petit à 870 (96,7 %), le grand vide. 96 % fait donc de « le grand
 * carré est vide » et « c'est réussi » une seule et même chose : l'élève qui
 * a tout versé n'est jamais devant une figure finie qu'on lui dirait
 * inachevée (c'est ce qui arrivait à 97 %, deux fois sur seize).
 */
export const SEUIL_PLEIN = 0.96;
export const RESTE_VIDE = 0.01;

/**
 * LA POUSSÉE ENTRE DEUX GOUTTES QUI SE CHEVAUCHENT, un peu renforcée.
 *
 * L'eau de la simulation se TASSE : dans le carré le plus profond, celui de
 * 4, le poids de quarante couches serre les gouttes, et il en avale jusqu'à
 * 1 667 pour 1 600 de place. Ce qu'il prend en trop manque à l'autre, qui
 * reste à 94 % pendant que le grand carré est vide — l'élève a bien tout
 * versé, et la figure lui dit le contraire de Pythagore. Mesuré, la figure
 * penchée de 30° du mauvais côté et tenue :
 *   · poussée × 1    : 1 667 gouttes dans le carré de 4 ;
 *   · deux passes    : 1 633, mais deux fois plus long (6,3 ms par image) ;
 *   · poussée × 1,2  : 1 608, AU MÊME PRIX qu'une passe (3,3 ms) ;
 *   · poussée × 1,3 et au-delà : les gouttes se coincent dans les goulots, et
 *     plus de 300 restent en haut (× 1,4, aucun des six gestes ne remplit).
 */
export const RAIDEUR = 1.2;

/**
 * DES GOUTTES UN PEU PLUS PETITES (2 % de rayon) : plus raides, les gouttes
 * de la page ne tenaient plus dans le grand carré au repos, et 50 montaient
 * dans les petits avant qu'on ait touché la figure. À 0,98, il en monte 7 —
 * trois et quatre gouttes, invisibles ; à 0,96, une seule, mais chaque petit
 * carré a alors trop de place, et le premier servi en prend trop.
 */
export const TAILLE = 0.98;

/**
 * L'EAU NE SE TASSE PAS : un petit carré qui a sa part (900 ou 1 600 gouttes)
 * ferme sa bouche, et le surplus attend dans le goulot. Sans cela, mesuré sur
 * seize gestes d'élève, le carré servi le premier — celui de 4 quand on tourne
 * lentement — avalait jusqu'à 1 727 gouttes, et l'autre restait à 77 % pendant
 * que le grand carré était vide : tout était versé, et la figure disait le
 * contraire de Pythagore. Avec la bouche qui se ferme, et `SEUIL_PLEIN` :
 * dix gestes sur seize remplissent seuls, les six autres en suivant l'indice
 * (« penche du côté de… »).
 */
export const PLAFOND = true;

/** Un générateur pseudo-aléatoire à graine : la même eau à chaque essai. */
function hasard(graine) {
    let s = (graine >>> 0) || 7;
    return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff - 0.5; };
}

/**
 * UN BASSIN : 2 500 gouttes empilées dans le grand carré, et ce qu'il faut
 * pour les faire couler.
 *
 * @param {Object} [o]
 * @param {number} [o.angle=90]      l'angle en A, en degrés (`geometrieLiquide`)
 * @param {number} [o.gouttes=2500]  TOUJOURS 2 500, quel que soit le grand carré :
 *   la dépense ne change pas d'un triangle à l'autre ; ce sont les gouttes
 *   qui grossissent ou rapetissent (une goutte vaut BC² / 2 500 carreaux)
 * @param {number} [o.graine=7]
 */
export function creerBassin({ angle = 90, gouttes = 2500, graine = 7, raideur = RAIDEUR, taille = TAILLE, plafond = PLAFOND } = {}) {
    const geo = geometrieLiquide(angle);
    const { ZONES, AIRE } = geo;
    const { B, uBC, nBC, Lc } = geo.BASE;
    const N = Math.max(50, Math.round(gouttes));
    // Le rayon qui remplit exactement le grand carré en empilement hexagonal.
    const R = 0.537 * taille * Math.sqrt(AIRE.c / N);
    const D = 2 * R, D2 = D * D, G = 250, VMAX = 90;
    const px = new Float32Array(N), py = new Float32Array(N);
    const vx = new Float32Array(N), vy = new Float32Array(N);
    const ox = new Float32Array(N), oy = new Float32Array(N);
    const zone = new Uint8Array(N);

    const rnd = hasard(graine);
    const D0 = D * 0.97, pasRang = D0 * Math.sqrt(3) / 2;
    let k = 0, rang = 0;
    for (let t = D0 * 0.55; t < Lc && k < N; t += pasRang, rang++) {
        const dec = (rang % 2) ? D0 / 2 : 0;
        for (let s = D0 * 0.55 + dec; s < Lc && k < N; s += D0) {
            const ss = s + rnd() * 0.03, tt = t + rnd() * 0.03;
            px[k] = B[0] + uBC[0] * ss + nBC[0] * tt;
            py[k] = B[1] + uBC[1] * ss + nBC[1] * tt;
            zone[k] = 2; k++;
        }
    }
    // Ce qui n'a pas trouvé de place dans l'empilement (jamais avec 2 500).
    const milieu = [B[0] + (uBC[0] + nBC[0]) * Lc / 2, B[1] + (uBC[1] + nBC[1]) * Lc / 2];
    for (; k < N; k++) { px[k] = milieu[0] + rnd(); py[k] = milieu[1] + rnd(); zone[k] = 2; }

    // La grille des voisins : chaque goutte ne regarde que les neuf cases
    // autour de la sienne.
    const coins = ZONES.flatMap(z => z.v);
    const CELL = D + 0.05;
    const XMIN = Math.min(...coins.map(p => p[0])) - 6, YMIN = Math.min(...coins.map(p => p[1])) - 6;
    const LARG = Math.ceil((Math.max(...coins.map(p => p[0])) + 6 - XMIN) / CELL);
    const HAUT = Math.ceil((Math.max(...coins.map(p => p[1])) + 6 - YMIN) / CELL);
    const NC = LARG * HAUT;
    const compte = new Int32Array(NC + 1), debut = new Int32Array(NC + 1);
    const ordre = new Int32Array(N), cellDe = new Int32Array(N);

    const dans = (z, x, y) => {
        for (let i = 0; i < z.nx.length; i++) {
            if ((x - z.ax[i]) * z.nx[i] + (y - z.ay[i]) * z.ny[i] < -0.02) return false;
        }
        return true;
    };

    function grille() {
        compte.fill(0);
        for (let i = 0; i < N; i++) {
            let cx = ((px[i] - XMIN) / CELL) | 0, cy = ((py[i] - YMIN) / CELL) | 0;
            if (cx < 0) cx = 0; else if (cx >= LARG) cx = LARG - 1;
            if (cy < 0) cy = 0; else if (cy >= HAUT) cy = HAUT - 1;
            const c = cy * LARG + cx; cellDe[i] = c; compte[c]++;
        }
        let s = 0;
        for (let c = 0; c < NC; c++) { debut[c] = s; s += compte[c]; }
        debut[NC] = s;
        compte.fill(0);
        for (let i = 0; i < N; i++) { const c = cellDe[i]; ordre[debut[c] + compte[c]++] = i; }
    }

    // L'EAU NE SE TASSE PAS : un petit carré plein FERME SA BOUCHE. Voir
    // `PLAFOND`. `dedans` tient le compte de chaque zone, goutte à goutte.
    const place = [Math.round(N * AIRE.a / AIRE.c), Math.round(N * AIRE.b / AIRE.c), N, N, N];
    const dedans = new Int32Array(ZONES.length);
    for (let i = 0; i < N; i++) dedans[zone[i]]++;
    const ferme = (v) => plafond && v >= 0 && dedans[v] >= place[v];

    function contraindre(i) {
        let kz = zone[i];
        if (!dans(ZONES[kz], px[i], py[i])) {
            for (const v of ZONES[kz].vois) {
                if (dans(ZONES[v], px[i], py[i])) {
                    if (ferme(v)) break;      // plein : la goutte reste dans son goulot
                    dedans[kz]--; dedans[v]++;
                    zone[i] = kz = v;
                    break;
                }
            }
        }
        const z = ZONES[kz];
        for (let e = 0; e < z.nx.length; e++) {
            if (!z.mur[e] && !ferme(z.bouche[e])) continue;
            const s = (px[i] - z.ax[e]) * z.nx[e] + (py[i] - z.ay[e]) * z.ny[e];
            if (s < R) { const c = R - s; px[i] += z.nx[e] * c; py[i] += z.ny[e] * c; }
        }
    }

    /**
     * UN SOUS-PAS de durée `h`, la figure tournée de `theta`. Six par image :
     * c'est le découpage du temps, bien plus que le nombre d'itérations, qui
     * empêche un empilement de quarante couches de « pomper » et d'éjecter
     * des gouttes par les goulots (page de Rémy).
     */
    function pas(theta, h) {
        const gx = -G * Math.sin(theta), gy = -G * Math.cos(theta);
        for (let i = 0; i < N; i++) {
            vx[i] += gx * h; vy[i] += gy * h;
            const v2 = vx[i] * vx[i] + vy[i] * vy[i];
            if (v2 > VMAX * VMAX) { const f = VMAX / Math.sqrt(v2); vx[i] *= f; vy[i] *= f; }
            ox[i] = px[i]; oy[i] = py[i];
            px[i] += vx[i] * h; py[i] += vy[i] * h;
        }
        grille();
        for (let i = 0; i < N; i++) {
            const c0 = cellDe[i], cy0 = (c0 / LARG) | 0, cx0 = c0 - cy0 * LARG;
            for (let dy = -1; dy <= 1; dy++) {
                const cy = cy0 + dy; if (cy < 0 || cy >= HAUT) continue;
                for (let dx = -1; dx <= 1; dx++) {
                    const cx = cx0 + dx; if (cx < 0 || cx >= LARG) continue;
                    const c = cy * LARG + cx, fin = debut[c + 1];
                    for (let q = debut[c]; q < fin; q++) {
                        const j = ordre[q]; if (j <= i) continue;
                        let ex = px[j] - px[i], ey = py[j] - py[i];
                        const d2 = ex * ex + ey * ey;
                        if (d2 > 0 && d2 < D2) {
                            const d = Math.sqrt(d2), f = 0.5 * raideur * (D - d) / d;
                            ex *= f; ey *= f;
                            px[i] -= ex; py[i] -= ey; px[j] += ex; py[j] += ey;
                        }
                    }
                }
            }
        }
        for (let i = 0; i < N; i++) contraindre(i);
        const inv = 1 / h;
        for (let i = 0; i < N; i++) {
            vx[i] = (px[i] - ox[i]) * inv * 0.995;
            vy[i] = (py[i] - oy[i]) * inv * 0.995;
        }
    }

    /**
     * LES GOUTTES DE CHAQUE CARRÉ. Une goutte dans un goulot appartient au
     * carré vers lequel elle coule : celui des deux voisins qui est le plus
     * bas sous la pesanteur du moment (page de Rémy).
     */
    function compter(theta) {
        const par = [0, 0, 0, 0, 0];
        for (let i = 0; i < N; i++) par[zone[i]]++;
        const gdx = -Math.sin(theta), gdy = -Math.cos(theta);
        for (let kz = 3; kz < ZONES.length; kz++) {
            if (!par[kz]) continue;
            let vers = -1, plusBas = -Infinity;
            for (const v of ZONES[kz].vois) {
                const prof = ZONES[v].cx * gdx + ZONES[v].cy * gdy;
                if (prof > plusBas) { plusBas = prof; vers = v; }
            }
            par[vers] += par[kz]; par[kz] = 0;
        }
        return { a: par[0], b: par[1], c: par[2] };
    }

    /** La part de chaque carré qui est pleine, de 0 à 1 (un peu plus : l'eau se tasse). */
    function remplissage(theta) {
        const n = compter(theta), parGoutte = AIRE.c / N;
        return { a: n.a * parGoutte / AIRE.a, b: n.b * parGoutte / AIRE.b, c: n.c * parGoutte / AIRE.c };
    }

    return { N, R, geo, px, py, zone, pas, compter, remplissage };
}

/** Les deux petits sont pleins et le grand est vide : la question est faite. */
export const estRempli = (r) => !!r && r.a >= SEUIL_PLEIN && r.b >= SEUIL_PLEIN && r.c <= RESTE_VIDE;

/**
 * LES CARREAUX D'EAU DE CHAQUE CARRÉ, comme on les compte : « 6 sur 9 ».
 *
 * Un petit carré plein au sens de `SEUIL_PLEIN` se dit plein — « 16 sur 16 »,
 * et non « 15 sur 16 » à côté d'un message qui annonce qu'il l'est —, et le
 * grand vide au sens de `RESTE_VIDE` se dit « 0 sur 25 ». L'écran et le
 * verdict parlent du même seuil.
 */
export function carreaux(r, geo = DROIT) {
    const out = {};
    for (const k of ['a', 'b']) {
        const max = geo.CARREAUX[k], f = r ? r[k] : 0;
        if (f >= SEUIL_PLEIN) { out[k] = max; continue; }
        // Hors du seuil, jamais le compte rond : « 9 sur 9 » n'appartient
        // qu'au carré plein.
        out[k] = Math.max(0, Math.min(max - 1, Math.round(f * max)));
    }
    // LE GRAND AFFICHE CE QUE LES PETITS N'ONT PAS PRIS : les trois comptes
    // font toujours le total — l'eau ne se perd pas, et l'écran le montre.
    // Remarque 156 : compté à part, le grand carré du pari disait « 7 sur 33 »
    // sous une note « il reste 8 carreaux » — l'eau d'un goulot comptait pour
    // le petit carré au-dessus duquel elle attend. Vide, il dit 0 ; pas vide,
    // jamais 0.
    const total = geo.CARREAUX.c, fc = r ? r.c : total;
    out.c = fc <= RESTE_VIDE ? 0 : Math.max(1, Math.min(total, total - out.a - out.b));
    // LE GRAND EST VIDE : TOUTE SON EAU EST DANS LES PETITS, et leurs deux
    // comptes font le sien — remarque 159. Arrondis chacun de son côté, ils
    // perdaient un carreau : « 6 » et « 12 » sous un grand carré de 19, au
    // banc du pari à 75,5° ; l'élève lisait qu'il en manque 7, la note disait
    // 6. L'écart va au compte le plus arrondi vers le bas — jamais jusqu'au
    // compte rond d'un carré qui n'est pas plein.
    if (out.c === 0 && r) {
        let ecart = total - out.a - out.b;
        const reste = (k) => r[k] * geo.CARREAUX[k] - out[k];
        const ordre = ['a', 'b'].sort((x, y) => (ecart > 0 ? reste(y) - reste(x) : reste(x) - reste(y)));
        for (const k of ordre) {
            if (!ecart) break;
            const plafond = r[k] >= SEUIL_PLEIN ? geo.CARREAUX[k] : geo.CARREAUX[k] - 1;
            const pas = Math.max(-out[k], Math.min(plafond - out[k], ecart));
            out[k] += pas;
            ecart -= pas;
        }
    }
    return out;
}

/**
 * L'EAU A FINI DE DIRE CE QU'ELLE AVAIT À DIRE — remarque 156, le pari.
 *   · triangle rectangle : les deux petits pleins, le grand vide (`estRempli`) ;
 *   · angle obtus : les deux petits pleins — il RESTE de l'eau dans le grand ;
 *   · angle aigu : le grand vide — il en MANQUE dans les petits.
 */
export function finDeVerse(r, geo = DROIT) {
    if (!r) return false;
    if (geo.cas === 'obtus') return r.a >= SEUIL_PLEIN && r.b >= SEUIL_PLEIN;
    if (geo.cas === 'aigu') return r.c <= RESTE_VIDE;
    return estRempli(r);
}

/**
 * DEUX QUESTIONS DU PARI : un angle droit et un autre, dans un ordre au hasard.
 * Rémy : « une question sur deux avec un triangle non rectangle » — tirées une
 * à une, trois questions droites de suite arrivent ; par paires, jamais plus
 * de deux. `rng` : un tirage à graine (`makeRng`).
 */
export function paireDePari(rng) {
    const autre = rng.pick(ANGLES_PARI);
    return rng.bool(0.5) ? [90, autre] : [autre, 90];
}

/** Ce que l'eau va montrer : « pile », « manque » ou « reste ». La réponse du pari. */
export const issueDuPari = (geo) => (geo.cas === 'droit' ? 'pile' : geo.cas === 'aigu' ? 'manque' : 'reste');

/**
 * LES NOMS DES CÔTÉS POUR UN TRIANGLE DE L'EXERCICE : le sommet de l'angle
 * droit et les deux autres. Le petit carré « a » est sur le côté de 3, le
 * « b » sur celui de 4, le grand sur l'hypoténuse.
 *
 * @param {string[]} sommets  trois lettres
 * @param {number} angleDroit l'indice de la lettre de l'angle droit
 */
export function nomsLiquide(sommets, angleDroit) {
    const droit = sommets[angleDroit];
    const autres = sommets.filter((_, i) => i !== angleDroit);
    const [lB, lC] = autres;                       // B au bout du 4, C au bout du 3
    const cote = (x, y) => [x, y].sort().join('');
    return {
        lettres: { A: droit, B: lB, C: lC },
        a: cote(droit, lC), b: cote(droit, lB), c: cote(lB, lC)
    };
}

/**
 * CE QU'ON DIT À L'ÉLÈVE QUI CHERCHE, selon l'eau — jamais la réponse.
 * `c` : les carreaux de chaque carré (`carreaux`) ; `noms` : leurs côtés
 * (`nomsLiquide`).
 *
 * Le remède a été essayé sans écran, sur les gestes qui ne remplissent pas
 * seuls : PENCHER VERS LE CARRÉ QUI MANQUE d'eau remplit, en 13 à 15 s depuis
 * le début (six gestes sur six). Il n'y a pas de « trop d'eau d'un côté » à
 * dire : un carré ne prend jamais plus que sa part (`PLAFOND`).
 */
export function indiceEau(c, noms, geo = DROIT) {
    const pleinA = c.a >= 9, pleinB = c.b >= 16;
    if (c.c >= 0.8 * geo.CARREAUX.c) return 'Retourne la figure : le grand carré doit passer au-dessus des deux petits.';
    if (pleinA !== pleinB) {
        const plein = pleinA ? noms.a : noms.b, vers = pleinA ? noms.b : noms.a;
        return `Le carré de [${plein}] est plein : penche la figure du côté du carré de [${vers}], `
            + 'pour que le reste de l\'eau y descende.';
    }
    if (!pleinA) {
        // Ni l'un ni l'autre : vers celui qui manque le plus, à sa taille.
        const vers = c.a / 9 <= c.b / 16 ? noms.a : noms.b;
        return `Penche la figure du côté du carré de [${vers}], pour que l'eau y descende.`;
    }
    return 'Berce la figure doucement, d\'un côté puis de l\'autre : le dernier filet d\'eau '
        + 'trouve son chemin vers les goulots.';
}

/**
 * LE CORPS D'EAU D'UN CARRÉ, tel qu'on le dessine : la part du polygone qui
 * est SOUS une ligne horizontale, à la hauteur où son aire vaut `f` fois
 * celle du polygone. Les coordonnées sont celles de l'écran (y vers le bas :
 * l'eau est du côté des grands y).
 *
 * Remarque 155. Rémy, devant la marche finie : « c'est bizarre non ? ». Le
 * carré disait « 16 sur 16 ✓ » et son coin du haut restait vide : les gouttes
 * sont des disques, un peu plus petits que la place qu'ils représentent
 * (`TAILLE`), et 1 600 gouttes ne couvrent que 96 % du carré. Mesuré sur la
 * toile, réussie, au téléphone : 2 245 à 2 661 pixels de coins vides dans les
 * carrés déclarés pleins, pour 53 000 pixels d'eau. On dessine donc l'eau que
 * le compte dit — son volume, mis à niveau par la pesanteur —, et les gouttes
 * par-dessus, qui montrent qu'elle coule.
 *
 * @param {Array<[number, number]>} poly  les coins, dans l'ordre
 * @param {number} f  de 0 (vide) à 1 (plein) ; au-delà, plein
 * @returns {Array<[number, number]>|null}  null quand il n'y a rien à dessiner
 */
export function corpsDEau(poly, f) {
    if (!(f > 0.002) || !poly || poly.length < 3) return null;
    if (f >= 0.999) return poly.map(p => [p[0], p[1]]);
    const aire = (q) => Math.abs(q.reduce((s, p, i) => {
        const r = q[(i + 1) % q.length];
        return s + p[0] * r[1] - r[0] * p[1];
    }, 0)) / 2;
    // Sutherland-Hodgman contre le demi-plan y ≥ L.
    const sous = (L) => {
        const out = [];
        for (let i = 0; i < poly.length; i++) {
            const p = poly[i], q = poly[(i + 1) % poly.length];
            const pin = p[1] >= L, qin = q[1] >= L;
            if (pin) out.push(p);
            if (pin !== qin) {
                const t = (L - p[1]) / (q[1] - p[1]);
                out.push([p[0] + (q[0] - p[0]) * t, L]);
            }
        }
        return out;
    };
    const total = aire(poly), voulu = f * total;
    let haut = Math.min(...poly.map(p => p[1])), bas = Math.max(...poly.map(p => p[1]));
    for (let i = 0; i < 40; i++) {
        const L = (haut + bas) / 2;
        if (aire(sous(L)) > voulu) haut = L; else bas = L;
    }
    const corps = sous((haut + bas) / 2);
    return corps.length >= 3 ? corps : null;
}

/**
 * LE NIVEAU QU'ON DESSINE, sur le même seuil que le compte et le verdict : un
 * petit carré compté plein (`SEUIL_PLEIN`) se dessine plein jusqu'au bord, le
 * grand compté vide (`RESTE_VIDE`) se dessine vide. Entre les deux, le niveau
 * monte avec le compte, sans saut — une mise à l'échelle, pas un arrondi.
 * Mesuré (remarque 155) : dessiné au compte brut, un carré réussi à 96 ou
 * 97 % gardait un liseré vide en haut (0,6 à 0,8 % de sa surface) sous un
 * compteur « 16 sur 16 ✓ ».
 *
 * @param {'a'|'b'|'c'} k
 * @param {number} f  la part comptée (`remplissage`)
 */
export function niveauAffiche(k, f) {
    const x = Number(f) || 0;
    if (k === 'c') return Math.max(0, Math.min(1, (x - RESTE_VIDE) / (1 - RESTE_VIDE)));
    return Math.max(0, Math.min(1, x / SEUIL_PLEIN));
}

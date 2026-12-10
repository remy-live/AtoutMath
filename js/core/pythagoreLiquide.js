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
// La géométrie est fixée au triangle 3-4-5, à l'échelle 10 : 30, 40, 50.

const CA = 30, CB = 40;
/** La demi-largeur des goulots — voir l'en-tête. */
export const GOULOT = 4.5;
const g = GOULOT;

const A = [0, 0], B = [CB, 0], C = [0, CA];
const uBC = [-0.8, 0.6], nBC = [0.6, 0.8];    // direction B→C, normale extérieure
const bg = [CB + uBC[0] * g, uBC[1] * g], bn = [CB + nBC[0] * g, nBC[1] * g];
const cu = [-uBC[0] * g, CA - uBC[1] * g], cn = [nBC[0] * g, CA + nBC[1] * g];
const Bh = [CB + nBC[0] * 50, nBC[1] * 50];          // (70, 40)
const Ch = [nBC[0] * 50, CA + nBC[1] * 50];          // (30, 70)

/** Les sommets du triangle, dans le repère de la simulation (y vers le haut). */
export const SOMMETS = { A, B, C };

/**
 * LES TROIS CARRÉS, pour le dessin : quatre coins, et le nombre de carreaux par
 * côté — la grille qu'on trace dedans fait voir 9, 16 et 25.
 */
export const CARRES = {
    a: { cote: 3, coins: [A, C, [-CA, CA], [-CA, 0]] },
    b: { cote: 4, coins: [A, [0, -CB], [CB, -CB], B] },
    c: { cote: 5, coins: [B, Bh, Ch, C] }
};

/**
 * LES CINQ ZONES CONVEXES, orientées dans le sens antihoraire. `e` dit, arête
 * par arête, si c'est une paroi (« p ») ou la bouche vers quelle zone.
 */
const BRUTES = [
    { nom: 'a', v: [[0, 0], [0, CA - g], [-g, CA], [-CA, CA], [-CA, 0]], e: ['p', 4, 'p', 'p', 'p'] },
    { nom: 'b', v: [[0, 0], [0, -CB], [CB, -CB], [CB, -g], [CB - g, 0]], e: ['p', 'p', 'p', 3, 'p'] },
    { nom: 'c', v: [bn, Bh, Ch, cn, cu, bg], e: ['p', 'p', 'p', 4, 'p', 3] },
    { nom: 'goulot B', v: [[CB, -g], bn, bg, [CB - g, 0]], e: ['p', 2, 'p', 1] },
    { nom: 'goulot C', v: [[0, CA - g], cu, cn, [-g, CA]], e: ['p', 2, 'p', 0] }
];

export const ZONES = BRUTES.map(z => {
    const n = z.v.length;
    let aire2 = 0;
    for (let i = 0; i < n; i++) {
        const p = z.v[i], q = z.v[(i + 1) % n];
        aire2 += p[0] * q[1] - q[0] * p[1];
    }
    if (aire2 <= 0) throw new Error(`${z.nom} doit être orientée dans le sens antihoraire`);
    const ax = new Float64Array(n), ay = new Float64Array(n);
    const nx = new Float64Array(n), ny = new Float64Array(n);
    const mur = new Uint8Array(n);
    const bouche = new Int8Array(n).fill(-1);   // la zone de l'autre côté, ou -1
    const parois = [];
    for (let i = 0; i < n; i++) {
        const p = z.v[i], q = z.v[(i + 1) % n];
        const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
        ax[i] = p[0]; ay[i] = p[1];
        nx[i] = -dy / L; ny[i] = dx / L;      // antihoraire : la normale gauche rentre
        mur[i] = z.e[i] === 'p' ? 1 : 0;
        if (!mur[i]) bouche[i] = z.e[i];
        if (mur[i]) parois.push([p, q]);
    }
    return {
        nom: z.nom, v: z.v, ax, ay, nx, ny, mur, bouche, parois,
        vois: z.e.filter(x => x !== 'p'),
        cx: z.v.reduce((s, p) => s + p[0], 0) / n,
        cy: z.v.reduce((s, p) => s + p[1], 0) / n
    };
});

/** Les murs de toutes les zones, pour le dessin. */
export const PAROIS = ZONES.flatMap(z => z.parois);

/** Le contour du triangle, goulots compris. */
export const TRIANGLE = [A, [CB - g, 0], bg, cu, [0, CA - g]];

const TOUS = [A, B, C, [-CA, CA], [-CA, 0], [CB, -CB], [0, -CB], Bh, Ch];
/** Le centre de la figure, autour duquel on la tourne, et son rayon. */
export const CENTRE = TOUS.reduce((s, p) => [s[0] + p[0], s[1] + p[1]], [0, 0]).map(v => v / TOUS.length);
export const RAYON = Math.max(...TOUS.map(p => Math.hypot(p[0] - CENTRE[0], p[1] - CENTRE[1])));

/**
 * L'ANGLE OÙ LE GRAND CARRÉ EST EN BAS, plein : la pesanteur suit la normale
 * de l'hypoténuse. À un demi-tour près, ce sont les petits qui sont en bas.
 */
export const THETA_PLEIN = Math.PI + Math.atan2(nBC[0], nBC[1]);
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
export const THETA_VIDE = THETA_PLEIN + Math.PI + INCLIN;

/** L'aire de chaque carré, en unités de la simulation. */
const AIRE = { a: CA * CA, b: CB * CB, c: 50 * 50 };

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
 * @param {number} [o.gouttes=2500]  une goutte par unité d'aire du grand carré
 * @param {number} [o.graine=7]
 */
export function creerBassin({ gouttes = 2500, graine = 7, raideur = RAIDEUR, taille = TAILLE, plafond = PLAFOND } = {}) {
    const N = Math.max(50, Math.round(gouttes));
    // Le rayon qui remplit exactement le grand carré en empilement hexagonal.
    const R = 0.537 * taille * Math.sqrt(2500 / N);
    const D = 2 * R, D2 = D * D, G = 250, VMAX = 90;
    const px = new Float32Array(N), py = new Float32Array(N);
    const vx = new Float32Array(N), vy = new Float32Array(N);
    const ox = new Float32Array(N), oy = new Float32Array(N);
    const zone = new Uint8Array(N);

    const rnd = hasard(graine);
    const D0 = D * 0.97, pasRang = D0 * Math.sqrt(3) / 2;
    let k = 0, rang = 0;
    for (let t = D0 * 0.55; t < 50 && k < N; t += pasRang, rang++) {
        const dec = (rang % 2) ? D0 / 2 : 0;
        for (let s = D0 * 0.55 + dec; s < 50 && k < N; s += D0) {
            const ss = s + rnd() * 0.03, tt = t + rnd() * 0.03;
            px[k] = B[0] + uBC[0] * ss + nBC[0] * tt;
            py[k] = B[1] + uBC[1] * ss + nBC[1] * tt;
            zone[k] = 2; k++;
        }
    }
    // Ce qui n'a pas trouvé de place dans l'empilement (jamais avec 2 500).
    for (; k < N; k++) { px[k] = 35 + rnd(); py[k] = 35 + rnd(); zone[k] = 2; }

    // La grille des voisins : chaque goutte ne regarde que les neuf cases
    // autour de la sienne.
    const CELL = D + 0.05, XMIN = -CA - 6, YMIN = -CB - 6;
    const LARG = Math.ceil((CB + 30 + 6 - XMIN) / CELL), HAUT = Math.ceil((CA + 40 + 6 - YMIN) / CELL);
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
    const place = [Math.round(N * 900 / 2500), Math.round(N * 1600 / 2500), N, N, N];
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
        const n = compter(theta), parGoutte = 2500 / N;
        return { a: n.a * parGoutte / AIRE.a, b: n.b * parGoutte / AIRE.b, c: n.c * parGoutte / AIRE.c };
    }

    return { N, R, px, py, zone, pas, compter, remplissage };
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
export function carreaux(r) {
    const cote = { a: 3, b: 4, c: 5 };
    const out = {};
    for (const k of ['a', 'b', 'c']) {
        const max = cote[k] * cote[k], f = r ? r[k] : 0;
        if (k !== 'c' && f >= SEUIL_PLEIN) { out[k] = max; continue; }
        if (k === 'c' && f <= RESTE_VIDE) { out[k] = 0; continue; }
        // Hors des seuils, jamais le compte rond : « 9 sur 9 » n'appartient
        // qu'au carré plein.
        const n = Math.round(f * max);
        out[k] = Math.max(k === 'c' ? 1 : 0, Math.min(k === 'c' ? max : max - 1, n));
    }
    return out;
}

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
export function indiceEau(c, noms) {
    const pleinA = c.a >= 9, pleinB = c.b >= 16;
    if (c.c >= 20) return 'Retourne la figure : le grand carré doit passer au-dessus des deux petits.';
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

// LES COTES D'UNE FIGURE — le cadre, les traits de mesure, les étiquettes.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// CE MODULE EST NÉ D'UNE RÈGLE PAYÉE SUR LES VOLUMES, le 16 novembre : un
// dessin coté ne doit JAMAIS deviner son cadre. Les volumes l'avaient d'abord
// posé en dur — 300 × 230 — et le « h = 8 cm » du cylindre sortait à droite,
// amputé de sa dernière lettre, pendant que le prisme débordait par le haut.
// Rien ne le disait : un SVG qui déborde ne lève aucune erreur, il coupe.
//
// Les aires en ont eu besoin à leur tour, et une règle écrite à deux endroits
// finit par diverger — c'est ce que dit déjà `deDevant` dans `core/accord.js`.
// On la met donc ici, une fois.

/**
 * LE CADRE SE CALCULE, IL NE SE DEVINE PAS.
 *
 * ─────────────────────────────────────────────────────────────────────────
 *
 * La première version posait un `viewBox` fixe de 300 × 230 et plaçait les
 * solides dedans à la main. Regardé : le « h = 8 cm » du cylindre sortait à
 * droite, amputé de sa dernière lettre, et le prisme débordait en haut. Rien
 * ne le disait — un SVG qui déborde ne lève aucune erreur, il coupe.
 *
 * On accumule donc TOUS les points, ceux des traits comme les coins des
 * textes, et le `viewBox` se déduit de leur boîte englobante. Un dessin ne
 * peut alors plus sortir de son cadre, quelles que soient les dimensions
 * tirées — et c'est une classe entière de défauts qui disparaît, pas une
 * occurrence.
 *
 * LA LARGEUR D'UN TEXTE EST ESTIMÉE, et c'est assez : à 15 px de corps, un
 * chiffre fait un peu moins de 9 px. On majore à 9, ce qui laisse de l'air
 * plutôt que d'en manquer — une étiquette un peu au large ne se voit pas, une
 * étiquette coupée se voit tout de suite.
 */
// LE PLANCHER DIVISÉ PAR 1,6 (14 décembre). Rémy, devant les photos d'écran
// « aujourd'hui / recadré » : « super le recadrage ». À 460 × 162, un rectangle
// de 4 cm sur 13 flottait au milieu d'un cadre vide — 17 % du cadre sur un
// portable. Diviser le plancher par 1,6, c'est permettre à un petit dessin de
// grandir de ×1,6 au plus, et pas davantage : la leçon du plancher (un cube de
// 3 cm ne doit pas paraître plus gros qu'un pavé de 12) tient toujours, sur une
// plage plus courte. L'épreuve « les solides gardent des tailles comparables »
// (le plus grand cadre sous deux fois le plus petit) passe à 1,6.
export const AGRANDISSEMENT_MAX = 1.6;
export const CADRE_L = Math.round(460 / AGRANDISSEMENT_MAX);
export const CADRE_H = Math.round(162 / AGRANDISSEMENT_MAX);

export function boite(P, marge = 14, minL = CADRE_L, minH = CADRE_H) {
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
    let x = Math.min(...xs) - marge, y = Math.min(...ys) - marge;
    let w = Math.max(...xs) + marge - x, h = Math.max(...ys) + marge - y;
    // ── UNE TAILLE MINIMALE, ET ELLE A ÉTÉ PAYÉE DEUX FOIS ───────────────
    //
    // D'ABORD DANS UN SENS. Recadrer au plus juste a réglé les débordements et
    // créé l'inverse : un cube de 3 cm s'affichait PLUS GROS qu'un pavé de 12,
    // parce qu'un petit dessin recadré au plus juste est ensuite étiré à la
    // largeur de son emplacement. L'élève voyait donc un cube géant et un pavé
    // minuscule, dans un chapitre dont toute la leçon est qu'un volume grandit
    // vite. Le cadre a donc un plancher, et les petits solides flottent dedans.
    //
    // PUIS DANS L'AUTRE, ET C'EST LE PLANCHER LUI-MÊME QUI ÉTAIT FAUX. Rémy,
    // capture à l'appui : « le rectangle est petit », puis « idem » sur le pavé
    // droit. MESURÉ dans le navigateur, et c'est la mesure qui a tout dit :
    //
    //     emplacement .............. 538 × 189 px   (paysage, rapport 2,85)
    //     cadre minimum ............ 320 × 260      (PORTRAIT, rapport 1,23)
    //     dessin dans le cadre ..... 224 × 112
    //     rectangle à l'écran ...... 81 px de haut, dans 189 disponibles
    //
    // UN SVG S'INSCRIT EN ENTIER DANS SA PLACE : un cadre portrait dans un
    // emplacement paysage est bridé par la HAUTEUR, et les 306 pixels de
    // largeur qui restent ne servent à personne. Le plancher ne bourrait pas
    // seulement de vide — il bourrait du vide DANS LE MAUVAIS SENS.
    //
    // Le plancher a donc désormais la FORME de son emplacement (2,84 contre
    // 2,85), et il garde sa fonction : une aire comparable à l'ancien, donc la
    // même leçon sur les tailles relatives. Le rectangle passe de 81 à 131 px
    // de haut sans qu'une seule règle de la feuille ne change.
    //
    // Un dessin qui DÉPASSE le plancher l'élargit toujours, et n'est jamais
    // coupé : c'était le défaut d'avant l'avant.
    if (w < minL) { x -= (minL - w) / 2; w = minL; }
    if (h < minH) { y -= (minH - h) / 2; h = minH; }
    return { x, y, w, h };
}

/** Les quatre coins qu'occupera un texte, selon son ancrage. */
export function coinsTexte(x, y, texte, ancre) {
    const w = String(texte).length * 9;
    const g = ancre === 'end' ? x - w : ancre === 'start' ? x : x - w / 2;
    return [[g, y - 13], [g + w, y + 5]];
}

export const pt = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;

/**
 * Une cote : un trait fin entre deux points, et le nombre posé à côté.
 * Pousse dans `P` ce qu'elle occupe, pour que le cadre en tienne compte.
 */
//
// UNE COTE A DEUX FLÈCHES ET SES LIGNES DE RAPPEL (14 décembre). Rémy, devant
// un pavé droit : « c'est bizarre comment sont mises les mesures ». C'étaient
// trois traits gris nus, et celui de la profondeur collait presque à l'arête :
// on ne voyait ni où la mesure commençait ni ce qu'elle mesurait. Les aires,
// elles, avaient déjà la convention du cahier — une double flèche, et deux
// traits fins qui la relient aux sommets mesurés. Les volumes la prennent.
//
// `rappel` : les deux points du solide que la cote mesure ; un trait fin les
// relie aux deux bouts de la cote. Sans eux (un rayon tracé dans le disque), la
// double flèche suffit.
// `fleches: 'fin'` pour un RAYON : il part du centre, marqué d'un point, et
// n'a de flèche que côté bord — deux flèches le liraient comme un diamètre.
export function cote(P, x1, y1, x2, y2, texte, { dx = 0, dy = 0, ancre = 'middle', rappel = null, fleches = 'deux' } = {}) {
    const tx = (x1 + x2) / 2 + dx, ty = (y1 + y2) / 2 + dy;
    P.push([x1, y1], [x2, y2], ...coinsTexte(tx, ty, texte, ancre));
    const lg = Math.hypot(x2 - x1, y2 - y1) || 1;
    const ux = (x2 - x1) / lg, uy = (y2 - y1) / lg;
    // Une pointe de 8 de long et 3,5 de demi-largeur, tournée vers le dehors.
    const pointe = (x, y, s) => {
        const bx = x + s * ux * 8, by = y + s * uy * 8;
        return `<polygon class="fig-cote-pointe" points="${pt(x, y)} ${pt(bx - uy * 3.5, by + ux * 3.5)} ${pt(bx + uy * 3.5, by - ux * 3.5)}"/>`;
    };
    let traits = '';
    if (rappel) {
        const [[ax, ay], [bx, by]] = rappel;
        // Le rappel part d'un peu à côté du sommet et dépasse un peu la cote :
        // c'est ainsi qu'on le trace à la main, et il ne se confond pas avec une
        // arête.
        const bout = (sx, sy, cx, cy) => {
            const l = Math.hypot(cx - sx, cy - sy) || 1, vx = (cx - sx) / l, vy = (cy - sy) / l;
            return `<line class="fig-rappel" x1="${(sx + vx * 3).toFixed(1)}" y1="${(sy + vy * 3).toFixed(1)}"
            x2="${(cx + vx * 5).toFixed(1)}" y2="${(cy + vy * 5).toFixed(1)}"/>`;
        };
        traits = bout(ax, ay, x1, y1) + bout(bx, by, x2, y2);
    }
    return `${traits}<line class="fig-cote" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}"
            x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>
        ${fleches === 'fin' ? '' : pointe(x1, y1, 1)}${pointe(x2, y2, -1)}
        <text class="fig-nb" x="${tx.toFixed(1)}" y="${ty.toFixed(1)}"
            text-anchor="${ancre}">${texte}</text>`;
}

/** Un nombre seul, sans trait de cote. */
export function etiquette(P, x, y, texte, ancre = 'start') {
    P.push(...coinsTexte(x, y, texte, ancre));
    return `<text class="fig-nb" x="${x.toFixed(1)}" y="${y.toFixed(1)}"
        text-anchor="${ancre}">${texte}</text>`;
}

const cadre = (contenu, P) => {
    const b = boite(P);
    return `
    <svg class="fig-svg vol-svg" viewBox="${b.x.toFixed(1)} ${b.y.toFixed(1)}
         ${b.w.toFixed(1)} ${b.h.toFixed(1)}" role="img"
         aria-label="Un solide coté, dont il faut calculer le volume">
        ${contenu}
    </svg>`;
};


/**
 * LE `<svg>` AUTOUR DU DESSIN, avec son cadre calculé.
 *
 * `P` est la liste de TOUS les points occupés — traits et coins d'étiquettes.
 * `minL` et `minH` donnent au cadre un plancher : sans lui, un petit dessin
 * recadré au plus juste est ensuite étiré à la largeur de son emplacement, et
 * s'affiche PLUS GROS qu'un grand. Mesuré sur les volumes : un cube de 3 cm
 * écrasait un pavé de 12.
 */
export function cadreSvg(contenu, P, { classe = '', aria = '', minL = CADRE_L, minH = CADRE_H } = {}) {
    const b = boite(P, 14, minL, minH);
    return `
    <svg class="fig-svg ${classe}" viewBox="${b.x.toFixed(1)} ${b.y.toFixed(1)}
         ${b.w.toFixed(1)} ${b.h.toFixed(1)}" role="img" aria-label="${aria}">
        ${contenu}
    </svg>`;
}

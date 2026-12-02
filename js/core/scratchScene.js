// LA SCÈNE DU CHAT GÉOMÈTRE — combien de carreaux on montre, et de quelle taille.
//
// RÉMY, 2 décembre : « tu peux revoir le chat géométre, faire des carreaux plus
// grand et un carreau c'est soit un pas, soit 10 pas et vérifié que c'est bon,
// là j'ai l'impression que le dessin change quand je lance le programme ».
//
// SON IMPRESSION ÉTAIT JUSTE, ET DEUX FOIS. Mesuré figure par figure
// (`node tools/sondeChatGeometre.mjs`), avant :
//
//   · sur les DOUZE figures, la scène changeait de taille au premier
//     « Lancer » — 14,4 px par carreau, puis 14,7 : la toile se remesurait sur
//     une boîte dont la hauteur dépendait… de la toile ;
//   · sur « L'angle droit », un carreau passait de 10 pas à 20 : la scène se
//     recadrait sur le tracé de l'élève, qui débordait, et changeait d'unité
//     pour garder moins de dix-huit carreaux. L'équerre rétrécissait de moitié
//     sous ses yeux, et la légende ne disait plus la même chose ;
//   · un carreau mesurait de 13 à 19 pixels.
//
// TROIS RÈGLES, DONC, ET ELLES SONT ICI PARCE QU'ELLES SE CALCULENT SANS ÉCRAN :
//
//   1. LE CADRE SE DÉCIDE SUR LA FIGURE À REPASSER, UNE FOIS, ET NE BOUGE PLUS.
//      Jamais sur le tracé de l'élève. Un programme qui sort du cadre sort du
//      cadre : c'est une information, et la scène la donne en ne bougeant pas.
//   2. UN CARREAU VAUT CE QUE LE NIVEAU DIT — dix pas, ou un —, et rien
//      d'autre. La scène n'a plus le droit de choisir une unité.
//   3. UN CARREAU MESURE UN NOMBRE ENTIER DE PIXELS, le plus grand qui laisse
//      voir la figure et deux carreaux de marge. Entier : les lignes tombent
//      sur les pixels, et dix carreaux font exactement dix fois un carreau.

/** Les carreaux laissés libres autour de la figure, de chaque côté. */
export const MARGE_EN_CARREAUX = 2;
/** Jamais moins de quatre carreaux de part et d'autre : un trait seul ne doit pas remplir l'écran. */
export const DEMI_MINI = 4;
/** Au-delà, un carreau devient une case de damier et le chat une miette. */
export const CARREAU_MAXI_PX = 56;

/**
 * LES VUES DE L'ATELIER LIBRE, en carreaux de part et d'autre du milieu.
 *
 * Ici rien n'est à repasser, donc rien ne dit où cadrer. Le cadre est FIXE lui
 * aussi — douze carreaux de chaque côté —, et c'est l'élève qui l'élargit ou
 * le resserre, par deux boutons. Le dessin ne change plus tout seul : il
 * change quand on le demande.
 */
export const VUES_LIBRES = [6, 8, 12, 18, 26, 38];
export const VUE_LIBRE_PAR_DEFAUT = 2;

/**
 * Le cadre d'une figure : combien de carreaux de part et d'autre de l'origine.
 *
 * @param {Array<Array<{x:number,y:number}>>} figure  les traits à repasser
 * @param {{x?:number,y?:number}} depart              où part le chat
 * @param {number} carreau                            ce que vaut un carreau, en pas
 */
export function cadreDeLaFigure(figure, depart, carreau) {
    let mx = 0, my = 0;
    const voir = (p) => {
        mx = Math.max(mx, Math.abs((p && p.x) || 0));
        my = Math.max(my, Math.abs((p && p.y) || 0));
    };
    voir(depart);
    (figure || []).forEach(l => (l || []).forEach(voir));
    // Le millionième retranché : 30 pas font TROIS carreaux, pas quatre parce
    // qu'un polygone a rendu 30,000000000000004.
    const demi = (m) => Math.max(DEMI_MINI, Math.ceil(m / carreau - 1e-6) + MARGE_EN_CARREAUX);
    return { demiCols: demi(mx), demiRows: demi(my) };
}

/** Le cadre de l'atelier libre, à un cran de vue donné. */
export function cadreLibre(cran = VUE_LIBRE_PAR_DEFAUT) {
    const i = Math.max(0, Math.min(VUES_LIBRES.length - 1, Math.round(Number(cran))));
    return { demiCols: VUES_LIBRES[i], demiRows: VUES_LIBRES[i] };
}

/**
 * Combien de pixels mesure un carreau, pour que le cadre tienne dans la boîte.
 *
 * ENTIER, ET BORNÉ DES DEUX CÔTÉS : quatre pixels au moins (une boîte encore
 * sans taille ne doit pas donner zéro, donc une division par zéro plus loin).
 */
export function pixelsParCarreau(cadre, largeur, hauteur, maxi = CARREAU_MAXI_PX) {
    const parLaLargeur = largeur / (2 * cadre.demiCols);
    const parLaHauteur = hauteur / (2 * cadre.demiRows);
    return Math.max(4, Math.min(maxi, Math.floor(Math.min(parLaLargeur, parLaHauteur))));
}

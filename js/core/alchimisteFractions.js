// L'ALCHIMISTE DES FRACTIONS — LES RÈGLES, SANS ÉCRAN.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY a validé la maquette (tools/tmp/maquette-2-alchimiste.png) : une
// grande fiole graduée porte un trait doré à atteindre, des petites fioles
// attendent sur une étagère, et l'élève les verse jusqu'au trait. 5e–4e :
// l'addition de fractions dont les dénominateurs sont MULTIPLES l'un de
// l'autre.
//
// CE FICHIER NE CONNAÎT NI LE DOM NI LA SÉANCE : quelle potion, quelles
// fioles, combien on a versé, et ce qu'il faut en dire. C'est ce qui permet de
// l'éprouver sans navigateur (tests/alchimisteFractions.test.mjs). L'écran est
// dans js/games/alchimisteFractionsMoteur.js, le pont vers la séance dans
// js/games/alchimisteFractions.js.
//
// TOUT SE CALCULE EN ENTIERS. Une fraction est un couple { n, d } ; on compare
// en croisant les produits, on additionne au PPCM. En flottants, 1/10 + 2/10
// ne vaut pas 3/10 (0,30000000000000004), et le trait doré « atteint » se
// jugerait à une tolérance près — c'est-à-dire qu'une potion pourrait se
// déclarer réussie à un dixième d'écart si la tolérance était mal choisie.
//
// LES TEXTES RENDUS ICI SONT DU TEXTE (« 1/2 + 1/4 = 3/4 ») : ils partent
// aussi au carnet, au PDF et à la voix. L'écran les montre EN COLONNES par
// `afficherEnColonnes` — jamais à plat (CLAUDE.md, § 1).

/** Les niveaux, tels que le réglage de la séance les nomme. */
export const NIVEAUX_ALCHIMISTE = {
    moities: 'Moitiés et quarts',
    tiers: 'Tiers et sixièmes',
    melanges: 'Mélangés'
};

// LES FAMILLES DE DÉNOMINATEURS. Chacune est une CHAÎNE de multiples — chaque
// dénominateur divise le suivant —, donc deux fioles d'une même potion ont
// TOUJOURS des dénominateurs multiples l'un de l'autre : c'est la notion du
// jeu, et rien d'autre (pas de 3 et de 4 qui se rencontrent à 12). Le dernier
// de la chaîne est le PPCM de tous, et c'est lui qui gradue la grande fiole.
//
// POURQUOI PAS DE FIOLE GRADUÉE EN QUARTS SEULE ({2, 4}) : avec des fioles qui
// ne dépassent pas trois quarts, il n'y a que 1/2, 1/4 et 3/4 à poser sur
// l'étagère — la seule somme possible, 1/2 + 1/4, tombe sur la troisième
// fiole, qu'il faudrait retirer : la potion se jouerait sans choix. Les
// quarts restent là, à l'intérieur des huitièmes et des douzièmes.
const FAMILLES = {
    moities: [[2, 4, 8]],
    tiers: [[3, 6, 12], [3, 6, 12], [3, 6]],
    melanges: [[2, 4, 8], [3, 6, 12], [3, 6], [2, 6], [2, 6, 12], [2, 4, 12], [2, 10], [5, 10]]
};

/** Le PGCD de deux entiers positifs. */
export function pgcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) [a, b] = [b, a % b];
    return a || 1;
}

/** Le PPCM de deux entiers positifs. */
export const ppcm = (a, b) => (a / pgcd(a, b)) * b;

/** La fraction irréductible. Le dénominateur reste positif. */
export function simplifier({ n, d }) {
    const g = pgcd(n, d);
    return { n: n / g, d: d / g };
}

/** La somme exacte, irréductible. */
export function ajouter(a, b) {
    const d = ppcm(a.d, b.d);
    return simplifier({ n: a.n * (d / a.d) + b.n * (d / b.d), d });
}

/** La somme d'une liste de fractions ({ n: 0, d: 1 } pour une liste vide). */
export function sommeDe(fioles) {
    return (fioles || []).reduce((s, f) => ajouter(s, f), { n: 0, d: 1 });
}

/** −1, 0 ou 1 : on compare en croisant les produits, sans jamais diviser. */
export function comparer(a, b) {
    const g = a.n * b.d, h = b.n * a.d;
    return g < h ? -1 : g > h ? 1 : 0;
}

/**
 * « 3/4 » — du TEXTE, que l'écran empilera. UN ENTIER S'ÉCRIT EN ENTIER :
 * 7/12 + 5/12 = 12/12 = 1, et non « = 1/1 » (vu à la sonde, 15 décembre).
 */
export const ecrire = ({ n, d }) => (d === 1 ? `${n}` : `${n}/${d}`);

/** La même fraction écrite sur le dénominateur `d` (qui doit en être un multiple). */
export const surDen = (f, d) => ({ n: f.n * (d / f.d), d });

/**
 * OÙ EN EST LA POTION : 'vide', 'pas-assez', 'exact' ou 'deborde'.
 *
 * DÉBORDER, C'EST DÉPASSER LE TRAIT DORÉ, pas seulement la fiole : la consigne
 * est d'atteindre le trait EXACTEMENT. Au-delà d'une fiole pleine, c'est la
 * même faute en plus visible, et l'explication le dit autrement.
 */
export function verdict(total, cible) {
    if (!total || total.n === 0) return 'vide';
    const c = comparer(total, cible);
    return c < 0 ? 'pas-assez' : c === 0 ? 'exact' : 'deborde';
}

/**
 * LES ÉTAPES D'UN MÉLANGE, telles qu'on les écrit au tableau :
 *
 *     1/2 + 1/4          les fioles versées, dans l'ordre
 *     = 2/4 + 1/4        au dénominateur commun (si elles ne l'ont pas déjà)
 *     = 3/4              la somme sur ce dénominateur
 *     = …                irréductible, si elle se simplifie (2/4 = 1/2)
 *
 * Le dénominateur commun est le PLUS PETIT : 1/2 + 1/4 se fait en quarts, pas
 * en huitièmes, même si la grande fiole est graduée en huitièmes — c'est ce
 * qu'on attend sur la copie.
 *
 * @returns {Array<Array<{n:number,d:number}>>} chaque étape est une liste de termes
 */
export function etapesDuMelange(fioles) {
    const f = (fioles || []).filter(Boolean);
    if (!f.length) return [];
    if (f.length === 1) {
        const s = simplifier(f[0]);
        return s.d === f[0].d ? [[f[0]]] : [[f[0]], [s]];
    }
    const etapes = [f.slice()];
    const c = f.reduce((m, x) => ppcm(m, x.d), 1);
    if (f.some(x => x.d !== c)) etapes.push(f.map(x => surDen(x, c)));
    const brute = { n: f.reduce((s, x) => s + x.n * (c / x.d), 0), d: c };
    etapes.push([brute]);
    const irr = simplifier(brute);
    if (irr.d !== brute.d) etapes.push([irr]);
    return etapes;
}

/** Une étape en texte : « 2/4 + 1/4 ». */
export const ecrireEtape = (termes) => termes.map(ecrire).join(' + ');

/** Tout le mélange en texte : « 1/2 + 1/4 = 2/4 + 1/4 = 3/4 ». */
export const ecrireMelange = (fioles) => etapesDuMelange(fioles).map(ecrireEtape).join(' = ');

/**
 * POURQUOI LA POTION DÉBORDE — le versement fautif, posé comme une addition.
 *
 * `avant` est ce qu'il y avait dans la fiole (irréductible), `versee` la fiole
 * qui a fait déborder. Deux cas, deux phrases :
 *
 *   · au-delà d'une fiole pleine : « 3/4 + 1/2 = 3/4 + 2/4 = 5/4 : plus d'une
 *     fiole pleine (1 = 4/4). » — c'est la phrase de la maquette ;
 *   · au-delà du trait seulement : « 1/2 + 3/8 = 4/8 + 3/8 = 7/8 : le trait
 *     doré est à 3/4 = 6/8, et 7/8 dépasse 6/8. » — on remet le trait sur le
 *     MÊME dénominateur que le total, sans quoi « 7/8 > 3/4 » ne se voit pas.
 */
export function expliquerDebordement(avant, versee, cible) {
    const termes = avant && avant.n > 0 ? [avant, versee] : [versee];
    const total = sommeDe(termes);
    const chaine = ecrireMelange(termes);
    if (comparer(total, { n: 1, d: 1 }) > 0) {
        return `${chaine} : plus d'une fiole pleine (1 = ${total.d}/${total.d}). La potion déborde.`;
    }
    const d = ppcm(total.d, cible.d);
    const t = surDen(total, d), c = surDen(cible, d);
    const cibleEcrite = c.d === cible.d ? ecrire(cible) : `${ecrire(cible)} = ${ecrire(c)}`;
    // LE TOTAL AUSSI se remet sur ce dénominateur, ET L'ON ÉCRIT LE PASSAGE :
    // « 2/3 = 8/12 dépasse 7/12 », jamais « 8/12 dépasse » sans dire d'où vient
    // 8/12 (1/2 versé seul sur un trait de 3/8 donne « 1/2 = 4/8 »).
    const totalEcrit = t.d === total.d ? ecrire(total) : `${ecrire(total)} = ${ecrire(t)}`;
    return `${chaine} : le trait doré est à ${cibleEcrite}, et ${totalEcrit} dépasse ${ecrire(c)}. La potion déborde.`;
}

/**
 * LES FIOLES QU'UNE FAMILLE PEUT METTRE SUR L'ÉTAGÈRE : toutes les fractions
 * IRRÉDUCTIBLES a/d (d dans la famille), jusqu'aux trois quarts. Irréductibles,
 * pour que le dénominateur écrit soit le vrai : une fiole « 2/4 » ferait
 * passer pour des quarts ce qui est une moitié. Pas au-delà de trois quarts :
 * une fiole de 7/8 se verse seule et la potion n'a plus rien à additionner.
 */
export function fiolesDeLaFamille(famille) {
    const out = [];
    for (const d of famille) {
        for (let n = 1; n < d; n++) {
            if (pgcd(n, d) !== 1 || 4 * n > 3 * d) continue;
            out.push({ n, d });
        }
    }
    return out;
}

const memes = (a, b) => a.n === b.n && a.d === b.d;

/**
 * TOUTES LES FAÇONS D'ATTEINDRE LE TRAIT avec l'étagère offerte — chaque
 * solution est une liste d'indices de fioles (avec répétition si une fiole
 * peut servir plusieurs fois). C'est la PREUVE qu'une potion est jouable :
 * `tirerPotion` ne rend jamais une potion pour laquelle cette liste est vide.
 *
 * Le calcul se fait en unités de la graduation (des huitièmes, des douzièmes) :
 * chaque fiole y est un entier, et la recherche est un sac à dos de petite
 * taille — cinq fioles au plus, douze unités au plus.
 */
export function solutions(potion) {
    const { etagere, cible, graduation: D, reutiliser } = potion;
    const unites = etagere.map(f => f.n * (D / f.d));
    const but = cible.n * (D / cible.d);
    const out = [];
    const chercher = (i, reste, pris) => {
        if (reste === 0) { out.push(pris.slice()); return; }
        if (i >= unites.length || reste < 0) return;
        const max = reutiliser ? Math.floor(reste / unites[i]) : Math.min(1, Math.floor(reste / unites[i]));
        for (let k = max; k >= 0; k--) {
            for (let j = 0; j < k; j++) pris.push(i);
            chercher(i + 1, reste - k * unites[i], pris);
            pris.length -= k;
        }
    };
    chercher(0, but, []);
    return out;
}

/**
 * UNE POTION NEUVE : la famille, la graduation, le trait doré, l'étagère.
 *
 * ON FABRIQUE LA SOLUTION D'ABORD, puis la cible : deux ou trois fioles de la
 * famille, dont AU MOINS DEUX DÉNOMINATEURS DIFFÉRENTS — sans quoi l'on
 * additionnerait des huitièmes à des huitièmes, ce que le jeu n'est pas venu
 * travailler. Leur somme, sous la fiole pleine, devient le trait doré, écrit
 * IRRÉDUCTIBLE (6/8 s'affiche 3/4 : c'est au trait de 6/8 qu'on le trouve, et
 * voir que c'est le même endroit fait partie du travail).
 *
 * Puis on complète l'étagère par des leurres de la même famille, en écartant
 * toute fiole qui vaudrait À ELLE SEULE le trait : la potion se jouerait en un
 * geste, sans addition.
 *
 * @param {() => number} rng un tirage dans [0, 1[
 * @param {{niveau?: string, reutiliser?: boolean, taille?: number}} [o]
 */
export function tirerPotion(rng, o = {}) {
    const niveau = FAMILLES[o.niveau] ? o.niveau : 'moities';
    const reutiliser = !!o.reutiliser;
    const pick = (t) => t[Math.floor(rng() * t.length)];
    for (let essai = 0; essai < 500; essai++) {
        const famille = pick(FAMILLES[niveau]);
        const D = famille[famille.length - 1];
        const candidates = fiolesDeLaFamille(famille);
        const k = rng() < 0.4 ? 3 : 2;
        const sol = [];
        for (let i = 0; i < k; i++) {
            const libres = reutiliser ? candidates : candidates.filter(c => !sol.some(s => memes(s, c)));
            if (!libres.length) break;
            sol.push(pick(libres));
        }
        if (sol.length !== k) continue;
        if (new Set(sol.map(f => f.d)).size < 2) continue;
        const cible = sommeDe(sol);
        // Sous la fiole pleine, et au moins deux unités de graduation.
        if (comparer(cible, { n: 1, d: 1 }) >= 0) continue;
        if (cible.n * (D / cible.d) < 2) continue;
        // L'étagère : les fioles DISTINCTES de la solution, puis des leurres.
        const etagere = [];
        for (const f of sol) if (!etagere.some(e => memes(e, f))) etagere.push(f);
        if (etagere.some(e => memes(e, cible))) continue;
        const taille = Math.max(3, Math.min(5, o.taille || 5));
        const leurres = candidates.filter(c => !etagere.some(e => memes(e, c)) && !memes(c, cible));
        while (etagere.length < taille && leurres.length) {
            etagere.push(leurres.splice(Math.floor(rng() * leurres.length), 1)[0]);
        }
        if (etagere.length < 3) continue;
        // Mélangée, pour que la solution ne soit pas toujours à gauche.
        for (let i = etagere.length - 1; i > 0; i--) {
            const j = Math.floor(rng() * (i + 1));
            [etagere[i], etagere[j]] = [etagere[j], etagere[i]];
        }
        const potion = { niveau, famille, graduation: D, cible, etagere, reutiliser };
        if (!solutions(potion).length) continue;      // ne peut pas arriver, mais on le PROUVE
        return potion;
    }
    // Repli qui ne s'est jamais produit à l'épreuve : une potion écrite.
    const repli = { niveau, famille: [2, 4, 8], graduation: 8, cible: { n: 3, d: 4 },
        etagere: [{ n: 1, d: 2 }, { n: 1, d: 8 }, { n: 1, d: 4 }, { n: 3, d: 8 }], reutiliser };
    return repli;
}

/** La compétence d'une potion réussie, d'après ce qu'on a vraiment versé. */
export function competenceDuMelange(fioles) {
    const ds = new Set((fioles || []).map(f => f.d));
    return ds.size > 1 ? 'num.frac.denominateur-commun' : 'num.frac.add-meme-denom';
}

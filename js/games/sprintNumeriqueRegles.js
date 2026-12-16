// SPRINT NUMÉRIQUE — LES RÈGLES, SANS LE DESSIN.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 16 décembre, en joignant sa page « Sprint Numérique » : « j'ai fait ce
// jeu, j'aimerais bien l'adapter en exercice pour parcours mais aussi à un jeu
// en groupe, où il faudrait aller le plus vite possible. »
//
// CE FICHIER EST CE QUI DOIT ÊTRE LE MÊME SUR TRENTE TABLETTES : la suite des
// calculs, l'allure qu'une réponse donne, la distance qu'elle fait gagner, et
// l'ordre d'arrivée. Il ne connaît ni le canevas ni la séance — c'est ce qui
// permet de l'éprouver sans navigateur (tests/sprintNumerique.test.mjs).
//
// LE PRINCIPE DE SA PAGE, GARDÉ TEL QUEL :
//   · chaque calcul se résout par UNE touche, de 0 à 9 ;
//   · une bonne réponse monte l'allure d'un palier (de −4 à +12) et donne un
//     sursaut d'autant plus fort que la série est longue ;
//   · une erreur fait descendre de deux paliers et freine net ;
//   · un portique encore fermé quand le coureur l'atteint est un ACCROCHAGE :
//     deux paliers de moins, et un freinage plus dur encore ;
//   · un portique sur trois est un saut en hauteur.
//
// SES NOMBRES SONT GARDÉS, ET CONVERTIS : sa page comptait en pixels, à 38 px
// le mètre (« 380 px = 10 m », écrit sur ses bornes). On compte ici en
// MÈTRES, parce qu'une course de classe se juge en mètres et en secondes, et
// que deux écrans de tailles différentes doivent dire la même distance.

import { makeRng } from '../core/ids.js';

/** L'échelle de sa page : 38 pixels pour un mètre. */
export const PX_PAR_METRE = 38;

export const metresEnPx = (m, ppm = PX_PAR_METRE) => m * ppm;
export const pxEnMetres = (px, ppm = PX_PAR_METRE) => px / ppm;

// ── L'ALLURE ────────────────────────────────────────────────────────────────
//
// Ses constantes, en px/s, divisées par 38. On les garde en px/s ci-dessous
// pour qu'on les reconnaisse dans sa page.
const v = (pxParSeconde) => pxParSeconde / PX_PAR_METRE;

export const ALLURE = Object.freeze({
    /** Très ralenti (115 px/s, environ 3 m/s). */
    MIN: v(115),
    /** Le départ (295 px/s, environ 7,8 m/s). */
    DEPART: v(295),
    /** Turbo au plus fort (1 080 px/s, environ 28 m/s). */
    MAX: v(1080),
    /** Un palier gagné, au-dessus du départ. */
    PAS_HAUT: v(62),
    /** Un palier perdu, en dessous. */
    PAS_BAS: v(44),
    PALIER_MIN: -4,
    PALIER_MAX: 12,
    /** Ce qu'on perd par seconde quand on va plus vite que son allure. */
    DECELERATION: v(65),
    /** Ce qu'on regagne par seconde quand on va moins vite. */
    ACCELERATION: v(145)
});

/** Les trois mots de sa jauge, et à partir de quel palier. */
export function nomDeLAllure(palier) {
    if (palier < 0) return 'ralentie';
    if (palier >= 6) return 'turbo';
    if (palier >= 2) return 'rapide';
    return 'normale';
}

/** L'allure de croisière d'un palier, en m/s. */
export function vitesseCible(palier) {
    if (palier >= 0) return Math.min(ALLURE.MAX - v(70), ALLURE.DEPART + palier * ALLURE.PAS_HAUT);
    return Math.max(ALLURE.MIN, ALLURE.DEPART + palier * ALLURE.PAS_BAS);
}

const borne = (x, a, b) => Math.max(a, Math.min(b, x));

/**
 * APRÈS UNE BONNE RÉPONSE : un palier de plus, la série qui s'allonge, et un
 * sursaut immédiat qui grandit avec elle (58 px/s, plus 7 par réponse de la
 * série, jusqu'à 78 de plus).
 * @param {{palier:number, vitesse:number, serie:number}} e
 */
export function apresBonneReponse(e) {
    const serie = (e.serie || 1) + 1;
    const palier = Math.min(ALLURE.PALIER_MAX, e.palier + 1);
    const cible = vitesseCible(palier);
    const sursaut = v(58 + Math.min(78, serie * 7));
    const vitesse = Math.min(ALLURE.MAX, Math.max(e.vitesse + sursaut * 0.78, cible + sursaut));
    return { palier, serie, vitesse };
}

/** APRÈS UNE MAUVAISE TOUCHE : deux paliers de moins, la série remise à un, et l'on freine net. */
export function apresErreur(e) {
    const palier = Math.max(ALLURE.PALIER_MIN, e.palier - 2);
    const cible = vitesseCible(palier);
    return { palier, serie: 1, vitesse: Math.max(ALLURE.MIN, Math.min(e.vitesse * 0.72, cible)) };
}

/** APRÈS UN ACCROCHAGE (portique fermé atteint) : la même chute, et un freinage plus dur. */
export function apresAccrochage(e) {
    const palier = Math.max(ALLURE.PALIER_MIN, e.palier - 2);
    const cible = vitesseCible(palier);
    return { palier, serie: 1, vitesse: Math.max(ALLURE.MIN, Math.min(e.vitesse * 0.62, cible * 0.9)) };
}

/** La vitesse rejoint doucement l'allure de croisière : elle ne saute jamais. */
export function rapprocher(vitesse, cible, dt) {
    if (vitesse > cible) return Math.max(cible, vitesse - ALLURE.DECELERATION * dt);
    if (vitesse < cible) return Math.min(cible, vitesse + ALLURE.ACCELERATION * dt);
    return vitesse;
}

/** Où en est la vitesse, de 0 (très ralenti) à 1 (Turbo au plus fort). */
export function partDeVitesse(vitesse) {
    return borne((vitesse - ALLURE.MIN) / (ALLURE.MAX - ALLURE.MIN), 0, 1);
}

/**
 * L'ÉCART ENTRE DEUX PORTIQUES : 820 px au moins, et plus quand on va vite
 * (1,65 s de course) — sans quoi les portiques se chevauchaient en Turbo.
 *
 * SERRÉ POUR UNE COURSE À L'ARRIVÉE : 15 m au moins, 1,2 s de course. Avec
 * l'écart de sa page, MESURÉ, un 100 m n'avait que quatre portiques, et un
 * élève rapide les avait tous ouverts à 48 m — la moitié de la course sans
 * calcul. Quinze mètres en font six, et un panneau (4 m de large) ne touche
 * toujours pas le suivant.
 */
export function ecartEntrePortiques(vitesse, serre = false) {
    if (serre) return Math.max(15, vitesse * 1.2);
    return Math.max(v(820), vitesse * 1.65);
}

// ── LES CALCULS ─────────────────────────────────────────────────────────────

/** Les thèmes, tels que le réglage de l'étape les nomme. */
export const THEMES_SN = {
    muldiv: '× et :',
    addsub: '+ et −'
};

/** Le vrai signe moins (U+2212), pas le tiret. */
export const MOINS = '−';
const FOIS = '×';

/**
 * LES THÈMES COCHÉS. Aucun, ou rien de connu : les deux, comme le « Mixte »
 * de sa page. Accepte aussi son ancien nom, `mixed`.
 */
export function themesCoches(themes) {
    const liste = (Array.isArray(themes) ? themes : [themes])
        .flatMap((t) => (t === 'mixed' ? ['muldiv', 'addsub'] : [t]))
        .filter((t) => THEMES_SN[t]);
    const uniques = [...new Set(liste)];
    return uniques.length ? uniques : ['muldiv', 'addsub'];
}

/**
 * UN CALCUL, tiré d'un rng : ses quatre formes × et :, ses quatre formes + et
 * −, exactement celles de sa page. La réponse est TOUJOURS un chiffre.
 *
 * `trou` dit où se trouve le « ? » (0 : premier terme, 1 : second, 2 :
 * résultat), pour qu'on puisse l'écrire en couleur sans relire le texte.
 */
function calculMulDiv(rng) {
    const entre = (a, b) => rng.int(a, b);
    const variante = entre(0, 3);
    if (variante === 0) {
        const a = entre(2, 9);
        const rep = rng.next() < 0.12 ? 0 : entre(1, 9);
        return { termes: [a, rep, a * rep], op: FOIS, trou: 1, reponse: rep, famille: 'mul', table: a };
    }
    if (variante === 1) {
        const b = entre(2, 9);
        const rep = rng.next() < 0.12 ? 0 : entre(1, 9);
        return { termes: [rep, b, rep * b], op: FOIS, trou: 0, reponse: rep, famille: 'mul', table: b };
    }
    if (variante === 2) {
        const rep = entre(2, 9);
        const quot = entre(2, 9);
        return { termes: [rep * quot, rep, quot], op: ':', trou: 1, reponse: rep, famille: 'div' };
    }
    const div = entre(2, 9);
    const rep = entre(0, 9);
    return { termes: [div * rep, div, rep], op: ':', trou: 2, reponse: rep, famille: 'div' };
}

function calculAddSub(rng) {
    const entre = (a, b) => rng.int(a, b);
    const variante = entre(0, 3);
    if (variante === 0) {
        const rep = entre(0, 9);
        const a = entre(0, rep);
        return { termes: [a, rep - a, rep], op: '+', trou: 2, reponse: rep, famille: 'add' };
    }
    if (variante === 1) {
        const a = entre(1, 14);
        const rep = entre(0, 9);
        return { termes: [a, rep, a + rep], op: '+', trou: 1, reponse: rep, famille: 'add' };
    }
    if (variante === 2) {
        const b = entre(1, 12);
        const rep = entre(0, 9);
        return { termes: [b + rep, b, rep], op: MOINS, trou: 2, reponse: rep, famille: 'sub' };
    }
    const diff = entre(0, 12);
    const rep = entre(0, 9);
    return { termes: [diff + rep, rep, diff], op: MOINS, trou: 1, reponse: rep, famille: 'sub' };
}

/** Le calcul écrit, avec « ? » à la place du trou — ou résolu. */
export function ecrire(c, resolu = false) {
    const t = c.termes.map((x, i) => (i === c.trou && !resolu ? '?' : String(x)));
    return `${t[0]} ${c.op} ${t[1]} = ${t[2]}`;
}

/** Le calcul, et ce qu'il faut pour le juger : il tient ses promesses. */
export function verifier(c) {
    const [a, b, r] = c.termes;
    const juste = c.op === FOIS ? a * b === r
        : c.op === ':' ? b !== 0 && a === b * r
            : c.op === '+' ? a + b === r
                : a - b === r;
    return juste && c.termes[c.trou] === c.reponse && Number.isInteger(c.reponse)
        && c.reponse >= 0 && c.reponse <= 9;
}

/** Le petit nom de la famille, sous le calcul (sa page l'écrivait déjà). */
const INDICES = {
    mul: 'Multiplication (×)', div: 'Division exacte (:)',
    add: 'Addition (+)', sub: `Soustraction (${MOINS})`
};

/** La compétence d'un calcul : sa table pour un produit, son opération sinon. */
export function competenceDuCalcul(c) {
    if (c.famille === 'mul') return `num.mult.table.${c.table}`;
    if (c.famille === 'div') return 'num.div.quotient';
    if (c.famille === 'sub') return 'num.sub.entiers';
    return 'num.add.entiers';
}

/**
 * LE TIRAGE D'UNE COURSE. Même graine, mêmes thèmes : MÊME SUITE, dans le même
 * ordre, sur toutes les tablettes — c'est ce qui rend une course de classe
 * juste. Le n-ième portique de chacun porte le n-ième calcul.
 *
 * Deux fois de suite le même calcul ne sort pas (sa page le refusait déjà).
 */
export function creerTirage(graine, themes) {
    const rng = makeRng(`sprint:${graine}`);
    const liste = themesCoches(themes);
    let dernier = '';
    let rang = 0;
    return {
        suivant() {
            const theme = liste.length > 1 ? liste[Math.floor(rng.next() * liste.length)] : liste[0];
            let c = null;
            for (let essai = 0; essai < 12; essai++) {
                c = theme === 'addsub' ? calculAddSub(rng) : calculMulDiv(rng);
                if (ecrire(c) !== dernier) break;
            }
            dernier = ecrire(c);
            rang++;
            return {
                ...c, rang, theme,
                texte: ecrire(c), resolu: ecrire(c, true), indice: INDICES[c.famille]
            };
        }
    };
}

/** Les `n` premiers calculs d'une graine (pour les épreuves, et pour la relecture). */
export function suiteDeCalculs(graine, themes, n) {
    const t = creerTirage(graine, themes);
    return Array.from({ length: n }, () => t.suivant());
}

/** Un portique sur trois est un saut en hauteur : le troisième, le sixième… */
export const estSautEnHauteur = (numero) => numero % 3 === 0;

// ── LES FORMATS ─────────────────────────────────────────────────────────────

export const FORMATS_SN = {
    chrono60: { titre: 'Chrono 60 s', but: 'La plus grande distance en une minute' },
    epreuves10: { titre: '10 épreuves', but: 'Dix calculs justes, le plus vite possible' },
    m100: { titre: '100 m', but: 'Arriver le plus vite', metres: 100 },
    m200: { titre: '200 m', but: 'Arriver le plus vite', metres: 200 },
    m400: { titre: '400 m', but: 'Arriver le plus vite', metres: 400 }
};

/** Le format lu dans un réglage, `chrono60` faute de mieux (et son ancien nom `speedrun10`). */
export function formatDe(f) {
    if (f === 'speedrun10') return 'epreuves10';
    return FORMATS_SN[f] ? f : 'chrono60';
}

// ── LA RÉUSSITE DE L'ÉTAPE ──────────────────────────────────────────────────
//
// UNE COURSE SE JUGE SUR LA JUSTESSE, PAS SUR LA VITESSE. La vitesse dépend du
// doigt, de l'écran, du clavier ; ce qui est à l'élève, c'est le calcul. On
// compte donc les calculs justes sur les calculs POSÉS — une mauvaise touche
// et un portique laissé fermé comptent tous deux comme ratés. Un élève qui ne
// répond à rien arrive quand même au bout des 100 m, à 3 m/s : chaque
// portique passé fermé lui compte un raté, et il ne « réussit » pas.
//
// PAS DE NOMBRE MINIMUM DE JUSTES. J'en avais mis cinq ; MESURÉ au navigateur,
// un 100 m n'a que QUATRE portiques (le premier à 14 m, puis 21,6 m au moins
// entre deux, l'écart de sa page) : la course la plus courte était
// impossible à réussir. Il suffit d'un juste — zéro sur zéro n'est rien.

/**
 * @param {{justes:number, erreurs:number, accrochages:number}} b
 * @param {number} seuil - la part exigée, en pour cent
 */
export function courseReussie(b, seuil = 70) {
    const poses = (b.justes || 0) + (b.erreurs || 0) + (b.accrochages || 0);
    if (!b.justes || !poses) return false;
    return (b.justes / poses) * 100 >= seuil;
}

/** La justesse, en pour cent entier (100 tant que rien n'est posé). */
export function justesse(b) {
    const poses = (b.justes || 0) + (b.erreurs || 0) + (b.accrochages || 0);
    return poses ? Math.round(((b.justes || 0) / poses) * 100) : 100;
}

// ── LE CLASSEMENT ───────────────────────────────────────────────────────────

/**
 * L'ORDRE D'UNE COURSE : d'abord ceux qui sont arrivés, du plus rapide au plus
 * lent ; puis les autres, du plus loin au moins loin. À égalité parfaite,
 * l'ordre d'entrée tient (un tri stable), pour que deux tablettes qui
 * reçoivent la même liste affichent le même podium.
 *
 * @param {Array<{id:string, metres:number, arrive?:boolean, tempsArrivee?:number}>} coureurs
 * @returns les mêmes coureurs, triés, chacun avec son `rang` (1 pour le premier)
 */
export function classer(coureurs) {
    const liste = (coureurs || []).map((c, i) => ({ c, i }));
    const arrive = (c) => !!c.arrive && Number.isFinite(c.tempsArrivee);
    liste.sort((A, B) => {
        const a = A.c; const b = B.c;
        if (arrive(a) !== arrive(b)) return arrive(a) ? -1 : 1;
        if (arrive(a)) {
            if (a.tempsArrivee !== b.tempsArrivee) return a.tempsArrivee - b.tempsArrivee;
        } else if ((b.metres || 0) !== (a.metres || 0)) {
            return (b.metres || 0) - (a.metres || 0);
        }
        return A.i - B.i;
    });
    return liste.map(({ c }, k) => ({ ...c, rang: k + 1 }));
}

// ── LES COUREURS ROBOTS (la démonstration hors ligne) ───────────────────────
//
// Pour VOIR une course de classe sans réseau : des coureurs dont l'allure
// change toutes les deux secondes, tirée de leur graine — un robot a ses
// bons et ses mauvais moments, comme un élève. Même graine, même course.

const PRENOMS_ROBOTS = ['Lina', 'Noé', 'Jade', 'Malo', 'Inès', 'Sacha', 'Léa', 'Yanis', 'Zoé', 'Tom', 'Rose'];

/**
 * @param {string} graine
 * @param {number} combien
 * @param {object} [o] - { niveau: m/s moyens, distanceArrivee, premierCouloir }
 * @returns {Array<{id, prenom, couloir, position(t) → {metres, arrive, tempsArrivee}}>}
 */
export function robotsDeDemo(graine, combien, o = {}) {
    // ONZE MÈTRES PAR SECONDE EN MOYENNE : à 8,5, mesuré, un élève qui
    // répondait juste à quatre portiques gagnait le 100 m de trois secondes ;
    // à onze, il faut répondre vite pour les battre.
    const niveau = o.niveau || 11;
    const robots = [];
    for (let k = 0; k < combien; k++) {
        const rng = makeRng(`sprint-robot:${graine}:${k}`);
        const force = niveau * (0.8 + rng.next() * 0.4);
        // Une allure par tranche de deux secondes, pour dix minutes.
        const allures = Array.from({ length: 300 }, () => borne(force * (0.6 + rng.next() * 0.8), ALLURE.MIN, 16));
        const position = (t) => {
            const T = Math.max(0, t);
            let m = 0;
            let tempsArrivee = null;
            const fin = Number(o.distanceArrivee) || 0;
            for (let i = 0; i < allures.length; i++) {
                const debut = i * 2;
                if (debut >= T) break;
                const duree = Math.min(2, T - debut);
                const apres = m + allures[i] * duree;
                if (fin && apres >= fin) {
                    tempsArrivee = debut + (fin - m) / allures[i];
                    m = fin;
                    break;
                }
                m = apres;
            }
            return { metres: m, arrive: tempsArrivee !== null, tempsArrivee };
        };
        robots.push({
            id: `robot-${k}`,
            prenom: PRENOMS_ROBOTS[k % PRENOMS_ROBOTS.length],
            couloir: (o.premierCouloir || 0) + k,
            position
        });
    }
    return robots;
}

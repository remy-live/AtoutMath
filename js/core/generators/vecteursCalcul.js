// LE CALCUL VECTORIEL CLASSIQUE — la relation de Chasles au tableau, seconde.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 6 décembre, après le pavage (`vecteursPavage.js`) : « Classe
// seconde » — « Oui mais fais aussi des exercices classiques ». Ceux qu'on
// fait sans figure, lettres seules :
//
//   · SIMPLIFIER une somme, dans l'ordre (AB + BC) ou non (AB + CA) ;
//   · une somme de TROIS vecteurs, mélangés ;
//   · une DIFFÉRENCE (AB − CB, MA − MB) ;
//   · reconnaître le VECTEUR NUL (AB + BC + CA) — et ne pas le voir partout ;
//   · COMPLÉTER une égalité (AC + … = AD) ;
//   · DÉCOMPOSER en passant par un point (AB = AM + MB) ;
//   · le PARALLÉLOGRAMME et le MILIEU (AB + AD = AC ; IA + IB = 0).
//
// ── LA RÉPONSE SE CHOISIT ────────────────────────────────────────────────
//
// Un vecteur ne se tape pas au pavé numérique : quatre propositions, et
// chaque leurre est la réponse d'une faute précise — le vecteur à l'envers,
// les lettres recollées dans l'ordre où elles sont écrites, le signe moins
// oublié, le vecteur nul vu partout. Son `why` la nomme.
//
// ── UN DESSIN PAR INDICE, MÊME SANS FIGURE ───────────────────────────────
//
// Rémy, pour les fonctions : « il faut que les indices soit visuel et clair ».
// Une somme de vecteurs se DESSINE : des points posés au hasard, les flèches
// mises bout à bout dans le bon ordre, puis la flèche du résultat. C'est la
// relation de Chasles vue — `chaineSvg`.

import { makeItem, finalizeChoices } from '../items.js';
import {
    paramMarches, marchesCochees, marcheAuRang, conseilProgression, totalDe
} from '../progression.js';
import { vecHtml, sommeHtml, sommeTexte, TEINTES_VP } from './vecteursPavage.js';

// NI I (le milieu), NI O (le zéro du vecteur nul), NI Q : trois lettres qui se
// confondent avec autre chose au tableau.
const LETTRES = ['A', 'B', 'C', 'D', 'E', 'F', 'M', 'N', 'P', 'R', 'S', 'T'];
export const NUL = '0';

const S_CHASLES = 'geo.vecteur.chasles';

export const MARCHES = [
    { id: 'deux', nom: 'Simplifier une somme de deux vecteurs', diff: 1 },
    { id: 'trois', nom: 'Simplifier une somme de trois vecteurs', diff: 2 },
    { id: 'difference', nom: 'Simplifier une différence (MA − MB)', diff: 2 },
    { id: 'nul', nom: 'Le vecteur nul (AB + BC + CA)', diff: 2 },
    { id: 'trou', nom: 'Compléter une égalité (AC + … = AD)', diff: 2 },
    { id: 'decomposer', nom: 'Décomposer en passant par un point', diff: 2 },
    { id: 'figure', nom: 'Le parallélogramme et le milieu', diff: 3 }
];
const PAR_ID = new Map(MARCHES.map(m => [m.id, m]));
const LISTE = MARCHES.map(m => ({ id: m.id, nom: m.nom }));

/** Des lettres distinctes, tirées dans l'ordre alphabétique ou non. */
function lettres(rng, n) {
    const l = rng.shuffle([...LETTRES]).slice(0, n);
    // UNE FOIS SUR DEUX, A, B, C… DANS L'ORDRE : c'est ainsi que le manuel les
    // écrit, et l'élève doit les reconnaître sous cette forme aussi.
    return rng.int(0, 1) === 0 ? l.sort() : l;
}

/** Un nom de vecteur montré : le nul a sa flèche aussi. */
const montre = (v) => vecHtml(v);
const dit = (v) => (v === NUL ? 'le vecteur nul' : `vecteur ${v}`);
const ecrit = (v) => (v === NUL ? '0' : v);
const envers = (v) => (v === NUL ? NUL : v[1] + v[0]);
const un = (nom) => ({ c: [1, 1], nom });
const moinsUn = (nom) => ({ c: [-1, 1], nom });

/* ───────────────────────────── LE DESSIN ────────────────────────────────── */

// Des places fixes, en zigzag, pour que deux flèches successives ne se
// recouvrent jamais : la chaîne se lit de gauche à droite.
const PLACES = [[24, 92], [96, 30], [168, 98], [236, 36], [300, 96]];

/**
 * La chaîne de Chasles dessinée.
 * @param {string[]} pts      les points, dans l'ordre du chemin
 * @param {object} [o]
 * @param {boolean} [o.resultat]  la flèche du premier au dernier point
 * @param {boolean} [o.boucle]    le chemin revient au départ : vecteur nul
 */
export function chaineSvg(pts, o = {}) {
    const n = pts.length;
    const place = (k) => PLACES[Math.min(k, PLACES.length - 1)];
    const larg = place(n - 1)[0] + 26;
    let g = '';
    const fleche = (a, b, teinte, pointilles) => {
        const [x1, y1] = a, [x2, y2] = b;
        const L = Math.hypot(x2 - x1, y2 - y1);
        const ux = (x2 - x1) / L, uy = (y2 - y1) / L;
        const xd = x1 + ux * 6, yd = y1 + uy * 6;
        const xf = x2 - ux * 6, yf = y2 - uy * 6;
        const xb = xf - ux * 10, yb = yf - uy * 10;
        return `<line x1="${xd}" y1="${yd}" x2="${xb}" y2="${yb}" stroke="${teinte}" stroke-width="3"`
            + `${pointilles ? ' stroke-dasharray="6 4"' : ''} stroke-linecap="round"/>`
            + `<path d="M ${xf} ${yf} L ${xb - uy * 5} ${yb + ux * 5} L ${xb + uy * 5} ${yb - ux * 5} z" fill="${teinte}"/>`;
    };
    const teintes = [TEINTES_VP.a, TEINTES_VP.b, TEINTES_VP.chemin, TEINTES_VP.a];
    const positions = pts.map((_, k) => (o.boucle && k === n - 1 ? place(0) : place(k)));
    for (let k = 0; k + 1 < n; k++) g += fleche(positions[k], positions[k + 1], teintes[k % teintes.length], false);
    if (o.resultat && !o.boucle) g += fleche(positions[0], positions[n - 1], TEINTES_VP.resultat, true);
    let lb = '';
    const vus = new Set();
    pts.forEach((p, k) => {
        if (vus.has(p)) return;
        vus.add(p);
        const [x, y] = positions[k];
        const dessus = y < 60;
        lb += `<circle cx="${x}" cy="${y}" r="3.2" fill="currentColor"/>`
            + `<text x="${x}" y="${dessus ? y - 10 : y + 22}" text-anchor="middle">${p}</text>`;
    });
    return `<svg class="vc-chaine" viewBox="0 0 ${larg} 130" width="100%" role="img" `
        + `aria-label="Les vecteurs mis bout à bout : ${pts.join(', ')}">${g}`
        + `<g font-size="15" font-weight="700" font-family="system-ui, sans-serif" fill="currentColor">${lb}</g></svg>`;
}

/** Le parallélogramme ABCD, et son milieu si l'on veut. */
function parallelogrammeSvg(nom, o = {}) {
    const [A, B, C, D] = nom;
    const P = { [A]: [30, 110], [B]: [190, 110], [C]: [250, 30], [D]: [90, 30] };
    let g = `<polygon points="${[A, B, C, D].map(l => P[l].join(',')).join(' ')}" fill="none" stroke="#d97706" stroke-width="2"/>`;
    for (const [l, [x, y]] of Object.entries(P)) {
        g += `<circle cx="${x}" cy="${y}" r="3.2" fill="currentColor"/>`
            + `<text x="${x}" y="${y < 60 ? y - 10 : y + 22}" text-anchor="middle">${l}</text>`;
    }
    if (o.diagonale) g += `<line x1="${P[A][0]}" y1="${P[A][1]}" x2="${P[C][0]}" y2="${P[C][1]}" stroke="${TEINTES_VP.resultat}" stroke-width="3" stroke-dasharray="6 4"/>`;
    return `<svg class="vc-chaine" viewBox="0 0 280 140" width="100%" role="img" aria-label="Le parallélogramme ${nom}">`
        + `<g font-size="15" font-weight="700" font-family="system-ui, sans-serif">${g}</g></svg>`;
}

const figure = (svg) => `<div class="vp-figure">${svg}</div>`;

/* ───────────────────────────── LE GÉNÉRATEUR ────────────────────────────── */

export const vecteursCalculGenerator = {
    id: 'geo.vecteurs-calcul',
    label: 'Calcul vectoriel : la relation de Chasles',
    skills: [S_CHASLES],
    answerKinds: ['choice'],
    ecrit: false,
    conseil: (p) => conseilProgression(marchesCochees(p, LISTE).length),
    params: [paramMarches({ marches: LISTE, mot: 'marche' })],

    generate(params = {}, ctx = {}) {
        const rng = ctx.rng;
        const id = marcheAuRang(Number(ctx.index) || 0, marchesCochees(params, LISTE),
            totalDe(ctx, params), params) || MARCHES[0].id;
        const marche = PAR_ID.has(id) ? id : 'deux';
        // PAS DEUX FOIS LE MÊME CALCUL SUR UNE FEUILLE. Vu sur le corrigé :
        // « AB = ? dans le parallélogramme ABCD » deux fois côte à côte — la
        // marche du parallélogramme n'a qu'une poignée de tirages. La feuille
        // dit ce qu'elle a déjà posé (`themesExclus`), on retire.
        const deja = new Set((ctx && ctx.themesExclus) || []);
        let it = item(rng, marche, FABRIQUES[marche](rng));
        for (let essai = 0; essai < 30 && deja.has(it.meta.theme); essai++) {
            it = item(rng, marche, FABRIQUES[marche](rng));
        }
        return it;
    }
};

/**
 * @param {object} q
 * @param {string} q.consigne        « Simplifie : »
 * @param {string} q.texte, q.html   l'expression (ou l'égalité à compléter)
 * @param {string} q.reponse         « AC », ou NUL
 * @param {Array<{v:string, why:string}>} q.fautes
 * @param {string[]} q.voisins       d'autres vecteurs plausibles, pour compléter à quatre
 * @param {string} [q.figureHtml]
 */
function item(rng, marche, q) {
    const m = PAR_ID.get(marche);
    const text = `${q.consigne} ${q.texte}`;
    const html = `<div class="game-question">${q.consigne}</div>`
        + `<div class="vp-egalite">${q.html}</div>${q.figureHtml || ''}`;
    const vus = new Set([q.reponse]);
    const fautes = [];
    for (const f of q.fautes) {
        if (!f.v || vus.has(f.v)) continue;
        vus.add(f.v);
        fautes.push({ value: f.v, label: q.libelle ? q.libelle(f.v) : montre(f.v), why: f.why });
    }
    const voisins = (q.voisins || []).filter(v => !vus.has(v));
    let k = 0;
    return makeItem({
        seed: rng.seed,
        generatorId: 'geo.vecteurs-calcul',
        skillId: S_CHASLES,
        answerKind: 'choice',
        prompt: { text, papier: text, html },
        answer: q.reponse,
        choices: finalizeChoices(rng, [
            { value: q.reponse, label: q.libelle ? q.libelle(q.reponse) : montre(q.reponse), correct: true },
            ...fautes
        ], {
            count: 4,
            filler: () => {
                const v = voisins[k++];
                return v === undefined ? null : { value: v, label: q.libelle ? q.libelle(v) : montre(v) };
            }
        }),
        hints: q.hints,
        schemas: q.schemas || [],
        explanation: q.hints[q.hints.length - 1],
        difficulty: m.diff,
        // `theme` DIT LA QUESTION ENTIÈRE, consigne comprise (« ABCD est un
        // parallélogramme » en fait partie) : c'est ce que la feuille écarte.
        meta: { marche, theme: `vc-${marche}|${q.consigne}|${q.texte}`, clef: `${marche}|${q.texte}`,
            // POUR LA FEUILLE (ui/fiches/vecteurs.js) : la consigne, l'égalité
            // en jetons — ses « … » sont les places où l'on écrit —, et ce
            // qu'on y écrit. Rémy : « Oui fais le ».
            papier: {
                consigne: q.consignePapier || q.consigne,
                jetons: q.jetonsPapier || jetonsDuTexte(q.texte),
                reponse: jetonsDeLaReponse(q.reponsePapier || q.reponse),
                ...(q.parallelogramme ? { parallelogramme: q.parallelogramme } : {})
            },
            ...(q.schemas && q.schemas.length ? { schemaCorrection: q.schemas[q.schemas.length - 1] } : {}) }
    });
}

/**
 * L'ÉGALITÉ EN JETONS, LUE DANS LE TEXTE DE LA QUESTION. Le texte est la
 * source — c'est lui qui part dans la voix et le carnet — et sa grammaire
 * tient en cinq mots : « vecteur XY », un signe, « … », « = », « ? ». Une
 * somme sans « = » est une simplification : on lui ajoute « = … ».
 */
export function jetonsDuTexte(texte) {
    const out = [];
    const re = /vecteur ([A-Z]{2})|([+−=])|(…|\?)/g;
    let m;
    while ((m = re.exec(texte))) {
        if (m[1]) out.push({ t: 'vec', nom: m[1] });
        else if (m[2]) out.push({ t: 'op', s: m[2] });
        else out.push({ t: 'vec', nom: '…' });
    }
    if (!out.some(j => j.nom === '…')) out.push({ t: 'op', s: '=' }, { t: 'vec', nom: '…' });
    return out;
}
/** « AC », « 0 », « 2AC », « AM+MB », « MB-MA » → les jetons de la réponse. */
export function jetonsDeLaReponse(v) {
    if (v === NUL) return [{ t: 'vec', nom: '0' }];
    if (/^\d/.test(v)) return [{ t: 'coef', h: v[0] }, { t: 'vec', nom: v.slice(1) }];
    const m = /^([A-Z]{2})([+-])([A-Z]{2})$/.exec(v);
    if (m) return [{ t: 'vec', nom: m[1] }, { t: 'op', s: m[2] === '+' ? '+' : '−' }, { t: 'vec', nom: m[3] }];
    return [{ t: 'vec', nom: v }];
}

/** Tous les vecteurs qu'on peut écrire avec ces lettres — les bouche-trous. */
const tousLesVecteurs = (ls) => ls.flatMap(a => ls.filter(b => b !== a).map(b => a + b));

const CHASLES = 'LA RELATION DE CHASLES : AB + BC = AC. Quand un vecteur part du point où le précédent arrive, on les met bout à bout. On ne garde que le premier point et le dernier.';

/* ──────────────────────── SIMPLIFIER : DEUX VECTEURS ───────────────────── */

function deux(rng) {
    const [X, Y, Z] = lettres(rng, 3);
    const dansLOrdre = rng.int(0, 2) === 0;
    // DANS L'ORDRE : XY + YZ. DANS LE DÉSORDRE : YZ + XY — on commence par
    // REMETTRE dans l'ordre, puisqu'une somme de vecteurs se lit dans les deux sens.
    const termes = dansLOrdre ? [un(X + Y), un(Y + Z)] : [un(Y + Z), un(X + Y)];
    const rep = X + Z;
    return {
        consigne: 'Simplifie :',
        texte: `${sommeTexte(termes)}.`,
        html: `${sommeHtml(termes)} = ?`,
        reponse: rep,
        fautes: [
            { v: envers(rep), why: `C'est ${envers(rep)} à l'envers : le chemin part de ${X} (début de ${X}${Y}) et arrive en ${Z} (fin de ${Y}${Z}). On écrit d'abord le DÉPART.` },
            dansLOrdre
                ? { v: Y + Z, why: `${Y}${Z} n'est que le second morceau. Chasles garde le PREMIER point et le DERNIER : ${X} et ${Z}.` }
                : { v: Z + Y, why: `Tu as pris les lettres dans l'ordre où elles sont écrites. Remets d'abord la somme dans l'ordre : ${X}${Y} + ${Y}${Z}, les lettres du milieu se touchent.` },
            { v: NUL, why: 'Le vecteur nul vient d\'un chemin qui REVIENT à son point de départ. Ici, on finit ailleurs.' }
        ],
        voisins: tousLesVecteurs([X, Y, Z]),
        hints: [
            CHASLES + (dansLOrdre ? '' : ' Une somme de vecteurs peut se lire dans les deux sens : on commence par la remettre dans le bon ordre.'),
            dansLOrdre
                ? `${X}${Y} arrive en ${Y}, et ${Y}${Z} part de ${Y} : les lettres du milieu se touchent.`
                : `${Y}${Z} + ${X}${Y} = ${X}${Y} + ${Y}${Z} : maintenant les lettres du milieu se touchent.`,
            `${X}${Y} + ${Y}${Z} = ${X}${Z}.`
        ],
        schemas: [
            figure(chaineSvg([X, Y, Z])),
            figure(chaineSvg([X, Y, Z])),
            figure(chaineSvg([X, Y, Z], { resultat: true }))
        ]
    };
}

/* ──────────────────────── SIMPLIFIER : TROIS VECTEURS ──────────────────── */

function trois(rng) {
    const [W, X, Y, Z] = lettres(rng, 4);
    const morceaux = [W + X, X + Y, Y + Z];
    let ordre;
    do { ordre = rng.shuffle([0, 1, 2]); } while (ordre[0] === 0 && ordre[1] === 1);
    const termes = ordre.map(k => un(morceaux[k]));
    const rep = W + Z;
    const ecritA = morceaux[ordre[0]][0] + morceaux[ordre[2]][1];
    return {
        consigne: 'Simplifie :',
        texte: `${sommeTexte(termes)}.`,
        html: `${sommeHtml(termes)} = ?`,
        reponse: rep,
        fautes: [
            { v: ecritA !== rep && ecritA[0] !== ecritA[1] ? ecritA : null, why: `Tu as pris la première lettre écrite et la dernière. Il faut d'abord remettre les vecteurs BOUT À BOUT : ${morceaux.join(' + ')}.` },
            { v: envers(rep), why: `À l'envers : le chemin part de ${W} et arrive en ${Z}.` },
            { v: W + Y, why: `Tu t'es arrêté en ${Y} : il reste ${Y}${Z}.` }
        ],
        voisins: tousLesVecteurs([W, X, Y, Z]),
        hints: [
            CHASLES + ' Avec trois vecteurs, on cherche celui qui COMMENCE la chaîne : son point de départ n\'est l\'arrivée d\'aucun autre.',
            `Dans l'ordre : ${morceaux.join(' + ')}. Chaque vecteur part du point où le précédent arrive.`,
            `${morceaux.join(' + ')} = ${W}${Y} + ${Y}${Z} = ${W}${Z}.`
        ],
        schemas: [
            figure(chaineSvg([W, X, Y, Z])),
            figure(chaineSvg([W, X, Y, Z])),
            figure(chaineSvg([W, X, Y, Z], { resultat: true }))
        ]
    };
}

/* ──────────────────────────── UNE DIFFÉRENCE ───────────────────────────── */

function difference(rng) {
    const [X, Y, Z] = lettres(rng, 3);
    // DEUX FORMES CLASSIQUES. « XY − ZY » : on retourne le second, et cela
    // donne XY + YZ. « MA − MB » : même départ — MA + BM = BM + MA = BA.
    // C'est LA différence du chapitre, et sa faute est d'écrire AB.
    if (rng.int(0, 1) === 0) {
        const termes = [un(X + Y), moinsUn(Z + Y)];
        const rep = X + Z;
        return {
            consigne: 'Simplifie :',
            texte: `${sommeTexte(termes)}.`,
            html: `${sommeHtml(termes)} = ?`,
            reponse: rep,
            fautes: [
                { v: envers(rep), why: `À l'envers. − ${Z}${Y} = ${Y}${Z} : la somme devient ${X}${Y} + ${Y}${Z}, qui part de ${X}.` },
                { v: NUL, why: `Le vecteur nul serait ${X}${Y} − ${X}${Y}. Ici les deux vecteurs ne sont pas les mêmes.` },
                { v: Y + Z, why: `${Y}${Z} est seulement l'opposé de ${Z}${Y}. Il faut encore l'ajouter à ${X}${Y}.` }
            ],
            voisins: tousLesVecteurs([X, Y, Z]),
            hints: [
                `SOUSTRAIRE UN VECTEUR, C'EST AJOUTER SON OPPOSÉ : − ${Z}${Y} = ${Y}${Z}, la même flèche dans l'autre sens.`,
                `${X}${Y} − ${Z}${Y} = ${X}${Y} + ${Y}${Z}. Maintenant les lettres du milieu se touchent.`,
                `${X}${Y} + ${Y}${Z} = ${X}${Z}.`
            ],
            schemas: [
                figure(chaineSvg([X, Y, Z])),
                figure(chaineSvg([X, Y, Z])),
                figure(chaineSvg([X, Y, Z], { resultat: true }))
            ]
        };
    }
    const M = X, A = Y, B = Z;
    const termes = [un(M + A), moinsUn(M + B)];
    const rep = B + A;
    return {
        consigne: 'Simplifie :',
        texte: `${sommeTexte(termes)}.`,
        html: `${sommeHtml(termes)} = ?`,
        reponse: rep,
        fautes: [
            { v: A + B, why: `À l'envers : c'est le piège du chapitre. ${M}${A} − ${M}${B} = ${B}${M} + ${M}${A} : on part de ${B}, on arrive en ${A}.` },
            { v: NUL, why: `Les deux vecteurs partent du même point ${M}, mais ils ne vont pas au même endroit : leur différence n'est pas nulle.` },
            { v: A + M, why: `Tu as retourné ${M}${A} au lieu de ${M}${B}. C'est celui qui a le signe moins qu'on retourne.` }
        ],
        voisins: tousLesVecteurs([M, A, B]),
        hints: [
            `SOUSTRAIRE UN VECTEUR, C'EST AJOUTER SON OPPOSÉ : − ${M}${B} = ${B}${M}.`,
            `${M}${A} − ${M}${B} = ${M}${A} + ${B}${M} = ${B}${M} + ${M}${A} : on remet dans l'ordre pour que les lettres se touchent.`,
            `${B}${M} + ${M}${A} = ${B}${A}. À retenir : ${M}${A} − ${M}${B} = ${B}${A}, le point de départ commun disparaît.`
        ],
        schemas: [
            figure(chaineSvg([B, M, A])),
            figure(chaineSvg([B, M, A])),
            figure(chaineSvg([B, M, A], { resultat: true }))
        ]
    };
}

/* ──────────────────────────── LE VECTEUR NUL ───────────────────────────── */

// UNE FOIS SUR TROIS, CE N'EST PAS LE VECTEUR NUL : un élève qui l'aurait
// compris comme « trois vecteurs, donc zéro » se ferait prendre.
function nul(rng) {
    const [X, Y, Z] = lettres(rng, 3);
    const forme = rng.int(0, 2);
    if (forme === 0) {
        const termes = [un(X + Y), un(Y + Z), un(Z + X)];
        return {
            consigne: 'Simplifie :',
            texte: `${sommeTexte(termes)}.`,
            html: `${sommeHtml(termes)} = ?`,
            reponse: NUL,
            libelle: montre,
            fautes: [
                { v: X + Z, why: `Tu t'es arrêté en ${Z}. Le dernier vecteur, ${Z}${X}, RAMÈNE au point de départ.` },
                { v: Z + X, why: `${Z}${X} est le dernier morceau, pas la somme : la chaîne part de ${X} et revient en ${X}.` }
            ],
            voisins: tousLesVecteurs([X, Y, Z]),
            hints: [
                CHASLES + ' Et quand le chemin REVIENT à son point de départ, le déplacement total est nul : AA = 0 (le vecteur nul).',
                `${X}${Y} + ${Y}${Z} = ${X}${Z}, puis ${X}${Z} + ${Z}${X} = ${X}${X}.`,
                `${X}${X} est le vecteur nul : ${X}${Y} + ${Y}${Z} + ${Z}${X} = 0.`
            ],
            schemas: [
                figure(chaineSvg([X, Y, Z, X], { boucle: true })),
                figure(chaineSvg([X, Y, Z, X], { boucle: true })),
                figure(chaineSvg([X, Y, Z, X], { boucle: true }))
            ]
        };
    }
    if (forme === 1) {
        // XY − XZ + YZ = ZY + YZ... XY − XZ = ZX + XY = ZY ; ZY + YZ = 0.
        const termes = [un(X + Y), moinsUn(X + Z), un(Y + Z)];
        return {
            consigne: 'Simplifie :',
            texte: `${sommeTexte(termes)}.`,
            html: `${sommeHtml(termes)} = ?`,
            reponse: NUL,
            libelle: montre,
            fautes: [
                { v: X + Z, why: `Le signe moins s'est perdu : − ${X}${Z} = ${Z}${X}, et c'est lui qui referme le chemin.` },
                { v: Y + Z, why: `${X}${Y} − ${X}${Z} ne s'annulent pas : − ${X}${Z} = ${Z}${X}, et ${Z}${X} + ${X}${Y} = ${Z}${Y}.` }
            ],
            voisins: tousLesVecteurs([X, Y, Z]),
            hints: [
                `On retourne le vecteur qui a le signe moins : − ${X}${Z} = ${Z}${X}. La somme devient ${X}${Y} + ${Z}${X} + ${Y}${Z}.`,
                `Dans l'ordre : ${Z}${X} + ${X}${Y} + ${Y}${Z}. Chaque vecteur part de l'arrivée du précédent.`,
                `${Z}${X} + ${X}${Y} + ${Y}${Z} = ${Z}${Z} : le chemin revient en ${Z}, c'est le vecteur nul.`
            ],
            schemas: [
                figure(chaineSvg([Z, X, Y, Z], { boucle: true })),
                figure(chaineSvg([Z, X, Y, Z], { boucle: true })),
                figure(chaineSvg([Z, X, Y, Z], { boucle: true }))
            ]
        };
    }
    // TROIS VECTEURS QUI NE REFERMENT PAS : XY + YZ + XZ.
    const termes = [un(X + Y), un(Y + Z), un(X + Z)];
    return {
        consigne: 'Simplifie :',
        texte: `${sommeTexte(termes)}.`,
        html: `${sommeHtml(termes)} = ?`,
        ...nonNul(X, Y, Z)
    };
}

/** XY + YZ + XZ = 2 XZ : la boucle ne se referme pas, le dernier va DANS LE MÊME SENS. */
function nonNul(X, Y, Z) {
    const rep = `2${X}${Z}`;
    const libelle = (v) => (v.startsWith('2') ? `<span class="vp-coef">2</span>${vecHtml(v.slice(1))}` : montre(v));
    return {
        reponse: rep,
        libelle,
        fautes: [
            { v: NUL, why: `Trois vecteurs ne font pas toujours le vecteur nul. Ici ${X}${Y} + ${Y}${Z} = ${X}${Z}, et le troisième, ${X}${Z}, va dans le MÊME sens : le chemin ne revient pas en ${X}.` },
            { v: X + Z, why: `${X}${Y} + ${Y}${Z} = ${X}${Z}, d'accord ; mais il reste à ajouter le troisième, ${X}${Z}.` },
            { v: `2${Z}${X}`, why: `À l'envers : ${X}${Z} va de ${X} vers ${Z}.` }
        ],
        voisins: [`2${X}${Y}`, `2${Y}${Z}`, Z + X],
        hints: [
            CHASLES + ' Le vecteur nul ne vient que d\'un chemin qui REVIENT à son départ. Regarde bien où va le dernier.',
            `${X}${Y} + ${Y}${Z} = ${X}${Z}. Il reste ${X}${Z} + ${X}${Z}.`,
            `${X}${Z} + ${X}${Z} = 2${X}${Z} : deux fois le même déplacement.`
        ],
        schemas: [
            figure(chaineSvg([X, Y, Z])),
            figure(chaineSvg([X, Y, Z], { resultat: true })),
            figure(chaineSvg([X, Y, Z], { resultat: true }))
        ]
    };
}

/* ──────────────────────────── COMPLÉTER ────────────────────────────────── */

function trou(rng) {
    const [X, Y, Z] = lettres(rng, 3);
    const forme = rng.int(0, 2);
    const v = (n) => vecHtml(n);
    const trouHtml = '<span class="vp-vec"><span class="vp-trou">…</span></span>';
    if (forme === 0) {   // XY + … = XZ
        return {
            consigne: 'Complète :',
            texte: `vecteur ${X}${Y} + … = vecteur ${X}${Z}.`,
            html: `${v(X + Y)} + ${trouHtml} = ${v(X + Z)}`,
            reponse: Y + Z,
            fautes: [
                { v: Z + Y, why: `À l'envers : le vecteur manquant doit PARTIR de ${Y}, là où ${X}${Y} arrive.` },
                { v: X + Z, why: `${X}${Z} est le résultat, pas le morceau qui manque.` },
                { v: Y + X, why: `${Y}${X} ramènerait en ${X} : on veut aller en ${Z}.` }
            ],
            voisins: tousLesVecteurs([X, Y, Z]),
            hints: [
                CHASLES,
                `Le vecteur manquant part de ${Y} (là où ${X}${Y} arrive) et arrive en ${Z} (là où ${X}${Z} arrive).`,
                `${X}${Y} + ${Y}${Z} = ${X}${Z} : il manque ${Y}${Z}.`
            ],
            schemas: [figure(chaineSvg([X, Y, Z])), figure(chaineSvg([X, Y, Z])), figure(chaineSvg([X, Y, Z], { resultat: true }))]
        };
    }
    if (forme === 1) {   // … + YZ = XZ
        return {
            consigne: 'Complète :',
            texte: `… + vecteur ${Y}${Z} = vecteur ${X}${Z}.`,
            html: `${trouHtml} + ${v(Y + Z)} = ${v(X + Z)}`,
            reponse: X + Y,
            fautes: [
                { v: Y + X, why: `À l'envers : le vecteur manquant part de ${X} et doit ARRIVER en ${Y}, là où ${Y}${Z} commence.` },
                { v: X + Z, why: `${X}${Z} est le résultat, pas le morceau qui manque.` },
                { v: Z + Y, why: `${Z}${Y} ne part pas de ${X}.` }
            ],
            voisins: tousLesVecteurs([X, Y, Z]),
            hints: [
                CHASLES,
                `Le vecteur manquant part de ${X} (comme ${X}${Z}) et arrive en ${Y} (là où ${Y}${Z} part).`,
                `${X}${Y} + ${Y}${Z} = ${X}${Z} : il manque ${X}${Y}.`
            ],
            schemas: [figure(chaineSvg([X, Y, Z])), figure(chaineSvg([X, Y, Z])), figure(chaineSvg([X, Y, Z], { resultat: true }))]
        };
    }
    // XY − … = XZ  →  − … = YZ  →  … = ZY
    return {
        consigne: 'Complète :',
        texte: `vecteur ${X}${Y} − … = vecteur ${X}${Z}.`,
        html: `${v(X + Y)} − ${trouHtml} = ${v(X + Z)}`,
        reponse: Z + Y,
        fautes: [
            { v: Y + Z, why: `${Y}${Z} irait avec un PLUS : ${X}${Y} + ${Y}${Z} = ${X}${Z}. Avec un moins, on écrit son opposé, ${Z}${Y}.` },
            { v: X + Z, why: `${X}${Z} est le résultat, pas le morceau qui manque.` },
            { v: Y + X, why: `${X}${Y} − ${Y}${X} = ${X}${Y} + ${X}${Y} : on n'arriverait pas en ${Z}.` }
        ],
        voisins: tousLesVecteurs([X, Y, Z]),
        hints: [
            `SOUSTRAIRE, C'EST AJOUTER L'OPPOSÉ. On cherche d'abord ce qu'il faudrait AJOUTER à ${X}${Y} pour arriver en ${Z}.`,
            `${X}${Y} + ${Y}${Z} = ${X}${Z}. Donc « − … » doit valoir ${Y}${Z}, et « … » est son opposé.`,
            `${X}${Y} − ${Z}${Y} = ${X}${Y} + ${Y}${Z} = ${X}${Z} : il manque ${Z}${Y}.`
        ],
        schemas: [figure(chaineSvg([X, Y, Z])), figure(chaineSvg([X, Y, Z])), figure(chaineSvg([X, Y, Z], { resultat: true }))]
    };
}

/* ─────────────────────────── DÉCOMPOSER ────────────────────────────────── */

function decomposer(rng) {
    const [A, B, M] = lettres(rng, 3);
    const s = (a, signe, b) => `${vecHtml(a)} ${signe} ${vecHtml(b)}`;
    // LES PROPOSITIONS SONT DES SOMMES : leur valeur est leur écriture.
    const juste = rng.int(0, 1) === 0 ? `${A}${M}+${M}${B}` : `${M}${B}-${M}${A}`;
    const libelle = (v) => {
        const [g, d] = v.split(/[+-]/);
        return s(g, v.includes('+') ? '+' : '−', d);
    };
    const dire = (v) => libelle(v).replace(/<[^>]+>/g, '');
    return {
        consigne: `Pour n'importe quel point ${M}, à quoi est égal ce vecteur ?`,
        // SUR LA FEUILLE, DEUX PLACES À REMPLIR et la forme du cours : à
        // l'écran on choisit parmi quatre écritures, sur le papier on écrit.
        consignePapier: `Décompose en passant par ${M} :`,
        jetonsPapier: [{ t: 'vec', nom: A + B }, { t: 'op', s: '=' }, { t: 'vec', nom: '…' },
            { t: 'op', s: '+' }, { t: 'vec', nom: '…' }],
        reponsePapier: `${A}${M}+${M}${B}`,
        texte: `vecteur ${A}${B} = … (en passant par ${M}).`,
        html: `${vecHtml(A + B)} = ?`,
        reponse: juste,
        libelle,
        fautes: [
            { v: `${M}${A}+${M}${B}`, why: `${M}${A} arrive en ${A}, et ${M}${B} part de ${M} : les lettres ne se touchent pas. Il fallait ${A}${M} + ${M}${B}.` },
            { v: `${A}${M}+${B}${M}`, why: `${B}${M} va de ${B} vers ${M} : à l'envers. Le second morceau doit ARRIVER en ${B}.` },
            { v: `${M}${A}-${M}${B}`, why: `${M}${A} − ${M}${B} = ${B}${M} + ${M}${A} = ${B}${A} : c'est l'opposé de ${A}${B}.` }
        ],
        voisins: [`${B}${M}+${M}${A}`],
        hints: [
            `On INSÈRE le point ${M} entre ${A} et ${B} : on va de ${A} à ${M}, puis de ${M} à ${B}. C'est Chasles lu à l'envers.`,
            `${A}${B} = ${A}${M} + ${M}${B}. Et une différence peut aussi convenir : − ${M}${A} = ${A}${M}.`,
            `${A}${B} = ${dire(juste)}.`
        ],
        schemas: [figure(chaineSvg([A, M, B])), figure(chaineSvg([A, M, B], { resultat: true })), figure(chaineSvg([A, M, B], { resultat: true }))]
    };
}

/* ───────────────────── LE PARALLÉLOGRAMME ET LE MILIEU ─────────────────── */

function figureMarche(rng) {
    const forme = rng.int(0, 2);
    const nom = rng.pick(['ABCD', 'EFGH', 'MNPR', 'RSTA']);
    const [A, B, C, D] = nom;
    if (forme === 0) {   // AB + AD = AC
        return {
            consigne: `${nom} est un parallélogramme. Simplifie :`,
            texte: `vecteur ${A}${B} + vecteur ${A}${D}.`,
            html: `${vecHtml(A + B)} + ${vecHtml(A + D)} = ?`,
            figureHtml: figure(parallelogrammeSvg(nom)),
            parallelogramme: nom,
            reponse: A + C,
            fautes: [
                { v: B + D, why: `${B}${D} est l'AUTRE diagonale. La règle du parallélogramme donne celle qui part du point commun ${A}.` },
                { v: D + B, why: `${D}${B} est l'autre diagonale, et elle ne part pas de ${A}.` },
                { v: C + A, why: `À l'envers : la somme part de ${A}, le point d'où partent les deux vecteurs.` }
            ],
            voisins: [B + C],
            hints: [
                `Les lettres ne se touchent pas : ${A}${B} arrive en ${B}, ${A}${D} part de ${A}. Mais dans un parallélogramme, ${A}${D} = ${B}${C} (côtés opposés : même direction, même sens, même longueur).`,
                `${A}${B} + ${A}${D} = ${A}${B} + ${B}${C}. Maintenant les lettres se touchent.`,
                `${A}${B} + ${B}${C} = ${A}${C} : c'est la diagonale qui part de ${A} — la RÈGLE DU PARALLÉLOGRAMME.`
            ],
            schemas: ['', '', figure(parallelogrammeSvg(nom, { diagonale: true }))]
        };
    }
    if (forme === 1) {   // AB = DC (égalité de vecteurs)
        return {
            consigne: `${nom} est un parallélogramme. Quel vecteur est égal à celui-ci ?`,
            texte: `vecteur ${A}${B} = ?`,
            html: `${vecHtml(A + B)} = ?`,
            figureHtml: figure(parallelogrammeSvg(nom)),
            parallelogramme: nom,
            reponse: D + C,
            fautes: [
                { v: C + D, why: `${C}${D} a la bonne direction et la bonne longueur, mais pas le bon SENS : ${A}${B} va de gauche à droite, ${C}${D} de droite à gauche.` },
                { v: A + D, why: `${A}${D} part du même point, mais pas dans la même direction.` },
                { v: B + C, why: `${B}${C} est un autre côté : pas la même direction que ${A}${B}.` }
            ],
            voisins: [A + C],
            hints: [
                `Deux vecteurs sont égaux quand ils ont la même DIRECTION, le même SENS et la même LONGUEUR — peu importe d'où ils partent.`,
                `Le côté opposé à [${A}${B}] est [${D}${C}]. Reste à choisir le sens : de ${A} vers ${B}, c'est comme de ${D} vers ${C}.`,
                `${A}${B} = ${D}${C} : c'est même la DÉFINITION du parallélogramme ${nom}.`
            ],
            schemas: ['', '', '']
        };
    }
    // LE MILIEU : I milieu de [AB] → IA + IB = 0.
    const [P, R] = [A, B];
    return {
        consigne: `I est le milieu du segment [${P}${R}]. Simplifie :`,
        texte: `vecteur I${P} + vecteur I${R}.`,
        html: `${vecHtml('I' + P)} + ${vecHtml('I' + R)} = ?`,
        reponse: NUL,
        libelle: montre,
        fautes: [
            { v: P + R, why: `Ce serait ${P}I + I${R} — là, les lettres se toucheraient. Ici les deux vecteurs PARTENT de I, dans des sens contraires.` },
            { v: R + P, why: `Les deux vecteurs partent de I, en sens contraires, et ils ont la même longueur : ils se compensent.` },
            { v: 'I' + R, why: `I${P} et I${R} sont opposés : leur somme ne garde rien de l'un ni de l'autre.` }
        ],
        voisins: ['I' + P],
        hints: [
            `I est le milieu : I${P} et I${R} ont la même longueur et la même direction, mais des SENS CONTRAIRES. Ce sont des vecteurs opposés.`,
            `I${P} = ${R}I (même flèche). Donc I${P} + I${R} = ${R}I + I${R}.`,
            `${R}I + I${R} = ${R}${R} = 0 : deux vecteurs opposés font le vecteur nul.`
        ],
        schemas: ['', '', '']
    };
}

const FABRIQUES = { deux, trois, difference, nul, trou, decomposer, figure: figureMarche };

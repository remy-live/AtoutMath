// DES FAUSSES RÉPONSES PROPOSÉES POUR LES QUESTIONS DU PROFESSEUR.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, remarque 103 (« Le logiciel pourrait même générer de questions
// non ? ») et sa réponse aux trois pistes : « 1,2,3 ». La deuxième : il écrit
// SA question — « Combien font 3/4 + 1/4 ? » —, et le logiciel propose la
// bonne réponse et les fautes classiques, chacune avec son pourquoi : 4/8,
// « tu as additionné les numérateurs ET les dénominateurs ».
//
// SEULEMENT QUAND LE CALCUL SE LIT, et c'est voulu. Cinq formes, celles où les
// fautes du collège sont connues et nommées :
//   · deux fractions et une opération       3/4 + 1/4   ·  2/5 × 8/5
//   · un pourcentage d'une quantité          20 % de 150
//   · trois entiers où la priorité compte    2 + 3 × 4
//   · une puissance                          2⁵  ·  (−3)²
//   · deux relatifs, dont un négatif         −5 + 3  ·  7 − (−3)
// Ailleurs, on ne propose RIEN : un leurre inventé (« la bonne réponse plus
// un ») n'apprend rien à celui qui le coche, et un professeur qui lit une
// proposition absurde ne fait plus confiance aux autres.
//
// Sans DOM : il se teste sous Node.

import { pgcd } from './arithmetique.js';

// ── LES NOMBRES ───────────────────────────────────────────────────────────

/** Une fraction réduite, dénominateur positif. */
function frac(n, d) {
    if (!d) return null;
    if (d < 0) { n = -n; d = -d; }
    const g = pgcd(Math.abs(n), d) || 1;
    return { n: n / g, d: d / g };
}
/**
 * UNE FRACTION TELLE QUE L'ÉLÈVE L'ÉCRIT — non réduite. Celui qui additionne
 * numérateurs et dénominateurs dans 3/4 + 1/4 écrit 4/8, pas 1/2 : réduit,
 * le leurre cacherait précisément l'erreur qu'il illustre.
 */
function brut(n, d) {
    if (!d) return null;
    return d < 0 ? { n: -n, d: -d } : { n, d };
}
const memeValeur = (x, y) => x.n * y.d === y.n * x.d;
/** « 3/4 », « 1 », « −2/3 » — le signe moins typographique. */
const ecrireFrac = (f) => (f.d === 1 ? ecrireNombre(f.n) : `${f.n < 0 ? '−' : ''}${Math.abs(f.n)}/${f.d}`);
/** « −12 », « 2 500 », « 0,25 ». */
function ecrireNombre(x) {
    const v = Math.round(x * 1e6) / 1e6;
    const [ent, dec] = String(Math.abs(v)).split('.');
    const groupe = ent.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return `${v < 0 ? '−' : ''}${groupe}${dec ? `,${dec}` : ''}`;
}
const nombre = (x) => ({ n: x, d: 1 });

const EXPOSANTS = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };

/** Le texte ramené à une seule écriture des signes : −, ×, ÷. */
function normaliser(texte) {
    return String(texte ?? '')
        .replace(/[−–]/g, '-')
        .replace(/[*·]/g, '×')
        .replace(/(\d)\s*x\s*(\d)/g, '$1 × $2')
        .replace(/÷/g, ':')
        .replace(/ /g, ' ');
}

// ── LES CINQ FORMES ───────────────────────────────────────────────────────

/** Deux fractions et une opération. */
function fractions(t) {
    const m = t.match(/(-?\d+)\s*\/\s*(\d+)\s*([+\-×:])\s*\(?\s*(-?\d+)\s*\/\s*(\d+)\s*\)?/);
    if (!m) return null;
    const [a, b, op, c, d] = [Number(m[1]), Number(m[2]), m[3], Number(m[4]), Number(m[5])];
    if (!b || !d) return null;
    const signe = { '+': '+', '-': '−', '×': '×', ':': ':' }[op];
    const calcul = `${a}/${b} ${signe} ${c}/${d}`.replace(/-/g, '−');
    const memeDen = b === d;
    let juste;
    const leurres = [];
    if (op === '+') {
        juste = frac(a * d + c * b, b * d);
        leurres.push([brut(a + c, b + d), memeDen
            ? 'Les dénominateurs ne s\'additionnent pas : quand ils sont égaux, on les garde.'
            : 'Tu as additionné les numérateurs ET les dénominateurs : il faut d\'abord un dénominateur commun.']);
        leurres.push([brut(a + c, b * d), memeDen
            ? 'Les dénominateurs ne se multiplient pas : quand ils sont égaux, on les garde.'
            : 'Tu as multiplié les dénominateurs sans changer les numérateurs.']);
        leurres.push([brut(a * c, b * d), 'Tu as multiplié au lieu d\'additionner.']);
    } else if (op === '-') {
        juste = frac(a * d - c * b, b * d);
        if (!memeDen && b - d) leurres.push([brut(a - c, b - d), 'Tu as soustrait les dénominateurs aussi : il faut d\'abord un dénominateur commun.']);
        leurres.push([brut(a - c, b * d), memeDen
            ? 'Les dénominateurs ne se multiplient pas : quand ils sont égaux, on les garde.'
            : 'Tu as multiplié les dénominateurs sans changer les numérateurs.']);
        leurres.push([memeDen ? brut(c - a, b) : brut(c * b - a * d, b * d),
            'Tu as soustrait dans le mauvais sens : le résultat change de signe.']);
        leurres.push([brut(a + c, b + d), 'Tu as additionné numérateurs et dénominateurs.']);
    } else if (op === '×') {
        juste = frac(a * c, b * d);
        leurres.push([brut(a * c, b + d), 'Les dénominateurs se multiplient aussi : ils ne s\'additionnent pas.']);
        leurres.push([brut(a * d, b * c), 'Tu as divisé au lieu de multiplier : multiplier en croix, c\'est diviser.']);
        if (memeDen) leurres.push([brut(a * c, b), 'Tu as gardé le dénominateur, comme pour une addition.']);
        leurres.push([brut(a + c, b + d), 'Tu as additionné au lieu de multiplier.']);
    } else {
        if (!c) return null;
        juste = frac(a * d, b * c);
        leurres.push([brut(a * c, b * d), 'Tu n\'as pas pris l\'inverse : diviser par une fraction, c\'est multiplier par son INVERSE.']);
        leurres.push([brut(b * c, a * d), 'Tu as inversé le résultat : c\'est la SECONDE fraction qu\'on inverse.']);
        leurres.push([brut(a + c, b + d), 'Tu as additionné au lieu de diviser.']);
    }
    return { calcul, juste, leurres };
}

/** Un pourcentage d'une quantité : « 20 % de 150 ». */
function pourcentage(t) {
    const m = t.match(/(\d+(?:[.,]\d+)?)\s*%\s*(?:de|d')\s*(\d+(?:[.,]\d+)?)/i);
    if (!m) return null;
    const p = Number(m[1].replace(',', '.'));
    const q = Number(m[2].replace(',', '.'));
    const calcul = `${m[1]} % de ${m[2]}`;
    return {
        calcul, juste: nombre(p * q / 100),
        leurres: [
            [nombre(q - p), `Prendre ${m[1]} %, ce n'est pas retirer ${m[1]} : c'est multiplier par ${m[1]} puis diviser par 100.`],
            [nombre(p * q / 10), 'Un rang de trop : on divise par 100, pas par 10.'],
            [nombre(p * q), 'Tu as oublié de diviser par 100.'],
            [nombre(Math.round(q / p * 100) / 100), 'Tu as divisé par le pourcentage au lieu de le prendre.']
        ]
    };
}

/** Trois entiers où la priorité compte : « 2 + 3 × 4 », « 20 − 2 × 5 ». */
function priorites(t) {
    if (/[()]/.test(t.replace(/\(\s*-\d+\s*\)/g, ''))) return null;
    const m = t.match(/(?<![\d/])(\d+)\s*([+\-])\s*(\d+)\s*×\s*(\d+)(?![\d/])/);
    if (!m) return null;
    const [a, op, b, c] = [Number(m[1]), m[2], Number(m[3]), Number(m[4])];
    const s = op === '+' ? 1 : -1;
    const calcul = `${a} ${op === '+' ? '+' : '−'} ${b} × ${c}`;
    return {
        calcul, juste: nombre(a + s * b * c),
        leurres: [
            [nombre((a + s * b) * c), 'Tu as calculé de gauche à droite : la multiplication passe AVANT '
                + (op === '+' ? 'l\'addition.' : 'la soustraction.')],
            [nombre(a + s * (b + c)), `Tu as ${op === '+' ? 'additionné' : 'ajouté'} ${b} et ${c} au lieu de les multiplier.`],
            [nombre(s * b * c), `Tu as oublié le ${a} du début.`]
        ]
    };
}

/** Une puissance : « 2⁵ », « 3^4 », « (−2)³ ». */
function puissance(t) {
    const m = t.match(/(?:\(\s*(-\d+)\s*\)|(?<![\d/])(\d+))\s*(?:\^\s*(\d+)|([⁰¹²³⁴⁵⁶⁷⁸⁹]+))/);
    if (!m) return null;
    const a = Number(m[1] ?? m[2]);
    const n = m[3] !== undefined ? Number(m[3]) : Number([...m[4]].map(c => EXPOSANTS[c]).join(''));
    if (n < 2 || n > 12 || Math.abs(a) > 20) return null;
    const base = a < 0 ? `(−${-a})` : `${a}`;
    const leurres = [
        [nombre(a * n), `${base}${n === 2 ? '²' : n === 3 ? '³' : `^${n}`}, c'est ${base} multiplié ${n} fois par lui-même, pas ${base} × ${n}.`],
        ...(a > 0 ? [[nombre(Math.pow(n, a)), 'Tu as inversé la base et l\'exposant.']] : []),
        [nombre(Math.pow(a, n - 1)), 'Une multiplication de moins : il faut ' + n + ' facteurs.']
    ];
    if (a < 0) leurres.unshift([nombre(-Math.pow(a, n)), 'Les parenthèses portent le signe : il est multiplié lui aussi, autant de fois que l\'exposant le dit.']);
    return { calcul: `${base}${m[4] || `^${n}`}`, juste: nombre(Math.pow(a, n)), leurres };
}

/** Deux relatifs, dont un négatif : « −5 + 3 », « 7 − (−3) », « (−4) × 6 ». */
function relatifs(t) {
    const terme = '\\(?\\s*([+-]?\\d+)\\s*\\)?';
    const m = t.match(new RegExp(`(?<![\\d/×])${terme}\\s*([+\\-×])\\s*${terme}(?![\\d/×])`));
    if (!m) return null;
    const [a, op, b] = [Number(m[1]), m[2], Number(m[3])];
    // UN NÉGATIF AU MOINS — dans le calcul ou dans le résultat : sans lui,
    // « 7 × 8 » proposerait −56, absurde pour deux positifs. Mais « 3 − 8 »
    // est la soustraction qui fait ENTRER dans les relatifs : elle se lit.
    if (a >= 0 && b >= 0 && !(op === '-' && a < b)) return null;
    const ec = (x) => (x < 0 ? `(−${-x})` : `${x}`);
    const calcul = `${a < 0 ? `−${-a}` : a} ${op === '-' ? '−' : op} ${ec(b)}`;
    let juste;
    const leurres = [];
    // LES FAUTES D'UNE SOMME DE DEUX RELATIFS — et une soustraction en est
    // une : a − b, c'est a + (−b).
    const fautesDeLaSomme = (x, y) => {
        const somme = x + y;
        const f = [[-somme, 'Le signe du résultat est celui du nombre le plus éloigné de zéro.']];
        if (Math.sign(x) !== Math.sign(y)) {
            f.push([(Math.abs(x) + Math.abs(y)) * Math.sign(somme || 1),
                'Les signes sont différents : on SOUSTRAIT les distances à zéro, on ne les additionne pas.']);
        } else {
            f.push([(Math.abs(x) - Math.abs(y)) * Math.sign(x),
                'Les deux nombres ont le même signe : on ADDITIONNE les distances à zéro.']);
        }
        return f;
    };
    if (op === '+') {
        juste = a + b;
        leurres.push(...fautesDeLaSomme(a, b));
        leurres.push([Math.abs(a) + Math.abs(b), 'Tu as additionné les distances à zéro sans regarder les signes.']);
    } else if (op === '-') {
        juste = a - b;
        leurres.push([a + b, 'Soustraire, c\'est ajouter l\'OPPOSÉ : le signe du second nombre change.']);
        leurres.push(...fautesDeLaSomme(a, -b));
    } else {
        juste = a * b;
        leurres.push([-juste, 'La règle des signes : deux signes différents donnent un négatif, deux signes pareils un positif.']);
        leurres.push([a + b, 'Tu as additionné au lieu de multiplier.']);
        leurres.push([-(Math.abs(a) + Math.abs(b)), 'Tu as additionné les distances à zéro au lieu de multiplier.']);
    }
    return { calcul, juste: nombre(juste), leurres: leurres.map(([v, w]) => [nombre(v), w]) };
}

// ── CE QUE L'ÉCRAN DEMANDE ─────────────────────────────────────────────────

/**
 * LIRE LE CALCUL D'UN ÉNONCÉ, et proposer ses réponses.
 *
 * L'ORDRE DES FORMES COMPTE : la fraction avant le relatif (« −3/4 + 1/4 »
 * en contient un), la priorité avant le relatif, le pourcentage avant tout.
 *
 * @returns {null | {calcul:string, juste:string, leurres:Array<{texte:string, pourquoi:string}>}}
 *   null quand on ne sait pas lire, ou qu'on n'a pas deux fausses réponses
 *   distinctes à proposer.
 */
export function lireLeCalcul(enonce) {
    const t = normaliser(enonce);
    const r = pourcentage(t) || fractions(t) || priorites(t) || puissance(t) || relatifs(t);
    if (!r || !r.juste) return null;
    const vus = [r.juste];
    const leurres = [];
    for (const [v, pourquoi] of r.leurres) {
        if (!v || !Number.isFinite(v.n / v.d) || vus.some(x => memeValeur(x, v))) continue;
        vus.push(v);
        leurres.push({ texte: ecrireFrac(v), pourquoi });
        if (leurres.length >= 3) break;
    }
    if (leurres.length < 2) return null;
    return { calcul: r.calcul, juste: ecrireFrac(r.juste), leurres };
}

/**
 * REMPLIR LES PROPOSITIONS D'UNE QUESTION avec ce qu'on a lu. Ce que le
 * professeur a déjà écrit RESTE : on complète les cases vides, sans doublon,
 * et la bonne réponse calculée est cochée si on l'ajoute.
 */
export function remplirAvecLeCalcul(question, lu, n = 8) {
    const q = JSON.parse(JSON.stringify(question));
    const ecrites = q.propositions.filter(p => String(p.texte).trim());
    const deja = new Set(ecrites.map(p => String(p.texte).replace(/\s+/g, '').replace(/[−-]/g, '-')));
    const cle = (t) => String(t).replace(/\s+/g, '').replace(/[−-]/g, '-');
    const nouvelles = [{ texte: lu.juste, juste: true, pourquoi: '' },
        ...lu.leurres.map(l => ({ texte: l.texte, juste: false, pourquoi: l.pourquoi }))]
        .filter(p => !deja.has(cle(p.texte)));
    // LA BONNE RÉPONSE NE TOMBE PAS TOUJOURS EN A : on la glisse à un rang
    // qui dépend de l'énoncé, le même à chaque clic.
    let h = 0;
    for (const c of String(q.texte)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const juste = nouvelles.findIndex(p => p.juste);
    if (juste >= 0 && nouvelles.length > 1) {
        const [j] = nouvelles.splice(juste, 1);
        nouvelles.splice(h % (nouvelles.length + 1), 0, j);
    }
    // PAS PLUS QUE LE QCM N'EN VEUT (remarque 106 : « 4 par défaut ») — mais
    // jamais au prix de la bonne réponse : couper la liste au rang voulu la
    // perdait quand elle tombait au bout. On garde la bonne, puis les leurres
    // dans leur ordre, jusqu'au compte.
    const place = Math.max(0, Math.min(8, Math.max(n, ecrites.length)) - ecrites.length);
    const laBonne = nouvelles.find(p => p.juste);
    const gardees = new Set([...(laBonne ? [laBonne] : []), ...nouvelles.filter(p => !p.juste)].slice(0, place));
    q.propositions = [...ecrites, ...nouvelles.filter(p => gardees.has(p))];
    while (q.propositions.length < 2) q.propositions.push({ texte: '', juste: false, pourquoi: '' });
    return q;
}

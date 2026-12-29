// LES OUTILS DU CHAPITRE 5 DE LA CINQUIÈME, « Les fractions » (pages 41 à 50) : le calcul exact sur les fractions, que chaque verifier() emploie, et quelques tracés partagés.
// Une fraction est un couple [numérateur, dénominateur], jamais un nombre à virgule : un tiers plus un sixième fait un demi, pas 0,49999.
import { alea, n1, suite } from './kit.mjs'; import { frac } from './maths.mjs';
export { alea, n1, suite }; export { boucle, boules, caillou, doux, oval, piste, rect } from './outils-2F.mjs';
export const RIEN = 'stroke="none"';
/** Les aplats d'une page. En couleurs : la forme, avec ou sans trait (o.trait) ; sur la photocopie : blanche (ou le gris donné), toujours cernée d'encre. (Repris du lot 4-B, recopié ici : ses outils changent encore.)
 *  F un tracé, R un rond, V un ovale, Q un rectangle, T un tube (un trait épais, cerné), L un trait à l'encre, D ce qui ne paraît qu'en couleurs. */
export const aplats = (K, o = {}) => { const nb = K.nb, t = (e) => nb ? K.o(e ?? o.nb ?? 3.4) : o.trait ? K.o(e ?? o.trait) : e ? K.o(e) : RIEN, f = (c, g) => nb ? g : c;
  return { F: (d, c, g = '#ffffff', e) => K.p(d, f(c, g), t(e)), R: (x, y, r, c, g = '#ffffff', e) => K.ro(x, y, r, f(c, g), t(e)), V: (x, y, a, b, c, g = '#ffffff', e) => K.ov(x, y, a, b, f(c, g), t(e)), Q: (x, y, w, h, c, rx = 0, g = '#ffffff', e) => K.r(x, y, w, h, f(c, g), rx, t(e)),
    T: (d, e, c, g = '#ffffff') => (nb || o.trait ? K.p(d, 'none', K.o(e + 2 * (nb ? o.nb ?? 3.4 : o.trait))) : '') + K.p(d, 'none', K.o(e, '', f(c, g))), L: (d, e = 4, c = K.encre, g = '#111111', q = '') => K.p(d, 'none', K.o(e, q, f(c, g))), D: (s) => nb ? '' : s }; };
/** Une étoile à n branches ; k : le creux ; a : la rotation en degrés. */
export const etoile = (x, y, r, n = 5, k = .45, a = -90) => 'M' + Array.from({ length: 2 * n }, (_, i) => { const t = a * Math.PI / 180 + i * Math.PI / n, R = i % 2 ? r * k : r; return `${n1(x + R * Math.cos(t))} ${n1(y + R * Math.sin(t))}`; }).join('L') + 'Z';
const pgcd = (a, b) => b ? pgcd(b, a % b) : Math.abs(a);
/** La fraction irréductible ; somme, différence, égalité, comparaison (négatif : a < b). */
export const irr = ([a, b]) => { const d = pgcd(a, b); return [a / d, b / d]; }, plus = (...L) => L.reduce(([a, b], [c, d]) => irr([a * d + c * b, b * d]), [0, 1]), moins = ([a, b], [c, d]) => irr([a * d - c * b, b * d]), pareil = ([a, b], [c, d]) => a * d === b * c, compare = ([a, b], [c, d]) => a * d - c * b;
/** L'étiquette qui porte cette valeur, et elle seule. T : [[[a, b], lettre], …] ; deux étiquettes de même valeur, ou aucune, et la page est fausse. */
export const cherche = (T, f) => { const L = T.filter(([g]) => pareil(g, f)); if (L.length !== 1) throw new Error(`${f.join(' sur ')} : ${L.length} étiquettes`); return L[0][1]; };
/** L'aire d'un polygone. */
export const aire = (P) => Math.abs(P.reduce((s, [x, y], i) => { const [X, Y] = P[(i + 1) % P.length]; return s + x * Y - X * y; }, 0)) / 2;
/** Un secteur de disque de a à b degrés (0 en haut, sens des aiguilles), en points tous les trois degrés : son aire est exactement proportionnelle à son angle. */
export const secteur = (r, a, b, x = 0, y = 0) => { const n = Math.round((b - a) / 3), P = suite(n + 1, i => { const t = (a + i * (b - a) / n - 90) * Math.PI / 180; return [x + r * Math.cos(t), y + r * Math.sin(t)]; }); return b - a >= 360 ? P : [[x, y], ...P]; };
export const ligne = (P) => 'M' + P.map(([x, y]) => n1(x) + ' ' + n1(y)).join('L') + 'Z';
/** « 3 + deux cinquièmes », ou « un demi + un tiers » : des termes (nombre ou fraction) et des signes, sur une ligne centrée en (x, y). Rend du svg. */
export const calcul = (K, x, y, L, z = 40, o = {}) => { const w = L.map(t => Array.isArray(t) ? Math.max(...t.map(v => String(v).length)) * z * .58 + z * .2 : /^[+\u2212=]$/.test(t) ? z * .62 : String(t).length * z * .58), e = (o.e ?? .2) * z, T = w.reduce((a, b) => a + b, 0) + e * (L.length - 1); let X = x - T / 2; return L.map((t, i) => { const c = X + w[i] / 2; X += w[i] + e; return Array.isArray(t) ? frac(K, c, y, t[0], t[1], z, o) : K.t(c, y + z * .03, t, z * (o.k || 1.1), o); }).join(''); };

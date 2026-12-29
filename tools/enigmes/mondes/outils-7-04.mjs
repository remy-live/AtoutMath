// LES OUTILS DU CHAPITRE 4 DU LIVRE DE QUATRIÈME, « Fractions : multiplier, diviser » (pages 31 à 40) : le calcul exact sur les fractions, et l'écriture en colonnes d'un calcul entier.
// UN CALCUL est une liste de morceaux : un signe (« + », « − », « × », « : », « ( », « ) »), un nombre écrit (« 0,5 »), ou un couple [haut, bas] pour une fraction.
// C'est la même liste qu'on DESSINE (ligne) et qu'on CALCULE (vaut) : la page et sa preuve ne peuvent pas se contredire. Une valeur est un couple d'entiers [a, b], jamais un nombre à virgule : un tiers n'est pas 0,333.
import { n1, suite } from './kit.mjs'; import { frac } from './maths.mjs';
export { mele, melange } from './kit.mjs'; export { FR, frac, nb } from './maths.mjs'; export { ombre, titre } from './outils-6-10.mjs';
export { alea, boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, n1, oval, part, rect, RIEN, semis, seul, suite, vers } from './outils-5-16.mjs';
const pgcd = (a, b) => b ? pgcd(b, a % b) : Math.abs(a);
export const exige = (ok, quoi) => { if (!ok) throw new Error(quoi); return ok; };
/** La fraction irréductible, dénominateur positif. */
export const irr = ([a, b]) => { exige(b, 'dénominateur nul'); const d = pgcd(a, b) * Math.sign(b); return [a / d || 0, b / d]; };
export const plus = ([a, b], [c, d]) => irr([a * d + c * b, b * d]), moins = ([a, b], [c, d]) => irr([a * d - c * b, b * d]), fois = ([a, b], [c, d]) => irr([a * c, b * d]), inverse = ([a, b]) => irr([b, a]), sur = (p, q) => fois(p, inverse(q));
/** Égalité ; comparaison (négatif : p < q) ; la fraction est-elle écrite sous sa forme irréductible ? */
export const compare = (p, q) => { const [a, b] = irr(p), [c, d] = irr(q); return a * d - c * b; }, pareil = (p, q) => compare(p, q) === 0, reduite = ([a, b]) => pgcd(+a, +b) === 1;
/** Un nombre écrit (« −0,5 », 4) ou un couple → sa valeur exacte. */
export const lu = (t) => { if (Array.isArray(t)) return sur(lu(t[0]), lu(t[1])); const m = String(t).replace(/[\s\u00a0\u202f]/g, '').match(/^(−?)(\d+)(?:,(\d+))?$/); exige(m, 'nombre illisible : ' + t); const d = m[3] || ''; return irr([(m[1] ? -1 : 1) * +(m[2] + d), 10 ** d.length]); };
/** La valeur exacte d'un calcul écrit, priorités comprises. vaut([[1, 2], '+', [3, 4], '×', [2, 3]]) → [1, 1]. o.gauche : l'erreur à prévoir, de gauche à droite sans priorités (les parenthèses, oui). */
export const vaut = (L, o = {}) => { let i = 0; const T = Array.isArray(L) && !(L.length === 2 && L.every(x => /^−?\d+$/.test(String(x)))) ? L : [L];
  const atome = () => { const t = T[i++]; if (t === '(') { const v = somme(); exige(T[i++] === ')', 'parenthèse ouverte'); return v; } return lu(t); };
  const op = (s, a, b) => s === '+' ? plus(a, b) : s === '−' ? moins(a, b) : s === '×' ? fois(a, b) : sur(a, b);
  const terme = () => { let v = atome(); while (T[i] === '×' || T[i] === ':') { const s = T[i++]; v = op(s, v, atome()); } return v; };
  const somme = () => { let v = o.gauche ? atome() : terme(); while (i < T.length && T[i] !== ')') { const s = T[i++]; exige(/^[+−×:]$/.test(s), 'signe attendu, lu : ' + s); v = op(s, v, o.gauche ? atome() : terme()); } return v; };
  const v = somme(); exige(i === T.length, 'calcul illisible'); return irr(v); };
/** L'étiquette qui porte cette valeur, et elle seule. T : [[nombre écrit, lettre], …] ; deux étiquettes de même valeur, ou aucune, et la page est fausse. */
export const cherche = (T, v) => { const L = T.filter(([c]) => pareil(lu(c), v)); exige(L.length === 1, `${v.join(' sur ')} : ${L.length} étiquettes`); return L[0][1]; };
/** La largeur approchée d'un nombre au corps z : les chiffres en .58, la virgule en .3, l'espace en .24 ; o.k l'ajuste à une écriture plus large. */
export const large = (s, z, k = 1) => [...String(s)].reduce((w, c) => w + (/[,.]/.test(c) ? .3 : /[ \u00a0\u202f]/.test(c) ? .24 : .58), 0) * z * k;
/** Une fraction en colonnes dont la barre dépasse à peine de ses nombres. o.ec : l'écart entre la barre et le milieu des nombres, en part du corps (.6) ; plus petit, elle tient dans une étiquette basse. */
export const colonne = (K, x, y, a, b, z = 40, o = {}) => { const w = Math.max(large(a, z, o.k), large(b, z, o.k)) + z * .24, ec = o.ec ?? .6; return `<g class="frac">${K.t(x, y - z * ec, a, z, o)}${K.t(x, y + z * (ec + .05), b, z, o)}<path d="M${n1(x - w / 2)} ${n1(y)}H${n1(x + w / 2)}" stroke="${o.f || K.encre}" stroke-width="${n1(z * .085)}" stroke-linecap="round"/></g>`; };
const TIRET = /^[+−×:=()]$/;
/** Un calcul entier sur une ligne, centré en (x, y) (ou partant de x si o.a === 'start') ; e : l'air entre deux morceaux, en part du corps. Signes et parenthèses sont DESSINÉS : toujours au milieu, à hauteur de la barre, et de la bonne taille. Rend { svg, w, X: le milieu de chaque morceau }. */
export const ligne = (K, x, y, L, z = 40, o = {}) => { const f = o.f || K.encre, haut = L.some(Array.isArray), lar = (t) => Array.isArray(t) ? Math.max(large(t[0], z, o.k), large(t[1], z, o.k)) + z * .24 : t === '(' || t === ')' ? z * .26 : t === ':' ? z * .16 : TIRET.test(t) ? z * .46 : large(t, z, o.k), w = L.map(lar);
  const e = (i) => (L[i] === ')' || L[i - 1] === '(' ? .16 : o.e ?? .26) * z, T = w.reduce((s, v, i) => s + v + (i ? e(i) : 0), 0); let X = o.a === 'start' ? x : x - T / 2; const q = { ...o, a: undefined }, C = [], tr = `fill="none" stroke="${f}" stroke-width="${n1(z * .095)}" stroke-linecap="round" stroke-linejoin="round"`, r = z * .21;
  const svg = L.map((t, i) => { X += i ? e(i) : 0; const c = X + w[i] / 2; X += w[i]; C.push(c); if (Array.isArray(t)) return colonne(K, c, y, t[0], t[1], z, q); const h = haut ? z * 1.02 : z * .56;
    if (t === '(' || t === ')') { const s = t === '(' ? 1 : -1; return `<path d="M${n1(c + s * z * .1)} ${n1(y - h)}Q${n1(c - s * z * .2)} ${n1(y)} ${n1(c + s * z * .1)} ${n1(y + h)}" ${tr}/>`; }
    if (t === ':') return `<circle cx="${n1(c)}" cy="${n1(y - z * .17)}" r="${n1(z * .075)}" fill="${f}"/><circle cx="${n1(c)}" cy="${n1(y + z * .17)}" r="${n1(z * .075)}" fill="${f}"/>`;
    if (TIRET.test(t)) return `<path d="${{ '+': `M${n1(c - r)} ${n1(y)}H${n1(c + r)}M${n1(c)} ${n1(y - r)}V${n1(y + r)}`, '−': `M${n1(c - r)} ${n1(y)}H${n1(c + r)}`, '=': `M${n1(c - r)} ${n1(y - z * .11)}H${n1(c + r)}M${n1(c - r)} ${n1(y + z * .11)}H${n1(c + r)}`, '×': `M${n1(c - r * .8)} ${n1(y - r * .8)}L${n1(c + r * .8)} ${n1(y + r * .8)}M${n1(c + r * .8)} ${n1(y - r * .8)}L${n1(c - r * .8)} ${n1(y + r * .8)}` }[t]}" ${tr}/>`;
    return K.t(c, y + z * .04, t, z, q); }).join(''); return { svg, w: T, X: C }; };
/** Une pastille : un rond et sa lettre (ou son numéro). o : { f: fond, t: encre, F, z, e, w, dy } */
export const pastille = (K, x, y, s, r = 32, o = {}) => K.ro(x, y, r, K.nb ? '#ffffff' : o.f || '#ffffff', K.o(o.e || 3.6)) + K.t(x, y + (o.dy ?? r * .05), s, o.z || r * 1.36, { F: o.F, w: o.w || 700, f: K.nb ? '#111111' : o.t });
/** Trois signes de difficulté, dessinés par la page : dessin(plein). */
export const signes = (K, x, y, pas, dessin, vertical) => suite(3, i => K.g(x + (vertical ? 0 : i * pas), y + (vertical ? i * pas : 0), dessin(i < K.dur, i))).join('');
/** Une roue dentée de n dents, centrée en (0, 0) : r, le rayon où les dents se touchent ; h, la hauteur d'une dent ; a, sa rotation en degrés (une dent pointe dans la direction a). */
export const roue = (r, n, h = 14, a = 0) => { const p = 360 / n, P = (R, t) => { const u = (a + t) * Math.PI / 180; return `${n1(R * Math.cos(u))} ${n1(R * Math.sin(u))}`; }; return suite(n, i => { const t = i * p; return `${i ? 'L' : 'M'}${P(r - h * .55, t - p * .31)}L${P(r + h * .45, t - p * .17)}A${n1(r + h * .45)} ${n1(r + h * .45)} 0 0 1 ${P(r + h * .45, t + p * .17)}L${P(r - h * .55, t + p * .31)}A${n1(r - h * .55)} ${n1(r - h * .55)} 0 0 1 ${P(r - h * .55, t + p * .69)}`; }).join('') + 'Z'; };

/** Un membre souple (une trompe, un bras) qui sort du corps sans s'en détacher : P, les points de son axe ; a et b, sa largeur au départ et au bout. Rend { fond: la forme fermée, à remplir sans trait ; bord: ses deux côtés et son bout, ouverts à la racine ; pli(t, u, v): un pli en travers, à la proportion t, de u à v (−1 : un côté, 1 : l'autre) ; en(t): [x, y, ux, uy, demi-largeur] }. */
export const membre = (P, a, b) => { const q = (i) => P[Math.max(0, Math.min(P.length - 1, i))], N = 14 * (P.length - 1), pt = (t) => { const s = Math.max(0, Math.min(1, t)) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), k = s - i; return [0, 1].map(j => { const [A, B, C, D] = [q(i - 1)[j], q(i)[j], q(i + 1)[j], q(i + 2)[j]]; return .5 * (2 * B + (C - A) * k + (2 * A - 5 * B + 4 * C - D) * k * k + (3 * B - A - 3 * C + D) * k ** 3); }); };
  const en = (t) => { const [x, y] = pt(t), [u, v] = pt(t - .01), [U, V] = pt(t + .01), l = Math.hypot(U - u, V - v) || 1; return [x, y, (U - u) / l, (V - v) / l, (a + (b - a) * t) / 2]; }, c = (t, s) => { const [x, y, u, v, r] = en(t); return `${n1(x - v * r * s)} ${n1(y + u * r * s)}`; };
  const L = suite(N + 1, i => c(i / N, 1)), R = suite(N + 1, i => c(1 - i / N, -1)), bord = `M${L.join('L')}A${n1(b / 2)} ${n1(b / 2)} 0 0 0 ${R.join('L')}`; return { fond: bord + 'Z', bord, en, pli: (t, u, v) => { const [x, y, d, e, r] = en(t), p = (s) => `${n1(x - e * r * s)} ${n1(y + d * r * s)}`, m = (u + v) / 2; return `M${p(u)}Q${n1(x - e * r * m + d * 9)} ${n1(y + d * r * m + e * 9)} ${p(v)}`; } }; };

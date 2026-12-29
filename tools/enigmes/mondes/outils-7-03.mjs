// LES OUTILS DU CHAPITRE 3 DU LIVRE DE QUATRIÈME, « Fractions : simplifier, comparer, ajouter » (pages 21 à 30) : le calcul exact sur les nombres rationnels, et l'écriture en colonnes d'un calcul entier.
// UN CALCUL est une liste : un signe (« + », « − », « = »), un nombre écrit (« 0,4 »), ou un couple [haut, bas] pour une fraction, dont le haut et le bas sont eux-mêmes écrits (« (−3) », « 2 × (3 + 5) »).
// C'est la même liste qu'on DESSINE (ligne) et qu'on CALCULE (vaut) : la page et la preuve ne peuvent pas se contredire. Une fraction est un couple d'entiers, jamais un nombre à virgule : un tiers n'est pas 0,333.
import { n1, suite } from './kit.mjs'; import { FR, frac } from './maths.mjs';
export { FR, frac } from './maths.mjs'; export { alea, boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, n1, oval, part, rect, RIEN, semis, seul, suite, vers } from './outils-5-16.mjs';
const pgcd = (a, b) => b ? pgcd(b, a % b) : Math.abs(a);
/** La fraction irréductible, dénominateur positif ; somme, différence, égalité, comparaison (négatif : a < b). */
export const irr = ([a, b]) => { if (!b) throw new Error('dénominateur nul'); const d = pgcd(a, b) * Math.sign(b); return [a / d || 0, b / d]; };
export const plus = (...L) => L.reduce(([a, b], [c, d]) => irr([a * d + c * b, b * d]), [0, 1]), moins = ([a, b], [c, d]) => irr([a * d - c * b, b * d]), pareil = (p, q) => compare(p, q) === 0, compare = (p, q) => { const [a, b] = irr(p), [c, d] = irr(q); return a * d - c * b; };
export const exige = (ok, quoi) => { if (!ok) throw new Error(quoi); };
/** Le numérateur et le dénominateur sont-ils premiers entre eux ? */
export const irreductible = ([a, b]) => pgcd(+lu(a)[0], +lu(b)[0]) === 1;
const texte = (L) => (Array.isArray(L) ? L : [L]).map(t => Array.isArray(t) ? `((${t[0]})÷(${t[1]}))` : t).join('');
/** La valeur exacte d'un calcul écrit : vaut(['−', [3, 4]]) → [-3, 4] ; vaut('−0,75') → [-3, 4]. */
export const vaut = (L) => { const s = texte(L), net = s.replace(/[\s\u00a0\u202f]/g, '').replace(/\u2212/g, '-').replace(/,/g, '.'), T = net.match(/\d+(?:\.\d+)?|[-+×÷()]/g) || []; if (T.join('') !== net) throw new Error('calcul illisible : ' + s); let i = 0;
  const atome = () => { if (T[i] === '-') { i++; const [a, b] = atome(); return [-a, b]; } if (T[i] === '(') { i++; const v = somme(); if (T[i++] !== ')') throw new Error('parenthèse : ' + s); return v; } const t = T[i++], d = (t.split('.')[1] || '').length; if (!/^\d/.test(t)) throw new Error('calcul illisible : ' + s); return irr([Math.round(+t * 10 ** d), 10 ** d]); };
  const terme = () => { let v = atome(); while (T[i] === '×' || T[i] === '÷') { const o = T[i++], w = atome(); v = o === '×' ? irr([v[0] * w[0], v[1] * w[1]]) : irr([v[0] * w[1], v[1] * w[0]]); } return v; }, somme = () => { let v = terme(); while (T[i] === '+' || T[i] === '-') v = T[i++] === '+' ? plus(v, terme()) : moins(v, terme()); return v; };
  const v = somme(); if (i !== T.length) throw new Error('calcul illisible : ' + s); return irr(v); };
const lu = (x) => vaut(String(x));
/** La largeur approchée d'un texte au corps z : les chiffres et les signes en .58, les parenthèses et la virgule en .32, l'espace en .24. o.k l'ajuste à une écriture plus large. */
export const large = (s, z, k = 1) => [...String(s)].reduce((w, c) => w + (/[(),.]/.test(c) ? .32 : /[ \u00a0\u202f]/.test(c) ? .24 : .58), 0) * z * k;
/** Une fraction en colonnes dont le trait dépasse à peine de ses nombres ; haut et bas peuvent être des calculs. Rend du svg. */
export const colonne = (K, x, y, a, b, z = 40, o = {}) => { const w = Math.max(large(a, z, o.k), large(b, z, o.k)) + z * .22, e = o.ec ?? .6; return `<g class="frac">${K.t(x, y - z * e, a, z, o)}${K.t(x, y + z * (e + .04), b, z, o)}<path d="M${n1(x - w / 2)} ${n1(y)}H${n1(x + w / 2)}" stroke="${o.f || K.encre}" stroke-width="${n1(z * .08)}" stroke-linecap="round"/></g>`; };
/** Un calcul entier sur une ligne, centré en (x, y) (ou partant de x si o.a === 'start') ; e : l'air entre deux morceaux, en part du corps ; em : l'air après un « − » de tête. Rend { svg, w }. Le « − » d'une fraction négative se dessine au milieu, à hauteur du trait : c'est un signe, jamais un tiret d'attache. */
export const ligne = (K, x, y, L, z = 40, o = {}) => { const w = L.map(t => Array.isArray(t) ? Math.max(large(t[0], z, o.k), large(t[1], z, o.k)) + z * .22 : /^[+−]$/.test(t) ? z * .46 : large(t, z * (o.g || 1), o.k)), e = (i) => (i && L[i - 1] === '−' && (i === 1 || /^[+−=(]$/.test(L[i - 2])) ? o.em ?? .26 : o.e ?? .24) * z, T = w.reduce((s, v, i) => s + v + (i ? e(i) : 0), 0); let X = o.a === 'start' ? x : x - T / 2; const q = { ...o, a: undefined };
  return { w: T, svg: L.map((t, i) => { X += i ? e(i) : 0; const c = X + w[i] / 2; X += w[i]; return Array.isArray(t) ? colonne(K, c, y, t[0], t[1], z, q) : /^[+−]$/.test(t) ? `<path d="M${n1(c - z * .22)} ${n1(y)}H${n1(c + z * .22)}${t === '+' ? `M${n1(c)} ${n1(y - z * .22)}V${n1(y + z * .22)}` : ''}" stroke="${o.f || K.encre}" stroke-width="${n1(z * .095)}" stroke-linecap="round"/>` : K.t(c, y + z * .03, t, z * (o.g || 1), q); }).join('') }; };
/** Une fraction, avec son signe devant s'il le faut : signee(K, x, y, [-2, 3], z). */
export const signee = (K, x, y, [a, b], z = 40, o = {}) => ligne(K, x, y, a < 0 ? ['−', [-a, b]] : [[a, b]], z, o).svg;
/** Dans un paragraphe (consigne, solution) : FRS(-2, 3) → « − deux tiers », le signe à hauteur du trait. */
export const FRS = (a, b) => a < 0 ? `<span style="white-space:nowrap">−\u2009${FR(-a, b)}</span>` : FR(a, b);
/** Une pastille : un rond et sa lettre (ou son numéro). o : { f: fond, t: encre, F, z, e, w, dy } */
export const pastille = (K, x, y, s, r = 32, o = {}) => K.ro(x, y, r, o.f || '#ffffff', K.o(o.e || 3.6)) + K.t(x, y + (o.dy ?? r * .05), s, o.z || r * 1.36, { F: o.F, w: o.w || 700, f: o.t });
/** L'étiquette qui porte cette valeur, et elle seule. T : [[calcul, lettre], …] ; deux étiquettes de même valeur, ou aucune, et la page est fausse. */
export const cherche = (T, v) => { const L = T.filter(([c]) => pareil(vaut(c), v)); if (L.length !== 1) throw new Error(`${v.join(' sur ')} : ${L.length} étiquettes`); return L[0][1]; };
/** UN CALCUL DONT DES NOMBRES SONT BARRÉS. On l'écrit mot à mot, une espace entre deux morceaux ; « ~5 » est barré, « _~5 » l'est aussi et se colle à ce qui précède (le 5 de 25). barre(…) le dessine, sansBarre(…) rend le calcul nu, que vaut() sait lire. */
export const sansBarre = (s) => s.replace(/[~_]/g, ''), morceaux = (s, z) => { let av = null; const L = s.split(' ').map(t => { const b = t.includes('~'), colle = t[0] === '_' || t === ')' || av === '('; av = sansBarre(t); return { t: av, b, colle, w: large(av, z) }; }); return { L, w: L.reduce((x, m, i) => x + m.w + (i && !m.colle ? z * .22 : 0), 0) }; };
export const barre = (K, x, y, s, z, o = {}) => { const { L, w } = morceaux(s, z); let X = x - w / 2; return L.map((m, i) => { X += i && !m.colle ? z * .22 : 0; const c = X + m.w / 2; X += m.w; return K.t(c, y, m.t, z, o) + (m.b ? `<path d="M${n1(c - m.w / 2 - z * .1)} ${n1(y + z * .4)}L${n1(c + m.w / 2 + z * .1)} ${n1(y - z * .44)}" fill="none" stroke="${o.trait || K.encre}" stroke-width="${n1(z * .1)}" stroke-linecap="round"/>` : ''); }).join(''); };
/** La fraction dont le haut et le bas portent des nombres barrés. Rend { svg, w }, centrée en (x, y). */
export const fractionBarree = (K, x, y, haut, bas, z, o = {}) => { const w = Math.max(morceaux(haut, z).w, morceaux(bas, z).w) + z * .3; return { w, svg: `<g class="frac">${barre(K, x, y - z * .66, haut, z, o)}${barre(K, x, y + z * .7, bas, z, o)}<path d="M${n1(x - w / 2)} ${n1(y)}H${n1(x + w / 2)}" stroke="${o.f || K.encre}" stroke-width="${n1(z * .08)}" stroke-linecap="round"/></g>` }; };

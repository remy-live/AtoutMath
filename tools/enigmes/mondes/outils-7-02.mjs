// LES OUTILS DU CHAPITRE 2 DU LIVRE DE QUATRIÈME, « Enchaîner les calculs » (pages 11 à 20) : lire une expression TELLE QU'ELLE EST ÉCRITE sur la page, la calculer, dire quelle opération passe en premier et laquelle passe en dernier.
// Tout part de la chaîne dessinée (« 5 − 2 × (−3) », avec le vrai signe moins, « × », « : » et « ² ») : verifier() relit ce que l'élève a sous les yeux, il n'y a pas de second jeu de données. Le décor reste dans chaque page.
import { n1 } from './kit.mjs'; import { RIEN } from './outils-5-16.mjs';
export { alea, lum, melange, mele, n1, suite } from './kit.mjs'; export { FR, nb } from './maths.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, RIEN, semis, seul, vers } from './outils-5-16.mjs';
export { signes } from './outils-6-15.mjs'; export { numero, ombre, pastille, titre } from './outils-6-10.mjs';
/** Une chose vraie, ou la page est fausse et le dit. */
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
/** L'arbre d'une expression. Un nœud : { op: 'n' | 'neg' | '+' | '−' | '×' | ':' | '²', v: sa valeur, a, b: ses enfants, i: la place du signe dans la chaîne }. Deux signes qui se suivent sans parenthèses (« 5 × −3 ») sont refusés : on ne l'écrit pas en classe. */
export const lis = (s) => { const T = [...s.matchAll(/\d+|[+−×:²()]|\S/g)].map(m => ({ t: m[0], i: m.index })); let p = 0; const vu = (...x) => p < T.length && x.includes(T[p].t), mal = (q) => { throw new Error(`« ${s} » : ${q}`); };
  const atome = () => { if (p >= T.length) mal('elle s\'arrête trop tôt'); if (vu('(')) { p++; const e = somme(); if (!vu(')')) mal('une parenthèse reste ouverte'); p++; return { ...e, par: true }; } const k = T[p++]; if (!/^\d+$/.test(k.t)) mal('« ' + k.t + ' » mal placé'); return { op: 'n', v: +k.t }; };
  const carre = () => { const a = atome(); if (!vu('²')) return a; const i = T[p++].i; return { op: '²', a, i, v: a.v * a.v }; };
  const produit = (a = carre()) => { while (vu('×', ':')) { const { t: op, i } = T[p++], b = carre(); if (op === ':' && (b.v === 0 || a.v % b.v)) mal('la division ne tombe pas juste'); a = { op, a, b, i, v: op === '×' ? a.v * b.v : a.v / b.v }; } return a; };
  const somme = () => { let a; if (vu('−')) { p++; const c = carre(); a = produit({ op: 'neg', a: c, v: -c.v }); } else a = produit(); while (vu('+', '−')) { const { t: op, i } = T[p++], b = produit(); a = { op, a, b, i, v: op === '+' ? a.v + b.v : a.v - b.v }; } return a; };
  const e = somme(); if (p < T.length) mal('« ' + T[p].t + ' » en trop'); return e; };
export const valeur = (s) => lis(s).v + 0;
const feuille = (e) => e.op === 'n' || (e.op === 'neg' && e.a.op === 'n'), parcours = (e, f) => { f(e); if (e.a) parcours(e.a, f); if (e.b) parcours(e.b, f); };
/** Les opérations d'une expression, dans l'ordre où on les lit : [{ op, i }]. Le signe d'un nombre négatif n'en est pas une. */
export const operations = (s) => { const R = []; parcours(lis(s), e => { if (!feuille(e) && e.op !== 'neg') R.push(e); }); return R.sort((a, b) => a.i - b.i); };
/** Le rang (0, 1, 2…) de l'opération qu'on effectue en premier ; refuse une expression où deux opérations peuvent commencer. */
export const premiere = (s) => { const L = operations(s), R = L.map((e, k) => [e, k]).filter(([e]) => feuille(e.a) && (!e.b || feuille(e.b))); if (R.length !== 1) throw new Error(`« ${s} » : ${R.length} opérations peuvent commencer`); return R[0][1]; };
/** Le nom d'une expression : celui de sa DERNIÈRE opération. */
export const nature = (s) => ({ '+': 'somme', '−': 'différence', '×': 'produit', ':': 'quotient' })[lis(s).op] || (() => { throw new Error('sans nom : ' + s); })();
/** Ce qu'on trouve en calculant de gauche à droite, sans priorités (les parenthèses, oui) : l'erreur à prévoir. */
export const gauche = (s) => { const T = s.replace(/[\s\u00a0]/g, ''); const lire = (t) => { const L = []; let p = 0; const nombre = () => { let m = 1; if (t[p] === '−') { m = -1; p++; } if (t[p] === '(') { let d = 0, q = p; do { if (t[q] === '(') d++; if (t[q] === ')') d--; q++; } while (d); const v = lire(t.slice(p + 1, q - 1)); p = q; return m * v; } const k = t.slice(p).match(/^\d+/)[0]; p += k.length; return m * +k; }; L.push(nombre()); while (p < t.length) { const o = t[p++], b = nombre(), a = L.pop(); L.push(o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : a / b); } return L[0]; }; return lire(T); };
/** Les morceaux d'une expression, pour la poser pièce par pièce : ['−7', '+', '4', '×', '(−2)', …]. Les parenthèses d'un calcul restent collées à leur nombre : « (3 », « 8) ». */
export const morceaux = (s) => { const L = operations(s).map(e => e.i), R = []; let d = 0; for (const i of L) { R.push(s.slice(d, i).trim(), s[i]); d = i + 1; } R.push(s.slice(d).trim()); return R; };
/** Une expression qui ne se coupe pas en fin de ligne. */
export const tenu = (s) => s.replace(/ /g, '\u00a0');
export const M = (p) => p.map(n1).join(' ');
/** Un signe d'opération DESSINÉ (et non écrit) : + − × : au même corps, au même gras, bien au milieu de sa pastille. r : la demi-largeur du signe ; e : son épaisseur. */
export const signe = (K, x, y, op, r = 13, e = 8, f = K.encre) => op === ':' ? K.ro(x, y - r * .62, e * .66, f, RIEN) + K.ro(x, y + r * .62, e * .66, f, RIEN) : K.p({ '+': `M${n1(x - r)} ${n1(y)}H${n1(x + r)}M${n1(x)} ${n1(y - r)}V${n1(y + r)}`, '−': `M${n1(x - r)} ${n1(y)}H${n1(x + r)}`, '×': `M${n1(x - r * .8)} ${n1(y - r * .8)}L${n1(x + r * .8)} ${n1(y + r * .8)}M${n1(x + r * .8)} ${n1(y - r * .8)}L${n1(x - r * .8)} ${n1(y + r * .8)}` }[op], 'none', K.o(e, '', f));
/** La forme d'une expression, sans ses parenthèses inutiles : deux écritures ont la même forme si elles disent le même calcul, dans le même ordre. */
export const forme = (e) => { const n = typeof e === 'string' ? lis(e) : e; return n.op === 'n' ? String(n.v) : n.op === 'neg' ? '-' + forme(n.a) : n.op === '²' ? `[${forme(n.a)}²]` : `[${forme(n.a)} ${n.op} ${forme(n.b)}]`; };
/** Une phrase (« Le produit de −3 par la somme de 5 et de −8 ») rendue à la même forme. Une phrase qui se lirait de deux façons ne passe pas : l'analyse avance mot à mot, sans retour. */
export const traduis = (phrase) => { let t = phrase.replace(/\u00a0/g, ' ').replace(/\.$/, '').toLowerCase().replace(/\bdu (produit|quotient|carré)/g, 'de le $1'); const mange = (m) => { if (!t.startsWith(m)) throw new Error(`« ${phrase} » : on attend « ${m} » devant « ${t} »`); t = t.slice(m.length); };
  const nom = () => { const M2 = t.match(/^(le produit de|le quotient de|la somme de|la différence entre) /); if (!M2) { const k = t.match(/^(−?)(\d+)/); if (!k) throw new Error('phrase obscure : ' + t); t = t.slice(k[0].length); return (k[1] ? '-' : '') + k[2]; } mange(M2[0]); const a = nom(), [lien, op] = { p: [' par ', '×'], q: [' par ', ':'], s: [' et de ', '+'], d: [' et ', '−'] }[M2[1].split(' ')[1][0]]; mange(lien); return `[${a} ${op} ${nom()}]`; };
  const r = nom(); if (t) throw new Error(`« ${phrase} » : il reste « ${t} »`); return r; };

// LES OUTILS DU CHAPITRE 6 DU LIVRE DE QUATRIÈME, « La racine carrée » (pages 51 à 60) : lire un calcul TEL QU'IL EST ÉCRIT (« √(9 + 16) », « (√7)² », « √(−4²) »), le calculer exactement, et le dessiner avec un vrai radical dont la barre couvre tout ce qui est dessous.
// C'est la même chaîne qu'on DESSINE (calcul) et qu'on CALCULE (vaut) : la page et sa preuve ne peuvent pas se contredire. Une valeur est exacte : un entier, ou { r: 30 } pour √30, jamais 5,477 ; et la racine d'un nombre négatif vaut IMPOSSIBLE, pas NaN.
import { n1, suite } from './kit.mjs';
export { alea, lum, melange, mele, n1, suite } from './kit.mjs'; export { nb } from './maths.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, RIEN, semis, seul, vers } from './outils-5-16.mjs'; export { ombre, signes, titre } from './outils-6-10.mjs';
/** Une chose vraie, ou la page est fausse et le dit. */
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
export const IMPOSSIBLE = 'impossible';
/** La racine carrée d'un entier, exacte : un entier, ou { r: n } si n n'est pas un carré parfait, ou IMPOSSIBLE. */
export const racineDe = (n) => { if (n < 0) return IMPOSSIBLE; const k = Math.round(Math.sqrt(n)); return k * k === n ? k : { r: n }; };
/** Les deux entiers qui encadrent √n (n n'est pas un carré parfait). */
export const encadre = (n) => { exige(typeof racineDe(n) === 'object', `√${n} n'est pas entre deux entiers`); const k = Math.floor(Math.sqrt(n)); return k * k < n && n < (k + 1) ** 2 ? [k, k + 1] : exige(false, 'encadrement de √' + n); };
const net = (s) => String(s).replace(/-/g, '−').replace(/[\s\u00a0\u202f]/g, '');
/** « √(9 + 16) » → un arbre : { t: 'n' | 'op' | '(' | '√', … , carre } */
const arbre = (s) => { const T = net(s).match(/\d+(?:,\d+)?|[√()²+−×:]/g) || []; let i = 0; if (T.join('') !== net(s)) throw new Error('calcul illisible : ' + s);
  const liste = () => { const L = []; while (i < T.length && T[i] !== ')') { const t = T[i++]; let q; if (t === '√') { if (T[i] === '(') { i++; q = { t, L: liste() }; if (T[i++] !== ')') throw new Error('parenthèse : ' + s); } else q = { t, L: [{ t: 'n', s: T[i++] }] }; } else if (t === '(') { q = { t, L: liste() }; if (T[i++] !== ')') throw new Error('parenthèse : ' + s); } else q = /\d/.test(t) ? { t: 'n', s: t } : { t: 'op', s: t }; if (T[i] === '²') { i++; q.carre = true; } L.push(q); } return L; };
  const L = liste(); if (i !== T.length) throw new Error('calcul illisible : ' + s); return L; };
/** La valeur exacte d'un calcul écrit, priorités comprises : vaut('√9 + √16') → 7 ; vaut('(√7)²') → 7 ; vaut('√(−4²)') → IMPOSSIBLE. */
export const vaut = (s) => { const calc = (L) => { let i = 0;
    const atome = () => { const q = L[i++]; if (!q || q.t === 'op') throw new Error('calcul illisible : ' + s); let v = q.t === 'n' ? +q.s.replace(',', '.') : calc(q.L); if (v === IMPOSSIBLE) return v; if (q.t === '√') { exige(typeof v === 'number', 'racine d\'une racine : ' + s); v = racineDe(v); } if (q.carre && v !== IMPOSSIBLE) v = typeof v === 'object' ? v.r : v * v; return v; };
    const deux = (a, b, f) => a === IMPOSSIBLE || b === IMPOSSIBLE ? IMPOSSIBLE : (exige(typeof a === 'number' && typeof b === 'number', 'on ne sait pas calculer ' + s), f(a, b)), signe = () => L[i]?.s === '−' && L[i].t === 'op' ? (i++, deux(0, signe(), (a, b) => a - b)) : atome();
    const terme = () => { let v = signe(); while (L[i]?.s === '×' || L[i]?.s === ':') { const o = L[i++].s; v = deux(v, signe(), (a, b) => o === '×' ? a * b : a / b); } return v; }; let v = terme(); while (L[i]?.s === '+' || L[i]?.s === '−') { const o = L[i++].s; v = deux(v, terme(), (a, b) => o === '+' ? a + b : a - b); } if (i !== L.length) throw new Error('calcul illisible : ' + s); return v; };
  return calc(arbre(s)); };
export const pareil = (a, b) => JSON.stringify(vaut(a)) === JSON.stringify(vaut(b));
/** Un calcul DESSINÉ, centré en (x, y) (ou partant de x si o.a === 'start'). z : le corps ; o : comme K.t, et k : la largeur de l'écriture (1 : un chiffre fait .58 du corps), e : l'air autour des signes, dy : de quoi descendre les chiffres d'une écriture haut perchée (en part du corps). Rend { svg, w }. Le radical est un trait : aucune de nos polices n'a le signe. */
export const calcul = (K, x, y, s, z = 48, o = {}) => { const f = o.f || K.encre, k = o.k || 1, ep = o.ep || z * .085, q = { ...o, a: undefined, f }, air = (o.e ?? .2) * z, tr = `fill="none" stroke="${f}" stroke-width="${n1(ep)}" stroke-linecap="round" stroke-linejoin="round"`, r = z * .2, larg = (t) => [...t].reduce((w, c) => w + (c === ',' ? .3 : c === '1' ? .46 : .58), 0) * z * k;
  const pose = (L, X0) => { let X = X0, svg = '', haut = .46; L.forEach((c, i) => { let w = 0;
      if (c.t === 'n') { w = larg(c.s); svg += K.t(X + w / 2, y + z * (o.dy ?? .04), c.s, z, q); }
      else if (c.t === 'op') { const unaire = c.s === '−' && (i === 0 || L[i - 1].t === 'op'); X += unaire ? (X0 ? z * .06 : 0) : air; const m = X + r; w = 2 * r; svg += c.s === ':' ? `<circle cx="${n1(m)}" cy="${n1(y - z * .17)}" r="${n1(z * .075)}" fill="${f}"/><circle cx="${n1(m)}" cy="${n1(y + z * .17)}" r="${n1(z * .075)}" fill="${f}"/>` : `<path d="${{ '+': `M${n1(m - r)} ${n1(y)}H${n1(m + r)}M${n1(m)} ${n1(y - r)}V${n1(y + r)}`, '−': `M${n1(m - r)} ${n1(y)}H${n1(m + r)}`, '×': `M${n1(m - r * .8)} ${n1(y - r * .8)}L${n1(m + r * .8)} ${n1(y + r * .8)}M${n1(m + r * .8)} ${n1(y - r * .8)}L${n1(m - r * .8)} ${n1(y + r * .8)}` }[c.s]}" ${tr}/>`; X += w; X += unaire ? z * .15 : air; w = 0; }
      else { const par = c.t === '(', d = par ? pose(c.L, X + z * .24) : pose(c.L, X + z * .54), h = d.haut + (par ? .06 : .16); w = d.w + (par ? z * .48 : z * .66); const H = z * h;
        if (par) svg += d.svg + [[X + z * .1, 1], [X + w - z * .1, -1]].map(([a, u]) => `<path d="M${n1(a + u * z * .09)} ${n1(y - z * .52)}Q${n1(a - u * z * .1)} ${n1(y)} ${n1(a + u * z * .09)} ${n1(y + z * .52)}" ${tr}/>`).join('');
        else svg += d.svg + `<path d="M${n1(X + z * .02)} ${n1(y + z * .06)}L${n1(X + z * .13)} ${n1(y - z * .02)}L${n1(X + z * .27)} ${n1(y + z * .46)}L${n1(X + z * .44)} ${n1(y - H)}H${n1(X + w - z * .03)}" ${tr}/>`; haut = Math.max(haut, h); }
      if (c.carre) { const e = o.exp || z * .64; svg += K.t(X + w + e * .3, y - z * .4, '2', e, q); w += e * .6; haut = Math.max(haut, .4 + e / z * .42); } X += w; }); return { svg, w: X - X0, haut }; };
  const L = arbre(s), w = pose(L, 0).w; return { svg: `<g class="calcul">${pose(L, o.a === 'start' ? x : x - w / 2).svg}</g>`, w }; };
/** Une racine DANS UNE SOLUTION : RAC(25), RAC('9 + 16'). Le signe est un aplat découpé, sa barre un filet ; le texte caché « √( … ) » reste pour qui lit sans les traits (le document de Rémy, une voix).
 *  C'est ce texte que relit `egalites` (maths.mjs) : « √25 = 5 » est refait à chaque épreuve, comme n'importe quelle égalité. */
export const RAC = (s) => { const c = /[+−×]/.test(String(s)), z = (t) => `<span style="font-size:0">${t}</span>`; return `<span style="white-space:nowrap"><span style="display:inline-block;width:.62em;height:1.12em;margin-right:-.03em;vertical-align:-.17em;background:currentColor;clip-path:polygon(0 58%,24% 46%,48% 80%,88% 0,100% 0,100% 6%,95% 6%,52% 100%,43% 100%,19% 56%,3% 63%)">${z('√' + (c ? '(' : ''))}</span><span style="display:inline-block;border-top:.067em solid currentColor;line-height:1.05;padding:0 .08em 0 .06em">${s}</span>${c ? z(')') : ''}</span>`; };
/** Une pastille : un rond et sa lettre (ou son numéro). o : { f: fond, t: encre, F, z, e, w, dy } */
export const pastille = (K, x, y, s, r = 32, o = {}) => K.ro(x, y, r, K.nb && !o.garde ? '#ffffff' : o.f || '#ffffff', K.o(o.e || 3.6)) + K.t(x, y + (o.dy ?? r * .05), s, o.z || r * 1.36, { F: o.F, w: o.w || 700, f: K.nb ? '#111111' : o.t });
/** Ce qu'on entoure à la solution : un liseré blanc, puis la couleur du corrigé, sur le tracé d. */
export const cerne = (K, d, e = 7) => K.corr(K.p(d, 'none', K.o(e + 7, '', '#ffffff')) + K.p(d, 'none', K.o(e, '', K.nb ? '#555555' : K.ROUGE)));
/** n points sur un cercle ; a : le premier, en degrés (−90 : le haut). */
export const tour = (x, y, r, n, a = -90) => suite(n, i => { const t = (a + i * 360 / n) * Math.PI / 180; return [x + r * Math.cos(t), y + r * Math.sin(t)]; });

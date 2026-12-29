// LES OUTILS DU CHAPITRE 10 DU LIVRE DE SIXIÈME, « La proportionnalité » (pages 91 à 100) : la quatrième valeur, calculée en entiers, et ce que plusieurs pages dessinent (titre d'affiche, pastille, fil). Le décor et les personnages restent dans chaque page.
// Tout nombre est lu dans l'écriture DESSINÉE (« 2,5 », « 1 200 ») et compté en millièmes entiers : jamais 0.1 * 3 = 0.30000000000000004.
import { n1 } from './kit.mjs';
export { alea, melange, mele, n1, suite } from './kit.mjs'; export { FR, frac } from './maths.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, RIEN, semis, vers } from './outils-5-16.mjs';
/** Une chose vraie, ou la page est fausse et le dit. */
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
/** Le seul élément de L qui vérifie f ; sinon, l'énigme est fausse. */
export const seul = (L, f, quoi = 'réponse') => { const R = L.filter(f); if (R.length !== 1) throw new Error(`${quoi} : ${R.length} possibles`); return R[0]; };
/** « 1 200 », « 2,5 » ou 7 → des millièmes entiers. */
export const lire = (s) => { const t = String(s).replace(/[\s\u00a0\u202f]/g, '').replace('.', ','); if (!/^\d+(,\d{1,3})?$/.test(t)) throw new Error('nombre illisible : ' + s); const [a, b = ''] = t.split(','); return +(a + b.padEnd(3, '0')); };
/** Des millièmes entiers → le nombre à la française : 2500 → « 2,5 », 1200000 → « 1 200 ». */
export const dit = (m) => { const e = String(Math.floor(m / 1000)).replace(/\B(?=(\d{3})+$)/g, '\u202f'), d = String(m % 1000).padStart(3, '0').replace(/0+$/, ''); return e + (d ? ',' + d : ''); };
/** Si a donne b, et que c'est proportionnel, c donne… (en écriture française). Refuse ce qui ne tombe pas juste au millième. */
export const donne = ([a, b], c) => { const n = lire(b) * lire(c); if (n % lire(a)) throw new Error(`${c} : le compte n'est pas juste`); return dit(n / lire(a)); };
export const pareil = (a, b) => lire(a) === lire(b);
/** Un titre d'affiche : l'ombre franche, le liseré, la lettre. o : comme K.t, plus { ombre, dx, dy, bord, be }. Sur la photocopie : la lettre noire, sans ombre. */
export const titre = (K, x, y, s, z, o = {}) => { const nb = K.nb, be = o.be ?? z * .12, q = (f, e) => `stroke="${f}" stroke-width="${n1(e)}" stroke-linejoin="round" paint-order="stroke" ${o.q || ''}`; return (o.ombre && !nb ? K.decor(K.t(x + (o.dx ?? 5), y + (o.dy ?? 7), s, z, { ...o, f: o.ombre, q: q(o.ombre, be) })) : '') + K.t(x, y, s, z, { ...o, f: nb ? '#111111' : o.f, q: o.bord ? q(nb ? '#ffffff' : o.bord, be) : o.q }); };
/** Une lettre dans sa pastille. o : { fond, F, w, z, e, f, dy } */
export const pastille = (K, x, y, l, r = 28, o = {}) => K.ro(x, y, r, K.nb ? '#ffffff' : o.fond || '#ffffff', K.o(o.e ?? 3.6)) + K.t(x, y + r * .05 + (o.dy || 0), l, o.z || r * 1.5, { F: o.F, w: o.w || 700, f: o.f });
/** Un rond de numéro : blanc sur couleur ; en photocopie, noir sur blanc. */
export const numero = (K, x, y, n, r = 26, f = '#111111', o = {}) => K.ro(x, y, r, K.nb ? '#ffffff' : f, K.o(o.e ?? 3.6)) + K.t(x, y + r * .05 + (o.dy || 0), n, o.z || r * 1.45, { F: o.F, w: o.w || 700, f: K.nb ? '#111111' : o.t || '#ffffff' });
/** Trois signes de difficulté, dessinés par la page : dessin(plein, i). */
export const signes = (K, x, y, pas, dessin, vertical) => [0, 1, 2].map(i => K.g(x + (vertical ? 0 : i * pas), y + (vertical ? i * pas : 0), dessin(i < K.dur, i))).join('');
/** Un fil souple de [x0, y0] à [x1, y1], cerné de la couleur du fond pour qu'on voie qui passe dessus. */
export const fil = (K, d, f, e, fond) => K.p(d, 'none', K.o(K.nb ? e + 7 : e + 11, '', K.nb ? '#ffffff' : fond)) + K.p(d, 'none', K.o(e + 3)) + K.p(d, 'none', K.o(K.nb ? e - 1 : e, '', K.nb ? '#c9c9c9' : f));
/** Une ombre plate, qui n'existe pas sur la photocopie. */
export const ombre = (K, d, dx = 7, dy = 9, q = .22, f = '#000000') => K.nb ? '' : K.g(dx, dy, K.p(d, f, `stroke="none" opacity="${q}"`));
/** Une route de A à B dont la longueur dessinée est exactement `long` : une onde de k demi-vagues, plus ou moins ample. Rend { d, en(t) → [x, y, dx, dy], long }. s : le côté où elle part (1 ou −1). */
export const route = (A, B, long, k = 2, s = 1) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L]; if (L > long) throw new Error(`route impossible : ${Math.round(L)} à vol d'oiseau pour ${long}`);
  const N = 72, pts = (a) => Array.from({ length: N + 1 }, (_, i) => { const t = i / N, h = s * a * Math.sin(Math.PI * k * t) * (k > 1 ? Math.sin(Math.PI * t) ** .5 : 1); return [A[0] + u[0] * L * t - u[1] * h, A[1] + u[1] * L * t + u[0] * h]; }), mes = (P) => P.slice(1).reduce((q, p, i) => q + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
  let a = 0, b = 400; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (mes(pts(m)) < long) a = m; else b = m; } const P = pts(a); return { d: 'M' + P.map(p => p.map(n1).join(' ')).join('L'), long: mes(P), en: (t) => { const i = Math.max(1, Math.min(N - 1, Math.round(t * N))), v = [P[i + 1][0] - P[i - 1][0], P[i + 1][1] - P[i - 1][1]], l = Math.hypot(...v); return [...P[i], v[0] / l, v[1] / l]; } }; };

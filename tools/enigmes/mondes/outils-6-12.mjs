// LES OUTILS DU CHAPITRE 12 DE SIXIÈME, « Les aires » (pages 111 à 120) : des aires comptées en nombres entiers et relues sur les figures DESSINÉES, des unités d'aire, des titres d'enseigne.
// Le crayon, les cotes et les lacets viennent du chapitre 13 de cinquième, qu'on emprunte sans l'ouvrir. Le décor et les personnages restent dans chaque page.
import { n1, suite } from './kit.mjs';
export { n1, suite }; export { nb } from './maths.mjs'; export { RIEN, aire, boucle, boules, caillou, cote, courbe, crayon, dist, doux, droit, etoile, oval, rect, semees, semis, trace, vers } from './outils-5-13.mjs';
/** Une chose vraie, ou la page est fausse et le dit. */
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
/** Le seul élément de L qui vérifie f. */
export const seul = (L, f, quoi = 'réponse') => { const R = L.filter(f); if (R.length !== 1) throw new Error(`${quoi} : ${R.length} possibles`); return R[0]; };
export const distincts = (L, quoi = 'valeurs') => { if (new Set(L.map(String)).size !== L.length) throw new Error(quoi + ' en double : ' + L); return L; };
/** Les unités d'aire en cm² : un carré de 1 dm de côté contient 10 rangées de 10 carrés de 1 cm. */
export const CM = { cm: 1, dm: 10, m: 100 }, enCm2 = (v, u) => Math.round(v * CM[u.replace('²', '')] ** 2 * 1e6) / 1e6;
/** Un titre d'affiche : l'ombre franche, le liseré, la lettre. o : comme K.t, plus { ombre, dx, dy, bord, be, nb, nbb : l'encre et le liseré de la photocopie }. */
export const enseigne = (K, x, y, s, z, o = {}) => { const nb = K.nb, be = o.be ?? z * .12, q = (f, e) => `stroke="${f}" stroke-width="${n1(e)}" stroke-linejoin="round" paint-order="stroke" ${o.q || ''}`; return (o.ombre && !nb ? K.decor(K.t(x + (o.dx ?? 5), y + (o.dy ?? 7), s, z, { ...o, f: o.ombre, q: q(o.ombre, be) })) : '') + K.t(x, y, s, z, { ...o, f: nb ? o.nb || '#111111' : o.f, q: o.bord ? q(nb ? o.nbb || '#ffffff' : o.bord, be) : o.q || '' }); };
/** La réponse là où la page la veut : L = [[x, y], …], le coin haut gauche de chaque case de côté c ; fond(x, y, c, i) la dessine, la lettre de la solution se pose par-dessus. */
export const casesEn = (K, L, c, fond, o = {}) => `<g class="cases">${L.map(([x, y], i) => (fond ? fond(x, y, c, i) : K.r(x, y, c, c, '#ffffff', o.rx ?? 8, K.o(4))) + K.corr(K.t(x + c / 2 + (o.dx || 0), y + c / 2 + (o.dy ?? 2), K.P.reponse[i], o.z || c * .7, { F: o.F, w: o.w || 700, f: o.f || K.ROUGE }))).join('')}</g>`;
/** Un timbre dentelé : le tracé d'un rectangle w × h (coin en x, y) dont les bords sont mordus de demi-ronds de rayon r, tous les pas. */
export const dentele = (x, y, w, h, r = 5) => { const cx = Math.max(2, Math.round(w / (r * 3.2))), cy = Math.max(2, Math.round(h / (r * 3.2))), px = w / cx, py = h / cy, q = (n) => Array(n).fill(0); return `M${n1(x)} ${n1(y)}` + q(cx).map(() => `h${n1(px / 2 - r)}a${r} ${r} 0 0 0 ${2 * r} 0h${n1(px / 2 - r)}`).join('') + q(cy).map(() => `v${n1(py / 2 - r)}a${r} ${r} 0 0 0 0 ${2 * r}v${n1(py / 2 - r)}`).join('') + q(cx).map(() => `h${n1(-px / 2 + r)}a${r} ${r} 0 0 0 ${-2 * r} 0h${n1(-px / 2 + r)}`).join('') + q(cy).map(() => `v${n1(-py / 2 + r)}a${r} ${r} 0 0 0 0 ${-2 * r}v${n1(-py / 2 + r)}`).join('') + 'Z'; };

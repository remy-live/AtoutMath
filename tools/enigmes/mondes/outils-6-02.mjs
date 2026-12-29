// LES OUTILS DU CHAPITRE 2 DU LIVRE DE SIXIÈME, « Les nombres décimaux » (pages 11 à 20) : le crayon, quelques tracés, et de quoi compter des décimaux SANS virgule flottante
// (0,1 + 0,2 n'y fait pas 0,30000000000000004) : un nombre est toujours un entier de dix-millièmes. Le décor et les personnages restent dans chaque page.
import { alea, n1, suite } from './kit.mjs';
export { alea, n1, suite } from './kit.mjs'; export { boucle, boules, caillou, doux, oval, rect } from './outils-2F.mjs'; export { FR, frac } from './maths.mjs';
export { RIEN, casesA, courbe, crayon, etoile, part, semis, seul, vers } from './outils-5-16.mjs'; export { calcul } from './outils-5-05.mjs';

/** « 4,107 » → 41 070 dix-millièmes. Un nombre qui en demanderait davantage est refusé. */
export const dm = (s) => { const [e, d = ''] = String(s).replace(/[\s\u00a0\u202f]/g, '').split(/[,.]/); if (!/^\d+$/.test(e) || !/^\d{0,4}$/.test(d)) throw new Error('décimal illisible : ' + s); return +e * 10000 + +(d.padEnd(4, '0')); };
/** 41 070 dix-millièmes → « 4,107 ». */
export const ecrit = (n) => { if (!Number.isInteger(n) || n < 0) throw new Error('pas un entier de dix-millièmes : ' + n); const e = String(Math.floor(n / 10000)).replace(/\B(?=(\d{3})+$)/g, '\u202f'), d = String(n % 10000).padStart(4, '0').replace(/0+$/, ''); return e + (d ? ',' + d : ''); };
/** Une valeur mesurée sur le dessin (en pixels) : elle doit tomber juste sur une graduation, à un dixième de pixel près. pas : ce que vaut un trait, en dix-millièmes ; c : ses pixels. */
export const lireTrait = (px, c, pas, a = 0) => { const k = px / c; if (Math.abs(k - Math.round(k)) * c > .1) throw new Error(`le repère tombe entre deux traits (${k})`); return a + Math.round(k) * pas; };
/** L'unique élément de L pour qui f vaut v ; sinon l'énigme est fausse. */
export const unique = (L, f, v, quoi = '') => { const R = L.filter(x => f(x) === v); if (R.length !== 1) throw new Error(`${quoi} ${v} : ${R.length} réponses`); return R[0]; };
/** Toutes les valeurs sont différentes : une valeur double, et deux lettres seraient justes. */
export const distincts = (L, quoi = 'valeurs') => { if (new Set(L).size !== L.length) throw new Error('deux ' + quoi + ' égales : ' + L.join(' ')); return L; };

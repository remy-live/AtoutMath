// LA FAMILLE D DE LA SUITE (rébus, dingbats, images) : un alphabet en gros tuyau et un poussin.
// L'alphabet : chaque lettre est une ligne dans un carré de 1 sur 1, qu'on étire, qu'on aplatit ou qu'on plie SANS changer l'épaisseur du trait — ce qu'une police ne sait pas faire,
// et c'est justement ce que demandent les mots qui jouent leur sens (pages 3 et 19).
import { n1 } from '../huit/kit.mjs';
const O = 'M.5 0C.82 0 1 .22 1 .5C1 .78 .82 1 .5 1C.18 1 0 .78 0 .5C0 .22 .18 0 .5 0Z', E = 'M1 0L0 0L0 1L1 1M0 .5L.82 .5', P = 'M0 1L0 0L.52 0C1.1 0 1.1 .56 .52 .56L0 .56';
/** [largeur, tracé] : la largeur est une part de la hauteur. */
export const LETTRES = { A: [.8, 'M0 1L.5 0L1 1M.19 .66L.81 .66'], B: [.6, 'M0 .47L.52 .47C1.02 .47 .98 0 .52 0L0 0L0 1L.54 1C1.12 1 1.12 .47 .52 .47'], C: [.7, 'M1 .2C.86 .06 .72 0 .55 0C.2 0 0 .22 0 .5C0 .78 .2 1 .55 1C.72 1 .86 .94 1 .8'], D: [.7, 'M0 0L.4 0C.8 0 1 .22 1 .5C1 .78 .8 1 .4 1L0 1Z'], E: [.52, E], F: [.52, 'M1 0L0 0L0 1M0 .5L.84 .5'],
  G: [.76, 'M.95 .18C.82 .05 .7 0 .54 0C.2 0 0 .22 0 .5C0 .78 .2 1 .54 1C.84 1 1 .84 1 .55L.62 .55'], I: [0, 'M0 0L0 1'], L: [.5, 'M0 0L0 1L1 1'], M: [.84, 'M0 1L0 0L.5 .62L1 0L1 1'], N: [.7, 'M0 1L0 0L1 1L1 0'], O: [.82, O], P: [.6, P], Q: [.82, O + 'M.64 .7L1 1.08'], R: [.62, P + 'M.5 .56L1 1'],
  S: [.6, 'M.93 .15C.8 .03 .66 0 .5 0C.18 0 .04 .12 .04 .26C.04 .62 1 .4 1 .74C1 .92 .8 1 .5 1C.3 1 .12 .95 0 .82'], T: [.7, 'M0 0L1 0M.5 0L.5 1'], U: [.68, 'M0 0L0 .6C0 .88 .2 1 .5 1C.8 1 1 .88 1 .6L1 0'], V: [.8, 'M0 0L.5 1L1 0'] };
/** Le tracé d'une lettre, étiré à w sur h, son coin haut gauche en (x, y). */
export const trace = (l, x, y, w, h) => { let i = 0; return LETTRES[l][1].replace(/-?\d*\.?\d+/g, (v) => i++ % 2 ? n1(y + v * h) : ' ' + n1(x + v * w)); };
/** Un tuyau le long d'un tracé : le bord bleu nuit, l'intérieur, un filet de lumière. e : son épaisseur. */
export const tuyau = (K, d, e = 16, f = '#fff') => ['stroke="' + K.encre + '" stroke-width="' + n1(e + 6.4), 'stroke="' + f + '" stroke-width="' + n1(e)].map(s => `<path d="${d}" fill="none" ${s}" stroke-linejoin="round" stroke-linecap="round"/>`).join('');
/** Où se pose chaque lettre d'un mot entre les abscisses a et b : [lettre, x gauche, largeur]. h : la hauteur de la ligne, e : le tuyau, j : le jour entre deux lettres. On resserre ou l'on étire les lettres, jamais le tuyau. */
export const poser = (mot, a, b, h, e = 16, j = 9) => { const L = [...mot], c = (b - a - L.length * (e + 6.4) - j * (L.length - 1)) / (h * L.reduce((q, l) => q + LETTRES[l][0], 0) || 1); let u = a; return L.map((l) => { const w = LETTRES[l][0] * h * c, q = [l, u + e / 2 + 3.2, w]; u += w + e + 6.4 + j; return q; }); };
/** Un mot entier entre a et b, debout sur y. */
export const mot = (K, s, a, b, y, h, e = 16, j = 9, f) => poser(s, a, b, h, e, j).map(([l, u, w]) => tuyau(K, trace(l, u, y - h - e / 2 - 3.2, w, h), e, f)).join('');
/** Le poussin, (0, 0) sous ses pattes, 52 de haut, tourné vers la droite. o : { a : la tête penche, aile : 'haut', pattes : 'court' | 'plie' | 0, oeil : 'rond' | 'croix' | 'clos', bec : 'ouvert' } */
export const poussin = (K, x, y, k = 1, o = {}) => { const J = K.c('jaune'), R = K.c('rouge'), q = K.o(3);
  const pat = o.pattes === 0 ? '' : o.pattes === 'court' ? K.p('M-6 -8L-14 -2L-20 -6M6 -8L14 -1L20 -5', 'none', K.o(3)) : o.pattes === 'plie' ? K.p('M-7 -9L-16 -5L-8 0H-2M6 -9L15 -5L7 0H14', 'none', K.o(3)) : K.p('M-5 -8V0H2M5 -8V0H12', 'none', K.o(3));
  return K.g(x, y, pat + K.p('M-15 -20L-27 -25L-19 -33Z', J, q) + K.p('M0 -52C15 -52 21 -42 20 -28C19 -13 11 -6 0 -6C-12 -6 -19 -14 -19 -26C-19 -42 -12 -52 0 -52Z', J, q)
    + K.g(2, -36, K.p('M-3 -15q-5 -7 1 -11M0 -15q2 -7 8 -6', 'none', K.o(2.6)) + (o.bec === 'ouvert' ? K.p('M16 -5L30 -7L17 1ZM17 1L27 8L14 8Z', R, K.o(2.6)) : K.p('M17 -6L30 0L16 6Z', R, K.o(2.6))) + (o.oeil === 'croix' ? K.p('M4 -6l7 7M11 -6l-7 7', 'none', K.o(2.6)) : o.oeil === 'clos' ? K.p('M4 -1q4 -5 8 0', 'none', K.o(2.6)) : o.oeil === 'rond' ? K.ro(7, -3, 6, '#fff', K.o(2.4)) + K.ro(8.5, -3, 2.4, K.encre, '') : K.ro(8, -3, 3, K.encre, '')), 1, o.a || 0)
    + (o.aile === 'haut' ? K.p('M4 -26C-2 -40 -16 -50 -32 -50C-32 -36 -22 -20 -6 -17Z', '#fff', K.o(2.6)) + K.p('M-24 -43L-14 -34', 'none', K.o(2)) : K.p('M4 -29C6 -17 -6 -11 -17 -16C-12 -19 -11 -24 -11 -30Z', '#fff', K.o(2.6))), k, o.t || 0, o.miroir ? -k : k); };

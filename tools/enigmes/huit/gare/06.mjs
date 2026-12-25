// LES VOYAGES — la durée entre un départ et une arrivée, puis du plus court au plus long. Piège : soustraire comme si une heure avait cent minutes
// (11 h 35 − 10 h 50 = 85) donne un AUTRE rangement ; verifier() s'en assure.
import { dire, duree, H, loco, rail, wagon } from './outils.mjs';
const T = [['O', H(7, 55), H(9, 10)], ['E', H(11, 50), H(13, 35)], ['T', H(9, 5), H(9, 55)], ['N', H(13, 40), H(14, 45)], ['E', H(10, 50), H(11, 35)], ['T', H(16, 15), H(17, 45)]];
const D = T.map(t => t[2] - t[1]), RANG = T.map((_, i) => i).sort((a, b) => D[a] - D[b]), cent = m => Math.floor(m / 60) * 100 + m % 60;
export default { nom: 'Les voyages', reponse: 'ET NOTE', etoiles: 3, niveau: '6e', maths: ['calculer une durée', 'ranger'], h: 592,
  phrase: 'Combien de temps dure chaque voyage ? Écris-le sur le wagon vide, puis range les lettres, du voyage le plus court au plus long.', pouce: 'De 8 h 50 à 9 h 20 : 10 minutes pour aller à 9 h, puis 20 minutes. En tout, 30 minutes.',
  verifier: () => { const S = [...D].sort((a, b) => a - b); if (S.some((d, i) => i && d - S[i - 1] < 5)) throw new Error('durées trop proches'); const f = T.map((t, i) => [cent(t[2]) - cent(t[1]), t[0]]).sort((a, b) => a[0] - b[0]).map(q => q[1]).join(''), s = RANG.map(i => T[i][0]).join(''); if (f === s) throw new Error('le piège ne se voit pas'); return s.slice(0, 2) + ' ' + s.slice(2); },
  marque: (K, i) => { const l = 7 + i * 4.6; return K.p(`M${-l} -9V11M${l} -9V11`, 'none', K.o(3)) + K.li(-l, 1, l, 1, 4.4); },
  dessin: (K) => { const p = 92.6, y0 = 34, coul = ['rouge', 'bleu', 'vert', 'orange', 'violet', 'cyan'];
    const panneau = (x, y, m) => K.r(x + 54, y - 34, 10, 34, K.c('gris'), 0, K.o(2.6)) + K.r(x, y - 76, 118, 46, K.c('creme'), 8, K.o(3.2)) + K.t(x + 59, y - 52, dire(m), 28, { w: 800 });
    return [['départ', 61], ['durée', 205], ['arrivée', 579]].map(([s, x]) => K.t(x, 14, s, 24, { w: 600 })).join('') + T.map(([c, a, b], i) => { const y = y0 + (i + 1) * p - 9; return rail(K, 2, 638, y) + panneau(2, y, a) + panneau(520, y, b)
      + wagon(K, 136, y, 138, 72, 0, 'blanc') + wagon(K, 290, y, 82, 72, 0, coul[i]) + K.ro(331, y - 41, 19, '#fff', K.o(2.6)) + K.t(331, y - 40, c, 27, { w: 800 }) + loco(K, 387, y, .76, 1, coul[i]) + [[466, 80, 5], [452, 82, 3.6]].map(([x, v, r]) => K.ro(x, y - v, r, '#fff', K.o(2))).join('') + K.corr(K.t(205, y - 41, duree(D[i]), 28, { w: 800, f: K.ROUGE }) + K.num(136, y - 66, RANG.indexOf(i) + 1, 16)); }).join(''); },
  etapes: ['Le train de 10 h 50 : 10 minutes pour aller à 11 h, puis 35 minutes jusqu’à 11 h 35. Le voyage dure 45 minutes : c’est le plus court, E.', `Ensuite : ${RANG.slice(1).map(i => `${T[i][0]}, ${duree(D[i])}`).join(' ; ')}.`, 'Attention : une heure a 60 minutes, pas 100. On passe par l’heure pile.'] };

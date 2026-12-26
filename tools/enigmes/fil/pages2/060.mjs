// LE MOT DE LA FIN — huit réponses du livre retrouvent leur ligne dans une grille en escalier, et la colonne épaisse se lit de haut en bas.
// Le piège : CADENAS et CITERNE ont tous deux un E en quatrième, CRAVATE et PHARAON un A en troisième ; on place d'abord ce qui n'a qu'une place, puis on barre.
import cravate from './022.mjs'; import licorne from './024.mjs'; import pharaon from './047.mjs'; import hamac from './028.mjs'; import parasol from './003.mjs'; import tambour from './009.mjs'; import cadenas from './055.mjs'; import citerne from './053.mjs';
// Une ligne par réponse, de haut en bas : l'énigme, le rang de la lettre qui tombe dans la colonne, le rang de la lettre déjà écrite.
const C = [[22, cravate, 2, 0], [24, licorne, 0, 5], [47, pharaon, 0, 2], [28, hamac, 0, 3], [3, parasol, 3, 0], [9, tambour, 3, 5], [55, cadenas, 3, 6], [53, citerne, 2, 3]];
const FIL = [5, 2, 7, 0, 4, 1, 3, 6]; // l'ordre des photos sur le fil : ni celui du livre, ni celui de la grille
const U = 50, X0 = 98, Y0 = 152, COL = 3;
/** Toutes les façons de ranger les huit mots : la longueur et la lettre écrite, rien d'autre. */
export const rangements = () => { const M = C.map(c => c[1].reponse), R = [], va = (L) => { const i = L.length; if (i === C.length) { R.push(L); return; } M.forEach((m, k) => { if (!L.includes(k) && m.length === M[i].length && m[C[i][3]] === M[i][C[i][3]]) va([...L, k]); }); }; va([]); return R; };
const cube = (K, x, y, l, a, f) => K.g(x, y, K.poly([[-19, -17], [-9, -27], [29, -27], [19, -17]], '#fff', K.o(3)) + K.poly([[19, -17], [29, -27], [29, 11], [19, 21]], '#fff', K.o(3)) + K.r(-19, -17, 38, 38, f, 3, K.o(3.4)) + K.t(0, 3, l, 28, { w: 800 }), 1, a);
export default { nom: 'Le mot de la fin', reponse: 'ALPHABET', dur: 4, maths: ['logique', 'ordonner'], mecanisme: 'la grille des réponses', h: 562, source: 'nouveau',
  intro: 'Huit réponses de ce livre sont accrochées au fil. Une par ligne, selon sa longueur et la lettre déjà écrite. Ensuite, la colonne au bord épais parle toute seule.', pouce: 'Un seul mot a cinq lettres, un seul finit par S. Barre chaque photo placée.',
  verifier: () => { const R = rangements(); if (R.length !== 1) throw new Error(R.length + ' rangements possibles'); for (const [, P] of C) if (P.verifier() !== P.reponse) throw new Error(P.reponse + ' a changé'); return R[0].map((k, i) => C[k][1].reponse[C[i][2]]).join(''); },
  marque: (K, i) => K.t(0, 2, i + 1, 26, { w: 800, f: K.nb ? '#111' : '#e8503b' }),
  image: (K) => cube(K, -22, 22, 'A', 0, K.c('jaune')) + cube(K, 22, 22, 'B', 0, '#fff') + cube(K, -2, -21, 'C', 0, K.c('rose')),
  // un clap de cinéma : c'est la fin
  decor: (K) => K.ro(6, -122, 100, K.c('paille'), 'stroke="none"') + K.r(-92, -132, 190, 124, '#fff', 8, K.o(4.4)) + K.hach([[70, -122], [92, -122], [92, -16], [70, -16]], 6, 1.6) + K.p('M-92 -96H98M-92 -52H70M-30 -96V-52M24 -96V-52', 'none', K.o(2.4)) + K.t(3, -29, 'FIN', 34, { w: 800 })
    + ['', 0].map((q, i) => { const n = 5, l = 190, h = 32, s = (a, y) => K.g(-92, y, K.r(0, 0, l, h, '#fff', 5, K.o(4)) + Array.from({ length: n }, (_, j) => K.poly([[8 + j * 37 + (i ? 14 : 0), h], [26 + j * 37 + (i ? 14 : 0), h], [26 + j * 37 + (i ? 0 : 14), 0], [8 + j * 37 + (i ? 0 : 14), 0]], K.c('rouge'), K.o(2.4))).join(''), 1, a); return i ? s(0, -132) : s(-17, -168); }).join('') + K.ro(-84, -140, 7, K.encre, 'stroke="none"') + K.p('M112 -176l18 -12M118 -152l22 -2M98 -196l8 -20', 'none', K.o(3.4)),
  dessin: (K) => { let s = '', ligne = (x) => 14 + 9 * Math.sin(x / 640 * Math.PI);
    s += K.p(`M-6 14Q320 ${14 + 2 * 9} 646 14`, 'none', `stroke="${K.nb ? '#111' : K.c('rouge')}" stroke-width="4" stroke-linecap="round"`);
    FIL.forEach((k, i) => { const x = 40 + i * 80, P = C[k][1]; s += K.g(x, ligne(x), K.r(-36, 0, 72, 96, '#fff', 6, K.o(3)) + K.g(0, 38, P.image(K), .6) + K.t(0, 82, C[k][0], 19.5, { w: 800 }) + K.r(-5, -10, 10, 19, K.nb ? '#fff' : K.c('jaune'), 3, K.o(2)), 1, [-3, 2, -2, 3][i % 4]); });
    C.forEach(([, P, p, q], i) => { const y = Y0 + i * U; s += K.t(X0 - 34, y + U / 2, i + 1, 26, { w: 800, f: K.nb ? '#111' : '#e8503b' });
      [...P.reponse].forEach((l, j) => { const x = X0 + (COL - p + j) * U; s += K.r(x, y, U, U, j === p ? K.c('jaune') : '#fff', 0, K.o(2)) + (j === q ? K.t(x + U / 2, y + U / 2 + 1, l, 30, { w: 800 }) : K.corr(K.t(x + U / 2, y + U / 2 + 1, l, 30, { w: 800, f: K.ROUGE }))); }); });
    return s + K.r(X0 + COL * U, Y0, U, C.length * U, 'none', 5, K.o(6)); },
  etapes: ['HAMAC est le seul mot de cinq lettres : ligne 4. CADENAS est le seul qui finit par S : ligne 7. TAMBOUR est le seul qui a un U en sixième : ligne 6.', 'Ligne 8, il faut un E en quatrième : CADENAS est déjà pris, c’est CITERNE. Alors LICORNE va en 2, CRAVATE en 1, PHARAON en 3 et PARASOL en 5.', 'Dans la colonne, de haut en bas : A, L, P, H, A, B, E, T.'] };

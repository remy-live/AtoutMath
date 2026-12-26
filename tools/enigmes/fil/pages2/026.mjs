// LES MOULINETS — la marguerite du plan est devenue un moulinet : sept fleurs sous un « bouquet » donnaient la réponse. Toutes les lettres d'un mot sont sur les ailes, une par aile, mélangées
// par le vent. Le piège : les bouts de mots qui sautent aux yeux (BEAU, OIE, VIN, SEAU…) laissent des lettres de côté. Chaque ronde a été passée dans 323 000 mots, sans les accents : BALEINE,
// OISEAU, UNIVERS, QUILLE, UNIQUE, ECOLIER et TEMPETE sont seuls de leur sorte ; l'exemple LUNE aussi. verifier() le refait contre les mots écrits ici, voisins et faux amis compris.
import { cases, cle, ecrit } from '../outils2-C.mjs';
const RONDES = ['EABLNIE', 'AUEOIS', 'VISENUR', 'ELUQIL', 'QNIEUU', 'LRCEOIE', 'MTPEETE'], EX = ['EULN', 'LUNE'];
const LEXIQUE = `baleine baleines haleine banale label oiseau oiseaux sosie roseau univers universel vermine quille quilles qualité tuile unique uniques union inique écolier écoliers école éclair collier recoller colorier tempête température trempette
  empester peintre lapin livre orange tomate tortue tableau cochon mouton chapeau lumière étoile`.split(/\s+/).map(m => m.normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase());
const mot = (r) => { const L = LEXIQUE.filter(m => cle(m) === cle(r)); if (L.length !== 1) throw new Error(r + ' : ' + L); return L[0]; };
/** Le mot ne se lit pas en tournant, ni dans un sens ni dans l'autre : pas plus de deux lettres de suite. */
const suivies = (r, m) => { const n = r.length, T = [r + r, [...r + r].reverse().join('')]; for (let k = n; k > 1; k--) for (let i = 0; i + k <= n; i++) if (T.some(t => t.includes(m.slice(i, i + k)))) return k; return 1; };
export default { nom: 'Les moulinets', reponse: 'BOUQUET', dur: 3, maths: ['vocabulaire', 'méthode'], mecanisme: 'toutes les lettres, une seule fois', h: 590, source: 'nouveau',
  intro: 'Chaque moulinet portait un mot, une lettre par aile… et le vent a tout mélangé ! Retrouve les sept mots, sans oublier une aile, et garde leur première lettre.', pouce: 'Le Q sort presque toujours avec un U. Dans le 1, une bête immense vit dans la mer.',
  verifier: () => RONDES.map(r => { const m = mot(r); if (suivies(r, m) > 3) throw new Error(m + ' se lit sur ' + r); return m[0]; }).join(''), marque: (K, i) => K.g(0, -1, K.ro(0, 0, 16, K.c('jaune'), K.o(2.4)) + K.t(0, 1, i + 1, 22, { w: 800 })),
  image: (K) => { const o = K.o(4), R = K.c('rouge'), J = K.c('jaune'), fleur = (x, y, r, f) => K.suite(6, i => { const a = i * Math.PI / 3; return K.ro(x + r * Math.cos(a), y + r * Math.sin(a), r * .62, f, K.o(3)); }).join('') + K.ro(x, y, r * .62, K.nb ? '#fff' : f === J ? R : J, K.o(3));
    return K.p('M-34 -4C-48 -10 -48 -26 -44 -34C-34 -30 -26 -20 -26 -6ZM34 -4C48 -10 48 -26 44 -34C34 -30 26 -20 26 -6Z', '#fff', K.o(3)) + K.p('M-34 -4H34L10 30L18 48H-18L-10 30Z', '#fff', o) + K.p('M-14 0L-3 28M14 0L3 28', 'none', K.o(3)) + fleur(-19, -14, 11, J) + fleur(19, -14, 11, J) + fleur(0, -31, 12, R) + K.p('M-12 30H12', 'none', K.o(10)) + K.p('M-12 30H12', 'none', `stroke="${K.nb ? '#fff' : R}" stroke-width="4" stroke-linecap="round"`); },
  decor: (K) => { const o = K.o(4), B = '#fff', R = K.c('rouge'), J = K.c('jaune'); // la manche à air, gonflée par le vent
    return K.ro(-20, -130, 98, K.c('paille'), 'stroke="none"') + K.r(-98, -226, 11, 226, B, 4, o) + K.ro(-92.5, -232, 8, J, o) + K.p('M-124 0Q-92 -24 -60 0Z', B, o) + K.p('M-87 -216L-66 -218M-87 -164L-66 -162', 'none', o) + K.p('M-66 -222L90 -172Q100 -150 88 -132L-66 -154Z', B, o)
      + [[-66, -26], [14, 52]].map(([a, b], i) => { const h = (x) => -222 + (x + 66) * 50 / 156, q = (x) => -154 + (x + 66) * 22 / 154; return K.p(`M${a} ${K.n1(h(a))}L${b} ${K.n1(h(b))}Q${b + 11} ${K.n1((h(b) + q(b)) / 2)} ${b} ${K.n1(q(b))}L${a} ${K.n1(q(a))}Q${a + 11} ${K.n1((h(a) + q(a)) / 2)} ${a} ${K.n1(h(a))}Z`, R, o); }).join('') + K.ov(-66, -188, 9, 34, K.c('gris'), o)
      + K.p('M-20 -96H70Q92 -96 92 -112Q92 -124 80 -124M-40 -72H112Q132 -72 132 -56Q132 -44 120 -44M10 -48H64', 'none', K.o(4)); },
  dessin: (K) => { let s = ''; const M = RONDES.map(mot);
    /** Un moulinet : n ailes, la pointe au bord, le pli dans l'ombre ; une lettre droite sur chacune. */
    const moulin = (x, y, r, R, i, no) => { const n = R.length, d = 2 * Math.PI / n, q = (a, k) => K.n1(k * r * Math.cos(a)) + ' ' + K.n1(k * r * Math.sin(a)); let t = K.r(-3.5, 6, 7, r + (no ? 83 : 52), '#fff', 3, K.o(2.8));
      const bord = (k) => -Math.PI / 2 + (k - .55) * d; for (let k = 0; k < n; k++) { const a = bord(k); t += K.p(`M0 0L${q(a, 1)}C${q(a + d * .42, 1.1)} ${q(a + d * .95, .98)} ${q(a + d, .6)}Z`, '#fff', K.o(3)); }
      for (let k = 0; k < n; k++) { const a = bord(k); t += K.p(`M0 0L${q(a, 1)}Q${q(a + d * .34, .8)} ${q(a + d * .17, .4)}Z`, K.c(k % 2 ? 'jaune' : 'rouge'), K.o(2.4)); }
      for (let k = 0; k < n; k++) { const w = bord(k) + d * (n > 4 ? .585 : .6), v = r * (n > 6 ? .68 : n > 4 ? .66 : .6); t += K.t(v * Math.cos(w), v * Math.sin(w) + 1, R[k], n > 6 ? 25 : 27, { w: 800 }); }
      return K.g(x, y, t + K.ro(0, 0, 8, K.c('gris'), K.o(3)) + K.ro(0, 0, 2.4, K.encre, '')); };
    const pose = (i) => i < 3 ? [240 + i * 160, 79] : [80 + (i - 3) * 160, 375];
    s += K.exemple(6, 10, 144, 262, '') + moulin(78, 86, 62, EX[0], 0, 0) + cases(K, 4, 26, 226, 26, 32, { mot: EX[1], jaune: 0, f: K.encre, z: 25 });
    RONDES.forEach((r, i) => { const [x, y] = pose(i), n = r.length, l = n > 6 ? 21 : 23; s += moulin(x, y, 76, r, i, 1) + K.p(`M${x - 40} ${y + 163}h80`, 'none', K.o(3)) + cases(K, n, x - n * l / 2, y + 190, l, 30, { mot: K.sol ? M[i] : '', jaune: 0, z: 21 }) + K.ro(x - 56, y + 118, 16, K.c('jaune'), K.o(2.8)) + K.t(x - 56, y + 119, i + 1, 22, { w: 800 }); });
    return s; },
  etapes: ['Toutes les lettres servent, une seule fois : ' + RONDES.map(r => ecrit(mot(r))).join(', ') + '.', 'Les premières lettres, de 1 à 7, écrivent BOUQUET.'] };

// LE TOURNOI DES PETITS NOMBRES — six combats de grenouilles-sumos, deux nombres face à face ; le plus grand gagne, et sa lettre compte.
// Les pièges : −13 « plus grand » que −8, −1 que −0,9, et surtout les décimaux : −2,45 et −2,5, −3,08 et −3,1, −4,07 et −4,7 (on compare la partie décimale comme un entier, ou l'on oublie que les négatifs vont à l'envers).
// Unicité : verifier() relit les nombres ÉCRITS sur les bannières. Aucun autre mélange de vainqueurs ne donne un mot du dictionnaire : une seule erreur se voit.
import { RIEN, crayon, lu } from '../outils-5-03.mjs';
const COMBATS = [[['−13', 'O'], ['−8', 'T']], [['0', 'A'], ['−6', 'V']], [['−0,9', 'T'], ['−1', 'B']], [['−2,5', 'E'], ['−2,45', 'A']], [['−3,1', 'P'], ['−3,08', 'M']], [['−4,07', 'I'], ['−4,7', 'R']]];
const gagnant = ([a, b]) => { const x = lu(a[0]), y = lu(b[0]); if (x === y) throw new Error('combat nul'); return x > y ? 0 : 1; };
export default { nom: 'Le tournoi des petits nombres', reponse: 'TATAMI', dur: 2, maths: ['comparer des décimaux relatifs'], mecanisme: 'six duels, le plus grand gagne', monde: 'un tournoi de sumos-grenouilles, comme sur une vieille estampe japonaise', source: '5e, chapitre 3',
  police: 'zen-maru-gothic', polices: ['shippori-mincho', 'rubik'], C: { encre: '#1d1a24', papier: '#f4e7c9', soleil: '#dd4632', indigo: '#2c4a72', mousse: '#86a84f', argile: '#dcae72', corr: '#c4123f' }, NB: { papier: '#ffffff', soleil: '#dddddd', indigo: '#cccccc', mousse: '#ffffff', argile: '#ffffff' },
  consigne: 'À chaque combat, le plus grand nombre gagne. Barre le perdant, et écris la lettre du gagnant.',
  pouce: 'Sur une droite graduée, le plus grand est toujours à droite. Où est −2,5 ? Et −2,45 ?',
  verifier: () => COMBATS.map(c => c[gagnant(c)][1]).join(''),
  marque: (K, i) => K.r(-27, -27, 54, 54, K.nb ? '#fff' : '#dd4632', 9, K.o(3.4)) + K.t(0, 1, i + 1, 38, { F: 'rubik', w: 700, f: K.nb ? '#111' : '#fff8e6' }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, S = 'shippori-mincho', P = crayon(K, 4), n1 = K.n1, q = K.alea(27);
    // Le papier, le grand soleil rouge.
    let s = K.fond(c('papier')) + (nb ? '' : K.grain(.14, '#8a5a2a')) + K.ro(866, 118, 112, nb ? '#ffffff' : '#dd4632', nb ? K.o(3, '', '#999') : RIEN);
    // Les vagues en écailles, tout en bas.
    let v = ''; for (let j = 0; j < 7; j++) for (let i = 0; i < 16; i++) { const x = i * 76 + (j % 2 ? 38 : 0) - 40, y = 1296 + j * 32; v += [38, 26, 14].map((r, k) => K.ro(x, y + 38, r, nb ? '#ffffff' : ['#2c4a72', '#4b719c', '#2c4a72'][k], nb ? K.o(1.6, '', '#bbb') : K.o(2.4, '', '#f4e7c9'))).join(''); } s += K.dans('mer', '<path d="M-40 1262Q120 1236 260 1258T560 1256T840 1252T1100 1262V1494H-40Z"/>', (nb ? '' : K.r(-40, 1230, 1130, 420, '#2c4a72', 0, RIEN)) + v) + P.O('M-40 1494H1090V1640H-40Z', '#2c4a72');
    // Le titre au pinceau, le numéro et ses trois éventails.
    s += K.t(66, 109, 'Le tournoi', 94, { F: S, w: 800, a: 'start' }) + K.t(66, 186, 'des petits nombres', 60, { F: S, w: 800, a: 'start', halo: c('papier'), he: 10 }) + K.t(866, 104, K.n, 84, { F: S, w: 800, f: nb ? '#111' : '#fff8e6' }) + K.suite(3, i => K.g(816 + i * 50, 172, K.p('M0 16L-21 -8Q0 -27 21 -8Z', i < K.dur ? E : nb ? '#fff' : '#fff8e6', K.o(3.4)) + K.li(0, 16, 0, 26, 4))).join('');
    s += K.consigne(66, 224, 918, 112, { z: 43, w: 700, lh: 1.2, v: 'center', ls: -.8 }).replace('<div>', '<div>');
    // Les six combats.
    const X = [286, 764], Y = [606, 905, 1204];
    s += COMBATS.map((d, i) => { const x = X[i % 2], y = Y[Math.floor(i / 2)], g = gagnant(d);
      let r = (nb ? '' : K.ov(x + 5, y + 9, 222, 27, '#1d1a24', `${RIEN} opacity=".18"`)) + P.Fv(x, y, 222, 28, '#dcae72') + K.ov(x, y - 3, 204, 21, 'none', K.o(6, 'stroke-dasharray="17 9"', nb ? '#888' : '#a87436'));
      r += d.map(([n, l], k) => { const X1 = x + (k ? 112 : -112), dx = k ? 18 : -18; return K.g(X1, y, grenouille(K, P, i * 2 + k, l), k ? -.84 : .84, 0).replace(/scale\(([-.\d]+) ([-.\d]+)\)/, `scale(${k ? -.84 : .84} .84)`) + K.g(X1 + dx, y - 219, K.li(-88, -36, 88, -36, 8) + K.p('M-83 -34H83V30Q42 22 0 30T-83 30Z', nb ? '#fff' : '#fff8e6', K.o(4)) + K.t(0, -2, n, 46, { F: 'rubik', w: 700 })) + (k === g ? K.corr(K.ro(X1, y - 28, 34, 'none', K.o(9, '', K.ROUGE))) : K.corr(K.p(`M${X1 - 62} ${y - 14}L${X1 + 62} ${y - 158}`, 'none', K.rouge))); }).join('');
      return r + K.g(x, y - 224, this.marque(K, i)); }).join('');
    s += nb ? '' : K.suite(16, i => K.g(i % 2 ? q(505, 545) : q(-10, 60) + (i % 4 ? 0 : 985), q(330, 1230), K.p('M0 -8C7 -7 8 3 0 8C-8 3 -7 -7 0 -8Z', '#f0a6a0', RIEN), 1, q(0, 360))).join('');
    return s + K.cases(1356, { cote: 112, jeu: 36, z: 80, marque: 42, F: 'zen-maru-gothic', dessin: (x, y, w) => P.Fq(x - 8, y - 8, w + 16, w + 16, '#dcae72', 6, '#ffffff', 4) + K.r(x, y, w, w, '#ffffff', 4, K.o(3.6)) }) + K.pied({ z: 20, w: 700, f: nb ? '#111' : '#fff8e6' }); },
  etapes: ['Entre deux nombres négatifs, le plus grand est le plus proche de zéro : −8 bat −13, et 0 bat −6.', '−0,9 bat −1. Pour −2,5 et −2,45, écris −2,50 et −2,45 : c’est −2,45 qui gagne. De même −3,08 bat −3,10, et −4,07 bat −4,70.', 'Les lettres des gagnants : T, A, T, A, M, I. Sur un TATAMI, les grenouilles ne glissent plus.'] };
/** Une grenouille-sumo, accroupie, qui pousse vers la droite ; les pieds en (0, 0), 200 de haut. n : laquelle ; l : la lettre sur sa ceinture (redressée quand la grenouille est retournée). */
function grenouille(K, P, n, l) { const nb = K.nb, E = K.encre, D = (d, z = 3.8) => K.p(d, 'none', K.o(z)), dr = n % 2, f = ['#86a84f', '#5f9c8a', '#b7a13f', '#86a84f', '#5f9c8a', '#c07f45', '#a3b85a', '#6d8f3f', '#c07f45', '#5f9c8a', '#86a84f', '#b7a13f'][n], g = nb ? '#ffffff' : f, clair = '#f4e9b8', cein = n % 4 < 2 === (n % 2 === 0) ? '#2c4a72' : '#dd4632';
  const pied = (x) => P.F(`M${x - 34} 0Q${x - 38} -12 ${x - 22} -13Q${x - 18} -20 ${x - 4} -18Q${x + 8} -22 ${x + 16} -13Q${x + 32} -12 ${x + 30} 0Z`, f, '#ffffff');
  let s = P.Fv(-66, -34, 42, 30, f) + P.Fv(66, -34, 42, 30, f) + pied(-78) + pied(80) + P.T('M-52 -100C-96 -96 -100 -70 -78 -58', 22, f, '#ffffff', 4) + P.F('M-62 -20C-88 -60 -76 -124 0 -126C76 -124 88 -60 62 -20C40 2 -40 2 -62 -20Z', f) + P.F('M-44 -34C-58 -70 -44 -108 0 -108C44 -108 58 -70 44 -34Z', clair, '#ffffff', 3.4) + D('M-26 -92Q-14 -84 -4 -92M6 -92Q16 -84 28 -92', 3.2);
  // La ceinture, et la lettre dans sa boucle.
  s += P.F('M-74 -52Q0 -30 74 -52L68 -18Q0 6 -68 -18Z', cein, n % 3 ? '#dddddd' : '#ffffff') + `<g transform="scale(${dr ? -1 : 1} 1)">` + K.ro(0, -33, 31, nb ? '#fff' : '#fff8e6', K.o(4.4)) + K.t(0, -33, l, 46, { w: 900 }) + '</g>';
  // La tête : large bouche, deux yeux en bosse, un petit chignon.
  s += P.F('M-12 -184C-20 -200 -8 -212 4 -208C18 -208 20 -194 10 -184Z', '#1d1a24', '#111111') + P.Fr(-34, -178, 24, f) + P.Fr(34, -178, 24, f) + P.F('M-70 -146C-72 -180 -34 -186 0 -186C34 -186 72 -180 70 -146C66 -118 34 -110 0 -110C-34 -110 -66 -118 -70 -146Z', f);
  const dort = n === 5, mal = [0, 3, 6, 9, 10].includes(n); s += [-34, 34].map(x => dort ? D(`M${x - 13} -178Q${x} -168 ${x + 13} -178`, 4.6) : P.oeil(x, -178, 15, .9, .2, mal ? .4 : 0, f)).join('') + (mal ? D('M-54 -198L-20 -190M54 -198L20 -190', 5) : '');
  s += [['M-46 -142Q0 -118 46 -142', 0], ['M-44 -134Q0 -152 44 -134', 0], ['M-30 -140Q-20 -132 -8 -140T14 -140T36 -140', 0], ['M-40 -146H40Q34 -122 0 -122Q-34 -122 -40 -146Z', 1]][n % 4].map((d, k) => k === 0 ? K.p(d, [3].includes(n % 4) ? (nb ? '#dddddd' : '#8e2a2a') : 'none', K.o(4.4)) : '').join('') + D('M-6 -160v5M6 -160v5', 3.6) + P.O('M-60 -146a9 6 0 1 0 18 0a9 6 0 1 0 -18 0ZM42 -146a9 6 0 1 0 18 0a9 6 0 1 0 -18 0Z', '#e98a6a', 'opacity=".7"');
  return s + (n % 3 === 1 ? D('M-24 -168L-14 -162M24 -168L14 -162', 0.01) : '') + P.T('M54 -96C74 -104 88 -106 104 -108', 22, f, '#ffffff', 4) + P.F('M100 -124C112 -132 122 -128 120 -118C128 -112 126 -102 118 -100C116 -90 104 -88 98 -94Z', f); }

// LE PLANÉTAIRE — deux boules parties ensemble du trait rouge : le premier rendez-vous est au plus petit multiple commun des deux tours.
//
// « Alignées » ne suffirait pas : sur un même rayon, deux boules se rejoignent plus souvent qu'au trait de départ. La phrase dit donc
// « au trait rouge ». Ce ne sont pas de vraies planètes, et rien ne le laisse croire : les tours sont ceux d'une machine, en secondes.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, g, suite, hasard, rouge, rad, n1 } = K;
const M = [{ a: 24, b: 36, x: 272, y: 344, c: ['#d2553c', '#3f86c9'] }, { a: 16, b: 20, x: 778, y: 344, c: ['#3f9e76', '#e0a12f'] }, { a: 45, b: 60, x: 272, y: 806, c: ['#8a5ac0', '#3f9e76'] }, { a: 28, b: 42, x: 778, y: 806, c: ['#e0a12f', '#d2553c'] }];
const TABLE = [[12, 'A'], [36, 'R'], [60, 'E'], [70, 'N'], [72, 'P'], [80, 'U'], [84, 'S'], [105, 'T'], [144, 'C'], [160, 'O'], [180, 'I'], [320, 'M'], [360, 'L'], [864, 'D']], R = 178;
/** Le premier instant où les deux boules sont au trait : on fait tourner la machine seconde par seconde. */
const rdv = ({ a, b }) => { for (let s = 1; s < 1e5; s++) if (s % a === 0 && s % b === 0) return s; };
export default { n: 7, cle: 'p07', nom: 'Le planétaire', reponse: 'PUIS', teinte: '#8f6414', dur: 3, niveau: '3', geste: 'calculer', materiel: 'un crayon et un brouillon',
  maths: ['plus petit multiple commun', 'nombres premiers'],
  phrase: 'Deux boules partent ensemble du trait rouge. Au bout de combien de secondes y repassent-elles ensemble pour la première fois ?',
  verifier() { return M.map(m => { const v = rdv(m), l = TABLE.filter(k => k[0] === v); if (l.length !== 1) throw Error('pas dans le tableau : ' + v); return l[0][1]; }).join(''); },
  dessin() { const B = K.billet(this, { z: 25 }), P = K.planche(this, { hm: 48, cote: 84, gap: 26, marque: (i, x, y) => D.pastille(x, y, i + 1, 20, this.teinte) }), r = hasard(6); let T = '';
    // la rotonde vue d'en haut : un sol de marbre clair, et le jour qui tombe des hautes fenêtres
    const [E0, v0] = K.lin([[0, '#fbf3e4'], [1, '#efe1cb']], 0, 0, 1, 1); let F = D.DEFS + E0 + rr(0, 0, 1050, 1485, 0, v0); for (let i = -1; i < 12; i++) for (let j = -1; j < 16; j++) if ((i + j) % 2) F += D.poly([[i * 100 + 25, j * 100], [i * 100 + 125, j * 100 + 100], [i * 100 + 25, j * 100 + 200], [i * 100 - 75, j * 100 + 100]], ['#f3d9c4', '#f0d4c6', '#f5dfcc'][Math.floor(r() * 3)], '#d9bfa4', 1.4); F += K.texture(K.TOUT, 'marbre', .32);
    F += [[90, -30], [470, -30], [850, -30]].map(([x, y]) => D.jour([[x - 70, y], [x + 60, y], [x + 340, 1100], [x + 130, 1100]], .6, '#fffdf0')).join('');
    // au milieu, le train d'engrenages qui mène les quatre cadrans
    F += D.engrenage(525, 246, 38, 12, D.CUIVRE, 4) + D.engrenage(525, 340, 56, 17, D.LAITON, 4, { trous: 6 }) + D.engrenage(525, 440, 45, 14, D.CUIVRE, 9) + D.engrenage(525, 694, 62, 18, D.LAITON, 7, { trous: 6 }) + D.engrenage(525, 806, 52, 16, D.CUIVRE, 3) + D.engrenage(525, 908, 48, 14, D.LAITON, 6);
    const boule = (x, y, q, c) => { const [Q, u] = K.rdl([[0, '#ffffff'], [.25, K.clair(c, .45)], [.65, c], [1, D.ombre(c, .55)]], .35, .3, .8); return K.f('ombrePC', Q + ro(x, y, q, u, D.ombre(c, .6), 1.6)); };
    M.forEach((m, i) => { const { x, y } = m, r1 = 82, r2 = 136, [E, v] = K.rdl([[0, '#ffffff'], [.7, '#fdf5e0'], [1, '#e9d6ab']], .42, .38, .65);
      F += K.f('flou7', ro(x + 10, y + 18, R * 1.06, '#5a3413', '', 0, 'opacity=".35"')) + E + ro(x, y, R, v) + suite(60, k => { const a = rad(6 * k), e = k % 5 ? 7 : 13; return li(x + (R - 9) * Math.cos(a), y + (R - 9) * Math.sin(a), x + (R - 9 - e) * Math.cos(a), y + (R - 9 - e) * Math.sin(a), '#8a6a3a', k % 5 ? 1.4 : 2.8); }).join('') + D.anneau(x, y, R + 13, R - 3);
      // les deux pistes, avec le sens de la marche
      F += [r1, r2].map((q, k) => ro(x, y, q, 'none', '#d9b872', 13) + ro(x, y, q, 'none', D.ombre('#d9b872', .45), 1.4, `stroke-dasharray="${k ? '2 9' : '9 6'}"`) + suite(3, j => { const a = 30 + 108 * j + k * 26, w = rad(a), X = x + q * Math.cos(w), Y = y + q * Math.sin(w); return g(X, Y, p('M-6 -6L4 0L-6 6', 'none', '#7a5010', 3.4), 1, a + 90); }).join('')).join('');
      F += K.f('ombrePC', rr(x - 6, y - r2 + 4, 12, r2 + 20, 5, D.LAITON, D.ombre(D.LAITON, .6), 1.4)) + D.engrenage(x, y, 34, 12, '#e7bd62', 0, { trous: 0 }) + D.astre('soleil', x, y, 17) + boule(x, y - r1, 21, m.c[0]) + boule(x, y - r2, 21, m.c[1]);
      T += li(x, y - R - 12, x, y - r2 - 22, '#c62828', 7) + li(x, y - r2 + 22, x, y - r1 - 22, '#c62828', 7);
      const N = D.pastille(x - R + 4, y - R + 24, i + 1, 26, this.teinte); F += N.fond; T += N.trait;
      [[m.a, m.c[0], -118], [m.b, m.c[1], 118]].forEach(([s, c, dx], k) => { const X = x + dx, Y = y + R + 49; F += D.plaque(X, Y, 232, 68, { e: 4, vis: false, r: 10 }) + boule(X - 88, Y, 16, c); T += t(X + 18, Y - 15, k ? 'boule du dehors' : 'boule du dedans', 18, '#6b5030', 700) + t(X + 18, Y + 13, `un tour : ${s} s`, 25, K.ENC, 800); });
      T += rouge(rr(x - 62, y + 42, 124, 46, 9, '#fffdf4', K.ROUGE, 2.5) + t(x, y + 66, `${rdv(m)} s`, 30, K.ROUGE, 800)); });
    // le tableau
    TABLE.forEach(([v, L], i) => { const x = 92 + (i % 7) * 144.4, y = 1136 + Math.floor(i / 7) * 66; F += D.plaque(x, y, 136, 56, { e: 4, vis: false, r: 10 }) + rr(x + 9, y - 18, 2, 36, 0, '#c9b07a'); T += t(x - 27, y + 1, v, 28, K.ENC, 800) + t(x + 38, y + 1, L, 30, this.teinte, 800) + (M.some(m => rdv(m) === v) ? rouge(rr(x - 68, y - 28, 136, 56, 11, 'none', K.ROUGE, 5)) : ''); });
    F += D.rouleau(120, 1310, 170, -24) + D.compas(196, 1360, 110, 40, 60) + K.ico('cat', 920, 1390, 104, { m: 1 });
    return { fond: F + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Sous chaque cadran : le temps que met chaque boule pour faire un tour.', 'Le tableau porte aussi le produit, la somme et le double du bon nombre : ce sont des pièges.'],
  solution: '1 : multiples de 24 et de 36, le premier commun est 72, P. 2 : 16 et 20, 80, U. 3 : 45 et 60, 180, I. 4 : 28 et 42, 84, S.',
  pouces: ['Au cadran 1, à quelles secondes la boule du dedans repasse-t-elle au trait ? 24, 48…', 'Écris les multiples des deux nombres : le premier qui est dans les deux listes est la réponse.', 'Tu peux aussi décomposer : 24 = 2 × 2 × 2 × 3 et 36 = 2 × 2 × 3 × 3.'] };

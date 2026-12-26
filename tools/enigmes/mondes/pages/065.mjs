// UN CONTRAIRE POUR DEUX — un mot à gauche, un mot à droite, sans rapport entre eux ; au milieu, le seul mot qui soit le contraire des deux : VIEUX contre JEUNE et contre NEUF. La lettre de la case ronde est à garder.
// Le piège : s'arrêter au contraire d'un seul mot (ANCIEN contre NEUF, ÉCHOUER contre RÉUSSIR), que l'autre refuse ou qui n'a pas le bon nombre de lettres.
// L'unicité : CONTRE donne, pour chaque mot imprimé, tous les contraires qu'un enfant ou un dictionnaire peut proposer ; verifier() croise les deux listes avec le nombre de cases et n'admet qu'un mot par ligne.
const CONTRE = { ATTRAPER: 'RATER MANQUER LACHER LANCER PERDRE LIBERER RELACHER', 'RÉUSSIR': 'RATER ECHOUER MANQUER PERDRE', 'DÉBUT': 'FIN TERME BOUT SORTIE', 'ÉPAIS': 'FIN MINCE MAIGRE CLAIR LIQUIDE LEGER', JEUNE: 'VIEUX AGE ANCIEN VIEILLARD ADULTE', NEUF: 'VIEUX USE ANCIEN USAGE ABIME OCCASION',
  GAGNER: 'PERDRE ECHOUER RECULER DEPENSER', TROUVER: 'PERDRE CHERCHER EGARER', TORDU: 'DROIT PLAT RAIDE NORMAL', GAUCHE: 'DROIT DROITE ADROIT HABILE', 'COMPLIQUÉ': 'SIMPLE FACILE CLAIR AISE', DOUBLE: 'SIMPLE UNIQUE DEMI MOITIE SEUL' };
// [à gauche, à droite, nombre de cases, case ronde]
const L = [['ATTRAPER', 'RÉUSSIR', 5, 3], ['DÉBUT', 'ÉPAIS', 3, 2], ['JEUNE', 'NEUF', 5, 0], ['TROUVER', 'GAGNER', 6, 1], ['TORDU', 'GAUCHE', 5, 1], ['DOUBLE', 'COMPLIQUÉ', 6, 0]];
const milieu = ([a, b, n]) => { const A = CONTRE[a].split(' '), S = CONTRE[b].split(' ').filter(w => A.includes(w) && w.length === n); if (S.length !== 1) throw new Error(a + ' et ' + b + ' : ' + S); return S[0]; };
export default { nom: 'Un contraire pour deux', reponse: 'ENVERS', dur: 2, maths: ['intersection', 'double condition'], mecanisme: 'un seul contraire pour deux mots', monde: 'une affiche suisse, noire et blanche, tranchée d’une diagonale rouge', source: 'idée 20',
  police: 'jost', polices: ['archivo-black'], C: { encre: '#111111', blanc: '#ffffff', papier: '#f7f6f2', noir: '#121212', rouge: '#e3271c', corr: '#e3271c' }, NB: { papier: '#ffffff', noir: '#ffffff', rouge: '#111111' },
  consigne: 'À gauche et à droite, deux mots différents. Au milieu, un seul mot est le contraire des deux ! Écris-le, une lettre par case. Les cases rondes répondent.', pouce: 'Trouve plusieurs contraires au premier mot, puis essaie-les tous sur le second.',
  verifier: () => L.map(l => milieu(l)[l[3]]).join(''),
  marque: (K, i) => K.ro(0, 0, 19, K.c('rouge'), '') + K.t(0, 1, i + 1, 25, { w: 700, f: '#ffffff' }),
  feuille(K) { const E = K.encre, N = K.c('noir'), R = K.c('rouge'), PA = K.c('papier'), W2 = K.nb ? '#111111' : '#ffffff', A = 'archivo-black', J = 'jost', dx = (y) => 616 - .262 * (y - 590);
    let s = K.fond(PA) + K.p(`M1100 -40H${dx(-40)}L${dx(1620)} 1620H1100Z`, N, '') + K.p(`M${dx(-40) - 16} -40h32L${dx(1620) + 16} 1620h-32Z`, K.nb ? '#c9c9c9' : R, '');
    s += K.t(66, 80, 'Énigme ' + K.n, 34, { a: 'start', w: 700 }) + K.points(842, 80, { pas: 31, signe: (x, y, p) => K.r(x - 10, y - 10, 20, 20, p ? W2 : 'none', 0, K.o(3, '', W2)) });
    s += K.t(66, 176, 'Un contraire', 86, { F: A, a: 'start', ls: -2 });
    // Le titre change de couleur en passant la diagonale : elle tombe juste entre le e et le u.
    s += K.t(684, 302, 'pour de', 164, { F: A, a: 'end', ls: -8, f: E, halo: 'transparent', he: .1 }) + K.t(695, 302, 'ux', 164, { F: A, a: 'start', ls: -8, f: W2, halo: 'transparent', he: .1 });
    s += K.consigne(66, 410, 520, 170, { z: 28, lh: 1.24, w: 500 });
    // L'exemple, du côté noir.
    s += K.t(712, 432, 'LOURD', 35, { w: 700, a: 'start', f: W2 }) + K.t(712, 478, 'GRAVE', 35, { w: 700, a: 'start', f: W2 }) + K.p('M846 414V496M846 455H862', 'none', K.o(4, '', K.nb ? '#111' : R)) + K.r(868, 428, 112, 54, '#ffffff', 0, K.nb ? K.o(3) : '') + K.t(924, 456, 'LÉGER', 32, { w: 700, f: K.nb ? '#111' : R });
    // Les six lignes : les cases à cheval sur la diagonale.
    const c = 62; s += L.map((l, i) => { const [a, b, n, k] = l, y = 660 + i * 118, x = dx(y) - n * c / 2, w = milieu(l); return K.r(x - 5, y - c / 2 - 5, n * c + 10, c + 10, K.nb ? '#fff' : E, 0, '') + K.suite(n, j => K.r(x + j * c, y - c / 2, c, c, '#ffffff', 0, K.o(3.4, '', '#111111')) + (j === k ? K.ro(x + (j + .5) * c, y, c / 2 - 4, 'none', K.o(4.5, '', K.nb ? '#111' : R)) : '') + K.corr(K.t(x + (j + .5) * c, y + 2, w[j], 42, { w: 700, f: j === k ? K.ROUGE : '#111111' }))).join('') + K.t(x - 22, y + 1, a, 42, { w: 700, a: 'end' }) + K.t(x + n * c + 22, y + 1, b, 42, { w: 700, a: 'start', f: W2 }) + K.g(x - 5, y - c / 2 - 8, this.marque(K, i)); }).join('');
    // Le bas : une plinthe blanche, et les cases, à cheval elles aussi.
    s += K.r(-40, 1494, 1130, 140, PA, 0, '') + K.li(-40, 1494, 1090, 1494, 5, '');
    return s + K.cases(1374, { cote: 100, jeu: 20, marque: 30, F: A, z: 64, dessin: (x, y, t) => K.r(x - 5, y - 5, t + 10, t + 10, E, 0, '') + K.r(x, y, t, t, '#ffffff', 0, '') + K.ro(x + t / 2, y + t / 2, t / 2 - 6, 'none', K.o(4.5, '', K.nb ? '#111' : R)) }) + K.pied({ z: 21, w: 500 }); },
  etapes: ['On cherche le mot qui va contre les deux à la fois, avec le bon nombre de lettres.', 'RATER contre attraper et réussir, FIN contre début et épais, VIEUX contre jeune et neuf, PERDRE contre trouver et gagner, DROIT contre tordu et gauche, SIMPLE contre double et compliqué.'] };

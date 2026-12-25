// LES PILES DE CAGEOTS — dénombrer des cubes empilés, ceux qu'on voit et ceux qu'on ne voit pas.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, rr, ro, ov, p, suite, rouge } = K;
// une colonne par nombre ; aucune n'est plus haute que celles de derrière : tous les dessus se voient, donc le compte est sûr
const PILES = [[[3, 2], [2, 1]], [[3, 2, 1], [2, 1]], [[3, 3, 1], [2, 1, 1]], [[4, 3], [3, 2]], [[3, 3, 2], [3, 2, 1], [1, 1]], [[4, 3, 2], [3, 3, 1], [2, 1, 1]]];
const TABLE = { 5: 'O', 6: 'A', 7: 'T', 8: 'L', 9: 'E', 10: 'N', 11: 'P', 12: 'L', 13: 'I', 14: 'C', 15: 'M', 16: 'U', 17: 'R', 18: 'D', 19: 'A', 20: 'S', 21: 'G', 22: 'T' };
const PIED = [[178, 508], [525, 508], [872, 508], [178, 938], [525, 938], [872, 938]], S = 52;
const h = (H, i, j) => (H[i] || [])[j] || 0, total = H => H.flat().reduce((a, b) => a + b, 0), vus = H => { let n = 0; H.forEach((l, i) => l.forEach((v, j) => { for (let k = 0; k < v; k++) if (k === v - 1 || h(H, i + 1, j) <= k || h(H, i, j + 1) <= k) n++; })); return n; };
export default { n: 8, cle: 'p08', nom: 'Les piles de cageots', reponse: 'LE PLUS', teinte: '#5a4a86', dur: 3, niveau: '6', geste: 'dénombrer', materiel: 'un crayon',
  maths: ['compter des cubes', 'voir dans l\'espace'],
  phrase: 'Compte les cageots de chaque pile, même ceux que les autres cachent : il n\'y a aucun trou. L\'ardoise donne la lettre.',
  verifier() { return PILES.map(H => { H.forEach((l, i) => l.forEach((v, j) => { if (h(H, i + 1, j) > v || h(H, i, j + 1) > v) throw Error('un dessus est caché'); })); const n = total(H); if (!TABLE[n] || TABLE[vus(H)] === TABLE[n]) throw Error('compter ceux qu\'on voit suffit'); return TABLE[n]; }).join('').replace(/^(..)/, '$1 '); },
  dessin() { const plaque = (x, y, i) => K.f('ombreP', ro(x, y, 27, this.teinte, '#fff3cf', 3.4)); const B = K.billet(this), P = K.planche(this, { hm: 58, marque: (i, x, y) => ({ fond: plaque(x, y, i), trait: t(x, y, i + 1, 30, '#fff', 800) }) }); let T = '';
    // l'aube derrière la halle : le camion est arrivé, les réverbères sont encore allumés
    let F = K.cielD(420, [[0, '#4a4f8f'], [.4, '#a5719f'], [.75, '#f0a08a'], [1, '#ffd9a0']]) + K.etoiles(26, 20, 126, 1030, 200, 6) + K.halo(860, 330, 360, '#ffe2a6', .8) + K.nuage(230, 190, .6, { c: '#f4c3b4', b: '#a5719f', o: .55 }) + K.nuage(760, 175, .8, { c: '#ffd9bf', b: '#c08aa0', o: .55 });
    F += K.f('flou1', suite(8, i => D.facade(-40 + i * 145, 372, 145, 120 + ((i * 5) % 4) * 26, { c: ['#8a6f94', '#9c7a92', '#7f6a90', '#a5808f'][i % 4], v: '#4a4270', lum: .35, m: 2, rdc: 40, toit: 18 })).join('')) + D.halle(262, 392, 526, 214);
    F += D.paves(380, 1485, { hz: 250, gr: 8, c: ['#8f8ba6', '#7f7c99', '#a09ab0', '#74718f', '#9a90a4'], joint: '#4b486a' }) + `<g style="mix-blend-mode:soft-light">${K.halo(525, 420, 420, '#ffcf8a', .9)}${K.halo(60, 700, 330, '#ffd890', .7)}${K.halo(1000, 700, 330, '#ffd890', .7)}</g>` + K.f('flou30', rr(-60, 1240, 1170, 300, 0, '#1d1a38', '', 0, 'opacity=".45"'));
    F += K.ico('delivery-truck', 92, 330, 176) + K.ico('delivery-truck', 962, 336, 150, { m: 1 }) + D.reverbere(352, 640, 300, .75) + D.reverbere(698, 640, 300, .75);
    PILES.forEach((H, i) => { const [x, y] = PIED[i]; F += D.pile(x, y, S, H, { gr: i + 2 }); const n = i, X = x - 118, Y = y + 4; F += plaque(X, Y, n); T += t(X, Y, i + 1, 30, '#fff', 800) + rouge(rr(x + 74, y - 22, 64, 48, 10, '#fffdf4', K.ROUGE, 3) + t(x + 106, y + 2, total(H), 31, K.ROUGE, 800)); });
    // l'ardoise : un nombre, une lettre
    F += D.ardoise(525, 1122, 990, 236, { e: 14 }); Object.entries(TABLE).forEach(([v, L], k) => { const x = 98 + (k % 9) * 106.8, y = 1066 + Math.floor(k / 9) * 100, bon = PILES.some(H => total(H) === +v); T += t(x, y - 24, v, 29, '#ffd97a', 800); F += K.f('ombreP', rr(x - 25, y, 50, 46, 8, '#fff8e2', '#b57c42', 2)); T += t(x, y + 23, L, 32, K.ENC, 800) + (bon ? rouge(rr(x - 32, y - 42, 64, 94, 12, 'none', '#ff5a4d', 5)) : ''); });
    F += K.ico('cat', 92, 1330, 108) + K.ico('leafy-green', 966, 1384, 62, { a: -20 }) + K.ico('carrot', 1004, 1424, 46, { a: 40 }) + K.ico('red-apple', 934, 1436, 40);
    return { fond: F + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Tous les dessus se voient : on peut donc compter colonne par colonne.', 'Compter seulement les cageots visibles donne une autre lettre.', 'Les piles sont numérotées comme les cases.'],
  solution: PILES.map((H, i) => `Pile ${i + 1} : ${H.map(l => l.join(' + ')).join(' + ')} = ${total(H)}, ${TABLE[total(H)]}`).join('. ') + '.',
  pouces: ['Un cageot ne flotte pas : sous celui du haut, il y en a d\'autres.', 'Compte par colonnes : combien de cageots sous chaque dessus ?', 'Pile 1 : quatre colonnes, de 3, 2, 2 et 1 cageots.'] };

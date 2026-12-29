// LE SELF DES MONSTRES — compter des possibilités : à chaque choix, on multiplie par le même nombre. 3 molettes de 10 chiffres : 10 × 10 × 10 = 10³, et pas 3¹⁰.
// Le piège : échanger les deux nombres (choix et façons de choisir). Chaque bonne gelée a sa jumelle à l'envers : 10³ et 3¹⁰, 2⁵ et 5², 3⁴ et 4³, 2⁷ et 7², 7³ et 3⁷ (2⁶ vaut 4³ : six yeux auraient eu deux gelées). Les 32 suites ont été passées au dictionnaire : aucun autre mot.
// Unicité : verifier() énumère vraiment toutes les possibilités de chaque cas, une à une, et cherche la gelée qui porte ce nombre.
import { RIEN, casesA, crayon, ecrit, ecritH, seul, signes, suite, titre, vaut } from '../outils-7-05.mjs';
const CAS = [[3, 10, 'Un cadenas : 3 molettes,<br>10 chiffres sur chacune'], [5, 2, 'Un plateau de 5 plats, chacun<br>avec ou sans sauce'], [4, 3, '4 cases à remplir, 3 purées<br>au choix pour chaque case'], [7, 2, '7 yeux, chacun est<br>ouvert ou fermé'], [3, 7, '3 cornes à peindre, 7 couleurs<br>au choix pour chaque corne']];
const GELEES = [['2^7', 'U'], ['3^10', 'C'], ['7^3', 'S'], ['5^2', 'I'], ['3^4', 'T'], ['7^2', 'N'], ['10^3', 'L'], ['3^7', 'P'], ['2^5', 'O'], ['4^3', 'B']];
const combien = ([n, k]) => { let vues = 0; const essaie = (i) => { if (i === n) { vues++; return; } for (let q = 0; q < k; q++) essaie(i + 1); }; essaie(0); return vues; }, gelee = (C) => seul(GELEES, ([v]) => Number(vaut(v)) === combien(C), 'gelée de ' + C[2]);
export default { nom: 'Le self des monstres', reponse: 'LOTUS', dur: 2, maths: ['compter des possibilités avec une puissance'], mecanisme: 'des choix qui se multiplient', monde: 'un self pour monstres, gelées tremblotantes et cyclope à la louche', source: '4e, chapitre 5',
  police: 'fredoka', polices: ['spicy-rice'], C: { encre: '#2a1147', fond: '#c4ea62', fond2: '#b1db47', violet: '#8a55d6', violet2: '#6b3ab5', rose: '#ff7fae', orange: '#ffa13d', ciel: '#8fdcf2', creme: '#fffbe9', gelee: '#8fdc7c', corr: '#d3003c' },
  NB: { fond: '#ffffff', fond2: '#ffffff', violet: '#dddddd', violet2: '#bbbbbb', rose: '#ffffff', orange: '#ffffff', ciel: '#ffffff', creme: '#ffffff', gelee: '#ffffff' },
  consigne: 'Combien de possibilités dans chaque cas ? Écris la lettre de la gelée qui porte ce nombre.',
  pouce: 'Avec 2 yeux, ouverts ou fermés, dessine tous les cas. Et avec un œil de plus ?',
  verifier: () => CAS.map(C => gelee(C)[1]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4), { F, Fr, Fv, Fq, D, C } = cr;
    let s = K.fond(c('fond')) + C(suite(9, i => suite(6, j => (i + j) % 2 ? K.r(-30 + j * 185, -30 + i * 185, 185, 185, c('fond2'), 0, RIEN) : '').join('')).join(''));
    s += K.g(842, 372, cyclope(K, cr));
    s += titre(K, 66, 100, 'Le self', 86, { F: 'spicy-rice', a: 'start', f: c('violet2'), bord: c('creme'), be: 18, ombre: E, dx: 5, dy: 8 }) + titre(K, 66, 188, 'des monstres', 86, { F: 'spicy-rice', a: 'start', f: c('violet2'), bord: c('creme'), be: 18, ombre: E, dx: 5, dy: 8 });
    s += signes(K, 400, 96, 54, (p) => K.ro(0, 0, 21, '#ffffff', K.o(3.6)) + K.ro(0, 0, p ? 11 : 0, nb ? '#444' : c('violet2'), RIEN) + (p ? '' : K.p('M-21 0Q0 14 21 0', 'none', K.o(3.4))));
    s += K.consigne(66, 244, 600, 154, { z: 42, w: 500, lh: 1.16 });
    // ── Cinq plateaux : l'image, le cas, la case. ──
    const H = 131, Y = (i) => 412 + i * H; s += CAS.map((q, i) => Fq(52, Y(i), 946, H - 10, c('creme'), 20) + K.g(142, Y(i) + [60, 58, 60, 64, 66][i], vignette(K, cr, i), [1, 1, 1, .92, .88][i]) + K.txt(238, Y(i) + 4, 624, H - 18, q[2], { z: 39, w: 500, v: 'center', lh: 1.2 })).join('');
    s += casesA(K, CAS.map((q, i) => [876, Y(i) + 8]), { cote: 105, rx: 14, z: 82, e: 4.5 });
    // ── Le bar à desserts : dix gelées sur leur assiette. ──
    s += Fq(-40, 1078, 1130, 600, c('violet2'), 0, '#ffffff') + C(K.r(-40, 1078, 1130, 14, '#8a55d6', 0, RIEN));
    s += GELEES.map(([v, l], i) => { const x = 158 + (i % 5) * 183.5, y = 1230 + Math.floor(i / 5) * 190, f = [c('gelee'), c('ciel'), c('orange')][(i * 2 + Math.floor(i / 5)) % 3], bon = CAS.some(q => gelee(q)[1] === l), d = `M${x - 68} ${y}C${x - 62} ${y - 48} ${x - 62} ${y - 86} ${x - 46} ${y - 100}q15 -14 30 -3q16 -12 32 0q15 -11 30 3C${x + 62} ${y - 86} ${x + 62} ${y - 48} ${x + 68} ${y}Z`;
      return Fv(x, y + 6, 86, 20, '#ffffff') + F(d, f) + C(K.p(`M${x - 52} ${y - 40}Q${x - 50} ${y - 70} ${x - 40} ${y - 84}`, 'none', K.o(7, 'opacity=".75"', '#ffffff'))) + ecrit(K, x + 2, y - 44, v, 58, { w: 700 }) + Fr(x, y + 32, 30, '#ffffff') + K.t(x, y + 33, l, 46, { w: 700 }) + (bon ? K.corr(K.ro(x, y + 32, 35, 'none', K.o(9, '', K.ROUGE))) : ''); }).join('');
    return s + K.pied({ w: 500, z: 21, f: nb ? '#111' : c('creme') }); },
  etapes: ['À chaque choix de plus, on multiplie par le nombre de façons de choisir.', ecritH('Cadenas : 10 × 10 × 10, soit 10^3 (L). Plats : 2 façons, cinq fois, soit 2^5 (O). Purées : 3 façons, quatre fois, soit 3^4 (T). Yeux : 2^7 (U). Cornes : 7^3 (S).'), ecritH('Pour vérifier avec 2 yeux : les deux ouverts, les deux fermés, ou un seul ouvert (deux façons). Cela fait 4 cas, c’est bien 2^2. Le mot est LOTUS.')] };
/** Les cinq petites images, centrées, 150 × 110 au plus. */
function vignette(K, { F, Fr, Fv, Fq, D, C }, i) { const c = K.c, nb = K.nb;
  if (i === 0) return D('M-26 -16V-30A26 24 0 0 1 26 -30V-16', 13) + D('M-26 -16V-30A26 24 0 0 1 26 -30V-16', 6, '#c6ccd8', '#ffffff') + Fq(-54, -18, 108, 66, c('orange'), 12) + [-32, 0, 32].map((x, k) => Fq(x - 13, -10, 26, 50, '#ffffff', 5, '#ffffff', 3.4) + K.decor(K.t(x, 16, [4, 0, 7][k], 34, { w: 600 }))).join('');
  if (i === 1) return Fq(-76, -46, 152, 98, c('ciel'), 14) + [[-46, -18, 1], [0, -18, 0], [46, -18, 0], [-24, 26, 0], [24, 26, 1]].map(([x, y, q]) => Fr(x, y, 20, '#ffffff', '#ffffff', 3.4) + (q ? F(`M${x - 11} ${y}q2 -12 12 -9q12 1 9 10q-2 10 -12 8q-10 0 -9 -9Z`, '#d8452f', '#777777', 2.4) : '')).join('');
  if (i === 2) return Fq(-70, -50, 140, 102, '#e6e9f2', 14) + [[-33, -24, '#ffb52e'], [33, -24, '#7fbf4d'], [-33, 26, '#7fbf4d'], [33, 26, '#c75b8d']].map(([x, y, f], k) => Fq(x - 28, y - 19, 56, 38, '#ffffff', 9, '#ffffff', 3.4) + F(`M${x - 20} ${y + 11}q-4 -16 8 -18q4 -10 14 -4q14 -2 16 10q4 8 -2 12Z`, f, ['#eeeeee', '#bbbbbb', '#bbbbbb', '#888888'][k], 2.6)).join('');
  if (i === 3) return F('M-74 46C-84 -22 -50 -58 0 -58S84 -22 74 46Z', c('rose')) + [[-36, -14, 1], [0, -30, 0], [36, -14, 1], [-52, 22, 0], [-18, 16, 1], [18, 16, 0], [52, 22, 1]].map(([x, y, o]) => o ? Fr(x, y, 14, '#ffffff', '#ffffff', 3.2) + K.ro(x + 2, y + 2, 6, K.encre, RIEN) : D(`M${x - 13} ${y - 2}q13 13 26 0`, 4) + D(`M${x - 7} ${y + 5}l-3 5M${x} ${y + 6}v6M${x + 7} ${y + 5}l3 5`, 3)).join('');
  return F('M-26 -14L0 -62L26 -14Z', '#3fa7e0', '#ffffff') + F('M-62 6C-80 -10 -82 -34 -74 -48C-62 -40 -46 -34 -34 -12Z', '#ffb52e', '#bbbbbb') + F('M62 6C80 -10 82 -34 74 -48C62 -40 46 -34 34 -12Z', '#ffb52e', '#bbbbbb') + F('M-62 48C-74 -2 -44 -24 0 -24S74 -2 62 48Z', '#7fcf9a', '#ffffff') + [-1, 1].map(g => Fr(g * 20, 6, 13, '#ffffff', '#ffffff', 3.2) + K.ro(g * 20, 8, 6, K.encre, RIEN)).join('') + D('M-20 30Q0 42 20 30', 4); }
/** Le cyclope de service, sa toque trop petite et sa louche ; coupé par le comptoir en (0, 0), haut de 340. */
function cyclope(K, { F, Fr, Fv, Fq, D, C, T }) { const c = K.c, nb = K.nb, V = c('violet'); let s = '';
  s += [-1, 1].map(g => F(`M${g * 58} -262C${g * 78} -276 ${g * 82} -296 ${g * 74} -314C${g * 54} -308 ${g * 40} -294 ${g * 34} -276Z`, c('creme'))).join('');
  s += F('M-126 40C-150 -90 -128 -180 -116 -204L-132 -214L-104 -224C-84 -268 -40 -282 0 -282S84 -268 104 -224L132 -214L116 -204C128 -180 150 -90 126 40Z', V, '#dddddd');
  s += Fr(0, -186, 60, '#ffffff', '#ffffff', 5) + Fr(-8, -178, 31, c('orange'), '#dddddd') + K.ro(-10, -176, 15, K.encre, RIEN) + K.ro(-3, -184, 6, '#ffffff', RIEN) + F('M-62 -196C-54 -254 54 -254 62 -196C32 -220 -32 -220 -62 -196Z', c('violet2'), '#bbbbbb');
  s += F('M-66 -106Q0 -80 66 -106Q52 -44 0 -44T-66 -106Z', '#5a1030', '#444444') + F('M-44 -99L-34 -76L-22 -93ZM22 -93L34 -76L44 -99Z', '#ffffff', '#ffffff', 3) + F('M-24 -50Q0 -70 24 -50Q0 -42 -24 -50Z', c('rose'), '#dddddd', 3);
  s += F('M-30 -278C-52 -290 -44 -316 -24 -312C-20 -332 20 -332 24 -312C44 -316 52 -290 30 -278Z', '#ffffff') + Fq(-30, -284, 60, 18, '#ffffff', 4);
  s += C([[-88, -130, 12], [-100, -94, 8], [92, -142, 9], [84, -60, 13], [-70, -30, 9]].map(([x, y, r]) => K.ro(x, y, r, c('violet2'), `${RIEN} opacity=".7"`)).join(''));
  s += T('M126 -96C160 -110 160 -160 146 -190', 26, V, '#dddddd') + D('M146 -200L134 -290', 12) + D('M146 -200L134 -290', 5, '#d5dae6', '#ffffff') + F('M103 -290H165C163 -252 107 -252 103 -290Z', '#d5dae6', '#ffffff') + Fr(145, -196, 17, V, '#dddddd');
  return s + K.g(0, -4, Fr(0, 0, 40, c('creme')) + K.t(0, 2, K.n, 44, { w: 700 })) + (nb ? '' : ''); }

// RIEN À SIMPLIFIER ? — un poste de douane où l'on confisque les ciseaux. Huit valises aux rayons X : dans chacune, on a barré un même nombre en haut et en bas, puis écrit le résultat. C'est permis pour un FACTEUR du haut et du bas entiers, jamais pour un terme d'une somme, ni pour un chiffre.
// Les pièges : (3 + 5)/(3 + 8) ; (2 × 3 + 5)/(2 × 7), où 2 ne multiplie que le 3, à comparer avec 2 × (3 + 5), où il multiplie tout ; 25/35 « sans les 5 » ; et 7/(7 × 4), juste, où il reste 1 en haut et non 0.
// Unicité : verifier() calcule la fraction ENTIÈRE telle qu'elle est écrite, la compare au résultat affiché, et garde les lettres des valises justes. Sur les 256 tris possibles, aucun autre ne donne un mot de cinq lettres.
import { FR, RIEN, casesA, colonne, crayon, exige, fractionBarree, pareil, sansBarre, suite, vaut } from '../outils-7-03.mjs';
const VALISES = [['~5 × 7', '~5 × 9', [7, 9], 'F'], ['~3 + 5', '~3 + 8', [5, 8], 'C'], ['~2 × ( 3 + 5 )', '~2 × 7', [8, 7], 'O'], ['~(−4) × 9', '~(−4) × 11', [9, 11], 'R'], ['~2 × 3 + 5', '~2 × 7', [8, 7], 'H'], ['~6 × 5', '~6 × ( 5 + 1 )', [5, 6], 'E'], ['2 _~5', '3 _~5', [2, 3], 'M'], ['~7', '~7 × 4', [1, 4], 'T']];
const juste = ([h, b, r]) => pareil(vaut([[sansBarre(h), sansBarre(b)]]), r);
export default { nom: 'Rien à simplifier ?', reponse: 'FORET', dur: 2, maths: ['simplifier par un facteur commun, jamais par un terme'], mecanisme: 'des simplifications à contrôler', monde: 'un poste de douane, des valises aux rayons X et un crabe très gêné par ses pinces', source: '4e, chapitre 3',
  police: 'rubik', polices: ['bagel-fat-one'], C: { encre: '#17323a', menthe: '#bfe8cf', petrole: '#1d6470', corail: '#ff6b4a', jaune: '#ffcf4a', bleu: '#6fb3e0', lilas: '#b79be0', blanc: '#ffffff', corr: '#c9105a' },
  NB: { menthe: '#ffffff', petrole: '#ffffff', corail: '#ffffff', jaune: '#ffffff', bleu: '#ffffff', lilas: '#ffffff' },
  consigne: 'On a simplifié en barrant.<br>Est-ce permis ? Écris, dans l’ordre des valises, les lettres des calculs justes.',
  pouce: 'Le nombre barré multiplie-t-il TOUT le haut et TOUT le bas ?',
  verifier: () => { const J = VALISES.filter(juste); exige(J.length === 5, 'il faut cinq simplifications justes'); return J.map(v => v[3]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, T = 'bagel-fat-one', { F, Fr, Fq, C, D } = crayon(K, 4.5);
    let s = K.fond(nb ? '#fff' : c('menthe'));
    s += C(`<rect x="-30" y="-30" width="1110" height="490" fill="${K.motif('carrelage', 70, 70, '<rect width="70" height="70" fill="none" stroke="#a5d9bd" stroke-width="4"/>')}"/>`);
    // Le portique, et le crabe qui lève les pinces.
    s += portique(K);
    s += K.t(66, 110, 'Rien à', 96, { F: T, a: 'start', f: nb ? '#111' : c('petrole') }) + K.t(66, 200, 'simplifier ?', 96, { F: T, a: 'start', f: nb ? '#111' : c('corail'), q: nb ? '' : `stroke="${K.encre}" stroke-width="10" stroke-linejoin="round" paint-order="stroke"` });
    s += K.g(446, 100, F('M-52 -34H52V34H-52Z', c('jaune')) + K.t(0, 2, K.n, 52, { w: 800 })) + suite(3, i => K.g(566 + i * 52, 100, ciseaux(K, i < K.dur), 1)).join('');
    s += K.consigne(66, 258, 640, 200, { z: 42, w: 600, lh: 1.16, v: 'center' });
    // ── Huit valises sur quatre tapis. ──
    suite(4, r => { const y = 660 + r * 218; s += Fq(-40, y, 1130, 17, nb ? '#dddddd' : '#8fa9ae', 0, '#dddddd', 4) + suite(19, i => K.ro(26 + i * 56, y + 8.5, 3.4, K.encre, RIEN)).join(''); return ''; });
    VALISES.forEach((v, i) => { s += valise(K, 66 + (i % 2) * 472, 494 + Math.floor(i / 2) * 218, i, v); });
    // ── Les cases. ──
    s += Fq(-40, 1331, 1130, 311, nb ? '#fff' : c('petrole'), 0);
    s += casesA(K, suite(5, i => [155 + i * 158, 1368]), { cote: 108, rx: 12, z: 84, e: 5 });
    return s + K.pied({ z: 21, w: 600, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['On peut barrer un facteur commun, quand il multiplie tout le numérateur et tout le dénominateur : valises 1, 3, 4, 6 et 8. Dans la 8, il reste 1 en haut, puisque 7 = 7 × 1.', `Valise 2 : le 3 barré est un terme, pas un facteur ; la fraction vaut ${FR(8, 11)}. Valise 5 : le 2 multiplie 3, mais pas 5 ; elle vaut ${FR(11, 14)}. Valise 7 : on a barré un chiffre ; ${FR(25, 35)} = ${FR(5, 7)}.`, 'Le mot est FORÊT. Les ciseaux, eux, restent à la douane.'] };
/** Une paire de ciseaux ouverte, pour la difficulté. */
function ciseaux(K, p) { const f = p ? (K.nb ? '#555' : K.c('corail')) : '#ffffff'; return K.p('M-12 -22L8 8M12 -22L-8 8', 'none', K.o(6)) + K.ro(-11, 15, 8, f, K.o(4)) + K.ro(11, 15, 8, f, K.o(4)); }
/** Une valise de 444 sur 166, la poignée dégagée du tapis d'au-dessus, sa fenêtre aux rayons X, son étiquette. */
function valise(K, x, y, i, [h, b, r, l]) { const nb = K.nb, { F, Fr, Fq, D } = crayon(K, 4.5), f = ['corail', 'bleu', 'jaune', 'lilas'][(i * 3 + Math.floor(i / 4)) % 4]; let s = '';
  s += D(`M${x + 178} ${y + 2}V${y - 13}Q${x + 178} ${y - 19} ${x + 184} ${y - 19}H${x + 260}Q${x + 266} ${y - 19} ${x + 266} ${y - 13}V${y + 2}`, 10) + Fq(x, y, 444, 166, K.c(f), 22) + Fq(x + 15, y + 14, 414, 138, '#ffffff', 10);
  s += [[0, 0, 0], [444, 0, 90], [444, 166, 180], [0, 166, 270]].map(([u, v, a], k) => k === 0 ? '' : K.g(x + u, y + v, F('M0 40V20Q0 0 20 0H40Z', nb ? '#dddddd' : K.encre), 1, a)).join('');
  // Le calcul, son résultat, puis l'étiquette et sa lettre.
  const Z = 42, q = fractionBarree(K, 0, 0, h, b, Z, { w: 600, trait: nb ? '#666666' : '#e0431f' }), rw = Math.max(...r.map(v => String(v).length)) * Z * .58 + Z * .22, W = q.w + 14 + 24 + 14 + rw, X = x + 32 + (306 - W) / 2, my = y + 82;
  s += K.g(X + q.w / 2, my, q.svg) + D(`M${X + q.w + 14} ${my - 7}h24m-24 14h24`, 4.4) + colonne(K, X + q.w + 52 + rw / 2, my, ...r, Z, { w: 600, ec: .66 });
  s += K.g(x + 385, y + 85, F('M-33 -36L-12 -60H12L33 -36V56H-33Z', nb ? '#fff' : '#fff1c9') + K.ro(0, -44, 5.5, '#ffffff', K.o(3)) + K.t(0, 13, l, 60, { w: 700 }) + (juste([h, b, r]) ? K.corr(K.ro(0, 13, 40, 'none', K.o(7, '', K.ROUGE))) : K.corr(K.p('M-26 -10L26 40M26 -10L-26 40', 'none', K.o(6, 'opacity=".55"', K.ROUGE)))));
  return s + Fr(x + 14, y + 14, 27, '#ffffff') + K.t(x + 14, y + 16, i + 1, 40, { w: 700 }); }
/** Le portique de contrôle et le crabe, dessous. */
function portique(K) { const nb = K.nb, { F, Fr, Fv, Fq, D } = crayon(K, 4.5), G = '#e9f4f6'; let s = '';
  s += Fq(742, 118, 34, 322, G, 6) + Fq(956, 118, 34, 322, G, 6) + Fq(728, 62, 276, 70, nb ? '#fff' : K.c('petrole'), 12) + suite(5, i => Fr(772 + i * 47, 97, 11, i === 2 ? K.c('corail') : K.c('jaune'), '#ffffff', 3.4)).join('') + (nb ? '' : K.p('M776 132H956V440H776Z', '#dff6ff', 'stroke="none" opacity=".75"'));
  s += Fq(714, 430, 304, 26, nb ? '#fff' : '#3b4a52', 6);
  const f = K.c('corail'), o = '#d94a2c'; let q = '';
  // Les pattes, les bras levés, les deux pinces ouvertes comme des ciseaux.
  q += [-1, 1].map(g => D(`M${g * 58} -34L${g * 84} -22L${g * 90} 0M${g * 52} -24L${g * 70} -10L${g * 72} 2`, 8, o, '#111111')).join('');
  q += [-1, 1].map(g => D(`M${g * 58} -66C${g * 92} -76 ${g * 88} -108 ${g * 66} -122`, 17, K.encre) + D(`M${g * 58} -66C${g * 92} -76 ${g * 88} -108 ${g * 66} -122`, 9, f, '#ffffff') + K.g(g * 60, -134, F('M-15 14C-32 -4 -34 -44 -14 -66C-10 -50 -6 -38 2 -28C8 -40 14 -52 22 -62C36 -40 34 -2 14 14Q0 22 -15 14Z', f) + D('M-15 -10q-4 -14 0 -26', 3.4, '#ffc0ae', '#999999'), 1, 0, g)).join('');
  q += F('M-74 -52C-74 -92 -40 -104 0 -104S74 -92 74 -52C74 -20 40 -8 0 -8S-74 -20 -74 -52Z', f);
  q += [-1, 1].map(g => D(`M${g * 20} -100V-126`, 7) + Fr(g * 20, -136, 14, '#ffffff', '#ffffff', 4) + K.ro(g * 20 + g * 4, -141, 6, K.encre, RIEN)).join('') + D('M-24 -46Q0 -62 24 -46', 5) + (nb ? '' : K.ov(-46, -54, 11, 7, '#ff9d86', RIEN) + K.ov(46, -54, 11, 7, '#ff9d86', RIEN));
  return s + K.g(866, 430, q, 1.05); }

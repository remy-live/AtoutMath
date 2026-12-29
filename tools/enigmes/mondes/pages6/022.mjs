// LE MUR DES SAUTERELLES — six affiches de catch ; deux sauterelles s'y toisent, un nombre décimal chacune. L'élève écrit le signe entre les deux nombres : ce signe porte une lettre, au bas de l'affiche.
// Les pièges : 5,31 et 5,4 (31 « bat » 4), 2,08 et 2,8 (le zéro qui compte), 7,20 et 7,2 (celui qui ne compte pas), 3,099 et 3,1 (le plus long n'est pas le plus grand).
// Unicité : verifier() compare les nombres DESSINÉS en millièmes entiers. Sur les 729 suites de signes possibles, une seule écrit un mot (cherché au dictionnaire).
import { RIEN, alea, crayon, etoile, mil, n1, suite, vers } from '../outils-6-03.mjs';
// Une affiche : les deux nombres, puis les lettres des signes <, =, >.
const DUELS = [['4,5', '4,45', 'OTH'], ['2,08', '2,8', 'OMN'], ['5,31', '5,4', 'UOT'], ['7,20', '7,2', 'MRI'], ['0,9', '0,12', 'OMR'], ['3,099', '3,1', 'ATM']];
const signe = ([a, b]) => Math.sign(mil(a) - mil(b)) + 1;
export default { nom: 'Le mur des sauterelles', reponse: 'HOURRA', dur: 1, maths: ['comparer deux nombres décimaux, signes <, = et >'], mecanisme: 'un signe entre deux lutteuses', monde: 'une palissade de foire dans un pré, couverte d’affiches de catch de sauterelles', source: '6e, chapitre 3',
  police: 'rubik', polices: ['bangers', 'barlow-condensed'], C: { encre: '#24123a', bois: '#e0a15e', bois2: '#b9743a', rose: '#ff5c8d', jaune: '#ffd137', turq: '#38c2b6', creme: '#fff7e2', herbe: '#5fb548', corr: '#0b4fd6' },
  NB: { bois: '#ffffff', bois2: '#bbbbbb', rose: '#ffffff', jaune: '#ffffff', turq: '#ffffff', creme: '#ffffff', herbe: '#ffffff' },
  consigne: 'Écris <, = ou > entre les deux nombres. Puis écris la lettre de ce signe, en bas.',
  pouce: 'Écris 4,5 comme ceci : 4,50. Et maintenant, qui est le plus grand ?',
  verifier: () => { const S = DUELS.map(signe); if (new Set(S).size !== 3) throw new Error('un signe ne sert jamais'); return DUELS.map((d, i) => d[2][S[i]]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { F, Fr, Fv, Fq, A, Ar, T, D, O, C } = crayon(K, 4), B = 'bangers';
    // ── La palissade : onze planches, leurs veines, leurs clous. ──
    let s = K.fond(nb ? '#fff' : '#9bdcef') + C(K.ro(890, 40, 120, '#fff3b8', RIEN));
    const q = alea(5);
    s += suite(12, i => { const x = -40 + i * 95, h = 30 + q(-14, 14); return F(`M${x} ${n1(h + 14)}L${x + 47} ${n1(h - 14)}L${x + 95} ${n1(h + 14)}V1400H${x}Z`, i % 2 ? '#e0a15e' : '#d6934f', '#ffffff', 3.4) + (nb ? '' : D(suite(3, k => { const X = x + 20 + k * 27 + q(-6, 6), y = q(60, 900); return `M${n1(X)} ${n1(y)}c${n1(q(-8, 8))} 90 ${n1(q(-8, 8))} 180 0 ${n1(q(220, 420))}`; }).join(''), 2.6, '#b9743a')); }).join('');
    if (!nb) s += K.grain(.13, '#5b2c12', { b: [-30, -30, 1110, 1430] });
    // ── Le titre, peint à la bombe sur les planches ; la consigne sur une pancarte clouée. ──
    s += K.g(498, 109, C(K.decor(K.t(6, 8, 'Le mur des sauterelles', 102, { F: B, f: '#24123a', q: 'stroke="#24123a" stroke-width="16" stroke-linejoin="round"' }))) + K.t(0, 0, 'Le mur des sauterelles', 102, { F: B, f: nb ? '#fff' : '#ff5c8d', halo: E, he: 14 }), 1, -1.4);
    s += K.g(525, 238, Fq(-459, -62, 918, 124, c('creme'), 8) + [-444, 444].map(x => K.ro(x, -47, 5, E, RIEN) + K.ro(x, 47, 5, E, RIEN)).join(''));
    s += K.consigne(88, 176, 874, 124, { z: 47, w: 600, F: 'barlow-condensed', lh: 1.14, v: 'center', a: 'center' });
    // ── Les six affiches. ──
    const FD = ['jaune', 'rose', 'turq', 'jaune', 'rose', 'turq'], TY = [['#ff5c8d', '#38c2b6'], ['#38c2b6', '#ffd137'], ['#ffd137', '#ff5c8d'], ['#38c2b6', '#ff5c8d'], ['#ffd137', '#38c2b6'], ['#ff5c8d', '#ffd137']], INC = [-1.1, .9, .8, -1, -.7, 1.2];
    s += DUELS.map((d, i) => { const w = 442, h = 296, x = 287 + (i % 2) * 476, y = 472 + (i / 2 | 0) * 311, bon = signe(d), id = 'aff' + i;
      const papier = `M${-w / 2} ${-h / 2}H${w / 2 - (i % 3 ? 0 : 26)}${i % 3 ? '' : 'l8 14l18 8'}V${h / 2}H${-w / 2}Z`;
      let g = C(K.p(papier, '#5b2c12', 'stroke="none" opacity=".35" transform="translate(7 9)"')) + F(papier, c(FD[i]));
      // Les rayons de l'imprimeur, puis les deux lutteuses.
      const rayons = suite(12, k => { const a = -172 + k * 15, p = (t) => vers([0, 26], t, 420).map(n1).join(' '); return `M0 26L${p(a)}L${p(a + 7.5)}Z`; }).join('');
      g += K.dans(id, `<path d="${papier}"/>`, (nb ? '' : K.p(rayons, '#ffffff', 'stroke="none" opacity=".42"')) + K.g(-128, 24, lutteuse(K, i * 2, TY[i][0])) + K.g(128, 24, lutteuse(K, i * 2 + 1, TY[i][1]), 1, 0, -1)) + K.p(papier, 'none', K.o(4));
      // Le numéro du duel, dans son étoile, entre les deux masques.
      g += F(etoile(0, -86, 45, 12, .8), '#ffffff') + K.t(0, -83, i + 1, 48, { w: 800 });
      // Les nombres, et la place du signe.
      g += [[-133, d[0]], [133, d[1]]].map(([a, t]) => Fq(a - 80, 12, 160, 70, c('creme'), 6) + K.t(a, 50, t, t.length > 4 ? 48 : 56, { w: 700 })).join('') + K.r(-46, 4, 92, 86, '#ffffff', 8, K.o(4.6, 'stroke-dasharray="13 8"')) + K.corr(K.g(0, 47, trait(K, bon, 21, 9, K.ROUGE)));
      // Le bas de l'affiche : les trois signes, leur lettre.
      g += [...d[2]].map((l, k) => { const a = -141 + k * 141; return K.r(a - 64, 94, 128, 50, '#ffffff', 25, K.o(3.4)) + K.p(`M${a} 94H${a - 39}a25 25 0 0 0 0 50H${a}Z`, nb ? '#111' : E, RIEN) + K.g(a - 30, 119, trait(K, k, 11, 6, '#ffffff')) + K.t(a + 30, 121, l, 44, { w: 700 }) + (k === bon ? K.corr(K.r(a - 67, 91, 134, 56, 'none', 28, K.o(8, '', nb ? '#555' : K.ROUGE))) : ''); }).join('');
      return K.g(x, y, g + [[-w / 2 + 14, -h / 2 + 14], [w / 2 - 40, -h / 2 + 14]].map(([a, b]) => Fr(a, b, 6, '#c9ced6', '#ccc', 2.6)).join(''), 1, INC[i]); }).join('');
    // ── Le pré, devant la palissade, et les cases plantées comme des pancartes. ──
    const pre = (y, f, g, n) => { const r = alea(g); let d = `M-40 ${y + 26}`; for (let i = 0; i < n; i++) { const x = -40 + i * 1130 / n, l = 1130 / n; d += `L${n1(x + l * .35 + r(-5, 5))} ${n1(y - r(2, 30))}L${n1(x + l * .62)} ${n1(y + 22)}L${n1(x + l)} ${n1(y + r(6, 24))}`; } return F(d + 'V1640H-40Z', f, '#ffffff', 3.4); };
    s += pre(1290, '#83cc5c', 3, 34) + pre(1328, '#5fb548', 8, 26) + C(K.r(-40, 1499, 1130, 120, '#5fb548', 0, RIEN));
    s += K.cases(1372, { cote: 104, jeu: 30, z: 84, x: 463, dessin: (x, y, k, i) => K.r(x + k / 2 - 9, y + k, 18, 21, nb ? '#fff' : c('bois2'), 0, K.o(3.4)) + K.r(x - 7, y - 7, k + 14, k + 14, nb ? '#fff' : c('bois'), 10, K.o(4)) + K.r(x, y, k, k, '#fff', 6, K.o(4)) + K.p(etoile(x + k / 2, y - 15, 27, 12, .84), '#ffffff', K.o(3.4)) + K.t(x + k / 2, y - 13, i + 1, 36, { w: 800 }) });
    s += Fr(924, 1394, 46, c('jaune')) + K.t(924, 1397, K.n, 50, { F: B }) + K.points(896, 1464, { pas: 28, signe: (x, y, p) => K.p(etoile(x, y, 13), p ? nb ? '#111' : c('rose') : '#fff', K.o(2.8)) });
    return s + K.pied({ z: 20, w: 500 }); },
  etapes: ['1 : 4,50 > 4,45, donc H. 2 : 2,08 < 2,80, donc O. 3 : 5,31 < 5,40, donc U.', '4 : 7,20 = 7,2 : ce zéro ne change rien, donc R. 5 : 0,90 > 0,12, donc R. 6 : 3,099 < 3,100, donc A.', 'Le nombre le plus long n’est pas toujours le plus grand : on compare les unités, puis les dixièmes, puis les centièmes. Et le pré crie HOURRA !'] };
/** Le signe k (0 : <, 1 : =, 2 : >), dessiné ; r : sa demi-taille. */
function trait(K, k, r, e, f) { return K.p(k === 1 ? `M${-r} ${-r * .5}H${r}M${-r} ${r * .5}H${r}` : k ? `M${-r} ${-r * .8}L${r} 0L${-r} ${r * .8}` : `M${r} ${-r * .8}L${-r} 0L${r} ${r * .8}`, 'none', K.o(e, '', f)); }
/** Une sauterelle lutteuse, en buste, tournée vers la droite ; (0, 0) : le milieu du bas. n : son masque ; f : la couleur du costume. */
function lutteuse(K, n, f) { const nb = K.nb, E = K.encre, { F, Fr, Fv, T, D, Ar } = crayon(K, 3.6), v = ['#8fd14f', '#6fbf4a', '#b5d84b'][n % 3], som = K.mele(v, '#24123a', .3), m = n % 4;
  // La grande patte pliée, derrière : elle dépasse la tête, comme chez les vraies.
  let s = T('M-46 6L-74 -96L-104 20', 15, som, '#ddd') + D('M-74 -96L-60 -44', 3);
  s += D('M12 -136C2 -164 -30 -166 -58 -146M26 -136C28 -160 8 -174 -16 -170', 4.6);
  // Le corps, son maillot à bretelles.
  s += F('M-20 -66C-60 -60 -74 -26 -74 20H44C46 -14 34 -44 14 -56Z', v) + F('M-66 -24C-72 -8 -74 6 -74 20H44C45 2 42 -12 36 -26C24 -14 10 -10 0 -12L-22 -58L-40 -52L-32 -14C-46 -12 -58 -16 -66 -24Z', f, '#e4e4e4');
  // La tête, haute et longue ; le masque de lutteur, percé pour l'œil et la bouche.
  const tete = 'M-30 -112C-26 -142 18 -150 38 -126C50 -108 48 -70 34 -50C22 -36 -6 -38 -20 -54C-34 -70 -36 -92 -30 -112Z';
  s += F(tete, v) + F('M-31 -108C-26 -142 18 -150 38 -126C45 -116 47 -101 46 -87C36 -80 26 -76 12 -76C-8 -74 -26 -84 -31 -108Z', f, '#e4e4e4');
  if (m === 0) s += F('M2 -146C8 -160 20 -158 24 -142L16 -128Z', '#ffffff', '#fff', 3);
  if (m === 1) s += F(etoile(-13, -108, 12), '#ffffff', '#fff', 2.8);
  if (m === 2) s += F('M-13 -121C-4 -113 -4 -103 -13 -95C-22 -103 -22 -113 -13 -121Z', '#ffffff', '#fff', 2.8);
  if (m === 3) s += Fr(-13, -108, 9, '#ffffff', '#fff', 2.8);
  s += Fv(20, -108, 17, 21, '#ffffff') + K.ov(25, -106, 8, 11, E, RIEN) + D('M0 -132L36 -122', 6.5) + D('M8 -58Q22 -66 38 -58', 4.4) + D('M14 -60v8M24 -62v9', 2.8);
  // Le bras, le poing serré.
  s += T('M4 -24L46 -8L62 -44', 14, v) + Fr(64, -52, 15, f, '#fff') + D('M58 -58h12M58 -51h13', 2.8);
  return s; }

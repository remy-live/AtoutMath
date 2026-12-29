// LE GRAND PRIX DES ESCARGOTS — six temps en secondes : deux sont écrits, trois se calculent à partir d'un autre (un écart en dixièmes ou en centièmes), le dernier est effacé, seul son arrondi reste. On complète, puis on range du plus court au plus long.
// Les pièges : 61,33 et 61,4 (33 « bat » 4) ; 61,08 − 0,3 calculé 61,05 ; 61,4 + 0,09 calculé 61,13 ; le plus petit temps gagne ; un temps effacé qu'on peut classer sans le connaître.
// Unicité : verifier() calcule en centièmes entiers et essaie TOUS les temps effacés possibles (de 60,95 à 61,05) : le classement ne change jamais.
import { RIEN, alea, arrondi, boucle, crayon, etoile, mil, n1, suite, vers } from '../outils-6-03.mjs';
// Un coureur : nom, lettre, puis son temps écrit, ou [écart signé, avec qui], ou l'arrondi au dixième du temps effacé.
const COUREURS = [
  { nom: 'Bavette', l: 'I', de: ['+', '0,25', 'Mollo'] }, { nom: 'Zigzag', l: 'N', t: '61,4', dit: '« J’ai bavé, mais j’y suis ! »' }, { nom: 'Flagada', l: 'T', de: ['+', '0,09', 'Zigzag'] },
  { nom: 'Caramel', l: 'S', de: ['-', '0,3', 'Mollo'] }, { nom: 'Cornichon', l: 'P', arr: '61,0' }, { nom: 'Mollo', l: 'R', t: '61,08', dit: '« Je ne cours pas, je glisse. »' }];
const temps = (c) => c.t ? mil(c.t) : c.de ? temps(COUREURS.find(x => x.nom === c.de[2])) + (c.de[0] === '+' ? 1 : -1) * mil(c.de[1]) : null;
const classer = (x) => { const L = COUREURS.map(c => [c, temps(c) ?? x]).sort((a, b) => a[1] - b[1]); L.forEach((p, i) => { if (i && p[1] === L[i - 1][1]) throw new Error('deux escargots ex æquo'); }); return L.map(p => p[0].l).join(''); };
const ecrit = (v) => `${Math.floor(v / 1000)},${String(v % 1000 / 10).padStart(2, '0')}`.replace(/0$/, ''), RANGS = ['1er', '2e', '3e', '4e', '5e', '6e'].map(r => r.replace(/(\d)(\w+)/, '$1<tspan font-size="23" dy="-8">$2</tspan>'));
export default { nom: 'Le grand prix des escargots', reponse: 'SPRINT', dur: 3, maths: ['ranger des décimaux, écarts et arrondis'], mecanisme: 'un tableau de temps à compléter', monde: 'un circuit bordé de laitues, une tribune de limaces élégantes au-dessus du tableau des temps', source: '6e, chapitre 3',
  police: 'dm-sans', polices: ['faster-one'], C: { encre: '#1d2b22', pre: '#a9dc6e', laitue: '#7cc350', laitue2: '#4f9b3f', tableau: '#21453b', creme: '#fffbea', piste: '#6b5f7d', rose: '#f3a3b1', rouge: '#e4453c', jaune: '#ffcf43', corr: '#d8203a' },
  NB: { pre: '#ffffff', laitue: '#ffffff', laitue2: '#dddddd', tableau: '#ffffff', creme: '#ffffff', piste: '#ffffff', rose: '#ffffff', rouge: '#ffffff', jaune: '#ffffff' },
  consigne: 'Complète le tableau des temps, en secondes. Un temps est effacé : son arrondi suffit. Range les escargots, du plus rapide au plus lent, et écris leurs lettres.',
  pouce: 'Le plus rapide a-t-il le temps le plus long, ou le plus court ?',
  verifier: () => { const e = COUREURS.find(c => c.arr), but = mil(e.arr), P = suite(400, i => 59000 + i * 10).filter(v => v % 100 === 50 ? v === but - 50 || v === but + 50 : arrondi(v, 100) === but), R = new Set(P.map(classer)); if (P.length !== 11 || R.size !== 1) throw new Error('le temps effacé change le classement'); return [...R][0]; },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { F, Fr, Fv, Fq, A, Ar, T, D, O, C } = crayon(K, 4), S = 'faster-one';
    // ── Le pré, ses bandes de tonte. ──
    let s = K.fond(nb ? '#fff' : c('pre')) + C(suite(12, i => K.p(`M${-140 + i * 110} -40h55l-60 1700h-55Z`, '#b9e681', RIEN)).join(''));
    // ── Le titre, le numéro sur un drapeau à damier. ──
    s += K.t(86, 94, 'Le grand prix', 74, { F: S, a: 'start', f: nb ? '#111' : '#4a2f6b' }) + K.t(86, 166, 'des escargots', 74, { F: S, a: 'start', f: nb ? '#111' : '#4a2f6b' });
    s += T('M790 212V46', 9, '#b9824d', '#ddd') + F('M796 50Q850 30 900 52T984 46V160Q930 178 884 158T796 166Z', '#ffffff') + K.dans('dam', '<path d="M796 50Q850 30 900 52T984 46V160Q930 178 884 158T796 166Z"/>', suite(5, r => suite(8, k => (r + k) % 2 ? K.r(796 + k * 24, 30 + r * 30, 24, 30, nb ? '#cfcfcf' : '#1d2b22', 0, RIEN) : '').join('')).join('')) + K.p('M796 50Q850 30 900 52T984 46V160Q930 178 884 158T796 166Z', 'none', K.o(4)) + Fr(890, 106, 45, c('jaune')) + K.t(890, 109, K.n, 50, { w: 800 });
    s += K.points(842, 198, { pas: 46, signe: (x, y, p) => K.p(spirale(x, y, 15), 'none', K.o(4)) + K.ro(x, y, 17, p ? nb ? '#bbb' : c('jaune') : '#fff', K.o(3)) + K.p(spirale(x, y, 11), 'none', K.o(3)) });
    s += K.consigne(66, 210, 918, 134, { z: 32, w: 600, lh: 1.22, v: 'center' });
    // ── La tribune : les limaces se penchent au-dessus du tableau. ──
    s += suite(7, i => K.g(128 + i * 132.5, 470, limace(K, i))).join('');
    // ── Le tableau des temps. ──
    const Y = (i) => 482 + i * 104;
    s += T('M150 1100V1180M900 1100V1180', 20, '#b9824d', '#ddd') + Fq(52, 462, 946, 652, c('tableau'), 14) + suite(38, i => i % 2 ? '' : K.r(62 + i * 24.4, 467, 24.4, 11, nb ? '#111' : '#fffbea', 0, RIEN)).join('');
    s += COUREURS.map((x, i) => { const y = Y(i), m = y + 52, v = temps(x); let g = i ? D(`M70 ${y}H980`, 3, '#3c6a5c', '#999') : '';
      g += K.g(152, m + 6, escargot(K, i, x.l)) + K.t(268, x.arr ? m - 32 : m - 20, x.nom, 33, { w: 800, a: 'start', f: nb ? '#111' : '#ffcf43' });
      const ligne = x.de ? [`${x.de[1]} s de ${x.de[0] === '+' ? 'plus' : 'moins'} que ${x.de[2]}`] : x.arr ? ['Temps effacé par la bave !', `Arrondi au dixième : ${x.arr} s`] : [x.dit];
      g += ligne.map((t, k) => K.t(268, (x.arr ? m + 2 : m + 18) + k * 32, t, x.dit ? 28 : 31, { w: x.dit ? 400 : 700, a: 'start', i: !!x.dit, f: nb ? '#111' : '#fffbea' })).join('');
      g += K.r(738, y + 13, 230, 78, '#ffffff', 8, K.o(4)) + K.t(948, m + 3, 's', 34, { w: 700, a: 'end' });
      if (x.t) g += K.t(904, m + 3, x.t, 50, { w: 800, a: 'end' }); else if (x.de) g += D(`M762 ${m + 25}H904`, 3, '#9ab3a8', '#999') + K.corr(K.t(904, m + 2, ecrit(v), 50, { w: 800, a: 'end', f: K.ROUGE }));
      else g += F(boucle([[760, m - 8], [784, m - 28], [820, m - 20], [856, m - 31], [896, m - 18], [910, m + 4], [890, m + 24], [850, m + 18], [812, m + 30], [774, m + 20]]), '#b7e38a', '#d5d5d5', 3) + O(`M786 ${m - 14}Q810 ${m - 22} 834 ${m - 14}Q812 ${m - 8} 786 ${m - 14}Z`, '#e4f7c8');
      return g + K.corr(K.t(702, m + 2, RANGS[[...this.reponse].indexOf(x.l)], 36, { w: 900, f: K.ROUGE, halo: '#ffffff' })); }).join('');
    // ── Le brouillon, une feuille posée sur le pré ; les laitues du virage. ──
    s += [[20, 1172, 74], [1034, 1180, 78], [-6, 1290, 70], [1052, 1300, 74]].map(([x, y, r], i) => laitue(K, x, y, r, i)).join('');
    s += K.g(525, 1206, C(K.r(-396, -72, 800, 150, '#1d2b22', 6, 'stroke="none" opacity=".25"')) + Fq(-402, -78, 804, 152, '#ffffff', 4) + K.t(-386, -56, 'brouillon', 28, { w: 600, a: 'start', f: nb ? '#777' : '#7d8a80' }), 1, -.6);
    // ── La ligne d'arrivée : les six cases, dans l'ordre du classement. ──
    s += K.p('M-40 1330Q525 1296 1090 1330V1640H-40Z', nb ? '#fff' : c('piste'), K.o(4)) + C(D('M-40 1494H1090', 5, '#8d809f'));
    s += K.cases(1382, { cote: 98, jeu: 46, x: 525, z: 76, dessin: (x, y, k) => K.p(`M${x - 11} ${y + k + 4}V${y - 11}H${x + k + 11}V${y + k + 4}`, 'none', K.o(6, '', nb ? '#111' : '#fffbea')) + K.r(x, y, k, k, '#fff', 4, K.o(4)) });
    s += suite(6, i => K.t(525 + (i - 2.5) * 144, 1348, RANGS[i], 34, { w: 800, f: nb ? '#111' : '#fffbea' })).join('');
    return s + K.pied({ z: 20, w: 600, f: nb ? '#111' : '#fffbea' }); },
  etapes: ['Caramel : 61,08 − 0,3 = 60,78. Bavette : 61,08 + 0,25 = 61,33. Flagada : 61,4 + 0,09 = 61,49.', 'Cornichon : son temps est entre 60,95 et 61,05. Il est donc derrière Caramel (60,78) et devant Mollo (61,08) : deuxième, sans même connaître son temps.', 'Dans l’ordre : 60,78 ; effacé ; 61,08 ; 61,33 ; 61,40 ; 61,49. Quel SPRINT !'] };
/** Une spirale de coquille, de rayon r. */
function spirale(x, y, r) { return 'M' + suite(26, i => { const a = i * .52, k = r * (1 - i / 27); return `${n1(x + k * Math.cos(a))} ${n1(y + k * Math.sin(a))}`; }).join('L'); }
/** Un escargot de course, tourné vers la droite ; (0, 0) : le milieu, 160 de long. La lettre est sur sa coquille. */
function escargot(K, n, l) { const nb = K.nb, E = K.encre, { F, Fr, D, T, Ar } = crayon(K, 4), P = ['#f0c9a0', '#e9b7a3', '#d9c08f'][n % 3], Q = ['#e4453c', '#3f8fd0', '#ffcf43', '#9a63b5', '#f08a3c', '#2fa08c'][n];
  let s = T('M58 -4C62 -20 60 -32 66 -42M44 -4C44 -22 38 -32 40 -44', 6, P) + F('M-84 38C-60 30 -40 26 -20 26C10 24 24 20 30 4C36 -14 62 -16 72 0C80 16 70 36 48 40C20 44 -50 42 -84 38Z', P);
  s += Fr(66, -44, 9, '#ffffff') + K.ro(68, -43, 4, E, RIEN) + Fr(40, -46, 9, '#ffffff') + K.ro(42, -45, 4, E, RIEN) + D('M58 20Q66 22 72 14', 3.4) + F('M29 6C34 -14 60 -18 71 -2L68 6Q48 -6 30 14Z', Q, '#ddd', 3.4);
  return s + Fr(-22, -6, 42, Q) + D('M-22 -48A42 42 0 0 1 20 -6M-60 -22A36 36 0 0 0 -40 28', 3.4, K.mele(Q, '#1d2b22', .35), '#999') + Fr(-22, -6, 29, '#ffffff', '#fff', 3.6) + K.t(-22, -3, l, 42, { w: 800 }); }
/** Une limace élégante, en buste, vue de face ; (0, 0) : le bas, caché par le tableau. n : ce qu'elle porte. */
function limace(K, n) { const nb = K.nb, E = K.encre, { F, Fr, Fv, D, T, Ar } = crayon(K, 3.8), P = ['#f3a3b1', '#c99ad0', '#f0b98a', '#e88fa8', '#d8b56a', '#b7a0dc', '#f3a3b1'][n];
  let s = T('M-14 -72C-16 -86 -24 -92 -26 -98M14 -72C16 -86 24 -92 26 -98', 6, P) + F('M-40 6C-44 -30 -36 -76 0 -78C36 -76 44 -30 40 6Z', P) + [-1, 1].map(g => Fr(g * 27, -101, 10, '#ffffff') + K.ro(g * 27, -99, 4.6, E, RIEN)).join('') + D('M-9 -44Q0 -35 9 -44', 4) + (nb ? '' : Ar(-19, -46, 6, '#e8566f', '#fff', 'opacity=".6"') + Ar(19, -46, 6, '#e8566f', '#fff', 'opacity=".6"'));
  if (n === 0) s += F('M-16 -76L-19 -114Q0 -120 19 -114L16 -76Z', '#1d2b22', '#777') + F('M-28 -76Q0 -68 28 -76Q26 -84 0 -82Q-26 -84 -28 -76Z', '#1d2b22', '#777') + F('M0 -18L-20 -28V-6ZM0 -18L20 -28V-6Z', '#e4453c', '#ddd');
  if (n === 1 || n === 5) s += suite(7, i => Fr(-30 + i * 10, n1(-24 + 12 * Math.sin(Math.PI * i / 6)), 6, '#ffffff', '#fff', 2.6)).join('') + (n === 5 ? F('M-20 -76L-16 -94L-6 -82L0 -98L6 -82L16 -94L20 -76Q0 -68 -20 -76Z', '#ffcf43') : '');
  if (n === 2) s += F('M-42 -78Q0 -100 42 -78Q30 -68 0 -70Q-30 -68 -42 -78Z', '#4f9b3f', '#ddd') + F('M-22 -78C-22 -100 22 -100 22 -78Q0 -70 -22 -78Z', '#4f9b3f', '#ddd') + Fr(16, -82, 7, '#e4453c');
  if (n === 3) s += suite(7, i => Fr(-36 + i * 12, n1(-18 + 9 * Math.sin(Math.PI * i / 6)), 11, '#9a63b5', '#e4e4e4', 3)).join('');
  if (n === 4) s += K.ro(27, -101, 16, 'none', K.o(4)) + D('M36 -88Q48 -60 40 -30', 3) + F('M0 -20L-20 -30V-8ZM0 -20L20 -30V-8Z', '#2fa08c', '#ddd') + F('M0 -56C-8 -64 -22 -58 -26 -50C-14 -48 -4 -50 0 -54C4 -50 14 -48 26 -50C22 -58 8 -64 0 -56Z', '#1d2b22', '#777', 2.6);
  if (n === 6) s += F('M4 -76C-14 -96 -26 -84 -18 -70C-12 -64 -2 -68 4 -76C10 -68 20 -64 24 -72C28 -86 18 -92 4 -76Z', '#e4453c', '#ddd') + Fr(4, -76, 5, '#ffcf43');
  return s; }
/** Une laitue du virage. */
function laitue(K, x, y, r, g) { const { F, D } = crayon(K, 4), q = K.alea(g + 3), tour = (R, n, j) => boucle(suite(n, i => vers([x, y], i * 360 / n + q(-6, 6), R * (i % 2 ? 1 - j : 1 + j)))); return F(tour(r, 24, .05), '#4f9b3f', '#e4e4e4') + F(tour(r * .74, 18, .06), '#7cc350') + F(tour(r * .46, 10, .1), '#e3f7bd') + D(suite(6, i => { const [a, b] = vers([x, y], i * 60 + 20, r * .5), [u, v] = vers([x, y], i * 60 + 20, r * .84); return `M${n1(a)} ${n1(b)}L${n1(u)} ${n1(v)}`; }).join(''), 3, '#3c7f45', '#999'); }

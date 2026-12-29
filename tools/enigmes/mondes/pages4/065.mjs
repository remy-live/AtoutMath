// NOMBRES FANTÔMES — six draps sur le fil, un calcul sur chacun ; un fantôme s'est assis sur un nombre. Le nombre caché est le numéro d'une fenêtre du manoir, et la fenêtre donne une lettre.
// Les pièges : ajouter au lieu de chercher (12 + 5 = 17), enlever au lieu d'ajouter (8 − 6 = 2), tout additionner (8 + 17 = 25) : ces trois fenêtres existent, avec leurs mauvaises lettres.
// L'unicité : verifier() essaie tous les nombres de 0 à 40 dans chaque trou ; un seul rend le calcul vrai, et une seule fenêtre le porte.
import { doux, pinceau, semis, suite, surCourbe } from '../outils-4F.mjs';
// [a, signe, b, total], null sous le fantôme
const DRAPS = [[null, '+', 5, 12], [8, '+', null, 17], [15, '−', null, 11], [null, '−', 6, 8], [null, '+', 9, 20], [20, '−', null, 8]];
const FENETRES = [[2, 'R'], [4, 'A'], [7, 'C'], [9, 'H'], [11, 'N'], [12, 'E'], [14, 'I'], [17, 'O'], [25, 'S']];
const cache = ([a, s, b, t]) => { const L = suite(41, x => x).filter(x => { const p = a ?? x, q = b ?? x; return (s === '+' ? p + q : p - q) === t; }); if (L.length !== 1) throw new Error('calcul'); return L[0]; }, fenetre = (n) => { const L = FENETRES.map((f, i) => i).filter(i => FENETRES[i][0] === n); if (L.length !== 1) throw new Error('fenêtre ' + n); return L[0]; };
const RANG = suite(6, i => `${i + 1}<tspan font-size="25" dy="-11">${i ? 'e' : 'er'}</tspan>`), FX = (i) => 158 + (i < 5 ? i : i - 5 + (i > 6 ? 1 : 0)) * 183.5, FY = (i) => i < 5 ? 494 : 662;
export default { nom: 'Nombres fantômes', reponse: 'CHAINE', dur: 2, maths: ['nombre manquant', 'additions et soustractions'], mecanisme: 'un nombre caché dans chaque calcul', monde: 'un manoir hanté en plein soleil, ses draps qui sèchent dans l’herbe', source: 'classe 65',
  police: 'quicksand', polices: ['griffy'], C: { encre: '#2b2050', ciel: '#8fdcf2', herbe: '#86cb52', herbe2: '#5fae3c', mur: '#c9b3ea', mur2: '#a98fd6', toit: '#5a4490', soleil: '#ffd84a', creme: '#fffdf3', rose: '#ffc9d6', corr: '#d3204c' }, NB: { ciel: '#ffffff', herbe: '#ffffff', mur: '#ffffff', toit: '#e2e2e2', soleil: '#ffffff', creme: '#ffffff', rose: '#ffffff' },
  consigne: 'Un fantôme cache un nombre dans chaque calcul. Trouve-le : c’est le numéro d’une fenêtre. Écris la lettre de la fenêtre.', pouce: 'Essaie un nombre à la place du fantôme. Le calcul n’est pas juste ? Change-le.',
  verifier: () => DRAPS.map(d => FENETRES[fenetre(cache(d))][1]).join(''),
  marque: (K, i) => K.t(0, 0, RANG[i], 38, { w: 700, f: K.nb ? '#111' : '#1f4d1c' }),
  feuille(K) { const nb = K.nb, E = K.encre, { F, R, V, Q, S, SR, SV, T, L } = pinceau(K), G = 'griffy';
    // ── Le plein jour : grand soleil à lunettes, trois nuages, des collines. ──
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#5cc4e8'], [.32, '#a9e6f5'], [.5, '#dff7f4']]));
    s += (nb ? '' : suite(14, i => K.p('M0 0L-60 -1400H60Z', '#fff3b8', 'stroke="none" opacity=".45"').replace('<path', `<path transform="translate(908 112) rotate(${i * 360 / 14})"`)).join('')) + K.g(908, 112, R(0, 0, 76, 'soleil') + L('M-56 -22H56', 7) + F('M-52 -22H-7Q-5 9 -28 11Q-50 11 -52 -22ZM7 -22H52Q50 11 28 11Q5 9 7 -22Z', 'encre', '#111') + L('M-42 -14L-31 1M17 -14L28 1', 4, '#ffffff', '#fff') + L('M-30 34Q0 54 30 34', 5) + (nb ? '' : K.ro(-52, 18, 11, '#ff9d6b', 'opacity=".7"') + K.ro(52, 18, 11, '#ff9d6b', 'opacity=".7"')));
    const nuage = (x, y, k) => K.g(x, y, F('M-80 26C-112 26 -112 -14 -74 -16C-70 -54 -18 -60 -2 -32C22 -52 62 -36 58 -6C92 -6 92 26 62 26Z', '#ffffff', '#fff'), k); s += nuage(1010, 236, .7) + nuage(60, 330, .5);
    // Le titre flotte, comme un drap.
    const TC = 'M74 124Q260 70 450 118T860 106', ti = (f, h, e) => surCourbe(K, 't' + f.slice(1, 3) + e, TC, 'Nombres fantômes', 92, { F: G, a: 'start', de: '0%', f, halo: h, he: e });
    s += K.decor((nb ? ti('#bbbbbb', '#bbb', 15) : ti('#2a7f9f', '#2a7f9f', 15)).replace('<text', '<text transform="translate(5 8)"') + ti('#ffffff', E, 14));
    // La consigne, écrite sur le plus gros nuage.
    const gros = 'M120 326C52 326 40 250 92 236C80 184 150 156 196 178C232 150 300 152 330 172C378 148 470 150 500 170C560 148 640 150 676 172C730 150 820 156 846 184C912 160 984 196 966 246C1008 270 996 326 930 326Z';
    s += (nb ? '' : K.p(gros, '#2a7f9f', 'opacity=".35" transform="translate(4 9)"')) + F(gros, '#ffffff', '#fff', 4.5) + K.consigne(92, 166, 866, 152, { z: 42, lh: 1.08, w: 700, a: 'center', v: 'center' });
    return s + manoir(K) + jardin(K); },
  etapes: ['Pour chasser le fantôme, on cherche ce qui manque : de 5 à 12, il y a 7. De 8 à 17, il y a 9.', 'Attention au 4e : il reste 8 quand on a enlevé 6, donc il y avait 14. Et sans sa chaîne, un fantôme n’est qu’un drap qui sèche !'] };
/** Un fantôme de 100 de haut environ, ventre vide : on peut y écrire le nombre. */
const FANTOME = 'M-46 44C-50 -6 -44 -58 0 -58C44 -58 50 -6 46 44Q38 58 30 44Q22 34 14 46Q6 58 -2 46Q-10 34 -18 46Q-26 58 -34 45Q-40 38 -46 44Z';
function manoir(K) { const nb = K.nb, E = K.encre, { F, R, V, Q, S, SR, SV, T, L } = pinceau(K); let s = '';
  s += S('M-40 760Q160 640 420 720T1090 660V860H-40Z', '#a6d977', '#fff');
  // Le toit : une ardoise basse, deux tourelles pointues, un pignon, deux cheminées et le chat.
  s += Q(330, 344, 44, 60, 'mur2', 2, '#ddd') + Q(322, 336, 60, 14, 'toit', 3) + Q(676, 344, 44, 60, 'mur2', 2, '#ddd') + Q(668, 336, 60, 14, 'toit', 3) + F('M150 372H900L950 428H100Z', 'toit', '#e2e2e2', 5) + (nb ? '' : K.p('M120 392H930M112 408H940', 'none', K.o(3, 'opacity=".4" stroke-dasharray="26 6"')));
  s += Q(82, 424, 886, 384, 'mur', 0, '#fff', 5) + (nb ? '' : suite(26, i => { const x = 250 + (i * 173) % 540, y = 440 + (i * 97) % 340; return K.p(`M${x} ${y}h26v13h-26z`, 'none', K.o(2.6, 'opacity=".35"', '#8e6fc0')); }).join(''));
  const tour = (x) => Q(x - 78, 424, 156, 384, 'mur2', 0, '#f2f2f2', 5) + F(`M${x - 98} 428Q${x - 34} 404 ${x} 352Q${x + 34} 404 ${x + 98} 428Z`, 'toit', '#d2d2d2', 5) + L(`M${x} 354V342`, 5) + R(x, 338, 6, 'soleil', '#fff', 3.4); s += tour(158) + tour(892);
  s += F('M424 428L525 336L626 428Z', 'mur', '#fff', 5) + F('M410 432L525 326L640 432L622 440L525 352L428 440Z', 'toit', '#d2d2d2', 4) + R(525, 396, 15, '#33265e', '#8d8d8d', 4) + L('M510 396H540M525 381V411', 3, 'mur2', '#fff');
  s += K.t(326, 403, 'n° ' + K.n, 40, { w: 700, f: nb ? '#111' : '#fff6cf' }) + suite(3, i => K.g(700 + i * 40, 403, F(FANTOME, i < 2 ? '#ffffff' : '#7d66b8', i < 2 ? '#111' : '#fff', 9) + [-15, 15].map(x => K.ov(x, -20, 8, 12, i < 2 && nb ? '#fff' : E, '')).join(''), .32)).join('');
  s += K.g(812, 374, F('M-26 0C-34 -26 -14 -40 4 -36L2 -54L14 -46H24L36 -54L36 -34C36 -26 30 -20 22 -18L22 0Z', 'encre', '#111', 2) + L('M-24 -4C-44 2 -50 -14 -42 -26', 7) + SR(13, -36, 2.6, 'soleil', '#fff') + SR(26, -36, 2.6, 'soleil', '#fff'));
  // Les neuf fenêtres : la lettre au carreau, le numéro sur l'appui.
  s += FENETRES.map(([n, l], i) => { const x = FX(i), y = FY(i); return F(`M${x - 52} ${y + 36}V${y - 26}Q${x - 52} ${y - 66} ${x} ${y - 66}T${x + 52} ${y - 26}V${y + 36}Z`, nb ? '#fff' : '#fff6cf', '#fff', 5) + L(`M${x - 46} ${y + 30}V${y - 24}Q${x - 46} ${y - 40} ${x - 34} ${y - 52}Q${x - 26} ${y - 14} ${x - 40} ${y + 30}ZM${x + 46} ${y + 30}V${y - 24}Q${x + 46} ${y - 40} ${x + 34} ${y - 52}Q${x + 26} ${y - 14} ${x + 40} ${y + 30}Z`, 3, 'rose', '#999') + K.t(x, y - 14, l, 62, { w: 700 }) + Q(x - 62, y + 30, 124, 48, i % 2 ? 'soleil' : 'soleil', 7, '#fff', 4) + K.t(x, y + 55, n, 44, { w: 700 }); }).join('');
  // La porte, et le fantôme qui sort avec son panier de linge.
  s += F('M462 808V672Q462 604 525 604T588 672V808Z', 'toit', '#cfcfcf', 5) + F('M474 808V676Q474 618 525 618T576 676V808Z', '#33265e', '#8d8d8d', 3) + K.g(518, 726, F(FANTOME, '#ffffff', '#fff', 4) + K.ov(-12, -22, 5, 8, E, '') + K.ov(12, -22, 5, 8, E, '') + L('M-7 -4Q0 3 7 -4', 3.4) + (nb ? '' : K.ov(-24, -8, 7, 4, '#ff9db4', '') + K.ov(24, -8, 7, 4, '#ff9db4', '')), 1.06) + F('M474 742H578L566 800H486Z', '#e0a050', '#e6e6e6') + L('M480 760H572M484 778H568', 3) + F('M480 742Q490 718 508 736Q520 712 540 734Q560 718 572 742Z', '#ffffff', '#fff');
  s += K.corr(DRAPS.map((d, k) => { const i = fenetre(cache(d)), x = FX(i), y = FY(i); return K.r(x - 66, y - 72, 132, 156, 'none', 14, K.o(8, '', K.ROUGE)); }).join(''));
  return s; }
function jardin(K) { const nb = K.nb, E = K.encre, { F, R, V, Q, S, SR, SV, T, L } = pinceau(K); let s = '';
  s += F('M-40 812Q250 796 525 808T1090 800V1640H-40Z', nb ? '#fff' : K.degrade('herbe', [[0, '#9ad862'], [.6, '#7cc348'], [1, '#69b23c']]), '#fff', 5);
  s += semis(70, 0, 830, 1050, 660, 44, 9, [[66, 830, 918, 440], [100, 1300, 850, 180]]).map(([x, y, h]) => h < .3 ? K.g(x, y, suite(5, i => K.ro(6.5 * Math.cos(i * 1.257), 6.5 * Math.sin(i * 1.257), 4.4, '#fff', nb ? K.o(2) : '')).join('') + K.ro(0, 0, 3.6, nb ? '#111' : '#ffd84a', '')) : K.p(`M${K.n1(x)} ${K.n1(y)}l-7 -15M${K.n1(x + 3)} ${K.n1(y)}v-19M${K.n1(x + 6)} ${K.n1(y)}l8 -14`, 'none', K.o(3.4, '', nb ? '#999' : '#4f9a2f'))).join('');
  // Deux fils, trois piquets, six draps.
  s += [58, 992].map(x => Q(x - 9, 826, 18, 470, '#a8683a', 6, '#ddd', 4)).join('') + [848, 1000, 1152].map(y => K.p(`M58 ${y}Q525 ${y + 22} 992 ${y}`, 'none', K.o(5))).join('');
  const BORD = ['#ffd1dc', '#ffe48a', '#bfe6ff', '#d3f0b0', '#e3d0ff', '#ffd9b0'];
  s += DRAPS.map((d, i) => { const x = 80 + (i % 2) * 452, y = 848 + Math.floor(i / 2) * 152 + 9, w = 438, h = 128, D = `M${x} ${y}Q${x + w / 2} ${y + 9} ${x + w} ${y}Q${x + w - 7} ${y + h / 2} ${x + w} ${y + h - 6}Q${x + w * .84} ${y + h + 10} ${x + w * .68} ${y + h - 3}T${x + w * .34} ${y + h - 3}T${x} ${y + h - 6}Q${x + 7} ${y + h / 2} ${x} ${y}Z`;
    const m = [() => suite(12, k => K.ro(x + 20 + k * 36, y + h - 11, 6, nb ? '#bbb' : '#fff', '')), () => suite(23, k => K.r(x + 4 + k * 20, y + h - 24, 10, 40, nb ? '#c9c9c9' : '#fff', 0, '')), () => suite(13, k => K.p(`M${x + 2 + k * 36} ${y + h - 6}l18 -13l18 13`, 'none', K.o(5, '', nb ? '#aaa' : '#fff')))][i % 3]().join('');
    let t = (nb ? '' : K.p(D, '#3f8a2a', 'opacity=".4" transform="translate(8 12)"')) + K.dans('dr' + i, `<path d="${D}"/>`, K.r(x - 10, y - 10, w + 20, h + 40, nb ? '#fff' : '#fffdf3', 0, '') + K.r(x - 10, y + h - 24, w + 20, 60, nb ? '#fff' : BORD[i], 0, '') + m) + K.p(D, 'none', K.o(4.5));
    // Les pinces, l'ordre, puis le calcul : le fantôme tient la place du nombre.
    t += [x + 26, x + w - 26].map(X => F(`M${X - 6} ${y - 12}H${X + 6}V${y + 18}H${X - 6}Z`, '#e8a14e', '#ddd', 3)).join('') + K.t(x + 46, y + 58, RANG[i], 40, { w: 700, f: nb ? '#111' : '#5a4490' });
    const mots = [d[0], d[1], d[2], '=', d[3]], z = 60, lar = mots.map(v => v === null ? 92 : String(v).length * z * .56 + (/\d/.test(v) ? 0 : 4)), J = 11, tot = lar.reduce((a, b) => a + b, 0) + 4 * J; let X = x + w / 2 + 36 - tot / 2; const cy = y + 57;
    return t + mots.map((v, k) => { const c = X + lar[k] / 2; X += lar[k] + J; return v === null ? K.g(c, cy + 3, F(FANTOME, '#ffffff', '#fff', 4.6) + K.ov(-13, -40, 4.4, 6.4, E, '') + K.ov(13, -40, 4.4, 6.4, E, '') + L('M-5 -28Q0 -23 5 -28', 3) + K.corr(K.t(0, 10, cache(d), 54, { w: 700, f: K.ROUGE })), .95) : K.t(c, cy + 3, v, z, { w: 700 }); }).join(''); }).join('');
  // Les cases : six mouchoirs sur leur propre fil.
  s += K.p('M40 1366Q525 1378 1010 1366', 'none', K.o(4.5));
  return s + K.cases(1366, { cote: 108, jeu: 34, marque: 32, z: 78, w: 700, dessin: (x, y, c, i) => (nb ? '' : K.r(x + 6, y + 9, c, c, '#3f8a2a', 6, 'opacity=".45"')) + F(`M${x} ${y}H${x + c}V${y + c - 4}Q${x + c * .75} ${y + c + 8} ${x + c / 2} ${y + c - 1}T${x} ${y + c - 4}Z`, '#ffffff', '#fff', 4.4) + [x + 13, x + c - 13].map(X => F(`M${X - 5} ${y - 12}H${X + 5}V${y + 14}H${X - 5}Z`, '#e8a14e', '#ddd', 3)).join('') }) + K.pied({ z: 20, w: 700, f: nb ? '#111' : '#173d14' }); }

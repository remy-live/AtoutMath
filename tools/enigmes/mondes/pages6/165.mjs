// OÙ EST LE PLI ? — trois feuilles quadrillées tachées d'encre fraîche, puis repliées : chaque tache a laissé son reflet. On retrouve l'axe (les milieux entre une goutte et son reflet), on le trace à la règle : il passe sur deux lettres du bord.
// Feuille 1 : un axe horizontal qui n'est pas au milieu ; feuille 2 : un axe à 45° ; feuille 3 : un axe qui descend d'un carreau pour deux, qu'on ne trouve qu'avec deux milieux.
// Unicité : verifier() ne lit pas l'axe : il prend une goutte et son reflet DESSINÉS, en déduit la médiatrice, contrôle que toutes les autres gouttes et le contour de la tache se replient dessus, puis exige deux lettres exactement sur le trait, et aucune autre à moins de 55.
import { RIEN, boucle, crayon, dist, ecart, milieu, n1, pli, signes } from '../outils-6-17.mjs';
const C = 39, N = 10, COINS = [[86, 388], [574, 388], [574, 854]];
const FEUILLES = [
  { axe: [[0, 6], [10, 6]], tache: [[2, 3.4], [3, 2.9], [4.4, 3.4], [5.6, 2.9], [7.4, 3.2], [8.1, 4.3], [6.9, 5.2], [5.5, 4.5], [4, 5.4], [2.5, 4.9]], gouttes: [[1, 3, 11], [9, 3, 16.5], [9, 5, 6.5]], lettres: [['C', 0, 6], ['A', 10, 6], ['M', 0, 4], ['E', 2, 0], ['S', 10, 4], ['T', 10, 8], ['O', 6, 0], ['L', 5, 10], ['N', 0, 8], ['U', 10, 1]] },
  { axe: [[0, 9], [9, 0]], tache: [[5.3, 5.3], [6.6, 4], [8, 4.6], [7.4, 6], [7.8, 7], [6.4, 7.1], [5.6, 6.4]], gouttes: [[8, 3, 6.5], [4, 8, 16.5], [7, 8, 11]], lettres: [['H', 0, 9], ['I', 9, 0], ['O', 7, 10], ['T', 10, 10], ['L', 0, 6], ['N', 6, 0], ['E', 10, 4], ['R', 10, 7], ['G', 3, 10], ['P', 0, 3], ['U', 3, 0]] },
  { axe: [[0, 2], [10, 7]], tache: [[4.6, 2.6], [5.6, 1.4], [6.9, 2], [8.4, 2.2], [8, 3.6], [6.6, 3.5], [5.7, 3.9]], gouttes: [[8, 1, 6.5], [3, 1, 16.5], [9, 4, 11]], lettres: [['E', 0, 2], ['R', 10, 7], ['T', 0, 6], ['U', 0, 8], ['A', 10, 3], ['L', 10, 1], ['N', 5, 0], ['O', 2, 10], ['M', 5, 10], ['S', 9, 10]] }];
const pose = (k) => ([x, y, ...r]) => [COINS[k][0] + x * C, COINS[k][1] + y * C, ...r];
/** Tout ce qui se dessine sur la feuille k, en points de la page : la tache et ses gouttes, puis leurs reflets. */
const dessin = (k) => { const F = FEUILLES[k], p = pose(k), A = F.axe.map(p), re = (q) => [...pli(q, ...A), ...q.slice(2)]; const t = F.tache.map(p), g = F.gouttes.map(p); return { t, g, t2: t.map(re), g2: g.map(re), L: F.lettres.map(([l, x, y]) => [...p([x, y]), l]), A }; };
export default { nom: 'Où est le pli ?', reponse: 'CAHIER', dur: 2, maths: ['retrouver et tracer un axe de symétrie'], mecanisme: 'l’axe passe par les milieux', monde: 'le bureau d’un vieux livre mordeur, feuilles pliées, encre violette et pâtés', source: '6e, chapitre 17',
  police: 'patrick-hand', polices: ['henny-penny'], C: { encre: '#1f1a3d', ocre: '#e9ad3a', papier: '#fffaf0', violet: '#4b3a9c', rouge: '#c63d3a', or: '#f8d77e', corr: '#d3135b' }, NB: { ocre: '#ffffff', papier: '#ffffff', rouge: '#ffffff', or: '#ffffff', violet: '#8d8d8d' },
  consigne: 'Encre fraîche, feuille pliée : la tache a un reflet. Trace chaque pli à la règle. Il passe sur deux lettres : écris-les, de gauche à droite.', pouce: 'Relie une goutte à son reflet : le pli passe pile au milieu. Fais-le deux fois par feuille.',
  verifier: () => FEUILLES.map((F, k) => { const d = dessin(k), P = d.g[0], Q = d.g2[0], M = milieu(P, Q), M2 = [M[0] + Q[1] - P[1], M[1] - Q[0] + P[0]]; for (const [a, b] of [...d.g.map((q, i) => [q, d.g2[i]]), ...d.t.map((q, i) => [q, d.t2[i]])]) if (dist(pli(a, M, M2), b) > .5) throw new Error('un reflet est mal posé');
    const S = d.L.filter(q => ecart(q, M, M2) < .5), R = d.L.filter(q => !S.includes(q)); if (S.length !== 2) throw new Error(`feuille ${k + 1} : ${S.length} lettres sur le pli`); if (R.some(q => ecart(q, M, M2) < 55)) throw new Error('une lettre trop près du pli'); return S.sort((a, b) => a[0] - b[0]).map(q => q[2]).join(''); }).join(''),
  marque: (K, i) => i % 2 ? '' : K.p('M-46 34V12H172V34', 'none', K.o(4)) + K.r(37, -24, 52, 52, K.encre, 9, K.o(4)) + K.t(63, 3, i / 2 + 1, 42, { f: '#ffffff' }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, P = crayon(K, 4), T = 'henny-penny', w = N * C;
    let s = K.fond(c('ocre')) + (nb ? '' : K.grain(.2, '#8a5a10', { fin: .3 }) + K.suite(7, i => K.p(`M-30 ${150 + i * 235}Q300 ${120 + i * 235} 560 ${160 + i * 235}T1090 ${140 + i * 235}`, 'none', `stroke="#d3942a" stroke-width="5" opacity=".6"`)).join(''));
    // Des éclaboussures sur le bureau : du décor, loin des feuilles.
    const pate = (x, y, k, a = 0) => K.g(x, y, K.p(boucle([[0, -40], [16, -22], [44, -20], [28, 2], [40, 26], [12, 24], [-6, 46], [-18, 22], [-46, 16], [-26, -4], [-34, -30], [-12, -22]]), nb ? '#e2e2e2' : c('violet'), nb ? K.o(2.4) : RIEN), k, a);
    s += pate(1010, 330, .8, 20) + pate(30, 1290, .7, 70) + pate(520, 1330, .34, 10) + pate(1022, 1500, .5);
    s += K.g(24, 203, livre(K, P), .85);
    // Les trois feuilles.
    FEUILLES.forEach((F, k) => { const [x, y] = COINS[k], d = dessin(k), f = nb ? '#8d8d8d' : c('violet');
      s += (nb ? '' : K.r(x - 26, y - 24, w + 62, w + 62, '#a8731a', 14, `${RIEN} opacity=".5"`)) + K.r(x - 32, y - 32, w + 64, w + 64, c('papier'), 12, K.o(4));
      s += K.suite(N + 1, i => K.li(x + i * C, y, x + i * C, y + w, 1.8, `opacity="${nb ? .5 : .38}"`) + K.li(x, y + i * C, x + w, y + i * C, 1.8, `opacity="${nb ? .5 : .38}"`)).join('');
      s += [d.t, d.t2].map((t, i) => K.p(boucle(t), i ? nb ? '#d9d9d9' : '#8f82cf' : f, K.o(nb ? 3 : 0, '', nb ? E : 'none'))).join('') + [d.g, d.g2].map((g, i) => g.map(q => K.ro(...q, i ? nb ? '#d9d9d9' : '#8f82cf' : f, nb ? K.o(3) : RIEN)).join('')).join('');
      if (K.sol) { const U = [d.A[1][0] - d.A[0][0], d.A[1][1] - d.A[0][1]], l = Math.hypot(...U), v = [U[0] / l * 30, U[1] / l * 30]; s += d.g.slice(0, 2).map((q, i) => { const m = milieu(q, d.g2[i]); return `<path d="M${n1(q[0])} ${n1(q[1])}L${n1(d.g2[i][0])} ${n1(d.g2[i][1])}" stroke="${K.ROUGE}" stroke-width="4" stroke-dasharray="9 7"/>` + K.ro(...m, 7, K.ROUGE, RIEN); }).join('') + `<path d="M${n1(d.A[0][0] - v[0])} ${n1(d.A[0][1] - v[1])}L${n1(d.A[1][0] + v[0])} ${n1(d.A[1][1] + v[1])}" stroke="${K.ROUGE}" stroke-width="7"/>`; }
      s += d.L.map(([a, b, l], i) => K.ro(a, b, 25, '#ffffff', K.o(3.6)) + K.t(a, b + 1, l, 41)).join('');
      if (K.sol) s += d.L.filter(q => ecart(q, ...d.A) < 1).map(q => K.ro(q[0], q[1], 29, 'none', K.o(7, '', K.ROUGE))).join('');
      s += K.r(x - 42, y - 42, 58, 58, E, 10, K.o(4)) + K.t(x - 13, y - 12, k + 1, 46, { f: '#ffffff' }); });
    s += K.t(66, 122, 'Où est le pli ?', 88, { F: T, a: 'start', f: nb ? '#fff' : c('rouge'), halo: nb ? '#111' : '#fffaf0', he: nb ? 8 : 14 });
    s += K.consigne(66, 172, 918, 172, { z: 44, lh: 1.18, v: 'center' });
    s += K.g(806, 106, K.p('M-58 -30H46L60 0L46 30H-58Z', c('papier'), K.o(4)) + K.t(-4, 1, K.n, 46, { F: T })) + signes(K, 896, 106, 38, p => K.p('M0 -20C9 -6 14 2 14 9A14 14 0 0 1 -14 9C-14 2 -9 -6 0 -20Z', p ? nb ? '#111' : c('violet') : '#ffffff', K.o(3.4)));
    return s + K.cases(1382, { cote: 100, jeu: 26, z: 78, marque: 40, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 10, K.o(5)) }) + K.pied({ z: 21 }); },
  etapes: ['Le pli passe au milieu entre une goutte et son reflet. Deux milieux, un coup de règle : c’est l’axe de symétrie.', 'Feuille 1 : l’axe est horizontal, sous le milieu de la feuille ; il touche C et A. Feuille 2 : il suit la diagonale des carreaux, de H à I. Feuille 3 : il descend d’un carreau tous les deux carreaux, de E à R.', 'Ce livre a encore faim : cachez votre CAHIER !'] };
/** Le livre qui claque : deux plats de cuir rouge pour mâchoires, des pages pour dents, un signet pour langue. */
function livre(K, P) { const nb = K.nb, E = K.encre, R = '#c63d3a', S = '#9c2a2e';
  let s = (nb ? '' : K.ov(290, 1276, 200, 20, '#a8731a', `${RIEN} opacity=".5"`));
  // Les pieds, la mâchoire du bas.
  s += P.T('M200 1206V1262H164M330 1210V1266H366', 12, '#e2a05a', '#fff', 4);
  s += P.F('M118 1112L454 1176L446 1222L108 1160Z', S, '#d9d9d9', 5) + P.F('M120 1090L452 1152L454 1178L118 1114Z', '#fff6e0', '#fff', 5) + K.p('M124 1099L450 1160M122 1107L452 1169', 'none', K.o(2)) ;
  // La gueule, la langue-signet, les dents de papier.
  s += K.p('M112 1100C96 1040 110 960 140 912L470 850L452 1152Z', nb ? '#fff' : '#2a1d4a', K.o(5)) + P.F('M136 1086C220 1040 300 1096 372 1082C430 1070 470 1090 500 1132L470 1134L462 1162C430 1112 390 1112 350 1118C270 1130 200 1096 140 1104Z', '#f0708a', '#fff', 5) + K.p('M176 1082C250 1066 330 1108 440 1096', 'none', K.o(3));
  s += K.suite(7, i => { const x = 156 + i * 44, y = 934 - i * 8.4; return P.F(`M${x} ${y}L${x + 42} ${n1(y - 8)}L${x + 23} ${n1(y + 40)}Z`, '#fff6e0', '#fff', 4); }).join('') + K.suite(6, i => { const x = 146 + i * 48, y = 1093 + i * 9; return P.F(`M${x} ${y}L${x + 42} ${n1(y + 8)}L${x + 19} ${n1(y - 34)}Z`, '#fff6e0', '#fff', 4); }).join('');
  // La mâchoire du haut : tranche, plat, ferrures dorées.
  s += P.F('M142 890L468 826L474 852L144 918Z', '#fff6e0', '#fff', 5) + K.p('M144 899L470 835M144 908L472 844', 'none', K.o(2)) + P.F('M118 868L456 776C474 774 484 790 482 806L478 828L132 900C112 900 104 878 118 868Z', R, '#fff', 5) + P.O('M130 874L458 786C468 784 474 792 472 800L134 886Z', '#e2625a') + P.F('M428 784L456 776C474 774 484 790 482 806L478 828L446 835Z', '#f8d77e', '#fff', 4) + P.F('M118 868L160 857L168 893L132 900C112 900 104 878 118 868Z', '#f8d77e', '#fff', 4);
  // Le dos du livre, qui fait charnière.
  s += P.F('M118 868C84 884 74 1000 82 1080C86 1130 94 1160 108 1160L126 1112C112 1060 114 960 142 896Z', R, '#fff', 5) + K.p('M88 960L116 966M84 1040L113 1040M94 1112L118 1104', 'none', K.o(5, '', nb ? E : '#f8d77e'));
  // Deux gros yeux furieux, posés sur le plat ; l'encre qui gicle.
  s += P.oeil(262, 800, 34, .7, .5) + P.oeil(342, 780, 34, .6, .6) + P.T('M222 752L292 772M384 726L322 752', 10, S, '#fff', 4);
  const g = (x, y, k, a) => K.g(x, y, K.p('M0 -20C9 -6 14 2 14 9A14 14 0 0 1 -14 9C-14 2 -9 -6 0 -20Z', nb ? '#8d8d8d' : '#4b3a9c', nb ? K.o(3) : RIEN), k, a);
  return s + g(494, 1016, 1.3, -80) + g(476, 950, .9, -60) + g(506, 960, .6, -50) + g(486, 1076, .8, -100); }

// LES ENCLOS — la question est posée à l'envers : la pancarte donne un périmètre, on cherche l'enclos. Huit enclos, six pancartes ; les côtés sont a, b ou des nombres, les longueurs égales sont codées, les rectangles ont leurs angles droits.
// Les pièges : 4a n'est pas le rectangle de 4 sur a, ni 3a celui de 3 sur a (c'est leur AIRE) ; 2a + b et a + 2b ; le demi-périmètre. Le rectangle de 3 sur a est la bonne réponse d'une autre pancarte, 2a + 6.
// Unicité : verifier() fait la somme des côtés de chaque enclos DESSINÉ (et relit le dessin : mêmes lettres, mêmes longueurs ; angle droit codé, angle droit tracé), et n'accepte qu'un enclos par pancarte. Une ou deux erreurs ne font pas d'autre mot (dictionnaire) ; SOURCE demanderait d'échanger 2a + 2b et a + b + 3.
import { RIEN, alea, boucle, ex, n1, pareil, pinceau, suite } from '../outils-5-07.mjs'; import { angle, egal, mesure } from '../maths.mjs';
const rec = (L, H) => [[-L / 2, -H / 2], [L / 2, -H / 2], [L / 2, H / 2], [-L / 2, H / 2]];
// q : les sommets ; c : la longueur de chaque côté ; vu : les côtés dont on écrit la longueur ; t : les traits de codage, côté par côté ; r : quatre angles droits ; o : où poser la lettre.
const ENCLOS = [
  { l: 'R', y: 467, q: rec(206, 104), c: ['a', '3', 'a', '3'], vu: [0, 1], r: 1, o: [-40, 0] },
  { l: 'O', y: 483, q: rec(128, 128), c: ['a', 'a', 'a', 'a'], vu: [0], t: [1, 1, 1, 1], r: 1, o: [0, 0] },
  { l: 'N', y: 616, q: [[-104, 52], [0, -56], [104, 52]], c: ['b', 'b', 'a'], vu: [0, 2], t: [2, 2, 0], o: [0, 9] },
  { l: 'S', y: 643, q: [[-112, 58], [46, -62], [104, 58]], c: ['b', '3', 'a'], vu: [0, 1, 2], o: [22, 10] },
  { l: 'E', y: 825, q: [[-88, 62], [0, 62 - 176 * Math.sqrt(3) / 2], [88, 62]], c: ['a', 'a', 'a'], vu: [2], t: [1, 1, 1], o: [0, 11] },
  { l: 'C', y: 841, q: rec(206, 116), c: ['a', 'b', 'a', 'b'], vu: [2, 1], r: 1, o: [-44, 0] },
  { l: 'U', y: 1049, q: [[-70, 64], [0, -88], [70, 64]], c: ['a', 'a', 'b'], vu: [0, 2], t: [1, 1, 0], o: [0, 19] },
  { l: 'L', y: 1041, q: rec(176, 118), c: ['a', '4', 'a', '4'], vu: [2, 1], r: 1, o: [36, 0] }].map(e => ({ ...e, q: e.q.map(p => p.map(v => v * .92)), o: e.o.map(v => v * .92) }));
const PANCARTES = ['2a + 2b', '4a', '2a + b', '2a + 6', 'a + b + 3', '3a'], long = (A, B) => Math.hypot(A[0] - B[0], A[1] - B[1]);
const bons = PANCARTES.map(p => ENCLOS.filter(e => pareil(p, e.c.join(' + '), 'ab')));
export default { nom: 'Les enclos', reponse: 'COURSE', dur: 2, maths: ['exprimer un périmètre avec des lettres'], mecanisme: 'du périmètre à la figure', monde: 'un ranch d’autruches, barrières blanches et terre orange', source: '5e, chapitre 7',
  police: 'barlow-condensed', polices: ['rye'], C: { encre: '#2c1830', ciel: '#59c7c2', sable: '#f4b676', sable2: '#e0904c', clair: '#ffe9c4', blanc: '#fffdf7', rose: '#f49a92', plume: '#3a2a4d', brique: '#c23b2a', corr: '#0a5fb4' }, NB: { ciel: '#ffffff', sable: '#ffffff', sable2: '#e6e6e6', clair: '#ffffff', rose: '#ffffff', plume: '#c4c4c4', brique: '#dddddd' },
  consigne: 'Chaque pancarte donne un périmètre. Écris dessous la lettre de l’enclos qui a ce périmètre.',
  pouce: 'Fais le tour avec ton doigt et ajoute tous les côtés, même ceux qui n’ont que le code.',
  verifier: () => { ENCLOS.forEach(e => { const n = e.q.length, L = e.q.map((p, i) => long(p, e.q[(i + 1) % n])); e.c.forEach((a, i) => e.c.forEach((b, j) => { if (a === b && Math.abs(L[i] - L[j]) > 1.5) throw new Error('longueurs fausses : ' + e.l); if (a !== b && Math.abs(L[i] - L[j]) < 8) throw new Error('longueurs ambiguës : ' + e.l); if (e.t && (a === b) !== (e.t[i] === e.t[j])) throw new Error('codage : ' + e.l); })); if (e.r) e.q.forEach((p, i) => { if (Math.abs(mesure(e.q[(i + 3) % 4], p, e.q[(i + 1) % 4]) - 90) > .1) throw new Error('angle droit : ' + e.l); }); });
    return bons.map((B, i) => { if (B.length !== 1) throw new Error(`${PANCARTES[i]} : ${B.length} enclos`); return B[0].l; }).join(''); },
  feuille(K) { const { nb, c } = K, E = K.encre, P = pinceau(K, 4), q = alea(64);
    // Le ciel, les mesas, la terre.
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#2fa7a8'], [.12, '#7ed8cf'], [.17, '#d9f3dc'], [1, '#d9f3dc']]));
    s += P.C(K.ro(330, 210, 120, '#fff3b8', 'stroke="none" opacity=".75"')) + P.F('M-40 236V150H30L44 128H176L192 164H250L268 214H420L436 178H590L606 236Z', '#e07b4c', '#ffffff', 4) + P.C(K.p('M44 128L60 236M110 128L104 236M176 128L166 236M470 178L478 236M560 178L550 236', 'none', K.o(4, 'opacity=".35"')));
    s += P.F('M-40 226Q300 204 640 224T1090 216V1640H-40Z', c('sable'), '#ffffff', 4.5) + P.C(suite(34, () => { const x = q(0, 1040), y = q(250, 1190), w = q(24, 90); return K.p(`M${n1(x)} ${n1(y)}q${n1(w / 2)} -7 ${n1(w)} 0`, 'none', K.o(4, 'opacity=".5"', c('sable2'))); }).join(''));
    const touffe = (x, y) => P.D(`M${x} ${y}q-3 -14 -12 -20M${x} ${y}q0 -18 0 -26M${x} ${y}q3 -14 12 -20`, 4, '#6d8f3e', '#999999');
    s += [[44, 560], [372, 604], [52, 980], [366, 786], [364, 1006], [690, 600], [56, 1170], [684, 1160]].map(([x, y]) => touffe(x, y)).join('');
    // ── Une petite autruche : le corps en boule, le cou qui dépasse.
    const petite = (x, y, k, g = 1) => K.g(x, y, P.D('M-8 -26V6M8 -26V6M-8 6h-10M8 6h10', 6, '#c96f63') + P.F('M-34 -44C-48 -60 -44 -70 -34 -70C-22 -80 26 -78 30 -50C32 -28 8 -18 -10 -22C-24 -24 -34 -32 -34 -44Z', c('plume'), '#c4c4c4', 4) + P.F('M-34 -44C-52 -44 -54 -62 -42 -66C-40 -56 -36 -50 -34 -44Z', c('blanc'), '#ffffff', 3.4) + P.T('M20 -56C34 -74 20 -96 30 -116', 9, c('rose')) + P.F('M20 -118C18 -134 40 -138 46 -124L64 -118C62 -110 48 -110 40 -108C28 -106 22 -110 20 -118Z', c('rose'), '#ffffff', 3.6) + K.ro(36, -122, 5.4, '#fff', K.o(2.4)) + K.ro(37, -122, 2.4, E, RIEN) + P.D('M24 -130l-6 -9M28 -133l-2 -10', 3), k, 0, k * g);
    // ── Les huit enclos : une barrière blanche, des poteaux aux coins, une lettre au milieu.
    const CX = [206, 540];
    ENCLOS.forEach((e, i) => { const x = CX[i % 2], y = e.y, Q = e.q.map(([a, b]) => [x + a, y + b]), n = Q.length, d = 'M' + Q.map(p => p.map(n1).join(' ')).join('L') + 'Z', m = [Q.reduce((a, p) => a + p[0], 0) / n, Q.reduce((a, p) => a + p[1], 0) / n];
      s += P.C(K.p(d, '#b8692f', `${RIEN} opacity=".45" transform="translate(9 11)"`)) + K.p(d, c('clair'), K.o(15)) + K.p(d, 'none', K.o(8, '', c('blanc')));
      s += { R: petite(x + 26, y + 40, .56), C: petite(x + 48, y + 44, .67, -1), L: petite(x - 30, y + 45, .62, 1) }[e.l] || '';
      s += P.Fr(x + e.o[0], y + e.o[1], 24.5, c('blanc'), '#ffffff', 3.2) + K.t(x + e.o[0], y + e.o[1] + 1, e.l, 44, { w: 800 }) + (bons.some(B => B[0] === e) ? K.corr(K.ro(x + e.o[0], y + e.o[1], 27, 'none', K.o(7, '', K.ROUGE))) : '');
      // Les codages en dernier : rien ne passe par-dessus un angle droit ou un trait d'égalité.
      if (e.r) s += Q.map((p, j) => angle(K, Q[(j + n - 1) % n], p, Q[(j + 1) % n], { r: 47, droit: true, e: 3 })).join('');
      s += Q.map(p => P.Fr(p[0], p[1], 9, c('blanc'), '#ffffff', 3.6)).join('') + (e.t ? e.t.map((k, j) => k ? egal(K, Q[j], Q[(j + 1) % n], k, { h: 12, e: 4.6, pas: 12 }) : '').join('') : '');
      s += e.vu.map(j => { const A = Q[j], B = Q[(j + 1) % n], p = e.t?.[j] ? .32 : .5, M = [A[0] + (B[0] - A[0]) * p, A[1] + (B[1] - A[1]) * p], u = [B[1] - A[1], A[0] - B[0]], l = Math.hypot(...u), g = (M[0] - m[0]) * u[0] + (M[1] - m[1]) * u[1] > 0 ? 1 : -1, k = /\d/.test(e.c[j]) ? 30 : 28; return ex(K, M[0] + g * u[0] / l * k, M[1] + g * u[1] / l * k, e.c[j], 46, { w: 700 }); }).join(''); });
    // ── La grande autruche, qui surveille tout le monde.
    s += P.C(K.ov(872, 1186, 130, 16, '#b8692f', 'stroke="none" opacity=".5"'));
    const patte = (d, X) => P.T(d, 17, c('rose')) + P.F(`M${X - 16} 1166C${X - 46} 1168 ${X - 60} 1186 ${X - 50} 1190H${X + 22}C${X + 28} 1178 ${X + 16} 1164 ${X + 8} 1164Z`, c('rose'), '#ffffff', 4) + P.D(`M${X - 28} 1190Q${X - 22} 1180 ${X - 10} 1178`, 3);
    s += patte('M922 990L956 1072L938 1168', 940) + patte('M842 996L864 1080L824 1168', 826);
    s += P.F('M968 830C1010 790 1066 806 1072 850C1080 900 1040 926 1000 924C1050 950 1000 984 966 954Z', c('blanc'), '#ffffff') + P.D('M1040 838Q1012 846 996 868M1044 880Q1016 880 1000 896', 3.4);
    s += K.p(boucle([[760, 850], [800, 796], [870, 776], [950, 792], [1004, 846], [1006, 926], [958, 990], [880, 1010], [806, 984], [766, 922]]), c('plume'), K.o(4.5)) + P.F('M830 860C880 826 960 846 986 900C960 912 964 936 930 938C912 958 884 946 870 948C842 936 820 900 830 860Z', nb ? '#ffffff' : '#574070', '#ffffff') + P.D('M868 884Q910 878 942 902M872 912Q900 912 916 924', 3.6);
    s += P.T('M806 872C742 812 760 716 806 640C850 566 868 480 836 374', 34, c('rose')) + [[792, 676], [830, 590], [848, 500], [844, 430]].map(([x, y]) => P.D(`M${x - 12} ${y}q12 7 24 0`, 3.4, '#cf6a64')).join('');
    s += P.F('M776 806C744 820 752 872 792 884C836 890 850 850 832 826Z', c('blanc'), '#ffffff') + P.D('M786 826l8 14M806 830l4 16M774 846l12 10', 3.4);
    s += K.g(836, 352, P.D('M22 -60C28 -88 48 -92 58 -104M10 -66C8 -92 18 -104 20 -120M34 -54C50 -66 64 -66 76 -76', 5) + P.F('M-52 -18C-54 -58 -10 -76 26 -64C60 -52 66 -8 40 16C24 32 -4 34 -22 26C-52 32 -118 30 -124 14C-122 2 -82 0 -52 -18Z', c('rose'), '#ffffff', 4.5) + P.F('M-124 14C-122 2 -86 -2 -58 -12C-46 0 -48 18 -60 28C-88 30 -120 28 -124 14Z', '#ffc84a', '#ffffff', 4) + P.D('M-122 15Q-84 12 -52 10M-88 2v5', 3.4)
      + P.Fr(-4, -26, 25, '#fff', '#ffffff', 4) + K.ro(-10, -24, 13, E, RIEN) + K.ro(-14, -29, 4.6, '#fff', RIEN) + P.F('M-30 -32C-24 -54 14 -56 22 -28C8 -40 -16 -42 -30 -32Z', '#d9736c', '#dddddd', 3.4) + P.D('M-28 -36l-13 -11M-18 -46l-8 -14M-4 -50l-1 -15M10 -46l8 -13', 4.6));
    s += P.F('M776 610C812 590 878 604 896 628C900 646 890 660 880 664C846 640 806 632 768 648C760 632 764 618 776 610Z', c('brique'), '#dddddd') + P.F('M788 636L866 646L812 724Z', c('brique'), '#dddddd') + [[812, 658], [836, 662], [820, 684], [852, 632], [796, 624]].map(([x, y]) => K.ro(x, y, 4.4, '#fff', K.o(1.6))).join('');
    // ── Le titre au fer rouge, l'étoile du shérif, trois plumes ; l'écriteau.
    s += P.C(K.decor(K.t(74, 124, 'Les enclos', 118, { F: 'rye', a: 'start', f: '#7a1f1a' }))) + K.t(66, 116, 'Les enclos', 118, { F: 'rye', a: 'start', f: nb ? '#fff' : c('blanc'), halo: nb ? '#111' : c('brique'), he: 13 });
    s += K.g(926, 112, P.F('M0 -70L21 -31L64 -36L42 0L64 36L21 31L0 70L-21 31L-64 36L-42 0L-64 -36L-21 -31Z', '#ffc84a', '#ffffff', 4.5) + [[0, -72], [66, -37], [66, 37], [0, 72], [-66, 37], [-66, -37]].map(([x, y]) => P.Fr(x, y, 8, '#ffc84a', '#ffffff', 4)).join('') + P.Fr(0, 0, 33, c('blanc'), '#ffffff', 3.6) + K.t(0, 1, K.n, 46, { w: 800 }));
    s += P.F('M54 214L706 206L712 364L60 370Z', c('blanc'), '#ffffff', 4.5) + [[72, 228], [692, 222], [696, 350], [76, 356]].map(([x, y]) => K.ro(x, y, 5, nb ? '#fff' : '#ffc84a', K.o(2.6))).join('') + K.consigne(94, 210, 582, 158, { z: 45, w: 600, lh: 1.06, a: 'center', v: 'center' });
    // ── Les pancartes sur leur poteau, et sous chacune sa case.
    s += P.F('M-40 1216Q260 1200 525 1214T1090 1208V1640H-40Z', '#b5552f', '#ffffff', 4.5);
    const pas = 151, x0 = 525 - 2.5 * pas; s += K.t(66, 1183, 'Les longueurs ne sont pas respectées.', 36, { a: 'start', w: 600 });
    s += PANCARTES.map((p, i) => { const x = x0 + i * pas; return P.F(`M${x - 8} 1290h16v46h-16z`, '#8a5a2c', '#ffffff', 3.4) + K.g(x, 1266, P.F('M-72 -32H72V30H-72Z', c('clair'), '#ffffff', 4) + K.ro(-62, -22, 3, E, RIEN) + K.ro(62, -22, 3, E, RIEN) + ex(K, 0, 0, p, p.length > 7 ? 39 : 46, { w: 700 }), 1, [-1.6, 1.2, -.8, 1.4, -.6, 1][i]); }).join('');
    s += K.points(744, 60, { pas: 38, signe: (x, y, p) => K.g(x, y, K.p('M0 22C-18 4 -14 -22 2 -24C16 -20 16 4 0 22ZM0 26V-10', p ? (nb ? '#111' : c('plume')) : c('blanc'), K.o(3.2)), 1, 14) });
    return s + K.cases(1330, { cote: 118, jeu: pas - 118, F: 'barlow-condensed', z: 92, rx: 6 }) + K.pied({ z: 22, f: nb ? '#111' : c('blanc'), w: 600 }); },
  etapes: ['2a + 2b : le rectangle de côtés a et b. 4a : le carré de côté a. 2a + b : le triangle isocèle dont les deux côtés égaux mesurent a.', '2a + 6 : le rectangle de côtés a et 3, car a + 3 + a + 3 = 2a + 6. (3a serait son aire, pas son tour.)', 'a + b + 3 : le triangle aux trois côtés différents. 3a : le triangle équilatéral. C, O, U, R, S, E.'] };

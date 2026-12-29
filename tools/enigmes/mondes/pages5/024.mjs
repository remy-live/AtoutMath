// L'ÉCHO DU SONAR — un repère sur l'écran rond d'un sonar, treize points à lettre. On donne les coordonnées de cinq points ; leurs lettres font le mot.
// Les pièges, tous habités : (2 ; −3) pour (−3 ; 2), jusque sur les axes ((3 ; 0) pour (0 ; 3)), et trois erreurs de signe.
// Unicité : verifier() relit la place DESSINÉE de chaque point, calcule ses coordonnées, et exige un seul point par couple écrit ; il exige aussi que le couple renversé tombe sur une autre lettre. Aucun mélange ne donne un autre mot (dictionnaire).
import { RIEN, crayon, lu, seul } from '../outils-5-03.mjs'; import { nb as ecrit } from '../maths.mjs';
const OX = 525, OY = 772, C = 77, R = 404;
const POINTS = [[-3, 2, 'S'], [2, 4, 'U'], [4, -1, 'C'], [-2, -4, 'R'], [0, 3, 'E'], [2, -3, 'M'], [4, 2, 'I'], [-1, 4, 'D'], [-4, -2, 'O'], [3, 0, 'T'], [-4, 1, 'V'], [0, -3, 'B'], [2, -4, 'P']];
const DITS = ['(−3 ; 2)', '(2 ; 4)', '(4 ; −1)', '(−2 ; −4)', '(0 ; 3)'], px = (X, Y) => [OX + X * C, OY - Y * C], couple = (t) => t.replace(/[()]/g, '').split(';').map(lu);
export default { nom: 'L’écho du sonar', reponse: 'SUCRE', dur: 2, maths: ['lire les coordonnées d’un point dans un repère'], mecanisme: 'cinq couples de coordonnées', monde: 'la cabine d’un sous-marin de cuivre, rideaux de velours et tasse de thé', source: '5e, chapitre 3',
  police: 'poppins', polices: ['elsie-swash-caps'], C: { encre: '#2a1410', cuivre: '#c97a45', laiton: '#f0bf5a', creme: '#fff4dc', velours: '#9c2138', ecran: '#0b3f38', corr: '#c4123f' }, NB: { cuivre: '#ffffff', laiton: '#ffffff', creme: '#ffffff', velours: '#dddddd', ecran: '#ffffff' },
  consigne: 'Retrouve ces cinq points sur l’écran grâce à leurs coordonnées, et écris leurs lettres.',
  pouce: 'Le premier nombre se lit sur l’axe horizontal, le second sur l’axe vertical.',
  verifier() { const P = POINTS.map(([X, Y, l]) => { const [x, y] = px(X, Y); if (Math.hypot(x - OX, y - OY) + 34 > R) throw new Error('point hors de l’écran : ' + l); return [(x - OX) / C, (OY - y) / C, l]; }), en = (a, b) => seul(P, p => Math.abs(p[0] - a) < 1e-6 && Math.abs(p[1] - b) < 1e-6, `en (${a} ; ${b})`)[2]; return DITS.map(t => { const [a, b] = couple(t), l = en(a, b); if (en(b, a) === l) throw new Error('le couple renversé donne la même lettre'); return l; }).join(''); },
  marque: (K, i) => K.t(0, 0, DITS[i], 38, { w: 700, f: K.nb ? '#111' : '#fff4dc', ls: -1 }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, S = 'elsie-swash-caps', P = crayon(K, 4), n1 = K.n1, vert = nb ? '#111' : '#7ff7c0', q = K.alea(24);
    // La paroi de cuivre, ses tôles et ses rivets.
    let s = K.fond(nb ? '#fff' : K.degrade('cu', [[0, '#e39a5f'], [.45, '#c97a45'], [1, '#8a4524']], 70)) + (nb ? '' : K.grain(.1, '#4a1f0c'));
    s += K.p('M-30 344H1080M262 344V-30M788 344V-30M60 344V1190M990 344V1190', 'none', K.o(3.4, nb ? 'opacity=".25"' : 'opacity=".45"', nb ? '#111' : '#6b3318')) + (nb ? '' : K.suite(22, i => K.ro(20 + i * 48, 330, 5.5, '#f0b57c', K.o(2, '', '#6b3318'))).join(''));
    // Les rideaux de velours, tenus par une embrasse.
    const rideau = `M-20 352H196C186 520 150 640 78 760C100 900 118 1040 112 1190H-20Z`;
    for (const d of [1, -1]) s += `<g transform="translate(${d > 0 ? 0 : 1050} 0) scale(${d} 1)">` + (nb ? '' : K.p(rideau, '#2a1410', `${RIEN} opacity=".3" transform="translate(10 6)"`)) + P.F(rideau, '#9c2138', '#ffffff', 4.5) + P.O('M20 352C40 540 40 660 26 760C40 900 44 1060 40 1190H70C70 1040 66 900 48 760C80 640 92 520 84 352ZM130 352C126 500 100 640 66 750L78 760C150 640 186 520 196 352Z', '#7a152a', 'opacity=".75"') + K.p('M52 356C62 540 60 660 38 752M112 356C112 520 92 650 56 752M160 356C152 520 122 640 70 756M44 772C58 900 60 1060 58 1188M66 772C86 900 92 1060 88 1188', 'none', K.o(3)) + P.F('M-20 738C20 730 60 734 90 752C96 762 94 776 84 782C50 772 20 772 -20 784Z', '#f0bf5a') + P.F('M66 778C80 800 82 830 78 852H50C48 826 50 800 66 778Z', '#f0bf5a') + K.p('M56 852v16M64 852v16M72 852v16', 'none', K.o(3.4)) + '</g>';
    s += P.Fq(-30, 338, 1110, 20, '#f0bf5a', 6) + [18, 116, 214, 836, 934, 1032].map(x => P.Fr(x, 366, 10, '#f0bf5a')).join('');
    // Le pupitre.
    s += P.F('M-40 1186H1090V1640H-40Z', '#5a2a1c', '#ffffff', 5) + P.O('M-40 1190H1090V1206H-40Z', '#8a4a30') + (nb ? '' : K.p('M-40 1290Q300 1276 600 1292T1090 1284M-40 1392Q260 1404 560 1390T1090 1398M-40 1478Q400 1466 1090 1480', 'none', K.o(3, 'opacity=".5"', '#3e1a10')));
    // Le hublot de cuivre, puis l'écran.
    s += (nb ? '' : K.ro(OX + 8, OY + 14, R + 34, '#2a1410', `${RIEN} opacity=".38"`)) + P.Fr(OX, OY, R + 32, '#f0bf5a', '#ffffff', 5) + P.D(`M${OX - R - 16} ${OY}a${R + 16} ${R + 16} 0 0 1 ${R + 16} ${-R - 16}`, 7, '#fff0c0', '#ffffff') + K.suite(16, i => { const a = (i + .5) * Math.PI / 8; return K.ro(OX + (R + 16) * Math.cos(a), OY + (R + 16) * Math.sin(a), 8, nb ? '#fff' : '#c98a2e', K.o(3)); }).join('');
    s += K.ro(OX, OY, R, nb ? '#fff' : K.degrade('ec', [[0, '#12675a'], [.7, '#0b4a41'], [1, '#062c28']], 'rond'), K.o(5));
    let e = [1.6, 3.2, 4.8].map(r => K.ro(OX, OY, r * C, 'none', K.o(nb ? 1.6 : 2.6, 'opacity=".45"', nb ? '#aaa' : '#7ff7c0'))).join('') + (nb ? '' : K.p(`M${OX} ${OY}L${OX + 500 * Math.cos(-.5)} ${OY + 500 * Math.sin(-.5)}A500 500 0 0 0 ${OX + 500 * Math.cos(-1.15)} ${OY + 500 * Math.sin(-1.15)}Z`, '#7ff7c0', `${RIEN} opacity=".13"`));
    for (let v = -5; v <= 5; v++) if (v) e += K.p(`M${px(v, -6)}L${px(v, 6)}M${px(-6, v)}L${px(6, v)}`, 'none', K.o(nb ? 1.8 : 2, 'opacity=".6"', nb ? '#999' : '#4fc99a'));
    s += K.dans('ecran', `<circle cx="${OX}" cy="${OY}" r="${R - 3}"/>`, e);
    // Les axes, leurs flèches, leurs nombres ; un nombre s'écarte quand un point est sur l'axe.
    const L = R - 14, zone = nb ? '#ffffff' : '#0b4a41', T = (x, y, t, o = {}) => K.t(x, y, t, 36, { w: 600, f: vert, halo: zone, he: 9, ...o });
    s += K.p(`M${OX - L} ${OY}H${OX + L}m-15 -11l15 11l-15 11M${OX} ${OY + L}V${OY - L}m-11 15l11 -15l11 15`, 'none', K.o(4.6, '', vert));
    for (let v = -4; v <= 4; v++) if (v) { const pX = POINTS.some(p => p[0] === v && !p[1]), pY = POINTS.some(p => !p[0] && p[1] === v); s += K.p(`M${px(v, 0)[0]} ${OY - 9}v18M${OX - 9} ${px(0, v)[1]}h18`, 'none', K.o(4, '', vert)) + T(px(v, 0)[0] - (v < 0 ? 8 : 0), OY + (pX ? 53 : 27), ecrit(v)) + T(OX - (pY ? 42 : 18), px(0, v)[1] + 2, ecrit(v), { a: 'end' }); }
    s += T(OX - 18, OY + 27, '0', { a: 'end' }) + T(OX + L - 16, OY - 30, 'x', { i: true }) + T(OX + 28, OY - L + 16, 'y', { i: true });
    // Les échos.
    const bons = DITS.map(couple);
    s += POINTS.map(([X, Y, l]) => { const [x, y] = px(X, Y), k = bons.findIndex(b => b[0] === X && b[1] === Y); return (nb ? '' : K.ro(x, y, 36, 'none', K.o(3, 'opacity=".55"', '#7ff7c0'))) + K.ro(x, y, 29, nb ? '#fff' : '#dffff0', K.o(4.4)) + K.t(x, y + 2, l, 40, { w: 800 }) + (k < 0 ? '' : K.corr(K.ro(x, y, 38, 'none', K.o(9, '', nb ? '#555' : '#ff5a7d')))); }).join('');
    // La tasse de thé, posée au bord du pupitre ; le porte-voix de l'autre côté.
    s += K.g(948, 1144, P.Fv(0, 40, 74, 12, '#fff4dc') + P.T('M44 -8C78 -14 76 26 38 22', 8, '#fff4dc', '#ffffff', 3.4) + P.F('M-50 -22H50C50 14 30 36 0 36C-30 36 -50 14 -50 -22Z', '#fff4dc') + P.Fv(0, -22, 50, 10, '#b5642c', '#dddddd') + P.F('M-42 0Q0 12 42 0L38 10Q0 22 -38 10Z', '#3f7f86', '#dddddd', 2.6) + K.p('M-18 -44q-10 -14 0 -26t0 -26M12 -44q-10 -14 0 -26t0 -26', 'none', K.o(4, '', nb ? '#777' : '#fff4dc')));
    s += K.g(92, 1190, P.T('M0 0V-52Q0 -84 -34 -84H-120', 20, '#f0bf5a', '#ffffff', 4) + P.F('M-12 -40H12L40 -96Q0 -112 -40 -96Z', '#f0bf5a', '#ffffff') + P.Fv(0, -98, 42, 13, '#7a3f22', '#cccccc') + P.Fq(-22, -14, 44, 16, '#c98a2e', 5));
    // Le titre gravé, le numéro dans un hublot où passe un poisson, la difficulté en petites cuillers.
    s += (nb ? '' : K.decor(K.t(70, 105, 'L’écho du sonar', 100, { F: S, w: 900, a: 'start', f: '#ffd9a8' }))) + K.t(66, 100, 'L’écho du sonar', 100, { F: S, w: 900, a: 'start', f: nb ? '#111' : '#3a160c' });
    s += P.Fr(918, 104, 64, '#f0bf5a') + K.ro(918, 104, 47, nb ? '#fff' : '#bfeee6', K.o(4)) + K.t(918, 106, K.n, 54, { w: 800 }) + K.suite(8, i => K.ro(918 + 55.5 * Math.cos(i * Math.PI / 4), 104 + 55.5 * Math.sin(i * Math.PI / 4), 4, E, RIEN)).join('');
    s += K.suite(3, i => K.g(862 + i * 56, 204, P.F('M0 -32C14 -32 17 -8 4 -2V26Q0 32 -4 26V-2C-17 -8 -14 -32 0 -32Z', i < K.dur ? '#5a1a10' : '#ffe9c4', '#ffffff', 3.4).replace('fill="#ffffff"', i < K.dur && nb ? 'fill="#111"' : 'fill="#ffffff"'), 1, 24)).join('');
    s += K.consigne(66, 178, 760, 150, { z: 42, w: 600, lh: 1.12, v: 'center', f: nb ? '#111' : '#2a1410', ls: -.8 });
    return s + K.cases(1322, { cote: 116, jeu: 62, z: 84, marque: 48, dessin: (x, y, w) => P.Fq(x - 9, y - 9, w + 18, w + 18, '#f0bf5a', 16, '#ffffff', 4) + K.r(x, y, w, w, '#ffffff', 9, K.o(4)) }) + K.pied({ z: 20, w: 500, f: nb ? '#111' : '#fff4dc' }); },
  etapes: ['Dans (−3 ; 2), le premier nombre est l’abscisse : 3 pas vers la gauche ; le second est l’ordonnée : 2 pas vers le haut. C’est S.', '(2 ; 4) : U. (4 ; −1) : C. (−2 ; −4) : R. (0 ; 3) : ni à gauche ni à droite, le point est sur l’axe vertical, E.', 'SUCRE ! Pour le thé. Celui qui échange les deux nombres lit MIDOT : ça ne sucre rien.'] };

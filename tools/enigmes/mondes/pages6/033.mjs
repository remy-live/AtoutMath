// L'ORDRE DE GRANDEUR — cinq oies tirent chacune une opération ; trois nuages lui proposent un nombre rond. On arrondit les deux nombres, on calcule de tête, et le ballon-sonde descend par les bons nuages.
// Les pièges : tronquer au lieu d'arrondir (498,7 vu comme 400 ; 79,6 vu comme 70 ; 0,98 vu comme 0), et perdre la virgule (8,05 pris pour 80,5 ; 98 + 203 = 301).
// Unicité : verifier() calcule les résultats EXACTS des banderoles, exige que le bon nuage soit à moins du tiers de l'écart du suivant. Des 243 suites de nuages, une seule est un mot (dictionnaire).
import { boules, cent, crayon, distincts, enseigne, exige, oval, RIEN, suite } from '../outils-6-04.mjs';
const VOLS = [['498,7', '+', '203,1', [['500', 'L'], ['600', 'E'], ['700', 'B']]], ['61,9', '+', '8,05', [['70', 'R'], ['140', 'T'], ['60', 'I']]], ['1\u00a0003', '−', '398,6', [['700', 'D'], ['600', 'I'], ['500', 'F']]], ['79,6', '−', '9,7', [['80', 'U'], ['60', 'P'], ['70', 'S']]], ['0,98', '+', '2,03', [['3', 'E'], ['30', 'M'], ['2', 'I']]]];
const vaut = ([a, o, b]) => o === '+' ? cent(a) + cent(b) : cent(a) - cent(b);
/** Le nuage le plus proche du résultat exact, loin devant les deux autres. */
const nuage = (V) => { const r = vaut(V), L = V[3].map(([n, l], i) => ({ e: Math.abs(cent(n) - r), l, i })).sort((x, y) => x.e - y.e); exige(L[0].e * 3 < L[1].e, `${V.slice(0, 3).join(' ')} : on hésite`); return L[0]; };
export default { nom: 'L’ordre de grandeur', reponse: 'BRISE', dur: 1, maths: ['estimer une somme, une différence'], mecanisme: 'arrondir et choisir le bon nuage', monde: 'un ciel pâle, un ballon-sonde rouge et cinq oies qui tirent des banderoles', source: '6e, chapitre 4',
  police: 'quicksand', polices: ['righteous'], C: { encre: '#14324a', ciel: '#bfe7ec', soleil: '#fff1cc', corail: '#ee5b46', jaune: '#ffd45e', oie: '#7c6a62', blanc: '#ffffff', corr: '#c4176b' }, NB: { ciel: '#ffffff', soleil: '#ffffff', corail: '#ffffff', jaune: '#ffffff', oie: '#dcdcdc' },
  consigne: 'Sans poser l’opération : quel nuage donne l’ordre de grandeur du résultat ? Trace la descente du ballon et écris ses lettres.', pouce: 'Prends pour chaque nombre un nombre rond tout proche. 498,7, c’est presque…',
  verifier: () => VOLS.map(V => { distincts(V[3].map(n => cent(n[0])), 'nuages'); return nuage(V).l; }).join(''),
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, o = K.o, q = crayon(K, 3.4), { A, Ar, Av, D, S, O } = q, R = 'righteous';
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#8fd3de'], [.45, '#c6ebee'], [.86, '#fff1cc'], [1, '#fff1cc']])) + S(K.grain(.12, '#2b7f92', { fin: .7 }));
    // ── Les rubans de vent, très pâles, qui traversent tout le ciel. ──
    s += S(K.p('M-40 330Q300 250 620 330T1100 300V338Q860 372 620 366T-40 372ZM-40 720Q320 650 640 716T1100 690V716Q860 742 640 742T-40 752ZM-40 1080Q280 1130 560 1086T1100 1096V1122Q820 1092 560 1114T-40 1116Z', '#ffffff', `${RIEN} opacity=".4"`));
    // ── Le ballon-sonde, énorme, coupé par le bord ; il porte l'exemple. ──
    s += K.g(836, 214, ballon(K, q));
    // ── Le titre en trois marches, puis la consigne. ──
    s += enseigne(K, 66, 98, 'L’ordre de', 92, { F: R, a: 'start', f: '#14324a' }) + enseigne(K, 66, 190, 'grandeur', 124, { F: R, a: 'start', f: '#cf3a29', ombre: '#ffffff', dx: 5, dy: 5 });
    s += K.consigne(66, 264, 560, 260, { z: 42, w: 700, lh: 1.16, v: 'top' });
    // ── La descente du ballon : la solution passe SOUS les nuages. ──
    const X = [578, 736, 894], Y = suite(5, i => 606 + i * 146), choix = VOLS.map(V => nuage(V).i), P = [[846, 492], ...choix.map((j, i) => [X[j], Y[i]]), [770, 1300]];
    s += K.corr(K.p('M' + P.map(p => p.join(' ')).join('L'), 'none', o(11, '', K.ROUGE)));
    // ── Les cinq vols : une oie, sa banderole, trois nuages. ──
    s += VOLS.map((V, i) => { const y = Y[i], d = i % 2 ? 6 : -6; return oie(K, q, 100, y + d, i) + O(`M168 ${y + d}L196 ${y - 28}M168 ${y + d}L196 ${y + 28}`, 'none') + D(`M160 ${y + d}L190 ${y - 30}M160 ${y + d}L190 ${y + 30}`, 3, E) + A(`M190 ${y - 32}Q280 ${y - 44} 360 ${y - 32}T496 ${y - 32}L478 ${y} L496 ${y + 34}Q420 ${y + 24} 340 ${y + 36}T190 ${y + 32}Z`, '#ffd45e') + K.t(337, y + 1, V.slice(0, 3).join(' '), 41, { w: 700 }); }).join('');
    s += VOLS.map((V, i) => V[3].map(([n, l], j) => { const x = X[j], y = Y[i] + (j === 1 ? 5 : -3), N = boules([[-46, 16, 31], [-18, -20, 40], [24, -16, 38], [48, 16, 30], [-6, 22, 34], [18, 22, 34]]); return K.g(x, y, S(K.g(0, 7, K.p(N, '#9fd2da', `${RIEN} opacity=".7"`))) + (nb ? K.p(N, '#fff', o(7)) + K.p(N, '#fff', RIEN) : K.p(N, '#ffffff', RIEN)) + (nuage(V).i === j ? K.corr(K.p(N, 'none', o(12, '', K.ROUGE)) + K.p(N, '#ffffff', RIEN)) : '') + K.t(0, -20, n, 43, { w: 700 }) + K.ro(0, 28, 24, nb ? '#111' : '#14324a', RIEN) + K.t(0, 29, l, 37, { w: 700, f: '#ffffff' })); }).join('')).join('');
    // ── Les champs vus d'en haut, la cible où l'on attend le ballon. ──
    s += A('M-30 1322Q180 1268 420 1300T780 1296T1090 1276V1620H-30Z', '#9ccf8a') + S(K.p('M-30 1322Q180 1268 420 1300L380 1620H-30Z', '#7fbf83', RIEN) + K.p('M780 1296Q940 1296 1090 1276V1620H880Z', '#e3cf6e', RIEN) + K.p('M880 1296L960 1620M930 1294L1040 1620M980 1290L1090 1560', 'none', o(5, 'opacity=".5"', '#c9ae45')) + K.p('M40 1312L-30 1420M110 1300L-10 1520M180 1290L60 1620M250 1288L150 1620M320 1290L250 1620', 'none', o(5, 'opacity=".45"', '#63a870')));
    s += Av(770, 1316, 74, 20, '#ffffff') + Av(770, 1316, 48, 12.5, '#ee5b46', '#d5d5d5') + Av(770, 1316, 22, 6, '#ffffff');
    // ── Le numéro sur une manche à air, la difficulté en petits ballons. ──
    s += D('M92 1486V1330', 8, '#14324a') + A('M94 1336L222 1352V1408L94 1426Z', '#ee5b46') + S(K.p('M126 1340L158 1344V1417L126 1421ZM190 1348L222 1352V1408L190 1412Z', '#ffffff', RIEN)) + Ar(158, 1380, 35, '#ffffff', '#ffffff') + K.t(158, 1382, K.n, 46, { F: R });
    s += K.points(130, 1448, { pas: 46, signe: (x, y, p) => K.ro(x, y, 14, p ? (nb ? '#111' : '#ee5b46') : '#ffffff', o(3)) + K.p(`M${x} ${y + 15}q-5 7 0 13t0 11`, 'none', o(2.4)) });
    return s + K.cases(1372, { cote: 108, jeu: 26, x: 654, F: R, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 22, nb ? o(4) : o(5)) }) + S(K.p('M-30 1500H1080V1620H-30Z', '#14324a', RIEN)) + K.pied({ z: 20, f: nb ? '#111' : '#ffffff', w: 600 }); },
  etapes: ['On arrondit, puis on calcule de tête : 500 + 200 = 700, B. 62 + 8 = 70, R. 1 000 − 400 = 600, I. 80 − 10 = 70, S. 1 + 2 = 3, E.', 'L’ordre de grandeur sert à repérer une erreur : si, en posant 61,9 + 8,05, on trouve 142,4, la virgule a glissé.'] };
/** Le ballon : son enveloppe (l'exemple y est écrit), sa ficelle, sa nacelle et la souris météorologue. (0, 0) : le centre de l'enveloppe. */
function ballon(K, { A, Ar, Av, D, S, O }) { const nb = K.nb, o = K.o, E = K.encre;
  let s = A('M0 -176C110 -176 172 -100 172 -14C172 82 96 142 14 176L22 192H-22L-14 176C-96 142 -172 82 -172 -14C-172 -100 -110 -176 0 -176Z', '#d8412f', '#ffffff') + S(K.p('M0 -176C110 -176 172 -100 172 -14C172 82 96 142 14 176C70 120 116 60 116 -20C116 -96 74 -150 0 -176Z', '#b83223', RIEN) + K.p('M-138 -20C-138 -86 -104 -126 -66 -142', 'none', o(13, 'opacity=".55"', '#ffffff')));
  s += [['49,8 + 30,3 ?', -56, 37], ['C’est près de', 0, 37], ['50 + 30 = 80', 50, 40]].map(([t, y, z]) => K.t(0, y, t, z, { w: 700, f: nb ? '#111' : '#ffffff' })).join('');
  // La ficelle, puis la nacelle d'osier.
  s += D('M0 192Q-10 206 4 220M4 220L-34 246M4 220L42 246', 3.4, E) + Ar(-30, 232, 13, '#b9b2c4', '#dddddd') + Ar(30, 232, 13, '#b9b2c4', '#dddddd') + Ar(-30, 232, 6, '#f4b8c0', '#ffffff') + Ar(30, 232, 6, '#f4b8c0', '#ffffff') + Av(0, 250, 29, 26, '#d2ccda', '#ffffff') + [-10, 10].map(x => K.ro(x, 246, 4, E, RIEN)).join('') + Av(0, 255, 5, 3.6, '#ee5b46', '#111111') + D('M-9 258L-30 254M-9 261L-28 264M9 258L30 254M9 261L28 264', 1.8, E);
  return s + A('M-46 266H50L42 312Q2 320 -38 312Z', '#d9a35c', '#eeeeee') + S(K.p('M-43 280H47M-41 295H45', 'none', o(3, '', '#a8702f'))) + D('M-48 266H52', 6, '#8a5626'); }
/** Une oie qui vole vers la gauche, une aile levée ou baissée. */
function oie(K, { A, Av, Ar, D, S }, x, y, i) { const nb = K.nb, h = i % 2; let s = '';
  s += h ? A('M12 -6C30 -52 58 -74 78 -78C74 -54 60 -20 40 4Z', '#5e4f49', '#bbbbbb') : A('M16 2C32 40 54 62 76 68C74 44 62 14 42 -6Z', '#5e4f49', '#bbbbbb');
  s += A('M-20 -4C-8 -20 34 -24 66 -8L84 -14L80 6C54 24 4 26 -16 12Z', '#a28f84', '#ffffff') + S(K.p('M-10 12C10 22 50 20 74 6C40 12 14 12 -10 12Z', '#e9dfd6', RIEN));
  s += A('M-18 12C-32 10 -40 -4 -50 -10C-62 -16 -76 -10 -74 -22C-72 -34 -52 -36 -42 -26C-32 -16 -20 -14 -8 -14Z', '#14324a', '#555555') + S(K.p('M-58 -14C-64 -18 -62 -28 -54 -28C-52 -20 -52 -16 -58 -14Z', '#ffffff', RIEN)) + (nb ? K.p('M-58 -14C-64 -18 -62 -28 -54 -28C-52 -20 -52 -16 -58 -14Z', '#fff', RIEN) : '') + K.ro(-61, -26, 3, '#ffffff', RIEN) + A('M-72 -26L-92 -18L-72 -14Z', '#f39a3c');
  s += h ? A('M0 0C6 40 30 62 56 72C58 44 50 16 36 -2Z', '#7c6a62', '#dcdcdc') : A('M0 -2C2 -44 20 -72 50 -84C58 -56 52 -26 38 0Z', '#7c6a62', '#dcdcdc');
  return K.g(x + 6, y, s, .8); }

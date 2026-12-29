// LES PANIERS DE L'OURSE — trois cageots de poires à ranger par paniers de b. Combien de paniers PLEINS, combien de poires restent ? Deux nombres par cageot, donc deux lettres.
// Les pièges : compter un panier entamé comme plein (47 par 6, « il en faut 8 ») ; confondre le quotient et le reste ; un reste plus grand qu'un panier (il n'est pas dans le tableau). Les poires sont dessinées en nombre EXACT : on peut les entourer par paquets.
// Unicité : verifier() compte les poires dessinées, fait la division euclidienne et lit le tableau, dont les dix lettres sont toutes différentes.
import { RIEN, casesA, crayon, etoile, euclide, suite, tube, yeux } from '../outils-6-06.mjs';
const CAGEOTS = [[26, 4], [47, 6], [39, 9]], LETTRES = 'SNATOECGRI', XC = [211, 525, 839];
/** Les places des n poires dans un cageot de 272 × 250 : la dernière rangée n'est pas pleine. */
const places = (n) => { const c = n > 30 ? 8 : 7, l = Math.ceil(n / c), px = 232 / c, py = Math.min(50, 246 / l); return suite(n, i => [(i % c - (c - 1) / 2) * px, -(Math.floor(i / c) + .5) * py - 2, Math.min(1, px / 32.5)]); };
const compte = ([n, b]) => { const { q, r } = euclide(places(n).length, b); if (q > 9 || r > 9) throw new Error('hors du tableau'); return [q, r]; };
export default { nom: 'Les paniers de l’ourse', reponse: 'CAGEOT', dur: 1, maths: ['division euclidienne : quotient et reste'], mecanisme: 'paniers pleins et poires de reste', monde: 'un verger en octobre, une ourse en tablier et ses trois cageots de poires', source: '6e, chapitre 6',
  police: 'baloo-2', polices: ['chewy'], C: { encre: '#3a2114', ciel: '#ffe6ae', feuille: '#c8562b', feuille2: '#e58a35', herbe: '#8a9a3f', poire: '#f0cf3f', ours: '#b98350', ours2: '#f3d3a4', tablier: '#3d7f94', paille: '#ffe08a', rouge: '#c23a2e', bois: '#d99d5b', creme: '#fff7e3', corr: '#1d5fa8' },
  NB: { ciel: '#ffffff', feuille: '#e2e2e2', feuille2: '#ffffff', herbe: '#ffffff', poire: '#ffffff', ours: '#d2d2d2', ours2: '#ffffff', tablier: '#eeeeee', paille: '#ffffff', rouge: '#dddddd', bois: '#eeeeee', creme: '#ffffff' },
  consigne: 'Range les poires. Combien de paniers pleins ? Combien de poires restent ? Écris les nombres, puis leurs lettres.',
  pouce: 'Entoure les poires, paquet par paquet. Que fais-tu des dernières ?',
  verifier: () => CAGEOTS.map(c => compte(c).map(v => LETTRES[v]).join('')).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, CH = 'chewy', { F, Fr, Fv, Fq, C, D } = crayon(K, 4);
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#ffd98c'], [.45, '#fff0c6'], [1, '#ffe2a0']]));
    // ── Au loin : le soleil, deux collines, les rangs d'arbres. ──
    s += C(K.ro(560, 300, 190, '#fff7dc', 'stroke="none" opacity=".7"') + K.p('M-30 470C180 390 380 400 560 440S900 400 1080 430V700H-30Z', '#e7c06a', RIEN));
    s += F('M-40 486Q300 452 620 478T1090 470V1700H-40Z', c('herbe'), '#ffffff') + C(suite(34, i => { const q = K.alea(i + 3), x = q(-10, 1050), y = q(500, 1490); return K.p(`M${K.n1(x)} ${K.n1(y)}q4 -16 0 -24m0 24q10 -10 16 -20m-16 20q-10 -10 -14 -18`, 'none', K.o(4, 'opacity=".6"', '#6d7d2c')); }).join(''));
    // ── La branche du poirier, en haut, qui porte le titre. ──
    const feuille = (x, y, a, f, k = 1) => K.g(x, y, K.p('M0 0C10 -20 40 -24 58 0C40 18 12 16 0 0Z', nb ? '#fff' : f, K.o(3)) + K.p('M6 0H44', 'none', K.o(2.4)), k, a);
    s += tube(K, 'M-40 34Q240 20 480 34T760 14', 20, nb ? '#ccc' : '#8a5a34') + [[20, 40, 70], [96, 34, 40], [190, 32, 110], [284, 30, 55], [372, 32, 120], [470, 36, 60], [560, 30, 100], [640, 26, 50], [716, 20, 30], [40, 22, -30], [330, 24, -40], [610, 18, -30]].map(([x, y, a], i) => feuille(x, y, a, [c('feuille'), c('feuille2'), '#a9a13a'][i % 3])).join('');
    s += K.g(906, 492, ourse(K), .95) ;
    const titre = (x, y, t, z) => K.t(x, y, t, z, { F: CH, a: 'start', f: nb ? '#111' : '#c23a2e', halo: nb ? '#fff' : '#fff7e3', he: 16 });
    s += titre(68, 136, 'Les paniers', 104) + titre(68, 236, 'de l’ourse', 104);
    s += Fr(556, 212, 40, c('rouge'), '#ffffff') + K.t(556, 215, K.n, 46, { F: CH, f: nb ? '#111' : '#fff7e3' }) + K.points(622, 214, { pas: 40, signe: (x, y, p) => dessinePoire(K, x, y + 16, .92, p ? (nb ? '#555' : c('poire')) : '#ffffff') });
    s += K.consigne(68, 290, 690, 180, { z: 42, w: 600, lh: 1.16, v: 'center' });
    // ── Les trois cageots, leurs poires, et ce que contient un panier. ──
    CAGEOTS.forEach(([n, b], i) => { const x = XC[i], y = 784;
      s += K.r(x - 145, y - 262, 290, 274, nb ? '#fff' : '#5e3a22', 6, K.o(4)) + suite(4, k => K.p(`M${x - 145} ${y - 236 + k * 68}h290`, 'none', K.o(3, 'opacity=".5"', nb ? '#ccc' : '#7b4e30'))).join('');
      s += places(n).map(([dx, dy, k]) => dessinePoire(K, x + dx, y + dy + 20, k, c('poire'), 2.6)).join('');
      { const P = places(n), R = P.slice(n - euclide(n, b).r), g = R[0], d = R.at(-1); s += K.corr(K.r(x + g[0] - 17, y + g[1] - 24, d[0] - g[0] + 34, 50, 'none', 14, K.o(6, '', nb ? '#555' : '#8fd0ff'))); } // le reste, encadré à la solution
      s += [-152, 126].map(d => Fq(x + d, y - 276, 26, 300, c('bois'), 5, '#eeeeee')).join('') + Fq(x - 152, y + 2, 304, 58, c('bois'), 5, '#ffffff') + [-139, 139].map(d => K.ro(x + d, y + 31, 4, E, RIEN)).join('') + K.t(x, y + 34, `${n} poires`, 44, { w: 700 });
      // Le panier : sa contenance est écrite dessus.
      s += K.p(`M${x - 74} ${y + 128}C${x - 74} ${y + 60} ${x + 74} ${y + 60} ${x + 74} ${y + 128}`, 'none', K.o(16)) + K.p(`M${x - 74} ${y + 128}C${x - 74} ${y + 60} ${x + 74} ${y + 60} ${x + 74} ${y + 128}`, 'none', K.o(8, '', nb ? '#fff' : c('bois')));
      s += F(`M${x - 138} ${y + 112}H${x + 138}L${x + 122} ${y + 182}Q${x} ${y + 192} ${x - 122} ${y + 182}Z`, c('bois'), '#ffffff') + K.t(x, y + 150, `${b} par panier`, 40, { w: 700 }); });
    // ── Le tableau : du nombre à la lettre. ──
    s += Fq(66, 996, 918, 124, c('creme'), 14) + F('M80 996H970Q984 996 984 1010V1054H66V1010Q66 996 80 996Z', c('rouge'), '#e4e4e4') + suite(10, i => { const x = 66 + 91.8 * (i + .5); return (i ? K.li(x - 45.9, 996, x - 45.9, 1120, 3) : '') + K.t(x, 1027, i, 44, { w: 700, f: nb ? '#111' : '#fff7e3' }) + K.t(x, 1089, LETTRES[i], 48, { w: 700 }); }).join('');
    // ── Les réponses : un nombre, puis sa lettre. ──
    const L = [];
    CAGEOTS.forEach((g, i) => { const x = XC[i], [q, r] = compte(g); s += Fq(x - 146, 1140, 292, 344, nb ? '#fff' : '#f7dc9b', 16);
      ['pleins', 'reste'].forEach((t, k) => { const u = x - 136 + k * 142; s += K.t(u + 65, 1168, t, 40, { w: 700 }) + K.r(u, 1194, 130, 92, '#fff', 40, K.o(4)) + K.corr(K.t(u + 65, 1243, [q, r][k], 60, { w: 700, f: K.ROUGE })) + K.p(`M${u + 65} 1290v12m-12 0h24l-12 14z`, E, K.o(2)); L.push([u, 1324]); });
      s += K.p(`M${x} 1154V1470`, 'none', K.o(3, 'stroke-dasharray="3 11"')); });
    s += casesA(K, L, { cote: 130, rx: 12, z: 100 });
    return s + (nb ? '' : K.grain(.1, '#7a4a10')) + K.pied({ z: 21, w: 600 }); },
  etapes: ['26 = 4 × 6 + 2, donc 6 paniers pleins et 2 poires qui restent (C, A).', '47 = 6 × 7 + 5, donc 7 paniers pleins et 5 poires (G, E). Le huitième panier ne serait pas plein !', '39 = 9 × 4 + 3, donc 4 paniers pleins et 3 poires (O, T).', 'Le reste est toujours plus petit que ce que contient un panier. Un CAGEOT de moins à porter.'] };
/** Une poire, queue comprise, haute de 42 ; son milieu du bas en (0, 0). */
function poire(k) { const p = (a) => a.map(v => Math.round(v * k * 10) / 10).join(' '); return `M${p([0, -36])}C${p([8, -36, 8, -26, 12, -20])}C${p([19, -10, 14, 0, 0, 0])}S${p([-19, -10, -12, -20])}C${p([-8, -26, -8, -36, 0, -36])}Z`; }
function dessinePoire(K, x, y, k, f, e = 3) { return K.g(x, y, K.p(`M0 ${-35 * k}q1 ${-6 * k} 5 ${-9 * k}`, 'none', K.o(e)) + K.p(poire(k), f, K.o(e)) + (K.nb ? '' : K.p(`M${-6 * k} ${-14 * k}q${-3 * k} ${5 * k} 1 ${8 * k}`, 'none', K.o(2.4, '', '#fff3b0')))); }
/** L'ourse, chapeau de paille fleuri et tablier bleu, un panier dans les bras ; le milieu de ses pieds en (0, 0), haute de 440.
 *  PAS DE FICHU À POIS NI DE VICHY ROUGE : sur un visage brun, c'est le costume d'une caricature raciste (relecture du 29 décembre). */
function ourse(K) { const nb = K.nb, c = K.c, o = (e = 4) => K.o(e), O = c('ours'), O2 = c('ours2'), R = c('rouge'), T = c('tablier'), S = c('paille');
  let s = K.p('M-112 30C-138 -60 -118 -170 -70 -196H70C118 -170 138 -60 112 30Z', O, o());
  s += K.p('M-52 -186L-60 -92C-88 -60 -92 -10 -90 30H90C92 -10 88 -60 60 -92L52 -186Q0 -170 -52 -186Z', T, o()) + K.p('M-52 -186L-66 -204M52 -186L66 -204', 'none', o(13)) + K.p('M-52 -186L-66 -204M52 -186L66 -204', 'none', K.o(6, '', T)) + K.p('M-66 -92H66', 'none', o(4));
  // La tête, les oreilles, le chapeau de paille, son ruban et sa marguerite.
  s += [-1, 1].map(g => K.ro(g * 74, -352, 30, O, o()) + K.ro(g * 74, -352, 14, O2, RIEN)).join('') + K.p('M-98 -278C-100 -342 -52 -368 0 -368S100 -342 98 -278C96 -222 50 -190 0 -190S-96 -222 -98 -278Z', O, o());
  s += K.p('M-112 -322C-76 -346 76 -346 112 -322C118 -304 62 -298 0 -300S-118 -304 -112 -322Z', S, o()) + K.p('M-64 -322C-68 -396 -34 -408 0 -408S68 -396 64 -322Q0 -306 -64 -322Z', S, o()) + K.p('M-66 -346Q0 -330 66 -346L64 -322Q0 -306 -64 -322Z', T, o(3.4)) + K.p('M-40 -374Q0 -362 40 -374M-52 -360Q0 -346 52 -360M-24 -390Q0 -384 24 -390', 'none', K.o(2.4, '', nb ? '#aaa' : '#d3a13e')) + K.p('M-96 -314Q0 -300 96 -314', 'none', K.o(2.4, '', nb ? '#aaa' : '#d3a13e')) + K.p(etoile(50, -340, 24, 8, .55), '#ffffff', o(3)) + K.ro(50, -340, 9, nb ? '#ddd' : '#f0b52c', o(2.6));
  s += K.ov(0, -238, 48, 36, O2, o(3.4)) + K.p('M-17 -258Q0 -266 17 -258Q12 -240 0 -238Q-12 -240 -17 -258Z', K.encre, RIEN) + K.p('M0 -238V-228M-22 -228Q-11 -214 0 -228Q11 -214 22 -228', 'none', o(3.6)) + yeux(K, 0, -286, 40, 13, -.5, .5) + K.p('M-56 -296l-9 -7M-50 -302l-6 -10M56 -296l9 -7M50 -302l6 -10', 'none', o(3)) + (nb ? '' : K.ro(-66, -252, 13, '#e2604a', 'stroke="none" opacity=".5"') + K.ro(66, -252, 13, '#e2604a', 'stroke="none" opacity=".5"'));
  // Le panier, devant, et les deux bras qui le tiennent.
  s += K.g(0, -46, K.p('M-66 -20C-60 -110 60 -110 66 -20', 'none', o(17)) + K.p('M-66 -20C-60 -110 60 -110 66 -20', 'none', K.o(9, '', c('bois'))) + [[-44, 0], [-16, -10], [14, -4], [42, 0]].map(([x, y]) => dessinePoire(K, x, y - 4, 1.15, c('poire'))).join('') + K.p('M-80 -20H80L66 46Q0 56 -66 46Z', c('bois'), o()) + K.p('M-74 2H74M-70 24H70M-50 -20L-42 49M-18 -20L-14 51M18 -20L14 51M50 -20L42 49', 'none', K.o(2.6, 'opacity=".6"')));
  s += tube(K, 'M-88 -164C-132 -120 -128 -70 -84 -54', 38, O) + tube(K, 'M88 -164C132 -120 128 -70 84 -54', 38, O) + [-1, 1].map(g => K.p(`M${g * 92} -46l${g * -10} 6M${g * 84} -40l${g * -10} 6`, 'none', o(3))).join('');
  return s; }

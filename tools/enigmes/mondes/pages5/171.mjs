// LA CHANDELLE — la hauteur d'une bougie en fonction du temps, une ligne brisée qui descend. Sept indices : une heure (on cherche l'image, donc une hauteur) ou une hauteur (on cherche l'antécédent, donc une heure). La lettre attend sur l'axe où l'on arrive.
// Les pièges : partir du mauvais axe (« 2 h » lu à 2 cm mène à la lettre de 9 h) ; confondre l'axe de départ et celui d'arrivée. Ces lettres-là ne font aucun mot. Le palier (la bougie est éteinte de 5 h à 7 h) n'est jamais demandé dans le sens où il aurait trois heures pour réponse.
// Unicité : verifier() relit la courbe TRACÉE par ses points, cherche TOUS les antécédents au vingtième d'heure et en exige un seul par indice, posé sur une graduation.
import { RIEN, antecedents, brisee, crayon, jeton, repere, seul } from '../outils-5-18.mjs';
const POINTS = [[0, 20], [3, 14], [5, 6], [7, 6], [10, 0]], HEURES = [...'EBPONFIDRES'], CM = [...'GAIUMSPLCTE'], INDICES = ['2 h', '14 cm', '6 h', '4 cm', '9 h', '10 cm', '1 h'];
const F = brisee(POINTS, (x, y) => [x, y]).f, lit = (s) => { const [v, u] = s.split(' '); if (u === 'h') { const y = F(+v); if (y % 2 || y < 0) throw new Error('image hors graduation : ' + s); return { t: +v, h: y, l: CM[y / 2] }; } const [t] = seul(antecedents(F, +v, 0, 10), 'antécédent de ' + s); if (Math.abs(t - Math.round(t)) > 1e-9) throw new Error('antécédent hors graduation'); return { t: Math.round(t), h: +v, l: HEURES[Math.round(t)] }; };
export default { nom: 'La chandelle', reponse: 'COURANT', dur: 1, maths: ['lire une image et un antécédent sur un graphique'], mecanisme: 'd’un axe à l’autre, par la courbe', monde: 'un manoir la nuit, un majordome, sept bougies sur la cheminée', source: '5e, chapitre 18',
  police: 'cormorant-garamond', polices: ['griffy', 'josefin-sans'], C: { encre: '#22132e', nuit: '#3a2149', mur: '#4b2c5c', or: '#eeb64c', creme: '#fff4da', cire: '#fff8ea', feu: '#ff8b3d', vert: '#2f7d74', peau: '#f0c3a0', corr: '#c8123f' },
  NB: { nuit: '#ffffff', mur: '#ffffff', or: '#ffffff', creme: '#ffffff', cire: '#ffffff', feu: '#dddddd', vert: '#d4d4d4', peau: '#ffffff' },
  consigne: 'Lis la hauteur de la bougie en fonction du temps. (On l’a soufflée un moment.) Pars du nombre écrit, va à la courbe, puis à l’autre axe, et écris la lettre.', pouce: 'Bougie 1 : pose ton doigt sur 2 h, monte à la courbe, puis file à gauche. Quelle hauteur ?',
  verifier: () => { const L = INDICES.map(lit); if (new Set(L.map(q => q.t)).size !== L.length) throw new Error('deux indices, un seul point'); return L.map(q => q.l).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, P = crayon(K, 4), T = 'griffy', J = 'josefin-sans', o = K.o, n1 = K.n1;
    // Le papier peint du manoir.
    let s = K.fond(nb ? '#fff' : c('nuit')) + (nb ? '' : K.r(-30, -30, 1110, 1200, K.motif('damas', 116, 148, `<g fill="#4e2e60"><path d="M58 8C74 30 92 40 88 62C84 80 66 78 58 66C50 78 32 80 28 62C24 40 42 30 58 8ZM58 74C68 92 80 96 78 112C74 126 62 122 58 112C54 122 42 126 38 112C36 96 48 92 58 74Z"/><circle cx="0" cy="74" r="7"/><circle cx="116" cy="74" r="7"/><circle cx="0" cy="0" r="7"/><circle cx="116" cy="0" r="7"/><circle cx="0" cy="148" r="7"/><circle cx="116" cy="148" r="7"/></g>`), 0, RIEN));
    s += P.C(K.ro(500, 700, 760, K.degrade('halo', [[0, '#ffb45a', .4], [.55, '#ff8b3d', .14], [1, '#ff8b3d', 0]], 'rond'), RIEN));
    // De la cire a coulé tout en haut de la page.
    s += P.F('M-40 -40H1090V26C1060 26 1062 62 1044 62S1030 24 1006 26C979 26 992 48 976 48S966 22 940 24H640C616 24 622 44 606 44S592 24 566 24H60C40 24 44 58 28 58S18 26 -40 26Z', c('cire'), '#ffffff');
    // Le titre et son médaillon.
    s += K.t(70, 114, 'La chandelle', 108, { F: T, a: 'start', f: nb ? '#111' : c('or') });
    s += K.ro(914, 116, 60, c('or'), o(4.6)) + K.ro(914, 116, 47, c('creme'), o(3)) + K.t(914, 118, K.n, 50, { F: J, w: 700 });
    s += K.points(712, 128, { pas: 48, signe: (x, y, p) => P.F(`M${x - 11} ${y + 32}V${y - 2}H${x + 11}V${y + 32}Z`, c('cire'), '#fff', 3.4) + (p ? P.F(`M${x} ${y - 40}C${x + 13} ${y - 24} ${x + 12} ${y - 8} ${x} ${y - 8}C${x - 12} ${y - 8} ${x - 13} ${y - 24} ${x} ${y - 40}Z`, c('feu'), '#999', 3.2) : K.li(x, y - 3, x, y - 13, 3.6, '').replace(E, nb ? '#111' : c('cire'))) });
    s += K.consigne(70, 178, 906, 146, { z: 44, w: 700, lh: 1.06, v: 'center', f: nb ? '#111' : c('creme') });
    // Le tableau dans son cadre doré : le graphique.
    const cadre = [66, 356, 770, 746]; s += K.avec(K.fx.ombre(6, 12, 8, .5), P.Fq(...cadre, c('or'), 16, '#ffffff', 5)) + K.r(cadre[0] + 16, cadre[1] + 16, cadre[2] - 32, cadre[3] - 32, c('creme'), 6, o(4)) + [[66, 356], [836, 356], [66, 1102], [836, 1102]].map(([x, y]) => K.g(x, y, P.Fr(0, 0, 26, c('or')) + K.ro(0, 0, 11, nb ? '#fff' : '#fff0c0', o(3)))).join('');
    const G = repere(K, { x: 222, y: 979, cx: 55, cy: 51.5, X: [0, 10, 1, 1], Y: [0, 20, 2, 1], z: 37, zn: 38, F: J, w: 600, zeroX: true, nomY: 'hauteur (cm)', posX: [451, 1111, 'middle'], posY: [104, 402, 'start'], fl: 30, q: nb ? '#bdbdbd' : '#d9c5a4' });
    s += P.Fq(346, 1084, 210, 54, c('or'), 10) + K.t(451, 1111, 'temps (h)', 38, { F: J, w: 700 });
    s += G.svg + CM.map((l, i) => jeton(K, 126, 979 - i * 51.5, l, 24, { F: J, z: 38, dy: 3 })).join('') + HEURES.map((l, i) => jeton(K, 222 + i * 55, 1054, l, 23, { F: J, z: 36, dy: 3 })).join('');
    s += K.p(brisee(POINTS, G.p).d, 'none', o(13)) + P.D(brisee(POINTS, G.p).d, 6, c('feu'), '#ffffff') + POINTS.map(p => K.ro(...G.p(...p), 9, c('creme'), o(4))).join('');
    // La solution : chaque chemin, d'un axe à l'autre.
    const L = INDICES.map(lit); s += K.corr(L.map(({ t, h }, i) => { const [x, y] = G.p(t, h), im = INDICES[i].endsWith('h'); return K.p(im ? `M${n1(x)} 979V${n1(y)}H226` : `M222 ${n1(y)}H${n1(x)}V980`, 'none', K.o(3.6, 'stroke-dasharray="9 8"', K.ROUGE)) + K.ro(x, y, 10, K.ROUGE, RIEN) + (im ? K.ro(126, y, 28, 'none', K.o(6, '', K.ROUGE)) : K.ro(x, 1054, 27, 'none', K.o(6, '', K.ROUGE))); }).join(''));
    // Le majordome.
    s += K.g(926, 1140, majordome(K, P), .98);
    // La cheminée et les sept bougies de la réponse, dessinées de la plus haute à la plus courte comme la courbe le dit.
    s += P.F('M-40 1136H1090V1164H-40Z', '#7c4a2c', '#ffffff') + P.F('M-40 1164H1090V1640H-40Z', '#5c3320', '#ffffff') + P.C(K.p('M-40 1186H1090M-40 1492H1090', 'none', o(3, 'opacity=".5"', '#8f5a36')));
    s += K.r(-40, 1470, 1130, 34, nb ? '#fff' : '#7c4a2c', 0, o(4));
    const flamme = (x, y, k, f) => K.g(x, y, P.C(K.ro(0, -26, 62, K.degrade('lum', [[0, '#ffd27a', .75], [1, '#ffb45a', 0]], 'rond'), RIEN)) + P.F('M0 -58C20 -34 20 -6 0 -4C-20 -6 -20 -34 0 -58Z', f, '#ffffff', 3.6) + P.O('M0 -34C9 -22 9 -9 0 -8C-9 -9 -9 -22 0 -34Z', '#fff2b8'), k);
    const X0 = 95, pas = 126, cote = 104, YC = 1352, H = L.map(({ h }) => (18 - h) * 1.7);
    s += INDICES.map((t, i) => { const x = X0 + i * pas + cote / 2, h = H[i]; return P.F(`M${x - 57} ${YC - 8}V${1244 + h}C${x - 44} ${1232 + h} ${x - 34} ${1250 + h} ${x - 22} ${1242 + h}S${x + 6} ${1236 + h} ${x + 18} ${1246 + h}S${x + 40} ${1230 + h} ${x + 57} ${1244 + h}V${YC - 8}Z`, c('cire'), '#ffffff') + P.C(K.p(`M${x - 34} ${1258 + h}v14M${x + 36} ${1262 + h}v20`, 'none', o(5, '', '#e8d6b4'))) + K.li(x, 1240 + h, x, 1226 + h, 4) + flamme(x, 1228 + h, .8, c('feu')) + K.t(x, 1308, t, 37, { F: J, w: 700, ls: -.8 }); }).join('');
    return s + K.cases(YC, { cote, jeu: pas - cote, z: 82, F: J, dessin: (x, y, k) => P.F(`M${x + 20} ${y + k}H${x + k - 20}L${x + k - 8} 1470H${x + 8}Z`, c('or'), '#ffffff') + P.Fq(x - 9, y - 13, k + 18, 14, c('or'), 6, '#ffffff') + K.r(x, y, k, k, '#fff', 6, o(4.6)) }) + K.pied({ z: 22, w: 700, f: nb ? '#111' : c('creme') }); },
  etapes: ['2 h : je monte à la courbe, je vais à gauche, 16 cm, C. 14 cm : je vais à la courbe, je descends, 3 h, O.', '6 h : 6 cm, U. 4 cm : 8 h, R. 9 h : 2 cm, A. 10 cm : 4 h, N. 1 h : 18 cm, T.', 'Entre 5 h et 7 h, la bougie ne diminue plus : on l’avait éteinte. Et entre 3 h et 5 h, elle a fondu deux fois plus vite ! La faute à un COURANT… d’air.'] };
/** Le majordome, très long et très digne ; ses pieds en (0, 0), haut de 720. */
function majordome(K, P) { const nb = K.nb, o = K.o, E = K.encre, V = '#2a2140', G = '#bdbdbd', L = (d, e = 4) => K.p(d, 'none', o(e)); let s = '';
  s += P.F('M-44 -8C-60 -10 -62 6 -54 6H-4V-20H-34ZM44 -8C60 -10 62 6 54 6H4V-20H34Z', '#1a1226', '#777777');
  s += P.F('M-38 -300L-34 -14H-4L0 -210L4 -14H34L38 -300Z', '#6b6480', '#ffffff') + P.C(K.p('M-26 -290L-22 -18M-12 -290L-12 -18M26 -290L22 -18M12 -290L12 -18', 'none', o(3, 'opacity=".6"', '#39304f'))) + (nb ? K.p('M-26 -290L-22 -18M-12 -290L-12 -18M26 -290L22 -18M12 -290L12 -18', 'none', o(2, '', '#888')) : '');
  // Les basques, le gilet, la veste.
  s += P.F('M-44 -330L-60 -120L-30 -150L-16 -300ZM44 -330L60 -120L30 -150L16 -300Z', V, G);
  s += P.F('M-46 -480C-54 -400 -46 -320 -40 -276L0 -254L40 -276C46 -320 54 -400 46 -480Z', '#2f7d74', '#ffffff') + P.F('M-18 -486L0 -400L18 -486Z', '#ffffff') + L('M0 -398V-262', 3) + [-372, -340, -308].map(y => K.ro(9, y, 4.4, nb ? '#fff' : '#eeb64c', o(2.4))).join('');
  s += P.F('M-30 -490C-60 -484 -66 -440 -64 -400L-52 -286L-22 -296L-14 -392ZM30 -490C60 -484 66 -440 64 -400L52 -286L22 -296L14 -392Z', V, G) + P.F('M0 -478L-24 -492V-464ZM0 -478L24 -492V-464Z', '#22132e', '#555555', 3) + K.ro(0, -478, 5, nb ? '#fff' : '#eeb64c', o(2.6));
  // Le bras droit, dans le dos ; le gauche tient l'éteignoir, un cône au bout d'un manche… qui pend au-dessus de son crâne.
  s += P.T('M-50 -466Q-84 -420 -52 -366', 26, V, G);
  const manche = 'M84 -300V-690Q84 -748 44 -748Q8 -748 6 -734'; s += P.D(manche, 12, E) + P.D(manche, 5, '#eeb64c', '#ffffff') + P.F('M6 -738C14 -738 16 -728 18 -720L30 -686Q6 -676 -18 -686L-6 -720C-4 -728 -2 -738 6 -738Z', '#eeb64c', '#ffffff') + P.T('M54 -462Q104 -430 86 -404', 26, V, G) + P.F('M70 -412C68 -386 100 -386 98 -412Q84 -424 70 -412Z', '#ffffff');
  // La tête : un long menton, un long nez, un sourcil qui juge.
  s += P.F('M-14 -496V-530H14V-496Z', '#e0aa84', '#eeeeee') + P.F('M-18 -508Q0 -498 18 -508L22 -484H-22Z', '#ffffff', '#ffffff', 3.4);
  s += P.F('M-36 -634C-36 -676 36 -676 36 -634L32 -556C28 -520 -28 -520 -32 -556Z', '#f0c3a0') + P.F('M-36 -626C-50 -632 -50 -600 -34 -602ZM36 -626C50 -632 50 -600 34 -602Z', '#f0c3a0') + P.F('M-38 -616C-46 -652 -34 -664 -28 -652C-32 -640 -30 -626 -30 -614ZM38 -616C46 -652 34 -664 28 -652C32 -640 30 -626 30 -614Z', '#d9d2e0', '#dddddd', 3.2);
  s += [-15, 15].map(x => K.ro(x, -610, 9.4, '#fff', o(2.8)) + K.ro(x + 1, -607, 4.4, E, RIEN) + P.F(`M${x - 10} -610A10 10 0 0 1 ${x + 10} -610Z`, '#e0aa84', '#eeeeee', 2.8)).join('') + L('M-26 -632Q-14 -642 -4 -634M6 -630Q18 -634 26 -626', 4);
  s += P.F('M-5 -606C-12 -580 -14 -570 -4 -566C8 -562 12 -570 8 -580L5 -606Z', '#e9ad88', '#ffffff', 3.2) + P.F('M0 -560C-10 -566 -26 -560 -30 -548C-18 -546 -8 -546 0 -552C8 -546 18 -546 30 -548C26 -560 10 -566 0 -560Z', '#6e5c7c', '#999999', 3) + L('M-8 -536Q0 -540 8 -536', 3.4);
  return s; }

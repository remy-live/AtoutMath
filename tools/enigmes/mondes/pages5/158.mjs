// MILLE LANCERS — six robots ont lancé chacun un objet mille fois et compté les étoiles. En répétant beaucoup, la fréquence s'approche de la probabilité : 164 sur 1 000, c'est près d'un sixième, donc le dé.
// Les pièges : 594 fait penser au dé « à cause du 6 » ; 256 à une chance sur deux ; 744 à la toupie qui n'a qu'une étoile. Les scores ne tombent jamais juste : le hasard ne tombe pas juste, il tombe près.
// Unicité : verifier() cherche l'objet le plus proche, exige qu'il soit plausible (à moins d'un écart-type et demi) et que tous les autres soient à plus de deux écarts-types et demi.
import { crayon, etoile, P, part, RIEN, semis, val, vers } from '../outils-5-16.mjs';
// Un objet : son genre, ses faces ou ses secteurs (* : une étoile), sa lettre.
const OBJETS = [['toupie', '*....', 'E'], ['toupie', '*.*.*', 'N'], ['de', '..*...', 'I'], ['toupie', '*.*', 'R'], ['toupie', '..*.', 'S'], ['toupie', '.*......', 'L'], ['piece', '*.', 'P'], ['toupie', '***.', 'O'], ['toupie', '....*.....', 'A'], ['toupie', '.*.', 'T']];
const SCORES = [507, 164, 256, 328, 744, 594], N = 1000, p = (o) => val(P([...o[1]].filter(c => c === '*').length, o[1].length));
const lequel = (x) => { const e = (o) => Math.abs(x - N * p(o)) / Math.sqrt(N * p(o) * (1 - p(o))), L = [...OBJETS].sort((a, b) => e(a) - e(b)); if (e(L[0]) > 1.5 || e(L[1]) < 2.5) throw new Error(`${x} : ${L[0][2]} à ${e(L[0]).toFixed(1)}, ${L[1][2]} à ${e(L[1]).toFixed(1)}`); return L[0]; };
export default { nom: 'Mille lancers', reponse: 'PISTON', dur: 2, maths: ['répéter une expérience : fréquence et probabilité'], mecanisme: 'le score désigne l’objet lancé', monde: 'un laboratoire de robots lanceurs, corail et turquoise, années soixante', source: '5e, chapitre 16',
  police: 'space-grotesk', polices: ['monoton'], C: { encre: '#33164a', corail: '#ff7d5c', creme: '#fff3df', turq: '#1aa79c', moutarde: '#ffc545', lilas: '#b9a2f0', corr: '#1747b8' }, NB: { corail: '#ffffff', creme: '#ffffff', turq: '#ffffff', moutarde: '#ffffff', lilas: '#ffffff' },
  consigne: 'Voici les étoiles de chaque robot, sur 1\u00a0000 essais. Quel objet a-t-il sans doute lancé ou fait tourner ? Écris sa lettre.', pouce: 'Une chance sur quatre, c’est la moitié d’une chance sur deux. Combien d’étoiles, environ ?',
  verifier: () => { const L = SCORES.map(x => lequel(x)[2]); if (new Set(L).size !== L.length) throw new Error('un objet sert deux fois'); return L.join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { T, D, O, C } = crayon(K, 4), G = 'monoton';
    let s = K.fond(nb ? '#fff' : c('corail')) + C(K.ro(860, 150, 420, '#ff9273', RIEN) + K.ro(860, 150, 300, '#ffa488', RIEN) + K.ro(860, 150, 190, '#ffb8a0', RIEN));
    // Le papier peint des années soixante : étoiles à longues branches.
    s += semis(26, 20, 20, 1010, 330, 120, 11, [[300, 130, 330], [840, 170, 200], [560, 290, 0]]).map(([x, y, z]) => K.p(etoile(x, y, 14 + z * 16, 4, .16), nb ? '#fff' : '#fff3df', nb ? K.o(2, '', '#aaa') : RIEN)).join('');
    s += K.t(66, 102, 'Mille', 78, { F: G, a: 'start' }) + K.t(66, 183, 'lancers', 86, { F: G, a: 'start' });
    // Le chef du labo : une grosse tête ronde, une pièce en l'air.
    s += K.g(812, 238, chef(K), .92);
    s += K.g(608, 76, K.ro(0, 0, 44, nb ? '#fff' : c('moutarde'), K.o(4)) + K.p('M-44 0H-58M44 0H58', 'none', K.o(6)) + K.t(0, 1, K.n, 42, { w: 700 }));
    s += K.points(566, 158, { pas: 42, signe: (x, y, q) => K.p(`M${x - 9} ${y + 16}v9h18v-9z`, nb ? '#fff' : '#33164a', K.o(3)) + K.p(`M${x - 10} ${y + 15}C${x - 24} ${y - 2} ${x - 14} ${y - 20} ${x} ${y - 20}C${x + 14} ${y - 20} ${x + 24} ${y - 2} ${x + 10} ${y + 15}Z`, q ? nb ? '#111' : '#fff1a8' : nb ? '#fff' : '#d95c40', K.o(3.6)) });
    // ── La consigne, sur une fiche perforée. ──
    s += K.p('M66 232H956L984 260V384H66Z', nb ? '#fff' : c('creme'), K.o(4)) + K.consigne(80, 231, 888, 154, { z: 42, lh: 1.1, w: 500, ls: -.8, a: 'center', v: 'center' });
    // ── Le tableau des objets : dix alvéoles, une lettre à chacune. ──
    s += O('M58 410H1000V812H58Z', E, 'opacity=".2"') + K.r(50, 398, 950, 404, nb ? '#fff' : c('turq'), 26, K.o(4.4)) + [[70, 418], [980, 418], [70, 782], [980, 782]].map(([x, y]) => K.ro(x, y, 5, nb ? '#fff' : '#0d6f69', K.o(2.4))).join('');
    s += OBJETS.map((o, i) => { const x = 158 + (i % 5) * 183.5, y = i < 5 ? 491 : 663, R = 64, ox = x + 9; let g = K.r(x - 85, y - 81, 170, 162, nb ? '#fff' : c('creme'), 18, K.o(3.8));
      if (o[0] === 'toupie') { const n = o[1].length, q = 360 / n; g += C(K.ro(ox + 5, y + 14, R, E, 'stroke="none" opacity=".18"')) + [...o[1]].map((k, j) => { const a = -90 + (j - .5) * q, [X, Y] = vers([ox, y + 8], a + q / 2, n > 7 ? 46 : 39); return K.p(part(ox, y + 8, R, a, a + q), k === '*' ? nb ? '#dedede' : c('moutarde') : '#ffffff', K.o(3.6)) + (k === '*' ? K.p(etoile(X, Y, n > 7 ? 13 : 18), nb ? '#111' : '#d93a2b', RIEN) : ''); }).join('') + K.ro(ox, y + 8, 11, nb ? '#fff' : c('lilas'), K.o(3.6)); }
      if (o[0] === 'de') g += [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [2, 2]].map(([a, b], j) => { const X = x - 76 + a * 38, Y = y - 41 + b * 38; return K.r(X, Y, 38, 38, o[1][j] === '*' ? nb ? '#dedede' : c('moutarde') : '#ffffff', 3, K.o(3.4)) + (o[1][j] === '*' ? K.p(etoile(X + 19, Y + 20, 14), nb ? '#111' : '#d93a2b', RIEN) : ''); }).join('');
      if (o[0] === 'piece') g += K.ro(x + 32, y + 34, 41, '#ffffff', K.o(3.8)) + K.ro(x + 32, y + 34, 32, 'none', K.o(2.4)) + K.ro(x - 27, y + 12, 41, nb ? '#dedede' : c('moutarde'), K.o(3.8)) + K.ro(x - 27, y + 12, 32, 'none', K.o(2.4)) + K.p(etoile(x - 27, y + 13, 21), nb ? '#111' : '#d93a2b', RIEN) + D(`M${x - 2} ${y - 44}Q${x + 36} ${y - 56} ${x + 50} ${y - 22}M${x + 53} ${y - 40}l-2 20l-18 -8`, 4);
      const ok = SCORES.some(v => lequel(v) === o);
      return g + K.ro(x - 58, y - 54, 27, '#fff', K.o(4)) + K.t(x - 58, y - 53, o[2], 44, { w: 700 }) + (ok ? K.entoure(x - 58, y - 54, 33, 8) : ''); }).join('');
    // Les hypothèses, gravées au bas du tableau ; un repère pour lire un score.
    s += K.t(525, 774, 'Pièce et dé équilibrés, parts égales.', 37, { w: 700, f: nb ? '#111' : '#ffffff', q: nb ? '' : 'stroke="#0c5f59" stroke-width="7" paint-order="stroke" stroke-linejoin="round"' });
    s += K.r(100, 818, 850, 98, nb ? '#fff' : '#fff1a8', 14, K.o(4)) + K.t(525, 846, 'Une chance sur deux, c’est à peu près', 37, { w: 700, ls: -.4 }) + K.t(525, 888, '500 étoiles sur 1\u00a0000.', 37, { w: 700, ls: -.4 });
    // ── Le sol, les six robots, leurs scores ; une case sous chacun. ──
    s += C(K.p('M-40 1180H1090V1640H-40Z', '#e85f42', RIEN) + K.suite(14, i => K.p(`M${525 + (i - 7) * 60} 1180L${525 + (i - 7) * 170} 1640H${525 + (i - 6.5) * 170}L${525 + (i - 6.5) * 60} 1180Z`, '#f06c4c', RIEN)).join('')) + K.li(-40, 1180, 1090, 1180, 4);
    s += SCORES.map((v, i) => robot(K, i, 142 + i * 153.2, 1318, v)).join('');
    return s + K.cases(1356, { cote: 108, jeu: 45.2, z: 84, dessin: (x, y, k) => K.p(`M${x + k / 2 - 13} ${y - 26}h26v10h12l-25 16l-25 -16h12z`, nb ? '#fff' : c('moutarde'), K.o(3.4)) + K.r(x, y, k, k, '#fff', 14, K.o(4.6)) }) + K.r(-40, 1500, 1130, 110, nb ? '#fff' : c('encre'), 0, nb ? K.o(3) : RIEN) + K.pied({ z: 17.6, w: 500, f: nb ? '#111' : c('creme') }); },
  etapes: ['En mille lancers, la fréquence s’approche de la probabilité. 507 : à peu près la moitié, la pièce, P. 164 : près de 167, un sixième, le dé, I.', '256 : près de 250, une chance sur quatre, S. 328 : près de 333, une sur trois, T.', '744 : près de 750, trois sur quatre, O. 594 : près de 600, trois sur cinq, N. La roue R, deux sur trois, en donnerait près de 667. PISTON.'] };
/** Un robot, ses roues en (x, y) ; son ventre affiche le score. Le cou, la tête et les bras changent. */
function robot(K, i, x, y, v) { const nb = K.nb, { F, Fr, Fv, Fq, D, T, oeil, C } = crayon(K, 4), W = 'space-grotesk', f = ['#1aa79c', '#ffc545', '#b9a2f0', '#8edbe0', '#fff3df', '#ffd0dc'][i], f2 = ['#8edbe0', '#fff3df', '#fff3df', '#ffc545', '#1aa79c', '#b9a2f0'][i], h = [212, 240, 190, 226, 236, 204][i];
  // Le cou : un ressort ou un tuyau, de l'épaule à la tête.
  const Y = -h - 60, n = Math.round((h - 172) / 17); let s = C(K.ov(0, 6, 66, 11, K.encre, 'stroke="none" opacity=".25"'));
  s += i % 2 ? T(`M0 -160V${Y + 20}`, 13, f2) + D(K.suite(n, k => `M-8 ${-172 - k * 17}h16`).join(''), 3) : D('M0 -166' + K.suite(n + 1, k => `L${k % 2 ? -17 : 17} ${Math.round(-172 - k * (h - 146) / (n + 1))}`).join('') + `L0 ${Y + 14}`, 6);
  // Les bras.
  const bras = [['M-56 -128Q-76 -140 -70 -172', 'M56 -128Q76 -120 70 -92'], ['M-56 -118Q-76 -108 -70 -82', 'M56 -128Q78 -146 68 -182'], ['M-56 -128Q-76 -144 -70 -176', 'M56 -128Q76 -144 70 -176'], ['M-56 -118Q-76 -108 -70 -82', 'M56 -118Q76 -108 70 -82'], ['M-56 -128Q-78 -146 -68 -182', 'M56 -118Q76 -108 70 -82'], ['M-56 -118Q-76 -108 -70 -82', 'M56 -128Q76 -144 70 -176']][i];
  s += bras.map(d => { const [X, Z] = d.match(/-?\d+ -?\d+$/)[0].split(' ').map(Number), u = Z < -150 ? -1 : 1; return T(d, 9, f2) + D(`M${X - 9} ${Z + 16 * u}Q${X - 13} ${Z} ${X} ${Z}Q${X + 13} ${Z} ${X + 9} ${Z + 16 * u}`, 7); }).join('');
  // Le ventre et l'écran.
  s += [-34, 34].map(a => Fr(a, -6, 16, '#33164a', '#ffffff') + Fr(a, -6, 6, '#fff3df', '#fff', 3)).join('') + F('M-58 -150Q-58 -166 -42 -166H42Q58 -166 58 -150V-34Q58 -20 44 -20H-44Q-58 -20 -58 -34Z', f) + K.r(-49, -118, 98, 64, nb ? '#fff' : '#fffdf4', 9, K.o(4)) + K.t(0, -85, v, 47, { F: W, w: 700 }) + K.p(etoile(0, -138, 13), nb ? '#111' : '#d93a2b', nb ? RIEN : K.o(2.4)) + D('M-36 -38h72', 4, K.encre, '#111', 'stroke-dasharray="1 11"');
  // Les têtes.
  const reg = [[.5, .6], [-.4, -.6], [.7, .2], [-.6, .5], [.4, .8], [-.7, .1]][i];
  s += [() => D(`M0 ${Y - 48}V${Y - 74}`, 5) + Fr(0, Y - 78, 8, '#ffc545') + F(`M-48 ${Y + 20}V${Y - 8}C-48 ${Y - 62} 48 ${Y - 62} 48 ${Y - 8}V${Y + 20}Z`, f) + oeil(-18, Y - 12, 14, ...reg) + oeil(18, Y - 12, 14, ...reg) + D(`M-14 ${Y + 9}h28`, 4),
    () => Fq(-46, Y - 48, 92, 68, f, 14) + D(`M-46 ${Y - 14}h-11M46 ${Y - 14}h11`, 8) + oeil(0, Y - 20, 22, ...reg) + D(`M-20 ${Y + 10}q20 8 40 0`, 4),
    () => D(`M-20 ${Y - 44}L-32 ${Y - 70}M20 ${Y - 44}L32 ${Y - 70}`, 5) + Fr(-33, Y - 72, 7, '#d93a2b', '#ccc') + Fr(33, Y - 72, 7, '#d93a2b', '#ccc') + F(`M-52 ${Y - 44}H52L42 ${Y + 20}H-42Z`, f) + oeil(-20, Y - 18, 15, ...reg) + oeil(20, Y - 18, 15, ...reg) + D(`M-12 ${Y + 8}q12 -9 24 0`, 4),
    () => F(`M-24 ${Y + 20}C-26 ${Y} -46 ${Y - 8} -46 ${Y - 34}C-46 ${Y - 78} 46 ${Y - 78} 46 ${Y - 34}C46 ${Y - 8} 26 ${Y} 24 ${Y + 20}Z`, f) + oeil(-17, Y - 32, 14, ...reg) + oeil(17, Y - 32, 14, ...reg) + D(`M-13 ${Y - 4}h26M-10 ${Y + 8}h20`, 4),
    () => F(`M-10 ${Y - 48}L0 ${Y - 78}L10 ${Y - 48}Z`, '#ffc545') + Fr(0, Y - 14, 38, f) + Fq(-42, Y - 30, 84, 26, '#33164a', 13, '#ffffff') + Fr(-16, Y - 17, 8, '#ffc545') + Fr(16, Y - 17, 8, '#ffc545') + D(`M-12 ${Y + 10}q12 6 24 0`, 4),
    () => D(`M0 ${Y - 46}q-18 -12 -2 -22t2 -14`, 4.6) + Fq(-50, Y - 46, 100, 66, f, 20) + oeil(-22, Y - 18, 16, ...reg) + oeil(20, Y - 20, 11, ...reg) + D(`M-16 ${Y + 8}l8 -5l8 5l8 -5l8 5`, 4)][i]();
  return K.g(x, y, s); }
/** Le chef du laboratoire, en buste : (0, 0) est le bord de la fiche. */
function chef(K) { const nb = K.nb, { F, Fr, Fq, D, T, oeil } = crayon(K, 4.4); return T('M96 -22Q150 -40 146 -100', 15, '#8edbe0') + D('M130 -114Q128 -136 146 -132M146 -132Q166 -138 162 -112', 9) + K.g(146, -176, Fr(0, 0, 25, '#ffc545') + K.p(etoile(0, 1, 15), nb ? '#111' : '#d93a2b', RIEN), 1, 12) + D('M112 -178q-8 6 -6 16M180 -180q10 6 8 16', 3.6)
    + F('M-92 0V-34Q-92 -56 -68 -56H68Q92 -56 92 -34V0Z', '#1aa79c') + D('M-40 -34h80M-40 -20h80', 4) + Fq(-22, -74, 44, 22, '#8edbe0', 5) + D('M0 -204V-226', 6) + Fr(0, -232, 10, '#d93a2b', '#ccc') + F('M-86 -74Q-96 -74 -96 -86V-140Q-96 -206 0 -206Q96 -206 96 -140V-86Q96 -74 86 -74Z', '#fff3df') + Fr(-100, -122, 14, '#ffc545') + Fr(100, -122, 14, '#ffc545') + oeil(-38, -140, 30, .8, -.5) + oeil(38, -140, 30, .8, -.5) + F('M-44 -100H44Q42 -82 0 -82Q-42 -82 -44 -100Z', '#33164a', '#ffffff') + D('M-22 -99v14M0 -99v16M22 -99v14', 3.4, '#fff3df', '#111'); }

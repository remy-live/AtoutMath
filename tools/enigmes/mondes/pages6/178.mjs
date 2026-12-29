// LES LAMPIONS DÉPLIÉS — six patrons de pavé à qui il manque une face ; trois places en pointillés, une seule ferme la boîte. Les carreaux disent les longueurs : on plie dans sa tête.
// Les pièges : la place du même côté que la face déjà là (elle la recouvrirait, et l'autre côté resterait ouvert), et la place où le bord n'a pas la même longueur : la languette dépasse.
// Les lettres des mauvaises places sont choisies pour qu'aucune suite d'erreurs ne donne un mot (729 essais au dictionnaire : BOUTON, BOULON, MOUTON en sortaient).
// Unicité : plier() fait vraiment pivoter chaque face d'un quart de tour ; des trois places, une seule donne un pavé fermé, et chacune ne touche qu'une face.
import { RIEN, cav, crayon, doux, exige, pave, plier, seul, signes, solide } from '../outils-6-18.mjs';
// [les cinq faces, les trois places] en carreaux : [x, y, largeur, hauteur]
const LAMPIONS = [
  [[[1, 1, 1, 2], [2, 1, 1, 2], [3, 1, 1, 2], [4, 1, 1, 2], [2, 3, 1, 1]], { S: [0, 1, 1, 1], B: [3, 0, 1, 1], M: [4, 3, 1, 1] }],
  [[[0, 2, 2, 1], [2, 2, 1, 1], [3, 2, 2, 1], [5, 2, 1, 1], [3, 1, 2, 1]], { I: [0, 1, 2, 1], A: [3, 0, 2, 1], O: [3, 3, 2, 1] }],
  [[[0, 1, 2, 3], [2, 1, 1, 3], [3, 1, 2, 3], [5, 1, 1, 3], [3, 4, 2, 1]], { U: [0, 0, 2, 1], N: [0, 4, 1, 2], R: [3, 5, 2, 1] }],
  [[[2, 0, 2, 2], [2, 2, 2, 1], [2, 3, 2, 2], [2, 5, 2, 1], [1, 3, 1, 2]], { T: [0, 3, 1, 2], L: [4, 1, 2, 1], C: [4, 3, 1, 2] }],
  [[[0, 2, 1, 2], [1, 2, 2, 2], [3, 2, 1, 2], [3, 4, 1, 2], [4, 4, 2, 2]], { A: [0, 0, 1, 2], E: [3, 1, 2, 1], U: [0, 4, 1, 2] }],
  [[[2, 0, 2, 1], [2, 1, 2, 1], [2, 2, 2, 1], [2, 3, 2, 1], [1, 1, 1, 1]], { D: [0, 1, 1, 1], M: [1, 3, 1, 1], N: [4, 3, 1, 1] }]];
const touche = ([a, b, c, d], [x, y, l, h]) => { const u = Math.min(a + c, x + l) - Math.max(a, x), v = Math.min(b + d, y + h) - Math.max(b, y); return u === 0 && v > 0 || v === 0 && u > 0; };
const bonne = ([F, P], i) => seul(Object.keys(P), l => plier([...F, P[l]]), 'place du lampion ' + (i + 1));
export default { nom: 'Les lampions dépliés', reponse: 'BOUCAN', dur: 2, maths: ['patron d’un pavé droit'], mecanisme: 'où coller la sixième face ?', monde: 'l’atelier de lampions d’un buffle à lunettes, un soir de fête', source: '6e, chapitre 18',
  police: 'zen-maru-gothic', polices: ['fascinate-inline', 'rubik'], C: { encre: '#2a1338', nuit: '#34205f', table: '#fdeac6', rouge: '#dd4433', rouge2: '#b32d2a', or: '#f7c04a', jade: '#3f9c86', creme: '#fff8e8', corr: '#1455a8' }, NB: { nuit: '#ffffff', table: '#ffffff', rouge: '#ffffff', rouge2: '#dcdcdc', or: '#ffffff', jade: '#ffffff', creme: '#ffffff' },
  consigne: 'Il manque une face à chaque lampion. À quelle place la coller pour que la boîte se ferme ? Écris la lettre de cette place.', pouce: 'Une fois la boîte fermée, laquelle des cinq faces sera juste en face d’elle ?',
  verifier: () => { LAMPIONS.forEach(([F, P], i) => { exige(F.length === 5 && Object.keys(P).length === 3, 'lampion ' + i); Object.values(P).forEach(p => exige(F.filter(f => touche(f, p)).length === 1, 'une place touche deux faces')); }); return LAMPIONS.map(bonne).join(''); },
  marque: (K, i) => K.ro(0, 0, 28, K.c('or'), K.o(4)) + K.t(0, 1, i + 1, 38, { w: 600, F: 'rubik' }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, G = 'fascinate-inline', { A, F, Fr, Fv, Fq, T, D, O, C, oeil } = crayon(K, 4), u = 50;
    // La nuit, les fils de lampions ; la table claire.
    let s = K.fond(c('nuit')) + C([[90, 40], [420, 26], [846, 90], [1020, 190], [1016, 330], [30, 250], [664, 400]].map(([x, y], i) => K.p(`M${x} ${y - 9}l2.6 6.4l6.4 2.6l-6.4 2.6l-2.6 6.4l-2.6 -6.4l-6.4 -2.6l6.4 -2.6Z`, '#ffe9b0', `opacity="${.5 + i % 3 * .2}"`)).join(''));
    s += K.t(66, 102, 'Les lampions', 80, { F: G, a: 'start', f: nb ? '#111' : c('or') }) + K.t(66, 184, 'dépliés', 80, { F: G, a: 'start', f: nb ? '#111' : '#ff8a6b' });
    s += K.ro(478, 182, 43, nb ? '#fff' : c('or'), K.o(4)) + K.t(478, 183, K.n, 40, { w: 600, F: 'rubik' }) + signes(K, 552, 182, 38, (p) => Fq(-13, -13, 26, 26, p ? c('or') : c('nuit'), 3, p ? '#111111' : '#ffffff', 3.4).replace(E, nb ? '#111' : '#f7c04a'));
    s += K.consigne(66, 230, 590, 226, { z: 42, w: 700, lh: 1.24, f: nb ? '#111' : c('creme') }) + buffle(838, 474);
    s += A('M-40 470H1090V1640H-40Z', c('table')) + D('M-40 470H1090', 5) + O('M-40 473H1090V486H-40Z', '#e9c98f');
    // ── Six patrons, et leurs trois places. ──
    const OU = [[66, 598], [348, 598], [680, 514], [66, 868], [390, 868], [732, 918]]; s += LAMPIONS.map((q, i) => patron(q, ...OU[i], i)).join('');
    // ── Les cases. ──
    s += A('M-40 1230H1090V1640H-40Z', c('rouge')) + D('M-40 1230H1090', 5) + C(K.suite(24, i => K.p(`M${-24 + i * 46} 1233h38l-19 25Z`, i % 2 ? '#f7c04a' : '#ff9d6b', RIEN)).join('') + K.p('M-40 1494H1090', 'none', K.o(3, '', '#f7c04a')));
    return s + K.cases(1340, { cote: 112, jeu: 34, marque: 38, z: 86, F: 'rubik', dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 6, K.o(5)) }) + K.pied({ z: 20, w: 700, f: nb ? '#111' : c('creme') });
    /** Un patron : cinq faces de papier rouge, quadrillées, et trois places en pointillés avec leur lettre. (x, y) : l'origine de ses carreaux. */
    function patron([Q, P], x, y, i) { const b = bonne([Q, P], i), R = ([a, d, w, h], f, o) => K.r(x + a * u, y + d * u, w * u, h * u, f, 0, o); let g = '';
      g += Object.entries(P).map(([l, q]) => R(q, l === b && K.sol ? (nb ? '#e4e4e4' : '#cfe3ff') : c('creme'), K.o(3.6, 'stroke-dasharray="9 8"', nb ? '#111' : '#7a5b8c')) + K.t(x + (q[0] + q[2] / 2) * u, y + (q[1] + q[3] / 2) * u + 1, l, 44, { w: 600, F: 'rubik' })).join('');
      g += Q.map(q => R(q, c('rouge'), RIEN) + K.p(K.suite(q[2] - 1, k => `M${x + (q[0] + k + 1) * u} ${y + q[1] * u}v${q[3] * u}`).join('') + K.suite(q[3] - 1, k => `M${x + q[0] * u} ${y + (q[1] + k + 1) * u}h${q[2] * u}`).join(''), 'none', K.o(2.4, '', nb ? '#aaaaaa' : '#f7a08a')) + C(K.r(x + q[0] * u + 7, y + q[1] * u + 7, q[2] * u - 14, q[3] * u - 14, 'none', 3, K.o(2.6, '', '#f7c04a'))) + R(q, 'none', K.o(4.4))).join('');
      const m = Q[[1, 2, 2, 0, 1, 2][i]]; g += K.ro(x + (m[0] + m[2] / 2) * u, y + (m[1] + m[3] / 2) * u, 27, c('or'), K.o(3.6)) + K.t(x + (m[0] + m[2] / 2) * u, y + (m[1] + m[3] / 2) * u + 1, i + 1, 37, { w: 600, F: 'rubik' });
      return g + K.corr(R(P[b], 'none', K.o(7, '', K.ROUGE))); }
    /** Un lampion fermé, allumé, pendu à son fil. (x, y) : le crochet. */
    function lampion(x, y, w, h, m) { const V = cav(x - w / 2 - w * .2, y + 34 + h + w * .3, 1, { k: .42 * Math.SQRT2 }); return C(K.ro(x, y + 44 + h / 2, 66, '#ffb347', 'opacity=".22"')) + D(`M${x} ${y}V${y + 40}`, 4) + solide(K, pave(w, h, w), V, { e: 4, cache: false, f: (n) => nb ? (n[0] > .2 ? '#dcdcdc' : '#fff') : n[1] > .8 ? '#ffd98a' : n[0] > .2 ? '#c93a2c' : '#ff7a4d' }); }
    /** Le buffle, fabricant de lampions : ses lunettes, son tablier, un pinceau à colle. (x, y) : le bord de la table. */
    function buffle(x, y) { const P = '#c4946b', L = '#f0d2b4'; let g = '';
      g += F('M-116 4C-120 -62 -76 -92 0 -92C76 -92 120 -62 116 4Z', '#4d86b8', '#ffffff', 4.4) + F('M-54 4V-54Q0 -38 54 -54V4Z', c('creme'), '#ffffff', 4.4) + D('M-54 -54L-34 -88M54 -54L34 -88', 6) + F('M-24 -22H24V4H-24Z', '#f3dcae', '#ffffff', 3.4) + D('M-10 -22L-14 -40M8 -22L14 -44', 5, '#9a5a34') + Fr(15, -46, 5, c('rouge'), '#ffffff', 2.6);
      g += [-1, 1].map(m => K.g(0, 0, F('M40 -246C84 -236 116 -258 118 -308C146 -262 124 -200 52 -204Z', '#fff1d6', '#ffffff', 4.4) + D('M66 -240L74 -210M90 -244L102 -218', 3, '#c9ab84', '#999999') + F('M58 -190C84 -208 116 -200 126 -186C112 -166 84 -164 60 -170Z', P, '#ffffff', 4) + O('M74 -184C88 -194 104 -192 112 -185C102 -176 88 -174 76 -176Z', '#e8a392'), 1, 0, m)).join('');
      g += F('M0 -256C46 -256 68 -228 66 -190C64 -156 62 -122 46 -96C34 -80 -34 -80 -46 -96C-62 -122 -64 -156 -66 -190C-68 -228 -46 -256 0 -256Z', P, '#ffffff', 4.4) + F('M-30 -254C-26 -222 -12 -214 0 -198C12 -214 26 -222 30 -254C14 -268 -14 -268 -30 -254Z', '#8f6242', '#e4e4e4', 3.6);
      g += F('M0 -142C36 -142 58 -128 58 -106C58 -82 34 -70 0 -70C-34 -70 -58 -82 -58 -106C-58 -128 -36 -142 0 -142Z', L, '#ffffff', 4) + D('M-26 -116q6 -10 14 -2M26 -116q-6 -10 -14 -2', 5) + D('M-20 -90Q0 -78 20 -90', 3.8);
      g += oeil(-28, -176, 15, .3, .5) + oeil(28, -176, 15, -.3, .5) + [-28, 28].map(v => K.ro(v, -176, 24, 'none', K.o(5, '', nb ? '#111' : '#f7c04a'))).join('') + D('M-6 -180Q0 -186 6 -180', 5, '#f7c04a', '#111111');
      g += T('M92 -40Q132 -70 128 -100', 22, '#4d86b8') + D('M126 -92L112 -170', 7, '#9a5a34') + F('M104 -168L108 -196Q118 -204 122 -190L122 -170Z', '#fff8e8', '#ffffff', 3.4) + Fr(128, -100, 15, L, '#ffffff', 3.8);
      return D('M664 -20Q836 44 1080 4', 4, '#ffe9b0', '#111111') + [[780, 18], [828, 22], [876, 22], [1016, 14]].map(([u, v], i) => F(`M${u - 13} ${v}H${u + 13}L${u} ${v + 26}Z`, [c('or'), '#ff8a6b', c('jade'), c('or')][i], '#ffffff', 3)).join('') + lampion(722, 0, 40, 60) + lampion(962, 10, 40, 48) + K.g(x, y, g, 1); }
  },
  etapes: ['Je cherche la face d’en face. 1 : le petit carré B ferme le haut, en face du petit carré du bas. 2 : même idée, O en bas, face à celle du haut. 3 : U en haut ; N a un bord trop court.', '4 : C à droite, en face de la bande de gauche ; L a un bord trop court. 5 : A en haut, en face de la bande du bas. 6 : N à droite, en face du petit carré de gauche.', 'Les lampions sont prêts : place au BOUCAN !'] };

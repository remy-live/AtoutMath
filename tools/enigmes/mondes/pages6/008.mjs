// LA TOURNÉE DU MULET — six amphores portent un nombre dans nos chiffres ; dix portes portent un nombre romain. Chaque amphore va à la porte de son nombre, et la porte donne la lettre.
// Les pièges : les portes vont par deux, les mêmes signes dans un autre ordre (IX et XI, XL et LX, XIV et XVI, XC et CX, XLIV et LXVI). Un petit signe devant un grand s'enlève ; derrière, il s'ajoute : la dalle le dit, et le montre avec 4 et 6, 400 et 600 (jamais avec une réponse).
// Unicité : verifier() relit les plaques signe à signe, vérifie qu'elles sont bien écrites, exige une seule porte par amphore. En prenant les portes jumelles, on n'écrit aucun autre mot (dictionnaire).
import { RIEN, crayon, doux, enRomain, oval, romain, seul, suite } from '../outils-6-01.mjs';
const AMPHORES = [9, 40, 14, 90, 110, 44];
const PORTES = [['LX', 'I'], ['IX', 'G'], ['CX', 'R'], ['XVI', 'N'], ['XLIV', 'E'], ['XIV', 'L'], ['LXVI', 'O'], ['XL', 'A'], ['XC', 'E'], ['XI', 'T']];
const porte = (n) => { PORTES.forEach(p => { if (enRomain(romain(p[0])) !== p[0]) throw new Error('plaque fautive : ' + p[0]); }); return seul(PORTES, p => romain(p[0]) === n, 'la porte ' + n); };
export default { nom: 'La tournée du mulet', reponse: 'GALERE', dur: 2, maths: ['numération romaine'], mecanisme: 'livrer à la bonne porte romaine', monde: 'une rue de la Rome antique, un mulet livreur couronné de laurier', source: '6e, chapitre 1',
  police: 'zen-maru-gothic', polices: ['cinzel', 'rubik'], C: { encre: '#2d1b33', ciel: '#a9dcf0', blanc: '#fffaf0', tuile: '#d9603f', pourpre: '#7a2f6b', pave: '#d8cfc6', or: '#f2b53d', corr: '#c4123f' }, NB: { ciel: '#ffffff', blanc: '#ffffff', tuile: '#dddddd', pourpre: '#ffffff', pave: '#ffffff', or: '#ffffff' },
  consigne: 'Livre chaque amphore à la porte de son nombre. Écris la lettre de cette porte.', pouce: 'Dans XL, quel est le plus petit signe ? Est-il à gauche ou à droite du grand ?',
  verifier: () => AMPHORES.map(n => porte(n)[1]).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 3.8), G = 'cinzel', RO = (o = {}) => ({ F: G, w: 800, ...o });
    // Le ciel, ses nuages ; au loin, un aqueduc.
    let s = K.fond(nb ? '#fff' : c('ciel')) + C([[120, 62, 1], [560, 40, .8]].map(([x, y, k]) => K.g(x, y, K.p(oval(0, 0, 80, 16) + oval(-20, -14, 40, 22) + oval(26, -10, 34, 18), '#ffffff', 'stroke="none" opacity=".7"'), k)).join(''));
    s += C(K.p('M-40 400V330H1090V400Z' + suite(15, i => `M${-24 + i * 76} 400V372a24 24 0 0 1 48 0V400Z`).join(''), '#cfe6ea', 'stroke="none" fill-rule="evenodd"'));
    s += mulet(K, 838, 226);
    const tit = (x, y, t, z) => K.decor(K.t(x + 4, y + 4, t, z, RO({ w: 900, a: 'start', f: nb ? '#bbbbbb' : '#fffaf0' }))) + K.t(x, y, t, z, RO({ w: 900, a: 'start', f: nb ? '#111' : c('pourpre') }));
    s += tit(66, 98, 'La tournée', 84) + tit(66, 176, 'du mulet', 84);
    s += K.consigne(68, 224, 590, 156, { z: 43, w: 700, lh: 1.14, v: 'center' });
    // ── La dalle gravée : les cinq signes, et la règle montrée. ──
    const sig = (x, y, r, n, d) => K.t(x, y, r, 46, RO({ a: 'start' })) + K.t(x + d, y + 1, '= ' + n, 36, { w: 700, a: 'start' });
    s += Fq(36, 392, 978, 170, c('blanc'), 4) + Fq(45, 401, 960, 152, 'none', 2, 'none', 2.4) + [['I', 1, 72, 22], ['V', 5, 180, 40], ['X', 10, 306, 42], ['L', 50, 454, 36], ['C', 100, 600, 44], ['D', 500, 780, 44]].map(([r, n, x, d]) => sig(x, 428, r, n, d)).join('') + D('M62 455H988', 2.4, '#b7a3b9', '#aaaaaa')
      + [['Petit signe à gauche : on l’enlève.', 'IV', 4, 'CD', 400], ['Petit signe à droite : on l’ajoute.', 'VI', 6, 'DC', 600]].map(([q, r, n, u, m], k) => { const y = 480 + k * 45; return K.t(66, y, q, 36, { w: 700, a: 'start' }) + sig(642, y, r, n, 54) + sig(790, y, u, m, 77).replace(/font-size="46"/, 'font-size="44"'); }).join('');
    // ── Les dix maisons, sur deux rues. ──
    const bons = AMPHORES.map(n => porte(n)[0]);
    s += [0, 1].map(r => Fq(-40, 804 + r * 264, 1130, 26, nb ? '#ffffff' : c('pave'), 0) + suite(16, i => D(`M${-20 + i * 72 + r * 30} ${804 + r * 264}v26`, 2.6, '#a79a92', '#bbbbbb')).join('')).join('');
    s += PORTES.map(([n, l], i) => { const x = 83 + (i % 5) * 176.6, y = 575 + (i / 5 | 0) * 264; return K.g(x, y, maison(K, n, l, i) + (bons.includes(n) ? K.corr(K.ro(96, 172, 38, 'none', K.o(7, '', K.ROUGE))) : ''), .92); }).join('');
    // ── La place, les amphores à livrer, et les cases dessous. ──
    s += Fq(-40, 1094, 1130, 560, c('pave')) + C(suite(5, r => suite(9, i => K.r(-30 + i * 130 + (r % 2) * 65, 1100 + r * 88, 122, 80, r % 2 === i % 2 ? '#e4dcd3' : '#cfc4ba', 16, RIEN)).join('')).join(''));
    AMPHORES.forEach((n, i) => { const x = 207 + i * 131; s += K.g(x, 1220, amphore(K, n, i)); });
    // Le numéro, une borne de route ; la difficulté, trois feuilles de laurier.
    s += F('M66 1470V1396C66 1360 134 1360 134 1396V1470Z', c('blanc')) + K.t(100, 1420, K.n, 54, RO()) + K.points(100, 1158, { pas: 0, signe: () => '' }) + suite(3, i => { const p = i < K.dur; return K.g(74 + i * 28, 1336, F('M0 20C-18 6 -14 -18 0 -30C14 -18 18 6 0 20Z', p ? '#4c8f4f' : '#ffffff', p ? '#111111' : '#ffffff', 3.2) + D('M0 26V-14', 2.6, p ? '#ffffff' : E, p ? '#ffffff' : '#111111'), .9, 8); }).join('');
    s += C(K.grain(.08, '#2d1b33'));
    return s + K.cases(1368, { cote: 106, jeu: 25, x: 534.5, z: 82, F: 'rubik', dessin: (x, y, k) => K.r(x - 7, y - 7, k + 14, k + 14, nb ? '#fff' : c('pourpre'), 12, K.o(4)) + K.r(x, y, k, k, '#fff', 6, K.o(3.6)) }) + Fq(-40, 1497, 1130, 120, c('blanc'), 0, '#ffffff', 3) + K.pied({ z: 20, w: 700 }); },
  etapes: ['Un petit signe devant un grand s’enlève ; derrière, il s’ajoute. 9, c’est 10 − 1, donc IX, G. 40, c’est 50 − 10, donc XL, A. 14, c’est 10 puis 4, donc XIV, L.', '90, c’est 100 − 10, donc XC, E. 110, c’est 100 + 10, donc CX, R. 44, c’est 40 puis 4, donc XLIV, E.', 'Porter tout ça sur son dos, quelle GALÈRE !'] };
/** Une maison, large de 192, haute de 262 : son toit de tuiles, sa plaque, sa porte et le heurtoir qui porte la lettre. */
function maison(K, n, l, i) { const nb = K.nb, E = K.encre, { F, Fr, Fq, D, C } = crayon(K, 3.8), mur = ['#fffaf0', '#f7c9a9', '#f3d98b', '#fffaf0', '#e9a9a0', '#f3d98b', '#fffaf0', '#e9a9a0', '#f7c9a9', '#fffaf0'][i], bois = ['#7a4a34', '#3f7a86', '#7a2f6b', '#4c8f4f', '#7a4a34', '#3f7a86', '#7a2f6b', '#4c8f4f', '#7a4a34', '#3f7a86'][i], t = nb ? '#dddddd' : '#d9603f';
  let s = Fq(4, 34, 184, 216, mur) + C(K.r(6, 220, 180, 28, K.mele(mur, '#7a2f6b', .28), 0, RIEN)) + F('M-2 36L12 4H180L194 36Z', t, '#eeeeee') + suite(8, k => F(`M${2 + k * 24} 34C${2 + k * 24} 52 ${22 + k * 24} 52 ${22 + k * 24} 34V22H${2 + k * 24}Z`, k % 2 ? '#e87a55' : '#c9502f', '#ffffff', 3)).join('');
  // La porte, ses deux vantaux, le heurtoir ; la plaque au-dessus.
  s += F('M42 250V156C42 118 150 118 150 156V250Z', nb ? '#ffffff' : K.mele(mur, '#2d1b33', .22)) + F('M52 250V160C52 130 140 130 140 160V250Z', bois, '#ffffff') + D('M96 138V250M64 218H84M108 218H128M64 236H84M108 236H128', 3, nb ? '#111' : '#2d1b33', '#999999') + K.ro(96, 172, 31, '#ffffff', K.o(4)) + K.t(96, 174.5, l, 48, { F: 'rubik', w: 700 });
  s += Fq(18, 58, 156, 58, '#ffffff', 4, '#ffffff', 3.6) + K.t(96, 88, n, 48, { F: 'cinzel', w: 800 });
  // Un détail par maison : un pot, un chat, une jarre, un pigeon.
  s += [() => F('M160 250L154 222H184L178 250Z', '#d9603f', '#eeeeee', 3) + F('M168 222C150 210 154 192 166 200C166 184 180 186 176 200C190 196 192 212 172 222Z', '#4c8f4f', '#ffffff', 3), () => F('M8 250C4 226 14 218 14 206L10 192L20 198H28L36 192L34 208C42 220 40 236 38 250Z', '#3d3340', '#777777', 3) + D('M18 208h.1M29 208h.1', 5, '#ffd84d', '#ffffff') + D('M38 244C52 246 50 228 46 224', 4.4), () => F('M14 250C4 236 6 222 16 218V210H34V218C44 222 46 236 36 250Z', '#c98a4e', '#ffffff', 3) + D('M12 232H40', 3), () => '', () => F('M176 250V236L160 238C156 226 168 222 176 226C178 214 188 214 188 222L194 226L188 230C188 240 184 246 176 246Z', '#c9d3e6', '#eeeeee', 3) + D('M184 222h.1', 4.6)][i % 5]();
  return s; }
/** Une amphore à livrer, haute de 200, son nombre sur la panse ; dessous, une ficelle vers sa case. */
function amphore(K, n, i) { const nb = K.nb, { F, Fq, D, C } = crayon(K, 4), f = i % 2 ? '#d98a4a' : '#e2a15c';
  return C(K.ov(6, 116, 44, 10, '#2d1b33', 'stroke="none" opacity=".18"')) + D('M0 118V146', 4) + D('M-24 -76C-62 -84 -66 -40 -44 -26M24 -76C62 -84 66 -40 44 -26', 11) + D('M-24 -76C-62 -84 -66 -40 -44 -26M24 -76C62 -84 66 -40 44 -26', 4.6, f, '#ffffff') + F('M-20 -92H20L18 -58C22 -44 58 -36 58 8C58 56 26 82 18 110H-18C-26 82 -58 56 -58 8C-58 -36 -22 -44 -18 -58Z', f) + C(K.p('M-46 -4C-46 -24 -34 -32 -26 -36', 'none', K.o(7, 'opacity=".6"', '#ffe6c2'))) + Fq(-25, -104, 50, 18, nb ? '#ffffff' : '#a85a2c', 6) + F('M-56 -14Q0 4 56 -14L58 8L54 36Q0 54 -54 36L-58 8Z', '#fffaf0', '#ffffff', 3.4) + K.t(0, 18, n, 50, { F: 'rubik', w: 700 }); }
/** Le mulet, de profil : longues oreilles, couronne de laurier, œil las, une paille au coin des lèvres ; ses paniers sont pleins. */
function mulet(K, x, y) { const nb = K.nb, E = K.encre, { F, Fr, Fq, D, C } = crayon(K, 4.2), P = '#9b8794', P2 = '#c9b8bd';
  let s = F('M40 -40C84 -30 100 10 128 30C170 44 230 40 260 40V200H30C36 150 -2 90 -6 40Z', P);
  // Le panier et ses amphores.
  s += F('M150 34L160 -8H176L186 34Z', '#d98a4a') + F('M200 34L208 -20H224L234 34Z', '#e2a15c') + F('M116 26H268V122C230 136 160 136 130 120Z', '#d3a35c') + D('M120 52H262M124 78H262M128 104H262M146 28V126M176 28V130M206 28V132M236 28V130', 3) + D('M118 30H266', 8, '#7a4a34', '#555555');
  // Les oreilles, la tête, le museau clair.
  s += F('M34 -118C40 -170 62 -208 82 -214C96 -190 88 -140 62 -100Z', P) + F('M14 -112C0 -160 2 -200 16 -222C40 -208 50 -160 42 -108Z', P) + F('M18 -124C10 -160 12 -186 18 -200C32 -184 36 -152 34 -124Z', nb ? '#dddddd' : '#e9b9b5', '#dddddd', 3);
  s += F('M60 -110C40 -130 4 -128 -14 -106C-38 -74 -60 -30 -92 6C-122 36 -126 78 -96 90C-70 100 -48 88 -34 68C-16 50 4 46 24 40C60 30 92 -10 96 -46C96 -76 80 -98 60 -110Z', P) + F('M-68 -20C-84 0 -100 14 -108 34C-122 66 -114 86 -96 90C-70 100 -48 88 -34 68C-24 40 -40 0 -68 -20Z', P2);
  s += K.ov(-96, 42, 6, 9, E, `stroke="none" transform="rotate(30 -96 42)"`) + D('M-102 72Q-78 78 -58 60', 4) + D('M-84 72C-104 88 -130 84 -150 98M-150 98l-14 -8M-150 98l-10 12', 4, '#c9973a', '#111111');
  // L'œil, las ; le toupet ; la couronne de laurier.
  s += K.ro(-14, -48, 18, '#ffffff', K.o(4)) + K.ro(-18, -43, 8, E, RIEN) + K.p('M-33 -50A19 19 0 0 1 5 -46Z', nb ? '#ffffff' : P, K.o(4)) + D('M-34 -76Q-18 -88 -2 -78', 4.4);
  s += suite(6, i => { const u = i / 5, X = -26 + 88 * u, Y = -92 - 34 * Math.sin(Math.PI * (.25 + u * .6)) + 8; return K.g(X, Y, F('M0 14C-14 4 -12 -12 0 -24C12 -12 14 4 0 14Z', '#4c8f4f', i % 2 ? '#dddddd' : '#ffffff', 3), .95, -48 + i * 22); }).join('');
  s += D('M-70 -22C-44 2 -26 36 -36 70M-36 26C-4 8 40 -30 62 -82', 7, '#7a2f6b', '#555555') + Fr(-36, 25, 9, '#f2b53d');
  return K.g(x, y, s, .92); }

// L'OMBRE DES SOLIDES — huit statues ; chacune a deux ombres, une au mur (la lampe est devant), une au sol (la lampe est au-dessus). Une ombre seule ne suffit jamais : le triangle est celle du cône, de la pyramide et du prisme ; il faut les DEUX.
// Les pièges : le cylindre et le prisme debout donnent les mêmes ombres que leurs jumeaux couchés, mais échangées. Qui confond mur et sol tombe sur A ou sur L.
// Unicité : verifier() projette chaque solide (les cotes qui servent à le dessiner), nomme ses deux ombres, et exige que les neuf couples, exemple compris, soient différents.
import { RIEN, boule, cav, cone, couche, crayon, cylindre, debout, disque, doux, forme, ombre, poly, pyramide, seul, signes, solide, tuyau, unique } from '../outils-6-18.mjs';
const SOLIDES = {
  T: { quoi: 'cône', V: [...disque(52, (a, b) => [a, 0, b]), [0, 122, 0]] },
  L: { quoi: 'prisme debout', S: debout([[-44, 76], [0, 0], [44, 76]], 118) },
  O: { quoi: 'cylindre couché', V: [0, 134].flatMap(z => disque(47, (a, b) => [a, b, z])) },
  E: { quoi: 'cube', S: debout([[-48, 0], [48, 0], [48, 96], [-48, 96]], 96) },
  R: { quoi: 'pyramide', S: pyramide([[-52, 0], [52, 0], [52, 104], [-52, 104]], 120) },
  A: { quoi: 'cylindre debout', V: [0, 124].flatMap(y => disque(43, (a, b) => [a, y, b])) },
  H: { quoi: 'prisme couché', S: couche([[-50, 0], [50, 0], [0, 88]], 142) },
  C: { quoi: 'boule', V: Array.from({ length: 19 }, (_, i) => (i - 9) * 10 * Math.PI / 180).flatMap(t => disque(55 * Math.cos(t), (a, b) => [a, 55 * Math.sin(t), b])) },
};
// Une boule en méridiens n'a pas 72 points au bord vus de face : on la complète par son grand cercle, face à nous.
SOLIDES.C.V.push(...disque(55, (a, b) => [a, b, 0])); SOLIDES.C.V = SOLIDES.C.V.filter(([a, b, z]) => Math.abs(z) < 1e-9 || Math.abs(b) < 1e-9);
const EXEMPLE = debout([[-32, 0], [32, 0], [32, 64], [-32, 64]], 108), RANGS = ['TLOE', 'RAHC'], pts = (s) => s.V || s.S.V, deux = (s) => ['mur', 'sol'].map(o => forme(ombre(pts(s), o))).join(' + ');
export default { nom: 'L’ombre des solides', reponse: 'TORCHE', dur: 1, maths: ['reconnaître un solide à ses ombres, de face et de dessus'], mecanisme: 'deux ombres, une seule statue', monde: 'la cave d’un musée, des niches de brique et un rat gardien', source: '6e, chapitre 18',
  police: 'rubik', polices: ['bungee'], C: { encre: '#321521', brique: '#b9573d', joint: '#a04531', creme: '#fff0cf', sable: '#f3d398', teal: '#2f8f8a', ocre: '#eda93b', dalle: '#5a2434', corr: '#c4123a' }, NB: { brique: '#ffffff', joint: '#c9c9c9', creme: '#ffffff', sable: '#ffffff', teal: '#ffffff', ocre: '#ffffff', dalle: '#ffffff' },
  consigne: 'Chaque statue a deux ombres : une au mur, une au sol. Sous chaque paire d’ombres, écris la lettre de sa statue.', pouce: 'Commence par l’ombre au sol : quelles statues sont rondes, vues d’en haut ?',
  verifier: () => { const L = Object.entries(SOLIDES).map(([l, s]) => [l, deux(s)]); unique([...L.map(q => q[1]), deux({ S: EXEMPLE })], 'couple d’ombres'); return ['triangle + disque', 'disque + rectangle', 'triangle + carré', 'disque + disque', 'triangle + rectangle', 'carré + carré'].map(q => seul(L, l => l[1] === q, q)[0]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, G = 'bungee', { A, F, Fr, Fv, Fq, Ar, T, D, O, C, oeil } = crayon(K, 4), noir = nb ? '#111' : '#4b2233';
    // Le mur de brique, le sol de dalles.
    let s = K.fond(c('brique')) + K.r(-30, -30, 1110, 1130, K.motif('brique', 120, 64, `<path d="M0 0H120M0 32H120M30 0V32M90 32V64M0 64H120" stroke="${c('joint')}" stroke-width="${nb ? 2 : 4}" fill="none"/>`), 0, RIEN) + C(K.r(-30, -30, 1110, 700, K.degrade('nuit', [[0, '#5a1f2c', .75], [.5, '#5a1f2c', .1], [1, '#5a1f2c', 0]]), 0, RIEN));
    s += A('M-40 1060H1090V1640H-40Z', c('dalle')) + D('M-40 1060H1090', 6) + C(K.p('M-40 1500H1090', 'none', K.o(4, 'opacity=".6"', '#7d3a4c')));
    // Le titre a lui aussi son ombre, portée vers le bas.
    s += [[104, 'L’ombre', 94, 'creme'], [192, 'des solides', 76, 'ocre']].map(([y, t, z, f]) => K.decor(K.suite(nb ? 5 : 12, i => K.t(66 + (12 - i) * 1.1, y + (12 - i) * 1.1, t, z, { F: G, a: 'start', f: nb ? '#111' : '#2a0f1b' })).join('')) + K.t(66, y, t, z, { F: G, a: 'start', f: nb ? '#fff' : c(f), halo: nb ? '#111' : '#2a0f1b', he: 7 })).join('');
    s += F(doux([[66, 244], [600, 244], [600, 522], [66, 522]], 18), c('creme'), '#ffffff', 5) + K.consigne(86, 252, 500, 264, { z: 42, w: 500, lh: 1.17, v: 'center' });
    // ── L'exemple : une statue pendue à un fil, deux lampes, deux ombres. ──
    s += rat(866, 256) + scene(628, 252, 356, 270) + [810, 922].map((x, i) => F(`M${x - 17} 262C${x - 24} 240 ${x - 14} 232 ${x} 232C${x + 14} 232 ${x + 24} 240 ${x + 17} 262Q${x + 9} 268 ${x + 6} 258Q${x} 268 ${x - 6} 258Q${x - 9} 268 ${x - 17} 262Z`, '#f0a69b', '#ffffff', 3.6)).join('');
    // ── Huit niches, huit statues. ──
    s += RANGS.map((R, r) => [...R].map((l, i) => niche(l, 163 + i * 241, 760 + r * 274)).join('')).join('');
    // ── Les ombres, puis les cases. ──
    const M = [...'TORCHE'], cx = (i) => 226 + i * 140, k = .75;
    s += K.t(66, 1150, 'mur', 40, { a: 'start', w: 700, f: nb ? '#111' : c('creme') }) + K.t(66, 1266, 'sol', 40, { a: 'start', w: 700, f: nb ? '#111' : c('creme') });
    s += M.map((l, i) => { const x = cx(i), P = pts(SOLIDES[l]), om = (ou, y) => { const Q = ombre(P, ou).map(q => [q[0] * k, -q[1] * k]), a = (j) => (Math.min(...Q.map(q => q[j])) + Math.max(...Q.map(q => q[j]))) / 2; return K.p(poly(Q.map(q => [q[0] - a(0) + x, q[1] - a(1) + y])), noir, RIEN); };
      return F(doux([[x - 63, 1090], [x + 63, 1090], [x + 63, 1332], [x - 63, 1332]], 12), c('creme'), '#ffffff', 4) + O(`M${x - 61} 1211H${x + 61}V1322Q${x + 61} 1330 ${x + 53} 1330H${x - 53}Q${x - 61} 1330 ${x - 61} 1322Z`, '#f3d398') + D(`M${x - 63} 1210H${x + 63}`, 4) + om('mur', 1150) + om('sol', 1271); }).join('');
    s += `<g class="cases">${M.map((l, i) => K.r(cx(i) - 56, 1352, 112, 112, '#fff', 8, K.o(5)) + K.corr(K.t(cx(i), 1410, l, 84, { w: 700, f: K.ROUGE }))).join('')}</g>`;
    return s + K.g(112, 1394, K.ro(0, 0, 44, c('ocre'), K.o(4)) + K.t(0, 2, K.n, 40, { w: 700 }) + signes(K, -31, 66, 31, (p) => F('M-10 10L0 -11L10 10Z', p ? c('ocre') : c('creme'), p ? '#111111' : '#ffffff', 3))) + K.pied({ z: 21, w: 500, f: nb ? '#111' : c('creme') });
    /** Le solide dessiné, le milieu de sa base (ou le dessous de la boule) en (x, y). */
    function solideDe(l, x, y) { const Z = SOLIDES[l], P = pts(Z), tons = [['#2f8f8a', '#5bb8ae', '#1d6a69'], ['#fdf6e6', '#ffffff', '#d8c7ae'], ['#eda93b', '#ffd07a', '#c27f1f'], ['#d9e3e0', '#ffffff', '#a9bab8']][{ T: 0, L: 1, O: 2, E: 0, R: 1, A: 0, H: 2, C: 3 }[l]], t = nb ? ['#ffffff', '#ffffff', '#dddddd'] : tons, o = { f: t[0], d: t[1], g: t[2], e: 4.4 }, m = (j) => Math.max(...P.map(p => p[j]));
      if (Z.quoi === 'cône') return cone(K, x, y - 14, m(0), m(1), o); if (Z.quoi === 'cylindre debout') return cylindre(K, x, y - 12, m(0), m(1), o); if (Z.quoi === 'boule') return boule(K, x, y - 55, 55, o); if (Z.quoi === 'cylindre couché') { const d = m(2) * .5 * Math.SQRT1_2; return tuyau(K, x - d / 2, y - 47, 47, d, -d, o); }
      const d = m(2) * .5 * Math.SQRT1_2; return solide(K, Z.S, cav(x - d / 2, y, 1), { e: 4.4, f: (n) => n[1] > .8 ? t[1] : n[0] > .2 ? t[2] : t[0] }); }
    function niche(l, x, y) { const M = [...'TORCHE'], w = 104; let g = F(`M${x - w} ${y + 14}V${y - 132}A${w} 96 0 0 1 ${x + w} ${y - 132}V${y + 14}Z`, '#e8c07d', '#ffffff', 5) + O(`M${x - w + 14} ${y + 12}V${y - 128}A${w - 14} 84 0 0 1 ${x + w - 14} ${y - 128}V${y + 12}Z`, '#fff0cf') + C(K.p(`M${x} ${y - 226}L${x - 74} ${y - 52}H${x + 74}Z`, '#ffffff', 'opacity=".55"'));
      g += solideDe(l, x, y - 60) + F(`M${x - 84} ${y - 58}H${x + 84}V${y - 40}H${x - 84}Z`, c('sable'), '#ffffff', 4) + F(`M${x - 70} ${y - 40}H${x + 70}V${y + 16}H${x - 70}Z`, c('sable'), '#ffffff', 4) + F(`M${x - 112} ${y + 14}H${x + 112}V${y + 28}H${x - 112}Z`, c('sable'), '#ffffff', 4) + K.ro(x, y - 12, 31, '#fff', K.o(4)) + K.t(x, y - 10, l, 46, { w: 700 });
      return g + (M.includes(l) ? K.corr(K.ro(x, y - 12, 34, 'none', K.o(7, '', K.ROUGE)) + K.t(x + 58, y - 12, M.indexOf(l) + 1, 40, { w: 700, f: K.ROUGE, halo: '#fff', he: 8 })) : ''); }
    /** L'exemple : la statue, une lampe devant, une lampe au-dessus ; à côté, ses deux ombres à plat, exactement comme dans les paires du bas. */
    function scene(x, y, w, h) { const X = x + 92, Y = y + 206, P = cav(X, Y, 1), t = nb ? ['#ffffff', '#ffffff', '#dddddd'] : ['#e4664a', '#ff9a76', '#b83f2c'];
      let g = F(doux([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], 14), '#ffe9b8', '#ffffff', 5) + O(`M${x + 3} ${y + 200}H${x + w - 3}V${y + h - 14}Q${x + w - 3} ${y + h - 3} ${x + w - 14} ${y + h - 3}H${x + 14}Q${x + 3} ${y + h - 3} ${x + 3} ${y + h - 14}Z`, '#e8b36c');
      // La lampe du haut éclaire la statue sans y toucher ; celle de devant est posée au sol.
      g += O(`M${x + 86} ${y + 40}H${x + 122}L${x + 152} ${y + 96}H${x + 56}Z`, '#ffffff', 'opacity=".6"') + O(`M${x + 56} ${y + 240}L${x + 34} ${y + 218}L${X - 32} ${y + 98}L${X + 32} ${Y}Z`, '#ffffff', 'opacity=".55"');
      g += D(`M${x + 104} ${y + 3}V${y + 12}`, 4) + F(`M${x + 93} ${y + 12}H${x + 115}L${x + 129} ${y + 38}H${x + 79}Z`, c('teal'), '#dddddd', 4) + K.g(x + 33, y + 238, F('M-22 -14H6L22 -26V26L6 14H-22Z', c('teal'), '#dddddd', 4), .84, -45);
      g += K.g(0, 0, solide(K, EXEMPLE, P, { e: 4, cache: false, f: (n) => n[1] > .8 ? t[1] : n[0] > .2 ? t[2] : t[0] }));
      const cx = x + 298, k = .75, om = (ou, v) => { const Q = ombre(EXEMPLE.V, ou).map(q => [q[0] * k, -q[1] * k]), a = (j) => (Math.min(...Q.map(q => q[j])) + Math.max(...Q.map(q => q[j]))) / 2; return K.p(poly(Q.map(q => [q[0] - a(0) + cx, q[1] - a(1) + v])), noir, RIEN); };
      g += F(doux([[cx - 48, y + 14], [cx + 48, y + 14], [cx + 48, y + h - 14], [cx - 48, y + h - 14]], 12), '#fff7e2', '#ffffff', 4) + O(`M${cx - 46} ${y + h / 2 + 2}H${cx + 46}V${y + h - 24}Q${cx + 46} ${y + h - 16} ${cx + 38} ${y + h - 16}H${cx - 38}Q${cx - 46} ${y + h - 16} ${cx - 46} ${y + h - 24}Z`, '#f3d398') + D(`M${cx - 48} ${y + h / 2}H${cx + 48}`, 4) + om('mur', y + h / 2 - 60) + om('sol', y + h / 2 + 60);
      return g + K.t(cx - 58, y + h / 2 - 60, 'mur', 36, { w: 700, a: 'end' }) + K.t(cx - 58, y + h / 2 + 60, 'sol', 36, { w: 700, a: 'end' }); }
    function rat(x, y) { const P = '#cbb6ad', R = '#f0a69b'; let g = '';
      g += T('M96 2C132 -20 128 -70 100 -84C80 -92 74 -66 92 -62', 9, R, '#ffffff', 3.4);
      g += F('M-78 4C-84 -50 -52 -84 0 -84C52 -84 82 -50 78 4Z', c('teal'), '#ffffff', 4.4) + F('M-26 -82L2 -30L30 -82Z', '#fff6e4', '#ffffff', 3.6) + F('M-6 -66L2 -28L12 -66Z', c('ocre'), '#ffffff', 3) + [-12, 0].map(v => Fr(38, v - 12, 5, c('ocre'), '#ffffff', 2.6)).join('');
      g += Fr(-58, -160, 32, P, '#ffffff', 4.4) + Ar(-56, -157, 18, R) + Fr(62, -166, 32, P, '#ffffff', 4.4) + Ar(60, -163, 18, R);
      g += F('M-54 -128C-58 -176 -24 -196 8 -194C44 -192 64 -164 58 -126C54 -96 32 -78 4 -76C-20 -74 -42 -78 -66 -88C-88 -96 -92 -108 -78 -114C-68 -118 -56 -118 -54 -128Z', P, '#ffffff', 4.4);
      g += F('M-71 -96L-69 -74H-61V-92ZM-61 -92V-74H-52L-51 -88Z', '#ffffff', '#ffffff', 3) + D('M-78 -95Q-46 -80 -18 -90', 3.4) + Fv(-82, -106, 11, 9, '#e8776f', '#dddddd', 3.6) + D('M-44 -104L-108 -84M-42 -98L-98 -66M-30 -104L-6 -92', 2.4) + oeil(-28, -134, 14, -.6, .3) + oeil(16, -136, 15, -.6, .3);
      g += F('M-50 -166C-56 -204 -32 -222 8 -224C48 -224 66 -204 60 -168Q4 -190 -50 -166Z', '#2b4a63', '#ffffff', 4.4) + F('M-52 -164Q4 -190 62 -166L58 -152Q4 -176 -50 -150Z', c('ocre'), '#dddddd', 3.6) + F('M-50 -152Q-10 -172 30 -164Q-8 -150 -58 -138Q-64 -146 -50 -152Z', '#23344a', '#dddddd', 3.6) + F('M-10 -210l5 9l10 1l-7 7l2 10l-10 -5l-9 5l2 -10l-8 -7l10 -1Z', c('ocre'), '#ffffff', 2.6);
      return K.g(x, y, g, .98); }
  },
  etapes: ['Je lis les deux ombres ensemble. Triangle au mur : si le sol montre un disque, c’est le cône T ; un carré, la pyramide R ; un rectangle, le prisme couché H.', 'Disque au mur : avec un rectangle au sol, c’est le cylindre couché O ; avec un disque, la boule C. Deux carrés : le cube E.', 'Le gardien a eu peur de sa propre ombre : il a lâché sa TORCHE.'] };

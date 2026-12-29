// LES TABLEAUX TROUÉS — trois bons de commande, trois tableaux de proportionnalité où l'ogre a croqué sept nombres. On les calcule ; ils flottent dans son ventre, chacun avec sa lettre.
// Les pièges, tous dans le ventre : ajouter au lieu de multiplier (2 → 8, donc 5 → « 11 » ; 3 → 7, donc 6 → « 10 »). Deux coefficients ne sont pas entiers (7 pour 3 ; 5 pour 2) : on passe alors d'une colonne à l'autre.
// Unicité : verifier() refait chaque trou à partir des colonnes PLEINES du tableau dessiné (qui doivent être d'accord entre elles) et exige un seul morceau. Les 128 mélanges avec les lettres-pièges, passés au dictionnaire : seul GLOUTON en sort.
import { nb as dit } from '../maths.mjs'; import { RIEN, boules, doux, lettreDe, oeil, pinceau, unique } from '../outils-5-17.mjs';
// [ce qu'on compte, ce qu'ils mangent, les colonnes] ; un nombre négatif est le rang d'un trou.
const BONS = [['ogres', 'gigots', [[2, 8], [5, -1], [-2, 28], [8, 32]]], ['ogres', 'tartes', [[3, 7], [6, -3], [9, 21], [-4, 35]]], ['ogres', 'louches', [[2, 5], [10, -5], [-6, 30], [-7, 45]]]];
const VENTRE = [[7, 'L'], [31, 'S'], [14, 'O'], [22, 'I'], [12, 'O'], [25, 'T'], [10, 'E'], [20, 'G'], [13, 'R'], [18, 'N'], [11, 'A'], [15, 'U']];
const trous = () => BONS.flatMap(([, , C]) => { const P = C.filter(([a, b]) => a > 0 && b > 0), [a0, b0] = P[0]; if (P.some(([a, b]) => a * b0 !== b * a0)) throw new Error('les colonnes pleines ne sont pas d’accord'); return C.flatMap(([a, b]) => a < 0 ? [[-a, b * a0 / b0]] : b < 0 ? [[-b, a * b0 / a0]] : []); }).sort((x, y) => x[0] - y[0]).map(t => t[1]);
export default { nom: 'Les tableaux troués', reponse: 'GLOUTON', dur: 2, maths: ['compléter un tableau de proportionnalité'], mecanisme: 'les nombres croqués sont dans le ventre', monde: 'la cantine des ogres, carrelage jaune, bons de commande croqués', source: '5e, chapitre 17',
  police: 'fredoka', polices: ['bagel-fat-one'], C: { encre: '#2d2413', mur: '#f6c63f', bon: '#fffbee', ogre: '#7db356', rouge: '#dd4b3a', ventre: '#e9f4d3', corr: '#b3122f' }, NB: { mur: '#ffffff', bon: '#ffffff', ogre: '#ffffff', rouge: '#dcdcdc', ventre: '#ffffff' },
  consigne: 'L’ogre a croqué sept nombres dans ces tableaux de proportionnalité. Calcule-les, retrouve-les dans son ventre, et écris leurs lettres.', pouce: 'Avec 10 ogres au lieu de 2, il faut multiplier les louches… par combien ?',
  verifier: () => { unique(VENTRE.map(v => v[0]), 'nombre du ventre'); return unique(trous(), 'trou').map(v => lettreDe(VENTRE, v, 'morceau')).join(''); },
  marque: (K, i) => K.ro(0, 0, 23, K.nb ? '#111' : '#2d2413', RIEN) + K.t(0, 1, i + 1, 37, { w: 700, f: '#fff' }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, o = K.o, P = pinceau(K, 4.4), { F, R, V, Q, T, L, D } = P, BF = 'bagel-fat-one', VR = trous();
    // Le carrelage de la cantine, le sol.
    let s = K.fond(c('mur')) + K.suite(20, j => K.li(-30, 10 + j * 74, 1080, 10 + j * 74, 2.6, '').replace(E, nb ? '#d8d8d8' : '#e0a91c')).join('') + K.suite(20, j => K.suite(9, i => K.p(`M${-20 + i * 148 + (j % 2) * 74} ${10 + j * 74}v74`, 'none', o(2.6, '', nb ? '#d8d8d8' : '#e0a91c'))).join('')).join('');
    s += D(K.suite(26, i => K.r([14, 310, 606, 902, 162, 458, 754][i % 7] + (i % 3) * 0, 22 + ((i * 5) % 17) * 74, 40, 7, '#ffe48f', 4, RIEN)).join('')) + Q(-30, 1286, 1110, 240, '#dd4b3a', 0, '#fff') + D(K.suite(14, i => K.r(-30 + i * 160 + 0, 1291, 80, 206, '#c93c2c', 0, RIEN)).join(''));
    // Le titre croqué ; le numéro dans une assiette ; trois gigots.
    const tit = (x, y, t, z) => K.t(x, y, t, z, { F: BF, a: 'start', f: nb ? '#111' : '#dd4b3a', q: `stroke="${nb ? '#fff' : '#fffbee'}" stroke-width="14" stroke-linejoin="round" paint-order="stroke"` });
    s += tit(70, 116, 'Les tableaux', 100) + tit(70, 214, 'troués', 100);
    const croc = (x, y, k, a = 0) => K.g(x, y, K.p(boules([[-26, 4, 15], [-4, -4, 17], [18, 2, 15], [36, 12, 13]]), nb ? '#fff' : '#f6c63f', RIEN), k, a); s += croc(300, 74, .8, 176) + croc(118, 258, .8, 8) + croc(570, 162, .74, -20) + croc(366, 178, .66, 60);
    s += R(904, 122, 74, '#fffbee') + K.ro(904, 122, 56, nb ? '#fff' : '#fff', o(3)) + K.t(904, 125, K.n, 58, { F: BF });
    const gigot = (x, y, p) => K.g(x, y, F('M16 10L36 30M36 30', 'none', 'none') + K.p('M12 8L34 30', 'none', o(17)) + K.p('M12 8L32 28', 'none', o(8.5, '', nb ? '#fff' : '#fffbee')) + K.ro(38, 26, 8, nb ? '#fff' : '#fffbee', o(3.6)) + K.ro(30, 35, 8, nb ? '#fff' : '#fffbee', o(3.6)) + K.p('M18 12L30 24', 'none', o(8, '', nb ? '#fff' : '#fffbee')) + K.p('M-24 -8C-24 -30 6 -34 18 -16C28 0 22 18 6 20C-12 22 -24 8 -24 -8Z', p ? nb ? '#111' : '#b3602c' : nb ? '#fff' : '#fffbee', o(4)), 1);
    s += K.points(500, 206, { pas: 86, signe: gigot });
    s += K.consigne(68, 262, 916, 148, { z: 42, lh: 1.13, w: 500, v: 'center' });
    // L'ogre, derrière la pile de bons, son ventre vu aux rayons X.
    const X = 785, Y = 1000; s += K.g(X, Y, ogre(K, P));
    s += VENTRE.map(([v, l], i) => { const x = X - 134 + (i % 3) * 134 + [0, 6, -4, 4][Math.floor(i / 3)], y = Y - 118 + Math.floor(i / 3) * 84 + [6, -4, 5][i % 3], a = [-4, 3, -2, 5, -3, 2, 4, -5, 3, -2, 4, -3][i]; const p = doux([[-58, -22], [-44, -35], [-16, -33], [12, -36], [44, -34], [59, -20], [57, 4], [60, 24], [40, 35], [6, 33], [-26, 36], [-54, 26], [-60, 4]], 11);
      return K.g(x, y, K.p(p, nb ? '#fff' : '#fffbee', o(3.6)) + K.t(-27, 1, dit(v), 42, { w: 600 }) + K.ro(28, 0, 25, '#fff', o(2.6)) + K.t(28, 1, l, 39, { w: 700 }) + (VR.includes(v) ? K.corr(K.p(p, 'none', o(8, '', K.ROUGE))) : ''), 1, a); }).join('');
    // Les trois bons : une ligne pour les ogres, une pour ce qu'ils mangent.
    s += BONS.map(([a, b, C], i) => { const x = 44, y = 424 + i * 288, w = 506, l0 = 158, u = 84, h = 84, t = [-1, .8, -.7][i], hy = 44;
      const g = [], bas = [], n = 14; for (let k = 0; k <= n; k++) { g.push(`${n1(k * w / n)} ${k % 2 ? 4 : 0}`); } const forme = `M0 8Q0 0 8 0H${w - 8}Q${w} 0 ${w} 8V${h * 2 + 2 * hy}` + K.suite(22, k => `L${n1(w - (k + 1) * w / 22)} ${h * 2 + 2 * hy + (k % 2 ? 0 : 10)}`).join('') + 'Z';
      let d = K.avec(K.fx.ombre(4, 7, 4, .35), K.p(forme, c('bon'), o(4.4))) + K.r(12, hy, w - 24, h * 2, nb ? '#fff' : '#fff', 0, o(4)) + D(K.r(14, hy + 2, l0 - 14, h - 2, '#ffe48f', 0, RIEN) + K.r(14, hy + h, l0 - 14, h - 2, '#ffe48f', 0, RIEN)) + K.li(12, hy + h, w - 12, hy + h, 4) + K.suite(4, k => K.li(l0 + k * u, hy, l0 + k * u, hy + 2 * h, k ? 3 : 4)).join('');
      d += K.t(l0 / 2 + 6, hy + h / 2 + 1, a, 37, { w: 600 }) + K.t(l0 / 2 + 6, hy + h * 1.5 + 1, b, 37, { w: 600 });
      C.forEach((col, k) => col.forEach((v, r) => { const cx = l0 + (k + .5) * u, cy = hy + (r + .5) * h; if (v > 0) { d += K.t(cx, cy + 1, dit(v), 47, { w: 600 }); return; }
        // Le trou : des dents dans le papier, du blanc pour écrire, et son rang au bord du bon.
        const q = r ? 1 : -1, B = []; for (let m = 0; m < 5; m++) B.push(`a8.6 8.6 0 0 ${q > 0 ? 1 : 0} 16.8 0`); const Y0 = cy - q * 0; d += K.r(cx - 42, cy - 42, 84, 84, nb ? '#e4e4e4' : '#ffe48f', 0, o(3)) + K.p(`M${n1(cx - 42)} ${n1(cy + q * 42)}V${n1(cy - q * 30)}` + B.join('') + `V${n1(cy + q * 42)}Z`, nb ? '#fff' : '#ffffff', o(4.4));
        d += K.ro(cx, cy + q * 63, 21.5, nb ? '#111' : '#dd4b3a', RIEN) + K.t(cx, cy + q * 63 + 1, -v, 36, { w: 700, f: '#fff' }) + K.corr(K.t(cx, cy + 3, dit(VR[-v - 1]), 45, { w: 600, f: K.ROUGE })); }));
      return K.g(x, y, d, 1, t); }).join('');
    s += K.r(-30, 1494, 1110, 120, nb ? '#fff' : '#2d2413', 0, RIEN) + (nb ? K.li(-30, 1494, 1080, 1494, 3) : '');
    return s + K.cases(1372, { cote: 102, jeu: 26, z: 76, F: BF, marque: 30, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 20, o(5)) }) + K.pied({ z: 20, w: 500, f: nb ? '#111' : '#fffbee' }); },
  etapes: ['Tableau 1 : 2 ogres, 8 gigots ; chacun en mange 4. Donc 5 × 4 = 20 (G) et 28 : 4 = 7 (L).', 'Tableau 2 : 6 ogres, c’est 2 fois 3 ogres : 2 × 7 = 14 (O). 35, c’est 5 fois 7, donc 5 × 3 = 15 (U).', 'Tableau 3 : 10 ogres, 5 fois plus : 25 (T). 30, c’est 6 fois 5, donc 6 × 2 = 12 (O). 45, c’est 9 fois 5, donc 9 × 2 = 18 (N).', 'Il a croqué les nombres. Et le papier avec.'] };
/** Un ogre de face : (0, 0) est le centre de son ventre. */
function ogre(K, { F, R, V, Q, T, L, D }) { const nb = K.nb, o = K.o, E = K.encre, P = '#7db356', P2 = '#659a41'; let s = '';
  s += F('M-150 190L-140 286H-30L-26 210ZM150 190L140 286H30L26 210Z', '#4a6ea8', '#e4e4e4') + F('M-172 300C-176 268 -120 262 -84 268C-46 266 -26 280 -28 300ZM172 300C176 268 120 262 84 268C46 266 26 280 28 300Z', '#5b3320', '#cfcfcf');
  // Les bras : l'un brandit la fourchette, l'autre se tient la joue.
  s += T('M-176 -110C-240 -140 -252 -220 -214 -280', 52, P, '#fff', 4.4) + F('M-222 -300L-226 -430M-222 -300', 'none', 'none') + T('M-214 -262V-420', 11, '#c9d1d8', '#fff', 4) + K.p('M-240 -500V-446Q-240 -420 -214 -420Q-188 -420 -188 -446V-500M-214 -500V-420', 'none', o(17)) + K.p('M-240 -500V-446Q-240 -420 -214 -420Q-188 -420 -188 -446V-500M-214 -500V-420', 'none', o(8.5, '', nb ? '#fff' : '#c9d1d8')) + F('M-246 -292C-248 -318 -186 -318 -184 -292C-182 -262 -248 -262 -246 -292Z', P, '#fff') + L('M-244 -296H-222M-244 -282H-222', 4);
  s += T('M176 -110C246 -100 262 -190 196 -262', 52, P, '#fff', 4.4);
  // Le corps, la salopette, et le grand rond du ventre.
  s += F('M-128 -210C-236 -150 -262 -20 -238 90C-214 200 -110 232 0 232C110 232 214 200 238 90C262 -20 236 -150 128 -210Z', '#4a6ea8', '#e4e4e4') + F('M-128 -210C-170 -186 -200 -150 -218 -108H218C200 -150 170 -186 128 -210Z', P, '#fff') + T('M-150 -196L-176 -96M150 -196L176 -96', 26, '#4a6ea8', '#e4e4e4', 4.4);
  s += K.ov(0, 0, 222, 206, nb ? '#fff' : '#e9f4d3', o(5.4)) + K.ov(0, 0, 212, 196, 'none', o(3, 'stroke-dasharray="3 13"', nb ? '#999' : P2));
  // La tête.
  s += F('M-118 -350C-176 -384 -186 -330 -164 -306C-150 -290 -130 -298 -114 -312ZM118 -350C176 -384 186 -330 164 -306C150 -290 130 -298 114 -312Z', P2, '#eee') + F('M-124 -300C-138 -400 -92 -458 0 -458C92 -458 138 -400 124 -300C146 -216 82 -178 0 -178C-82 -178 -146 -216 -124 -300Z', P, '#fff');
  s += F('M-30 -452C-52 -490 -34 -500 -22 -484C-24 -520 4 -520 6 -488C18 -512 38 -500 28 -454Q0 -462 -30 -452Z', '#3b2a1a', '#bbb');
  s += F('M-92 -372C-70 -396 -34 -392 -14 -378L-18 -362C-40 -374 -64 -374 -86 -356ZM92 -372C70 -396 34 -392 14 -378L18 -362C40 -374 64 -374 86 -356Z', '#3b2a1a', '#777', 3.4) + oeil(K, -46, -342, 21, .5, .6, { e: 4 }) + oeil(K, 46, -342, 21, -.5, .6, { e: 4 });
  s += F('M-22 -322C-46 -296 -34 -274 0 -274C34 -274 46 -296 22 -322Z', P2, '#eee') + L('M-14 -286q5 -8 10 0M4 -286q5 -8 10 0', 4) + D(V(-92, -290, 20, 14, '#e8926a', '#fff', 0) + V(92, -290, 20, 14, '#e8926a', '#fff', 0));
  s += F('M-84 -258Q0 -236 84 -258Q78 -200 0 -196Q-78 -200 -84 -258Z', '#5a1b1f', '#777') + F('M-56 -251L-46 -224L-32 -247ZM56 -251L46 -224L32 -247Z', '#fffbee', '#fff', 3.4) + F('M-30 -201Q0 -226 30 -201Q0 -194 -30 -201Z', '#e2736a', '#ddd', 3) + F('M-8 -244H12V-228H-8Z', '#fffbee', '#fff', 3);
  s += F('M-112 -214Q0 -150 112 -214L132 -188Q70 -150 40 -140L46 -118L0 -132L-46 -118L-40 -140Q-70 -150 -132 -188Z', '#fffbee', '#fff') + K.p('M-112 -214Q0 -150 112 -214L132 -188Q70 -150 40 -140L46 -118L0 -132L-46 -118L-40 -140Q-70 -150 -132 -188Z', nb ? K.motif('serv', 26, 26, '<path d="M0 6H26M6 0V26" stroke="#bbb" stroke-width="4"/>') : K.motif('serv', 26, 26, '<path d="M0 6H26M6 0V26" stroke="#dd4b3a" stroke-width="10" opacity=".6"/>', 12), o(4.4));
  s += F('M176 -292C170 -318 224 -326 226 -296C228 -262 180 -256 176 -292Z', P, '#fff') + L('M186 -304Q196 -298 200 -286', 3.6);
  return s; }

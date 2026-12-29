// LES PLANCHES — six piles : la grande planche du dessus, et dessous les morceaux qui font juste la même longueur. C'est le schéma en barres : x + x + x = 24, x + 9 = 15. La longueur x se lit sur la règle, et la règle porte une lettre à chaque graduation.
// Les pièges : ajouter (15 + 9 = 24) ou retrancher 3 au lieu de diviser (24 − 3 = 21) fait sortir de la règle ; oublier un morceau (23 − 7 = 16 ; 16 − 6 = 10) tombe sur une lettre qui ne va pas. La règle n'écrit qu'un nombre sur cinq : il faut la lire.
// Unicité : verifier() écrit l'équation de chaque pile avec les morceaux DESSINÉS, la résout, et exige une seule lettre à cette graduation. Les morceaux sont tracés à leur proportion, mais chaque pile a son échelle : rien ne se mesure.
import { RIEN, casesA, ex, pinceau, seule, suite } from '../outils-5-08.mjs';
const PILES = [{ t: 24, m: ['x', 'x', 'x'] }, { t: 15, m: ['x', 9] }, { t: 23, m: [7, 'x', 5] }, { t: 20, m: [7, 'x'] }, { t: 45, m: ['x', 'x', 'x', 'x', 'x'] }, { t: 16, m: ['x', 'x', 6] }];
const REGLE = 'TSNIUORCALPDEMINTRSV', solution = (p) => seule(`${p.m.join(' + ')} = ${p.t}`);
export default { nom: 'Les planches', reponse: 'COPEAU', dur: 2, maths: ['schéma en barres et équation', 'lire une graduation'], mecanisme: 'le morceau x, lu sur la règle', monde: 'un chantier naval au soleil, planches qui sèchent et vieux charpentier de marine', source: '5e, chapitre 8',
  police: 'dm-sans', polices: ['stardos-stencil'], C: { encre: '#22283f', ciel: '#ffe9bd', bois: '#e8a254', bois2: '#c5763a', clair: '#ffe3a6', rouge: '#d8472f', creme: '#fffaec', marine: '#2d4a78', corr: '#0a7f6b' },
  NB: { ciel: '#ffffff', bois: '#ffffff', bois2: '#dcdcdc', clair: '#ffffff', rouge: '#ffffff', creme: '#ffffff', marine: '#cfcfcf' },
  consigne: 'Les deux rangées d’une pile ont la même longueur. Trouve <i>x</i>, puis écris la lettre placée <span style="white-space:nowrap">au-dessus</span> de ce nombre sur la règle.',
  pouce: 'Pile 2 : de la grande planche, retire le morceau que tu connais. Que reste-t-il ?',
  verifier: () => PILES.map(p => { const n = solution(p); if (!Number.isInteger(n) || n < 1 || n > REGLE.length) throw new Error('hors de la règle : ' + n); return REGLE[n - 1]; }).join(''),
  feuille(K) { const { nb, c, n1 } = K, E = K.encre, P = pinceau(K, 4.2), T = 'stardos-stencil';
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#ffd27d'], [.3, '#ffe9bd'], [1, '#ffeecb']]));
    // ── Au loin : le soleil, la mer.
    s += P.C(K.ro(560, 120, 150, '#fff3cf', `${RIEN} opacity=".8"`)) + P.A('M-40 346H1090V404H-40Z', '#8fc7c9', '#ffffff') + P.C(K.p('M-40 366H1090M40 384H300M600 386H980', 'none', K.o(3, 'opacity=".7"', '#d7f0ea')));
    s += K.g(858, 384, marin(K, P));
    // ── La cour : le sable du chantier, des copeaux qu'on ne nomme pas.
    s += P.F('M-40 398Q500 384 1090 398V1640H-40Z', '#f6cf8b', '#ffffff', 4.5) + P.C(K.p('M-40 690Q300 660 620 690T1090 684V880Q760 910 420 880T-40 890Z', '#f0c178', `${RIEN} opacity=".7"`));
    // ── Les six piles.
    const X = [66, 554], Y = [426, 610, 794], L = 430;
    s += PILES.map((p, i) => { const x0 = X[i % 2], y0 = Y[Math.floor(i / 2)], u = L / p.t, n = solution(p); let x = x0, g = '';
      // Les deux tréteaux, la grande planche.
      g += [x0 + 60, x0 + L - 60].map(X => P.D(`M${X - 12} ${y0 + 106}L${X - 30} ${y0 + 158}M${X + 12} ${y0 + 106}L${X + 30} ${y0 + 158}`, 9, E) + P.D(`M${X - 12} ${y0 + 106}L${X - 30} ${y0 + 158}M${X + 12} ${y0 + 106}L${X + 30} ${y0 + 158}`, 4, c('bois2'), '#ffffff')).join('');
      g += P.Fq(x0, y0, L, 54, '#d68c4c', 3, '#d9d9d9', 4.2) + P.C(K.p(`M${x0 + 70} ${y0 + 12}H${x0 + 170}M${x0 + 250} ${y0 + 38}h90M${x0 + 300} ${y0 + 12}h80`, 'none', K.o(3, 'opacity=".5"', '#8d4b20'))) + P.Fq(x0 + L / 2 - 42, y0, 84, 54, c('creme'), 0, '#ffffff', 4.2) + K.t(x0 + L / 2, y0 + 28, p.t, 41, { w: 700 });
      p.m.forEach((q, k) => { const w = (q === 'x' ? n : q) * u, inc = q === 'x'; g += P.Fq(x, y0 + 54, w, 56, inc ? c('clair') : c('bois'), 3, inc ? '#ffffff' : '#ececec', 4.2) + P.C(K.p(`M${n1(x + 12)} ${y0 + 65}h${n1(w * .4)}M${n1(x + w * .5)} ${y0 + 98}h${n1(w * .34)}`, 'none', K.o(3, 'opacity=".5"', inc ? '#dfae55' : '#a8642c'))) + ex(K, x + w / 2, y0 + 83, q, inc ? 50 : 42, { w: 700 }); x += w; });
      g += P.Fr(x0 + 12, y0 + 2, 26, '#ffffff', '#ffffff', 4.2) + K.t(x0 + 12, y0 + 3, i + 1, 38, { w: 800 });
      return g + ex(K, x0 + 124, y0 + 140, 'x =', 42, { w: 700, a: 'start' }) + K.p(`M${x0 + 200} ${y0 + 154}h120`, 'none', K.o(4, 'stroke-dasharray="3 10"')) + K.corr(K.t(x0 + 256, y0 + 134, n, 46, { w: 800, f: K.ROUGE })); }).join('');
    // ── La règle du chantier : un trait à chaque unité, un nombre sur cinq, une lettre au bout de chaque trait.
    const g0 = 78, pas = 44, yr = 1064, bon = PILES.map(solution);
    s += P.C(K.p(`M26 ${yr + 8}H1034V${yr + 98}H26Z`, '#22283f', `${RIEN} opacity=".16"`)) + P.Fq(18, yr, 1014, 86, '#ffc93c', 8, '#ffffff', 4.5) + P.C(K.p(`M24 ${yr + 78}H1026`, 'none', K.o(7, '', '#e5a21b')));
    s += suite(21, i => { const x = g0 + i * pas, g = i % 5 === 0; return K.li(x, yr, x, yr + (g ? 34 : 22), g ? 6 : 4) + (g ? K.t(x, yr + 58, i, 40, { w: 800 }) : '') + (i ? K.li(x, yr - 10, x, yr, 4) + K.r(x - 22, yr - 62, 44, 54, '#ffffff', 0, K.o(3.4)) + K.t(x, yr - 34, REGLE[i - 1], 38, { w: 700 }) + (bon.includes(i) ? K.corr(K.r(x - 22, yr - 62, 44, 54, 'none', 0, K.o(8, '', K.ROUGE)) + K.t(x, yr - 88, bon.indexOf(i) + 1, 36, { w: 800, f: K.ROUGE })) : '') : ''); }).join('');
    // ── La coque en chantier : elle porte les cases.
    s += P.F('M-40 1200Q120 1186 300 1192H1090V1640H-40Z', c('rouge'), '#ffffff', 5) + K.p('M-40 1250Q200 1236 1090 1244M-40 1312H1090M-40 1384H1090M-40 1452H1090', 'none', K.o(3.4, nb ? '' : 'opacity=".45"', nb ? '#bbb' : '#7d1d12')) + P.F('M-40 1172Q200 1160 1090 1166V1200Q200 1192 -40 1206Z', c('marine'), '#dddddd', 4.5) + P.C(K.p(suite(26, i => `M${10 + i * 42} 1222v.1M${26 + i * 42} 1282v.1M${10 + i * 42} 1348v.1M${26 + i * 42} 1420v.1`).join(''), 'none', K.o(7, 'opacity=".5"', '#7d1d12'))) + P.F('M-40 1490H1090V1640H-40Z', c('marine'), '#ffffff', 4.5);
    const pos = suite(6, i => [98 + i * 150, 1286]);
    s += pos.map(([x, y]) => P.Fq(x - 14, y - 14, 134, 134, c('bois'), 14, '#eeeeee', 4.2)).join('') + casesA(K, pos, { cote: 106, rx: 8, z: 80, e: 4.5 }) + pos.map(([x, y], i) => K.ro(x + 2, y - 2, 26, '#ffffff', K.o(4.2)) + K.t(x + 2, y - 1, i + 1, 38, { w: 800 })).join('');
    // ── Le titre au pochoir ; la consigne sur un panneau.
    s += K.t(66, 118, 'LES', 66, { F: T, w: 700, a: 'start', f: nb ? '#111' : c('rouge') }) + K.t(200, 114, 'PLANCHES', 104, { F: T, w: 700, a: 'start', f: nb ? '#111' : c('rouge'), ls: -4 });
    s += P.F('M52 164L722 158L728 376L60 384Z', c('creme'), '#ffffff', 4.5) + [[67, 178], [709, 172], [74, 370], [714, 363]].map(([x, y]) => K.ro(x, y, 5, E, RIEN)).join('') + K.consigne(86, 160, 614, 220, { z: 42, w: 600, lh: 1.02, a: 'center', v: 'center', ls: -1, css: 'text-wrap:balance' });
    return s + K.pied({ z: 20, w: 600, f: nb ? '#111' : '#fffaec' }); },
  etapes: ['Pile 1 : x + x + x = 24, donc 3 × x = 24 et x = 24 : 3 = 8. Pile 5 : x = 45 : 5 = 9.', 'Pile 2 : x + 9 = 15, donc x = 15 − 9 = 6. Pile 3 : 23 − 7 − 5 = 11. Pile 4 : 20 − 7 = 13.', 'Pile 6 : 16 − 6 = 10, donc 2x = 10 et x = 5.', 'Sur la règle : 8, 6, 11, 13, 9, 5. Il tombe du rabot : un COPEAU.'] };

/** Le vieux charpentier de marine : casquette, barbe, marinière, une planche sur l'épaule. (0, 0) : le bas du buste. */
function marin(K, P) { const nb = K.nb, peau = '#f0b48a', B = '#f4f1e6'; return P.F('M-196 -92L148 -190L156 -160L-188 -62Z', '#e8a254', '#ffffff') + P.C(K.p('M-160 -92L60 -154M-60 -100L120 -152', 'none', K.o(3, 'opacity=".5"', '#a8642c')))
  + P.F('M-110 40C-112 -40 -80 -74 -30 -80H40C96 -72 116 -30 112 40Z', '#ffffff') + P.D('M-104 -12H108M-98 -40H100M-108 14H110', 11, '#2d4a78', '#bbbbbb') + P.F('M-110 40C-112 -40 -80 -74 -30 -80H40C96 -72 116 -30 112 40Z', 'none', 'none')
  + P.F('M-58 -160C-60 -236 66 -236 66 -160C66 -110 40 -90 4 -90C-36 -90 -56 -112 -58 -160Z', peau) + P.F('M60 -168C82 -176 86 -138 62 -136ZM-54 -168C-74 -176 -78 -138 -56 -136Z', peau)
  // La barbe, la moustache, le nez.
  + P.F('M-60 -158C-78 -96 -50 -36 4 -20C60 -36 86 -96 68 -158C58 -138 40 -128 4 -128C-32 -128 -50 -138 -60 -158Z', B) + P.D('M-34 -92Q-24 -66 -10 -52M42 -92Q32 -66 18 -52M4 -80V-44', 3.6, '#b8b29c', '#999999') + P.F('M4 -134C-10 -150 -40 -140 -50 -118C-34 -108 -10 -108 4 -122C18 -108 42 -108 58 -118C48 -140 18 -150 4 -134Z', B) + P.F('M-16 -108Q4 -96 24 -108Q16 -90 4 -90Q-8 -90 -16 -108Z', '#a8403a', '#999999', 3) + P.F('M-12 -150C-16 -170 24 -170 20 -150C20 -134 -12 -134 -12 -150Z', '#e88f6b', '#ffffff', 3.6)
  + P.oeil(-24, -172, 12, -.8, .5, peau) + P.oeil(32, -172, 12, -.8, .5, peau) + P.D('M-42 -190Q-26 -200 -10 -190M18 -190Q34 -200 50 -190', 7, B, '#999999')
  // La casquette et le crayon sur l'oreille.
  + P.F('M-68 -198C-80 -262 88 -262 76 -198Q4 -216 -68 -198Z', '#2d4a78', '#ffffff') + P.F('M-72 -196Q4 -222 80 -196Q84 -182 70 -180Q4 -202 -62 -180Q-76 -182 -72 -196Z', '#22283f', '#cfcfcf') + P.F('M4 -238l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z', '#ffc93c', '#ffffff', 3) + P.F('M52 -196L112 -218L118 -208L58 -184Z', '#ffc93c', '#ffffff', 3.4) + P.F('M52 -196L38 -186L58 -184Z', '#ffe3a6', '#ffffff', 3)
  // La main sur la planche.
  + P.T('M-84 -10C-110 -40 -112 -70 -98 -96', 26, '#ffffff') + P.D('M-98 -26L-76 -18M-114 -52L-88 -52', 9, '#2d4a78', '#bbbbbb') + P.F('M-122 -98C-124 -124 -84 -134 -76 -110C-70 -88 -88 -78 -102 -78C-114 -78 -122 -86 -122 -98Z', peau) + P.D('M-110 -118V-104M-98 -122V-106', 3.2)
  // Le numéro, cloué au bout de la planche.
  + K.g(70, -298, P.F('M-54 -36L52 -42L56 36L-50 42Z', '#fffaec', '#ffffff', 4.5) + K.t(1, 2, K.n, 54, { w: 800 })) + K.points(-114, -314, { pas: 42, signe: (x, y, p) => K.g(x, y, P.F('M-16 -12H16V-2H6V18H-6V-2H-16Z', p ? (nb ? '#444444' : '#d8472f') : '#fffaec', p ? '#444444' : '#ffffff', 3.6)) }); }

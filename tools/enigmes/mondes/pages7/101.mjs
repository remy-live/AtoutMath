// LE BON COEFFICIENT — cinq baromètres, chacun annonce une évolution (+5 %, −50 %…). On trace l'aiguille jusqu'au coefficient multiplicateur qui lui correspond.
// Les pièges : ×0,05 ou ×1,5 pour +5 % ; ×0,3 pour −30 % ; confondre la hausse et la baisse. Chacun est sur un cadran, avec sa lettre : les 243 suites de cinq lettres ont été passées au dictionnaire, ATLAS est le seul mot.
// Unicité : verifier() calcule 100 % plus l'évolution ÉCRITE et exige une seule plaque égale par cadran.
import { RIEN, boite, boules, coef, crayon, dit, etoile, exige, lireCoef, n1, pastille, seul, signes, suite, taux, titre, tour } from '../outils-7-11.mjs';
const CADRANS = [['+5 %', [['0,05', 'I'], ['1,05', 'A'], ['1,5', 'C']]], ['−50 %', [['0,5', 'T'], ['0,95', 'V'], ['1,5', 'F']]], ['+50 %', [['0,5', 'O'], ['1,05', 'N'], ['1,5', 'L']]], ['−30 %', [['0,3', 'U'], ['0,7', 'A'], ['1,3', 'D']]], ['−5 %', [['0,05', 'G'], ['0,5', 'B'], ['0,95', 'S']]]];
const bonne = ([e, P]) => { exige(P.every(([c], i) => !i || lireCoef(P[i - 1][0]) < lireCoef(c)), 'les plaques se lisent du plus petit au plus grand'); return seul(P, ([c]) => lireCoef(c) === coef(e), 'plaque de ' + e); };
export default { nom: 'Le bon coefficient', reponse: 'ATLAS', dur: 1, maths: ['associer une évolution en pourcentage à son coefficient multiplicateur'], mecanisme: 'une aiguille de baromètre à tracer', monde: 'la vitrine d’un marchand de baromètres, un chalet météo, l’escargot de la pluie et le lézard du soleil', source: '4e, chapitre 11',
  police: 'jost', polices: ['elsie-swash-caps'], C: { encre: '#1c2433', facade: '#0f5a66', facade2: '#0b4650', papier: '#f3866a', papier2: '#f7a184', creme: '#fff6e2', laiton: '#f2b941', bois: '#a8522f', bois2: '#7c3a22', ciel: '#bfe6e4', corr: '#0b4fd0' },
  NB: { facade: '#ffffff', facade2: '#e4e4e4', papier: '#ffffff', papier2: '#ffffff', creme: '#ffffff', laiton: '#e2e2e2', bois: '#c8c8c8', bois2: '#8f8f8f', ciel: '#ffffff' },
  consigne: 'Chaque baromètre annonce une évolution. Trace son aiguille jusqu’au coefficient multiplicateur qui correspond, puis écris sa lettre.',
  pouce: '100 % plus 5 %, cela fait 105 % : quel nombre à virgule est-ce ?',
  verifier: () => CADRANS.map(c => bonne(c)[1]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'elsie-swash-caps', { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4.6);
    let s = K.fond(c('facade'));
    // ── La façade : ses lambris, son enseigne, le store. ──
    s += C(suite(12, i => K.p(`M${-10 + i * 96} -30V1620`, 'none', K.o(4, 'opacity=".5"', c('facade2')))).join(''));
    s += C(K.p(boite(60, 56, 790, 122, 18), '#000000', `${RIEN} opacity=".28"`)) + F(boite(52, 46, 790, 122, 18), c('creme')) + K.p(boite(64, 58, 766, 98, 10), 'none', K.o(2.6, '', nb ? '#111' : '#c98a1e')) + titre(K, 447, 113, 'Le bon coefficient', 88, { F: T, w: 900, f: '#a3301c' });
    s += Fr(930, 106, 62, c('laiton')) + K.ro(930, 106, 50, '#fff', K.o(3)) + K.t(930, 109, K.n, 50, { F: T, w: 900 });
    s += K.consigne(66, 184, 918, 168, { z: 42, w: 500, lh: 1.24, v: 'center', f: nb ? '#111' : c('creme') });
    // ── La vitrine et son papier peint. ──
    s += Fq(30, 356, 990, 982, c('bois2'), 14) + Fq(48, 374, 954, 946, c('papier'), 4);
    s += C(K.dans('vitrine', '<rect x="50" y="376" width="950" height="942"/>', suite(9, i => K.r(50 + i * 112, 376, 56, 942, c('papier2'), 0, RIEN)).join('') + K.p('M50 376H1000V400Q525 430 50 400Z', '#000', `${RIEN} opacity=".12"`) + K.p('M66 1318L330 376H410L146 1318ZM470 1318L734 376H760L496 1318Z', '#ffffff', `${RIEN} opacity=".13"`)));
    CADRANS.forEach((k, i) => { s += barometre(290 + (i % 2) * 470, 556 + Math.floor(i / 2) * 318, i, k); });
    s += chalet(764, 1206);
    // ── Le soubassement : la difficulté, les cases. ──
    s += C(K.r(-30, 1500, 1110, 110, c('facade2'), 0, RIEN));
    s += K.g(0, 0, signes(K, 92, 1384, 40, (p) => K.p('M0 -17C7 -6 12 1 12 8A12 12 0 0 1 -12 8C-12 1 -7 -6 0 -17Z', p ? (nb ? '#333' : c('laiton')) : (nb ? '#fff' : c('facade2')), K.o(3.2, '', nb ? '#111' : c('creme'))), true));
    s += K.cases(1368, { cote: 104, jeu: 46, x: 552, z: 76, rx: 6, marque: 0, dessin: (x, y, q, i) => K.r(x, y, q, q, '#fff', 6, K.o(5)) + pastille(K, x - 2, y - 2, i + 1, 25, { f: c('laiton'), z: 36, dy: 2 }) });
    return s + K.pied({ z: 20, w: 500, f: nb ? '#111' : c('creme') });
    /** Un baromètre : le socle change, le cadran jamais. (x, y) est le pivot. */
    function barometre(x, y, i, [e, P]) { const R = 96, B = bonne([e, P]); let g = '';
      const socle = [() => F(etoile(x, y, 134, 18, .84), c('laiton')), () => tour(x, y, 141, 8, -67.5).map(([a, b]) => K.p(`M${n1(x)} ${n1(y)}L${n1(a)} ${n1(b)}`, 'none', K.o(24)) + K.p(`M${n1(x)} ${n1(y)}L${n1(a)} ${n1(b)}`, 'none', K.o(15, '', nb ? '#c8c8c8' : c('bois')))).join('') + Fr(x, y, 122, c('bois')), () => F(boules([[x - 86, y + 44, 56], [x - 92, y - 26, 58], [x, y - 74, 70], [x + 92, y - 26, 58], [x + 86, y + 44, 56], [x + 34, y + 84, 40], [x - 34, y + 84, 40]]), c('ciel')), () => F('M' + tour(x, y, 134, 8, -67.5).map(p => p.map(n1).join(' ')).join('L') + 'Z', c('bois')) + K.p('M' + tour(x, y, 120, 8, -67.5).map(p => p.map(n1).join(' ')).join('L') + 'Z', 'none', K.o(3, '', nb ? '#111' : c('laiton'))), () => F(etoile(x, y, 134, 8, .76, -67.5), c('laiton')) + F(etoile(x, y, 122, 8, .84, -45), c('bois'))][i];
      g += C(K.ro(x + 8, y + 12, 122, '#7c2a1a', `${RIEN} opacity=".3"`)) + socle();
      g += Fr(x, y, R + 9, c('laiton')) + K.ro(x, y, R, '#ffffff', K.o(3.4)) + C(K.p(`M${x - 86} ${y + 12}A87 87 0 0 0 ${x + 86} ${y + 12}Z`, '#fff1cf', RIEN));
      // Les trois graduations, en face des trois plaques ; entre elles, des petits traits.
      const A = [-168, -90, -12], en = (a, r) => [x + r * Math.cos(a * Math.PI / 180), y + r * Math.sin(a * Math.PI / 180)], tr = (a, r, q, ep) => K.p(`M${en(a, r).map(n1).join(' ')}L${en(a, q).map(n1).join(' ')}`, 'none', K.o(ep));
      g += suite(13, k => -168 + k * 13).filter(a => !A.includes(a)).map(a => tr(a, 83, 91, 2.4)).join('') + A.map(a => tr(a, 73, 94, 6)).join('');
      if (K.sol) { const [a, b] = en(A[P.indexOf(B)], 72); g += K.p(`M${x} ${y}L${n1(a)} ${n1(b)}`, 'none', K.o(8, '', K.ROUGE)); }
      g += K.ro(x, y, 9, E, RIEN) + K.t(x, y + 46, dit(taux(e)), Math.abs(taux(e)) > 9 ? 43 : 48, { w: 700 });
      // Les plaques d'émail.
      P.forEach(([v, l], k) => { const h = k === 1, w = h ? 178 : 122, H = h ? 58 : 94, px = x + (k - 1) * 162, py = h ? y - 140 : y - 28, bon = K.sol && l === B[1], q = boite(px - w / 2, py - H / 2, w, H, 10), t = '×' + v;
        g += C(K.p(q, '#7c2a1a', `${RIEN} opacity=".3" transform="translate(4 5)"`)) + F(q, '#ffffff') + (h ? K.t(px - 30, py + 2, t, 37, { w: 600 }) + K.p(`M${px + 28} ${py - 27}v54`, 'none', K.o(3)) + K.t(px + 58, py + 2, l, 46, { w: 700, f: bon ? K.ROUGE : undefined }) : K.t(px, py - 21, t, 37, { w: 600 }) + K.t(px, py + 22, l, 46, { w: 700, f: bon ? K.ROUGE : undefined })) + (bon ? K.p(q, 'none', K.o(8, '', nb ? '#555' : K.ROUGE)) : ''); });
      return g + pastille(K, x - 100, y + 84, i + 1, 27, { f: c('creme'), z: 40, dy: 2 }); }
    /** Le chalet météo : quand l'un sort, l'autre rentre. (x, y) : le milieu du seuil, en bas y + 104. */
    function chalet(x, y) { let g = ''; const V = c('bois');
      g += C(K.r(x - 176, y - 52, 368, 166, '#7c2a1a', 6, `${RIEN} opacity=".3"`)) + Fq(x - 172, y - 62, 344, 158, V, 4) + suite(4, i => D(`M${x - 168} ${y - 30 + i * 32}H${x + 168}`, 2.6, nb ? '#999' : c('bois2'), '#aaaaaa')).join('');
      // Les deux portes, noires, et leur arc.
      g += [-1, 1].map(q => F(`M${x + q * 92 - 58} ${y + 96}V${y + 6}A58 58 0 0 1 ${x + q * 92 + 58} ${y + 6}V${y + 96}Z`, nb ? '#ffffff' : '#3a1b14')).join('');
      g += F(`M${x - 218} ${y - 46}L${x} ${y - 158}L${x + 218} ${y - 46}L${x + 204} ${y - 18}L${x} ${y - 118}L${x - 204} ${y - 18}Z`, c('creme')) + F(`M${x - 150} ${y - 64}L${x} ${y - 138}L${x + 150} ${y - 64}Z`, c('bois2')) + suite(3, i => K.p(`M${x - 24 + i * 24} ${y - 88}c-9 -10 -4 -18 0 -10c4 -8 9 0 0 10Z`, c('laiton'), K.o(2.4))).join('');
      // L'escargot, son parapluie : au fond de sa porte. Le lézard, ses lunettes : dehors, il fait beau.
      const a = x - 92, b = x + 92; g += Fq(x - 190, y + 88, 380, 22, c('laiton'), 8);
      g += D(`M${a + 6} ${y - 6}V${y + 44}`, 5) + F(`M${a - 48} ${y - 6}A54 46 0 0 1 ${a + 58} ${y - 6}q-13 -9 -26 0q-13 -9 -27 0q-13 -9 -27 0q-13 -9 -26 0Z`, c('laiton')) + D(`M${a + 5} ${y - 52}V${y - 6}M${a + 5} ${y - 50}Q${a - 22} ${y - 34} ${a - 22} ${y - 8}M${a + 5} ${y - 50}Q${a + 32} ${y - 34} ${a + 32} ${y - 8}`, 3);
      g += F(`M${a - 44} ${y + 88}C${a - 40} ${y + 62} ${a - 10} ${y + 70} ${a + 14} ${y + 60}C${a + 14} ${y + 40} ${a + 20} ${y + 22} ${a + 32} ${y + 24}C${a + 46} ${y + 28} ${a + 46} ${y + 80} ${a + 34} ${y + 88}Z`, '#f3d9a4') + D(`M${a + 27} ${y + 26}l-5 -17M${a + 37} ${y + 27}l7 -16`, 4) + K.ro(a + 22, y + 8, 5, E, RIEN) + K.ro(a + 45, y + 10, 5, E, RIEN) + D(`M${a + 34} ${y + 50}q6 5 10 -1`, 3.4) + Fr(a - 14, y + 52, 32, nb ? '#fff' : '#e8644c') + D(`M${a - 14} ${y + 52}c0 -8 12 -8 12 2c0 14 -24 14 -24 -2c0 -20 34 -22 36 2`, 4);
      g += Tb(`M${b + 30} ${y + 74}C${b + 62} ${y + 84} ${b + 70} ${y + 62} ${b + 56} ${y + 52}`, 11, nb ? '#fff' : '#69b84a') + F(`M${b - 24} ${y + 88}C${b - 28} ${y + 50} ${b - 20} ${y + 24} ${b - 26} ${y + 2}C${b - 30} ${y - 26} ${b + 26} ${y - 34} ${b + 40} ${y - 12}C${b + 48} ${y + 2} ${b + 30} ${y + 10} ${b + 22} ${y + 12}C${b + 30} ${y + 44} ${b + 34} ${y + 70} ${b + 30} ${y + 88}Z`, '#69b84a') + F(`M${b - 9} ${y + 86}C${b - 13} ${y + 60} ${b - 7} ${y + 40} ${b - 2} ${y + 24}C${b + 12} ${y + 22} ${b + 20} ${y + 40} ${b + 18} ${y + 86}Z`, '#d9eeb0', '#ffffff', 2.6) + D(`M${b - 9} ${y + 46}H${b + 17}M${b - 11} ${y + 60}H${b + 18}M${b - 10} ${y + 74}H${b + 18}`, 2.4, '#7fa04a', '#999999');
      g += K.p(`M${b - 24} ${y - 18}h28v12q-14 10 -28 0ZM${b + 10} ${y - 18}h26v12q-13 10 -26 0ZM${b} ${y - 15}h14`, '#1c2433', K.o(3)) + D(`M${b - 12} ${y + 8}q18 8 34 -4`, 3.6) + Tb(`M${b - 20} ${y + 32}C${b - 40} ${y + 34} ${b - 46} ${y + 14} ${b - 42} ${y - 4}`, 9, nb ? '#fff' : '#69b84a') + [-46, 0, 46].map(a => K.g(b - 43, y - 7, F('M-5 0C-7 -9 -5 -17 0 -17C5 -17 7 -9 5 0Z', nb ? '#fff' : '#69b84a', '#ffffff', 3), 1, a)).join('') + Fr(b - 43, y - 6, 7.5, nb ? '#fff' : '#69b84a', '#ffffff', 3) + C(K.ro(b - 43, y - 6, 7, '#69b84a', RIEN));
      return g; } },
  etapes: ['On part de 100 %, puis on ajoute la hausse ou on enlève la baisse. 1 : 100 % + 5 % font 105 %, donc × 1,05 (A). 2 : 100 % − 50 % font 50 %, donc × 0,5 (T). 3 : 100 % + 50 % font 150 %, donc × 1,5 (L). 4 : 100 % − 30 % font 70 %, donc × 0,7 (A). 5 : 100 % − 5 % font 95 %, donc × 0,95 (S).', 'Une hausse a un coefficient plus grand que 1, une baisse un coefficient plus petit que 1. Le mot est ATLAS.'] };

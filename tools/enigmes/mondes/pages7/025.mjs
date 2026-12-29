// LE BARRAGE FUIT — cinq rangs de béton, chacun vaut 1 ; à chaque rang il manque un bloc, et l'eau passe. On ajoute les fractions du rang, on retire la somme à 1, et l'on trouve le bouchon.
// Les pièges ont leur bouchon : donner la somme au lieu de ce qui manque (5/6, 5/12, 3/4, 5/8), ajouter les hauts et les bas (1/2 + 1/3 = 2/5, donc 3/5 ; 2/3 + 1/5 = 3/8, donc 5/8).
// LES LONGUEURS NE SONT PAS RESPECTÉES, exprès, et la page le dit : à l'échelle, on aurait trouvé les bouchons en mesurant les trous. Unicité : verifier() recalcule chaque rang DESSINÉ et exige un seul bouchon. Les erreurs combinées ne font aucun mot.
import { FR, RIEN, alea, casesA, cherche, colonne, crayon, exige, irr, moins, n1, plus, suite, vaut } from '../outils-7-03.mjs';
const X = 126, L = 858, H = 108;
/** Un rang : ses blocs [fraction, largeur], et null pour le trou. */
const MUR = [[[[1, 2], 424], [null, 150], [[1, 3], 284]], [[null, 150], [[1, 4], 408], [[1, 6], 300]], [[[2, 3], 486], [[1, 5], 222], [null, 150]], [[[1, 6], 204], [[1, 2], 360], [null, 150], [[1, 12], 144]], [[[1, 4], 288], [null, 150], [[3, 8], 420]]];
const BOUCHONS = [[[[1, 6]], 'I'], [[[5, 12]], 'C'], [[[1, 4]], 'G'], [[[3, 5]], 'H'], [[[2, 15]], 'A'], [[[5, 8]], 'V'], [[[7, 12]], 'M'], [[[5, 6]], 'O'], [[[3, 8]], 'E'], [[[3, 4]], 'L']];
const manque = (R) => { exige(R.filter(([f]) => !f).length === 1 && R.reduce((s, [, w]) => s + w, 0) === L, 'un rang mal bâti'); return moins([1, 1], plus(...R.filter(([f]) => f).map(([f]) => f))); };
export default { nom: 'Le barrage fuit', reponse: 'IMAGE', dur: 2, maths: ['ajouter des fractions, puis trouver le complément à 1'], mecanisme: 'un bloc manque dans chaque rang', monde: 'un barrage de béton et ses capybaras ingénieurs, que rien n’inquiète', source: '4e, chapitre 3',
  police: 'nunito', polices: ['bowlby-one'], C: { encre: '#1f2a2e', ciel: '#fbe3a6', colline: '#9cc48a', lac: '#2f9fa8', beton: '#ece4d4', bassin: '#17616f', liege: '#e9b87c', orange: '#f28b2c', capy: '#b98352', corr: '#cf1748' },
  NB: { ciel: '#ffffff', colline: '#ffffff', lac: '#ffffff', beton: '#ffffff', bassin: '#ffffff', liege: '#ffffff', orange: '#ffffff', capy: '#dddddd' },
  consigne: 'Chaque rang vaut 1. Calcule la fraction qui manque, trouve son bouchon et écris sa lettre.',
  pouce: 'Combien font les blocs du rang, ensemble ? Que manque-t-il pour aller à 1 ?',
  verifier: () => MUR.map(R => cherche(BOUCHONS, manque(R))).join(''),
  feuille(K) { const nb = K.nb, c = K.c, T = 'bowlby-one', { F, Fr, Fq, C, D } = crayon(K, 4.5), CL = nb ? '#111' : '#fff8e8';
    let s = K.fond(nb ? '#fff' : c('ciel'));
    // Le lac, les collines, les capybaras qui flottent derrière le mur.
    s += C(K.p('M-30 372Q120 300 300 350T640 340T1090 350V460H-30Z', c('colline'), RIEN));
    s += K.t(525, 104, 'Le barrage fuit', 80, { F: T, f: nb ? '#fff' : c('lac'), q: `stroke="${K.encre}" stroke-width="${nb ? 7 : 12}" stroke-linejoin="round" paint-order="stroke"` });
    s += K.consigne(66, 170, 918, 106, { z: 42, w: 700, lh: 1.17, v: 'center' });
    s += Fq(-40, 398, 1130, 60, c('lac'), 0) + D('M-30 414q20 -9 40 0t40 0t40 0M640 412q20 -9 40 0t40 0M930 418q20 -9 40 0t40 0t40 0', 3.6, '#c9efe9', '#999999');
    s += K.g(292, 402, capybara(K, 'casque'), .92) + K.g(566, 402, capybara(K, 'mandarine')) + K.g(790, 402, capybara(K, 'canard'), .92, 0, -.92);
    // ── Le mur : le parapet et sa cote, puis cinq rangs. ──
    const y0 = 490; s += Fq(X - 20, 432, L + 40, 58, c('beton'), 6) + D(`M${X + 14} 462H${X + L / 2 - 38}M${X + L / 2 + 38} 462H${X + L - 14}M${X + 32} 449L${X + 14} 462L${X + 32} 475M${X + L - 32} 449L${X + L - 14} 462L${X + L - 32} 475`, 5) + K.t(X + L / 2, 465, '1', 54, { w: 800 });
    s += Fq(X, y0, L, 5 * H, c('beton'), 0);
    const q = alea(9);
    MUR.forEach((R, r) => { const y = y0 + r * H; let x = X; s += Fr(82, y + H / 2, 29, c('orange')) + K.t(82, y + H / 2 + 2, r + 1, 44, { w: 800 });
      R.forEach(([f, w]) => { if (f) s += Fq(x, y, w, H, c('beton'), 0) + C(suite(Math.round(w / 26), () => K.ro(x + q(10, w - 10), y + q(10, H - 10), q(1.6, 3.4), '#cfc4ad', RIEN)).join('')) + colonne(K, x + w / 2, y + H / 2 - 2, ...f, 46, { w: 700, ec: .57 }); x += w; }); });
    // Les trous, par-dessus : le béton cassé, l'eau, une fenêtre blanche où écrire.
    MUR.forEach((R, r) => { let x = X; R.forEach(([f, w]) => { if (!f) s += trou(K, x, y0 + r * H, w) + K.corr(colonne(K, x + w / 2, y0 + r * H + H / 2 - 1, ...manque(R), 40, { w: 700, ec: .57, f: K.ROUGE })); x += w; }); });
    s += Fq(X - 34, y0 + 5 * H, L + 68, 52, nb ? '#fff' : '#d3c7b0', 6, '#ffffff') + K.t(X + L / 2, y0 + 5 * H + 27, 'Les longueurs ne sont pas respectées.', 38, { w: 600 });
    // ── Le bassin, où flottent les bouchons. ──
    s += Fq(-40, 1096, 1130, 540, c('bassin'), 0) + D('M-30 1112q20 -9 40 0t40 0t40 0t40 0M880 1112q20 -9 40 0t40 0t40 0t40 0', 3.6, '#7fd0cf', '#999999');
    BOUCHONS.forEach(([[f], l], i) => { const x = 158 + (i % 5) * 183.5, y = 1168 + Math.floor(i / 5) * 119; s += K.g(x, y, F('M-80 -50H72Q80 -50 81 -42L85 42Q85 50 77 50H-77Q-85 50 -85 42L-82 -42Q-81 -50 -80 -50Z', c('liege')) + C(suite(9, k => K.ov(((k * 53 + i * 31) % 150) - 74, ((k * 37 + i * 17) % 80) - 40, 6, 3, '#c98f4f', RIEN)).join('')) + colonne(K, -42, -1, ...f, 41, { w: 700, ec: .57 }) + Fr(38, 0, 35, '#ffffff', '#ffffff', 3.6) + K.t(38, 2, l, 48, { w: 800 }));
      const n = MUR.findIndex(R => cherche(BOUCHONS, manque(R)) === l); if (n >= 0) s += K.corr(K.r(x - 88, y - 54, 176, 108, 'none', 12, K.o(11, '', '#ffffff')) + K.r(x - 88, y - 54, 176, 108, 'none', 12, K.o(6, '', K.ROUGE)) + K.ro(x - 82, y - 44, 22, '#ffffff', K.o(4, '', K.ROUGE)) + K.t(x - 82, y - 42, n + 1, 36, { w: 800, f: K.ROUGE })); });
    // ── Les cases. ──
    s += suite(5, i => Fr(92 + i * 187, 1420, 28, c('orange')) + K.t(92 + i * 187, 1422, i + 1, 37, { w: 800 })).join('') + casesA(K, suite(5, i => [127 + i * 187, 1368]), { cote: 106, rx: 10, z: 84, e: 5 });
    s += K.g(948, 344, F('M-36 -30H36V22H-36Z', '#ffffff') + K.t(0, 1, K.n, 48, { w: 800 })) + suite(3, i => K.g(86 + i * 36, 352, F('M0 -20C12 -4 15 2 15 9A15 15 0 0 1 -15 9C-15 2 -12 -4 0 -20Z', i < K.dur ? c('lac') : '#ffffff', i < K.dur ? '#777777' : '#ffffff', 3.2))).join('');
    return s + K.pied({ z: 21, w: 600, f: CL }); },
  etapes: [`1 : ${FR(1, 2)} + ${FR(1, 3)} = ${FR(5, 6)}, il manque ${FR(1, 6)} (I). 2 : ${FR(3, 12)} + ${FR(2, 12)} = ${FR(5, 12)}, il manque ${FR(7, 12)} (M). 3 : ${FR(10, 15)} + ${FR(3, 15)} = ${FR(13, 15)}, il manque ${FR(2, 15)} (A).`, `4 : ${FR(2, 12)} + ${FR(6, 12)} + ${FR(1, 12)} = ${FR(9, 12)} = ${FR(3, 4)}, il manque ${FR(1, 4)} (G). 5 : ${FR(2, 8)} + ${FR(3, 8)} = ${FR(5, 8)}, il manque ${FR(3, 8)} (E).`, 'Le mot est IMAGE. Les capybaras n’ont rien remarqué.'] };
/** Un trou dans le béton, de w sur H : des bords cassés, l'eau derrière, trois gouttes, et la fenêtre blanche. */
function trou(K, x, y, w) { const { F, D, C } = crayon(K, 4.5), h = H; return F(`M${x} ${y}L${x + w} ${y}L${x + w - 9} ${y + 24}L${x + w + 7} ${y + 44}L${x + w - 7} ${y + 70}L${x + w + 4} ${y + 90}L${x + w} ${y + h}L${x} ${y + h}L${x + 9} ${y + 82}L${x - 6} ${y + 60}L${x + 8} ${y + 38}L${x - 4} ${y + 20}Z`, K.c('lac'), '#dddddd') + C(D(`M${x + 14} ${y + 10}V${y + 26}M${x + w - 14} ${y + 76}V${y + 96}M${x + 15} ${y + 90}V${y + 100}`, 5, '#c9efe9')) + K.r(x + w / 2 - 52, y + 7, 104, h - 14, '#ffffff', 8, K.o(4)); }
/** Un capybara dans l'eau jusqu'au cou, tourné vers la droite ; l'eau en y = 0. Il est serein. */
function capybara(K, avec) { const nb = K.nb, { F, Fr, Fv, Fq, D } = crayon(K, 4.2), P = K.c('capy'), f = '#8b5c34', g = '#bbbbbb'; let s = '';
  s += F('M-128 2C-130 -30 -96 -46 -54 -44C-20 -44 4 -30 10 2Z', P);
  s += F('M-34 2C-40 -44 -34 -74 -10 -84C20 -92 62 -84 80 -74C92 -66 94 -30 84 -18C70 -6 40 -2 30 2Z', P);
  s += F('M-12 -80C-24 -100 -4 -106 6 -88Z', f, g) + D('M62 -76Q80 -72 84 -60', 3, f, '#777777') + K.ov(82, -58, 4.5, 7, f, RIEN) + D('M84 -34Q70 -30 60 -36', 3.6) + D('M22 -62Q34 -54 46 -60', 4.4) + D('M26 -56l-4 5M35 -54v6', 2.6);
  s += D('M-88 -30l14 -4M-100 -18l14 -4M-62 -34l14 -2', 3, f, '#888888');
  if (avec === 'casque') s += F('M-22 -84C-20 -122 56 -120 54 -82Z', '#ffffff') + F('M-30 -82Q14 -94 74 -80L70 -72Q16 -84 -28 -72Z', '#ffffff') + D('M8 -112Q14 -96 14 -88M24 -112Q30 -96 30 -88', 3.4, '#f28b2c', '#888888');
  if (avec === 'mandarine') s += Fr(22, -108, 20, K.c('orange')) + F('M22 -127Q34 -140 46 -132Q36 -122 22 -127Z', '#5f9e58', '#dddddd', 3.2);
  if (avec === 'canard') s += K.g(-70, -44, F('M-34 0C-40 -26 -24 -30 -14 -20C-8 -24 4 -22 8 -18C4 -40 34 -44 36 -22C36 -10 30 0 22 2Z', '#ffd34d') + F('M34 -26l17 5l-17 6Z', '#f28b2c', '#ffffff', 3) + K.ro(24, -26, 3.4, K.encre, RIEN) + D('M-20 -10Q-6 -4 4 -12', 3));
  return s + (nb ? '' : K.ov(-20, 4, 118, 8, '#2f9fa8', RIEN)) + D('M-140 4q18 -8 36 0M70 4q18 -8 36 0', 3.6, '#c9efe9', '#999999'); }

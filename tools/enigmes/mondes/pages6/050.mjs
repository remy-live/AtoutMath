// LE TISSERAND — trois tapis de trois bandes, un prix au mètre carré par motif. Aire de chaque bande, prix de chaque bande, prix du tapis : un seul coûte 150 €. Les prix de ses trois bandes, de haut en bas, désignent trois pelotes, deux lettres chacune.
// Les pièges : prendre la largeur d'un tapis pour celle d'un autre ; oublier la largeur (0,8 × 50 = 40, une pelote est là) ; 1,2 × 0,9 = 10,8 au lieu de 1,08 (elle est là aussi) ; s'arrêter à un prix voisin de 150. Les deux autres tapis n'écrivent aucun mot.
// Unicité : verifier() relit les longueurs DESSINÉES (les bandes sont à l'échelle), calcule aires, prix et totaux exacts, exige un seul tapis à 150 € et une seule pelote par prix.
import { crayon, dit, doux, egal, etoile, fois, oval, plus, RIEN, seul, suite, val } from '../outils-6-05.mjs';
const TARIF = { losanges: '50', chevrons: '30', carreaux: '40' }, DEMANDE = '150', U = 135;
// [la largeur du tapis, ses bandes de haut en bas : le motif, la hauteur ; où est son bord gauche]
const TAPIS = [['2', [['chevrons', '0,5'], ['carreaux', '0,9'], ['losanges', '0,6']], 70], ['1,5', [['losanges', '0,8'], ['chevrons', '1,2'], ['carreaux', '0,6']], 436], ['1,2', [['losanges', '1,5'], ['chevrons', '0,5'], ['carreaux', '0,9']], 738]];
const PELOTES = [['18', 'LA'], ['30', 'LU'], ['36', 'GO'], ['40', 'NO'], ['43,20', 'MU'], ['54', 'DI'], ['60', 'IN'], ['72', 'VE'], ['90', 'RO'], ['432', 'FI']];
const aire = (t, b) => fois(t[0], b[1]), prix = (t, b) => fois(aire(t, b), TARIF[b[0]]), somme = (t) => plus(...t[1].map(b => prix(t, b))), pelote = (v) => seul(PELOTES, p => egal(p[0], v), 'la pelote à ' + dit(v));
const vendu = () => seul(TAPIS, t => egal(somme(t), DEMANDE), 'le tapis à ' + DEMANDE);
export default { nom: 'Le tisserand', reponse: 'INDIGO', dur: 3, maths: ['aire d’un rectangle à côtés décimaux', 'prix au mètre carré, problème à étapes'], mecanisme: 'trois tapis, un seul au bon prix', monde: 'un atelier berbère aux murs bleus, une araignée tisserande et ses pelotes', source: '6e, chapitre 5',
  police: 'dm-sans', polices: ['ribeye-marrow'], C: { encre: '#1d1638', bleu: '#3450b4', bleu2: '#2a4199', terre: '#cf6a41', rouille: '#bd4a2e', ocre: '#eeae44', creme: '#fdf1da', menthe: '#8cc7ad', corr: '#0c8a5c' },
  NB: { bleu: '#ffffff', bleu2: '#eeeeee', terre: '#ffffff', rouille: '#777777', ocre: '#dddddd', creme: '#ffffff', menthe: '#c4c4c4' },
  consigne: 'Un seul de ces trois tapis coûte 150 €. Pour chaque bande, calcule l’aire, puis le prix. Les trois prix du bon tapis, de haut en bas, donnent trois pelotes : écris leurs lettres.',
  pouce: 'Chaque bande est un rectangle : la largeur du tapis × la hauteur de la bande.',
  verifier: () => { TAPIS.forEach(t => { if (t[1].some(b => Math.abs(val(b[1]) * U * val(t[0]) * U / U / U - val(aire(t, b))) > 1e-9)) throw new Error('la bande n\'est pas à l\'échelle'); }); const t = vendu(); return t[1].map(b => pelote(prix(t, b))[1]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, RM = 'ribeye-marrow', { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 4), n1 = K.n1, CL = nb ? '#111' : c('creme');
    // ── Le mur bleu, une porte en fer à cheval, un soubassement de zelliges. ──
    let s = K.fond(nb ? '#fff' : c('bleu')) + C(K.p('M560 -30H1080V330H980C1010 270 1010 150 940 90C890 44 750 44 700 90C630 150 630 270 660 330H560Z', c('bleu2'), RIEN));
    // ── Le motif de chaque bande, dans une boîte x, y, w, h. ──
    const motif = (m, x, y, w, h, id) => { const R = c('rouille'), O = c('ocre'), Q = c('creme'), M = c('menthe'), g = (t) => K.dans('b' + id, `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"/>`, t), B = (f) => K.r(x, y, w, h, f, 0, RIEN);
      if (m === 'losanges') { const n = Math.max(2, Math.round(w / 62)), p = w / n, q = Math.min(h, p * 1.5), k = Math.max(1, Math.round(h / q)), e = h / k; return g(B(R) + suite(k, j => suite(n, i => { const X = x + (i + .5) * p, Y = y + (j + .5) * e, L = (r, f) => K.p(`M${n1(X)} ${n1(Y - e / 2 * r)}L${n1(X + p / 2 * r)} ${n1(Y)}L${n1(X)} ${n1(Y + e / 2 * r)}L${n1(X - p / 2 * r)} ${n1(Y)}Z`, f, K.o(2)); return L(.96, O) + L(.66, Q) + L(.34, R); }).join('')).join('')); }
      if (m === 'chevrons') { const p = 26, n = Math.ceil(w / p) + 1, H = 22; return g(B(Q) + suite(Math.ceil(h / H) + 3, j => K.p(`M${n1(x - p)} ${n1(y + (j - 1) * H)}` + suite(n + 1, i => `L${n1(x + i * p)} ${n1(y + (j - 1) * H + (i % 2 ? 0 : 16))}`).join(''), 'none', K.o(9, '', j % 2 ? M : R))).join('')); }
      const p = w / Math.max(3, Math.round(w / 27)), k = h / Math.max(3, Math.round(h / 27)); return g(B(Q) + suite(Math.round(h / k), j => suite(Math.round(w / p), i => (i + j) % 2 ? K.r(x + i * p, y + j * k, p, k, (i + j * 3) % 4 === 1 ? R : nb ? '#c4c4c4' : '#3c56b8', 0, K.o(1.6)) : '').join('')).join('')); };
    // ── Le tarif : trois échantillons. ──
    s += Fq(50, 374, 950, 78, c('creme'), 12) + Object.entries(TARIF).map(([m, v], i) => { const x = 66 + i * 310; return motif(m, x, 386, 54, 54, 't' + i) + K.r(x, 386, 54, 54, 'none', 0, K.o(4)) + K.t(x + 72, 415, `${v} € le m²`, 38, { a: 'start', w: 800 }); }).join('');
    // ── La perche et les trois tapis, à l'échelle. ──
    s += T('M20 520H1030', 12, c('ocre'));
    s += TAPIS.map((t, i) => { const [L, B, x] = t, w = val(L) * U, y0 = 546; let y = y0, u = C(K.r(x + 8, y0 + 10, w, val(plus(...B.map(b => b[1]))) * U, '#141b45', 0, 'stroke="none" opacity=".45"')) + suite(Math.round(w / 40), k => { const X = x + 14 + k * (w - 28) / (Math.round(w / 40) - 1); return D(`M${n1(X)} ${y0}C${n1(X - 9)} 508 ${n1(X + 9)} 508 ${n1(X)} ${y0}`, 4); }).join('');
      u += B.map((b, j) => { const h = val(b[1]) * U, r = motif(b[0], x, y, w, h, `${i}${j}`) + K.r(x, y, w, h, 'none', 0, K.o(5)) + D(`M${x + w + 9} ${n1(y + 5)}h10M${x + w + 14} ${n1(y + 5)}V${n1(y + h - 5)}M${x + w + 9} ${n1(y + h - 5)}h10`, 3, CL) + K.t(x + w + 22, y + h / 2 + 1, b[1], 32, { a: 'start', w: 700, f: CL }); y += h; return r; }).join('');
      u += suite(Math.round(w / 11), k => K.p(`M${n1(x + 5 + k * (w - 10) / (Math.round(w / 11) - 1))} ${n1(y + 3)}v15`, 'none', K.o(3.4, '', nb ? '#111' : c('creme')))).join('');
      const p = K.t(x + w / 2, 490, L + ' m', 34, { w: 800, f: CL }) + D(`M${x + 4} 490H${n1(x + w / 2 - 54)}M${n1(x + w / 2 + 54)} 490H${x + w - 4}M${x + 4} 483v14M${x + w - 4} 483v14`, 3, CL);
      return u + p; }).join('');
    s += K.txt(70, 852, 320, 100, 'Les longueurs<br>sont en mètres.', { z: 32, w: 600, f: CL, lh: 1.2 });
    // ── Trois fiches, une par tapis : aire, prix, total. ──
    s += Fq(-40, 968, 1130, 700, c('terre'), 0) + C(K.r(-30, 968, 1110, 22, K.motif('zel', 44, 22, '<rect width="44" height="22" fill="#fdf1da"/><path d="M0 22L22 0L44 22Z" fill="#8cc7ad"/>'), 0, RIEN)) + D('M-40 990H1090', 4);
    const FX = [56, 376, 696], fw = 298, fy = 998, hd = 44, lh = 46;
    s += TAPIS.map((t, i) => { const x = FX[i], X1 = x + 58, X2 = x + 178, Yt = fy + hd + 3 * lh, bon = t === vendu(); return K.r(x, fy, fw, hd + 4 * lh, '#ffffff', 10, K.o(4)) + K.t((X1 + X2) / 2, fy + 21, 'aire', 29, { w: 700 }) + K.t((X2 + x + fw) / 2, fy + 21, 'prix', 29, { w: 700 }) + D(`M${x} ${fy + hd}H${x + fw}M${x} ${fy + hd + lh}H${x + fw}M${x} ${fy + hd + 2 * lh}H${x + fw}M${X1} ${fy}V${Yt}M${X2} ${fy}V${Yt + lh}`, 2.6) + D(`M${x} ${Yt}H${x + fw}`, 4)
      + t[1].map((b, j) => { const y = fy + hd + j * lh; return motif(b[0], x + 13, y + 7, 32, 32, `f${i}${j}`) + K.r(x + 13, y + 7, 32, 32, 'none', 0, K.o(3)) + K.corr(K.t((X1 + X2) / 2, y + lh / 2 + 1, dit(aire(t, b)), 32, { w: 700, f: K.ROUGE }) + K.t((X2 + x + fw) / 2, y + lh / 2 + 1, euros(prix(t, b)), 32, { w: 700, f: K.ROUGE })); }).join('')
      + K.t(x + 20, Yt + lh / 2 + 1, 'le tapis', 30, { w: 700, a: 'start' }) + K.corr(K.t((X2 + x + fw) / 2, Yt + lh / 2 + 1, euros(somme(t)), 32, { w: 800, f: K.ROUGE }) + (bon ? K.r(x - 5, fy - 5, fw + 10, hd + 10 + 4 * lh, 'none', 14, K.o(8, '', K.ROUGE)) : '')); }).join('');
    // ── Dix pelotes : un prix, deux lettres. ──
    const col = [c('ocre'), c('menthe'), c('creme')];
    s += PELOTES.map(([v, l], i) => { const x = 94 + i * 95.8, y = 1291, bon = vendu()[1].some(b => egal(prix(vendu(), b), v)); return K.ro(x, y, 46, nb ? '#fff' : col[i % 3], K.o(4)) + D(`M${n1(x - 38)} ${y - 20}Q${n1(x)} ${y - 48} ${n1(x + 38)} ${y - 20}M${n1(x - 30)} ${y - 31}Q${n1(x)} ${y - 52} ${n1(x + 30)} ${y - 31}`, 2.4) + K.t(x, y - 9, v.replace(',20', ',20'), v.length > 4 ? 28 : 31, { w: 700, ls: v.length > 4 ? -1.4 : 0 }) + K.t(x, y + 22, l, 33, { w: 800, f: nb ? '#111' : '#8f2a18' }) + (bon ? K.corr(K.ro(x, y, 47, 'none', K.o(8, '', K.ROUGE))) : ''); }).join('');
    // ── L'araignée, ses huit pattes au travail. ──
    s += K.g(838, 196, araignee(K));
    // ── Le titre, la consigne, le numéro. ──
    s += K.t(66, 108, 'Le tisserand', 92, { F: RM, a: 'start', f: nb ? '#111' : c('ocre'), halo: nb ? '#fff' : E, he: 13 });
    s += K.consigne(66, 164, 580, 202, { z: 33, w: 600, lh: 1.18, v: 'center', f: CL });
    s += K.g(958, 86, K.p(etoile(0, 0, 46, 8, .78), nb ? '#fff' : c('ocre'), K.o(4)) + K.t(0, 3, K.n, 42, { w: 800 })) + K.points(716, 52, { pas: 30, signe: (x, y, p) => K.p(`M${x} ${y - 14}L${x + 12} ${y}L${x} ${y + 14}L${x - 12} ${y}Z`, p ? (nb ? '#111' : c('ocre')) : '#fff', K.o(3)) });
    s += C(K.grain(.06, '#1d1638'));
    return s + K.cases(1366, { cote: 104, jeu: 34, z: 76, dessin: (x, y, k) => K.r(x - 8, y - 8, k + 16, k + 16, nb ? '#fff' : c('ocre'), 8, K.o(4)) + K.r(x, y, k, k, '#ffffff', 4, K.o(4)) }) + K.pied({ z: 21, w: 600, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['Aire d’une bande, en m² : largeur du tapis × hauteur. Puis × le prix d’un m².', 'Tapis 1 : 1 × 30 = 30 ; 1,8 × 40 = 72 ; 1,2 × 50 = 60. Total : 162 €.', 'Tapis 2 : 1,5 × 0,8 = 1,2 et 1,2 × 50 = 60 (IN) ; 1,5 × 1,2 = 1,8 et 1,8 × 30 = 54 (DI) ; 1,5 × 0,6 = 0,9 et 0,9 × 40 = 36 (GO). Total : 150 €.', 'Tapis 3 : 90 + 18 + 43,20 = 151,20, trop cher.', 'La laine sera teinte en INDIGO.'] };
/** 43,2 → « 43,20 » : un prix a deux chiffres après la virgule, ou aucun. */
const euros = (v) => { const s = dit(v); return /,\d$/.test(s) ? s + '0' : s; };
/** L'araignée tisserande et son mètre ruban, le centre du corps en (0, 0). */
function araignee(K) { const nb = K.nb, f = (h, g = '#ffffff') => nb ? g : h, o = (e = 4) => K.o(e), B = f('#7a5aa8', '#dddddd'), B2 = f('#9a7ac6', '#ffffff'), S = RIEN, patte = (d) => K.p(d, 'none', o(19)) + K.p(d, 'none', K.o(11, '', B));
  // Le fil qui la porte, les fils de laine tenus au bout des pattes.
  let s = K.p('M0 -90V-240', 'none', K.o(4, '', nb ? '#111' : '#fdf1da')) + [['M-120 -106C-190 -60 -186 90 -140 168', '#eeae44'], ['M-160 12C-200 60 -170 120 -110 166', '#8cc7ad'], ['M150 6C186 60 160 120 96 164', '#fdf1da']].map(([d, h]) => K.p(d, 'none', K.o(9)) + K.p(d, 'none', K.o(4, '', f(h)))).join('');
  s += [-1, 1].map(g => K.g(0, 0, patte('M46 -24C72 -70 92 -98 120 -108') + patte('M54 4C110 -30 140 -20 154 8') + patte('M50 30C104 26 128 60 120 96') + patte('M34 50C64 74 74 100 60 128'), 1, 0, g)).join('');
  // Le corps rond et poilu, le gilet brodé.
  s += K.ro(0, 28, 66, B, o()) + K.p('M-62 4C-48 14 -26 16 -9 12V93C-46 90 -72 56 -62 4ZM62 4C48 14 26 16 9 12V93C46 90 72 56 62 4Z', f('#bd4a2e', '#ffffff'), o(3.4)) + [[-22, 32], [-20, 66], [22, 32], [22, 74]].map(([x, y]) => K.p(etoile(x, y, 7, 4, .4), f('#eeae44', '#111111'), S)).join('') + K.p('M-13 36H13M-13 58H13M-13 80H13', 'none', K.o(4, '', f('#eeae44', '#111111')));
  // Le mètre de couturière autour du cou, gradué, et qui pend des deux côtés.
  const M = f('#eeae44'), bout = (g, y) => K.p(`M${g * 40} -4L${g * 44} ${y}`, 'none', K.o(24)) + K.p(`M${g * 40} -4L${g * 44} ${y}`, 'none', K.o(16, '', M)) + suite(Math.floor((y - 14) / 12), i => K.p(`M${g * 43 - 8} ${18 + i * 12}h${i % 2 ? 7 : 11}`, 'none', K.o(2.6))).join('');
  s += bout(-1, 74) + bout(1, 56);
  // La tête : deux gros yeux, deux petits, des lunettes.
  s += K.p('M-62 -46C-62 -88 -34 -104 0 -104S62 -88 62 -46C62 -10 34 4 0 4S-62 -10 -62 -46Z', B2, o()) + [-1, 1].map(g => K.ro(g * 25, -44, 23, '#ffffff', o(5)) + K.ro(g * 25 - 5, -38, 11, K.encre, S) + K.ro(g * 25 - 1, -44, 4, '#ffffff', S) + K.ro(g * 52, -66, 7, '#ffffff', o(3)) + K.ro(g * 52 - 1, -65, 3, K.encre, S)).join('') + K.p('M-3 -46Q0 -50 3 -46', 'none', o(5)) + K.p('M-20 -13Q0 6 20 -13', 'none', o(4));
  // Trois poils au sommet du crâne.
  return s + K.p('M-14 -103q-6 -16 -16 -20M0 -104v-24M14 -103q6 -16 16 -20', 'none', o(4)); }

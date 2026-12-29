// LA MAISON DU GÉANT — trois mondes : chez le lutin, chez nous, chez le géant. D'un monde au suivant, × 2,5 ; dans l'autre sens, × 0,4. Une fiche de quatre objets, une seule hauteur connue par objet ; deux objets demandent deux produits à la suite. La somme des quatre cases à étoile, en millimètres, est le code.
// Les pièges : ne faire qu'un des deux produits ; × 0,4 dans le mauvais sens ; 22,5 × 0,4 = 90 ; oublier de passer des centimètres aux millimètres (on n'aurait pas quatre chiffres). La somme des chiffres, sur le cadenas, contrôle.
// Unicité : verifier() part de l'unique hauteur écrite sur chaque ligne DESSINÉE, enchaîne les produits exacts jusqu'à l'étoile, vérifie que 2,5 × 0,4 = 1 (la fiche dit la même chose dans les deux sens), additionne et convertit.
import { crayon, dit, doux, etoile, fois, lire, plus, RIEN, suite, val, vers } from '../outils-6-05.mjs';
const PLUS = '2,5', MOINS = '0,4', SOMME = 12, ECH = 5.4; // ECH : la pile est dessinée à l'échelle, 5,4 unités pour un centimètre.
// [l'objet, la colonne connue (0 le lutin, 1 nous, 2 le géant), sa hauteur, la colonne à étoile]
const FICHE = [['boîte', 0, '9,6', 2], ['bol', 1, '7', 2], ['tasse', 2, '22,5', 1], ['tabouret', 2, '125', 0]];
/** La hauteur de la ligne l dans le monde m, de proche en proche. */
const haut = ([, c, h], m) => { let v = lire(h); for (; c < m; c++) v = fois(v, PLUS); for (; c > m; c--) v = fois(v, MOINS); return v; };
/** Ce qu'il faut remplir pour aller de la case connue à l'étoile. */
const chemin = ([, c, , e]) => suite(Math.abs(e - c), k => c + (k + 1) * Math.sign(e - c));
/** Les quatre hauteurs de la pile, de bas en haut, en unités de la page : ce sont elles que dessinent boite(), bol(), tasse() et tabouret(). */
const PILE = () => FICHE.map(l => val(haut(l, l[3])) * ECH);
const total = () => plus(...FICHE.map(l => haut(l, l[3])));
export default { nom: 'La maison du géant', reponse: '1065', dur: 3, maths: ['enchaîner des produits de décimaux', 'multiplier par un nombre plus petit que 1'], mecanisme: 'une fiche entre trois mondes', monde: 'la cuisine d’un géant, un lutin gourmand debout sur une pile branlante', source: '6e, chapitre 5',
  police: 'baloo-2', polices: ['chango'], C: { encre: '#2c1b3d', mur: '#ffd767', mur2: '#ffcb45', bleu: '#3f7fd0', bleu2: '#a9cdf5', rouge: '#e0384c', vert: '#3fa866', creme: '#fffaf0', bois: '#c98247', peau: '#f6c9a2', corr: '#8a1fc4' },
  NB: { mur: '#ffffff', mur2: '#eeeeee', bleu: '#ffffff', bleu2: '#ffffff', rouge: '#ffffff', vert: '#dddddd', creme: '#ffffff', bois: '#e4e4e4', peau: '#ffffff' },
  consigne: 'Pour atteindre la confiture, le lutin empile quatre objets. Suis les flèches et complète la fiche (hauteurs en cm). La somme des quatre cases à étoile, écrite en millimètres, ouvre le cadenas.',
  pouce: 'Du géant au lutin, il y a deux flèches : on multiplie deux fois.',
  verifier: () => { if (dit(fois(PLUS, MOINS)) !== '1') throw new Error('les deux flèches ne se répondent pas'); const mm = dit(fois(total(), '10')).replace(/\s/g, ''); if (!/^\d{4}$/.test(mm)) throw new Error('code : ' + mm); if ([...mm].reduce((a, b) => a + +b, 0) !== SOMME) throw new Error('la somme des chiffres'); return mm; },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, CH = 'chango', { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 4), n1 = K.n1, OR = nb ? '#ffffff' : '#fff0a8';
    // ── Le papier peint du géant, à fleurs trop grandes. ──
    let s = K.fond(nb ? '#fff' : c('mur')) + C(suite(14, i => { const x = 40 + (i % 4) * 330 + (Math.floor(i / 4) % 2) * 165, y = 90 + Math.floor(i / 4) * 330; return suite(6, k => { const [u, v] = vers([x, y], k * 60, 46); return K.ro(u, v, 34, c('mur2'), RIEN); }).join('') + K.ro(x, y, 22, c('mur'), RIEN); }).join(''));
    // ── La fenêtre, et l'œil du géant qui regarde. ──
    s += Fq(650, 262, 350, 420, nb ? '#fff' : c('creme'), 10) + K.dans('vue', '<rect x="668" y="280" width="314" height="384"/>', K.r(668, 280, 314, 384, nb ? '#fff' : '#bfe6f5', 0, RIEN) + F('M640 664V300C660 262 760 250 1010 262V664Z', c('peau')) + geant(K)) + K.r(668, 280, 314, 384, 'none', 0, K.o(4));
    // ── L'étagère et le bocal cadenassé. ──
    s += Fq(640, 232, 420, 24, c('bois'), 5) + K.g(824, 232, bocal(K));
    // ── La nappe à carreaux. ──
    s += K.p('M-40 1236H1090V1640H-40Z', '#ffffff', RIEN) + (nb ? suite(15, i => K.p(`M${-20 + i * 76} 1236V1500`, 'none', K.o(1.6, '', '#cccccc'))).join('') + suite(4, i => K.p(`M-40 ${1300 + i * 64}H1090`, 'none', K.o(1.6, '', '#cccccc'))).join('') : K.r(-40, 1236, 1130, 400, K.vichy('nappe', c('bleu'), 64, .42), 0, RIEN)) + D('M-40 1236H1090', 5);
    // ── La pile : la boîte du géant, le bol du géant, la tasse de chez nous, le tabouret du lutin, le lutin. ──
    s += C(K.ov(826, 1240, 190, 16, '#27408a', 'stroke="none" opacity=".35"')) + (() => { const P = PILE(), Y = P.reduce((L, h) => [...L, L.at(-1) - h], [1236]); return K.g(826, Y[0], boite(K, P[0])) + K.g(824, Y[1], bol(K, P[1])) + K.g(822, Y[2], tasse(K, P[2])) + K.g(824, Y[3], tabouret(K, P[3])) + K.g(824, Y[4], lutin(K), .92); })();
    // ── Le titre : du plus petit au plus grand. ──
    s += K.t(68, 78, 'La maison du', 52, { F: CH, a: 'start', f: nb ? '#111' : E }) + K.t(66, 166, 'géant', 142, { F: CH, a: 'start', f: nb ? '#111' : c('rouge'), halo: '#fff', he: 16 });
    s += K.consigne(68, 262, 566, 206, { z: 33, w: 600, lh: 1.17, v: 'center' });
    // ── La fiche. ──
    const x0 = 62, y0 = 552, L0 = 158, L = 134, H = 86, cx = (m) => x0 + L0 + (m + .5) * L, cy = (i) => y0 + 58 + (i + .5) * H;
    s += C(K.r(x0 + 8, y0 + 10, L0 + 3 * L, 58 + 4 * H, '#b07a18', 14, 'stroke="none" opacity=".4"')) + K.r(x0, y0, L0 + 3 * L, 58 + 4 * H, '#ffffff', 14, K.o(5)) + K.p(`M${x0} ${y0 + 58}V${y0 + 14}Q${x0} ${y0} ${x0 + 14} ${y0}H${x0 + L0 + 3 * L - 14}Q${x0 + L0 + 3 * L} ${y0} ${x0 + L0 + 3 * L} ${y0 + 14}V${y0 + 58}Z`, c('bleu2'), K.o(4));
    s += ['le lutin', 'nous', 'le géant'].map((t, m) => K.t(cx(m), y0 + 31, t, 33, { w: 800 })).join('') + K.t(x0 + L0 / 2, y0 + 31, 'chez…', 30, { w: 600 });
    s += suite(3, m => D(`M${x0 + L0 + m * L} ${y0}V${y0 + 58 + 4 * H}`, 3.4)).join('') + suite(3, i => D(`M${x0} ${y0 + 58 + (i + 1) * H}H${x0 + L0 + 3 * L}`, 3.4)).join('');
    s += FICHE.map((l, i) => { const [n, k, h, e] = l, R = chemin(l); return K.t(x0 + L0 / 2, cy(i) + 2, n, n.length > 6 ? 33 : 38, { w: 700 }) + suite(3, m => { const a = x0 + L0 + m * L, b = y0 + 58 + i * H;
      if (m === k) return K.t(cx(m), cy(i) + 3, h, 46, { w: 800 });
      if (!R.includes(m)) return K.p(`M${a + 4} ${b + 4}H${a + L - 4}V${b + H - 4}H${a + 4}Z`, nb ? '#eeeeee' : '#e6ddf0', RIEN) + D(`M${a + 14} ${b + H - 14}L${a + L - 14} ${b + 14}`, 3, '#8a7b9c', '#999');
      return (m === e ? K.r(a + 6, b + 6, L - 12, H - 12, OR, 10, K.o(4.5)) + K.p(etoile(a + L - 22, b + 22, 13), nb ? '#111' : c('rouge'), K.o(2)) : '') + K.corr(K.t(cx(m) - (m === e ? 8 : 0), cy(i) + 5, dit(haut(l, m)), 42, { w: 800, f: K.ROUGE })); }).join(''); }).join('');
    // Les flèches : dessus, on grandit ; dessous, on rapetisse.
    const fl = (a, b, y, sens, t) => { const u = Math.sign(b - a), d = sens * 26; return D(`M${a} ${y}Q${(a + b) / 2} ${y + d * 1.9} ${b - u * 4} ${y}`, 5) + D(`M${b - u * 21} ${y + d * .1 + sens * 0}L${b - u * 2} ${y}L${b - u * 5} ${y + d * .78}`, 5) + K.t((a + b) / 2, y + d * 1.0 + sens * 24, t, 38, { w: 800, halo: nb ? '#fff' : c('mur'), he: 9 }); };
    const yb = y0 + 58 + 4 * H; s += [0, 1].map(m => fl(cx(m) + 14, cx(m + 1) - 14, y0 - 8, -1, '× ' + PLUS) + fl(cx(m + 1) - 14, cx(m) + 14, yb + 10, 1, '× ' + MOINS)).join('');
    // ── Le brouillon, sur une serviette. ──
    s += Fq(62, 1036, 560, 184, '#ffffff', 10) + C(K.r(69, 1043, 546, 170, 'none', 6, K.o(2.6, 'stroke-dasharray="7 8"', c('bleu')))) + K.t(82, 1066, 'brouillon', 28, { a: 'start', w: 600, f: nb ? '#555' : '#3565a8' }) + K.corr(K.t(342, 1122, FICHE.map(l => dit(haut(l, l[3]))).join(' + ') + ' = ' + dit(total()), 34, { w: 700, f: K.ROUGE }) + K.t(342, 1170, dit(total()) + ' cm = ' + dit(fois(total(), '10')) + ' mm', 34, { w: 700, f: K.ROUGE }));
    // ── Le cadenas : quatre molettes, la somme de contrôle. ──
    s += Fq(56, 1306, 938, 172, nb ? '#fff' : '#f3c14a', 26) + C(K.r(68, 1318, 914, 148, 'none', 18, K.o(3, '', '#b8861f'))) + K.txt(676, 1322, 296, 140, `Somme des chiffres du code : <b>${SOMME}</b>`, { z: 34, w: 600, lh: 1.15, a: 'center', v: 'center' });
    s += K.cases(1336, { x: 362, cote: 112, jeu: 26, z: 82, dessin: (x, y, k) => K.r(x - 7, y - 7, k + 14, k + 14, nb ? '#ddd' : '#c9d3dc', 12, K.o(4)) + K.r(x, y, k, k, '#ffffff', 8, K.o(4)) });
    // Le numéro et la difficulté, sur l'étagère.
    s += Fr(684, 92, 42, c('rouge')) + K.t(684, 96, K.n, 46, { w: 800, f: nb ? '#111' : '#ffffff' }) + K.points(0, 0, { pas: 1, signe: (i, _, p) => K.g(950, 214 - i * 37, K.p('M16 -9q14 0 14 9t-14 8', 'none', K.o(5)) + K.p('M-22 -17H18V4Q18 17 4 17H-8Q-22 17 -22 4Z', p ? (nb ? '#111' : c('bleu')) : '#fff', K.o(3.4, '', nb ? '#777' : E))) });
    s += C(K.grain(.05, '#2c1b3d'));
    return s + K.pied({ z: 21, w: 700 }).replace('<g class="pied">', '<g class="pied">' + K.r(62, 1502, 926, 38, '#ffffff', 10, RIEN)); },
  etapes: ['Du plus petit monde au plus grand, × 2,5 ; dans l’autre sens, × 0,4.', 'Boîte : 9,6 × 2,5 = 24, puis 24 × 2,5 = 60. Bol : 7 × 2,5 = 17,5.', 'Tasse : 22,5 × 0,4 = 9. Tabouret : 125 × 0,4 = 50, puis 50 × 0,4 = 20.', 'La pile : 60 + 17,5 + 9 + 20 = 106,5. C’est 106,5 cm, donc 1 065 mm. Contrôle : 1 + 0 + 6 + 5 = 12.', 'Et le lutin repart les mains vides : le bocal est plus lourd que lui.'] };
const G = (K) => ({ nb: K.nb, f: (h, g = '#ffffff') => K.nb ? g : h, o: (e = 4) => K.o(e) });
/** L'œil du géant, à la fenêtre, et un bout de nez. */
function geant(K) { const { nb, f, o } = G(K); return K.p('M664 338Q716 296 792 330', 'none', K.o(22, '', f('#8a3b22', '#777777'))) + K.ov(730, 416, 54, 46, '#ffffff', o(5)) + K.ro(746, 424, 27, f('#4aa3c9', '#bbbbbb'), o(4)) + K.ro(750, 427, 14, K.encre, RIEN) + K.ro(757, 418, 6, '#ffffff', RIEN) + K.p('M676 416Q730 338 784 416Q730 366 676 416Z', f('#eab086', '#dddddd'), o(4)) + K.p('M930 330Q990 296 1010 320', 'none', K.o(22, '', f('#8a3b22', '#777777'))) + K.ov(968, 416, 50, 46, '#ffffff', o(5)) + K.ro(950, 424, 27, f('#4aa3c9', '#bbbbbb'), o(4)) + K.ro(946, 427, 14, K.encre, RIEN) + K.ro(953, 418, 6, '#ffffff', RIEN) + (nb ? '' : K.ro(700, 560, 44, '#ef8f72', 'stroke="none" opacity=".45"')); }
/** Le bocal de confiture et son cadenas ; le fond en (0, 0), haut de 190. */
function bocal(K) { const { nb, f, o } = G(K); return K.p('M-64 -130C-86 -122 -88 -110 -88 -96V-20Q-88 0 -68 0H68Q88 0 88 -20V-96C88 -110 86 -122 64 -130Z', '#ffffff', o()) + K.p('M-80 -92H80V-20Q80 -8 66 -8H-66Q-80 -8 -80 -20Z', f('#d8344a', '#e4e4e4'), RIEN) + (nb ? '' : [[-50, -66], [-20, -40], [44, -72], [58, -34], [-62, -30], [14, -74]].map(([x, y]) => K.ro(x, y, 9, '#a81d36', RIEN)).join('')) + K.p('M-66 -132L-82 -158Q-60 -168 -40 -160T0 -164T42 -160T82 -158L66 -132Z', f('#ffffff', '#ffffff'), o()) + K.p('M-76 -148L-62 -164M-52 -134L-34 -162M-24 -134L-6 -163M4 -134L22 -163M32 -134L50 -161M58 -136L74 -160', 'none', K.o(5, '', f('#e0384c', '#999999'))) + K.r(-68, -138, 136, 12, f('#ffcb45'), 6, o()) + K.g(0, -44, K.p('M-20 -18V-38A20 20 0 0 1 20 -38V-18', 'none', o(14)) + K.p('M-20 -18V-38A20 20 0 0 1 20 -38V-18', 'none', K.o(6, '', f('#dfe6ec'))) + K.r(-32, -20, 64, 48, f('#ffc53a'), 9, o()) + K.ro(0, 0, 7, K.encre, RIEN) + K.p('M0 2V14', 'none', o(6))); }
// Les quatre objets sont vus de face, sans perspective : leur hauteur se lit donc sur le dessin, h, du sol au dessus. Le bas en (0, 0).
/** La boîte à biscuits du géant. */
function boite(K, h) { const { nb, f, o } = G(K); return K.p(doux([[-156, -h + 40], [156, -h + 40], [156, 0, 20], [-156, 0, 20]], 0), f('#3f7fd0'), o(5)) + K.r(-156, -h * .6, 312, h * .34, f('#fffaf0'), 0, o(4)) + suite(3, i => K.g(-96 + i * 96, -h * .43, K.ro(0, 0, 36, f('#e0a45c', '#e8e8e8'), o()) + [[-12, -11], [11, -15], [15, 8], [-6, 15], [0, -1]].map(([x, y]) => K.ro(x, y, 5, f('#6a3a22', '#555555'), RIEN)).join(''))).join('') + K.r(-166, -h, 332, 46, f('#e0384c', '#dddddd'), 14, o(5)) + (nb ? '' : K.p(`M-138 ${n(-h * .72)}V${n(-h * .63)}M-138 ${n(-h * .2)}V-30M-146 ${n(-h + 14)}H-90`, 'none', K.o(9, 'opacity=".5"', '#ffffff'))); }
/** Le bol du géant, retourné. */
function bol(K, h) { const { nb, f, o } = G(K); return K.p(`M-124 0C-120 ${n(-h * .6)} -78 ${n(-h * .86)} -50 ${n(-h * .88)}H50C78 ${n(-h * .86)} 120 ${n(-h * .6)} 124 0Z`, f('#ffffff'), o(5)) + K.p(`M-121 ${n(-h * .22)}H121L114 ${n(-h * .42)}H-114Z`, f('#3fa866', '#dddddd'), o(3.4)) + K.r(-46, -h, 92, h * .13, f('#ffffff'), 3, o(4)) + (nb ? '' : K.p(`M-84 ${n(-h * .62)}Q-70 ${n(-h * .76)} -54 ${n(-h * .8)}`, 'none', K.o(6, '', '#d9e6f2'))); }
/** La tasse de chez nous, retournée : elle paraît bien petite, sur le bol du géant. */
function tasse(K, h) { const { f, o } = G(K); return K.p(`M30 ${n(-h * .22)}Q58 ${n(-h * .26)} 54 ${n(-h * .56)}T28 ${n(-h * .8)}`, 'none', o(14)) + K.p(`M30 ${n(-h * .22)}Q58 ${n(-h * .26)} 54 ${n(-h * .56)}T28 ${n(-h * .8)}`, 'none', K.o(7, '', f('#ffcb45'))) + K.p(`M-40 0L-32 ${n(-h)}H32L40 0Z`, f('#ffcb45'), o(4.4)) + K.g(0, -h * .5, K.p('M0 -8C-5 -16 -17 -13 -14 -3C-11 5 -3 8 0 13C3 8 11 5 14 -3C17 -13 5 -16 0 -8Z', f('#e0384c', '#bbbbbb'), o(2.8))); }
/** Le tabouret du lutin. */
function tabouret(K, h) { const { f, o } = G(K), B = f('#c98247', '#e4e4e4'); return K.p(`M-40 ${n(-h + 14)}L-54 0H-40L-26 ${n(-h + 14)}ZM40 ${n(-h + 14)}L54 0H40L26 ${n(-h + 14)}Z`, B, o(4)) + K.p(`M-46 ${n(-h * .42)}H46L48 ${n(-h * .3)}H-48Z`, B, o(4)) + K.r(-62, -h, 124, 20, f('#3fa866', '#dddddd'), 9, o(4)); }
/** Le lutin sur la pointe des pieds, les bras vers le bocal ; les pieds en (0, 0), le bonnet à -290, les mains à -372. */
function lutin(K) { const { nb, f, o } = G(K), P = f('#f6c9a2'), V = f('#3fa866', '#dddddd'), R = f('#e0384c', '#bbbbbb'), tube = (d, e, h) => K.p(d, 'none', o(e + 8)) + K.p(d, 'none', K.o(e, '', h));
  let s = tube('M-22 -60V-16', 16, f('#ffffff')) + tube('M22 -60V-16', 16, f('#ffffff')) + (nb ? '' : K.p('M-29 -50H-15M-29 -34H-15M15 -50H29M15 -34H29', 'none', K.o(5, '', '#e0384c')));
  s += [-1, 1].map(g => K.p(`M${g * 11} 0H${g * 40}C${g * 56} -4 ${g * 56} -24 ${g * 44} -24C${g * 40} -16 ${g * 28} -20 ${g * 11} -20Z`, V, o(3.6)) + K.ro(g * 49, -26, 6, f('#ffcb45'), o(2.8))).join('');
  // Les bras tendus, la tunique.
  s += tube('M-28 -122Q-66 -190 -40 -300', 20, V) + tube('M28 -122Q66 -190 40 -300', 20, V) + [-1, 1].map(g => K.p(`M${g * 28} -306C${g * 26} -332 ${g * 36} -344 ${g * 42} -330C${g * 50} -340 ${g * 58} -328 ${g * 52} -306Z`, P, o(3.4))).join('');
  s += K.p('M-36 -140H36L48 -52L30 -62L16 -48L0 -62L-16 -48L-30 -62L-48 -52Z', V, o()) + K.p('M-41 -96H41', 'none', o(13)) + K.p('M-41 -96H41', 'none', K.o(6, '', f('#7a4526', '#888888'))) + K.r(-10, -106, 20, 20, f('#ffcb45'), 4, o(3.2));
  // La tête levée, la langue tirée, le bonnet.
  s += [-1, 1].map(g => K.p(`M${g * 38} -182L${g * 74} -200L${g * 42} -162Z`, P, o(3.6))).join('') + K.p('M-44 -178C-44 -212 -26 -222 0 -222S44 -212 44 -178C44 -148 24 -132 0 -132S-44 -148 -44 -178Z', P, o());
  s += [-1, 1].map(g => K.ro(g * 17, -186, 10, '#ffffff', o(2.8)) + K.ro(g * 17 + 1, -191, 5, K.encre, RIEN)).join('') + K.ro(0, -172, 7, f('#f2a27c'), o(2.8)) + K.p('M-17 -158Q0 -142 17 -158', 'none', o(3.6)) + K.p('M4 -152C4 -140 18 -140 16 -155', f('#ff7f8e', '#dddddd'), o(2.8)) + (nb ? '' : K.ro(-29, -168, 7, '#ff8a7a', 'stroke="none" opacity=".6"') + K.ro(29, -168, 7, '#ff8a7a', 'stroke="none" opacity=".6"'));
  return s + K.p('M-46 -200C-40 -262 -4 -290 34 -276C52 -268 56 -250 60 -238C48 -246 40 -250 32 -246C40 -232 44 -216 46 -200Q0 -222 -46 -200Z', R, o()) + K.p('M-52 -198Q0 -224 52 -198Q56 -184 48 -184Q0 -206 -48 -184Q-56 -184 -52 -198Z', f('#ffffff'), o(3.6)) + K.ro(62, -232, 10, f('#ffffff'), o(3.4)); }
const n = (v) => Math.round(v * 10) / 10;

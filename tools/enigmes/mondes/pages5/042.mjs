// LES PHOTOMATONS — cinq bandes de trois portraits ; chacun tient une ardoise avec une fraction et une lettre. Sur chaque bande deux fractions sont égales : la troisième, restée sans jumelle, donne sa lettre.
// Les pièges : ajouter le même nombre en haut et en bas (un demi et deux tiers ; quatre sixièmes et neuf douzièmes), croire égales deux fractions « à qui il manque une part » (trois quarts, sept huitièmes), renverser la fraction (trois demis, huit douzièmes).
// Unicité : verifier() compare les fractions DESSINÉES par produits en croix et exige une paire, une seule, par bande. Des 243 mots possibles en se trompant, aucun autre n'est au dictionnaire.
import { FR, frac } from '../maths.mjs';
import { RIEN, aplats, etoile, pareil, suite } from '../outils-5-05.mjs';
// Une bande : son client, puis ses trois photos [fraction, lettre, grimace].
const BANDES = [
  ['zoe', [[[1, 2], 'S', 'langue'], [[5, 10], 'B', 'louche'], [[2, 3], 'P', 'cri']]],
  ['max', [[[7, 8], 'I', 'monstre'], [[3, 4], 'U', 'langue'], [[9, 12], 'O', 'canard']]],
  ['papi', [[[8, 20], 'N', 'louche'], [[4, 7], 'T', 'cri'], [[2, 5], 'P', 'langue']]],
  ['dame', [[[4, 6], 'F', 'canard'], [[6, 9], 'L', 'monstre'], [[9, 12], 'R', 'louche']]],
  ['punk', [[[8, 12], 'E', 'cri'], [[3, 2], 'I', 'canard'], [[12, 8], 'U', 'monstre']]]];
const seule = ([, L]) => { const q = [0, 1, 2].filter(i => !L.some((p, j) => j !== i && pareil(p[0], L[i][0]))); if (q.length !== 1) throw new Error(q.length + ' fractions sans jumelle'); return q[0]; };
export default { nom: 'Les photomatons', reponse: 'PITRE', dur: 1, maths: ['reconnaître des fractions égales'], mecanisme: 'une paire et une fraction seule', monde: 'une cabine de photomaton, son rideau et ses bandes de grimaces', source: '5e, chapitre 5',
  police: 'jost', polices: ['bagel-fat-one'], C: { encre: '#1d2233', rideau: '#1c7f86', rideau2: '#125f67', tomate: '#dd3d2b', creme: '#fff4de', moutarde: '#ffc043', rose: '#ff9e8c', ciel: '#9fdad6', corr: '#d4132f' },
  NB: { rideau: '#ffffff', rideau2: '#e9e9e9', tomate: '#d8d8d8', creme: '#ffffff', moutarde: '#ffffff', rose: '#ffffff', ciel: '#ffffff' },
  consigne: 'Sur chaque bande, deux fractions sont égales. Écris la lettre de celle qui reste seule.',
  pouce: 'Par quel nombre multiplier le haut ET le bas pour passer d’une fraction à l’autre ?',
  verifier: () => BANDES.map(b => b[1][seule(b)][1]).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, B = 'bagel-fat-one', { F, R: O, V, Q, T, L, D } = aplats(K, { trait: 3.4 });
    let s = K.fond(c('rideau'));
    // ── Le rideau : de grands plis droits, l'ourlet en vagues, et derrière, des chaussures. ──
    s += nb ? suite(15, i => K.p(`M${-10 + i * 76} 340V1236`, 'none', K.o(2.4, '', '#c4c4c4'))).join('') : K.r(-40, 330, 1130, 920, K.motif('plis', 76, 40, '<rect width="76" height="40" fill="#1c7f86"/><rect x="0" width="22" height="40" fill="#125f67"/><rect x="22" width="9" height="40" fill="#177078"/><rect x="50" width="12" height="40" fill="#2f9aa0"/>'), 0, RIEN);
    // ── Le bas de la cabine : du métal clair, un tapis de caoutchouc. ──
    s += K.p(`M-40 1250${suite(15, i => `q19 -26 38 0t38 0`).join('')}V1640H-40Z`, nb ? '#fff' : '#f7dfb4', K.o(4)) + D(suite(24, i => K.li(-40 + i * 50, 1640, 525 + (i * 50 - 565) * .72, 1262, 2.4, 'opacity=".16"')).join(''));
    s += Q(-40, 1494, 1130, 150, nb ? '#fff' : '#ffc043', 0);
    // ── L'enseigne : une boîte à lumière et ses ampoules. ──
    s += Q(-40, -40, 1130, 384, c('tomate'), 0, '#ffffff') + L('M-40 344H1090', 5);
    s += K.avec(K.fx.ombre(0, 8, 6, .35), Q(66, 42, 918, 134, c('creme'), 34, '#ffffff', 5)) + K.r(80, 56, 890, 106, 'none', 24, K.o(3, '', nb ? '#999' : '#f04e3a'));
    s += suite(30, i => { const x = 100 + i * 29.3; return [49, 169].map(y => K.ro(x, y, 5.5, nb ? '#fff' : '#ffc043', K.o(2.4))).join(''); }).join('');
    s += K.t(525, 112, 'Les photomatons', 96, { F: B, f: nb ? '#111' : '#f04e3a' });
    s += K.ro(118, 262, 46, c('moutarde'), K.o(4.5)) + K.ro(118, 262, 37, 'none', K.o(2.4)) + K.t(118, 263, K.n, 46, { w: 800 });
    s += K.points(872, 262, { pas: 42, signe: (x, y, p) => K.p(`M${x + 5} ${y - 30}L${x - 14} ${y + 5}H${x - 2}L${x - 6} ${y + 30}L${x + 14} ${y - 8}H${x + 2}Z`, p ? (nb ? '#111' : '#ffc043') : nb ? '#fff' : '#c93625', K.o(3.4)) });
    s += K.consigne(186, 179, 642, 162, { z: 42, w: 600, lh: 1.12, a: 'center', v: 'center', f: nb ? '#111' : '#ffffff' });
    // ── Les bandes : la tringle, les pinces, le papier blanc, les trois photos. ──
    const X = (i) => 157 + i * 184, Y0 = 402, PH = 254, FONDS = ['ciel', 'moutarde', 'rose'];
    s += T('M-40 372H1090', 9, '#ffd98f', '#ffffff');
    s += BANDES.map(([qui, L3], i) => { const h = 3 * PH + 24, bon = seule(BANDES[i]);
      let t = K.avec(K.fx.ombre(5, 9, 6, .4, '#06272b'), K.r(-86, 0, 172, h, '#ffffff', 3, K.o(3.4)));
      t += L3.map(([[a, b], l, m], j) => { const y = 12 + j * PH; return K.g(0, y, K.dans(`ph${i}-${j}`, `<rect x="-76" y="0" width="152" height="${PH - 10}" rx="3"/>`, K.r(-76, 0, 152, PH, c(FONDS[(i + j) % 3]), 0, RIEN) + D(suite(6, k => K.r(-76 + k * 28, 0, 9, PH, '#ffffff', 0, 'stroke="none" opacity=".22"')).join('')) + K.g(0, 88, tete(K, qui, m), .98)) + K.r(-76, 0, 152, PH - 10, 'none', 3, K.o(3.4))
        // L'ardoise, tenue à deux mains.
        + K.r(-69, 139, 138, 101, '#ffffff', 8, K.o(4)) + frac(K, -27, 189, a, b, 37, { w: 600 }) + K.r(12, 153, 48, 74, nb ? '#111' : E, 9, RIEN) + K.t(36, 192, l, 43, { w: 800, f: '#ffffff' })
        + [-1, 1].map(g => K.g(g * 72, 178, K.r(-8, -13, 16, 12, peau(K, qui), 6, K.o(2.6)) + K.r(-9, -1, 18, 12, peau(K, qui), 6, K.o(2.6)) + K.r(-8, 11, 16, 12, peau(K, qui), 6, K.o(2.6)))).join('')
        + (j === bon ? K.corr(K.r(5, 146, 62, 88, 'none', 13, K.o(8, '', K.ROUGE))) : K.corr(K.li(-60, 232, -8, 152, 6).replace(/stroke="#[^"]*"/, `stroke="${K.ROUGE}" opacity=".6"`)))); }).join('');
      t += K.p('M-13 -44H13L9 14H-9Z', nb ? '#ddd' : '#e2a55c', K.o(3.2)) + K.li(-11, -20, 11, -20, 3.6);
      return K.g(X(i), Y0, t, 1, [-.35, .3, -.3, .35, -.25][i]); }).join('');
    s += nb ? '' : K.grain(.08, '#1d2233');
    // Les cases : une sous chaque bande ; le tiroir où tombent les photos.
    s += X && suite(5, i => K.p(`M${X(i)} 1208V1244M${X(i) - 13} 1232L${X(i)} 1247L${X(i) + 13} 1232`, 'none', K.o(nb ? 5 : 10, '', nb ? '#111' : '#fff4de')) + D(K.p(`M${X(i)} 1208V1244M${X(i) - 13} 1232L${X(i)} 1247L${X(i) + 13} 1232`, 'none', K.o(5)))).join('');
    return s + K.cases(1292, { cote: 118, jeu: 66, z: 88, F: B, dessin: (x, y, q) => K.r(x - 17, y - 17, q + 34, q + 42, nb ? '#fff' : '#f04e3a', 14, K.o(4)) + K.r(x, y, q, q, '#fff', 6, K.o(4)) }) + K.pied({ z: 20, w: 600 }); },
  etapes: [`Deux fractions sont égales si l’on passe de l’une à l’autre en multipliant le haut et le bas par le même nombre : ${FR(1, 2)} = ${FR(5, 10)}, ${FR(3, 4)} = ${FR(9, 12)}, ${FR(2, 5)} = ${FR(8, 20)}, ${FR(3, 2)} = ${FR(12, 8)}.`, `Plus caché : ${FR(4, 6)} et ${FR(6, 9)} valent toutes les deux ${FR(2, 3)}.`, `Il reste ${FR(2, 3)}, ${FR(7, 8)}, ${FR(4, 7)}, ${FR(9, 12)} et ${FR(8, 12)}. Ajouter le même nombre en haut et en bas, ça ne marche pas !`, 'Et qui fait des grimaces ? Un PITRE.'] };
const PEAU = { zoe: '#f7c79b', max: '#a4683f', papi: '#fbd5b5', dame: '#e3a273', punk: '#f9dcc4' }, peau = (K, q) => K.nb ? '#ffffff' : PEAU[q];
/** Une tête et ses épaules, le visage centré en (0, 0) : le client, puis sa grimace. */
function tete(K, qui, mine) { const nb = K.nb, E = K.encre, f = (h, g = '#ffffff') => nb ? g : h, o = (e = 3.4) => K.o(e), P = peau(K, qui), t2 = (d, e, h) => K.p(d, 'none', o(e + 6.8)) + K.p(d, 'none', K.o(e, '', h)), rien = 'stroke="none"', gonfle = mine === 'louche'; let s = '';
  const NOIR = f('#2b2436', '#333'), ROUX = f('#c4482a', '#999'), GRIS = f('#e9e4ee', '#ffffff'), VERT = f('#3fb56b', '#bbb');
  // Derrière la tête.
  if (qui === 'zoe') s += [-1, 1].map(g => K.ro(g * 40, -52, 23, ROUX, o()) + K.p(`M${g * 40 - 11} -54q11 -11 22 2M${g * 40 - 9} -44q9 -8 18 1`, 'none', o(2.4))).join('') + K.p('M-50 10C-58 -60 58 -60 50 10Z', ROUX, o());
  if (qui === 'dame') s += K.p('M-52 34C-74 0 -54 -34 -46 -52C-52 -92 52 -92 46 -52C54 -34 74 0 52 34Z', NOIR, o());
  if (qui === 'punk') s += K.p('M-14 -34L-34 -62L-16 -58L-18 -84L-2 -66L8 -88L14 -64L34 -76L24 -54L40 -48L16 -32Z', VERT, o());
  if (qui === 'papi') s += [-1, 1].map(g => K.p(`M${g * 38} -14q${g * 26} -18 ${g * 22} 4q${g * 14} 8 ${g * -2} 20q${g * 6} 14 ${g * -14} 10Z`, GRIS, o())).join('');
  // Le cou, les épaules, le costume.
  s += K.r(-15, 34, 30, 34, P, 6, o());
  s += K.p('M-70 90C-70 62 -40 56 -16 54Q0 68 16 54C40 56 70 62 70 90Z', { zoe: f('#ffffff'), max: f('#f04e3a', '#d0d0d0'), papi: f('#3d4f7d', '#c4c4c4'), dame: f('#8c3a78', '#dddddd'), punk: f('#2b2436', '#555') }[qui], o());
  if (qui === 'zoe') s += K.p('M-58 68L-54 90M-38 60L-36 90M38 60L36 90M58 68L54 90', 'none', K.o(6, '', f('#1c7f86', '#999')));
  if (qui === 'papi') s += K.p('M0 60L-20 50V72ZM0 60L20 50V72Z', f('#f04e3a', '#fff'), o(3)) + K.ro(0, 61, 5, f('#f04e3a', '#fff'), o(3));
  if (qui === 'dame') s += K.suite(7, i => K.ro(-24 + i * 8, 56 + 7 * Math.sin(Math.PI * i / 6), 5, f('#ffffff'), o(2.2))).join('');
  if (qui === 'punk') s += K.suite(5, i => K.p(`M${-25 + i * 10} 56l5 -13l5 13Z`, f('#ffffff'), o(2.2))).join('');
  // Les oreilles et la tête ; les joues gonflées en font partie.
  s += [-1, 1].map(g => K.ro(g * 45, 2, 10, P, o())).join('');
  s += gonfle ? K.p('M0 -50C30 -50 44 -30 43 -8C62 0 62 40 34 42Q16 50 0 50Q-16 50 -34 42C-62 40 -62 0 -43 -8C-44 -30 -30 -50 0 -50Z', P, o()) : K.p('M0 -50C32 -50 46 -28 44 2C42 34 24 50 0 50C-24 50 -42 34 -44 2C-46 -28 -32 -50 0 -50Z', P, o());
  if (!nb && mine !== 'monstre') s += [-1, 1].map(g => K.ov(g * (gonfle ? 38 : 29), gonfle ? 20 : 16, 10, 7, '#ff7a5c', 'stroke="none" opacity=".45"')).join('');
  // ── La grimace. ──
  const oeil = (x, y, r, dx = 0, dy = 0, p = r * .42) => K.ro(x, y, r, '#ffffff', o(3)) + K.ro(x + dx, y + dy, p, E, rien), Y = -8;
  if (mine === 'langue') s += K.p('M-28 -7Q-17 -19 -6 -7M-28 -26Q-18 -30 -6 -24', 'none', o(4)) + oeil(17, Y, 14, 2, 1) + K.p('M6 -32Q20 -42 32 -29', 'none', o(4.4)) + K.p('M-24 16Q2 34 27 12Q22 40 0 38Q-18 36 -24 16Z', f('#7c1d2c', '#444'), o(3)) + K.p('M-5 25Q5 30 16 23V44Q15 58 5 58Q-5 58 -5 44Z', f('#ff8178', '#ddd'), o(3)) + K.li(5.5, 32, 5.5, 45, 2.6);
  if (mine === 'louche') s += oeil(-16, Y, 14, 7, 2) + oeil(16, Y, 14, -7, 2) + K.p('M-30 -28Q-18 -36 -6 -26M30 -28Q18 -36 6 -26', 'none', o(4.4)) + K.ov(0, 27, 8, 6, f('#d2503f', '#999'), o(3)) + K.p('M-12 20q4 -4 7 0M12 20q-4 -4 -7 0', 'none', o(2.4));
  if (mine === 'cri') s += oeil(-17, Y - 2, 15, 0, 0, 4) + oeil(17, Y - 2, 15, 0, 0, 4) + K.p('M-32 -32Q-20 -44 -7 -34M32 -32Q20 -44 7 -34', 'none', o(4.4)) + K.p('M0 11C16 11 22 20 21 30C20 42 10 46 0 46C-10 46 -20 42 -21 30C-22 20 -16 11 0 11Z', f('#7c1d2c', '#444'), o(3.2)) + K.p('M-15 14Q0 8 15 14L13 21Q0 17 -13 21Z', '#ffffff', o(2.2)) + K.ov(0, 39, 11, 6, f('#ff8178', '#ddd'), rien);
  if (mine === 'monstre') s += K.p('M-29 -16L-10 -8L-29 0M29 -16L10 -8L29 0', 'none', o(4.6)) + K.p('M-31 -30L-10 -22M31 -30L10 -22', 'none', o(4.4)) + K.p('M-35 17Q0 8 35 17Q32 40 0 39Q-32 40 -35 17Z', f('#7c1d2c', '#444'), o(3.2)) + K.p('M-31 18Q0 10 31 18L30 26Q0 20 -30 26Z', '#ffffff', o(2.4)) + K.p('M-18 15V23M-6 13V22M6 13V22M18 15V23', 'none', o(2)) + K.ov(0, 35, 14, 5, f('#ff8178', '#ddd'), rien) + [-1, 1].map(g => t2(`M${g * 72} 44Q${g * 56} 34 ${g * 36} 27`, 8, P)).join('');
  if (mine === 'canard') s += [-1, 1].map(g => oeil(g * 17, Y, 13, 4, 2) + K.p(`M${g * 17 - 14} ${Y}A14 14 0 0 1 ${g * 17 + 14} ${Y}Z`, f(qui === 'dame' ? '#9fdad6' : P, '#ddd'), o(3))).join('') + K.p('M-30 -27H-6M6 -34Q20 -42 31 -30', 'none', o(4.4)) + K.p('M-17 26C-14 12 -6 14 0 19C6 14 14 12 17 26C14 42 -14 42 -17 26Z', f('#e8503f', '#bbb'), o(3)) + K.p('M-17 26Q0 32 17 26', 'none', o(2.8)) + K.p('M-30 20q6 6 5 14M30 20q-6 6 -5 14', 'none', o(2.4));
  if (!['monstre'].includes(mine) || qui === 'papi') s += K.p(qui === 'papi' ? 'M-9 2Q-11 13 0 13Q11 13 9 2' : 'M-4 5Q0 11 5 5', qui === 'papi' ? P : 'none', o(3));
  // Devant : la frange, la casquette, les lunettes, la moustache.
  if (qui === 'zoe') s += K.p('M-46 -6C-52 -62 52 -62 46 -6Q36 -14 32 -32Q20 -24 4 -34Q-12 -22 -30 -32Q-36 -16 -46 -6Z', ROUX, o());
  if (qui === 'max') s += K.p('M-47 -22C-46 -66 46 -66 47 -22Q0 -38 -47 -22Z', f('#ffc043', '#ddd'), o()) + K.p('M-46 -24Q0 -40 46 -24L62 -14Q30 -34 -46 -24Z', f('#f04e3a', '#999'), o()) + K.ro(0, -54, 4, f('#f04e3a', '#999'), o(2.4)) + [[-26, 10], [-34, 15], [-25, 18], [27, 10], [35, 15], [26, 18]].map(([x, y]) => K.ro(x, y, 1.9, f('#5f3517', '#111'), rien)).join('');
  if (qui === 'papi') s += K.p('M0 13C-8 4 -30 8 -40 20C-26 28 -8 26 0 18C8 26 26 28 40 20C30 8 8 4 0 13Z', GRIS, o(3)) + K.p('M-14 -42Q-4 -48 6 -45', 'none', K.o(3, '', f('#ffffff', '#bbb')));
  if (qui === 'dame') s += K.p('M-45 -14C-46 -54 -20 -50 4 -50C30 -50 48 -46 45 -14C38 -34 20 -38 -8 -38Q-34 -36 -45 -14Z', NOIR, o()) + K.p('M-30 -66Q0 -82 28 -68M-34 -56Q0 -70 34 -56', 'none', K.o(2.6, '', f('#6b5f80', '#aaa'))) + [-1, 1].map(g => K.p(`M${g * 2} -10Q${g * 2} -22 ${g * 16} -22L${g * 41} -32Q${g * 40} 8 ${g * 18} 8Q${g * 3} 8 ${g * 2} -10Z`, 'none', K.o(5, '', f('#f04e3a', '#111'))) + K.ro(g * 46, 17, 5.5, f('#ffc043'), o(2.6))).join('') + K.p('M31 25h.1', 'none', K.o(6));
  if (qui === 'punk') s += K.p('M-43 -12Q-44 -38 -22 -46M43 -12Q44 -38 22 -46', 'none', K.o(3, 'stroke-dasharray="1 6"', E)) + K.p('M46 8v7', 'none', o(3)) + K.p(etoile(46, 20, 8), f('#ffc043'), o(2.4)) + K.p('M-12 -36q4 4 12 3', 'none', o(2.4));
  return s; }

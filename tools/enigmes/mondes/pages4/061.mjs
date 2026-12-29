// LA TABLE GRIGNOTÉE — un tableau de multiplication en biscuit, un trou par colonne. On calcule le nombre mangé, on cherche la souris qui le tient, et sa lettre va sous la colonne.
// Les pièges : 7 × 4 qu'on croit 24, 8 × 5 qu'on compte 45 : ces deux morceaux-là existent, et leurs lettres ne vont pas. La ligne des 2, entière, aide à retrouver celle des 4.
// L'unicité : verifier() recalcule chaque trou, exige un seul trou par colonne et une seule souris par nombre.
import { alea, boucle, etoile, festons, pinceau, suite } from '../outils-4F.mjs';
const COLS = [3, 4, 6, 7, 8, 9], LIGS = [2, 3, 4, 5], TROUS = [[3, 4], [4, 5], [6, 3], [7, 4], [8, 5], [9, 3]];
const SOURIS = [[28, 'T'], [12, 'M'], [45, 'N'], [18, 'I'], [40, 'R'], [24, 'O'], [27, 'E'], [20, 'A']];
const X0 = 78, LE = 116, LC = 129, Y0 = 734, HE = 88, HL = 114, cx = (i) => X0 + LE + LC * (i + .5), cy = (j) => Y0 + HE + HL * (j + .5);
export default { nom: 'La table grignotée', reponse: 'MAITRE', dur: 2, maths: ['tables de 2 à 5', 'lire un tableau à double entrée'], mecanisme: 'les trous d’une table de multiplication', monde: 'une école de souris, pupitres en boîtes d’allumettes et tableau en biscuit', source: 'classe 61',
  police: 'fredoka', polices: ['bagel-fat-one'], C: { encre: '#3a1f14', mur: '#4aa3c2', mur2: '#3a8fb0', bas: '#256f8f', biscuit: '#f2b95c', biscuit2: '#d98f35', clair: '#fbd88f', choco: '#6b3420', creme: '#fff6df', rouge: '#e4553f', corr: '#c21f4e' }, NB: { mur: '#ffffff', biscuit: '#ffffff', choco: '#ffffff', creme: '#ffffff' },
  consigne: 'Les souris ont croqué le tableau ! Calcule les nombres mangés. Sous chaque colonne, écris la lettre de la souris qui a le bon.', pouce: 'Le nombre du haut fois celui de gauche. Pour la ligne du 4, double la ligne du 2.',
  verifier() { return COLS.map((c, i) => { const t = TROUS.filter(q => q[0] === c); if (t.length !== 1) throw new Error('colonne ' + c); const S = SOURIS.filter(q => q[0] === t[0][0] * t[0][1]); if (S.length !== 1) throw new Error('trou ' + t[0]); return S[0][1]; }).join(''); },
  feuille(K) { const nb = K.nb, E = K.encre, { F, R, V, Q, S, SR, T, L } = pinceau(K), G = 'bagel-fat-one', q = alea(5);
    // ── La classe : un mur bleu, ses planches, une frise de fromages. ──
    let s = K.fond(nb ? '#fff' : K.degrade('mur', [[0, '#5fb7d3'], [.5, '#4aa3c2'], [1, '#3a8fb0']]));
    s += nb ? '' : suite(12, i => K.r(-30 + i * 94, -30, 3, 780, '#2f7f9f', 0, 'opacity=".35"')).join('') + K.r(-30, 330, 1110, 1280, '#2b7a99', 0, 'opacity=".28"');
    // Le titre, en pâte à biscuit, et sa première lettre déjà mordue.
    const titre = (x, y, t, z, a) => K.g(x, y, K.decor(K.t(5, 9, t, z, { F: G, a: 'start', f: nb ? '#bbb' : '#1d566f', halo: nb ? '#bbb' : '#1d566f', he: 20 })) + K.t(0, 0, t, z, { F: G, a: 'start', f: nb ? '#fff' : K.degrade('pate', [[.15, '#ffe3a0'], [.6, '#f6bd5e'], [1, '#e79b3c']]), halo: E, he: 17 }), 1, a);
    // (La boîte de cette écriture est moitié plus haute que ses lettres : le contrôle croirait que les deux lignes se touchent, d'où K.decor.)
    s += K.decor(titre(76, 92, 'La table', 98, -3) + titre(166, 170, 'grignotée', 102, -3));
    if (!nb) s += [[94, 80], [140, 110], [243, 77], [318, 106], [420, 70], [216, 180], [334, 192], [446, 168], [566, 173], [619, 142]].map(([x, y]) => K.ro(x, y, 4, '#a8641f', '')).join('');
    // Les miettes qui tombent du titre.
    s += suite(9, i => F(`M${q(640, 760).toFixed(0)} ${q(176, 216).toFixed(0)}l${q(6, 13).toFixed(0)} -5l5 8l-9 7Z`, 'biscuit', '#fff', 2.4)).join('');
    // La maîtresse, ses lunettes et sa baguette ; le numéro sur son ardoise ; la difficulté en fromages.
    s += K.g(800, 216, souris(K, { poil: '#b9b2c4', robe: '#e4553f', lunettes: 1, maitre: 1 }), 1.32);
    s += K.g(920, 112, F('M-56 -48H56Q62 -48 62 -42V42Q62 48 56 48H-56Q-62 48 -62 42V-42Q-62 -48 -56 -48Z', '#b56a35', '#ddd') + Q(-50, -37, 100, 74, '#274b45', 4, '#fff') + K.t(0, 2, K.n, 60, { w: 800, f: nb ? '#111' : '#fff6df' }), 1, 4);
    s += K.points(876, 196, { pas: 44, signe: (x, y, p) => F(`M${x - 18} ${y + 10}V${y - 3}L${x + 14} ${y - 14}Q${x + 20} ${y - 8} ${x + 18} ${y - 3}V${y + 10}Z`, p ? '#ffcf3f' : '#ffffff', p ? '#111' : '#fff', 3.2) + (p ? K.ro(x - 5, y + 4, 3.4, nb ? '#fff' : '#d1901a', '') + K.ro(x + 9, y + 2, 2.6, nb ? '#fff' : '#d1901a', '') : '') });
    // La consigne, sur une feuille de cahier.
    s += (nb ? '' : K.p('M72 240L980 232L986 384L66 389Z', '#1d566f', 'opacity=".45" transform="translate(5 8)"')) + F('M70 240L980 232L984 384L66 389Z', 'creme') + (nb ? '' : K.p('M104 241L101 387', 'none', K.o(3, '', '#f0a39a')));
    s += K.consigne(114, 238, 856, 144, { z: 42, lh: 1.12, w: 500, a: 'center', v: 'center' });
    // ── Huit élèves, chacun à sa boîte d'allumettes, son morceau de biscuit en main. ──
    const POIL = ['#c9c2d2', '#b98d6c', '#e9dfd2', '#a7a9b8', '#d8b48f', '#c9c2d2', '#b98d6c', '#e9dfd2'], ROBE = ['#e4553f', '#3fa27a', '#f0a52c', '#7a5bb0', '#3fa27a', '#f0a52c', '#7a5bb0', '#e4553f'];
    const poste = (i) => { const [n, l] = SOURIS[i], x = 72 + (i % 4) * 230, y = i < 4 ? 404 : 567; let t = nb ? '' : K.ov(x + 108, y + 152, 116, 9, '#1d566f', 'opacity=".5"');
      t += K.g(x + 54, y + 118, souris(K, { poil: POIL[i], robe: ROBE[i], noeud: i % 3 === 1, regard: 1 }), 1);
      // Le morceau : un carré de biscuit, ses dents sur trois côtés, le bord mangé en haut à gauche.
      t += K.g(x + 156, y + 54, F('M-56 -18Q-44 -20 -43 -32Q-30 -30 -28 -42Q-18 -34 -8 -44Q4 -36 14 -44Q26 -36 36 -44Q48 -38 55 -42Q50 -30 58 -20Q50 -8 58 2Q50 12 57 24Q50 34 55 44Q44 40 34 46Q24 38 12 46Q0 38 -10 46Q-22 38 -32 46Q-42 40 -56 43Q-52 32 -58 22Q-50 10 -57 0Q-52 -8 -56 -18Z', 'biscuit') + S('M-50 30Q0 42 50 30L52 42Q0 40 -50 40Z', 'biscuit2') + K.t(1, 3, n, 60, { w: 800 }), 1, i % 2 ? 4 : -4);
      // Les pattes, puis le pupitre.
      t += V(x + 98, y + 84, 11, 9, POIL[i], '#fff', 3) + Q(x, y + 104, 216, 50, i % 2 ? '#e4553f' : '#f0c04a', 5) + (nb ? '' : K.r(x + 4, y + 108, 208, 8, '#fff', 3, 'opacity=".35"')) + Q(x + 8, y + 120, 40, 26, '#7a4a34', 3, '#ddd', 2.6) + Q(x + 168, y + 120, 40, 26, '#7a4a34', 3, '#ddd', 2.6) + V(x + 108, y + 128, 50, 32, 'creme', '#fff') + K.t(x + 108, y + 130, l, 48, { w: 800 }); return t; };
    s += suite(8, poste).join('');
    s += K.corr(SOURIS.map(([n], i) => TROUS.some(t => t[0] * t[1] === n) ? K.r(68 + (i % 4) * 230, (i < 4 ? 404 : 567) - 2, 224, 160, 'none', 16, K.o(7, '', K.ROUGE)) : '').join(''));
    // ── Le tableau : un biscuit géant, ses dents, ses trous de piqûre, sa bande de chocolat. ──
    const W = LE + LC * 6, H = HE + HL * 4;
    s += (nb ? '' : K.p(festons(X0 - 6, Y0 + 6, W, H, 43), '#1d566f', 'opacity=".55" transform="translate(6 10)"')) + F(festons(X0, Y0, W, H, 43), nb ? '#fff' : K.degrade('bis', [[0, '#f8c871'], [.7, '#efb155'], [1, '#e19c40']]), '#fff', 5);
    s += F(`M${X0 + 8} ${Y0 + 8}H${X0 + W - 8}V${Y0 + HE - 4}H${X0 + LE - 4}V${Y0 + H - 8}H${X0 + 8}Z`, 'choco', '#e4e4e4', 3.6) + S(`M${X0 + 14} ${Y0 + 14}H${X0 + W - 14}V${Y0 + 22}H${X0 + 22}V${Y0 + H - 14}H${X0 + 14}Z`, '#8d4a2f');
    s += K.t(X0 + LE / 2, Y0 + HE / 2 + 4, '×', 74, { w: 800, f: nb ? '#111' : '#fbd88f' }) + COLS.map((c, i) => K.t(cx(i), Y0 + HE / 2 + 5, c, 66, { w: 800, f: nb ? '#111' : '#fff6df' })).join('') + LIGS.map((l, j) => K.t(X0 + LE / 2, cy(j) + 4, l, 66, { w: 800, f: nb ? '#111' : '#fff6df' })).join('');
    // Les carreaux, creusés dans la pâte, et les nombres.
    s += suite(5, i => K.li(X0 + LE + LC * (i + 1), Y0 + HE + 6, X0 + LE + LC * (i + 1), Y0 + H - 12, 3.4).replace(E, nb ? '#111' : '#b06f26')).join('') + suite(3, j => K.li(X0 + LE + 4, Y0 + HE + HL * (j + 1), X0 + W - 12, Y0 + HE + HL * (j + 1), 3.4).replace(E, nb ? '#111' : '#b06f26')).join('');
    if (!nb) s += suite(7, i => suite(5, j => K.ro(X0 + LE + LC * i + (i ? 0 : 12), Y0 + HE + HL * j + (j ? 0 : 10), 4.6, '#a8641f', '')).join('')).join('');
    const croc = (x, y, g) => { const r = alea(g), n = 13, P = suite(n, i => { const a = i * 2 * Math.PI / n, k = 1 + r(-.05, .05), c = Math.cos(a), v = Math.sin(a), m = (z) => Math.sign(z) * Math.abs(z) ** .62; return [x + 59 * k * m(c), y + 52 * k * m(v)]; }); return 'M' + P.map((p, i) => { const b = P[(i + 1) % n], u = Math.hypot(b[0] - p[0], b[1] - p[1]) * .56; return `${i ? '' : p.map(v => v.toFixed(1)).join(' ')}A${u.toFixed(1)} ${u.toFixed(1)} 0 0 1 ${b.map(v => v.toFixed(1)).join(' ')}`; }).join('') + 'Z'; };
    s += COLS.map((c, i) => LIGS.map((l, j) => TROUS.some(t => t[0] === c && t[1] === l) ? F(croc(cx(i), cy(j) + 1, i * 7 + j + 3), '#c98436', '#fff', 4) + F(croc(cx(i) + 3, cy(j) + 5, i * 7 + j + 3), '#fffdf6', '#fff', 0).replace(/^.*$/, m => nb ? '' : m) + K.corr(K.t(cx(i), cy(j) + 5, c * l, 58, { w: 800, f: K.ROUGE })) : K.t(cx(i), cy(j) + 4, c * l, 58, { w: 700 })).join('')).join('');
    // ── L'estrade, et les cases : un sucre sous chaque colonne. ──
    s += Q(-40, 1318, 1130, 300, '#8a4a2b', 0, '#fff') + S('M-40 1322H1090V1336H-40Z', '#b06a3f') + (nb ? '' : suite(9, i => K.r(-40 + i * 132, 1330, 3, 300, '#6b3420', 0, 'opacity=".6"')).join(''));
    s += COLS.map((c, i) => L(`M${cx(i)} 1318V1338M${cx(i) - 9} 1330L${cx(i)} 1341L${cx(i) + 9} 1330`, 5, nb ? '#111' : '#fbd88f')).join('');
    return s + K.cases(1356, { x: cx(2.5), cote: 106, jeu: LC - 106, z: 78, F: G, dessin: (x, y, c) => (nb ? '' : K.r(x - 4, y + 6, c + 12, c + 8, '#4d2415', 14, 'opacity=".6"')) + F(`M${x} ${y + 8}Q${x} ${y} ${x + 8} ${y}H${x + c - 8}Q${x + c} ${y} ${x + c} ${y + 8}V${y + c - 8}Q${x + c} ${y + c} ${x + c - 8} ${y + c}H${x + 8}Q${x} ${y + c} ${x} ${y + c - 8}Z`, '#ffffff') }) + K.g(118, 1412, miettes(K)) + K.pied({ z: 20, w: 600, f: nb ? '#111' : '#fff0cf' }); },
  etapes: ['Une colonne à la fois : 3 × 4 = 12, 4 × 5 = 20, 6 × 3 = 18, 7 × 4 = 28, 8 × 5 = 40 et 9 × 3 = 27.', 'Chaque nombre mangé mène à une souris, et chaque souris à une lettre. Le maître, lui, n’a eu que les miettes.'] };
/** Un tas de miettes, à côté des cases. */
function miettes(K) { const { F } = pinceau(K); return F('M-40 30Q-34 10 -18 12Q-8 -10 8 4Q26 0 28 16Q42 20 40 30Z', '#f2b95c') + F('M-30 -6l12 -6l6 10l-12 6Z', '#f2b95c', '#fff', 3) + F('M22 -20l10 2l-2 11l-10 -3Z', '#f2b95c', '#fff', 3); }
/** Une souris assise, coupée à la taille : le bas du corps en (0, 0). */
function souris(K, o = {}) { const nb = K.nb, { F, R, V, S, SR, T, L } = pinceau(K), P = nb ? (o.poil === '#b98d6c' ? '#d2d2d2' : o.poil === '#a7a9b8' ? '#e6e6e6' : '#ffffff') : o.poil, gr = P, r = '#f29aa0'; let s = '';
  if (o.maitre) s += T('M30 -30Q58 -40 66 -72', 11, P, '#fff', 3) + L('M62 -58L92 -132', 6, '#8a4a2b');
  s += F('M-34 4Q-40 -34 0 -38Q40 -34 34 4Z', o.robe, '#ddd') + (o.maitre ? F('M-13 -36L0 -18L13 -36Z', '#fff6df', '#fff', 3) : '');
  s += [-1, 1].map(k => R(k * 33, -96, 25, P, gr) + SR(k * 33, -94, 15, r, '#e4e4e4')).join('') + F('M-37 -76C-38 -102 -18 -112 0 -112C18 -112 38 -102 37 -76C36 -54 16 -38 0 -36C-16 -38 --36 -54 -37 -76Z', P, gr);
  s += S('M-20 -52C-16 -64 16 -64 20 -52C16 -42 6 -37 0 -36C-6 -37 -16 -42 -20 -52Z', '#ffffff', undefined, 'opacity=".55"');
  const dx = o.regard ? 2.5 : 0; s += [-14, 14].map(x => K.ov(x, -80, 8, 9.5, '#fff', K.o(2.4)) + K.ro(x + dx, -78, 4.8, K.encre, '') + K.ro(x + dx - 1.6, -80.4, 1.6, '#fff', '')).join('') + K.ov(0, -61, 6.5, 5, nb ? '#111' : '#e4553f', K.o(2.4)) + L('M-6 -51Q0 -46 6 -51', 3) + L('M-22 -60L-44 -64M-22 -54L-43 -51M22 -60L44 -64M22 -54L43 -51', 2.4);
  if (o.lunettes) s += [-14, 14].map(x => K.ro(x, -80, 13.5, 'none', K.o(3.4))).join('') + L('M-1 -82H1', 3.4) + F('M-16 -110Q0 -130 16 -110Q8 -104 0 -106Q-8 -104 -16 -110Z', '#8a4a2b', '#ddd', 3);
  if (o.noeud) s += F('M0 -110L-18 -122V-100ZM0 -110L18 -122V-100Z', '#f0c04a', '#ddd', 3) + R(0, -111, 5, '#f0c04a', '#ddd', 3);
  return s; }

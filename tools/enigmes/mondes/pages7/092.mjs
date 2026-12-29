// QUATRIÈME LARRON — cinq fromages, cinq tableaux de proportionnalité à deux lignes et deux colonnes ; un nombre sur quatre a été volé. On le calcule (coefficient, ou produit en croix), et l'on reconnaît le voleur à son numéro.
// Le piège : ajouter la même chose au lieu de multiplier (4 devient 6, « donc 14 devient 16 »). Les cinq numéros de ces erreurs sont dans la rangée de suspects, avec leur lettre.
// Unicité : verifier() calcule le quatrième nombre en entiers à partir des trois nombres dessinés, et cherche le seul suspect qui le porte. Toutes les suites d'erreurs ont été passées au dictionnaire : aucun autre mot.
import { RIEN, crayon, cerne, donne, exige, pareil, pastille, seul, signes, suite, titre } from '../outils-7-10.mjs';
const FROMAGES = [['4', '14', '6', '?'], ['3', '?', '12', '28'], ['5', '8', '?', '32'], ['6', '9', '8', '?'], ['?', '14', '9', '21']], SUSPECTS = [['12', 'O'], ['29', 'B'], ['6', 'N'], ['16', 'S'], ['7', 'O'], ['2', 'R'], ['21', 'C'], ['19', 'I'], ['20', 'T'], ['11', 'U']];
/** Le quatrième nombre : le voisin de ligne, multiplié par le voisin de colonne, divisé par celui d'en face. */
const vole = (T) => { const i = T.indexOf('?'); exige(T.filter(v => v === '?').length === 1, 'un seul trou'); return donne([T[3 - i], T[i ^ 1]], T[i ^ 2]); }, voleur = (T) => seul(SUSPECTS, ([n]) => pareil(n, vole(T)), 'le voleur ' + vole(T));
export default { nom: 'Quatrième larron', reponse: 'COTON', dur: 1, maths: ['quatrième proportionnelle : coefficient ou produit en croix'], mecanisme: 'le nombre volé, puis le voleur', monde: 'une séance d’identification au commissariat, dix rats déguisés et un chat inspecteur', source: '4e, chapitre 10',
  police: 'poppins', polices: ['ultra'], C: { encre: '#161a35', nuit: '#2b3a86', nuit2: '#35479c', mur: '#cfe6ec', mur2: '#a9cfd9', gruyere: '#ffcb3d', gruyere2: '#f2a72b', creme: '#fff7e0', rat: '#cdc3dc', rat2: '#e6cfae', rat3: '#b9c9d6', rose: '#f6a6b4', rouge: '#dd3f4c', chat: '#ee9a4d', corr: '#c8102e' },
  NB: { nuit: '#ffffff', nuit2: '#ffffff', mur: '#ffffff', mur2: '#cccccc', gruyere: '#ffffff', gruyere2: '#dddddd', creme: '#ffffff', rat: '#ffffff', rat2: '#ffffff', rat3: '#ffffff', rose: '#dddddd', rouge: '#cccccc', chat: '#dddddd' },
  consigne: 'Chaque fromage est un tableau de proportionnalité. Calcule le nombre volé : c’est celui du voleur. Écris sa lettre.',
  pouce: 'Par combien multiplie-t-on pour passer d’une ligne, ou d’une colonne, à l’autre ?',
  verifier: () => FROMAGES.map(T => voleur(T)[1]).join(''),
  marque: (K, i) => pastille(K, 0, 0, i + 1, 26, { f: K.c('rouge'), t: '#ffffff', z: 36, dy: 2 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4.4), { F, Fr, Fv, Fq, D, C, T } = cr;
    let s = K.fond(c('nuit')) + C(suite(8, i => K.p(`M${-200 + i * 190} -40L${-20 + i * 190} -40L${-420 + i * 190} 800L${-600 + i * 190} 800Z`, c('nuit2'), RIEN)).join(''));
    // ── L'en-tête : le titre, la plaque du numéro, trois empreintes de souris pour la difficulté. ──
    s += titre(K, 66, 100, 'Quatrième', 78, { F: 'ultra', a: 'start', f: c('gruyere'), bord: E, be: 14, ombre: E, dx: 4, dy: 6 }) + titre(K, 66, 188, 'larron', 78, { F: 'ultra', a: 'start', f: c('gruyere'), bord: E, be: 14, ombre: E, dx: 4, dy: 6 });
    s += K.g(886, 112, D('M-60 -40L0 -74L60 -40', 4) + Fq(-88, -44, 176, 96, '#ffffff', 8, '#ffffff', 5) + K.t(0, 6, K.n, 70, { F: 'ultra' }), 1, 3);
    s += signes(K, 484, 186, 66, (p) => F('M-22 20L22 20L22 -6L-6 -20Z', p ? c('gruyere') : nb ? '#ffffff' : c('nuit'), p ? '#555555' : '#ffffff', 3.6).replace(`stroke="${E}"`, `stroke="${nb ? '#111' : c('gruyere')}"`));
    s += K.consigne(66, 236, 918, 152, { z: 42, w: 500, lh: 1.17, f: nb ? '#111' : '#ffffff', css: 'letter-spacing:-.6px' });
    // ── Cinq tranches de gruyère. ──
    s += FROMAGES.map((t, i) => { const x = 88 + (i % 3) * 309, y = 408 + Math.floor(i / 3) * 192; return tranche(x, y, t, i); }).join('');
    // ── Le mur des suspects : des lignes pour la taille, dix rats. ──
    s += Fq(-40, 800, 1130, 526, c('mur'), 0) + suite(9, i => K.p(`M-30 ${848 + i * 54}H1090`, 'none', K.o(i % 2 ? 2.4 : 5, '', c('mur2')))).join('') + K.g(842, 800, inspecteur(K, cr), 1.02);
    s += Fq(-40, 798, 1130, 14, c('rouge'), 0, '#cccccc');
    s += SUSPECTS.map(([n, l], i) => { const x = 158 + (i % 5) * 183.5, y = 916 + Math.floor(i / 5) * 252, bon = FROMAGES.some(t => voleur(t)[0] === n); return K.g(x, y, rat(K, cr, i)) + Fq(x - 78, y + 58, 156, 74, '#ffffff', 8) + K.t(x - 34, y + 97, n, 47, { w: 700 }) + pastille(K, x + 39, y + 95, l, 29, { f: c('creme'), z: 42 }) + [-1, 1].map(q => Fv(x + q * 75, y + 78, 10, 14, c('rose'), '#ffffff', 3.6)).join('') + (bon ? cerne(K, `M${x - 78} ${y + 66}q0 -8 8 -8h140q8 0 8 8v58q0 8 -8 8h-140q-8 0 -8 -8Z`, 7) : ''); }).join('');
    s += K.cases(1386, { cote: 104, jeu: 48, rx: 12, z: 78, marque: 30 });
    return s + K.pied({ w: 500, z: 19, f: nb ? '#111' : '#ffffff' });
    /** Une tranche, 270 × 166 : deux lignes, deux colonnes ; le nombre volé laisse une morsure. */
    function tranche(x, y, t, i) { const W = 264, H = 160, m = t.indexOf('?'), X = (k) => x + 68 + (k % 2) * 128, Y = (k) => y + 42 + (k > 1 ? 78 : 0);
      let g = F(`M${x} ${y + 10}V${y + H + 16}H${x + W}V${y + 10}Z`, c('gruyere2'), '#dddddd') + Fq(x, y, W, H, c('gruyere'), 10);
      g += C([[12, 80, 9], [W - 16, 24, 7], [W - 14, 130, 8], [134, 150, 7], [120, 12, 6]].map(([a, b, r]) => K.ro(x + a, y + b, r, c('gruyere2'), RIEN)).join('')) + D(`M${x + W / 2} ${y + 4}V${y + H - 4}M${x + 4} ${y + H / 2}H${x + W - 4}`, 4);
      g += t.map((v, k) => v === '?' ? F(suite(12, j => { const a = j * Math.PI / 6, a2 = a + Math.PI / 6, p = (q, r) => `${(X(k) + r * 1.32 * Math.cos(q)).toFixed(1)} ${(Y(k) + r * Math.sin(q)).toFixed(1)}`; return (j ? '' : 'M' + p(a, 31)) + `Q${p((a + a2) / 2, 43)} ${p(a2, 31)}`; }).join('') + 'Z', '#ffffff') + (K.sol ? K.t(X(k), Y(k) + 3, vole(t), 48, { w: 700, f: K.ROUGE }) : K.t(X(k), Y(k) + 3, '?', 50, { w: 700 })) : K.t(X(k), Y(k) + 3, v, 50, { w: 700 })).join('');
      return g + pastille(K, x + 2, y + 6, i + 1, 27, { f: c('rouge'), t: '#ffffff', z: 38, dy: 2 }); } },
  etapes: ['On cherche un coefficient. 1 : 4 × 1,5 = 6, donc 14 × 1,5 = 21 (C). 2 : 3 × 4 = 12, donc 28 : 4 = 7 (O). 3 : 8 × 4 = 32, donc 5 × 4 = 20 (T).', 'Ou un produit en croix. 4 : 9 × 8 = 72, et 72 : 6 = 12 (O). 5 : 14 × 9 = 126, et 126 : 21 = 6 (N).', 'Ajouter donne 16, 19, 29, 11 et 2 : cinq rats innocents (pour une fois). Le mot est COTON.'] };
/** Un rat de face, son loup et son déguisement ; le menton en (0, 54), les épaules derrière la pancarte. */
function rat(K, { F, Fr, Fv, Fq, D, C }, i) { const c = K.c, nb = K.nb, E = K.encre, P = c(['rat', 'rat2', 'rat3'][(i * 2 + (i > 4 ? 1 : 0)) % 3]), R = c('rouge'); let s = '';
  s += F('M-66 132C-70 70 -46 44 0 44S70 70 66 132Z', '#ffffff') + [0, 1, 2].map(k => D(`M${-60 + k * 2} ${74 + k * 20}Q0 ${60 + k * 20} ${60 - k * 2} ${74 + k * 20}`, 8, nb ? '#999999' : c('nuit'), '#999999')).join('');
  s += [-1, 1].map(q => Fr(q * 48, -44, 27, P, '#ffffff') + Fr(q * 48, -44, 14, c('rose'), '#dddddd', 3)).join('');
  s += F('M0 -66C42 -66 58 -34 56 -4C54 30 26 56 0 56S-54 30 -56 -4C-58 -34 -42 -66 0 -66Z', P);
  s += F('M-60 -22C-30 -32 30 -32 60 -22C62 0 46 14 26 10C14 8 10 0 0 0S-14 8 -26 10C-46 14 -62 0 -60 -22Z', E, '#111111', 3) + [-1, 1].map(q => K.ro(q * 24, -9, 12, '#ffffff', RIEN) + K.ro(q * 24 + [4, -4, 0, 3, -3][i % 5], -8 + [0, 2, -3][i % 3], 5.4, E, RIEN)).join('');
  s += Fv(0, 24, 9, 7, c('rose'), '#777777', 3.4) + D('M0 30V36M-14 34Q-7 42 0 36Q7 42 14 34', 3.4) + Fq(-7, 39, 14, 11, '#ffffff', 2, '#ffffff', 2.6) + D('M0 40V49', 2) + D('M-22 24L-54 18M-22 30L-52 34M22 24L54 18M22 30L52 34', 2.6);
  const V = c('nuit'), g = '#dddddd';
  s += [() => F('M-52 -40C-54 -92 54 -92 52 -40Z', R, g) + Fq(-56, -52, 112, 18, '#ffffff', 8) + Fr(0, -84, 11, '#ffffff'),
    () => F('M-58 -46C-70 -78 -20 -92 14 -86C56 -82 66 -58 50 -46C20 -56 -24 -56 -58 -46Z', V, g) + D('M6 -88L10 -99', 6),
    () => F('M0 27C-10 20 -40 22 -46 40C-32 36 -14 42 0 32C14 42 32 36 46 40C40 22 10 20 0 27Z', '#8a4a24', '#777777', 3) + F('M-34 -56L-40 -64H40L34 -56Z', '#8a4a24', '#777777', 3) + F('M-26 -64Q-24 -94 0 -94T26 -64Z', '#8a4a24', '#777777', 3),
    () => F('M-60 -34C-84 -40 -80 -72 -58 -70C-58 -96 -22 -100 -12 -86C0 -102 40 -98 42 -78C70 -84 84 -50 62 -34C52 -44 46 -52 30 -54C10 -44 -20 -46 -34 -56C-46 -50 -54 -44 -60 -34Z', '#f4d25a', '#ffffff'),
    () => Fv(0, -54, 66, 12, '#4a4f63', '#999999') + F('M-40 -56C-42 -106 42 -106 40 -56Z', '#4a4f63', '#bbbbbb') + D('M-40 -66Q0 -58 40 -66', 8, R, '#ffffff'),
    () => Fq(-46, -54, 92, 12, '#ffffff', 5) + F('M-42 -54C-72 -62 -64 -96 -38 -92C-30 -108 30 -108 38 -92C64 -96 72 -62 42 -54Z', '#ffffff'),
    () => F('M-70 -48C-40 -66 40 -66 70 -48C50 -42 -50 -42 -70 -48Z', '#c98a4b', '#ffffff') + F('M-36 -56C-34 -96 -14 -92 0 -84C14 -92 34 -96 36 -56C20 -52 -20 -52 -36 -56Z', '#c98a4b', '#ffffff') + D('M-36 -60Q0 -52 36 -60', 5, R, '#777777'),
    () => F('M-60 12C-30 22 30 22 60 12L50 46C30 62 -30 62 -50 46Z', R, '#ffffff') + [[-30, 32], [0, 40], [30, 32], [-14, 50], [15, 51]].map(([x, y]) => K.ro(x, y, 4.4, nb ? '#111' : '#ffffff', RIEN)).join(''),
    () => D('M0 -66C-4 -80 -14 -86 -22 -84M0 -66C4 -84 14 -92 24 -88', 3.6) + Fr(-26, -84, 9, c('gruyere')) + Fr(28, -88, 9, c('gruyere')) + Fq(-50, -60, 100, 12, c('gruyere'), 6, g),
    () => F('M-52 -40C-60 -92 40 -98 50 -50Z', '#6fae72', g) + F('M36 -58C66 -62 84 -50 84 -40C66 -34 48 -40 40 -46Z', '#6fae72', '#aaaaaa')][i]();
  return s; }
/** Le chat inspecteur, accoudé au mur : chapeau mou, imperméable, loupe. Les coudes en (0, 0), 280 de large. */
function inspecteur(K, { F, Fr, Fv, Fq, D, C, T }) { const c = K.c, nb = K.nb, E = K.encre, P = c('chat'), I = '#d9b98a'; let s = '';
  s += F('M-118 6C-124 -40 -86 -66 -40 -70H40C86 -66 124 -40 118 6Z', I, '#ffffff') + F('M-40 -72L-62 -34L-22 -44L0 -10L22 -44L62 -34L40 -72Z', '#c9a36d', '#eeeeee');
  s += [-1, 1].map(q => F(`M${q * 26} -168L${q * 74} -190L${q * 70} -130Z`, P)).join('');
  s += F('M0 -178C46 -178 74 -152 74 -116C74 -78 40 -56 0 -56S-74 -78 -74 -116C-74 -152 -46 -178 0 -178Z', P, '#ffffff') + F('M-30 -80C-30 -98 -14 -102 0 -94C14 -102 30 -98 30 -80C30 -66 14 -62 0 -68C-14 -62 -30 -66 -30 -80Z', '#ffffff', '#ffffff', 3.4);
  s += [-1, 1].map(q => F(`M${q * 34 - 21} -118Q${q * 34} -126 ${q * 34 + 21} -118Q${q * 34 + 18} -98 ${q * 34} -98T${q * 34 - 21} -118Z`, '#ffffff', '#ffffff', 3.6) + K.ro(q * 34 - 7, -110, 8, E, RIEN) + D(`M${q * 34 - 23} -119H${q * 34 + 23}`, 5)).join('');
  s += F('M-9 -97Q0 -101 9 -97Q6 -88 0 -87T-9 -97Z', c('rose'), '#999999', 3) + D('M-34 -84L-80 -92M-34 -78L-78 -74M34 -84L80 -92M34 -78L78 -74', 2.8);
  s += F('M-104 -152C-60 -176 60 -176 104 -152C70 -138 -70 -138 -104 -152Z', '#8c6b45', '#cccccc') + F('M-62 -160C-64 -216 -20 -214 0 -200C20 -214 64 -216 62 -160C30 -150 -30 -150 -62 -160Z', '#8c6b45', '#cccccc') + D('M-62 -166Q0 -150 62 -166', 9, E);
  s += D('M118 -40L142 -76', 12) + Fr(160, -104, 34, '#e9f6fa', '#ffffff', 7) + C(K.p('M142 -112Q148 -126 162 -126', 'none', K.o(6, '', '#ffffff'))) + Fr(114, -30, 20, P);
  return s; }

// LA FICELLE DU JARDINIER — trois potagers carrés d'aires 20, 50 et 30 m², côte à côte. La ficelle tendue le long du bas mesure √20 + √50 + √30 ; la clôture suit le contour des trois.
// La taupe raisonne faux, et son résultat est tout rond : 20 + 50 + 30 = 100, « donc » √20 + √50 + √30 = √100 = 10. Son étape fausse donne le premier chiffre. Ensuite on encadre chaque côté au dixième grâce au carnet, et on ajoute.
// LA FORMULE DE LA CLÔTURE EST ÉCRITE DANS LA PAGE. Sans elle, un élève qui ajoute les huit bords un par un encadre les deux décrochements par des différences (de 7 − 4,5 à 7,1 − 4,4) : il trouve « entre 47,4 et 48,6 », et le mètre le plus proche n'est plus décidé. Avec elle, les deux bornes (47,6 et 48,4) donnent 48, et 48 encore si l'on part de la ficelle déjà arrondie à 17 m.
// Unicité : verifier() ne se sert que du carnet et du contour DESSINÉS, contrôle que la formule est bien le contour, et que les deux chemins tombent sur le même mètre. Contrôle de l'élève : la somme des chiffres, 22 (17 × 4 = 68 donnerait 24 ; l'étape 3 donnerait 23).
import { RAC, RIEN, alea, boules, calcul, crayon, exige, nb as nombre, pastille, seul, signes, suite, titre } from '../outils-7-06.mjs';
const AIRES = [20, 50, 30], TAUPE = [['20 + 50 + 30', '100'], ['√20 + √50 + √30', '√100'], ['√100', '10']];
/** Le carnet, en dixièmes : 44 → « 4,4² = 19,36 ». */
const CARNET = [43, 44, 45, 46, 53, 54, 55, 56, 69, 70, 71, 72];
const val = (s) => s.split('+').reduce((t, x) => t + (x.includes('√') ? Math.sqrt(+x.replace(/[^\d]/g, '')) : +x), 0);
const cote = (a) => { const i = seul(suite(11, k => k), k => CARNET[k + 1] === CARNET[k] + 1 && CARNET[k] ** 2 < a * 100 && a * 100 < CARNET[k + 1] ** 2, 'encadrements de √' + a); return [CARNET[i], CARNET[i + 1]]; };
/** Le contour des trois carrés posés sur la même ligne, pour des côtés donnés : une suite de sommets. */
const contour = ([a, b, c]) => [[0, 0], [0, a], [a, a], [a, b], [a + b, b], [a + b, c], [a + b + c, c], [a + b + c, 0]];
const tourDe = (C) => contour(C).reduce((t, p, i, L) => { const q = L[(i + 1) % L.length]; return t + Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]); }, 0);
const BORNES = [0, 1].map(k => AIRES.map(a => cote(a)[k])), FIL = BORNES.map(B => B.reduce((t, x) => t + x, 0)), TOUR = BORNES.map(tourDe);
const pres = ([u, v], quoi) => { exige(Math.round(u / 10) === Math.round(v / 10), quoi + ' : les deux bornes ne s\'arrondissent pas au même mètre'); return String(Math.round(u / 10)); };
export default { nom: 'La ficelle du jardinier', reponse: '21748', dur: 3, maths: ['encadrer des racines carrées, puis leur somme ; √a + √b n’est pas √(a + b)'], mecanisme: 'preuve fausse et encadrements ajoutés', monde: 'un jardin de curé sous la neige, un renard jardinier et sa taupe raisonneuse', source: '4e, chapitre 6',
  police: 'fredoka', polices: ['griffy'], C: { encre: '#22305a', ciel: '#c6d5f2', ciel2: '#eef3ff', neige: '#ffffff', bleu: '#8fabdf', roux: '#ee7b33', rouge: '#d5404a', vert: '#3d8168', terre: '#a67a57', creme: '#fff7e6', or: '#f4bd4a', corr: '#c80064' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', bleu: '#dddddd', roux: '#ffffff', rouge: '#cccccc', vert: '#ffffff', terre: '#ffffff', creme: '#ffffff', or: '#ffffff' },
  consigne: 'Trois potagers carrés se touchent. Case A : le numéro de l’étape fausse de la taupe. Avec le carnet, encadre les trois côtés, puis trouve au mètre près la longueur de la ficelle (cases B et C) et celle de la clôture, tout autour (cases D et E).',
  pouce: 'Ajoute les trois nombres de gauche, puis ceux de droite. Quel mètre est le plus proche ?',
  verifier: () => { exige(TOUR.every((t, i) => t === 2 * FIL[i] + 2 * BORNES[i][1]), 'la formule n\'est pas le contour'); const F17 = 10 * +pres(FIL, 'la ficelle'); exige(BORNES.every(B => String(Math.round((2 * F17 + 2 * B[1]) / 10)) === pres(TOUR, 'la clôture')), 'la ficelle arrondie donne une autre clôture'); return String(1 + seul([0, 1, 2], i => Math.abs(val(TAUPE[i][0]) - val(TAUPE[i][1])) > 1e-9, 'étapes fausses')) + pres(FIL, 'la ficelle') + pres(TOUR, 'la clôture'); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'griffy', { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4), q = alea(12), d10 = (v) => nombre(v / 10);
    let s = K.fond(nb ? '#fff' : K.degrade('hiver', [[0, '#a9bfec'], [.16, '#dbe6fb'], [.3, '#f4f8ff'], [1, '#e6eefc']]));
    // ── Le ciel, le clocher, les toits blancs. ──
    s += C(suite(70, () => K.ro(q(0, 1050), q(0, 560), q(1.8, 4.6), '#ffffff', RIEN)).join(''));
    s += C(K.p('M-30 372C200 330 420 372 640 340S940 330 1090 352V1620H-30Z', '#f3f7ff', RIEN)) + K.g(924, 142, K.g(-924, -142, F('M838 142V96H1010V142Z', '#d9c7b2') + F('M826 98L852 66H996L1022 98Z', c('neige')) + F('M860 142V52H912V142Z', '#e8d8c4') + F('M852 54L886 2L920 54Z', c('bleu'), '#dddddd') + F('M876 78a10 10 0 0 1 20 0v20h-20Z', E, '#777777', 3) + F('M960 142v-24a12 12 0 0 1 24 0v24Z', '#8a5a3a', '#777777', 3)), .72);
    s += titre(K, 70, 96, 'La ficelle du jardinier', 71, { F: T, a: 'start', f: c('rouge'), bord: '#ffffff', be: 14, ombre: E, dx: 4, dy: 5 });
    s += K.consigne(66, 154, 918, 212, { z: 33, w: 500, lh: 1.25, v: 'center' });
    // ── La taupe et son raisonnement. ──
    // Le raisonnement dans une bulle, la conclusion dans une autre : elle n'appartient à aucune étape.
    s += Fq(250, 376, 520, 166, '#ffffff', 22, '#ffffff', 4) + K.p('M256 456L234 474L256 490Z', '#ffffff', RIEN) + D('M250 460L234 474L250 487', 4) + Fq(796, 390, 188, 138, c('creme'), 34, '#ffffff', 4) + K.p('M764 446H802V474H764Z', '#ffffff', RIEN) + D('M770 446H797M770 474H797', 4) + ['« 10 m de', 'ficelle', 'suffisent ! »'].map((t, i) => K.t(890, 422 + i * 38, t, 30, { w: 600 })).join('');
    const etape = (i, x, y) => pastille(K, x, y, i + 1, 22, { f: c('or'), z: 30, w: 600, dy: 1 });
    // Une étape : un mot de liaison, un calcul, « = », un calcul.
    const dit = (y, i, mot, [g, d]) => { let x = 324; let r = etape(i, 288, y); if (mot) { r += K.t(x, y + 2, mot, 32, { w: 500, a: 'start' }); x += mot.length * 16.5 + 16; } const u = calcul(K, x, y, g, 32, { a: 'start', w: 500, k: 1.04 }); x += u.w + 20; r += u.svg + egal(x, y); const v = calcul(K, x + 20, y, d, 32, { a: 'start', w: 500, k: 1.04 }); return r + v.svg; };
    s += TAUPE.map((t, i) => dit(408 + i * 52, i, ['', 'donc', 'et'][i], t)).join('');
    s += K.corr(K.ro(288, 460, 27, 'none', K.o(7, '', K.ROUGE))) + K.g(130, 542, taupe());
    // ── Les trois potagers, à l'échelle : 1 mètre fait 40,5. ──
    const m = 40.5, X = 84, Y = 890, Co = AIRES.map(Math.sqrt), P = ([a, b]) => `${(X + a * m).toFixed(1)} ${(Y - b * m).toFixed(1)}`, tr = 'M' + contour(Co).map(P).join('L') + 'Z';
    s += C(K.p(tr, '#b9c9ea', `stroke="#b9c9ea" stroke-width="34" stroke-linejoin="round" transform="translate(8 10)"`));
    { let x = X; AIRES.forEach((a, i) => { const w = Co[i] * m, cx = x + w / 2, cy = Y - w / 2; s += K.r(x, Y - w, w, w, c('terre'), 0, K.o(3.4)) + K.dans('lit' + i, `<rect x="${x}" y="${Y - w}" width="${w}" height="${w}"/>`, C(suite(9, () => { const a1 = q(x, x + w), b1 = q(Y - w, Y); return K.p(boules([[a1, b1, q(14, 26)], [a1 + 22, b1 + 5, q(10, 20)]]), '#ffffff', RIEN); }).join('')) + (i === 0 ? [[.2, .24], [.78, .2], [.22, .82], [.8, .8]] : i === 1 ? [[.14, .16], [.5, .13], [.86, .2], [.13, .55], [.87, .6], [.24, .87], [.62, .88]] : [[.2, .2], [.77, .2], [.2, .8], [.55, .84], [.84, .74]]).map(([u, v], k) => K.g(x + u * w, Y - w + v * w, legume(i), .86)).join('')) + Fq(cx - 74, cy - 32, 148, 64, '#ffffff', 10) + K.t(cx, cy + 2, a + ' m²', 44, { w: 600 }); x += w; }); }
    // La clôture : les piquets tout autour, puis les murets entre les potagers restent de la terre.
    s += K.p(tr, 'none', K.o(17)) + K.p(tr, 'none', K.o(9.5, '', nb ? '#ffffff' : c('vert'))) + K.p(tr, 'none', `stroke="${nb ? '#111' : '#ffffff'}" stroke-width="9.5" stroke-dasharray="4 17"`);
    s += K.t(X, 572, 'clôture = 2 × ficelle + 2 × le plus grand côté', 32, { w: 600, a: 'start' }) + K.t(X, 662, 'la clôture', 32, { w: 600, a: 'start' }) + fleche(158, 680, 172, Y - Co[0] * m - 12);
    // La ficelle : deux piquets, d'un bout à l'autre.
    const x1 = X + (Co[0] + Co[1] + Co[2]) * m; s += [X, x1].map(x => F(`M${x - 7} ${Y + 14}h14v30l-7 12l-7 -12Z`, '#c9955c')).join('') + D(`M${X} ${Y + 32}H${x1}`, 7) + K.p(`M${X} ${Y + 32}H${x1}`, 'none', `stroke="${nb ? '#ffffff' : c('rouge')}" stroke-width="4" stroke-dasharray="14 6"`) + K.t(X + 118, Y + 58, 'la ficelle, tendue d’un bout à l’autre', 30, { w: 600, a: 'start' });
    s += K.g(910, 936, renard(), 1);
    // ── Le carnet des carrés. ──
    s += C(K.r(74, 996, 482, 212, '#b9c9ea', 12, RIEN)) + Fq(66, 988, 482, 212, c('creme'), 12) + suite(9, i => K.ro(100 + i * 52, 999, 5, '#ffffff', K.o(3)) + D(`M${100 + i * 52} 996v-16`, 4)).join('') + CARNET.map((v, i) => { const x = 146 + Math.floor(i / 4) * 161, y = 1032 + (i % 4) * 44; return K.t(x, y, `${d10(v)}² = ${nombre(v * v / 100)}`, 28, { w: 500 }); }).join('') + suite(2, i => D(`M${226 + i * 161} 1016V1184`, 2.4, '#d8b98a', '#999999')).join('');
    // ── Les encadrements à remplir. ──
    const L = [...AIRES.map((a, i) => ['√' + a, BORNES[0][i], BORNES[1][i]]), ['la ficelle', ...FIL], ['la clôture', ...TOUR]];
    L.forEach(([t, u, v], i) => { const y = 1012 + i * 60; s += [[572, u], [886, v]].map(([x, w]) => Fq(x, y - 25, 98, 50, '#ffffff', 8, '#ffffff', 3.6) + K.corr(K.t(x + 49, y + 2, d10(w), 34, { w: 700, f: K.ROUGE }))).join('') + [692, 864].map(x => D(`M${x + 9} ${y - 11}L${x - 9} ${y}L${x + 9} ${y + 11}`, 4.4)).join('') + (t[0] === '√' ? calcul(K, 778, y, t, 38, { w: 600, k: 1.02 }).svg : K.t(778, y + 2, t, 30, { w: 600 })); });
    // ── Le brouillon, le code. ──
    s += Fq(66, 1220, 482, 264, '#ffffff', 12, '#ffffff', 3.4) + K.t(90, 1246, 'brouillon', 28, { a: 'start', f: nb ? '#555555' : '#5d6a90' });
    const CX = [560, 652, 734, 826, 908]; s += [[598, 'étape'], [731, 'ficelle'], [905, 'clôture']].map(([x, t]) => K.t(x, 1310, t, 30, { w: 500 })).join('');
    s += `<g class="cases">${CX.map((x, i) => K.r(x, 1364, 76, 76, '#fff', 8, K.o(4.6)) + K.corr(K.t(x + 38, 1404, this.reponse[i], 58, { w: 700, f: K.ROUGE }))).join('')}</g>` + CX.map((x, i) => K.t(x + 38, 1344, 'ABCDE'[i], 32, { w: 700 })).join('');
    s += K.t(772, 1466, 'Contrôle : les cinq chiffres font 22 en tout.', 28, { w: 500, q: 'textLength="424" lengthAdjust="spacingAndGlyphs"' });
    s += signes(K, 738, 134, 32, (p) => K.p('M0 -14V14M-12 -7L12 7M-12 7L12 -7', 'none', K.o(p ? 6 : 2.4, '', p ? E : nb ? '#999999' : '#8fa3d0'))) + K.g(778, 78, Fr(0, 0, 32, '#ffffff') + K.t(0, 2, K.n, 38, { w: 600 }));
    return s + K.pied({ z: 20, w: 500 });
    function egal(x, y) { return D(`M${x - 10} ${y - 5}h20M${x - 10} ${y + 5}h20`, 3.6); }
    function fleche(x, y, a, b) { return D(`M${x} ${y}L${a} ${b}M${a - 13} ${b - 10}L${a} ${b}L${a + 4} ${b - 16}`, 4); }
    /** Un chou, un poireau, une carotte : vus de dessus, saupoudrés. */
    function legume(i) { return i === 0 ? suite(5, k => K.g(0, 0, F('M0 0C-16 -8 -16 -28 0 -30C16 -28 16 -8 0 0Z', '#7fc29b', '#ffffff', 3), 1, k * 72)).join('') + Fr(0, 0, 9, '#cfeed9', '#ffffff', 3) : i === 1 ? [-34, 0, 34].map(a => K.g(0, 0, F('M0 8C-9 -8 -8 -26 0 -36C8 -26 9 -8 0 8Z', c('vert'), '#dddddd', 3), 1, a)).join('') + Fr(0, 6, 8, '#ffffff', '#ffffff', 3) : [-26, 26].map(a => K.g(0, -2, D('M0 0V-26M0 -12l-7 -7M0 -12l7 -7', 4, '#4b8f5a', '#111'), 1, a)).join('') + F('M-9 -2Q0 -8 9 -2L0 26Z', c('roux'), '#ffffff', 3); }
    /** La taupe professeure : un corps large, une tête à part au long museau, des lunettes, une toque, une écharpe, et deux pelles griffues écartées sur la butte. Le bas de la butte en (0, 0). */
    function taupe() { const P = nb ? '#ffffff' : '#7886a8', R = '#f3c9c0'; let g = C(K.ov(0, 0, 94, 10, '#b9c9ea', RIEN)); const griffes = (k) => F(`M${k * 44} -46C${k * 60} -64 ${k * 84} -52 ${k * 80} -36C${k * 76} -24 ${k * 54} -24 ${k * 46} -32Z`, R, '#ffffff', 3.4) + [[80, -44, 96, -44], [79, -36, 93, -30], [72, -30, 82, -18]].map(([a, b, u, v]) => D(`M${k * a} ${b}L${k * u} ${v}`, 4.6)).join('');
      g += F('M-92 0C-82 -30 -54 -40 0 -40S82 -30 92 0Z', '#8a6247', '#ffffff') + C(K.p('M-70 -24C-54 -36 -30 -39 0 -39S54 -36 70 -24C52 -26 44 -16 26 -22S-8 -14 -26 -20S-52 -26 -70 -24Z', '#ffffff', RIEN));
      g += F('M-60 -30C-64 -70 -42 -88 0 -88S64 -70 60 -30Q0 -16 -60 -30Z', P) + F('M-30 -26C-30 -56 -18 -66 2 -66S34 -56 34 -26Q0 -18 -30 -26Z', R, '#ffffff', 3.2);
      g += F('M-34 -110C-34 -138 -14 -150 8 -150C26 -150 36 -142 44 -130C56 -120 70 -112 78 -108C82 -100 78 -94 68 -92C50 -88 34 -82 8 -82C-20 -82 -34 -92 -34 -110Z', P) + F('M42 -100C56 -98 66 -98 74 -96C62 -90 48 -87 34 -85C32 -94 34 -98 42 -100Z', R, '#ffffff', 3) + Fr(79, -104, 8.5, '#f0788a', '#999999', 3.4) + D('M46 -90q10 3 18 -4', 2.8);
      g += F('M-34 -92Q4 -72 42 -88L44 -76Q4 -58 -36 -78Z', c('rouge'), '#cccccc', 3.4) + F('M-30 -80L-44 -52L-28 -46L-16 -72Z', c('rouge'), '#cccccc', 3.4);
      g += Fr(6, -118, 13, '#ffffff', '#ffffff', 4) + Fr(36, -119, 11.5, '#ffffff', '#ffffff', 4) + D('M19 -119h6M-7 -120L-30 -124', 3.6) + K.ro(9, -117, 4.2, E, RIEN) + K.ro(39, -118, 4.2, E, RIEN);
      g += F('M-14 -144C-10 -152 20 -152 26 -146L26 -136C16 -142 -4 -142 -14 -134Z', c('vert'), '#dddddd', 3.4) + F('M-40 -152L8 -166L54 -152L8 -139Z', c('vert'), '#dddddd', 3.4) + D('M8 -152L-32 -148V-130', 3, c('or'), '#111') + K.ro(-32, -128, 4.4, c('or'), K.o(2.4));
      return g + griffes(-1) + griffes(1); }
    /** Le renard jardinier et sa pelote. Les pieds en (0, 0), haut de 330. */
    function renard() { const R = c('roux'), W = '#ffffff', M = nb ? '#ffffff' : c('vert'); let g = C(K.ov(0, 0, 92, 11, '#b9c9ea', RIEN));
      g += F('M44 -60C100 -50 112 -120 82 -170C74 -120 60 -100 36 -96Z', R) + F('M82 -170C92 -150 98 -128 95 -110C84 -116 76 -116 70 -122C78 -140 82 -156 82 -170Z', W, '#ffffff', 3.4);
      g += [-1, 1].map(k => F(`M${k * 24 - 15} -60h30v46h-30Z`, '#39508f', '#dddddd') + F(`M${k * 24 - 17} -18h34v18h${-34 - (k < 0 ? 12 : 0)}${k < 0 ? 'q-2 -16 12 -18Z' : 'Z'}`, c('rouge'), '#cccccc')).join('');
      g += F('M-50 -58C-58 -120 -46 -168 -28 -182H28C46 -168 58 -120 50 -58Z', M) + D('M0 -150V-60', 3.4, '#ffffff', '#999999') + [-132, -104, -76].map(y => K.ro(8, y, 3.6, c('or'), K.o(2))).join('');
      g += F('M-50 -250L-60 -316L-20 -286ZM50 -250L60 -316L20 -286Z', R) + F('M-46 -266L-50 -298L-30 -282ZM46 -266L50 -298L30 -282Z', E, '#dddddd', 0.1) + F('M-62 -240C-60 -300 60 -300 62 -240C50 -214 20 -186 0 -182C-20 -186 -50 -214 -62 -240Z', R) + F('M-61 -238C-40 -240 -14 -232 0 -212C14 -232 40 -240 61 -238C48 -212 20 -186 0 -182C-20 -186 -48 -212 -61 -238Z', W) + K.ov(0, -190, 9, 7, E, RIEN) + [-1, 1].map(k => K.ro(k * 22, -244, 5.6, E, RIEN) + K.ro(k * 22 + 2, -246, 2, '#ffffff', RIEN)).join('');
      g += F('M-46 -278C-44 -318 44 -318 46 -278Q0 -290 -46 -278Z', c('rouge'), '#cccccc') + F('M-52 -272Q0 -290 52 -272L50 -286Q0 -304 -50 -286Z', '#ffffff') + Fr(0, -314, 12, '#ffffff') + F('M-38 -184Q0 -168 38 -184L42 -164Q0 -148 -42 -164Z', c('rouge'), '#cccccc') + F('M20 -162L42 -168L52 -120L30 -114Z', c('rouge'), '#cccccc');
      g += Tb('M-42 -152C-66 -138 -70 -116 -58 -100', 20, M) + Tb('M42 -146C60 -130 58 -108 40 -100', 20, M) + Fr(-14, -96, 40, '#f0a0a4', '#ffffff') + D('M-46 -112C-24 -130 6 -122 20 -100M-52 -94C-30 -116 4 -108 18 -84M-48 -78C-30 -96 -4 -90 8 -66M-34 -128C-20 -100 -20 -80 -36 -64M-8 -134C4 -110 2 -78 -12 -58', 3, c('rouge'), '#777777') + D('M-48 -74C-70 -50 -70 -20 -78 -6', 4, c('rouge')) + Fr(-54, -94, 12, W) + Fr(27, -92, 12, W);
      return g; } },
  etapes: [`Case A : l’étape fausse est la 2. La somme des racines n’est pas la racine de la somme. Encadrements : ${RAC(20)} entre 4,4 et 4,5 ; ${RAC(50)} entre 7 et 7,1 ; ${RAC(30)} entre 5,4 et 5,5. La ficelle : 4,4 + 7 + 5,4 = 16,8 et 4,5 + 7,1 + 5,5 = 17,1, donc 17 m. La clôture : 2 × 16,8 + 2 × 7 = 47,6 et 2 × 17,1 + 2 × 7,1 = 48,4, donc 48 m.`, 'Code 21748 ; 2 + 1 + 7 + 4 + 8 = 22.'] };

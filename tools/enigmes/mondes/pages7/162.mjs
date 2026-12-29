// LE GRAND ÉCART — l'étendue, c'est la plus grande valeur moins la plus petite. Cinq séries, cinq façons de les montrer : un tableau d'effectifs, une liste (avec des négatifs), une courbe, des barres, des points sur un axe.
// Les pièges, tous sur la frise : prendre l'étendue pour le maximum (64, 80, 90, 9), soustraire les effectifs au lieu des âges (9 − 2 = 7), perdre le signe (12 − 2 = 10), prendre l'arrivée moins le départ (60 − 20 = 40).
// Tout est tracé à l'échelle par le code. Unicité : verifier() relit les séries dessinées ; une seule case de la frise porte chaque étendue. Aucun mélange d'erreurs ne fait un mot.
import { RIEN, boucle, crayon, deplie, dit, echelle, etendue, etoile, exige, lit, note, pastille, signes, suite, titre } from '../outils-7-17.mjs';
const AGES = [['14', 3], ['25', 9], ['38', 5], ['64', 2]], AIR = ['−7', '2', '−12', '0', '−3'], CHALEUR = [20, 50, 80, 70, 40, 50, 60], BAIN = [['Aino', 40], ['Olli', 90], ['Ilta', 20], ['Eero', 60]], NOTES = [4, 5, 5, 6, 8, 8, 8, 9];
const FRISE = [['5', 'F'], ['7', 'P'], ['9', 'A'], ['10', 'E'], ['14', 'O'], ['40', 'N'], ['50', 'M'], ['60', 'T'], ['64', 'U'], ['70', 'I'], ['80', 'S'], ['90', 'L']];
const SERIES = [deplie(AGES), AIR, CHALEUR, BAIN.map(b => b[1]), NOTES], E5 = SERIES.map(etendue);
export default { nom: 'Le grand écart', reponse: 'MOTIF', dur: 1, maths: ['étendue d’une série lue dans une liste, un tableau, un diagramme'], mecanisme: 'du plus petit au plus grand, cinq fois', monde: 'un sauna finlandais, son bain glacé, et un élan en maillot rayé qui voudrait être aux deux à la fois', source: '4e, chapitre 17',
  police: 'jost', polices: ['lilita-one'], C: { encre: '#26203f', bois: '#f2a65a', bois2: '#e2893f', glace: '#bfe7f5', glace2: '#93d0e8', rouge: '#e2483f', creme: '#fffaf0', poil: '#a0664a', poil2: '#c99273', ramure: '#f3d9ab', bleu: '#3f7fc4', nuit: '#2f2a55', corr: '#c0003c' },
  NB: { bois: '#ffffff', bois2: '#ffffff', glace: '#ffffff', glace2: '#e8e8e8', rouge: '#bdbdbd', creme: '#ffffff', poil: '#ffffff', poil2: '#ffffff', ramure: '#ffffff', bleu: '#cfcfcf', nuit: '#ffffff' },
  consigne: 'L’étendue d’une série, c’est la plus grande valeur moins la plus petite. Calcule celle des cinq séries et écris leurs lettres.',
  pouce: 'Où sont la plus petite et la plus grande valeur ? Pas l’effectif : l’âge, la note, la durée…',
  verifier: () => { exige(new Set(E5).size === 5, 'cinq étendues différentes'); return E5.map(e => lit(FRISE, e)).join(''); },
  marque: (K, i) => pastille(K, 0, 0, i + 1, 26, { f: K.c('rouge'), t: '#ffffff', z: 38 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = cr;
    // Le chaud à gauche, le froid à droite.
    let s = K.fond(c('bois')) + C(suite(27, i => K.p(`M-40 ${i * 62}H526`, 'none', K.o(3.4, 'opacity=".55"', c('bois2')))).join('') + suite(14, i => K.p(`M${40 + (i * 197) % 460} ${i * 124}v62M${150 + (i * 131) % 350} ${62 + i * 124}v62`, 'none', K.o(3.4, 'opacity=".55"', c('bois2')))).join(''));
    s += K.r(525, -40, 600, 1700, c('glace'), 0, RIEN) + C(K.p('M525 -40H1090V640L900 560L760 640L640 540L525 620Z', '#dbf2fa', RIEN) + suite(13, i => K.p(etoile(560 + (i * 173) % 440, 40 + i * 121, 13, 6, .3), '#ffffff', RIEN)).join('')) + D('M525 -40V1640', 4, E, '#999999');
    s += titre(K, 66, 104, 'Le grand', 100, { F: 'lilita-one', a: 'start', f: c('creme'), bord: E, be: 20, ombre: c('rouge'), dx: 6, dy: 8 }) + titre(K, 548, 104, 'écart', 100, { F: 'lilita-one', a: 'start', f: c('glace'), bord: E, be: 20, ombre: c('bleu'), dx: 6, dy: 8 });
    s += K.g(922, 102, Fr(0, 0, 54, c('creme')) + K.t(0, 3, K.n, 48, { w: 800 }));
    s += signes(K, 822, 78, 0, () => '') + [0, 1, 2].map(i => K.g(826, 62 + i * 40, F('M0 -19C8 -8 14 -2 14 6A14 14 0 0 1 -14 6C-14 -2 -8 -8 0 -19Z', i < K.dur ? c('bleu') : '#ffffff', i < K.dur ? '#555555' : '#ffffff', 3))).join('');
    s += Fq(66, 178, 918, 162, c('creme'), 14) + K.consigne(84, 178, 884, 162, { z: 43, w: 500, lh: 1.14, v: 'center' });
    s += elan();
    // ── Cinq séries. ──
    const [G, R, L] = [66, 535, 449], carte = (x, y, w, h, n, t) => Fq(x, y, w, h, c('creme'), 10) + pastille(K, x + 32, y + 32, n, 24, { f: c('rouge'), t: '#ffffff', z: 36 }) + K.t(x + (n === 3 || n === 4 ? 108 : 68), y + 33, t, 38, { a: 'start', w: 600 });
    // 1 : le tableau d'effectifs.
    { const y = 598, h = 164, x0 = G + 163, w = 71; s += carte(G, y, L, h, 1, 'Âge des clients') + D(`M${G} ${y + 62}h${L}M${G} ${y + 113}h${L}` + suite(4, i => `M${x0 + w * i} ${y + 62}v102`).join(''), 3) + K.t(G + 16, y + 89, 'âge (ans)', 36, { a: 'start' }) + K.t(G + 16, y + 140, 'effectif', 36, { a: 'start' });
      s += AGES.map(([v, n], i) => K.t(x0 + w * (i + .5), y + 89, v, 40, { w: 600 }) + K.t(x0 + w * (i + .5), y + 140, n, 40) + (i % 3 ? '' : K.corr(K.r(x0 + w * i + 6, y + 67, w - 12, 42, 'none', 12, K.o(5.5, '', K.ROUGE))))).join('') + rep(G + L, y, 0); }
    // 2 : la liste.
    { const y = 598, h = 164; s += carte(R, y, L, h, 2, 'Dehors (°C)'); s += AIR.map((v, i) => { const x = R + [52, 126, 214, 308, 390][i]; return K.t(x, y + 113, v, 46, { w: 600 }) + (i < 4 ? K.t(R + [94, 156, 266, 340][i], y + 113, ';', 40) : '') + (['2', '−12'].includes(v) ? K.corr(K.r(x - (v === '2' ? 20 : 44), y + 88, v === '2' ? 40 : 88, 50, 'none', 14, K.o(5.5, '', K.ROUGE))) : ''); }).join('') + rep(R + L, y, 1); }
    // 3 : la courbe. 4 : les barres. Le même axe pour les deux.
    { const y = 774, h = 292, Y = y + 248, u = 1.92, ax = (x, w, o = {}) => echelle(K, x, Y, 0, 90, u, 10, 20, { w, z: 36, q: '#b9b2c9', ...o });
      s += carte(G, y, L, h, 3, 'Dans le sauna (°C)'); const a = ax(G + 84, 345), px = (i) => G + 84 + i * 43; s += a.svg + D('M' + CHALEUR.map((v, i) => `${px(i)} ${a.py(v)}`).join('L'), 6, c('rouge'), '#111111') + CHALEUR.map((v, i) => K.ro(px(i), a.py(v), 7, nb ? '#111' : c('rouge'), RIEN)).join('') + [0, 2, 4, 6].map(i => K.t(px(i), Y + 25, i * 5, 36)).join('') + K.t(G + 434, Y + 25, 'min', 36, { a: 'end' }) + [0, 2].map(i => K.entoure(px(i), a.py(CHALEUR[i]), 17, 5.5)).join('') + note(K, G + 392, a.py(17), dit(E5[2]), 48);
      s += carte(R, y, L, h, 4, 'Au bain glacé (s)'); const b = ax(R + 84, 350); s += b.svg.replace(/<path d="M[^"]*V[^>]*>/, '') + BAIN.map(([n, v], i) => { const x = R + 104 + i * 84; return Fq(x, b.py(v), 56, Y - b.py(v), c('bleu'), 0, '#cfcfcf', 3.4) + K.t(x + 28, Y + 25, n, 36) + (v === 90 || v === 20 ? K.corr(K.p(`M${x - 8} ${b.py(v)}h72`, 'none', K.o(8, '', K.ROUGE))) : ''); }).join('') + D(`M${R + 84} ${Y}V${b.py(90) - 22}m-9 13l9 -13l9 13M${R + 84} ${Y}h350`, 4) + note(K, R + 300, b.py(46), dit(E5[3]), 48); }
    // 5 : les points sur un axe.
    { const y = 1076, h = 128, Y = y + 80, px = (v) => 150 + v * 75; s += carte(66, y, 918, h, 5, 'Notes, sur 10') + D(`M118 ${Y}H942M930 ${Y - 9}l12 9l-12 9`, 4) + suite(11, v => D(`M${px(v)} ${Y - 8}v16`, 4) + K.t(px(v), Y + 29, v, 36)).join(''); const n = {}; s += NOTES.map(v => { n[v] = (n[v] || 0) + 1; return K.ro(px(v), Y - 4 - 22 * n[v] + 5, 9.5, nb ? '#111' : c('rouge'), K.o(2)); }).join('') + [4, 9].map(v => K.corr(K.ro(px(v), Y - 21, 17, 'none', K.o(5.5, '', K.ROUGE)))).join('') + rep(984, y, 4); }
    // ── La frise, les cases. ──
    const w = 918 / 6; s += Fq(66, 1214, 918, 116, c('creme'), 10) + D('M66 1272H984', 3, E, '#777777'); s += FRISE.map(([n, l], i) => { const x = 66 + w * (i % 6 + .5), y = 1243 + 58 * Math.floor(i / 6); return (i % 6 ? D(`M${x - w / 2} ${y - 29}v58`, 3, E, '#777777') : '') + K.t(x - 32, y + 2, n, 42, { w: 600 }) + K.t(x + 34, y + 2, l, 46, { w: 800, f: nb ? '#111' : c('rouge') }) + (E5.some(e => dit(e) === n) ? K.corr(K.r(x - w / 2 + 6, y - 25, w - 12, 50, 'none', 11, K.o(5.5, '', K.ROUGE))) : ''); }).join('');
    s += K.cases(1374, { cote: 106, jeu: 68, rx: 12, marque: -53, z: 80, x: 555, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 12, K.o(4.4)) }).replace(/<g transform="translate\((\S+) (\S+)\) rotate\(0\) scale\(1 1\)">/g, (t, x, y) => `<g transform="translate(${+x - 86} ${y}) rotate(0) scale(1 1)">`);
    return s + K.pied({ w: 500, z: 20, f: E });
    function rep(x, y, i) { return note(K, x - 44, y + 32, dit(E5[i]), 44); }
    /** L'élan fait le grand écart, un sabot sur le poêle brûlant, l'autre sur la glace. */
    function elan() { const p = c('poil'), q = c('poil2'), r = c('ramure'); let g = '', y = 548;
      // Le poêle et ses pierres ; le trou dans la glace.
      g += Fq(74, 546, 150, 60, c('nuit'), 6, '#dddddd') + [[96, 540, 22], [134, 534, 24], [172, 538, 23], [204, 542, 18]].map(([x, yy, k]) => Fv(x, yy, k, k * .62, '#8d879e', '#dddddd')).join('') + D('M92 508q-12 -18 2 -34t0 -34M206 508q-12 -18 2 -34t0 -34', 5, c('creme'), '#aaaaaa');
      g += F('M800 566L826 536L872 544L912 528L964 540L990 566V600H800Z', '#ffffff') + O('M826 536L840 566H990L964 540L930 556L872 544Z', c('glace2')) + D('M846 556l22 -4M918 548l26 6', 3.4, c('glace2'), '#aaaaaa');
      // Les deux jambes, à l'horizontale ; les sabots.
      g += T('M470 548Q330 566 172 512', 38, p) + T('M580 548Q720 566 878 512', 38, p) + F('M186 494L150 482Q126 486 128 512L176 530Z', E, '#777777') + F('M864 494L900 482Q924 486 922 512L874 530Z', E, '#777777') + D('M132 504L170 512M918 504L880 512', 3, '#ffffff', '#ffffff');
      g += D('M392 548q10 7 22 4M336 541q10 7 22 5M658 548q-10 7 -22 4M714 541q-10 7 -22 5M262 524q8 8 20 7M788 524q-8 8 -20 7', 3.4);
      // La ramure : une serviette qui sèche d'un côté, des glaçons de l'autre.
      const bois = (m) => F(`M${525 + m * 40} 396C${525 + m * 60} 404 ${525 + m * 84} 398 ${525 + m * 92} 384L${525 + m * 84} 356L${525 + m * 108} 372L${525 + m * 118} 350L${525 + m * 134} 374L${525 + m * 158} 356L${525 + m * 158} 388L${525 + m * 186} 382C${525 + m * 178} 416 ${525 + m * 120} 432 ${525 + m * 40} 420Z`, r);
      g += bois(-1) + bois(1) + F('M372 398L404 414L396 486Q372 494 348 480Z', c('rouge'), '#bdbdbd') + D('M352 462L397 472M357 440L399 451', 7, c('creme'), '#ffffff') + [[640, 420, 30], [662, 414, 42], [684, 404, 28]].map(([x, yy, l]) => F(`M${x - 8} ${yy}h16l-7 ${l}z`, '#e6f8ff', '#ffffff', 3)).join('');
      // Le maillot rayé, les bras écartés pour l'équilibre.
      g += T('M478 484Q430 470 398 508', 22, p) + T('M572 484Q620 470 652 508', 22, p) + [[-1, 392, 514], [1, 658, 514]].map(([m, x, yy]) => F(`M${x - 13} ${yy - 8}h26l3 22h-32z`, E, '#777777')).join('');
      g += K.dans('maillot', '<path d="M478 462Q525 446 572 462Q596 510 592 556Q560 582 525 582T458 556Q454 510 478 462Z"/>', K.r(440, 440, 170, 160, '#ffffff', 0, RIEN) + suite(4, i => K.r(440, 462 + i * 34, 170, 17, c('rouge'), 0, RIEN)).join('')) + D('M478 462Q525 446 572 462Q596 510 592 556Q560 582 525 582T458 556Q454 510 478 462Z', 4);
      // La tête : les oreilles, le long mufle, les yeux qui louchent d'effort.
      g += [-1, 1].map(m => F(`M${525 + m * 34} 410Q${525 + m * 68} 414 ${525 + m * 74} 436Q${525 + m * 48} 446 ${525 + m * 32} 430Z`, p)).join('') + F('M489 404Q488 374 525 374T561 404Q560 424 566 446Q572 486 525 488T484 446Q490 424 489 404Z', p) + F('M485 448Q498 432 525 434T565 448Q572 486 525 488T485 448Z', q) + K.ov(511, 452, 5, 7, E, RIEN) + K.ov(539, 452, 5, 7, E, RIEN) + D('M510 475q15 -10 30 0', 4) + cr.oeil(509, 408, 11, .7, .2) + cr.oeil(541, 408, 11, -.7, .2) + D('M496 394L516 390M554 394L534 390', 4.4) + F('M505 380L498 360L513 368L518 350L527 367L540 354L540 372L553 366L546 382Q526 372 505 380Z', c('poil'), '#dddddd', 3.4);
      g += C(K.p('M462 376C454 388 452 394 458 398S470 394 462 376ZM590 372C582 384 580 390 586 394S598 390 590 372Z', '#ffffff', K.o(2.6)));
      void y; return g; } },
  etapes: ['Âges : 64 − 14 = 50 (M). Dehors : 2 − (−12) = 2 + 12 = 14 (O). Sauna : 80 − 20 = 60 (T). Bain glacé : 90 − 20 = 70 (I). Notes : 9 − 4 = 5 (F).', 'Dans le tableau, les effectifs 3, 9, 5, 2 disent combien de clients ont chaque âge : on ne les soustrait pas. L’étendue n’est pas non plus la plus grande valeur. Le mot : MOTIF.'] };

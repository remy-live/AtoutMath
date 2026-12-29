// L'ENQUÊTE DE LA CANTINE — un défi en trois temps : dépouiller des bâtons, compléter un tableau à double entrée de proche en proche, choisir le diagramme qui montre la ligne « total ».
// Les pièges : 4 par paquet au lieu de 5 (9, lettre A) ; ajouter au lieu de retrancher (33 et 92) ; ne retrancher qu'une fois (35) ; et trois diagrammes aux bonnes hauteurs, mais sous les mauvais plats.
// Unicité : verifier() ne part que de ce qui est DESSINÉ (bâtons, trois nombres du tableau), complète par lignes et colonnes, puis relit les barres. On trouve les six premières lettres… et la première case ne se devine pas : elle demande le diagramme.
import { RIEN, batons, casesA, crayon, deux, doux, exige, oeil, pastille, seul, signes, somme, suite, titre, unique } from '../outils-6-19.mjs';
const PLATS = ['soupe', 'gratin', 'crêpe'], RANGS = ['les petits', 'les grands', 'total'], BATONS = [8, 11, 13];
// Le tableau tel qu'il est imprimé : un nombre, ou null pour une case à remplir ; puis les six cases numérotées, [rang, colonne].
const IMPRIME = [[null, null, null, null], [null, 4, null, null], [25, null, null, 60]], CASES = [[0, 1], [0, 3], [1, 0], [1, 2], [1, 3], [2, 2]];
const ASSIETTES = [[28, 'R'], [9, 'A'], [17, 'V'], [92, 'P'], [11, 'O'], [20, 'T'], [33, 'I'], [7, 'E'], [32, 'U'], [35, 'N']], GRAPHES = [['M', [15, 25, 20]], ['S', [25, 20, 15]], ['C', [25, 15, 20]], ['L', [20, 15, 25]]];
const compte = (n) => somme(batons({ o: () => '', p: () => '' }, 0, 0, n).dessines);
/** Compléter de proche en proche : dans chaque ligne et chaque colonne, le dernier nombre est la somme des autres. */
const complet = () => { const T = IMPRIME.map(r => [...r]); BATONS.forEach((n, j) => T[0][j] = compte(n)); const L = [...suite(3, i => suite(4, j => [i, j])), ...suite(4, j => suite(3, i => [i, j]))]; for (let k = 0; k < 9; k++) for (const l of L) { const v = l.map(([i, j]) => T[i][j]), t = v.pop(), vides = v.filter(x => x === null).length; if (!vides) { exige(t === null || t === somme(v), 'le tableau se contredit'); const [i, j] = l.at(-1); T[i][j] = somme(v); } else if (vides === 1 && t !== null) { const [i, j] = l[v.indexOf(null)]; T[i][j] = t - somme(v.filter(x => x !== null)); } } exige(T.flat().every(x => x > 0), 'le tableau ne se termine pas'); return T; };
const assiette = (v) => seul(ASSIETTES, a => a[0] === v, 'l’assiette de ' + v)[1];
/** L'étoile de la consigne : dessinée, car la police ne l'a pas. */
const ETOILE = '<svg width="30" height="30" viewBox="-20 -20 40 40" style="display:inline-block;vertical-align:-4px"><path d="M0 -19L6 -6L20 -5L9 4L13 18L0 10L-13 18L-9 4L-20 -5L-6 -6Z" fill="currentColor"/></svg>';
export default { nom: 'L’enquête de la cantine', reponse: 'COUVERT', dur: 3, maths: ['compléter un tableau à double entrée, choisir un diagramme'], mecanisme: 'bâtons, tableau à trous, diagramme', monde: 'une cantine de marmottes, carrelage bleu, plateaux orange et louche tenue en sceptre', source: '6e, chapitre 19',
  police: 'zen-maru-gothic', polices: ['cabin-sketch', 'rubik', 'barlow-condensed'], C: { encre: '#1c2f4c', carreau: '#cfe7f0', ardoise: '#2d4a52', plateau: '#f28a3f', plateau2: '#cf6a25', creme: '#fff8ea', jaune: '#f7c64a', tomate: '#da4431', poil: '#e0bd8e', poil2: '#bb8f60', corr: '#c5146e' },
  NB: { carreau: '#ffffff', ardoise: '#ffffff', plateau: '#ffffff', plateau2: '#dcdcdc', creme: '#ffffff', jaune: '#ffffff', tomate: '#c4c4c4', poil: '#ffffff', poil2: '#cccccc' },
  consigne: `Chaque marmotte a voté pour un plat. Compte les bâtons des petits, complète tout le tableau. Pour chaque case numérotée, écris la lettre de l’assiette qui porte ce nombre. Case ${ETOILE} : la lettre du bon diagramme.`, pouce: 'Cherche une ligne ou une colonne où il ne manque qu’un seul nombre.',
  verifier: () => { const T = complet(), L = CASES.map(([i, j]) => T[i][j]); unique(ASSIETTES.map(a => a[0]), 'assiette'); return seul(GRAPHES, g => g[1].every((v, j) => v === T[2][j]), 'le diagramme')[0] + L.map(assiette).join(''); },
  etoile: (K, x, y, r = 20) => K.p(suite(10, i => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; return `${i ? 'L' : 'M'}${K.n1(x + q * Math.cos(a))} ${K.n1(y + q * Math.sin(a))}`; }).join('') + 'Z', K.nb ? '#111' : K.c('tomate'), K.o(3)),
  num: (K, x, y, n, r = 19, z = 28) => K.ro(x, y, r, K.nb ? '#ffffff' : K.c('jaune'), K.o(3)) + K.t(x, y + 1, n, z, { F: 'rubik', w: 700 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, P = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = P, R = 'rubik', Tb = complet();
    // ── Le mur carrelé. ──
    let s = K.fond(nb ? '#fff' : c('carreau')) + (nb ? '' : K.r(-30, -30, 1110, 1640, K.motif('car', 96, 96, '<path d="M0 0H96V96H0Z" fill="none" stroke="#ffffff" stroke-width="6"/>'), 0, RIEN));
    // ── L'ardoise du menu : le titre et la consigne ; la cheffe se penche à côté. ──
    s += F(doux([[50, 40], [724, 40], [724, 388], [50, 388]], 14), c('plateau2'), '#ffffff') + F(doux([[64, 54], [710, 54], [710, 374], [64, 374]], 8), c('ardoise'), '#ffffff', 3);
    s += K.t(387, 98, 'L’enquête de la cantine', 63, { F: 'cabin-sketch', w: 700, f: nb ? '#111' : '#ffe08a' }) + K.consigne(84, 134, 610, 236, { z: 32, w: 500, lh: 1.2, v: 'center', f: nb ? '#111' : '#ffffff' });
    s += K.g(866, 426, cheffe(K, P));
    // ── Les bâtons, sur la feuille du dépouillement. ──
    s += C(K.r(76, 424, 320, 352, '#a9ccd9', 6, RIEN)) + F('M66 414H376L386 424V766H66Z', c('creme')) + K.t(226, 446, 'les petits', 34, { w: 700 }) + D('M66 470H386', 3);
    s += BATONS.map((n, j) => { const y = 520 + j * 98; return (j ? D(`M80 ${y - 49}H372`, 2, '#c9b893', '#bbbbbb') : '') + plat(K, P, j, 110, y - 11, .7) + K.t(110, y + 28, PLATS[j], 28, { w: 700 }) + batons(K, 172, y, n, { h: 56, pas: 13, saut: 17, e: 5, f: nb ? '#111' : '#8a3a1c' }).svg; }).join('');
    // ── Le tableau, sur un plateau. ──
    const X0 = 410, Y0 = 414, C0 = 126, CL = 112, RH = 88, X = (j) => X0 + C0 + (j + .5) * CL, Y = (i) => Y0 + (i + 1.5) * RH;
    s += K.r(X0, Y0, C0 + 4 * CL, RH * 4, '#ffffff', 8, RIEN) + K.r(X0, Y0, C0 + 4 * CL, RH, nb ? '#eeeeee' : '#ffd9b3', 0, RIEN) + K.r(X0, Y0, C0, RH * 4, nb ? '#eeeeee' : '#ffd9b3', 0, RIEN);
    s += K.p(suite(3, i => `M${X0} ${Y0 + (i + 1) * RH}h${C0 + 4 * CL}`).join('') + suite(4, j => `M${X0 + C0 + j * CL} ${Y0}v${RH * 4}`).join(''), 'none', K.o(3)) + K.p(`M${X0} ${Y0 + 3 * RH}h${C0 + 4 * CL}M${X0 + C0 + 3 * CL} ${Y0}v${RH * 4}`, 'none', K.o(5)) + K.r(X0, Y0, C0 + 4 * CL, RH * 4, 'none', 6, K.o(5));
    s += PLATS.map((p, j) => plat(K, P, j, X(j), Y0 + 29, .62) + K.t(X(j), Y0 + 68, p, 29, { w: 700 })).join('') + K.t(X(3), Y0 + RH / 2, 'total', 34, { w: 900 }) + RANGS.map((r, i) => i < 2 ? K.t(X0 + C0 / 2, Y(i) - 17, 'les', 30, { w: 700 }) + K.t(X0 + C0 / 2, Y(i) + 17, r.slice(4), 32, { w: 700 }) : K.t(X0 + C0 / 2, Y(i), r, 34, { w: 900 })).join('');
    s += suite(3, i => suite(4, j => { const v = IMPRIME[i][j], k = CASES.findIndex(q => q[0] === i && q[1] === j); return v !== null ? K.t(X(j), Y(i) + 1, v, 46, { F: R, w: 700 }) : K.corr(K.t(X(j) + (k < 0 ? 0 : 10), Y(i) + 5, Tb[i][j], 44, { F: R, w: 700, f: K.ROUGE })); }).join('')).join('') + CASES.map(([i, j], k) => this.num(K, X(j) - CL / 2 + 21, Y(i) - RH / 2 + 21, k + 1, 17)).join('');
    // ── Dix assiettes sur le comptoir. ──
    s += F('M-40 790H1090V922H-40Z', c('plateau'), '#ffffff') + C(K.r(-40, 906, 1130, 16, '#cf6a25', 0, RIEN));
    s += ASSIETTES.map(([n, l], i) => { const x = 111 + i * 92, bon = CASES.some(([a, b]) => Tb[a][b] === n); return C(K.ov(x + 3, 853, 43, 43, '#cf6a25', RIEN)) + Fr(x, 848, 43, '#ffffff') + K.ro(x, 848, 35, 'none', K.o(1.8, '', nb ? '#999' : '#a9c3cf')) + K.t(x, 831, n, 32, { F: R, w: 700 }) + pastille(K, x, 875, l, 20, { F: R, z: 30, e: 3 }) + (bon ? K.corr(K.ro(x, 875, 26, 'none', K.o(6, '', nb ? '#555' : K.ROUGE))) : ''); }).join('');
    // ── Quatre diagrammes. ──
    s += this.etoile(K, 86, 950, 21) + K.t(118, 952, 'Quel diagramme montre les votes de la ligne « total » ?', 32, { a: 'start', w: 700 });
    s += GRAPHES.map(([l, V], i) => { const x = 66 + i * 233, y = 990, w = 219, h = 250, bx = x + 52, by = y + h - 48, u = 5.1, bon = V.every((v, j) => v === Tb[2][j]); let g = Fq(x, y, w, h, '#ffffff', 10) + suite(6, k => K.p(`M${bx} ${K.n1(by - (k + 1) * 5 * u)}H${x + w - 10}`, 'none', K.o(k % 2 ? 2.2 : 1.4, '', nb ? '#999' : '#9fb9c9'))).join('');
      g += V.map((v, j) => K.r(bx + 9 + j * 50, by - v * u, 38, v * u, [nb ? '#ffffff' : '#7fc6a4', nb ? '#d2d2d2' : '#f7c64a', nb ? '#8f8f8f' : '#f28a3f'][j], 0, K.o(3.4)) + plat(K, P, j, bx + 28 + j * 50, by + 23, .52)).join('');
      return g + K.p(`M${bx} ${by}V${by - 31 * u}M${bx} ${by}H${x + w - 8}`, 'none', K.o(4)) + [0, 10, 20, 30].map(v => K.t(bx - 8, by - v * u, v, 28, { a: 'end', F: 'barlow-condensed', w: 600 })).join('') + K.t(x + 10, y + 22, 'nombre de votes', 28, { a: 'start', F: 'barlow-condensed', w: 600 }) + pastille(K, x + w - 15, y + 11, l, 20, { F: R, z: 30, e: 3 }) + (bon ? K.corr(K.r(x, y, w, h, 'none', 10, K.o(8, '', nb ? '#555' : K.ROUGE)) + K.ro(x + w - 15, y + 11, 26, 'none', K.o(6, '', nb ? '#555' : K.ROUGE))) : ''); }).join('');
    // ── En bas : la réponse sur un plateau, un coin pour calculer. ──
    s += F(doux([[42, 1262], [738, 1262], [738, 1484], [42, 1484]], 30), c('plateau'), '#ffffff') + F(doux([[58, 1276], [722, 1276], [722, 1470], [58, 1470]], 20), nb ? '#ffffff' : '#ffa964', '#ffffff', 3);
    s += casesA(K, suite(7, i => [73 + i * 91.8, 1356]), { cote: 84, z: 62, F: R, rx: 10, e: 4.4 }) + suite(7, i => i ? this.num(K, 115 + i * 91.8, 1318, i, 23, 32) : this.etoile(K, 115, 1318, 25)).join('');
    s += Fq(756, 1262, 228, 222, '#ffffff', 10) + K.t(774, 1286, 'brouillon', 28, { a: 'start', w: 500 });
    return s + K.pied({ z: 20, w: 700 }); },
  etapes: ['Bâtons : 8, 11, 13. Total des petits : 8 + 11 + 13 = 32. Grands : 60 − 32 = 28, dont 25 − 8 = 17 pour la soupe et 28 − 17 − 4 = 7 pour la crêpe.', 'Total gratin : 11 + 4 = 15 ; total crêpe : 13 + 7 = 20. Donc 11 O, 32 U, 17 V, 7 E, 28 R, 20 T.', 'Ligne « total » : 25, 15, 20. C’est le diagramme C. Tout est prêt, il ne manque que ton COUVERT.'] };
/** Un plat, centré : la soupe et sa fumée, le gratin, la crêpe pliée. */
function plat(K, P, j, x, y, k) { const nb = K.nb, { F, D, Fv } = P; return K.g(x, y, [F('M-34 -2H34C34 20 18 28 0 28S-34 20 -34 -2Z', '#ffffff') + Fv(0, -2, 34, 8, '#7fc6a4', '#ffffff') + D('M-10 -16q-7 -8 0 -15M10 -16q-7 -8 0 -15', 3.6),
  F('M-40 -4H-30V18Q-30 26 -22 26H22Q30 26 30 18V-4H40V-14H-40Z', '#f28a3f', '#ffffff') + F('M-30 -12C-26 -28 -12 -24 -6 -28C4 -34 14 -24 20 -26C28 -26 30 -18 30 -12Z', '#f7c64a', '#dddddd') + D('M-12 -18l6 2M8 -20l6 3', 3),
  Fv(0, 14, 42, 13, '#ffffff') + F('M-32 12L-2 -26Q34 -16 34 12Q4 20 -32 12Z', '#f2b45c', '#ffffff') + D('M-14 4Q6 -12 14 -20M4 8Q18 -2 24 -10', 3, '#a8642a')][j], k); }
/** La cheffe marmotte, le bas du tablier en (0, 0) : la toque numérotée, la louche, trois étoiles de cuisine pour la difficulté. */
function cheffe(K, P) { const nb = K.nb, c = K.c, { F, Fr, Fv, Fq, T, D, O } = P, B = c('poil'), B2 = c('poil2'), E = K.encre;
  let s = F('M-112 -8C-116 -92 -74 -140 0 -140S116 -92 112 -8Z', B) + F('M-62 -8L-56 -112Q0 -92 56 -112L62 -8Z', '#ffffff') + D('M-56 -112L-74 -132M56 -112L74 -132', 8) + signes(K, -34, -44, 34, (p) => K.p('M0 -16L5 -5L17 -4L8 4L11 16L0 9L-11 16L-8 4L-17 -4L-5 -5Z', p ? (nb ? '#111' : c('tomate')) : '#ffffff', K.o(2.6)));
  s += deux(K, Fr(72, -258, 17, B) + Fr(72, -257, 8, B2, '#cccccc', 3)) + F('M0 -290C54 -290 82 -258 86 -214C90 -160 52 -126 0 -126S-90 -160 -86 -214C-82 -258 -54 -290 0 -290Z', B) + O('M0 -290C54 -290 82 -258 85 -226C60 -236 30 -238 0 -238S-60 -236 -85 -226C-82 -258 -54 -290 0 -290Z', '#bb8f60');
  s += F('M0 -196C22 -206 60 -198 62 -170C62 -144 34 -134 0 -134S-62 -144 -62 -170C-60 -198 -22 -206 0 -196Z', nb ? '#ffffff' : '#fff3dc', '#ffffff', 3.4) + F('M-12 -156H12V-132Q12 -126 6 -126H-6Q-12 -126 -12 -132Z', '#ffffff', '#ffffff', 3.4) + D('M0 -156V-128', 2.6) + D('M-28 -164Q-14 -152 0 -160Q14 -152 28 -164', 4) + F('M-15 -198Q0 -206 15 -198Q14 -182 0 -178Q-14 -182 -15 -198Z', E, '#111111', 3);
  s += [-1, 1].map(k => oeil(K, k * 34, -218, 14, -.5, .5, .62)).join('') + D('M-48 -238q12 -8 24 -3M48 -238q-12 -8 -24 -3', 4.4, nb ? '#111' : '#5e3f28') + (nb ? '' : K.ro(-60, -190, 9, '#f08a6a', 'stroke="none" opacity=".6"') + K.ro(60, -190, 9, '#f08a6a', 'stroke="none" opacity=".6"'));
  // La toque.
  s += F('M-58 -276L-64 -316C-108 -324 -100 -380 -60 -372C-46 -402 40 -404 54 -374C94 -384 110 -324 64 -316L58 -276Q0 -262 -58 -276Z', '#ffffff') + D('M-62 -308Q0 -294 62 -308', 3.4) + K.t(0, -340, K.n, 46, { F: 'rubik', w: 700 });
  // La louche, comme un sceptre ; l'autre patte sur la hanche.
  s += T('M88 -96C118 -98 124 -120 114 -140', 26, B) + D('M112 -108V-262', 9, nb ? '#111' : '#7f98a8') + F('M84 -270H140C140 -246 128 -236 112 -236S84 -246 84 -270Z', '#c7d6de', '#ffffff') + F('M94 -152C92 -170 104 -176 114 -174C128 -174 132 -160 128 -148C120 -138 100 -138 94 -152Z', B) + D('M108 -172v9M118 -172v9', 3);
  return s + T('M-88 -100C-116 -92 -118 -62 -92 -52', 26, B); }

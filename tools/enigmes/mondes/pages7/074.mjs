// NIVEAU SUIVANT — cinq équations sur leur panneau, quatre blocs pour la ligne d'après : un seul porte une équation équivalente, celle qu'on obtient en faisant la même chose aux deux membres.
// Les pièges, un par bloc : ajouter au lieu de retrancher (3x = 25), mélanger les x et les nombres (8x = 20, 7x = 17x), ne diviser qu'un morceau (x + 5 = 17), perdre le « − » de −2x.
// Unicité : verifier() résout l'équation du panneau et celles des quatre blocs, telles qu'elles sont DESSINÉES ; un seul bloc a la même solution. Les 1 024 parcours ont été passés au dictionnaire : aucun autre mot. Les rangées et les colonnes de pièces ont été relues dans les deux sens.
import { RIEN, crayon, dit, ex, exige, memes, pastille, pixels, resous, signes, solution, suite, titre } from '../outils-7-08.mjs';
const NIVEAUX = [['4x − 7 = 13', ['4x = 6', '4x = 20', '−3x = 13', 'x − 7 = 9'], 'MFEA'], ['3x + 5 = 20', ['3x = 25', '8x = 20', 'x + 5 = 17', '3x = 15'], 'UEDA'], ['5x = −10', ['x = −2', 'x = −15', 'x = 2', 'x = −5'], 'BDNO'], ['7x = 2x + 15', ['9x = 15', '7x = 17x', '5x = 15', '5x = −15'], 'CVLM'], ['6 − 2x = 10', ['2x = 4', '−2x = 4', '4x = 10', '−2x = 16'], 'CEOI']];
const suivant = ([e, P]) => { const v = solution(e), L = P.map((p, i) => i).filter(i => { const w = resous(P[i]); return Array.isArray(w) && memes(v, w); }); exige(L.length === 1, `${e} : ${L.length} suites possibles`); return L[0]; };
const CANARD = ['......kkkkk.......', '.....kyyyyyk......', '....kyyyyyyyk.....', '.r..krrrrrrrk.....', '..rrkyyywkyyk.....', '.r..kyyywkyykkkk..', '....kyyyyyykooook.', '....kyyyyyykkoookk', '.kk.kyyyyyyyookkk.', 'kyyk.kyyyyykkkk...', 'kyyykkyyyyyyk.....', '.kyyyyyyyyyyyk....', '.kyyyyllyyyyyyk...', '..kyyylllyyyyyk...', '..kyyyyyyyyyyk....', '...kkyyyyyykk.....', '..kbbkkkkkkbbk....', '.kbbbbk..kbbbbk...', '.kwwwwk..kwwwwk...'];
const NUAGE = ['.....wwww.........', '...wwwwwwww.www...', '..wwwwwwwwwwwwww..', '.wwwwwwwwwwwwwwww.', 'wwwwwwwwwwwwwwwwww', 'ssssssssssssssssss'], COEUR = ['.kk.kk.', 'krrkrrk', 'krrrrrk', '.krrrk.', '..krk..', '...k...'];
const GELEE = ['....kkkkkk....', '..kkggggggkk..', '.kggggggggggk.', '.kgkkggggkkgk.', 'kggwkggggwkggk', 'kggwkggggwkggk', 'kggggkkkkggggk', 'kgggkggggkgggk', 'kggggggggggggk', '.kkkkkkkkkkkk.'];
export default { nom: 'Niveau suivant', reponse: 'FABLE', dur: 2, maths: ['transformer une équation en faisant la même opération sur les deux membres'], mecanisme: 'sauter sur l’étape juste', monde: 'un jeu de plateforme en gros pixels, un canard en baskets et une gelée de mauvais poil', source: '4e, chapitre 8',
  police: 'barlow-condensed', polices: ['pixelify-sans', 'press-start-2p'], C: { encre: '#23203f', ciel: '#7fd3f7', ciel2: '#a9e4fb', nuage: '#ffffff', ombre: '#d5eefb', col: '#58c6b4', col2: '#7ad6c4', herbe: '#4fb648', terre: '#c97b45', terre2: '#a55f33', brique: '#ff9d3b', clair: '#ffc37a', fonce: '#d8701c', creme: '#fff8e4', or: '#ffd43a', rouge: '#e8394c', bleu: '#3b62d9', corr: '#d1004b' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', nuage: '#ffffff', ombre: '#dddddd', col: '#ffffff', col2: '#ffffff', herbe: '#ffffff', terre: '#ffffff', terre2: '#dddddd', brique: '#ffffff', clair: '#ffffff', fonce: '#dddddd', creme: '#ffffff', or: '#ffffff', rouge: '#999999', bleu: '#cccccc' },
  consigne: 'À chaque niveau, saute sur la bonne ligne d’après : une équation qui a la même solution que celle du panneau. Écris la lettre de sa pièce.',
  pouce: 'Quelle opération faire aux DEUX membres pour que les x restent seuls d’un côté ?',
  verifier: () => NIVEAUX.map(n => n[2][suivant(n)]).join(''),
  marque: (K, i) => K.r(-25, -24, 50, 50, K.nb ? '#ffffff' : K.c('bleu'), 0, K.o(4)) + K.t(0, 1, i + 1, 42, { w: 800, f: K.nb ? '#111' : '#ffffff' }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, { C } = crayon(K, 4), P = (x, y, w, h, f, q = K.o(4)) => K.r(x, y, w, h, f, 0, q), px = (x, y, p, L, o = {}) => pixels(x, y, p, L, { k: nb ? '#111' : E, y: c('or'), r: c('rouge'), w: '#ffffff', s: c('ombre'), o: nb ? '#cccccc' : '#ff8a2a', l: nb ? '#eeeeee' : '#f2b400', b: c('bleu'), g: nb ? '#ffffff' : '#a66be0', ...o });
    let s = K.fond(c('ciel')) + C(K.r(-30, 520, 1110, 1000, c('ciel2'), 0, RIEN)), T = 'pixelify-sans';
    // ── Le décor : nuages, collines en escalier. ──
    s += C(px(700, 214, 14, NUAGE) + px(-60, 640, 14, NUAGE) + px(840, 760, 12, NUAGE) + px(300, 1010, 12, NUAGE));
    const col = (x, n, p, f) => K.p(`M${x} 1300${suite(n, i => `V${1300 - (i + 1) * p}h${p}`).join('')}h${p * 2}${suite(n, i => `V${1300 - (n - i - 1) * p}h${p}`).join('')}Z`, f, RIEN); s += C(col(-120, 9, 36, c('col2')) + col(560, 11, 36, c('col2')) + col(180, 6, 36, c('col')) + col(800, 5, 36, c('col')));
    // ── Le titre, le héros, les vies. ──
    const enseigne = (y, t, f) => titre(K, 68, y, t, 114, { F: T, w: 700, a: 'start', f, bord: '#23203f', be: 14, ombre: '#23203f', dx: 7, dy: 8, q: 'style="stroke-linejoin:miter"' }); s += enseigne(112, 'NIVEAU', c('or')) + enseigne(216, 'SUIVANT', '#ffffff');
    s += P(560, 54, 104, 92, c('brique'), K.o(5)) + C(K.p('M563 57H661V67H573V143H563Z', c('clair'), RIEN) + K.p('M661 57V143H563V133H651V57Z', c('fonce'), RIEN)) + [[572, 66], [644, 66], [572, 126], [644, 126]].map(([x, y]) => K.r(x, y, 8, 8, nb ? '#111' : E, 0, RIEN)).join('') + K.t(612, 103, K.n, 70, { w: 900, f: nb ? '#111' : E });
    s += signes(K, 556, 176, 56, (p) => px(-1, 0, 6.4, COEUR, { r: p ? c('rouge') : '#ffffff' }));
    s += K.p('M738 196C742 128 762 84 806 66', 'none', K.o(6, 'stroke-dasharray="2 18"')) + px(796, 44, 10, CANARD);
    s += K.consigne(66, 302, 918, 152, { z: 43, w: 600, lh: 1.14 });
    // ── Cinq niveaux : un panneau, quatre blocs, quatre pièces. ──
    NIVEAUX.forEach((n, i) => { s += niveau(n, i, 602 + i * 160); });
    // ── Le sol de briques, la gelée, le drapeau. ──
    s += P(-40, 1262, 1130, 360, c('terre')) + C(suite(5, r => suite(10, k => K.r(-40 + k * 120 + (r % 2 ? 60 : 0), 1290 + r * 62, 112, 54, c('terre2'), 0, `${RIEN} opacity=".45"`)).join('')).join('')) + P(-40, 1242, 1130, 26, c('herbe')) + C(suite(38, k => K.r(-40 + k * 30, 1262, 15, k % 2 ? 10 : 18, c('herbe'), 0, RIEN)).join(''));
    s += K.cases(1354, { cote: 114, jeu: 60, rx: 0, marque: 25, z: 88, dessin: (x, y, k) => C(K.r(x + 8, y + 8, k, k, '#23203f', 0, `${RIEN} opacity=".35"`)) + K.r(x, y, k, k, '#ffffff', 0, K.o(5)) });
    return s + K.pied({ w: 700, z: 21, f: nb ? '#111' : '#ffffff' });
    /** Un niveau : la plateforme d'herbe a son dessus en y. */
    function niveau([e, L, l], i, y) { const ok = suivant(NIVEAUX[i]); let g = i === 4 ? '' : P(-40, y, 1130, 16, c('herbe')) + C(suite(38, k => K.r(-40 + k * 30, y + 14, 15, k % 2 ? 8 : 14, c('herbe'), 0, RIEN)).join(''));
      g += P(108, y - 26, 16, 26, c('terre2')) + P(246, y - 26, 16, 26, c('terre2')) + P(66, y - 104, 246, 80, c('creme'), K.o(5)) + P(66, y - 104, 44, 80, c('bleu'), K.o(5)) + K.t(88, y - 63, i + 1, 46, { w: 800, f: nb ? '#111' : '#ffffff' }) + ex(K, 212, y - 63, e, e.length > 11 ? 41 : 46, { w: 700 });
      L.forEach((t, j) => { const w = 158, x = 330 + j * (w + 7.4); if (nb) g += P(x, y - 76, w, 64, '#ffffff', K.o(4)); else g += P(x, y - 76, w, 64, c('brique'), K.o(4)) + K.p(`M${x + 2} ${y - 74}h${w - 4}v7h${11 - w}v53h-7Z`, c('clair'), RIEN) + K.p(`M${x + w - 2} ${y - 74}v60h${4 - w}v-7h${w - 11}v-53Z`, c('fonce'), RIEN);
        g += K.r(x + 10, y - 66, w - 20, 44, c('creme'), 0, RIEN) + ex(K, x + w / 2, y - 43, t, t.length > 9 ? 39 : 42, { w: 700 });
        g += piece(x + w / 2, y - 104, l[j]) + (j === ok ? K.corr(K.p(`M${x - 5} ${y - 7}V${y - 81}H${x + w / 2 - 34}V${y - 138}H${x + w / 2 + 34}V${y - 81}H${x + w + 5}V${y - 7}Z`, 'none', K.o(14, '', '#ffffff')) + K.p(`M${x - 5} ${y - 7}V${y - 81}H${x + w / 2 - 34}V${y - 138}H${x + w / 2 + 34}V${y - 81}H${x + w + 5}V${y - 7}Z`, 'none', K.o(7, '', nb ? '#555' : K.ROUGE))) : ''); });
      return g; }
    /** Une pièce d'or en gros pixels, et sa lettre. */
    function piece(x, y, l) { return K.p(`M${x - 14} ${y - 28}h28v6h8v8h6v28h-6v8h-8v6h-28v-6h-8v-8h-6v-28h6v-8h8Z`, c('or'), K.o(4)) + K.t(x, y + 1, l, 44, { w: 800 }); } },
  etapes: ['On fait la même opération aux deux membres : la solution ne change pas.', 'Niveau 1 : on ajoute 7, donc 4<i>x</i> = 20 (F). Niveau 2 : on enlève 5, donc 3<i>x</i> = 15 (A). Niveau 3 : on divise par 5, donc <i>x</i> = −2 (B). Niveau 4 : on enlève 2<i>x</i>, donc 5<i>x</i> = 15 (L). Niveau 5 : on enlève 6, donc −2<i>x</i> = 4 (E) ; le « − » reste devant 2<i>x</i>. Le mot : FABLE.'] };

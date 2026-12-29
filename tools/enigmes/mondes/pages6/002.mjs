// LE CHIFFRE DANS LA FOULE — douze coureurs vus d'un pont ; tous les dossards sont faits des six mêmes chiffres : 2, 3, 4, 5, 7, 8. Une fiche donne un chiffre et son rang : un seul coureur convient, et sa casquette porte la lettre.
// Les pièges : « centaines » et « centaines de mille », « dizaines » et « dizaines de mille », « unités » et « unités de mille » ; à chaque fiche correspond aussi un coureur jumeau, au rang du même nom.
// Unicité : verifier() relit les dossards et exige un seul coureur par fiche, et un jumeau au moins. En se trompant de rang, on n'écrit aucun mot (toutes les suites essayées au dictionnaire).
import { RANGS, RIEN, casesA, chiffre, courbe, crayon, doux, lu, oval, seul, suite, tranches } from '../outils-6-01.mjs';
// [dossard, lettre, peau, casquette, maillot, allure]
const FOULE = [
  ['354 278', 'S', '#8a5636', '#ff5a3c', '#ffffff', 'moustache'], ['245 387', 'P', '#fbd9b6', '#ffcf33', '#19b5b0', 'souriant'], ['758 342', 'L', '#a5673e', '#19b5b0', '#ff8fa8', 'couettes'], ['843 257', 'A', '#f6c79a', '#ffffff', '#ff5a3c', 'langue'],
  ['782 543', 'E', '#a5673e', '#ffcf33', '#5b6ee0', 'barbe'], ['524 837', 'O', '#f6c79a', '#ff5a3c', '#ffcf33', 'lunettes'], ['572 384', 'C', '#d99a68', '#5b6ee0', '#ffffff', 'boucles'], ['437 582', 'I', '#8a5636', '#ffffff', '#19b5b0', 'fatigue'],
  ['547 328', 'M', '#fbd9b6', '#ff8fa8', '#5b6ee0', 'couettes'], ['348 257', 'N', '#d99a68', '#19b5b0', '#ff5a3c', 'langue'], ['742 358', 'T', '#f6c79a', '#ff5a3c', '#ffffff', 'moustache'], ['237 485', 'R', '#8a5636', '#ffcf33', '#ff8fa8', 'souriant']];
// Une fiche : [le chiffre, son rang].
const FICHES = [[7, 'dizaines de mille'], [4, 'centaines'], [8, 'centaines de mille'], [2, 'dizaines'], [5, 'unités de mille'], [3, 'unités']];
const convient = ([d, r], k = 0) => (c) => chiffre(lu(c[0]), (RANGS.indexOf(r) + k) % 6) === d, trouve = (f) => seul(FOULE, convient(f), f.join(' '));
export default { nom: 'Le chiffre dans la foule', reponse: 'CRAMPE', dur: 1, maths: ['valeur d’un chiffre selon son rang'], mecanisme: 'un chiffre, son rang, un seul dossard', monde: 'un marathon vu d’un pont, sous une grande arche gonflable', source: '6e, chapitre 1',
  police: 'barlow-condensed', polices: ['lilita-one', 'rubik'], C: { encre: '#1d2340', route: '#cdd5e8', herbe: '#a5d67f', rouge: '#ff5a3c', jaune: '#ffcf33', turq: '#19b5b0', pont: '#33407a', corr: '#c4123f' }, NB: { route: '#ffffff', herbe: '#ffffff', rouge: '#ffffff', jaune: '#ffffff', turq: '#ffffff', pont: '#ffffff' },
  consigne: 'Quel coureur correspond à chaque fiche ? Écris la lettre de sa casquette.', pouce: 'Coupe le dossard en deux : à gauche, les mille. Unités, dizaines, centaines, deux fois.',
  verifier: () => { if (new Set(FOULE.map(c => [...String(lu(c[0]))].sort().join(''))).size !== 1) throw new Error('les dossards n’ont pas les mêmes chiffres'); FICHES.forEach(f => { if (!FOULE.some(convient(f, 3))) throw new Error('pas de jumeau : ' + f); }); return FICHES.map(f => trouve(f)[1]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, B = 'barlow-condensed', { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 4), { n1 } = K;
    // La route, qui s'élargit vers nous ; l'herbe et ses spectateurs, tout petits.
    let s = K.fond(nb ? '#fff' : c('herbe')) + F('M150 150L-90 1080H1140L900 150Z', c('route')) + C(K.p('M172 150L-60 1080M878 150L1110 1080', 'none', K.o(9, '', '#ffffff')));
    s += [[338, 1], [525, 0], [712, -1]].map(([x, g]) => D(`M${525 + (x - 525) * .8} 318L${x - g * 46} 1080`, 8, '#ffffff', '#bbbbbb', 'stroke-dasharray="46 40"')).join('');
    const q = K.alea(5); s += [0, 1].map(g => suite(17, i => { const y = 330 + i * 44, b = 150 - (y - 150) * .258, x = (g ? 1050 - b + 22 : b - 22) + q(-6, 6); return b < -20 ? '' : K.ov(x, y + 14, 15, 17, nb ? '#fff' : ['#ff5a3c', '#19b5b0', '#ffcf33', '#5b6ee0'][(i + g) % 4], K.o(3)) + K.ro(x, y - 6, 11, nb ? '#fff' : ['#f6c79a', '#8a5636', '#fbd9b6'][i % 3], K.o(3)); }).join('')).join('');
    // ── Les douze coureurs, le dernier rang d'abord. ──
    const gagnants = FICHES.map(f => trouve(f)[1]);
    FOULE.forEach((k, i) => { const r = i >> 2, x = 186 + (i % 4) * 226 + [0, 12, -8][r] - (r === 1 ? 6 : 0), y = 478 + r * 226 + [0, 14, -4, 10][(i + r) % 4]; s += K.g(x, y, coureur(K, k, i % 2) + (gagnants.includes(k[1]) ? K.corr(K.ro(0, -106, 34, 'none', K.o(8, '', K.ROUGE))) : '')); });
    // ── L'arche gonflable, et le titre qui la suit. ──
    s += K.p('M-40 1000V250Q-40 60 200 44Q525 14 850 44Q1090 60 1090 250V1000H1028V290Q1022 196 850 178Q525 150 200 178Q28 196 22 290V1000Z', c('rouge'), K.o(5)) + D('M28 226Q60 200 60 200M990 200L1022 226M118 56Q104 120 122 188M932 56Q946 120 928 188M22 420H-40M22 640H-40M22 860H-40M1028 420H1090M1028 640H1090M1028 860H1090', 4) + C(K.p('M140 74Q525 30 910 74', 'none', K.o(9, 'opacity=".55"', '#ffffff')));
    s += K.decor(courbe(K, 'ombre', 'M130 150Q525 112 925 150', this.nom, 84, { F: 'lilita-one', f: nb ? '#bbbbbb' : '#8f1f14' })) + courbe(K, 'titre', 'M126 144Q525 106 921 144', this.nom, 84, { F: 'lilita-one', f: nb ? '#111' : '#fffbe8' });
    s += K.consigne(168, 192, 706, 112, { z: 46, w: 600, lh: 1.1, a: 'center', v: 'center' });
    s += Fr(116, 246, 45, c('jaune')) + K.t(116, 249, K.n, 56, { F: 'rubik', w: 700 });
    s += K.points(906, 248, { pas: 34, signe: (x, y, p) => K.g(x, y, K.p('M-12 -24C-4 -28 6 -27 10 -20C13 -12 9 -4 10 4C12 14 8 26 0 26S-11 16 -10 6C-10 -4 -17 -14 -12 -24Z', p ? (nb ? '#111' : c('rouge')) : '#fff', K.o(3.4))) });
    // ── Le parapet du pont, et les six fiches scotchées dessus. ──
    s += Fq(-40, 1034, 1130, 620, c('pont')) + Fq(-40, 1022, 1130, 26, nb ? '#fff' : '#4a59a0');
    s += FICHES.map(([d, r], i) => { const x = i % 2 ? 535 : 58, y = 1062 + (i >> 1) * 143, w = 457; return K.g(x, y, Fq(0, 0, w, 126, '#ffffff', 10) + F(doux([[0, 0], [38, 0, 1], [38, 126, 1], [0, 126]], 10), c('jaune')) + K.t(19.5, 65, i + 1, 40, { F: 'rubik', w: 700 }) + K.txt(47, 8, 292, 110, `<span style="font-size:58px;font-weight:800;line-height:.8">${d}</span> est mon chiffre<br>des ${r}`, { z: 36.5, w: 600, lh: 1.16, v: 'center' })); }).join('');
    const L = FICHES.map((_, i) => [(i % 2 ? 535 : 58) + 344, 1062 + (i >> 1) * 143 + 11]);
    s += pigeon(K, 980, 1022);
    return s + C(K.grain(.08, '#1d2340')) + casesA(K, L, { cote: 104, z: 80, F: 'rubik', rx: 8 }) + K.pied({ z: 21, w: 600, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['Je coupe chaque dossard en deux tranches : à gauche les mille, à droite les unités simples. Dans chaque tranche : centaines, dizaines, unités.', '1 : 572 384, C. 2 : 237 485, R. 3 : 843 257, A. 4 : 547 328, M. 5 : 245 387, P. 6 : 782 543, E.', 'Dans 354 278, 7 est le chiffre des dizaines, pas celui des dizaines de mille : mauvaise tranche ! Aïe, une CRAMPE !'] };
/** Un coureur vu d'en haut, le dossard au milieu en (0, 6) ; la casquette et sa lettre au-dessus. g : quelle jambe est devant. */
function coureur(K, [num, lettre, peau, cap, maillot, mine], g) { const nb = K.nb, E = K.encre, { F, Fr, Fv, Fq, T, D, C, A } = crayon(K, 3.8), P = (d) => T(d, 20, peau, '#ffffff', 3.6), k = g ? 1 : -1; let s = C(K.ov(26, 112, 78, 24, '#1d2340', 'stroke="none" opacity=".16"'));
  // Les jambes : l'une vers nous, sa semelle ; l'autre derrière.
  s += K.g(0, 0, P('M-26 66L-30 92') + Fv(-31, 102, 15, 11, '#ffffff') + P('M26 66L32 104') + F('M14 104C14 94 50 94 50 106C52 122 48 134 32 134S12 122 14 104Z', nb ? '#dddddd' : cap === '#ffffff' ? '#ff5a3c' : cap) + D('M20 116H45', 3.4), 1, 0, k);
  s += F('M-54 40H54L60 84Q30 92 6 84L0 70L-6 84Q-30 92 -60 84Z', nb ? '#ffffff' : '#33407a');
  // Les bras : un coude en arrière, un poing devant.
  s += K.g(0, 0, P('M-56 -22L-90 10L-88 46') + Fr(-88, 52, 14, peau) + P('M56 -22L92 -2L88 -40') + Fr(88, -46, 14, peau), 1, 0, k);
  s += F('M-34 -44Q0 -30 34 -44Q58 -42 66 -22L54 50Q0 60 -54 50L-66 -22Q-58 -42 -34 -44Z', maillot) + (maillot === '#ffffff' ? D('M-60 -4L-52 40M60 -4L52 40', 7, '#ff5a3c', '#bbbbbb') : '');
  // Les cheveux qui dépassent, puis le visage.
  const fonce = K.lum(peau) < .5, ch = { couettes: fonce ? '#33201a' : '#8f3b22', boucles: '#3b2012' }[mine];
  if (mine === 'couettes') s += F('M-34 -74C-66 -84 -76 -56 -62 -36C-52 -44 -40 -52 -32 -58ZM34 -74C66 -84 76 -56 62 -36C52 -44 40 -52 32 -58Z', ch, '#cccccc');
  if (mine === 'boucles') s += [[-38, -76], [-42, -58], [-34, -44], [38, -76], [42, -58], [34, -44]].map(([x, y]) => Fr(x, y, 12, ch, '#999999', 3)).join('');
  s += Fr(-37, -60, 8, peau) + Fr(37, -60, 8, peau) + F('M-37 -86C-40 -44 -22 -26 0 -26S40 -44 37 -86Z', peau);
  const yeux = (r = 4.4, y = -62) => K.ro(-14, y, r, E, RIEN) + K.ro(14, y, r, E, RIEN), joue = C([-25, 25].map(x => K.ro(x, -50, 6, '#ff5a3c', 'stroke="none" opacity=".45"')).join(''));
  const goutte = (x, y) => F(`M${x} ${y - 12}q9 13 0 17q-9 -4 0 -17Z`, '#7fd4f2', '#ffffff', 2.8);
  if (mine === 'souriant') s += yeux() + joue + K.p('M-13 -48Q0 -44 13 -48Q10 -34 0 -34T-13 -48Z', '#ffffff', K.o(3));
  if (mine === 'moustache') s += yeux() + joue + K.p('M0 -50C-8 -56 -22 -52 -26 -42C-14 -40 -4 -40 0 -45C4 -40 14 -40 26 -42C22 -52 8 -56 0 -50Z', nb ? '#777' : fonce ? '#33201a' : '#8f5a22', K.o(3));
  if (mine === 'couettes') s += D('M-20 -60q6 -8 12 0M8 -60q6 -8 12 0', 3.6) + joue + D('M-8 -44Q0 -37 8 -44', 3.4);
  if (mine === 'langue') s += yeux() + goutte(-46, -84) + K.p('M-14 -48H14Q10 -36 0 -36T-14 -48Z', E, K.o(3)) + K.p('M-7 -42q7 -4 14 0v9q-7 9 -14 0Z', nb ? '#dddddd' : '#ff8fa8', K.o(2.8));
  if (mine === 'barbe') s += K.p('M-37 -66C-38 -30 -20 -16 0 -16S38 -30 37 -66C28 -50 14 -54 0 -54S-28 -50 -37 -66Z', nb ? '#dddddd' : fonce ? '#4a2c20' : '#c46a2c', K.o(3.4)) + yeux() + D('M-8 -42Q0 -36 8 -42', 3.4, fonce ? '#f6c79a' : E);
  if (mine === 'lunettes') s += K.p('M-31 -70H31L27 -54Q14 -48 4 -60H-4Q-14 -48 -27 -54Z', E, K.o(3)) + D('M-22 -64l8 0M10 -64l8 0', 3, '#ffffff', '#ffffff') + D('M-10 -42H10', 3.6);
  if (mine === 'boucles') s += K.ro(-14, -60, 7, '#fff', K.o(3)) + K.ro(14, -60, 7, '#fff', K.o(3)) + yeux(3.4, -59) + joue + K.ov(0, -42, 6, 7, E, RIEN);
  if (mine === 'fatigue') s += D('M-20 -62L-8 -58M20 -62L8 -58', 3.8) + goutte(46, -80) + goutte(-46, -66) + D('M-11 -40q5 -6 10 0t11 0', 3.4);
  // La casquette, la visière vers nous, et la lettre.
  s += F('M-42 -84C-46 -124 -28 -146 0 -146S46 -124 42 -84Q0 -96 -42 -84Z', cap) + F('M-46 -80Q0 -104 46 -80Q34 -70 0 -76T-46 -80Z', cap, '#dddddd') + K.ro(0, -112, 26, '#ffffff', K.o(3.4)) + K.t(0, -109.5, lettre, 42, { F: 'rubik', w: 700 });
  // Le dossard et ses quatre épingles.
  s += K.r(-73, -20, 146, 54, '#ffffff', 5, K.o(3.8)) + [[-67, -14], [67, -14]].map(([x, y]) => K.ro(x, y, 2.4, E, RIEN)).join('') + tranches(K, 0, 8.5, num, 44, { F: 'barlow-condensed', w: 700, e: .24 });
  return s; }
function pigeon(K, x, y) { const { F, Fr, D } = crayon(K, 3.4); return K.g(x, y, D('M-8 -8V2M6 -8V2', 4, '#ff5a3c') + F('M-44 -22C-60 -26 -70 -20 -78 -12C-60 -6 -40 -4 -22 -6C10 -4 26 -16 24 -36C24 -50 28 -58 22 -66C14 -76 -2 -74 -4 -60C-6 -46 -26 -34 -44 -22Z', '#8b96c9', '#dddddd') + F('M22 -62L36 -56L22 -52Z', '#ffcf33') + K.ro(12, -62, 4, K.encre, RIEN) + D('M-46 -20Q-24 -10 -4 -26M-40 -28Q-22 -20 -8 -34', 3) + D('M-2 -50Q10 -44 24 -48', 4, '#19b5b0', '#777777')); }

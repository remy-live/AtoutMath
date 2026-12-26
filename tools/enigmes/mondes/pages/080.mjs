// LES MOTS QUI GLISSENT — chaque mot coulisse dans sa rangée de huit cases ; jamais deux fois la même lettre dans une colonne. La colonne rouge, la même pour tous, donne le mot.
// Le piège : croire qu'un mot bien calé contre le bord y reste. verifier() essaie les 4 × 2 × 3 × 4 × 4 × 5 × 4 = 7 680 façons de poser les sept mots : une seule n'a aucun doublon.
// Et l'on n'a jamais à deviner : en ôtant seulement ce qu'un voisin interdit toujours, tout se fixe en cinq tours (mondes-A/p1.mjs).
import { veines } from './../outils-A.mjs';
const M = ['LIVRE', 'FEUILLE', 'BUVARD', 'MARGE', 'OUTIL', 'BLOC', 'REGLE'], N = 8, ROUGE = 4, EX = [['BOIS', 0], ['MOT', 1], ['OR', 0]];
const heurte = (a, i, b, j) => { for (let c = 0; c < N; c++) if (a[c - i] && a[c - i] === b[c - j]) return true; return false; };
const poses = () => { const S = [], O = []; (function pose(k) { if (k === M.length) { S.push([...O]); return; } for (let i = 0; i <= N - M[k].length; i++) if (O.every((j, q) => !heurte(M[q], j, M[k], i))) { O.push(i); pose(k + 1); O.pop(); } })(0); if (S.length !== 1) throw new Error(S.length + ' façons de ranger les mots'); return S[0]; };
export default { nom: 'Les mots qui glissent', reponse: 'VIRGULE', dur: 3, maths: ['déduction', 'position'], mecanisme: 'des mots qui coulissent, sans doublon', monde: 'casse d’imprimeur : caractères de bois, encre rouge et noire', source: 'idée 1',
  police: 'alfa-slab-one', polices: ['courier-prime'], C: { encre: '#231914', kraft: '#cfa871', papier: '#f3e4c4', erable: '#ecca90', tranche: '#a87840', bois: '#6a4024', fond: '#4a2a17', rouge: '#bf2318', corr: '#1b4b9e' },
  NB: { kraft: '#ffffff', papier: '#ffffff', erable: '#ffffff', tranche: '#cfcfcf', bois: '#ffffff', fond: '#ffffff', rouge: '#111111' },
  consigne: 'Fais glisser chaque mot dans sa rangée. Dans une colonne, jamais deux fois la même lettre ! Puis lis la colonne à la flèche.', pouce: 'FEUILLE n’a que deux places possibles : commence par ce mot.',
  verifier: () => { const p = poses(); return M.map((m, i) => m[ROUGE - p[i]] || '?').join(''); },
  marque: (K, i) => K.t(0, 0, i + 1, 28, { f: K.c('encre') }),
  feuille(K) { const E = K.encre, R = K.c('rouge'), P = K.c('papier'), T = K.c('tranche'), sol = poses();
    // Un caractère de bois : sa tranche, sa face, et la lettre encrée.
    const bloc = (x, y, c, l, f = E, z = c * .7) => K.r(x + 2, y + 4, c - 3, c - 1, T, 4, K.nb ? K.o(2) : '') + K.r(x + 1, y, c - 3, c - 3, K.c('erable'), 4, K.o(K.nb ? 2.4 : 1.4, '', K.nb ? E : '#8a5c2c')) + veines(K, K.r(x + 1, y, c - 3, c - 3, '#000', 4, ''), '#a06a30', .5, 0, 5) + (l ? K.t(x + c / 2 - .5, y + c / 2, l, z, { f }) : '');
    let s = K.fond(K.c('kraft')) + K.grain(.16, '#6b4315', { fin: .35 }) + K.grain(.08, '#fff2d0', { fin: .9, g: 9 });
    // L'affiche : deux lignes de gros caractères, la seconde imprimée trois fois parce que le papier a glissé.
    const gros = K.fx.tampon(2.05, 8);
    s += K.p('M66 66H984', 'none', K.o(9)) + K.p('M66 80H984', 'none', K.o(2.4)) + K.avec(gros, K.t(66, 178, 'Les mots', 150, { a: 'start', q: 'textLength="640" lengthAdjust="spacingAndGlyphs"' })) + K.g(858, 170, K.avec(gros, K.r(-118, -66, 236, 132, R, 0, '')) + K.t(0, -3, 'qui', 92, { f: P }), 1, -5);
    s += [[-34, .16], [-18, .34]].map(([d, q]) => K.decor(K.t(100 + d, 338, 'glissent', 186, { a: 'start', f: R, q: `opacity="${q}" textLength="884" lengthAdjust="spacingAndGlyphs"` }))).join('') + K.avec(gros, K.t(100, 338, 'glissent', 186, { a: 'start', f: R, q: 'textLength="884" lengthAdjust="spacingAndGlyphs"' }));
    s += K.p('M66 450H984', 'none', K.o(2.4)) + K.t(66, 484, 'ÉNIGME ' + K.n, 29, { a: 'start' }) + K.points(842, 484, { pas: 32, signe: (x, y, p) => K.r(x - 11, y - 11, 22, 22, p ? E : 'none', 3, K.o(3)) }) + K.p('M66 512H984', 'none', K.o(2.4));
    // La consigne, sur son étiquette de laiton ; à côté, l'exemple : trois mots, avant et après.
    s += K.avec(K.fx.ombre(3, 5, 4, .35), K.r(66, 532, 452, 208, P, 6, K.o(3))) + [[80, 546], [504, 546], [80, 726], [504, 726]].map(([x, y]) => K.ro(x, y, 4.5, E, '')).join('') + K.consigne(92, 538, 412, 196, { F: 'courier-prime', w: 700, z: 27, lh: 1.17, v: 'center' });
    const mini = (x, i0) => K.suite(3, r => K.r(x - 4, 588 + r * 48 - 4, 172, 46, K.nb ? '#fff' : K.c('fond'), 4, K.nb ? K.o(1.6) : '') + [...EX[r][0]].map((l, i) => bloc(x + 41 * (i + (i0 ? EX[r][1] : 0)), 588 + r * 48, 41, l)).join('')).join('');
    s += K.t(626, 556, 'avant', 28, { F: 'courier-prime', w: 700 }) + K.t(892, 556, 'après', 28, { F: 'courier-prime', w: 700 }) + mini(544, 0) + mini(810, 1) + K.p('M728 654H786M770 640L788 654L770 668', 'none', K.o(6));
    // La casse : un tiroir qui traverse la page, sept glissières. À gauche les mots, à droite les places.
    const Y = 762, h = 72, cG = 52, X = 520, c = 58, bois = K.r(-40, Y, 1130, 7 * h + 56, K.c('bois'), 0, K.o(4));
    s += bois + veines(K, bois, '#241006', .6, 0, 7) + (K.nb ? '' : K.p(`M-40 ${Y + 6}H1090`, 'none', K.o(3, 'opacity=".5"', '#e0a868')));
    s += K.r(X + c * ROUGE - 4, Y + 2, c + 8, 7 * h + 52, K.nb ? '#dedede' : R, 0, '') + K.p(`M${X + c * (ROUGE + .5) - 14} ${Y + 8}h28l-14 18Z`, K.nb ? '#111' : P, '');
    s += M.map((m, r) => { const y = Y + 32 + r * h; return K.r(66, y, 432, 62, K.c('fond'), 5, K.nb ? K.o(2) : '') + (K.nb ? '' : K.p(`M68 ${y + 60}H496`, 'none', K.o(2.4, 'opacity=".55"', '#c98d54'))) + K.t(92, y + 32, r + 1, 30, { f: K.nb ? E : P }) + [...m].map((l, i) => bloc(118 + i * (cG + 1.6), y + 5, cG, l, i % 2 && 0 ? R : E)).join('') + K.r(X - 5, y, N * c + 10, 62, K.c('fond'), 5, K.nb ? K.o(2) : '') + K.suite(N, i => K.r(X + i * c + 2, y + 4, c - 4, 54, P, 3, i === ROUGE ? K.o(5, '', R) : K.nb ? K.o(1.6) : '')).join('') + K.corr([...m].map((l, i) => K.t(X + (i + sol[r] + .5) * c, y + 32, l, 38, { f: K.ROUGE })).join('')); }).join('');
    // Le composteur : une règle de fonte, et sept blocs encore vierges.
    const yb = 1396; s += K.avec(K.fx.ombre(4, 7, 5, .4), K.p(`M120 ${yb + 88}V${yb - 6}H142V${yb + 64}H930V${yb + 14}H952V${yb + 88}Z`, K.nb ? '#e6e6e6' : '#5d5d63', K.o(3))) + (K.nb ? '' : K.p(`M146 ${yb + 70}H926`, 'none', K.o(2.6, 'opacity=".5"', '#ffffff')));
    return s + K.cases(yb - 24, { cote: 84, jeu: 22, marque: 22, z: 60, dessin: (x, y, c) => bloc(x, y, c + 2, '') }) + K.pied({ F: 'courier-prime', w: 700, z: 16 }); },
  etapes: ['On ne place que ce qui est sûr : une place est interdite dès qu’elle heurte toujours le mot du dessus ou du dessous.', 'FEUILLE commence en 2, BUVARD en 1, OUTIL et BLOC en 4, LIVRE en 3, MARGE en 2 et RÈGLE en 1.', 'Il n’y a plus aucun doublon, et la colonne de la flèche se lit de haut en bas.'] };

// LES PLAQUES DE VERRE — sept plaques, cinq à empiler : à chaque place, on ne voit que la case pleine la plus haute. Une case vide laisse voir dessous ; une lettre ou un carré noir cache tout.
// La découverte : celle du dessus montre TOUT ce qu'elle porte, donc rien n'y est faux ; on l'enlève de la liste, et l'on recommence avec les places qui restent. Le piège : partir du dessous.
// verifier() essaie toutes les piles de cinq plaques prises parmi sept (2 520) : une seule montre GUITARE sans une tache.
const MOT = 'GUITARE', VIDE = '.', NOIR = '#', HAUT = 5;
const PLAQUES = [['I', 'OU..#..'], ['T', '..O.N##'], ['O', '#.ST..E'], ['B', 'G...A..'], ['S', 'S#I....'], ['N', '..#..R#'], ['A', '...##IE']];
const EX = { mot: 'CLE', plaques: ['.L.', 'C#.', 'P.E'] };
/** Ce qu'on voit d'en haut : à chaque place, la première case pleine en partant du dessus. */
const vue = (pile) => [...pile[0]].map((_, i) => { for (const p of pile) if (p[i] !== VIDE) return p[i]; return VIDE; }).join('');
const piles = () => { const S = [], va = (L) => { if (L.length === HAUT) { if (vue(L.map(i => PLAQUES[i][1])) === MOT) S.push(L); return; } PLAQUES.forEach((_, i) => { if (!L.includes(i)) va([...L, i]); }); }; va([]); return S; };
let _S = null; const pile = () => { if (!_S) _S = piles(); if (_S.length !== 1) throw new Error(_S.length + ' piles possibles'); return _S[0]; };
/** Une plaque vue de biais : un losange aplati ; f(i) dessine la case i, dans un carré de 40 centré en (0, 0). */
const biais = (K, x, y, n, c, f, fond) => `<g transform="matrix(1 0 -.62 .5 ${x} ${y})">${K.r(-6, -6, n * c + 12, c + 12, fond || K.c('eau'), 7, K.o(2.6))}${K.suite(n, i => K.g(c * (i + .5), c / 2, f(i), c / 40)).join('')}</g>`;
export default { nom: 'Les plaques de verre', reponse: 'BISON', dur: 3, maths: ['logique', 'ordre', 'repérage'], mecanisme: 'l’ordre des plaques', h: 590, source: 'nouveau',
  intro: 'Empile cinq de ces plaques : vues d’en haut, elles écrivent le nom de l’image. Une case vide laisse voir dessous ; une lettre ou un carré noir cache tout.',
  pouce: 'Celle du dessus montre tout ce qu’elle porte : rien ne doit y être faux.',
  verifier: () => pile().map(i => PLAQUES[i][0]).join(''), marque: (K, i) => K.mq(i + 1), image: (K) => K.ico('bison', 0, 0, 100),
  decor: (K) => { const o = K.o(4), b = '#fff'; // un microscope, et sa lame de verre
    return K.ro(2, -124, 104, K.c('paille'), 'stroke="none"') + K.p('M-74 0V-14Q-74 -22 -64 -22H70Q80 -22 80 -14V0Z', b, o) + K.p('M26 -22C78 -44 84 -120 34 -150L22 -132C54 -108 50 -62 10 -40V-22Z', b, o) + K.p('M50 -122Q60 -92 40 -62M56 -120Q66 -88 46 -56M44 -124Q52 -98 38 -72', 'none', K.o(1.6))
      + K.r(-66, -62, 104, 13, K.encre, 4, o) + K.r(-58, -71, 66, 9, K.c('eau'), 2, K.o(3)) + K.r(-36, -71, 18, 9, K.c('rouge'), 1, K.o(2.4)) + K.p('M-26 -49v27M-40 -22h28', 'none', K.o(5)) + K.ro(48, -46, 11, K.c('jaune'), o) + K.ro(48, -46, 3, K.encre, '')
      + K.g(-6, -140, K.r(-17, -66, 34, 78, b, 5, o) + K.r(-13, -90, 26, 24, K.encre, 3, o) + K.r(-20, -14, 40, 12, K.c('rouge'), 3, o) + K.p('M-13 12H13L8 34H-8Z', b, o) + K.r(-6, 34, 12, 14, K.encre, 2, K.o(3)) + K.hach([[6, -62], [16, -62], [16, -18], [6, -18]], 3, 1.5), 1, 18); },
  dessin: (K) => { const S = K.sol ? pile() : [], X = 98, C = 50, P0 = 214, PAS = 54.5; let s = '';
    const plein = (c, z = 30, f) => c === VIDE ? K.r(-16, -16, 32, 32, 'none', 4, K.o(1.3, 'stroke-dasharray="1 5"')) : c === NOIR ? K.r(-19, -19, 38, 38, K.encre, 4, K.o(2.4)) : K.r(-19, -19, 38, 38, '#fff', 4, K.o(2.4)) + K.t(0, 1, c, z, { w: 800, f: f || K.encre });
    // l'exemple : trois plaques en l'air, un œil au-dessus, et ce qu'il voit
    s += K.exemple(60, 6, 520, 122, EX.plaques.map((p, i) => K.t(66, 26 + i * 35, i + 1, 24, { w: 800, f: K.nb ? '#111' : '#e8503b' }) + biais(K, 122, 14 + i * 35, 3, 40, (j) => plein(p[j], 32))).join('')
      + K.fleche(262, 61, 300, 61, 4.4, 13) + K.g(326, 41, K.r(-7, -7, 146, 54, K.c('eau'), 8, K.o(3)) + [...vue(EX.plaques)].map((c, i) => K.g(20 + i * 46, 20, plein(c, 30))).join('')) + K.ico('key', 494, 61, 46));
    // le mot à lire, au-dessus des sept colonnes
    s += K.ico('guitar', 44, 170, 84) + K.suite(7, i => K.r(X + i * C + 4, 150, C - 8, 40, '#fff', 5, K.o(3)) + K.corr(K.t(X + (i + .5) * C, 171, MOT[i], 28, { w: 800, f: K.ROUGE }))).join('');
    // les sept plaques
    PLAQUES.forEach(([n, p], k) => { const y = P0 + k * PAS, r = S.indexOf(k); s += K.r(X - 6, y, 7 * C + 12, 47, K.c('eau'), 9, K.o(3)) + K.p(`M${X + 1} ${y + 30}v-16q0 -8 8 -8h10`, 'none', `stroke="#fff" stroke-width="4" stroke-linecap="round"`) + [...p].map((c, i) => K.g(X + (i + .5) * C, y + 23.5, plein(c))).join('') + K.t(56, y + 25, n, 40, { w: 800 });
      if (K.sol && r >= 0) s += K.ro(16, y + 24, 18, '#fff', `stroke="${K.ROUGE}" stroke-width="4"`) + K.t(16, y + 25, r + 1, 24, { w: 800, f: K.ROUGE }) + [...p].map((c, i) => c === MOT[i] && S.slice(0, r).every(q => PLAQUES[q][1][i] === VIDE) ? K.r(X + (i + .5) * C - 21, y + 2.5, 42, 42, 'none', 6, `stroke="${K.ROUGE}" stroke-width="4"`) : '').join(''); });
    // la pile à faire : un œil au-dessus, le numéro 1 en haut
    const px = 562, py = 330, d = 46;
    s += K.g(px, 236, K.p('M-32 0Q0 -30 32 0Q0 30 -32 0Z', '#fff', K.o(3.4)) + K.ro(0, 0, 9.5, K.encre, '')) + K.fleche(px, 266, px, 306, 4.4, 13) + K.suite(HAUT, i => biais(K, px - 34, py + i * d, 1, 92, () => '', K.c('eau'))).reverse().join('') + K.suite(HAUT, i => K.t(px - 2, py + 25 + i * d, i + 1, 27, { w: 800, f: K.nb ? '#111' : '#e8503b' })).join('');
    return s; },
  etapes: (() => { const L = 'La plaque du dessus se voit en entier : une seule n’a rien de faux, B, avec son G et son A. Sous elle, on ne regarde plus que les places encore vides.';
    return [L, 'I convient alors : B cache son O et son carré noir. Puis on recommence avec les places restantes : S, puis O, et N pour finir le mot GUITARE.', 'T et A ne servent à rien.']; })() };

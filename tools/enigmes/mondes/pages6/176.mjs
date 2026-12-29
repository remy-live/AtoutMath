// DU PLUS PETIT AU PLUS GRAND — six sculptures de cubes ; les petits ont 1 cm d'arête, les gros 2 cm. On compte les volumes en cm³, et l'on range.
// Les pièges : un gros cube ne vaut pas 2 petits, ni 4, mais 8 (deux couches de quatre) : qui se trompe trouve deux sculptures à égalité, ou un autre ordre. La plus haute, la girafe, n'est pas la plus grosse.
// Pour se contrôler : la somme des six volumes, 61 cm³, est écrite sous les cases. Un gros cube compté 1, 2 ou 4 la fait tomber à 47, 49 ou 53.
// Unicité : sansDoute() exige que chaque cube se voie, et qu'aucun cube ne puisse se cacher derrière ; les six volumes sont différents.
import { RIEN, boucle, cote, crayon, cubesV, doux, exige, gros, sansDoute, signes, somme, taille, unique } from '../outils-6-18.mjs';
const L = (z, ...Q) => Q.map(([x, y]) => [x, y, z]);
const SCULPTURES = {
  L: { nom: 'cactus', V: L(0, [2, 0], [2, 1], [2, 2], [2, 3], [2, 4], [1, 1], [0, 1], [0, 2], [3, 2], [4, 2], [4, 3]) },
  I: { nom: 'fauteuil', V: [...gros(0, 0, 0, 2, 'A'), [0, 2, 1], [1, 2, 1], [0, 3, 1], [1, 3, 1]] },
  U: { nom: 'girafe', V: L(0, [0, 0], [2, 0], [0, 1], [1, 1], [2, 1], [2, 2], [2, 3], [2, 4], [3, 4]) },
  S: { nom: 'locomotive', V: [...gros(0, 0, 0, 2, 'A'), ...L(0, [2, 0], [3, 0], [3, 1], [3, 2]), ...L(1, [2, 0], [3, 0])] },
  C: { nom: 'arche', V: L(0, [0, 0], [0, 1], [2, 0], [2, 1], [0, 2], [1, 2], [2, 2]) },
  O: { nom: 'chien', V: L(0, [0, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2], [4, 2]) },
};
const RANGS = ['LIU', 'SCO'], volume = (l) => SCULPTURES[l].V.length;
export default { nom: 'Du plus petit au plus grand', reponse: 'COULIS', dur: 2, maths: ['volume en cm³ : compter des cubes de 1 cm et de 2 cm d’arête'], mecanisme: 'des volumes à ranger', monde: 'une galerie d’art couleur menthe, des sculptures en glace au chocolat, une autruche critique', source: '6e, chapitre 18',
  police: 'poppins', polices: ['gravitas-one'], C: { encre: '#331710', menthe: '#bfe5d6', menthe2: '#a5d6c4', creme: '#fffaf0', choco: '#8a4b2b', noir: '#5a2c1a', cerise: '#d9435a', or: '#e9b44a', corr: '#c4123a' }, NB: { menthe: '#ffffff', menthe2: '#cccccc', creme: '#ffffff', choco: '#ffffff', noir: '#ffffff', cerise: '#ffffff', or: '#ffffff' },
  consigne: 'Calcule le volume de chaque sculpture, en cm³. Range-les du plus petit volume au plus grand, et écris leurs lettres.', pouce: 'Combien de petits cubes de 1 cm faut-il pour bâtir un cube de 2 cm d’arête ?',
  verifier: () => { const N = Object.keys(SCULPTURES); N.forEach(l => { const G = SCULPTURES[l].V.filter(v => v[3]); exige(sansDoute(SCULPTURES[l].V) === volume(l), l); exige(G.length % 8 === 0, 'gros cube'); }); unique(N.map(volume), 'volume'); exige(somme(N.map(volume)) === 61, 'la somme'); const R = [...N].sort((a, b) => volume(a) - volume(b)); for (const g of [1, 2, 4]) { const f = (l) => volume(l) - (SCULPTURES[l].V.some(v => v[3]) ? 8 - g : 0), F = [...N].sort((a, b) => f(a) - f(b)); exige(new Set(N.map(f)).size < 6 || F.join('') !== R.join(''), 'un gros cube compté ' + g + ' ne change rien'); } return R.join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, G = 'gravitas-one', { A, F, Fr, Fv, Fq, T, D, O, C, oeil } = crayon(K, 4), c0 = 50, ordre = [...'COULIS'];
    // Le mur menthe, ses moulures ; le sol en chocolat.
    let s = K.fond(c('menthe')) + [[-60, 470], [372, 470], [804, 470]].map(([x]) => K.p(`M${x + 20} 474H${x + 412}V1100H${x + 20}Z`, 'none', K.o(3, '', nb ? '#e4e4e4' : '#a5d6c4'))).join('');
    s += A('M-40 1130H1090V1640H-40Z', c('noir')) + D('M-40 1130H1090', 5) + O('M-40 1133H1090V1146H-40Z', '#8a4b2b');
    s += K.t(66, 98, 'Du plus petit', 61, { F: G, a: 'start', f: nb ? '#111' : c('noir') }) + K.t(66, 174, 'au plus grand', 57, { F: G, a: 'start', f: nb ? '#111' : c('cerise') });
    s += K.consigne(66, 212, 610, 256, { z: 42, w: 500, lh: 1.18 }) + autruche(838, 246);
    // ── La pancarte : les deux cubes. ──
    s += F(doux([[690, 234], [984, 234], [984, 454], [690, 454]], 12), c('creme'), '#ffffff', 4.4) + cubesV(K, 714, 388, c0, [[0, 0, 0]], tons(0)) + cubesV(K, 822, 388, c0, gros(0, 0, 0, 2, 'A'), tons(0)) + K.t(744, 424, '1 cm', 36, { w: 600 }) + K.t(874, 424, '2 cm', 36, { w: 600 }) + [[714, 764], [822, 922]].map(([a, b]) => cote(K, [a, 400], [b, 400], undefined, { h: 8, e: 3 })).join('');
    // ── Six sculptures sur leurs socles blancs. ──
    s += RANGS.map((R, r) => [...R].map((l, i) => socle(l, 202 + i * 312, r ? 1044 : 760, r * 3 + i)).join('')).join('');
    // ── Les cases, du plus petit au plus grand. ──
    const f = nb ? '#111' : c('creme'); s += K.t(120, 1192, 'le plus petit', 38, { a: 'start', w: 600, f }) + K.t(930, 1192, 'le plus grand', 38, { a: 'end', w: 600, f }) + D('M392 1194H652M636 1180L654 1194L636 1208', 5, nb ? '#111' : '#e9b44a');
    s += K.t(66, 1426, `Pour vérifier : ${somme(ordre.map(volume))} cm³ en tout.`, 38, { a: 'start', w: 600, f }) + K.t(910, 1412, K.n, 46, { F: G, f: nb ? '#111' : '#e9b44a' }) + signes(K, 870, 1458, 40, (p) => Fq(-13, -13, 26, 26, p ? c('or') : c('noir'), 3, p ? '#111111' : '#ffffff', 3).replace(E, nb ? '#111' : '#e9b44a'));
    return s + K.cases(1240, { cote: 118, jeu: 22, z: 90, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 4, K.o(6, '', nb ? '#111' : '#e9b44a')) }) + K.pied({ z: 20, w: 500, f });
    /** Trois parfums de chocolat, pour faire joli. */
    function tons(i) { return nb ? { f: '#ffffff', d: '#ffffff', c: '#dcdcdc', e: 4 } : { ...[{ f: '#9c5a36', d: '#cd9166', c: '#6d3a21' }, { f: '#ec9fa2', d: '#f9cbca', c: '#c4707a' }, { f: '#6a3825', d: '#96593f', c: '#43201a' }][i % 3], e: 4, trait: E }; }
    /** Un socle, sa sculpture, sa lettre et la place d'écrire son volume. (x, y) : le milieu du dessus. */
    function socle(l, x, y, i) { const V = SCULPTURES[l].V, w = taille(V)[0] * c0, k = ordre.indexOf(l);
      let g = F(`M${x - 134} ${y}L${x - 106} ${y - 40}H${x + 148}L${x + 128} ${y}Z`, c('creme'), '#ffffff', 4) + F(`M${x - 134} ${y}H${x + 128}V${y + 72}H${x - 134}Z`, c('creme'), '#ffffff', 4) + F(`M${x + 128} ${y}L${x + 148} ${y - 40}V${y + 40}L${x + 128} ${y + 72}Z`, '#dccbb4', '#e6e6e6', 4);
      g += cubesV(K, x - w / 2 - 2, y - 8, c0, V, tons([0, 1, 2, 2, 0, 1][i])) + yeux(l, x - w / 2 - 2, y - 8);
      g += K.ro(x - 100, y + 36, 29, c('or'), K.o(4)) + K.t(x - 100, y + 37, l, 42, { w: 700 }) + K.p(`M${x - 58} ${y + 54}H${x + 30}`, 'none', K.o(3, 'stroke-dasharray="2 8"')) + K.t(x + 118, y + 37, 'cm³', 36, { w: 600, a: 'end' });
      return g + K.corr(K.t(x - 14, y + 32, volume(l), 46, { w: 700, f: K.ROUGE })); }
    /** Deux pastilles de sucre pour les yeux, sur le cube de la tête : on reconnaît la bête, on ne compte rien. */
    function yeux(l, x, y) { const q = { U: [3, 4], O: [4, 2] }[l]; if (!q) return ''; const X = x + (q[0] + .5) * c0, Y = y - (q[1] + .5) * c0; return [-9, 11].map(d => K.ro(X + d, Y - 5, 7.5, '#ffffff', K.o(2.6)) + K.ro(X + d + 2, Y - 4, 3.2, E, RIEN)).join('') + (l === 'O' ? K.p(`M${X - 2} ${Y + 11}h12`, 'none', K.o(4)) : ''); }
    /** L'autruche critique d'art : elle tient la pancarte, et ses lunettes. */
    function autruche(x, y) { const P = '#f3c3b4'; let g = '';
      g += T('M10 6C44 -44 20 -78 16 -118', 27, P) + D('M26 -20q10 4 14 0M27 -44q8 4 13 0M22 -68q8 4 12 0', 2.6, '#cf9484', '#999999');
      g += F(boucle([[-70, -2], [-84, -20], [-62, -36], [-44, -26], [-34, -48], [-8, -40], [8, -54], [34, -42], [58, -50], [70, -28], [96, -26], [92, -4], [70, 6], [-50, 8]]), '#ffffff', '#ffffff', 4) + D('M-52 -14q10 -8 18 0M-14 -24q10 -8 18 0M26 -26q10 -8 18 0M56 -12q10 -8 18 0', 3, '#c9b8a8', '#999999');
      g += F('M-22 -150C-20 -180 0 -190 22 -186C48 -182 56 -160 50 -138C44 -118 14 -110 -6 -120C-18 -126 -24 -136 -22 -150Z', P, '#ffffff', 4.2) + F('M-14 -146C-44 -146 -78 -134 -86 -122C-66 -112 -30 -112 -8 -122Z', c('or'), '#e4e4e4', 4.2) + D('M-84 -122C-60 -128 -34 -128 -12 -132', 3.2) + D('M12 -188L4 -204M22 -188L24 -206M32 -185L42 -200', 4);
      g += oeil(-2, -152, 14, -.7, .2) + oeil(28, -154, 15, -.7, .2) + F('M-20 -164C-22 -140 -12 -134 2 -136C14 -138 16 -150 14 -166L-28 -174ZM12 -166C10 -142 20 -136 32 -138C46 -140 48 -154 46 -168L56 -178Z', 'none', 'none', 5.4).replace(new RegExp(`stroke="${E}"`), `stroke="${nb ? '#111' : '#d9435a'}"`);
      return K.g(x, y, g); }
  },
  etapes: ['Un gros cube, c’est deux étages de 4 petits, soit 8 cm³. Le fauteuil I, 8 + 4 = 12. La locomotive S, 8 + 6 = 14.', 'Les autres se comptent un par un : l’arche C, 7 ; le chien O, 8 ; la girafe U, 9 ; le cactus L, 11.', 'Dans l’ordre : 7, 8, 9, 11, 12, 14. En tout, 61. La girafe est haute, mais pas si grosse. Et si le musée chauffe ? Du COULIS !'] };

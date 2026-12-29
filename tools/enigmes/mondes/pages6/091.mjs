// DEUX FOIS PLUS — une papeterie tenue par des pies. 3 stylos coûtent 4 € : 2 fois, 3 fois, 10 fois plus de stylos, c'est 2 fois, 3 fois, 10 fois plus cher. On trouve l'étiquette du prix, puis l'on suit son fil jusqu'à une lettre.
// Les pièges sont pendus aux autres fils : 7 € (3 stylos de plus, 3 € de plus), 10 € (6 de plus, 6 de plus), 31 €. Les 15 stylos « additionnés » mènent à 16 €, l'étiquette d'un autre sac.
// Unicité : verifier() calcule chaque prix à partir de l'affiche dessinée, exige une seule étiquette, et suit le fil tel qu'il est tracé (la même table sert au dessin).
import { crayon, donne, exige, fil, lire, n1, numero, oval, pareil, pastille, RIEN, seul, signes, suite, titre } from '../outils-6-10.mjs';
const AFFICHE = ['3', '4'], SACS = ['6', '9', '15', '12', '30'];
// Les étiquettes, de gauche à droite ; les lettres du bas, de gauche à droite ; et le fil : l'étiquette i tombe sur la lettre FILS[i].
const PRIX = ['7', '8', '10', '12', '16', '20', '31', '40'], BAS = ['I', 'T', 'O', 'S', 'N', 'B', 'E', 'U'], FILS = [3, 5, 6, 7, 0, 1, 2, 4];
const etiquette = (n) => PRIX.indexOf(seul(PRIX, p => pareil(p, donne(AFFICHE, n)), 'étiquette pour ' + n)), bout = (n) => BAS[FILS[etiquette(n)]];
const X = (i) => 118 + i * 116.4;
export default { nom: 'Deux fois plus', reponse: 'BUTIN', dur: 1, maths: ['proportionnalité : 2 fois, 3 fois, 10 fois plus'], mecanisme: 'le bon prix, puis le bon fil', monde: 'une papeterie jaune citron tenue par des pies', source: '6e, chapitre 10',
  police: 'fredoka', polices: ['bagel-fat-one'], C: { encre: '#1b2240', jaune: '#ffd84a', clair: '#fff6d2', bleu: '#2e5fb8', nuit: '#263a7a', rose: '#ff7f6b', menthe: '#7fd0b8', corr: '#d3263f' },
  NB: { jaune: '#ffffff', clair: '#ffffff', bleu: '#dddddd', nuit: '#dddddd', rose: '#ffffff', menthe: '#ffffff' },
  consigne: 'Le prix est proportionnel au nombre de stylos. Trouve le prix de chaque sac, suis le fil de ce prix et écris la lettre.', pouce: 'Dans 6 stylos, combien de paquets de 3 ? Chaque paquet coûte 4 €.',
  verifier: () => { exige(new Set(FILS).size === 8 && new Set(PRIX).size === 8, 'un fil par lettre'); SACS.forEach(n => { const plus = String((lire(n) - lire(AFFICHE[0]) + lire(AFFICHE[1])) / 1000); exige(!pareil(plus, donne(AFFICHE, n)), 'ajouter donnerait le même prix'); }); return SACS.map(bout).join(''); },
  marque: (K, i) => numero(K, 0, 0, i + 1, 27, K.c('nuit'), { z: 40 }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fq, D, C } = crayon(K, 4), T1 = 'bagel-fat-one';
    // ── Le mur citron et ses rayures ; le comptoir du bas. ──
    let s = K.fond(nb ? '#fff' : c('jaune')) + C(suite(12, i => K.r(-30 + i * 100, -40, 50, 1700, '#ffe06a', 0, RIEN)).join(''));
    s += C(K.ro(850, 230, 250, '#fff0ae', RIEN));
    s += K.g(836, 306, marchande(K));
    s += titre(K, 66, 116, 'Deux fois', 104, { F: T1, a: 'start', f: c('bleu'), bord: '#fffdf2', be: 14, ombre: '#e8a92c', dx: 6, dy: 8 }) + titre(K, 66, 206, 'plus', 106, { F: T1, a: 'start', f: c('rose'), bord: '#fffdf2', be: 14, ombre: '#e8a92c', dx: 6, dy: 8 });
    s += pastille(K, 384, 212, K.n, 42, { fond: '#ffffff', z: 46, F: 'fredoka' }) + signes(K, 466, 212, 44, p => K.g(0, 0, K.p('M-9 -26H9V14L0 30L-9 14Z', p ? (nb ? '#555' : c('rose')) : '#ffffff', K.o(3.4)) + K.p('M-9 -14H9', 'none', K.o(3)), 1, 18));
    s += K.consigne(66, 268, 612, 200, { z: 43, w: 500, lh: 1.12, v: 'center' });
    // ── L'affiche du magasin : trois stylos, 4 €, et ce que « proportionnel » veut dire. ──
    s += Fq(60, 470, 930, 122, '#ffffff', 16) + Fq(70, 480, 910, 102, 'none', 10, 'none', 2.4);
    s += K.t(98, 532, '3 stylos', 50, { w: 700, a: 'start' }) + suite(3, i => K.g(336 + i * 34, 531, stylo(K, ['#ff7f6b', '#2e5fb8', '#7fd0b8'][i]), .82, 14)).join('') + D('M440 531H496M480 516L497 531L480 546', 5) + K.t(556, 532, '4 €', 58, { w: 700 });
    s += D('M626 492V570', 3, E, '#111', 'stroke-dasharray="2 10"') + K.txt(646, 474, 330, 114, '2 fois plus de stylos,<br>2 fois plus cher.', { z: 36, w: 500, lh: 1.16, v: 'center', a: 'center' });
    // ── Les cinq sacs, sur l'étagère. ──
    s += SACS.map((n, i) => { const x = 146 + i * 189; return K.g(x, 766, sac(K, n, i + 1)); }).join('') + Fq(-40, 766, 1130, 16, '#c98336', 0, '#dddddd');
    // ── Les huit étiquettes, leurs fils mêlés, les lettres. ──
    const haut = 888, bas = 1230, TON = ['#ff7f6b', '#2e5fb8', '#35a58a', '#a457b5', '#f08a24', '#d24a86', '#6c7a94', '#8a5a34'];
    s += [0, 4, 1, 5, 2, 3, 6, 7].map(i => { const a = X(i), b = X(FILS[i]); return fil(K, `M${a} ${haut}C${a} ${haut + 170} ${b} ${bas - 190} ${b} ${bas - 30}`, TON[i], 6, '#ffdc58') + (SACS.some(n => etiquette(n) === i) ? K.corr(K.p(`M${a} ${haut}C${a} ${haut + 170} ${b} ${bas - 190} ${b} ${bas - 30}`, 'none', K.o(9, '', K.ROUGE))) : ''); }).join('');
    s += PRIX.map((p, i) => { const x = X(i), ok = SACS.findIndex(n => etiquette(n) === i); return F(`M${x - 50} ${haut - 60}Q${x - 50} ${haut - 70} ${x - 40} ${haut - 70}H${x + 40}Q${x + 50} ${haut - 70} ${x + 50} ${haut - 60}V${haut - 12}L${x + 26} ${haut + 14}H${x - 26}L${x - 50} ${haut - 12}Z`, '#ffffff') + K.t(x, haut - 34, p + '\u00a0€', 42, { w: 600 }) + K.ro(x, haut + 2, 6.5, nb ? '#fff' : c('jaune'), K.o(3)) + (ok >= 0 ? K.corr(K.r(x - 55, haut - 75, 110, 66, 'none', 16, K.o(7, '', K.ROUGE)) + K.ro(x + 34, haut + 44, 25, '#ffffff', K.o(3.6, '', K.ROUGE)) + K.t(x + 34, haut + 45, ok + 1, 38, { w: 700, f: K.ROUGE })) : ''); }).join('');
    s += BAS.map((l, i) => pastille(K, X(i), bas, l, 34, { fond: '#ffffff', z: 52, w: 600, e: 4 })).join('');
    // ── Le comptoir, le nid et les cases. ──
    s += Fq(-40, 1290, 1130, 400, c('bleu'), 0, '#ffffff') + Fq(-40, 1284, 1130, 16, '#c98336', 0, '#dddddd');
    return s + K.cases(1374, { cote: 104, jeu: 46, z: 80, marque: 40, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 14, K.o(5)) }) + K.pied({ z: 21, w: 500, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['L’affiche : 3 stylos coûtent 4 €. 1 : 6 stylos, c’est 2 fois plus, donc 8 € (B). 2 : 9 stylos, 3 fois plus, 12 € (U).', '3 : 15 stylos, 5 fois plus, 20 € (T). 4 : 12 stylos, 4 fois plus, 16 € (I). 5 : 30 stylos, 10 fois plus, 40 € (N).', 'Ajouter 3 des deux côtés ne marche pas : 3 stylos de plus coûtent 4 € de plus, pas 3 €.', 'Au fond du nid des pies : leur BUTIN.'] };
/** Un stylo debout, haut de 90. */
function stylo(K, f) { const { F, Fq } = crayon(K, 3.4); return F('M-9 26L0 48L9 26Z', '#ffffff') + Fq(-9, -40, 18, 68, f, 4) + Fq(-9, -40, 18, 24, '#ffffff', 4) + K.p('M12 -36V-10', 'none', K.o(4)); }
/** Un sac de papier fermé : on ne voit pas ce qu'il y a dedans, le nombre est écrit dessus. */
function sac(K, n, i) { const { F, Fq, D } = crayon(K, 4); return F('M-72 0L-78 -122H78L72 0Z', '#eec58e') + F('M-78 -122L-68 -134L-58 -122L-46 -134L-34 -122L-22 -134L-10 -122L2 -134L14 -122L26 -134L38 -122L50 -134L62 -122L70 -134L78 -122V-104H-78Z', '#d9a86a', '#dddddd') + Fq(-62, -99, 124, 91, '#ffffff', 10, '#ffffff', 3.2) + K.t(0, -72, n, 48, { w: 700 }) + K.t(0, -33, 'stylos', 36, { w: 500 }) + numero(K, -60, -132, i, 25, K.c('nuit'), { z: 37 }); }
/** La marchande : une pie bleu nuit et blanche, son tablier, un anneau qui brille au bec. */
function marchande(K) { const nb = K.nb, E = K.encre, { F, Fr, D, T, C } = crayon(K, 4), N = '#33509e', N2 = '#4d74c9', W = '#ffffff';
  let s = F('M60 60C120 70 176 40 214 -10L238 6C214 70 150 124 70 120Z', '#2f9c93', '#eeeeee') + D('M108 82C150 76 186 48 218 6', 3);
  s += F('M-84 164C-108 84 -92 4 -50 -30C-20 -52 40 -52 66 -22C100 20 104 96 86 164Z', W) + F('M-84 164C-108 84 -92 4 -50 -30C-20 -52 40 -52 66 -22C76 -8 80 6 82 20C40 44 -40 44 -88 16C-98 60 -96 120 -84 164Z', N, '#dddddd');
  s += F('M58 -20C104 4 126 70 112 136C84 130 62 90 56 40Z', N2, '#eeeeee') + F('M62 -8C82 0 98 22 104 44C90 46 74 36 62 20Z', '#ffffff', '#ffffff', 3.4) + D('M84 62Q94 92 104 122M72 52Q78 74 90 98', 3);
  // Le tablier.
  s += F('M-62 164C-68 120 -62 84 -54 70H50C58 84 62 120 58 164Z', '#ff7f6b') + F('M-30 104H26V136Q-2 150 -30 136Z', '#ffd84a') + K.g(-6, 96, stylo(K, '#7fd0b8'), .62, 10) + F('M-30 112H26V136Q-2 150 -30 136Z', '#ffd84a') + D('M-54 70Q-66 40 -62 16M50 70Q66 40 60 0', 4);
  // La tête, le bec, l'œil.
  s += F('M-74 -86C-78 -146 -40 -176 2 -174C48 -172 78 -140 74 -92C72 -50 44 -26 2 -26C-40 -26 -70 -44 -74 -86Z', N, '#dddddd') + F('M-64 -118C-92 -122 -128 -108 -152 -74C-122 -66 -94 -64 -66 -70Z', '#8b97ad') + D('M-150 -76C-122 -86 -98 -92 -70 -92', 3.4) + F('M-54 -168C-40 -200 0 -206 14 -178C6 -172 -30 -160 -54 -168Z', N2, '#eeeeee', 3.4);
  s += K.ro(-26, -106, 25, '#ffffff', K.o(3.6)) + K.ro(-33, -102, 12, E, RIEN) + K.ro(-29, -107, 4, '#fff', RIEN) + D('M-54 -140Q-32 -152 -8 -138', 5) + C(K.ov(4, -72, 13, 8, '#ff9f94', 'stroke="none" opacity=".75"'));
  // L'anneau volé, qui pend au bout du bec.
  s += K.g(20, -4, K.ro(-150, -46, 19, 'none', K.o(12)) + K.ro(-150, -46, 19, 'none', K.o(5, '', nb ? '#fff' : '#ffd84a')) + F('M-162 -28L-150 -12L-138 -28L-144 -36H-156Z', '#a8e3f2', '#ffffff', 3.4) + C(D('M-184 -30h-14M-178 -8l-10 9M-116 -30h14M-122 -8l10 9', 4, '#ffffff')));
  return s; }

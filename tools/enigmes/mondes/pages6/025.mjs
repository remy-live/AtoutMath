// RIEN ENTRE 2,3 ET 2,4 ? — cinq boîtes de sardines sur rails ; dans chacune, deux voyageuses et une place libre au milieu. Sur le quai, trois candidates : une seule porte un nombre compris entre les deux autres.
// Les pièges : « entre 2,3 et 2,4 il n'y a rien » ; 5,10 pris pour « après 5,9 » ; 2,03 et 4,5 dont on oublie le rang ; entre 7,12 et 7,13 il faut des millièmes ; entre 0,8 et 1,1 un entier convient.
// Unicité : verifier() exige une seule candidate par boîte. Sur les 243 suites de candidates, une seule écrit un mot (cherché au dictionnaire).
import { RIEN, crayon, entre, n1, seul, suite, vers } from '../outils-6-03.mjs';
const BOITES = [['2,3', '2,4', [['2,5', 'I'], ['2,35', 'H'], ['2,03', 'E']]], ['5,9', '6', [['5,10', 'E'], ['6,1', 'L'], ['5,94', 'U']]], ['4', '4,1', [['4,05', 'I'], ['4,5', 'U'], ['4,11', 'H']]], ['0,8', '1,1', [['1,12', 'B'], ['1', 'L'], ['0,79', 'V']]], ['7,12', '7,13', [['7,2', 'I'], ['7,14', 'L'], ['7,125', 'E']]]];
const assise = ([a, b, L]) => seul(L, ([n]) => entre(a, n, b), `entre ${a} et ${b}`);
export default { nom: 'Rien entre 2,3 et 2,4 ?', reponse: 'HUILE', dur: 2, maths: ['intercaler un décimal entre deux décimaux proches'], mecanisme: 'une place libre entre deux sardines', monde: 'une station de métro 1900, des rames en boîtes de sardines, des voyageuses argentées', source: '6e, chapitre 3',
  police: 'jost', polices: ['federo'], C: { encre: '#14233a', carreau: '#f4f1e4', joint: '#dcd8c6', fer: '#2f7a5b', fer2: '#1f5642', lampe: '#ffad33', boite: '#c4d3dc', huile: '#ffdf85', rouge: '#e2492f', marine: '#1f3f78', corr: '#d3222f' },
  NB: { carreau: '#ffffff', joint: '#e4e4e4', fer: '#dddddd', fer2: '#111111', lampe: '#ffffff', boite: '#ffffff', huile: '#ffffff', rouge: '#ffffff', marine: '#ffffff' },
  consigne: 'Dans chaque boîte de sardines, une place est libre. Qui va entre les deux nombres ? Écris sa lettre.',
  pouce: 'Entre 2,3 et 2,4, rien ? Et si tu écrivais 2,30 et 2,40 ?',
  verifier: () => BOITES.map(b => assise(b)[1]).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { F, Fr, Fv, Fq, A, Ar, T, D, O, C } = crayon(K, 4), G = 'federo';
    // ── La voûte carrelée : des carreaux biseautés, posés en quinconce. ──
    let s = K.fond(nb ? '#fff' : K.motif('carreaux', 120, 80, `<rect width="120" height="80" fill="#dcd8c6"/><rect x="2" y="2" width="116" height="36" rx="3" fill="#f4f1e4"/><rect x="-58" y="42" width="116" height="36" rx="3" fill="#f4f1e4"/><rect x="62" y="42" width="116" height="36" rx="3" fill="#f4f1e4"/><path d="M8 8H112M-52 48H52M68 48H172" stroke="#ffffff" stroke-width="4"/>`));
    // ── L'enseigne de fonte : deux tiges qui portent deux lampes, et le nom de la station sur sa plaque. ──
    const tige = (g) => K.g(525, 0, T('M446 336C452 300 440 280 446 236C450 190 470 160 446 118', 16, c('fer'), '#ddd') + T('M450 324C426 318 414 332 423 343', 9, c('fer'), '#ddd') + F('M418 122C416 86 430 66 446 56C462 66 476 86 474 122Q446 134 418 122Z', nb ? '#fff' : c('lampe'), '#fff') + O('M430 112C428 92 434 80 442 74C440 88 440 100 442 114Z', '#fff0c0') + F('M410 122Q446 142 482 122L474 144Q446 156 418 144Z', c('fer'), '#ddd'), 1, 0, g);
    s += C(K.ro(971, 96, 130, K.degrade('lueur', [[0, '#ffc35c', .75], [1, '#ffc35c', 0]], 'rond'), RIEN) + K.ro(79, 96, 130, 'url(#' + `m${K.n}${K.sol ? 's' : ''}-lueur)`, RIEN));
    s += tige(-1) + tige(1);
    s += F('M128 72Q150 46 190 58Q525 26 860 58Q900 46 922 72Q940 96 916 118Q936 150 906 170Q872 190 850 172Q525 200 200 172Q178 190 144 170Q114 150 134 118Q110 96 128 72Z', c('fer'), '#ddd') + F('M170 82Q525 52 880 82V152Q525 178 170 152Z', nb ? '#fff' : '#ffd98a');
    s += K.t(525, 119, 'Rien entre 2,3 et 2,4 ?', 74, { F: G, f: nb ? '#111' : '#1f5642', q: `stroke="${nb ? '#111' : '#1f5642'}" stroke-width="2.4"` });
    // ── La consigne et le numéro de la ligne. ──
    s += K.r(116, 206, 818, 158, nb ? '#fff' : c('marine'), 8, K.o(4)) + K.r(125, 215, 800, 140, 'none', 4, K.o(3, '', nb ? '#999' : '#ffffff'));
    s += K.consigne(146, 208, 640, 154, { z: 42, w: 500, lh: 1.08, v: 'center', f: nb ? '#111' : '#ffffff' });
    s += K.ro(860, 264, 44, nb ? '#fff' : c('lampe'), K.o(4)) + K.t(860, 267, K.n, 54, { w: 700 }) + K.points(824, 332, { pas: 36, signe: (x, y, p) => K.r(x - 13, y - 9, 26, 18, p ? nb ? '#111' : c('lampe') : nb ? '#fff' : c('marine'), 7, K.o(3, '', nb ? '#111' : '#ffffff')) });
    // ── Les cinq quais. ──
    s += BOITES.map((B, i) => { const y = 388 + i * 183, bon = assise(B);
      // Le quai et la voie : un bord clair, une bande d'ombre.
      let g = K.r(-40, y + 164, 1130, 22, nb ? '#fff' : '#3b4a63', 0, K.o(3.4)) + C(K.r(545, y + 156, 560, 10, '#ffcf3f', 0, K.o(3))) + (nb ? K.r(545, y + 156, 560, 10, '#fff', 0, K.o(3)) : '');
      // La boîte de sardines, posée sur le quai : le fer serti, l'huile, le nom de la conserve ; à gauche, le couvercle roulé autour de sa clé.
      g += Fq(66, y + 8, 478, 152, c('boite'), 34) + Fq(78, y + 18, 454, 112, c('huile'), 24) + D(`M100 ${y + 13}H510`, 2.4, '#8ea5b3', '#aaa') + K.decor(K.t(329, y + 145, 'SARDINES', 21, { w: 700, ls: 9, f: nb ? '#555' : '#4d6b80' }));
      g += D(`M97 ${y + 8}V${y - 4}`, 6) + K.ov(97, y - 13, 17, 10, 'none', K.o(11)) + K.ov(97, y - 13, 17, 10, 'none', K.o(4.5, '', nb ? '#fff' : '#dbe6ec')) + Fq(74, y + 6, 46, 156, nb ? '#fff' : '#dbe6ec', 10) + D(`M84 ${y + 24}V${y + 56}M84 ${y + 128}V${y + 148}M110 ${y + 24}V${y + 56}M110 ${y + 128}V${y + 148}`, 3, '#8ea5b3', '#aaa') + K.p(`M85 ${y + 12}a12 5 0 0 1 24 0a8 4 0 0 1 -16 1`, 'none', K.o(3));
      // Les deux voyageuses assises, la place vide.
      g += K.dans('boite' + i, `<rect x="80" y="${y - 30}" width="450" height="155" rx="22"/>`, [[196, B[0], 0], [462, B[1], 1]].map(([x, n, j]) => K.g(x, y + 40, sardine(K, (i * 2 + j) % 7, j ? -1 : 1))).join(''));
      g += [[196, B[0]], [462, B[1]]].map(([x, n]) => K.r(x - 60, y + 62, 120, 62, '#ffffff', 8, K.o(4)) + K.t(x, y + 90, n, 45, { w: 700 })).join('') + K.r(273, y + 28, 112, 94, '#ffffff', 10, K.o(4, 'stroke-dasharray="12 9"')) + K.corr(K.t(329, y + 77, bon[0], bon[0].length > 4 ? 36 : 43, { w: 700, f: K.ROUGE }));
      g += K.ro(97, y + 92, 28, nb ? '#fff' : c('marine'), K.o(4)) + K.t(97, y + 94, i + 1, 40, { w: 700, f: nb ? '#111' : '#ffffff' });
      // Les trois candidates, debout sur le quai, leur nombre et leur lettre devant elles.
      return g + B[2].map(([n, l], k) => { const x = 624 + k * 144; return K.g(x, y + 30, sardine(K, (i * 3 + k + 2) % 7, k === 2 ? -1 : 1)) + F(`M${x - 62} ${y + 46}h124q8 0 8 8v102h-140v-102q0 -8 8 -8Z`, '#ffffff') + K.t(x, y + 73, n, 43, { w: 700 }) + K.p(`M${x - 70} ${y + 102}h140v54h-140Z`, nb ? '#111' : c('marine'), K.o(4)) + K.t(x, y + 130, l, 40, { w: 700, f: '#ffffff' }) + (n === bon[0] ? K.corr(K.r(x - 72, y + 44, 144, 114, 'none', 10, K.o(9, '', nb ? '#555' : K.ROUGE))) : ''); }).join(''); }).join('');
    // ── Les cases : cinq tickets sur la voie. ──
    s += K.r(-40, 1308, 1130, 340, nb ? '#fff' : '#27354d', 0, RIEN);
    s += K.cases(1364, { cote: 110, jeu: 54, z: 86, dessin: (x, y, k, i) => K.r(x - 8, y - 8, k + 16, k + 16, nb ? '#fff' : c('huile'), 10, K.o(4)) + K.r(x, y, k, k, '#fff', 6, K.o(4)) + K.ro(x + k / 2, y - 14, 27, nb ? '#fff' : c('marine'), K.o(3.6, '', nb ? '#111' : '#ffffff')) + K.t(x + k / 2, y - 12, i + 1, 37, { w: 700, f: nb ? '#111' : '#ffffff' }) });
    return s + K.pied({ z: 20, w: 500, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['1 : j’écris 2,30 et 2,40 ; 2,35 est entre les deux, H. 2 : 5,90 < 5,94 < 6, donc U ; 5,10 est trop petit.', '3 : 4 < 4,05 < 4,10, donc I. 4 : 0,8 < 1 < 1,1, donc L : un entier aussi peut s’asseoir là.', '5 : 7,120 < 7,125 < 7,130, donc E. Entre deux décimaux, il reste toujours de la place. Et les sardines ont leur HUILE.'] };
const CHAPEAUX = ['melon', 'beret', 'casque', 'noeud', 'lunettes', 'plume', 'rien'];
/** Une sardine en buste, de profil, tournée vers la droite ; (0, 0) : la hauteur de l'œil. n : son chapeau ; m : -1 pour la retourner. */
function sardine(K, n, m = 1) { const nb = K.nb, E = K.encre, { F, Fr, Fv, T, D, Ar } = crayon(K, 3.6), q = CHAPEAUX[n];
  let s = F('M-40 18L-66 6Q-58 22 -62 42L-40 46Z', '#5d86a6', '#cfcfcf');
  s += F('M-40 64C-48 26 -44 -4 -22 -22C-2 -38 30 -34 58 -8Q64 -2 57 4C46 14 36 18 34 32C33 44 34 54 34 64Z', '#e2edf2') + F('M-40 64C-48 26 -44 -4 -22 -22C-2 -38 30 -34 58 -8C34 -16 10 -14 -6 2C-20 18 -24 42 -22 64Z', '#5d86a6', '#cfcfcf', 3);
  s += D('M58 2Q48 8 38 5', 4) + D('M-2 14Q-14 28 -4 50', 3.4, '#7fa3b8', '#888') + (nb ? '' : Ar(26, 14, 6, '#f29a8e'));
  s += K.ro(14, -8, 14, '#ffffff', K.o(3.4)) + K.ro(18, -7, 6.6, E, RIEN) + K.ro(20.5, -9.5, 2.2, '#fff', RIEN);
  if (q === 'melon') s += K.g(-2, 6, F('M-24 -34C-26 -66 24 -66 22 -34Z', '#14233a', '#777') + F('M-36 -34Q0 -26 34 -34Q32 -42 22 -40H-22Q-34 -42 -36 -34Z', '#14233a', '#777'), 1, -8);
  if (q === 'beret') s += K.g(-4, 4, F('M-32 -26C-42 -56 32 -64 34 -38Q30 -28 -32 -26Z', '#e2492f', '#ccc') + D('M0 -51V-60', 5), 1, -8);
  if (q === 'casque') s += D('M-12 4C-18 -20 -10 -34 4 -35', 9) + Fr(-12, 8, 12, '#ffad33') + Fr(-12, 8, 4.5, '#e2492f', '#999', 2.4);
  if (q === 'noeud') s += K.g(-6, 14, F('M0 -44C-14 -62 -30 -56 -24 -40C-20 -32 -8 -36 0 -44C8 -36 20 -32 24 -40C30 -56 14 -62 0 -44Z', '#ffad33') + Fr(0, -44, 5, '#ffad33'), 1, -10);
  if (q === 'lunettes') s += K.ro(14, -8, 17, 'none', K.o(5.5)) + D('M-3 -9L-24 -14M31 -10H40', 5);
  if (q === 'plume') s += K.g(-2, 8, F('M-32 -30Q0 -22 32 -34L24 -48Q0 -52 -24 -46Z', '#2f7a5b', '#ddd') + F('M-8 -46C-12 -72 -28 -76 -38 -70C-36 -56 -26 -46 -12 -40Z', '#e2492f', '#fff', 3), 1, -6);
  return K.g(0, 0, s, 1, 0, m); }

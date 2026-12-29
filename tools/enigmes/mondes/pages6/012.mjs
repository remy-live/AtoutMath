// AU FOND DE LA PISCINE — six grands carrés partagés en cent carreaux, une partie foncée dans chacun ; neuf nageurs vus d'en haut poussent chacun une planche avec un nombre. À chaque mosaïque son nageur : la lettre est sur son bonnet.
// Les pièges : 7 carreaux lus 0,7 ou 7 ; 70 carreaux lus 0,07 ; 10 carreaux lus 0,01. Trois nageurs sont en trop, et portent ces erreurs.
// Unicité : verifier() COMPTE les carreaux dessinés, un par un, et cherche le seul nageur qui porte ce nombre de centièmes. Les fausses lettres, essayées au dictionnaire, ne donnent aucun mot.
import { RIEN, boucle, crayon, distincts, dm, doux, oval, semis, unique } from '../outils-6-02.mjs';
// Chaque mosaïque : la règle qui dit si le carreau (ligne l, colonne c) est foncé.
const POISSON = new Set(['33', '35', '42', '43', '44', '53', '55']);
const MOSA = [(l, c) => POISSON.has(`${l}${c}`), (l) => l > 2, (l, c) => c < 3 || (c === 3 && l > 4), (l, c) => l === c, (l, c) => (l + c) % 2 === 0, (l, c) => l > 2 && l < 7 && c > 2 && c < 7 && (l === 3 || l === 6 || c === 3 || c === 6)];
const compte = (f) => { let n = 0; for (let l = 0; l < 10; l++) for (let c = 0; c < 10; c++) if (f(l, c)) n++; return n * 100; };
const NAGEURS = [['T', '7'], ['O', '0,1'], ['L', '0,35'], ['E', '0,12'], ['C', '0,07'], ['A', '3,5'], ['H', '0,7'], ['N', '0,01'], ['R', '0,5']];
export default { nom: 'Au fond de la piscine', reponse: 'CHLORE', dur: 1, maths: ['centièmes d’un grand carré, écriture à virgule'], mecanisme: 'une part de carré, un nageur', monde: 'une piscine vue d’en haut, ses mosaïques et ses nageurs à bonnet', source: '6e, chapitre 2',
  police: 'rubik', polices: ['bowlby-one'], C: { encre: '#0f2c4f', eau: '#35b9cc', eau2: '#7fd9de', clair: '#e4f9f8', marine: '#17467c', soleil: '#ffd042', corail: '#f2604c', sable: '#fff1d6', corr: '#d6147a' },
  NB: { eau: '#ffffff', eau2: '#ffffff', clair: '#ffffff', marine: '#8e8e8e', soleil: '#ffffff', corail: '#ffffff', sable: '#ffffff' },
  consigne: 'Une mosaïque entière vaut 1. Combien vaut sa partie foncée ? Trouve le nageur qui porte ce nombre, écris sa lettre.',
  pouce: 'Combien de petits carreaux dans une mosaïque ? Que vaut un seul carreau ?',
  verifier: () => { distincts(NAGEURS.map(n => dm(n[1])), 'planches'); return MOSA.map(f => unique(NAGEURS, n => dm(n[1]), compte(f), 'mosaïque')[0]).join(''); },
  marque: (K, i) => K.t(0, 0, i + 1, 40, { w: 800 }),
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, P = crayon(K, 4), { A, F, Fr, Fq, D, O, C } = P, B = 'bowlby-one', n1 = K.n1;
    // ── L'eau, et la lumière qui danse au fond. ──
    let s = K.fond(nb ? '#fff' : K.degrade('eau', [[0, '#59cbd6'], [.45, '#2fb1c8'], [1, '#1f93b8']]));
    s += C(semis(70, -20, 330, 1090, 1010, 84, 12).map(([x, y, q]) => K.p(`M${n1(x - 34)} ${n1(y)}q17 ${n1(-10 - q * 8)} 34 0t34 0`, 'none', K.o(5, 'opacity=".32"', '#d8fbf6'))).join(''));
    // ── Le bord : des dalles blondes, une margelle bleue. ──
    s += K.p('M-40 -40H1090V352H-40Z', nb ? '#fff' : c('sable'), RIEN) + C(K.suite(12, i => K.p(`M${-10 + i * 96} -40V344`, 'none', K.o(3, '', '#f3dfb8'))).join('') + K.suite(4, i => K.p(`M-40 ${40 + i * 96}H1090`, 'none', K.o(3, '', '#f3dfb8'))).join(''));
    s += K.suite(23, i => K.r(-26 + i * 48, 344, 48, 28, nb ? '#fff' : i % 2 ? '#17467c' : '#ffffff', 0, K.o(3))).join('') + O('M-40 374H1090V390H-40Z', '#0f4d76', 'opacity=".3"');
    // Un parasol vu du ciel, qui porte le numéro.
    s += O(oval(912, 114, 108, 104), '#d9bd86', 'opacity=".55"') + K.suite(12, i => { const a = i * 30, r = 104, p = (t) => `${n1(900 + r * Math.cos(t * Math.PI / 180))} ${n1(100 + r * Math.sin(t * Math.PI / 180))}`, m = (a + 15) * Math.PI / 180; return K.p(`M900 100L${p(a)}Q${n1(900 + 95 * Math.cos(m))} ${n1(100 + 95 * Math.sin(m))} ${p(a + 30)}Z`, nb ? '#fff' : i % 2 ? '#fffaf0' : c('corail'), K.o(3.6)); }).join('') + Fr(900, 100, 44, '#fffaf0') + K.t(900, 102, K.n, 48, { F: B });
    // ── Les lignes de nage. ──
    const LY = [440, 552, 664];
    s += [496, 608].map((y, k) => K.li(-30, y, 1080, y, 4) + K.suite(37, i => K.ov(-18 + i * 30, y, 13, 7.5, nb ? (i % 4 < 2 ? '#ddd' : '#fff') : i % 4 < 2 ? c('corail') : '#ffffff', K.o(2.6))).join('')).join('');
    s += NAGEURS.map(([l, n], i) => { const L = Math.floor(i / 3), g = L === 1 ? -1 : 1, x = 172 + (i % 3) * 330 + (L === 1 ? 46 : 0), y = LY[L], k = MOSA.findIndex(f => compte(f) === dm(n)), px = x + g * 104;
      return K.g(x, y, nageur(K, P, i), 1, 0, g) + K.t(x, y + 2, l, 44, { w: 800 }) + K.t(px + g * 2, y + 2, n, 42, { w: 700 }) + (k < 0 ? '' : K.corr(K.ro(x, y, 40, 'none', K.o(8, '', K.ROUGE)) + K.r(px - 58, y - 41, 116, 82, 'none', 16, K.o(7, '', K.ROUGE)))); }).join('');
    // ── Le fond de mosaïque : six carrés de cent carreaux. ──
    const T = 23.4;
    s += K.suite(6, i => { const x = 130 + (i % 3) * 307, y = 744 + Math.floor(i / 3) * 268, w = T * 10; let t = O(`M${x - 4} ${y + 6}h${w + 18}v${w + 10}h${-w - 18}Z`, '#0f4d76', 'opacity=".35"') + Fq(x - 9, y - 9, w + 18, w + 18, '#ffd042', 6);
      t += K.r(x, y, w, w, nb ? '#fff' : '#ffffff', 0, RIEN); for (let l = 0; l < 10; l++) for (let k = 0; k < 10; k++) { const f = MOSA[i](l, k), v = (l * 7 + k * 5 + i) % 3; t += K.r(x + k * T + .9, y + l * T + .9, T - 1.8, T - 1.8, f ? nb ? '#8a8a8a' : ['#17467c', '#1d5290', '#123a69'][v] : nb ? '#fff' : ['#e4f9f8', '#d3f3f2', '#eefcfa'][v], 2.4, RIEN); }
      t += K.p(K.suite(9, j => `M${n1(x + (j + 1) * T)} ${y}V${n1(y + w)}M${x} ${n1(y + (j + 1) * T)}H${n1(x + w)}`).join(''), 'none', K.o(1.7, '', nb ? '#555' : '#6fa9bd')) + K.r(x, y, w, w, 'none', 0, K.o(4));
      t += Fr(x - 39, y + 22, 27, '#fffaf0') + K.t(x - 39, y + 24, i + 1, 40, { w: 800 });
      return t; }).join('');
    // ── Le titre en carreaux, la consigne. ──
    const tuile = nb ? '#111' : K.motif('tui', 15, 15, '<rect width="15" height="15" fill="#5f9dc4"/><rect x=".5" y=".5" width="14" height="14" rx="1.4" fill="#17467c"/>');
    s += K.t(70, 97, 'Au fond', 70, { F: B, a: 'start', f: tuile }) + K.t(70, 163, 'de la piscine', 70, { F: B, a: 'start', f: tuile });
    s += K.consigne(66, 200, 918, 140, { z: 42, w: 600, lh: 1.1 });
    s += K.points(0, 0, { pas: 56, signe: (u, v, p) => ((x, y) => Fr(x, y, 23, p ? '#f2604c' : '#ffffff', p ? '#555' : '#fff', 3.6) + (p && !nb ? K.suite(4, k => K.p(`M${x} ${y}L${x + 23 * Math.cos(k * Math.PI / 2 + .5)} ${y + 23 * Math.sin(k * Math.PI / 2 + .5)}`, 'none', K.o(6, '', '#ffffff'))).join('') + K.ro(x, y, 23, 'none', K.o(3.6)) : '') + Fr(x, y, 9, '#fff1d6', '#fff', 3.6))(724, 50 + u) });
    // ── Le petit bain, et les cases. ──
    s += K.p('M-40 1300H1090V1640H-40Z', nb ? '#fff' : c('sable'), RIEN) + K.suite(23, i => K.r(-26 + i * 48, 1290, 48, 26, nb ? '#fff' : i % 2 ? '#17467c' : '#ffffff', 0, K.o(3))).join('');
    return s + K.cases(1374, { cote: 104, jeu: 46, z: 80, marque: 28, dessin: (x, y, k) => K.r(x - 7, y - 7, k + 14, k + 14, nb ? '#fff' : c('soleil'), 9, K.o(4)) + K.r(x, y, k, k, '#ffffff', 4, K.o(4)) }) + K.pied({ z: 20, w: 600 }); },
  etapes: ['Une mosaïque a 100 carreaux : un carreau vaut un centième, 0,01.', '1 : 7 carreaux, 7 centièmes, 0,07. 2 : 70 carreaux, 0,70 ou 0,7. 3 : 35 carreaux, 0,35.', '4 : 10 carreaux, 10 centièmes, c’est 1 dixième, 0,1. 5 : la moitié, 50 carreaux, 0,5. 6 : 12 carreaux, 0,12.', 'Ce qui pique les yeux des nageurs : le CHLORE.'] };
/** Un nageur vu du ciel, qui avance vers la droite en poussant sa planche : le bonnet au (0, 0), la planche centrée en (104, 0). */
function nageur(K, P, i) { const { F, Fr, Fv, Fq, T, D, O } = P, nb = K.nb, PEAU = ['#f3c19c', '#a9704a', '#ffd9b8', '#7a4a34', '#f3c19c', '#d59a6c', '#ffd9b8', '#a9704a', '#e6ad82'][i], BON = ['#ffd042', '#ffffff', '#f8a7b8', '#ffffff', '#ffd042', '#f8a7b8', '#ffffff', '#ffd042', '#f8a7b8'][i], MAIL = ['#f2604c', '#17467c', '#ffd042'][(i * 2 + 1) % 3];
  let s = O('M-130 20C-90 44 0 56 166 34V44C50 58 -90 58 -136 34Z', '#0f4d76', 'opacity=".28"');
  // Les remous des pieds, les jambes, le dos.
  s += [[-130, -19, 13], [-138, 3, 14], [-128, 22, 11]].map(([x, y, r]) => Fr(x, y, r, '#ffffff', '#ffffff', 2.8)).join('');
  s += T('M-96 -13H-126', 17, PEAU, '#fff', 3.4) + T('M-96 13H-126', 17, PEAU, '#fff', 3.4);
  s += F('M-24 -40C-50 -42 -92 -34 -106 -24C-112 -8 -112 8 -106 24C-92 34 -50 42 -24 40C-14 24 -14 -24 -24 -40Z', PEAU, '#ffffff', 3.8);
  if (i % 2) s += F('M-66 -38C-84 -36 -98 -30 -106 -24C-112 -8 -112 8 -106 24C-98 30 -84 36 -66 38C-74 16 -74 -16 -66 -38Z', MAIL, '#d8d8d8', 3.8); else s += F('M-86 -33C-94 -31 -100 -28 -106 -24C-112 -8 -112 8 -106 24C-100 28 -94 31 -86 33Z', MAIL, '#d8d8d8', 3.8) + (i % 4 ? '' : D('M-30 -22L-84 -8M-30 22L-84 8', 5, MAIL === '#ffd042' ? '#f2604c' : MAIL, '#888'));
  // La planche, puis les bras qui la tiennent.
  s += K.p('M56 -37H132Q160 -30 160 0Q160 30 132 37H56Q50 37 50 30V-30Q50 -37 56 -37Z', nb ? '#fff' : '#fffaf0', K.o(4));
  s += [-1, 1].map(g => T(`M-26 ${g * 30}C-6 ${g * 48} 22 ${g * 47} 58 ${g * 38}`, 14, PEAU, '#fff', 3.4)).join('');
  // Le bonnet, de face pour la lettre.
  return s + Fr(0, 0, 34, BON); }

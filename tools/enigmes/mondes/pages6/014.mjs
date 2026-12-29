// LES ÉTOURNEAUX — deux fils électriques gradués en dixièmes (de 2 à 3, de 5 à 6) ; sous chacun, un zoom : le petit morceau éclairé, dix fois plus grand, gradué en centièmes. Sept nombres : sur chacun est perché un oiseau, et sa lettre.
// Les pièges : 5,3 et 5,03 ; 2,7 et 2,47 ; 5,8 et 5,08 (l'oiseau d'en trop, U) ; compter les traits au lieu des intervalles (R est à 2,46, T à 5,02).
// Unicité : verifier() relit l'abscisse DESSINÉE de chaque oiseau, sur l'échelle de son fil, et exige un seul oiseau par nombre. Une erreur ou deux ne donnent aucun autre mot.
import { RIEN, alea, crayon, distincts, dm, ecrit, lireTrait, n1, suite, unique } from '../outils-6-02.mjs';
const G = 105, C10 = 84, X = (k) => G + k * C10;
// Un fil : sa hauteur, le nombre au premier trait, ce que vaut un trait (en dix-millièmes), et ses oiseaux [lettre, trait].
const FILS = [{ y: 462, a: '2', pas: 1000, o: [['A', 3], ['D', 7], ['E', 9]] }, { y: 700, a: '2,4', pas: 100, o: [['L', 3], ['R', 6], ['M', 7]], zoom: 4 }, { y: 932, a: '5', pas: 1000, o: [['E', 3], ['U', 8]] }, { y: 1170, a: '5', pas: 100, o: [['T', 2], ['O', 3], ['I', 8]], zoom: 0 }];
const OISEAUX = FILS.flatMap((f, i) => { if (f.zoom !== undefined && dm(FILS[i - 1].a) + f.zoom * FILS[i - 1].pas !== dm(f.a)) throw new Error('le zoom ne part pas du bon trait'); return f.o.map(([l, k]) => ({ l, k, y: f.y, v: lireTrait(X(k) - G, C10, f.pas, dm(f.a)) })); });
const CHERCHE = ['2,47', '5,3', '2,43', '5,03', '2,7', '5,08', '2,9'];
export default { nom: 'Les étourneaux', reponse: 'MELODIE', dur: 2, maths: ['repérer un décimal sur une demi-droite graduée'], mecanisme: 'un oiseau par nombre, avec un zoom', monde: 'des étourneaux sur des fils électriques, au soleil couchant', source: '6e, chapitre 2',
  police: 'nunito', polices: ['righteous'], C: { encre: '#22123f', nuit: '#3d2a78', rose: '#c24f86', orange: '#f5835a', soleil: '#ffd27a', creme: '#fff4dc', bec: '#ffb52e', corr: '#0b7f6d' },
  NB: { nuit: '#ffffff', rose: '#ffffff', orange: '#ffffff', soleil: '#ffffff', creme: '#ffffff', bec: '#dddddd' },
  consigne: 'Sous chaque fil, un zoom agrandit le morceau éclairé. Quel oiseau est perché sur chaque nombre du bas ? Écris sa lettre.',
  pouce: 'Entre 2 et 3, combien d’intervalles ? Le zoom part de quel trait, et finit où ?',
  verifier: () => { distincts(OISEAUX.map(o => o.v), 'perchoirs'); return CHERCHE.map(c => unique(OISEAUX, o => o.v, dm(c), 'nombre').l).join(''); },
  marque: (K, i) => K.t(0, 0, CHERCHE[i], 42, { w: 800, f: K.nb ? '#111' : '#fff4dc' }),
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, P = crayon(K, 3.8), { A, F, Fr, Fq, T, D, O, C } = P, R = 'righteous';
    // ── Le ciel, le soleil qui tombe, trois nuages plats. ──
    let s = K.fond(nb ? '#fff' : K.degrade('soir', [[0, '#3d2a78'], [.13, '#7a3a86'], [.27, '#cf5a80'], [.48, '#f78a5c'], [.72, '#ffc06a'], [.85, '#ffe09a']]));
    s += C(K.ro(640, 1200, 190, '#fff1b8', 'stroke="none" opacity=".55"') + K.ro(640, 1200, 130, '#fffadf', 'stroke="none" opacity=".8"'));
    s += C([[60, 392, 300], [700, 352, 330], [420, 820, 420], [-60, 1010, 330], [760, 1040, 320]].map(([x, y, w]) => K.p(`M${x} ${y}q${w * .2} -16 ${w * .45} -8q${w * .3} -14 ${w * .55} 8q${-w * .25} 12 ${-w * .5} 8q${-w * .3} 10 ${-w * .5} -8Z`, '#ffffff', 'stroke="none" opacity=".2"')).join(''));
    // Une nuée, au loin.
    s += C(K.g(0, 0, suite(60, i => { const q = alea(i + 5), t = q(0, 6.283), r = Math.sqrt(q()), x = 520 + 330 * r * Math.cos(t) + 60 * Math.sin(3 * t), y = 806 + 34 * r * Math.sin(t) + 12 * Math.cos(2 * t); return K.p(`M${n1(x - 7)} ${n1(y - 3)}q4 -3 7 3q3 -6 7 -3`, 'none', K.o(2, 'opacity=".6"', '#6b2f6e')); }).join('')));
    // ── Les poteaux, au bord de la page : ils ne cachent ni trait ni nombre. ──
    s += [34, 1016].map(x => Fq(x - 12, 346, 24, 960, '#4a2a55', 4, '#e2e2e2') + [462, 932].map(y => Fq(x - 38, y + 14, 76, 18, '#4a2a55', 4, '#e2e2e2')).join('')).join('');
    // ── Les deux zooms. L'éventail part des deux traits du morceau éclairé et tombe, en haut du cadre, juste au-dessus des deux grands traits, qui montent jusque-là. ──
    s += FILS.map((f, i) => { if (f.zoom === undefined) return ''; const h = FILS[i - 1], a = X(f.zoom), b = X(f.zoom + 1), y0 = f.y - 116, tr = K.o(3, 'stroke-dasharray="11 8"', nb ? '#555' : E); return K.p(`M${a} ${h.y}L${G} ${y0}H${X(10)}L${b} ${h.y}Z`, nb ? '#ececec' : '#fff4c4', nb ? RIEN : 'stroke="none" opacity=".6"') + K.p(`M${a} ${h.y}L${G} ${y0}M${b} ${h.y}L${X(10)} ${y0}`, 'none', tr) + Fq(G - 55, y0, X(10) - G + 110, 172, '#fff4dc', 26) + K.p(`M${G} ${y0 + 2}V${f.y}M${X(10)} ${y0 + 2}V${f.y}`, 'none', K.o(6)) + K.t(i === 1 ? 494 : 268, h.y + 88, 'zoom × 10', 38, { w: 800 }); }).join('');
    // ── Les fils et leurs graduations ; les nombres écrits, sur des plaques : aux bouts des fils, et aux bouts du premier zoom. ──
    const plaque = (x, y, v, w = 60, z = 50) => K.li(x, y - 40, x, y, 6) + K.p(`M${x - w / 2} ${y - 98}h${w}v64h${-w}Z`, nb ? '#fff' : i0(v), K.o(4)) + K.t(x, y - 65, v, z, { w: 900 }), i0 = (v) => v.length > 1 ? '#ffffff' : '#fff4dc';
    s += FILS.map((f, i) => { const z = f.zoom !== undefined, bout = z ? 40 : 160; return K.li(G - bout, f.y, X(10) + bout, f.y, 6) + (z ? '' : K.r(X(FILS[i + 1].zoom), f.y - 9, C10, 18, nb ? '#ffffff' : '#fff4c4', 0, K.o(3.6))) + suite(11, k => K.li(X(k), f.y - 5, X(k), f.y + (k % 10 ? 24 : 34), k % 10 ? 4.6 : 6)).join('') + (i < 3 ? [0, 10].map(k => plaque(X(k), f.y, ecrit(dm(f.a) + k * f.pas), z ? 84 : 60, z ? 44 : 50)).join('') : ''); }).join('');
    // ── Les oiseaux. ──
    s += OISEAUX.map((o, i) => K.g(X(o.k), o.y, oiseau(K, P, i, o.l) + (CHERCHE.some(q => dm(q) === o.v) ? K.corr(K.ro(0, -40, 33, 'none', K.o(8, '', K.ROUGE)) + K.t(0, 40, CHERCHE.find(q => dm(q) === o.v), 36, { w: 900, f: K.ROUGE, halo: '#fff', he: 9 })) : ''))).join('');
    // ── Les collines, le village endormi. ──
    s += A('M-40 1262C120 1236 220 1268 360 1258S640 1236 800 1258S1000 1244 1090 1252V1640H-40Z', '#4a2a55') + (nb ? '' : K.p('M-40 1290C200 1268 420 1300 640 1284S960 1290 1090 1278V1640H-40Z', '#22123f', RIEN) + [[300, 1262], [344, 1258], [742, 1256]].map(([x, y]) => K.p(`M${x - 16} ${y}v-13l18 -13l18 13v13Z`, '#4a2a55', RIEN) + K.r(x - 2, y - 11, 8, 8, '#ffd27a', 1, RIEN)).join('') + K.p('M322 1264v-24l8 -10l8 10v24Z', '#4a2a55', RIEN));
    // ── Le titre, la lune du numéro, la consigne. ──
    s += K.t(66, 108, 'Les étourneaux', 102, { F: R, a: 'start', f: nb ? '#111' : c('creme') });
    s += K.ro(920, 106, 62, nb ? '#fff' : '#fff4dc', nb ? K.o(4) : K.o(0, '', 'none')) + C(K.ro(950, 78, 11, '#f0dcb4', RIEN) + K.ro(882, 136, 8, '#f0dcb4', RIEN)) + K.t(920, 109, K.n, 60, { F: R });
    s += K.consigne(66, 178, 918, 146, { z: 42, w: 800, lh: 1.12, f: nb ? '#111' : c('creme') });
    s += K.points(784, 310, { pas: 78, signe: (x, y, p) => K.g(x, y + 18, K.p('M-24 -10C-24 -30 -6 -40 6 -34L20 -30L10 -24C12 -10 2 -2 -10 -4L-32 4Z', p ? nb ? '#111' : '#22123f' : nb ? '#fff' : '#fff4dc', K.o(3.4)) + D('M-4 -3v7M4 -5v9', 3)) }) + '';
    return s + K.cases(1356, { cote: 104, jeu: 26, z: 80, marque: 32, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 14, K.o(6, '', nb ? '#111' : '#f7a24f')) }) + K.pied({ z: 21, w: 700, f: nb ? '#111' : c('creme') }); },
  etapes: ['De 2 à 3, dix intervalles : chacun vaut 0,1. Le septième trait après 2 est 2,7, donc D ; le neuvième, 2,9, donc E. De même, 5,3 porte l’autre E.', 'Le premier zoom va de 2,4 à 2,5 : un intervalle y vaut 0,01. Donc L est à 2,43 et M à 2,47.', 'Le second va de 5 à 5,1 : 5,03 est au troisième trait, O ; 5,08 au huitième, I.', 'Des oiseaux sur des fils, on dirait des notes : quelle MÉLODIE !'] };
/** Un étourneau, les pattes au (0, 0), le ventre clair pour sa lettre. */
function oiseau(K, P, i, l) { const { F, Fr, D, C } = P, nb = K.nb, g = i % 2 ? -1 : 1, f = ['#2b1a4d', '#3a2262', '#4a2a55'][i % 3], dort = i === 4 || i === 9;
  let s = K.p('M-8 0V-10M8 0V-10', 'none', K.o(5, '', nb ? '#111' : '#d9772e'));
  s += K.g(0, 0, F('M22 -22L40 6L26 10L10 -12Z', f, '#bbbbbb', 3.4)
    + F('M0 -96C24 -98 35 -84 36 -60C42 -30 28 -4 0 -4C-28 -4 -42 -28 -37 -56C-36 -83 -22 -95 0 -96Z', f, '#cccccc')
    + F('M-31 -82L-52 -77L-34 -68Z', '#ffb52e', '#ffffff', 3.2)
    + (i % 4 === 1 ? D('M-2 -96Q-6 -108 6 -110M4 -95Q6 -104 14 -104', 4) : '')
    + (dort ? D('M-25 -78q6 6 12 0', 3.6, '#fff4dc', '#111111') : K.ro(-17, -80, 7, '#fff', nb ? K.o(2.4) : RIEN) + K.ro(-19, -80, 3.6, '#160a2c', RIEN))
    + C([[14, -82], [22, -72], [6, -78], [27, -60]].map(([x, y]) => K.ro(x, y, 2.4, '#e9b7d0', RIEN)).join('')), 1, 0, g);
  return s + Fr(0, -40, 29, '#fff4dc', '#ffffff', 3) + K.t(0, -38, l, 39, { w: 900 }); }

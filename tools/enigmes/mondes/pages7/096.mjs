// LE GRAND HUIT DES UNITÉS — une piste en huit : à gauche on compte en km/h, à droite en m/s. On part à 18 km/h ; chaque boucle a son ventilateur, qui ajoute de la vitesse ; à chaque passage au croisement, on convertit.
// Les pièges : garder le nombre en changeant d'unité, multiplier par 3,6 au lieu de diviser, oublier le ventilateur (25 m/s puis 35). Ces nombres sont dans le tableau, avec des lettres fausses, passées au dictionnaire.
// Unicité : verifier() roule sur la piste avec les nombres dessinés (km/h et m/s convertis en entiers : 36 km en 3 600 s) et cherche chaque vitesse dans le tableau.
import { RIEN, crayon, cerne, dit, enKMH, enMS, exige, lire, n1, pareil, pastille, seul, signes, suite, titre } from '../outils-7-10.mjs';
const DEPART = '18', VENT = { g: '36', d: '5' }, TABLEAU = [['5', 'A'], ['10', 'I'], ['18', 'E'], ['20', 'O'], ['25', 'S'], ['35', 'L'], ['36', 'T'], ['72', 'N'], ['90', 'L'], ['126', 'R']];
const VITESSES = (() => { let v = DEPART; return [0, 1, 2, 3, 4].map(i => { const n = i % 2 ? enKMH(v) : enMS(v); v = dit(lire(n) + lire(i % 2 ? VENT.g : VENT.d)); return n; }); })(), lettre = (v) => seul(TABLEAU, ([n]) => pareil(n, v), 'vitesse ' + v)[1];
export default { nom: 'Le grand huit des unités', reponse: 'ATOLL', dur: 2, maths: ['convertir des km/h en m/s, et des m/s en km/h'], mecanisme: 'une piste en huit, une unité par boucle', monde: 'une soufflerie jaune, une piste en huit et un escargot cycliste très aérodynamique', source: '4e, chapitre 10',
  police: 'dm-sans', polices: ['archivo-black'], C: { encre: '#221546', jaune: '#ffd63f', jaune2: '#ffe681', violet: '#5a3bd1', violet2: '#8c74ea', blanc: '#ffffff', corail: '#ff6b4a', acier: '#dfe4f2', escargot: '#bfeadd', coquille: '#ff6b4a', vert: '#138f74', corr: '#d1104a' },
  NB: { jaune: '#ffffff', jaune2: '#ffffff', violet: '#d9d9d9', violet2: '#eeeeee', blanc: '#ffffff', corail: '#cccccc', acier: '#ffffff', escargot: '#ffffff', coquille: '#cfcfcf', vert: '#dddddd' },
  consigne: 'Pars à 18 km/h, suis les flèches. Chaque ventilateur te fait accélérer. Au croisement, convertis. Écris tes vitesses et leurs lettres.',
  pouce: '1 m/s, c’est 3 600 m en une heure, donc 3,6 km/h. Faut-il multiplier ou diviser ?',
  verifier: () => { exige(VITESSES.length === 5 && new Set(VITESSES).size === 5, 'cinq vitesses différentes'); return VITESSES.map(lettre).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4.4), { F, Fr, Fv, Fq, D, C } = cr, G = [285, 746], Dr = [765, 746], R = 184, b = Math.acos(R / 240), P = (O, a, r = R) => `${n1(O[0] + r * Math.cos(a))} ${n1(O[1] + r * Math.sin(a))}`;
    let s = K.fond(c('jaune')) + C(suite(6, i => { const y = 430 + i * 98, x = (i * 397) % 900 - 60; return K.p(`M${x} ${y}h${220 + (i * 71) % 260}M${x + 420} ${y + 30}h${90 + (i * 53) % 160}`, 'none', K.o(9, '', c('jaune2'))); }).join(''));
    // ── L'en-tête. ──
    s += titre(K, 66, 94, 'Le grand huit', 78, { F: 'archivo-black', a: 'start', f: c('violet'), bord: '#ffffff', be: 15, i: true }) + titre(K, 66, 178, 'des unités', 78, { F: 'archivo-black', a: 'start', f: c('violet'), bord: '#ffffff', be: 15, i: true });
    s += K.g(894, 104, F('M-72 -46H84L70 46H-86Z', '#ffffff', '#ffffff', 5) + K.t(0, 2, K.n, 66, { F: 'archivo-black', i: true }));
    s += signes(K, 610, 182, 58, (p) => Fr(0, 0, 21, '#ffffff', '#ffffff', 4) + (p ? K.ro(0, 0, 12, nb ? '#111' : c('corail'), RIEN) : '') + D('M0 -21V21M-21 0H21', 2.4));
    s += K.consigne(66, 226, 918, 156, { z: 42, w: 500, lh: 1.17, css: 'letter-spacing:-1px' });
    // ── La piste : un huit, son sens, deux ventilateurs. ──
    const huit = `M${P(G, -b)}L${P(Dr, Math.PI - b)}A${R} ${R} 0 1 0 ${P(Dr, Math.PI + b)}L${P(G, b)}A${R} ${R} 0 1 1 ${P(G, -b)}Z`;
    s += K.p(huit, 'none', K.o(64)) + K.p(huit, 'none', K.o(55, '', c('violet'))) + K.p(huit, 'none', nb ? K.o(3, 'stroke-dasharray="4 16"', '#777') : K.o(4, 'stroke-dasharray="4 18"', c('violet2')));
    // Le brin qui monte passe au-dessus : un pont.
    s += K.p(`M${P(Dr, Math.PI + b)}L${P(G, b)}`, 'none', K.o(64)).replace('stroke-linecap="round"', 'stroke-linecap="butt"') + K.p(huit, 'none', K.o(55, `stroke-dasharray="0"`, c('violet')));
    const fleche = (x, y, a) => K.g(x, y, K.p('M-10 -17L9 0L-10 17M-28 -17L-9 0L-28 17', 'none', K.o(7, '', nb ? '#111' : '#ffffff')), 1, a), tour = (O, a, sens) => fleche(O[0] + R * Math.cos(a * Math.PI / 180), O[1] + R * Math.sin(a * Math.PI / 180), a + 90 * sens);
    s += tour(G, -58, 1) + tour(G, 78, 1) + tour(G, 215, 1) + tour(Dr, 102, -1) + tour(Dr, -35, -1) + tour(Dr, -122, -1);
    s += ventilateur(G, `+ ${VENT.g} km/h`, 12, -1) + ventilateur(Dr, `+ ${VENT.d} m/s`, 40, 1);
    // Le croisement : on va TOUT DROIT, un pont le montre. Un seul rond blanc cachait lequel des deux brins on prenait. À la sortie de chacun, la plaque dit dans quelle unité on repart.
    const brin = `M${P(G, -b)}L${P(Dr, Math.PI - b)}`; s += K.p(brin, 'none', K.o(64)).replace('stroke-linecap="round"', 'stroke-linecap="butt"') + K.p(brin, 'none', K.o(55, '', c('violet'))) + K.p(brin, 'none', nb ? K.o(3, 'stroke-dasharray="4 16"', '#777') : K.o(4, 'stroke-dasharray="4 18"', c('violet2')));
    s += fleche(478, 689, 50.4) + fleche(536, 759, 50.4) + fleche(589, 668, 129.6);
    s += [[437, 'en km/h'], [613, 'en m/s']].map(([x, t]) => Fq(x - 81, 826, 162, 60, '#ffffff', 12, '#ffffff', 5) + K.t(x, 857, t, 37, { w: 800, ls: -1 })).join('');
    s += Fq(377, 474, 316, 64, '#ffffff', 12) + K.t(535, 507, '1 m/s = 3,6 km/h', 37, { w: 700, ls: -.8 });
    // ── Le départ, le coureur. ──
    s += K.g(290, 534, coureur(K, cr, c('coquille'), c('vert')), .78) + K.t(66, 462, 'départ', 40, { w: 800, a: 'start' }) + K.t(66, 508, `${DEPART} km/h`, 40, { w: 800, a: 'start', ls: -1 });
    s += K.g(780, 534, coureur(K, cr, c('violet2'), c('corail')), .78, 0, -.78);
    // ── Le tableau des lettres. ──
    s += Fq(56, 986, 938, 118, '#ffffff', 14) + TABLEAU.map(([n, l], i) => { const x = 56 + i * 93.8, bon = VITESSES.some(v => pareil(v, n)); return (i ? D(`M${n1(x)} 988V1102`, 3.4) : '') + K.t(x + 47, 1019, n, 40, { w: 600, ls: -1 }) + K.t(x + 47, 1072, l, 44, { w: 800 }) + (bon ? cerne(K, `M${n1(x + 4)} 992H${n1(x + 90)}V1098H${n1(x + 4)}Z`, 6) : ''); }).join('') + D('M58 1045H992', 3.4);
    // ── Cinq passages : la vitesse, puis la lettre. ──
    s += K.t(525, 1146, 'passages au croisement', 38, { w: 700 });
    s += VITESSES.map((v, i) => { const x = 153 + i * 186; return Fq(x - 84, 1222, 168, 92, '#ffffff', 10) + K.t(x + 76, 1290, i % 2 ? 'km/h' : 'm/s', 36, { w: 700, a: 'end', ls: -1 }) + K.corr(K.t(x - 34, 1255, v, 44, { w: 800, f: K.ROUGE })) + pastille(K, x, 1206, i + 1, 27, { f: c('corail'), z: 37, w: 800, dy: 1 }) + D(`M${x} 1318V1352m-11 -11l11 11l11 -11`, 5); }).join('');
    s += K.cases(1370, { cote: 106, jeu: 80, rx: 12, z: 78 });
    return s + K.pied({ w: 600, z: 19 });
    /** Un ventilateur dans sa grille, et la porte de la piste où il ajoute son vent : avant, on ne l'a pas encore senti. */
    function ventilateur([x, y], t, a, k0) { const X = x + k0 * 113; return Fr(x, y, 128, c('acier'), '#ffffff', 5) + suite(5, k => K.g(x, y, F('M0 -14C-46 -40 -44 -98 -6 -112C28 -104 30 -52 0 -14Z', c('violet2'), '#e2e2e2', 3.6), 1, a + k * 72)).join('') + K.ro(x, y, 118, 'none', K.o(3, '', nb ? '#999' : '#a9b2cf')) + K.ro(x, y, 82, 'none', K.o(3, '', nb ? '#999' : '#a9b2cf')) + Fr(x, y, 20, c('corail'), '#ffffff') + Fq(X - 110, y - 38, 220, 76, '#ffffff', 12, '#ffffff', 5) + K.t(X, y + 2, t, 40, { w: 800, ls: -1 }); } },
  etapes: ['Pour passer de m/s à km/h, on multiplie par 3,6 ; dans l’autre sens, on divise. 1 : 18 : 3,6 = 5 m/s (A), et le ventilateur donne 10 m/s. 2 : 10 × 3,6 = 36 km/h (T), puis 72 km/h. 3 : 72 : 3,6 = 20 m/s (O), puis 25 m/s.', '4 : 25 × 3,6 = 90 km/h (L), puis 126 km/h. 5 : 126 : 3,6 = 35 m/s (L). Le mot est ATOLL. 126 km/h : la salade n’a qu’à bien se tenir.'] };
/** Un escargot de course sur son vélo, vers la droite ; les roues posées en y = 0, 200 de large. */
function coureur(K, { F, Fr, D }, coque, casque) { const c = K.c, nb = K.nb, E = K.encre, S = c('escargot'); let s = '';
  s += [-54, 58].map(x => Fr(x, -32, 30, '#ffffff', '#ffffff', 6) + D(`M${x - 28} -32H${x + 28}M${x} -60V-4M${x - 20} -52L${x + 20} -12M${x + 20} -52L${x - 20} -12`, 1.8)).join('') + D('M-54 -32L-26 -76L36 -76L58 -32M-26 -76L4 -30L36 -76M-54 -32H4M36 -76L42 -94L62 -92', 7) + D('M-54 -32L-26 -76L36 -76L58 -32M-26 -76L4 -30L36 -76M-54 -32H4', 3, casque, '#ffffff');
  s += F('M-72 -84C-60 -96 -30 -94 -8 -96C22 -98 30 -110 44 -126C52 -140 80 -140 86 -122C90 -104 74 -92 60 -88C40 -76 -40 -74 -72 -84Z', S);
  s += Fr(-20, -118, 38, coque, '#cfcfcf') + D('M-20 -118c6 -8 16 0 12 10c-6 14 -28 10 -30 -8c-2 -22 26 -32 42 -14c10 14 8 34 -8 42', 5);
  s += D('M66 -134L72 -164M80 -130L96 -156', 8) + D('M66 -134L72 -164M80 -130L96 -156', 3, S, '#ffffff') + [[73, -168], [99, -160]].map(([x, y]) => Fr(x, y, 10, '#ffffff', '#ffffff', 3.4) + K.ro(x + 3, y, 4.4, E, RIEN)).join('');
  s += F('M88 -128C78 -146 46 -146 34 -132L10 -138C30 -160 72 -164 88 -128Z', casque, '#dddddd') + D('M74 -108Q80 -104 85 -110', 3.4) + D('M52 -90L58 -96', 9) + D('M52 -90L58 -96', 4, S, '#ffffff');
  return s; }

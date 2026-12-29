// ALLÔ, LA TERRE ? — un central téléphonique tenu par des perroquets. Une bande donne l'heure de cinq villes au même instant (12 h à Paris, 6 h à New York) ; on en tire les décalages, puis l'heure qu'il est là-bas à chaque appel.
// Les pièges, qui ont tous leur prise : décaler dans le mauvais sens (20 h, 9 h 30, 3 h), oublier le décalage à l'arrivée de l'avion (18 h 30), ou l'ajouter au lieu de le retirer (0 h 30). Les cinq heures données sont celles d'un vrai jour d'hiver, et la bande le dit.
// Unicité : verifier() lit les décalages sur la bande, en minutes, et trouve chaque heure dans une seule prise. Bonnes et mauvaises réponses mélangées, un seul mot (cherché au dictionnaire).
import { H, RIEN, crayon, exige, horaire, jeton, signes, suite } from '../outils-6-13.mjs';
const VILLES = [['New York', H(6)], ['Cayenne', H(8)], ['Paris', H(12)], ['La Réunion', H(15)], ['Tokyo', H(20)]];
// Un appel : [heure, ville d'où l'on appelle, ville appelée, durée du vol].
const APPELS = [[H(14), 'Paris', 'New York', 0], [H(17, 30), 'Paris', 'Tokyo', 0], [H(9), 'New York', 'Paris', 0], [H(10), 'Cayenne', 'La Réunion', 0], [H(10, 30), 'Paris', 'New York', H(8)]];
const PRISES = [[H(17), 'N'], [H(9, 30), 'O'], [H(8), 'L'], [H(18, 30), 'M'], [H(1, 30), 'I'], [H(12, 30), 'E'], [H(20), 'S'], [H(15), 'A'], [H(0, 30), 'R'], [H(3), 'U']];
const la = (v) => VILLES.find(x => x[0] === v)[1], arrive = ([t, a, b, vol], sens = 1) => (t + vol + sens * (la(b) - la(a)) + 2880) % 1440, prise = (t) => { const R = PRISES.filter(p => p[0] === t); exige(R.length === 1, 'la prise de ' + horaire(t)); return R[0][1]; };
export default { nom: 'Allô, la Terre ?', reponse: 'LIANE', dur: 2, maths: ['décalages horaires'], mecanisme: 'une heure ici, une autre là-bas', monde: 'un central téléphonique dans la jungle, tenu par des perroquets', source: '6e, chapitre 13',
  police: 'quicksand', polices: ['chango', 'barlow-condensed'], C: { encre: '#2a1446', violet: '#5b2f91', rose: '#d9558f', peche: '#ffb067', creme: '#fff7ea', citron: '#ffd84d', perse: '#1b776d', corr: '#d0142c' },
  NB: { violet: '#ffffff', rose: '#ffffff', peche: '#ffffff', creme: '#ffffff', citron: '#ffffff', perse: '#ffffff' },
  consigne: 'Regarde la bande. À chaque appel, quelle heure est-il là-bas ? Écris la lettre de la bonne prise.', pouce: 'De Paris à New York, combien d’heures d’écart ? Faut-il ajouter ou enlever ?',
  verifier: () => { APPELS.forEach(a => prise(arrive(a, -1))); prise(APPELS[4][0] + APPELS[4][3]); return APPELS.map(a => prise(arrive(a))).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, { F, Fr, Fv, Fq, D, C } = crayon(K, 4), T = 'chango', B = 'barlow-condensed', n1 = K.n1;
    // ── Le soir sur la jungle. ──
    let s = K.fond(nb ? '#fff' : K.degrade('soir', [[0, '#3f2077'], [.3, '#7a3796'], [.58, '#dc5d8c'], [.78, '#ffb067'], [1, '#ffd08a']]));
    s += C(K.ro(525, 760, 300, '#ffd9a0', 'stroke="none" opacity=".35"') + [[-30, 1010, 1, 16], [1080, 1010, -1, -14], [70, 1040, 1, 0], [985, 1045, -1, 4]].map(([x, y, k, a]) => K.g(x, y, palmier(K), k > 0 ? 1.25 : 1.25, a, k * 1.25)).join(''));
    s += K.t(66, 92, 'Allô, la Terre ?', 80, { F: T, a: 'start', f: nb ? '#fff' : c('citron'), q: `stroke="${E}" stroke-width="${nb ? 7 : 12}" stroke-linejoin="round" paint-order="stroke"` });
    s += K.g(926, 90, Fr(0, 0, 50, c('creme')) + suite(10, i => { const u = i * Math.PI / 5; return K.ro(39 * Math.cos(u), 39 * Math.sin(u), 5, nb ? '#999' : c('violet'), RIEN); }).join('') + K.t(0, 1, K.n, 38, { F: B, w: 700 }));
    s += K.consigne(66, 146, 800, 150, { z: 42, w: 700, lh: 1.14, v: 'center', f: nb ? '#111' : c('creme') }) + signes(K, 880, 200, 46, p => combine(K, p));
    // ── La bande des cinq villes. ──
    s += Fq(40, 296, 970, 166, c('perse'), 16) + K.t(525, 320, 'Au même moment, en hiver', 42, { F: B, w: 700, f: nb ? '#111' : '#ffffff' }) + [['ouest, plus tôt', 90, 'start', -1, 62], ['est, plus tard', 960, 'end', 1, 988]].map(([t, x, q, k, fx]) => K.t(x, 321, t, 38, { F: B, w: 600, a: q, f: nb ? '#111' : c('citron') }) + K.p(`M${fx + k * 8} 320h${-k * 14}M${fx + k * 1} 312l${k * 8} 8l${-k * 8} 8`, 'none', K.o(4.4, '', nb ? '#111' : c('citron')))).join('') + VILLES.map(([v, t], i) => { const x = 54 + i * 189.5; return K.r(x, 344, 184, 106, '#ffffff', 10, K.o(3.6)) + K.t(x + 92, 370, v, 42, { F: B, w: 600 }) + K.t(x + 92, 420, horaire(t), 56, { F: B, w: 700 }); }).join('');
    // ── Le poteau et ses fils. ──
    s += Fq(508, 462, 34, 440, nb ? '#fff' : '#8a4b2c', 0) + [[656, 190], [842, 190]].map(([y, w]) => Fq(525 - w / 2, y - 10, w, 20, nb ? '#fff' : '#a85f38', 6) + [-w / 2 + 14, w / 2 - 14].map(d => Fq(525 + d - 9, y - 30, 18, 20, nb ? '#fff' : '#bfe7e0', 5)).join('')).join('') + [[656, 626], [842, 812]].map(([a, y]) => K.p(`M444 ${y}Q230 ${y + 44} -40 ${y + 20}M606 ${y}Q820 ${y + 44} 1090 ${y + 20}`, 'none', K.o(5))).join('');
    // ── Quatre appels, puis l'avion. ──
    s += APPELS.slice(0, 4).map(([t, a, b], i) => { const g = i % 2 === 0, y = 498 + (i >> 1) * 186, x = g ? 196 : 566, px = g ? 116 : 934;
      return K.g(px, y + 92, ara(K, i), .96, 0, g ? .96 : -.96) + K.p(g ? `M${x + 16} ${y}H${x + 272}Q${x + 288} ${y} ${x + 288} ${y + 16}V${y + 108}Q${x + 288} ${y + 124} ${x + 272} ${y + 124}H${x + 16}Q${x} ${y + 124} ${x} ${y + 108}V${y + 78}L${x - 26} ${y + 62}L${x} ${y + 48}V${y + 16}Q${x} ${y} ${x + 16} ${y}Z` : `M${x + 16} ${y}H${x + 272}Q${x + 288} ${y} ${x + 288} ${y + 16}V${y + 48}L${x + 314} ${y + 62}L${x + 288} ${y + 78}V${y + 108}Q${x + 288} ${y + 124} ${x + 272} ${y + 124}H${x + 16}Q${x} ${y + 124} ${x} ${y + 108}V${y + 16}Q${x} ${y} ${x + 16} ${y}Z`, '#ffffff', K.o(4))
        + K.t(x + 144, y + 38, `${horaire(t)} à ${a}`, 45, { F: B, w: 700 }) + K.t(x + 144, y + 88, `Et à ${b} ?`, 43, { F: B, w: 600 }) + jeton(K, g ? x + 284 : x + 4, y + 4, i + 1, 25, { F: B, z: 40, fond: nb ? '#fff' : c('citron') }); }).join('');
    s += avion(K, 200, 960) + F('M352 904H984Q968 960 984 1016H352Q366 960 352 904Z', '#ffffff') + K.t(668, 936, 'Départ de Paris : 10 h 30. Vol : 8 h.', 44, { F: B, w: 700 }) + K.t(668, 986, 'Et l’arrivée, à l’heure de New York ?', 43, { F: B, w: 600 }) + jeton(K, 354, 908, 5, 25, { F: B, z: 40, fond: nb ? '#fff' : c('citron') });
    // ── Le tableau de prises. ──
    s += Fq(30, 1044, 990, 232, nb ? '#fff' : '#3a1d66', 18) + PRISES.map(([t, l], i) => { const x = 50 + (i % 5) * 192.5, y = 1060 + (i / 5 | 0) * 104, bon = APPELS.some(a => arrive(a) === t); return K.r(x, y, 184, 96, nb ? '#fff' : c('creme'), 12, K.o(3.6)) + K.t(x + 68, y + 50, horaire(t), 43, { F: B, w: 700 }) + jeton(K, x + 155, y + 48, l, 24, { F: B, z: 40, e: 3.6, fond: nb ? '#fff' : c('citron') }) + (bon ? K.corr(K.r(x - 1, y - 1, 186, 98, 'none', 13, K.o(9, '', K.ROUGE))) : ''); }).join('');
    // ── Les cases : aucun fil n'y mène (celui qui l'aurait suivi aurait lu la prise du dessus). ──
    s += K.cases(1346, { cote: 108, jeu: 74, z: 84, F: B, marque: 0, dessin: (x, y, k, i) => K.r(x - 8, y - 8, k + 16, k + 16, c('perse'), 18, K.o(4)) + K.r(x, y, k, k, '#fff', 10, K.o(3.6)) + jeton(K, x - 6, y - 2, i + 1, 25, { F: B, z: 40, fond: nb ? '#fff' : c('citron') }) });
    return s + K.pied({ z: 21, w: 700 }); },
  etapes: ['On lit les décalages sur la bande. 1 : New York a 6 h de moins que Paris, il est 8 h : L. 2 : Tokyo a 8 h de plus. À 17 h 30, on ajoute 8 h, on passe minuit, il est 1 h 30 : I.', '3 : de New York à Paris, on ajoute 6 h, il est 15 h : A. 4 : de Cayenne à La Réunion, 7 h de plus, donc 17 h : N.', '5 : il se pose à 18 h 30, heure de Paris. À New York, il est 12 h 30 : E.', 'Dans la jungle, le téléphone passe par une LIANE.'] };
/** Une prise de téléphone, ses deux trous : la difficulté. */
function combine(K, p) { const nb = K.nb, t = p ? (nb ? '#fff' : '#2a1446') : nb ? '#111' : '#fff7ea'; return K.ro(0, 0, 17, p ? (nb ? '#111' : '#ffd84d') : nb ? '#fff' : '#5b2f91', K.o(3.4, '', nb ? '#111' : p ? '#2a1446' : '#fff7ea')) + [-6, 6].map(x => K.ro(x, 0, 3.4, t, RIEN)).join(''); }
/** Un palmier, le pied en (0, 0). */
function palmier(K) { const f = '#4a226f'; return K.p('M-14 0C-6 -90 -4 -180 14 -262L30 -258C18 -180 16 -90 18 0Z', f, 'stroke="none" opacity=".55"') + suite(7, i => { const a = -200 + i * 38; return `<g transform="translate(22 -262) rotate(${a})">${K.p('M0 0C40 -34 100 -34 140 14C104 0 84 4 70 14C62 4 44 4 30 12C22 6 10 4 0 0Z', f, 'stroke="none" opacity=".55"')}</g>`; }).join(''); }
/** Un ara au téléphone, tourné vers la droite, perché ; (0, 0) au milieu du corps, le fil vers y = 60. v : son plumage. */
function ara(K, v) { const nb = K.nb, E = K.encre, { F, Fr, Fv, D, C, T } = crayon(K, 4), P = nb ? ['#ffffff', '#e2e2e2', '#ffffff'] : [['#e63b3b', '#2f6fd0', '#ffd84d'], ['#2f7fd6', '#1e4fa0', '#ffc53d'], ['#34a862', '#1f7a4a', '#ff7a4d'], ['#ffc53d', '#e8842e', '#36a3d9']][v];
  // La queue, sous le fil ; le corps, le ventre.
  let s = F('M-30 40C-40 74 -44 100 -34 122L-20 104L-10 126C2 100 6 74 4 46Z', P[1], '#e2e2e2') + F('M-52 -14C-56 26 -36 60 -4 62C28 62 40 30 34 -8C28 -44 -46 -50 -52 -14Z', P[0]);
  s += F('M-54 -18C-70 14 -66 52 -44 76C-26 60 -12 30 -16 -4C-24 -22 -44 -26 -54 -18Z', P[1], '#e2e2e2') + F('M-62 24C-60 46 -54 62 -44 76C-34 66 -26 52 -22 38C-36 40 -50 34 -62 24Z', P[2], '#ffffff', 3.4) + D('M-52 0C-46 10 -34 12 -22 8', 3.2);
  s += D('M-2 60v12M12 60v12', 6, '#6a5a5a');
  // La tête, la joue blanche, le bec crochu ouvert.
  s += F('M-40 -30C-52 -84 -20 -108 10 -104C36 -100 46 -76 42 -50C36 -18 -28 -8 -40 -30Z', P[0]) + F('M8 -90C34 -90 44 -72 40 -50C22 -40 4 -46 0 -62C-2 -76 2 -88 8 -90Z', '#ffffff', '#ffffff', 3.2) + D('M8 -58q10 6 20 2M10 -50q8 4 14 2', 2.4);
  s += F('M34 -86C62 -94 78 -72 70 -40C66 -50 58 -58 44 -60C38 -66 34 -76 34 -86Z', nb ? '#dcdcdc' : '#3a3146', '#dcdcdc') + F('M42 -54C54 -52 60 -44 58 -34C48 -30 38 -36 38 -48Z', nb ? '#dcdcdc' : '#3a3146', '#dcdcdc', 3.4) + K.ro(17, -74, 7.5, '#ffffff', K.o(3)) + K.ro(19, -73, 3.8, E, RIEN);
  // Le combiné, tenu contre l'oreille.
  s += T('M-30 -52C-40 -40 -36 -20 -16 -14', 13, nb ? '#fff' : '#2a1446') + Fr(-28, -58, 13, nb ? '#fff' : '#ff8fb8') + Fr(-6, -10, 13, nb ? '#fff' : '#ff8fb8');
  return s + D('M-6 -108q-4 -14 6 -20M6 -108q4 -14 14 -16', 5, P[0]); }
/** Le petit avion et son pilote ; (x, y) au milieu du fuselage. */
function avion(K, x, y) { const nb = K.nb, { F, Fr, Fv, D, T } = crayon(K, 4), r = nb ? '#fff' : '#ffd84d', b = nb ? '#e4e4e4' : '#e6573f';
  let s = D('M96 4H152', 4) + F('M96 -10C60 -34 -40 -38 -96 -22C-124 -14 -124 22 -96 28C-40 40 50 34 96 12Z', r) + F('M72 -14L108 -56L122 -52L108 2Z', b, '#e4e4e4');
  s += K.g(-30, -30, K.dans('pilote', '<rect x="-60" y="-120" width="150" height="124"/>', K.g(0, 28, ara(K, 2), .62, 0, -.62)));
  s += F('M-66 -26Q-30 -14 14 -28L20 -14Q-20 0 -70 -12Z', '#ffffff', '#ffffff', 3.4) + F('M-34 14C-50 40 -40 52 -20 52L38 44C44 36 36 20 18 12Z', b, '#e4e4e4');
  return K.g(x, y, s + Fv(-122, 0, 9, 46, nb ? '#fff' : '#fff7ea') + Fr(-122, 2, 10, b, '#e4e4e4') + D('M-150 -30q-8 30 0 62', 4)); }

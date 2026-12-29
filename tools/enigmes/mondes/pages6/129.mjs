// LE CALENDRIER DU JAGUAR — aujourd'hui, c'est vendredi 1er janvier 2027. Six dates gravées dans la pierre : dans 45 jours, le 1er avril, il y a 52 jours… Quel jour de la semaine ? Sept jours ramènent au même jour : on garde le reste de la division par 7. La page le souffle : « Dans 7 jours : encore vendredi ».
// Les pièges : compter 28 jours en février 2028 (2028 est bissextile : le mardi au lieu du mercredi), avancer au lieu de reculer pour « il y a », donner une année pour 52 semaines justes.
// Unicité : verifier() compte les jours sur un vrai calendrier et lit la lettre au croisement. Aucun autre mot du dictionnaire ne se lit avec une ou deux erreurs (cherché), et les lignes de la pierre n'écrivent rien.
import { RIEN, boucle, crayon, exige, signes, suite } from '../outils-6-13.mjs';
const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'], date = (a, m, j) => Date.UTC(a, m - 1, j) / 864e5, CETTE_NUIT = date(2027, 1, 1);
// Une date : [ce qu'on fête, quand (sur la pierre), combien de jours après cette nuit, le calcul de la solution].
const FETES = [['Bal des toucans', 'dans 45 jours', 45, '45 = 6 × 7 + 3'], ['Fête du cacao', 'dans 100 jours', 100, '100 = 14 × 7 + 2'], ['Grande sieste', 'le 1er avril 2027', date(2027, 4, 1) - CETTE_NUIT, '90 = 12 × 7 + 6'], ['Dernier bain', 'il y a 52 jours', -52, '52 = 7 × 7 + 3'], ['Nouvel An', 'le 1er janvier 2028', date(2028, 1, 1) - CETTE_NUIT, '365 = 52 × 7 + 1'], ['Grand ménage', 'le 1er mars 2028', date(2028, 3, 1) - CETTE_NUIT, '425 = 60 × 7 + 5']];
const PIERRE = ['ICPNFLE', 'RDCFENG', 'LOEUPBF', 'NAEVFPC', 'SAEIVNU', 'MLEPFUN'], N = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const jour = (n) => ((new Date((CETTE_NUIT + n) * 864e5).getUTCDay() + 6) % 7);
export default { nom: 'Le calendrier du jaguar', reponse: 'IGUANE', dur: 3, maths: ['semaines, mois, années bissextiles : diviser par 7'], mecanisme: 'le jour de la semaine, par le reste', monde: 'un observatoire maya sous la pleine lune, un jaguar et sa longue-vue', source: '6e, chapitre 13',
  police: 'nunito', polices: ['caesar-dressing', 'metamorphous', 'barlow-condensed'], C: { encre: '#1d1b3a', nuit: '#26265a', indigo: '#474a94', pierre: '#d8c6a3', pierre2: '#b59b72', jade: '#27796a', or: '#f4b942', lune: '#fff2c9', poil: '#eba03e', corr: '#c8232c' },
  NB: { nuit: '#ffffff', indigo: '#ffffff', pierre: '#ffffff', pierre2: '#dcdcdc', jade: '#e6e6e6', or: '#ffffff', lune: '#ffffff', poil: '#ffffff' },
  consigne: 'Aujourd’hui, c’est vendredi <span style="white-space:nowrap">1er janvier 2027</span>. Quel jour de la semaine tombe chaque date ? Écris ce jour, puis prends sa lettre dans la même ligne. Attention : 2028 est une année bissextile.', pouce: 'Dans 7 jours, on sera encore vendredi. Dans 14 jours aussi. Et dans 45 jours ?',
  verifier: () => { exige(JOURS[jour(0)] === 'vendredi' && jour(365) === jour(date(2028, 1, 1) - CETTE_NUIT), 'le calendrier'); FETES.forEach(([, , n, c]) => { const [t, r] = c.split(' = '), [a, b, d] = r.match(/\d+/g).map(Number); exige(+t === Math.abs(n) && a * b + d === +t && b === 7 && d < 7, 'le calcul ' + c); exige((((n % 7) + 7) % 7) === ((n < 0 ? 7 - d : d) % 7), 'le reste'); }); return FETES.map(([, , n], i) => PIERRE[i][jour(n)]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, { F, Fr, Fq, D, C } = crayon(K, 4), T = 'caesar-dressing', R = 'metamorphous', B = 'barlow-condensed', clair = nb ? '#111' : '#fff6e0', n1 = K.n1;
    // ── La nuit, la lune, les étoiles. ──
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#16163c'], [.24, '#2f3073'], [.36, '#5a5aa6'], [1, '#3a3b80']]));
    s += K.ro(824, 208, 178, c('lune'), nb ? K.o(4) : RIEN) + C([[756, 120, 26], [900, 100, 16], [930, 250, 30], [800, 300, 14], [720, 236, 12]].map(([x, y, r]) => K.ro(x, y, r, '#f1dca0', RIEN)).join('')) + C(K.ro(824, 208, 214, '#fff2c9', 'stroke="none" opacity=".12"'));
    s += C(suite(46, i => { const x = (i * 211 + 37) % 1050, y = (i * 97 + 20) % 430; return Math.hypot(x - 824, y - 208) < 210 || (x < 660 && y > 40) ? '' : K.ro(x, y, 1.8 + i % 3, '#ffffff', 'stroke="none" opacity=".8"'); }).join(''));
    // ── La pyramide et son astronome. ──
    s += K.g(806, 452, pyramide(K)) + K.g(842, 296, jaguar(K));
    // ── Le titre, la consigne. ──
    s += K.t(66, 90, 'Le calendrier', 80, { F: T, a: 'start', f: nb ? '#111' : c('or') }) + K.t(66, 162, 'du jaguar', 80, { F: T, a: 'start', f: nb ? '#111' : c('or') }) + K.g(492, 160, Fr(0, 0, 37, c('jade'), '#ffffff') + K.t(0, 1, K.n, 39, { F: B, w: 700, f: nb ? '#111' : '#ffffff' })) + signes(K, 556, 162, 32, p => K.p('M0 -14L4 -4L14 0L4 4L0 14L-4 4L-14 0L-4 -4Z', p ? (nb ? '#111' : c('or')) : nb ? '#fff' : '#474a94', K.o(2.8, '', nb ? '#111' : '#fff6e0')));
    s += K.consigne(66, 202, 550, 246, { z: 32, w: 700, lh: 1.2, v: 'center', f: clair });
    // ── La grande pierre : à gauche les dates, à droite les lettres. ──
    const X = 536, cw = 63.4, y0 = 548, h = 86, gx = (j) => X + (j + .5) * cw;
    s += F(`M24 462Q525 446 1026 462L1034 1078Q525 1092 16 1078Z`, c('pierre'), '#ffffff', 5) + C(K.grain(.1, '#7a5c30', { b: [24, 462, 1002, 616] })) + C(K.p('M38 476Q525 462 1012 476L1018 1066Q525 1078 32 1066Z', 'none', K.o(3, '', '#b59b72')));
    s += Fq(52, 480, 472, 58, c('jade'), 6, '#ffffff', 3.6) + K.t(288, 511, 'Dans 7 jours : encore vendredi !', 37, { F: B, w: 700, f: nb ? '#111' : '#ffffff' }) + JOURS.map((d, j) => K.t(gx(j), 512, d.slice(0, 3) + '.', 32, { F: B, w: 700 })).join('');
    s += Fq(X, y0, 7 * cw, 6 * h, '#fffaf0', 0) + K.p(suite(6, j => `M${n1(X + (j + 1) * cw)} ${y0}V${y0 + 6 * h}`).join('') + suite(5, i => `M52 ${y0 + (i + 1) * h}H${n1(X + 7 * cw)}`).join(''), 'none', K.o(2.8, '', nb ? '#777' : '#8d7348'));
    s += K.r(X, y0, 7 * cw, 6 * h, 'none', 0, K.o(4));
    s += FETES.map(([a, b, n], i) => { const y = y0 + i * h, j = jour(n); return K.t(92, y + 43, N[i], 35, { F: R, f: nb ? '#111' : '#7d2f2a' }) + K.t(134, y + 25, a, 34, { F: B, w: 600, a: 'start' }) + K.t(134, y + 60, b, 34, { F: B, w: 700, a: 'start' }) + K.r(372, y + 14, 152, h - 28, '#ffffff', 6, K.o(3)) + K.corr(K.t(448, y + 44, JOURS[j], 38, { F: B, w: 700, f: K.ROUGE }))
      + [...PIERRE[i]].map((l, q) => (q === j ? K.corr(K.ro(gx(q), y + 43, 28, 'none', K.o(6, '', K.ROUGE))) : '') + K.t(gx(q), y + 45, l, 42, { w: 800 })).join(''); }).join('');
    // ── Le brouillon : une feuille d'agave. ──
    s += F('M66 1112Q300 1102 525 1110T984 1106L990 1296Q760 1304 525 1298T60 1302Z', '#fffaf0') + K.t(92, 1137, 'brouillon', 30, { F: B, w: 500, a: 'start', f: nb ? '#777' : '#8d7348' });
    s += K.corr(FETES.map(([, , , q], i) => K.t(240 + (i % 2) * 380, 1140 + (i >> 1) * 62, `${N[i]}. ${q}`, 38, { F: B, w: 600, a: 'start', f: K.ROUGE })).join(''));
    // ── Les cases : six blocs de pierre. ──
    s += Fq(-40, 1480, 1130, 160, nb ? '#fff' : '#1d1b3a') + K.cases(1382, { cote: 90, jeu: 52, z: 70, marque: 26, dessin: (x, y, k) => K.r(x - 10, y - 8, k + 20, k + 16, c('pierre'), 5, K.o(4)) + K.r(x, y, k, k, '#fff', 3, K.o(3.4)) });
    return s + K.pied({ z: 20, w: 600, f: clair }); },
  marque: (K, i) => K.t(0, 0, ['I', 'II', 'III', 'IV', 'V', 'VI'][i], 36, { F: 'metamorphous', f: K.nb ? '#111' : '#f4b942' }),
  etapes: ['Tous les 7 jours, c’est encore vendredi : on divise par 7 et seul le reste compte. I : reste 3, lundi. II : reste 2, dimanche.', 'III : 31 + 28 + 31 = 90 jours, reste 6, jeudi. IV : reste 3, mais on recule, mardi.', 'V : 365 jours, reste 1, samedi. VI : 365 + 31 + 29 = 425, car février 2028 a 29 jours ; reste 5, mercredi.', 'On lit I, G, U, A, N, E : le voisin du jaguar est un IGUANE.'] };
/** La pyramide à degrés ; le milieu de son sommet en (0, -80). */
function pyramide(K) { const nb = K.nb, c = K.c, { F, Fq, D, C } = crayon(K, 4);
  let s = Fq(-96, -96, 192, 40, c('pierre')) + Fq(-150, -56, 300, 40, c('pierre')) + Fq(-204, -16, 408, 60, c('pierre'));
  s += [[-96, -96, 192], [-150, -56, 300], [-204, -16, 408]].map(([x, y, w]) => K.p(suite(Math.floor(w / 24) - 1, i => { const a = x + 14 + i * 24; return Math.abs(a + 8) < 44 ? '' : `M${a} ${y + 28}v-12h12v6h-6`; }).join(''), 'none', K.o(3, '', nb ? '#999' : '#b59b72'))).join('');
  return s + F('M-34 -96H34L46 44H-46Z', c('pierre2'), '#ffffff') + D(suite(7, i => `M${-35 - i * 1.6} ${-80 + i * 18}H${35 + i * 1.6}`).join(''), 3); }
/** Le jaguar astronome, assis, tourné vers la gauche ; (0, 60) sous ses pattes. */
function jaguar(K) { const nb = K.nb, c = K.c, E = K.encre, { F, Fr, Fv, D, C, T } = crayon(K, 4), p = c('poil'), cr = '#fff6e0';
  const rose = (x, y, r = 8) => K.ro(x, y, r, 'none', K.o(4, 'stroke-dasharray="9 5"', nb ? '#777' : '#7a3f16'));
  // La queue, le corps assis, les pattes.
  let s = T('M58 44C104 50 116 16 96 -4C88 -14 100 -30 112 -22', 14, p) + D('M112 -22l-2 0', 14, '#7a3f16', '#777777') + F('M-30 58C-34 10 -24 -34 6 -44C48 -40 76 4 72 38C70 54 58 60 44 60Z', p) + F('M-28 56C-34 22 -28 -6 -14 -22C-6 4 -8 34 -6 58Z', cr, '#ffffff', 3.2) + F('M18 60C10 36 26 14 48 18C70 22 76 48 60 60Z', p);
  s += rose(34, -14) + rose(54, 4, 7) + rose(46, 38, 8) + rose(14, -24, 6) + F('M-40 60C-42 48 -28 44 -14 50L-8 60ZM12 60C10 48 28 46 40 52L44 60Z', p, '#ffffff', 3.6);
  // La longue-vue et la patte qui la tient.
  s += K.g(-44, -84, F('M8 -12L-62 -17V17L8 12Z', nb ? '#fff' : c('jade')) + F('M-62 -22H-112V22H-62Z', nb ? '#e6e6e6' : c('or'), '#e6e6e6') + D('M-76 -22V22M-98 -22V22', 3.4) + K.ov(-112, 0, 7, 22, nb ? '#fff' : '#bfe4ff', K.o(4)), 1, 24);
  s += T('M4 -30C-20 -26 -46 -44 -62 -76', 17, p);
  // La tête : oreilles rondes, muffle, moustaches.
  s += Fr(-2, -114, 14, p) + Fr(46, -108, 14, p) + K.ro(-2, -113, 6, nb ? '#ddd' : '#7a3f16', RIEN) + K.ro(46, -107, 6, nb ? '#ddd' : '#7a3f16', RIEN) + F('M-30 -76C-34 -106 -8 -120 18 -118C48 -116 64 -94 60 -70C56 -46 32 -38 8 -40C-14 -40 -28 -52 -30 -76Z', p);
  s += F('M-32 -66C-40 -50 -26 -36 -6 -38C12 -40 16 -56 6 -66C-6 -72 -22 -72 -32 -66Z', cr, '#ffffff', 3.4) + F('M-34 -70C-26 -76 -16 -74 -14 -68C-18 -60 -30 -60 -34 -70Z', nb ? '#777' : '#8d3f3a', '#777777', 3) + D('M-20 -60Q-16 -50 -4 -52', 3) + D('M6 -54L34 -50M6 -48L30 -40', 2.4);
  return s + K.p('M8 -84Q18 -92 28 -84', 'none', K.o(4.4)) + rose(42, -84, 7) + rose(26, -104, 6) + rose(36, -62, 6); }

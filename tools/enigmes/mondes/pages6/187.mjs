// QUELLE CHANCE ? (« Sur combien ? » est déjà le titre de la 86) — six sacs de jetons, dix tickets qui portent une fraction. La probabilité de gagner, c'est les gagnants sur TOUS les jetons du sac ; on trouve le ticket, on écrit sa lettre.
// Les pièges : les gagnants sur les perdants (3 sur 5, 2 sur 7, 1 sur 5, 4 sur 4 : ces tickets existent) ; l'ordre des mots, « 7 perdants, 2 gagnants » ; et 4 sur 8, qu'il faut reconnaître dans un demi.
// Unicité : verifier() calcule la fraction de chaque sac et la compare aux dix tickets DESSINÉS par produits d'entiers : un seul lui est égal. Les erreurs mêlées n'écrivent aucun mot (essayées au dictionnaire).
import { FR, RIEN, crayon, deux, doux, exige, frac, oeil, pastille, semis, seul, signes, suite, titre, unique } from '../outils-6-19.mjs';
const g = (n) => n > 1 ? `${n} gagnants` : `${n} gagnant`, p = (n) => `${n} perdants`;
// Un sac : les gagnants, tous les jetons, ce qu'il en dit.
const SACS = [[3, 8, [g(3), p(5)]], [3, 10, ['10 jetons', 'dont 3', 'gagnants']], [4, 8, [p(4), g(4)]], [1, 6, [g(1), p(5)]], [5, 7, ['7 jetons', 'dont 5', 'gagnants']], [2, 9, [p(7), g(2)]]];
const TICKETS = [[2, 9, 'E'], [3, 5, 'T'], [1, 2, 'I'], [1, 5, 'O'], [3, 8, 'S'], [4, 4, 'N'], [5, 7, 'R'], [1, 6, 'U'], [2, 7, 'A'], [3, 10, 'C']];
const ticket = ([a, b]) => seul(TICKETS, t => t[0] * b === a * t[1], 'le ticket');
/** Ce que dit l'étiquette : relu dans le texte lui-même, pour qu'elle ne mente jamais. */
const relu = (T) => { const s = T.join(' '), n = (r) => +(s.match(r) || [0, 0])[1], G = n(/(\d+) gagnant/), N = n(/(\d+) jetons/) || G + n(/(\d+) perdants/); return [G, N]; };
export default { nom: 'Quelle chance ?', reponse: 'SCIURE', dur: 2, maths: ['calculer une probabilité : cas favorables sur tous les cas'], mecanisme: 'six sacs, dix tickets', monde: 'une tombola d’automne chez les castors, des sacs de jute et des tickets sur un rondin', source: '6e, chapitre 19',
  police: 'rubik', polices: ['rye'], C: { encre: '#3a1d12', ciel: '#f6b265', ciel2: '#fbd79e', bois: '#8b5230', bois2: '#6b3a20', jute: '#e2bd85', jute2: '#c4945a', creme: '#fff7e6', castor: '#dd9a5b', castor2: '#b0703f', ecorce: '#ffd05c', turq: '#1c8c88', rouge: '#d2392f', corr: '#1b4fc4' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', bois: '#ffffff', bois2: '#d4d4d4', jute: '#ffffff', jute2: '#d9d9d9', creme: '#ffffff', castor: '#e2e2e2', castor2: '#b5b5b5', ecorce: '#ffffff', turq: '#ffffff', rouge: '#c4c4c4' },
  consigne: 'On tire au hasard un jeton dans chaque sac. Quel ticket donne la probabilité de gagner ? Écris sa lettre.', pouce: 'Compte d’abord TOUS les jetons du sac, les gagnants et les perdants.',
  verifier: () => { SACS.forEach(([a, b, T]) => exige(relu(T).join() === [a, b].join(), 'une étiquette')); unique(TICKETS.map(t => t[0] / t[1]), 'ticket'); return SACS.map(s => ticket(s)[2]).join(''); },
  marque: (K, i) => K.ro(0, 0, 26, K.nb ? '#ffffff' : K.P.C.rouge, K.o(3.6)) + K.t(0, 1, i + 1, 38, { w: 700, f: K.nb ? '#111' : '#ffffff' }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, P = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = P;
    // ── L'automne : le couchant, les sapins roux, les feuilles qui tombent. ──
    let s = K.fond(nb ? '#fff' : K.degrade('soir', [[0, '#f19a4b'], [.5, '#fbd79e']])) + C(suite(13, i => { const x = -30 + i * 92, h = 150 + (i * 67) % 90; return K.p(`M${x} 480L${x + 60} ${480 - h}L${x + 120} 480Z`, i % 2 ? '#e58a3c' : '#dd7a30', `${RIEN} opacity=".45"`); }).join(''));
    s += C(semis(16, 0, 20, 1050, 420, 120, 6, [[250, 110, 330], [560, 120, 240], [360, 300, 340], [820, 250, 220]]).map(([x, y, q]) => K.g(x, y, K.p('M0 -12C12 -8 12 8 0 14C-12 8 -12 -8 0 -12ZM0 14V22', '#c9472c', K.o(2.4, '', '#c9472c')), .9, q * 300)).join(''));
    s += titre(K, 66, 116, 'Quelle chance\u202f?', 78, { F: 'rye', a: 'start', f: c('creme'), ombre: '#3a1d12', dx: 5, dy: 7, bord: '#3a1d12', be: 13 });
    s += K.consigne(66, 180, 600, 224, { z: 42, w: 600, lh: 1.24, v: 'center' });
    s += K.g(836, 428, castor(K, P));
    // ── Le comptoir de rondins : trois troncs couchés, leurs cernes. ──
    s += [470, 720, 930].map((y, i) => A(`M-40 ${y - 52}H1090V${y + 250}H-40Z`, i === 1 ? '#7e4829' : c('bois'), '#ffffff') + D(`M-40 ${y - 52}H1090`, 5)).join('') + C(suite(26, i => D(`M${(i * 211) % 1060} ${440 + (i * 137) % 780}q36 ${i % 2 ? 7 : -7} 84 0`, 4, '#6b3a20')).join(''));
    s += SACS.map((z, i) => { const x = 207 + (i % 3) * 318, y = 552 + Math.floor(i / 3) * 264; return K.g(x, y, sac(K, P, i) + K.r(-119, -40, 238, 130, c('creme'), 12, K.o(3.6)) + z[2].map((l, k, L) => K.t(0, 25 + (k - (L.length - 1) / 2) * (L.length > 2 ? 40 : 50), l, L.length > 2 ? 37 : 38, { w: 600, ls: -.6 })).join('') + K.g(-112, -64, this.marque(K, i))); }).join('');
    // ── La rivière, et dix tickets posés sur la berge claire. ──
    s += F('M-40 972Q240 958 525 970T1090 962V1640H-40Z', c('creme')) + C(K.p('M-40 972Q240 958 525 970T1090 962V984Q820 978 525 992T-40 994Z', '#e9cf9f', RIEN));
    s += TICKETS.map((t, i) => { const x = 158 + (i % 5) * 183.5, y = 1058 + Math.floor(i / 5) * 134, w = 86, h = 58, r = 13, k = SACS.findIndex(z => ticket(z) === t); return K.g(x, y, F(`M${-w} ${-h}H${w}V${-r}A${r} ${r} 0 0 0 ${w} ${r}V${h}H${-w}V${r}A${r} ${r} 0 0 0 ${-w} ${-r}Z`, nb ? '#ffffff' : i % 2 ? '#f7a65a' : '#ffd37c') + K.p(`M4 ${-h + 8}V${h - 8}`, 'none', K.o(3, 'stroke-dasharray="1 9"')) + frac(K, t[1] > 9 ? -36 : -40, 1, t[0], t[1], t[1] > 9 ? 42 : 46, { w: 700 }) + pastille(K, 44, 0, t[2], 29, { z: 46 }) + (k < 0 ? '' : K.corr(K.ro(44, 0, 36, 'none', K.o(7, '', nb ? '#555' : K.ROUGE)) + K.ro(-72, -46, 22, '#ffffff', K.o(4, '', nb ? '#555' : K.ROUGE)) + K.t(-72, -45, k + 1, 36, { w: 700, f: K.ROUGE })))); }).join('');
    s += F('M-40 1292Q240 1272 525 1288T1090 1280V1640H-40Z', c('turq'), '#ffffff') + C([[40, 1330], [960, 1340], [500, 1492], [180, 1498], [820, 1494]].map(([x, y]) => D(`M${x} ${y}q15 -10 30 0t30 0`, 4, '#5fb8b2')).join(''));
    s += K.cases(1370, { cote: 110, jeu: 40, z: 84, marque: 32, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 16, K.o(5)) });
    return s + K.pied({ z: 20, w: 500, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['Le dénominateur, c’est TOUS les jetons du sac.', `1 : 3 + 5 = 8 jetons, ${FR(3, 8)}, S. 2 : ${FR(3, 10)}, C. 3 : 4 + 4 = 8, donc ${FR(4, 8)}, c’est-à-dire ${FR(1, 2)}, I. 4 : 1 + 5 = 6, donc ${FR(1, 6)}, U. 5 : ${FR(5, 7)}, R.`, `6 : 7 + 2 = 9, donc ${FR(2, 9)}, E. Le ticket ${FR(3, 5)} compare les gagnants aux perdants : perdu !`, 'Le gros lot des castors : un kilo de SCIURE toute fraîche.'] };
/** Un sac de jute, centré ; son étiquette couvre le milieu. */
function sac(K, P, i) { const nb = K.nb, c = K.c, { F, D, C } = P, d = 'M-52 -84C-104 -62 -138 0 -134 66C-132 106 -112 116 -70 118H70C112 116 132 106 134 66C138 0 104 -62 52 -84Z';
  return C(K.ov(0, 118, 138, 12, '#5a2f19', 'stroke="none"')) + F('M-48 -88C-64 -110 -76 -116 -70 -124C-40 -116 -30 -130 0 -120C30 -130 40 -116 70 -124C76 -116 64 -110 48 -88Z', c('jute')) + F(d, c('jute')) + K.dans('sac' + i, `<path d="${d}"/>`, K.r(-150, -100, 300, 230, K.motif('jute', 14, 14, `<path d="M0 3H14M0 10H14M3 0V14M10 0V14" stroke="${nb ? '#e0e0e0' : '#cfa466'}" stroke-width="1.600"/>`), 0, 'stroke="none"')) + K.p(d, 'none', K.o(4)) + F('M-56 -94Q0 -80 56 -94Q62 -84 54 -78Q0 -64 -54 -78Q-62 -84 -56 -94Z', c('rouge'), '#c4c4c4') + D('M46 -80C66 -76 74 -62 70 -50M52 -84C76 -86 88 -78 92 -66', 5, '#a8231c', '#111'); }
/** Le castor forain, derrière son comptoir ((0, 0) : le bord du comptoir) : la queue porte le numéro, les tickets de la main gauche la difficulté. */
function castor(K, P) { const nb = K.nb, c = K.c, { F, Fr, Fv, Fq, T, D, O } = P, B = c('castor'), B2 = c('castor2'), E = K.encre;
  // La queue plate, dressée derrière, avec sa plaque.
  let s = K.g(104, -120, F('M-24 110C-62 40 -58 -70 0 -84C58 -70 62 40 24 110Z', B2, '#ffffff') + K.dans('que', '<path d="M-24 110C-62 40 -58 -70 0 -84C58 -70 62 40 24 110Z"/>', K.r(-70, -90, 140, 210, K.motif('ecl', 24, 24, `<path d="M0 0L24 24M24 0L0 24" stroke="${nb ? '#aaa' : '#8d552c'}" stroke-width="2.600"/>`), 0, 'stroke="none"')) + K.p('M-24 110C-62 40 -58 -70 0 -84C58 -70 62 40 24 110Z', 'none', K.o(4)), 1, 14);
  s += F('M-96 10C-104 -66 -66 -112 0 -112S104 -66 96 10Z', B) + F('M-96 10C-104 -66 -66 -112 -34 -108L-14 10ZM96 10C104 -66 66 -112 34 -108L14 10Z', c('turq'), '#ffffff');
  // La tête : joues larges, nez, deux grandes dents.
  s += deux(K, Fr(66, -238, 19, B) + Fr(66, -238, 9, B2, '#999999', 3)) + F('M0 -262C56 -262 88 -230 88 -186C90 -136 50 -110 0 -110S-90 -136 -88 -186C-88 -230 -56 -262 0 -262Z', B) + F('M0 -172C30 -188 66 -174 64 -148C62 -124 32 -118 0 -118S-62 -124 -64 -148C-66 -174 -30 -188 0 -172Z', nb ? '#ffffff' : '#fff0d8', '#ffffff', 3.4);
  s += F('M-15 -136H15V-106Q15 -100 8 -100H-8Q-15 -100 -15 -106Z', '#ffffff') + D('M0 -136V-102', 3) + D('M-34 -142Q-18 -128 0 -138Q18 -128 34 -142', 4.4) + F('M-20 -180Q0 -190 20 -180Q20 -160 0 -156Q-20 -160 -20 -180Z', E, '#111111', 3) + K.ov(-6, -177, 5, 3, '#ffffff', RIEN) + [-1, 1].map(k => oeil(K, k * 34, -206, 15, k > 0 ? -.4 : -.2, .5, .62)).join('') + D('M-48 -228q12 -10 26 -4M48 -228q-12 -10 -26 -4', 5, B2);
  s += [[-48, -152], [-40, -142], [48, -152], [40, -142]].map(([x, y]) => K.ro(x, y, 2.8, E, RIEN)).join('');
  // L'écharpe, puis la casquette et sa plaque numérotée.
  s += F('M30 -88L58 -92L66 -28L36 -24Z', c('ecorce'), '#dddddd') + D('M40 -26v-9M50 -28v-9M59 -29v-9', 3) + F('M-66 -112Q0 -86 66 -112L70 -88Q0 -58 -70 -88Z', c('ecorce'), '#dddddd');
  s += K.g(0, -248, F('M-80 8C-88 -58 -46 -84 0 -84S88 -58 80 8Q0 -14 -80 8Z', c('turq'), '#ffffff') + Fr(0, -85, 8, c('ecorce'), '#dddddd', 3.4) + F('M-82 10Q0 -22 82 10L112 26C70 10 34 8 0 8S-70 10 -112 26Z', c('ecorce'), '#dddddd') + Fq(-52, -68, 104, 60, '#ffffff', 10) + K.t(0, -38, K.n, 44, { w: 700 }), 1, -4);
  // Un bras levé, trois tickets en éventail : la difficulté.
  s += T('M-84 -66C-122 -70 -134 -92 -130 -118', 30, B) + signes(K, -130, -146, 0, (p, i) => K.g(0, 0, F('M-15 -58H15V-6H-15Z', p ? c('rouge') : '#ffffff', p ? '#111111' : '#ffffff', 3.4) + D('M-15 -20H15', 2.4, E, p ? '#ffffff' : '#111'), 1, -34 + i * 34)) + F('M-150 -128C-154 -148 -142 -158 -130 -158S-106 -148 -110 -128Q-130 -114 -150 -128Z', B) + D('M-137 -156v12M-124 -156v12', 3);
  return s; }

// CABANE AUX NORMES — cinq cadres de bois, deux côtés et la ficelle tendue en diagonale. Le cadre est d'équerre si, et seulement si, le carré de la diagonale est la somme des carrés des deux côtés.
// Plus petit : la diagonale est trop courte ; plus grand : trop longue. Tous les cadres sont dessinés d'équerre, bons ou mauvais, et la consigne prévient : le dessin ne dit rien, seuls les nombres comptent.
// Unicité : verifier() exige cinq cadres dessinés pareil, côtés à l'échelle, puis compare les carrés en entiers. Les 243 procès-verbaux possibles ont été passés au dictionnaire : aucun autre mot, colonnes entières comprises.
import { RIEN, aLEchelle, alea, boucle, cerne, chemin, crayon, dehors, exige, mesure, mil, n1, ombre, oval, pastille, rect, signes, suite, titre } from '../outils-7-13.mjs';
const k = 19;
/** Un cadre : son nom, sa largeur, sa hauteur, sa diagonale (en dm), le coin bas gauche, les trois lettres, le côté où l'on écrit la hauteur. */
const CADRES = [
  { n: 'la fenêtre', a: 6, b: 7, d: 9, x: 140, y: 624, L: 'NHV' }, { n: 'la porte', a: 8, b: 15, d: 17, x: 378, y: 898, L: 'LYU' }, { n: 'le volet', a: 4, b: 8, d: 9, x: 638, y: 884, L: 'BTL' },
  { n: 'la lucarne', a: 6, b: 8, d: 10, x: 596, y: 640, L: 'NOH' }, { n: 'la trappe', a: 10, b: 11, d: 15, x: 112, y: 898, L: 'DHN' }];
/** Les quatre coins, A en bas à gauche, B, C, D ; la ficelle va de B à D. Tous les cadres sont dessinés d'équerre : la page dit que le dessin ne prouve rien. */
const coins = ({ a, b, x, y }) => [[x, y], [x + a * k, y], [x + a * k, y - b * k], [x, y - b * k]];
/** 0 : trop courte ; 1 : juste ; 2 : trop longue. */
const avis = ({ a, b, d }) => 1 + Math.sign(d * d - a * a - b * b);
export default { nom: 'Cabane aux normes', reponse: 'NYLON', dur: 2, maths: ['vérifier un angle droit par la mesure d’une diagonale (réciproque, contraposée)'], mecanisme: 'trop court, juste ou trop long', monde: 'une cabane bâtie par trois petits cochons, et le loup, devenu inspecteur des constructions', source: '4e, chapitre 13',
  police: 'barlow-condensed', polices: ['luckiest-guy'], C: { encre: '#2a1c3f', ciel: '#8ed2ef', ciel2: '#b7e3f5', bois: '#efb872', bois2: '#e3a458', poutre: '#9c5a34', paille: '#ffe07a', herbe: '#5c4a94', creme: '#fffaf0', rose: '#ffb3c1', rose2: '#ff8fa6', loup: '#97a0b8', loup2: '#d9deea', veste: '#3f63b8', ficelle: '#e5384f', corr: '#c40f3c' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', bois: '#ffffff', bois2: '#ffffff', poutre: '#c4c4c4', paille: '#ffffff', herbe: '#ffffff', creme: '#ffffff', rose: '#ffffff', rose2: '#cccccc', loup: '#bdbdbd', loup2: '#ffffff', veste: '#dddddd', ficelle: '#333333' },
  consigne: 'Le loup contrôle ! Pour que chaque cadre soit d’équerre, sa diagonale est-elle trop courte, juste ou trop longue ? Ne te fie pas au dessin : calcule, et écris la lettre.',
  pouce: 'Avec un angle droit, le carré de la diagonale vaudrait la somme des carrés des côtés.',
  verifier: () => CADRES.map(p => { const [A, B, C, D] = coins(p); aLEchelle([[A, B, p.a], [D, C, p.a], [A, D, p.b], [B, C, p.b]], p.n); exige(Math.abs(mesure(B, A, D) - 90) < 1e-6, p.n + ' : dessinée d’équerre, comme les autres'); exige(p.d > Math.max(p.a, p.b) && p.d < p.a + p.b, p.n + ' : une diagonale possible'); return p.L[avis(p)]; }).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, LG = 'luckiest-guy', cr = crayon(K, 4.6), { F, Fr, Fv, Fq, C, D, T, oeil } = cr;
    let s = K.fond(c('ciel')) + C([[120, 380, 1], [930, 330, 1.2]].map(([x, y, q]) => K.g(x, y, K.p('M-110 40C-150 40 -150 -10 -106 -8C-100 -50 -40 -60 -20 -26C10 -56 66 -36 62 0C104 -8 116 40 78 40Z', c('ciel2'), RIEN), q)).join(''));
    s += titre(K, 70, 112, 'Cabane aux normes', 77, { F: LG, a: 'start', f: c('paille'), bord: E, be: 16, ombre: E, dx: 5, dy: 7 });
    s += Fr(926, 100, 54, c('creme'), '#ffffff', 5) + K.t(926, 102, K.n, 58, { w: 800 }) + signes(K, 852, 340, 54, (p) => F('M-22 20V-6L0 -24L22 -6V20Z', p ? c('paille') : nb ? '#ffffff' : c('ciel'), p ? '#555555' : '#ffffff', 4));
    s += K.consigne(66, 164, 918, 156, { z: 42, w: 700, lh: 1.15 });
    s += F('M-40 900H1090V1640H-40Z', c('herbe'), '#ffffff', 5);
    // ── Trois cochons derrière le toit, puis la cabane. ──
    s += [[568, 416, 0], [664, 414, 1], [757, 413, 2]].map(q => cochon(...q)).join('');
    const mur = 'M62 902L70 426L772 410L784 902Z'; s += K.dans('mur', `<path d="${mur}"/>`, K.p(mur, c('bois'), RIEN) + suite(9, i => K.p(`M40 ${450 + i * 54}L800 ${444 + i * 54}V${498 + i * 54}L40 ${504 + i * 54}Z`, i % 2 ? c('bois2') : c('bois'), K.o(2.6, 'opacity=".55"', nb ? '#bbbbbb' : c('poutre')))).join('')) + K.p(mur, 'none', K.o(5));
    { const q = alea(4), N = 26; let d = 'M44 434'; for (let i = 0; i <= N; i++) d += `L${n1(44 + i * 29)} ${n1(426 - i * .6 + (i % 2 ? 15 : 0) + q(-3, 3))}`; s += F(d + 'L800 384L762 372L82 388L40 404Z', c('paille')) + D(suite(12, i => `M${96 + i * 58} ${396 - i * 1.1}l${i % 2 ? -8 : 7} 24`).join(''), 3, nb ? '#999999' : '#d9ae45'); }
    s += CADRES.map((p, i) => cadre(p, i)).join('') + loup(888, 902);
    // ── Le procès-verbal. ──
    const Y = 922, X = [600, 748, 896]; s += ombre(K, rect(56, Y, 938, 380, 14), 7, 9, .3) + Fq(56, Y, 938, 380, c('creme'), 14, '#ffffff', 5) + K.t(84, Y + 32, 'Longueurs en dm. Diagonale :', 40, { a: 'start', w: 600 }) + ['trop courte', 'juste', 'trop longue'].map((t, j) => K.t([604, 744, 888][j], Y + 32, t, 38, { w: 800 })).join('');
    s += CADRES.map((p, i) => { const y = Y + 88 + i * 62, v = avis(p); return D(`M60 ${y - 31}H990`, 3, nb ? '#999999' : '#c9bfae', '#999999') + pastille(K, 104, y, i + 1, 25, { f: c('paille'), z: 40, w: 800, dy: 1 }) + K.t(146, y + 2, p.n, 42, { a: 'start', w: 600 }) + [0, 1, 2].map(j => Fr(X[j], y, 26, '#ffffff', '#ffffff', 3.6) + K.t(X[j], y + 1, p.L[j], 44, { w: 800 }) + (j === v ? cerne(K, oval(X[j], y, 27), 7) : '')).join(''); }).join('');
    s += K.cases(1352, { cote: 106, jeu: 72, rx: 8, z: 84, x: 551, dessin: (x, y, q, i) => K.r(x - 9, y - 9, q + 18, q + 18, c('poutre'), 10, K.o(4.6)) + K.r(x, y, q, q, '#fff', 6, K.o(4.6)) + pastille(K, x - 34, y + 53, i + 1, 26, { f: c('paille'), z: 42, w: 800, dy: 1 }) });
    return s + K.pied({ w: 700, z: 21, f: nb ? '#111' : '#ffffff' });
    /** Un cadre de bois à l'échelle, sa ficelle, ses trois longueurs. */
    function cadre(p, i) { const Q = coins(p), [A, B, C1, P4] = Q, G = [0, 1].map(j => (A[j] + C1[j]) / 2), d = chemin(Q); let g = K.p(d, nb ? '#ffffff' : '#fff3dc', RIEN) + D(chemin([B, P4], ''), 5, c('ficelle'), '#333333') + K.p(d, 'none', K.o(16)) + K.p(d, 'none', K.o(8, '', c('poutre'))) + [B, P4].map(q => Fr(...q, 6, c('ficelle'), '#333333', 3)).join('');
      const [u, v] = mil(B, P4, .5), t = (x, y, n) => K.t(x, y + 2, n, 44, { w: 800, halo: nb ? '#ffffff' : c('bois'), he: 10 }), h = dehors(P4, C1, G, 30), z = dehors(B, C1, G, 34, .5); g += Fq(u - (p.d > 9 ? 29 : 22), v - 23, p.d > 9 ? 58 : 44, 46, '#ffffff', 10, '#ffffff', 3.6) + K.t(u, v + 2, p.d, 42, { w: 800 });
      return g + t(...h, p.a) + t(...z, p.b) + pastille(K, P4[0] - 22, P4[1] - 14, i + 1, 24, { f: c('paille'), z: 38, w: 800, dy: 1 }); }
    function cochon(x, y, i) { const P = c('rose'), P2 = c('rose2'); let g = [-1, 1].map(q => F(`M${q * 14} -78L${q * 48} -96L${q * 44} -56Z`, P2, '#cccccc')).join('') + F(boucle([[0, -86], [38, -72], [48, -38], [36, 0], [-36, 0], [-48, -38], [-38, -72]]), P);
      g += [-1, 1].map(q => oeil(q * 19, -50, 9.5, [.8, .8, .6][i], [.6, .2, .9][i])).join('') + Fv(0, -28, 19, 13, P2, '#cccccc') + [-1, 1].map(q => K.ov(q * 7, -28, 3.4, 5, E, RIEN)).join('') + D([`M-34 -64L-12 -68M34 -64L12 -68`, `M-32 -70L-12 -62M32 -70L12 -62`, `M-32 -62Q-20 -72 -10 -66M32 -62Q20 -72 10 -66`][i], 4);
      return K.g(x, y, g, .98); }
    /** Le loup inspecteur : veste, cravate, lunettes, bloc-notes. Il est venu à pied, et il a frappé. */
    function loup(x, y) { const P = c('loup'), P2 = c('loup2'), V = c('veste'); let g = '';
      g += T('M60 -56C118 -40 104 -140 84 -150', 32, P, '#bdbdbd') + F('M84 -178C104 -170 106 -146 92 -138C76 -140 70 -158 84 -178Z', P2);
      g += [-1, 1].map(q => T(`M${q * 26} -96V-18`, 30, nb ? '#ffffff' : '#51608c') + F(`M${q * 26 - 24} 0Q${q * 26 - 24} -24 ${q * 26} -24T${q * 26 + 24} 0Z`, P, '#bdbdbd')).join('');
      g += F(boucle([[-58, -86], [-62, -170], [-40, -234], [40, -234], [62, -170], [58, -86], [0, -78]]), V, '#dddddd') + F('M-26 -236L0 -196L26 -236Z', '#ffffff') + F('M-8 -212H8L13 -150L0 -134L-13 -150Z', c('ficelle'), '#777777', 3.6) + D('M0 -130V-82', 3.4);
      g += T('M-48 -212C-92 -196 -90 -150 -56 -140', 30, V, '#dddddd') + K.g(-34, -146, Fq(-34, -44, 66, 86, c('poutre'), 6) + Fq(-27, -34, 52, 70, '#ffffff', 2, '#ffffff', 3) + D('M-18 -20H16M-18 -6H16M-18 8H4', 3.4) + Fq(-13, -52, 26, 14, '#c9ced9', 4, '#ffffff', 3.4), 1, 10) + Fr(-62, -132, 16, P, '#bdbdbd');
      g += T('M48 -212C90 -204 82 -158 34 -158', 30, V, '#dddddd') + D('M22 -170L-8 -128', 8, c('paille'), '#ffffff') + K.p('M22 -170L-8 -128', 'none', K.o(2.4)) + Fr(28, -160, 15, P, '#bdbdbd');
      g += [-1, 1].map(q => F(`M${q * 18} -326L${q * 58} -378L${q * 66} -300Z`, P, '#bdbdbd') + F(`M${q * 36} -328L${q * 54} -350L${q * 56} -312Z`, P2, '#ffffff', 3)).join('');
      g += F('M0 -342C40 -342 66 -318 66 -286L84 -262L58 -256C44 -238 26 -230 0 -230S-44 -238 -58 -256L-84 -262L-66 -286C-66 -318 -40 -342 0 -342Z', P, '#bdbdbd');
      g += F('M0 -284C20 -284 34 -262 32 -242C30 -218 12 -208 0 -208S-30 -218 -32 -242C-34 -262 -20 -284 0 -284Z', P2) + F('M-14 -270Q0 -280 14 -270Q10 -254 0 -252T-14 -270Z', E, '#444444', 3) + D('M0 -252V-236Q-10 -226 -20 -232M0 -236Q10 -226 20 -232', 3.6) + F('M-18 -232L-13 -220L-8 -230ZM18 -232L13 -220L8 -230Z', '#ffffff', '#ffffff', 2.4);
      g += [-1, 1].map(q => Fr(q * 27, -298, 18, '#ffffff', '#ffffff', 4.4) + K.ro(q * 27 - 6, -294, 7, E, RIEN) + D(`M${q * 12} -322L${q * 46} -328`, 5)).join('') + D('M-9 -300Q0 -306 9 -300', 4.4);
      return K.g(x, y, g, 1.02); } },
  etapes: ['1 : 6² + 7² = 85, mais 9² = 81 : trop courte (N). 2 : 8² + 15² = 64 + 225 = 289 = 17² : juste (Y). 3 : 4² + 8² = 80, mais 9² = 81 : trop longue (L).', '4 : 6² + 8² = 100 = 10² : juste (O). 5 : 10² + 11² = 221, mais 15² = 225 : trop longue (N). Seules la porte et la lucarne ont la bonne diagonale pour être d’équerre. Le mot est NYLON.'] };

// LES DRAGONS DU TEMPS — cinq dragons d'ombre ; sur chacun, quatre écailles : trois disent la même durée (en minutes, en fraction d'heure, en heures à virgule), la quatrième est l'intruse.
// Les pièges sont les erreurs du chapitre : 0,30 h pour 30 minutes, 75 min pour 0,75 h, 1 h 50 pour 1,5 h, 0,15 h pour un quart d'heure, 10 minutes pour un dixième d'heure.
// Unicité : verifier() met chaque écaille en minutes à partir de ce qui est ÉCRIT ; il exige trois durées égales et une seule différente. Une seule lettre par dragon : des 1 024 suites possibles, une seule est un mot (cherché au dictionnaire).
import { FR, frac } from '../maths.mjs';
import { RIEN, casesA, crayon, exige, jeton, signes, suite } from '../outils-6-13.mjs';
// Une écaille : [ce qui est écrit, lettre]. ['m', 30] : 30 min ; ['f', 1, 2] : une demi-heure en fraction ; ['v', '0,5'] : 0,5 h ; ['hm', 1, 30] : 1 h 30 min.
const DRAGONS = [
  [[['m', 30], 'A'], [['v', '0,30'], 'L'], [['f', 1, 2], 'N'], [['v', '0,5'], 'I']],
  [[['f', 3, 4], 'O'], [['v', '0,75'], 'E'], [['m', 45], 'A'], [['m', 75], 'U']],
  [[['v', '0,15'], 'E'], [['m', 15], 'N'], [['v', '0,25'], 'I'], [['f', 1, 4], 'L']],
  [[['m', 90], 'S'], [['v', '1,5'], 'M'], [['hm', 1, 50], 'U'], [['hm', 1, 30], 'E']],
  [[['f', 1, 10], 'T'], [['m', 6], 'N'], [['m', 10], 'R'], [['v', '0,1'], 'O']]];
const minutes = ([t, a, b]) => t === 'm' ? a : t === 'f' ? 60 * a / b : t === 'hm' ? 60 * a + b : Math.round(Number(a.replace(',', '.')) * 6000) / 100;
const intruse = (D) => { const v = D.map(([e]) => minutes(e)), k = v.map(x => v.filter(y => y === x).length); exige(k.filter(x => x === 3).length === 3 && k.filter(x => x === 1).length === 1, 'pas trois durées égales : ' + v); return k.indexOf(1); };
const Y = (i) => 434 + i * 197, X = (j) => 268 + j * 147, dy = (i, j) => (j + i) % 2 ? 6 : -6;
export default { nom: 'Les dragons du temps', reponse: 'LUEUR', dur: 1, maths: ['écrire une même durée de plusieurs façons'], mecanisme: 'l’écaille intruse', monde: 'un théâtre d’ombres en Chine, cinq dragons de cuir devant une toile éclairée', source: '6e, chapitre 13',
  police: 'jost', polices: ['elsie-swash-caps', 'barlow-condensed'], C: { encre: '#2d1220', laque: '#a3222b', laque2: '#7c1520', or: '#f0b543', toile: '#ffe39a', cuir: '#4a1b36', jade: '#2f8f7f', papier: '#fffaea', corr: '#1455b5' },
  NB: { laque: '#ffffff', laque2: '#e6e6e6', or: '#ffffff', toile: '#ffffff', cuir: '#d2d2d2', jade: '#ffffff', papier: '#ffffff' },
  consigne: 'Sur chaque dragon, trois durées sont égales. Écris dans sa lanterne la lettre de l’intruse. <br>Lis de haut en bas.', pouce: 'Mets tout en minutes. Combien de minutes dans un dixième d’heure ?',
  verifier: () => { const l = (e) => e[1]; DRAGONS.forEach(D => exige(new Set(D.map(l)).size === 4, 'deux fois la même lettre')); return DRAGONS.map(D => l(D[intruse(D)])).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, { F, Fr, Fq, D, C } = crayon(K, 4), T = 'elsie-swash-caps', or = nb ? '#111' : c('or');
    let s = K.fond(nb ? '#fff' : c('laque2'));
    // ── La toile, et la lampe derrière. ──
    s += Fq(24, 210, 1002, 1160, nb ? '#fff' : K.degrade('toile', [[0, '#fff3c4'], [.45, '#ffd978'], [.8, '#f6a840'], [1, '#e07f2a']], 'rond'), 10);
    s += C(suite(9, i => K.p(`M${26 + i * 125} 212V1366`, 'none', K.o(2, 'opacity=".12"', '#a3222b'))).join(''));
    // ── Le fronton : une poutre laquée, ses nuages dorés. ──
    s += F('M-40 -40H1090V150C1000 190 60 190 -40 150Z', c('laque')) + K.p('M-40 132C60 172 1000 172 1090 132', 'none', K.o(6, '', or));
    s += Fq(-40, 160, 78, 1230, c('laque')) + Fq(1012, 160, 78, 1230, c('laque')) + [26, 1024].map(x => K.p(`M${x} 176V1360`, 'none', K.o(4, '', or))).join('');
    s += K.t(400, 88, 'Les dragons du temps', 63, { F: T, w: 900, f: nb ? '#fff' : c('or'), q: `stroke="${E}" stroke-width="${nb ? 7 : 9}" stroke-linejoin="round" paint-order="stroke"` });
    s += signes(K, 776, 86, 46, p => sablier(K, p)) + K.g(940, 86, F('M0 -44C30 -44 40 -24 40 0S30 44 0 44S-40 24 -40 0S-30 -44 0 -44Z', c('papier')) + K.t(0, 1, K.n, 46, { F: 'barlow-condensed', w: 700 }));
    s += K.p('M56 178H994L982 252L994 326H56L68 252Z', c('papier'), K.o(4)) + K.consigne(80, 180, 890, 148, { z: 42, w: 600, lh: 1.08, a: 'center', v: 'center' });
    // ── Les cinq dragons, puis leurs lanternes. ──
    s += suite(5, i => K.p(`M920 ${Y(i) - 70}V${Y(i) - 100}`, 'none', K.o(5))).join('');
    s += DRAGONS.map((d, i) => K.g(0, Y(i), dragon(K, i, d))).join('');
    s += `<g>${suite(5, i => K.g(920, Y(i), F('M-40 -72H40L46 -58H-46ZM-40 72H40L46 58H-46Z', c('laque')) + F('M-46 -58H46C70 -30 70 30 46 58H-46C-70 30 -70 -30 -46 -58Z', c('laque')) + D('M-14 74l-3 20M0 74v22M14 74l3 20', 4, '#a3222b'))).join('')}</g>`;
    s += casesA(K, suite(5, i => [920 - 50, Y(i) - 50]), { cote: 100, z: 80, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 10, K.o(4)) });
    // ── La salle : le public, de dos. ──
    s += Fq(-40, 1364, 1130, 20, c('or')) + Fq(-40, 1384, 1130, 240, nb ? '#fff' : '#5a0f1a') + public_(K) + Fq(-40, 1494, 1130, 140, nb ? '#fff' : '#2d1220');
    return s + K.pied({ z: 20, w: 500, f: nb ? '#111' : '#ffe39a' }); },
  etapes: [`Mets tout en minutes. Dragon 1 : ${FR(1, 2)} h = 0,5 h = 30 min, mais 0,30 h fait 18 min : L. Dragon 2 : ${FR(3, 4)} h = 0,75 h = 45 min, et non 75 min : U.`, `Dragon 3 : ${FR(1, 4)} h = 0,25 h = 15 min, mais 0,15 h fait 9 min : E. Dragon 4 : 1,5 h = 1 h 30 min = 90 min, et non 1 h 50 min : U.`, `Dragon 5 : ${FR(1, 10)} h = 0,1 h = 6 min, et non 10 min : R.`, 'Sans une LUEUR, pas d’ombres !'] };
/** Un sablier : la difficulté. */
function sablier(K, p) { const nb = K.nb, o = nb ? '#111' : '#f0b543'; return K.p('M-13 -22H13C13 -6 3 -4 3 0S13 6 13 22H-13C-13 6 -3 4 -3 0S-13 -6 -13 -22Z', p ? o : 'none', K.o(3.4, '', o)) + K.p('M-18 -24H18M-18 24H18', 'none', K.o(5, '', o)); }
/** Ce qui est écrit dans une écaille, centré en (x, y). */
function ecrit(K, x, y, [t, a, b]) { const o = { F: 'barlow-condensed', w: 700 }; if (t === 'm') return K.t(x, y - 20, a, 60, o) + K.t(x, y + 22, 'min', 42, o); if (t === 'f') return frac(K, x - (b > 9 ? 20 : 16), y - 9, a, b, 42, o) + K.t(x + (b > 9 ? 35 : 27), y - 9, 'h', 50, o); if (t === 'v') return K.t(x, y - 6, a + '\u00a0h', a.length > 3 ? 50 : 56, o); return K.t(x, y - 27, a + '\u00a0h', 48, o) + K.t(x, y + 14, b + '\u00a0min', 41, o); }
/** Un dragon de cuir découpé ; y = 0 au milieu du corps. */
function dragon(K, i, d) { const nb = K.nb, c = K.c, E = K.encre, { F, Fr, D, C, T } = crayon(K, 4), cuir = c('cuir'), n1 = K.n1, R = 62, g = '#d2d2d2', feu = nb ? '#fff' : ['#e2553a', '#2f8f7f', '#e2553a', '#2f8f7f', '#e2553a'][i], jaune = nb ? '#fff' : '#f6c04d';
  let s = '', pic = (x, y, r, a) => { const u = a * Math.PI / 180, p = (k, w) => `${n1(x + k * Math.cos(u) - w * Math.sin(u))} ${n1(y + k * Math.sin(u) + w * Math.cos(u))}`; return `M${p(r - 6, -11)}L${p(r + 11, 4)}L${p(r - 6, 11)}Z`; };
  // La queue, les pattes, les piques du dos.
  s += F(`M${X(3) + 40} -44C${X(3) + 84} -36 ${X(3) + 92} -10 ${X(3) + 86} 12C${X(3) + 100} -4 ${X(3) + 118} -10 ${X(3) + 132} -4C${X(3) + 118} 2 ${X(3) + 122} 14 ${X(3) + 134} 20C${X(3) + 116} 24 ${X(3) + 108} 30 ${X(3) + 112} 46C${X(3) + 92} 44 ${X(3) + 76} 52 ${X(3) + 40} 44Z`, feu, '#ffffff');
  s += [0, 2].map(j => { const x = X(j) + 74; return F(`M${x - 24} 40C${x - 18} 66 ${x - 26} 76 ${x - 30} 86L${x - 16} 82L${x - 12} 94L${x - 2} 82L${x + 10} 92L${x + 12} 78C${x + 22} 66 ${x + 22} 52 ${x + 20} 38Z`, cuir, g, 3.4); }).join('');
  s += suite(4, j => F(suite(4, k => pic(X(j), dy(i, j), R + 9, -126 + k * 24)).join(''), jaune, '#ffffff', 3.2)).join('');
  // La tête, gueule ouverte : cornes, crinière, mâchoires, moustaches.
  s += F('M150 -46C166 -62 172 -80 166 -96C184 -84 192 -66 186 -50C200 -60 212 -62 222 -58C212 -48 208 -36 208 -22C218 -22 226 -18 232 -10C218 -6 210 4 210 14C216 20 218 28 216 38C202 32 188 36 176 50C166 40 160 20 160 0Z', feu, '#ffffff', 3.6);
  s += F('M144 -50C136 -66 118 -72 112 -90C130 -86 138 -80 146 -70C146 -80 142 -88 144 -98C158 -84 164 -66 160 -48Z', jaune, '#ffffff', 3.4);
  s += F('M184 -26C176 -54 148 -60 126 -50C116 -46 108 -38 98 -36C88 -44 70 -40 64 -26C58 -14 64 -2 76 0L130 4C126 12 118 16 104 16C90 16 82 24 84 34C100 48 142 52 172 38C188 28 190 -4 184 -26Z', cuir, g);
  s += F('M80 1L85 11L91 2ZM100 2L105 12L111 3Z', '#ffffff', '#ffffff', 2.6) + F('M96 16L101 6L107 16Z', '#ffffff', '#ffffff', 2.6) + F('M96 40C88 50 92 60 84 66C98 68 110 60 112 46Z', jaune, '#ffffff', 3.2);
  s += K.p('M72 -26q6 -5 10 1', 'none', K.o(4, '', nb ? '#111' : '#f6c04d')) + D('M66 -20C48 -26 46 -44 58 -50', 4) + K.ro(134, -27, 10.5, '#ffffff', K.o(3)) + K.ro(130.5, -26, 5, E, RIEN) + K.p('M118 -42Q134 -48 150 -34', 'none', K.o(5, '', jaune === '#fff' ? '#111' : jaune)) + C(K.p('M150 -8q10 6 6 18M164 -18q10 10 6 26', 'none', K.o(3.4, '', '#f6c04d')));
  // Le corps : quatre anneaux et leurs charnières.
  s += suite(3, j => Fr(X(j) + 73.5, 0, 34, cuir, g)).join('') + F('M176 -44C200 -52 226 -44 240 -30V40C222 54 196 52 172 40Z', cuir, g);
  s += suite(4, j => Fr(X(j), dy(i, j), R + 9, cuir, g) + C(suite(16, k => { const u = k * Math.PI / 8; return K.ro(X(j) + (R + 4.2) * Math.cos(u), dy(i, j) + (R + 4.2) * Math.sin(u), 1.8, '#f6c04d', RIEN); }).join('')) + K.ro(X(j), dy(i, j), R, c('papier'), K.o(3.4))).join('');
  // Les durées et leurs lettres.
  s += K.corr(K.ro(X(intruse(d)), dy(i, intruse(d)), 71, 'none', K.o(10, '', K.ROUGE)));
  return s + d.map(([e, l], j) => ecrit(K, X(j), dy(i, j) - 3, e) + jeton(K, X(j), dy(i, j) + R + 11, l, 25, { z: 37, w: 700, e: 3.6 })).join(''); }
/** Le public, de dos : des ombres d'animaux. */
function public_(K) { const nb = K.nb, { F, C } = crayon(K, 4), f = '#2d1220', P = [[70, 'lapin'], [205, 'ours'], [345, 'chat'], [490, 'coq'], [635, 'souris'], [775, 'lapin'], [905, 'chat'], [1030, 'ours']], g = '#ececec';
  const T = { lapin: 'M-26 -52C-50 -120 -34 -152 -20 -146C-8 -140 -8 -90 -8 -66H8C10 -100 20 -134 38 -130C52 -122 40 -80 26 -52', ours: 'M-42 -46C-68 -56 -58 -92 -32 -84C-14 -94 14 -94 32 -84C58 -92 68 -56 42 -46', chat: 'M-42 -30C-46 -56 -46 -78 -40 -98L-14 -72H14L40 -98C46 -78 46 -56 42 -30', coq: 'M-36 -40C-40 -62 -30 -78 -18 -80C-30 -104 -8 -112 -2 -94C2 -116 24 -112 18 -92C36 -98 42 -78 26 -72C36 -62 38 -52 36 -40', souris: 'M-32 -46C-76 -60 -62 -110 -30 -104C-8 -100 -6 -78 -10 -68H10C6 -78 8 -100 30 -104C62 -110 76 -60 32 -46' };
  return P.map(([x, q], i) => K.g(x, 1474 + (i % 2) * 8, F(`${T[q]}C62 -20 52 14 34 24C70 34 84 70 86 200H-86C-84 70 -70 34 -34 24C-52 14 -62 -20 ${T[q].slice(1).split('C')[0]}Z`, f, i % 2 ? '#ffffff' : g))).join(''); }

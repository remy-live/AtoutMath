// L'HÉRITAGE DU CHAMEAU — le vieux problème des 17 chameaux (la moitié, le tiers, le neuvième) : un vieux chameau s'ajoute au troupeau, tout tombe juste, et il rentre chez lui. L'histoire est racontée sur trois tapis ; on la rejoue avec 19, puis avec 46 chameaux.
// Le piège du second troupeau : un seul chameau prêté ne suffit pas (47 ne se partage pas), il en faut deux. Et l'on prend chaque part du troupeau AGRANDI, pas de ce qui reste.
// Unicité : verifier() cherche le plus petit prêt qui rend toutes les parts entières, vérifie que la somme des parts redonne le troupeau de départ, puis lit les huit nombres sur le tapis.
import { FR, RIEN, casesA, crayon, etoile, exige, frac, prendre, semis, suite, titre } from '../outils-6-09.mjs';
const HISTOIRE = [17, [2, 3, 9]], TROUPEAUX = [[19, [2, 4, 5]], [46, [2, 3, 8]]];
const TAPIS = [[1, 'C'], [2, 'V'], [3, 'O'], [4, 'A'], [5, 'R'], [6, 'E'], [8, 'S'], [9, 'L'], [10, 'A'], [12, 'I'], [15, 'T'], [16, 'N'], [19, 'U'], [23, 'M'], [24, 'A'], [30, 'P']];
/** Le prêt du sage, puis la part de chacun. */
const partage = ([n, D]) => { let p = 0; while (D.some(d => (n + p) % d)) p++; const parts = D.map(d => prendre([1, d], n + p)); exige(parts.reduce((a, b) => a + b, 0) === n, 'le sage ne récupère pas ses chameaux'); exige(p > 0, 'le sage ne sert à rien'); return [p, ...parts]; };
const NOMBRES = TROUPEAUX.flatMap(partage), lettre = (v) => { const L = TAPIS.filter(t => t[0] === v); exige(L.length === 1, 'la lettre de ' + v); return L[0][1]; };
export default { nom: 'L’héritage du chameau', reponse: 'CARAVANE', dur: 3, maths: ['prendre plusieurs fractions d’un même nombre', 'multiples communs'], mecanisme: 'le chameau prêté, puis repris', monde: 'des yourtes sous les étoiles, tapis suspendus et vieux sage à deux bosses', source: '6e, chapitre 9',
  police: 'josefin-sans', polices: ['almendra'], C: { encre: '#241236', nuit: '#231a56', prune: '#5c2a6e', braise: '#e8763a', creme: '#fdf0d5', rouge: '#b9303c', safran: '#f3b33d', canard: '#247c84', poil: '#d79a5b', corr: '#c4007a' }, NB: { nuit: '#ffffff', prune: '#ffffff', braise: '#ffffff', creme: '#ffffff', rouge: '#dddddd', safran: '#ffffff', canard: '#eeeeee', poil: '#ffffff' },
  consigne: 'À ton tour ! Le vieux chameau prête le moins de chameaux possible pour que chaque part du troupeau agrandi tombe juste. Écris son prêt et les trois parts. Le tapis change tes nombres en lettres : écris-les en bas.', pouce: 'Par quels nombres faut-il pouvoir partager le troupeau ? Ajoute un chameau à la fois.',
  verifier: () => { exige(partage(HISTOIRE).join() === '1,9,6,2', 'l’histoire'); exige(new Set(TAPIS.map(t => t[0])).size === TAPIS.length, 'un nombre deux fois'); return NOMBRES.map(lettre).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'almendra', W = nb ? '#111' : '#fdf0d5', { A, F, Fr, Fq, T, D, C } = crayon(K, 3.6), n1 = K.n1;
    // ── La nuit sur la steppe. ──
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#1b1547'], [.34, '#3a2168'], [.56, '#7c3470'], [.66, '#d9683f'], [.7, '#6d3a4e'], [1, '#3a1d3c']]));
    s += semis(80, 10, 10, 1030, 450, 34, 89).map(([x, y, q]) => K.p(etoile(x, y, 3 + q * 7, 4, .3), nb ? '#cccccc' : q > .8 ? '#f3b33d' : '#fdf0d5', `stroke="none" opacity="${(.35 + q * .5).toFixed(2)}"`)).join('');
    s += A('M-40 900Q160 800 330 850T640 820T900 850T1090 800V1640H-40Z', '#4a2450') + A('M-40 960H1090V1640H-40Z', '#3a1d3c');
    // ── Le titre, le numéro sur la lune. ──
    s += C(K.ro(918, 96, 62, '#fdf0d5', RIEN) + K.ro(894, 76, 9, '#ecd9b0', RIEN) + K.ro(944, 126, 13, '#ecd9b0', RIEN)) + (nb ? K.ro(918, 96, 60, '#fff', K.o(4)) : '') + K.t(918, 98, K.n, 62, { F: G, w: 700, f: E });
    s += titre(K, 66, 100, 'L’héritage du chameau', 74, { F: G, w: 700, a: 'start', f: c('safran'), ombre: '#120c33', be: 3 });
    // ── L'histoire, sur trois tapis pendus à une corde : l'héritage, le prêt, le partage. ──
    s += D('M-40 168Q525 196 1090 168', 5, '#d79a5b');
    const TX = [66, 379, 692], TW = 292; s += TX.map((x, i) => { const y = 186, h = 298, f = [c('rouge'), c('canard'), c('rouge')][i]; let g = suite(24, k => D(`M${n1(x + 6 + k * 12.2)} ${y + h}v13`, 3.4, '#f3b33d')).join('') + Fq(x, y, TW, h, f, 0, '#eeeeee', 4);
      g += C(K.r(x + 4, y + 4, TW - 8, h - 8, K.motif('kilim' + i, 26, 26, `<path d="M13 3L23 13L13 23L3 13Z" fill="#f3b33d"/><path d="M13 9L17 13L13 17L9 13Z" fill="${i === 1 ? '#247c84' : '#b9303c'}"/>`), 0, RIEN));
      g += Fq(x + 13, y + 13, TW - 26, h - 26, c('creme'), 4, '#ffffff', 3.4) + [40, TW - 40].map(u => Fq(x + u - 6, y - 26, 12, 40, '#d79a5b', 4, '#ffffff', 3)).join(''); return g; }).join('');
    const cx = TX.map(x => x + TW / 2), FB = { w: 700 }, FL = { w: 600 };
    s += K.t(cx[0], 221, '3 marmottes héritent', 28, { w: 700, ls: -1.4 }) + K.t(cx[0], 251, 'de 17 chameaux.', 28, FB) + HISTOIRE[1].map((d, i) => K.g(cx[0] + (i - 1) * 82, 310, marmotte(K, i), .7) + frac(K, cx[0] + (i - 1) * 82, 370, 1, d, 29, { w: 700 })).join('') + K.t(cx[0], 422, '8,5 chameaux\u202f?', 28, FL) + K.t(cx[0], 451, 'Impossible\u202f!', 28, FL);
    s += K.t(cx[1], 221, 'Le vieux chameau', 28, FB) + K.t(cx[1], 252, 'se prête à elles.', 28, FB) + K.g(cx[1] + 2, 357, sage(K), .74) + K.t(cx[1], 446, '17 + 1 = 18', 35, FB);
    s += HISTOIRE[1].map((d, i) => K.g(cx[2] + (i - 1) * 82, 256, marmotte(K, i), .74) + K.t(cx[2] + (i - 1) * 82, 310, partage(HISTOIRE)[i + 1], 38, FB)).join('') + K.t(cx[2], 353, '9 + 6 + 2 = 17', 32, FB) + K.t(cx[2], 398, '« Il reste… moi.', 28, FL) + K.t(cx[2], 432, 'Je rentre dormir\u202f! »', 28, FL);
    s += K.consigne(66, 500, 918, 166, { z: 33, w: 600, lh: 1.2, f: W, v: 'center' });
    const haut = s; s = '';
    // ── Les deux yourtes. ──
    const YX = [66, 540], YW = 444; s += TROUPEAUX.map((tr, j) => { const [n, D2] = tr, x = YX[j], P = partage(tr), m = x + YW / 2; let g = F(`M${x} 772C${x + 40} 716 ${m - 90} 680 ${m - 56} 672H${m + 56}C${m + 90} 680 ${x + YW - 40} 716 ${x + YW} 772Z`, j ? c('canard') : c('rouge'), '#ffffff', 4.4) + F(`M${m - 58} 672Q${m} 640 ${m + 58} 672Z`, c('safran'), '#ffffff', 4);
      g += Fq(x + 12, 772, YW - 24, 214, c('creme'), 0, '#ffffff', 4.4) + F(`M${x} 766H${x + YW}V790H${x}Z`, c('safran'), '#ffffff', 3.6) + suite(18, k => F(`M${n1(x + 6 + k * 24.300)} 788l8 -19l8 19Z`, j ? c('canard') : c('rouge'), '#dddddd', 1.8)).join('');
      g += K.t(m, 731, `${n} chameaux`, 40, { w: 700, f: nb ? '#111' : '#fff' });
      g += suite(4, i => { const u = x + 66 + i * 104; return (i ? frac(K, u, 836, 1, D2[i - 1], 33, { w: 700 }) : K.g(u + 2, 840, sage(K), .4)) + K.r(u - 45, 882, 90, 88, '#ffffff', 8, K.o(3.6)) + K.corr(K.t(u, 929, P[i], 50, { w: 700, f: K.ROUGE })); }).join(''); return g; }).join('');
    // ── Le tapis des lettres. ──
    s += suite(22, k => D(`M52 ${1010 + k * 7.200}h-14M998 ${1010 + k * 7.200}h14`, 3, '#f3b33d')).join('') + Fq(50, 1004, 950, 166, c('rouge'), 0, '#ffffff', 4);
    const w = 932 / 8; s += TAPIS.map(([v, l], i) => { const x = 59 + (i % 8) * w, y = 1012 + (i / 8 | 0) * 75; return Fq(x, y, w, 75, (i + (i / 8 | 0)) % 2 ? '#fbe2b0' : c('creme'), 0, '#ffffff', 2.6) + K.t(x + 34, y + 41, v, 36, { w: 600 }) + K.p(`M${n1(x + 87)} ${y + 5}L${n1(x + 109)} ${y + 15}V${y + 60}L${n1(x + 87)} ${y + 70}L${n1(x + 65)} ${y + 60}V${y + 15}Z`, nb ? '#f2f2f2' : '#f3b33d', K.o(2.6)) + K.t(x + 87, y + 41, l, 38, { w: 700 }); }).join('');
    s = haut + K.g(0, 18, s);
    // ── Le brouillon : une peau tendue. ──
    s += Fq(66, 1206, 918, 104, '#fffaf0', 10, '#ffffff', 3.4) + K.t(84, 1230, 'brouillon', 28, { a: 'start', w: 400, f: nb ? '#777' : '#8a6a5a' });
    // ── Les cases : le prêt et les trois parts de chaque yourte, dans le même ordre. ──
    const CX = suite(8, i => 66 + i * 106 + (i > 3 ? 82 : 0)), CY = 1398; s += suite(8, i => { const u = CX[i] + 44, j = i / 4 | 0, k = i % 4; return k ? frac(K, u, 1356, 1, TROUPEAUX[j][1][k - 1], 30, { w: 700, f: W }) : K.g(u, 1358, sage(K), .38); }).join('');
    s += casesA(K, CX.map(x => [x, CY]), { cote: 88, z: 70, dessin: (x, y, k, i) => K.r(x - 5, y - 5, k + 10, k + 10, i < 4 ? c('rouge') : c('canard'), 8, K.o(3.400)) + K.r(x, y, k, k, '#ffffff', 5, K.o(3.4)) });
    s += suite(3, i => K.g(525, 1364 + i * 48, K.p('M-17 16V0H17V16ZM-22 0Q0 -30 22 0Z', i < K.dur ? (nb ? '#111' : c('safran')) : 'none', K.o(3.2, '', nb ? '#111' : c('safran'))))).join('');
    return s + K.pied({ z: 19, w: 600, f: W }); },
  etapes: [`Troupeau de 19. Pour en prendre ${FR(1, 2)}, ${FR(1, 4)} et ${FR(1, 5)}, il faut un multiple de 2, de 4 et de 5. Avec 1 chameau prêté, 20 convient. Parts : 10, 5 et 4, en tout 19.`, `Troupeau de 46. Avec 1 chameau prêté, 47 ne convient pas ; avec 2, 48 convient. Le vieux chameau en prête 2. Parts : ${FR(1, 2)} de 48, c’est 24 ; ${FR(1, 3)}, 16 ; ${FR(1, 8)}, 6. En tout 46 !`, 'Tapis : 1, 10, 5, 4 donnent C, A, R, A ; 2, 24, 16, 6 donnent V, A, N, E. En route, la CARAVANE !'] };
/** Une héritière : une marmotte, (0, 0) au milieu de la tête, 80 de haut. i : bonnet à pompon, fleur sur l'oreille, casquette. */
function marmotte(K, i) { const nb = K.nb, E = K.encre, { F, Fr, D } = crayon(K, 3.6), P = nb ? '#ffffff' : '#c98f57', R = K.c('rouge'), J = nb ? '#ffffff' : '#f3b33d';
  let s = [-1, 1].map(g => Fr(g * 27, -18, 10, P) + Fr(g * 27, -18, 4.5, '#f0c9a0', '#dddddd', 2)).join('') + F('M-32 0C-36 -38 36 -38 32 0C34 30 18 38 0 38C-18 38 -34 30 -32 0Z', P) + F('M-24 18C-24 4 -8 4 0 9C8 4 24 4 24 18C22 32 12 36 0 36C-12 36 -22 32 -24 18Z', nb ? '#ffffff' : '#f8dfba', '#ffffff', 2.8);
  s += K.ro(-13, -5, 5, E, RIEN) + K.ro(13, -5, 5, E, RIEN) + K.ro(-11.4, -7, 1.7, '#ffffff', RIEN) + K.ro(14.6, -7, 1.7, '#ffffff', RIEN) + F('M-6 7Q0 3 6 7Q4 14 0 15Q-4 14 -6 7Z', E, '#111111', 1.6) + F('M-4.500 22H4.500V27Q0 30 -4.500 27Z', '#ffffff', '#ffffff', 2) + D('M0 15V20M-10 20Q-5 27 0 20Q5 27 10 20', 3) + D('M-21 15l-14 -3M-21 20l-14 3M21 15l14 -3M21 20l14 3', 2);
  return s + [() => F('M-29 -20C-28 -54 28 -54 29 -20Z', K.c('canard'), '#ffffff') + F('M-33 -26Q0 -36 33 -26V-14Q0 -24 -33 -14Z', nb ? '#fff' : '#8fc7c4', '#dddddd') + Fr(0, -50, 9, '#ffffff'), () => suite(5, k => { const a = (k * 72 - 90) * Math.PI / 180; return Fr(20 + 9 * Math.cos(a), -31 + 9 * Math.sin(a), 6.5, '#ffffff', '#ffffff', 2.8); }).join('') + Fr(20, -31, 5.5, J, '#dddddd', 2.6), () => F('M-28 -22C-28 -54 28 -54 28 -22Z', R, '#dddddd') + F('M-30 -22H44Q42 -13 24 -14H-30Z', R, '#dddddd') + Fr(0, -46, 4, '#ffffff', '#ffffff', 2.6)][i](); }
/** Le sage : un vieux chameau (deux bosses, donc pas un dromadaire), lunettes, barbe blanche et bonnet de nuit, tourné vers la gauche ; 240 sur 170, (0, 0) au milieu. */
function sage(K) { const nb = K.nb, E = K.encre, { F, Fr, D, T, C } = crayon(K, 4), P = K.c('poil'), Q = nb ? '#ffffff' : '#a9683a';
  let s = T('M18 40L14 80M84 40L90 80', 12, Q, '#dddddd') + D('M106 6Q122 18 118 44', 5) + F('M118 40Q128 52 118 64Q108 52 118 40Z', Q, '#dddddd', 3);
  s += F('M-57 -72C-48 -56 -58 -30 -50 -10C-44 4 -30 2 -20 -8C-12 -20 -16 -60 6 -62C30 -64 26 -22 40 -18C52 -22 48 -62 70 -62C94 -62 94 -20 106 2C114 20 110 40 98 48H-10C-34 46 -54 34 -66 10C-78 -12 -76 -26 -78 -36C-96 -32 -118 -36 -122 -50C-124 -64 -110 -68 -98 -70C-92 -84 -66 -90 -57 -72Z', P);
  s += [[6, 0], [70, 0]].map(([x]) => F(`M${x - 19} -38Q${x - 16} -62 ${x} -62Q${x + 18} -62 ${x + 21} -34L${x + 12} -44L${x + 6} -30L${x} -44L${x - 8} -30L${x - 12} -44Z`, Q, '#dddddd', 3)).join('') + T('M2 44L2 80M100 42L104 80', 13, P);
  s += D('M-62 8L-56 22L-48 16L-42 32L-32 26L-26 40L-14 34M24 20q6 10 2 22M46 14q8 12 4 26M66 22q6 10 2 20', 3) + F('M-60 -80C-58 -98 -46 -102 -40 -94C-38 -82 -46 -72 -54 -70Z', P);
  s += F('M-108 -36C-110 -16 -102 4 -90 16C-88 4 -84 2 -78 8C-76 -8 -74 -18 -72 -26C-76 -36 -92 -40 -108 -36Z', '#ffffff') + D('M-100 -28q0 14 6 24M-88 -28q-2 12 2 22', 2.6) + D('M-118 -44Q-104 -38 -94 -44', 3.4) + D('M-116 -58l5 -2', 4);
  s += K.ro(-100, -64, 9, '#ffffff', K.o(3.4)) + K.ro(-79, -63, 12, '#ffffff', K.o(3.6)) + K.ro(-101, -62, 3.4, E, RIEN) + K.ro(-81, -61, 4.2, E, RIEN) + D('M-67 -65L-52 -72', 3.4) + D('M-90 -80Q-80 -84 -70 -80', 4, '#ffffff', '#111111');
  // Un bonnet de nuit rayé, dont la pointe retombe derrière : il a sommeil, et le dit.
  return s + F('M-93 -80C-94 -106 -70 -114 -50 -106C-26 -98 -24 -74 -30 -56C-36 -70 -42 -80 -54 -78Q-72 -90 -93 -80Z', K.c('canard'), '#ffffff', 3.4) + D('M-74 -106Q-66 -96 -70 -86M-50 -104Q-48 -92 -56 -82M-34 -92Q-38 -82 -44 -78', 3.4, '#fdf0d5', '#999999') + F('M-95 -76Q-74 -92 -52 -76L-54 -68Q-74 -82 -92 -68Z', '#ffffff', '#ffffff', 3.2) + Fr(-29, -52, 7, '#ffffff', '#ffffff', 3); }

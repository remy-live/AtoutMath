// LE CHAPEAU À DOUBLE FOND — six chapeaux, dix lapins. √(9 + 16) et √9 + √16 se ressemblent et ne valent pas la même chose : la barre du radical est une parenthèse. On apparie chaque chapeau au lapin de même valeur.
// Les pièges : les chapeaux vont par paires, et l'erreur de l'un (« la racine d'une somme est la somme des racines ») est la valeur exacte de l'autre : la lettre change de place.
// Unicité : verifier() calcule les calculs ÉCRITS, priorités et radicaux compris, et exige un seul lapin par chapeau. Toutes les suites faites avec une paire inversée, ou plusieurs, ont été passées au dictionnaire : aucun autre mot.
import { RAC, RIEN, calcul, crayon, pastille, pareil, seul, signes, suite, titre } from '../outils-7-06.mjs';
const CHAPEAUX = ['√(9 + 16)', '√9 + √16', '√25 − √9', '√(25 − 9)', '√9 × 4', '√(9 × 4)'];
const LAPINS = [['√64', 'L'], ['√4', 'T'], ['√144', 'A'], ['√9', 'D'], ['√49', 'O'], ['√25', 'P'], ['√100', 'N'], ['√16', 'E'], ['√1', 'S'], ['√36', 'U']];
const lapin = (h) => seul(LAPINS, l => pareil(l[0], h), 'lapins pour ' + h);
export default { nom: 'Le chapeau à double fond', reponse: 'POTEAU', dur: 2, maths: ['racine carrée et priorités : √(a + b) n’est pas √a + √b'], mecanisme: 'apparier deux calculs de même valeur', monde: 'l’affiche d’un spectacle où un lapin en nœud papillon tire un magicien du chapeau', source: '4e, chapitre 6',
  police: 'josefin-sans', polices: ['abril-fatface'], C: { encre: '#14201c', vert: '#117a5b', vert2: '#0c6549', creme: '#fdf2d8', rouge: '#e2393f', or: '#f6c14b', noir: '#1d2a28', peau: '#f3c6a5', rose: '#f6a9a9', corr: '#d0127a' },
  NB: { vert: '#ffffff', vert2: '#ffffff', creme: '#ffffff', rouge: '#cccccc', or: '#ffffff', noir: '#ffffff', peau: '#ffffff', rose: '#dddddd' },
  consigne: 'Quel lapin sort de quel chapeau ? Les deux portent des calculs égaux. Sous chaque numéro de chapeau, écris la lettre du bon lapin.',
  pouce: 'La barre du radical couvre-t-elle toute la somme ? Alors calcule d’abord la somme.',
  verifier: () => CHAPEAUX.map(h => lapin(h)[1]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'abril-fatface', { F, Fr, Fv, Fq, C, D, T: Tb } = crayon(K, 4.4), CL = nb ? '#111' : c('creme'), N = c('noir');
    let s = K.fond(c('vert'));
    // ── Les rayons de l'affiche. ──
    s += C(suite(18, i => { const a = (i * 20) * Math.PI / 180, b = (i * 20 + 10) * Math.PI / 180; return K.p(`M820 330L${820 + 1900 * Math.cos(a)} ${330 + 1900 * Math.sin(a)}L${820 + 1900 * Math.cos(b)} ${330 + 1900 * Math.sin(b)}Z`, c('vert2'), RIEN); }).join(''));
    s += titre(K, 70, 102, 'Le chapeau', 88, { F: T, a: 'start', f: c('or'), bord: E, be: 14, ombre: '#063426', dx: 5, dy: 6 }) + titre(K, 70, 190, 'à double fond', 77, { F: T, a: 'start', f: CL, bord: E, be: 14, ombre: '#063426', dx: 5, dy: 6 });
    s += K.consigne(66, 240, 560, 260, { z: 42, w: 600, lh: 1.17, f: CL, v: 'center' });
    s += tour();
    // ── Six chapeaux, l'ouverture en l'air. ──
    CHAPEAUX.forEach((h, i) => { const x = 214 + (i % 3) * 311, y = 622 + Math.floor(i / 3) * 186; s += chapeau(x, y) + Fq(x - 128, y - 20, 256, 74, c('creme'), 8, '#ffffff', 4.4) + calcul(K, x, y + 20, h, 48, { w: 700, k: .98, dy: .1 }).svg + pastille(K, x - 128, y - 48, i + 1, 28, { f: c('or'), z: 40, w: 700, dy: 4 }) + K.corr(pastille(K, x + 126, y - 44, lapin(h)[1], 30, { f: '#ffffff', t: K.ROUGE, z: 44, w: 700, dy: 4 })); });
    // ── Dix lapins et leurs cartes. ──
    LAPINS.forEach((l, i) => { const x = 158 + (i % 5) * 183.5, y = 1010 + Math.floor(i / 5) * 184; s += K.g(x, y, tete(i)) + Fq(x - 84, y + 30, 168, 68, '#ffffff', 10, '#ffffff', 4.4) + calcul(K, x - 27, y + 66, l[0], 43, { w: 700, k: 1, dy: .1 }).svg + K.t(x + 57, y + 68, l[1], 48, { F: T, f: nb ? '#111' : '#b8232c' }) + K.p(`M${x + 29} ${y + 38}V${y + 92}`, 'none', K.o(4, 'stroke-dasharray="0.5 9"')) + (CHAPEAUX.some(h => lapin(h) === l) ? K.corr(K.p(`M${x - 84} ${y + 30}h168v68h-168Z`, 'none', K.o(7, '', K.ROUGE))) : ''); });
    // ── La table. ──
    s += K.p('M-30 1312H1090V1620H-30Z', nb ? '#ffffff' : c('rouge'), K.o(5)) + C(suite(15, i => K.p(`M${-30 + i * 80} 1312q40 34 80 0`, c('or'), K.o(3.4))).join(''));
    s += K.cases(1378, { cote: 100, jeu: 52, x: 538, z: 74, dessin: (x, y, k, i) => K.r(x, y, k, k, '#fff', 8, K.o(5)) + pastille(K, x - 4, y + 2, i + 1, 25, { f: c('or'), z: 36, w: 700, dy: 4 }) });
    return s + K.pied({ z: 21, w: 600, f: nb ? '#111' : '#ffffff' });
    /** Un haut-de-forme retourné : son bord en haut, son ruban caché par l'étiquette. */
    function chapeau(x, y) { return C(K.ov(x + 6, y + 80, 104, 12, '#063426', `${RIEN} opacity=".5"`)) + F(`M${x - 96} ${y - 50}L${x - 84} ${y + 78}Q${x} ${y + 92} ${x + 84} ${y + 78}L${x + 96} ${y - 50}Z`, N, '#ffffff', 4.6) + Fv(x, y - 52, 124, 20, N, '#ffffff', 4.6) + Fv(x, y - 54, 90, 11, nb ? '#999999' : '#050908', '#aaaaaa', 3.4); }
    /** Une tête de lapin, centrée ; dix humeurs, aucune ne dit la réponse. */
    function tete(i) { const P = nb ? '#ffffff' : ['#fffdf6', '#e8c9a0', '#d9d9de'][(i * 2 + (i > 4 ? 1 : 0)) % 3], pli = [0, 2, 1, 0, 2, 1, 0, 2, 0, 1][i]; let g = '';
      g += [-1, 1].map(k => pli === 2 && k === 1 ? F('M8 -28C16 -60 34 -68 52 -52C56 -40 40 -38 26 -18Z', P) : pli === 1 && k === -1 ? F('M-8 -28C-16 -60 -34 -68 -52 -52C-56 -40 -40 -38 -26 -18Z', P) : F(`M${k * 5} -26C${k * 2} -76 ${k * 34} -84 ${k * 32} -52C${k * 31} -38 ${k * 28} -28 ${k * 25} -20Z`, P) + K.p(`M${k * 13} -32C${k * 12} -58 ${k * 26} -66 ${k * 25} -50C${k * 24} -42 ${k * 22} -34 ${k * 20} -28Z`, c('rose'), RIEN)).join('');
      g += F('M-38 2C-38 -36 38 -36 38 2C40 38 22 46 0 46S-40 38 -38 2Z', P); const o = i % 4;
      g += [-1, 1].map(k => o === 1 ? D(`M${k * 15 - 7} -2q7 -8 14 0`, 4) : K.ro(k * 15, -2, 6.4, E, RIEN) + K.ro(k * 15 + 2, -4, 2.2, '#ffffff', RIEN) + (o === 3 ? D(`M${k * 15 - 8} ${-14 + k * 3}h16`, 4) : '')).join('') + F('M-7 10Q0 6 7 10Q4 18 0 18T-7 10Z', '#ef7f8e', '#777777', 3) + D('M0 18v5', 3) + F('M-6 22h12v11h-12Z', '#ffffff', '#ffffff', 2.8);
      return g + D('M-22 14l-20 -3M-22 19l-20 5M22 14l20 -3M22 19l20 5', 2.6); }
    /** Le tour : un grand lapin en nœud papillon tire un petit magicien du chapeau. */
    function tour() { let g = C(K.ro(820, 292, 210, '#1b9a72', `${RIEN} opacity=".7"`)); const L = nb ? '#ffffff' : '#fffdf6';
      // Le lapin, debout derrière la table.
      g += F('M742 486C720 420 736 372 780 356H850C892 372 906 420 888 486Z', N, '#cccccc', 5) + F('M790 356L815 420L842 356L836 486H794Z', '#ffffff') + F('M815 372L786 356V392ZM815 372L844 356V392Z', c('rouge')) + Fr(815, 373, 7, c('rouge'));
      g += [-1, 1].map(k => F(`M${815 + k * 12} 230C${815 + k * 6} 124 ${815 + k * 66} 76 ${815 + k * 68} 134C${815 + k * 68} 182 ${815 + k * 62} 210 ${815 + k * 52} 240Z`, L, '#ffffff', 5) + K.p(`M${815 + k * 27} 214C${815 + k * 23} 150 ${815 + k * 53} 114 ${815 + k * 54} 144C${815 + k * 54} 176 ${815 + k * 49} 198 ${815 + k * 44} 218Z`, c('rose'), RIEN)).join('');
      g += F('M738 286C738 206 892 206 892 286C896 348 860 364 815 364S734 348 738 286Z', L, '#ffffff', 5) + [-1, 1].map(k => K.ro(815 + k * 32, 274, 14, '#ffffff', K.o(3.6)) + K.ro(815 + k * 32 + 7, 277, 7.4, E, RIEN) + D(`M${815 + k * 32 - 14} ${250 + k * 3}q14 -10 28 0`, 4.4)).join('') + F('M801 298Q815 290 829 298Q824 312 815 312T801 298Z', '#ef7f8e', '#777777', 3.6) + D('M815 312v8M793 322Q815 338 837 322M770 304l-44 -8M770 314l-44 10M860 304l44 -8M860 314l40 10', 3.4) + F('M804 327h22v18q-11 5 -22 0Z', '#ffffff', '#ffffff', 3.4) + D('M815 328v18', 2.8);
      // Le chapeau sur le guéridon, le petit magicien pris par le col.
      g += F('M876 470L888 536Q936 546 984 536L996 470Z', N, '#ffffff', 5) + Fv(936, 468, 84, 17, N, '#ffffff', 5) + Fv(936, 466, 62, 10, nb ? '#999999' : '#050908', '#aaaaaa', 3.4);
      g += F('M908 468C902 420 906 384 924 372H950C968 384 970 420 964 468Q936 478 908 468Z', nb ? '#ffffff' : '#7a2f8f', '#eeeeee') + F('M926 372L937 408L948 372Z', '#ffffff') + Tb('M912 392C890 404 884 424 890 446', 13, nb ? '#ffffff' : '#7a2f8f', '#eeeeee', 4) + Tb('M962 392C984 402 992 384 996 362', 13, nb ? '#ffffff' : '#7a2f8f', '#eeeeee', 4) + Fr(890, 450, 9, c('peau'), '#ffffff', 3.4) + Fr(997, 354, 9, c('peau'), '#ffffff', 3.4);
      g += F('M906 330C906 296 966 296 966 330C968 362 954 378 936 378S904 362 906 330Z', c('peau')) + F('M905 326C898 292 926 284 940 292C958 282 976 300 967 328C962 312 950 308 936 310S910 314 905 326Z', E, '#bbbbbb', 3.6) + [-1, 1].map(k => K.ro(936 + k * 12, 332, 8, '#ffffff', K.o(3)) + K.ro(936 + k * 12 - 2, 329, 3.4, E, RIEN)).join('') + D('M936 352C926 344 916 350 908 342M936 352C946 344 956 350 964 342', 5) + K.ov(936, 364, 6, 7, nb ? '#777777' : '#8c1d3c', K.o(3));
      // La patte gantée qui tient le col.
      g += Tb('M868 400C880 420 890 416 900 408', 26, N, '#cccccc', 4.6) + K.g(-12, 32, F('M906 368C900 352 920 346 930 356C940 352 944 366 936 374C940 386 922 394 912 386C902 388 900 374 906 368Z', '#ffffff') + D('M920 366l12 2M918 376l14 0', 3));
      g += signes(K, 706, 78, 44, (p) => K.p('M0 -20L5 -5L20 0L5 5L0 20L-5 5L-20 0L-5 -5Z', p ? (nb ? '#111' : c('or')) : 'none', K.o(3.4, '', nb ? '#111' : c('or')))) + K.g(944, 84, F('M-40 -28H40V28H-40Z', c('creme')) + K.t(0, 5, K.n, 46, { F: T }), 1, 6);
      return g; } },
  etapes: [`La barre du radical fait comme une parenthèse. 1 : ${RAC('9 + 16')} = ${RAC(25)} (P). 2 : 3 + 4 = 7 et ${RAC(49)} = 7 (O). 3 : 5 − 3 = 2 et ${RAC(4)} = 2 (T). 4 : ${RAC('25 − 9')} = ${RAC(16)} (E). 5 : 3 × 4 = 12 et ${RAC(144)} = 12 (A). 6 : ${RAC('9 × 4')} = ${RAC(36)} (U).`, 'La racine d’une somme n’est pas la somme des racines : 5 n’est pas 7 ! Le mot est POTEAU.'] };

// LA FACTURE MOUILLÉE — l'addition posée d'un banquet ; la pluie a effacé un chiffre dans chaque colonne. On remonte de droite à gauche, retenues comprises, et l'ardoise change chaque chiffre en lettre.
// Les pièges : oublier la retenue (4 + 9 + 8 + 1 = 22, donc 9 et pas 0 ; 4 + 6 + 8 + 2 = 20, donc 4 et pas 6), ou la compter de travers (un de trop, un de moins).
// Unicité : verifier() essaie les cent mille façons de remplir les cinq taches DESSINÉES : une seule rend l'addition juste. Avec les retenues oubliées, l'ardoise n'écrit aucun autre mot (dictionnaire).
import { arc, boucle, cent, crayon, dit, doux, enseigne, exige, oval, prix, RIEN, semis, suite } from '../outils-6-04.mjs';
const LIGNES = ['1?7,4?', '?65,?5', '289,87', '70?,28']; // trois montants, puis le total ; ? : un chiffre effacé
const ARDOISE = 'FNCRATEMOP'; // la lettre de 0, 1, 2 … 9
const COL = [0, 1, 2, 4, 5]; // la place des cinq colonnes dans « 147,46 »
/** Toutes les façons de remplir les taches : on rend les chiffres, colonne par colonne. */
const solutions = () => { const T = LIGNES.flatMap((l, i) => [...l].flatMap((c, j) => c === '?' ? [[i, j]] : [])); exige(COL.every(j => T.filter(t => t[1] === j).length === 1) && T.length === 5, 'un chiffre par colonne'); const R = [];
  for (let n = 0; n < 1e5; n++) { const d = String(n).padStart(5, '0'), L = LIGNES.map(l => [...l]); T.forEach(([i, j], k) => { L[i][j] = d[k]; }); if (L.some(l => l[0] === '0')) continue; const v = L.map(l => cent(l.join(''), { zero: true })); if (v[0] + v[1] + v[2] === v[3]) R.push(COL.map(j => +L[T.find(t => t[1] === j)[0]][j])); } return R; };
export default { nom: 'La facture mouillée', reponse: 'CARPE', dur: 2, maths: ['poser une addition de décimaux, avec retenues'], mecanisme: 'des chiffres effacés dans une addition', monde: 'la terrasse d’un bistrot sous l’orage, un héron garçon de café', source: '6e, chapitre 4',
  police: 'jost', polices: ['limelight', 'special-elite', 'gochi-hand'], C: { encre: '#1a2233', nuit: '#2c4a63', store: '#a3293b', creme: '#fff6e2', heron: '#a9bfce', or: '#f3b544', eau: '#cfe4f1', ardoise: '#263238', corr: '#d1146a' }, NB: { nuit: '#ffffff', store: '#d6d6d6', creme: '#ffffff', heron: '#e6e6e6', or: '#ffffff', eau: '#ffffff', ardoise: '#ffffff' },
  consigne: 'La pluie a effacé un chiffre par colonne. Retrouve-les tous, sans oublier les retenues, puis écris leurs lettres.', pouce: 'Commence par la colonne de droite : 5 + 7 = 12. Combien manque-t-il pour finir par 8 ?',
  verifier: () => { const S = solutions(); exige(S.length === 1 && new Set(ARDOISE).size === 10, S.length + ' façons de sécher la facture'); return S[0].map(d => ARDOISE[d]).join(''); },
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, o = K.o, q = crayon(K, 3.6), { F, Fr, Fv, Fq, D, S, O, A } = q, L = 'limelight', TY = 'special-elite', SOL = solutions()[0];
    // ── La nuit d'orage, la vitrine éclairée, la pluie. ──
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#1d3247'], [.6, '#3a6079'], [1, '#53798d']]));
    s += S(K.ro(900, 420, 430, K.degrade('lampe', [[0, '#ffd98a', .75], [.5, '#f3b544', .25], [1, '#f3b544', 0]], 'rond'), RIEN) + semis(K, 74, -20, 100, 1090, 1040, 62, 35).map(([x, y, k]) => K.p(`M${K.n1(x)} ${K.n1(y)}l${K.n1(-8 - k * 7)} ${K.n1(30 + k * 26)}`, 'none', o(3.4, `opacity="${K.n1(.3 + k * .3)}"`, '#bfe0f0'))).join(''));
    // ── Le store rayé, ses festons, l'eau qui goutte. ──
    const rayes = suite(14, i => { const x = -35 + i * 80; return F(`M${x} -40H${x + 80}V62A40 34 0 0 1 ${x} 62Z`, i % 2 ? '#fff6e2' : '#a3293b', i % 2 ? '#ffffff' : '#d6d6d6', 3.8); }).join('');
    s += rayes + S(K.r(-40, -40, 1130, 66, '#1a2233', 0, `${RIEN} opacity=".18"`));
    // ── Le trottoir. ──
    s += A('M-40 1196H1090V1620H-40Z', '#8c9aa3', '#ffffff') + S(K.p('M-40 1196H1090V1210H-40Z', '#b3bfc6', RIEN) + K.p(oval(870, 1216, 190, 15) + oval(300, 1470, 380, 22) + oval(930, 1478, 160, 14), '#b9d6e4', RIEN) + K.p(oval(860, 1215, 90, 6) + oval(250, 1468, 120, 7), '#e4f3fa', RIEN));
    // ── Le garçon : un héron, droit sous l'averse, le plateau plein de pluie. ──
    s += K.g(866, 1204, heron(K, q));
    // ── Le titre sur le mur, la consigne. ──
    s += enseigne(K, 66, 158, 'La facture', 100, { F: L, a: 'start', f: '#fff6e2', ombre: '#14202e', dx: 5, dy: 6 }) + enseigne(K, 66, 254, 'mouillée', 112, { F: L, a: 'start', f: '#f7c566', ombre: '#14202e', dx: 5, dy: 6 });
    s += K.consigne(66, 312, 604, 206, { z: 43, w: 600, lh: 1.16, f: nb ? '#111' : '#ffffff' });
    // ── La facture : un long ticket, son en-tête, l'addition posée, et la place des lettres sous chaque colonne. ──
    const X = [194, 302, 410, 552, 660], VX = 480, Y = [648, 756, 864, 990], T0 = 536, T1 = 1236;
    s += S(K.p(`M64 ${T0 + 12}H738V${T1 + 8}H64Z`, '#0f1a26', `${RIEN} opacity=".35"`)) + F(`M58 ${T0}` + suite(24, i => `l14 ${i % 2 ? 10 : -10}l14 ${i % 2 ? -10 : 10}`).join('') + `V${T1}` + suite(24, i => `l-14 ${i % 2 ? 10 : -10}l-14 ${i % 2 ? -10 : 10}`).join('') + 'Z', '#fffdf6', '#ffffff', 4);
    s += S(K.p(oval(150, 1196, 70, 26), '#e6f0f5', RIEN)) + K.p(`M84 ${Y[2] + 62}H708`, 'none', o(6)) + K.t(98, 760, '+', 76, { F: TY }) + K.t(98, 868, '+', 76, { F: TY });
    const tache = (x, y, i) => { const g = K.alea(i + 3), P = suite(11, k => { const a = k * 2 * Math.PI / 11, r = g(.88, 1.08); return [x + 47 * r * Math.cos(a), y + 47 * r * Math.sin(a)]; }); return K.p(boucle(P), nb ? '#fff' : '#cfe4f1', o(4)) + S(K.p(`M${x - 34} ${y - 14}q6 -18 22 -21`, 'none', o(5, '', '#ffffff'))); };
    LIGNES.forEach((l, i) => { s += K.t(VX, Y[i] + 2, ',', 92, { F: TY }) + COL.map((j, k) => l[j] === '?' ? tache(X[k], Y[i], i * 5 + k) + K.corr(K.t(X[k], Y[i] + 6, SOL[k], 90, { F: TY, f: K.ROUGE })) : K.t(X[k], Y[i] + 6, l[j], 90, { F: TY })).join(''); });
    // Les retenues, seulement dans la solution.
    { const v = LIGNES.map((l, i) => [...l].map((ch, j) => ch === '?' ? SOL[COL.indexOf(j)] : ch).join('')); let r = 0; for (let k = 4; k > 0; k--) { r = Math.floor((r + v.slice(0, 3).reduce((a, n) => a + +n[COL[k]], 0)) / 10); s += K.corr(K.t(X[k - 1], 574, `+${r}`, 42, { F: 'jost', w: 700, f: K.ROUGE })); } }
    // ── L'ardoise du jour : un chiffre, une lettre. ──
    s += Fq(56, 1258, 938, 154, '#a9713a', 12, '#ffffff', 4.4) + Fq(70, 1272, 910, 126, '#263238', 5, '#ffffff', 3.4);
    s += [...ARDOISE].map((l, d) => { const x = 115.5 + d * 91; return K.t(x, 1302, d, 46, { w: 600, f: nb ? '#111' : '#f7c566' }) + K.t(x, 1364, l, 54, { F: 'jost', w: 700, f: nb ? '#111' : '#ffffff' }) + (d ? K.p(`M${x - 45.5} 1282V1388`, 'none', o(2.6, '', nb ? '#999' : '#5b6f78')) : '') + (SOL.includes(d) ? K.corr(K.r(x - 41, 1276, 82, 118, 'none', 10, o(7, '', nb ? '#555' : '#ff5fa2'))) : ''); }).join('') + K.p('M78 1333H972', 'none', o(2.6, '', nb ? '#999' : '#5b6f78'));
    // ── Le numéro dans une soucoupe ; la difficulté en gouttes. ──
    s += Fv(120, 1458, 62, 32, '#fff6e2', '#ffffff', 4) + Fv(120, 1456, 44, 21, '#ffffff', '#ffffff', 2.6) + K.t(120, 1457, K.n, 42, { w: 700 }) + K.points(220, 1458, { pas: 44, signe: (x, y, p) => K.p(`M${x} ${y - 22}C${x + 8} ${y - 9} ${x + 15} ${y - 2} ${x + 15} ${y + 7}A15 15 0 0 1 ${x - 15} ${y + 7}C${x - 15} ${y - 2} ${x - 8} ${y - 9} ${x} ${y - 22}Z`, p ? (nb ? '#111' : '#2c4a63') : '#ffffff', o(3)) });
    const CX = X.map(x => [x - 50, 1092]);
    s += `<g class="cases">${[...K.P.reponse].map((l, i) => K.r(CX[i][0], CX[i][1], 100, 100, '#ffffff', 10, o(4.6)) + K.corr(K.t(X[i], CX[i][1] + 52, l, 74, { w: 700, f: K.ROUGE }))).join('')}</g>`;
    return s + S(K.p('M-40 1500H1090V1620H-40Z', '#263238', RIEN)) + K.pied({ z: 20, f: nb ? '#111' : '#ffffff', w: 500 }); },
  etapes: ['Centièmes : 5 + 7 = 12, il faut finir par 8, donc 6 ; 12 + 6 = 18, on retient 1.', 'Dixièmes : 4 + 8 + 1 = 13, il faut finir par 2, donc 9 ; on retient 2.', 'Unités : 7 + 5 + 9 + 2 = 23, on écrit 3 et on retient 2.', 'Dizaines : 6 + 8 + 2 = 16, il faut finir par 0, donc 4 ; on retient 2.', 'Centaines : 1 + 2 + 2 = 5, il faut 7, donc 2.', '147,46 + 265,95 + 289,87 = 703,28. L’ardoise change 2, 4, 3, 9, 6 en CARPE.'] };
/** Le héron garçon de café, de face un peu tourné vers la gauche. (0, 0) : entre ses pattes ; haut de 990. */
function heron(K, { F, Fr, Fv, D, S, O, T, oeil }) { const nb = K.nb, o = K.o, H = '#a9bfce', H2 = '#dbe7ee', N = '#1f2a3a';
  let s = D('M-26 -4V-250M30 -4V-250', 15, K.encre) + D('M-26 -4V-250M30 -4V-250', 8, '#d9a53f', '#ffffff') + [-26, 30].map(x => D(`M${x} -6L${x - 40} 0M${x} -6L${x + 34} 2M${x} -6L${x - 8} 8`, 12, K.encre) + D(`M${x} -6L${x - 40} 0M${x} -6L${x + 34} 2M${x} -6L${x - 8} 8`, 5.6, '#d9a53f', '#ffffff')).join('') + Fr(-26, -130, 10, '#d9a53f') + Fr(30, -130, 10, '#d9a53f');
  // Le cou en S, puis le corps ; la queue dépasse.
  s += F('M70 -300C96 -260 112 -230 120 -196C96 -206 70 -226 44 -262Z', '#7f98aa', '#cccccc');
  const cou = 'M-4 -560C-14 -640 56 -690 40 -770C30 -826 -30 -830 -34 -884'; s += K.p(cou, 'none', o(56)) + K.p(cou, 'none', o(48, '', nb ? '#fff' : H2)) + S(K.p('M10 -580C4 -640 70 -690 56 -770C48 -816 -8 -834 -18 -874', 'none', o(12, '', H)));
  s += F('M-88 -470C-92 -560 -40 -596 4 -596C52 -596 92 -556 92 -470C92 -380 70 -290 4 -290C-60 -290 -84 -380 -88 -470Z', H, '#ffffff', 4);
  // Le gilet noir, la chemise, le nœud papillon, le long tablier.
  s += F('M-34 -590L6 -470L46 -590Q6 -604 -34 -590Z', '#ffffff') + F('M-34 -590C-76 -572 -92 -530 -88 -458C-84 -400 -70 -380 -40 -376L6 -400L52 -376C80 -380 90 -410 92 -466C92 -534 76 -574 46 -590L6 -470Z', N, '#8a8a8a', 3.8) + [-440, -414].map(y => K.ro(6, y, 5, nb ? '#fff' : '#f3b544', o(2.4))).join('') + F('M6 -590L-28 -610V-566ZM6 -590L40 -610V-566Z', '#a3293b', '#ffffff') + Fr(6, -589, 9, '#a3293b', '#ffffff');
  s += F('M-78 -392Q6 -350 88 -392C96 -330 92 -262 84 -214Q6 -190 -70 -214C-80 -262 -86 -330 -78 -392Z', '#ffffff', '#ffffff', 4) + D('M-78 -392Q6 -350 88 -392', 9, N) + D('M-40 -344Q-34 -280 -38 -216M44 -340Q40 -280 44 -214', 3, '#cbd8e0', '#aaa');
  // La tête : la calotte blanche, la plume noire, le bec d'or qui dégouline.
  s += F('M6 -930C50 -934 96 -910 124 -872C90 -888 56 -894 20 -888Z', N, '#555555') + F('M-90 -884C-90 -920 -56 -942 -18 -938C18 -934 30 -908 22 -878C14 -850 -20 -838 -50 -846C-74 -850 -90 -862 -90 -884Z', H2, '#ffffff', 4) + F('M-66 -922C-40 -950 4 -944 24 -914C36 -904 44 -902 52 -900C26 -886 0 -896 -22 -906C-38 -912 -50 -916 -66 -922Z', N, '#555555', 3.4) + F('M-84 -906L-178 -858Q-130 -854 -72 -860Z', '#f3b544', '#ffffff', 4) + D('M-168 -859Q-124 -870 -90 -880', 3.4, K.encre) + oeil(-46, -888, 15, -.6, .5) + K.p('M-64 -898Q-46 -912 -28 -900', 'none', o(4));
  s += F('M-168 -844c6 10 10 14 10 21a10 10 0 0 1 -20 0c0 -7 4 -11 10 -21Z', '#cfe4f1');
  // L'aile gauche tend la facture ; l'aile droite porte le plateau, et la tasse déborde de pluie.
  s += F('M-72 -540C-120 -520 -148 -560 -168 -600L-190 -590C-184 -540 -160 -470 -84 -440Z', '#8aa3b5', '#e6e6e6', 4) + F('M76 -548C120 -540 128 -590 122 -634L146 -636C160 -570 150 -480 84 -452Z', '#8aa3b5', '#e6e6e6', 4);
  s += F('M50 -640H172Q166 -626 150 -626H72Q56 -626 50 -640Z', '#dfe6ea', '#ffffff', 3.8) + F('M84 -684H140Q140 -646 126 -642H98Q84 -646 84 -684Z', '#ffffff', '#ffffff', 3.8) + D('M140 -676q18 2 14 16t-20 10', 5, K.encre) + F('M80 -686Q112 -700 144 -686Q112 -676 80 -686Z', '#cfe4f1', '#ffffff', 3.4) + D('M82 -680Q76 -666 78 -652M146 -678Q168 -664 166 -646', 4, '#cfe4f1', '#777');
  return s; }

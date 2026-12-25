// LES VANNES — suivre un tuyau qui en croise d'autres, et multiplier à chaque vanne : la règle des signes, trois facteurs à la fois.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, g, suite, hasard, rouge } = K;
const CX = [138, 386, 634, 882], TUY = [{ d: 3, v: [-3, -6], c: D.CUIVRE }, { d: -2, v: [-4, -4], c: D.LAITON }, { d: -7, v: [-1, 3], c: '#8fb0b6' }, { d: 5, v: [-5, 2], c: '#3f9a86' }];
const COL = [[0, 1, 2, 3], [1, 0, 0, 1], [2, 3, 3, 2], [3, 2, 1, 0]]; // la colonne de chaque tuyau : au départ, à la première vanne, à la seconde, à l'arrivée
const TABLE = [[-54, 'D'], [-50, 'R'], [-32, 'P'], [-25, 'U'], [-21, 'E'], [-5, 'N'], [2, 'T'], [8, 'S'], [21, 'A'], [32, 'I'], [50, 'L'], [54, 'X']]; // les opposés, des sommes (qui additionne), et -25 ou 8 (qui s'arrête à la première vanne)
const s1 = (v) => String(v).replace('-', '−'), par = (v) => v < 0 ? `(${s1(v)})` : s1(v), prod = (q) => q.d * q.v[0] * q.v[1], Y0 = 268, Y1 = 462, Y2 = 742, Y3 = 944;
export default { n: 2, cle: 'p02', nom: 'Les vannes', reponse: 'X PAR', teinte: '#24807a', dur: 2, niveau: '4', geste: 'suivre', materiel: 'un crayon',
  maths: ['produits de relatifs', 'règle des signes'],
  phrase: 'Pars de chaque numéro, suis son tuyau et multiplie à chaque vanne. Le nombre qui arrive dans le bocal donne sa lettre.',
  verifier() { // on repart des colonnes dessinées : la vanne lue est celle qui se trouve là où passe le tuyau
    const pose = (e) => { const V = []; TUY.forEach((q, i) => { const c = COL[i][e + 1]; if (V[c] !== undefined) throw Error('deux vannes au même endroit'); V[c] = q.v[e]; }); return V; }, A = pose(0), Z = pose(1), l = TUY.map((q, i) => { const n = q.d * A[COL[i][1]] * Z[COL[i][2]], k = TABLE.filter(z => z[0] === n); if (k.length !== 1) throw Error('résultat absent : ' + n); return k[0][1]; }).join(''); if (new Set(COL.map(c => c[3])).size < 4) throw Error('deux tuyaux dans un bocal'); TUY.forEach((q, i) => A.forEach((a, m) => Z.forEach((z, n) => { if ((m !== COL[i][1] || n !== COL[i][2]) && TABLE.some(k => k[0] === q.d * a * z)) throw Error(`tuyau ${i + 1} mal suivi, et pourtant dans le tableau : ${q.d * a * z}`); }))); return l[0] + ' ' + l.slice(1); },
  dessin() { const B = K.billet(this), P = K.planche(this, { hm: 50, cote: 84, gap: 22, marque: (i, x, y) => D.pastille(x, y, i + 1, 21, this.teinte) }), r = hasard(3); let T = '';
    // la cloison peinte en vert d'eau, ses membrures, et la grande machine derrière
    let F = D.DEFS; const [Dm, um] = K.lin([[0, '#d9efe6'], [.6, '#b5dacf'], [1, '#93c3b8']]); F += Dm + rr(0, 0, 1050, 1485, 0, um) + K.texture(K.TOUT, 'patine', .1) + suite(6, i => rr(-6 + i * 210, 0, 12, 1010, 0, '#8fbdb2') + li(-6 + i * 210, 0, -6 + i * 210, 1010.1, '#eafaf4', 2.4) + D.rivets(-14 + i * 210, 150, -14 + i * 210.1, 1000, 38, 3, '#a9d2c7') + D.rivets(14 + i * 210, 150, 14 + i * 210.1, 1000, 38, 3, '#a9d2c7')).join('');
    F += `<g opacity=".5">` + D.engrenage(270, 640, 150, 26, '#8fc0b4', 4) + D.engrenage(776, 560, 118, 20, '#8fc0b4', 9) + D.engrenage(905, 712, 74, 13, '#8fc0b4', 2) + D.engrenage(118, 520, 66, 12, '#8fc0b4', 12) + '</g>';
    F += D.lampe(262, 232, .95, { h: 150 }) + D.lampe(758, 232, .95, { h: 150 });
    // le plancher et la chaudière
    F += D.caillebotis(0, 1000, 1050, 490, '#b4d3cb') + rr(0, 992, 1050, 14, 0, '#5f8f85') + rr(0, 992, 1050, 4, 0, '#eafaf4');
    // les tuyaux : un croisement par bande, deux tuyaux voisins à la fois
    const bande = (xa, ya, xb, yb) => { if (xa === xb) { const e = (xa < 500 ? -1 : 1) * 62, h = yb - ya; return `C${xa} ${ya + h * .22} ${xa + e} ${ya + h * .2} ${xa + e} ${ya + h * .5}C${xa + e} ${ya + h * .8} ${xa} ${ya + h * .78} ${xa} ${yb}`; } const m = (ya + yb) / 2, q = (yb - ya) * .3; return `C${xa} ${ya + q} ${xa + (xb - xa) * .18} ${ya + q} ${(xa + xb) / 2} ${m}C${xb - (xb - xa) * .18} ${yb - q} ${xb} ${yb - q} ${xb} ${yb}`; };
    const trace = (i) => { const X = COL[i].map(c => CX[c]); return `M${X[0]} 190V${Y0 + 8}` + bande(X[0], Y0 + 8, X[1], Y1 - 38) + `V${Y1 + 38}` + bande(X[1], Y1 + 38, X[2], Y2 - 38) + `V${Y2 + 38}` + bande(X[2], Y2 + 38, X[3], Y3 - 6) + `V${Y3 + 16}`; };
    F += [0, 3, 1, 2].map(i => D.tuyau(trace(i), 27, TUY[i].c)).join('') + D.fut(-30, 146, 1110, 54, D.CUIVRE, { couche: 1, r: 20, b: [.06, .2, .285, .425, .5, .575, .715, .8, .94] });
    CX.forEach((x, c) => { F += D.bocal(x, 1078, 158, 128, .42 + .1 * (c % 3)) + D.bride(x, Y3 + 6, 28, 90); });
    TUY.forEach((q, i) => { const x = CX[i]; F += D.bride(x, 212, 28, 90) + D.cadran(x, 268, 46, .5, { aiguille: false, n: 30, g1: .84, g2: .9, verre: .3 }); const e = D.pastille(x - 52, 236, i + 1, 21, this.teinte); F += e.fond; T += e.trait + t(x, 268, s1(q.d), 38, K.ENC, 800); });
    TUY.forEach((q, i) => [Y1, Y2].forEach((y, e) => { const x = CX[COL[i][e + 1]]; F += D.bride(x, y - 44, 28, 90) + D.bride(x, y + 44, 28, 90) + K.f('ombrePC', li(x - 24, y - 20, x + 24, y + 20, '#7d8f94', 30) + li(x - 24, y - 21, x + 24, y + 18, '#c5d3d6', 18)) + D.volant(x, y, 37, ['#c8402f', '#2f7fb0', '#d99a24', '#8a4fa0'][(i + e) % 4], 14 + i * 21) + D.plaque(x + 97, y, 104, 54, { e: 4, vis: false, r: 10 }); T += t(x + 97, y, '× ' + par(q.v[e]), 27, K.ENC, 800); }));
    // le bocal où l'on écrit le résultat
    TUY.forEach((q, i) => { const x = CX[COL[i][3]]; T += K.vide(x, 1026, 104, 56, s1(prod(q)), 32) + rouge(ro(x - 58, 994, 17, K.ROUGE, '#fff', 2.4) + t(x - 58, 994, i + 1, 20, '#fff', 800)); });
    F += D.vapeur(60, 940, 70, 40, 9, 4, .7) + D.vapeur(1000, 930, 60, 40, 9, 7, .7);
    // le tableau des résultats
    F += D.tole(22, 1102, 1006, 178, D.LAITON, { t: .3, m: 10, pas: 45 }); TABLE.forEach(([v, L], j) => { const x = 109 + (j % 6) * 166.4, y = 1150 + Math.floor(j / 6) * 80; F += D.plaque(x, y, 154, 66, { e: 5, vis: false }) + ro(x + 44, y, 21, '#fff', D.ombre(D.LAITON, .5), 2); T += t(x - 26, y, s1(v), 32, K.ENC, 800) + t(x + 44, y, L, 27, this.teinte, 800); });
    T += rouge(TUY.map((q, i) => { const j = TABLE.findIndex(z => z[0] === prod(q)), x = 109 + (j % 6) * 166.4, y = 1150 + Math.floor(j / 6) * 80; return rr(x - 77, y - 33, 154, 66, 12, 'none', K.ROUGE, 5); }).join(''));
    F += K.f('ombreC', K.ico('wrench', 62, 1395, 96, { a: 20, ombre: false })) + K.f('ombreC', K.ico('oil-drum', 985, 1390, 100, { ombre: false }));
    return { fond: D.chaud(F) + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Les numéros des tuyaux donnent l\'ordre des cases.', 'Le tableau porte aussi les opposés (l\'erreur de signe) et des sommes (l\'erreur d\'opération).', 'Qui change de tuyau à un croisement tombe sur un nombre absent du tableau.'],
  solution: TUY.map((q, i) => `${i + 1} : ${s1(q.d)} × ${par(q.v[0])} × ${par(q.v[1])} = ${s1(prod(q))}, ${TABLE.find(z => z[0] === prod(q))[1]}`).join(' ; ') + '.',
  pouces: ['Suis le tuyau 1 avec ton doigt : il passe par deux vannes avant d\'arriver au bocal.', 'Compte les signes « − » : un nombre pair donne un produit positif, un nombre impair un produit négatif.', 'Tuyau 1 : 3 × (−3) = −9, puis −9 × (−6) = 54.'] };

// LA CARTE À PLIER — un pli en accordéon : la ligne de la baleine posée sur celle du phare cache le milieu, et les deux bords se rejoignent.
import * as K from '../kit.mjs'; const { t, li, rr, ro, ov, p, g, suite, hasard, melange, rouge, n1 } = K;
export const X0 = 45, PAS = 60, I1 = 6, I2 = 12, X1 = X0 + I1 * PAS, X2 = X0 + I2 * PAS;
const REPERES = ['crab', 'sailboat', 'coconut', 'shark', 'anchor', 'spouting-whale', 'turtle', 'octopus', 'tent', 'parrot', 'crown', 'phare', 'hut', 'dolphin', 'palm-tree'];
const LIGNES = [['sun', 'PYRAMIDES'], ['cloud', 'CHAPITEAU'], ['star', 'BELVEDERE'], ['crescent-moon', 'CLAIRIERE'], ['comet', 'CARREFOUR'], ['snowflake', 'CATACOMBE']];
const MILIEU = ['ONTASE', 'GERILO', 'TOSANI', 'MANTOU', 'LUNISA', 'RIVOES'];
const RANGS = LIGNES.map(([, m], i) => [...m.slice(0, I1 - 1), ...MILIEU[i], ...m.slice(I1 - 1)]);
export default { n: 10, cle: 'p10', nom: 'La carte à plier', reponse: 'CLAIRIERE', plis: [X1, X2], teinte: '#8a5a22', dur: 3, niveau: '5', geste: 'plier', materiel: 'rien : seulement la feuille',
  maths: ['suivre un programme', 'repérage par lignes et colonnes'], phrase: '',
  verifier() { const a = REPERES.indexOf('spouting-whale') + 1, b = REPERES.indexOf('phare') + 1, k = LIGNES.findIndex(l => l[0] === 'crescent-moon'); if (a !== I1 || b !== I2) throw Error('repères'); return RANGS[k].filter((c, i) => i + 1 < a || i + 1 >= b).join(''); },
  dessin() { const r = hasard(77); let T = '', F = '';
    const [D, u] = K.rdl([[0, '#f9edcb'], [.75, '#f1ddac'], [1, '#d8b678']], .5, .45, .75); F += D + rr(0, 0, 1050, 1485, 0, u) + K.texture(K.TOUT, 'vieux', .4);
    const cad = K.boite(X0, 104, 960, 836); F += K.mer(cad, { c: [[0, '#1a83a8'], [.5, '#2397b4'], [1, '#35adbd']], k: .45 });
    // l'île : deux moitiés de crâne, écartées par une jungle qui n'est là que pour les cacher
    const G = [[X1, 176], [X1 - 90, 184], [X1 - 178, 236], [X1 - 226, 330], [X1 - 230, 430], [X1 - 200, 520], [X1 - 150, 578], [X1 - 132, 640], [X1 - 138, 724], [X1 - 112, 800], [X1 - 50, 826], [X1, 830]], Dr = G.map(([x, y]) => [X2 + X1 - x, y]);
    // au-delà de chaque pli, une côte quelconque : dépliée, on ne voit que deux îles
    const ile = K.courbe([...G, [X1 + 52, 822], [X1 + 96, 770], [X1 + 74, 700], [X1 + 112, 610], [X1 + 66, 520], [X1 + 104, 430], [X1 + 58, 345], [X1 + 98, 258], [X1 + 54, 190]]) + K.courbe([...Dr, [X2 - 48, 818], [X2 - 70, 742], [X2 - 118, 676], [X2 - 78, 590], [X2 - 58, 500], [X2 - 110, 400], [X2 - 126, 300], [X2 - 60, 196]]);
    const dans = K.f('flou14', p(ile, '#6fe6d6', '#6fe6d6', 46, 'opacity=".6"')) + K.f('flou3', p(ile, '#c9fbee', '#c9fbee', 20, 'opacity=".7"')) + p(ile, '#fff', '#ffffff', 9, 'opacity=".9"') + K.plage(ile, { c: [[0, '#fdf6e2'], [1, '#f1e0b8']], r: .2, g: .15 }) + p(ile, 'none', '#c79f5b', 3.5);
    let I = dans; // un peu d'ombre au bord, pour le volume du crâne
    I += K.rogne(ile, K.f('flou14', p(ile, 'none', '#c0935a', 34, 'opacity=".45"')));
    const lac = (x, y, a, b, gr) => { const d = K.courbe(K.blob(x, y, a, b, gr, .06, 12)), [E, v] = K.rdl([[0, '#0d4f78'], [.7, '#12678f'], [1, '#2e97b0']]); return p(d, 'none', '#c79f5b', 9) + E + p(d, v, '#0c4a6e', 2.5) + K.texture(d, 'caustique2', .35) + ov(x - a * .3, y - b * .4, a * .28, b * .14, '#fff', '', 0, 'opacity=".35"'); };
    I += lac(X1 - 108, 452, 72, 76, 3) + lac(X2 + 108, 452, 72, 76, 3).replace(/^/, ''); // les yeux
    
    // le nez, coupé en deux : chaque moitié continue en lagune vers le milieu
    const [E, v] = K.lin([[0, '#12678f'], [1, '#0d4f78']]); const nz = (s, X) => p(`M${X} 548Q${X - s * 14} 560 ${X - s * 44} 634Q${X - s * 36} 656 ${X - s * 10} 642L${X} 634Q${X + s * 26} 640 ${X + s * 34} 604T${X} 548Z`, v, '#0c4a6e', 3); I += E + nz(1, X1) + nz(-1, X2);
    // les dents : des blocs de pierre claire, le long de la côte sud
    const dent = (x, y, w, h) => { const [Q, w1] = K.lin([[0, '#ffffff'], [.7, '#f3ead2'], [1, '#c9b68a']]); return K.f('ombreP', Q + rr(x, y, w, h, 8, w1, '#8a7345', 2.5)); }; for (const [X, s] of [[X1, 1], [X2, -1]]) for (let i = 0; i < 3; i++) for (const [y, h] of [[716, 48], [768, 42]]) I += dent(s > 0 ? X - 38 * (i + 1) + 2 : X + 38 * i + 2, y + i * i * 1.5, 34, h - i * 4);
    for (const y of [716, 768]) I += dent(X1 + 3, y + 2, 34, 42) + dent(X2 - 37, y, 34, 44); I += dent(X1 + 44, 724, 30, 34);
    // une fissure : la rivière, sur le front
    I += p(`M${X1 - 40} 184L${X1 - 58} 232L${X1 - 34} 262L${X1 - 62} 306L${X1 - 46} 336`, 'none', '#c79f5b', 12) + p(`M${X1 - 40} 184L${X1 - 58} 232L${X1 - 34} 262L${X1 - 62} 306L${X1 - 46} 336`, 'none', '#2e97b0', 7);
    // la jungle du milieu, et quelques arbres ailleurs pour que rien ne saute aux yeux
    I += K.bosquet(X1 + 56, 300, 26, 40, 9, 5) + K.bosquet(X1 + 62, 456, 26, 26, 8, 9) + K.bosquet(X2 - 78, 330, 30, 42, 11, 12) + K.bosquet(X2 - 60, 676, 30, 24, 8, 14) + K.bosquet(X1 + 66, 660, 26, 22, 7, 16) + K.palmierHaut(X1 + 48, 232, 44, 3) + K.palmierHaut(X2 - 50, 240, 44, 5) + K.palmierHaut(X2 - 62, 470, 42, 6) + K.palmierHaut(X1 + 64, 560, 40, 8) + K.palmierHaut(X1 - 196, 566, 42, 7) + K.palmierHaut(X2 + 200, 560, 42, 9) + K.palmierHaut(X1 - 124, 240, 36, 12) + K.palmierHaut(X2 + 120, 246, 36, 15) + K.bosquet(X1 - 30, 372, 20, 15, 4, 33) + K.bosquet(X2 + 34, 372, 18, 16, 5, 35) + K.ico('hut', X2 - 44, 560, 52) + K.ico('tent', X1 + 34, 372, 48);
    // le bras de mer du milieu : un pont de corde, un îlot, des bateaux
    const px = [X1 + 104, 430], pq = [X2 - 108, 398]; I += K.corde(`M${px} Q${X1 + 160} 446 ${pq}`, 5) + K.corde(`M${px[0]} ${px[1] + 26}Q${X1 + 160} 474 ${pq[0]} ${pq[1] + 26}`, 5) + suite(8, i => { const k = (i + .5) / 8, x = px[0] + (pq[0] - px[0]) * k, y = 430 + 4 * k * (1 - k) * 12 - 32 * k; return rr(x - 5, y - 1, 9, 29, 2, '#b88250', '#5b3a1b', 1.4); }).join('') + K.ico('octopus', X1 + 166, 590, 62) + K.ico('sailboat', X1 + 150, 270, 62) + K.ico('turtle', X1 + 160, 830, 44);
    F += K.rogne(cad, I + K.reflets(30, 60, 130, 1000, 930, 6, .5) + K.barqueHaut(120, 170, 92, 20, '#c0472e') + K.ico('shark', 945, 880, 60, { m: 1 }) + K.ico('jellyfish', 104, 500, 50) + K.ico('tropical-fish', 962, 700, 46, { m: 1 }) + K.ico('fish', 90, 640, 40) + K.ico('compass', 956, 168, 70, { a: 10 }));
    // les lignes des repères, d'un bord à l'autre
    REPERES.forEach((n, i) => { const x = X0 + (i + 1) * PAS; if (i + 1 < 16) { F += li(x, 104, x, 940, '#ffffff', 1.8, 'opacity=".5" stroke-dasharray="7 7"') + li(x, 940, x, 1376, '#8a5a22', 1.8, 'opacity=".75"'); for (const y of [62, 1420]) F += K.f('ombreP', ro(x, y, 26, '#fff8e2', '#8a5a22', 2.2)) + (n === 'phare' ? K.phare(x, y + 19, 39) : K.ico(n, x, y, 37, { ombre: false })) + li(x, y < 700 ? 89 : 1376, x, y < 700 ? 104 : 1393, '#8a5a22', 3); } });
    F += p(cad, 'none', '#5b3a1b', 5) + p(K.boite(X0, 958, 960, 418), 'none', '#5b3a1b', 4);
    // le rappel du bon pli, dans la mer, là où il se voit encore une fois plié
    { const x = 58, y = 742, q = (a, b, f, z = 2.2) => p('M' + a.map(k => k.join(' ')).join('L') + (b ? 'Z' : ''), f, '#6b4310', z), A = [x + 14, y + 80], B = [x + 80, y + 66], C = [x + 54, y + 90], E1 = [x + 116, y + 85], h = ([a, b]) => [a + 14, b - 38]; F += K.f('ombreP', rr(x, y, 136, 132, 12, '#fffaea', '#a5834a', 2)) + q([C, E1, h(E1), h(C)], 1, '#cfe8ee') + q([A, B, h(B), h(A)], 1, '#fbe0a8') + q([A, B, C, E1], 0, 'none', 4) + li(...B, ...h(B), '#c62828', 4); T += t(x + 68, y + 113, 'le bon pli', 18, '#a4452a', 800); }
    // les six lignes de lettres
    LIGNES.forEach(([n], j) => { const h = 418 / 6, y = 958 + h * (j + .5); F += (j % 2 ? rr(X0 + 2, y - h / 2, 956, h, 0, '#c9a25e', '', 0, 'opacity=".2"') : '') + K.ico(n, X0 + PAS / 2, y, 44, { ombre: false }); RANGS[j].forEach((c, i) => { T += t(X0 + PAS * (i + 1.5), y, c, 36, '#3b2410', 800); }); T += n === 'crescent-moon' ? rouge(rr(X0 + 6, y - h / 2 + 5, PAS * 6 - 10, h - 10, 12, 'none', K.ROUGE, 5) + rr(X2 + 5, y - h / 2 + 5, 1005 - X2 - 10, h - 10, 12, 'none', K.ROUGE, 5)) : ''; });
    T += rouge([X1, X2].map(x => li(x, 40, x, 1445, K.ROUGE, 6)).join('')) + t(525, 20, 'La carte de Mamie Jo', 17, '#6b4310', 800);
    return { fond: F, trait: T }; },
  voir: ['Quinze lignes, chacune avec son dessin en haut et en bas.', 'On pince la ligne de la baleine et on la fait glisser jusqu\'à celle du phare : le milieu disparaît dans le pli.', 'Bien pliée, l\'île devient une tête de mort : on sait qu\'on a réussi.'],
  solution: 'La phrase : « Plie la carte, pose la baleine sur le phare et lis la ligne de la lune. » La carte reste face à soi, le pli passe derrière. La ligne de la lune donne CLAIRIÈRE : c\'est la clé du lieu suivant, la forêt.',
  pouces: ['Cherche les deux dessins de la phrase tout en haut de la carte.', 'Pince la ligne de la baleine, et amène-la sur la ligne du phare sans retourner la feuille : le creux du pli tombe sur la tente.', 'Aplatis le pli : tu dois voir une tête de mort. Lis alors la ligne de la lune.'] };

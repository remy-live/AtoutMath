// LES BRIQUES — chaque brique vaut la somme des deux du dessous : on monte en ajoutant, on descend en retirant. Les pièges du tableau sont les
// sommes faites là où il fallait une différence.
import { alea } from '../kit.mjs'; import { fin, toile } from './outils.mjs';
const BAS = [6, 9, 5, 8, 4], PYR = [BAS]; while (PYR[0].length > 1) PYR.unshift(PYR[0].slice(1).map((v, i) => v + PYR[0][i]));
const TROUS = [[3, 0], [4, 2], [2, 0], [3, 2], [1, 0], [1, 1], [2, 2], [3, 3]], MOT = 'LACLOCHE', rang = (l, i) => TROUS.findIndex(q => q[0] === l && q[1] === i);
const TAB = [...TROUS.map(([l, i], k) => [PYR[l][i], MOT[k]]), [23, 'S'], [41, 'N'], [79, 'U'], [21, 'I']].sort((a, b) => a[0] - b[0]), EX = [[7, 5], 12];
/** On ne part que des nombres écrits, et l'on suit les numéros : chaque brique doit se trouver avec ce qui est déjà connu, par une somme si
 * l'on peut, par une différence sinon. À la fin, toute la pyramide est relue. */
const resoudre = () => { const V = {}, k = (l, i) => l + '-' + i; PYR.forEach((L, l) => L.forEach((v, i) => { if (rang(l, i) < 0) V[k(l, i)] = v; }));
  const S = TROUS.map(([l, i], n) => { const g = V[k(l + 1, i)], d = V[k(l + 1, i + 1)], C = []; if (g !== undefined && d !== undefined) C.push([g + d, `${g} + ${d}`]);
    for (const [a, b] of [[k(l - 1, i), k(l, i + 1)], [k(l - 1, i - 1), k(l, i - 1)]]) if (V[a] !== undefined && V[b] !== undefined) C.push([V[a] - V[b], `${V[a]} − ${V[b]}`]);
    if (!C.length) throw new Error('brique ' + (n + 1) + ' introuvable à son tour'); if (new Set(C.map(c => c[0])).size > 1) throw new Error('brique ' + (n + 1) + ' : deux valeurs'); const v = V[k(l, i)] = C[0][0], T = TAB.filter(e => e[0] === v); if (T.length !== 1) throw new Error('tableau ' + v); return { v, c: T[0][1], pas: `${C[0][1]} = ${v}` }; });
  PYR.slice(0, 4).forEach((L, l) => L.forEach((_, i) => { if (V[k(l, i)] !== V[k(l + 1, i)] + V[k(l + 1, i + 1)]) throw new Error('faux en ' + k(l, i)); })); return S; };
const R = resoudre();
export default { nom: 'Les briques', reponse: 'LA CLOCHE', etoiles: 3, niveau: 'CM2', maths: ['additions et soustractions', 'chercher un nombre manquant'], h: 580,
  phrase: 'Chaque brique vaut la somme des deux briques du dessous. Trouve les briques 1 à 8, puis change leurs nombres en lettres.', pouce: `Brique 2 : avec ${PYR[4][1]}, elle doit faire ${PYR[3][1]}. Combien faut-il ajouter à ${PYR[4][1]} pour arriver à ${PYR[3][1]} ?`,
  verifier: () => resoudre().map(r => r.c).join(''), marque: (K, i) => K.num(0, 0, i + 1, 18),
  dessin: (K) => { const w = 122, h = 68, pos = (l, i) => [320 + (i - l / 2) * w, 100 + l * (h + 2)], r = alea(9);
    const brique = (x, y, W, H, f) => { const X = x - W / 2 + 2, Y = y - H / 2 + 1; let d = ''; for (let q = 0; q < 5; q++) d += `M${K.n1(X + 8 + r(0, W - 24))} ${K.n1(Y + (q % 2 ? 6 : H - 9) + r(-1, 1))}h${K.n1(r(3, 9))}`; return K.r(X, Y, W - 4, H - 2, f, 6, K.o(3)) + fin(K, d, 2.4); };
    const P = PYR.map((L, l) => L.map((v, i) => { const [x, y] = pos(l, i), n = rang(l, i); return n < 0 ? brique(x, y, w, h, K.c(['orange', 'bois', 'paille'][(l + 2 * i) % 3])) + K.t(x, y + 1, v, 34, { w: 800 }) : K.r(x - w / 2 + 2, y - h / 2 + 1, w - 4, h - 2, '#fff', 6, K.o(3)) + K.num(x - w / 2 + 22, y - h / 2 + 21, n + 1, 18) + K.li(x - 12, y + 21, x + 46, y + 21, 2, 'stroke-dasharray="2 6"') + K.corr(K.t(x + 17, y, v, 34, { w: 800, f: K.ROUGE })); }).join('')).join('');
    // en haut, le conduit et sa fumée ; à gauche l'exemple ; le chat surveille
    const chem = K.r(262, 48, 116, 18, K.c('gris'), 4) + K.r(286, 16, 68, 32, K.c('rouge'), 3) + K.r(278, 6, 84, 13, K.c('rouge'), 4);
    const ex = K.g(98, 74, [[0, -34, EX[1]], [-42, 14, EX[0][0]], [42, 14, EX[0][1]]].map(([x, y, v]) => K.r(x - 40, y - 23, 80, 45, K.c('sable'), 5, K.o(2.6)) + K.t(x, y, v, 28, { w: 700 })).join('') + K.t(0, 60, `${EX[1]} = ${EX[0][0]} + ${EX[0][1]}`, 27, { w: 700 }));
    return toile(K, 638, 0, 70, -1, 1, true) + ex + chem + P + K.ico('black-cat', 548, 237, 86, { miroir: true }) + K.r(4, 416, 632, 14, K.c('bois2'), 4) + K.tableau(2, 468, 636, TAB.map(t => t[0]), TAB.map(t => t[1]), { h: 50, z: 28 }); },
  etapes: ['Pour monter, on ajoute ; pour descendre, on retire. ' + R.slice(0, 2).map((x, i) => `Brique ${i + 1} : ${x.pas}`).join('. ') + '.', 'Ensuite : ' + R.slice(2).map((x, i) => `brique ${i + 3}, ${x.pas}`).join(' ; ') + '.', 'Le tableau change ces nombres en lettres : ' + R.map(x => `${x.v} ${x.c}`).join(', ') + '.'] };

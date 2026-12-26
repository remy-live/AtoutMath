// COMBIEN DE TRIANGLES ? — le dénombrement. Cinq objets dont les traits épais font des triangles, petits et grands. Le piège : ne compter que les petits (la charpente en a l'air de 6, elle en a 13) ; le
// tableau a une lettre pour chacune de ces erreurs. verifier() compte pour de vrai : trois droites qui se coupent deux à deux, dont les trois côtés sont entièrement tracés ; et il vérifie que les traits fins
// du décor (le mât, les murs, les ficelles) n'en ajoutent aucun.
const cinq = Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return [96 * Math.cos(a), 96 * Math.sin(a)]; });
// [nom, traits épais, traits fins droits du décor], en coordonnées du dessin ; (0, 0) est au milieu de l'objet
const FIG = [
  ['voilier', [[-26, -104, -26, 62], [-26, 62, 88, 62], [-26, -104, 88, 62], [-26, -104, 8, 62], [-26, -104, 46, 62]], [[-26, 62, -26, 78]]],
  ['étoile', cinq.map((p, i) => [...p, ...cinq[(i + 2) % 5]]), []],
  ['cerf-volant', [[0, -96, 66, -22], [66, -22, 0, 74], [0, 74, -66, -22], [-66, -22, 0, -96], [0, -96, 0, 74], [-66, -22, 66, -22]], []],
  ['tente', [[0, -92, -88, 70], [0, -92, 88, 70], [-88, 70, 88, 70], [-88, 70, 44, -11], [88, 70, -44, -11]], [[-112, 71, 112, 71]]],
  ['charpente', [[-98, 6, 98, 6], [-98, 6, 0, -92], [98, 6, 0, -92], [0, -92, 0, 6], [0, 6, -49, -43], [0, 6, 49, -43], [-49, -43, 49, -43]], [[-80, 6, -80, 88], [80, 6, 80, 88], [-80, 88, 80, 88]]]];
const EX = [[-34, 28, 34, 28], [-34, 28, 0, -30], [34, 28, 0, -30], [0, -30, 0, 28]], NB = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13], LET = 'VTPEZUINOA';
/** Les triangles d'une figure faite de traits [x, y, X, Y] : on réunit les traits d'une même droite, puis on essaie toutes les droites trois par trois. */
const triangles = (T) => { const D = [], eps = 1e-6; for (const [x, y, X, Y] of T) { const l = Math.hypot(X - x, Y - y); let a = (y - Y) / l, b = (X - x) / l; if (a < -eps || (Math.abs(a) < eps && b < 0)) { a = -a; b = -b; } const c = a * x + b * y, pos = (p, q) => -b * p + a * q, s = [pos(x, y), pos(X, Y)].sort((u, v) => u - v); let d = D.find(q => Math.abs(q.a - a) < eps && Math.abs(q.b - b) < eps && Math.abs(q.c - c) < 1e-4); if (!d) D.push(d = { a, b, c, S: [], pos }); d.S.push(s); }
  for (const d of D) { d.S.sort((u, v) => u[0] - v[0]); d.S = d.S.reduce((R, s) => { const z = R.at(-1); if (z && s[0] <= z[1] + 1e-4) z[1] = Math.max(z[1], s[1]); else R.push([...s]); return R; }, []); }
  const coupe = (d, e) => { const k = d.a * e.b - e.a * d.b; return Math.abs(k) < eps ? null : [(d.c * e.b - e.c * d.b) / k, (d.a * e.c - e.a * d.c) / k]; }, trace = (d, P, Q) => { const [u, v] = [d.pos(...P), d.pos(...Q)].sort((x, y) => x - y); return d.S.some(s => s[0] <= u + 1e-3 && s[1] >= v - 1e-3); }, R = [];
  for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) for (let k = j + 1; k < D.length; k++) { const A = coupe(D[i], D[j]), B = coupe(D[j], D[k]), C = coupe(D[i], D[k]); if (!A || !B || !C || Math.hypot(A[0] - B[0], A[1] - B[1]) < 1e-3) continue; if (trace(D[i], A, C) && trace(D[j], A, B) && trace(D[k], B, C)) R.push([A, B, C]); } return R; };
const compte = (i) => triangles(FIG[i][1]).length;
const traits = (K, T, e) => K.p(T.map(([x, y, X, Y]) => `M${K.n1(x)} ${K.n1(y)}L${K.n1(X)} ${K.n1(Y)}`).join(''), 'none', K.o(e));
/** Le décor de chaque objet, sous les traits : rien de pointu, et le blanc de la figure. */
const HABIT = [
  (K) => K.p('M-26 -110V-104M-26 62V80', 'none', K.o(5)) + K.p('M-26 -112C-8 -122 6 -102 24 -112V-94C6 -84 -8 -104 -26 -94Z', K.c('rouge'), K.o(2.6)).replace('M-26 -112', 'M-26 -114') + K.p('M-82 78H92C90 100 72 112 56 112H-52C-70 110 -80 96 -82 78Z', '#fff', K.o(3)) + K.p('M-79 90H89', 'none', K.o(2)) + [-34, 4, 42].map(x => K.ro(x, 101, 4.5, K.c('jaune'), K.o(2))).join('') + K.p('M-100 116q10 -9 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0', 'none', K.o(2.6)),
  (K) => K.p('M0 -96V-122', 'none', K.o(2.4)) + K.ro(0, -101, 6, K.c('jaune'), K.o(2.6)) + cinq.slice(1).map(([x, y]) => K.ro(x * 1.05, y * 1.05, 5, K.c('jaune'), K.o(2.4))).join(''),
  (K) => K.p('M0 74C26 92 -26 96 0 112C20 124 44 112 60 120', 'none', K.o(2.6)) + [[8, 87, 20], [-4, 105, -30], [32, 117, 10]].map(([x, y, a]) => K.g(x, y, K.ov(-8, 0, 7, 4.5, K.c('rouge'), K.o(2.2)) + K.ov(8, 0, 7, 4.5, K.c('rouge'), K.o(2.2)) + K.ro(0, 0, 2.6, '#fff', K.o(2)), 1, a)).join(''),
  (K) => K.p('M0 -92V-110', 'none', K.o(3)) + K.ro(0, -114, 6, K.c('rouge'), K.o(2.6)) + K.p('M-112 71H112', 'none', K.o(2.6)) + [-104, 106].map(x => K.touffe(x, 70)).join(''),
  (K) => K.r(-80, 6, 160, 82, '#fff', 0, K.o(2.6)) + K.p('M-20 88V54A20 20 0 0 1 20 54V88', K.c('rouge'), K.o(2.6)) + K.p('M0 34V88', 'none', K.o(2)) + [-52, 52].map(x => K.ro(x, 46, 12, K.c('jaune'), K.o(2.6)) + K.p(`M${x - 12} 46h24M${x} 34v24`, 'none', K.o(1.8))).join('') + K.p('M-98 88H98', 'none', K.o(2.6))];
export default { nom: 'Combien de triangles ?', reponse: 'PIZZA', dur: 3, maths: ['dénombrer', 'triangles'], mecanisme: 'le dénombrement', h: 588, source: 'nouveau',
  intro: 'Compte tous les triangles dessinés en traits épais : les petits, et les grands faits de plusieurs morceaux. Le tableau change chaque nombre en lettre.', pouce: 'Compte d’abord ceux d’un seul morceau, puis ceux de deux morceaux, puis de trois…',
  verifier: () => { if (triangles(EX).length !== 3) throw new Error('l’exemple est faux'); return FIG.map(([nom, T, F], i) => { const n = compte(i); if (triangles([...T, ...F]).length !== n) throw new Error(nom + ' : le décor ajoute un triangle'); if (!NB.includes(n)) throw new Error(nom + ' : ' + n + ' n’est pas au tableau'); return LET[NB.indexOf(n)]; }).join(''); }, marque: (K, i) => K.mq(i + 1),
  image: (K) => K.ico('pizza', 0, 0, 100),
  decor: (K) => { const o = K.o(4), barre = 'M52 -44H-74L-12 -196L58 -72'; // le triangle du musicien et sa baguette
    return K.ro(4, -120, 104, K.c('paille'), 'stroke="none"') + K.p('M-12 -198C-22 -222 -2 -240 10 -226', 'none', `stroke="${K.c('rouge')}" stroke-width="5" stroke-linecap="round"`) + `<path d="${barre}" fill="none" stroke="${K.encre}" stroke-width="20" stroke-linejoin="round" stroke-linecap="round"/><path d="${barre}" fill="none" stroke="#fff" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>` + K.p('M-64 -52L-16 -168', 'none', K.o(1.8))
      + K.g(92, -96, K.r(-6, -70, 12, 116, '#fff', 6, o) + K.r(-8, 26, 16, 50, K.c('jaune'), 7, o) + K.ro(0, -74, 11, K.c('rouge'), o), 1, 28) + K.p('M84 -190q12 -8 14 -22M104 -178q16 -4 24 -16M-104 -150q-12 -8 -14 -20M-112 -128q-14 -2 -24 -12', 'none', K.o(3)) + K.g(-108, -8, K.ro(0, 0, 11, K.encre, '') + K.p('M10 0V-52C22 -48 30 -40 26 -26', 'none', K.o(4)), .8); },
  dessin: (K) => { const X = (k) => 106 + (k % 3) * 214, Y = (k) => 128 + (k / 3 | 0) * 240; let s = '';
    FIG.forEach(([, T], i) => { const x = X(i + 1), y = Y(i + 1); s += K.g(x, y, HABIT[i](K) + traits(K, T, 5.6), .98) + K.gros(x - 88, y - 100, i + 1, 40) + K.corr(K.ro(x + 78, y - 96, 24, '#fff', K.rouge.replace('"6"', '"4"')) + K.t(x + 78, y - 95, compte(i), 28, { w: 800, f: K.ROUGE })); });
    // l'exemple : deux petits et un grand
    const tri = (P, x, y, k, plein) => K.g(x, y, (plein ? K.poly(plein, K.nb ? '#bbb' : K.c('jaune'), 'stroke="none"') : '') + traits(K, EX, 4.6 / k), k), E = triangles(EX).sort((a, b) => b.flat().reduce((u, v) => u + v) - a.flat().reduce((u, v) => u + v));
    s += K.exemple(4, 24, 190, 200, tri(EX, 95, 66, 1.35) + E.map((t, i) => tri(EX, 34 + i * 60, 140, .62, t)).join('') + K.t(95, 180, '3', 30, { w: 800 }));
    return s + K.tableau(20, 500, 600, NB, [...LET], { h: 44, z: 27 }); },
  etapes: ['On compte par taille : ceux d’un seul morceau, puis ceux de deux morceaux, et ainsi de suite.', 'La voile : 3 + 2 + 1 = 6. L’étoile : 5 pointes et 5 grands, 10. Le cerf-volant : 4 + 4 = 8. La tente : 3 + 4 + 1 = 8.', 'La charpente : 6 d’un seul morceau, 4 de deux, 2 de trois, et le toit entier : 13.'] };

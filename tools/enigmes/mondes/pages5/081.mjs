// LES BECS — huit oiseaux, huit becs ouverts, tracés à leur vraie mesure. La fiche demande « le seul droit », « l'obtus le plus grand »… : il faut nommer la nature de chaque angle, puis comparer.
// Les pièges : croire qu'un long bec fait un grand angle (le toucan a le bec le plus long, et l'angle le plus petit) ; prendre 75° pour un angle droit (l'angle droit, lui, porte son petit carré).
// Unicité : verifier() mesure chaque bec sur les points DESSINÉS, le classe (aigu, droit, obtus, plat) et exige un seul oiseau par ligne de la fiche.
import { mesure } from '../maths.mjs';
import { aplats, M, RIEN, secteur, vers } from '../outils-5-09.mjs';
// [lettre, x et y des pattes, sens, ouverture, inclinaison du bec, longueur du haut, du bas, rayon de la tête, centre de la tête, corps, plumes]
const OISEAUX = [
  { c: 'O', x: 172, y: 588, g: 1, a: 75, t: 6, L: [92, 78], r: 47, h: [10, -116], f: ['#f2b233', '#ffd982', '#e0662f'], q: 'rond' },
  { c: 'T', x: 490, y: 588, g: 1, a: 130, t: -4, L: [92, 86], r: 42, h: [12, -134], f: ['#3f8fc4', '#a9daf0', '#f2b233'], q: 'crete' },
  { c: 'A', x: 890, y: 588, g: -1, a: 25, t: 2, L: [196, 186], r: 44, h: [4, -140], f: ['#1f3f4a', '#fff3dc', '#ee8a2c'], q: 'toucan' },
  { c: 'U', x: 258, y: 808, g: 1, a: 180, t: 0, L: [92, 86], r: 45, h: [8, -128], f: ['#e25a4b', '#ffc2ad', '#f2b233'], q: 'melon' },
  { c: 'R', x: 760, y: 808, g: -1, a: 50, t: -8, L: [158, 146], r: 40, h: [6, -140], f: ['#7a5bb0', '#d5c4f2', '#ee8a2c'], q: 'houppe' },
  { c: 'N', x: 168, y: 1028, g: 1, a: 110, t: 12, L: [76, 70], r: 45, h: [8, -118], f: ['#2f9e83', '#b5ead5', '#e25a4b'], q: 'rond' },
  { c: 'F', x: 516, y: 1028, g: 1, a: 90, t: 20, L: [106, 98], r: 41, h: [8, -121], f: ['#ee8a2c', '#ffe0b0', '#7a5bb0'], q: 'crete' },
  { c: 'C', x: 838, y: 1028, g: 1, a: 150, t: -3, L: [88, 84], r: 44, h: [-4, -124], f: ['#d9518a', '#ffc6dc', '#2f9e83'], q: 'houppe' }];
/** Les trois points du bec, sur la page : le bout du haut, le coin, le bout du bas. */
const bec = (o) => { const C = [o.x + o.g * o.h[0], o.y + o.h[1]], v = (S, a, d) => { const p = vers([0, 0], a, d); return [S[0] + o.g * p[0], S[1] + p[1]]; }, S = v(C, o.t, o.r + 1); return { C, S, A: v(S, o.t + o.a / 2, o.L[0]), B: v(S, o.t - o.a / 2, o.L[1]), v }; };
const angleDe = (o) => { const { A, S, B } = bec(o); return mesure(A, S, B); }, nature = (m) => Math.abs(m - 90) < .01 ? 'droit' : Math.abs(m - 180) < .01 ? 'plat' : m < 90 ? 'aigu' : 'obtus';
const FICHE = [['droit', 'droit', 0], ['aigu le plus petit', 'aigu', -1], ['plat', 'plat', 0], ['obtus le plus grand', 'obtus', 1], ['aigu le plus grand', 'aigu', 1], ['obtus le plus petit', 'obtus', -1]];
const qui = ([, n, s]) => { const L = OISEAUX.filter(o => nature(angleDe(o)) === n).sort((a, b) => s * (angleDe(b) - angleDe(a))); if (!L.length || (!s && L.length !== 1)) throw new Error(`${L.length} becs pour « ${n} »`); if (L[1] && Math.abs(angleDe(L[0]) - angleDe(L[1])) < 15) throw new Error('deux becs trop proches'); return L[0]; };
export default { nom: 'Les becs', reponse: 'FAUCON', dur: 1, maths: ['reconnaître un angle aigu, droit, obtus ou plat'], mecanisme: 'une fiche d’observation, des becs', monde: 'une grande cage dorée dans une serre, huit oiseaux au bec invraisemblable', source: '5e, chapitre 9',
  police: 'fredoka', polices: ['chango'], C: { encre: '#17323a', serre: '#0e6b62', creme: '#fff3dc', or: '#dca23c', corail: '#e25a4b', corr: '#c4123f' }, NB: { serre: '#ffffff', creme: '#ffffff', or: '#ffffff', corail: '#dddddd' },
  consigne: 'Regarde l’angle de chaque bec. Pour chaque ligne de la fiche, trouve le bon oiseau et écris sa lettre.', pouce: 'Un long bec ne fait pas un grand angle : seule compte son ouverture.',
  verifier: () => FICHE.map(f => qui(f).c).join(''),
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#fff' : K.c('creme'), K.o(3.4)) + K.t(0, -1, i + 1, 36, { w: 700 }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { F, R, V, Q, T, L, D } = aplats(K, { trait: 4, nb: 4 }), G = 'chango', n1 = K.n1;
    // La serre : des feuilles énormes, derrière la cage.
    let s = K.fond(nb ? '#fff' : K.degrade('serre', [[0, '#12867a'], [.5, '#0e6b62'], [1, '#094b49']]));
    const palme = (x, y, a, k, f, g) => K.g(x, y, F('M0 0C-70 -60 -84 -190 0 -300C84 -190 70 -60 0 0Z', f, '#ffffff', nb ? 3 : 0) + K.p('M0 0V-280M0 -50L-46 -96M0 -50L46 -96M0 -110L-54 -160M0 -110L54 -160M0 -170L-46 -216M0 -170L46 -216M0 -224L-26 -250M0 -224L26 -250', 'none', K.o(nb ? 2.4 : 5, '', nb ? '#999' : g)), k, a);
    s += [[-10, 330, 40, 1.05, '#1c9b7f', '#12776a'], [1060, 330, -42, 1.05, '#1c9b7f', '#12776a'], [30, 190, 62, .9, '#2fb38c', '#158a78'], [1020, 190, -64, .9, '#2fb38c', '#158a78'], [-30, 900, 30, 1.1, '#12867a', '#0c6159'], [1085, 960, -28, 1.1, '#12867a', '#0c6159'], [-20, 1230, 46, .9, '#1c9b7f', '#12776a'], [1070, 1250, -46, .9, '#1c9b7f', '#12776a']].map(p => palme(...p)).join('');
    // La cage : un dôme, l'intérieur clair, des barreaux fins.
    const dome = 'M40 1052V470C40 190 260 26 525 26C790 26 1010 190 1010 470V1052Z';
    s += K.avec(K.fx.ombre(0, 10, 12, .4, '#04302f'), F(dome, c('creme'), '#ffffff', 0));
    s += K.dans('cage', `<path d="${dome}"/>`, [-3, -2, -1, 0, 1, 2, 3].map(i => { const X = 525 + i * 130; return K.p(`M525 20C${525 + i * 75} 40 ${X} 180 ${X} 470V1060`, 'none', K.o(nb ? 2.4 : 5, '', nb ? '#d4d4d4' : '#f1dcae')); }).join('') + D(K.p('M-20 1052V470C-20 200 200 -10 525 -10V26C260 26 74 190 74 470V1052Z', '#e9c987', 'stroke="none" opacity=".35"')));
    s += K.p(dome, 'none', K.o(20)) + K.p(dome, 'none', K.o(12, '', c('or')));
    // Le titre pend au sommet, sur son écriteau ; le numéro dans un œuf, la difficulté en petits œufs.
    s += L('M330 50V92M720 50V92', 5) + K.t(525, 132, 'Les becs', 118, { F: G, f: nb ? '#fff' : '#e25a4b', q: `stroke="${E}" stroke-width="${nb ? 7 : 12}" stroke-linejoin="round" paint-order="stroke"` });
    const oeuf = (x, y, k, f) => K.g(x, y, K.p('M0 -24C14 -24 21 -4 21 7C21 20 12 27 0 27C-12 27 -21 20 -21 7C-21 -4 -14 -24 0 -24Z', f, K.o(3.4 / k)), k);
    s += oeuf(108, 96, 1.75, nb ? '#fff' : '#fff3dc') + K.t(108, 102, K.n, 44, { w: 700 }) + K.points(894, 86, { pas: 40, signe: (x, y, p) => oeuf(x, y, .72, p ? nb ? '#111' : '#f2b233' : nb ? '#fff' : '#12776a') });
    s += K.consigne(140, 206, 770, 162, { z: 43, w: 500, lh: 1.14, a: 'center', v: 'center' });
    // Les perchoirs.
    s += [588, 808, 1028].map((y, i) => F(`M46 ${y - 2}H1004V${y + 13}H46Z`, '#a8672f', '#e3e3e3') + D(K.p(`M50 ${y + 2}H1000`, 'none', K.o(3, 'opacity=".5"', '#ffd99b')))).join('');
    // ── Les oiseaux ──
    const plumes = { rond: (o) => T(`M${o.h[0] - 6} ${o.h[1] - o.r + 4}q-6 -20 -20 -22M${o.h[0] + 4} ${o.h[1] - o.r + 2}q2 -20 14 -28`, 6, o.f[0]), crete: (o) => F(`M${o.h[0] - 26} ${o.h[1] - o.r + 12}q-26 -14 -20 -34q14 2 20 12q-4 -24 14 -36q12 12 10 30q10 -16 24 -12q2 20 -14 38Z`, o.f[2], '#dddddd'), houppe: (o) => [-34, -8, 18].map(a => K.g(o.h[0] - 4, o.h[1] - o.r + 6, L('M0 0V-26', 4) + R(0, -30, 8, o.f[2], '#dddddd'), 1, a)).join(''), toucan: () => '',
      melon: (o) => F(`M${o.h[0] - 40} ${o.h[1] - o.r + 16}C${o.h[0] - 44} ${o.h[1] - o.r - 34} ${o.h[0] + 22} ${o.h[1] - o.r - 40} ${o.h[0] + 24} ${o.h[1] - o.r + 8}Z`, '#17323a', '#bbbbbb') + F(`M${o.h[0] - 58} ${o.h[1] - o.r + 20}Q${o.h[0] - 10} ${o.h[1] - o.r + 2} ${o.h[0] + 36} ${o.h[1] - o.r + 4}Q${o.h[0] + 40} ${o.h[1] - o.r + 14} ${o.h[0] + 28} ${o.h[1] - o.r + 15}Q${o.h[0] - 10} ${o.h[1] - o.r + 16} ${o.h[0] - 50} ${o.h[1] - o.r + 32}Q${o.h[0] - 62} ${o.h[1] - o.r + 30} ${o.h[0] - 58} ${o.h[1] - o.r + 20}Z`, '#17323a', '#bbbbbb') };
    const corps = (o, i) => { const [a, b, d] = o.f, h = o.h, blanc = o.q === 'toucan'; return K.g(o.x, o.y, F('M-44 -40L-112 -8Q-124 4 -110 12L-94 10Q-96 26 -80 26L-26 -8Z', o.q === 'rond' ? d : K.mele(a, '#17323a', .3), '#dddddd') + L('M-94 10L-56 -12', 3.4) + L('M-14 -6V4M-14 4q-8 2 -12 10M-14 4q2 6 0 12M16 -6V4M16 4q8 2 12 10M16 4q-2 6 0 12', 6, '#b5562a', '#111111')
      + F(`M${h[0] - o.r + 4} ${h[1]}C-66 -84 -58 0 0 0C60 0 62 -66 ${h[0] + o.r - 6} ${h[1] + 8}Z`, a) + plumes[o.q](o) + R(h[0], h[1], o.r, a) + (blanc ? D(F(`M${h[0] + 14} ${h[1] - 38}C${h[0] - 20} ${h[1] - 34} ${h[0] - 26} ${h[1] + 30} ${h[0] - 6} ${h[1] + 46}Q${h[0] + 34} ${h[1] + 40} ${h[0] + 42} ${h[1] + 6}Z`, b, '#ffffff', 0)) : '')
      + F('M-28 -88C-70 -76 -86 -34 -82 4C-70 0 -64 -6 -60 -14C-56 -4 -46 -6 -42 -17C-36 -8 -24 -14 -22 -28C-10 -52 -14 -78 -28 -88Z', K.mele(a, b, o.q === 'toucan' ? .16 : .42), '#eeeeee') + L('M-62 -22Q-62 -36 -56 -46M-43 -26Q-42 -38 -38 -46', 3.4), 1, 0, o.g); };
    const tete = (o) => { const { C, S, A, B, v } = bec(o), jaune = o.f[2], p = (φ) => v(C, o.t + φ, o.r), h = o.q === 'toucan' ? [46, -34] : [44, -40], mandibule = (Z, φ, sg, k) => { const m = [(S[0] + Z[0]) / 2, (S[1] + Z[1]) / 2], d = Math.hypot(Z[0] - S[0], Z[1] - S[1]), q = p(φ), dirn = [(Z[0] - S[0]) / d, (Z[1] - S[1]) / d]; let n = [-dirn[1], dirn[0]]; if ((q[0] - S[0]) * n[0] + (q[1] - S[1]) * n[1] < 0) n = [-n[0], -n[1]]; const e = o.r * k; return F(`M${M(S)}L${M(Z)}C${M([Z[0] - dirn[0] * d * .12 + n[0] * e * .9, Z[1] - dirn[1] * d * .12 + n[1] * e * .9])} ${M([m[0] + n[0] * e * 1.2, m[1] + n[1] * e * 1.2])} ${M(q)}Q${M([(q[0] + S[0]) / 2 + (S[0] - C[0]) * .12, (q[1] + S[1]) / 2 + (S[1] - C[1]) * .12])} ${M(S)}Z`, jaune, sg > 0 ? '#ffffff' : '#ffffff'); };
      const a1 = o.g > 0 ? o.t - o.a / 2 : 180 - o.t - o.a / 2, r = o.a === 90 ? 62 : 54, œil = v(C, o.t + 62, o.r * .42), x2 = v(œil, o.t, o.r * .1);
      let t = K.p(secteur(S, r, a1, a1 + o.a), nb ? '#fff' : '#ffffff', RIEN) + mandibule(A, h[0], 1, .42) + mandibule(B, h[1], -1, .34);
      if (o.q === 'toucan') t += D(K.p(`M${M(v(A, o.t + o.a / 2 + 180, 4))}L${M(v(A, o.t + o.a / 2 + 180, 44))}L${M(v(v(A, o.t + o.a / 2 + 180, 40), o.t + 100, 15))}Q${M(v(v(A, o.t + o.a / 2 + 180, 14), o.t + 100, 14))} ${M(v(A, o.t + o.a / 2 + 180, 4))}Z`, '#17323a', RIEN));
      const u = v([0, 0], o.t + o.a / 2, 1), w = v([0, 0], o.t - o.a / 2, 1);
      t += K.p(`M${M(A)}L${M(S)}L${M(B)}`, 'none', K.o(6)) + (o.a === 90 ? K.p(`M${M([S[0] + u[0] * 30, S[1] + u[1] * 30])}L${M([S[0] + (u[0] + w[0]) * 30, S[1] + (u[1] + w[1]) * 30])}L${M([S[0] + w[0] * 30, S[1] + w[1] * 30])}`, 'none', K.o(5)) : K.p(secteur(S, r, a1, a1 + o.a).replace(/^M[^L]*L/, 'M').replace('Z', ''), 'none', K.o(5)));
      return t + K.ro(...œil, o.r * .3, '#fff', K.o(3.6)) + K.ro(...x2, o.r * .15, E, RIEN) + K.ro(S[0], S[1], 5, E, RIEN); };
    s += OISEAUX.map((o, i) => corps(o, i) + tete(o) + K.ro(o.x + o.g * 6, o.y - 48, 31, '#fff', K.o(4)) + K.t(o.x + o.g * 6, o.y - 46, o.c, 46, { w: 700 })).join('');
    // Un neuvième dort, le bec fermé : son angle est nul. Il ne porte pas de lettre.
    s += K.g(452, 808, F('M34 -24L84 -2Q92 8 80 12L26 0Z', '#2f9e83', '#dddddd') + L('M-10 -4V4M-10 4q-8 2 -12 10M-10 4q2 6 0 12M14 -4V4M14 4q8 2 12 10M14 4q-2 6 0 12', 6, '#b5562a', '#111111') + F('M-52 -44C-50 -92 40 -96 48 -40C50 -8 30 0 0 0C-30 0 -52 -10 -52 -44Z', '#8fd0c2') + F('M-48 -48L-88 -38Q-94 -34 -88 -31L-46 -32Z', '#f2b233') + L('M-88 -35L-46 -40', 4) + L('M-34 -56Q-26 -48 -18 -56', 5) + F('M4 -46C36 -52 52 -28 46 -6C36 -8 30 -12 28 -18C22 -10 14 -14 10 -22C2 -28 0 -38 4 -46Z', '#b5ead5', '#eeeeee')) + K.decor([[-40, -112, 30], [-18, -140, 38], [12, -172, 48]].map(([x, y, z]) => K.t(452 + x, 808 + y, 'z', z, { w: 700, f: nb ? '#777' : '#2f9e83' })).join(''));
    // La solution : le rang de chacun.
    s += FICHE.map((f, i) => { const o = qui(f); return K.corr(K.ro(o.x + o.g * 6, o.y - 48, 37, 'none', K.o(8, '', K.ROUGE)) + K.ro(o.x - o.g * 44, o.y - 84, 24, '#fff', K.o(4, '', K.ROUGE)) + K.t(o.x - o.g * 44, o.y - 82, i + 1, 36, { w: 700, f: K.ROUGE })); }).join('');
    // Le socle : la fiche, puis les mangeoires.
    s += F('M36 1086H1014V1290H36Z', '#fffaf0', '#ffffff') + F('M22 1044H1028V1102H22Z', c('or'), '#eeeeee') + K.t(525, 1074, 'On cherche l’angle…', 42, { w: 600 });
    s += FICHE.map(([t], i) => { const x = i < 3 ? 92 : 516, y = 1138 + (i % 3) * 54; return K.ro(x, y, 23, nb ? '#fff' : c('or'), K.o(3.4)) + K.t(x, y - 1, i + 1, 36, { w: 700 }) + K.t(x + 40, y + 2, t, 42, { w: 500, a: 'start' }); }).join('');
    s += F('M22 1284H1028V1308H22Z', c('or'), '#eeeeee');
    return s + K.cases(1366, { cote: 104, jeu: 38, z: 76, marque: 30, dessin: (x, y, k) => F(`M${x - 13} ${y - 6}H${x + k + 13}L${x + k + 6} ${y + k + 12}H${x - 6}Z`, c('or'), '#eeeeee') + K.r(x, y, k, k, '#fff', 8, K.o(4)) }) + K.pied({ z: 20, w: 600, f: nb ? '#111' : c('creme') }); },
  etapes: ['Un angle aigu est plus petit que l’angle droit, un obtus est plus grand, un angle plat a ses deux côtés alignés.', 'Le droit (petit carré) : F. Le plat : U. Les aigus, du plus petit au plus grand : A, R, O. Les obtus : N, T, C.', 'Le toucan a le plus long bec et le plus petit angle : la longueur des côtés ne compte pas.'] };

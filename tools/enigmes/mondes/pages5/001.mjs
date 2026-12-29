// LE PREMIER WAGON — six calculs sont six trains du grand huit. On n'effectue rien : on choisit l'opération qui se fait la première, et l'on garde la lettre pendue sous son signe.
// Les pièges : partir de la gauche (5 + 3), faire l'addition avant la soustraction (20 − 6 + 9), la multiplication avant la division (24 : 6 × 2), s'arrêter à la parenthèse sans regarder dedans (3 + 4 × 5).
// Unicité : enPremier() lit chaque calcul DESSINÉ et rend toutes les opérations qu'on a le droit de faire d'abord ; il en faut une seule par train. Toujours le premier signe (EOVLDG) ou toujours le dernier (BTIRTN) ne donnent aucun mot ; sur les 216 lectures possibles, une seule est au dictionnaire (avec un T sous 24 : 6 × 2, l'erreur donnait BOUTON).
import { RIEN, enPremier, morceaux, casesEn, pinceau, piste, signe, tourne } from '../outils-5-01.mjs';
// Chaque train : son calcul, la lettre de chaque signe, le rang de son premier wagon (les wagons s'alignent d'un étage à l'autre : les lettres pendent entre les têtes).
const TRAINS = [['5 + 3 × 4', 'EB', 1], ['20 − 6 + 9', 'OT', 0], ['3 × (8 − 5) + 4', 'VUI', 0], ['24 : 6 × 2', 'LR', 1], ['17 − 12 : 3 + 1', 'DOT', 0], ['2 × (3 + 4 × 5)', 'GIN', 0]];
/** Les wagons (« (8 », « 5) ») et les signes qui les attachent. */
const wagons = (t) => { const W = ['']; const S = []; for (const m of morceaux(t)) if (/[+−×:]/.test(m)) { S.push(m); W.push(''); } else W[W.length - 1] += m; return [W, S]; };
const bon = ([t, l]) => { const r = enPremier(t); if (r.length !== 1) throw new Error(`${t} : ${r.length} opérations peuvent partir`); if (wagons(t)[1].length !== l.length) throw new Error('une lettre par signe'); return r[0]; };
export default { nom: 'Le premier wagon', reponse: 'BOULON', dur: 1, maths: ['priorités opératoires : quelle opération effectuer en premier ?'], mecanisme: 'choisir le signe qui part le premier', monde: 'des montagnes russes de bois, le soir, et des passagers qui hurlent', source: '5e, chapitre 1',
  police: 'fredoka', polices: ['bowlby-one'], C: { encre: '#3a1630', ciel: '#ffc46b', bois: '#ffe3b6', rouge: '#d8343f', bleu: '#17868c', jaune: '#ffc83d', creme: '#fff5e2', corr: '#0a55c4' }, NB: { ciel: '#ffffff', bois: '#ffffff', rouge: '#dddddd', bleu: '#e8e8e8', jaune: '#ffffff', creme: '#ffffff' },
  consigne: 'Dans chaque train, quelle opération fait-on en premier ? Écris sa lettre au bout des rails.',
  pouce: 'D’abord les parenthèses, puis × et : ; s’il n’y a que des + et des −, on part de la gauche.',
  verifier: () => TRAINS.map(T => T[1][bon(T)]).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, B = 'bowlby-one', P = pinceau(K, 4), q = K.alea(15), clair = c('creme');
    // Le ciel du soir, son soleil énorme, ses rayons.
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#ffdf94'], [.25, '#ffb14e'], [.55, '#f97b3d'], [1, '#cf3f45']]));
    const SX = 850, SY = 300; if (!nb) s += K.suite(18, i => { const a = Math.PI * 2 * i / 18; return K.p(`M${SX} ${SY}L${n1(SX + 1700 * Math.cos(a - .07))} ${n1(SY + 1700 * Math.sin(a - .07))}L${n1(SX + 1700 * Math.cos(a + .07))} ${n1(SY + 1700 * Math.sin(a + .07))}Z`, '#fff0bd', 'stroke="none" opacity=".2"'); }).join('') + K.ro(SX, SY, 236, '#fff0bd', 'stroke="none" opacity=".5"') + K.ro(SX, SY, 196, '#fff3c9', RIEN);
    else s += K.ro(SX, SY, 196, '#fff', K.o(3, '', '#aaa'));
    // La grande charpente : poteaux, traverses, croix.
    const Y = (i) => 641 + i * 157, bois = (d, e = 11, f = '#ffd79e', g = '#cfcfcf') => K.p(d, 'none', K.o(e, '', nb ? g : f)), PX = K.suite(9, i => -44 + i * 114);
    let ch = ''; for (let r = -1; r < 6; r++) { const y0 = Y(r), y1 = Y(r + 1); PX.slice(0, -1).forEach((x, j) => { if (r < 0 && j < 6) return; ch += bois((r + j) % 2 ? `M${x} ${y0}L${x + 114} ${y1}` : `M${x + 114} ${y0}L${x} ${y1}`, 6, '#f7b777', '#dddddd'); }); }
    ch += PX.map((x, j) => bois(`M${x} ${j < 6 ? Y(0) : 340}V1560`)).join('');
    s += nb ? ch : K.avec('opacity=".85"', ch);
    // La grande bosse, en haut à droite, et le train de décor qui la passe.
    const bosse = piste([[560, 660], [650, 580], [716, 380], [784, 276], [872, 262], [956, 340], [1030, 470], [1100, 540]]), rails = (V, f = c('bois')) => { const L = V.map(p => p.map(n1).join(' ')).join('L'); return K.p('M' + L, 'none', K.o(21)) + K.p('M' + L, 'none', K.o(13, '', f)) + K.p('M' + L, 'none', K.o(3.4, 'stroke-dasharray="3 15"')); };
    s += K.suite(9, i => { const [x, y] = bosse.en(150 + i * 80); return bois(`M${n1(x)} ${n1(y)}V640`, 9); }).join('') + rails(bosse.pts);
    // Un passager, le cou en (0, 0). Tous crient, chacun à sa façon.
    const PEAU = ['#ffd0a8', '#a9653f', '#f2b27f', '#ffdcc0', '#7d4a30'], bras = (d, f) => P.T(d, 10, f, '#ffffff', 3);
    const casquette = () => P.F('M-17 6Q-17 -12 0 -12Q17 -12 17 6ZM-17 6Q-30 8 -30 2L-17 0Z', '#d8343f', '#ddd', 3), crie = (i, k = 1) => { const peau = PEAU[i % 5], h = ['#6b2a1c', '#241626', '#e9a13a', '#a8302c', '#3a2438'][(i * 2) % 5], habit = ['#17868c', '#fff5e2', '#d8343f', '#ffc83d'][i % 4], t = i % 6, w = 3, fin = K.o(w);
      let r = bras(i % 3 ? 'M-13 -2L-31 -30' : 'M-13 -2Q-34 -6 -36 -28', habit) + bras(i % 2 ? 'M13 -2L31 -30' : 'M13 -2Q34 -10 30 -32', habit) + K.ro(i % 3 ? -33 : -37, -33, 7, nb ? '#fff' : peau, fin) + K.ro(i % 2 ? 33 : 31, -35, 7, nb ? '#fff' : peau, fin) + P.F('M-19 14Q-20 -8 0 -8Q20 -8 19 14Z', habit, '#fff', w);
      if (t === 0) r += P.F('M-20 -24C-44 -34 -52 -22 -62 -30C-54 -8 -34 -6 -18 -10Z', h, '#777', w); if (t === 4) r += P.F('M-14 -40C-34 -56 -44 -44 -58 -52C-52 -34 -34 -26 -18 -28Z', h, '#777', w);
      r += K.ro(0, -23, 20, nb ? '#fff' : peau, fin);
      r += [() => P.F('M-20 -24Q-18 -46 2 -45Q22 -43 20 -26Q8 -34 0 -34Q-12 -34 -20 -24Z', h, '#777', w), () => P.F('M-20 -28L-26 -46L-14 -40L-8 -54L0 -42L10 -54L13 -40L26 -44L20 -28Q0 -38 -20 -28Z', h, '#777', w), () => P.F('M-21 -32Q-14 -47 4 -44Q18 -42 20 -30Q0 -36 -21 -32Z', '#fff5e2', '#fff', w) + (i === 2 ? K.g(-16, -60, casquette(), 1, -18) : K.g(3, -37, casquette(), 1.12)), () => P.D('M-14 -8Q-7 -15 0 -9Q7 -15 14 -8', 6, h, '#777') + P.D('M-19 -34l-4 -8M19 -34l4 -8', 4, h, '#777'), () => P.F('M-20 -24Q-20 -46 0 -46Q20 -46 20 -24Q0 -38 -20 -24Z', h, '#777', w), () => P.F('M-18 -32C-34 -40 -40 -22 -30 -10C-22 -10 -18 -20 -18 -32Z', '#a9653f', '#bbb', w) + P.F('M18 -32C34 -40 40 -22 30 -10C22 -10 18 -20 18 -32Z', '#a9653f', '#bbb', w)][t]();
      r += (i % 4 === 3 ? K.p('M-13 -29l8 4l-8 4M13 -29l-8 4l8 4', 'none', K.o(3)) : K.ro(-8, -26, 5.6, '#fff', K.o(2.2)) + K.ro(8, -26, 5.6, '#fff', K.o(2.2)) + K.ro(-7, -26, 2.4, E, RIEN) + K.ro(9, -26, 2.4, E, RIEN)) + (t === 3 ? '' : K.ov(0, -12, 6.5, 7, nb ? '#333' : '#7a1626', K.o(2.4))) + (t === 5 ? K.ov(0, -20, 5, 3.6, E, RIEN) : ''); return K.g(0, 0, r, k); };
    // Un wagon, le rail en (0, 0) ; t : ce qu'on lit sur son flanc ; tete, queue : le premier et le dernier.
    const wagon = (t, i, f, tete, queue) => crieAu(i) + (tete ? P.F('M44 -70Q82 -62 80 -24Q78 -12 60 -12H40Z', f, '#ddd') + K.ro(68, -38, 8, nb ? '#fff' : '#fff3c9', K.o(3)) : '') + (queue ? P.F('M-44 -70Q-76 -78 -82 -92Q-74 -40 -52 -12H-40Z', f, '#ddd') : '') + P.F('M-55 -74Q-60 -10 -44 -10H44Q60 -10 55 -74Q54 -82 46 -82H-46Q-54 -82 -55 -74Z', f, '#dddddd', 4.4) + K.r(-47, -77, 94, 62, clair, 12, K.o(3)) + [-30, 30].map(x => K.ro(x, -5, 10, nb ? '#fff' : '#ffc83d', K.o(3.4)) + K.ro(x, -5, 3, E, RIEN)).join('') + (t ? K.t(0, -45, t, 50, { w: 700 }) : '');
    const crieAu = (i) => K.g(0, -92, crie(i), .92), teintes = ['#17868c', '#d8343f', '#8d3a86', '#17868c', '#d8343f', '#8d3a86'];
    // Le train de décor passe la bosse.
    s += [298, 410, 522].map((d, i) => { const [x, y, a] = bosse.en(d); return K.g(x, y - 8, wagon('', i + 1, '#d8343f', i === 2, i === 0) + P.F('M0 -62l6 11l12 2l-9 9l2 12l-11 -6l-11 6l2 -12l-9 -9l12 -2Z', '#ffc83d', '#fff', 3), .86, a); }).join('');
    // La tour d'arrivée : une fenêtre par étage.
    s += plate2(K) + P.F('M842 1580V520H1000V1580Z', '#17868c', '#eeeeee', 5) + (nb ? '' : K.p('M842 1580V520H862V1580Z', '#0f6c72', RIEN)) + P.F('M818 524Q880 508 921 442Q962 508 1024 524Z', '#d8343f', '#dddddd', 5) + K.li(921, 442, 921, 398, 6) + P.F('M921 400L976 414L921 430Z', '#ffc83d', '#fff', 3.4);
    // Les six étages : rails, trains, lettres pendues aux attaches.
    const PAS = 172, X0 = 132, onde = (i) => piste(K.suite(9, j => [-50 + j * 114, Y(i) + (j === 8 ? 0 : 9 * Math.sin(j * 1.35 + i * 1.7))])), aX = (V, x) => { const p = V.pts.findIndex(p => p[0] >= x), [a, b] = V.pts[p], [u, v] = V.pts[p - 4]; return [x, b, Math.atan2(b - v, a - u) * 180 / Math.PI]; };
    let lettres = ''; TRAINS.forEach((T, i) => { const [W, S] = wagons(T[0]), V = onde(i), x0 = X0 + T[2] * PAS, b = bon(T); s += rails(V.pts.filter(p => p[0] < 852)) + P.F(`M832 ${Y(i) - 34}h14v44h-14Z`, '#ffc83d', '#fff', 3.4);
      S.forEach((o, j) => { const [x, y] = aX(V, x0 + (j + .5) * PAS); s += K.li(x - 40, y - 34, x + 40, y - 34, 9); lettres += P.F(`M${x - 28} ${n1(y - 24)}H${x + 28}V${n1(y + 38)}Q${x + 28} ${n1(y + 44)} ${x + 22} ${n1(y + 44)}H${x - 22}Q${x - 28} ${n1(y + 44)} ${x - 28} ${n1(y + 38)}Z`, '#ffc83d', '#fff', 3.8) + K.t(x, y + 16, T[1][j], 48, { w: 700 }) + K.ro(x, y - 46, 29, '#ffffff', K.o(4)) + signe(K, x, y - 46, o, 15) + (j === b ? K.corr(K.p(`M${x - 39} ${n1(y - 46)}a39 39 0 0 1 78 0V${n1(y + 54)}H${x - 39}Z`, 'none', K.o(8, '', K.ROUGE))) : ''); });
      s += W.map((w, j) => { const [x, y, a] = aX(V, x0 + j * PAS); return K.g(x, y - 9, wagon(w, i * 3 + j + (i > 2 ? 1 : 0), teintes[i], j === W.length - 1, !j), 1, a); }).join(''); });
    s += lettres;
    // Le sol, ses buissons.
    s += P.F('M-40 1640V1500Q0 1476 40 1496Q90 1474 130 1498H920Q960 1474 1000 1498Q1040 1482 1090 1500V1640Z', '#5a1c3c', '#ffffff', 4);
    // Le titre, qui prend la pente.
    const ti = (x, y, t, z, a) => tourne(a, x, y, (nb ? '' : K.decor(K.t(x + 7, y + 9, t, z, { F: B, a: 'start', f: '#7c1f3a', q: 'stroke="#7c1f3a" stroke-width="12" stroke-linejoin="round"' }))) + K.t(x, y, t, z, { F: B, a: 'start', f: nb ? '#fff' : clair, q: `stroke="${E}" stroke-width="13" stroke-linejoin="round" paint-order="stroke"` }));
    s += ti(74, 116, 'LE PREMIER', 66, -3) + ti(74, 222, 'WAGON', 122, -3);
    // Le numéro, ballon qui s'échappe ; la difficulté, trois fanions.
    s += P.D('M940 156Q928 180 944 204', 3.4, E) + P.F('M940 154l-10 12h20Z', '#d8343f', '#ddd', 3) + K.ro(940, 98, 56, nb ? '#fff' : '#d8343f', K.o(4.4)) + (nb ? '' : K.p('M908 82Q914 60 936 56', 'none', K.o(6, '', '#ff9c8d'))) + K.t(940, 101, K.n, 66, { F: B, f: nb ? '#111' : clair }) + K.p('M640 56Q730 84 826 60', 'none', K.o(4)) + K.points(674, 68, { pas: 58, signe: (x, y, p) => P.F(`M${x - 19} ${y - 4}H${x + 19}L${x} ${y + 36}Z`, p ? '#d8343f' : '#fff5e2', p ? '#111' : '#fff', 3.6) });
    // La consigne, sur une planche peinte.
    s += tourne(-1, 360, 385, (nb ? '' : K.r(68, 286, 600, 200, '#7c1f3a', 14, 'stroke="none" opacity=".45"')) + K.r(60, 276, 600, 200, clair, 14, K.o(5)) + [[78, 294], [642, 294], [78, 458], [642, 458]].map(([x, y]) => K.ro(x, y, 5, nb ? '#fff' : '#ffc83d', K.o(2.4))).join('')) + K.consigne(82, 278, 556, 194, { z: 42, w: 600, lh: 1.14, a: 'center', v: 'center' });
    return s + casesEn(K, TRAINS.map((_, i) => [869, Y(i) - 92]), 104, { F: 'fredoka', dessin: (x, y, w) => K.r(x - 9, y - 9, w + 18, w + 18, nb ? '#fff' : '#ffc83d', 14, K.o(4)) + K.r(x, y, w, w, '#ffffff', 8, K.o(4)) }) + K.pied({ z: 20, w: 600, f: nb ? '#111' : '#ffe3b6' }); },
  etapes: ['5 + 3 × 4 : la multiplication passe avant l’addition (B). 20 − 6 + 9 : seulement des + et des −, on part de la gauche (O).', '3 × (8 − 5) + 4 : la parenthèse (U). 24 : 6 × 2 : de gauche à droite, donc la division (L). 17 − 12 : 3 + 1 : la division (O).', '2 × (3 + 4 × 5) : dans la parenthèse, le × passe avant le + (N). Sous les rails, il traîne… un BOULON !'] };
/** L'ombre de la tour. */
const plate2 = (K) => K.nb ? '' : K.p('M828 1580V540H846V1580Z', '#7c1f3a', 'stroke="none" opacity=".25"');

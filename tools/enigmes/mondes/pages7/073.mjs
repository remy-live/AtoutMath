// RIEN NE PENCHE — cinq balances en équilibre, des sacs de même masse x et des enclumes marquées. On enlève la même chose des deux côtés, puis on partage.
// Les pièges, tous sur la frise : oublier de partager (2x = 12, donc 12), ajouter au lieu d'enlever (17 + 5 = 22, 11 par sac ; 14 + 4 = 18, 9 par sac), partager trop tôt.
// Unicité : verifier() écrit l'équation de chaque balance à partir des sacs et des enclumes DESSINÉS et la résout ; une seule case de la frise porte ce nombre. Aucun mélange avec les fausses lettres ne fait un autre mot (essayé sur le dictionnaire).
import { RIEN, boucle, crayon, dit, doux, lit, note, pastille, rect, signes, solution, suite, titre } from '../outils-7-08.mjs';
// Un plateau : [combien de sacs, l'enclume en kg, ou 0].
const BALANCES = [[[2, 5], [0, 17]], [[3, 4], [1, 14]], [[1, 9], [2, 1]], [[0, 15], [4, 3]], [[3, 2], [2, 9]]];
const FRISE = [...'ERNIMOCDTFG'].map((l, i) => [i + 2, l]);
const cote = ([n, k]) => [n ? n + 'x' : '', k ? String(k) : ''].filter(Boolean).join(' + '), trouve = (B) => solution(B.map(cote).join(' = '));
export default { nom: 'Rien ne penche', reponse: 'MICRO', dur: 1, maths: ['résoudre ax + b = c et ax + b = cx + d avec une balance'], mecanisme: 'vider les deux plateaux pareillement', monde: 'l’étal d’un marché aux enclumes, tenu par un rhinocéros très fort et très doux', source: '4e, chapitre 8',
  police: 'rubik', polices: ['luckiest-guy', 'barlow-condensed'], C: { encre: '#2b2233', fond: '#ffe08a', fond2: '#ffd565', rouge: '#ec5a3c', creme: '#fff9ea', fer: '#46536f', fer2: '#5f6f92', sac: '#efc48a', sac2: '#d9a362', bois: '#b8703c', rhino: '#a9b4c6', rhino2: '#8f9bb0', vert: '#2f8f7a', corr: '#c8003c' },
  NB: { fond: '#ffffff', fond2: '#ffffff', rouge: '#ffffff', creme: '#ffffff', fer: '#ffffff', fer2: '#dddddd', sac: '#ffffff', sac2: '#e2e2e2', bois: '#dddddd', rhino: '#ffffff', rhino2: '#dddddd', vert: '#ffffff' },
  consigne: 'Chaque balance est en équilibre. Sur une même balance, tous les sacs ont la même masse : <i style="margin-right:.08em">x</i> kg. Trouve <i style="margin-right:.08em">x</i> et écris sa lettre.',
  pouce: 'Enlève la même chose des deux côtés : la balance reste en équilibre. Que reste-t-il ?',
  verifier: () => BALANCES.map(b => lit(FRISE, trouve(b))).join(''),
  marque: (K, i) => pastille(K, 0, 0, i + 1, 27, { f: '#fff9ea', w: 800, z: 38 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = cr;
    let s = K.fond(c('fond')) + C(K.ro(800, 470, 330, c('fond2'), RIEN));
    // ── Le marchand, derrière son étal. ──
    s += rhino(808, 446) + C(K.r(560, 688, 560, 14, '#2b2233', 0, `${RIEN} opacity=".16"`)) + Fq(566, 660, 560, 30, c('bois'), 6) + K.li(660, 690, 660, 706, 5) + K.li(960, 690, 960, 706, 5) + Fq(612, 704, 396, 62, c('creme'), 8) + K.decor(K.t(810, 739, 'Satisfait ou écrasé', 37, { F: 'luckiest-guy', f: nb ? '#111' : c('rouge') }));
    // ── L'auvent rayé : le titre est cousu dessus. ──
    s += suite(11, i => F(`M${-25 + i * 100} -40H${75 + i * 100}V186Q${75 + i * 100} 226 ${25 + i * 100} 226Q${-25 + i * 100} 226 ${-25 + i * 100} 186Z`, i % 2 ? c('creme') : c('rouge'), '#ffffff', 4)).join('') + C(K.r(-40, 180, 1130, 9, '#2b2233', 0, `${RIEN} opacity=".12"`));
    s += F('M58 40H806L822 104L806 168H58L42 104Z', c('creme'), '#ffffff', 5) + K.t(424, 114, 'Rien ne penche', 98, { F: 'luckiest-guy', f: nb ? '#111' : c('rouge') });
    s += enclume(912, 176, 128, K.n, 50) + signes(K, 860, 72, 46, (p) => F('M-17 18Q-20 -8 -7 -10L-10 -18H10L7 -10Q20 -8 17 18Z', p ? c('sac2') : '#ffffff', p ? '#444444' : '#ffffff', 3.4));
    s += K.consigne(66, 252, 560, 270, { z: 42, w: 500, lh: 1.16 });
    // ── Les cinq balances. ──
    const P = [[286, 660], [286, 890], [764, 890], [286, 1122], [764, 1122]];
    s += BALANCES.map((b, i) => balance(b, i, ...P[i])).join('');
    // ── La frise, les cases. ──
    s += A('M-40 1186H1090V1640H-40Z', c('vert')) + D('M-40 1186H1090', 5);
    const w = 918 / 11, y0 = 1202, V = BALANCES.map(trouve); s += Fq(66, y0, 918, 100, c('creme'), 12);
    s += FRISE.map(([n, l], i) => { const x = 66 + w * (i + .5), bon = V.some(v => v[0] === n && v[1] === 1); return (i ? K.li(66 + w * i, y0, 66 + w * i, y0 + 100, 3) : '') + K.t(x, y0 + 30, n, 40, { w: 600 }) + K.t(x, y0 + 73, l, 46, { w: 800, f: nb ? '#111' : '#c23a1e' }) + (bon ? K.corr(K.r(x - 37, y0 + 5, 74, 90, 'none', 10, K.o(7, '', nb ? '#555' : K.ROUGE))) : ''); }).join('');
    s += K.cases(1374, { cote: 106, jeu: 60, rx: 12, marque: 35, z: 80, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 12, K.o(4)) });
    return s + K.pied({ w: 500, z: 19, f: nb ? '#111' : c('creme') });
    /** Une balance de niveau : le fléau en y, un plateau de chaque côté, le numéro sur le pied. */
    function balance([g, d], i, x, y) { const v = trouve(BALANCES[i]); let q = C(K.ov(x, y + 52, 96, 9, '#2b2233', `${RIEN} opacity=".18"`));
      q += F(`M${x - 62} ${y + 52}Q${x - 30} ${y + 44} ${x - 20} ${y}H${x + 20}Q${x + 30} ${y + 44} ${x + 62} ${y + 52}Z`, c('bois')) + Fq(x - 220, y - 12, 440, 18, c('rouge'), 9, '#ffffff', 4) + Fq(x - 220, y - 30, 198, 18, c('creme'), 8, '#ffffff', 4) + Fq(x + 22, y - 30, 198, 18, c('creme'), 8, '#ffffff', 4);
      q += plateau(g, x - 119, y - 30) + plateau(d, x + 119, y - 30) + pastille(K, x, y + 20, i + 1, 28, { f: '#fff9ea', w: 800, z: 40 });
      return q + note(K, x + (i ? 146 : 146), y + 38, 'x = ' + dit(v), 40, { w: 800 }); }
    /** Les sacs en tas, l'enclume à côté. */
    function plateau([n, k], x, y) { const S = 53, bas = n > 2 ? 2 : n, larg = bas * S, tot = larg + (n && k ? 2 : 0) + (k ? 98 : 0), x0 = x - tot / 2; let q = '';
      const X = [[S / 2, 0], [S * 1.5, 0], ...(n === 3 ? [[S, 1]] : [[S / 2, 1], [S * 1.5, 1]])];
      for (let j = n - 1; j >= 0; j--) q += sac(x0 + X[j][0], y - X[j][1] * 56); if (k) q += enclume(x0 + larg + (n ? 2 : 0) + 51, y, 98, k + ' kg', 38); return q; }
    function sac(x, y) { return F(`M${x - 25} ${y}Q${x - 36} ${y - 36} ${x - 12} ${y - 47}L${x - 17} ${y - 60}Q${x} ${y - 54} ${x + 17} ${y - 60}L${x + 12} ${y - 47}Q${x + 36} ${y - 36} ${x + 25} ${y}Z`, c('sac')) + D(`M${x - 12} ${y - 47}H${x + 12}`, 5, '#a8551f') + K.t(x - 1, y - 23, '<tspan font-style="italic">x</tspan>', 38, { w: 700, f: nb ? '#111' : '#2b2233' }); }
    /** Une enclume : la table et sa corne, la taille, le pied. (x, y) : le milieu du pied. */
    function enclume(x, y, l, t, z) { const k = l / 118; return F(`M${x - 40 * k} ${y}Q${x - 36 * k} ${y - 14 * k} ${x - 18 * k} ${y - 16 * k}V${y - 24 * k}H${x + 26 * k}V${y - 16 * k}Q${x + 40 * k} ${y - 14 * k} ${x + 44 * k} ${y}Z`, c('fer2')) + F(`M${x - 62 * k} ${y - 70 * k}Q${x - 58 * k} ${y - 32 * k} ${x - 30 * k} ${y - 22 * k}H${x + 58 * k}V${y - 76 * k}H${x - 40 * k}Z`, c('fer')) + O(`M${x - 38 * k} ${y - 74 * k}H${x + 56 * k}V${y - 69 * k}H${x - 44 * k}Z`, '#8c9cc0') + K.t(x + 6 * k, y - (z < 45 ? 51 : 50) * k, t, z, { w: 700, F: z < 45 ? 'barlow-condensed' : 'rubik', f: nb ? '#111' : '#ffffff' }); }
    /** Le marchand : un rhinocéros de profil, une enclume en équilibre sur la corne. */
    function rhino(x, y) { const R = c('rhino'), R2 = c('rhino2'); let g = '';
      // Le tablier rayé et le bras.
      g += F(`M${x - 96} ${y + 240}C${x - 104} ${y + 120} ${x - 60} ${y + 58} ${x + 30} ${y + 40}C${x + 130} ${y + 30} ${x + 210} ${y + 90} ${x + 230} ${y + 240}Z`, R) + F(`M${x - 66} ${y + 240}C${x - 70} ${y + 170} ${x - 40} ${y + 108} ${x + 18} ${y + 92}H${x + 96}C${x + 132} ${y + 130} ${x + 140} ${y + 190} ${x + 138} ${y + 240}Z`, c('creme')) + K.dans('tab', `<path d="M${x - 66} ${y + 240}C${x - 70} ${y + 170} ${x - 40} ${y + 108} ${x + 18} ${y + 92}H${x + 96}C${x + 132} ${y + 130} ${x + 140} ${y + 190} ${x + 138} ${y + 240}Z"/>`, suite(5, i => K.r(x - 60 + i * 44, y + 80, 18, 200, nb ? '#eeeeee' : c('rouge'), 0, RIEN)).join('')) + K.p(`M${x - 66} ${y + 240}C${x - 70} ${y + 170} ${x - 40} ${y + 108} ${x + 18} ${y + 92}H${x + 96}C${x + 132} ${y + 130} ${x + 140} ${y + 190} ${x + 138} ${y + 240}`, 'none', K.o(4));
      // La tête, vers la gauche : front, creux, museau, deux cornes, deux oreilles.
      g += F(`M${x + 78} ${y - 78}C${x + 60} ${y - 128} ${x + 90} ${y - 146} ${x + 104} ${y - 130}C${x + 118} ${y - 112} ${x + 112} ${y - 88} ${x + 100} ${y - 70}Z`, R2);
      g += F(`M${x - 128} ${y - 30}C${x - 150} ${y - 74} ${x - 152} ${y - 112} ${x - 140} ${y - 142}C${x - 112} ${y - 120} ${x - 92} ${y - 88} ${x - 82} ${y - 56}Z`, c('creme')) + F(`M${x - 64} ${y - 62}Q${x - 66} ${y - 92} ${x - 54} ${y - 106}Q${x - 34} ${y - 86} ${x - 26} ${y - 66}Z`, c('creme'));
      g += F(boucle([[x - 144, y + 12], [x - 134, y - 30], [x - 92, y - 58], [x - 40, y - 66], [x + 20, y - 84], [x + 90, y - 82], [x + 140, y - 30], [x + 150, y + 40], [x + 110, y + 96], [x + 40, y + 100], [x - 20, y + 78], [x - 80, y + 82], [x - 130, y + 62]]), R);
      g += F(`M${x + 26} ${y - 74}C${x + 4} ${y - 124} ${x + 28} ${y - 146} ${x + 44} ${y - 134}C${x + 64} ${y - 116} ${x + 64} ${y - 92} ${x + 56} ${y - 70}Z`, R) + O(`M${x + 34} ${y - 82}C${x + 22} ${y - 112} ${x + 32} ${y - 126} ${x + 40} ${y - 120}C${x + 52} ${y - 108} ${x + 52} ${y - 94} ${x + 48} ${y - 80}Z`, '#e9a7a0');
      g += cr.oeil(x - 28, y - 14, 17, -.6, .5) + D(`M${x - 48} ${y - 40}Q${x - 28} ${y - 52} ${x - 8} ${y - 38}`, 6) + D(`M${x - 122} ${y + 2}q6 8 14 2`, 5) + D(`M${x - 138} ${y + 40}C${x - 110} ${y + 56} ${x - 70} ${y + 52} ${x - 46} ${y + 30}`, 5) + O(`M${x - 40} ${y + 16}a20 13 0 1 0 40 0a20 13 0 1 0 -40 0Z`, '#f09a8c', 'opacity=".55"') + D(`M${x + 104} ${y - 10}Q${x + 96} ${y + 30} ${x + 70} ${y + 52}M${x + 124} ${y + 6}Q${x + 118} ${y + 50} ${x + 90} ${y + 74}`, 4, R2, '#999999');
      return g + K.g(x - 142, y - 138, enclume(0, 0, 70, '', 10), 1, -7); } },
  etapes: ['On enlève la même chose des deux côtés, l’équilibre reste.', 'Balance 1 : 2<i>x</i> + 5 = 17, donc 2<i>x</i> = 12 et <i>x</i> = 6 (M). Balance 2 : 3<i>x</i> + 4 = <i>x</i> + 14, donc 2<i>x</i> = 10 et <i>x</i> = 5 (I). Balance 3 : <i>x</i> + 9 = 2<i>x</i> + 1, donc <i>x</i> = 8 (C).', 'Balance 4 : 15 = 4<i>x</i> + 3, donc 4<i>x</i> = 12 et <i>x</i> = 3 (R). Balance 5 : 3<i>x</i> + 2 = 2<i>x</i> + 9, donc <i>x</i> = 7 (O). Le mot : MICRO.'] };

// LA PERRUQUE ÉLECTRIQUE — six bouteilles de Leyde pleines de charges + et − : un + et un − s'annulent, on les barre par deux ; ce qui reste, avec son signe, se cherche dans le tableau. C'est (+7) + (−4) = +3.
// Les pièges : oublier le signe de ce qui reste (OSAUL), compter toutes les charges (11, hors du tableau) ; quand tout s'annule, il reste 0, qui a sa lettre aussi.
// Unicité : verifier() compte les jetons DESSINÉS, exige cinq restes différents et présents dans le tableau, et que l'exemple n'en donne aucun.
import { nb as dit } from '../maths.mjs'; import { doux, oval, pinceau, unique, volute } from '../outils-5-04.mjs';
const TABLEAU = [...'LRONTAIUCSE'], de = (v) => TABLEAU[v + 5]; // de −5 à +5
const BOUTEILLES = ['+-+ +-+ -+', '++-++-+-+-+', '-+--+--+--', '+--+-++-+-', '--+-+-+--+', '++-++++-+-+'].map(b => [...b.replace(/ /g, '')]), reste = (B) => B.filter(c => c === '+').length - B.filter(c => c === '-').length;
export default { nom: 'La perruque électrique', reponse: 'CRANE', dur: 1, maths: ['additionner deux nombres de signes contraires'], mecanisme: 'barrer les + et les − par deux', monde: 'un cabinet de physique au siècle des perruques, en gravure', source: '5e, chapitre 4',
  police: 'im-fell-english', polices: ['fredericka-the-great', 'stix-two-text'], C: { encre: '#1d1a26', papier: '#f6ebd3', bleu: '#2f62ff', bleu2: '#bcd0ff', laiton: '#dba842', rose: '#f3b7a6', poudre: '#fffaf0', corr: '#d3123f' }, NB: { papier: '#ffffff', bleu: '#111111', bleu2: '#ececec', laiton: '#e2e2e2', rose: '#ffffff', poudre: '#ffffff' },
  consigne: 'Un plus et un moins s’annulent : barre-les par deux. Combien en reste-t-il, et de quel signe ? Écris la lettre donnée par le tableau.', pouce: 'Il reste toujours des charges d’un seul signe… ou plus rien du tout. Et rien, c’est zéro.',
  verifier: () => { const [ex, ...R] = BOUTEILLES.map(reste); unique(R, 'reste'); if (R.includes(ex)) throw new Error('l’exemple donne une lettre'); return R.map(v => { if (!de(v)) throw new Error('hors du tableau'); return de(v); }).join(''); },
  marque: (K, i) => K.t(0, 0, 'n° ' + (i + 1), 38, { F: 'stix-two-text', w: 600 }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, G = 'fredericka-the-great', M = 'stix-two-text', { F, Q } = pinceau(K, 3.4), n1 = K.n1, q = K.alea(32), PA = c('papier'), LA = c('laiton'), B = c('bleu'), h = K.hachures('h1', E, { pas: 7, e: 1.5, a: 45 }), h2 = K.hachures('h2', E, { pas: 6, e: 1.6, a: -45 }), rien = '', o = K.o;
    /** Une forme gravée : l'aplat, un croissant de hachures en bas à droite, le trait. */
    let N = 0; const grav = (d, f, dx = 12, dy = 7, e = 3.6, H = h) => { const id = 'g' + N++; return K.dans(id, `<path d="${d}"/>`, K.p(d, f, rien) + K.p(d, H, rien) + `<g transform="translate(${-dx} ${-dy})">${K.p(d, f, rien)}</g>`) + K.p(d, 'none', o(e)); };
    let s = K.fond(PA) + K.grain(.1, '#7a5a2a', { fin: .7 });
    // Les rayons de l'étincelle, tirés à la règle comme dans les vieilles planches.
    const SX = 800, SY = 236; s += K.dans('ciel', '<rect x="-30" y="-30" width="1110" height="590"/>', K.suite(120, i => { const a = i * Math.PI / 60, r = 236 + (i % 2) * 34 + (i % 5) * 9; return K.li(SX + r * Math.cos(a), SY + r * .98 * Math.sin(a), SX + 1100 * Math.cos(a), SY + 1100 * Math.sin(a), i % 2 ? 1.3 : 2, `opacity="${nb ? .3 : .28}"`); }).join('')) + K.r(-30, -30, 780, 592, K.degrade('voile', [[0, PA, 1], [.8, PA, 1], [1, PA, 0]], 0), 0, rien);
    // Le savant, foudroyé et ravi.
    s += K.g(SX, SY + 128, savant(K, grav, { h, h2 }));
    // Les éclairs.
    const ecl = (x, y, a, k = 1) => K.g(x, y, K.p('M8 -34L-18 6H-2L-10 36L20 -8H4L16 -34Z', nb ? '#fff' : B, o(3.4)), k, a); s += ecl(636, 74, 18, 1) + ecl(706, 40, 8, .8) + ecl(916, 44, -14, .8) + ecl(966, 92, -26, .95);
    // Le titre, le numéro, la difficulté.
    s += K.t(66, 116, 'La perruque', 88, { F: G, a: 'start' }) + K.t(68, 222, 'électrique', 116, { F: G, a: 'start', f: nb ? '#111' : B });
    // La consigne.
    s += K.consigne(68, 300, 560, 260, { z: 43, lh: 1.17 });
    // La table du cabinet : une tablette pour chaque rangée.
    const RY = [716, 1004], RX = [218, 525, 832], tab = (y) => K.r(-30, y, 1110, 20, nb ? '#fff' : '#a8703c', 0, o(4)) + K.r(-30, y + 5, 1110, 15, h, 0, rien) + (nb ? '' : K.r(-30, y + 20, 1110, 10, '#7a4a24', 0, rien) + K.li(-30, y + 30, 1080, y + 30, 3)); s += tab(RY[0] + 106) + tab(RY[1] + 106);
    const jeton = (x, y, v, barre) => K.ro(x, y, 24.5, nb ? '#fff' : v === '+' ? '#fff' : c('bleu2'), o(3.6)) + K.p(v === '+' ? `M${x - 13} ${y}h26M${x} ${y - 13}v26` : `M${x - 13} ${y}h26`, 'none', o(6.4)) + (barre ? K.p(`M${x - 24} ${y + 24}L${x + 24} ${y - 24}`, 'none', o(6, '', nb ? '#777' : '#c2410c')) : '');
    const BX = 134, HT = -84, HB = 100;
    const bouteille = (J, i) => { const X = RX[i % 3], Y = RY[i / 3 | 0], ex = !i, verre = `M-${BX} ${HT + 62}C-${BX} ${HT + 14} -${BX - 26} ${HT} -56 ${HT}H56C${BX - 26} ${HT} ${BX} ${HT + 14} ${BX} ${HT + 62}V${HB - 34}Q${BX} ${HB} ${BX - 34} ${HB}H-${BX - 34}Q-${BX} ${HB} -${BX} ${HB - 34}Z`; let g = '';
      g += grav(oval(0, HT - 34, 14), LA, 6, 4, 3.4) + grav(`M-34 ${HT - 8}L-30 ${HT - 22}H30L34 ${HT - 8}Z`, nb ? '#fff' : '#c98b56', 8, 4, 3.4) + (ex ? '' : K.t(100, HT - 25, 'n° ' + i, 42, { F: M, w: 600 }));
      if (ex) g += K.t(120, HT - 27, 'exemple', 38);
      g += K.p(verre, '#fff', rien) + K.dans('foil' + i, `<path d="${verre}"/>`, K.p(`M-140 ${HB - 40}Q0 ${HB - 24} 140 ${HB - 40}V${HB + 4}H-140Z`, nb ? '#e6e6e6' : LA, o(3)) + K.p(`M-140 ${HB - 40}Q0 ${HB - 24} 140 ${HB - 40}V${HB + 4}H-140Z`, h, rien)) + K.p(verre, 'none', o(4.8)) + K.p(`M-${BX - 9} ${HT + 74}V${HT + 62}C-${BX - 9} ${HT + 24} -${BX - 34} ${HT + 10} -64 ${HT + 9}`, 'none', o(4, '', nb ? '#bbb' : '#a9bff5')) + K.r(-52, HT - 10, 104, 13, '#fff', 6, o(3.6));
      // trois rangées de quatre jetons au plus ; en exemple, on barre les − et autant de +
      const P = J.map((v, j) => { const r = j / 4 | 0, n = Math.min(4, J.length - r * 4); return [(j % 4 - (n - 1) / 2) * 60, HT + 38 + r * 54 + (J.length <= 8 ? 20 : 0), v]; }); let mo = J.filter(v => v === '-').length, pl = Math.min(mo, J.length - mo); mo = pl; g += P.map(([x, y, v]) => { const b = v === '+' ? pl-- > 0 : mo-- > 0; return jeton(x, y, v, ex && b) + (!ex && b ? K.corr(K.p(`M${n1(x - 24)} ${n1(y + 24)}L${n1(x + 24)} ${n1(y - 24)}`, 'none', o(6, '', K.ROUGE))) : ''); }).join('');
      return K.g(X, Y, g); };
    s += BOUTEILLES.map(bouteille).join('');
    // L'étiquette de chaque bouteille, sur la tablette : celle de l'exemple est remplie.
    s += BOUTEILLES.map((J, i) => { const X = RX[i % 3], Y = RY[i / 3 | 0] + 108, p = J.filter(v => v === '+').length, v = reste(J), w = i ? 62 : 150; return K.p(`M${X - w} ${Y - 14}H${X + w}V${Y + 46}H${X - w}Z`, '#fff', o(3.6)) + (i ? K.t(X - 40, Y + 17, '=', 40, { F: M, w: 600 }) + K.corr(K.t(X + 16, Y + 17, dit(v, true), 42, { F: M, w: 700, f: K.ROUGE })) : K.t(X, Y + 17, `(+${p}) + (−${J.length - p}) = ${dit(v, true)}`, 37, { F: M, w: 600 })); }).join('');
    // Le tableau de laiton : onze nombres, onze lettres.
    const EX = 69, ew = 83, EY = 1186; s += grav(doux([[EX - 18, EY - 12], [EX + 11 * ew + 17, EY - 12], [EX + 11 * ew + 17, EY + 124], [EX - 18, EY + 124]], 20), LA, 9, 7, 4.4);
    s += TABLEAU.map((l, i) => { const x = EX + i * ew, v = i - 5; return K.r(x, EY, ew, 48, v ? (nb ? '#fff' : '#fff6df') : nb ? '#ddd' : '#ffd97a', 0, o(3)) + K.t(x + ew / 2, EY + 25, dit(v, true), 39, { F: M, w: 600 }) + K.r(x, EY + 48, ew, 64, '#fff', 0, o(3)) + K.t(x + ew / 2, EY + 82, l, 54, { F: M, w: 700 }); }).join('');
    s += BOUTEILLES.slice(1).map(J => K.corr(K.r(EX + (reste(J) + 5) * ew + 4, EY + 4, ew - 8, 104, 'none', 10, o(7, '', K.ROUGE)))).join('');
    // Le cartouche : numéro et difficulté, trois petites ampoules de verre… trois éclairs.
    s += grav(oval(152, 1412, 82, 58), nb ? '#fff' : '#fff6df', 7, 5, 4.4) + K.p(oval(152, 1412, 72, 48), 'none', o(2)) + K.t(152, 1398, K.n, 60, { F: G }) + K.points(124, 1438, { pas: 28, signe: (x, y, p) => K.p(`M${x + 5} ${y - 13}L${x - 8} ${y + 2}H${x}L${x - 5} ${y + 14}L${x + 9} ${y - 3}H${x + 1}Z`, p ? (nb ? '#111' : B) : '#fff', o(2.4)) });
    return s + K.cases(1366, { cote: 112, jeu: 28, x: 618, marque: 25, F: M, z: 78, dessin: (x, y, k) => K.r(x + 7, y + 7, k, k, h, 0, rien) + K.r(x, y, k, k, '#fff', 0, o(4.4)) + K.r(x + 5, y + 5, k - 10, k - 10, 'none', 0, o(1.8)) }) + K.pied({ z: 21 }); },
  etapes: ['Bouteille n° 1 : sept + et quatre −. Quatre paires s’annulent, il reste trois + : (+7) + (−4) = +3, donc C.', 'N° 2 : (+3) + (−7) = −4, R. N° 3 : cinq de chaque, tout s’annule, 0 : A. N° 4 : (+4) + (−6) = −2, N. N° 5 : (+8) + (−3) = +5, E.', 'Ce qui reste porte toujours le signe le plus nombreux.'] };
/** Le savant de face : la tête en (0, 0), la perruque qui se dresse, le jabot, un doigt trop curieux. */
function savant(K, grav, { h, h2 }) { const nb = K.nb, c = K.c, o = K.o, P = c('poudre'), RO = c('rose'), B = nb ? '#e6e6e6' : '#3c57b8';
  const boucle = (x, y, r, m = 1) => grav(oval(x, y, r, r * .92), P, m * r * .22, r * .16, 3.4) + K.p(volute(x - m * r * .1, y - r * .52, r * .5, m > 0 ? 0 : 180, 1.3, m), 'none', o(2.6)), meche = (x, y, X, Y, w, m) => grav(`M${x - w} ${y}C${x - w * 1.2 + (X - x) * .1} ${y + (Y - y) * .5} ${X - 14 * m} ${Y + 40} ${X} ${Y}C${X + 16 * m} ${Y + 30} ${x + w * 1.6} ${y + (Y - y) * .4} ${x + w} ${y}Z`, P, 8, 2, 3.2);
  let s = '';
  // l'habit et le jabot
  s += grav('M-150 196C-150 130 -96 98 -44 88H44C96 98 150 130 150 196Z', B, 16, 4, 4) + K.p('M-46 88C-60 120 -54 160 -40 196M46 88C60 120 54 160 40 196', 'none', o(3.4)) + grav('M-24 80C-46 100 -34 116 -44 132C-28 140 -34 156 -26 170C-8 160 8 160 26 170C34 156 28 140 44 132C34 116 46 100 24 80Z', '#ffffff', 8, 3, 3.4) + K.p('M-30 116Q0 130 30 116M-28 146Q0 160 28 146', 'none', o(2.8)) + [[-92, 158], [92, 158]].map(([x, y]) => K.ro(x, y, 8, c('laiton'), o(3))).join('');
  // la perruque : les mèches dressées, puis le casque de boucles
  s += [[-70, -60, -168, -152, 26, -1], [70, -60, 168, -152, 26, 1], [-52, -80, -122, -236, 26, -1], [52, -80, 122, -236, 26, 1], [-26, -96, -46, -286, 28, -1], [26, -96, 50, -290, 28, 1], [0, -90, 2, -240, 26, 1]].map(a => meche(...a)).join('');
  s += [[-104, -18, 30, -1], [104, -18, 30, 1], [-102, 40, 27, -1], [102, 40, 27, 1], [-90, -76, 32, -1], [90, -76, 32, 1], [-46, -112, 34, -1], [46, -112, 34, 1], [0, -122, 34, 1]].map(a => boucle(...a)).join('');
  // le visage
  s += grav('M0 -88C52 -88 78 -50 76 -4C74 48 42 86 0 86C-42 86 -74 48 -76 -4C-78 -50 -52 -88 0 -88Z', RO, 12, 6, 4) + (nb ? '' : K.ro(-46, 30, 15, '#ea8f7f', 'opacity=".55"') + K.ro(46, 30, 15, '#ea8f7f', 'opacity=".55"'));
  s += K.p('M-54 -56Q-34 -78 -14 -60M54 -56Q34 -78 14 -60', 'none', o(6)) + [-30, 30].map(x => K.ro(x, -18, 25, '#fff', o(4.4)) + K.ro(x + (x < 0 ? 5 : -5), -16, 7, K.encre, '')).join('') + K.p('M-6 -20Q0 -26 6 -20M-55 -20L-74 -28M55 -20L74 -28', 'none', o(4)) + K.p('M-6 2C-18 20 -16 30 0 30C16 30 18 20 6 2', RO, o(3.6)) + K.p('M-30 46Q0 58 30 46Q26 74 0 74Q-26 74 -30 46Z', nb ? '#555' : '#7a2438', o(3.6)) + K.p('M-25 50Q0 60 25 50L22 57Q0 66 -22 57Z', '#fff', 'stroke="none"');
  return s; }

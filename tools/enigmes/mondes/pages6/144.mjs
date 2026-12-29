// LE LANCER DE GUIMAUVES — six catapultes de castors : un rondin, une cuillère, un rapporteur à deux graduations posé dessus. On lit l'angle entre le rondin et la cuillère, et la lettre de sa mesure.
// Le piège est celui de toute la sixième : lire la mauvaise graduation, 140° pour 40°. Les tirs vont par deux, même cuillère, rondin de l'autre côté : le nombre lu n'est pas le même.
// Unicité : verifier() mesure les six angles sur les points DESSINÉS ; chacun est dans la table, une seule fois. Les 64 façons de se tromper de graduation ont été passées au dictionnaire : seule la bonne écrit un mot.
import { M, RIEN, code, crayon, mesure, rapporteur, signes, vers } from '../outils-6-15.mjs';
const R = 188, TABLE = [[20, 'R'], [40, 'B'], [50, 'C'], [70, 'E'], [110, 'O'], [130, 'U'], [140, 'H'], [160, 'A']];
// Le sommet, le côté du rondin (1 : à droite), la direction de la cuillère comme au tableau.
const TIRS = [[1, 40], [-1, 70], [1, 130], [-1, 130], [-1, 40], [1, 70]].map(([g, a], i) => { const S = [292 + (i % 2) * 466, 672 + Math.floor(i / 2) * 238]; return { S, g, a, A: [S[0] + g * R, S[1]], B: vers(S, a, R + 8) }; });
const angleDe = (t) => mesure(t.A, t.S, t.B), lettre = (t) => { const L = TABLE.filter(([m]) => Math.abs(m - angleDe(t)) < .05); if (L.length !== 1) throw new Error('mesure hors de la table : ' + angleDe(t)); return L[0][1]; };
export default { nom: 'Le lancer de guimauves', reponse: 'BOUCHE', dur: 2, maths: ['lire un angle sur un rapporteur à deux graduations'], mecanisme: 'choisir la bonne graduation', monde: 'une clairière au couchant, des castors et leurs catapultes à guimauves', source: '6e, chapitre 15',
  police: 'nunito', polices: ['chango', 'barlow-condensed'], C: { encre: '#2b2118', ciel: '#f8b58c', pre: '#8fb56a', pin: '#2f5b45', creme: '#fff8ea', rose: '#f79ab4', bois: '#c98f55', corr: '#c4123f' }, NB: { ciel: '#ffffff', pre: '#ffffff', pin: '#ffffff', creme: '#ffffff', rose: '#ffffff', bois: '#ffffff' },
  consigne: 'Quel angle font le rondin et la cuillère ? Attention, le rapporteur a deux graduations. Écris la lettre de chaque mesure.', pouce: 'Cherche le zéro qui touche le rondin. Puis demande-toi : aigu ou obtus ?',
  verifier: () => TIRS.map(lettre).join(''),
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#fff' : K.c('creme'), K.o(4)) + K.t(0, 2, i + 1, 38, { w: 900 }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, T, D, O, C } = crayon(K, 4), n1 = K.n1, G = 'chango';
    // Le couchant, les pins, la clairière.
    let s = K.fond(nb ? '#fff' : K.degrade('soir', [[0, '#f6a07f'], [.16, '#fbc79b'], [.3, '#fde6bd']])) + (nb ? '' : K.ro(640, 408, 96, '#fff1cc', RIEN));
    const pin = (x, y, h, f) => K.g(x, y, A(`M0 ${-h}L${h * .16} ${-h * .66}H${h * .09}L${h * .22} ${-h * .36}H${h * .12}L${h * .28} 0H${-h * .28}L${-h * .12} ${-h * .36}H${-h * .22}L${-h * .09} ${-h * .66}H${-h * .16}Z`, f, '#ffffff'));
    s += [[24, 250], [96, 200], [170, 236], [248, 176], [330, 214], [410, 180], [486, 220], [560, 170], [716, 190], [1010, 230]].map(([x, h], i) => pin(x, 462, h, i % 2 ? '#4f7d5d' : c('pin'))).join('');
    s += A('M-40 436C200 412 420 446 640 430S980 412 1090 428V1640H-40Z', c('pre')) + O('M-40 700C200 680 500 720 800 700S1040 690 1090 700V1640H-40Z', '#7fa85d') + O('M-40 950C300 930 600 970 1090 944V1640H-40Z', '#719b52');
    s += C(K.suite(40, i => { const x = (i * 197) % 1050, y = 470 + (i * 131) % 720; return K.p(`M${x} ${y}l-5 -12M${x} ${y}v-15M${x} ${y}l6 -11`, 'none', K.o(3, 'opacity=".5"', '#4f7a3a')); }).join(''));
    s += K.g(888, 414, castor());
    // Le titre sur deux lignes, le numéro sur une rondelle de bois, la difficulté en guimauves piquées.
    const tit = (x, y, t, z) => K.t(x, y, t, z, { F: G, a: 'start', f: nb ? '#fff' : c('creme'), halo: E, he: nb ? 9 : 14 });
    s += tit(72, 102, 'Le lancer', 74) + tit(72, 184, 'de guimauves', 74);
    s += Fv(724, 100, 60, 44, '#a86f3d') + Fv(724, 96, 52, 37, '#f0cd9a') + C(K.ov(724, 96, 42, 29, 'none', K.o(2, '', '#d7a566'))) + K.t(724, 99, K.n, 42, { w: 900 });
    s += K.suite(3, i => K.g(566 + i * 40, 98, K.p('M0 34V-6', 'none', K.o(4)) + Fq(-12, -26, 24, 30, i < K.dur ? c('rose') : '#fff8ea', 8, i < K.dur ? '#111111' : '#ffffff', 3.4))).join('');
    s += K.r(66, 230, 676, 204, nb ? '#fff' : c('creme'), 20, K.o(4)) + K.consigne(84, 232, 644, 200, { z: 42, w: 800, lh: 1.14, v: 'center', ls: -.6 });
    // ── Les six tirs. Le rondin sous la ligne, le rapporteur, l'angle, puis la cuillère par-dessus. ──
    s += TIRS.map((t, i) => { const { S, g, a } = t, [x, y] = S, u = vers([0, 0], a, 1), n = [-u[1], u[0]], q = (d, h) => M([x + u[0] * d + n[0] * h, y + u[1] * d + n[1] * h]), [p, v] = g > 0 ? [0, a] : [a, 180];
      let z = K.ov(x, y + 20, 214, 12, nb ? 'none' : '#4c6f3a', nb ? RIEN : 'stroke="none" opacity=".35"') + rapporteur(K, S, R, { F: 'barlow-condensed', z: 38, fond: nb ? '#ffffff' : '#fffbef', dessous: C(K.p(`M${q(0, 0)}L${q(R, 0)}`, 'none', K.o(15, '', '#f2dcb4'))) + code(K, S, p, v, { r: 46, plein: nb ? '#eeeeee' : '#ffd97a', arc: true }) + K.p(`M${M(S)}L${M(vers(S, a, R + 2))}`, 'none', K.o(5)) });
      z += F(`M${x - g * 12} ${y}H${x + g * (R + 14)}V${y + 24}H${x - g * 12}Z`, c('bois')) + D(`M${x + g * 20} ${y + 12}H${x + g * 90}M${x + g * 112} ${y + 15}H${x + g * 160}`, 2.6, '#8a5a2e', '#999') + Fv(x + g * (R + 14), y + 12, 7, 12, '#f0cd9a');
      z += K.g(x + u[0] * (R + 22), y + u[1] * (R + 22), F('M-26 -8H26C24 12 12 18 0 18C-12 18 -24 12 -26 -8Z', '#e8b878') + Fq(-17, -34, 34, 28, c('rose'), 8, '#ffffff', 3.6) + C(K.p('M-15 -20H15', 'none', K.o(7, 'stroke-linecap="butt"', '#fff1f4'))), 1, 90 - a);
      z += K.p(`M${M(S)}H${x + g * R}`, 'none', K.o(5)) + K.ro(x, y, 9, nb ? '#111' : E, RIEN);
      const bx = x + (a < 90 ? -1 : 1) * 176; return z + K.ro(bx, y - 166, 29, nb ? '#fff' : c('creme'), K.o(4)) + K.t(bx, y - 164, i + 1, 42, { w: 900 }); }).join('');
    // ── La table des mesures, sur une planche. ──
    s += F('M54 1190H996V1298H54Z', c('bois')) + TABLE.map(([m, l], i) => { const x = 124 + i * 114.6, bon = TIRS.some(t => lettre(t) === l); return K.r(x - 53, 1198, 106, 92, nb ? '#fff' : c('creme'), 9, K.o(3.4)) + K.t(x + 3, 1222, m + '°', 38, { w: 700 }) + K.t(x, 1266, l, 46, { w: 900 }) + (bon ? K.corr(K.ro(x, 1264, 27, 'none', K.o(6, '', K.ROUGE))) : ''); }).join('');
    // La solution : la mesure de chaque angle, au-dessous du rondin.
    s += K.corr(TIRS.map(t => { const x = t.S[0] - t.g * 148, y = t.S[1] + 6; return K.r(x - 50, y - 6, 100, 44, '#fff', 8, K.o(3.4, '', K.ROUGE)) + K.t(x + 3, y + 18, Math.round(angleDe(t)) + '°', 38, { w: 800, f: K.ROUGE }); }).join(''));
    return s + K.cases(1372, { cote: 102, jeu: 42, z: 78, marque: 34, dessin: (x, y, k) => K.r(x - 7, y - 7, k + 14, k + 14, nb ? '#fff' : c('bois'), 16, K.o(4)) + K.r(x, y, k, k, '#fff', 10, K.o(4)) }) + K.pied({ z: 20, w: 800 });
    /** Le champion : un castor assis, sa queue plate, une guimauve au bout d'un bâton. (0, 0) au milieu de ses pattes. */
    function castor() { const f = '#9a5f38', g = '#7a4727', v = '#e2b483'; let k = F('M-60 -10C-120 -4 -150 -50 -136 -86C-124 -112 -90 -104 -74 -76C-62 -54 -48 -40 -40 -36Z', '#6b4a3a', '#ffffff') + C(K.p('M-128 -84L-74 -22M-136 -58L-94 -16M-108 -98L-54 -34M-86 -92L-128 -44M-70 -72L-112 -22M-54 -50L-84 -14', 'none', K.o(2.6, '', '#4c3226'))) + (nb ? D('M-128 -84L-74 -22M-108 -98L-54 -34M-86 -92L-128 -44M-70 -72L-112 -22', 2.4, '#999', '#999') : '');
      k += F('M-66 -8C-84 -70 -70 -150 0 -154C70 -150 84 -70 66 -8Q0 8 -66 -8Z', f) + F('M-73 -58Q0 -40 73 -58L75 -36Q0 -18 -75 -36Z', '#3f7f6a', '#dddddd') + Fq(-14, -54, 28, 26, '#f2c14e', 6, '#ffffff', 3.4) + F('M-30 2L-42 -10L-88 -8Q-96 0 -86 6H-32ZM30 2L42 -10L88 -8Q96 0 86 6H32Z', g, '#dddddd');
      k += F('M-26 -280C-34 -312 -12 -318 0 -308C12 -318 34 -312 26 -280Z', f) + Fr(-56, -262, 17, f) + Fr(56, -262, 17, f) + K.ro(-56, -262, 7, g, RIEN) + K.ro(56, -262, 7, g, RIEN) + F('M0 -290C54 -290 80 -250 76 -208C74 -160 40 -140 0 -140C-40 -140 -74 -160 -76 -208C-80 -250 -54 -290 0 -290Z', f);
      k += [-1, 1].map(q => K.ro(q * 29, -228, 14, '#fff', K.o(3.4)) + K.ro(q * 29 + 5, -230, 7.4, E, RIEN) + K.ro(q * 29 + 8, -233, 2.6, '#fff', RIEN)).join('') + F('M-52 -186C-52 -212 -20 -214 0 -200C20 -214 52 -212 52 -186C52 -164 24 -160 0 -166C-24 -160 -52 -164 -52 -186Z', v) + K.ov(0, -205, 15, 10, E, RIEN) + F('M-13 -168H13V-144H-13Z', '#ffffff') + K.li(0, -168, 0, -144, 3) + D('M-40 -186h.1M-30 -178h.1M40 -186h.1M30 -178h.1', 5) + D('M-46 -254Q-32 -264 -18 -254M46 -258Q32 -268 18 -258', 5);
            k += F('M-58 -146Q0 -124 58 -146L50 -126Q24 -112 12 -112L22 -74L0 -88L-22 -74L-12 -112Q-24 -112 -50 -126Z', '#d9433f', '#ffffff') + Fr(0, -112, 9, '#d9433f', '#ffffff', 3.4);
      k += T('M86 -66L104 -252', 5, '#b07a45', '#ffffff', 3) + Fq(88, -300, 34, 42, c('rose'), 12) + C(K.p('M96 -290h10', 'none', K.o(4, '', '#ffd9e3'))) + T('M54 -116C78 -112 88 -104 92 -90', 20, f) + Fr(92, -96, 14, g, '#dddddd') + T('M-54 -112C-66 -96 -60 -82 -44 -78', 20, f) + Fr(-42, -78, 13, g, '#dddddd');
      return K.g(0, 0, k, .94); } },
  etapes: ['Je pars toujours du zéro posé sur le rondin. Tirs 1 et 5 : la même cuillère, mais 40° pour le 1 (rondin à droite) et 140° pour le 5 (rondin à gauche).', 'Je contrôle : l’angle 1 est aigu, donc 40° et pas 140°. De même : 2, obtus, 110° ; 3, obtus, 130° ; 4, aigu, 50° ; 6, aigu, 70°.', '40° B, 110° O, 130° U, 50° C, 140° H, 70° E. Les guimauves visent toujours la BOUCHE.'] };

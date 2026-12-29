// LE GALA DES RUBANS — six cartons, six rubans tendus entre A et B ; cinq belettes portent chacune une écriture : (AB), [AB], [AB), [BA), AB. On cherche l'écriture de chaque ruban, on copie la lettre du maillot.
// Les pièges : une demi-droite ne part pas toujours vers la droite (1 et 3 : le même nom, [AB), pour deux dessins retournés) ; [AB) n'est pas [BA) ; AB sans rien autour est un nombre.
// Unicité : verifier() déduit l'écriture de ce qui est DESSINÉ (le ruban dépasse-t-il A ? dépasse-t-il B ? ou bien est-ce une mesure ?) et exige une seule belette par écriture.
import { RIEN, crayon, cran, jeton, n1, seul, signes, suite, vers } from '../outils-6-14.mjs';
const BELETTES = [['[BA)', 'I'], ['(AB)', 'N'], ['AB', 'E'], ['[AB)', 'B'], ['[AB]', 'O']];
// Un carton : l'abscisse de A, celle de B, le ruban continue-t-il au-delà de A, au-delà de B, la pente en degrés ; ou la longueur mesurée.
const TAPIS = [{ a: 150, b: 316, pa: false, pb: true, t: 5 }, { a: 344, b: 124, pa: false, pb: false, t: -6 }, { a: 322, b: 176, pa: false, pb: true, t: -4 }, { a: 168, b: 330, pa: true, pb: false, t: 0 }, { a: 142, b: 318, pa: true, pb: true, t: -7 }, { a: 128, b: 334, metre: '7 m', t: 0 }];
const ecrit = (t) => t.metre ? 'AB' : t.pa && t.pb ? '(AB)' : t.pb ? '[AB)' : t.pa ? '[BA)' : '[AB]';
export default { nom: 'Le gala des rubans', reponse: 'BOBINE', dur: 1, maths: ['droite, demi-droite, segment, longueur : les notations'], mecanisme: 'un dessin, une écriture', monde: 'un gala de gymnastique, des belettes en maillot et leurs rubans', source: '6e, chapitre 14',
  police: 'nunito', polices: ['lobster'], C: { encre: '#35182c', rideau: '#14636b', rideau2: '#0f5058', sol: '#f8c9b4', ruban: '#e8395f', jaune: '#f8bc3d', poil: '#c9854a', creme: '#fff4e4', lilas: '#b79ae0', menthe: '#7fd0b8', corr: '#1f49c4' },
  NB: { rideau: '#ffffff', rideau2: '#ffffff', sol: '#ffffff', ruban: '#d8d8d8', jaune: '#ffffff', poil: '#dddddd', creme: '#ffffff', lilas: '#ffffff', menthe: '#ffffff' },
  consigne: 'Au bord du carton, un ruban continue sans fin. La flèche montre une longueur. Quelle pancarte convient ? Écris la lettre de sa belette.', pouce: 'Pose le doigt sur A, puis sur B : le ruban s’arrête-t-il là, ou bien continue-t-il ?',
  verifier: () => TAPIS.map(t => seul(BELETTES, b => b[0] === ecrit(t), ecrit(t))[1]).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, P = crayon(K, 3.6), T = 'lobster', clair = nb ? '#111' : '#fff4e4';
    // Le rideau, ses plis, sa frange ; dessous, le praticable.
    let s = K.fond(c('rideau')) + (nb ? '' : suite(19, i => K.p(`M${-30 + i * 60} -30C${-14 + i * 60} 240 ${-46 + i * 60} 460 ${-26 + i * 60} 760H${2 + i * 60}C${-12 + i * 60} 460 ${10 + i * 60} 240 ${2 + i * 60} -30Z`, '#0f525a', `${RIEN} opacity=".55"`)).join(''));
    s += K.r(-40, 712, 1130, 900, c('sol'), 0, nb ? K.o(4) : RIEN) + (nb ? '' : K.r(-40, 712, 1130, 16, '#ffe2d2', 0, RIEN) + K.r(-40, 728, 1130, 40, '#eeb098', 0, `${RIEN} opacity=".5"`));
    // Deux projecteurs.
    s += nb ? '' : [150, 525, 900].map(x => K.p(`M${x - 40} -30L${x - 190} 712H${x + 190}L${x + 40} -30Z`, '#fff4e4', `${RIEN} opacity=".07"`)).join('') + [150, 337, 525, 713, 900].map(x => K.ov(x, 757, 84, 13, '#d98d74', `${RIEN} opacity=".55"`)).join('');
    // Le grand ruban du titre, et la voltigeuse.
    const vol = 'M612 190C560 262 486 246 462 206C444 172 496 158 506 196C516 246 420 250 340 232C250 212 160 236 72 222';
    s += K.g(0, 0, K.p(vol, 'none', K.o(19)) + K.p(vol, 'none', K.o(12, '', c('ruban')))) ;
    s += K.t(66, 112, 'Le gala des rubans', 91, { F: T, a: 'start', f: nb ? '#fff' : '#fff4e4', halo: nb ? '#111' : '#0b3f46', he: nb ? 8 : 12 });
    s += K.g(812, 176, voltige(K, P), 1) ;
    s += K.g(934, 96, K.ro(0, 0, 47, c('jaune'), K.o(4.4)) + K.ro(0, 0, 38, 'none', K.o(2.4)) + K.t(0, 1, K.n, 37, { w: 900 }));
    // La consigne.
    s += K.consigne(66, 255, 918, 150, { z: 42, w: 700, lh: 1.14, a: 'left', v: 'center', f: clair, ls: -.6 });
    // Les cinq belettes et leurs pancartes.
    const ROBE = [['ruban', 0], ['jaune', 1], ['lilas', 2], ['menthe', 0], ['jaune', 1]];
    s += BELETTES.map(([e, l], i) => K.g([150, 337, 525, 713, 900][i], 756, belette(K, P, i, c(['ruban', 'menthe', 'jaune', 'lilas', 'ruban'][i]), i % 3) + pancarte(K, e) + maillot(K, l))).join('');
    // Les six cartons.
    const w = 446, h = 142; s += TAPIS.map((t, i) => { const x = i % 2 ? 538 : 66, y = 790 + (i >> 1) * 172, my = y + h * .6, m = [x + (t.a + t.b) / 2, my], q = Math.tan(t.t * Math.PI / 180), p = (u) => [x + u, my + (x + u - m[0]) * q], A = p(t.a), B = p(t.b), G = t.a < t.b, g0 = (G ? t.pa : t.pb) ? -20 : Math.min(t.a, t.b), d0 = (G ? t.pb : t.pa) ? w + 20 : Math.max(t.a, t.b), forme = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16"/>`, d = `M${p(g0).map(n1).join(' ')}L${p(d0).map(n1).join(' ')}`;
      let r = (nb ? '' : K.r(x + 5, y + 8, w, h, '#d98d74', 16, `${RIEN} opacity=".6"`)) + K.r(x, y, w, h, '#ffffff', 16, RIEN);
      r += t.metre ? K.p(`M${n1(A[0] + 12)} ${my}H${n1(B[0] - 12)}M${n1(A[0] + 30)} ${my - 13}l-18 13l18 13M${n1(B[0] - 30)} ${my - 13}l18 13l-18 13`, 'none', K.o(6, '', nb ? '#111' : c('ruban'))) + K.t((A[0] + B[0]) / 2, my + 31, t.metre, 39, { w: 900 }) : K.dans('tapis' + i, forme, K.p(d, 'none', K.o(17)) + K.p(d, 'none', K.o(9.5, '', nb ? '#d8d8d8' : c('ruban'))));
      r += [[A, 'A'], [B, 'B']].map(([q0, n]) => cran(K, q0, t.t, t.metre ? 19 : 22, 7) + K.t(q0[0], q0[1] - 48, n, 46, { w: 900 })).join('') + K.r(x, y, w, h, 'none', 16, K.o(4.4));
      return r + jeton(K, x + 37, y + 37, i + 1, 25, { fond: nb ? '#111' : E, f: '#ffffff', z: 38, w: 900 }) + K.corr(K.t(i ? x + w - 16 : x + 20, y + h - 28, ecrit(t), 38, { w: 900, f: K.ROUGE, a: i ? 'end' : 'start' })); }).join('');
    s += signes(K, 82, 1420, 34, p => K.g(0, 0, K.p(etoileR, p ? (nb ? '#111' : c('ruban')) : '#ffffff', K.o(3.2))), false);
    return s + K.cases(1366, { x: 588, cote: 104, jeu: 24, z: 78, dessin: (x, y, k, i) => (nb ? '' : K.r(x + 5, y + 7, k, k, '#d98d74', 14, RIEN)) + K.r(x, y, k, k, '#ffffff', 14, K.o(4.6)) + jeton(K, x + k / 2, y - 20, i + 1, 24, { fond: nb ? '#111' : E, f: '#ffffff', z: 36, w: 900, e: 3 }) }) + K.pied({ z: 20, w: 700 }); },
  etapes: ['1 : le ruban part de A et dépasse B, c’est la demi-droite [AB), lettre B. 2 : il s’arrête aux deux points, c’est le segment [AB], O. 3 : encore [AB), vers la gauche, B. 4 : il part de B et dépasse A, c’est [BA), I. 5 : il dépasse les deux points, c’est la droite (AB), N.', 'Carton 6 : la flèche montre une longueur, 7 m ; on écrit AB, sans crochet ni parenthèse, E.', 'Et pour ranger tout ce ruban, il faut une grosse BOBINE.'] };
const etoileR = 'M0 -15L4.6 -4.8L15 -4L7 3L9.4 14L0 8L-9.4 14L-7 3L-15 -4L-4.6 -4.8Z';
/** Une pancarte tenue à bout de bras, et l'écriture. */
function pancarte(K, e) { return K.r(-83, -344, 166, 82, '#ffffff', 12, K.o(4.4)) + K.t(0, -302, e, 60, { w: 900 }); }
/** Le dossard : la lettre du maillot. */
function maillot(K, l) { return K.r(-29, -140, 58, 60, '#ffffff', 9, K.o(3.6)) + K.t(0, -108, l, 52, { w: 900 }); }
/** Une belette debout, de face, bras levés ; (0, 0) entre ses pieds. pose : 0 debout, 1 une jambe tendue de côté, 2 les jambes écartées. */
function belette(K, P, i, robe, pose) { const nb = K.nb, E = K.encre, poil = '#c9854a', fonce = '#8f5427', cr = '#fff4e4', g = i % 2 ? -1 : 1, membre = (d, z = 19) => P.T(d, z, poil, '#dddddd', 3.6);
  let s = P.T(`M${g * 14} -52C${g * 56} -40 ${g * 74} -70 ${g * 66} -104`, 15, poil, '#dddddd', 3.6) + P.D(`M${g * 67.5} -92L${g * 66} -106`, 15, fonce, '#111');
  s += pose === 1 ? membre(`M-10 -48L-12 -8`) + membre('M12 -52L70 -22') + P.D('M62 -26L72 -21', 19, robe, '#fff') : pose === 2 ? membre('M-13 -48L-30 -8') + membre('M13 -48L30 -8') : membre('M-13 -48L-16 -8') + membre('M13 -48L16 -8');
  s += (pose === 2 ? [[-31], [31]] : [[-16], [16]]).filter((_, k) => !(k && pose === 1)).map(([x]) => P.F(`M${x - 13} 2Q${x - 13} -13 ${x} -13Q${x + 13} -13 ${x + 13} 2Z`, robe)).join('');
  s += [-1, 1].map(k => membre(`M${k * 22} -146C${k * 48} -166 ${k * 60} -210 ${k * 58} -256`, 17)).join('');
  s += P.F('M-27 -156C-34 -120 -36 -84 -30 -44H30C36 -84 34 -120 27 -156Z', robe) + P.F('M-34 -62Q-50 -46 -54 -36L-36 -40L-26 -31L-12 -40L0 -31L12 -40L26 -31L36 -40L54 -36Q50 -46 34 -62Q0 -52 -34 -62Z', cr, '#fff', 3.2);
  s += P.F('M-20 -158Q-24 -176 -22 -196H22Q24 -176 20 -158Q0 -142 -20 -158Z', cr);
  s += P.Fr(-31, -221, 11, poil, '#ddd') + P.Fr(31, -221, 11, poil, '#ddd') + (nb ? '' : K.ro(-32, -221, 5, '#f0b28a', RIEN) + K.ro(32, -221, 5, '#f0b28a', RIEN));
  s += P.F('M0 -241C22 -241 35 -228 34 -210C33 -194 20 -170 0 -170C-20 -170 -33 -194 -34 -210C-35 -228 -22 -241 0 -241Z', poil, '#dddddd') + P.F('M0 -203C12 -208 20 -202 19 -191C17 -179 9 -171 0 -171C-9 -171 -17 -179 -19 -191C-20 -202 -12 -208 0 -203Z', cr, '#ffffff', 2.6);
  s += [-1, 1].map(k => K.ro(k * 16, -213, 5.4, E, RIEN) + K.ro(k * 16 + 1.8, -215, 1.8, '#fff', RIEN)).join('') + P.F('M-6 -202H6L0 -195Z', E, '#111', 2) + K.p('M0 -195V-189M-7 -187Q0 -180 7 -187', 'none', K.o(2.8)) + K.p('M-22 -194H-40M-21 -188L-38 -183M22 -194H40M21 -188L38 -183', 'none', K.o(1.8));
  return s; }
/** La voltigeuse du titre : un grand écart dans les airs, le bâton du ruban en main. (0, 0) au milieu du corps. */
function voltige(K, P) { const poil = '#c9854a', cr = '#fff4e4', E = K.encre, r = K.c('jaune'), m = (d, z = 19) => P.T(d, z, poil, '#dddddd', 3.6);
  return '' + m('M22 26C60 34 88 28 124 6') + m('M-14 30C-50 50 -92 54 -128 40') + P.D('M112 14L126 4', 19, r, '#fff') + P.D('M-116 45L-130 39', 19, r, '#fff') + P.T('M20 20C52 6 60 -20 46 -36', 13, poil, '#ddd') + m('M-14 -22C-54 -30 -80 -14 -110 -8', 16) + K.p('M-104 -10L-206 14', 'none', K.o(6)) + m('M16 -26C44 -52 60 -58 84 -58', 16)
    + P.F('M-20 -36C-28 -8 -24 16 -20 38H26C32 12 28 -10 18 -36Z', r) + P.F('M-24 26L-44 44L-22 44L-10 54L4 45L18 54L28 42L46 40L28 24Z', cr, '#fff', 3.2) + P.F('M-14 -34Q-18 -48 -16 -62H16Q18 -46 14 -34Q0 -26 -14 -34Z', cr)
    + P.Fr(-31, -84, 11, poil, '#ddd') + P.Fr(31, -84, 11, poil, '#ddd') + P.F('M0 -104C22 -104 35 -91 34 -74C33 -58 19 -36 0 -36C-19 -36 -33 -58 -34 -74C-35 -91 -22 -104 0 -104Z', poil, '#ddd') + P.F('M0 -70C13 -75 22 -68 21 -58C19 -48 9 -43 0 -43C-9 -43 -19 -48 -21 -58C-22 -68 -13 -75 0 -70Z', cr, '#fff', 2.6)
    + K.p('M-22 -78Q-16 -86 -10 -78M10 -78Q16 -86 22 -78', 'none', K.o(3.4)) + P.F('M-6 -67H6L0 -60Z', E, '#111', 2) + K.p('M-9 -56Q0 -44 9 -56Z', K.nb ? '#fff' : '#e8395f', K.o(2.6)); }

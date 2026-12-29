// LES Z ET LES F — six figures marquent chacune deux angles ; leur nature (opposés par le sommet, alternes-internes, correspondants, aucun des trois) donne l'étage, la figure donne la colonne : une fenêtre, une lettre.
// Les pièges : confondre alternes-internes (le Z) et correspondants (le F) ; croire qu'il faut des parallèles pour avoir des angles alternes-internes (figure 5) ; les deux angles intérieurs du même côté (figure 4), qui ne portent aucun des trois noms.
// Unicité : verifier() retrouve la nature de chaque paire sur les droites DESSINÉES. Une recherche dans le dictionnaire (4 étages, 6 colonnes, 4096 façons de se tromper) ne donne qu'un seul mot : MOUSSE.
import { aplats, croise, M, RIEN, secteur, vers } from '../outils-5-09.mjs';
// Une figure : d1 et d2 = [un point, sa direction], t = [un point, sa direction] ; les deux angles : [droite 0 ou 1, sens sur la droite, sens sur la sécante].
const FIGURES = [
  { d: [[[150, 84], 6], [[150, 182], 6]], t: [[140, 133], 62], m: [[0, 1, 1], [1, 1, 1]] },
  { d: [[[150, 74], 9], [[150, 178], 9]], t: [[156, 124], 116], m: [[0, -1, -1], [1, 1, 1]] },
  { d: [[[150, 78], 4], [[150, 172], 4]], t: [[150, 125], 50], m: [[1, 1, 1], [1, -1, -1]] },
  { d: [[[150, 74], 5], [[150, 178], 5]], t: [[136, 125], 101], m: [[0, 1, -1], [1, 1, 1]] },
  { d: [[[150, 72], 14], [[150, 182], -12]], t: [[150, 125], 66], m: [[0, 1, -1], [1, -1, 1]] },
  { d: [[[88, 125], 74], [[200, 125], 74]], t: [[150, 125], -16], m: [[0, -1, 1], [1, -1, 1]] }];
/** Les deux points de croisement, et la nature de la paire, retrouvée sur le dessin. */
const points = (f) => f.d.map(([p, a]) => croise(p, vers(p, a, 9), f.t[0], vers(f.t[0], f.t[1], 9)));
const nature = (f) => { const X = points(f), [[i, s, u], [j, v, w]] = f.m, dir = (k, sg) => vers([0, 0], f.d[k][1], sg), t = vers([0, 0], f.t[1], 1), cote = (k, sg) => { const e = dir(k, sg); return Math.sign(e[0] * t[1] - e[1] * t[0]); }; if (i === j) return s === -v && u === -w ? 'opposes' : 'aucun';
  const interieur = (k, sg) => { const A = X[k], B = X[1 - k]; return Math.sign((B[0] - A[0]) * t[0] + (B[1] - A[1]) * t[1]) === sg; }, a = interieur(i, u), b = interieur(j, w), meme = cote(i, s) === cote(j, v); return a && b && !meme ? 'alternes' : a !== b && meme ? 'correspondants' : 'aucun'; };
const ETAGES = [['opposes', 'opposés par<br>le sommet', 'VLUGPD'], ['alternes', 'alternes-internes', 'DORASI'], ['correspondants', 'correspondants', 'MNCNOE'], ['aucun', 'aucun des trois', 'FTESBN']];
export default { nom: 'Les Z et les F', reponse: 'MOUSSE', dur: 2, maths: ['angles alternes-internes, correspondants, opposés par le sommet'], mecanisme: 'une figure, un étage, une fenêtre', monde: 'la tour d’entraînement d’une école de pompiers, brique rouge et dalmatien en chef', source: '5e, chapitre 9',
  police: 'barlow-condensed', polices: ['stardos-stencil'], C: { encre: '#1b2540', brique: '#cf4631', brique2: '#b23724', creme: '#fff2da', jaune: '#ffc833', ciel: '#bfe4ec', marine: '#26375f', corr: '#0a63c9' }, NB: { brique: '#ffffff', brique2: '#ffffff', creme: '#ffffff', jaune: '#ffffff', ciel: '#ffffff', marine: '#dddddd' },
  consigne: 'Comment s’appellent les deux angles marqués ? Dans la colonne de chaque figure, monte au bon étage et écris la lettre de la fenêtre.', pouce: 'Cherche la forme d’un Z ou d’un F, même penchée, même à l’envers.',
  verifier: () => FIGURES.map((f, i) => { const L = ETAGES.filter(e => e[0] === nature(f)); if (L.length !== 1) throw new Error('nature inconnue'); return L[0][2][i]; }).join(''),
  marque: (K, i) => K.t(0, 0, i + 1, 40, { w: 800, f: K.nb ? '#111' : '#fff2da' }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { F, R, V, Q, T, L, D } = aplats(K, { trait: 4, nb: 4 }), S = 'stardos-stencil', n1 = K.n1;
    // Le ciel, puis la tour, qui tient toute la page.
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#8fd0e0'], [.3, '#d6eef0'], [1, '#d6eef0']]));
    s += D([[150, 60, 1], [420, 26, .7], [980, 210, .9]].map(([x, y, k]) => K.g(x, y, K.p('M-90 26C-130 26 -128 -14 -88 -14C-84 -54 -24 -60 -6 -30C16 -50 58 -36 56 -8C96 -10 96 26 66 26Z', '#ffffff', RIEN), k)).join(''));
    const joints = K.motif('brique', 88, 44, `<rect width="88" height="44" fill="${nb ? '#fff' : '#cf4631'}"/><path d="M0 1H88M0 23H88M22 1V23M66 23V44" stroke="${nb ? '#e4e4e4' : '#b23724'}" stroke-width="3" fill="none"/>`);
    s += K.p('M22 360H1028V1640H22Z', joints, K.o(5));
    // ── Le titre : un Z et un F dessinés, avec leurs deux angles. ──
    const mot = (x, y, t, z) => (nb ? '' : K.decor(K.t(x + 5, y + 6, t, z, { F: S, w: 700, a: 'start', f: '#1b2540' }))) + K.t(x, y, t, z, { F: S, w: 700, a: 'start', f: nb ? '#fff' : '#cf4631', q: nb ? 'stroke="#111" stroke-width="6" paint-order="stroke"' : '' });
    const barre = (P) => K.p(`M${P.map(M).join('L')}`, 'none', K.o(30)) + K.p(`M${P.map(M).join('L')}`, 'none', K.o(21, '', nb ? '#fff' : '#cf4631'));
    const coin = (s0, r, a, b) => K.p(secteur(s0, r, a, b), nb ? '#ddd' : '#ffc833', K.o(3.4));
    const Z = [[290, 72], [400, 72], [300, 170], [412, 170]], dz = Math.atan2(98, 100) * 180 / Math.PI;
    s += mot(66, 128, 'Les', 120) + coin(Z[1], 72, 180, 180 + dz) + coin(Z[2], 72, 0, dz) + barre(Z);
    s += mot(66, 250, 'et les', 120) + coin([420, 192], 54, -90, 0) + coin([420, 246], 54, -90, 0) + barre([[420, 192], [512, 192]]) + barre([[420, 246], [496, 246]]) + barre([[420, 192], [420, 296]]) + K.p('M420 192H512M420 246H496M420 192V296', 'none', K.o(21, '', nb ? '#fff' : '#cf4631'));
    // ── Le chef : un dalmatien, son casque, sa lance qui goutte. ──
    const tache = (x, y, a, b, r = 0) => `<g transform="rotate(${r} ${x} ${y})">${K.ov(x, y, a, b, nb ? '#111' : E, RIEN)}</g>`;
    s += K.g(800, 372, L('M-118 0C-150 -10 -150 -60 -112 -58C-88 -56 -92 -30 -112 -32', 15) + L('M-118 0C-150 -10 -150 -60 -112 -58C-88 -56 -92 -30 -112 -32', 8, '#ffffff', '#ffffff') + F('M-92 0C-104 -80 -78 -150 0 -150C78 -150 104 -80 92 0Z', '#26375f', '#ffffff') + F('M-97 -46C-60 -36 60 -36 97 -46L98 -22C60 -12 -60 -12 -98 -22Z', '#ffc833', '#ffffff') + F('M-12 -140H12V0H-12Z', '#ffc833', '#ffffff') + R(0, -96, 6, '#fff2da') + R(0, -64, 6, '#fff2da')
      + F('M-34 -124C-24 -104 24 -104 34 -124L26 -146H-26Z', '#fff2da')
      + F('M-68 -226C-104 -232 -112 -178 -92 -148C-76 -150 -64 -168 -62 -190Z', '#1b2540', '#bbbbbb') + F('M68 -226C104 -232 112 -178 92 -148C76 -150 64 -168 62 -190Z', '#ffffff', '#ffffff') + tache(88, -178, 9, 13, 10) + tache(80, -206, 6, 7)
      + F('M-72 -198C-72 -258 72 -258 72 -198C74 -156 48 -120 0 -120C-48 -120 -74 -156 -72 -198Z', '#ffffff') + tache(-34, -194, 21, 24, 14) + tache(52, -160, 8, 7) + tache(-54, -154, 6, 6) + tache(44, -214, 7, 8)
      + F('M-34 -152C-34 -178 34 -178 34 -152C34 -130 16 -122 0 -122C-16 -122 -34 -130 -34 -152Z', '#ffffff') + F('M-15 -166C-15 -176 15 -176 15 -166C15 -156 6 -152 0 -152C-6 -152 -15 -156 -15 -166Z', '#1b2540', '#111111') + L('M0 -152V-142M-15 -138Q-7 -130 0 -142Q7 -130 15 -138', 4)
      + K.ro(-30, -194, 12, '#fff', K.o(3)) + K.ro(30, -194, 12, '#fff', K.o(3)) + K.ro(-27, -193, 5.6, E, RIEN) + K.ro(27, -193, 5.6, E, RIEN) + L('M20 -218Q32 -226 44 -216', 5)
      + F('M-78 -222C-78 -296 78 -296 78 -222Q0 -248 -78 -222Z', '#ffc833', '#ffffff') + F('M-98 -214Q-96 -230 -78 -228Q0 -256 78 -228Q96 -230 98 -214Q0 -244 -98 -214Z', '#ffc833', '#ffffff') + L('M0 -278V-250M-40 -270Q-44 -254 -44 -242M40 -270Q44 -254 44 -242', 4) + F('M-18 -268H18V-244Q0 -226 -18 -244Z', '#cf4631', '#dddddd') + K.t(0, -254, '9', 24, { w: 800, f: nb ? '#111' : '#fff2da' }).replace('<text', '<text class="decor"')
      , .98).replace(/<text class="decor"([\s\S]*?)<\/text>/, (m) => K.decor(m.replace(' class="decor"', '')));
    // La lance, en travers, dans ses deux pattes.
    s += L('M612 356C660 380 700 346 742 326L862 280', 22) + L('M612 356C660 380 700 346 742 326L862 280', 13, '#ffc833', '#ffffff') + K.g(884, 271, F('M-26 -13L34 -20V20L-26 13Z', '#cf4631', '#dddddd') + F('M34 -24H48V24H34Z', '#fff2da')) .replace('rotate(0)', 'rotate(-21)') + [[742, 322], [828, 294]].map(([x, y]) => R(x, y, 21, '#ffffff') + L(`M${x - 6} ${y + 8}v9M${x + 6} ${y + 6}v9`, 3)).join('') + [[948, 252, 9], [968, 268, 6], [964, 236, 7]].map(([x, y, r]) => F(`M${x} ${y - r * 1.7}C${x + r * 1.3} ${y} ${x + r} ${y + r} ${x} ${y + r}C${x - r} ${y + r} ${x - r * 1.3} ${y} ${x} ${y - r * 1.7}Z`, '#5db9dd', '#ffffff', 3)).join('');
    // Le numéro sur sa plaque, la difficulté en flammes.
    s += R(935, 92, 46, '#fff2da', '#ffffff', 5) + K.ro(935, 92, 36, 'none', K.o(2.6, '', nb ? '#111' : '#cf4631')) + K.t(935, 94, K.n, 50, { w: 800 }) + K.points(566, 90, { pas: 42, signe: (x, y, p) => K.g(x, y, K.p('M0 -26C6 -12 20 -6 18 10C17 24 -17 24 -18 10C-19 0 -11 -1 -9 -12C-5 -9 -1 -15 0 -26Z', p ? nb ? '#111' : '#ff8a2a' : nb ? '#fff' : '#eef8f8', K.o(3.4)), .86) });
    // ── La bâche de la consigne. ──
    s += F('M44 372Q525 350 1006 372V506Q525 526 44 506Z', '#fff2da', '#ffffff', 5) + [[62, 388], [988, 388], [62, 492], [988, 492]].map(([x, y]) => K.ro(x, y, 6, nb ? '#fff' : '#ffc833', K.o(3))).join('') + K.consigne(84, 366, 882, 148, { z: 43, w: 600, lh: 1.08, a: 'center', v: 'center' });
    // ── Les six figures, sur leurs planches d'exercice. ──
    s += FIGURES.map((f, i) => { const x = 66 + (i % 3) * 309, y = 526 + (i / 3 | 0) * 214, w = 300, h = 206, dy = -22, X = points(f), k = (p) => [p[0], p[1] + dy]; let g = F(`M0 8Q0 0 8 0H${w - 8}Q${w} 0 ${w} 8V${h - 8}Q${w} ${h} ${w - 8} ${h}H8Q0 ${h} 0 ${h - 8}Z`, '#ffffff', '#ffffff', 4.4);
      const trait = (p, a, e, u = 400) => { const A = vers(k(p), a, u), B = vers(k(p), a + 180, u); return `<path d="M${M(A)}L${M(B)}" fill="none" ${K.o(e)}/>`; };
      g += K.dans('fig' + i, `<rect x="12" y="12" width="${w - 24}" height="${h - 24}" rx="4"/>`, f.m.map(([j, sd, st]) => { const a = f.d[j][1] + (sd < 0 ? 180 : 0), b = f.t[1] + (st < 0 ? 180 : 0), e = ((b - a) % 360 + 360) % 360, [u, v] = e < 180 ? [a, a + e] : [b, b + 360 - e], r = 46; return K.p(secteur(k(X[j]), r, u, v), nb ? '#d6d6d6' : '#ffc833', K.o(4.4)); }).join('') + f.d.map(([p, a]) => trait(p, a, 6)).join('') + trait(f.t[0], f.t[1], 6));
      return K.g(x, y, g + K.ro(27, 27, 25, nb ? '#fff' : '#cf4631', K.o(4)) + K.t(27, 28, i + 1, 38, { w: 800, f: nb ? '#111' : '#fff2da' })); }).join('');
    // ── Les quatre étages : une plaque, six fenêtres. ──
    const Y0 = 995, HE = 85, X0 = 352, PAS = 106, sol = FIGURES.map(f => ETAGES.findIndex(e => e[0] === nature(f)));
    s += K.suite(6, i => K.t(X0 + (i + .5) * PAS, Y0 - 21, i + 1, 38, { w: 800, f: nb ? '#111' : '#fff2da' })).join('');
    s += ETAGES.map(([, nom, L6], j) => { const y = Y0 + j * HE; return Q(22, y + HE - 8, 1006, 8, '#fff2da', 0, '#e8e8e8', 3.4) + Q(40, y - 1, 296, 76, '#fff2da', 6, '#ffffff', 4) + nom.split('<br>').map((t, k, N) => K.t(188, y + 38 + (k - (N.length - 1) / 2) * 34, t, N.length > 1 ? 37 : 39, { w: 700 })).join('')
      + [...L6].map((l, i) => { const x = X0 + i * PAS + 6; return Q(x, y + 1, PAS - 12, 72, '#26375f', 5, '#ffffff', 4) + K.r(x + 7, y + 7, PAS - 26, 60, nb ? '#fff' : '#d9f0f4', 2, nb ? RIEN : K.o(2.6)) + K.t(x + PAS / 2 - 6, y + 39, l, 50, { w: 700 }) + (sol[i] === j ? K.corr(K.r(x - 3, y - 2, PAS - 6, 78, 'none', 7, K.o(9, '', K.ROUGE))) : ''); }).join(''); }).join('');
    // Les portes du garage : les cases.
    s += K.p('M-40 1478H1090V1640H-40Z', nb ? '#fff' : '#26375f', RIEN) + K.li(-40, 1478, 1090, 1478, 5) + F('M44 1476V1346Q44 1336 54 1336H334Q344 1336 344 1346V1476Z', '#1b2540', '#ffffff', 5) + K.g(200, 1474, camion(K, { F, R, Q, L }), 1);
    return s + K.cases(1376, { x: X0 + 3 * PAS, cote: 100, jeu: 6, z: 74, w: 800, marque: 25, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 4, K.o(5)) }) + K.pied({ z: 22, w: 600, f: nb ? '#111' : '#fff2da' }); },
  etapes: ['Entre les deux droites et de part et d’autre de la sécante : alternes-internes, le Z (figures 2 et 5, même sans parallèles).', 'Du même côté, l’un entre les droites et l’autre pas : correspondants, le F (1 et 6). Même sommet, face à face : opposés (3).', 'La figure 4 ? Deux angles intérieurs du même côté : aucun des trois.'] };
/** Le petit camion rouge, à gauche des cases. */
function camion(K, { F, R, Q, L }) { const nb = K.nb; return F('M-134 -22V-84H46V-104H96Q112 -104 118 -84L128 -54V-22Z', '#cf4631', '#ffffff', 4.4) + F('M60 -92H92Q102 -92 106 -80L112 -58H60Z', '#d9f0f4', '#ffffff', 3.4) + Q(-122, -72, 156, 12, '#fff2da', 0, '#e8e8e8', 3) + L('M-136 -94L50 -112M-136 -108L50 -126', 5, '#fff2da') + [0, 1, 2, 3, 4, 5].map(i => L(`M${-120 + i * 32} ${-96 - i * 3.1}v-14`, 4, '#fff2da')).join('') + F('M72 -104Q72 -118 84 -118Q96 -118 96 -104Z', '#5db9dd', '#dddddd', 3.4) + [-88, 78].map(x => R(x, -20, 21, '#1b2540', '#dddddd') + R(x, -20, 8, '#fff2da', '#ffffff', 3)).join(''); }

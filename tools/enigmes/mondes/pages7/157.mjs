// LES SABLIERS DE MIDI — cinq sabliers retournés à midi, un même débit : π cm³ par minute. Le volume du cône du haut est π × r × r × h : 3, donc la durée, en minutes, est r × r × h : 3 : le π s'en va. La grande aiguille avance d'autant et s'arrête devant une lettre.
// Les pièges : oublier le tiers (45, 60, 150 minutes…), prendre le diamètre pour le rayon (sablier 3), prendre la hauteur des deux cônes pour celle d'un seul (sablier 5 : 50 au lieu de 25). Toutes les suites formées avec ces erreurs ont été passées au dictionnaire : aucun mot ; « sans le tiers » partout donne LFCVV.
// Unicité : verifier() relit les cotes DESSINÉES, calcule en entiers, exige une durée de moins d'une heure et multiple de 5, puis lit la lettre du cadran DESSINÉ.
import { PI, RIEN, casesA, cerne, cone, crayon, exige, n1, pastille, rond, seul, signes, suite, tiers, titre, vers } from '../outils-7-16.mjs';
/** r ou d : ce que la flèche mesure sur l'ouverture ; h : la hauteur du cône du haut, ou H : celle des deux cônes ensemble. R, D : les dimensions dessinées (la page dit qu'elles ne sont pas à l'échelle). */
const SAB = [{ r: 3, h: 5, R: 48, D: 104 }, { r: 2, h: 15, R: 34, D: 132 }, { d: 10, h: 6, R: 56, D: 106 }, { r: 3, h: 15, R: 40, D: 132 }, { r: 5, H: 6, R: 58, D: 84 }];
const CADRAN = [...'FRBVOECGMLID'], ray = (q) => q.r || q.d / 2, haut = (q) => q.h || q.H / 2;
const minutes = (q) => { const t = tiers(ray(q) ** 2, haut(q)); exige(t < 60 && t % 5 === 0, 'moins d\'une heure, et pile sur un nombre du cadran'); return t; }, lettre = (q) => CADRAN[minutes(q) / 5];
export default { nom: 'Les sabliers de midi', reponse: 'VOILE', dur: 2, maths: ['volume d’un cône et débit : trouver une durée'], mecanisme: 'du sable à la grande aiguille', monde: 'le cabinet d’un alchimiste, cinq sabliers, une horloge à lettres et une salamandre en robe', source: '4e, chapitre 16',
  police: 'fraunces', polices: ['almendra'], C: { encre: '#2a1220', vin: '#6b1f3a', vin2: '#511529', or: '#f0b94a', parchemin: '#fbeed0', bois: '#a5653a', bois2: '#7d4726', sable: '#f4c35c', verre: '#f3f7ee', sala: '#ff8f3f', sala2: '#ffd05a', robe: '#3c5f9f', corr: '#c8102e' },
  NB: { vin: '#ffffff', vin2: '#ffffff', or: '#ffffff', parchemin: '#ffffff', bois: '#ffffff', bois2: '#cfcfcf', sable: '#d6d6d6', verre: '#ffffff', sala: '#ffffff', sala2: '#dddddd', robe: '#ffffff' },
  consigne: `À midi, on retourne ces sabliers à deux cônes identiques. Celui du haut, plein, perd ${PI}\u00a0cm³ par minute. Où pointe la grande aiguille quand il est vide ? Écris la lettre.`, pouce: 'Quel est le volume du cône du haut ? Combien de minutes pour qu’il se vide ?',
  verifier: () => SAB.map(lettre).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, D, C, T } = crayon(K, 4), clair = nb ? '#111111' : '#fbeed0', X = [130, 300, 492, 672, 872];
    let s = K.fond(nb ? '#fff' : K.degrade('vin', [[0, '#7a2745'], [.5, '#651d37'], [1, '#4d1427']], 90)) + C(suite(9, i => suite(5, j => K.p(`M${60 + i * 118 + (j % 2) * 59} ${60 + j * 190}l12 -16l12 16l-12 16Z`, '#7f2c4c', RIEN)).join('')).join(''));
    s += titre(K, 66, 90, 'Les sabliers de midi', 70, { F: 'almendra', w: 700, a: 'start', f: c('or') });
    s += Fr(932, 92, 46, c('or')) + K.t(932, 92, K.n, 40, { w: 700 }) + signes(K, 748, 92, 48, (p) => F('M-15 -20H15L0 0L15 20H-15L0 0Z', p ? c('or') : c('vin2'), p ? '#111111' : '#ffffff', 3.4).replace(nb ? '@' : /stroke="[^"]*"/, nb ? '@' : `stroke="${c('or')}"`));
    s += K.consigne(66, 136, 918, 212, { z: 42, w: 600, lh: 1.2, f: clair });
    // ── L'étagère et ses cinq sabliers. ──
    s += Fq(40, 356, 970, 456, c('parchemin'), 10, '#ffffff', 6) + Fq(24, 734, 1002, 24, c('bois'), 6) + C(D('M60 745H480M560 748H960', 3, c('bois2')));
    s += SAB.map((q, i) => { const x = X[i], { R, D: h } = q, ry = Math.max(11, R * .25), BAS = 712, W = BAS - h, H = W - h, X0 = x + R + 18; let g = '';
      // Le bâti : deux montants, un socle.
      g += D(`M${x - R - 8} ${H}V${BAS + 4}`, 9, E) + D(`M${x - R - 8} ${H}V${BAS + 4}`, 3.4, c('bois'), '#ffffff') + F(`M${x - R - 16} ${BAS + ry - 4}H${x + R + 16}V734H${x - R - 16}Z`, c('bois'));
      g += cone(K, [x, BAS], R, ry, h, { f: c('verre'), e: 4, ec: 3, tirets: '2 8' }).svg + cone(K, [x, H], R, ry, h, { a: 180, voit: true, f: c('sable'), fb: nb ? '#ffffff' : '#ffdf96', e: 4 }).svg;
      const fl = (a, k) => `M${n1(a)} ${n1(H)}l${-9 * k} -6M${n1(a)} ${n1(H)}l${-9 * k} 6`, t = (a, b, n, o = {}) => K.t(a, b, n, 40, { w: 700, ...o });
      g += q.r ? K.p(`M${x} ${H}H${x + R - 4}${fl(x + R - 4, 1)}`, 'none', K.o(4)) + K.ro(x, H, 6, E, RIEN) + t(x + R * .55, H - ry - 24, q.r) : K.p(`M${x - R + 4} ${H}H${x + R - 4}${fl(x + R - 4, 1)}${fl(x - R + 4, -1)}`, 'none', K.o(4)) + t(x + 4, H - ry - 24, q.d);
      const y1 = q.H ? BAS : W; g += K.p(`M${X0} ${H}V${y1}M${X0 - 7} ${H + 10}L${X0} ${H}L${X0 + 7} ${H + 10}M${X0 - 7} ${y1 - 10}L${X0} ${y1}L${X0 + 7} ${y1 - 10}`, 'none', K.o(4)) + K.p(`M${x + 9} ${W}H${X0 - 11}`, 'none', q.H ? 'stroke="none"' : K.o(2.6, 'stroke-dasharray="2 8"')) + t(X0 + 11, q.H ? W : H + h * .5, q.h || q.H, { a: 'start' });
      return g + num(x - 54, 394, i + 1) + K.t(x + 28, 786, 'min', 36, { w: 600, a: 'start' }) + D(`M${x - 54} 800H${x + 20}`, 3) + K.corr(K.t(x - 17, 784, minutes(q), 38, { w: 700, f: K.ROUGE })); }).join('');
    // ── L'horloge : ses douze nombres, ses douze lettres, les deux aiguilles sur midi. ──
    const O = [286, 1072], V = SAB.map(lettre); s += Fr(O[0], O[1], 238, c('or'), '#ffffff', 6) + Fr(O[0], O[1], 220, c('parchemin'), '#ffffff', 4) + suite(60, i => { const a = i * 6 - 90, p = vers(O, a, 219), q = vers(O, a, i % 5 ? 210 : 203); return K.li(p[0], p[1], q[0], q[1], i % 5 ? 2.4 : 5); }).join('');
    s += suite(12, i => { const a = i * 30 - 90, p = vers(O, a, 174), q = vers(O, a, 121); return K.t(p[0], p[1] + 1, i || 12, 36, { w: 700, f: nb ? '#444' : '#9a4a2a' }) + pastille(K, q[0], q[1], CADRAN[i], 27, { f: c('or'), z: 38, e: 3.6 }) + (V.includes(CADRAN[i]) ? cerne(K, rond(q[0], q[1], 29), 6) : ''); }).join('');
    s += K.p(`M${O[0]} ${O[1] + 14}V${O[1] - 50}`, 'none', K.o(15)) + K.p(`M${O[0]} ${O[1] + 22}V${O[1] - 84}M${O[0] - 9} ${O[1] - 72}L${O[0]} ${O[1] - 88}L${O[0] + 9} ${O[1] - 72}`, 'none', K.o(6)) + Fr(O[0], O[1], 12, c('or'));
    s += K.txt(550, 824, 434, 134, 'Longueurs en cm.<br>Les dessins ne sont pas à l’échelle.', { z: 36, w: 600, lh: 1.18, f: clair });
    s += K.g(806, 1318, salamandre(), 1.1);
    // ── Les cases. ──
    s += A('M-40 1316H1090V1640H-40Z', nb ? '#fff' : c('bois2')) + D('M-40 1316H1090', 6) + C(D('M-20 1486H1070M80 1340H300M620 1336H900', 3, '#6a3a1e'));
    const xs = suite(5, i => 86 + i * 181); s += xs.map((x, i) => num(x + 26, 1402, i + 1)).join('') + casesA(K, xs.map(x => [x + 62, 1346]), { cote: 112, rx: 6, z: 84, e: 5 });
    return s + K.pied({ w: 600, z: 19, f: clair });
    function num(x, y, n) { return Fr(x, y, 25, c('or'), '#ffffff', 3.6) + K.t(x, y, n, 38, { w: 700 }); }
    /** La salamandre alchimiste : robe à étoiles, manches larges, une fiole qui fume, un œil sur les sabliers. (0, 0) : le bas du buste. */
    function salamandre() { const P = c('sala'); let g = '';
      g += T('M-96 -70Q-168 -76 -176 -132', 36, c('robe')) + F('M-150 0C-146 -96 -100 -150 -46 -160H46C100 -150 146 -96 150 0Z', c('robe')) + ([[-96, -44, 9], [-52, -22, 7], [70, -30, 9], [108, -72, 7], [-60, -100, 8], [58, -104, 6]].map(([x, y, r]) => K.p(`M${x} ${y - r}L${x + r * .35} ${y - r * .35}L${x + r} ${y}L${x + r * .35} ${y + r * .35}L${x} ${y + r}L${x - r * .35} ${y + r * .35}L${x - r} ${y}L${x - r * .35} ${y - r * .35}Z`, nb ? '#111111' : c('or'), RIEN)).join(''));
      g += F('M-52 -160C-40 -128 40 -128 52 -160L38 -176H-38Z', c('or'));
      // La tête : large, plate, deux gros yeux sur le dessus.
      g += F('M-104 -214C-106 -262 -62 -284 0 -284S106 -262 104 -214C102 -174 56 -156 0 -156S-102 -174 -104 -214Z', P) + C([[-70, -200, 13], [-44, -262, 10], [74, -196, 12], [10, -270, 9], [52, -258, 8]].map(([x, y, r]) => K.ov(x, y, r, r * .75, c('sala2'), RIEN)).join(''));
      g += [-56, 56].map(q => F(`M${q - 32} -258C${q - 34} -306 ${q + 34} -306 ${q + 32} -258Z`, P) + K.ro(q, -270, 21, '#ffffff', K.o(3.6)) + K.ro(q - 6, -274, 9.5, E, RIEN) + K.ro(q - 3, -278, 3, '#ffffff', RIEN)).join('') + D('M-66 -206Q-10 -178 62 -210', 4.4) + D('M-10 -232v0M10 -232v0', 6);
      // Le bras levé et la fiole.
      g += Fr(-178, -148, 17, P) + F('M-192 -170V-206H-164V-170L-140 -128C-136 -116 -144 -108 -156 -108H-200C-212 -108 -220 -116 -216 -128Z', c('verre')) + K.dans('fiole', '<path d="M-192 -170V-206H-164V-170L-140 -128C-136 -116 -144 -108 -156 -108H-200C-212 -108 -220 -116 -216 -128Z"/>', K.p('M-230 -142H-120V-100H-230Z', nb ? '#d6d6d6' : '#8fd18a', RIEN)) + D('M-192 -170V-206H-164V-170L-140 -128C-136 -116 -144 -108 -156 -108H-200C-212 -108 -220 -116 -216 -128ZM-198 -206H-158', 4) + [[-176, -226, 8], [-164, -248, 11], [-180, -270, 12]].map(([x, y, r]) => K.ro(x, y, r, nb ? '#ffffff' : '#c9ecc2', K.o(3))).join('');
      // La main : quatre doigts palmés qui serrent le col de la fiole.
      g += F('M-206 -146C-212 -166 -198 -176 -180 -174C-162 -176 -148 -166 -152 -148C-160 -138 -172 -142 -180 -138C-190 -140 -200 -136 -206 -146Z', P) + D('M-192 -172V-150M-179 -174V-150M-166 -172V-152', 3.2);
      return g; } },
  etapes: ['Durée = volume : π, donc rayon × rayon × hauteur : 3. Sablier 1 : 3 × 3 × 5 : 3 = 15 minutes, l’aiguille est sur le 3, V. Sablier 2 : 2 × 2 × 15 : 3 = 20, sur le 4, O.', 'Sablier 3 : 10 cm est le diamètre, le rayon est 5 ; 5 × 5 × 6 : 3 = 50, sur le 10, I. Sablier 4 : 3 × 3 × 15 : 3 = 45, sur le 9, L.', 'Sablier 5 : 6 cm pour les deux cônes, donc 3 cm chacun ; 5 × 5 × 3 : 3 = 25, sur le 5, E. Le mot est VOILE.'] };

// LE DRAGON À DEUX TÊTES — sept phrases ; vraie, on prend la lettre du côté de la tête de gauche ; fausse, celle du côté de la tête de droite. Un exemple est fait.
// Le piège : « 10 + 10 = 100 » et la semaine de six jours, qu'on lit trop vite. Tout prendre à gauche donne LAGETRE, tout à droite PESINDU : rien.
// L'unicité : chaque phrase porte le calcul ou le fait qui la juge ; verifier() la juge, et ne lit que la colonne dessinée de ce côté-là.
import { tuyau } from '../outils-B.mjs';
const P7 = [['Un triangle a trois côtés.', 3 === 3, 'L', 'P'], ['7 est un nombre pair.', 7 % 2 === 0, 'A', 'E'], ['Une araignée a huit pattes.', 8 === 8, 'G', 'S'], ['La moitié de 8, c’est 4.', 8 / 2 === 4, 'E', 'I'], ['10 + 10 = 100', 10 + 10 === 100, 'T', 'N'], ['Une semaine a six jours.', 7 === 6, 'R', 'D'], ['Un carré a quatre coins.', 4 === 4, 'E', 'U']];
export default { nom: 'Le dragon à deux têtes', reponse: 'LEGENDE', dur: 2, maths: ['vrai ou faux', 'nombres et formes'], mecanisme: 'vrai à gauche, faux à droite', monde: 'un bestiaire du Moyen Âge, un dragon tout autour de la page', source: 'facile 51',
  police: 'texturina', polices: ['medievalsharp'], C: { encre: '#2c1d12', parchemin: '#f4e3ba', vert: '#4c9a5f', vert2: '#23664a', or: '#e0ab35', ventre: '#f6d98a', rouge: '#b5301f', feu: '#ec7a28', creme: '#fffaea', corr: '#b3123a' }, NB: { parchemin: '#ffffff', vert: '#ffffff', vert2: '#999999', or: '#dddddd', ventre: '#f4f4f4', rouge: '#ffffff', feu: '#ffffff', creme: '#ffffff' },
  consigne: 'La phrase est vraie ? Prends la lettre de gauche. Elle est fausse ? Prends la lettre de droite.', pouce: 'Un nombre pair, on le partage en deux parts égales. Avec 7 billes, essaie…',
  verifier: () => P7.map(([, v, g, d]) => v ? g : d).join(''),
  marque: (K, i) => K.t(0, -4, i + 1, 31, { w: 700, f: K.nb ? '#111' : '#8f2114' }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, o = K.o, n1 = K.n1, U = 'medievalsharp', rien = 'stroke="none"', V = c('vert'), V2 = c('vert2'), OR = c('or'), VE = c('ventre'), RG = c('rouge'), FE = c('feu'), CR = c('creme'), al = K.alea(51);
    // Le parchemin, ses taches, ses rinceaux.
    let s = K.fond(c('parchemin')) + (nb ? '' : K.fond(K.degrade('vieux', [[0, '#fff3d2', .8], [.6, '#f0dcab', 0], [1, '#b98a45', .5]], 'rond')) + K.grain(.13, '#7a5520', { fin: .5 }));
    const sp = (r, n, a, g) => { const Q = []; for (let t = 0; t <= n * 6.283; t += .25) { const z = r * (1 - t / (n * 6.6)); Q.push([z * Math.cos(a + g * t), z * Math.sin(a + g * t)]); } return Q; };
    const volute = (x, y, r, a, g, f, e = 5) => K.p('M' + sp(r, 1.55, a, g).map(([u, v]) => n1(x + u) + ' ' + n1(y + v)).join('L'), 'none', o(e, '', f));
    // ── Le corps : un seul long tuyau, d'une tête à l'autre, tout autour de la page. ──
    const G0 = [[196, 392, 40], [112, 372, 43], [66, 440, 46], [58, 560, 48], [74, 690, 50], [56, 820, 52], [72, 950, 54], [58, 1080, 56], [92, 1200, 57], [210, 1262, 56], [370, 1270, 57]], AX = [...G0, [525, 1262, 58], ...[...G0].reverse().map(([x, y, r]) => [1050 - x, y, r])];
    const C = []; for (let i = 0; i < AX.length - 1; i++) { const a = AX[i - 1] || AX[i], b = AX[i], d = AX[i + 1], e = AX[i + 2] || d; for (let k = 0; k < 24; k++) { const t = k / 24; C.push([0, 1, 2].map(j => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t ** 3))); } }
    // Rééchantillonné tous les 6, avec la normale tournée vers le dedans de la page.
    const A = [[...C[0], 0, 0]]; { let r = 0; for (let i = 1; i < C.length; i++) { const p = C[i - 1], q = C[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]); let u = 6 - r; while (u <= L) { const t = u / L; A.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, (q[1] - p[1]) / L, -(q[0] - p[0]) / L]); u += 6; } r = L - (u - 6); } A[0][3] = A[1][3]; A[0][4] = A[1][4]; }
    const N = A.length, at = (i, k) => { const p = A[Math.max(0, Math.min(N - 1, Math.round(i)))]; return [p[0] + p[3] * p[2] * k, p[1] + p[4] * p[2] * k]; }, xy = (p) => n1(p[0]) + ' ' + n1(p[1]), cote = (k, a = 0, b = N - 1) => { const R = []; for (let i = a; i <= b; i += 2) R.push(at(i, k)); return R; };
    const corps = 'M' + cote(-1).map(xy).join('L') + 'L' + cote(1).reverse().map(xy).join('L') + 'Z';
    // Les épines du dos, une grande, une petite.
    let ep = ''; for (let i = 10, j = 0; i < N - 10; i += 9, j++) { const h = j % 2 ? 1.34 : 1.56; ep += K.p(`M${xy(at(i - 4.4, -.93))}Q${xy(at(i - 1, -1.2))} ${xy(at(i + (i < N / 2 ? 3 : -3), -h))}Q${xy(at(i + 2, -1.15))} ${xy(at(i + 4.4, -.93))}Z`, j % 2 ? OR : RG, o(3)); }
    // Les écailles, en tuiles, et le ventre annelé.
    let ec = ''; for (let j = 0; j < 4; j++) for (let i = (j % 2) * 2.2; i < N; i += 4.4) { const k = -.78 + j * .27; ec += `M${xy(at(i - 2.1, k - .12))}Q${xy(at(i - 2.2, k + .14))} ${xy(at(i, k + .17))}Q${xy(at(i + 2.2, k + .14))} ${xy(at(i + 2.1, k - .12))}`; }
    let an = ''; for (let i = 3; i < N; i += 4) an += `M${xy(at(i, .3))}Q${xy(at(i + (i < N / 2 ? 1.6 : -1.6), .66))} ${xy(at(i, 1))}`;
    const ventre = 'M' + cote(.28).map(xy).join('L') + 'L' + cote(1).reverse().map(xy).join('L') + 'Z';
    s += K.avec(K.fx.ombre(0, 8, 8, .35, '#5a3a10'), ep + K.p(corps, nb ? '#fff' : V, o(5))) + K.p(ec, 'none', o(nb ? 1.8 : 3, '', nb ? '#888' : V2)) + (nb ? '' : K.p('M' + cote(-.98).map(xy).join('L') + 'L' + cote(-.62).reverse().map(xy).join('L') + 'Z', '#1d5a42', 'stroke="none" opacity=".35"')) + K.p(ventre, VE, o(3.4)) + K.p(an, 'none', o(2.8, '', nb ? '#777' : '#b07f22')) + K.p(corps, 'none', o(5));
    // ── La tête, tournée vers la droite ; g : l'air qu'elle a. ──
    const tete = (faux) => { let h = '';
      h += K.p('M-72 -36C-112 -52 -148 -34 -160 2C-140 -14 -118 -14 -104 -2C-92 6 -78 0 -70 -10Z', OR, o(4)) + K.p('M-140 -24L-130 -8M-120 -36L-112 -14M-100 -40L-94 -14', 'none', o(2.6)) + K.p('M-42 -58C-60 -98 -100 -112 -132 -96C-108 -92 -92 -78 -84 -58C-78 -42 -62 -34 -48 -38Z', OR, o(4)) + K.p('M-118 -99L-104 -84M-98 -98L-88 -76M-78 -88L-72 -62', 'none', o(2.6));
      h += K.p('M-88 26C-104 40 -108 62 -98 84C-90 66 -78 58 -64 56C-68 72 -62 88 -48 98C-46 80 -38 68 -24 62Z', nb ? '#fff' : RG, o(4));
      // La mâchoire du bas, la langue, le feu.
      h += K.p(faux ? 'M40 22C74 28 96 20 118 34C132 42 142 34 150 26M118 34C128 46 140 50 152 48' : 'M40 24C74 30 96 24 114 34', 'none', o(faux ? 11 : 13)) + K.p(faux ? 'M40 22C74 28 96 20 118 34C132 42 142 34 150 26M118 34C128 46 140 50 152 48' : 'M40 24C74 30 96 24 114 34', 'none', o(faux ? 5 : 7, '', nb ? '#ccc' : '#d8402e'));
      h += K.p('M-60 52C-30 74 40 72 84 62C104 58 112 46 104 38C84 44 50 42 16 28L-30 18Z', nb ? '#fff' : V, o(4.5)) + K.p('M34 38L42 22L50 41ZM60 43L68 27L76 44ZM84 42L91 30L98 40Z', '#ffffff', o(2.6)) + K.p('M-46 56C-20 66 30 64 70 57', 'none', o(3, '', nb ? '#777' : VE));
      // Le crâne et le museau.
      h += K.p('M-96 6C-98 -40 -58 -76 -14 -74C10 -74 22 -64 34 -52C58 -48 74 -52 88 -58C108 -66 130 -52 130 -32C130 -12 122 6 104 8C74 10 44 6 18 14C-2 22 -22 40 -52 48C-82 44 -96 30 -96 6Z', nb ? '#fff' : V, o(5)) + K.p('M46 8L54 24L62 8ZM74 8L82 25L90 8ZM100 7L106 20L113 4Z', '#ffffff', o(2.6)) + K.p('M18 14C44 6 74 10 104 8', 'none', o(4));
      h += K.p('M-86 0q8 10 16 0M-70 0q8 10 16 0M-78 16q8 10 16 0M-62 16q8 10 16 0M-70 -18q8 10 16 0M-54 -18q8 10 16 0M-54 32q8 8 14 0', 'none', o(3, '', nb ? '#999' : V2)) + K.p('M50 -30q7 9 14 0M66 -34q7 9 14 0M42 -14q7 9 14 0M60 -14q7 9 14 0M78 -16q7 9 14 0', 'none', o(3, '', nb ? '#999' : V2));
      h += K.ov(108, -36, 8, 6, E, rien) + K.p('M92 -46C100 -56 116 -56 122 -46', 'none', o(4));
      h += faux ? K.p('M-26 -34C-14 -50 14 -50 24 -32C10 -24 -12 -24 -26 -34Z', CR, o(4)) + K.p('M-30 -46C-10 -58 14 -54 30 -38', 'none', o(6)) + K.ov(4, -36, 5, 9, E, rien) : K.ov(-2, -34, 23, 21, CR, o(4)) + K.ov(4, -34, 7, 14, E, rien) + K.ro(6, -40, 3.4, '#fff', rien) + K.p('M-28 -54Q-6 -68 20 -56', 'none', o(5));
      return h + (faux ? '' : K.p('M-34 -4Q-24 4 -14 -2', 'none', o(3))); };
    const flamme = (f) => K.p('M0 0C26 -20 44 -4 62 -24C64 -8 84 -10 98 -20C94 -2 104 4 118 4C102 12 96 20 104 34C88 26 74 28 66 40C54 24 28 26 0 0Z', f, o(4)) + K.p('M14 2C34 -6 50 6 72 0C66 12 54 14 48 20C38 12 26 12 14 2Z', nb ? '#fff' : '#ffd65a', rien);
    s += K.avec(K.fx.ombre(0, 8, 7, .35, '#5a3a10'), K.g(196, 366, tete(false), 1.06, 4) + K.g(854, 366, tete(true), 1.06, -4, -1.06));
    // La fumée, en rinceaux d'enluminure.
    s += [1, -1].map(g => K.g(525, 0, volute(-190, 288, 22, 1.2, 1, nb ? '#999' : RG, 5), 1, 0, g)).join('');
    // ── Le titre. ──
    s += [['Le dragon', 101, 104], ['à deux têtes', 209, 108]].map(([t, y, z]) => (nb ? '' : K.decor(K.t(525, y, t, z, { F: U, f: '#fff3d2', q: 'stroke="#fff3d2" stroke-width="16" stroke-linejoin="round"' }))) + K.t(525, y, t, z, { F: U, f: nb ? '#111' : '#8f2114', q: `stroke="${nb ? '#111' : '#8f2114'}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"` })).join('');
    s += K.r(66, 52, 116, 116, nb ? '#fff' : V2, 8, o(4.5)) + K.r(76, 62, 96, 96, nb ? '#fff' : OR, 4, o(3)) + (nb ? '' : [[76, 62], [172, 62], [76, 158], [172, 158]].map(([x, y]) => K.ro(x, y, 9, RG, o(2.6))).join('')) + K.t(124, 104, K.n, 58, { w: 800 });
    s += K.points(866, 86, { pas: 25, signe: (x, y, p) => K.p(`M${x} ${y + 17}C${x - 15} ${y + 14} ${x - 13} ${y - 4} ${x - 4} ${y - 11}C${x - 5} ${y - 4} ${x} ${y - 6} ${x - 1} ${y - 21}C${x + 10} ${y - 10} ${x + 16} ${y + 12} ${x} ${y + 17}Z`, p ? (nb ? '#111' : FE) : nb ? '#fff' : CR, o(2.6)) });
    // La consigne, entre les deux têtes.
    s += K.consigne(356, 262, 326, 170, { z: 28, w: 600, lh: 1.2, a: 'center', v: 'center' });
    // Les deux bannières.
    s += [[204, 'vrai', nb ? '#fff' : V2], [846, 'faux', nb ? '#fff' : RG]].map(([x, t, f]) => K.avec(K.fx.ombre(0, 4, 3, .35, '#5a3a10'), K.p(`M${x - 78} 458H${x + 78}L${x + 64} 482L${x + 78} 506H${x - 78}L${x - 64} 482Z`, f, o(4))) + K.t(x, 477, t.toUpperCase(), 37, { w: 800, f: nb ? '#111' : '#fff6dc', ls: 2 })).join('') + K.p('M306 484C370 470 430 498 482 484M744 484C680 470 620 498 568 484', 'none', o(3.4, '', nb ? '#777' : '#b07f22')) + K.p('M525 470L539 484L525 498L511 484Z', OR, o(3));
    // ── Les phrases : une écaille à chaque bout. ──
    const ecaille = (x, y, l, f) => K.p(`M${x - 33} ${y - 34}Q${x} ${y - 42} ${x + 33} ${y - 34}V${y + 4}C${x + 33} ${y + 26} ${x + 14} ${y + 32} ${x} ${y + 40}C${x - 14} ${y + 32} ${x - 33} ${y + 26} ${x - 33} ${y + 4}Z`, CR, o(4)) + K.p(`M${x - 25} ${y - 27}Q${x} ${y - 33} ${x + 25} ${y - 27}V${y + 3}C${x + 25} ${y + 20} ${x + 10} ${y + 25} ${x} ${y + 31}C${x - 10} ${y + 25} ${x - 25} ${y + 20} ${x - 25} ${y + 3}Z`, 'none', o(2, '', nb ? '#999' : f)) + K.t(x, y - 6, l, 43, { w: 700 });
    const ligne = (y, n, t, g, d, ex) => K.p(`M246 ${y - 31}Q520 ${y - 37} 804 ${y - 31}V${y + 31}Q520 ${y + 37} 246 ${y + 31}Z`, ex ? (nb ? '#fff' : '#fbeec8') : CR, o(3, ex ? 'stroke-dasharray="10 7"' : '', nb ? '#111' : '#8a5a1c')) + (ex ? K.t(260, y - 4, 'Exemple', 27, { a: 'start', w: 700, f: nb ? '#111' : '#8f2114' }) : K.t(282, y - 5, n, 38, { w: 700, f: nb ? '#111' : '#8f2114' })) + K.t(ex ? 590 : 552, y - 5, t, 34, { w: 600 }) + ecaille(204, y, g, V2) + ecaille(846, y, d, RG);
    s += ligne(556, 0, 'Un œuf est carré.', 'C', 'B', 1) + K.ro(846, 555, 41, 'none', o(6, '', nb ? '#111' : c('corr')));
    s += P7.map(([t, v, g, d], i) => { const y = 640 + i * 80.5; return ligne(y, i + 1, t, g, d) + K.entoure(v ? 204 : 846, y - 1, 42, 7); }).join('');
    // ── Les pattes, et le parchemin roulé de la réponse. ──
    const patte = (g) => K.g(525 - 93 * g, 245, K.p('M-262 1286C-300 1276 -330 1296 -330 1330C-330 1352 -318 1366 -306 1372H-226C-212 1346 -222 1300 -262 1286Z', nb ? '#fff' : V, o(5)) + K.p('M-314 1318q9 9 17 0M-296 1318q9 9 17 0M-278 1318q9 9 17 0M-305 1336q9 9 17 0M-287 1336q9 9 17 0M-269 1336q9 9 17 0', 'none', o(3, '', nb ? '#999' : V2)) + [-312, -284, -256, -230].map(x => K.p(`M${x - 13} 1360C${x - 15} 1344 ${x + 15} 1344 ${x + 13} 1360L${x + 10} 1368C${x + 8} 1384 ${x + 2} 1392 ${x - 3} 1396C${x - 8} 1388 ${x - 11} 1378 ${x - 11} 1368Z`, OR, o(3.4))).join(''), .8, 0, .8 * g);
    s += K.avec(K.fx.ombre(0, 8, 6, .35, '#5a3a10'), K.p('M54 1346Q525 1332 996 1346V1492Q525 1502 54 1492Z', nb ? '#fff' : '#fbeec8', o(4.5)) + [[54, -1], [996, 1]].map(([x, g]) => K.p(`M${x} 1338C${x + 30 * g} 1338 ${x + 30 * g} 1500 ${x} 1500C${x - 14 * g} 1500 ${x - 14 * g} 1338 ${x} 1338Z`, nb ? '#eee' : '#dcbf80', o(4))).join(''));
    s += patte(1) + patte(-1);
    return s + K.cases(1399, { cote: 84, jeu: 40, z: 56, marque: 26, dessin: (x, y, q) => K.r(x, y, q, q, '#fffdf4', 6, o(4)) }) + K.pied({ z: 20, w: 600 }); },
  etapes: ['Vrai : le triangle, l’araignée, la moitié de 8, le carré. On prend à gauche L, G, E, E.', 'Faux : 7 est impair, 10 + 10 font 20, et une semaine a sept jours. On prend à droite E, N, D.', 'Et un dragon à deux têtes, vrai ou faux ? C’est une légende.'] };

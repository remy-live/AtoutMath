// LE GRAVEUR DE DÉS — cinq dés dépliés, une face vide sur chacun. La commande donne des probabilités : quel nombre graver ? Les cinq nombres sont le code.
// Il faut passer de la probabilité au nombre de faces (un tiers de six faces, c'est deux) puis compter ce qui manque. Le nombre cherché n'est pas toujours celui de la commande : « 5 ou 6 : un demi, un 6 : un sixième » demande un 5.
// Unicité : verifier() essaie les six nombres sur chaque dé, un seul convient ; il vérifie aussi que chaque patron se referme en cube, en le faisant rouler.
import { frac } from '../maths.mjs';
import { boules, chance, crayon, doux, egale, etoile, P, RIEN, vers } from '../outils-5-16.mjs';
const U = (n) => (f) => f === n;
// Un dé : les carrés du patron et leur nombre (0 : à graver) ; la commande : [ce qu'on lit, l'évènement, sa probabilité], ou une phrase.
const DES = [
  { N: [[1, 0, 3], [0, 1, 1], [1, 1, 4], [2, 1, 3], [3, 1, 2], [1, 2, 0]], C: [['pair', f => f % 2 === 0, [1, 2]], ['un 4', U(4), [1, 3]]] },
  { N: [[0, 0, 5], [1, 0, 1], [1, 1, 2], [2, 1, 0], [2, 2, 5], [3, 2, 1]], C: [['un 1', U(1), [1, 2]], ['un 5', U(5), [1, 3]], ['un 2', U(2), [1, 6]]] },
  { N: [[3, 0, 6], [0, 1, 2], [1, 1, 0], [2, 1, 1], [3, 1, 3], [0, 2, 5]], C: [['5 ou 6', f => f > 4, [1, 2]], ['un 6', U(6), [1, 6]]] },
  { N: [[0, 0, 4], [1, 0, 6], [2, 0, 3], [2, 1, 6], [3, 1, 0], [4, 1, 1]], C: [['multiple de 3', f => f % 3 === 0, [2, 3]], ['un 6', U(6), [1, 3]]] },
  { N: [[2, 0, 4], [0, 1, 0], [1, 1, 2], [2, 1, 6], [3, 1, 4], [1, 2, 2]], T: 'Le 2, le 4 et le 6 ont<br>la même probabilité.', M: [2, 4, 6] }];
const convient = (D, k) => { const F = D.N.map(c => c[2] || k); return D.M ? D.M.every(m => egale(chance(F, U(m)), P(1, D.M.length))) : D.C.every(([, f, [a, b]]) => egale(chance(F, f), P(a, b))); };
const manque = (D) => { const L = [1, 2, 3, 4, 5, 6].filter(k => convient(D, k)); if (L.length !== 1) throw new Error('faces possibles : ' + L); return L[0]; };
/** Le patron se referme-t-il en cube ? On fait rouler un dé de carré en carré : il doit poser six faces différentes. */
const cube = (N) => { const la = new Set(N.map(c => c[0] + ',' + c[1])), vu = new Map(), roule = (x, y, [d, h, n, s, e, o]) => { const k = x + ',' + y; if (!la.has(k) || vu.has(k)) return; vu.set(k, d); roule(x + 1, y, [e, o, n, s, h, d]); roule(x - 1, y, [o, e, n, s, d, h]); roule(x, y + 1, [s, n, d, h, e, o]); roule(x, y - 1, [n, s, h, d, e, o]); }; roule(N[0][0], N[0][1], [0, 1, 2, 3, 4, 5]); return vu.size === 6 && new Set(vu.values()).size === 6; };
export default { nom: 'Le graveur de dés', reponse: '41536', dur: 2, maths: ['d’une probabilité à la composition d’un dé'], mecanisme: 'graver la face qui manque', monde: 'l’atelier d’un pic-vert graveur, ses estampes qui sèchent sur un fil', source: '5e, chapitre 16',
  police: 'stix-two-text', polices: ['playfair-display'], C: { encre: '#1d2c55', papier: '#f2e3c2', feuille: '#fffcf3', cuivre: '#e08a45', cuivre2: '#ffdcb5', vert: '#6f9a3c', rouge: '#c8322b', corr: '#c21f3a' }, NB: { papier: '#ffffff', feuille: '#ffffff', cuivre: '#e0e0e0', cuivre2: '#ffffff', vert: '#ffffff', rouge: '#ffffff' },
  consigne: 'Ces dés sont équilibrés, mais une face est vide. Grave-y le nombre, de 1 à 6, qui donne les probabilités demandées. Écris le code.', pouce: 'Un dé a six faces : une probabilité d’un tiers, combien de faces est-ce ?',
  verifier: () => { DES.forEach((D, i) => { if (!cube(D.N)) throw new Error('le patron ' + (i + 1) + ' ne se referme pas'); }); const V = DES.map(manque); if (V.reduce((a, b) => a + b) !== 19) throw new Error('la somme affichée'); return V.join(''); },
  marque: (K, i) => K.g(0, 0, K.r(-46, -21, 92, 42, K.nb ? '#fff' : K.c('cuivre2'), 6, K.o(3.4)) + K.t(0, 1, 'dé ' + (i + 1), 36, { w: 700 })),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, T, D, O, C, oeil } = crayon(K, 3.8), n1 = K.n1, q = K.alea(156), G = 'playfair-display', fin = (x) => K.hachures('fin' + x, nb ? '#999999' : E, { pas: 7, e: 1.5, a: x });
    // Le mur : des planches gravées, leurs veines et leurs nœuds.
    let s = K.fond(nb ? '#fff' : c('papier')) + `<g opacity="${nb ? .3 : .42}">` + K.suite(12, i => { const x = -20 + i * 92; return K.li(x, -30, x, 1620, 2.4).replace(E, nb ? '#999' : '#8d6a33') + K.suite(5, k => { const a = x + 12 + k * 17, b = q(-10, 1300), l = q(140, 420); return K.p(`M${n1(a)} ${n1(b)}q${n1(q(-9, 9))} ${n1(l / 2)} 0 ${n1(l)}`, 'none', K.o(1.6, '', nb ? '#999' : '#a9803f')); }).join('') + (i % 3 === 1 ? [0, 1, 2, 3].map(k => K.ov(x + 46, 700 + (i * 171) % 560, 6 + k * 7, 13 + k * 12, 'none', K.o(1.6, '', nb ? '#aaa' : '#a9803f'))).join('') : ''); }).join('') + '</g>';
    // ── Le titre gravé : une lettre pleine, et ses hachures décalées. ──
    s += K.decor(K.t(72, 111, 'Le graveur de dés', 90, { F: G, w: 900, a: 'start', f: fin(45) })) + K.t(68, 104, 'Le graveur de dés', 90, { F: G, w: 900, a: 'start', f: nb ? '#fff' : c('cuivre'), q: `stroke="${E}" stroke-width="${nb ? 6 : 9}" paint-order="stroke" stroke-linejoin="round"` });
    // Le cachet de cire du numéro (les burins de la difficulté sont sur l'établi).
    s += F(boules(K.suite(9, i => [...vers([922, 100], i * 40, 38), 21 + (i * 5) % 6])), c('rouge')) + K.ro(922, 100, 50, nb ? '#fff' : c('rouge'), RIEN) + K.ro(922, 100, 41, nb ? '#fff' : '#fff4e4', K.o(3.4)) + K.t(922, 102, K.n, 42, { w: 700 });
    // ── La consigne, entre deux filets. ──
    s += K.r(66, 178, 918, 154, nb ? '#fff' : c('feuille'), 4, K.o(4)) + K.r(74, 186, 902, 138, 'none', 2, K.o(1.8)) + K.consigne(82, 183, 886, 144, { z: 42, lh: 1.07, w: 600, a: 'center', v: 'center', ls: -.3 });
    // ── Les trois fils, et les estampes qui y sèchent. ──
    const haut = [370, 669, 968], G2 = [66, 547];
    s += haut.map(y => K.p(`M-30 ${y - 8}Q286 ${y + 14} 526 ${y - 2}T1080 ${y - 8}`, 'none', K.o(4.4))).join('');
    const pince = (x, y) => Fq(x - 8, y - 17, 16, 40, c('cuivre'), 3, '#fff', 3.4) + D(`M${x - 8} ${y + 1}h16`, 3);
    s += DES.map((De, i) => { const x = G2[i % 2], y = haut[i >> 1], w = 437, h = 276, X = Math.max(...De.N.map(n => n[0])) + 1, Y = Math.max(...De.N.map(n => n[1])) + 1, t = 57, x0 = Math.max(x + w / 2 - X * t / 2, x + 138), y0 = y + 12 + (171 - Y * t) / 2;
      let g = C(K.r(x + 7, y + 9, w, h, E, 3, 'stroke="none" opacity=".22"')) + K.r(x, y, w, h, nb ? '#fff' : c('feuille'), 3, K.o(3.8)) + C(K.p(`M${x + w} ${y + h}l-36 0l36 -36z`, '#e7d6b2', K.o(3)));
      // Le patron de cuivre : chaque face, son nombre ; la face vide est blanche et pointillée.
      g += C(De.N.map(([a, b]) => K.r(x0 + a * t + 6, y0 + b * t + 7, t, t, E, 0, 'stroke="none" opacity=".25"')).join('')) + De.N.map(([a, b, n]) => { const A0 = x0 + a * t, B = y0 + b * t; return n ? K.r(A0, B, t, t, nb ? '#fff' : c('cuivre2'), 2, K.o(3.8)) + (nb ? '' : K.p(`M${n1(A0 + 5)} ${n1(B + t - 5)}V${n1(B + 5)}H${n1(A0 + t - 5)}`, 'none', K.o(2.2, '', '#fff3e2'))) + K.t(A0 + t / 2, B + t / 2 + 2, n, 42, { w: 700 }) : ''; }).join('');
      g += De.N.filter(n => !n[2]).map(([a, b]) => { const A0 = x0 + a * t, B = y0 + b * t; return K.r(A0, B, t, t, '#fff', 2, K.o(3.8)) + K.r(A0 + 6, B + 6, t - 12, t - 12, 'none', 2, K.o(2.4, 'stroke-dasharray="1 7"', nb ? '#777' : c('rouge'))) + K.corr(K.t(A0 + t / 2, B + t / 2 + 2, manque(De), 44, { w: 700, f: K.ROUGE })); }).join('');
      // La commande.
      const yc = y + 229; if (De.T) g += K.txt(x + 16, yc - 43, w - 32, 86, De.T, { z: 37, lh: 1.1, w: 600, a: 'center', v: 'center' });
      else { const L = De.C.map(([m]) => m.length < 5 ? 84 : m.length < 7 ? 126 : 234), W = L.reduce((a, l) => a + l + 49, 0) + (L.length - 1) * 9; let u = x + w / 2 - W / 2; De.C.forEach(([m, , [a, b]], k) => { g += K.r(u, yc - 42, L[k] + 49, 84, '#fff', 5, K.o(3.4)) + K.p(`M${n1(u + 5)} ${yc - 42}h${L[k] - 5}v84h${5 - L[k]}q-5 0 -5 -5v-74q0 -5 5 -5z`, nb ? '#ececec' : c('cuivre2'), K.o(3.4)) + K.t(u + L[k] / 2, yc + 1, m, 37, { w: 600 }) + frac(K, u + L[k] + 24.5, yc, a, b, 36, { w: 700 }); u += L[k] + 58; }); }
      // Le nom du dé, au coin ; les pinces.
      g += K.g(x + 53, y + 42, K.r(-46, -21, 92, 42, nb ? '#fff' : c('cuivre2'), 6, K.o(3.4)) + K.t(0, 1, 'dé ' + (i + 1), 36, { w: 700 }));
      return g + pince(x + 118, y + 2) + pince(x + w - 32, y + 1); }).join('');
    // ── Le pic-vert, agrippé à son poteau, qui grave la pancarte du contrôle. ──
    s += F('M604 966C596 1070 606 1180 578 1270H852C818 1180 816 1060 824 966C780 954 640 954 604 966Z', '#b87a45') + K.p('M604 966C596 1070 606 1180 578 1270H626C642 1180 634 1060 642 960Z', fin(90), RIEN) + D('M786 980q10 60 0 90M800 1190q2 40 18 68M700 1240v24M740 1242v20', 3, '#7b4c25', '#999');
    s += K.r(541, 1000, 234, 226, nb ? '#fff' : c('cuivre'), 6, K.o(4.4)) + K.r(552, 1011, 212, 204, nb ? '#fff' : c('feuille'), 3, K.o(3)) + [[547, 1006], [769, 1006], [547, 1220], [769, 1220]].map(([x, y]) => K.ro(x, y, 2.6, E, RIEN)).join('') + ['Somme du', 'code, pour', 'vérifier :'].map((t, k) => K.t(658, 1039 + k * 39, t, 36, { w: 700 })).join('') + K.t(658, 1172, '19', 70, { w: 700 });
    s += K.g(912, 1108, pic(K, fin));
    // Des copeaux de cuivre, le banc, les cinq cases.
    s += D('M868 1234q12 -10 16 4t-12 8M962 1236q16 -4 12 8t-16 0M930 1246q10 -6 12 6', 4, c('cuivre'), '#777');
    s += F('M-40 1268H1090V1640H-40Z', '#c98d55') + D('M-30 1286H1080', 3) + C(K.p('M-40 1290H1090V1640H-40Z', K.hachures('banc', '#8a5427', { pas: 13, e: 1.8, a: 88 }), 'stroke="none" opacity=".4"'));
    s += K.points(937, 1424, { pas: 27, signe: (x, y, p) => K.g(x, y, F('M-4 0H4L3 50L-3 58Z', '#e9edf5', '#ffffff', 3) + F('M-7 -18H7V2H-7Z', c('cuivre'), '#ffffff', 3) + F('M-10 -46C-12 -62 12 -62 10 -46L7 -18H-7Z', p ? c('rouge') : '#fffcf3', p ? '#111' : '#fff', 3)) });
    return s + K.cases(1370, { cote: 106, jeu: 50, z: 86, marque: 29, dessin: (x, y, k) => K.r(x - 9, y - 9, k + 18, k + 18, nb ? '#fff' : c('cuivre2'), 5, K.o(4)) + K.r(x, y, k, k, '#fff', 3, K.o(4)) }) + K.r(-40, 1501, 1130, 110, nb ? '#fff' : c('papier'), 0, K.o(3.6)) + K.pied({ z: 20, w: 600 }); },
  etapes: ['Je compte en faces. Dé 1 : un tiers de 6 faces, c’est deux 4 ; il n’y en a qu’un, je grave 4 (et 3 faces sont paires). Dé 2 : il faut trois 1, il en manque un.', 'Dé 3 : trois faces « 5 ou 6 », mais un seul 6 ; je grave 5. Dé 4 : quatre multiples de 3, dont deux 6 ; je grave 3.', 'Dé 5 : deux 2, deux 4, donc deux 6 ; je grave 6. Code 41536, et 4 + 1 + 5 + 3 + 6 = 19.'] };
/** Un pic-vert accroché à droite, le bec pointé vers la gauche ; (0, 0) est son ventre. */
function pic(K, fin) { const nb = K.nb, { F, Fr, D, C } = crayon(K, 4); return F('M-10 74L-34 142L-12 130L-2 148L18 78Z', '#4f7428', '#dddddd') + F('M-26 -66C-44 -20 -46 40 -18 86C16 96 34 60 34 14C34 -30 18 -56 10 -72Z', '#dfe7a8') + F('M10 -72C40 -50 52 0 44 44C38 84 14 108 -8 110C10 80 8 30 0 -10C-4 -34 -2 -58 10 -72Z', '#6f9a3c', '#eeeeee') + C(K.p('M10 -72C40 -50 52 0 44 44C38 84 14 108 -8 110C10 80 8 30 0 -10C-4 -34 -2 -58 10 -72Z', fin(20), 'stroke="none" opacity=".45"')) + D('M8 4q18 8 32 0M10 32q16 8 30 2M8 60q14 8 26 2', 3)
    + F('M-46 -92L-140 -84Q-142 -78 -138 -76L-44 -70Z', '#ffc64b') + D('M-134 -80L-50 -80', 3) + F('M-48 -98C-48 -126 -24 -142 2 -140C32 -136 42 -108 30 -80C22 -60 -8 -54 -30 -62C-44 -68 -50 -80 -48 -98Z', '#6f9a3c') + F('M-46 -104C-44 -134 -18 -150 12 -146C34 -144 52 -128 60 -104C42 -114 22 -122 0 -120C-18 -118 -34 -112 -46 -104Z', '#d6322b', '#cccccc') + F('M-44 -76C-30 -80 -16 -74 -8 -60C-20 -54 -38 -60 -44 -76Z', '#1d2c55', '#111', 3)
    + Fr(-20, -96, 14, '#ffffff') + K.ro(-24, -95, 6.4, K.encre, RIEN) + K.ro(-20, -96, 20, 'none', K.o(4.4, '', nb ? '#111' : '#e08a45')) + D('M0 -96L30 -92', 4, nb ? '#111' : '#e08a45') + D('M-38 2L-78 -6M-78 -6L-98 -16M-78 -6L-100 0M-36 44L-76 42M-76 42L-96 32M-76 42L-98 50', 6); }

// LES SIX HUBLOTS — la coque du Nautilus en gros plan. La phrase donne la valeur de x ; l'échelle peinte sur la coque change chaque
// résultat en lettre ; et l'on range du plus petit au plus grand.
//
// Le plan posait les lettres sur les hublots : D, O, N, J, O, N se devinait sans la phrase. Elles sont sur l'échelle de tirant d'eau, comme
// en portent les vraies coques, parmi dix-huit autres.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, suite, hasard, melange, rouge } = K;
// ax² + bx + c
const HUB = [{ a: -1, b: 0, c: 6, L: ['6 −', { p: 'x', e: '2' }] }, { a: 0, b: 5, c: 3, L: ['5x + 3'] }, { a: 1, b: 0, c: 4, L: [{ p: 'x', e: '2' }, '+ 4'] }, { a: 0, b: -2, c: 1, L: ['1 − 2x'] }, { a: 3, b: 0, c: -1, L: [{ p: '3x', e: '2' }, '− 1'] }, { a: 0, b: 1, c: -1, L: ['x − 1'] }];
const VX = -2, val = (h, x = VX) => h.a * x * x + h.b * x + h.c, s1 = (v) => String(v).replace('-', '−'), VMIN = -10, VMAX = 13;
const ECH = (() => { const F = { [-7]: 'D', [-3]: 'O', 2: 'N', 5: 'J', 8: 'O', 11: 'N', 1: 'S', 13: 'T', 10: 'A', 0: 'E' }, m = melange(hasard(6), [...'BCFGHILMPRUVKZ']), E = {}; let i = 0; for (let v = VMIN; v <= VMAX; v++) E[v] = F[v] || m[i++]; return E; })();
const HX = i => i % 2 ? 634 : 226, HY = i => 302 + Math.floor(i / 2) * 366, R = 124, EY = v => 176 + (VMAX - v) * 45.4, XE = 948;
const LISTE = [...HUB].sort((a, b) => val(a) - val(b)), ecrit = (h) => h.L.map(k => typeof k === 'string' ? k : k.p + '²').join(' ');
export default { n: 10, cle: 'p10', nom: 'Les six hublots', reponse: 'DONJON', teinte: '#1f6f86', dur: 4, niveau: '4', geste: 'calculer', materiel: 'un crayon, et la phrase des neuf premières pages',
  maths: ['calcul littéral', 'ranger des nombres relatifs'],
  cadre: [20, 140, 1010, 760], finale: 'La phrase dit par quoi remplacer *x* : par *−2*. On calcule les six hublots, on lit la lettre de chaque résultat sur l\'échelle peinte à droite, et l\'on *range* du plus petit au plus grand. Avec x = 2, l\'erreur la plus fréquente, les lettres ne font pas un mot.',
  phrase: 'Tes neuf morceaux disent quoi faire des six hublots. L\'échelle change les résultats en lettres, du plus petit au plus grand.',
  verifier() { const lire = (x) => HUB.map(h => val(h, x)).sort((a, b) => a - b).map(v => ECH[v] || '?').join(''); if (new Set(HUB.map(h => val(h))).size < 6) throw Error('deux résultats égaux'); if (lire(2) === lire(VX)) throw Error('le signe de x ne change rien'); return lire(VX); },
  dessin() { const B = K.billet(this), P = K.planche(this, { hm: 56, cote: 82, gap: 18, marque: (i, x, y) => ({ fond: D.hublot(x, y, 7 + i * 2.7, '', { n: 0, ombre: 'ombrePC', k: 1.34, verre: .6 }) }) }), r = hasard(9); let T = '';
    // l'eau, le sable, puis la coque qui remplit la page
    let F = D.DEFS + D.eau(K.TOUT, { c: 'claire' }) + D.sable(1392, 10, 4) + D.corail(70, 1420, 150, '#ef6a52', 5) + D.corail(985, 1416, 140, '#f3a83e', 8) + D.boule(150, 1440, 34, '#e98fb4', 4) + D.boule(905, 1446, 30, '#b48fd0', 6);
    const co = 'M-10 -10H1060V1206Q800 1292 525 1300T-10 1250Z', [Dc, uc] = K.lin([[0, '#f0b183'], [.35, '#d98a55'], [.7, '#c4743f'], [.92, '#8f4c26'], [1, '#6f8f8a']], .2, 0, .5, 1); F += K.f('ombre', Dc + p(co, uc, D.ombre(D.CUIVRE, .65), 4)) + K.texture(co, 'verdet', .5) + K.texture(co, 'patine', .3) + K.texture(co, 'brosse', .16);
    const joint = (d) => p(d, 'none', D.ombre(D.CUIVRE, .5), 3.4, 'opacity=".8"') + p(d, 'none', K.clair(D.CUIVRE, .6), 1.8, 'opacity=".8" transform="translate(3 3)"'); let C = [488, 854].map(y => joint(`M-10 ${y}Q525 ${y + 16} 1060 ${y - 6}`) + suite(27, i => D.rivet(14 + i * 40, y - 13 + 16 * (1 - ((i * 40 - 511) / 520) ** 2) * .5, 4.4, D.CUIVRE) + D.rivet(14 + i * 40, y + 17 + 16 * (1 - ((i * 40 - 511) / 520) ** 2) * .5, 4.4, D.CUIVRE)).join('')).join('') + joint('M430 -10V1300') + D.rivets(416, 140, 416.1, 1290, 36, 4.4, D.CUIVRE) + D.rivets(446, 140, 446.1, 1290, 36, 4.4, D.CUIVRE); C += K.texture(co, 'caustique', .4) + p('M-10 1236Q300 1290 525 1286T1060 1192', 'none', '#fff', 7, 'opacity=".25"'); F += K.rogne(co, C);
    // les hublots : la lumière du dedans, et ce que l'on devine sur le rebord
    const OBJ = [['potted-plant', -46, 92], ['cat', 44, 92], ['globe-showing-europe-africa', -44, 74], ['teapot', 42, 78], ['books', -42, 78], ['mantelpiece-clock', 44, 82]];
    HUB.forEach((h, i) => { const x = HX(i), y = HY(i), [n, dx, s] = OBJ[i], [D1, w] = K.rdl([[0, '#fffef4'], [.6, '#fff4cc'], [1, '#ffdc8a']], .5, .4, .62), seuil = y + 82; F += K.halo(x, y, R * 1.75, '#fff0b8', .55) + D.hublot(x, y, R, D1 + ro(x, y, R + 2, w) + rr(x - R, seuil, 2 * R, 60, 0, '#a86a3a') + li(x - R, seuil + 1, x + R, seuil + 1.1, '#d99a5c', 4) + (n === 'globe-showing-europe-africa' ? rr(x + dx - 5, seuil - 12, 10, 14, 1, '#6b3a1e') + K.ico(n, x + dx, seuil - s / 2 - 6, s, { ombre: false }) : K.ico(n, x + dx, seuil - s * .44, s, { ombre: false })), { n: 14, k: 1.2, verre: .3 });
      T += K.ligne(x, y - 34, h.L, 45, K.ENC, 800); F += D.plaque(x, y + 160, 176, 66, { e: 5, vis: false }); T += t(x - 54, y + 160, '=', 34, K.ENC, 800) + K.vide(x + 20, y + 160, 104, 46, s1(val(h)), 32); });
    // l'échelle de tirant d'eau, peinte à la main sur le cuivre
    const y0 = EY(VMAX) - 25, hE = EY(VMIN) - EY(VMAX) + 50; F += K.f('ombrePC', rr(XE - 82, y0, 168, hE, 10, '#fdf7e6', D.ombre(D.CUIVRE, .5), 3)) + K.texture(K.boite(XE - 82, y0, 168, hE), 'vieux', .16) + rr(XE - 76, y0 + 6, 156, hE - 12, 6, 'none', '#1f6f86', 2);
    for (let v = VMIN; v <= VMAX; v++) { const y = EY(v); F += (v > VMIN ? li(XE - 72, y + 22.7, XE + 76, y + 22.8, '#c9d8cf', 1.4) : '') + li(XE - 76, y, XE - 62, y + .1, '#1f6f86', v % 5 ? 3 : 6) + ro(XE + 48, y, 19, '#ffffff', '#1f6f86', 2); T += t(XE - 22, y, s1(v), 28, v ? '#0f4f63' : '#c62828', 800) + t(XE + 48, y, ECH[v], 24, K.ENC, 800); }
    T += rouge(LISTE.map((h, i) => { const y = EY(val(h)); return rr(XE - 60, y - 21, 134, 42, 10, 'none', K.ROUGE, 4.5) + ro(XE - 70, y, 14, K.ROUGE, '#fff', 2) + t(XE - 70, y, i + 1, 17, '#fff', 800); }).join(''));
    // ce qui vit contre la coque
    F += K.etoileMer(430, 214, 24, 12, '#ef7f4a') + K.etoileMer(52, 520, 20, 30, '#e0567a') + D.banc(12, 430, 690, 46, 60, 26, '#f2c23c', 1, 7) + K.ico('octopus', 430, 1050, 92) + K.ico('snail', 812, 520, 40) + K.etoileMer(838, 1190, 20, -8, '#f3b34e') + D.varech(26, 1500, 330, '#8fae3e', 3) + D.algue(1030, 1500, 260, '#2f9a80', 5) + D.bulles(26, 380, 140, 480, 1000, 5, { r: 8 }) + D.bulles(10, 60, 1000, 110, 1230, 8, { r: 7 });
    return { fond: D.chaud(F) + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Sans la phrase, on ne sait pas quelle valeur donner à x.', 'Avec x = 2, les six lettres rangées ne font pas un mot.', 'Le carré de −2 est 4 : c\'est le piège de trois hublots.'],
  solution: 'x vaut −2. ' + LISTE.map(h => `${ecrit(h)} = ${s1(val(h))}, ${ECH[val(h)]}`).join(' ; ') + '. La clé est DONJON : elle annonce le château fort.',
  pouces: ['Relis ta phrase : par quel nombre faut-il remplacer x ?', '5x veut dire 5 × x : avec x = −2, c\'est 5 × (−2). Et x² veut dire x × x.', 'Le plus petit des six résultats est −7. Quelle lettre est en face, sur l\'échelle ?'] };

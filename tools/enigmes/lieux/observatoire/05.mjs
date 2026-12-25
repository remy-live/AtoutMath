// LES TROIS VISÉES — trigonométrie dans la neige, à l'aube : une hauteur par la tangente, une par le sinus, un angle par la tangente.
//
// Les trois triangles sont dessinés à l'échelle (chacun la sienne) : l'œil peut vérifier l'ordre de grandeur. Le tableau porte aussi
// ce que donnent les erreurs d'élève : le sinus ou le cosinus à la place, le quotient à l'envers.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, g, suite, hasard, rouge, rad, n1 } = K;
// q : ce que l'on cherche ; P : [sommet de l'angle, pied de l'angle droit, sommet haut] calculés à partir des données, jamais à la main
const V = [{ an: 37, adj: 80, k: 5, x: 118, sol: 476, sens: 1, f: q => q.adj * Math.tan(rad(q.an)) }, { an: 35, hyp: 90, k: 5.05, x: 976, sol: 800, sens: -1, f: q => q.hyp * Math.sin(rad(q.an)) }, { adj: 60, opp: 25, k: 8, x: 118, sol: 1096, sens: 1, f: q => Math.atan(q.opp / q.adj) * 180 / Math.PI }];
const FIG = V.map(q => { const b = q.adj ?? q.hyp * Math.cos(rad(q.an)), h = q.opp ?? (q.hyp ? q.hyp * Math.sin(rad(q.an)) : q.adj * Math.tan(rad(q.an))); return { A: [q.x, q.sol], B: [q.x + q.sens * b * q.k, q.sol], C: [q.x + q.sens * b * q.k, q.sol - h * q.k] }; });
const TABLE = [[23, 'I'], [25, 'A'], [48, 'E'], [52, 'U'], [60, 'Q'], [63, 'O'], [65, 'T'], [67, 'R'], [74, 'S'], [90, 'D'], [106, 'N'], [129, 'L']];
export default { n: 5, cle: 'p05', nom: 'Les trois visées', reponse: 'QUI', teinte: '#a4486a', dur: 4, niveau: '3', geste: 'calculer', materiel: 'une calculatrice (en degrés)',
  maths: ['trigonométrie', 'arrondi à l\'unité'],
  phrase: 'Calcule les deux hauteurs et l\'angle marqués « ? », arrondis à l\'unité, avec ta calculatrice. Le tableau donne les lettres.',
  verifier() { return V.map((q, i) => { const { A, B: b, C } = FIG[i], v = q.f(q), an = Math.atan2(b[1] - C[1], Math.abs(b[0] - A[0])) * 180 / Math.PI; if (q.an && Math.abs(an - q.an) > .01) throw Error('triangle faux'); const u = Math.abs(v - Math.round(v)); if (u > .45) throw Error('arrondi douteux : ' + v); const l = TABLE.filter(k => k[0] === Math.round(v)); if (l.length !== 1) throw Error('pas dans le tableau : ' + v); return l[0][1]; }).join(''); },
  dessin() { const B = K.billet(this, { z: 25 }), P = K.planche(this, { hm: 48, cote: 84, gap: 26, marque: (i, x, y) => D.pastille(x, y, i + 1, 20, this.teinte) }), r = hasard(18); let T = '';
    let F = D.DEFS + K.cielD(760, [[0, '#86aee0'], [.28, '#c3c8ec'], [.5, '#f6c6d2'], [.72, '#ffe0bd'], [1, '#fff3da']]) + K.halo(700, 420, 420, '#fff0c4', .9) + K.rayons(700, 430, 760, 15, '#fff6d8', .32, 180, 360) + K.nuage(300, 190, .8, { c: '#fff2ee', b: '#e6b4c8', o: .85 }) + K.nuage(700, 200, .7, { c: '#fff4ec', b: '#efc0c0', o: .85 });
    F += D.chaine(470, 230, 6, '#a9b3dc', 9, { neige: .62, cn: '#fff6f2', cno: '#c5c6e8', m: -1, w: 2.1 });
    // trois terrasses de neige, avec leurs ombres bleues
    const neige = (y, gr, c) => { const q = hasard(gr), Pz = suite(9, i => [-20 + i * 136.3, y + (q() - .5) * 9]), d = K.courbe(Pz, false) + 'V1500H-20Z', [E, v] = K.lin([[0, '#ffffff'], [.12, c], [.36, '#dfe6f8'], [1, '#cbd6f2']]); return K.f('flou7', p(K.courbe(Pz, false), 'none', '#8f9cd0', 16, 'opacity=".35"')) + E + p(d, v, '') + K.texture(K.boite(0, y - 6, 1050, 330), 'neigeT', .22); };
    const ombreN = (x, y, a, b) => K.f('flou3', ov(x + a * .4, y + 3, a, b, '#7f8fc9', '', 0, 'opacity=".4"'));
    // premier plan du haut : la coupole sous la neige
    F += D.foret(560, 1060, 470, 86, 13, '#5f86a0', 6, { neige: .8 }) + neige(474, 3, '#f7f3fb') + D.coupole(838, 392, 92, { phi: -30, a: -112, neige: 1, m: '#f4e3d2', c: '#d7deee', h: .86 });
    F += D.sapin(1000, 486, 150, '#4d7a8f', 4, { neige: 1 }) + D.sapin(668, 482, 110, '#4d7a8f', 7, { neige: 1 }) + D.foret(-10, 480, 790, 100, 9, '#5f86a0', 12, { neige: .8 }) + neige(798, 5, '#f5f4fc');
    F += D.sapin(60, 812, 210, '#457287', 3, { neige: 1 }) + D.sapin(172, 806, 150, '#4d7a8f', 9, { neige: 1 }) + K.ico('snowman', 296, 770, 92) + ombreN(296, 812, 50, 7) + D.sapin(396, 808, 120, '#4d7a8f', 14, { neige: 1 });
    F += D.foret(640, 1060, 1088, 120, 8, '#5f86a0', 21, { neige: .8 }) + neige(1094, 8, '#f5f4fc');
    F += FIG.map(({ A, B: b, C }) => D.poly([A, b, C], '#ffffff', '', 0, 'opacity=".5"')).join('');
    // 1 : le mât de la girouette
    { const [x, y] = FIG[0].C, s = FIG[0].B[1], n = 12, w = u => 5 + 15 * u; F += ombreN(x, s, 40, 6) + K.f('ombreP', [-1, 1].map(m => li(x + m * w(0), y + 14, x + m * w(1), s, '#7a4a5e', 5)).join('') + suite(n, i => { const a = i / n, b = (i + 1) / n, Y = u => y + 14 + (s - y - 14) * u; return li(x - w(a), Y(a), x + w(b), Y(b), '#a06a80', 2.4) + li(x + w(a), Y(a), x - w(b), Y(b), '#a06a80', 2.4) + li(x - w(b), Y(b), x + w(b), Y(b), '#7a4a5e', 2.6); }).join('') + rr(x - 13, y + 8, 26, 8, 3, '#7a4a5e')) + K.f('ombreP', p(`M${x} ${y + 30}h34l-9 9l9 9h-34Z`, '#e4502e', '#8a2a14', 1.4)); }
    // 2 : le ballon-sonde au bout de son câble
    { const [x, y] = FIG[1].C, R = 37, [E, v] = K.rdl([[0, '#ffffff', .75], [.5, '#ffffff', 0], [1, '#7a2f4a', .5]], .34, .3, .8); F += K.f('ombreP', p(`M${x - 9} ${y - 12}L${x} ${y}L${x + 9} ${y - 12}Z`, '#a4302e', '#6e1b1c', 1.2) + ro(x, y - 47, R, '#e65a4a') + [.72, .3].map((k, i) => ov(x, y - 47, R * k, R, i ? '#e65a4a' : '#fff3e6')).join('') + E + ro(x, y - 47, R, v, '#8a2a2a', 1.8)) + ombreN(x, FIG[1].B[1], 34, 5); }
    { const [x, y] = FIG[1].A; F += K.ico('sled', x + 32, y - 15, 60, { m: 1 }); }
    // 3 : la lunette vise la cime du grand sapin
    { const [x] = FIG[2].C, h = 25 * 8; F += ombreN(x, 1100, 70, 9) + D.sapin(x, 1096, h / .952, '#3f6f7f', 5, { neige: 1 }); }
    F += ombreN(764, 1098, 34, 5) + K.ico('rabbit', 764, 1066, 70) + D.sapin(968, 1108, 200, '#457287', 15, { neige: 1 }) + D.sapin(876, 1100, 120, '#4d7a8f', 17, { neige: 1 });
    F += suite(70, () => ro(r() * 1050, 140 + r() * 1000, 1.4 + r() * 2.6, '#ffffff', '', 0, `opacity="${n1(.5 + r() * .5)}"`)).join('');
    // les triangles : un voile blanc, trois traits, l'angle droit, l'angle, les mesures sur de petites étiquettes
    const mot = (x, y, s, q) => { const w = K.large(s, 30, 800) + 26; F += K.f('ombreP', rr(x - w / 2, y - 22, w, 44, 10, q ? '#fff0b0' : '#ffffff', q ? '#c98a1e' : '#a9b3dc', 2.2)); return t(x, y + 1, s, 30, q ? '#a4302e' : K.ENC, 800); };
    V.forEach((q, i) => { const { A, B: b, C } = FIG[i], s = q.sens, a = Math.atan2(b[1] - C[1], Math.abs(b[0] - A[0])), R = i === 2 ? 110 : 84;
      const arc = `M${A[0]} ${A[1]}H${A[0] + s * R}A${R} ${R} 0 0 ${s > 0 ? 0 : 1} ${n1(A[0] + s * R * Math.cos(a))} ${n1(A[1] - R * Math.sin(a))}Z`; F += p(arc, i === 2 ? '#ffd86a' : '#ffc4d4', '', 0, 'opacity=".9"');
      T += p(arc, 'none', '#a4486a', 3.4) + p(`M${b[0] - s * 24} ${b[1]}v-24h${s * 24}`, 'none', K.ENC, 3) + li(...A, ...b, K.ENC, 4.6) + li(...A, ...C, K.ENC, 4.6) + li(...b, ...C, K.ENC, 4.6, i < 2 ? 'stroke-dasharray="13 9"' : '') + K.pt(...A, 5); 
      const N = D.pastille((A[0] + b[0] + C[0]) / 3 + s * 24, (A[1] + b[1] + C[1]) / 3 + 6, i + 1, 24, this.teinte); F += N.fond; T += N.trait;
      const am = a / 2, ra = i === 2 ? R + 0 : R + 34; if (i < 2) T += mot(A[0] + s * ra * Math.cos(am) + s * 8, A[1] - ra * Math.sin(am) - 4, q.an + '°'); else T += mot(A[0] + s * (R + 32), A[1] - 26, '?', true); });
    { const [A, b, C] = [FIG[0].A, FIG[0].B, FIG[0].C]; T += mot((A[0] + b[0]) / 2, A[1] + 30, '80 m') + mot(b[0] + 48, (b[1] + C[1]) / 2, '?', true); }
    { const { A, B: b, C } = FIG[1]; T += mot((A[0] + C[0]) / 2 + 44, (A[1] + C[1]) / 2 - 34, '90 m') + mot(b[0] - 40, (b[1] + C[1]) / 2 + 10, '?', true); }
    { const { A, B: b, C } = FIG[2]; T += mot((A[0] + b[0]) / 2 + 60, A[1] + 30, '60 m') + mot(b[0] + 78, (b[1] + C[1]) / 2, '25 m'); }
    F += D.lunette(66, 1070, .17, -23, { pied: 130 });
    // le tableau
    TABLE.forEach(([v, L], i) => { const x = 105 + (i % 6) * 168, y = 1190 + Math.floor(i / 6) * 62; F += D.plaque(x, y, 158, 54, { e: 4, vis: false, r: 10, c: '#b9c3dc' }) + rr(x + 5, y - 18, 2, 36, 0, '#a9b3cc'); T += t(x - 35, y + 1, v, 29, K.ENC, 800) + t(x + 41, y + 1, L, 30, this.teinte, 800) + (V.some(q => Math.round(q.f(q)) === v) ? rouge(rr(x - 79, y - 27, 158, 54, 11, 'none', K.ROUGE, 5)) : ''); });
    T += rouge([[FIG[0].B[0] + 150, FIG[0].C[1] + 60, '60 m'], [FIG[1].B[0] - 140, FIG[1].C[1] + 20, '52 m'], [330, 936, '23°']].map(([x, y, s]) => rr(x - 52, y - 24, 104, 48, 10, '#fffdf4', K.ROUGE, 2.5) + t(x, y + 1, s, 29, K.ROUGE, 800)).join(''));
    F += D.sapin(60, 1478, 190, '#457287', 31, { neige: 1 }) + D.sapin(990, 1480, 200, '#457287', 33, { neige: 1 });
    return { fond: F + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['1 : la hauteur du mât, vu à 80 m sous un angle de 37°.', '2 : le ballon tient au bout d\'un câble de 90 m bien tendu.', '3 : c\'est l\'angle que l\'on cherche, sous lequel la lunette vise la cime du sapin.'],
  solution: '1 : tan 37° = h ÷ 80, donc h = 80 × tan 37°, environ 60 m, Q. 2 : sin 35° = h ÷ 90, donc h = 90 × sin 35°, environ 52 m, U. 3 : tangente = 25 ÷ 60, donc un angle d\'environ 23°, I.',
  pouces: ['Pour chaque triangle, nomme les côtés à partir de l\'angle : opposé, adjacent, hypoténuse.', 'Au 1, on connaît l\'adjacent et l\'on cherche l\'opposé : c\'est la tangente. Et au 2 ?', 'Au 3, calcule 25 ÷ 60, puis prends la touche « tan » à l\'envers (arctan). Vérifie que ta calculatrice est en degrés.'] };

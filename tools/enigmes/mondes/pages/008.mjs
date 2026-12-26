// LA TABLE SUR LES DOIGTS — dix doigts levés, un seul plié : à sa gauche les dizaines, à sa droite les unités. C'est la table de 9, et on ne le dit pas : deux spectacles déjà joués le montrent.
// Le piège : lire de droite à gauche. 36 devient 63, qui est aussi dans la table de 9 et donc dans le tableau : la lettre est fausse, et le mot n'en est plus un (LNIOS).
// Unicité : un doigt plié ne donne qu'un nombre ; verifier() exige que les deux exemples ne servent pas au mot et que lire à l'envers donne toujours une autre lettre.
const MONTRES = [3, 6], PLIES = [4, 8, 2, 5, 10], T = { 9: 'S', 18: 'G', 27: 'N', 36: 'B', 45: 'U', 54: 'O', 63: 'L', 72: 'A', 81: 'I', 90: 'E' };
// Ce qu'on lit : on compte les doigts levés de part et d'autre du doigt plié.
const lit = (k) => { const leves = Array.from({ length: 10 }, (_, i) => i + 1).filter(i => i !== k); return leves.filter(i => i < k).length * 10 + leves.filter(i => i > k).length; };
export default { nom: 'La table sur les doigts', reponse: 'BAGUE', dur: 1, maths: ['table de 9', 'dizaines et unités'], mecanisme: 'un doigt plié sépare dizaines et unités', monde: 'un théâtre d’ombres : un drap, une lampe jaune, des mains', source: 'idée 98',
  police: 'fredoka', polices: ['spicy-rice'], C: { encre: '#1f1420', nuit: '#2a1a33', nuit2: '#3c2647', lumiere: '#ffc93c', clair: '#fff0b3', orange: '#f0912c', corr: '#c4203a' }, NB: { nuit: '#ffffff', nuit2: '#ffffff', lumiere: '#ffffff', clair: '#ffffff', orange: '#ffffff' },
  consigne: 'Un doigt se plie, et voilà un nombre ! Regarde les deux premiers spectacles : tu sauras lire les cinq autres.', pouce: 'Compte les doigts levés à gauche du doigt plié, puis ceux qui sont à sa droite.',
  verifier: () => { for (const k of PLIES) { const n = lit(k), envers = +[...String(n).padStart(2, '0')].reverse().join(''); if (n !== 9 * k || MONTRES.includes(k) || !T[envers] || T[envers] === T[n]) throw new Error('doigt ' + k); } return PLIES.map(k => T[lit(k)]).join(''); },
  marque: (K, i) => K.ro(0, 0, 23, K.c('lumiere'), K.o(3)) + K.t(0, 1, i + 1, 30, { w: 600 }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, D = 'spicy-rice', JA = c('lumiere'), OM = nb ? '#4a4a4a' : E;
    // Dix doigts, de gauche à droite : base, inclinaison, longueur, largeur. Les pouces sont au milieu, comme quand on regarde le dos de ses mains.
    const main = [[-52, 4, -17, 60, 21], [-27, -8, -6, 82, 23], [1, -12, 0, 92, 24], [29, -7, 8, 82, 23], [46, 40, 52, 62, 24]], DOIGTS = [...main.map(([x, y, a, l, w]) => [x - 118, y, a, l, w]), ...[...main].reverse().map(([x, y, a, l, w]) => [118 - x, y, -a, l, w])];
    const bout = ([x, y, a, l], k = 1) => { const t = a * Math.PI / 180; return [x + Math.sin(t) * l * k, y - Math.cos(t) * l * k]; };
    const mains = (plie) => { const paume = (s) => K.p(`M${s * 182} 6Q${s * 180} -14 ${s * 160} -10H${s * 84}Q${s * 60} 0 ${s * 70} 40Q${s * 80} 62 ${s * 92} 66V96H${s * 150}V66Q${s * 182} 48 ${s * 182} 6Z`, OM, '') + K.r(s * 121 - 36, 80, 72, 24, OM, 5, '') + K.li(s * 121 - 30, 87, s * 121 + 30, 87, 3, '').replace(new RegExp(E, 'g'), nb ? '#fff' : JA); let s = paume(-1) + paume(1);
      DOIGTS.forEach((d, i) => { const [x, y, a, l, w] = d, leve = i + 1 !== plie; const k = leve ? l : 13; s += K.g(x, y, K.r(-w / 2, -k, w, k + 30, OM, w / 2, ''), 1, a); if (!leve) s += K.g(x, y, K.r(-w / 2 + 3, 1, w - 6, 36, 'none', (w - 6) / 2, K.o(3.4, '', nb ? '#fff' : JA)), 1, i === 4 ? 98 : i === 5 ? -98 : a * .5); }); return s; };
    // Une accolade au-dessus des doigts levés d'un côté, et leur nombre.
    const accolade = (a, b, n) => { const P = DOIGTS.slice(a, b).map(d => bout(d)), g = Math.min(...P.map(p => p[0])) - 8, d = Math.max(...P.map(p => p[0])) + 8, m = (g + d) / 2; return K.p(`M${n1(g)} -112Q${n1(g)} -124 ${n1(g + 14)} -124H${n1(m - 10)}Q${n1(m)} -124 ${n1(m)} -134Q${n1(m)} -124 ${n1(m + 10)} -124H${n1(d - 14)}Q${n1(d)} -124 ${n1(d)} -112`, 'none', K.o(4.4)) + K.t(m, -158, n, 48, { w: 700 }); };
    const cadre = (v) => [-30, 30].map((x, i) => K.r(x - 28, 44, 56, 60, nb ? '#fff' : '#fff7d6', 6, K.o(3.4)) + (v ? K.t(x, 75, v[i], 44, { w: 600 }) : '')).join('');
    let s = K.fond(c('nuit')) + (nb ? '' : K.fond(K.degrade('salle', [[0, '#6b3f3a', .9], [.55, '#3a2340', .7], [1, '#1f1327', 1]], 'rond')) + K.grain(.12, '#ffcf70', { fin: .9 }));
    // Le titre et le numéro, éclairés par la lampe.
    s += K.t(525, 112, 'La table', 100, { F: D, f: nb ? '#111' : JA, q: nb ? '' : K.fx.lueur(9, '#f0912c') }) + K.t(525, 196, 'sur les doigts', 80, { F: D, f: nb ? '#111' : c('clair') });
    s += K.g(142, 104, (nb ? '' : K.ro(0, 0, 66, '#f0912c', 'opacity=".35"')) + K.ro(0, 0, 46, JA, K.o(4)) + K.t(0, 2, K.n, 52, { F: D })) + K.points(826, 104, { pas: 34, signe: (x, y, p) => K.p(`M${x - 9} ${y + 3}A13 13 0 1 1 ${x + 9} ${y + 3}V${y + 9}H${x - 9}Z`, p ? (nb ? '#111' : JA) : 'none', K.o(2.6, '', nb ? '#111' : JA)) + K.li(x - 6, y + 15, x + 6, y + 15, 3, '').replace(new RegExp(E, 'g'), nb ? '#111' : JA) });
    // La corde, le drap et sa lumière, les pinces.
    s += K.p('M-30 236Q525 296 1080 236', 'none', K.o(6, '', nb ? '#111' : '#d9b98a'));
    const drap = 'M52 262Q300 296 525 290Q760 296 998 262Q1008 520 994 760Q988 1050 1004 1314Q880 1298 760 1310Q640 1324 525 1308Q400 1296 290 1312Q160 1324 46 1312Q62 1050 56 760Q44 520 52 262Z';
    s += K.p(drap, nb ? '#fff' : K.degrade('drap', [[0, '#fff3bd'], [.35, '#ffdc6a'], [.72, '#ffc030'], [1, '#e8892a']], 'rond'), K.o(4)) + (nb ? '' : K.dans('drap2', `<path d="${drap}"/>`, K.p('M180 250Q210 700 170 1290M420 270Q400 760 432 1290M700 270Q720 700 690 1290M900 250Q880 760 905 1290', 'none', 'stroke="#c96a12" stroke-width="16" opacity=".13"')));
    s += [96, 382, 668, 954].map((x, i) => K.g(x, 262 + (i % 3 ? 13 : 0), K.r(-9, -26, 18, 56, nb ? '#fff' : '#c98b4a', 4, K.o(3)) + K.li(-9, -4, 9, -4, 3), 1, [-5, 3, -3, 6][i])).join('');
    s += K.consigne(140, 309, 770, 78, { z: 30, w: 500, lh: 1.2, a: 'center', v: 'center' });
    // Les deux spectacles déjà joués, puis les cinq autres.
    s += MONTRES.map((k, i) => { const v = String(lit(k)); return K.g([290, 760][i], 572, mains(k) + accolade(0, k - 1, v[0]) + accolade(k, 10, v[1]) + cadre(v), .96); }).join('') + K.p('M96 689H954', 'none', K.o(3.4, 'stroke-dasharray="1 13"'));
    const Q = [[290, 798], [760, 798], [290, 1000], [760, 1000], [290, 1202]];
    s += PLIES.map((k, i) => K.g(...Q[i], mains(k) + cadre() + K.corr([...String(lit(k)).padStart(2, '0')].map((v, j) => K.t(j ? 30 : -30, 75, v, 44, { w: 600, f: K.ROUGE })).join('')) + K.ro(0, -78, 25, OM, '') + K.t(0, -77, i + 1, 34, { w: 600, f: nb ? '#fff' : JA }), .92)).join('');
    // Le tableau : dix nombres, dix lettres.
    s += K.r(556, 1112, 410, 174, nb ? '#fff' : '#fff7d6', 12, K.o(3.6)) + K.li(556, 1199, 966, 1199, 3) + Object.keys(T).map((n, i) => { const x = 597 + (i % 5) * 82, y = 1112 + (i > 4 ? 87 : 0); return (i % 5 ? K.li(x - 41, y, x - 41, y + 87, 2) : '') + K.t(x, y + 23, n, 30, { w: 500 }) + K.t(x, y + 59, T[n], 42, { F: D }); }).join('');
    // Les spectateurs, de dos.
    const dos = nb ? '#fff' : '#120a18', lum = K.o(4, '', nb ? '#111' : '#f0912c');
    s += K.p('M-20 1600V1480Q10 1440 68 1434Q50 1420 46 1392Q30 1398 30 1378Q32 1366 46 1368Q48 1316 104 1312Q92 1282 112 1276Q134 1280 122 1311Q164 1320 164 1368Q180 1366 180 1380Q178 1396 163 1392Q158 1420 140 1434Q180 1440 184 1490V1600Z', dos, lum);
    s += K.p('M866 1600V1494Q868 1446 910 1440Q892 1424 890 1396Q876 1400 875 1384Q876 1370 889 1372Q888 1346 902 1330L896 1308L914 1318L918 1296L934 1310L946 1290L954 1311L972 1300L972 1322L990 1318Q1004 1344 1003 1372Q1018 1370 1017 1386Q1014 1400 1001 1396Q998 1424 980 1440Q1036 1450 1070 1490V1600Z', dos, lum);
    return s + K.cases(1390, { cote: 98, jeu: 26, F: D, z: 72, marque: 34 }) + K.pied({ z: 19, f: nb ? '#111' : c('clair') }); },
  etapes: ['Le doigt plié coupe la rangée en deux. À sa gauche, on compte les dizaines ; à sa droite, les unités.', 'Quatrième doigt plié : 3 à gauche, 6 à droite, 36, la lettre B. Dernier doigt plié : 9 à gauche, 0 à droite, 90.', 'Et 36, c’est 4 × 9 : avec tes dix doigts, tu as toute la table de 9 !'] };

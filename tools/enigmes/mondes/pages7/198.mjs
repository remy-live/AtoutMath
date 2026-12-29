// LE JEU QUI TRICHE — la règle d'un jeu d'arcade tient en quatre lignes ; son programme le trahit cinq fois : on repère les quatre blocs et la condition fautifs, et on choisit dans la boîte la pièce qui répare chacun.
// Les pièges : « mettre score à 10 » au lieu d'ajouter 10 ; ajouter 1 vie quand il faut en enlever une ; une boucle qui s'arrête avant de commencer (vies = 3) ; la borne qui dit les vies au lieu du score. Chaque pièce juste a sa jumelle fausse.
// Unicité : verifier() exécute le programme dessiné sur quatre parties (noisettes et hérissons dans des ordres différents, variables restées d'une partie précédente) ; de toutes les façons de remplacer les cinq blocs par des pièces de la boîte, une seule respecte la règle ; et aucun des cinq ne peut rester. Les suites de confusions plausibles (la jumelle, le mauvais nombre, la mauvaise variable) ont été passées au dictionnaire : aucun autre mot.
import { RIEN, boite, cerne, crayon, dessine, etoile, exige, jeton, joue, lis, lisExpr, mesureJeton, n1, pastille, semis, seul, signes, suite, titre } from '../outils-7-20.mjs';
const TEXTE = (r) => `${r[0]}
mettre vies à 3
répéter jusqu’à ce que ${r[1]}
  si [touche la noisette ?] alors
    ${r[2]}
  si [touche le hérisson ?] alors
    ${r[3]}
${r[4]}`, FAUX = ['mettre score à 10', 'vies = 3', 'mettre score à 10', 'ajouter 1 à vies', 'dire vies'];
const PIECES = [['mettre score à 0', 'R'], ['ajouter -1 à vies', 'P'], ['mettre score à 3', 'Z'], ['ajouter 10 à vies', 'O'], ['vies > 0', 'H'], ['ajouter 10 à score', 'M'], ['mettre vies à -1', 'F'], ['dire score', 'E'], ['vies = 0', 'A'], ['ajouter 1 à score', 'V']], estTest = (p) => /^vies [=<>]/.test(p);
// Quatre parties : n, une noisette ; h, un hérisson ; b, les deux ; ., rien. La règle : 10 points par noisette tant qu'il reste des vies.
const PARTIES = ['nnhn.hbn', 'hhhnn', '.nnnh.nhnbnn', 'bbb'], juste = (p) => { let s = 0, v = 3; for (const e of p) { if (e === 'n' || e === 'b') s += 10; if (e === 'h' || e === 'b') v--; if (!v) return s; } return null; };
const respecte = (r) => { const P = lis(TEXTE(r)); return PARTIES.every(p => { let i = -1; try { const { dits } = joue(P, { max: 120, vars: { score: 7, vies: 1 }, capte: (q) => { const nut = q === 'touche la noisette ?'; if (nut) i++; const e = p[i]; if (e === undefined) throw new Error('la partie devait être finie'); return e === 'b' || e === (nut ? 'n' : 'h'); } }); return dits.length === 1 && dits[0] === juste(p) && i === fin(p); } catch { return false; } }); }, fin = (p) => { let v = 3; for (let i = 0; i < p.length; i++) if ((p[i] === 'h' || p[i] === 'b') && !--v) return i; return -1; };
const repare = () => { const B = PIECES.map(p => p[0]), blocs = B.filter(b => !estTest(b)), tests = B.filter(estTest), R = []; for (const a of blocs) for (const t of tests) for (const c of blocs) for (const d of blocs) for (const e of blocs) if (respecte([a, t, c, d, e])) R.push([a, t, c, d, e]); exige(R.length === 1, R.length + ' réparations possibles'); return R[0]; };
export default { nom: 'Le jeu qui triche', reponse: 'RAMPE', dur: 2, maths: ['corriger un programme pour qu’il respecte une règle'], mecanisme: 'trouver la panne, choisir la pièce', monde: 'l’intérieur d’une borne d’arcade, un circuit imprimé vert et un écureuil réparateur', source: '4e, chapitre 20',
  police: 'space-grotesk', polices: ['press-start-2p', 'barlow-condensed', 'overpass'], C: { encre: '#10221c', vert: '#137455', vert2: '#0d5a41', piste: '#1f9a72', or: '#f0b83e', noir: '#1a1f24', etain: '#d5dbe0', creme: '#fdf8e8', roux: '#e8763a', roux2: '#c4541f', ventre: '#ffe3bd', bleu: '#3a78c9', corr: '#d10f4c' },
  NB: { vert: '#ffffff', vert2: '#e2e2e2', piste: '#ffffff', or: '#ffffff', noir: '#ffffff', etain: '#dcdcdc', creme: '#ffffff', roux: '#ffffff', roux2: '#cfcfcf', ventre: '#ffffff', bleu: '#e2e2e2' },
  consigne: 'Quatre blocs et une condition trahissent la règle : barre-les. De haut en bas, écris la lettre de la pièce qui remplace chacun.',
  pouce: 'Joue une partie : une noisette, un hérisson… Que deviennent le score et les vies ?',
  verifier: () => { exige([0, 1, 2, 3, 4].every(i => { const r = repare(); r[i] = FAUX[i]; return !respecte(r); }), 'un des cinq blocs peut rester'); return repare().map(b => seul(PIECES, p => p[0] === b)[1]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'press-start-2p', BC = 'barlow-condensed', { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4.2), clair = nb ? '#111' : '#fdf8e8', OR = c('or');
    let s = K.fond(c('vert'));
    // ── Le circuit imprimé : des pistes à 45°, leurs pastilles. ──
    const piste = (x, y, L, f = c('vert2'), e = 9) => { let d = `M${x} ${y}`, X = x, Y = y; for (const [a, b] of L) { X += a; Y += b; d += `L${X} ${Y}`; } return K.p(d, 'none', K.o(e, '', f)) + [[x, y], [X, Y]].map(([a, b]) => K.ro(a, b, 11, OR, RIEN) + K.ro(a, b, 4.5, '#0d5a41', RIEN)).join(''); };
    s += C([10, 28, 46].map((x, i) => piste(x, 180 + i * 34, [[0, 160 + i * 60], [-14, 14], [0, 420 - i * 90], [14, 14], [0, 330 + i * 40]])).join('') + [1040, 1022, 1004].map((x, i) => piste(x, 190 + i * 30, [[0, 240 + i * 50], [14, 14], [0, 380 - i * 80], [-14, 14], [0, 300 + i * 50]])).join('') + suite(9, i => piste(70 + i * 112, 1590, [[0, -60 - (i % 3) * 22], [26, -26], [0, -16]])).join('') + suite(7, i => piste(190 + i * 95, -10, [[0, 24], [20, 20], [0, 16]])).join(''));
    // ── Le titre, sur une puce ; le numéro, sur un condensateur. ──
    s += suite(13, i => K.r(88 + i * 60, 38, 22, 120, c('etain'), 3, K.o(3))).join('') + Fq(56, 54, 794, 88, c('noir'), 8) + C(K.p('M56 84a16 16 0 0 1 0 30Z', '#4a545d', RIEN)) + K.t(456, 101, 'Le jeu qui triche', 43, { F: T, f: clair });
    s += Fr(926, 98, 56, c('bleu')) + K.ro(926, 98, 45, c('etain'), K.o(3)) + K.t(926, 99, K.n, 44, { w: 700 });
    s += K.consigne(66, 154, 918, 164, { z: 42, w: 600, lh: 1.24, v: 'center', f: clair });
    // ── Le programme, sur son écran. ──
    const P = lis(TEXTE(FAUX)), y0 = 326; s += Fq(48, y0, 656, 558, c('noir'), 18, '#d4d4d4', 5) + K.r(58, y0 + 10, 636, 538, c('creme'), 10, K.o(3)); const Q = dessine(K, P, 66, y0 + 14, 36); s += Q.svg;
    const mauvais = [Q.L[0], Q.L[2], Q.L[4], Q.L[6], Q.L[7]], bon = repare(), ou = bon.map(b => PIECES.findIndex(p => p[0] === b));
    s += mauvais.map((l, i) => { const t = i === 1 ? l.T[1] : null, x = t ? t.x - 4 : l.x + 6, w = t ? t.w + 8 : l.w - 12, y = l.yt; return K.corr(K.p(`M${n1(x)} ${y + 20}L${n1(x + w)} ${y - 20}`, 'none', K.o(13, '', '#ffffff')) + K.p(`M${n1(x)} ${y + 20}L${n1(x + w)} ${y - 20}`, 'none', K.o(7, '', K.ROUGE)) + (t ? K.p(`M${n1(x + w - 20)} ${y + 16}v24`, 'none', K.o(6, '', K.ROUGE)) : '') + pastille(K, t ? x + w - 20 : x + w + 38, t ? y + 60 : y, PIECES[ou[i]][1], 24, { f: K.ROUGE, t: '#ffffff', z: 36 })); }).join('');
    // ── La règle du jeu, collée à l'intérieur de la porte. ──
    s += regle(716, 326) + ecureuil(866, 882);
    // ── La boîte de pièces. ──
    const y1 = 890; s += Fq(36, y1, 978, 390, c('etain'), 14, '#ececec', 5) + suite(5, r => [0, 1].map(k => K.r(50 + k * 480, y1 + 12 + r * 74, 470, 68, '#ffffff', 8, K.o(3))).join('')).join('');
    PIECES.forEach(([p, l], i) => { const x = i < 5 ? 50 : 530, y = y1 + 46 + (i % 5) * 74; s += pastille(K, x + 32, y, l, 27, { f: OR, z: 40 }); if (estTest(p)) { const e = lisExpr(p); s += jeton(K, e, x + 66, y, 36); } else { const q = dessine(K, lis(p), 0, 0, 36, { e: 3.4 }); s += K.g(x + 64, y - q.h / 2, q.svg); } if (ou.includes(i)) s += K.corr(K.r(x, y - 34, 470, 68, 'none', 8, K.o(8, '', K.ROUGE))); });
    // ── Les cases : cinq touches de la borne. ──
    s += K.cases(1318, { cote: 112, jeu: 50, x: 502, z: 84, rx: 12, dessin: (x, y, q, i) => C(K.r(x - 8, y - 4, q + 16, q + 22, '#0a3a2a', 18, RIEN)) + Fq(x - 9, y - 9, q + 18, q + 18, c('roux'), 18) + K.r(x, y, q, q, '#ffffff', 12, K.o(4)) });
    s += suite(4, i => K.p(`M${n1(502 - 380 + 112 + i * 162 + 18)} 1362l14 12l-14 12`, 'none', K.o(7, '', clair))).join('');
    s += signes(K, 944, 1328, 46, (p) => K.p('M-20 0H-12M12 0H20M-12 -11H12V11H-12Z', 'none', K.o(9, '', nb ? '#111' : '#0a3a2a')) + Fq(-12, -11, 24, 22, p ? OR : '#ffffff', 6, p ? '#777777' : '#ffffff', 3.4), true);
    return s + K.pied({ z: 19, w: 500, f: clair });
    /** La règle : quatre lignes, deux petits dessins. */
    function regle(x, y) { const w = 280, h = 338, t = (Y, m, o = {}) => K.t(x + 20, y + Y, m, 40, { F: BC, w: 600, a: 'start', ...o }); let g = K.r(x, y, w, h, nb ? '#ffffff' : '#fff2b8', 6, K.o(4)) + Fq(x + 90, y - 12, 100, 26, nb ? '#e4e4e4' : '#f7d774', 2, '#e4e4e4', 2.6);
      g += K.t(x + w / 2, y + 42, 'La règle du jeu', 42, { F: BC, w: 800 }) + t(90, 'Départ : 3 vies,') + t(129, '0 point.') + noisette(x + 46, y + 178) + t(178, '+10 points', { a: 'start' }).replace(`x="${x + 20}"`, `x="${x + 100}"`) + herisson(x + 46, y + 226) + t(228, '−1 vie').replace(`x="${x + 20}"`, `x="${x + 100}"`) + t(271, 'À 0 vie, c’est fini :').replace('font-size="40"', 'font-size="38"') + t(308, 'on dit le score.').replace('font-size="40"', 'font-size="38"'); return g; }
    function noisette(x, y) { return K.g(x, y + 1, F('M-22 4C-22 -16 22 -16 22 4C22 17 12 23 4 25L0 28L-4 25C-12 23 -22 17 -22 4Z', '#dba668', '#ffffff', 3.4) + D('M-13 8q2 7 7 10', 3, '#f6d7a8', '#bbbbbb') + F('M-23 0L-29 -8L-20 -10L-19 -19L-9 -15L0 -22L9 -15L19 -19L20 -10L29 -8L23 0L16 -4L10 3L3 -3L-3 3L-10 -3L-16 3Z', '#7cc04a', '#d4d4d4', 3)); }
    function herisson(x, y) { return F('M' + suite(13, i => { const a = Math.PI * (1.06 + i * .0825), r = i % 2 ? 30 : 22; return `${n1(x + 5 + r * Math.cos(a) * 1.05)} ${n1(y + 14 + r * Math.sin(a))}`; }).join('L') + `L${x + 30} ${y + 18}H${x - 20}Z`, '#8a5a3a', '#cfcfcf', 3.2) + F(`M${x - 8} ${y - 2}C${x - 20} ${y - 2} ${x - 28} ${y + 10} ${x - 33} ${y + 13}C${x - 30} ${y + 20} ${x - 20} ${y + 19} ${x - 6} ${y + 18}Z`, '#f3cf9f', '#ffffff', 3.2) + K.ro(x - 32, y + 12, 3.6, E, RIEN) + K.ro(x - 16, y + 6, 2.8, E, RIEN); }
    /** Le réparateur : ses lunettes sur le front, son tournevis, son panache. (x, y) : le bas. */
    function ecureuil(x, y) { const R = c('roux'), R2 = c('roux2'), V = c('ventre'); let g = '';
      g += F('M36 6C96 6 132 -40 130 -100C128 -160 92 -206 48 -198C22 -192 20 -160 40 -152C62 -148 74 -132 66 -98C60 -66 40 -44 20 -30Z', R2) + D('M58 -180C92 -178 108 -140 104 -100C100 -60 76 -30 50 -18', 4, nb ? '#999' : '#f09a62', '#999999');
      g += Tb('M26 -62C76 -62 86 -24 38 -14', 17, R); // la main sur la hanche, derrière lui
      g += F('M-54 6C-62 -48 -40 -84 -6 -84C30 -84 50 -48 44 6Z', R) + F('M-34 6C-38 -34 -24 -62 -6 -62C14 -62 26 -34 22 6Z', V, '#ffffff', 3);
      g += [-1, 1].map(k => F(`M${-8 + k * 24} -164C${-8 + k * 26} -188 ${-8 + k * 38} -200 ${-8 + k * 46} -206C${-8 + k * 52} -186 ${-8 + k * 50} -166 ${-8 + k * 42} -152Z`, R)).join('') + F('M-60 -122C-60 -160 -34 -174 -8 -174C18 -174 44 -160 44 -122C44 -94 22 -76 -8 -76C-38 -76 -60 -94 -60 -122Z', R) + F('M-46 -106C-44 -122 -20 -122 -8 -112C4 -122 28 -122 30 -106C30 -88 10 -80 -8 -80C-26 -80 -46 -88 -46 -106Z', V, '#ffffff', 3);
      g += oeil(-28, -128, 12, -.7, .2) + oeil(12, -128, 12, -.7, .2) + F('M-15 -111h14l-7 8Z', '#3a2016', '#111111', 2) + F('M-13 -97h10v10h-10Z', '#ffffff', '#ffffff', 2.4) + D('M-8 -103v6M-22 -98q7 5 14 1q7 4 14 -1', 3);
      g += D('M-58 -144Q-8 -168 42 -144', 7, nb ? '#111' : '#3b2a22') + [-30, 14].map(a => Fr(a, -156, 15, '#bfe6f2', '#ffffff', 5) + C(K.p(`M${a - 7} -160l6 -5`, 'none', K.o(3, '', '#ffffff')))).join('');
      g += Tb('M-44 -56C-74 -62 -86 -72 -92 -84', 17, R) + K.g(-98, -88, Fq(-9, -26, 18, 40, OR, 6) + F('M-4 -26V-72L-7 -84H7L4 -72V-26Z', '#dfe5e9', '#ffffff', 3), 1, -24) + Fr(-95, -88, 13, R);
      return K.g(x, y, g, 1); } },
  etapes: ['On compare chaque ligne à la règle.', '1 : au départ, 0 point et pas 10 (R). 2 : la partie s’arrête quand vies = 0 (A) ; avec vies = 3, elle ne commencerait jamais. 3 : une noisette, c’est 10 points DE PLUS, donc ajouter 10 (M). 4 : une vie de moins, c’est ajouter −1 (P). 5 : à la fin, on dit le score, pas les vies (E). Le mot : RAMPE. « Mettre vies à 3 » était juste.'] };

// LA GRILLE DE SIX — un sudoku de six sur six, dans un mur de casiers. Les blocs sont d'acier ou de laiton, une case sur deux.
//
// LES QUATRE CASIERS À LIRE PORTENT UN DESSIN, pas un numéro : dans une grille de nombres, un repère « 1 » se prendrait pour une donnée.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, f, g, suite, hasard, rouge, n1 } = K;
const G = [4, 0, 0, 0, 0, 0, 0, 0, 2, 0, 6, 1, 0, 0, 1, 0, 2, 0, 6, 0, 0, 1, 0, 0, 0, 5, 0, 0, 3, 0, 0, 6, 0, 0, 0, 0], TABLE = [...'LTPSUI'], bloc = (x, y) => Math.floor(y / 2) * 2 + Math.floor(x / 3);
const LUS = [['star', 0, 2], ['heart-suit', 3, 5], ['crescent-moon', 3, 2], ['old-key', 5, 5]]; // dessin, colonne, ligne
/** Toutes les grilles complètes qui respectent les nombres donnés. */
const toutes = (max = 2) => { const S = [], V = [...G], ok = (i, v) => { const x = i % 6, y = (i / 6) | 0; for (let k = 0; k < 36; k++) if (k !== i && V[k] === v && (k % 6 === x || ((k / 6) | 0) === y || bloc(k % 6, (k / 6) | 0) === bloc(x, y))) return false; return true; }; if (G.some((v, i) => v && !ok(i, v))) throw Error('donnée impossible'); const va = () => { if (S.length >= max) return; const i = V.indexOf(0); if (i < 0) { S.push([...V]); return; } for (let v = 1; v <= 6; v++) if (ok(i, v)) { V[i] = v; va(); V[i] = 0; } }; va(); return S; };
const C = 126, X0 = 525 - 3 * C, Y0 = 186;
export default { n: 7, cle: 'p07', nom: 'La grille de six', reponse: 'PUIS', teinte: '#7a5a14', dur: 4, niveau: '3', geste: 'déduire', materiel: 'un crayon et une gomme',
  maths: ['raisonnement logique', 'procéder par élimination'],
  phrase: 'Chaque ligne, colonne et bloc de six casiers contient les nombres de 1 à 6. Change en lettres les casiers marqués d\'un dessin.',
  verifier() { const S = toutes(); if (S.length !== 1) throw Error(S.length + ' grilles possibles'); return LUS.map(([, x, y]) => TABLE[S[0][y * 6 + x] - 1]).join(''); },
  dessin() { const S = toutes(1)[0], B = K.billet(this), P = K.planche(this, { hm: 62, cote: 84, gap: 26, marque: (i, x, y) => ({ fond: f('ombreP', ro(x, y, 32, '#fffdf4', '#a5834a', 2.4)) + K.ico(LUS[i][0], x, y, 46, { ombre: false }) }) }), r = hasard(12); let T = '';
    // le mur : des casiers de bronze jusqu'au plafond, une lumière chaude venue d'en haut
    const BR = '#b98f58', Y1 = Y0 + 6 * C; let F = D.DEFS + rr(0, 0, 1050, 1485, 0, '#8a6636'), S1 = ''; const W1 = 118, tiroir = (i, j) => [i ? 1050 - W1 + 4 : -4, Y0 + j * C - C];
    S1 += D.murCasiers(-13, Y0 - 2 * C, 9, 2, C - 6, C, BR, { gr: 3, t: 0 }) + D.murCasiers(-14, Y0, 1, 7, W1, C, BR, { gr: 7, t: 0 }) + D.murCasiers(1050 - W1 + 14, Y0, 1, 7, W1, C, BR, { gr: 9, t: 0 }); F += S1 + K.texture(K.TOUT, 'brosseO', .22) + K.halo(525, 60, 700, '#fff0b8', .55);
    // trois casiers restés ouverts, ce qu'ils gardent
    const cx = (c) => c ? 1050 - W1 / 2 + 14 : W1 / 2 - 14, ouvert = (c, j, d) => { const x = c ? 1050 - W1 + 14 : -14, y = Y0 + j * C; F += D.casierOuvert(x, y, W1, C, d(cx(c), y + C - 24), { l: 0 }); };
    ouvert(0, 1, (x, y) => D.pileLingots(x + 2, y, 34, 2, { sol: false })); ouvert(0, 3, (x, y) => K.ico('teddy-bear', x + 4, y - 32, 74)); ouvert(0, 5, (x, y) => D.pilePieces(x - 12, y, 5, 17, 2) + D.pilePieces(x + 24, y + 4, 3, 17, 4)); ouvert(1, 2, (x, y) => K.ico('ring', x - 6, y - 26, 64)); ouvert(1, 4, (x, y) => D.sac(x - 6, y + 2, 78, '#c79f68', { sol: false }));
    // la grille : un cadre de laiton, six blocs de six
    F += f('ombre', rr(X0 - 24, Y0 - 24, 6 * C + 48, 6 * C + 48, 14, '#3a2712', '#1d1208', 2)) + D.tole(X0 - 24, Y0 - 24, 6 * C + 48, 6 * C + 48, D.LAITON, { r: 14, ombre: false, m: 12, pas: 60, rr: 3.600 }) + rr(X0 - 5, Y0 - 5, 6 * C + 10, 6 * C + 10, 4, '#22180c');
    suite(36, i => { const x = i % 6, y = (i / 6) | 0, X = X0 + x * C, Y = Y0 + y * C, clair1 = bloc(x, y) % 4 === 0 || bloc(x, y) % 4 === 3; F += D.casier(X, Y, C, C, clair1 ? '#c3d0da' : '#dcb566', { nu: true }) + (G[i] ? D.plaque(X + C / 2, Y + C / 2 + 4, 78, 80, { e: 5, c: clair1 ? '#8fa3b3' : D.LAITON, r: 10 }) : f('ombreP', rr(X + 24, Y + 28, C - 48, C - 46, 8, '#fffef9', '#7a5a2a', 1.6))); if (G[i]) T += t(X + C / 2, Y + C / 2 + 4, G[i], 54, '#1d2a3a', 800); });
    F += [1, 2].map(k => rr(X0 - 5, Y0 + 2 * k * C - 5, 6 * C + 10, 10, 2, '#22180c')).join('') + rr(X0 + 3 * C - 5, Y0 - 5, 10, 6 * C + 10, 2, '#22180c');
    LUS.forEach(([n, x, y]) => { const X = X0 + x * C, Y = Y0 + y * C; F += f('ombreP', ro(X + 24, Y + 25, 21, '#fffdf4', '#8a5a12', 2)) + K.ico(n, X + 24, Y + 25, 31, { ombre: false }); });
    S.forEach((v, i) => { if (!G[i]) T += rouge(t(X0 + (i % 6 + .5) * C, Y0 + (((i / 6) | 0) + .5) * C + 5, v, 48, K.ROUGE, 800)); }); T += rouge(LUS.map(([, x, y]) => rr(X0 + x * C + 5, Y0 + y * C + 5, C - 10, C - 10, 10, 'none', K.ROUGE, 6)).join(''));
    // l'échelle qui roule le long du mur
    { const [d, u] = K.lin([[0, '#5b2c14'], [.4, '#c47a45'], [1, '#6b351a']], 0, 0, 1, 0); F += d + D.tuyau('M-10 148H1060', 12, D.LAITON) + f('ombre', [940, 1014].map(x => rr(x, 140, 14, 1090, 4, u, '#3a180a', 1.6) + ro(x + 7, 1232, 13, '#33414f', '#101a26', 2) + ro(x + 7, 1232, 5, D.LAITON) + rr(x - 3, 134, 20, 26, 4, D.LAITON, D.ombre(D.LAITON, .6), 1.4)).join('') + suite(9, i => rr(950, 230 + i * 116, 68, 13, 3, '#b0683a', '#3a180a', 1.4)).join('')); }
    // la table : un nombre, une lettre
    const y1 = 984, l = 116; F += D.acajou(525 - 3 * l - 18, y1, 6 * l + 36, 118, { r: 12 }); TABLE.forEach((L, i) => { const x = 525 + (i - 2.5) * l; F += f('ombreP', rr(x - 50, y1 + 16, 100, 86, 9, '#fffdf4', '#6b4310', 2)) + rr(x - 50, y1 + 16, 46, 86, 9, '#f2d9a0', '#6b4310', 1.6); T += t(x - 27, y1 + 59, i + 1, 38, '#8a2a20', 800) + t(x + 23, y1 + 59, L, 40, K.ENC, 800); if (LUS.some(([, a, b]) => S[b * 6 + a] === i + 1)) T += rouge(rr(x - 54, y1 + 12, 108, 94, 11, 'none', K.ROUGE, 5)); });
    // le sol, le chariot
    F += (() => { const [d, u] = K.lin([[0, '#c9bda9'], [1, '#efe6d8']]); return d + rr(0, 1246, 1050, 239, 0, u); })() + K.texture(K.boite(0, 1246, 1050, 239), 'veine', .4) + rr(0, 1240, 1050, 10, 0, D.LAITON, D.ombre(D.LAITON, .6), 1.2) + rr(0, 1140, 1050, 1, 0, '#000', '', 0, 'opacity="0"');
    F += D.tasPieces(170, 1246, 250, 78, 70, 15, 4) + D.pileLingots(420, 1250, 66, 3) + D.sac(560, 1252, 96) + D.pilePieces(640, 1250, 6, 22, 3) + D.pilePieces(690, 1254, 4, 22, 6) + K.ico('gem-stone', 200, 1170, 44) + K.ico('crown', 126, 1184, 60, { a: -10 }) + K.ico('cat', 810, 1216, 96) + D.eclats([[226, 1150, 14], [424, 1190, 13], [706, 1222, 10]]);
    return { fond: D.chaud(F) + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Un bloc fait trois casiers de large et deux de haut : ils sont tour à tour d\'acier et de laiton.', 'Une seule façon de remplir la grille, vérifiée par le programme.', 'Les quatre dessins sont aussi au-dessus des cases de réponse.'],
  solution: suite(6, y => toutes(1)[0].slice(y * 6, y * 6 + 6).join(' ')).join(' / ') + '. Étoile : 3, P. Cœur : 5, U. Lune : 6, I. Clé : 4, S.',
  pouces: ['Commence par le nombre 1 : où peut-il aller dans le bloc en haut à gauche ?', 'Une ligne, une colonne et un bloc : regarde toujours les trois avant d\'écrire.', 'Les 1, puis les 2 : on peut les placer tous les douze sans rien essayer.'] };

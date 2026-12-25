// LE CARRÉ DE VIGENÈRE — le vrai tableau de 26 lignes sur 26, posé sur la table du codeur. On le lit À L'ENVERS : la ligne de la clé,
// la lettre codée dans cette ligne, puis tout en haut de la colonne.
//
// L'EXEMPLE EST DANS LE TABLEAU, pas à côté : trois pastilles et deux traits montrent le geste à l'endroit où l'on va le refaire. Il se sert
// de la ligne K, qui n'est pas dans le mot-clé.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, p, f, g, suite, hasard, rouge, ABC, n1 } = K;
// Le mot-clé se lit au-dessus des cases. C'était PORTE, et « porte les neuf clés dans le grand coffre » se tient : un lecteur d'essai
// a vu qu'on pouvait l'écrire sans rien décoder. PHOTO ne fait pas une phrase.
const CLE = 'PHOTO', CODE = 'TJFBG', EX = { cle: 'K', code: 'R', clair: 'H' };
const X0 = 66, Y0 = 172, CW = 34.6, CH = 30.9, LIG = suite(26, r => suite(26, c => ABC[(r + c) % 26])), cx = c => X0 + (c + 1.5) * CW, cy = r => Y0 + (r + 1.5) * CH;
const lire = (k, l) => { const c = suite(26).filter(c => LIG[ABC.indexOf(k)][c] === l); if (c.length !== 1) throw Error('lettre en double dans une ligne'); return ABC[c[0]]; };
const pastille = (x, y, n, r = 14.5) => ro(x, y, r, '#c0392b', '#fff', r > 12 ? 2.4 : 1.4) + t(x, y, n, r * 1.32, '#fff', 800);
export default { n: 1, cle: 'p01', nom: 'Le carré de Vigenère', reponse: 'ECRIS', teinte: '#2c6b57', dur: 2, niveau: '3', geste: 'décrypter', materiel: 'une règle et un crayon',
  maths: ['tableau à double entrée', 'cryptographie'],
  phrase: 'Va sur la ligne indiquée, cherche dedans la lettre codée, puis monte : la vraie lettre est tout en haut de la colonne.',
  verifier() { if (lire(EX.cle, EX.code) !== EX.clair) throw Error('exemple faux'); return [...CODE].map((l, i) => lire(CLE[i], l)).join(''); },
  dessin() { const B = K.billet(this), P = K.planche(this, { cote: 80, gap: 34, hm: 70, marque: (i, x, y) => ({ fond: f('ombreP', rr(x - 52, y - 35, 104, 70, 8, '#fff8e2', '#a5834a', 2)) + K.li(x - 44, y, x + 44, y + .1, '#d8c391', 1.6), trait: t(x - 44, y - 17, 'ligne', 17, '#7a4a2a', 700, 'start') + t(x + 30, y - 17, CLE[i], 27, '#2c6b57', 800) + t(x - 44, y + 17, 'codée', 17, '#7a4a2a', 700, 'start') + t(x + 30, y + 17, CODE[i], 27, '#b0352a', 800) }) }); let T = '';
    // la table du codeur : le cuir vert, son filet d'or, la lampe tout en haut à droite
    const cuir = K.TOUT, [Dc, uc] = K.rdl([[0, '#5f9f83'], [.55, '#3d7a62'], [1, '#24513f']], .62, .3, .9); let F = D.DEFS + Dc + rr(0, 0, 1050, 1485, 0, uc) + K.texture(cuir, 'cuir', .5) + K.halo(860, 60, 760, '#fff0b8', .5) + rr(13, 13, 1024, 1459, 16, 'none', '#d9b35a', 2.4, 'opacity=".9"') + rr(20, 20, 1010, 1445, 12, 'none', '#d9b35a', 1.2, 'opacity=".8"');
    // le grand tableau : un papier fort, ses coins de laiton
    const W = 27 * CW, H = 27 * CH; F += D.feuille(525, Y0 + H / 2 + 2, 988, H + 50, 0, { r: 6 }) + K.texture(K.boite(34, Y0 - 20, 982, H + 44), 'vieux', .12) + rr(X0 + CW, Y0, 26 * CW, CH, 0, '#2c6b57') + rr(X0, Y0 + CH, CW, 26 * CH, 0, '#7a3d24') + suite(26, r => rr(X0 + CW, Y0 + (r + 1) * CH, 26 * CW, CH, 0, r % 2 ? '#efe4c8' : '#fffdf5')).join('') + suite(28, i => li(X0 + i * CW, Y0 + (i ? 0 : CH), X0 + i * CW, Y0 + H, i % 27 && i !== 1 ? '#cdbb8e' : '#5b4426', i % 27 && i !== 1 ? 1.1 : 2.4)).join('') + suite(28, i => li(X0 + (i ? 0 : CW), Y0 + i * CH, X0 + W, Y0 + i * CH, i % 27 && i !== 1 ? '#cdbb8e' : '#5b4426', i % 27 && i !== 1 ? 1.1 : 2.4)).join('');
    // l'exemple, tracé dans le tableau
    const er = ABC.indexOf(EX.cle), ec = ABC.indexOf(EX.clair), or = '#f0a21c'; F += rr(X0, Y0 + (er + 1) * CH, (ec + 2) * CW, CH, 6, or, '', 0, 'opacity=".38"') + rr(X0 + (ec + 1) * CW, Y0, CW, (er + 2) * CH, 6, or, '', 0, 'opacity=".38"');
    suite(26, i => { T += t(cx(i), Y0 + CH / 2, ABC[i], 21, '#ffffff', 800) + t(X0 + CW / 2, cy(i), ABC[i], 21, '#ffffff', 800); }); LIG.forEach((L, r) => L.forEach((l, c) => { T += t(cx(c), cy(r), l, 18.5, '#2a3442', 600); }));
    const fl = (d) => p(d, 'none', '#c0392b', 3.4); T += rr(X0 + (ec + 1) * CW + 1, Y0 + (er + 1) * CH + 1, CW - 2, CH - 2, 7, 'none', '#c0392b', 3.4) + fl(`M${X0 + CW + 3} ${n1(cy(er) + CH * .5)}H${n1(cx(ec) - CW * .62)}m-9 -6l9 6l-9 6`) + fl(`M${n1(cx(ec) + CW * .5)} ${n1(cy(er) - CH * .62)}V${n1(Y0 + CH + 5)}m-6 9l6 -9l6 9`) + pastille(X0 - 17, cy(er), 1) + pastille(cx(ec) + CW * .5, cy(er) + CH * .5, 2, 11.4) + pastille(cx(ec), Y0 - 9, 3);
    // la fiche de l'exemple
    const yf = 1036, hf = 224; F += D.feuille(330, yf + hf / 2, 576, hf, -.6) + f('ombreP', rr(290, yf - 12, 84, 26, 3, '#e9d27a', '#b99a3d', 1, 'opacity=".9"')); T += t(66, yf + 38, 'Exemple', 28, '#a4452a', 800, 'start') + t(200, yf + 38, `ligne ${EX.cle}, lettre codée ${EX.code}`, 24, K.ENC, 700, 'start');
    [`Je vais sur la ligne ${EX.cle}.`, `Dans cette ligne, je cherche ${EX.code}.`, `Je monte tout en haut : c'est ${EX.clair}.`].forEach((s, i) => { T += pastille(84, yf + 88 + i * 46, i + 1) + t(112, yf + 88 + i * 46, s, 24, K.ENC, 700, 'start'); });
    // ce qui traîne sur la table
    F += D.disqueChiffrant(800, 1146, 112) + K.ico('magnifying-glass-tilted-left', 962, 1090, 118, { a: 12 }) + K.ico('pencil', 962, 1214, 84, { a: 84 }) + D.tampon(662, 1250, 92) + K.ico('hot-beverage', 78, 1392, 92) + K.ico('old-key', 972, 1392, 92, { a: 24 });
    T += rouge([...CODE].map((l, i) => { const r = ABC.indexOf(CLE[i]), c = ABC.indexOf(lire(CLE[i], l)); return li(cx(c), cy(r) - CH * .5, cx(c), Y0 + CH, K.ROUGE, 2.6, 'opacity=".75"') + ro(cx(c), cy(r), 16, 'none', K.ROUGE, 4) + ro(cx(c), Y0 + CH / 2, 16, 'none', '#ff5a4a', 4); }).join(''));
    return { fond: D.chaud(F) + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Au-dessus de chaque case : la ligne à prendre, puis la lettre codée.', 'Les cinq lignes indiquées forment le mot-clé, PHOTO.', 'C\'est le vrai tableau de Vigenère, celui du XVIe siècle : chaque ligne est décalée d\'une lettre.'],
  solution: [...CODE].map((l, i) => `${i ? 'ligne' : 'Ligne'} ${CLE[i]}, lettre codée ${l} : ${lire(CLE[i], l)}`).join(' ; ') + '.',
  pouces: ['Refais l\'exemple avec ton doigt : ligne K, jusqu\'au R, puis tout en haut.', 'Première case : pose ta règle sous la ligne P, et cherche le T dans cette ligne.', 'Au-dessus de ce T, tout en haut de sa colonne, il y a un E.'] };

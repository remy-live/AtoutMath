// LA LETTRE DE MAMIE JO — ligne, mot, lettre : le plus vieux des codes, à la bougie.
//
// LE TEXTE N'A NI APOSTROPHE, NI TRAIT D'UNION, NI PONCTUATION DÉTACHÉE : un mot, c'est ce qu'il y a entre deux blancs, et personne ne
// compte autrement. Les lignes sont numérotées dans la marge ; aucune lettre cherchée ne porte d'accent.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, p, rr, ro, ov, g, f, suite, hasard, rouge } = K;
const TEXTE = ['Mon petit trésor,', 'te voilà enfin dans mon grenier.', 'Ici, rien ne se perd et tout se cache.', 'Quand je dessinais une carte, le soir,', 'une souris dormait près de la lampe.', 'Elle garde encore un de mes secrets.', 'Ouvre les tiroirs et les vieilles malles,', 'mais ne casse pas les vieux jouets.', 'Ma première clé brille sous la poussière.', 'Je compte sur toi, et je pense à toi.', 'Ta Mamie Jo'];
const CODES = [[5, 2, 3], [3, 2, 4], [7, 1, 5], [10, 2, 4], [2, 3, 1], [4, 5, 3], [9, 3, 2], [8, 6, 3]];
const X0 = 158, Y0 = 256, PAS = 85, ZM = 37;
export default { n: 5, cle: 'p05', nom: 'La lettre de Mamie Jo', reponse: 'UNE PERLE', teinte: '#3b4a8a', dur: 1, niveau: 'CM2', geste: 'décrypter', materiel: 'un crayon',
  maths: ['se repérer avec trois nombres', 'suivre un code'],
  phrase: 'Mamie Jo a caché deux mots dans sa lettre. Au-dessus de chaque case, son code te dit où regarder.',
  verifier() { const m = CODES.map(([l, w, k]) => { const M = TEXTE[l - 1].split(' ')[w - 1].replace(/[^\p{L}]/gu, ''); if (/[^a-zA-Z]/.test(M[k - 1]) || TEXTE.some(s => /['’\-!?:;]/.test(s))) throw Error('code douteux'); return M[k - 1].toUpperCase(); }).join(''); return m.slice(0, 3) + ' ' + m.slice(3); },
  dessin() { const B = K.billet(this), P = K.planche(this, { cote: 80, gap: 14, hm: 84, marque: (i, x, y) => ({ fond: f('ombreP', rr(x - 42, y - 38, 84, 78, 7, '#fff8e2', '#a5834a', 2)), trait: ['ligne', 'mot', 'lettre'].map((m, k) => t(x - 37, y - 23 + k * 24, m, 16, '#7a4a2a', 700, 'start') + t(x + 37, y - 23 + k * 24, CODES[i][k], 21, K.ENC, 800, 'end')).join('') }) }), r = hasard(6); let T = '';
    // le bureau, la nuit : la lune à gauche, la bougie à droite
    let F = D.planches(0, 0, 1050, 1485, { n: 8, c: '#4a2c1a', gr: 3, clous: false }) + rr(0, 0, 1050, 1485, 0, '#1a2450', '', 0, 'opacity=".34"');
    // la feuille : réglée, une marge rouge, des coins qui se relèvent
    const d = 'M40 158Q300 148 560 156T1004 150Q1012 480 1002 760T1008 1236Q700 1226 420 1238T46 1230Q36 900 44 640T40 158Z', [A, u] = K.rdl([[0, '#fffbe9'], [.45, '#fbeecb'], [1, '#d8c094']], .84, .12, 1.05); F += f('flou14', p(d, '#0d0603', '', 0, 'transform="translate(10 16)" opacity=".7"')) + f('ombre', A + p(d, u, '#a58a58', 1.6)) + K.rogne(d, K.texture(K.boite(36, 140, 980, 1104), 'vieux', .3) + suite(12, i => li(40, Y0 + 4 + i * PAS, 1010, Y0 + 4 + i * PAS, '#7f9cc4', 1.6, 'opacity=".55"')).join('') + li(132, 150, 132, 1240, '#c0563c', 2.4, 'opacity=".75"') + li(40, 690, 1010, 694, '#a58a58', 2, 'opacity=".35"') + li(40, 693, 1010, 697, '#fff', 2, 'opacity=".4"'));
    F += K.halo(880, 210, 560, '#ffcf70', .3);
    // la lettre
    TEXTE.forEach((s, i) => { const y = Y0 + i * PAS, z = ZM, L = []; F += ro(98, y - 11, 21, '#fff8e2', '#c0563c', 1.6, 'opacity=".9"'); T += D.main(X0, y, s, z, '#22306b', { e: 2, at: (m, k, l, x, Y) => L.push([m, k, x, Y]) }) + t(98, y - 11, i + 1, 25, '#8a2414', 800); CODES.filter(c => c[0] === i + 1).forEach(c => { const q = L.find(q => q[0] === c[1] - 1 && q[1] === c[2] - 1); T += rouge(ro(q[2], q[3] - 2, 20, 'none', K.ROUGE, 4)); }); });
    // ce qui traîne sur le bureau
    F += K.f('sepia', K.ico('owl', 500, 1078, 84, { ombre: false })).replace(/^/, K.SEPIA) + D.encrier(902, 1186, 108) + D.plume(590, 1204, 320, -12) + D.bougie(872, 338, 184, { R: 330, o: .75 });
    F += (() => { const [G, w] = K.rdl([[0, '#0a0614', 0], [.5, '#0a0614', 0], [1, '#0a0614', .4]], .62, .36, .78); return G + rr(0, 0, 1050, 1485, 0, w); })() + D.poussiere(40, 620, 150, 1040, 520, 7, '#ffe9b0');
    return { fond: D.brun(F + B.fond + P.fond), trait: T + B.trait + P.trait }; },
  voir: ['Les lignes sont numérotées dans la marge.', 'Au-dessus de chaque case : la ligne, le mot, la lettre.', 'Si l\'on inverse le mot et la lettre, on tombe sur autre chose.'],
  solution: CODES.map(([l, w, k]) => { const M = TEXTE[l - 1].split(' ')[w - 1].replace(/[^\p{L}]/gu, ''); return `« ${M} », lettre ${k} : ${M[k - 1].toUpperCase()}`; }).join(' ; ') + '.',
  pouces: ['Regarde au-dessus de la première case : quelle ligne faut-il lire ?', 'Compte les mots de cette ligne, puis les lettres du mot trouvé.', 'Ligne 5, mot 2 : « souris ». Sa troisième lettre est un U.'] };

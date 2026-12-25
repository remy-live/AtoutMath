// LE MESSAGE EN COLONNES — la transposition, un chiffre dont les armées se servaient encore il y a cent ans. Le message, écrit en lignes, est parti
// colonne par colonne, dans l'ordre des numéros ; on refait le chemin inverse.
//
// UNE CAPSULE, UNE COLONNE, LE MÊME NUMÉRO : le plan parlait de paquets de lettres à couper soi-même, une deuxième chose à deviner.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, f, g, suite, hasard, rouge, n1 } = K;
const MESSAGE = ['LA', 'REPONSE', 'QUE', 'TU', 'VEUX', 'EST', 'LES', 'NEUF'], M = MESSAGE.join(''), NC = 7, NL = 4, ORDRE = [4, 1, 6, 3, 7, 2, 5];
// la capsule k porte la colonne numérotée k, lue de haut en bas
const CAPSULES = suite(NC, k => { const c = ORDRE.indexOf(k + 1); return suite(NL, l => M[l * NC + c]).join(''); });
const CW = 118, CH = 116, X0 = 525 - NC * CW / 2, Y0 = 690, XC = i => 525 + (i - 3) * 134;
export default { n: 2, cle: 'p02', nom: 'Le message en colonnes', reponse: 'LES NEUF', teinte: '#8a3d2c', dur: 2, niveau: '3', geste: 'ranger', materiel: 'un crayon',
  maths: ['suivre un algorithme', 'cryptographie'],
  phrase: 'Copie chaque capsule, de haut en bas, sous son numéro. Lis ensuite ligne par ligne : ce message sans espaces te donne la réponse.',
  verifier() { const G = suite(NL, () => Array(NC).fill('')); CAPSULES.forEach((m, k) => { const c = ORDRE.indexOf(k + 1); [...m].forEach((l, i) => { G[i][c] = l; }); }); const s = G.map(l => l.join('')).join(''), d = 'LAREPONSEQUETUVEUXEST'; if (M.length !== NC * NL || new Set(ORDRE).size !== NC || !s.startsWith(d)) throw Error('message brouillé'); const r = s.slice(d.length); return r.slice(0, 3) + ' ' + r.slice(3); },
  dessin() { const B = K.billet(this), P = K.planche(this), r = hasard(4); let T = '';
    // la salle du courrier : un mur de faïence, le matin
    let F = D.DEFS + D.faience(0, 0, 1050, 1290, '#f7f0de', { gr: 3 }) + K.halo(170, 330, 620, '#fff6d0', .8) + rr(0, 596, 1050, 12, 0, '#8a3d2c') + rr(0, 580, 1050, 7, 0, '#d9a63c', D.ombre(D.LAITON, .5), 1);
    // les tuyaux du pneumatique
    F += D.tuyau('M-20 170H1070', 40) + [120, 330, 720, 930].map(x => D.bague(x, 170, 40, 18)).join('') + D.tuyau('M36 170V1300', 34) + D.tuyau('M1014 170V1300', 34) + [36, 1014].map(x => ro(x, 170, 31, D.LAITON, D.ombre(D.LAITON, .6), 2) + D.disque(x, 170, 25, D.LAITON, { s: 1 }) + [470, 640, 980, 1180].map(y => D.bague(x, y, 34, 16, 90)).join('')).join('');
    for (const [x, y] of [[36, 800], [1014, 1080]]) F += rr(x - 15, y - 52, 30, 104, 6, '#d9eef0', '#5f8796', 2) + rr(x - 10, y - 34, 20, 68, 4, '#b8433a', '#5a1a14', 1.4) + rr(x - 10, y - 14, 20, 28, 2, '#fff6dc') + rr(x - 11, y - 48, 5, 96, 2, '#fff', '', 0, 'opacity=".7"');
    // le râtelier et ses sept capsules, dans l'ordre
    F += D.acajou(66, 218, 918, 30, { r: 6, filet: false }) + D.acajou(66, 536, 918, 40, { r: 6, filet: false }); CAPSULES.forEach((m, k) => { const x = XC(k); F += li(x, 180, x, 224, D.ombre(D.LAITON, .4), 8) + li(x - 1, 180, x - 1, 224, K.clair(D.LAITON, .4), 3) + D.capsule(x, 392, 92, 316, ['#b8433a', '#2f7a5e', '#2f5f9e', '#c98a1e', '#7a4a9a', '#1f7f8a', '#8a5a2b'][k]) + f('ombreP', ro(x, 233, 25, '#fffdf4', '#8a3d2c', 3)); T += t(x, 233, k + 1, 31, '#8a3d2c', 800); [...m].forEach((l, i) => { T += t(x, 318 + i * 50, l, 36, K.ENC, 800); }); });
    // les casiers à remplir, une plaque numérotée en haut de chaque colonne
    F += D.tole(X0 - 24, Y0 - 78, NC * CW + 48, NL * CH + 102, D.ACIER, { r: 12, riv: false }) + suite(NC * NL, i => { const x = X0 + (i % NC) * CW, y = Y0 + Math.floor(i / NC) * CH; return D.casier(x, y, CW, CH, '#b5c3ce', { nu: true }); }).join('') + K.texture(K.boite(X0, Y0, NC * CW, NL * CH), 'brosseH', .3) + suite(NC * NL, i => { const x = X0 + (i % NC) * CW, y = Y0 + Math.floor(i / NC) * CH; return f('ombreP', rr(x + 15, y + 15, CW - 30, CH - 38, 6, D.LAITON, D.ombre(D.LAITON, .6), 1.6)) + rr(x + 20, y + 20, CW - 40, CH - 48, 3, '#fffef8', '#8a7a52', 1.4) + ro(x + CW / 2, y + CH - 15, 5, D.LAITON, D.ombre(D.LAITON, .6), 1.2); }).join('');
    ORDRE.forEach((n, c) => { const x = X0 + (c + .5) * CW; F += f('ombreP', ro(x, Y0 - 38, 27, '#fffdf4', '#8a3d2c', 3)) + p(`M${x - 9} ${Y0 - 10}h18l-9 11Z`, '#8a3d2c', ''); T += t(x, Y0 - 38, n, 33, '#8a3d2c', 800); });
    [...M].forEach((l, i) => { const x = X0 + (i % NC + .5) * CW, y = Y0 + (Math.floor(i / NC)) * CH + 54; T += rouge(t(x, y, l, 46, K.ROUGE, 800)); }); T += rouge(rr(X0 + 6, Y0 + 3 * CH + 8, NC * CW - 12, CH - 22, 12, 'none', K.ROUGE, 5));
    // le comptoir
    F += f('ombre', rr(-10, 1206, 1070, 30, 0, '#e6ddd0', '#8a7a68', 2)) + D.marbre(K.boite(0, 1206, 1050, 279), { c: [[0, '#fffaf2'], [.1, '#efe6da'], [1, '#d9cdbd']] }) + rr(0, 1234, 1050, 6, 0, '#a89c8c', '', 0, 'opacity=".6"');
    F += K.ico('bellhop-bell', 128, 1290, 96) + K.ico('envelope', 238, 1282, 78, { a: -8 }) + D.tampon(338, 1306, 96) + K.ico('fountain-pen', 460, 1284, 74, { a: 30 }) + K.ico('love-letter', 800, 1288, 78, { a: 9 }) + K.ico('package', 908, 1278, 104) + K.ico('postal-horn', 660, 1284, 84);
    return { fond: D.chaud(F) + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Les capsules sont rangées de 1 à 7, les colonnes sont en désordre.', 'Les espaces ont disparu : il faut recouper les mots.', 'La dernière ligne donne la réponse à elle seule, mais il faut lire toute la phrase pour en être sûr.'],
  solution: `Colonne par colonne, on obtient quatre lignes : ${suite(NL, l => M.slice(l * NC, l * NC + NC)).join(' / ')}. On lit : « La réponse que tu veux est : les neuf ».`,
  pouces: ['Prends la capsule 1. Quelle colonne porte le même numéro ?', `Écris ${[...CAPSULES[0]].join(', ')} dans cette colonne, de haut en bas, puis passe à la capsule 2.`, 'La première ligne se lit LAREPON : la répon…'] };

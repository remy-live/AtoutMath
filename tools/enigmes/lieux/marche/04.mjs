// LE TICKET TACHÉ — une addition de prix posée, quatre chiffres cachés, un par colonne.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, suite, rouge, n1 } = K;
// « ? » suivi du numéro de la tache ; les taches se découvrent dans l'ordre du calcul, de droite à gauche
const LIGNES = [['cheese-wedge', 'fromage', ['1', '2', '4', '?1']], ['poultry-leg', 'poulet rôti', ['', '?3', '8', '5']], ['olive', 'huile d\'olive', ['2', '3', '?2', '0']]], TOTAL = ['?4', '5', '0', '1'];
const TABLE = [...'EARTSNPUIO']; // l'ardoise : 0 E, 1 A… ; 8, 0 et 3, ce qu'on trouve en oubliant une retenue, ont aussi une lettre
const XC = [348, 408, 484, 546], YL = [742, 826, 910], YT = 1046;
// un signe par tache, jamais un numéro : « 12,4 » suivi de la tache 1 se lisait 12,41, et l'ardoise donnait un vrai mot sans calculer
const signeT = (i, x, y) => K.signe([4, 1, 2, 3][i], x, y, 13, '#ffffff');
export default { n: 4, cle: 'p04', nom: 'Le ticket taché', reponse: 'PUIS', teinte: '#8f1f36', dur: 2, niveau: '6', geste: 'calculer', materiel: 'un crayon',
  maths: ['addition de décimaux', 'retenues'],
  phrase: 'La confiture a taché le ticket ! Retrouve les quatre chiffres cachés : l\'ardoise les change en lettres.',
  verifier() { const S = []; for (let k = 0; k < 10000; k++) { const q = String(k).padStart(4, '0'), v = l => +l.map(c => c.startsWith('?') ? q[+c[1] - 1] : c || '0').join(''); if (LIGNES.reduce((a, l) => a + v(l[2]), 0) === v(TOTAL)) S.push(q); } if (S.length !== 1) throw Error(S.length + ' façons'); return [...S[0]].map(c => TABLE[+c]).join(''); },
  dessin() { const B = K.billet(this), P = K.planche(this, { hm: 60, marque: (i, x, y) => ({ fond: D.tache(x, y, 25, i + 2, undefined, { n: 0 }), trait: signeT(i, x, y) }) }); let T = '';
    // l'épicerie : un mur vert sombre, des étagères pleines, une lampe
    const [M, m] = K.lin([[0, '#2f4f46'], [1, '#1f3832']]); let F = M + rr(0, 0, 1050, 700, 0, m) + suite(16, i => li(i * 70, 0, i * 70, 700, '#16302a', 2.4, 'opacity=".6"')).join('');
    F += D.rayon(30, 268, 990, ['canned-food', 'jar', 'teapot', 'honey-pot', 'canned-food', 'glass-of-milk'], 92, 3) + D.rayon(560, 420, 460, ['amphora', 'bottle-with-popping-cork', 'jar', 'amphora'], 96, 5) + D.rayon(560, 570, 460, ['garlic', 'onion', 'honey-pot', 'canned-food'], 86, 8) + D.rayon(-10, 420, 90, ['bread'], 80, 2) + D.rayon(-10, 570, 90, ['jar'], 80, 2);
    F += K.halo(320, 330, 520, '#ffdf9a', .5) + K.f('flou30', rr(-30, 640, 1110, 60, 0, '#0d0604', '', 0, 'opacity=".5"'));
    // le comptoir de marbre, puis de bois
    const cpt = 'M0 640H1050V1485H0Z', [N, n] = K.lin([[0, '#efe9df'], [.5, '#e3dace'], [1, '#cbbfae']]); F += N + p(cpt, n, '') + K.texture(cpt, 'taches', .16, 'multiply') + K.f('main', suite(9, i => p(`M${-40 + i * 150} 640C${40 + i * 140} 860 ${-90 + i * 160} 1080 ${60 + i * 150} 1500`, 'none', '#a39482', 2.4, 'opacity=".4"')).join('')) + rr(0, 636, 1050, 9, 0, '#fffaf0', '#a39482', 1.4);
    F += D.caisse(330, 690, 500);
    // le ticket sort de la caisse et descend vers nous
    const pap = 'M92 640V1254l11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14 11 -14 11 14V640Z', [Q, q] = K.lin([[0, '#d9cdb6'], [.06, '#fffdf6'], [.5, '#fffaf0'], [1, '#f3ead6']]); F += K.f('ombre', rr(84, 628, 490, 20, 8, '#2a1410', '#140806', 2)) + K.f('ombre', Q + p(pap, q, '#c9b78f', 1.6)) + K.f('flou7', rr(94, 646, 470, 14, 0, '#2a1410', '', 0, 'opacity=".4"'));
    // l'addition posée
    const col = (l, y, z) => l.map((c, i) => c.startsWith('?') ? (F += D.tache(XC[i], y, 27, +c[1] + 1, undefined, { n: 4, haut: 1 }), signeT(+c[1] - 1, XC[i], y) + rouge(ro(XC[i] + 27, y - 25, 19, '#fffdf4', K.ROUGE, 2.5) + t(XC[i] + 27, y - 25, this.chiffres()[+c[1] - 1], 25, K.ROUGE, 800))) : c ? t(XC[i], y, c, z, K.ENC, 800) : '').join('') + t(446, y + 6, ',', z, K.ENC, 800);
    LIGNES.forEach(([ic, nom, l], i) => { const y = YL[i]; F += K.ico(ic, 134, y, 54); T += t(168, y, nom, 21, '#5b4a3a', 700, 'start') + col(l, y, 48); }); T += t(304, YL[2], '+', 40, K.ENC, 800) + li(296, 978, 572, 978, K.ENC, 5) + t(124, YT, 'TOTAL', 32, '#8f1f36', 800, 'start') + col(TOTAL, YT, 48) + t(323, 1132, 'Merci, et à samedi !', 25, '#5b4a3a', 700);
    F += K.ico('basket', 323, 1196, 74); T += '';
    // l'ardoise chiffre → lettre, en deux colonnes de cinq
    F += D.ardoise(812, 936, 380, 480, { e: 16 }); T += t(812, 736, 'chiffre et lettre', 23, '#f2d48a', 700); TABLE.forEach((L, k) => { const x = 724 + Math.floor(k / 5) * 176, y = 798 + (k % 5) * 78; F += K.f('ombreP', rr(x + 14, y - 27, 54, 54, 9, '#fff8e2', '#b57c42', 2)); T += t(x - 38, y, k, 42, D.CRAIE, 800) + p(`M${x - 18} ${y}h20m-8 -7l8 7l-8 7`, 'none', D.CRAIE, 3.4) + t(x + 41, y, L, 35, K.ENC, 800); });
    // la coupable : le pot renversé, sa flaque, des fraises, la monnaie
    { const [G, h] = K.lin([[0, '#e2496a'], [.4, '#a3173a'], [1, '#5b0c20']]), v = 'M-58 -40Q-70 -40 -70 -26V26Q-70 40 -58 40H30Q46 40 50 24H62V-24H50Q46 -40 30 -40Z'; F += D.tache(836, 1352, 58, 9, undefined, { n: 0 }) + D.tache(900, 1392, 30, 4, undefined, { n: 3 }) + K.f('ombre', K.g(938, 1300, G + p(v, '#eef7f8', '#7fa3ad', 2.6) + p('M-62 -30V26Q-62 34 -54 34H30Q42 34 45 20L56 22V12L-20 -6Z', h, '') + p('M-54 -30H22', 'none', '#ffffff', 6, 'opacity=".8"') + rr(-40, -20, 52, 40, 4, '#fffdf4', '#b9a57c', 1.4) + K.ico('strawberry', -14, 0, 30, { ombre: false }), 1.1, 156)); }
    F += K.ico('strawberry', 1002, 1392, 60, { a: 18 }) + K.ico('strawberry', 952, 1444, 52, { a: -24 }) + K.ico('spoon', 850, 1440, 88, { a: 40 }) + K.ico('strawberry', 700, 1226, 56, { a: -12 }) + K.ico('strawberry', 756, 1238, 48, { a: 30 }) + K.ico('coin', 62, 1330, 50) + K.ico('coin', 118, 1376, 46) + K.ico('coin', 52, 1408, 48) + K.ico('purse', 176, 1412, 96, { a: -8 });
    return { fond: F + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  chiffres() { for (let k = 0; k < 10000; k++) { const q = String(k).padStart(4, '0'), v = l => +l.map(c => c.startsWith('?') ? q[+c[1] - 1] : c || '0').join(''); if (LIGNES.reduce((a, l) => a + v(l[2]), 0) === v(TOTAL)) return q; } },
  voir: ['Un seul chiffre manque dans chaque colonne : on calcule de droite à gauche, tache après tache.', 'Les retenues comptent : 1, puis 2, puis 1.', 'Les signes blancs des taches sont ceux des cases.'],
  solution: 'Centièmes : 6 + 5 + 0 = 11, le 6 est caché (P). Dixièmes : 1 + 4 + 8 + 7 = 20, c\'est 7 (U). Unités : 2 + 2 + 8 + 3 = 15, c\'est 8 (I). Dizaines : 1 + 1 + 2 = 4 (S). Le total est 45,01 €.',
  pouces: ['Commence par la colonne de droite, comme dans toute addition.', 'Quelque chose + 5 + 0 se termine par 1 : ce ne peut être que 11.', 'N\'oublie pas la retenue de 1 en passant à la colonne suivante.'] };

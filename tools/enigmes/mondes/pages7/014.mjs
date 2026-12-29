// LE CORBEAU CORRECTEUR — cinq calculs rédigés ligne à ligne. Une ligne est fausse quand elle n'est plus égale à celle du dessus ; on cherche la première. Une copie est entièrement juste : elle a un tampon.
// Les erreurs, une par copie : 5 − 2 × 4 devenu 3 × 4 ; −4² pris pour (−4)² ; 2 − 5 = −7 ; le « − » perdu devant une parenthèse. La copie 3 a l'air fausse (8 − … devient 8 + …) et ne l'est pas.
// Unicité : chaque ligne est relue par valeur() et comparée à la précédente ; il faut une rupture au plus. Les 1 024 suites de lettres possibles ont été passées au dictionnaire.
import { RIEN, casesA, crayon, exige, signes, tenu, valeur } from '../outils-7-02.mjs';
const COPIES = [[['5 − 2 × (−3 + 7)', '5 − 2 × 4', '3 × 4', '12'], 'OPUR'], [['−4² + 3 × 2', '16 + 3 × 2', '16 + 6', '22'], 'ATUV'], [['8 − (3 − 7) × 2', '8 − (−4) × 2', '8 + 8', '16'], 'OAFV'], [['−6 − 4 × (−2) − 5', '−6 + 8 − 5', '2 − 5', '−7'], 'RTOM'], [['7 − (2 − 8) − 3', '7 − (−6) − 3', '7 − 6 − 3', '−2'], 'BTVM']];
/** Le rang de la première ligne fausse (0, 1, 2), ou 3 si tout est juste. */
const rupture = (L) => { const v = L.map(valeur), R = [0, 1, 2].filter(i => v[i + 1] !== v[i]); exige(R.length < 2, 'deux erreurs dans ' + L[0]); return R.length ? R[0] : 3; };
export default { nom: 'Le corbeau correcteur', reponse: 'PAVOT', dur: 2, maths: ['enchaîner des opérations avec des relatifs : trouver l’étape fausse dans un calcul rédigé'], mecanisme: 'la première ligne fausse', monde: 'le bureau d’un vieux corbeau professeur, une pile de copies et un stylo rouge', source: '4e, chapitre 2',
  police: 'patrick-hand', polices: ['kalam', 'oleo-script'], C: { encre: '#1d2433', vert: '#2f6f5b', vert2: '#285f4e', papier: '#fffdf6', ligne: '#b9c9e8', marge: '#f0a0a0', bleu: '#26429a', rouge: '#d6272f', bois: '#c98f55', plume: '#2b3350', plume2: '#4a5680', or: '#f2bf4b', corr: '#d6272f' }, NB: { vert: '#ffffff', vert2: '#ffffff', papier: '#ffffff', ligne: '#e2e2e2', marge: '#bbbbbb', bleu: '#111111', rouge: '#ffffff', bois: '#ffffff', plume: '#777777', plume2: '#bbbbbb', or: '#ffffff' },
  consigne: 'Dans chaque copie, écris la lettre de la première ligne fausse. Si toutes les lignes sont justes, prends la lettre du tampon.', pouce: 'Chaque ligne doit être égale à celle du dessus : compare-les deux par deux.',
  verifier: () => COPIES.map(([L, l]) => l[rupture(L)]).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, T, D, O, C } = crayon(K, 4), LX = 444, H = 298, P = [[64, 336, -.6], [540, 340, .6], [62, 646, .5], [542, 650, -.6], [66, 958, -.4]];
    let s = K.fond(c('vert')) + C(K.r(-40, -40, 1130, 1660, K.trame('cuir', '#000000', { pas: 14, r: 1.3 }), 0, `${RIEN} opacity=".12"`));
    // ── Le bloc de papier du titre, son agrafe de laiton. ──
    s += C(K.r(48, 34, 962, 290, '#000', 6, `${RIEN} opacity=".22"`)) + Fq(40, 24, 962, 290, c('papier'), 6) + K.dans('bloc', '<rect x="42" y="26" width="958" height="286"/>', K.suite(5, i => K.p(`M40 ${74 + i * 54}H1002`, 'none', K.o(2.4, '', c('ligne')))).join(''));
    s += K.t(66, 94, 'Le corbeau correcteur', 76, { F: 'oleo-script', w: 700, a: 'start', f: nb ? '#111' : c('rouge') });
    s += K.consigne(70, 134, 744, 174, { z: 47, lh: 1.15, f: nb ? '#111' : c('bleu') });
    s += Fr(914, 186, 48, c('or')) + K.t(914, 189, K.n, 56, { F: 'kalam', w: 700 }) + signes(K, 864, 272, 50, (p) => F('M-20 14C-10 -10 4 -20 22 -22C20 -4 8 10 -12 16Z', p ? c('plume') : nb ? '#fff' : c('papier'), p ? '#111111' : '#ffffff', 3.4) + K.p('M-24 20L10 -12', 'none', K.o(3, '', p ? '#ffffff' : E)));
    // ── Les cinq copies. ──
    s += COPIES.map((q, i) => { const [x, y, a] = P[i]; return `<g transform="rotate(${a} ${x + LX / 2} ${y + H / 2})">${K.g(x, y, copie(q, i))}</g>`; }).join('');
    s += K.g(806, 1124, corbeau(), .93);
    // ── Le tiroir du bureau : cinq cases. ──
    s += A('M-40 1300H1090V1640H-40Z', c('bois')) + D('M-40 1300H1090', 5) + C(K.p('M-40 1318H1090', 'none', K.o(4, 'opacity=".3"')));
    const xs = [0, 1, 2, 3, 4].map(i => 153 + i * 158); s += xs.map((x, i) => Fr(x + 56, 1338, 26, c('or'), '#ffffff', 3.6) + K.t(x + 56, 1340, i + 1, 38)).join('') + casesA(K, xs.map(x => [x, 1370]), { cote: 112, rx: 6, z: 84, F: 'kalam' });
    return s + K.pied({ z: 21 });
    /** Une copie : l'énoncé, trois lignes, la lettre de chacune dans la marge de droite ; en bas, le tampon et la sienne. */
    function copie([L, l], i) { const ok = rupture(L), Y = (k) => 42 + k * 56; let g = C(K.r(9, 11, LX, H, '#000', 4, `${RIEN} opacity=".25"`)) + Fq(0, 0, LX, H, c('papier'), 4) + K.suite(4, k => K.p(`M2 ${Y(k) + 22}H${LX - 2}`, 'none', K.o(2.4, '', c('ligne')))).join('') + K.p(`M66 2V${H - 2}`, 'none', K.o(3, '', c('marge')));
      g += Fr(34, 38, 26, c('or'), '#ffffff', 3.6) + K.t(34, 39, i + 1, 38);
      g += L.map((t, k) => (k ? K.t(84, Y(k), '=', 40, { F: 'kalam', w: 700, a: 'start', f: c('bleu') }) : '') + K.t(k ? 118 : 84, Y(k), tenu(t).replace('²', '<tspan font-size="54" dy="-7" dx="2">²</tspan><tspan dy="7">\u200b</tspan>'), 40, { F: 'kalam', w: 700, a: 'start', f: c('bleu') })).join('');
      const jet = (x, y, k) => Fr(x, y, 24, '#ffffff', '#ffffff', 3.6) + K.t(x, y + 2, l[k], 38, { w: 700 }) + (k === ok ? K.corr(K.ro(x, y, 24, 'none', K.o(8, '', nb ? '#555' : K.ROUGE))) : '');
      g += [1, 2, 3].map(k => jet(LX - 34, Y(k), k - 1)).join('') + (ok < 3 ? K.corr(K.p(`M82 ${Y(ok + 1) + 24}H${118 + L[ok + 1].length * 19}`, 'none', K.o(6, '', nb ? '#555' : K.ROUGE))) : '');
      g += K.g(236, 267, K.g(0, 0, K.r(-152, -25, 268, 50, nb ? '#fff' : c('papier'), 8, K.o(3.6, 'stroke-dasharray="1 0"', nb ? '#111' : c('rouge'))) + K.t(-18, 1, 'tout est juste ?', 37, { w: 400, f: nb ? '#111' : c('rouge') }), 1, 0)) + jet(LX - 34, 266, 3);
      return g; }
    /** Le vieux corbeau, lunettes sur le bec, son stylo rouge, une patte sur la pile de copies. */
    function corbeau() { const f = c('plume'), g2 = c('plume2'); let g = K.suite(5, i => Fq(-150 + (i % 2) * 8, 150 - i * 11, 300, 13, c('papier'), 2, '#ffffff', 3)).join('');
      g += K.p('M-20 70V104M22 70V104', 'none', K.o(9)) + K.p('M-36 104H-4M6 104H38M-20 104L-30 96M22 104L12 96', 'none', K.o(6));
      g += F('M70 20C130 40 176 70 204 96L150 92L168 112L112 88C90 84 70 70 60 50Z', f, '#777777');
      g += F('M-66 -40C-84 10 -60 78 10 80C80 82 122 50 100 -4C84 -40 30 -52 -4 -70Z', f, '#777777') + F('M-6 -22C40 -34 92 -10 128 52C92 56 40 60 14 38C-6 22 -14 -4 -6 -22Z', g2, '#bbbbbb') + D('M30 8Q66 16 96 44M20 24Q48 32 70 48', 3.6);
      g += F('M-14 -62C4 -100 -24 -152 -78 -146C-122 -142 -138 -102 -118 -68C-104 -42 -84 -34 -62 -30Z', f, '#777777') + F('M-60 -148L-50 -172L-40 -150L-22 -164L-24 -138Z', f, '#777777');
      g += F('M-122 -108C-158 -112 -188 -96 -206 -70C-176 -72 -140 -66 -114 -70Z', c('or')) + D('M-196 -74C-170 -86 -146 -86 -122 -84', 3.4);
      g += Fr(-92, -106, 20, '#ffffff') + K.ro(-98, -104, 8, E, RIEN) + K.ro(-101, -108, 3, '#fff', RIEN) + D('M-72 -108L-26 -118', 4) + F('M-114 -122Q-92 -140 -70 -122Q-92 -128 -114 -122Z', g2, '#bbbbbb', 3);
      g += K.g(-172, -48, F('M-74 -9H52V9H-74Z', c('rouge'), '#cccccc') + F('M-74 -9L-98 0L-74 9Z', '#ffffff') + F('M52 -9H64V9H52Z', E, '#111111') + K.ro(-99, 0, 3, nb ? '#111' : c('rouge'), RIEN), 1, -62);
      g += F('M-92 -36Q-60 -16 -26 -44L-20 -28Q-58 4 -98 -20Z', c('or'), '#ffffff', 3.6);
      return g; } },
  etapes: ['1 : 5 − 2 × 4, on multiplie d’abord ; « 3 × 4 » est faux, P. 2 : −4² = −16, le carré passe avant le signe, A. 3 : 8 − (−4) × 2 = 8 + 8 = 16, tout est juste, V.', '4 : 2 − 5 = −3, et pas −7, O. 5 : 7 − (−6) = 7 + 6 ; « 7 − 6 » est faux, T. Le mot : PAVOT.'] };

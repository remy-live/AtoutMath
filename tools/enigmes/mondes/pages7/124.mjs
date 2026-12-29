// LA PREUVE EN MIETTES — neuf biscuits sur trois tapis, une phrase chacun ; six forment la démonstration « ABC est rectangle en A », dans l'ordre d'une copie ; trois sont de trop.
// Les intrus : « le théorème » au lieu de « la réciproque », (AB + AC)² au lieu de AB² + AC², l'angle droit au mauvais sommet. « D'une part… d'autre part… » fixe l'ordre des deux calculs.
// Unicité : chaque biscuit déclare ce qu'il lui faut avant lui ; verifier() essaie les 60 480 suites de six biscuits parmi neuf, et n'en garde qu'une. Aucune autre suite de six de ces neuf lettres n'est un mot du dictionnaire.
import { RIEN, boucle, carresH, cerne, crayon, exige, n1, ombre, oval, pastille, rect, signes, suite, test, titre } from '../outils-7-13.mjs';
const AB = 9, AC = 12, BC = 15;
/** Un biscuit : sa lettre, son texte, ce qu'il apporte (k), ce qui doit être dit JUSTE avant lui (ap), et s'il est juste dans cette preuve. */
const B = [
  ['U', 'ABC est<br>rectangle en B.', 'fin', 'reciproque', test([AB, AC, BC]).c === AC], ['A', 'D’une part,<br>BC² = 15²<br>= 225.', 'une', 'grand', BC * BC === 225], ['N', 'ABC est<br>rectangle en A.', 'fin', 'reciproque', test([AB, AC, BC]).c === BC],
  ['O', 'D’après la réciproque<br>du théorème<br>de Pythagore,', 'reciproque', 'donc', test([AB, AC, BC]).droit], ['H', 'Le plus grand<br>côté est [BC].', 'grand', null, Math.max(AB, AC, BC) === BC], ['P', 'Donc<br>BC² = AB² + AC².', 'donc', 'autre', BC * BC === AB * AB + AC * AC],
  ['R', 'D’autre part,<br>AB² + AC²<br>= 81 + 144 = 225.', 'autre', 'une', AB * AB === 81 && AC * AC === 144 && 81 + 144 === 225], ['F', 'D’autre part,<br>(AB + AC)²<br>= 21² = 441.', 'autre', 'une', false], ['V', 'D’après<br>le théorème<br>de Pythagore,', 'theoreme', 'donc', false]];
const preuves = () => { const R = []; const va = (L) => { if (L.length === 6) { if (L[5][2] === 'fin') R.push(L); return; } for (const b of B) if (!L.includes(b) && b[4] && (L.length ? b[3] === L.at(-1)[2] : b[3] === null)) va([...L, b]); }; va([]); return R; };
export default { nom: 'La preuve en miettes', reponse: 'HARPON', dur: 2, maths: ['rédiger : la réciproque du théorème de Pythagore, étape par étape'], mecanisme: 'six phrases à remettre dans l’ordre', monde: 'une fabrique de petits gâteaux secs, trois tapis roulants et un koala qui contrôle tout, surtout le goût', source: '4e, chapitre 13',
  police: 'barlow-condensed', polices: ['lilita-one'], C: { encre: '#33202a', mur: '#a8e0c8', mur2: '#bdebd8', biscuit: '#f6c878', biscuit2: '#e2a24a', tapis: '#55506b', tapis2: '#8a84a3', rouge: '#e4483c', creme: '#fff9ea', bleu: '#4d8fc7', koala: '#a9adbd', koala2: '#e7e8ef', boite: '#e4483c', corr: '#c40f3c' },
  NB: { mur: '#ffffff', mur2: '#ffffff', biscuit: '#ffffff', biscuit2: '#cccccc', tapis: '#bbbbbb', tapis2: '#ffffff', rouge: '#cccccc', creme: '#ffffff', bleu: '#dddddd', koala: '#cccccc', koala2: '#ffffff', boite: '#ffffff' },
  consigne: 'Neuf biscuits : six prouvent que ABC est rectangle, trois sont de trop. Remets les six phrases dans l’ordre et écris leurs lettres, de 1 à 6.',
  pouce: 'Pour prouver qu’un triangle est rectangle : le théorème, ou sa réciproque ?',
  verifier: () => { exige(B.length === 9 && B.filter(b => b[4]).length === 6, 'six justes, trois de trop'); const R = preuves(); exige(R.length === 1, R.length + ' preuves'); return R[0].map(b => b[0]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, LI = 'lilita-one', cr = crayon(K, 4.6), { F, Fr, Fv, Fq, C, D, T, oeil } = cr;
    let s = K.fond(c('mur')) + C(suite(20, r => suite(9, i => K.r(-30 + i * 128 + (r % 2 ? 64 : 0), -20 + r * 66, 118, 56, c('mur2'), 6, RIEN)).join('')).join(''));
    s += titre(K, 68, 104, 'La preuve', 100, { F: LI, a: 'start', f: c('rouge'), bord: c('creme'), be: 16, ombre: E, dx: 5, dy: 7 }) + titre(K, 68, 200, 'en miettes', 100, { F: LI, a: 'start', f: c('rouge'), bord: c('creme'), be: 16, ombre: E, dx: 5, dy: 7 });
    s += Fr(576, 98, 48, c('creme'), '#ffffff', 5) + K.t(576, 100, K.n, 52, { w: 800 }) + signes(K, 562, 192, 56, miette);
    // ── Le koala, sur son armoire de commande ; l'écran donne l'énoncé. ──
    s += K.consigne(66, 256, 640, 200, { z: 42, w: 600, lh: 1.14 });
    s += koala(836, 372);
    s += ombre(K, rect(726, 366, 258, 96, 10), 6, 8, .22) + Fq(726, 362, 258, 98, c('creme'), 10, '#ffffff', 5) + K.t(855, 390, 'AB = 9, AC = 12,', 39, { w: 700 }) + K.t(855, 432, 'BC = 15.', 39, { w: 700 });
    // ── Trois tapis, neuf biscuits. ──
    const X = [214, 525, 836], Y = [500, 762, 1024], bon = preuves()[0];
    s += Y.map((y, r) => tapis(y + 182) + X.map((x, i) => { const b = B[r * 3 + i]; return biscuit(x, y, b, bon.indexOf(b)); }).join('')).join('');
    // ── La boîte : six compartiments. ──
    s += F('M-40 1282H1090V1640H-40Z', c('boite'), '#ffffff', 5) + C(suite(14, i => K.p(`M${-40 + i * 84} 1282h42l-60 358h-42Z`, '#f0604f', RIEN)).join(''));
    s += K.cases(1362, { cote: 108, jeu: 44, rx: 10, z: 84, dessin: (x, y, q, i) => K.r(x - 9, y - 9, q + 18, q + 18, c('creme'), 14, K.o(4.6)) + K.r(x, y, q, q, '#fff', 8, K.o(4.6)) + pastille(K, x + 54, y - 32, i + 1, 27, { f: c('creme'), z: 42, w: 800, dy: 1 }) });
    return s + K.pied({ w: 700, z: 21, f: nb ? '#111' : '#ffffff' });
    function miette(p) { return F('M-24 6L-16 -18L4 -22L22 -8L20 14L-2 22Z', p ? c('biscuit2') : c('creme'), p ? '#555555' : '#ffffff', 4); }
    function tapis(y) { return Fq(-60, y, 1170, 44, c('tapis'), 22, '#bbbbbb', 5) + suite(15, i => Fr(-14 + i * 78, y + 22, 13, c('tapis2'), '#ffffff', 4)).join(''); }
    /** Le bord dentelé d'un petit gâteau sec : des bosses régulières sur les quatre côtés. */
    function dents(w, h, r = 12) { const nx = Math.round((w - 2 * r) / (2 * r)), ny = Math.round((h - 2 * r) / (2 * r)), a = (w - 2 * r) / nx, b = (h - 2 * r) / ny, A = (u, v, k) => `a${n1(k / 2)} ${n1(k / 2)} 0 0 1 ${n1(u)} ${n1(v)}`; return `M${-w / 2 + r} ${r}` + suite(nx, () => A(a, 0, a)).join('') + A(0, 0, 1).slice(0, 0) + suite(ny, () => A(0, b, b)).join('') + suite(nx, () => A(-a, 0, a)).join('') + suite(ny, () => A(0, -b, b)).join('') + 'Z'; }
    function biscuit(x, y, [l, t], k) { const w = 300, h = 196; let g = ombre(K, dents(w, h), 5, 7, .22) + K.p(dents(w, h), nb ? '#fff' : c('biscuit'), K.o(4.6)) + C(K.p(rect(-w / 2 + 22, 24, w - 44, h - 48, 10), 'none', K.o(3.4, 'stroke-dasharray="1 14"', c('biscuit2'))));
      g += K.txt(-w / 2 + 4, 26, w - 8, h - 36, carresH(t), { z: t.includes('réciproque') ? 36 : 39, w: 600, lh: t.includes('réciproque') ? 1.16 : 1.1, css: t.includes('réciproque') ? 'letter-spacing:-.7px' : '', a: 'center', v: 'center' });
      g += pastille(K, 0, 4, l, 31, { z: 48, w: 800, dy: 1 }) + (k >= 0 ? cerne(K, oval(0, 4, 37), 8) + K.corr(pastille(K, 58, 0, k + 1, 25, { f: K.ROUGE, t: '#ffffff', z: 38, w: 800, dy: 1 })) : '');
      return K.g(x, y, g); }
    /** Le contrôleur : charlotte, blouse, un biscuit croqué, et des miettes qui l'accusent. Coupé par l'écran en y. */
    function koala(x, y) { const P = c('koala'), P2 = c('koala2'); let g = '';
      g += F('M-96 20C-96 -34 -64 -58 0 -58S96 -34 96 20Z', c('creme')) + F('M-26 -58L0 -18L26 -58Z', c('bleu'), '#dddddd');
      g += [-1, 1].map(q => F(boucle([[q * 62, -214], [q * 104, -224], [q * 124, -188], [q * 112, -146], [q * 70, -134], [q * 52, -170]]), P, '#cccccc') + C(K.p(boucle([[q * 76, -198], [q * 100, -204], [q * 108, -182], [q * 98, -156], [q * 76, -152]]), '#f0b8c0', RIEN))).join('');
      g += F(boucle([[0, -232], [56, -218], [84, -166], [78, -104], [44, -60], [0, -48], [-44, -60], [-78, -104], [-84, -166], [-56, -218]]), P, '#cccccc');
      g += F(boucle([[0, -92], [30, -98], [46, -78], [30, -58], [0, -52], [-30, -58], [-46, -78], [-30, -98]]), P2) + D('M-20 -72Q-10 -64 0 -72Q10 -64 20 -72', 3.6);
      g += F('M0 -156C20 -156 24 -132 22 -112C20 -94 -20 -94 -22 -112C-24 -132 -20 -156 0 -156Z', '#3b3140', '#666666') + C(K.ov(-7, -138, 5, 10, '#7a6d84', RIEN));
      g += [-1, 1].map(q => oeil(q * 45, -142, 13, -q * .3, .7) + D(`M${q * 30} -164Q${q * 44} -172 ${q * 58} -162`, 4.6)).join('');
      // La charlotte, et ses fronces.
      g += F(`M-78 -184C-96 -212 -72 -232 -62 -226C-60 -256 -22 -262 -12 -248C0 -268 40 -264 44 -242C70 -250 92 -218 78 -184Q0 -214 -78 -184Z`, '#ffffff', '#ffffff') + D('M-80 -182Q0 -212 80 -182', 7, '#8fc3e6', '#999999') + D('M-40 -228L-34 -206M0 -236V-212M38 -226L32 -206', 3, nb ? '#999' : '#a9c4d6');
      // Le biscuit croqué, dans la patte.
      g += T('M72 -22C104 -8 124 -16 122 -44', 32, c('creme'), '#ffffff') + K.g(116, -84, F('M-38 -30H34V-6C22 -10 14 2 20 10C8 8 2 20 10 28H-38Z', c('biscuit'), '#ffffff') + [[-22, -14], [-4, -14], [16, -16], [-22, 4], [-22, 18], [-6, 4]].map(([a, b]) => K.ro(a, b, 2.6, E, RIEN)).join(''), 1, 12) + Fr(119, -56, 17, P, '#cccccc');
      g += [[-30, -44, 5], [-14, -36, 4], [34, -34, 5], [12, -30, 3.6]].map(([a, b, r]) => Fr(a, b, r, c('biscuit2'), '#ffffff', 2.4)).join('');
      return K.g(x, y, g, .9); } },
  etapes: ['On repère le plus grand côté (H), on calcule son carré (A), puis la somme des deux autres carrés (R). C’est égal (P) : la réciproque du théorème (O) permet de conclure, ABC est rectangle en A (N).', 'De trop : V, car le théorème part d’un triangle déjà rectangle ; F, car (AB + AC)² n’est pas AB² + AC² ; U, car l’angle droit est en face de [BC], donc en A. Le mot est HARPON.'] };

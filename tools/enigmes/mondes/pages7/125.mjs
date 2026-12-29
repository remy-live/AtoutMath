// ALLÔ, PYTHAGORE ? — huit triangles appellent le standard ; trois taxis : le théorème (calculer un côté), la réciproque (prouver qu'il est rectangle), la contraposée (prouver qu'il ne l'est pas). Deux appels n'en prennent aucun.
// Les deux sans taxi : AB = 6 et AC = 8, mais rien ne dit que l'angle est droit ; et deux angles, 35° et 55°, qui se règlent avec la somme des angles. L'appel 6 est le jumeau de l'appel 2, l'hypothèse en plus.
// Unicité : chaque appel déclare ce qu'il sait et ce qu'il cherche ; verifier() choisit l'outil d'après ces données, calculs compris. Sur les 65 536 répartitions possibles, il faut cinq erreurs pour tomber sur un autre mot d'au moins cinq lettres.
import { RIEN, boucle, crayon, doux, exige, ombre, pastille, signes, suite, test, titre } from '../outils-7-13.mjs';
/** d : le droit donné dans l'énoncé ; c : trois côtés ; a : deux angles ; veut : 'cote' ou 'nature'. */
const APPELS = [
  { t: 'Mes côtés : 5, 12 et 13.<br>Suis-je rectangle ?', c: [5, 12, 13], veut: 'nature', l: 'N' },
  { t: 'Triangle ABC : AB = 6<br>et AC = 8. Et BC ?', c: [6, 8], veut: 'cote', l: 'O' },
  { t: 'Je suis un carré de<br>côté 7. Ma diagonale ?', c: [7, 7], d: true, veut: 'cote', l: 'Z' },
  { t: 'Mes côtés : 4, 5 et 6.<br>Suis-je rectangle ?', c: [4, 5, 6], veut: 'nature', l: 'T' },
  { t: 'Triangle à 35° et 55°.<br>Suis-je rectangle ?', a: [35, 55], veut: 'nature', l: 'V' },
  { t: 'Je suis rectangle en A.<br>AB = 6, AC = 8. Et BC ?', c: [6, 8], d: true, veut: 'cote', l: 'E' },
  { t: 'Mes côtés : 7, 11 et 8.<br>Suis-je rectangle ?', c: [7, 11, 8], veut: 'nature', l: 'H' },
  { t: 'Mes côtés : 9, 15 et 12.<br>Suis-je rectangle ?', c: [9, 15, 12], veut: 'nature', l: 'I' }];
const TAXIS = [['théorème', 'calcule un côté'], ['réciproque', 'prouve que oui'], ['contraposée', 'prouve que non']];
/** 0 le théorème, 1 la réciproque, 2 la contraposée, −1 aucun des trois. */
const outil = ({ c, d, veut }) => veut === 'cote' ? (d && c.length === 2 ? 0 : -1) : c?.length === 3 ? (test(c).droit ? 1 : 2) : -1;
const passagers = (k) => APPELS.map((a, i) => [a, i]).filter(([a]) => outil(a) === k);
export default { nom: 'Allô, Pythagore ?', reponse: 'ZENITH', dur: 2, maths: ['choisir l’outil : théorème de Pythagore, réciproque ou contraposée'], mecanisme: 'huit appels, trois taxis, deux refus', monde: 'un standard de taxis tout jaune, un guépard au téléphone et trois autres coincés à trente à l’heure', source: '4e, chapitre 13',
  police: 'barlow-condensed', polices: ['bowlby-one'], C: { encre: '#1d1b2e', jaune: '#ffc72e', jaune2: '#ffd75e', route: '#4a4a6a', taxi: '#ffc72e', creme: '#fffaf0', poil: '#f3b45e', poil2: '#fff0d2', rouge: '#ef4a3c', menthe: '#7fd1c0', vitre: '#ffffff', corr: '#c40f3c' },
  NB: { jaune: '#ffffff', jaune2: '#ffffff', route: '#ffffff', taxi: '#ffffff', creme: '#ffffff', poil: '#ffffff', poil2: '#ffffff', rouge: '#cccccc', menthe: '#dddddd' },
  consigne: 'Quel taxi peut répondre à chaque appel ? Écris dans ses vitres les lettres de ses deux appels, par ordre de numéro. Deux appels restent sans taxi.',
  pouce: 'Sait-on déjà que c’est rectangle ? Ou est-ce justement la question ?',
  verifier: () => { exige(APPELS[4].a[0] + APPELS[4].a[1] === 90, 'la somme des angles suffit'); exige([0, 1, 2].every(k => passagers(k).length === 2), 'deux passagers par taxi'); return [0, 1, 2].flatMap(k => passagers(k).map(([a]) => a.l)).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, BO = 'bowlby-one', cr = crayon(K, 4.6), { A, F, Fr, Fv, Fq, C, D, T, oeil } = cr;
    let s = K.fond(c('jaune')) + C(suite(10, i => K.p(`M${-404 + i * 170} 1300L${60 + i * 170} -40H${145 + i * 170}L${-319 + i * 170} 1300Z`, c('jaune2'), RIEN)).join(''));
    s += damier(-30, -8, 38);
    s += titre(K, 70, 130, 'Allô,', 92, { F: BO, a: 'start', f: c('rouge'), bord: c('creme'), be: 16, ombre: E, dx: 5, dy: 7 }) + titre(K, 70, 226, 'Pythagore ?', 82, { F: BO, a: 'start', f: c('rouge'), bord: c('creme'), be: 16, ombre: E, dx: 5, dy: 7 });
    s += Fr(424, 120, 52, c('creme'), '#ffffff', 5) + K.t(424, 122, K.n, 56, { w: 800 }) + signes(K, 520, 122, 62, (p) => F('M-24 8V-2Q-24 -8 -16 -8L-10 -20H10L16 -8Q24 -8 24 -2V8Z', p ? c('rouge') : c('creme'), p ? '#555555' : '#ffffff', 3.8) + Fr(-12, 10, 6, E, '#111', 0) + Fr(12, 10, 6, E, '#111', 0));
    s += standard(856, 290);
    s += K.consigne(66, 286, 616, 200, { z: 42, w: 600, lh: 1.14 });
    // ── Huit appels. ──
    s += APPELS.map((a, i) => appel(a, i, 60 + (i % 2) * 474, 502 + Math.floor(i / 2) * 128)).join('');
    // ── La route et les trois taxis. ──
    s += F('M-40 1262H1090V1640H-40Z', c('route'), '#ffffff', 5) + C(suite(8, i => K.r(-20 + i * 144, 1462, 84, 10, '#fff6da', 4, RIEN)).join(''));
    s += TAXIS.map((t, k) => taxi(t, k, 196 + k * 329)).join('');
    return s + K.pied({ w: 600, z: 21, f: nb ? '#111' : c('creme') });
    function damier(x, y, p) { return suite(2, r => suite(30, i => (i + r) % 2 ? '' : K.r(x + i * p, y + r * p * .62, p, p * .62, E, 0, RIEN)).join('')).join('') + D(`M-40 ${y + p * 1.24}H1090`, 4.4); }
    /** Un appel : une bulle, son numéro, sa lettre. */
    function appel({ t, l }, i, x, y) { const k = outil(APPELS[i]), w = 456, h = 108; return F(doux([[x, y], [x + w, y], [x + w, y + h], [x + 50, y + h], [x + 26, y + h + 12], [x + 28, y + h], [x, y + h]], 13), '#ffffff', '#ffffff', 4.4) + K.txt(x + 60, y + 2, 336, h - 4, t, { z: 38, w: 600, lh: 1.12, v: 'center', a: 'center' }) + Fq(x + 10, y + 30, 46, 48, E, 9, '#ffffff', 3.6) + K.t(x + 33, y + 56, i + 1, 40, { w: 800, f: nb ? '#111' : '#ffffff' }) + pastille(K, x + w - 36, y + 56, l, 28, { f: c('menthe'), z: 46, w: 800, dy: 1 }) + (k < 0 ? K.corr(D(`M${x + 66} ${y + 14}L${x + 392} ${y + h - 14}`, 7, K.ROUGE, '#555555')) : K.corr(K.ro(x + w - 36, y + 56, 34, 'none', K.o(12, '', '#ffffff')) + K.ro(x + w - 36, y + 56, 34, 'none', K.o(7, '', nb ? '#555' : K.ROUGE)))); }
    /** Un taxi : deux vitres, et ce sont les cases ; le chauffeur sort la tête du toit, faute de pouvoir accélérer. (x : le milieu.) */
    function taxi([a, b], k, x) { const J = c('taxi'), y = 1166, q = 108, P = passagers(k); let g = C(K.ov(x, 1442, 158, 11, '#1d1b2e', `${RIEN} opacity=".5"`));
      g += K.g(x - 62, y - 14, tete(k)) + Fq(x + 20, y - 62, 92, 46, c('creme'), 8, '#ffffff', 4) + K.t(x + 66, y - 37, 'TAXI', 36, { w: 800 });
      g += F(doux([[x - 132, y - 16], [x + 124, y - 16], [x + 132, y + 130], [x - 140, y + 130]], 18), J) + F(doux([[x - 154, y + 122], [x + 154, y + 122], [x + 154, y + 240], [x - 154, y + 240]], 16), J);
      g += `<g class="cases">${P.map(([p], j) => { const X = x - q - 6 + j * (q + 12); return K.r(X, y, q, q, '#ffffff', 9, K.o(4.6)) + K.corr(K.t(X + q / 2, y + q / 2 + 2, p.l, 86, { w: 800, f: K.ROUGE })); }).join('')}</g>`;
      g += Fr(x - 146, y + 150, 9, '#fff6c8', '#ffffff', 3.4) + K.t(x, y + 152, a, 47, { w: 800 }) + K.t(x, y + 194, b, 38, { w: 600 });
      return g + [-1, 1].map(s => Fr(x + s * 92, y + 246, 27, E, '#777777') + Fr(x + s * 92, y + 246, 11, c('creme'), '#ffffff', 3.4)).join(''); }
    /** Une tête de guépard, de face : les deux larmes noires, les taches, et trois humeurs (étonné, blasé, inquiet). Le menton en (0, 0). */
    function tete(k) { const P = c('poil'), P2 = c('poil2'); let g = [-1, 1].map(q => Fr(q * 34, -66, 14, P) + Fr(q * 34, -65, 6, E, '#777777', 0)).join('');
      g += F(boucle([[0, -84], [36, -72], [46, -40], [30, -8], [0, 2], [-30, -8], [-46, -40], [-36, -72]]), P) + F(boucle([[0, -30], [20, -28], [22, -10], [0, 0], [-22, -10], [-20, -28]]), P2, '#ffffff', 3.4);
      g += [[-14, -74], [4, -70], [18, -76], [-28, -62], [30, -58], [-38, -28], [38, -26]].map(([a, b]) => K.ro(a, b, 3.6, E, RIEN)).join('');
      g += k === 1 ? [-1, 1].map(q => K.ro(q * 18, -46, 10, '#ffffff', K.o(3)) + K.ro(q * 18, -43, 5.6, E, RIEN) + F(`M${q * 18 - 11} -46A11 11 0 0 1 ${q * 18 + 11} -46Z`, P, '#ffffff', 3)).join('') : [-1, 1].map(q => oeil(q * 18, -46, 10, k ? .6 : 0, k ? 0 : -.8)).join('');
      return g + D('M-15 -36C-14 -28 -16 -22 -20 -16M15 -36C14 -28 16 -22 20 -16', 4) + F('M-8 -28H8L0 -19Z', E, '#444444', 2.4) + D(k === 2 ? 'M-9 -8Q0 -15 9 -8' : 'M-10 -11Q0 -3 10 -11', 3.4); }
    /** Le standard : un guépard au casque, un combiné dans chaque main. (x, y) : le milieu du pupitre. */
    function standard(x, y) { const P = c('poil'); let g = F('M-104 160C-108 74 -66 44 0 44S108 74 104 160Z', c('rouge')) + F('M-34 46L0 96L34 46Z', c('creme'));
      g += K.g(0, 52, tete(0), 1.62) + D('M-74 -46C-78 -118 78 -118 74 -46', 9) + D('M-74 -46C-78 -118 78 -118 74 -46', 3, c('creme'), '#ffffff') + [-1, 1].map(q => Fq(q * 76 - 13, -56, 26, 44, c('menthe'), 11)).join('') + D('M-76 -12C-78 22 -56 36 -30 36', 5) + Fr(-26, 36, 8, E, '#777777', 0);
      // Deux combinés, tenus par le milieu.
      const comb = (q) => K.g(q * 122, 26, F('M-22 -66H6C22 -66 28 -52 20 -42L6 -36C0 -14 0 14 6 36L20 42C28 52 22 66 6 66H-22C-40 40 -40 -40 -22 -66Z', c('menthe'), '#dddddd') + D('M10 -62L18 -44M10 62L18 44', 3.4), .84, q * -8, q < 0 ? 1 : -1);
      g += [-1, 1].map(q => T(`M${q * 80} 142C${q * 150} 150 ${q * 168} 92 ${q * 146} 52`, 30, c('rouge'), '#cccccc')).join('') + comb(-1) + comb(1) + [-1, 1].map(q => Fv(q * 136, 28, 20, 17, P) + D(`M${q * 122} 22h${q * 14}M${q * 120} 32h${q * 14}`, 3)).join('');
      return K.g(x, y, g, .92); } },
  etapes: ['Théorème, appels 3 et 6 : on SAIT que l’angle est droit, on calcule un côté (Z, E). Réciproque, appel 1, car 25 + 144 = 169 = 13², et appel 8, car 81 + 144 = 225 = 15² (N, I). Contraposée, appel 4, car 16 + 25 = 41, pas 36, et appel 7, car 49 + 64 = 113, pas 121 (T, H).', 'Sans taxi : dans l’appel 2, rien ne dit que l’angle est droit ; dans l’appel 5, le troisième angle mesure 90°, la somme des angles suffit. Le mot est ZENITH.'] };

// LE MUSÉE IMPOSSIBLE — six objets impossibles, six nombres : √(3²), √((−3)²), √(−9), (√7)², −√16, √(−4²). Lequel vaut 3, lequel −3, lequel n'existe pas ? Il faut savoir ce qu'est une racine carrée : le nombre POSITIF dont le carré est donné.
// Le plan demandait « vrai, faux, impossible ». Une égalité comme « √(−9) = −3 » est à la fois fausse et impossible : on demande donc la valeur, et l'ambiguïté disparaît.
// Les pièges : √((−3)²) = −3 ; √(−9) = −3 ; −√16 pris pour impossible ; √(−4²), où le carré ne porte que sur le 4. Unicité : verifier() calcule chaque nombre ÉCRIT et exige une seule étiquette juste. Les 729 suites possibles ont été passées au dictionnaire : aucun autre mot.
import { IMPOSSIBLE, RAC, RIEN, calcul, crayon, pastille, seul, suite, titre, vaut } from '../outils-7-06.mjs';
const OBJETS = [['√(3²)', ['3', 'T'], ['9', 'M'], 'R'], ['√((−3)²)', ['−3', 'A'], ['3', 'E'], 'O'], ['√(−9)', ['−3', 'C'], ['3', 'S'], 'N'], ['(√7)²', ['7', 'N'], ['49', 'L'], 'V'], ['−√16', ['−4', 'I'], ['4', 'U'], 'A'], ['√(−4²)', ['−4', 'P'], ['4', 'M'], 'S']];
const bonne = ([n, a, b, l]) => seul([a, b, [IMPOSSIBLE, l]], ([v]) => (v === IMPOSSIBLE ? v : vaut(v)) === vaut(n), 'étiquettes pour ' + n)[1];
export default { nom: 'Le musée impossible', reponse: 'TENNIS', dur: 2, maths: ['définition de la racine carrée : √(a²), (√a)², et la racine d’un négatif n’existe pas'], mecanisme: 'une valeur, ou un nombre impossible', monde: 'un musée d’objets impossibles, son triangle sans fin, et un teckel gardien trop long', source: '4e, chapitre 6',
  police: 'barlow-condensed', polices: ['bungee'], C: { encre: '#231a45', mur: '#ffc145', mur2: '#f5a92b', indigo: '#3b2c85', creme: '#fff6e1', rose: '#f2688b', turq: '#2fb3a8', poil: '#b8622e', poil2: '#8f4520', blanc: '#ffffff', corr: '#c2006b' },
  NB: { mur: '#ffffff', mur2: '#ffffff', indigo: '#ffffff', creme: '#ffffff', rose: '#cccccc', turq: '#ffffff', poil: '#ffffff', poil2: '#dddddd' },
  consigne: 'Que vaut chaque nombre ? Choisis la bonne étiquette, ou « impossible » si ce nombre n’existe pas. Écris sa lettre.',
  pouce: 'Le carré d’un nombre peut-il être négatif ? Et une racine carrée ?',
  verifier: () => OBJETS.map(bonne).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'bungee', { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4.6), CL = nb ? '#111' : c('creme');
    let s = K.fond(c('mur'));
    // ── Le mur, la cimaise, le sol en damier. ──
    s += C(suite(11, i => K.p(`M${-30 + i * 106} -30h53V1330h-53Z`, c('mur2'), `${RIEN} opacity=".38"`)).join(''));
    s += K.p('M-30 1322H1090V1620H-30Z', c('indigo'), K.o(5)) + C(suite(14, i => K.p(`M${525 + (i - 7) * 78} 1326L${525 + (i - 7) * 150} 1500h${150 / 2}L${525 + (i - 7) * 78 + 39} 1326Z`, '#56449f', RIEN)).join(''));
    s += titre(K, 66, 100, 'Le musée', 86, { F: T, a: 'start', f: c('rose'), bord: E, be: 16, ombre: E, dx: 7, dy: 9 }) + titre(K, 66, 190, 'impossible', 74, { F: T, a: 'start', f: c('creme'), bord: E, be: 16, ombre: E, dx: 7, dy: 9 });
    s += K.consigne(66, 246, 500, 222, { z: 45, w: 600, lh: 1.16, v: 'center' });
    s += K.g(-20, 0, gardien());
    // ── Six vitrines : l'objet, son nombre, ses trois étiquettes. ──
    OBJETS.forEach((o, i) => { const [n, a, b, l] = o, x = 66 + (i % 2) * 471, y = 486 + Math.floor(i / 2) * 278, juste = bonne(o), et = [[a[0], a[1], 0, 114], [b[0], b[1], 120, 114], [IMPOSSIBLE, l, 240, 207]];
      s += C(K.r(x + 7, y + 9, 447, 260, '#b9741a', 12, `${RIEN} opacity=".5"`)) + Fq(x, y, 447, 260, '#ffffff', 12) + Fq(x, y, 200, 178, nb ? '#ffffff' : ['#bfe9e2', '#ffd3dd', '#d9d0f5'][(i + (i > 2 ? 1 : 0)) % 3], 12) + K.g(x + 100, y + 90, objet(i));
      s += calcul(K, x + 322, y + 98, n, 68, { w: 600, k: .86, e: .16 }).svg + pastille(K, x + 14, y + 8, i + 1, 27, { f: c('mur'), z: 40, w: 700, dy: 2 });
      s += et.map(([v, L, dx, w]) => { const X = x + dx, Y = y + 186; return K.r(X, Y, w, 74, nb ? '#ffffff' : c('creme'), 10, K.o(4)) + (v === IMPOSSIBLE ? K.t(X + 9, Y + 38, v, 36, { w: 600, a: 'start' }) : K.t(X + 32, Y + 39, v, 46, { w: 600 })) + pastille(K, X + w - 28, Y + 37, L, 22, { f: '#ffffff', z: 36, w: 700, dy: 2, e: 3 }) + (L === juste ? K.corr(K.r(X, Y, w, 74, 'none', 10, K.o(8, '', K.ROUGE))) : ''); }).join(''); });
    s += K.cases(1370, { cote: 104, jeu: 50, x: 540, z: 84, rx: 6, dessin: (x, y, k, i) => K.r(x, y, k, k, '#fff', 6, K.o(5)) + pastille(K, x - 4, y + 2, i + 1, 26, { f: c('mur'), z: 38, w: 700, dy: 2 }) });
    return s + K.pied({ z: 21, w: 500, f: CL });
    /** Six objets impossibles, centrés, dans un carré de 170. */
    function objet(i) { const A = nb ? '#ffffff' : c('turq'), B = nb ? '#dddddd' : c('rose'), G = nb ? '#aaaaaa' : c('indigo');
      if (i === 0) { const n = 8, u = 21, h = u * .866, P = (a, b) => `${(a * u + b * u / 2 - 84).toFixed(1)} ${(66 - b * h).toFixed(1)}`, tour = (a, b, k) => k === 0 ? [a, b] : tour(...(([p, q]) => [n - p - q, p])([a, b]), k - 1); return [A, B, G].map((f, k) => K.p('M' + [[1, 0], [n - 1, 0], [2, n - 3], [2, n - 4], [n - 3, 1], [0, 1]].map(([a, b]) => P(...tour(a, b, k))).join('L') + 'Z', f, K.o(4))).join(''); }
      if (i === 1) return K.g(-14, 4, K.p('M42 44C74 40 60 -18 88 -34', 'none', K.o(23)) + K.p('M40 44C74 40 60 -18 90 -36', 'none', K.o(14, '', A)) + K.p('M44 -14C118 -76 122 44 50 28', 'none', K.o(19)) + K.p('M44 -14C118 -76 122 44 50 28', 'none', K.o(10, '', B)) + F('M-46 -22C-66 10 -58 60 -30 66H34C62 60 70 10 50 -22Z', A) + F('M-46 -22Q2 -44 50 -22Q2 -6 -46 -22Z', nb ? '#ffffff' : '#7fd6cd') + Fr(2, -40, 9, B) + D('M-30 10Q-34 36 -22 52', 5, '#ffffff', '#ffffff'));
      if (i === 2) { const b = (d) => K.p(d, 'none', K.o(19)) + K.p(d, 'none', K.o(11, '', A)); return b('M-30 -66H66V30H-30Z') + b('M-62 -34L-30 -66M34 -34L66 -66M-62 62L-30 30M34 62L66 30') + b('M-62 -34H34V62H-62Z') + b('M-30 10V-52') + b('M34 -34V20'); }
      if (i === 3) return K.g(10, 8, ['M-72 -62H36V-14L10 -34H-72Z', 'M36 -62L74 -34V66L46 40V14H36Z', 'M-72 40H46L74 66H-72Z', 'M-72 -8H10L36 -14V14H-72Z'].map(d => K.p(d, nb ? '#ffffff' : '#ffe08f', RIEN)).join('') + D('M-72 -62H36L74 -34V66H-72M-72 -34H10L36 -14V-62M-72 -8H10M-72 14H36V-14M-72 40H46L74 66M46 40V14', 4.6) + [-48, 3, 53].map(y => Fv(-72, y, 9, 13.5, B, '#cccccc', 4.2)).join(''), .9);
      if (i === 4) return F('M-58 -40V44C-58 78 58 78 58 44V-40Z', B, '#ffffff') + K.dans('mug', '<path d="M-58 -40V44C-58 78 58 78 58 44V-40Z"/>', K.p('M64 -18C-8 -22 -8 44 64 40', 'none', K.o(24)) + K.p('M64 -18C-8 -22 -8 44 64 40', 'none', K.o(15, '', nb ? '#ffffff' : '#ffb7c8'))) + D('M58 -40V44C58 78 -58 78 -58 44', 4.6) + Fv(0, -40, 58, 20, nb ? '#cccccc' : '#7a4a2a') + D('M-26 -66q-10 -8 0 -16M2 -68q-10 -8 0 -16M30 -66q-10 -8 0 -16', 4);
      return [-1, 1].map(k => K.g(k * 50, 34, K.r(-29, -29, 58, 58, '#ffffff', 5, K.o(9)) + D('M-24 -24L24 24M24 -24L-24 24M0 -26V26M-26 0H26', 2.6) + Fr(0, 0, 6, B), 1, k > 0 ? 20 : 0)).join('') + Tb('M-50 34L-22 -26H34L0 34H-50M0 34L-28 -40M34 -26L50 34M34 -26L28 -46', 6.5, A, '#ffffff', 3) + D('M-42 -42H-14M14 -50Q30 -52 44 -40', 8); }
    /** Le gardien : un teckel si long qu'il passe devant un montant du cadre et derrière l'autre. */
    function gardien() { let g = ''; const P = c('poil'), P2 = c('poil2'), CA = nb ? '#ffffff' : c('turq'), x0 = 684, x1 = 962, y0 = 62, y1 = 418;
      const bande = (d, f) => K.p(d, f, K.o(4.6));
      // Le cadre, en trompe-l'œil.
      g = bande(`M${x0} ${y0}H${x1 + 26}V${y1}H${x0}Z M${x0 + 52} ${y0 + 52}V${y1 - 52}H${x1 - 26}V${y0 + 52}Z`, CA) + D(`M${x0 + 26} ${y0 + 26}H${x1}V${y1 - 26}H${x0 + 26}Z`, 4.6) + C(K.p(`M${x0 + 26} ${y0 + 26}H${x1}V${y1 - 26}H${x0 + 26}ZM${x0 + 52} ${y0 + 52}V${y1 - 52}H${x1 - 26}V${y0 + 52}Z`, '#1f8a81', `fill-rule="evenodd" ${K.o(4.6)}`)) + D(`M${x0} ${y0}L${x0 + 52} ${y0 + 52}M${x1 + 26} ${y1}L${x1 - 26} ${y1 - 52}`, 4.6);
      g += K.g((x0 + x1 + 26) / 2 + 24, 168, K.ro(0, 0, 54, nb ? '#ffffff' : c('creme'), K.o(4.6)) + K.t(0, 1, K.n, 58, { F: T }));
      g += suite(3, i => K.g(x0 + 88, 134 + i * 34, K.p('M0 -14L14 10H-14Z', i < K.dur ? (nb ? '#111' : c('rose')) : '#ffffff', K.o(3.4)))).join('');
      // Le teckel : la moitié arrière derrière le montant de droite, l'avant devant celui de gauche.
      const arriere = Tb('M1020 322C1042 306 1046 278 1032 258', 11, P, '#ffffff', 4.4) + [986, 1018, 700, 736].map(x => F(`M${x - 13} 360H${x + 13}V414H${x - 20}Q${x - 22} 402 ${x - 13} 400Z`, P2, '#dddddd')).join('') + F('M664 306C700 292 760 306 820 306H1000C1030 306 1040 330 1036 372H700C660 372 648 330 664 306Z', P);
      const montant = K.p(`M${x1 - 26} ${y0 + 52}H${x1 + 26}V${y1}L${x1 - 26} ${y1 - 52}Z`, CA, RIEN) + C(K.p(`M${x1 - 26} ${y0 + 52}H${x1}V${y1 - 26}L${x1 - 26} ${y1 - 52}Z`, '#1f8a81', RIEN)) + D(`M${x1 - 26} ${y0 + 52}V${y1 - 52}M${x1} ${y0 + 26}V${y1 - 26}M${x1 + 26} ${y0}V${y1}M${x1 + 26} ${y1}L${x1 - 26} ${y1 - 52}`, 4.6);
      g += arriere + montant;
      g += F('M646 236C670 206 730 214 736 262C738 300 716 326 690 326C668 326 660 310 646 306C620 304 584 306 574 292C570 276 584 270 606 266C626 262 636 250 646 236Z', P, '#ffffff', 5) + Fv(580, 280, 11, 9, E, '#111111', 3) + D('M588 300Q616 304 636 296', 4) + oeil(660, 252, 9, -.6, .2) + F('M694 232C736 226 752 282 730 326C716 340 696 326 694 300C692 274 684 252 694 232Z', P2, '#dddddd');
      g += F('M650 232C652 196 716 184 730 224L728 236Q690 216 650 232Z', nb ? '#ffffff' : c('indigo'), '#ffffff') + F('M622 238Q640 222 662 226L660 236Q640 236 622 238Z', E, '#111111', 3) + Fr(684, 212, 7, c('mur'), '#ffffff', 3);
      return g; } },
  etapes: [`La racine carrée d’un nombre positif <i>a</i> est le nombre positif dont le carré est <i>a</i>. 1 : 3² = 9 et ${RAC(9)} = 3 (T). 2 : (−3)² = 9 aussi, donc 3 encore, jamais −3 (E). 3 : aucun carré n’est négatif, impossible (N). 4 : par définition, 7 (N). 5 : ${RAC(16)} = 4, son opposé est −4 (I). 6 : −4² = −16, le carré ne porte que sur 4 : impossible (S).`, 'Le mot est TENNIS.'] };

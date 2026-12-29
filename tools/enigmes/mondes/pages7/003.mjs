// LE FILM À L'ENVERS — il fait 0° maintenant. Film A : la température baisse de 3° par heure ; film B : elle monte de 2° par heure. On remonte ou on déroule le film : (−3) × (−4), c'est « baisser de 3° par heure » et « il y a 4 heures », donc +12.
// Le sens de la règle des signes. Pièges : croire que « baisser » donne toujours un négatif (−12 au lieu de 12) ; oublier que le passé d'une température qui monte est plus froid.
// Unicité : verifier() déroule chaque film heure par heure à partir de 0, contrôle avec le produit des deux relatifs, et lit la lettre de cette graduation. Les opposés portent les leurres : les 64 mélanges ne donnent aucun autre mot.
import { RIEN, casesA, crayon, etoile, exige, nb as ecris, suite, vers } from '../outils-7-01.mjs';
const FILMS = [['A', -3, [-4, -2, 0, 3]], ['B', 2, [-5, -2, 0, 4]]], IMAGES = FILMS.flatMap(([, v, H]) => H.filter(h => h).map(h => ({ v, h })));
const GRADUATIONS = { 12: 'E', 10: 'N', 9: 'R', 8: 'E', 6: 'C', 4: 'T', '-4': 'S', '-6': 'I', '-8': 'O', '-9': 'L', '-10': 'U', '-12': 'A' };
const derouler = ({ v, h }) => { let t = 0; for (let k = 0; k < Math.abs(h); k++) t += h > 0 ? v : -v; return t; };
export default { nom: 'Le film à l’envers', reponse: 'ECLUSE', dur: 1, maths: ['donner un sens au produit de deux relatifs'], mecanisme: 'remonter ou dérouler le temps', monde: 'une cabine de projection, un manchot emmêlé dans sa pellicule', source: '4e, chapitre 1',
  police: 'dm-sans', polices: ['shrikhand'], C: { encre: '#1a1230', nuit: '#2b2050', violet: '#5a4596', ambre: '#ffca5c', creme: '#fff6df', rouge: '#ea5145', bleu: '#8fd0dd', corr: '#c2185b' },
  NB: { nuit: '#ffffff', violet: '#eeeeee', ambre: '#ffffff', creme: '#ffffff', rouge: '#cccccc', bleu: '#ffffff' },
  consigne: 'Il fait 0 °C maintenant. Calcule la température de chaque image et écris sa lettre.',
  pouce: 'Si la température baisse, faisait-il plus chaud ou plus froid il y a 4 heures ?',
  verifier: () => IMAGES.map(I => { const t = derouler(I); exige(t === I.v * I.h, 'le film et le produit'); exige(GRADUATIONS[t] && GRADUATIONS[-t], 'l’opposé doit être un leurre'); return GRADUATIONS[t]; }).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, S = 'shrikhand', { F, Fr, Fq, C, D } = crayon(K, 4.5), CL = nb ? '#111' : c('creme'), AM = nb ? '#111' : c('ambre');
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#1f1740'], [.6, '#2f2358'], [1, '#3b2c6b']]));
    // ── Le faisceau, puis l'écran et son thermomètre. ──
    s += nb ? K.p('M452 584L598 412M452 610L598 700', 'none', K.o(3, 'stroke-dasharray="4 14"', '#999')) : K.p('M452 584L600 410V702L452 610Z', K.degrade('faisceau', [[0, '#ffe7a6', .95], [.3, '#ffe7a6', .3], [1, '#ffe7a6', .1]], 0), RIEN);
    s += Fq(596, 34, 400, 674, c('creme'), 12) + thermometre(K, 796, 346, 23.3);
    // ── Le titre, la consigne. ──
    s += K.t(69, 104, 'Le film', 88, { F: S, a: 'start', f: AM }) + K.t(69, 194, 'à l’envers', 88, { F: S, a: 'start', f: AM });
    s += Fr(430, 100, 32, c('rouge'), '#ffffff') + K.t(430, 103, K.n, 38, { w: 800, f: nb ? '#111' : '#fff' }) + K.points(486, 100, { pas: 40, signe: (x, y, p) => bobine(K, x, y, p) });
    s += K.consigne(66, 252, 490, 218, { z: 42, w: 500, lh: 1.18, v: 'top', f: CL });
    s += K.g(324, 712, projecteur(K), .82) + K.g(138, 712, manchot(K), .92);
    // ── Les deux films. ──
    let n = 0; const TROUS = [];
    s += FILMS.map(([nom, v, H], k) => { const y = 722 + k * 246; let q = pellicule(K, -40, y, 1130, 232) + K.t(525, y + 48, `Film ${nom} : la température ${v < 0 ? 'baisse' : 'monte'} de ${Math.abs(v)} °C par heure.`, 37, { w: 700, f: nb ? '#111' : c('ambre') });
      H.forEach((h, i) => { const x = 66 + i * 232, w = 222; q += Fq(x, y + 78, w, 122, h ? c('creme') : c('bleu'), 10); if (!h) q += K.t(x + w / 2, y + 107, 'maintenant', 36, { w: 700, ls: -1 }) + K.t(x + w / 2, y + 163, '0 °C', 54, { w: 800 });
        else { n++; TROUS.push([x + 78, y + 128, h * v]); q += K.t(x + w / 2, y + 104, h < 0 ? `il y a ${-h} h` : `dans ${h} h`, 38, { w: 700 }) + Fr(x + 40, y + 160, 23, c('rouge'), '#ffffff', 3.4) + K.t(x + 40, y + 162, n, 36, { w: 800, f: nb ? '#111' : '#fff' }) + K.r(x + 68, y + 128, 142, 64, '#ffffff', 8, K.o(3.6)) + K.t(x + 182, y + 162, '°C', 36, { w: 600 }) + K.corr(K.t(x + 115, y + 162, ecris(h * v), 50, { w: 800, f: K.ROUGE })); } });
      return q; }).join('');
    // ── Les cases : six bouts de pellicule. ──
    const L = suite(6, i => [98 + i * 148, 1306]);
    s += L.map(([x, y], i) => Fr(x + 57, y - 40, 24, c('rouge'), '#ffffff', 3.4) + K.t(x + 57, y - 38, i + 1, 38, { w: 800, f: nb ? '#111' : '#fff' })).join('') + casesA(K, L, { cote: 114, z: 88, dessin: (x, y, k) => K.r(x - 8, y - 8, k + 16, k + 56, nb ? '#fff' : '#150e28', 10, K.o(4, '', nb ? '#111' : '#5a4596'))  + suite(5, j => K.r(x + 2 + j * 23.5, y + k + 16, 15, 20, nb ? '#fff' : c('creme'), 4, K.o(nb ? 2.6 : 0.1))).join('') + K.r(x, y, k, k, '#fff', 6, K.o(3.6)) });
    return s + K.pied({ z: 21, w: 500, f: CL }); },
  etapes: ['Baisser, c’est −3 °C par heure ; remonter le film de 4 h, c’est −4. On multiplie.', 'Film A : (−3) × (−4) = 12 (E) ; (−3) × (−2) = 6 (C) ; (−3) × 3 = −9 (L).', 'Film B : 2 × (−5) = −10 (U) ; 2 × (−2) = −4 (S) ; 2 × 4 = 8 (E).', 'S’il fait de plus en plus froid, c’est qu’il faisait plus chaud avant : moins par moins donne plus. Dernière image : une ECLUSE.'] };
/** Une petite bobine : la difficulté. */
function bobine(K, x, y, p) { const nb = K.nb, f = nb ? '#111' : K.c('ambre'); return K.ro(x, y, 17, p ? (nb ? '#555' : f) : 'none', K.o(3, '', f)) + suite(3, i => { const [u, v] = vers([x, y], -90 + i * 120, 9); return K.ro(u, v, 3.6, p ? (nb ? '#fff' : '#2b2050') : 'none', K.o(p ? .1 : 2, '', f)); }).join(''); }
/** Un ruban de pellicule et ses perforations. */
function pellicule(K, x, y, w, h) { const nb = K.nb; return K.r(x, y, w, h, nb ? '#fff' : '#150e28', 0, K.o(4, '', nb ? '#111' : '#5a4596')) + suite(Math.floor(w / 40), i => [y + 6, y + h - 24].map(Y => K.r(x + 14 + i * 40, Y, 20, 16, nb ? '#fff' : '#fff6df', 4, K.o(nb ? 2.4 : .1))).join('')).join(''); }
/** Le thermomètre de l'écran : une graduation tous les degrés, l'alcool arrêté à 0 ; six nombres à droite, six à gauche. */
function thermometre(K, x, y0, u) { const nb = K.nb, Y = (t) => y0 - t * u, A = nb ? '#777' : '#ea5145';
  let s = K.p(`M${x - 17} ${Y(12.4)}a17 17 0 0 1 34 0V${Y(-12.3)}a30 30 0 1 1 -34 0Z`, '#ffffff', K.o(4)) + K.p(`M${x - 8} ${Y(0)}h16V${Y(-12.5)}a21 21 0 1 1 -16 0Z`, A, RIEN) + suite(25, i => { const t = 12 - i, g = GRADUATIONS[t] || !t; return g ? '' : K.p(`M${x + 17} ${Y(t)}h10M${x - 17} ${Y(t)}h-10`, 'none', K.o(2.4, '', '#777')); }).join('');
  s += Object.entries(GRADUATIONS).map(([t, l]) => { t = +t; const g = [9, 6, 4].includes(Math.abs(t)) ? -1 : 1, X = x + g * 164, bon = IMAGES.some(I => derouler(I) === t); return K.p(`M${x + g * 17} ${Y(t)}h${g * 26}`, 'none', K.o(4.5)) + K.t(x + g * 88, Y(t) + 2, ecris(t), 38, { w: 700 }) + K.ro(X, Y(t), 22, nb ? '#fff' : '#ffca5c', K.o(3)) + K.t(X, Y(t) + 2, l, 36, { w: 800, halo: nb ? '#fff' : '#ffca5c', he: 1 }) + (bon ? K.corr(K.ro(X, Y(t), 24, 'none', K.o(7, '', K.ROUGE))) : ''); }).join('');
  return s + K.p(`M${x - 46} ${Y(0)}H${x + 46}`, 'none', K.o(5)) + K.t(x + 88, Y(0) + 2, '0', 44, { w: 800 }); }
/** Le projecteur : deux bobines, une lanterne, l'objectif vers la droite ; son pied en (0, 0). */
function projecteur(K) { const nb = K.nb, c = K.c, { F, Fr, Fq, D, C } = crayon(K, 4.5), G = nb ? '#ffffff' : '#8b79c9', G2 = nb ? '#dddddd' : '#5a4596';
  const roue = (x, y, r, f) => Fr(x, y, r, f, '#ffffff') + suite(5, i => { const [u, v] = vers([x, y], i * 72 - 90, r * .56); return Fr(u, v, r * .24, nb ? '#fff' : '#1f1740', '#dddddd', 3); }).join('') + Fr(x, y, r * .15, nb ? '#fff' : '#ffca5c', '#ffffff', 3);
  return D('M-20 -90L-52 0M60 -90L92 0M20 -90V-6', 13, nb ? '#111' : '#1a1230') + D('M-20 -90L-52 0M60 -90L92 0M20 -90V-6', 5, '#8b79c9', '#ffffff')
    + roue(-44, -226, 54, c('rouge')) + roue(66, -232, 46, c('ambre')) + Fq(-66, -182, 160, 98, G, 14) + Fq(94, -160, 34, 54, G2, 4, '#dddddd') + F('M128 -168L158 -178V-88L128 -98Z', G2, '#dddddd') + Fq(-40, -162, 62, 46, nb ? '#fff' : '#ffca5c', 6) + D('M-28 -150h38M-28 -139h38M-28 -128h38', 3.4) + Fr(58, -134, 20, nb ? '#fff' : '#fff6df') + D('M58 -134L68 -146', 4); }
/** Le manchot projectionniste, une pellicule autour du cou. Ses pattes en (0, 0), haut de 236. */
function manchot(K) { const nb = K.nb, c = K.c, { F, Fr, Fv, Fq, D } = crayon(K, 4.5), M = nb ? '#777777' : '#3f5f8f';
  let s = [-1, 1].map(g => F(`M${g * 30 - 30} 2q2 -22 30 -22t30 22Z`, '#ffb03a')).join('') + F('M-68 -60C-104 -90 -98 -34 -116 -22C-90 -10 -66 -24 -56 -40Z', M, '#cccccc') + F('M66 -110C96 -130 112 -156 126 -152C128 -126 104 -84 72 -70Z', M, '#cccccc');
  s += F('M-72 -80C-78 -190 -52 -232 0 -232S78 -190 72 -80C72 -20 44 -10 0 -10S-72 -20 -72 -80Z', M, '#cccccc') + F('M-50 -74C-52 -140 -34 -150 0 -150S52 -140 50 -74C50 -30 30 -22 0 -22S-50 -30 -50 -74Z', c('creme'));
  s += F('M-52 -176C-52 -206 -28 -212 0 -196C28 -212 52 -206 52 -176C52 -148 30 -140 0 -140S-52 -148 -52 -176Z', c('creme')) + [-1, 1].map(g => K.ro(g * 24, -178, 9, K.encre, RIEN) + K.ro(g * 24 + 3, -181, 3, '#fff', RIEN)).join('') + F('M-14 -168Q0 -178 14 -168L0 -148Z', '#ffb03a');
  // La casquette à l'envers, la pellicule en écharpe.
  s += F('M-62 -200C-62 -252 62 -252 62 -200Q0 -218 -62 -200Z', c('rouge'), '#ffffff') + F('M58 -206C84 -210 100 -200 102 -190Q80 -186 62 -194Z', c('rouge'), '#dddddd') + Fr(0, -240, 6, c('rouge'), '#ffffff', 3.4);
  const bande = (d) => K.p(d, 'none', K.o(34, '', nb ? '#111' : '#150e28')) + (nb ? K.p(d, 'none', K.o(27, '', '#fff')) : '') + K.p(d, 'none', K.o(7, 'stroke-dasharray="1 14"', nb ? '#111' : '#fff6df'));
  return s + bande('M-62 -128Q0 -104 60 -130') + bande('M34 -116C46 -84 24 -60 44 -26'); }

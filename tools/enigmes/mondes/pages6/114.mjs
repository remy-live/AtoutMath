// LES TIMBRES DE L'EMPEREUR — un timbre est un carré de 1 cm de côté ; la planche de 1 dm² dessinée en porte 10 rangées de 10. On en déduit combien il en faut pour six autres planches, et l'on cherche ce nombre dans l'album.
// Les pièges, un timbre pour chacun : 1 dm² = 10 cm² (30, 25, 5, 20) ; 1 m² = 100 ou 1 000 cm². Deux planches demandent le même nombre, 300 : l'une est donnée par son aire, l'autre par ses côtés.
// Unicité : verifier() lit ce qui est ÉCRIT sur les enveloppes, convertit tout en cm² et cherche le timbre ; les erreurs d'élève ne donnent aucun autre mot (cherché au dictionnaire).
import { RIEN, casesEn, cote, crayon, dentele, distincts, enCm2, enseigne, exige, nb as ecrire, seul, suite } from '../outils-6-12.mjs';
const PLANCHES = [['3 dm²'], ['1 m²'], ['30 cm', 'sur 10 cm'], ['0,5 dm²'], ['2,5 dm²'], ['2 dm', 'sur 1 dm']];
const ALBUM = [[250, 'E'], [30, 'P'], [10000, 'A'], [5, 'N'], [200, 'T'], [1000, 'L'], [25, 'I'], [300, 'C'], [50, 'H'], [500, 'G'], [20, 'D'], [100, 'O']];
const lis = (t) => { const m = t.replace('sur ', '').match(/^(\d+(?:,\d+)?) (cm|dm|m)(²?)$/); exige(m, 'planche mal écrite : ' + t); return [+m[1].replace(',', '.'), m[2], m[3]]; };
const LONG = { cm: 1, dm: 10, m: 100 }, timbres = (p) => { const L = p.map(lis); return L.length === 1 ? (exige(L[0][2], 'une aire'), enCm2(L[0][0], L[0][1])) : L.reduce((s, [v, u, c]) => (exige(!c, 'un côté'), s * v * LONG[u]), 1); };
export default { nom: 'Les timbres de l’empereur', reponse: 'CACHET', dur: 2, maths: ['unités d’aire : 1 dm² = 100 cm², 1 m² = 10 000 cm²'], mecanisme: 'compter les timbres d’une planche', monde: 'un bureau de poste impérial rouge et or, un manchot empereur à son guichet', source: '6e, chapitre 12',
  police: 'jost', polices: ['abril-fatface'], C: { encre: '#2b1420', rouge: '#b4232f', or: '#f0bc52', ivoire: '#fff5df', bleu: '#3d5f95', bois: '#7a3320', corr: '#c8005a' }, NB: { rouge: '#ffffff', or: '#ffffff', ivoire: '#ffffff', bleu: '#dddddd', bois: '#ffffff' },
  consigne: 'Combien faut-il de timbres pour couvrir chaque planche ? Écris la lettre du timbre qui porte ce nombre.',
  pouce: 'Compte les timbres dessinés sur la planche de 1 dm² : combien de rangées de combien ?',
  verifier: () => { distincts(ALBUM.map(a => a[0]), 'timbres'); exige(timbres(['1 dm²']) === 100, 'la planche dessinée'); return PLANCHES.map(p => seul(ALBUM, a => a[0] === timbres(p), 'timbre')[1]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, P = crayon(K, 4), T = 'abril-fatface';
    // ── Le mur : une tenture rouge à petites couronnes. ──
    const cour = (x, y, k, f) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-16 12L-20 -10L-9 0L0 -16L9 0L20 -10L16 12Z" fill="${f}"/>`;
    let s = K.fond(nb ? '#fff' : c('rouge')) + P.S(K.fond(K.motif('tenture', 88, 88, cour(22, 24, .8, '#c63a42') + cour(66, 68, .8, '#c63a42')))) + K.grain(.05, '#2b1420');
    // ── Le guichet de l'empereur, à droite. ──
    s += K.p('M696 446V200C696 90 760 34 840 34S984 90 984 200V446Z', nb ? '#fff' : c('or'), K.o(4.6)) + K.p('M720 446V204C720 108 774 58 840 58S960 108 960 204V446Z', nb ? '#fff' : '#5c1220', K.o(4.4));
    s += K.dans('guichet', '<path d="M722 440V204C722 110 776 60 840 60S958 110 958 204V440Z"/>', P.S(K.ro(840, 220, 170, K.degrade('halo', [[0, '#f0bc52', .55], [1, '#f0bc52', 0]], 'rond'), RIEN)) + K.g(840, 318, empereur(K, P), .97));
    s += P.F('M676 412H1004V446H676Z', c('bois'), '#ffffff', 4.6);
    // ── Le titre et la consigne. ──
    s += enseigne(K, 66, 107, 'Les timbres', 96, { F: T, a: 'start', f: c('or'), bord: '#2b1420', be: 13, ombre: '#2b1420', nb: '#111' }) + enseigne(K, 66, 196, 'de l’empereur', 80, { F: T, a: 'start', f: c('ivoire'), bord: '#2b1420', be: 13, ombre: '#2b1420', nb: '#111' });
    s += K.consigne(66, 244, 610, 206, { z: 42, w: 600, lh: 1.17, v: 'center', ls: -.6, f: nb ? '#111' : '#fff5df' });
    // ── La planche de 1 dm² : dix rangées de dix timbres. ──
    const u = 30, x0 = 122, y0 = 536; s += P.S(K.r(56, 466, 380, 436, '#2b1420', 12, `${RIEN} opacity=".35"`)) + K.r(50, 460, 380, 436, nb ? '#fff' : c('ivoire'), 12, K.o(4.4));
    s += K.r(x0, y0, 10 * u, 10 * u, nb ? '#fff' : '#ffffff', 0, K.o(4.6)) + P.S(suite(100, i => cour(x0 + (i % 10 + .5) * u, y0 + (((i / 10) | 0) + .5) * u, .48, '#e9a7a4')).join('')) + K.p(suite(9, i => `M${x0 + (i + 1) * u} ${y0}v${10 * u}M${x0} ${y0 + (i + 1) * u}h${10 * u}`).join(''), 'none', K.o(3, 'stroke-dasharray="1 5.400"', nb ? '#555' : '#8c4a52'));
    s += cote(K, [x0, y0], [x0 + 10 * u, y0], '1 dm', { d: -34, z: 40, w: 700, rappel: false }) + cote(K, [x0, y0], [x0, y0 + 10 * u], '', { d: 26, rappel: false }) + K.g(x0 - 26, y0 + 5 * u, K.r(-50, -20, 100, 40, nb ? '#fff' : c('ivoire'), 0, RIEN) + K.t(0, 2, '1 dm', 40, { w: 700 }), 1, -90);
    s += K.r(x0 + 9 * u, y0 + 9 * u, u, u, nb ? '#ddd' : c('or'), 0, K.o(4)) + K.t(x0 + 3.5 * u, y0 + 10 * u + 33, '1 timbre : 1 cm²', 37, { w: 600 }) + K.p(`M${x0 + 8.4 * u} ${y0 + 10 * u + 35}H${x0 + 9.5 * u}V${y0 + 10 * u + 10}m-9 11l9 -12l9 12`, 'none', K.o(4));
    // ── L'album : douze timbres dentelés. ──
    s += ALBUM.map(([n, l], i) => { const w = 128, h = 134, x = 448 + (i % 4) * 135.6, y = 460 + ((i / 4) | 0) * 150, bon = PLANCHES.some(p => timbres(p) === n); return P.S(K.g(5, 6, K.p(dentele(x, y, w, h), '#2b1420', `${RIEN} opacity=".4"`))) + K.p(dentele(x, y, w, h), nb ? '#fff' : c('ivoire'), K.o(3.4)) + P.S(K.r(x + 11, y + 11, w - 22, h - 22, '#ffe4b0', 3, RIEN)) + K.t(x + w / 2, y + 36, ecrire(n), 36.5, { w: 600, ls: -.8 }) + K.t(x + w / 2, y + 91, l, 58, { F: T }) + K.corr(bon ? K.ro(x + w / 2, y + 88, 36, 'none', K.o(8, '', K.ROUGE)) : ''); }).join('');
    // ── Six enveloppes : la planche demandée, le sceau numéroté, et la place du timbre. ──
    const LX = (i) => 66 + (i % 3) * 312, LY = (i) => 932 + ((i / 3) | 0) * 262;
    s += P.A('M-40 1200H1090V1640H-40Z', '#7a3320', '#ffffff') + K.p('M-40 1200H1090', 'none', K.o(4.6)) + P.S(K.p('M-40 1470Q300 1462 560 1474T1090 1468M-40 1232Q240 1226 520 1234T1090 1230', 'none', K.o(4, 'opacity=".45"', '#4e1c14')));
    s += PLANCHES.map((p, i) => { const x = LX(i), y = LY(i); return P.S(K.r(x + 6, y + 8, 294, 238, '#2b1420', 10, `${RIEN} opacity=".4"`)) + K.r(x, y, 294, 238, nb ? '#fff' : c('ivoire'), 10, K.o(4.4)) + P.S(K.r(x + 10, y + 10, 274, 218, 'none', 5, K.o(3, '', '#e0a94a'))) + sceau(K, P, x + 58, y + 62, i + 1) + K.t(x + 19, y + 152, 'planche de', 37, { w: 500, a: 'start' }) + K.t(x + 19, y + 199, p.join(' '), p.length === 1 ? 48 : 36.5, { w: 700, a: 'start', ls: p.length === 1 ? 0 : -1.6 }) + K.corr(K.t(x + 278, y + (p.length === 1 ? 200 : 153), ecrire(timbres(p)), 36, { w: 700, a: 'end', f: K.ROUGE })); }).join('');
    s += K.points(794, 430, { pas: 46, signe: (x, y, p) => `<g transform="translate(${x} ${y}) scale(.9)"><path d="M-16 12L-20 -10L-9 0L0 -16L9 0L20 -10L16 12Z" fill="${p ? nb ? '#111' : '#f0bc52' : nb ? '#fff' : '#7d1420'}" ${K.o(3.2, '', nb ? '#111' : '#fff5df')}/></g>` });
    return s + casesEn(K, PLANCHES.map((p, i) => [LX(i) + 166, LY(i) + 16]), 112, (x, y, k) => K.p(dentele(x, y, k, k, 4.6), '#ffffff', K.o(3.8)), { z: 82 }) + K.pied({ z: 20, w: 500, f: nb ? '#111' : '#fff5df' }); },
  etapes: ['1 dm = 10 cm : la planche de 1 dm² porte 10 rangées de 10 timbres, donc 1 dm² = 100 cm². Et 1 m² = 100 dm² = 10 000 cm².', '1 : 3 × 100 = 300, C. 2 : 10 000, A. 3 : 30 × 10 = 300, C. 4 : 0,5 × 100 = 50, H. 5 : 2,5 × 100 = 250, E. 6 : 20 × 10 = 200, T.', 'Compter 10 timbres par dm², c’est oublier neuf rangées sur dix. L’empereur n’a plus qu’à poser son CACHET.'] };
/** Un sceau de cire et son numéro. */
function sceau(K, P, x, y, n) { const nb = K.nb; return K.g(x, y, P.F('M0 -40C16 -44 24 -34 34 -26C44 -14 38 -4 42 8C42 24 28 28 20 36C8 46 -8 40 -20 36C-34 32 -38 20 -42 8C-42 -8 -40 -16 -30 -26C-22 -38 -12 -36 0 -40Z', '#c8313c', '#ffffff', 4) + K.ro(0, 0, 27, nb ? '#fff' : '#a81f2c', K.o(2.6)) + K.t(0, 2, n, 42, { w: 700, f: nb ? '#111' : '#fff5df' })); }
/** Le manchot empereur : le masque blanc, la couronne, le manteau d'hermine, son grand tampon. (0, 0) : la poitrine. */
function empereur(K, P) { const nb = K.nb, E = K.encre, B = '#3d5f95', o = 4.2; let s = '';
  s += P.F('M-106 140C-116 40 -92 -28 -44 -56H44C92 -28 116 40 106 140Z', '#c8313c', '#ffffff', o) + P.F('M-70 140C-76 60 -60 -20 0 -30S76 60 70 140Z', '#ffffff', '#ffffff', o);
  s += P.F('M0 -196C46 -196 72 -164 70 -118C68 -72 40 -50 0 -50S-68 -72 -70 -118C-72 -164 -46 -196 0 -196Z', B, '#dddddd', o) + P.F('M0 -146C16 -168 58 -160 56 -118C54 -78 28 -62 0 -62S-54 -78 -56 -118C-58 -160 -16 -168 0 -146Z', '#ffffff', '#ffffff', 3.6);
  s += P.S([-50, 50].map(x => K.ov(x, -92, 9, 20, '#ffb93d', `${RIEN} transform="rotate(${x > 0 ? 24 : -24} ${x} -92)"`)).join('')) + [-26, 26].map(x => P.oeil(x, -122, 11, -.4, .8)).join('') + P.F('M-16 -106Q0 -116 16 -106L2 -80Z', '#ff9d3c', '#ffffff', 3.6) + K.p('M-40 -142q12 -8 22 -2M40 -142q-12 -8 -22 -2', 'none', K.o(3.6));
  // La couronne, le col d'hermine, la médaille au numéro.
  s += P.F('M-46 -176L-58 -232L-28 -206L0 -246L28 -206L58 -232L46 -176Q0 -192 -46 -176Z', '#f0bc52', '#ffffff', o) + [[-58, -234], [0, -248], [58, -234]].map(([x, y]) => P.Fr(x, y, 8, '#ffffff', '#ffffff', 3.4)).join('') + P.S([[-22, -196], [0, -202], [22, -196]].map(([x, y]) => K.ro(x, y, 5, '#c8313c', RIEN)).join(''));
  s += P.F('M-62 -62C-30 -40 30 -40 62 -62C78 -50 82 -30 74 -18C40 6 -40 6 -74 -18C-82 -30 -78 -50 -62 -62Z', '#ffffff', '#ffffff', o) + [[-50, -36], [-24, -22], [2, -18], [28, -22], [52, -36], [-36, -48], [38, -48]].map(([x, y]) => K.p(`M${x} ${y}l-3 9M${x} ${y}l3 9`, 'none', K.o(3))).join('');
  s += K.p('M-34 -8L0 34L34 -8', 'none', K.o(9)) + K.p('M-34 -8L0 34L34 -8', 'none', K.o(3.4, '', nb ? '#fff' : '#f0bc52')) + K.ro(0, 54, 40, nb ? '#fff' : '#f0bc52', K.o(4.2)) + K.ro(0, 54, 32, '#ffffff', K.o(2.4)) + K.t(0, 56, K.n, 38, { w: 700 });
  // Le tampon, dans l'aileron droit.
  s += P.F('M70 46h18v26h22v20h-62v-20h22Z', '#f0bc52', '#ffffff', o) + P.Fr(79, 36, 16, '#f0bc52', '#ffffff', o) + P.F('M50 -10C92 -10 108 26 92 54C82 52 72 44 66 34C58 30 52 26 46 20Z', B, '#dddddd', o) + P.F('M-52 -8C-92 10 -104 50 -92 86C-74 76 -54 50 -48 24Z', B, '#dddddd', o);
  return s; }

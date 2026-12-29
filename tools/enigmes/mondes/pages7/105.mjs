// LE PRIX D'AVANT — cinq pendules de brocante sans aiguilles : le cadran dit la remise et le prix d'aujourd'hui. On remonte au prix d'avant, on l'écrit dans le tiroir, on le cherche dans le carnet.
// La pendule 1 est faite : elle montre ce qu'on attend. Le piège du chapitre : ajouter 20 % à 40 € (48 €), ou 25 € à 60 € (85 €). Ces faux prix sont dans le carnet, avec d'autres lettres ; aucun prix affiché sur un cadran n'y est, donc recopier ne mène nulle part.
// Unicité : verifier() remonte chaque remise ÉCRITE en fractions exactes, refait la baisse pour contrôler, et exige une seule ligne du carnet. Toutes les suites faites avec ces erreurs, au dictionnaire : SILEX est le seul mot.
import { RIEN, avant, boite, crayon, dit, exige, nb as nombre, pastille, seul, signes, suite, taux, titre, tour } from '../outils-7-11.mjs';
const PENDULES = [['−50 %', 35], ['−20 %', 40], ['−25 %', 60], ['−10 %', 18], ['−20 %', 24]];
const CARNET = [[19.8, 'N'], [20, 'E'], [28.8, 'U'], [30, 'X'], [48, 'V'], [50, 'I'], [70, 'S'], [75, 'B'], [80, 'L'], [85, 'G']], prix = (v) => (v % 1 ? nombre(v) + '0' : nombre(v)) + '\u00a0€';
const ligne = ([e, p]) => { exige(taux(e) < 0 && CARNET.every(([v], i) => !i || v > CARNET[i - 1][0]), 'des remises, et un carnet en ordre'); exige(PENDULES.every(([, q]) => CARNET.every(([v]) => v !== q)), 'un prix affiché est dans le carnet'); return seul(CARNET, ([v]) => v === avant(p, e), `prix d'avant de ${p} €`); };
export default { nom: 'Le prix d’avant', reponse: 'SILEX', dur: 2, maths: ['retrouver la valeur de départ avant une diminution en pourcentage'], mecanisme: 'des pendules qui remontent les prix', monde: 'une brocante de pendules arrêtées, une tortue antiquaire qui n’est jamais pressée', source: '4e, chapitre 11',
  police: 'nunito', polices: ['chango', 'caveat'], C: { encre: '#2b1d1a', mur: '#8a9a5b', mur2: '#7c8c4f', creme: '#fff7e3', bois: '#b5653a', bois2: '#7d3f24', rouge: '#d8432f', eau: '#4db6ac', or: '#f4b942', nuit: '#33446b', rose: '#f2a9a0', corr: '#c4123f' },
  NB: { mur: '#ffffff', mur2: '#ffffff', creme: '#ffffff', bois: '#e8e8e8', bois2: '#bdbdbd', rouge: '#dddddd', eau: '#ffffff', or: '#ffffff', nuit: '#cccccc', rose: '#ffffff' },
  consigne: 'Voici les prix après la remise. Écris le prix d’avant dans le tiroir. Trouve sa lettre dans le carnet, écris-la en bas. La pendule 1 est faite.',
  pouce: 'Après −20 %, on paie 80 % du prix d’avant. Alors, combien font 10 % de ce prix ?',
  verifier: () => PENDULES.map(p => ligne(p)[1]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'chango', { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4.6), X = [214, 520], Y = [642, 952, 1262];
    let s = K.fond(c('mur')) + C(`<rect x="-30" y="-30" width="1110" height="1400" fill="${K.motif('papier', 120, 140, `<path d="M60 18C84 40 84 66 60 88C36 66 36 40 60 18ZM60 88V122M0 88C24 110 24 136 0 158M0 -52C24 -30 24 -4 0 18M120 88C96 110 96 136 120 158M120 -52C96 -30 96 -4 120 18" fill="none" stroke="${c('mur2')}" stroke-width="8" stroke-linecap="round"/>`)}"/>`);
    s += titre(K, 72, 100, 'Le prix d’avant', 75, { F: T, a: 'start', f: c('creme'), bord: E, be: 20, ombre: c('rouge'), dx: 6, dy: 9 });
    s += Fr(926, 104, 56, c('or')) + suite(12, i => { const [a, b] = tour(926, 104, 47, 12)[i], [u, v] = tour(926, 104, 41, 12)[i]; return Math.abs(b - 104) < 3 ? '' : K.p(`M${a.toFixed(1)} ${b.toFixed(1)}L${u.toFixed(1)} ${v.toFixed(1)}`, 'none', K.o(3)); }).join('') + K.t(926, 106, K.n, 37, { F: T });
    s += Fq(44, 172, 962, 168, c('creme'), 16) + K.consigne(66, 176, 918, 160, { z: 42, w: 700, lh: 1.2, v: 'center' });
    // ── Trois étagères ; cinq pendules et la patronne. ──
    Y.forEach(y => { s += C(K.r(-30, y + 26, 714, 14, '#4d5a2b', 0, `${RIEN} opacity=".5"`)) + Fq(-40, y, 716, 28, c('bois2'), 4); });
    const place = [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]]; PENDULES.forEach((p, i) => { s += pendule(X[place[i][0]], Y[place[i][1]], i, p); });
    s += tortue(X[1], Y[2]);
    // ── Le carnet. ──
    s += C(K.p(boite(706, 380, 304, 922, 14), '#4d5a2b', `${RIEN} opacity=".55"`)) + Fq(696, 370, 304, 922, c('rouge'), 14) + Fq(708, 382, 280, 898, '#fffdf3', 8) + suite(8, i => Fr(732 + i * 33, 386, 6, E, '#777777', 2) + K.p(`M${732 + i * 33} 388c-12 -10 -10 -34 2 -34s10 16 6 28`, 'none', K.o(4.4))).join('');
    s += K.t(848, 436, 'prix d’avant', 42, { w: 800 });
    CARNET.forEach(([v, l], i) => { const y = 504 + i * 81, k = PENDULES.findIndex(p => ligne(p)[1] === l); s += K.p(`M712 ${y - 40}H984`, 'none', K.o(2.6, '', nb ? '#999' : '#a8c4d8')) + K.t(886, y + 3, prix(v), 43, { w: 700, a: 'end' }) + pastille(K, 940, y, l, 30, { z: 44, w: 800, f: c('creme'), dy: 3 }); if (k >= 0) s += K.corr(K.ro(940, y, 31, 'none', K.o(8, '', K.ROUGE)) + K.ro(730, y, 23, '#ffffff', K.o(5, '', K.ROUGE)) + K.t(730, y + 2, k + 1, 36, { w: 800, f: K.ROUGE })); });
    // ── Le comptoir et les cases. ──
    s += Fq(-40, 1346, 1130, 300, c('bois'), 0) + C(K.r(-30, 1349, 1110, 14, c('or'), 0, RIEN)) + C(D('M-30 1420Q300 1408 600 1424T1090 1416M-30 1486Q200 1494 520 1480T1090 1490', 3, c('bois2')));
    s += K.cases(1378, { cote: 104, jeu: 52, x: 478, z: 78, rx: 8, marque: 0, dessin: (x, y, q, i) => K.r(x, y, q, q, '#fff', 8, K.o(5)) + (i || K.sol ? '' : K.t(x + q / 2, y + q / 2 + 2, ligne(PENDULES[0])[1], 90, { F: 'caveat', w: 700, f: nb ? '#111' : '#1f4fa8' })) + pastille(K, x - 4, y, i + 1, 27, { f: c('or'), z: 40, w: 800, dy: 2 }) });
    s += signes(K, 898, 1430, 42, (p) => K.p('M0 -22V4', 'none', K.o(4.4)) + K.ro(0, 11, 13, p ? (nb ? '#444' : c('or')) : (nb ? '#fff' : c('bois')), K.o(3.4)));
    return s + K.pied({ z: 20, w: 700, f: E });
    /** Une pendule posée en (x, y) : le cadran (la remise, le prix), le tiroir du prix d'avant. */
    function pendule(x, y, i, [e, p]) { const cy = y - 186, R = 84; let g = '';
      const corps = [
        () => F(`M${x - 128} ${y}V${y - 88}H${x - 104}C${x - 104} ${y - 180} ${x - 116} ${y - 190} ${x - 100} ${y - 226}C${x - 80} ${y - 284} ${x + 80} ${y - 284} ${x + 100} ${y - 226}C${x + 116} ${y - 190} ${x + 104} ${y - 180} ${x + 104} ${y - 88}H${x + 128}V${y}Z`, c('bois')) + D(`M${x - 124} ${y - 88}H${x + 124}`, 4),
        () => [-1, 1].map(q => F(`M${x + q * 22} ${y - 262}C${x + q * 24} ${y - 292} ${x + q * 78} ${y - 290} ${x + q * 82} ${y - 244}Z`, c('or'))).join('') + D(`M${x} ${y - 268}V${y - 286}M${x - 12} ${y - 288}h24`, 8) + F(`M${x - 118} ${y}L${x - 106} ${y - 92}H${x + 106}L${x + 118} ${y}Z`, c('nuit')) + Fr(x, cy, 100, c('rouge')),
        () => F(`M${x - 122} ${y - 268}H${x + 122}L${x + 112} ${y}H${x - 112}Z`, c('eau')) + D(`M${x - 114} ${y - 92}H${x + 114}`, 4) + [-1, 1].map(q => Fr(x + q * 100, y - 250, 6, c('creme'), '#ffffff', 3)).join(''),
        () => F(`M${x - 112} ${y}V${y - 214}L${x} ${y - 276}L${x + 112} ${y - 214}V${y}Z`, c('bois')) + F(`M${x - 138} ${y - 196}L${x} ${y - 280}L${x + 138} ${y - 196}L${x + 124} ${y - 178}L${x} ${y - 254}L${x - 124} ${y - 178}Z`, c('bois2')) + D(`M${x - 110} ${y - 92}H${x + 110}`, 4),
        () => F(`M${x - 124} ${y}C${x - 124} ${y - 60} ${x - 112} ${y - 92} ${x - 92} ${y - 96}H${x + 92}C${x + 112} ${y - 92} ${x + 124} ${y - 60} ${x + 124} ${y}Z`, c('bois2')) + Fv(x, cy, 124, 88, c('or')) + D(`M${x - 114} ${cy}h14M${x + 100} ${cy}h14`, 4)][i];
      g += corps() + Fr(x, cy, R + 7, c('creme')) + K.ro(x, cy, R, '#ffffff', K.o(3)) + tour(x, cy, R - 7, 12).map(([a, b], k) => [0, 1, 5, 6, 7, 11].includes(k) ? K.ro(a, b, 3.4, E, RIEN) : '').join('');
      g += K.t(x, cy - 32, dit(taux(e)), 40, { w: 800, f: nb ? '#111' : c('rouge') }) + K.t(x, cy + 22, prix(p), 52, { w: 900 });
      g += Fq(x - 105, y - 82, 210, 72, '#ffffff', 8, '#ffffff', 4) + K.t(x - 48, y - 44, 'avant', 36, { w: 700 }) + K.t(x + 95, y - 44, '€', 36, { w: 700, a: 'end' }) + (i ? K.corr(K.t(x + 38, y - 43, avant(p, e), 44, { w: 900, f: K.ROUGE })) : K.t(x + 32, y - 41, avant(p, e), 60, { F: 'caveat', w: 700, f: nb ? '#111' : '#1f4fa8' }));
      return g + pastille(K, x - 104, y - 248 + (i === 4 ? -6 : 0), i + 1, 27, { f: '#ffffff', z: 40, w: 800, dy: 2 }); }
    /** La patronne : une tortue qui dort sur une pile de coussins, montre au cou. */
    function tortue(x, y) { let g = ''; const V = nb ? '#ffffff' : '#c6d98a';
      g += F(`M${x - 118} ${y}Q${x - 130} ${y - 22} ${x - 112} ${y - 40}H${x + 112}Q${x + 130} ${y - 22} ${x + 118} ${y}Z`, c('rose')) + D(`M${x - 92} ${y - 20}h40M${x + 30} ${y - 16}h52`, 4);
      g += F(`M${x + 92} ${y - 62}L${x + 128} ${y - 50}L${x + 96} ${y - 44}Z`, V) + F(`M${x + 34} ${y - 66}V${y - 40}H${x + 76}V${y - 66}Z`, V) + F(`M${x - 40} ${y - 66}V${y - 40}H${x + 2}V${y - 66}Z`, V);
      g += F(`M${x - 34} ${y - 78}C${x - 60} ${y - 70} ${x - 66} ${y - 86} ${x - 72} ${y - 98}C${x - 128} ${y - 92} ${x - 134} ${y - 168} ${x - 84} ${y - 172}C${x - 46} ${y - 172} ${x - 34} ${y - 138} ${x - 26} ${y - 116}Z`, V);
      g += F(`M${x - 48} ${y - 62}C${x - 52} ${y - 196} ${x + 112} ${y - 206} ${x + 112} ${y - 62}Q${x + 32} ${y - 48} ${x - 48} ${y - 62}Z`, nb ? '#ffffff' : '#d9803c') + D(`M${x - 44} ${y - 84}Q${x + 32} ${y - 70} ${x + 108} ${y - 84}M${x + 6} ${y - 78}L${x + 8} ${y - 118}L${x + 34} ${y - 140}L${x + 62} ${y - 118}L${x + 62} ${y - 78}M${x + 8} ${y - 118}L${x - 30} ${y - 124}M${x + 62} ${y - 118}L${x + 100} ${y - 124}M${x + 34} ${y - 140}V${y - 164}`, 4);
      // Le bonnet de nuit, l'œil fermé, la montre.
      g += F(`M${x - 116} ${y - 154}C${x - 104} ${y - 204} ${x - 50} ${y - 212} ${x - 14} ${y - 186}C${x - 26} ${y - 184} ${x - 40} ${y - 178} ${x - 50} ${y - 156}Q${x - 82} ${y - 178} ${x - 116} ${y - 154}Z`, c('eau')) + D(`M${x - 100} ${y - 176}Q${x - 78} ${y - 190} ${x - 58} ${y - 172}M${x - 74} ${y - 196}Q${x - 52} ${y - 198} ${x - 40} ${y - 178}M${x - 44} ${y - 199}Q${x - 32} ${y - 196} ${x - 26} ${y - 183}`, 7, c('creme'), '#999999') + Fr(x - 10, y - 184, 11, c('or'));
      g += D(`M${x - 104} ${y - 130}q10 9 20 0M${x - 114} ${y - 106}q14 8 26 -2`, 4.4) + K.decor(K.t(x + 4, y - 226, 'z', 44, { F: T }) + K.t(x + 40, y - 252, 'z', 56, { F: T }));
      return g; } },
  etapes: ['Le prix d’aujourd’hui est un pourcentage du prix d’avant. 1 : 35 € sont la moitié de 70 € (S). 2 : 40 € sont 80 % ; 10 % font 5 €, donc 50 € (I). 3 : 60 € sont 75 % ; 25 % font 20 €, donc 80 € (L). 4 : 18 € sont 90 % ; 10 % font 2 €, donc 20 € (E). 5 : 24 € sont 80 % ; 10 % font 3 €, donc 30 € (X).', 'On vérifie : 50 × 0,8 = 40, alors que 40 € plus 20 % feraient 48 €. Le mot est SILEX.'] };

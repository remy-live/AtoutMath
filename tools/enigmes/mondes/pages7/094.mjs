// LE PARTAGE DES BÉNÉFICES — cinq bateaux, un gain à partager entre trois loutres dans un ratio écrit sur la voile. Dans chaque bateau une seule bourse est juste : on compte les parts, on trouve une part, puis chaque bourse.
// Les pièges sont les bourses fausses : le gain divisé par le nombre du ratio (60 : 2 = 30 pour « 2 parts »). Au bateau 4, les deux fausses s'accordent entre elles (35 et 35 pour 2 : 2) : sans le total, on croit la troisième en faute.
// Unicité : verifier() partage chaque gain en entiers dans le ratio dessiné et exige UNE bourse juste par bateau. Les 243 suites de lettres ont été passées au dictionnaire : aucun autre mot.
import { RIEN, crayon, cerne, exige, partage, pastille, signes, suite, titre } from '../outils-7-10.mjs';
const BATEAUX = [['60', '1 : 2 : 3', ['10', '30', '20'], 'RLM'], ['150', '2 : 3 : 5', ['75', '45', '30'], 'IAU'], ['240', '3 : 4 : 5', ['80', '60', '100'], 'DSB'], ['70', '2 : 2 : 3', ['35', '35', '30'], 'EUO'], ['220', '2 : 4 : 5', ['110', '80', '44'], 'NTC']];
const juste = ([g, r, B]) => { const P = partage(g, r), J = [0, 1, 2].filter(i => P[i] === B[i]); exige(J.length === 1, 'une seule bourse juste : ' + g); return J[0]; };
export default { nom: 'Le partage des bénéfices', reponse: 'RABOT', dur: 2, maths: ['partager une quantité dans un ratio à trois nombres'], mecanisme: 'une seule bourse juste par bateau', monde: 'une coopérative de pêche à l’aube, cinq voiles et quinze loutres en ciré', source: '4e, chapitre 10',
  police: 'nunito', polices: ['pacifico'], C: { encre: '#12303c', ciel: '#ffe3ac', soleil: '#ffb25e', mer: '#5cc2b8', coque: '#e8573f', coque2: '#fbf3e2', cire: '#ffc93c', loutre: '#a9714a', loutre2: '#f0d3ae', voile: '#fffaf0', bourse: '#f6dcae', corr: '#c4123f' },
  NB: { ciel: '#ffffff', soleil: '#ffffff', mer: '#ffffff', coque: '#dddddd', coque2: '#ffffff', cire: '#ffffff', loutre: '#d9d9d9', loutre2: '#ffffff', voile: '#ffffff', bourse: '#ffffff' },
  consigne: 'Chaque bateau partage son gain, de gauche à droite, dans le ratio écrit. Une seule loutre par bateau a la bonne somme : écris sa lettre.',
  pouce: 'Dans le ratio 1 : 2 : 3, combien de parts en tout ? Combien d’euros vaut une part ?',
  verifier: () => BATEAUX.map(b => b[3][juste(b)]).join(''),
  marque: (K, i) => pastille(K, 0, 0, i + 1, 27, { f: K.c('cire'), z: 37, w: 800, dy: 2 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4.4), { F, Fr, Fv, Fq, D, C } = cr, MER = ['#7ed0c3', '#5bbdb4', '#3ea6a3', '#2a8c90', '#1b7079', '#125763'], Y0 = (i) => 584 + i * 170;
    let s = K.fond(nb ? '#fff' : K.degrade('aube', [[0, '#ffd48a'], [.34, '#fff0cf']])) + C(K.ro(820, 420, 210, c('soleil'), `${RIEN} opacity=".55"`) + K.ro(820, 420, 150, c('soleil'), RIEN));
    s += C([[596, 178, 1], [690, 150, .7], [760, 196, .8]].map(([x, y, k]) => K.g(x, y, K.p('M-34 0Q-18 -18 0 0Q18 -18 34 0', 'none', K.o(5)), k)).join(''));
    // ── Le titre, la bouée du numéro, trois poissons. ──
    s += titre(K, 70, 108, 'Le partage', 76, { F: 'pacifico', a: 'start', f: c('coque'), bord: '#fffaf0', be: 14 }) + titre(K, 70, 194, 'des bénéfices', 76, { F: 'pacifico', a: 'start', f: c('coque'), bord: '#fffaf0', be: 14 });
    s += Fr(906, 112, 70, c('coque'), '#dddddd', 5) + suite(4, i => K.g(906, 112, F('M-15 -68A70 70 0 0 1 15 -68L9 -41A42 42 0 0 0 -9 -41Z', '#fffaf0', '#ffffff', 4), 1, 45 + i * 90)).join('') + Fr(906, 112, 42, '#ffffff', '#ffffff', 5) + K.t(906, 114, K.n, 52, { w: 800 });
    s += signes(K, 640, 84, 62, (p) => F('M-24 0C-12 -16 8 -14 16 0L27 -11V11L16 0C8 14 -12 16 -24 0Z', p ? c('coque') : '#fffaf0', p ? '#555555' : '#ffffff', 3.6) + K.ro(-13, -3, 2.6, p ? '#ffffff' : E, RIEN));
    s += K.consigne(66, 252, 918, 154, { z: 42, w: 700, lh: 1.15 });
    // ── Cinq bateaux, chacun entre deux vagues. ──
    const vague = (y, f, d) => (nb ? K.p(onde(y, d) + 'V1640H-40Z', '#ffffff', K.o(4)) : K.p(onde(y, d) + 'V1640H-40Z', f, RIEN));
    s += vague(Y0(0) - 36, MER[0], 0);
    BATEAUX.forEach((b, i) => { s += K.g(0, Y0(i), bateau(b, i)) + vague(Y0(i) + 8, MER[i + 1], i + 1); });
    // La ligne des vagues est repassée sur la couleur : chaque bateau trempe un peu.
    s += K.cases(1384, { cote: 104, jeu: 50, rx: 14, z: 76, F: 'nunito', marque: 30 });
    return s + K.pied({ w: 700, z: 20, f: nb ? '#111' : '#ffffff' });
    function onde(y, d) { let t = `M-40 ${y}`; for (let x = -40, k = d; x < 1090; x += 94, k++) t += `q23.5 ${k % 2 ? 15 : 13} 47 0t47 0`; return t; }
    /** Un bateau : la voile qui dit tout, trois loutres, trois bourses. La ligne d'eau en y = 0. */
    function bateau([g, r, B, L], i) { const bon = juste(BATEAUX[i]); let q = D('M330 -168V-40', 10) + D('M330 -168V-40', 3, '#c98a4b', '#ffffff');
      q += F('M322 -162H92Q78 -98 92 -34H322Z', c('voile')) + K.t(206, -122, `${g} €`, 52, { w: 800 }) + K.t(206, -66, r, 46, { w: 800 }) + pastille(K, 88, -140, i + 1, 28, { f: c('cire'), z: 38, w: 800, dy: 2 });
      q += [0, 1, 2].map(j => K.g(442 + j * 196, -100, loutre(K, cr, i * 3 + j), .86)).join('');
      q += F('M300 -58H1000C1000 -24 980 24 946 40H372C330 30 306 -24 300 -58Z', i % 2 ? c('coque2') : c('coque'), i % 2 ? '#ffffff' : '#dddddd', 5) + D('M306 -40H996', 4);
      q += [0, 1, 2].map(j => { const x = 442 + j * 196; return bourse(x, -36) + K.t(x - (B[j].length > 2 ? 32 : 28), -27, `${B[j]} €`, B[j].length > 2 ? 37 : 40, { w: 800, ls: B[j].length > 2 ? -1.2 : -.5 }) + pastille(K, x + 53, -28, L[j], 27, { z: 38, w: 800, dy: 2 }) + (j === bon ? cerne(K, `M${x - 92} -26C${x - 92} -78 ${x + 92} -78 ${x + 92} -26C${x + 92} 14 ${x - 92} 14 ${x - 92} -26Z`, 7) : ''); }).join('');
      return q; }
    function bourse(x, y) { return F(`M${x - 18} ${y - 34}L${x - 34} ${y - 50}Q${x} ${y - 42} ${x + 34} ${y - 50}L${x + 18} ${y - 34}Z`, c('bourse')) + F(`M${x - 24} ${y - 32}H${x + 24}C${x + 74} ${y - 32} ${x + 92} ${y - 12} ${x + 88} ${y + 16}C${x + 82} ${y + 46} ${x - 82} ${y + 46} ${x - 88} ${y + 16}C${x - 92} ${y - 12} ${x - 74} ${y - 32} ${x - 24} ${y - 32}Z`, c('bourse')) + D(`M${x - 24} ${y - 33}H${x + 24}`, 7, c('coque'), '#777777'); } },
  etapes: ['On compte les parts, puis on cherche une part. 1 : 1 + 2 + 3 = 6 parts, une part vaut 60 : 6 = 10 €, donc 10, 20 et 30 € (R). 2 : 10 parts de 15 €, donc 30, 45 et 75 € (A). 3 : 12 parts de 20 €, donc 60, 80 et 100 € (B). 4 : 7 parts de 10 €, donc 20, 20 et 30 € (O). 5 : 11 parts de 20 €, donc 40, 80 et 100 € (T).', 'Les autres loutres ont divisé le gain par leur nombre de parts. Le mot est RABOT.'] };
/** Une loutre en ciré, de face ; le menton vers (0, 40), les épaules sous le plat-bord. */
function loutre(K, { F, Fr, Fv, Fq, D, C }, i) { const c = K.c, nb = K.nb, E = K.encre, P = c('loutre'), P2 = c('loutre2'), J = c('cire'); let s = '';
  s += F('M-62 70C-64 34 -40 22 0 22S64 34 62 70Z', J);
  s += [-1, 1].map(q => Fr(q * 47, -22, 13, P, '#d9d9d9')).join('');
  s += F('M0 -56C36 -56 54 -30 54 -4C54 26 28 40 0 40S-54 26 -54 -4C-54 -30 -36 -56 0 -56Z', P, '#e2e2e2') + F('M0 -6C10 -16 38 -10 38 12C38 30 20 36 0 36S-38 30 -38 12C-38 -10 -10 -16 0 -6Z', P2, '#ffffff', 3.4);
  s += Fv(0, -4, 12, 8.5, E, '#111111', 2) + D('M0 5V14M-13 13Q-6 22 0 14Q6 22 13 13', 3.4) + D('M-24 8L-58 2M-24 14L-56 16M24 8L58 2M24 14L56 16', 2.4);
  const u = [[2, 0], [-3, 1], [0, 3]][(i * 7 + (i >> 1)) % 3]; s += [-1, 1].map(q => K.ro(q * 23, -19, 8.6, '#ffffff', K.o(2.6)) + K.ro(q * 23 + u[0], -18 + u[1] * .7, 5, E, RIEN)).join('');
  // Le chapeau : suroît, bonnet ou casquette, sans ordre.
  const k = [0, 2, 1, 1, 2, 0, 2, 0, 1, 1, 2, 0, 0, 2, 1][i];
  s += k === 0 ? F('M-66 -30C-50 -44 -44 -78 0 -78S50 -44 66 -30C40 -40 -40 -40 -66 -30Z', J) + D('M-40 -50Q0 -62 40 -50', 3) : k === 1 ? F('M-46 -38C-48 -86 48 -86 46 -38Z', c('coque'), '#dddddd') + Fq(-51, -47, 102, 16, '#fffaf0', 7) + Fr(0, -78, 9, '#fffaf0') : F('M-44 -46C-60 -58 -46 -80 0 -80S60 -58 44 -46Z', '#fffaf0') + F('M-44 -48H44V-38H-44Z', '#2d5f8a', '#888888') + F('M-34 -38H34Q30 -26 0 -26T-34 -38Z', '#2d5f8a', '#888888');
  return s; }

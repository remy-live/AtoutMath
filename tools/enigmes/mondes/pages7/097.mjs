// LE ROBINET QUI FUIT — cinq récipients vides, cinq fuites, chacune avec son débit : en combien de temps chacun est-il plein ? On divise le volume par le débit, puis on change la partie décimale de la durée en minutes ou en secondes.
// Le piège du chapitre : 1,5 min n'est pas 1 min 50 s, et 0,25 h n'est pas 25 min. Chaque bonne durée a sa jumelle fausse parmi les minuteurs ; les 32 suites ont été passées au dictionnaire : aucun autre mot.
// Unicité : verifier() lit les volumes et les débits dessinés, calcule en secondes entières et exige un seul minuteur par durée (« 2 min 15 s », c'est 1,75 min lu 1 min et 75 s : il ne répond à personne).
import { RIEN, crayon, cerne, dure, exige, pastille, secondes, seul, signes, suite, titre } from '../outils-7-10.mjs';
const RECIPIENTS = [['9', '6', 'min'], ['3', '12', 'h'], ['125', '10', 'min'], ['7', '4', 'min'], ['500', '200', 'h']], MINUTEURS = [['2 h 50 min', 'U'], ['1 min 45 s', 'G'], ['25 min', 'I'], ['12 min 30 s', 'R'], ['1 min 50 s', 'N'], ['12 min 50 s', 'L'], ['2 h 30 min', 'E'], ['2 min 15 s', 'D'], ['1 min 30 s', 'F'], ['15 min', 'O']];
const minuteur = (r) => seul(MINUTEURS, ([d]) => secondes(d) === dure(...r), 'le minuteur de ' + r[0] + ' L');
export default { nom: 'Le robinet qui fuit', reponse: 'FORGE', dur: 2, maths: ['débit : calculer une durée, passer des heures décimales aux minutes'], mecanisme: 'cinq fuites et dix minuteurs', monde: 'une salle de bains rose inondée, et un hippopotame plombier qui bouche la fuite avec la bouche', source: '4e, chapitre 10',
  police: 'fredoka', polices: ['chewy'], C: { encre: '#2b1d4d', rose: '#ffc3cf', rose2: '#ffd9e0', eau: '#52c7dc', eau2: '#2ba3c4', eau3: '#177a9e', jet: '#9fe3f0', cuivre: '#f0a23c', cuivre2: '#c97a22', blanc: '#ffffff', hippo: '#a99bd0', hippo2: '#c9bfe6', bleu: '#3a6fd0', creme: '#fff8ea', corail: '#ff8a70', corr: '#cc0f45' },
  NB: { rose: '#ffffff', rose2: '#ffffff', eau: '#ffffff', eau2: '#ffffff', eau3: '#ffffff', jet: '#ffffff', cuivre: '#ffffff', cuivre2: '#dddddd', blanc: '#ffffff', hippo: '#dddddd', hippo2: '#ffffff', bleu: '#ffffff', creme: '#ffffff', corail: '#cccccc' },
  consigne: 'Chaque récipient est vide. En combien de temps la fuite le remplit-elle ? Trouve le bon minuteur, écris sa lettre.',
  pouce: '1,5 minute, c’est une minute et une demi-minute. Cela fait combien de secondes ?',
  verifier: () => { exige(new Set(MINUTEURS.map(m => m[1])).size === 10, 'dix lettres'); return RECIPIENTS.map(r => minuteur(r)[1]).join(''); },
  marque: (K, i) => pastille(K, 0, 0, i + 1, 27, { f: K.c('corail'), z: 38, dy: 1 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4.4), { F, Fr, Fv, Fq, D, C, T } = cr, CL = nb ? '#111' : '#ffffff';
    // ── Le carrelage. ──
    let s = K.fond(c('rose')) + C(suite(12, i => suite(13, j => (i + j) % 2 ? '' : K.r(-24 + i * 92, -30 + j * 92, 84, 84, c('rose2'), 8, RIEN)).join('')).join(''));
    // ── Les deux tuyaux ; l'hippopotame mord le premier. ──
    const tuyau = (y) => Fq(-40, y - 20, 1130, 40, c('cuivre'), 0) + C(K.r(-40, y - 13, 1130, 7, '#ffd58a', 0, RIEN));
    s += tuyau(806) + [40, 372, 668, 1010].map(x => Fq(x - 11, 780, 22, 52, c('cuivre2'), 4)).join('');
    s += tuyau(500) + [40, 344].map(x => Fq(x - 11, 474, 22, 52, c('cuivre2'), 4)).join('') + K.g(822, 500, hippo(K, cr));
    // ── Le titre, le numéro sur un bouchon de baignoire, trois gouttes. ──
    s += titre(K, 66, 100, 'Le robinet', 92, { F: 'chewy', a: 'start', f: c('bleu'), bord: '#ffffff', be: 16 }) + titre(K, 66, 189, 'qui fuit', 92, { F: 'chewy', a: 'start', f: c('bleu'), bord: '#ffffff', be: 16 });
    s += Fr(464, 184, 44, '#ffffff', '#ffffff', 5) + K.t(464, 186, K.n, 50, { F: 'chewy' });
    s += signes(K, 556, 184, 50, (p) => F('M0 -28C12 -10 18 0 18 9A18 18 0 0 1 -18 9C-18 0 -12 -10 0 -28Z', p ? c('eau2') : '#ffffff', p ? '#555555' : '#ffffff'));
    s += K.consigne(66, 256, 590, 206, { z: 42, w: 500, lh: 1.14 });
    // ── La tablette, les cinq récipients, les cinq fuites. ──
    s += Fq(-40, 742, 700, 16, c('blanc'), 4);
    s += fuite(180, 520, 630, '6 L/min', 1) + lavabo(180, 742) + fuite(486, 520, 628, '12 L/h', 0) + botte(486, 742);
    s += fuite(212, 826, 926, '10 L/min', 1) + baignoire(212, 1030) + fuite(520, 826, 908, '4 L/min', 1) + seau(520, 1030) + fuite(832, 826, 926, '200 L/h', 1) + pataugeoire(832, 1007);
    [[66, 566], [372, 566], [66, 872], [404, 872], [664, 872]].forEach(([x, y], i) => { s += pastille(K, x + 22, y, i + 1, 28, { f: c('corail'), z: 40, dy: 1 }); });
    // ── L'eau monte : les minuteurs flottent. ──
    const onde = (y, k) => { let t = `M-40 ${y}`; for (let x = -40; x < 1090; x += 88, k++) t += `q22 ${k % 2 ? 13 : 16} 44 0t44 0`; return t; };
    s += nb ? K.p(onde(1024, 0) + 'V1640H-40Z', '#ffffff', K.o(4)) : K.p(onde(1024, 0) + 'V1640H-40Z', c('eau'), RIEN) + K.p(onde(1170, 1) + 'V1640H-40Z', c('eau2'), RIEN) + K.p(onde(1312, 0) + 'V1640H-40Z', c('eau3'), RIEN);
    s += MINUTEURS.map(([d, l], i) => { const x = 66 + (i % 5) * 185.5, y = 1066 + Math.floor(i / 5) * 128, m = d.match(/^(\d+ (?:h|min)) (.+)$/), bon = RECIPIENTS.some(r => minuteur(r)[1] === l); let g = Fq(x + 26, y - 14, 34, 18, c('corail'), 5) + Fq(x + 112, y - 14, 34, 18, c('corail'), 5) + Fq(x, y, 176, 98, '#ffffff', 20, '#ffffff', 5);
      g += m ? K.t(x + 63, y + 30, m[1], 37, { w: 600, ls: -1 }) + K.t(x + 63, y + 70, m[2], 37, { w: 600, ls: -1 }) : K.t(x + 63, y + 50, d, 37, { w: 600, ls: -1 });
      return g + Fr(x + 146, y + 49, 24, c('creme'), '#ffffff', 3.4) + K.t(x + 146, y + 50, l, 38, { w: 700 }) + (bon ? cerne(K, `M${x} ${y + 20}q0 -20 20 -20h136q20 0 20 20v58q0 20 -20 20h-136q-20 0 -20 -20Z`, 7) : ''); }).join('');
    s += K.cases(1380, { cote: 104, jeu: 54, rx: 16, z: 78, marque: 32 });
    return s + K.pied({ w: 500, z: 20, f: CL });
    /** Une fuite : sa plaque (le débit) sur le tuyau, un vrai robinet dessous, son filet d'eau ou sa goutte jusqu'au récipient. */
    function fuite(x, y, bas, t, plein) { const w = 178; return (plein ? F(`M${x - 9} ${y + 54}C${x - 8} ${y + 60} ${x - 9} ${bas - 30} ${x - 13} ${bas + 14}H${x + 13}C${x + 9} ${bas - 30} ${x + 8} ${y + 60} ${x + 9} ${y + 54}Z`, c('jet'), '#ffffff', 3.6) : [66].map(d => F(`M${x} ${y + d}c7 10 10 15 10 20a10 10 0 0 1 -20 0c0 -5 3 -10 10 -20Z`, c('jet'), '#ffffff', 3.4)).join('')) + robinet(x, y) + Fq(x - w / 2, y - 54, w, 66, c('creme'), 10, '#ffffff', 4.6) + K.t(x, y - 20, t, 42, { w: 600 }) + [-1, 1].map(q => K.ro(x + q * (w / 2 - 9), y - 44, 3, E, RIEN)).join(''); }
    /** Un robinet de laiton : la tige, le corps, le bec qui tombe droit en x, la poignée à gauche. */
    function robinet(x, y) { const L = c('cuivre'), G = '#dddddd'; return Fq(x + 6, y + 8, 18, 18, L, 0, G) + Fq(x - 40, y + 26, 18, 9, L, 0, G) + Fq(x - 48, y + 15, 12, 31, c('corail'), 6, '#bbbbbb') + F(`M${x - 24} ${y + 20}H${x + 24}Q${x + 32} ${y + 20} ${x + 32} ${y + 30}Q${x + 32} ${y + 40} ${x + 24} ${y + 40}H${x + 12}V${y + 58}H${x - 12}V${y + 40}H${x - 24}Z`, L, G); }
    function dit(x, y, v) { const w = v.length * 27 + 62; return Fq(x - w / 2, y - 30, w, 60, '#ffffff', 10, '#ffffff', 3.8) + K.t(x, y + 2, v + ' L', 44, { w: 700 }); }
    function lavabo(x, y) { return Fq(x - 30, y - 24, 60, 24, '#ffffff', 0) + F(`M${x - 116} ${y - 102}H${x + 116}C${x + 112} ${y - 44} ${x + 60} ${y - 20} ${x} ${y - 20}S${x - 112} ${y - 44} ${x - 116} ${y - 102}Z`, '#ffffff', '#ffffff', 5) + Fq(x - 124, y - 112, 248, 18, '#ffffff', 9, '#ffffff', 5) + dit(x, y - 58, '9'); }
    function botte(x, y) { return F(`M${x - 62} ${y - 114}H${x + 58}V${y - 58}C${x + 66} ${y - 50} ${x + 112} ${y - 50} ${x + 114} ${y - 14}V${y - 2}H${x - 62}Z`, '#ffd447', '#ffffff', 5) + Fq(x - 69, y - 118, 134, 17, '#e8b52a', 7, '#dddddd') + Fq(x - 66, y - 13, 184, 13, '#e8b52a', 4, '#dddddd') + dit(x - 2, y - 60, '3'); }
    function baignoire(x, y) { return [-104, 104].map(q => F(`M${x + q - 14} ${y - 22}H${x + q + 14}L${x + q + 9} ${y + 6}H${x + q - 9}Z`, c('cuivre'), '#dddddd')).join('') + F(`M${x - 142} ${y - 104}H${x + 142}C${x + 140} ${y - 36} ${x + 118} ${y - 14} ${x + 84} ${y - 14}H${x - 84}C${x - 118} ${y - 14} ${x - 140} ${y - 36} ${x - 142} ${y - 104}Z`, '#ffffff', '#ffffff', 5) + Fq(x - 152, y - 114, 304, 20, '#ffffff', 10, '#ffffff', 5) + dit(x, y - 56, '125'); }
    function seau(x, y) { return D(`M${x - 62} ${y - 108}C${x - 92} ${y - 60} ${x - 66} ${y - 40} ${x - 52} ${y - 52}`, 5) + F(`M${x - 66} ${y - 112}H${x + 66}L${x + 50} ${y}H${x - 50}Z`, '#8fd18a', '#dddddd', 5) + Fq(x - 74, y - 122, 148, 18, '#6db868', 8, '#ffffff', 5) + dit(x, y - 60, '7'); }
    /** Une pataugeoire gonflable : on voit dedans, deux boudins, des pois, un palmier soufflé. */
    function pataugeoire(x, y) { const pois = (Y, d) => suite(7, k => { const a = (k - 3) * 46 + d; return Math.abs(a) < 60 || Math.abs(a) > 140 ? '' : K.ro(x + a, Y + 3 - Math.abs(a) * .05, 6, nb ? '#ffffff' : '#fff8ea', nb ? K.o(2.4) : RIEN); }).join('');
      const palmier = K.g(x + 124, y - 82, F('M-9 0C-6 -26 -10 -46 -2 -62H12C6 -44 8 -24 9 0Z', '#e8b52a', '#ffffff') + [-150, -112, -68, -30].map(a => K.g(5, -60, F('M0 -6C16 -20 40 -16 48 2C32 -4 16 4 0 6Z', '#6db868', '#dddddd', 3.8), 1, a + (a < -90 ? 0 : 0))).join('') + Fr(5, -60, 7, '#e8b52a', '#ffffff', 3.4), .9);
      return palmier + F(`M${x - 154} ${y - 30}V${y + 34}H${x + 154}V${y - 30}Z`, '#ff9db0', '#ffffff', 5) + Fv(x, y - 34, 158, 30, '#ff9db0', '#ffffff', 5) + Fv(x, y - 68, 158, 32, '#ffd447', '#dddddd', 5) + Fv(x, y - 74, 124, 18, '#ffc2cf', '#ffffff', 4) + Fv(x, y - 68, 46, 7, '#8fd9e8', '#ffffff', 3) + pois(y - 22, 0) + dit(x, y - 20, '500'); } },
  etapes: ['On divise le volume par le débit. 1 : 9 : 6 = 1,5 min, soit 1 min 30 s (F). 2 : 3 : 12 = 0,25 h, un quart d’heure, donc 15 min (O). 3 : 125 : 10 = 12,5 min, soit 12 min 30 s (R). 4 : 7 : 4 = 1,75 min. Or 0,75 × 60 = 45, donc 1 min 45 s (G). 5 : 500 : 200 = 2,5 h, soit 2 h 30 min (E).', 'Une demi-minute, c’est 30 s, jamais 50. Le mot est FORGE.'] };
/** L'hippopotame plombier, de face : il mord le tuyau (en y = 0) et l'eau lui sort par le nez. 340 de large ; il va de −270 à 260. */
function hippo(K, { F, Fr, Fv, Fq, D, C, T }) { const c = K.c, nb = K.nb, E = K.encre, H = c('hippo'), H2 = c('hippo2'), B = c('bleu'); let s = '';
  s += F('M-128 262C-140 140 -112 74 0 74S140 140 128 262Z', H) + F('M-90 262V150H90V262Z', B, '#eeeeee', 5) + F('M-90 152L-104 84L-70 78L-58 152ZM90 152L104 84L70 78L58 152Z', B, '#eeeeee') + Fr(-68, 156, 9, c('cuivre')) + Fr(68, 156, 9, c('cuivre')) + Fq(-44, 176, 88, 62, B, 8, '#ffffff') + F('M-9 206V160C-26 152 -30 128 -14 118V138L0 146L14 138V118C30 128 26 152 9 160V206Z', '#dfe5f2', '#ffffff') + Fq(-44, 176, 88, 62, B, 8, '#ffffff') + D('M-90 262H90', 4);
  // Les oreilles, le crâne, la casquette.
  s += [-1, 1].map(q => Fv(q * 84, -172, 22, 26, H, '#dddddd') + Fv(q * 84, -170, 11, 14, '#f3a9bf', '#ffffff', 3)).join('');
  s += F('M-96 -30C-104 -120 -86 -204 0 -204S104 -120 96 -30Z', H, '#dddddd', 5);
  s += F('M-84 -160C-84 -232 84 -232 84 -160Z', B, '#ffffff', 5) + F('M-90 -164H90C98 -140 54 -146 0 -146S-98 -140 -90 -164Z', '#28509c', '#999999') + Fr(0, -190, 19, '#ffffff') + F('M0 -203c7 9 9 13 9 18a9 9 0 0 1 -18 0c0 -5 2 -9 9 -18Z', c('eau2'), '#777777', 2.6);
  // Les yeux qui louchent sur la fuite.
  s += [-1, 1].map(q => Fr(q * 40, -112, 22, '#ffffff', '#ffffff', 4.4) + K.ro(q * 33, -103, 10, E, RIEN) + K.ro(q * 33 + 3, -107, 3.4, '#ffffff', RIEN) + D(`M${q * 20} -140Q${q * 40} -150 ${q * 62} -136`, 5)).join('');
  // Le mufle, la mâchoire du bas, le tuyau entre les dents.
  s += F('M-112 6C-120 58 -76 86 0 86S120 58 112 6Z', H, '#dddddd', 5) + F('M-100 8C-96 40 96 40 100 8Z', '#7a2445', '#777777') + [-52, 52].map(x => Fq(x - 13, 14, 26, 24, '#ffffff', 5, '#ffffff', 3.6)).join('') + Fq(-170, -20, 340, 40, c('cuivre'), 0) + C(K.r(-170, -13, 340, 7, '#ffd58a', 0, RIEN));
  s += F('M-132 -30C-140 -82 -88 -92 0 -92S140 -82 132 -30C128 4 78 -6 0 -6S-128 4 -132 -30Z', H2, '#ffffff', 5) + [-1, 1].map(q => Fv(q * 40, -60, 13, 9, '#5b4a87', '#777777', 3.4)).join('') + [-1, 1].map(q => Fr(q * 104, -34, 15, '#f3a9bf', '#dddddd', 0.01)).join('');
  // L'eau par les narines, en deux jets ; les mains cramponnées au tuyau.
  s += [-1, 1].map(q => D(`M${q * 46} -66C${q * 84} -128 ${q * 128} -118 ${q * 142} -58`, 17) + D(`M${q * 46} -66C${q * 84} -128 ${q * 128} -118 ${q * 142} -58`, 9, c('jet'), '#ffffff') + F(`M${q * 146} -46c6 8 8 12 8 16a8 8 0 0 1 -16 0c0 -4 2 -8 8 -16Z`, c('jet'), '#ffffff', 3)).join('');
  s += [-1, 1].map(q => T(`M${q * 118} 176C${q * 170} 150 ${q * 172} 90 ${q * 158} 34`, 44, H, '#dddddd', 5) + F(`M${q * 158 - 30} -8C${q * 158 - 32} -34 ${q * 158 + 32} -34 ${q * 158 + 30} -8V22C${q * 158 + 28} 44 ${q * 158 - 28} 44 ${q * 158 - 30} 22Z`, H, '#dddddd', 5) + D(`M${q * 158 - 10} -26V-6M${q * 158 + 10} -26V-6`, 3.6)).join('');
  return s; }

// LE SERRURIER — huit cadenas, quatorze clés. Chaque cadenas porte une équation : la clé qui porte la solution l'ouvre, on la barre. Les six clés qui restent n'ouvrent rien ; leurs lettres, dans l'ordre, font le mot.
// Les clés qui restent SONT les erreurs : 5x = 35 donne 30 (35 − 5), x + 4 = 13 donne 17, x + 8 = 5 donne 13 ou 3 (la solution est négative, −3), 4x = 10 donne 6, 2x = 24 donne 22. Barrer l'une d'elles, c'est perdre une lettre du mot.
// Unicité : verifier() résout les huit équations ÉCRITES, exige huit solutions différentes et une seule clé pour chacune. Une ou deux erreurs ne laissent jamais un vrai mot (essayé sur le dictionnaire).
import { RIEN, alea, casesA, ex, nbf, pinceau, seule, suite } from '../outils-5-08.mjs';
const CADENAS = ['5x = 35', 'x + 4 = 13', '4x = 10', 'x − 6 = 2', 'x + 8 = 5', '2x = 24', '20 = x + 9', '6x = 6'];
const CLES = [[9, 'R'], [17, 'C'], [-3, 'E'], [30, 'A'], [12, 'S'], [3, 'C'], [8, 'I'], [13, 'H'], [1, 'N'], [11, 'L'], [6, 'O'], [7, 'P'], [22, 'T'], [2.5, 'M']];
const ouvertes = () => CADENAS.map(e => { const n = seule(e), L = CLES.map((k, i) => i).filter(i => CLES[i][0] === n); if (L.length !== 1) throw new Error(`${e} : ${L.length} clés`); return L[0]; });
export default { nom: 'Le serrurier', reponse: 'CACHOT', dur: 2, maths: ['résoudre ax = c et x + b = c'], mecanisme: 'les clés qui n’ouvrent rien', monde: 'l’échoppe d’un serrurier raton laveur, qui jure qu’il n’a rien pris', source: '5e, chapitre 8',
  police: 'overpass', polices: ['gravitas-one'], C: { encre: '#1c2b26', vert: '#1f5b4b', vert2: '#2f7a65', laiton: '#f2bd4b', laiton2: '#c98d25', clair: '#ffe9b0', creme: '#fff8e3', panneau: '#ecd2a2', corr: '#c4261d' },
  NB: { vert: '#ffffff', vert2: '#ffffff', laiton: '#ffffff', laiton2: '#cfcfcf', clair: '#ffffff', creme: '#ffffff', panneau: '#ffffff' },
  consigne: 'Résous chaque équation : la clé qui porte la solution ouvre ce cadenas, barre-la. Écris dans l’ordre les lettres des clés qui restent.',
  pouce: '5x, c’est 5 × x : quelle est l’opération contraire ? Et si l’on ajoute 8, laquelle est-ce ?',
  verifier: () => { const O = ouvertes(); if (new Set(O).size !== CADENAS.length) throw new Error('une clé ouvre deux cadenas'); return CLES.filter((k, i) => !O.includes(i)).map(k => k[1]).join(''); },
  feuille(K) { const { nb, c } = K, E = K.encre, P = pinceau(K, 4), T = 'gravitas-one', O = ouvertes(), q = alea(75);
    // ── Le mur vert de l'échoppe, et mille clés en ombre.
    const cleOmbre = 'M0 -30a16 16 0 1 0 .1 0M0 2V44M0 30h12M0 42h9';
    let s = K.fond(c('vert')) + P.C(suite(70, i => K.p(cleOmbre, 'none', K.o(6, `transform="translate(${20 + (i % 10) * 112 + (Math.floor(i / 10) % 2) * 56} ${60 + Math.floor(i / 10) * 118}) rotate(${Math.round(q(-14, 14))})" opacity=".55"`, '#2b6d5a'))).join(''));
    // ── La clé géante : l'anneau porte le numéro, la tige le titre, les dents la difficulté.
    s += P.F('M196 60H990V164H196Z', c('laiton'), '#ffffff', 5.5) + suite(3, i => P.F(`M${800 + i * 62} 164h46v36h-46z`, i < K.dur ? c('laiton2') : c('creme'), i < K.dur ? '#888888' : '#ffffff', 5)).join('') + P.Fq(186, 48, 30, 128, c('laiton2'), 6, '#cfcfcf', 5) + P.Fr(118, 112, 86, c('laiton'), '#ffffff', 5.5) + P.Fr(118, 112, 58, c('creme'), '#ffffff', 5) + K.t(118, 116, K.n, 66, { w: 800 });
    s += P.C(K.p('M226 72H980', 'none', K.o(6, 'opacity=".8"', '#ffe3a0'))) + K.t(596, 115, 'Le serrurier', 74, { F: T, f: nb ? '#111' : E });
    // ── La consigne : la facture de la maison.
    s += P.F('M52 212H998V372H52Z', c('creme'), '#ffffff', 4.5) + K.consigne(70, 210, 910, 160, { z: 44, w: 600, lh: 1.08, a: 'center', v: 'center', ls: -.8 });
    // ── Huit cadenas.
    s += CADENAS.map((e, i) => { const x = 170 + (i % 4) * 237, y = 504 + Math.floor(i / 4) * 172; return K.p(`M${x - 46} ${y - 34}V${y - 60}A46 46 0 0 1 ${x + 46} ${y - 60}V${y - 34}`, 'none', K.o(26)) + K.p(`M${x - 46} ${y - 34}V${y - 60}A46 46 0 0 1 ${x + 46} ${y - 60}V${y - 34}`, 'none', K.o(17, '', nb ? '#fff' : '#cfd8dc')) + P.Fq(x - 109, y - 38, 218, 92, c('laiton'), 16, '#ffffff', 5) + P.C(K.p(`M${x - 96} ${y - 26}H${x + 96}`, 'none', K.o(5, 'opacity=".9"', '#ffe3a0'))) + P.Fq(x - 101, y - 20, 202, 58, c('creme'), 8, '#ffffff', 3.4) + ex(K, x, y + 12, e, 42, { w: 700, ls: -1 }) + K.corr(K.ro(x + 82, y - 44, 32, '#fff', K.o(4, '', K.ROUGE)) + K.t(x + 82, y - 41, nbf(seule(e)), 38, { w: 800, f: K.ROUGE })); }).join('');
    // ── Le panneau aux quatorze clés, sept par rang.
    s += P.F('M30 746H1020V1184H30Z', c('panneau'), '#ffffff', 5) + P.C(K.p('M44 965H1006', 'none', K.o(3, 'opacity=".5"', '#a97a3a'))) + [[46, 762], [1004, 762], [46, 1168], [1004, 1168]].map(([x, y]) => K.ro(x, y, 5, E, RIEN)).join('');
    s += CLES.map(([n, l], i) => { const x = 120 + (i % 7) * 135, y = 814 + Math.floor(i / 7) * 212, b = O.includes(i); return P.F(`M${x - 11} ${y + 40}H${x + 11}V${y + 118}H${x + 44}V${y + 132}H${x + 32}V${y + 140}H${x + 44}V${y + 152}H${x - 11}Z`, c('laiton'), '#ffffff', 4) + P.F(`M${x} ${y - 52}C${x + 40} ${y - 52} ${x + 62} ${y - 34} ${x + 62} ${y}C${x + 62} ${y + 34} ${x + 40} ${y + 50} ${x} ${y + 50}C${x - 40} ${y + 50} ${x - 62} ${y + 34} ${x - 62} ${y}C${x - 62} ${y - 34} ${x - 40} ${y - 52} ${x} ${y - 52}Z`, c('laiton'), '#ffffff', 4.5) + P.Fv(x, y - 1, 48, 37, c('creme'), '#ffffff', 3.6) + K.t(x, y + 3, nbf(n), 44, { w: 800 }) + K.ro(x - 1, y + 84, 29, '#ffffff', K.o(4)) + K.t(x - 1, y + 88, l, 46, { w: 800 }) + P.C(K.ro(x, y - 60, 5, E, RIEN)) + K.corr(b ? K.p(`M${x - 58} ${y - 50}L${x + 50} ${y + 150}`, 'none', K.o(8, '', K.ROUGE)) : K.ro(x - 1, y + 84, 36, 'none', K.o(8, '', K.ROUGE))); }).join('');
    // ── Le comptoir, les cases, le raton laveur.
    s += P.F('M-40 1398H1090V1640H-40Z', '#8a4f2a', '#ffffff', 5) + P.F('M-40 1390H1090V1420H-40Z', '#b56f3d', '#ffffff', 4.5) + P.C(K.p('M-40 1470H1090', 'none', K.o(4, 'opacity=".5"', '#5b3016')));
    const pos = suite(6, i => [68 + i * 113, 1262]);
    s += P.F('M54 1246H752V1390H54Z', c('vert2'), '#eeeeee', 4.5) + casesA(K, pos, { cote: 106, rx: 8, z: 80, e: 4.5 });
    s += K.dans('raton', '<rect x="700" y="1100" width="400" height="290"/>', K.g(892, 1392, raton(K, P), .9));
    return s + P.F('M54 1198H372V1246H54Z', c('creme'), '#ffffff', 4) + K.t(213, 1225, 'clés qui restent', 37, { w: 700, ls: -.6 }) + K.pied({ z: 20, w: 600, f: nb ? '#111' : '#fff8e3' }); },
  etapes: ['5x = 35, x = 35 : 5 = 7. x + 4 = 13, x = 9. 4x = 10, x = 10 : 4 = 2,5. x − 6 = 2, x = 2 + 6 = 8.', 'x + 8 = 5, x = 5 − 8 = −3, une solution négative. 2x = 24, x = 12. 20 = x + 9, x = 11. 6x = 6, x = 1.', 'On barre ces huit clés. Il reste 17, 30, 3, 13, 6 et 22, toutes des erreurs de calcul : elles finissent au CACHOT.'] };

/** Le serrurier : un raton laveur, son masque, son tablier, une loupe d'horloger, un trousseau. (0, 0) : le comptoir, sous son menton. */
function raton(K, P) { const nb = K.nb, G = '#8b97a0', S = '#3b444c', B = '#f5f1e6';
  return P.F('M-104 10C-104 -46 -72 -76 -34 -80H34C72 -76 104 -46 104 10Z', G, '#dddddd') + P.F('M-46 10V-50L-34 -80H34L46 -50V10Z', '#c94f3d', '#ffffff') + P.D('M-24 -20H24M-24 -4H24', 3.4)
  // La tête : oreilles, joues, masque.
  + P.F('M-84 -196C-104 -236 -72 -254 -42 -226ZM84 -196C104 -236 72 -254 42 -226Z', G, '#dddddd') + P.F('M-78 -206C-86 -228 -72 -236 -56 -220ZM78 -206C86 -228 72 -236 56 -220Z', '#e7a9a0', '#ffffff', 3)
  + P.F('M-88 -160C-86 -248 86 -248 88 -160L108 -134L84 -118C64 -72 -64 -72 -84 -118L-108 -134Z', G, '#dddddd', 4.5) + P.F('M-84 -172C-60 -200 -26 -194 -12 -168L0 -160L12 -168C26 -194 60 -200 84 -172L96 -140C64 -124 40 -120 14 -140H-14C-40 -120 -64 -124 -96 -140Z', B) + P.F('M-88 -146C-74 -178 -34 -186 -14 -156C-24 -128 -60 -124 -88 -146ZM88 -146C74 -178 34 -186 14 -156C24 -128 60 -124 88 -146Z', S, '#777777')
  + P.F('M-42 -112C-44 -136 -16 -148 0 -148C16 -148 44 -136 42 -112C38 -88 -38 -88 -42 -112Z', B) + P.F('M-16 -140Q0 -148 16 -140Q14 -124 0 -122Q-14 -124 -16 -140Z', '#1c2b26', '#111111', 3) + P.D('M0 -122V-112M-22 -106Q-10 -98 0 -110Q14 -96 26 -108', 4) + P.D('M0 -236V-196', 12, S, '#777777')
  + P.oeil(-40, -154, 14, .7, -.7) + K.ro(42, -154, 25, nb ? '#fff' : '#dff2f5', K.o(6)) + P.oeil(42, -154, 18, .5, -.7) + P.D('M66 -162L96 -178', 5)
  // Les pattes : l'une sur le comptoir, l'autre fait tourner un trousseau.
  + P.T('M-92 -20C-116 -34 -124 -58 -118 -84', 26, G, '#dddddd') + P.F('M-134 -98C-134 -122 -100 -122 -100 -98C-100 -78 -134 -78 -134 -98Z', S, '#777777') + K.p('M-117 -116A24 24 0 1 1 -116.9 -116', 'none', K.o(10)) + K.p('M-117 -116A24 24 0 1 1 -116.9 -116', 'none', K.o(5, '', nb ? '#fff' : '#f2bd4b')) + [[-40, -8], [-8, 6], [26, 14]].map(([a, x]) => K.g(-117 + x, -160, K.p('M0 0V-34M0 -30h10M0 -20h8', 'none', K.o(10)) + K.p('M0 0V-34M0 -30h10M0 -20h8', 'none', K.o(5, '', nb ? '#fff' : '#f2bd4b')), 1, a)).join(''); }

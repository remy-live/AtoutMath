// LE RALLYE — un carnet de route à compléter : une durée, une distance, une vitesse manquent, une par étape ; puis toute la route, distance, durée, vitesse moyenne ; puis la même en comptant la pause.
// Le piège, crié par la copilote : la moyenne des trois vitesses (54 km/h). Le col est court mais il prend presque la moitié du temps : la vraie vitesse moyenne est 240 : 5 = 48 km/h. Autres pièges : 1,5 h pris pour 1 h 50 min ; 2 h 15 min pris pour 2,15 h (43 km), 1 h 15 min pour 1,15 h (78 km/h).
// Unicité : verifier() remplit le carnet dessiné en secondes et en mètres entiers, et cherche chaque résultat dans sa bande (durées, distances, vitesses). Les lettres pièges ont été choisies en suivant chaque erreur TOUT DU LONG (les minutes lues comme des dixièmes : V S D E N) : les 288 suites et leurs 3, 4 et 5 premières lettres ne disent rien de fâcheux.
import { RIEN, crayon, cerne, dit, exige, lire, pareil, pastille, secondes, seul, signes, titre } from '../outils-7-10.mjs';
const ETAPES = [['la plaine', '105', '?', '70'], ['le col', '?', '2 h 15 min', '20'], ['la descente', '90', '1 h 15 min', '?']], PAUSE = '1 h';
const BANDES = [['durées', '', [['1 h 30 min', 'B'], ['1 h 50 min', 'V'], ['5 h', 'O'], ['5 h 20 min', 'N']]], ['distances (km)', 'km', [['43', 'S'], ['45', 'R'], ['238', 'E'], ['240', 'C']]], ['vitesses (km/h)', 'km/h', [['40', 'I'], ['48', 'L'], ['54', 'T'], ['60', 'U'], ['72', 'O'], ['78', 'D']]]];
/** Un trajet complet : [mètres, secondes, millièmes de km/h] ; ce qui manque se calcule. */
const trajet = ([, d, t, v]) => { const D = d === '?' ? lire(v) * secondes(t) / 3600 : lire(d), T = t === '?' ? D * 3600 / lire(v) : secondes(t), V = v === '?' ? D * 3600 / T : lire(v); exige([D, T, V].every(Number.isInteger) && Math.abs(D * 3600 - V * T) < 1e-6, 'un compte rond'); return [D, T, V]; };
const duree = (s) => [[Math.floor(s / 3600), 'h'], [s % 3600 / 60, 'min']].filter(q => q[0]).map(q => q.join(' ')).join(' ');
const RESULTATS = (() => { const L = ETAPES.map(trajet), D = L.reduce((a, l) => a + l[0], 0), T = L.reduce((a, l) => a + l[1], 0), v = (t) => { const q = D * 3600 / t; exige(Number.isInteger(q), 'une vitesse ronde'); return dit(q); }; return [[0, duree(L[0][1])], [1, dit(L[1][0])], [2, dit(L[2][2])], [1, dit(D)], [0, duree(T)], [2, v(T)], [2, v(T + secondes(PAUSE))]]; })();
const lettre = ([b, r]) => seul(BANDES[b][2], ([n]) => b ? pareil(n, r) : n === r, r)[1];
export default { nom: 'Le rallye', reponse: 'BROCOLI', dur: 3, maths: ['vitesse moyenne sur un trajet en plusieurs étapes', 'durées en heures décimales'], mecanisme: 'un carnet de route à sept trous', monde: 'une piste de l’Atlas, une vieille berline rouge et deux cigognes un peu à l’étroit', source: '4e, chapitre 10',
  police: 'barlow-condensed', polices: ['shrikhand'], C: { encre: '#3a1a14', ciel: '#7fd4d2', ciel2: '#fdeec6', roche: '#d9784b', roche2: '#b9573a', neige: '#fffaf0', sable: '#f3bd6c', sable2: '#e6a24e', auto: '#c9363a', auto2: '#9c2430', creme: '#fff6df', bec: '#f2742c', or: '#ffcf4a', corr: '#c00f3c' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', roche: '#ffffff', roche2: '#eeeeee', neige: '#ffffff', sable: '#ffffff', sable2: '#ffffff', auto: '#dddddd', auto2: '#bbbbbb', creme: '#ffffff', bec: '#cccccc', or: '#ffffff' },
  consigne: 'Complète le carnet de route : calcule les cases 1 à 7. Les bandes du bas changent chaque résultat en lettre. Écris les sept lettres.',
  pouce: 'Sur toute la route : quelle distance en tout ? En combien de temps en tout ?',
  verifier: () => { const moy = ETAPES.map(e => trajet(e)[2]).reduce((a, b) => a + b, 0) / 3; exige(dit(moy) !== RESULTATS[5][1] && BANDES[2][2].some(([n]) => n === dit(moy)), 'le piège de la moyenne des vitesses'); return RESULTATS.map(lettre).join(''); },
  marque: (K, i) => pastille(K, 0, 0, i + 1, 24, { f: K.c('or'), z: 34, w: 700, dy: 1 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4), { F, Fr, Fv, Fq, D, C } = cr;
    // ── L'Atlas : le ciel, les sommets blancs, les collines, la piste. ──
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#6ccbd0'], [.3, '#fdeec6']])) + C(K.ro(930, 96, 56, '#fff6c9', RIEN));
    s += F('M-40 440L70 384L160 424L280 366L400 420L520 330L620 388L740 366L850 392L968 284L1090 400V640H-40Z', c('roche'), '#ffffff', 4) + [[968, 284, 'M968 284L1021 334L990 346L966 324L940 350L917 334Z'], [520, 330, 'M520 330L562 352L536 362L514 350L490 360L478 351Z'], [280, 366, 'M280 366L316 382L294 388L276 380L254 388L246 382Z']].map(q => F(q[2], c('neige'), '#ffffff', 3.4)).join('') + C(K.p('M520 330L620 388L600 470H540ZM968 284L1090 400V470H1000Z', c('roche2'), `${RIEN} opacity=".45"`));
    s += F('M-40 470C140 430 260 470 420 452S820 420 1090 470V700H-40Z', c('sable'), '#ffffff', 4) + F('M-40 556C200 520 520 560 1090 520V1640H-40Z', c('sable2'), '#ffffff', 4);
    // Une petite citadelle de terre, au loin.
    s += K.g(1008, 446, F('M-46 20V-34H-34V-44H-24V-34H-14V-62H-4V-72H6V-62H16V-34H30V20Z', '#e59a62', '#ffffff', 3.6) + D('M-30 -10V2M4 -44V-32M4 -14V-2M22 -10V0', 5));
    // ── Le titre, la difficulté, la consigne. ──
    s += titre(K, 70, 116, 'Le rallye', 100, { F: 'shrikhand', a: 'start', f: c('auto'), bord: c('creme'), be: 16 });
    s += signes(K, 600, 108, 56, (p) => Fr(0, 0, 22, p ? E : '#ffffff', p ? '#333333' : '#ffffff', 4) + K.ro(0, 0, 9, p ? c('or') : 'none', K.o(3, '', p ? (nb ? '#ffffff' : E) : E)));
    s += K.consigne(66, 178, 520, 176, { z: 36, w: 600, lh: 1.16 });
    s += K.g(714, 530, berline(K, cr), 1);
    s += bulle(66, 372, 312, 92, 'Je fais la moyenne<br>des trois vitesses !', 'M322 376L588 296L376 398Z') + bulle(806, 172, 178, 60, 'Surtout pas !', 'M850 226L874 286L900 226Z');
    // ── Le carnet de route : la colonne des durées est la plus large, on y écrit « 1 h 30 min ». ──
    const X = [52, 270, 480, 752, 998], T0 = 566, L0 = 614, H = 60, YL = (k) => L0 + k * H, R = RESULTATS, milieu = (j) => (X[j] + X[j + 1]) / 2;
    s += (nb ? '' : K.r(60, T0 + 10, 946, YL(5) - T0, '#000000', 14, `${RIEN} opacity=".2"`)) + Fq(52, T0, 946, YL(5) - T0, '#ffffff', 14, '#ffffff', 5) + (nb ? '' : K.p(`M54 ${L0}V${T0 + 14}q0 -12 12 -12H984q12 0 12 12V${L0}Z`, c('auto'), RIEN) + K.p(`M54 ${YL(3)}H996V${YL(5) - 12}q0 10 -10 10H64q-10 0 -10 -10Z`, c('creme'), RIEN));
    s += [0, 1, 2, 3, 4].map(k => D(`M54 ${YL(k)}H996`, k === 3 ? 5 : 3)).join('') + X.slice(1, 4).map((x, i) => D(`M${x} ${T0 + 2}V${YL(i === 2 ? 5 : 4) - 2}`, 3)).join('');
    s += ['étape', 'distance', 'durée', 'vitesse moyenne'].map((t, j) => K.t(milieu(j), 592, t, 32, { w: 700, f: nb ? '#111' : '#ffffff' })).join('');
    const mot = (y, t, z = 36) => K.t(72, y, t, z, { w: 600, a: 'start' }), val = (j, y, t) => K.t(milieu(j), y, t, 40, { w: 600 }), trou = (j, y, n, u) => pastille(K, X[j] + 32, y, n, 23, { f: c('or'), z: 33, w: 700, dy: 1 }) + (u ? K.t(X[j + 1] - 14, y + 2, u, 32, { w: 600, a: 'end' }) : '') + K.corr(K.t(milieu(j) + (u === 'km' ? 4 : u ? -8 : 20), y + 1, R[n - 1][1], R[n - 1][1].length > 6 ? 35 : 42, { w: 700, f: K.ROUGE }));
    ETAPES.forEach((e, i) => { const y = YL(i) + 31; s += mot(y, `${i + 1}. ${e[0]}`) + [1, 2, 3].map(j => e[j] === '?' ? trou(j, y, [2, 1, 3][j - 1], ['km', '', 'km/h'][j - 1]) : val(j, y, e[j] + ['\u00a0km', '', '\u00a0km/h'][j - 1])).join(''); });
    s += mot(YL(3) + 31, 'toute la route') + trou(1, YL(3) + 31, 4, 'km') + trou(2, YL(3) + 31, 5, '') + trou(3, YL(3) + 31, 6, 'km/h');
    s += K.t(72, YL(4) + 31, `toute la route, en comptant ${PAUSE} de pause au col`, 36, { w: 600, a: 'start' }) + trou(3, YL(4) + 31, 7, 'km/h');
    // ── Trois bandes pour changer un résultat en lettre. ──
    const y0 = 934; const cel = (x, w, y, n, l, bon) => Fq(x, y, w, 58, '#ffffff', 8, '#ffffff', 3.4) + K.t(x + (w - 46) / 2 + 2, y + 31, n, n.length > 6 ? 33 : 36, { w: 600 }) + Fr(x + w - 28, y + 29, 21, c('or'), '#ffffff', 3) + K.t(x + w - 28, y + 30, l, 31, { w: 700 }) + (bon ? cerne(K, `M${x.toFixed(1)} ${y + 8}q0 -8 8 -8h${(w - 16).toFixed(1)}q8 0 8 8v42q0 8 -8 8h${(16 - w).toFixed(1)}q-8 0 -8 -8Z`, 6) : '');
    BANDES.forEach(([t, , L], b) => { const x0 = b ? 274 : 190, w = b === 2 ? 113.3 : b ? 173 : 194, y = y0 + b * 64; s += K.t(66, y + 31, t, 32, { w: 700, a: 'start' }) + L.map(([n, l], i) => cel(x0 + i * (w + 6), w, y, n, l, R.some(r => r[0] === b && lettre(r) === l))).join(''); });
    // ── Le brouillon, les cases. ──
    s += Fq(66, 1138, 918, 200, c('creme'), 12, '#ffffff', 3.4) + K.t(84, 1164, 'brouillon', 30, { a: 'start', w: 500, f: nb ? '#777' : '#8a6a4a' });
    s += K.cases(1392, { cote: 88, jeu: 38, rx: 12, z: 66, marque: 24 });
    return s + K.pied({ w: 600, z: 21 });
    function bulle(x, y, w, h, t, q) { return F(q, '#ffffff', '#ffffff', 4) + Fq(x, y, w, h, '#ffffff', 18, '#ffffff', 4) + K.p(q, '#ffffff', RIEN) + K.txt(x + 8, y, w - 16, h, t, { z: 33, w: 600, a: 'center', v: 'center', lh: 1.12 }); } },
  etapes: ['1 : 105 : 70 = 1,5 h, soit 1 h 30 min (B). 2 : 2 h 15 min, c’est 2,25 h, donc 20 × 2,25 = 45 km (R). 3 : 1 h 15 min, c’est 1,25 h, donc 90 : 1,25 = 72 km/h (O). 4 : 105 + 45 + 90 = 240 km (C). 5 : la durée totale est 5 h (O).', '6 : 240 : 5 = 48 km/h (L), et pas 54, la moyenne des vitesses : on roule bien plus longtemps au col. 7 : avec la pause, 240 : 6 = 40 km/h (I). Le mot est BROCOLI.'] };
/** Une vieille berline qui file vers la droite, deux cigognes par le toit ouvrant, deux valises sur le coffre ; les roues posées en y = 0, 480 de large. */
function berline(K, { F, Fr, Fv, Fq, D, C, T }) { const c = K.c, nb = K.nb, E = K.encre, R = c('auto'), R2 = c('auto2'), V = nb ? '#ffffff' : '#c9ecef'; let s = '';
  s += C(K.ov(0, 2, 250, 14, '#b9793a', `${RIEN} opacity=".55"`)) + C([[-268, -22, 26], [-304, -40, 20], [-300, -8, 18], [-336, -22, 14]].map(([x, y, r]) => K.ro(x, y, r, '#fff3d6', `${RIEN} opacity=".8"`)).join(''));
  // Les cigognes : la copilote, qui se retourne pour parler, et le pilote et ses lunettes relevées.
  const cigogne = (x, y, a, extra) => K.g(x, y, T('M0 40C-14 0 14 -36 0 -80', 20, '#ffffff', '#ffffff', 4) + F('M-22 -84C-24 -112 16 -118 26 -96L112 -82L24 -74C10 -62 -18 -64 -22 -84Z', '#ffffff') + F('M22 -98L116 -82L22 -74Q30 -86 22 -98Z', c('bec'), '#cccccc') + D('M26 -86L84 -83', 3) + Fr(6, -94, 7.5, '#ffffff', '#ffffff', 3) + K.ro(8, -93, 4, E, RIEN) + extra, 1, a);
  s += K.g(-14, 0, cigogne(0, -166, -4, F('M-30 -100C-28 -122 14 -126 22 -106L-6 -98Z', '#3f8f8a', '#cccccc') + F('M16 -106L34 -100L18 -98Z', '#3f8f8a', '#cccccc', 3)), 1, 0, -1) + cigogne(74, -154, 4, D('M-24 -98L24 -112', 6) + Fv(12, -112, 15, 11, '#bfe9f2', '#ffffff', 4) + F('M-14 -34C-40 -40 -70 -30 -100 -52C-98 -28 -70 -14 -46 -20C-34 -14 -20 -16 -8 -22Z', c('or'), '#dddddd'));
  s += Fq(-222, -150, 96, 40, '#8a5a34', 7, '#cccccc') + D('M-198 -150V-112M-150 -150V-112', 4, c('or'), '#ffffff') + Fq(-208, -180, 72, 30, '#3f8f8a', 6, '#ffffff') + D('M-186 -180q14 -14 28 0', 4);
  // La carrosserie, ronde comme en 1955.
  s += F('M-238 -46C-246 -96 -214 -112 -152 -116C-120 -176 -88 -186 -10 -186C62 -186 92 -172 120 -118C190 -112 236 -102 240 -46C240 -34 232 -30 220 -30H-222C-234 -30 -238 -34 -238 -46Z', R, '#e4e4e4', 5);
  s += F('M-128 -118C-104 -162 -88 -168 -20 -168V-118Z', V) + F('M-4 -168C52 -168 72 -160 96 -118H-4Z', V) + D('M-240 -76H238', 6, c('creme'), '#ffffff') + D('M-12 -114V-34', 3.4) + Fq(4, -108, 28, 9, '#e6e9ee', 4, '#ffffff', 3) + Fq(-122, -108, 28, 9, '#e6e9ee', 4, '#ffffff', 3);
  s += Fr(214, -84, 17, '#fff6c9', '#ffffff', 4) + Fr(-226, -84, 9, c('or'), '#999999', 3.4) + Fq(222, -52, 34, 14, '#e6e9ee', 6, '#ffffff') + Fq(-254, -52, 34, 14, '#e6e9ee', 6, '#ffffff') + Fr(-64, -72, 35, '#ffffff', '#ffffff', 4) + K.t(-64, -69, K.n, 44, { w: 700 });
  s += [-150, 146].map(x => F(`M${x - 50} -30C${x - 46} -84 ${x + 46} -84 ${x + 50} -30Z`, R2, '#bbbbbb') + Fr(x, -30, 35, '#3a2a28', '#777777') + Fr(x, -30, 18, '#e6e9ee', '#ffffff') + K.ro(x, -30, 5, E, RIEN)).join('');
  return s; }

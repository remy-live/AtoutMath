// PARLEZ-VOUS ROBOT ? — un programme de calcul en français, six phrases ; douze blocs dans le dictionnaire du robot : on cherche celui qui fait la même chose que chaque phrase.
// Les pièges sont dans les blocs voisins : « mettre n à 4 » pour « ajouter 4 », « 4 − n » pour « enlever 4 », « n * 2 » pour le carré, « ajouter n à n » pour « ajouter le nombre de départ », « dire réponse » pour « annoncer le résultat ».
// Unicité : verifier() ne lit pas les mots, il EXÉCUTE chaque bloc dessiné pour neuf couples (nombre de départ, résultat) et le compare à ce que la phrase demande : un bloc, un seul, fait pareil. Toutes les combinaisons d'erreurs ont été passées au dictionnaire : FLACON est le seul mot.
import { RIEN, boite, boules, crayon, dessine, exige, joue, lis, n1, pastille, seul, signe, signes, suite, titre } from '../outils-7-20.mjs';
const PHRASES = [['Ajouter 4.', (n) => n + 4], ['Ajouter le nombre de départ.', (n, r) => n + r], ['Multiplier le résultat par 4.', (n) => n * 4], ['Élever le résultat au carré.', (n) => n * n], ['Enlever 4.', (n) => n - 4], ['Annoncer le résultat.', (n) => [n]]];
const BLOCS = [['dire réponse', 'B'], ['mettre n à (n * n)', 'C'], ['mettre n à -4', 'P'], ['ajouter 4 à n', 'F'], ['ajouter réponse à n', 'L'], ['mettre n à 4', 'H'], ['mettre n à (n * 2)', 'S'], ['dire n', 'N'], ['ajouter n à n', 'R'], ['mettre n à (n * 4)', 'A'], ['ajouter -4 à n', 'O'], ['mettre n à (4 - n)', 'G']];
const ESSAIS = [-3, 5, 7].flatMap(n => [-2, 6, 11].map(r => [n, r]));
/** Ce que fait un bloc, sur un essai : ce qu'il dit, ou la nouvelle valeur de n. */
const fait = (b, n, r) => { const { V, dits } = joue(lis('demander « ? »\n' + b), { rep: [r], vars: { n } }); return dits.length ? JSON.stringify(dits) : V.n; }, traduit = ([, f]) => BLOCS.indexOf(seul(BLOCS, ([b]) => ESSAIS.every(([n, r]) => { const v = f(n, r); return fait(b, n, r) === (Array.isArray(v) ? JSON.stringify(v) : v); }), 'un bloc par phrase'));
export default { nom: 'Parlez-vous robot ?', reponse: 'FLACON', dur: 2, maths: ['traduire un programme de calcul en blocs'], mecanisme: 'traduire phrase par phrase', monde: 'une vieille bibliothèque vert bouteille, un robot traducteur à moustache et ses dictionnaires', source: '4e, chapitre 20',
  police: 'overpass', polices: ['abril-fatface', 'playfair-display'], C: { encre: '#20241f', mur: '#1f5046', mur2: '#183f38', bois: '#a5653a', bois2: '#7c4727', papier: '#fbf1d8', laiton: '#e8b14a', rouge: '#b93a3c', bleu: '#3f6f9e', fer: '#b9d0d6', fer2: '#8fb0ba', corr: '#c4123f' },
  NB: { mur: '#ffffff', mur2: '#e4e4e4', bois: '#ffffff', bois2: '#cccccc', papier: '#ffffff', laiton: '#ffffff', rouge: '#bbbbbb', bleu: '#dddddd', fer: '#ffffff', fer2: '#dddddd' },
  consigne: 'La variable n garde toujours le résultat. Pour chaque phrase, trouve le bloc qui fait exactement la même chose, et écris sa lettre.',
  pouce: '« réponse », c’est le nombre choisi au départ. Il ne change jamais ; n, si.',
  verifier: () => { const L = PHRASES.map(traduit); exige(new Set(L).size === 6, 'six blocs différents'); return L.map(i => BLOCS[i][1]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'abril-fatface', { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4.2), creme = nb ? '#111' : c('papier');
    let s = K.fond(c('mur'));
    // ── Les rayonnages, derrière le robot. ──
    const DOS = ['rouge', 'laiton', 'bleu', 'papier', 'fer2', 'rouge', 'papier', 'laiton', 'bleu', 'rouge', 'fer2', 'laiton'];
    const rayon = (x0, x1, y, h, g) => { let x = x0, q = '', i = g; while (x < x1 - 20) { const w = 26 + (i * 7 % 5) * 5, H = h - (i * 11 % 6) * 8; q += Fq(x, y - H, w, H, c(DOS[i % 12]), 3, ['#ffffff', '#dddddd', '#ffffff', '#c4c4c4'][i % 4], 3.2) + D(`M${x + 5} ${y - H + 16}h${w - 10}M${x + 5} ${y - H + 24}h${w - 10}`, 2.6); x += w + 1; i++; } return q + Fq(x0 - 14, y, x1 - x0 + 60, 16, c('bois'), 0); };
    s += C(K.r(-30, -30, 1110, 1640, c('mur'), 0, RIEN)) + rayon(668, 1062, 590, 118, 2) + rayon(668, 1062, 748, 122, 7);
    // ── Le titre, la consigne. ──
    s += K.t(66, 98, 'Parlez-vous robot ?', 84, { F: T, a: 'start', f: nb ? '#111' : c('laiton') }) + Fr(930, 96, 52, c('papier')) + K.ro(930, 96, 42, 'none', K.o(3)) + K.t(930, 99, K.n, 42, { F: T });
    s += K.consigne(66, 158, 918, 158, { z: 43, w: 600, lh: 1.2, v: 'center', f: creme });
    // ── L'exemple : une phrase déjà traduite. ──
    s += C(K.p(boite(63, 333, 938, 132, 8), '#000000', `${RIEN} opacity=".3"`)) + Fq(56, 326, 938, 132, c('papier'), 8) + K.t(76, 368, 'Choisir', 37, { F: 'playfair-display', w: 600, a: 'start' }) + K.t(76, 412, 'un nombre.', 37, { F: 'playfair-display', w: 600, a: 'start' }) + D('M276 390h30M294 378l13 12l-13 12', 5);
    s += dessine(K, 'demander « Un nombre ? »\nmettre n à réponse', 325, 335, 36).svg + K.g(866, 424, K.r(-117, -28, 234, 54, nb ? '#fff' : '#ffe58a', 6, K.o(3.4)) + signe(K, '*', -95, 0, 42) + K.t(-1, 2, 'veut dire', 36, { w: 700 }) + K.t(96, 3, '×', 48, { w: 700 }), 1, -1.5);
    // ── Le robot, accoudé à son dictionnaire. ──
    s += robot(826, 812) + feuillet();
    // ── Le dictionnaire des blocs : deux pages, douze articles. ──
    const y0 = 814, h = 77; s += C(K.r(28, y0 + 10, 1006, 6 * h + 34, '#0c2420', 14, `${RIEN} opacity=".5"`)) + Fq(24, y0, 1002, 6 * h + 32, c('rouge'), 12, '#c9c9c9') + F(`M32 ${y0 + 10}H530Q543 ${y0 + 12} 543 ${y0 + 22}Q543 ${y0 + 12} 556 ${y0 + 10}H1018V${y0 + 6 * h + 18}H556Q543 ${y0 + 20 + 6 * h} 543 ${y0 + 6 * h + 27}Q543 ${y0 + 20 + 6 * h} 530 ${y0 + 6 * h + 18}H32Z`, c('papier')) + D(`M543 ${y0 + 22}V${y0 + 6 * h + 26}`, 3.4);
    const bons = PHRASES.map(traduit); BLOCS.forEach(([b, l], i) => { const x = i < 6 ? 58 : 554, y = y0 + 11 + (i % 6 + .5) * h, P = lis(b), q = dessine(K, P, 0, 0, 36), k = bons.indexOf(i);
      s += pastille(K, x + 22, y, l, 27, { f: c('laiton'), z: 40 }) + K.g(x + 51, y - q.h / 2, q.svg) + (k >= 0 ? K.corr(K.r(x - 10, y - 37, q.w + 70, 74, 'none', 12, K.o(7, '', K.ROUGE))) : ''); });
    // ── Le meuble, et les cases en fiches de bibliothèque. ──
    s += C(K.r(-30, 1326, 1110, 320, c('bois'), 0, RIEN) + K.r(-30, 1326, 1110, 12, c('bois2'), 0, RIEN)) + (nb ? D('M-30 1326H1080', 4) : '');
    s += K.cases(1364, { cote: 108, jeu: 40, x: 566, z: 78, rx: 4, marque: 0, dessin: (x, y, q, i) => C(K.r(x + 6, y + 8, q, q, '#3d1f0f', 4, `${RIEN} opacity=".5"`)) + K.r(x, y, q, q, '#ffffff', 4, K.o(5)) + pastille(K, x, y + 1, i + 1, 26, { f: c('papier'), z: 38 }) });
    s += signes(K, 80, 1376, 44, (p) => F('M-20 -14Q-8 -20 0 -10Q8 -20 20 -14V12Q8 6 0 15Q-8 6 -20 12Z', p ? c(nb ? 'bois2' : 'laiton') : '#ffffff', p ? '#777777' : '#ffffff', 3.4) + D('M0 -10V15', 3), true);
    return s + K.pied({ z: 20, w: 500, f: creme });
    /** Le programme de calcul, sur un vieux feuillet. */
    function feuillet() { const x = 56, y = 472, w = 582, H = 330; let g = C(K.r(x + 7, y + 9, w, H, '#000', 6, `${RIEN} opacity=".3"`)) + Fq(x, y, w, H, c('papier'), 6);
      return g + PHRASES.map(([p], i) => { const Y = y + 32 + i * 53.5; return pastille(K, x + 36, Y, i + 1, 23, { f: E, t: '#ffffff', z: 36 }) + K.t(x + 72, Y, p, 37, { F: 'playfair-display', w: 600, a: 'start' }) + (i ? D(`M${x + 14} ${Y - 27}H${x + w - 14}`, 2, nb ? '#aaa' : '#d9c79c', '#aaaaaa') : ''); }).join(''); }
    /** Le robot traducteur, en buste : ses lunettes rondes, sa moustache en brosse, son livre. (x, y) : le milieu de la table. */
    function robot(x, y) { const A = c('fer'), B = c('fer2'), L = c('laiton'), R = c('rouge'); let g = '';
      g += F('M-132 14C-140 -70 -112 -112 -58 -120H58C112 -112 140 -70 132 14Z', c('bleu')) + F('M-34 -122L0 -52L34 -122Z', '#ffffff') + D('M0 -52V10', 3.4) + [-22, 2].map(b => K.ro(14, b, 5, L, K.o(2.6))).join('');
      g += Tb('M-22 -128H22M-22 -140H22', 9, B);
      g += Tb('M0 -296V-322', 6, B) + Fr(0, -330, 12, R) + [-1, 1].map(k => Fq(k > 0 ? 88 : -108, -240, 20, 52, L, 6)).join('');
      g += F(boite(-90, -296, 180, 148, 38), A) + C(K.p('M-66 -276Q-20 -288 30 -286', 'none', K.o(7, '', '#e6f1f3'))) + [[-76, -160], [76, -160]].map(([a, b]) => K.ro(a, b - 2, 4, B, K.o(2.2))).join('');
      g += [-1, 1].map(k => Fr(k * 38, -226, 33, '#ffffff') + K.ro(k * 38, -226, 26, 'none', K.o(3, '', nb ? '#111' : L)) + K.ro(k * 38 - 5, -216, 11, E, RIEN) + K.ro(k * 38 - 9, -220, 4, '#ffffff', RIEN)).join('') + D('M-8 -230Q0 -238 8 -230', 5) + D('M71 -226Q100 -190 92 -130Q84 -108 60 -96', 2.6, nb ? '#111' : L);
      g += D('M-62 -270q22 -10 44 2M62 -274q-22 -8 -44 4', 5) + F('M0 -188C-12 -198 -40 -196 -56 -176C-40 -180 -34 -168 -40 -160C-22 -158 -8 -164 0 -174C8 -164 22 -158 40 -160C34 -168 40 -180 56 -176C40 -196 12 -198 0 -188Z', '#5b3a24', '#777777') + D('M-9 -156h18', 4);
      g += F('M0 -120C-10 -134 -32 -138 -34 -122C-34 -106 -10 -108 0 -120C10 -108 34 -106 34 -122C32 -138 10 -134 0 -120Z', R);
      // Le livre ouvert, tenu à deux pinces.
      g += F('M-98 -58Q-46 -74 0 -52Q46 -74 98 -58V22H-98Z', R) + F('M-88 -64Q-44 -78 0 -56Q44 -78 88 -64V12Q44 0 0 18Q-44 0 -88 12Z', '#ffffff', '#ffffff', 3.4) + D('M0 -56V18', 3) + D('M-74 -48q28 -8 58 2M-74 -34q28 -8 58 2M-74 -20q28 -8 58 2M16 -46q30 -10 58 -2M16 -32q30 -10 58 -2M16 -18q30 -10 58 -2', 2.6, nb ? '#888' : '#b9a67c', '#888888');
      g += [-1, 1].map(k => F(`M${k * 128} -52C${k * 150} -30 ${k * 146} 4 ${k * 122} 6L${k * 100} -2V-30L${k * 112} -34Z`, A) + F(`M${k * 110} -42C${k * 88} -46 ${k * 76} -30 ${k * 82} -20L${k * 98} -22L${k * 94} -8L${k * 80} -10C${k * 78} 6 ${k * 100} 10 ${k * 112} -2Z`, L)).join('');
      return K.g(x, y, g, 1.02); } },
  etapes: ['« réponse » est le nombre de départ ; n est le résultat, il peut changer.', '1 : ajouter 4 à n (F) ; « mettre n à 4 » effacerait le résultat. 2 : ajouter « réponse » à n (L) ; ajouter n à n, ce serait doubler. 3 : n devient n × 4 (A). 4 : le carré de n est n × n (C). 5 : enlever 4, c’est ajouter −4 (O). 6 : dire n (N), pas « réponse ». Le mot : FLACON.'] };

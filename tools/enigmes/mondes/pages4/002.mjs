// LES VOILIERS — six papiers collés sur chaque voile ; on compte seulement les triangles. Le nombre (1 à 5) dit dans quelle case va la lettre du voilier ; le sixième bateau (6 triangles) ne sert pas.
// Un lecteur : quand les six lettres étaient celles du mot, on le trouvait en anagramme, sans compter. D'où un mot de cinq lettres et un N de trop.
// Le piège : ne reconnaître un triangle que lorsqu'il est « bien droit », ou compter les losanges et les demi-lunes. Toutes les voiles portent six papiers : une voile pleine ne trahit rien.
// L'unicité : verifier() compte les papiers à trois sommets francs (aucun angle sous 25°), exige les nombres 1 à 6 une fois chacun, garde les cinq premiers, et des papiers qui ne se touchent pas (deux triangles collés en feraient un troisième).
import { boules, etoile, pinceau } from '../outils-4A.mjs'; import { mesure } from '../maths.mjs';
// Les papiers : t… des triangles de toutes les tailles ; les autres ont quatre côtés, ou un bord rond.
const FORMES = { t1: [[0, -46], [46, 36], [-46, 36]], t2: [[-42, -44], [44, 40], [-42, 40]], t3: [[0, -52], [27, 40], [-27, 40]], t4: [[-50, 30], [50, 30], [22, -34]], t5: [[-46, -30], [48, -14], [-8, 44]], t6: [[-44, -36], [44, -36], [0, 42]],
  carre: [[-36, -36], [36, -36], [36, 36], [-36, 36]], barre: [[-48, -23], [48, -23], [48, 23], [-48, 23]], losange: [[0, -48], [38, 0], [0, 48], [-38, 0]], trapeze: [[-24, -32], [24, -32], [48, 32], [-48, 32]] };
const RONDS = { rond: 'M-40 0A40 40 0 1 1 40 0A40 40 0 1 1 -40 0Z', lune: 'M-46 -18H46A46 46 0 0 1 -46 -18Z' };
const PLACES = [[-64, -262], [64, -260], [-66, -160], [66, -160], [-64, -58], [64, -58]], TAILLE = .9;
// [lettre, x, base de la voile, échelle, les six papiers : [forme, tour en degrés]]
const VOILIERS = [['I', 204, 722, 1, [['t2', 0], ['rond', 0], ['t5', 0], ['t3', 0], ['barre', -14], ['t1', 180]]], ['P', 525, 712, 1, [['carre', 8], ['losange', 0], ['rond', 0], ['lune', 0], ['t4', 0], ['trapeze', 0]]],
  ['N', 846, 722, 1, [['t1', 0], ['t4', 180], ['t2', 90], ['t5', 90], ['t3', 180], ['t6', 14]]], ['U', 204, 1162, 1, [['t3', 12], ['carre', 0], ['t6', 0], ['trapeze', 180], ['t2', 180], ['rond', 0]]],
  ['L', 525, 1180, 1, [['lune', 180], ['t1', 0], ['barre', 80], ['t5', 40], ['carre', 18], ['losange', 90]]], ['E', 846, 1162, 1, [['t6', 0], ['t2', 270], ['rond', 0], ['t3', 0], ['t1', 12], ['t4', 0]]]];
const tourne = (Q, a) => Q.map(([x, y]) => [x * Math.cos(a * Math.PI / 180) - y * Math.sin(a * Math.PI / 180), x * Math.sin(a * Math.PI / 180) + y * Math.cos(a * Math.PI / 180)]);
const triangles = (V) => V[4].filter(([f]) => FORMES[f]?.length === 3 && [0, 1, 2].every(i => mesure(FORMES[f][i], FORMES[f][(i + 1) % 3], FORMES[f][(i + 2) % 3]) > 25)).length;
export default { nom: 'Les voiliers', reponse: 'PLUIE', dur: 1, maths: ['reconnaître un triangle', 'dénombrer'], mecanisme: 'compter les triangles d’une voile', monde: 'une régate en papier déchiré, la mer à grands aplats', source: 'classe 2',
  police: 'poppins', polices: ['londrina-solid'], C: { encre: '#0d2f4f', ciel: '#ffe3bd', soleil: '#ff7a59', mer1: '#a5dcd3', mer2: '#5fbfc4', mer3: '#2b95ab', mer4: '#0f6488', mer5: '#0b3f63', voile: '#fffaf0', moutarde: '#f5b335', corr: '#d1204e' },
  NB: { ciel: '#ffffff', soleil: '#ffffff', mer1: '#ffffff', mer2: '#ffffff', mer3: '#ffffff', mer4: '#ffffff', mer5: '#ffffff', voile: '#ffffff', moutarde: '#e3e3e3' },
  consigne: 'Compte les triangles de chaque voile. Écris la lettre du bateau sous ce nombre. Un bateau ne sert pas.', pouce: 'Un triangle a trois côtés bien droits. Il peut être penché, ou la pointe en bas.',
  verifier: () => { const R = {}; for (const V of VOILIERS) { const n = triangles(V); if (R[n]) throw new Error('deux voiles à ' + n); R[n] = V[0]; if (V[4].length !== 6) throw new Error('six papiers par voile');
    const P = V[4].map(([f, a], i) => (FORMES[f] ? tourne(FORMES[f], a) : [0, 1, 2, 3, 4, 5, 6, 7].map(k => [44 * Math.cos(k * Math.PI / 4), 44 * Math.sin(k * Math.PI / 4)])).map(([x, y]) => [x * TAILLE + PLACES[i][0], y * TAILLE + PLACES[i][1]])); for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) for (const p of P[i]) for (const q of P[j]) if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 10) throw new Error('deux papiers se touchent, voile ' + V[0]); }
    return [1, 2, 3, 4, 5, 6].map(n => { if (!R[n]) throw new Error('aucune voile à ' + n); return R[n]; }).slice(0, 5).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, G = 'londrina-solid', n1 = K.n1, rien = '';
    // Un papier déchiré : son ombre, sa tranche blanche, puis la couleur, qui ne suit pas tout à fait le même bord. Sur la photocopie : un contour qui tremble.
    const dech = (d, f, o = {}) => nb ? K.avec(K.fx.rugueux(5, .04, o.g || 1), K.p(d, o.nb || '#ffffff', K.o(o.e || 3.6))) : (o.plat ? '' : K.avec(K.fx.rugueux(o.b || 8, .035, 2), K.p(d, '#0a2c48', `opacity=".28" transform="translate(${o.dx ?? 4} ${o.dy ?? 7})"`))) + K.avec(K.fx.rugueux(o.b || 8, .035, 2), K.p(d, '#ffffff', K.o(o.t || 9, '', '#ffffff'))) + K.avec(K.fx.rugueux((o.b || 8) * .8, .05, 6), K.p(d, f, rien));
    let s = K.fond(nb ? '#fff' : c('ciel'));
    // Le ciel : le soleil en papier corail, deux nuages, deux mouettes.
    s += dech('M700 150A168 168 0 1 0 1036 150A168 168 0 1 0 700 150Z', c('soleil'), { b: 10, e: 4 }) + dech('M752 150A116 116 0 1 0 984 150A116 116 0 1 0 752 150Z', '#ffb08f', { plat: 1, t: 3 });
    s += K.t(868, 138, K.n, 128, { F: G, w: 900, f: nb ? '#111' : '#a5301c' });
    // Trois petits voiliers pliés pour la difficulté : des coques rondes, aucune voile pointue.
    s += K.points(812, 226, { pas: 56, signe: (x, y, p) => K.g(x, y, K.p('M-22 6H22Q16 22 0 22Q-16 22 -22 6ZM-3 2V-24Q18 -18 16 2Z', p ? (nb ? '#111' : c('encre')) : nb ? '#fff' : '#ffd9c7', K.o(3.4, '', nb ? '#111' : E))) });
    s += dech('M-60 520C-60 470 20 448 44 486C70 462 112 480 106 512C130 516 128 548 100 548H-60Z', '#fffdf6', {}) + dech('M1110 470C1080 440 1030 440 1016 470C984 456 950 476 958 506C930 510 932 540 960 540H1110Z', '#fffdf6', {});
    // Le titre, lettres blanches déchirées sur un ruban de nuit.
    s += dech('M-40 62L330 50L650 60L684 74L672 176L690 190L340 200L-40 194Z', c('mer5'), { b: 9 }) + K.t(76, 124, 'Les voiliers', 132, { F: G, w: 900, a: 'start', f: nb ? '#111' : '#fff6e2' });
    // La consigne, sur une bande de papier blanc.
    const mouette = (x, y, k, a = 0) => K.g(x, y, K.p('M-44 -6C-30 -26 -12 -22 0 -4C12 -22 30 -26 44 -6C28 -14 14 -8 4 8Q0 12 -4 8C-14 -8 -28 -14 -44 -6Z', '#fff', K.o(3.4)), k, a);
    // ── La mer : une bande par rangée, chacune cache le bas des coques qu'elle porte. ──
    const vague = (y, a, l, ph, f, g) => { let d = `M-60 ${y}`; for (let x = -60, i = 0; x < 1110; x += l, i++) d += `q${l / 4} ${-a} ${l / 2} 0t${l / 2} 0`; return K.g(ph, 0, dech(d + 'V1700H-60Z', c(f), { g, b: 9, dy: -7, dx: 0, e: 4 })); };
    // Un voilier : le mât, la voile presque carrée (surtout pas triangulaire), ses six papiers, la coque et sa lettre.
    const COUL = ['#ff7a59', '#2b95ab', '#f5b335', '#0d3f63', '#e4577c', '#5fbfc4'], GRIS = ['#ffffff', '#e2e2e2', '#ffffff', '#cfcfcf', '#ffffff', '#efefef'];
    const voilier = ([l, x, y, k, P], n) => K.g(x, y, K.p('M-5 74V-348Q0 -356 6 -348V74Z', nb ? '#fff' : '#8a4a2f', nb ? K.o(3.4) : '')
      + (n < 2 ? '' : dech(`M6 -346C34 -362 54 -330 86 -346L88 -318C58 -304 34 -334 6 -318Z`, COUL[(n * 2 + 1) % 6], { b: 5, t: 5, nb: '#ddd' }))
      + dech('M-126 -312C-60 -326 60 -326 126 -312C142 -220 142 -90 126 -6C60 4 -60 4 -126 -6C-142 -90 -142 -220 -126 -312Z', c('voile'), { b: 7 })
      + P.map(([f, a], i) => K.g(PLACES[i][0], PLACES[i][1] + 1, nb ? K.p(RONDS[f] || 'M' + FORMES[f].map(p => p.join(' ')).join('L') + 'Z', GRIS[(i + n) % 6], K.o(4)) : K.avec(K.fx.rugueux(4, .06, 3), K.p(RONDS[f] || 'M' + FORMES[f].map(p => p.join(' ')).join('L') + 'Z', COUL[(i * 5 + n * 2 + (i > 2 ? 1 : 0)) % 6], rien)), TAILLE, a)).join('')
      + dech('M-150 12C-80 26 80 26 152 10C146 60 124 96 92 104H-94C-124 96 -144 60 -150 12Z', ['#0d3f63', '#e4577c', '#c64a34', '#0f6488', '#f5b335', '#0d3f63'][n], { b: 7 }) + (nb ? '' : K.avec(K.fx.rugueux(5, .06, 4), K.p('M-144 28C-80 42 80 42 146 26L142 41C80 56 -80 56 -139 43Z', '#fffaf0', 'opacity=".9"')))
      + dech('M-42 48A42 42 0 1 0 42 48A42 42 0 1 0 -42 48Z', '#ffffff', { b: 5, t: 3 }) + K.t(0, 51, l, 62, { w: 700 }) + K.corr(K.ro(102, 48, 35, '#fff', K.o(6, '', K.ROUGE)) + K.t(102, 50, triangles([0, 0, 0, 0, P]), 54, { w: 700, f: K.ROUGE })), k);
    s += vague(626, 14, 260, -30, 'mer1', 1) + VOILIERS.slice(0, 3).map(voilier).join('') + vague(826, 14, 230, -10, 'mer2', 2) + vague(1030, 16, 280, -60, 'mer3', 3) + VOILIERS.slice(3).map((v, i) => voilier(v, i + 3)).join('') + vague(1274, 14, 240, -20, 'mer4', 4);
    s += dech('M58 208L400 202L684 206L690 296L682 390L380 396L56 390L62 290Z', '#ffffff', { b: 6, nb: '#fff' }) + K.consigne(84, 198, 590, 200, { z: 42, lh: 1.04, w: 500, v: 'center' });
    s += mouette(742, 350, .9, -10) + mouette(968, 356, .7, 8);
    // Les cases : des carrés de papier blanc, sous leur nombre de triangles.
    const X = (i) => 193 + i * 166;
    s += VOILIERS.slice(1).map((_, i) => K.t(X(i) - 20, 1324, i + 1, 56, { w: 700, f: nb ? '#111' : '#ffffff' }) + K.p(`M${X(i) + 26} 1302l22 38h-44Z`, nb ? '#fff' : c('moutarde'), nb ? K.o(3.6) : K.o(4, '', '#ffffff'))).join('');
    s += nb ? '' : K.grain(.1, '#0a2c48', { fin: .7 });
    return s + K.cases(1356, { cote: 116, jeu: 50, dessin: (x, y, k) => nb ? K.r(x, y, k, k, '#fff', 4, K.o(3.6)) : K.avec(K.fx.rugueux(6, .05, 5), K.r(x, y, k, k, '#fffdf6', 3, '')) }) + K.pied({ z: 20, w: 500, f: nb ? '#111' : '#fff6e2' }); },
  etapes: ['On ne garde que les papiers à trois côtés. Les losanges et les carrés en ont quatre, et la demi-lune a un bord rond.', 'La voile qui a un seul triangle donne P, celle qui en a deux donne L… Celle qui en a six ne sert pas.', 'Des voiles en papier : gare à la pluie !'] };

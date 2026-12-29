// PLUS OU MOINS ? — six portillons de métro ; sur chaque écran, un produit de deux relatifs aux nombres pénibles. On ne calcule pas : même signe, on passe à droite (+) ; signes contraires, à gauche (−). La lettre est sur le battant.
// Les pièges : la règle de la somme (« −47 et −0,8 : c'est négatif » ; « (−9) × 14 : le plus grand est positif »). Unicité : verifier() recalcule chaque écran ÉCRIT et lit le battant de ce signe ;
// les 64 suites de portes ont été passées au dictionnaire : aucune autre ne fait un mot.
import { RIEN, crayon, etoile, exige, lire, suite } from '../outils-7-01.mjs';
const PORTILLONS = [['(−47) × (−0,8)', 'S', 'P'], ['(−312) × 5,6', 'O', 'A'], ['(−9) × 140', 'I', 'E'], ['38 × 7,5', 'M', 'V'], ['64 × (−2,3)', 'R', 'L'], ['(−1,9) × (−75)', 'U', 'E']];
export default { nom: 'Plus ou moins ?', reponse: 'POIVRE', dur: 1, maths: ['signe du produit de deux nombres relatifs'], mecanisme: 'deux portes par produit, un signe', monde: 'un couloir de métro à minuit, une effraie contrôleuse et six portillons', source: '4e, chapitre 1',
  police: 'overpass', polices: ['limelight'], C: { encre: '#0e2229', mur: '#1d5a63', mur2: '#28707a', creme: '#fff4dc', jaune: '#ffc53d', rouge: '#ee5a36', bleu: '#1d3f8a', plume: '#c98a4b', corr: '#d4145f' },
  NB: { mur: '#ffffff', mur2: '#ffffff', creme: '#ffffff', jaune: '#ffffff', rouge: '#dddddd', bleu: '#ffffff', plume: '#d5d5d5' },
  consigne: 'Chaque produit est-il positif ou négatif ? Regarde seulement les signes : aucun calcul ! Pousse la porte + ou la porte − et écris sa lettre.',
  pouce: 'Deux facteurs de même signe : que dire de leur produit ? Et de signes contraires ?',
  verifier: () => PORTILLONS.map(([s, m, p]) => { const v = lire(s); exige(v, 'un produit nul'); return v < 0 ? m : p; }).join(''),
  marque: (K, i) => K.t(0, 0, i + 1, 40, { w: 800, f: K.nb ? '#111' : K.c('jaune') }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, L = 'limelight', { F, Fr, Fq, C, D } = crayon(K, 4.5), CL = nb ? '#111' : c('creme');
    let s = K.fond(nb ? '#fff' : c('mur'));
    // Le mur carrelé en losange, la voûte et ses deux lampes : rien à compter.
    s += C(`<rect x="-30" y="-30" width="1110" height="1640" fill="${K.motif('carreaux', 56, 56, `<rect width="56" height="56" fill="#1d5a63"/><path d="M0 0H56V56" fill="none" stroke="#17505a" stroke-width="3"/>`, 45)}"/>`);
    s += C(K.p('M640 -40H1090V700H640Z', K.degrade('halo', [[0, '#ffe9a8', .55], [1, '#ffe9a8', 0]], 'rond'), RIEN));
    // ── La plaque émaillée : le titre. ──
    s += Fq(56, 52, 622, 190, c('bleu'), 14) + K.r(68, 64, 598, 166, 'none', 8, K.o(4, '', CL)) + K.t(367, 114, 'Plus ou', 80, { F: L, f: CL }) + K.t(272, 190, 'moins ?', 80, { F: L, f: CL });
    s += Fr(480, 188, 30, c('creme')) + K.t(480, 191, K.n, 36, { w: 800, f: '#111' }) + K.points(542, 188, { pas: 40, signe: (x, y, p) => K.p(etoile(x, y, 19, 5, .48), p ? (nb ? '#444' : c('jaune')) : 'none', K.o(3, '', nb ? '#111' : c('jaune'))) });
    s += K.consigne(66, 256, 582, 330, { z: 42, w: 600, lh: 1.2, v: 'top', f: CL });
    // ── La contrôleuse, dans sa guérite. ──
    s += K.g(842, 622, effraie(K)) + K.g(586, 634, souris(K));
    // ── Les six portillons. ──
    PORTILLONS.forEach(([t, m, p], i) => { const x = 66 + (i % 2) * 472, y = 636 + Math.floor(i / 2) * 226; s += portillon(K, x, y, i + 1, t, m, p, i); });
    // ── Le quai : la bande jaune, les cases. ──
    s += Fq(-40, 1310, 1130, 320, nb ? '#fff' : '#12333c', 0) + C(K.r(-40, 1310, 1130, 12, c('jaune'), 0, RIEN));
    s += K.cases(1372, { cote: 108, jeu: 32, z: 84, rx: 10, marque: 24, f: K.ROUGE });
    return s + K.pied({ z: 21, w: 600, f: CL }); },
  etapes: ['Même signe : produit positif. Signes contraires : produit négatif. La taille des nombres ne change rien.', '1 : (−47) et (−0,8), deux négatifs, donc + (P). 2 : signes contraires, donc − (O). 3 : signes contraires, donc − (I). 4 : deux positifs, donc + (V). 5 : signes contraires, donc − (R). 6 : deux négatifs, donc + (E).', 'Et voilà le POIVRE !'] };
/** Un portillon : l'écran et son produit ; à gauche la porte −, à droite la porte +. */
function portillon(K, x, y, n, t, m, p, i) { const nb = K.nb, c = K.c, { Fq, Fr, D, C } = crayon(K, 4), W = 446; let s = '';
  const battant = (X, signe, l, bon) => { const f = signe === '+' ? c('jaune') : c('rouge'); return Fq(X, y + 82, 176, 118, c('creme'), 10) + K.p(`M${X} ${y + 92}q0 -10 10 -10h156q10 0 10 10v108h-176Z`, 'none', RIEN) + Fq(X, y + 82, 66, 118, f, 10, signe === '+' ? '#ffffff' : '#dddddd') + D(signe === '+' ? `M${X + 15} ${y + 141}h36M${X + 33} ${y + 123}v36` : `M${X + 15} ${y + 141}h36`, 10) + K.t(X + 121, y + 145, l, 76, { w: 800 }) + (bon ? K.corr(K.r(X + 70, y + 88, 102, 106, 'none', 10, K.o(8, '', K.ROUGE))) : ''); };
  const v = lire(t); s += [0, 212, 424].map(d => Fq(x + d - (d ? 0 : 0), y + 60, 22, 146, nb ? '#fff' : '#0f3a43', 4, '#eeeeee')).join('');
  s += battant(x + 29, '−', m, v < 0) + battant(x + 241, '+', p, v > 0);
  return s + Fq(x, y, W, 70, nb ? '#fff' : '#0e2229', 14) + Fr(x + 38, y + 35, 25, c('jaune')) + K.t(x + 38, y + 37, n, 36, { w: 800, f: '#111' }) + K.t(x + 256, y + 38, t, 44, { w: 700, f: nb ? '#111' : c('creme') }); }
/** L'effraie contrôleuse : casquette, vareuse à boutons, sifflet au bec. Ses pattes en (0, 0), haute de 540. */
function effraie(K) { const nb = K.nb, c = K.c, { F, Fr, Fv, Fq, C, D, T } = crayon(K, 4.5), P = c('plume'), B = nb ? '#ffffff' : '#fff8ea', V = nb ? '#ffffff' : '#24489c', V2 = nb ? '#eeeeee' : '#18326f', J = c('jaune');
  let s = '';
  // La queue, les pattes, les ailes, puis la vareuse.
  s += F('M-34 -60L-46 -6L0 -22L46 -6L34 -60Z', P, '#d5d5d5');
  s += [-1, 1].map(g => D(`M${g * 40} -50V-8`, 14, nb ? '#111' : '#0e2229') + D(`M${g * 40} -50V-8`, 7, '#ffb53a', '#ffffff') + F(`M${g * 40 - 28} 2q4 -20 16 -14q12 -12 24 0q12 -6 16 14Z`, '#ffb53a')).join('');
  s += F('M-104 -330C-150 -250 -150 -110 -96 -54C-40 -26 40 -26 96 -54C150 -110 150 -250 104 -330Z', V, '#ffffff');
  s += F('M-48 -338L0 -262L48 -338Z', B) + D('M0 -262V-40', 4) + F('M-62 -342L-6 -254L-44 -236L-86 -326Z', V2, '#eeeeee') + F('M62 -342L6 -254L44 -236L86 -326Z', V2, '#eeeeee');
  s += [-1, 1].map(g => [-196, -146, -96].map(y => Fr(g * 30, y, 9, J, '#ffffff', 3)).join('')).join('');
  // L'aile de gauche salue l'heure de fermeture, l'aile de droite tient la lanterne.
  s += F('M-112 -314C-168 -290 -176 -190 -150 -108C-138 -118 -134 -126 -128 -142C-122 -126 -116 -122 -106 -118C-104 -190 -104 -250 -112 -314Z', P, '#d5d5d5') + D('M-146 -232q14 12 32 10M-148 -188q16 12 38 8', 3.5, '#7b4a21', '#777777') + F('M-116 -318C-168 -300 -174 -262 -172 -226Q-138 -206 -104 -220Z', V, '#ffffff') + D('M-171 -238Q-138 -218 -105 -232', 6, '#ffc53d', '#111111');
  s += K.g(142, -196, F('M-24 0H24L34 78H-34Z', nb ? '#fff' : '#fff2b8') + F('M-28 0Q-28 -26 0 -26T28 0Z', V2, '#dddddd') + Fq(-38, 78, 76, 16, V2, 4, '#dddddd') + F('M0 66C-20 50 -12 34 0 16C12 34 20 50 0 66Z', nb ? '#fff' : '#ff9a2e') + D('M-18 -30C-18 -58 18 -58 18 -30', 5));
  s += F('M112 -314C160 -300 178 -262 166 -238C158 -224 140 -226 130 -238C118 -216 110 -214 104 -220Z', V, '#ffffff') + F('M168 -254C184 -238 172 -214 152 -218C138 -222 136 -238 130 -240Q150 -224 168 -254Z', P, '#d5d5d5');
  // La tête : le masque en cœur, deux grands yeux noirs aux paupières lourdes.
  s += F('M-128 -414C-132 -500 -70 -520 0 -520S132 -500 128 -414C126 -350 70 -318 0 -318S-126 -350 -128 -414Z', P, '#d5d5d5');
  s += F('M0 -472C-34 -514 -108 -492 -106 -414C-104 -360 -44 -330 0 -330S104 -360 106 -414C108 -492 34 -514 0 -472Z', B);
  s += [-1, 1].map(g => K.ro(g * 50, -410, 34, nb ? '#fff' : '#f3c987', RIEN) + Fr(g * 50, -408, 27, '#0e2229', '#111111') + K.ro(g * 50 + 10, -414, 9, '#fff', RIEN) + K.ro(g * 50 - 9, -398, 4.5, '#fff', RIEN) + F(`M${g * 50 - 33} -416C${g * 50 - 31} -452 ${g * 50 + 31} -452 ${g * 50 + 33} -416Q${g * 50} -434 ${g * 50 - 33} -416Z`, '#e2a565', '#eeeeee', 4)).join('');
  s += F('M-13 -398Q0 -412 13 -398L0 -362Z', '#ffb53a') + D('M0 -470V-412', 3.5, '#d9b98a', '#999999');
  // La casquette.
  s += F('M-118 -470C-150 -520 -120 -566 0 -566S150 -520 118 -470Q0 -500 -118 -470Z', V, '#ffffff') + F('M-118 -470Q0 -502 118 -470L112 -446Q0 -478 -112 -446Z', J) + F('M-112 -446Q0 -480 112 -446Q70 -426 0 -428T-112 -446Z', V2, '#dddddd') + K.p(etoile(0, -522, 21, 5, .48), nb ? '#fff' : J, K.o(3.4));
  return s; }

/** La resquilleuse : une souris sur la pointe des pattes, valise à la main. Ses pattes en (0, 0). */
function souris(K) { const nb = K.nb, { F, Fr, Fq, D } = crayon(K, 4), G = '#c9d3d6';
  return D('M40 -22C70 -20 74 -44 98 -40', 9, nb ? '#111' : '#0e2229') + D('M40 -22C70 -20 74 -44 98 -40', 3.5, '#f0a8a0', '#ffffff') + F('M-28 -6C-36 -44 -14 -64 14 -62C42 -58 52 -30 42 -8Q8 4 -28 -6Z', G) + D('M-14 -4L-26 2M26 -4L38 2', 8, nb ? '#111' : '#0e2229')
    + Fr(6, -96, 17, G) + F('M-50 -66C-44 -92 -16 -98 4 -84C18 -72 12 -48 -8 -44C-26 -44 -46 -52 -50 -66Z', G) + Fr(0, -92, 17, '#f0a8a0', '#ffffff') + Fr(-52, -65, 6, '#ee5a36', '#111111', 3) + K.ro(-24, -74, 6, K.encre, RIEN) + K.ro(-22, -76, 2, '#fff', RIEN) + D('M-46 -56l-22 4M-44 -52l-18 10', 2.5) + F('M-34 -90L-30 -112C-20 -122 0 -116 -4 -100L-2 -88Q-20 -96 -34 -90Z', '#ee5a36', '#dddddd', 3.6) + D('M-44 -88Q-18 -102 10 -84', 6)
    + D('M-10 -34Q-26 -30 -40 -32', 8, nb ? '#111' : '#0e2229') + Fq(-68, -30, 40, 28, '#ffc53d', 4) + D('M-56 -31q0 -8 8 -8t8 8', 3.5); }

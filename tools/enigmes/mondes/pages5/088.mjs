// LES AIGUILLES — douze heures piles, une lettre à chaque heure. Un angle (ou sa nature, ou son supplémentaire) et un côté du cadran désignent une heure, donc une lettre.
// Les pièges : se tromper de côté (4 h et 8 h font toutes deux 120°), lire 60° là où l'on demande son supplémentaire. Aucune de ces erreurs ne donne un mot.
// Unicité : verifier() mesure, sur les aiguilles telles que le cadran les tracerait, l'angle de chacune des douze heures piles, et exige une seule heure par ligne du programme.
import { mesure } from '../maths.mjs';
import { aplats, M, RIEN, secteur, vers } from '../outils-5-09.mjs';
const C0 = [525, 652], LETTRES = ['I', 'A', 'R', 'L', 'M', 'O', 'T', 'E', 'U', 'A', 'N', 'S'];   // à midi, 1 h, 2 h… 11 h
const cap = (h) => 90 - 30 * h, angleA = (h) => mesure(vers(C0, cap(0), 100), C0, vers(C0, cap(h), 100)), cote = (h) => { const x = vers(C0, cap(h), 100)[0] - C0[0]; return Math.abs(x) < .01 ? 0 : Math.sign(x); };
// Le programme du carillon : ce qui est écrit, l'angle que cela veut dire, le côté de la petite aiguille (1 : à droite, -1 : à gauche, 0 : ni l'un ni l'autre).
const PROG = [['120°', 120, 1], ['angle droit', 90, -1], ['supplémentaire de 120°', 180 - 120, 1], ['angle plat', 180, 0], ['150°', 150, -1], ['30°', 30, 1], ['supplémentaire de 60°', 180 - 60, -1]];
const heure = ([t, v, s]) => { const L = [...Array(12).keys()].filter(h => Math.abs(angleA(h) - v) < .01 && cote(h) === s); if (L.length !== 1) throw new Error(`${L.length} heures pour « ${t} »`); return L[0]; };
export default { nom: 'Les aiguilles', reponse: 'MARTEAU', dur: 2, maths: ['angles d’une horloge, supplémentaires, nature d’un angle'], mecanisme: 'de l’angle à l’heure pile', monde: 'un beffroi de pierre, son grand cadran doré et ses deux automates sonneurs de cloches', source: '5e, chapitre 9',
  police: 'stix-two-text', polices: ['grenze-gotisch'], C: { encre: '#22293b', pierre: '#e9dcc0', ardoise: '#31526e', or: '#e0a62f', brique: '#b3482b', creme: '#fffaec', corr: '#c0124a' }, NB: { pierre: '#ffffff', ardoise: '#ffffff', or: '#ffffff', brique: '#ffffff', creme: '#ffffff' },
  consigne: 'À 3 h pile, les deux aiguilles font un angle de 90°. Pour chaque angle du tableau, trouve l’heure pile et écris sa lettre.', pouce: 'Un tour, c’est 360°. Combien de degrés d’une heure à la suivante ?',
  verifier: () => PROG.map(p => LETTRES[heure(p)]).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { F, R, V, Q, T, L, D } = aplats(K, { trait: 4, nb: 4 }), G = 'grenze-gotisch', n1 = K.n1, q = K.alea(88);
    let s = K.fond(nb ? '#fff' : c('pierre'));
    // ── Les pierres du beffroi. ──
    for (let j = 0; j < 23; j++) for (let i = -1; i < 8; i++) { const h = 72, w = 152, x = i * w + (j % 2) * 76 - 20, y = j * h - 40, f = ['#e9dcc0', '#e3d4b4', '#eee3cb', '#dfcfad'][Math.floor(q(0, 4))]; s += K.r(x + 2, y + 2, w - 4, h - 4, nb ? '#fff' : f, 6, nb ? K.o(1.8, '', '#d8d8d8') : RIEN) + (nb ? '' : K.p(`M${x + 8} ${y + h - 5}H${x + w - 6}V${y + 10}`, 'none', K.o(3, 'opacity=".5"', '#c9b68e'))); }
    // ── Les deux niches et leurs automates. ──
    const niche = (x) => F(`M${x - 84} 936V520C${x - 84} 440 ${x - 40} 408 ${x} 380C${x + 40} 408 ${x + 84} 440 ${x + 84} 520V936Z`, '#31526e', '#ffffff', 5) + D(K.p(`M${x - 84} 936V520C${x - 84} 440 ${x - 40} 408 ${x} 380C${x - 26} 420 ${x - 58} 450 ${x - 58} 530V936Z`, '#22394f', RIEN)) + Q(x - 98, 926, 196, 26, '#d2bf95', 4, '#e6e6e6', 5);
    s += niche(136) + niche(914) + K.g(130, 926, chevalier(K, F, R, L, Q)) + K.g(920, 926, dame(K, F, R, L, Q));
    // ── Le cadran. ──
    const [X, Y] = C0; s += D(K.ro(X + 5, Y + 10, 292, '#8d7a4f', 'stroke="none" opacity=".45"')) + K.ro(X, Y, 288, nb ? '#fff' : c('or'), K.o(6)) + K.ro(X, Y, 270, nb ? '#fff' : c('ardoise'), K.o(4)) + K.ro(X, Y, 176, nb ? '#fff' : c('creme'), K.o(5));
    s += K.suite(48, i => { const a = i * 7.5, g = i % 4 === 0; return `<path d="M${M(vers(C0, a, g ? 158 : 166))}L${M(vers(C0, a, 175))}" ${K.o(g ? 6 : 2.6)}/>`; }).join('');
    s += D(K.suite(12, i => { const a = i * 30 + 15; return K.g(...vers(C0, a, 223), K.p('M0 -30C10 -12 10 12 0 30C-10 12 -10 -12 0 -30ZM-15 0L0 -7L15 0L0 7Z', '#e0a62f', RIEN), 1, -a + 90); }).join(''));
    s += D(K.suite(12, i => { const a = i * 30; return K.p(secteur(C0, 120, a - 4, a + 4), '#f1e3bd', RIEN); }).join('')) + (nb ? '' : K.ro(X, Y, 60, '#f6ecd0', RIEN));
    // Trois heures : l'exemple, avec son angle droit.
    s += K.p(`M${X} ${Y - 46}H${X + 46}V${Y}`, 'none', K.o(4.6)) + K.t(X + 84, Y - 74, '90°', 44, { w: 800 });
    const aiguille = (a, l, w, f) => K.g(X, Y, F(`M${-w} 26L${-w * .7} ${-l * .55}L${-w * 1.5} ${-l * .68}L0 ${-l}L${w * 1.5} ${-l * .68}L${w * .7} ${-l * .55}L${w} 26Q0 40 ${-w} 26Z`, f, f === '#22293b' ? '#777777' : '#ffffff', 4), 1, 90 - a);
    s += aiguille(cap(3), 106, 9, '#b3482b') + aiguille(cap(0), 160, 9, '#22293b') + K.ro(X, Y, 15, nb ? '#fff' : c('or'), K.o(4.6));
    s += LETTRES.map((l, h) => { const P = vers(C0, cap(h), 223); return K.ro(...P, 37, nb ? '#fff' : c('creme'), K.o(4.6)) + K.t(P[0], P[1] + 1, l, 50, { w: 900 }); }).join('');
    // La solution : les heures trouvées.
    s += K.corr(PROG.map((p, i) => { const h = heure(p), P = vers(C0, cap(h), 223), O = vers(C0, cap(h), 140); return `<path d="M${M(C0)}L${M(vers(C0, cap(h), 116))}" ${K.o(7, 'opacity=".8"', K.ROUGE)}/>` + K.ro(...P, 41, 'none', K.o(9, '', K.ROUGE)) + K.ro(...O, 24, '#fff', K.o(4, '', K.ROUGE)) + K.t(O[0], O[1] + 1, i + 1, 37, { w: 900, f: K.ROUGE }); }).join(''));
    // ── Le titre sur son ruban, le numéro, les cloches de la difficulté. ──
    s += F('M-20 74L70 60V176L-20 190L18 128ZM1070 74L980 60V176L1070 190L1032 128Z', '#8e3520', '#dddddd', 5) + F('M52 44Q525 8 998 44V172Q525 136 52 172Z', c('brique'), '#ffffff', 5);
    // Hors du contrôle : la boîte de cette gothique est moitié plus haute que ses lettres, qui, elles, tiennent dans le ruban.
    s += K.decor(K.t(440, 95, 'Les aiguilles', 118, { F: G, w: 800, f: nb ? '#111' : c('creme') }));
    s += K.ro(856, 93, 42, nb ? '#fff' : c('or'), K.o(4.4)) + K.t(856, 95, K.n, 48, { w: 900 }) + K.points(0, 0, { signe: (x, y, p) => { const i = Math.round(x / 24), xx = 918 + (i % 2) * 34 - (i === 2 ? 0 : 0), yy = [76, 76, 116][i], X2 = i === 2 ? 935 : xx; return K.g(X2, yy + 4, K.p('M-14 11C-8 5 -10 -15 0 -16C10 -15 8 5 14 11Z', p ? nb ? '#111' : c('or') : nb ? '#fff' : '#8e3520', K.o(3)) + K.ro(0, 13, 3.4, p ? nb ? '#111' : c('or') : nb ? '#fff' : '#8e3520', K.o(2.4)), .95); } });
    s += K.r(66, 196, 918, 158, nb ? '#fff' : c('creme'), 10, K.o(4)) + K.consigne(84, 200, 882, 150, { z: 42, w: 700, lh: 1.12, a: 'center', v: 'center' });
    // ── Le programme du carillon. ──
    const YP = 960; s += K.r(48, YP, 954, 270, nb ? '#fff' : c('creme'), 10, K.o(5)) + K.p(`M50 ${YP + 56}V${YP + 12}Q50 ${YP + 2} 60 ${YP + 2}H990Q1000 ${YP + 2} 1000 ${YP + 12}V${YP + 56}Z`, nb ? '#eeeeee' : '#f0c766', RIEN) + K.p(`M48 ${YP + 56}H1002M48 ${YP + 215}H1002M525 ${YP}V${YP + 215}`, 'none', K.o(3.6));
    s += K.t(286, YP + 30, 'petite aiguille à gauche', 39, { w: 700 }) + K.t(764, YP + 30, 'petite aiguille à droite', 39, { w: 700 });
    s += [-1, 1, 0].map(sd => PROG.map((p, i) => [p, i]).filter(([p]) => p[2] === sd).map(([[t], i], j) => { const x = sd < 0 ? 84 : sd > 0 ? 561 : 420, y = sd ? YP + 84 + j * 51 : YP + 243; return K.ro(x, y, 23, nb ? '#fff' : '#f0c766', K.o(3.4)) + K.t(x, y + 1, i + 1, 36, { w: 700 }) + K.t(x + 34, y + 1, t, 38, { w: 600, a: 'start', ls: -.6 }); }).join('')).join('');
    // ── Les sept cloches. ──
    s += K.p('M-40 1486H1090V1640H-40Z', nb ? '#fff' : '#31526e', RIEN) + K.li(-40, 1486, 1090, 1486, 5);
    return s + K.cases(1352, { cote: 104, jeu: 27, F: 'stix-two-text', z: 76, dessin: (x, y, k, i) => K.ro(x + k / 2, y + k + 14, 11, nb ? '#ddd' : '#8e3520', K.o(4)) + F(`M${x - 12} ${y + k + 12}C${x - 2} ${y + 60} ${x - 4} ${y - 58} ${x + k / 2} ${y - 60}C${x + k + 4} ${y - 58} ${x + k + 2} ${y + 60} ${x + k + 12} ${y + k + 12}Z`, c('or'), '#ffffff', 4.6) + D(K.p(`M${x + 12} ${y - 14}Q${x + 20} ${y - 44} ${x + 40} ${y - 50}`, 'none', K.o(6, '', '#f7d98b'))) + K.t(x + k / 2, y - 25, i + 1, 40, { w: 700 }) + K.r(x, y, k, k, '#fff', 8, K.o(4.4)) }) + K.pied({ z: 21, w: 500, f: nb ? '#111' : c('creme') }); },
  etapes: ['D’une heure à la suivante : 360 : 12 = 30°. À droite : 120° → 4 h (M), 180 − 120 = 60° → 2 h (R), 30° → 1 h (A).', 'À gauche : l’angle droit → 9 h (A), 150° → 7 h (E), 180 − 60 = 120° → 8 h (U). L’angle plat, c’est 6 h (T).', 'Voilà ce qui manquait aux deux sonneurs pour frapper leur cloche !'] };
/** L'automate de gauche : un chevalier de bois et de fer, qui tire la corde de sa cloche (pas de marteau : c'est la réponse) ; les pieds en (0, 0). */
function chevalier(K, F, R, L, Q) { const nb = K.nb, fer = '#c3cdd6', f2 = '#93a3b1', b = '#b3482b', o = '#e0a62f';
  return cloche(K, F, R, L, 4) + F('M-46 0V-14Q0 -26 46 -14V0Z', '#8a5a34', '#dddddd') + F('M-30 -12V-92H-6V-12ZM6 -12V-92H30V-12Z', fer) + F('M-34 -10Q-36 -26 -18 -26H-4V-10ZM34 -10Q36 -26 18 -26H4V-10Z', f2, '#dddddd') + L('M-30 -56H-6M6 -56H30', 4)
    + L('M28 -178L52 -226', 27) + L('M28 -178L52 -226', 19, fer, '#ffffff') + corde(K, L, R, 51) + R(51, -226, 12, f2, '#dddddd')
    + F('M-42 -84C-46 -150 -44 -196 0 -196C44 -196 46 -150 42 -84Z', b) + F('M-42 -104H42V-88H-42Z', o) + F('M0 -178L8 -160L28 -158L13 -145L18 -125L0 -136L-18 -125L-13 -145L-28 -158L-8 -160Z', o, '#ffffff', 3) + L('M-34 -178C-60 -160 -62 -128 -46 -112', 27) + L('M-34 -178C-60 -160 -62 -128 -46 -112', 19, fer, '#ffffff') + R(-44, -110, 12, f2, '#dddddd')
    + F('M8 -262C10 -296 -30 -306 -50 -286C-40 -286 -36 -280 -38 -270C-26 -276 -14 -272 -8 -258Z', b, '#dddddd') + F('M-34 -196C-38 -262 38 -262 34 -196Q0 -182 -34 -196Z', fer) + F('M-36 -232H36V-214H-36Z', f2, '#dddddd') + K.p('M-24 -223H-6M6 -223H24', 'none', K.o(6)) + L('M0 -246V-190M-12 -204V-196M12 -204V-196', 3.6); }
/** L'automate de droite : la dame au hennin ; les pieds en (0, 0). */
function dame(K, F, R, L, Q) { const nb = K.nb, robe = '#2f8a7c', r2 = '#1f655b', peau = '#f0c39a', o = '#e0a62f';
  return cloche(K, F, R, L, -4) + F('M-56 0V-14Q0 -26 56 -14V0Z', '#8a5a34', '#dddddd') + L('M-26 -172L-50 -222', 27) + L('M-26 -172L-50 -222', 19, robe, '#ffffff') + corde(K, L, R, -50) + R(-50, -224, 11, peau)
    + F('M-54 -12C-40 -70 -32 -110 -34 -150C-34 -186 34 -186 34 -150C32 -110 40 -70 54 -12Q0 -28 -54 -12Z', robe) + F('M-14 -16L-6 -118H6L14 -16Q0 -20 -14 -16Z', '#fffaec') + F('M-32 -124Q0 -112 32 -124V-110Q0 -98 -32 -110Z', o) + L('M28 -170C56 -152 58 -126 40 -108', 25) + L('M28 -170C56 -152 58 -126 40 -108', 17, robe, '#ffffff') + R(37, -106, 11, peau)
    + F('M22 -236L74 -286C86 -240 80 -190 62 -160C60 -200 48 -222 22 -232Z', '#fffaec') + F('M-26 -232L58 -300L26 -214Z', '#b3482b', '#ffffff') + L('M-6 -248L14 -226M18 -268L34 -246', 5, o) + F('M-28 -208C-28 -246 28 -246 28 -208C28 -186 14 -174 0 -174C-14 -174 -28 -186 -28 -208Z', peau) + F('M-29 -214Q-12 -240 24 -230L29 -206Q22 -220 6 -222Q-14 -224 -29 -206Z', o)
    + K.ro(-11, -204, 3.6, K.encre, RIEN) + K.ro(11, -204, 3.6, K.encre, RIEN) + (nb ? '' : K.ro(-17, -194, 5, '#e58a7a', RIEN) + K.ro(17, -194, 5, '#e58a7a', RIEN)) + L('M-7 -189Q0 -183 7 -189M-10 -180V-174M10 -180V-174', 3.4); }
/** La corde, du battant à la main, et son gland. */
function corde(K, L, R, x) { const g = Math.sign(x), d = `M${g * 2} -346C${g * 8} -306 ${x + g * 4} -280 ${x} -226C${x - g * 2} -206 ${x + g * 6} -196 ${x + g * 4} -178`; return L(d, 11) + L(d, 5, '#e9c37a', '#ffffff') + R(x + g * 4, -172, 8, '#b3482b', '#dddddd'); }
/** La petite cloche de chaque niche, au-dessus de l'automate, penchée d'être frappée. */
function cloche(K, F, R, L, a) { return L('M0 -520V-430', 5, '#93a3b1') + K.g(0, -432, K.ro(0, 82, 11, K.nb ? '#ddd' : '#8e3520', K.o(4)) + F('M-46 76C-34 50 -40 4 0 2C40 4 34 50 46 76Z', '#e0a62f') + F('M-46 70H46V80H-46Z', '#c98a1c', '#dddddd'), 1, a * 2.4); }

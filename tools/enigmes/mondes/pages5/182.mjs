// QUE DESSINE-T-IL ? — trois petits programmes à boucle, six toiles : à chaque programme la sienne, et deux lettres par toile. On exécute la boucle au doigt, ou l'on compte les côtés et l'on regarde l'angle dont le robot TOURNE.
// Les pièges sont accrochés au mur : « 3 fois, 60 degrés » (un demi-hexagone ouvert) pour qui prend l'angle du triangle ; le carré et les créneaux pour qui lit trop vite les deux « tourner » de l'escalier.
// Unicité : chaque toile est PEINTE par son propre programme ; verifier() exécute les trois programmes des fiches et exige que chacun donne le tracé d'une toile, et d'une seule (départ, sens et proportions compris).
import { RIEN, aplats, avancer, boules, droite, gauche, joue, ligne, programme, repeter, suite, trace } from '../outils-5-19.mjs';
const FICHES = [[repeter(3, avancer(80), droite(120))], [repeter(3, avancer(30), droite(), avancer(30), gauche())], [repeter(6, avancer(50), droite(60))]];
// Un pas mesure la même longueur sur les six toiles : un élève peut mesurer. Chaque longueur sert deux fois (80, 30, 50) : mesurer ne suffit donc jamais.
const TOILES = [['BU', [repeter(3, avancer(80), droite(60))]], ['CR', [repeter(3, avancer(80), droite(120))]], ['AY', [repeter(3, avancer(30), droite(), avancer(30), gauche())]], ['TA', [repeter(4, avancer(50), droite())]], ['ES', [repeter(2, avancer(30), droite(), avancer(30), gauche(), avancer(30), gauche(), avancer(30), droite())]], ['ON', [repeter(6, avancer(50), droite(60))]]], PAS = .94;
/** Le tracé d'un programme, à sa vraie taille. */
const tracé = (P) => trace(joue(P).seg, 10);
const toile = (P) => { const L = TOILES.filter(t => tracé(t[1]) === tracé(P)); if (L.length !== 1) throw new Error(L.length + ' toiles pour un programme'); return L[0][0]; };
export default { nom: 'Que dessine-t-il ?', reponse: 'CRAYON', dur: 1, maths: ['prévoir la figure tracée par une boucle'], mecanisme: 'trois programmes, six toiles', monde: 'l’atelier d’un robot peintre, mur jaune, toiles et taches de couleur', source: '5e, chapitre 19',
  police: 'jost', polices: ['permanent-marker', 'overpass'], C: { encre: '#1d1b2e', mur: '#f7c63c', cobalt: '#2f5bd0', vermillon: '#e4472f', lait: '#fffdf6', bois: '#7b4a63', bois2: '#5e3550', rose: '#f6a6b8', corr: '#c4007a' }, NB: { mur: '#ffffff', cobalt: '#ffffff', vermillon: '#d9d9d9', lait: '#ffffff', bois: '#ffffff', bois2: '#e4e4e4', rose: '#ffffff' },
  consigne: 'Le robot part du gros point, vers la droite,<br>et peint en avançant. Quelle toile donne chaque programme ? Écris ses deux lettres.', pouce: 'Trace au brouillon. Combien de côtés ? De combien tourne-t-il à chaque coin ?',
  verifier: () => { TOILES.forEach((t, i) => TOILES.forEach((u, j) => { if (j > i && tracé(t[1]) === tracé(u[1])) throw new Error('deux toiles pareilles'); })); return FICHES.map(toile).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, { F, R, V, Q, T, L, D } = aplats(K, { trait: 4 }), q = K.alea(1820), MK = 'permanent-marker', LA = c('lait');
    let s = K.fond(c('mur'));
    // ── Le mur : de vieilles taches, des coulures. ──
    const tache = (x, y, r, f, g) => { const a = K.alea(g), B = [[x, y, r]]; for (let i = 0; i < 9; i++) { const t = i * .7 + a(0, .5), d = r * a(.75, 1.25); B.push([x + d * Math.cos(t), y + d * Math.sin(t), r * a(.16, .42)]); } for (let i = 0; i < 6; i++) { const t = a(0, 6.28), d = r * a(1.5, 2.1); B.push([x + d * Math.cos(t), y + d * Math.sin(t), r * a(.05, .13)]); } return K.p(boules(B), f, RIEN); };
    s += D(K.g(0, 0, tache(1000, 300, 60, '#f3b51f', 3) + tache(20, 1210, 90, '#f3b51f', 8) + tache(560, 1190, 60, '#fbd86b', 5) + tache(1000, 24, 52, c('vermillon'), 12) + tache(4, 330, 30, c('cobalt'), 22) + tache(600, 1120, 26, c('rose'), 9)));
    // ── Le titre, au gros pinceau, sur sa traînée de peinture. ──
    s += K.avec(nb ? '' : K.fx.rugueux(9, .03, 3), K.p('M206 170C430 152 700 164 846 154', 'none', K.o(nb ? 5 : 26, '', nb ? '#111' : c('vermillon'))));
    s += K.t(568, 106, 'Que dessine-t-il ?', 80, { F: MK });
    s += (nb ? K.ro(116, 112, 46, '#fff', K.o(4)) : tache(116, 108, 50, c('cobalt'), 6)) + K.t(116, 114, K.n, 42, { w: 800, f: nb ? '#111' : '#ffffff' });
    s += K.points(894, 204, { pas: 42, signe: (x, y, p) => K.g(x, y, F('M-5 -6L-3 -40H3L5 -6Z', '#e9b67c', '#fff', 3) + F('M-8 -8H8V6H-8Z', '#c9d3da', '#ddd', 3) + F('M-9 6H9C12 20 4 26 0 34C-4 26 -12 20 -9 6Z', p ? c('vermillon') : LA, p ? '#111' : '#fff', 3), .8, 18) });
    s += K.consigne(70, 196, 900, 160, { z: 42, lh: 1.14, w: 600, v: 'center' });
    // ── Les trois fiches, scotchées au mur. ──
    const Y = [360, 583, 917], H = [214, 325, 214], scotch = (x, y, a) => K.g(x, y, K.r(-40, -13, 80, 26, nb ? '#eeeeee' : '#fff3c4', 2, nb ? K.o(2) : 'stroke="none" opacity=".85"'), 1, a);
    FICHES.forEach((P, i) => { s += K.avec(K.fx.ombre(5, 7, 4, .25), K.r(60, Y[i], 528, H[i], LA, 4, K.o(3.4))) + programme(K, P, 74, Y[i] + 8, 36).svg + scotch(330, Y[i], i % 2 ? 4 : -5) + K.ro(548, Y[i] + 42, 30, nb ? '#111' : E, RIEN) + K.t(548, Y[i] + 44, i + 1, 42, { w: 800, f: '#ffffff' }); });
    // ── Les six toiles, chacune peinte par son programme. ──
    const TW = 180, TH = 226, TX = (i) => 604 + (i % 2) * 200, TY = (i) => 362 + (i / 2 | 0) * 241, bonnes = FICHES.map(toile), PEINT = ['#2f5bd0', '#e4472f', '#1b8a6b', '#b0399b', '#d9720f', '#2b2b6b'];
    TOILES.forEach(([l, P], i) => { const S = joue(P).seg, xs = S.flatMap(g => [g[0], g[2]]), ys = S.flatMap(g => [g[1], g[3]]), mx = Math.min(...xs), Mx = Math.max(...xs), my = Math.min(...ys), My = Math.max(...ys), k = PAS, x = TX(i), y = TY(i), px = (X) => x + TW / 2 + (X - (mx + Mx) / 2) * k, py = (Z) => y + 82 - (Z - (my + My) / 2) * k, pts = [[px(S[0][0]), py(S[0][1])], ...S.map(g => [px(g[2]), py(g[3])])], f = nb ? '#111' : PEINT[i];
      s += K.avec(K.fx.ombre(5, 7, 4, .28), K.r(x, y, TW, TH, LA, 3, K.o(4))) + D(K.p(`M${x + 8} ${y + 2}V${y + 160}M${x + TW - 8} ${y + 2}V${y + 160}`, 'none', K.o(2, 'opacity=".12"'))) + `<path d="${ligne(pts)}" fill="none" stroke="${f}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>` + K.ro(...pts[0], 12, E, RIEN) + K.p(`M${x} ${y + 164}H${x + TW}`, 'none', K.o(3)) + K.t(x + TW / 2, y + 197, l, 48, { w: 700, ls: 6 }) + (bonnes.includes(l) ? K.corr(K.r(x - 5, y - 5, TW + 10, TH + 10, 'none', 6, K.o(9, '', K.ROUGE)) + K.ro(x + TW - 26, y + 26, 26, K.ROUGE, RIEN) + K.t(x + TW - 26, y + 28, bonnes.indexOf(l) + 1, 38, { w: 800, f: '#fff' })) : ''); });
    // ── L'établi, les pots, et l'artiste. ──
    s += K.g(800, 1332, peintre(K, { F, R, V, Q, T, L, D }), .88);
    const pinceau = (x, y, a, f, h = 96) => K.g(x, y, F(`M-5 0L-3 ${-h}H3L5 0Z`, '#e9b67c', '#fff', 3) + F(`M-7 ${-h - 18}H7V${-h}H-7Z`, '#c9d3da', '#ddd', 3) + F(`M-8 ${-h - 18}C-12 ${-h - 36} -3 ${-h - 42} 0 ${-h - 58}C3 ${-h - 42} 12 ${-h - 36} 8 ${-h - 18}Z`, f, '#ddd', 3), 1, a);
    s += pinceau(116, 1290, -16, c('vermillon'), 82) + pinceau(140, 1290, -2, c('cobalt'), 96) + pinceau(162, 1290, 13, '#1b8a6b', 72) + F('M84 1238H194L184 1332H94Z', LA, '#fff', 4) + D(K.p('M96 1262q14 26 26 0t26 4t34 -4l-3 28q-16 -14 -26 4t-24 0t-30 -4z', c('rose'), RIEN)) + L('M84 1238H194', 5);
    s += [[262, c('vermillon'), 1], [352, c('cobalt'), .86], [440, '#1b8a6b', 1.06]].map(([x, f, k]) => K.g(x, 1332, F('M-36 -78H36V0H-36Z', '#d7dee3', '#fff', 4) + F('M-36 -78V-62C-28 -40 -20 -62 -12 -58C-2 -52 -2 -30 8 -34C16 -38 16 -62 24 -58C32 -54 32 -66 36 -66V-78Z', f, '#dddddd', 3.4) + V(0, -78, 36, 9, f, '#dddddd', 4) + L('M-36 -70C-52 -100 52 -100 36 -70', 2.6), k)).join('');
    s += Q(-30, 1330, 1110, 280, c('bois'), 0, '#fff', 5) + D(suite(5, i => K.p(`M-30 ${1352 + i * 30}q240 -10 480 2t630 -4`, 'none', K.o(3, 'opacity=".35"', '#4a2740'))).join('')) + Q(-30, 1330, 1110, 14, c('bois2'), 0, '#e4e4e4', 4);
    s += D(tache(20, 1420, 16, c('mur'), 30) + tache(1030, 1376, 18, c('rose'), 31) + tache(372, 1484, 7, c('vermillon'), 33));
    // ── Les cases, deux par programme. ──
    s += [0, 1, 2].map(i => { const x = 78 + i * 306; return K.r(x - 8, 1354, 292, 128, LA, 14, K.o(4)) + K.ro(x + 30, 1418, 29, nb ? '#111' : E, RIEN) + K.t(x + 30, 1420, i + 1, 42, { w: 800, f: '#ffffff' }); }).join('');
    s += `<g class="cases">${[...'CRAYON'].map((l, i) => { const x = 78 + (i / 2 | 0) * 306 + 64 + (i % 2) * 107; return K.r(x, 1366, 102, 104, '#fff', 6, K.o(4)) + K.corr(K.t(x + 51, 1420, l, 74, { w: 800, f: K.ROUGE })); }).join('')}</g>`;
    return s + K.pied({ z: 20, w: 600, f: nb ? '#111' : '#fff6e0' }); },
  etapes: ['1 : trois fois le même côté, en tournant de 120° : le robot revient à son départ, c’est le triangle équilatéral, CR.', '2 : à droite, en bas, à droite, en bas… trois marches d’escalier, AY.', '3 : six côtés, en tournant chaque fois de 60°. En tout 6 × 60 = 360°, un tour complet : l’hexagone, ON.', 'Avec 60° et trois côtés seulement, la figure resterait ouverte : c’est la toile BU.'] };
/** Le robot peintre, en buste derrière son établi : un gros œil de caméra, une moustache en brosse, un béret. (0, 0) est le bord du bois ; haut de 250. */
function peintre(K, { F, R, V, Q, T, L, D }) { const nb = K.nb, c = K.c, E = K.encre, B = c('cobalt'), G = '#d7dee3', B2 = nb ? '#e4e4e4' : '#2347a8';
  let s = T('M-70 -44C-128 -40 -150 -80 -132 -116', 20, G) + suite(4, i => K.p(`M${-82 - i * 15} ${-54 - i * 3}l-4 22`, 'none', K.o(3))).join('');
  s += K.g(-132, -128, F('M-6 34L-4 -64H4L6 34Z', '#e9b67c', '#fff', 3.4) + F('M-9 -84H9V-64H-9Z', G, '#ddd', 3.4) + F('M-10 -84C-16 -108 -4 -112 0 -134C4 -112 16 -108 10 -84Z', c('vermillon'), '#dddddd', 3.4) + F('M-20 -6h40q8 0 8 9v12q0 9 -8 9h-40q-8 0 -8 -9v-12q0 -9 8 -9z', B, '#fff', 4) + L('M-12 -6v30M6 -6v30', 3), 1, -14);
  s += T('M74 -40C110 -34 124 -20 122 10', 20, G);
  s += F('M-84 4V-46Q-84 -74 -56 -74H56Q84 -74 84 -46V4Z', B, '#fff', 5) + D(K.p('M58 -72Q82 -70 82 -46V4H62Z', B2, RIEN)) + F('M-44 -74L-4 -60L-44 -40ZM36 -74L-4 -60L36 -40Z', c('vermillon'), '#ddd', 4) + R(-4, -58, 9, c('vermillon'), '#bbb', 4) + R(-4, -22, 5, E, '#111', 0) + R(-60, -52, 5, G, '#fff', 3) + R(60, -52, 5, G, '#fff', 3);
  // La tête.
  s += Q(-18, -90, 28, 18, G, 3, '#ddd', 4) + F('M-78 -176Q-78 -200 -54 -200H46Q70 -200 70 -176V-110Q70 -86 46 -86H-54Q-78 -86 -78 -110Z', B, '#fff', 5) + D(K.p('M48 -198Q68 -196 68 -176V-110Q68 -90 50 -88Z', B2, RIEN)) + R(-84, -146, 10, G, '#ddd', 4) + R(76, -146, 10, G, '#ddd', 4);
  s += R(-4, -152, 37, '#ffffff', '#fff', 5) + R(-4, -152, 27, nb ? '#fff' : '#bfe3ee', '#ddd', 4) + R(-11, -152, 13, E, '#111', 0) + R(-16, -158, 4.5, '#fff', '#fff', 0) + F('M-50 -176Q-4 -208 40 -178L38 -164Q-4 -196 -46 -162Z', B2, '#e4e4e4', 4);
  s += F('M-4 -112C-18 -124 -40 -118 -52 -98C-38 -100 -36 -92 -20 -94C-10 -94 -6 -100 -4 -104C-2 -100 2 -94 12 -94C28 -92 30 -100 44 -98C32 -118 10 -124 -4 -112Z', E, '#444', 3) + L('M-14 -88q10 7 20 0', 4);
  // Le béret, de travers.
  s += K.g(-6, -204, F('M-84 4C-96 -40 -30 -66 26 -58C80 -50 96 -20 72 4Q-6 18 -84 4Z', c('vermillon'), '#d9d9d9', 5) + F('M22 -58C20 -70 24 -76 30 -80L36 -76C32 -70 32 -64 34 -57Z', E, '#111', 3) + D(K.p('M-70 -8C-66 -36 -30 -48 0 -50', 'none', K.o(6, 'opacity=".5"', '#ffb09c'))) + L('M-66 6Q-6 16 56 6', 3), 1, -9);
  return s; }

// LA BOULE DE VERRE — le chat magicien annonce six lancers d'un dé ordinaire. Chaque prédiction est impossible, possible (sans être certaine) ou certaine : la bonne lune porte la lettre.
// Les pièges : « trois 6 de suite, donc plus de 6 » (le dé n'a pas de mémoire) ; « autre chose qu'un 2 », très probable mais pas certain ; « un diviseur de 60 », certain sans en avoir l'air.
// Unicité : verifier() essaie les six faces pour chaque carte. Et sur les 729 façons de se tromper de lune, une seule écrit un mot (leurres tirés avec le dictionnaire).
import { chance, crayon, doux, etoile, part, RIEN, semis, vers } from '../outils-5-16.mjs';
const FACES = [1, 2, 3, 4, 5, 6];
// Le texte de la carte, ce qu'il veut dire, et les trois lettres : nouvelle lune, demi-lune, pleine lune.
const CARTES = [['un 6, encore ! J’en ai déjà fait trois.', f => f === 6, 'BME'], ['un nombre plus petit que 7', f => f < 7, 'AUI'], ['un multiple de 7', f => f % 7 === 0, 'RPL'], ['autre chose qu’un 2', f => f !== 2, 'EON'], ['un nombre à deux chiffres', f => f > 9, 'INB'], ['un diviseur de 60', f => 60 % f === 0, 'NMR']];
const lune = ([, f]) => { const p = chance(FACES, f); return p.a === 0 ? 0 : p.a === p.b ? 2 : 1; }, ROM = ['I', 'II', 'III', 'IV', 'V', 'VI'];
export default { nom: 'La boule de verre', reponse: 'MIROIR', dur: 1, maths: ['évènement impossible, possible, certain'], mecanisme: 'juger chaque prédiction du chat', monde: 'une roulotte de foire, un chat roux en magicien, sa boule de verre', source: '5e, chapitre 16',
  police: 'josefin-slab', polices: ['ribeye-marrow'], C: { encre: '#250a2e', rose: '#e3346f', magenta: '#bd1658', nuit: '#34104a', or: '#f8b936', creme: '#fff3dc', turq: '#17a9a3', corr: '#d3145a' }, NB: { rose: '#ffffff', magenta: '#ffffff', nuit: '#ffffff', or: '#ffffff', creme: '#ffffff', turq: '#dddddd' },
  consigne: 'Un dé équilibré, aux faces numérotées de 1 à 6. « Je ferai… », dit le chat. Que vaut chaque prédiction ? Écris la lettre de la bonne lune.', pouce: 'Passe les six faces en revue : 1, 2, 3, 4, 5, 6. Combien donnent raison au chat ?',
  verifier: () => { const L = CARTES.map(c => c[2][lune(c)]); if (new Set(CARTES.map(lune)).size !== 3) throw new Error('une lune ne sert pas'); return L.join(''); },
  marque: (K, i) => K.g(0, 0, K.t(0, 0, ROM[i], 40, { w: 700, f: K.nb ? '#111' : '#f8b936' })),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, T, D, O, C } = crayon(K, 4), n1 = K.n1, G = 'ribeye-marrow', OR = c('or'), X = 525;
    // La toile de la roulotte : des bandes qui partent du faîte.
    let s = K.fond(nb ? '#fff' : c('magenta'));
    for (let i = 0; i < 18; i++) { const a = -8 + i * 11, b = a + 5.5, p = (t) => vers([X, -230], t, 1500).map(n1).join(' '); s += nb ? K.p(`M${X} -230L${p(a)}M${X} -230L${p(b)}`, 'none', K.o(2, '', '#bbbbbb')) : K.p(`M${X} -230L${p(a)}L${p(b)}Z`, c('rose'), RIEN); }
    if (!nb) s += K.ro(X, 380, 520, K.degrade('halo', [[0, '#ffd98a', .75], [.45, '#ff9a7a', .3], [1, '#ff9a7a', 0]], 'rond'), RIEN);
    // Le nappage : velours de nuit, galon doré et pompons.
    const bord = 'M-40 470Q130 432 300 446T750 446T1090 470'; s += K.p(bord + 'V1640H-40Z', nb ? '#fff' : c('nuit'), K.o(5));
    s += C(K.dans('nap', `<path d="${bord}V1640H-40Z"/>`, semis(46, 0, 520, 1050, 1010, 90, 9).map(([x, y, q]) => K.p(etoile(x, y, 6 + q * 9, 4, .3), '#8d5bb0', 'stroke="none" opacity=".55"')).join('')));
    s += C(K.ro(X, 404, 170, K.degrade('aura', [[0, '#c9fff6', .9], [.6, '#8df0e6', .5], [1, '#8df0e6', 0]], 'rond'), RIEN));
    // ── Le chat, roux et rayé, en magicien : la robe étoilée, la tête et ses deux oreilles, le chapeau pointu ; les pattes viendront devant la boule.
    const roux = nb ? '#ffffff' : '#f6953f', raies = nb ? '#8a8a8a' : '#c9591c', museau = nb ? '#ffffff' : '#fff0d8', robe = nb ? '#e9e9e9' : '#3d3aa8';
    s += K.p('M300 474C300 390 376 316 446 300H604C674 316 750 390 750 474Q640 440 525 444Q410 440 300 474Z', robe, K.o(4)) + D('M446 300C420 340 408 390 410 446M604 300C630 340 642 390 640 446', 4, OR) + [[350, 424, 11], [386, 372, 9], [700, 424, 11], [664, 372, 9], [340, 462, 6], [710, 462, 6]].map(([x, y, r]) => K.p(etoile(x, y, r), nb ? '#fff' : OR, nb ? K.o(2.4) : RIEN)).join('');
    // Les oreilles d'abord : dressées, de part et d'autre du chapeau.
    s += [-1, 1].map(g => K.g(X, 0, K.p('M-112 196C-126 150 -132 104 -126 78Q-123 66 -112 72C-90 86 -66 112 -48 138Z', roux, K.o(4)) + K.p('M-104 168C-113 138 -115 112 -112 96C-98 106 -82 124 -72 138Z', nb ? '#d9d9d9' : '#f7b9b0', K.o(2.6)), 1, 0, g)).join('');
    // La tête : large, des joues en touffes, le front rayé.
    s += K.p('M525 124C602 124 644 166 640 226L662 244L638 254L650 276L620 278C598 312 566 328 525 328C484 328 452 312 430 278L400 276L412 254L388 244L410 226C406 166 448 124 525 124Z', roux, K.o(4));
    s += [-1, 1].map(g => K.g(X, 0, K.p('M-114 222L-84 230L-112 240ZM-110 256L-82 254L-104 270Z', raies, RIEN) + K.p('M-40 160L-31 192L-22 160ZM-66 170L-52 196L-48 164Z', raies, RIEN), 1, 0, g)).join('') + K.p('M516 160H534L525 198Z', raies, RIEN);
    // Le museau clair, le nez, la gueule, les moustaches ; deux yeux de lune.
    s += K.p('M525 250C552 240 582 258 578 284C574 312 548 320 525 320C502 320 476 312 472 284C468 258 498 240 525 250Z', museau, K.o(3)) + K.p('M512 254H538Q540 266 525 272Q510 266 512 254Z', nb ? '#777' : '#e0567c', K.o(3)) + D('M525 272V282M525 282Q511 298 496 288M525 282Q539 298 554 288', 4) + [-1, 1].map(g => K.g(X, 0, D('M-34 284h.1M-28 296h.1M-40 296h.1', 5) + D('M-54 276Q-104 262 -152 266M-54 286Q-104 286 -154 296M-52 296Q-98 308 -140 322', 3.6, nb ? '#111' : '#fff6e6'), 1, 0, g)).join('');
    s += [-1, 1].map(g => K.g(X, 0, K.ov(-46, 222, 27, 25, nb ? '#fff' : '#d8f26a', K.o(4)) + K.ov(-44, 224, 8, 20, '#160a22', RIEN) + K.ro(-50, 213, 5, '#fff', RIEN), 1, 0, g)).join('');
    // Le chapeau pointu, sa lune et ses étoiles.
    s += K.p('M446 150C468 114 484 78 500 40Q506 24 524 30C552 40 574 45 604 45C592 60 566 62 552 61C564 90 582 123 604 150Q525 172 446 150Z', nb ? '#fff' : '#3d3aa8', K.o(4)) + C(K.p('M564 96C572 114 582 134 604 150Q580 158 552 160C562 138 566 116 564 96Z', '#2a2780', RIEN)) + K.p('M449 142Q525 164 601 142L606 156Q525 180 444 156Z', nb ? '#fff' : OR, K.o(4)) + K.p(etoile(523, 112, 19), nb ? '#fff' : OR, K.o(3)) + K.p(etoile(521, 66, 12), nb ? '#fff' : OR, K.o(2.6)) + K.p(etoile(566, 129, 9), nb ? '#fff' : OR, nb ? K.o(2.4) : RIEN) + K.p(etoile(481, 129, 8), nb ? '#fff' : OR, nb ? K.o(2.4) : RIEN) + K.p(etoile(604, 45, 12), nb ? '#fff' : OR, K.o(2.6));
    // ── La boule, et le dé qui y tourne. ──
    const Y = 404, R = 95;
    s += F('M446 474H604L624 510H426Z', OR) + D('M438 492H612', 3.4) + K.ro(X, Y, R, nb ? '#fff' : K.degrade('verre', [[0, '#f4fffd'], [.45, '#b6f3ec'], [.8, '#59c9cf'], [1, '#2a8fae']], 'rond'), K.o(5));
    s += C(K.dans('bou', `<circle cx="${X}" cy="${Y}" r="${R - 3}"/>`, K.p('M420 440C460 400 480 470 530 440S600 420 640 450V520H420Z', '#ffffff', 'stroke="none" opacity=".5"') + K.p('M420 356C470 330 500 380 560 350S610 340 640 330V300H420Z', '#ffffff', 'stroke="none" opacity=".35"')));
    s += K.g(X, Y + 4, F('M0 -62L58 -34L0 -4L-58 -34Z', '#ffffff') + F('M-58 -34L0 -4V62L-52 30Z', '#ffe9ef', '#f0f0f0') + F('M58 -34L0 -4V62L52 30Z', '#ffc9d8', '#dddddd') + K.ov(0, -34, 10, 6, E, RIEN) + [[-40, -8], [-16, 34]].map(([x, y]) => K.ov(x, y, 7, 9, E, RIEN)).join('') + [[40, -8], [28, 13], [15, 35]].map(([x, y]) => K.ov(x, y, 6.5, 8.5, E, RIEN)).join(''), .86, 8);
    s += K.p(part(X, Y, R - 13, 196, 250, R - 24), '#ffffff', nb ? K.o(2.4) : 'stroke="none" opacity=".95"') + K.ro(X - 22, Y - 76, 5, '#fff', nb ? K.o(2.4) : RIEN);
    s += [[402, 342, 13], [650, 332, 15], [716, 300, 8], [334, 306, 8]].map(([x, y, r]) => K.p(etoile(x, y, r * 1.4, 4, .32), nb ? '#fff' : '#fff6c9', nb ? K.o(2.6) : RIEN)).join('');
    s += [-1, 1].map(g => K.g(X, 0, K.p('M-206 486C-202 424 -172 392 -132 396L-150 486Z', robe, K.o(4)) + K.p('M-168 476C-168 428 -144 396 -116 400C-88 404 -80 432 -92 450C-102 466 -132 458 -140 478Z', roux, K.o(4)) + K.p('M-164 446L-144 440L-160 458ZM-154 420L-134 422L-146 434Z', raies, RIEN) + D('M-102 414l-9 13M-90 428l-13 9M-118 408l-5 14', 3.4), 1, 0, g)).join('');
    // ── Le titre, de part et d'autre ; le numéro sur un ticket, la difficulté en étoiles. ──
    const tit = (x, y, t, a) => K.t(x, y, t, 88, { F: G, a, f: nb ? '#111' : '#ffe9b4', q: nb ? '' : `stroke="${E}" stroke-width="13" paint-order="stroke" stroke-linejoin="round"` });
    s += tit(74, 112, 'La', 'start') + tit(74, 206, 'boule', 'start') + tit(976, 112, 'de', 'end') + tit(976, 206, 'verre', 'end');
    s += K.g(172, 326, F(doux([[-98, -38], [98, -38], [98, 38], [-98, 38]], 8), OR) + [-98, 98].map(x => K.suite(4, i => K.ro(x, -28.5 + i * 19, 6.4, nb ? '#fff' : '#d42a66', K.o(3))).join('')).join('') + K.t(0, 3, K.n, 62, { w: 700 }), 1, -5);
    s += K.points(814, 324, { pas: 66, signe: (x, y, p) => K.p(etoile(x, y, 30), p ? nb ? '#111' : OR : nb ? '#fff' : '#7c1146', K.o(4, '', nb ? '#111' : OR)) });
    // ── La consigne et la clé des lunes. ──
    s += K.consigne(66, 518, 918, 152, { z: 43, lh: 1.12, w: 700, a: 'center', v: 'center', f: nb ? '#111' : '#fff3dc' });
    const phase = (x, y, r, k) => K.ro(x, y, r, '#fff', K.o(3.6)) + (k === 1 ? K.p(`M${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}Z`, E, RIEN) : k === 2 ? K.ro(x, y, r, E, RIEN) : '');
    s += K.r(66, 676, 918, 62, nb ? '#fff' : c('creme'), 31, K.o(4)) + [[104, 'impossible'], [382, 'possible, pas certain'], [812, 'certain']].map(([x, t], k) => phase(x, 707, 17, k) + K.t(x + 30, 709, t, 38, { w: 700, a: 'start' })).join('');
    // ── Les six cartes, posées un peu de travers. ──
    s += CARTES.map((C6, i) => { const x = 212 + (i % 3) * 313, y = 886 + Math.floor(i / 3) * 272, t = [-1.4, .8, 1.5, 1, -1, -1.6][i], w = 292, h = 246, coin = (gx, gy) => K.g(gx * (w / 2 - 25), gy * (h / 2 - 25), D(`M0 ${gy * -14}Q0 0 ${gx * -14} 0`, 3.4, '#17a9a3', '#111'));
      let g = K.r(-w / 2 + 5, -h / 2 + 8, w, h, nb ? 'none' : '#170425', 16, 'stroke="none" opacity=".55"') + K.r(-w / 2, -h / 2, w, h, nb ? '#fff' : c('creme'), 16, K.o(4)) + K.r(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 'none', 10, K.o(2.6, '', nb ? '#999' : '#17a9a3')) + coin(-1, -1) + coin(1, -1);
      g += K.r(-31, -h / 2 - 12, 62, 46, nb ? '#fff' : OR, 9, K.o(3.6)) + K.t(0, -h / 2 + 12, ROM[i], 36, { w: 700 });
      g += K.txt(-w / 2 + 17, -h / 2 + 36, w - 34, 128, '…\u202f' + C6[0], { z: 37, lh: 1.12, w: 700, a: 'center', v: 'center' });
      g += [...C6[2]].map((l, k) => { const a = -89 + k * 89; return K.r(a - 41, 50, 82, 58, '#fff', 10, K.o(3)) + phase(a - 23, 79, 12, k) + K.t(a + 15, 81, l, 46, { w: 700 }) + (lune(C6) === k ? K.corr(K.r(a - 41, 50, 82, 58, 'none', 10, K.o(8, '', nb ? '#555' : K.ROUGE))) : ''); }).join('');
      return K.g(x, y, g, 1, t); }).join('');
    // Les cases, et le bas du velours.
    return s + K.cases(1382, { cote: 102, jeu: 40, z: 80, marque: 27, dessin: (x, y, k) => K.r(x - 7, y - 7, k + 14, k + 14, nb ? '#fff' : OR, 14, K.o(4)) + K.r(x, y, k, k, '#fff', 8, K.o(4)) }) + K.pied({ z: 20, w: 700, f: nb ? '#111' : c('creme') }); },
  etapes: ['Je pense aux six faces. I : un 6 peut toujours sortir, le dé ne se souvient de rien ; possible, M. II : 1, 2, 3, 4, 5, 6 sont plus petits que 7 ; certain, I.', 'III : aucun multiple de 7 sur le dé ; impossible, R. IV : cinq faces sur six, c’est beaucoup, mais pas certain ; O.', 'V : le plus grand nombre du dé est 6, un seul chiffre ; impossible, I. VI : 1, 2, 3, 4, 5 et 6 divisent tous 60 ; certain, R. MIROIR !'] };

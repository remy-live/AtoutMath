// LE MÉLANGE DU PEINTRE — cinq étages d'échafaudage, cinq fois le même vert : 2 pots de bleu pour 3 pots de jaune. Il manque chaque fois un nombre de pots ; le nuancier le change en lettre.
// Les pièges : ajouter la différence (« un jaune de plus que de bleus » : 4 et 5) ; au cinquième étage, prendre deux tiers du tout (30) au lieu de deux parts sur cinq.
// Unicité : verifier() calcule chaque nombre de pots à partir des seaux dessinés et cherche la seule fiche qui le porte. Les lettres des erreurs ont été passées au dictionnaire, toutes combinaisons : aucun autre mot.
import { RIEN, crayon, cerne, donne, exige, pareil, partage, pastille, seul, signes, titre } from '../outils-7-10.mjs';
const RATIO = ['2', '3'], ETAGES = [['4', '?'], ['?', '12'], ['10', '?'], ['?', '21'], ['?', '', '45']], NUANCIER = [['5', 'M'], ['6', 'C'], ['8', 'I'], ['11', 'S'], ['14', 'L'], ['15', 'B'], ['18', 'E'], ['20', 'V'], ['27', 'O'], ['30', 'A']];
const manque = ([b, j, t]) => t ? partage(t, RATIO.join(' : '))[0] : b === '?' ? donne([RATIO[1], RATIO[0]], j) : donne(RATIO, b), fiche = (E) => seul(NUANCIER, ([n]) => pareil(n, manque(E)), 'fiche ' + manque(E));
export default { nom: 'Le mélange du peintre', reponse: 'CIBLE', dur: 1, maths: ['ratio : compléter un mélange proportionnel'], mecanisme: 'des pots à compléter, étage par étage', monde: 'une fresque de jungle à moitié peinte, un échafaudage et un caméléon qui prend la couleur du mur', source: '4e, chapitre 10',
  police: 'overpass', polices: ['luckiest-guy'], C: { encre: '#1d2b24', vert: '#257f4e', vert2: '#46a86c', vert3: '#1b5f3a', platre: '#f8dfbb', platre2: '#eac89a', bleu: '#3f7fd1', jaune: '#ffcf3a', acier: '#e2654a', acier2: '#bf4229', bois: '#d99a5b', creme: '#fff8e6', cam: '#6cc552', cam2: '#a5e070', corr: '#c4123f' },
  NB: { vert: '#ffffff', vert2: '#ffffff', vert3: '#ffffff', platre: '#ffffff', platre2: '#ffffff', bleu: '#c9c9c9', jaune: '#ffffff', acier: '#ffffff', acier2: '#dddddd', bois: '#ffffff', creme: '#ffffff', cam: '#d2d2d2', cam2: '#eeeeee' },
  consigne: 'Partout le même vert : 2 pots de bleu pour 3 pots de jaune, c’est le ratio 2 : 3. Calcule chaque nombre « ? » et écris sa lettre.',
  pouce: 'Combien de fois 2 pots de bleu ? Alors combien de fois 3 pots de jaune ?',
  verifier: () => { ETAGES.forEach(E => exige(E.filter(v => v === '?').length === 1, 'un seul « ? » par étage')); return ETAGES.map(E => fiche(E)[1]).join(''); },
  marque: (K, i) => pastille(K, 0, 0, i + 1, 25, { f: K.c('acier2'), t: '#ffffff', z: 36, w: 800, dy: 3 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4.4), { F, Fr, Fv, Fq, D, C, T } = cr, TI = 'luckiest-guy', PL = 124;
    // ── Le mur : la jungle peinte en haut, le plâtre et le dessin au fusain en bas. ──
    const bord = 'M-40 -40H1090V640C1040 652 1020 612 984 618C962 622 966 694 948 694C930 694 936 628 906 622C860 612 840 640 806 626C780 616 786 560 742 536C690 508 640 500 560 486C540 482 540 540 524 540C508 540 512 480 480 474C360 456 250 474 180 462C160 458 162 500 146 500C130 500 134 456 100 452C50 446 0 462 -40 452Z';
    const feuille = (x, y, k, a, f) => K.g(x, y, K.p('M0 0C-70 -60 -90 -170 0 -260C90 -170 70 -60 0 0Z', f, RIEN) + K.p('M0 0V-230M0 -40L-44 -84M0 -40L44 -84M0 -90L-54 -140M0 -90L54 -140M0 -140L-46 -186M0 -140L46 -186', 'none', K.o(5, '', c('vert'))), k, a);
    let s = K.fond(c('platre')) + C([[820, 1180, .9, -30], [930, 1200, 1.05, 18], [1010, 1120, .8, 52]].map(([x, y, k, a]) => K.g(x, y, K.p('M0 0C-70 -60 -90 -170 0 -260C90 -170 70 -60 0 0ZM0 0V-230M0 -40L-44 -84M0 -40L44 -84M0 -90L-54 -140M0 -90L54 -140M0 -140L-46 -186M0 -140L46 -186', 'none', K.o(4, 'opacity=".55"', '#a98a62')), k, a)).join(''));
    s += (nb ? K.p(bord, '#ffffff', K.o(4.4)) : K.p(bord, c('vert'), RIEN)) + C(K.dans('mur', `<path d="${bord}"/>`, [[40, 470, 1.2, -18], [250, 520, 1.1, 14], [470, 540, 1.3, -10], [700, 560, 1.2, 20], [905, 640, 1.5, -12], [1050, 600, 1.3, -40], [640, 130, 1.1, 150], [980, 60, 1.1, 200], [330, 40, .9, 170]].map(([x, y, k, a], i) => feuille(x, y, k, a, i % 2 ? '#217347' : '#2c8a56')).join('')));
    // ── Le titre, le numéro, trois pinceaux pour la difficulté. ──
    s += titre(K, 66, 116, 'Le mélange', 94, { F: TI, a: 'start', f: c('jaune'), bord: E, be: 15, ombre: E, dx: 4, dy: 6 }) + titre(K, 66, 210, 'du peintre', 94, { F: TI, a: 'start', f: c('creme'), bord: E, be: 15, ombre: E, dx: 4, dy: 6 });
    s += K.g(706, 100, F('M-52 -40C-20 -52 34 -48 56 -34C64 -8 58 26 46 42C10 52 -36 50 -56 38C-66 12 -62 -20 -52 -40Z', c('acier')) + K.t(0, 6, K.n, 60, { F: TI, f: nb ? '#111' : c('creme') }));
    s += signes(K, 836, 100, 58, (p) => Fq(-9, -44, 18, 44, c('bois'), 6, '#ffffff', 3.6) + F('M-16 0H16V14H-16Z', c('acier'), '#ffffff', 3.6) + F('M-16 14H16C18 30 8 38 0 48C-8 38 -18 30 -16 14Z', p ? c('jaune') : nb ? '#ffffff' : c('vert3'), p ? '#555555' : '#ffffff', 3.6));
    s += K.consigne(66, 256, 640, 206, { z: 42, w: 600, lh: 1.14, f: nb ? '#111' : '#ffffff' });
    // ── L'échafaudage : cinq planches, les pots, les nombres. ──
    const y = (i) => 656 + i * PL;
    s += [84, 668].map(x => Fq(x - 9, 508, 18, 680, c('acier'), 4)).join('') + Fq(668, 768, 440, 20, c('acier'), 6);
    s += [[254, 'bleu'], [416, 'jaune'], [576, 'en tout']].map(([x, t]) => K.t(x, 532, t, 40, { w: 800, halo: nb ? '#fff' : c('platre'), he: 12 })).join('');
    ETAGES.forEach((e, i) => { const Y = y(i); s += Fq(58, Y, 636, 18, c('bois'), 3) + pot(254, Y, e[0], c('bleu'), i) + pot(416, Y, e[1], c('jaune'), i) + pot(576, Y, e[2] || '', c('vert2'), i);
      s += pastille(K, 142, Y - 46, i + 1, 32, { f: c('acier2'), t: '#ffffff', z: 46, w: 800, dy: 3 }); });
    // ── Le caméléon : vert sur le vert, plâtre sur le plâtre. ──
    const cam = (a, b, g, h) => K.g(840, 640, cameleon(K, cr, a, b, g, h), .98);
    s += cam(c('platre2'), c('creme'), '#ffffff', '#ffffff') + K.dans('moitie', `<path d="${bord}"/>`, cam(c('cam'), c('cam2'), '#cfcfcf', '#eeeeee'));
    // ── Le nuancier, les cases. ──
    s += NUANCIER.map(([n, l], i) => { const x = 58 + i * 94, bon = ETAGES.some(e => fiche(e)[1] === l); return Fq(x, 1190, 88, 122, '#ffffff', 10) + (nb ? D(`M${x} 1250H${x + 88}`, 3) : K.p(`M${x + 2} 1200q0 -8 8 -8h68q8 0 8 8v50h-84Z`, i % 2 ? '#8fd19a' : '#b7e3a0', RIEN)) + K.t(x + 44, 1223, n, 42, { w: 700 }) + K.t(x + 44, 1284, l, 48, { w: 800 }) + (bon ? cerne(K, `M${x} 1200q0 -10 10 -10h68q10 0 10 10v102q0 10 -10 10h-68q-10 0 -10 -10Z`, 6) : ''); }).join('');
    s += K.cases(1390, { cote: 102, jeu: 46, rx: 12, z: 78, marque: 34 });
    return s + K.pied({ w: 600, z: 20, f: E });
    /** Un pot de peinture posé sur la planche, et son nombre s'il est connu ou demandé. */
    function pot(x, Y, v, f, i) { const R = ETAGES[i], q = v === '?' ? K.corr(K.t(x, Y - 41, manque(R), 50, { w: 800, f: K.ROUGE })) : '', texte = v === '?' ? (K.sol ? q : K.t(x, Y - 41, '?', 60, { w: 800 })) : K.t(x, Y - 41, v, 50, { w: 800 });
      return F(`M${x - 54} ${Y - 86}H${x + 54}L${x + 49} ${Y}H${x - 49}Z`, f) + Fq(x - 59, Y - 94, 118, 16, f, 6) + C(K.r(x - 53, Y - 90, 106, 5, '#ffffff', 2, `${RIEN} opacity=".5"`)) + (v === '' ? (i === 4 ? K.corr(Fq(x - 40, Y - 68, 80, 54, '#ffffff', 6, '#ffffff', 3.6) + K.t(x, Y - 41, partage(R[2], '2 : 3')[1], 50, { w: 800, f: K.ROUGE })) : '') : Fq(x - 40, Y - 68, 80, 54, '#ffffff', 6, '#ffffff', 3.6) + texte); } },
  etapes: ['Le ratio 2 : 3 veut dire : autant de fois 2 pots de bleu que de fois 3 pots de jaune. 1 : 4 = 2 × 2, donc 2 × 3 = 6 (C). 2 : 12 = 4 × 3, donc 4 × 2 = 8 (I). 3 : 10 = 5 × 2, donc 5 × 3 = 15 (B). 4 : 21 = 7 × 3, donc 7 × 2 = 14 (L).', '5 : 2 + 3 = 5 pots par mélange, et 45 = 9 × 5. Il y a 9 mélanges, donc 9 × 2 = 18 pots de bleu (E). Le mot est CIBLE.'] };
/** Un caméléon de profil, la patte sur le tube, 330 de large ; a, b : sa peau et son ventre ; g, h : leurs gris. */
function cameleon(K, { F, Fr, Fv, Fq, D, C, T }, a, b, g, h) { const E = K.encre, nb = K.nb; let s = '';
  s += T('M118 40C196 66 214 150 150 176C94 196 52 146 88 116C116 94 148 124 128 146', 28, a, g, 4.4);
  s += T('M70 60C96 84 86 104 66 128', 24, a, g, 4.4) + T('M-34 66C-26 92 -40 108 -46 128', 24, a, g, 4.4);
  s += F('M-168 -18C-176 -36 -160 -56 -140 -64C-126 -96 -96 -128 -52 -150C-46 -122 -36 -108 -18 -100C30 -128 98 -96 128 -30C146 14 138 58 100 72C60 88 0 92 -42 70C-70 56 -84 30 -96 14C-124 18 -156 6 -168 -18Z', a, g, 5);
  s += F('M-96 14C-84 30 -70 56 -42 70C0 92 60 88 100 72C70 40 10 44 -30 30C-56 22 -76 10 -96 14Z', b, h, 3.6);
  s += C([[10, -66, 13], [44, -50, 9], [74, -20, 14], [36, -14, 10], [0, -28, 8], [100, 10, 9]].map(([x, y, r]) => K.ro(x, y, r, b, `${RIEN} opacity=".85"`)).join('')) + D('M-166 -14C-140 -8 -118 -8 -100 -20', 4.4) + K.ro(-158, -34, 4, E, RIEN);
  s += D('M-18 -100l8 -12l10 8l8 -12l12 9l10 -10l10 12l14 -6l6 14l14 -2l4 14', 4.4);
  s += Fr(-100, -58, 36, a, g, 4.4) + Fr(-100, -58, 23, b, h, 3.6) + K.ro(-104, -54, 11, E, RIEN) + K.ro(-100, -59, 4, '#ffffff', RIEN);
  // La patte de devant tient la brosse ; les pattes du bas pincent le tube.
  s += D('M-150 74L-212 20', 15) + D('M-150 74L-212 20', 7, '#d99a5b', '#ffffff') + F('M-196 18L-216 42L-236 26C-250 10 -246 -10 -236 -22C-222 -18 -204 0 -196 18Z', '#2f8f5b', '#555555', 4) + T('M-62 34C-84 70 -110 84 -140 72', 23, a, g, 4.4) + Fv(-146, 66, 17, 14, a, g, 4.4) + D('M-150 56v14', 3.4);
  s += [[62, 134], [-48, 134]].map(([x, y]) => F(`M${x - 24} ${y - 10}C${x - 26} ${y + 20} ${x - 6} ${y + 22} ${x - 3} ${y + 4}C${x} ${y + 22} ${x + 22} ${y + 20} ${x + 22} ${y - 8}C${x + 14} ${y - 20} ${x - 14} ${y - 22} ${x - 24} ${y - 10}Z`, a, g, 4.4)).join('');
  // Le chapeau de papier journal du peintre.
  s += K.g(-46, -146, F('M-54 14L0 -44L54 14Z', '#ffffff') + F('M-64 22L-54 2H54L64 22Z', '#fff8e6') + D('M-22 -8h30M-14 -18h22', 3, '#8a8a8a', '#999999'), 1, -16);
  return s; }

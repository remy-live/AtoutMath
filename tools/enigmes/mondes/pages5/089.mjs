// LE GRAND ZIGZAG — un éclair traverse six droites parallèles ; un angle est connu, et l'on trouve les autres l'un après l'autre : alternes-internes, soustraction, supplémentaire, bissectrice, angle droit.
// Les pièges : croire que tous les angles d'un sommet se valent, s'arrêter à l'angle alterne-interne quand c'est son supplémentaire qui est demandé (3 et 7), compléter à 180° là où il y a un angle droit (6).
// Unicité : l'éclair est tracé aux vraies mesures. verifier() refait la chaîne avec les SEULS nombres donnés, puis mesure chaque angle sur le dessin : les deux doivent s'accorder, et n'avoir qu'une planche.
import { chevrons, mesure } from '../maths.mjs';
import { aplats, M, RIEN, secteur, vers } from '../outils-5-09.mjs';
const Y = [424, 568, 732, 896, 1040, 1192], CAPS = [-50, -110, -70, -145, -55];   // les six droites, puis les caps des cinq morceaux de l'éclair
const PTS = CAPS.reduce((L, d, i) => { const [x, y] = L.at(-1), h = Y[i + 1] - y; return [...L, vers([x, y], d, h / Math.sin(-d * Math.PI / 180))]; }, [[276, Y[0]]]);
const [A, B, C, D0, E0, F0] = PTS, ANGLES = { A: [A, -50, 0], ABC: [B, 130, 250], CDE: [D0, 110, 215], DEF: [E0, -55, 35] }, DONNE = { A: 50, ABC: 120, CDE: 105, DEF: 90 };
// Les sept angles demandés : le sommet, de tel cap à tel cap, la distance de l'étiquette ; comment on les trouve, avec les seuls nombres donnés ; le rayon de l'arc.
const DEMANDE = [[B, 130, 180, 86, () => DONNE.A, 54], [B, 180, 250, 86, (r) => DONNE.ABC - r[0], 54], [C, 70, 180, 82, (r) => 180 - r[1], 54], [C, -70, 0, 98, (r) => r[1], 60], [D0, 180, 215, 136, (r) => DONNE.CDE - r[3], 66], [E0, -55, 0, 114, (r) => DONNE.DEF - r[4], 84], [F0, 0, 125, 86, (r) => 180 - r[5], 54, 42]];
const dessin = ([S, a, b]) => mesure(vers(S, a, 90), S, vers(S, b, 90));
const PLANCHES = [[35, 'R'], [45, 'L'], [50, 'V'], [55, 'M'], [60, 'O'], [70, 'A'], [75, 'S'], [110, 'C'], [120, 'N'], [125, 'E'], [130, 'I'], [145, 'T']];
export default { nom: 'Le grand zigzag', reponse: 'VACARME', dur: 3, maths: ['parallèles : calculer des angles de proche en proche'], mecanisme: 'une chaîne de sept angles', monde: 'un orage au-dessus des champs, un éclair géant, une vache sous son parapluie', source: '5e, chapitre 9',
  police: 'overpass', polices: ['bangers'], C: { encre: '#1c1b33', nuit: '#38356a', jaune: '#ffdc26', champ: '#a9bd54', creme: '#fffbe9', bois: '#c98d52', corr: '#c8143f' }, NB: { nuit: '#ffffff', jaune: '#ffffff', champ: '#ffffff', creme: '#ffffff', bois: '#ffffff' },
  consigne: 'Les six droites, de (d<sub>1</sub>) à (d<sub>6</sub>), sont parallèles : l’éclair zigzague de l’une à l’autre. Trouve les angles de 1 à 7, dans l’ordre, car chacun sert à trouver le suivant. Écris les lettres de leurs planches : quel bruit fait cet orage ?', pouce: 'Cherche d’abord un Z entre deux droites parallèles. Puis regarde l’angle entier de l’éclair.',
  verifier: () => { const R = []; for (const [i, d] of DEMANDE.entries()) { const v = d[4](R); if (Math.abs(v - dessin(d)) > .01) throw new Error(`angle ${i + 1} : ${v} calculé, ${dessin(d)} dessiné`); R.push(v); } for (const k in DONNE) if (Math.abs(DONNE[k] - dessin(ANGLES[k])) > .01) throw new Error('donnée fausse : ' + k); return R.map(v => { const L = PLANCHES.filter(p => p[0] === v); if (L.length !== 1) throw new Error('planche introuvable : ' + v); return L[0][1]; }).join(''); },
  marque: (K, i) => K.ro(0, 0, 20, K.nb ? '#fff' : K.c('jaune'), K.o(3)) + K.t(0, 1, i + 1, 28, { w: 800 }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { F, R, V, Q, T, L, D } = aplats(K, { trait: 3.6, nb: 3.6 }), G = 'bangers', n1 = K.n1, q = K.alea(89);
    // ── Le paysage en bandes : chaque droite est le bord d'une couche de nuages, puis d'un champ. ──
    let s = K.fond(nb ? '#fff' : '#2a2854');
    const bandes = [[-40, Y[0], '#38356a'], [Y[0], Y[1], '#6c68a3'], [Y[1], Y[2], '#9b96c4'], [Y[2], Y[3], '#c9c3de'], [Y[3], Y[4], '#f3dfae'], [Y[4], Y[5], '#d3d77e'], [Y[5], 1640, '#8fae4a']];
    s += bandes.map(([a, b, f]) => D(K.r(-40, a, 1130, b - a, f, 0, RIEN))).join('');
    const pluie = (x0, x1, y0, y1, n, f) => K.p(K.suite(n, () => { const x = q(x0, x1), y = q(y0, y1), l = q(16, 34); return `M${n1(x)} ${n1(y)}l${n1(-l * .28)} ${n1(l)}`; }).join(''), 'none', K.o(3, '', f));
    s += D(pluie(-30, 1080, Y[0] + 4, Y[1] - 38, 60, '#8f8bc2') + pluie(-30, 1080, Y[1] + 4, Y[2] - 38, 60, '#b8b4d8') + pluie(-30, 1080, Y[2] + 4, Y[3] - 38, 50, '#e0dcee'));
    // Des collines, un village, dans la bande claire ; des sillons dans les champs.
    s += D(K.dans('loin', `<rect x="-40" y="${Y[3]}" width="1130" height="${Y[4] - Y[3]}"/>`, K.p(`M-40 ${Y[4]}V970C80 930 200 950 330 975C460 1000 560 940 700 950C860 960 960 930 1090 950V${Y[4]}Z`, '#e5c985', RIEN)) + K.suite(9, i => K.p(`M-40 ${Y[4] + 14 + i * 16}Q525 ${Y[4] + 4 + i * 17} 1090 ${Y[4] + 14 + i * 16}`, 'none', K.o(3.4, 'opacity=".55"', '#b4bd5b'))).join(''));
    // ── Les gros nuages du haut, où tonne le titre. ──
    const nuage = (d, f, g) => K.p(d, nb ? g : f, nb ? K.o(3.6) : RIEN);
    s += nuage('M-60 -60H1110V330C1060 372 1000 352 984 330C950 384 860 384 838 344C800 392 690 390 668 350C620 400 520 392 500 352C450 398 350 392 330 350C290 396 190 390 168 346C140 386 60 384 40 340C10 366 -40 360 -60 330Z', '#4b4788', '#fff') + D(K.p('M-60 -60H1110V286C1060 330 1000 316 984 292C950 340 860 340 838 302C800 350 690 346 668 308C620 356 520 350 500 310C450 354 350 350 330 308C290 352 190 346 168 304C140 342 60 340 40 298C10 322 -40 320 -60 292Z', '#38356a', RIEN));
    // ── Les six droites (tracées ici par morceaux seulement : signe et nom ; le trait passe PLUS LOIN, par-dessus les secteurs blancs, qui l'effaçaient). ──
    s += Y.map((y, i) => chevrons(K, [440, y], [640, y], 1, { k: .55, h: 11, e: 4 }) + K.t(68, y - 22, `(d<tspan dy="7" font-size="25">${i + 1}</tspan><tspan dy="-7">)</tspan>`, 32, { w: 700, a: 'start', f: nb || i > 1 ? E : '#fff', i: true })).join('');
    // ── Les angles : l'arc des mesures données passe au large, celui des angles demandés tout près. ──
    const arc = ([S, a, b], r, f, e = 3.6) => (f ? K.p(secteur(S, r, a, b), f, RIEN) : '') + K.p(secteur(S, r, a, b).replace(/^M[^L]*L/, 'M').replace('Z', ''), 'none', K.o(e));
    s += arc(ANGLES.A, 64, nb ? '#fff' : '#ffeaa0');
    s += DEMANDE.map((d, i) => arc(d, d[5], '#ffffff')).join('') + arc(ANGLES.ABC, 114, '', 4.4) + arc(ANGLES.CDE, 90, '', 4.4);
    // La bissectrice en C : deux arcs, un trait sur chacun. L'angle droit en E. Puis les droites, entières.
    s += arc([C, 0, 70], 60, '#ffffff') + Y.map(y => K.li(-40, y, 1090, y, 5)).join('') + [35, -35].map(a => `<path d="M${M(vers(C, a, 50))}L${M(vers(C, a, 70))}" ${K.o(4.4)}/>`).join('');
    const eclair = [vers(A, 122, 76), ...PTS, vers(F0, -98, 60)];
    // L'éclair : une large bande jaune, et sa ligne exacte au milieu.
    s += D(K.avec(K.fx.lueur(9, '#fff3a0'), K.p(`M${eclair.map(M).join('L')}`, 'none', `stroke="#ffdc26" stroke-width="16" stroke-linejoin="miter"`)));
    s += K.p(`M${eclair.map(M).join('L')}`, 'none', `stroke="${E}" stroke-width="21" stroke-linejoin="miter" stroke-linecap="butt"`) + K.p(`M${eclair.map(M).join('L')}`, 'none', `stroke="${nb ? '#fff' : '#ffdc26'}" stroke-width="13.5" stroke-linejoin="miter" stroke-linecap="butt"`) + K.p(`M${eclair.map(M).join('L')}`, 'none', K.o(2.6)) + PTS.map(P => K.ro(...P, 7, '#fff', K.o(3.4))).join('');
    { const u = vers([0, 0], 35, 1), v = vers([0, 0], -55, 1), k = 46; s += K.p(`M${M([E0[0] + u[0] * k, E0[1] + u[1] * k])}l${n1(v[0] * k)} ${n1(v[1] * k)}L${M([E0[0] + v[0] * k, E0[1] + v[1] * k])}`, 'none', K.o(4.4)); }
    // Les étiquettes : un cartouche pour ce qu'on sait, un rond pour ce qu'on cherche.
    const donnee = (P, t) => K.r(P[0] - (t.length > 3 ? 47 : 40), P[1] - 23, t.length > 3 ? 94 : 80, 46, nb ? '#fff' : '#ffdc26', 9, K.o(3.6)) + K.t(P[0] + 3, P[1] + 2, t, 34, { w: 800 });
    s += donnee(vers(A, -22, 116), '50°') + donnee(vers(B, 193, 168), '120°') + donnee(vers(D0, 158, 146), '105°');
    s += DEMANDE.map(([S, a, b, d, , , o], i) => { const P = vers(S, o ?? (a + b) / 2, d); return K.ro(...P, 23, '#fff', K.o(3.8)) + K.t(P[0], P[1] + 2, i + 1, 34, { w: 800 }); }).join('');
    // ── Le carnet de la météo : de la place pour écrire, une ligne par angle. ──
    const X0 = 652; s += K.g(0, 0, D(K.r(X0 + 7, 410, 332, 596, '#1c1b33', 8, 'stroke="none" opacity=".35"')) + K.r(X0, 400, 332, 596, nb ? '#fff' : c('creme'), 8, K.o(4)) + K.p(`M${X0} 456H${X0 + 332}V408Q${X0 + 332} 400 ${X0 + 324} 400H${X0 + 8}Q${X0} 400 ${X0} 408Z`, nb ? '#eee' : '#c04413', K.o(4)) + K.t(X0 + 166, 430, 'mes calculs', 34, { w: 800, f: nb ? '#111' : '#fff' }) + K.suite(6, i => K.ro(X0 + 41 + i * 50, 400, 6, nb ? '#fff' : '#2a2854', K.o(3)) + K.p(`M${X0 + 41 + i * 50} 402V384`, 'none', K.o(4))).join('')
      + DEMANDE.map((d, i) => { const y = 494 + i * 73; return K.ro(X0 + 32, y, 19, '#fff', K.o(3.4)) + K.t(X0 + 32, y + 1, i + 1, 28, { w: 800 }) + K.p(`M${X0 + 20} ${y + 34}H${X0 + 312}`, 'none', K.o(2.4, '', nb ? '#bbb' : '#c9bfa0')) + K.corr(K.t(X0 + 64, y + 1, ['50 (Z)', '120 − 50 = 70', '180 − 70 = 110', '70 (bissectrice)', '105 − 70 = 35', '90 − 35 = 55', '180 − 55 = 125'][i], 32, { w: 700, a: 'start', f: K.ROUGE })); }).join(''));
    // La vache, qui a tout prévu.
    s += K.g(838, Y[5] - 1, vache(K, F, R, L, V), 1);
    // ── La clôture : douze planches, douze mesures. ──
    s += Q(-40, 1262, 1130, 13, '#a56c37', 0, '#e6e6e6') + Q(-40, 1322, 1130, 13, '#a56c37', 0, '#e6e6e6');
    s += PLANCHES.map(([v, l], i) => { const w = 71, x = 66 + i * 77, y = 1222 + [4, 0, 6, 2][i % 4]; return F(`M${x} 1350V${y + 22}L${x + w / 2} ${y}L${x + w} ${y + 22}V1350Z`, i % 2 ? '#e0a86c' : '#d79a5a', '#ffffff', 3.8) + D(K.p(`M${x + 8} ${y + 26}V1344`, 'none', K.o(3, 'opacity=".5"', '#f3cd9c'))) + K.t(x + w / 2 + 2, 1270, v + '°', 30, { w: 800, ls: -1 }) + K.t(x + w / 2, 1318, l, 44, { w: 800 }) + ('VACARME'.includes(l) ? K.corr(K.p(`M${x} 1350V${y + 22}L${x + w / 2} ${y}L${x + w} ${y + 22}V1350Z`, 'none', K.o(7, '', K.ROUGE))) : ''); }).join('');
    s += K.p(K.suite(40, i => `M${-20 + i * 28} 1352l6 -16l6 16l7 -11l5 11`).join(''), 'none', K.o(3, '', nb ? '#999' : '#6b8a30'));
    // ── Le titre qui zigzague, le numéro, la difficulté, la consigne. ──
    const mot = [...'LE GRAND ZIGZAG'], lar = { ' ': 26, I: 28, G: 53, N: 54, D: 52, A: 53, R: 52, E: 43, L: 40, Z: 46 }, som = (n) => mot.slice(0, n).reduce((a, l) => a + (lar[l] || 50) * 1.02, 0) + Math.max(0, n - 9) * 13; let zz = '';
    mot.forEach((l, i) => { if (l === ' ') return; const x = 70 + som(i) + (lar[l] || 50) / 2, y = 96 + (i > 8 ? (i % 2 ? -14 : 14) : 0); zz += K.g(x, y, K.t(0, 0, l, 112, { F: G, f: nb ? '#fff' : '#ffdc26', q: `stroke="${nb ? '#111' : '#1c1b33'}" stroke-width="${nb ? 7 : 12}" stroke-linejoin="round" paint-order="stroke"` }), 1, i > 8 ? (i % 2 ? -7 : 7) : 0); });
    // Hors du contrôle : la boîte de chaque lettre de cette police est bien plus grande que la lettre, et elles se chevauchent exprès.
    s += K.decor(zz) + K.ro(934, 82, 42, nb ? '#fff' : c('jaune'), K.o(4.4)) + K.t(934, 85, K.n, 48, { w: 900 }) + K.points(898, 152, { pas: 36, signe: (x, y, p) => K.p(`M${x + 4} ${y - 20}L${x - 12} ${y + 3}H${x - 1}L${x - 6} ${y + 20}L${x + 12} ${y - 5}H${x + 1}Z`, p ? nb ? '#111' : '#ffdc26' : nb ? '#fff' : 'none', K.o(3, '', nb ? '#111' : '#ffdc26')) });
    s += K.consigne(68, 176, 916, 164, { z: 34, w: 600, lh: 1.17, f: nb ? '#111' : '#fff', v: 'center' });
    s += D(K.p('M-40 1494H1090V1640H-40Z', '#1c1b33', RIEN));
    return s + K.cases(1398, { cote: 84, jeu: 42, z: 62, F: 'overpass', marque: 24, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 8, K.o(4.4)) }) + K.pied({ z: 19, w: 600, f: nb ? '#111' : c('creme') }); },
  etapes: ['1 : angles alternes-internes, 50° (V). 2 : 120 − 50 = 70° (A). 3 : l’alterne-interne vaut 70°, son voisin 180 − 70 = 110° (C). 4 : (d<sub>3</sub>) est la bissectrice, 70° (A).', '5 : 105 − 70 = 35° (R). 6 : angle droit, 90 − 35 = 55° (M). 7 : 180 − 55 = 125° (E).', 'Quel vacarme !'] };
/** La vache sous son parapluie, l'air blasé ; les sabots en (0, 0). */
function vache(K, F, R, L, V) { const nb = K.nb, E = K.encre, n = '#1c1b33';
  return L('M-66 -60C-92 -56 -94 -24 -86 -10', 5) + F('M-58 -4V-44H-38V-4ZM34 -4V-44H54V-4ZM-30 -4V-40H-12V-4ZM8 -4V-40H26V-4Z', '#fffbe9') + [-58, -30, 8, 34].map(x => F(`M${x} 0V-12H${x + 20 - (x === -30 || x === 8 ? 2 : 0)}V0Z`, n, '#777777', 3)).join('') + F('M-20 -36C-20 -24 10 -24 10 -36Z', '#f2a5b5', '#eeeeee')
    + F('M-72 -70C-74 -98 -50 -102 0 -100C44 -100 62 -92 60 -62C58 -36 40 -34 -6 -34C-54 -34 -70 -40 -72 -70Z', '#fffbe9') + K.p('M-60 -92C-40 -102 -22 -98 -24 -80C-26 -62 -56 -62 -64 -76ZM4 -58C10 -72 34 -68 32 -52C30 -40 8 -42 4 -58Z', nb ? '#888' : n, RIEN)
    + F('M44 -118C26 -126 20 -112 30 -104L46 -102ZM92 -118C110 -126 116 -112 106 -104L90 -102Z', '#fffbe9') + F('M52 -122C46 -132 46 -140 52 -144C54 -136 58 -130 62 -126ZM84 -122C90 -132 90 -140 84 -144C82 -136 78 -130 74 -126Z', '#e3cfa0') + F('M44 -104C42 -128 94 -128 92 -104C92 -90 88 -80 88 -70H48C48 -80 44 -90 44 -104Z', '#fffbe9') + K.p('M44 -104C43 -118 56 -122 66 -122C64 -108 58 -98 47 -92Z', nb ? '#888' : n, RIEN) + F('M42 -72C42 -84 94 -84 94 -72C94 -58 82 -52 68 -52C54 -52 42 -58 42 -72Z', '#f2a5b5', '#eeeeee')
    + K.ro(58, -70, 3.4, E, RIEN) + K.ro(78, -70, 3.4, E, RIEN) + L('M60 -60Q68 -56 76 -60', 3.4) + K.ro(57, -100, 6.4, '#fff', K.o(2.6)) + K.ro(80, -100, 6.4, '#fff', K.o(2.6)) + K.ro(58, -98, 3, E, RIEN) + K.ro(81, -98, 3, E, RIEN) + L('M49 -102H65M72 -102H88', 4)
    + L('M10 -98V-168', 6) + F('M-86 -146C-80 -210 100 -210 106 -146C96 -156 82 -156 74 -146C64 -158 50 -158 42 -147C32 -158 -12 -158 -22 -147C-30 -158 -46 -158 -54 -146C-62 -156 -76 -156 -86 -146Z', '#e8622c', '#ffffff') + L('M10 -194V-204M-22 -147C-18 -170 -8 -186 10 -194C28 -186 38 -170 42 -147', 3.6); }

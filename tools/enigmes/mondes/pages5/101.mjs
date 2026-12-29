// LES PANNEAUX DU DÉSERT — huit panneaux ont la forme d'un quadrilatère codé ; la fiche de route en décrit cinq. À chaque description, un seul panneau, donc une lettre.
// Les pièges : le carré posé sur la pointe (« un losange ! »), le losange couché (« un parallélogramme »), le cerf-volant aux côtés égaux deux à deux mais voisins, le trapèze qui n'a qu'une paire de côtés opposés égaux.
// Unicité : verifier() lit les codages (prouve : ce qu'ils démontrent, jamais ce que l'œil croit voir), exige un seul panneau par description, et honnete() vérifie que chaque dessin est tracé comme il est codé.
import { RIEN, centre, code, crayon, dehors, doux, honnete, marqueAngle, para, prouve, tourne, trace } from '../outils-5-11.mjs';
const PANNEAUX = [
  { l: 'L', Q: centre([[0, 0], [196, 0], [135, -115], [0, -115]]), c: { droits: [0, 3], ang: { 1: 62 } }, f: 'jaune', t: [-24, 8] },
  { l: 'S', Q: centre([[0, 0], [68.7, 72], [0, 194], [-68.7, 72]]), c: { cotes: [1, 2, 2, 1] }, f: 'creme', t: [0, -12] },
  { l: 'E', Q: para(182, 114, 70, 9), c: { cotes: [1, 2, 1, 2], ang: { 0: 70 }, long: { 0: 8, 3: 5 } }, f: 'menthe', t: [44, -2] },
  { l: 'A', Q: centre([[0, 0], [206, 0], [156, -124], [50, -124]]), c: { cotes: [3, 1, 2, 1] }, f: 'corail', t: [0, 4] },
  { l: 'M', Q: para(134, 134, 90, 45), c: { cotes: [1, 1, 1, 1], droits: [3] }, f: 'menthe', t: [0, 6] },
  { l: 'O', Q: para(146, 146, 65, 0), c: { cotes: [1, 1, 1, 1], ang: { 0: 65 } }, f: 'jaune', t: [20, -10] },
  { l: 'U', Q: centre([[0, 0], [172, 0], [88, -101], [0, -131.4]]), c: { droits: [0], cotes: [0, 1, 0, 1] }, f: 'creme', t: [-22, 6] },
  { l: 'T', Q: para(186, 124, 90, -13), c: { droits: [0, 1, 2, 3], long: { 0: 9, 1: 6 } }, f: 'corail', t: [0, 0] }];
const FICHE = [['Un carré.', q => q.carre], ['Un losange, mais pas un carré.', q => q.los && q.pasRect], ['Un rectangle, mais pas un carré.', q => q.rect && q.pasLos], ['Un parallélogramme, ni rectangle ni losange.', q => q.para && q.pasRect && q.pasLos], ['Exactement deux angles droits.', (q, c) => (c.droits || []).length === 2 && !q.rect]];
const trouve = (i) => { const L = PANNEAUX.filter(p => FICHE[i][1](prouve(p.c), p.c)); if (L.length !== 1) throw new Error(`ligne ${i + 1} : ${L.length} panneaux`); return L[0]; };
const POS = [[180, 482], [388, 492], [640, 476], [868, 488], [172, 750], [412, 770], [634, 762], [852, 758]];
export default { nom: 'Les panneaux du désert', reponse: 'MOTEL', dur: 1, maths: ['reconnaître un parallélogramme particulier à son codage'], mecanisme: 'des panneaux codés, une fiche', monde: 'une route de 1960, des cactus géants, un tatou en décapotable', source: '5e, chapitre 11',
  police: 'overpass', polices: ['pacifico', 'bowlby-one'], C: { encre: '#2b2033', ciel: '#8ed3cf', sable: '#f6bf7a', terre: '#d9643f', corail: '#f58a72', jaune: '#ffd257', menthe: '#a9e0c8', creme: '#fff6df', vert: '#3f8f63', route: '#4a4358', corr: '#c4123f' },
  NB: { ciel: '#ffffff', sable: '#ffffff', terre: '#e4e4e4', corail: '#ffffff', jaune: '#ffffff', menthe: '#ffffff', creme: '#ffffff', vert: '#e2e2e2', route: '#ffffff' },
  consigne: 'La fiche de route décrit cinq panneaux. Lis leurs codages, trouve-les un par un, et écris leurs lettres.',
  pouce: 'Un carré posé sur la pointe, c’est toujours un carré. Que disent les petits traits ?',
  verifier: () => { PANNEAUX.forEach(p => honnete(p.Q, p.c, p.l)); return FICHE.map((_, i) => trouve(i).l).join(''); },
  marque: (K, i) => K.ro(0, 0, 27, K.c('jaune'), K.o(3.6)) + K.t(0, 1, i + 1, 38, { w: 800 }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, P = crayon(K, 3.6), q = K.alea(101);
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#5fc0c6'], [.18, '#a7dfd3'], [.32, '#ffe6b8'], [.4, '#ffd59a']]));
    // Le soleil, ses anneaux d'affiche, et les mesas en trois plans.
    s += nb ? K.ro(700, 392, 150, '#fff', K.o(3, '', '#bbb')) : [[250, .22], [200, .35], [150, 1]].map(([r, o]) => K.ro(700, 392, r, '#fff3cf', `${RIEN} opacity="${o}"`)).join('');
    const mesa = (x, y, w, h, f, g) => { const d = `M${x} ${y}L${x + 26} ${y - h * .42}L${x + 34} ${y - h}H${x + w - 40}L${x + w - 28} ${y - h * .44}L${x + w} ${y}Z`; return P.A(d, f, g) + P.O(`M${x + 34} ${y - h}h22l-10 ${h * .5}l-26 ${h * .5}h-20L${x + 26} ${y - h * .42}Z`, '#ffffff', 'opacity=".18"') + P.D(`M${x + 34} ${n1(y - h * .72)}H${x + w - 36}M${x + 28} ${n1(y - h * .46)}H${x + w - 30}`, 3, nb ? '#999' : '#8f3423', '#999999', nb ? '' : 'opacity=".35"'); };
    s += mesa(-60, 560, 260, 150, '#e88a5b', '#f2f2f2') + mesa(300, 560, 190, 108, '#e88a5b', '#f2f2f2') + mesa(900, 560, 260, 176, '#d9643f', '#e6e6e6') + mesa(160, 560, 120, 74, '#d9643f', '#e6e6e6');
    s += P.A('M-40 546Q240 520 520 542T1090 530V1640H-40Z', '#f6bf7a', '#ffffff') + P.O('M-40 640Q240 590 560 660T1090 650V760Q700 700 380 740T-40 720Z', '#eaa55f', 'opacity=".7"') + P.O('M-40 860Q300 800 620 880T1090 860V1640H-40Z', '#eaa55f', 'opacity=".7"');
    // La route qui serpente au loin.
    s += P.A('M478 545C600 560 330 572 306 600C282 630 760 614 1090 580V612C800 642 190 682 224 600C252 562 530 560 456 545Z', '#4a4358', '#ffffff') + P.D('M467 549C566 562 290 570 264 604C244 648 760 634 1090 597', 3.4, '#ffd257', '#777777', 'stroke-dasharray="16 13"');
    s += nb ? '' : K.p(K.suite(46, () => `M${n1(q(-20, 1040))} ${n1(q(690, 1290))}q10 -6 20 0`).join(''), 'none', K.o(3, 'opacity=".45"', '#b9743c'));
    // Les cactus : des côtes et des épines. (Ils étaient gradués comme des règles : cela invitait à mesurer les panneaux.)
    const cactus = (x, y, h, k, bras) => { let g = P.O(`M${-40 * k} 0q60 -16 150 0q-60 14 -150 0Z`, '#b9743c', 'opacity=".35"'); for (const [d, b, t] of bras) g += P.T(`M0 ${-b}H${d * (30 * k + 14)}q${d * 16} 0 ${d * 16} -18V${-t}`, 34 * k, '#3f8f63', '#e2e2e2', 4); g += P.T(`M0 0V${-h}`, 62 * k, '#3f8f63', '#e2e2e2', 4) + (nb ? '' : K.p(`M${16 * k} -10V${-h}`, 'none', K.o(16 * k, 'opacity=".5"', '#6cb985')));
      return K.g(x, y, g + K.p([-14, 2].map(a => `M${n1(a * k)} -4V${-h + 6}`).join(''), 'none', K.o(3, nb ? '' : 'opacity=".45"', nb ? '#999' : E)) + K.p(K.suite(Math.floor(h / 34), i => `M${n1((i % 2 ? -22 : -6) * k)} ${-18 - i * 34}l-6 -7m6 7l6 -7`).join(''), 'none', K.o(2.8))); };
    s += cactus(28, 700, 316, 1, [[1, 190, 268]]) + cactus(1034, 860, 470, 1.05, [[-1, 330, 420]]);
    // ── L'enseigne du motel : le titre, l'écusson de la route, trois petits cactus. ──
    s += P.F('M66 62Q66 44 84 44H700L786 104L700 176H84Q66 176 66 158Z', '#e2553b', '#ffffff', 5) + (nb ? '' : K.p('M80 72Q80 58 94 58H695L764 104', 'none', K.o(4, 'opacity=".6"', '#ffb59e'))) + [104, 148, 192, 236, 326, 370].map(x => K.ro(x, 160, 6, nb ? '#fff' : '#fff3cf', K.o(2))).join('');
    s += K.decor(K.t(360, 88, 'Les panneaux', 84, { F: 'pacifico', f: nb ? '#111' : '#fff6df' })) + P.F('M430 148H812Q824 148 824 160V204Q824 216 812 216H430Q418 216 418 204V160Q418 148 430 148Z', '#2f8f93', '#ffffff', 5) + K.t(621, 190, 'DU DÉSERT', 46, { F: 'bowlby-one', f: nb ? '#111' : '#fff6df' });
    s += K.g(916, 102, P.F('M-60 -46Q-38 -40 -24 -54Q0 -40 24 -54Q38 -40 60 -46Q72 -10 60 16Q52 42 0 58Q-52 42 -60 16Q-72 -10 -60 -46Z', '#fff6df', '#ffffff', 5) + K.p('M-64 -22H64', 'none', K.o(4)) + K.t(0, 10, K.n, 52, { F: 'bowlby-one' }));
    s += K.points(870, 200, { pas: 44, signe: (x, y, p) => { const d = `M${x} ${y + 20}V${y - 16}M${x} ${y + 8}H${x - 13}V${y - 5}M${x} ${y + 2}H${x + 13}V${y - 11}`; return K.p(d, 'none', K.o(14)) + K.p(d, 'none', K.o(7.5, '', p ? (nb ? '#111' : c('vert')) : '#ffffff')); } });
    // ── Le grand panneau d'affichage : la consigne. ──
    s += [[190, 0], [860, 0]].map(([x]) => P.Fq(x - 9, 360, 18, 60, '#9b5a3a', 0)).join('') + (nb ? '' : K.r(74, 238, 912, 150, '#2b2033', 8, `${RIEN} opacity=".25"`)) + P.Fq(66, 228, 918, 152, '#fff6df', 8, '#ffffff', 5) + K.consigne(92, 232, 866, 146, { z: 42, w: 600, lh: 1.08, a: 'center', v: 'center' });
    // ── Les huit panneaux. ──
    s += PANNEAUX.map((p, i) => { const [x, y] = POS[i], Q = p.Q, bas = Math.max(...Q.map(v => v[1])), sol = i < 4 ? 120 : 114, gg = FICHE.findIndex((_, j) => trouve(j) === p), C0 = [0, 0];
      let g = P.O(`M-46 ${sol}q46 -13 104 0q-48 12 -104 0Z`, '#b9743c', 'opacity=".45"') + P.Fq(-8, 0, 16, sol, '#9b5a3a', 3) + (nb ? '' : K.p(trace(Q), '#2b2033', `${RIEN} opacity=".28" transform="translate(6 8)"`));
      g += K.p(trace(Q), c(p.f), K.o(5.5)) + code(K, Q, p.c, { e: 5, h: 14, r: i === 7 ? 34 : 40, hc: 12, k: .5 });
      for (const [k, a] of Object.entries(p.c.ang || {})) g += marqueAngle(K, Q[(+k + 3) % 4], Q[k], Q[(+k + 1) % 4], a + '°', { z: 36, r: 32, e: 4, w: 700, m: i === 2 ? 17 : 5, kw: .5 });
      for (const [k, v] of Object.entries(p.c.long || {})) { const [X, Y] = dehors(Q[k], Q[(+k + 1) % 4], C0, 31, k === '3' ? .3 : k === '1' ? .5 : i === 2 ? .25 : .2); g += K.t(X, Y, v, 40, { w: 800, halo: nb ? '#fff' : '#fff3d6', he: 10 }); }
      g += K.t(p.t[0], p.t[1], p.l, 66, { w: 900 });
      return K.g(x, y, g) + (gg < 0 ? '' : K.corr(K.ro(x + 40, y + 102, 27, '#fff', K.o(6, '', K.ROUGE)) + K.t(x + 40, y + 103, gg + 1, 38, { w: 800, f: K.ROUGE }) + K.ro(x + p.t[0], y + p.t[1] - 3, 38, 'none', K.o(7, '', K.ROUGE)))); }).join('');
    // ── La fiche de route. ──
    s += (nb ? '' : K.r(76, 916, 906, 380, '#2b2033', 16, `${RIEN} opacity=".25"`)) + P.Fq(66, 904, 918, 382, '#fff6df', 16, '#ffffff', 5) + P.F('M66 920Q66 904 82 904H968Q984 904 984 920V974H66Z', '#28797d', '#eeeeee', 5) + K.t(522, 942, 'FICHE DE ROUTE', 42, { F: 'bowlby-one', f: nb ? '#111' : '#fff6df', ls: 3 }) + [[112, 0], [938, 0]].map(([x]) => K.ro(x, 939, 13, nb ? '#fff' : '#ffd257', K.o(3.4))).join('');
    s += FICHE.map(([d], i) => { const y = 1008 + i * 60; return (i ? K.li(96, y - 30, 948, y - 30, 2.4, 'stroke-dasharray="4 9" opacity=".5"') : '') + K.ro(118, y, 24, c('jaune'), K.o(3.4)) + K.t(118, y + 1, i + 1, 36, { w: 800 }) + K.t(158, y + 3, d, 38, { w: 600, a: 'start' }); }).join('');
    // ── La route, tout devant ; la décapotable et son tatou. ──
    s += P.A('M-40 1312H1090V1640H-40Z', '#4a4358', '#ffffff') + K.li(-40, 1312, 1090, 1312, 5) + P.D('M-20 1493H1090', 6, '#ffd257', '#888888', 'stroke-dasharray="70 44"');
    s += K.g(852, 1418, tatou(K, P), .98);
    return s + K.cases(1370, { cote: 104, jeu: 24, x: 376, z: 76, marque: 28, dessin: (x, y, w) => K.r(x, y, w, w, '#ffffff', 12, K.o(5)) }) + K.pied({ z: 20, w: 600, f: nb ? '#111' : '#fff6df' }); },
  etapes: ['Panneau par panneau : 1, quatre côtés égaux et un angle droit : un carré, même sur la pointe (M).', '2, quatre côtés égaux et 65° : un losange (O). 3, quatre angles droits, 9 et 6 : un rectangle (T). 4, côtés opposés égaux, 70°, 8 et 5 : un parallélogramme (E). 5, exactement deux angles droits : le trapèze rectangle (L).', 'S et A ne sont pas des parallélogrammes : leurs côtés opposés ne sont pas égaux deux à deux. Bonne nuit au MOTEL.'] };
/** Un tatou à lunettes noires au volant d'une décapotable à ailerons ; les roues posées sur y = 56. */
function tatou(K, P) { const nb = K.nb, R = (x) => K.ro(x, 34, 27, nb ? '#555' : '#2b2033', K.o(3)) + K.ro(x, 34, 16, nb ? '#fff' : '#fff6df', K.o(3)) + K.ro(x, 34, 5, K.encre, RIEN);
  let s = P.O('M-140 62q140 -16 280 0q-140 14 -280 0Z', '#2b2033', 'opacity=".5"');
  // Le tatou : la carapace en bandes, le museau, une oreille au vent, les lunettes.
  s += P.F('M-34 -18Q-40 -74 -2 -82Q34 -84 40 -40L44 -8H-34Z', '#c98d66', '#ffffff') + K.p('M-33 -34Q0 -48 40 -36M-32 -52Q0 -66 34 -56M-22 -70Q2 -80 24 -72', 'none', K.o(3)) + P.F('M8 -84L-4 -120Q8 -126 20 -112L26 -92Z', '#e9b48f', '#ffffff', 3.4) + P.F('M4 -74Q10 -98 36 -96Q58 -94 88 -72Q92 -62 80 -60Q50 -52 22 -54Q4 -58 4 -74Z', '#e9b48f', '#ffffff') + K.ro(87, -67, 5, K.encre, RIEN) + K.p('M28 -92H64Q64 -74 48 -74Q34 -74 28 -92Z', nb ? '#111' : '#2b2033', K.o(3)) + K.li(28, -90, 8, -88, 4) + K.p('M52 -62Q62 -56 70 -62', 'none', K.o(3));
  s += P.F('M-6 -96Q-20 -92 -44 -108Q-34 -88 -52 -78Q-26 -72 -6 -84Z', '#e2553b', '#dddddd', 3.4);
  // Le pare-brise, le volant, la caisse et son aileron.
  s += P.F('M62 -16L84 -58L92 -56L78 -14Z', '#cfeeee', '#ffffff', 3.4) + K.p('M50 -14L62 -36', 'none', K.o(6)) + P.F('M-142 -40L-96 -20H-70Q-60 -8 -44 -8H60Q90 -14 118 -8Q136 -4 138 16V34H-134Q-144 10 -130 -12Z', '#f58a72', '#ffffff', 4.4) + P.F('M-142 -40L-96 -20L-124 -14Z', '#e2553b', '#dddddd', 3.4) + P.O('M-128 4H134Q138 10 138 16H-132Z', '#fff6df', 'opacity=".9"') + K.li(-20, -6, -26, 32, 3) + K.li(-14, 10, 4, 10, 4) + P.Fr(130, 4, 9, '#ffd257', '#ffffff', 3.4) + R(-88) + R(88) + P.F('M-146 34H-120V44H-146ZM118 34H146V44H118Z', '#dfe7e7', '#ffffff', 3.4); return s; }

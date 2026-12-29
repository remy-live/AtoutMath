// LA MARELLE — six enfants ont chacun deux pieds sur la même marelle ; on les reconnaît au dessin de leurs semelles. On additionne les deux cases ; dans le ciel, la somme donne une lettre.
// Le piège : ne voir qu'un pied (la somme n'est pas dans le ciel), ou prendre deux semelles différentes ; une addition fausse d'un tombe sur O, R ou I.
// L'unicité : verifier() retrouve les empreintes DESSINÉES, en exige deux par semelle, additionne leurs cases et lit le ciel ; les six sommes sont différentes. Lues de 5 à 13, les lettres du ciel ne donnent rien.
import { coeur, etoile, pinceau } from '../outils-4A.mjs';
const SEMELLES = ['raies', 'etoile', 'pois', 'damier', 'coeur', 'vagues'];
// case → les semelles posées dessus (une majuscule de place : 0 à gauche, 1 à droite du nombre)
const PAS = { 1: ['etoile'], 2: ['damier', 'coeur'], 3: ['damier'], 4: ['vagues', 'raies'], 5: ['pois', 'vagues'], 6: ['etoile'], 7: ['raies'], 8: ['coeur', 'pois'] };
const CIEL = { 5: 'K', 6: 'O', 7: 'A', 8: 'R', 9: 'T', 10: 'E', 11: 'B', 12: 'I', 13: 'S' };
const cases = (m) => Object.entries(PAS).flatMap(([n, L]) => L.filter(x => x === m).map(() => +n));
export default { nom: 'La marelle', reponse: 'BASKET', dur: 1, maths: ['additions jusqu’à 13'], mecanisme: 'additionner les cases sous les pieds', monde: 'une cour d’école vue du toit, craie sur bitume, ombres d’enfants', source: 'classe 5',
  police: 'patrick-hand', polices: ['fredericka-the-great', 'cabin-sketch', 'nunito'], C: { encre: '#26303c', bitume: '#46525f', craie: '#fbf7ec', jaune: '#ffd95e', rose: '#ff9dbb', bleu: '#8fd6f0', vert: '#a6e08a', orange: '#ffb070', lilas: '#cdb4f2', corr: '#d81b57' },
  NB: { bitume: '#ffffff', craie: '#111111', jaune: '#111111' },
  consigne: 'Retrouve chaque paire de pieds. Additionne leurs cases : le ciel donne la lettre. Écris-la sous la semelle.', pouce: 'Regarde bien sous la chaussure : les deux pieds d’une paire ont le même dessin.',
  verifier: () => { const S = SEMELLES.map(m => { const L = cases(m); if (L.length !== 2) throw new Error(m + ' : ' + L.length + ' pieds'); return L[0] + L[1]; }); if (new Set(S).size !== S.length) throw new Error('deux sommes pareilles'); return S.map(n => CIEL[n]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, G = 'fredericka-the-great', CR = c('craie'), JA = c('jaune'), n1 = K.n1, { F, R, V, S } = pinceau(K), TEINTE = { raies: '#ff9dbb', etoile: '#ffd95e', pois: '#8fd6f0', damier: '#a6e08a', coeur: '#ffb070', vagues: '#cdb4f2', rond: '#fbf7ec' };
    const cr = (d, e = 6, f = CR, q = '') => K.p(d, 'none', K.o(nb ? Math.min(e, 5) : e, q, f)), craie = (s) => K.avec(K.fx.craie(.75), s);
    // Le bitume : son grain, ses gravillons, une fissure.
    let s = K.fond(c('bitume')) + (nb ? '' : K.grain(.42, '#1d2630', { fin: .7 }) + K.grain(.2, '#ffffff', { fin: .55, g: 9 }));
    if (!nb) s += K.p('M980 -10L1000 60L984 110L1016 170L1070 190', 'none', K.o(3, 'opacity=".45"', '#26303c'));
    // ── Les ombres longues de trois enfants qui se donnent la main : ils sont hors de la page, en bas à gauche. ──
    const enfant = (x, y, k, a, natte) => K.g(x, y, K.p('M-14 0L-22 -112C-26 -150 -30 -176 -26 -204C-40 -186 -58 -166 -76 -150L-86 -160C-66 -184 -48 -212 -30 -232C-18 -242 18 -242 30 -232C48 -212 66 -184 86 -160L76 -150C58 -166 40 -186 26 -204C30 -176 26 -150 22 -112L14 0H-1L0 -96L1 0Z', nb ? '#e4e4e4' : '#2b3642', '') + K.ov(0, -282, 33, 38, nb ? '#e4e4e4' : '#2b3642', '') + (natte ? K.p('M-28 -296C-50 -310 -62 -286 -56 -262L-42 -270ZM28 -296C50 -310 62 -286 56 -262L42 -270Z', nb ? '#e4e4e4' : '#2b3642', '') : K.p('M-34 -292C-30 -330 30 -330 34 -292L58 -290V-284H30Z', nb ? '#e4e4e4' : '#2b3642', '')), k, a);
    s += `<g ${nb ? '' : 'opacity=".72"'}>` + enfant(96, 1262, 1.02, -6, 1) + enfant(258, 1262, .92, -4, 0) + enfant(408, 1262, 1.05, -1, 1) + '</g>';
    // ── La marelle : le ciel en haut, huit cases dessous. ──
    const XM = 690, H0 = 442, HC = 132, L = 250, CASES = { 7: [XM - L, H0], 8: [XM, H0], 6: [XM - L / 2, H0 + HC], 4: [XM - L, H0 + 2 * HC], 5: [XM, H0 + 2 * HC], 3: [XM - L / 2, H0 + 3 * HC], 2: [XM - L / 2, H0 + 4 * HC], 1: [XM - L / 2, H0 + 5 * HC] };
    const dome = `M${XM - 290} ${H0}C${XM - 290} ${H0 - 330} ${XM + 290} ${H0 - 330} ${XM + 290} ${H0}Z`;
    s += K.p(dome, nb ? '#fff' : '#5d7f9c', nb ? '' : 'opacity=".55"') + (nb ? '' : Object.values(CASES).map(([x, y]) => K.r(x, y, L, HC, '#ffffff', 0, 'opacity=".07"')).join(''));
    s += craie(cr(dome, 8, nb ? CR : '#bfe6f7') + Object.values(CASES).map(([x, y]) => cr(`M${x + 2} ${y}L${x + L - 1} ${y + 2}L${x + L} ${y + HC}L${x} ${y + HC - 1}Z`, 7)).join(''));
    // Une semelle : (0, 0) en son milieu, 124 de long. droite : le pied droit.
    const SEM = 'M-22 -54C-32 -36 -29 -10 -19 8C-16 22 -19 36 -17 48C-13 64 13 64 16 48C18 34 14 22 17 8C28 -14 27 -40 15 -56C5 -67 -14 -67 -22 -54Z', D = nb ? '#111' : '#26303c';
    const dessin = { raies: K.suite(8, i => K.r(-40, -62 + i * 17, 80, 8.5, D, 0, '')).join(''), etoile: K.g(-3, -26, K.p(etoile(25, 10.5), D, '')) + K.g(-1, 40, K.p(etoile(15, 6.5), D, '')), pois: [[-14, -48], [7, -46], [-4, -30], [15, -29], [-19, -24], [-10, -10], [8, -12], [-2, 6], [-9, 24], [8, 24], [-1, 40], [-12, 50], [11, 50]].map(([x, y]) => K.ro(x, y, 5.6, D, '')).join(''), damier: K.suite(48, i => (i % 4 + Math.floor(i / 4)) % 2 ? '' : K.r(-34 + i % 4 * 16.5, -68 + Math.floor(i / 4) * 11.5, 16.5, 11.5, D, 0, '')).join(''), coeur: K.g(-3, -26, K.p(coeur, D, ''), .52) + K.g(-1, 42, K.p(coeur, D, ''), .32), vagues: K.suite(6, i => K.p(`M-40 ${-46 + i * 20}l10 -10l10 10l10 -10l10 10l10 -10l10 10l10 -10l10 10`, 'none', K.o(5.4, '', D))).join(''), rond: K.ro(-3, -27, 19, D, '') + K.ro(-1, 42, 10, D, '') };
    const pied = (x, y, m, droite, k = .92, a = 0, id = '') => K.g(x, y, K.p(SEM, nb ? '#fff' : TEINTE[m], '') + K.dans('se' + id, `<path d="${SEM}"/>`, dessin[m]) + K.p(SEM, 'none', K.o(4.4, '', nb ? '#111' : TEINTE[m])), k, a, droite ? -k : k);
    // Les nombres et les empreintes.
    let vu = {}; for (const [n, [x, y]] of Object.entries(CASES)) { const L_ = PAS[n]; s += craie(K.t(x + 48, y + HC / 2 + 2, n, 84, { F: 'nunito', w: 800, f: CR })) + L_.map((m, i) => { const d = vu[m] ? 1 : 0; vu[m] = 1; return pied(x + (L_.length === 1 ? 160 : 128 + i * 74), y + HC / 2 + (i ? 4 : -1), m, d, .9, [-7, 8, 5, -5][(+n + i) % 4], n + '-' + i); }).join(''); }
    // Le ciel : neuf sommes, neuf lettres. Un nuage de craie chacune.
    const N9 = [[-138, -178], [0, -186], [138, -178], [-196, -112], [-66, -112], [66, -112], [196, -112]], LI = [[5, -72, -190], [6, 72, -190], [7, -146, -122], [8, 0, -122], [9, 146, -122], [10, -211, -48], [11, -70, -48], [12, 71, -48], [13, 212, -48]];
    const nuee = (x, y, n) => K.p(`M${x - 50} ${y + 27}c-24 0 -24 -30 -4 -32c-2 -22 24 -30 36 -20c14 -14 46 -12 52 4c24 -6 40 12 32 28c4 12 -8 20 -20 20Z`, nb ? '#fff' : '#fbf7ec', nb ? K.o(3) : 'opacity=".96"') + K.t(x - 30, y + 2, n, 42, { F: 'nunito', w: 700, f: nb ? '#111' : '#2c6d94' }) + K.p(`M${x + 1} ${y + 2}h9m-5 -6l7 6l-7 6`, 'none', K.o(3.4)) + K.t(x + 36, y + 2, CIEL[n], 44, { F: 'nunito', w: 900 });
    s += LI.map(([n, dx, dy]) => { const x = XM + dx, y = H0 + dy; return nuee(x, y, n) + (SEMELLES.some(m => cases(m)[0] + cases(m)[1] === n) ? K.corr(K.ro(x + 36, y + 1, 28, 'none', K.o(6, '', K.ROUGE))) : ''); }).join('');
    // ── Le titre à la craie, le numéro, la consigne. ──
    s += K.g(74, 146, craie(K.t(0, 0, 'La marelle', 124, { F: G, a: 'start', f: CR })), 1, -2.5) + craie(cr('M70 214C240 200 390 196 520 190', 7, JA));
    s += craie(cr('M886 92A46 46 0 1 1 978 92A46 46 0 1 1 884 98', 7, JA)) + K.t(932, 94, K.n, 60, { F: 'cabin-sketch', w: 700, f: CR });
    s += K.points(776, 92, { pas: 40, signe: (x, y, p) => K.g(x, y, K.p('M-9 -20H9V20H-9Z', p ? JA : 'none', K.o(3.4, '', JA)), 1, 14) });
    s += K.consigne(66, 236, 330, 400, { z: 43, lh: 1.1, f: CR });
    // Un exemple, à côté : deux pieds, deux cases, une somme.
    s += craie(cr('M70 676H188V800H70ZM248 676H366V800H248Z', 6)) + K.t(98, 712, 2, 52, { F: 'nunito', w: 800, f: CR }) + K.t(276, 712, 4, 52, { F: 'nunito', w: 800, f: CR }) + pied(148, 738, 'rond', 0, .86, -6, 'x1') + pied(326, 738, 'rond', 1, .86, 6, 'x2') + K.t(218, 740, '+', 60, { F: 'nunito', w: 800, f: CR }) + K.t(166, 846, '2 + 4 = 6', 48, { F: 'nunito', w: 800, f: JA }) + nuee(364, 848, 6);
    // La corde à sauter et les craies oubliées.
    // La corde à sauter, un ballon et ses ombres, trois craies oubliées.
    const corde = 'M884 1000C850 930 960 900 990 960C1016 1016 900 1040 890 1100C882 1160 980 1170 1000 1120C1012 1090 960 1070 940 1110';
    s += (nb ? K.p(corde, 'none', K.o(13)) + K.p(corde, 'none', K.o(6, '', '#fff')) : K.p(corde, 'none', K.o(9, 'opacity=".5" transform="translate(7 9)"', '#1f2832')) + K.p(corde, 'none', K.o(9, '', '#ff7a8f')) + K.p(corde, 'none', K.o(4, 'stroke-dasharray="2 13"', '#ffffff'))) + [[884, 1000, -60], [940, 1110, 120]].map(([x, y, a]) => K.g(x, y, (nb ? '' : K.r(-3, -5, 56, 20, '#1f2832', 9, 'opacity=".45"')) + K.r(-6, -11, 56, 21, nb ? '#fff' : '#ffd95e', 9, nb ? K.o(3.6) : '') + K.p('M8 -11V10M20 -11V10', 'none', K.o(3, '', nb ? '#111' : '#d99a1f')), 1, a)).join('');
    s += (nb ? '' : K.ov(902, 644, 48, 45, '#1f2832', 'opacity=".5"')) + K.g(892, 636, K.dans('bal', '<circle cx="904" cy="642" r="54"/>', K.r(840, 580, 130, 130, nb ? '#fff' : '#fbf7ec', 0, '') + K.p('M850 600Q904 640 958 600V570H850ZM850 688Q904 644 958 688V720H850Z', nb ? '#d9d9d9' : '#ff7a5c', K.o(nb ? 3.4 : 0.1)) + S('M880 596A54 54 0 0 1 930 606Q900 606 868 640A54 54 0 0 1 880 596Z', '#ffffff', 'opacity=".55"')) + (nb ? K.ro(904, 642, 54, 'none', K.o(4.6)) : ''), .85).replace('scale(0.85 0.85)', 'scale(.85) translate(-904 -642)');
    s += [[868, 1196, 24, '#8fd6f0'], [908, 1212, -32, '#ffd95e'], [480, 906, 62, '#a6e08a']].map(([x, y, a, f]) => K.g(x, y, (nb ? '' : K.r(-24, -3, 54, 16, '#1f2832', 5, 'opacity=".5"')) + K.r(-28, -8, 54, 15, nb ? '#fff' : f, 5, nb ? K.o(3.4) : ''), 1, a)).join('');
    // ── Les cases : six carrés de craie blanche, sous leur semelle. ──
    s += SEMELLES.map((m, i) => K.g(150 + i * 150, 1282, K.g(0, 0, pied(0, 0, m, 0, .94, 90, 'c' + i)))).join('');
    return s + K.cases(1322, { cote: 114, jeu: 36, F: 'nunito', dessin: (x, y, k) => K.avec(K.fx.rugueux(4, .06), K.r(x, y, k, k, nb ? '#fff' : '#fbf7ec', 4, nb ? K.o(4) : K.o(5, '', '#ffffff'))) }) + K.pied({ z: 22, f: CR }); },
  etapes: ['Les semelles rayées sont sur 4 et sur 7 : 4 + 7 = 11, et 11 donne B. Les étoiles : 1 + 6 = 7, c’est A.', 'Le mot, on l’a aux pieds depuis le début. On fait un double nœud, et on saute !'] };

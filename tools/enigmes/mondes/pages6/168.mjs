// LE MOT DANS LE MIROIR — l'hôpital des jouets : douze plaques, chacune au bord d'un miroir. Quels mots restent exactement les mêmes dans leur reflet ? En haut, le miroir est au sol (axe horizontal) ; en bas, il est au mur (axe vertical).
// Les pièges : MOTO (ses lettres se plient de gauche à droite, pas de haut en bas), KAYAK et SOS (ils se lisent dans les deux sens, mais K et S se retournent), YOYO (ses lettres sont bonnes, leur ordre s'inverse).
// Les lettres sont tracées ici, point par point : dans une police, la panse du B n'est jamais tout à fait symétrique, et le dessin mentirait.
// Unicité : verifier() plie tous les points de chaque mot DESSINÉ autour de l'axe horizontal ou vertical de sa plaque, et compare avec le mot de départ.
import { RIEN, crayon, memes, n1, pastille, signes } from '../outils-6-17.mjs';
const arc = (x, y, a, b, d, f, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = (d + (f - d) * i / n) * Math.PI / 180; return [x + a * Math.cos(t), y + b * Math.sin(t)]; }), panse = [[0, 0], ...arc(3.2, 2.5, 2.5, 2.5, -90, 90), [0, 5]];
// L'alphabet : largeur, puis les traits ; dix unités de haut.
const ABC = { A: [6, [[0, 10], [3, 0], [6, 10]], [[1.2, 6], [4.8, 6]]], B: [5.7, [[0, 0], [0, 10]], panse, panse.map(([x, y]) => [x, 10 - y])], C: [6, arc(3.4, 5, 3.4, 5, 50, 310, 24)], D: [6, [[0, 0], [0, 10]], [[0, 0], ...arc(2.4, 5, 3.6, 5, -90, 90, 16), [0, 10]]], E: [5.2, [[5.2, 0], [0, 0], [0, 10], [5.2, 10]], [[0, 5], [4.4, 5]]], H: [6, [[0, 0], [0, 10]], [[6, 0], [6, 10]], [[0, 5], [6, 5]]], I: [0, [[0, 0], [0, 10]]], K: [5.6, [[0, 0], [0, 10]], [[5.6, 0], [0, 5], [5.6, 10]]], L: [5, [[0, 0], [0, 10], [5, 10]]], M: [7, [[0, 10], [0, 0], [3.5, 6], [7, 0], [7, 10]]], N: [6, [[0, 10], [0, 0], [6, 10], [6, 0]]], O: [7, arc(3.5, 5, 3.5, 5, 0, 360, 32)], P: [5.7, [[0, 0], [0, 10]], panse], R: [5.8, [[0, 0], [0, 10]], panse, [[2.8, 5], [5.8, 10]]], S: [5.6, [...arc(2.8, 2.6, 2.8, 2.6, -30, -270, 16), ...arc(2.8, 7.6, 2.8, 2.4, -90, 150, 16)]], T: [6, [[0, 0], [6, 0]], [[3, 0], [3, 10]]], U: [6, [[0, 0], ...arc(3, 6.6, 3, 3.4, 180, 0, 16), [6, 0]]], V: [6.4, [[0, 0], [3.2, 10], [6.4, 0]]], X: [6, [[0, 0], [6, 10]], [[6, 0], [0, 10]]], Y: [6, [[0, 0], [3, 5], [6, 0]], [[3, 5], [3, 10]]] };
/** Un mot : ses traits, centrés sur (0, 0), à l'échelle k. */
const ecrit = (mot, k) => { let x = 0; const T = []; for (const l of mot) { const [w, ...t] = ABC[l]; T.push(...t.map(q => q.map(([a, b]) => [(x + a) * k, (b - 5) * k]))); x += w + 2.3; } const L = (x - 2.3) * k; return T.map(q => q.map(([a, b]) => [a - L / 2, b])); };
const SOL = [['DODO', 'M', 'teddy-bear'], ['MOTO', 'I', 'motorcycle'], ['CHOC', 'E', 'automobile'], ['ROBOT', 'R', 'robot'], ['BOXE', 'C', 'boxing-glove'], ['LAPIN', 'S', 'rabbit-face']], MUR = [['OTTO', 'A'], ['KAYAK', 'U'], ['SOS', 'T'], ['AVA', 'N'], ['TUT', 'O'], ['YOYO', 'L']], KS = 5.6, KM = 4;
const reste = (mot, k, sol) => { const S = ecrit(mot, k).flat().filter((p, i, L) => L.findIndex(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < .01) === i); return memes(S.map(([x, y]) => sol ? [x, -y] : [-x, y]), S, .8); };
export default { nom: 'Le mot dans le miroir', reponse: 'MECANO', dur: 2, maths: ['axe horizontal, axe vertical : le reflet d’un mot'], mecanisme: 'les mots que le miroir ne change pas', monde: 'le garage-hôpital des jouets, son ambulance et ses miroirs au sol et au mur', source: '6e, chapitre 17',
  police: 'nunito', polices: ['bungee'], C: { encre: '#1c2550', mur: '#8c93ea', verre: '#d9f1f8', jaune: '#ffd43b', rouge: '#f0465a', blanc: '#ffffff', corr: '#d1005b' }, NB: { mur: '#ffffff', verre: '#ffffff', jaune: '#ffffff', rouge: '#ffffff' },
  consigne: 'Chaque pointillé est un miroir. Quels mots y restent identiques ? Recopie leurs pastilles, ligne par ligne.', pouce: 'Trace le reflet dans le cadre vide, lettre par lettre. SOS est-il encore SOS ?',
  verifier: () => [...SOL.filter(q => reste(q[0], KS, true)), ...MUR.filter(q => reste(q[0], KM, false))].map(q => q[1]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, P = crayon(K, 4), T = 'bungee';
    let s = K.fond(c('mur')) + (nb ? '' : K.fond(K.motif('briques', 120, 60, '<path d="M0 0H120M0 30H120M30 0V30M90 30V60" stroke="#7d84de" stroke-width="4" fill="none"/>')));
    const mot = (m, k, x, y, f, e = 8, tr = '') => `<g transform="translate(${n1(x)} ${n1(y)}) ${tr}">${ecrit(m, k).map(q => `<path d="M${q.map(p => n1(p[0] * 1) + ' ' + n1(p[1])).join('L')}" fill="none" stroke="${f}" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g>`;
    const axe = (d) => `<path d="${d}" stroke="${E}" stroke-width="6" stroke-dasharray="4 13" stroke-linecap="round"/>`, reflets = (x, y, w, h) => nb ? '' : K.p(`M${x + w * .72} ${y + 8}L${x + w * .6} ${y + h - 8}M${x + w * .8} ${y + 8}L${x + w * .68} ${y + h - 8}`, 'none', 'stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity=".8"');
    // Le sol mouillé : six jouets, leur plaque, leur flaque.
    SOL.forEach(([m, l, ico], i) => { const x = 74 + (i % 3) * 307, y = 516 + (i > 2 ? 254 : 0), w = 288, h = 76, bon = reste(m, KS, true);
      s += K.ico(ico, x + w / 2 + 22, y - 40, 92, { cerne: nb ? '#111' : E, ce: 3.4 }) + sparadrap(K, x + w / 2 + [40, -10, 52, 34, 30, 8][i], y - [66, 38, 34, 62, 50, 72][i], [20, -30, 14, 40, -24, 30][i]);
      s += K.r(x, y, w, h, '#ffffff', 10, K.o(4.4)) + mot(m, KS, x + w / 2, y + h / 2, E) + K.r(x, y + h + 16, w, h, nb ? '#fff' : c('verre'), 10, K.o(3, '', nb ? '#888' : '#5c64c4')) + reflets(x, y + h + 16, w, h) + axe(`M${x + 4} ${y + h + 8}H${x + w - 2}`);
      s += pastille(K, x + 36, y - 34, l, 29, 42, { f: nb ? '#fff' : c('jaune'), w: 800 });
      s += K.corr(mot(m, KS, x + w / 2, y + h * 1.5 + 16, bon ? K.ROUGE : '#8b93a8', 6, 'scale(1 -1)') + (bon ? K.ro(x + 36, y - 34, 36, 'none', K.o(8, '', K.ROUGE)) : '')); });
    // Le mur : six plaques, chacune contre son miroir.
    MUR.forEach(([m, l], i) => { const x = 74 + (i % 2) * 462, y = 994 + Math.floor(i / 2) * 116, h = 90, u = x + 62, w = 188, bon = reste(m, KM, false);
      s += K.r(u, y, w, h, '#ffffff', 10, K.o(4.4)) + mot(m, KM, u + w / 2, y + h / 2, E) + K.r(u + w + 16, y, w, h, nb ? '#fff' : c('verre'), 10, K.o(3, '', nb ? '#888' : '#5c64c4')) + reflets(u + w + 16, y, w, h) + axe(`M${u + w + 8} ${y + 2}V${y + h}`);
      s += pastille(K, x + 28, y + h / 2, l, 29, 42, { f: nb ? '#fff' : c('jaune'), w: 800 });
      s += K.corr(mot(m, KM, u + w * 1.5 + 16, y + h / 2, bon ? K.ROUGE : '#8b93a8', 6, 'scale(-1 1)') + (bon ? K.ro(x + 28, y + h / 2, 36, 'none', K.o(8, '', K.ROUGE)) : '')); });
    s += ambulance(K, P, mot);
    s += K.t(66, 92, 'Le mot', 70, { F: T, a: 'start', f: nb ? '#fff' : c('jaune'), halo: E, he: nb ? 8 : 12 }) + K.t(66, 164, 'dans le miroir', 70, { F: T, a: 'start', f: nb ? '#fff' : c('jaune'), halo: E, he: nb ? 8 : 12 });
    s += K.consigne(66, 206, 640, 212, { z: 42, w: 800, lh: 1.16, v: 'center', f: E });
    s += K.g(118, 1428, K.r(-54, -36, 108, 72, '#ffffff', 10, K.o(4)) + K.t(0, 1, K.n, 40, { F: T })) + signes(K, 891, 1428, 39, p => K.p('M-6 -17H6V-6H17V6H6V17H-6V6H-17V-6H-6Z', p ? nb ? '#111' : c('rouge') : '#ffffff', K.o(3.4)));
    return s + K.cases(1374, { cote: 100, jeu: 15, z: 76, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 16, K.o(5)) }) + K.pied({ z: 19, w: 700 }); },
  etapes: ['Miroir au sol : le haut et le bas s’échangent. D, O, C, H, B, X et E n’y changent pas : DODO, CHOC et BOXE restent les mêmes.', 'Miroir au mur : la gauche et la droite s’échangent, l’ordre des lettres aussi. OTTO, AVA et TUT restent les mêmes. KAYAK se lit dans les deux sens, mais son K se retourne ; YOYO devient OYOY.', 'Le docteur des jouets est un MÉCANO.'] };
function sparadrap(K, x, y, a) { return K.g(x, y, K.r(-17, -7, 34, 14, K.nb ? '#fff' : '#ffd9b8', 7, K.o(3)) + K.li(-5, -7, -5, 7, 2) + K.li(5, -7, 5, 7, 2), 1, a); }
/** L'ambulance des jouets, vue de face : son nom est écrit à l'envers, pour se lire dans un rétroviseur. */
function ambulance(K, P, mot) { const nb = K.nb, E = K.encre;
  let s = P.Fq(-128, 92, 46, 40, '#1c2550', 10, '#333') + P.Fq(82, 92, 46, 40, '#1c2550', 10, '#333');
  s += P.F('M-112 -64C-108 -92 -92 -104 -66 -106H66C92 -104 108 -92 112 -64L124 10C134 18 138 30 138 44V100H-138V44C-138 30 -134 18 -124 10Z', '#ffffff', '#fff', 5);
  s += P.Fq(-34, -134, 68, 30, '#f0465a', 10, '#ddd', 5) + (nb ? '' : K.r(-24, -128, 18, 10, '#ff9aa5', 4, RIEN)) + K.p('M-54 -126l-24 -12M54 -126l24 -12M-48 -142l-14 -20M48 -142l14 -20', 'none', K.o(6, '', nb ? E : '#ffd43b'));
  s += P.F('M-94 -62C-92 -80 -82 -86 -64 -86H64C82 -86 92 -80 94 -62L102 -8H-102Z', '#bfe8f5', '#fff', 5) + (nb ? '' : K.p('M-70 -20L-46 -78M-50 -20L-26 -78', 'none', 'stroke="#ffffff" stroke-width="9" stroke-linecap="round" opacity=".8"'));
  // L'ourson au volant.
  s += K.dans('pare', '<path d="M-94 -62C-92 -80 -82 -86 -64 -86H64C82 -86 92 -80 94 -62L102 -8H-102Z"/>', P.Fr(18, -58, 11, '#c98a55', '#fff', 4) + P.Fr(62, -58, 11, '#c98a55', '#fff', 4) + P.Fr(40, -34, 31, '#d99f68', '#fff', 4) + P.Fv(40, -24, 14, 10, '#f6dcb8', '#fff', 3) + K.ov(40, -29, 6, 4.4, E, RIEN) + K.ro(28, -40, 4, E, RIEN) + K.ro(52, -40, 4, E, RIEN));
  s += K.p('M-124 10H124', 'none', K.o(4)) + P.Fq(-138, 66, 276, 16, '#f0465a', 0, '#ddd', 4) + P.Fr(-108, 44, 17, '#ffd43b', '#fff', 5) + P.Fr(108, 44, 17, '#ffd43b', '#fff', 5) + P.Fq(-60, 84, 120, 22, '#c9cde2', 8, '#ddd', 4);
  s += P.T('M-122 -36H-146', 7, '#c9cde2', '#fff', 3) + P.T('M122 -36H146', 7, '#c9cde2', '#fff', 3) + P.Fq(-168, -62, 26, 48, '#c9cde2', 8, '#fff', 4) + P.Fq(142, -62, 26, 48, '#c9cde2', 8, '#fff', 4);
  return K.g(846, 250, s + mot('AMBULANCE', 2.15, 0, 39, nb ? E : '#f0465a', 5, 'scale(-1 1)'), .84); }

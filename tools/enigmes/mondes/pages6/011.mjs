// LE BAR À JUS — six cobayes en blouse passent commande (« 1,3 L »), huit éprouvettes graduées en dixièmes de litre attendent : laquelle contient juste cette quantité ? Son sous-verre porte la lettre.
// Les pièges : lire 0,7 pour 1,7 ; compter le trait du 1 comme premier dixième (1,3 devient 1,2) ; lire en descendant depuis le 2. Les deux éprouvettes en trop (0,3 L et 1,2 L) sont là pour ces erreurs.
// Unicité : verifier() repart de la hauteur DESSINÉE de chaque jus, exige qu'elle tombe sur un trait, et une seule éprouvette par commande.
import { RIEN, crayon, dm, doux, ecrit, lireTrait, distincts, part, unique, vers } from '../outils-6-02.mjs';
const COMMANDES = ['1,3', '0,8', '1,7', '0,4', '1,1', '0,7'];
// De gauche à droite : la lettre, et le nombre de petits traits sous le niveau du jus.
const TUBES = [['A', 4], ['Y', 17], ['I', 12], ['O', 8], ['T', 3], ['E', 7], ['G', 13], ['V', 11]];
const BAS = 1064, PAS = 30, X = (i) => 126 + i * 115, haut = (k) => BAS - k * PAS;
const contenu = (k) => lireTrait(BAS - haut(k), PAS, 1000);
export default { nom: 'Le bar à jus', reponse: 'GOYAVE', dur: 1, maths: ['lire un décimal sur une graduation en dixièmes'], mecanisme: 'à chaque commande son éprouvette', monde: 'un bar à jus de laboratoire, des cobayes en blouse au comptoir', source: '6e, chapitre 2',
  police: 'fredoka', polices: ['shrikhand'], C: { encre: '#3b1631', mangue: '#ffb73d', corail: '#ff6b52', framb: '#d8286b', lime: '#b9d84a', creme: '#fff6e3', bois: '#c9703c', verre: '#fffdf8', corr: '#0a7d8c' },
  NB: { mangue: '#ffffff', corail: '#ffffff', framb: '#ffffff', lime: '#ffffff', creme: '#ffffff', bois: '#ffffff', verre: '#ffffff' },
  consigne: 'Chaque cobaye commande du jus. Quelle éprouvette contient juste cette quantité ? Écris sa lettre.',
  pouce: 'Entre 0 et 1 litre, combien d’intervalles ? Que vaut alors un petit trait ?',
  verifier: () => { distincts(TUBES.map(t => contenu(t[1])), 'niveaux'); return COMMANDES.map(c => unique(TUBES, t => contenu(t[1]), dm(c), 'commande')[0]).join(''); },
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, { A, Ar, F, Fr, Fv, Fq, T, D, O, C } = crayon(K, 4), n1 = K.n1;
    const JUS = ['#ff8f3a', '#d8286b', '#b9d84a', '#ff6b52', '#8d4aa3', '#f6c02c', '#d8286b', '#ff8f3a'];
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#ffc64a'], [.5, '#ffab3d'], [1, '#ff8f4e']]));
    // ── Une orange coupée, grande comme un soleil, derrière le titre. ──
    s += tranche(K, 905, 150, 300, nb ? '#f0f0f0' : '#ffd97a', nb ? '#fff' : '#ffcf5a', nb ? '#f0f0f0' : '#ffe39a', false);
    // ── Le mur du bar : un panneau crème, des carreaux à peine marqués. ──
    s += K.p(doux([[-60, 372], [1110, 372], [1110, 1120], [-60, 1120]], 0), nb ? '#fff' : c('creme'), K.o(5)) + C(K.suite(9, i => K.p(`M-30 ${452 + i * 76}H1080`, 'none', K.o(3, '', '#f6e3c3'))).join('') + K.suite(10, i => K.suite(9, j => K.p(`M${-10 + i * 118 + (j % 2) * 59} ${376 + j * 76}v76`, 'none', K.o(3, '', '#f6e3c3'))).join('')).join(''));
    s += F('M-40 372H1090V392H-40Z', '#ff6b52', '#ffffff');
    // ── L'étagère. ──
    s += Fq(-40, 1086, 1130, 74, '#c9703c', 0) + C(K.p('M-30 1104H1080M-30 1142H1080', 'none', K.o(4, '', '#b25f2f'))) + O('M-30 1160H1080V1176H-30Z', '#b14a2a', 'opacity=".35"');
    // ── Les huit éprouvettes. ──
    s += TUBES.map(([l, k], i) => { const x = X(i), g = x - 22, d = x + 42, y = haut(k), j = JUS[i]; let t = '';
      // Ce qui dépasse : une paille, une ombrelle, une rondelle. Rien ne cache le niveau.
      if (i % 3 === 0) t += T(`M${x + 24} ${haut(20) + 30}L${x + 2} 416L${x - 22} 410`, 9, '#ffffff', '#ffffff', 3.4) + C(K.p(`M${x + 21} ${haut(20) + 18}L${x + 3} 420`, 'none', `stroke="${j}" stroke-width="9" stroke-dasharray="8 9"`));
      if (i % 3 === 1) t += K.li(x + 26, haut(20) + 30, x + 6, 396, 5) + K.g(x + 6, 402, F('M-38 14C-30 -12 -8 -20 0 -22C8 -20 30 -12 38 14Q28 6 19 14Q9 6 0 14Q-9 6 -19 14Q-28 6 -38 14Z', i === 1 ? '#ff6b52' : '#b9d84a', '#ffffff', 3.4) + D('M0 -22L-19 12M0 -22V12M0 -22L19 12', 2.6), 1, -18);
      if (i % 3 === 2) t += K.g(x + 14, haut(20) - 30, tranche(K, 0, 0, 29, nb ? '#fff' : '#ff8f3a', nb ? '#fff' : '#fff1cf', nb ? '#ddd' : '#ffb347', true));
      const corps = `M${g} ${haut(20) - 24}V${BAS + 6}H${d}V${haut(20) - 24}Z`;
      t += K.p(corps, nb ? '#fff' : '#fffefb', RIEN) + K.r(g, y, d - g, BAS + 6 - y, nb ? '#d2d2d2' : j, 0, RIEN) + C(K.r(g + 7, y + 10, 8, BAS - y - 16, '#ffffff', 4, 'stroke="none" opacity=".45"')) + (k > 4 ? [[34, 44, 4], [48, 74, 3], [30, 96, 3.4]].map(([a, b, r]) => C(K.ro(g + a - 4, y + b, r, '#ffffff', 'stroke="none" opacity=".6"'))).join('') : '');
      t += K.p(corps, 'none', K.o(4.5)) + K.p(`M${g - 9} ${haut(20) - 24}H${d + 8}`, 'none', K.o(8)) + K.li(g, y, d, y, 7);
      // Les graduations partent du bord gauche : longues aux litres, moyennes au milieu, courtes ailleurs.
      t += K.suite(21, m => { const Y = haut(m), u = m % 10 === 0; return K.li(g + (u ? -9 : 0), Y, g + (u ? 34 : m % 5 === 0 ? 27 : 17), Y, u ? 5 : 3.4); }).join('') + K.t(d - 15, haut(20) + 38, 'L', 36, { w: 700 }) + [0, 10, 20].map(m => K.t(g - 24, haut(m) + 1, m / 10, 38, { w: 700 })).join('');
      // Le pied, puis le sous-verre à la lettre.
      t += Fq(g - 12, BAS + 6, d - g + 24, 17, '#ffffff', 5) + Fr(x + 10, 1124, 29, '#fff6e3') + K.t(x + 10, 1126, l, 44, { w: 700 });
      const q = COMMANDES.findIndex(m => dm(m) === contenu(k)); return t + (q < 0 ? '' : K.corr(K.p(`M${g - 3} ${y}H${d + 3}`, 'none', K.o(9, '', K.ROUGE)) + K.ro(x + 10, 1124, 35, 'none', K.o(7, '', K.ROUGE)))); }).join('');
    // ── Le comptoir et ses six clients. ──
    s += K.p('M-40 1330H1090V1640H-40Z', nb ? '#fff' : c('framb'), K.o(5)) + C(K.suite(24, i => K.p(`M${-20 + i * 48} 1356V1500`, 'none', K.o(4, '', '#c11f5d'))).join(''));
    s += COMMANDES.map((m, i) => K.g(125 + i * 160, 1244, cobaye(K, crayon(K, 3.8), i), .94)).join('');
    s += Fq(-40, 1322, 1130, 22, '#c9703c', 0);
    s += COMMANDES.map((m, i) => { const x = 125 + i * 160; return Fq(x - 66, 1277, 132, 56, '#ffffff', 10) + K.t(x, 1306, m + '\u202fL', 42, { w: 700 }) + [-1, 1].map(g => Fv(x + g * 62, 1300, 11, 9, ['#c98a55', '#fff6e3', '#8a5a3c', '#e9b98a', '#fff6e3', '#5a3c33'][i], '#ffffff', 3.2)).join(''); }).join('');
    // ── Le titre, la consigne, le numéro dans une rondelle. ──
    s += K.t(78, 125, 'Le bar à jus', 114, { F: 'shrikhand', a: 'start', f: nb ? '#111' : c('framb'), halo: nb ? '#fff' : '#fff6e3', he: 18 });
    s += K.consigne(66, 190, 918, 162, { z: 43, w: 600, lh: 1.17, v: 'center' });
    s += tranche(K, 908, 108, 66, nb ? '#fff' : '#ff8f3a', nb ? '#fff' : '#fff1cf', nb ? '#ddd' : '#ffb347', true) + K.ro(908, 108, 37, nb ? '#fff' : c('creme'), K.o(4)) + K.t(908, 110, K.n, 48, { w: 700 });
    s += K.points(844, 331, { pas: 58, signe: (x, y, p) => p ? tranche(K, x, y, 23, nb ? '#111' : '#ff8f3a', nb ? '#fff' : '#fff1cf', nb ? '#999' : '#ffb347', true) : K.ro(x, y, 23, nb ? '#fff' : '#fff6e3', K.o(3.4)) });
    return s + K.cases(1366, { cote: 108, jeu: 52, z: 82, marque: 0, dessin: (x, y, k) => K.r(x - 6, y - 6, k + 12, k + 12, nb ? '#fff' : c('mangue'), 16, K.o(4)) + K.r(x, y, k, k, '#ffffff', 11, K.o(4)) }) + K.p('M-40 1500H1090V1640H-40Z', nb ? '#fff' : '#a81a50', RIEN) + K.pied({ z: 21, w: 600, f: nb ? '#111' : '#fff6e3' }); },
  etapes: ['De 0 à 1 litre, il y a dix intervalles : un petit trait vaut un dixième de litre, 0,1 L.', '1,3 L, c’est 1 litre et 3 petits traits de plus : l’éprouvette G. 0,8 L, c’est 8 petits traits au-dessus de 0, donc O. De même, 1,7 L donne Y, 0,4 L donne A, 1,1 L donne V et 0,7 L donne E.', 'I (1,2 L) et T (0,3 L) attendent encore leur cobaye.', 'Le parfum du jour rime avec cobaye : GOYAVE !'] };
/** Une rondelle d'agrume : la peau, le blanc, les quartiers. */
function tranche(K, x, y, r, peau, blanc, chair, trait) { const o = trait ? K.o(Math.max(2.4, Math.min(4, r * .07))) : RIEN; return K.ro(x, y, r, peau, o) + K.ro(x, y, r * .86, blanc, RIEN) + K.suite(8, i => K.p(part(x, y, r * .78, i * 45 + 4, i * 45 + 41, r * .1), chair, RIEN)).join(''); }
/** Un cobaye en blouse, (0, 0) au milieu de la tête. */
function cobaye(K, P, i) { const { F, Fr, Fv, D, oeil } = P, E = K.encre, nb = K.nb, POIL = ['#c98a55', '#fff6e3', '#8a5a3c', '#e9b98a', '#fff6e3', '#5a3c33'][i], TACHE = ['#fff6e3', '#c9703c', '#fff6e3', '#fff6e3', '#5a3c33', '#e9b98a'][i];
  let s = F('M-68 98C-70 50 -40 34 0 34C40 34 70 50 68 98Z', '#ffffff') + D('M-16 36L0 62L16 36M0 62V96', 3.2);
  // Les oreilles en pétales, la tête large, la tache.
  s += [-1, 1].map(g => K.g(0, 0, F('M-44 -34C-66 -44 -78 -22 -68 -4C-58 -4 -46 -14 -42 -26Z', nb ? '#fff' : '#f2a7a0', '#eeeeee'), 1, 0, g)).join('');
  const tete = 'M0 -56C32 -58 52 -36 54 -8C64 12 50 40 26 42Q0 48 -26 42C-50 40 -64 12 -54 -8C-52 -36 -32 -58 0 -56Z';
  s += K.p(tete, nb ? '#fff' : POIL, RIEN) + K.dans('cob' + i, `<path d="${tete}"/>`, K.p(i % 2 ? 'M6 -70C10 -40 30 -20 34 10C40 40 60 50 90 40V-80Z' : 'M-11 -70H11C13 -30 30 0 40 50H-40C-30 0 -13 -30 -11 -70Z', nb ? '#cccccc' : TACHE, RIEN)) + K.p(tete, 'none', K.o(3.8));
  if (i === 2 || i === 5) s += F('M-20 -52C-30 -66 -18 -70 -12 -64C-14 -80 2 -80 2 -66C10 -78 22 -70 14 -60C26 -64 28 -52 16 -50Z', POIL, '#ffffff', 3.4);
  s += oeil(-26, -10, 11, .3, -.2) + oeil(26, -10, 11, .3, -.2);
  s += Fv(0, 20, 25, 18, '#fff6e3', '#ffffff', 3) + F('M-8 9H8Q6 18 0 18Q-6 18 -8 9Z', '#e8708a', '#777777', 2.6) + D('M0 18V24M0 24Q-8 32 -14 25M0 24Q8 32 14 25', 3) + K.r(-6, 27, 12, 11, '#ffffff', 2, K.o(2.4)) + D('M0 28V37', 2) + D('M-32 16l-18 -4M-32 23l-17 4M32 16l18 -4M32 23l17 4', 2.2);
  if (i === 1) s += Fr(-26, -10, 19, 'none', 'none', 4) + Fr(26, -10, 19, 'none', 'none', 4) + D('M-7 -11Q0 -16 7 -11', 4);
  if (i === 0) s += D('M-54 -34Q0 -50 54 -34', 7) + F('M-38 -58H38Q44 -44 36 -32Q18 -26 10 -34H-10Q-18 -26 -36 -32Q-44 -44 -38 -58Z', '#b9e4e2', '#ffffff', 3.6) + D('M-26 -50l-6 10M20 -50l-6 10', 3, '#ffffff', '#999999');
  if (i === 3) s += F('M-50 -30C-60 -74 60 -74 50 -30Q0 -46 -50 -30Z', '#9ed6cf', '#ffffff') + D('M-50 -30Q0 -46 50 -30', 6) + D('M-22 -48l3 -8M0 -50v-9M22 -48l-3 -8', 2.6);
  if (i === 4) s += F('M0 46L-20 36V58ZM0 46L20 36V58Z', '#d8286b', '#cccccc', 3) + Fr(0, 47, 5, '#d8286b', '#ffffff', 3);
  if (i === 5) s += D('M12 -30Q24 -38 38 -30', 4);
  return s; }

// LE PODIUM — cinq puces ont sauté ; leur mètre ruban dit la longueur, leur dossard porte une lettre. Du plus long saut au plus court, les lettres descendent les cinq marches.
// Les pièges : « 23,12 bat 23,4 parce que 12 bat 4 » donne BLSAE ; 23,08 lu 23,8. Les puces attendent dans le désordre et ne sautent pas : rien, dans le dessin, ne montre qui gagne.
// Unicité : verifier() range les longueurs DESSINÉES (en millièmes entiers) et refuse deux sauts égaux.
import { RIEN, crayon, doux, etoile, mil, range, suite, vers } from '../outils-6-03.mjs';
// Les puces, comme elles sont posées sur la page : [longueur en cm, lettre, coiffure, couleur, x, y].
const PUCES = [['23,08', 'L', 'bandeau', '#b5542c', 192, 612], ['23,5', 'S', 'lunettes', '#8a4b8f', 525, 590], ['22,95', 'E', 'toupet', '#c47a22', 858, 612], ['23,12', 'B', 'moustache', '#3f7d6d', 358, 906], ['23,4', 'A', 'noeud', '#c0465a', 692, 906]];
const RANGS = ['1er', '2e', '3e', '4e', '5e'], X = (i) => 85 + i * 176, Y = (i) => 1098 + i * 40;
export default { nom: 'Le podium', reponse: 'SABLE', dur: 1, maths: ['ranger des nombres décimaux'], mecanisme: 'ranger cinq sauts sur les marches', monde: 'un stade de puces dans l’herbe, une boîte d’allumettes pour tribune', source: '6e, chapitre 3',
  police: 'fredoka', polices: ['shrikhand'], C: { encre: '#2b1a24', ciel: '#bfe6ea', piste: '#e8703a', piste2: '#f08a4b', sable: '#ffe2a0', jaune: '#ffc52e', creme: '#fff8e6', herbe: '#4f9d56', nuit: '#2f3f8f', corr: '#d01f4e' },
  NB: { ciel: '#ffffff', piste: '#ffffff', piste2: '#ffffff', sable: '#ffffff', jaune: '#ffffff', creme: '#ffffff', herbe: '#ffffff', nuit: '#ffffff' },
  consigne: 'Range les sauts, du plus long au plus court. Écris la lettre de chaque puce sur sa marche.',
  pouce: 'Compare les parties entières, puis les chiffres des dixièmes. Quel est celui de 23,12 ?',
  verifier: () => range(PUCES, p => p[0]).reverse().map(p => p[1]).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { F, Fr, Fv, Fq, A, Ar, Av, Aq, T, D, O, C } = crayon(K, 4), S = 'shrikhand';
    let s = K.fond(nb ? '#fff' : c('ciel'));
    // ── Les trois bandes des affiches d'autrefois, qui tournent autour du terrain. ──
    const bande = (r, f, g) => K.p(`M-60 ${r}C260 ${r - 70} 700 ${r - 70} 1110 ${r}V1640H-60Z`, nb ? g : f, nb ? K.o(3, '', '#999') : RIEN);
    // L'herbe géante, derrière.
    const brin = (x, h, p, f) => A(`M${x - 13} 520C${x - 10} ${520 - h * .6} ${x + p * .5} ${520 - h * .9} ${x + p} ${520 - h}C${x + p * .8} ${520 - h * .6} ${x + 16} ${520 - h * .4} ${x + 15} 520Z`, f);
    s += [[640, 120, 30], [690, 190, -26], [742, 150, 34], [798, 215, -20], [850, 160, 26], [905, 205, -34], [960, 240, 22], [1010, 190, -30], [1052, 250, 14], [610, 80, -18]].map(([x, h, p], i) => brin(x, h, p, i % 2 ? '#4f9d56' : '#7cbd5f')).join('');
    // Deux pâquerettes, hautes comme des projecteurs.
    const fleur = (x, y, r) => D(`M${x} ${y}C${x + 8} ${y + 90} ${x - 6} ${y + 160} ${x + 4} 520`, 9, nb ? '#111' : '#3c7f45') + suite(11, i => K.g(x, y, Fv(0, -r * .74, r * .24, r * .42, '#ffffff', '#ffffff', 3), 1, i * 360 / 11)).join('') + Fr(x, y, r * .36, c('jaune'), '#fff', 3.4);
    s += fleur(690, 330, 58) + fleur(982, 352, 60);
    // ── La tribune : une boîte d'allumettes entrouverte, pleine de coccinelles. ──
    s += Fq(752, 330, 178, 150, '#c9433a', 6) + Fq(764, 378, 154, 102, c('creme'), 4) + K.decor(K.t(841, 355, 'TRIBUNE', 27, { w: 600, f: nb ? '#111' : '#fff8e6', ls: 2 }));
    const cocci = (x, y, k, g) => K.g(x, y, D('M-9 -22L-15 -34M9 -22L15 -34', 3) + Fr(0, -14, 12, '#2b1a24', '#111', 2.6) + K.ro(-5, -16, 3.6, '#fff', RIEN) + K.ro(5, -16, 3.6, '#fff', RIEN) + F('M-20 12C-22 -14 22 -14 20 12Z', '#e2382f', '#fff', 3) + D('M0 -8V12', 2.6) + Ar(-10, 2, 3.4, E, '#111') + Ar(10, 2, 3.4, E, '#111') + (g ? D('M16 0L26 -20', 3) + F('M26 -20l18 -4l-6 12l-9 2z', c('jaune'), '#fff', 2.6) : ''), k);
    s += [788, 828, 868, 902].map((x, i) => cocci(x - 2, 424, .82, 0)).join('') + [770 + 10, 814, 858, 898].map((x, i) => cocci(x, 466, .95, i === 1)).join('');
    s += bande(500, '#2f3f8f', '#fff') + bande(522, '#ffc52e', '#fff') + bande(544, '#e8703a', '#fff');
    // Le terrain : la terre battue et ses couloirs.
    s += suite(4, i => D(`M-60 ${690 + i * 118}C260 ${620 + i * 118} 700 ${620 + i * 118} 1110 ${690 + i * 118}`, 5, '#ffd9bd', '#cccccc')).join('');
    if (!nb) s += K.grain(.1, '#7a2a10', { b: [-30, 500, 1110, 700] });
    // ── Le titre, la consigne, le numéro sur une médaille, la difficulté en trois petites médailles. ──
    const tit = (x, y, t, z) => C(K.decor(K.t(x + 7, y + 7, t, z, { F: S, a: 'start', f: '#ffc52e', q: 'stroke="#ffc52e" stroke-width="8" stroke-linejoin="round"' }) + K.t(x + 3.5, y + 3.5, t, z, { F: S, a: 'start', f: '#e8703a', q: 'stroke="#e8703a" stroke-width="6" stroke-linejoin="round"' }))) + K.t(x, y, t, z, { F: S, a: 'start', f: nb ? '#111' : '#2f3f8f' });
    s += tit(71, 136, 'Le podium', 126);
    s += K.consigne(66, 214, 560, 250, { z: 46, w: 500, lh: 1.16 });
    s += F('M848 36L870 96H914L936 36Z', c('piste'), '#ddd') + Fr(892, 134, 52, c('jaune')) + K.ro(892, 134, 42, 'none', K.o(3, '', nb ? '#999' : '#c98a00')) + K.t(892, 137, K.n, 52, { w: 700 });
    s += K.points(842, 232, { pas: 50, signe: (x, y, p) => F(`M${x - 13} ${y - 26}L${x - 5} ${y - 8}H${x + 5}L${x + 13} ${y - 26}Z`, c('piste'), '#ddd', 2.8) + K.ro(x, y + 6, 15, p ? (nb ? '#111' : c('jaune')) : '#fff', K.o(3.4)) });
    // ── Les cinq puces, leur dossard, leur mètre ruban. ──
    s += PUCES.map(([l, d, q, f, x, y]) => K.g(x, y, puce(K, q, f, d)) + ruban(K, x, y + 132, l) + K.corr(K.t(x + 104, y + 62, RANGS[[...this.reponse].indexOf(d)], 46, { w: 700, f: K.ROUGE, halo: '#ffffff' }))).join('');
    // ── Le podium : cinq marches qui descendent, du bois clair ; les cases sont dedans. ──
    s += suite(5, i => { const x = X(i), y = Y(i); return Fq(x, y, 176, 400, i % 2 ? '#fff0cf' : c('creme')) + Fq(x, y, 176, 18, i % 2 ? '#d85c2a' : c('piste'), 0, '#ddd'); }).join('');
    s += K.r(-40, 1500, 1130, 120, nb ? '#fff' : c('creme'), 0, RIEN) + D('M-40 1500H1090', 4);
    // Chaque rang est une médaille pendue à sa marche : les rubans raccourcissent, les cases restent alignées.
    s += suite(5, i => { const x = X(i) + 88, y = Y(i) + 18; return F(`M${x - 24} ${y}V1300L${x} 1282L${x + 24} 1300V${y}Z`, ['#2f3f8f', '#e8703a'][i % 2], '#e2e2e2') + O(`M${x - 7} ${y + 2}V1284H${x + 7}V${y + 2}Z`, '#ffc52e') + Fr(x, 1312, 45, c('jaune')) + K.ro(x, 1312, 37, 'none', K.o(2.6, '', nb ? '#999' : '#c98a00')) + K.t(x, 1315, RANGS[i].replace(/(\d)(\w+)/, '$1<tspan font-size="27" dy="-9">$2</tspan>'), 44, { w: 700 }); }).join('');
    s += `<g class="cases">${[...this.reponse].map((l, i) => K.r(X(i) + 35, 1372, 106, 106, '#fff', 10, K.o(4.4)) + K.corr(K.t(X(i) + 88, 1427, l, 82, { w: 700, f: K.ROUGE }))).join('')}</g>`;
    return s + K.pied({ z: 20, w: 500 }); },
  etapes: ['Je compare d’abord les parties entières : 22,95 est le plus court. Les autres commencent par 23, je regarde les dixièmes : 5, puis 4, puis 1, puis 0.', '23,4 = 23,40, et 40 centièmes, c’est plus que 12 centièmes : 23,4 bat 23,12.', 'Du plus long au plus court : 23,5 ; 23,4 ; 23,12 ; 23,08 ; 22,95. Les puces ont atterri dans le SABLE.'] };
/** Le mètre ruban : une bande jaune graduée sur son bord du HAUT seulement (en bas, les traits touchaient la virgule), la longueur dessus. */
function ruban(K, x, y, l) { const nb = K.nb, w = 246, h = 66; return K.r(x - w / 2, y - h / 2, w, h + 9, nb ? '#fff' : '#ffc52e', 8, K.o(4)) + K.p(suite(19, i => `M${x - w / 2 + 15 + i * 12} ${y - h / 2 + 2}v${i % 3 ? 6 : 10}`).join(''), 'none', K.o(2)) + K.t(x, y + 6, l + ' cm', 46, { w: 700 }); }
/** Une puce sportive, debout, de face, les bras levés ; (0, 0) : le milieu du corps, les pieds à 98. */
function puce(K, q, f, lettre) { const nb = K.nb, E = K.encre, { F, Fr, Fv, Fq, T, D, Ar, oeil } = crayon(K, 4), som = K.mele(f, '#2b1a24', .32), cl = K.mele(f, '#ffffff', .34), deux = (g) => [-1, 1].map(m => K.g(0, 0, g, 1, 0, m)).join('');
  // Les antennes, les bras levés et leurs gants, les petites pattes du milieu, les jambes et leurs chaussures.
  let s = deux(D('M12 -76C12 -100 26 -112 42 -106', 5) + T('M30 2L66 -20L60 -62', 13, f) + Fr(60, -69, 12, '#ffffff') + T('M34 26L58 34L46 50', 10, som, '#ddd') + T('M18 52V86', 15, f) + F('M8 84H26q18 0 18 14H8Z', '#ffffff'));
  // Le corps, ses anneaux ; le dossard, que rien ne cache.
  s += F('M-42 10C-48 48 -28 66 0 66C28 66 48 48 42 10C36 -18 -36 -18 -42 10Z', f) + deux(D('M36 4Q42 30 34 50', 4, som, '#777'));
  // La tête, ses grands yeux, sa bouche ravie.
  s += Fv(0, -44, 42, 35, cl) + (nb ? '' : deux(Ar(28, -32, 6, '#e8655a', '#fff', 'opacity=".55"'))) + oeil(-15, -52, 13, .3, .3) + oeil(15, -52, 13, .3, .3) + F('M-15 -31Q0 -27 15 -31Q12 -15 0 -15Q-12 -15 -15 -31Z', '#7c1d2c', '#777', 3.4);
  s += Fq(-32, -7, 64, 62, '#ffffff', 7) + K.t(0, 26, lettre, 52, { w: 700 });
  if (q === 'bandeau') s += F('M-39 -58Q0 -78 39 -58L35 -69Q0 -88 -35 -69Z', '#ffc52e') + F('M35 -63L50 -56L47 -36L40 -46L33 -52Z', '#ffc52e');
  if (q === 'lunettes') s += D('M-3 -53H3M-30 -54L-41 -56M30 -54L41 -56', 5) + [-31, 3].map(x => K.r(x, -65, 28, 25, nb ? '#fff' : '#9fdcea', 9, K.o(5))).join('') + D('M-24 -47l8 -12M10 -47l8 -12', 3, '#ffffff', '#999');
  if (q === 'toupet') s += F('M-24 -71C-30 -95 -10 -103 -8 -89C-6 -107 14 -105 10 -89C22 -97 32 -83 22 -71Q0 -80 -24 -71Z', '#2f3f8f', '#bbb');
  if (q === 'moustache') s += F('M0 -34C-8 -44 -24 -40 -30 -28C-20 -26 -8 -26 0 -32C8 -26 20 -26 30 -28C24 -40 8 -44 0 -34Z', '#2b1a24', '#777', 3);
  if (q === 'noeud') s += F('M0 -78C-16 -98 -28 -88 -22 -72C-18 -64 -8 -68 0 -78C8 -68 18 -64 22 -72C28 -88 16 -98 0 -78Z', '#ffc52e') + Fr(0, -78, 6, '#ffc52e');
  return s; }

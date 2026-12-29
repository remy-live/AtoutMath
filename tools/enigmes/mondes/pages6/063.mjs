// LE PARTAGE DES GAUFRES — 3 gaufres pour 4 amis : chacun reçoit 3 divisé par 4, donc trois quarts de gaufre. Six commandes, huit assiettes ; chaque assiette porte la part d'une seule personne.
// Le piège : le partage à l'envers (4 sur 3) a TOUJOURS son assiette ; et « ils sont quatre, donc un quart » aussi. Une seule question tranche : plus, ou moins d'une gaufre chacun ?
// Unicité : verifier() cherche l'assiette égale au quotient, et vérifie que celui qui retourne toutes ses fractions (ISEFRA), ou qui recopie l'ardoise de haut en bas (FSAFRE), n'écrit pas un mot, mais lit bien une lettre à chaque fois.
import { FR, crayon, doux, exige, frac, pareil, pastille, RIEN, seul, suite, titre } from '../outils-6-07.mjs';
const COMMANDES = [[3, 4], [5, 2], [2, 3], [4, 3], [2, 5], [3, 2]];
// La tournure de chaque ardoise : A « 3 gaufres pour 4 amis », B « 2 amis ont 5 gaufres », C « pour 5 amis, 2 gaufres ». Si les gaufres venaient toujours en premier, il n'y aurait qu'à recopier de haut en bas.
const DIT = 'ABABCA';
const ASSIETTES = [['I', 4, 3], ['N', 1, 4], ['E', 3, 2], ['R', 5, 2], ['S', 2, 5], ['A', 2, 3], ['O', 1, 2], ['F', 3, 4]];
const part = ([g, p]) => seul(ASSIETTES, ([, a, b]) => pareil([a, b], [g, p]), `${g} pour ${p}`);
const XA = (i) => 140 + (i % 4) * 236, YA = (i) => 626 + (i >> 2) * 134, XC = (i) => 137 + i * 155.2;
export default { nom: 'Le partage des gaufres', reponse: 'FRAISE', dur: 1, maths: ['la fraction, résultat d’un partage'], mecanisme: 'trouver l’assiette de chacun', monde: 'une baraque à gaufres sur une digue du Nord, un jour de grand vent', source: '6e, chapitre 7',
  police: 'nunito', polices: ['lobster'], C: { encre: '#3b1d1a', ciel: '#bfe3df', mer: '#4f9f99', sable: '#f4dcab', framb: '#d9466a', creme: '#fff5e0', gaufre: '#eeb04a', croute: '#c47a26', corr: '#1b5fc4' }, NB: { ciel: '#ffffff', mer: '#eeeeee', sable: '#ffffff', framb: '#dcdcdc', creme: '#ffffff', gaufre: '#ffffff', croute: '#c9c9c9' },
  consigne: 'Partage égal ! Quelle assiette montre la part de chacun ? Écris sa lettre dessous.', pouce: 'Chacun aura-t-il plus d’une gaufre, ou moins d’une gaufre ?',
  verifier: () => { const envers = COMMANDES.map(([g, p]) => part([p, g])[0]).join(''); exige(envers === 'ISEFRA', 'le partage à l’envers a changé : ' + envers); const recopie = COMMANDES.map(([g, p], i) => part(DIT[i] === 'A' ? [g, p] : [p, g])[0]).join(''); exige(recopie === 'FSAFRE', 'recopier l’ardoise a changé : ' + recopie); return COMMANDES.map(c => part(c)[0]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, L = 'lobster', { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 4), n1 = K.n1;
    // ── Le ciel qui file, la mer du Nord, la digue. ──
    let s = K.fond(nb ? '#fff' : c('ciel')) + C([[-20, 60, 200], [820, 40, 260], [-40, 300, 150], [930, 330, 150]].map(([x, y, w]) => K.p(`M${x} ${y}q${w * .3} -26 ${w * .5} -6q${w * .3} -14 ${w * .5} 10q-${w * .4} 20 -${w} -4z`, '#ffffff', 'stroke="none" opacity=".75"')).join(''));
    s += A('M-40 470H1090V900H-40Z', c('mer'), '#ffffff') + suite(7, i => D(`M${-20 + (i % 2) * 40} ${506 + i * 46}q14 -12 28 0t28 0M${1000 - (i % 2) * 30} ${506 + i * 46}q14 -12 28 0t28 0`, 4, '#a9d8d2', '#999999')).join('');
    s += F('M-40 846H1090V1640H-40Z', c('sable')) + C(suite(5, i => K.p(`M-40 ${900 + i * 128}H1090`, 'none', K.o(3, 'opacity=".5"', '#cfa869'))).join('') + suite(14, i => K.p(`M${-10 + i * 82} ${846 + (i % 2) * 128}v${54 + 74 * (i % 2)}`, 'none', K.o(3, 'opacity=".5"', '#cfa869'))).join(''));
    // ── La baraque : les montants, l'intérieur, le toit rayé, l'enseigne. ──
    s += Fq(40, 230, 970, 616, c('framb'), 6, '#ffffff') + Fq(66, 262, 918, 272, nb ? '#fff' : '#7a2440', 0);
    s += C(suite(5, i => K.g(626 + i * 46, 286, K.p('M0 0V18', 'none', K.o(3, '', '#f4dcab')) + K.ro(0, 26, 8, '#ffd977', RIEN))).join(''));
    s += goeland(K, 812, 536);
    s += Fq(84, 296, 494, 218, c('creme'), 12) + K.consigne(104, 300, 462, 210, { z: 42, w: 800, lh: 1.12, v: 'center' });
    s += suite(17, i => { const a = (i - .5) * 70, b = a + 70, h = (x) => 525 + (x - 525) * .96; return F(`M${n1(h(a))} 186H${n1(h(b))}L${b} 252A35 34 0 0 1 ${a} 252Z`, i % 2 ? c('framb') : c('creme'), i % 2 ? '#d0d0d0' : '#ffffff'); }).join('');
    s += F(doux([[52, 40], [998, 40], [998, 190], [52, 190]], 26), c('creme')) + C(K.p(doux([[64, 52], [986, 52], [986, 178], [64, 178]], 18), 'none', K.o(4, 'stroke-dasharray="1 13"', '#d9466a'))) + titre(K, 88, 112, 'Le partage des gaufres', 84, { F: L, a: 'start', f: c('framb') });
    s += K.points(902, 78, { pas: 32, signe: (x, y, p) => gaufre(K, x, y, 24, 24, p) }) + K.t(934, 130, K.n, 56, { F: L });
    // ── Le comptoir et ses huit assiettes. ──
    s += Fq(24, 530, 1002, 24, c('gaufre'), 8) + Fq(66, 560, 918, 272, c('creme'), 10, '#ffffff', 3);
    s += ASSIETTES.map(([l, a, b], i) => { const x = XA(i), y = YA(i); return K.g(x, y, C(K.ov(4, 6, 62, 62, '#e6c99a', RIEN)) + Fr(0, 0, 61, '#ffffff') + K.ro(0, 0, 50, 'none', K.o(2.6, '', nb ? '#999' : '#4f9f99')) + frac(K, 0, 0, a, b, 44, { w: 900 }) + pastille(K, 92, 0, l, 32, { z: 48, w: 900, fond: '#ffe2a8' })); }).join('');
    // ── La file : six clients décoiffés, leur commande, une case à leurs pieds. ──
    s += COMMANDES.map(([g, p], i) => { const x = XC(i); return K.g(x, 928, client(K, i)) + K.g(x, 0, Fq(-70, 976, 140, 270, '#ffffff', 10) + C(K.p('M-70 1000V986Q-70 976 -60 976H60Q70 976 70 986V1000Z', '#d9466a', K.o(4))) + (nb ? D('M-70 1000H70', 3) : '')
      + ardoise(K, DIT[i], g, p)); }).join('');
    // ── La solution, puis les cases. ──
    s += ASSIETTES.map(([l], i) => COMMANDES.some(q => part(q) === ASSIETTES[i]) ? K.corr(K.ro(XA(i) + 92, YA(i), 38, 'none', K.o(7, '', K.ROUGE))) : '').join('');
    s += K.cases(1322, { cote: 110, jeu: 45.2, z: 84, dessin: (x, y, k) => D(`M${x + k / 2} 1248V1312`, 4) + K.r(x - 8, y - 8, k + 16, k + 16, c('framb'), 12, K.o(4)) + K.r(x, y, k, k, '#fff', 6, K.o(4)) });
    return s + K.pied({ z: 21, w: 800 }); },
  etapes: [`Partager 3 gaufres entre 4 amis, c’est calculer 3 : 4. Chacun reçoit ${FR(3, 4)} de gaufre. Les gaufres vont en haut, les amis en bas, même quand la pancarte nomme les amis d’abord.`, `Moins d’une gaufre chacun : ${FR(3, 4)} (F), ${FR(2, 3)} (A), ${FR(2, 5)} (S). Plus d’une gaufre chacun : ${FR(5, 2)} (R), ${FR(4, 3)} (I), ${FR(3, 2)} (E).`, `Et sur le dessus ? Une FRAISE !`] };
/** Ce qui est écrit sur l'ardoise, centré sur x = 0. */
function ardoise(K, q, g, p) { const G = (y) => K.t(-34, y + 2, g, 74, { w: 900 }) + gaufre(K, 26, y, 62, 76), P = (y) => K.t(-34, y, p, 74, { w: 900 }) + amis(K, 28, y), m = (y, s) => K.t(0, y, s, 40, { w: 800 }); return q === 'A' ? G(1048) + m(1120, 'pour') + P(1190) : q === 'B' ? P(1050) + m(1118, 'ont') + G(1190) : m(1026, 'pour') + P(1090) + K.p('M-54 1140H54', 'none', K.o(3, 'stroke-dasharray="2 9"')) + G(1192); }
/** Une gaufre de Bruxelles : la croûte et ses alvéoles. plein = false : la même, vide (la difficulté). */
function gaufre(K, x, y, w, h, plein = true) { const nb = K.nb, c = K.c, petit = w < 30, a = petit ? 2 : 3, b = petit ? 2 : Math.round(h / w * 3), m = w * .12, cw = (w - m * (a + 1)) / a, ch = (h - m * (b + 1)) / b; return K.r(x - w / 2, y - h / 2, w, h, plein ? (nb && petit ? '#111' : c('gaufre')) : '#fff', w * .16, K.o(petit ? 3 : 3.6)) + (petit && !plein ? '' : suite(a * b, i => K.r(x - w / 2 + m + (i % a) * (cw + m), y - h / 2 + m + Math.floor(i / a) * (ch + m), cw, ch, petit && nb ? '#fff' : c('croute'), 2, RIEN)).join('')); }
/** Un ami : le signe de la commande (un seul, comme il n'y a qu'une gaufre : c'est le nombre qui compte). */
function amis(K, x, y) { const nb = K.nb; return K.g(x, y, K.p('M-29 38C-29 4 29 4 29 38Z', nb ? '#d9d9d9' : '#4f9f99', K.o(3.6)) + K.ro(0, -14, 19, nb ? '#fff' : '#ffd9b8', K.o(3.6)) + K.ro(-6, -14, 2.4, K.encre, RIEN) + K.ro(6, -14, 2.4, K.encre, RIEN) + K.p('M-6 -6Q0 -1 6 -6', 'none', K.o(2.6))); }
/** Un client de la digue, la tête en (0, 0). Le vent souffle de la gauche : cheveux, écharpes et pompons filent à droite. */
function client(K, i) { const nb = K.nb, { F, Fr, T, D } = crayon(K, 4), peau = nb ? '#fff' : ['#f6c9a4', '#8d5a3b', '#f1bd95', '#c98a5e', '#f6d2b4', '#6e4630'][i], poil = nb ? ['#fff', '#444', '#fff', '#777', '#fff', '#444'][i] : ['#c9702c', '#2a1712', '#e8b54a', '#4a2a1c', '#a8462c', '#1f1210'][i], ech = nb ? '#eee' : ['#4f9f99', '#eeb04a', '#d9466a', '#eeb04a', '#4f9f99', '#d9466a'][i];
  let s = T('M-24 40Q6 52 34 38', 15, ech) + T('M30 40Q48 30 66 40', 13, ech);
  const M = ['M-40 -4C-46 -44 -14 -56 10 -48C30 -56 54 -60 72 -50C58 -46 54 -40 66 -32C50 -32 46 -26 60 -14C46 -18 40 -12 38 -2C24 -24 -14 -26 -40 -4Z', 'M-42 0C-54 -40 -20 -62 14 -52C34 -62 62 -56 70 -40C76 -24 60 -10 38 -8C20 -28 -20 -26 -42 0Z', 'M-40 4C-48 -40 -16 -54 8 -50C30 -50 44 -34 40 -4C26 -26 -18 -24 -40 4Z', 'M-40 -2C-40 -34 -22 -46 0 -46S40 -34 40 -2C28 -20 -20 -22 -40 -2Z', 'M-40 6C-50 -42 -14 -56 10 -48C36 -52 66 -40 72 -18C62 -24 56 -22 64 -6C54 -12 48 -8 52 6C44 0 40 0 38 6C34 -20 -10 -30 -40 6Z', 'M-40 -4C-44 -40 -20 -50 0 -50S44 -38 40 -4C24 -22 -20 -24 -40 -4Z'];
  if (i === 2) s += T('M34 6Q52 -4 70 6', 13, poil) + D('M58 -2v10', 3);
  s += Fr(0, 0, 40, peau) + F(M[i], poil);
  if (i === 3) s += F('M-42 -12C-44 -50 -18 -60 2 -58C30 -58 44 -40 42 -12Q0 -28 -42 -12Z', nb ? '#ddd' : '#d9466a') + D('M34 -46Q52 -58 62 -48', 5) + Fr(66, -46, 11, '#ffffff', '#ffffff', 3);
  if (i === 5) s += F('M-44 -10Q0 -30 44 -10L42 2Q0 -18 -42 2Z', nb ? '#fff' : '#eeb04a', '#ffffff', 3.4);
  // Le visage, plissé par le vent.
  return s + ([1, 4].includes(i) ? D('M-20 4l10 4l-10 4M22 4l-10 4l10 4', 4) : [-15, 15].map(x => K.ro(x, 6, 4.6, K.encre, RIEN)).join('')) + (nb ? '' : [-25, 25].map(x => K.ro(x, 17, 6, '#e8604c', 'stroke="none" opacity=".45"')).join('')) + D(['M-8 24h16', 'M-8 22Q0 30 8 22', 'M-9 21Q0 32 9 21', 'M-9 22Q0 30 9 22', 'M-7 26Q0 20 7 26', 'M-9 21Q0 31 9 21'][i], 3.6); }
/** Le goéland gaufrier, derrière son comptoir ; le comptoir en (0, 0). Sa toque aussi file au vent. */
function goeland(K, X, Y) { const nb = K.nb, { F, D, T, C } = crayon(K, 4), B = '#ffffff', G = nb ? '#dcdcdc' : '#a9b7c0', J = nb ? '#ffffff' : '#f8b73c', E = K.encre;
  let s = F('M-104 0C-112 -70 -84 -118 -40 -128H40C84 -118 112 -70 104 0Z', B) + F('M-46 0C-52 -40 -44 -74 -26 -96H26C44 -74 52 -40 46 0Z', nb ? '#fff' : '#d9466a') + D('M-26 -96L-40 -124M26 -96L40 -124', 5) + C(D('M-30 -20V-50M-10 -16V-60M10 -16V-60M30 -20V-50', 4, '#f3a6b8'));
  // Les ailes : l'une tend une gaufre, l'autre tient la toque.
  s += T('M-88 -84Q-142 -84 -152 -128', 34, G) + K.g(-154, -168, gaufre(K, 0, 0, 74, 88), 1, -12) + D('M-196 -206q-8 -10 0 -18M-172 -224q-6 -12 2 -20', 3.4, '#ffffff', '#111111') + F('M-172 -122C-176 -142 -156 -150 -142 -142C-130 -146 -124 -130 -132 -120Z', G);
  s += F('M-58 -120C-66 -186 -50 -214 0 -214S66 -186 58 -120Q0 -100 -58 -120Z', B);
  // Le bec, son point rouge ; l'œil sévère.
  s += F('M-10 -166C-44 -172 -72 -162 -80 -146C-76 -132 -72 -128 -62 -126C-58 -136 -40 -140 -8 -142Z', J) + D('M-76 -146Q-46 -154 -14 -154', 3.4) + (nb ? K.ro(-58, -136, 4, '#777', RIEN) : K.ro(-58, -136, 5.5, '#d9466a', RIEN)) + K.ro(14, -176, 12, nb ? '#fff' : '#ffe49a', K.o(3.4)) + K.ro(11, -175, 5.4, E, RIEN) + D('M-4 -192L30 -186', 5);
  s += T('M84 -84Q128 -108 92 -186', 32, G);
  // La toque.
  s += F('M-46 -206C-60 -244 -30 -262 -6 -254C10 -278 50 -270 58 -252C86 -262 104 -240 92 -222C84 -206 62 -204 48 -204Q0 -218 -46 -206Z', B) + F('M-50 -212Q0 -228 52 -212L52 -190Q0 -208 -50 -190Z', B) + F('M74 -186C70 -206 88 -214 102 -206C114 -200 112 -182 100 -176Z', G);
  return K.g(X, Y, s); }

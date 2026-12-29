// LA VIRGULE ENVOLÉE — six nombres écrits sur des clôtures, un chiffre par planche ; le vent a pris les virgules. Un indice par clôture (« Le 4 est le chiffre des dixièmes ») dit entre quelles planches la virgule retombe : la lettre pend là.
// Les pièges : dizaines et dixièmes, centaines et centièmes ; mettre la virgule APRÈS le chiffre des dixièmes ; oublier que le chiffre des unités est juste avant la virgule.
// Unicité : verifier() essaie les trois places de chaque clôture et n'en garde qu'une. Sur les 729 suites de lettres possibles, une seule est un mot (leurres tirés avec le dictionnaire).
import { RIEN, crayon, doux, etoile, n1, semis, suite } from '../outils-6-02.mjs';
// Le nombre sans sa virgule, le chiffre dont on parle, son rang (0 : unités, 1 : dizaines, −1 : dixièmes…), les lettres des trois trous.
const CLOTURES = [['3458', '4', -1, 'PNE'], ['7206', '2', 1, 'GSE'], ['1953', '3', -2, 'MIO'], ['0618', '8', -3, 'GDP'], ['5047', '5', 2, 'AUN'], ['8264', '2', 0, 'MEN']];
const RANG = { 2: 'des centaines', 1: 'des dizaines', 0: 'des unités', '-1': 'des dixièmes', '-2': 'des centièmes', '-3': 'des millièmes' };
/** La virgule après la planche t (1, 2 ou 3) : le chiffre d'indice i a pour rang t − 1 − i. */
const trou = ([n, c, r]) => { if ([...n].filter(x => x === c).length !== 1) throw new Error('chiffre en double dans ' + n); const L = [1, 2, 3].filter(t => t - 1 - n.indexOf(c) === r); if (L.length !== 1) throw new Error(`${n} : ${L.length} places`); return L[0]; };
export default { nom: 'La virgule envolée', reponse: 'PEIGNE', dur: 2, maths: ['le rang d’un chiffre : unités, dixièmes, centièmes, millièmes'], mecanisme: 'remettre la virgule entre deux planches', monde: 'un pré balayé par le vent, des clôtures à chiffres et un lévrier décoiffé', source: '6e, chapitre 2',
  police: 'quicksand', polices: ['lily-script-one'], C: { encre: '#1b3a33', ciel: '#bfe9f3', pre: '#8ccb5e', pre2: '#6db54f', pre3: '#a9d974', rouge: '#ef5340', soleil: '#ffd453', bois: '#fffaf0', poil: '#e9b877', corr: '#c01f78' },
  NB: { ciel: '#ffffff', pre: '#ffffff', pre2: '#ffffff', pre3: '#ffffff', rouge: '#ffffff', soleil: '#ffffff', bois: '#ffffff', poil: '#ffffff' },
  consigne: 'Le vent a emporté les virgules ! L’indice te dit entre quelles planches chacune doit retomber. Écris la lettre accrochée là.',
  pouce: 'Quel chiffre est juste avant la virgule ? Et juste après ?',
  verifier: () => CLOTURES.map(k => k[3][trou(k) - 1]).join(''),
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#fff' : '#ffd453', K.o(3.6)) + K.t(0, 1, i + 1, 38, { w: 700 }),
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, P = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = P, G = 'lily-script-one';
    // ── Le ciel, le vent qui le traverse. ──
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#8fd9ec'], [.28, '#e9f8ee']]));
    const vent = (x, y, w, f = '#ffffff', e = 6) => K.p(`M${x} ${y}q${w * .3} -16 ${w * .62} -4t${w * .3} -14q8 -22 -12 -24q-18 0 -16 16`, 'none', K.o(e, nb ? '' : 'opacity=".85"', nb ? '#cfcfcf' : f));
    s += vent(-20, 60, 300) + vent(300, 268, 330) + vent(690, 58, 210);
    // ── Trois bandes de pré, une par rang de clôtures. ──
    s += [[476, c('pre3')], [764, c('pre')], [1052, c('pre2')]].map(([y, f], i) => A(`M-40 ${y + 60}C160 ${y + 20 + i * 10} 380 ${y + 70} 560 ${y + 48}S900 ${y + 14} 1090 ${y + 44}V1640H-40Z`, f)).join('');
    s += C(semis(120, -10, 540, 1070, 760, 40, 21).map(([x, y, q]) => K.p(`M${n1(x)} ${n1(y)}q6 -12 ${n1(12 + q * 6)} -15M${n1(x + 6)} ${n1(y)}q6 -9 14 -10`, 'none', K.o(3.4, 'opacity=".55"', '#3f8f46'))).join(''));
    // ── Les six clôtures. ──
    const PL = 78, TR = 40, W4 = 4 * PL + 3 * TR;
    s += CLOTURES.map((k, i) => { const [n, ch, r, Ls] = k, x0 = 74 + (i % 2) * 474, y = 573 + Math.floor(i / 2) * 286, bon = trou(k); let t = O(`M${x0 - 10} ${y + 142}Q${x0 + 200} ${y + 158} ${x0 + W4 + 40} ${y + 140}V${y + 152}Q${x0 + 200} ${y + 170} ${x0 - 10} ${y + 152}Z`, '#3f8f46', 'opacity=".45"');
      // La lisse, puis les planches taillées en pointe, et les touffes à leur pied.
      t += Fq(x0 - 14, y + 26, W4 + 28, 20, '#f2dfbd', 5);
      t += [...n].map((d, j) => { const x = x0 + j * (PL + TR); return F(`M${x} ${y + 146}V${y + 18}L${x + PL / 2} ${y - 10}L${x + PL} ${y + 18}V${y + 146}Z`, '#fffaf0') + C(K.p(`M${x + 9} ${y + 136}V${y + 30}`, 'none', K.o(4, '', '#ecdcc0'))) + Fr(x + PL / 2, y + 18, 3.4, E, '#111111', 1) + K.t(x + PL / 2, y + 88, d, 94, { w: 700 }); }).join('');
      // La lettre, sur une pastille accrochée à la lisse ; dessous, la place de la virgule.
      t += [...Ls].map((l, j) => { const x = x0 + (j + 1) * PL + (j + .5) * TR; return K.li(x, y + 28, x, y + 6, 3.4) + Fr(x, y + 8, 27, '#ffd453') + K.t(x, y + 9, l, 40, { w: 700 }) + (bon === j + 1 ? K.corr(K.ro(x, y + 8, 33, 'none', K.o(8, '', K.ROUGE)) + K.p(`M${x - 11} ${y + 118}a11 11 0 1 1 22 1q-1 20 -20 28q9 -10 7 -18a11 11 0 0 1 -9 -11Z`, K.ROUGE, RIEN)) : ''); }).join('');
      t += [...n].map((d, j) => { const x = x0 + j * (PL + TR); return O(`M${x - 8} ${y + 156}L${x + 2} ${y + 130}L${x + 10} ${y + 150}L${x + 22} ${y + 136}L${x + 28} ${y + 156}Z`, [c('pre3'), c('pre'), c('pre2')][Math.floor(i / 2)]); }).join('');
      // L'indice, sur une feuille de papier que le vent soulève.
      const yb = y - 122; t += K.p(`M${x0 + 20} ${yb + 6}Q${x0 + 120} ${yb - 12} ${x0 + 230} ${yb + 2}T${x0 + W4 + 6} ${yb - 4}L${x0 + W4 + 2} ${yb + 90}Q${x0 + 320} ${yb + 100} ${x0 + 220} ${yb + 92}T${x0 + 16} ${yb + 95}Z`, '#ffffff', K.o(4)) + K.t(x0 + 236, yb + 25, `Le ${ch} est le chiffre`, 37, { w: 700 }) + K.t(x0 + 236, yb + 62, RANG[r], 38, { w: 700 });
      return t + Fr(x0 + 16, yb + 46, 30, '#d93b28') + K.t(x0 + 16, yb + 47, i + 1, 42, { w: 700, f: nb ? '#111' : '#ffffff' }); }).join('');
    // ── Des virgules-feuilles, emportées. ──
    const vir = (x, y, k, a, f) => K.g(x, y, F('M-16 -8A16 16 0 1 1 16 -6C16 12 4 26 -12 32C-4 20 -2 14 -4 8A16 16 0 0 1 -16 -8Z', f, '#dddddd', 4 / k) + D('M2 -14Q4 4 -6 22', 2.6 / k), k, a);
    s += vir(604, 96, 1.15, 38, '#7cc25a') + vir(574, 206, .8, 80, '#ef5340') + vir(1010, 402, .8, -20, '#ffd453') + vir(620, 176, .6, 20, '#ffd453');
    // ── Le lévrier au poil long, tout peigné par le vent . ──
    s += K.g(774, 300, levrier(K, P), .8) + D('M712 301C800 294 900 300 984 298', 9, '#8ccb5e', '#cfcfcf');
    s += K.p(etoile(704, 88, 54, 14, .8), nb ? '#fff' : c('soleil'), K.o(4)) + K.t(704, 90, K.n, 48, { w: 700 });
    // ── Le titre, qui penche, et la consigne. ──
    const tit = { F: G, a: 'start', f: nb ? '#111' : '#17604a', halo: '#ffffff', he: 14 };
    s += `<g transform="rotate(-3 66 200)">${K.t(74, 134, 'La virgule', 102, tit) + K.t(122, 234, 'envolée', 102, tit)}</g>`;
    s += K.points(1, 0, { pas: 62, signe: (x, y, p) => K.g(812 + x, 84, K.p('M0 26Q-3 10 0 0', 'none', K.o(4)) + suite(5, i => K.g(0, -4, K.ov(0, -12, 9, 11, p ? nb ? '#111' : c('rouge') : '#ffffff', K.o(3)), 1, i * 72)).join('') + K.ro(0, -4, 6, p ? '#fff' : nb ? '#fff' : c('soleil'), K.o(2.6))) });
    s += K.consigne(66, 300, 918, 140, { z: 42, w: 700, lh: 1.07 });
    s += A('M-40 1336C200 1316 420 1350 640 1332S960 1322 1090 1336V1640H-40Z', '#4b9a48');
    return s + K.cases(1372, { cote: 104, jeu: 46, z: 80, marque: 34, dessin: (x, y, k) => K.p(`M${x - 6} ${y + k + 8}V${y + 2}L${x + k / 2} ${y - 14}L${x + k + 6} ${y + 2}V${y + k + 8}Z`, nb ? '#fff' : '#f2dfbd', K.o(4)) + K.r(x, y, k, k, '#ffffff', 4, K.o(4)) }) + O('M-40 1500H1090V1640H-40Z', '#3f8a40') + K.pied({ z: 21, w: 700, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['Juste avant la virgule, les unités ; juste après, les dixièmes, puis les centièmes, puis les millièmes.', '1 : le 4 est aux dixièmes, 3,458, P. 2 : le 2 est aux dizaines, le 0 aux unités, 720,6, E. 3 : le 3 est aux centièmes, 19,53, I. 4 : le 8 est aux millièmes, 0,618, G. 5 : le 5 est aux centaines, 504,7, N. 6 : le 2 est aux unités, 82,64, E.', 'Après un vent pareil, le lévrier réclame un PEIGNE.'] };
/** Un lévrier afghan de profil, le museau face au vent (vers la gauche), tout le poil couché vers la droite ; (0, 0) : le bas du poitrail. */
function levrier(K, P) { const { F, Fr, D, O, C } = P, nb = K.nb, f = '#e9b877', g = '#d4964f', G = '#dddddd';
  let s = F('M-30 0C-34 -60 -30 -104 -6 -136L70 -150C120 -140 190 -160 250 -128C214 -120 206 -108 236 -92C196 -96 190 -78 222 -58C184 -66 176 -46 206 -26C172 -34 160 -18 176 0Z', f);
  s += F('M20 -196C84 -232 160 -186 236 -206C214 -186 222 -172 262 -170C226 -156 226 -144 250 -132C196 -136 150 -120 92 -140C64 -132 40 -140 22 -160Z', g, G);
  // La tête : un long museau, l'œil, la truffe.
  s += F('M40 -204C8 -216 -24 -204 -40 -184C-64 -178 -104 -170 -116 -160C-124 -150 -116 -140 -104 -138C-80 -132 -52 -130 -34 -134C-8 -120 34 -126 50 -150Z', '#f6dcb2') + F('M-116 -164C-128 -166 -132 -152 -122 -146C-112 -142 -104 -150 -106 -160Z', '#1b3a33', '#333333', 3) + D('M-108 -146Q-80 -138 -56 -146', 3.6);
  s += F('M8 -206C40 -238 110 -222 176 -246C160 -226 170 -216 206 -214C160 -196 176 -186 210 -178C150 -172 92 -160 46 -160C24 -162 4 -186 8 -206Z', f) + D('M34 -202Q80 -212 130 -214M40 -186Q90 -190 140 -194M52 -172Q90 -172 130 -178', 3, g, '#999999') + D('M80 -120Q130 -118 180 -126M60 -90Q120 -86 176 -92M50 -56Q110 -52 164 -58M44 -26Q90 -22 140 -26', 3, g, '#999999');
  s += K.ro(-28, -178, 12, '#ffffff', K.o(3.4)) + K.ro(-31, -177, 6, '#14251f', RIEN) + D('M-44 -194Q-30 -204 -14 -196', 4);
  // Le foulard rouge qui claque.
  s += F('M-24 -118C10 -104 50 -112 74 -136L82 -116C120 -112 150 -128 196 -112C166 -104 170 -96 190 -84C140 -92 100 -84 62 -98C30 -88 -6 -92 -28 -100Z', '#ef5340', '#eeeeee');
  return s; }

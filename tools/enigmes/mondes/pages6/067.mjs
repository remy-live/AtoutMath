// L'AUBERGE DE L'ENTRE-DEUX — sept tonneaux-chambres rangés le long d'une rampe graduée : entre 0 et 1, entre 1 et 2, … Neuf voyageurs, chacun sa fraction : on cherche combien de fois le dénominateur tient dans le numérateur.
// Le piège : lire « 17 sur 5 » comme « entre 5 et 17 », ou ranger les fractions d'après leur numérateur. Deux voyageurs valent plus que 7 et n'ont pas de tonneau : la consigne le dit.
// Unicité : verifier() encadre chaque fraction entre deux entiers qui se suivent ; un voyageur et un seul par tonneau, deux dehors. Aucune fraction n'est un entier (il dormirait sur le poteau).
import { FR, crayon, doux, encadre, etoile, exige, frac, pastille, RIEN, semis, seul, suite, titre } from '../outils-6-07.mjs';
const VOYAGEURS = [['bear', 17, 5, 'E'], ['fox', 9, 5, 'D'], ['cow-face', 15, 2, 'S'], ['raccoon', 20, 3, 'N'], ['rabbit-face', 5, 6, 'E'], ['wolf', 9, 2, 'D'], ['boar', 26, 3, 'T'], ['dog-face', 7, 3, 'R'], ['hamster', 21, 4, 'O']];
const N = 7, PX = (i) => 80 + 127 * i, loge = (i) => seul(VOYAGEURS, v => encadre([v[1], v[2]])[0] === i, `le tonneau entre ${i} et ${i + 1}`), place = (v) => encadre([v[1], v[2]])[0];
export default { nom: 'L’auberge de l’Entre-deux', reponse: 'EDREDON', dur: 2, maths: ['encadrer une fraction par deux entiers'], mecanisme: 'loger chaque fraction', monde: 'une auberge sous la neige, des tonneaux pour chambres, des voyageurs en bonnet', source: '6e, chapitre 7',
  police: 'zen-maru-gothic', polices: ['grenze-gotisch'], C: { encre: '#141c3a', nuit: '#223262', mont: '#33478a', neige: '#eef4fc', miel: '#ffc95c', bois: '#a7643a', rouge: '#d0453a', sapin: '#2b6457', corr: '#d0168a' }, NB: { nuit: '#ffffff', mont: '#eeeeee', neige: '#ffffff', miel: '#ffffff', bois: '#d9d9d9', rouge: '#c4c4c4', sapin: '#bdbdbd' },
  consigne: 'Loge sept voyageurs, chacun entre les deux entiers qui encadrent sa fraction. Écris sa lettre sur le tonneau. Deux restent dehors !', pouce: 'Dans 17 cinquièmes, combien d’unités entières peux-tu former ? Et que reste-t-il ?',
  verifier: () => { exige(VOYAGEURS.filter(v => place(v) >= N).length === 2, 'deux voyageurs dehors, pas plus'); return suite(N, i => loge(i)[3]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'grenze-gotisch', { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 4), n1 = K.n1, clair = nb ? '#111' : '#fff6df';
    // ── La nuit, les étoiles, les montagnes, la neige. ──
    let s = K.fond(nb ? '#fff' : c('nuit')) + C(semis(60, 0, 10, 1050, 480, 50, 9, [[160, 150, 210], [320, 110, 150], [450, 150, 210], [180, 400, 200], [420, 400, 210], [560, 350, 100]]).map(([x, y, q]) => q > .75 ? K.p(etoile(x, y, 8, 4, .3), '#ffe9ad', RIEN) : K.ro(x, y, 1.6 + q * 2, '#c9d6f5', RIEN)).join(''));
    s += C(A('M-40 540L60 500L190 540L330 470L430 520L560 420L700 500L860 300L1090 470V700H-40Z', c('mont'))) + (nb ? D('M960 400L1090 470', 3) : '');
    s += F('M-40 566Q200 530 480 556T1090 540V1640H-40Z', c('neige')) + C(K.p('M-40 1130Q300 1090 600 1120T1090 1100V1640H-40Z', '#d9e5f7', RIEN));
    s += auberge(K, 812, 566);
    // ── L'enseigne, la consigne. ──
    s += titre(K, 66, 114, 'L’auberge de', 90, { F: G, w: 800, a: 'start', f: c('miel'), ombre: '#0d1430', be: 3, dx: 4, dy: 6 }) + titre(K, 66, 206, 'l’Entre-deux', 114, { F: G, w: 800, a: 'start', f: c('miel'), ombre: '#0d1430', be: 3, dx: 4, dy: 6 });
    s += K.consigne(66, 270, 546, 262, { z: 42, w: 700, lh: 1.2, v: 'center', f: clair });
    // ── Les neuf voyageurs, leur valise, leur fraction. ──
    s += VOYAGEURS.map(([nom, a, b, l], i) => { const haut = i < 5, x = haut ? 157 + i * 184 : 157 + 92 + (i - 5) * 184, y = haut ? 764 : 1032, val = [c('rouge'), c('miel'), c('sapin'), c('bois')][(i + (haut ? 0 : 1)) % 4], bon = nb ? ['#fff', '#ddd', '#fff', '#ddd'][i % 4] : ['#d0453a', '#2b6457', '#ffc95c', '#5b78c9'][(i * 3) % 4];
      let g = C(K.ov(0, 62, 90, 12, '#c3d3ec', RIEN)) + K.ico(nom, 0, -122, 104, { cerne: E, ce: 3 }) + bonnet(K, bon, i);
      g += T('M-30 -58V-62Q-30 -70 -20 -70H20Q30 -70 30 -62V-58', 7, nb ? '#fff' : '#6b3c22') + Fq(-82, -58, 164, 118, val, 12) + D('M-82 -30H82M-82 32H82', 3) + Fq(-70, -55, 70, 112, '#ffffff', 8, '#ffffff', 3) + frac(K, -35, -1, a, b, 41, { w: 900 }) + pastille(K, 40, 0, l, 32, { z: 48, w: 900, dy: -5 });
      if (place(VOYAGEURS[i]) >= N) g += K.corr(K.p('M8 -32L72 32M72 -32L8 32', 'none', K.o(7, 'opacity=".7"', nb ? '#777' : '#888888')));
      return K.g(x, y, g); }).join('');
    s += K.g(66, 1096, sapin(K), .8) + K.g(986, 1096, sapin(K), .8);
    // ── La rampe graduée et ses sept tonneaux. ──
    s += D(`M40 1230H1010`, 15) + D('M40 1230H1010', 7, c('miel'), '#ffffff') + suite(N + 1, i => D(`M${PX(i)} 1230V1430`, 9) + D(`M${PX(i)} 1230V1430`, 3, '#a7643a', '#ffffff') + Fr(PX(i), 1230, 31, '#ffffff') + K.t(PX(i), 1227, i, 48, { w: 900 })).join('');
    const y0 = 1312, k = 100, cas = K.cases(y0, { x: PX(0) + N * 127 / 2, cote: k, jeu: 27, z: 70, dessin: (x, y) => { const X = x + k / 2, Y = y + k / 2; return K.ro(X, Y, 53.5, c('bois'), K.o(3)) + suite(12, j => { const t = j * Math.PI / 6 + .26; return K.p(`M${n1(X + 50 * Math.cos(t))} ${n1(Y + 50 * Math.sin(t))}L${n1(X + 53 * Math.cos(t))} ${n1(Y + 53 * Math.sin(t))}`, 'none', K.o(2.6)); }).join('') + K.ro(X, Y, 49.4, '#ffffff', K.o(2.6)) + [-26, 0, 26].map(u => { const h = Math.sqrt(47 * 47 - u * u); return K.p(`M${n1(X + u)} ${n1(Y - h)}V${n1(Y + h)}`, 'none', K.o(2, '', nb ? '#dedede' : '#ecd9bf')); }).join(''); } });
    // Chaque tonneau est calé : deux coins de bois sous le ventre.
    s += suite(N, i => { const X = PX(i) + 63.5, Y = y0 + k / 2; return F(`M${X - 52} ${Y + 66}V${Y + 38}L${X - 22} ${Y + 66}Z`, c('bois'), '#d9d9d9', 3) + F(`M${X + 52} ${Y + 66}V${Y + 38}L${X + 22} ${Y + 66}Z`, c('bois'), '#d9d9d9', 3); }).join('');
    s += cas + C(K.p('M-40 1440Q200 1424 520 1436T1090 1430V1640H-40Z', '#ffffff', RIEN)) + (nb ? D('M-40 1440Q200 1424 520 1436T1090 1430', 3) : '');
    s += K.pied({ z: 20, w: 700, f: E });
    return s; },
  etapes: [`Combien d’unités dans ${FR(17, 5)} ? Dans ${FR(15, 5)}, il y en a 3, et il reste ${FR(2, 5)} : entre 3 et 4, lettre E.`, `De même : ${FR(5, 6)} entre 0 et 1, E ; ${FR(9, 5)} entre 1 et 2, D ; ${FR(7, 3)} entre 2 et 3, R ; ${FR(9, 2)} entre 4 et 5, D ; ${FR(21, 4)} entre 5 et 6, O ; ${FR(20, 3)} entre 6 et 7, N.`, `${FR(15, 2)} et ${FR(26, 3)} dépassent 7 : la vache et le sanglier dorment dehors, sans ÉDREDON.`] };
/** Le bonnet de nuit, posé sur une tête centrée en (0, -112). */
function bonnet(K, f, i) { const { F, Fr, D } = crayon(K, 3.6), g = i % 2 ? -1 : 1, d = 'M-38 12C-34 -22 -6 -46 26 -42C58 -38 74 -8 78 34C66 10 52 -6 36 12Q0 -4 -38 12Z'; return K.g(0, -160, F(d, f, f) + K.dans('bn' + i, `<path d="${d}"/>`, [-22, 0, 22].map(x => D(`M${x - 6} 14Q${x - 4} -14 ${x + 16} -46`, 7, '#fff6df', '#ffffff')).join('') + D('M50 -14Q62 -22 74 -20M58 6Q70 0 82 4', 7, '#fff6df', '#ffffff')) + K.p(d, 'none', K.o(3.6)) + Fr(79, 38, 9, '#ffffff'), 1, 0, g); }
/** Un sapin de l'auberge, le pied en (0, 0). */
function sapin(K) { const { F } = crayon(K, 4), v = K.c('sapin'); return F('M-8 0V-24H8V0Z', '#6b3c22', '#dddddd') + F('M-46 -20L0 -92L46 -20Z', v, '#dddddd') + F('M-36 -66L0 -128L36 -66Z', v, '#dddddd') + F('M-24 -104L0 -156L24 -104Q12 -96 0 -106Q-12 -96 -24 -104Z', '#ffffff'); }
/** L'auberge, la neige en (0, 0) : un chalet, son toit chargé, ses fenêtres allumées et sa porte en tonneau. */
function auberge(K, X, Y) { const nb = K.nb, c = K.c, { F, Fr, Fq, D, C } = crayon(K, 4), B = c('bois'), M = c('miel');
  let s = K.g(-206, 0, sapin(K), .9) + K.g(200, 0, sapin(K), .74);
  s += F('M60 -330V-398H100V-300Z', nb ? '#fff' : '#8d97b8') + F('M52 -396Q80 -416 108 -396V-384H52Z', '#ffffff') + D('M80 -418q-16 -14 0 -28t0 -30', 6, '#b9c6e6', '#999999');
  s += F('M-150 0V-196L0 -330L150 -196V0Z', B, '#ffffff') + suite(6, i => D(`M${-150} ${-30 - i * 32}H150`, 2.4, '#7a4526', '#bbbbbb')).join('') + F('M-150 0V-56H150V0Z', nb ? '#e4e4e4' : '#8d97b8') + D('M-150 -28H150M-100 -56V-28M-40 -56V-28M40 -56V-28M100 -56V-28M-120 -28V0M-70 -28V0M70 -28V0M120 -28V0', 2.6);
  // Le numéro sous le pignon, les fenêtres, le balcon.
  s += Fr(0, -244, 42, '#ffffff') + K.t(0, -247, K.n, 50, { F: 'grenze-gotisch', w: 800 });
  s += [-1, 1].map(g => K.g(g * 92, -122, C(K.ro(0, 0, 54, '#ffd98a', 'stroke="none" opacity=".35"')) + Fq(-30, -34, 60, 66, M, 4) + D('M0 -34V32M-30 -2H30', 3.4) + F('M-36 32H36V42H-36Z', '#ffffff'))).join('');
  // La porte : un tonneau debout, trois signes de difficulté au-dessus.
  s += F('M-46 0C-60 -50 -56 -108 -40 -140H40C56 -108 60 -50 46 0Z', nb ? '#dddddd' : '#c98148') + D('M-16 0Q-24 -70 -14 -140M16 0Q24 -70 14 -140', 3) + D('M-52 -34H52M-52 -106H52', 7, nb ? '#111' : '#4a5a8f') + Fr(30, -70, 6, M, '#ffffff', 3);
  s += K.points(-30, -164, { pas: 30, signe: (x, y, p) => K.ro(x, y, 11, p ? (nb ? '#111' : '#ffc95c') : nb ? '#fff' : '#5b3018', K.o(3.4)) });
  // Le toit, sa neige, ses glaçons.
  s += F('M-196 -168L-184 -146L0 -306L184 -146L196 -168L0 -346Z', nb ? '#ddd' : '#6b3c22') + F('M-200 -170C-206 -190 -190 -196 -180 -204L-14 -354Q0 -366 14 -354L180 -204C190 -196 206 -190 200 -170C184 -160 172 -172 160 -182C150 -170 138 -180 126 -204C112 -198 104 -216 92 -230L0 -314L-96 -226C-110 -206 -122 -212 -130 -196C-140 -178 -152 -182 -162 -178C-174 -166 -190 -160 -200 -170Z', '#ffffff');
  return K.g(X, Y, s); }

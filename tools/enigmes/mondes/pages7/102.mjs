// LES SOLDES EXPRESS — cinq chaussures d'une mille-pattes, un ancien prix et une remise sur chaque étiquette. Un seul calcul : l'ancien prix multiplié par le coefficient. Le nouveau prix est une touche de la caisse.
// Les pièges : donner le montant de la remise (24 € pour 30 % de 80 €), ou enlever 30 € au lieu de 30 % (50 €). Tous ces prix sont des touches, avec d'autres lettres.
// Unicité : verifier() applique en fractions exactes les étiquettes DESSINÉES et exige une seule touche. Les 243 suites faites avec ces erreurs, et toute touche prise pour une autre, au dictionnaire : aucun autre mot.
import { RIEN, apres, boite, crayon, dit, exige, pastille, seul, signes, suite, taux, titre } from '../outils-7-11.mjs';
const PAIRES = [[80, '−30 %'], [60, '−10 %'], [50, '−20 %'], [120, '−25 %'], [200, '−40 %']];
const TOUCHES = [[6, 'V'], [10, 'T'], [24, 'D'], [30, 'M'], [40, 'G'], [50, 'U'], [54, 'A'], [56, 'W'], [80, 'S'], [90, 'O'], [120, 'N'], [160, 'B']];
const touche = ([p, e]) => { exige(taux(e) < 0, 'ce sont des soldes'); return seul(TOUCHES, ([v]) => v === apres(p, e), `touche de ${p} € ${e}`); };
export default { nom: 'Les soldes express', reponse: 'WAGON', dur: 1, maths: ['appliquer une diminution en pourcentage avec un coefficient multiplicateur'], mecanisme: 'des étiquettes de soldes à refaire', monde: 'une boutique jaune et noire, une mille-pattes à capeline qui essaie tout le magasin', source: '4e, chapitre 11',
  police: 'dm-sans', polices: ['shrikhand'], C: { encre: '#1b1a22', mur: '#ffd64a', mur2: '#ffe07a', noir: '#1b1a22', rouge: '#e63946', eau: '#35c4b5', eau2: '#23a296', creme: '#fffaf0', rose: '#ff9fb6', violet: '#7b5bd6', corr: '#c4103a' },
  NB: { mur: '#ffffff', mur2: '#ffffff', noir: '#ffffff', rouge: '#d9d9d9', eau: '#ffffff', eau2: '#e2e2e2', creme: '#ffffff', rose: '#ffffff', violet: '#cfcfcf' },
  consigne: 'Un seul calcul par chaussure : multiplie l’ancien prix par le bon coefficient. Écris le prix soldé sur l’étiquette, puis, en bas, la lettre de sa touche de caisse.',
  pouce: 'Après une remise de 30 %, quel pourcentage du prix reste-t-il à payer ?',
  verifier: () => PAIRES.map(p => touche(p)[1]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'shrikhand', { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4.6), X = (i) => 151 + i * 187;
    let s = K.fond(c('mur')) + C(suite(7, i => K.p(`M${-30 + i * 176} 180h88V1000h-88Z`, c('mur2'), RIEN)).join(''));
    // ── Le store noir et blanc, le titre en rouge par-dessus. ──
    s += suite(12, i => K.p(`M${-30 + i * 93} -30h93V128a46.5 34 0 0 1 -93 0Z`, i % 2 ? '#ffffff' : (nb ? '#e6e6e6' : E), K.o(4))).join('');
    s += K.g(0, 0, titre(K, 70, 101, 'Les soldes express', 82, { F: T, a: 'start', f: c('rouge'), bord: '#ffffff', be: 24 }));
    s += Fr(936, 92, 48, c('mur')) + K.t(936, 94, K.n, 46, { F: T });
    s += K.consigne(66, 176, 668, 262, { z: 42, w: 600, lh: 1.2, v: 'center' });
    // ── La cliente. ──
    s += mille();
    // ── Les étiquettes. ──
    PAIRES.forEach(([p, e], i) => { const x = X(i), y = 766, bon = apres(p, e); s += C(K.p(boite(x - 77, y + 6, 166, 236, 16), '#b98500', `${RIEN} opacity=".45"`)) + Fq(x - 83, y, 166, 236, c('creme'), 16) + Fr(x, y + 18, 8, nb ? '#fff' : c('mur'), '#ffffff', 3.4) + D(`M${x} ${y + 17}Q${x + 14} ${y - 2} ${x + 4} ${y - 18}`, 3.4) + K.t(x, y + 58, p + '\u00a0€', 50, { w: 700 });
      s += Fq(x - 83, y + 92, 166, 50, c('rouge'), 0, '#e2e2e2', 4) + K.t(x, y + 119, dit(taux(e)), 41, { w: 700, f: nb ? '#111' : '#ffffff' });
      s += Fq(x - 72, y + 152, 144, 74, '#ffffff', 8, '#ffffff', 4) + K.t(x + 48, y + 191, '€', 38, { w: 600 }) + K.corr(K.t(x - 18, y + 191, bon, 44, { w: 800, f: K.ROUGE }) + K.p(`M${x - 66} ${y + 74}L${x + 66} ${y + 42}`, 'none', K.o(7, '', K.ROUGE))); });
    // ── La caisse : douze touches, et le tiroir où l'on écrit. ──
    s += C(K.p('M20 1346L52 1024H998L1030 1346Z', '#000', `${RIEN} opacity=".22" transform="translate(8 8)"`)) + F('M14 1350L46 1020Q48 1008 60 1008H990Q1002 1008 1004 1020L1036 1350Z', c('eau2')) + F('M42 1330L70 1030H980L1008 1330Z', nb ? '#ffffff' : '#12605a');
    TOUCHES.forEach(([v, l], i) => { const x = 148 + (i % 6) * 151, y = 1102 + Math.floor(i / 6) * 146, bon = PAIRES.findIndex(p => touche(p)[1] === l); s += Fq(x - 65, y - 58, 130, 132, nb ? '#cccccc' : c('mur'), 16) + Fq(x - 65, y - 66, 130, 126, c('creme'), 16) + K.t(x, y - 34, v + '\u00a0€', 38, { w: 600 }) + K.t(x, y + 23, l, 54, { w: 800 }); if (bon >= 0) s += K.corr(K.p(boite(x - 65, y - 66, 130, 126, 16), 'none', K.o(9, '', K.ROUGE)) + K.ro(x + 56, y + 50, 24, '#ffffff', K.o(5, '', K.ROUGE)) + K.t(x + 56, y + 52, bon + 1, 36, { w: 800, f: K.ROUGE })); });
    s += Fq(-40, 1350, 1130, 300, nb ? '#ffffff' : c('noir'), 0) + C(K.r(-30, 1350, 1110, 10, c('rouge'), 0, RIEN));
    s += signes(K, 948, 1388, 40, (p) => K.g(0, 0, K.p('M-20 -10H8L22 2L8 14H-20Z', p ? (nb ? '#444' : c('rouge')) : (nb ? '#fff' : c('noir')), K.o(3.2, '', nb ? '#111' : c('creme'))) + K.ro(9, 2, 2.6, nb ? '#fff' : c('creme'), RIEN)), true);
    s += K.cases(1376, { cote: 104, jeu: 66, x: 486, z: 68, rx: 10, marque: 0, dessin: (x, y, q, i) => K.r(x, y, q, q, '#fff', 10, K.o(5)) + pastille(K, x - 14, y + 2, i + 1, 26, { f: c('mur'), z: 38, dy: 2 }) });
    return s + K.pied({ z: 20, w: 500, f: nb ? '#111' : c('creme') });
    /** La mille-pattes : une chaîne de perles, cinq pieds bien chaussés devant, les autres en chaussettes derrière. */
    function mille() { let g = ''; const P = [[-40, 520], [36, 500], [110, 506], [186, 516], [262, 508], [338, 498], [414, 502], [490, 512], [566, 508], [640, 498], [716, 498], [792, 504], [862, 494], [916, 446], [922, 380]], V = c('eau'), V2 = c('eau2');
      // Les pieds de derrière, en chaussettes rayées.
      g += suite(5, i => { const x = 57 + i * 187, k = i % 2; return Tb(`M${x} 540Q${x + 5} 560 ${x - 2} 584`, 13, V2, '#e2e2e2', 4) + F(`M${x - 12} 578h22v24c4 10 24 8 26 22h-48Z`, k ? c('rose') : c('violet'), '#ffffff', 4) + D(`M${x - 11} 594h20`, 4, '#fff', '#999999'); }).join('');
      // Les cinq coussins, les chaussures, les jambes.
      PAIRES.forEach((p, i) => { const x = X(i); g += F(`M${x - 78} 736Q${x} 718 ${x + 78} 736Q${x + 88} 748 ${x + 80} 762H${x - 80}Q${x - 88} 748 ${x - 78} 736Z`, nb ? '#eeeeee' : c('violet')) + Tb(`M${x} 490V${[676, 620, 668, 676, 616][i]}`, 19, V) + soulier(i, x, 636) + pastille(K, x - 74, 690, i + 1, 27, { f: '#ffffff', z: 40, dy: 2 }); });
      g += P.map(([x, y], i) => Fr(x, y, 50, i % 2 ? V : V2) + C(K.p(`M${x - 30} ${y - 18}Q${x - 14} ${y - 38} ${x + 10} ${y - 37}`, 'none', K.o(5, 'opacity=".55"', '#ffffff')))).join('');
      // La tête : antennes en boucle, capeline, face-à-main.
      const x = 862, y = 298; g += suite(7, i => { const a = (20 + i * 23) * Math.PI / 180; return Fr(x + 16 + 72 * Math.cos(a), y + 34 + 54 * Math.sin(a), 11, '#ffffff', '#ffffff', 3.4); }).join('');
      g += Fv(x, y, 92, 84, V) + C([-1, 1].map(q => K.ov(x + q * 50, y + 28, 17, 11, c('rose'), `${RIEN} opacity=".85"`)).join('')) + oeil(x - 34, y - 8, 25, -.5, .7) + oeil(x + 34, y - 8, 25, -.5, .7) + [-1, 1].map(q => D(`M${x + q * 52} ${y - 26}l${q * 16} -8M${x + q * 58} ${y - 14}l${q * 17} -2`, 4)).join('') + D(`M${x - 20} ${y + 44}Q${x} ${y + 60} ${x + 22} ${y + 42}`, 4.6);
      g += D(`M${x - 34} ${y + 17}V${y + 74}`, 5, nb ? '#111' : '#c8901b') + K.ro(x - 34, y - 8, 30, 'none', K.o(5, '', nb ? '#111' : '#c8901b')) + Fr(x - 34, y + 82, 14, V);
      g += Fv(x, y - 62, 128, 25, E, '#ffffff') + F(`M${x - 66} ${y - 66}C${x - 62} ${y - 132} ${x + 62} ${y - 132} ${x + 66} ${y - 66}Q${x} ${y - 46} ${x - 66} ${y - 66}Z`, E, '#ffffff') + F(`M${x - 66} ${y - 68}Q${x} ${y - 48} ${x + 66} ${y - 68}L${x + 62} ${y - 88}Q${x} ${y - 70} ${x - 62} ${y - 88}Z`, c('rouge')) + F(`M${x + 50} ${y - 74}C${x + 64} ${y - 128} ${x + 112} ${y - 138} ${x + 128} ${y - 110}C${x + 112} ${y - 112} ${x + 84} ${y - 96} ${x + 50} ${y - 74}Z`, c('mur')) + D(`M${x + 52} ${y - 76}Q${x + 80} ${y - 112} ${x + 118} ${y - 116}`, 3);
      return g; }
    /** Un soulier tourné vers la droite : la cheville en (x, y), la semelle à y + 94. */
    function soulier(i, x, y) { const o = 4.4, S = [
      () => F('M-46 2C-52 30 -46 60 -44 94H-34C-32 74 -28 62 -14 58C8 64 14 90 40 94H78C88 92 86 80 74 74C50 64 32 50 22 20C6 32 -22 28 -30 0Z', c('rouge'), '#d9d9d9', o) + D('M-10 24C0 28 12 26 20 20', 3) + F('M40 60l16 -12l2 14l14 6l-14 6l-8 10l-4 -12Z', c('mur'), '#ffffff', 3),
      () => F('M-36 -34H30L28 34C40 46 82 46 84 76V84H-38Z', c('violet'), '#cfcfcf', o) + F('M-38 82H86V92H-2V96H-38Z', E, '#777777', o) + D('M-34 -18H29', 4) + suite(4, k => D(`M8 ${-4 + k * 12}h16`, 3.4, '#ffffff', '#111111')).join(''),
      () => F('M-42 0C-24 12 2 10 16 -4C30 30 76 34 86 62V78H-46V28Z', '#ffffff', '#ffffff', o) + F('M-48 74H88Q92 94 78 94H-40Q-52 92 -48 74Z', c('eau'), '#cfcfcf', o) + D('M18 18l14 -10M28 28l14 -10M40 36l12 -11', 4, nb ? '#111' : c('rouge')) + F('M-42 26L-10 30L4 56L-44 52Z', c('rouge'), '#d9d9d9', 3),
      () => F('M-46 6C-26 22 6 20 24 4C40 30 88 40 88 72V82H-46Z', nb ? '#ffffff' : '#8a4b2a', '#ffffff', o) + F('M-48 80H90V92H-10V96H-48Z', E, '#777777', o) + F('M24 26C38 24 56 34 62 44C50 52 32 48 20 40Z', nb ? '#dddddd' : '#6a3419', '#dddddd', 3.4) + D('M34 44l-4 18M42 46l-1 18M50 48l3 16', 4, nb ? '#111' : c('mur')),
      () => F('M-38 -38H32L30 30C46 42 88 46 88 76V84H-40Z', nb ? '#ffffff' : '#ff8a3d', '#ffffff', o) + F('M-42 82H90V96H-42Z', nb ? '#dddddd' : '#c9571b', '#dddddd', o) + F('M-42 -44H36V-26H-42Z', nb ? '#dddddd' : '#c9571b', '#dddddd', o) + C(K.p('M-24 -14V56', 'none', K.o(6, 'opacity=".6"', '#ffffff')))][i]; return K.g(x, y, S()); } },
  etapes: ['Une remise de 30 % laisse 70 % du prix : on multiplie par 0,7, en un seul calcul. 1 : 80 × 0,7 = 56 (W). 2 : 60 × 0,9 = 54 (A). 3 : 50 × 0,8 = 40 (G). 4 : 120 × 0,75 = 90 (O). 5 : 200 × 0,6 = 120 (N).', 'Attention : 24 € est seulement la remise de la chaussure 1, et −30 % ne veut pas dire « 30 € de moins ». Le mot est WAGON.'] };

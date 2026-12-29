// ET, OU — dix cartes de collection, on en tire une ; cinq évènements avec « ET » (les deux à la fois) ou « OU » (l'un, l'autre, ou les deux). On compte les cartes, la fraction donne la lettre.
// Les pièges : prendre ET pour OU ; additionner sans enlever ce qu'on a compté deux fois (5 + 5 = 10, 4 + 3 = 7, 4 + 5 = 9) ; chercher un nombre pair ET impair (l'évènement impossible, 0 sur 10).
// Unicité : verifier() compte sur les cartes DESSINÉES (numéro, couronne). Toutes les suites d'erreurs, mêlées ou suivies tout du long, ont été passées au dictionnaire : aucun autre mot.
import { RIEN, casesA, chance, couronne, crayon, dit, ditFrac, exige, FR, frac, n1, oval, pastille, signes, suite, surLaBande, titre } from '../outils-7-18.mjs';
/** Les dix cartes : le numéro, la couronne, et le monstre (couleur, corps, yeux, ce qu'il a sur la tête quand il n'a pas de couronne). */
const CARTES = [{ n: 1, f: '#ff8f6b', k: 0, y: 1, t: 'antennes' }, { n: 2, f: '#8fd18a', k: 1, y: 2, t: 'oreilles' }, { n: 3, r: 1, f: '#b9a2ef', k: 2, y: 2 }, { n: 4, r: 1, f: '#ff8f6b', k: 1, y: 3 }, { n: 5, f: '#7cc6ee', k: 2, y: 2, t: 'meche' },
  { n: 6, f: '#b9a2ef', k: 0, y: 2, t: 'oreilles' }, { n: 7, r: 1, f: '#8fd18a', k: 0, y: 1 }, { n: 8, f: '#7cc6ee', k: 1, y: 1, t: 'antennes' }, { n: 9, f: '#ff9fbb', k: 2, y: 3, t: 'oreilles' }, { n: 10, r: 1, f: '#ff9fbb', k: 0, y: 2 }];
const pair = (c) => c.n % 2 === 0, roi = (c) => !!c.r;
const EVT = [{ d: ['un nombre pair', 'ET', 'plus grand que 5'], f: (c) => pair(c) && c.n > 5 }, { d: ['un nombre pair', 'OU', 'plus grand que 5'], f: (c) => pair(c) || c.n > 5 }, { d: ['une couronne', 'ET', 'un nombre pair'], f: (c) => roi(c) && pair(c) },
  { d: ['une couronne', 'OU', 'un nombre plus petit que 4'], f: (c) => roi(c) || c.n < 4 }, { d: ['un nombre pair', 'ET', 'impair'], f: (c) => pair(c) && !pair(c) }];
const BANDE = [[0, 10, 'L'], [1, 10, 'R'], [2, 10, 'M'], [3, 10, 'B'], [6, 10, 'O'], [7, 10, 'E'], [9, 10, 'A'], [10, 10, 'T']];
export default { nom: 'Et, ou', reponse: 'BEMOL', dur: 1, maths: ['évènements : « et » (intersection), « ou » (réunion), évènement impossible'], mecanisme: 'compter les cartes avec ET, avec OU', monde: 'le club de cartes de monstres d’un geai bleu, un classeur grand ouvert sur fond mangue', source: '4e, chapitre 18',
  police: 'fredoka', polices: ['bagel-fat-one'], C: { encre: '#1f2350', mangue: '#ffb73d', mangue2: '#ffc65e', bleu: '#2f6fd6', bleu2: '#9ecbff', nuit: '#1f2350', creme: '#fffaf0', or: '#ffd23f', rose: '#ff5d73', corr: '#d3123f' },
  NB: { mangue: '#ffffff', mangue2: '#ffffff', bleu: '#c9c9c9', bleu2: '#ffffff', nuit: '#ffffff', creme: '#ffffff', or: '#ffffff', rose: '#dddddd' },
  consigne: 'On tire une carte au hasard. Compte celles qui réalisent chaque évènement, trouve sa probabilité, et écris sa lettre.',
  pouce: 'ET : la carte doit avoir les deux. OU : une seule des deux choses suffit.',
  verifier: () => { exige(CARTES.length === 10 && CARTES.every((c, i) => c.n === i + 1), 'dix cartes'); return EVT.map(e => surLaBande(BANDE, chance(CARTES, e.f))).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, BF = 'bagel-fat-one', { A, F, Fr, Fv, Fq, C, D, T } = crayon(K, 4);
    let s = K.fond(c('mangue')) + C(suite(9, i => K.p(`M${-200 + i * 170} -40l90 0l-560 1660l-90 0Z`, c('mangue2'), RIEN)).join(''));
    // ── L'enseigne dit la règle : ET, OU. ──
    const bulles = (x, y, ou) => { const r = 35, a = oval(x - 21, y, r), b = oval(x + 21, y, r), g = nb ? '#bdbdbd' : c('rose'); return (ou ? K.p(a, g, RIEN) + K.p(b, g, RIEN) : K.p(a, '#ffffff', RIEN) + K.p(b, '#ffffff', RIEN) + K.dans('et' + n1(x), `<path d="${a}"/>`, K.p(b, g, RIEN))) + K.p(a, 'none', K.o(4)) + K.p(b, 'none', K.o(4)); };
    s += titre(K, 66, 110, 'Et,', 94, { F: BF, a: 'start', f: c('bleu'), bord: '#ffffff', be: 14, ombre: E, dx: 5, dy: 7 }) + bulles(276, 104, false) + K.txt(352, 54, 210, 98, 'les deux<br>à la fois', { z: 42, w: 600, lh: 1.06, v: 'center' });
    s += titre(K, 66, 206, 'ou', 94, { F: BF, a: 'start', f: c('bleu'), bord: '#ffffff', be: 14, ombre: E, dx: 5, dy: 7 }) + bulles(276, 206, true) + K.txt(352, 156, 290, 98, 'l’un, l’autre<br>ou les deux', { z: 42, w: 600, lh: 1.06, v: 'center' });
    s += Fr(916, 96, 52, c('creme'), '#ffffff', 5) + K.t(916, 98, K.n, 50, { w: 700 }) + signes(K, 868, 182, 48, (p) => K.p(couronne(0, 14, 34, 26), p ? (nb ? '#555' : c('rose')) : '#ffffff', K.o(3.6)));
    s += K.consigne(66, 260, 918, 158, { z: 43, w: 500, lh: 1.2, css: 'letter-spacing:-.3px' });
    // ── Le classeur : deux rangées de cinq pochettes. ──
    const X0 = 66, Y0 = 424, W = 158, H = 166, G = 15;
    s += Fq(X0 - 14, Y0, 946, 380, c('bleu'), 22, '#d9d9d9', 5) + Fq(X0 + 4, Y0 + 12, 910, 356, nb ? '#ffffff' : '#dcecff', 10, '#ffffff', 3.4);
    s += CARTES.map((q, i) => { const x = X0 + 30 + (i % 5) * (W + G), y = Y0 + 19 + Math.floor(i / 5) * (H + 10); return K.g(x, y, carte(q)); }).join('');
    // ── La bande des probabilités. ──
    const w = 918 / 8, y1 = 814; s += Fq(66, y1, w * 8, 98, c('creme'), 14, '#ffffff', 4.6) + suite(7, i => D(`M${n1(66 + (i + 1) * w)} ${y1}v98`, 3)).join('') + BANDE.map(([a, b, l], i) => frac(K, 66 + i * w + 36, y1 + 49, a, b, 36, { w: 600 }) + K.t(66 + i * w + 84, y1 + 51, l, 50, { w: 700 })).join('');
    // ── Les cinq évènements, chacun avec sa case ; le geai à droite. ──
    const Y = (i) => 922 + i * 110; s += EVT.map((e, i) => { const y = Y(i), q = CARTES.filter(e.f).length; return Fq(66, y, 640, 100, c('creme'), 16) + pastille(K, 104, y + 50, i + 1, 27, { f: c('or'), z: 40 }) + K.txt(142, y + 4, 496, 92, `${e.d[0]} <b>${e.d[1]}</b>${i === 4 ? ' ' : i === 3 ? ' un nombre<br>' : '<br>'}${e.d[2].replace(i === 3 ? 'un nombre ' : '@', '')}`, { z: 38, w: 500, lh: 1.08, v: 'center' }) + ditFrac(K, 670, y + 49, q, 10, 36); }).join('') + casesA(K, suite(5, i => [720, Y(i)]), { cote: 100, rx: 12, z: 78, e: 4.6 });
    s += geai(912, 1462); return s + K.pied({ w: 500, z: 20 });
    /** Une carte : son numéro, son monstre, et sa couronne s'il en a une. */
    function carte(q) { let g = Fq(0, 0, W, H, c('creme'), 14, '#ffffff', 4) + C(K.p(`M12 62H${W - 12}V${H - 12}H12Z`, K.mele(q.f, '#ffffff', .72), RIEN)); g += K.t(q.n > 9 ? 33 : 26, 32, q.n, 46, { w: 700 }); const g0 = g; g = '';
      const x = 0, y = 0, B = [`M${x - 46} ${y}C${x - 52} ${y - 84} ${x - 24} ${y - 96} ${x} ${y - 96}S${x + 52} ${y - 84} ${x + 46} ${y}Z`, `M${x - 40} ${y}C${x - 66} ${y - 30} ${x - 54} ${y - 90} ${x} ${y - 90}S${x + 66} ${y - 30} ${x + 40} ${y}Z`, `M${x - 54} ${y}Q${x - 46} ${y - 94} ${x} ${y - 94}T${x + 54} ${y}q-13 -14 -27 0q-13 -14 -27 0q-13 -14 -27 0q-13 -14 -27 0Z`][q.k], h = [96, 90, 94][q.k];
      if (q.t === 'oreilles') g += F(`M${x - 38} ${y - h + 26}L${x - 48} ${y - h - 14}L${x - 12} ${y - h + 6}ZM${x + 38} ${y - h + 26}L${x + 48} ${y - h - 14}L${x + 12} ${y - h + 6}Z`, q.f);
      if (q.t === 'antennes') g += [-1, 1].map(u => D(`M${x + u * 14} ${y - h + 6}Q${x + u * 16} ${y - h - 12} ${x + u * 30} ${y - h - 14}`, 4) + Fr(x + u * 33, y - h - 13, 7, q.f, '#ffffff', 3.4)).join('');
      g += F(B, q.f, '#ffffff'); if (q.t === 'meche') g += D(`M${x - 8} ${y - h}q-6 -14 -18 -12M${x} ${y - h}q0 -18 -4 -22M${x + 8} ${y - h}q6 -14 18 -14`, 4);
      const yy = y - h * .56; g += q.y === 1 ? Fr(x, yy, 20, '#ffffff', '#ffffff', 3.4) + K.ro(x + 3, yy + 2, 9, E, RIEN) : q.y === 2 ? [-19, 19].map(u => Fr(x + u, yy, 14, '#ffffff', '#ffffff', 3.4) + K.ro(x + u + 2, yy + 2, 6.4, E, RIEN)).join('') : [[-27, 4], [0, -8], [27, 4]].map(([u, v]) => Fr(x + u, yy + v, 11, '#ffffff', '#ffffff', 3.2) + K.ro(x + u + 1, yy + v + 2, 5, E, RIEN)).join('');
      g += q.n % 3 === 0 ? D(`M${x - 16} ${y - 20}q16 -12 32 0`, 4) : q.n % 3 === 1 ? D(`M${x - 18} ${y - 24}q18 16 36 0`, 4) : F(`M${x - 16} ${y - 26}h32q-2 18 -16 18t-16 -18Z`, c('rose'), '#dddddd', 3.4);
      if (q.r) g += K.p(couronne(x, y - h + 9, 58, 42), nb ? '#cfcfcf' : c('or'), K.o(4)) + [-1, 0, 1].map(u => Fr(x + u * 17, y - h, 3.4, c('rose'), '#ffffff', 2)).join('');
      return g0 + K.g(W / 2 + 18, H - 13, g, .9); }
    /** Le geai, président du club : une huppe, un collier, un badge, et une carte de plus dans l'aile. */
    function geai(x, y) { const B = c('bleu'), V = c('bleu2'), n = nb ? '#777777' : E; let g = '';
      g += F('M34 -60C70 -30 76 40 62 92L30 88C28 40 18 0 6 -30Z', nb ? '#ffffff' : '#2459b3') + D('M40 20l28 4M42 50l24 4', 4, nb ? E : '#ffffff'); g = K.g(0, -110, g);
      g += [-26, 18].map(u => D(`M${u} -34V-6M${u - 18} 0L${u} -12L${u + 18} 0M${u} -12V2`, 7, '#5b4a3f', '#555555')).join('');
      g += F('M-66 -150C-74 -76 -40 -26 0 -26S74 -76 66 -150C62 -210 40 -250 0 -250S-62 -210 -66 -150Z', B, '#ffffff', 4.6) + F('M-42 -140C-48 -80 -26 -40 0 -40S48 -80 42 -140C36 -196 -36 -196 -42 -140Z', '#ffffff', '#ffffff', 3.4);
      g += F('M-54 -216Q0 -176 54 -216L46 -240Q0 -206 -46 -240Z', n, '#777777', 3.4);
      g += F('M-60 -290C-62 -340 -40 -366 -18 -372C-10 -398 14 -420 40 -426C34 -406 34 -392 38 -376C58 -360 64 -330 60 -290C56 -244 30 -226 0 -226S-56 -244 -60 -290Z', B, '#ffffff', 4.6) + F('M-46 -286C-46 -322 -26 -330 -4 -312C18 -330 46 -322 46 -286C46 -250 22 -236 0 -236S-46 -250 -46 -286Z', '#ffffff', '#ffffff', 3.4);
      g += [-22, 22].map(u => K.ro(u, -296, 14, '#ffffff', K.o(3.4)) + K.ro(u - 4, -294, 6.6, E, RIEN)).join('') + D('M-40 -320l26 6M40 -320l-26 6', 4.6) + F('M-18 -278Q0 -290 18 -278L-4 -246Z', nb ? '#999999' : '#4b4f77', '#999999', 3.6) + D('M-14 -272Q0 -268 12 -270', 3);
      g += Fr(26, -168, 17, c('or'), '#ffffff', 3.4) + K.p(couronne(26, -161, 18, 13), nb ? '#ffffff' : c('rose'), K.o(2.4));
      // La carte dans l'aile gauche, celle qu'il ne prêtera pas.
      g += K.g(-6, -96, Fq(-26, -40, 52, 74, c('creme'), 8, '#ffffff', 3.6) + K.p(couronne(0, 14, 34, 26), nb ? '#cfcfcf' : c('or'), K.o(3)), 1, -8) + F('M-62 -190C-90 -160 -88 -96 -30 -72C-20 -80 -22 -96 -36 -102C-52 -132 -46 -164 -38 -184Z', nb ? '#dddddd' : '#2459b3', '#dddddd') + F('M62 -190C86 -160 82 -110 58 -86C48 -110 46 -160 40 -184Z', nb ? '#dddddd' : '#2459b3', '#dddddd');
      return K.g(x, y, g, 1.07); } },
  etapes: [`Pair ET plus grand que 5, ce sont 6, 8 et 10, donc ${FR(3, 10)}, B. Pair OU plus grand que 5, ce sont 2, 4, 6, 7, 8, 9 et 10, donc ${FR(7, 10)}, E (5 + 5 compterait deux fois 6, 8 et 10). Une couronne ET un nombre pair : 4 et 10, donc ${FR(2, 10)}, M.`, `Une couronne OU plus petit que 4, ce sont 1, 2, 3, 4, 7 et 10, donc ${FR(6, 10)}, O ; la carte 3 a les deux, on ne la compte qu’une fois. Pair ET impair : aucune carte, c’est impossible, ${FR(0, 10)}, L. Le mot est BÉMOL.`] };

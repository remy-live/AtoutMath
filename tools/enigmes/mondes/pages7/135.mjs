// DISTRIBUTEUR DE THÉORÈMES — les trois théorèmes de la droite des milieux, en trois lignes, et six vitrines : une figure codée, une question. Quel théorème y répond ? On appuie sur 1, 2 ou 3, et la lettre tombe.
// Le piège : la question ne suffit pas, il faut regarder ce qui est codé. Dans la vitrine 5 on demande une longueur, et c'est pourtant le théorème 3 (un milieu, une parallèle) ; dans la 6, un angle droit s'obtient par des parallèles.
// Unicité : pour chaque vitrine, verifier() lit ce que le codage donne (milieux, parallèles) et ce qu'on cherche, et exige qu'un seul théorème parte de l'un et arrive à l'autre. Les 729 suites de lettres ont été passées au dictionnaire : aucun autre mot.
import { RIEN, aLEchelle, angle, chemin, chevrons, code, crayon, dist, droit, estMilieu, exige, mil, ombre, paralleles, pastille, seul, signes, suite, titre, traits } from '../outils-7-14.mjs';
// Une vitrine : le triangle A, B, C (dans une boîte de 270 × 170), M et N au milieu de [AB] et de [AC] ; d : ce qui est codé ; q : ce qu'on cherche ; L : les trois lettres.
const V = [
  { A: [96, 6], B: [20, 128], C: [250, 128], d: ['M', 'N'], base: 14, q: 'petite', dit: 'quelle longueur ?', L: 'KAJ' }, { A: [18, 60], B: [150, 168], C: [232, 4], d: ['M', 'N'], q: 'paralleles', dit: 'parallèles ?', L: 'GHF' },
  { A: [150, 4], B: [14, 156], C: [256, 156], d: ['M', '//'], q: 'milieu', dit: 'milieu ?', L: 'ETR' }, { A: [210, 6], B: [26, 128], C: [238, 128], d: ['M', 'N'], petite: 5, q: 'base', dit: 'quelle longueur ?', L: 'LUV' },
  { A: [96, 32], B: [6, 164], C: [196, 164], d: ['M', '//'], cote: 18, q: 'demi', dit: 'quelle longueur ?', L: 'NDM' }, { A: [40, 4], B: [40, 158], C: [252, 158], d: ['M', 'N', 'droit'], q: 'perpendiculaires', dit: 'angle droit ?', L: 'EOS' }];
// Les trois théorèmes : ce qu'il faut savoir → ce qu'on a le droit d'affirmer (et ce qui en découle tout de suite).
const TH = [{ si: ['M', 'N'], alors: ['paralleles', 'perpendiculaires'] }, { si: ['M', 'N'], alors: ['petite', 'base'] }, { si: ['M', '//'], alors: ['milieu', 'demi'] }];
const pts = ({ A, B, C }) => ({ A, B, C, M: mil(A, B), N: mil(A, C) });
const bouton = (v) => { const p = pts(v); exige(estMilieu(p.M, p.A, p.B) && estMilieu(p.N, p.A, p.C) && paralleles(p.M, p.N, p.B, p.C), 'la figure'); if (v.q === 'perpendiculaires') exige(droit(p.A, p.B, p.C) && v.d.includes('droit'), 'angle droit en B'); return TH.indexOf(seul(TH, t => t.si.every(s => v.d.includes(s)) && t.alors.includes(v.q), 'théorème')); };
export default { nom: 'Distributeur de théorèmes', reponse: 'AGRUME', dur: 2, maths: ['les trois théorèmes de la droite des milieux : choisir celui qui convient'], mecanisme: 'ce que je sais, ce que je veux', monde: 'un distributeur automatique qui vend des théorèmes, et un panda qui s’est coincé le bras dans la trappe', source: '4e, chapitre 14',
  police: 'barlow-condensed', polices: ['bowlby-one'], C: { encre: '#1a1a2b', mur: '#f6c445', rouge: '#d42a3c', rouge2: '#b01d30', vitre: '#fff8ea', creme: '#fffaf0', bleu: '#1f6fd6', sombre: '#2b2b44', gris: '#c8ccd8', vert: '#58b368', corr: '#d3123f' }, NB: { mur: '#ffffff', rouge: '#ffffff', rouge2: '#ffffff', vitre: '#ffffff', creme: '#ffffff', bleu: '#777777', sombre: '#ffffff', gris: '#dddddd', vert: '#cccccc' },
  consigne: 'Dans chaque vitrine, lis le codage et la question. Quel théorème y répond ? Appuie sur 1, 2 ou 3 et écris la lettre du bouton, vitrine par vitrine.', pouce: 'Que donne le codage : deux milieux, ou un milieu et une parallèle ? Et que veut-on ?',
  verifier: () => V.map(v => v.L[bouton(v)]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, BO = 'bowlby-one', cr = crayon(K, 4.6), { F, Fr, Fv, Fq, D, C, T: Tb, oeil } = cr, CL = nb ? '#111' : c('creme');
    let s = K.fond(c('mur')) + Fq(26, 26, 998, 1700, c('rouge'), 40, '#ffffff', 7) + C(K.r(40, 40, 22, 1600, '#ffffff', 11, `${RIEN} opacity=".18"`));
    // ── L'enseigne lumineuse. ──
    s += Fq(52, 50, 946, 118, c('sombre'), 22, '#ffffff', 5) + titre(K, 74, 88, 'Distributeur', 50, { F: BO, a: 'start', f: c('mur') }) + titre(K, 74, 138, 'de théorèmes', 50, { F: BO, a: 'start', f: c('creme') });
    s += signes(K, 640, 110, 56, (p) => F('M-15 -26H15L18 -18V20L14 28H-14L-18 20V-18Z', p ? c('mur') : c('sombre'), p ? '#111' : '#fff', 4).replace(`stroke="${E}"`, `stroke="${nb ? '#111' : c('mur')}"`) + D('M-18 -14H18M-18 16H18', 3, p ? E : c('mur'), p ? '#fff' : '#111')) + Fr(926, 109, 46, c('mur'), '#ffffff', 5) + K.t(926, 112, K.n, 50, { w: 800 });
    s += K.consigne(66, 180, 918, 152, { z: 43, w: 600, lh: 1.12, f: CL });
    // ── Les trois théorèmes, chacun avec son petit dessin. ──
    s += Fq(52, 334, 946, 186, c('creme'), 16, '#ffffff', 5) + K.t(70, 356, 'Dans un triangle :', 38, { a: 'start', w: 800 }) + [['Deux milieux, donc des droites parallèles.', 0], ['Deux milieux, donc une longueur moitié de l’autre.', 1], ['Un milieu et une parallèle, donc un autre milieu.', 2]].map(([t], i) => pastille(K, 90, 401 + i * 46, i + 1, 19, { f: c('sombre'), t: '#ffffff', z: 36, w: 800, dy: 2, e: 3 }) + K.t(124, 403 + i * 46, t, 40, { a: 'start', w: 600 })).join('');
    s += K.g(806, 358, D('M-26 -9H40M-26 11H40', 4) + chevrons(K, [-26, -9], [40, -9], 1, { h: 8, e: 4, k: .6 }) + chevrons(K, [-26, 11], [40, 11], 1, { h: 8, e: 4, k: .6 })) + K.t(858, 360, 'parallèles', 36, { a: 'start', w: 500 });
    s += V.map((v, i) => vitrine(v, 52 + (i % 3) * 319, 530 + (i > 2 ? 352 : 0), i)).join('');
    // ── La trappe : les cases ; et le client malheureux. ──
    s += Fq(52, 1246, 946, 246, c('rouge2'), 20, '#ffffff', 5) + K.g(856, 1492, panda(), .8) + Fq(62, 1314, 650, 156, c('sombre'), 14, '#ffffff', 5) + K.t(80, 1282, 'Merci de ne pas secouer.', 40, { a: 'start', w: 600, f: CL });
    s += K.cases(1342, { cote: 100, jeu: 5, x: 387, rx: 8, z: 78, dessin: (x, y, q) => K.r(x, y, q, q, '#fff', 8, K.o(4.6)) });
    return s + K.p('M52 1494H998', 'none', K.o(5)) + (nb ? '' : K.p('M31 1497H1019V1700H31Z', c('rouge'), RIEN)) + K.pied({ w: 600, z: 21, f: CL });
    /** Une vitrine : sa figure, sa question, ses trois boutons. */
    function vitrine(v, X, Y, i) { const p = pts(v), { A, B, C: G, M, N } = p, B0 = c('bleu'), has = (k) => v.d.includes(k), th = bouton(v); let f = '';
      const vif = (P, Q) => K.p(chemin([P, Q], ''), 'none', K.o(9, '', B0)); f += K.p(chemin([A, B, G]), 'none', K.o(5)) + K.p(chemin([M, N], ''), 'none', K.o(5));
      if (v.q === 'paralleles') f += vif(M, N) + vif(B, G);
      const t2 = (P, Q, n) => traits(K, P, mil(P, Q), n, { h: 12, e: 4.4 }) + traits(K, mil(P, Q), Q, n, { h: 12, e: 4.4 });
      if (has('M')) f += t2(A, B, i % 2 ? 2 : 1); if (has('N')) f += t2(A, G, i % 2 ? 1 : 2);
      if (has('//')) f += chevrons(K, M, N, 1, { h: 11, e: 4.4, k: .56 }) + chevrons(K, B, G, 1, { h: 11, e: 4.4, k: .53 });
      if (has('droit')) f += code(K, A, B, G, 24, { e: 4.4 });
      const q = (x, y) => K.t(x, y, '?', 48, { w: 800, f: nb ? '#111' : B0 }), n = (x, y, t, o) => K.t(x, y, t, 40, { w: 700, ...o }), mMN = mil(M, N), mBC = mil(B, G);
      if (v.q === 'petite') f += q(mMN[0], mMN[1] + 26) + n(mBC[0], mBC[1] + 25, v.base); if (v.q === 'base') f += q(mBC[0], mBC[1] + 27) + n(mMN[0] + 4, mMN[1] + 25, v.petite);
      if (v.q === 'milieu') f += K.ro(...N, 10, B0, K.o(4)) + q(N[0] + 34, N[1] - 6);
      if (v.q === 'demi') { const l = dist(A, G), u = [(G[1] - A[1]) / l * 52, -(G[0] - A[0]) / l * 52], a = [A[0] + u[0], A[1] + u[1]], g = [G[0] + u[0], G[1] + u[1]], w = [(G[0] - A[0]) / l, (G[1] - A[1]) / l], fl = (S, k) => `M${S[0] + k * w[0] * 12 - w[1] * 8} ${S[1] + k * w[1] * 12 + w[0] * 8}L${S[0]} ${S[1]}L${S[0] + k * w[0] * 12 + w[1] * 8} ${S[1] + k * w[1] * 12 - w[0] * 8}`, m = mil(a, g); f += D(chemin([a, g], '') + fl(a, 1) + fl(g, -1), 3.6) + n(m[0] + 14, m[1] - 12, v.cote, { a: 'start' }) + vif(A, N) + q(mil(A, N)[0] + u[0] * .5, mil(A, N)[1] + u[1] * .5 + 1); }
      if (v.q === 'perpendiculaires') f += angle(K, A, M, N, { r: 32, e: 5, f: nb ? '#111' : B0 }) + q(M[0] - 24, M[1]);
      return Fq(X, Y, 308, 340, c('sombre'), 18, '#ffffff', 5) + Fq(X + 10, Y + 10, 288, 250, c('vitre'), 12, '#ffffff', 4) + K.g(X + 19, Y + 24, f) + K.t(X + 154, Y + 230, v.dit, 40, { w: 700, f: nb ? '#111' : B0 })
        + [...v.L].map((l, j) => { const x = X + 12 + j * 97; return Fq(x, Y + 270, 90, 58, c('mur'), 10, '#ffffff', 4) + F(`M${x} ${Y + 280}q0 -10 10 -10h22v58h-22q-10 0 -10 -10Z`, c('rouge'), '#ffffff', 4) + K.t(x + 17, Y + 301, j + 1, 36, { w: 700, f: nb ? '#111' : '#ffffff' }) + K.t(x + 61, Y + 301, l, 46, { w: 700 }) + (j === th ? K.corr(K.r(x - 2, Y + 268, 94, 62, 'none', 12, K.o(8, '', nb ? '#555' : '#ffffff')) + K.r(x - 2, Y + 268, 94, 62, 'none', 12, K.o(5, '', nb ? '#555' : K.ROUGE))) : ''); }).join(''); }
    /** Le panda, assis, le bras dans la trappe jusqu'à l'épaule. */
    function panda() { const N = nb ? '#444444' : E, W = '#ffffff'; let g = '';
      g += K.p('M-120 -2C-122 -86 -70 -120 0 -120S122 -86 120 -2Z', W, K.o(5)) + F('M-116 -40C-110 -92 -60 -122 0 -122S110 -92 116 -40C90 -66 40 -76 0 -76S-90 -66 -116 -40Z', N, '#777777', 5);
      g += K.p('M-80 -84C-120 -90 -150 -74 -190 -72', 'none', K.o(46)) + K.p('M-80 -84C-120 -90 -150 -74 -190 -72', 'none', K.o(37, '', nb ? '#777777' : N)) + (nb ? '' : K.p('M-172 -92q4 18 0 36', 'none', K.o(4, '', '#66667a')));
      g += [-1, 1].map(q => Fr(q * 78, -262, 32, N, '#777777', 5)).join('') + F('M-104 -190C-104 -248 -58 -274 0 -274S104 -248 104 -190C104 -136 60 -108 0 -108S-104 -136 -104 -190Z', W, W, 5);
      g += [-1, 1].map(q => K.g(q * 44, -196, Fv(0, 0, 25, 32, N, '#777777', 4) + oeil(q * -3, -2, 13, -.8, .5), 1, q * 22)).join('') + F('M-14 -168H14Q12 -154 0 -152Q-12 -154 -14 -168Z', E, '#111', 3) + D('M0 -152V-142M-20 -130Q-10 -142 0 -134T20 -136', 4.6);
      g += D('M-66 -240Q-50 -252 -34 -244M34 -246Q52 -256 68 -240', 5) + F('M92 -236q15 22 0 34q-15 -12 0 -34Z', '#8fd0ff', '#ffffff', 3.6);
      g += K.p('M84 -86C122 -60 116 -24 78 -16', 'none', K.o(42)) + K.p('M84 -86C122 -60 116 -24 78 -16', 'none', K.o(33, '', nb ? '#777777' : N)); return g; } },
  etapes: ['Deux milieux codés : le théorème 1 donne des parallèles (G), le théorème 2 donne une longueur (la moitié de 14, A ; le double de 5, U).', 'Un milieu et une parallèle : le théorème 3 donne l’autre milieu (R), et donc la moitié de 18 (M). Pour l’angle droit (E), le théorème 1 donne deux parallèles : le côté vertical est perpendiculaire à la base, donc aussi à l’autre parallèle. Le mot est AGRUME.'] };

// AU DERNIER ÉTAGE — le chat cherche un nombre secret entre 1 et 63 en coupant toujours en deux. Partie 1 : on sait ce qu'il a dit, on retrouve tous ses essais, donc le secret. Partie 2 : on connaît le secret, on déroule et l'on compte.
// Les pièges : la condition d'arrêt n = secret ; au dernier essai, n n'est pas plus petit que le secret (il est égal), le chat dit donc « Ronron » ; échanger bas et haut ; compter l'essai de trop.
// Unicité : verifier() exécute le programme dessiné pour les 63 secrets possibles : un seul donne cette suite de cris. La somme des quatre chiffres est écrite : un « Miaou » ou un essai de trop se voit. Le dernier bloc du livre est « stop tout ».
import { RIEN, boite, boules, crayon, dessine, dit, etoile, exige, joue, lis, n1, semis, seul, signe, signes, suite, titre } from '../outils-7-20.mjs';
const PROG = lis(`mettre secret à ?
mettre bas à 0
mettre haut à 64
mettre n à 0
mettre essais à 0
répéter jusqu’à ce que n = secret
  mettre n à ((bas + haut) / 2)
  ajouter 1 à essais
  si n < secret alors
    dire « Miaou »
    mettre bas à n
  sinon
    dire « Ronron »
    mettre haut à n
dire essais
stop tout`), CRIS = ['Miaou', 'Ronron', 'Ronron', 'Miaou', 'Ronron'], CONNU = 44, SOMME = 17, LIGNES = 5;
/** Une partie entière : pour chaque essai, bas et haut avant de couper, n, le cri ; puis le nombre d'essais. */
const partie = (secret) => { const { tours, dits } = joue(PROG, { trou: secret }), T = tours.map((v, i) => ({ bas: i ? tours[i - 1].bas : 0, haut: i ? tours[i - 1].haut : 64, n: v.n, cri: dits[i] })); exige(dits.at(-1) === T.length && T.at(-1).n === secret, 'le chat trouve, et compte juste'); return T; };
const SECRET = seul(suite(63, i => i + 1), s => partie(s).map(t => t.cri).join() === CRIS.join(), 'secret'), P1 = partie(SECRET), P2 = partie(CONNU);
export default { nom: 'Au dernier étage', reponse: '3842', dur: 3, maths: ['suivre un programme avec boucle et condition', 'chercher en coupant en deux'], mecanisme: 'remonter une partie, dérouler l’autre', monde: 'le toit de la plus haute tour au lever du jour, un ordinateur géant et un chat qui a toujours raison', source: '4e, chapitre 20',
  police: 'dm-sans', polices: ['unbounded', 'overpass', 'vt323'], C: { encre: '#2a2350', haut: '#8f86d6', milieu: '#f0a3b4', bas: '#ffd9a0', soleil: '#fff0b8', tour1: '#7b6bbd', tour2: '#5d4f9f', beige: '#f1e5c6', beige2: '#d8c79d', ecran: '#1d3b33', phos: '#8df5a8', gris: '#9aa3c4', gris2: '#7079a0', rose: '#ef5f7a', or: '#f6b83c', papier: '#fffdf5', bande: '#dff0d8', corr: '#c2104f' },
  NB: { haut: '#ffffff', milieu: '#ffffff', bas: '#ffffff', soleil: '#ffffff', tour1: '#ffffff', tour2: '#e2e2e2', beige: '#ffffff', beige2: '#dcdcdc', ecran: '#ffffff', phos: '#111111', gris: '#cfcfcf', gris2: '#a8a8a8', rose: '#cccccc', or: '#ffffff', papier: '#ffffff', bande: '#f0f0f0' },
  consigne: 'Partie 1 : grâce aux cris du chat, retrouve chaque n ; le dernier est le nombre secret. Partie 2 : le secret est 44, exécute le programme. Code : le secret de la partie 1, puis le nombre d’essais et le nombre de « Miaou » de la partie 2.',
  pouce: '« Miaou » : le secret est plus grand que n, donc c’est « bas » qui bouge.',
  verifier: () => { const R = `${SECRET}${P2.length}${P2.filter(t => t.cri === 'Miaou').length}`; exige(SECRET % 2 === 0, 'le secret pair, comme écrit'); exige([...R].reduce((a, d) => a + +d, 0) === SOMME, 'la somme écrite'); exige(P1.length === LIGNES && P2.length < LIGNES, 'il reste une ligne vide'); return R; },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'unbounded', O = 'overpass', OR = c('or'), { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4);
    let s = K.fond(nb ? '#ffffff' : K.degrade('aube', [[0, '#7f79cf'], [.18, '#b495da'], [.42, '#f2a5b5'], [.66, '#ffd3a0'], [1, '#ffe9c4']]));
    // ── Le petit jour : les dernières étoiles, le soleil, les nuages, la ville tout en bas. ──
    s += C(semis(14, 0, 0, 1050, 36, 60, 8).map(([x, y, q]) => K.ro(x, y, 1.8 + q * 2, '#ffffff', `${RIEN} opacity=".8"`)).join('') + K.ro(880, 640, 250, '#fff0b8', `${RIEN} opacity=".55"`) + K.ro(880, 640, 180, '#fff6d6', `${RIEN} opacity=".75"`));
    s += C([[640, 470, .9], [1010, 560, 1.1], [980, 880, 1.2], [610, 760, .8]].map(([x, y, k]) => K.g(x, y, `<g opacity=".7">${[[-60, 0, 26], [-26, -16, 34], [16, -12, 38], [54, 2, 26]].map(([a, b, r]) => K.ro(a, b, r, '#ffffff', RIEN)).join('')}${K.r(-62, 0, 118, 27, '#ffffff', 12, RIEN)}</g>`, k)).join(''));
    const tours = (y, f, L) => L.map(([x, w, h], i) => F(`M${x} 1100V${y - h}h${w}V1100Z`, f, i % 2 ? '#ffffff' : '#ededed', nb ? 3 : 0.01) + (nb ? '' : suite(Math.floor(h / 26), r => suite(Math.floor(w / 20), q => (r * 3 + q * 5 + i) % 4 ? '' : K.r(x + 7 + q * 20, y - h + 10 + r * 26, 8, 12, '#ffe9a8', 1, RIEN)).join('')).join(''))).join('');
    s += tours(1060, c('tour1'), [[600, 60, 120], [668, 44, 190], [900, 60, 210], [968, 100, 130]]) + tours(1060, c('tour2'), [[590, 46, 60], [940, 50, 90], [1000, 70, 60]]);
    // ── L'enseigne, et l'étage. ──
    s += titre(K, 66, 82, 'Au dernier étage', 60, { F: T, w: 800, a: 'start', f: '#ffffff', bord: '#2a2350', be: 13, ombre: '#ef5f7a', dx: 5, dy: 7 });
    s += K.p('M858 88A62 62 0 0 1 982 88Z', nb ? '#ffffff' : '#fff3d0', K.o(4.4)) + suite(7, i => { const a = Math.PI * (1 + (i + .5) / 7); return D(`M${n1(920 + 47 * Math.cos(a))} ${n1(88 + 47 * Math.sin(a))}L${n1(920 + 56 * Math.cos(a))} ${n1(88 + 56 * Math.sin(a))}`, 3); }).join('') + K.p('M920 88L954 62', 'none', K.o(7, '', nb ? '#111' : c('rose'))) + K.ro(920, 88, 9, E, RIEN) + Fq(866, 86, 108, 42, '#ffffff', 8) + K.t(920, 108, K.n, 32, { F: T, w: 800 });
    s += signes(K, 734, 84, 44, (p) => F('M-12 9C-16 -2 -12 -10 -10 -15L-4 -9H4L10 -15C12 -10 16 -2 12 9C6 15 -6 15 -12 9Z', p ? c(nb ? 'gris2' : 'or') : '#ffffff', p ? '#777777' : '#ffffff', 3) + K.ro(-4.5, 0, 1.8, p && nb ? '#fff' : E, RIEN) + K.ro(4.5, 0, 1.8, p && nb ? '#fff' : E, RIEN));
    s += K.consigne(66, 132, 918, 142, { z: 32, w: 600, lh: 1.09, v: 'center' });
    // ── Le programme. ──
    s += C(K.r(62, 290, 540, 764, '#2a2350', 12, `${RIEN} opacity=".25"`)) + Fq(54, 280, 540, 764, '#ffffff', 12) + dessine(K, PROG, 64, 287, 28, { e: 3 }).svg;
    s += K.g(488, 372, K.r(-90, -22, 180, 44, nb ? '#fff' : '#ffe58a', 5, K.o(3)) + signe(K, '/', -72, 0, 32) + K.t(-2, 2, 'veut dire', 28, { F: O, w: 700 }) + K.t(74, 0, ':', 38, { F: O, w: 700 }), 1, -2);
    // ── L'avion, l'ordinateur, le chat. ──
    s += avion() + machine() + chat();
    // ── Les deux parties, sur le papier de l'imprimante. ──
    const y1 = 1098, h0 = 38, h = 42, CX = [0, 84, 160, 242, 326, 462], TT = ['essai', 'bas', 'haut', 'n', 'il dit'];
    s += C(K.r(48, y1 - 34, 966, 304, '#2a2350', 6, `${RIEN} opacity=".25"`)) + Fq(36, y1 - 44, 978, 304, c('papier'), 4) + suite(9, i => [48, 1002].map(x => K.ro(x, y1 - 28 + i * 34, 5, nb ? '#ffffff' : '#c9b9a0', K.o(2))).join('')).join('');
    [[62, P1, 1], [530, P2, 2]].forEach(([x, L, q]) => { s += K.r(x, y1, 462, h0 + LIGNES * h, '#ffffff', 0, K.o(3)) + K.r(x, y1, 462, h0, nb ? '#e4e4e4' : '#ffe0a3', 0, K.o(3)) + suite(LIGNES, i => (i % 2 ? '' : K.r(x + 1.5, y1 + h0 + i * h + 1, 459, h - 2, c('bande'), 0, RIEN)) + (i ? D(`M${x} ${y1 + h0 + i * h}h462`, 1.8) : '')).join('') + CX.slice(1, -1).map(a => D(`M${x + a} ${y1}v${h0 + LIGNES * h}`, 1.8)).join('');
      s += K.t(x + 4, y1 - 20, q === 1 ? 'Partie 1 : quel est le secret ?' : 'Partie 2 : le secret est 44.', 30, { F: O, w: 700, a: 'start' }) + TT.map((t, j) => K.t(x + (CX[j] + CX[j + 1]) / 2, y1 + h0 / 2 + 1, t, 28, { F: O, w: 700 })).join('');
      suite(LIGNES, i => { const y = y1 + h0 + (i + .5) * h, t = L[i], m = (j) => x + (CX[j] + CX[j + 1]) / 2, r = (j, v) => K.corr(K.t(m(j), y + 1, v, 30, { F: O, w: 700, f: K.ROUGE })), p = (j, v) => K.t(m(j), y + 1, v, 30, { F: O, w: 600 }); s += p(0, i + 1) + (i === 0 ? p(1, 0) + p(2, 64) : t ? r(1, t.bas) + r(2, t.haut) : '') + (t ? r(3, t.n) + (q === 1 ? p(4, t.cri) : r(4, t.cri)) : ''); }); });
    s += K.r(62 + CX[3], y1 + h0 + 4 * h, 86, h, 'none', 0, K.o(6));
    // ── Le clavier du code. ──
    s += F(boite(350, 1370, 666, 124, 14), c('beige'), '#ffffff', 5) + C(K.r(-30, 1500, 1110, 140, '#2a2350', 0, RIEN)) + (nb ? D('M-30 1500H1080', 4) : '') + Fq(52, 1370, 286, 124, c('papier'), 6) + K.txt(66, 1371, 260, 122, 'Pour vérifier : le secret est pair, la somme des quatre chiffres est ' + SOMME + '.', { z: 28, w: 600, lh: 1.03, a: 'center', v: 'center' });
    s += [[561, 'secret'], [821, 'essais'], [945, 'Miaou']].map(([x, t]) => K.t(x, 1391, t, 28, { F: O, w: 700 })).join('') + [[362, 'Partie 1'], [660, 'Partie 2']].map(([x, t]) => K.t(x, 1450, t, 28, { a: 'start', w: 600 })).join('');
    s += `<g class="cases">${[479, 565, 782, 906].map((x, i) => K.r(x, 1409, 78, 78, '#ffffff', 8, K.o(4.6)) + K.corr(K.t(x + 39, 1449, K.P.reponse[i], 58, { F: O, w: 700, f: K.ROUGE }))).join('')}</g>`;
    return s + K.pied({ z: 20, w: 500, f: nb ? '#111' : '#ffffff' });
    /** Un petit avion qui s'en va, sa banderole. */
    function avion() { return K.g(706, 344, K.g(-706, -345, D('M560 345H590M548 332H580M548 358H580', 3, nb ? '#999' : '#ffffff', '#999999') + F('M604 322Q650 310 696 322T790 322V368Q742 380 696 368T604 368L618 345Z', c('rose'), '#ffffff', 3.4) + K.decor(K.t(706, 346, 'à bientôt !', 24, { F: T, w: 700, f: nb ? '#111' : '#ffffff' })) + D('M790 334L842 343M790 356L842 347', 2.4) + K.g(52, 0, F('M790 344C796 328 850 326 872 334C888 338 892 348 880 352C850 358 800 360 790 344Z', '#ffffff', '#ffffff', 3.6) + F('M822 346L848 346L828 376L812 376Z', OR, '#dddddd', 3.4) + F('M796 336L786 314L800 314L816 332Z', OR, '#dddddd', 3.4) + F('M856 332q12 -2 16 6h-18Z', '#8fd0ea', '#dddddd', 2.6) + D('M890 326V366', 4))), .78, -9).replace('translate(706 344)', 'translate(836 330)'); }
    /** L'ordinateur : une armoire, deux bobines, un écran, une fente. */
    function machine() { const B = c('beige'), B2 = c('beige2'), x = 652, w = 322; let g = '';
      g += Fq(x - 20, 1036, w + 40, 26, c('gris2'), 4) + F(`M${x + w} 548l26 14V1038h-26Z`, B2, '#cccccc') + Fq(x, 540, w, 498, B, 12) + D(`M${x + 14} 664h${w - 28}M${x + 14} 838h${w - 28}`, 3);
      const bob = (a, b, t) => Fr(a, b, 48, B2, '#e6e6e6') + Fr(a, b, 38, c('gris2'), '#a8a8a8', 3) + Fr(a, b, 17, '#ffffff', '#ffffff', 3) + suite(3, i => { const q = t + i * 2 * Math.PI / 3; return K.ro(a + 27 * Math.cos(q), b + 27 * Math.sin(q), 7.5, '#ffffff', K.o(2.4)); }).join('') + K.ro(a, b, 5, E, RIEN);
      g += D(`M${x + 80} 652Q${x + w / 2} 640 ${x + w - 80} 652`, 4) + bob(x + 80, 603, .4) + bob(x + w - 80, 603, 1.3);
      g += Fq(x + 24, 680, w - 48, 140, B2, 16, '#dcdcdc') + Fq(x + 38, 692, w - 76, 116, c('ecran'), 14) + K.decor(K.t(x + 54, 722, 'secret = ??', 44, { F: 'vt323', a: 'start', f: c('phos') }) + K.t(x + 54, 758, 'fin du programme', 34, { F: 'vt323', a: 'start', f: c('phos') }) + K.t(x + 54, 790, 'merci d’avoir joué', 31, { F: 'vt323', a: 'start', f: c('phos') }));
      g += suite(14, i => K.ro(x + 34 + (i % 7) * 26, 864 + (i / 7 | 0) * 26, 8, nb ? (i * 5 % 3 ? '#ffffff' : '#999999') : [c('rose'), OR, '#7fd38f', '#ffffff'][(i * 7 + 3) % 4], K.o(2.6))).join('') + Fr(x + 268, 878, 30, c('rose')) + C(K.p(`M${x + 252} 868q10 -12 26 -10`, 'none', K.o(4, '', '#ffffff')));
      g += K.r(x + 34, 926, w - 68, 16, nb ? '#555' : '#4a3f2a', 6, RIEN) + F(`M${x + 62} 934H${x + w - 62}V1052q-16 10 -33 0t-33 0t-33 0t-33 0t-33 0t-33 0Z`, '#ffffff', '#ffffff', 3.4) + K.decor(K.t(x + w / 2, 980, '200<tspan dy="-10" font-size="21">e</tspan><tspan dy="10"> étage</tspan>', 32, { F: 'vt323' }) + K.t(x + w / 2, 1014, 'Bravo !', 40, { F: 'vt323' })); return g; }
    /** Le chat, couché tout en haut, très content de lui. */
    function chat() { const G = c('gris'), G2 = c('gris2'); let g = '';
      g += Tb('M676 526C640 520 628 560 640 598C650 630 636 654 616 650', 20, G) + D('M634 578l13 -3M641 604l12 -1M640 628l11 5', 4, nb ? '#777' : G2, '#777777');
      g += F('M664 544C656 484 720 452 790 456C850 460 892 484 900 544Z', G) + D('M716 474l-4 24M744 464l-3 26M772 460l-1 26', 6, nb ? '#777' : G2, '#777777');
      g += F('M782 544C784 524 812 520 828 530L846 544Z', '#ffffff') + F('M906 544C904 526 930 520 944 532L952 544Z', '#ffffff');
      g += F('M822 474L816 412L850 436Q872 428 894 436L928 412L922 474C920 516 896 532 872 532C848 532 824 516 822 474Z', G) + F('M826 426L826 448L842 438ZM918 426L918 448L902 438Z', '#ffc6cf', '#ffffff', 2.6) + D('M860 436v14M872 433v17M884 436v14', 5, nb ? '#777' : G2, '#777777') + F('M872 484C850 484 838 498 842 512C850 526 864 526 872 518C880 526 894 526 902 512C906 498 894 484 872 484Z', '#ffffff', '#ffffff', 3);
      g += D('M838 476q12 10 24 0M882 476q12 10 24 0', 5) + F('M865 490h14l-7 8Z', c('rose'), '#111111', 2) + D('M872 498v6M872 504q-9 8 -16 1M872 504q9 8 16 1', 3.4) + D('M836 500l-26 -5M838 508l-25 5M908 500l26 -5M906 508l25 5', 2.8);
      g += F('M872 540C860 526 838 524 838 538C838 554 860 552 872 540C884 552 906 554 906 538C906 524 884 526 872 540Z', c('rose'), '#dddddd', 3.4) + Fr(872, 539, 7, OR, '#ffffff', 3);
      return g; } },
  etapes: [`Partie 1 : n est la moitié de bas + haut. Il vaut 32 (Miaou, bas = 32), 48 (Ronron, haut = 48), 40 (Ronron, haut = 40), 36 (Miaou, bas = 36), puis 38. La boucle s’arrête, donc le secret est 38.`, `Partie 2 : 32 (Miaou), 48 (Ronron), 40 (Miaou), 44. À la fin n = 44 : il n’est pas plus petit, le chat dit donc « Ronron ». Cela fait 4 essais et 2 « Miaou ». Le code : 3842. Six essais suffisent pour tout secret de 1 à 63. Stop tout : bravo !`] };

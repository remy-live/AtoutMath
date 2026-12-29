// LES TIROIRS À CHAUSSETTES — une commode de quatre tiroirs, de 0 à 4 ; chaque tiroir est partagé en dix boîtes égales, une par dixième. Encadrer à l'unité donne le tiroir, au dixième la boîte, et sa lettre (« par deux dixièmes » se lisait aussi « par 0,2 »).
// Les pièges : 2,37 est dans la QUATRIÈME boîte (entre 2,3 et 2,4), pas dans la troisième ; 3,06 n'est pas 3,6 ; 1,95 finit au bout du tiroir 1, pas dans le tiroir 2.
// Unicité : verifier() cherche la seule boîte dont les deux bords, relus sur le DESSIN, encadrent le nombre. Se tromper d'une boîte à chaque fois n'écrit aucun mot (cherché au dictionnaire).
import { RIEN, crayon, doux, etoile, mil, n1, seul, suite, vers } from '../outils-6-03.mjs';
// Les lettres des dix boîtes, tiroir par tiroir ; « . » : la boîte de l'exemple.
const TIROIRS = ['SEUANCRPOT', 'SANUIO.ERL', 'ASUMIOENRT', 'LENSATIOUR'], EXEMPLE = '1,67', CHAUSSETTES = ['2,37', '0,84', '3,06', '1,95', '0,12', '3,509'];
const X0 = 75, PAS = 90, BOITES = TIROIRS.flatMap((L, t) => [...L].map((l, b) => ({ l, t, b, bas: t * 1000 + b * 100, haut: t * 1000 + (b + 1) * 100, x: X0 + b * PAS })));
const boite = (n) => seul(BOITES, b => b.bas < mil(n) && mil(n) < b.haut, n);
export default { nom: 'Les tiroirs à chaussettes', reponse: 'MOLLET', dur: 2, maths: ['encadrer un décimal à l’unité, puis au dixième'], mecanisme: 'le bon tiroir, puis la bonne boîte', monde: 'la chambre d’une mille-pattes très organisée, sa grande commode ouverte', source: '6e, chapitre 3',
  police: 'nunito', polices: ['oleo-script'], C: { encre: '#33172e', mur: '#ffe7a8', mur2: '#ffd97e', bois: '#2f9488', bois2: '#1f6f67', creme: '#fffaf0', corail: '#f2705c', sol: '#7a3b5e', nuit: '#2d3f7f', corr: '#d01f3e' },
  NB: { mur: '#ffffff', mur2: '#dddddd', bois: '#ffffff', bois2: '#dddddd', creme: '#ffffff', corail: '#ffffff', sol: '#ffffff', nuit: '#ffffff' },
  consigne: 'Encadre chaque nombre à l’unité (le tiroir), puis au dixième (la boîte). Écris la lettre de la boîte.',
  pouce: '1,67 est entre 1,6 et 1,7 : c’est la septième boîte du tiroir. Et 2,37 ?',
  verifier: () => { const e = boite(EXEMPLE); if (e.l !== '.') throw new Error('l’exemple n’est pas dans sa boîte'); return CHAUSSETTES.map(n => boite(n).l).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { F, Fr, Fv, Fq, A, Ar, T, D, O, C } = crayon(K, 4), S = 'oleo-script';
    // ── Le papier peint : des chaussettes minuscules, en semis. ──
    let s = K.fond(nb ? '#fff' : c('mur')) + C(K.r(-40, -40, 1130, 1340, K.motif('mur', 88, 88, `<path d="M14 10h14v20q14 2 14 10q0 5 -8 5h-14q-6 0 -6 -8Z" fill="#ffd06b"/><path d="M58 54h14v20q14 2 14 10q0 5 -8 5h-14q-6 0 -6 -8Z" fill="#ffd06b"/>`), 0, RIEN));
    s += Fq(-40, 1276, 1130, 400, c('sol'), 0, '#ffffff') + C(D('M-40 1300H1090', 4, '#95517a'));
    // ── Le titre, la consigne. ──
    s += K.t(68, 108, 'Les tiroirs', 98, { F: S, w: 700, a: 'start', f: nb ? '#111' : '#1f6f67' }) + K.t(68, 198, 'à chaussettes', 98, { F: S, w: 700, a: 'start', f: nb ? '#111' : '#d8452f' });
    s += K.consigne(66, 252, 785, 166, { z: 42, w: 700, lh: 1.24, css: 'text-wrap:wrap;' });
    // ── La mille-pattes : son corps court sur le haut de la page, ses six grandes pattes portent les six chaussettes. ──
    const XS = (i) => 142 + i * 153, corps = [[866, 236], [902, 286], [934, 338], [940, 398], [908, 446], [850, 462], ...suite(12, i => [789 - i * 62, 464 + (i % 2 ? -4 : 4)])].reverse();
    s += suite(6, i => XS(i)).map(x => T(`M${x} 480V560`, 18, '#d8523f', '#ddd') + [-52, -27, 27, 52].filter(d => x + d < 930).map(d => T(`M${x + d} 484q${d * .12} 18 ${d * .1} 26`, 9, '#d8523f', '#ddd')).join('')).join('');
    s += D('M92 460Q62 452 58 424', 6) + corps.map(([x, y], i) => Fr(x, y, i < 2 ? 32 + i * 5 : 42, i % 2 ? '#f2705c' : '#f58c70') + C(K.p(`M${n1(x - 24)} ${n1(y - 18)}Q${n1(x - 8)} ${n1(y - 32)} ${n1(x + 12)} ${n1(y - 28)}`, 'none', K.o(5, '', '#ffc3ab')))).join('');
    s += tete(K, 862, 158);
    // ── Les chaussettes, chacune à sa patte ; le nombre est cousu sur le revers. ──
    s += CHAUSSETTES.map((n, i) => K.g(XS(i), 540, chaussette(K, i, 'c' + i) + K.r(-62, -8, 124, 54, '#ffffff', 10, K.o(4)) + K.t(0, 21, n, 42, { w: 800 }))).join('');
    // ── La commode : son plateau, ses quatre tiroirs tirés, leurs dix boîtes. ──
    const Y = (t) => 690 + t * 143;
    s += F('M182 1262H254L240 1322H196ZM796 1262H868L854 1322H810Z', c('bois2')) + Fq(48, 672, 954, 596, c('bois'), 8) + Fq(34, 658, 982, 24, c('bois2'), 8);
    s += TIROIRS.map((L, t) => { const y = Y(t);
      let g = K.r(X0 - 6, y - 2, 912, 88, nb ? '#fff' : '#ffe9c2', 5, K.o(4)) + [...L].map((l, b) => { const x = X0 + b * PAS; return K.r(x + 5, y + 4, 80, 74, b % 2 && !nb ? '#fff6e2' : '#ffffff', 6, RIEN) + (l === '.' ? '' : K.t(x + 45, y + 43, l, 50, { w: 800 })); }).join('');
      g += D(suite(9, b => `M${X0 + (b + 1) * PAS} ${y + 1}V${y + 82}`).join(''), 4);
      // La façade, avec les repères : l'entier du début, le milieu, l'entier de la fin.
      g += Fq(X0 - 16, y + 80, 932, 59, nb ? '#fff' : t % 2 ? '#38a598' : '#43b3a4', 6) + D(suite(11, b => `M${X0 + b * PAS} ${y + 82}v${b % 5 ? 8 : 12}`).join(''), 4);
      g += K.t(X0 + 8, y + 113, t, 39, { w: 800, a: 'start' }) + K.t(X0 + 450, y + 115, `${t},5`, 37, { w: 800 }) + K.t(X0 + 892, y + 113, t + 1, 39, { w: 800, a: 'end' });
      return g + [300, 750].filter(x => t !== 1 || x < 500).map(x => Fr(x, y + 112, 13, '#ffd34d')).join(''); }).join('');
    // L'exemple : une chaussette déjà rangée, son étiquette pend sur la façade.
    const e = boite(EXEMPLE), ye = Y(e.t); s += K.g(e.x + 45, ye + 16, chaussette(K, 6, 'ex'), .6) + K.r(e.x - 6, ye + 76, 102, 48, '#ffffff', 8, K.o(4)) + K.t(e.x + 45, ye + 102, EXEMPLE, 40, { w: 800 }) + K.t(e.x + 104, ye + 112, 'exemple', 36, { w: 800, a: 'start' });
    s += K.corr(CHAUSSETTES.map((n, i) => { const b = boite(n), y = Y(b.t); return K.r(b.x + 3, y + 4, 84, 80, 'none', 8, K.o(9, '', nb ? '#555' : K.ROUGE)); }).join(''));
    // ── Les cases, comme des boîtes de rangement. ──
    s += C(K.r(-40, 1500, 1130, 120, '#5b2745', 0, RIEN));
    s += K.cases(1378, { cote: 104, jeu: 49, x: 524.5, z: 80, dessin: (x, y, k, i) => K.r(x - 8, y - 8, k + 16, k + 16, nb ? '#fff' : c('corail'), 10, K.o(4)) + K.r(x, y, k, k, '#fff', 6, K.o(4)) + K.g(x + k / 2, y - 60, chaussette(K, i, 'm' + i), .44) });
    return s + K.pied({ z: 20, w: 700, f: nb ? '#111' : '#fff3dc' }); },
  etapes: ['2 < 2,37 < 3, donc tiroir de 2 à 3 ; 2,3 < 2,37 < 2,4, donc quatrième boîte, M. 0,84 est entre 0,8 et 0,9, donc O.', '3,06 est entre 3 et 3,1 : première boîte, L. 1,95 est entre 1,9 et 2 : dernière boîte du tiroir de 1 à 2, L.', '0,12 est entre 0,1 et 0,2, donc E. 3,509 est entre 3,5 et 3,6, donc T.', 'Une chaussette bien rangée tient chaud au MOLLET.'] };
/** Une chaussette pendue par son revers, le pied vers la droite ; (0, 0) : le milieu du revers. n : son motif. */
function chaussette(K, n, nom) { const nb = K.nb, { F, D } = crayon(K, 4), f = ['#2d3f7f', '#ffbf3c', '#e2483a', '#3f9d6b', '#8a5bb0', '#f08a3c', '#e2483a'][n], g = ['#ffffff', '#e2483a', '#ffffff', '#ffe7a8', '#ffd34d', '#2d3f7f', '#ffffff'][n];
  const d = 'M-42 0H42V44C44 58 72 58 78 76C82 96 66 104 48 104H0C-26 104 -42 92 -42 70Z', m = [K.p('M-60 58H90M-60 80H90', 'none', K.o(10, '', nb ? '#bbb' : g)), K.suite(6, i => K.ro(-26 + i * 21, 62 + (i % 2) * 22, 7, nb ? '#bbb' : g, RIEN)).join(''), K.p('M-60 66L-40 52L-20 66L0 52L20 66L40 52L60 66L80 52M-60 88L-40 74L-20 88L0 74L20 88L40 74L60 88L80 74', 'none', K.o(6, '', nb ? '#bbb' : g)), K.p('M-20 40V110M4 40V110M28 40V110M52 40V110', 'none', K.o(8, '', nb ? '#bbb' : g)), K.suite(4, i => K.p(etoile(-22 + i * 27, 66 + (i % 2) * 20, 10), nb ? '#bbb' : g, RIEN)).join(''), K.p('M-60 40L20 120M-30 40L50 120M0 40L80 120M30 40L110 120', 'none', K.o(7, '', nb ? '#bbb' : g)), K.p('M-60 60H90M-60 84H90', 'none', K.o(9, '', nb ? '#bbb' : g))][n];
  return K.p(d, nb ? '#fff' : f, RIEN) + K.dans(nom, `<path d="${d}"/>`, m) + K.p(d, 'none', K.o(4)) + F('M-46 -10H46V14H-46Z', g === '#ffffff' ? '#fff' : g); }
/** La tête de la mille-pattes : un chignon, des lunettes, un crayon sur l'oreille, et le numéro de la page sur sa fiche. */
function tete(K, x, y) { const nb = K.nb, E = K.encre, { F, Fr, Fv, T, D, Ar } = crayon(K, 4);
  let s = D('M-30 -66C-44 -92 -70 -98 -84 -86M26 -68C36 -94 62 -104 78 -92', 6) + Fr(-86, -84, 9, '#ffd34d') + Fr(80, -90, 9, '#ffd34d');
  s += Fr(0, -78, 30, '#7a3b5e', '#999') + D('M-14 -86q14 -14 28 0M-16 -74q16 -12 32 0', 3, '#b06a92', '#111') + Fr(0, 0, 80, '#f58c70') + F('M-76 -22C-70 -66 -34 -82 0 -80C34 -82 70 -66 76 -22C52 -50 22 -52 0 -40C-22 -52 -52 -50 -76 -22Z', '#7a3b5e', '#999');
  if (!nb) s += Ar(-52, 24, 14, '#f0533f', '#fff', 'opacity=".5"') + Ar(52, 24, 14, '#f0533f', '#fff', 'opacity=".5"');
  s += [-1, 1].map(g => K.ro(g * 30, -4, 25, '#ffffff', K.o(5)) + K.ro(g * 30 - 6, 2, 11, E, RIEN) + K.ro(g * 30 - 2, -3, 4, '#fff', RIEN)).join('') + D('M-6 -8Q0 -14 6 -8M-55 -8L-76 -16M55 -8L76 -16', 5) + F('M-26 34Q0 44 26 34Q18 60 0 60Q-18 60 -26 34Z', '#7c1d2c', '#777');
  // La fiche, tenue devant elle.
  s += T('M-52 74C-86 90 -116 74 -130 34', 12, '#d8523f', '#ddd') + K.g(-152, -34, K.r(-52, -58, 104, 122, '#ffffff', 8, K.o(4)) + F('M-24 -70H24V-46H-24Z', '#ffd34d', '#ddd', 3.6) + K.t(0, -8, K.n, 58, { w: 800 }) + K.points(-30, 40, { pas: 30, r: 9.5 }), 1, -7) + Fr(-128, 28, 11, '#d8523f', '#ddd');
  return K.g(x, y, s) ; }

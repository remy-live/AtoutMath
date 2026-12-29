// LE BAL DES TOUPIES — six toupies vues de dessus : la toupie est un disque, son bord un cercle, son bouton est au centre. Sur chacune, trois traits et leurs lettres ; un seul porte le nom écrit dessous (un rayon, un diamètre, une corde).
// Les pièges : la corde qui frôle le centre (2, 5), le trait qui part du centre et s'arrête avant le bord (1, 6), la corde aussi longue qu'un rayon (4), le trait qui n'atteint pas le bord ou le dépasse (3, 5).
// Les dix-huit lettres sont choisies pour que VRILLE soit le seul mot parmi les 729 suites possibles, et qu'aucune ne contienne un gros mot, même au milieu : le premier mot de cette page finissait mal, et l'épreuve du dépôt l'a refusé.
// Unicité : verifier() relit les bouts DESSINÉS de chaque trait (au centre, sur le cercle, ailleurs), en déduit son nom et exige un seul trait de ce nom par toupie ; un diamètre étant aussi une corde, il n'y en a jamais là où l'on cherche une corde.
import { RIEN, crayon, dist, jeton, n1, seul, signes, suite, vers } from '../outils-6-14.mjs';
const R = 141, X = [219, 525, 831], Y = [618, 1032];
// Un trait : sa lettre, ses deux bouts [distance au centre en fraction du rayon, direction], et où poser la lettre (0 : au premier bout, 1 : au second).
const TOUPIES = [
  { nom: 'rayon', t: [['V', [0, 0], [1, -52], .56], ['M', [1, 100], [1, 212], .5], ['C', [0, 0], [.7, 22], .62]] },
  { nom: 'diamètre', t: [['R', [1, -112], [1, 68], .13], ['S', [1, 200], [1, 350], .8], ['L', [0, 0], [1, 116], .62]] },
  { nom: 'corde', t: [['A', [0, 0], [1, -30], .56], ['I', [1, 82], [1, 190], .5], ['N', [1, -100], [.62, 176], .4]] },
  { nom: 'rayon', t: [['C', [1, -132], [1, 14], .8], ['T', [1, -80], [1, -20], .5], ['L', [0, 0], [1, 168], .57]] },
  { nom: 'diamètre', t: [['A', [1, -32], [1, 179], .8], ['L', [1, -68], [1, 112], .79], ['T', [.42, 24], [1.25, 50], .4]] },
  { nom: 'corde', t: [['N', [0, 0], [.74, -76], .64], ['E', [1, 160], [1, 24], .5], ['S', [0, 0], [1, 210], .62]] }];
const bout = ([k, a], O) => vers(O, a, k * R);
const nomme = ([, p, q], O = [0, 0]) => { const P = bout(p, O), Q = bout(q, O), sur = (M) => Math.abs(dist(M, O) - R) < .2, cent = (M) => dist(M, O) < .2; for (const M of [P, Q]) if (!sur(M) && !cent(M) && Math.abs(dist(M, O) - R) < 25) throw new Error('un bout trop près du bord'); if (sur(P) && sur(Q)) { const m = dist([(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], O); if (m > .2 && m < 34) throw new Error('une corde touche le bouton : ' + n1(m)); return m < .2 ? 'diamètre' : 'corde'; } return (cent(P) && sur(Q)) || (cent(Q) && sur(P)) ? 'rayon' : ''; };
export default { nom: 'Le bal des toupies', reponse: 'VRILLE', dur: 1, maths: ['cercle : rayon, diamètre, corde'], mecanisme: 'trois traits, un nom', monde: 'un carrelage bleu, six toupies vues de dessus et un hamster jongleur', source: '6e, chapitre 14',
  police: 'quicksand', polices: ['yeseva-one'], C: { encre: '#14254a', bleu: '#1f57a8', bleu2: '#17427f', turq: '#35b3b5', tomate: '#dc4a31', creme: '#fff8ea', camel: '#e0a24e', poil: '#f0b26c', corr: '#d9301a' },
  NB: { bleu: '#ffffff', bleu2: '#ffffff', turq: '#ffffff', tomate: '#cfcfcf', creme: '#ffffff', camel: '#d6d6d6', poil: '#ffffff' },
  consigne: 'Voici six toupies vues de dessus : le bouton est au centre. Quel trait porte le nom écrit dessous ? Écris sa lettre.', pouce: 'Suis le trait d’un bout à l’autre : touche-t-il le bord ? Passe-t-il par le centre ?',
  verifier: () => TOUPIES.map(j => { const noms = j.t.map(t => nomme(t)); if (j.nom === 'corde' && noms.includes('diamètre')) throw new Error('un diamètre est aussi une corde'); return seul(j.t, t => nomme(t) === j.nom, j.nom)[0]; }).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, P = crayon(K, 3.8), T = 'yeseva-one', cr = nb ? '#111' : '#fff8ea';
    // Le sol de faïence : une étoile à huit branches par carreau.
    const et = (r, k) => 'M' + suite(16, i => vers([60, 60], i * 22.5, i % 2 ? r * k : r).map(n1).join(' ')).join('L') + 'Z';
    let s = K.fond(c('bleu')) + K.fond(K.motif('faience', 120, 120, nb ? `<path d="${et(52, .74)}" fill="none" stroke="#dcdcdc" stroke-width="2.4"/><path d="M0 -18L18 0L0 18L-18 0ZM120 -18L138 0L120 18L102 0ZM0 102L18 120L0 138L-18 120ZM120 102L138 120L120 138L102 120Z" fill="none" stroke="#dcdcdc" stroke-width="2.4"/>` : `<path d="M0 0H120V120H0Z" fill="#1f57a8"/><path d="${et(53, .74)}" fill="#1a4b94"/><path d="${et(30, .5)}" fill="#2a68bd"/><path d="M0 -20L20 0L0 20L-20 0ZM120 -20L140 0L120 20L100 0ZM0 100L20 120L0 140L-20 120ZM120 100L140 120L120 140L100 120Z" fill="#2b8fb0" opacity=".55"/><path d="M0 0H120V120H0Z" fill="none" stroke="#174380" stroke-width="2"/>`));
    // Le haut : une grande arcade blanche, le titre, la consigne, un hamster et sa toupie.
    s += (nb ? '' : K.p('M-40 -40H1090V438Q525 486 -40 438Z', '#0f2f62', `${RIEN} opacity=".45"`)) + K.p('M-40 -40H1090V426Q525 474 -40 426Z', c('creme'), K.o(5, '', nb ? '#111' : '#35b3b5')) ;
    s += K.t(66, 98, 'Le bal', 88, { F: T, a: 'start', f: nb ? '#111' : c('tomate') }) + K.t(66, 184, 'des toupies', 88, { F: T, a: 'start', f: nb ? '#111' : c('tomate') });
    s += K.consigne(66, 230, 634, 194, { z: 42, w: 700, lh: 1.14, a: 'left', v: 'center', ls: -1 });
    s += K.g(888, 414, hamster(K, P)) + K.g(400, 92, K.ro(0, 0, 42, c('turq'), K.o(4)) + K.t(0, 1, K.n, 38, { w: 700 })) ;
    // Les six toupies vues de dessus.
    s += TOUPIES.map((j, i) => { const O = [X[i % 3], Y[i / 3 | 0]]; let r = (nb ? '' : K.ro(O[0] + 7, O[1] + 12, R + 3, '#0d2a58', `${RIEN} opacity=".5"`)) + K.ro(...O, R, '#ffffff', RIEN);
      r += K.p(suite(18, k => { const A = vers(O, k * 20, 34), B = vers(O, k * 20 + 13, R * .6), D = vers(O, k * 20 + 40, R - 5); return `M${A.map(n1).join(' ')}Q${B.map(n1).join(' ')} ${D.map(n1).join(' ')}`; }).join(''), 'none', K.o(2.4, '', nb ? '#e3e3e3' : '#ecdfc8')) + K.ro(...O, R, 'none', K.o(6)) + (nb ? '' : K.ro(...O, R + 7, 'none', K.o(4, 'opacity=".9"', '#35b3b5')));
      r += K.ro(...O, 21, c('camel'), K.o(3.4)) + (nb ? '' : K.ro(...O, 13, 'none', K.o(2, '', '#e2b57d')));
      const bon = seul(j.t, t => nomme(t) === j.nom), seg = (t, e, f) => K.p(`M${bout(t[1], O).map(n1).join(' ')}L${bout(t[2], O).map(n1).join(' ')}`, 'none', K.o(e, '', f));
      r += K.corr(seg(bon, 22, nb ? '#bbb' : '#ffc2b3')) + j.t.map(t => seg(t, 7, E) + [t[1], t[2]].map(b => K.ro(...bout(b, O), 8, E, RIEN)).join('')).join('') + K.ro(...O, 8, E, RIEN);
      r += j.t.map(t => { const A = bout(t[1], O), B = bout(t[2], O), p = [A[0] + (B[0] - A[0]) * t[3], A[1] + (B[1] - A[1]) * t[3]]; return jeton(K, ...p, t[0], 25, { z: 40, e: 3.6 }) + (t === bon ? K.entoure(...p, 30, 7) : ''); }).join('');
      return r + K.r(O[0] - 147, O[1] + 164, 294, 62, c('creme'), 31, K.o(4)) + K.ro(O[0] - 116, O[1] + 195, 24, nb ? '#111' : c('tomate'), K.o(3)) + K.t(O[0] - 116, O[1] + 196, i + 1, 37, { w: 700, f: '#ffffff' }) + K.t(O[0] + 20, O[1] + 194, j.nom, 42, { w: 700 }); }).join('');
    s += signes(K, 482, 96, 46, p => K.p('M0 -17V-8', 'none', K.o(5)) + K.p('M-18 -8Q0 -14 18 -8Q12 6 0 18Q-12 6 -18 -8Z', p ? nb ? '#111' : c('camel') : '#ffffff', K.o(3.6)));
    s += (nb ? '' : K.r(-40, 1496, 1130, 120, '#0f2f62', 0, RIEN));
    return s + K.cases(1368, { cote: 104, jeu: 40, z: 78, dessin: (x, y, k, i) => K.r(x - 8, y - 8, k + 16, k + 16, c('turq'), 16, K.o(3.6)) + K.r(x, y, k, k, '#ffffff', 10, K.o(4.4)) + K.ro(x + k / 2, y - 24, 25, nb ? '#111' : c('tomate'), K.o(3)) + K.t(x + k / 2, y - 23, i + 1, 37, { w: 700, f: '#ffffff' }) }) + K.pied({ z: 20, w: 600, f: cr }); },
  etapes: ['Un rayon va du centre au bord. Une corde va d’un point du cercle à un autre. Un diamètre est une corde qui passe par le centre.', '1 : V ; C s’arrête trop tôt. 2 : R ; S passe près du centre, pas dessus. 3 : I. 4 : L ; T est aussi long qu’un rayon, mais ne part pas du centre. 5 : L ; T sort de la toupie. 6 : E.', 'À force de tourner, tout le carrelage part en VRILLE.'] };
/** Un hamster assis, une toupie en équilibre sur la patte levée ; (0, 0) sous lui. */
function hamster(K, P) { const nb = K.nb, E = K.encre, po = '#f0b26c', fo = '#d98c40', cr = '#fff8ea', ro = '#f3a3a0', g = '#e6e6e6';
  let s = nb ? '' : K.ov(0, 0, 92, 9, '#e9dcc3', RIEN);
  s += P.T('M48 -92C74 -84 84 -66 62 -54', 25, po, g) + P.T('M-54 -96C-88 -104 -114 -130 -120 -160', 25, po, g);
  s += P.F('M0 -142C58 -142 84 -96 82 -50C80 -12 50 0 0 0C-50 0 -80 -12 -82 -50C-84 -96 -58 -142 0 -142Z', po, g, 4.2) + P.F('M0 -112C36 -112 52 -82 50 -48C48 -16 30 -6 0 -6C-30 -6 -48 -16 -50 -48C-52 -82 -36 -112 0 -112Z', cr, '#ffffff', 3);
  s += [-1, 1].map(k => P.Fv(k * 40, -4, 26, 13, ro, '#ffffff', 3.6)).join('') + P.Fr(56, -55, 13, ro, '#ffffff', 3.4);
  s += [-1, 1].map(k => P.Fr(k * 50, -226, 24, fo, g, 4) + P.Fr(k * 50, -224, 12, ro, '#ffffff', 2.6)).join('');
  s += P.F('M0 -246C52 -246 80 -214 80 -176C80 -136 48 -112 0 -112C-48 -112 -80 -136 -80 -176C-80 -214 -52 -246 0 -246Z', po, g, 4.2) + P.F('M0 -198C16 -222 40 -198 58 -186C80 -166 62 -122 22 -120Q0 -116 -22 -120C-62 -122 -80 -166 -58 -186C-40 -198 -16 -222 0 -198Z', cr, '#ffffff', 3);
  s += [-1, 1].map(k => K.ro(k * 32, -190, 12, '#ffffff', K.o(3)) + K.ro(k * 32 - 4, -193, 7.5, E, RIEN) + K.ro(k * 32 - 1.5, -196, 2.4, '#ffffff', RIEN)).join('') + (nb ? '' : [-54, 54].map(x => K.ro(x, -162, 11, ro, RIEN + ' opacity=".7"')).join(''));
  s += P.F('M-8 -176H8Q8 -166 0 -164Q-8 -166 -8 -176Z', '#d5605c', '#777777', 3) + K.p('M0 -164V-157M-15 -159Q-7 -148 0 -157Q7 -148 15 -159', 'none', K.o(3.6)) + K.p('M-7 -150H7V-139H-7ZM0 -150V-139', '#ffffff', K.o(2.6));
  // La patte levée, et la toupie qui tourne dessus.
  s += P.Fr(-121, -168, 14, ro, '#ffffff', 3.4) + K.g(-121, -181, K.p('M0 -112V-88', 'none', K.o(11)) + P.Fr(0, -114, 9, '#dc4a31', '#ffffff', 3.4) + P.F('M-62 -78Q-60 -92 0 -92Q60 -92 62 -78Q54 -44 0 0Q-54 -44 -62 -78Z', '#35b3b5', '#ffffff', 4.2) + P.F('M-58 -64Q0 -48 58 -64Q52 -50 41 -37Q0 -26 -41 -37Q-52 -50 -58 -64Z', '#fff8ea', '#e6e6e6', 3.4) + K.p('M-62 -78Q0 -62 62 -78', 'none', K.o(3.4)), .92, -8);
  return s + K.p('M-210 -262C-220 -244 -216 -226 -204 -214M-60 -300C-48 -292 -42 -282 -42 -270', 'none', K.o(4.6, '', nb ? '#999' : '#dc4a31')); }

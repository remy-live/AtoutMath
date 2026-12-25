// LES ÉTOILES JUMELLES — seize expressions : dix vont par deux (développer, factoriser, identités remarquables), six restent seules.
//
// Les six solitaires sont les erreurs que l'on fait en développant : le double produit oublié, le second terme non multiplié.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, suite, hasard, rouge } = K;
const E16 = [['S', '(x + 3)²'], ['E', 'x² + 16'], ['O', '6x − 15'], ['N', 'x² + 9'], ['T', 'x(x + 5)'], ['A', 'x² − 16'], ['L', '6x − 5'], ['R', '(2x + 1)²'], ['E', 'x² + 5'], ['I', '3(2x − 5)'], ['M', 'x² + 6x + 9'], ['V', '4x² + 1'], ['P', 'x² + 5x'], ['U', '(x + 4)(x − 4)'], ['E', '(x − 4)²'], ['C', '4x² + 4x + 1']];
const COL = [1, 0, 2], X = i => [190, 525, 860][COL[i % 3]], Y = i => 186 + i * 69.4;
const val = (s, x) => eval(s.replaceAll('−', '-').replaceAll('²', '**2').replace(/(\d|x|\))(?=\()/g, '$1*').replace(/(\d)x/g, '$1*x').replace(/x/g, `(${x})`));
const pareil = (a, b) => [-3, -1, 0, 2, 5, 7].every(x => val(a, x) === val(b, x));
export default { n: 8, cle: 'p08', nom: 'Les étoiles jumelles', reponse: 'ENLEVE', teinte: '#3b4aa8', dur: 4, niveau: '3', geste: 'relier', materiel: 'un crayon et un brouillon',
  maths: ['développer', 'factoriser', 'identités remarquables'],
  phrase: 'Dix étoiles vont par deux : la même expression, écrite autrement. Relie-les. Les six qui restent seules, de haut en bas, font le mot.',
  verifier() { const n = E16.map(([, s], i) => E16.filter(([, u], j) => i !== j && pareil(s, u)).length); if (n.some(k => k > 1) || n.filter(k => k === 1).length !== 10) throw Error('des étoiles mal assorties'); return E16.filter((e, i) => !n[i]).map(e => e[0]).join(''); },
  dessin() { const B = K.billet(this, { z: 25 }), P = K.planche(this, { cote: 84, gap: 20 }), r = hasard(16); let T = '';
    // la nuit au clair de lune : bleue en haut, déjà pâle à l'horizon
    let F = D.DEFS + K.cielD(1485, [[0, '#262c78'], [.35, '#3d4aa6'], [.68, '#7680cf'], [.86, '#c2b6e6'], [.94, '#f6d3d8'], [1, '#fde6d2']]) + D.voie('M-60 1010C180 820 330 700 520 560S880 260 1120 60', 210, { o: .4, n: .6, s: .35, c1: '#8f9cf0' }) + D.semis(190, 0, 130, 1050, 1120, 14);
    F += D.chaine(1400, 200, 6, '#8f93cc', 23, { neige: .5, cn: '#f4f0ff', cno: '#b7b6e4', m: 1, w: 2.2 }) + D.foret(-20, 1070, 1440, 130, 20, '#4a5590', 6, { neige: .7, cn: '#e9ecff' }) + (() => { const [E, v] = K.lin([[0, '#eef1ff'], [1, '#c6cdf2']]); return E + p('M-10 1420Q200 1392 420 1412T820 1404T1060 1420V1500H-10Z', v, ''); })();
    F += p('M780 1400Q860 1330 960 1326T1060 1344V1500H780Z', '#eef1ff', '') + D.coupole(966, 1286, 64, { phi: -30, a: -110, neige: 1, h: .8, m: '#e9e2ee', c: '#cfd6f0' }) + D.sapin(60, 1450, 150, '#4a5a90', 4, { neige: 1, cn: '#eef1ff' });
    // les seize étoiles : la lettre dans l'étoile d'or, l'expression sur sa plaque claire
    const W = (s) => K.large(s, 35, 800) + 46, pos = E16.map((e, i) => { const w = W(e[1]), L = 58 + w; return { x: X(i) - L / 2 + 34, y: Y(i), w }; });
    T += rouge(E16.map(([, s], i) => E16.map(([, u], j) => { if (j <= i || !pareil(s, u)) return ''; const a = pos[i], b = pos[j]; return li(a.x + 36 + a.w / 2, a.y, b.x + 36 + b.w / 2, b.y, '#ff6a5a', 6); }).join('')).join(''));
    E16.forEach(([L, s], i) => { const { x, y, w } = pos[i], [E, v] = K.rdl([[0, '#fffbe0'], [.6, '#ffdc72'], [1, '#e9a52c']], .42, .36, .7); F += K.halo(x, y, 62, '#fff0b8', .75); const q = rr(x + 8, y - 28, w + 30, 56, 15, '#fdfcff', '#8f9ad8', 2), st = p(K.etoile(x, y + 1, 39, 23), v, '#a8701a', 2); F += K.f('ombreP', q) + E + K.f('ombreP', st);
      // sur la solution, les traits des paires passent sous les plaques : on les repeint donc par-dessus, avant d'écrire
      T += rouge(rr(x + 8, y - 28, w + 30, 56, 15, '#fdfcff', '#8f9ad8', 2) + E.replace(/id="[^"]+"/, `id="or${i}"`) + p(K.etoile(x, y + 1, 39, 23), `url(#or${i})`, '#a8701a', 2)) + t(x, y + 2, L, 27, K.ENC, 800) + t(x + 38 + w / 2 - 6, y + 1, s, 35, K.ENC, 800) + (E16.some(([, u], j) => j !== i && pareil(s, u)) ? '' : rouge(ro(x, y, 45, 'none', K.ROUGE, 6))); });
    return { fond: F + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Cinq paires, six étoiles seules : le compte y est.', 'Les étoiles seules sont des erreurs connues : (x + 3)² n\'est pas x² + 9.'],
  solution: '(x + 3)² = x² + 6x + 9 ; 3(2x − 5) = 6x − 15 ; x(x + 5) = x² + 5x ; (x + 4)(x − 4) = x² − 16 ; (2x + 1)² = 4x² + 4x + 1. Restent, de haut en bas : E, N, L, E, V, E.',
  pouces: ['Développe d\'abord toutes les expressions qui ont des parenthèses.', '(x + 3)² veut dire (x + 3)(x + 3) : il y a quatre produits à faire.', 'Barre les jumelles au fur et à mesure. Il doit en rester six.'] };

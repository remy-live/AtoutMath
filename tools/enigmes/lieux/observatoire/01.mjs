// LA COMÈTE — la courbe d'une fonction, sur la feuille de l'astronome, au matin : quatre images à lire, la lettre est sur l'axe.
//
// Deux nombres ont la même image (S) : c'est voulu. Le sens de lecture est tout l'enjeu, et l'erreur classique (partir de l'axe
// vertical) tombe sur d'autres lettres.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, p, suite, hasard, rouge, n1 } = K;
// l'unité vaut 79 ; l'origine est en (OX, OY)
const U = 79, OX = 525, OY = 705, X = x => OX + x * U, Y = y => OY - y * U;
// les points par où passe la courbe, avec leur pente ; les quatre que l'on demande sont sur les nœuds du quadrillage. À zéro elle
// descend doucement, pour passer entre deux lettres de l'axe sans en toucher aucune
const PTS = [[-5, -3, 4.4], [-4, 1, 3.6], [-2, 5, 0], [0, 1.5, -.42], [1.55, -.5, -2.8], [2.7, -3.3, 0], [4, 1, 3.5], [5, 3, .9]];
const AXE = { 6: 'O', 5: 'U', 4: 'N', 3: 'I', 2: 'L', 1: 'S', 0: 'R', '-1': 'M', '-2': 'T', '-3': 'E', '-4': 'A', '-5': 'D' };
const Q = [-4, -2, 5, 4], S = v => String(v).replace('-', '−');
export default { n: 1, cle: 'p01', nom: 'La comète', reponse: 'SUIS', teinte: '#c0562a', dur: 2, niveau: '3', geste: 'lire', materiel: 'une règle',
  maths: ['image par une fonction', 'lecture graphique'],
  phrase: 'La comète suit la courbe de la fonction f. Lis l\'image de chaque nombre : sa lettre est écrite sur l\'axe vertical.',
  verifier() { return Q.map(x => { const q = PTS.filter(a => a[0] === x); if (q.length !== 1) throw Error('image douteuse'); return AXE[q[0][1]]; }).join(''); },
  dessin() { const B = K.billet(this), P = K.planche(this, { hm: 58, cote: 82, gap: 26, marque: (i, x, y) => ({ fond: D.plaque(x, y, 100, 50, { e: 4, vis: false, r: 10 }), trait: t(x, y, `f(${S(Q[i])})`, 29, this.teinte, 800) }) }), r = hasard(7); let T = '';
    // le bureau, au matin : le bois, la lumière de la fenêtre qui tombe de gauche
    let F = D.DEFS; for (let i = 0; i < 9; i++) F += K.bois(-10, i * 168 - 10, 1070, 167, { c: K.mele('#c08a55', '#d19c66', r()), clous: false, ombre: 'ombreP', nu: true }); F += K.texture(K.TOUT, 'bois', .55) + D.jour([[-60, -40], [420, -40], [1100, 900], [1100, 1500], [600, 1500]], .5) + D.jour([[620, -40], [760, -40], [1100, 330], [1100, 560]], .4);
    // la feuille au millimètre
    const x0 = X(-6), y0 = Y(6.75), w = 12 * U, h = 13.1 * U; F += K.f('flou14', rr(x0 + 10, y0 + 22, w, h, 6, '#4a2a10', '', 0, 'opacity=".34"')) + D.millimetre(x0, y0, w, h, U, { c: '#8bb6d8', ox: OX, oy: OY });
    F += [[x0 + 22, y0 + 22], [x0 + w - 22, y0 + 22], [x0 + 22, y0 + h - 22], [x0 + w - 22, y0 + h - 22]].map(([a, b], i) => D.punaise(a, b, ['#c0392b', '#2f6fb0', '#2f8f5a', '#d08a1e'][i])).join('');
    // les étoiles au crayon, puis la comète : elle vient d'arriver au bout de la courbe
    F += suite(26, () => { const x = X(-5.7) + r() * 11.4 * U, y = Y(5.8) + r() * 11 * U; return PTS.some(a => Math.hypot(X(a[0]) - x, Y(a[1]) - y) < 74) || Math.abs(x - OX) < 74 || Math.abs(y - OY) < 60 ? '' : p(K.etoile(x, y, 5 + r() * 6, 2.2, 4), '#9fb6d6', '', 0, 'opacity=".8"'); }).join('');
    const d = 'M' + X(PTS[0][0]) + ' ' + Y(PTS[0][1]) + PTS.slice(1).map(([c, e, n], i) => { const [a, b, m] = PTS[i], k = (c - a) / 3; return `C${[X(a + k), Y(b + m * k), X(c - k), Y(e - n * k), X(c), Y(e)].map(n1).join(' ')}`; }).join(''), fin = [X(5), Y(3)];
    F += D.comete(fin[0], fin[1], 210, 142, 1.05, { c: '#ffd08a', c2: '#ffb35e', c3: '#ffb35e' });
    // les axes, la courbe, les lettres : chaque lettre est posée sur l'axe, à sa hauteur exacte
    const RL = 21, bouts = [6.6, ...suite(12, k => 6 - k).flatMap(v => [v + RL / U, v - RL / U]), -5.9]; T += li(X(-5.8), OY, OX - RL, OY, K.ENC, 4) + li(OX + RL, OY, X(5.85), OY, K.ENC, 4) + p(`M${X(5.85) - 16} ${OY - 11}L${n1(X(5.87))} ${OY}L${X(5.85) - 16} ${OY + 11}`, 'none', K.ENC, 4) + p(`M${OX - 11} ${n1(Y(6.6) + 16)}L${OX} ${n1(Y(6.62))}L${OX + 11} ${n1(Y(6.6) + 16)}`, 'none', K.ENC, 4);
    for (let i = 0; i < bouts.length; i += 2) T += li(OX, Y(bouts[i]), OX, Y(bouts[i + 1]), K.ENC, 4);
    T += rouge(Q.map(x => { const y = PTS.find(a => a[0] === x)[1], s = Math.sign(x); return p(`M${X(x)} ${OY}V${Y(y)}H${OX + s * 30}`, 'none', K.ROUGE, 4.5, 'stroke-dasharray="4 10"') + ro(X(x), Y(y), 7, K.ROUGE); }).join(''));
    T += p(d, 'none', '#ffffff', 11, 'opacity=".85"') + p(d, 'none', '#d9622b', 6) + ro(...fin, 12, '#fff6d8', '#d9622b', 5);
    for (let v = -5; v <= 5; v++) if (v) T += li(X(v), OY - 9, X(v), OY + 9, K.ENC, 3.6) + t(X(v), OY + 31, S(v), 28, K.ENC, 800);
    for (const [v, L] of Object.entries(AXE)) { const y = Y(+v), G = K.galet(OX, y, L, RL, '#fff3d6', { z: 25 }); F += G.fond; T += G.trait; }
    T += t(X(-5) - 26, Y(-2.7), 'f', 44, '#d9622b', 800) + rouge([...new Set(Q)].map(x => ro(OX, Y(PTS.find(a => a[0] === x)[1]), 28, 'none', K.ROUGE, 5)).join(''));
    // les choses du bureau, autour
    F += D.longueVue(150, 1400, .92, -14) + D.encrier(955, 1366, 1.05) + D.plume(948, 1310, 190, -62) + D.compas(300, 1000, 190, 34, 24) + K.ico('hot-beverage', 74, 1282, 84) + K.ico('croissant', 168, 1262, 70, { a: -10 });
    return { fond: F + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Les nombres se lisent sur l\'axe horizontal, les images sur l\'axe vertical.', 'Deux nombres, −4 et 4, ont la même image : la lettre S sert deux fois.'],
  solution: 'f(−4) = 1, donc S. f(−2) = 5, donc U. f(5) = 3, donc I. f(4) = 1, donc S.',
  pouces: ['Pour f(−4), pose ton doigt sur −4, sur l\'axe horizontal.', 'Monte ou descends tout droit jusqu\'à la courbe.', 'De la courbe, va tout droit jusqu\'à l\'axe vertical : tu arrives sur la lettre.'] };

// LES BOULIERS — la place d'un chiffre dit sa valeur : 305, 350 et 35 ont les mêmes perles, pas sur les mêmes tiges.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, p, rr, ro, ov, g, f, suite, hasard, rouge, n1 } = K, { ombre } = D;
const J = ['teddy-bear', 'duck', 'locomotive', 'nesting-dolls', 'sailboat', 'elephant', 'robot'];
const B7 = [[3, 0, 5], [3, 5, 0], [0, 3, 5], [1, 7, 2], [2, 4, 0], [2, 0, 4], [5, 3, 0]], PL = [[156, 452], [402, 452], [648, 452], [894, 452], [156, 762], [402, 762], [648, 762]];
const BO = [[53, 'A'], [240, 'B'], [271, 'R'], [350, 'U'], [24, 'E'], [172, 'I'], [503, 'L'], [204, 'O'], [35, 'H'], [402, 'S'], [530, 'U'], [127, 'T'], [305, 'D'], [420, 'N']], LB = 126, HB = 148, pb = i => [66 + LB / 2 + (i % 7) * 132, i < 7 ? 1002 : 1214];
const val = ([c, d, u]) => 100 * c + 10 * d + u;
export default { n: 3, cle: 'p03', nom: 'Les bouliers', reponse: 'DU HIBOU', teinte: '#a3681c', dur: 2, niveau: 'CM2', geste: 'lire', materiel: 'rien, ou un brouillon',
  maths: ['numération de position', 'le rôle du zéro'],
  phrase: 'Lis le nombre de chaque boulier, puis trouve la boîte qui porte ce nombre : elle donne la lettre du jouet.',
  verifier() { const m = B7.map(b => { const l = BO.filter(([v]) => v === val(b)); if (l.length !== 1) throw Error('boîte ' + val(b)); return l[0][1]; }).join(''); return m.slice(0, 2) + ' ' + m.slice(2); },
  dessin() { const B = K.billet(this), P = K.planche(this, { hm: 62, cote: 78, marque: (i, x, y) => ({ fond: f('ombreP', ro(x, y, 31, '#fff8e2', '#a5834a', 2)) + K.ico(J[i], x, y, 46, { ombre: false }) }) }), r = hasard(8); let T = '';
    // un coin sans fenêtre : les planches du fond, à la lueur de la lampe
    let F = D.planches(0, 0, 1050, 1485, { n: 13, v: true, c: '#5b3a22', gr: 7, clous: false }) + K.halo(886, 640, 620, '#ffb84f', .62) + K.halo(886, 640, 320, '#ffe2a0', .5);
    const planche = (y) => f('flou7', rr(10, y + 14, 1030, 40, 0, '#120903', '', 0, 'opacity=".6"')) + K.bois(18, y, 1014, 26, { c: '#7d4f2e', clous: false }) + li(24, y + 3, 1026, y + 3, '#f0c890', 2, 'opacity=".55"'), cons = (x, y) => p(`M${x - 9} ${y + 24}h18v44q-9 14 -18 0Z`, '#5f3a20', D.NOIR, 2);
    for (const y of [452, 762, 1002, 1214]) F += [120, 525, 930].map(x => cons(x, y)).join('') + planche(y);
    // les bouliers, chacun avec son jouet dessus
    B7.forEach((b, i) => { const [x, y] = PL[i], h = 196; F += D.boulier(x, y, 184, h, b, { c: ['#8a4a26', '#5f6b3a', '#7a3a3a', '#3f5f73'][i % 4] }) + K.ico(J[i], x, y - h - 40, 74); T += [100, 10, 1].map((v, k) => t(x + (k - 1) * 184 * .29, y - 20, v, 20, '#fff3d6', 800)).join('') + rouge(rr(x - 46, y - 130, 92, 44, 9, '#fffdf4', K.ROUGE, 2.5) + t(x, y - 108, val(b), 29, K.ROUGE, 800)); });
    F += D.lampe(886, 762, 236, { R: 170, o: .85 }) + D.livres(968, 762, 56, 96, 5) + K.ico('mouse', 786, 742, 46, { m: 1 });
    // les boîtes : un couvercle, une étiquette, la lettre dans un rond
    const C = ['#7f9a8a', '#c98a5a', '#8a6f9c', '#b5665a', '#6b8cab', '#c4a24c', '#8f9a5a'];
    BO.forEach(([v, l], i) => { const [x, y] = pb(i), c = C[(i * 3 + (i > 6 ? 2 : 0)) % 7], X = x - LB / 2 + 4, w = LB - 8, [A, u] = K.lin([[0, K.clair(c, .28)], [.5, c], [1, ombre(c, .42)]], 0, 0, 1, .5), [E, q] = K.lin([[0, K.clair(c, .4)], [1, ombre(c, .18)]]);
      F += D.portee(x, y, 66, 8, .55) + f('ombreP', A + E + rr(X, y - HB + 14, w, HB - 14, 4, u, ombre(c, .65), 2) + suite(3, k => li(X + 10 + k * (w - 20) / 2, y - 6, X + 10 + k * (w - 20) / 2, y - HB + 40, ombre(c, .35), 1.2, 'opacity=".35"')).join('') + rr(X - 5, y - HB, w + 10, 28, 5, q, ombre(c, .65), 2)) + f('ombreP', rr(x - 44, y - HB + 36, 88, 42, 5, '#fff8e2', '#7a5226', 2)) + f('ombreP', ro(x, y - 34, 24, '#fff8e2', '#7a5226', 2.4));
      T += t(x, y - HB + 57, v, 30, K.ENC, 800) + t(x, y - 34, l, 28, K.ENC, 800) + (B7.some(b => val(b) === v) ? rouge(ro(x, y - 34, 29, 'none', K.ROUGE, 5)) : ''); });
    F += D.toile(1050, 128, 150, 92, 178, { gr: 4, o: .5 }) + D.toile(18, 478, 90, 2, 88, { gr: 6, o: .4, n: 4, m: 5 }) + D.araignee(990, 128, 330, 30) + D.vignette(.42, .72, .42) + D.poussiere(70, 640, 180, 1040, 760, 4);
    return { fond: D.brun(F + B.fond + P.fond), trait: T + B.trait + P.trait }; },
  voir: ['Sous les tiges : 100, 10 et 1. Une perle ne vaut pas la même chose partout.', 'Une tige vide compte : c\'est le zéro de 305.', 'Les boîtes 35, 53, 305, 350, 503 et 530 ont les mêmes chiffres : tout dépend de leur place.'],
  solution: B7.map((b, i) => `${['Ours', 'Canard', 'Train', 'Poupée', 'Bateau', 'Éléphant', 'Robot'][i]} : ${val(b)}, ${BO.find(q => q[0] === val(b))[1]}`).join('. ') + '.',
  pouces: ['Regarde sous les tiges du boulier de l\'ours : à gauche, chaque perle vaut 100.', 'Trois perles qui valent 100, aucune qui vaut 10, cinq qui valent 1.', 'Quand la tige du milieu est vide, écris un 0 au milieu : 305, et pas 35.'] };

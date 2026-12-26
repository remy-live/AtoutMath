// LES HUBLOTS — tous les O sont des hublots, et derrière chacun un œil regarde vers la droite : il montre la lettre d'après. Le piège : prendre l'initiale, la lettre d'avant, ou toujours la troisième (les O sont
// à six rangs différents). verifier() refuse un mot à deux O, un O final, et des O trop alignés.
import { boiteSardines, peint } from '../outils2-M.mjs';
const MOTS = ['BROSSE', 'TOAST', 'ORDINATEUR', 'SODA', 'BAIGNOIRE', 'CITRON', 'CANOE'], EX = ['LOUP', 'BALLON'];
const apres = (m) => { const T = [...m].flatMap((c, i) => c === 'O' ? [i + 1] : []); if (T.length !== 1 || T[0] >= m.length) throw new Error(m + ' : un O, et une lettre derrière lui'); return T[0]; };
export default { nom: 'Les hublots', reponse: 'SARDINE', dur: 2, maths: ['observation', 'vocabulaire'], mecanisme: 'la lettre d’après', h: 590, source: 'nouveau',
  intro: 'Sur la coque de ce vieux sous-marin, tous les O sont des hublots. Et derrière chaque hublot, un œil curieux…', pouce: 'Que regarde l’œil, dans le mot LOUP ? Et dans le mot BALLON ?',
  verifier: () => { const R = MOTS.map(m => m[apres(m)]).join(''); if (new Set(MOTS.map(apres)).size < 4) throw new Error('les hublots sont trop alignés'); return R; }, marque: (K, i) => K.g(0, -1, K.ro(0, 0, 16, '#fff', K.o(2.6)) + K.t(0, 1, i + 1, 22, { w: 800 })),
  image: boiteSardines,
  decor: (K) => { const o = K.o(4), b = '#fff', R = K.c('rouge'); // un périscope qui sort de l'eau, et l'œil qui regarde de côté
    return K.ro(4, -126, 100, K.c('paille'), 'stroke="none"') + K.p('M-26 -18V-146C-26 -190 0 -204 34 -204H58V-128H42C28 -128 26 -122 26 -110V-18Z', b, o) + K.r(52, -214, 26, 96, R, 9, o) + K.r(-34, -84, 68, 18, R, 6, o) + K.p('M-26 -110H26M-26 -48H26', 'none', K.o(2.6)) + K.hach([[8, -106], [24, -106], [24, -88], [8, -88]], 3, 1.6) + K.p('M78 -200C98 -200 104 -184 104 -166C104 -148 98 -132 78 -132Z', b, o) + K.ro(90, -166, 9, K.encre, '')
      + K.p('M-150 -22q15 -16 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0H156V5H-154Z', b, 'stroke="none"') + K.p('M-150 -22q15 -16 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0', 'none', o) + K.p('M-120 -6q12 -10 24 0t24 0M30 -8q12 -10 24 0t24 0', 'none', K.o(2.8))
      + K.g(-104, -34, K.p('M-30 0H30L20 16H-20Z', b, o) + K.p('M-2 0V-40L22 -6Z', K.c('jaune'), o), 1, -5); },
  dessin: (K) => { const X0 = 304, Y = 351, AX = 276, BY = 208, PAS = 52, y0 = Y - 3 * PAS - 2, bord = (y) => AX * Math.sqrt(1 - ((y - Y) / BY) ** 2), o = K.o(3.6); let s = '';
    // Les deux exemples, côte à côte.
    s += K.exemple(60, 2, 520, 74, EX.map((m, i) => { const x = i ? 336 : 92, q = peint(K, x, 37, m, 37), j = apres(m), X = q.X[j], bx = i ? 480 : 206; return K.r(X - 16, 18, 32, 38, K.c('jaune'), 6, K.o(2)) + q.s + K.fleche(x + q.W / 2 + 12, 37, bx - 26, 37, 3.4, 11) + K.r(bx - 18, 18, 36, 38, '#fff', 6, K.o(3)) + K.t(bx, 38, m[j], 30, { w: 800 }); }).join('') + K.p('M242 14V60', 'none', K.o(2, 'stroke-dasharray="1 7"')));
    // Le sous-marin : l'hélice, le périscope, le kiosque, les pieds ; puis la coque, ronde comme une baleine.
    s += K.p('M598 351C600 292 636 292 634 326C633 342 618 349 606 351C618 353 633 360 634 376C636 410 600 410 598 351Z', K.c('rouge'), o) + K.p('M566 318L602 336V366L566 384Z', '#fff', o)
      + K.p('M190 536L168 584M418 536L440 584M140 586H202M406 586H468', 'none', K.o(6)) + K.p('M226 180V124Q226 112 238 112H370Q382 112 382 124V180Z', K.c('rouge'), o) + K.p('M322 112V98Q322 86 334 86H372V104H342V112Z', '#fff', o) + K.p('M244 130H364', 'none', K.o(2.6)) + K.ov(X0, Y, AX, BY, '#fff', K.o(4.4));
    s += K.suite(6, i => { const y = y0 + PAS * (i + .5), b = bord(y); return K.p(`M${X0 - b + 3} ${y}H${X0 + b - 3}`, 'none', K.o(1.5, 'stroke-dasharray="1 9"')); }).join('') + K.p([516, 527, 538, 549, 560, 570].map(x => { const m = BY * Math.sqrt(1 - ((x - X0) / AX) ** 2) - 9; return `M${x} ${K.n1(Y - m)}V${K.n1(Y + m)}`; }).join(''), 'none', K.o(1.5));
    MOTS.forEach((m, i) => { const y = y0 + i * PAS, q = peint(K, X0 + 8, y, m, 47), j = apres(m), b = bord(y); s += K.corr(K.r(q.X[j] - 21, y - 22, 42, 44, K.surligne, 7, 'stroke="none"')) + peint(K, X0 + 8, y, m, 47, { f: (k) => K.sol && k === j ? K.ROUGE : null }).s + K.g(X0 - b, y, K.ro(0, 0, 17, '#fff', K.o(3)) + K.t(0, 1, i + 1, 24, { w: 800 })); });
    // Des bulles, rien d'autre : un poisson serait un indice.
    return s + [[60, 190, 9], [42, 162, 6], [62, 136, 4], [566, 176, 8], [588, 150, 5], [40, 530, 7], [580, 520, 9], [600, 492, 5]].map(([x, y, r]) => K.ro(x, y, r, '#fff', K.o(2.4))).join(''); },
  etapes: ['Derrière chaque hublot, l’œil regarde vers la droite : il voit la lettre qui suit le O. Dans LOUP, c’est U ; dans BALLON, c’est N.', `Sur la coque, de haut en bas : ${MOTS.map(m => `${m[apres(m)]} dans ${m === 'CANOE' ? 'CANOË' : m}`).join(', ')}.`] };

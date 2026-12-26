// LA PIÈCE PERDUE — le puzzle. Il faut les tenons ET le dessin. Les pièges : deux pièces ont la bonne forme et un dessin qui ne se raccorde pas, deux ont le bon dessin et un tenon à l'envers.
import { n1, suite } from '../kit.mjs';
const U = 80, NC = 8, NL = 4;
// Le bord entre deux cases : +1, le tenon va vers la droite (ou vers le bas) ; −1, vers la gauche (ou vers le haut).
const VERT = ['+-+--+-', '-+-+-++', '+--+-+-', '-++-+-+'], HOR = ['+-+-+--+', '-+--+-+-', '+-+-+-+-'], s = (c) => (c === '+' ? 1 : -1);
/** Les quatre bords d'une case, vus d'elle : 1 un tenon, −1 un creux, 0 le bord du puzzle. Haut, droite, bas, gauche. */
const bords = (c, l) => [l ? -s(HOR[l - 1][c]) : 0, c < NC - 1 ? s(VERT[l][c]) : 0, l < NL - 1 ? s(HOR[l][c]) : 0, c ? -s(VERT[l][c - 1]) : 0];
const TROUS = [[1, 1], [2, 3], [3, 2], [5, 0], [6, 2], [7, 1]];
// Une pièce : sa lettre, la case d'où vient son dessin, le bord qu'on a retourné (0 à 3), le décalage du dessin [dx, dy, miroir].
const PIECES = [['T', 3], ['L', 0, null, [0, 27, 0]], ['S', 2], ['E', 4, 1], ['R', 5], ['N', 2, null, [0, 0, 1]], ['I', 3, 2], ['C', 0], ['A', 1], ['O', 4]];
const forme = ([, t, flip]) => bords(...TROUS[t]).map((b, i) => (i === flip ? -b : b)), dessinJuste = ([, , , d]) => !d || !d.some(Boolean);
const vaBien = (P, t) => P[1] === t && dessinJuste(P) && forme(P).every((b, i) => b === bords(...TROUS[t])[i]);
/** Le contour d'une pièce dont la case est en (0, 0)-(U, U). */
const tenon = (b) => (b ? [[.37, 0, .42, -.05, .385, -.11], [.32, -.2, .42, -.26, .5, -.26], [.58, -.26, .68, -.2, .615, -.11], [.58, -.05, .63, 0, 1, 0]].map(q => q.map((v, i) => (i % 2 ? v * b : v))) : [[.3, 0, .7, 0, 1, 0]]);
const contour = (B, x = 0, y = 0) => { const T = [(a, b) => [a, b], (a, b) => [1 - b, a], (a, b) => [1 - a, 1 - b], (a, b) => [b, 1 - a]]; return `M${n1(x)} ${n1(y)}` + B.map((b, i) => tenon(b).map(q => 'C' + [0, 2, 4].map(j => T[i](q[j], q[j + 1]).map((v, k) => n1(v * U + (k ? y : x))).join(' ')).join(' ')).join('')).join('') + 'Z'; };

/** Le port, dans 640 × 320. */
const port = (K) => { const o = K.o(3), f = K.o(2), R = K.c('rouge'), J = K.c('jaune'), mouette = (x, y, k = 1) => K.p(`M${x - 13 * k} ${y - 5 * k}q${7 * k} ${-5 * k} ${13 * k} ${5 * k}q${6 * k} ${-10 * k} ${13 * k} ${-5 * k}`, 'none', f), vague = (x, y, n = 2) => K.p(`M${x} ${y}` + 'q8 -9 16 0q8 9 16 0'.repeat(n), 'none', f);
  const nuage = (x, y, k) => K.g(x, y, K.p('M-46 0C-64 0 -64 -24 -44 -24C-42 -46 -14 -48 -6 -34C6 -46 32 -42 32 -22C54 -24 56 0 38 0Z', '#fff', K.o(3 / k)), k);
  let q = K.r(0, 0, 640, 320, '#fff', 0, 'stroke="none"');
  q += K.p('M150 236C196 176 236 178 272 206C312 150 372 150 420 200C446 182 470 190 500 236Z', K.c('paille'), o) + K.p('M236 196q14 14 8 30M344 176q16 18 10 40M392 188q10 10 8 24', 'none', f); // les collines
  q += K.ro(214, 58, 27, J, o) + suite(10, i => { const a = i * Math.PI / 5 + .2; return K.li(214 + 36 * Math.cos(a), 58 + 36 * Math.sin(a), 214 + 47 * Math.cos(a), 58 + 47 * Math.sin(a), 2.6); }).join('');
  q += nuage(330, 40, .8) + nuage(560, 54, 1) + nuage(40, 44, .72) + mouette(290, 92) + mouette(268, 116, .8) + mouette(504, 116, .9) + mouette(34, 96, .9);
  q += K.r(0, 236, 640, 84, '#fff', 0, 'stroke="none"') + K.li(0, 236, 640, 236, 3) + [[20, 304, 2], [96, 270, 1], [262, 306, 3], [300, 286, 1], [410, 262, 2], [520, 300, 2], [596, 268, 1], [420, 308, 1], [150, 258, 1]].map(v => vague(...v)).join('');
  // la falaise, la maison du gardien et le phare
  q += K.p('M0 176L30 170L58 178L96 172L148 178L176 200L170 222L192 242L160 250L120 244L76 254L30 246L0 252Z', '#fff', o) + K.p('M20 190l14 26M44 196l8 34M150 194l10 26M172 224l-20 10M66 214l16 20', 'none', f) + K.r(18, 128, 48, 48, '#fff', 0, o) + K.poly([[10, 130], [42, 102], [74, 130]], R, o) + K.r(26, 142, 14, 14, J, 0, f) + K.p('M48 176v-24h12v24', '#fff', f);
  const Y = [68, 95, 122, 149, 176], X = (y) => 17 + (y - 60) * .085; Y.slice(0, 4).forEach((y, i) => { const a = X(y), b = X(y + 27); q += K.poly([[120 - a, y], [120 + a, y], [120 + b, y + 27], [120 - b, y + 27]], i % 2 ? '#fff' : R, o) + (i % 2 ? K.hach([[120 + a * .35, y], [120 + a, y], [120 + b, y + 27], [120 + b * .35, y + 27]], 4, 1.4) : ''); });
  q += K.r(114, 101, 12, 15, J, 6, f) + K.p('M112 176v-17a8 8 0 0 1 16 0v17Z', K.encre, f) + K.r(98, 60, 44, 9, '#fff', 2, o) + K.r(107, 38, 26, 22, J, 0, o) + K.li(120, 38, 120, 60, 2) + K.p('M102 38Q120 12 138 38Z', R, o) + K.li(120, 24, 120, 14, 3) + K.p('M146 42l34 -10M146 50h36', 'none', K.o(2.2, 'stroke-dasharray="3 7"'));
  // la bouée
  q += K.p('M186 298L196 262H214L224 298Z', '#fff', o) + K.p('M190 284L193 273H217L220 284Z', R, f) + K.r(199, 250, 12, 12, J, 2, f) + K.p('M176 296Q205 306 234 296L228 310H182Z', '#fff', o) + K.li(205, 250, 205, 243, 2.4);
  // le voilier
  q += K.p('M326 56C356 104 390 168 398 224H326Z', '#fff', o) + K.p('M326 176H384M326 126H363', 'none', f) + K.p('M341 150a10 10 0 1 0 .1 0', R, f) + K.p('M312 74C286 128 262 180 246 224H312Z', '#fff', o) + K.p('M291 118L312 118M281 140L312 140L312 118L291 118Z', J, f) + K.p('M268 172H312M256 199H312', 'none', f) + K.li(319, 246, 319, 44, 5) + K.p('M319 46l24 8l-24 8Z', R, f) + K.p('M238 240H404C398 262 384 274 368 276H280C260 272 246 258 238 240Z', '#fff', o) + K.p('M243 250H400L394 260H250Z', R, f) + K.hach([[340, 262], [392, 262], [372, 275], [340, 275]], 6, 1.4) + [276, 296].map(x => K.ro(x, 267, 3.4, J, K.o(1.8))).join('');
  // la montgolfière
  q += K.p('M414 78L428 116M466 78L452 116M440 88V116', 'none', f) + K.r(426, 116, 28, 21, J, 4, o) + K.p('M427 125h26', 'none', f) + K.p('M440 8C474 8 490 32 486 54C482 74 464 86 454 94H426C416 86 398 74 394 54C390 32 406 8 440 8Z', '#fff', o) + K.p('M440 8C458 16 466 36 462 58C460 74 454 86 450 94H430C426 86 420 74 418 58C414 36 422 16 440 8Z', R, K.o(2.6)) + K.p('M394 48Q440 66 486 48', 'none', K.o(2.6)) + K.ro(440, 36, 9, J, f);
  // le quai et les maisons
  q += K.r(466, 226, 174, 34, '#fff', 0, o) + K.p('M466 243H640M500 226v17M540 226v17M580 226v17M620 226v17M484 243v17M520 243v17M560 243v17M600 243v17', 'none', f) + K.r(474, 158, 58, 68, '#fff', 0, o) + K.poly([[466, 160], [503, 126], [540, 160]], R, o) + K.p('M496 226v-28a9 9 0 0 1 18 0v28Z', J, f) + K.r(480, 168, 14, 16, '#fff', 0, f) + K.r(514, 168, 14, 16, '#fff', 0, f) + K.p('M487 168v16M521 168v16', 'none', K.o(1.6));
  q += K.r(536, 138, 48, 88, '#fff', 0, o) + K.p('M530 140L542 112H578L590 140Z', '#fff', o) + K.hach([[548, 116], [574, 116], [582, 138], [538, 138]], 7, 1.4) + [152, 184].map(y => K.r(543, y, 14, 18, J, 0, f) + K.r(564, y, 14, 18, J, 0, f)).join('') + K.p('M548 226v-14h24v14', '#fff', f);
  q += K.r(588, 122, 60, 104, '#fff', 0, o) + K.r(618, 74, 13, 30, '#fff', 0, o) + K.p('M580 124L616 84L656 124Z', R, o) + K.p('M624 66c-8 -8 6 -12 0 -20M632 58c-6 -6 4 -8 0 -14', 'none', f) + K.ro(616, 108, 7, '#fff', f) + K.r(598, 138, 16, 22, J, 0, f) + K.r(622, 138, 16, 22, J, 0, f) + K.p('M592 172h50v10q-6 6 -12 0q-6 6 -12 0q-6 6 -13 0q-7 6 -13 0Z', R, f) + K.p('M600 226v-34h36v34M618 192v34', 'none', f);
  return q; };

export default { nom: 'La pièce perdue', reponse: 'CASTOR', dur: 1, maths: ['formes', 'observer'], mecanisme: 'la pièce de puzzle', h: 588, source: 'nouveau',
  intro: 'Le port est presque fini ! Il y manque six pièces, mais il en reste dix au fond de la boîte.', pouce: 'Une bonne pièce a la forme du trou, et ses traits continuent ceux du puzzle.',
  verifier: () => TROUS.map((_, t) => { const V = PIECES.filter(P => vaBien(P, t)); if (V.length !== 1) throw new Error(`trou ${t + 1} : ${V.length} pièces`); return V[0][0]; }).join(''),
  image: (K) => K.ico('beaver', 0, 0, 100), marque: (K, i) => K.mq(i + 1),
  decor: (K) => { const B = [1, 1, 1, -1], k = 1.28; return K.ro(6, -132, 108, K.c('paille'), 'stroke="none"') + K.p('M-26 -62C-30 -44 -46 -34 -50 -14M26 -62C34 -48 34 -30 48 -20', 'none', K.o(6)) + K.p('M-50 -14l-24 6q-4 8 6 8h26ZM48 -20l14 14q4 8 -6 6l-22 -6Z', K.encre, K.o(3)) + K.li(34, -226, 118, -166, 5) + K.p('M92 -178C70 -160 74 -126 104 -122C136 -120 142 -152 122 -170Z', '#fff', K.o(3.6)) + K.p('M96 -180l28 14M100 -150q14 8 26 2', 'none', K.o(2.6)) + K.ro(96, -138, 4, K.c('jaune'), K.o(2)) + K.ro(114, -134, 4, K.c('jaune'), K.o(2))
    + K.g(-U * k / 2, -168, K.p(contour(B), K.c('rouge'), K.o(3.4)) + K.hach([[62, 52], [78, 58], [78, 78], [62, 78]], 4, 1.2), k) + K.ro(-4, -132, 10, '#fff', K.o(3)) + K.ro(26, -132, 10, '#fff', K.o(3)) + K.ro(0, -131, 3.8, K.encre, '') + K.ro(30, -131, 3.8, K.encre, '') + K.p('M0 -102q13 12 26 0', 'none', K.o(3.6)) + K.p('M50 -98C76 -104 72 -170 62 -198', 'none', K.o(5)) + [[-118, -96], [-128, -70], [-112, -46]].map(([x, y]) => K.li(x, y, x - 22, y, 3)).join('') + K.ro(60, -204, 7, '#fff', K.o(3.4)); },
  dessin: (K) => { const id = 'fil2' + (K.nb ? 'n' : 'c'), pale = K.nb ? '#bbb' : '#b9c1da', clip = (n, d) => `<clipPath id="${id}-${n}"><path d="${d}"/></clipPath>`; let defs = `<clipPath id="${id}-cadre"><path d="M0 0H640V320H0Z"/></clipPath><g id="${id}" clip-path="url(#${id}-cadre)">${port(K)}</g>`, q = '';
    // les découpes du puzzle, toutes légères : on voit que c'en est un
    let traits = ''; for (let l = 0; l < NL; l++) for (let c = 0; c < NC; c++) { const T = contour(bords(c, l).map((b, i) => (i === 1 || i === 2 ? b : 0)), c * U, l * U).split('C'); const n1b = 1, droite = bords(c, l)[1] ? T.slice(1 + n1b, 1 + n1b + 4) : null, bas = bords(c, l)[2] ? T.slice(1 + n1b + (bords(c, l)[1] ? 4 : 1), 1 + n1b + (bords(c, l)[1] ? 4 : 1) + 4) : null; if (droite) traits += `M${(c + 1) * U} ${l * U}C` + droite.join('C'); if (bas) traits += `M${(c + 1) * U} ${(l + 1) * U}C` + bas.join('C'); }
    q += `<use href="#${id}"/>` + K.p(traits, 'none', `stroke="${pale}" stroke-width="1.6" stroke-linejoin="round"`) + K.r(0, 0, 640, 320, 'none', 6, K.o(4));
    TROUS.forEach(([c, l], i) => { q += K.p(contour(bords(c, l), c * U, l * U), K.nb ? '#fff' : K.c('gris'), K.o(3.4)) + (K.sol ? K.t((c + .5) * U, (l + .5) * U + 1, PIECES.find(P => vaBien(P, i))[0], 44, { w: 800, f: K.ROUGE }) : K.gros((c + .5) * U, (l + .5) * U + 1, i + 1, 40)); });
    PIECES.forEach((P, i) => { const x = 64 + (i % 5) * 128 - U / 2 - 4, y = 357 + Math.floor(i / 5) * 121, [, t, , d] = P, [c, l] = TROUS[t], [dx, dy, m] = d || [0, 0, 0], cx = (c + .5) * U; defs += clip(i, contour(forme(P)));
      const vue = `<g transform="translate(${m ? U / 2 : -c * U + dx} ${-l * U + dy}) scale(${m ? -1 : 1} 1)${m ? ` translate(${-cx} 0)` : ''}"><use href="#${id}"/></g>`;
      q += K.g(x, y, `<g clip-path="url(#${id}-${i})"><path d="M-24 -24H104V104H-24Z" fill="#fff"/>${vue}</g>` + K.p(contour(forme(P)), 'none', K.o(3.4)) + K.t(U + 17, U + 6, P[0], 32, { w: 800 }) + K.corr(vaBien(P, t) ? K.t(-14, -4, t + 1, 30, { w: 800, f: K.ROUGE }) : '')); });
    return `<defs>${defs}</defs>` + q; },
  etapes: ['On regarde d’abord les bosses et les creux du trou, puis les traits qui doivent se continuer : les bandes du phare, la voile, le toit.', 'Deux pièces ont la bonne forme, mais leurs traits se cassent (L et N). Deux autres ont le bon dessin, mais une bosse à la place d’un creux (E et I).'] };

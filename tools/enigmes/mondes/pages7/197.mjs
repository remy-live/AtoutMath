// L'ÉCHANGE DE CERVEAUX — cinq programmes essaient d'échanger le contenu de a et de b ; on suit les trois variables ligne à ligne et l'on dit quelle lettre est dans b à la fin.
// Les pièges : sans copie dans c, « mettre a à b » efface l'ancien a pour toujours (1) ; la copie faite trop tard (2) ; la copie rendue à la mauvaise variable (4) ; lire « mettre a à b » à l'envers — l'exemple le montre.
// Unicité : verifier() exécute les programmes dessinés avec les lettres dessinées, et vérifie que seuls le 3 et le 5 échangent vraiment. Les 243 façons de prendre une autre lettre dans chaque essai ont été passées au dictionnaire : OBJET est le seul mot.
import { RIEN, boite, boules, crayon, dessine, etoile, exige, joue, lis, n1, pastille, semis, signes, suite, titre } from '../outils-7-20.mjs';
const ESSAIS = [['AOM', `mettre a à b
mettre b à a`], ['GBV', `mettre a à b
mettre c à a
mettre b à c`], ['JLF', `mettre c à a
mettre a à b
mettre b à c`], ['UDE', `mettre a à b
mettre b à c
mettre c à a`], ['TSH', `mettre c à b
mettre b à a
mettre a à c`]].map(([L, P]) => ({ L, P: lis(P) })), EXEMPLE = lis('mettre a à b');
const suis = ({ L, P }) => joue(P, { vars: { a: L[0], b: L[1], c: L[2] } });
export default { nom: 'L’échange de cerveaux', reponse: 'OBJET', dur: 2, maths: ['échanger deux variables : le rôle de la troisième'], mecanisme: 'suivre trois variables à la fois', monde: 'un laboratoire de savant fou, un lion qui couine et une souris qui rugit', source: '4e, chapitre 20',
  police: 'rubik', polices: ['bangers', 'overpass'], C: { encre: '#170f2b', nuit: '#2a1a4a', nuit2: '#3a2566', acide: '#b4f53c', acide2: '#7ccb1e', rose: '#ff4f9e', cyan: '#8be4f5', fer: '#b9b4d6', fer2: '#8a83b3', creme: '#fdf9ff', or: '#ffc23f', or2: '#d9722b', corr: '#d3004f' },
  NB: { nuit: '#ffffff', nuit2: '#ffffff', acide: '#ffffff', acide2: '#d4d4d4', rose: '#d4d4d4', cyan: '#ffffff', fer: '#ffffff', fer2: '#cccccc', creme: '#ffffff', or: '#ffffff', or2: '#c4c4c4' },
  consigne: 'Chaque programme essaie d’échanger les lettres de a et de b. Exécute-le bloc par bloc : quelle lettre y a-t-il dans b à la fin ? Écris-la.',
  pouce: 'Barre l’ancienne lettre à chaque bloc : une variable n’en garde qu’une seule.',
  verifier: () => { const R = ESSAIS.map(e => [suis(e).V, e.L]); exige(R.map(([V, L]) => V.a === L[1] && V.b === L[0] ? 1 : 0).join('') === '00101', 'seuls le 3 et le 5 échangent'); exige(ESSAIS.every(e => new Set(e.L).size === 3), 'trois lettres différentes'); return R.map(([V]) => V.b).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'bangers', { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4.2), clair = nb ? '#111' : '#fdf9ff';
    let s = K.fond(c('nuit'));
    // ── Le mur : un éclair, des carreaux. ──
    s += C(K.p('M-30 -30H1080V640L-30 700Z', c('nuit2'), RIEN) + suite(12, i => K.p(`M${40 + i * 90} -30V640`, 'none', K.o(3, 'opacity=".35"', '#2a1a4a'))).join('') + suite(8, i => K.p(`M-30 ${20 + i * 88}H1080`, 'none', K.o(3, 'opacity=".35"', '#2a1a4a'))).join(''));
    s += titre(K, 66, 112, 'L’échange de cerveaux', 94, { F: T, a: 'start', f: c('acide'), bord: '#170f2b', be: 16, ombre: '#ff4f9e', dx: 6, dy: 8 }) + Fr(934, 100, 50, c('rose'), '#ffffff') + K.ro(934, 100, 39, '#ffffff', K.o(3)) + K.t(934, 101, K.n, 40, { w: 700 });
    s += K.consigne(66, 158, 918, 164, { z: 42, w: 500, lh: 1.24, v: 'center', f: clair });
    // ── La machine : deux capsules, un bocal entre les deux. ──
    s += machine();
    // ── L'exemple, puis les cinq essais. ──
    const w = 462, h = 222, at = (i) => [i % 2 ? 532 : 56, 600 + (i / 2 | 0) * 230], N = ['a', 'b', 'c'];
    /** Un écran : le nom de la variable, sa lettre de départ, et la place d'écrire les suivantes. */
    const ecran = (x, y, n, l, W = 132) => K.r(x, y, W, 54, '#ffffff', 8, K.o(3.6)) + K.p(`M${x + 38} ${y}H${x + 8}q-8 0 -8 8v38q0 8 8 8h30Z`, nb ? '#cfcfcf' : '#ffd3bd', K.o(3.6)) + K.t(x + 20, y + 28, n, 40, { F: 'overpass', w: 700 }) + K.t(x + 62, y + 29, l, 43, { w: 600 });
    { const [x, y] = at(0); s += K.r(x, y, w, h, nb ? '#ffffff' : '#e9dcff', 16, K.o(4.6, 'stroke-dasharray="16 11"')) + K.t(x + 24, y + 38, 'Exemple', 38, { w: 700, a: 'start' }) + dessine(K, EXEMPLE, x + 14, y + 62, 36).svg + K.t(x + 24, y + 152, 'a prend la même', 36, { w: 500, a: 'start' }) + K.t(x + 24, y + 190, 'lettre que b.', 36, { w: 500, a: 'start' });
      s += K.t(x + 322, y + 21, 'départ', 36, { w: 500, a: 'start' }) + ecran(x + 322, y + 44, 'a', 'K') + D(`M${x + 370} ${y + 89}L${x + 398} ${y + 55}`, 5, c('rose'), '#8a8a8a') + K.t(x + 430, y + 73, 'W', 43, { w: 600 }) + ecran(x + 322, y + 103, 'b', 'W'); }
    ESSAIS.forEach((e, i) => { const [x, y] = at(i + 1), Q = dessine(K, e.P, x + 12, y + 44 + (3 - e.P.length) * 28, 36), pas = suis(e).pas; s += C(K.p(boite(x + 6, y + 8, w, h, 16), '#0d0719', `${RIEN} opacity=".45"`)) + Fq(x, y, w, h, c('creme'), 16) + Q.svg + pastille(K, x + 27, y + 18, i + 1, 21, { f: E, t: '#ffffff', z: 36, dy: 2 }) + K.t(x + 322, y + 21, 'départ', 36, { w: 500, a: 'start' });
      N.forEach((n, j) => { const X = x + 322, Y = y + 44 + j * 58.5, suite1 = []; let v = e.L[j]; pas.forEach(p => { if (p.b.x === n) { v = p.V[n]; suite1.push(v); } }); s += ecran(X, Y, n, e.L[j]) + (suite1.length ? K.corr(D(`M${X + 48} ${Y + 45}L${X + 76} ${Y + 11}`, 5, K.ROUGE) + K.t(X + 108, Y + 29, suite1.at(-1), 44, { w: 700, f: K.ROUGE })) : '') + (n === 'b' ? K.corr(K.r(X - 4, Y - 3, 140, 60, 'none', 10, K.o(7, '', K.ROUGE))) : ''); }); });
    // ── Les cases : cinq bocaux. ──
    s += C(K.r(-30, 1482, 1110, 160, '#170f2b', 0, RIEN)) + Fq(-40, 1438, 1130, 24, c('fer2'), 0);
    s += K.cases(1318, { cote: 108, jeu: 62, x: 500, z: 80, rx: 14, dessin: (x, y, q, i) => Fq(x - 12, y - 20, q + 24, 22, c('acide'), 8) + F(boite(x - 8, y - 2, q + 16, q + 14, 20), c('cyan')) + K.r(x, y, q, q, '#ffffff', 14, K.o(4.6)) + pastille(K, x - 8, y - 6, i + 1, 26, { f: E, t: '#ffffff', z: 38, nb: '#ffffff' }) });
    s += signes(K, 942, 1322, 44, (p) => F('M6 -22L-14 4H-2L-6 22L14 -5H2Z', p ? c(nb ? 'fer2' : 'acide') : '#ffffff', p ? '#666666' : '#ffffff', 3.4), true);
    return s + K.pied({ z: 20, w: 500, f: clair });
    /** Le lion, la souris, leurs casques, le bocal. */
    function machine() { let g = ''; const S = 588, OR = c('or'), O2 = c('or2'), fer = c('fer'), fer2 = c('fer2');
      g += K.p('M190 372C190 316 470 312 500 372M860 372C860 316 580 312 550 372', 'none', K.o(17)) + K.p('M190 372C190 316 470 312 500 372M860 372C860 316 580 312 550 372', 'none', K.o(9, '', nb ? '#ffffff' : c('rose')));
      const dome = (x, w, n) => F(`M${x - w} ${S - 26}V430C${x - w} 336 ${x + w} 336 ${x + w} 430V${S - 26}Z`, nb ? '#ffffff' : '#5c4a92') + C(K.p(`M${x - w + 16} ${S - 40}V432C${x - w + 18} 396 ${x - w + 44} 376 ${x - w + 66} 372C${x - w + 44} 396 ${x - w + 40} 420 ${x - w + 40} ${S - 40}Z`, '#ffffff', `${RIEN} opacity=".16"`)), pied = (x, w, n) => Fq(x - w - 12, S - 30, 2 * w + 24, 30, fer, 8) + Fr(x, S - 15, 25, '#ffffff') + K.t(x, S - 14, n, 40, { F: 'overpass', w: 700 });
      const casque = (x, y, r) => F(`M${x - r} ${y}C${x - r} ${y - r * 1.15} ${x + r} ${y - r * 1.15} ${x + r} ${y}Z`, fer) + suite(3, i => K.ro(x + (i - 1) * r * .48, y - r * .38, r * .09, E, RIEN)).join('') + Fq(x - r - 5, y - 5, 2 * r + 10, 11, fer2, 5);
      // Le lion : tout petit dans sa grande tête.
      g += dome(190, 134) + K.dans('capa', `<path d="M58 ${S - 28}V430C58 338 322 338 322 430V${S - 28}Z"/>`, (() => { let q = F('M116 600C112 540 146 520 190 520C234 520 268 540 264 600Z', OR); q += F(boules([[136, 452, 38], [126, 498, 38], [150, 540, 36], [190, 552, 36], [230, 540, 36], [254, 498, 38], [244, 452, 38], [190, 430, 44]]), O2, '#c4c4c4') + K.p(boules([[190, 492, 58]]), O2, RIEN) + [-1, 1].map(k => Fr(190 + k * 46, 444, 15, OR)).join('') + F('M136 480C134 424 246 424 244 480C246 524 222 544 190 544C158 544 134 524 136 480Z', OR);
        q += oeil(166, 474, 16, .3, .5) + oeil(214, 474, 16, -.3, .5) + D('M146 452q14 -12 28 -8M234 452q-14 -12 -28 -8', 4) + F('M190 516C166 510 164 534 190 532C216 534 214 510 190 516Z', '#fff0cf', '#ffffff', 3) + F('M180 500h20l-10 12Z', '#7a2f22', '#111111', 2) + D('M190 512v6', 3) + K.ov(190, 525, 5, 3.4, E, RIEN) + D('M150 508l-26 -4M150 516l-26 6M230 508l26 -4M230 516l26 6', 2.8);
        return q + Fv(168, 562, 17, 12, OR) + Fv(212, 562, 17, 12, OR) + casque(190, 440, 42); })()) + pied(190, 134, 'a');
      // La souris : une voix énorme.
      g += dome(860, 134) + K.dans('capb', `<path d="M728 ${S - 28}V430C728 338 992 338 992 430V${S - 28}Z"/>`, (() => { const G = nb ? '#ffffff' : '#c9c2e8'; let q = D('M900 548C940 560 950 530 940 512', 6, nb ? '#111' : c('rose')) + F('M828 600C822 556 838 536 860 536C882 536 898 556 892 600Z', G); q += [-1, 1].map(k => Fr(860 + k * 40, 454, 26, G) + Fr(860 + k * 40, 454, 15, c('rose'), '#d4d4d4', 2.6)).join('') + F('M814 486C812 440 908 440 906 486C908 530 888 552 860 552C832 552 812 530 814 486Z', G);
        q += F('M830 504C826 556 894 556 890 504C878 496 842 496 830 504Z', '#7c1138', '#555555') + F('M843 541C848 526 872 526 877 541C868 550 852 550 843 541Z', c('rose'), '#ffffff', 2.4) + F('M836 503l7 13l7 -14ZM884 503l-7 13l-7 -14Z', '#ffffff', '#ffffff', 2.6) + oeil(841, 482, 11, .3, .2) + oeil(879, 482, 11, -.3, .2) + D('M824 466l24 8M896 466l-24 8', 5) + Fv(860, 495, 7, 5, E, '#111111', 1) + D('M818 498l-28 -8M820 508l-28 6M902 498l28 -8M900 508l28 6', 2.8);
        return q + [-1, 1].map(k => K.p(`M${860 + k * 30} 562Q${860 + k * 58} 556 ${860 + k * 58} 530`, 'none', K.o(17)) + K.p(`M${860 + k * 30} 562Q${860 + k * 58} 556 ${860 + k * 58} 530`, 'none', K.o(9, '', G)) + Fr(860 + k * 58, 526, 10, G)).join('') + casque(860, 456, 28); })()) + pied(860, 134, 'b');
      // Le bocal c, son cerveau.
      g += Fq(470, 366, 110, 22, fer, 8) + F(`M476 388H574V${S - 28}H476Z`, nb ? '#ffffff' : '#c9f88a') + C(K.p(`M478 420Q500 412 525 420T572 420V${S - 30}H478Z`, c('acide'), RIEN)) + F(boules([[508, 468, 20], [542, 466, 20], [500, 488, 18], [550, 488, 18], [525, 460, 20], [525, 492, 22]]), '#ff9cc4', '#d4d4d4') + K.p(boules([[525, 477, 26]]), nb ? '#d4d4d4' : '#ff9cc4', RIEN) + D('M525 446V508M508 460q12 4 8 16M542 460q-12 4 -8 16M500 486q14 -4 16 10M550 486q-14 -4 -16 10', 3) + [[494, 530, 5], [556, 440, 6], [498, 436, 4], [548, 528, 4]].map(([a, b, r]) => K.ro(a, b, r, '#ffffff', K.o(2.4))).join('') + pied(525, 50, 'c');
      // Ce qu'ils disent.
      const bulle = (x, y, W, H, t, z, q) => F(q, '#ffffff', '#ffffff', 3.8) + K.decor(K.t(x, y, t, z, { F: T, f: E }));
      g += bulle(388, 442, 0, 0, 'Couic ?', 32, 'M330 442C330 412 446 412 446 442C446 470 392 474 366 468L318 484L340 460C334 456 330 450 330 442Z');
      g += bulle(664, 440, 0, 0, 'GROAR !', 34, 'M592 440L600 420L616 424L628 406L648 418L668 402L686 418L708 408L714 426L736 432L728 446L752 470L716 464L700 476L680 464L658 478L640 464L618 472L612 456Z');
      return g; } },
  etapes: ['« Mettre a à b » écrase l’ancien contenu de a. Pour échanger, on copie d’abord dans c la lettre qui va être effacée.', '1 : a devient O, la lettre A est perdue ; b reste O. 2 : la copie arrive trop tard, a contient déjà B ; b reste B. 3 : c garde J, a prend L, b prend J, échange réussi ! 4 : b prend la lettre de c, donc E. 5 : c garde S, b prend T, a prend S, réussi aussi. Le mot : OBJET.'] };

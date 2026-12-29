// LE TABLEUR BAVARD — une feuille de calcul, cinq formules : MOYENNE, MEDIANE, MAX − MIN, sur la colonne B ou C, entière ou en partie. Quel nombre s'affiche ?
// Les pièges, tous sur le listing : lire « B3:B5 » comme deux cellules (7,5 au lieu de 11), prendre la colonne entière (10 ; 7), la médiane sans ranger (18), le maximum pour l'étendue (16), la médiane pour la moyenne (7). Aucun mélange ne fait un mot.
// Unicité : verifier() lit les formules TELLES QU'ELLES SONT ÉCRITES, va chercher les cellules de la feuille dessinée, calcule, et trouve la seule case du listing.
import { RIEN, crayon, dit, exige, lit, mediane, moyenne, note, pastille, signes, suite, titre } from '../outils-7-17.mjs';
const FEUILLE = { A: ['jour', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.'], B: ['fax', '13', '6', '18', '9', '4'], C: ['cafés', '7', '4', '16', '2', '11'] };
const FORMULES = ['=MEDIANE(B2:B6)', '=MAX(C2:C6)-MIN(C2:C6)', '=MOYENNE(C2:C6)', '=MOYENNE(B3:B5)', '=MEDIANE(C2:C5)'];
const LISTING = [['4,5', 'F'], ['5,5', 'E'], ['7', 'H'], ['7,5', 'I'], ['8', 'R'], ['8,5', 'V'], ['9', 'C'], ['10', 'G'], ['11', 'D'], ['14', 'O'], ['16', 'N'], ['18', 'A']];
const plage = (s) => { const [, a, i, b, j] = s.match(/^([BC])(\d):([BC])(\d)$/); exige(a === b, 'une seule colonne'); return FEUILLE[a].slice(i - 1, +j); }, FN = { MOYENNE: moyenne, MEDIANE: mediane, MAX: (L) => Math.max(...L.map(x => x * 1000)), MIN: (L) => Math.min(...L.map(x => x * 1000)) };
const affiche = (f) => { const T = [...f.matchAll(/([-=])([A-Z]+)\(([^)]+)\)/g)]; exige(T.map(t => t[0]).join('') === f, 'formule illisible : ' + f); return T.reduce((s, [, g, n, p]) => s + (g === '-' ? -1 : 1) * FN[n](plage(p)), 0); };
export default { nom: 'Le tableur bavard', reponse: 'CORDE', dur: 2, maths: ['tableur : MOYENNE, MEDIANE, MAX et MIN sur une plage de cellules'], mecanisme: 'lire une formule, prévoir son résultat', monde: 'un bureau des années 90, un écran bombé qui parle trop et un pélican qui range ses stylos dans son bec', source: '4e, chapitre 17',
  police: 'rubik', polices: ['pixelify-sans', 'share-tech-mono'], C: { encre: '#1f1d3a', mur: '#2fb0a6', mur2: '#24978f', beige: '#eee3c8', beige2: '#d3c39d', rose: '#ec4f86', jaune: '#ffd23f', creme: '#fffdf4', gris: '#dcdce6', violet: '#6a4bc4', chemise: '#ffffff', corr: '#c4003c' },
  NB: { mur: '#ffffff', mur2: '#ffffff', beige: '#ffffff', beige2: '#e2e2e2', rose: '#ffffff', jaune: '#ffffff', creme: '#ffffff', gris: '#ececec', violet: '#ffffff' },
  consigne: 'B2:B6 veut dire : toutes les cellules de B2 jusqu’à B6. Quel nombre affiche chaque formule ? Écris la lettre de ce nombre.',
  pouce: 'Entoure d’abord, sur l’écran, les cellules que la formule regarde.',
  verifier: () => FORMULES.map(f => lit(LISTING, affiche(f))).join(''),
  marque: (K, i) => pastille(K, 0, 0, i + 1, 27, { f: K.c('jaune'), z: 38 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, C } = cr, clair = nb ? '#111111' : '#ffffff';
    // Un mur de gribouillis, comme en 1993.
    let s = K.fond(c('mur')) + C([[700, 40, 'violet'], [1010, 200, 'jaune'], [24, 470, 'rose'], [956, 366, 'jaune'], [1018, 520, 'rose'], [20, 690, 'jaune']].map(([x, y, f], i) => K.g(x, y, i % 3 === 0 ? K.p('M-40 0l14 -16l14 16l14 -16l14 16l14 -16', 'none', K.o(8, '', c(f))) : i % 3 === 1 ? K.p('M-20 16L0 -18L20 16Z', 'none', K.o(7, '', c(f))) : K.ro(0, 0, 15, 'none', K.o(7, '', c(f))), 1, i * 23)).join('') + K.r(-40, 742, 1130, 60, c('mur2'), 0, RIEN));
    s += titre(K, 66, 98, 'Le tableur bavard', 84, { F: 'pixelify-sans', w: 700, a: 'start', f: c('jaune'), bord: E, be: 18, ombre: c('rose'), dx: 7, dy: 9 });
    s += K.g(926, 98, F('M-56 -44H42L56 -30V44H-56Z', c('violet')) + Fq(-30, -44, 54, 24, c('gris'), 2) + Fq(4, -40, 12, 16, c('violet'), 2, '#777777', 3) + Fq(-42, -8, 84, 52, '#ffffff', 2) + K.t(0, 20, K.n, 44, { w: 700 }));
    s += K.consigne(66, 158, 918, 164, { z: 42, w: 600, lh: 1.2, v: 'center' });
    // ── Le bureau, l'ordinateur, le pélican. ──
    s += A('M-40 800H1090V1280H-40Z', c('beige2'), '#ffffff') + D('M-40 800H1090', 4) + ordinateur() + pelican();
    // ── Ce que dit le tableur. ──
    const Y0 = 824, h = 64; s += F(`M82 ${Y0}H300L320 ${Y0 - 28}L340 ${Y0}H968Q984 ${Y0} 984 ${Y0 + 16}V${Y0 + 5 * h - 16}Q984 ${Y0 + 5 * h} 968 ${Y0 + 5 * h}H82Q66 ${Y0 + 5 * h} 66 ${Y0 + 5 * h - 16}V${Y0 + 16}Q66 ${Y0} 82 ${Y0}Z`, c('creme'));
    s += FORMULES.map((f, i) => { const y = Y0 + h * (i + .5); return (i ? D(`M84 ${y - h / 2}H966`, 2.6, E, '#888888', 'stroke-dasharray="3 9"') : '') + pastille(K, 108, y, i + 1, 25, { f: c('jaune'), z: 37 }) + K.t(152, y + 2, f, 45, { F: 'share-tech-mono', a: 'start' }) + Fq(826, y - 27, 134, 54, '#ffffff', 4, '#ffffff', 3.4) + note(K, 893, y + 2, dit(affiche(f)), 44); }).join('');
    // ── Le listing de l'imprimante. ──
    s += Fq(40, 1158, 970, 120, '#ffffff', 2) + C(K.r(42, 1160, 966, 58, '#dff3e8', 0, RIEN)) + suite(4, i => [55, 995].map(x => Fr(x, 1174 + i * 29, 5.5, nb ? '#ffffff' : c('beige2'), '#ffffff', 2.4)).join('')).join('') + D('M72 1158v120M978 1158v120', 2.6, E, '#888888', 'stroke-dasharray="6 7"');
    s += LISTING.map(([n, l], i) => { const x = 78 + 149 * (i % 6 + .5), y = 1189 + 58 * Math.floor(i / 6), bon = FORMULES.some(f => dit(affiche(f)) === n); return (i % 6 ? D(`M${x - 74.5} ${y - 25}v50`, 2.6, E, '#888888') : '') + K.t(x - 28, y + 2, n, 41, { w: 500 }) + K.t(x + 40, y + 2, l, 45, { w: 700, f: nb ? '#111' : c('violet') }) + (bon ? K.corr(K.r(x - 68, y - 26, 136, 52, 'none', 10, K.o(6, '', K.ROUGE))) : ''); }).join('');
    s += A('M-40 1278H1090V1640H-40Z', c('violet'), '#ffffff') + D('M-40 1278H1090', 4);
    s += K.cases(1354, { cote: 116, jeu: 50, rx: 4, marque: 32, z: 84, x: 500 }) + signes(K, 958, 1360, 50, (p) => Fq(-18, -18, 36, 36, p ? c('jaune') : '#ffffff', 2, p ? '#555555' : '#ffffff') + D('M-8 -18v12h16v-12', 3, E, p ? '#ffffff' : '#111111'), true);
    return s + K.pied({ w: 500, z: 20, f: clair });
    /** L'ordinateur : la feuille de calcul en vrai sur l'écran bombé, une petite bouche dessous. */
    function ordinateur() { const X = 108, Y = 372, L = [46, 128, 142, 154], h0 = 52, xs = L.reduce((q, w) => [...q, q.at(-1) + w], [X]), W0 = xs.at(-1) - X; let g = F('M190 784H480L520 806H150Z', c('beige2'), '#dddddd') + Fq(66, 340, 554, 446, c('beige'), 26) + F(`M${X - 14} ${Y - 6}Q${X + W0 / 2} ${Y - 26} ${X + W0 + 14} ${Y - 6}Q${X + W0 + 26} ${Y + 180} ${X + W0 + 14} ${Y + 372}Q${X + W0 / 2} ${Y + 388} ${X - 14} ${Y + 372}Q${X - 26} ${Y + 180} ${X - 14} ${Y - 6}Z`, '#3a3a5c', '#bbbbbb');
      g += Fq(X, Y, W0, h0 * 7, '#ffffff', 0, '#ffffff', 3) + K.r(X, Y, W0, h0, c('gris'), 0, K.o(3)) + K.r(X, Y, L[0], h0 * 7, c('gris'), 0, K.o(3));
      g += suite(6, i => D(`M${X} ${Y + h0 * (i + 1)}h${W0}`, 2.4, E, '#777777')).join('') + xs.slice(1, 4).map(x => D(`M${x} ${Y}v${h0 * 7}`, 2.4, E, '#777777')).join('');
      g += ['A', 'B', 'C'].map((l, i) => K.decor(K.t((xs[i + 1] + xs[i + 2]) / 2, Y + h0 / 2 + 2, l, 40, { w: 700 })) + FEUILLE[l].map((v, j) => K.t((xs[i + 1] + xs[i + 2]) / 2, Y + h0 * (j + 1.5) + 2, v, 38, { w: j && i ? 600 : 500 })).join('')).join('') + suite(6, j => K.t(X + L[0] / 2, Y + h0 * (j + 1.5) + 2, j + 1, 36, { w: 700 })).join('');
      return g + K.ro(596, 764, 6, nb ? '#ffffff' : c('rose'), K.o(2.4)); }
    /** Le pélican de bureau : bec rempli de stylos, chemisette, cravate, tasse. */
    function pelican() { let g = ''; const jb = nb ? '#ffffff' : '#ffb347', bl = nb ? '#ffffff' : '#fff6e6';
      g += F('M724 800C708 700 740 640 818 634C900 640 938 700 930 800Z', '#ffffff') + F('M722 716C704 744 700 782 706 800H756L752 700Z', '#ffffff') + F('M934 716C950 744 952 782 946 800H902L904 700Z', '#ffffff') + D('M740 740l18 4M914 744l18 -4', 3.4);
      g += F('M806 646L826 646L836 664L828 676L840 762L820 786L800 762L808 676L798 664Z', c('rose'), '#cccccc') + D('M804 700l28 14M803 728l30 15', 5, c('jaune'), '#ffffff');
      // Le cou, la tête, l'œil las derrière de grosses lunettes.
      g += F('M786 652C770 600 786 566 798 540C770 520 768 452 812 436C860 424 894 456 886 504C880 548 850 566 852 652Q820 672 786 652Z', bl) + F('M806 438C800 420 812 410 806 396C822 402 826 412 826 424C834 410 848 406 852 398C856 418 846 430 840 438Z', bl);
      // Les stylos, plantés dans la poche du bec.
      const st = (x, y, a, f, m) => K.g(x, y, Fq(-7, -92, 14, 96, f, 3, '#eeeeee', 3.4) + (m ? F('M-7 -92h14l-7 -20z', '#ffe0b5', '#ffffff', 3) + K.p('M-3 -104h6l-3 -8z', E, RIEN) : Fq(-8, -100, 16, 26, c('violet'), 4, '#999999', 3.4)), 1, a);
      g += st(664, 540, -14, c('jaune'), 1) + st(692, 538, -4, '#ffffff', 0) + st(722, 536, 7, c('rose'), 1) + st(748, 534, 18, c('mur'), 0);
      g += F('M800 496C760 500 690 512 632 510C626 520 632 528 640 528C640 586 700 622 754 602C790 588 806 560 806 536Z', jb, '#dddddd') + F('M806 488C752 494 690 504 628 504Q618 514 632 524C690 534 760 532 810 528Z', nb ? '#ffffff' : '#ff9a2e') + D('M660 556q30 30 74 24', 3.4, E, '#777777');
      g += Fr(840, 482, 25, '#ffffff', '#ffffff', 5) + K.ro(834, 486, 9, E, RIEN) + K.p('M815 478A25 25 0 0 1 865 478Z', bl, K.o(4)) + D('M865 480L886 476M815 484L804 486', 5) + D('M820 446q18 -10 38 0', 4);
      // La tasse, sur le bureau.
      g += D('M986 772q18 0 18 14t-18 14', 6) + F('M940 756H990V796Q990 806 980 806H950Q940 806 940 796Z', c('jaune')) + D('M956 742q-8 -10 0 -20t0 -18M976 742q-8 -10 0 -20', 4, clair, '#999999'); return g; } },
  etapes: ['1 : colonne B rangée, 4 ; 6 ; 9 ; 13 ; 18, milieu 9 (C). 2 : 16 − 2 = 14, c’est l’étendue de la colonne C (O). 3 : 7 + 4 + 16 + 2 + 11 = 40, et 40 : 5 = 8 (R).', '4 : de B3 à B5 il y a TROIS cellules, 6 + 18 + 9 = 33, et 33 : 3 = 11 (D). 5 : quatre valeurs, 2 ; 4 ; 7 ; 16, donc (4 + 7) : 2 = 5,5 (E).', 'Le mot : CORDE.'] };

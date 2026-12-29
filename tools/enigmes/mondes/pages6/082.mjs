// LE BON MORCEAU — sept étiquettes (« les trois quarts de 24 € »), neuf calculs écrits en parts (« 3 × 6 € », une part vaut 6 €). On relie à la règle, de point à point ; chaque bon trait traverse un trou du pull, et le trou porte une lettre.
// Le piège : multiplier le numérateur par le dénominateur (3 × 4 €, 2 × 3 €). Ces deux calculs-là sont pendus aussi, et ne vont avec personne ; un trait faux ne traverse rien, ou une lettre qui ne fait pas un mot.
// Unicité : verifier() calcule la valeur d'une part à partir des étiquettes DESSINÉES, exige un seul calcul par étiquette (et aucun autre de même prix), puis mesure : chaque trait passe au centre d'un seul trou, et à plus de 58 de tous les autres.
import { FR, RIEN, alea, boucle, crayon, doux, exige, frac, loinDe, prendre, seul, suite, titre, vers } from '../outils-6-09.mjs';
const TAGS = [[[3, 4], 24], [[2, 3], 24], [[5, 6], 24], [[3, 8], 24], [[2, 5], 20], [[3, 4], 40], [[5, 8], 40]];
// Les calculs, de haut en bas : [parts, prix d'une part].
const CALCULS = [[3, 3], [3, 6], [3, 4], [3, 10], [5, 5], [2, 8], [5, 4], [2, 4], [2, 3]];
const TROUS = [['G', 456, 494], ['R', 385, 637], ['U', 479, 834], ['Y', 558, 626], ['E', 636, 1093], ['R', 683, 786], ['E', 416, 1149], ['S', 660, 664], ['A', 402, 908], ['O', 566, 1188]];
const X0 = 338, X1 = 730, YA = (i) => 470 + 126 * i, YB = (j) => 452 + 97 * j;
const bon = ([[a, b], n]) => { const v = prendre([1, b], n), j = CALCULS.findIndex(([p, q]) => p === a && q === v); exige(j >= 0, 'pas de calcul'); exige(CALCULS.filter(([p, q]) => p * q === a * v).length === 1, 'deux calculs du même prix'); return j; };
const trait = (i) => [[X0, YA(i)], [X1, YB(bon(TAGS[i]))]];
const trou = (i) => { const [A, B] = trait(i), t = seul(TROUS, ([, x, y]) => loinDe([x, y], A, B) < 58, 'trou sur le trait ' + (i + 1)); exige(loinDe([t[1], t[2]], A, B) < 3, 'trait qui frôle le trou'); return t; };
export default { nom: 'Le bon morceau', reponse: 'GRUYERE', dur: 1, maths: ['prendre une fraction d’un prix : la valeur d’une part, puis des parts'], mecanisme: 'relier à la règle à travers un pull troué', monde: 'une friperie, un pull plein de trous et deux mites très polies', source: '6e, chapitre 9',
  police: 'baloo-2', polices: ['shrikhand'], C: { encre: '#2b2340', mur: '#c4e8d8', pull: '#fbd3d7', pull2: '#e8728a', framboise: '#cf3560', safran: '#f2b93b', sapin: '#23756f', lilas: '#b7a2dd', creme: '#fff6e4', corr: '#1550c8' }, NB: { mur: '#ffffff', pull: '#ffffff', pull2: '#dddddd', framboise: '#ffffff', safran: '#ffffff', sapin: '#ffffff', lilas: '#dddddd', creme: '#ffffff' },
  consigne: 'À la règle, relie chaque étiquette à son calcul, de point à point. Écris la lettre du trou traversé.', pouce: 'Un quart de 24 €, c’est combien ? Et trois quarts, c’est combien de fois ce morceau ?',
  verifier: () => { exige(new Set(TAGS.map(bon)).size === TAGS.length, 'un calcul pour deux'); return TAGS.map((_, i) => trou(i)[0]).join(''); },
  marque: (K, i) => K.t(0, 0, i + 1, 40, { w: 800, f: K.nb ? '#111' : '#fff6e4' }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'shrikhand', { A, F, Fr, Fv, Fq, T, D, O, C } = crayon(K, 4), n1 = K.n1;
    // ── Le mur rayé, la tringle, les vêtements du fond. ──
    let s = K.fond(c('mur')) + C(suite(20, i => K.r(-30 + i * 58, -30, 20, 1360, '#b4decb', 0, RIEN)).join(''));
    s += F('M96 404Q60 420 34 560L22 1312H262L282 560Q268 420 230 404L163 450Z', c('safran')) + D('M163 450V1312M70 700H124M204 700H256', 3.4) + C(suite(5, i => Fr(182, 540 + i * 160, 9, '#8a4a1f')).join(''));
    s += F('M812 404Q780 424 770 540Q800 620 786 700L728 1312H1076L1010 700Q990 620 1016 540Q1004 424 972 404L892 470Z', c('sapin'), '#ffffff') + C(suite(40, i => { const x = 776 + (i % 6) * 48 + (i / 6 | 0) % 2 * 24, y = 720 + (i / 6 | 0) * 88; return K.ro(x, y, 9, '#7fc7b4', RIEN); }).join(''));
    s += D('M163 404Q160 372 178 366M892 404Q890 372 908 366', 6) + D('M96 408L163 392L230 408M812 408L892 392L972 408', 9, '#8a4a1f') + T('M-40 372H1090', 15, nb ? '#fff' : '#a8623a');
    // ── Le pull : les manches, le corps, les côtes, les mailles. ──
    const corps = 'M408 420C370 428 336 446 322 478L318 1238H752L748 478C734 446 700 428 662 420C640 470 430 470 408 420Z', maille = nb ? '#fff' : K.motif('maille', 30, 24, '<rect width="30" height="24" fill="#fbd3d7"/><path d="M3 4L15 16L27 4" fill="none" stroke="#f6bfc7" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>');
    s += D('M535 420V398Q535 384 549 384Q566 384 562 364Q556 350 540 356', 8, '#8a4a1f') + F('M330 460C290 480 262 560 250 700L236 1130L322 1150L340 720Z', nb ? '#fff' : maille) + F('M740 460C780 480 808 560 820 700L834 1130L748 1150L730 720Z', nb ? '#fff' : maille) + F('M236 1130L322 1150L318 1212L230 1192ZM834 1130L748 1150L752 1212L840 1192Z', c('pull2'));
    s += K.p(corps, maille, K.o(5)) + F('M318 1238H752V1300Q535 1312 318 1300Z', c('pull2')) + D(suite(17, i => `M${342 + i * 24} 1240V1303`).join(''), 3) + F('M408 420C430 470 640 470 662 420L632 410C612 442 458 442 438 410Z', c('pull2')) + D('M436 440L446 424M470 452L476 434M508 458L510 440M546 459V441M584 456L580 438M620 446L610 429', 3);
    // Les traits du corrigé passent sous les trous : la lettre reste lisible.
    s += K.corr(TAGS.map((_, i) => { const [A, B] = trait(i); return K.p(`M${A}L${B}`, 'none', K.o(6, '', K.ROUGE)); }).join(''));
    // Les trous, chacun son fil qui pend.
    s += TROUS.map(([l, x, y], i) => { const q = alea(i * 7 + 3), P = suite(10, k => { const r = 37 + q(-4, 5); return vers([x, y], k * 36 + q(-6, 6), r); }); return suite(5, k => { const a = i * 40 + k * 72 + q(-12, 12), [u, v] = vers([x, y], a, 36), [w, z] = vers([x, y], a + 10, 49); return D(`M${n1(u)} ${n1(v)}Q${n1((u + w) / 2 + 5)} ${n1((v + z) / 2)} ${n1(w)} ${n1(z)}`, 3, '#cf3560', '#777777'); }).join('') + K.p(boucle(P), nb ? '#fff' : '#f3fffa', K.o(4)) + K.t(x, y + 3, l, 48, { w: 800 }); }).join('');
    // ── Les étiquettes à gauche, les calculs à droite. ──
    s += TAGS.map(([[a, b], n], i) => { const y = YA(i); return F(doux([[66, y - 54], [300, y - 54], [326, y - 30], [326, y + 30], [300, y + 54], [66, y + 54]], 10), '#ffffff') + Fr(99, y, 26, E, '#111111') + K.t(99, y + 3, i + 1, 37, { w: 800, f: '#ffffff' }) + frac(K, 152, y, a, b, 42, { w: 700 }) + K.t(180, y + 3, `de ${n} €`, 38, { w: 700, a: 'start' }) + K.ro(X0, y, 9, E, RIEN); }).join('');
    s += CALCULS.map(([a, b], j) => { const y = YB(j); return F(doux([[984, y - 38], [768, y - 38], [744, y - 18], [744, y + 18], [768, y + 38], [984, y + 38]], 10), c('creme')) + K.t(872, y + 3, `${a} × ${b} €`, 44, { w: 700 }) + K.ro(X1, y, 9, E, RIEN); }).join('');
    s += K.corr(TAGS.map((_, i) => { const t = trou(i); return K.ro(t[1], t[2], 36, 'none', K.o(6, '', K.ROUGE)); }).join(''));
    // ── Les deux mites, sur la tringle : chacune laisse le collet à l'autre. ──
    s += K.g(720, 288, mite(K, c('lilas'), 0)) + K.g(908, 288, mite(K, c('creme'), 1), 1, 0, -1);
    s += F('M654 143H900Q920 143 920 163V188Q920 208 900 208H872L886 232L846 208H790L748 234L762 208H654Q634 208 634 188V163Q634 143 654 143Z', '#ffffff', '#ffffff', 3.6) + K.t(777, 179, 'Après vous\u202f!', 42, { w: 700 });
    s += titre(K, 72, 106, 'Le bon morceau', 88, { F: G, a: 'start', f: c('framboise'), bord: '#fff6e4', be: 12, ombre: '#2b2340', dx: 4, dy: 6 });
    s += K.consigne(68, 148, 560, 210, { z: 43, w: 700, lh: 1.08, v: 'center' });
    // ── Le numéro sur un bouton, la difficulté aussi. ──
    s += Fr(936, 96, 46, c('safran')) + Fr(936, 96, 36, 'none', 'none', 2.6) + K.t(936, 101, K.n, 44, { w: 800 });
    // ── Le plancher et les cases. ──
    s += A('M-40 1312H1090V1640H-40Z', nb ? '#fff' : '#23756f') + D('M-40 1312H1090', 5) + C(suite(6, i => K.p(`M-40 ${1346 + i * 40}H1090`, 'none', K.o(3, '', '#1c625d'))).join(''));
    s += suite(3, i => { const x = 84, y = 1366 + i * 46, p = i < K.dur; return K.ro(x, y, 18, p ? (nb ? '#111' : c('safran')) : nb ? '#fff' : '#fff6e4', K.o(3.4)) + [[-5, -5], [5, -5], [-5, 5], [5, 5]].map(([u, v]) => K.ro(x + u, y + v, 2.4, p && nb ? '#fff' : E, RIEN)).join(''); }).join('');
    s += K.cases(1366, { x: 554, cote: 102, jeu: 20, z: 80, marque: 27, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 10, K.o(4.6)) });
    return s + K.pied({ z: 20, w: 700, f: nb ? '#111' : '#fff6e4' }); },
  etapes: [`Pour ${FR(3, 4)} de 24 €, une part vaut 24 : 4 = 6 €. J’en prends trois, donc 3 × 6 €.`, `Valeur d’une part, étiquette après étiquette : 6 €, 8 €, 4 €, 3 €, 4 €, 10 €, 5 €.`, `Je relie alors à 3 × 6, 2 × 8, 5 × 4, 3 × 3, 2 × 4, 3 × 10 et 5 × 5.`, 'Personne ne veut de 3 × 4 € ni de 2 × 3 €. Et ce pull est devenu un vrai GRUYÈRE.'] };
/** Une mite assise sur la tringle (y = 72), tournée vers la droite. q : 0 au monocle, 1 au nœud papillon. */
function mite(K, f, q) { const nb = K.nb, E = K.encre, { F, Fr, D, oeil } = crayon(K, 3.6), g = q ? '#d9a94b' : '#8c74bd';
  let s = F('M-10 -8C-52 -44 -92 -30 -86 16C-82 52 -46 74 -14 58Z', nb ? '#ddd' : g, '#dddddd') + F('M-12 6C-36 -14 -60 -6 -58 18C-56 38 -34 48 -14 40Z', f, '#ffffff', 3) + Fr(-52, 24, 7, nb ? '#fff' : g, '#ffffff', 2.6);
  s += F('M-22 60C-34 30 -28 -2 0 -6C30 -4 36 30 24 62Q0 82 -22 60Z', nb ? '#fff' : '#fffaf0') + D('M-20 26q8 8 14 0q8 8 14 0q8 8 14 0M-22 42q8 8 14 0q8 8 14 0q8 8 14 0', 2.6);
  s += D('M-8 -46C-14 -70 -34 -76 -46 -68M10 -46C14 -70 34 -78 46 -72', 4) + D('M-18 -62l-2 -12M-28 -68l0 -12M-38 -70l4 -10M22 -64l2 -12M32 -70l0 -12M40 -72l-4 -10', 3);
  s += Fr(0, -22, 31, nb ? '#fff' : '#fffaf0') + oeil(-10, -26, 10, .8, .1) + oeil(15, -26, 10, .8, .1) + D('M-4 -6Q5 2 16 -6', 3.2) + (nb ? '' : K.ro(-20, -10, 5, '#f29aa8', RIEN) + K.ro(25, -10, 5, '#f29aa8', RIEN));
  s += q ? F('M0 12L-18 2V22ZM0 12L18 2V22Z', nb ? '#bbb' : '#cf3560', '#bbbbbb', 3) + Fr(0, 12, 5, nb ? '#fff' : '#f2b93b', '#ffffff', 2.6) : K.ro(15, -26, 15, 'none', K.o(3.4, '', nb ? '#111' : '#c98a1c')) + D('M28 -18Q36 10 22 30', 2.6, '#c98a1c');
  return s + D('M20 26Q40 26 48 14M48 14l10 -6M48 14l11 2M48 14l5 9', 4) + D('M-8 70v10M10 72v10', 4); }

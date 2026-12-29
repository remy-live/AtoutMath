// OÙ EST LA VIRGULE ? — 26 × 53 = 1 378 est donné. Sur six bandes, le même calcul avec des virgules (2,6 × 5,3…) et les mêmes chiffres 1 3 7 8, avec quatre taches d'encre : devant, et entre les chiffres. Une seule tache cache la virgule ; elle porte la lettre.
// Les pièges : ne compter qu'une des deux virgules (2,6 × 5,3 = 137,8), aligner les virgules comme dans une addition, croire que 260 × 0,53 ne se rattache pas à 26 × 53. Les leurres ont été tirés au sort jusqu'à ce qu'aucun autre mot ne s'écrive.
// Unicité : verifier() fait chaque produit exact, écrit le nombre obtenu pour chaque tache des chiffres DESSINÉS, et exige qu'une seule des quatre donne le produit.
import { boucle, caillou, casesA, crayon, dit, egal, etoile, fois, RIEN, seul, suite } from '../outils-6-05.mjs';
const SU = ['26', '53'], CHIFFRES = '1378', BANDES = [['2,6', '5,3', 'UHRD'], ['0,26', '5,3', 'HASM'], ['26', '5,3', 'OFNT'], ['0,26', '0,53', 'ULSB'], ['260', '0,53', 'TMAR'], ['0,26', '53', 'OCEU']];
const place = ([a, b]) => { if (dit(fois(...SU)).replace(/\D/g, '') !== CHIFFRES) throw new Error('le calcul donné est faux'); return seul([0, 1, 2, 3], i => egal(fois(a, b), (CHIFFRES.slice(0, i) || '0') + ',' + CHIFFRES.slice(i)), a + ' × ' + b); };
const Y = (i) => 628 + i * 143, XT = (j) => 408 + j * 106, XC = (j) => 461 + j * 106;
export default { nom: 'Où est la virgule ?', reponse: 'RATURE', dur: 1, maths: ['placer la virgule dans un produit de décimaux'], mecanisme: 'une tache cache la virgule', monde: 'l’atelier d’une calligraphe japonaise, son grand cercle d’encre et son chat plein de taches', source: '6e, chapitre 5',
  police: 'shippori-mincho', polices: [], C: { encre: '#1d1a1c', washi: '#f7efdd', bande: '#fffdf6', rouge: '#d9402a', indigo: '#33507a', or: '#dcb35c', peau: '#f6d3b2', corr: '#d9271a' },
  NB: { washi: '#ffffff', bande: '#ffffff', rouge: '#ffffff', indigo: '#dddddd', or: '#ffffff', peau: '#ffffff' },
  consigne: 'Sur chaque bande, une seule tache cache la virgule (ou « 0, »). Écris sa lettre.', pouce: '2,6 × 5,3, c’est à peu près 3 × 5. Alors 1,378 ? 13,78 ? 137,8 ?',
  verifier: () => BANDES.map(b => b[2][place(b)]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, { A, F, Fr, Fv, Fq, D, C } = crayon(K, 4), n1 = K.n1, N = nb ? '#111111' : '#1d1a1c';
    let s = K.fond(nb ? '#fff' : c('washi'));
    // ── Les fibres du papier washi. ──
    s += C(suite(70, i => { const q = K.alea(i + 3), x = q(-20, 1060), y = q(0, 1560), a = q(-24, 24), b = q(-24, 24); return K.p(`M${n1(x)} ${n1(y)}q${n1(a)} ${n1(b)} ${n1(b)} ${n1(-a)}`, 'none', K.o(q(1, 2.4), 'opacity=".5"', '#d9c79f')); }).join(''));
    // ── Le grand cercle d'un seul coup de pinceau. ──
    const enso = (() => { const X = 800, Yc = 292, P = [], Q = []; for (let k = 0; k <= 80; k++) { const t = k / 80, a = (118 + t * 336) * Math.PI / 180, e = 44 * (1 - t) ** .7 + 7 + 5 * Math.sin(t * 9), r = 214 + 5 * Math.sin(t * 5); P.push([X + (r + e / 2) * Math.cos(a), Yc + (r + e / 2) * Math.sin(a)]); Q.unshift([X + (r - e / 2) * Math.cos(a), Yc + (r - e / 2) * Math.sin(a)]); } return 'M' + [...P, ...Q].map(p => p.map(n1).join(' ')).join('L') + 'Z'; })();
    s += K.avec(K.fx.rugueux(7, .05), K.p(enso, nb ? '#555' : N, RIEN));
    s += K.g(784, 484, calligraphe(K));
    // ── Le titre, et sa virgule vermillon, tombée du pinceau. ──
    s += K.t(66, 116, 'Où est la', 88, { w: 800, a: 'start' }) + K.t(66, 214, 'virgule', 108, { w: 800, a: 'start' }) + K.t(474, 214, '?', 108, { w: 800, a: 'start' });
    s += K.g(149, 186, K.p('M-22 -18C-26 -40 24 -44 26 -10C28 26 0 48 -26 56C-12 40 -2 26 -2 10C-14 10 -20 0 -22 -18Z', nb ? '#111' : c('rouge'), RIEN), .46);
    s += K.consigne(66, 284, 490, 216, { z: 42, w: 600, lh: 1.2, v: 'center' });
    // ── Le calcul juste, sur la grande feuille où le chat s'est assis. ──
    s += Fq(40, 508, 970, 82, nb ? '#fff' : c('rouge'), 6) + Fq(54, 518, 942, 62, c('bande'), 3) + K.t(545, 545, '26 × 53 = 1 378'.replace('1 378', '1\u202f378'), 56, { w: 800 }) + K.t(88, 547, 'On sait que', 38, { w: 600, a: 'start' });
    s += K.g(934, 520, chat(K));
    // ── Les six bandes : le produit, les quatre chiffres, quatre taches. ──
    s += BANDES.map((b, i) => { const y = Y(i), k = place(b);
      let t = K.g(525, y + 62, C(K.r(-459 + 6, -58 + 8, 760, 124, '#1d1a1c', 4, 'stroke="none" opacity=".16"')) + K.r(-459, -60, 760, 122, nb ? '#fff' : c('bande'), 4, K.o(3)) + C(K.r(-459, -60, 14, 122, [c('indigo'), c('rouge'), c('or')][i % 3], 0, RIEN)), 1, 0);
      t += K.t(334, y + 64, `${b[0]} × ${b[1]}`, 45, { w: 700, a: 'end' }) + K.t(355, y + 64, '=', 42, { w: 700 });
      t += suite(4, j => K.t(XC(j), y + 63, CHIFFRES[j], 74, { w: 800 })).join('');
      t += suite(4, j => K.g(XT(j), y + 64, K.p(boucle(caillou(29, 31, 10, i * 4 + j + 2, .14)), N, RIEN) + suite(3, h => { const q = K.alea(i * 13 + j * 5 + h), a = q(3.7, 5.7), r = q(35, 41); return K.ro(r * Math.cos(a) * .8, r * Math.sin(a), q(2, 4.4), N, RIEN); }).join('') + K.t(0, 2, b[2][j], 40, { w: 800, f: '#ffffff' }) + (j === k ? K.corr(K.ro(0, 0, 36, "none", K.o(7, '', K.ROUGE))) : ''))).join('');
      // Le trait qui mène à la case, au bout de la bande.
      return t + D(`M826 ${y + 62}H862`, 5) + D(`M850 ${y + 50}L864 ${y + 62}L850 ${y + 74}`, 5); }).join('');
    s += casesA(K, suite(6, i => [874, Y(i) + 8]), { cote: 108, z: 78, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 4, K.o(5)) });
    // ── Le sceau : le numéro ; trois cailloux d'encre : la difficulté. ──
    s += K.avec(K.fx.rugueux(4, .06), K.r(928, 50, 62, 74, nb ? '#fff' : c('rouge'), 8, nb ? K.o(4) : RIEN)) + K.t(959, 88, K.n, 36, { w: 800, f: nb ? '#111' : '#fffdf6' });
    s += K.points(480, 86, { pas: 34, signe: (x, y, p) => K.ov(x, y, 12, 13, p ? N : nb ? '#fff' : '#fffdf6', K.o(3.4)) });
    return s + K.pied({ z: 20, w: 600 }); },
  etapes: ['26 × 53 = 1 378 : tous les résultats ont ces chiffres. Je place la virgule en estimant.', '2,6 × 5,3 ≈ 3 × 5 = 15 ; c’est 13,78 : R. 0,26 × 5,3 : dix fois moins, 1,378 : A. 26 × 5,3 ≈ 26 × 5 = 130 ; c’est 137,8 : T.', '0,26 × 0,53 : moins de 1 ; c’est 0,1378 : U. 260 × 0,53 ≈ 260 × 0,5 = 130 ; c’est 137,8 : R. 0,26 × 53 ≈ 0,25 × 52 = 13 ; c’est 13,78 : E.', 'Sur une calligraphie, une RATURE ne s’efface pas.'] };
/** La calligraphe, assise sur ses talons ; le sol en (0, 0), haute de 330. */
function calligraphe(K) { const nb = K.nb, f = (h, g = '#ffffff') => nb ? g : h, o = (e = 4) => K.o(e), N = nb ? '#444' : '#1d1a1c', R = f('#d9402a', '#dddddd'), I = f('#33507a', '#ffffff'), P = f('#f6d3b2'), S = 'stroke="none"';
  // Le kimono étalé, le corps, les manches.
  let s = K.p('M-132 0C-138 -44 -96 -84 -62 -92H56C92 -84 128 -44 120 0Z', R, o()) + K.p('M-20 -90C-34 -50 -36 -24 -34 0H14C12 -30 6 -60 -8 -90Z', f('#fffdf6'), o(3.4));
  s += nb ? '' : [[-92, -28], [-62, -58], [58, -52], [86, -22], [46, -18]].map(([x, y]) => K.p(suite5(x, y, 9), '#ffd9a0', S)).join('');
  s += K.p('M-56 -90C-64 -140 -52 -180 -26 -188H24C52 -180 62 -140 54 -90Z', R, o()) + K.p('M-22 -190L-1 -140L22 -190L10 -198H-12Z', f('#fffdf6'), o(3.4)) + K.p('M-26 -189L-1 -143', 'none', o(4)) + K.p('M26 -189L-12 -128', 'none', K.o(13)) + K.p('M26 -189L-12 -128', 'none', K.o(6, '', f('#fffdf6'))) + K.p('M-26 -189L-6 -152', 'none', K.o(13)) + K.p('M-26 -189L-6 -152', 'none', K.o(6, '', f('#fffdf6'))) + K.p('M-60 -128H58V-88H-60Z', I, o()) + K.p('M-60 -108H58', 'none', K.o(5, '', f('#dcb35c', '#111111')));
  // La manche gauche, au repos ; la droite, longue, qui tient le pinceau.
  s += K.p('M40 -176C78 -168 104 -130 112 -86C100 -66 70 -62 56 -78C58 -108 48 -130 36 -146Z', R, o()) + K.p('M66 -72C60 -62 50 -60 42 -64C44 -74 52 -80 62 -80Z', P, o(3.4));
  s += K.g(-116, -120, K.p('M-9 -118H9L7 44H-7Z', f('#c98d52'), o()) + K.ro(0, -124, 7, f('#d9402a'), o(3.4)) + K.p('M-12 40H12L10 56H-10Z', f('#dcb35c', '#bbbbbb'), o(3.4)) + K.p('M-12 56C-24 82 -10 100 0 122C10 100 24 82 12 56Z', N, o(3.4)), 1, 4);
  s += K.p('M-34 -180C-70 -176 -104 -164 -128 -148L-122 -96C-104 -84 -80 -78 -66 -84C-56 -110 -48 -128 -34 -140Z', R, o()) + K.p('M-134 -156C-120 -162 -102 -156 -100 -142C-100 -128 -112 -122 -128 -124C-138 -130 -140 -148 -134 -156Z', P, o(3.4)) + K.p('M-120 -146h18M-122 -136h20', 'none', o(3));
  // La tête : le chignon et ses baguettes, un sourcil levé vers le chat.
  s += K.p('M-34 -320L42 -292M40 -326L-28 -290', 'none', K.o(7)) + K.p('M-34 -320L42 -292M40 -326L-28 -290', 'none', K.o(3, '', f('#dcb35c'))) + K.ro(3, -314, 27, N, o()) + K.p('M-56 -240C-60 -290 -30 -304 0 -304S60 -290 56 -240C52 -212 40 -200 0 -200S-52 -212 -56 -240Z', N, o()) + K.p('M-46 -238C-46 -268 -28 -276 0 -276S46 -268 46 -238C46 -206 24 -190 0 -190S-46 -206 -46 -238Z', P, o()) + K.p('M-46 -244C-30 -250 -12 -262 0 -282C12 -262 30 -250 46 -244C44 -282 24 -292 0 -292S-44 -282 -46 -244Z', N, S);
  s += K.p('M-30 -228q10 7 20 0M10 -228h20', 'none', o(4)) + K.ro(24, -224, 5, K.encre, S) + K.p('M-30 -244q9 -5 18 -2M12 -252q10 -7 20 0', 'none', o(3.6)) + K.p('M-2 -222q-4 8 2 10', 'none', o(3)) + (nb ? '' : K.ro(-28, -212, 8, '#ef8d78', 'stroke="none" opacity=".6"') + K.ro(30, -212, 8, '#ef8d78', 'stroke="none" opacity=".6"')) + K.p('M-7 -203q8 -4 15 2', 'none', K.o(4, '', f('#d9402a', '#111111')));
  return s; }
const suite5 = (x, y, r) => etoile(x, y, r, 5, .55);
/** Le chat, assis, quatre pattes pleines d'encre et l'air de rien ; le sol en (0, 0). */
function chat(K) { const nb = K.nb, o = (e = 4) => K.o(e), N = nb ? '#222' : '#1d1a1c', B = '#ffffff', S = 'stroke="none"';
  return K.p('M-34 -8C-74 -4 -78 -44 -60 -62', 'none', K.o(19)) + K.p('M-34 -8C-74 -4 -78 -44 -60 -62', 'none', K.o(11, '', B)) + K.p('M-64 -52L-60 -62', 'none', K.o(12, '', N)) + K.p('M-38 0C-48 -34 -36 -66 -22 -74H22C36 -66 48 -34 38 0Z', B, o()) + K.p('M20 -70C34 -62 40 -44 40 -28C26 -34 18 -52 20 -70Z', N, S) + K.p('M-48 -146L-22 -130H22L48 -146L50 -96C50 -72 26 -62 0 -62S-50 -72 -50 -96Z', B, o()) + K.p('M-48 -146L-22 -130C-26 -112 -40 -106 -50 -108Z', N, S)
    + K.p('M12 -101h18M-30 -101h18', 'none', o(4)) + K.ro(23, -96, 5.4, K.encre, S) + K.ro(-19, -96, 5.4, nb ? '#111' : K.encre, S) + K.p('M-6 -86H6L0 -79Z', nb ? '#111' : '#d9402a', S) + K.p('M0 -79q-4 7 -10 4M0 -79q4 7 10 4M-58 -92l-14 -4M-58 -82l-14 3M58 -92l14 -4M58 -82l14 3', 'none', o(3)) + K.p('M-26 2C-32 -18 -6 -18 -6 2ZM6 2C6 -18 32 -18 26 2Z', N, o(3)) + K.ro(-46, 10, 5, N, S) + K.ro(44, 8, 4, N, S); }

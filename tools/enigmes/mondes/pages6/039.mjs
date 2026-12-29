// LES COMPTES DU CIRQUE — cinq tickets à trous, puis un grand livre sur trois jours : matin + gagné − dépensé = soir, et l'argent du soir est là le lendemain matin. La caisse du dimanche soir est le code du coffre.
// Les pièges : ajouter la remise au lieu de la retirer ; prendre les 50 € donnés pour la dépense ; 50,00 − 12,40 = 38,40 ; repartir de 40 € chaque matin. Le coffre se contrôle : la somme de ses chiffres est écrite dessus.
// Unicité : verifier() refait les cinq tickets et les trois jours à partir des nombres DESSINÉS ; les opérations s'enchaînent dans un seul ordre possible, et la somme des chiffres est relue sur le code trouvé. Aucune des fautes ci-dessus ne donne 19.
import { casesEn, cent, crayon, doux, etoile, exige, oval, prix, RIEN, somme, suite } from '../outils-6-04.mjs';
const JOURS = ['vendredi', 'samedi', 'dimanche'], DEBUT = '40,00', GAGNE1 = '86,50', CONTROLE = 19;
const TICKETS = [ // [jour, gagné ou dépensé, lignes, le mot devant le trou, + (on ajoute tout) ou − (on retire la deuxième ligne de la première)]
  [0, 'dépensé', [['chien loué', '24,90'], ['colle', '6,45'], ['loupe', '3,80']], 'total', '+'],
  [1, 'gagné', [['matinée', '57,80'], ['soirée', '68,45']], 'total', '+'],
  [1, 'dépensé', [['trampoline', '19,95'], ['remise', '3,50']], 'à payer', '−'],
  [2, 'gagné', [['entrées', '112,60'], ['remboursé', '7,85']], 'reste', '−'],
  [2, 'dépensé', [['j’ai donné', '50,00'], ['on m’a rendu', '12,40']], 'payé', '−']];
const eur = (t) => cent(t, { zero: true }), trou = ([, , L, , s]) => { const v = L.map(l => eur(l[1])); return s === '+' ? somme(v) : v[0] - v[1]; };
/** Le grand livre : { matin, gagné, dépensé, soir }, jour par jour. */
const livre = () => { let m = eur(DEBUT); return JOURS.map((_, j) => { const de = (q) => { const L = TICKETS.filter(t => t[0] === j && t[1] === q); exige(L.length === (j || q === 'dépensé' ? 1 : 0), 'un ticket par trou'); return L.length ? trou(L[0]) : eur(GAGNE1); }, r = { matin: m, 'gagné': de('gagné'), 'dépensé': de('dépensé') }; r.soir = r.matin + r['gagné'] - r['dépensé']; m = r.soir; return r; }); };
export default { nom: 'Les comptes du cirque', reponse: '26830', dur: 3, maths: ['problèmes additifs à plusieurs étapes, avec des prix'], mecanisme: 'des tickets à trous et un livre de comptes', monde: 'les coulisses d’un cirque de puces, ampoules, tickets et coffre-fort', source: '6e, chapitre 4',
  police: 'barlow-condensed', polices: ['rye', 'kalam'], C: { encre: '#2a1a3e', rideau: '#b3204d', mur: '#fbe0c8', or: '#f2b33d', ticket: '#fff9ec', acier: '#3d4f7c', puce: '#8fce6a', corr: '#0b7a75' }, NB: { rideau: '#d9d9d9', mur: '#ffffff', or: '#ffffff', ticket: '#ffffff', acier: '#ffffff', puce: '#e0e0e0' },
  consigne: 'Complète les cinq tickets, puis le livre de comptes. L’argent du soir est encore dans la caisse le lendemain matin. La caisse du dimanche soir donne le code du coffre : écris-le.', pouce: 'Une remise, un remboursement : est-ce qu’on les ajoute, ou est-ce qu’on les retire ?',
  verifier: () => { const c = prix(livre()[2].soir).replace(',', ''); exige(somme([...c].map(Number)) === CONTROLE, 'le contrôle du coffre'); exige(c.length === 5, 'cinq chiffres'); return c; },
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, o = K.o, q = crayon(K, 3.4), { F, Fr, Fv, Fq, D, S, O } = q, R = 'rye', H = 'kalam', LIV = livre();
    // ── Les coulisses : un mur de planches, le grand rideau et ses ampoules. ──
    let s = K.fond(c('mur')) + S(K.p(suite(16, i => `M${-10 + i * 72} 100V1300`).join(''), 'none', o(3, '', '#efc9a8')) + K.p(suite(26, i => { const r = K.alea(i + 3); const x = 26 + Math.floor(r(0, 14)) * 72, y = r(200, 1240); return `M${K.n1(x)} ${K.n1(y)}h.1`; }).join(''), 'none', o(8, '', '#e3b48e')) + K.grain(.1, '#7a3d1c'));
    s += F(`M-40 -40H1090V150H1050${suite(7, i => { const x = 1050 - i * 156; return `Q${x - 78} 206 ${x - 156} 150`; }).join('')}V-40Z`, '#b3204d', '#ffffff', 4) + S(K.p(suite(7, i => { const x = 1050 - i * 156; return `M${x - 40} -30Q${x - 50} 90 ${x - 62} 172M${x - 90} -30Q${x - 86} 90 ${x - 92} 176M${x - 126} -30Q${x - 118} 80 ${x - 134} 160`; }).join(''), 'none', o(6, 'opacity=".5"', '#8c1439'))) + D(suite(7, i => { const x = 1050 - i * 156; return `M${x} 150Q${x - 78} 206 ${x - 156} 150`; }).join(''), 8, '#f2b33d', '#999');
    s += suite(7, i => { const x = 1050 - i * 156; return D(`M${x} 150v20`, 5, E) + Fr(x, 178, 11, '#ffe9a0', '#ffffff', 3.2); }).join('') + S(suite(7, i => K.ro(1050 - i * 156, 178, 22, '#ffd75e', `${RIEN} opacity=".3"`)).join(''));
    s += S(K.decor(K.t(529, 97, 'Les comptes du cirque', 72, { F: R, f: '#5c0a26' }))) + K.t(525, 92, 'Les comptes du cirque', 72, { F: R, f: nb ? '#111' : '#fff3d6' });
    s += K.consigne(72, 208, 906, 124, { z: 35, w: 600, lh: 1.14, a: 'center', v: 'center' });
    // ── Les tickets, épinglés : trois, puis deux. ──
    const TX = (i) => 66 + (i % 3) * 312, TY = (i) => 350 + (i / 3 | 0) * 262, W = 294, h = 242;
    s += TICKETS.map((t, i) => { const [j, sens, L, mot] = t, x = TX(i), y = TY(i), bord = `M${x} ${y}H${x + W}V${y + h - 8}` + suite(14, k => `l-10.5 ${k % 2 ? -10 : 10}l-10.5 ${k % 2 ? 10 : -10}`).join('') + 'Z', g = sens === 'gagné';
      let r = S(K.p(bord, '#8a4a2a', `${RIEN} opacity=".28" transform="translate(6 8)"`)) + F(bord, '#fff9ec', '#ffffff', 3.4) + K.r(x, y, W, 46, nb ? '#e4e4e4' : g ? '#f7cf7a' : '#f4a9b4', 0, o(3.4)) + K.t(x + 18, y + 25, `${JOURS[j]}, ${sens}`, 34, { a: 'start', w: 700 });
      const z = L.length > 2 ? 39 : 46, y0 = y + (L.length > 2 ? 70 : 82); L.forEach(([n, v], k) => { r += K.t(x + 18, y0 + k * z, n, 29, { F: H, a: 'start', w: 400 }) + K.t(x + W - 18, y0 + k * z, v, 31, { F: H, a: 'end', w: 700 }); });
      const yb = y + 176; return r + D(`M${x + 14} ${yb - 4}H${x + W - 14}`, 2.6, E, '#777', 'stroke-dasharray="7 7"') + K.t(x + 18, yb + 26, mot, 31, { F: H, a: 'start', w: 700 }) + K.r(x + W - 146, yb + 2, 132, 48, '#ffffff', 7, o(3.4)) + K.corr(K.t(x + W - 80, yb + 27, prix(trou(t)), 33, { F: H, w: 700, f: K.ROUGE })) + Fr(x + W / 2, y - 3, 8, '#b3204d', '#999999', 3); }).join('');
    // ── Le directeur, une puce, et le numéro de la page. ──
    s += K.g(846, 864, puce(K, q), .94) + K.g(957, 672, puceVoltige(K, q), .96);
    // ── Le livre de comptes, ouvert : quatre lignes, trois jours. ──
    const LX = 66, LY = 880, C0 = 282, CW = 212, RH = 66, HH = 50, RANGS = [['le matin, en caisse', 'matin'], ['+ gagné', 'gagné'], ['− dépensé', 'dépensé'], ['= le soir, en caisse', 'soir']];
    s += Fq(LX - 12, LY - 10, 942, HH + 4 * RH + 20, '#7b3f24', 12, '#ffffff', 4.2) + K.r(LX, LY, 918, HH + 4 * RH, nb ? '#fff' : '#fff9ec', 3, o(3.4)) + K.r(LX, LY, 918, HH, nb ? '#e4e4e4' : '#f2b33d', 3, o(3.4)) + K.t(LX + 16, LY + 27, 'en euros', 33, { a: 'start', w: 600 }) + JOURS.map((d, j) => K.t(LX + C0 + CW * (j + .5), LY + 27, d, 36, { w: 700 })).join('');
    s += RANGS.map(([n, k], r) => { const y = LY + HH + r * RH; return (r === 3 ? K.r(LX, y, 918, RH, nb ? '#f0f0f0' : '#fde3ae', 0, RIEN) : '') + K.p(`M${LX} ${y}H${LX + 918}`, 'none', o(r === 3 ? 4.6 : 2.4)) + K.t(LX + 16, y + RH / 2 + 1, n, 35, { a: 'start', w: 600 }) + JOURS.map((_, j) => { const x = LX + C0 + CW * j, donne = j === 0 && r < 2, v = prix(LIV[j][k]); return donne ? K.t(x + CW / 2, y + RH / 2 + 1, v, 42, { w: 700 }) : K.r(x + 25, y + 7, CW - 50, RH - 14, '#ffffff', 7, o(j === 2 && r === 3 ? 5 : 3)) + K.corr(K.t(x + CW / 2, y + RH / 2 + 1, v, 42, { w: 700, f: K.ROUGE })); }).join(''); }).join('') + suite(3, j => K.p(`M${LX + C0 + CW * j} ${LY}V${LY + HH + (j ? 0 : 4 * RH)}`, 'none', o(2.8))).join('');
    // Du soir au matin suivant : une grosse flèche pleine, seule dans sa gouttière (elle remplace le trait entre les colonnes : en pointillé, sur un trait, elle se confondait avec lui).
    s += [0, 1].map(j => { const x = LX + C0 + CW * (j + 1), y0 = LY + HH + 3.5 * RH, y1 = LY + HH + .5 * RH, f = nb ? '#111111' : '#e0561f'; return K.p(`M${x - 22} ${y0}Q${x - 3} ${y0} ${x - 3} ${y0 - 20}V${y1 + 20}Q${x - 3} ${y1} ${x + 6} ${y1}`, 'none', o(8, '', f).replace('stroke-linecap="round"', '')) + K.p(`M${x + 23} ${y1}L${x + 3} ${y1 - 13}V${y1 + 13}Z`, f, RIEN); }).join('');
    // ── Le brouillon, et le coffre où l'on écrit le code. ──
    s += K.r(66, 1224, 382, 266, '#ffffff', 10, o(3, 'stroke-dasharray="11 8"', nb ? '#777' : '#a4623c')) + K.t(84, 1249, 'brouillon', 30, { a: 'start', w: 500, f: nb ? '#555' : '#8a4a2a' });
    s += F('M492 1488V1498H528V1488M930 1488V1498H966V1488', '#2a1a3e') + Fq(466, 1226, 518, 264, '#3d4f7c', 16, '#ffffff', 4.4) + K.r(477, 1237, 496, 242, 'none', 10, o(2.6, '', nb ? '#999' : '#6f83b5')) + suite(4, i => K.ro([491, 959][i % 2], [1252, 1465][i >> 1], 5, nb ? '#111' : '#f2b33d', RIEN)).join('');
    s += K.t(725, 1272, 'le code du coffre', 38, { w: 700, f: nb ? '#111' : '#ffffff' }) + K.t(725, 1444, `Contrôle : la somme des chiffres est ${CONTROLE}.`, 31.5, { w: 600, f: nb ? '#111' : '#ffe08a' });
    const CX = [487, 575, 663, 768, 856]; s += K.t(757, 1364, ',', 74, { w: 700, f: nb ? '#111' : '#ffffff' }) + K.t(953, 1355, '€', 44, { w: 700, f: nb ? '#111' : '#ffffff' });
    return s + casesEn(K, CX.map(x => [x, 1310]), { cote: 82, z: 62, rx: 8 }) + K.pied({ z: 22, w: 500 }); },
  etapes: ['Tickets : 24,90 + 6,45 + 3,80 = 35,15. 57,80 + 68,45 = 126,25. 19,95 − 3,50 = 16,45. 112,60 − 7,85 = 104,75. 50,00 − 12,40 = 37,60.', 'Vendredi soir : 40,00 + 86,50 − 35,15 = 91,35.', 'Samedi soir : 91,35 + 126,25 − 16,45 = 201,15.', 'Dimanche soir : 201,15 + 104,75 − 37,60 = 268,30.', 'Le code est 26830, et 2 + 6 + 8 + 3 + 0 = 19 : le coffre s’ouvre.'] };
/** Le directeur : une vraie puce (tête d'insecte, trompe, antennes à boules, six pattes velues), verte, en haut-de-forme. (0, 0) entre ses pieds, haute de 270 ; il tient le numéro et la difficulté. */
function puce(K, { F, Fr, Fv, D, S, O, T }) { const nb = K.nb, o = K.o, P = '#8fce6a', V = '#4f9440', G = '#ececec', poils = (L) => D(L.map(([x, y, a]) => `M${x} ${y}l${K.n1(9 * Math.cos(a))} ${K.n1(9 * Math.sin(a))}`).join(''), 2.6, K.encre);
  let s = O(oval(0, 0, 110, 9), '#c98f66', 'opacity=".5"');
  // Les grandes pattes arrière, repliées, prêtes à sauter ; les pattes du milieu.
  s += [-1, 1].map(g => T(`M${g * 26} -50L${g * 84} -98L${g * 64} -8L${g * 94} -4`, 10, P, G, 3.2) + poils([[g * 80, -78, g > 0 ? .3 : 2.8], [g * 76, -60, g > 0 ? .3 : 2.8], [g * 72, -42, g > 0 ? .3 : 2.8]])).join('') + T('M44 -84L70 -70L60 -46', 7, P, G, 3) + T('M-44 -84L-66 -66L-58 -44', 7, P, G, 3);
  // Le corps en anneaux, le gilet de parade.
  s += F('M-54 -78C-62 -128 -30 -148 0 -148C30 -148 62 -128 54 -78C50 -40 26 -24 0 -24C-26 -24 -50 -40 -54 -78Z', P, G, 4) + D('M-53 -72Q0 -48 53 -72M-48 -54Q0 -30 48 -54M-34 -37Q0 -18 34 -37', 4.4, V, '#999');
  s += F('M-54 -92C-56 -132 -26 -148 0 -148C26 -148 56 -132 54 -92L22 -74L0 -112L-22 -74Z', '#b3204d', '#ffffff', 3.6) + [-88].map(y => K.ro(0, y, 4, nb ? '#111' : '#f2b33d', RIEN)).join('');
  s += T('M-50 -112L-86 -128L-104 -104', 9, P, G, 3.2) + T('M50 -112L80 -96L58 -78', 9, P, G, 3.2);
  // Les antennes, de part et d'autre du chapeau.
  s += [-1, 1].map(g => D(`M${g * 34} -214C${g * 62} -222 ${g * 78} -244 ${g * 72} -268`, 6, K.encre) + Fr(g * 72, -270, 9, '#f2b33d', '#ffffff', 3)).join('');
  // La tête : large en haut, pointue vers la trompe ; de grands yeux d'insecte, sombres et brillants.
  s += F('M-46 -198C-48 -234 48 -234 46 -198C44 -172 22 -160 9 -152L4 -122H-4L-9 -152C-22 -160 -44 -172 -46 -198Z', P, G, 4) + D('M-7 -146H7M-5 -136H5', 2.6, V, '#777') + [-24, 24].map(x => K.g(x, -194, K.ov(0, 0, 14, 18, nb ? '#333333' : '#3a2466', o(3)) + K.ov(-4, -7, 5, 6, '#ffffff', RIEN) + K.ro(5, 6, 2.6, '#ffffff', RIEN), 1, x > 0 ? 12 : -12)).join('') + S(K.ov(-32, -172, 7, 4, '#f7a8a0', RIEN) + K.ov(32, -172, 7, 4, '#f7a8a0', RIEN));
  s += F('M0 -114L-20 -126V-102ZM0 -114L20 -126V-102Z', '#f2b33d', '#ffffff', 3);
  s += K.g(3, -220, F('M-26 0L-22 -50H22L26 0Z', '#b3204d', '#ffffff', 3.6) + F('M-42 2Q0 14 42 2Q44 -7 26 -7H-26Q-44 -7 -42 2Z', '#b3204d', '#ffffff', 3.6) + F('M-25 -16H25L26 -6H-26Z', '#f2b33d', '#ffffff', 2.6), 1, 6);
  // L'écriteau.
  s += K.g(-116, -66, F(doux([[-52, -46], [52, -46], [52, 50], [-52, 50]], 10), '#fff9ec', '#ffffff', 4) + K.t(0, -10, K.n, 56, { F: 'rye' }) + K.g(-28, 32, K.points(0, 0, { pas: 28, signe: (x, y, p) => K.p(etoile(x, y, 13), p ? (nb ? '#111' : '#b3204d') : '#fff', o(2.4)) })));
  return s; }
/** Une petite voltigeuse, puce orange en tutu, pendue à sa barre par les pattes avant. (0, 0) : le milieu de la barre. */
function puceVoltige(K, { F, Fr, D, T }) { const nb = K.nb, o = K.o, P = '#ff9d4d', G = '#ececec';
  let s = D('M-24 0L-26 -72M24 0L26 -72', 2.4, K.encre) + D('M-30 0H30', 7, '#f2b33d', '#111');
  s += D('M-14 2Q-22 24 -12 40M14 2Q22 24 12 40', 5, K.encre) + D('M-9 88L-20 104L-12 118M9 88L20 104L26 116M-16 70L-29 64M16 70L29 64', 4.6, K.encre);
  s += F(oval(0, 70, 19, 24), P, G, 3) + F('M-20 68Q0 54 20 68Q24 86 31 90Q0 100 -31 90Q-24 86 -20 68Z', '#b98be0', '#ffffff', 3);
  s += D('M-9 22C-16 14 -18 8 -26 10M9 22C16 14 18 8 26 10', 2.8, K.encre) + Fr(-27, 10, 4, '#f2b33d', '#ffffff', 2.2) + Fr(27, 10, 4, '#f2b33d', '#ffffff', 2.2);
  return s + F('M-19 32C-20 16 20 16 19 32C18 44 8 47 4 50L2 60H-2L-4 50C-8 47 -18 44 -19 32Z', P, G, 3) + [-9, 9].map(x => K.ov(x, 33, 5.4, 7, nb ? '#333333' : '#3a2466', RIEN) + K.ro(x - 1.6, 30.4, 1.9, '#ffffff', RIEN)).join(''); }

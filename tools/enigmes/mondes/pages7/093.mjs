// L'UNITÉ COMPOSÉE — cinq questions dans le carnet de bord, dix cadrans : quelle unité pour y répondre ? « Combien de litres en une minute » se lit L/min ; min/L répondrait à la question retournée.
// Le piège : l'unité à l'envers (kg/€ au lieu de €/kg). Les unités retournées sont là, avec leur lettre ; km/h et min/km se guettent l'une l'autre. L/km et €/L ne répondent à aucune question.
// Unicité : chaque question porte ce qu'on cherche et ce qui vaut 1 (données dessinées) ; verifier() en fait l'unité « l'un par l'autre » et exige un seul cadran. Toutes les suites d'erreurs ont été passées au dictionnaire : aucun autre mot.
import { RIEN, crayon, cerne, pastille, seul, signes, suite, titre } from '../outils-7-10.mjs';
const QUESTIONS = [['L', 'min', 'Quel volume d’eau coule en une minute ?'], ['min', 'km', 'Combien de temps pour faire un kilomètre ?'], ['g', 'cm³', 'Quelle est la masse de chaque cm³ de laiton ?'], ['km', 'h', 'Quelle distance parcourt-on en une heure ?'], ['€', 'kg', 'Combien coûte un kilogramme de charbon ?']], CADRANS = [['min/L', 'V', -40], ['g/cm³', 'T', 25], ['km/h', 'O', -65], ['kg/€', 'C', 50], ['min/km', 'E', -10], ['€/kg', 'N', 62], ['L/km', 'A', -28], ['cm³/g', 'S', 38], ['L/min', 'B', -55], ['€/L', 'D', 12]];
const cadran = ([a, b]) => seul(CADRANS, ([u]) => u === a + '/' + b, 'le cadran ' + a + '/' + b);
export default { nom: 'L’unité composée', reponse: 'BETON', dur: 1, maths: ['grandeurs quotients : le sens de km/h, €/kg, g/cm³…'], mecanisme: 'à chaque question son cadran', monde: 'le poste de pilotage d’un zeppelin, et son capitaine teckel, aussi long que l’appareil', source: '4e, chapitre 10',
  police: 'jost', polices: ['federo'], C: { encre: '#2a1420', ciel: '#8fd3e0', ciel2: '#c4ebee', nuage: '#ffffff', acajou: '#8a2f3c', acajou2: '#6f2230', laiton: '#e8b44c', laiton2: '#b97f28', creme: '#fff6df', poil: '#c9743a', poil2: '#f0c08a', veste: '#23576b', corr: '#c3123a' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', nuage: '#ffffff', acajou: '#ffffff', acajou2: '#e4e4e4', laiton: '#ffffff', laiton2: '#cccccc', creme: '#ffffff', poil: '#d8d8d8', poil2: '#ffffff', veste: '#ffffff' },
  consigne: 'Dans quelle unité répond-on à chaque question ? Écris la lettre du bon cadran.',
  pouce: '« 90 km/h » se dit : 90 kilomètres PAR heure, donc en UNE heure.',
  verifier: () => QUESTIONS.map(q => cadran(q)[1]).join(''),
  marque: (K, i) => pastille(K, 0, 0, i + 1, 28, { f: K.c('laiton'), z: 36, dy: 2 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4.4), { F, Fr, Fv, Fq, D, C } = cr, CL = nb ? '#111' : c('creme');
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#6fc3d6'], [.34, '#cdeff0']]));
    // ── La baie vitrée : des nuages, un confrère au loin, les montants de laiton. ──
    const nuage = (x, y, k) => K.g(x, y, K.p('M-90 30C-126 30 -126 -14 -90 -16C-88 -52 -34 -62 -18 -34C4 -66 62 -54 60 -16C100 -22 112 30 76 30Z', c('nuage'), nb ? K.o(4, '', '#bbbbbb') : `${RIEN} opacity=".85"`), k);
    s += nuage(890, 312, .8) + nuage(80, 372, .8) + C(nuage(560, 20, .6));
    // ── Le titre, le numéro dans un hublot, trois hélices. ──
    s += titre(K, 66, 97, 'L’unité composée', 94, { F: 'federo', a: 'start', f: c('acajou'), bord: c('creme'), be: 16 });
    s += Fr(916, 96, 58, c('laiton')) + Fr(916, 96, 43, '#ffffff', '#ffffff', 4) + suite(8, i => { const a = i * Math.PI / 4; return K.ro(916 + 50.5 * Math.cos(a), 96 + 50.5 * Math.sin(a), 3.6, E, RIEN); }).join('') + K.t(916, 98, K.n, 52, { w: 700 });
    s += K.consigne(66, 160, 918, 104, { z: 42, w: 500, lh: 1.16 });
    s += signes(K, 808, 48, 40, (p) => K.g(0, 0,  F('M0 0C-8 -14 -8 -26 0 -32C8 -26 8 -14 0 0C14 -8 26 -8 32 0C26 8 14 8 0 0C8 14 8 26 0 32C-8 26 -8 14 0 0C-14 8 -26 8 -32 0C-26 -8 -14 -8 0 0Z', p ? c('acajou') : c('creme'), p ? '#555555' : '#ffffff', 3.4) + Fr(0, 0, 6, c('laiton'), '#ffffff', 3), .58), true);
    // ── Le tableau de bord d'acajou. ──
    s += Fq(-40, 470, 1130, 1200, c('acajou'), 0) + C(suite(5, i => K.p(`M-30 ${620 + i * 190}C250 ${590 + i * 190} 640 ${670 + i * 190} 1090 ${610 + i * 190}`, 'none', K.o(5, 'opacity=".6"', c('acajou2')))).join('')) + Fq(-40, 462, 1130, 24, c('laiton'), 0);
    // ── Le carnet de bord : un exemple, cinq questions. ──
    s += (nb ? '' : K.g(6, 9, K.r(60, 526, 930, 402, '#000000', 16, `${RIEN} opacity=".25"`))) + Fq(60, 526, 930, 402, c('creme'), 16) + D('M60 590H990', 3.4);
    s += K.t(96, 560, 'Exemple : « Combien de tours en une minute ? », en tours/min.', 36, { w: 500, a: 'start', i: true, q: 'textLength="862" lengthAdjust="spacingAndGlyphs"' });
    s += QUESTIONS.map(([, , q], i) => { const y = 626 + i * 65; return (i ? D(`M150 ${y - 33}H960`, 2, '#d9c9a4', '#cccccc') : '') + pastille(K, 106, y, i + 1, 27, { f: c('laiton'), z: 39, dy: 2 }) + K.t(152, y + 1, q, 40, { w: 500, a: 'start' }) + ''; }).join('');
    s += K.g(525, 468, teckel(K, cr));
    // ── Dix cadrans. ──
    s += CADRANS.map(([u, l, a], i) => { const x = 142 + (i % 5) * 191.5, y = 1032 + Math.floor(i / 5) * 196, bon = QUESTIONS.some(q => cadran(q)[1] === l), t = (g) => (g - 90) * Math.PI / 180; let g = Fr(x, y, 90, c('laiton'), '#dddddd') + Fr(x, y, 78, '#ffffff', '#ffffff', 4);
      g += suite(9, k => { const z = t(-80 + k * 20), r = k % 4 ? 64 : 58; return D(`M${(x + r * Math.cos(z)).toFixed(1)} ${(y + r * Math.sin(z)).toFixed(1)}L${(x + 72 * Math.cos(z)).toFixed(1)} ${(y + 72 * Math.sin(z)).toFixed(1)}`, k % 4 ? 2.6 : 4); }).join('') + D(`M${x} ${y - 12}L${(x + 44 * Math.cos(t(a))).toFixed(1)} ${(y - 12 + 40 * Math.sin(t(a))).toFixed(1)}`, 5.6, '#d23b3b', '#111111') + K.ro(x, y - 12, 7.5, E, RIEN);
      return g + K.t(x, y + 17, u, 37, { w: 600, ls: -.5 }) + (bon ? cerne(K, `M${x - 90} ${y}a90 90 0 1 0 180 0a90 90 0 1 0 -180 0Z`, 8) : '') + Fr(x, y + 72, 30, c('creme'), '#ffffff', 4) + K.t(x, y + 74, l, 39, { w: 700, f: bon && K.sol ? K.ROUGE : E }); }).join('');
    s += K.cases(1390, { cote: 100, jeu: 56, rx: 12, z: 76, marque: 26 });
    return s + K.pied({ w: 500, z: 21, f: CL }); },
  etapes: ['« L/min » se lit « litres par minute » : combien de litres en UNE minute (B). « min/km » : combien de minutes pour UN kilomètre (E). « g/cm³ » : combien de grammes pour UN cm³ (T). « km/h » : combien de kilomètres en UNE heure (O). « €/kg » : combien d’euros pour UN kilogramme (N).', 'À l’envers, min/L dirait combien de minutes il faut pour un litre : c’est une autre question. Le mot est BETON.'] };
/** Le capitaine, couché en travers du tableau : la tête à gauche, 900 de long ; le bord du tableau en y = 0. */
function teckel(K, { F, Fr, Fv, Fq, D, C, T }) { const c = K.c, nb = K.nb, E = K.encre, P = c('poil'), P2 = c('poil2'), V = c('veste'), L = c('laiton'); let s = '';
  // La queue, l'arrière-train, les pattes qui pendent.
  s += T('M356 -70C410 -84 430 -120 436 -156', 15, P, '#d8d8d8', 4.4);
  s += F('M-190 -4C-214 -40 -206 -96 -160 -106C-40 -120 200 -120 318 -106C378 -98 392 -40 366 -4Z', P, '#d8d8d8', 5);
  s += F('M-196 -4C-216 -44 -204 -98 -160 -106C-40 -120 170 -120 268 -110C282 -80 282 -34 268 -4Z', V, '#ffffff', 5) + D('M252 -111C266 -80 266 -34 252 -4', 7, L, '#999999');
  s += suite(7, i => K.ro(-116 + i * 54, -30, 7.5, L, K.o(3.4))).join('') + D('M-140 -58C-20 -70 130 -70 244 -58', 3, '#173f4e', '#999999');
  s += F('M268 -20C300 -30 352 -24 352 10V34C352 52 312 52 308 34C304 22 280 16 268 6Z', P, '#d8d8d8') + D('M322 30v14M338 30v14', 3.4);
  s += [[-150, 0], [-92, 6]].map(([x, y]) => F(`M${x - 22} ${-26 + y}H${x + 22}V${26 + y}C${x + 22} ${48 + y} ${x - 22} ${48 + y} ${x - 22} ${26 + y}Z`, V, '#ffffff') + F(`M${x - 25} ${14 + y}H${x + 25}V${30 + y}C${x + 25} ${54 + y} ${x - 25} ${54 + y} ${x - 25} ${30 + y}Z`, P, '#d8d8d8') + D(`M${x - 8} ${32 + y}v14M${x + 9} ${32 + y}v14`, 3.4)).join('');
  // L'écharpe au vent, la tête de profil, le casque de cuir et ses lunettes.
  s += F('M-196 -112C-150 -92 -150 -40 -184 -24C-216 -36 -232 -76 -226 -106Z', '#e2584b', '#cccccc') + F('M-172 -96C-120 -132 -70 -110 -30 -134C-34 -106 -60 -96 -44 -84C-90 -80 -130 -70 -166 -72Z', '#e2584b', '#cccccc');
  s += F('M-232 -170C-196 -174 -160 -146 -164 -104C-168 -66 -206 -50 -246 -56C-290 -60 -344 -60 -382 -74C-402 -82 -400 -108 -380 -112C-344 -118 -312 -126 -292 -146C-276 -162 -256 -170 -232 -170Z', P, '#d8d8d8', 5) + F('M-396 -96C-360 -92 -318 -92 -286 -84C-270 -70 -256 -62 -240 -56C-290 -58 -344 -60 -382 -74C-394 -78 -398 -86 -396 -96Z', P2, '#ffffff', 3.6);
  s += Fv(-388, -106, 15, 12, E, '#111111', 3) + D('M-384 -84C-360 -78 -330 -78 -306 -86', 4);
  s += F('M-300 -140C-296 -186 -258 -206 -220 -202C-176 -198 -152 -160 -156 -118C-190 -124 -214 -140 -232 -158C-256 -156 -280 -150 -300 -140Z', c('acajou2'), '#bbbbbb') + F('M-212 -142C-186 -150 -160 -128 -156 -92C-152 -60 -166 -30 -184 -32C-206 -34 -222 -66 -224 -96C-226 -118 -224 -138 -212 -142Z', '#a4552a', '#bbbbbb');
  s += Fr(-276, -122, 19, '#ffffff', '#ffffff', 4) + K.ro(-282, -120, 9, E, RIEN) + K.ro(-279, -124, 3.2, '#ffffff', RIEN) + D('M-296 -138Q-278 -146 -258 -134', 5);
  s += D('M-300 -164L-212 -186', 9, E) + K.g(-262, -176, Fv(-20, 4, 24, 19, L, '#ffffff', 4) + Fv(-20, 4, 15, 11, '#dff5f7', '#ffffff', 3) + Fv(26, -8, 22, 18, L, '#ffffff', 4) + Fv(26, -8, 13, 10, '#dff5f7', '#ffffff', 3), 1, -6);
  return s; }

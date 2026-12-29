// DIVISIONS CROISÉES — cinq wagonnets, cinq quotients de relatifs. Chaque quotient a sa voie ; on la suit au crayon, de pont en pont, jusqu'à une lettre.
// Les pièges : (−36) : 4 = 9, (−42) : (−7) = −6 : la voie de l'opposé existe toujours, et mène ailleurs.
// Unicité : les voies sont une tresse (à chaque étage, des voisines se croisent) ; verifier() refait la tresse DESSINÉE, exige huit voies vers huit lettres, puis lit celle du quotient. Les 32 mélanges avec l'opposé ne donnent aucun autre mot.
import { RIEN, crayon, exige, lire, n1, nb as ecris, suite } from '../outils-7-01.mjs';
const WAGONS = ['(−36) : 4', '(−45) : (−5)', '36 : (−9)', '(−42) : (−7)', '72 : (−9)'], VOIES = [-9, -8, -6, -4, 4, 6, 8, 9], LETTRES = { '-9': 'H', 9: 'A', '-4': 'R', 6: 'P', '-8': 'E', 4: 'T', '-6': 'M', 8: 'U' };
const ETAGES = [[[0, 1], [2, 3], [5, 6]], [[1, 2], [4, 5], [6, 7]], [[0, 1], [3, 4], [5, 6]], [[2, 3], [4, 5], [6, 7]], [[1, 2], [3, 4]]], X = (k) => 122.5 + k * 115, Y0 = 768, PASY = 82;
/** Pour chaque voie, la colonne qu'elle occupe à chaque étage, du haut en bas. */
const tresse = () => { let ordre = VOIES.map((v, i) => i); const C = VOIES.map((v, i) => [i]); for (const E of ETAGES) { ordre = [...ordre]; for (const [a, b] of E) [ordre[a], ordre[b]] = [ordre[b], ordre[a]]; ordre.forEach((v, col) => C[v].push(col)); } return C; };
export default { nom: 'Divisions croisées', reponse: 'HARPE', dur: 2, maths: ['diviser deux nombres relatifs'], mecanisme: 'le quotient choisit la voie à suivre', monde: 'la gare de triage d’une mine de sel rose, une chèvre gourmande au fond', source: '4e, chapitre 1',
  police: 'zen-maru-gothic', polices: ['alfa-slab-one'], C: { encre: '#1d2547', sel: '#ffd9cc', sel2: '#f6b9a6', blanc: '#fffaf6', rail: '#27336b', bois: '#d99a78', turq: '#1b7d85', jaune: '#ffd04a', corr: '#c8174f' },
  NB: { sel: '#ffffff', sel2: '#ffffff', blanc: '#ffffff', rail: '#111111', bois: '#c4c4c4', turq: '#dddddd', jaune: '#ffffff' },
  consigne: 'Calcule chaque quotient. Pars du panneau qui porte ce nombre et suis sa voie, sans jamais en changer. Écris la lettre d’arrivée.',
  pouce: 'Le quotient de deux relatifs suit la même règle des signes que leur produit.',
  verifier: () => { const T = tresse(); exige(new Set(T.map(t => t.at(-1))).size === 8, 'deux voies au même quai'); return WAGONS.map(w => { const v = lire(w), i = VOIES.indexOf(v); exige(i >= 0 && VOIES.includes(-v), 'voie ' + v); return LETTRES[v]; }).join(''); },
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#fff' : K.c('turq'), K.o(3.4)) + K.t(0, -2, i + 1, 38, { w: 900, f: K.nb ? '#111' : '#fff' }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, A = 'alfa-slab-one', { F, Fr, Fq, C, D } = crayon(K, 4.5), bons = WAGONS.map(lire), T = tresse();
    let s = K.fond(c('sel'));
    // ── La voûte de sel : de grandes facettes, des cristaux dans les coins. ──
    const facettes = [['M-40 -40H300L180 120L-40 220Z', '#ffe6dc'], ['M300 -40H700L620 90L180 120Z', '#fccfbf'], ['M700 -40H1090V160L900 60L620 90Z', '#ffe3d8'], ['M-40 220L180 120L240 400L-40 520Z', '#fccfbf'], ['M620 90L900 60L1090 160V420L820 330Z', '#fac6b4'], ['M180 120L620 90L820 330L520 460L240 400Z', '#ffddd1'], ['M-40 520L240 400L520 460L420 700H-40Z', '#ffe3d8'], ['M520 460L820 330L1090 420V700H420Z', '#fccfbf']];
    s += C(facettes.map(([d, f]) => K.p(d, f, RIEN)).join(''));
    s += K.t(66, 102, 'Divisions croisées', 80, { F: A, a: 'start', f: nb ? '#111' : c('rail') });
    s += K.points(862, 60, { pas: 40, signe: (x, y, p) => K.p(`M${x} ${y - 17}l15 11v14l-15 11l-15 -11v-14Z`, p ? (nb ? '#555' : c('turq')) : '#fff', K.o(3)) }) + K.t(944, 118, K.n, 52, { F: A, f: nb ? '#111' : c('rail') });
    s += K.consigne(66, 156, 918, 166, { z: 42, w: 700, lh: 1.24, ls: -.6, v: 'center' });
    // ── Les wagonnets et la chèvre. ──
    s += WAGONS.map((w, i) => { const x = i === 4 ? 66 : 66 + (i % 2) * 322, y = 344 + Math.floor(i / 2) * 118; return wagonnet(K, x, y, i + 1, w, i); }).join('');
    s += C(K.ov(850, 700, 150, 18, '#e8a58f', RIEN)) + K.g(850, 698, chevre(K));
    // ── Le sol de la gare, les huit voies et leurs ponts. ──
    s += Fq(-40, 700, 1130, 920, c('blanc'), 0) + C(K.p('M-40 1290L300 1170L620 1230L1090 1130V1620H-40Z', '#ffeee7', RIEN));
    const chemin = (t) => `M${X(t[0])} ${Y0 - 8}V${Y0 + 12}` + t.slice(1).map((k, e) => { const y = Y0 + 12 + e * PASY; return k === t[e] ? `V${y + PASY}` : `C${n1(X(t[e]))} ${y + PASY * .52} ${n1(X(k))} ${y + PASY * .48} ${n1(X(k))} ${y + PASY}`; }).join('') + `V${Y0 + 12 + 5 * PASY + 18}`;
    const voie = (t) => { const d = chemin(t), q = 'stroke-linecap="butt"'; return `<path d="${d}" fill="none" stroke="${c('blanc')}" stroke-width="50"/><path d="${d}" fill="none" stroke="${c('bois')}" stroke-width="40" stroke-dasharray="7 12"/><path d="${d}" fill="none" stroke="${c('rail')}" stroke-width="25"/><path d="${d}" fill="none" stroke="${c('blanc')}" stroke-width="13"/><path d="${d}" fill="none" stroke="${c('bois')}" stroke-width="13" stroke-dasharray="7 12"/>`; };
    s += T.map(voie).join('') + K.corr(T.map((t, i) => bons.includes(VOIES[i]) ? `<path d="${chemin(t)}" fill="none" stroke="${K.ROUGE}" stroke-width="8" opacity=".9"/>` : '').join(''));
    s += T.map((t, i) => { const v = VOIES[i], x = X(t[0]), z = X(t.at(-1)), y = Y0 + 12 + 5 * PASY + 46; return F(`M${x - 46} ${Y0}V${Y0 - 34}Q${x - 46} ${Y0 - 60} ${x} ${Y0 - 60}T${x + 46} ${Y0 - 34}V${Y0}Z`, c('jaune')) + K.t(x, Y0 - 29, ecris(v), 46, { w: 900 }) + Fr(z, y, 34, '#ffffff') + K.t(z, y - 2, LETTRES[v], 48, { w: 900 }) + (bons.includes(v) ? K.corr(K.ro(z, y, 38, 'none', K.o(7, '', K.ROUGE))) : ''); }).join('');
    // ── Les cases : cinq bennes de sel. ──
    s += K.cases(1356, { cote: 110, jeu: 52, z: 84, marque: 30, dessin: (x, y, k) => F(`M${x - 18} ${y - 2}H${x + k + 18}L${x + k + 8} ${y + k + 10}H${x - 8}Z`, c('rail'), '#ffffff') + K.r(x, y, k, k, '#ffffff', 6, K.o(3.6)) });
    return s + K.pied({ z: 22, w: 700 }); },
  etapes: ['Même règle que pour le produit : signes contraires, quotient négatif ; même signe, quotient positif.', '(−36) : 4 = −9 (H). (−45) : (−5) = 9 (A). 36 : (−9) = −4 (R). (−42) : (−7) = 6 (P). 72 : (−9) = −8 (E).', 'On contrôle par le produit : (−9) × 4 = −36. Au bout des rails, une HARPE.'] };
/** Un wagonnet : la benne et son calcul, deux roues, un tas de sel. */
function wagonnet(K, x, y, n, t, i) { const nb = K.nb, c = K.c, { F, Fr, D, C } = crayon(K, 4), w = 304, B = nb ? '#ffffff' : '#fff6f1';
  return F(`M${x + 34} ${y + 24}L${x + 62} ${y + 4}L${x + 92} ${y + 12}L${x + 128} ${y - 8}L${x + 168} ${y + 10}L${x + 206} ${y - 2}L${x + 240} ${y + 12}L${x + 272} ${y + 24}Z`, B) + D(`M${x + 62} ${y + 4}L${x + 80} ${y + 24}M${x + 128} ${y - 8}L${x + 118} ${y + 24}M${x + 128} ${y - 8}L${x + 150} ${y + 24}M${x + 206} ${y - 2}L${x + 196} ${y + 24}`, 2.6, '#e9a08a', '#999999')
    + [70, 234].map(d => Fr(x + d, y + 92, 17, c('rail'), '#dddddd') + Fr(x + d, y + 92, 5, '#fff')).join('') + F(`M${x} ${y + 22}H${x + w}L${x + w - 18} ${y + 84}H${x + 18}Z`, c('turq'), '#ffffff') + Fr(x + 40, y + 52, 22, c('jaune')) + K.t(x + 40, y + 50, n, 36, { w: 900, halo: nb ? '#fff' : c('jaune'), he: 1 }) + K.t(x + 178, y + 51, t, 39, { w: 700, f: nb ? '#111' : '#ffffff', ls: -1 }); }
/** La chèvre mineur : casque à lampe, salopette, un cristal de sel à lécher. Ses sabots en (0, 0), haute de 350. */
function chevre(K) { const nb = K.nb, c = K.c, { F, Fr, Fv, Fq, D, C } = crayon(K, 4.5), P = nb ? '#ffffff' : '#f7f1e6', S = nb ? '#dddddd' : '#c9b79c', B = nb ? '#eeeeee' : '#3d62b5';
  let s = [-1, 1].map(g => F(`M${g * 34 - 22} -30H${g * 34 + 22}V-12H${g * 34 - 22}Z`, P) + F(`M${g * 34 - 26} -14H${g * 34 + 26}L${g * 34 + 22} 2H${g * 34 - 22}Z`, nb ? '#777' : '#5a4636', '#777777')).join('');
  s += F('M-66 -160C-92 -96 -84 -26 -58 -24H58C84 -26 92 -96 66 -160Z', B) + D('M0 -76V-26', 4) + F('M-66 -160C-40 -186 40 -186 66 -160C70 -146 74 -138 76 -128Q0 -108 -76 -128C-74 -138 -70 -146 -66 -160Z', P) + Fq(-42, -128, 84, 48, B, 6, '#eeeeee') + D('M-42 -124L-52 -162M42 -124L52 -162', 9, nb ? '#111' : '#1d2547') + Fr(-34, -118, 6, c('jaune'), '#ffffff', 3) + Fr(34, -118, 6, c('jaune'), '#ffffff', 3);
  // Les cornes, les oreilles, la tête.
  s += [-1, 1].map(g => F(`M${g * 26} -296C${g * 34} -344 ${g * 66} -362 ${g * 92} -340C${g * 74} -338 ${g * 62} -320 ${g * 58} -286Z`, S, '#dddddd') + D(`M${g * 40} -322l${g * 20} 8M${g * 56} -340l${g * 12} 14`, 3) + F(`M${g * 48} -262C${g * 76} -286 ${g * 112} -272 ${g * 116} -246C${g * 92} -238 ${g * 66} -240 ${g * 48} -248Z`, P) + F(`M${g * 60} -258C${g * 78} -270 ${g * 96} -264 ${g * 102} -252C${g * 88} -248 ${g * 72} -250 ${g * 60} -258Z`, nb ? '#fff' : '#f3b3a6')).join('');
  s += F('M-24 -186C-26 -158 -20 -138 -13 -120L-8 -130L-1 -98L7 -130L13 -120C20 -138 26 -158 24 -186Z', S, '#c9c9c9') + D('M-12 -160L-8 -138M0 -162V-124M12 -160L8 -138', 3, '#8a7657', '#555555');
  s += F('M-52 -276C-54 -240 -44 -216 -36 -196C-32 -176 -20 -166 0 -166S32 -176 36 -196C44 -216 54 -240 52 -276C40 -304 -40 -304 -52 -276Z', P);
  s += [-1, 1].map(g => Fv(g * 27, -250, 14, 16, nb ? '#fff' : '#ffd04a', '#ffffff', 3.6) + K.r(g * 27 - 9, -254, 18, 8, K.encre, 3, RIEN)).join('') + D('M-10 -204l5 6M10 -204l-5 6M0 -192v8', 4);
  // Une patte sur la hanche ; l'autre porte, à plat, un cube de sel déjà croqué. Des miettes au menton.
  s += F('M-68 -150C-104 -140 -112 -104 -100 -72L-78 -74C-84 -100 -74 -112 -58 -118Z', P) + F('M-104 -78h30v14h-30Z', nb ? '#777' : '#5a4636', '#777777');
  s += F('M60 -148C82 -140 86 -124 92 -112L118 -112V-94H84C70 -98 56 -112 52 -126Z', P) + F('M70 -114H124V-98H70Z', nb ? '#777' : '#5a4636', '#777777');
  s += F('M96 -160L108 -172H134L122 -160Z', nb ? '#fff' : '#fff6f1', '#ffffff', 4) + F('M122 -160L134 -172V-126L122 -114Z', nb ? '#ddd' : '#f3a894', '#dddddd', 4) + F('M74 -114V-140Q84 -138 85 -147Q95 -146 96 -160H122V-114Z', nb ? '#fff' : '#ffd8cc', '#ffffff', 4) + D('M84 -124h8M104 -146h8M106 -126h7', 3, '#d98872', '#888888');
  s += D('M-14 -186Q0 -174 14 -186', 4.5) + D('M22 -184l5 -3M28 -172l6 2M18 -172l2 5', 5, '#e08f78', '#777777');
  // Le casque et sa lampe.
  s += F('M-54 -274C-56 -326 56 -326 54 -274Z', c('jaune')) + F('M-64 -276H64V-264H-64Z', c('jaune'), '#dddddd') + C(`<circle cx="0" cy="-290" r="40" fill="${K.degrade('lampe', [[0, '#fffbe0', .95], [1, '#fffbe0', 0]], 'rond')}"/>`) + Fr(0, -290, 15, '#ffffff');
  return s; }

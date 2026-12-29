// LA FOIRE AUX PULLS — un diagramme en barres dont l'axe n'écrit que 0, 20, 40, 60 : quatre intervalles pour 20 pulls, donc une graduation vaut 5. On lit chaque barre, on trouve le pull qui porte ce nombre, on écrit sa lettre.
// Les pièges : une graduation comptée pour 1 (23 au lieu de 35, 42 au lieu de 50) ou pour 10 (30 au lieu de 15 ou de 25, 20 au lieu de 10) ; ces quatre nombres-là sont tricotés sur les pulls en trop.
// Unicité : verifier() relit la HAUTEUR DESSINÉE de chaque barre et exige un seul pull de ce nombre. Les erreurs mêlées n'écrivent aucun autre mot (essayées au dictionnaire).
import { RIEN, crayon, etoile, exige, oeil, pastille, semis, seul, signes, suite, titre, unique } from '../outils-6-19.mjs';
const X0 = 172, Y0 = 872, U = 7.4, VENTES = [35, 15, 50, 25, 45, 10], haut = (v) => Y0 - v * U, XB = (i) => X0 + 16 + i * 92;
const PULLS = [[50, 'N'], [23, 'O'], [10, 'E'], [42, 'U'], [35, 'C'], [30, 'A'], [45, 'R'], [15, 'I'], [20, 'L'], [25, 'T']];
/** Ce qu'on lit : la graduation que touche le haut de la barre. L'axe porte un trait tous les 5. */
const lu = (v) => { const g = (Y0 - haut(v)) / (5 * U); exige(Math.abs(g - Math.round(g)) < 1e-6, 'une barre entre deux graduations'); return Math.round(g) * 5; };
const lettre = (v) => seul(PULLS, p => p[0] === lu(v), 'le pull')[1];
export default { nom: 'La foire aux pulls', reponse: 'CINTRE', dur: 1, maths: ['lire un diagramme en barres, trouver ce que vaut une graduation'], mecanisme: 'une barre, un pull à son nombre', monde: 'une foire aux pulls moches un soir de neige, tenue par un yéti frileux', source: '6e, chapitre 19',
  police: 'baloo-2', polices: ['pixelify-sans', 'rubik'], C: { encre: '#16203f', nuit: '#22356e', nuit2: '#1a2a59', neige: '#eef6fc', rouge: '#d93a3f', vert: '#2f8f62', moutarde: '#f4bb3c', bleu: '#5aa9d6', creme: '#fff8e8', peau: '#a9d3ea', corr: '#d10f6a' },
  NB: { nuit: '#ffffff', nuit2: '#ffffff', neige: '#ffffff', rouge: '#c9c9c9', vert: '#b9b9b9', moutarde: '#ececec', bleu: '#d9d9d9', creme: '#ffffff', peau: '#e4e4e4' },
  consigne: 'Combien de pulls chaque stand a-t-il vendus ? Lis sa barre, trouve le pull qui porte ce nombre et écris sa lettre.', pouce: 'De 0 à 20, combien d’intervalles ? Alors, combien de pulls pour un seul ?',
  verifier: () => { unique(PULLS.map(p => p[0]), 'pull'); unique(VENTES, 'vente'); return VENTES.map(lettre).join(''); },
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#fff' : K.P.C.moutarde, K.o(3.4)) + K.t(0, 1, i + 1, 36, { w: 700, F: 'rubik' }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'pixelify-sans', P = crayon(K, 4), { A, F, Fr, Fq, D, O, C } = P, tons = ['rouge', 'vert', 'moutarde', 'bleu'].map(c);
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#182650'], [.6, '#2d478c'], [1, '#22356e']]));
    s += C(semis(90, -10, 60, 1070, 900, 46, 7, [[300, 262, 260], [560, 262, 220], [780, 232, 160]]).map(([x, y, q]) => K.ro(x, y, 2 + q * 4.5, '#ffffff', `${RIEN} opacity="${.45 + q * .4}"`)).join(''));
    // ── La guirlande et le titre, tricoté. ──
    s += D('M-30 20Q250 66 525 34T1080 24', 4, nb ? '#111' : '#0e1838') + suite(13, i => { const x = 30 + i * 82, y = 36 + 12 * Math.sin(i * .62); return K.g(x, y, Fq(-6, 0, 12, 10, '#56628c', 2, '#ffffff', 3) + F('M-9 10C-18 26 -8 40 0 40S18 26 9 10Z', tons[i % 4], '#ffffff', 3), 1, (i % 3 - 1) * 8); }).join('');
    s += titre(K, 66, 134, 'La foire aux pulls', 89, { F: G, w: 700, a: 'start', f: '#fff8e8', ombre: '#d93a3f', dx: 5, dy: 7, be: 2 });
    s += K.g(930, 130, K.p(etoile(0, 0, 58, 6, .82, -90), nb ? '#fff' : c('moutarde'), K.o(4)) + K.t(0, 3, K.n, 46, { w: 800 }));
    s += K.consigne(66, 184, 918, 164, { z: 42, w: 600, lh: 1.14, v: 'center', f: nb ? '#111' : '#fff8e8' });
    s += signes(K, 862, 312, 52, p => flocon(K, p));
    // ── Le panneau des ventes : l'axe, ses graduations, six barres tricotées. ──
    const h60 = haut(60);
    s += C(K.r(78, 362, 688, 596, '#0e1838', 20, `${RIEN} opacity=".45"`)) + Fq(66, 350, 688, 596, c('creme'), 20);
    s += K.t(X0 + 20, 384, 'nombre de pulls vendus', 36, { a: 'start', w: 600 });
    s += suite(13, i => { const v = i * 5, y = haut(v), g = v % 20 === 0; return K.p(`M${X0} ${y}H738`, 'none', K.o(g ? 3.2 : 2, '', g ? (nb ? '#777' : '#9aa7c8') : (nb ? '#bdbdbd' : '#d3d6e2'))) + K.p(`M${X0 - (g ? 15 : 9)} ${y}H${X0}`, 'none', K.o(g ? 4.4 : 3)) + (g ? K.t(X0 - 21, y + 2, v, 38, { a: 'end', w: 700 }) : ''); }).join('');
    s += VENTES.map((v, i) => { const x = XB(i), y = haut(v), w = 70, m = K.motif('maille', 14, 20, `<path d="M0 0L7 8L14 0V7L7 15L0 7Z" fill="${nb ? '#ffffff' : '#a88bdc'}"/>`); return K.r(x, y, w, Y0 - y, nb ? '#cfcfcf' : '#7a57b8', 0, RIEN) + K.r(x, y, w, Y0 - y, m, 0, RIEN) + K.p(`M${x} ${Y0}V${y}H${x + w}V${Y0}`, 'none', K.o(4.6)) + K.g(x + w / 2, Y0 + 36, this.marque(K, i)) + K.corr(K.r(x + w / 2 - 30, y - 46, 60, 42, '#fff', 9, K.o(3.4, '', K.ROUGE)) + K.t(x + w / 2, y - 23, v, 36, { w: 700, f: K.ROUGE })); }).join('');
    s += K.p(`M${X0} ${Y0}V${h60 - 28}m-10 14l10 -14l10 14`, 'none', K.o(5)) + K.p(`M${X0} ${Y0}H742`, 'none', K.o(6)) + K.t(120, Y0 + 38, 'stand', 36, { w: 600 });
    // ── Le yéti. ──
    s += C(K.p('M700 960Q880 916 1090 944V1000H700Z', '#dcebf7', RIEN)) + K.g(892, 942, yeti(K, P), .97);
    // ── La neige, l'étendage et ses dix pulls. ──
    s += A('M-40 952Q240 934 525 952T1090 944V1640H-40Z', c('neige'), '#ffffff') + D('M-40 952Q240 934 525 952T1090 944', 4);
    s += [974, 1146].map((y, r) => D(`M-30 ${y - 6}Q525 ${y + 14} 1080 ${y - 6}`, 4.4) + suite(5, j => { const i = r * 5 + j, [n, l] = PULLS[i], x = 156 + j * 184.5, bon = VENTES.some(v => lettre(v) === l); return K.g(x, y + 4 + 6 * Math.sin((x / 1050) * Math.PI), pull(K, P, i, n, l, tons) + (bon ? K.corr(K.ro(0, 130, 32, 'none', K.o(8, '', nb ? '#555' : K.ROUGE))) : '')); }).join('')).join('');
    s += K.cases(1376, { cote: 108, jeu: 42, z: 82, marque: 30, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 16, K.o(5)) });
    return s + K.pied({ z: 21, w: 600 }); },
  etapes: ['De 0 à 20, il y a quatre intervalles, et 20 : 4 = 5. Une graduation vaut 5 pulls, pas 1 !', 'Stand 1 : 20 + 3 × 5 = 35, C. Stand 2 : 3 × 5 = 15, I. Stand 3 : 40 + 2 × 5 = 50, N.', 'Stand 4 : 20 + 5 = 25, T. Stand 5 : 40 + 5 = 45, R. Stand 6 : 2 × 5 = 10, E.', 'Un pull aussi moche se garde bien au chaud, au fond de l’armoire, sur un CINTRE.'] };
/** La difficulté : un flocon, blanc ou plein. */
const flocon = (K, plein) => K.ro(0, 0, 18, plein ? (K.nb ? '#111' : '#d93a3f') : '#fff', K.o(3.4)) + K.p('M0 -10V10M-8.7 -5L8.7 5M-8.7 5L8.7 -5', 'none', K.o(3, '', plein ? '#fff' : K.encre));
/** Un pull pendu à son fil : (0, 0) au milieu de l'encolure. Le nombre est tricoté sur le ventre, la lettre pend à l'étiquette. */
function pull(K, P, i, n, l, tons) { const nb = K.nb, { F, D, Fq } = P, f = tons[(i * 3 + (i > 4 ? 1 : 0)) % 4], clair = nb ? '#ffffff' : '#fff8e8', d = 'M-22 6Q0 20 22 6L44 12C58 18 66 34 72 62L82 104L56 112L46 78V138H-46V78L-56 112L-82 104L-72 62C-66 34 -58 18 -44 12Z';
  const bord = ['<path d="M0 0L8 10L16 0V6L8 16L0 6Z" fill="#fff"/>', '<path d="M4 2h8v8h-8z" fill="#fff"/>', '<path d="M8 1L15 8L8 15L1 8Z" fill="#fff"/>'][i % 3].replace('#fff', nb ? '#9a9a9a' : '#fff');
  return F(d, f) + K.dans('pu' + i, `<path d="${d}"/>`, K.r(-90, 28, 180, 16, K.motif('mp' + (i % 3), 16, 16, bord), 0, 'stroke="none"') + K.r(-90, 88, 40, 10, nb ? '#c4c4c4' : clair, 0, 'stroke="none"') + K.r(50, 88, 40, 10, nb ? '#c4c4c4' : clair, 0, 'stroke="none"') + K.r(-44, 49, 88, 52, clair, 6, 'stroke="none"') + K.r(-50, 126, 100, 14, nb ? '#dedede' : clair, 0, 'stroke="none"')) + K.p(d, 'none', K.o(4)) + D('M-22 6Q0 20 22 6Q0 30 -22 6', 3.4) + Fq(-40, -10, 9, 24, '#dba764', 3, '#ffffff', 3) + Fq(31, -10, 9, 24, '#dba764', 3, '#ffffff', 3)
    + K.t(0, 77, n, 56, { w: 800 }) + pastille(K, 0, 130, l, 26, { z: 42, F: 'rubik' }); }
/** Le yéti frileux, les pieds en (0, 0), haut de 560 : une boule de poils blancs, la figure bleue, un bonnet, un pull trop court. */
function yeti(K, P) { const nb = K.nb, c = K.c, { F, Fr, Fv, Fq, T, D, O } = P, E = K.encre, B = nb ? '#ffffff' : '#f7fbff', R = c('rouge'), V = c('vert'), M = c('moutarde');
  let s = F('M-104 -40C-120 -10 -100 6 -62 6H-20L-14 -40Z', B) + F('M104 -40C120 -10 100 6 62 6H20L14 -40Z', B) + D('M-88 4v-14M-70 6v-14M-52 6v-14M88 4v-14M70 6v-14M52 6v-14', 3.4);
  s += F('M-110 -160L-126 -120L-108 -124L-120 -76L-100 -84L-104 -36L-78 -52L-62 -26L-40 -46L-20 -24L0 -44L20 -24L40 -46L62 -26L78 -52L104 -36L100 -84L120 -76L108 -124L126 -120L110 -160Z', B);
  // Le pull, trop court, et ses manches.
  s += F('M-94 -330C-130 -316 -150 -280 -146 -226L-140 -190L-104 -196L-106 -220L-108 -134Q0 -112 108 -134L106 -220L104 -196L140 -190L146 -226C150 -280 130 -316 94 -330Z', R, '#cfcfcf');
  s += K.p('M-107 -152Q0 -130 107 -152L108 -134Q0 -112 -108 -134Z', V, K.o(3.4)) + suite(5, i => { const x = -84 + i * 42; return K.p(`M${x} -290l9 14h-18z`, B, RIEN) + K.p(`M${x} -278l12 16h-24z`, B, RIEN); }).join('');
  // Le renne tricoté, de face, au nez en pompon.
  s += K.g(0, -206, D('M-16 -26C-24 -40 -40 -36 -42 -50M-28 -38l-2 -14M16 -26C24 -40 40 -36 42 -50M28 -38l2 -14', 5, '#ffffff', '#111') + F('M-26 -22C-26 -40 26 -40 26 -22C26 0 18 24 0 24S-26 0 -26 -22Z', M, '#ffffff', 3.4) + K.ro(-10, -14, 4, E, RIEN) + K.ro(10, -14, 4, E, RIEN) + Fr(0, 8, 11, R, '#777777', 3));
  // Les bras croisés sur le froid : deux grosses mains.
  s += F('M-140 -192C-160 -160 -148 -126 -122 -128S-96 -166 -104 -196Z', B) + F('M140 -192C160 -160 148 -126 122 -128S96 -166 104 -196Z', B);
  // La tête : les poils, la figure bleue, le sourire à une dent, le nez.
  s += F('M0 -500C62 -500 96 -466 100 -420L118 -404L102 -392L114 -366L94 -362L98 -334L74 -340L62 -318L38 -332L18 -312L0 -330L-18 -312L-38 -332L-62 -318L-74 -340L-98 -334L-94 -362L-114 -366L-102 -392L-118 -404L-100 -420C-96 -466 -62 -500 0 -500Z', B);
  s += F('M0 -448C24 -466 72 -458 74 -412C76 -370 40 -348 0 -348S-76 -370 -74 -412C-72 -458 -24 -466 0 -448Z', c('peau'));
  s += oeil(K, -28, -414, 17, .4, .6, .6) + oeil(K, 28, -414, 17, -.4, .6, .6) + D('M-48 -438q14 -10 28 -2M48 -438q-14 -10 -28 -2', 4.4) + F('M-14 -394Q0 -404 14 -394Q12 -380 0 -380T-14 -394Z', c('bleu'), '#999999', 3.4) + D('M-32 -372Q0 -354 32 -372', 4.4) + F('M10 -363L15 -380L25 -368Z', '#ffffff', '#ffffff', 3);
  s += O('M-58 -390a11 8 0 1 0 22 0a11 8 0 1 0 -22 0ZM36 -390a11 8 0 1 0 22 0a11 8 0 1 0 -22 0Z', '#e88fa8', 'opacity=".7"');
  // Le bonnet.
  s += F('M-86 -466C-84 -540 84 -540 86 -466Z', V) + F('M-94 -484Q0 -510 94 -484L92 -456Q0 -482 -92 -456Z', M) + D('M-60 -488l2 24M-30 -494l1 25M0 -496v25M30 -494l-1 25M60 -488l-2 24', 3) + F('M0 -556L8 -546L20 -550L18 -537L30 -530L18 -524L20 -511L8 -515L0 -504L-8 -515L-20 -511L-18 -524L-30 -530L-18 -537L-20 -550L-8 -546Z', '#ffffff');
  return s; }

// BONJOUR DU ZOO — six cartes postales écrites par des bêtes : le nombre est là, l'unité manque. Chaque unité est un timbre, et chaque timbre porte une lettre : on l'écrit à la place du timbre.
// Les pièges : 5 m et 5 mm (la girafe et le moustique ont le même nombre) ; le dm, timbre en trop. Se tromper d'unité change la lettre : cm lu dm donne PLPLYE, qu'on ne garde pas.
// Unicité : BETES donne, en millimètres, la fourchette très large où vit la vraie mesure ; verifier() essaie les cinq unités sur chaque carte et n'en accepte qu'une.
import { RIEN, UNITES, casesEn, crayon, distincts, enseigne, exige, fleche2, suite } from '../outils-6-11.mjs';
const TIMBRES = [['mm', 'E'], ['cm', 'A'], ['dm', 'L'], ['m', 'P'], ['km', 'Y']];
// Le nombre écrit sur la carte, puis la fourchette vraie (en mm) : une girafe entre 4 et 6 m, un œuf d'autruche entre 13 et 18 cm…
const BETES = [['girafe', 5, 4e3, 6e3], ['autruche', 15, 130, 180], ['crocodile', 4, 2500, 5500], ['toucan', 20, 150, 230], ['nil', 6600, 6e9, 7e9], ['moustique', 5, 3, 12]];
const MOTS = [['Je mesure 5 ', ' de haut.'], ['Mon œuf : 15 ', ' de haut.'], ['Je mesure 4 ', ' de long.'], ['Mon bec : 20 ', ' de long.'], ['Le Nil : 6\u202f600 ', ' de long.'], ['Je mesure 5 ', ' de long.']];
const lettre = ([nom, v, a, b]) => { const L = TIMBRES.filter(([u]) => v * UNITES[u] >= a && v * UNITES[u] <= b); exige(L.length === 1, `${nom} : ${L.length} unités possibles`); return L[0][1]; };
export default { nom: 'Bonjour du zoo', reponse: 'PAPAYE', dur: 1, maths: ['choisir l’unité de longueur qui convient'], mecanisme: 'le timbre qui manque est une unité', monde: 'l’entrée d’un zoo, des cartes postales géantes et une kangourou factrice', source: '6e, chapitre 11',
  police: 'nunito', polices: ['bungee', 'patrick-hand'], C: { encre: '#23262e', ciel: '#ffd98f', corail: '#ef6a4c', mer: '#1f8a8c', herbe: '#7fae4e', creme: '#fffaf0', corr: '#c2185b' }, NB: { ciel: '#ffffff', corail: '#ffffff', mer: '#ffffff', herbe: '#ffffff', creme: '#ffffff' },
  consigne: 'Quelle unité manque sur chaque carte ? Écris la lettre de son timbre dans la case, puis lis le mot, carte après carte.', pouce: 'Un mètre, c’est un grand pas ; 1 mm, dix feuilles de papier. Et un kilomètre ?',
  verifier: () => { distincts(TIMBRES.map(t => t[1]), 'lettres'); BETES.forEach((b, i) => exige(MOTS[i][0].replace(/\D/g, '') === String(b[1]), 'la carte ' + b[0] + ' dit autre chose')); return BETES.map(lettre).join(''); },
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, o = K.o, q = crayon(K, 3.6), { Fq, D, S, O } = q, H = 'patrick-hand';
    // ── Le ciel du matin, un soleil en rayons, les collines, l'herbe du zoo. ──
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#ffc46b'], [.22, '#ffe3a6'], [1, '#fff0cc']]));
    s += S(suite(16, i => { const a = i * Math.PI / 8, b = a + Math.PI / 16; return K.p(`M842 210L${K.n1(842 + 1500 * Math.cos(a))} ${K.n1(210 + 1500 * Math.sin(a))}L${K.n1(842 + 1500 * Math.cos(b))} ${K.n1(210 + 1500 * Math.sin(b))}Z`, '#ffffff', `${RIEN} opacity=".26"`); }).join(''));
    s += O('M-40 372C120 330 260 372 420 350C600 326 800 372 1090 336V1640H-40Z', '#a9c76a') + O('M-40 660C200 620 420 690 700 650C860 628 980 650 1090 640V1640H-40Z', '#8fb758') + O('M-40 1000C240 960 560 1020 1090 980V1640H-40Z', '#7aa648');
    // ── Le titre, bloc par bloc, comme sur les vieilles cartes. ──
    s += enseigne(K, 68, 102, 'Bonjour', 92, { F: 'bungee', a: 'start', f: c('corail'), ombre: '#7a2a1c', dx: 6, dy: 8, bord: '#fffaf0', be: 13, nb: '#111' }) + enseigne(K, 68, 184, 'du zoo', 80, { F: 'bungee', a: 'start', f: c('mer'), ombre: '#0d4a4c', dx: 6, dy: 8, bord: '#fffaf0', be: 13, nb: '#111' });
    s += K.g(858, 396, factrice(K, q));
    // Le numéro dans un cachet de la poste, la difficulté en petits timbres.
    s += K.ro(476, 182, 41, nb ? '#fff' : c('creme'), o(4)) + K.ro(476, 182, 34, 'none', o(2)) + K.t(476, 184, K.n, 36, { w: 900, ls: -1.4 }) + K.points(552, 183, { pas: 42, signe: (x, y, p) => dents(K, x - 15, y - 19, 30, 38, p ? (nb ? '#111' : c('corail')) : '#ffffff', 5, 2.6) });
    s += K.consigne(66, 222, 650, 194, { z: 42, w: 800, lh: 1.12, v: 'center', ls: -.6 });
    // ── Les six cartes. ──
    const P = BETES.map((b, i) => [66 + (i % 2) * 472, 424 + Math.floor(i / 2) * 302]), DES = [girafe, autruche, crocodile, toucan, nil, moustique];
    s += P.map(([x, y], i) => { const [a, z] = MOTS[i]; let g = S(K.r(x + 6, y + 9, 446, 284, '#3d5a22', 10, `${RIEN} opacity=".35"`)) + K.r(x, y, 446, 284, nb ? '#fff' : c('creme'), 8, o(4));
      g += K.dans('v' + i, K.r(x + 14, y + 14, 294, 198, '#fff', 4, ''), K.g(x + 161, y + 212, DES[i](K, q))) + K.r(x + 14, y + 14, 294, 198, 'none', 4, o(3.6));
      // Le cachet qui déborde sur la case du timbre : trois vagues, au-dessous.
      g += D(`M${x + 326} ${y + 164}q9 -9 18 0t18 0t18 0t18 0t18 0M${x + 326} ${y + 180}q9 -9 18 0t18 0t18 0t18 0t18 0M${x + 326} ${y + 196}q9 -9 18 0t18 0t18 0t18 0t18 0`, 3, '#8d99a6', '#aaaaaa');
      return g + K.t(x + 223, y + 246, `${a}<tspan fill="${nb ? '#777' : c('corail')}">……</tspan>${z}`, 42, { F: H }); }).join('');
    s += casesEn(K, P.map(([x, y]) => [x + 324, y + 16]), 104, (x, y) => dents(K, x, y, 104, 124, '#ffffff', 9, 3.4), { h: 124, z: 78, w: 900 });
    // Le corrigé : l'unité retrouvée, sous chaque case.
    s += K.corr(P.map(([x, y], i) => { const u = TIMBRES.find(t => t[1] === lettre(BETES[i]))[0]; return K.r(x + 332, y + 152, 88, 52, '#ffffff', 8, o(3.6, '', K.ROUGE)) + K.t(x + 376, y + 178, u, 40, { w: 900, f: K.ROUGE }); }).join(''));
    // ── La planche de timbres : une unité, une lettre. ──
    s += Fq(66, 1336, 918, 146, c('mer'), 12, '#ffffff', 4) + TIMBRES.map(([u, l], i) => { const x = 86 + i * 179; return dents(K, x, 1350, 162, 118, nb ? '#fff' : c('creme'), 10, 3.4) + K.r(x + 10, 1360, 142, 98, 'none', 3, o(2, '', nb ? '#999' : '#d9c9a4')) + K.t(x + 47, 1410, u, 38, { w: 900, ls: -1 }) + K.p(`M${x + 85} 1374V1444`, 'none', o(2.4, '', nb ? '#999' : '#d9c9a4')) + K.t(x + 120, 1411, l, 60, { w: 900 }); }).join('');
    return s + S(K.p('M-40 1500H1090V1620H-40Z', '#6b9440', RIEN)) + K.pied({ z: 20, w: 800 }); },
  etapes: ['Je compare avec ce que je connais : une porte mesure 2 m, un doigt a 1 cm de large, une fourmi mesure quelques millimètres, et je marche 1 km en un quart d’heure.', 'Girafe 5 m, œuf d’autruche 15 cm, crocodile 4 m, bec du toucan 20 cm, Nil 6 600 km, moustique 5 mm. Un moustique de 5 m ? Au secours !', 'm P, cm A, m P, cm A, km Y, mm E : PAPAYE. Le timbre dm ne sert pas.'] };
/** Un timbre : un rectangle au bord dentelé, dents de d. */
function dents(K, x, y, w, h, f, d = 9, e = 3.4) { const a = Math.round(w / (2 * d)), b = Math.round(h / (2 * d)), p = w / a, r = h / b, k = p * .3, m = r * .3; return K.p(`M${K.n1(x)} ${K.n1(y)}` + suite(a, () => `h${K.n1(p / 2 - k)}a${K.n1(k)} ${K.n1(k)} 0 0 0 ${K.n1(2 * k)} 0h${K.n1(p / 2 - k)}`).join('') + suite(b, () => `v${K.n1(r / 2 - m)}a${K.n1(m)} ${K.n1(m)} 0 0 0 0 ${K.n1(2 * m)}v${K.n1(r / 2 - m)}`).join('') + suite(a, () => `h${K.n1(k - p / 2)}a${K.n1(k)} ${K.n1(k)} 0 0 0 ${K.n1(-2 * k)} 0h${K.n1(k - p / 2)}`).join('') + suite(b, () => `v${K.n1(m - r / 2)}a${K.n1(m)} ${K.n1(m)} 0 0 0 0 ${K.n1(-2 * m)}v${K.n1(m - r / 2)}`).join('') + 'Z', f, K.o(e)); }
// ── Les six images. (0, 0) : le milieu du bas ; 294 × 198. ──
function sol(q, ciel, terre, y = -40) { return q.A('M-160 -210H160V10H-160Z', ciel) + q.F(`M-160 ${y}Q0 ${y - 16} 160 ${y}V12H-160Z`, terre, '#ffffff', 3); }
function girafe(K, q) { const { F, Fr, Fv, D, S, T, oeil } = q, f = '#f3b64a', t = '#a8602a', E = K.encre; let s = sol(q, '#bfe4e6', '#c9d77e', -26);
  s += F('M96 -30C96 -60 98 -80 94 -96M94 -96C60 -96 62 -126 92 -124C98 -146 134 -142 134 -120C160 -118 156 -92 130 -96Z', '#6f9f52') + D('M96 -96V-30', 7, E);
  s += [[-34, 10], [-14, 8], [30, 10], [50, 8]].map(([x]) => F(`M${x - 6} -70L${x - 5} -12H${x + 7}L${x + 8} -70Z`, f, '#ffffff', 3) + F(`M${x - 6} -20H${x + 8}V-10H${x - 6}Z`, t, '#999', 2.6)).join('');
  s += D('M60 -92q16 14 10 34', 5, E) + F('M-44 -66C-48 -92 -40 -104 -46 -128L-62 -176H-40L-20 -120C0 -112 40 -112 58 -96C68 -84 64 -66 56 -62C20 -54 -20 -54 -44 -66Z', f, '#ffffff', 3.4);
  s += F('M-44 -186L-48 -197M-54 -186L-58 -196', 'none') + F('M-38 -184L-20 -192L-30 -178Z', f, '#ffffff', 2.6) + F('M-36 -186C-52 -194 -64 -186 -72 -176L-94 -164C-100 -156 -92 -150 -82 -152L-50 -160C-38 -164 -30 -176 -36 -186Z', f, '#ffffff', 3.4) + F('M-94 -164C-100 -156 -92 -150 -82 -152L-74 -154C-74 -162 -80 -168 -84 -170Z', '#f8dba0', '#ffffff', 2.6) + K.ro(-62, -176, 3.6, E, RIEN) + S('');
  const tache = (x, y, a, b, r) => K.g(x, y, K.ov(0, 0, a, b, K.nb ? '#cfcfcf' : t, RIEN), 1, r); s += [[-46, -148, 7, 5, 20], [-40, -126, 8, 6, 30], [-30, -104, 9, 7, 0], [-8, -96, 9, 7, 20], [-24, -78, 9, 7, 0], [4, -76, 10, 7, 10], [22, -94, 9, 7, 0], [30, -74, 8, 6, 0], [46, -86, 7, 6, 0]].map(a => tache(...a)).join('');
  return s + fleche2(K, [-118, -192], [-118, -14], 4, K.nb ? '#111' : '#c2392b', 13); }
function autruche(K, q) { const { F, Fr, Fv, D, T, oeil } = q, E = K.encre; let s = sol(q, '#ffe2b8', '#e7bd7a', -30);
  s += D('M-58 -70L-66 -14M-26 -70L-20 -14', 11, E) + D('M-58 -70L-66 -14M-26 -70L-20 -14', 5, '#e79a80', '#ffffff') + D('M-66 -14h-16M-20 -14h-16', 9, E);
  s += K.p('M-76 -100C-110 -130 -84 -150 -92 -176', 'none', K.o(19)) + K.p('M-76 -100C-110 -130 -84 -150 -92 -176', 'none', K.o(12, '', K.nb ? '#fff' : '#efb39c'));
  s += F('M8 -112C34 -124 44 -106 34 -96C46 -88 34 -72 18 -78Z', '#fffaf0', '#ffffff', 3) + F('M-84 -92C-86 -120 -56 -134 -26 -132C10 -130 26 -108 18 -84C8 -58 -26 -52 -50 -58C-72 -62 -84 -76 -84 -92Z', '#4c5568', '#dddddd', 3.6) + F('M-64 -86C-60 -106 -30 -112 -6 -102C-14 -80 -44 -72 -64 -86Z', '#6b7690', '#ffffff', 3);
  s += F('M-116 -182C-114 -196 -78 -196 -76 -178C-76 -166 -108 -164 -116 -182Z', '#efb39c', '#ffffff', 3.2) + F('M-114 -186L-138 -176L-112 -172Z', '#f3a63b', '#ffffff', 3) + oeil(-94, -183, 6, -.4, 0);
  s += K.ov(84, -24, 46, 7, K.nb ? 'none' : '#c79a55', RIEN) + F('M84 -122C112 -122 122 -86 122 -66C122 -40 106 -24 84 -24C62 -24 46 -40 46 -66C46 -86 56 -122 84 -122Z', '#fffdf5', '#ffffff', 3.8) + D('M66 -92h.1M98 -98h.1M80 -74h.1M104 -66h.1M64 -58h.1M90 -48h.1M84 -106h.1', 4, '#cdbb93', '#aaa');
  return s + fleche2(K, [134, -122], [134, -24], 4, K.nb ? '#111' : '#c2392b', 13); }
function crocodile(K, q) { const { F, D, T, oeil } = q, E = K.encre, v = '#5f9a55'; let s = sol(q, '#cfe9d6', '#d9c17c', -44);
  s += F('M-124 -78C-92 -92 -60 -84 -34 -96C10 -112 60 -100 84 -84C104 -72 124 -64 138 -70C130 -46 104 -42 78 -48L70 -46C30 -36 -10 -38 -40 -46C-70 -46 -104 -50 -128 -56C-134 -64 -132 -74 -124 -78Z', v, '#ffffff', 3.8);
  s += F('M-30 -98L-22 -110L-12 -103L-2 -114L8 -105L20 -114L30 -105L42 -110L50 -100L62 -103L68 -92L80 -92L84 -84C60 -100 10 -112 -30 -98Z', '#3f7440', '#cccccc', 3);
  s += [[-30, 1], [46, 1]].map(([x]) => F(`M${x - 12} -54L${x - 16} -26H${x - 28}V-18H${x + 6}L${x + 14} -52Z`, v, '#ffffff', 3.4)).join('') + F('M-128 -66L-60 -62C-52 -62 -48 -58 -46 -50', 'none') + F('M-118 -65l5 9l6 -8l5 9l6 -8l5 9l6 -8l5 9l5 -8', '#ffffff', '#ffffff', 2.6);
  s += F('M-62 -88C-62 -102 -42 -102 -42 -90Z', v, '#ffffff', 3.2) + oeil(-52, -91, 6, -.4, .1) + K.ro(-122, -73, 2.6, E, RIEN);
  return s + fleche2(K, [-130, -134], [138, -134], 4, K.nb ? '#111' : '#c2392b', 13); }
function toucan(K, q) { const { F, Fr, D, T, oeil } = q, E = K.encre; let s = sol(q, '#d9efc4', '#8dbb62', -18);
  s += F('M150 -205C100 -190 90 -160 104 -140C120 -160 140 -170 160 -170Z', '#6fae5a', '#ffffff', 3) + K.p('M-150 -34H150', 'none', K.o(20)) + K.p('M-150 -34H150', 'none', K.o(12, '', K.nb ? '#fff' : '#9a6a3c'));
  s += F('M58 -50L96 2L74 6L38 -40Z', '#2c3240', '#777777', 3.4) + F('M-8 -150C30 -160 72 -120 76 -78C78 -54 60 -40 36 -42C6 -44 -22 -70 -22 -108C-22 -128 -18 -146 -8 -150Z', '#2c3240', '#8a8a8a', 3.6) + F('M-16 -146C10 -152 26 -130 22 -108C16 -92 -8 -90 -20 -98C-24 -116 -22 -138 -16 -146Z', '#ffffff', '#ffffff', 3.2);
  s += F('M8 -154C-20 -172 -46 -168 -50 -142C-50 -130 -40 -122 -22 -122C6 -122 24 -138 8 -154Z', '#2c3240', '#8a8a8a', 3.6) + K.ro(-26, -146, 12, K.nb ? '#fff' : '#f7b733', K.o(3)) + oeil(-26, -146, 7, -.3, 0);
  s += F('M-44 -160C-84 -172 -126 -158 -136 -116C-126 -128 -100 -132 -48 -126C-42 -134 -40 -150 -44 -160Z', '#f59a2c', '#ffffff', 3.8) + F('M-120 -146C-130 -138 -134 -128 -136 -116C-130 -122 -122 -126 -114 -128C-112 -136 -114 -142 -120 -146Z', '#2c3240', '#777777', 3) + D('M-46 -142C-76 -148 -100 -146 -120 -138', 3);
  s += D('M16 -42v10M34 -42v10', 7, '#7f9ab0', '#777'); return s + fleche2(K, [-138, -184], [-44, -184], 4, K.nb ? '#111' : '#c2392b', 12); }
function nil(K, q) { const { F, Fr, D, S, T, O, oeil } = q, E = K.encre; let s = q.A('M-160 -210H160V10H-160Z', '#f2d596') + S(K.ro(98, -160, 22, '#fff3cf', RIEN));
  // Un fleuve en lacets qui part au loin, les pyramides, un hippopotame dans l'eau.
  s += F('M-146 -128L-104 -186L-62 -128Z', '#e0b060', '#ffffff', 3) + F('M-82 -128L-54 -166L-26 -128Z', '#d39c4c', '#eeeeee', 3) + F('M-160 -128Q0 -138 160 -128V12H-160Z', '#c2cf74', '#ffffff', 3);
  s += F('M66 -131C96 -120 20 -114 -30 -104C-80 -92 -60 -76 10 -70C70 -64 30 -44 -80 -40C-130 -38 -160 -20 -160 12H150C150 -14 140 -28 116 -44C150 -62 130 -82 70 -88C30 -92 30 -98 70 -106C120 -114 120 -126 84 -131Z', '#4fa9bf', '#ffffff', 3.4) + D('M-110 -8h30M-40 -22h24M70 -10h36M60 -76h20M20 -108h14', 3, '#d3f0f4', '#bbbbbb');
  s += F('M-8 -6C-14 -34 4 -48 30 -46C38 -58 52 -56 52 -46C74 -44 84 -24 80 -6Q36 6 -8 -6Z', '#9a8aa8', '#ffffff', 3.4) + Fr(14, -44, 6, '#9a8aa8', '#ffffff', 3) + F('M-14 -2C-22 -22 -4 -32 14 -28C32 -24 34 -8 28 0Q6 8 -14 -2Z', '#b6a6c2', '#ffffff', 3.2) + D('M-4 -20h.1M10 -20h.1', 6) + oeil(28, -34, 5, -.3, 0);
  s += D('M116 -120C112 -140 122 -150 118 -166M118 -166c-12 -10 -22 -4 -26 6M118 -166c-4 -14 -16 -14 -22 -10M118 -166c6 -14 18 -10 22 -2M118 -166c14 -4 20 4 20 14', 4.4, '#4d7a3c'); return s; }
function moustique(K, q) { const { F, Fr, Fv, D, oeil } = q; let s = sol(q, '#c9dff2', '#9cc06a', -16);
  s += D('M-26 -86L-66 -60L-60 -22M-6 -80L-16 -46L2 -20M20 -82L46 -56L40 -20M-20 -92L-60 -84L-92 -54M24 -90L66 -76L84 -40', 4);
  s += K.g(0, 0, K.ov(26, -134, 62, 17, K.nb ? '#ffffff' : '#ffffff', K.o(3.2, 'opacity=".9"')), 1, -10) + K.g(0, 0, K.ov(56, -120, 58, 15, '#ffffff', K.o(3.2, 'opacity=".9"')), 1, 4);
  s += F('M4 -98C40 -104 84 -96 108 -72C84 -72 36 -74 4 -82Z', '#7b5a4a', '#ffffff', 3.4) + D('M36 -97L32 -80M56 -94L52 -77M76 -88L72 -75', 3) + Fv(-6, -92, 25, 19, '#94705c', '#ffffff', 3.6) + Fr(-42, -92, 17, '#94705c', '#ffffff', 3.6) + oeil(-46, -96, 8, -.4, .2) + D('M-56 -84L-112 -50', 4.4) + D('M-50 -106q-14 -18 -28 -18M-42 -108q-6 -20 -18 -28', 3);
  return s + fleche2(K, [-60, -168], [108, -168], 4, K.nb ? '#111' : '#c2392b', 13); }
/** La factrice : une kangourou debout, sa casquette, sa poche pleine de courrier. (0, 0) : entre ses pieds ; haut de 350. */
function factrice(K, q) { const { F, Fr, Fv, Fq, D, T, S, oeil } = q, E = K.encre, f = '#c98a52', v = '#f1cf9f';
  let s = F('M20 -40C70 -20 120 -40 128 -92C132 -120 112 -124 108 -104C104 -78 82 -70 52 -84Z', f, '#ffffff', 4);
  s += F('M-50 -14C-84 -14 -92 4 -76 8H-14C-2 6 -4 -12 -16 -14ZM50 -14C84 -14 92 4 76 8H14C2 6 4 -12 16 -14Z', '#a96d3c', '#dddddd', 4) + F('M0 -206C40 -206 62 -160 70 -100C76 -50 52 -10 0 -10C-52 -10 -76 -50 -70 -100C-62 -160 -40 -206 0 -206Z', f, '#ffffff', 4) + F('M0 -196C22 -196 34 -160 38 -120C42 -70 28 -24 0 -24C-28 -24 -42 -70 -38 -120C-34 -160 -22 -196 0 -196Z', v, '#ffffff', 3);
  // La poche et les lettres.
  const env = (x, y, a, g) => K.g(x, y, Fq(-28, -20, 56, 40, g, 3, '#ffffff', 3) + D('M-26 -17L0 4L26 -17', 3), 1, a); s += env(-16, -108, -14, '#ffffff') + env(20, -112, 12, '#ffd98f') + env(2, -124, 2, '#bfe4e6') + F('M-44 -98Q0 -80 44 -98C48 -60 34 -34 0 -34C-34 -34 -48 -60 -44 -98Z', '#e0b27a', '#eeeeee', 4);
  // La sacoche en bandoulière, les bras.
  s += K.p('M-34 -188Q20 -160 56 -124', 'none', K.o(15)) + K.p('M-34 -188Q20 -160 56 -124', 'none', K.o(8, '', K.nb ? '#fff' : '#1f8a8c'));
  s += T('M-46 -170C-84 -160 -96 -176 -104 -206', 20, f, '#ffffff', 3.8) + K.g(-108, -224, env(0, -10, -12, '#fffaf0'), 1.12) + T('M48 -166C76 -150 78 -128 58 -116', 20, f, '#ffffff', 3.8);
  // La tête, les grandes oreilles, la casquette.
  s += F('M-30 -286C-66 -316 -66 -362 -46 -372C-26 -362 -12 -326 -10 -292ZM30 -286C66 -316 66 -362 46 -372C26 -362 12 -326 10 -292Z', f, '#ffffff', 4) + F('M-32 -300C-50 -322 -52 -346 -44 -354C-32 -344 -24 -322 -22 -300ZM32 -300C50 -322 52 -346 44 -354C32 -344 24 -322 22 -300Z', v, '#ffffff', 3);
  s += F('M0 -304C36 -304 50 -278 46 -250C42 -216 22 -192 0 -192C-22 -192 -42 -216 -46 -250C-50 -278 -36 -304 0 -304Z', f, '#ffffff', 4) + F('M-24 -226C-24 -244 24 -244 24 -226C24 -204 14 -194 0 -194C-14 -194 -24 -204 -24 -226Z', v, '#ffffff', 3) + F('M-12 -230Q0 -238 12 -230Q8 -218 0 -218Q-8 -218 -12 -230Z', E, '#111111', 2) + D('M0 -218V-210M-12 -206Q0 -198 12 -206', 3.4) + oeil(-22, -256, 10, -.3, .2) + oeil(22, -256, 10, -.3, .2) + D('M-36 -268l-8 -5M36 -268l8 -5', 3.4);
  s += F('M-42 -286C-46 -318 -24 -330 0 -330C24 -330 46 -318 42 -286Q0 -300 -42 -286Z', '#1f8a8c', '#ffffff', 4) + F('M-46 -284Q0 -302 46 -284Q50 -274 36 -272Q0 -288 -36 -272Q-50 -274 -46 -284Z', '#14595b', '#777777', 3.6) + Fr(0, -308, 10, '#ffd98f', '#ffffff', 3); return s; }

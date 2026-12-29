// LE DONJON DES SIGNES — quinze salles, des portes et des trappes. On part de 1, on multiplie par le nombre de chaque salle, on ne repasse nulle part, et il faut sortir au sommet avec exactement −240.
// On raisonne : 240 = 2 × 2 × 2 × 2 × 3 × 5, donc un seul multiple de 5, un seul multiple de 3, et un nombre impair de salles négatives. Le piège : trois chemins sortent avec +240.
// Unicité : verifier() parcourt TOUS les chemins possibles par les portes dessinées (sans limite de longueur) et n'en trouve qu'un qui donne −240. Le mot ne se lit pas dans les salles : elles portent des glyphes, qu'on traduit à la fin.
// Aucun autre chemin ne donne un mot du dictionnaire ni une suite malheureuse.
import { RIEN, crayon, etoile, exige, n1, nb as ecris, suite, vers } from '../outils-7-01.mjs';
const SALLES = suite(3, r => suite(7 - 2 * r, c => [r, c + r])).flat(), NOMBRES = [5, -2, -1, -2, 2, 6, 2, -2, -1, 3, -1, 5, 10, 2, 2], GLYPHES = [...'GUAURPAIMVLNBED'], CIBLE = -240, ENTREE = 0, SORTIE = 13;
const PASSAGES = [[0, 1], [1, 2], [1, 7], [2, 3], [2, 8], [3, 4], [3, 9], [4, 5], [4, 10], [5, 6], [5, 11], [7, 8], [8, 9], [8, 12], [9, 10], [9, 13], [10, 11], [10, 14], [12, 13], [13, 14]], LEXIQUE = [...'NGAVRUDIMEPLB'];
const chemins = () => { const V = SALLES.map(() => []), R = []; for (const [a, b] of PASSAGES) { const [r, c] = SALLES[a], [q, d] = SALLES[b]; exige(Math.abs(r - q) + Math.abs(c - d) === 1, 'une porte entre deux salles qui ne se touchent pas'); V[a].push(b); V[b].push(a); }
  const va = (p) => { const u = p.at(-1); if (u === SORTIE) { R.push([...p]); return; } for (const v of V[u]) if (!p.includes(v)) { p.push(v); va(p); p.pop(); } }; va([ENTREE]); return R; };
const valeur = (p) => p.reduce((x, i) => x * NOMBRES[i], 1), solution = () => { const B = chemins().filter(p => valeur(p) === CIBLE); exige(B.length === 1, B.length + ' chemins donnent −240'); return B[0]; };
export default { nom: 'Le donjon des signes', reponse: 'GUIMAUVE', dur: 3, maths: ['produit de plusieurs relatifs', 'signe et facteurs d’un produit'], mecanisme: 'un labyrinthe dont le produit est imposé', monde: 'une pyramide à degrés en coupe, un axolotl explorateur et son rocher', source: '4e, chapitre 1',
  police: 'sora', polices: ['caesar-dressing'], C: { encre: '#2a1420', ciel: '#ffc37a', pierre: '#b04a35', pierre2: '#8f3526', sable: '#fff1cf', turq: '#0f8f8c', jungle: '#1c6b4f', rose: '#ff9fb2', or: '#ffd257', corr: '#6a1fc2' },
  NB: { ciel: '#ffffff', pierre: '#d4d4d4', pierre2: '#aaaaaa', sable: '#ffffff', turq: '#ffffff', jungle: '#e4e4e4', rose: '#ffffff', or: '#ffffff' },
  consigne: 'Pars de 1, multiplie par le nombre de chaque salle. Monte ou descends aux échelles, sans jamais repasser dans une salle. Sors au sommet avec −240. Traduis les glyphes de ton chemin, dans l’ordre : écris les lettres.',
  pouce: 'Combien de salles négatives faut-il : un nombre pair ou impair ?',
  verifier: () => { const p = solution(); exige(chemins().filter(q => valeur(q) === -CIBLE).length >= 2, 'le piège du signe'); GLYPHES.forEach(l => exige(LEXIQUE.filter(x => x === l).length === 1, 'glyphe ' + l)); return p.map(i => GLYPHES[i]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'caesar-dressing', { F, Fr, Fq, C, D } = crayon(K, 4.5);
    const PX = 122, PY = 146, X0 = 126, SOL = 902, coin = ([r, cc]) => [X0 + cc * PX, SOL - (r + 1) * PY], centre = (i) => { const [x, y] = coin(SALLES[i]); return [x + PX / 2, y + PY / 2]; };
    let s = K.fond(nb ? '#fff' : K.degrade('soir', [[0, '#ffdc9a'], [.35, '#ffb876'], [.6, '#ff9d72'], [1, '#ff9d72']]));
    // ── Le grand soleil bas, la jungle, le sol. ──
    s += C(K.ro(553, 470, 330, '#ffe6ae', 'stroke="none" opacity=".75"') + K.ro(553, 470, 240, '#fff0c6', 'stroke="none" opacity=".8"'));
    s += feuilles(K, -12, 800, 1) + feuilles(K, 1046, 800, 2) + F('M-40 830C60 780 160 800 210 850L240 920H-40Z', c('jungle')) + F('M1090 800C1020 770 940 800 900 850L880 920H1090Z', c('jungle'));
    s += Fq(-40, SOL, 1130, 720, nb ? '#fff' : '#5a2a2a', 0);
    // ── Le titre, la consigne. ──
    s += K.t(66, 100, 'Le donjon des signes', 80, { F: T, a: 'start', f: nb ? '#111' : c('pierre2') });
    s += K.points(796, 98, { pas: 42, signe: (x, y, p) => K.p(`M${x - 17} ${y + 14}V${y + 4}H${x - 9}V${y - 6}H${x - 3}V${y - 15}H${x + 3}V${y - 6}H${x + 9}V${y + 4}H${x + 17}V${y + 14}Z`, p ? (nb ? '#555' : c('pierre')) : '#fff', K.o(3)) }) + Fr(953, 98, 31, c('pierre2'), '#ffffff') + K.t(953, 100, K.n, 38, { w: 800, f: nb ? '#111' : '#fff1cf' });
    s += K.consigne(66, 146, 918, 178, { z: 32, w: 600, lh: 1.3, v: 'center' });
    // ── La pyramide : ses degrés, ses pierres, le temple. ──
    const g = (r) => X0 - 14 + r * PX, d = (r) => X0 + 14 + (7 - r) * PX, h = (r) => SOL - r * PY - (r ? 12 : 0), MX = X0 + 3.5 * PX;
    const corps = `M${g(0)} ${SOL}V${h(1)}H${g(1)}V${h(2)}H${g(2)}V${h(3)}H${d(2)}V${h(2)}H${d(1)}V${h(1)}H${d(0)}V${SOL}Z`;
    s += F(`M${MX - 122} ${h(3)}V372H${MX - 144}V346H${MX - 104}V332H${MX + 104}V346H${MX + 144}V372H${MX + 122}V${h(3)}Z`, c('pierre'), '#d4d4d4') + F(corps, c('pierre'), '#d4d4d4') + K.p(suite(3, r => `M${g(r)} ${h(r + 1) + 9}H${d(r)}`).join(''), 'none', K.o(3, '', nb ? '#777' : c('pierre2')));
    // Les salles, puis les passages : une porte dans un mur, une trappe à barreaux dans un plafond.
    const salle = SALLES.map(coin);
    s += Fq(MX - 98, 384, 196, h(3) - 384 + 16, c('or'), 8, '#ffffff') + K.t(MX, 418, ecris(CIBLE), 56, { w: 800 });
    s += salle.map(([x, y]) => K.r(x + 7, y + 7, PX - 14, PY - 14, c('sable'), 6, K.o(3.6))).join('');
    const porte = (a, b) => { const [r, k] = SALLES[a], [q, m] = SALLES[b]; if (r === q) { const x = X0 + Math.max(k, m) * PX, y = SOL - r * PY - 7; return K.r(x - 10, y - 50, 20, 48, c('sable'), 0, RIEN) + K.p(`M${x - 8} ${y - 50}H${x + 8}M${x - 8} ${y}H${x + 8}`, 'none', K.o(3.6)); } return trappe(X0 + k * PX + PX / 2, SOL - Math.max(r, q) * PY); };
    const trappe = (x, y) => K.r(x - 21, y - 10, 42, 20, c('sable'), 0, RIEN) + K.p(`M${x - 21} ${y - 9}V${y + 9}M${x + 21} ${y - 9}V${y + 9}`, 'none', K.o(3.6)) + K.p(`M${x - 11} ${y - 17}V${y + 17}M${x + 11} ${y - 17}V${y + 17}M${x - 11} ${y - 9}h22M${x - 11} ${y}h22M${x - 11} ${y + 9}h22`, 'none', K.o(3, '', nb ? '#666' : '#a8642a'));
    s += PASSAGES.map(([a, b]) => porte(a, b)).join('') + trappe(MX, h(3) + 7);
    // L'entrée : le nombre 1 et sa flèche.
    s += K.r(X0 - 16, SOL - 57, 26, 48, c('sable'), 0, RIEN) + K.p(`M${X0 - 14} ${SOL - 57}h22M${X0 - 14} ${SOL - 7}h22`, 'none', K.o(3.6)) + Fr(68 + 23, SOL - 108, 27, c('or')) + K.t(91, SOL - 106, '1', 40, { w: 800 }) + D(`M58 ${SOL - 33}h44m-16 -15l16 15l-16 15`, 17) + D(`M58 ${SOL - 33}h44m-16 -15l16 15l-16 15`, 8, c('or'), '#ffffff');
    s += K.corr((() => { const p = solution(), M = [[91, SOL - 33], [X0 + 26, SOL - 33], ...p.map(centre), [MX, h(3) - 40]]; return K.p('M' + M.map(q => q.map(n1).join(' ')).join('L'), 'none', K.o(14, 'opacity=".5"', K.ROUGE)); })());
    s += salle.map(([x, y], i) => K.t(x + PX / 2, y + 47, ecris(NOMBRES[i]), 48, { w: 800 }) + K.g(x + PX / 2, y + 95, plaque(K, GLYPHES[i], 48))).join('');
    // ── L'explorateur, et le rocher qui l'attend. ──
    s += K.g(124, h(1) + 1, axolotl(K), .82) + K.g(922, h(1) - 62, rocher(K));
    // ── Le lexique des glyphes, le brouillon, les cases. ──
    s += Fq(58, 926, 934, 122, c('sable'), 10) + LEXIQUE.map((l, i) => { const x = 98 + i * 71.2, bon = GLYPHES.some((q, k) => q === l && solution().includes(k)); return K.g(x, 965, plaque(K, l, 52)) + K.t(x, 1021, l, 36, { w: 800 }) + (bon ? K.corr(K.r(x - 32, 932, 64, 110, 'none', 8, K.o(6, '', K.ROUGE))) : ''); }).join('');
    s += Fq(66, 1070, 918, 254, '#fffaf0', 10) + K.t(88, 1098, 'brouillon', 28, { w: 400, a: 'start', f: nb ? '#777' : '#8a5a48' }) + K.corr((() => { let v = 1; const L = solution().map(i => { const a = v; v *= NOMBRES[i]; return `${ecris(a)} × ${NOMBRES[i] < 0 ? `(${ecris(NOMBRES[i])})` : ecris(NOMBRES[i])} = ${ecris(v)}`; }); return L.map((t, i) => K.t(100 + Math.floor(i / 4) * 460, 1144 + (i % 4) * 44, `${i + 1})  ${t}`, 34, { w: 700, a: 'start', f: K.ROUGE })).join(''); })());
    s += K.cases(1356, { cote: 100, jeu: 15, z: 76, dessin: (x, y, k) => F(`M${x - 5} ${y - 5}H${x + k + 5}V${y + k + 5}H${x - 5}Z`, c('pierre'), '#d4d4d4') + K.r(x, y, k, k, '#ffffff', 3, K.o(3.4)) });
    return s + K.pied({ z: 20, w: 600, f: nb ? '#111' : '#fff1cf' }); },
  etapes: ['−240 = −(2 × 2 × 2 × 2 × 3 × 5). La première salle donne déjà le 5 : on évite 10 et l’autre 5. Il faut un seul multiple de 3, et un nombre impair de salles négatives.', 'Le chemin : 5 ; −2 ; monter à −2 ; −1 ; redescendre à −1 ; −2 ; monter à 3 ; monter à 2 ; sortie.', '5 × (−2) × (−2) × (−1) × (−1) × (−2) × 3 × 2 = −240 : cinq facteurs négatifs.', 'Les glyphes donnent GUIMAUVE.'] };
/** Un glyphe inventé, dans un carré de 40, centré. Un par lettre du lexique. */
const DESSINS = { G: (o) => o.p(boucleSpirale()), U: (o) => o.r(0, 0, 9) + o.p(suite(8, i => { const a = vers([0, 0], i * 45, 13), b = vers([0, 0], i * 45, 19); return `M${a.map(n1)}L${b.map(n1)}`; }).join('')), I: (o) => o.f('M-18 16V7H-10V-2H-4V-14H4V-2H10V7H18V16Z'), M: (o) => o.p('M-18 0Q0 -19 18 0Q0 19 -18 0Z') + o.r(0, 0, 6), A: (o) => o.p('M-18 -10q6 -8 12 0t12 0t12 0M-18 2q6 -8 12 0t12 0t12 0M-18 14q6 -8 12 0t12 0t12 0'), V: (o) => o.f(etoile(0, 0, 19, 4, .36)), E: (o) => o.f('M5 -19L-12 4H-2L-6 19L12 -5H2Z'),
  P: (o) => o.f('M9 -16A17 17 0 1 0 9 16A13 13 0 1 1 9 -16Z'), R: (o) => o.f('M0 -19C10 -6 14 0 14 6A14 13 0 0 1 -14 6C-14 0 -10 -6 0 -19Z'), L: (o) => o.p('M-18 12L-9 -8L0 10L9 -10L14 -2') + o.r(15, -9, 4.5), N: (o) => o.f('M0 0L-17 -15V13ZM0 0L17 -15V13Z') + o.p('M0 -13V15'), B: (o) => suite(4, i => { const a = vers([0, 0], i * 90 + 45, 11); return o.r(a[0], a[1], 7); }).join('') + o.r(0, 0, 4), D: (o) => o.p('M-15 17C-17 -6 -4 -17 16 -17C17 2 6 15 -10 12M-15 17L6 -7') };
function boucleSpirale() { return 'M2 2V-4H-6V8H10V-12H-14V16H18'; }
function plaque(K, l, z) { const nb = K.nb, k = z / 48, f = nb ? '#111' : '#ffffff', t = K.o(4.2, '', f), o = { p: (d) => K.p(d, 'none', t), f: (d) => K.p(d, f, K.o(1.5, '', f)), r: (x, y, r) => K.ro(x, y, r, f, RIEN) }; return `<g transform="scale(${n1(k * 100) / 100})">` + K.r(-24, -24, 48, 48, K.c('turq'), 7, K.o(3)) + DESSINS[l](o) + '</g>'; }
/** Trois larges feuilles de bananier au bord de la page : une nervure, des côtes. g : 1 à gauche, 2 à droite. */
function feuilles(K, x, y, g) { const nb = K.nb, m = g === 1 ? 1 : -1; return K.g(x, y, [[-14, 1, '#2a8a66'], [30, .9, '#1c6b4f'], [66, .74, '#2a8a66']].map(([a, k, f], i) => K.g(0, 0, K.p('M0 0C-34 -40 -52 -104 -40 -160C-32 -196 -14 -220 0 -236C14 -220 32 -196 40 -160C52 -104 34 -40 0 0Z', nb ? (i % 2 ? '#e4e4e4' : '#ffffff') : f, K.o(4.5)) + K.p('M0 0V-226' + suite(5, j => `M0 ${-46 - j * 34}Q-18 ${-60 - j * 34} -32 ${-66 - j * 34}M0 ${-46 - j * 34}Q18 ${-60 - j * 34} 32 ${-66 - j * 34}`).join(''), 'none', K.o(3, '', nb ? '#888' : '#13533b')), k, a)).join(''), 1, 0, m); }
/** Le rocher rond du piège, qui commence à rouler. Son centre en (0, 0). */
function rocher(K) { const nb = K.nb, { Fr, D } = crayon(K, 4.5); return Fr(0, 0, 58, nb ? '#eeeeee' : '#a99184', '#eeeeee') + D('M-24 -40l14 18l-8 16l18 10M22 -22l10 16l-12 12M-30 18l16 6l2 16M14 30l16 -4', 4, '#6d574c', '#777777') + D('M58 -48q10 12 12 26M70 -58q14 16 16 34', 4.5); }
/** L'axolotl explorateur : ses branchies en panache, une lampe au front, une corde en travers. Ses pattes en (0, 0), haut de 260. */
function axolotl(K) { const nb = K.nb, c = K.c, { F, Fr, Fv, Fq, D, C } = crayon(K, 4.5), P = c('rose'), B = nb ? '#dddddd' : '#e2486c';
  let s = F('M28 -44C56 -34 84 -40 104 -66C114 -40 100 -4 62 -1C44 0 34 -4 28 -12Z', P) + D('M96 -48q-10 26 -34 34', 3, '#e2486c', '#777777');
  s += [-1, 1].map(g => suite(3, i => { const a = g > 0 ? -34 + i * 28 : 214 - i * 28, b = vers([g * 56, -176], a, 62), m = vers([g * 56, -176], a - 14, 38), q = vers([g * 56, -176], a + 14, 38); return F(`M${g * 50} -176Q${m.map(n1)} ${b.map(n1)}Q${q.map(n1)} ${g * 50} -176Z`, B, '#dddddd', 4) + D(suite(3, k => { const u = vers([g * 56, -176], a, 26 + k * 12); return `M${vers(u, a - 62, 10).map(n1)}L${u.map(n1)}L${vers(u, a + 62, 10).map(n1)}`; }).join(''), 2.6, '#8f1f3e', '#777777'); }).join('')).join('');
  s += [-1, 1].map(g => F(`M${g * 22 - 20} 0C${g * 22 - 22} -34 ${g * 22 + 22} -34 ${g * 22 + 20} 0Z`, P)).join('') + F('M-40 -104C-50 -40 -36 -14 0 -14S50 -40 40 -104Z', P) + F('M-24 -84C-28 -44 -18 -28 0 -28S28 -44 24 -84Z', nb ? '#fff' : '#ffd3da', '#ffffff', 3);
  s += D('M-38 -92L36 -34', 15) + D('M-38 -92L36 -34', 7, '#d9a441', '#ffffff') + D('M-32 -90l4 9M-18 -80l4 9M-4 -69l4 9M10 -58l4 9M24 -47l4 9', 2.6, '#7a4a12', '#777777');
  s += F('M-38 -96C-58 -96 -70 -84 -70 -66C-68 -50 -58 -46 -50 -52C-44 -58 -46 -66 -44 -72Z', P) + D('M-56 -50l-2 -9M-64 -54l0 -9', 3) + F('M38 -96C58 -96 70 -84 70 -66C68 -50 58 -46 50 -52C44 -58 46 -66 44 -72Z', P) + D('M56 -50l2 -9M64 -54l0 -9', 3);
  s += F('M-74 -170C-78 -226 -44 -244 0 -244S78 -226 74 -170C70 -128 40 -108 0 -108S-70 -128 -74 -170Z', P) + [-1, 1].map(g => Fr(g * 42, -176, 10, nb ? '#111' : '#2a1420', '#111111') + K.ro(g * 42 + 3, -180, 3.4, '#fff', RIEN) + C(K.ov(g * 50, -152, 11, 7, '#ff6f8e', 'stroke="none" opacity=".7"'))).join('') + D('M-34 -150Q0 -118 34 -150', 5);
  s += D('M-70 -204Q0 -228 70 -204', 13) + D('M-70 -204Q0 -228 70 -204', 5, '#7a4a12', '#ffffff') + C(`<circle cx="0" cy="-218" r="60" fill="${K.degrade('front', [[0, '#fffbe0', .95], [1, '#fffbe0', 0]], 'rond')}"/>`) + Fr(0, -218, 20, c('or')) + Fr(0, -218, 11, '#ffffff', '#ffffff', 3);
  return s; }

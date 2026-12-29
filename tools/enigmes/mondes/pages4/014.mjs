// RAILS COUPÉS — un circuit de train vu du dessus, sur un quadrillage de 6 × 6 ; six morceaux manquent. Dans la boîte, sept morceaux qu'on n'a pas le droit de tourner : chacun ne va que dans un trou.
// Le piège : quatre virages qui se ressemblent (ils ne diffèrent que par le sens), et l'un d'eux ne sert pas.
// Unicité : verifier() repart du circuit DESSINÉ. Les bouts de rails qui arrivent au bord d'un trou disent de quels côtés la pièce doit s'ouvrir ; une seule pièce de la boîte convient.
import { aplats, doux } from '../outils-4B.mjs';
// Une pièce, c'est l'ensemble des côtés par où passe le rail : h haut, d droite, b bas, g gauche.
const PLAN = [['db', 'gd', 'gd', 'gd', 'gd', 'gb'], ['hb', '', '', '', '', 'hb'], ['hb', '', '', '', '', 'hb'], ['hb', '', '', '', 'db', 'hg'], ['hd', 'gd', 'gd', 'gd', 'hdbg', 'gb'], ['', '', '', '', 'hd', 'hg']];
const TROUS = [[3, 0], [5, 0], [5, 2], [4, 4], [5, 5], [0, 4]], BOITE = [['gb', 'A'], ['hb', 'P'], ['db', 'T'], ['gd', 'V'], ['hd', 'R'], ['hdbg', 'E'], ['hg', 'U']];
const COTE = { h: [0, -1, 'b'], d: [1, 0, 'g'], b: [0, 1, 'h'], g: [-1, 0, 'd'] }, trou = (i, j) => TROUS.some(([a, b]) => a === i && b === j), meme = (a, b) => [...a].sort().join('') === [...b].sort().join('');
const besoin = ([i, j]) => Object.entries(COTE).filter(([, [dx, dy, face]]) => { const v = PLAN[j + dy]?.[i + dx]; if (v && trou(i + dx, j + dy)) throw new Error('deux trous se touchent'); return v?.includes(face); }).map(([k]) => k).join('');
const U = 150, X0 = 75, Y0 = 40, cx = (i) => X0 + (i + .5) * U, cy = (j) => Y0 + (j + .5) * U;
export default { nom: 'Rails coupés', reponse: 'VAPEUR', dur: 1, maths: ['se repérer dans le plan', 'orientation'], mecanisme: 'la pièce qui complète le circuit', monde: 'un train électrique sur le tapis bleu du salon', source: 'classe 14',
  police: 'barlow-condensed', polices: ['bungee'], C: { encre: '#1a1f45', tapis: '#3454b4', tapis2: '#2a4497', tapis3: '#6f8fe6', creme: '#fff4dc', corail: '#ff6b4a', or: '#ffc23d', bois: '#e9b177', bois2: '#d99a5c', traverse: '#b6723c', acier: '#eaf0fb', roux: '#f59b45', corr: '#d3124f' }, NB: { tapis: '#ffffff', tapis2: '#ededed', tapis3: '#dddddd', corail: '#dddddd', or: '#ffffff', bois: '#ffffff', bois2: '#e6e6e6', traverse: '#c4c4c4', acier: '#ffffff', roux: '#ffffff', creme: '#ffffff' },
  consigne: 'Il manque six morceaux de rails. Lequel va dans chaque trou ? <b>Ne les tourne pas.</b> Écris leurs lettres.', pouce: 'Regarde les bouts de rails autour du trou : par où le train entre, par où il sort ?',
  verifier: () => TROUS.map(t => { const b = besoin(t); if (!meme(b, PLAN[t[1]][t[0]])) throw new Error('le trou ' + t + ' ne dit pas sa pièce'); const L = BOITE.filter(q => meme(q[0], b)); if (L.length !== 1) throw new Error('pièces pour ' + t + ' : ' + L.length); return L[0][1]; }).join(''),
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#fff' : K.c('or'), K.o(3.6)) + K.t(0, 1, i + 1, 37, { w: 800 }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, G = 'bungee', n1 = K.n1, { F, R, V, Q, T, L, D } = aplats(K, { trait: 4, nb: 3.6 }), sans = 'stroke="none"', q = K.alea(14);
    // ── Un morceau de voie dans une case de 150, centrée : des traverses de bois, deux rails. ──
    const droite = (a) => K.g(0, 0, K.suite(6, i => K.r(-41, -69 + i * 25, 82, 13, c('traverse'), 3, K.o(2.6))).join('') + [-25, 25].map(x => K.p(`M${x} -75V75`, 'none', K.o(12)) + K.p(`M${x} -75V75`, 'none', K.o(6, 'stroke-linecap="butt"', c('acier')).replace('stroke-linecap="round" ', ''))).join(''), 1, a);
    const virage = (a) => K.g(0, 0, K.g(75, 75, K.suite(5, i => K.g(0, 0, K.r(-116, -6.5, 82, 13, c('traverse'), 3, K.o(2.6)), 1, 9 + i * 18)).join('') + [50, 100].map(r => K.p(`M${-r} 0A${r} ${r} 0 0 1 0 ${-r}`, 'none', K.o(12)) + K.p(`M${-r} 0A${r} ${r} 0 0 1 0 ${-r}`, 'none', K.o(6, '', c('acier')))).join('')), 1, a);
    const croix = () => [0, 90].map(a => K.g(0, 0, [-69, 56].map(y => K.r(-41, y, 82, 13, c('traverse'), 3, K.o(2.6))).join(''), 1, a)).join('') + K.r(-44, -44, 88, 88, c('traverse'), 8, K.o(2.8)) + [0, 90].map(a => K.g(0, 0, [-25, 25].map(x => K.p(`M${x} -75V75`, 'none', K.o(12))).join(''), 1, a)).join('') + [0, 90].map(a => K.g(0, 0, [-25, 25].map(x => K.p(`M${x} -75V75`, 'none', K.o(6, '', c('acier')))).join(''), 1, a)).join('');
    const voie = (p, nom) => { const S = [...p].sort().join(''); return K.dans('v' + nom, '<rect x="-75" y="-75" width="150" height="150"/>', { bh: () => droite(0), dg: () => droite(90), bd: () => virage(0), bg: () => virage(90), gh: () => virage(180), dh: () => virage(270), bdgh: croix }[S]()); };
    // ── Le parquet, puis le tapis et sa frange. ──
    let s = K.fond(c('bois')) + K.suite(6, i => { const y = 960 + i * 104; return L(`M-30 ${y}H1080`, 3, '#c98748', '#c9c9c9') + K.suite(4, k => L(`M${((k * 330 + i * 190) % 1200) - 60} ${y}V${y + 104}`, 3, '#c98748', '#c9c9c9')).join('') + D(K.suite(5, () => { const x = q(-20, 980), Y = y + q(18, 90); return K.p(`M${n1(x)} ${n1(Y)}q${n1(q(30, 60))} -7 ${n1(q(90, 150))} 0`, 'none', K.o(3, 'opacity=".55"', '#d99a5c')); }).join('')); }).join('');
    s += D(K.r(-30, 976, 1110, 30, '#8a5426', 0, 'stroke="none" opacity=".28"')) + L(K.suite(62, i => `M${-24 + i * 18} 966q${i % 2 ? 3 : -4} 14 ${i % 3 - 1} 27`).join(''), 6, '#fff4dc', '#888888') + Q(-30, -30, 1110, 1000, c('tapis'), 0, '#ffffff', 4);
    // Le dessin du tapis : un filet, des losanges, des étoiles.
    s += D(`<rect x="-30" y="-70" width="1110" height="974" fill="${K.motif('tapis', 150, 150, `<path d="M75 9L141 75L75 141L9 75Z" fill="#2f4da8"/><path d="M75 41L109 75L75 109L41 75Z" fill="#3b5dc2"/><path d="M75 63l12 12l-12 12l-12 -12zM0 -11l11 11l-11 11l-11 -11zM150 -11l11 11l-11 11l-11 -11zM0 139l11 11l-11 11l-11 -11zM150 139l11 11l-11 11l-11 -11z" fill="#6f8fe6"/>`)}" transform="translate(0 40)"/>`);
    s += L('M-30 944H1080', 7, '#ffc23d', '#111') + D(L('M-30 956H1080', 4, '#ff6b4a'));
    // Le milieu du circuit : un grand médaillon clair, pour le titre et pour le chat.
    s += D(K.p(doux([[238, 200], [812, 200], [812, 480], [700, 490], [676, 632], [238, 632]], 46), '#2a4497', sans));
    // Les trous : le sol nu, un pointillé, un numéro.
    s += PLAN.flatMap((l, j) => l.map((p, i) => !p ? '' : K.g(cx(i), cy(j), trou(i, j) ? '' : voie(p, `${i}-${j}`)))).join('');
    s += TROUS.map(([i, j], k) => K.g(cx(i), cy(j), K.r(-69, -69, 138, 138, nb ? '#fff' : c('creme'), 14, K.o(4.4, 'stroke-dasharray="15 12"', nb ? '#111' : c('corail'))) + K.corr(K.g(0, 0, voie(PLAN[j][i], 'c' + k))) + (K.sol ? '' : K.ro(0, 0, 38, nb ? '#fff' : c('or'), K.o(4.4)) + K.t(0, 2, k + 1, 58, { w: 800 })) + K.corr(K.ro(0, 0, 31, '#fff', K.o(5, '', K.ROUGE)) + K.t(0, 1, BOITE.find(b => meme(b[0], PLAN[j][i]))[1], 46, { w: 800, f: K.ROUGE })))).join('');
    // ── Le train : une locomotive vue du dessus et ses deux wagons, qui montent. ──
    const att = (y) => K.li(cx(0), y - 14, cx(0), y + 14, 9);
    s += D(K.r(cx(0) - 36, 214, 92, 432, '#16224f', 20, 'stroke="none" opacity=".32"')) + att(362) + att(504);
    s += K.g(cx(0), 0, F('M-42 352V236C-42 206 -26 190 0 190C26 190 42 206 42 236V352Z', c('corail'), '#fff') + Q(-54, 336, 108, 20, c('or'), 6, '#ddd') + F('M-28 218L-46 198H46L28 218', '#26306a', '#bbb') + R(0, 226, 17, '#26306a', '#ddd') + R(0, 226, 8, '#0f1433', '#111') + Q(-42, 256, 84, 82, c('or'), 10) + K.t(0, 299, K.n, 60, { w: 800 }));
    s += K.g(cx(0), 0, Q(-43, 376, 86, 116, '#26306a', 10, '#fff') + Q(-33, 386, 66, 96, '#3a4688', 6, '#eee') + [[-14, 408, 15], [15, 414, 13], [-2, 434, 17], [-17, 458, 13], [16, 456, 15]].map(([x, y, r]) => F(doux([[x - r, y + 4], [x - r * .4, y - r], [x + r * .7, y - r * .8], [x + r, y + 3], [x + r * .3, y + r], [x - r * .7, y + r * .8]], 4), '#141a3a', '#777')).join(''));
    s += K.g(cx(0), 0, Q(-43, 518, 86, 118, '#3fb58f', 10, '#fff') + K.suite(4, i => K.p(`M-43 ${541 + i * 24}H43`, 'none', K.o(3))).join('') + Q(-16, 554, 32, 46, '#ffffff', 8));
    // La fumée, qui remonte et s'effiloche.
    s += D([[150, 172, 17], [128, 140, 24], [160, 110, 20]].map(([x, y, r]) => K.ro(x, y, r, '#ffffff', 'stroke="none" opacity=".85"')).join(''));
    // ── Le titre, coupé net. ──
    const dit = (x, y, t, z, a) => K.g(x, y, K.decor(K.t(6, 8, t, z, { F: G, f: nb ? '#bbb' : '#131a40' })) + K.t(0, 0, t, z, { F: G, f: nb ? '#fff' : c('creme'), q: `stroke="${E}" stroke-width="9" stroke-linejoin="round" paint-order="stroke"` }), 1, a);
    s += dit(524, 272, 'RAILS', 158, 0) + dit(374, 412, 'COU', 122, -3) + dit(678, 425, 'PÉS', 116, 4) + F('M520 340L536 372L518 396L540 424L522 460L506 460L524 426L502 398L520 372L504 340Z', c('or'), '#fff');
    // ── Le chat, tout du long, qui n'a rien vu. ──
    const RX = c('roux'), r2 = nb ? '#888' : '#d8742a';
    s += K.g(452, 566, D(K.ov(6, 12, 178, 50, '#16224f', 'stroke="none" opacity=".35"')) + T('M150 16C206 34 226 -6 196 -26C184 -34 170 -26 176 -14', 20, RX) + T('M-60 36L-92 58M-24 42L-46 62M96 38L128 58M66 44L92 62', 19, RX) + F('M-128 0C-124 -46 -60 -52 0 -50C76 -56 158 -50 164 0C166 44 90 50 20 50C-60 52 -130 46 -128 0Z', RX) + L('M-30 -48C-22 -30 -22 -18 -28 -6M6 -50C14 -30 14 -18 8 -4M42 -51C50 -32 50 -20 44 -6M78 -52C86 -34 86 -22 80 -8M112 -50C120 -34 120 -22 114 -10', 8, r2, '#999')
      + F('M-166 -38L-186 -74L-136 -58ZM-104 -52L-72 -70L-82 -28Z', RX) + F('M-196 -4C-198 -42 -168 -60 -132 -60C-94 -60 -70 -38 -72 -2C-74 34 -104 48 -134 48C-168 48 -194 30 -196 -4Z', RX) + D(K.ov(-134, 20, 30, 20, '#ffe3bd', sans)) + L('M-172 -4Q-160 8 -148 -4M-120 -4Q-108 8 -96 -4M-146 24Q-140 32 -134 24Q-128 32 -122 24', 4.6) + F('M-141 12H-127L-134 21Z', '#ff8f9f', '#777', 2.6) + L('M-134 -58V-40M-150 -56V-42M-118 -56V-42', 6, r2, '#999') + L('M-172 18L-206 14M-172 26L-204 32M-96 18L-62 14M-96 26L-64 32', 3));
    s += K.t(618, 506, 'z', 38, { F: G, f: nb ? '#777' : c('tapis3') }).replace('<text', '<text class="decor"') ;
    // ── La notice, à cheval sur le tapis et le parquet. ──
    s += K.g(376, 868, D(K.r(-296, -66, 604, 150, '#16224f', 8, 'stroke="none" opacity=".35"')) + K.r(-304, -74, 604, 150, c('creme'), 8, K.o(4.2))) + K.consigne(88, 797, 576, 144, { z: 42.5, w: 600, lh: 1.08, a: 'center', v: 'center' });

    // ── La boîte de rails. ──
    s += D(K.r(60, 1024, 946, 228, '#8a5426', 16, 'stroke="none" opacity=".35"')) + Q(50, 1012, 950, 230, c('corail'), 16, '#ddd') + D(K.r(50, 1012, 950, 12, '#ff8f73', 8, sans));
    s += BOITE.map(([p, l], i) => { const x = 525 + (i - 3) * 131; return K.r(x - 61, 1026, 122, 202, '#fff', 8, K.o(4)) + D(K.r(x - 57, 1030, 114, 116, '#ffe9c4', 5, sans)) + K.g(x, 1088, voie(p, 'b' + i), .745) + L(`M${x - 57} 1147H${x + 57}`, 3) + K.t(x, 1189, l, 66, { w: 800 }); }).join('');
    // La difficulté : trois feux de signal.
    s += K.points(704, 503, { pas: 37, signe: (x, y, p) => (x === 704 ? K.r(682, 481, 118, 44, nb ? '#fff' : '#131a40', 22, K.o(3.6)) : '') + K.ro(x, y, 13, p ? (nb ? '#111' : c('or')) : nb ? '#fff' : '#3a4688', K.o(3.4)) });
    // ── Les cases : six wagons à la queue leu leu. ──
    s += L('M60 1459H990', 7, '#1a1f45', '#111') + L('M96 1392H960', 10);
    return s + K.cases(1318, { cote: 106, jeu: 45, z: 82, marque: 41, dessin: (x, y, k, i) => K.r(x - 12, y - 10, k + 24, k + 20, [c('or'), c('corail'), nb ? '#fff' : '#3fb58f'][i % 3], 9, K.o(4)) + K.r(x, y, k, k, '#fff', 5, K.o(3.6)) + [22, k - 22].map(a => R(x + a, y + k + 18, 16, '#26306a', '#ddd') + R(x + a, y + k + 18, 5, c('or'), '#fff', 2.6)).join('') }) + K.pied({ z: 21, w: 600 }); },
  etapes: ['On pose son doigt sur le bout d’un rail et on cherche l’autre bout. Tout droit : V. Puis un virage : A. Tout droit, mais debout : P.', 'Au carrefour, la croix : E. Encore deux virages, U et R. Le train peut repartir, à toute vapeur !'] };

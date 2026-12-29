// LA VERRIÈRE — quatre chevrons, quatre poutres, un seul angle connu : 70°. Lesquels, parmi les angles qui portent une lettre, mesurent 70° À COUP SÛR ? Leurs lettres, une rangée de vitres après l'autre, font le mot (« rangée par rangée » se lisait aussi en suivant les barres : NSDAW).
// Les pièges : une poutre et un chevron SANS signe de parallélisme, tracés à 4° près (l'œil les croit parallèles, rien ne le dit : on ne peut rien conclure) ; les supplémentaires (110°) ; le reste d'un angle plat (40°).
// Unicité : verifier() ne se sert que du codage : deux droites au même signe sont parallèles, deux angles au même trait sont égaux. Il en déduit chaque mesure ou « on ne sait pas », et contrôle ses déductions sur le dessin, qui est vrai.
import { chevrons, mesure } from '../maths.mjs';
import { aplats, croise, M, RIEN, secteur, vers } from '../outils-5-09.mjs';
// Les droites : un point, une direction, et leur signe (0 : aucun).
const DR = { h1: [[525, 578], 0, 2], h2: [[525, 756], 0, 2], g: [[465, 930], 4, 0], h4: [[525, 1104], 0, 2], r1: [[164, 1104], 70, 1], r2: [[404, 1104], 70, 1], s: [[626, 1104], 66, 0], r3: [[838, 1104], 70, 1] };
const autre = (d) => vers(d[0], d[1], 50), pt = (u, v) => croise(DR[u][0], autre(DR[u]), DR[v][0], autre(DR[v])), DONNE = ['r2', 'h4', 0, 70], W = ['r1', 'h2', 140];   // W : la barre en biais, posée au croisement de r1 et h2
// Les angles à lettre : [lettre, chevron, poutre, de tel cap à tel cap, distance de l'étiquette, rangée].
const AN = [['E', 'r1', 'h1', 70, 180, 74, 1], ['S', 'r2', 'h1', 0, 70, 84, 1], ['O', 'r1', 'h2', 140, 180, 112, 2], ['A', 'r1', 'h2', 70, 140, 106, 2], ['N', 'r2', 'h1', 180, 250, 84, 2], ['R', 's', 'h1', 180, 246, 84, 2], ['D', 'r1', 'h2', 180, 250, 84, 3], ['U', 'r1', 'g', 4, 70, 84, 3], ['W', 'r2', 'h2', 180, 250, 84, 3], ['P', 's', 'h2', 180, 246, 84, 3], ['I', 'r1', 'h4', 0, 70, 84, 4], ['T', 'r2', 'g', 184, 250, 84, 4], ['L', 's', 'h4', 0, 66, 84, 4], ['C', 'r3', 'h4', 0, 70, 84, 4], ['M', 'r1', 'h4', 250, 360, 70, 5], ['H', 'r2', 'h4', 180, 250, 84, 5], ['V', 's', 'h4', 180, 246, 84, 5], ['B', 'r3', 'h4', 250, 360, 70, 5]];
/** Ce que le codage permet d'affirmer : la mesure, ou null. */
const sur = ([, r, h, a, b]) => { const memeSigne = (u, v) => u === v || (DR[u][2] && DR[u][2] === DR[v][2]), V = 70; if (r === W[0] && h === W[1] && (a === W[2] || b === W[2])) return b === W[2] ? V : 180 - 2 * V; if (!memeSigne(r, DONNE[0]) || !memeSigne(h, DONNE[1])) return null; return a % 180 === 0 && b % 180 === 70 ? V : 180 - V; };
const place = ([, r, h, a, b, d]) => vers(pt(r, h), (a + b) / 2, d), dessine = ([, r, h, a, b]) => { const S = pt(r, h); return mesure(vers(S, a, 80), S, vers(S, b, 80)); };
const bons = () => AN.filter(m => { const v = sur(m), w = dessine(m); if (!Number.isFinite(w)) throw new Error(m[0] + ' : angle introuvable'); if (v !== null && Math.abs(v - w) > .01) throw new Error(`${m[0]} : ${v} déduit, ${w} dessiné`); if (v === null && Math.abs(w - 70) < 3) throw new Error(m[0] + ' : le dessin ferait croire à 70°'); return v === 70; }).sort((p, q) => p[6] - q[6] || place(p)[0] - place(q)[0]);
export default { nom: 'La verrière', reponse: 'SANDWICH', dur: 3, maths: ['parallèles et sécante : quels angles sont égaux ?'], mecanisme: 'ce qui est sûr, ce qui ne l’est pas', monde: 'la grande verrière d’une gare au soleil levant, fer vert et verre pâle', source: '5e, chapitre 9',
  police: 'quicksand', polices: ['federo', 'dm-sans'], C: { encre: '#0f2a29', fer: '#17443f', laiton: '#dba63f', verre: '#e2f2ec', quai: '#e9d9bd', creme: '#fff8e4', corr: '#c2183c' }, NB: { fer: '#ffffff', laiton: '#ffffff', verre: '#ffffff', quai: '#ffffff', creme: '#ffffff' },
  consigne: 'Les barres au même signe sont parallèles, les angles au même trait sont égaux. Pour le reste, ne te fie pas à tes yeux ! Quels angles mesurent 70° à coup sûr ? Écris leurs lettres de gauche à droite, une rangée de vitres après l’autre, en partant du haut.', pouce: 'Une barre presque parallèle n’est pas parallèle : seul le signe le prouve.',
  verifier: () => { const L = bons(); if (L.length !== 8) throw new Error(L.length + ' angles sûrs'); return L.map(m => m[0]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { F, R, V, Q, T, L, D } = aplats(K, { trait: 4, nb: 4 }), G = 'federo', n1 = K.n1, q = K.alea(90);
    let s = K.fond(nb ? '#fff' : K.degrade('hall', [[0, '#0d2b2a'], [.5, '#17443f'], [1, '#1d524b']]));
    // ── Le vitrail : une grande arche, des carreaux de couleurs pâles, le soleil derrière. ──
    const arche = 'M44 1238V790C44 520 250 372 525 372C800 372 1006 520 1006 790V1238Z', X = (u, h) => pt(u, h), tons = ['#e2f2ec', '#f9ecc6', '#d3ebe6', '#fbdcc4', '#eef6e6', '#cfe6ea', '#fdf3d6'];
    const lignes = ['g0', 'r1', 'r2', 's', 'r3', 'g9'], rangs = ['haut', 'h1', 'h2', 'g', 'h4', 'bas'], DX = { ...DR, g0: [[-60, 1104], 90], g9: [[1110, 1104], 90], haut: [[525, 300], 0], bas: [[525, 1260], 0] }, xx = (u, v) => croise(DX[u][0], vers(DX[u][0], DX[u][1], 50), DX[v][0], vers(DX[v][0], DX[v][1], 50));
    let verre = ''; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) verre += K.p(`M${M(xx(lignes[i], rangs[j]))}L${M(xx(lignes[i + 1], rangs[j]))}L${M(xx(lignes[i + 1], rangs[j + 1]))}L${M(xx(lignes[i], rangs[j + 1]))}Z`, tons[(i * 3 + j * 2) % 7], RIEN);
    const soleil = D(K.ro(742, 660, 330, K.degrade('soleil', [[0, '#ffe9a0', .95], [.35, '#ffdf94', .55], [1, '#ffe3a0', 0]], 'rond'), RIEN));
    s += K.dans('arche', `<path d="${arche}"/>`, (nb ? '' : verre + soleil + K.suite(26, () => { const x = q(40, 1000), y = q(380, 1230), l = q(24, 70); return K.p(`M${n1(x)} ${n1(y)}l${n1(l * .5)} ${n1(-l)}`, 'none', K.o(q(3, 7), 'opacity=".5"', '#ffffff')); }).join('')));
    // ── Les barres de fer : toutes pareilles, avec ou sans signe. ──
    const barre = ([p, d]) => `M${M(vers(p, d, 1200))}L${M(vers(p, d + 180, 1200))}`, SW = pt('r1', 'h2');
    const fer = (e, f) => Object.values(DR).map(b => `<path d="${barre(b)}" fill="none" stroke="${f}" stroke-width="${e}"/>`).join('') + `<path d="M${M(SW)}L${M(vers(SW, W[2], 420))}" fill="none" stroke="${f}" stroke-width="${e}"/>`;
    // D'abord les secteurs, sous le fer.
    const arc = (S, r, a, b, f) => K.p(secteur(S, r, a, b), f, RIEN) + K.p(secteur(S, r, a, b).replace(/^M[^L]*L/, 'M').replace('Z', ''), 'none', K.o(4));
    s += K.dans('arche2', `<path d="${arche}"/>`, AN.map(m => arc(pt(m[1], m[2]), m[4] - m[3] < 50 ? 74 : 50, m[3], m[4], nb ? '#fff' : '#ffffff')).join('') + arc(pt('r1', 'h2'), 50, 0, 70, '#ffffff') + arc(pt(DONNE[0], DONNE[1]), 58, DONNE[2], DONNE[3], nb ? '#ddd' : '#ffcf4a') + fer(10, E) + fer(3, nb ? '#fff' : '#3f8178'));
    // Deux angles égaux, au pied de la barre en biais : un trait sur chacun.
    s += [35, 105].map(a => `<path d="M${M(vers(SW, a, 40))}L${M(vers(SW, a, 60))}" ${K.o(4.6)}/>`).join('');
    // Les rivets des croisements.
    s += ['r1', 'r2', 's', 'r3'].flatMap(u => ['h1', 'h2', 'g', 'h4'].map(v => pt(u, v))).filter(([x, y]) => x < 985 && !(x > 880 && y < 620)).map(P => K.ro(...P, 9, nb ? '#fff' : c('laiton'), K.o(3.6))).join('');
    // Les signes de parallélisme, sur de petites plaques.
    const signe = (P, d, n) => K.g(...P, K.ro(0, 0, 21, '#fff', K.o(3.4)) + K.p(n === 2 ? 'M-9 -9L0 0L-9 9M2 -9L11 0L2 9' : 'M-5 -10L6 0L-5 10', 'none', K.o(4.8)), 1, -d);
    s += [['h1', 484], ['h2', 646], ['h4', 734]].map(([h, x]) => signe([x, DR[h][0][1]], 0, 2)).join('') + [['r1', 846], ['r2', 846], ['r3', 1018]].map(([r, y]) => signe(croise(DR[r][0], autre(DR[r]), [0, y], [100, y]), 70, 1)).join('');
    // L'arche elle-même, ses rivets, sa clé de voûte.
    s += K.p(arche, 'none', K.o(30)) + K.p(arche, 'none', K.o(21, '', nb ? '#fff' : '#2a6b62')) + K.p(arche, 'none', K.o(3, 'stroke-dasharray="1 26"', nb ? '#111' : '#dba63f').replace('stroke-width="3"', 'stroke-width="8"'));
    // La solution, puis les étiquettes.
    const OK = bons(); s += K.corr(OK.map(m => K.ro(...place(m), 31, K.ROUGE, RIEN)).join(''));
    { const S = pt(DONNE[0], DONNE[1]), P = vers(S, 35, 108); s += K.r(P[0] - 41, P[1] - 23, 82, 46, nb ? '#fff' : '#ffcf4a', 10, K.o(4)) + K.t(P[0] + 3, P[1] + 1, '70°', 36, { F: 'dm-sans', w: 800 }); }
    s += AN.map(m => { const P = place(m); return K.ro(...P, 24, '#fff', K.o(4)) + K.t(P[0], P[1] + 1, m[0], 35, { F: 'dm-sans', w: 800 }); }).join('');
    // ── Le fronton : le titre, l'horloge au numéro, les lanternes, la consigne. ──
    const volute = (x, y, g) => K.g(x, y, K.p('M0 0C40 -6 84 -20 84 -54C84 -82 44 -84 44 -58C44 -44 62 -42 64 -54M0 0C30 14 62 22 74 48C82 68 54 78 50 60C48 50 60 48 62 56', 'none', K.o(6, '', nb ? '#999' : '#3f8178')), 1, 0, g);
    s += volute(66, 440, -1) + volute(984, 440, 1);
    s += K.t(66, 107, 'La verrière', 108, { F: G, a: 'start', f: nb ? '#fff' : c('creme'), q: nb ? 'stroke="#111" stroke-width="7" stroke-linejoin="round" paint-order="stroke"' : '' });
    s += K.ro(908, 100, 60, nb ? '#fff' : c('laiton'), K.o(5)) + K.ro(908, 100, 47, nb ? '#fff' : c('creme'), K.o(4)) + K.suite(12, i => { const a = i * 30; return K.p(`M${M(vers([908, 100], a, 38))}L${M(vers([908, 100], a, 45))}`, 'none', K.o(3.4)); }).join('') + K.t(908, 102, K.n, 44, { F: 'dm-sans', w: 800 });
    s += K.points(730, 104, { pas: 40, signe: (x, y, p) => K.g(x, y, K.p('M0 -27V-19M-12 -15H12L15 13H-15ZM-9 -19H9V-15H-9ZM-11 13H11V19H-11Z', p ? nb ? '#111' : '#ffcf4a' : nb ? '#fff' : 'none', K.o(3.2, '', nb ? '#111' : '#ffcf4a'))) });
    s += K.r(66, 172, 918, 178, nb ? '#fff' : c('creme'), 10, K.o(4.4)) + K.consigne(84, 173, 882, 176, { F: 'dm-sans', z: 34, w: 600, lh: 1.22, ls: -.5, a: 'center', v: 'center' });
    // ── Le quai : un train qui attend, puis les huit valises. ──
    s += K.p('M-40 1330H1090V1640H-40Z', nb ? '#fff' : c('quai'), RIEN) + F('M-40 1258H1090V1332H-40Z', '#b8402f', '#ffffff', 4.4) + D(K.p('M-40 1312H1090V1320H-40Z', '#fff8e4', RIEN)) + K.suite(9, i => { const x = 24 + i * 118; return K.r(x, 1267, 88, 38, nb ? '#fff' : '#ffe7a3', 7, K.o(3.6)) + K.dans('w' + i, `<rect x="${x + 2}" y="1269" width="84" height="34" rx="5"/>`, K.g(x + 44, 1306, voyageur(K, i), 1.15)); }).join('');
    s += K.li(-40, 1332, 1090, 1332, 6) + D(K.p('M-40 1335H1090V1343H-40Z', '#dba63f', RIEN));
    s += D(K.p('M-40 1496H1090V1640H-40Z', '#17443f', RIEN));
    const cuirs = ['#a5532d', '#17635a', '#c98a2c', '#7a3b5e', '#3b5f8a', '#a5532d', '#17635a', '#c98a2c'];
    return s + K.cases(1390, { cote: 82, jeu: 34, F: 'dm-sans', z: 60, dessin: (x, y, k, i) => K.p(`M${x + k / 2 - 17} ${y - 10}V${y - 26}Q${x + k / 2 - 17} ${y - 32} ${x + k / 2 - 10} ${y - 32}H${x + k / 2 + 10}Q${x + k / 2 + 17} ${y - 32} ${x + k / 2 + 17} ${y - 26}V${y - 10}`, 'none', K.o(6)) + K.r(x - 11, y - 10, k + 22, k + 22, nb ? '#fff' : cuirs[i], 12, K.o(4.4)) + K.p(`M${x - 11} ${y + 8}h9M${x - 11} ${y + k - 8}h9M${x + k + 2} ${y + 8}h9M${x + k + 2} ${y + k - 8}h9`, 'none', K.o(3.4)) + K.r(x, y, k, k, '#fff', 5, K.o(4)) }) + K.pied({ F: 'dm-sans', z: 19, w: 500, f: nb ? '#111' : c('creme') }); },
  etapes: ['Entre une poutre à deux chevrons et une barre à un seul, tout est sûr : correspondants, alternes-internes ou opposés, S, N, D, W, I, C et H valent 70°.', 'Le même trait donne A = 70° ; il reste 180 − 70 − 70 = 40° pour O. E, M et B : 180 − 70 = 110°.', 'R, U, P, T, L et V sont sur les deux longues barres sans signe : on ne peut rien dire.'] };
/** Des têtes derrière les vitres : oreilles rondes, pointues ou longues. */
function voyageur(K, i) { const nb = K.nb, f = nb ? '#cccccc' : ['#17443f', '#7a3b2c', '#3b3f6b'][i % 3], o = (d) => K.p(d, f, 'stroke="none"'); return [o('M-17 2C-22 -26 22 -26 17 2Z') + o('M-20 -18a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM6 -18a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z'), o('M-16 2C-19 -16 -14 -18 -14 -28L-4 -17H4L14 -28C14 -18 19 -16 16 2Z'), o('M-14 2C-17 -14 -8 -16 -9 -34C-3 -34 -3 -20 -1 -16C1 -20 1 -34 9 -34C8 -16 17 -14 14 2Z')][(i * 2 + (i / 4 | 0)) % 3]; }

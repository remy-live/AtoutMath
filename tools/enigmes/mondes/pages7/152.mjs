// UN DÉFILÉ TRÈS POINTU — cinq lévriers, cinq chapeaux (quatre pyramides régulières et un cône), huit patrons sur la table de coupe : trois ne se referment pas. On écrit sous chaque mannequin la lettre du patron de son chapeau.
// Les pièges : regarder seulement la forme de la base (chaque faux patron a la bonne) ; cinq triangles pour six côtés ; des triangles trop courts, dont les pointes ne se rejoignent pas ; un triangle au lieu d'une part de disque pour enrouler un cône. Les 16 fausses suites ont été passées au dictionnaire : aucun mot.
// Unicité : verifier() replie les patrons DESSINÉS : longueurs des arêtes qui se recollent, nombre de triangles, pointes qui se rejoignent au-dessus du centre, arc du secteur égal au tour du disque.
import { M, RIEN, casesA, cav, cone, crayon, exige, n1, pyramide, refermeCone, refermePyramide, regulier, seul, signes, solide, suite, titre } from '../outils-7-16.mjs';
const RAD = Math.PI / 180, som = (p, q, l) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), h = Math.sqrt(l * l - d * d / 4); return [(p[0] + q[0]) / 2 - (q[1] - p[1]) / d * h, (p[1] + q[1]) / 2 + (q[0] - p[0]) / d * h]; };
/** Une base régulière à n côtés de longueur c, un côté en bas, et ses triangles couchés tout autour (les côtés de « sans » n'en ont pas). */
const etoilee = (n, c, l, sans = []) => { const R = c / 2 / Math.sin(Math.PI / n), base = suite(n, i => { const a = (90 + 180 / n - i * 360 / n) * RAD; return [R * Math.cos(a), R * Math.sin(a)]; }); return { n, base, T: base.map((p, i) => [p, base[(i + 1) % n], som(p, base[(i + 1) % n], l)]).filter((_, i) => !sans.includes(i)) }; };
/** Les n triangles en éventail, la base accrochée au triangle du milieu. */
const eventail = (n, c, l) => { const a = 2 * Math.asin(c / 2 / l), p = suite(n + 1, i => { const t = Math.PI / 2 - (i - n / 2) * a; return [l * Math.cos(t), l * Math.sin(t)]; }), k = (n - 1) / 2, [A, B] = [p[k], p[k + 1]], base = [A, B]; for (let i = 2; i < n; i++) { const [U, V] = base.slice(-2), t = Math.atan2(V[1] - U[1], V[0] - U[0]) + 2 * Math.PI / n; base.push([V[0] + c * Math.cos(t), V[1] + c * Math.sin(t)]); } return { n, base, T: suite(n, i => [p[i], p[i + 1], [0, 0]]) }; };
const R0 = 104, A0 = 150;
const PATRONS = [{ l: 'L', triangle: { c: 124, h: 108, r: 40 } }, { l: 'A', secteur: { R: R0, a: A0, r: R0 * A0 / 360 } }, { l: 'N', ...eventail(3, 76, 118) }, { l: 'T', ...etoilee(4, 68, 76) },
  { l: 'C', ...etoilee(5, 48, 76) }, { l: 'R', ...etoilee(6, 36, 70, [2]) }, { l: 'I', ...etoilee(4, 104, 59) }, { l: 'O', ...etoilee(6, 36, 70) }];
const CHAPEAUX = [{ n: 5, a: 68 }, { cone: true }, { n: 3, a: -76 }, { n: 6, a: 8 }, { n: 4, a: 28 }];
const ferme = (p) => p.secteur ? refermeCone(p.secteur) : p.triangle ? false : refermePyramide(p).ferme, bon = (h) => seul(PATRONS, p => ferme(p) && (h.cone ? !!p.secteur : p.n === h.n), 'patron');
export default { nom: 'Un défilé très pointu', reponse: 'CANOT', dur: 1, maths: ['reconnaître un patron de pyramide ou de cône'], mecanisme: 'des patrons, dont trois ratés', monde: 'un défilé de haute couture, cinq lévriers très snobs et leurs chapeaux pointus', source: '4e, chapitre 16',
  police: 'dm-sans', polices: ['abril-fatface'], C: { encre: '#1d1a2b', rouge: '#d63a27', rouge2: '#c02f20', creme: '#fff8ec', table: '#f3d9c4', papier: '#fffdf8', rose: '#ffc9cf', or: '#f6bf4f', gris: '#b9c2d6', sable: '#ecc793', blanc: '#ffffff', brun: '#cf9468', corr: '#0b63c9' },
  NB: { rouge: '#ffffff', rouge2: '#e4e4e4', creme: '#ffffff', table: '#ffffff', papier: '#ffffff', rose: '#ffffff', or: '#ffffff', gris: '#dddddd', sable: '#ffffff', blanc: '#ffffff', brun: '#cccccc' },
  consigne: 'Quel patron a servi à faire chaque chapeau ? Trois patrons sont ratés : ils ne se referment pas. Écris sous chaque lévrier la lettre du bon patron.', pouce: 'Compte les triangles. Leurs pointes peuvent-elles se rejoindre ? Et le tour du disque ?',
  verifier: () => { exige(PATRONS.filter(p => !ferme(p)).length === 3, 'trois patrons ratés'); return CHAPEAUX.map(h => bon(h).l).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, D, C, T } = crayon(K, 4), clair = nb ? '#111111' : '#fff8ec', X = suite(5, i => 158 + i * 183.5);
    let s = K.fond(nb ? '#fff' : c('rouge')) + C(suite(5, i => K.p(`M${X[i] - 26} -40L${X[i] - 118} 850H${X[i] + 118}L${X[i] + 26} -40Z`, '#dc4632', RIEN)).join(''));
    s += titre(K, 66, 92, 'Un défilé très pointu', 74, { F: 'abril-fatface', a: 'start', f: nb ? E : '#fff8ec' });
    s += Fr(928, 90, 46, c('or')) + K.t(928, 92, K.n, 42, { w: 800 }) + signes(K, 884, 164, 44, (p) => F('M0 -19L15 16Q0 23 -15 16Z', p ? c('or') : c('rouge2'), p ? '#111111' : '#ffffff', 3.4));
    s += K.consigne(66, 142, 800, 214, { z: 42, w: 600, lh: 1.2, f: clair });
    // Le podium.
    s += F('M-40 772H1090V930H-40Z', c('creme')) + C(K.p('M-40 772H1090V786H-40Z', '#e8d8c2', RIEN)) + D('M-40 772H1090', 4);
    // ── Les cinq mannequins : le lévrier, son chapeau, sa case. ──
    s += CHAPEAUX.map((h, i) => { const x = X[i], y = 772, robe = ['gris', 'blanc', 'sable', 'blanc', 'brun'][i], u = 65, b = y - 234; let g = levrier(x, y, i, c(robe));
      const ton = c(['or', 'rose', 'papier', 'or', 'papier'][i]), P = cav(x + 2, b + 6, u, { k: .46, a: 40 }); g += h.cone ? cone(K, [x + 2, b + 2], 64, 18, 158, { f: ton, e: 4, ec: 3, tirets: '2 8' }).svg : solide(K, pyramide(regulier(h.n, 1, h.a), 2.45), P, { f: (n) => nb ? '#ffffff' : K.mele(ton, n[0] > .3 ? E : '#ffffff', n[0] > .3 ? .16 : .1), e: 4, ec: 3, tirets: '2 8' });
      return g; }).join('') + casesA(K, X.map(x => [x - 54, 798]), { cote: 108, rx: 4, z: 82, e: 5 });
    // ── La table de coupe et ses huit patrons. ──
    s += F('M-40 928H1090V1640H-40Z', c('table')) + C(suite(24, i => K.p(`M${-10 + i * 46} 928v${i % 5 ? 10 : 18}`, 'none', K.o(3, '', '#c79c7e'))).join('')) + K.t(525, 968, 'Les patrons ne sont pas à l’échelle des chapeaux.', 36, { w: 600 });
    s += PATRONS.map((p, i) => { const x = 180.7 + (i % 4) * 229.5, y = 1112 + Math.floor(i / 4) * 254, bien = CHAPEAUX.some(h => bon(h) === p), tr = K.o(4.4), pli = K.o(3); let f = '', B;
      if (p.secteur) { const { R, a, r } = p.secteur, t = a / 2 * RAD, q = (k) => [R * Math.sin(k), R * Math.cos(k)]; B = [0, R + 2 * r]; f = K.p(`M0 0L${M(q(-t))}A${R} ${R} 0 ${a > 180 ? 1 : 0} 0 ${M(q(t))}Z`, c('papier'), tr) + K.ro(0, R + r, r, c('papier'), tr); }
      else if (p.triangle) { const { c: k, h, r } = p.triangle; B = [0, h + 2 * r]; f = K.p(`M0 0L${-k / 2} ${h}H${k / 2}Z`, c('papier'), tr) + K.ro(0, h + r, r, c('papier'), tr); }
      else { const Y = [...p.base, ...p.T.flat()].map(q => q[1]); B = [Math.min(...Y), Math.max(...Y)]; f = p.T.map(t => K.p('M' + t.map(M).join('L') + 'Z', c('papier'), tr)).join('') + K.p('M' + p.base.map(M).join('L') + 'Z', c('papier'), tr); }
      const g = K.g(x, y - (B[0] + B[1]) / 2, f); const d = p.secteur ? 62 : p.triangle ? 70 : p.n === 3 ? 78 : 0, Y = y - (B[0] + B[1]) / 2 + d; return g + (bien ? '' : K.corr(K.p(`M${n1(x - 92)} ${n1(Y + 92)}L${n1(x + 92)} ${n1(Y - 92)}`, 'none', K.o(9, '', K.ROUGE)))) + K.t(x, Y + 2, p.l, 48, { w: 800, ...(bien || !K.sol ? {} : { halo: '#fffdf8', he: 22 }) }) + (bien ? K.corr(K.ro(x, Y, 29, 'none', K.o(6, '', K.ROUGE))) : ''); }).join('');
    return s + K.pied({ w: 500, z: 19 });
    /** Un lévrier de profil, en buste, le museau très haut. (x, y) : le milieu du cou, au ras du podium ; i : sa tenue. */
    function levrier(x, y, i, robe) { let g = '';
      g += F('M-48 0C-46 -50 -30 -96 -32 -146C-34 -198 -14 -230 20 -228C42 -226 54 -214 66 -206L96 -194C108 -190 108 -174 96 -172L52 -166C34 -162 28 -154 27 -140C26 -96 46 -50 50 0Z', robe) + F('M-2 -212C-22 -226 -52 -214 -62 -190C-46 -182 -26 -184 -10 -192Z', K.mele(robe, nb ? '#ffffff' : '#7a5260', nb ? 0 : .22), '#eeeeee');
      g += Fv(99, -185, 9, 7.5, E, '#111111', 2) + D('M92 -173Q76 -178 62 -176', 3.4) + D('M30 -204Q40 -212 50 -202', 4.4) + D('M34 -200q8 7 15 0', 3.4) + D('M34 -216Q44 -222 54 -214', 3.4);
      const cou = 'M-50 0C-46 -50 -32 -92 -33 -132H27C28 -92 46 -50 52 0Z';
      g += [() => F('M-60 0C-58 -40 -44 -70 -36 -96H32C40 -70 58 -40 62 0Z', c('blanc'), '#ffffff') + K.dans('raye' + i, '<path d="M-60 0C-58 -40 -44 -70 -36 -96H32C40 -70 58 -40 62 0Z"/>', [-80, -52, -24].map(v => K.p(`M-70 ${v}H70`, 'none', K.o(12, '', E))).join('')) + D('M-60 0C-58 -40 -44 -70 -36 -96H32C40 -70 58 -40 62 0Z', 4) + Fq(-40, -126, 74, 32, c('blanc'), 12),
        () => F('M-68 0C-64 -44 -46 -64 -36 -84H32C44 -64 66 -44 70 0Z', E, '#cfcfcf') + suite(3, k => suite(6 - k, j => K.ro(-32 + k * 6 + j * 13, -112 + k * 18 + Math.sin(j / (5 - k) * Math.PI) * 10, 7.6, c('blanc'), K.o(3))).join('')).join(''),
        () => F('M-66 0C-64 -40 -46 -62 -36 -78H32C44 -62 64 -40 68 0Z', c('or')) + suite(9, k => F(`M-4 -92L${n1(-4 + 62 * Math.cos((k * 40 + 10) * RAD))} ${n1(-92 + 24 * Math.sin((k * 40 + 10) * RAD))}L${n1(-4 + 62 * Math.cos((k * 40 + 42) * RAD))} ${n1(-92 + 24 * Math.sin((k * 40 + 42) * RAD))}Z`, c('blanc'), '#ffffff', 3)).join(''),
        () => F('M-68 0C-64 -44 -46 -64 -36 -84H32C44 -64 66 -44 70 0Z', c('rose')) + F('M0 -88C-20 -122 -62 -118 -62 -92S-20 -62 0 -84ZM0 -88C20 -122 62 -118 62 -92S20 -62 0 -84Z', E, '#cfcfcf') + F('M-10 -78L-24 -22L0 -34L22 -20L10 -78Z', E, '#cfcfcf') + Fr(0, -86, 13, E, '#cfcfcf'),
        () => F('M-60 0C-58 -30 -42 -54 -36 -72H32C42 -54 60 -30 64 0Z', E, '#cfcfcf') + suite(9, k => Fr(-52 + k * 13, -84 + (k % 2 ? 12 : -8), 19, c('gris'), '#eeeeee', 3)).join('')][i]();
      return K.g(x, y, g); } },
  etapes: ['Chapeau 1, base à 5 côtés : C. Chapeau 2, le cône : A, une part de disque dont l’arc a la longueur du tour du petit disque. Chapeau 3, base triangulaire : N, trois triangles en éventail.', 'Chapeau 4, base à 6 côtés : il faut 6 triangles, R n’en a que 5, donc O. Chapeau 5, base carrée : les triangles de I sont trop courts, donc T.', 'L : un triangle qu’on enroule n’a pas le bord rond d’un cône. Le mot est CANOT.'] };

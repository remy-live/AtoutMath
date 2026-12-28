// DANS L'AUTRE SENS — trois bancs de cinq poissons en papier plié, une lettre sur chacun. Dans chaque banc, tous nagent du même côté, sauf un : c'est sa lettre qu'on garde.
// Le piège : le deuxième banc nage vers la gauche ; l'étourdi, lui, va donc vers la droite. L'unicité : verifier() compte les deux sens dans la table qui DESSINE les poissons, et exige un seul étourdi par banc.
import { aplats } from '../outils-3A.mjs';
const BANCS = [ // chaque poisson : x, y, lettre, sens (1 : vers la droite)
  [[306, 438, 'R', 1], [574, 430, 'I', -1], [846, 440, 'T', 1], [438, 566, 'A', 1], [712, 560, 'S', 1]],
  [[430, 730, 'O', -1], [704, 738, 'M', -1], [300, 862, 'U', -1], [572, 868, 'B', -1], [846, 856, 'L', 1]],
  [[306, 1026, 'E', -1], [574, 1034, 'N', 1], [848, 1024, 'P', 1], [440, 1156, 'V', 1], [714, 1160, 'D', 1]]];
export default { nom: 'Dans l’autre sens', reponse: 'ILE', dur: 1, maths: ['orientation', 'intrus'], mecanisme: 'trouver celui qui va dans l’autre sens', monde: 'un fond de mer en papier plié, poissons d’origami', source: 'petits 10', quoi: ['desert-island', 'bed', 'ant'], quoiBon: 'desert-island',
  police: 'zen-maru-gothic', polices: ['unbounded'], C: { encre: '#11284c', ciel: '#ffe8d2', eau1: '#3fb3bf', eau2: '#2391ae', eau3: '#1b6f9c', sable: '#ffdf9e', corail: '#ff9a7c', corail2: '#f77d60', jaune: '#ffdb63', jaune2: '#fbc135', rose: '#ffbccb', rose2: '#f698b0', algue: '#1e9c7d', creme: '#fffaf0', corr: '#d1105a' }, NB: { ciel: '#ffffff', eau1: '#ffffff', eau2: '#ffffff', eau3: '#ffffff', sable: '#ffffff', corail: '#ffffff', corail2: '#e6e6e6', jaune: '#ffffff', jaune2: '#e6e6e6', rose: '#ffffff', rose2: '#e6e6e6', algue: '#ffffff', creme: '#ffffff' },
  consigne: 'Qui nage dans l’autre sens ?<br>Écris sa lettre.', pouce: 'Regarde les nez : dans chaque groupe, un seul poisson pointe de l’autre côté.',
  verifier: () => BANCS.map((B, i) => { const g = B.filter(p => p[3] < 0), d = B.filter(p => p[3] > 0), s = g.length === 1 ? g : d; if (B.length !== 5 || s.length !== 1) throw new Error('banc ' + (i + 1) + ' : pas un seul étourdi'); return s[0][2]; }).join(''),
  feuille(K) { const nb = K.nb, c = K.c, { L, nu, deux, rien } = aplats(K, 3), E = K.encre, U = 'unbounded', q = K.alea(4), CR = c('creme');
    // Un pli : une facette, et sur la photocopie son trait.
    const f = (d, col, e = 3) => K.p(d, col, nb ? K.o(e) : K.o(1.2, '', col)), om = (a, b = 5, k = .3) => K.fx.ombre(0, a, b, k, '#07203c'), pose = (s, a = 7) => K.avec(om(a), s);
    // LE POISSON, le nez à droite. Le dessus clair, le dessous à l'ombre, la queue pliée en deux.
    const TONS = [['corail', 'corail2'], ['jaune', 'jaune2'], ['rose', 'rose2']], poisson = (t, o = {}) => { const [a, b] = TONS[t].map(c), m = (k) => nb ? '#ffffff' : K.mele(b, '#7a2338', k); return f('M-34 0L-104 -52L-84 0Z', b) + f('M-34 0L-104 52L-84 0Z', m(.22)) + f('M22 -60L-26 -84L-16 -36Z', m(.16)) + f('M10 58L-22 82L-20 34Z', m(.3)) + f('M106 0L22 -64L-48 0Z', a) + f('M106 0L22 64L-48 0Z', b) + nu(f('M22 -64L-48 0L-16 0Z', K.mele(a, '#ffffff', .38)) + f('M22 64L-48 0L-16 0Z', K.mele(b, '#ffffff', .2))) + f('M106 0L64 -32L58 0Z', nb ? '#fff' : K.mele(a, '#ffffff', .5)) + f('M106 0L64 32L58 0Z', nb ? '#eee' : K.mele(a, '#ffffff', .15)) + K.ro(67, -13, 10.5, '#ffffff', nb ? K.o(3) : rien) + K.ro(o.loin ? 64 : 70, -13, 6, E, rien) + (o.bouche ? K.ov(93, 7, 5, 6, E, rien) : L('M100 5L84 10', 4)); };
    // ── Le ciel, puis quatre couches de papier plissé, l'une devant l'autre. ──
    let s = K.fond(c('ciel')) + nu(K.suite(16, i => K.p(`M${-30 + i * 74} -30h37v420h-37Z`, '#ffdfc4', 'stroke="none" opacity=".6"')).join(''));
    const nuage = (x, y, k) => K.g(x, y, pose(f('M-86 20L-52 -22L-14 6L-34 20Z', '#ffffff') + f('M-34 20L-2 -44L34 20Z', nb ? '#fff' : '#f4f1fa') + f('M-2 -44L34 20L52 -18Z', '#ffffff') + f('M34 20L56 -16L92 20Z', nb ? '#fff' : '#eae5f5'), 4), k);
    s += nuage(676, 88, .8) + nuage(1016, 78, .7);
    const plis = (y, col, h, w = 74, amp = 20) => { const n = Math.ceil(1140 / w), a = nb ? '#ffffff' : c(col), b = nb ? '#ffffff' : K.mele(c(col), '#0c2f52', .1); return pose(K.p('M-40 ' + (y + 6) + K.suite(n + 1, i => `L${-40 + i * w} ${y + (i % 2 ? -amp : amp * .4)}`).join('') + `V${y + h}H-40Z`, a, nb ? K.o(4) : rien) + nu(K.suite(n, i => K.p(`M${-40 + i * w} ${y + (i % 2 ? -amp : amp * .4)}L${-40 + (i + 1) * w} ${y + (i % 2 ? amp * .4 : -amp)}V${y + h}H${-40 + i * w}Z`, i % 2 ? a : b, rien)).join('')), -7); };
    // Un éventail d'algue : des plis qui tournent autour d'un point.
    const eventail = (x, y, R, a0, a1, n, col, k = .24) => K.g(x, y, pose(K.suite(n, i => { const p = (j, r) => { const a = (a0 + (a1 - a0) * j / n) * Math.PI / 180; return `${K.n1(r * Math.cos(a))} ${K.n1(-r * Math.sin(a))}`; }; return f(`M0 0L${p(i, R)}L${p(i + .5, R * 1.06)}L${p(i + 1, R)}Z`, i % 2 && !nb ? K.mele(c(col), '#0c2f52', k) : c(col)); }).join(''), 4));
    // Le bateau en papier, qui porte le numéro : posé avant la première vague.
    s += K.g(884, 330, pose(f('M0 -232L-104 -62H0Z', '#ffffff') + f('M0 -232L104 -62H0Z', nb ? '#fff' : '#efe9f5') + f('M-150 -92L-96 0H0V-62H-96Z', c('corail')) + f('M150 -92L96 0H0V-62H96Z', c('corail2')) + f('M-150 -92L0 -62L-96 -40Z', nb ? '#fff' : '#ffb59d') + f('M150 -92L0 -62L96 -40Z', c('corail'))), 1, 5) + K.t(886, 222, K.n, 74, { F: U, w: 800 });
    s += plis(352, 'eau1', 1300);
    s += eventail(1062, 640, 150, 96, 178, 7, 'algue') + eventail(-14, 646, 112, 4, 92, 6, 'algue') + plis(648, 'eau2', 1000);
    s += eventail(-22, 940, 170, 6, 84, 7, 'rose2', .14) + eventail(1070, 944, 116, 92, 176, 6, 'algue') + plis(944, 'eau3', 700);
    // Des bulles : de petits carrés de papier.
    s += [[986, 420, 15], [1006, 384, 9], [56, 404, 10], [214, 700, 10], [990, 740, 14], [964, 708, 8], [60, 1006, 11], [898, 1094, 12], [1002, 1062, 9], [566, 694, 9]].map(([x, y, r]) => K.g(x, y, K.p(`M0 ${-r}L${r} 0L0 ${r}L${-r} 0Z`, '#ffffff', nb ? K.o(2.6) : 'stroke="none" opacity=".75"') + nu(K.p(`M0 ${-r}L${r} 0L0 ${r}Z`, '#bfe6ee', rien)))).join('');
    // ── Les trois bancs. ── La lettre reste à l'endroit, au milieu du corps.
    s += BANCS.map((B, t) => { const g = B.filter(p => p[3] < 0).length === 1 ? -1 : 1; return B.map(([x, y, l, m], i) => { const a = [-5, 4, -3, 5, -4][(i + t) % 5], seul = m === g; return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${m * .97} .97)">${pose(poisson(t, { bouche: seul, loin: seul }), 8)}</g>` + K.t(x + m * 13, y + 3, l, 68, { w: 900, ...(nb ? { halo: '#fff', he: 13 } : {}) }) + (seul ? K.corr(K.ro(x + m * 13, y, 48, 'none', K.o(9, '', nb ? '#555' : t === 2 ? '#ffffff' : K.ROUGE))) : ''); }).join(''); }).join('');
    // Le numéro de chaque banc, sur une coquille pliée.
    const coq = (x, y, n, k = 1) => K.g(x, y, pose(nb ? K.p('M0 40' + K.suite(13, j => { const a = Math.PI * (1.12 - 1.24 * j / 12), r = j % 2 ? 80 : 72; return `L${K.n1(r * Math.cos(a))} ${K.n1(26 - r * Math.sin(a))}`; }).join('') + 'Z', '#fff', K.o(4)) : K.suite(6, i => { const p = (j, r) => { const a = Math.PI * (1.12 - 1.24 * j / 6); return `${K.n1(r * Math.cos(a))} ${K.n1(26 - r * Math.sin(a))}`; }; return f(`M0 40L${p(i, 72)}L${p(i + .5, 80)}L${p(i + 1, 72)}Z`, i % 2 && !nb ? '#f3e3cf' : CR); }).join('') + f('M-20 34H20L12 50H-12Z', c('corail2')), 5) + K.t(0, 6, n, 58, { F: U, w: 800 }), k);
    s += [502, 796, 1092].map((y, i) => coq(112, y, i + 1, 1.05)).join('');
    // ── Le sable, plissé lui aussi ; une étoile, un crabe de papier. ──
    s += eventail(1000, 1258, 160, 40, 134, 7, 'algue') + eventail(244, 1266, 84, 30, 150, 7, 'rose2', .14) + plis(1258, 'sable', 420, 74, 14).replace(/#0c2f52/g, '#c98a2c') + K.r(-40, 1300, 1140, 400, nb ? '#fff' : '#fff0cc', 0, rien) + (nb ? K.p('M-40 1300H1100', 'none', K.o(3)) : '');
    s += K.g(800, 1304, pose(f('M-34 0L-62 -20L-40 -30Z', c('corail2')) + f('M34 0L62 -20L40 -30Z', c('corail2')) + f('M-44 -36L-74 -62L-52 -74L-40 -58L-34 -76L-22 -56Z', c('corail')) + f('M44 -36L74 -62L52 -74L40 -58L34 -76L22 -56Z', c('corail')) + f('M-54 -20L0 -52L54 -20L26 22H-26Z', c('corail')) + f('M-54 -20L0 -4L54 -20L26 22H-26Z', c('corail2')) + [-13, 13].map(x => K.ro(x, -54, 11, '#ffffff', nb ? K.o(3) : rien) + K.ro(x + 3, -54, 6, E, rien)).join('') + L('M-10 6Q0 14 10 6', 4)), 1.1);
    // L'exemple, sans lettre : trois vont à droite, un seul revient ; on l'entoure.
    const mini = (x, m) => K.g(x, 307, `<g transform="scale(${m} 1)">` + K.p('M106 0L22 -64L-34 -14L-104 -52L-84 0L-104 52L-34 14L22 64Z', m > 0 ? '#ffffff' : c('corail2'), K.o(12)) + K.ro(58, -12, 9, E, rien) + '</g>', .27);
    s += mini(456, 1) + mini(522, 1) + mini(598, -1) + mini(674, 1) + K.ro(598, 307, 32, 'none', K.o(6, '', nb ? '#111' : c('corr')));
    // ── Le titre, la phrase. ──
    s += K.t(70, 104, 'Dans', 84, { F: U, w: 900, a: 'start', f: nb ? '#111' : '#1b6f9c' }) + K.t(70, 200, 'l’autre sens', 84, { F: U, w: 900, a: 'start', f: nb ? '#111' : '#e8563a' }) + K.points(410, 104, { pas: 60, signe: (x, y, p) => K.g(x, y, K.p('M0 -84L-46 -14H46ZM-80 -28L-46 28H46L80 -28L0 -10Z', p ? (nb ? '#111' : '#e8563a') : '#ffffff', K.o(12)), .3) });
    s += K.consigne(70, 246, 650, 84, { z: 34, w: 900, v: 'center', lh: 1.16 });
    // ── De quoi écrire. ──
    const X = [126, 272, 418];
    s += X.map((x, i) => coq(x, 1332, i + 1, .56)).join('') + K.cases(1374, { x: 272, cote: 110, jeu: 36, rx: 6, z: 82 }) + X.map(x => nu(K.p(`M${x + 55} 1396V1374H${x + 33}Z`, '#e8dcc0', K.o(2.6)))).join('') + L('M522 1430H584M566 1410L586 1430L566 1450', 8) + K.quoi(676, 1430, { r: 58, pas: 128 });
    return s + K.pied({ z: 21, w: 700 }); },
  etapes: ['Tout seuls dans leur sens : I en haut, L au milieu, E en bas.', 'Une ÎLE ! Ils s’étaient trompés de chemin.'] };

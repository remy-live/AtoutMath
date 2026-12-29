// EMBALLER, DÉBALLER — un nombre x, un petit papier (× 3), un grand par-dessus (+ 5), et l'étiquette : 20. On déballe dans l'ordre inverse : 20 − 5 = 15, puis 15 : 3 = 5.
// LE GRAND PAPIER EST DÉCHIRÉ, et l'on voit le petit AU FOND du trou. Dessiné posé devant, le petit papier se lisait en second : « + 5, puis × 3 » (relecture à l'aveugle). Qui lit quand même à l'envers le voit
// dès le premier paquet, où 20 : 3 ne tombe pas juste ; pour les quatre autres, son nombre n'est pas sur la frise. Y sont en revanche les deux autres fautes : s'arrêter au premier papier (15, 6, 28, 2, 3), garder la même opération (3, 4, 7).
// Unicité : verifier() écrit l'équation de chaque paquet à partir des deux papiers DESSINÉS, la résout, et vérifie qu'aucune lecture à l'envers n'a sa case. Aucun mélange avec les fausses lettres ne fait un autre mot (essayé sur le dictionnaire).
import { RIEN, alea, boucle, crayon, dit, exige, lit, memes, note, pastille, rect, signes, solution, suite, titre } from '../outils-7-08.mjs';
const PAQUETS = [['× 3', '+ 5', '20'], ['− 3', '× 4', '24'], ['× 4', '− 6', '22'], ['+ 5', '× 3', '6'], [': 2', '+ 7', '10']];
const FRISE = [[-3, 'L'], [2, 'D'], [3, 'B'], [4, 'S'], [5, 'O'], [6, 'E'], [7, 'A'], [9, 'P'], [15, 'H'], [28, 'C']];
const trouve = ([p, q, r]) => solution(`(x ${p}) ${q} = ${r}`), envers = ([p, q, r]) => trouve([q, p, r]);
export default { nom: 'Emballer, déballer', reponse: 'OPALE', dur: 1, maths: ['résoudre ax + b = c en défaisant les opérations dans l’ordre inverse'], mecanisme: 'déballer deux papiers, du dehors au dedans', monde: 'un atelier de papier cadeau, trois lutins en grève et du ruban partout', source: '4e, chapitre 8',
  police: 'nunito', polices: ['chewy'], C: { encre: '#2a2140', ciel: '#bfe3f2', ciel2: '#a9d5e9', rouge: '#e4483d', vert: '#2f9e6e', jaune: '#ffc93c', rose: '#ff9fb5', bleu: '#3d6fc9', creme: '#fff8e8', bois: '#c98a55', bois2: '#a56a3a', peau: '#f8cfa8', corr: '#c4003a' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', rouge: '#ffffff', vert: '#ffffff', jaune: '#ffffff', rose: '#ffffff', bleu: '#ffffff', creme: '#ffffff', bois: '#e6e6e6', bois2: '#cccccc', peau: '#ffffff' },
  consigne: 'On emballe un nombre <i>x</i> dans un petit papier, puis dans un grand. L’étiquette donne le résultat. Déballe, trouve <i style="margin-right:.08em">x</i> et écris sa lettre.',
  pouce: 'Quel papier a été mis en dernier ? C’est lui qu’on défait en premier.',
  verifier: () => PAQUETS.map(p => { exige(!FRISE.some(([n]) => memes(n, envers(p))), 'la lecture à l’envers a sa lettre : ' + p); return lit(FRISE, trouve(p)); }).join(''),
  marque: (K, i) => pastille(K, 0, 0, i + 1, 26, { f: '#2a2140', t: '#ffffff', w: 900, z: 38 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = cr;
    let s = K.fond(c('ciel')) + C(suite(12, i => K.r(-30 + i * 96, -30, 48, 1290, c('ciel2'), 0, `${RIEN} opacity=".55"`)).join(''));
    // ── Le titre, la consigne. ──
    s += titre(K, 66, 118, 'Emballer,', 108, { F: 'chewy', a: 'start', f: '#fff8e8', bord: '#2a2140', be: 18, ombre: '#e4483d', dx: 6, dy: 8 }) + titre(K, 66, 220, 'déballer', 108, { F: 'chewy', a: 'start', f: '#ffc93c', bord: '#2a2140', be: 18, ombre: '#e4483d', dx: 6, dy: 8 });
    s += K.g(548, 118, K.g(0, 0, F('M-46 -34H28L52 0L28 34H-46Z', c('rouge')) + Fr(30, 0, 7, '#ffffff', '#ffffff', 3), 1, -8) + K.t(-8, 2, K.n, 48, { w: 900, f: nb ? '#111' : '#ffffff', q: 'transform="rotate(-8)"' }));
    s += signes(K, 480, 224, 58, (p) => F('M0 0C-16 -26 -34 -18 -26 0C-34 18 -16 26 0 0ZM0 0C16 -26 34 -18 26 0C34 18 16 26 0 0Z', p ? c('rouge') : '#ffffff', p ? '#444444' : '#ffffff', 3.4) + Fr(0, 0, 7, p ? c('jaune') : '#ffffff', '#ffffff', 3));
    s += K.consigne(66, 280, 566, 250, { z: 42, w: 700, lh: 1.13 });
    // ── La manifestation : deux lutins, deux pancartes. ──
    s += lutin(708, 400, .92, 'vert', 1, pancarte(708, 114, 'MOINS DE', 'COLLE !', -1, 520)) + lutin(900, 396, .98, 'rouge', -1, pancarte(892, 170, 'PLUS DE', 'GOÛTERS !', -2, 414));
    // ── Deux étagères, cinq paquets, et le troisième lutin, qui a trop bien travaillé. ──
    for (const y of [812, 1112]) s += (y < 1000 ? C(K.r(-40, y + 28, 1130, 14, '#2a2140', 0, `${RIEN} opacity=".16"`)) : '') + Fq(-40, y, 1130, 30, c('bois'), 0);
    const P = [[213, 812], [525, 812], [837, 812], [213, 1112], [525, 1112]];
    s += PAQUETS.map((p, i) => paquet(p, i, ...P[i])).join('') + emballe(842, 1112);
    // ── La frise, les cases. ──
    s += A('M-40 1142H1090V1640H-40Z', '#2f9e6e') + D('M-40 1142H1090', 4);
    const w = 91.8, y0 = 1180; s += Fq(66, y0, 918, 116, '#fff8e8', 12);
    s += FRISE.map(([n, l], i) => { const x = 66 + w * (i + .5), bon = PAQUETS.findIndex(p => trouve(p)[0] === n && trouve(p)[1] === 1); return (i ? K.li(66 + w * i, y0, 66 + w * i, y0 + 116, 3) : '') + K.t(x, y0 + 34, dit([n, 1]), 42, { w: 800 }) + K.t(x, y0 + 82, l, 50, { w: 900, f: nb ? '#111' : '#c2342b' }) + (bon >= 0 ? K.corr(K.r(x - 40, y0 + 6, 80, 104, 'none', 10, K.o(7, '', K.ROUGE))) : ''); }).join('');
    s += K.cases(1362, { cote: 112, jeu: 52, rx: 12, marque: 28, z: 84, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 12, K.o(4)) });
    return s + K.pied({ w: 700, z: 21, f: nb ? '#111' : '#ffffff' });
    /** Une feuille de papier cadeau dont le bas a été arraché : pleine en haut, deux pans sur les côtés, un bord en dents irrégulières. l : sa demi-largeur ; w : celle du trou ; h : la hauteur de la déchirure ; g : la graine. */
    function feuilleDechiree(x, l, w, t, h, y, g) { const q = alea(g), P = [[x + w, h + 4]]; let X = x + w; while ((X -= q(13, 27)) > x - w + 12) P.push([X, h + (P.length % 2 ? -1 : 1) * q(3, 10)]); P.push([x - w, h + 4]); return `M${x - l} ${t}H${x + l}V${y}H${x + w}L${P.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}V${y}H${x - l}Z`; }
    /** Un paquet : le grand papier déchiré, au fond du trou le petit papier, déchiré lui aussi, et au fond de tout, x. L'étiquette pend dehors. Posé en y. */
    function paquet([p, q, r], i, x, y) { const [a, b] = [['jaune', 'rouge'], ['rose', 'vert'], ['creme', 'bleu'], ['jaune', 'vert'], ['rose', 'rouge']][i], H = 244, L = 268, t = y - H; const clair = (n) => ['rouge', 'vert', 'bleu'].includes(n) ? '#ffffff' : E;
      const mot = (yy, u, n) => Fq(x - 62, yy - 30, 124, 60, '#ffffff', 30, '#ffffff', 3.4) + K.t(x, yy + 1, u, 42, { w: 900 });
      // DE BAS EN HAUT, comme on emballe : la boîte blanche et son x ; le petit papier ; le grand par-dessus. Chaque papier jette son ombre sur ce qu'il couvre.
      const pose = (nom, l, w, haut, h, f, deco) => { const d = feuilleDechiree(x, l, w, haut, h, y, 7 + i * 3 + w), blanc = feuilleDechiree(x, l, w - 6, haut, h + 9, y, 8 + i * 5 + w); return (nb ? K.g(0, 8, K.p(blanc, '#d0d0d0', RIEN)) : K.g(2, 11, K.p(blanc, '#2a2140', `${RIEN} opacity=".3"`))) + K.p(blanc, '#ffffff', K.o(3.4)) + K.p(d, f, RIEN) + K.dans(nom + i, `<path d="${d}"/>`, deco) + (nb ? K.p(d, 'none', K.o(1.8, '', '#777777')) : '') + K.p(`M${x - l} ${y}V${haut}H${x + l}V${y}`, 'none', K.o(4)); };
      let g = ruche(x, t, b); g += K.dans('pb' + i, `<path d="${rect(x - L / 2 - 2, t - 2, L + 4, H + 2, 10)}"/>`, K.r(x - L / 2, t, L, H, '#ffffff', 0, RIEN)
        + pose('pi', 116, 96, t + 40, t + 146, c(a), C(suite(21, k => K.ro(x - 104 + (k % 7) * 35, t + 98 + Math.floor(k / 7) * 58, 6, '#ffffff', `${RIEN} opacity=".7"`)).join('')))
        + pose('pg', L / 2, 114, t, t + 68, c(b), C(suite(9, k => K.p(`M${x - L / 2 - 60 + k * 44} ${t + H}l70 -${H}`, 'none', K.o(12, 'opacity=".22"', '#ffffff'))).join(''))));
      // Une languette du grand papier retombe sur le petit.
      g += C(K.p(`M${x + 74} ${t + 76}Q${x + 116} ${t + 100} ${x + 84} ${t + 136}L${x + 110} ${t + 140}Q${x + 126} ${t + 100} ${x + 112} ${t + 74}Z`, '#2a2140', `${RIEN} opacity=".25"`)) + F(`M${x + 76} ${t + 64}Q${x + 104} ${t + 94} ${x + 78} ${t + 128}Q${x + 94} ${t + 138} ${x + 108} ${t + 124}Q${x + 124} ${t + 90} ${x + 114} ${t + 62}Z`, '#fff3dc', '#e4e4e4', 3.4);
      g += K.p(rect(x - L / 2, t, L, H, 10), 'none', K.o(4)) + mot(t + 34, q, b) + mot(t + 112, p, a) + K.t(x - 78, t + 192, '<tspan font-style="italic">x</tspan> =', 44, { w: 800, a: 'start' }) + K.p(`M${x - 4} ${t + 212}H${x + 80}`, 'none', K.o(3.4, 'stroke-dasharray="2 9"')) + note(K, x + 38, t + 190, dit(trouve([p, q, r])), 46, { halo: undefined, w: 900 });
      // L'étiquette, son cordon, le numéro.
      g += D(`M${x + 8} ${t - 10}Q${x + 50} ${t - 40} ${x + 78} ${t - 22}`, 4) + K.g(x + 96, t - 16, F('M-46 -2L-28 -34H52V34H-28Z', c('creme')) + K.ro(-28, -1, 5.5, nb ? '#fff' : c('ciel'), K.o(3)) + K.t(16, 2, r, 48, { w: 900 }), 1, 6) + pastille(K, x - L / 2 + 8, t + 4, i + 1, 27, { f: '#2a2140', t: '#ffffff', w: 900, z: 38 });
      return g; }
    function ruche(x, t, b) { const f = c(b === 'rouge' ? 'jaune' : 'rouge'); return F(`M${x} ${t - 2}C${x - 50} ${t - 74} ${x - 104} ${t - 40} ${x - 70} ${t - 12}C${x - 50} ${t + 2} ${x - 20} ${t + 2} ${x} ${t - 2}C${x + 50} ${t - 74} ${x + 104} ${t - 40} ${x + 70} ${t - 12}C${x + 50} ${t + 2} ${x + 20} ${t + 2} ${x} ${t - 2}Z`, f) + D(`M${x - 14} ${t - 10}Q${x - 40} ${t - 34} ${x - 60} ${t - 30}`, 3) + Fv(x, t - 6, 16, 14, f); }
    function pancarte(x, y, a, b, r, l) { return K.g(x, y, Fq(-7, 40, 14, l, c('bois'), 4) + Fq(-94, -54, 188, 108, '#ffffff', 8, '#ffffff', 4.5) + K.decor(K.t(0, -22, a, 32, { F: 'chewy', f: nb ? '#111' : '#2a2140' }) + K.t(0, 21, b, 42, { F: 'chewy', f: nb ? '#111' : '#e4483d' })), 1, r); }
    /** Un lutin en colère, de la tête aux hanches ; u : le côté où il regarde ; le manche de sa pancarte passe devant le corps, derrière la tête. */
    function lutin(x, y, k, coul, u, manche) { const p = c('peau'), h = c(coul); let g = '';
      g += F('M-52 44C-64 70 -72 120 -74 190H74C72 120 64 70 52 44Z', h);
      g = K.g(x, y, g, k) + manche; const corps = g; g = '';
      g += F('M-54 46L-38 74L-20 52L0 80L20 52L38 74L54 46Q0 30 -54 46Z', c('creme'));
      g += F('M-46 -8L-100 -34Q-92 8 -48 18ZM46 -8L100 -34Q92 8 48 18Z', p) + Fv(0, 0, 58, 54, p);
      g += O('M-50 14a14 9 0 1 0 28 0a14 9 0 1 0 -28 0ZM22 14a14 9 0 1 0 28 0a14 9 0 1 0 -28 0Z', '#f59a8a', 'opacity=".7"');
      g += [-1, 1].map(d => cr.oeil(d * 20, -8, 13, u * .5, .2)).join('') + D('M-40 -28L-9 -18M40 -28L9 -18', 6) + D('M-5 8Q0 13 5 8', 3.4);
      g += F('M-18 22Q0 14 18 22Q16 46 0 46Q-16 46 -18 22Z', '#8c2f3a', '#333333', 3.4) + K.p('M-14 24Q0 18 14 24L12 29H-12Z', '#ffffff', RIEN);
      g += (u < 0 ? '<g transform="scale(-1 1)">' : '<g>') + F('M-60 -26C-52 -92 -20 -132 26 -134C70 -134 96 -112 104 -78C84 -98 66 -100 54 -94C60 -70 62 -46 60 -26Z', h) + D('M54 -94C48 -104 40 -108 30 -110', 3.4) + Fr(105, -68, 16, c('creme')) + F('M-66 -22Q-68 -46 -56 -44Q0 -62 56 -44Q68 -46 66 -22Q0 -42 -66 -22Z', c('creme')) + '</g>';
      // Les deux poings l'un au-dessus de l'autre, de part et d'autre du manche, qui descend jusqu'au sol derrière les paquets.
      g += [[1, 92], [-1, 128]].map(([d, Y]) => T(`M${d * 48} 74C${d * 92} ${Y - 6} ${d * 74} ${Y + 14} ${d * 26} ${Y}`, 22, h) + F(boucle([[d * 26, Y - 14], [d * 4, Y - 17], [d * -15, Y - 13], [d * -17, Y + 9], [d * 2, Y + 16], [d * 26, Y + 14]]), p) + D(`M${d * -16} ${Y - 5}H${d * 3}M${d * -16} ${Y + 4}H${d * 3}`, 2.8)).join('');
      return corps + K.g(x, y, g, k); }
    /** Le lutin emballé par erreur : une boîte, des tours de ruban, une tête qui dépasse et un nœud dessus. */
    function emballe(x, y) { const p = c('peau'); let g = Fq(-112, -128, 224, 128, c('jaune'), 8);
      g = K.g(0, -152, F('M-40 -10L-88 -40Q-86 2 -42 16ZM40 -10L88 -40Q86 2 42 16Z', p) + Fv(0, 0, 54, 50, p) + O('M-46 14a13 8 0 1 0 26 0a13 8 0 1 0 -26 0ZM20 14a13 8 0 1 0 26 0a13 8 0 1 0 -26 0Z', '#f59a8a', 'opacity=".7"') + D('M-30 -8Q-20 0 -10 -8M10 -8Q20 0 30 -8', 4.4) + D('M-34 -24L-10 -26M34 -24L10 -26', 5) + D('M-5 6Q0 11 5 6', 3.4) + D('M-12 26H12', 4.4) + F('M0 -46C-46 -110 -92 -82 -64 -56C-46 -44 -20 -42 0 -46C46 -110 92 -82 64 -56C46 -44 20 -42 0 -46Z', c('rouge')) + Fv(0, -48, 15, 13, c('rouge'))) + F('M-112 -128H112V-104Q56 -92 0 -104T-112 -104Z', c('rose')) + g.replace('height="128"', 'height="118"').replace('y="-128"', 'y="-118"');
      g += T('M-108 -86Q0 -56 108 -92M-108 -34Q0 -14 108 -40M-46 -114Q-34 -60 -52 -4', 14, c('rouge')) + K.g(46, -62, Fq(-44, -25, 88, 50, '#ffffff', 6, '#ffffff', 3.4) + K.decor(K.t(0, 0, 'Zut.', 38, { F: 'chewy', f: nb ? '#111' : '#2a2140' })), 1, 5);
      return K.g(x, y, g); } },
  etapes: ['On défait d’abord le grand papier, mis en dernier, avec l’opération contraire. Puis le petit.', 'Paquet 1 : 20 − 5 = 15, puis 15 : 3 = 5 (O). Paquet 2 : 24 : 4 = 6, puis 6 + 3 = 9 (P). Paquet 3 : 22 + 6 = 28, puis 28 : 4 = 7 (A). Paquet 4 : 6 : 3 = 2, puis 2 − 5 = −3 (L). Paquet 5 : 10 − 7 = 3, puis 3 × 2 = 6 (E). Le mot : OPALE.'] };

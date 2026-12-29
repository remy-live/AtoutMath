// ENTIER OU PAS ? — à la porte de l'opéra, douze souris et leurs billets : seules entrent les racines carrées qui sont des nombres entiers. Les lettres des refusées, dans l'ordre de la file, font le mot.
// Les pièges : prendre la moitié (50, 8, 32, 90 et 12 sont pairs, leur moitié est entière : tout s'inverse), croire que √0 et √1 n'existent pas, s'arrêter au « presque » (√99, √50).
// Unicité : verifier() trie les nombres ÉCRITS sur les billets, en racines exactes. Les six cases comptent les refusés. Les 4 096 façons de trier ont été passées au dictionnaire : avec une ou deux erreurs, un seul mot, ASSIS, qui laisse une case vide.
import { RIEN, calcul, crayon, exige, signes, suite, titre, vaut } from '../outils-7-06.mjs';
const FILE = [['√99', 'C'], ['√49', 'T'], ['√8', 'A'], ['√50', 'S'], ['√0', 'U'], ['√32', 'S'], ['√121', 'L'], ['√12', 'I'], ['√1', 'R'], ['√144', 'D'], ['√90', 'S'], ['√81', 'N']]; // les trois S sur trois lignes : jamais deux refusés « S S » d'affilée
const entre = ([t]) => { const v = vaut(t); exige(typeof v === 'number' ? Number.isInteger(v) : v.r > 0, 'ni entière, ni racine d\'un positif : ' + t); return typeof v === 'number'; };
export default { nom: 'Entier ou pas ?', reponse: 'CASSIS', dur: 2, maths: ['reconnaître les racines carrées entières : carrés parfaits jusqu’à 144, zéro et un compris'], mecanisme: 'trier les racines carrées entières', monde: 'l’opéra des souris un soir de première, rideau rouge, diadèmes et hauts-de-forme', source: '4e, chapitre 6',
  police: 'jost', polices: ['elsie-swash-caps'], C: { encre: '#2a0d18', rouge: '#b01e35', rouge2: '#8d1429', rouge3: '#cf3a4a', or: '#f4b942', or2: '#c98a1e', creme: '#fff3d9', bleu: '#1f5f8b', corr: '#0a63c2' },
  NB: { rouge: '#ffffff', rouge2: '#ffffff', rouge3: '#ffffff', or: '#ffffff', or2: '#cccccc', creme: '#ffffff', bleu: '#dddddd' },
  consigne: 'Seules les racines carrées entières entrent à l’opéra : coche leurs billets. Puis écris les lettres des billets refusés, ligne par ligne.',
  pouce: 'Quel nombre entier, multiplié par lui-même, donne 49 ? Et 50 ?',
  verifier: () => FILE.filter(b => !entre(b)).map(b => b[1]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'elsie-swash-caps', { F, Fr, Fv, Fq, C, D, T: Tb } = crayon(K, 4.2), CL = nb ? '#111' : c('creme');
    let s = K.fond(c('rouge'));
    // ── Le rideau : ses plis, sa frange d'or. ──
    s += C(suite(15, i => K.p(`M${-30 + i * 76} -30C${-10 + i * 76} 500 ${-44 + i * 76} 900 ${-26 + i * 76} 1320H${8 + i * 76}C${-2 + i * 76} 900 ${30 + i * 76} 500 ${6 + i * 76} -30Z`, c('rouge2'), `${RIEN} opacity=".75"`) + K.p(`M${40 + i * 76} -30C${50 + i * 76} 500 ${30 + i * 76} 900 ${38 + i * 76} 1320`, 'none', K.o(5, 'opacity=".45"', c('rouge3')))).join(''));
    s += titre(K, 66, 104, 'Entier ou pas ?', 90, { F: T, w: 900, a: 'start', f: c('or'), bord: E, be: 14, ombre: '#4d0a18', dx: 4, dy: 7 });
    s += signes(K, 90, 186, 44, (p) => K.p('M0 18L-15 -10L-7 -6L0 -20L7 -6L15 -10Z', p ? (nb ? '#111' : c('or')) : 'none', K.o(3.4, '', nb ? '#111' : c('or'))));
    s += Fq(214, 160, 96, 52, c('or'), 26) + K.t(262, 183, K.n, 42, { F: T, w: 900 });
    s += K.consigne(66, 218, 650, 256, { z: 42, w: 600, lh: 1.17, f: CL, v: 'center' });
    s += K.g(866, 288, controleur());
    // ── Trois rangs de quatre. ──
    FILE.forEach((b, i) => { const x = 180 + (i % 4) * 230, y = 566 + Math.floor(i / 4) * 262; if (i % 4 === 0) s += corde(y + 74); s += K.g(x, y, souris(i)) + billet(x, y + 116, b); });
    // ── La fosse, et les cases dans leurs cadres dorés. ──
    s += K.p('M-30 1318H1090V1620H-30Z', c('rouge2'), K.o(5)) + K.p('M-30 1318H1090V1338H-30Z', c('or'), K.o(4)) + C(suite(29, i => K.p(`M${-14 + i * 38} 1338v12`, 'none', K.o(9, '', c('or2')))).join(''));
    s += K.cases(1376, { cote: 102, jeu: 40, z: 78, dessin: (x, y, k) => K.r(x - 12, y - 12, k + 24, k + 24, c('or'), 8, K.o(4.4)) + C([[-5, -5], [k + 5, -5], [-5, k + 5], [k + 5, k + 5]].map(([a, b]) => K.ro(x + a, y + b, 4, c('or2'), RIEN)).join('')) + K.r(x, y, k, k, '#ffffff', 3, K.o(4)) });
    return s + K.pied({ z: 20, w: 600, f: CL });
    /** Le cordon de velours et ses deux poteaux. */
    function corde(y) { return [64, 294, 524, 754, 984].map(x => D(`M${x} ${y - 40}V${y + 118}`, 9, c('or2'), '#777777') + Fr(x, y - 46, 11, c('or'))).join('') + suite(4, i => Tb(`M${66 + i * 230} ${y - 30}Q${179 + i * 230} ${y + 70} ${292 + i * 230} ${y - 30}`, 9, c('bleu'), '#dddddd', 3.4)).join(''); }
    /** Un billet : la racine, les perforations, le talon et sa lettre. */
    function billet(x, y, b) { const ok = entre(b); let g = C(K.r(x - 96, y - 42, 200, 100, '#4d0a18', 8, `${RIEN} opacity=".45"`)) + F(`M${x - 100} ${y - 48}H${x + 100}V${y - 9}a9 9 0 0 0 0 18V${y + 50}H${x - 100}V${y + 9}a9 9 0 0 0 0 -18Z`, c('creme'), '#ffffff', 4.6) + K.p(`M${x + 34} ${y - 44}V${y + 46}`, 'none', K.o(4, 'stroke-dasharray="1 10"'));
      g += [-1, 1].map(k => F(`M${x - 32 + k * 34 - 14} ${y - 38}q0 -20 14 -20t14 20z`, '#f7b8b0', '#ffffff', 3.6)).join('') + calcul(K, x - 31, y + 10, b[0], b[0].length > 3 ? 44 : 50, { w: 700, k: 1 }).svg + K.t(x + 60, y + 4, b[1], 54, { w: 800 });
      return g + (ok ? K.corr(D(`M${x + 34} ${y + 30}l16 20l44 -62`, 11, '#ffffff') + D(`M${x + 34} ${y + 30}l16 20l44 -62`, 8, K.ROUGE)) : K.corr(K.ro(x + 60, y + 2, 31, 'none', K.o(7, '', K.ROUGE)))); }
    /** Une tête de souris, centrée ; p : le pelage ; e : la mine (0 à 3). */
    function tete(p, p2, e = 0) { let g = [-1, 1].map(k => Fr(k * 42, -36, 29, p) + Fr(k * 42, -36, 17, p2, '#ffffff', 3)).join('') + F('M-44 -8C-46 -48 46 -48 44 -8C42 18 18 42 0 42S-42 18 -44 -8Z', p);
      g += D('M-20 22L-58 14M-20 28L-56 32M20 22L58 14M20 28L56 32', 2.8, nb ? '#111' : '#5b3b45') + [-1, 1].map(k => e === 1 ? D(`M${k * 17 - 8} -6q8 -9 16 0`, 4) : K.ro(k * 17, -6, 7.4, E, RIEN) + K.ro(k * 17 + 2.4, -8.6, 2.6, '#ffffff', RIEN) + (e === 2 ? D(`M${k * 17 - 10} -18h20`, 4.4) : '')).join('');
      return g + Fv(0, 24, 9, 7, '#ef7f8e', '#777777', 3.2) + D(e === 3 ? 'M-9 36q9 -7 18 0' : 'M-9 33q9 8 18 0', 3); }
    /** Une spectatrice, ou un spectateur, en grande tenue. Le billet cachera le bas. */
    function souris(i) { const [p, p2] = [['#d9d4d6', '#f7c1c1'], ['#e3b98c', '#ffdcc2'], ['#fff6ea', '#f7c1c1'], ['#b8a4a0', '#f0bcb4']][(i * 7 + Math.floor(i / 4)) % 4], h = [0, 1, 3, 4, 3, 2, 0, 5, 5, 2, 1, 4][i], N = nb ? '#ffffff' : '#2f2340'; let g = '';
      g += [1, 3, 5].includes(h) ? F('M-62 96C-62 52 -36 38 0 38S62 52 62 96Z', ['#2f8f83', '#6a4fa3', '#1f5f8b'][i % 3], '#dddddd') + suite(7, k => K.ro(-33 + k * 11, 47 + (9 - (k - 3) ** 2) * .9, 5.4, '#ffffff', K.o(2.4))).join('') : F('M-62 96C-62 52 -36 38 0 38S62 52 62 96Z', N, '#cccccc') + F('M-18 42L0 62L18 42L12 96H-12Z', '#ffffff') + F('M0 54L-17 45V64ZM0 54L17 45V64Z', c('or'));
      g += tete(p, p2, [0, 1, 0, 3, 2, 0, 1, 0, 0, 2, 0, 1][i]);
      if (h === 0) g += F('M-24 -44V-88H24V-44Z', N, '#ffffff') + K.r(-24, -60, 48, 12, c('or'), 0, K.o(3)) + F('M-40 -46Q0 -34 40 -46Q0 -56 -40 -46Z', N, '#ffffff');
      if (h === 1) g += F('M-30 -38L-36 -66L-18 -54L0 -78L18 -54L36 -66L30 -38Q0 -50 -30 -38Z', c('or')) + [[0, -57, 5], [-20, -48, 3.4], [20, -48, 3.4]].map(([a, b, r]) => K.ro(a, b, r, nb ? '#ffffff' : '#6fc3e8', K.o(2.2))).join('');
      if (h === 2) g += K.ro(17, -6, 14, 'none', K.o(4, '', nb ? '#111' : c('or2'))) + D('M30 0Q42 24 34 48', 2.6, c('or2'), '#111') + F('M-26 -40C-20 -60 20 -60 26 -40Q0 -30 -26 -40Z', N, '#ffffff');
      if (h === 3) g += F('M4 -44C10 -86 40 -96 44 -84C34 -78 24 -62 18 -42Z', c('rouge3'), '#ffffff') + F('M-4 -44C-6 -80 14 -104 26 -98C14 -84 10 -64 10 -44Z', c('or')) + F('M-34 -34Q0 -52 34 -34L32 -26Q0 -44 -32 -26Z', c('or'));
      if (h === 4) g += [-1, 1].map(k => K.ro(k * 17, -6, 15, 'none', K.o(3.8, '', nb ? '#111' : c('or2')))).join('') + D('M-3 -6h6M32 -4L66 34', 3.8, c('or2'), '#111') + F('M-20 -42C-12 -64 12 -64 20 -42Q0 -32 -20 -42Z', N, '#ffffff');
      if (h === 5) g += F(`M0 -46L-26 -62V-36ZM0 -46L26 -62V-36Z`, c('rouge3'), '#ffffff') + Fr(0, -47, 8, c('or'));
      return g; }
    /** La contrôleuse : calot, galons, et la pince à billets. */
    function controleur() { let g = C(K.ov(0, 200, 170, 14, '#5e0d1d', `${RIEN} opacity=".7"`)) + F('M-120 204C-122 100 -80 74 0 74S122 100 120 204Z', c('bleu'), '#dddddd', 5) + F('M-26 78L0 116L26 78Z', '#ffffff') + suite(3, i => K.ro(0, 134 + i * 28, 7, c('or'), K.o(3))).join('') + [-1, 1].map(k => F(`M${k * 60} 88L${k * 112} 110L${k * 106} 126L${k * 54} 104Z`, c('or'))).join('') + D('M-40 100V204M40 100V204', 4, c('or'), '#999');
      g = Tb('M-88 150C-150 150 -150 90 -116 60', 30, c('bleu'), '#dddddd', 4.4) + g + Fr(-114, 56, 18, '#f7b8b0') + K.g(-112, 22, F('M-10 26L-16 -22C-20 -44 12 -44 10 -22L4 26Z', '#c9d3da', '#dddddd') + F('M10 26L16 -22C18 -36 40 -34 34 -18L20 26Z', '#c9d3da', '#dddddd') + K.ro(10, 20, 4, E, RIEN), 1, -14);
      g += K.g(0, 0, tete('#d9d4d6', '#f7c1c1', 2), 1.86) + F('M-62 -72L-54 -132Q0 -150 54 -132L62 -72Q0 -60 -62 -72Z', c('bleu'), '#dddddd', 5) + F('M-63 -68Q0 -56 63 -68L60 -92Q0 -106 -60 -92Z', c('or')) + K.p('M-54 -132Q0 -150 54 -132', 'none', K.o(5)) + F('M-14 -126L0 -110L14 -126Q0 -132 -14 -126Z', c('or'), '#ffffff', 3);
      return g; } },
  etapes: ['Une racine carrée est entière quand le nombre est un carré parfait. Entrent : 49 = 7 × 7, 0 = 0 × 0, 121 = 11 × 11, 1 = 1 × 1, 144 = 12 × 12 et 81 = 9 × 9. Les six autres tombent entre deux carrés : 99 est entre 81 et 100, 8 est entre 4 et 9, 12 est entre 9 et 16, 50 vient juste après 49, 32 est entre 25 et 36, et 90 entre 81 et 100.', 'Les billets refusés donnent, dans l’ordre, le mot CASSIS.'] };

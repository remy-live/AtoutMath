// LE DISQUE RAYÉ — onze points sur un cercle. Un triangle dont un côté est un diamètre est rectangle, au sommet opposé. On trace les quatre diamètres à la règle (ils passent par le trou O), puis on lit six triangles.
// Le piège : [NI] passe tout près de O sans y passer. Le triangle NHI n'est donc pas rectangle : c'est le disque rayé. Le point S ne sert à rien.
// Unicité : verifier() cherche sur le dessin les côtés qui passent par O (au centième), exige quatre diamètres en tout, et un seul au plus par triangle ; il remesure l'angle droit.
import { RIEN, boules, chemin, crayon, croix, dist, droit, ecart, exige, mil, ombre, pastille, signes, suite, titre, vers } from '../outils-7-14.mjs';
const O = [378, 722], R = 266, POINTS = { N: 10, L: 52, A: 75, H: 100, E: 140, F: 190, I: 206, B: 232, T: 280, S: 301, C: 320 }, P = (l, r = R) => vers(O, POINTS[l], r);
const TRI = ['ELB', 'NTF', 'CAE', 'NHI', 'HTI', 'LBN'];
const NOMS = Object.keys(POINTS), DIAM = NOMS.flatMap((a, i) => NOMS.slice(i + 1).map(b => [a, b])).filter(([a, b]) => ecart(O, P(a), P(b)) < .01);
const sommet = (t) => { const S = [...t].filter(s => DIAM.some(d => d.every(p => t.includes(p) && p !== s))); exige(S.length < 2, t); [...t].forEach(s => { const [a, b] = [...t].filter(x => x !== s); exige(droit(P(a), P(s), P(b)) === (s === S[0]), 'angle droit de ' + t); exige(S[0] === s || ecart(O, P(a), P(b)) > 30, `[${a}${b}] passe trop près de O`); }); return S[0]; };
export default { nom: 'Le disque rayé', reponse: 'ETAIN', dur: 1, maths: ['triangle inscrit dans un demi-cercle : il est rectangle'], mecanisme: 'tracer les diamètres, lire l’angle droit', monde: 'une discothèque orange des années soixante-dix, un caniche rose aux platines', source: '4e, chapitre 14',
  police: 'fredoka', polices: ['righteous'], C: { encre: '#2b1038', fond: '#ff8b3d', r1: '#ffa94d', r2: '#ffc65c', r3: '#f2643d', platine: '#5b2a86', platine2: '#7a3fae', disque: '#fffaf0', sillon: '#efd9b8', etiq: '#ffd23f', rose: '#ff9ec4', rose2: '#ffc4da', menthe: '#6fe3c4', corr: '#d3123f' }, NB: { fond: '#ffffff', r1: '#ffffff', r2: '#ffffff', r3: '#ffffff', platine: '#ffffff', platine2: '#ffffff', disque: '#ffffff', sillon: '#dddddd', etiq: '#ffffff', rose: '#ffffff', rose2: '#ffffff', menthe: '#cccccc' },
  consigne: 'Quatre diamètres joignent deux des points : trace-les (O est le centre). Pour chaque triangle, écris la lettre du sommet de l’angle droit. Raye celui qui n’en a pas.', pouce: 'Dans ce triangle, un côté est-il un diamètre ? L’angle droit est en face de lui.',
  verifier: () => { exige(DIAM.length === 4, DIAM.length + ' diamètres'); const S = TRI.map(sommet); exige(S.filter(s => !s).length === 1, 'un seul triangle rayé'); return S.filter(Boolean).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, RI = 'righteous', cr = crayon(K, 4.6), { F, Fr, Fv, Fq, D, C, T: Tb } = cr, CL = nb ? '#111' : c('disque');
    // ── Les rayures de la salle : trois arcs qui montent du coin. ──
    let s = K.fond(c('fond')) + C([['r3', 1040], ['r1', 940], ['r2', 840], ['r3', 740]].map(([f, r]) => K.ro(1130, 1180, r, c(f), RIEN)).join('') + K.ro(1130, 1180, 640, c('fond'), RIEN));
    s += titre(K, 69, 108, 'Le disque rayé', 88, { F: RI, a: 'start', f: c('disque'), bord: E, be: 16, ombre: c('platine'), dx: 6, dy: 8 });
    s += Fr(934, 108, 48, c('etiq'), '#ffffff', 5) + K.t(934, 110, K.n, 39, { w: 700 });
    s += signes(K, 732, 108, 56, (p) => Fr(0, 0, 23, p ? E : c('disque'), p ? '#111' : '#ffffff', 4) + Fr(0, 0, 8, p ? c('etiq') : c('disque'), '#ffffff', p ? 2 : 3));
    s += K.consigne(66, 172, 918, 200, { z: 42, w: 500, lh: 1.15 });
    // ── La platine, son bras ; le DJ, derrière sa table. ──
    s += K.g(868, 1004, caniche());
    s += ombre(K, 'M40 386H704V1046H40Z', 10, 12) + Fq(40, 382, 676, 662, c('platine'), 30, '#ffffff', 6) + K.g(868, 1004, bras());
    s += Fq(690, 930, 400, 114, c('platine2'), 0, '#ffffff', 5) + [748, 806, 864].map((x, i) => D(`M${x} 950V1024`, 6) + Fq(x - 17, 962 + i * 18 % 34, 34, 20, c('menthe'), 5, '#cccccc', 4)).join('') + [930, 994].map(x => Fr(x, 986, 24, c('etiq'), '#ffffff', 4.6) + D(`M${x} 986l-10 -16`, 5)).join('');
    s += K.ro(...O, R, c('disque'), K.o(6)) + suite(8, i => K.ro(...O, R - 24 - i * 21, 'none', K.o(3, '', c('sillon')))).join('') + K.ro(...O, 66, nb ? '#ffffff' : c('etiq'), K.o(4, '', nb ? '#bbbbbb' : '#e0a92a'));
    s += Fr(...O, 7, E, '#111', 3) + K.t(O[0] + 24, O[1] - 26, 'O', 42, { w: 600 });
    // ── Les diamètres tracés, à la solution ; puis les points et leurs lettres. ──
    s += DIAM.map(d => K.corr(K.p(chemin(d.map(l => P(l)), ''), 'none', K.o(6, '', nb ? '#555' : K.ROUGE)))).join('');
    s += NOMS.map(l => Fr(...P(l), 9, E, '#111', 2) + K.t(...P(l, R + 36).map((v, j) => v + (j ? 2 : 0)), l, 46, { w: 600, f: CL })).join('');
    // ── Les six triangles, sur les étiquettes d'une pochette. ──
    s += Fq(46, 1072, 958, 196, c('disque'), 20, '#ffffff', 5) + TRI.map((t, i) => { const x = 74 + (i % 3) * 312, y = 1122 + (i > 2 ? 94 : 0), S = sommet(t), k = S ? t.indexOf(S) : -1; return pastille(K, x + 24, y, i + 1, 25, { f: c('platine'), t: '#ffffff', z: 38, w: 600, dy: 1 }) + D(`M${x + 66} ${y + 18}L${x + 84} ${y - 20}L${x + 106} ${y + 18}Z`, 4) + [...t].map((l, j) => K.t(x + 142 + j * 44, y + 2, l, 50, { w: 600 })).join('') + K.corr(S ? K.ro(x + 142 + k * 44, y, 28, 'none', K.o(6, '', nb ? '#555' : K.ROUGE)) : K.p(`M${x + 58} ${y + 24}L${x + 256} ${y - 24}`, 'none', K.o(7, '', nb ? '#555' : K.ROUGE))); }).join('');
    s += K.cases(1330, { cote: 124, jeu: 40, rx: 62, z: 82, dessin: (x, y, q) => K.ro(x + q / 2, y + q / 2, q / 2 + 12, nb ? '#ffffff' : c('platine'), K.o(5)) + K.ro(x + q / 2, y + q / 2, q / 2, '#ffffff', K.o(4.6)) });
    return s + K.pied({ w: 500, z: 20 });
    /** Son bras, posé sur la platine. */
    function bras() { const d = 'M-66 -124C-110 -110 -140 -84 -168 -84', P2 = c('rose2'); return K.p(d, 'none', K.o(46)) + K.p(d, 'none', K.o(37, '', c('rose'))) + F('M-158 -112C-190 -120 -216 -104 -214 -84C-212 -62 -184 -54 -158 -58Z', P2) + D('M-212 -92h22M-212 -76h22', 4); }
    /** Le caniche DJ : boucles roses, casque menthe, lunettes de star ; ses pieds sont derrière la table. */
    function caniche() { const P1 = c('rose'), P2 = c('rose2'), M = c('menthe'); const frise = (B, f) => K.p(boules(B), 'none', K.o(10)) + K.p(boules(B), f, RIEN) + C(B.filter((_, i) => i % 3 === 1).map(([x, y, r]) => K.p(`M${x - r * .4} ${y - r * .1}A${r * .45} ${r * .45} 0 0 1 ${x + r * .3} ${y - r * .35}`, 'none', K.o(4, '', '#ffffff'))).join(''));
      let g = frise([[-70, -130, 40], [-86, -70, 44], [70, -130, 40], [86, -70, 44], [0, -120, 60], [-40, -60, 60], [40, -60, 60], [0, -40, 60], [-70, -30, 44], [70, -30, 44]], P1);
      g += F('M-58 -176L58 -176L34 -134H-34Z', M, '#cccccc') + Fr(0, -154, 13, c('etiq'));
      g += frise([[-86, -300, 34], [-98, -262, 32], [-94, -224, 28], [86, -300, 34], [98, -262, 32], [94, -224, 28]], P1);
      g += F('M-66 -300C-70 -250 -52 -186 0 -182C52 -186 70 -250 66 -300C64 -346 -64 -346 -66 -300Z', P2, '#ffffff', 5);
      g += frise([[-50, -362, 36], [-26, -396, 38], [18, -406, 40], [50, -370, 38], [0, -356, 44], [-14, -384, 40]], P1);
      g += D('M-88 -290C-92 -400 -60 -438 0 -440S92 -400 88 -290', 26) + D('M-88 -290C-92 -400 -60 -438 0 -440S92 -400 88 -290', 16, M, '#cccccc') + [-1, 1].map(q => Fq(q * 88 - 24, -306, 48, 74, M, 20, '#cccccc', 5)).join('');
      g += [-1, 1].map(q => F(`M${q * 10} -300H${q * 62}L${q * 56} -262Q${q * 34} -248 ${q * 16} -264Z`, nb ? '#111111' : c('platine'), '#111111') + D(`M${q * 26} -290l${-6} 18`, 4, '#ffffff', '#ffffff')).join('') + D('M-12 -296H12', 6);
      g += F('M-34 -222C-34 -246 34 -246 34 -222C34 -196 14 -186 0 -186S-34 -196 -34 -222Z', '#ffffff', '#ffffff', 4) + F('M-16 -244H16Q14 -226 0 -224Q-14 -226 -16 -244Z', E, '#111', 3) + D('M0 -224V-214M-18 -212Q-8 -202 0 -214Q8 -202 18 -212', 4);
      return g; } },
  etapes: ['Les quatre diamètres sont [LB], [NF], [EC] et [HT] : ils passent par O. Un triangle inscrit dans le cercle et dont un côté est un diamètre est rectangle au sommet opposé.', 'L’angle droit est en E dans ELB, en T dans NTF, en A dans CAE, en I dans HTI et en N dans LBN. Dans NHI, aucun côté n’est un diamètre ([NI] passe à côté de O), or l’hypoténuse en serait un : pas d’angle droit, on le raye. Le mot est ETAIN.'] };

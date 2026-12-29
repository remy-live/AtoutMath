// LES GARDIENS DE SABLE — cinq gardiens, cinq portes. À chaque gardien une épreuve au hasard (un dé, deux pièces) : oui d'un côté, non de l'autre. On imagine 36 visiteurs et l'on partage : la probabilité de chaque porte, sur 36.
// Les pièges : un tiers pour « deux piles » et pour « une pile et une face » ; compter 6 deux fois dans « pair OU plus grand que 4 » (cinq sixièmes) ; 1 pris pour un nombre premier ; oublier que deux couloirs se rejoignent.
// Unicité : verifier() énumère les issues de chaque épreuve, descend le réseau DESSINÉ (les mêmes flèches), exige des entiers à chaque partage et 36 visiteurs à l'arrivée ; le code est fait des cinq numérateurs, il n'y en a qu'un.
import { DEUX_PIECES, FACES, FR, RIEN, casesA, chance, crayon, de, dit, etoile, exige, frac, n1, pastille, signes, suite, titre } from '../outils-7-18.mjs';
const PREMIERS = [2, 3, 5], DE = FACES.map(x => [x]), piles = (i) => i.filter(x => x === 'pile').length;
/** Les gardiens : où ils sont, leur épreuve, la question, et où l'on va si c'est oui, si c'est non (un gardien ou une porte P1…P5). */
const G = { A: { x: 525, y: 528, o: 'd', L: DE, t: 'un multiple<br>de 3 ?', f: ([a]) => a % 3 === 0, oui: 'B', non: 'C' }, B: { x: 246, y: 742, o: 'd', L: DE, t: 'un nombre<br>premier ?', f: ([a]) => PREMIERS.includes(a), oui: 'P1', non: 'D' }, C: { x: 790, y: 742, o: 'p', L: DEUX_PIECES, t: 'deux<br>piles ?', f: (i) => piles(i) === 2, oui: 'D', non: 'E' },
  D: { x: 412, y: 956, o: 'd', L: DE, t: 'pair OU plus<br>grand que 4 ?', f: ([a]) => a % 2 === 0 || a > 4, oui: 'P2', non: 'P3' }, E: { x: 806, y: 956, o: 'p', L: DEUX_PIECES, t: 'une pile et<br>une face ?', f: (i) => piles(i) === 1, oui: 'P4', non: 'P5' } };
const TOTAL = 36, PORTES = { P1: 118, P2: 318, P3: 506, P4: 716, P5: 922 };
const descendre = () => { const V = { A: TOTAL, B: 0, C: 0, D: 0, E: 0, P1: 0, P2: 0, P3: 0, P4: 0, P5: 0 }; for (const k of 'ABCDE') { const g = G[k], p = chance(g.L, g.f), oui = V[k] * p.a / p.b; exige(Number.isInteger(oui), `${V[k]} visiteurs ne se partagent pas chez ${k}`); V[g.oui] += oui; V[g.non] += V[k] - oui; } return V; };
export default { nom: 'Les gardiens de sable', reponse: '68499', dur: 3, maths: ['épreuves successives : probabilité de chaque chemin, une somme égale à 1'], mecanisme: 'partager 36 visiteurs à chaque gardien', monde: 'un palais de sable en coupe, ses couloirs, et cinq bernard-l’ermite qui prennent leur rôle au sérieux', source: '4e, chapitre 18',
  police: 'quicksand', polices: ['chewy'], C: { encre: '#4a2a1a', ciel: '#8fe0dc', ciel2: '#a8e9e4', sable: '#f5cd86', sable2: '#e6b266', creme: '#fff8e6', couloir: '#fff1cc', crabe: '#f0593e', mer: '#1c7f90', violet: '#7a5cc0', or: '#ffd447', corr: '#c4003f' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', sable: '#ffffff', sable2: '#dddddd', creme: '#ffffff', couloir: '#ffffff', crabe: '#cfcfcf', mer: '#ffffff', violet: '#bbbbbb', or: '#ffffff' },
  consigne: 'Imagine 36 visiteurs. Chaque gardien lance un dé ou deux pièces équilibrés : oui, ou non ? Partage les visiteurs selon la probabilité, de salle en salle. Combien sortent par chaque porte ? Écris ces cinq nombres : c’est le code.',
  pouce: 'Un multiple de 3 : 2 faces sur 6. Quelle part des 36 visiteurs va donc à gauche ?',
  verifier: () => { const V = descendre(), P = Object.keys(PORTES).map(k => V[k]); exige(P.reduce((a, b) => a + b, 0) === TOTAL && P.every(n => n > 0 && n < 10), 'le compte des visiteurs'); return P.join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, V = descendre(), { A, F, Fr, Fv, Fq, C, D, T } = crayon(K, 4.2);
    let s = K.fond(c('ciel')) + C(suite(9, i => K.ro(900, 420, 1000 - i * 110, i % 2 ? c('ciel') : c('ciel2'), RIEN)).join(''));
    s += titre(K, 66, 100, 'Les gardiens de sable', 77, { F: 'chewy', a: 'start', f: c('creme'), bord: c('violet'), be: 16, ombre: E, dx: 4, dy: 7 });
    s += F('M862 142C850 92 884 44 918 44S986 92 974 142C940 128 896 128 862 142Z', c('or')) + D('M918 48V60M890 56L894 66M946 56L942 66', 3.4) + K.t(918, 100, K.n, 41, { w: 700 }) + signes(K, 758, 106, 38, (p) => K.p(etoile(0, 0, 18, 5, .55), p ? (nb ? '#555' : c('crabe')) : '#ffffff', K.o(3.4)));
    s += K.consigne(66, 158, 918, 168, { z: 32.5, w: 700, lh: 1.26, css: 'letter-spacing:-.6px' });
    // ── Le palais : une tour au milieu, deux sur les côtés, des créneaux partout. ──
    const cren = (x, y, w, n) => suite(n, i => `M${n1(x + i * w / n + 3)} ${y}v-22h${n1(w / n * .56)}v22Z`).join('');
    s += F('M-40 640H66V566H214V640H352V420H698V640H836V566H984V640H1090V1700H-40Z', c('sable'), '#ffffff', 5) + F(cren(66, 566, 148, 4) + cren(352, 420, 346, 7) + cren(836, 566, 148, 4), c('sable'), '#ffffff');
    s += drapeau(140, 544, 1) + drapeau(910, 544, -1) + C(suite(120, i => K.ro((i * 173.3) % 1080 - 10, 660 + (i * 97.7) % 440, 2 + i % 3, c('sable2'), RIEN)).join(''));
    // ── Les couloirs. ──
    const bas = (g, k) => [g.x + (k === 'oui' ? -84 : 84), g.y + 58], but = (k) => PORTES[k] ? [PORTES[k], 1126] : [G[k].x, G[k].y - 74];
    const W = [['M525 376', [525, 376], [525, 470]], ...Object.values(G).flatMap(g => ['oui', 'non'].map(k => [k, bas(g, k), but(g[k])]))].map(([, [x, y], [X, Y]]) => { const m = (y + Y) / 2; return `M${x} ${y}C${x} ${n1(m + 14)} ${X} ${n1(m - 14)} ${X} ${Y}`; });
    s += W.map(d => K.p(d, 'none', K.o(50))).join('') + W.map(d => K.p(d, 'none', K.o(41, '', c('couloir')))).join('') + W.map(d => K.p(d, 'none', K.o(4, 'stroke-dasharray="1 15"', nb ? '#999' : '#c99a55'))).join('');
    // ── Les salles et leurs gardiens. ──
    s += Object.entries(G).map(([k, g], i) => { const w = 318, h = 112, x = g.x - w / 2, y = g.y - h / 2; let r = Fq(x, y, w, h, c('creme'), 18, '#ffffff', 4.6) + (g.o === 'd' ? de(K, x + 42, g.y + 2, 46, 5, { a: -8 }) : piece(x + 34, g.y - 14) + piece(x + 50, g.y + 18)) + K.txt(x + 78, y + 3, w - 84, h - 14, g.t, { z: 35, w: 700, lh: 1.12, v: 'center', css: 'letter-spacing:-.6px' });
      r += ['oui', 'non'].map(q => { const [a, b] = bas(g, q); return Fq(a - 35, b - 14, 70, 40, q === 'oui' ? c('or') : '#ffffff', 20, '#ffffff', 3.6) + K.t(a, b + 5, q, 30, { w: 700 }); }).join('');
      if (k !== 'A') r += Fq(g.x - 44, y - 66, 88, 62, '#ffffff', 10, '#ffffff', 4) + dit(K, g.x, y - 34, V[k], 48);
      const p = chance(g.L, g.f), [a, b] = bas(g, 'oui'); return r + bernard(g.x + (k === 'B' ? -122 : 122), y + 3, i); }).join('');
    s += Fr(525, 372, 44, c('violet'), '#ffffff', 5) + K.t(525, 373, TOTAL, 46, { w: 700, f: nb ? '#111' : '#ffffff' });
    // ── Les cinq portes : un numérateur à écrire, sur 36. ──
    s += Object.entries(PORTES).map(([k, x], i) => F(`M${x - 66} 1292V1160C${x - 66} 1084 ${x + 66} 1084 ${x + 66} 1160V1292Z`, c('sable2'), '#dddddd', 5)).join('') + casesA(K, Object.values(PORTES).map(x => [x - 42, 1138]), { cote: 84, rx: 10, z: 66, e: 4.6 }) + Object.values(PORTES).map(x => D(`M${x - 46} 1236H${x + 46}`, 5) + K.t(x, 1266, TOTAL, 42, { w: 700 })).join('');
    // ── La mer, et le brouillon. ──
    s += F(`M-40 1312${suite(12, i => `q24 -22 48 0t48 0`).join('')}V1700H-40Z`, c('mer')) + Fq(66, 1330, 918, 156, '#ffffff', 14) + K.t(84, 1354, 'brouillon', 28, { a: 'start', w: 600, f: nb ? '#777' : '#8a6a4a' }) + K.t(966, 1354, 'À la fin, 36 visiteurs sont sortis.', 28, { a: 'end', w: 700 });
    return s + K.pied({ w: 700, z: 18, f: nb ? '#111' : '#ffffff' });
    function piece(x, y) { return Fr(x, y, 20, nb ? '#ffffff' : c('or')) + K.p(etoile(x, y + 1, 10), nb ? '#dddddd' : '#e0941f', K.o(2)); }
    function drapeau(x, y, u) { return D(`M${x} ${y}V${y - 84}`, 5) + F(`M${x} ${y - 84}L${x + u * 58} ${y - 66}L${x} ${y - 46}Z`, c('crabe'), '#dddddd'); }
    /** Un bernard-l'ermite de garde : chacun a trouvé la maison qu'il a pu. */
    function bernard(x, y, i) { const R = c('crabe'), M = [() => F('M-34 0C-44 -34 -20 -62 6 -60C34 -58 44 -26 30 0Z', nb ? '#ffffff' : '#ffb7c8') + D('M-26 -14C-24 -40 14 -50 20 -26C22 -10 0 -8 0 -22', 3.4), () => F('M-36 0L-26 -56H26L36 0Z', nb ? '#ffffff' : '#4aa3e8') + D('M-26 -56H26M-33 -14H33', 4) + D('M-27 -56C-27 -86 27 -86 27 -56', 3), () => F('M-32 0V-50H30V0Z', '#ffffff') + D('M30 -42c18 0 18 28 0 28', 5) + K.p('M-20 -24h38', 'none', K.o(5, '', nb ? '#999' : c('violet'))), () => F('M-36 0C-30 -26 -14 -30 -10 -62C6 -52 34 -40 34 0Z', nb ? '#ffffff' : '#c9b3f5') + D('M-28 -18Q2 -10 34 -20M-16 -36Q4 -30 26 -36', 3.4), () => F('M-34 0V-22C-34 -62 34 -62 34 -22V0Z', nb ? '#ffffff' : '#9fdc8c') + D('M-34 -20H34M-12 -50V-20M14 -50V-20', 3.4)][i];
      let g = M(); g += [-1, 1].map(k => D(`M${k * 14} -14L${k * 18} -36`, 4.4, E) + K.ro(k * 18, -42, 9, '#ffffff', K.o(3)) + K.ro(k * 18 + 1, -41, 4.4, E, RIEN)).join('') + F('M-28 0C-30 -20 -14 -26 0 -26S30 -20 28 0Z', R) + D('M-9 -9q9 5 18 0', 3.4) + [-1, 1].map(k => F(`M${k * 26} -6C${k * 44} -10 ${k * 52} -26 ${k * 44} -38L${k * 38} -26L${k * 32} -36C${k * 22} -26 ${k * 20} -12 ${k * 26} -6Z`, R)).join('');
      return K.g(x, y, g, .92); } },
  etapes: [`Gardien 1 : ${FR(1, 3)} de 36, soit 12 à gauche, 24 à droite. Nombre premier (2, 3, 5) : ${FR(1, 2)}, 6 sortent par la porte 1, 6 continuent. Deux piles : ${FR(1, 4)} de 24, soit 6 ; 18 vont à droite.`, `Au milieu, les deux couloirs se rejoignent : 6 + 6 = 12. Pair OU plus grand que 4 (2, 4, 5, 6) : ${FR(2, 3)}, 8 et 4. Une pile et une face : ${FR(1, 2)} de 18, 9 et 9. En tout 6 + 8 + 4 + 9 + 9 = 36. Le code est 68499.`] };

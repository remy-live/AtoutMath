// UNE PART DES ŒUFS — six nids, une fraction par nid : on colorie pour de bon la part demandée, on compte les œufs coloriés, et la barre du bas change ce nombre en lettre.
// Les pièges : prendre le numérateur pour le nombre d'œufs, s'arrêter à une seule part (un tiers au lieu de deux), compter ce qui reste. Chacun de ces nombres a sa lettre dans la barre ; une ou deux erreurs ne donnent jamais un mot (essayé au dictionnaire).
// Unicité : verifier() compte les œufs DESSINÉS (lignes × colonnes), prend la fraction en entiers, et lit la barre.
import { FR, RIEN, crayon, exige, frac, part, prendre, suite, titre, vers } from '../outils-6-09.mjs';
// Un nid : [la fraction, les lignes, les œufs par ligne, le corrigé colorie-t-il par colonnes ?].
const NIDS = [[[1, 4], 4, 4], [[2, 3], 3, 4], [[3, 4], 4, 3], [[2, 5], 3, 5, true], [[3, 4], 4, 5], [[5, 6], 3, 4, true]];
const BARRE = [[2, 'O'], [3, 'S'], [4, 'Q'], [5, 'R'], [6, 'C'], [7, 'T'], [8, 'U'], [9, 'I'], [10, 'E'], [12, 'A'], [15, 'H']];
const oeufs = ([, l, c]) => suite(l * c, i => [i / c | 0, i % c]), combien = (N) => prendre(N[0], oeufs(N).length);
export default { nom: 'Une part des œufs', reponse: 'QUICHE', dur: 1, maths: ['prendre une fraction d’un nombre d’objets'], mecanisme: 'colorier la part, puis compter', monde: 'un poulailler géométrique vu du dessus', source: '6e, chapitre 9',
  police: 'jost', polices: ['righteous'], C: { encre: '#1d2438', paille: '#f4b92f', creme: '#fdf3dc', brique: '#dc5430', bleu: '#2c5c9c', ciel: '#a9d3e0', corr: '#c2185b' }, NB: { paille: '#ffffff', creme: '#ffffff', brique: '#d4d4d4', bleu: '#ffffff', ciel: '#eeeeee' },
  consigne: 'Colorie la fraction des œufs écrite sur chaque nid. Note combien tu en as colorié, puis écris la lettre de ce nombre.', pouce: 'Pour un quart, fais quatre paquets égaux. Et pour trois quarts, combien de paquets ?',
  verifier: () => { exige(new Set(BARRE.map(b => b[0])).size === BARRE.length, 'un nombre deux fois'); return NIDS.map(N => { const k = combien(N), L = BARRE.filter(b => b[0] === k); exige(L.length === 1, 'la lettre de ' + k); return L[0][1]; }).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'righteous', { A, F, Fr, Fq, D, C } = crayon(K, 4), n1 = K.n1;
    // ── Le sol : des carreaux de paille à quarts de rond, comme un tapis de l'école du Bauhaus. ──
    let s = K.fond(c('creme')); const q = K.alea(81);
    s += suite(8, i => suite(6, j => { const x = -30 + i * 140, y = 420 + j * 140, t = Math.floor(q(0, 4)) * 90, f = ['#f8dfa4', '#f6d488', '#f3e3bd'][Math.floor(q(0, 3))]; const [cx, cy] = [[x, y], [x + 140, y], [x + 140, y + 140], [x, y + 140]][t / 90]; return nb ? K.p(part(cx, cy, 140, t, t + 90), '#fff', K.o(1.6, '', '#cfcfcf')) : K.p(part(cx, cy, 140, t, t + 90), f, RIEN) + K.p(part(cx, cy, 70, t, t + 90), '#fdf3dc', RIEN); }).join('')).join('');
    // ── Le haut : un aplat jaune, un disque, la patronne. ──
    s += A('M-40 -40H1090V432H-40Z', c('paille')) + D('M-40 432H1090', 5) + C(K.ro(842, 226, 196, '#fdf3dc', RIEN) + K.p(part(1050, 432, 250, 180, 270), '#dc5430', RIEN) + K.p(part(1050, 432, 120, 180, 270), '#2c5c9c', RIEN));
    s += K.g(836, 256, poule(K, ['#dc5430', '#f08a4b', '#b83c1e'], true), .98, 30);
    s += titre(K, 66, 106, 'Une part', 100, { F: G, a: 'start', f: c('brique'), bord: '#fdf3dc', be: 10, ombre: '#1d2438', dx: 4, dy: 5 }) + titre(K, 66, 194, 'des œufs', 100, { F: G, a: 'start', f: c('brique'), bord: '#fdf3dc', be: 10, ombre: '#1d2438', dx: 4, dy: 5 });
    s += K.consigne(66, 244, 600, 184, { z: 42, w: 600, lh: 1.02, v: 'center' });
    // Deux curieuses, à moitié sorties de la page.
    s += K.g(-6, 792, poule(K, ['#2c5c9c', '#6f9fd0', '#1d3f73']), .82, 168) + K.g(1056, 760, poule(K, ['#ffffff', '#e7eef2', '#a9d3e0']), .82, -8);
    // ── Les six nids. ──
    const W = 294, H = 334, X = (i) => 66 + (i % 3) * 312, Y = (i) => 450 + (i / 3 | 0) * 350;
    s += NIDS.map((N, i) => { const x = X(i), y = Y(i), [f, l, co, col] = N, k = combien(N), px = Math.min(60, (W - 60) / co), py = (H - 124) / l, r = 19.5;
      let g = Fq(x, y, W, H, i % 2 ? c('ciel') : c('paille'), 26, '#ffffff', 5) + C(suite(26, j => { const h = j % 2 ? x + 7 : x + W - 21, v = y + 108 + (j / 2 | 0) * 16; return K.p(`M${h} ${v}l14 ${j % 3 * 5 - 5}`, 'none', K.o(3, '', i % 2 ? '#7fb6c8' : '#d2931a')); }).join(''));
      g += Fq(x + 24, y + 108, W - 48, H - 124, '#fffdf6', 16, '#ffffff', 3.4);
      g += Fr(x + 45, y + 54, 32, E, '#111111') + K.t(x + 45, y + 56, i + 1, 36, { w: 700, f: '#ffffff' }) + frac(K, x + 113, y + 54, f[0], f[1], 40, { w: 700 }) + Fq(x + 158, y + 17, 112, 74, '#ffffff', 10) + K.corr(K.t(x + 214, y + 57, k, 50, { w: 700, f: K.ROUGE }));
      g += oeufs(N).map(([a, b], j) => { const cx = x + W / 2 + (b - (co - 1) / 2) * px, cy = y + 108 + 4 + (a + .5) * (py - 2.6), d = oeuf(cx, cy, r), rang = col ? b * l + a : j; return K.p(d, '#ffffff', K.o(3.6)) + (rang < k ? K.corr(K.p(d, K.ROUGE, K.o(3.6))) : ''); }).join('');
      return g; }).join('');
    // ── Le perchoir : des nombres en haut, des lettres en bas. ──
    const p = 918 / BARRE.length; s += Fq(66, 1160, 918, 124, '#ffffff', 14, '#ffffff', 5) + (nb ? K.p('M66 1220V1174Q66 1160 80 1160H970Q984 1160 984 1174V1220Z', '#e4e4e4', K.o(5)) : K.p('M66 1220V1174Q66 1160 80 1160H970Q984 1160 984 1174V1220Z', '#a9d3e0', K.o(5)));
    s += BARRE.map(([v, l], i) => { const x = 66 + p * (i + .5); return (i ? D(`M${n1(x - p / 2)} 1160V1284`, 3) : '') + K.t(x, 1192, v, 42, { w: 600 }) + K.t(x, 1254, l, 48, { w: 700 }); }).join('');
    // ── Le bas : l'aplat de brique, les cases, le numéro et la difficulté. ──
    s += A('M-40 1310H1090V1640H-40Z', c('brique'), '#ffffff') + D('M-40 1310H1090', 5) + C(K.p(part(-30, 1605, 180, 270, 360), '#2c5c9c', RIEN));
    s += Fr(112, 1390, 42, '#ffffff') + K.t(112, 1393, K.n, 46, { F: G }) + K.points(82, 1456, { pas: 30, signe: (x, y, p) => K.p(oeuf(x, y, 12), p ? (nb ? '#111' : c('paille')) : '#ffffff', K.o(3)) });
    s += K.cases(1368, { x: 584, cote: 106, jeu: 26, z: 82, F: 'jost', marque: 0, dessin: (x, y, k, i) => K.r(x, y, k, k, '#ffffff', 10, K.o(5)) + K.r(x + k / 2 - 37, y - 46, 74, 56, nb ? '#111' : E, 28, K.o(3, '', '#ffffff')) + K.t(x + k / 2, y - 17, i + 1, 36, { w: 700, f: '#ffffff' }) });
    return s + K.pied({ z: 20, w: 600, f: nb ? '#111' : '#ffffff' }); },
  etapes: [`Un quart, c’est un paquet sur quatre. Nid 1 : 16 : 4 = 4, donc Q.`, `Pour ${FR(2, 3)}, on coupe en 3 et on prend 2 paquets. Nid 2 : 12 : 3 × 2 = 8, U. Nid 3 : 12 : 4 × 3 = 9, I. Nid 4 : 15 : 5 × 2 = 6, C.`, `Nid 5 : 20 : 4 × 3 = 15, H. Nid 6 : 12 : 6 × 5 = 10, E.`, 'Avec tous ces œufs, une seule issue : la QUICHE.'] };
/** Un œuf, pointe en haut ; r : sa demi-largeur. */
function oeuf(x, y, r) { const q = (a, b) => `${(x + a * r).toFixed(1)} ${(y + b * r).toFixed(1)}`; return `M${q(0, -1.18)}C${q(.8, -1.18)} ${q(1.06, -.1)} ${q(1, .3)}C${q(.92, 1.36)} ${q(-.92, 1.36)} ${q(-1, .3)}C${q(-1.06, -.1)} ${q(-.8, -1.18)} ${q(0, -1.18)}Z`; }
/** Une poule vue du ciel, le bec vers le haut ; (0, 0) au milieu du dos. f : [le plumage, les ailes, l'ombre des plumes]. */
function poule(K, [f, g, h], grains = false) { const nb = K.nb, { F, Fr, D } = crayon(K, 4), P = (d) => vers([0, 0], d, 1);
  let s = suite(5, i => { const a = 90 + (i - 2) * 24, [u, v] = P(a), w = 25, L = 62; return `<g transform="translate(${u * 118} ${v * 104}) rotate(${a - 90})">${K.ov(0, 0, w, L, nb ? '#fff' : i % 2 ? h : g, K.o(4))}</g>`; }).join('');
  s += F('M0 -128C70 -120 98 -40 92 30C86 96 44 120 0 120C-44 120 -86 96 -92 30C-98 -40 -70 -120 0 -128Z', f);
  s += [40, 70, 98].map((y, i) => D(suite(3 - (i === 2 ? 1 : 0), j => { const n = 3 - (i === 2 ? 1 : 0), x = (j - (n - 1) / 2) * 34; return `M${x - 17} ${y - 12}Q${x} ${y + 16} ${x + 17} ${y - 12}`; }).join(''), 3.4)).join('');
  s += [-1, 1].map(m => K.g(0, 0, F('M44 -62C92 -58 128 -6 112 60C104 84 88 90 76 78C54 60 30 -20 44 -62Z', g) + D('M112 34Q90 30 82 44M108 62Q92 56 84 66M112 6Q88 0 74 16', 3.2), 1, 0, m)).join('');
  // La tête vue d'en haut : le bec devant, les yeux sur les côtés, la crête en long, et des grains devant le bec. (Un bec posé sur une tête ronde, avec les yeux de face, se lisait comme un chapeau.)
  s += [-1, 1].map(m => K.ov(m * 13, -170, 8, 10, nb ? '#999' : '#e02c3c', K.o(3))).join('') + F('M-12 -166Q-9 -190 0 -204Q9 -190 12 -166Z', '#f4b92f', '#cccccc') + D('M0 -200V-172', 2.6);
  s += [-1, 1].map(m => K.ro(m * 33, -146, 7, K.encre, RIEN)).join('') + F('M-40 -100C-46 -138 -26 -176 0 -176C26 -176 46 -138 40 -100Q0 -84 -40 -100Z', f) + [-1, 1].map(m => K.p(`M${m * 35} -152a8 8 0 0 ${m > 0 ? 1 : 0} ${m * 4} 13`, 'none', K.o(6))).join('');
  s += F('M0 -174Q9 -168 6 -158Q14 -152 8 -142Q16 -134 9 -124Q12 -112 0 -108Q-12 -112 -9 -124Q-16 -134 -8 -142Q-14 -152 -6 -158Q-9 -168 0 -174Z', '#e02c3c', '#999999', 3.4);
  return s + (grains ? [[-22, -222, 30], [6, -232, -20], [30, -214, 60], [-46, -200, 10]].map(([x, y, a]) => K.g(x, y, K.ov(0, 0, 7, 4.4, nb ? '#fff' : '#fdf3dc', K.o(2.6)), 1, a)).join('') : ''); }

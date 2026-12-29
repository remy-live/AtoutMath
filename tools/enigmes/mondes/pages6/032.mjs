// LA BALANCE À VIRGULE — cinq balances à plateaux, trois paquets à gauche : la masse de droite est leur somme. On la calcule, on l'écrit sur le plateau, on la retrouve parmi les masses marquées de laiton : elle porte la lettre.
// Les pièges, un par balance : chiffres alignés à droite au lieu des virgules (2,5 + 13 + 0,4 = 4,2), parties décimales ajoutées comme des entiers (1,2 + 0,35 = 1,37 ; 0,75 + 0,25 = 0,100 ; 1,6 + 0,04 = 1,10 ; 3,7 + 2,8 = 5,15).
// Unicité : verifier() ajoute les étiquettes DESSINÉES, exige une masse marquée et une seule par balance, et vérifie que les cinq autres sont bien ces fautes-là. Sur les trente-deux suites (juste ou faute), une seule est un mot (dictionnaire).
import { boucle, cent, crayon, dit, distincts, doux, exige, oval, RIEN, somme, suite } from '../outils-6-04.mjs';
const PILES = [['0,4', '2,5', '13'], ['0,35', '1,2', '4'], ['0,25', '0,75', '6'], ['0,04', '1,6', '8'], ['2,8', '3,7', '10']]; // du paquet du haut à celui du bas
const MARQUEES = [['4,2', 'B'], ['5,37', 'E'], ['5,55', 'A'], ['6,1', 'N'], ['7', 'L'], ['9,1', 'O'], ['9,64', 'U'], ['15,15', 'I'], ['15,9', 'S'], ['16,5', 'T']];
const total = (P) => somme(P.map(t => cent(t))), marquee = (v) => { const L = MARQUEES.filter(([n]) => cent(n) === v); if (L.length !== 1) throw new Error(`${dit(v)} : ${L.length} masses marquées`); return L[0]; };
/** Les deux fautes de l'élève : aligner à droite, ou coller les parties décimales comme des entiers (1,2 + 0,35 = 1,37). */
const fautes = (P) => { const [e, d] = [0, 1].map(k => somme(P.map(t => +(t.split(',')[k] || 0)))), n = P.map(t => t.replace(',', '')), long = Math.max(...P.map(t => (t.split(',')[1] || '').length)); return [`${e},${d}`.replace(/0+$/, ''), dit(Math.round(somme(n.map(Number)) * 100 / 10 ** long))]; };
export default { nom: 'La balance à virgule', reponse: 'SALUT', dur: 1, maths: ['additionner des décimaux'], mecanisme: 'la masse qui équilibre trois paquets', monde: 'un gros paquet de papier kraft, son timbre, sa ficelle et un escargot facteur', source: '6e, chapitre 4',
  police: 'patrick-hand', polices: ['stardos-stencil', 'overpass'], C: { encre: '#1f2b45', kraft: '#e0bb89', rouge: '#d5452f', bleu: '#3f77b0', moutarde: '#f0b43a', creme: '#fffaf0', vert: '#8fb573', corr: '#c2185b' }, NB: { kraft: '#ffffff', rouge: '#d2d2d2', bleu: '#e4e4e4', moutarde: '#ffffff', creme: '#ffffff', vert: '#eeeeee' },
  consigne: 'Additionne les trois masses, écris le total à droite. Trouve en bas la masse marquée égale et écris sa lettre.', pouce: 'Pour poser l’addition, range les virgules l’une sous l’autre. Et 13, c’est 13,0.',
  verifier: () => { distincts(MARQUEES.map(p => cent(p[0])), 'masses marquées'); const bons = PILES.map(P => marquee(total(P))), F = PILES.map((P, i) => MARQUEES.filter(p => !bons.includes(p) && fautes(P).includes(p[0]))); exige(F.every(f => f.length >= 1) && new Set(F.flat()).size === 5, 'chaque faute a sa masse marquée'); return bons.map(p => p[1]).join(''); },
  marque: (K, i) => K.t(0, 0, 'n° ' + (i + 1), 40, { F: 'overpass', w: 700 }),
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, o = K.o, q = crayon(K, 3.6), { F, Fr, Fv, Fq, D, S, O } = q, N = 'overpass', ST = 'stardos-stencil';
    // ── Le papier kraft : ses côtes fines, ses plis de paquet. ──
    let s = K.fond(c('kraft')) + S(K.p(suite(94, i => `M-30 ${i * 17 - 20}H1080`).join(''), 'none', o(2.4, 'opacity=".5"', '#d5ab74')) + K.p('M-30 -30L150 440H-30Z', '#cfa06a', `${RIEN} opacity=".28"`) + K.p('M1080 1605L880 1290H1080Z', '#cfa06a', `${RIEN} opacity=".28"`)) + K.grain(.2, '#7a4e1e', { fin: .55 });
    // ── La ficelle, rouge et blanche, et son nœud. ──
    const ficelle = (d) => K.p(d, 'none', o(15)) + K.p(d, 'none', o(9.4, '', '#ffffff')) + K.p(d, 'none', o(9.4, 'stroke-dasharray="12 12"', nb ? '#999' : '#d5452f').replace('stroke-linecap="round"', ''));
    s += ficelle('M700 -30C694 120 704 300 700 460') + ficelle('M-30 468Q500 462 1080 470');
    // ── Le titre au pochoir, comme sur une caisse. ──
    s += K.t(66, 115, 'La balance', 108, { F: ST, w: 700, a: 'start' }) + K.t(66, 211, 'à virgule', 112, { F: ST, w: 700, a: 'start', f: nb ? '#111' : '#b5331f' });
    // ── L'étiquette par avion : la consigne. ──
    const AVION = K.motif('avion', 60, 60, nb ? '<rect width="60" height="60" fill="#fff"/><rect width="15" height="60" fill="#999"/><rect x="30" width="15" height="60" fill="#ddd"/>' : '<rect width="60" height="60" fill="#fffaf0"/><rect width="15" height="60" fill="#d5452f"/><rect x="30" width="15" height="60" fill="#3f77b0"/>', -45);
    s += K.g(0, 0, Fq(56, 270, 672, 184, AVION, 6, AVION) + K.r(68, 282, 648, 160, nb ? '#fff' : '#fffaf0', 2, RIEN)) + K.consigne(82, 280, 624, 164, { z: 43, lh: 1.14, v: 'center' });
    // ── Le timbre : c'est le numéro de la page. ──
    s += K.g(856, 250, timbre(K, q), 1, 3);
    // ── Les balances, trois puis deux, et le facteur. ──
    const X = [212, 525, 838], Y = [798, 1104];
    PILES.forEach((P, i) => { s += K.g(X[i % 3], Y[i / 3 | 0], balance(K, q, P, i, N) + K.corr(K.t(76, -121, dit(total(P)), 44, { F: N, w: 700, f: K.ROUGE }))); });
    s += K.g(846, 1106, escargot(K, q));
    // ── La boîte de laiton : dix masses marquées, de la plus légère à la plus lourde. ──
    const bons = PILES.map(P => marquee(total(P))[0]);
    s += Fq(56, 1122, 938, 194, nb ? '#fff' : '#8a4f2a', 14, '#ffffff', 4.4) + S(K.r(66, 1132, 918, 174, '#a8683c', 8, RIEN) + K.p('M66 1219H984', 'none', o(5, '', '#8a4f2a'))) + (nb ? K.p('M56 1219H994', 'none', o(3)) : '');
    s += MARQUEES.map(([n, l], i) => { const x = 160 + (i % 5) * 182.5, y = 1214 + (i / 5 | 0) * 87; return K.g(x, y, F('M-12 -66V-74H12V-66', '#f0b43a', '#ffffff', 3.4) + F(doux([[-84, -66], [84, -66], [84, 0], [-84, 0]], 10), '#f0b43a') + O('M-76 -10V-54Q-76 -59 -70 -59H64', 'none', 'stroke="#ffe09a" stroke-width="4"') + K.ro(-55, -33, 25, '#fff', o(3)) + K.t(-55, -31, l, 41, { F: N, w: 800 }) + K.t(28, -31, n, 41, { F: N, w: 700 }) + (bons.includes(n) ? K.corr(K.r(-88, -70, 176, 74, 'none', 13, o(8, '', K.ROUGE))) : '')); }).join('');
    // ── En bas : l'étiquette des masses, les cases. ──
    s += K.points(92, 1424, { pas: 52, signe: (x, y, p) => K.p(`M${x - 18} ${y - 10}q18 -9 36 0v24q-18 8 -36 0Z`, p ? (nb ? '#111' : '#d5452f') : '#fffaf0', o(3)) + K.p(`M${x - 18} ${y - 10}L${x} ${y + 4}L${x + 18} ${y - 10}`, 'none', o(2.6, '', p ? '#fff' : E)) }) + K.t(66, 1368, 'masses en kg', 40, { a: 'start' });
    return s + K.cases(1376, { cote: 108, jeu: 38, x: 640, marque: 24, F: N, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 5, o(4.4)) }) + S(K.r(-30, 1500, 1110, 110, '#eccb9c', 0, RIEN)) + K.pied({ z: 22, Ff: N }); },
  etapes: ['On aligne les virgules, et 13 s’écrit 13,0 s’il le faut.', 'Balance 1 : 0,4 + 2,5 + 13 = 15,9 (S). Balance 2 : 0,35 + 1,2 + 4 = 5,55 (A). Balance 3 : 0,25 + 0,75 + 6 = 7 (L). Balance 4 : 0,04 + 1,6 + 8 = 9,64 (U). Balance 5 : 2,8 + 3,7 + 10 = 16,5 (T).', 'Qui trouve 5,37 a ajouté 2 et 35 ; mais 0,2, c’est 20 centièmes ! Qui trouve 15,15 a écrit 15 dixièmes après la virgule ; mais 10 dixièmes font 1 unité !'] };
/** Une balance de Roberval en équilibre, le milieu du socle en (0, 0), haute de 290 : trois paquets à gauche, une place claire à droite. */
function balance(K, { F, Fq, Fr, D, S, O }, P, i, N) { const nb = K.nb, o = K.o, PAP = ['#fffaf0', '#d5452f', '#3f77b0', '#8fb573', '#f0b43a'], G = ['#ffffff', '#cccccc', '#dddddd', '#eeeeee', '#ffffff'];
  let s = O(oval(4, 2, 116, 10), '#8a5a28', 'opacity=".4"') + F('M-104 -2Q-98 -46 -62 -50H62Q98 -46 104 -2Z', '#2f4a72', '#ffffff', 4) + F('M-10 -50V-72H10V-50', '#f0b43a') + F(doux([[-94, -80], [94, -80], [94, -68], [-94, -68]], 6), '#f0b43a') + F('M-84 -80V-90H-68V-80M68 -80V-90H84V-80', '#f0b43a') + Fr(0, -74, 11, '#fffaf0') + D('M0 -78V-70', 3.4, K.encre);
  s += [-1, 1].map(g => F(`M${g * 76 - 65} -96H${g * 76 + 65}Q${g * 76 + 54} -84 ${g * 76} -84Q${g * 76 - 54} -84 ${g * 76 - 65} -96Z`, '#ffd978', '#ffffff', 3.6)).join('');
  // Les paquets : le plus lourd en bas.
  s += [2, 1, 0].map((k, n) => { const w = [116, 112, 108][n], h = 57, y = -97 - n * h, a = (i + k * 2) % 5; return Fq(-76 - w / 2, y - h, w, h, PAP[a], 4, G[a], 3.6) + D(`M${-76 - w / 2 + 9} ${y - h + 2}V${y - 2}M${-76 + w / 2 - 9} ${y - h + 2}V${y - 2}`, 2.8, a === 0 ? '#c98d43' : '#fffaf0', '#777') + K.r(-76 - 46, y - h + 4.5, 92, h - 9, '#fff', 4, o(2.4)) + K.t(-76, y - h / 2 + 2, P[k], 39, { F: N, w: 700 }); }).join('');
  s += F('M-86 -269C-106 -289 -114 -265 -78 -267C-44 -265 -50 -289 -70 -269', '#fffaf0', '#ffffff', 3);
  // La place de la masse à trouver : une masse marquée toute blanche, encore à écrire.
  s += F('M64 -166V-176H88V-166', '#ffffff', '#ffffff', 3.4) + F(doux([[21, -166], [131, -166], [136, -97], [16, -97]], 8), '#ffffff', '#ffffff', 3.8); 
  return s + K.t(0, -22, 'n° ' + (i + 1), 38, { F: N, w: 700, f: nb ? '#111' : '#fffaf0' }); }
/** Le timbre dentelé, un village sous le soleil, et le cachet qui bave dessus. */
function timbre(K, { F, Fr, D, S, O }) { const nb = K.nb, o = K.o, E = K.encre, a = 108, b = 156, p = 24; let d = `M${-a} ${-b}`; const nx = 2 * a / p, ny = 2 * b / p, dent = (dx, dy) => `l${dx * 6} ${dy * 6}a6 6 0 0 0 ${dx * 12} ${dy * 12}l${dx * 6} ${dy * 6}`;
  d += suite(nx, () => dent(1, 0)).join('') + suite(ny, () => dent(0, 1)).join('') + suite(nx, () => dent(-1, 0)).join('') + suite(ny, () => dent(0, -1)).join('') + 'Z';
  let s = F(d, '#fffaf0', '#ffffff', 3.4) + K.dans('tim', `<rect x="-88" y="-136" width="176" height="272"/>`, K.r(-88, -136, 176, 272, nb ? '#fff' : '#a9d3e6', 0, RIEN) + O(oval(48, 34, 46), '#fff0b8') + O(oval(48, 34, 32), '#f0b43a') + F('M-100 66Q-40 20 20 58T120 52V160H-100Z', '#8fb573', '#eeeeee', 3) + F('M-100 108Q0 66 100 100V160H-100Z', '#5f9160', '#ffffff', 3)
    + F('M-54 92V40L-24 14L6 40V92Z', '#fffaf0', '#ffffff', 3) + F('M-62 44L-24 8L14 44L6 50L-24 22L-54 50Z', '#d5452f', '#cccccc', 3) + F('M-34 92V66H-14V92Z', '#3f77b0', '#dddddd', 2.6) + F('M44 98C22 84 26 40 44 24C62 40 66 84 44 98Z', '#3f7350', '#ffffff', 3) + D('M44 100V60', 3, E)) + K.r(-88, -136, 176, 272, 'none', 0, o(3));
  s += K.t(0, -82, K.n, 104, { F: 'stardos-stencil', w: 700 });
  // Le cachet : deux cercles et des vagues, sur le coin.
  return s + K.decor(K.g(-92, 122, `<g opacity="${nb ? .55 : .8}">` + K.ro(0, 0, 50, 'none', o(4)) + K.ro(0, 0, 33, 'none', o(2.6)) + K.p('M-13 -7L0 -18L13 -7V12H-13Z', 'none', o(3)) + K.p(suite(3, i => `M54 ${-20 + i * 20}q14 -12 28 0t28 0t28 0`).join(''), 'none', o(4)) + '</g>', 1, -12)); }
/** Le facteur : un escargot en casquette, sa sacoche en bandoulière, sûr de sa vitesse. (0, 0) : le milieu de la semelle. */
function escargot(K, { F, Fr, D, S, O, oeil }) { const nb = K.nb, o = K.o, P = '#f3cfa0', P2 = '#ffe6c4';
  let s = O(oval(0, 2, 140, 11), '#8a5a28', 'opacity=".4"') + F('M-142 0C-126 -26 -86 -30 -40 -32C10 -30 34 -46 46 -82C54 -122 64 -140 88 -142C122 -142 134 -112 126 -84C120 -56 124 -32 130 -14C132 -4 124 0 114 0Z', P, '#ffffff', 4) + S(D('M-128 -7Q-60 -14 20 -10T116 -9', 4, '#dba768'));
  // La coquille, enroulée.
  s += F(oval(-34, -98, 84, 80), '#d5452f', '#dddddd', 4.4) + K.p('M46 -84C40 -30 -44 -22 -80 -62C-112 -104 -74 -160 -26 -154C18 -148 26 -96 -8 -80C-36 -68 -62 -96 -44 -116C-32 -128 -14 -118 -18 -104', 'none', o(5)) + S(K.p('M-100 -128C-90 -156 -64 -170 -40 -172', 'none', o(6, '', '#f0937f')));
  // Les cornes et les yeux.
  s += D('M78 -138L62 -178M106 -138L122 -178', 13, K.encre) + D('M78 -138L62 -178M106 -138L122 -178', 6.4, P, '#ffffff') + oeil(60, -184, 17, .8, .1) + oeil(124, -184, 17, .8, .1);
  // La casquette, entre les deux.
  s += F('M60 -132C54 -162 74 -170 94 -168C116 -168 130 -156 124 -132Z', '#2f4a72', '#ffffff', 3.8) + F('M58 -132Q92 -142 128 -132Q150 -126 152 -118Q120 -126 60 -122Z', '#1f2b45', '#bbbbbb', 3.4) + Fr(93, -150, 8, '#f0b43a', '#ffffff', 2.8);
  s += D('M88 -84Q104 -72 122 -86', 4.4, K.encre) + S(K.ov(82, -96, 9, 6, '#e8806a', `${RIEN} opacity=".6"`)) + D('M50 -104Q82 -60 122 -58', 7, '#8a4f2a', '#777');
  // La sacoche et une lettre qui dépasse.
  return s + K.g(84, -36, F('M-20 -22L6 -34L20 -10L-8 2Z', '#ffffff', '#ffffff', 3) + F(doux([[-34, -14], [34, -14], [32, 28], [-32, 28]], 8), '#a8683c', '#eeeeee', 3.6) + F('M-36 -16H36V-4Q0 18 -36 -4Z', '#c98147', '#ffffff', 3.4) + Fr(0, 6, 4.4, '#f0b43a', '#ffffff', 2.6), 1, -4); }

// LA FRACTION CACHÉE — au vestiaire du théâtre, chaque ticket porte deux fractions égales, mais un des quatre nombres s'est effacé. Le nombre trouvé est le numéro du cintre ; on écrit la lettre du costume.
// Les pièges, tous pendus au portant : ajouter au lieu de multiplier (de 4 à 12 on ajoute 8, donc 3 deviendrait 11) ; s'arrêter au multiplicateur (12 : 4 = 3) ; chercher en bas ce qui manque en haut.
// Unicité : verifier() essaie les douze cintres DESSINÉS et exige une seule égalité juste. Aucune combinaison de ces erreurs ne donne un mot (essayées au dictionnaire).
import { crayon, exige, frac, pareil, pastille, RIEN, seul, suite, titre } from '../outils-6-08.mjs';
const CINTRES = [[3, 'R'], [4, 'L'], [5, 'A'], [6, 'T'], [7, 'U'], [8, 'C'], [9, 'D'], [10, 'N'], [11, 'I'], [12, 'E'], [15, 'O'], [17, 'P']];
// Un ticket : [a, b, c, d], a sur b égale c sur d ; null, le nombre effacé.
const TICKETS = [[3, 4, null, 12], [2, 3, 8, null], [2, 5, null, 20], [1, 3, 5, null], [10, 15, 2, null]];
const plein = (t, n) => { const [a, b, c, d] = t.map(v => v ?? n); return [[a, b], [c, d]]; };
const cintre = (t) => { exige(t.filter(v => v === null).length === 1, 'un seul nombre effacé'); return seul(CINTRES, ([n]) => pareil(...plein(t, n)), 'le cintre'); };
export default { nom: 'La fraction cachée', reponse: 'DECOR', dur: 2, maths: ['compléter une égalité de fractions'], mecanisme: 'le nombre effacé est un numéro', monde: 'le vestiaire d’un théâtre tenu par des fantômes, deux portants de costumes', source: '6e, chapitre 8',
  police: 'josefin-sans', polices: ['griffy', 'rubik'], C: { encre: '#26103a', nuit: '#4a2566', nuit2: '#5f3480', drap: '#f4effc', drap2: '#d5c8ea', rose: '#f58aa8', turq: '#4cc0b4', or: '#f5bd49', creme: '#fff8ea', corr: '#d3124f' },
  NB: { nuit: '#ffffff', nuit2: '#ffffff', drap: '#ffffff', drap2: '#dddddd', rose: '#e0e0e0', turq: '#f0f0f0', or: '#ffffff', creme: '#ffffff' },
  consigne: 'Un nombre s’est effacé sur chaque ticket. Trouve-le : c’est le numéro du cintre. Écris la lettre du costume.', pouce: 'Par combien a-t-on multiplié le nombre du bas ? Et celui du haut, alors ?',
  verifier: () => { const R = TICKETS.map(cintre); exige(new Set(R).size === 5, 'deux tickets pour un cintre'); return R.map(c => c[1]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'griffy', P = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = P, n1 = K.n1, clair = nb ? '#111' : '#fff8ea';
    // ── Le mur du vestiaire, un papier peint de velours. ──
    let s = K.fond(nb ? '#fff' : c('nuit')) + C(K.r(-30, -30, 1110, 1640, K.motif('pp', 92, 92, '<path d="M46 14C58 30 58 40 46 52C34 40 34 30 46 14ZM0 60C12 76 12 86 0 98C-12 86 -12 76 0 60ZM92 60C104 76 104 86 92 98C80 86 80 76 92 60ZM0 -32C12 -16 12 -6 0 6C-12 -6 -12 -16 0 -32ZM92 -32C104 -16 104 -6 92 6C80 -6 80 -16 92 -32Z" fill="#54296f"/>'), 0, RIEN));
    s += titre(K, 68, 116, 'La fraction', 108, { F: G, a: 'start', f: c('creme'), bord: E, be: 14, ombre: '#f58aa8', dx: 0, dy: 9 }) + titre(K, 68, 214, 'cachée', 108, { F: G, a: 'start', f: c('creme'), bord: E, be: 14, ombre: '#f58aa8', dx: 0, dy: 9 });
    s += K.consigne(68, 262, 556, 206, { z: 42, w: 600, lh: 1.14, v: 'center', f: clair });
    // ── Le gardien du vestiaire, derrière son comptoir. ──
    s += K.g(842, 462, gardien(K, P), .98);
    // ── Les deux portants. ──
    s += suite(2, r => { const y = 516 + r * 262; return T(`M30 ${y}H1020`, 9, c('or'), '#ffffff') + CINTRES.slice(r * 6, r * 6 + 6).map(([n, l], i) => { const x = 146 + i * 151.5, bon = TICKETS.findIndex(t => cintre(t)[0] === n); return K.g(x, y, K.p('M0 26V40M0 40C-10 44 -48 56 -58 66M0 40C10 44 48 56 58 66', 'none', K.o(7, '', nb ? '#111' : '#e9d9ff')) + K.g(0, 7, costume(K, P, i, r), .89) + pastille(K, 0, 143, l, 36, { F: 'rubik', w: 800, z: 50, fond: '#ffffff' }) + Fr(0, 0, 33, c('creme')) + K.t(0, 1, n, 42, { F: 'rubik', w: 700 }) + (bon < 0 ? '' : K.corr(K.ro(0, 143, 44, 'none', K.o(8, '', nb ? '#555' : K.ROUGE)) + K.ro(0, 0, 38, 'none', K.o(8, '', nb ? '#555' : K.ROUGE)))), 1); }).join(''); }).join('');
    // ── La scène du bas : cinq fantômes et leurs tickets, au-dessus de leurs cases. ──
    s += A('M-40 1236H1090V1640H-40Z', '#2f1347', '#ffffff') + C(K.p('M-40 1236H1090', 'none', K.o(6, '', '#f5bd49')));
    s += TICKETS.map((t, i) => { const x = 155 + i * 185, [a, b, cc, d] = t, R = plein(t, cintre(t)[0])[1]; let g = client(K, P, i);
      g += K.p('M-88 1150H88V1168A8 8 0 0 0 88 1184V1286H-88V1184A8 8 0 0 0 -88 1168Z', '#ffffff', K.o(4)) + C(K.p('M-76 1160H76M-76 1276H76', 'none', K.o(3, 'stroke-dasharray="2 9"', '#f58aa8')));
      const trou = (y) => K.p(`M13 ${y - 24}Q41 ${y - 32} 69 ${y - 24}Q75 ${y} 68 ${y + 24}Q41 ${y + 31} 14 ${y + 24}Q8 ${y} 13 ${y - 24}Z`, nb ? '#fff' : '#fbe3ea', K.o(3, 'stroke-dasharray="7 7"')), T1 = 1219;
      g += frac(K, a > 9 ? -54 : -51, T1, a, b, a > 9 ? 40 : 43, { F: 'rubik', w: 600 }) + K.t(-9, T1, '=', 40, { F: 'rubik', w: 600 }) + K.p(`M13 ${T1}H69`, 'none', K.o(3.6)) + (cc === null ? trou(T1 - 30) : K.t(41, T1 - 26, cc, 43, { F: 'rubik', w: 600 })) + (d === null ? trou(T1 + 30) : K.t(41, T1 + 27, d, 43, { F: 'rubik', w: 600 })) + K.corr(K.t(41, cc === null ? T1 - 29 : T1 + 31, cc === null ? R[0] : R[1], 42, { F: 'rubik', w: 700, f: K.ROUGE }));
      return K.g(x, 24, g); }).join('');
    s += Fr(690, 100, 46, c('or')) + K.t(690, 102, K.n, 46, { F: 'rubik', w: 700 }) + K.points(611, 180, { pas: 35, signe: (x, y, p) => K.p(`M${x - 13} ${y + 15}V${y - 3}Q${x - 12} ${y - 17} ${x} ${y - 17}T${x + 13} ${y - 3}V${y + 15}L${x + 6} ${y + 9}L${x} ${y + 15}L${x - 6} ${y + 9}Z`, p ? (nb ? '#111' : c('rose')) : nb ? '#fff' : c('drap'), K.o(3)) });
    s += K.cases(1346, { cote: 120,  jeu: 65, z: 94, F: 'rubik', dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 14, K.o(7, '', nb ? '#111' : c('or'))) });
    return s + C(K.grain(.06, '#1b0a2b')) + K.pied({ z: 20, w: 600, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['De 4 à 12, on a multiplié par 3 ; en haut aussi, donc 3 × 3 = 9. Au cintre 9 pend le D.', 'De 2 à 8, on multiplie par 4, donc 3 × 4 = 12, lettre E. De 5 à 20, par 4 aussi, donc 2 × 4 = 8, lettre C. De 1 à 5, par 5, donc 3 × 5 = 15, lettre O.', 'Au dernier ticket, on divise par 5 (10 : 5 = 2), donc 15 : 5 = 3, lettre R.', 'Ces fantômes-là ne hantent pas le théâtre, ils font partie du DÉCOR.'] };
/** Un costume sur son cintre ; la barre en y = 0, les épaules en y = 66. i : la coupe ; r : la rangée, qui change la couleur. */
function costume(K, P, i, r) { const nb = K.nb, c = K.c, { F, Fr, T, D, O, C } = P, q = (n) => c(['rose', 'turq', 'or', 'creme'][n % 4]), g = (n) => ['#e4e4e4', '#ffffff', '#cfcfcf', '#ffffff'][n % 4];
  const n = i + r * 3, f = q(n), h = q(n + 1), gf = g(n), gh = g(n + 1), o = nb ? '#d8d8d8' : '#c9b4e6';
  return [
    // La cape au grand col.
    () => F('M-26 60C-58 74 -66 180 -70 226Q-35 240 0 226Q35 240 70 226C66 180 58 74 26 60Z', f, gf) + F('M-26 62C-46 40 -38 34 -34 22C-20 34 -8 50 0 74C8 50 20 34 34 22C38 34 46 40 26 62L0 86Z', h, gh) + D('M-40 110C-48 160 -50 190 -50 226M40 110C48 160 50 190 50 226', 3) + Fr(0, 86, 7, c('or')),
    // La robe à volants.
    () => F('M-30 58L-52 78L-38 98L-26 92L-24 118C-52 150 -66 190 -70 226Q-52 238 -35 226Q-17 240 0 226Q17 240 35 226Q52 238 70 226C66 190 52 150 24 118L26 92L38 98L52 78L30 58Q0 82 -30 58Z', f, gf) + F('M-24 118H24V108H-24Z', h, gh, 3) + D('M-58 194Q-40 208 -20 196T20 196T58 194', 3),
    // L'habit à boutons et basques.
    () => F('M-26 58C-52 64 -60 74 -64 100L-68 178L-44 180L-40 118L-42 214L-10 206L0 176L10 206L42 214L40 118L44 180L68 178L64 100C60 74 52 64 26 58L0 92Z', f, gf) + F('M-26 58L0 92L26 58L36 68L10 112H-10L-36 68Z', h, gh, 3.4) + D('M0 112V176', 3) + [-1, 1].map(k => K.p(`M${k * 56 - 10} 160h20`, 'none', K.o(3))).join(''),
    // Le tutu.
    () => D('M-20 62V88M20 62V88', 6) + F('M-32 88Q0 78 32 88L24 136H-24Z', f, gf) + F('M-24 134C-56 140 -80 160 -72 176C-60 172 -58 190 -44 182C-34 198 -22 184 -12 192Q0 204 12 192C22 184 34 198 44 182C58 190 60 172 72 176C80 160 56 140 24 134Z', h, gh) + D('M-36 150L-50 172M36 150L50 172', 3),
    // La marinière et son pantalon.
    () => F('M-26 58C-50 64 -58 72 -62 88L-58 118L-36 116L-36 168H36V116L58 118L62 88C58 72 50 64 26 58Q0 74 -26 58Z', nb ? '#fff' : c('creme')) + D('M-34 98H34M-36 116H36M-36 134H36M-36 152H36M-58 96L-42 92M58 96L42 92', 7, f === c('creme') ? c('turq') : f, '#aaaaaa') + F('M-36 168H36L44 230H8L0 194L-8 230H-44Z', h, gh),
    // Le grand manteau, son col de fourrure.
    () => F('M-26 60C-54 68 -62 80 -64 110L-66 172L-44 172L-42 126L-48 230H48L42 126L44 172L66 172L64 110C62 80 54 68 26 60Z', f, gf) + F('M-34 62Q-42 74 -30 82Q-28 98 -14 94Q0 108 14 94Q28 98 30 82Q42 74 34 62Q18 66 0 80Q-18 66 -34 62Z', h, gh, 3.4) + D('M0 104V230M-46 206H-18M18 206H46', 3)][i]() + (nb ? '' : ''); }
/** Le gardien : un grand fantôme à nœud papillon, qui tient une clé. Le comptoir en y = 0. */
function gardien(K, P) { const nb = K.nb, c = K.c, { F, Fr, Fv, Fq, T, D, O } = P, d = c('drap'), E = K.encre; let s = F('M-128 -6C-126 -120 -130 -230 -104 -300C-80 -372 80 -372 104 -300C130 -230 126 -120 128 -6Z', d) + O('M70 -334C116 -300 122 -190 122 -6H84C92 -120 96 -260 70 -334Z', c('drap2')) + D('M-84 -6C-88 -50 -84 -84 -78 -110M-30 -6C-34 -40 -30 -66 -26 -86M36 -6C34 -36 38 -60 42 -82', 3.4, '#a893c9', '#999999');
  s += Fv(-36, -252, 19, 27, E, '#111111', 2) + Fv(36, -252, 19, 27, E, '#111111', 2) + K.ro(-30, -262, 7, '#fff', RIEN) + K.ro(42, -262, 7, '#fff', RIEN) + D('M-60 -296Q-40 -308 -22 -298M60 -300Q42 -314 24 -304', 6) + D('M-22 -204Q0 -184 26 -206', 5.5) + O('M-72 -216a15 10 0 1 0 30 0a15 10 0 1 0 -30 0ZM44 -216a15 10 0 1 0 30 0a15 10 0 1 0 -30 0Z', '#f58aa8', 'opacity=".7"');
  // Le calot de velours, le nœud papillon.
  s += F('M-66 -344C-60 -392 34 -402 58 -350Q0 -322 -66 -344Z', c('rose'), '#d8d8d8') + F('M-68 -346Q-4 -322 60 -352L62 -336Q-4 -306 -66 -330Z', c('or')) + F('M0 -158L-54 -184V-130ZM0 -158L54 -184V-130Z', c('turq'), '#cccccc') + Fr(0, -157, 12, c('turq'), '#cccccc');
  // Les manches du drap ; la clé et son numéro.
  s += F('M-122 -150C-176 -150 -196 -120 -186 -92C-176 -72 -150 -84 -116 -100Z', d) + F('M122 -150C164 -170 188 -206 168 -224C146 -232 130 -204 108 -184Z', d);
  s += K.p('M-176 -112a24 24 0 1 1 2 0M-175 -110V-42M-175 -62h20M-175 -46h26', 'none', K.o(13)) + K.p('M-176 -112a24 24 0 1 1 2 0M-175 -110V-42M-175 -62h20M-175 -46h26', 'none', K.o(6, '', c('or')));
  return s + F('M-184 0H190V-34H-184Z', nb ? '#fff' : '#8a4b2f').replace('d="M-184 0H190V-34H-184Z', 'd="M-200 8H260V-20H-190Z') ; }
/** Un client : le drap, l'œil inquiet, l'accessoire. Le ticket couvrira le bas ; le sommet du crâne en y = 1040 environ. */
function client(K, P, i) { const nb = K.nb, c = K.c, { F, Fr, Fv, T, D, O } = P, d = i % 2 ? c('drap') : nb ? '#ffffff' : '#e7dcf7', E = K.encre, y = 1120; let s = F(`M-78 1216C-80 1150 -76 1104 -56 1078C-36 1052 36 1052 56 1078C76 1104 80 1150 78 1216Z`, d);
  const ox = [6, -6, 0, 4, -4][i]; s += Fv(-22 + ox, y - 12, 9, 13, E, '#111111', 2) + Fv(22 + ox, y - 12, 9, 13, E, '#111111', 2) + K.ro(-19 + ox, y - 17, 3.4, '#fff', RIEN) + K.ro(25 + ox, y - 17, 3.4, '#fff', RIEN) + [() => Fv(ox, y + 12, 7, 9, E, '#111111', 2), () => D(`M${ox - 12} ${y + 14}q6 -8 12 0t12 0`, 4), () => D(`M${ox - 12} ${y + 8}Q${ox} ${y + 20} ${ox + 12} ${y + 8}`, 4), () => D(`M${ox - 10} ${y + 14}Q${ox} ${y + 4} ${ox + 10} ${y + 14}`, 4), () => Fv(ox, y + 12, 9, 6, E, '#111111', 2)][i]();
  return s + [() => F('M-50 1082C-64 1040 -30 1026 0 1030C34 1026 66 1040 50 1082Q0 1062 -50 1082Z', c('turq'), '#cccccc') + F('M-74 1088Q0 1058 74 1088Q0 1074 -74 1088Z', c('turq'), '#cccccc') + T('M30 1040C54 1010 84 1022 78 1044', 9, c('creme'), '#ffffff', 3), () => F('M-34 1066L-42 1026L-16 1044L0 1018L16 1044L42 1026L34 1066Q0 1054 -34 1066Z', c('or')), () => Fr(22, y - 12, 19, 'none', 'none', 4).replace(/fill="[^"]*"/, 'fill="none"') + D(`M40 ${y - 6}Q54 ${y + 10} 50 ${y + 26}`, 3) + F('M-30 1064L-26 1016H26L30 1064Z', E, '#444444') + F('M-50 1064Q0 1050 50 1064Q0 1078 -50 1064Z', E, '#444444') + D('M-28 1050Q0 1042 28 1050', 7, c('rose'), '#ffffff'), () => F('M-6 1062C-50 1040 -60 1076 -34 1080C-20 1082 -10 1074 0 1068C10 1074 20 1082 34 1080C60 1076 50 1040 6 1062Z', c('rose'), '#cccccc') + Fr(0, 1066, 9, c('rose'), '#cccccc'), () => F('M-40 1072C-60 1050 -40 1030 -22 1036C-14 1016 18 1016 24 1034C44 1028 60 1050 42 1072Q0 1052 -40 1072Z', nb ? '#ffffff' : '#fff8ea') + D('M-22 1036q-2 12 8 14M24 1034q0 12 -12 14', 3)][i](); }

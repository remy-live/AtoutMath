// LE BON FILTRE — dix animaux à adopter dans un tableau, deux conditions à la fois : moins de 5 kg ET plus de 2 ans. On barre ceux qui ne vont pas ; les lettres qui restent, de haut en bas, font le mot.
// Les pièges : 5 kg tout rond n'est pas « moins de 5 kg », 2 ans tout rond n'est pas « plus de 2 ans », 10 mois n'est pas 10 ans ; et la colonne des poils ne sert à rien, comme souvent dans un vrai tableau.
// Unicité : verifier() passe les dix lignes DESSINÉES au crible des deux conditions, en grammes et en mois. Oublier une condition, ou garder un cas limite, n'écrit aucun mot (essayé au dictionnaire).
import { RIEN, crayon, deux, doux, exige, oeil, rect, suite, titre } from '../outils-6-19.mjs';
// Le nom, le genre, le poids en grammes, l'âge en mois, les poils, la lettre ; puis les couleurs du pelage.
const LIGNES = [['Biscotte', 'lapin', 2000, 12, 'courts', 'L', '#e9c79b', '#fff6e6'], ['Moka', 'chat', 4500, 72, 'longs', 'M', '#a56a43', '#fff6e6'], ['Croûton', 'chien', 5000, 48, 'courts', 'S', '#f2d3a0', '#a56a43'], ['Nouille', 'chat', 3800, 36, 'courts', 'A', '#f59a45', '#fff6e6'], ['Boulon', 'chien', 9000, 84, 'longs', 'E', '#b9bfd0', '#ffffff'],
  ['Caramel', 'chat', 3000, 24, 'longs', 'C', '#f6c667', '#fff6e6'], ['Pantoufle', 'lapin', 1900, 60, 'longs', 'T', '#cfd3e4', '#ffffff'], ['Mistigri', 'chat', 4900, 144, 'courts', 'O', '#9aa3b8', '#ffffff'], ['Pixel', 'chien', 1200, 10, 'courts', 'I', '#ffffff', '#f59a45'], ['Praline', 'chat', 4000, 96, 'longs', 'U', '#ffffff', '#f59a45']];
const garde = (l) => l[2] < 5000 && l[3] > 24, kg = (g) => String(g / 1000).replace('.', ',') + '\u00a0kg', age = (m) => m < 12 ? m + '\u00a0mois' : m === 12 ? '1\u00a0an' : m / 12 + '\u00a0ans' + (m === 24 ? ' pile' : ''), H = 72, YL = (i) => 562 + i * H;
export default { nom: 'Le bon filtre', reponse: 'MATOU', dur: 1, maths: ['filtrer les lignes d’un tableau selon deux critères'], mecanisme: 'barrer les lignes qui ne vont pas', monde: 'un refuge joyeux au mur lilas, des chats, des cartons et une demande d’adoption', source: '6e, chapitre 19',
  police: 'nunito', polices: ['lilita-one', 'rubik'], C: { encre: '#35204f', lilas: '#c9b3ee', lilas2: '#a98bdc', kraft: '#dcab6c', kraft2: '#c08d4e', orange: '#f59a45', creme: '#fff8ea', turq: '#1f9d93', rose: '#f7a6b8', corr: '#d3125c' },
  NB: { lilas: '#ffffff', lilas2: '#ffffff', kraft: '#ffffff', kraft2: '#dedede', orange: '#d9d9d9', creme: '#ffffff', turq: '#ffffff', rose: '#dddddd' },
  consigne: 'Qui pèse moins de 5 kg ET a plus de 2 ans ? Barre tous les autres. Écris les lettres qui restent, de haut en bas.', pouce: 'Croûton pèse 5 kg tout rond : est-ce moins de 5 kg ?',
  verifier: () => { exige(LIGNES.some(l => l[2] === 5000 && l[3] > 24) && LIGNES.some(l => l[3] === 24 && l[2] < 5000), 'il manque un cas limite'); return LIGNES.filter(garde).map(l => l[5]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'lilita-one', P = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = P;
    // ── Le mur lilas à pattes de chat, le plancher. ──
    let s = K.fond(nb ? '#fff' : c('lilas')) + C(K.r(-30, -30, 1110, 1400, K.motif('pat', 150, 150, '<g fill="#bda2e8"><ellipse cx="40" cy="48" rx="15" ry="12"/><circle cx="22" cy="32" r="6"/><circle cx="34" cy="24" r="6.500"/><circle cx="48" cy="25" r="6.500"/><circle cx="59" cy="34" r="6"/><ellipse cx="115" cy="123" rx="15" ry="12"/><circle cx="97" cy="107" r="6"/><circle cx="109" cy="99" r="6.500"/><circle cx="123" cy="100" r="6.500"/><circle cx="134" cy="109" r="6"/></g>'), 0, RIEN));
    s += A('M-40 1290H1090V1640H-40Z', c('turq'), '#ffffff') + D('M-40 1290H1090', 5) + C(suite(7, i => D(`M${-10 + i * 180} 1294L${-60 + i * 200} 1640`, 4, '#167d75')).join(''));
    s += titre(K, 66, 110, 'Le bon filtre', 104, { F: G, a: 'start', f: '#fff8ea', ombre: '#35204f', dx: 5, dy: 8, bord: '#35204f', be: 12 });
    s += K.consigne(66, 178, 560, 262, { z: 43, w: 700, lh: 1.18, v: 'center' });
    // ── Le carton de la livraison : trois têtes en sortent. ──
    s += K.g(812, 446, carton(K, P));
    // ── Le tableau, sur une grande plaque de carton scotchée. ──
    s += C(K.p(rect(78, 474, 918, 806, 12), '#7b5bb8', 'stroke="none" opacity=".55"')) + F(rect(66, 460, 918, 806, 12), c('kraft'));
    const X = [150, 420, 587, 752, 916], haut = 474, bas = YL(9) + H / 2, d = rect(80, haut, 890, bas - haut, 8);
    s += K.dans('tab', `<path d="${d}"/>`, K.p(d, '#ffffff', RIEN) + suite(10, i => i % 2 ? '' : K.r(80, YL(i) - H / 2, 890, H, nb ? '#f1f1f1' : '#fff1d8', 0, RIEN)).join('') + K.r(80, haut, 890, YL(0) - H / 2 - haut, nb ? '#ffffff' : '#ead9fb', 0, RIEN));
    s += K.p(`M80 ${YL(0) - H / 2}H970M349 ${haut}V${bas}M491 ${haut}V${bas}M683 ${haut}V${bas}M821 ${haut}V${bas}`, 'none', K.o(3)) + K.p(d, 'none', K.o(4)) + [['nom', 214], ['masse', X[1]], ['âge', X[2]], ['poils', X[3]], ['lettre', 895]].map(([t, x]) => K.t(x, 499, t, 36, { w: 800 })).join('');
    s += LIGNES.map((l, i) => { const y = YL(i); return K.g(118, y + (l[1] === 'lapin' ? 13 : 2), tete(K, P, l[1], l[6], l[7]), { lapin: .4, chat: .46, chien: .42 }[l[1]]) + K.t(166, y + 1, l[0], 39, { a: 'start', w: 700, ls: -.5 }) + K.t(X[1], y + 1, kg(l[2]), 39, { w: 700 }) + K.t(X[2], y + 1, age(l[3]), 38, { w: 700, ls: -.4 }) + K.t(X[3], y + 1, l[4], 36, { w: 600 }) + K.t(894, y + 1, l[5], 50, { F: 'rubik', w: 700 }) + K.corr(garde(l) ? K.ro(894, y, 33, 'none', K.o(6, '', nb ? '#555' : K.ROUGE)) : K.p(`M96 ${y + 12}L944 ${y - 12}`, 'none', K.o(6, '', nb ? '#555' : K.ROUGE))); }).join('');
    // Deux bouts de ruban adhésif.
    s += [[98, 466, -38], [954, 466, 38]].map(([x, y, a]) => K.g(x, y, K.r(-46, -13, 92, 26, nb ? '#ffffff' : '#fff6cf', 3, K.o(3)), 1, a)).join('');
    // ── En bas : les cases, sur leurs coussins, et un chaton dans son carton préféré. ──
    s += K.cases(1356, { x: 372, cote: 110, jeu: 16, z: 84, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 20, K.o(5)) });
    s += K.g(850, 1488, chaton(K, P));
    return s + K.pied({ z: 20, w: 700, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['Il faut les DEUX à la fois. Biscotte, Caramel et Pixel sont légers, mais ils n’ont pas plus de 2 ans : 1 an, 2 ans pile, 10 mois. On les barre.', 'Croûton pèse 5 kg tout rond, Boulon 9 kg : pas « moins de 5 kg », on les barre.', 'Restent Moka M, Nouille A, Pantoufle T, Mistigri O, Praline U. Et la colonne des poils ? Elle ne servait à rien. Dans le petit carton dort un vieux MATOU.'] };
/** Une tête de face, 130 de large, centrée. genre : chat, chien ou lapin ; f : le pelage ; g : la tache, le museau. */
function tete(K, P, genre, f, g, o = {}) { const nb = K.nb, { F, Fr, Fv, D } = P, e = o.e || 7, E = K.encre, B = nb ? '#ffffff' : f, H2 = nb ? (g === '#ffffff' || g === '#fff6e6' ? '#ffffff' : '#c4c4c4') : g, rose = nb ? '#bbbbbb' : '#f08aa0'; let s = '';
  if (genre === 'lapin') s += deux(K, F('M10 -34C2 -84 14 -118 30 -116C48 -112 48 -68 40 -30Z', B, '#ffffff', e) + D('M26 -96V-52', e * 1.3, rose, '#bbbbbb'));
  if (genre === 'chat') s += deux(K, F('M14 -48L50 -78Q58 -80 58 -70V-18Z', B, '#ffffff', e) + F('M32 -50L48 -62V-34Z', rose, '#dddddd', e * .5));
  const d = genre === 'chien' ? 'M0 -58C44 -58 58 -30 56 4C54 40 28 56 0 56S-54 40 -56 4C-58 -30 -44 -58 0 -58Z' : 'M0 -54C46 -54 64 -26 62 4C60 38 34 54 0 54S-60 38 -62 4C-64 -26 -46 -54 0 -54Z';
  s += F(d, B, '#ffffff', e);
  if (genre === 'chat') s += H2 === '#ffffff' || g === '#fff6e6' ? K.p('M-7 -52V-34M9 -52V-34M-22 -49V-38M24 -49V-38', 'none', K.o(e * .75, '', nb ? '#777' : K.mele(f, '#35204f', .45))) : K.p('M0 -51C44 -51 60 -26 59 2C40 6 18 -12 12 -51Z', H2, RIEN);
  if (genre === 'chien') s += K.p('M8 -55C44 -52 56 -28 53 -2C34 8 8 -4 8 -26Z', H2, RIEN) + deux(K, F('M34 -50C66 -66 84 -34 80 4C76 26 58 22 54 2C52 -18 48 -32 34 -50Z', nb ? '#c4c4c4' : K.mele(f, '#35204f', .3), '#c4c4c4', e));
  s += K.ov(0, 26, 27, 21, nb ? '#ffffff' : '#fffaf0', RIEN) + (o.dort ? deux(K, D('M14 -4Q26 8 38 -4', e)) : [-1, 1].map(k => K.ro(k * 25, -3, 9, E, RIEN) + K.ro(k * 25 + 3, -6, 3.2, '#fff', RIEN)).join(''));
  s += F('M-9 12Q0 8 9 12Q8 22 0 25Q-8 22 -9 12Z', genre === 'chien' ? E : rose, genre === 'chien' ? '#111111' : '#bbbbbb', e * .6) + D('M0 26V31Q-8 42 -18 35M0 31Q8 42 18 35', e * .8) + (genre === 'lapin' ? K.p('M-6 36H6V46H-6Z', '#ffffff', K.o(e * .5)) : '');
  return s + (genre === 'chat' ? D('M-42 20L-72 14M-42 28L-70 32M42 20L72 14M42 28L70 32', e * .55) : ''); }
/** Le carton d'où sortent un chat, un lapin et un chiot ; le bas en (0, 0), 330 de large. */
function carton(K, P) { const nb = K.nb, c = K.c, { F, Fr, Fv, Fq, T, D, C } = P, k2 = c('kraft2');
  let s = F('M-150 -160L-186 -214L-60 -226L-40 -172Z', k2) + F('M150 -160L186 -214L60 -226L40 -172Z', k2);
  s += K.g(0, -286, tete(K, P, 'lapin', '#ffffff', '#ffffff', { e: 4 }), 1.02) + F('M-46 -236Q0 -222 46 -236L56 -150H-56Z', '#ffffff');
  s += K.g(-92, -216, tete(K, P, 'chat', '#f59a45', '#fff6e6', { e: 4 }), 1.06, -8) + K.g(96, -212, tete(K, P, 'chien', '#e9b77d', '#a56a43', { e: 4 }), 1.02, 7);
  s += F('M-156 -168H156L146 0H-146Z', c('kraft')) + F('M-156 -168L-198 -126L-176 -112L-152 -132Z', k2) + F('M156 -168L198 -126L176 -112L152 -132Z', k2) + C(K.r(-22, -166, 44, 164, '#eac48e', 0, RIEN)) + (nb ? D('M-22 -166V0M22 -166V0', 2.4) : '');
  // Les pattes sur le bord, une étiquette, trois petites pattes pour la difficulté.
  s += [[-116, '#f59a45'], [-68, '#f59a45'], [72, '#e9b77d'], [120, '#e9b77d']].map(([x, f]) => F(`M${x - 17} -178C${x - 20} -150 ${x - 12} -140 ${x} -140S${x + 20} -150 ${x + 17} -178Q${x} -190 ${x - 17} -178Z`, f, '#ffffff') + D(`M${x - 5} -142v-10M${x + 6} -142v-10`, 3)).join('');
  s += Fq(-122, -104, 116, 74, '#ffffff', 8) + K.t(-64, -65, K.n, 54, { F: 'lilita-one' });
  return s + suite(3, i => K.g(38 + i * 42, -66, patte(K, i < K.dur, nb ? '#111' : '#d3125c'), .82)).join(''); }
/** Une empreinte de patte : pleine, ou seulement son contour. */
const patte = (K, plein, f) => [[0, 9, 15, 12], [-17, -7, 6, 8], [-6, -17, 6, 8], [7, -17, 6, 8], [18, -7, 6, 8]].map(([x, y, a, b]) => K.ov(x, y, a, b, plein ? f : '#ffffff', K.o(3.4))).join('');
/** Un chaton couché dans un carton bien trop petit pour lui ; le bas en (0, 0). */
function chaton(K, P) { const nb = K.nb, c = K.c, { F, D, T, C } = P, f = '#f6c667';
  return C(K.ov(0, 0, 128, 12, '#167d75', RIEN)) + T('M92 -58C140 -62 142 -110 116 -122C104 -126 98 -112 108 -106', 17, f) + F('M-104 -56C-112 -120 -56 -142 0 -142S112 -120 104 -56Z', f) + D('M30 -138q8 16 2 28M56 -130q8 16 2 28M80 -114q6 14 0 24', 6, '#d99a35', '#999999') + K.g(-54, -98, tete(K, P, 'chat', f, '#fff6e6', { e: 5, dort: true }), .82, -6) + F('M-112 -62H112L102 0H-102Z', c('kraft')) + F('M-112 -62L-138 -40L-122 -28L-108 -42ZM112 -62L138 -40L122 -28L108 -42Z', c('kraft2')) + F('M-4 -74C-6 -50 2 -42 12 -42S32 -50 30 -74Z', f) + D('M8 -44v-9M18 -44v-9', 3); }

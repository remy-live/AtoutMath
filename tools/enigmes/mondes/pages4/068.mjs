// LES DEVINETTES DU SPHINX — six devinettes d'une ligne ; on n'écrit que la première lettre de chaque réponse, et les cases, empilées, font le mot de haut en bas.
// Le piège : répondre trop vite. Le nombre de lettres est montré (la case, puis une boule de buis par lettre qui suit) : « étoile » ne chauffe pas la Terre, et le premier nombre après zéro n'a que deux lettres.
// L'unicité : chaque devinette n'a qu'une réponse de ce nombre de lettres ; verifier() compte les boules dessinées et lit les initiales.
import { alea, boules, pinceau, suite } from '../outils-4F.mjs';
// [la devinette, la réponse, le nombre de boules après la case]
const DEV = [['Je brille et je chauffe la Terre.', 'SOLEIL', 5], ['Lente, je porte ma carapace.', 'TORTUE', 5], ['J’ai huit pattes et je tisse ma toile.', 'ARAIGNEE', 7], ['Rouge, je finis en ketchup.', 'TOMATE', 5], ['Je suis le nombre juste après zéro.', 'UN', 1], ['Ma trompe me sert de douche.', 'ELEPHANT', 7]];
const Y0 = 494, PAS = 164, CO = 112, CX = 84;
export default { nom: 'Les devinettes du sphinx', reponse: 'STATUE', dur: 2, maths: ['lire et déduire', 'première lettre d’un mot'], mecanisme: 'les initiales de six devinettes', monde: 'un jardin public tout en buis taillé, gardé par un sphinx de feuilles', source: 'classe 68',
  police: 'stix-two-text', polices: ['cinzel-decorative'], C: { encre: '#17331f', ciel: '#e9f3c8', pelouse: '#a9d36b', pelouse2: '#98c65a', buis: '#2f7a42', buis2: '#1f5a31', buis3: '#57a457', pierre: '#f4ecd6', pierre2: '#d8caa4', gravier: '#ead9ab', corr: '#c23a1c' }, NB: { ciel: '#ffffff', pelouse: '#ffffff', buis: '#dadada', pierre: '#ffffff', gravier: '#ffffff' },
  consigne: 'Écris seulement la première lettre de chaque réponse, de haut en bas.', pouce: 'Compte la case et les boules : la première réponse a six lettres. On la voit le jour.',
  verifier: () => DEV.map(([, r, n]) => { if (r.length !== n + 1) throw new Error(r); return r[0]; }).join(''),
  feuille(K) { const nb = K.nb, E = K.encre, { F, R, V, Q, S, SR, SV, T, L } = pinceau(K), G = 'cinzel-decorative';
    // ── Un matin de printemps au jardin public : ciel de tilleul, haies au loin, pelouse tondue en rayures. ──
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#cfe8c4'], [.16, '#eff5cd'], [.3, '#fdf6d2']]));
    s += S('M-40 312V216Q40 170 90 190T220 176T360 190T520 170T690 190T850 172T1090 190V312Z', '#a8cf8f') + suite(7, i => S(`M${40 + i * 165} 306V120Q${40 + i * 165} 84 ${56 + i * 165} 84T${72 + i * 165} 120V306Z`, '#8dbd7c', undefined, 'opacity=".7"')).join('');
    s += nb ? K.p('M-40 304H1090', 'none', K.o(4)) : K.r(-40, 304, 1130, 1340, '#f5e8c0', 0, '') + K.r(-40, 304, 1130, 1340, K.trame('gr', '#cdb77c', { pas: 23, r: 1.8, a: 27 }), 0, 'opacity=".8"') + K.p('M-40 304H1090V520Q525 440 -40 520Z', '#a9d36b', '') + suite(12, i => K.p(`M${-40 + i * 95} 520L${20 + i * 85} 304H${62 + i * 85}L${8 + i * 95} 520Z`, '#98c65a', 'opacity=".6"')).join('') + K.p('M-40 520Q525 440 1090 520V530Q525 452 -40 530Z', '#d8c48a', '') + K.p('M-40 700Q30 900 18 1100T34 1640H-40ZM1090 640Q1016 900 1036 1120T1010 1640H1090Z', '#a9d36b', '');
    // Le titre, à gauche ; le numéro sur un médaillon ; la difficulté en petits cônes de buis.
    s += K.t(68, 160, 'Les devinettes', 58, { F: G, w: 900, a: 'start', f: nb ? '#111' : '#1f5a31', halo: nb ? '#fff' : '#fbf8dc', he: 14 }) + K.t(68, 244, 'du sphinx', 78, { F: G, w: 900, a: 'start', f: nb ? '#111' : '#1f5a31', halo: nb ? '#fff' : '#fbf8dc', he: 14 });
    s += K.g(116, 78, F('M-48 -38H48V22L0 46L-48 22Z', 'pierre', '#fff', 5) + K.t(0, -2, K.n, 52, { w: 700 })) + K.points(212, 72, { pas: 46, signe: (x, y, p) => F(`M${x} ${y - 28}L${x + 17} ${y + 12}H${x - 17}Z`, p ? 'buis' : '#ffffff', p ? '#111' : '#fff', 3.4) + F(`M${x - 10} ${y + 15}H${x + 10}L${x + 7} ${y + 28}H${x - 7}Z`, '#c8793e', '#fff', 3) });
    s += K.g(794 - 806 * 1.2, 312 - 258 * 1.2, sphinx(K), 1.2);
    // Le socle : la consigne y est gravée.
    s += (nb ? '' : K.r(56, 326, 950, 158, '#17331f', 4, 'opacity=".3"')) + Q(66, 322, 918, 142, 'pierre', 3, '#fff', 5) + Q(50, 308, 950, 16, 'pierre2', 3, '#e2e2e2', 4.4) + Q(50, 460, 950, 16, 'pierre2', 3, '#e2e2e2', 4.4) + K.consigne(86, 326, 610, 134, { z: 42, lh: 1.02, w: 600, v: 'center' }) + K.p('M716 342V446', 'none', K.o(3.4, 'stroke-dasharray="3 10"')) + K.t(842, 354, 'CHAT', 40, { w: 700, ls: 7 }) + K.r(740, 380, 62, 62, '#fff', 4, K.o(4)) + K.t(771, 412, 'C', 46, { w: 700, f: nb ? '#111' : '#c23a1c' }) + suite(3, k => boule(K, 828 + k * 48, 411)).join('');
    return s + haies(K); },
  etapes: ['Soleil, tortue, araignée, tomate, un, éléphant : on garde seulement la première lettre de chacun.', 'On lit de haut en bas : S, T, A, T, U, E. Le sphinx est démasqué : c’est une statue, et en plus elle perd ses feuilles.'] };
/** Du buis : la forme, ses feuilles en petites virgules, son contour qui tremble. nom : unique. */
const buis = (K, nom, d, f = '#2f7a42') => { const nb = K.nb; return K.avec(K.fx.rugueux(7, .07), K.p(d, nb ? '#ffffff' : f, K.o(5)) + K.p(d, K.motif('fe', 26, 22, `<path d="M3 8q5 -6 9 -1M15 18q5 -6 9 -1M14 5q4 5 8 2M2 19q4 4 8 1" fill="none" stroke="${nb ? '#9a9a9a' : '#5fae5c'}" stroke-width="${nb ? 2 : 2.6}" stroke-linecap="round"/>`), 'stroke="none"')); };
/** Le sphinx : couché sur son socle, il regarde vers nous, un moineau sur la tête. */
function sphinx(K) { const nb = K.nb, E = K.encre, { F, R, V, Q, S, SR, SV, T, L } = pinceau(K); let s = SV(800, 256, 210, 10, '#17331f', undefined, 'opacity=".3"');
  // La queue, la croupe, le dos, les pattes ; puis la coiffe rayée et le visage de pierre.
  s += K.avec(K.fx.rugueux(5, .07), K.r(860, 100, 180, 160, 'none', 0, 'stroke="none"') + T('M956 214Q994 208 986 162Q982 138 964 146', 15, 'buis', '#fff'));
  s += buis(K, 'c', 'M700 258C700 190 740 150 800 142C860 136 900 160 930 164C970 168 990 210 984 258Z') + buis(K, 'q', 'M876 258C868 206 900 184 934 192C972 200 984 230 976 258Z', '#2a6f3c') + buis(K, 'p', 'M590 258C578 240 590 222 612 222H740Q768 224 766 258Z') + L('M604 238V254M620 238V254M636 240V254', 4);
  s += buis(K, 'n', 'M676 226C662 200 664 150 680 104C690 62 720 46 752 46C784 46 814 62 824 104C840 150 842 200 828 226L800 232Q792 190 752 190Q712 190 704 232Z') + K.p('M676 196L704 190M678 168L700 160M682 140L700 134M828 196L800 190M826 168L804 160M822 140L804 134', 'none', K.o(6, '', nb ? '#111' : '#f0d77a'));
  s += F('M702 118C702 82 726 74 752 74C778 74 802 82 802 118C802 164 780 192 752 192C724 192 702 164 702 118Z', 'pierre', '#fff') + F('M700 104Q752 74 804 104L800 86Q752 54 704 86Z', '#f0d77a', '#eee', 3.4);
  s += L('M718 122Q730 112 742 122M762 122Q774 112 786 122', 4) + K.ov(730, 130, 9, 6.5, '#fff', K.o(3)) + K.ov(774, 130, 9, 6.5, '#fff', K.o(3)) + K.ro(728, 131, 4, E, '') + K.ro(772, 131, 4, E, '') + L('M752 126L746 150H757', 3.4) + L('M734 166Q752 178 774 160', 4) + F('M744 192H760L757 220Q752 226 747 220Z', '#f0d77a', '#eee', 3.4) + L('M746 202H758M747 211H757', 2.6);
  // Le moineau.
  s += K.g(786, 40, F('M-22 4C-20 -16 2 -22 14 -14C22 -8 20 8 8 12C-4 16 -16 14 -22 4Z', '#b8763e', '#ddd', 3.4) + F('M-20 2L-40 -4L-36 8Z', '#7d4a22', '#bbb', 3) + F('M20 -8L32 -4L20 0Z', '#f0b13a', '#fff', 2.6) + SR(12, -8, 2.6, 'encre', '#111') + L('M0 13V22M6 13V22', 3));
  return s; }
/** Six haies : la case de pierre, l'écriteau, les boules de buis ; un arbre taillé au bout de chacune. */
function haies(K) { const nb = K.nb, E = K.encre, { F, R, V, Q, S, SR, SV, T, L } = pinceau(K); let s = '';
  const TOP = [() => 'M0 -128L40 -14H-40Z', () => boules([[0, -108, 20], [0, -72, 27], [0, -30, 34]]), () => 'M0 -20C-60 -66 -40 -122 -6 -98Q-2 -94 0 -86Q2 -94 6 -98C40 -122 60 -66 0 -20Z', () => 'M-36 -14V-70H36V-14ZM-26 -92a26 24 0 1 1 52 0a26 24 0 1 1 -52 0Z', () => 'M-10 -14V-58C-54 -54 -50 -116 0 -118C50 -116 54 -54 10 -58V-14Z', () => 'M0 -130L26 -92H14L36 -54H20L42 -14H-42L-20 -54H-36L-14 -92H-26Z'];
  s += DEV.map(([t, r, n], i) => { const y = Y0 + i * PAS; let g = (nb ? '' : K.r(60, y + 12, 814, 146, '#17331f', 26, 'opacity=".28"')) + buis(K, 'h' + i, `M80 ${y}H838Q866 ${y} 866 ${y + 26}V${y + 120}Q866 ${y + 146} 838 ${y + 146}H80Q54 ${y + 146} 54 ${y + 120}V${y + 26}Q54 ${y} 80 ${y}Z`);
    g += Q(216, y + 17, 634, CO, 'pierre', 8, '#fff', 4) + K.t(236, y + 48, t, 39, { a: 'start', w: 600 });
    // Une boule par lettre qui suit la première.
    g += suite(n, k => { const x = 256 + k * 52; return boule(K, x, y + 98) + K.corr(K.t(x, y + 99, r[k + 1], 30, { w: 700, f: '#fff', halo: K.ROUGE, he: 9 }).replace('<text', '<text class="decor"')); }).join('');
    g += K.g(930, y + 126, buis(K, 't' + i, TOP[i](), '#3a8a4b') + L('M0 -16V2', 9, '#7a4a26', '#111') + F('M-30 0H30L23 26H-23Z', '#c8793e', '#fff', 4) + Q(-34, -5, 68, 11, '#d98c50', 3, '#fff', 3.6));
    return g; }).join('');
  s += `<g class="cases">${DEV.map(([, r], i) => { const y = Y0 + i * PAS + 17; return Q(CX - 5, y + 2, CO + 10, CO + 4, 'pierre2', 8, '#bbb', 4) + K.r(CX, y, CO, CO, '#fff', 6, K.o(4)) + K.corr(K.t(CX + CO / 2, y + CO / 2 + 2, r[0], 84, { w: 700, f: K.ROUGE })); }).join('')}</g>`;
  s += suite(5, i => { const y = Y0 + i * PAS + 154; return F(`M${CX + CO / 2 - 13} ${y - 5}H${CX + CO / 2 + 13}L${CX + CO / 2} ${y + 11}Z`, '#ffffff', '#111', 3); }).join('');
  return s + S('M-40 1498H1090V1640H-40Z', '#e2cd96') + K.pied({ z: 20, w: 600 }); }
/** Une boule de buis : une lettre qu'on n'écrit pas. */
function boule(K, x, y) { const nb = K.nb; return K.avec(K.fx.rugueux(4, .09), K.ro(x, y, 20, nb ? '#c9c9c9' : '#3f8f4d', K.o(3.8))) + (nb ? '' : K.p(`M${x - 9} ${y - 5}q5 -7 10 -1M${x - 2} ${y + 6}q6 -5 10 -1`, 'none', K.o(2.4, '', '#7fc873'))); }

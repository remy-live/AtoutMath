// L'ALLER-RETOUR — sept lignes de cases ; chaque ligne porte un mot de gauche à droite et un autre de droite à gauche. Les sept mots ont un nombre impair de lettres : la lettre du milieu, sur le fil du yo-yo, sert dans les deux sens.
// Le piège : s'arrêter au premier mot qui va avec une définition (COOL, DÉLICE…) sans le lire à l'envers. L'unicité : pour chaque définition, une liste large de ce qu'un enfant peut répondre ; verifier() ne garde que les couples
// de la bonne longueur dont l'un est l'autre à l'envers, et en veut un seul par ligne. (Couples tirés du dictionnaire par /tmp/claude-0/mondes-B/p15.mjs.)
const L = [
  [7, 'faire une natte', 'redonne du gâteau', 'TRESSER NATTER COIFFER NOUER PEIGNER ENLACER', 'RESSERT PARTAGE SERT REDONNE REPASSE DISTRIBUE'],
  [5, 'génial !', 'il n’a plus faim du tout', 'SUPER CHOUETTE COOL TOP EXTRA BRAVO PARFAIT', 'REPUS RASSASIE GAVE PLEIN CALE BOURRE'],
  [3, 'il fait fuir les vampires', 'attacha', 'AIL PIEU SOLEIL JOUR CROIX', 'LIA NOUA FIXA COLLA LIGOTA FICELA'],
  [5, 'fruits des ronces', 'remède contre le venin', 'MURES BAIES MURE', 'SERUM VACCIN ANTIDOTE'],
  [5, 'un morceau du voyage', 'étonne beaucoup', 'ETAPE TRAJET ROUTE ARRET ESCALE HALTE', 'EPATE SURPREND STUPEFIE BLUFFE SCIE'],
  [5, 'on s’y assoit à vélo', 'ils, au féminin', 'SELLE SIEGE', 'ELLES'],
  [3, 'au milieu de la figure', 'très, très calme', 'NEZ BOUCHE', 'ZEN COOL TRANQUILLE SEREIN']];
const envers = (w) => [...w].reverse().join('');
const couples = ([n, , , a, b]) => { const S = a.split(' ').filter(w => w.length === n && b.split(' ').includes(envers(w))); if (S.length !== 1) throw new Error(S.length + ' couples de ' + n + ' lettres'); return S[0]; };
export default { nom: 'L’aller-retour', reponse: 'SPIRALE', dur: 2, maths: ['symétrie', 'croisement d’indices'], mecanisme: 'un mot à l’endroit, un autre à l’envers', monde: 'les années soixante : rayures orange et brunes, yo-yo géant', source: 'idée 15',
  police: 'righteous', polices: ['shrikhand'], C: { encre: '#43200f', creme: '#f9ecd2', orange: '#ec6c20', moutarde: '#f3b02f', rouille: '#b43d17', brun: '#5b2c15', blanc: '#fffaf0', corr: '#08766c' }, NB: { creme: '#ffffff', orange: '#e0e0e0', moutarde: '#ffffff', rouille: '#bdbdbd', brun: '#555555', blanc: '#ffffff' },
  consigne: 'Chaque ligne cache deux mots : un à l’aller, un autre au retour ! Écris en capitales, sans accents, puis lis les perles enfilées sur le fil.', pouce: 'Un mot trouvé ? Lis-le à l’envers : va-t-il avec l’autre phrase ?',
  marque: (K, i) => K.ro(0, 0, 18, K.c('brun'), K.o(2.6, '', K.c('blanc'))) + K.t(0, 1, i + 1, 24, { f: '#ffffff' }),
  verifier: () => L.map(l => { const w = couples(l); return w[(w.length - 1) / 2]; }).join(''),
  feuille(K) { const E = K.encre, O = K.c('orange'), M = K.c('moutarde'), R = K.c('rouille'), B = K.c('brun'), BL = K.c('blanc'), G = 'righteous', cx = 508, bandes = [B, R, O, M], e = 21;
    let s = K.fond(K.c('creme')) + K.grain(.1, '#9a5a20', { fin: .6 });
    // Le ruban fait l'aller-retour lui aussi : il part à droite sous le titre, tourne, et revient à gauche.
    const ruban = K.suite(4, i => { const y = 262 + i * e, r = 190 - i * e, b = 1308 + (3 - i) * e; return `<path d="M-40 ${y}H844A${r} ${r} 0 0 1 ${844 + r} ${y + r}V${b - r}A${r} ${r} 0 0 1 844 ${b}H-40" fill="none" stroke="${bandes[i]}" stroke-width="${e + .6}"/>`; }).join('');
    s += ruban + K.suite(3, i => K.p(`M${120 + i * 34} 268L${148 + i * 34} 293L${120 + i * 34} 319`, 'none', K.o(7, '', BL))).join('') + K.t(525, 160, 'L’aller-retour', 119, { F: 'shrikhand', f: K.nb ? '#111' : R }) + K.t(66, 72, 'Énigme ' + K.n, 31, { a: 'start' });
    s += K.points(800, 72, { pas: 44, signe: (x, y, p) => K.ro(x, y, 17, p ? (K.nb ? '#111' : O) : 'none', K.o(3)) + K.ro(x, y, 9, p ? M : 'none', K.o(2)) + K.ro(x, y, 2.5, E, '') });
    s += K.consigne(66, 368, 520, 190, { z: 29, lh: 1.26 });
    // L'exemple : STOP à l'aller, POTS au retour.
    const caseL = (x, y, c, t, rond) => (rond ? K.ro(x, y, c / 2 + 5, O, K.o(3.4)) + K.ro(x, y, c / 2 - 4, BL, K.o(2.4)) : K.r(x - c / 2, y - c / 2, c, c, BL, 15, K.o(3.4))) + (t || ''), fl = (x, y, g) => K.p(`M${x} ${y - 13}L${x + g * 22} ${y}L${x} ${y + 13}Z`, g > 0 ? O : B, K.o(2.4));
    s += [...'STOP'].map((c, i) => caseL(662 + i * 58, 452, 52, K.t(662 + i * 58, 453, c, 38))).join('') + K.t(632, 398, 'arrête-toi !', 25, { a: 'start' }) + fl(790, 398, 1) + K.t(900, 506, 'pour la confiture', 25, { a: 'end' }) + fl(674, 506, -1);
    // Le fil, d'un bout à l'autre ; puis le yo-yo.
    const y0 = 610, dy = 86, c = 64, p = 69;
    s += K.p(`M${cx} ${y0 - 46}V1200`, 'none', K.o(5, '', K.nb ? '#111' : B)) + K.ro(cx, y0 - 56, 11, 'none', K.o(4.5, '', K.nb ? '#111' : B));
    s += K.avec(K.fx.ombre(6, 9, 6, .3, '#401800'), K.ro(cx, 1339, 157, B, K.o(4))) + [[141, M], [121, O], [101, R], [81, M], [61, O], [41, R]].map(([r, f]) => K.ro(cx, 1339, r, f, K.nb ? K.o(2) : '')).join('');
    s += L.map(([n, a, b], i) => { const y = y0 + i * dy, w = couples(L[i]), l = n * p / 2; return K.suite(n, j => { const x = cx + (j - (n - 1) / 2) * p, m = j === (n - 1) / 2; return caseL(x, y, c, K.corr(K.t(x, y + 1, w[j], 42, { f: m ? K.ROUGE : E })), m); }).join('') + fl(cx - l - 27, y, 1) + fl(cx + l + 27, y, -1) + K.txt(66, y - 42, cx - l - 40 - 66, 84, a, { z: 26, lh: 1.1, a: 'right', v: 'center' }) + K.txt(cx + l + 40, y - 42, 948 - (cx + l + 40), 84, b, { z: 26, lh: 1.1, v: 'center' }); }).join('');
    // La réponse passe sur le yo-yo, et repart avec le ruban.
    return s + K.cases(1295, { x: cx, marque: 25, cote: 88, jeu: 14, F: 'righteous', dessin: (x, y, t) => K.ro(x + t / 2, y + t / 2, t / 2 + 4, O, K.o(3.4)) + K.ro(x + t / 2, y + t / 2, t / 2 - 5, BL, K.o(2.4)) }) + K.pied({ z: 21 }); },
  etapes: ['On part de la phrase la plus facile, et on vérifie avec l’autre : NEZ, à l’envers, fait ZEN ; SELLE fait ELLES ; AIL fait LIA.', 'Puis SUPER et REPUS, MÛRES et SÉRUM, ÉTAPE et ÉPATE, TRESSER et RESSERT.', 'La lettre du milieu ne change jamais : c’est celle du fil.'] };

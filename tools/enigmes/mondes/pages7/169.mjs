// LA SÉRIE EFFACÉE — trois stèles, trois séries d'entiers différents, rangées. On remonte de la médiane, de l'étendue et de la moyenne aux nombres effacés.
// Stèle 1 : 6 + 7 = 13, puis il reste 45 − 27 = 18 pour deux cases, et 7 + 11 est la seule façon (6 et 8 sont déjà pris). Stèle 2 : la moyenne tombe de 10 à 8 sans le plus grand, donc 50 − 32 = 18. Stèle 3 : la médiane 8 est au milieu de 7 et de la case suivante, donc 9.
// Les pièges : écrire la médiane dans une case voisine (8 au lieu de 9), prendre l'étendue pour le plus grand (15 ; 14), oublier « différents » (8 et 10 au lieu de 7 et 11). Aucun mélange ne fait un mot.
// Unicité : verifier() essaie TOUTES les séries d'entiers différents jusqu'à 60 et exige une seule réponse par stèle.
import { RIEN, crayon, etendue, exige, mediane, moyenne, note, pastille, seul, signes, suite, titre } from '../outils-7-17.mjs';
// Une case : un nombre gravé, ou '' (effacé, sans lettre), ou '#' (effacé, sa lettre va dans le mot).
const STELES = [{ L: [6, '#', '', '#', '#'], med: 8, et: 7, moy: 9 }, { L: ['', 6, '', '#', '#'], med: 9, et: 15, moy: 10, sans: 8 }, { L: [2, 5, 7, '#', '#', '#'], med: 8, et: 14, moy: 9 }];
const TABLE = [...'RVCSUFHTALPEIODM'].map((l, i) => [i + 5, l]);
const series = ({ L, med, et, moy, sans }) => { const R = [], n = L.length, tot = moy * n, f = (S, s) => { const i = S.length; if (i === n) { if (s === tot && mediane(S) === med * 1000 && etendue(S) === et * 1000 && (sans === undefined || moyenne(S.slice(0, -1)) === sans * 1000)) R.push(S); return; } const bas = i ? S[i - 1] + 1 : 0; if (typeof L[i] === 'number') { if (L[i] >= bas) f([...S, L[i]], s + L[i]); return; } for (let x = bas; x <= 60 && s + x <= tot && (!i || x - S[0] <= et); x++) f([...S, x], s + x); }; f([], 0); return R; };
const TROUVEES = STELES.map((q, i) => { const R = series(q); exige(R.length === 1, `stèle ${i + 1} : ${R.length} séries`); return R[0]; }), CLES = STELES.flatMap((q, i) => q.L.flatMap((v, j) => v === '#' ? [TROUVEES[i][j]] : []));
export default { nom: 'La série effacée', reponse: 'CHALOUPE', dur: 3, maths: ['reconstituer une série à partir de sa médiane, son étendue et sa moyenne'], mecanisme: 'trois indices, une seule série possible', monde: 'une fouille en plein soleil, trois stèles rongées et une taupe archéologue qui ne voit pas grand-chose', source: '4e, chapitre 17',
  police: 'dm-sans', polices: ['caesar-dressing'], C: { encre: '#2c1b17', ciel: '#f7d08a', sable: '#e2a85c', sable2: '#c98a43', terre: '#7a4427', terre2: '#5e321d', pierre: '#ded5c4', pierre2: '#bdb19c', turq: '#1f8f8a', creme: '#fff8ea', taupe: '#6b6480', rose: '#f6a5a0', jaune: '#ffcf4d', corr: '#c4003a' },
  NB: { ciel: '#ffffff', sable: '#ffffff', sable2: '#dddddd', terre: '#ffffff', terre2: '#ffffff', pierre: '#ffffff', pierre2: '#d9d9d9', turq: '#ffffff', creme: '#ffffff', taupe: '#d9d9d9', rose: '#ffffff', jaune: '#ffffff' },
  consigne: 'Chaque stèle porte une série de nombres entiers, tous différents, rangés du plus petit au plus grand. Retrouve les nombres effacés grâce aux indices. Le tableau change ceux des cases 1 à 8 en lettres : écris-les en bas.',
  pouce: 'La moyenne donne le total. Que reste-t-il pour les cases encore vides ?',
  verifier: () => CLES.map(v => seul(TABLE, ([n]) => n === v, 'le nombre ' + v)[1]).join(''),
  marque: (K, i) => pastille(K, 0, 0, i + 1, 21, { f: K.c('jaune'), z: 30, w: 800 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, C } = cr, clair = nb ? '#111111' : '#fff8ea';
    let s = K.fond(c('ciel')) + C(K.ro(650, 60, 190, '#fbe0a8', RIEN) + K.ro(650, 60, 120, '#fdeec9', RIEN) + K.p('M-40 250L120 150L230 214L420 96L600 230L760 170L1090 300V460H-40Z', '#efbe74', RIEN));
    s += titre(K, 66, 104, 'La série effacée', 88, { F: 'caesar-dressing', a: 'start', f: c('turq'), bord: c('creme'), be: 18, ombre: E, dx: 6, dy: 7 });
    s += Fq(66, 160, 660, 232, c('creme'), 8) + K.consigne(84, 160, 628, 232, { z: 32, w: 500, lh: 1.14, v: 'center' });
    // ── La tranchée : trois couches de terre, trois stèles. ──
    s += F('M-40 410Q120 396 300 408T640 404T1090 412V640H-40Z', c('sable')) + F('M-40 612Q200 626 420 612T1090 620V840H-40Z', c('sable2')) + F('M-40 826Q260 812 520 828T1090 818V1640H-40Z', c('terre'));
    s += C(suite(34, i => K.ov(-10 + (i * 157) % 1080, 430 + (i * 83) % 610, 5 + i % 4 * 3, 4 + i % 3 * 2, i % 2 ? '#8f5530' : '#f3cf94', `${RIEN} opacity=".5"`)).join(''));
    let k = 0; s += STELES.map((q, i) => stele(q, i, 422 + i * 206)).join('');
    // ── Le tableau : un éclat de poterie. ──
    const x0 = 66, y0 = 1046, w = 918 / 8, h = 54; s += Fq(x0, y0, 918, 2 * h, c('creme'), 10) + D(`M${x0} ${y0 + h}h918`, 3) + TABLE.map(([n, l], i) => { const x = x0 + w * (i % 8 + .5), y = y0 + h * (Math.floor(i / 8) + .5); return (i % 8 ? D(`M${x - w / 2} ${y - h / 2}v${h}`, 3) : '') + K.t(x - 24, y + 2, n, 34, { w: 500 }) + K.t(x + 27, y + 2, l, 38, { w: 900, f: nb ? '#111' : '#15706c' }) + (CLES.includes(n) ? K.corr(K.r(x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10, 'none', 9, K.o(5.5, '', K.ROUGE))) : ''); }).join('');
    // ── Le brouillon, les cases. ──
    s += Fq(66, 1172, 918, 168, c('creme'), 8) + K.t(84, 1198, 'brouillon', 28, { a: 'start', w: 500, f: nb ? '#666' : '#8a6a52' });
    s += K.cases(1396, { cote: 84, jeu: 14, rx: 8, marque: 25, z: 62, x: 455 });
    s += K.g(918, 1416, F('M-54 -40L46 -46L60 -8L48 40L-44 44L-60 6Z', c('pierre')) + K.t(0, 2, K.n, 46, { w: 900 })) + signes(K, 884, 1482, 34, (p) => F('M-12 8Q-12 -10 0 -10T12 8Z', p ? c('jaune') : c('creme'), p ? '#444444' : '#ffffff', 3));
    s += K.g(858, 418, taupe());
    return s + K.pied({ w: 500, z: 19, f: clair });
    /** Une stèle : la dalle ébréchée, sa frise, ses cases gravées ou effacées, ses indices à droite. */
    function stele(q, i, y) { const n = q.L.length, W1 = 98, x = 92, yc = y + 74, nom = `Stèle ${i + 1}`; let g = '';
      g += F([`M58 ${y + 10}L200 ${y + 2}L480 ${y + 8}L700 ${y}L992 ${y + 6}L986 ${y + 70}L994 ${y + 120}L984 ${y + 190}L820 ${y + 196}L540 ${y + 190}L300 ${y + 197}L64 ${y + 190}L70 ${y + 120}L56 ${y + 60}Z`, `M62 ${y + 4}L330 ${y + 9}L610 ${y + 1}L988 ${y + 8}L992 ${y + 90}L982 ${y + 150}L990 ${y + 194}L700 ${y + 189}L420 ${y + 197}L58 ${y + 191}L66 ${y + 130}L56 ${y + 80}Z`, `M56 ${y + 8}L260 ${y + 1}L560 ${y + 8}L820 ${y + 2}L990 ${y + 9}L984 ${y + 60}L994 ${y + 130}L986 ${y + 192}L620 ${y + 197}L340 ${y + 190}L62 ${y + 196}L68 ${y + 100}Z`][i], c('pierre'));
      g += K.t(92, y + 38, nom, 34, { a: 'start', w: 800, f: nb ? '#111' : '#15706c' }) + suite(9, j => D(`M${240 + j * 46} ${y + 46}v-18h26v12h-14v-4`, 4, c('pierre2'), '#b5b5b5')).join('');
      g += q.L.map((v, j) => { const X = x + j * W1, t = TROUVEES[i][j]; if (typeof v === 'number') return Fq(X, yc, 86, 92, c('pierre2'), 6, '#ffffff', 3.4) + K.t(X + 43, yc + 49, v, 54, { w: 800 });
        const bord = `M${X + 3} ${yc + 4}l20 -5l22 6l20 -5l20 5l-5 22l6 20l-6 24l5 20l-22 -4l-20 6l-22 -5l-18 4l4 -22l-6 -24l5 -22z`; let r = F(bord, '#ffffff'); if (v === '#') { k++; r += pastille(K, X + 17, yc + 14, k, 20, { f: c('jaune'), z: 30, w: 800, e: 3.2 }); } return r + note(K, X + (v === '#' ? 48 : 43), yc + 53, t, 50, { w: 800 }); }).join('');
      const I = [`médiane : ${q.med}`, `étendue : ${q.et}`, `moyenne : ${q.moy}`, ...(q.sans ? ['sans le plus grand,', `la moyenne est ${q.sans}`] : [])], pas = q.sans ? 35 : 44, yi = y + 98 - (I.length - 1) * pas / 2;
      return g + D(`M688 ${y + 22}l-6 40l7 50l-6 64`, 3.4, c('pierre2'), '#aaaaaa') + I.map((t, j) => K.t(704, yi + j * pas, t, q.sans ? 30 : 36, { a: 'start', w: 600 })).join(''); }
    /** La taupe au casque, penchée sur la première stèle, pinceau en patte. (0, 0) : le bord de la stèle sous elle. */
    function taupe() { let g = ''; const p = c('taupe'), r = c('rose');
      // Le corps assis, le gilet à poches, les pieds.
      g += F('M-66 4C-92 -40 -88 -120 -50 -150L50 -150C96 -118 104 -40 78 4Z', p) + F('M-60 -100C-74 -60 -72 -20 -60 2L-22 4L-26 -136ZM56 -108C80 -70 82 -20 72 2L32 4L26 -136Z', c('turq'), '#ffffff') + Fq(-56, -40, 28, 26, c('creme'), 4, '#ffffff', 3) + Fq(38, -40, 28, 26, c('creme'), 4, '#ffffff', 3) + D('M-56 -30h28M38 -30h28', 3) + [-34, 40].map(x => F(`M${x - 24} 6q-4 -20 24 -20t24 20z`, r)).join('');
      // La tête, le petit museau, les lunettes épaisses.
      g += F('M-64 -176C-64 -222 -34 -246 4 -246S70 -222 68 -176C66 -140 34 -124 2 -124S-62 -140 -64 -176Z', p) + F('M-46 -166C-64 -164 -84 -154 -88 -142C-80 -128 -52 -126 -26 -138Q-20 -160 -46 -166Z', nb ? '#ffffff' : '#8b84a0') + Fv(-88, -145, 12, 10, r) + D('M-70 -134q14 8 30 2', 3.4) + D('M-58 -150l-10 -2M-56 -142l-10 4', 2.6);
      g += [[-26, -184], [20, -186]].map(([x, y]) => Fr(x, y, 21, '#ffffff', '#ffffff', 5) + K.ro(x - 4, y + 3, 4.4, E, RIEN) + D(`M${x - 9} ${y - 9}q6 -6 12 -3`, 3, '#9fd4d0', '#999999')).join('') + D('M-5 -186h4M41 -188l24 4', 5);
      // Le casque et sa lampe.
      g += F('M-70 -208C-70 -262 -34 -284 6 -284S76 -262 74 -210Q2 -232 -70 -208Z', c('jaune')) + D('M4 -284v46M-34 -274q-8 16 -8 42M42 -274q8 16 8 40', 3.4) + F('M-84 -206Q0 -238 86 -206L84 -196Q0 -224 -82 -194Z', c('jaune')) + Fr(-14, -250, 17, '#ffffff') + Fr(-14, -250, 8, c('jaune'), '#dddddd', 3);
      // Les larges mains : l'une tient le pinceau, l'autre un éclat de pierre.
      g += D('M-104 -34L-60 -62', 13, E) + D('M-104 -34L-60 -62', 6, '#c98a43', '#ffffff') + F('M-100 -44L-128 -12Q-122 2 -106 2L-90 -30Z', c('creme')) + D('M-116 -8l10 -18', 2.6) + T('M-44 -116Q-74 -104 -64 -74', 22, p) + F('M-82 -72Q-84 -48 -64 -44Q-42 -46 -46 -70Q-64 -84 -82 -72Z', r) + D('M-74 -56l2 10M-62 -56v12M-52 -58l-2 11', 3);
      return g; } },
  etapes: ['Stèle 1 : le milieu est 8, le plus grand 6 + 7 = 13. Total 5 × 9 = 45, il reste 18 pour deux cases. Entre 6 et 8, c’est 7 ; l’autre est 11.', 'Stèle 2 : total 5 × 10 = 50, et 4 × 8 = 32 sans le plus grand, qui est donc 18 ; le plus petit 18 − 15 = 3, le milieu 9, il reste 14. Stèle 3 : 8 est au milieu de 7 et de 9. Le plus grand, 2 + 14 = 16. Total 6 × 9 = 54, il reste 15.', 'Dans l’ordre, 7, 11, 13, 14, 18, 9, 15, 16 donnent CHALOUPE.'] };

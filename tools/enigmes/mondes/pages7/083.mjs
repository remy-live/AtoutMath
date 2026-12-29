// DOUBLE OU TRIPLE ? — six commandes en français, dix verres servis « en barres » : une dose vaut x, un glaçon vaut 1. « 3 de plus que le double » n'est pas « le double de la somme » : l'un a trois glaçons, l'autre six, et cela se VOIT.
// Les pièges : 2x + 3 et 2(x + 3), 3x + 2 et 3(x + 2) sont tous les quatre au comptoir ; 5x est « le double plus le triple » au lieu de « le double du triple » ; x + 5 prend « double » pour « + 2 ». Les fausses suites ont été passées au dictionnaire : aucun mot.
// Unicité : verifier() lit chaque phrase mot à mot, la change en ax + b, additionne les couches de chaque verre, et n'accepte qu'un verre par phrase ; deux verres ne valent jamais la même chose.
import { air, crayon, cerne, exige, lis, mh, pastille, phrase, RIEN, seul, signes, suite, titre } from '../outils-7-09.mjs';
const X = 'x', COMMANDES = ['3 de plus que le double de x', 'Le double de la somme x + 3', '2 de plus que le triple de x', 'Le triple de la somme x + 2', 'Le double du triple de x', 'x plus le double de 3'];
const VERRES = [[[X, X, X, X, X, X], 'N'], [[X, X, X, 3], 'S'], [[X, 3, X, 3], 'Y'], [[X, 2, 3], 'A'], [[X, X, X, 2], 'L'], [[X, X, 2], 'R'], [[X, 2, X, 2, X, 2], 'O'], [[X, 3, 3], 'E'], [[X, X, X, X, X], 'I'], [[X, X, 3], 'P']];
const vaut = ([L]) => [L.filter(q => q === X).length, L.filter(q => q !== X).reduce((a, b) => a + b, 0)];
/** La phrase → [a, b], pour ax + b. Le lecteur avance mot à mot et ne revient jamais : une phrase à deux sens ne passerait pas. */
const traduis = (p) => { let t = p.toLowerCase().replace(/\bdu /g, 'de le '); const mange = (m) => { exige(t.startsWith(m), `« ${p} » : on attend « ${m} » devant « ${t} »`); t = t.slice(m.length); };
  const nom = () => { let q = t.match(/^(\d+) de plus que /); if (q) { mange(q[0]); const [a, b] = nom(); return [a, b + +q[1]]; } q = t.match(/^le (double|triple) de /); if (q) { mange(q[0]); const k = q[1] === 'double' ? 2 : 3; return nom().map(v => v * k); } q = t.match(/^la somme (x \+ \d+)$/); if (q) { mange(q[0]); return lis(q[1]); } if (t.startsWith('x plus ')) { mange('x plus '); const [a, b] = nom(); return [a + 1, b]; } if (t.startsWith('x')) { mange('x'); return [1, 0]; } q = t.match(/^\d+/); exige(q, 'phrase obscure : ' + t); mange(q[0]); return [0, +q[0]]; };
  const r = nom(); exige(!t, `« ${p} » : il reste « ${t} »`); return r; };
const verre = (p) => { const [a, b] = traduis(p); return seul(VERRES, v => vaut(v).join() === [a, b].join(), p); };
export default { nom: 'Double ou triple ?', reponse: 'PYLONE', dur: 1, maths: ['traduire une phrase par une expression littérale'], mecanisme: 'des doses et des glaçons', monde: 'un comptoir de cocktails sans alcool sous les palmes, servi par un flamant très droit', source: '4e, chapitre 9',
  police: 'fredoka', polices: ['lily-script-one'], C: { encre: '#0c2f3a', fond: '#0f7a78', palme: '#0b5f63', palme2: '#19958a', rose: '#ff7ea2', rose2: '#f2557f', creme: '#fff7e3', bois: '#d98d4e', soleil: '#ffcf5a', glace: '#dff6ff', corr: '#c8102e' },
  NB: { fond: '#ffffff', palme: '#eeeeee', palme2: '#ffffff', rose: '#ffffff', rose2: '#dddddd', creme: '#ffffff', bois: '#ffffff', soleil: '#ffffff', glace: '#ffffff' },
  consigne: 'Une dose de jus vaut <i>x</i>, un glaçon vaut 1. Quel verre pour chaque commande ? Écris sa lettre sur le ticket.', pouce: 'Le triple d’une somme : combien de fois sert-on la somme entière, glaçons compris ?',
  verifier: () => { exige(new Set(VERRES.map(v => vaut(v).join())).size === VERRES.length, 'deux verres pareils'); return COMMANDES.map(p => verre(p)[1]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, D, C, T } = crayon(K, 4), clair = nb ? '#111' : c('creme');
    let s = K.fond(c('fond')) + palme(-20, -30, 30, 1.25, c('palme')) + palme(-40, 330, -8, 1, c('palme')) + palme(1070, -20, 150, 1.25, c('palme')) + palme(1080, 420, 196, .9, c('palme'));
    s += Fr(836, 226, 176, c('soleil')) + flamant();
    s += titre(K, 72, 104, 'Double', 90, { F: 'lily-script-one', a: 'start', f: c('soleil'), bord: E, be: 18, ombre: E, dx: 6, dy: 8 }) + titre(K, 72, 178, 'ou triple ?', 82, { F: 'lily-script-one', a: 'start', f: c('rose'), bord: E, be: 18, ombre: E, dx: 6, dy: 8 });
    s += phrase(K, 66, 246, 590, 190, { z: 42, w: 500, lh: 1.12, f: clair });
    // ── Six tickets de commande : la case est dessus. ──
    const tk = (i) => [66 + (i % 2) * 468, 438 + Math.floor(i / 2) * 119];
    s += COMMANDES.map((p, i) => { const [x, y] = tk(i); return F(`M${x} ${y}H${x + 450}V${y + 107}${suite(15, k => `l-15 ${k % 2 ? 7 : -7}l-15 ${k % 2 ? -7 : 7}`).join('')}Z`, c('creme')) + pastille(K, x + 32, y + 53, i + 1, 23, { f: E, t: '#ffffff', z: 36, e: 3, w: 600 }) + air(K.txt(x + 64, y + 2, 276, 100, mh(p).replace(/<i>(?!x<)(.*?)<\/i>/g, '$1'), { z: 37, w: 500, lh: 1.08, v: 'center' })); }).join('');
    s += `<g class="cases">${COMMANDES.map((p, i) => { const [x, y] = tk(i); return Fq(x + 343, y + 1, 101, 101, '#ffffff', 12, '#ffffff', 4.4) + K.corr(K.t(x + 393, y + 53, K.P.reponse[i], 76, { w: 700, f: K.ROUGE })); }).join('')}</g>`;
    // ── Les deux étagères, les dix verres. ──
    const TONS = ['#ff9f43', '#ff7ea2', '#ffd24a', '#a7d948', '#ffb08a'];
    s += [1070, 1428].map(y => A(`M-40 ${y + 60}H1090V${y + 74}H-40Z`, c('bois'))).join('');
    s += VERRES.map((v, i) => { const x = 150 + (i % 5) * 187.5, Y = i < 5 ? 1070 : 1428, t = TONS[(i * 3 + 1) % 5], n = COMMANDES.findIndex(p => verre(p)[1] === v[1]); let y = Y - 7, g = Fq(x - 63, Y - 267, 126, 267, nb ? '#fff' : '#eafcff', 14);
      const [L] = v; L.forEach((q, k) => { const h = q === X ? 42 : 37, bas = k === 0; y -= h; g += q === X ? F(bas ? `M${x - 57} ${y}H${x + 57}V${y + h - 10}Q${x + 57} ${y + h} ${x + 47} ${y + h}H${x - 47}Q${x - 57} ${y + h} ${x - 57} ${y + h - 10}Z` : `M${x - 57} ${y}H${x + 57}V${y + h}H${x - 57}Z`, t, '#f4f4f4', 2.6) + K.t(x, y + h / 2 - 1, 'x', 36, { w: 600, i: true, f: nb ? '#111' : E }) : F(`M${x - 57} ${y}H${x + 57}V${y + h}H${x - 57}Z`, '#ffffff', '#ffffff', 3) + suite(q, j => K.g(x + (j - (q - 1) / 2) * 37, y + h / 2, Fq(-14, -14, 28, 28, nb ? '#fff' : '#9fdcf5', 5, '#ffffff', 3) + D('M-7 3V-7H3', 2.6, '#ffffff', '#999999'), 1, [6, -8, 4][j])).join(''); });
      g += C(K.p(`M${x + 50} ${Y - 236}V${Y - 200}`, 'none', K.o(6, '', '#ffffff')));
      // Une rondelle de citron sur le bord : le même décor pour tous.
      g += Fr(x + 60, Y - 257, 21, c('soleil'), '#ffffff', 3.4) + K.p(suite(3, k => { const a = k * Math.PI / 3 + .3; return `M${K.n1(x + 60 + 15 * Math.cos(a))} ${K.n1(Y - 257 + 15 * Math.sin(a))}L${K.n1(x + 60 - 15 * Math.cos(a))} ${K.n1(Y - 257 - 15 * Math.sin(a))}`; }).join(''), 'none', K.o(2.4));
      return g + Fq(x - 74, Y + 4, 148, 54, c('creme'), 12) + K.t(x, Y + 33, v[1], 48, { w: 700 }) + (n >= 0 ? cerne(K, `M${x - 40} ${Y + 4}H${x + 40}Q${x + 74} ${Y + 4} ${x + 74} ${Y + 31}T${x + 40} ${Y + 58}H${x - 40}Q${x - 74} ${Y + 58} ${x - 74} ${Y + 31}T${x - 40} ${Y + 4}Z`, 6) : ''); }).join('');
    s += signes(K, 456, 96, 50, (p) => F('M-16 -20H16L11 20H-11Z', p ? c('soleil') : nb ? '#fff' : c('palme'), p ? '#111' : '#fff', 3.4) + D('M4 -20L14 -34', 3.4, nb ? '#111' : c('creme'), '#111'));
    s += Fr(944, 92, 42, c('creme')) + K.t(944, 96, K.n, 46, { w: 700 });
    return s + K.pied({ w: 500, z: 21, f: clair });
    function palme(x, y, a, k, f) { return K.g(x, y, nb ? '' : K.p('M0 0Q140 -70 330 0Q150 -10 0 0Z' + suite(9, i => `M${40 + i * 30} ${-26 + Math.abs(i - 4) * 3}L${70 + i * 34} ${60 - i * 2}L${62 + i * 30} ${-28 + Math.abs(i - 4) * 3}ZM${40 + i * 30} ${-26 + Math.abs(i - 4) * 3}L${84 + i * 34} ${-96 + i * 6}L${62 + i * 30} ${-28 + Math.abs(i - 4) * 3}Z`).join(''), f, RIEN), k, a); }
    /** Le flamant : le cou en S, un nœud papillon, un plateau ; on ne voit que le haut, il est derrière son bar. */
    function flamant() { const R = c('rose'), R2 = c('rose2'); let g = '';
      g += F('M706 418C706 340 752 306 822 306C894 306 952 336 976 300C986 350 962 418 962 418Z', R) + D('M900 384q26 8 52 0', 4, R2, '#999999');
      g += T('M772 372C716 330 744 268 792 236C842 202 838 140 794 132', 42, R);
      g += K.p('M770 366C740 344 738 318 746 296', 'none', `stroke="${nb ? '#ffffff' : R}" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"`) + K.ro(792, 372, 44, nb ? '#ffffff' : R, RIEN) + K.ro(764, 386, 24, nb ? '#ffffff' : R, RIEN);
      g += F('M826 130C826 96 798 80 770 84C738 88 722 112 726 138C732 160 760 168 786 160C812 156 826 148 826 130Z', R);
      g += F('M738 100C712 104 694 124 690 152C688 172 700 186 712 180C722 174 716 156 730 150Q742 146 748 142Z', '#fff7e3') + F('M700 130C692 142 688 158 692 172C698 186 710 184 714 176C718 162 712 156 726 151Z', E, '#111111', 3);
      g += Fr(774, 114, 13, '#ffffff', '#ffffff', 3.4) + K.ro(771, 115, 6.5, E, RIEN) + D('M758 100Q774 92 790 102', 5) + F('M800 88C812 66 834 66 842 74C832 78 830 84 836 92C824 92 816 98 814 104Z', R2, '#dddddd', 3.4);
      g += K.g(764, 306, F('M0 0L-34 -20V20ZM0 0L34 -20V20Z', E, '#111111') + Fr(0, 0, 9, c('soleil'), '#ffffff', 3), 1, 38);
      // L'aile tient un plateau avec un verre à ombrelle.
      g += F('M846 388C820 384 816 350 842 338C880 322 902 300 908 266C924 264 938 276 936 298C932 342 890 392 846 388Z', R2, '#dddddd') + Fv(918, 262, 66, 13, c('creme')) + F('M892 206H944L934 252H902Z', nb ? '#fff' : '#ffb347') + D('M926 206L940 170', 5) + F('M906 178Q936 146 970 172Q952 170 940 176Q924 168 906 178Z', c('rose2'), '#dddddd', 3.4);
      return g; } },
  etapes: ['Ticket 1 : deux doses, puis 3 glaçons, c’est 2<i>x</i> + 3 (P). Ticket 2 : on double TOUTE la somme, 2(<i>x</i> + 3) (Y). Ticket 3 : 3<i>x</i> + 2 (L). Ticket 4 : 3(<i>x</i> + 2) (O).', 'Ticket 5 : le double de 3<i>x</i>, c’est 6<i>x</i>, et non 5<i>x</i> (N). Ticket 6 : <i>x</i> + 2 × 3, une seule dose et 6 glaçons (E).', 'Un mot change tout : « le double de la somme » double aussi les glaçons. Le mot est PYLONE.'] };

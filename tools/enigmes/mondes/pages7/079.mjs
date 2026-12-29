// QUATRE SAS — quatre équations emboîtées : la solution a de la première sert dans la deuxième, a et b dans la troisième, a, b et c dans la dernière. On avance du dehors vers le centre ; le code est abcd.
// Les pièges : 3(b − 5) développé en 3b − 5 (b = −3 : pas un chiffre), regrouper 5c et 2c en 7c (c n'est plus entier), perdre le « − » devant 5d. Une faute se voit presque toujours au sas suivant ; la somme des chiffres, 19, tranche.
// Unicité : verifier() résout les équations DESSINÉES l'une après l'autre, avec les valeurs déjà trouvées ; chacune n'a qu'une solution, un chiffre, et leur somme est celle qui est écrite.
import { RIEN, boucle, casesA, crayon, ex, exige, m, semis, signes, solution, suite, titre } from '../outils-7-08.mjs';
const SAS = [['a', '7a − 4 = 4a + 11'], ['b', '3(b − a) = 2b − 8'], ['c', 'a × c + b = 2c + 16'], ['d', 'b − a × d = c − 4d']], SOMME = 19;
const ouvre = () => { const v = {}; for (const [l, e] of SAS) { const s = solution(e, l, v); exige(s[1] === 1 && s[0] >= 0 && s[0] <= 9, `${l} n'est pas un chiffre`); v[l] = s; } const C = SAS.map(([l]) => v[l][0]); exige(C.reduce((a, b) => a + b) === SOMME, 'la somme écrite est fausse'); return C; };
export default { nom: 'Quatre sas', reponse: '5734', dur: 3, maths: ['résoudre des équations ax + b = cx + d', 'remplacer une lettre par sa valeur'], mecanisme: 'chaque solution entre dans le sas suivant', monde: 'le couloir d’une station spatiale, quatre sas emboîtés et un tardigrade devant le dernier biscuit', source: '4e, chapitre 8',
  police: 'poppins', polices: ['syncopate'], C: { encre: '#12142e', nuit: '#171a3d', noir: '#0c0e24', s1: '#ff8d4a', s2: '#f7c04f', s3: '#6fd3c4', s4: '#a99cf5', creme: '#fffaf0', tardi: '#e9b7a6', tardi2: '#d1937f', biscuit: '#e0a458', verre: '#d9f0ff', acier: '#cdd4ef', corr: '#d1003f' },
  NB: { nuit: '#ffffff', noir: '#f4f4f4', s1: '#ffffff', s2: '#ffffff', s3: '#ffffff', s4: '#ffffff', creme: '#ffffff', tardi: '#ffffff', tardi2: '#dddddd', biscuit: '#e6e6e6', verre: '#ffffff', acier: '#ffffff' },
  consigne: 'Traverse la station, du sas <i style="margin-right:.12em">a</i> au sas <i style="margin-right:.08em">d</i>. Résous l’équation, puis, dans les sas suivants, remplace la lettre par le chiffre trouvé. Écris le code sur le clavier.',
  pouce: 'Avant de résoudre, réécris l’équation avec les chiffres que tu connais.',
  verifier: () => ouvre().join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = cr, CL = nb ? '#111' : c('creme'), R = ouvre();
    let s = K.fond(c('nuit')) + C(semis(120, -20, -20, 1090, 420, 26, 12).filter(([x, y]) => y < 36 || y > 345).map(([x, y, q]) => K.ro(x, y, 1.2 + 2.2 * q * q, '#fff6dd', RIEN)).join('') + K.ro(960, 40, 230, K.degrade('neb', [[0, '#6b4fd0', .7], [1, '#6b4fd0', 0]], 'rond'), RIEN));
    s += titre(K, 66, 100, 'QUATRE SAS', 74, { F: 'syncopate', w: 700, a: 'start', f: nb ? '#111' : c('s2') });
    // Un hublot pour le numéro, trois voyants pour la difficulté.
    s += Fr(906, 100, 62, c('acier'), '#ffffff', 5) + suite(8, i => K.ro(906 + 52 * Math.cos(i * .785 + .39), 100 + 52 * Math.sin(i * .785 + .39), 3.6, E, RIEN)).join('') + Fr(906, 100, 42, c('creme'), '#ffffff', 4) + K.t(906, 102, K.n, 50, { w: 700 });
    s += signes(K, 728, 101, 40, (p) => Fr(0, 0, 13, p ? c('s1') : c('noir'), p ? '#444444' : '#ffffff', 4).replace(nb ? '~' : `stroke="${E}"`, `stroke="${CL}"`));
    s += K.consigne(66, 180, 918, 180, { z: 34, w: 500, lh: 1.3, f: CL });
    // ── Les quatre sas, l'un dans l'autre. ──
    const X = 525, H = [366, 496, 622, 744], B = [1160, 1120, 1082, 1046], L = [484, 430, 372, 314], oct = (h, b, l, k) => `M${X - l + k} ${h}H${X + l - k}L${X + l} ${h + k}V${b - k}L${X + l - k} ${b}H${X - l + k}L${X - l} ${b - k}V${h + k}Z`;
    SAS.forEach(([l, e], i) => { const h = H[i], b = B[i], w = L[i], f = c(['s1', 's2', 's3', 's4'][i]), z = [44, 44, 40, 35][i], pan = w * 2 - 72, y = h + 57;
      s += F(oct(h, b, w, 44), f, '#ffffff', 5) + C(K.p(`M${X - w + 46} ${h + 7}H${X + w - 46}`, 'none', K.o(6, 'opacity=".6"', '#ffffff')));
      const h2 = h + 106, b2 = b - 24, w2 = w - 28; s += K.p(oct(h2, b2, w2, 30), nb ? '#f1f1f1' : c('noir'), K.o(5));
      // Les arêtes du couloir filent vers le sas suivant.
      if (i < 3) { const h3 = H[i + 1], b3 = B[i + 1], w3 = L[i + 1]; s += [-1, 1].map(u => D(`M${X + u * (w2 - 30)} ${b2}L${X + u * (w3 - 44)} ${b3}M${X + u * w2} ${b2 - 30}L${X + u * w3} ${b3 - 44}M${X + u * w2} ${h2 + 30}L${X + u * w3} ${h3 + 44}`, 3, nb ? '#777' : '#4a5190', '#777777')).join(''); }
      s += [0, 1, 2, 3].map(k => [-1, 1].map(u => K.ro(X + u * (w - 14), h2 + 64 + k * (b2 - h2 - 128) / 3, 5, E, RIEN)).join('')).join('');
      // Le panneau : la lettre du sas, l'équation, la place du chiffre.
      s += Fq(X - pan / 2, h + 17, pan, 80, c('creme'), 14, '#ffffff', 4) + Fr(X - pan / 2 + 4, y, 33, c('noir'), '#ffffff', 5) + K.t(X - pan / 2 + 4, y - 1, m(l), 46, { w: 700, f: CL }) + ex(K, X - pan / 2 + [120, 100, 62, 50][i], y + 1, e, z, { w: 600, a: 'start' });
      const bx = X + pan / 2 - 80; s += K.li(bx - z * 2.18, h + 17, bx - z * 2.18, h + 97, 4) + K.t(bx - 10, y + 1, m(l + ' ='), z, { w: 600, a: 'end' }) + K.r(bx, y - 32, 68, 64, '#ffffff', 8, K.o(4)) + K.corr(K.t(bx + 34, y + 2, R[i], 50, { w: 700, f: nb ? '#111' : K.ROUGE })); });
    // ── Au fond : le hublot, le biscuit, et celui qui était là avant. ──
    s += C(K.dans('fond', `<path d="${oct(850, 1022, 286, 30)}"/>`, K.r(230, 840, 600, 190, '#232a66', 0, RIEN) + semis(40, 245, 850, 560, 170, 22, 3).map(([x, y, q]) => K.ro(x, y, 1.4 + 1.6 * q, '#fff6dd', RIEN)).join('')));
    s += tardigrade(452, 938) + biscuit(692, 934);
    // ── Le brouillon, le clavier. ──
    s += Fq(66, 1186, 506, 296, '#ffffff', 14, '#ffffff', 4) + K.t(88, 1212, 'brouillon', 28, { w: 500, a: 'start', f: nb ? '#555' : '#6a6f94' });
    s += Fq(592, 1186, 392, 296, c('acier'), 18, '#ffffff', 5) + SAS.map(([l], i) => K.t(653 + i * 90, 1216, m(l), 42, { w: 700 })).join('') + casesA(K, SAS.map((q, i) => [612 + i * 90, 1242]), { cote: 82, rx: 10, z: 60 });
    s += Fq(612, 1346, 352, 116, c('noir'), 10, '#ffffff', 4) + K.txt(622, 1350, 332, 108, `Pour vérifier : la somme des quatre chiffres est ${SOMME}.`, { z: 29, w: 600, a: 'center', v: 'center', lh: 1.2, f: CL });
    return s + K.pied({ w: 500, z: 20, f: CL });
    /** Le dernier biscuit de la station, en apesanteur. */
    function biscuit(x, y) { return K.g(x, y, F('M-44 -8C-46 -34 -20 -48 4 -46C10 -34 22 -34 26 -40C44 -30 50 -8 44 12C36 40 10 50 -12 44C-36 38 -46 14 -44 -8Z', c('biscuit'), '#e6e6e6', 4) + [[-20, -16], [6, -8], [24, 12], [-14, 18], [8, 30], [-30, 6]].map(([a, b]) => K.ro(a, b, 6, nb ? '#444' : '#6b3d1f', RIEN)).join('')) + [[54, -40], [62, -20], [44, -54]].map(([a, b]) => Fr(x + a, y + b, 4.5, c('biscuit'), '#ffffff', 2.6)).join(''); }
    /** Un tardigrade : un demi-millimètre de long, huit pattes, survit au vide spatial, adore les biscuits. */
    function tardigrade(x, y) { const p = c('tardi'), q = c('tardi2'); let g = '';
      g += [[-86, 40, 20], [-40, 50, 8], [8, 50, -6], [52, 42, -16]].map(([a, b, r]) => K.g(x + a, y + b, F('M-17 -20H17V10Q17 24 0 24Q-17 24 -17 10Z', q, '#dddddd', 4) + D('M-9 23l-4 9M0 25v10M9 23l4 9', 4), 1, r)).join('');
      g += F(boucle([[x - 118, y + 4], [x - 100, y - 36], [x - 52, y - 58], [x + 4, y - 60], [x + 56, y - 50], [x + 92, y - 26], [x + 98, y + 8], [x + 76, y + 40], [x + 20, y + 52], [x - 48, y + 52], [x - 98, y + 38]]), p, '#ffffff', 4.5) + D(`M${x - 74} ${y - 50}Q${x - 58} ${y} ${x - 76} ${y + 46}M${x - 26} ${y - 60}Q${x - 10} ${y} ${x - 26} ${y + 53}M${x + 22} ${y - 58}Q${x + 38} ${y - 2} ${x + 22} ${y + 52}`, 4, q, '#999999');
      // La tête sous son casque : deux tout petits yeux, une bouche ronde.
      const X2 = x + 92, Y2 = y - 6; g += Fr(X2, Y2, 46, p, '#ffffff', 4.5) + [-1, 1].map(u => K.ro(X2 + u * 21, Y2 - 14, 8, E, RIEN) + K.ro(X2 + u * 21 + 3, Y2 - 17, 2.8, '#ffffff', RIEN)).join('') + D(`M${X2 - 30} ${Y2 - 30}l16 5M${X2 + 30} ${Y2 - 30}l-16 5`, 4) + Fr(X2, Y2 + 12, 13, q, '#dddddd', 4) + K.ro(X2, Y2 + 12, 5, E, RIEN) + O(`M${X2 - 38} ${Y2 + 6}a9 6 0 1 0 18 0a9 6 0 1 0 -18 0ZM${X2 + 20} ${Y2 + 6}a9 6 0 1 0 18 0a9 6 0 1 0 -18 0Z`, '#d9574e', 'opacity=".45"');
      g += K.ro(X2, Y2, 64, nb ? 'none' : c('verre'), K.o(4.5)).replace('<circle', '<circle fill-opacity=".2"') + C(D(`M${X2 - 48} ${Y2 - 18}A52 52 0 0 1 ${X2 - 14} ${Y2 - 50}`, 7, '#ffffff')) + D(`M${X2 - 50} ${Y2 + 40}Q${X2} ${Y2 + 78} ${X2 + 50} ${Y2 + 40}`, 12) + D(`M${X2 - 50} ${Y2 + 40}Q${X2} ${Y2 + 78} ${X2 + 50} ${Y2 + 40}`, 5, c('s1'), '#ffffff');
      return g; } },
  etapes: ['Sas <i>a</i> : on enlève 4<i>a</i> et on ajoute 4 aux deux membres. 3<i>a</i> = 15, donc <i>a</i> = 5.', 'Sas <i>b</i> : 3(<i>b</i> − 5) = 2<i>b</i> − 8, soit 3<i>b</i> − 15 = 2<i>b</i> − 8, donc <i>b</i> = 7.', 'Sas <i>c</i> : 5<i>c</i> + 7 = 2<i>c</i> + 16, soit 3<i>c</i> = 9, donc <i>c</i> = 3.', 'Sas <i>d</i> : 7 − 5<i>d</i> = 3 − 4<i>d</i>. On ajoute 5<i>d</i> aux deux membres : 7 = 3 + <i>d</i>, donc <i>d</i> = 4.', 'Le code est 5734, et 5 + 7 + 3 + 4 = 19.'] };

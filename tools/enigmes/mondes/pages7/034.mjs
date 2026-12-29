// COMBIEN DE GOURDES ? — cinq bidons, cinq tailles de gourdes. On remplit la rangée de gauche à droite : la dernière gourde pleine porte la lettre. Diviser par une fraction plus petite que 1 fait GRANDIR : 3 litres donnent quatre gourdes de trois quarts.
// Les pièges : multiplier au lieu de diviser (3 × trois quarts fait à peine plus de deux gourdes), ou compter une gourde par litre.
// Unicité : verifier() divise les nombres ÉCRITS et exige un nombre entier de gourdes, entre 1 et 8. Les lettres des gourdes où mènent ces erreurs ont été passées au dictionnaire : aucun autre mot. Les rangées se lisent aussi à voix haute : le seul Q est celui du mot, et rien de grossier ne se forme avec lui.
import { FR, RIEN, crayon, exige, ligne, lu, pastille, signes, suite, sur, titre } from '../outils-7-04.mjs';
const BIDONS = [['3', ['3', '4'], 'VLDOHSFB'], ['2', ['1', '3'], 'MIVDHRBU'], [['9', '2'], ['3', '2'], 'IVQDTHFS'], ['4', ['4', '5'], 'EBDLUPON'], [['6', '5'], ['3', '20'], 'SLIRDAFE']];
const combien = ([v, g]) => { const [a, b] = sur(lu(v), lu(g)); exige(b === 1 && a >= 1 && a <= 8, 'pas un nombre entier de gourdes'); return a; };
export default { nom: 'Combien de gourdes ?', reponse: 'ORQUE', dur: 2, maths: ['diviser par une fraction : combien de fois une part tient-elle dans une quantité ?'], mecanisme: 'remplir des gourdes jusqu’à la dernière', monde: 'le ravitaillement d’un marathon dans les dunes, un suricate en bandeau qui tire la langue', source: '4e, chapitre 4',
  police: 'rubik', polices: ['bangers', 'jost', 'barlow-condensed'], C: { encre: '#3a1f14', ciel: '#17a2a0', ciel2: '#5cc7bd', soleil: '#fff0b8', sable: '#f8cf78', sable2: '#efae4e', sable3: '#de8b35', creme: '#fff8e4', rouge: '#e2452f', poil: '#d9a566', poil2: '#f5dcb0', eau: '#bfe9f2', corr: '#c4134a' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', soleil: '#ffffff', sable: '#ffffff', sable2: '#ffffff', sable3: '#dddddd', creme: '#ffffff', rouge: '#dddddd', poil: '#ffffff', poil2: '#ffffff', eau: '#ffffff' },
  consigne: 'Avec un bidon plein, on remplit des gourdes toutes pareilles, de gauche à droite. Écris la lettre de la dernière gourde remplie.',
  pouce: 'Combien de fois un tiers de litre dans 1 litre ? Et dans 2 litres ?',
  verifier: () => BIDONS.map(B => B[2][combien(B) - 1]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'bangers', { F, Fr, Fv, Fq, C, D, T: Tb } = crayon(K, 4.4), CL = nb ? '#111' : '#ffffff';
    let s = K.fond(nb ? '#fff' : c('ciel'));
    // ── Le ciel, le soleil trop près, les dunes. ──
    s += C(K.ro(560, 330, 330, '#5cc7bd', `${RIEN} opacity=".45"`) + K.ro(560, 330, 230, '#8ad9c4', `${RIEN} opacity=".5"`) + K.p('M-30 372C120 330 250 340 380 380S700 350 830 330T1090 350V1620H-30Z', '#de8b35', RIEN) + K.p('M-30 420C200 370 420 440 640 400S960 390 1090 420V1620H-30Z', '#efae4e', RIEN) + K.p('M-30 470C260 430 560 480 1090 440V1620H-30Z', '#f8cf78', RIEN) + suite(5, i => K.p(`M-30 ${624 + i * 154}C250 ${590 + i * 154} 620 ${662 + i * 154} 1090 ${612 + i * 154}`, 'none', K.o(6, 'opacity=".55"', '#efb355'))).join(''));
    s += titre(K, 66, 108, 'Combien', 128, { F: T, a: 'start', f: c('creme'), bord: E, be: 16, ombre: E, dx: 4, dy: 7 }) + titre(K, 66, 214, 'de gourdes ?', 118, { F: T, a: 'start', f: '#ffd34a', bord: E, be: 16, ombre: E, dx: 4, dy: 7 });
    s += K.g(606, 100, F('M-60 -36L52 -44L62 38L-52 44Z', c('creme'), '#ffffff', 4.4) + K.t(2, 3, K.n, 62, { F: T }), 1, -4);
    s += signes(K, 712, 74, 46, (p) => K.p('M0 -20C8 -8 14 0 14 8A14 14 0 0 1 -14 8C-14 0 -8 -8 0 -20Z', p ? (nb ? '#111' : c('creme')) : 'none', K.o(3.6, '', nb ? '#111' : c('creme'))), true);
    s += K.g(872, 446, suricate(), 1.02);
    s += Fq(56, 270, 682, 198, c('creme'), 18, '#ffffff', 4.6) + K.consigne(78, 272, 646, 194, { F: 'jost', z: 42, w: 600, lh: 1.06, v: 'center' });
    // ── Cinq rangées : le bidon, la gourde modèle, les huit gourdes. ──
    BIDONS.forEach((B, i) => { const y = 566 + i * 154, n = combien(B); s += bidon(140, y, B[0]) + modele(280, y, B[1]);
      s += [...B[2]].map((l, k) => { const x = 398 + k * 78; return (k < n ? K.corr(gourde(x, y, 1, nb ? '#cccccc' : '#59b9d6')) : '') + (k < n && K.sol ? '' : gourde(x, y, 1, c('creme'))) + K.t(x, y + 14, l, 46, { w: 700 }) + (k === n - 1 ? K.corr(K.ro(x, y + 12, 39, 'none', K.o(8, '', K.ROUGE))) : ''); }).join('');
      s += pastille(K, 82, y - 42, i + 1, 26, { f: c('rouge'), t: '#ffffff', z: 38, dy: 2 }); });
    // ── La ligne d'arrivée des lettres. ──
    s += K.cases(1382, { cote: 100, jeu: 56, z: 76, rx: 12, marque: 32 });
    return s + K.pied({ z: 21, w: 500, f: E });
    /** « 3 L », « neuf demis L » : le nombre en colonnes et son unité. */
    function litre(x, y, v, z) { const w = z * (Math.max(...[].concat(v).map(t => t.length)) * .6 + .24), T = w + z * .72; return Array.isArray(v) ? ligne(K, x - T / 2 + w / 2, y, [v], z, { w: 700, k: 1.02 }).svg + K.t(x + T / 2 - z * .28, y + 2, 'L', z, { w: 700 }) : K.t(x, y + 2, v + ' L', z * 1.25, { w: 700 }); }
    /** L'étiquette qui dit la contenance d'une gourde : un carton pointillé, qu'on ne peut pas prendre pour une gourde à remplir. */
    function modele(x, y, v) { return K.r(x - 63, y - 66, 126, 134, nb ? '#ffffff' : c('eau'), 10, K.o(3.6, 'stroke-dasharray="10 8"')) + K.t(x, y - 41, '1 gourde', 36, { F: 'barlow-condensed', w: 700 }) + litre(x, y + 19, v, 36); }
    /** Un bidon de vingt… de quelques litres : bouchon, poignée, étiquette. */
    function bidon(x, y, v) { return C(K.ov(x + 8, y + 62, 74, 12, '#dfa143', `${RIEN} opacity=".7"`)) + Fq(x - 50, y - 70, 34, 18, c('rouge'), 5, '#dddddd') + F(`M${x - 62} ${y - 40}Q${x - 62} ${y - 54} ${x - 48} ${y - 54}H${x + 28}L${x + 64} ${y - 28}V${y + 50}Q${x + 64} ${y + 62} ${x + 52} ${y + 62}H${x - 50}Q${x - 62} ${y + 62} ${x - 62} ${y + 50}Z`, '#5b8fc7', '#ffffff', 5) + D(`M${x + 2} ${y - 54}V${y - 70}Q${x + 2} ${y - 74} ${x + 8} ${y - 74}H${x + 26}Q${x + 50} ${y - 66} ${x + 54} ${y - 36}`, 9) + Fq(x - 51, y - 36, 104, 88, c('creme'), 9, '#ffffff', 3.6) + litre(x, y + 8, v, 36); }
    /** Une gourde ronde, centrée sur (x, y + 12), large de 72 à l'échelle 1. */
    function gourde(x, y, k, f) { return K.g(x, y + 12, F('M-12 -48H12V-34H-12Z', c('rouge'), '#dddddd', 4 / k ** .5) + Fv(0, 0, 36, 37, f, f === c('eau') ? '#ffffff' : f, 4.4 / k ** .5), k); }
    /** Un suricate au bout du rouleau. Les pieds en (0, 0), haut de 400. */
    function suricate() { const P = c('poil'), P2 = c('poil2'), O = nb ? '#cfcfcf' : '#8a5a32'; let g = C(K.ov(6, 0, 120, 16, '#c97f2c', `${RIEN} opacity=".6"`));
      g += Tb('M44 -34C100 -30 118 -8 150 -14', 12, P, '#ffffff') + [-1, 1].map(q => F(`M${q * 26 - 24} -4C${q * 26 - 28} -22 ${q * 26 + 28} -22 ${q * 26 + 24} -4Z`, c('rouge'), '#dddddd')).join('');
      g += F('M-56 -200C-76 -120 -72 -20 -50 -14H50C72 -20 76 -120 56 -200Z', P, '#ffffff', 5) + F('M-52 -66C-44 -62 44 -62 52 -66L58 -22C30 -16 12 -22 0 -40C-12 -22 -30 -16 -58 -22Z', c('ciel'), '#eeeeee');
      // Le dossard : un soleil, ni nombre ni signe de maths.
      g += Fq(-47, -168, 94, 74, '#ffffff', 5, '#ffffff', 4) + K.ro(0, -131, 12, '#ffd34a', K.o(4)) + suite(8, i => { const a = i * Math.PI / 4, [u, v] = [Math.cos(a), Math.sin(a)]; return K.p(`M${Math.round(u * 19)} ${Math.round(-131 + v * 19)}L${Math.round(u * 28)} ${Math.round(-131 + v * 28)}`, 'none', K.o(4.6, '', nb ? '#111' : c('rouge'))); }).join('');
      // Les bras : l'un pend, l'autre secoue la gourde vide.
      g += Tb('M-52 -178C-86 -150 -92 -110 -84 -72', 24, P, '#ffffff', 4.6) + D('M-92 -66v10M-83 -63v10M-74 -66v10', 4) + Tb('M50 -182C96 -190 112 -236 100 -292', 24, P, '#ffffff', 4.6);
      g += F('M-58 -292C-60 -338 -36 -356 0 -356S60 -338 58 -292C52 -244 30 -196 0 -196S-52 -244 -58 -292Z', P, '#ffffff', 5) + [-1, 1].map(q => F(`M${q * 50} -318C${q * 74} -334 ${q * 78} -300 ${q * 56} -290Z`, O)).join('');
      g += F('M-24 -250C-22 -268 22 -268 24 -250C28 -222 16 -203 0 -203S-28 -222 -24 -250Z', P2, '#ffffff', 3.6) + F('M-9 -258Q0 -264 9 -258Q6 -246 0 -246T-9 -258Z', E, '#111111', 2);
      g += [-1, 1].map(q => F(`M${q * 7} -276C${q * 8} -306 ${q * 42} -314 ${q * 50} -292C${q * 48} -262 ${q * 14} -248 ${q * 7} -276Z`, O, '#dddddd', 3) + K.ro(q * 26, -285, 11, '#ffffff', K.o(3)) + K.ro(q * 26 + 3, -290, 5, E, RIEN)).join('');
      g += F('M-56 -326Q0 -346 56 -326L56 -306Q0 -326 -56 -306Z', c('rouge'), '#dddddd') + F('M-14 -232Q0 -226 14 -232Q12 -216 0 -216T-14 -232Z', E, '#111111', 2.4) + F('M-6 -222C-8 -206 -4 -188 4 -188C12 -188 14 -206 8 -222Z', '#ff8f8f', '#ffffff', 3);
      // La gourde retournée, et la toute dernière goutte.
      g += K.g(84, -352, F('M-12 -48H12V-34H-12Z', c('rouge'), '#dddddd') + Fv(0, 0, 36, 37, c('creme'), '#ffffff', 4.6), .92, 158) + D('M92 -306l22 4M90 -296l22 4', 6) + F('M62 -292c5 8 9 12 9 18a9 9 0 0 1 -18 0c0 -6 4 -10 9 -18Z', c('eau'), '#ffffff', 3);
      g += [[-74, -300], [-86, -262]].map(([x, y]) => F(`M${x} ${y}c5 8 8 11 8 16a8 8 0 0 1 -16 0c0 -5 3 -8 8 -16Z`, c('eau'), '#ffffff', 3)).join('');
      return g; } },
  etapes: [`On cherche combien de fois la gourde tient dans le bidon : on divise. 1 : 3 : ${FR(3, 4)} = 3 × ${FR(4, 3)} = 4 (O). 2 : 2 : ${FR(1, 3)} = 2 × 3 = 6 (R). 3 : ${FR(9, 2)} : ${FR(3, 2)} = 3 (Q). 4 : 4 : ${FR(4, 5)} = 4 × ${FR(5, 4)} = 5 (U). 5 : ${FR(6, 5)} : ${FR(3, 20)} = ${FR(6, 5)} × ${FR(20, 3)} = 8 (E).`, 'Quand la gourde contient moins d’un litre, il en faut plus que de litres. Le mot est ORQUE.'],
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#fff' : K.c('rouge'), K.o(3.8)) + K.t(0, 2, i + 1, 38, { w: 700, f: K.nb ? '#111' : '#fff' }) };

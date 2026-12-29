// GLISSÉ, PLIÉ OU TOURNÉ ? — six couples de surfeurs. Le second est l'image du premier par une translation, par une symétrie axiale (un pli) ou par un demi-tour : il y a deux couples de chaque sorte.
// Le piège : une tête en bas n'est pas toujours un demi-tour. Le reflet dans l'eau (pli horizontal) garde le surfeur tourné vers la droite ; le demi-tour le tourne vers la gauche.
// Unicité : verifier() calcule, pour chaque couple, la transformation à partir des deux matrices DESSINÉES. Les 729 suites de lettres du tableau ont été passées au dictionnaire : aucun autre mot, et rien de fâcheux quand on échange symétrie et demi-tour partout.
import { RIEN, cerne, crayon, doux, exige, fleche, ombre, pastille, rect, signes, titre } from '../outils-7-15.mjs';
const I = [1, 1], V = [-1, 1], H = [1, -1], O = [-1, -1]; // comment un surfeur est posé : [sens gauche-droite, sens haut-bas]
// Un couple : deux surfeurs [x, y, pose], autour du milieu de la vague.
const COUPLES = [[[-70, 34, I], [70, -34, I]], [[-73, -22, I], [73, 22, O]], [[0, -71, I], [0, 71, H]], [[-18, -70, I], [18, 70, O]], [[-75, 0, I], [75, 0, V]], [[-34, -67, I], [34, 67, I]]];
const LIGNES = [['translation', 'AULEMT'], ['symétrie axiale', 'BHORAS'], ['demi-tour', 'UVSCEN']];
/** Ce qui transforme le premier en le second : même pose, une translation ; un seul sens inversé (et les milieux alignés avec le pli), une symétrie axiale ; les deux, un demi-tour. */
const quoi = ([[x, y, a], [X, Y, b]]) => { const k = [a[0] * b[0], a[1] * b[1]]; if (k[0] > 0 && k[1] > 0) return 0; if (k[0] < 0 && k[1] < 0) return 2; exige(k[0] < 0 ? y === Y : x === X, 'le pli est droit'); return 1; };
export default { nom: 'Glissé, plié ou tourné ?', reponse: 'AVOCAT', dur: 1, maths: ['reconnaître une translation, une symétrie axiale ou un demi-tour'], mecanisme: 'le mouvement qui relie deux figures', monde: 'un tournoi de surf au soleil couchant, des manchots à écharpe et une tortue qui note', source: '4e, chapitre 15',
  police: 'barlow-condensed', polices: ['shrikhand'], C: { encre: '#1b2350', ciel: '#ffd9a8', ciel2: '#ff9d7e', soleil: '#fff1c4', mer: '#1f8fa8', mer2: '#17718f', vague: '#d5f3f1', trait: '#7fcfd2', sable: '#fff3d6', rose: '#ef476f', jaune: '#ffd23f', plume: '#34509c', ventre: '#ffffff', bec: '#ff8c2e', peau: '#8ccf7e', peau2: '#5fae6b', carap: '#c98348', corr: '#c2113f' }, NB: { ciel: '#ffffff', ciel2: '#ffffff', soleil: '#ffffff', mer: '#ffffff', mer2: '#ffffff', vague: '#ffffff', trait: '#bbbbbb', sable: '#ffffff', rose: '#c9c9c9', jaune: '#ffffff', plume: '#8f8f8f', bec: '#ffffff', peau: '#ffffff', peau2: '#dddddd', carap: '#dddddd' },
  consigne: 'Quel mouvement transforme un surfeur en l’autre ? Pour chaque vague, écris la lettre de la bonne ligne du tableau.', pouce: 'Les deux surfeurs regardent-ils du même côté ? Ont-ils tous les deux la tête en haut ?',
  verifier: () => COUPLES.map((c, i) => LIGNES[quoi(c)][1][i]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, S = 'shrikhand', { F, Fr, Fv, Fq, C, D, T, oeil } = crayon(K, 4.2);
    let s = K.fond(nb ? '#ffffff' : K.degrade('ciel', [[0, c('ciel2')], [.26, c('ciel')]])) + C(K.ro(610, 330, 190, c('soleil'), RIEN));
    // ── La mer : trois houles, l'une devant l'autre. ──
    s += houle(400, 24, 0, '#58bcc4') + houle(432, 24, 60, c('mer')) + houle(1050, 22, 20, c('mer2'));
    const ti = { F: S, a: 'start', f: c('rose'), bord: '#ffffff', be: 15, ombre: E, dx: 5, dy: 6 };
    s += titre(K, 66, 106, 'Glissé, plié', 82, ti) + titre(K, 66, 192, 'ou tourné ?', 82, ti);
    s += signes(K, 592, 104, 54, (p) => K.p('M-24 6C-12 16 14 14 26 -8C10 0 -12 -2 -24 6Z', p ? (nb ? '#111' : c('jaune')) : '#ffffff', K.o(4)));
    s += K.consigne(66, 240, 660, 146, { z: 43, w: 600, lh: 1.1 });
    s += tortue(868, 214);
    // ── Les six vagues. ──
    COUPLES.forEach((q, i) => { const x = 66 + (i % 3) * 311 + 148, y = 588 + Math.floor(i / 3) * 308; s += ombre(K, rect(x - 148, y - 148, 296, 296, 34), 5, 7, .2) + K.dans('v' + i, `<path d="${rect(x - 148, y - 148, 296, 296, 34)}"/>`, K.p(rect(x - 150, y - 150, 300, 300), c('vague'), RIEN) + [-104, -34, 36, 106].map((d, j) => K.p(`M${x - 190 + (j % 2) * 30} ${y + d}` + 'q20 -16 40 0t40 0'.repeat(5), 'none', K.o(3.4, '', c('trait')))).join('')) + K.p(rect(x - 148, y - 148, 296, 296, 34), 'none', K.o(4.6));
      s += q.map(([a, b, [k, l]]) => `<g transform="translate(${x + a} ${y + b}) scale(${k * .93} ${l * .93})">${surfeur()}</g>`).join('');
      s += pastille(K, x - 146 + 20, y - 146 + 18, i + 1, 27, { f: E, t: '#ffffff', z: 42, w: 700, dy: 1 }); 
      // Le corrigé : une flèche pour la translation, le pli en tirets, le centre du demi-tour.
      const R = nb ? '#555' : K.ROUGE, t = quoi(q), [[a, b], [A, B]] = q; s += K.corr(t === 0 ? fleche(K, [x + a, y + b], [x + A, y + B], { f: R, e: 7, cerne: '#ffffff', ce: 8 }) : t === 1 ? [['#ffffff', 13], [R, 6]].map(([f, e]) => K.p(a === A ? `M${x - 128} ${y}H${x + 128}` : `M${x} ${y - 128}V${y + 128}`, 'none', K.o(e, e < 10 ? 'stroke-dasharray="20 13"' : '', f))).join('') : K.ro(x, y, 13, R, K.o(6, '', '#ffffff')) + K.p(`M${x + 34} ${y - 26}A43 43 0 0 1 ${x + 20} ${y + 38}`, 'none', K.o(13, '', '#ffffff')) + K.p(`M${x + 34} ${y - 26}A43 43 0 0 1 ${x + 20} ${y + 38}m14 2l-14 -2l4 -14`, 'none', K.o(6, '', R))); });
    // ── Le tableau du jury, et les cases sous ses colonnes. ──
    const TX = 330, P = 109, Y = 1096, h = 74; s += ombre(K, rect(50, 1050, 950, 422, 26), 6, 8, .22) + F(rect(50, 1050, 950, 422, 26), c('sable'), '#ffffff', 5);
    s += LIGNES.map(([m, L], j) => { const y = Y + j * h + 34; return K.t(74, y + 14, m, 43, { a: 'start', w: 700 }) + K.p(`M66 ${y + 14 + h / 2}H984`, 'none', K.o(2.6)) + [...L].map((l, i) => K.t(TX + (i + .5) * P, y + 15, l, 50, { w: 700 }) + (quoi(COUPLES[i]) === j ? cerne(K, rect(TX + (i + .5) * P - 34, y - 18, 68, 64, 16), 6) : '')).join(''); }).join('') + K.p(`M66 ${Y + 11}H984` + [0, 1, 2, 3, 4, 5].map(i => `M${TX + i * P} 1062V${Y + 3 * h + 11}`).join(''), 'none', K.o(2.6));
    s += [0, 1, 2, 3, 4, 5].map(i => pastille(K, TX + (i + .5) * P, 1081, i + 1, 22, { f: E, t: '#ffffff', z: 36, w: 700, e: 3, dy: 1 })).join('');
    s += K.cases(1350, { x: TX + 3 * P, cote: 100, jeu: P - 100, rx: 12, z: 76, dessin: (x, y, q) => K.r(x, y, q, q, '#fff', 12, K.o(4.6)) }) + K.t(74, 1400, 'ton mot', 43, { a: 'start', w: 700 });
    return s + K.pied({ w: 600, z: 21, f: nb ? '#111' : '#ffffff' });
    function houle(y, a, dx, f) { let d = `M${-80 - dx} ${y}`; for (let x = -80 - dx; x < 1130; x += 130) d += `q32 ${-a} 65 0t65 0`; return F(d + 'V1640H-160Z', f, '#ffffff', 5); }
    /** Le surfeur, tourné vers la droite, tête en haut. Rien n'y est symétrique : le bec, l'aile levée, l'écharpe, la pointe de la planche. */
    function surfeur() { let g = F('M-46 46L-58 66L-28 52Z', c('rose'), '#c9c9c9', 4) + F('M-68 36C-44 56 28 58 68 18C62 12 54 22 40 26C10 34 -40 26 -68 36Z', c('jaune')) + D('M38 27C42 32 44 36 42 42', 5, c('rose'));
      g += F('M-18 30h26q6 -8 -6 -9h-20Z', c('bec'), '#ffffff', 3.6);
      g += T('M-20 -10C-36 -4 -46 2 -56 -4', 11, c('plume'), '#8f8f8f', 3.8);
      g += F('M-26 14C-32 -14 -22 -36 -12 -42C-14 -62 22 -66 24 -44C26 -34 22 -30 20 -26C28 -8 22 18 6 24C-8 28 -22 26 -26 14Z', c('plume'), '#8f8f8f') + K.p('M20 -22C24 -8 18 14 6 18C-6 20 -8 -4 2 -20C8 -26 18 -26 20 -22Z', '#ffffff', RIEN) + K.p('M8 -52C16 -54 20 -46 18 -40C14 -36 4 -38 4 -45Z', '#ffffff', RIEN);
      g += F('M21 -50L42 -44L22 -38Z', c('bec'), '#ffffff', 3.6) + K.ro(12, -47, 3.6, E, RIEN);
      g += T('M-12 -31C-26 -28 -34 -40 -50 -34', 8, c('rose'), '#ffffff', 3.4) + T('M-13 -31Q4 -24 20 -30', 8, c('rose'), '#ffffff', 3.4);
      return g + T('M4 -12C20 -8 36 -12 50 -26', 11, c('plume'), '#8f8f8f', 3.8); }
    /** La tortue du jury, qui ne lève pas une pancarte : elle EST la pancarte du numéro. */
    function tortue(x, y) { const P = c('peau'), P2 = c('peau2'); let g = '';
      g += Fv(x, y + 128, 128, 92, c('carap')) + Fv(x, y + 138, 92, 76, c('sable'), '#ffffff') + D(`M${x - 88} ${y + 118}Q${x} ${y + 140} ${x + 88} ${y + 118}`, 4);
      g += [-1, 1].map(k => T(`M${x + k * 92} ${y + 104}C${x + k * 128} ${y + 70} ${x + k * 122} ${y + 10} ${x + k * 96} ${y - 58}`, 30, P)).join('');
      g += Fq(x - 108, y - 150, 216, 104, '#ffffff', 14, '#ffffff', 5) + K.t(x, y - 96, K.n, 84, { F: S, f: nb ? '#111' : c('rose') });
      g += [-1, 1].map(k => Fr(x + k * 98, y - 62, 19, P)).join('');
      g += F(`M${x - 56} ${y + 40}C${x - 58} ${y - 14} ${x - 30} ${y - 30} ${x} ${y - 30}S${x + 58} ${y - 14} ${x + 56} ${y + 40}C${x + 52} ${y + 82} ${x + 26} ${y + 92} ${x} ${y + 92}S${x - 52} ${y + 82} ${x - 56} ${y + 40}Z`, P);
      g += [-1, 1].map(k => F(`M${x + k * 5} ${y + 8}H${x + k * 54}Q${x + k * 52} ${y + 42} ${x + k * 30} ${y + 42}T${x + k * 5} ${y + 8}Z`, E, '#333333') + D(`M${x + k * 18 - 6} ${y + 18}l12 12`, 4.4, '#ffffff', '#ffffff')).join('') + D(`M${x - 60} ${y + 9}H${x + 60}`, 6) + D(`M${x - 24} ${y + 64}Q${x} ${y + 76} ${x + 24} ${y + 62}`, 5) + K.ro(x - 7, y + 52, 2.6, E, RIEN) + K.ro(x + 7, y + 52, 2.6, E, RIEN) + C([-1, 1].map(k => K.ro(x + k * 42, y + 60, 8, P2, `${RIEN} opacity=".6"`)).join(''));
      return g; } },
  etapes: ['Tête en haut tous les deux et tournés du même côté : c’est une translation (vagues 1 et 6, lettres A et T). Un reflet dans un miroir, debout (vague 5) ou couché comme l’eau (vague 3) : c’est une symétrie axiale, lettres A et O.', 'Tête en bas ET tourné de l’autre côté : c’est un demi-tour (vagues 2 et 4, lettres V et C). Dans la vague 3, le surfeur a la tête en bas, mais il regarde encore vers la droite. Le mot est AVOCAT.'] };

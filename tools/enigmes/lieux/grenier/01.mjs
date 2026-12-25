// LES TIROIRS — quatre clés, quatre produits : le meuble a seize tiroirs, et les produits qu'on confond y sont tous.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, p, rr, ro, ov, g, f, suite, hasard, rouge, n1 } = K, { ombre } = D;
const CLES = [[7, 8], [6, 9], [8, 9], [9, 7]], FORMES = ['trefle', 'coeur', 'rond', 'carre'];
// rangés pour que les voisins de table (54 et 56, 63 et 64, 72 et 81) ne se touchent pas
const TIROIRS = [[48, 'E'], [63, 'S'], [42, 'O'], [81, 'M'], [54, 'A'], [35, 'I'], [64, 'R'], [49, 'P'], [36, 'L'], [72, 'N'], [45, 'U'], [27, 'B'], [40, 'C'], [28, 'V'], [56, 'D'], [32, 'T']];
const CX = 136, CY = 398, L = 188, H = 176, EC = 8, place = i => [CX + (i % 4) * (L + EC), CY + Math.floor(i / 4) * (H + EC)];
/** Une clé ancienne, l'anneau en haut ; sa forme la distingue autant que son calcul. */
const cle = (x, y, h, forme) => { const k = h / 100, [A, u] = K.lin([[0, '#f6dc97'], [.5, '#c9993f'], [1, '#7a5312']], 0, 0, 1, .3), an = forme === 'rond' ? ro(0, -78, 15, 'none', u, 7) : forme === 'coeur' ? p('M0 -62C-30 -80 -16 -102 0 -88C16 -102 30 -80 0 -62Z', 'none', u, 6.5) : forme === 'carre' ? p('M-15 -78L0 -94L15 -78L0 -62Z', 'none', u, 6.5) : ro(-9, -73, 8, 'none', u, 5.5) + ro(9, -73, 8, 'none', u, 5.5) + ro(0, -88, 8, 'none', u, 5.5); return f('ombreP', g(x, y, A + an + p('M-3.5 -63H3.5V0H-3.5Z', u, '#7a5312', 1) + p('M-7 -58H7V-53H-7ZM-6 -48H6V-44H-6Z', u, '#7a5312', 1) + p('M3 -22H15V-15H9V-10H15V-2H3Z', u, '#7a5312', 1), k)); };
const seau = (x, y, w, h, c) => rr(x, y, w, h, 3, c);
export default { n: 1, cle: 'p01', nom: 'Les tiroirs', reponse: 'DANS', teinte: '#8a4b1e', dur: 1, niveau: 'CM2', geste: 'calculer', materiel: 'rien, ou un brouillon',
  maths: ['tables de multiplication', 'calcul mental'],
  phrase: 'Chaque clé ouvre le tiroir qui porte son résultat. Écris sous la clé la lettre de ce tiroir.',
  verifier() { return CLES.map(([a, b]) => { const l = TIROIRS.filter(([v]) => v === a * b); if (l.length !== 1) throw Error('tiroir ' + a * b); return l[0][1]; }).join(''); },
  dessin() { const B = K.billet(this), P = K.planche(this, { cote: 84, gap: 62, hm: 128, marque: (i, x, y) => ({ fond: ro(x - 34, y - 57, 5, '#c9993f', '#4a300a', 1.5) + cle(x - 34, y + 56, 112, FORMES[i]) + p(`M${x - 31} ${y - 30}Q${x - 14} ${y - 26} ${x + 4} ${y + 2}`, 'none', '#f3e3b8', 2.4) + f('ombreP', p(`M${x - 8} ${y + 2}l12 -20h60a6 6 0 0 1 6 6v28a6 6 0 0 1 -6 6h-60Z`, '#fff8e2', '#a5834a', 2)) + ro(x + 4, y + 2, 3.4, '#6b4310'), trait: t(x + 38, y + 2, `${CLES[i][0]} × ${CLES[i][1]}`, 24, K.ENC, 800) }) }), r = hasard(12); let T = '';
    // le mur : un vieux papier peint à bouquets, et le soleil du matin qui le traverse
    let F = rr(0, 0, 1050, 1485, 0, '#9db3a4'); const motif = (x, y, k) => g(x, y, p('M0 -26C10 -14 10 -4 0 6C-10 -4 -10 -14 0 -26Z', '#cfdccb', '') + p('M-2 4C-20 2 -26 -8 -28 -18C-14 -18 -4 -10 -2 4ZM2 4C20 2 26 -8 28 -18C14 -18 4 -10 2 4Z', '#83a08f', '') + p('M0 4V34M0 18C-10 16 -14 22 -16 30M0 18C10 16 14 22 16 30', 'none', '#83a08f', 2.6) + ro(0, -30, 4, '#e8d5a8'), k);
    for (let i = 0; i < 12; i++) { F += rr(i * 95 - 20, 0, 47, 1300, 0, '#a6bbac'); for (let j = 0; j < 14; j++) F += motif(i * 95 + 3 + (j % 2 ? 47 : 0), 60 + j * 96, .82); }
    F += K.texture(K.TOUT, 'vieux', .5) + p('M0 0L150 0Q120 90 168 170Q100 230 60 180Q30 260 0 250Z', '#b98d5c', '#7d9a88', 3) + K.texture('M0 0L150 0Q120 90 168 170Q100 230 60 180Q30 260 0 250Z', 'boisV', .7);
    F += D.rai([[1050, 90], [1050, 420], [150, 1300], [-260, 1300]], [1050, 200], [160, 1250], .55, '#ffedb8', 'flou14');
    // le plancher et la plinthe
    F += D.planches(0, 1168, 1050, 320, { n: 6, c: '#7d5232', gr: 5, clous: false }) + rr(0, 1138, 1050, 34, 0, '#e6dcc4', '#8a7a5a', 2) + li(0, 1148, 1050, 1148, '#fff', 2);
    // le meuble : sa caisse, sa corniche, ses pieds, son dessus chargé
    const mx = CX - 34, mw = 4 * L + 3 * EC + 68, my = CY - 40, mh = 4 * (H + EC) + 56, [G, u] = K.lin([[0, '#a56a3a'], [.5, '#8a5430'], [1, '#5f381d']], 0, 0, 1, .2);
    F += D.portee(525, my + mh + 44, 470, 26, .75) + f('ombre', G + rr(mx + 14, my + mh, 74, 46, 6, '#5f381d', D.NOIR, 2) + rr(mx + mw - 88, my + mh, 74, 46, 6, '#4a2a14', D.NOIR, 2) + rr(mx, my, mw, mh, 8, u, D.NOIR, 3)) + K.texture(K.boite(mx, my, mw, mh), 'bois', .55) + f('ombre', rr(mx - 22, my - 22, mw + 44, 34, 8, '#a9703f', D.NOIR, 2.5)) + li(mx - 16, my - 15, mx + mw + 16, my - 15, '#e6b57c', 2.5) + rr(CX - 8, CY - 8, 4 * L + 3 * EC + 16, 4 * H + 3 * EC + 16, 6, '#2a170b');
    // seize tiroirs : le front, la moulure, le cadre de laiton, le bouton de porcelaine
    let LAI = ''; TIROIRS.forEach(([v, lt], i) => { const [x, y] = place(i), c = K.mele('#b97b45', r() < .5 ? '#6b3f20' : '#e8b077', r() * .4), [A, w] = K.lin([[0, K.clair(c, .22)], [.16, c], [1, ombre(c, .3)]]), [E, q] = K.lin([[0, '#f6dc97'], [.5, '#c9993f'], [1, '#7a5312']], 0, 0, 1, 1), [I, z] = K.rdl([[0, '#ffffff'], [.6, '#f4eee0'], [1, '#b9ab8e']], .36, .3, .8);
      F += f('ombreP', A + rr(x, y, L, H, 6, w, '#3a2010', 2.5)) + rr(x + 10, y + 10, L - 20, H - 20, 5, 'none', ombre(c, .5), 2.4) + rr(x + 12, y + 12, L - 24, H - 24, 4, 'none', K.clair(c, .3), 1.2, 'opacity=".8"'); LAI += E + f('ombreP', rr(x + L / 2 - 50, y + 20, 100, 56, 6, q, '#5b3d0e', 2) + rr(x + L / 2 - 42, y + 27, 84, 42, 2, '#fffaf0', '#7a5312', 1.5)) + ro(x + L / 2 - 46, y + 48, 2, '#5b3d0e') + ro(x + L / 2 + 46, y + 48, 2, '#5b3d0e') + f('ombreP', ro(x + L / 2, y + 124, 33, q, '#5b3d0e', 2) + I + ro(x + L / 2, y + 124, 28, z, '#8a7a5a', 1.5));
      T += t(x + L / 2, y + 48, v, 34, K.ENC, 800) + t(x + L / 2, y + 124, lt, 32, K.ENC, 800) + (CLES.some(([a, b]) => a * b === v) ? rouge(rr(x + 5, y + 5, L - 10, H - 10, 8, 'none', K.ROUGE, 7)) : ''); });
    F += K.texture(K.boite(CX, CY, 4 * L + 3 * EC, 4 * H + 3 * EC), 'bois', .3) + LAI + D.rai([[1010, 330], [1010, 620], [560, 1150], [180, 1150]], [1010, 420], [380, 1150], .4, '#fff0c4', 'flou7');
    // sur le meuble, et au pied
    F += D.livres(150, my - 22, 104, 96, 4) + D.lampe(316, my - 22, 176, { on: false }) + K.ico('teddy-bear', 436, my - 78, 122) + K.ico('mantelpiece-clock', 575, my - 80, 118) + D.chapeau(716, my - 24, 128, 92, '#6f8f5a', '#f6ead0') + K.ico('nesting-dolls', 822, my - 66, 92) + K.ico('potted-plant', 906, my - 66, 96);
    F += K.ico('mouse', 60, 1226, 58, { m: 1 }) + K.ico('soccer-ball', 1000, 1212, 62) + D.toile(0, 0, 130, 4, 86, { gr: 3, o: .6 }) + D.poussiere(120, 120, 180, 1030, 1200, 5, '#fffbe6');
    return { fond: D.brun(F + B.fond + P.fond), trait: T + B.trait + P.trait }; },
  voir: ['Quatre clés, chacune avec une multiplication.', 'Seize tiroirs : un nombre sur le cadre, une lettre sur le bouton.', 'Les résultats que l\'on confond (54 et 56, 63 et 64, 72 et 81) sont tous dans le meuble.'],
  solution: CLES.map(([a, b]) => `${a} × ${b} = ${a * b}, ${TIROIRS.find(q => q[0] === a * b)[1]}`).join(' ; ') + '.',
  pouces: ['Regarde l\'étiquette de la première clé, au-dessus de la case : quel est son résultat ?', 'Cherche ce nombre sur un tiroir : la lettre est sur le bouton, juste en dessous.', '7 × 8, c\'est 7 × 7 + 7. Et 7 × 7 = 49.'] };

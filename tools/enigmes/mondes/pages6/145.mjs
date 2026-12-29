// OUVREZ GRAND ! — cinq crocodiles chez l'oiseau dentiste. Chaque gueule est un angle à mesurer au rapporteur (un angle ne change pas à la photocopie) ; sa mesure donne une lettre.
// Les pièges : lire l'autre graduation (chaque supplément, 115° pour 65°, est dans la table, avec sa lettre), et croire qu'il faut allonger l'angle quand on prolonge ses côtés.
// Unicité : verifier() mesure les cinq gueules sur les points DESSINÉS ; deux mesures de la table s'écartent de 10° au moins : une erreur de 4° ne change rien. Les 32 mélanges de bonnes et de mauvaises graduations sont passés au dictionnaire : un seul mot.
import { M, RIEN, code, crayon, mesure, nature, signes, vers } from '../outils-6-15.mjs';
const TABLE = [[30, 'E'], [45, 'B'], [55, 'N'], [65, 'A'], [80, 'R'], [100, 'O'], [115, 'S'], [125, 'V'], [135, 'T'], [150, 'I']];
// Sommet, sens du museau (1 : vers la droite), inclinaison de la mâchoire du bas, ouverture. Les places ont été cherchées par un petit programme : chaque côté file sur RAYON (4,7 cm sur la carte, de quoi atteindre les
// graduations d'un vrai rapporteur) sans entrer dans un autre crocodile, ni dans un texte ; les rares croisements font plus de 35°.
const RAYON = 510, TETE = 175, CROCOS = [{ S: [169, 579], g: 1, b: -27, a: 45 }, { S: [839, 572], g: -1, b: -55, a: 80 }, { S: [157, 894], g: 1, b: -23, a: 65 }, { S: [806, 1125], g: -1, b: -12, a: 125 }, { S: [146, 1170], g: 1, b: 5, a: 30 }]
  .map(c => { const d = (t) => c.g > 0 ? t : 180 - t, B = d(c.b), H = d(c.b + c.a); return { ...c, B, H, bas: vers(c.S, B, RAYON), haut: vers(c.S, H, RAYON) }; });
const lettre = (c) => { const m = mesure(c.bas, c.S, c.haut), L = TABLE.filter(([t]) => Math.abs(t - m) < 5); if (L.length !== 1) throw new Error('mesure ambiguë : ' + m); if (Math.abs(L[0][0] - m) > .05) throw new Error('dessin faux : ' + m); return L[0]; };
export default { nom: 'Ouvrez grand !', reponse: 'BRAVE', dur: 2, maths: ['mesurer un angle au rapporteur'], mecanisme: 'mesurer cinq gueules ouvertes', monde: 'un cabinet dentaire jaune citron, cinq crocodiles et un oiseau dentiste', source: '6e, chapitre 15',
  police: 'fredoka', polices: ['bagel-fat-one'], C: { encre: '#17321f', mur: '#ffe169', clair: '#fff0a8', vert: '#4aa35a', fonce: '#2f7d46', rose: '#ff9fa8', bleu: '#5cc3e4', blanc: '#ffffff', corr: '#c4123f' }, NB: { mur: '#ffffff', clair: '#ffffff', vert: '#ffffff', fonce: '#ffffff', rose: '#ffffff', bleu: '#ffffff' },
  consigne: 'Mesure l’angle de chaque gueule au rapporteur. Les pointillés prolongent ses deux côtés. Écris la lettre de chaque mesure.', pouce: 'Centre sur la charnière, zéro sur une mâchoire. Puis contrôle : aigu ou obtus ?',
  verifier: () => { for (const c of CROCOS) for (const [x, y] of [c.bas, c.haut]) if (x < 15 || x > 1035 || y < 345 || y > 1232) throw new Error('un côté sort de la zone libre : ' + [x, y].map(Math.round)); for (const [m] of TABLE) if (TABLE.some(([n]) => n !== m && Math.abs(n - m) < 10)) throw new Error('table trop serrée'); CROCOS.forEach(c => { if (!TABLE.some(([m]) => m === 180 - lettre(c)[0])) throw new Error('le supplément manque'); }); return CROCOS.map(c => lettre(c)[1]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, T, D, O, C } = crayon(K, 4), n1 = K.n1, G = 'bagel-fat-one';
    // Le mur citron, un grand rond de lampe, le soubassement de carreaux.
    let s = K.fond(c('mur')) + C(K.ro(556, 800, 420, c('clair'), 'stroke="none" opacity=".75"') + K.ro(556, 800, 300, '#fff8d2', 'stroke="none" opacity=".8"'));
    // Le titre, le numéro dans le miroir du dentiste, la difficulté en trois dents.
    s += K.t(74, 108, 'Ouvrez grand !', 86, { F: G, a: 'start', f: nb ? '#fff' : c('fonce'), halo: nb ? '#111' : '#ffffff', he: nb ? 8 : 15 });
    s += T('M962 146L1030 236', 10, '#cfd8dc') + Fr(926, 104, 56, '#cfd8dc') + K.ro(926, 104, 44, nb ? '#fff' : '#e6f8ff', K.o(3)) + K.t(926, 106, K.n, 48, { w: 700 });
    s += signes(K, 752, 104, 48, p => F('M-18 -14C-20 -28 -6 -28 0 -22C6 -28 20 -28 18 -14C17 -2 14 4 13 18C12 28 5 28 3 16Q0 6 -3 16C-5 28 -12 28 -13 18C-14 4 -17 -2 -18 -14Z', p ? c('bleu') : '#ffffff', p ? '#111111' : '#ffffff', 3.6));
    s += K.consigne(66, 170, 918, 156, { z: 43, w: 600, lh: 1.15, v: 'center' });
    // ── Les cinq crocodiles : ils entrent par les bords de la page. ──
    s += CROCOS.map((q, i) => croco(q, i)).join('') + K.g(942, 494, dentiste(), .86, 0, -.86) + CROCOS.map((q, i) => cotes(q, i)).join('');
    // ── La table des mesures. ──
    s += Fq(-40, 1238, 1130, 110, c('bleu')) + TABLE.map(([m, l], i) => { const x = 111 + i * 92, bon = CROCOS.some(q => lettre(q)[1] === l); return K.r(x - 43, 1248, 86, 90, '#fff', 10, K.o(3.4)) + K.t(x + 2, 1271, m + '°', 36, { w: 600 }) + K.t(x, 1313, l, 46, { w: 700 }) + (bon ? K.corr(K.ro(x, 1312, 24, 'none', K.o(6, '', K.ROUGE))) : ''); }).join('');
    s += A('M-40 1352H1090V1640H-40Z', c('clair')) ;
    return s + K.cases(1384, { cote: 102, jeu: 56, z: 72, dessin: (x, y, k, i) => K.r(x, y, k, k, '#fff', 14, K.o(5)) + K.ro(x, y + 2, 25, nb ? '#fff' : c('bleu'), K.o(4)) + K.t(x, y + 3, i + 1, 38, { w: 700 }) }) + K.pied({ z: 20, w: 600 });
    /** Une tête de profil. Les deux bords droits de la gueule sont les côtés de l'angle ; tout le reste bombe vers le dehors. */
    function croco(q, i) { const { g, B, H } = q, S = [0, 0], l = 268, e = TETE / l, { A, F, Fr, T, D, O, C } = crayon(K, 5.6), f = nb ? '#ffffff' : i % 2 ? '#3f9a68' : '#5cb04e', f2 = nb ? '#e8e8e8' : K.mele(i % 2 ? '#3f9a68' : '#5cb04e', '#17321f', .28), p = (dir, sens) => { const u = vers([0, 0], dir, 1), n = vers([0, 0], dir + sens * 90, 1); return (t, h) => M([S[0] + u[0] * t + n[0] * h, S[1] + u[1] * t + n[1] * h]); }, hP = p(H, g), bP = p(B, -g); let k = '';
      // La nuque et le cou, jusqu'au bord de la page.
      const cou = n1(((g > 0 ? -60 : 1110) - q.S[0]) / e), w = (dx, dy) => `${n1(S[0] - g * dx)} ${n1(S[1] + dy)}`;
      k += F(`M${w(-20, -34)}C${w(40, -70)} ${w(110, -62)} ${cou} ${S[1] - 58}V${S[1] + 96}C${w(110, 92)} ${w(60, 74)} ${bP(40, 46)}L${M(S)}Z`, f);
      k += O(`M${cou} ${S[1] + 96}V${S[1] + 46}C${w(120, 54)} ${w(70, 40)} ${bP(30, 24)}L${bP(40, 46)}C${w(60, 74)} ${w(110, 92)} ${cou} ${S[1] + 96}Z`, '#e9efa4');
      // L'intérieur rose, la langue ; la mâchoire du bas, celle du haut.
      k += K.p(`M${M(S)}L${hP(l * .62, 0)}Q${M(vers(S, (B + H) / 2, l * .42))} ${bP(l * .62, 0)}Z`, nb ? '#fff' : c('rose'), RIEN);
      const dent = (P, t, h) => F(`M${P(t - 12, 0)}L${P(t, -h)}L${P(t + 12, 0)}Z`, '#ffffff', '#ffffff', 3);
      k += [.42, .56, .7, .84, .95].map((t, j) => dent(bP, l * t, j === 4 ? 26 : 19)).join('') + [.35, .49, .63, .77, .91].map((t, j) => i === 1 && j === 2 ? '' : dent(hP, l * t, j === 4 ? 28 : 19)).join('');
      k += F(`M${bP(-26, 14)}L${M(S)}L${bP(l, 0)}Q${bP(l + 14, 22)} ${bP(l - 10, 36)}C${bP(l * .7, 46)} ${bP(l * .4, 50)} ${bP(20, 58)}Q${bP(-30, 52)} ${bP(-26, 14)}Z`, f) + O(`M${bP(l - 6, 34)}C${bP(l * .7, 46)} ${bP(l * .4, 50)} ${bP(20, 58)}L${bP(34, 32)}C${bP(l * .5, 26)} ${bP(l * .8, 24)} ${bP(l - 6, 34)}Z`, '#e9efa4');
      k += F(`M${M(S)}L${hP(l, 0)}C${hP(l + 18, 10)} ${hP(l + 14, 40)} ${hP(l - 18, 44)}C${hP(l - 40, 46)} ${hP(l - 46, 34)} ${hP(l - 66, 32)}C${hP(l * .55, 28)} ${hP(l * .5, 42)} ${hP(l * .4, 50)}C${hP(84, 98)} ${hP(20, 96)} ${hP(8, 62)}C${hP(-20, 60)} ${hP(-44, 40)} ${hP(-40, 12)}Q${hP(-20, -8)} ${M(S)}Z`, f);
      k += K.ro(...hP(l - 16, 26).split(' ').map(Number), 6, E, RIEN) + D(`M${hP(l * .42, 26)}l.1 0M${hP(l * .52, 18)}l.1 0M${hP(l * .34, 34)}l.1 0`, 7, f2, '#999');
      // L'œil, sur sa bosse ; les écailles de la nuque.
      const [ex, ey] = hP(50, 66).split(' ').map(Number); k += K.ro(ex, ey, 21, '#fff', K.o(4)) + K.ro(ex + g * [6, 4, -3, 5, 6][i], ey + [4, 7, -8, 2, 6][i], 9.5, E, RIEN) + K.ro(ex + g * [6, 4, -3, 5, 6][i] + 3, ey + [4, 7, -8, 2, 6][i] - 4, 3.2, '#fff', RIEN);
      if (i === 1 || i === 4) k += K.p(`M${n1(ex - 21)} ${n1(ey - 4)}A21 21 0 0 1 ${n1(ex + 21)} ${n1(ey - 4)}Z`, f2, K.o(4));
      // Une carie bien méritée, un appareil, une dent d'or.
      if (i === 3) k += F(`M${hP(l * .91 - 12, 0)}L${hP(l * .91, -28)}L${hP(l * .91 + 12, 0)}Z`, '#f2b632', '#cccccc', 3);
      if (i === 4) k += [.42, .56, .7, .84].map(t => K.p(`M${bP(l * t - 5, -4)}L${bP(l * t + 5, -4)}L${bP(l * t + 4, -13)}L${bP(l * t - 4, -13)}Z`, nb ? '#111' : '#7d8c99', RIEN)).join('') + K.p(`M${bP(l * .36, -8)}L${bP(l * .9, -8)}`, 'none', K.o(3, '', nb ? '#111' : '#7d8c99'));
      return K.g(q.S[0], q.S[1], k, e); }
    /** Par-dessus tout le reste : l'arc, les deux côtés (la mâchoire en trait plein, son prolongement en pointillés fins), la charnière, le numéro. */
    function cotes({ S, g, B, H, a, bas, haut }, i) { const L = [B, H].map(d => K.p(`M${M(vers(S, d, TETE + 12))}L${M(vers(S, d, RAYON))}`, 'none', K.o(3.4, 'stroke-dasharray="1 9"'))).join(''), [nx, ny] = [g > 0 ? [96, 94, 92][i >> 1] : 958, S[1] + [6, 8, 8, 14, 10][i]], [mx, my] = vers(S, (B + H) / 2, a < 40 ? 196 : 124);
      return L + code(K, S, Math.min(B, H), Math.max(B, H), { r: 58, arc: true, e: 5 }) + K.p(`M${M(vers(S, H, TETE))}L${M(S)}L${M(vers(S, B, TETE))}`, 'none', K.o(6)) + K.ro(...S, 7, E, RIEN) + K.corr(K.r(mx - 47, my - 23, 94, 46, '#fff', 10, K.o(4, '', K.ROUGE)) + K.t(mx + 3, my + 2, a + '°', 38, { w: 700, f: K.ROUGE })) + K.ro(nx, ny, 27, '#ffffff', K.o(4)) + K.t(nx, ny + 1, i + 1, 40, { w: 700 }); }
    /** L'oiseau dentiste, debout sur la nuque du patient n° 2, sa lampe au front et son miroir. */
    function dentiste() { return F('M-26 -10L-92 22L-86 34L-20 22Z', '#33485c', '#dddddd') + K.p('M-8 26V44M10 26V48', 'none', K.o(6, '', nb ? '#111' : '#d98028')) + F('M-34 -8C-36 -50 -4 -70 22 -56C52 -40 48 26 4 30C-20 30 -34 16 -34 -8Z', '#ffffff') + F('M-30 -20C-10 -22 14 -4 8 22C-16 24 -34 10 -30 -20Z', '#7b98b5', '#dddddd') + F('M4 -48C2 -82 56 -86 58 -52C58 -30 30 -24 14 -32Z', '#ffffff') + F('M6 -60C10 -86 52 -84 57 -58C40 -62 24 -62 6 -60Z', '#33485c', '#bbbbbb') + F('M56 -56L88 -48L56 -40Z', '#33485c', '#dddddd') + K.ro(36, -50, 5, E, RIEN) + K.p('M8 -70Q30 -84 54 -72', 'none', K.o(6)) + Fr(42, -82, 11, '#fff3a8', '#ffffff') + T('M40 -4L96 -30', 7, '#7b98b5') + T('M92 -28L126 -54', 5, '#cfd8dc', '#ffffff', 3) + Fr(134, -62, 14, '#dff4fb'); } },
  etapes: ['Le centre du rapporteur sur la charnière, le zéro sur une mâchoire. On lit sur le pointillé : prolonger un côté ne change pas l’angle.', 'Croco 1 : 45°, B. Croco 2 : 80°, R. Croco 3 : 65°, A. Croco 4 : 125°, V. Croco 5 : 30°, E.', 'Le 4 est obtus : on lit 125°, et pas 55°. Les quatre autres sont aigus : 45° et pas 135°, par exemple. Quel patient BRAVE !'] };

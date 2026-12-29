// LA SALLE DES MIROIRS — cinq nombres entrent dans un palais des glaces ; chaque miroir touché par le rayon les multiplie par −1. On suit le rayon au crayon, on compte (ou l'on change le signe à chaque choc), on écrit le nombre qui sort.
// Le piège : croire que « beaucoup de miroirs » donne toujours un négatif, ou perdre un choc : on lit alors l'opposé, dont la lettre est un leurre.
// Unicité : les rayons sont calculés choc par choc (rebonds) et verifier() compte les miroirs réellement DESSINÉS ; les 32 mélanges de bonnes et de mauvaises lettres ne donnent aucun autre mot.
import { RIEN, casesA, crayon, etoile, exige, n1, nb as ecris, suite } from '../outils-7-01.mjs';
const X0 = 66, PAS = 183.6, HAUT = 596, BAS = 1056, ENTREES = [[7, 3], [-4, 4], [-9, 5], [-2, 7], [5, 6]], RUBAN = { '-9': 'F', '-7': 'G', '-5': 'M', '-4': 'A', '-2': 'I', 2: 'E', 4: 'U', 5: 'T', 7: 'R', 9: 'L' };
/** Le trajet du rayon de la colonne i : l'entrée, un point par choc (à gauche, à droite…), la sortie. */
const trajet = (i) => { const m = ENTREES[i][1], cx = X0 + PAS * (i + .5), pas = (BAS - HAUT - 30) / m, g = i % 2 ? 1 : -1; return [[cx, HAUT], ...suite(m, k => [cx + g * (k % 2 ? -62 : 62), HAUT + 36 + pas * (k + .5)]), [cx, BAS + 2]]; };
const sortie = (i) => { let v = ENTREES[i][0]; trajet(i).slice(1, -1).forEach(() => { v = -v; }); return v; };
export default { nom: 'La salle des miroirs', reponse: 'GALET', dur: 1, maths: ['multiplier plusieurs fois par −1'], mecanisme: 'un rayon change de signe à chaque miroir', monde: 'un palais des glaces noir et rose, un danseur de tango et son double', source: '4e, chapitre 1',
  police: 'jost', polices: ['tilt-neon'], C: { encre: '#150f17', noir: '#1f1722', noir2: '#33253a', rose: '#ff5fa2', pale: '#ffd3e4', creme: '#fff5f8', or: '#ffcf6b', corr: '#0a7d8c' },
  NB: { noir: '#ffffff', noir2: '#f0f0f0', rose: '#ffffff', pale: '#ffffff', creme: '#ffffff', or: '#dddddd' },
  consigne: 'Chaque miroir touché multiplie le nombre par −1. Suis chaque rayon de haut en bas. Écris le nombre qui sort, puis sa lettre.',
  pouce: 'Change le signe à chaque choc : après deux miroirs, où en es-tu ?',
  verifier: () => { const L = ENTREES.map((e, i) => sortie(i)); L.forEach((v, i) => { exige(v === ENTREES[i][0] * (-1) ** ENTREES[i][1], 'les chocs dessinés'); exige(RUBAN[v] && RUBAN[-v], 'l’opposé doit être un leurre'); }); return L.map(v => RUBAN[v]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, N = 'tilt-neon', { F, Fr, Fq, C, D } = crayon(K, 4.5), CL = nb ? '#111' : c('creme'), RO = nb ? '#111' : c('rose');
    let s = K.fond(c('noir'));
    // ── Le damier du sol, en fuite, et les ampoules du fronton. ──
    s += C(`<g opacity=".5">${suite(12, i => K.p(`M${525 + (i - 5.5) * 60} 520L${525 + (i - 5.5) * 260} 1180`, 'none', K.o(3, '', '#33253a'))).join('')}</g>`);
    s += C(`<g ${K.fx.lueur(10, '#ff5fa2')}>${K.t(66, 108, 'La salle', 104, { F: N, a: 'start', f: '#ffd3e4' })}${K.t(66, 214, 'des miroirs', 104, { F: N, a: 'start', f: '#ffd3e4' })}</g>`) || K.t(66, 108, 'La salle', 104, { F: N, a: 'start' }) + K.t(66, 214, 'des miroirs', 104, { F: N, a: 'start' });
    s += K.ro(474, 104, 33, 'none', K.o(5, '', RO)) + K.t(474, 107, K.n, 40, { w: 700, f: CL });
    s += K.consigne(66, 276, 560, 264, { z: 43, w: 500, lh: 1.2, v: 'top', f: CL });
    // ── La grande glace, le danseur et son double en négatif. ──
    s += Fq(800, 58, 196, 440, c('or'), 98, '#dddddd') + Fq(816, 74, 164, 408, c('pale'), 82, '#ffffff') + D('M838 170L880 110M838 220L914 112', 7, '#ffffff', '#cccccc');
    s += K.dans('glace', '<rect x="816" y="74" width="164" height="408" rx="82"/>', K.g(892, 474, danseur(K, true), .9, 0, -.9)) + K.r(816, 74, 164, 408, 'none', 82, K.o(4.5));
    s += C(K.ov(728, 512, 86, 14, '#0d080f', RIEN)) + K.g(728, 510, danseur(K, false)) + Fq(806, 474, 184, 66, c('creme'), 12) + K.t(898, 509, '× (−1)', 44, { w: 700, f: '#111' });
    s += K.points(536, 104, { pas: 38, signe: (x, y, p) => K.p(etoile(x, y, 17, 4, .42), p ? (nb ? '#444' : c('or')) : 'none', K.o(3, '', nb ? '#111' : c('or'))) });
    // ── Les cinq couloirs. ──
    s += ENTREES.map(([v], i) => { const x = X0 + PAS * i + 8, P = trajet(i), w = PAS - 16; return couloir(K, x, w, P, v); }).join('');
    s += ENTREES.map((e, i) => { const cx = X0 + PAS * (i + .5); return Fq(cx - 60, 1070, 120, 78, '#ffffff', 10) + K.corr(K.t(cx, 1111, ecris(sortie(i)), 54, { w: 700, f: K.ROUGE })); }).join('');
    s += casesA(K, ENTREES.map((e, i) => [X0 + PAS * (i + .5) - 56, 1164]), { cote: 112, z: 86, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 12, K.o(4.5)) + (nb ? '' : K.r(x - 7, y - 7, k + 14, k + 14, 'none', 17, K.o(4, '', c('rose')))) });
    // ── Le ruban : chaque nombre et sa lettre. ──
    const R = Object.entries(RUBAN).map(([v, l]) => [+v, l]).sort((a, b) => a[0] - b[0]), w = 91.8;
    s += Fq(60, 1322, 930, 142, c('rose'), 14) + R.map(([v, l], i) => { const x = 66 + i * w, bon = ENTREES.some((e, k) => sortie(k) === v); return K.r(x + 3, 1329, w - 6, 128, v < 0 ? c('creme') : c('pale'), 9, K.o(3)) + K.t(x + w / 2, 1361, ecris(v), 44, { w: 600, f: '#111' }) + K.t(x + w / 2, 1421, l, 54, { w: 700, f: '#111' }) + (bon ? K.corr(K.r(x + 3, 1329, w - 6, 128, 'none', 9, K.o(8, '', K.ROUGE))) : ''); }).join('');
    return s + K.pied({ z: 21, w: 500, f: CL }); },
  etapes: ['Chaque miroir change le signe. Deux miroirs s’annulent : tout dépend de leur nombre, pair ou impair.', 'Colonne 1 : 3 miroirs, 7 devient −7 (G). Colonne 2 : 4 miroirs, −4 reste −4 (A). Colonne 3 : 5 miroirs, −9 devient 9 (L). Colonne 4 : 7 miroirs, −2 devient 2 (E). Colonne 5 : 6 miroirs, 5 reste 5 (T).', 'Le danseur a trouvé un GALET dans sa chaussure.'] };
/** Un couloir : ses deux murs, ses miroirs aux points de choc, le rayon, le nombre qui entre. */
function couloir(K, x, w, P, v) { const nb = K.nb, c = K.c, { Fq, Fr } = crayon(K, 4), d = 'M' + P.map(p => p.map(n1).join(' ')).join('L');
  let s = Fq(x, 584, w, 466, nb ? '#fff' : '#120c14', 12);
  s += P.slice(1, -1).map(([X, Y]) => { const g = X > x + w / 2 ? 1 : -1; return K.r(g > 0 ? X : X - 14, Y - 21, 14, 42, nb ? '#999' : '#bfe9f2', 4, K.o(3, '', nb ? '#111' : '#ffffff')); }).join('');
  s += (nb ? '' : `<g opacity=".45">${K.p(d, 'none', K.o(20, '', c('rose')))}</g>`) + K.p(d, 'none', K.o(nb ? 4 : 7, '', nb ? '#111' : '#ffd3e4'));
  const [[u, v0], [X, Y]] = P.slice(-2), t = Math.atan2(Y - v0, X - u) * 180 / Math.PI; s += K.g(X, Y, K.p('M-22 -14L0 0L-22 14', 'none', K.o(nb ? 5 : 7, '', nb ? '#111' : '#ffd3e4')), 1, t);
  return s + Fr(P[0][0], 590, 42, c('or'), '#ffffff') + K.t(P[0][0], 593, ecris(v), 48, { w: 700, f: '#111' }); }
/** Le danseur de tango : feutre incliné, œillet entre les dents, une main au bord du chapeau. Ses pieds en (0, 0), haut de 440. envers : les couleurs échangées. */
function danseur(K, envers) { const nb = K.nb, { F, Fr, Fv, D, T } = crayon(K, 4.5), S = nb ? (envers ? '#cfcfcf' : '#ffffff') : envers ? '#1f1722' : '#ff5fa2', S2 = nb ? '#ffffff' : envers ? '#4a3452' : '#e0417f', CH = nb ? '#ffffff' : envers ? '#ff5fa2' : '#fff5f8', PE = nb ? '#ffffff' : '#ffd9c2', trait = (d, z, f) => K.p(d, 'none', K.o(z + 9, '', nb ? '#111' : envers ? '#fff5f8' : K.encre)) + K.p(d, 'none', K.o(z, '', f)), G = nb ? '#111' : envers ? '#fff5f8' : K.encre;
  const f = (d, q) => K.p(d, q, K.o(4.5, '', G));
  return trait('M20 -156C40 -110 44 -80 6 -52C-8 -40 -34 -26 -42 -14', 32, S) + f('M-30 -22C-50 -24 -70 -8 -76 2H-34L-24 -8Z', nb ? '#777' : envers ? '#ff5fa2' : '#fff5f8')
    + trait('M-20 -156C-22 -110 -6 -70 14 -14', 34, S) + f('M-2 -18L26 -22C34 -12 54 -10 62 2H2Z', nb ? '#777' : envers ? '#ff5fa2' : '#fff5f8')
    + trait('M56 -288L108 -232L54 -186', 26, S) + trait('M-56 -290L-108 -322L-62 -368', 26, S)
    + f('M-66 -304C-44 -318 44 -318 66 -304C62 -254 40 -222 40 -194L52 -138Q0 -126 -52 -138L-40 -194C-40 -222 -62 -254 -66 -304Z', S) + f('M-22 -314L0 -222L22 -314Z', CH) + f('M-24 -316L-44 -292L-30 -284L-34 -272L0 -214L0 -222Z', S2) + f('M24 -316L44 -292L30 -284L34 -272L0 -214L0 -222Z', S2) + K.ro(0, -196, 5, G, RIEN) + K.ro(0, -172, 5, G, RIEN)
    + f('M-13 -334H13V-310L0 -298L-13 -310Z', PE) + f('M-32 -386C-34 -344 -18 -322 0 -322S34 -344 32 -386Z', PE) + K.p('M-20 -344q10 -8 20 0q10 -8 20 0', 'none', K.o(5, '', nb ? '#111' : '#3a2230')) + K.p('M-20 -334Q0 -326 34 -338', 'none', K.o(4.5, '', nb ? '#555' : '#2f8f5b')) + f('M34 -354q14 -8 20 4q12 6 2 18q-2 14 -16 8q-14 0 -12 -12q-6 -12 6 -18Z', nb ? '#fff' : '#ff3b5c')
    + f('M-66 -372C-40 -396 40 -400 70 -386C62 -370 -40 -354 -66 -372Z', S) + f('M-36 -384C-40 -430 -24 -446 -6 -438Q6 -448 20 -442C38 -438 40 -416 40 -390Q0 -392 -36 -384Z', S) + f('M-37 -396Q0 -406 40 -402L40 -390Q0 -392 -36 -384Z', CH)
    + f('M-74 -384q6 -14 18 -8l10 6q6 10 -6 12l-14 2q-12 0 -8 -12Z', PE) + f('M40 -196q14 -8 22 4q2 14 -12 14l-10 -2Z', PE); }

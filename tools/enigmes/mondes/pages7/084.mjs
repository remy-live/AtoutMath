// BILLET OU CARTE ? — deux cinémas sur les toits, deux tarifs chacun. On ne calcule pas douze prix : une équation par toit (5x = 20 + 3x, 7x = 24 + 4x) donne le nombre de séances où l'on paie pareil ; avant, les billets, après, la carte.
// Les pièges : diviser 20 par 5 (la carte serait bonne dès 5 séances), oublier que la carte se paie aussi à chaque séance, ne pas voir que 10 et 8 séances reviennent au même prix. Les 729 lignes possibles ont été passées au dictionnaire : aucun autre mot.
// Unicité : verifier() résout les deux équations, les contrôle sur les prix, et compare les deux tarifs de chaque pigeon.
import { crayon, casesA, cerne, entiere, exige, pastille, phrase, RIEN, signes, suite, titre } from '../outils-7-09.mjs';
const TOITS = [{ billet: 5, carte: 20, puis: 3, pigeons: [[9, 'RAE'], [12, 'UGA'], [10, 'OIN']] }, { billet: 7, carte: 24, puis: 4, pigeons: [[10, 'OGS'], [7, 'IPV'], [9, 'CAN']] }];
const egaux = (t) => { const x = entiere(`${t.billet}x = ${t.carte} + ${t.puis}x`); exige(t.billet * x === t.carte + t.puis * x, 'le même prix'); return x; };
const choix = (t, n) => { const a = t.billet * n, b = t.carte + t.puis * n, k = a < b ? 0 : a === b ? 1 : 2, x = egaux(t); exige(k === (n < x ? 0 : n === x ? 1 : 2), 'l’équation décide aussi'); return k; };
export default { nom: 'Billets ou carte ?', reponse: 'RAISIN', dur: 2, maths: ['comparer deux tarifs avec une équation'], mecanisme: 'une égalité qui départage deux tarifs', monde: 'un cinéma de plein air sur les toits d’une grande ville, public de pigeons à lunettes rouge et bleu', source: '4e, chapitre 9',
  police: 'overpass', polices: ['bungee'], C: { encre: '#0f1638', ciel: '#22386f', loin: '#1a2b59', ville: '#14214a', lampe: '#ffc857', corail: '#ff6f59', menthe: '#56c7b9', ecran: '#fffdf3', brique: '#c4573f', plume: '#a9b6cf', plume2: '#7f8fb0', corr: '#d1103a' },
  NB: { ciel: '#ffffff', loin: '#ffffff', ville: '#eeeeee', lampe: '#ffffff', corail: '#dddddd', menthe: '#cccccc', ecran: '#ffffff', brique: '#ffffff', plume: '#ffffff', plume2: '#cccccc' },
  consigne: 'Sur chaque toit, trouve le nombre <i>x</i> de séances pour lequel les prix sont égaux. Puis écris, pour chaque pigeon, la lettre du tarif le moins cher, ou de l’égalité.', pouce: 'Pour x séances, écris le prix avec des billets, puis avec la carte. Quand sont-ils égaux ?',
  verifier: () => TOITS.flatMap(t => t.pigeons.map(([n, L]) => L[choix(t, n)])).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, D, C, T } = crayon(K, 4), clair = nb ? '#111' : '#ffffff';
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#1b2c63'], [.3, '#33508f'], [.62, '#22386f'], [1, '#101a40']], 90));
    // La ville derrière : des immeubles, des fenêtres, deux réservoirs d'eau.
    s += C(K.p('M-40 470V360H60V300H150V380H236V330H330V420H420V350H470V420H560V280H640V390H730V330H812V410H900V360H1090V900H-40Z', c('loin'), RIEN) + K.p('M-40 900V780H90V720H180V800H300V760H400V840H520V740H610V820H700V760H820V840H930V770H1090V1640H-40Z', c('ville'), RIEN));
    s += titre(K, 72, 104, 'Billets', 80, { F: 'bungee', a: 'start', f: c('lampe'), bord: E, be: 14, ombre: E, dx: 6, dy: 7 }) + titre(K, 466, 106, 'ou carte', 70, { F: 'bungee', a: 'start', f: c('corail'), bord: E, be: 14, ombre: E, dx: 6, dy: 7 }) + titre(K, 836, 104, '?', 80, { F: 'bungee', a: 'start', f: c('menthe'), bord: E, be: 14, ombre: E, dx: 6, dy: 7 });
    s += phrase(K, 66, 168, 800, 204, { z: 42, w: 600, lh: 1.16, f: clair });
    TOITS.forEach((t, i) => { const y = 382 + i * 452, x = egaux(t);
      // Le toit : son parapet de briques, et une guirlande.
      s += Fq(-60, y + 404, 1170, 34, c('brique'), 0) + C(suite(22, k => K.p(`M${k * 52 - 20 + (i ? 20 : 0)} ${y + 406}v15M${k * 52 + 6 + (i ? 20 : 0)} ${y + 421}v15`, 'none', K.o(2.4, '', '#8f3726'))).join('') + K.p(`M-20 ${y + 421}H1080`, 'none', K.o(2.4, '', '#8f3726')));
      // L'écran et ses deux tarifs.
      s += T(`M100 ${y + 400}V${y + 330}M378 ${y + 400}V${y + 330}`, 9, c('plume2'), '#dddddd') + Fq(54, y + 4, 372, 362, c('ecran'), 14, '#ffffff', 7);
      const L = [['billets', c('lampe'), `${t.billet} € la séance`], ['carte', c('corail'), `${t.carte} € au départ,`]];
      s += Fq(76, y + 22, 154, 50, L[0][1], 10, '#ffffff', 3) + K.t(153, y + 49, 'billets', 38, { w: 700 }) + K.t(76, y + 101, L[0][2], 38, { w: 700, a: 'start' }) + Fq(76, y + 146, 154, 50, L[1][1], 10, '#ffffff', 3) + K.t(153, y + 173, 'carte', 38, { w: 700 }) + K.t(76, y + 225, L[1][2], 38, { w: 700, a: 'start' }) + K.t(76, y + 271, `puis ${t.puis} € la séance`, 38, { w: 700, a: 'start' });
      s += K.p(`M76 ${y + 132}H404`, 'none', K.o(3, 'stroke-dasharray="3 9"'));
      // Le même prix pour x = … : une case à remplir.
      s += K.t(76, y + 330, 'égal si <tspan font-style="italic">x</tspan> =', 38, { w: 700, a: 'start' }) + Fq(262, y + 298, 142, 58, '#ffffff', 8, '#ffffff', 3.6) + K.corr(K.t(333, y + 329, x, 48, { w: 800, f: K.ROUGE }));
      // Les gradins : trois rangées de fauteuils, un pigeon au bout.
      const cx = [716, 826, 936]; s += ['séances', 'billets', 'égal', 'carte'].map((q, j) => K.t([548, ...cx][j], y + 28, q, 36, { w: 700, f: clair })).join('');
      t.pigeons.forEach(([n, l], j) => { const Y = y + 54 + j * 114, r = i * 3 + j + 1, bon = choix(t, n);
        s += K.g(503, Y + 47, pigeon(r), 1.2) + pastille(K, 460, Y + 84, r, 24, { f: c('menthe'), z: 37, w: 800 }) + F(`M582 ${Y + 14}H640Q656 ${Y + 14} 656 ${Y + 30}V${Y + 62}Q656 ${Y + 78} 640 ${Y + 78}H582Q566 ${Y + 78} 566 ${Y + 62}V${Y + 48}L548 ${Y + 38}L566 ${Y + 32}V${Y + 30}Q566 ${Y + 14} 582 ${Y + 14}Z`, c('ecran'), '#ffffff', 3.6) + K.t(611, Y + 49, n, 48, { w: 800 });
        s += [...l].map((q, k) => Fq(cx[k] - 43, Y + 4, 86, 94, c('corail'), 24, '#eeeeee', 4) + Fq(cx[k] - 49, Y + 66, 98, 36, nb ? '#dddddd' : '#d9503c', 12, '#dddddd', 4) + Fr(cx[k], Y + 42, 30, '#ffffff', '#ffffff', 3.4) + K.t(cx[k], Y + 44, q, 46, { w: 800 }) + (k === bon ? cerne(K, `M${cx[k] - 33} ${Y + 42}a33 33 0 1 0 66 0a33 33 0 1 0 -66 0Z`, 7) : '')).join(''); }); });
    // ── Les cases : six fenêtres allumées. ──
    const xs = suite(6, i => 96 + i * 146); s += A('M-40 1272H1090V1640H-40Z', nb ? '#fff' : '#0e1738') + D('M-40 1272H1090', 4) + xs.map(x => Fq(x - 9, 1466, 130, 14, c('brique'), 4)).join('') + xs.map((x, i) => pastille(K, x + 56, 1312, i + 1, 24, { f: c('menthe'), z: 37, w: 800 })).join('') + casesA(K, xs.map(x => [x, 1350]), { cote: 112, rx: 8, z: 84, e: 5 });
    s += Fr(930, 208, 58, nb ? '#fff' : '#ffe9b8') + K.t(930, 213, K.n, 56, { w: 800 }) + signes(K, 886, 300, 44, (p) => F('M-15 -14L-11 20H11L15 -14Z', p ? c('corail') : nb ? '#fff' : c('loin'), p ? '#111' : '#fff', 3.2) + F('M-17 -14a8 8 0 0 1 10 -9a9 9 0 0 1 15 0a8 8 0 0 1 9 9Z', p ? c('ecran') : nb ? '#fff' : c('loin'), '#ffffff', 3.2));
    return s + K.pied({ w: 600, z: 20, f: nb ? '#111' : '#ffffff' });
    /** Un pigeon vu de profil, le bec vers l'écran ; lunettes de cinéma en relief. Son plumage change un peu, sans rien vouloir dire. */
    function pigeon(r) { const f = [c('plume'), '#c9d1e2', '#d9c7b8'][r % 3], cou = [c('menthe'), '#b58ad1', c('menthe')][r % 3];
      return F('M44 26C30 -6 14 -8 4 -22C-2 -44 -36 -44 -38 -18C-40 10 -40 30 -22 42H22C32 42 40 36 44 26Z', f) + F('M-36 -2C-26 8 -4 6 6 -10C14 2 8 18 -8 20C-24 22 -36 14 -37 8Z', cou, '#dddddd', 3) + F('M34 34C18 40 2 34 0 20C12 14 28 18 34 34Z', c('plume2'), '#cccccc', 3) + F('M-36 -22L-54 -14L-36 -12Z', c('lampe'), '#ffffff', 3) + Fq(-35, -33, 38, 18, '#ffffff', 4, '#ffffff', 3) + Fq(-31, -29, 13, 10, '#e2364b', 2, '#777777', 2) + Fq(-14, -29, 13, 10, '#2f7fd6', 2, '#ffffff', 2) + D('M-10 42v8M8 42v8', 5, '#e8604c', '#111111'); } },
  etapes: ['Toit 1 : 5<i>x</i> = 20 + 3<i>x</i>, donc 2<i>x</i> = 20 et <i>x</i> = 10. À 10 séances, on paie 50 € des deux façons. Moins de 10 : billets. Plus de 10 : carte. 9 donne R, 12 donne A, 10 donne I.', 'Toit 2 : 7<i>x</i> = 24 + 4<i>x</i>, donc 3<i>x</i> = 24 et <i>x</i> = 8 (56 €). 10 donne S (carte), 7 donne I (billets), 9 donne N (carte).', 'Deux équations, et plus aucun prix à calculer. Le mot est RAISIN.'] };

// LES VITRAUX — de l'aire d'un carré à son côté. Les six carrés de verre sont dessinés à la même échelle, au bord près.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, suite, hasard, lin, rouge, n1 } = K;
const E = 14.6; // des pixels pour un décimètre
const VITRAUX = [{ a: 144, e: 'sun', v: ['#2f6fd0', '#3f9ad8', '#1f4aa0'], lum: '#9ec4ff' }, { a: 49, e: 'rose', v: ['#c0392b', '#e0683a', '#8f2436'], lum: '#ffb08a' }, { a: 225, e: 'lion', v: ['#7a3fa8', '#c0397c', '#4a3aa0'], lum: '#d8a8ff' }, { a: 169, e: 'swan', v: ['#1f8a7a', '#3fb08a', '#2f6fa8'], lum: '#9affd8' }, { a: 81, e: 'owl', v: ['#d98a1e', '#e8b43c', '#a85a1e'], lum: '#ffd88a' }, { a: 56.25, e: 'crescent-moon', v: ['#34489e', '#6a5ac4', '#22306e'], lum: '#b4b8ff' }];
const TABLE = [['2', 'V'], ['7', 'R'], ['7,5', 'E'], ['9', 'Z'], ['12', 'T'], ['13', 'I'], ['14', 'M'], ['15', 'E'], ['24,5', 'N'], ['28', 'U'], ['36', 'A'], ['40,5', 'S'], ['56,5', 'P'], ['72', 'O'], ['84,5', 'L'], ['112,5', 'D']];
const cote = (a) => { const c = Math.sqrt(a); if (Math.abs(c * 2 - Math.round(c * 2)) > 1e-9) throw Error('côté compliqué'); return c; }, chez = (v) => TABLE.filter(q => q[0] === K.nb(v)).map(q => q[1]);
export default { n: 8, cle: 'p08', nom: 'Les vitraux carrés', reponse: 'TREIZE', teinte: '#4a3f8f', dur: 2, niveau: '4', geste: 'calculer', materiel: 'un brouillon, une calculatrice',
  maths: ['racine carrée', 'aire d\'un carré'],
  phrase: 'Chaque vitrail est un carré, et son aire est gravée dessous. Trouve la longueur de son côté : le grand livre donne la lettre.',
  verifier() { return VITRAUX.map(V => { const c = cote(V.a), l = chez(c); if (l.length !== 1) throw Error('côté absent : ' + c); if (chez(V.a / 2)[0] === l[0] || chez(V.a / 4)[0] === l[0]) throw Error('une erreur mène à la bonne lettre'); return l[0]; }).join(''); },
  dessin() { const B = K.billet(this), P = K.planche(this, { hm: 66, marque: (i, x, y) => ({ fond: K.f('ombreP', ro(x, y, 30, '#fff8e2', '#8a6232', 2.4)) + K.ico(VITRAUX[i].e, x, y, 44, { ombre: false }) }) }), r = hasard(4); let T = '';
    // la bibliothèque, un soir : la pierre est bleue, la lumière vient du verre
    let F = D.mur(0, 0, 1050, 860, { c: ['#4a5070', '#414765', '#555c7e', '#383d5a', '#4c5273'], a: 38, gr: 5, j: '#1c2038' }) + K.f('flou30', rr(-60, 40, 1170, 130, 0, '#0c0f28', '', 0, 'opacity=".6"'));
    const PX = [186, 525, 864], PY = [434, 752]; VITRAUX.forEach((V, i) => { const x = PX[i % 3], y = PY[i > 2 ? 1 : 0], h = i > 2 ? 264 : 302; F += D.niche(x, y, 298, h, { tiers: .42 }); });
    F += [355, 695].map(x => D.colonnette(x, 812, 570, { c: '#6f779c', w: 24 })).join('');
    VITRAUX.forEach((V, i) => { const s = cote(V.a) * E, x = PX[i % 3], y = (i > 2 ? PY[1] - 108 : PY[0] - 122); F += D.vitrailCarre(x, y, s, V.e, V.v, { gr: i + 2, lum: V.lum, n: s > 180 ? 12 : 8 }); 
      // la tablette : l'aire est gravée, le côté est à écrire
      const Y = PY[i > 2 ? 1 : 0] + 22, [G, u] = lin([[0, '#f6f3ff'], [1, '#cfcfe6']]); F += K.f('ombre', G + rr(x - 158, Y - 25, 316, 50, 6, u, '#3a3f66', 2.2)) + K.f('ombreP', rr(x + 34, Y - 18, 78, 36, 6, '#fffdf6', '#3a3f66', 2)); T += t(x - 144, Y, K.nb(V.a) + ' dm²', 27, K.ENC, 800, 'start') + t(x + 118, Y, 'dm', 21, K.ENC, 700, 'start') + rouge(t(x + 73, Y, K.nb(cote(V.a)), 27, K.ROUGE, 800)); });
    // la lumière colorée qui tombe des vitraux
    F += [[186, 0], [525, 1], [864, 2]].map(([x, i]) => D.rai([[x - 80, 800], [x + 80, 800], [x + 150, 1200], [x - 190, 1200]], [x, 780], [x - 30, 1190], .5, VITRAUX[i + 3].lum, 'flou14')).join('');
    // une étagère de livres, puis le pupitre
    F += D.livres(-6, 868, 1066, 56, { gr: 4 }) + D.portee(525, 868, 560, 10, .5, '#0c0f28') + (() => { const [A, u] = lin([[0, '#a8703e'], [.12, '#8a5630'], [1, '#5b3620']]); return A + K.f('ombre', rr(-20, 862, 1090, 640, 0, u, '#2a160a', 3)); })() + suite(6, i => rr(0, 930 + i * 96, 1050, 2.2, 0, '#3a1f0e', '', 0, 'opacity=".6"')).join('') + K.texture(K.boite(0, 862, 1050, 623), 'bois', .6) + D.lueur(525, 1040, 560, '#ffe0a0', .8);
    F += D.livreOuvert(525, 902, 800, 352, { c: '#4a3f8f' });
    TABLE.forEach(([v, L], k) => { const pg = Math.floor(k / 8), q = k % 8, x = 226 + pg * 404 + Math.floor(q / 4) * 184, y = 972 + (q % 4) * 73, bon = VITRAUX.some(V => K.nb(cote(V.a)) === v); if (q % 4) F += rr(x - 82, y - 37, 160, 1.6, 0, '#c9a96a'); T += t(x - 4, y, v, 30, '#7a3a2a', 800, 'end') + t(x + 50, y, L, 38, K.ENC, 800) + (bon ? rouge(ro(x + 50, y, 26, 'none', K.ROUGE, 5)) : ''); }); T += [318, 722].map(x => t(x, 927, 'le côté, en dm', 19, '#6b4a1e', 700)).join(''); F += [326, 730].map(x => rr(x - 8, 944, 1.6, 276, 0, '#c9a96a')).join('');
    F += D.bougie(58, 1080, 34, 120, { gr: 3 }) + ov(58, 1084, 40, 10, '#c9a24a', '#5b3d0e', 2) + D.bougie(58, 1080, 34, 120, { gr: 3, halo: 0 }) + D.encrier(60, 1240, .86) + K.ico('owl', 994, 1010, 96) + K.ico('hourglass-not-done', 994, 1166, 84) + D.livres(30, 1452, 170, 104, { gr: 9 }) + K.ico('crystal-ball', 944, 1400, 92) + K.ico('scroll', 1010, 1440, 60, { a: 12 });
    F += D.poussiere(60, 60, 500, 1000, 900, 5, '#fff6d8', .7);
    return { fond: F + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Les six vitraux sont dessinés à la même échelle : le plus grand a vraiment le plus grand côté.', 'Prendre la moitié de l\'aire mène à d\'autres lettres.', 'Le côté du dernier vitrail n\'est pas un nombre entier.'],
  solution: VITRAUX.map(V => `${K.nb(cote(V.a))} × ${K.nb(cote(V.a))} = ${K.nb(V.a)}, donc ${K.nb(cote(V.a))} dm : ${chez(cote(V.a))[0]}`).join('. ') + '.',
  pouces: ['L\'aire d\'un carré, c\'est son côté multiplié par lui-même.', 'Pour le premier vitrail, cherche le nombre qui, multiplié par lui-même, donne 144.', 'La touche √ de la calculatrice fait ce travail : √144 = 12.'] };

// LES ENCLOS — le périmètre d'une figure se compte carreau par carreau ; l'aire, elle, ne dit rien de la longueur de la barrière.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, f, g, suite, hasard, rouge, n1 } = K;
const C = 42, Y0 = 140, NC = 25, NL = 27;
// chaque enclos : sa lettre, son coin en haut à gauche (colonne, ligne), ses sommets en carreaux, son animal et où il se tient
const ENCLOS = [
  { L: 'O', o: [3, 1], P: [[2, 0], [4, 0], [4, 2], [6, 2], [6, 4], [4, 4], [4, 6], [2, 6], [2, 4], [0, 4], [0, 2], [2, 2]], ani: 'giraffe', q: [3, 2.85], j: [3, 5] },
  { L: 'N', o: [14, 2], P: [[0, 0], [2, 0], [2, 2], [5, 2], [5, 0], [7, 0], [7, 4], [0, 4]], ani: 'horse', q: [2.5, 3], j: [6, 1] },
  { L: 'D', o: [3, 10], P: [[0, 0], [4, 0], [4, 4], [0, 4]], ani: 'tiger', q: [1.6, 1.7], j: [3, 3] },
  { L: 'I', o: [14, 9], P: [[0, 0], [4, 0], [4, 2], [7, 2], [7, 4], [2, 4], [2, 2], [0, 2]], ani: 'zebra', q: [3, 1.6], j: [6, 3] },
  { L: 'L', o: [8, 19], P: [[0, 0], [6, 0], [6, 4], [0, 4]], ani: 'elephant', q: [2.2, 2], j: [5, 1] },
  { L: 'U', o: [18, 18], P: [[0, 0], [3, 0], [3, 1], [4, 1], [4, 5], [0, 5]], ani: 'camel', q: [1.8, 2], j: [1, 4] } ];
const tour = (P) => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); }, 0), aire = (P) => Math.abs(P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - a[1] * b[0]; }, 0)) / 2;
const m = (e, [x, y]) => [(e.o[0] + x) * C, Y0 + (e.o[1] + y) * C];
export default { n: 3, cle: 'p03', nom: 'Les enclos', reponse: 'DU LION', teinte: '#3f7d2c', dur: 2, niveau: '6', geste: 'compter', materiel: 'un crayon',
  maths: ['périmètre d\'une figure', 'ne pas confondre aire et périmètre'],
  phrase: 'Compte les côtés de carreaux tout autour de chaque enclos. Range les enclos, de la barrière la plus courte à la plus longue.',
  verifier() { const l = ENCLOS.map(e => [e.L, tour(e.P), aire(e.P)]); if (new Set(l.map(k => k[1])).size < 6 || new Set(l.map(k => k[2])).size < 6) throw Error('deux enclos à égalité'); const m = [...l].sort((a, b) => a[1] - b[1]).map(k => k[0]).join(''), v = [...l].sort((a, b) => a[2] - b[2]).map(k => k[0]).join(''); if (m === v) throw Error('l\'aire donne la même chose'); return m.slice(0, 2) + ' ' + m.slice(2); },
  dessin() { const B = K.billet(this), P = K.planche(this, { hm: 62, gap: 18, marque: (i, x, y) => ({ fond: D.barriere(x - 14 - i * 5.4, y + 24, 28 + i * 10.8, 40, 2 + i) }) }), r = hasard(21); let T = '';
    // le pré du matin, tondu en bandes, les fleurs
    const [G, u] = K.lin([[0, '#a9d06a'], [.5, '#8dc057'], [1, '#6fa84a']]); let F = G + rr(0, 0, 1050, 1485, 0, u) + suite(13, i => i % 2 ? '' : rr(0, 100 + i * 108, 1050, 108, 0, '#ffffff', '', 0, 'opacity=".09"')).join('') + K.texture(K.TOUT, 'taches', .25, 'multiply') + K.texture(K.TOUT, 'grainclair', .3);
    const dans = (x, y, mrg = 26) => ENCLOS.some(e => { const X = e.P.map(q => m(e, q)[0]), Y = e.P.map(q => m(e, q)[1]); return x > Math.min(...X) - mrg && x < Math.max(...X) + mrg && y > Math.min(...Y) - mrg && y < Math.max(...Y) + mrg; });
    // le chemin de terre, la mare
    const ch = 'M1070 812C960 800 900 836 790 822S600 786 480 800S230 846 130 822S20 790 -20 800'; F += f('main', p(ch, 'none', '#b98d55', 62, 'opacity=".5"') + p(ch, 'none', '#e6c48c', 50) + p(ch, 'none', '#f3dcae', 20, 'opacity=".55"'));
    const mare = K.courbe(K.blob(122, 1040, 104, 74, 5, .1)); F += f('ombreP', p(mare, '#d9bd84', '#a5834a', 2)) + K.mer(K.courbe(K.blob(122, 1040, 92, 62, 5, .1)), { c: [[0, '#5fb8d6'], [1, '#3a93bd']], k: .5 }) + K.ico('duck', 100, 1028, 50) + K.ico('duck', 162, 1060, 36, { m: 1 });
    // les fleurs, les touffes
    F += suite(150, () => { const x = r() * 1050, y = 130 + r() * 1180; if (dans(x, y, 6) || Math.hypot((x - 122) / 116, (y - 1040) / 88) < 1 || Math.abs(y - 812) < 48) return ''; const c = ['#ffffff', '#ffe27a', '#f3a0c0', '#ffffff'][Math.floor(r() * 4)]; return r() < .5 ? K.herbe(x, y, .28 + r() * .2, '#5f9a42', Math.floor(r() * 90)) : suite(5, i => ro(x + 3.4 * Math.cos(i * 1.257), y + 3.4 * Math.sin(i * 1.257), 2.5, c)).join('') + ro(x, y, 2, '#e09a1e'); }).join('');
    // le quadrillage à la chaux
    F += suite(NC + 1, i => li(i * C, Y0 - 16, i * C, Y0 + NL * C, '#ffffff', 2, 'opacity=".62"')).join('') + suite(NL + 1, i => li(0, Y0 + i * C, 1050, Y0 + i * C, '#ffffff', 2, 'opacity=".62"')).join('');
    // le voisinage : le chapiteau vu du ciel, deux roulottes, des arbres
    F += D.chapiteauHaut(1040, 1345, 205, 26, 5) + D.roulotteHaut(484, 262, .92, 82, '#c98a1e') + D.roulotteHaut(962, 640, .9, 97, '#6a4a9a') + D.roulotteHaut(446, 640, .9, -14, '#1f7f78');
    F += K.bosquet(40, 176, 62, 44, 14, 3) + K.bosquet(1012, 190, 50, 62, 13, 8) + K.bosquet(28, 1246, 74, 66, 18, 5) + K.bosquet(30, 470, 42, 66, 10, 11) + K.bosquet(1022, 480, 34, 40, 7, 14) + K.bosquet(500, 470, 56, 30, 8, 17) + K.bosquet(700, 1222, 70, 26, 9, 19) + K.bosquet(232, 1246, 60, 26, 8, 23);
    F += D.ballon(532, 566, 21, '#c0392b') + D.ballon(286, 1010, 19, '#2f7fb8') + K.ico('butterfly', 560, 162, 32, { a: 20 }) + K.ico('butterfly', 330, 480, 30, { a: -24 }) + K.ico('bucket', 676, 760, 38) + K.ico('poodle', 660, 1130, 52);
    for (const e of ENCLOS) { const Q = e.P.map(q => m(e, q)), d = 'M' + Q.map(q => q.join(' ')).join('L') + 'Z', bord = []; e.P.forEach((a, i) => { const b = e.P[(i + 1) % e.P.length], n = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); for (let k = 0; k < n; k++) bord.push(m(e, [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n])); });
      F += p(d, '#eed9a4', '') + K.texture(d, 'grain', .5);
      const X = e.P.map(q => q[0]), Y = e.P.map(q => q[1]); F += K.rogne(d, suite(Math.max(...X) + 1, i => li(...m(e, [i, 0]), ...m(e, [i, Math.max(...Y)]), '#8a6a34', 1.6, 'opacity=".55"')).join('') + suite(Math.max(...Y) + 1, i => li(...m(e, [0, i]), ...m(e, [Math.max(...X), i]), '#8a6a34', 1.6, 'opacity=".55"')).join(''));
      F += f('ombre', p(d, 'none', '#4a2e14', 11) + p(d, 'none', '#c98f50', 7.5) + p(d, 'none', '#f0c78c', 2.4)) + f('ombreP', bord.map(([x, y]) => ro(x, y, 7.4, '#f6e2bd', '#4a2e14', 2.2) + ro(x - 1.500, y - 1.500, 2.4, '#ffffff')).join(''));
      F += K.ico(e.ani, ...m(e, e.q), e.ani === 'elephant' ? 118 : 84); const j = D.jeton(...m(e, e.j), e.L, 25); F += j.fond; T += j.trait; const [x, y] = m(e, e.j); T += rouge(rr(x - 25, y - 60, 50, 32, 8, '#fffdf4', K.ROUGE, 2.5) + t(x, y - 44, tour(e.P), 23, K.ROUGE, 800)); }
    return { fond: F + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Un poteau à chaque coin de carreau : on compte les morceaux de barrière d\'un poteau au suivant.', 'Les aires sont dans un autre ordre : qui compte les carreaux du dedans lit DIUONL.'],
  solution: 'On fait le tour de chaque enclos : ' + [...ENCLOS].sort((a, b) => tour(a.P) - tour(b.P)).map(e => `${e.L} ${tour(e.P)}`).join(', ') + ' côtés de carreau.',
  pouces: ['On ne compte pas les carreaux du dedans : c\'est la barrière qui compte.', 'Pars d\'un coin, mets un petit trait à chaque côté de carreau, et fais le tour complet.', 'Le tour de l\'enclos du tigre mesure 16 côtés de carreau : c\'est le plus petit.'] };

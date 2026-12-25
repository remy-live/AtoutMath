// LA CARTE DU CIEL — les étoiles de la fonction x ↦ 2x − 3 : la phrase donne la fonction, la carte donne la clé.
//
// Trois autres droites portent un mot elles aussi, celui d'une erreur de lecture : 2x + 3 (on ajoute), 3x − 2 (on échange), 2(x − 3)
// (on enlève d'abord). Sans la phrase, rien ne dit laquelle des quatre est la bonne.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, g, suite, hasard, melange, rouge, n1 } = K;
const MIN = -6, MAX = 8, U = 65, GX = 74, GY = 158, X = x => GX + (x - MIN) * U, Y = y => GY + (MAX - y) * U, cle = (x, y) => x + ',' + y, S = v => String(v).replace('-', '−');
const DROITES = [['SERRURE', x => 2 * x - 3, -1], ['PLANETE', x => 2 * x + 3, -4], ['SONDE', x => 3 * x - 2, -1], ['GALAXIE', x => 2 * (x - 3), 1]];
const ETOILES = new Map(); for (const [m, h, x0] of DROITES) [...m].forEach((L, i) => { const k = cle(x0 + i, h(x0 + i)); if (ETOILES.has(k) && ETOILES.get(k) !== L) throw Error('deux lettres sur une étoile : ' + k); ETOILES.set(k, L); });
// d'autres étoiles, jamais sur une de ces quatre droites, ni au bord où sont les nombres
{ const r = hasard(29), libres = []; for (let x = MIN + 1; x < MAX; x++) for (let y = MIN + 1; y < MAX; y++) if (!ETOILES.has(cle(x, y)) && !DROITES.some(d => d[1](x) === y)) libres.push([x, y]); let n = 0; for (const [x, y] of melange(r, libres)) { const v = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => ETOILES.has(cle(x + a, y + b))).length; if (n < 40 && v < 2) { ETOILES.set(cle(x, y), 'ETSAOIURNLMCDPV'[Math.floor(r() * 15)]); n++; } } if (n < 40) throw Error('pas assez d\'étoiles'); }
const lire = (h) => { let m = ''; for (let x = MIN; x <= MAX; x++) m += ETOILES.get(cle(x, h(x))) || ''; return m; };
export default { n: 10, cle: 'p10', nom: 'La carte du ciel', reponse: 'SERRURE', teinte: '#3b3f9e', dur: 4, niveau: '3', geste: 'placer', materiel: 'une règle et un crayon',
  maths: ['fonction affine', 'points d\'un repère'],
  cadre: [12, 130, 1026, 1010], finale: 'La fonction qui double, puis enlève trois, est x ↦ *2x − 3*. On calcule quelques images (0 donne −3, 1 donne −1, 2 donne 1), on place les points, et l\'on trace la droite : elle passe par *sept étoiles*, que l\'on lit de gauche à droite. Les étoiles de 2x + 3, de 3x − 2 et de 2(x − 3) forment aussi des mots : PLANETE, SONDE, GALAXIE. Ce sont les pièges.',
  phrase: 'Tes neuf morceaux disent quelles étoiles suivre sur la carte du ciel. Lis-les de gauche à droite : c\'est la clé.',
  verifier() { const m = lire(x => 2 * x - 3); for (const [w, h] of DROITES.slice(1)) if (lire(h) !== w) throw Error('piège abîmé : ' + w); return m; },
  dessin() { const B = K.billet(this, { z: 25 }), P = K.planche(this, { cote: 80, gap: 14 }), r = hasard(5); let T = '';
    // le bureau, puis la carte : un parchemin clair, un disque de ciel lavé de bleu
    let F = D.DEFS + K.SEPIA; for (let i = 0; i < 9; i++) F += K.bois(-10, i * 168 - 10, 1070, 167, { c: K.mele('#8a5a34', '#a06c40', r()), clous: false, ombre: 'ombreP', nu: true }); F += K.texture(K.TOUT, 'bois', .6);
    const W = 14 * U, cad = K.boite(14, 132, 1022, 1008), [E, v] = K.rdl([[0, '#fdf5dd'], [.7, '#f8ebc6'], [1, '#e9d09a']], .5, .5, .72), cx = GX + W / 2, cy = GY + W / 2; F += K.f('ombreC', K.f('dechire', E + p(cad, v, '#a98a52', 3))) + K.texture(K.boite(20, 138, 1010, 996), 'vieux', .28);
    const [Dc, uc] = K.rdl([[0, '#e3f0f7'], [.75, '#cfe3f1'], [1, '#b5d0e6']]); F += K.f('flou3', Dc + ro(cx, cy, 446, uc)) + ro(cx, cy, 446, 'none', '#8a6a3a', 2.4) + ro(cx, cy, 455, 'none', '#d9a441', 6) + ro(cx, cy, 462, 'none', '#8a6a3a', 1.6) + suite(120, i => { const a = K.rad(3 * i), q = i % 10 ? 446 : 436; return li(cx + q * Math.cos(a), cy + q * Math.sin(a), cx + 452 * Math.cos(a), cy + 452 * Math.sin(a), '#8a6a3a', i % 10 ? 1 : 2); }).join('');
    F += [330, 210, 90].map(q => ro(cx, cy, q, 'none', '#8a6a3a', 1.2, 'opacity=".28" stroke-dasharray="4 8"')).join('') + ov(cx + 40, cy - 30, 380, 300, 'none', '#8a6a3a', 1.4, 'opacity=".28"');
    // les bêtes des constellations, gravées et presque effacées : elles ne sont là que pour les yeux
    F += '<g opacity=".34">' + [['horse', 268, 330, 190, 0], ['eagle', 774, 318, 190, 0], ['swan', 292, 842, 184, 1], ['scorpion', 770, 868, 176, 0], ['ram', 528, 560, 170, 0], ['fish', 520, 960, 120, 1]].map(([n, x, y, s, m]) => K.f('gravure', K.ico(n, x, y, s, { ombre: false, m }))).join('') + '</g>';
    // le quadrillage et les axes ; les nombres sont au bord, comme sur une carte, pour qu'aucune étoile ne les couvre
    F += suite(15, i => rr(X(MIN + i) - .8, Y(MAX), 1.6, W, 0, '#5b7fa3', '', 0, 'opacity=".5"') + rr(X(MIN), Y(MAX - i) - .8, W, 1.6, 0, '#5b7fa3', '', 0, 'opacity=".5"')).join('') + p(K.boite(X(MIN), Y(MAX), W, W), 'none', '#5a3d1c', 3);
    F += li(X(MIN), Y(0), X(MAX) + 14, Y(0), K.ENC, 4) + p(`M${X(MAX) + 6} ${Y(0) - 9}L${X(MAX) + 19} ${Y(0)}L${X(MAX) + 6} ${Y(0) + 9}`, 'none', K.ENC, 4) + li(X(0), Y(MIN), X(0), Y(MAX) - 10, K.ENC, 4) + p(`M${X(0) - 9} ${Y(MAX) - 3}L${X(0)} ${Y(MAX) - 16}L${X(0) + 9} ${Y(MAX) - 3}`, 'none', K.ENC, 4);
    for (let k = MIN; k <= MAX; k++) T += t(X(k) - (k < 0 ? 4 : 0), Y(MIN) + 28, S(k), 25, k ? '#7a4a1e' : '#c62828', 800) + t(X(MIN) - 28, Y(k), S(k), 25, k ? '#7a4a1e' : '#c62828', 800);
    // les étoiles
    const [Eo, vo] = K.rdl([[0, '#fffdf0'], [.6, '#ffe594'], [1, '#e9ae3c']], .42, .36, .7); F += Eo; const LS = [...ETOILES].map(([k, L]) => [...k.split(',').map(Number), L]);
    F += K.f('ombreP', LS.map(([x, y]) => p(K.etoile(X(x), Y(y) + 1, 29, 18), vo, '#8a5a14', 1.6)).join(''));
    T += rouge(li(X(-1.35), Y(2 * -1.35 - 3), X(5.4), Y(2 * 5.4 - 3), K.ROUGE, 5)); T += LS.map(([x, y, L]) => (rouge('o') && 2 * x - 3 === y ? p(K.etoile(X(x), Y(y) + 1, 29, 18), '#fff3c4', K.ROUGE, 4) : '') + t(X(x), Y(y) + 2, L, 22, K.ENC, 800)).join('');
    // sur le bureau, sous la carte
    F += D.armillaire(92, 1222, 62) + D.longueVue(350, 1254, .95, -7) + D.encrier(575, 1288, .95) + D.plume(572, 1236, 176, -24) + D.pile(912, 1318, 196, 4, 2) + K.ico('owl', 906, 1182, 76);
    return { fond: F + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Les nombres sont au bord de la carte : en bas pour x, à gauche pour son image.', 'Sept étoiles sur la bonne droite, une pour chaque x de −1 à 5.', 'Sans la phrase, quatre droites donnent quatre mots : on ne peut pas choisir.'],
  solution: 'La phrase : « Suis les étoiles de la fonction qui double, puis enlève trois. » La fonction est x ↦ 2x − 3. Ses étoiles sont en (−1 ; −5), (0 ; −3), (1 ; −1), (2 ; 1), (3 ; 3), (4 ; 5) et (5 ; 7) : S, E, R, R, U, R, E. SERRURE est la clé du lieu suivant, la salle des coffres.',
  pouces: ['Relis ta phrase : que fait la fonction au nombre 4 ? Elle le double, puis enlève trois.', 'Le nombre 4 donne 5 : cherche 4 en bas, monte jusqu\'à la hauteur 5. Il y a une étoile.', 'Place deux ou trois points, puis pose ta règle : toutes les étoiles de la fonction sont sur une même droite.'] };

// LE GRAND COFFRE — la page qui ferme le livre. « Écris les neuf clés dans le grand coffre, puis lis en colonne. »
//
// LES CLÉS NE SONT PAS RECOPIÉES ICI : elles se lisent dans lieux.mjs, et c'est la dixième qui décide du décalage de chaque rangée. Quand une clé
// porte deux fois la lettre voulue, on prend le rang qui laisse la colonne le plus près du milieu.
//
// CE QUI FAIT DIRE NON : le nombre de cases (six, sept, huit ou neuf) ; et quand deux clés de même longueur sont échangées, la colonne ne donne
// plus un mot. Au pied des étagères, le petit coffre fermé est celui de la page suivante.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; import { LIEUX } from '../lieux.mjs'; const { t, li, rr, ro, ov, p, f, g, suite, hasard, rouge, n1, rad } = K;
const MOT = LIEUX.at(-1).cle, RANGS = (() => { const C = [...MOT].map((L, i) => [...LIEUX[i].cle].flatMap((c, k) => c === L ? [k] : [])); if (C.some(c => !c.length)) throw Error('une clé n\'a pas la lettre'); let best = null; const va = (i, R) => { if (i < C.length) { for (const k of C[i]) va(i + 1, [...R, k]); return; } const G = R, H = R.map((k, j) => LIEUX[j].cle.length - 1 - k), s = [Math.max(...G) + Math.max(...H), G.reduce((a, k, j) => a + Math.abs(k - H[j]), 0), Math.abs(G.reduce((a, k) => a + k, 0) - H.reduce((a, k) => a + k, 0))]; if (!best || s.join('|').localeCompare(best.s.join('|'), 'fr', { numeric: true }) < 0) best = { s, R: G }; }; va(0, []); return best.R; })();
const PAS = 69, CASE = 60, XC = 525, Y = i => 200 + i * 110, X = (i, k) => XC + (k - RANGS[i]) * PAS, RV = 43;
const RANGEES = RANGS.map((r, i) => ({ dossier: LIEUX[i].dossier, cle: LIEUX[i].cle, cases: suite(LIEUX[i].cle.length, k => [X(i, k), Y(i)]), xv: X(i, 0) - CASE / 2 - 12 - RV * 1.14 }));
export default { n: 10, cle: 'p10', nom: 'Le grand coffre', reponse: 'CONFIANCE', teinte: '#8f6a14', dur: 2, niveau: '3', geste: 'rassembler', materiel: 'un crayon, la phrase, et les neuf pages d\'ouverture',
  maths: ['se servir de tout ce qu\'on a trouvé', 'repérer une colonne'],
  cadre: [20, 140, 1010, 1040], finale: 'Chaque petit tableau montre un lieu du livre. On retrouve *sa clé* sur la page d\'ouverture de ce lieu (« La clé du grenier », « La clé du marché »…), et on l\'écrit dans sa rangée : le nombre de cases est exact. On *lit en colonne*, de haut en bas : une seule donne un mot, *CONFIANCE*. La toute dernière page est une lettre de Mamie Jo : ne la donnez qu\'après.',
  phrase: 'Tes neuf morceaux disent quoi faire. Chaque clé attend sur la page d\'ouverture de son lieu : « La clé du grenier »…',
  verifier() { const m = RANGEES.map(({ cle, cases }) => { if (cases.length !== cle.length || cases.some(([x]) => x < 40 || x > 1010)) throw Error('rangée fausse : ' + cle); const k = cases.findIndex(([x]) => x === XC); return cle[k]; }).join(''); if (RANGEES.some(q => q.xv < 60)) throw Error('un tableau sort'); return m; },
  dessin() { const B = K.billet(this), P = K.planche(this, { cote: 74, gap: 13 }), r = hasard(21); let T = '';
    // le mur d'acier, puis le trou rond de la grande porte : on regarde dedans, de tout près
    const CX = 525, CY = 706, R = 712, rond = `M${CX - R} ${CY}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0Z`; let F = D.DEFS + D.tole(-20, -20, 1090, 1525, '#93a8b8', { r: 0, ombre: false, riv: false }) + D.anneau(CX, CY, R + 84, R, '#b6c4cf') + suite(72, i => { const w = rad(5 * i + 2.5); return D.rivet(CX + (R + 46) * Math.cos(w), CY + (R + 46) * Math.sin(w), 9); }).join('') + ro(CX, CY, R + 12, 'none', '#22344a', 5) + ro(CX, CY, R + 5, 'none', D.LAITON, 10);
    // dedans : la lumière vient du milieu
    const [I, or] = K.rdl([[0, '#fffef2'], [.3, '#ffefb0'], [.62, '#f5c552'], [.86, '#d08f2c'], [1, '#96591a']], .5, .42, .56); let S = I + p(rond, or, '') + K.rayons(CX, 640, 900, 34, '#fffdf0', .55) + K.texture(K.TOUT, 'grainclair', .25);
    // les neuf étagères, leur or
    const pose = (a, b, y, gr) => { const q = hasard(gr * 131 + 5); let x = a, s = '', avant = -1; while (b - x > 44) { const l = b - x, C = [[112, m => D.pileLingots(m - 4, y, 48, 2, { sol: false })], [66, m => D.sac(m, y, 64, '#c79f68', { sol: false })], [60, m => D.lingot(m, y, 50)], [42, m => D.pilePieces(m, y, 3 + Math.floor(q() * 4), 17, gr)]].map((c, n) => [...c, n]).filter(c => c[0] <= l && c[2] !== avant); if (!C.length) break; const [w, d, n] = C[Math.floor(q() * C.length)]; avant = n; s += d(x + w / 2); x += w + 12; } return s; };
    RANGEES.forEach((q, i) => { const y = Y(i) + 40, [d, u] = K.lin([[0, '#b8703c'], [.3, '#8a4a22'], [1, '#5a2c12']]); S += f('flou7', rr(20, y + 10, 1010, 14, 0, '#5a300c', '', 0, 'opacity=".45"')) + d + rr(-10, y, 1070, 14, 0, u, '#3a1a08', 1.4) + rr(-10, y, 1070, 3.5, 0, '#ffe49a') + pose(30, q.xv - RV * 1.2 - 8, y, i + 1) + pose(q.cases.at(-1)[0] + CASE / 2 + 12, 1026, y, i + 21); });
    // l'or qui couvre le fond, et le petit coffre au milieu
    S += D.tasPieces(190, 1420, 560, 190, 170, 17, 3) + D.tasPieces(868, 1420, 560, 200, 170, 17, 8) + D.pileLingots(150, 1300, 62, 3) + D.pileLingots(900, 1306, 62, 3); F += K.rogne(rond, S + f('flou14', p(rond, 'none', '#5a2c08', 60, 'opacity=".5"')));
    F += K.rayons(CX, 1262, 330, 18, '#fffbe0', .6, 180, 360) + K.halo(CX, 1250, 250, '#fff0a8', .95) + D.coffret(CX, 1336, 236);
    // PLUS DE CADRE D'OR AUTOUR DE LA COLONNE : il la montrait d'emblée, et la page se finissait sans la phrase (un lecteur d'essai l'a dit).
    // « Lis en colonne » apprend maintenant quelque chose, et le mot se découvre.
    const y0 = Y(0) - 42, y1 = Y(8) + 42;
    // les rangées : le tableau du lieu, puis ses cases
    RANGEES.forEach((q, i) => { const y = Y(i); F += li(q.xv + RV, y, q.cases.at(-1)[0], y + .1, D.ombre(D.LAITON, .35), 7) + li(q.xv + RV, y - 1, q.cases.at(-1)[0], y - .9, '#ffe9a8', 2.4) + K.halo(q.xv, y, RV * 1.9, '#fffbe2', .8) + D.vignette(q.dossier, q.xv, y, RV); q.cases.forEach(([x], k) => { const c = k === RANGS[i], [d, u] = D.metal(D.LAITON); F += d + f('ombreP', rr(x - CASE / 2, y - CASE / 2 - 2, CASE, CASE + 4, 9, u, D.ombre(D.LAITON, .65), 1.8)) + rr(x - CASE / 2 + 5, y - CASE / 2 + 3, CASE - 10, CASE - 6, 6, '#fffefa', D.ombre(D.LAITON, .5), 1.4); T += rouge(t(x, y, q.cle[k], c ? 42 : 36, K.ROUGE, 800)); }); });
    T += rouge(rr(XC - 34, y0 - 4, 68, y1 - y0 + 8, 8, 'none', K.ROUGE, 5));
    F += D.eclats([[104, 1268, 15], [946, 1262, 17], [700, 1322, 12], [330, 1318, 13]]) + D.poussiere(90, 40, 150, 1010, 1300, 9, '#fffbe6', .9);
    return { fond: D.chaud(F) + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Neuf rangées, une par lieu, dans l\'ordre du livre. Chaque petit tableau se reconnaît sans un mot.', 'Le nombre de cases de chaque rangée est exact. Si deux clés de même longueur sont échangées, la colonne ne donne plus un mot.', 'Trois colonnes sont pleines de haut en bas ; une seule donne un mot.'],
  solution: RANGEES.map(q => q.cle).join(', ') + `. La colonne du milieu se lit de haut en bas : ${MOT}.`,
  pouces: ['Reconnais le premier petit tableau : des poutres, une lucarne, une malle. Quel était ce lieu ?', 'Sa clé est écrite au bas de la page d\'ouverture du grenier. Compte ses lettres : il y a sept cases.', 'Quand les neuf clés sont écrites, lis les colonnes de haut en bas : l\'une d\'elles donne un mot.'] };

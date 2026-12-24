import { ABC, ENC, cable, ciel, colline, degrade, etat, etoile, etoiles, fil, fleche, flocons, g, halo, hasard, ico, li, lune, maison, melange, n1, nuage, ov, p, papierPeint, parquet, phrase, pince, poli, poly, rad, rangee, ro, rogne, rouge, rr, sapin, secteur, serrure, signe, soleil, suite, t, ROUGE } from '../outils.mjs';
import { clefs, lire, resoudreNono } from '../nono.mjs';

// ─── M10. LE MÉTIER À TISSER — un logigraphe, et son exemple encadré ────────
const DESSIN = ['.XX....XX.', '.XXX..XXX.', '.XXX..XXX.', '..XX..XX..', '..XXXXXX..', '.XXXXXXXX.', 'XX..XX..XX', 'XXXXXXXXXX', 'XXXX..XXXX', '.XXXXXXXX.', '..XXXXXX..', '...XXXX...'], COEUR = ['.X.X.', 'XXXXX', 'XXXXX', '.XXX.', '..X..'], LOGIS = ['..X..', '.XXX.', 'XXXXX', '.X.X.', '.XXX.'];
const K10 = clefs(lire(DESSIN)), KC = clefs(lire(COEUR)), KL = clefs(lire(LOGIS));
const etiquettes = (K, x, y, k, z, f = '#fffaf0', b = '#8a5a2b') => K.V.map((L, i) => { const h = L.length * z * 1.12 + 8; return rr(x + i * k + 3, y - h - 6, k - 6, h, 5, f, b, 2) + L.map((v, j) => t(x + (i + .5) * k, y - h - 6 + 4 + (j + .5) * z * 1.12, v, z, ENC, 800)).join(''); }).join('') + K.H.map((L, j) => { const w = L.length * z * 1.05 + 10; return rr(x - w - 6, y + j * k + 3, w, k - 6, 5, f, b, 2) + L.map((v, i) => t(x - w - 6 + 5 + (i + .5) * z * 1.05, y + (j + .5) * k, v, z, ENC, 800)).join(''); }).join('');
const M10 = {
    n: 10, nom: 'Le métier à tisser', niveau: 6, dur: 2, maths: ['dénombrer', 'raisonner par élimination'], teinte: '#8f2f4f', reponse: 'LAPIN',
    phrase: 'Grand-mère n\'a pas fini son ouvrage ; les étiquettes du métier savent déjà quel animal s\'y cache.',
    dessin() {
        let s = papierPeint('#e3d5ea', '#d9c9e2', 1240, 64) + rr(0, 1230, 1050, 255, 0, '#a9784a') + rr(0, 1218, 1050, 18, 0, '#fff', '#c3b0cf', 2);
        // au mur : l'ouvrage fini, dans son cadre, avec ses étiquettes
        const cadre = (x, M, K, c) => { const kx = x + 104, ky = 262, k0 = 33; return li(x + 146, 130, x + 70, 182, '#7a6a8a', 3) + li(x + 146, 130, x + 222, 182, '#7a6a8a', 3) + ro(x + 146, 130, 6, '#c9a227', ENC, 2) + rr(x, 180, 292, 264, 6, '#c9a227', ENC, 4) + rr(x + 14, 194, 264, 236, 3, '#fffaf0', ENC, 2.5) + etiquettes(K, kx, ky, k0, 19) + M.map((L, j) => [...L].map((c1, i) => rr(kx + i * k0, ky + j * k0, k0, k0, 0, c1 === 'X' ? c : '#fffdf8', '#b9a7c4', 1.6)).join('')).join('') + rr(kx, ky, 5 * k0, 5 * k0, 0, 'none', ENC, 2.5); };
        s += cadre(40, COEUR, KC, '#c0365a') + cadre(350, LOGIS, KL, '#2f7d8a');
        s += rr(672, 166, 338, 250, 6, '#8a5a2b', ENC, 4) + rr(688, 182, 306, 218, 2, '#bfe3f5', ENC, 3) + soleil(938, 230, 24) + nuage(762, 236, .6) + p('M688 366Q790 336 994 362V400H688Z', '#8ecb6c', ENC, 2) + li(841, 182, 841, 400, '#8a5a2b', 7) + li(688, 291, 994, 291, '#8a5a2b', 7);
        // le métier : un cadre de bois, les fils, la trame
        const k = 48, x0 = 330, y0 = 588, W = 12 * k, L10 = 10 * k; s += rr(120, 470, 34, 780, 6, '#8a5a2b', ENC, 4) + rr(916, 470, 34, 780, 6, '#8a5a2b', ENC, 4) + rr(92, 452, 886, 36, 10, '#a9713b', ENC, 4) + rr(92, y0 + W + 26, 886, 36, 10, '#a9713b', ENC, 4) + rr(100, 1240, 74, 20, 6, '#6b4423', ENC, 3) + rr(896, 1240, 74, 20, 6, '#6b4423', ENC, 3) + suite(10, i => li(x0 + (i + .5) * k, 488, x0 + (i + .5) * k, y0 + W + 26, '#fffaf0', 3)).join('') + rr(154, 488, 762, y0 + W - 462, 0, '#fffaf0', '', 0, 'opacity=".28"');
        s += etiquettes(K10, x0, y0, k, 23) + DESSIN.map((L, j) => [...L].map((c, i) => rr(x0 + i * k, y0 + j * k, k, k, 0, etat.corrige && c === 'X' ? '#e08a9f' : '#fffdf8', '#b9a7c4', 1.6)).join('')).join('') + rr(x0, y0, L10, W, 0, 'none', ENC, 4) + li(x0 + 5 * k, y0, x0 + 5 * k, y0 + W, ENC, 2.6) + suite(2, i => li(x0, y0 + (i + 1) * 5 * k, x0 + L10, y0 + (i + 1) * 5 * k, ENC, 2.6)).join('');
        s += ico('yarn', 64, 1306, 96) + ico('yarn', 74, 1410, 64) + ico('teapot', 966, 1300, 100) + ico('scissors', 960, 1410, 66, false, 40);
        return s + phrase(this) + serrure(this, { cote: 92 });
    },
    verifier() { const r = resoudreNono(K10.H, K10.V); if (!r.fini || r.G.map(l => l.map(v => (v ? 'X' : '.')).join('')).join() !== DESSIN.join()) throw Error('pas une seule solution'); if (![KC, KL].every(K => resoudreNono(K.H, K.V).fini)) throw Error('exemple ambigu'); return 'LAPIN'; },
    voir: ['Au mur, le cœur et la maison brodés montrent la règle : chaque étiquette dit combien de cases coloriées se suivent. « 1 1 » : une case, un vide, une case.', 'Sur le métier, on colorie de la même façon. On commence par la rangée de 10 : elle est pleine. Puis les 8, puis les colonnes.', 'Un seul dessin est possible : l\'ordinateur l\'a vérifié.'],
    solution: 'Deux grandes oreilles, deux yeux, un museau : c\'est un LAPIN.',
    pouces: ['Regarde le cœur au mur, et les nombres écrits autour. Que comptent-ils ?', 'Cherche l\'étiquette « 10 » : combien de cases a cette rangée ?', 'Mets une croix dans les cases dont tu es sûr qu\'elles restent vides.']
};
export default [M10];

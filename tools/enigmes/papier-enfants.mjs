// node tools/enigmes/papier-enfants.mjs — les cinquante énigmes des petits (enfants/) : un PDF pour les enfants, un livret pour l'adulte.
import { ENC, charger, dessiner, feuille, g, large, n1, para, ro, rr, t } from './outils.mjs'; import { enPdf } from './rendre.mjs';
const P = await charger('enfants'); for (const q of P) if (q.verifier() !== q.reponse) throw Error('page ' + q.n);
const blanc = rr(0, 0, 1050, 1485, 0, '#fff'), AGE = { 6: '#2f7a4d', 7: '#1f6f9f', 8: '#8a3f86' };
const pastille = (a, x, y, k = 1) => rr(x, y - 15 * k, 92 * k, 30 * k, 15 * k, AGE[a]) + t(x + 46 * k, y, `dès ${a} ans`, 16 * k, '#fff', 700);

// ─── Une énigme : la page corrigée en rouge, et de quoi aider ────────────────
const H = 470, fiche = (q, y) => { const k = .3, w = 1050 * k, h = 1485 * k, x = 368, L = 638; let s = rr(26, y, 998, H, 14, '#fffdf8', q.teinte, 2.5) + g(36, y + 12, `<svg x="0" y="0" width="${n1(w)}" height="${n1(h)}" viewBox="0 0 1050 1485">` + dessiner(q, true).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg>') + rr(36, y + 12, w, h, 0, 'none', '#5b6579', 1.5);
    const poser = (z) => { let Y = y + 20, s = ro(x + 17, Y + 17, 19, q.teinte) + t(x + 17, Y + 17, q.n, 21, '#fff', 800) + t(x + 48, Y + 17, q.nom, 26, q.teinte, 800, 'start') + pastille(q.age, x + L - 92, Y + 17); Y += 46; const rw = 28 + large(q.reponse, 24, 800) + 82;
        s += rr(x, Y, rw, 38, 8, q.teinte) + t(x + 12, Y + 19, 'Réponse', 16, '#fff', 600, 'start') + t(x + 88, Y + 19, q.reponse, 24, '#fff', 800, 'start') + t(x + rw + 16, Y + 19, q.maths.join(', '), Math.min(17, 17 * (L - rw - 20) / large(q.maths.join(', '), 17, 600)), '#5b6579', 600, 'start'); Y += 54;
        const bloc = (titre, l, puce) => { s += t(x, Y + 8, titre, 19, q.teinte, 800, 'start'); Y += 25; for (const [i, d] of l.entries()) { if (puce) s += puce === 'n' ? ro(x + 9, Y + 10, 9.5, q.teinte) + t(x + 9, Y + 10, i + 1, 12.5, '#fff', 800) : ro(x + 7, Y + 10, 3.4, q.teinte); const r = para(x + (puce ? 25 : 0), Y, L - (puce ? 25 : 0), d, z, { inter: 1.26 }); s += r.s; Y += r.h + 8; } Y += 8; };
        bloc('Ce qu\'il faut voir', q.voir, '•'); bloc('La solution', [q.solution]); bloc('Pour aider, sans donner la réponse', q.pouces, 'n'); return { s, trop: Y - y - H + 6 }; };
    let z = 19, r = poser(z); while (r.trop > 0 && z > 16) r = poser(z -= .2); if (r.trop > 0) console.log('✗ fiche', q.n, 'déborde de', Math.round(r.trop)); return s + r.s; };

// ─── La première page : le tableau, sur deux colonnes ────────────────────────
let une = blanc + t(40, 66, 'Cinquante énigmes pour les petits', 42, ENC, 800, 'start') + para(40, 98, 970, 'Une phrase, un dessin, un cadenas. Une seule idée par page, et tout est dans l\'image. Voici les réponses ; les solutions et les coups de pouce sont dans les pages suivantes.', 20).s;
const moitie = Math.ceil(P.length / 2), hl = 47; for (const c of [0, 1]) { const x = 40 + c * 496; une += rr(x, 176, 474, 36, 8, '#e9eef7') + [['N°', 28, 'middle'], ['Énigme', 56, 'start'], ['Réponse', 462, 'end']].map(([m, u, a]) => t(x + u, 194, m, 16.5, ENC, 800, a)).join('');
    P.slice(c * moitie, (c + 1) * moitie).forEach((q, j) => { const y = 238 + j * hl; une += (j % 2 ? '' : rr(x, y - hl / 2, 474, hl, 0, '#f5f7fc')) + t(x + 28, y, q.n, 20, AGE[q.age], 800) + t(x + 56, y, q.nom, 20, ENC, 700, 'start') + t(x + 462, y, q.reponse, 20, q.teinte, 800, 'end'); }); }
une += [6, 7, 8].map((a, i) => pastille(a, 40 + i * 330, 1444) + t(140 + i * 330, 1444, `: ${P.filter(q => q.age === a)[0].n} à ${P.filter(q => q.age === a).at(-1).n}`, 18, ENC, 700, 'start')).join('');

// ─── À savoir, et choisir par thème ──────────────────────────────────────────
const conseils = [
    '*La phrase du haut* peut être lue par un adulte. Ensuite, on laisse chercher : à deux, c\'est encore mieux.',
    '*Les âges* sont une estimation : cela n\'a pas encore été essayé avec des enfants. Sans doute cinq minutes par page, et un peu plus à partir de la 36.',
    '*Un crayon suffit.* Pour la 20, des crayons de couleur. La 49 se plie : une feuille par enfant. Pour la 30, un petit miroir aide.',
    '*Une petite souris se cache sur chacune des cinquante pages.* Elle ne sert pas à l\'énigme : c\'est un jeu en plus, pour ceux qui ont fini. Dans ce livret, elle est entourée en rouge. Et c\'est elle, la réponse de la page 48.',
    '*La 50 se fait en dernier* : elle reprend les réponses des pages 12, 18, 28, 44 et 48.',
    '*Imprimez en A4*, ou à deux pages par feuille pour économiser le papier : tout reste lisible. En noir et blanc aussi.',
    '*Tous les mots s\'écrivent en majuscules*, et aucun ne porte d\'accent.',
    '*Essayées* par des lecteurs informatiques qui n\'avaient que l\'image : ils les ont toutes trouvées. Avec de vrais enfants, c\'est à vous de me dire.'];
const THEMES = { 'Compter': [7, 9, 11, 16, 18, 22, 24, 33, 39], 'Taille, masse, heure, monnaie': [1, 25, 26, 27, 29, 42, 43], 'Se repérer, suivre un chemin': [2, 3, 12, 14, 21, 37, 38, 46], 'Formes et symétrie': [5, 8, 13, 20, 30, 32, 34, 49], 'Trier, associer, continuer': [6, 10, 15, 19, 23, 28], 'Observer': [17, 35], 'Raisonner': [36, 41, 44, 45], 'Lettres et sons': [4, 31, 40, 47, 48], 'Pour finir': [50] };
if (Object.values(THEMES).flat().sort((a, b) => a - b).join() !== P.map(q => q.n).join()) throw Error('chaque énigme dans un thème, et un seul');
let y = 74, deux = blanc + t(40, y, 'À savoir', 30, ENC, 800, 'start'); y += 30; for (const c of conseils) { const r = para(66, y, 930, c, 20, { gras: '#8a4b12' }); deux += ro(50, y + 11, 4, ENC) + r.s; y += r.h + 15; }
y += 26; deux += t(40, y, 'Choisir par thème', 30, ENC, 800, 'start'); y += 36; for (const [th, l] of Object.entries(THEMES)) { const r = para(372, y, 626, P.filter(q => l.includes(q.n)).map(q => `${q.n}~${q.nom.replace(/ /g, '~')}`).join(', '), 18.5); deux += rr(40, y - 9, 970, r.h + 22, 8, '#f5f7fc') + t(58, y + 9, th, 18.5, '#8a4b12', 800, 'start') + r.s; y += r.h + 31; }
if (y > 1430) console.log('✗ la deuxième page déborde', y); deux += t(40, 1456, 'Dessins : Fluent Emoji (Microsoft, licence MIT) et dessins originaux.', 14, '#5b6579', 600, 'start');

let livret = feuille(une) + feuille(deux); for (let i = 0; i < P.length; i += 3) livret += feuille(blanc + P.slice(i, i + 3).map((q, j) => fiche(q, 24 + j * (H + 13))).join(''));
await enPdf([['50-enigmes-pour-enfants', 'Cinquante énigmes pour les petits', P.map(q => dessiner(q)).join('')], ['50-enigmes-pour-enfants-solutions', 'Cinquante énigmes pour les petits : les solutions', livret]]); console.log('PDF faits,', P.length, 'énigmes');

// POSER LA CARTE SUR LES LIVRES DÉJÀ FAITS :  node tools/enigmes/cartes.mjs <livre> <entrée.pdf> <sortie.pdf>     livre : fil, demi, mondes ; « -nb » derrière pour la version à photocopier
//
// L'ordre des pages est celui de chaque `livre.mjs` : ce calcul-ci le recopie, et tests/bancEssai.test.mjs vérifie que les deux disent la même chose.
import { copyFileSync, readFileSync } from 'node:fs'; import { graver } from './carte.mjs';
const RACINE = new URL('../../', import.meta.url).pathname, version = 'v' + readFileSync(RACINE + 'index.html', 'utf8').match(/\?v=(\d+)/)[1], nn = (n) => String(n).padStart(3, '0');
/** deb : la page de la première énigme ; sol : la première page de solutions ; par : combien de solutions par page. */
export function carteDe({ livre, dossier, titres, deb, sol, par = 4 }) { return { livre, version, pages: titres.map((t, i) => [deb + i, i + 1, t, `${dossier}/${nn(i + 1)}.mjs`, sol + Math.floor(i / par)]) }; }
export async function carteDuLivre(quoi) {
    const nb = quoi.endsWith('-nb'), q = quoi.replace('-nb', '');
    if (q === 'fil' || q === 'demi') { const { lesEnigmes } = await import('./fil/kit.mjs'), L = await lesEnigmes(null, q === 'demi' ? 2 : 1), N = L.length; return carteDe({ livre: (q === 'demi' ? 'À demi-mot' : 'De fil en aiguille') + (nb ? ', à photocopier' : ''), dossier: q === 'demi' ? 'fil/pages2' : 'fil/pages', titres: L.map(P => P.nom), deb: nb ? 1 : 4, sol: nb ? N + 1 : N + 5 }); }
    if (q === 'mondes') { const { lesEnigmes } = await import('./mondes/kit.mjs'), L = await lesEnigmes(), N = L.length; return carteDe({ livre: 'Une page, un monde' + (nb ? ', à photocopier' : ''), dossier: 'mondes/pages', titres: L.map(P => P.nom), deb: nb ? 1 : 3, sol: nb ? N + 1 : N + 4 }); }
    throw new Error('livre inconnu : ' + quoi);
}
if (process.argv[1].endsWith('cartes.mjs')) { const [, , quoi, de, vers] = process.argv, c = await carteDuLivre(quoi); if (de !== vers) copyFileSync(de, vers); console.log(c.livre, c.pages.length, 'énigmes,', graver(vers, c), 'octets de carte →', vers); }

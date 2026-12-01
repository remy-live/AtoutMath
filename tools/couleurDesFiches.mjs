// QUELS RENDUS DE FICHE CHANGENT QUAND ON IMPRIME EN COULEUR ?
//
//   node tools/couleurDesFiches.mjs            # la liste, rendu par rendu
//
// RÉMY, 1er décembre : « en couleur pour le poly, ca ne change pas grand chose,
// les pentaminos par exemple restent noir et blanc, il faudrait un vrai
// contraste en noir et blanc et couleur ».
//
// La fiche traduit toute couleur écrite par un rendu selon l'encre choisie
// (« encre », dans ui/ficheRendu.js). Elle ne peut donc rien pour un rendu qui
// n'écrit QUE du noir et du gris : ses quatre tirages sont la même feuille.
// C'est ce que cet outil compte — pour chaque exercice qui s'imprime en
// grilles, il demande l'aperçu d'UNE grille en encre « couleur » et y relève
// les couleurs réellement écrites (un écart de 34 entre deux canaux : en
// dessous c'est de l'encre, pas une couleur — le seuil est celui de la fiche).
//
// Il ne dit pas si la couleur est BIEN employée. Il dit où il n'y en a pas.

import { ouvrirSonde } from './sonde.mjs';

const s = await ouvrirSonde({ largeur: 1300, hauteur: 900 });
try {
    await s.identifier();
    const lignes = await s.page.evaluate(async () => {
        const { RENDUS } = await import('./js/ui/printSheet.js');
        const { exercices } = await import('./js/data/catalog.js');
        const { getGenerator } = await import('./js/core/registry.js');
        const { makeRng } = await import('./js/core/ids.js');
        const { reglerModePolycopie, modePolycopie } = await import('./js/ui/ficheRendu.js');
        const avant = modePolycopie();
        reglerModePolycopie('couleur');
        const RE = /#([0-9a-f]{6})\b|rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/gi;
        const vus = new Map();
        for (const exo of exercices) {
            const cle = exo.printable;
            if (!cle || !RENDUS[cle] || !RENDUS[cle].previewGrille || vus.has(cle)) continue;
            const gen = getGenerator(exo.printGeneratorId || exo.generatorId);
            let teintes = new Set(), erreur = '';
            try {
                const item = gen.generate({ ...(exo.params || {}) }, { rng: makeRng('couleur-' + exo.id), index: 0 });
                const html = String(RENDUS[cle].previewGrille(item, { x: 10, y: 10, taille: 80 }, 3, false, 0, [item]) || '');
                for (const m of html.matchAll(RE)) {
                    const c = m[1] ? [1, 3, 5].map(i => parseInt(m[1].slice(i - 1, i + 1), 16)) : [+m[2], +m[3], +m[4]];
                    if (Math.max(...c) - Math.min(...c) >= 34) teintes.add(c.join(','));
                }
            } catch (e) { erreur = String(e.message || e).slice(0, 60); }
            vus.set(cle, { cle, exo: exo.id, titre: exo.title, teintes: teintes.size, erreur });
        }
        reglerModePolycopie(avant);
        return [...vus.values()];
    });
    const sans = lignes.filter(l => !l.erreur && l.teintes === 0);
    const avec = lignes.filter(l => !l.erreur && l.teintes > 0);
    const rates = lignes.filter(l => l.erreur);
    console.log(`${lignes.length} rendus de grilles, une grille chacun, encre « couleur ».\n`);
    console.log(`ÉCRIVENT DE LA COULEUR : ${avec.length}`);
    for (const l of avec.sort((a, b) => b.teintes - a.teintes)) console.log(`  ${String(l.teintes).padStart(2)} teinte(s)  ${l.cle.padEnd(24)} ${l.titre}`);
    console.log(`\nN'ÉCRIVENT QUE DU NOIR ET DU GRIS — même feuille dans les quatre encres : ${sans.length}`);
    for (const l of sans) console.log(`  ${l.cle.padEnd(24)} ${l.titre}`);
    if (rates.length) {
        console.log(`\nNON MESURÉS (le rendu a jeté hors de sa fiche) : ${rates.length}`);
        for (const l of rates) console.log(`  ${l.cle.padEnd(24)} ${l.erreur}`);
    }
} finally { await s.fermer(); }

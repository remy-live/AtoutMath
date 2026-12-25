// LES PAGES DESSINÉES des énigmes sur feuille : une adresse, un texte SVG, gardé en mémoire.
//
// Elles pèsent de 10 à 150 Ko et l'on n'en regarde qu'une à la fois : chacune se demande quand on l'ouvre. La solution est un
// calque à part (tools/enigmes/pourLeSite.mjs) : la feuille de l'élève ne la porte jamais.

const GARDEES = new Map();
function lire(nom) {
    if (!GARDEES.has(nom)) {
        if (GARDEES.size > 24) GARDEES.delete(GARDEES.keys().next().value);
        const p = fetch(`./enigmes/${nom}.svg`).then(r => { if (!r.ok) throw new Error(`énigme introuvable : ${nom}`); return r.text(); })
            .then(t => { if (!t.startsWith('<svg')) throw new Error(`énigme illisible : ${nom}`); return t; });
        p.catch(() => GARDEES.delete(nom));
        GARDEES.set(nom, p);
    }
    return GARDEES.get(nom);
}
export const pageDe = (id) => lire(id);
export const solutionDe = (id) => lire(`${id}.sol`);
export const vignetteDe = (id) => `./enigmes/v/${id}.webp`;

// LES NOTIONS EN IMAGES, RANGÉES — de quoi les relire toutes, à la suite.
//
// RÉMY, 30 novembre : « il faudrait que tu me fasse un parcours diaporama pour
// que je puiss vérifier tout ce que tu as fait ». Vingt-trois notions, 95 vues,
// réparties sous 72 exercices : pour les relire il devait ouvrir un exercice,
// toucher « ? », puis « ▶ En images », vingt-trois fois — et deviner lesquels
// en ont une.
//
// Ici, la liste : chaque notion avec les exercices qu'elle sert (c'est ce qui
// permet de juger si l'image est posée sous la bonne question), et ce qui a
// déjà été regardé jusqu'au bout, pour reprendre où l'on en était.
//
// Module pur : pas de DOM. C'est ui/galerieDiaporamas.js qui peint.

import { DIAPORAMAS, diaporamaPour, diaporamaDe } from './diaporama.js';
import { exercices } from '../data/catalog.js';

/** Où l'on garde, sur CET appareil, ce qui a été regardé jusqu'au bout. */
export const CLEF_REGARDEES = 'atoutmath-notions-regardees';

/**
 * LES NOTIONS, DANS L'ORDRE DE LEUR ÉCRITURE, chacune avec ses exercices.
 * Les exercices sont demandés au MÊME guichet que l'aide (`diaporamaPour`) :
 * la galerie ne peut donc pas annoncer un exercice que l'onglet ne servirait pas.
 * @returns {Array<{id, titre, vues:number, exercices:Array<{id, titre}>}>}
 */
export function notionsEnImages() {
    const servis = new Map(DIAPORAMAS.map(d => [d.id, []]));
    for (const e of exercices) {
        const d = diaporamaPour(e);
        if (d && servis.has(d.id)) servis.get(d.id).push({ id: e.id, titre: e.title });
    }
    return DIAPORAMAS.map(d => ({
        id: d.id, titre: d.titre, vues: diaporamaDe(d.id).vues.length, exercices: servis.get(d.id)
    }));
}

/** Ce qui a été regardé, relu d'une chaîne gardée — jamais une exception. */
export function regardeesLues(brut) {
    try {
        const o = JSON.parse(brut || '{}');
        const connues = new Set(DIAPORAMAS.map(d => d.id));
        return Object.fromEntries(Object.entries((o && typeof o === 'object') ? o : {}).filter(([id, v]) => connues.has(id) && v));
    } catch (e) { return {}; }
}

/** Par où reprendre : la première notion pas encore regardée — la première, si tout l'a été. */
export function ouReprendre(notions, regardees = {}) {
    const k = notions.findIndex(n => !regardees[n.id]);
    return k < 0 ? 0 : k;
}

/** « Sert : Addition de Fractions, Poser une Addition… et 4 autres ». */
export function direLesExercices(liste, combien = 3) {
    if (!liste.length) return 'Aucun exercice ne la sert encore.';
    const noms = liste.slice(0, combien).map(e => e.titre).join(', ');
    const reste = liste.length - combien;
    return reste > 0 ? `${noms}, et ${reste} autre${reste > 1 ? 's' : ''}` : noms;
}

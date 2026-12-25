// LE PLAN DE L'ENQUÊTE EN IMAGE, POUR LE PDF.
//
// Rémy, 13 décembre : « Il faut aussi pouvoir imprimer couleur. Et fais des
// vrais dessins pour le pdf comme pour le visuel du jeu. »
//
// LE PDF EST ÉCRIT PAR jsPDF, QUI NE SAIT PAS LIRE UN SVG. Plutôt que de
// redessiner trente-trois meubles une seconde fois en ordres jsPDF — deux
// dessins de la même chose divergent au premier réglage —, on fait peindre le
// SVG du jeu par le navigateur dans une toile, et l'on pose l'image obtenue.
// C'est le MÊME dessin à l'écran et sur la feuille.
//
// LA PEINTURE EST ASYNCHRONE, LE PDF NE L'EST PAS. Le rendu demande l'image
// (`imageDuPlan`) ; si elle n'est pas prête, il la commande et dessine au
// trait en attendant. Les boutons « Télécharger » attendent les commandes
// (`attendreLesPlans`) AVANT de construire le PDF : l'image y est donc
// toujours. Il n'y a que neuf scènes et quatre teintes, et le cache les garde.
//
// LA TEINTE SUIT LE RÉGLAGE DE LA FICHE (Noir et blanc, Niveaux de gris,
// Couleur, Affiche) : le filtre est posé sur la toile, comme `fx-teinte` le
// pose sur l'aperçu.

import { planSvg } from '../../core/enqueteDessin.js';
import { SCENES } from '../../core/enquete.js';

const PRETES = new Map();
const EN_COURS = new Map();

/** Le filtre de chaque teinte — l'aperçu pose le même en CSS. */
export const FILTRES = {
    // LA PHOTOCOPIEUSE ÉCRASE LES GRIS MOYENS : on éclaircit un peu, pour que
    // le sol reste un fond et que les meubles se détachent.
    nb: 'grayscale(1) brightness(1.1) contrast(1.08)',
    gris: 'grayscale(1)',
    couleur: 'none',
    intense: 'saturate(1.25)'
};

/** Une largeur de 1 100 points : environ 330 points par pouce pour un plan de 85 mm. */
const LARGEUR = 1100;

export function cleDuPlan(sceneId, mode) {
    return `enquete-${sceneId}-${mode}`;
}

function peindre(svg, mode) {
    return new Promise(resolve => {
        const img = new Image();
        img.onload = () => {
            try {
                const c = document.createElement('canvas');
                c.width = LARGEUR; c.height = LARGEUR;
                const ctx = c.getContext('2d');
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, LARGEUR, LARGEUR);
                ctx.filter = FILTRES[mode] || 'none';
                ctx.drawImage(img, 0, 0, LARGEUR, LARGEUR);
                // DU JPEG ET NON DU PNG : un sol à motif pèse cinq fois moins,
                // et la feuille en porte quatre par page, deux fois (élève et
                // corrigé — mais le même alias, donc une seule copie).
                resolve(c.toDataURL('image/jpeg', 0.9));
            } catch (e) { resolve(null); }
        };
        img.onerror = () => resolve(null);
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
}

/**
 * L'IMAGE DU PLAN, si elle est prête ; sinon `null`, et la commande part.
 * Hors navigateur (les épreuves), toujours `null` : le rendu dessine au trait.
 */
export function imageDuPlan(sceneId, mode) {
    const cle = cleDuPlan(sceneId, mode);
    if (PRETES.has(cle)) return PRETES.get(cle);
    if (typeof document === 'undefined' || typeof Image === 'undefined') return null;
    const scene = SCENES.find(s => s.id === sceneId);
    if (!scene) return null;
    if (!EN_COURS.has(cle)) {
        EN_COURS.set(cle, peindre(planSvg(scene, { papier: true }), mode).then(url => {
            if (url) PRETES.set(cle, url);
            EN_COURS.delete(cle);
            return url;
        }));
    }
    return null;
}

/**
 * COMMANDE LES PLANS DE TOUT CE QUI VA S'IMPRIMER. On ne sait pas d'avance
 * où les enquêtes se rangent (une fiche, un polycopié de séance) : on cherche
 * dans la liste tout objet qui porte un `meta.sceneId`.
 */
export function preparerLesPlans(liste, mode) {
    const vus = new Set(), enigmes = [];
    const fouiller = (x, prof) => {
        if (!x || typeof x !== 'object' || vus.has(x) || prof > 5) return;
        vus.add(x);
        if (x.meta && x.meta.sceneId) imageDuPlan(x.meta.sceneId, mode);
        if (x.meta && x.meta.motSecret && !EN_COURS.has('mot-secret')) attendreAussi('mot-secret', import('./motSecret.js').then(m => m.chargerMotSecret()));
        if (x.meta && x.meta.enigmeFeuille && !enigmes.includes(x)) enigmes.push(x);
        for (const v of Array.isArray(x) ? x : Object.values(x)) fouiller(v, prof + 1);
    };
    fouiller(liste, 0);
    if (enigmes.length) attendreAussi('enigmes-feuille', import('./enigmeFeuille.js').then(m => m.preparerLesFeuilles(enigmes)));
}

/**
 * AUTRE CHOSE À ATTENDRE AVANT LE PDF : les pages du mot secret chargent leurs
 * dessins et leur police à la demande. Même file, même attente.
 */
export function attendreAussi(cle, promesse) {
    EN_COURS.set(cle, promesse);
    promesse.finally(() => EN_COURS.delete(cle)).catch(() => { /* dit par qui attend */ });
}

/** Attend que toutes les images commandées soient peintes. */
export function attendreLesPlans() {
    return Promise.all([...EN_COURS.values()]);
}

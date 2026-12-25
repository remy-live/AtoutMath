// CHOISIR UNE PAGE DU MOT SECRET EN LA VOYANT.
//
// RÉMY, 25 décembre, devant les réglages du Mot secret : « il n'y a pas d'apercu ». Le menu donnait cinquante titres ; il fallait
// lancer l'exercice pour voir la page. C'est la fenêtre des énigmes sur feuille, avec une autre source.
//
// LES NOMBRES DE L'APERÇU NE SONT PAS CEUX DE L'ÉLÈVE : chaque élève a les siens. La fenêtre le dit, pour qu'on ne recopie pas la
// solution affichée ici au tableau.

import { ouvrirLaGalerie } from './choisirEnigmes.js';
import { PAGES } from '../core/motSecret/liste.js';

/** Ce que chaque notion fait travailler, rangé dans les mêmes tiroirs que les énigmes (js/core/enigmes/choix.js). */
const TIROIRS = [
    ['calcul', /multiplication|additions|soustraction|calcul|opératoires|addition|total/], ['nombres', /pairs|multiples|divisibilité|premiers|puissances|décimaux/], ['fractions', /fraction|probabilit/],
    ['relatifs', /relatifs|abscisse/], ['proportion', /proportion|pourcentage|échelle|vitesse/], ['algebre', /équation|littérale|image d'un nombre|programme de calcul|égalités/], ['angles', /angles/],
    ['triangles', /Pythagore|Thalès|triangle/], ['figures', /symétrie|superposer/], ['aires', /aire |volume/], ['espace', /cubes|pavé/], ['reperage', /quadrillage/],
    ['donnees', /diagramme|double entrée|moyenne/], ['codes', /régularité/], ['logique', /raisonner|carré magique/], ['comparer', /durée|ranger/]
];
export const tiroirsDe = (maths) => TIROIRS.filter(([, m]) => maths.some(x => m.test(x))).map(([t]) => t);
const LISTE = [6, 5, 4, 3].flatMap(n => PAGES.filter(p => p.niveau === n)).map(p => ({
    id: String(p.n), titre: p.titre, niveau: p.niveau + 'e', duree: 15, dur: 0, maths: p.maths, themes: tiroirsDe(p.maths), reponse: p.mot, phrase: p.phrase, teinte: '#3d4759', consignes: ['…'], pouces: [], solution: []
}));

/**
 * @param {string} page  la valeur du menu : « 12 », « niveau-5 »
 * @returns {Promise<string|null>} la nouvelle valeur, ou null si l'on ferme sans garder
 */
export async function choisirMotSecret(page) {
    const [{ fabriquer, consignes, solution, image }, { pageEleve }] = await Promise.all([import('../core/motSecret/pages.js'), import('../core/motSecret/papier.js')]), faites = new Map();
    const P = (id) => { if (!faites.has(id)) faites.set(id, fabriquer(Number(id), 'apercu')); return faites.get(id); };
    LISTE.forEach(e => { Object.defineProperty(e, 'consignes', { configurable: true, get: () => consignes(P(e.id)) }); });
    const n = /^niveau-(\d)$/.exec(String(page || 'niveau-6')), depart = n ? LISTE.find(e => e.niveau === n[1] + 'e').id : String(page);
    const r = await ouvrirLaGalerie({
        titre: 'Le mot secret', liste: LISTE, groupes: [{ id: 's', nom: 'Le mot secret', dit: 'Trois cadenas par page : les dessins, les calculs, le mot' }], groupeDe: () => 's', classes: ['6e', '5e', '4e', '3e'],
        plusieurs: false, exemple: 'pirate, fractions, Pythagore…', dit: 'Les trois étapes, telles que la page les écrit. Chaque élève a ses propres nombres : la solution montrée ici est celle de l\'aperçu.',
        page: (id) => pageEleve(P(id)), solution: (id) => { const s = solution(P(id)); return image(978, s.h, s.s, [978, s.h], 'preserveAspectRatio="xMidYMin"'); }, vignette: (id) => `./enigmes/v/s${id}.webp`,
        ordres: (k, ici, choix) => { const e = LISTE.find(x => x.id === choix[0]); return [['page', 'Cette page pour tous'], ['niveau', `Une page au hasard en ${e.niveau}`]]; },
        essayer: async (racine, e) => { const { STYLE_MOT, GABARIT_MOT, monterMotSecret } = await import('../games/motSecretMoteur.js'); racine.innerHTML = `<style>:host{height:100%}${STYLE_MOT}</style>${GABARIT_MOT}`; return monterMotSecret(racine, { page: Number(e.id), graine: 'essai' }); },
        imprimer: (id) => ['logi-mot-secret', { page: id }]
    }, [depart], n ? 'niveau' : 'page');
    if (!r) return null;
    return r.ordre === 'niveau' ? 'niveau-' + LISTE.find(e => e.id === r.choix[0]).niveau[0] : r.choix[0];
}

// MULTIKART, LA COURSE DE LA CLASSE — l'écran de l'élève.
//
// RÉMY, 1er décembre : « on pourrait jouer au multi kart à 15 ? ». Puis, à mes
// trois questions : « Ou bien on mets plusieurs arches (genre 5) et chacun a un
// calcul qui donne un des résultats de l'arche. Comme cela, il ne se se suive
// pas., Turbo est une bonne idée car elles n'engagent pas un autre joueur, pour
// le 3 l'écran projeté ».
//
// CE FICHIER NE SAIT RIEN DE LA COURSE. Il pose un voile plein écran, y monte
// le jeu qui existe déjà (`js/games/multiKart.js`) en lui disant « en classe »,
// et rend à `jeuDeClasseUI` les quatre gestes qu'il attend de tout jeu en
// réseau — les mêmes que le plateau des nombres :
//
//     monEtat()            ce qui part au serveur à chaque battement
//     partirA(ms)          l'heure du feu vert, la même pour toute la classe
//     recevoirLeMonde(m)   ce qui en revient : les karts des autres
//     terminer()           le serveur dit que c'est fini pour tout le monde
//     fermer()             on range l'écran
//
// Les règles — cinq arches communes, un calcul personnel, le turbo pour seul
// bonus — vivent dans le cœur (`js/core/multiKart.js`, mode `classe`), où une
// épreuve peut courir cent courses sans écran.
//
// LE JEU N'EST IMPORTÉ QU'ICI, et ce fichier n'est lui-même importé qu'au
// moment d'une course : deux mille lignes de dessin n'ont rien à faire dans le
// chargement d'une tablette qui ne courra peut-être jamais.

import { engineMultiKart } from '../games/multiKart.js';
import { poserLaSortie } from './sortieDuJeu.js';

/**
 * @param {object} o
 * @param {string} o.graine     celle du serveur : la même sur toutes les tablettes
 * @param {object} o.reglages   ce que le professeur a réglé dans « Le direct »
 * @param {string} o.monId      l'identifiant de l'élève, qui choisit SON calcul
 * @param {Function} [o.surLaFermeture]
 * @param {Function} [o.surLArrivee]    appelé à l'instant où le kart franchit la ligne
 */
export function ouvrirLaCourseDeClasse(o = {}) {
    const r = o.reglages || {};
    const voile = document.createElement('div');
    voile.className = 'kdc-voile';
    voile.setAttribute('role', 'dialog');
    voile.setAttribute('aria-modal', 'true');
    voile.setAttribute('aria-label', 'MultiKart, la course de la classe');
    const scene = document.createElement('div');
    scene.className = 'kdc-scene';
    voile.appendChild(scene);
    document.body.appendChild(voile);

    let jeu = null;
    let ferme = false;
    const fermer = () => {
        if (ferme) return;
        ferme = true;
        if (jeu) jeu.destroy();
        voile.remove();
        if (o.surLaFermeture) o.surLaFermeture();
    };
    // IL N'Y AVAIT AUCUNE SORTIE PENDANT LA COURSE (Rémy, 18 décembre : « on
    // ne peut pas quitter la course ») : seul le bouton de l'écran de fin
    // fermait le jeu. Voir sortieDuJeu.js.
    // À MI-HAUTEUR : en haut à gauche, elle couvrait la place (« 1er sur 12 »).
    const sortie = poserLaSortie(voile, fermer, { mot: 'Quitter la course', ou: 'milieu' });

    jeu = engineMultiKart(scene, false, {
        seed: String(o.graine || 'classe'),
        operations: Array.isArray(r.operations) ? r.operations : ['mul'],
        tables: Array.isArray(r.tables) ? r.tables : undefined,
        allure: r.allure,
        circuit: r.circuit,
        nbQuestions: r.portiques,
        classe: { monId: String(o.monId || ''), noms: r.noms !== false, fermer,
            surLArrivee: () => { if (o.surLArrivee) o.surLArrivee(); } }
    });

    return {
        monEtat: () => jeu.etatDeClasse(),
        // Avant le vert : c'est là que le fil bat vite — voir `PAS_AUX_FEUX_MS`.
        auxFeux: () => jeu.auxFeux(),
        // L'heure du feu vert, dans l'horloge d'ici — voir `jeuDeClasseUI`.
        partirA: (ms) => jeu.partirA(ms),
        recevoirLeMonde: (monde) => jeu.recevoirLeMonde(monde),
        terminer: () => { sortie.finir(); jeu.finDeLaClasse(); },
        fermer
    };
}

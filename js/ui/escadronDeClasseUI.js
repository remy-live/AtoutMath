// STAR MULTI, LA MISSION DE LA CLASSE — l'écran de l'élève.
//
// RÉMY, 4 décembre : « intègre moi cela et permet le multi joueur, toujours
// sur du calcul ».
//
// LE MULTIJOUEUR QUI TIENT EN CLASSE, C'EST CELUI DU DÉFI. Rémy l'a dit deux
// jours plus tôt : « Les jeux vifs dépendent trop du serveur et ca ne
// fonctionne pas », et le défi « cartonne » parce qu'il bat lentement. La
// mission est donc bâtie comme lui, et comme la course de karts reprise :
//
//   · CHACUN PILOTE SON CHASSEUR ET CALCULE SES CIBLES — rien de ce qui se
//     joue ne passe par le réseau. Un vaisseau abattu l'est sur la tablette.
//   · CE QUI VOYAGE, C'EST UN NOMBRE : mes calculs justes, toutes les quatre
//     secondes. Le serveur en fait la somme par escadron (les Bleus, les
//     Orange — les équipes du plateau), et chaque tablette lit les deux scores.
//   · « TOUJOURS SUR DU CALCUL » : on ne tire pas sur les autres élèves. Le
//     seul moyen d'aider son escadron est de trouver ce qui vaut le nombre
//     affiché — se tromper ne lui retire rien, mais ne lui rapporte rien.
//
// Le fil réseau est dans ui/jeuDeClasseUI.js (`lancerLEscadron`) ; le jeu dans
// games/starMulti.js. Ce fichier ne fait qu'ouvrir l'écran et les relier.

import { engineStarMulti } from '../games/starMulti.js';
import { poserLaSortie } from './sortieDuJeu.js';

/**
 * @param {Object} o
 * @param {Object} o.reglages   ce que le professeur a choisi : tables, mode, vitesse
 * @param {Function} [o.surLaFermeture]
 * @param {Function} [o.surLaFin]  la mission vient de finir sur CETTE tablette : envoyer ses derniers points
 */
export function ouvrirLEscadronDeClasse(o = {}) {
    const r = o.reglages || {};
    // LE VOILE DE LA COURSE DE KARTS, et ses deux classes : un écran plein,
    // par-dessus tout, sans rien de propre à la course. En écrire un second
    // identique, c'est en avoir deux à corriger le jour où l'un change.
    const voile = document.createElement('div');
    voile.className = 'kdc-voile';
    voile.setAttribute('role', 'dialog');
    voile.setAttribute('aria-modal', 'true');
    voile.setAttribute('aria-label', 'Star Multi, la mission de la classe');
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
    // Même manque que la course : aucune sortie avant le bilan. Voir sortieDuJeu.js.
    // À MI-HAUTEUR : en haut à gauche, elle couvrait le nom de l'escadron.
    const sortie = poserLaSortie(voile, fermer, { mot: 'Quitter la mission', ou: 'milieu' });

    jeu = engineStarMulti(scene, false, {
        tables: Array.isArray(r.tables) ? r.tables : undefined,
        mode: r.mode,
        vitesse: r.vitesse,
        classe: { fermer, surLaFin: () => { if (o.surLaFin) o.surLaFin(); } }
    });

    return {
        monEtat: () => jeu.etatDeClasse(),
        auDepart: () => jeu.auDepart(),
        partirA: (ms) => jeu.partirA(ms),
        finirA: (ms) => jeu.finirA(ms),
        recevoirLeMonde: (monde) => jeu.recevoirLeMonde(monde),
        terminer: () => { sortie.finir(); jeu.finDeLaClasse(); },
        fermer
    };
}

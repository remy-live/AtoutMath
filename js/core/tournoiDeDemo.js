// UN TOURNOI DE DUELS QUI SE JOUE TOUT SEUL — pour la visite guidée.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 12 décembre : « Dans le mode démo on a pas mis les tournois », « c'est
// pour faire visiter AtoutMath », puis, entre photos et vrais écrans : « Vrais
// écrans simulés ».
//
// LE VRAI TOURNOI VIT AU SERVEUR (api/lib/duel.php) : il lui faut une classe,
// des élèves connectés et le jeton du professeur — tout ce qu'un visiteur n'a
// pas. Ce fichier rejoue donc la MÊME RÈGLE, ici, sur seize élèves fictifs :
//
//   · au tour 1, les niveaux proches (le 1er contre le 2e, le 3e contre le 4e) ;
//   · ensuite, on groupe par PARCOURS (« GP… ») et l'on apparie dans chaque
//     branche ; une branche impaire envoie son dernier dans la suivante ;
//   · pas de nul : la branche doit se partager en deux.
//
// Il rend exactement la forme que le serveur donne au mur (`branches` par
// tour), pour que l'écran de la visite soit dessiné par le MÊME code que celui
// de la classe — `arbreHtml`, `cheminHtml`. Une imitation dessinée à part
// mentirait dès la première retouche de l'un ou de l'autre.
//
// UNE ÉPREUVE garde la promesse de Rémy : tout le monde joue à chaque tour.

export const ELEVES_DE_DEMO = ['Inès', 'Sami', 'Léa', 'Noah', 'Jade', 'Adam', 'Chloé', 'Yanis',
    'Lina', 'Hugo', 'Manon', 'Rayan', 'Zoé', 'Tom', 'Emma', 'Lucas'];

/** Un hasard qui se rejoue : la même visite montre le même tournoi. */
function hasard(graine) {
    let x = graine >>> 0 || 1;
    return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
}

/**
 * Le tournoi entier, tour par tour.
 *
 * @param {{graine?:number, tours?:number}} o
 * @returns {{tours:number, joueurs:string[], rondes:Array<{tour:number,
 *            paires:Array<[string,string|null]>, scores:Object<string,number>,
 *            gagnants:string[]}>}}
 */
export function jouerLeTournoi(o = {}) {
    const joueurs = ELEVES_DE_DEMO.slice();
    const tours = o.tours || 4;
    const alea = hasard(o.graine || 7);
    // LE NIVEAU D'AVANT : décroissant dans la liste, avec un peu de jeu.
    const niveau = Object.fromEntries(joueurs.map((n, i) => [n, 1 - i / joueurs.length]));
    const parcours = Object.fromEntries(joueurs.map(n => [n, '']));
    const rondes = [];
    for (let t = 1; t <= tours; t++) {
        const branches = new Map();
        for (const n of joueurs) {
            const c = parcours[n];
            if (!branches.has(c)) branches.set(c, []);
            branches.get(c).push(n);
        }
        const cles = [...branches.keys()].sort();
        const paires = [];
        let reste = null;
        for (const c of cles) {
            const ids = branches.get(c).sort((a, b) => niveau[b] - niveau[a]);
            if (reste !== null) { ids.unshift(reste); reste = null; }
            if (ids.length % 2) reste = ids.pop();
            for (let i = 0; i + 1 < ids.length; i += 2) paires.push([ids[i], ids[i + 1]]);
        }
        if (reste !== null) paires.push([reste, null]);
        const scores = {};
        const gagnants = [];
        for (const [a, b] of paires) {
            scores[a] = Math.round(4 + niveau[a] * 6 + alea() * 4);
            if (b === null) { gagnants.push(a); continue; }
            scores[b] = Math.round(4 + niveau[b] * 6 + alea() * 4);
            if (scores[a] === scores[b]) scores[alea() < 0.5 ? a : b] += 1;
            gagnants.push(scores[a] > scores[b] ? a : b);
        }
        for (const n of joueurs) parcours[n] += gagnants.includes(n) ? 'G' : 'P';
        rondes.push({ tour: t, paires, scores, gagnants });
    }
    return { tours, joueurs, rondes };
}

/**
 * CE QUE LE MUR VOIT après `joues` tours jugés, avec le tour suivant en cours :
 * la forme exacte de `arbreDuMur` au serveur. Aucun prénom.
 */
export function arbreAuTour(tournoi, joues) {
    const parcours = Object.fromEntries(tournoi.joueurs.map(n => [n, '']));
    const branches = [];
    const visibles = Math.min(tournoi.tours, joues + 1);
    for (let t = 1; t <= visibles; t++) {
        const groupes = {};
        for (const n of tournoi.joueurs) groupes[parcours[n]] = (groupes[parcours[n]] || 0) + 1;
        branches.push({
            tour: t, juge: t <= joues,
            branches: Object.keys(groupes).sort().map(c => ({
                parcours: c, eleves: groupes[c], victoires: (c.match(/G/g) || []).length
            }))
        });
        if (t <= joues) {
            const r = tournoi.rondes[t - 1];
            for (const n of tournoi.joueurs) parcours[n] += r.gagnants.includes(n) ? 'G' : 'P';
        }
    }
    return { tours: tournoi.tours, joueurs: tournoi.joueurs.length, fini: joues >= tournoi.tours, branches };
}

/**
 * CE QUE L'ARDOISE D'UN ÉLÈVE VOIT au même moment : la forme de
 * `duelPourLEleve` au serveur (son chemin, son adversaire du tour en cours).
 */
export function ardoiseAuTour(tournoi, joues, qui) {
    const chemin = tournoi.rondes.slice(0, joues).map(r => {
        const p = r.paires.find(x => x.includes(qui)) || [qui, null];
        const autre = p[0] === qui ? p[1] : p[0];
        return { tour: r.tour, gagne: r.gagnants.includes(qui), exempt: autre === null,
            adversaire: autre, moi: r.scores[qui] ?? null, lui: autre ? r.scores[autre] : null };
    });
    const courante = tournoi.rondes[joues];
    const p = courante ? courante.paires.find(x => x.includes(qui)) : null;
    const adversaire = p ? (p[0] === qui ? p[1] : p[0]) : null;
    return {
        forme: 'arbre', tours: tournoi.tours, tour: Math.min(tournoi.tours, joues + 1),
        tourJuge: joues >= tournoi.tours, adversaire, exempt: !!p && adversaire === null,
        victoires: chemin.filter(c => c.gagne).length, joues, chemin, fini: joues >= tournoi.tours
    };
}

/** La place finale de chacun : le parcours se lit de gauche à droite, « G » avant « P ». */
export function placesFinales(tournoi) {
    const parcours = Object.fromEntries(tournoi.joueurs.map(n => [n, '']));
    for (const r of tournoi.rondes) for (const n of tournoi.joueurs) parcours[n] += r.gagnants.includes(n) ? 'G' : 'P';
    return tournoi.joueurs.slice().sort((a, b) => parcours[a].localeCompare(parcours[b]));
}

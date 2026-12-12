// L'ARBRE DES DUELS, EN COLONNES — ce que le mur et la visite dessinent.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Le serveur rend, tour par tour, les BRANCHES qui le jouent (un parcours
// « GP… », combien d'élèves, combien de victoires) — voir `branchesDeLArbre`
// dans api/lib/duel.php. Ce fichier les met en colonnes, et ajoute les tours
// qui restent à jouer, pour que l'arbre se voie entier dès le premier tour :
// une classe qui regarde le tableau doit savoir où l'on va.
//
// AUCUN PRÉNOM N'ENTRE ICI. Rémy, devant la maquette : « est-ce humiliant ? ».
// Le mur montre l'arbre ; chacun voit son chemin sur son ardoise.
//
// PAS DE DOM : une épreuve le vérifie sans navigateur, et la visite guidée le
// nourrit d'une classe fictive avec exactement la même forme.

/**
 * @param {{tours:number, joueurs:number, fini?:boolean,
 *          branches:Array<{tour:number, juge:boolean,
 *              branches:Array<{parcours:string, eleves:number, victoires:number}>}>}} arbre
 * @returns {Array<{tour:number, etat:'joue'|'encours'|'avenir',
 *          noeuds:Array<{victoires:number|null, eleves:number|null}>}>}
 */
export function colonnesDeLArbre(arbre) {
    if (!arbre || !Array.isArray(arbre.branches)) return [];
    const tours = Math.max(1, Number(arbre.tours) || arbre.branches.length);
    const joueurs = Math.max(0, Number(arbre.joueurs) || 0);
    const cols = arbre.branches.map((t, i) => ({
        tour: Number(t.tour) || i + 1,
        etat: t.juge ? 'joue' : 'encours',
        noeuds: (t.branches || []).map(b => ({
            victoires: Number(b.victoires) || 0,
            eleves: Number(b.eleves) || 0
        }))
    }));
    // LES TOURS À VENIR : chaque branche se partage en deux, sans dépasser une
    // branche par duel possible. Le nombre d'élèves n'est pas encore connu.
    let avant = cols.length ? cols[cols.length - 1].noeuds.length : 1;
    for (let t = cols.length + 1; t <= tours; t++) {
        const n = Math.max(1, Math.min(avant * 2, Math.floor(joueurs / 2) || 1));
        cols.push({ tour: t, etat: 'avenir', noeuds: Array.from({ length: n }, () => ({ victoires: null, eleves: null })) });
        avant = n;
    }
    return cols;
}

/** « 4 élèves », « 1 élève » — et rien quand on ne le sait pas encore. */
export function eleves(n) {
    if (n === null || n === undefined) return '';
    return `${n} élève${n > 1 ? 's' : ''}`;
}

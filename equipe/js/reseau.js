// PARLER AU PETIT SERVEUR DU DOSSIER.
//
// TOUT PASSE EN POST, même la lecture : le service worker du site met en cache
// ce qu'il voit passer en GET, et une partie en cours n'est pas une chose qu'on
// relit dans un cache.

export class Refus extends Error {
    constructor(code, message) { super(message); this.code = code; }
}

export async function appeler(ordre, corps = {}) {
    let rep;
    try {
        rep = await fetch('serveur.php', {
            method: 'POST', cache: 'no-store',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ordre, ...corps })
        });
    } catch {
        throw new Refus('reseau', 'Pas de réseau. Je réessaie.');
    }
    let d = null;
    try { d = await rep.json(); } catch { /* une page d'erreur de l'hébergeur, pas du JSON */ }
    if (!d) throw new Refus('serveur', 'Le mode classe a besoin du site : cette page est ouverte sans son serveur.');
    if (!rep.ok) throw new Refus(d.erreur || 'serveur', d.message || 'Le serveur a refusé.');
    return d;
}

/**
 * Une boucle qui n'empile jamais deux demandes, et qui ralentit quand ça échoue.
 * @returns {{ vite:()=>void, arreter:()=>void }}
 */
export function boucle(faire, pas = 1500) {
    let vivant = true;
    let minuteur = 0;
    let echecs = 0;
    let occupe = false;
    const tour = async () => {
        clearTimeout(minuteur);
        if (!vivant || occupe) return;
        occupe = true;
        try { await faire(); echecs = 0; } catch { echecs = Math.min(echecs + 1, 5); }
        occupe = false;
        // UN PEU DE DÉSORDRE DANS LE BATTEMENT : trente tablettes lancées au même
        // clic demanderaient sinon toutes à la même milliseconde.
        if (vivant) minuteur = setTimeout(tour, pas * (1 + echecs) * (0.85 + Math.random() * 0.3));
    };
    tour();
    return { vite: tour, arreter() { vivant = false; clearTimeout(minuteur); } };
}

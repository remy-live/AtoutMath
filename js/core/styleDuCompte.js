// LE STYLE DU PROFESSEUR SUIT SON COMPTE, PAS SON APPAREIL (remarque 291).
//
// Rémy : « l'utilisateur décidera (et il faut que ça se sauvegarde) ». Rangé dans
// le navigateur, son choix tenait d'un jour à l'autre — mais pas du Mac de la
// maison au PC du collège, ni après un nettoyage de l'historique. Le serveur le
// garde donc avec son compte.
//
// LE NAVIGATEUR RESTE LE PREMIER LU : la page naît avec le style, sans attendre
// une réponse. Le serveur ne sert qu'à dire « tu en as choisi un autre ailleurs ».
//
// UN CHOIX FAIT SANS RÉSEAU N'EST PAS PERDU. On note À QUI il est en attendant
// que le serveur l'ait reçu : sur un poste partagé, le choix d'un collègue ne
// doit pas partir sur le compte du suivant.

import { CLES, styleConnu } from './affichage.js';
import { auServeur } from './espaceProf.js';
import { jetonProf } from './verrouProf.js';

/** À qui est le choix que le serveur n'a pas encore reçu. */
export const CLE_ATTENTE = 'atoutmath-style-prof-attente';

const moi = (j) => (j && j.token ? String(j.token).split('.')[0] : '');

/**
 * @param {object} o
 * @param {Storage} o.rangement
 * @param {Function} [o.appeler]  `auServeur`, ou celui d'une épreuve
 * @param {Function} [o.jeton]    `jetonProf`, ou celui d'une épreuve
 */
export function styleDuCompte({ rangement, appeler = auServeur, jeton = jetonProf }) {
    const lire = (c) => { try { return rangement.getItem(c) || ''; } catch (e) { return ''; } };
    const ecrire = (c, v) => { try { if (v) rangement.setItem(c, v); else rangement.removeItem(c); } catch (e) { /* privé */ } };
    const ici = () => (styleConnu(lire(CLES.style)) || { id: '' }).id;
    // LE DERNIER CHOIX GAGNE. Une réponse partie avant lui ne doit ni l'effacer,
    // ni le déclarer enregistré.
    let tour = 0;

    /** Envoyer le choix rangé ici. Rend `true` si le serveur l'a reçu. */
    async function garder() {
        const j = jeton();
        if (!j) return false;
        const mien = ++tour;
        ecrire(CLE_ATTENTE, moi(j));
        const r = await appeler('/teacher/style', { style: ici() });
        if (!r || r.erreur) return false;
        if (mien === tour) ecrire(CLE_ATTENTE, '');
        return true;
    }

    /** Relire celui du compte. Rend l'identifiant à poser, ou `null` s'il n'y a rien à changer. */
    async function relire() {
        const j = jeton();
        if (!j) return null;
        if (lire(CLE_ATTENTE) === moi(j)) { await garder(); return null; }
        const mien = tour;
        const r = await appeler('/teacher/style', {});
        if (!r || r.erreur || typeof r.style !== 'string' || mien !== tour) return null;
        const du = (styleConnu(r.style) || { id: '' }).id;
        if (du === ici()) return null;
        ecrire(CLES.style, du);
        return du;
    }

    return { garder, relire, connecte: () => !!jeton() };
}

// L'ÉLÈVE QUI CLIQUE AU HASARD — le repérer, sans écran. Remarque 165.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 11 décembre : « j'ai des élèves qui font n'importe quoi, ils cliquent au
// hasard, comment on pourrait gérer cela ? ». Aux trois pistes proposées —
// repérer, freiner chez l'élève, prévenir le professeur — : « 1. oui 2. Pause
// de lecture et après on remet en normal et on refait si besoin 3. Très bien ».
//
// ── CE QU'ON APPELLE « AU HASARD » ────────────────────────────────────────
//
// TROIS RÉPONSES FAUSSES D'AFFILÉE, CHACUNE EN MOINS DE DEUX SECONDES. Celui
// qui se trompe en réfléchissant met plus longtemps ; celui qui répond juste
// vite n'a rien à se reprocher — une bonne réponse remet le compte à zéro. Le
// seuil a été proposé à Rémy, qui l'a pris tel quel.
//
// ── CE QU'ON EN FAIT ──────────────────────────────────────────────────────
//
// UNE PAUSE DE LECTURE, PUIS RIEN. Pas d'escalier, pas de clavier imposé, pas de
// note retirée : Rémy a choisi « après on remet en normal et on refait si
// besoin ». Le compte repart de zéro après chaque pause ; trois nouvelles
// réponses éclair en déclenchent une autre.
//
// LES JEUX DE RAPIDITÉ N'EN SONT PAS : le défi de la classe vit hors du meneur
// de séance, et une étape chronométrée est exclue par le meneur lui-même (voir
// `guetterLeHasard`, runner.js). Là, répondre vite est la consigne.

/** Une réponse plus rapide que cela, et fausse, compte dans la rafale. */
export const SEUIL_MS = 2000;
/** Autant de réponses éclair et fausses à la suite déclenchent la pause. */
export const RAFALE = 3;
/** La pause de lecture, en secondes. */
export const PAUSE_S = 5;
/** Le professeur voit la marque pendant ce temps après la dernière pause. */
export const RECENT_S = 10 * 60;

export function guetteur() {
    return { serie: 0 };
}

/**
 * NOTE UNE RÉPONSE ; rend vrai quand elle complète une rafale.
 *
 * Une réponse sans durée connue (un jeu, une ancienne version) ne compte ni
 * pour ni contre : on ne juge pas ce qu'on n'a pas mesuré.
 *
 * @param {{serie:number}} g
 * @param {{correct:boolean, msElapsed:number}} r
 */
export function noterReponse(g, r) {
    if (!r) return false;
    // UNE BONNE RÉPONSE QUI NE PROUVE RIEN NE REMET PAS LE COMPTE À ZÉRO.
    //
    // MESURÉ par tools/sondeClicsAuHasard.mjs : après une réponse fausse, le
    // QCM retire la proposition ; à deux propositions il n'en reste qu'UNE,
    // que l'élève touche forcément. La première règle (« une bonne réponse
    // remet à zéro ») ne repérait donc JAMAIS celui qui clique au hasard :
    // faux, juste par élimination, faux, juste… Seule une bonne réponse du
    // PREMIER coup, sans élimination, efface la série.
    if (r.correct) {
        if (!r.parElimination && !Number(r.attemptIndex)) g.serie = 0;
        return false;
    }
    const ms = Number(r.msElapsed);
    if (!Number.isFinite(ms) || ms <= 0 || ms >= SEUIL_MS) {
        g.serie = 0;
        return false;
    }
    g.serie++;
    if (g.serie >= RAFALE) {
        g.serie = 0;
        return true;
    }
    return false;
}

/**
 * CLIQUE-T-IL AU HASARD, EN CE MOMENT ?
 *
 * Lu sur l'avancement que le serveur rend au direct (`pauses`,
 * `dernierePause`). `null` quand rien de récent.
 *
 * @param {object} eleve       une ligne du direct
 * @param {number} maintenant  l'heure du serveur, en SECONDES
 * @returns {{pauses:number, depuis:number}|null}
 */
export function cliqueAuHasard(eleve, maintenant) {
    const av = eleve && eleve.avancement;
    if (!av || !av.dernierePause) return null;
    const depuis = Math.round(Number(maintenant) - av.dernierePause / 1000);
    if (!Number.isFinite(depuis) || depuis > RECENT_S) return null;
    return { pauses: Number(av.pauses) || 1, depuis: Math.max(0, depuis) };
}

/** « Inès et Tom cliquent au hasard. » — pour la bande d'alertes, ou rien. */
export function direLesHasards(eleves, maintenant) {
    const qui = (eleves || []).filter(e => cliqueAuHasard(e, maintenant));
    if (!qui.length) return '';
    const noms = qui.slice(0, 4).map(e => e.prenom || '?');
    const reste = qui.length - noms.length;
    const liste = noms.length > 1
        ? `${noms.slice(0, -1).join(', ')} et ${noms[noms.length - 1]}` : noms[0];
    return `${liste}${reste > 0 ? ` et ${reste} autre${reste > 1 ? 's' : ''}` : ''} `
        + `${qui.length > 1 ? 'cliquent' : 'clique'} au hasard : une pause de lecture `
        + `${qui.length > 1 ? 'leur a été imposée' : 'lui a été imposée'}.`;
}

// LES SORTIES DE PAGE — l'élève change d'onglet ou quitte la page pendant la
// séance (remarque 225).
//
// Rémy, sur une phrase lue ailleurs : « L'élève est prévenu dès le départ : s'il
// change d'onglet ou quitte la page, son enseignant le verra. C'est possible
// ça ? » — puis, les limites dites : « tu le mets en option ».
//
// UNE OPTION, ÉTEINTE PAR DÉFAUT (`policy.surveillerOnglet`, « Mode & barème »).
// En entraînement, l'élève qui va relire sa leçon dans un autre onglet ne fait
// rien de mal ; c'est au professeur de décider quand cela compte.
//
// CE QU'ON SAIT, ET CE QU'ON NE SAIT PAS. Le navigateur dit à la page qu'elle
// passe derrière (`visibilitychange`) ou qu'elle perd la main au profit d'une
// autre fenêtre (`blur`). Il ne dit jamais ce que l'élève fait ailleurs, et il
// ne voit ni le téléphone sous la table ni une seconde fenêtre qu'on regarde
// sans cliquer. Le professeur lit donc un INDICE — « 3 sorties, 1 min 40 » —,
// jamais une preuve.
//
// MOINS DE DEUX SECONDES NE COMPTENT PAS. Une notification qui vole la main
// une demi-seconde, un clic sur la barre du navigateur : ce ne sont pas des
// sorties, et les compter ferait mentir le direct sur les élèves sages.
//
// LE CALCUL EST PUR (`sortir`, `revenir`, `direLesSorties`) et s'éprouve sous
// Node ; `surveillerLesSorties` seul touche au navigateur.

export const SEUIL_MS = 2000;

/** Personne n'est sorti : l'état de départ d'une séance. */
export function etatDesSorties() {
    return { depuis: null };
}

/** La page passe derrière, ou perd la main. Une sortie déjà ouverte reste la même. */
export function sortir(etat, t) {
    if (!etat || etat.depuis != null) return etat;
    return { ...etat, depuis: t };
}

/**
 * L'élève revient. Rend `{ etat, ms }` : `ms` est la durée de la sortie quand
 * elle compte (deux secondes au moins), `0` sinon — rien à écrire.
 */
export function revenir(etat, t) {
    if (!etat || etat.depuis == null) return { etat, ms: 0 };
    const ms = Math.max(0, t - etat.depuis);
    return { etat: { ...etat, depuis: null }, ms: ms >= SEUIL_MS ? ms : 0 };
}

/**
 * CE QUE LE PROFESSEUR LIT : « 3 sorties · 1 min 40 hors de la page ».
 * `null` quand personne n'est sorti.
 */
export function direLesSorties(n, secondes) {
    const nb = Math.max(0, Math.round(Number(n) || 0));
    if (!nb) return null;
    const s = Math.max(0, Math.round(Number(secondes) || 0));
    const duree = s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ' ' + String(s % 60).padStart(2, '0') : ''}`;
    return `${nb} sortie${nb > 1 ? 's' : ''} · ${duree} hors de la page`;
}

// ── LE BRANCHEMENT SUR LE NAVIGATEUR ────────────────────────────────────────

const CLE = 'atoutmath.sortieEnCours';
let armee = null;      // { runId, pathId, noter }
let etat = etatDesSorties();

function maintenant() { return Date.now(); }

function partir() {
    if (!armee) return;
    etat = sortir(etat, maintenant());
    // UNE SORTIE QUI NE REVIENT PAS — l'onglet fermé, la page rechargée — se
    // retrouve au retour : on la garde le temps qu'il revienne.
    try { localStorage.setItem(CLE, JSON.stringify({ runId: armee.runId, pathId: armee.pathId, depuis: etat.depuis })); }
    catch (e) { /* navigation privée : on perd celle-là seulement */ }
}

function rentrer() {
    if (!armee) return;
    const r = revenir(etat, maintenant());
    etat = r.etat;
    try { localStorage.removeItem(CLE); } catch (e) { /* idem */ }
    if (r.ms) armee.noter({ runId: armee.runId, pathId: armee.pathId, ms: r.ms });
}

const surVisibilite = () => (document.visibilityState === 'hidden' ? partir() : rentrer());
// LE `blur` ATTEND UN TOUR : un clic dans un jeu fait d'une `iframe` fait
// perdre la main à la fenêtre… pour la donner à la même page. `hasFocus`
// répond vrai dans ce cas, et seulement dans ce cas.
const surFlou = () => setTimeout(() => { if (!document.hasFocus()) partir(); }, 0);
const surRetour = () => { if (document.visibilityState !== 'hidden') rentrer(); };

/**
 * ARMER LA SURVEILLANCE pour une séance. `noter` reçoit chaque sortie qui
 * compte : `{ runId, pathId, ms }` (le meneur l'écrit au journal).
 *
 * Une sortie restée ouverte — page fermée ou rechargée pendant la même
 * séance — est comptée ici, au retour.
 */
export function surveillerLesSorties({ runId, pathId, noter }) {
    arreterLesSorties();
    if (typeof document === 'undefined' || typeof noter !== 'function') return;
    armee = { runId, pathId, noter };
    etat = etatDesSorties();
    try {
        const reste = JSON.parse(localStorage.getItem(CLE) || 'null');
        localStorage.removeItem(CLE);
        if (reste && reste.pathId === pathId && Number.isFinite(reste.depuis)) {
            const r = revenir({ depuis: reste.depuis }, maintenant());
            if (r.ms) noter({ runId, pathId, ms: r.ms });
        }
    } catch (e) { /* rien de gardé */ }
    document.addEventListener('visibilitychange', surVisibilite);
    window.addEventListener('blur', surFlou);
    window.addEventListener('focus', surRetour);
}

/** La séance est finie : on ne regarde plus rien. */
export function arreterLesSorties() {
    if (typeof document === 'undefined' || !armee) { armee = null; return; }
    document.removeEventListener('visibilitychange', surVisibilite);
    window.removeEventListener('blur', surFlou);
    window.removeEventListener('focus', surRetour);
    armee = null;
    etat = etatDesSorties();
}

/** Est-on en train de surveiller ? (pour les sondes et les épreuves) */
export function surveillanceArmee() { return !!armee; }

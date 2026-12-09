// LES RÉGLAGES PAR DÉFAUT — ce que voient les élèves quand rien d'autre n'est imposé.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, remarque 140 : « J'aurais mis aussi les réglages par défaut dans
// réglage sur la fenetre professeur ».
//
// ILS VIVAIENT EN BAS DE « Mes classes », sous les cartes des classes, après
// trois interrupteurs qui ne leur ressemblent pas. Or ce ne sont pas des
// réglages de CLASSE : ce sont les valeurs par défaut de l'écran de TOUS les
// élèves. Leur place est dans le menu « Réglages » de Préparer — l'endroit que
// Rémy a nommé, et celui où l'on règle déjà ce qui vaut pour tout le site
// (chapitres, accès aux jeux, données).
//
// TROIS RÉGLAGES, UN SEUL CHEMIN D'ÉCRITURE. Chacun passe par `enregistrer`,
// qui croit le SERVEUR (la route rend ce qu'elle a écrit) et met le CACHE à
// jour : `reglageSite` lit le cache local, pas la réponse — un réglage écrit
// sans `noterReglagesSite` ne prenait pas sur le poste même où on le posait
// (mesuré, journal du 13 novembre : le serveur disait « kiosque », le
// navigateur relisait « »). Trois copies de ce geste, c'était trois occasions
// d'en oublier la moitié.
//
// CE QUI RESTE DANS « Mes classes » : le catalogue en libre accès,
// l'inscription libre et le signalement. Rémy les y a voulus « au même niveau
// que le catalogue en libre accès », et ils parlent bien de ses classes. Un
// bouton y ouvre cette même fenêtre, pour qui la cherche là.

import { reglagesDuSite } from '../core/espaceProf.js';
import { noterReglagesSite } from '../core/reglagesSite.js';
import { showModal, showToast } from './modal.js';
import { decorsDeLaFamille } from './pathView.js';
import { DESSINS_BOUTONS } from './boutonsReponse.js';

const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const ECRANS = [['', 'Écran normal'], ['kiosque', 'Plein écran, sans le profil']];

/** Une option, cochée si c'est la valeur actuelle. */
const option = (v, mot, actuel) =>
    `<option value="${esc(v)}"${v === actuel ? ' selected' : ''}>${esc(mot)}</option>`;

/**
 * LE DÉCOR DU MOMENT. Les deux familles restent séparées par un `<optgroup>`,
 * comme les deux rangées de l'élève : une fête a une DATE, un monde n'en a pas.
 * La liste vient de `DECORS` (par `decorsDeLaFamille`) — recopiée à la main,
 * elle avait déjà laissé le professeur avec quatre décors quand l'élève en
 * voyait seize.
 */
function decorHtml(r, su) {
    const actuel = (r && r.decorDuMoment) || '';
    const groupes = [['Les fêtes', decorsDeLaFamille('fete')], ['Les mondes', decorsDeLaFamille('monde')]];
    return `
    <section class="rpd-bloc">
        <label class="rpd-ligne">
            <span class="rpd-nom">Le décor du moment</span>
            <select class="cfg-input" data-decor-moment ${su ? '' : 'disabled'}>
                ${option('', '— Aucun décor —', actuel)}
                ${groupes.map(([titre, liste]) => `<optgroup label="${esc(titre)}">${
        liste.map(d => option(d.id, `${d.icon} ${d.label}`, actuel)).join('')}</optgroup>`).join('')}
            </select>
        </label>
        <p class="rpd-note">Il habille le parcours de tous vos élèves, y compris
           les séances déjà données. L'élève peut encore en changer chez lui ; une
           séance qui impose son décor l'emporte.</p>
    </section>`;
}

/**
 * L'ÉCRAN RANGÉ DE L'ÉLÈVE. ON NE PROMET PAS UN VERROU, ET LA PHRASE LE DIT :
 * un navigateur se quitte, aucune page web ne peut l'empêcher. Écrire « l'élève
 * ne peut plus sortir » serait un mensonge qui se découvrirait en classe.
 */
function ecranHtml(r, su) {
    const actuel = (r && r.ecranDeLEleve) || '';
    return `
    <section class="rpd-bloc">
        <label class="rpd-ligne">
            <span class="rpd-nom">L'écran de l'élève</span>
            <select class="cfg-input" data-ecran-eleve ${su ? '' : 'disabled'}>
                ${ECRANS.map(([v, mot]) => option(v, mot, actuel)).join('')}
            </select>
        </label>
        <p class="rpd-note">Plein écran au premier geste, sans l'onglet « Profil ».
           Ce n'est pas un verrou : un navigateur se quitte. Votre écran à vous ne
           change pas.</p>
    </section>`;
}

/**
 * LES BOUTONS DE RÉPONSE (remarque 139). L'APERÇU EST LE VRAI DESSIN : les
 * mêmes classes que dans un exercice, donc la même feuille de style. Le choix
 * s'applique aussitôt à la page du professeur (`reglages_site` →
 * `appliquerBoutonsReponse`), et l'aperçu change sous ses yeux — on ne choisit
 * pas un dessin sur son nom. Trois états : au repos, juste, faux.
 */
function boutonsHtml(r, su) {
    const actuel = (r && r.boutonsReponse) || '';
    const choisi = DESSINS_BOUTONS.find(d => d.valeur === actuel) || DESSINS_BOUTONS[0];
    return `
    <section class="rpd-bloc">
        <label class="rpd-ligne">
            <span class="rpd-nom">Les boutons de réponse</span>
            <select class="cfg-input" data-boutons-reponse ${su ? '' : 'disabled'}>
                ${DESSINS_BOUTONS.map(d => option(d.valeur, d.mot, actuel)).join('')}
            </select>
        </label>
        <div class="ec-boutons-apercu" aria-hidden="true">
            <span class="bubble">42</span>
            <span class="bubble choice--ok">36</span>
            <span class="bubble choice--ko">24</span>
            <span class="prio-btn">un cube</span>
        </div>
        <p class="rpd-note" data-boutons-dit>${esc(choisi.dit)}</p>
    </section>`;
}

/** Le contenu de la fenêtre. `r === null` : le serveur n'a pas encore répondu. */
export function reglagesParDefautHtml(r, erreur = '') {
    const su = !!r;
    const etat = erreur
        ? `<p class="rpd-etat rpd-etat--erreur">${esc(erreur)}</p>`
        : (su ? '' : '<p class="rpd-etat">On demande au serveur…</p>');
    return `
    <div class="rpd">
        <p class="rpd-chapeau">Ce que voient vos élèves quand rien d'autre n'est
           imposé. Valable pour toutes vos classes.</p>
        ${etat}
        ${decorHtml(r, su)}
        ${ecranHtml(r, su)}
        ${boutonsHtml(r, su)}
    </div>`;
}

/**
 * OUVRE LA FENÊTRE, lit les réglages au serveur, et branche les trois menus.
 * @returns {Promise<{close: Function, element: HTMLElement}>}
 */
export async function ouvrirReglagesParDefaut() {
    const fen = showModal('Réglages par défaut', reglagesParDefautHtml(null), { width: '560px' });
    const corps = () => fen.element.querySelector('.rpd');
    let reglages = null;

    const redessiner = (erreur = '') => {
        const c = corps();
        if (c) c.outerHTML = reglagesParDefautHtml(reglages, erreur);
    };

    /** LE SEUL CHEMIN D'ÉCRITURE : serveur, puis cache, puis la page. */
    const enregistrer = async (changement) => {
        const r = await reglagesDuSite(changement);
        if (r.erreur) { showToast(r.erreur, 'error'); return null; }
        reglages = r.reglages || reglages;
        noterReglagesSite(reglages);
        return reglages;
    };

    fen.element.addEventListener('change', async (e) => {
        const decor = e.target.closest('[data-decor-moment]');
        if (decor) {
            const choisi = decor.value;
            if (!(await enregistrer({ decorDuMoment: choisi }))) return;
            showToast(choisi
                ? 'Décor du moment posé. Vos élèves le verront à leur prochaine ouverture.'
                : 'Décor retiré : les parcours reprennent les couleurs du logiciel.', 'success');
            return;
        }
        const ecran = e.target.closest('[data-ecran-eleve]');
        if (ecran) {
            if (!(await enregistrer({ ecranDeLEleve: ecran.value }))) return;
            // ON L'APPLIQUE AUSSI SUR CE POSTE : le professeur doit voir que son
            // geste a pris — et `modeKiosque` ne s'applique jamais à lui.
            import('./ecranDeLEleve.js').then(m => m.appliquerEcranDeLEleve()).catch(() => {});
            showToast(ecran.value === 'kiosque'
                ? 'Les élèves travailleront en plein écran, sans le profil.'
                : 'Les élèves retrouvent leur écran habituel.', 'success');
            return;
        }
        const boutons = e.target.closest('[data-boutons-reponse]');
        if (boutons) {
            if (!(await enregistrer({ boutonsReponse: boutons.value }))) return;
            const pris = (reglages && reglages.boutonsReponse) || '';
            const d = DESSINS_BOUTONS.find(x => x.valeur === pris) || DESSINS_BOUTONS[0];
            const dit = fen.element.querySelector('[data-boutons-dit]');
            if (dit) dit.textContent = d.dit;
            showToast(`Boutons de réponse : ${d.mot.toLowerCase()}. Vos élèves les verront à leur prochain exercice.`,
                'success');
        }
    });

    const r = await reglagesDuSite();
    if (r.erreur || !r.reglages) {
        // SANS SERVEUR, CES RÉGLAGES N'EXISTENT PAS : ils valent pour les écrans
        // des élèves, qui ne les apprennent que de lui. On le dit, plutôt que
        // de laisser des menus qui ne mènent nulle part.
        redessiner(r.erreur
            ? `Ces réglages vivent sur votre serveur : ${r.erreur}`
            : 'Ces réglages vivent sur votre serveur, qui n\'a pas répondu.');
        return fen;
    }
    reglages = r.reglages;
    noterReglagesSite(reglages);
    redessiner();
    return fen;
}

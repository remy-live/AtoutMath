// LA SORTIE D'UN JEU DE CLASSE — un bouton qu'on voit, et une seconde chance.
//
// RÉMY, 18 décembre : « on ne peut pas quitter la course », puis « je n'ai pas
// vu le bouton quitter la course, peut-être trop discret », et « revérifie
// pour les jeux ». Mesuré en relisant chaque écran :
//   · le Sprint avait un « Quitter la course » gris sur fond de nuit, en
//     petits caractères — il existait, personne ne le voyait ;
//   · MultiKart et Star Multi n'en avaient AUCUN pendant la partie : seul le
//     bouton de l'écran de fin fermait le jeu ;
//   · le Plateau n'avait qu'une croix « × » grise dans son bandeau ;
//   · le tutoriel du Plateau n'en avait pas du tout.
//
// D'OÙ CE MODULE, UN SEUL POUR TOUS : la même pastille blanche à bord rouge,
// au même endroit, avec le même mot. Un élève qui l'a trouvée dans un jeu la
// retrouve dans les autres.
//
// ET UNE SECONDE CHANCE, PARCE QU'ON NE REVIENT PAS : une partie quittée ne se
// rouvre pas sur cette ardoise (`dejaJoue`, dans jeuDeClasseUI.js) — sans
// quoi elle se rouvrirait toute seule au battement suivant. Un doigt qui frôle
// le bouton en pleine course ne doit pas coûter la partie. Le premier appui
// demande « Tu ne pourras pas revenir », le second sort.
//
// PAS DE `showConfirm` : la fenêtre du site vit à z-index 100 000, le voile
// des jeux à 2 147 479 000 ; elle s'ouvrirait DERRIÈRE le jeu, invisible. La
// question se pose donc dans la pastille elle-même.

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/**
 * Pose la sortie dans le voile d'un jeu.
 * @param {HTMLElement} hote      le voile plein écran du jeu
 * @param {() => void} quitter    ce qui ferme le jeu
 * @param {object} [o]
 * @param {string} [o.mot]        « Quitter la course », « Quitter la partie »…
 * @param {'haut'|'milieu'} [o.ou] « milieu » quand le haut est pris par le jeu
 * @param {boolean} [o.sansQuestion] le tutoriel : rien à perdre, on sort tout de suite
 */
export function poserLaSortie(hote, quitter, o = {}) {
    let mot = o.mot || 'Quitter la partie';
    let sansQuestion = !!o.sansQuestion;
    let fini = false;
    const el = document.createElement('div');
    el.className = `jdc-sortie${o.ou === 'milieu' ? ' jdc-sortie--milieu' : ''}`;
    el.dataset.jdcSortie = '';
    let minuteur = null;
    const repos = () => {
        clearTimeout(minuteur);
        el.innerHTML = `<button type="button" class="jdc-sortie-btn${fini ? ' jdc-sortie-btn--fini' : ''}" data-jdc-quitter>${fini ? '✓' : '✕'} ${esc(mot)}</button>`;
    };
    const demander = () => {
        el.innerHTML = `<span class="jdc-sortie-question">Tu ne pourras pas revenir dans cette partie.</span>
            <button type="button" class="jdc-sortie-btn jdc-sortie-btn--oui" data-jdc-oui>Quitter</button>
            <button type="button" class="jdc-sortie-btn jdc-sortie-btn--non" data-jdc-non>Rester</button>`;
        // SANS RÉPONSE, LA QUESTION S'EFFACE : elle ne doit pas rester posée
        // sur le jeu le reste de la partie.
        clearTimeout(minuteur);
        minuteur = setTimeout(repos, 6000);
    };
    el.addEventListener('click', (e) => {
        if (e.target.closest('[data-jdc-quitter]')) {
            if (sansQuestion) { clearTimeout(minuteur); quitter(); } else demander();
        } else if (e.target.closest('[data-jdc-oui]')) {
            clearTimeout(minuteur);
            quitter();
        } else if (e.target.closest('[data-jdc-non]')) {
            repos();
        }
    });
    // LE JEU ÉCOUTE LE CLAVIER ET LE DOIGT SUR TOUT LE VOILE : un appui sur la
    // pastille ne doit pas aussi tourner le kart ou tirer une bulle.
    for (const t of ['pointerdown', 'touchstart', 'mousedown']) {
        el.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
    }
    repos();
    hote.appendChild(el);
    return {
        el,
        /**
         * LA PARTIE EST FINIE : la sortie ne demande plus rien. Mesuré avant
         * (remarque 230) : à l'écran de fin du Plateau, le seul bouton était
         * « ✕ Quitter la partie », qui demandait encore « Tu ne pourras pas
         * revenir » — une partie terminée. Elle dit maintenant où l'on va.
         */
        finir(nouveau = 'Reprendre mon travail') {
            if (fini) return;
            fini = true;
            sansQuestion = true;
            mot = nouveau;
            repos();
        }
    };
}

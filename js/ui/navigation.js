import { exercices, domaines, filterByStatus, statusOf, estADeux, seJoueAussiADeux, STATUS, STATUS_LABELS } from '../data/catalog.js';
import { TAGS } from '../data/tags.js';
import { clearEngines } from '../core/timers.js';
import { destroyAllDemoCursors } from '../core/demoPointer.js';
import { accessOf, lockLabel, isGame } from '../core/gameAccess.js';
import { state } from '../core/state.js';
import { launchPreview, openGameLayer } from '../games/engine.js';
import { chercher, decouper, normaliser } from '../core/recherche.js';
import { CHAPITRES, SANS_EXERCICE } from '../data/chapitres.js';
import { estJeuCatalogue } from '../core/revue.js';
import { cheminsDe, modeRangement, setModeRangement, RANGEMENTS, HORS_CHAPITRE, familleSiNumerote }
    from '../core/rangement.js';
import { ficheDe } from './rechercheUI.js';
import { plusSvg } from './icones.js';
import { dansLaZoneDeDepot } from './zoneDeDepotParcours.js';
import { montrerApercu, fermerApercu, laisserPartir, retenir, glissementEnCours } from './apercuTiroir.js';
import { pendantLeGlissement, arreterLeDefilement, brancherDefilementGlisse }
    from './defilementGlisse.js';

/** Un nom de chapitre posé dans du HTML : il vient des données, on l'échappe quand même. */
const escapeHtmlNav = (t) => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// L'APERÇU DU CATALOGUE VIT DANS SON PROPRE MODULE.
//
// Il ne s'agit plus d'une vignette qui suit la souris : elle s'épingle, elle se
// ferme, et elle se taille sur le jeu qu'elle montre. Trois règles qui tiennent
// ensemble et qu'on relit d'un bloc — voir `apercuTiroir.js`.

export function createLibraryItem(exo, { horsDossier = false } = {}) {
    const item = document.createElement('div');
    item.className = 'exo-list-item';
    // CETTE LIGNE SE PREND AU CLAVIER, depuis le champ de recherche : ↓ y entre,
    // les flèches la parcourent, Entrée l'ajoute. Rémy : « quand on appuie sur
    // entrée il faudrait que la liste arrive dans l'arbre en dessous ».
    //
    // `tabIndex = -1` ET PAS 0 : le focus se donne par programme, mais la ligne
    // n'entre pas dans l'ordre de tabulation. À 217 exercices, elle y mettrait
    // 217 arrêts entre le champ de recherche et le reste de la page.
    item.tabIndex = -1;
    // L'identifiant voyage sur la ligne : le clavier retrouve l'exercice sans
    // qu'on ait à garder une table en mémoire, qui se périmerait à la frappe
    // suivante puisque la liste est redessinée en entier.
    item.dataset.exo = exo.id;
    // La mise en page vit dans la feuille de style, et pas ici : une hauteur de
    // rangee fixee en CSS que quatre styles en ligne contredisent ne tient pas.

    // Œil d'aperçu : sur un écran tactile, il n'y a ni survol ni appui long
    // fiable — ce bouton est le seul moyen de voir l'exercice avant de
    // l'ajouter au parcours.
    const btnEye = document.createElement('button');
    btnEye.className = 'teacher-only exo-item-eye';
    btnEye.title = `Aperçu de ${exo.title}`;
    btnEye.setAttribute('aria-label', `Aperçu de ${exo.title}`);
    btnEye.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor"
        stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
    btnEye.onclick = (e) => {
        e.stopPropagation();
        if (!state.isTeacherMode) return;
        fermerApercu({ force: true });
        openGameLayer(exo, true);
    };
    item.appendChild(btnEye);

    // UN CADEAU SUR LES JEUX. Rémy : « si c'est un jeu récompense, dans la
    // liste des exercices que l'on drag, on voit un cadeau ». Un jeu du
    // catalogue — une activité sans générateur, donc rien à corriger — est le
    // seul candidat à devenir une récompense de fin de parcours ; le professeur
    // doit pouvoir les repérer dans une liste de deux cents lignes sans les
    // ouvrir un par un.
    if (estJeuCatalogue(exo)) {
        const cadeau = document.createElement('span');
        cadeau.className = 'nav-item-cadeau';
        cadeau.textContent = '🎁';
        cadeau.title = 'Un jeu : il peut servir de récompense dans un parcours.';
        cadeau.setAttribute('aria-hidden', 'true');
        item.appendChild(cadeau);
    }

    // « 8. » TOUT SEUL NE DIT RIEN QUAND LA LIGNE EST HORS DE SON DOSSIER.
    //
    // Rémy, devant les résultats de recherche : « pourquoi j'ai des noms
    // d'exercices avec un numéro devant du genre 8. Diviser et le ... ».
    //
    // Le numéro est un RANG dans une échelle — douze barreaux pour les
    // fractions, huit pour les racines —, et jusqu'ici c'était le dossier
    // au-dessus qui disait laquelle. La recherche, elle, affiche à plat : la
    // ligne doit alors le dire elle-même.
    //
    // SEULEMENT HORS DU DOSSIER, ET C'EST LA VUE QUI LE DÉCLARE. Sous un
    // dossier qui s'appelle déjà « Fractions », douze lignes « Fractions · »
    // ajouteraient du bruit là où la réponse est déjà à l'écran. On ne le
    // devine pas depuis l'état de la recherche : la vue à plat le dit.
    //
    // ELLE SE POSE AU-DESSUS DU TITRE, ET C'EST UNE MESURE QUI L'A DÉCIDÉ.
    // Côte à côte sur la même ligne, « Racines carrées · » prenait 93 px des
    // 269 que fait la colonne du professeur : il restait 90 px de titre, et
    // « 5. Multiplier deux racines » y perdait son premier mot — on aurait
    // répondu « huitième DE QUOI » en retirant « huitième QUOI ». La hauteur,
    // elle, était libre : la rangée fait 44 px pour une seule ligne de 15.
    // C'est d'ailleurs ce que fait déjà l'autre liste du logiciel, celle de
    // « Choisir un exercice » : le titre, puis son chemin en dessous.
    const famille = horsDossier ? familleSiNumerote(exo) : '';
    let pile = null;
    if (famille) {
        pile = document.createElement('span');
        pile.className = 'exo-item-texte';
        const fam = document.createElement('span');
        fam.className = 'nav-item-famille';
        fam.textContent = famille;
        // Pas d'`aria-hidden` : c'est le mot qui répond à la question, et le
        // lecteur d'écran annonce donc « Racines carrées, 8. Diviser… ».
        pile.appendChild(fam);
        item.appendChild(pile);
    }

    // LE TITRE SE COUPE, ET RESTE LISIBLE AUTREMENT. Un titre de 47 caracteres
    // dans une colonne de 320 px tenait sur deux lignes ; l'infobulle et
    // l'apercu epingle le rendent en entier quand on en a besoin.
    const titleSpan = document.createElement('span');
    titleSpan.className = 'exo-item-titre';
    // LE GRAS MARQUE CE QU'ON VIENT DE TAPER, et l'œil retrouve sa saisie dans
    // la ligne sans relire le titre entier. C'est la seconde chose que faisait
    // la boîte flottante de suggestions et que la liste ne faisait pas — la
    // première étant le classement. Les deux sont ici maintenant ; la boîte
    // n'avait plus rien à elle.
    //
    // `decouper` rend le titre d'ORIGINE, accents compris : il compare sur la
    // forme sans accents mais ne rend jamais « Geometrie » à l'écran.
    const q = (state.searchQuery || '').trim();
    if (q) {
        titleSpan.innerHTML = decouper(exo.title, q)
            .map((m) => m.fort ? `<b>${echapper(m.texte)}</b>` : echapper(m.texte)).join('');
    } else {
        titleSpan.textContent = exo.title;
    }
    titleSpan.title = exo.title;
    // Dans la pile quand il y a une famille, directement sur la ligne sinon :
    // une rangée sans famille garde EXACTEMENT la structure qu'elle avait.
    (pile || item).appendChild(titleSpan);

    const btnAdd = document.createElement('button');
    // UN « PLUS » DESSINÉ, et non ➕ : l'émoji est un carré de couleur dont la
    // forme change d'un appareil à l'autre, posé à côté des pastilles au trait
    // de la même ligne (balayage de décembre, ligne E8). Il prend la couleur
    // du texte, donc celle du thème.
    btnAdd.innerHTML = plusSvg(18);
    btnAdd.className = 'teacher-only';
    btnAdd.title = 'Ajouter au parcours';
    btnAdd.setAttribute('aria-label', `Ajouter ${exo.title} au parcours`);
    btnAdd.style.background = 'none';
    btnAdd.style.border = 'none';
    btnAdd.style.cursor = 'pointer';
    btnAdd.style.fontSize = '1.2rem';
    btnAdd.style.color = 'var(--primary-texte)';
    btnAdd.style.display = 'inline-flex';
    btnAdd.style.alignItems = 'center';
    btnAdd.style.justifyContent = 'center';

    btnAdd.onclick = (e) => {
        e.stopPropagation();
        if (!state.isTeacherMode) return;
        // Une étape est une référence à l'exercice, pas une copie de celui-ci.
        // UN CLIC, UN AVIS.
        //
        // Il y en avait DEUX, qui disaient la même chose à une seconde
        // d'intervalle : celui-ci (« « X » ajouté au parcours ») et celui que
        // `addStep` pose lui-même (« X ajouté — clique dessus pour le
        // régler. »). MESURÉ : trois ajouts de suite empilaient six avis sur
        // 314 pixels de haut, qui recouvraient la colonne du parcours — le
        // professeur venait d'ajouter trois exercices et ne pouvait plus
        // relire ce qu'il avait fait.
        //
        // C'est celui d'`addStep` qu'on garde : il dit le GESTE suivant, pas
        // seulement le fait. Et il paraît sur téléphone comme ailleurs, donc
        // la raison d'être de celui-ci — « sur téléphone la colonne est hors
        // de vue, sans retour l'ajout semble muet » — reste servie.
        import('./builder.js').then(module => module.addStep(exo.id));
    };
    item.appendChild(btnAdd);

    // Interaction Éditeur vs Élève
    item.draggable = true;
    // Le défilement pendant le glissement se branche sur le DOCUMENT, une fois
    // pour toutes : l'API HTML5 n'envoie `dragover` qu'aux éléments qui
    // l'acceptent, et l'on veut défiler où que le curseur passe.
    brancherDefilementGlisse();
    item.ondragstart = (e) => {
        if(!state.isTeacherMode) { e.preventDefault(); return; }
        e.dataTransfer.setData('text/plain', exo.id);
        // DÉSARMER LE MINUTEUR, PAS SEULEMENT FERMER. `fermerApercu` ne fermait
        // rien du tout — la vignette n'était pas encore ouverte — et le minuteur
        // de survol, lui, continuait de courir : il l'ouvrait à 500 ms, en plein
        // glisser, par-dessus la colonne où l'on voulait déposer. Voir
        // `glissementEnCours`, qui raconte la suite.
        clearTimeout(hoverTimer);
        glissementEnCours(true);
    };

    // PENDANT UN GLISSER, LE NAVIGATEUR SE TAIT. Ni `mouseleave` ni `mouseenter`
    // n'arrivent tant que le geste dure ; `dragend`, lui, arrive toujours — que
    // l'on ait déposé ou renoncé. C'est donc lui qui rend l'aperçu au survol.
    item.ondragend = () => { glissementEnCours(false); };

    // PAS D'APERÇU AU DOIGT DEPUIS LA BIBLIOTHÈQUE. Un appui d'une demi-seconde
    // — un doigt qui s'attarde, un défilement qui démarre avant que `touchmove`
    // ne parte — ouvrait l'aperçu plein écran sans que le professeur ait rien
    // demandé. Sur tablette, l'aperçu se demande dans la grille, par l'œil puis
    // le bouton lecture de la carte. Le geste du doigt sert maintenant à autre
    // chose, juste en dessous.
    //
    // Glisser-déposer AU DOIGT vers le parcours : l'API HTML5 ci-dessus ne
    // fonctionne qu'à la souris. Sur tablette, on refait le geste avec les
    // Pointer Events — fantôme sous le doigt, dépôt sur la colonne du milieu.
    enableTouchDragToPath(item, () => import('./builder.js').then(m => m.addStep(exo.id)));

    // CLIQUER ÉPINGLE L'APERÇU — le geste que le relecteur demandait : « au clic
    // sur la vignette, l'aperçu doit rester actif pour un test rapide ». Une
    // vignette épinglée ne part plus qu'à la croix, et l'on peut y jouer.
    //
    // Côté élève, le clic ouvre le jeu en plein écran : lui n'a pas de parcours
    // à construire, il n'a rien à comparer, il veut jouer.
    item.onclick = () => {
        if (!state.isTeacherMode) { openGameLayer(exo, false); return; }
        if (!matchMedia('(hover: hover)').matches) return;   // au doigt, c'est l'œil
        clearTimeout(hoverTimer);
        montrerApercu(exo, item, { epingler: true });
    };

    // SURVOLER RESTE SURVOLER. Avec 172 exercices au catalogue, remplacer le
    // coup d'œil par un clic transformerait un balayage en 172 clics.
    //
    // Réservé aux pointeurs qui survolent vraiment : une tablette fabrique un
    // `mouseenter` au moment du contact, si bien qu'un simple appui déclenchait
    // la vignette — et `mouseleave` n'arrivant qu'au prochain appui ailleurs,
    // elle restait affichée.
    let hoverTimer;
    item.onmouseenter = () => {
        if (!state.isTeacherMode) return;
        if (!matchMedia('(hover: hover)').matches) return;
        retenir();          // on revient : la sortie en cours est annulée
        // ON DÉSARME AVANT DE RÉARMER. Deux `mouseenter` de suite sans
        // `mouseleave` entre les deux — cela arrive dès qu'un événement est
        // synthétisé, et c'est arrivé sous la sonde — perdaient la poignée du
        // premier minuteur : plus personne ne pouvait l'annuler, et il ouvrait
        // la vignette une demi-seconde plus tard, en dehors de tout survol.
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(() => montrerApercu(exo, item), 500);
    };

    item.onmouseleave = () => {
        clearTimeout(hoverTimer);
        // ON NE FERME PAS SÈCHEMENT : le curseur est peut-être en route vers la
        // vignette, à vingt pixels de là. `laisserPartir` accorde ce temps-là,
        // et ne ferme rien du tout si la vignette est épinglée.
        laisserPartir();
    };

    return item;
}

/**
 * Glisser-déposer tactile d'un exercice vers la colonne du parcours.
 *
 * Un appui long (220 ms) arme le glissement — un doigt qui bouge tout de
 * suite fait défiler la liste, comme d'habitude. Une fois armé, un fantôme
 * suit le doigt et le dépôt sur la colonne du milieu ajoute l'étape.
 */
/**
 * Glisser au doigt vers le parcours.
 *
 * @param {HTMLElement} item
 * @param {Function} auDepot - ce qu'on ajoute une fois lâché sur la colonne.
 *   Une fonction et non un exercice : le même geste sert à déposer un exercice
 *   et à déposer un CHAPITRE ENTIER, et deux implémentations du même
 *   glissement finiraient par ne plus se comporter pareil.
 */
function enableTouchDragToPath(item, auDepot) {
    let armTimer = null;
    let dragging = false;
    let ghost = null;
    let start = null;

    const pathBox = () => document.getElementById('path-container');

    const cleanup = () => {
        clearTimeout(armTimer); armTimer = null;
        dragging = false; start = null;
        arreterLeDefilement();
        if (ghost) { ghost.remove(); ghost = null; }
        const box = pathBox();
        if (box) box.classList.remove('drag-over');
        item.classList.remove('drag-source');
    };

    // `passive: false` obligatoire : c'est le `preventDefault()` sur touchmove
    // qui empêche la liste de défiler PENDANT le glissement — et lui seul.
    item.addEventListener('touchmove', (e) => {
        if (dragging && e.cancelable) e.preventDefault();
    }, { passive: false });

    item.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' || !state.isTeacherMode) return;
        start = { x: e.clientX, y: e.clientY };
        armTimer = setTimeout(() => {
            dragging = true;
            item.classList.add('drag-source');
            const r = item.getBoundingClientRect();
            ghost = item.cloneNode(true);
            ghost.classList.add('drag-ghost');
            ghost.style.width = `${r.width}px`;
            ghost.style.left = `${r.left}px`;
            ghost.style.top = `${r.top}px`;
            document.body.appendChild(ghost);
            if (navigator.vibrate) navigator.vibrate(12);
        }, 220);
    });

    item.addEventListener('pointermove', (e) => {
        if (!start) return;
        const dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (!dragging) {
            // Le doigt est parti avant l'appui long : c'est un défilement.
            if (Math.hypot(dx, dy) > 10) { clearTimeout(armTimer); start = null; }
            return;
        }
        ghost.style.left = `${e.clientX - ghost.offsetWidth / 2}px`;
        ghost.style.top = `${e.clientY - 24}px`;
        // ON FAIT DÉFILER SOUS LE DOIGT. Sans cela, on ne peut déposer que sur
        // ce qui est déjà à l'écran — et comme lâcher DÉPOSE, il faudrait
        // d'abord déposer au mauvais endroit pour aller voir plus loin.
        pendantLeGlissement(e.clientX, e.clientY);
        // LA MÊME ZONE QU'À LA SOURIS, LUE AU MÊME ENDROIT. Elle descend
        // jusqu'au bas de la colonne — Rémy : « sous le cadre qui a les
        // exercices du parcours, ca ne réagit pas quand on glisse un
        // exercice » —, et c'est le CADRE qui s'allume, lui qui reste « tel
        // quel ». Comparer au cadre ici rendrait au doigt le défaut qu'on
        // vient de corriger à la souris.
        const box = pathBox();
        if (box) box.classList.toggle('drag-over', dansLaZoneDeDepot(e.clientX, e.clientY));
    });

    const finish = (e) => {
        if (dragging && dansLaZoneDeDepot(e.clientX, e.clientY)) auDepot();
        cleanup();
    };
    item.addEventListener('pointerup', finish);
    item.addEventListener('pointercancel', cleanup);
}

/**
 * Pastille d'état, affichée uniquement quand elle apprend quelque chose :
 * en mode professeur, ou quand un filtre d'état est actif. Un élève n'a pas
 * à savoir qu'un exercice est « validé ».
 */
function statusBadge(exo) {
    const s = statusOf(exo);
    const utile = state.isTeacherMode || (state.catalogFilter && state.catalogFilter !== 'tout');
    if (!utile || s === STATUS.VALIDE) return '';
    return `<span class="tag tag-btn tag-status tag-status--${s}">${STATUS_LABELS[s]}</span>`;
}

/**
 * LA RECHERCHE NE FILTRE PLUS SEULEMENT, ELLE CLASSE.
 *
 * ─────────────────────────────────────────────────────────────────────────
 *
 * MESURÉ AVANT (tools/leTrajetDuProf.mjs) : en tapant « addition », les trois
 * premières lignes du catalogue étaient « Les Nombres des Pharaons », « Le Mot
 * Juste » et « Nombres Relatifs ». Le premier titre contenant le mot arrivait
 * en QUATRIÈME position. Ces trois-là répondent bien — leur consigne parle
 * d'addition — mais un professeur ne lit pas les vingt-sept résultats : il lit
 * les trois premiers et conclut que la recherche ne marche pas.
 *
 * LE CLASSEMENT EXISTAIT DÉJÀ, et c'est bien le problème : il ne servait que
 * la petite liste flottante, celle-là même qui recouvrait cinq lignes du
 * catalogue en montrant les mêmes exercices. Rémy : « quand on appuie sur
 * entrée il faudrait que la liste arrive dans l'arbre en dessous non ». Elle y
 * arrive — il ne lui manquait que l'ordre.
 *
 * L'ENSEMBLE NE CHANGE PAS, SEULEMENT L'ORDRE. `chercher` écarte une fiche dès
 * qu'un mot n'y marque aucun point, ce qui est mot pour mot la règle de
 * `correspond` : les deux gardent les mêmes exercices. On ne risque donc pas
 * de faire disparaître un résultat en le triant — et le compte « 27 sur 217 »
 * reste juste.
 */
function classerParPertinence(list, query) {
    // `chercher` rend l'OBJET FICHE qu'on lui a passé, et `ficheDe` le garde en
    // cache : la même fiche pour le même exercice. La table tient donc sur
    // l'identité, sans avoir à recomparer des identifiants.
    const parFiche = new Map(list.map((e) => [ficheDe(e), e]));
    return chercher([...parFiche.keys()], query, { max: Infinity })
        .map((r) => parFiche.get(r.fiche))
        .filter(Boolean);
}

export function getFilteredExercises() {
    // L'état de publication filtre en premier : un brouillon ne doit
    // apparaître nulle part, pas même dans une recherche.
    let list = filterByStatus(exercices, {
        only: state.catalogFilter,
        teacher: state.isTeacherMode
    });
    if (state.selectedNiveaux && state.selectedNiveaux.length > 0) {
        list = list.filter(e => e.tags.niveaux && e.tags.niveaux.some(n => state.selectedNiveaux.includes(n)));
    }
    if (state.aDeuxSeuls) {
        // LE FILTRE RÉPOND À LA QUESTION DU PROFESSEUR — « je cherche une
        // activité à faire en binôme » — et non à celle de l'élève seul. Il
        // montre donc aussi les six jeux de plateau, qui se jouent à deux sans
        // y être obligés. Cacher le Puissance 4 à qui cherche un jeu pour deux
        // n'aurait aucun sens.
        list = list.filter(e => seJoueAussiADeux(e));
    }
    if (state.searchQuery && state.searchQuery.trim()) {
        list = classerParPertinence(list, state.searchQuery);
    }
    return list;
}

/**
 * TOUT LE CATALOGUE VISIBLE PAR CE RÔLE — avant les filtres du professeur.
 *
 * C'est le dénominateur : « 140 exercices SUR 172 ». Il ne compte pas les
 * brouillons pour un élève, parce qu'ils n'existent pas pour lui.
 */
/** Ce que le professeur a tapé se pose dans du HTML : on l'échappe. */
const echapper = (t) => String(t == null ? '' : t)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function catalogueEntier() {
    return filterByStatus(exercices, {
        only: state.catalogFilter, teacher: state.isTeacherMode
    });
}

/**
 * DIRE CE QUE LES FILTRES GARDENT, ET COMMENT LES DÉFAIRE.
 *
 * ─────────────────────────────────────────────────────────────────────────
 *
 * Rémy : « il faudrait des filtres pour afficher moins d'infos (surtout que
 * puisque tu rajoutes un jeu par jour, ça va vite faire beaucoup) ».
 *
 * MESURÉ. 172 exercices ; l'arbre entièrement déplié fait 9 076 pixels dans
 * une fenêtre de 595 — quinze écrans de défilement. Cocher « 6ème » ramène la
 * liste de 172 à 140 lignes, et RIEN à l'écran ne le dit : ni le nombre, ni le
 * filtre qui l'a fait. Le mot « 6ème » est écrit dans un menu replié.
 *
 * LE VRAI DÉGÂT N'EST PAS DE NE PAS SAVOIR : c'est de chercher. Un filtre coché
 * la semaine dernière et oublié fait chercher un exercice qui est là, et l'on
 * finit par croire qu'il n'existe pas. Une ligne qui dit « 140 sur 172 » et
 * nomme ce qui manque coûte trois centimètres et supprime cette recherche.
 *
 * ET ELLE OFFRE LA SORTIE. « Tout afficher » défait tout d'un geste — le
 * niveau, le duo, la recherche — au lieu de faire rouvrir trois menus.
 */
export function majCompteCatalogue() {
    const el = document.getElementById('catalogue-compte');
    if (!el) return null;

    const total = catalogueEntier().length;
    const gardes = getFilteredExercises().length;

    const niveaux = (state.selectedNiveaux || []).slice();
    const recherche = (state.searchQuery || '').trim();
    const duo = !!state.aDeuxSeuls;
    const actifs = niveaux.length + (recherche ? 1 : 0) + (duo ? 1 : 0);

    // RIEN DE FILTRÉ : on ne dit rien. Un « 172 sur 172 » permanent est du
    // bruit, et l'on cesse de lire une ligne qui ne change jamais.
    if (!actifs) { el.hidden = true; el.innerHTML = ''; return { total, gardes, actifs }; }

    // On NOMME ce qui filtre : « 6ème », « à deux », « “fraction” ». Dire
    // seulement « 3 filtres actifs » obligerait à les rouvrir pour savoir
    // lesquels — c'est-à-dire le geste qu'on veut éviter.
    const quoi = [];
    if (niveaux.length) quoi.push(niveaux.join(', '));
    if (duo) quoi.push('à deux');
    if (recherche) quoi.push(`« ${recherche} »`);

    const mot = gardes > 1 ? 'exercices' : 'exercice';
    el.hidden = false;
    el.innerHTML = `<span class="cat-compte-nb">${gardes} ${mot}</span>`
        + `<span class="cat-compte-sur"> sur ${total}</span>`
        + `<span class="cat-compte-quoi"> · ${quoi.map(echapper).join(' · ')}</span>`
        + ` <button type="button" class="cat-compte-tout" data-tout-afficher>Tout afficher</button>`;

    const bouton = el.querySelector('[data-tout-afficher]');
    if (bouton) bouton.onclick = () => {
        state.selectedNiveaux = [];
        state.aDeuxSeuls = false;
        state.searchQuery = '';
        // Le champ de recherche porte le texte : le vider dans l'état sans le
        // vider à l'écran laisserait un mot écrit qui ne filtre plus rien.
        const champ = document.getElementById('sidebar-search-input');
        if (champ) champ.value = '';
        const croix = document.getElementById('sidebar-search-clear');
        if (croix) croix.hidden = true;
        refreshCatalogViews();
    };
    return { total, gardes, actifs };
}

/** Ce que la recherche doit rafraîchir derrière elle, à chaque frappe. */
export function refreshCatalogViews() {
    initAccordion();
    renderDrilldown();
    initGridFilters();
    majCompteCatalogue();
}

// Un exercice "appartient" au noeud `path` si les premiers segments de son
// chemin correspondent exactement à `path`. Selon la longueur de son chemin,
// il est soit une feuille de ce noeud (chemin.length === path.length), soit
// rangé dans un sous-dossier plus profond (chemin[path.length] donne son nom).
// UN EXERCICE PEUT AVOIR PLUSIEURS CHEMINS. Rangé par domaine il n'en a qu'un,
// mais rangé par chapitre il peut appartenir à deux chapitres — Pythagore aux
// racines carrées et aux triangles rectangles. Les trois fonctions ci-dessous
// raisonnent donc sur une liste de chemins : « au moins un de ses chemins
// passe par ce dossier ».
function matchesPath(exo, path) {
    return cheminsDe(exo).some(ch => path.every((v, i) => ch[i] === v));
}

function getNodeLeaves(filtered, path) {
    return filtered.filter(e =>
        cheminsDe(e).some(ch => ch.length === path.length && path.every((v, i) => ch[i] === v)));
}

function getNodeSubKeys(filtered, path) {
    const clefs = new Set();
    filtered.forEach(e => cheminsDe(e).forEach(ch => {
        if (ch.length > path.length && path.every((v, i) => ch[i] === v)) clefs.add(ch[path.length]);
    }));
    // Deux exceptions à l'ordre alphabétique. Les NIVEAUX suivent la
    // scolarité — CM2 avant la 6ᵉ, et non après la 4ᵉ comme le voudrait
    // l'alphabet. Et « Hors chapitre » ferme la marche : c'est une corbeille à
    // trier, pas un chapitre, elle n'a rien à faire entre « Fractions » et
    // « Ordre ».
    const rangNiveau = Object.values(TAGS.NIVEAU);
    return [...clefs].sort((a, b) => {
        if (a === HORS_CHAPITRE) return 1;
        if (b === HORS_CHAPITRE) return -1;
        const ia = rangNiveau.indexOf(a), ib = rangNiveau.indexOf(b);
        if (ia !== -1 && ib !== -1) return ia - ib;
        return a.localeCompare(b, 'fr');
    });
}

/**
 * LA BASCULE DU RANGEMENT VIT DANS LE FIL D'ARIANE, qui la nomme déjà.
 *
 * Rémy, devant la colonne de gauche : « tu penses pas que ça, ça pourrait être
 * optimisé, ça prend de la place quand même ne code rien ».
 *
 * MESURÉ : 287 px passaient avant le premier exercice sur un écran de 1440 ×
 * 900, soit SIX exercices de 48 px, pour 512 px de catalogue. Or le bandeau
 * gris écrit déjà « Domaines » ou « Chapitres » à la racine : une bande de deux
 * boutons qui répétait cela dix pixels plus haut coûtait 46 px pour ne rien
 * apprendre. Elle est donc devenue une pastille DANS ce bandeau, là où son
 * effet est nommé. Mesuré après : 182 px, deux exercices de plus à l'écran.
 *
 * ELLE NE DIT PAS OÙ L'ON EST, ELLE DIT OÙ L'ON VA. Deux boutons montraient
 * l'état ; une pastille unique doit montrer la DESTINATION, sinon on clique sur
 * « Domaines » en étant déjà dans les domaines. Elle porte donc le nom de
 * l'AUTRE rangement, et la flèche ⇄ dit que c'est un aller-retour.
 *
 * Changer de rangement remet la navigation à la racine : le dossier ouvert
 * — « Numérique › Calcul mental » — n'existe pas dans l'autre rangement, et
 * l'y laisser afficherait une grille vide sans dire pourquoi.
 */
/**
 * LE FIL D'ARIANE, DANS LES DEUX VUES.
 *
 * Il vivait DANS `#view-drilldown` et disparaissait donc en vue « Arbre ».
 * Tant qu'il ne portait qu'un chemin, cela allait : l'arbre n'a pas de dossier
 * ouvert. Depuis qu'il porte la BASCULE DU RANGEMENT, le faire disparaître,
 * c'est rendre un réglage introuvable — et le professeur ne saurait même pas
 * qu'il a existé.
 *
 * @param {boolean} enArbre - vrai en vue « Arbre », où il n'y a rien à remonter
 */
function peindreFil(enArbre) {
    const fil = document.getElementById('breadcrumb');
    const texte = document.getElementById('breadcrumb-text');
    const retour = document.getElementById('btn-back');
    if (!fil) return;
    fil.style.display = 'flex';
    if (enArbre) {
        if (retour) retour.style.display = 'none';
        if (texte) {
            texte.textContent = modeRangement() === RANGEMENTS.CHAPITRE
                ? 'Chapitres' : 'Domaines';
        }
    }
}

/** Le fil reste à l'écran : c'est lui qui porte la bascule. */
function montrerFil() {
    const fil = document.getElementById('breadcrumb');
    if (fil) fil.style.display = 'flex';
}

export function initBasculeRangement() {
    const pastille = document.getElementById('rangement-fil');
    if (!pastille) return;
    const mot = pastille.querySelector('[data-rang-mot]');

    const peindre = () => {
        const vers = modeRangement() === RANGEMENTS.CHAPITRE ? 'Domaines' : 'Chapitres';
        if (mot) mot.textContent = vers;
        pastille.title = `Ranger le catalogue par ${vers.toLowerCase()}`;
        pastille.setAttribute('aria-label', pastille.title);
    };

    pastille.onclick = (e) => {
        // LE FIL D'ARIANE PORTE AUSSI LE BOUTON « RETOUR » : sans cela, un clic
        // sur la pastille remonterait d'un dossier en même temps qu'il change
        // de rangement.
        e.stopPropagation();
        setModeRangement(modeRangement() === RANGEMENTS.CHAPITRE
            ? RANGEMENTS.DOMAINE : RANGEMENTS.CHAPITRE);
        state.navStack = [];
        peindre();
        refreshCatalogViews();
    };

    // Le classement change dans l'écran des chapitres pendant que l'arbre est
    // affiché derrière : il doit suivre, sans quoi le professeur croit que sa
    // case n'a rien fait.
    document.addEventListener('chapitres_updated', () => {
        if (modeRangement() === RANGEMENTS.CHAPITRE) refreshCatalogViews();
    });

    peindre();
}

/**
 * Les exercices d'un dossier, sous-dossiers compris, dans l'ordre du catalogue.
 * C'est ce qu'on ajoute quand on lâche un chapitre entier sur le parcours.
 */
export function exercicesDuDossier(path) {
    return getFilteredExercises().filter(e => matchesPath(e, path));
}

/**
 * GLISSER UN CHAPITRE ENTIER DANS LE PARCOURS.
 *
 * « Je choisis mon chapitre, je le tire dans le parcours, et bam. » Le dossier
 * porte l'information dans un type à part (`text/dossier`) : la colonne du
 * milieu sait ainsi tout de suite qu'on lui donne un lot et non un exercice,
 * et peut demander confirmation avant d'y verser vingt étapes.
 */
function rendreDossierDeposable(sommaire, path) {
    sommaire.draggable = true;
    sommaire.ondragstart = (e) => {
        if (!state.isTeacherMode) { e.preventDefault(); return; }
        // Sans cela, le navigateur remonte au parent et croit qu'on déplace
        // l'exercice sélectionné à l'intérieur du dossier.
        e.stopPropagation();
        e.dataTransfer.setData('text/dossier', path.join(' > '));
        e.dataTransfer.effectAllowed = 'copy';
    };
    enableTouchDragToPath(sommaire, () =>
        import('./builder.js').then(m => m.ajouterLeDossier(path)));
}

export function initAccordion() {
    const acc = document.getElementById('view-accordion');

    // Capture open states before clearing (par chemin complet, quelle que soit la profondeur)
    const openPaths = new Set();
    acc.querySelectorAll('details[open]').forEach(det => {
        if (det.dataset.path) openPaths.add(det.dataset.path);
    });

    acc.innerHTML = '';
    const filtered = getFilteredExercises();

    const renderNode = (container, path) => {
        getNodeLeaves(filtered, path).forEach(exo => container.appendChild(createLibraryItem(exo)));

        getNodeSubKeys(filtered, path).forEach(key => {
            const childPath = [...path, key];
            const pathKey = childPath.join(' > ');
            const det = document.createElement('details');
            det.dataset.path = pathKey;
            if (path.length > 0) det.className = 'sub-details';
            if (openPaths.has(pathKey)) det.open = true;
            det.innerHTML = `<summary><span class="custom-chevron"></span>${key}</summary>`;
            // Sur le clic, et non sur `toggle` : restaurer les dossiers ouverts
            // après un filtrage émet des `toggle` en série, qui feraient
            // dériver le dossier courant sans que personne n'ait rien demandé.
            const sommaire = det.querySelector('summary');
            sommaire.onclick = () => {
                if (det.open) return;   // le clic précède l'ouverture
                state.navStack = childPath.slice();
                syncGridToSidebar();
            };
            rendreDossierDeposable(sommaire, childPath);
            renderNode(det, childPath);
            container.appendChild(det);
        });
    };

    renderNode(acc, []);
}

/**
 * Répercute sur la grille le dossier ouvert à gauche.
 *
 * Sans garde, un clic dans la barre latérale du professeur reconstruirait une
 * grille d'élève masquée — travail inutile qui casserait au passage les
 * aperçus en cours.
 */
export function syncGridToSidebar() {
    const wrapper = document.getElementById('main-wrapper');
    if (!wrapper || wrapper.style.display === 'none' || state.isTeacherMode) return;
    initGridFilters();
}

export function renderDrilldown() {
    const content = document.getElementById('drill-content'); content.innerHTML = '';
    const back = document.getElementById('btn-back'); const bread = document.getElementById('breadcrumb-text');
    const filtered = getFilteredExercises();
    const path = state.navStack;

    // Une recherche montre les exercices EUX-MÊMES, à plat : on tape un nom
    // pour le trouver, pas pour apprendre dans quel dossier il est rangé —
    // sur téléphone, l'ancien comportement donnait un catalogue « vide ».
    if (state.searchQuery && state.searchQuery.trim()) {
        back.style.display = 'none';
        bread.textContent = `${filtered.length} résultat${filtered.length > 1 ? 's' : ''}`;
        // `horsDossier` : c'est LA vue qui montre les exercices sans leur
        // dossier, donc la seule où un titre numéroté a besoin de sa famille.
        filtered.forEach(exo =>
            content.appendChild(createLibraryItem(exo, { horsDossier: true })));
        if (!filtered.length) {
            // UN CHAPITRE DU PROGRAMME SANS EXERCICE LE DIT. « Triangles
            // semblables » ne trouvait rien, et « aucun exercice ne correspond »
            // laissait croire à une faute de frappe (balayage de décembre,
            // ligne D4) : c'est un chapitre que le catalogue ne couvre pas
            // encore — `SANS_EXERCICE` le sait, l'écran le dit.
            const q = normaliser(state.searchQuery);
            const vide = CHAPITRES.find(c => SANS_EXERCICE[c.id] && normaliser(c.nom) === q);
            content.innerHTML = vide
                ? `<div class="empty-state-msg">« ${escapeHtmlNav(vide.nom)} » est un chapitre du programme
                    qui n'a pas encore d'exercice dans le catalogue.</div>`
                : '<div class="empty-state-msg">Aucun exercice ne correspond à cette recherche.</div>';
        }
        return;
    }

    back.style.display = path.length === 0 ? 'none' : 'block';
    montrerFil();
    // À la racine, le fil d'Ariane annonce le rangement en cours : « Domaines »
    // au-dessus d'une liste de niveaux se lirait comme une erreur.
    bread.textContent = path.length === 0
        ? (modeRangement() === RANGEMENTS.CHAPITRE ? 'Chapitres' : 'Domaines')
        : path[path.length - 1];

    getNodeSubKeys(filtered, path).forEach(key => {
        const b = document.createElement('button'); b.className = 'drill-item'; b.innerHTML = `<span>${key}</span><span>›</span>`;
        // LE DOMAINE SE DIT, comme sur les étapes de « Préparer » (`data-domaine`) :
        // les styles du professeur donnent la même couleur aux deux. Un chapitre
        // ou un sous-domaine n'en est pas un : aucune règle ne le vise.
        b.dataset.domaine = key;
        b.onclick = () => { state.navStack.push(key); renderDrilldown(); syncGridToSidebar(); };
        // LE DOSSIER SE GLISSE ICI AUSSI. C'est même la vue par défaut — celle
        // où l'on tombe en ouvrant l'application. N'avoir rendu déplaçables
        // que les dossiers de l'arbre revenait à livrer le geste dans l'écran
        // où personne ne le cherche.
        rendreDossierDeposable(b, [...path, key]);
        content.appendChild(b);
    });

    getNodeLeaves(filtered, path).forEach(exo => content.appendChild(createLibraryItem(exo)));
}

/**
 * Le chemin qui commande la grille.
 *
 * Sur téléphone, la barre latérale et la grille ne sont jamais visibles en même
 * temps : la grille doit y rester complète, sinon on ouvre le catalogue et il
 * paraît vide. Sur tablette et ordinateur, les deux se voient d'un coup d'œil,
 * et la grille sert alors le dossier ouvert à gauche.
 */
function gridPath() {
    // 700 px et non 768 : une tablette en portrait fait justement 768 de large,
    // et c'est un cas où le couplage est demandé. En dessous, on est sur un
    // téléphone, où la barre latérale recouvre la grille.
    const telephone = window.innerWidth <= 700
        || document.body.classList.contains('mobile-view');
    return telephone ? [] : state.navStack;
}

export function initGridFilters() {
    const fd = document.getElementById('filters-domaine');
    if (fd) fd.innerHTML = '';

    const filtered = getFilteredExercises();
    const path = gridPath();
    // Les exercices du dossier courant, sous-dossiers compris : plus on descend
    // à gauche, moins il en reste à droite.
    const dansLeDossier = filtered.filter(e => matchesPath(e, path));
    // Les tags proposés sont les sous-dossiers du niveau où l'on se trouve, pas
    // éternellement les trois domaines racine.
    const sousDossiers = getNodeSubKeys(filtered, path);
    let actifs = [];

    const renderCards = () => {
        // Sans restauration : les cartes vont être remplacées, remonter un
        // aperçu figé dans celle qu'on jette ne servirait qu'à le voir surgir
        // après coup dans le vide.
        stopCardDemo(false);
        const main = document.getElementById('main-content');
        main.innerHTML = '';
        const container = document.createElement('div');
        container.className = 'grid-container';

        dansLeDossier
            .filter(exo => actifs.length === 0
                || cheminsDe(exo).some(ch => actifs.includes(ch[path.length])))
            .forEach(exo => container.appendChild(createCard(exo)));

        main.appendChild(container);
        if (state.previewsOn) mountPreviews(container);
    };

    if (fd) {
        sousDossiers.forEach(d => {
            const btn = document.createElement('button');
            btn.className = 'tag-btn tag-domaine';
            btn.textContent = d;
            btn.onclick = () => {
                if (actifs.includes(d)) {
                    actifs = actifs.filter(x => x !== d);
                    btn.classList.remove('active');
                } else {
                    actifs.push(d);
                    btn.classList.add('active');
                }
                renderCards();
            };
            fd.appendChild(btn);
        });
        fd.appendChild(eyeButton(renderCards));
    }

    renderNiveauRow();
    renderCards();
}

/**
 * La rangée des NIVEAUX.
 *
 * Le niveau est le premier tri de tout le monde — un professeur cherche « ce
 * que je peux donner en 6e », un élève « ce qui est de mon année ». Il n'avait
 * pourtant qu'un menu déroulant dans le panneau latéral, c'est-à-dire nulle
 * part sur téléphone. Il prend sa propre rangée, à côté des domaines, et les
 * deux se lisent de la même façon.
 *
 * Les niveaux proposés sont ceux qui EXISTENT dans le catalogue courant : une
 * pastille « 3e » sur laquelle il n'y a rien à trouver serait un cul-de-sac.
 */
function renderNiveauRow() {
    const fn = document.getElementById('filters-niveau');
    if (!fn) return;
    fn.innerHTML = '';

    const dispo = [];
    filterByStatus(exercices, { only: state.catalogFilter, teacher: state.isTeacherMode })
        .forEach(e => (e.tags.niveaux || []).forEach(n => { if (!dispo.includes(n)) dispo.push(n); }));
    // L'ordre du référentiel, pas l'ordre d'apparition dans le catalogue : on
    // veut CP → CM2 → 6e → 5e, pas l'ordre dans lequel les fichiers ont été
    // écrits.
    const ordre = Object.values(TAGS.NIVEAU);
    dispo.sort((a, b) => ordre.indexOf(a) - ordre.indexOf(b));

    // La pastille « à deux » vit dans CETTE rangée, pas dans une troisième :
    // elle ne concerne qu'une poignée d'exercices, et une ligne de tags de plus
    // coûterait à tout le monde la place qu'elle ne rend qu'à eux.
    const duos = filterByStatus(exercices, { only: state.catalogFilter, teacher: state.isTeacherMode })
        .filter(e => seJoueAussiADeux(e)).length;

    const ligne = document.getElementById('filter-row-niveau');
    if (ligne) ligne.hidden = dispo.length < 2 && !duos;

    dispo.forEach(n => {
        const btn = document.createElement('button');
        btn.className = 'tag-btn tag-niveau';
        btn.textContent = n;
        if (state.selectedNiveaux && state.selectedNiveaux.includes(n)) btn.classList.add('active');
        btn.onclick = () => {
            const sel = state.selectedNiveaux ? state.selectedNiveaux.slice() : [];
            const i = sel.indexOf(n);
            if (i >= 0) sel.splice(i, 1); else sel.push(n);
            state.selectedNiveaux = sel;
            // Le niveau filtre TOUT le catalogue : l'arbre de gauche, la
            // grille de droite et la ligne qui dit ce qui reste doivent
            // repartir ensemble.
            refreshCatalogViews();
        };
        fn.appendChild(btn);
    });

    if (duos) {
        const duo = document.createElement('button');
        duo.className = 'tag-btn tag-duo';
        duo.textContent = `👥 À deux (${duos})`;
        duo.title = 'Ne montrer que les activités qui se jouent à deux sur le même écran';
        if (state.aDeuxSeuls) duo.classList.add('active');
        duo.onclick = () => {
            state.aDeuxSeuls = !state.aDeuxSeuls;
            refreshCatalogViews();
        };
        fn.appendChild(duo);
    }
}

/* --- Aperçus dans les cartes --------------------------------
   Un titre et deux tags ne disent pas à quoi ressemble un exercice. L'œil
   allume, sur toutes les cartes à la fois, la première question réellement
   tirée : on choisit alors sur pièce, pas sur le nom. */

// Une seule démonstration tourne à la fois : elles partagent les minuteurs
// globaux, et quinze exercices animés côte à côte seraient illisibles autant
// que coûteux.
let demoEnCours = null;
// Le jeton invalide les démonstrations dont le module arrive après coup : le
// survol est rapide, et sans lui une carte quittée se remettait à jouer.
let demoJeton = 0;

function stopCardDemo(restaurer = true) {
    demoJeton++;
    const en = demoEnCours;
    demoEnCours = null;
    document.querySelectorAll('.card-preview--live')
        .forEach(b => b.classList.remove('card-preview--live'));
    if (en && en.handle && typeof en.handle.destroy === 'function') en.handle.destroy();
    clearEngines();
    destroyAllDemoCursors();
    // La carte reprend son aperçu figé, sinon elle reste sur l'image où la
    // démonstration s'est arrêtée.
    if (restaurer && en && en.box && en.box.isConnected) mountFrozen(en.exo, en.box);
}

function eyeButton(renderCards) {
    const btn = document.createElement('button');
    btn.className = 'tag-btn tag-eye';
    btn.type = 'button';
    const sync = () => {
        btn.classList.toggle('active', state.previewsOn);
        btn.setAttribute('aria-pressed', String(state.previewsOn));
        btn.title = state.previewsOn ? 'Masquer les aperçus' : 'Afficher un aperçu de chaque exercice';
        btn.setAttribute('aria-label', btn.title);
        btn.innerHTML = state.previewsOn ? EYE_OFF : EYE_ON;
    };
    btn.onclick = () => {
        state.previewsOn = !state.previewsOn;
        sync();
        renderCards();
    };
    sync();
    return btn;
}

const EYE_ON = `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;

const EYE_OFF = `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M17.9 17.9A10.1 10.1 0 0 1 12 20c-7 0-11-8-11-8a18.4 18.4 0 0 1 5.1-6"/>
    <path d="M9.9 4.2A10.1 10.1 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.2 3.2"/>
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;

const ICON_PLAY = `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
    <path d="M8 5v14l11-7z"/></svg>`;

function createCard(exo) {
    const card = document.createElement('div');
    card.className = 'card';
    const niveauxStr = exo.tags.niveaux ? exo.tags.niveaux.join(' - ') : '';

    // Verrous du jeu libre : la carte reste visible — l'élève doit voir ce qui
    // l'attend — mais elle annonce sa condition au lieu de se lancer.
    const acces = state.isTeacherMode ? { status: 'libre' } : accessOf(exo);
    if (acces.status !== 'libre') {
        card.classList.add('card--locked');
        const lock = document.createElement('div');
        lock.className = 'card-lock';
        lock.innerHTML = `<span class="card-lock-icon" aria-hidden="true">🔒</span>
            <span class="card-lock-label">${lockLabel(acces)}</span>`;
        card.appendChild(lock);
    }

    const title = document.createElement('div');
    title.className = 'card-title';
    title.textContent = exo.title;
    card.appendChild(title);

    if (state.previewsOn) {
        const box = document.createElement('div');
        box.className = 'card-preview';
        box.dataset.preview = exo.id;
        // Le conteneur porte le nom `plateau` : les mises en page des activités
        // interrogent déjà cette place-là, la vignette hérite donc gratuitement
        // de leurs paliers de resserrement.
        const stage = document.createElement('div');
        stage.className = 'card-preview-stage';
        box.appendChild(stage);
        // Les démonstrations des jeux historiques se pilotent en appelant
        // `el.click()` sur leurs propres cases. Ces clics remontaient jusqu'à
        // la carte et ouvraient l'exercice tout seuls : `pointer-events: none`
        // n'arrête que la souris, pas un clic déclenché par programme.
        box.addEventListener('click', (e) => e.stopPropagation());
        card.appendChild(box);
    }

    const tags = document.createElement('div');
    tags.className = 'card-tags';
    // La pastille « jeu » n'est pas une donnée du catalogue : elle se déduit
    // de l'activité (autonome = jeu). Impossible d'oublier de la poser en
    // ajoutant un jeu, ou de la laisser sur un exercice devenu classique.
    tags.innerHTML = `<span class="tag tag-btn tag-niveau">${niveauxStr}</span>
        <span class="tag tag-btn tag-domaine">${exo.tags.chemin[0]}</span>
        ${isGame(exo) ? '<span class="tag tag-btn tag-jeu">🎮 jeu</span>' : ''}
        ${estADeux(exo)
        ? '<span class="tag tag-btn tag-duo" title="Il faut être deux devant '
          + 'le même écran.">👥 à deux</span>'
        : (seJoueAussiADeux(exo)
            ? '<span class="tag tag-btn tag-duo tag-duo--aussi" title="Se joue '
              + 'seul contre l\'ordinateur, ou à deux sur le même écran — c\'est '
              + 'un réglage de l\'exercice.">👥 aussi à deux</span>' : '')}
        ${statusBadge(exo)}`;

    if (state.previewsOn) {
        // Au doigt, il n'y a pas de survol : le bouton lecture est le seul
        // moyen de déclencher la démonstration sur une tablette.
        const play = document.createElement('button');
        play.type = 'button';
        play.className = 'card-play';
        play.innerHTML = ICON_PLAY;
        play.title = 'Voir la démonstration';
        play.setAttribute('aria-label', `Voir la démonstration de ${exo.title}`);
        play.onclick = (e) => {
            e.stopPropagation();
            const box = card.querySelector('.card-preview');
            if (demoEnCours && demoEnCours.box === box) stopCardDemo();
            else startCardDemo(exo, box);
        };
        tags.appendChild(play);
    }
    card.appendChild(tags);

    card.onclick = () => openGameLayer(exo, false);

    if (state.previewsOn) {
        // Le survol anime, sans attendre : c'est un geste exploratoire, une
        // temporisation le rendrait capricieux.
        card.onmouseenter = () => {
            if (matchMedia('(hover: hover)').matches) startCardDemo(exo, card.querySelector('.card-preview'));
        };
        card.onmouseleave = () => {
            if (demoEnCours && demoEnCours.box === card.querySelector('.card-preview')) stopCardDemo();
        };
    }

    return card;
}

/**
 * Monte tous les aperçus figés en même temps.
 *
 * En série tant que geler voulait dire `clearEngines()` : chaque vignette
 * devait attendre que la précédente ait posé son image, soit une seconde et
 * demie par jeu historique. Le gel étant devenu individuel (`handle.pause()`),
 * elles se montent ensemble.
 */
function mountPreviews(container) {
    container.querySelectorAll('.card-preview').forEach(box => {
        const exo = exercices.find(e => e.id === box.dataset.preview);
        if (exo) mountFrozen(exo, box);
    });
}

function mountFrozen(exo, box) {
    const stage = box.querySelector('.card-preview-stage') || box;
    prepareStage(box, stage);
    // Voilée tant que l'image n'est pas posée : ce qu'on promet est une
    // vignette figée, pas six jeux qui démarrent en même temps sous les yeux.
    box.classList.add('card-preview--attente');
    const p = launchPreview(exo, stage, null, { frozen: true });
    return (p && p.then ? p : Promise.resolve()).then(() => {
        fitPreview(box, stage);
        box.classList.remove('card-preview--attente');
    });
}

/**
 * Donne au plateau ses dimensions de référence AVANT le montage.
 *
 * Les jeux historiques mesurent leur conteneur au montage pour en déduire la
 * taille de leur canevas ou de leurs cases. Dimensionner le plateau après coup
 * leur faisait lire une boîte vide : canevas noir du jeu de tir, cases de
 * Math Crush réduites à des dégradés, piste de course déserte.
 */
function prepareStage(box, stage) {
    const large = box.clientWidth;
    const haut = box.clientHeight;
    if (!large || !haut) return;
    stage.style.width = `${LARGEUR_REF}px`;
    stage.style.height = `${Math.round(haut * LARGEUR_REF / large)}px`;
    // La réduction est posée TOUT DE SUITE, et non après le montage : les jeux
    // historiques mettent une seconde et demie à composer leur image, et
    // pendant ce temps on les voyait tourner à taille réelle, débordant du
    // cadre. `fitPreview` ne fera plus que resserrer si le contenu s'avère
    // plus haut que le plateau de référence.
    appliquerEchelle(stage, large, large / LARGEUR_REF);
}

function appliquerEchelle(stage, large, k, decalageY = 0) {
    stage.style.transformOrigin = 'top left';
    stage.style.transform =
        `translate(${Math.round((large - LARGEUR_REF * k) / 2)}px, ${Math.round(decalageY)}px) scale(${k.toFixed(4)})`;
}

// Largeur à laquelle la question est COMPOSÉE avant d'être réduite. Composer
// directement dans les ~290 px de la carte donnait des mises en page de
// téléphone — « < = > » sur deux lignes, bulles empilées — qu'on réduisait
// ensuite : on photographiait un écran étroit au lieu d'un plateau de jeu.
const LARGEUR_REF = 640;

/**
 * Met la question à l'échelle de la vignette.
 *
 * Les activités se dessinent pour un plateau de jeu ; aucune ne sait tenir dans
 * 170 pixels de haut, et leurs tailles minimales (des touches restent
 * atteignables au doigt) les empêchent de se réduire davantage. On les
 * photographie donc : composées sur un plateau de référence, puis réduites
 * d'un bloc. Le plateau garde le format de la vignette, de sorte que la
 * réduction soit la même dans les deux sens.
 */
function fitPreview(box, stage) {
    const large = box.clientWidth;
    const haut = box.clientHeight;
    if (!large || !haut) return;
    // Mesure à l'échelle 1 : un contenu déjà réduit donnerait une hauteur
    // réduite, et la réduction s'appliquerait deux fois.
    stage.style.transform = 'none';

    // `container-type: size` isole la hauteur du contenu : `scrollHeight`
    // renverrait celle du conteneur. On mesure donc les enfants eux-mêmes.
    //
    // Et on mesure les DEUX bords, pas seulement le bas. Le contenu d'une
    // activité est centré verticalement : plus haut que la scène, il déborde
    // AUTANT par le haut que par le bas. En ne regardant que le bas, on
    // sous-estimait la hauteur réelle de moitié — la vignette restait trop
    // grande, et l'énoncé se retrouvait coupé au ras du cadre. On aligne
    // ensuite le sommet du contenu sur celui de la vignette : ce qui dépasse
    // dépasse en bas, là où c'est le décor, jamais sur la question.
    const zero = stage.getBoundingClientRect().top;
    // EN PROFONDEUR, pas seulement les enfants directs. Beaucoup d'activités
    // posent un unique conteneur à la taille de la scène, et c'est SON contenu
    // qui déborde : mesurée au premier niveau, la vignette paraissait tenir et
    // on en voyait les deux tiers. Le parcours est borné (nombre de nœuds, et
    // distance) pour rester bon marché et pour qu'une particule partie au loin
    // ne réduise pas toute la vignette à un timbre.
    const stageH = stage.getBoundingClientRect().height || haut;
    let sommet = Infinity, bas = 0, budget = 400;
    const visiter = (el) => {
        for (const enfant of el.children) {
            if (budget-- <= 0) return;
            const r = enfant.getBoundingClientRect();
            if (r.width >= 1 || r.height >= 1) {
                const t = r.top - zero, b = r.bottom - zero;
                if (b > -stageH * 2 && t < stageH * 3) {
                    sommet = Math.min(sommet, t);
                    bas = Math.max(bas, b);
                }
            }
            if (enfant.children.length) visiter(enfant);
        }
    };
    visiter(stage);
    if (!isFinite(sommet)) sommet = 0;
    const hauteurContenu = Math.max(bas - Math.min(sommet, 0), 1);

    const k = Math.min(large / LARGEUR_REF, haut / hauteurContenu);
    appliquerEchelle(stage, large, k, Math.min(sommet, 0) * -k);
}

function startCardDemo(exo, box) {
    if (!box) return;
    if (demoEnCours && demoEnCours.box === box) return;
    stopCardDemo();
    const jeton = demoJeton;
    const stage = box.querySelector('.card-preview-stage') || box;
    prepareStage(box, stage);
    box.classList.add('card-preview--live');
    const p = launchPreview(exo, stage, null, { muet: true });
    const enregistre = (handle) => {
        // Une démonstration a pu être arrêtée pendant le chargement du module.
        if (jeton !== demoJeton || !box.isConnected) {
            if (handle && handle.destroy) handle.destroy();
            return;
        }
        demoEnCours = { exo, box, handle };
        fitPreview(box, stage);
    };
    if (p && p.then) p.then(enregistre); else enregistre(p);
}

// La grille se rafraîchit quand les verrous changent : réglage du professeur,
// fin de séance (un jeu a pu se débloquer grâce aux réponses gagnées), ou
// avancée du parcours — en mode « les jeux s'ouvrent quand le parcours est
// fini », c'est l'étape validée qui ouvre la salle, et la carte doit cesser
// d'annoncer « Finis ton parcours » à l'instant où il l'est.
['gameAccess_updated', 'sequence_completed', 'studentPath_updated'].forEach(evt => {
    document.addEventListener(evt, () => {
        const wrapper = document.getElementById('main-wrapper');
        if (wrapper && wrapper.style.display !== 'none' && !state.isTeacherMode) initGridFilters();
    });
});

export function setSidebarMode(m) {
    ['drill', 'acc'].forEach(k => {
        if(document.getElementById('desk-btn-'+k)) document.getElementById('desk-btn-'+k).classList.toggle('active', k===m);
        if(document.getElementById('mob-btn-'+k)) document.getElementById('mob-btn-'+k).classList.toggle('active', k===m);
    });

    document.getElementById('view-drilldown').style.display = 'none';
    document.getElementById('view-accordion').style.display = 'none';

    if(m==='drill') { 
        document.getElementById('view-drilldown').style.display = 'flex'; 
        state.navStack = []; 
        renderDrilldown(); 
    }
    if(m==='acc') {
        document.getElementById('view-accordion').style.display = 'block';
        // L'ARBRE N'A PAS DE DOSSIER OUVERT À ANNONCER, mais il a un
        // RANGEMENT — et depuis que la bascule vit dans le fil d'Ariane, ce
        // bandeau doit rester à l'écran dans les deux vues, sans quoi le
        // réglage devient introuvable dès qu'on passe en arbre.
        peindreFil(true);
    }
}

export function setTopNavMode(m) {
    // LE PROFIL EST FERMÉ EN MODE KIOSQUE, ET PAS SEULEMENT CACHÉ.
    //
    // Retirer les deux boutons suffirait à l'œil, et c'est exactement le genre
    // de demi-mesure qui se défait : le profil s'atteint aussi par un lien du
    // bilan, par l'historique du navigateur, et par un bouton qu'on ajoutera
    // dans six mois sans penser à ce mode. On le refuse donc ICI, à l'endroit
    // où toutes les routes passent, et l'on renvoie l'élève à son parcours —
    // pas sur un écran vide, qui se lirait comme une panne.
    //
    // ET LA MÊME PORTE REFUSE AUSSI L'ÉCRAN DE SÉANCE. Rémy, 17 novembre :
    // « il ne peut accéder à son profil que si je l'y autorise ou qu'il a fini
    // la séance ». Deux modes, deux classes, une seule décision — et la raison
    // écrite au-dessus vaut mot pour mot pour le second : retirer les deux
    // boutons suffirait à l'œil, et c'est exactement ce qui se défait.
    if (m === 'profile' && document.body
        && (document.body.classList.contains('ecran-kiosque')
            || document.body.classList.contains('seance-profil-ferme'))) {
        m = 'path';
    }
    ['grid', 'path', 'profile'].forEach(k => {
        if(document.getElementById('top-btn-'+k)) document.getElementById('top-btn-'+k).classList.toggle('active', k===m);
    });

    // Masquer toutes les vues de main-area
    if(document.getElementById('main-wrapper')) document.getElementById('main-wrapper').style.display = 'none';
    if(document.getElementById('view-path')) document.getElementById('view-path').style.display = 'none';
    if(document.getElementById('view-profile')) document.getElementById('view-profile').style.display = 'none';
    if(document.getElementById('builder-view')) document.getElementById('builder-view').style.display = 'none';

    // Afficher la vue demandée
    if (m === 'profile') {
        if(document.getElementById('view-profile')) document.getElementById('view-profile').style.display = 'flex';
    } else if (state.isTeacherMode) {
        // En mode prof, les vues principales sont remplacées par le builder
        if(document.getElementById('builder-view')) document.getElementById('builder-view').style.display = 'flex';
    } else if (m === 'grid') {
        if(document.getElementById('main-wrapper')) document.getElementById('main-wrapper').style.display = 'flex';
        initGridFilters();
        // L'ÉCRAN D'ARRIVÉE SE REDESSINE À CHAQUE RETOUR. Ses comptes — erreurs
        // à revoir, étapes faites — ont pu changer pendant l'exercice, et un
        // accueil qui annonce « 3 à revoir » alors qu'on vient d'en corriger
        // deux ment. Chargé à la demande : la navigation ne doit pas dépendre
        // d'un module qui, lui, se sert d'elle.
        import('./aujourdhui.js').then(m => m.rendreAujourdhui()).catch(() => { });
    } else if (m === 'path') {
        if(document.getElementById('view-path')) document.getElementById('view-path').style.display = 'flex';
        import('./pathView.js').then(module => module.renderStudentPathView());
    }
}

// LES RÉGLAGES D'UNE ÉTAPE : UNE FENÊTRE, ET UN APERÇU QUI SUIT.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, MOT À MOT. « Si tu cliques sur les réglages, ça ouvre une modale
// (oublions le panneau latéral pour les réglages, ça surcharge trop l'écran)
// dans laquelle tu peux cocher / décocher, avoir un “tab” pour avoir un aperçu
// qui prenne en compte tes modifs. Et hop là tu as un tunnel. »
//
// CE QUI EXISTAIT. Un troisième panneau, à droite, intitulé « Propriétés de
// l'étape ». Mesuré sur un écran de 1440 : il prend 330 pixels — le quart de la
// largeur — et POUSSE le parcours qu'on est en train de régler. On se retrouve
// donc à lire les réglages d'un exercice dans une colonne, pendant que
// l'exercice lui-même est ailleurs, plus étroit qu'avant, et qu'on ne voit
// toujours pas ce que les réglages changent.
//
// CE QUE LA FENÊTRE APPORTE, ET CE N'EST PAS L'ESTHÉTIQUE. Le parcours reprend
// toute sa largeur ; les réglages ont la place de respirer ; et surtout
// l'APERÇU devient possible — une fenêtre large peut montrer le jeu, une
// colonne de 330 px ne le pouvait pas. On règle et l'on voit : c'est le tunnel
// que Rémy décrit.
//
// L'APERÇU SE REFAIT QUAND ON REVIENT DESSUS, PAS À CHAQUE FRAPPE. Relancer un
// jeu à chaque caractère tapé dans « Nombre de questions » ferait clignoter
// l'écran et coûterait un montage de jeu par touche. On note que l'aperçu est
// PÉRIMÉ, et on le refait à l'instant où l'on retourne le regarder.
//
// ON NE RÉÉCRIT PAS LES RÉGLAGES EUX-MÊMES. `renderGameConfigUI` sait déjà les
// dessiner, dans un élément qu'il trouve par identifiant. On lui donne le même
// identifiant, dans la fenêtre : tout ce qu'il sait faire continue de marcher,
// et il n'y a pas deux panneaux de réglages à tenir d'accord.

import { showModal } from './modal.js';
import { adapterAuContenu, ajusterDesQueDessine, motDeRelance } from './apercuTiroir.js';
import { grilleDeLApercu } from '../games/configUI.js';
import { modeZone } from '../core/aide.js';

/** La boîte de l'aperçu, en pixels. Large : c'est tout l'intérêt de la fenêtre. */
const APERCU = { l: 620, h: 420 };

/** La fenêtre ouverte, s'il y en a une. Une seule à la fois. */
let ouverte = null;

/** Ce qui va dans un attribut ou un texte de gabarit. */
const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** « QCM 4 », « Clavier » : la forme d'une question, en deux mots. */
const nomDeForme = (cle) => (cle === 'k' ? 'Clavier' : (cle === 't' ? 'Toutes' : `QCM ${cle}`));

/**
 * LA GRILLE DE L'APERÇU — remarque 158, maquette A. Trois rangées : les
 * marches (s'il y en a au moins deux), une case par question de la couleur de
 * sa forme — les couleurs des réglages, `cfg-zone--*` —, et les numéros. La
 * case de la question qu'on regarde porte `aria-current` : c'est elle que la
 * flèche désigne, et c'est par là qu'un lecteur d'écran la trouve.
 */
function grilleHtml(g, r) {
    const n = g.colonnes.length;
    const avecMarches = g.marches.length >= 2;
    const bandes = avecMarches ? g.marches.map(m => {
        const ici = r >= m.de && r <= m.a;
        return `<button type="button" class="re-ou-marche cfg-zone--m${m.couleur}${ici ? '' : ' re-ou-marche--terne'}"
            style="grid-column:${m.de} / span ${m.n}" data-ou-marche="${esc(m.id)}" data-de="${m.de}"
            title="${esc(m.nom)}" aria-label="${esc(`Aller à la marche « ${m.nom} »`)}"><span>${esc(m.nom)}</span></button>`;
    }).join('') : '';
    // SANS AIDE QUI SE RÈGLE, la case est unie : hachurée, elle dirait « pas de
    // QCM » comme dans la grille des réglages, ce qui n'a pas de sens là où il
    // n'y en a jamais.
    const vide = g.aide ? 're-ou-q--sans' : 're-ou-q--unie';
    const cases = g.colonnes.map(c => `<button type="button" class="re-ou-q ${
        c.cle ? `cfg-zone--${esc(c.cle)}` : vide}" style="grid-column:${c.r}"
            data-ou-q="${c.r}" data-cle="${esc(c.cle || '')}" aria-current="${c.r === r}"
            aria-label="${esc(`Question ${c.r}${c.cle ? ` : ${modeZone(c.cle).nom}` : ''}`)}"></button>`).join('');
    // LES NUMÉROS : tous jusqu'à seize questions ; au-delà, 1, 5, 10…, le début
    // de chaque marche et la question regardée, sans quoi ils se chevauchent.
    const debuts = new Set(g.marches.map(m => m.de));
    const nums = g.colonnes.map(c => {
        const ecrit = n <= 16 || c.r === 1 || c.r % 5 === 0 || debuts.has(c.r) || c.r === r;
        return `<span class="re-ou-num${c.r === r ? ' re-ou-num--ici' : ''}" style="grid-column:${c.r}">${
            ecrit ? c.r : ''}</span>`;
    }).join('');
    return `<div class="re-ou-grille${avecMarches ? '' : ' re-ou-grille--seule'}" style="--re-ou-n:${n}">${
        bandes}${cases}${nums}</div>`;
}

/**
 * L'ÉLÈVE EN ENTIER, AU TÉLÉPHONE AUSSI — remarque 158. MESURÉ avant : à
 * 390 px, les deux propositions de l'égalité de Pythagore ne se voyaient pas
 * (0 sur 2). Le jeu pose sa page dans une boîte qui défile (`height: 100%`,
 * `overflow-y: auto`) : dans un cadre bas, ce qui dépasse descend sous le bord
 * de CETTE boîte, et la mise à l'échelle ne rattrape rien — elle réduit une
 * page déjà coupée. On déroule donc, dans l'aperçu seulement, toute boîte qui
 * a plus à montrer que sa hauteur : la page prend sa vraie hauteur, et c'est
 * elle qu'on réduit. Seules ces boîtes-là bougent ; un plateau qui tient dans
 * la sienne n'est pas touché.
 */
export function deroulerLesDefilants(toile) {
    if (!toile) return toile;
    toile.querySelectorAll('*').forEach(e => {
        if (e.scrollHeight <= e.clientHeight + 2) return;
        const s = getComputedStyle(e);
        if (s.overflowY !== 'auto' && s.overflowY !== 'scroll') return;
        e.style.height = 'auto';
        e.style.maxHeight = 'none';
        e.style.overflowY = 'visible';
    });
    return toile;
}

/**
 * UN IDENTIFIANT PAR FENÊTRE, ET C'EST UN DÉFAUT MESURÉ QUI L'IMPOSE.
 *
 * `renderGameConfigUI` dessine dans un élément qu'il trouve par
 * `getElementById`. En réutilisant le même identifiant d'une fenêtre à
 * l'autre, on tombait sur ceci : la fermeture d'une fenêtre laisse son voile
 * dans le document 200 ms (le temps du fondu). Si l'on rouvre pendant ces
 * 200 ms — ce qui arrive dès qu'on clique sur une deuxième étape —, il y a
 * DEUX éléments du même identifiant, `getElementById` rend le PREMIER, et les
 * réglages se dessinent dans la fenêtre qui est en train de disparaître.
 * Mesuré : le panneau de la nouvelle fenêtre restait vide, sans la moindre
 * erreur dans la console.
 */
let numero = 0;

/** Y a-t-il des réglages d'étape ouverts ? */
export function reglagesEtapeOuverts() { return !!ouverte; }

/** Refermer, s'il y a lieu. Sans erreur si rien n'est ouvert. */
export function fermerReglagesEtape({ net = false } = {}) {
    if (!ouverte) return;
    const m = ouverte;
    ouverte = null;
    try { m.close(); } catch (e) { /* déjà partie */ }
    // `net` : on ARRACHE le voile au lieu d'attendre la fin du fondu. C'est ce
    // qu'il faut quand on rouvre aussitôt — deux fenêtres de réglages qui se
    // chevauchent, même un cinquième de seconde, se marchent dessus.
    if (net && m.element && m.element.parentElement) {
        try { m.element.parentElement.remove(); } catch (e) { /* déjà partie */ }
    }
}

/**
 * OUVRIR LES RÉGLAGES D'UNE ÉTAPE.
 *
 * @param {object} opts
 * @param {Function} opts.etape     () => l'étape du parcours, RELUE à chaque fois.
 *                                  Pas l'objet : enregistrer un réglage REMPLACE
 *                                  l'étape dans le parcours, et une référence
 *                                  gardée ici montrerait éternellement l'étape
 *                                  d'avant. Mesuré : « Plus grand terme » passé
 *                                  de 10 à 6, l'aperçu tirait encore des 10.
 * @param {object} opts.exo         l'exercice du catalogue (pour l'aperçu et le titre)
 * @param {Function} opts.rendre    (idConteneur, onChange) => void — dessine les
 *                                  réglages dans l'élément d'identifiant donné.
 *                                  C'est l'appelant qui sait quoi passer à
 *                                  `renderGameConfigUI` : le mode du parcours,
 *                                  la façon d'enregistrer. On ne le devine pas.
 * @param {Function} [opts.onClose] appelé quand la fenêtre se referme
 * @returns {{close: Function}|null}
 */
export function ouvrirReglagesEtape({ etape, exo, rendre, onClose } = {}) {
    if (typeof etape !== 'function' || typeof rendre !== 'function') return null;
    fermerReglagesEtape({ net: true });

    const idConfig = `re-config-${++numero}`;
    const titre = (exo && exo.title) || 'Réglages de l\'étape';
    const m = showModal(titre, `
        <div class="re-onglets" role="tablist" aria-label="Réglages et aperçu">
            <button type="button" class="re-onglet re-onglet--actif" role="tab"
                    aria-selected="true" data-vue="reglages">Réglages</button>
            <button type="button" class="re-onglet" role="tab"
                    aria-selected="false" data-vue="apercu">Aperçu</button>
        </div>
        <div class="re-vue re-vue--reglages" data-pan="reglages">
            <div id="${idConfig}"></div>
        </div>
        <div class="re-vue re-vue--apercu" data-pan="apercu" hidden>
            <p class="re-apercu-note" data-note-apercu>Une vraie question de l'exercice, avec les
               réglages que tu viens de choisir.</p>
            <div class="re-ou" data-ou hidden></div>
            <p class="re-ou-ligne" data-ligne-apercu hidden>
                <span class="re-apercu-rang" data-rang-apercu role="status"></span>
                <span class="re-ou-forme" data-forme-apercu hidden></span>
            </p>
            <div class="re-apercu-boite">
                <span class="re-apercu-qui" data-qui-apercu hidden>Ce que voit l'élève</span>
                <div class="re-apercu-cadre">
                    <div class="re-apercu-toile"></div>
                </div>
            </div>
            <div class="re-apercu-pied">
                <button type="button" class="re-rejouer re-precedente" data-precedente
                        aria-label="Question précédente" hidden>‹</button>
                <button type="button" class="re-rejouer" data-rejouer>Question suivante</button>
            </div>
            <p class="re-ou-astuce" data-ou-astuce hidden>Touche une colonne pour y aller.</p>
        </div>`, { width: '820px', onClose: () => { ouverte = null; if (onClose) onClose(); } });

    ouverte = m;
    const el = m.element;
    const cadre = el.querySelector('.re-apercu-cadre');
    const toile = el.querySelector('.re-apercu-toile');
    const relance = el.querySelector('[data-rejouer]');
    const precedente = el.querySelector('[data-precedente]');
    const rangEl = el.querySelector('[data-rang-apercu]');
    const ligneEl = el.querySelector('[data-ligne-apercu]');
    const formeEl = el.querySelector('[data-forme-apercu]');
    const ouEl = el.querySelector('[data-ou]');
    const astuce = el.querySelector('[data-ou-astuce]');
    const note = el.querySelector('[data-note-apercu]');
    const qui = el.querySelector('[data-qui-apercu]');

    // ── ON AVANCE DANS LA SÉRIE, ON NE LA RECOMMENCE PAS ──────────────────
    //
    // RÉMY : « quand on fait l'aperçu avec les réglages, on reste toujours sur
    // des questions du type x² − 36 ». Mesuré, dix clics sur « Question
    // suivante » : dix fois le PREMIER barreau, sur « Factoriser » comme sur
    // « Développer ». Les nombres changeaient, le barreau jamais.
    //
    // La cause est que l'aperçu remonte une session NEUVE à chaque clic — il
    // ne peut pas faire autrement, puisqu'il remonte aussi le jeu. Une session
    // neuve entre au rang zéro, et un générateur à progression y repose donc
    // éternellement sa première marche. On tient le rang ICI, et on le lui
    // passe (`depuis`).
    //
    // ON BOUCLE À LA FIN. À la dernière question, on revient à la première :
    // un aperçu qui s'arrête n'aurait plus rien à montrer.
    let rang = 0;
    const combien = () => {
        const e = etape() || {};
        return Math.max(1, Math.round(Number(e.nbItems)) || 10);
    };
    /** Les réglages courants de l'étape, par-dessus ceux du catalogue : ce que l'élève recevra. */
    const reglages = () => {
        const courante = etape() || {};
        return { ...((exo && exo.params) || {}), ...(courante.overrides || {}) };
    };
    // EN ÉVALUATION, L'ESCALIER NE S'ADAPTE PAS (remarque 153) : le panneau le
    // note sur son conteneur, la grille d'ici le lit au même endroit.
    const enEvaluation = () => {
        const c = document.getElementById(idConfig);
        return !!c && c.dataset.evaluation === '1';
    };

    // ── OÙ L'ON EN EST : LA GRILLE DE L'ÉTAPE — remarque 158 ──────────────
    //
    // Rémy : « je trouverais cela bien que dans l'aperçu, on voie où on en est
    // et que ça montre le bon aperçu avec la bonne question », puis, devant
    // trois maquettes : « Maquette A sans hésitation ». Le dessin de l'onglet
    // Réglages, en petit : les marches en tête, une colonne par question, de
    // la couleur de sa forme, et une flèche sur celle qu'on regarde
    // (`grilleDeLApercu`, configUI.js — le MÊME calcul que la grille d'à côté).
    //
    // UNE QUESTION PAR CLIC, DE NOUVEAU — et c'est un retour assumé. Devant un
    // exercice de 45 questions, Rémy avait dit « dans l'aperçu avec onglet ça
    // ne fonctionne pas » : quatre clics pour quitter une marche, quarante pour
    // atteindre la dernière. On avait donc fait sauter « Question suivante »
    // d'une marche à l'autre. Mais on ne voyait plus la marche passer de deux
    // propositions à quatre, puis au pavé — ce que la frise règle. La grille
    // rend le saut au doigt : on touche une colonne, ou la bande d'une marche,
    // et l'on y est. « Question suivante » peut redevenir la suivante.
    const grilleIci = () => {
        if (!exo || !exo.generatorId) return null;
        try {
            return grilleDeLApercu(exo, reglages(), combien(), { evaluation: enEvaluation() });
        } catch (e) {
            return null;
        }
    };

    const aller = (r) => {
        rang = Math.round(r);
        monterApercu();
    };
    // UN AUTRE TIRAGE, OU LA QUESTION SUIVANTE. Un jeu du catalogue sans
    // questions n'a pas de rang : « Relancer » y refait une partie. La flèche
    // « › » ne va qu'à « Question suivante » : la feuille la pose sur
    // `data-suite`.
    if (relance) {
        relance.textContent = motDeRelance(exo);
        if (exo && exo.generatorId) relance.dataset.suite = '1';
        relance.onclick = () => { rang += 1; monterApercu(); };
    }
    if (precedente) precedente.onclick = () => { rang -= 1; monterApercu(); };
    if (ouEl) {
        ouEl.addEventListener('click', (e) => {
            const q = e.target.closest('[data-ou-q]');
            if (q) { aller(Number(q.dataset.ouQ) - 1); return; }
            const marche = e.target.closest('[data-ou-marche]');
            if (marche) aller(Number(marche.dataset.de) - 1);
        });
    }

    /**
     * La ligne au-dessus de l'élève : « Question 11 sur 16 · 3. Écrire
     * l'égalité », et la forme. `r` est le rang tenu ici, à partir de 0.
     */
    const direOuLOnEst = (g, r) => {
        const avecGrille = !!g;
        [ouEl, ligneEl, astuce, qui].forEach(x => { if (x) x.hidden = !avecGrille; });
        if (note) note.hidden = avecGrille;
        if (precedente) precedente.hidden = !avecGrille;
        if (!avecGrille) {
            if (ouEl) ouEl.innerHTML = '';
            if (rangEl) rangEl.textContent = '';
            return;
        }
        const total = g.colonnes.length;
        const col = g.colonnes[r] || null;
        const z = col && col.m;
        ouEl.innerHTML = grilleHtml(g, r + 1);
        // UNE SEULE LIGNE, TOUJOURS : une phrase qui passe à deux lignes
        // descendrait l'élève d'un cran entre deux clics. Le titre rend la fin.
        // ET LA MARCHE EST NOMMÉE, comme la bulle de l'onglet Réglages la nomme.
        const b = document.createElement('b');
        b.textContent = `Question ${r + 1} sur ${total}`;
        rangEl.replaceChildren(b, document.createTextNode(z ? ` · ${z.nom}` : ''));
        rangEl.title = rangEl.textContent;
        if (formeEl) {
            formeEl.hidden = !(col && col.cle);
            formeEl.className = `re-ou-forme${col && col.cle ? ` cfg-zone--${col.cle}` : ''}`;
            formeEl.textContent = col && col.cle ? nomDeForme(col.cle) : '';
        }
    };

    cadre.style.height = `${APERCU.h}px`;

    // L'aperçu est-il à refaire ? Il l'est d'entrée : il n'a jamais été fait.
    let perime = true;
    let vue = 'reglages';

    // Le tour en cours : on ouvre et referme l'onglet « Aperçu » plus vite que
    // les jeux ne se montent, et la mesure d'un aperçu abandonné ne doit pas
    // retomber sur le suivant.
    let tour = 0;

    const monterApercu = () => {
        if (!toile) return;
        perime = false;
        const monTour = ++tour;
        toile.innerHTML = '';
        toile.style.transform = 'none';
        // CACHÉ LE TEMPS DE MESURER — même raison qu'ailleurs : le jeu se
        // dessine à sa taille logique, qui n'a rien à voir avec le cadre.
        if (cadre) cadre.style.visibility = 'hidden';
        const params = reglages();
        const total = combien();
        // ON BOUCLE DANS LES DEUX SENS : « ‹ » sur la première mène à la dernière.
        rang = ((rang % total) + total) % total;
        const g = grilleIci();
        direOuLOnEst(g, rang);
        // LA FORME DU RANG, IMPOSÉE — remarque 158. Une session d'aperçu entre
        // au rang `depuis` avec un escalier NEUF : en « s'adapte », elle
        // reposerait deux propositions à une question où la grille, qui rejoue
        // l'élève depuis la première, en annonce quatre. On lui écrit donc la
        // forme que la grille a dite, pour cette seule question : une frise
        // d'une zone, sur tout l'exercice. L'élève, lui, ne reçoit rien de tel.
        const col = g && g.aide ? g.colonnes[rang] : null;
        const pourLApercu = col && col.cle
            ? { ...params, repartition: `${total}:${col.cle}`, frise: 'exercice', frisesMarches: '' }
            : params;
        import('../games/engine.js').then(({ launchPreview }) => {
            // `depuis` ET `nbItems` : le premier dit où l'on en est, le second
            // combien il y en aura — c'est lui qui permet aux marches cochées
            // de se partager l'exercice. Voir core/progression.js.
            const p = launchPreview(exo, toile, pourLApercu,
                { muet: true, depuis: rang, nbItems: total });
            // DEUX MESURES, ET LA PREMIÈRE DÉCIDE. Elle arrive dès que le jeu a
            // dessiné quelque chose — moins de 50 ms — et c'est elle qui donne
            // la taille ; le cadre n'apparaît qu'ensuite. La seconde, à 700 ms,
            // rattrape ce qui se déplie après sa première image, et ne repose
            // l'échelle que si elle a vraiment trouvé autre chose.
            ajusterDesQueDessine({
                vivant: () => monTour === tour,
                ajuster: (proche) => adapterAuContenu(deroulerLesDefilants(toile), {
                    maxL: APERCU.l, maxH: cadre.clientHeight || APERCU.h,
                    centrerDans: { l: cadre.clientWidth || APERCU.l, h: cadre.clientHeight || APERCU.h },
                    proche
                }),
                montrer: () => { if (cadre) cadre.style.visibility = ''; }
            });
            return p;
        }).catch(() => {
            if (monTour !== tour) return;
            if (cadre) cadre.style.visibility = '';
            toile.innerHTML = '<p class="re-apercu-vide">Cet exercice ne se montre '
                + 'pas en aperçu.</p>';
        });
    };

    const montrer = (quoi) => {
        vue = quoi;
        el.querySelectorAll('[data-pan]').forEach(p => { p.hidden = p.dataset.pan !== quoi; });
        el.querySelectorAll('.re-onglet').forEach(b => {
            const actif = b.dataset.vue === quoi;
            b.classList.toggle('re-onglet--actif', actif);
            b.setAttribute('aria-selected', String(actif));
        });
        if (quoi === 'apercu' && perime) monterApercu();
    };
    el.querySelectorAll('.re-onglet').forEach(b => { b.onclick = () => montrer(b.dataset.vue); });

    // Les réglages, dessinés par l'appelant dans notre conteneur. Chaque
    // changement périme l'aperçu — et le refait tout de suite si c'est lui
    // qu'on est en train de regarder.
    rendre(idConfig, () => {
        perime = true;
        // UN RÉGLAGE CHANGÉ REMET L'APERÇU AU DÉBUT. On vient de décocher un
        // barreau : la série n'est plus la même, et rester à la question 9
        // montrerait une marche que le nouveau partage ne donne plus.
        rang = 0;
        if (vue === 'apercu') monterApercu();
    });

    montrer('reglages');
    return m;
}

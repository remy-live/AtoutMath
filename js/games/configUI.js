// Formulaires de configuration.
//
// Le schéma n'est plus recopié dans le catalogue : il est déduit du registre
// (paramètres du générateur + paramètres de l'activité). Ajouter une option à
// un générateur la fait apparaître partout où il est utilisé, sans toucher au
// catalogue ni à cette interface.

import { calculatricePermise } from '../core/calculatrice.js';
import { paramSchemaOf, getExerciseById } from '../data/catalog.js';
import { formeImposee } from '../core/path.js';
import { seuilDe } from '../core/recompenses.js';
import { natureDe } from '../core/duree.js';
import { mettreEnPageBulle } from '../ui/miseEnPageBulle.js';
import { estimerEtape, mesuresParExercice, direDuree } from '../core/dureeParcours.js';
import { state } from '../core/state.js';
import { getGenerator, generateurDeFiche, uniteDe } from '../core/registry.js';
import { questionsConseillees, MIN_QUESTIONS, MAX_QUESTIONS } from '../core/duree.js';
import { texteDeChoix } from '../core/apercuChoix.js';
// LA PART EXIGÉE EST UNE RÈGLE DU NOYAU, et elle n'est écrite qu'une fois :
// la barre « Pour ces N étapes » et le panneau d'une étape s'en servent tous
// les deux, sans quoi la même action donne deux résultats selon l'écran par
// lequel on est passé. Voir `majDuo`.
import { seuilPourPart, partDe } from '../core/reglagesGroupes.js';
import {
    groupesDeMarches, marchesCochees, marchesParDefaut, decoupeMarches, lireLongueurs, ecrireLongueurs,
    PLIER_AU_DELA,
    poserBorne as poserBorneMarches, motsDeCoupe,
    cleParMarche, lireParMarche, ecrireParMarche, valeurParMarche
} from '../core/progression.js';
import { MODES, evaluationPolicy, apprentissagePolicy, defaultPolicy, resolvePolicy } from '../core/policy.js';
// LES HABILLAGES ET CE QUE CHACUN PROMET — une seule liste, celle qui sert
// aussi à les dessiner. Deux listes de présentations finiraient par offrir
// ici un habillage que l'écran de l'élève ne sait pas rendre.
import { HABILLAGES, DECORS, decorImpose } from '../ui/pathView.js';

/**
 * UNE LIGNE DU MENU DES DÉCORS, avec ce que le décor promet.
 *
 * Les seize sont rangés en DEUX FAMILLES, comme les deux rangées de boutons de
 * l'élève et comme le menu de la zone du professeur : une fête a une date, un
 * monde n'en a pas. Seize lignes à la file, c'est une liste qu'on parcourt ;
 * deux groupes, c'est un choix qu'on fait.
 *
 * Et chacune garde son `dit` : un nom seul ne dit pas de quoi « Les Pirates » a
 * l'air, et l'on ne donne pas une séance à six classes pour le découvrir.
 */
const optionDecor = (p, d) => (d
    ? `<option value="${d.id}"${p.decor === d.id ? ' selected' : ''}>`
        + `${d.icon} ${d.label} — ${d.dit}</option>`
    : '');
import { reglagesQuiChangent as ecartsDeReglages } from '../core/reglagesDUsine.js';
import { echelleDe, rangDans } from '../core/echelle.js';
// Une graine FIXE pour l'aperçu : voir `vraieQuestion`.
import { makeRng } from '../core/ids.js';
import { formesPossibles, itemPeutAllerAuClavier } from '../core/aide.js';
import {
    ajusterDuo, phraseDuo, seuilPourMode, quotaDemande, seuilConseille,
    MIN_ETAPE, MAX_ETAPE
} from '../core/seuilEtape.js';
import { paliersAide, rangsEnMots, palierEnMots } from '../core/apercuAide.js';
// La répartition explicite des phases — voir `apercuAideHtml`.
import {
    lireZones, ecrireZones, normaliserZones, zonesDuMode,
    modeZone, MODES_ZONE, ZONES_MAX, MODELES_FRISE, zonesDuModele,
    zonesEcrites, zonesALaLongueur, zoneDuRang, deroulePremierCoup, modeDe, affine, ECHELONS,
    filetPropre, avecLaFriseDe, lireFrisesMarches, ecrireFrisesMarches, direLaRepartition
} from '../core/aide.js';
import { apercuAidePythagore, escalierPythagore } from '../core/pythagore.js';
import { zoneDeMarche } from '../core/progression.js';
import { lirePlan, resumePlan } from './microMath/quartier.js';
import { lireChoix, nombreDeFeuilles } from '../core/enigmes/choix.js';

// ── LA FRISE D'UNE MARCHE — remarque 149 ─────────────────────────────────────
//
// Rémy, devant le menu déroulant que la v1381 avait mis à Pythagore : « on
// n'avait pas fait quelque chose où justement il y avait des étapes et on
// pouvait avec la barre choisir dans l'étape (on définit), le QCM 2/4/ et
// clavier ? » — puis, entre trois façons de faire : « le 1 ». Le MÊME bloc
// qu'ailleurs, donc, avec deux différences que l'exercice déclare lui-même :
//
//   · `aideParMarche` : les marches où l'on choisit avant de taper. La frise
//     de « Je définis » se règle sur UNE de ces marches et vaut pour chacune —
//     à ses proportions quand elles n'ont pas la même longueur ;
//   · `apercuAide` : qui fabrique la question de la bulle. Le générateur de
//     Pythagore est celui de la FEUILLE, qui ne pose que « Calcule BC » : la
//     bulle aurait montré un QCM de nombres, jamais l'écran de l'élève.
//
// Ailleurs, rien ne change : la frise court sur l'exercice entier.
//   · `deroule` (remarque 150) : la forme de chaque question pour un élève qui
//     réussit tout du premier coup — `null` là où l'on ne choisit pas (les
//     marches 1, 2 et 6 de Pythagore). C'est l'escalier du jeu, rejoué.
const APERCUS_AIDE = {
    pythagore: {
        question: apercuAidePythagore,
        plafond: 4,
        deroule(params, total, o = {}) {
            const e = escalierPythagore(params, total, { evaluation: !!o.evaluation });
            return Array.from({ length: total }, (_, i) => {
                const f = e.forme(i + 1);
                e.apres(true);
                return f;
            });
        }
    }
};

/** L'exercice que montre ce panneau, s'il le dit. */
function exoDuPanneau(hote) {
    const porteur = hote && (hote.dataset && hote.dataset.exo ? hote
        : (hote.closest && hote.closest('[data-exo]')));
    const id = porteur && porteur.dataset ? porteur.dataset.exo : '';
    return id ? getExerciseById(id) : null;
}

/** Les marches à QCM de cet exercice, ou `null` : la frise court alors sur tout l'exercice. */
const marchesDeFrise = (exo) => (exo && Array.isArray(exo.aideParMarche) && exo.aideParMarche.length
    ? exo.aideParMarche.map(String) : null);

/**
 * LES MARCHES QUE LE PANNEAU A COCHÉES, découpées comme la séance les
 * découpera (`decoupeMarches`, le même partage que `zoneDeMarche`). Chacune
 * garde sa COULEUR — son rang parmi les cochées, celui de la barre des marches
 * et des pastilles de la liste — même quand elle n'a plus de question.
 *
 * `null` sans cases : côté élève, où elles ne paraissent pas (voir
 * `paramMarches`, core/progression.js).
 */
function marchesLues(hote, exo, total) {
    const param = exo ? (paramSchemaOf(exo).find(q => q && q.type === 'marches') || null) : null;
    const cases = param && hote && hote.querySelectorAll
        ? [...hote.querySelectorAll(`input[type="checkbox"][data-param="${param.id}"]`)] : [];
    if (!param || !cases.length) return null;
    const champ = hote.querySelector('[data-repartition-marches]');
    return marchesDuJeu(exo, total, {
        marches: cases.filter(c => c.checked).map(c => c.value),
        repartitionMarches: champ ? champ.value : ''
    });
}

/** La même chose, réglages en main plutôt que panneau : `{ marches, repartitionMarches }`. */
export function marchesDuJeu(exo, total, p) {
    const param = exo ? (paramSchemaOf(exo).find(q => q && q.type === 'marches') || null) : null;
    if (!param) return null;
    const coupe = decoupeMarches(marchesCochees(p, param.marches, param.ancien || {}), total, p)
        .map((z, k) => ({ ...z, couleur: k % 6, k }));
    return { param, p, coupe };
}

/**
 * OÙ LA FRISE DE « JE DÉFINIS » S'APPLIQUE, ET SUR QUELLE LONGUEUR ELLE SE
 * DESSINE — remarques 149 et 150.
 *
 * Trois cas, que l'exercice et le panneau disent ensemble :
 *   · Pythagore (`aideParMarche`) : dans chaque marche À QCM, toujours ;
 *   · un exercice à marches, interrupteur sur « Dans chaque marche » : dans
 *     chacune, et on la dessine sur la plus longue pour qu'elle ait sa place ;
 *   · sinon, sur tout l'exercice.
 * `editable` est la plage de colonnes où l'on tire les bornes : c'est elle que
 * mesure `totalDe`, et le geste ne voit qu'elle.
 */
function porteeDe(hote) {
    const nb = hote && hote.querySelector && hote.querySelector('#cfg-nbitems');
    const total = Math.max(1, parseInt(nb && nb.value, 10) || 10);
    const exo = exoDuPanneau(hote);
    const champFrise = hote && hote.querySelector && hote.querySelector('[data-param="frise"]');
    const champ = hote && hote.querySelector && hote.querySelector('[data-param="repartition"]');
    return porteeDuJeu(exo, total, marchesLues(hote, exo, total),
        champFrise ? champFrise.value : undefined, champ ? champ.value : 'auto',
        hote && hote.dataset ? hote.dataset.marcheIci : undefined);
}

/** `porteeDe`, sans le panneau : l'exercice, le total, les marches lues, la portée et la frise écrites. */
export function porteeDuJeu(exo, total, lues, frise, repartition = 'auto', ici = undefined) {
    const pleines = lues && lues.param.partage !== false ? lues.coupe.filter(z => z.n > 0) : [];
    // UNE SEULE MARCHE N'EN EST PAS UNE : `zoneDeMarche` rend `null`, la séance
    // joue l'exercice comme une seule marche, et le dessin fait de même.
    const marches = pleines.length >= 2 ? pleines : [];
    const garde = marchesDeFrise(exo);
    const parMarche = !!garde || frise === 'marche';
    let editable = { de: 1, n: total };
    // LES MARCHES QU'ON PEUT RÉGLER, une à une — remarque 157.
    let reglables = [];
    if (parMarche) {
        const aQcm = marches.filter(z => !garde || garde.includes(String(z.id)));
        reglables = aQcm;
        if (aQcm.length) {
            // LA MARCHE QU'ON A TOUCHÉE — remarque 157. Rémy : « après je ne
            // peux plus cliquer sur les autres marches ». Sans choix, ou si on
            // l'a décochée depuis, la plus longue, comme avant.
            const choisie = ici === undefined || ici === null || ici === '' ? null
                : aQcm.find(z => String(z.id) === String(ici));
            const la = choisie || aQcm.reduce((a, b) => (b.n > a.n ? b : a));
            editable = { de: la.de, n: la.n, id: la.id };
        } else if (!lues) {
            // SANS LES CASES, la frise dit elle-même sur combien de questions
            // elle a été dessinée.
            const ecrites = zonesEcrites({ repartition });
            if (ecrites) editable = { de: 1, n: ecrites.reduce((s, z) => s + z.n, 0) };
        }
    }
    return { exo, total, lues, marches, garde, parMarche, editable, reglables };
}

/** Les cases de marche cochées, pour la bulle de Pythagore. */
function marchesDuPanneau(hote) {
    const cases = hote && hote.querySelectorAll
        ? [...hote.querySelectorAll('input[type="checkbox"][data-param="marches"]')] : [];
    return cases.length ? cases.filter(c => c.checked).map(c => c.value) : undefined;
}

/**
 * LES ZONES ÉCRITES, sur la longueur de la frise. Celle d'une marche se pose
 * à ses PROPORTIONS (`zonesALaLongueur`), comme le jeu la posera sur chaque
 * marche ; celle d'un exercice se coupe sur le total, comme avant.
 */
function lireFrise(params, total, exo, parMarche = !!marchesDeFrise(exo) || params.frise === 'marche',
    idMarche = null) {
    // DANS UNE MARCHE, LA SIENNE si on l'a retouchée — remarque 157.
    return parMarche
        ? zonesALaLongueur(zonesEcrites(avecLaFriseDe(params, idMarche)), total)
        : lireZones(params, total);
}

/**
 * LA FRISE DE DÉPART quand on passe à « Je définis ». Sur tout l'exercice, ce
 * que le préréglage aurait fait ; dans une marche, le modèle « QCM 2, 4, puis
 * clavier », qui est l'escalier que la marche monte en s'adaptant (voir
 * `seuilsDeMarche`, core/aide.js).
 */
function zonesDeDepart(params, total, exo, parMarche = !!marchesDeFrise(exo) || params.frise === 'marche') {
    if (parMarche && (params.aide === undefined || params.aide === 'progressive')) {
        return zonesDuModele('q24k', total);
    }
    return normaliserZones(zonesDuMode(params, total), total);
}

// --- Champs -----------------------------------------------------------------

/**
 * Une option de schéma est soit une valeur brute, soit `{ value, label }`.
 *
 * Sans libellé, la case à cocher affichait le code interne : un élève lisait
 * « mul », « c10 », « rel » au lieu de « Tables », « Compléments à 10 »,
 * « Relatifs ». Le code, lui, doit rester tel quel — il pilote la génération
 * des questions et se retrouve dans les parcours enregistrés.
 */
function valeurOption(opt) { return (opt && typeof opt === 'object') ? opt.value : opt; }
function libelleOption(opt) { return (opt && typeof opt === 'object') ? opt.label : String(opt); }

/**
 * Ce que dit une liste repliée. « 0 coché » ne veut pas dire « rien » : dans
 * ces réglages, ne rien choisir revient à tout prendre — et c'est exactement
 * ce qu'il faut écrire, sinon on croit avoir désactivé l'exercice.
 */
function resumeListe(cochees, total, mot) {
    if (!cochees || cochees === total) return `Tout — les ${total} ${mot}`;
    return `${cochees} ${mot.replace(/s$/, '')}${cochees > 1 ? 's' : ''} sur ${total}`;
}

/**
 * Un réglage = un libellé court et son contrôle, côte à côte quand la largeur
 * le permet. Les explications passent dans une infobulle sur « ? » plutôt que
 * sous le champ : trois paragraphes d'aide empilés rendaient le panneau
 * illisible et repoussaient les réglages suivants hors de l'écran.
 *
 * EXPORTÉ, avec `readParams` et `wireTips` : la fiche à imprimer règle les
 * mêmes choses — le niveau, les tables, la difficulté — et redessiner ces
 * champs de son côté aurait donné deux dessins du même réglage, dont un seul
 * aurait profité des corrections. Les commandes (− / +, molette, glissé,
 * infobulles) sont branchées sur `document` une fois pour toutes : un panneau
 * qui pose ce HTML n'a rien d'autre à faire.
 */
/**
 * L'échelle d'un réglage — ou rien, s'il n'en forme pas une.
 *
 * Une liste à cocher n'a pas de curseur, et un réglage MASQUÉ AU PAPIER que la
 * fiche affiche quand même n'existe pas : le filtre est fait en amont. Ce
 * détour d'une ligne existe pour que `fieldHtml` reste lisible.
 */
function echelleGlissante(param) {
    if (param.type === 'multiselect' || param.type === 'checkbox' || param.type === 'bool') return null;
    return echelleDe(param);
}

/**
 * UNE GLISSIÈRE : un rail, deux boutons, et le réglage écrit en toutes lettres.
 *
 * Rémy : « je pensais à qqch, un slider de paramètres (exemple sur 10
 * questions), et 3 slides (si 3 modes) un pour 2 propositions, un pour 4, puis
 * libre (si le jeu le permet) ».
 *
 * Ce que le rail apporte et que le menu n'apportait pas, c'est l'ÉCHELLE : on
 * voit d'un coup d'œil combien de crans existent et où l'on est dessus. Ce que
 * le menu apportait et qu'il ne faut pas perdre, c'est le NOM du cran — « 3 »
 * ne dit rien, « Progressive : 2, puis 4, puis le clavier » dit tout. D'où la
 * ligne de texte sous le rail, qui suit le curseur.
 *
 * LES DEUX BOUTONS − / + RESTENT. Un rail se vise au pixel près ; à la souris
 * comme au doigt, avancer d'exactement un cran est plus sûr au bouton. Ils
 * sont déjà branchés pour les champs nombre — le même écouteur les sert.
 *
 * @param {Object} param  - la déclaration de réglage
 * @param {Object} ech    - son échelle (`core/echelle.js`)
 * @param {*} value       - la valeur courante
 * @param {string} id     - l'identifiant du contrôle, pour le `<label for>`
 */
function glissiereHtml(param, ech, value, id) {
    const i = rangDans(ech, value);
    const nombre = ech.nombre;
    // Un libellé court tient au bout du rail ; une phrase passe dessous, sinon
    // elle écrase le rail jusqu'à le rendre invisible sur un téléphone.
    const mots = ech.libelles.some(l => String(l).length > 8);
    const dit = escapeAttr(ech.libelles[i]);
    const donnees = nombre ? '' :
        ` data-valeurs="${escapeAttr(JSON.stringify(ech.valeurs.map(String)))}"`
        + ` data-libelles="${escapeAttr(JSON.stringify(ech.libelles))}"`;

    // Pour un NOMBRE, le rail porte directement la valeur : `readParams` la lit
    // sans rien savoir de l'échelle. Pour une liste, il porte le RANG — les
    // valeurs ne sont pas forcément des nombres, et « auto » n'a pas de place
    // sur un axe.
    // OÙ L'ON EST SUR L'ÉCHELLE, EN CHIFFRES. Un rail lisse ne dit pas combien
    // de positions il a : on le prend pour un curseur continu, on le traîne, et
    // l'on ne sait ni d'où l'on part ni combien il reste. « 3 / 4 » le dit en
    // deux caractères. Seulement là où le libellé est passé DESSOUS : quand il
    // tient au bout du rail, la valeur y est déjà et un second chiffre ferait
    // deux choses à lire pour une seule information.
    // LES CRANS NOMMÉS SOUS LE RAIL remplacent avantageusement ce compte quand
    // l'auteur du réglage a donné des noms courts : « Qcm 2 · Qcm 4 · Libre »
    // dit à la fois où l'on est, combien il y a de positions, ET ce qu'elles
    // valent — ce qu'un « 3/4 » ne pourra jamais dire. C'est le rail que Rémy
    // dessine : « O———O———O ». Sans noms courts, on garde le compte.
    // LES CRANS SE POSENT OÙ LA PASTILLE S'ARRÊTE, pas dans des cases égales.
    //
    // Rémy, capture à l'appui : « on comprend rien pour le slide ». Il avait
    // raison, et la faute était géométrique. Les noms étaient rangés dans des
    // cases de largeur égale : leurs centres tombent donc à (k + ½)/n de la
    // barre — 12,5 %, 37,5 %, 62,5 %, 87,5 % pour quatre crans. Or la pastille,
    // elle, s'arrête à k/(n−1) : 0 %, 33 %, 67 %, 100 %. Les deux ne coïncident
    // JAMAIS, sauf par accident. Pastille tout à gauche et « QCM 2 » écrit bien
    // plus à droite : on ne pouvait pas savoir sur quel cran on était.
    //
    // Chaque nom est donc posé à l'abscisse EXACTE de son cran, avec la même
    // formule que le navigateur : un demi-pouce de marge à chaque bout, et le
    // reste partagé. Et un trait sur le rail à la même abscisse, pour que la
    // graduation se voie même quand les noms sont longs — c'est le rail que
    // Rémy dessinait : « O———O———O ».
    // LE DERNIER CRAN SE POSE PAR LA DROITE, et ce n'est pas une coquetterie :
    // un élément positionné en absolu ne dispose que de la place qui reste à
    // sa droite. Posé à « 100 % − 12 px », il n'en a plus que douze pixels, et
    // le navigateur le replie mot par mot — « Libre » s'écrivait « Li / br / e ».
    // Ancré par la droite, il a toute la largeur, et son bord tombe pile sur
    // le cran.
    const abscisse = (k, n) => {
        if (n < 2) return 'left:50%';
        if (k === n - 1) return 'right:12px;left:auto';
        return `left:calc(12px + (100% - 24px) * ${(k / (n - 1)).toFixed(6)})`;
    };
    const crans = mots && !nombre && ech.courts
        // LES CRANS SONT DES BOUTONS, PAS DES ÉTIQUETTES.
        //
        // Rémy : « il faut pouvoir bouger les curseurs et on voit à quelle
        // question cela correspond, et quand on passe dessus ou que l'on clique
        // si on est sur tablette, c'est qu'on voit le VRAI aperçu ».
        //
        // Deux choses en une. D'abord on CLIQUE un cran pour y aller : traîner
        // une pastille de vingt-quatre pixels sur un rail est un geste de
        // précision, alors qu'on sait exactement où l'on veut aller — c'est
        // écrit dessous. Ensuite on le SURVOLE pour essayer sans choisir :
        // l'aperçu montre alors ce que CE réglage donnerait, et revient au
        // réglage courant quand on s'en va. C'est le « qu'est-ce que ça
        // changerait ? » auquel aucun panneau ne répond jamais.
        ? `<div class="cfg-crans">`
        + ech.courts.map((c, k) =>
            `<button type="button" class="cfg-cran${k === i ? ' cfg-cran--ici' : ''}"
                data-cran="${k}" data-pour="${escapeAttr(param.id)}"
                aria-label="${escapeAttr(ech.libelles[k] || c)}"
                style="${abscisse(k, ech.courts.length)}">${escapeAttr(c)}</button>`).join('')
        + `</div>`
        : '';
    const tirets = mots && !nombre && ech.valeurs.length > 1
        ? `<div class="cfg-tirets" aria-hidden="true">`
        + ech.valeurs.map((_, k) =>
            `<i class="cfg-tiret${k === i ? ' cfg-tiret--ici' : ''}"
                style="${abscisse(k, ech.valeurs.length)}"></i>`).join('')
        + `</div>`
        : '';
    const rang = mots && !nombre && !ech.courts
        ? `<span class="cfg-glissiere-rang" aria-hidden="true">${i + 1}/${ech.valeurs.length}</span>`
        : '';

    return `<div class="cfg-glissiere${mots ? ' cfg-glissiere--mots' : ''}${crans ? ' cfg-glissiere--crans' : ''}">
        <div class="cfg-stepper cfg-stepper--rail" data-stepper>
            <button type="button" class="cfg-step" data-step="-1" tabindex="-1" aria-label="Diminuer">−</button>
            <span class="cfg-rail-boite">
                <input type="range" class="cfg-rail" id="${id}" data-param="${param.id}"
                    data-kind="${nombre ? 'number' : 'echelle'}"
                    min="${nombre ? ech.valeurs[0] : 0}" max="${nombre ? ech.valeurs[ech.valeurs.length - 1] : ech.valeurs.length - 1}"
                    step="1" value="${nombre ? ech.valeurs[i] : i}"
                    aria-valuetext="${dit}"${donnees}>
                ${tirets}
            </span>
            <button type="button" class="cfg-step" data-step="1" tabindex="-1" aria-label="Augmenter">+</button>
            ${rang}
        </div>
        ${crans}
        ${nombre
        // LE NOMBRE SE TAPE, AU BOUT DU RAIL. Rémy : « pour le nombre de
        // question il est bout du slide, on peut le modifier ». Traîner une
        // poignée jusqu'à « 24 » demande de la précision quand on sait déjà
        // qu'on veut vingt-quatre — et le rail reste là pour qui préfère
        // pousser. Les deux commandes touchent le MÊME champ.
        ? `<input type="number" class="cfg-glissiere-dit cfg-glissiere-saisie" data-dit
                data-pour="${id}" min="${ech.valeurs[0]}"
                max="${ech.valeurs[ech.valeurs.length - 1]}" value="${ech.valeurs[i]}"
                aria-label="${escapeAttr(param.label || 'Valeur')}">`
        : `<output class="cfg-glissiere-dit" data-dit>${ech.libelles[i]}</output>`}
    </div>`;
}

/**
 * Une glissière posée à la main, pour les réglages qui ne viennent pas d'un
 * schéma — le nombre de questions et le seuil de réussite sont écrits dans le
 * gabarit des panneaux, pas déclarés par un générateur. C'est justement
 * l'exemple que donne Rémy (« sur 10 questions »), il aurait été absurde qu'il
 * soit le seul à ne pas en profiter.
 */
export function glissiereNombre({ id, label, min, max, value, aide, aideId }) {
    const ech = echelleDe({ type: 'number', min, max });
    const v = Math.max(min, Math.min(max, Number(value) || min));
    const tete = `<label class="cfg-label" for="${id}">${label}${infoBtn(aide, aideId)}</label>`;
    // Trop de crans pour un rail : on rend le champ qu'on tape, c'est-à-dire
    // exactement ce qui existait avant. Une glissière n'est un progrès que
    // quand elle est visable (voir CRANS_MAX).
    if (!ech) {
        return `<div class="cfg-field">${tete}
            <input type="number" id="${id}" class="cfg-input cfg-input--num" min="${min}" max="${max}" value="${v}">
        </div>`;
    }
    // `data-param` retiré : ce réglage-ci n'appartient à aucun schéma, c'est le
    // panneau qui le relit par son identifiant. Le laisser ferait entrer
    // « cfg-nbitems » dans les paramètres du générateur.
    return `<div class="cfg-field">${tete}
        ${glissiereHtml({ id, label }, ech, v, id).replace(` data-param="${id}"`, '')}
    </div>`;
}

/**
 * LA LONGUEUR DE L'ÉTAPE, ET LE QUOTA DE BONNES RÉPONSES.
 *
 * Rémy, sur le double curseur qui occupait cette place : « pour le nombre de
 * questions, il est au bout du slide, on peut le modifier, et il n'y a QU'UN
 * bouton sur le slide, actif ou non selon la nécessité d'avoir un quota de
 * bonne réponse. »
 *
 * TROIS OBJETS, UN PAR DÉCISION — et c'est ce découpage qui fait la clarté,
 * pas le dessin :
 *
 *   · UN NOMBRE QU'ON TAPE : combien de questions. On le SAIT en arrivant ;
 *     le chercher au doigt sur cinquante crans était une corvée déguisée en
 *     confort.
 *   · UN INTERRUPTEUR : y a-t-il un quota, oui ou non. C'était la question
 *     manquante. Le panneau imposait un seuil à toute étape, alors qu'un
 *     entraînement se valide très bien en allant au bout.
 *   · UN RAIL À UNE SEULE POIGNÉE : le quota, quand il y en a un. Une
 *     proportion se règle en glissant, pas en tapant.
 *
 * LE MAXIMUM DU RAIL EST LE NOMBRE TAPÉ. « Onze sur dix » reste impossible,
 * non parce qu'une vérification le refuse, mais parce que le rail s'arrête à
 * dix — et raccourcir le devoir tire le quota avec lui.
 *
 * CE QUE CELA SUPPRIME. Deux poignées sur un rail, superposables, exigeaient
 * de deviner laquelle le doigt visait ; à égalité parfaite il fallait attendre
 * le premier mouvement pour trancher, sans quoi le réglage devenait un
 * cul-de-sac. Cent lignes de gestes disparaissent avec la seconde poignée.
 *
 * EN ÉVALUATION, IL N'Y A PAS DE QUOTA DU TOUT (voir core/seuilEtape.js) :
 * l'interrupteur et le rail s'effacent au lieu de proposer un réglage sans
 * effet.
 */
const partDuo = (t) => `calc(${Math.max(0, Math.min(1, t)).toFixed(4)} * (100% - 24px))`;

/**
 * LE NOMBRE DE QUESTIONS EST LE BOUT DU RAIL.
 *
 * Rémy, deux fois : « pour le nombre de questions, il est au bout du slide, on
 * peut le modifier ». La première fois je l'avais mis SUR SA PROPRE LIGNE
 * au-dessus du rail — ce qui répond à la lettre (on peut le modifier) mais pas
 * à l'idée. Car l'idée est juste : ce nombre n'est pas un réglage de plus, c'est
 * la GRADUATION MAXIMALE du rail. Posé à son extrémité, il dit d'un coup d'œil
 * « la piste va jusqu'ici », et le quota qu'on tire dessus se lit comme une
 * fraction de lui.
 */
function boutQuestions(id, min, max, q) {
    // TROIS FAÇONS DE CHANGER CE NOMBRE, PARCE QU'IL Y A TROIS MACHINES.
    //
    // Rémy : « il faudrait pouvoir changer le nombre de question soit en tapant
    // au clavier soit sur tablette en appuyant et bougeant le doigt, soit avec
    // des +,- sur ordi. » Les trois existaient déjà dans ce panneau, sur les
    // champs nombre ordinaires : `.cfg-stepper` porte la saisie, les deux
    // boutons, le glissé vertical au doigt et la molette à la souris. Le
    // nombre de questions était le seul à ne pas en profiter — il se tapait,
    // et c'est tout.
    //
    // On le lui branche PLUTÔT QUE DE REFAIRE LE GESTE À CÔTÉ : deux mécaniques
    // parallèles pour la même chose finissent toujours par diverger, et celle
    // d'à côté n'aurait eu ni la molette, ni le sens de glissé du reste du
    // panneau.
    return `<div class="cfg-etape-bout">
        <div class="cfg-stepper cfg-stepper--bout" data-stepper>
            <button type="button" class="cfg-step" data-step="-1" tabindex="-1"
                    aria-label="Une question de moins">−</button>
            <input type="number" inputmode="numeric" id="${id}" class="cfg-etape-nb"
                   data-duo="questions" min="${min}" max="${max}" step="1" value="${q}"
                   aria-label="Nombre de questions">
            <button type="button" class="cfg-step" data-step="1" tabindex="-1"
                    aria-label="Une question de plus">+</button>
        </div>
        <span class="cfg-etape-unite">question${q > 1 ? 's' : ''}</span>
    </div>`;
}

/**
 * COMBIEN DE TEMPS CELA VA PRENDRE — la vraie question du professeur.
 *
 * « Vingt questions », cela ne veut rien dire tant qu'on n'a pas une heure de
 * cours en tête. La liste des étapes affiche déjà cette estimation ; elle
 * manquait là où l'on décide, c'est-à-dire à côté du nombre qu'on tape. On la
 * met donc SOUS la phrase du quota, où elle complète « 14 bonnes réponses
 * exigées sur 20 » par « et cela prendra à peu près six minutes ».
 *
 * `mesure` distingue une estimation d'une mesure : quand des élèves ont déjà
 * répondu, la durée n'est plus un pari, et le « ≈ » disparaît.
 */
function ditDuree(exoId, questions) {
    try {
        const exo = getExerciseById(exoId);
        if (!exo) return '';
        // Les mesures du journal : quand des élèves ont déjà répondu à CET
        // exercice, la durée n'est plus un pari.
        const mesures = mesuresParExercice((state && state.attemptHistory) || []);
        const d = estimerEtape(
            { nature: natureDe(exo), questions: Math.max(1, questions) },
            mesures[exo.id]);
        if (!d || !Number.isFinite(d.min)) return '';
        return `<span class="cfg-duree${d.mesure ? ' cfg-duree--mesure' : ''}">⏱ ${
            d.mesure ? '' : '≈ '}${direDuree(d.min, d.max)}</span>`;
    } catch { return ''; }
}

export function glissiereDouble({ idQuestions, idExigees, label, aide, aideId, min, max, questions, exigees, quota = true, evaluation, exoId = '' }) {
    const duo = ajusterDuo({ questions, exigees, max });
    const q = duo.questions;
    const actif = !evaluation && quota;
    const tete = `<label class="cfg-label" for="${idQuestions}">${label}${infoBtn(aide, aideId)}</label>`;
    return `<div class="cfg-field cfg-etape${evaluation ? ' cfg-etape--sans-seuil' : ''}" data-duo-boite data-duo-q="${questions}">
        ${tete}
        ${evaluation ? `
        <div class="cfg-etape-ligne">
            <div class="cfg-etape-rail cfg-etape-rail--eteint"><div class="cfg-duo-piste"></div></div>
            ${boutQuestions(idQuestions, min, max, q)}
        </div>
        <input type="hidden" id="${idExigees}" value="${duo.exigees}">
        <!-- POURQUOI LE SEUIL A DISPARU. Remy, devant ce panneau : « pourquoi
             Flash Mult ne permet pas de definir le nombre de questions
             obligatoires pour passer a la suivante ? »
             Ce n'etait pas Flash Mult : c'etait le mode du parcours. En
             evaluation, une etape se NOTE, elle ne se valide pas — donc pas
             de seuil a franchir. Mais l'interface se contentait de retirer la
             commande, sans dire ni pourquoi ni ou la retrouver. On ne devine
             pas qu'un reglage manquant depend d'un autre ecran. -->
        <p class="cfg-etape-note">Une évaluation se note : aucune étape n'exige
            de seuil pour ouvrir la suivante. Le barème se règle dans
            <b>Mode &amp; barème</b>.</p>` : `
        <div class="cfg-etape-ligne">
            <div class="cfg-etape-rail${actif ? '' : ' cfg-etape-rail--eteint'}" data-duo-rail>
                <div class="cfg-duo-piste"></div>
                <div class="cfg-duo-part" data-duo-part
                     style="width:${partDuo((duo.exigees - min) / Math.max(1, q - min))}"></div>
                <input type="range" id="${idExigees}" class="cfg-duo-curseur"
                       data-duo="exigees" min="${min}" max="${q}" step="1" value="${duo.exigees}"
                       ${actif ? '' : 'disabled'} aria-label="Bonnes réponses exigées">
            </div>
            ${boutQuestions(idQuestions, min, max, q)}
        </div>
        <label class="cfg-etape-quota">
            <input type="checkbox" data-duo-quota ${actif ? 'checked' : ''}>
            <span>Exiger un quota de bonnes réponses</span>
        </label>`}
        <div class="cfg-etape-dit">
            <output class="cfg-duo-dit" data-duo-dit>${phraseDuo({ ...duo, evaluation, quota: actif })}</output>
            <span data-duree>${ditDuree(exoId, q)}</span>
        </div>
    </div>`;
}

/** L'interrupteur du quota est-il enclenché ? */
const quotaCoche = (boite) => {
    const c = boite && boite.querySelector('[data-duo-quota]');
    return !c || c.checked;
};

/**
 * Le bloc se redessine : la borne haute du rail SUIT le nombre tapé, et le
 * quota se laisse tirer avec elle plutôt que de rester bloqué au-dessus.
 */
function majDuo(boite, source = null) {
    if (!boite) return;
    const nb = boite.querySelector('[data-duo="questions"]');
    const ex = boite.querySelector('[data-duo="exigees"]');
    if (!nb) return;
    const evaluation = boite.classList.contains('cfg-etape--sans-seuil');
    const min = Number(nb.min);

    // C'EST LA PART QUI SUIT LE NOMBRE DE QUESTIONS, ET NON LE NOMBRE EXIGÉ.
    //
    // RÉMY : « le taux de réussite n'a pas de rapport, il peut rester à 70 % et
    // ne devrait pas bouger si on change le nombre de questions. » Le réglage
    // est donc la PART ; le nombre exigé n'en est que la traduction dans le
    // total du moment. Quatre sur quatre, c'est « il faut TOUT réussir » — et
    // cela doit rester vrai à vingt questions, donc vingt sur vingt.
    //
    // ── CE QUI SE PASSAIT, ET COMMENT ON L'A TROUVÉ ───────────────────────
    //
    // RÉMY : « quand je veux changer le nombre de questions du le détour du
    // nombre rond, ca change dans les paramètres mais dans le parcours ca
    // remet 4/4 ». Son parcours « Révisions - 6ème », relu ligne à ligne,
    // portait bien `nbItems: 4, threshold: 4` sur cette étape — et sur six
    // autres. En passant à vingt, la pastille affichait « ✔ 4/20 » : le 4 ne
    // bougeait pas de la GAUCHE de la barre oblique, et c'est lui qu'on lit en
    // diagonale comme le nombre qui serait revenu.
    //
    // Le quatre n'était donc pas un nombre de questions ressuscité : c'était
    // l'exigence restée sur place. « Il faut tout réussir » devenait
    // « 4 sur 20 », c'est-à-dire 20 %, sans que rien ne le dise.
    //
    // ── ET IL Y AVAIT DEUX RÈGLES POUR LA MÊME CHOSE ──────────────────────
    //
    // `core/reglagesGroupes.js` — la barre « Pour ces 7 étapes » — garde la
    // PART depuis toujours (`seuilPourPart(duo.questions, partDe(s))`), avec
    // le commentaire qui cite Rémy mot pour mot. Ce panneau-ci, lui, gardait
    // le NOMBRE dès qu'on y avait touché. Deux mécaniques pour la même
    // décision, et la même action donnait deux résultats selon l'écran par
    // lequel on passait : 20/20 par la barre, 4/20 par l'étape.
    //
    // IL N'Y EN A PLUS QU'UNE, et elle vit dans le noyau. La condition
    // d'avant — « on ne recalcule que si le rail porte encore le conseil de
    // l'ancien total » — voulait protéger une valeur choisie à la main ; elle
    // la protégeait en tant que NOMBRE, là où le professeur l'avait choisie en
    // tant que PROPORTION. C'est elle qui est partie.
    //
    // ET ON CALCULE SUR UNE VARIABLE, PAS SUR LE RAIL. Écrire directement dans
    // `ex.value` ici ne marche pas : le rail porte encore l'ANCIEN maximum, et
    // le navigateur écrête tout seul. Mesuré — passer de 15 à 30 questions
    // écrivait 21, que le rail ramenait à 15 ; puis retomber à 7 donnait « il
    // faut TOUT réussir ». Le reste de cette fonction reborne d'abord et pose
    // ensuite, dans cet ordre exactement, pour la même raison.
    const ancien = Math.round(Number(boite.dataset.duoQ)) || 0;
    const nouveau = Math.round(Number(nb.value)) || 0;
    // UN CHAMP VIDE N'EST PAS ZÉRO QUESTION : c'est un nombre qu'on est en train
    // de retaper. Le compter comme zéro écrêtait l'exigence à 1 et l'écrivait
    // sur le rail ; la frappe suivante relisait la part sur ce 1 — « 11 bonnes
    // réponses sur 15 » devenait « 1 sur 6 » après Ctrl+A, Retour arrière, 6,
    // sans rien dire (balayage de décembre, ligne B8). On attend un nombre.
    if (!nouveau) return;
    let exigees = ex ? Number(ex.value) : Number(nb.value);
    // LA PART EST CELLE QU'ON A CHOISIE, PAS CELLE DU CRAN D'AVANT.
    //
    // MESURÉ le 26 novembre, en cherchant le « ça revient à 15 » de Rémy : six
    // appuis sur « − » menaient 11 sur 15 (73 %) à 9 sur 9 — « il faut tout
    // réussir ». Chaque cran relisait la part sur le cran précédent, déjà
    // arrondi vers le haut (11/14, 11/13, 11/12, 11/11, 10/10, 9/9), et
    // l'arrondi s'empilait. Taper 9 d'un coup donnait 7 sur 9. On retient donc
    // la part tant qu'on ne touche qu'au nombre de questions ; elle ne se relit
    // que quand on bouge l'exigence elle-même.
    const retenue = boite.dataset.duoTaux !== undefined && boite.dataset.duoTaux !== ''
        ? Number(boite.dataset.duoTaux) : null;
    if (ex && ancien && nouveau && ancien !== nouveau) {
        // LA PART SE LIT SUR L'ANCIEN TOTAL — la première fois — et se repose
        // dans le nouveau.
        const part = Number.isFinite(retenue) && retenue !== null
            ? retenue : partDe({ nbItems: ancien, threshold: exigees });
        const voulu = seuilPourPart(nouveau, part);
        if (voulu !== undefined && voulu !== null) exigees = voulu;
        if (part !== null && part !== undefined) boite.dataset.duoTaux = String(part);
    } else if (ex && nouveau && source && (source === ex || source.matches('[data-duo-quota]'))) {
        // L'EXIGENCE A BOUGÉ À LA MAIN : c'est la nouvelle part choisie. Et
        // SEULEMENT dans ce cas — `majDuo` passe deux fois par appui (`input`,
        // puis le panneau qui relit tout), et la seconde, à nombre inchangé,
        // relisait la part sur la valeur arrondie : la dérive revenait.
        const part = partDe({ nbItems: nouveau, threshold: exigees });
        boite.dataset.duoTaux = part === null || part === undefined ? '' : String(part);
    }
    if (nouveau) boite.dataset.duoQ = String(nouveau);
    const duo = ajusterDuo({ questions: nouveau, exigees, max: Number(nb.max) });
    const actif = !evaluation && quotaCoche(boite);

    // LE RAIL SE REBORNE AVANT DE SE REPOSITIONNER. Poser la valeur d'abord la
    // ferait écrêter par l'ancien maximum : passer de 5 à 20 questions aurait
    // laissé le quota coincé à 5, et le professeur aurait cru à un plafond.
    if (ex) {
        ex.max = String(duo.questions);
        ex.value = String(duo.exigees);
        ex.disabled = !actif;
    }
    const part = boite.querySelector('[data-duo-part]');
    if (part) {
        part.style.width = actif
            ? partDuo((duo.exigees - min) / Math.max(1, duo.questions - min))
            : '0px';
    }
    const rail = boite.querySelector('[data-duo-rail]');
    if (rail) rail.classList.toggle('cfg-etape-rail--eteint', !actif);
    const unite = boite.querySelector('.cfg-etape-unite');
    if (unite) unite.textContent = `question${duo.questions > 1 ? 's' : ''}`;
    const dit = boite.querySelector('[data-duo-dit]');
    if (dit) dit.textContent = phraseDuo({ ...duo, evaluation, quota: actif });
    // LA DURÉE SUIT LE NOMBRE. Elle n'a d'intérêt que si elle bouge quand on
    // tape : figée sur la valeur d'ouverture, elle mentirait dès le premier
    // changement, ce qui est pire que de ne rien dire.
    const duree = boite.querySelector('[data-duree]');
    if (duree) {
        const hote = boite.closest('[data-exo]');
        duree.innerHTML = ditDuree((hote && hote.dataset.exo) || '', duo.questions);
    }
}

document.addEventListener('input', (e) => {
    const el = e.target.closest && e.target.closest('[data-duo], [data-duo-quota]');
    if (!el) return;
    const boite = el.closest('[data-duo-boite]');
    majDuo(boite, el);
    // Le panneau relit tout sur `change` ; un décrochage du quota n'en émet
    // pas de lui-même, et l'étape serait restée avec son ancien seuil.
    el.dispatchEvent(new Event('change', { bubbles: true }));
});

let quotaTire = null;

/** La valeur sous le doigt. La demi-poignée déborde de chaque bout du rail. */
function poserQuota(rail, ex, clientX) {
    const r = rail.getBoundingClientRect();
    const marge = 12;
    const util = Math.max(1, r.width - marge * 2);
    const t = Math.min(1, Math.max(0, (clientX - r.left - marge) / util));
    ex.value = String(Math.round(Number(ex.min) + t * (Number(ex.max) - Number(ex.min))));
    ex.dispatchEvent(new Event('input', { bubbles: true }));
}

// ON TAPE LE RAIL, LA POIGNÉE Y VA. Viser une pastille de 24 px au milieu d'un
// rail de cinquante crans n'est pas raisonnable sur un téléphone ; le rail
// natif, lui, n'écoute que sa poignée.
document.addEventListener('pointerdown', (e) => {
    const rail = e.target.closest && e.target.closest('[data-duo-rail]');
    if (!rail || rail.classList.contains('cfg-etape-rail--eteint')) return;
    const ex = rail.querySelector('[data-duo="exigees"]');
    if (!ex || ex.disabled) return;
    poserQuota(rail, ex, e.clientX);
    ex.focus({ preventScroll: true });
    quotaTire = { rail, ex };
    try { rail.setPointerCapture(e.pointerId); } catch (err) { /* souris relâchée ailleurs */ }
    e.preventDefault();
});

document.addEventListener('pointermove', (e) => {
    if (quotaTire) poserQuota(quotaTire.rail, quotaTire.ex, e.clientX);
});
document.addEventListener('pointerup', () => { quotaTire = null; });
document.addEventListener('pointercancel', () => { quotaTire = null; });


/**
 * TOUS LES RÉGLAGES D'UN SCHÉMA, RANGÉS — et c'est le rangement qui compte.
 *
 * Rémy, devant les propriétés d'une étape : « on ne comprend rien ». Les trois
 * réglages de l'aide étaient empilés à plat, au même rang que « Dimension
 * maximale » et « Unité » : on lisait « L'aide — Progressive : 2, puis 4, puis
 * le clavier », puis, juste dessous et sans lien apparent, « Passage au
 * clavier — après le premier tiers ». DEUX RÉPONSES À LA MÊME QUESTION, l'une
 * sous l'autre, et rien ne disait laquelle gouvernait. C'était le panneau qui
 * était faux, pas les réglages.
 *
 * Trois règles, donc, et elles s'appliquent aux deux panneaux — celui de
 * l'exercice et celui de l'étape, qui divergeaient jusqu'ici :
 *
 *   · CE QUI PARLE DE LA MÊME CHOSE SE TIENT ENSEMBLE, sous son propre titre.
 *   · LES VIS RESTENT DERRIÈRE « AFFINER… ». Un réglage marqué `affiner` est
 *     une correction du réglage principal : le montrer d'office, c'est laisser
 *     croire à trois décisions là où il n'y en a qu'une.
 *   · L'APERÇU SE MET SOUS CE QU'IL EXPLIQUE. Il vivait tout en bas du panneau,
 *     après le rôle de l'étape et le chronomètre — trois écrans plus loin que
 *     le réglage dont il montre l'effet.
 *
 * @param {Array} schema
 * @param {(p:Object)=>*} valeurDe
 * @param {{apercu?: boolean}} options
 */
export function champsSchema(schema, valeurDe, options = {}) {
    // UN RÉGLAGE PAR MARCHE NE S'ÉCRIT PAS DEUX FOIS. Quand le panneau porte
    // une frise, la façon de répondre se règle DANS la bulle, marche par
    // marche (voir `barreMarchesHtml`) : laisser en plus le menu global en bas
    // du panneau, ce serait deux commandes pour une décision, sans que rien ne
    // dise laquelle l'emporte — le défaut qu'on vient de corriger sur l'aide.
    //
    // Sans frise — le panneau de l'élève, où les marches sont un outil de
    // préparation qu'on lui retire —, le menu reste ce qu'il était : lui a bien
    // besoin de choisir comment il répond, il n'a simplement pas de zones où le
    // faire varier.
    const liste = schema || [];
    const tous = liste.some(p => p && p.type === 'marches')
        ? liste.filter(p => !p.parMarche) : liste;
    const groupes = new Map();
    tous.forEach(p => {
        const g = p.groupe || '';
        if (!groupes.has(g)) groupes.set(g, []);
        groupes.get(g).push(p);
    });

    const rendre = (liste) => liste.map(p => fieldHtml(p, valeurDe(p))).join('');

    /** Le repli « Affiner… », et son compte de réglages déjà touchés. */
    const affiner = (liste) => {
        const vis = liste.filter(p => p.affiner);
        if (!vis.length) return '';
        const modifies = vis.filter(p => {
            const v = valeurDe(p);
            return v !== undefined && String(v) !== String(p.default);
        });
        const dit = modifies.length
            ? ` · ${modifies.length} réglage${modifies.length > 1 ? 's' : ''} `
                + `modifié${modifies.length > 1 ? 's' : ''}`
            : '…';
        return `<details class="cfg-affiner" ${modifies.length ? 'open' : ''}>
            <summary class="cfg-affiner-tete">
                <span>Affiner${dit}</span>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor"
                     stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="m6 9 6 6 6-6"/></svg>
            </summary>
            <div class="cfg-affiner-corps">${rendre(vis)}</div>
        </details>`;
    };

    const morceau = (liste) => rendre(liste.filter(p => !p.affiner)) + affiner(liste);

    const libre = groupes.get('') || [];
    groupes.delete('');
    const nommes = [...groupes.entries()].map(([nom, liste]) => {
        const titres = options.titres || TITRES_GROUPE;
        // L'APERÇU EST LA COMMANDE, IL N'EST PLUS À CÔTÉ D'ELLE.
        //
        // Rémy, pour la troisième fois sur ce bloc : « je ne trouve toujours
        // pas cela clair vraiment et en dessous ya plein de propositions, on ne
        // comprend rien ».
        //
        // Il avait raison, et j'y étais pour quelque chose. Il y avait TROIS
        // commandes pour UNE question : le rail « L'aide » (QCM 2 · QCM 4 ·
        // Progressif · Libre), la rangée « Propositions » que je venais
        // d'ajouter, et les deux vis derrière « Affiner… ». Or « QCM 2 » VEUT
        // DIRE « 2 propositions » : le préréglage et la vis disaient la même
        // chose deux fois, sans que rien n'annonce laquelle l'emporte.
        //
        // Une seule commande, donc, et c'est l'aperçu lui-même : quatre cartes
        // qui montrent la VRAIE question telle que l'élève la verra, et qu'on
        // clique pour choisir. On ne lit plus une étiquette pour deviner un
        // résultat — on regarde le résultat et on le désigne. Le rail, la
        // phrase sous le rail et la rangée de pastilles disparaissent tous les
        // trois : c'étaient trois façons de décrire ce qu'une image montre.
        if (nom === 'aide' && options.apercu !== false) {
            return `<div class="cfg-sous-groupe">
                <div class="cfg-sous-titre">${titres[nom] || TITRES_GROUPE[nom] || nom}</div>
                <div class="cfg-apercu" data-apercu></div>
                <!-- CE QUI NE VAUT QUE POUR L'ADAPTATIF SE RETIRE QUAND ON
                     DEFINIT. Remy pose deux cas : ou l'exercice s'adapte, et
                     la seule chose a regler est jusqu'ou il a le droit de
                     monter ; ou l'on definit soi-meme, et c'est la frise qui
                     dit tout, zone par zone. Laisser le bouton dans le second
                     cas, c'est refaire exactement le defaut qu'on vient de
                     corriger : une commande sans effet a cote d'une commande
                     qui decide. C'est rafraichirApercu qui le montre ou
                     le cache.
                     (Pas d'accent grave ici : ce commentaire vit DANS un
                     litteral de gabarit, et le premier le fermerait.) -->
                <div data-si-auto>${rendre(liste.filter(p => !p.affiner && p.id !== 'aide'))}</div>
                ${affiner(liste)}
                <!-- LE RAIL RESTE, MAIS ON NE LE VOIT PLUS. C'est lui qui porte
                     la valeur : la relecture du panneau la lit là, comme pour
                     tous les autres réglages, et le clavier peut encore
                     l'atteindre. Fabriquer un second état pour les cartes
                     l'aurait fait diverger du premier au premier oubli.
                     (Pas d'accent grave ici : ce commentaire vit DANS un
                     littéral de gabarit, et le premier le fermerait.) -->
                <div class="cfg-cache">${rendre(liste.filter(p => p.id === 'aide'))}</div>
            </div>`;
        }
        return `<div class="cfg-sous-groupe">
            <div class="cfg-sous-titre">${titres[nom] || TITRES_GROUPE[nom] || nom}</div>
            ${rendre(liste.filter(p => !p.affiner))}
            ${affiner(liste)}
        </div>`;
    }).join('');

    return morceau(libre) + nommes;
}

/**
 * LE TITRE D'UN GROUPE DIT LA QUESTION, PAS LA CATÉGORIE. « Comment l'élève
 * répond » se comprend sans avoir jamais ouvert le logiciel ; « Aide » non.
 *
 * Et il change de personne selon qui lit. Le même bloc est rendu dans le
 * panneau du professeur — qui règle pour sa classe — et dans celui que l'élève
 * ouvre avant de jouer : « Comment l'élève répond » sur l'écran de l'élève
 * parlerait de quelqu'un d'autre que lui.
 */
/**
 * LE SCHÉMA DES RÉGLAGES, PRIVÉ DE CE QUI NE PEUT PAS AGIR.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * TROIS CAS, ET ILS SE DÉCIDENT EN TIRANT DE VRAIES QUESTIONS :
 *
 *   · ON NE CHOISIT JAMAIS parmi des propositions — `saisieSeule` : « Trace
 *     [AB) » ne se pose pas en vignettes, donc « Toujours 2 propositions » ne
 *     veut rien dire. Le réglage entier disparaît.
 *   · ON NE TAPE JAMAIS : « 3/4 », « [AB) », « pair » ne se tapent pas sur un
 *     pavé de chiffres. Le réglage reste — les propositions, elles, agissent —
 *     mais son cran « Directement au clavier » s'en va, et « Progressive »
 *     cesse de promettre un clavier qui ne viendra pas.
 *   · LES DEUX SONT POSSIBLES : rien ne change, c'est le cas ordinaire.
 *
 * ON CACHE, ON NE DÉSACTIVE PAS : c'est la règle de la barre d'outils du
 * constructeur, et pour la même raison — « un bouton grisé demande encore à
 * être lu pour comprendre qu'il ne sert pas ; un bouton absent ne demande
 * rien ». Et DANS LE DOUTE — générateur introuvable, question qui jette —
 * `formesPossibles` rend les deux à `true` : on ne retire pas au professeur une
 * décision sur un soupçon.
 *
 * ── POURQUOI C'EST UNE FONCTION, ET NON DIX LIGNES DANS UN PANNEAU ─────────
 *
 * RÉMY : « pour les fractions sur la droite, l'option clavier ne fonctionne
 * jamais, est ce le cas pour beaucoup d'exercices. »
 *
 * OUI : 71 des 166 exercices à générateur (`tools/clavierDuCatalogue.mjs`).
 * Ces dix lignes vivaient dans le panneau des ÉTAPES d'un parcours, et nulle
 * part ailleurs — le panneau d'avant-partie, celui qu'on ouvre depuis le
 * catalogue, offrait donc le clavier sur les soixante et onze. Une règle
 * écrite une fois et appelée deux fois ne s'oublie pas à un endroit.
 */
export function selonLesFormes(schema, exo) {
    const formes = formesPossibles(exo,
        exo && exo.generatorId ? getGenerator(exo.generatorId) : null, makeRng);
    return (schema || []).flatMap((c) => {
        if (!c) return [];
        if (c.id === 'clavier') return formes.clavier ? [c] : [];
        // « RECOMMENCER À CHAQUE MARCHE » N'A DE SENS QU'AVEC DES MARCHES qui se
        // partagent les questions (remarque 146), et des propositions à donner.
        if (c.id === 'escalierParMarche') {
            return formes.propositions && (schema || []).some(p => p && p.type === 'marches'
                && p.partage !== false) ? [c] : [];
        }
        // LA RÉPARTITION EST UN CHAMP CACHÉ, ET C'EST ELLE QUI TENAIT L'APERÇU.
        // MESURÉ : après avoir retiré le rail des cinq « pas à pas », le
        // panneau montrait encore DOUZE BANDES de frise — on avait retiré la
        // commande et laissé le tableau de bord, ce qui est pire qu'avant. Le
        // groupe « aide » se dessine dès qu'un de ses réglages survit ;
        // `repartition` en fait partie.
        if (c.id === 'repartition') return formes.propositions ? [c] : [];
        // La portée de la frise suit la frise : sans propositions, ni l'une ni
        // l'autre n'a de sens (remarque 150).
        if (c.id === 'frise') return formes.propositions ? [c] : [];
        if (c.id !== 'aide') return [c];
        if (!formes.propositions) return [];
        if (formes.clavier) return [c];
        return [{
            ...c,
            options: (c.options || [])
                .filter(o => o.value !== 'clavier')
                .map(o => (o.value === 'progressive'
                    ? { ...o, label: 'Progressive : 2 propositions, puis 4 (recommandé)' }
                    : o)),
            aide: 'En progressif, l\'exercice monte tout seul : deux propositions, '
                + 'puis quatre. Ici la réponse n\'est pas un nombre — un mot, une '
                + 'fraction, une notation — et le pavé ne peut pas la recevoir : '
                + 'l\'escalier s\'arrête aux propositions.'
        }];
    });
}

const TITRES_GROUPE = {
    aide: 'Comment l\'élève répond'
};

export const TITRES_ELEVE = {
    aide: 'Comment tu réponds'
};

/**
 * LA VALEUR D'UN RÉGLAGE, TELLE QUE LE CHAMP DOIT LA MONTRER.
 *
 * Presque toujours « ce qui est enregistré, sinon le défaut ». Une liste de
 * marches fait exception, et c'était un mensonge du panneau : un exercice
 * réglé AVANT les cases porte encore `niveau: 2` ou `barreau: 3`, que le
 * générateur traduit très bien (`marchesCochees`) — mais le panneau, lui, ne
 * voyait pas de clé `marches`, tombait sur le défaut, et cochait TOUT. On lisait
 * donc « les quatre niveaux travaillés » au-dessus d'un exercice qui n'en
 * jouait qu'un, et le simple fait d'enregistrer sans rien toucher changeait
 * l'exercice.
 *
 * `marchesCochees` est la MÊME fonction que celle du générateur : les deux ne
 * peuvent plus diverger.
 */
export function valeurDeChamp(param, reglages) {
    const r = reglages || {};
    if (param && param.type === 'marches') {
        return marchesCochees(r, param.marches || [], param.ancien || {}).map(m => m.id);
    }
    return r[param.id] !== undefined ? r[param.id] : param.default;
}

export function fieldHtml(param, value, options = {}) {
    const id = `cfg-${param.id}`;
    // UN RÉGLAGE QUI A SA PROPRE COMMANDE N'A PAS DE CHAMP. La répartition se
    // règle dans l'aperçu, en tirant les bornes de la bande ; elle a quand même
    // besoin d'exister dans le panneau, parce que c'est là que la relecture des
    // réglages va la chercher. Un champ caché, donc, et rien à l'écran.
    if (param.cache) {
        return `<input type="hidden" data-param="${escapeAttr(param.id)}"
            id="${id}" value="${escapeAttr(String(value ?? param.default ?? ''))}">`;
    }
    const wide = param.type === 'multiselect';   // les puces prennent toute la largeur

    // UN MENU DONT LES CHOIX SONT DES PHRASES PASSE SOUS SON LIBELLÉ.
    //
    // « 6 — Cinq, et rien de donné · avec des "soit… soit…" », c'est cinquante
    // caractères : dans une demi-largeur de téléphone, on lit « 6 — Cinq, et
    // r… » et on ne sait plus ce qui est réglé. Aucune largeur ne sauve ces
    // libellés-là ; seule la LIGNE ENTIÈRE les sauve. Le réglage descend donc
    // d'un cran — libellé au-dessus, menu pleine largeur en dessous — et
    // uniquement lui : les menus courts (« Normal », « 24 × 16 ») restent sur
    // une ligne, sinon le panneau doublerait de hauteur pour rien.
    // UN MENU AVEC APERÇU prend aussi la ligne entière : l'image a besoin de
    // largeur, et dans une demi-colonne elle ne montrerait rien.
    const longOptions = param.type === 'select' && !param.echelle && ((param.options || [])
        .some(o => String(libelleOption(o)).length > 18) || !!param.apercus);
    let control = '';

    // Mémorisée : `fieldHtml` s'en sert pour choisir la branche, `glissiereHtml`
    // pour dessiner le rail. La calculer deux fois n'était pas coûteux, mais
    // deux appels, ce sont deux occasions de diverger.
    const ech = echelleGlissante(param);

    if (param.type === 'multiselect' && param.deroulant) {
        // UNE LISTE QUI SE DÉPLIE, quand les options sont des PHRASES.
        //
        // Onze familles de problèmes en pastilles au fil du texte, ce sont onze
        // lignes de libellés longs qui repoussent tout le reste du panneau hors
        // de l'écran — et le professeur n'y touche qu'une fois sur dix. Repliée,
        // la liste tient sur une ligne et dit son état (« 3 familles sur 11 ») ;
        // dépliée, elle donne les cases. « Tout cocher / tout décocher » évite
        // les onze clics qu'on faisait sinon pour n'en garder qu'une.
        const choisis = Array.isArray(value) ? value.map(String)
            : String(value || '').split(',').map(s => s.trim()).filter(Boolean);
        const n = param.options.length;
        const cochees = param.options.filter(o => choisis.includes(String(valeurOption(o)))).length;
        control = `<details class="cfg-liste" data-liste="${param.id}" data-mot="${escapeAttr(param.tout || 'éléments')}">
            <summary class="cfg-liste-tete">
                <span data-resume>${resumeListe(cochees, n, param.tout || 'tout')}</span>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor"
                     stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="m6 9 6 6 6-6"/></svg>
            </summary>
            <div class="cfg-liste-actions">
                <button type="button" class="cfg-liste-btn" data-cocher="1">Tout cocher</button>
                <button type="button" class="cfg-liste-btn" data-cocher="0">Tout décocher</button>
            </div>
            <div class="cfg-liste-corps">${param.options.map(opt => {
            const v = valeurOption(opt);
            const checked = choisis.includes(String(v)) ? 'checked' : '';
            return `<label class="cfg-liste-ligne">
                    <input type="checkbox" data-param="${param.id}" data-kind="multiselect" value="${v}" ${checked}>
                    <span>${libelleOption(opt)}</span></label>`;
        }).join('')}</div>
        </details>`;
    } else if (param.type === 'multiselect') {
        // Des options toutes courtes — les tables, les nombres de côtés — se
        // rangent en GRILLE de tuiles identiques plutôt qu'en pastilles au fil
        // du texte : les tailles ne dépendent plus du contenu, les colonnes
        // s'alignent, et une table cochée ne pousse plus ses voisines.
        const grille = param.options.every(o => String(libelleOption(o)).length <= 3);
        // Le nombre de colonnes est DIT, pas deviné. `auto-fill` remplissait la
        // largeur avec des tuiles minimales : dix tables tombaient en 6 + 4,
        // une rangée pleine et une rangée orpheline. Une grille qui compte
        // exactement ses options tient sur une ligne quand la place existe, et
        // se replie proprement en deux rangées égales sur un téléphone.
        const cols = grille ? ` style="--cfg-cols: ${param.options.length}"` : '';
        control = `<div class="cfg-chips${grille ? ' cfg-chips--grille' : ''}"${cols}>` + param.options.map(opt => {
            const v = valeurOption(opt);
            const checked = Array.isArray(value) && value.includes(v) ? 'checked' : '';
            // `aide` porte le nom en toutes lettres quand le libellé est un
            // raccourci — « 7 × 8 » dit ce qu'on va calculer, il ne dit pas
            // qu'on travaille les tables. L'infobulle rattrape la nuance sans
            // rallonger la puce.
            const titre = opt && opt.aide ? ` title="${escapeAttr(opt.aide)}"` : '';
            return `<label class="cfg-chip"${titre}>
                <input type="checkbox" data-param="${param.id}" data-kind="multiselect" value="${v}" ${checked}>
                <span>${libelleOption(opt)}</span></label>`;
        }).join('') + `</div>`;
    } else if (ech) {
        // UN RÉGLAGE QUI FORME UNE ÉCHELLE se pose au rail, pas au menu ni au
        // champ : voir `glissiereHtml` juste au-dessus.
        control = glissiereHtml(param, ech, value, id);
    } else if (param.type === 'number') {
        // UN NOMBRE SE RÈGLE DE TROIS FAÇONS, et il faut les trois : un champ
        // nu obligeait à sélectionner le contenu puis à taper — sur téléphone,
        // c'est faire monter le clavier système pour changer 4 en 5. On garde
        // donc la saisie (la plus rapide pour aller loin), on ajoute deux
        // boutons − / + (le geste évident au doigt) et la molette ou le glissé
        // vertical sur le champ (le geste évident à la souris).
        control = `<div class="cfg-stepper" data-stepper>
            <button type="button" class="cfg-step" data-step="-1" tabindex="-1" aria-label="Diminuer">−</button>
            <input type="number" inputmode="numeric" id="${id}" class="cfg-input cfg-input--num"
                data-param="${param.id}" data-kind="number" value="${value}"
                ${param.min !== undefined ? `min="${param.min}"` : ''} ${param.max !== undefined ? `max="${param.max}"` : ''}>
            <button type="button" class="cfg-step" data-step="1" tabindex="-1" aria-label="Augmenter">+</button>
        </div>`;
    } else if (param.type === 'select') {
        // UN APERÇU SOUS LE MENU, quand le schéma en donne (remarque 144, Rémy :
        // « le mode (pont calcul, arc celeste...) avec un apercu »). On choisit
        // un DESSIN : son nom ne suffit pas. L'image suit le menu (écouteur
        // `change` plus bas) ; une valeur sans aperçu — « L'élève choisit » —
        // le cache.
        const apercus = param.apercus && typeof param.apercus === 'object' ? param.apercus : null;
        control = `<select id="${id}" class="cfg-input" data-param="${param.id}" data-kind="select"${
            apercus ? ` data-apercus="${escapeAttr(JSON.stringify(apercus))}"` : ''}>` +
            param.options.map(o => {
                const v = valeurOption(o);
                return `<option value="${v}" ${String(value) === String(v) ? 'selected' : ''}>${libelleOption(o)}</option>`;
            }).join('') +
            `</select>`;
        if (apercus) {
            const src = apercus[String(value)] || '';
            control = `<div class="cfg-vignette-bloc">${control}<img class="cfg-vignette" data-apercu-de="${escapeAttr(param.id)}"
                alt="Aperçu de la présentation choisie" loading="lazy" src="${escapeAttr(src)}"${src ? '' : ' hidden'}></div>`;
        }
        // UN MENU DONT ON VEUT VOIR LES PAGES. Rémy, devant « Quelle page » du
        // Mot secret : « il n'y a pas d'apercu ». La vignette de la page choisie,
        // et un bouton qui les ouvre toutes : énigme, déroulé, solution.
        if (param.galerie) {
            control = `<div class="cfg-galerie">${control}<div class="cfg-enigmes">
                <span class="cfg-enigmes-vues" data-galerie-vue>${vueDeGalerie(value)}</span>
                <button type="button" class="cfg-liste-btn" data-galerie="${escapeAttr(param.galerie)}">👁 Voir les pages…</button></div></div>`;
        }
    } else if (param.type === 'checkbox' || param.type === 'bool' || typeof value === 'boolean') {
        // OUI / NON, jamais « true » et « false ».
        //
        // Sans cette branche, un réglage booléen tombait dans le champ texte :
        // l'élève lisait « true », et en tapant dessus il pouvait écrire
        // n'importe quoi — le clavier du téléphone montait pour éditer un mot
        // anglais qui n'a aucun sens dans une salle de classe.
        const oui = value === true || value === 'true';
        // ── UN INTERRUPTEUR, PLUS DEUX BOUTONS — la maquette « C » ────────
        //
        // RÉMY, après avoir vu cinq maquettes : « j'aime bien le C ». C'est
        // « le mot dans la piste » : OUI et NON sont écrits DANS la commande,
        // et le mot visible est celui de l'état.
        //
        // POURQUOI UN INTERRUPTEUR ET PAS DEUX BOUTONS. Deux boutons côte à
        // côte disent « choisis entre deux valeurs » ; un interrupteur dit
        // « c'est allumé ou éteint », ce qui est la question posée. Le même
        // raisonnement est écrit depuis longtemps sous la palette d'outils
        // d'auteur (`css/modules.css`, `.reglage-interrupteur`) — il valait
        // pour les 43 réglages du catalogue, et il n'y était pas appliqué.
        //
        // ET LA CIBLE TACTILE. Mesuré sur le panneau : les deux boutons
        // faisaient 67 px à eux deux — 33 chacun — pour 38 de haut, là où une
        // cible se veut de 44. L'interrupteur en fait 84 × 44 à lui seul.
        //
        // `role="switch"` ET `aria-checked` : un lecteur d'écran annonce « case
        // à cocher, cochée » pour un bouton pressé, et « interrupteur, activé »
        // pour celui-ci. Le nom vient du libellé, que le `<label>` voisin porte
        // sans `for` — les mots de la piste sont décoratifs.
        control = `<div class="cfg-oui-non" data-param="${param.id}" data-kind="bool" data-valeur="${oui}">
            <button type="button" class="cfg-inter${oui ? ' cfg-inter--oui' : ''}"
                    role="switch" aria-checked="${oui}"
                    aria-label="${escapeAttr(String(param.label || ''))}">
                <span class="cfg-inter-piste" aria-hidden="true">
                    <b class="cfg-inter-mot cfg-inter-mot--oui">OUI</b>
                    <b class="cfg-inter-mot cfg-inter-mot--non">NON</b>
                    <i class="cfg-inter-pastille"></i>
                </span>
            </button>
        </div>`;
    } else if (param.type === 'quartier') {
        // NOTRE QUARTIER (Micro Math). Rémy : « J'aimerai bien un mode dans
        // le paramètre où on peut avoir notre quartier. » Le plan est un
        // JSON de quelques kilo-octets : on ne le montre pas, on le RÉSUME
        // (« Autour du collège — 14 rues, 212 bâtiments ») et un bouton ouvre
        // la carte. Le champ caché porte le plan jusqu'à `readParams`.
        const plan = lirePlan(value);
        // `&` AUSSI : un nom de lieu peut en porter un (« Place Jean & Paul »).
        const tout = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
        const json = plan ? (typeof value === 'string' ? value : JSON.stringify(value)) : '';
        control = `<div class="cfg-quartier">
            <input type="hidden" id="${id}" data-param="${escapeAttr(param.id)}" data-kind="quartier"
                value="${tout(json)}">
            <span class="cfg-quartier-resume" data-quartier-resume>${tout(plan ? resumePlan(plan) : 'Aucun quartier choisi')}</span>
            <span class="cfg-quartier-actions">
                <button type="button" class="cfg-liste-btn" data-quartier-choisir="${escapeAttr(param.id)}">${plan ? 'Changer…' : 'Choisir sur la carte…'}</button>
                <button type="button" class="cfg-liste-btn" data-quartier-retirer="${escapeAttr(param.id)}"${plan ? '' : ' hidden'}>Retirer</button>
            </span>
        </div>`;
    } else if (param.type === 'enigmes') {
        // LES ÉNIGMES CHOISIES. Rémy : « je peux les choisir dans les réglages
        // où dans l'apercu, j'ai l'énigme, le déroulé et la solution ». Cent
        // vingt-six pages ne tiennent pas dans une liste : ici leurs vignettes,
        // et un bouton qui ouvre la fenêtre (ui/choisirEnigmes.js). Le champ
        // caché porte leurs numéros (« d1,m3 ») jusqu'à `readParams`.
        const l = lireChoix(value);
        control = `<div class="cfg-enigmes">
            <input type="hidden" id="${id}" data-param="${escapeAttr(param.id)}" data-kind="enigmes" value="${l.join(',')}">
            ${lesEnigmes(l)}
            <button type="button" class="cfg-liste-btn" data-enigmes-choisir>${l.length ? 'Voir et changer…' : 'Choisir…'}</button>
        </div>`;
    } else {
        control = `<input type="text" id="${id}" class="cfg-input" data-param="${param.id}" data-kind="text" value="${value ?? ''}">`;
    }

    // LES MARCHES SE COCHENT, ET LA BARRE MONTRE LE PARTAGE.
    //
    // Rémy : « il faudrait pouvoir choisir les niveaux par checkbox, avoir un
    // nombre de questions que ça change le nombre de questions, et avoir la
    // même chose avec un peu le diagramme en barres. »
    //
    // TROIS QUESTIONS ÉTAIENT DANS UN SEUL MENU — quelles marches, combien de
    // questions, comment elles se partagent. Voir core/progression.js pour le
    // pourquoi ; ici, la forme : une liste à cocher (pliée en temps au-delà de
    // huit marches, sinon elle est illisible), et sous elle une barre qui dit
    // ce que le partage donne. La barre est remplie par le panneau, qui seul
    // connaît le nombre de questions du moment.
    if (param.type === 'marches') {
        const liste = param.marches || [];
        // Rien d'enregistré : tout est coché, SAUF les marches facultatives
        // (`marchesParDefaut`, remarque 154) — sans quoi la case dirait une
        // marche que l'exercice ne jouera pas.
        const coches = new Set((Array.isArray(value) ? value
            : marchesParDefaut(liste).map(m => m.id)).map(String));
        const groupes = groupesDeMarches(liste, param.groupes || {});
        // LE RANG DE CHAQUE MARCHE DANS LA PROGRESSION ENTIÈRE. Il sert à
        // l'en-tête d'un groupe replié, qui ne disait que son nom — Rémy :
        // « pas de numéro avant les exercices ». Replié, « La distributivité
        // simple » ne dit pas qu'elle couvre les barreaux 1 à 5.
        const rangDe = new Map(liste.map((m, i) => [String(m.id), i + 1]));
        // LA PASTILLE DE CHAQUE MARCHE, à la couleur de sa bande — remarque 150.
        // Rémy : « plus haut la liste des étapes qui ont la même couleur que
        // les couleurs utilisées ». Elle se colore au rafraîchissement de la
        // barre (`rafraichirBarreMarches`) : la couleur est le RANG parmi les
        // cochées, qui change quand on coche.
        const ligne = (m) => `<label class="cfg-liste-ligne">
            <input type="checkbox" data-param="${param.id}" data-kind="multiselect"
                value="${escapeAttr(m.id)}" ${coches.has(String(m.id)) ? 'checked' : ''}>
            <i class="cfg-puce" data-puce="${escapeAttr(m.id)}" aria-hidden="true"></i>
            <span>${escapeAttr(m.nom)}</span></label>`;
        // AU-DELÀ DE HUIT, ON PLIE PAR TEMPS. Rémy : « pour un exercice des
        // nombres relatifs il y a beaucoup d'étapes, ça risque d'être
        // illisible ». Le premier niveau tient sur trois lignes ; le second
        // n'apparaît que si on le demande.
        const corps = groupes
            ? groupes.map(g => {
                const dedans = g.marches.filter(m => coches.has(String(m.id))).length;
                // REPLIÉ QUAND IL EST ENTIER, ouvert quand il est entamé.
                // Rémy : « ça risque d'être illisible ». Tout coché est le cas
                // ordinaire, et il n'y a alors rien à lire dedans ; un temps à
                // moitié coché, au contraire, ne se comprend qu'ouvert.
                const entier = dedans === g.marches.length || dedans === 0;
                // ON NE REPLIE QUE CE QUI NE TIENT PAS — voir `PLIER_AU_DELA`.
                // Replié d'entrée, un groupe de cinq barreaux ne laissait
                // qu'un geste : prendre le temps entier. Rémy : « là on doit
                // choisir un cran, ce n'est pas cohérent, je pourrais vouloir
                // qu'un type de développement ».
                const plier = liste.length > PLIER_AU_DELA;
                return `<details class="cfg-groupe" ${entier && plier ? '' : 'open'}>
                    <summary class="cfg-groupe-tete">
                        <button type="button" class="cfg-groupe-case${
    dedans === g.marches.length ? ' cfg-groupe-case--tout'
        : (dedans ? ' cfg-groupe-case--part' : '')}"
                            data-groupe="${escapeAttr(g.cle)}"
                            aria-label="${escapeAttr(`Cocher ou décocher ${g.nom}`)}"></button>
                        <b>${escapeAttr(g.nom)}</b>
                        <span class="cfg-groupe-rangs">${(() => {
    const rangs = g.marches.map(m => rangDe.get(String(m.id))).filter(Boolean);
    if (!rangs.length) return '';
    const a = Math.min(...rangs), b = Math.max(...rangs);
    return a === b ? `n° ${a}` : `n° ${a} à ${b}`;
})()}</span>
                        <em>${dedans}/${g.marches.length}</em>
                    </summary>
                    <div class="cfg-liste-corps">${g.marches.map(ligne).join('')}</div>
                </details>`;
            }).join('')
            : `<div class="cfg-liste-corps">${liste.map(ligne).join('')}</div>`;

        // LE RÉGLAGE EXPRESS — Rémy : « tu peux faire un bouton réglage express
        // pour avoir tout et cela se répartit équitablement entre le nombre de
        // questions ».
        //
        // « Tout cocher » ne faisait que la moitié : il cochait les cases et
        // LAISSAIT le partage sur mesure. Qui avait tiré une borne la veille
        // retrouvait ses vingt-deux questions entassées sur trois barreaux,
        // sans rien pour le dire. Le bouton express fait les deux d'un geste,
        // et c'est le geste qu'on fait vraiment en préparant : « tout, à parts
        // égales ». Les deux autres restent : « tout cocher » sans toucher au
        // partage, et « tout décocher » qui est le premier temps d'un choix
        // court.
        // SANS PARTAGE, NI BARRE NI « À PARTS ÉGALES » : le jeu monte tout seul,
        // et ce sont ses réussites qui font le partage — voir `paramMarches`.
        const partage = param.partage !== false;
        control = `<div class="cfg-marches" data-marches>
            <div class="cfg-liste-actions">
                ${partage ? `<button type="button" class="cfg-liste-btn cfg-liste-btn--express"
                        data-cocher="1" data-equitable="1"
                        title="Coche tout et partage les questions à parts égales"
                        >Tout, à parts égales</button>` : ''}
                <button type="button" class="cfg-liste-btn" data-cocher="1">Tout cocher</button>
                <button type="button" class="cfg-liste-btn" data-cocher="0">Tout décocher</button>
            </div>
            ${corps}
            ${partage ? `<div class="cfg-barre" data-barre-marches
                data-mot="${escapeAttr(param.mot || 'marche')}"></div>` : ''}
        </div>`;
        return `<div class="cfg-field cfg-field--wide">
            <label class="cfg-label">${param.label}${infoBtn(options.aide || param.aide, options.aideId)}</label>
            ${control}
        </div>`;
    }

    // LA RÉPARTITION DIT CE QU'ELLE VA FAIRE, sous elle-même.
    //
    // Rémy : « on ne comprend pas grand-chose ». Une bulle d'aide explique la
    // RÈGLE ; ce qui manquait est le RÉSULTAT — « 12 questions pour 6 marches :
    // 2 chacune » —, et il change avec le nombre de questions, donc il ne peut
    // pas vivre dans un texte figé. Le panneau le remplit et le tient à jour
    // (`majRepartition`) ; c'est le même principe que l'aperçu de l'escalier de
    // l'aide, en une ligne au lieu d'une frise.
    const dit = param.id === 'repartition'
        ? '<p class="cfg-dit" data-dit-repartition role="status"></p>' : '';

    // L'explication peut venir du schéma lui-même (`aide`) : un réglage dont le
    // libellé ne suffit pas se documente là où il est défini, pas au point
    // d'appel — sinon l'aide n'existe que dans un seul des trois panneaux.
    return `<div class="cfg-field${wide ? ' cfg-field--wide' : ''}${longOptions ? ' cfg-field--long' : ''}">
        <label class="cfg-label" for="${id}">${param.label}${infoBtn(options.aide || param.aide, options.aideId)}</label>
        ${control}
        ${dit}
    </div>`;
}

/**
 * Le fondu de bas de liste : posé tant qu'il reste des réglages sous le pli,
 * retiré dès qu'on touche le fond.
 *
 * On l'ACTUALISE au défilement et au redimensionnement, pas seulement à
 * l'ouverture : déplier une liste de familles ou faire monter le clavier
 * change la hauteur du contenu, et un fondu qui reste alors qu'on est en bas
 * ressemble à un texte effacé.
 */
export function marquerFondu(el) {
    if (!el) return;
    const maj = () => el.classList.toggle('cfg-encore',
        el.scrollHeight - el.scrollTop - el.clientHeight > 6);
    maj();
    if (el._fondu) return maj;
    el._fondu = true;
    el.addEventListener('scroll', maj, { passive: true });
    el.addEventListener('toggle', () => requestAnimationFrame(maj), true);
    window.addEventListener('resize', maj);
    return maj;
}

// Sorti du littéral de gabarit : les apostrophes d'un texte français y sont
// une source d'erreurs de syntaxe silencieuses.
const SCOPE_TIP = "« À toute l'étape » : un seul compte à rebours pour l'ensemble "
    + "des questions. « À chaque question » : il repart à zéro à chaque question, "
    + "et une question non répondue à temps est comptée fausse.";

/** Point d'interrogation portant l'explication ; rien du tout s'il n'y en a pas. */
function infoBtn(aide, id) {
    if (!aide && !id) return '';
    return `<button type="button" class="cfg-info" ${id ? `id="${id}"` : ''}
        data-tip="${aide ? escapeAttr(aide) : ''}" aria-label="Explication">?</button>`;
}

function escapeAttr(s) {
    return String(s).replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

// --- L'aperçu de l'aide -----------------------------------------------------
//
// Rémy : « il faut un apercu de ce que cela donne ».
//
// Le réglage « L'aide » s'appelait « Progressive (recommandé) », et ces deux
// mots ne disent PAS que dix questions donneront trois vrai/faux, cinq
// questions à quatre propositions, puis deux réponses tapées. Le professeur ne
// pouvait le découvrir qu'en classe. L'aperçu déroule l'exercice pour lui et
// dessine ce que l'élève aura sous les yeux, tranche par tranche.
//
// LARGEUR PROPORTIONNELLE AU NOMBRE DE QUESTIONS. Une vignette qui couvre huit
// questions est quatre fois plus large que celle qui en couvre deux : le ruban
// se lit alors comme la barre de progression de l'exercice, et l'on voit du
// premier coup d'œil qu'un réglage passe l'essentiel du temps sur une seule
// marche. Trois vignettes de même taille auraient laissé croire à trois tiers.
//
// LE CALCUL N'EST PAS ICI. `core/apercuAide.js` déroule l'exercice avec les
// vraies règles ; ce fichier ne fait que le dessiner. Un aperçu qui recopie les
// règles est un aperçu qui se met à mentir dès qu'elles changent.

/**
 * UNE VRAIE QUESTION DANS LA VIGNETTE — et non trois barres grises.
 *
 * Rémy : « il faut le vrai aperçu ». Les rectangles disaient la FORME (combien
 * de propositions, un pavé ou non) et rien du CONTENU : on ne pouvait pas voir
 * qu'un réglage donnait « 6 + 3 × 4 » plutôt que « 2 + 3 », ni que les
 * distracteurs se ressemblaient trop. Or c'est cela qu'on regarde avant de
 * lancer une séance.
 *
 * On tire donc UNE question au vrai générateur, avec les réglages du palier.
 * Le tirage est à graine FIXE : sans elle, l'aperçu changerait de question à
 * chaque pixel de glissé et deviendrait illisible — on veut voir l'effet du
 * réglage, pas celui du hasard.
 *
 * Un générateur qui n'existe pas, qui refuse ces réglages ou qui met trop
 * longtemps ne casse rien : on retombe sur les rectangles, qui disent au moins
 * la forme.
 */
function vraieQuestion(exoId, p, params) {
    if (!exoId) return null;
    try {
        const exo = getExerciseById(exoId);
        const propre = exo && APERCUS_AIDE[exo.apercuAide];
        if (propre) return propre.question(p, params);
        const gen = exo && exo.generatorId ? getGenerator(exo.generatorId) : null;
        if (!gen || !gen.generate) return null;
        // Les réglages du palier PAR-DESSUS ceux de l'exercice : c'est le
        // palier qui décide du nombre de propositions et du clavier.
        const reglages = {
            ...(exo.params || {}), ...params,
            propositions: p.clavier ? 0 : (p.propositions === null ? undefined : p.propositions),
            saisie: p.clavier ? 'toujours' : 'jamais'
        };
        // LE TOTAL AVEC LE RANG — remarque 150. La grille demande la question
        // 9 de douze : sans le total, un générateur à marches ne sait pas dans
        // laquelle elle tombe, et la bulle montrait une question de la première.
        const it = gen.generate(reglages, {
            index: p.de - 1, ...(p.total ? { total: p.total } : {}),
            rng: makeRng(`apercu-${exoId}-${p.de}`)
        });
        if (!it) return null;
        const texte = (it.prompt && (it.prompt.text || it.prompt.papier)) || '';
        // ON ROGNE COMME LA SESSION ROGNE. Le générateur rend toujours ses
        // distracteurs ; c'est le déroulé de l'exercice qui n'en garde que le
        // nombre voulu. Sans cela, l'aperçu montrait trois pastilles sous une
        // légende qui promettait « 2 propositions » — et un aperçu qui se
        // contredit lui-même est pire qu'un dessin gris.
        const brut = Array.isArray(it.choices) ? it.choices : [];
        const voulu = p.propositions === null ? brut.length : Math.max(2, p.propositions);
        const garde = brut.length > voulu
            // La bonne réponse d'abord, puis les distracteurs dans leur ordre :
            // on ne peut pas en retirer une au hasard, il faut garder la juste.
            ? [...brut.filter(c => c.correct), ...brut.filter(c => !c.correct)].slice(0, voulu)
            : brut;
        const choix = garde.map(texteDeChoix).filter(Boolean);
        return { texte: String(texte).replace(/<[^>]*>/g, '').trim(), choix };
    } catch { return null; }
}

/**
 * LA STRUCTURE DE L'EXERCICE TIENT SUR UNE LIGNE, ET L'APERÇU SUIT LE DOIGT.
 *
 * Rémy, cinquième passage sur ce bloc : « chaque étape est présentée en ligne.
 * Et en dessous on a une ligne avec la structure de l'exercice et un slide qui,
 * lorsqu'on le déplace, montre l'aperçu sous une petite modale qui bouge avec
 * le slide. Il faut que ce soit clair. »
 *
 * LES TROIS CARTES ÉTAIENT LE PROBLÈME. Elles disaient tout — les rangs, la
 * vraie question, le compteur — mais empilées elles faisaient trois écrans sur
 * un téléphone, et l'on ne voyait JAMAIS la progression entière d'un coup
 * d'œil. Or c'est cela qu'un professeur regarde : la forme de l'escalier, pas
 * le détail d'une marche.
 *
 * UNE FRISE, DONC, où la largeur de chaque zone EST son nombre de questions.
 * On lit la progression comme on lit un diagramme : « il passe la moitié de
 * l'exercice à deux propositions », sans compter quoi que ce soit.
 *
 * ET LA BULLE REMPLACE LES TROIS APERÇUS. Une flèche court SOUS la frise ; la
 * bulle affiche la VRAIE question de ce rang-là, avec ses vraies propositions.
 * Un seul aperçu à la fois, mais on peut le promener partout — ce qui en
 * montre vingt au lieu de trois.
 *
 * LA FLÈCHE EST SOUS LA FRISE, ET C'EST RÉMY QUI L'A VU. Elle était d'abord un
 * trait DANS la bande, exactement comme les deux bornes : trois barres
 * verticales identiques, dont une seule ne se tirait pas, et rien pour dire
 * laquelle. « Je mettrai plutôt une flèche sous la frise pour naviguer
 * dessus » — ce qui sépare pour de bon ce qui SE RÈGLE de ce qui SE REGARDE.
 *
 * LA BULLE EST AU-DESSUS DE LA FRISE, jamais en dessous. Sur une tablette, le
 * doigt couvre ce qu'il touche : une bulle posée sous le point de contact
 * serait invisible exactement pendant qu'on la consulte.
 */

/**
 * COMBIEN DE PROPOSITIONS CET EXERCICE SAIT-IL FABRIQUER ?
 *
 * MESURÉ, PAS SUPPOSÉ : sur les douze premiers exercices à propositions, huit
 * en produisent quatre, un en produit trois, deux en produisent deux. Offrir
 * « 6 propositions » sur l'un d'eux, c'est écrire une légende que l'élève ne
 * verra jamais — `reduireChoix` ramènera de toute façon la liste à ce que le
 * générateur a fait. Une interface qui promet ce qu'elle ne tiendra pas est
 * pire qu'une interface pauvre : elle apprend à se méfier d'elle.
 *
 * PLUSIEURS TIRAGES, ET LE PLUS GRAND. Certains générateurs varient d'une
 * question à l'autre ; un seul échantillon fixerait le plafond sur un tirage
 * maigre.
 *
 * ON SONDE TOUT L'EXERCICE, PAS SON DÉBUT — et c'est une erreur qu'il a fallu
 * mesurer pour voir.
 *
 * Les trois premiers tirages suffisent à un exercice homogène. Sur une
 * PROGRESSION, ils tombent tous dans la première marche, qui est par
 * construction la plus facile — donc celle qui offre le moins de propositions.
 * Mesuré sur « Multiplier des Relatifs, pas à pas », vingt-quatre questions :
 *
 *     2 2 2 2 2 2 2 2 2 2 4 4 4 4 4 4 4 4 4 4 4 4 4 4
 *
 * Les dix premières demandent seulement « positif ou négatif ? » — deux
 * réponses. Le plafond était donc fixé à DEUX pour tout l'exercice : « 4
 * propositions » devenait impossible à choisir, et une frise qui en portait
 * une, enregistrée avant, était silencieusement rabattue sur deux. Le
 * professeur réglait quatre et voyait deux, sans un mot.
 *
 * On échantillonne donc sur toute la longueur — jusqu'à huit tirages répartis
 * du premier au dernier rang, avec le total dans le contexte pour que la
 * progression avance vraiment. Huit suffisent : au-delà, on paie des tirages
 * pour un nombre qui ne bouge plus.
 */
const plafonds = new Map();

function plafondPropositions(exoId, params, total = 10) {
    if (!exoId) return null;
    const n = Math.max(1, Math.round(Number(total) || 10));
    const cle = `${exoId}|${n}|${JSON.stringify(params || {})}`;
    if (plafonds.has(cle)) return plafonds.get(cle);
    let max = null;
    try {
        const exo = getExerciseById(exoId);
        const propre = exo && APERCUS_AIDE[exo.apercuAide];
        const gen = exo && exo.generatorId ? getGenerator(exo.generatorId) : null;
        if (propre) max = propre.plafond;
        else if (gen && gen.generate) {
            const combien = Math.min(n, 8);
            for (let k = 0; k < combien; k++) {
                const i = combien < 2 ? 0 : Math.round(k * (n - 1) / (combien - 1));
                const it = gen.generate({ ...(exo.params || {}), ...params },
                    { index: i, total: n, rng: makeRng(`plafond-${exoId}-${i}`) });
                const q = (it && Array.isArray(it.choices)) ? it.choices.length : 0;
                if (q > (max || 0)) max = q;
            }
        }
    } catch { max = null; }
    plafonds.set(cle, max);
    return max;
}

/**
 * Les façons de répondre qu'on peut VRAIMENT offrir sur cet exercice.
 *
 * « Toutes les propositions » disparaît dès qu'on connaît le plafond : elle y
 * vaudrait exactement le plus grand nombre déjà proposé, et deux entrées qui
 * font la même chose sous deux noms différents ne sont pas un choix.
 */
function modesPossibles(exoId, params, total = 10) {
    const max = plafondPropositions(exoId, params, total);
    if (!max) return MODES_ZONE.map(m => m.cle);
    return MODES_ZONE
        .filter(m => m.clavier || (m.propositions !== null && m.propositions <= max))
        .map(m => m.cle);
}

/**
 * CE QU'UNE MARCHE SAIT FAIRE : combien de propositions au plus, et si ses
 * questions se tapent.
 *
 * Rémy, devant l'aperçu de « Divisible, oui ou non ? » qui annonçait « QCM 4 »
 * à la question 2 : « Question en suspens, oui bien vu ». MESURÉ : le plafond
 * de `plafondPropositions` est celui de TOUT l'exercice — ses trois marches
 * tirées ensemble —, et la troisième (« la liste des diviseurs ») propose
 * quatre réponses. La grille promettait donc quatre propositions dans la
 * marche « divisible », où l'élève ne voit jamais que Oui et Non, et le
 * clavier là où rien ne se tape. On demande à CHAQUE marche ce qu'elle sait
 * faire, en tirant quelques-unes de ses questions.
 */
const formesParMarche = new Map();
function formesDeLaMarche(exo, params, m, total) {
    if (!exo || !m || !exo.generatorId) return null;
    const cle = `${exo.id}|${m.de}-${m.a}|${total}|${JSON.stringify(params || {})}`;
    if (formesParMarche.has(cle)) return formesParMarche.get(cle);
    let r = null;
    try {
        const gen = getGenerator(exo.generatorId);
        if (gen && gen.generate) {
            let max = 0, clavier = false;
            const combien = Math.min(4, m.a - m.de + 1);
            for (let k = 0; k < combien; k++) {
                const i = m.de - 1 + (combien < 2 ? 0 : Math.round(k * (m.a - m.de) / (combien - 1)));
                const it = gen.generate({ ...(exo.params || {}), ...params },
                    { index: i, total, rng: makeRng(`marche-${exo.id}-${i}`) });
                const q = (it && Array.isArray(it.choices)) ? it.choices.length : 0;
                if (q > max) max = q;
                if (itemPeutAllerAuClavier(it)) clavier = true;
            }
            r = { max, clavier };
        }
    } catch { r = null; }
    formesParMarche.set(cle, r);
    return r;
}

/**
 * LA FORME QU'UNE COLONNE PEUT TENIR DANS SA MARCHE. Une marche dont les
 * questions ont deux propositions et ne se tapent pas reste « QCM 2 », quoi
 * que dise l'escalier : c'est ce que l'élève y verra.
 */
function tenableDansLaMarche(cle, f) {
    if (!f || !f.max) return cle;
    const mode = MODES_ZONE.find(x => x.cle === cle);
    if (!mode) return cle;
    const possibles = MODES_ZONE
        .filter(x => (x.clavier ? f.clavier : (x.propositions !== null && x.propositions <= f.max)))
        .map(x => x.cle);
    return modeTenable(cle, possibles);
}

/** Le mode réellement applicable : on montre ce qui SE PASSERA. */
function modeTenable(cle, possibles) {
    if (possibles.includes(cle)) return cle;
    // Un réglage enregistré peut demander plus que l'exercice ne sait faire —
    // parce qu'il a changé de paramètres depuis. On affiche alors le plus
    // proche en dessous, qui est ce que l'élève verra pour de vrai.
    const i = MODES_ZONE.findIndex(m => m.cle === cle);
    for (let k = i - 1; k >= 0; k--) {
        if (possibles.includes(MODES_ZONE[k].cle)) return MODES_ZONE[k].cle;
    }
    return possibles[0] || MODES_ZONE[0].cle;
}

/**
 * LE CLAVIER SE DESSINE, IL NE S'ÉCRIT PAS.
 *
 * Rémy : « le clavier dans la frise ressemble à un -. » Il décrivait un vrai
 * défaut de rendu : le caractère ⌨ (U+2328) n'est présent dans presque aucune
 * police d'interface, et le navigateur le remplaçait par le glyphe le plus
 * proche qu'il trouvait — un trait. Au milieu de zones qui portent des
 * CHIFFRES, ce trait se lisait comme un moins.
 *
 * Un petit dessin en `currentColor` ne dépend d'aucune police, hérite du blanc
 * de la zone, et reste lisible à quinze pixels de large.
 */
const PAVE_SVG = '<svg class="cfg-pave" viewBox="0 0 24 16" aria-hidden="true">'
    + '<rect x="1" y="2.2" width="22" height="12.6" rx="2.4" fill="none"'
    + ' stroke="currentColor" stroke-width="1.6"/><g fill="currentColor">'
    + [[3.6, 4.7, 2.4], [7.2, 4.7, 2.4], [10.8, 4.7, 2.4], [14.4, 4.7, 2.4], [18, 4.7, 2.4],
        [5.4, 7.9, 2.4], [9, 7.9, 2.4], [12.6, 7.9, 2.4], [16.2, 7.9, 2.4],
        [6, 11.1, 12]]
        .map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="1.8" rx=".5"/>`)
        .join('')
    + '</g></svg>';

/** Les réglages d'aide d'une zone : c'est ce que la bulle doit montrer. */
function palierDeZone(zone) {
    const m = modeZone(zone.mode);
    return {
        clavier: m.clavier,
        propositions: m.clavier ? 4 : m.propositions,
        nom: m.nom
    };
}

/**
 * LE FILET D'UNE ZONE NEUVE — remarque 152 : les crans de l'escalier (2, puis
 * 4) qui sont sous elle, rabattus sur ce que l'exercice sait faire. Au clavier
 * dans Prio-Bot : « 3 » et « 2 ». Une zone qu'on vient de créer, de passer
 * d'un mode à l'autre ou de poser par un modèle part avec son filet ; une
 * frise d'avant n'en a pas, et reste stricte.
 */
export function filetParDefaut(mode, possibles) {
    const crans = ECHELONS.filter(e => !e.clavier).map(e => modeTenable(modeZone(String(e.propositions)).cle, possibles));
    // SOUS CE QUE L'ÉLÈVE VERRA, pas sous ce qui est écrit : dans Prio-Bot,
    // une zone « 4 » se voit en trois propositions, et un filet « 3 » sous
    // elle serait le même cran — un cran qui ne fait rien.
    return filetPropre(crans, modeTenable(mode, possibles));
}
/** Une frise neuve : ses modes rabattus sur ce que l'exercice sait faire, et son filet. */
const avecFilet = (zones, possibles) => (zones || []).map(z => {
    const mode = modeTenable(z.mode, possibles);
    return { ...z, mode, filet: filetParDefaut(mode, possibles) };
});

/** Le corps d'une bulle : la question et ses propositions, ou le pavé. */
function corpsDeBulle(vraie, p) {
    const pave = '<div class="cfg-bulle-pave">' + '<i></i>'.repeat(9) + '</div>';
    return vraie
        ? `<div class="cfg-bulle-q">${escapeAttr(vraie.texte)}</div>`
        + (p.clavier ? pave
            : `<div class="cfg-bulle-choix">${vraie.choix.slice(0, 8).map(c =>
                `<b>${escapeAttr(c)}</b>`).join('')}</div>`)
        // SANS GÉNÉRATEUR, ON DESSINE LA FORME. Un exercice dont on ne peut pas
        // tirer de question à la volée doit quand même dire combien de cases
        // l'élève verra — c'est la moitié de l'information.
        : `<div class="cfg-bulle-q cfg-bulle-q--vide">${p.nom}</div>`
        + (p.clavier ? pave
            : `<div class="cfg-bulle-choix">${'<b>&nbsp;</b>'.repeat(p.propositions || 6)}</div>`);
}

/**
 * LA BULLE : la vraie question de la zone qu'on a choisie.
 *
 * Elle porte trois choses et pas une de plus — les rangs de la zone, la
 * question, les propositions. Y ajouter le nom du palier serait redondant : la
 * frise, juste en dessous, le dit par sa couleur.
 *
 * `o.suffixe` dit si ces rangs se comptent dans chaque marche ; `o.de` et
 * `o.params` font tirer la question là où elle tombe dans l'exercice — à la
 * question 7 de douze, dans la deuxième marche, et non à la question 1.
 */
export function bulleApercuHtml(zones, i, params, total, exoId, o = {}) {
    const k = Math.max(0, Math.min(zones.length - 1, i));
    const zone = zones[k] || { n: total, mode: '4' };
    let de = 1;
    for (let j = 0; j < k; j++) de += zones[j].n;
    const a = de + zone.n - 1;
    const p = palierDeZone(zone);
    const decalage = Math.max(0, (o.de || 1) - 1);
    const vraie = vraieQuestion(exoId, { ...p, de: de + decalage, total: o.total },
        o.params || params);
    const suffixe = o.suffixe !== undefined ? o.suffixe
        : (marchesDeFrise(getExerciseById(exoId)) ? ' de chaque marche' : '');
    const rangs = (zone.n === 1 ? `Question ${de}` : `Questions ${de} à ${a}`) + suffixe;
    return `<div class="cfg-bulle-rang">${rangs}${o.ici
        ? ` <i class="cfg-bulle-ici">${escapeAttr(o.ici)}</i>` : ''}</div>${corpsDeBulle(vraie, p)}`;
}

/**
 * LA BULLE D'UNE QUESTION, quand l'exercice s'adapte — remarque 150.
 *
 * Rémy : « on peut toujours avoir l'aperçu ». En adaptatif il n'y a pas de
 * zone à choisir : on touche une COLONNE, et la bulle montre la vraie question
 * de ce rang sous la forme qu'elle a AU PLUS TÔT — celle de l'élève qui ne
 * s'est pas trompé. Un élève qui se trompe la verra avec moins de
 * propositions : c'est ce que dit le couloir hachuré, juste dessous.
 */
function bulleQuestionHtml(c, exoId, params, evaluation = false) {
    if (!c || !c.cle) {
        return `<div class="cfg-bulle-rang">Question ${c ? c.r : 1}</div>
            <div class="cfg-bulle-q cfg-bulle-q--vide">Pas de propositions dans cette marche</div>`;
    }
    const m = modeZone(c.cle);
    const p = { ...palierDeZone({ mode: c.cle }), de: c.r, total: c.total };
    const forme = m.clavier ? 'au clavier' : m.nom.toLowerCase();
    return `<div class="cfg-bulle-rang">Question ${c.r} · ${evaluation ? forme : `au plus tôt, ${forme}`}</div>`
        + corpsDeBulle(vraieQuestion(exoId, p, params), p);
}

/**
 * LES DEUX FAÇONS DE MENER LA PROGRESSION — et il faut CHOISIR, visiblement.
 *
 * Rémy : « mais du coup pour la progression, ok, propose le mode adaptatif
 * quand même, qu'en penses-tu ? »
 *
 * ET LES DEUX MODES NE SONT PAS DEUX RÉGLAGES DU MÊME OBJET. L'adaptatif ne
 * suit AUCUN calendrier : il monte l'élève d'un barreau après trois réussites
 * du premier coup, puis deux, et le redescend après deux ratés (voir `ECHELONS`
 * dans core/aide.js). Deux élèves de la même classe n'y font pas les mêmes
 * questions — ce qui est tout l'intérêt, et ce qu'aucun nombre écrit d'avance
 * ne peut rendre.
 */
const MODES_PROGRESSION = [
    {
        v: 'auto', nom: 'L’exercice s’adapte',
        // « APRÈS DES RÉUSSITES », et non plus « trois » : depuis la remarque
        // 146, l'escalier se règle sur la longueur de la marche (une marche de
        // quatre questions monte après une seule).
        dit: 'Il monte d’un cran après des réussites, redescend après deux ratés. '
            + 'Chaque élève avance à son rythme.'
    },
    {
        v: 'defini', nom: 'Je définis',
        dit: 'Les mêmes questions pour toute la classe, dans l’ordre que tu écris.'
    }
];

/**
 * DEUX ONGLETS, ET LA PHRASE DE CELUI QU'ON A CHOISI — remarque 150.
 *
 * Les deux grandes cartes disaient chacune leur phrase, en permanence : quatre
 * lignes au-dessus d'un dessin qui, maintenant, montre les deux modes à lui
 * seul. La maquette retenue par Rémy (« je pense que 1, c'est bien ») les
 * range en onglets ; la phrase reste, mais une seule, celle du mode actif.
 */
function choixProgression(adaptatif, evaluation = false) {
    const ici = MODES_PROGRESSION.find(m => (m.v === 'auto') === adaptatif);
    // EN SÉANCE NOTÉE, L'ADAPTATIF NE S'ADAPTE PAS — remarque 153. La phrase
    // « il monte d'un cran… » y serait fausse ; elle est REMPLACÉE, pas
    // doublée d'un bandeau : Rémy, « ça n'alourdit pas l'ergonomie ? ».
    const dit = adaptatif && evaluation
        ? 'En séance notée, il ne s’adapte pas : le même déroulé pour toute la classe.'
        : ici.dit;
    return `<div class="cfg-progression" role="group" aria-label="La progression">${
        MODES_PROGRESSION.map(m => `<button type="button"
            class="cfg-prog${(m.v === 'auto') === adaptatif ? ' cfg-prog--ici' : ''}"
            data-prog="${m.v}" aria-pressed="${(m.v === 'auto') === adaptatif}"><span
            class="cfg-prog-nom">${m.nom}</span></button>`).join('')}</div>
        <p class="cfg-prog-dit${adaptatif && evaluation ? ' cfg-prog-dit--eval' : ''}">${dit}</p>`;
}

/**
 * « DANS CHAQUE MARCHE » OU « SUR TOUT L'EXERCICE » — remarque 150.
 *
 * Rémy, entre trois façons de faire : « je pense que le 3 c'est mieux » — un
 * interrupteur, que le professeur choisit, dans tout exercice à marches. Il
 * n'existe pas dans Pythagore, où l'on ne choisit que dans les marches 3, 4
 * et 5 : une frise « sur tout l'exercice » y traverserait des marches où il
 * n'y a rien à choisir.
 */
function choixPortee(parMarche) {
    return `<div class="cfg-portee" role="group" aria-label="Où vaut la frise">${
        [['marche', 'Dans chaque marche'], ['exercice', 'Sur tout l’exercice']].map(([v, nom]) => {
            const ici = (v === 'marche') === parMarche;
            return `<button type="button" class="cfg-portee-btn${ici ? ' cfg-portee-btn--ici' : ''}"
                data-frise="${v}" aria-pressed="${ici}">${nom}</button>`;
        }).join('')}</div>`;
}

/** Le petit bouton réglage au-dessus de la frise, et ses modèles. */
function menuModeles(clavierOk = true) {
    // UN `details`, ET NON UN MENU MAISON. Il s'ouvre au clavier, se ferme à
    // Échap, ne demande aucun état à garder quelque part — et la frise se
    // redessine entièrement quand on choisit, ce qui le referme tout seul.
    return `<details class="cfg-modeles">
        <summary class="cfg-modeles-btn" title="Modèles de progression"
                 aria-label="Modèles de progression">${ICONE_REGLAGE}</summary>
        <div class="cfg-modeles-liste">
            <div class="cfg-modeles-titre">Appliquer un modèle</div>
            ${MODELES_FRISE.filter(m => clavierOk || !m.parts.some(([, c]) => c === 'k'))
        .map(m => `<button type="button" class="cfg-modele"
                data-modele="${m.cle}">${m.nom}</button>`).join('')}
        </div>
    </details>`;
}

const ICONE_REGLAGE = '<svg viewBox="0 0 24 24" aria-hidden="true" width="16" height="16">'
    + '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"'
    + ' d="M4 7h10M18 7h2M4 17h4M12 17h8"/>'
    + '<circle cx="16" cy="7" r="2.4" fill="none" stroke="currentColor" stroke-width="2"/>'
    + '<circle cx="10" cy="17" r="2.4" fill="none" stroke="currentColor" stroke-width="2"/>'
    + '</svg>';

/**
 * LA GRILLE FINE — remarque 150, variante 1 de la maquette.
 *
 * Rémy : « comment pourrait-on bien lire sur un graphique les marches et
 * l'adaptabilité », puis, devant la première maquette : « il faut que les
 * graphiques soient les uns en dessous des autres, et les couleurs sont un peu
 * trompeuses : on a un vert pour les étapes mais aussi un vert pour QCM 2 ».
 * Devant la seconde : « les cases sont un peu hautes » — et, entre trois
 * hauteurs, « je pense que 1, c'est bien ».
 *
 * UNE COLONNE PAR QUESTION, ET TOUT S'ALIGNE DESSUS. En tête, les marches
 * (couleurs CHAUDES : orange, rose, jaune…) ; dessous, une rangée fine par
 * façon de répondre (couleurs FROIDES : vert, bleu, violet) ; une case pleine
 * dit ce que l'élève voit à cette question. On lit donc d'un coup d'œil
 * qu'une marche commence, et ce qui recommence avec elle.
 *
 * ET L'ADAPTATIF A ENFIN UN DESSIN. Rémy avait écarté la frise rayée qui
 * prétendait montrer « un déroulé possible » : il n'y en a pas un seul. Il y
 * en a pourtant un PLUS RAPIDE que tous les autres — l'élève qui réussit tout
 * du premier coup (`deroulePremierCoup`, la séance rejouée) — et tous les
 * autres restent DESSOUS. Le plein dit « au plus tôt », le couloir hachuré
 * « où peut rester un élève qui se trompe ». Ce n'est plus une image qui a
 * l'air d'une commande : c'est une borne, et elle est exacte.
 *
 * LES COLONNES ONT TOUTES LA MÊME LARGEUR, SANS ÉCART. L'espace entre deux
 * cases est un rembourrage INTÉRIEUR : la colonne k occupe exactement
 * [k/n, (k+1)/n] de la largeur, et les bornes posées au pourcentage tombent
 * pile entre deux colonnes. Un `gap` de grille aurait décalé chaque borne
 * d'une fraction d'écart — la leçon des « barres parfois décalées ».
 */

/** Les façons de répondre, rangées de la plus aidée à la moins aidée. */
const ORDRE_MODES = MODES_ZONE.map(m => m.cle);

/** Ce que l'exercice sait faire (choisir, taper), tiré une fois par exercice. */
const formesVues = new Map();
function formesDe(exo) {
    if (!exo) return { propositions: true, clavier: true };
    if (!formesVues.has(exo.id)) {
        let f = { propositions: true, clavier: true };
        try {
            f = formesPossibles(exo, exo.generatorId ? getGenerator(exo.generatorId) : null, makeRng);
        } catch { /* dans le doute, on ne retire rien — voir `selonLesFormes` */ }
        formesVues.set(exo.id, f);
    }
    return formesVues.get(exo.id);
}

/** La clé de mode d'une aide `{ propositions, clavier }`. */
const cleDeAide = (f) => (f.clavier ? 'k'
    : (f.propositions === null || f.propositions === undefined ? 't' : modeZone(String(f.propositions)).cle));

/**
 * LES RÉGLAGES AVEC LESQUELS ON TIRE LA QUESTION D'UN RANG : ceux de la séance,
 * marches comprises, pour que la question 9 vienne de la marche où elle tombe.
 * Pythagore fabrique sa bulle lui-même et lit la PREMIÈRE marche à QCM qu'on
 * lui donne : on lui donne donc celle de la colonne.
 */
function paramsDeQuestion(params, exo, portee, marche) {
    if (!portee || !portee.lues) return params;
    if (exo && APERCUS_AIDE[exo.apercuAide]) {
        return { ...params, marches: marche ? [String(marche.id)] : portee.lues.p.marches };
    }
    return { ...params, ...portee.lues.p };
}

/**
 * UNE COLONNE PAR QUESTION, telle que la séance la jouera : sa marche, ce que
 * l'élève y voit au plus tôt, et — en « Je définis » — la zone de la frise
 * dont elle dépend (un clic sur la colonne choisit cette zone).
 */
function colonnesDuPanneau(portee, params, exo, possibles, zones, adaptatif, evaluation = false) {
    const { total, marches, lues, parMarche, editable } = portee;
    const reglables = portee.reglables || [];
    const pJeu = { ...params, ...(lues ? lues.p : {}) };
    // CHAQUE MARCHE MONTRE SA FRISE — remarque 157 : celle qu'on règle, et pour
    // les autres la leur, qui est la commune tant qu'on ne les a pas retouchées.
    const parLaMarche = new Map();
    const zonesDeLaMarche = (la) => {
        if (la.de === editable.de || la.id === undefined) return zonesALaLongueur(zones, la.n);
        if (!parLaMarche.has(la.id)) {
            const propres = lireFrise(params, la.n, exo, true, la.id);
            parLaMarche.set(la.id, propres
                ? propres.map(x => ({ ...x, mode: modeTenable(x.mode, possibles) }))
                : zonesALaLongueur(zones, la.n));
        }
        return parLaMarche.get(la.id);
    };
    const propre = exo && APERCUS_AIDE[exo.apercuAide];
    const param = lues ? lues.param : null;
    const deroule = propre && propre.deroule
        ? propre.deroule(pJeu, total, { evaluation })
        : deroulePremierCoup(pJeu, total, r => (param ? zoneDeMarche(param, pJeu, r, total) : null),
            { evaluation });
    return deroule.map((f, k) => {
        const r = k + 1;
        const m = marches.find(z => r >= z.de && r <= z.a) || null;
        if (!f) return { r, cle: null, m, total };
        const tenable = modeTenable(cleDeAide(f), possibles);
        const col = { r, cle: propre ? tenable : tenableDansLaMarche(tenable, formesDeLaMarche(exo, pJeu, m, total)), m, total };
        if (!adaptatif && zones) {
            if (parMarche) {
                const la = m || { de: 1, n: total };
                const z = zoneDuRang(zonesDeLaMarche(la), r - la.de + 1);
                col.zone = z.i;
                col.filet = z.zone.filet;
                col.echo = la.de !== editable.de;
                // ET ON LA CHOISIT EN LA TOUCHANT — remarque 157.
                if (col.echo && reglables.some(x => x.id === la.id)) col.marche = la.id;
            } else {
                const z = zoneDuRang(zones, r);
                col.zone = z.i;
                col.filet = z.zone.filet;
            }
        }
        return col;
    });
}

/** Le dessin lui-même — voir le commentaire de tête. */
function grilleHtml(g) {
    const { colonnes, marches, rangees, echelle, editable, zones, zoneIci, qIci, adaptatif,
        reglable, parMarche, evaluation } = g;
    const reglables = g.reglables || [];
    const n = Math.max(1, colonnes.length);
    const pc = (x) => `${(x / n * 100).toFixed(3)}%`;
    const rang = (cle) => echelle.indexOf(cle);

    // LES MARCHES EN TÊTE, dans leurs colonnes. En « Je définis » dans chaque
    // marche, seule celle qu'on règle est franche : les autres REPRENNENT sa
    // frise, et le disent en pâlissant.
    // LE COMPTE DE CHAQUE MARCHE, au bout de sa bande — remarque 151 : c'est ce
    // que la poignée change, il doit se lire pendant qu'on la tire.
    const bandes = marches.map(m => {
        const terne = !adaptatif && parMarche && m.de !== editable.de;
        // UNE MARCHE TERNE QU'ON PEUT RÉGLER SE TOUCHE — remarque 157 : elle
        // devient celle qu'on règle, avec SA frise.
        const choisir = terne && reglable && reglables.some(x => x.id === m.id);
        const geste = choisir ? ` data-choisir-marche="${escapeAttr(String(m.id))}" role="button" tabindex="0"
            aria-label="${escapeAttr(`Régler la marche « ${m.nom} »`)}"` : '';
        return `<span class="cfg-g-marche cfg-zone--m${m.couleur}${terne ? ' cfg-g-marche--terne' : ''}${
    choisir ? ' cfg-g-marche--choisir' : ''}"${geste}
            style="grid-column:${m.de} / span ${m.n}" title="${escapeAttr(choisir ? `Régler « ${m.nom} »` : m.nom)}"><b><span>${
    escapeAttr(m.nom)}</span><em>${m.n} q.</em></b></span>`;
    }).join('');

    // LES POIGNÉES DES MARCHES — remarque 151. Rémy, devant la maquette : « oui
    // super, elles ne sont pas très belles et grosses mais c'est le principe ».
    // Une poignée entre deux marches VOISINES de la liste cochée — `k` est le
    // rang de la première, celui que la barre du dessus emploie pour la même
    // borne (`poserBorneDeMarche`). Entre deux marches que sépare une marche
    // vide, pas de poignée : la marche vide n'a pas de colonne ici, et c'est la
    // barre, qui la montre en creux, qui sait la remplir.
    const poignees = g.poigneesMarches ? marches.slice(0, -1).map((m, j) => {
        const suivante = marches[j + 1];
        if (suivante.k !== m.k + 1) return '';
        return `<button type="button" class="cfg-g-poignee" data-borne-grille="${m.k}"
            style="left:${pc(m.a)}"
            aria-label="${escapeAttr(`Limite entre « ${m.nom} » et « ${suivante.nom} », après la question ${m.a}`)}"></button>`;
    }).join('') : '';
    // LE FIL qui descend dans la grille, sous la poignée qu'on tire : il dit où
    // la marche s'arrête. Il ne paraît que pendant le geste.
    const fils = g.poigneesMarches ? marches.slice(0, -1).map(m =>
        `<span class="cfg-g-fil" data-fil="${m.k}" style="left:${pc(m.a)}"></span>`).join('') : '';

    const etiquettes = rangees.map(cle => {
        const m = modeZone(cle);
        return `<span class="cfg-g-etiq cfg-zone--${cle}" title="${escapeAttr(m.nom)}">${
            m.clavier ? PAVE_SVG : (m.propositions ?? '∗')}</span>`;
    }).join('');

    const cols = colonnes.map(c => {
        const ici = adaptatif ? c.r === qIci : (c.zone === zoneIci && !c.echo && c.cle !== null);
        const cases = rangees.map(cle => {
            if (!c.cle) return '<i class="cfg-g-case cfg-g-case--sans"></i>';
            if (cle === c.cle) return `<i class="cfg-g-case cfg-zone--${cle}"></i>`;
            // LE COULOIR : les paliers SOUS celui du plus rapide, là où un
            // élève qui se trompe peut rester, quand l'exercice s'adapte ; en
            // « Je définis », les crans COCHÉS sous la zone — le filet
            // (remarque 152). En évaluation, ni l'un ni l'autre.
            const sous = !evaluation && (adaptatif ? rang(cle) >= 0 && rang(c.cle) > rang(cle)
                : filetPropre(c.filet, c.cle).includes(cle));
            if (sous) return `<i class="cfg-g-case cfg-g-couloir cfg-g-couloir--${cle}"></i>`;
            return '<i class="cfg-g-case"></i>';
        }).join('');
        const dit = c.cle ? modeZone(c.cle).nom : 'pas de propositions';
        const zone = !adaptatif && c.cle && Number.isInteger(c.zone) ? ` data-zone="${c.zone}"` : '';
        return `<button type="button" class="cfg-g-col${ici ? ' cfg-g-col--ici' : ''}${
            c.echo ? ' cfg-g-col--echo' : ''}${c.cle ? '' : ' cfg-g-col--sans'}"
            data-q="${c.r}" data-cle="${c.cle || ''}" data-tip-bas${zone}${
    zone && c.marche !== undefined ? ` data-marche="${escapeAttr(String(c.marche))}"` : ''}
            aria-label="${escapeAttr(`Question ${c.r} : ${dit}`)}">${cases}</button>`;
    }).join('');

    // LES NUMÉROS : tous jusqu'à seize colonnes ; au-delà, 1, 5, 10… et le
    // début de chaque marche, sans quoi ils se chevauchent au téléphone.
    const debuts = new Set(marches.map(m => m.de));
    // « PAS DE QCM », ÉCRIT SUR LES COLONNES HACHURÉES — remarque 153. Les
    // hachures grises le suggéraient sans le dire (les marches 1, 2 et 6 de
    // Pythagore). Écrit sur un QUART de la grille au moins — trois colonnes sur
    // douze : sur deux, au téléphone, il en faut 75 px et la grille en donne
    // 66, et on lisait « ıs de QC » (photo de la sonde, remarque 154). Plus
    // court, l'infobulle de la colonne le dit.
    const sansQcm = [];
    const assez = Math.max(2, Math.ceil(colonnes.length / 4));
    for (let k = 0; k < colonnes.length;) {
        if (colonnes[k].cle) { k++; continue; }
        let f = k;
        while (f < colonnes.length && !colonnes[f].cle) f++;
        if (f - k >= assez) sansQcm.push(`<span class="cfg-g-sans" style="left:${pc(k)};width:${pc(f - k)}"><b>pas de QCM</b></span>`);
        k = f;
    }

    const nums = colonnes.map(c => {
        const ecrit = n <= 16 || c.r === 1 || c.r % 5 === 0 || debuts.has(c.r);
        const ici = adaptatif ? c.r === qIci : false;
        return `<span${ici ? ' class="cfg-g-num--ici"' : ''}>${ecrit ? c.r : ''}</span>`;
    }).join('');

    // LES BORNES, SUR LA SEULE PLAGE QU'ON RÈGLE. `data-bande` la couvre
    // exactement : c'est elle que le geste mesure (`borneSousLeDoigt`), en
    // questions de la frise — d'une marche, ou de l'exercice.
    let bornes = '';
    if (reglable && !adaptatif && zones) {
        let cumul = 0;
        bornes = zones.slice(0, -1).map((z, k) => {
            cumul += z.n;
            return `<button type="button" class="cfg-borne" data-borne="${k}"
                style="left:${(cumul / editable.n * 100).toFixed(3)}%"
                aria-label="${escapeAttr(`Limite après la question ${cumul}`)}"></button>`;
        }).join('');
    }
    const bande = !adaptatif && zones
        ? `<div class="cfg-g-bande" data-bande style="left:${pc(editable.de - 1)};width:${
            pc(editable.n)}">${bornes}</div>` : '';

    return `<div class="cfg-grille" style="--cfg-n:${n}">
        ${bandes ? `<span></span><div class="cfg-g-marches">${bandes}${poignees}</div>` : ''}
        <div class="cfg-g-etiqs">${etiquettes}</div>
        <div class="cfg-g-cols">${cols}${sansQcm.join('')}${bande}${fils}</div>
        <span></span><div class="cfg-g-nums">${nums}</div>
    </div>`;
}

/**
 * TOUT LE BLOC « COMMENT L'ÉLÈVE RÉPOND » : les onglets, l'interrupteur, la
 * bulle, la grille, et les commandes de la zone choisie.
 *
 * `total` est la longueur de la FRISE — une marche, ou l'exercice. `opts.portee`
 * (voir `porteeDe`) donne l'exercice entier : ses marches, sa longueur, la
 * plage qu'on règle. Sans elle — côté élève, et dans les épreuves —, on
 * dessine la frise seule, sur sa longueur.
 *
 * `choisie` est l'INDICE DE LA ZONE choisie ; `opts.q`, le RANG de la question
 * choisie en adaptatif. Ils vivent dans le DOM (`data-zone-ici`, `data-q-ici`) :
 * deux panneaux peuvent être ouverts en même temps, et une variable de module
 * ferait sauter la sélection de l'un quand on touche l'autre.
 */
export function apercuAideHtml(params, total, exoId = '', choisie = 0, reglable = true, opts = {}) {
    const exo = exoId ? getExerciseById(exoId) : null;
    const portee = opts.portee || null;
    const garde = marchesDeFrise(exo);
    const parMarche = portee ? portee.parMarche : (!!garde || params.frise === 'marche');
    const ecrites = lireFrise(params, total, exo, parMarche, portee ? portee.editable.id : null);
    const adaptatif = !ecrites;

    // CÔTÉ ÉLÈVE, L'ADAPTATIF N'A RIEN À MONTRER : ce n'est pas à lui de régler,
    // et son déroulé, c'est lui qui va le faire.
    if (adaptatif && !reglable) return '';
    if (adaptatif && !portee) return choixProgression(true);

    const possibles = modesPossibles(exoId, params, total);
    // ON MONTRE CE QUI SE PASSERA, pas ce qui a été demandé : un mode enregistré
    // que l'exercice ne sait plus tenir s'affiche au plus proche en dessous.
    const zones = ecrites ? ecrites.map(z => ({ ...z, mode: modeTenable(z.mode, possibles) })) : null;
    const i = zones ? Math.max(0, Math.min(zones.length - 1, Math.round(choisie) || 0)) : 0;
    const clavierOk = possibles.includes('k') && formesDe(exo).clavier
        && !(adaptatif && params.clavier === false);

    const evaluation = !!opts.evaluation;
    const avecLeJeu = !!(portee && reglable);
    const editable = avecLeJeu ? portee.editable : { de: 1, n: total };
    const marches = avecLeJeu ? portee.marches : [];
    const colonnes = avecLeJeu
        ? colonnesDuPanneau(portee, params, exo, possibles, zones, adaptatif, evaluation)
        : Array.from({ length: total }, (_, k) => {
            const z = zoneDuRang(zones, k + 1);
            return { r: k + 1, cle: z.zone.mode, zone: z.i, total, filet: z.zone.filet };
        });

    // L'ÉCHELLE DE L'ADAPTATIF : 2, puis 4, puis le clavier — rabattue sur ce
    // que l'exercice sait faire, et sans le clavier quand il est décoché.
    const echelle = [...new Set(ECHELONS.map(cleDeAide).map(c => modeTenable(c, possibles)))]
        .filter(c => c !== 'k' || clavierOk);
    const base = adaptatif ? echelle
        : ['2', '4', ...(clavierOk ? ['k'] : [])].map(c => modeTenable(c, possibles));
    const filets = adaptatif || evaluation ? [] : colonnes.flatMap(c => (c.cle ? filetPropre(c.filet, c.cle) : []));
    const vus = new Set([...base, ...colonnes.map(c => c.cle).filter(Boolean), ...filets]);
    const rangees = ORDRE_MODES.filter(c => vus.has(c)).reverse();

    // LA BULLE ET SA FLÈCHE. En « Je définis », au-dessus du centre de la zone
    // choisie (Rémy : « la flèche de la bulle de l'aperçu est au-dessus du
    // centre horizontal de la zone ») ; en adaptatif, au-dessus de la colonne
    // touchée. Les fractions sont celles de la GRILLE : la colonne des
    // étiquettes, à gauche, est rattrapée en CSS (`--cfg-g-etiq`).
    let bulle, centre, qIci = 0;
    if (adaptatif) {
        const q = colonnes.find(c => c.r === Number(opts.q) && c.cle)
            || colonnes.find(c => c.cle) || colonnes[0];
        qIci = q.r;
        centre = (q.r - 0.5) / colonnes.length;
        bulle = bulleQuestionHtml(q, exoId, paramsDeQuestion(params, exo, portee, q.m), evaluation);
    } else {
        let avant = 0;
        for (let k = 0; k < i; k++) avant += zones[k].n;
        centre = (editable.de - 1 + avant + zones[i].n / 2) / colonnes.length;
        const laMarche = avecLeJeu ? (marches.find(m => m.de === editable.de) || null) : null;
        // « ICI LA 7 » — remarque 153. « Question 1 de chaque marche » ne disait
        // pas laquelle on regarde, quand la marche qu'on règle ne commence pas
        // au début : la bulle donne son rang dans l'exercice.
        const deIci = editable.de + avant;
        const ici = avecLeJeu && parMarche && editable.de > 1
            ? (zones[i].n === 1 ? `· ici la ${deIci}` : `· ici ${deIci} à ${deIci + zones[i].n - 1}`) : '';
        bulle = bulleApercuHtml(zones, i, params, total, exoId, {
            // « DE CETTE MARCHE » quand on en règle une — remarque 157 : la
            // frise ne vaut plus pour toutes.
            suffixe: !parMarche ? '' : (laMarche && editable.id !== undefined ? ' de cette marche'
                : ` de chaque marche${garde ? ' à QCM' : ''}`),
            ici,
            de: editable.de,
            total: avecLeJeu ? portee.total : total,
            params: paramsDeQuestion(params, exo, avecLeJeu ? portee : null, laMarche)
        });
    }

    const grille = grilleHtml({
        colonnes, marches, rangees, echelle, editable, zones, zoneIci: i, qIci,
        adaptatif, reglable, parMarche, evaluation,
        reglables: avecLeJeu ? (portee.reglables || []) : [],
        // LES POIGNÉES DES MARCHES suivent la règle de la barre du dessus : le
        // professeur seulement (l'élève n'a pas les cases), et huit marches
        // cochées au plus — au-delà, onze poignées sur trois cent soixante
        // pixels ne se visent plus au doigt.
        poigneesMarches: avecLeJeu && !!portee.lues && portee.lues.coupe.length <= 8
    });

    // DEUX FRISES, DEUX TITRES. Rémy : « Comment gères-tu les étapes et les
    // propositions de réponse (QCM 2, 4, clavier) ? J'ai du mal à comprendre. »
    // Le titre parle à celui qui lit : un écran d'élève qui parlerait d'un
    // élève à la troisième personne parlerait de quelqu'un d'autre que lui.
    const qui = reglable ? 'Comment l\'élève répondra' : 'Comment tu répondras';
    const nQ = (x) => `${x} question${x > 1 ? 's' : ''}`;
    // DANS UNE MARCHE, LE TITRE LE DIT : la frise ne couvre pas l'exercice, elle
    // couvre chacune des marches (remarques 149 et 150).
    // ET QUAND ON EN RÈGLE UNE, LE TITRE LA NOMME — remarque 157 : chacune a
    // maintenant sa frise.
    const reglee = avecLeJeu && parMarche && editable.id !== undefined
        ? marches.find(m => m.id === editable.id) : null;
    const surQuoi = adaptatif ? `sur ${nQ(colonnes.length)}`
        : (reglee ? `dans la marche « ${escapeAttr(reglee.nom)} » (${nQ(total)})`
            : (parMarche ? `dans chaque marche${garde ? ' à QCM' : ''} (${nQ(total)})` : `sur ${nQ(total)}`));
    // CE QU'ON N'AURAIT PAS DEVINÉ : les autres marches se règlent aussi.
    const autres = reglee && !evaluation && (portee.reglables || []).length >= 2
        ? '<p class="cfg-g-autres">Chaque marche a sa frise : touche une autre marche pour la régler.</p>' : '';

    const legende = adaptatif && !evaluation ? `<div class="cfg-g-legende">
            <span><i class="cfg-g-leg cfg-g-leg--plein"></i>au plus tôt : un élève qui réussit tout</span>
            <span><i class="cfg-g-leg cfg-g-leg--couloir"></i>où peut rester un élève qui se trompe</span>
        </div>` : (!adaptatif && filets.length ? `<div class="cfg-g-legende">
            <span><i class="cfg-g-leg cfg-g-leg--plein"></i>ta frise</span>
            <span><i class="cfg-g-leg cfg-g-leg--couloir"></i>où il peut redescendre — ce que tu as coché</span>
        </div>` : '');

    return `${reglable ? choixProgression(adaptatif, evaluation) : ''}
        ${reglable && !adaptatif && avecLeJeu && !garde && marches.length >= 2 ? choixPortee(parMarche) : ''}
        <div class="cfg-apercu-titre">
            <span>${qui}, ${surQuoi}</span>
            ${reglable && !adaptatif ? menuModeles(clavierOk) : ''}
        </div>
        <!-- data-zone-ici, ET SURTOUT PAS data-zone : les colonnes de la grille
                 portent deja data-zone, et un closest('[data-zone]') lance
                 depuis un bouton de reglage remontait jusqu'a la scene. Tout
                 clic dans le bloc etait donc lu comme un clic de zone, qui
                 redessinait tout — et l'ecouteur suivant, celui des vraies
                 commandes, ne trouvait plus que des noeuds detaches. Aucun
                 reglage ne passait.
                 (Pas d'accent grave ici : ce commentaire vit DANS un
                 litteral de gabarit, et le premier le fermerait.) -->
        <div class="cfg-scene" data-scene data-zone-ici="${i}" data-q-ici="${qIci}">
            <div class="cfg-bulle" data-bulle style="--cfg-bulle-f:${centre.toFixed(4)}">
                ${bulle}
            </div>
            ${grille}
            ${legende}
            ${autres}
            ${reglable && !adaptatif ? commandesZone(zones, i, possibles, { evaluation }) : ''}
        </div>`;
}

/**
 * LES COMMANDES DE LA ZONE CHOISIE — et d'elle seule.
 *
 * Rémy : « quand on clique sur une zone, on a un switch proposition / clavier.
 * S'il est sur proposition, on peut choisir le nombre de propositions. On peut
 * ajouter ou supprimer des zones. »
 *
 * LE SWITCH D'ABORD, LE NOMBRE ENSUITE, ET LE NOMBRE DISPARAÎT AU CLAVIER.
 * C'était le défaut de la version d'avant : un seul bouton − / + parcourait
 * une échelle qui allait de « 2 propositions » jusqu'au clavier en passant par
 * « toutes ». Deux questions de nature différente sur le même axe — répond-on
 * en choisissant ou en écrivant ? et, si l'on choisit, parmi combien ? — donc
 * un « + » qui, au dernier cran, changeait de sujet sans prévenir.
 *
 * UNE SEULE ZONE À LA FOIS. La frise dit l'ensemble, cette ligne dit le détail
 * de ce qu'on touche, et rien d'autre n'est à l'écran.
 */
function commandesZone(zones, i, possibles = MODES_ZONE.map(x => x.cle), o = {}) {
    const zone = zones[i];
    const m = modeZone(zone.mode);
    let de = 1;
    for (let k = 0; k < i; k++) de += zones[k].n;
    const a = de + zone.n - 1;

    // UN SEUL RANG DE BOUTONS : 2 · 3 · 4 · clavier. Rémy : « au niveau
    // présentation, mets un switch 2, 3, 4, icône clavier ».
    //
    // C'ÉTAIT DEUX QUESTIONS POUR UNE SEULE DÉCISION. Il y avait un premier
    // interrupteur « Propositions / Clavier », puis, en dessous et seulement
    // parfois, un − / + pour le nombre. Or le professeur ne se demande jamais
    // « propositions ou clavier ? » avant « combien ? » : il se demande
    // COMMENT ON RÉPOND ICI, et la réponse est un nombre, ou le pavé. Un seul
    // rang, qui montre du même coup tout ce que cet exercice sait faire.
    const rang = possibles.map(c => {
        const x = modeZone(c);
        return `<button type="button" class="cfg-bsc${c === zone.mode ? ' cfg-bsc--ici' : ''}"
            data-zmode="${c}" aria-pressed="${c === zone.mode}"
            title="${escapeAttr(x.nom)}" aria-label="${escapeAttr(x.nom)}"
            >${x.clavier ? PAVE_SVG : (x.propositions ?? '∗')}</button>`;
    }).join('');

    // LA CROIX ET LE PLUS SONT COLLÉS AU LIBELLÉ DE LA ZONE. Rémy : « à côté de
    // "Questions 1 à 5", rajouter une petite croix rouge pour supprimer et un
    // petit bouton pour ajouter ». Ils tenaient une ligne entière à eux deux,
    // en toutes lettres, alors qu'ils agissent sur la zone dont le libellé est
    // juste à gauche — et cette ligne poussait le reste hors de l'écran.
    return `<div class="cfg-zreglages">
        <div class="cfg-zligne">
            <span class="cfg-zquoi"><i class="cfg-zpuce cfg-zpuce--${m.cle}"></i>${
    zone.n === 1 ? `Question ${de}` : `Questions ${de} à ${a}`}</span>
            <span class="cfg-zactions">
                <button type="button" class="cfg-zx" data-zsupp
                        ${zones.length <= 1 ? 'disabled' : ''}
                        title="Retirer cette zone" aria-label="Retirer cette zone">✕</button>
                <button type="button" class="cfg-zplusmini" data-zplus
                        ${zones.length >= ZONES_MAX || zone.n < 2 ? 'disabled' : ''}
                        title="Ajouter une zone après celle-ci"
                        aria-label="Ajouter une zone après celle-ci">+</button>
            </span>
        </div>
        <div class="cfg-bascule" role="group" aria-label="Comment l'élève répond ici">${rang}</div>
        ${ligneFilet(zone, possibles, o)}
    </div>`;
}

/**
 * LE FILET DE LA ZONE CHOISIE — remarque 152. Rémy : « il faudrait pouvoir
 * cocher les cases ». Ici, et pas dans la grille : une case de la grille fait
 * 28 × 12 pixels au téléphone, le doigt en couvre quarante.
 *
 * On ne propose que ce qui est SOUS la zone et que l'exercice sait faire. En
 * évaluation, la ligne reste, grisée, et dit pourquoi : ce qui est coché ne se
 * perd pas, et revient si la séance repasse en entraînement.
 */
function ligneFilet(zone, possibles, o = {}) {
    const ordre = MODES_ZONE.map(m => m.cle);
    const dessous = possibles
        .filter(c => c !== 'k' && c !== 't' && ordre.indexOf(c) < ordre.indexOf(zone.mode))
        .sort((a, b) => ordre.indexOf(b) - ordre.indexOf(a));
    if (!dessous.length) {
        return `<div class="cfg-zfilet"><p class="cfg-zfilet-rien">Rien en dessous : ${
            escapeAttr(modeZone(zone.mode).nom.toLowerCase())}, c'est déjà le plus aidé.</p></div>`;
    }
    const coches = filetPropre(zone.filet, zone.mode);
    const eval_ = !!o.evaluation;
    return `<div class="cfg-zfilet${eval_ ? ' cfg-zfilet--eval' : ''}">
        <p class="cfg-zfilet-dit">${eval_
        ? 'S\'il se trompe deux fois de suite<small>Pas de filet en évaluation : le même déroulé pour toute la classe.</small>'
        : 'S\'il se trompe deux fois de suite, il peut redescendre à :'}</p>
        <div class="cfg-zfilet-cases" role="group" aria-label="Où il peut redescendre">${dessous.map(c => {
        const ici = coches.includes(c);
        return `<button type="button" class="cfg-zfilet-case${ici ? ' cfg-zfilet-case--ici' : ''}"
            data-zfilet="${c}" aria-pressed="${ici}"${eval_ ? ' disabled' : ''}><i class="cfg-zfilet-boite"></i><i
            class="cfg-zfilet-pastille cfg-zone--${c}"></i>${escapeAttr(modeZone(c).nom)}</button>`;
    }).join('')}</div>
    </div>`;
}

/**
 * Les réglages d'aide, LUS DANS LE PANNEAU et non dans l'objet d'origine.
 *
 * C'est la seule lecture qui ne puisse pas se désynchroniser : l'aperçu montre
 * ce que les contrôles disent à cet instant, y compris pendant un glissé, sans
 * qu'aucun panneau ait à lui transmettre quoi que ce soit.
 */
function paramsAide(racine) {
    const lire = (id) => {
        const el = racine.querySelector(`[data-param="${id}"]`);
        if (!el) return undefined;
        // UN OUI / NON N'A PAS DE `.value` : c'est un `div` qui porte son état
        // dans `data-valeur`. On lisait `el.value` — donc `undefined` — et
        // « Autoriser le clavier » n'atteignait jamais l'aperçu : la frise
        // gardait sa zone violette alors que le réglage disait le contraire.
        if (el.dataset.kind === 'bool') return el.dataset.valeur === 'true';
        if (el.dataset.kind === 'echelle') return lireListe(el.dataset.valeurs)[Number(el.value)];
        return el.value;
    };
    // LA RÉPARTITION SE LIT DANS SON CHAMP CACHÉ, comme le reste. Elle n'y
    // était pas, et l'aperçu continuait donc de montrer les nombres du
    // préréglage pendant qu'on cliquait les compteurs : la valeur changeait,
    // l'image non.
    const champRep = racine.querySelector('[data-param="repartition"]');
    const out = {
        aide: lire('aide'), clavier: lire('clavier'),
        repartition: champRep ? champRep.value : 'auto'
    };
    // LES FRISES RETOUCHÉES MARCHE PAR MARCHE — remarque 157.
    const frises = lire('frisesMarches');
    if (frises !== undefined) out.frisesMarches = frises;
    // LA PORTÉE DE LA FRISE ET « RECOMMENCER À CHAQUE MARCHE » — remarque 150 :
    // le dessin de l'adaptatif rejoue la séance, il lui faut les deux. Absents
    // du panneau, ils gardent leur défaut.
    const frise = lire('frise');
    if (frise !== undefined) out.frise = frise;
    const recommence = lire('escalierParMarche');
    if (recommence !== undefined) out.escalierParMarche = recommence;
    return out;
}

/**
 * Redessine l'aperçu d'un panneau, s'il en a un.
 *
 * `zone` : l'indice de la zone choisie (« Je définis ») ; `q` : le rang de la
 * question choisie (adaptatif). Sans eux, on garde ceux de la scène.
 */
export function rafraichirApercu(racine, zone, q) {
    const boite = racine && racine.querySelector('[data-apercu]');
    if (!boite) return;
    const portee = porteeDe(racine);
    const total = portee.editable.n;
    const params = paramsAide(racine);
    // LES MARCHES COCHÉES, pour l'exercice qui fabrique lui-même sa bulle
    // (Pythagore : l'égalité si la 3 est cochée, sinon une ligne du calcul).
    const exoIci = portee.exo;
    if (exoIci && APERCUS_AIDE[exoIci.apercuAide]) params.marches = marchesDuPanneau(racine);
    // LA ZONE CHOISIE SURVIT AU REDESSIN. Sans cela, chaque pas de borne
    // renverrait la bulle sur la première zone : on tirerait une frontière en
    // regardant une question qui parle d'ailleurs.
    const scene = boite.querySelector('[data-scene]');
    const i = zone !== undefined ? zone
        : Math.max(0, Math.round(Number(scene && scene.dataset.zoneIci)) || 0);
    const qIci = q !== undefined ? q : Math.round(Number(scene && scene.dataset.qIci)) || 0;
    const hote = racine.closest && racine.closest('[data-exo]');
    const html = apercuAideHtml(params, total,
        (hote && hote.dataset.exo) || (racine.dataset && racine.dataset.exo) || '', i,
        racine.dataset.role !== 'eleve',
        { portee, q: qIci, evaluation: racine.dataset && racine.dataset.evaluation === '1' });
    // UN REDESSIN QUI NE CHANGE RIEN NE REMPLACE RIEN — remarque 160. Mesuré :
    // le nombre de questions tapé, le premier clic sur « Je définis » se
    // perdait. Le champ, en perdant le focus SOUS ce clic, émet `change` ; le
    // bloc se redessinait à l'identique, et le bouton touché était remplacé
    // entre l'appui et le relâché — le clic tombait sur un nœud détaché.
    if (boite._html !== html) {
        boite.innerHTML = html;
        boite._html = html;
    }
    reserverLaBulle(boite);
    // « Autoriser le clavier » ne parle qu'à l'adaptatif : dès qu'il y a des
    // zones écrites, c'est la frise qui décide, et le bouton s'efface.
    //
    // ET UN ÉLÈVE NE SE L'AUTORISE PAS LUI-MÊME. C'est un choix de classe —
    // « on reste en propositions, on découvre la notion » — et le laisser sur
    // l'écran d'avant-partie serait offrir à l'élève d'éteindre la partie la
    // plus exigeante de son propre exercice.
    const eleve = racine.dataset.role === 'eleve';
    const siAuto = racine.querySelector('[data-si-auto]');
    if (siAuto) siAuto.hidden = eleve || !!lireFrise(params, total, exoIci, portee.parMarche, portee.editable.id);
    // UN TITRE SANS RIEN DESSOUS N'EST PAS UN TITRE. Côté élève, en adaptatif,
    // il n'y a ni frise (il n'y a pas de déroulé) ni réglage (ce n'est pas à
    // lui de régler) : « Comment tu réponds » surplombait alors le vide.
    const groupe = boite.closest && boite.closest('.cfg-sous-groupe');
    if (groupe) groupe.hidden = !boite.innerHTML.trim() && (!siAuto || siAuto.hidden);
}

/**
 * LA PLACE DE LA BULLE, MESURÉE ET NON DEVINÉE — remarque 153.
 *
 * La scène réservait 122 pixels au-dessus de la grille, la hauteur de la plus
 * grande bulle possible au téléphone. Sur un poste, la bulle en fait une
 * centaine de moins haut : Rémy voyait un trou de quarante pixels entre elle
 * et la grille. On réserve donc la hauteur de la bulle QU'ON A — mais en ne
 * descendant jamais d'un redessin à l'autre : une grille qui remonte et
 * redescend chaque fois qu'on touche une colonne fuirait sous le doigt (la
 * leçon de la barre des marches). La réserve ne fait que grandir, et retombe
 * à la fermeture du panneau, qui jette la boîte.
 */
function reserverLaBulle(boite) {
    const bulle = boite.querySelector('[data-bulle]');
    const scene = boite.querySelector('[data-scene]');
    const h = bulle && bulle.offsetHeight;
    if (!scene || !h) return;
    const reserve = Math.max(Number(boite.dataset.reserve) || 0, h + 12);
    boite.dataset.reserve = String(reserve);
    scene.style.paddingTop = `${reserve}px`;
}

/**
 * L'aperçu a-t-il quelque chose à montrer ? Seulement là où l'aide se règle :
 * une grille de sudoku ou un jeu autonome n'a ni propositions ni clavier, et
 * un ruban vide serait pire qu'une absence.
 */
export function aApercuAide(schema) {
    return (schema || []).some(p => p.id === 'aide');
}

// --- Infobulles -------------------------------------------------------------
//
// L'infobulle vit dans <body> et non à côté de son bouton : les panneaux qui
// la contiennent défilent, et un conteneur qui défile découpe tout ce qui en
// dépasse — le texte se retrouvait tronqué sur la gauche. Positionnée en
// `fixed` et recalée dans la fenêtre, elle ne peut plus être rognée.

let tipEl = null;

function tipNode() {
    if (!tipEl) {
        tipEl = document.createElement('div');
        tipEl.className = 'cfg-tip';
        tipEl.setAttribute('role', 'tooltip');
        document.body.appendChild(tipEl);
    }
    return tipEl;
}

function showTip(btn) {
    const texte = btn.dataset.tip;
    if (!texte) return;
    const el = tipNode();
    // LA MÊME MISE EN PAGE QUE LES BULLES DES BOUTONS (remarque 140) : une
    // tête, des paragraphes, des puces — deux bulles, une seule façon de lire.
    mettreEnPageBulle(el, texte, 'cfg-tip--longue');
    el.classList.add('cfg-tip--on');

    const b = btn.getBoundingClientRect();
    const t = el.getBoundingClientRect();
    const marge = 8;

    // Centrée sur le bouton, puis ramenée dans la fenêtre si elle déborde.
    let left = b.left + b.width / 2 - t.width / 2;
    left = Math.max(marge, Math.min(left, window.innerWidth - t.width - marge));

    // Au-dessus par défaut ; en dessous s'il n'y a pas la place — ou si le
    // bouton le demande : une colonne de la grille de l'aide a, juste
    // au-dessus d'elle, les marches et la bulle qu'une infobulle couvrirait
    // (remarque 150, vu sur la photo de la sonde).
    let top = b.top - t.height - 10;
    if (top < marge || btn.dataset.tipBas !== undefined) top = b.bottom + 10;

    el.style.left = `${Math.round(left)}px`;
    el.style.top = `${Math.round(top)}px`;
}

function hideTip() {
    if (tipEl) tipEl.classList.remove('cfg-tip--on');
}

/** Survol et focus pour la souris et le clavier, clic pour le tactile. */
/**
 * LES INFOBULLES DE LA BARRE D'OUTILS — les vraies, pas celles du système.
 *
 * Rémy : « je pense qu'il faut rajouter des tooltip ». Les boutons portaient
 * bien un `title`, mais un `title` n'est pas une infobulle : il attend une
 * seconde avant de paraître, il s'affiche dans la police du système, et SUR
 * UNE TABLETTE IL N'EXISTE PAS — or c'est là que Rémy travaille. Une barre de
 * huit icônes sans légende lisible se devine, ou ne se devine pas.
 *
 * On recopie donc le `title` dans `data-tip` et l'on branche la même bulle que
 * les panneaux de réglages : au survol, au focus, et au TOUCHER. Le `title`
 * est retiré, sans quoi les deux se superposeraient.
 */
export function titrerEnInfobulles(root) {
    if (!root) return;
    root.querySelectorAll('[title]').forEach(btn => {
        if (btn.dataset.tip) return;
        btn.dataset.tip = btn.getAttribute('title');
        btn.removeAttribute('title');
        btn.addEventListener('mouseenter', () => showTip(btn));
        btn.addEventListener('mouseleave', hideTip);
        btn.addEventListener('focus', () => showTip(btn));
        btn.addEventListener('blur', hideTip);
        // Au doigt, la bulle paraît le temps de lire puis s'efface : le clic
        // fait son travail par ailleurs, on ne le détourne pas.
        btn.addEventListener('touchstart', () => {
            showTip(btn);
            setTimeout(hideTip, 1600);
        }, { passive: true });
    });
}

export function wireTips(root) {
    root.querySelectorAll('.cfg-info').forEach(btn => {
        btn.onmouseenter = () => showTip(btn);
        btn.onmouseleave = hideTip;
        btn.onfocus = () => showTip(btn);
        btn.onblur = hideTip;
        btn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            const ouverte = tipEl && tipEl.classList.contains('cfg-tip--on') && tipEl._pour === btn;
            if (ouverte) return hideTip();
            showTip(btn);
            tipNode()._pour = btn;
        };
    });
}

document.addEventListener('click', (e) => { if (!e.target.closest('.cfg-info')) hideTip(); });
// Une infobulle flottante ne suit pas son bouton : on la ferme dès que la
// page bouge sous elle.
window.addEventListener('scroll', hideTip, true);
window.addEventListener('resize', hideTip);

// --- Le pas-à-pas des nombres -----------------------------------------------
//
// Un seul écouteur posé sur <body> sert TOUS les panneaux, présents et à venir
// (réglages avant partie, propriétés d'étape, politique). Les panneaux se
// reconstruisent à chaque ouverture : brancher les champs après chaque rendu
// aurait multiplié les écouteurs sans jamais les retirer.

function borner(input, v) {
    const min = input.min !== '' ? Number(input.min) : -Infinity;
    const max = input.max !== '' ? Number(input.max) : Infinity;
    return Math.max(min, Math.min(max, v));
}

/** Le champ que commandent les boutons − / + : un nombre tapé, ou un rail. */
const champDe = (st) => st.querySelector('input[type="number"], input[type="range"]');

/** Une liste sérialisée dans un attribut ; jamais une exception si elle manque. */
function lireListe(brut) {
    if (!brut) return [];
    try { return JSON.parse(brut); } catch { return []; }
}

/**
 * Le libellé qui suit le curseur.
 *
 * `aria-valuetext` avec : sans lui, un lecteur d'écran annonce « 2 sur 4 » là
 * où il faut entendre « Progressive : 2, puis 4, puis le clavier ». Un rang
 * n'est pas une réponse à « qu'est-ce qui est réglé ? ».
 */
function majRail(rail) {
    const texte = rail.dataset.kind === 'echelle'
        ? (lireListe(rail.dataset.libelles)[Number(rail.value)] || '')
        : rail.value;
    const boite = rail.closest('.cfg-glissiere');
    const dit = boite && boite.querySelector('[data-dit]');
    // Un champ de saisie porte sa valeur dans `value`, pas dans son texte — et
    // l'on ne la réécrit pas si c'est LUI qu'on est en train de taper, sinon
    // le curseur d'écriture saute au début à chaque frappe.
    if (dit && dit.tagName === 'INPUT') {
        if (document.activeElement !== dit) dit.value = texte;
    } else if (dit) dit.textContent = texte;
    // Le rang suit le curseur : un « 3/4 » qui reste à 1/4 pendant qu'on glisse
    // serait pire que pas de rang du tout.
    const rang = boite && boite.querySelector('.cfg-glissiere-rang');
    if (rang) rang.textContent = `${Number(rail.value) + 1}/${Number(rail.max) + 1}`;
    // Le cran courant se marque aussi : une graduation qui ne suit pas la
    // poignée est une graduation qui ment.
    if (boite) {
        const ici = Number(rail.value);
        boite.querySelectorAll('.cfg-cran').forEach((c, k) =>
            c.classList.toggle('cfg-cran--ici', k === ici));
    }
    rail.setAttribute('aria-valuetext', texte);
}

/** Change la valeur ET prévient le panneau : sans `change`, rien n'est retenu. */
function pousser(input, delta) {
    const v = borner(input, (Number(input.value) || 0) + delta);
    if (v === Number(input.value)) return;
    input.value = String(v);
    // `input` PUIS `change` : le premier rafraîchit ce qui suit le geste
    // (le libellé du cran, l'aperçu), le second est celui que les panneaux
    // écoutent pour enregistrer. Un bouton − / + doit produire exactement ce
    // que produit le geste sur le rail, sinon les deux commandes du même
    // réglage n'ont pas les mêmes effets de bord.
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
}

// L'interrupteur : un seul écouteur délégué, comme les autres commandes du
// panneau. Il BASCULE — il n'y a plus deux boutons à départager.
document.addEventListener('click', (e) => {
    const b = e.target.closest('.cfg-inter');
    if (!b) return;
    e.preventDefault();
    const groupe = b.parentElement;
    const oui = groupe.dataset.valeur !== 'true';
    groupe.dataset.valeur = String(oui);
    b.classList.toggle('cfg-inter--oui', oui);
    b.setAttribute('aria-checked', String(oui));
    // UN OUI / NON DOIT S'ANNONCER COMME UN CHAMP. C'est `change` que le
    // panneau écoute pour enregistrer (`content.addEventListener('change',
    // commit)`) et pour refaire l'aperçu. Le nôtre ne le lançait pas : il
    // repeignait ses deux boutons, écrivait sa valeur dans `data-valeur`, et
    // s'arrêtait là. Le réglage n'était donc retenu QUE si le professeur
    // touchait ensuite à autre chose — sinon il refermait le panneau en
    // croyant l'avoir changé, et rien n'avait bougé.
    //
    // Ce n'était jamais très visible tant que les réglages Oui / Non
    // n'accompagnaient rien à l'écran. « Autoriser le clavier » le rend
    // flagrant : décoché, il doit rogner la frise sous les yeux du
    // professeur, et il ne se passait rien.
    groupe.dispatchEvent(new Event('change', { bubbles: true }));
});

// NOTRE QUARTIER : la carte s'ouvre à la demande, et son module ne se charge
// qu'à ce moment-là (personne d'autre n'en a besoin). Le plan choisi part dans
// le champ caché, puis `input` et `change` : c'est ce que le panneau écoute
// pour enregistrer.
function poserLePlan(champ, json) {
    champ.value = json || '';
    const bloc = champ.closest('.cfg-quartier');
    const plan = lirePlan(champ.value);
    bloc.querySelector('[data-quartier-resume]').textContent = plan ? resumePlan(plan) : 'Aucun quartier choisi';
    bloc.querySelector('[data-quartier-choisir]').textContent = plan ? 'Changer…' : 'Choisir sur la carte…';
    bloc.querySelector('[data-quartier-retirer]').hidden = !plan;
    // UN PLAN CHOISI, C'EST LE CIRCUIT QU'ON VEUT : on règle « Circuit » sur
    // « Notre quartier », sans quoi l'élève partirait dans le bureau et le
    // professeur croirait la carte cassée.
    if (plan) {
        let n = bloc.parentElement;
        let circuit = null;
        while (n && !(circuit = n.querySelector('select[data-param="circuit"]'))) n = n.parentElement;
        if (circuit && [...circuit.options].some(o => o.value === 'quartier') && circuit.value !== 'quartier') {
            circuit.value = 'quartier';
            circuit.dispatchEvent(new Event('input', { bubbles: true }));
            circuit.dispatchEvent(new Event('change', { bubbles: true }));
        }
    }
    champ.dispatchEvent(new Event('input', { bubbles: true }));
    champ.dispatchEvent(new Event('change', { bubbles: true }));
}
// LES PAGES DU MOT SECRET : la vignette suit le menu, le bouton ouvre la galerie.
const vueDeGalerie = (v) => (/^\d+$/.test(String(v)) ? `<img src="./enigmes/v/s${v}.webp" width="54" height="76" alt="La page choisie">` : '');
document.addEventListener('change', (e) => {
    const bloc = e.target.matches && e.target.matches('.cfg-galerie select') && e.target.closest('.cfg-galerie');
    if (bloc) bloc.querySelector('[data-galerie-vue]').innerHTML = vueDeGalerie(e.target.value);
});
document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-galerie]');
    if (!btn) return;
    e.preventDefault();
    const menu = btn.closest('.cfg-galerie').querySelector('select');
    import('../ui/choisirMotSecret.js').then(({ choisirMotSecret }) => choisirMotSecret(menu.value)).then((v) => {
        if (!v || !menu.isConnected) return;
        menu.value = v;
        ['input', 'change'].forEach(n => menu.dispatchEvent(new Event(n, { bubbles: true })));
    });
});
// LES ÉNIGMES SUR FEUILLE : même chemin. Les titres arrivent après les
// vignettes — la liste pèse 90 Ko, et ce panneau s'ouvre pour tout le monde.
function lesEnigmes(l) {
    const nommer = (liste) => l.slice(0, 3).map(id => (liste.find(e => e.id === id) || {}).titre).join(', ') + (l.length > 3 ? ` et ${l.length - 3} autre${l.length > 4 ? 's' : ''}` : '');
    const cle = l.join('-');
    if (l.length && typeof document !== 'undefined') import('../core/enigmes/liste.js').then(({ ENIGMES }) => {
        document.querySelectorAll(`[data-enigmes-dit="${cle}"]`).forEach(z => { z.textContent = nommer(ENIGMES); });
    }).catch(() => { /* hors ligne : les vignettes et le nombre suffisent */ });
    return `<span class="cfg-enigmes-vues">${l.slice(0, 6).map(id => `<img src="./enigmes/v/${id}.webp" width="54" height="76" alt="">`).join('')}</span>
            <span class="cfg-enigmes-dit" data-enigmes-dit="${cle}">${l.length ? `${l.length} énigme${l.length > 1 ? 's' : ''}` : 'Aucune énigme choisie'}</span>`;
}
document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-enigmes-choisir]');
    const champ = btn && btn.closest('.cfg-enigmes').querySelector('input[data-kind="enigmes"]');
    if (!champ) return;
    e.preventDefault();
    let racine = btn.closest('.cfg-enigmes').parentElement;
    while (racine.parentElement && !racine.querySelector('[data-param="ordre"], #cfg-nbitems')) racine = racine.parentElement;
    const ordre = racine.querySelector('[data-param="ordre"]');
    import('../ui/choisirEnigmes.js').then(({ choisirEnigmes }) => choisirEnigmes(champ.value, ordre ? ordre.value : 'suite')).then((r) => {
        if (!r || !champ.isConnected) return;
        const prevenir = (el) => ['input', 'change'].forEach(n => el.dispatchEvent(new Event(n, { bubbles: true })));
        champ.value = r.feuilles;
        const bloc = champ.closest('.cfg-enigmes');
        bloc.querySelectorAll('.cfg-enigmes-vues, .cfg-enigmes-dit').forEach(x => x.remove());
        champ.insertAdjacentHTML('afterend', lesEnigmes(lireChoix(r.feuilles)));
        bloc.querySelector('[data-enigmes-choisir]').textContent = 'Voir et changer…';
        if (ordre) ordre.value = r.ordre;
        prevenir(champ);
    });
});
// TROIS ÉNIGMES À LA SUITE FONT UNE ÉTAPE DE TROIS, une seule tirée au hasard
// une étape d'une : sans cela l'étape se fermait après la première, ou
// demandait trois énigmes à qui n'en reçoit qu'une.
document.addEventListener('change', (e) => {
    if (!e.target.matches || !e.target.matches('input[data-kind="enigmes"], select[data-param="ordre"]')) return;
    let racine = e.target.parentElement;
    while (racine.parentElement && !racine.querySelector('#cfg-nbitems')) racine = racine.parentElement;
    const champ = racine.querySelector('input[data-kind="enigmes"]'), nb = racine.querySelector('#cfg-nbitems'), ordre = racine.querySelector('select[data-param="ordre"]');
    if (!champ || !nb) return;
    const n = String(nombreDeFeuilles({ feuilles: champ.value, ordre: ordre ? ordre.value : 'suite' }));
    if (nb.value === n) return;
    nb.value = n;
    ['input', 'change'].forEach(k => nb.dispatchEvent(new Event(k, { bubbles: true })));
});

document.addEventListener('click', (e) => {
    const choisir = e.target.closest('[data-quartier-choisir]');
    const retirer = e.target.closest('[data-quartier-retirer]');
    const btn = choisir || retirer;
    if (!btn) return;
    const champ = btn.closest('.cfg-quartier')?.querySelector('input[data-kind="quartier"]');
    if (!champ) return;
    e.preventDefault();
    if (retirer) { poserLePlan(champ, ''); return; }
    import('../ui/choisirQuartier.js').then(({ choisirQuartier }) =>
        choisirQuartier(lirePlan(champ.value)).then((json) => { if (json) poserLePlan(champ, json); }));
});

document.addEventListener('click', (e) => {
    const btn = e.target.closest('.cfg-step');
    if (!btn) return;
    const input = champDe(btn.parentElement);
    if (input) { e.preventDefault(); pousser(input, Number(btn.dataset.step)); }
});

// Les listes dépliantes : « tout cocher / tout décocher », et le résumé qui
// suit les cases. Écouteurs délégués, comme le reste du panneau — les champs
// sont reconstruits à chaque ouverture, brancher à la main les ferait
// s'empiler.
function majResumeListe(liste) {
    const boxes = [...liste.querySelectorAll('input[type="checkbox"]')];
    const resume = liste.querySelector('[data-resume]');
    if (!resume) return;
    resume.textContent = resumeListe(boxes.filter(b => b.checked).length, boxes.length,
        liste.dataset.mot || 'éléments');
}

document.addEventListener('click', (e) => {
    const btn = e.target.closest('.cfg-liste-btn');
    if (!btn) return;
    // CE BOUTON-LÀ N'EST PAS TOUJOURS DANS UNE `.cfg-liste`. La liste de
    // marches lui emprunte sa classe — c'est le même bouton pour l'œil — mais
    // elle a sa propre structure et son propre écouteur. Sans cette garde,
    // chaque « Tout cocher » des marches jetait une exception ici (`liste` est
    // nul), qui ne cassait rien de visible et interrompait pourtant la chaîne
    // des écouteurs suivants. Une erreur silencieuse est pire qu'un défaut
    // visible : personne ne la cherche.
    const liste = btn.closest('.cfg-liste');
    if (!liste) return;
    e.preventDefault();
    liste.querySelectorAll('input[type="checkbox"]').forEach(b => { b.checked = btn.dataset.cocher === '1'; });
    majResumeListe(liste);
});

document.addEventListener('change', (e) => {
    const liste = e.target.closest && e.target.closest('.cfg-liste');
    if (liste) majResumeListe(liste);
    // L'APERÇU SUIT LE MENU (voir la branche `select` de `fieldHtml`).
    const menu = e.target.closest && e.target.closest('select[data-apercus]');
    if (menu) {
        let apercus = {};
        try { apercus = JSON.parse(menu.dataset.apercus) || {}; } catch (err) { apercus = {}; }
        const img = menu.parentElement && menu.parentElement.querySelector('img.cfg-vignette');
        if (img) {
            const src = apercus[menu.value] || '';
            if (src) img.src = src;
            img.hidden = !src;
        }
    }
});

// La molette : elle ne doit agir que sur un champ SURVOLÉ, jamais emporter la
// page avec elle — d'où le `preventDefault` et le `passive: false`.
document.addEventListener('wheel', (e) => {
    const st = e.target.closest('.cfg-stepper');
    if (!st) return;
    const input = champDe(st);
    if (!input) return;
    e.preventDefault();
    pousser(input, e.deltaY < 0 ? 1 : -1);
}, { passive: false });

// Le rail : son libellé le suit, et l'aperçu se refait pendant le geste. On
// écoute `input` (continu) et non `change` (au relâchement) — un aperçu qui
// n'apparaît qu'une fois le doigt levé ne sert plus à choisir, il sert à
// constater.
/**
 * ALLER À UN CRAN D'UN CLIC — et l'ESSAYER d'un survol.
 *
 * Rémy : « il faut pouvoir bouger les curseurs et on voit à quelle question
 * cela correspond, et quand on passe dessus ou que l'on clique si on est sur
 * tablette, c'est qu'on voit le VRAI aperçu ».
 *
 * Le survol n'ENGAGE rien : il montre. On garde donc le réglage réel de côté
 * et on le rend dès que le doigt ou la souris s'en va — sans quoi un simple
 * passage au-dessus du panneau changerait l'exercice.
 */
function allerAuCran(cran) {
    const glissiere = cran.closest('.cfg-glissiere');
    const rail = glissiere && glissiere.querySelector('.cfg-rail');
    if (!rail) return;
    const k = Number(cran.dataset.cran);
    rail.value = rail.dataset.kind === 'echelle'
        ? String(k)
        : String(lireListe(rail.dataset.valeurs)[k] ?? rail.value);
    majRail(rail);
    rail.dispatchEvent(new Event('input', { bubbles: true }));
    rail.dispatchEvent(new Event('change', { bubbles: true }));
}

document.addEventListener('click', (e) => {
    const cran = e.target.closest && e.target.closest('.cfg-cran');
    if (cran) { e.preventDefault(); return allerAuCran(cran); }
    // CHOISIR LA FAÇON DE MENER LA PROGRESSION — voir `MODES_PROGRESSION`.
    //
    // Les deux modes tiennent dans UN SEUL champ : une répartition écrite, ou
    // « auto ». Passer à « Je définis » y grave les nombres que l'adaptatif
    // aurait donnés en moyenne — le professeur part de quelque chose de sensé
    // au lieu d'une grille vide ; revenir à l'adaptatif les efface, et l'aveu
    // est franc : on rend la main à l'échelle, on ne garde pas un souvenir des
    // nombres qui laisserait croire qu'ils comptent encore.
    const prog = e.target.closest && e.target.closest('.cfg-prog');
    if (prog) {
        e.preventDefault();
        const hote = prog.closest('.cfg-apercu-hote');
        const champ = hote && hote.querySelector('[data-param="repartition"]');
        if (!champ) return;
        const exo = exoDuPanneau(hote);
        // LES FRISES DES MARCHES PARTENT AVEC LA COMMUNE — remarque 157 :
        // revenir à l'adaptatif rend la main à l'échelle partout, et repartir
        // de « Je définis » repart d'une frise neuve dans toutes les marches.
        const champFrises = hote.querySelector('[data-param="frisesMarches"]');
        if (prog.dataset.prog === 'auto') {
            champ.value = 'auto';
            if (champFrises) champFrises.value = '';
        } else if (!zonesEcrites({ repartition: champ.value })) {
            if (champFrises) champFrises.value = '';
            // UN EXERCICE À MARCHES PART « DANS CHAQUE MARCHE » — remarque 150 :
            // c'est le défaut de l'interrupteur, et ce que montre la maquette
            // que Rémy a retenue. Seulement quand on ARRIVE de l'adaptatif : une
            // frise déjà écrite garde la portée qu'on lui avait donnée.
            const champFrise = hote.querySelector('[data-param="frise"]');
            const avant = porteeDe(hote);
            if (champFrise && champ.value === 'auto' && !avant.garde && avant.marches.length >= 2) {
                champFrise.value = 'marche';
            }
            const portee = porteeDe(hote);
            const total = portee.editable.n;
            const params = paramsAide(hote);
            // UNE FRISE NEUVE PART AVEC SON FILET (remarque 152) ; une frise
            // déjà écrite garde le sien — ou son absence.
            const zones = lireFrise(params, total, exo, portee.parMarche)
                || avecFilet(zonesDeDepart(params, total, exo, portee.parMarche),
                    modesPossibles(hote.dataset.exo || '', params, total));
            champ.value = ecrireZones(zones);
        }
        return rafraichirApercu(hote);
    }
    // « DANS CHAQUE MARCHE » OU « SUR TOUT L'EXERCICE » — voir `choixPortee`.
    // LA FRISE GARDE SA FORME : ses proportions passent d'une longueur à
    // l'autre (`zonesALaLongueur`), comme le jeu les pose sur chaque marche.
    // Basculer ne doit pas faire perdre ce qu'on venait de dessiner.
    const portee = e.target.closest && e.target.closest('[data-frise]');
    if (portee) {
        e.preventDefault();
        const hote = portee.closest('.cfg-apercu-hote');
        const champFrise = hote && hote.querySelector('[data-param="frise"]');
        if (!champFrise || champFrise.value === portee.dataset.frise) return;
        const avant = zonesDe(hote, totalDe(hote));
        champFrise.value = portee.dataset.frise;
        const total = totalDe(hote);
        // UNE SEULE FRISE APRÈS LA BASCULE, pour toutes les marches : celle
        // qu'on regardait (remarque 157).
        ecrireZonesSansSauter(hote, zonesALaLongueur(avant, total) || zonesDe(hote, total), 0, { commune: true });
    }
});


// --- LA FRISE : CHOISIR UNE ZONE, TIRER UNE BORNE ---------------------------
//
// Rémy, en décrivant ce qu'il voulait depuis le début : « tu as la frise, la
// frise est séparée en zones, entre chaque zone tu as un trait que tu peux
// bouger. Quand tu cliques sur une zone, tu as l'aperçu au-dessus et la flèche
// de la bulle est au-dessus du centre horizontal de la zone. »
//
// DEUX GESTES, DEUX OBJETS, ET RIEN QUI SE RESSEMBLE. La zone se CLIQUE — on
// choisit celle qu'on règle, et la bulle vient se poser au-dessus d'elle. La
// borne se TIRE — on décide où l'une finit et où l'autre commence. Il n'y a
// plus de troisième objet : la tête de lecture qui se promenait question par
// question a disparu, parce qu'elle répondait à une question que personne ne
// se posait (« que verrait-on à la question 9 ? ») pendant que la vraie
// (« où commence le clavier ? ») n'avait pas de geste.

/**
 * LA GRILLE DE L'ONGLET « APERÇU » — remarque 158.
 *
 * Rémy : « je trouverais cela bien que dans l'aperçu, on voie où on en est et
 * que ça montre le bon aperçu avec la bonne question », puis, devant trois
 * maquettes : « Maquette A sans hésitation » — le dessin de l'onglet Réglages,
 * en petit, au-dessus de l'élève.
 *
 * LE MÊME CALCUL QUE LA GRILLE DES RÉGLAGES, pas un second : les marches de
 * `porteeDuJeu`, et la forme de chaque question telle que `colonnesDuPanneau`
 * la tire du jeu rejoué (`deroule`, ou `deroulePremierCoup`) — la frise en
 * « Je définis », l'élève qui réussit tout du premier coup en « s'adapte ».
 * Deux calculs finiraient par dire deux choses, et l'aperçu montrerait une
 * forme que la grille d'à côté ne promet pas.
 *
 * @param {Object} exo     l'exercice du catalogue
 * @param {Object} params  les réglages de l'étape (catalogue + écarts)
 * @param {number} total   le nombre de questions
 * @param {{evaluation?: boolean}} [o]
 * @returns {{marches: Array, colonnes: Array<{r:number, cle:string|null, m:Object|null}>, aide: boolean}}
 */
export function grilleDeLApercu(exo, params = {}, total = 10, o = {}) {
    const n = Math.max(1, Math.round(Number(total)) || 10);
    const lues = marchesDuJeu(exo, n, params);
    const portee = porteeDuJeu(exo, n, lues, params.frise, params.repartition);
    const marcheDu = (r) => portee.marches.find(z => r >= z.de && r <= z.a) || null;
    // SANS AIDE QUI SE RÈGLE, PAS DE FORME À DIRE : la grille ne montre que les
    // questions et leurs marches.
    const aide = !!exo && aApercuAide(paramSchemaOf(exo));
    const colonnes = aide
        ? colonnesDuPanneau(portee, params, exo, modesPossibles(exo.id, params, n), null, true, !!o.evaluation)
            .map(c => ({ r: c.r, cle: c.cle, m: c.m }))
        : Array.from({ length: n }, (_, k) => ({ r: k + 1, cle: null, m: marcheDu(k + 1) }));
    return { marches: portee.marches, colonnes, aide };
}

/**
 * La longueur de la frise de ce panneau : le nombre de questions — ou, pour
 * un exercice dont la frise se règle dans une marche, celle d'une marche.
 */
const totalDe = (hote) => porteeDe(hote).editable.n;

/** Les zones courantes d'un panneau, écrites ou déduites du préréglage. */
function zonesDe(hote, total) {
    const exo = exoDuPanneau(hote);
    const params = paramsAide(hote);
    const portee = porteeDe(hote);
    const parMarche = portee.parMarche;
    return lireFrise(params, total, exo, parMarche, portee.editable.id)
        || zonesDeDepart(params, total, exo, parMarche);
}

/** La zone que le panneau montre en ce moment. */
const zoneChoisie = (hote, zones) => {
    const scene = hote && hote.querySelector('[data-scene]');
    const v = Math.round(Number(scene && scene.dataset.zoneIci));
    return Math.max(0, Math.min(zones.length - 1, Number.isFinite(v) && v >= 0 ? v : 0));
};

/**
 * ÉCRIRE LES ZONES SANS FAIRE SAUTER LE DÉFILEMENT.
 *
 * Rémy, entre parenthèses : « attention à ce que cela ne fasse pas sauter le
 * scroll ». C'est le genre de détail qui décide si un panneau est utilisable :
 * remplacer le contenu d'une boîte remet son défilement à zéro, et le
 * professeur qui vient de cliquer une zone se retrouve renvoyé en haut, à
 * chercher où il en était. On note donc la position AVANT et on la repose
 * APRÈS — sur tous les ancêtres qui défilent, parce qu'on ne sait pas lequel
 * porte le défilement selon qu'on est sur téléphone ou sur ordinateur.
 */
function sansSauter(hote, faire) {
    const defilants = [];
    for (let el = hote; el; el = el.parentElement) {
        if (el.scrollHeight > el.clientHeight + 1) defilants.push([el, el.scrollTop]);
    }
    const y = window.scrollY;
    faire();
    const reposer = () => {
        defilants.forEach(([el, top]) => { if (el.scrollTop !== top) el.scrollTop = top; });
        if (window.scrollY !== y) window.scrollTo(window.scrollX, y);
    };
    reposer();
    // ET UNE SECONDE FOIS APRÈS LA MISE EN PAGE. Le premier repositionnement ne
    // suffit pas : le navigateur pratique l'ANCRAGE DU DÉFILEMENT — quand le
    // contenu au-dessus du point de lecture change de hauteur, il décale
    // `scrollTop` pour garder l'image stable, et il le fait APRÈS notre code.
    // Mesuré : trente-trois pixels de saut au premier clic sur une zone, alors
    // même qu'on venait de reposer la valeur.
    requestAnimationFrame(reposer);
}

function ecrireZonesSansSauter(hote, zones, i, o = {}) {
    const champ = hote.querySelector('[data-param="repartition"]');
    if (!champ) return;
    // DANS UNE MARCHE, ON N'ÉCRIT QUE LA SIENNE — remarque 157. Rémy : « quand
    // je clique sur appliquer un modèle (au clavier), il met TOUTES les étapes
    // au clavier ». Tout geste de la grille passe par ici (modèle, borne,
    // mode, filet, zone ajoutée ou retirée) : c'est donc ici qu'il cesse de
    // toucher les autres marches. `commune` réécrit la frise de toutes, et
    // efface ce qu'on avait retouché marche par marche.
    const champFrises = hote.querySelector('[data-param="frisesMarches"]');
    const portee = porteeDe(hote);
    const id = portee.parMarche ? portee.editable.id : undefined;
    const dansLaMarche = !!champFrises && !o.commune && id !== undefined && id !== null;
    sansSauter(hote, () => {
        if (dansLaMarche) {
            const table = lireFrisesMarches(champFrises.value);
            table[String(id)] = ecrireZones(zones);
            champFrises.value = ecrireFrisesMarches(table);
        } else {
            champ.value = ecrireZones(zones);
            if (champFrises && o.commune) champFrises.value = '';
        }
        rafraichirApercu(hote, i);
        // Le panneau enregistre sur `change` : sans lui, tout ce qu'on règle
        // sur la frise resterait à l'écran sans jamais atteindre l'étape.
        (dansLaMarche ? champFrises : champ).dispatchEvent(new Event('change', { bubbles: true }));
    });
}

// --- LES GESTES DE LA BARRE DES MARCHES -------------------------------------

/** Toutes les cases d'une liste de marches. */
const casesMarches = (hote) =>
    [...hote.querySelectorAll('[data-marches] [data-kind="multiselect"]')];

// COCHER OU DÉCOCHER UN TEMPS ENTIER. Rémy : « pour un exercice des nombres
// relatifs il y a beaucoup d'étapes ». Un temps, c'est trois à cinq marches
// d'un coup — et c'est le geste qu'on fait vraiment : « aujourd'hui, le
// temps B ».
/**
 * LA CASE D'UN TEMPS DIT L'ÉTAT DE SES MARCHES — encore faut-il la remettre à
 * jour.
 *
 * RÉMY : « quand dans les options on décoche double distributivité, il faut
 * que la case de double distributivité soit décochée aussi ».
 *
 * MESURÉ : après le clic, les cinq marches passaient bien à zéro et la case du
 * temps gardait la classe « tout ». Elle était calculée UNE FOIS, au dessin du
 * panneau, et plus jamais ensuite — le panneau ne se redessine pas à chaque
 * clic, c'est lui la vérité une fois affiché. La case affichait donc le
 * contraire de ce qu'elle commandait.
 *
 * Trois états, comme à la construction : tout, une partie, rien.
 */
function majCasesDeTemps(hote) {
    hote.querySelectorAll('.cfg-groupe').forEach(g => {
        const bouton = g.querySelector('[data-groupe]');
        if (!bouton) return;
        const dedans = [...g.querySelectorAll('[data-kind="multiselect"]')];
        const coches = dedans.filter(c => c.checked).length;
        bouton.classList.toggle('cfg-groupe-case--tout',
            dedans.length > 0 && coches === dedans.length);
        bouton.classList.toggle('cfg-groupe-case--part',
            coches > 0 && coches < dedans.length);
        // ET LE COMPTE ÉCRIT À CÔTÉ, qui mentait de la même façon.
        const compte = g.querySelector('.cfg-groupe-tete em');
        if (compte) compte.textContent = `${coches}/${dedans.length}`;
    });
}

// COCHER UNE MARCHE MET À JOUR LE TEMPS QUI LA CONTIENT. Sans cela, décocher
// trois marches sur cinq laissait la case du temps sur « tout » — et c'est le
// même défaut que celui de Rémy, vu par l'autre bout.
document.addEventListener('change', (e) => {
    const c = e.target;
    if (!c || c.dataset === undefined || c.dataset.kind !== 'multiselect') return;
    const hote = c.closest('[data-marches]');
    if (hote) majCasesDeTemps(hote);
});

document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('[data-groupe], [data-cocher]');
    if (!btn) return;
    const hote = btn.closest('[data-marches]');
    if (!hote) return;
    e.preventDefault();
    const cases = btn.dataset.groupe !== undefined
        ? [...btn.closest('.cfg-groupe').querySelectorAll('[data-kind="multiselect"]')]
        : casesMarches(hote);
    const tout = btn.dataset.cocher !== undefined
        ? btn.dataset.cocher === '1'
        : !cases.every(c => c.checked);
    cases.forEach(c => { c.checked = tout; });
    majCasesDeTemps(hote);
    // ET LE PARTAGE DEVIENT ÉGAL, PUISQUE LE BOUTON LE DIT. Il vidait le
    // champ, ce qui rendait la main à `partageEnBas` — trois questions par
    // marche sur un escalier long, et zéro aux suivantes. Rémy, sur le Chat
    // Géomètre à douze questions pour treize figures : quatre figures
    // jouées, neuf jamais. « egal » est lu par `lireLongueurs`.
    if (btn.dataset.equitable === '1') {
        const rep = hote.querySelector('[data-repartition-marches]');
        if (rep) rep.value = 'egal';
    }
    // « TOUT DÉCOCHER » DÉCOCHE VRAIMENT. Rémy : « tout décocher ne fonctionne
    // pas ».
    //
    // Il ne fonctionnait pas parce qu'une garde recochait tout dès que la
    // dernière case tombait — au motif que `marchesCochees` retombe de toute
    // façon sur la progression entière, et que l'écran devait dire la même
    // chose que le noyau. L'intention était juste, le remède était le pire
    // possible : le bouton, lui, ne faisait plus RIEN, et rien ne le disait.
    //
    // Or « tout décocher » n'est pas une demande de jouer zéro marche, c'est le
    // premier geste de « je n'en veux que deux » — on vide, puis on coche.
    // L'empêcher, c'est empêcher la seule façon commode de faire un choix
    // court. On laisse donc la liste se vider, et c'est la BARRE qui dit la
    // vérité du noyau : aucune marche cochée, l'exercice les jouerait toutes.
    cases[0].dispatchEvent(new Event('change', { bubbles: true }));
});

// CLIQUER UNE MARCHE LA CHOISIT — et la bulle vient se poser au-dessus d'elle.
// Rémy : « tu mets aussi l'aperçu quand on clique sur la zone ».
document.addEventListener('click', (e) => {
    const z = e.target.closest && e.target.closest('[data-marche]');
    if (!z) return;
    const hote = z.closest('[data-marches-hote]');
    if (!hote) return;
    e.preventDefault();
    rafraichirBarreMarches(hote, Number(z.dataset.marche));
});

// RÉGLER LA MARCHE QU'ON REGARDE, ET ELLE SEULE.
//
// La bulle reste sur la même marche après le clic : on choisit « 4 propositions »
// et l'aperçu se redessine AVEC ses quatre propositions, sous les yeux. Sauter
// à une autre marche, ou refermer la bulle, priverait le geste de sa réponse.
document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-marche-reponse]');
    if (!b) return;
    const hote = b.closest('[data-marches-hote]');
    if (!hote) return;
    e.preventDefault();
    const champ = hote.querySelector(`[data-par-marche="${b.dataset.marcheCle}"]`);
    if (!champ) return;
    const table = lireParMarche(champ.value);
    table[b.dataset.marcheId] = b.dataset.marcheReponse;
    champ.value = ecrireParMarche(table);
    champ.dispatchEvent(new Event('change', { bubbles: true }));
    const scene = hote.querySelector('[data-scene-marches]');
    rafraichirBarreMarches(hote, Math.max(0, Number(scene && scene.dataset.marcheIci) || 0));
});

// LA BORNE QUI SE TIRE : on déplace des questions d'une marche à sa voisine,
// SANS TOUCHER AU TOTAL. C'est la propriété qui compte, et c'est celle de la
// frise du QCM.
let borneMarcheTiree = null;

/**
 * SOUS LE DOIGT, QUELLE QUESTION ?
 *
 * La barre n'est pas graduée en questions mais en POIDS : une marche vide y
 * garde 0,6 de largeur pour rester visible en creux. Lire la position comme une
 * fraction du nombre de questions faisait donc viser à côté — d'autant plus que
 * des marches étaient vides, c'est-à-dire exactement quand on tire une borne
 * pour les remplir. On marche le long des zones, et l'on interpole DANS celle
 * où le doigt se trouve.
 */
function questionSousLePointeur(coupe, fraction) {
    const poids = coupe.map(z => Math.max(z.n, 0.6));
    const somme = poids.reduce((s2, w) => s2 + w, 0) || 1;
    let reste = fraction * somme;
    let questions = 0;
    for (let k = 0; k < coupe.length; k++) {
        if (reste <= poids[k]) return Math.round(questions + coupe[k].n * (reste / poids[k]));
        reste -= poids[k];
        questions += coupe[k].n;
    }
    return questions;
}

function poserBorneDeMarche(hote, k, clientX) {
    const bande = hote.querySelector('[data-bande-marches]');
    const champ = hote.querySelector('[data-repartition-marches]');
    if (!bande || !champ) return;
    const boite = bande.getBoundingClientRect();
    if (!boite.width) return;
    const etat = etatMarches(hote);
    if (!etat) return;
    const coupe = questionSousLePointeur(etat.coupe,
        Math.min(1, Math.max(0, (clientX - boite.left) / boite.width)));
    const parts = poserBorneMarches(etat.coupe.map(z => z.n), k, coupe);
    champ.value = ecrireLongueurs(parts.map(n => ({ n })));
    champ.dispatchEvent(new Event('change', { bubbles: true }));
    rafraichirBarreMarches(hote, k);
}

document.addEventListener('pointerdown', (e) => {
    const borne = e.target.closest && e.target.closest('[data-borne-marche]');
    if (!borne) return;
    const hote = borne.closest('[data-marches-hote]');
    if (!hote) return;
    // PAS DE `setPointerCapture` : la barre se redessine pendant le geste, et
    // la capture serait posée sur l'élément qu'on vient de jeter.
    borneMarcheTiree = { hote, k: Number(borne.dataset.borneMarche) };
    e.preventDefault();
});
document.addEventListener('pointermove', (e) => {
    if (!borneMarcheTiree) return;
    poserBorneDeMarche(borneMarcheTiree.hote, borneMarcheTiree.k, e.clientX);
});
document.addEventListener('pointerup', () => { borneMarcheTiree = null; });
document.addEventListener('pointercancel', () => { borneMarcheTiree = null; });

// CLIQUER UNE ZONE LA CHOISIT — et la bulle vient se poser au-dessus d'elle.
document.addEventListener('click', (e) => {
    const z = e.target.closest && e.target.closest('[data-zone]');
    if (!z) return;
    const hote = z.closest('.cfg-apercu-hote');
    if (!hote) return;
    e.preventDefault();
    // LA COLONNE D'UNE AUTRE MARCHE LA CHOISIT D'ABORD — remarque 157 : la
    // zone touchée est une zone de SA frise.
    if (z.dataset.marche !== undefined) hote.dataset.marcheIci = z.dataset.marche;
    sansSauter(hote, () => rafraichirApercu(hote, Number(z.dataset.zone)));
});

// TOUCHER LA BANDE D'UNE AUTRE MARCHE LA CHOISIT — remarque 157. Rémy : « après
// je ne peux plus cliquer sur les autres marches ». Au clavier aussi : la bande
// est un bouton pour le lecteur d'écran, elle doit en avoir les touches.
function choisirLaMarche(bande) {
    const hote = bande.closest('.cfg-apercu-hote');
    if (!hote) return false;
    hote.dataset.marcheIci = bande.dataset.choisirMarche;
    sansSauter(hote, () => rafraichirApercu(hote, 0));
    return true;
}
document.addEventListener('click', (e) => {
    const bande = e.target.closest && e.target.closest('[data-choisir-marche]');
    if (bande && choisirLaMarche(bande)) e.preventDefault();
});
document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const bande = e.target.closest && e.target.closest('[data-choisir-marche]');
    if (bande && choisirLaMarche(bande)) e.preventDefault();
});

// EN ADAPTATIF, ON CHOISIT UNE QUESTION — remarque 150. Il n'y a pas de zone :
// la colonne touchée fait venir la bulle au-dessus d'elle, avec la question de
// ce rang sous sa forme au plus tôt. (En « Je définis », la colonne porte sa
// zone, et c'est l'écouteur du dessus qui répond.)
document.addEventListener('click', (e) => {
    const col = e.target.closest && e.target.closest('.cfg-g-col[data-q]');
    if (!col || col.hasAttribute('data-zone')) return;
    const hote = col.closest('.cfg-apercu-hote');
    if (!hote) return;
    e.preventDefault();
    sansSauter(hote, () => rafraichirApercu(hote, undefined, Number(col.dataset.q)));
});

/**
 * L'INTITULÉ D'UNE COLONNE, AU SURVOL — remarque 150. Rémy : « peut-être
 * l'intitulé de la question quand on passe la souris dessus ». On le tire à la
 * première visite seulement : douze tirages à chaque redessin pour des
 * colonnes qu'on ne survolera pas seraient payés pour rien.
 */
function intituleDeColonne(hote, col) {
    const r = Number(col.dataset.q);
    const cle = col.dataset.cle;
    if (!cle) return `Question ${r} : pas de propositions dans cette marche`;
    const portee = porteeDe(hote);
    const exo = portee.exo;
    const params = paramsAide(hote);
    if (exo && APERCUS_AIDE[exo.apercuAide]) params.marches = marchesDuPanneau(hote);
    const marche = portee.marches.find(z => r >= z.de && r <= z.a) || null;
    const p = { ...palierDeZone({ mode: cle }), de: r, total: portee.total };
    const vraie = exo ? vraieQuestion(exo.id, p, paramsDeQuestion(params, exo, portee, marche)) : null;
    return vraie && vraie.texte ? `Question ${r} : ${vraie.texte}` : `Question ${r} : ${p.nom}`;
}

// AU SURVOL DE LA SOURIS SEULEMENT. Au doigt, toucher la colonne fait déjà
// venir la bulle, et l'infobulle se poserait sur elle.
document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const col = e.target.closest && e.target.closest('.cfg-g-col[data-q]');
    if (!col) return;
    const hote = col.closest('.cfg-apercu-hote');
    if (!hote) return;
    if (!col.dataset.tip) {
        try { col.dataset.tip = intituleDeColonne(hote, col); } catch { return; }
    }
    showTip(col);
});
document.addEventListener('pointerout', (e) => {
    const col = e.target.closest && e.target.closest('.cfg-g-col[data-q]');
    if (col && !(e.relatedTarget && col.contains(e.relatedTarget))) hideTip();
});

// --- LA POIGNÉE D'UNE MARCHE, SUR LA GRILLE — remarque 151 ------------------
//
// Rémy : « et on peut régler la longueur de la marche par des poignées ? »,
// puis, devant la maquette : « c'est le principe ». La barre « Ce que l'élève
// travaillera » le faisait déjà ; la grille le fait maintenant sur le dessin où
// l'on voit l'aide changer. LE MÊME CHAMP, LE MÊME CALCUL (`poserBorne` du
// noyau) : les deux poignées ne peuvent pas se contredire, chacune écrit le
// partage que l'autre relit.

/**
 * LE PARTAGE APRÈS UNE POIGNÉE DE LA GRILLE : `poserBorne`, sauf qu'aucune des
 * deux marches ne descend sous une question. La barre du dessus laisse une
 * marche se vider et la montre en creux ; la grille, elle, n'a pas de colonne
 * pour une marche vide — elle disparaîtrait sous le doigt, avec sa poignée.
 */
export function partageApresPoignee(parts, k, coupe) {
    const p = [...(parts || [])];
    if (k < 0 || k + 1 >= p.length) return p;
    let avant = 0;
    for (let j = 0; j < k; j++) avant += p[j];
    const bloc = p[k] + p[k + 1];
    if (bloc < 2) return p;
    const borne = Math.max(avant + 1, Math.min(avant + bloc - 1, Math.round(coupe)));
    return poserBorneMarches(p, k, borne);
}

let poigneeTiree = null;

function poserPoigneeDeMarche(hote, k, coupe) {
    const champ = hote.querySelector('[data-repartition-marches]');
    const portee = porteeDe(hote);
    if (!champ || !portee.lues) return;
    const avant = portee.lues.coupe.map(z => z.n);
    const apres = partageApresPoignee(avant, k, coupe);
    if (apres.every((n, j) => n === avant[j])) return;
    sansSauter(hote, () => {
        champ.value = ecrireLongueurs(apres.map(n => ({ n })));
        // `change` : le panneau enregistre, la barre du dessus et la grille se
        // redessinent — chacune par son propre écouteur.
        champ.dispatchEvent(new Event('change', { bubbles: true }));
    });
    marquerPoignee(hote, k);
}

/** La poignée qu'on tire, et son fil, restent marqués d'un redessin à l'autre. */
function marquerPoignee(hote, k) {
    const bloc = hote.querySelector('[data-apercu]');
    if (!bloc) return;
    bloc.querySelectorAll('.cfg-g-poignee--tiree, .cfg-g-fil--on').forEach(el =>
        el.classList.remove('cfg-g-poignee--tiree', 'cfg-g-fil--on'));
    if (k === null) return;
    const p = bloc.querySelector(`[data-borne-grille="${k}"]`);
    const f = bloc.querySelector(`[data-fil="${k}"]`);
    if (p) p.classList.add('cfg-g-poignee--tiree');
    if (f) f.classList.add('cfg-g-fil--on');
}

document.addEventListener('pointerdown', (e) => {
    const poignee = e.target.closest && e.target.closest('[data-borne-grille]');
    if (!poignee) return;
    const hote = poignee.closest('.cfg-apercu-hote');
    if (!hote) return;
    // PAS DE `setPointerCapture` : la grille se redessine pendant le geste —
    // voir la borne de la frise, juste en dessous.
    poigneeTiree = { hote, k: Number(poignee.dataset.borneGrille) };
    marquerPoignee(hote, poigneeTiree.k);
    e.preventDefault();
});
document.addEventListener('pointermove', (e) => {
    if (!poigneeTiree) return;
    // LES COLONNES SE RELISENT À CHAQUE PAS : elles sont remplacées à chaque
    // redessin, et un nœud détaché mesure zéro.
    const cols = poigneeTiree.hote.querySelector('[data-apercu] .cfg-g-cols');
    if (!cols) return;
    const r = cols.getBoundingClientRect();
    if (!r.width) return;
    const t = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    poserPoigneeDeMarche(poigneeTiree.hote, poigneeTiree.k, t * porteeDe(poigneeTiree.hote).total);
});
const lacherPoignee = () => {
    if (!poigneeTiree) return;
    marquerPoignee(poigneeTiree.hote, null);
    poigneeTiree = null;
};
document.addEventListener('pointerup', lacherPoignee);
document.addEventListener('pointercancel', lacherPoignee);

// Les flèches du clavier : une question de plus ou de moins, sans souris.
document.addEventListener('keydown', (e) => {
    const poignee = e.target.closest && e.target.closest('[data-borne-grille]');
    if (!poignee || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    const hote = poignee.closest('.cfg-apercu-hote');
    if (!hote) return;
    e.preventDefault();
    const k = Number(poignee.dataset.borneGrille);
    const portee = porteeDe(hote);
    if (!portee.lues) return;
    const parts = portee.lues.coupe.map(z => z.n);
    let fin = 0;
    for (let j = 0; j <= k && j < parts.length; j++) fin += parts[j];
    poserPoigneeDeMarche(hote, k, fin + (e.key === 'ArrowRight' ? 1 : -1));
    // LE FOCUS SUIT LA POIGNÉE à travers le redessin, sans quoi la deuxième
    // flèche ne trouverait plus rien.
    const ici = hote.querySelector(`[data-apercu] [data-borne-grille="${k}"]`);
    if (ici) ici.focus();
});

// --- LA BORNE QUI SE TIRE ---------------------------------------------------
//
// Une borne porte l'indice de la zone qui la précède : la tirer déplace des
// questions de l'une à l'autre SANS TOUCHER AU TOTAL. C'est la propriété qui
// compte — le nombre de questions se règle ailleurs, et lui seul ; une borne
// ne doit jamais pouvoir rallonger ni raccourcir l'exercice.

let borneTiree = null;

/** La position d'une borne sous le doigt : le rang après lequel elle tombe. */
function borneSousLeDoigt(bande, clientX, total) {
    const r = bande.getBoundingClientRect();
    if (!r.width) return null;
    const t = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    return Math.round(t * total);
}

function poserBorne(hote, k, coupe) {
    const total = totalDe(hote);
    const zones = zonesDe(hote, total);
    if (!zones || k < 0 || k + 1 >= zones.length) return;
    let avant = 0;
    for (let j = 0; j < k; j++) avant += zones[j].n;
    // CHACUNE DES DEUX GARDE AU MOINS UNE QUESTION. Pousser une borne jusqu'au
    // bout ferait disparaître une zone en silence, alors qu'il existe un bouton
    // pour cela — et qu'une zone effacée par mégarde emporte son réglage.
    const bloc = zones[k].n + zones[k + 1].n;
    const pris = Math.max(1, Math.min(bloc - 1, Math.round(coupe) - avant));
    if (pris === zones[k].n) return;
    zones[k] = { ...zones[k], n: pris };
    zones[k + 1] = { ...zones[k + 1], n: bloc - pris };
    ecrireZonesSansSauter(hote, zones, zoneChoisie(hote, zones));
}

document.addEventListener('pointerdown', (e) => {
    const borne = e.target.closest && e.target.closest('[data-borne]');
    if (!borne) return;
    const hote = borne.closest('.cfg-apercu-hote');
    if (!hote) return;
    // PAS DE `setPointerCapture`. La frise se redessine pendant le geste, et la
    // capture serait posée sur l'élément qu'on vient de jeter ; l'écouteur au
    // niveau du document, lui, survit à tous les redessins.
    borneTiree = { hote, k: Number(borne.dataset.borne) };
    e.preventDefault();
});

document.addEventListener('pointermove', (e) => {
    if (!borneTiree) return;
    // LA BANDE SE RELIT À CHAQUE FOIS. Elle est remplacée à chaque pas de la
    // borne : garder l'élément d'origine, c'est mesurer un nœud détaché, dont
    // la largeur vaut zéro — et la borne saute alors au bout de la frise dès le
    // premier mouvement. C'est arrivé, et c'est ce qui coûte le plus cher à
    // diagnostiquer sur ce genre de geste.
    const bande = borneTiree.hote.querySelector('[data-bande]');
    if (!bande) return;
    const coupe = borneSousLeDoigt(bande, e.clientX, totalDe(borneTiree.hote));
    if (coupe !== null) poserBorne(borneTiree.hote, borneTiree.k, coupe);
});
document.addEventListener('pointerup', () => { borneTiree = null; });
document.addEventListener('pointercancel', () => { borneTiree = null; });

// Les flèches du clavier sur une borne : le même geste, sans souris.
document.addEventListener('keydown', (e) => {
    const borne = e.target.closest && e.target.closest('[data-borne]');
    if (!borne || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    const hote = borne.closest('.cfg-apercu-hote');
    if (!hote) return;
    e.preventDefault();
    const total = totalDe(hote);
    const zones = zonesDe(hote, total);
    const k = Number(borne.dataset.borne);
    let coupe = 0;
    for (let j = 0; j <= k && j < zones.length; j++) coupe += zones[j].n;
    poserBorne(hote, k, coupe + (e.key === 'ArrowRight' ? 1 : -1));
});

// --- LES COMMANDES DE LA ZONE CHOISIE — voir `commandesZone` ----------------

document.addEventListener('click', (e) => {
    const btn = e.target.closest
        && e.target.closest('[data-zmode], [data-zsupp], [data-zplus], [data-zfilet]');
    if (!btn || btn.disabled) return;
    const hote = btn.closest('.cfg-apercu-hote');
    if (!hote) return;
    e.preventDefault();
    const total = totalDe(hote);
    const zones = zonesDe(hote, total);
    const i = zoneChoisie(hote, zones);
    const poss = modesPossibles(hote.dataset.exo || '', paramsAide(hote), total);

    // LE FILET : cocher ou décocher un cran sous la zone (remarque 152).
    if (btn.dataset.zfilet !== undefined) {
        const c = btn.dataset.zfilet;
        // Sous le mode que l'élève VERRA — voir `filetParDefaut`.
        const haut = modeTenable(zones[i].mode, poss);
        const avant = filetPropre(zones[i].filet, haut);
        const apres = avant.includes(c) ? avant.filter(x => x !== c) : [...avant, c];
        zones[i] = { ...zones[i], filet: filetPropre(apres, haut) };
        return ecrireZonesSansSauter(hote, zones, i);
    }

    // LE RANG 2 · 3 · 4 · CLAVIER : on désigne, on ne parcourt plus.
    if (btn.dataset.zmode !== undefined) {
        const vise = btn.dataset.zmode;
        if (vise === zones[i].mode || !poss.includes(vise)) return;
        // UN AUTRE MODE, UN AUTRE DESSOUS : le filet repart de son défaut —
        // « 3 » coché sous un clavier n'a plus de sens sous un « 2 ».
        zones[i] = { ...zones[i], mode: vise, filet: filetParDefaut(vise, poss) };
        // LA ZONE RESTE LA ZONE, même si sa voisine porte désormais le même
        // mode. Rémy : « ne fusionne pas les zones de la frise. » Elle fondait
        // dans sa voisine, et il fallait la recréer pour continuer à régler.
        const apres = normaliserZones(zones, total);
        return ecrireZonesSansSauter(hote, apres, Math.min(i, apres.length - 1));
    }

    if (btn.dataset.zsupp !== undefined) {
        if (zones.length <= 1) return;
        // RETIRER UNE ZONE REND SES QUESTIONS À LA VOISINE, celle d'avant si
        // elle existe. Les perdre raccourcirait l'exercice sans qu'on l'ait
        // demandé — le nombre de questions se règle ailleurs, et lui seul.
        const rendues = zones[i].n;
        zones.splice(i, 1);
        const voisine = Math.max(0, i - 1);
        zones[voisine] = { ...zones[voisine], n: zones[voisine].n + rendues };
        return ecrireZonesSansSauter(hote, normaliserZones(zones, total), voisine);
    }

    // AJOUTER UNE ZONE : elle naît APRÈS celle qu'on regarde, prend la moitié
    // de ses questions, ET GARDE SON MODE.
    //
    // Elle prenait auparavant un mode DIFFÉRENT — celui du cran d'après, ou
    // celui d'avant —, et le bouton ne faisait carrément rien quand il n'en
    // trouvait aucun de libre. C'était un contournement de la fusion, qui
    // avalait toute zone identique à sa voisine. La fusion partie (voir
    // `normaliserZones`), le geste redevient celui qu'on attend : on COUPE en
    // deux, puis on règle la moitié qu'on veut. Rien à deviner, rien qui
    // change tout seul, et le bouton ne peut plus rester sans effet.
    if (zones.length >= ZONES_MAX) return;
    const source = zones[i];
    if (source.n < 2) return;
    const prise = Math.floor(source.n / 2);
    zones[i] = { ...source, n: source.n - prise };
    zones.splice(i + 1, 0, { n: prise, mode: source.mode, ...(source.filet ? { filet: [...source.filet] } : {}) });
    // ON SE PLACE SUR LA NOUVELLE : c'est elle qu'on vient de créer, donc celle
    // qu'on va régler. La bulle et le rang de boutons parlent d'elle aussitôt.
    ecrireZonesSansSauter(hote, normaliserZones(zones, total), i + 1);
});

// --- LES MODÈLES DE FRISE — voir `MODELES_FRISE` dans core/aide.js ----------
document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('[data-modele]');
    if (!btn) return;
    const hote = btn.closest('.cfg-apercu-hote');
    if (!hote) return;
    e.preventDefault();
    const total = totalDe(hote);
    const zones = zonesDuModele(btn.dataset.modele, total);
    if (!zones) return;
    // ON RABAT SUR CE QUE L'EXERCICE SAIT FAIRE. Un modèle est écrit une fois
    // pour tout le catalogue ; « QCM 4 » sur un exercice qui n'a que deux
    // réponses possibles doit donner deux, pas une promesse.
    const poss = modesPossibles(hote.dataset.exo || '', paramsAide(hote), total);
    const tenables = avecFilet(zones.map(z => ({ ...z, mode: modeTenable(z.mode, poss) })), poss);
    ecrireZonesSansSauter(hote, normaliserZones(tenables, total), 0);
});

document.addEventListener('input', (e) => {
    // Le nombre tapé au bout du rail : il pousse le rail, qui refait le reste.
    const saisie = e.target.closest && e.target.closest('.cfg-glissiere-saisie');
    if (saisie) {
        const cible = document.getElementById(saisie.dataset.pour);
        const v = Number(saisie.value);
        if (cible && Number.isFinite(v)) {
            cible.value = String(Math.max(Number(cible.min), Math.min(Number(cible.max), v)));
            cible.dispatchEvent(new Event('input', { bubbles: true }));
            cible.dispatchEvent(new Event('change', { bubbles: true }));
        }
    }
    const rail = e.target.closest && e.target.closest('.cfg-rail');
    if (rail) majRail(rail);
    const hote = e.target.closest && e.target.closest('.cfg-apercu-hote');
    if (hote) rafraichirApercu(hote);
});
document.addEventListener('change', (e) => {
    const hote = e.target.closest && e.target.closest('.cfg-apercu-hote');
    if (hote) rafraichirApercu(hote);
});

// Le glissé vertical sur le champ : le geste du curseur de volume. Utile au
// doigt sur tablette, où viser deux petits boutons est moins naturel que
// pousser le nombre vers le haut.
let glisse = null;
document.addEventListener('pointerdown', (e) => {
    const st = e.target.closest('.cfg-stepper');
    if (!st || e.target.closest('.cfg-step')) return;
    const input = st.querySelector('input[type="number"]');
    if (!input) return;
    glisse = { input, y: e.clientY, depart: Number(input.value) || 0, bouge: false };
});
document.addEventListener('pointermove', (e) => {
    if (!glisse) return;
    const d = Math.round((glisse.y - e.clientY) / 14);   // 14 px = un cran
    if (!d) return;
    glisse.bouge = true;
    const v = borner(glisse.input, glisse.depart + d);
    if (v !== Number(glisse.input.value)) {
        glisse.input.value = String(v);
        // `input` PUIS `change`, exactement comme `pousser`. Le glissé
        // n'émettait que le second : sur le nombre de questions, la borne du
        // rail du quota, l'unité (« question » / « questions ») et la durée
        // annoncée ne se remettaient à jour qu'aux boutons — le même réglage
        // n'avait pas les mêmes effets selon la façon de le changer.
        glisse.input.dispatchEvent(new Event('input', { bubbles: true }));
        glisse.input.dispatchEvent(new Event('change', { bubbles: true }));
    }
});
document.addEventListener('pointerup', () => {
    // Un glissé n'ouvre pas le clavier : sinon il masquerait le nombre qu'on
    // vient de régler au doigt.
    if (glisse && glisse.bouge) glisse.input.blur();
    glisse = null;
});
document.addEventListener('pointercancel', () => { glisse = null; });

/**
 * LA VALEUR D'UN CHOIX EST CELLE DE L'OPTION, PAS UNE DEVINETTE SUR LA LISTE.
 *
 * Le DOM ne rend que des chaînes : « 2 » et « ia » en sortent pareils. On
 * décidait donc du type en regardant la PREMIÈRE option — si elle était un
 * nombre, tout le menu passait par `Number()`. Sur « Qui joue ? », dont les
 * choix sont `2`, `'ia'` et `1`, cela transformait « Contre l'ordinateur » en
 * `NaN` : le jeu ne se reconnaissait plus, retombait sur deux joueurs, et
 * l'ordinateur ne jouait jamais. C'est le bug que Rémy a vu.
 *
 * La valeur choisie est forcément l'une des options : on la retrouve par
 * comparaison de chaînes et on rend l'ORIGINALE, avec son type. Plus aucune
 * liste mixte ne peut se faire abîmer.
 */
function valeurChoisie(param, brut) {
    const trouvee = (param.options || []).find(o => String(valeurOption(o)) === String(brut));
    if (trouvee !== undefined) return valeurOption(trouvee);
    // Une valeur hors liste (un champ nombre, ou un réglage ancien) : on garde
    // l'ancienne règle, qui est juste dans ce cas-là.
    return param.type === 'number' ? Number(brut) : brut;
}

/**
 * CE QUI A VRAIMENT ÉTÉ CHANGÉ — et rien d'autre.
 *
 * `readParams` relit TOUT le panneau : chaque case, chaque menu, chaque champ,
 * qu'on y ait touché ou non. Le panneau écrivait donc l'intégralité du schéma
 * dans `step.overrides` dès qu'on effleurait n'importe quoi — y compris le
 * seul nombre de questions, qui n'est même pas un réglage de contenu.
 *
 * CE QUE ÇA COÛTAIT, MESURÉ. Deux exercices ajoutés, rien réglé : le code à
 * dicter fait « DFP-AFL », sept caractères. UN clic sur le « + » du nombre de
 * questions, et le code devenait « M2-eyJuIjoiTW9uIFBhcmNvdXJz… », 214
 * caractères — indictable. Et l'écran annonçait « étape 2 : ses réglages ont
 * été modifiés », alors qu'aucun réglage de contenu n'avait été touché : le
 * professeur lisait une accusation fausse et perdait son code au tableau.
 *
 * LA RÈGLE A DÉMÉNAGÉ DANS LE NOYAU (`core/reglagesDUsine.js`), parce que le
 * code dicté en a besoin lui aussi : il écrit les réglages en lettres, et
 * surtout il les RELIT en n'écrivant que les mêmes écarts. Deux définitions du
 * « défaut » finiraient par diverger, et le parcours reçu par code n'aurait
 * alors pas la même identité que celui qu'on a donné. Le panneau la ré-expose
 * ici pour ceux qui l'appelaient déjà.
 */
export const reglagesQuiChangent = ecartsDeReglages;

/**
 * CE QUI A ÉTÉ RÉGLÉ SUR CETTE ÉTAPE, EN CLAIR ET EN COURT.
 *
 * Mesuré : régler « Dénominateurs : identiques → différents » sur une étape ne
 * changeait RIEN à sa ligne dans le parcours — texte strictement identique,
 * comparé caractère par caractère. Le professeur qui relit sa séance de huit
 * étapes ne peut pas savoir laquelle il a touchée : il doit les rouvrir une par
 * une.
 *
 * ON ÉCRIT LE LIBELLÉ DU SCHÉMA, pas la clé du code. « memeDenominateur:
 * differents » ne se lit pas ; « Dénominateurs : différents » se lit. Et l'on
 * s'arrête à deux réglages : cette ligne doit rester une ligne, et celui qui
 * veut le détail ouvre le panneau, qui est là pour ça.
 *
 * @param {object} overrides ce que l'étape a d'écart avec l'exercice
 * @param {Array}  schema    le schéma qui nomme ces réglages
 * @param {number} [combien] combien on en écrit avant de dire « +n »
 * @returns {string} « Dénominateurs : différents · Maximum : 20 », ou ''
 */
export function direLesReglages(overrides, schema, combien = 2) {
    const o = overrides || {};
    const cles = Object.keys(o);
    if (!cles.length) return '';
    const parId = new Map((schema || []).filter(p => p && p.id).map(p => [p.id, p]));

    const dire = (cle) => {
        const p = parId.get(cle);
        const v = o[cle];
        // UNE CLÉ HORS SCHÉMA n'a pas de nom lisible — les réglages posés marche
        // par marche, par exemple. On ne l'invente pas : on la compte, sans
        // prétendre la nommer.
        if (!p) return null;
        // LES RÉGLAGES DE L'AIDE S'ÉCRIVENT EN CODE (« 5:2,7:4/2,3:k/42 ») : on
        // dit ce que l'élève rencontre, jamais la valeur enregistrée. Rémy l'a
        // vue telle quelle sur la ligne de son étape (remarque 224).
        if (cle === 'repartition') {
            const dit = direLaRepartition(v);
            return dit ? `Aide : ${dit}` : null;
        }
        if (cle === 'frisesMarches') return v ? 'Aide réglée marche par marche' : null;
        const nom = p.label || cle;
        if (p.type === 'bool' || typeof v === 'boolean') return v ? nom : `sans ${nom.toLowerCase()}`;
        if (p.type === 'enigmes') { const n = lireChoix(v).length; return n ? `${n} énigme${n > 1 ? 's' : ''}` : null; }
        if (Array.isArray(v)) return v.length ? `${nom} : ${v.length} choisi${v.length > 1 ? 's' : ''}` : null;
        const opt = (p.options || []).find(x => String(valeurOption(x)) === String(v));
        return `${nom} : ${opt ? libelleOption(opt) : v}`;
    };

    const lisibles = cles.map(dire).filter(Boolean);
    if (!lisibles.length) return '';
    const montres = lisibles.slice(0, combien);
    const reste = lisibles.length - montres.length;
    return montres.join(' · ') + (reste > 0 ? ` +${reste}` : '');
}

export function readParams(root, schema) {
    const out = {};
    schema.forEach(param => {
        if (param.type === 'marches') {
            // UNE LISTE DE MARCHES REND DEUX CHOSES, PAS UNE. Les cases disent
            // ce qu'on travaille ; la barre, comment les questions s'y
            // partagent. Le partage vit dans un champ caché posé à côté des
            // cases (`repartitionMarches`), qui ne figure PAS au schéma —
            // c'est un état de la barre, pas un réglage qu'on offre. Sans
            // cette branche, le panneau montrait le bon dessin et l'exercice
            // jouait autre chose : `readParams` rendait la valeur du premier
            // input rencontré, c'est-à-dire l'identifiant d'une seule marche.
            const boxes = [...root.querySelectorAll(
                `[data-param="${param.id}"][data-kind="multiselect"]`)];
            out[param.id] = boxes.filter(b => b.checked).map(b => b.value);
            const rep = root.querySelector('[data-repartition-marches]');
            if (rep) out.repartitionMarches = rep.value || '';
            // ET LES RÉGLAGES POSÉS MARCHE PAR MARCHE, pour la même raison :
            // ce sont des champs cachés que la bulle écrit, pas des lignes du
            // schéma. Chacun porte le nom du réglage qu'il précise, et la clé
            // se compose ici plutôt que dans le DOM — une seule fonction
            // décide comment ce réglage s'appelle (`cleParMarche`).
            root.querySelectorAll('[data-par-marche]').forEach(el => {
                out[cleParMarche(el.dataset.parMarche)] = el.value || '';
            });
            return;
        }
        if (param.type === 'multiselect') {
            const boxes = [...root.querySelectorAll(`[data-param="${param.id}"][data-kind="multiselect"]`)];
            out[param.id] = boxes.filter(b => b.checked).map(b => valeurChoisie(param, b.value));
        } else {
            const el = root.querySelector(`[data-param="${param.id}"]`);
            if (!el) return;
            if (el.dataset.kind === 'bool') { out[param.id] = el.dataset.valeur === 'true'; return; }
            // UNE GLISSIÈRE D'ÉCHELLE PORTE LE RANG, PAS LA VALEUR : les
            // valeurs d'un menu ne sont pas des nombres (« auto », « toutes »)
            // et n'ont donc pas de place sur un axe. On relit la liste écrite
            // dans l'attribut plutôt que le schéma reçu, pour que la valeur
            // rendue soit forcément celle que le rail montrait.
            if (el.dataset.kind === 'echelle') {
                const valeurs = lireListe(el.dataset.valeurs);
                out[param.id] = valeurChoisie(param, valeurs[Number(el.value)] ?? valeurs[0]);
                return;
            }
            if (param.type === 'number') { out[param.id] = Number(el.value); return; }
            out[param.id] = valeurChoisie(param, el.value);
        }
    });
    return out;
}

// --- Panneau « propriétés d'une étape » (éditeur professeur) ----------------

/**
 * Le nombre d'unités que PROPOSE une étape qui n'en fixe pas.
 *
 * Rémy : « mais du coup 10 paires c'est très court ». Dix était le nombre de
 * questions, et il valait pour tout le monde ; l'activité dit maintenant son
 * compte naturel, et le générateur, sa progression.
 */
// --- LA BARRE DES MARCHES ---------------------------------------------------
//
// Rémy : « la même chose avec un peu le diagramme en barres », et « j'aime bien
// ce que l'on avait fait pour le réglage des QCM 2/4/libre ».
//
// C'est donc la frise de l'aide, avec un objet différent : là-bas une zone
// porte une FAÇON DE RÉPONDRE qu'on choisit ; ici elle porte une MARCHE, et
// l'ordre comme la présence viennent des cases à cocher. Ce qui reste commun,
// ce sont les proportions, la bulle au clic, et la borne qu'on tire — on
// réutilise donc les mêmes classes de style, et le calcul lui-même vit dans
// `core/progression.js`, testable sans écran.
//
// UNE MARCHE COCHÉE MAIS SANS QUESTION RESTE VISIBLE, EN CREUX. C'est
// l'information qui manque le plus quand on prépare : « j'ai coché douze
// marches et j'ai mis dix questions, donc deux ne passeront pas ». La faire
// disparaître laisserait croire qu'elle est traitée.

/**
 * LA VRAIE QUESTION D'UNE MARCHE — pas son titre.
 *
 * Rémy : « l'aperçu n'est pas le vrai aperçu ». Il avait raison, et la
 * comparaison était sous nos yeux : la bulle de la frise du QCM, dont celle-ci
 * est copiée, montre une question RÉELLEMENT TIRÉE avec ses propositions
 * (`vraieQuestion`). Celle des marches se contentait du nom de la marche —
 * « 3. Le thermomètre » —, c'est-à-dire de ce que la case à cocher disait déjà
 * trois centimètres plus haut. Un aperçu qui répète l'étiquette n'apprend rien.
 *
 * ON TIRE AVEC LES RÉGLAGES DU PANNEAU ET AU RANG DE LA MARCHE. Même liste
 * cochée, même partage, même index : `marcheAuRang` retombe donc exactement sur
 * la marche qu'on regarde, sans qu'on ait à le lui souffler. C'est la question
 * que l'élève aura, aux nombres près — la graine, elle, ne peut pas être celle
 * d'une partie qui n'a pas commencé.
 */
function vraieQuestionMarche(exoId, z, params, total, pourLaFiche = false) {
    if (!exoId || !z || !z.n) return null;
    // LA MARCHE DIT ELLE-MÊME CE QU'ON Y FAIT quand le générateur ne le sait
    // pas — voir `normaliserMarches`. Pas sur la feuille : là, c'est bien le
    // générateur du papier qui écrit, et sa question est la vraie.
    if (!pourLaFiche && z.apercu) return { texte: z.apercu, choix: [] };
    try {
        const exo = getExerciseById(exoId);
        // SUR UNE FEUILLE, C'EST LE GÉNÉRATEUR DE LA FEUILLE QUI RÉPOND. Huit
        // des progressions à cases n'existent QUE sur le papier — leur exercice
        // d'écran est une activité, ou un autre générateur. Interroger
        // `exo.generatorId` y donnait la question d'un autre exercice, ou rien
        // du tout. Voir `generateurDeFiche` dans core/registry.js.
        const gen = pourLaFiche ? generateurDeFiche(exo)
            : (exo && exo.generatorId ? getGenerator(exo.generatorId) : null);
        if (!gen || !gen.generate) return null;
        const it = gen.generate({ ...(exo.params || {}), ...params },
            { index: z.de - 1, total, rng: makeRng(`marche-${exoId}-${z.id}-${z.de}`) });
        if (!it) return null;
        const nu = (x) => String(x ?? '').replace(/<[^>]*>/g, ' ')
            .replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
        const texte = nu((it.prompt && (it.prompt.text || it.prompt.papier)) || '');
        const choix = (Array.isArray(it.choices) ? it.choices : [])
            .map(texteDeChoix).filter(Boolean).slice(0, 8);
        return texte || choix.length ? { texte, choix } : null;
    } catch { return null; }
}

/** Le schéma d'un panneau porte-t-il une liste de marches ? */
function paramMarchesDe(schema) {
    return (schema || []).find(p => p && p.type === 'marches') || null;
}

/**
 * LES RÉGLAGES QUI APPARTIENNENT À LA MARCHE QU'ON REGARDE.
 *
 * Rémy : « pour réponse à saisir ou 4 réponses, il faut que ce soit spécifique
 * à la zone, est-ce clair ? »
 *
 * C'est la rangée « 2 · 3 · 4 · ⌨ » de la frise du QCM, posée sous l'aperçu au
 * lieu d'être sous la barre — et pour la même raison qu'elle y est là-bas : ce
 * qu'on règle et ce qu'on regarde doivent se toucher. On clique une marche, on
 * voit sa vraie question, on choisit comment on y répond, et la question se
 * redessine avec ou sans propositions. Trois gestes qui tiennent dans un
 * centimètre carré.
 *
 * UN BOUTON MONTRE CE QU'IL FAIT, PAS SON NOM COMPLET. « À saisir (clavier de
 * nombres) » ne tient pas dans une bulle ; l'option porte donc un `court` — un
 * chiffre, ou l'icône du pavé quand elle est marquée `clavier`, exactement
 * comme les modes de l'aide.
 */
function reglagesDeMarche(schema, z, params) {
    const parM = (schema || []).filter(p => p && p.parMarche && (p.options || []).length);
    if (!parM.length || !z) return '';
    return parM.map(p => {
        const val = String(valeurParMarche(params, p.id, z.id, p.default));
        const boutons = p.options.map(o => {
            const v = String(valeurOption(o));
            const ici = v === val;
            const dedans = o.clavier ? PAVE_SVG : escapeAttr(o.court || libelleOption(o));
            return `<button type="button" class="cfg-bsc${ici ? ' cfg-bsc--ici' : ''}"
                data-marche-reponse="${escapeAttr(v)}" data-marche-cle="${escapeAttr(p.id)}"
                data-marche-id="${escapeAttr(z.id)}" aria-pressed="${ici}"
                title="${escapeAttr(libelleOption(o))}"
                aria-label="${escapeAttr(libelleOption(o))}">${dedans}</button>`;
        }).join('');
        return `<div class="cfg-bulle-reglage">
            <span class="cfg-bulle-quoi">${escapeAttr(p.label || '')}</span>
            <span class="cfg-bascule cfg-bascule--bulle" role="group"
                  aria-label="${escapeAttr(`${p.label} — ${z.nom}`)}">${boutons}</span>
        </div>`;
    }).join('');
}

function barreMarchesHtml(coupe, mot, choisie, vide = false, exoId = '', params = {}, schema = [],
    pourLaFiche = false) {
    if (!coupe.length) return '';
    const total = Math.max(1, coupe.reduce((s2, z) => s2 + z.n, 0));
    const i = Math.max(0, Math.min(coupe.length - 1, Math.round(choisie) || 0));

    // UN SEUL JEU DE POIDS POUR TOUT CE QUI SE PLACE. Rémy : « les barres sont
    // parfois décalées ».
    //
    // « Parfois » disait exactement la cause. Une marche VIDE reste visible, en
    // creux, et pèse donc 0,6 dans la largeur — sinon elle serait invisible et
    // l'on croirait l'avoir décochée. Mais les bornes, elles, se posaient au
    // pourcentage du NOMBRE DE QUESTIONS, où cette même marche pèse zéro. Tant
    // qu'aucune marche n'était vide les deux comptes coïncidaient ; dès qu'une
    // se vidait — en tirant une borne à fond, ou en mettant moins de questions
    // que de marches —, toutes les poignées d'après glissaient.
    //
    // On calcule donc les poids UNE fois, et largeur, bornes et bulle s'y
    // réfèrent toutes les trois. Deux façons de mesurer la même barre, c'est
    // une de trop.
    const poids = coupe.map(z => Math.max(z.n, 0.6));
    const somme = poids.reduce((s2, w) => s2 + w, 0) || 1;
    const jusqua = (k) => poids.slice(0, k).reduce((s2, w) => s2 + w, 0);
    const pourcent = (x) => `${(x / somme * 100).toFixed(3)}%`;

    // La flèche de la bulle vise le centre de la marche choisie — comme sur la
    // frise du QCM, c'est ce qui rattache l'une à l'autre.
    const centre = pourcent(jusqua(i) + poids[i] / 2);

    const bandes = coupe.map((z, k) => `<button type="button"
        class="cfg-zone cfg-zone--m${k % 6}${k === i ? ' cfg-zone--ici' : ''}${
    z.n ? '' : ' cfg-zone--vide'}" data-marche="${k}"
        title="${escapeAttr(`${z.nom} — ${z.n ? (z.n === 1
        ? `question ${z.de}` : `questions ${z.de} à ${z.a}`) : 'aucune question'}`)}"
        style="flex-grow:${poids[k]}"><span>${z.n || '–'}</span></button>`).join('');

    // LES BORNES NE S'AFFICHENT QUE SI L'ON PEUT LES VISER. Onze poignées sur
    // une barre de trois cent soixante pixels, ce sont onze pastilles blanches
    // collées les unes aux autres : on ne voit plus les marches, on voit les
    // poignées, et aucune n'est attrapable au doigt. Au-delà de huit marches on
    // les retire donc — décocher un temps rend aussitôt la barre réglable, et
    // c'est de toute façon ce qu'on fait avant de doser.
    let cumul = 0;
    const bornes = coupe.length > 8 ? '' : coupe.slice(0, -1).map((z, k) => {
        cumul += z.n;
        return `<button type="button" class="cfg-borne cfg-borne--marche" data-borne-marche="${k}"
            style="left:${pourcent(jusqua(k + 1))}"
            aria-label="${escapeAttr(`Limite après la question ${cumul}`)}"></button>`;
    }).join('');

    const z = coupe[i];
    const vraie = vraieQuestionMarche(exoId, z, params, total, pourLaFiche);
    const rangs = !z.n ? 'Aucune question'
        : (z.n === 1 ? `Question ${z.de}` : `Questions ${z.de} à ${z.a}`);
    // LA LÉGENDE S'ARRÊTE À SIX MARCHES. Au-delà elle fait treize lignes sous
    // la barre — c'est-à-dire la liste à cocher, écrite une seconde fois juste
    // en dessous d'elle-même. La barre porte déjà les comptes, la bulle nomme
    // celle qu'on regarde, et les noms sont dans les cases.
    const legende = coupe.length > 6 ? '' : coupe.map((x, k) => `<button type="button"
        class="cfg-leg cfg-leg--m${k % 6}${k === i ? ' cfg-leg--ici' : ''}"
        data-marche="${k}"><i></i><b>${escapeAttr(x.nom)}</b><em>${
    x.n ? (x.n === 1 ? x.de : `${x.de} à ${x.a}`) : '—'}</em></button>`).join('');

    const reglages = reglagesDeMarche(schema, z, params);

    // « CE QU'IL TRAVAILLERA », et pas « ce qu'il verra » — voir le titre de la
    // frise de l'aide, qui portait le même mot. Celle-ci dit le CONTENU, l'autre
    // la FORME de la réponse ; ce sont deux réglages indépendants, et ils se
    // croisent sur chaque question.
    return `<div class="cfg-apercu-titre">
            <span>Ce que l’élève travaillera, sur ${total} question${total > 1 ? 's' : ''}</span>
        </div>
        <div class="cfg-scene" data-scene-marches data-marche-ici="${i}">
            <div class="cfg-bulle" data-bulle style="--cfg-bulle-x:${centre}">
                <div class="cfg-bulle-rang">${rangs} · ${escapeAttr(z.nom)}</div>
                ${vraie
        ? `<div class="cfg-bulle-q">${escapeAttr(vraie.texte)}</div>`
                    + (vraie.choix.length
                        ? `<div class="cfg-bulle-choix">${vraie.choix
                            .map(c => `<b>${escapeAttr(c)}</b>`).join('')}</div>`
                        : '')
        // SANS QUESTION À MONTRER — une marche vide, ou un exercice dont on ne
        // peut pas tirer à la volée —, on ne fait pas semblant : on dit
        // pourquoi il n'y a rien.
        : `<div class="cfg-bulle-q cfg-bulle-q--vide">${z.n
            ? 'Aperçu indisponible' : 'Aucune question sur cette ' + mot}</div>`}
                ${reglages}
            </div>
            <div class="cfg-bande" data-bande-marches>${bandes}${bornes}</div>
            <div class="cfg-legendes">${legende}</div>
        </div>
        <p class="cfg-dit${vide ? ' cfg-dit--vide' : ''}">${vide
        ? `Aucune ${mot} cochée : l’exercice les jouerait toutes. Coche celles que tu veux.`
        : escapeAttr(motsDeCoupe(coupe, mot))}</p>`;
}

/**
 * Redessine la barre d'un panneau, s'il en a une.
 *
 * ELLE SE RELIT DANS LE PANNEAU, jamais dans l'objet d'origine : c'est la seule
 * lecture qui ne puisse pas se désynchroniser, y compris pendant un glissé.
 */
/**
 * BRANCHER LA LISTE DE MARCHES DANS UN PANNEAU — n'importe lequel.
 *
 * Rémy, dans les propriétés d'une étape : « on ne peut pas faire les réglages
 * des étapes, tout décocher ne fonctionne pas. Où est la frise ? »
 *
 * LA FRISE N'ÉTAIT NULLE PART, ET C'EST UNE DIVERGENCE ENTRE DEUX PANNEAUX QUI
 * L'AVAIT MANGÉE. `champsSchema` dessine bien les cases et la boîte vide de la
 * barre dans les deux — mais tout ce qui la fait VIVRE (la liste posée sur le
 * nœud, le champ caché du partage, le premier rafraîchissement, l'écoute des
 * gestes) n'existait que dans le panneau d'avant-partie. L'éditeur d'étape
 * affichait donc une boîte vide, et enregistrait une étape sans partage.
 *
 * Le remède n'est pas de recopier les quinze lignes : c'est de n'en avoir
 * qu'une seule version, appelée par les deux. Le commentaire de `champsSchema`
 * disait déjà que les deux panneaux « divergeaient jusqu'ici » ; il ne
 * disait pas encore que c'était réparé pour les marches.
 */
export function brancherMarches(racine, schema, current = {}, exoId = '', opts = {}) {
    const champMarches = racine && racine.querySelector('[data-marches]');
    if (!champMarches) return;
    // LE PANNEAU SE DÉSIGNE, ON NE LE DEVINE PLUS. Les gestes de la barre — le
    // clic sur une zone, la borne qu'on tire — sont posés sur le document et
    // doivent retrouver leur panneau ; ils le cherchaient par une liste d'id
    // écrite à la main (`#student-config-content, .cfg-content, [data-exo]`),
    // où l'éditeur d'étape ne figurait pas. Une liste pareille dérive au
    // premier panneau ajouté, et en silence. Marquer l'hôte au moment où on le
    // branche ne peut pas dériver : ce qui est branché est marqué.
    racine.setAttribute('data-marches-hote', '1');
    // L'EXERCICE ET SON SCHÉMA VOYAGENT AVEC LA BARRE. La bulle montre une
    // question RÉELLEMENT TIRÉE (voir `vraieQuestionMarche`), donc elle a
    // besoin de savoir de quel exercice, et avec quels réglages — ceux du
    // panneau, tels qu'ils sont en ce moment, pas ceux du catalogue.
    const barre = racine.querySelector('[data-barre-marches]');
    if (barre) {
        barre.dataset.exo = exoId || '';
        barre._schema = schema || [];
        // SUR UNE FEUILLE, LA BULLE INTERROGE LE GÉNÉRATEUR DU PAPIER. Huit
        // des progressions à cases n'existent que là.
        if (opts.fiche) barre.dataset.fiche = '1';
    }
    // La liste des marches voyage sur le nœud plutôt que d'être relue dans le
    // schéma à chaque rafraîchissement : le panneau est déjà dessiné, c'est lui
    // la vérité.
    champMarches._marches = (paramMarchesDe(schema) || {}).marches || [];
    // UN JEU QUI MONTE TOUT SEUL NE PARTAGE PAS SES QUESTIONS : pas de minimum.
    champMarches._partage = (paramMarchesDe(schema) || {}).partage !== false;
    // ET LE CHAMP CACHÉ QUI PORTE LE PARTAGE. Il n'a pas de contrôle à lui :
    // c'est en tirant une borne qu'on l'écrit, et `readParams` le relit comme
    // n'importe quel réglage.
    if (!racine.querySelector('[data-repartition-marches]')) {
        const rep = document.createElement('input');
        rep.type = 'hidden';
        rep.dataset.param = 'repartitionMarches';
        rep.setAttribute('data-repartition-marches', '1');
        rep.value = String(current.repartitionMarches || '');
        champMarches.appendChild(rep);
    }
    // LES RÉGLAGES QUI CHANGENT D'UNE MARCHE À L'AUTRE — un champ caché par
    // réglage, écrit depuis la bulle. Même mécanique que le partage, et pour la
    // même raison : c'est un état de la frise, pas une ligne du schéma.
    //
    // LA TABLE EST ÉCRITE EN ENTIER À L'OUVERTURE, marche par marche, y compris
    // pour celles qui ne font que reprendre le réglage global. C'est délibéré :
    // ce panneau-ci N'AFFICHE PLUS le menu global (voir `champsSchema`), donc
    // `readParams` ne le rendra pas, et une table partielle laisserait retomber
    // les marches non nommées sur le réglage du CATALOGUE — c'est-à-dire
    // effacerait en silence ce que le professeur avait posé la fois d'avant.
    // Écrire ce qu'on sait plutôt que compter sur un défaut : la table dit
    // l'état entier de la frise, et rien ne dépend plus de ce qui a disparu.
    (schema || []).filter(p => p && p.parMarche).forEach(p => {
        if (racine.querySelector(`[data-par-marche="${p.id}"]`)) return;
        const el = document.createElement('input');
        el.type = 'hidden';
        el.setAttribute('data-par-marche', p.id);
        // `data-param` autant que `data-par-marche` : le premier le fait
        // reconnaître par les écoutes qui redessinent le panneau à chaque
        // réglage touché, le second par la lecture. Le champ du partage porte
        // les deux depuis toujours ; celui-ci n'avait que le second, et la
        // frise ne se redessinait donc pas toute seule.
        el.dataset.param = cleParMarche(p.id);
        const table = {};
        (champMarches._marches || []).forEach(m => {
            table[m.id] = valeurParMarche(current, p.id, m.id, p.default);
        });
        el.value = ecrireParMarche(table);
        champMarches.appendChild(el);
    });
    // À L'OUVERTURE, APRÈS QUE LE PANNEAU A BRANCHÉ SES ÉCOUTES : relevé plus
    // tôt, le nombre montait à l'écran (32) et l'étape restait à 3 — mesuré.
    setTimeout(() => { if (racine.isConnected) assezDeQuestions(racine); }, 0);
    rafraichirBarreMarches(racine);

    // LA BARRE SUIT CHAQUE GESTE : cocher une marche, tirer la glissière du
    // nombre de questions, tirer une borne. Un aperçu en retard d'un geste ne
    // vaut rien.
    if (racine._marchesBranchees) return;
    racine._marchesBranchees = true;
    racine.addEventListener('change', (e) => {
        if (!e.target.closest || !e.target.closest('[data-param], #cfg-nbitems')) return;
        // UNE MARCHE COCHÉE DE PLUS PEUT MANQUER DE QUESTIONS — remarque 160.
        if (e.target.closest('[data-marches]')) assezDeQuestions(racine);
        rafraichirBarreMarches(racine);
    });
    // La glissière du nombre de questions émet `input` avant `change`.
    racine.addEventListener('input', (e) => {
        if (e.target && e.target.id === 'cfg-nbitems') rafraichirBarreMarches(racine);
    });
}

/**
 * QUATRE QUESTIONS PAR MARCHE COCHÉE, AU MOINS — remarque 160.
 *
 * Rémy : « s'il y a des marches quand on commence les réglages, il faut avoir
 * suffisamment de questions pour avoir toutes les marches », puis : « au
 * moins 4 questions par marche ». Huit barreaux sur trois questions en
 * laissaient cinq sans aucune question : ils disparaissaient du dessin, et
 * l'élève ne les voyait jamais. Quatre, c'est aussi ce qu'il faut pour que
 * l'escalier d'une marche (deux propositions, quatre, puis le pavé) ait la
 * place de monter.
 *
 * ON NE FAIT QUE MONTER : à l'ouverture, et quand on coche une marche. Un
 * professeur qui baisse ensuite le nombre à la main le peut — c'est son choix,
 * et la barre lui montre alors les marches qui n'ont plus rien.
 */
export const QUESTIONS_PAR_MARCHE = 4;

/** Le nombre de questions qu'il faut pour `n` marches, sans dépasser `max`. */
export const questionsPourLesMarches = (n, actuel, max = Infinity) =>
    Math.max(actuel, Math.min(max, QUESTIONS_PAR_MARCHE * Math.max(0, n)));

function assezDeQuestions(racine) {
    const champ = racine && racine.querySelector('[data-marches]');
    const nb = racine && racine.querySelector('#cfg-nbitems');
    if (!champ || !nb || champ._partage === false) return;
    const cases = [...champ.querySelectorAll('[data-kind="multiselect"]')];
    // AUCUNE CASE COCHÉE EST UN ÉTAT DE TRAVAIL (« Tout décocher », puis on
    // choisit) : on ne relève rien. Mesuré : sinon, le nombre montait à 50
    // pour treize marches, et ne redescendait plus quand on en cochait trois.
    const n = cases.filter(c => c.checked).length;
    if (!n) return;
    const actuel = parseInt(nb.value, 10) || 0;
    const max = Number(nb.max) > 0 ? Number(nb.max) : Infinity;
    const voulu = questionsPourLesMarches(n, actuel, max);
    if (voulu <= actuel) return;
    nb.value = String(voulu);
    // Comme une saisie au clavier : la glissière, l'exigence et la durée suivent,
    // et le panneau enregistre.
    nb.dispatchEvent(new Event('input', { bubbles: true }));
    nb.dispatchEvent(new Event('change', { bubbles: true }));
}

export function rafraichirBarreMarches(racine, choisie) {
    const boite = racine && racine.querySelector('[data-barre-marches]');
    if (!boite) return;
    const scene = boite.querySelector('[data-scene-marches]');
    const i = choisie !== undefined ? choisie
        : Math.max(0, Math.round(Number(scene && scene.dataset.marcheIci)) || 0);
    const etat = etatMarches(racine);
    if (!etat) { boite.innerHTML = ''; return; }
    boite.innerHTML = barreMarchesHtml(etat.coupe, boite.dataset.mot || 'marche', i,
        etat.vide, etat.exoId, etat.params, etat.schema, etat.fiche);
    // LES PASTILLES DE LA LISTE PRENNENT LA COULEUR DE LEUR BANDE — le même
    // rang `k % 6` que `barreMarchesHtml` et que la grille de l'aide. Une
    // marche décochée n'a pas de bande : sa pastille reste en creux.
    const couleurs = new Map(etat.coupe.map((z, k) => [String(z.id), k % 6]));
    racine.querySelectorAll('[data-marches] .cfg-puce[data-puce]').forEach(puce => {
        const k = couleurs.get(puce.dataset.puce);
        puce.className = 'cfg-puce' + (k === undefined ? '' : ` cfg-zone--m${k}`);
    });
}

/**
 * LE NOMBRE DE QUESTIONS DU PANNEAU QUI PORTE CETTE BARRE.
 *
 * TROIS PANNEAUX, TROIS CHAMPS, ET AUCUN NE S'APPELLE PAREIL : le panneau de
 * jeu compte en `#cfg-nbitems`, la fiche à imprimer en `#fp-combien`, la
 * feuille de questions en `#fq-nb`. Les deux derniers vivent HORS du bloc
 * « Contenu » où la barre est dessinée — ils sont en tête de la modale —, et
 * c'est pour cela qu'on remonte jusqu'à elle.
 *
 * Sans cela, une feuille de seize calculs annoncerait « 10 questions » sous
 * une barre découpée en dix : le dessin serait faux, et c'est le dessin qu'on
 * tire.
 */
function totalDuPanneau(racine) {
    const ici = racine && racine.querySelector('#cfg-nbitems');
    if (ici) return Math.max(1, parseInt(ici.value, 10) || 10);
    const cadre = (racine && racine.closest('.modal-overlay')) || document;
    const el = cadre.querySelector('#cfg-nbitems, #fp-combien, #fq-nb');
    return Math.max(1, parseInt(el && el.value, 10) || 10);
}

/**
 * L'ÉTAT DES MARCHES, LU DANS LE PANNEAU : ce qui est coché, combien de
 * questions, et le découpage qui en résulte.
 */
function etatMarches(racine) {
    const boite = racine && racine.querySelector('[data-marches]');
    if (!boite) return null;
    const liste = boite._marches || [];
    if (!liste.length) return null;
    const coches = [...boite.querySelectorAll('[data-kind="multiselect"]')]
        .filter(c => c.checked).map(c => c.value);
    // AUCUNE CASE COCHÉE EST UN ÉTAT DE TRAVAIL, pas une demande. C'est ce que
    // fait le noyau (`marchesCochees` retombe sur la liste entière), et la
    // barre doit le DIRE au lieu de le taire — sinon on lit une liste vide et
    // l'exercice joue tout, sans que rien ne l'ait annoncé.
    const vide = !coches.length;
    const cochees = marchesCochees({ marches: coches }, liste);
    const total = totalDuPanneau(racine);
    const champ = racine.querySelector('[data-repartition-marches]');
    // LES RÉGLAGES DU PANNEAU EN ENTIER, pas seulement le partage : la bulle
    // tire une vraie question, et une question tirée avec les réglages du
    // catalogue pendant que le professeur en change d'autres serait un aperçu
    // qui ment. On relit donc le panneau, comme le fait « Jouer ! ».
    const barre = racine.querySelector('[data-barre-marches]');
    let params = { repartitionMarches: champ ? champ.value : '' };
    try {
        if (barre && barre._schema) params = { ...readParams(racine, barre._schema), ...params };
    } catch { /* un panneau à moitié dessiné ne doit pas casser la barre */ }
    return { liste, cochees, total, params, vide, exoId: (barre && barre.dataset.exo) || '',
        schema: (barre && barre._schema) || [],
        // Le panneau d'une feuille le dit : la bulle doit alors tirer sa
        // question au générateur du PAPIER — voir `vraieQuestionMarche`.
        fiche: !!(barre && barre.dataset.fiche === '1'),
        coupe: decoupeMarches(cochees, total, params) };
}

export function conseilEtape(step) {
    const exo = getExerciseById(step && step.exerciseId) || (step && step.exercise) || {};
    return questionsConseillees(
        exo.generatorId ? getGenerator(exo.generatorId) : null,
        { ...(exo.params || {}), ...((step && step.overrides) || {}) },
        { activite: exo.activityId });
}

/**
 * @param {Object} step - étape v2 { exerciseId, overrides, nbItems, threshold, weight, timeLimit }
 * @param {(step:Object)=>void} onSave
 */
export function renderGameConfigUI(step, onSave, containerId = 'builder-config-content', opts = {}) {
    const content = document.getElementById(containerId);
    if (!content) return;

    // CE PANNEAU NE RELIT QUE SES PROPRES CHAMPS — et c'est le « revient à 15 ».
    //
    // Rémy, 26 novembre : « je change le nombre de questions et dans le
    // parcours ça revient à 15 alors que j'avais mis à 9, ça le fait pour plein
    // d'exercices ». Sa ligne disait « ✔ 7/15 » : l'exigence suivait les 9
    // questions, le nombre non. Douze gestes sur une page neuve ne le
    // reproduisaient pas — il manquait ce qu'un professeur fait AVANT : lancer
    // un exercice depuis le catalogue. Sa fenêtre « avant de jouer » se CACHE
    // en se fermant sans se vider, et son champ s'appelle aussi `cfg-nbitems`.
    // On relisait par `getElementById`, qui rend le PREMIER du document : le
    // champ caché, resté à 15. Le seuil, lui, n'existe que dans ce panneau, et
    // tombait juste. MESURÉ (`node tools/nombreQuiRevient.mjs`) : « 15
    // questions, 7 exigées » avant, 9 après.
    const ici = (id) => content.querySelector(`#${id}`);

    // LE MODE DU PARCOURS CHANGE CE PANNEAU. En évaluation, « bonnes réponses
    // exigées » ne veut rien dire : une interrogation ne se valide pas étape
    // par étape, elle se note. Le constructeur nous le passe ; à défaut, on
    // suppose l'entraînement, qui est le cas ordinaire.
    const evaluation = opts.mode === MODES.EVALUATION;

    const exo = getExerciseById(step.exerciseId) || step.exercise || {};
    // UN RÉGLAGE QUI NE PEUT RIEN FAIRE NE S'AFFICHE PAS.
    //
    // Rémy : « dans le mot juste, dans les réglages, le clavier est proposé
    // mais le jeu ne propose jamais le clavier non ? », puis : « je préfère que
    // tu corriges tout, je ne veux rien d'inutile et des réglages cohérents. »
    //
    // L'ESCALIER D'AIDE EST SERVI PAR L'ACTIVITÉ À SES SOIXANTE ET ONZE
    // EXERCICES, et personne n'a jamais vérifié qu'il avait prise sur chacun.
    // `tools/reglagesMuets.mjs` le demande aux générateurs, en tirant de vraies
    // questions. Trois cas, et trois réponses :
    //
    //   · ON NE CHOISIT JAMAIS (5 exercices « pas à pas » : développer,
    //     factoriser, fractions, racines, puissances). Chaque question va droit
    //     au clavier — `saisieSeule` —, donc « Toujours 2 propositions » ne
    //     veut rien dire. Le réglage entier disparaît.
    //   · ON NE TAPE JAMAIS (21 exercices : « 3/4 », « [AB) », « pair » ne se
    //     tapent pas sur un pavé de chiffres). Le réglage reste — les
    //     propositions, elles, agissent — mais son cran « Directement au
    //     clavier » s'en va, et « Progressive » cesse de promettre un clavier
    //     qui ne viendra pas.
    //   · LES DEUX SONT POSSIBLES : rien ne change, c'est le cas ordinaire.
    //
    // ON CACHE, ON NE DÉSACTIVE PAS : c'est la règle de la barre d'outils du
    // constructeur, et pour la même raison — « un bouton grisé demande encore à
    // être lu pour comprendre qu'il ne sert pas ; un bouton absent ne demande
    // rien ». Et DANS LE DOUTE — générateur introuvable, question qui jette —
    // `formesPossibles` rend les deux à `true` : on ne retire pas au professeur
    // une décision sur un soupçon.
    const schema = selonLesFormes(paramSchemaOf(exo), exo);
    const current = { ...(exo.params || {}), ...(step.overrides || {}) };
    const nbEtape = step.nbItems || conseilEtape(step);
    // UNE ÉPREUVE N'A NI CURSEUR NI SEUIL : une question par thème coché, et
    // l'élève passe à la suite quelle que soit sa note (voir `etapeImposee`
    // dans core/automatismes.js). Deux poignées qui ne peuvent rien changer
    // seraient deux réglages à lire pour rien.
    const blocLongueur = exo.epreuve
        ? `<p class="cfg-desc" data-longueur-imposee>Une question par thème coché — ${formeImposee(step).nbItems} ici. Aucune note n'est exigée : l'élève rend sa copie, la note est gardée, et il passe à la suite.</p>`
        : glissiereDouble({
        idQuestions: 'cfg-nbitems', idExigees: 'cfg-threshold',
        label: evaluation ? 'Nombre de questions' : 'Questions et réussite exigée',
        aideId: 'cfg-threshold-tip',
        min: MIN_ETAPE, max: MAX_ETAPE,
        questions: nbEtape,
        // Le rail garde une valeur MÊME SANS QUOTA, pour que recocher
        // l'interrupteur propose quelque chose de sensé au lieu de repartir à
        // « il faut tout réussir ». C'est le même conseil que celui posé à la
        // création de l'étape — une seule règle, dans le noyau.
        exigees: quotaDemande(step) ? step.threshold : seuilConseille(nbEtape),
        quota: quotaDemande(step),
        evaluation, exoId: exo.id || ''
    });

    // LA LONGUEUR AVANT LA STRUCTURE. Rémy : « vaut-il pas mieux mettre le
    // nombre de questions AVANT la structure ? »
    //
    // Oui, et pour une raison de fond : la structure DÉCOUPE la longueur. Poser
    // le découpage avant le total, c'est demander « combien pour la première
    // marche ? » à quelqu'un qui ne sait pas encore combien de marches il a. Le
    // panneau se lit donc dans l'ordre où l'on décide : de quoi parlent les
    // questions, combien il y en a, comment l'élève y répond.
    //
    // ET « AVANT LA STRUCTURE » VEUT DIRE AVANT LA FRISE, où qu'elle soit.
    //
    // La frise des marches est le contenu d'un réglage ORDINAIRE — « Les étapes
    // travaillées » —, elle vivait donc parmi les champs libres, c'est-à-dire
    // AU-DESSUS du bloc de longueur. Le panneau annonçait ainsi « ce que
    // l'élève travaillera, sur 26 questions » et son ruban découpé en cinq
    // tranches, quatre écrans avant qu'on puisse voir d'où sortait le 26.
    // Rémy : « le nombre de questions est peut-être à mettre au-dessus ».
    // Un réglage qui DÉCOUPE le total passe donc sous lui, toujours.
    // CE QUE LA CASE MONTRE EN ARRIVANT : l'état RÉEL de cette étape, réglage
    // compris. Si l'on montrait seulement `step.overrides.calculatrice`, la
    // case serait décochée sur un exercice de trigonométrie qui l'offre par
    // nature — et la décocher n'aurait rien changé, puis la cocher aurait
    // écrit un réglage inutile. Voir `calculatricePermise` dans le noyau.
    const calculatriceCochee = calculatricePermise({ exercice: exo, params: current });
    const valeurDe = (p) => valeurDeChamp(p, current);
    const decoupeLeTotal = (p) => p && p.type === 'marches';
    const libre = schema.filter(p => !p.groupe && !decoupeLeTotal(p));
    const apresLongueur = schema.filter(p => !p.groupe && decoupeLeTotal(p));
    const groupes = schema.filter(p => p.groupe);

    content.innerHTML = `
        <div class="cfg-header">${exo.title || step.exerciseId}</div>
        ${exo.instruction ? `<p class="cfg-desc">${exo.instruction}</p>` : ''}
        ${libre.length ? `<div class="cfg-group">
            <div class="cfg-group-title">Contenu des questions</div>
            ${champsSchema(libre, valeurDe)}
        </div>` : ''}

        <div class="cfg-group">
            <div class="cfg-group-title">Longueur de l'étape</div>
            <div id="cfg-champ-seuil">${blocLongueur}</div>
        </div>

        ${apresLongueur.length ? `<div class="cfg-group">
            <div class="cfg-group-title">La progression</div>
            ${champsSchema(apresLongueur, valeurDe)}
        </div>` : ''}

        ${groupes.length ? `<div class="cfg-group">
            ${champsSchema(groupes, valeurDe, { titres: TITRES_GROUPE })}
        </div>` : ''}
        ${!schema.length ? '<p class="cfg-empty">Cette activité n\'a pas de paramètre de contenu.</p>' : ''}

        <div class="cfg-group cfg-group--bonus">
            <div class="cfg-group-title">Rôle de l'étape</div>
            <label class="cfg-case cfg-case--bonus">
                <input type="checkbox" id="cfg-bonus" ${step.bonus ? 'checked' : ''}>
                <span><b>🎁 Jeu de récompense</b><br>
                <span class="cfg-help">Cette étape n'est pas du travail : elle ne compte pas dans
                la note et ne s'ouvre que si les exercices placés AVANT elle sont réussis.</span></span>
            </label>
            <label class="cfg-case">
                <input type="checkbox" id="cfg-facultatif" ${step.facultatif && !step.bonus ? 'checked' : ''}>
                <span><b>Non obligatoire</b><br>
                <span class="cfg-help">L'élève peut la sauter : elle s'ouvre quand le travail
                obligatoire qui la précède est réussi, mais la suite s'ouvre en même temps
                qu'elle. Pour en marquer plusieurs d'un coup, cochez-les dans la liste.</span></span>
            </label>
        </div>

        <div class="cfg-group" id="cfg-groupe-deroulement">
            <div class="cfg-group-title" id="cfg-titre-deroulement">Déroulement de l'étape</div>
            <p class="cfg-help" id="cfg-note-bonus" style="display:none">
                Une récompense doit quand même s'arrêter : donne-lui un nombre de
                questions, une durée, ou les deux — le premier atteint met fin au jeu.
            </p>
            <div class="cfg-field">
                <label class="cfg-label" for="cfg-timelimit">Chronomètre (s)
                    ${infoBtn('0 = aucun chronomètre. Sinon, la durée en secondes.', null)}</label>
                <input type="number" id="cfg-timelimit" class="cfg-input cfg-input--num" min="0" max="600" value="${step.timeLimit || 0}">
            </div>
            <div class="cfg-field" id="cfg-scope-field">
                <label class="cfg-label" for="cfg-timescope">Le chrono s'applique
                    ${infoBtn(SCOPE_TIP, null)}</label>
                <select id="cfg-timescope" class="cfg-input">
                    <option value="etape" ${step.timerScope !== 'question' ? 'selected' : ''}>à toute l'étape</option>
                    <option value="question" ${step.timerScope === 'question' ? 'selected' : ''}>à chaque question</option>
                </select>
            </div>
            <div class="cfg-field" id="cfg-champ-poids">
                <label class="cfg-label" for="cfg-weight">Poids dans la note
                    ${infoBtn('Une étape de poids 2 compte double dans le barème.', null)}</label>
                <input type="number" id="cfg-weight" class="cfg-input cfg-input--num" min="1" max="10" value="${step.weight || 1}">
            </div>
            <!-- LA CALCULATRICE SE RÈGLE ICI. Rémy : « pourrait-on autoriser
                 dans les options l'utilisation de la calculatrice ». Elle
                 n'était qu'une propriété du catalogue, écrite en dur sur quatre
                 exercices, que le professeur ne pouvait ni donner ni retirer.
                 Elle est dans « Déroulement » parce que c'est un réglage de
                 CONDITIONS — comme le chronomètre —, pas de contenu. -->
            <label class="cfg-case" id="cfg-case-calculatrice">
                <input type="checkbox" id="cfg-calculatrice" ${calculatriceCochee ? 'checked' : ''}>
                <span><b>🧮 Calculatrice autorisée</b><br>
                <span class="cfg-help">Un bouton s'ouvre dans l'en-tête, et il bat trois fois à
                chaque question pour qu'on le voie.${evaluation
        ? ' <b>En évaluation, elle change ce que la note mesure</b> — à vous de voir, '
          + 'c\'est votre devoir.'
        : ''}</span></span>
            </label>
        </div>`;

    content.classList.toggle('cfg-apercu-hote', aApercuAide(schema));
    // EN ÉVALUATION, LE FILET NE JOUE PAS (remarque 152) : la grille et les
    // commandes de la zone le disent, et pour cela elles doivent le savoir.
    content.dataset.evaluation = evaluation ? '1' : '';
    // DE QUEL EXERCICE ON PARLE. Rémy : « il faut le vrai aperçu ». Le ruban
    // dessinait des rectangles gris — il ne savait rien de l'exercice, donc il
    // ne pouvait rien montrer d'autre. On le lui dit ici, et il va chercher une
    // VRAIE question au générateur.
    content.dataset.exo = exo && exo.id ? exo.id : '';

    // L'explication du seuil est chiffrée avec les valeurs courantes, et suit
    // la saisie : « 7 sur 10 » parle, « seuil » ne dit rien.
    const describeThreshold = () => {
        const tip = ici('cfg-threshold-tip');
        if (!tip) return;
        const nb = intVal('cfg-nbitems', 10, content);
        if (evaluation) {
            tip.dataset.tip = 'En évaluation, une étape ne se valide pas : elle se note. '
                + 'La poignée du seuil n\'a donc pas lieu d\'être — l\'élève répond aux '
                + `${nb} questions, et le bilan dit ce qu'il a réussi.`;
            return;
        }
        const boite = content.querySelector('[data-duo-boite]');
        const coche = boite && boite.querySelector('[data-duo-quota]');
        if (coche && !coche.checked) {
            tip.dataset.tip = `Sans quota, l'étape se valide dès que l'élève a répondu aux `
                + `${nb} questions, juste ou faux. C'est ce qu'on veut pour un entraînement : `
                + `on s'exerce, on ne trie pas. Coche le quota pour exiger un nombre de bonnes `
                + `réponses.`;
            return;
        }
        const seuil = Math.min(intVal('cfg-threshold', nb, content), nb);
        tip.dataset.tip = `Tape le nombre de questions, puis tire la poignée pour dire combien `
            + `de bonnes réponses tu exiges. L'élève doit en réussir ${seuil} `
            + `sur ${nb} pour valider l'étape ; en dessous, il la rejoue.`;
    };

    // Le choix « à chaque question / à toute l'étape » n'a de sens que s'il y
    // a un chronomètre.
    const toggleScope = () => {
        const field = ici('cfg-scope-field');
        if (field) field.style.display = intVal('cfg-timelimit', 0, content) > 0 ? '' : 'none';
    };

    // UN JEU DE RÉCOMPENSE N'A NI SEUIL NI POIDS : il ne se valide pas et ne
    // se note pas. Laisser ces deux champs visibles laisserait croire le
    // contraire.
    //
    // MAIS IL A UNE DURÉE. On cachait tout le bloc « Déroulement », donc le
    // nombre de questions ET le chronomètre avec — un Tetris de récompense
    // partait alors sur la valeur par défaut, sans que le professeur puisse
    // dire « cinq minutes » ni « dix questions ». Rémy : « pour les jeux bonus
    // il faut pouvoir choisir un nombre de questions et/ou une durée ». Ce
    // sont justement les deux seuls réglages qui comptent pour une récompense.
    const toggleBonus = () => {
        const bonusEl = ici('cfg-bonus');
        const bonus = !!(bonusEl && bonusEl.checked);
        const cacher = (id, off) => {
            const el = ici(id);
            if (el) el.style.display = off ? 'none' : '';
        };
        // LA RÉCOMPENSE GARDE SON NOMBRE DE QUESTIONS, ELLE PERD SON SEUIL.
        // On cachait tout le champ, donc les deux poignées : un Tetris de
        // récompense repartait sur la valeur par défaut, et Rémy avait
        // justement demandé « pour les jeux bonus il faut pouvoir choisir un
        // nombre de questions et/ou une durée ». Seule la poignée du seuil s'en
        // va, comme en évaluation — un jeu ne se valide pas non plus.
        const duo = content.querySelector('[data-duo-boite]');
        if (duo) {
            duo.classList.toggle('cfg-etape--sans-seuil', bonus || evaluation);
            majDuo(duo);
        }
        cacher('cfg-champ-poids', bonus);
        // UNE RÉCOMPENSE EST DÉJÀ NON OBLIGATOIRE : proposer la case en plus
        // laisserait croire qu'on peut avoir un cadeau qui barre la route.
        const fac = ici('cfg-facultatif');
        if (fac) {
            fac.closest('.cfg-case').style.display = bonus ? 'none' : '';
        }
        const note = ici('cfg-note-bonus');
        if (note) note.style.display = bonus ? '' : 'none';
        const titre = ici('cfg-titre-deroulement');
        if (titre) titre.textContent = bonus ? 'Quand la récompense s\'arrête' : 'Déroulement de l\'étape';
    };

    // LA LISTE DE MARCHES SE BRANCHE ICI AUSSI. C'est le seul endroit qui la
    // laissait morte : les cases s'affichaient, la boîte de la barre restait
    // vide, et l'étape s'enregistrait sans son partage.
    brancherMarches(content, schema, current, exo.id || step.exerciseId);

    const commit = () => {
        // On n'enregistre que ce qui S'ÉCARTE de l'exercice : voir
        // `reglagesQuiChangent`. Écrire tout le schéma rendait le code à dicter
        // illisible au premier clic sur le nombre de questions.
        const overrides = reglagesQuiChangent(readParams(content, schema), exo, schema);
        // LA CALCULATRICE N'EST PAS UN PARAMÈTRE DU GÉNÉRATEUR : elle ne passe
        // donc pas par `readParams`, et on l'ajoute à la main. Comme les
        // autres, on ne l'écrit QUE si elle s'écarte de l'exercice : sinon le
        // code à dicter s'allongerait d'un réglage qui ne change rien.
        const calcEl = ici('cfg-calculatrice');
        if (calcEl) {
            const veut = !!calcEl.checked;
            if (veut !== !!exo.calculatrice) overrides.calculatrice = veut;
            else delete overrides.calculatrice;
        }
        const nbItems = intVal('cfg-nbitems', 10, content);
        describeThreshold();
        toggleScope();
        toggleBonus();
        const scope = ici('cfg-timescope');
        const bonusEl = ici('cfg-bonus');
        const bonus = !!(bonusEl && bonusEl.checked);
        // UNE ÉPREUVE GARDE SA FORME ET SON SUJET : la graine n'est pas un
        // réglage du panneau, `reglagesQuiChangent` la laisserait tomber, et
        // le sujet imprimé ne serait plus celui de l'écran. Voir `formeImposee`.
        if (exo.epreuve && step.overrides && step.overrides.graine) overrides.graine = step.overrides.graine;
        onSave(formeImposee({
            ...step,
            overrides,
            // Ni l'évaluation ni la récompense n'exigent de bonnes réponses :
            // `threshold` y vaut `null`, c'est-à-dire aucune exigence.
            ...seuilPourMode({
                questions: nbItems, exigees: intVal('cfg-threshold', nbItems, content),
                evaluation: evaluation || bonus,
                // L'INTERRUPTEUR DÉCIDE, PAS LA VALEUR DU RAIL. Décoché, il
                // écrit `threshold: null` — l'absence d'exigence — même si le
                // rail garde un nombre sous la main pour le jour où on le
                // recoche. Relire le rail aurait ressuscité un quota que le
                // professeur venait justement d'éteindre.
                quota: quotaCoche(content.querySelector('[data-duo-boite]')),
                max: MAX_ETAPE
            }),
            timeLimit: intVal('cfg-timelimit', 0, content) || null,
            timerScope: scope ? scope.value : 'etape',
            weight: intVal('cfg-weight', 1, content),
            bonus,
            // Un jeu de récompense ne barre jamais la route : la case cachée ne
            // doit pas pouvoir le rendre obligatoire par inadvertance.
            facultatif: bonus || !!(ici('cfg-facultatif')
                && ici('cfg-facultatif').checked)
        }));
    };

    // UN RÉGLAGE QUI N'A PAS SON MOT SE CACHE — `visibleSi`, que la fenêtre des
    // fiches respectait déjà (`aSonMot`, core/reglagesFiche.js) et que ce
    // panneau-ci ignorait. VU DANS L'ATELIER : les quatre listes de thèmes de
    // l'épreuve d'automatismes, une par niveau, s'empilaient sous « Niveau :
    // 6ème ». On relit les réglages à chaque changement, et l'on cache le
    // champ ENTIER de ceux qui n'ont plus de sens. Caché, il reste relu : à sa
    // valeur d'usine, `reglagesQuiChangent` ne l'écrit pas.
    const appliquerVisibleSi = () => {
        const r = { ...current, ...readParams(content, schema) };
        schema.forEach(p => {
            if (typeof p.visibleSi !== 'function') return;
            const el = content.querySelector(`[data-param="${p.id}"]`);
            const champ = el && el.closest('.cfg-field');
            if (champ) champ.style.display = p.visibleSi(r) ? '' : 'none';
        });
    };
    appliquerVisibleSi();
    describeThreshold();
    toggleScope();
    toggleBonus();
    rafraichirApercu(content);
    wireTips(content);
    content.addEventListener('change', appliquerVisibleSi);
    content.addEventListener('change', commit);
    content.addEventListener('keyup', e => {
        if (e.target.tagName === 'INPUT' && e.target.type === 'number') commit();
    });
    // ET À CHAQUE MODIFICATION D'UN NOMBRE, QUELLE QU'EN SOIT LA SOURCE.
    // Rémy : « je change le nombre de questions et dans le parcours ça revient
    // à 15 alors que j'avais mis 9 ». Le panneau n'enregistrait que sur
    // `change` et `keyup` : une valeur changée sans touche relâchée ni perte du
    // focus — un correcteur, une dictée, les flèches natives d'un navigateur —
    // se voyait à l'écran (« 7 bonnes réponses exigées sur 9 ») sans être
    // enregistrée, et l'on ferme la fenêtre puisqu'il n'y a pas de « Valider ».
    // Je n'ai pas reproduit son cas chez moi (douze gestes essayés, tous
    // enregistrés) ; ceci ferme la seule porte que j'ai trouvée ouverte.
    content.addEventListener('input', e => {
        if (e.target.tagName === 'INPUT' && e.target.type === 'number') commit();
    });
}

// --- Réglages avant partie (élève) ------------------------------------------

/**
 * LA FENÊTRE DE RÉGLAGES D'AVANT-PARTIE — pour l'élève comme pour le
 * professeur. Elle s'appelait `showStudentConfigModal` et n'était offerte
 * qu'aux élèves ; le professeur, lui, tombait sur le panneau du constructeur
 * de parcours, qui n'est pas dans la page quand on vient du catalogue. Rien
 * là-dedans n'est propre à l'élève : ce sont les réglages de l'exercice, le
 * nombre de questions, et de quoi partir sur papier.
 *
 * L'identifiant DOM `student-config-modal` reste tel quel : il est cité une
 * cinquantaine de fois dans les feuilles de style, dont tout le volet
 * téléphone, et le renommer ferait courir un risque de mise en page pour un
 * gain de vocabulaire.
 */
export function ouvrirReglagesAvantPartie(exo, onStart, opts = {}) {
    const modal = document.getElementById('student-config-modal');
    const content = document.getElementById('student-config-content');
    if (!modal || !content) return onStart({ ...(exo.params || {}) });

    // LES OUTILS DE PRÉPARATION NE SONT PAS POUR L'ÉLÈVE.
    //
    // Rémy : « est-ce que tu penses, sans que je te cause quoi que ce soit, que
    // les réglages ne sont pas trop compliqués ? » Mesuré sur les 158 panneaux :
    // médiane de quatre commandes, mais onze dépassent vingt — les onze
    // exercices à progression —, et le pire en montrait trente et une. Surtout,
    // l'élève voyait EXACTEMENT le même panneau que le professeur : le seul
    // écart, dans le code, était le titre des sections.
    //
    // Un élève de sixième recevait donc douze cases à cocher et une frise à
    // poignées avant de commencer. « Comment répartir 32 questions sur 6
    // marches » est une question de préparation ; lui a besoin de deux choses,
    // combien de questions et comment il répond.
    //
    // ON FILTRE UNE SEULE FOIS, ET LE MÊME SCHÉMA SERT À DESSINER ET À RELIRE.
    // Dessiner sans un réglage puis le relire quand même le remettrait à zéro :
    // `readParams` ne trouverait pas ses cases et rendrait une liste VIDE, qui
    // écraserait ce que le professeur a préparé. C'est le piège de ce genre de
    // filtre, et il est silencieux.
    //
    // ET « AUTEUR » EST UN MODE PROFESSEUR, MÊME HORS MODE PROFESSEUR.
    // Rémy, sur la barre de débogage : « il faut vraiment pouvoir avoir les
    // réglages du prof, là il en manque au niveau des étapes par exemple ».
    // Le filtre ne regardait que `state.isTeacherMode` : la barre d'auteur
    // demandait pourtant explicitement le rôle « auteur », et recevait quand
    // même le panneau de l'élève — sans la liste des marches, qui est
    // justement ce qu'on vient y régler. Le rôle demandé compte autant que le
    // mode global ; la barre de débogage n'existe que pour celui qui prépare.
    // ── LE MÊME FILTRE QUE L'AUTRE PANNEAU, ET IL MANQUAIT ICI ────────────
    //
    // RÉMY : « pour les fractions sur la droite, l'option clavier ne fonctionne
    // jamais, est ce le cas pour beaucoup d'exercices. »
    //
    // OUI, ET LE RECENSEMENT LE DIT (`tools/clavierDuCatalogue.mjs`) : sur les
    // 166 exercices à générateur, 71 ne peuvent JAMAIS aller au pavé — leur
    // réponse est « 1/3 », « pair », « [AB) », une grille. Le panneau des
    // étapes le savait et retirait le réglage ; CELUI-CI ne le savait pas, et
    // offrait « Autoriser le clavier » et « Directement au clavier » sur les
    // soixante et onze.
    //
    // UNE RÈGLE ÉCRITE DEUX FOIS EST UNE RÈGLE QU'ON OUBLIE À UN ENDROIT :
    // c'est exactement ce qui s'est passé. Elle vit donc maintenant dans
    // `selonLesFormes`, que les DEUX panneaux appellent.
    const complet = selonLesFormes(paramSchemaOf(exo), exo);
    // ET « ÉLÈVE » EST UN RÔLE QU'ON PEUT DEMANDER, MÊME EN MODE PROFESSEUR.
    //
    // Rémy : « je n'ai pas accès à l'explication avant l'écran ce que l'élève a
    // avant l'exercice ». Le volet « Avant l'exercice » de l'Atelier ouvre ce
    // panneau depuis une session de PROFESSEUR : sans ce rôle explicite, il
    // aurait montré les commandes de préparation — jusqu'à trente et une sur
    // un exercice à progression — là où l'élève en voit deux. Ce n'est pas le
    // même écran, et c'est l'écran de l'élève qu'il demandait.
    const prepare = opts.role === 'eleve'
        ? false
        : (state.isTeacherMode || opts.role === 'auteur');
    const schema = prepare ? complet : complet.filter(p => !p.prof);
    const current = { ...(exo.params || {}) };

    // Travailler sur papier : proposé quand l'exercice s'y prête, c'est-à-dire
    // dans deux cas — une GRILLE déclarée imprimable au catalogue, ou un
    // générateur dont les énoncés se suffisent en texte (`ecrit`). Le bouton
    // ouvre une modale d'aperçu ; les réglages choisis ICI (tables, opérations,
    // difficulté) sont ceux de la fiche, il n'y a pas deux endroits à régler.
    const gen = generateurDeFiche(exo);
    const surPapier = exo.printable ? 'grille' : (gen && gen.ecrit ? 'ecrit' : null);
    const impression = surPapier ? `
        <button type="button" class="cfg-print-btn cfg-print-btn--seul" id="btn-print-sheet">
            ${surPapier === 'ecrit' ? '📝 Fiche d\'exercices à imprimer…' : '📄 Travailler sur papier…'}
        </button>` : '';

    // SIMPLE DEVANT, AFFINABLE DERRIÈRE.
    //
    // Un panneau qui montre tout à tout le monde impose à chaque professeur le
    // niveau de détail du plus exigeant. On met donc devant ce qui se décide
    // en cinq secondes avant de distribuer les tablettes, et on replie le
    // reste sous « Affiner… ».
    //
    // MAIS UN REPLI NE CACHE JAMAIS CE QUI A ÉTÉ MODIFIÉ. Un réglage qui
    // s'écarte de son défaut et qu'on ne voit plus, c'est un exercice qui se
    // comporte bizarrement sans qu'on sache pourquoi — la même famille de
    // panne que les réglages sans effet corrigés cette semaine. Le repli
    // s'ouvre donc DÉJÀ OUVERT dès qu'il contient une valeur modifiée, et le
    // compte est écrit sur sa poignée.
    // COMBIEN DE QUESTIONS POUR VOIR TOUT L'EXERCICE.
    //
    // Dix, quoi qu'il arrive, tronquait toutes les progressions : « Additionner
    // des Relatifs » annonce douze marches à deux questions et n'en montrait
    // que cinq. Le générateur dit maintenant ce qu'il lui faut ; on le propose,
    // et l'infobulle explique pourquoi le nombre n'est pas celui qu'on croit.
    const generateurEcran = exo.generatorId ? getGenerator(exo.generatorId) : null;
    const conseil = questionsConseillees(generateurEcran, current, { activite: exo.activityId });
    const nbConseille = current.nbQuestions || conseil;
    // Le « pourquoi ce nombre » dépend de la NATURE de l'exercice : on ne
    // justifie pas vingt additions comme on justifie vingt-quatre marches.
    const aideDuree = generateurEcran && generateurEcran.duree === 'reflexe'
        ? 'Ici on cherche un réflexe, et un réflexe se construit par la répétition : '
            + 'la réponse doit finir par venir sans calculer. Dix questions n\'y suffisent pas.'
        : (conseil > 10
            ? `Cet exercice avance par marches : il en faut ${conseil} pour les parcourir toutes. `
                + 'En mettre moins n\'est pas un problème — on verra les premières.'
            : 'Autant de questions que l\'exercice en pose.');

    const valeurDe = (p) => valeurDeChamp(p, current);

    // LE NOMBRE DE QUESTIONS AVANT L'AIDE, ET CE N'EST PAS UN DÉTAIL. L'aperçu
    // découpe CE nombre de questions en tranches (« 3 à deux propositions, 5 à
    // quatre, 2 au clavier ») : le réglage qu'il découpe doit se lire au-dessus
    // de lui, sinon le ruban parle d'un total qu'on n'a pas encore vu.
    //
    // Et la frise des MARCHES découpe ce même nombre : elle passe donc sous
    // lui elle aussi, comme dans le panneau du constructeur.
    const decoupeLeTotal = (p) => p && p.type === 'marches';
    const libre = schema.filter(p => !p.groupe && !decoupeLeTotal(p));
    const apresLongueur = schema.filter(p => !p.groupe && decoupeLeTotal(p));
    const groupes = schema.filter(p => p.groupe);

    // MODE APPRENTISSAGE : PROPOSÉ AVANT LES RÉGLAGES, et pas caché en bas.
    // Un élève qui découvre l'exercice n'a rien à régler, il a besoin qu'on lui
    // explique — et il ne cherchera pas un bouton sous un formulaire.
    const onApprendre = opts.onApprendre || null;
    const apprendre = onApprendre && exo.apprentissage ? `
        <button type="button" class="cfg-apprendre" id="btn-cfg-apprendre">
            <span class="cfg-apprendre-icone" aria-hidden="true">🎓</span>
            <span class="cfg-apprendre-corps">
                <span class="cfg-apprendre-titre">Apprendre à jouer</span>
                <span class="cfg-apprendre-note">Les règles expliquées, puis des grilles de plus en plus difficiles.</span>
            </span>
        </button>` : '';

    content.innerHTML = `
        ${apprendre}
        ${champsSchema(libre, valeurDe)}
        ${glissiereNombre({
        // « Nombre de questions : 4 » au Mot secret, qui se compte en cadenas,
        // trois par page (vu sur la capture de Rémy) : on nomme l'unité.
        id: 'cfg-nbitems', label: `Nombre ${/^[aeiouéèêh]/i.test(uniteDe(exo.activityId, 2)) ? 'd\'' : 'de '}${uniteDe(exo.activityId, 2)}`, aide: aideDuree,
        // LE PLANCHER SUIT L'UNITÉ COMPTÉE. Trois est le minimum d'un exercice à
        // QUESTIONS — au-dessous, l'escalier de l'aide n'a pas le temps de
        // monter. Mais une activité qui compte des ORGANIGRAMMES, des grilles
        // ou des parties n'a pas cette contrainte, et le noyau le dit déjà
        // (`questionsConseillees` plancher à 1 dans ce cas). Le champ, lui,
        // gardait trois : Rémy demandait UN organigramme, le catalogue en
        // écrivait un, et l'écran en lançait trois — le champ remontait la
        // valeur à son minimum sans que rien ne le dise.
        min: Math.max(1, Math.min(MIN_QUESTIONS, nbConseille)),
        max: MAX_QUESTIONS, value: nbConseille
    })}
        ${champsSchema(apresLongueur, valeurDe)}
        ${champsSchema(groupes, valeurDe, { titres: TITRES_ELEVE })}
        ${impression}`;

    content.classList.toggle('cfg-apercu-hote', aApercuAide(schema));
    // DE QUEL EXERCICE ON PARLE. Rémy : « il faut le vrai aperçu ». Le ruban
    // dessinait des rectangles gris — il ne savait rien de l'exercice, donc il
    // ne pouvait rien montrer d'autre. On le lui dit ici, et il va chercher une
    // VRAIE question au générateur.
    content.dataset.exo = exo && exo.id ? exo.id : '';
    // C'EST L'ÉLÈVE QUI OUVRE CETTE FENÊTRE : la bande lui montre ce qui
    // l'attend, elle ne lui donne pas la main dessus.
    //
    // SAUF QUAND C'EST L'AUTEUR. La même fenêtre sert au bouton « réglages »
    // de la palette d'auteur, qui existe pour une raison précise — Rémy :
    // « changer les paramètres en temps réel (2 réponses, saisir la réponse) ».
    // Ces deux réglages-là sont justement ceux qu'on retire à l'élève : lui
    // rendre la fenêtre en mode élève, c'est lui cacher ce pour quoi il l'a
    // ouverte.
    const auteur = opts.role === 'auteur';
    content.dataset.role = auteur ? 'auteur' : 'eleve';
    // ET LA FENÊTRE DIT À QUI ELLE PARLE. « Personnalise ton jeu avant de
    // commencer » devant un professeur qui remet au point le sixième exercice
    // d'une passe de test n'est pas seulement faux : au bout de six fois, on ne
    // sait plus lequel on règle. Le titre porte donc le nom de l'exercice.
    const titre = document.getElementById('student-config-title');
    const sous = document.getElementById('student-config-sub');
    if (titre) titre.textContent = auteur ? (exo.title || 'Réglages') : 'Réglages de la partie';
    if (sous) {
        sous.textContent = auteur
            ? 'Les réglages sont appliqués et l\'exercice repart aussitôt.'
            : 'Personnalise ton jeu avant de commencer !';
    }
    const partir = document.getElementById('btn-student-config-start');
    if (partir) partir.textContent = auteur ? 'Relancer' : 'Jouer !';
    rafraichirApercu(content);

    const btnApprendre = document.getElementById('btn-cfg-apprendre');
    if (btnApprendre) {
        btnApprendre.onclick = () => { modal.style.display = 'none'; onApprendre(); };
    }
    wireTips(content);
    // LE PANNEAU PASSE AU-DESSUS DE LA FICHE QUAND ELLE EST À L'ÉCRAN.
    // Voir `.modal-overlay--sur-fiche` : l'aperçu papier qui accompagne une
    // passe est à 999999, ce panneau à 100000 — il s'ouvrait derrière, et
    // « les paramètres ne fonctionnaient pas » parce qu'on ne les voyait pas.
    modal.classList.toggle('modal-overlay--sur-fiche',
        ['print-sheet-modal', 'print-questions-modal'].some(id => {
            const f = document.getElementById(id);
            return f && getComputedStyle(f).display !== 'none';
        }));
    modal.style.display = 'flex';
    // Après l'affichage : une boîte encore masquée mesure zéro.
    requestAnimationFrame(() => marquerFondu(content));

    const btnPrint = document.getElementById('btn-print-sheet');
    if (btnPrint) {
        btnPrint.onclick = () => {
            // Les réglages COURANTS de la fenêtre, pas ceux du catalogue : ce
            // que le parent vient de choisir est ce qu'il veut sur la feuille.
            const params = { ...current, ...readParams(content, schema) };
            import('../ui/printSheet.js').then(m => m.ouvrirFicheModal(exo, params));
        };
    }

    // LE NOMBRE DE QUESTIONS NE FAIT PLUS QUE CELA.
    //
    // Rémy : « avoir un nombre de questions que ça change le nombre de
    // questions ». Il bougeait tout seul quand un réglage changeait le conseil ;
    // il ne bouge plus. Le conseil sert une fois, à l'ouverture, et c'est tout.
    //
    // MAIS LA BARRE, ELLE, SUIT CHAQUE GESTE : cocher une marche, tirer la
    // glissière, tirer une borne. C'est elle qui dit ce que le réglage produit,
    // et un aperçu en retard d'un geste ne vaut rien.
    brancherMarches(content, schema, current, exo.id || '');

    // ON POUSSE LE TIROIR POUR LE REFERMER — Rémy : « Les tiroirs ne se
    // glissent pas en bas, il faut appuyer sur Annuler. » Trois gestes le
    // ferment maintenant : la poignée qu'on tire, le voile qu'on touche, et le
    // bouton qui était déjà là. Le module ne décide de rien : il demande la
    // fermeture, et c'est la même ligne que le bouton exécute.
    const fermerReglages = () => { modal.style.display = 'none'; };
    import('../ui/tiroir.js').then(({ rendreTirable }) => {
        // Sur un grand écran la fenêtre est CENTRÉE : il n'y a pas de tiroir à
        // pousser, et la poignée y est masquée. Le voile, lui, ferme partout —
        // c'est ce que fait déjà toute autre fenêtre de l'application
        // (voir `showModal` dans ui/modal.js), et fermer ici vaut « Annuler » :
        // les réglages ne s'appliquent qu'au bouton « Jouer ».
        rendreTirable(modal.querySelector('.modal-panel-sm-left'), fermerReglages,
            { fond: modal, actif: () => window.matchMedia('(max-width: 700px)').matches });
    });
    document.getElementById('btn-student-config-cancel').onclick = fermerReglages;
    document.getElementById('btn-student-config-start').onclick = () => {
        modal.style.display = 'none';
        onStart({
            ...current,
            ...readParams(content, schema),
            nbQuestions: intVal('cfg-nbitems', 10, content)
        });
    };
}

// --- Politique du parcours (mode et barème) ---------------------------------

/**
 * Éditeur de politique : c'est ici que le professeur bascule un parcours
 * d'entraînement en évaluation notée. Les deux réglages qui changent tout —
 * nombre d'essais et disponibilité des aides — sont pilotés par le mode, mais
 * restent ajustables.
 */
export function renderPolicyEditor(path, onChange, containerId = 'builder-policy-content') {
    const root = document.getElementById(containerId);
    if (!root) return;

    const p = resolvePolicy(path.policy);
    const isEval = p.mode === MODES.EVALUATION;
    const isLearn = p.mode === MODES.APPRENTISSAGE;
    const g = p.grading || {};

    root.innerHTML = `
        <div class="cfg-modes cfg-modes--3">
            <button type="button" class="cfg-mode ${isLearn ? 'cfg-mode--active' : ''}" data-mode="${MODES.APPRENTISSAGE}">
                <span class="cfg-mode-icon" aria-hidden="true">🌱</span>
                <span class="cfg-mode-title">Apprentissage</span>
                <span class="cfg-mode-desc">Leçon et robot avant de jouer, essais illimités, aides gratuites, bouton « Montre-moi ». Pour découvrir.</span>
            </button>
            <button type="button" class="cfg-mode ${!isEval && !isLearn ? 'cfg-mode--active' : ''}" data-mode="${MODES.ENTRAINEMENT}">
                <span class="cfg-mode-icon" aria-hidden="true">🎯</span>
                <span class="cfg-mode-title">Entraînement</span>
                <span class="cfg-mode-desc">Plusieurs essais, aides, correction immédiate. Sans note.</span>
            </button>
            <button type="button" class="cfg-mode ${isEval ? 'cfg-mode--active' : ''}" data-mode="${MODES.EVALUATION}">
                <span class="cfg-mode-icon" aria-hidden="true">📝</span>
                <span class="cfg-mode-title">Évaluation</span>
                <span class="cfg-mode-desc">Un seul essai, pas d'aide, note et bilan par compétence.</span>
            </button>
        </div>

        <div class="cfg-field">
            <label class="cfg-label" for="cfg-attempts">Essais autorisés par question</label>
            <input type="number" id="cfg-attempts" class="cfg-input" min="1" max="5" value="${p.maxAttemptsPerItem}">
        </div>
        <label class="cfg-check">
            <input type="checkbox" id="cfg-hints" ${p.hints ? 'checked' : ''}>
            Autoriser les indices
        </label>
        <label class="cfg-check">
            <input type="checkbox" id="cfg-adaptive" ${p.adaptive ? 'checked' : ''}>
            Cibler les notions fragiles de l'élève
        </label>
        <!-- L'ORDRE EST-IL IMPOSÉ ? Par défaut oui : le professeur a composé
             sa séance dans l'ordre où il veut qu'elle se fasse, et c'est cet
             ordre qui donne leur sens aux jeux de récompense — « quatre
             exercices PUIS un jeu » n'a plus de règle si l'on peut commencer
             par la fin. Un plan de travail, lui, se choisit. -->
        <label class="cfg-check">
            <input type="checkbox" id="cfg-ordre-libre" ${p.ordreLibre ? 'checked' : ''}>
            Laisser l'élève choisir l'ordre des étapes
        </label>
        <!-- COMMENT LA SÉANCE SE PRÉSENTE. Rémy : « il faudrait pouvoir
             peut-être choisir la présentation », puis « par séance, et par
             défaut celle façon duolingo ».

             Les trois habillages existaient, mais le choix vivait dans le
             navigateur de l'élève : le professeur ne le voyait pas et ne
             pouvait pas le fixer. Il est ici, sous l'ordre des étapes, parce
             que les deux répondent à la même question — comment on traverse
             la séance. -->
        <div class="cfg-field cfg-field--wide">
            <label class="cfg-label" for="cfg-presentation">Présentation</label>
            <select id="cfg-presentation" class="cfg-input">
                ${HABILLAGES.map(h => `<option value="${h.id}"${
        p.presentation === h.id ? ' selected' : ''}>${h.icon} ${h.label} — ${h.dit}</option>`).join('')}
                <option value="libre" ${p.presentation === 'libre' ? 'selected' : ''}>Laisser l'élève choisir</option>
            </select>
            <!-- L'APERÇU — Rémy : « on pourrait avoir l'apercu, ce serait cool ».
                 Il est dessiné par le VRAI rendu ; voir majApercu, plus bas.
                 (Pas d'accent grave dans ce commentaire : il fermerait le
                 gabarit qui l'entoure, et l'erreur désignerait une autre
                 ligne — le piège le plus cher du dépôt.) -->
            <div class="cfg-apercu" id="cfg-presentation-apercu" aria-live="polite"></div>
            <p class="cfg-help">Tant que vous en imposez une, les boutons d'habillage disparaissent de son écran : un bouton qui ne change rien est pire qu'un bouton absent.</p>
        </div>
        <!-- LE DÉCOR, un axe À PART de la présentation. Rémy : « mets aussi
             des thèmes (Noel, Halloween, Paques, Robot) ».

             Rangés dans la liste du dessus, ces quatre auraient remplacé la
             mise en page : l'eleve qui a besoin du damier pour un parcours de
             quatorze etapes aurait perdu Noel, et qui veut Noel aurait perdu
             le damier. Les deux reglages ne repondent pas a la meme question.

             « LAISSER L'ELEVE CHOISIR » N'EST PLUS LE DEFAUT D'UNE SEANCE
             NEUVE. Remy, remarque 121 : « par defaut, on ne laisse pas choisir
             le decor ». Une seance creee dans Preparer impose le decor DU
             MOMENT (voir politiqueDUneSeanceNeuve, core/policy.js) ; celles
             qui existaient gardent leur reglage, sans quoi leur empreinte
             changerait. (Sans accent grave dans ce commentaire : il fermerait
             le gabarit qui l'entoure.) -->
        <div class="cfg-field cfg-field--wide">
            <label class="cfg-label" for="cfg-decor">Décor</label>
            <select id="cfg-decor" class="cfg-input">
                <option value="moment" ${p.decor === 'moment' ? 'selected' : ''}>Le décor du moment — l'élève ne choisit pas</option>
                <option value="libre" ${p.decor === 'libre' || !p.decor ? 'selected' : ''}>Laisser l'élève choisir</option>
                ${optionDecor(p, DECORS.find(d => d.id === 'aucun'))}
                ${['fete', 'monde'].map(f => `<optgroup label="${
        f === 'fete' ? 'Les fêtes' : 'Les mondes'}">${
        DECORS.filter(d => d.famille === f).map(d => optionDecor(p, d)).join('')}</optgroup>`).join('')}
            </select>
            <p class="cfg-help">Le décor ne touche pas aux pictogrammes des étapes : ils disent la notion travaillée. Imposez « Sans décor » pour une interrogation.</p>
        </div>
        <!-- LE ROBOT. Remy, remarque 121 : « permets ou non d'activer le
             robot. Par defaut (sauf pour le mode apprentissage, il est
             desactive) ». Il commande les trois endroits ou l'eleve peut le
             lancer : l'ecran de lecon, l'aide d'un jeu, et « Recommencer avec
             le robot » apres un exercice rate. -->
        <label class="cfg-check">
            <input type="checkbox" id="cfg-robot" ${p.robot === false ? '' : 'checked'}>
            Permettre à l'élève de regarder le robot faire l'exercice
        </label>
        <!-- LES SORTIES DE PAGE. Remy, remarque 225 : « tu le mets en option ».
             Eteint par defaut ; l'eleve est prevenu au depart de la seance. -->
        <label class="cfg-check">
            <input type="checkbox" id="cfg-sorties" ${p.surveillerOnglet ? 'checked' : ''}>
            Me prévenir quand l'élève change d'onglet ou quitte la page
        </label>
        <p class="cfg-help">L'élève en est averti dès le départ. Le direct dit combien de fois et combien de temps — un indice, pas une preuve : une notification ou une tablette en veille comptent aussi.</p>

        <div class="cfg-group ${isEval ? '' : 'cfg-group--muted'}">
            <div class="cfg-group-title">Barème</div>
            <label class="cfg-check">
                <input type="checkbox" id="cfg-graded" ${p.grading ? 'checked' : ''}>
                Attribuer une note
            </label>
            <div class="cfg-field">
                <label class="cfg-label" for="cfg-scale">Note sur</label>
                <input type="number" id="cfg-scale" class="cfg-input" min="5" max="100" value="${g.scale || 20}">
            </div>
            <!-- Pleine largeur : les trois règles portent des noms longs, et
                 une liste déroulante large mangeait la colonne du libellé —
                 « Règle de calcul » et son explication s'imprimaient alors un
                 mot par ligne. -->
            <div class="cfg-field cfg-field--wide">
                <label class="cfg-label" for="cfg-rule">Règle de calcul</label>
                <select id="cfg-rule" class="cfg-input">
                    <option value="firstTry" ${g.rule === 'firstTry' ? 'selected' : ''}>Réussite du premier coup</option>
                    <option value="ratio" ${g.rule === 'ratio' ? 'selected' : ''}>Question résolue (essais illimités)</option>
                    <option value="ponderee" ${g.rule === 'ponderee' ? 'selected' : ''}>Pondérée (pénalité par essai et par aide)</option>
                </select>
                <p class="cfg-help">La note est recalculée à partir des réponses enregistrées : modifier le barème met à jour les bilans passés.</p>
            </div>
            <!-- À QUI LA NOTE EST-ELLE MONTRÉE ? Rémy : « à la fin on a une
                 option pour donner la note ou non ». Trois cas, et le second
                 n'est pas un demi-mesure : noter sans afficher permet de rendre
                 les copies en classe d'abord, ou de mesurer sans décourager —
                 le bilan de classe, lui, garde la note. -->
            <div class="cfg-field cfg-field--wide">
                <label class="cfg-label" for="cfg-note-vue">À la fin, la note est</label>
                <select id="cfg-note-vue" class="cfg-input">
                    <option value="affichee" ${(g.note || 'affichee') === 'affichee' ? 'selected' : ''}>Affichée à l'élève</option>
                    <option value="enregistree" ${g.note === 'enregistree' ? 'selected' : ''}>Enregistrée, mais pas montrée à l'élève</option>
                    <option value="aucune" ${g.note === 'aucune' ? 'selected' : ''}>Pas de note — bilan par compétence seulement</option>
                </select>
            </div>
            <label class="cfg-check">
                <input type="checkbox" id="cfg-show-calc" ${g.showCalculation !== false ? 'checked' : ''}>
                Montrer à l'élève le détail du calcul de sa note
            </label>
        </div>

        <!-- CE QUE L'INTERROGATION FAIT APRÈS CHAQUE RÉPONSE. Le choix décide
             de ce qu'elle mesure : se taire mesure ce que l'élève savait en
             entrant ; expliquer enseigne à chaque question, et la note devient
             celle d'un devoir formatif. Les deux sont légitimes — mais ce ne
             sont pas les mêmes devoirs, et cela se règle. -->
        <div class="cfg-group ${isEval ? '' : 'cfg-group--muted'}">
            <div class="cfg-group-title">Après chaque réponse</div>
            <div class="cfg-field cfg-field--wide">
                <label class="cfg-label" for="cfg-correction">L'ordinateur</label>
                <select id="cfg-correction" class="cfg-input">
                    <option value="aucune" ${p.correction === 'aucune' ? 'selected' : ''}>Passe à la question suivante, sans rien dire</option>
                    <option value="reponse" ${(p.correction || 'reponse') === 'reponse' ? 'selected' : ''}>Montre la bonne réponse</option>
                    <option value="robot" ${p.correction === 'robot' ? 'selected' : ''}>Montre la réponse ET le robot explique</option>
                </select>
                <p class="cfg-help">Se taire mesure ce que l'élève savait en entrant. Expliquer lui apprend
                    quelque chose à chaque question — c'est un devoir formatif, et la note change de sens.</p>
            </div>
        </div>

        <div class="cfg-group">
            <div class="cfg-group-title">🎁 Jeux de récompense</div>
            <div class="cfg-field">
                <label class="cfg-label" for="cfg-bonus-seuil">Réussite exigée
                    ${infoBtn('Le pourcentage de bonnes réponses qu\'il faut atteindre sur les '
                        + 'exercices placés avant un jeu pour que ce jeu s\'ouvre. '
                        + 'Quand tout le parcours est réussi à ce niveau, TOUS les jeux s\'ouvrent.', null)}</label>
                <input type="number" id="cfg-bonus-seuil" class="cfg-input cfg-input--num"
                       min="0" max="100" step="5" value="${Math.round(seuilDe(path) * 100)}">
                <span class="cfg-unite">%</span>
            </div>
            <p class="cfg-help">Une étape se déclare « jeu de récompense » dans ses propres
            réglages. Sans jeu dans le parcours, ce réglage ne sert à rien.</p>
        </div>`;

    const baseFor = (mode) => mode === MODES.EVALUATION ? evaluationPolicy()
        : mode === MODES.APPRENTISSAGE ? apprentissagePolicy()
            : defaultPolicy();

    const commit = () => {
        const graded = document.getElementById('cfg-graded').checked;
        const mode = root.querySelector('.cfg-mode--active').dataset.mode;
        const base = baseFor(mode);
        onChange({
            ...base,
            mode,
            maxAttemptsPerItem: intVal('cfg-attempts', base.maxAttemptsPerItem),
            hints: document.getElementById('cfg-hints').checked,
            adaptive: document.getElementById('cfg-adaptive').checked,
            ordreLibre: document.getElementById('cfg-ordre-libre').checked,
            presentation: (document.getElementById('cfg-presentation') || {}).value || base.presentation,
            decor: (document.getElementById('cfg-decor') || {}).value || base.decor,
            robot: !!(document.getElementById('cfg-robot') || {}).checked,
            surveillerOnglet: !!(document.getElementById('cfg-sorties') || {}).checked,
            // Ce que l'ordinateur fait après chaque réponse. `resolvePolicy`
            // en déduira `showCorrection` : c'est le mot qui commande.
            correction: (document.getElementById('cfg-correction') || {}).value || base.correction,
            grading: graded ? {
                scale: intVal('cfg-scale', 20),
                rule: document.getElementById('cfg-rule').value,
                penalties: { hint: 0.25, retry: 0.5 },
                arrondi: 0.5,
                showCalculation: document.getElementById('cfg-show-calc').checked,
                note: (document.getElementById('cfg-note-vue') || {}).value || 'affichee'
            } : null,
            // Le seuil des récompenses est une règle de la séance : il vit
            // avec les autres, et survit donc au changement de mode.
            bonusSeuil: Math.max(0, Math.min(100, intVal('cfg-bonus-seuil', 75))) / 100
        });
    };

    wireTips(root);
    root.querySelectorAll('[data-mode]').forEach(btn => {
        btn.onclick = () => {
            // Changer de mode réapplique les défauts du mode : c'est le sens
            // même du réglage, on ne conserve pas les réglages contradictoires.
            // Le seuil des récompenses, lui, n'a rien de contradictoire avec
            // un mode : il survit.
            // On relit le CHAMP, pas le parcours reçu au montage : sinon un
            // changement de mode rendrait au professeur le seuil qu'il avait
            // avant de le régler.
            const base = {
                ...baseFor(btn.dataset.mode),
                bonusSeuil: Math.max(0, Math.min(100, intVal('cfg-bonus-seuil', 75))) / 100,
                // LE DÉCOR SURVIT AUSSI. Il ne contredit aucun mode, et la
                // politique d'usine le remettait à « Laisser l'élève choisir » —
                // précisément ce que Rémy ne veut plus par défaut (remarque 121).
                decor: (document.getElementById('cfg-decor') || {}).value || baseFor(btn.dataset.mode).decor
            };
            onChange(base);
            renderPolicyEditor({ ...path, policy: base }, onChange, containerId);
        };
    });
    root.addEventListener('change', commit);

    // ── L'APERÇU DE LA PRÉSENTATION ───────────────────────────────────────
    //
    // RÉMY : « on pourrait avoir l'apercu, ce serait cool ». Le nom d'un
    // habillage ne dit pas ce qu'il fait — « carte des mondes » et « damier »
    // se ressemblent sur le papier et pas du tout à l'écran —, et l'on ne va
    // pas donner une séance à six classes pour découvrir ce qu'on a choisi.
    //
    // IL EST DESSINÉ PAR LE VRAI RENDU, avec de fausses étapes : une vignette
    // peinte à la main aurait vieilli à la première retouche d'un habillage,
    // et montrerait alors autre chose que ce que l'élève verra.
    //
    // CINQ FAUSSES ÉTAPES, DONT UN JEU. Assez pour que le damier fasse deux
    // rangées et que le ruban dépasse ; le jeu en dernier parce que c'est la
    // forme ordinaire d'un parcours de Rémy, et qu'un cadeau se dessine
    // autrement.
    const ETAPES_APERCU = [
        // `nbItems` EST OBLIGATOIRE, même sur de fausses étapes : la pastille
        // écrit « n questions » dessous, et une étape sans compte s'affichait
        // « undefined question » — dans l'aperçu que le professeur regarde
        // justement pour juger de l'allure.
        // LES ÉTIQUETTES SONT LES VRAIES, mot pour mot. MESURÉ : écrites
        // « Numérique » et « Géométrie » — les mots qu'on emploie en parlant —,
        // aucune ne trouvait son pictogramme et l'aperçu alignait CINQ crayons
        // identiques. Il montrait donc exactement ce que le décor ne doit pas
        // faire : des étapes qu'on ne distingue plus. Le vocabulaire est celui
        // de `js/data/tags.js`, qui prend les mots des programmes.
        { stepId: 'a1', title: 'Calcul mental', nbItems: 10,
            exercise: { title: 'Calcul mental', tags: { chemin: ['Calcul mental'] } } },
        { stepId: 'a2', title: 'Fractions', nbItems: 8,
            exercise: { title: 'Fractions', tags: { chemin: ['Fractions'] } } },
        { stepId: 'a3', title: 'Angles', nbItems: 6,
            exercise: { title: 'Angles', tags: { chemin: ['Angles'] } } },
        { stepId: 'a4', title: 'Durées', nbItems: 5,
            exercise: { title: 'Durées', tags: { chemin: ['Heures et durées'] } } },
        { stepId: 'a5', title: 'Un jeu', bonus: true, nbItems: 1,
            exercise: { title: 'Un jeu', tags: { chemin: ['Logique'] } } }
    ];

    const majApercu = async () => {
        const boite = document.getElementById('cfg-presentation-apercu');
        const choix = document.getElementById('cfg-presentation');
        if (!boite || !choix) return;
        // LE DÉCOR SE VOIT DANS LE MÊME APERÇU. Deux vignettes côte à côte
        // auraient coûté la moitié de la place à chacune, et c'est la carte
        // ENTIÈRE qu'on vient regarder ici.
        const quelDecor = (document.getElementById('cfg-decor') || {}).value || 'libre';
        // « LE DÉCOR DU MOMENT » N'EST PAS UN DÉCOR, C'EST UN RENVOI : on montre
        // celui qu'il désigne aujourd'hui — `decorImpose` fait le même chemin
        // que la carte de l'élève. `libre` reste sans décor imposé.
        const decorVu = decorImpose({ decor: quelDecor }) || 'aucun';
        const nomDuDecor = quelDecor === 'libre' ? ''
            : (DECORS.find(d => d.id === decorVu && d.id !== 'aucun') || {}).label;
        // « Laisser l'élève choisir » n'a pas d'aperçu : ce qu'il verra dépend
        // de lui. On le DIT, plutôt que de montrer un habillage au hasard —
        // ce serait promettre celui-là. Mais on dit aussi ce qui s'appliquera
        // QUAND MÊME : un décor imposé ne dépend pas de son choix d'habillage.
        if (choix.value === 'libre') {
            boite.textContent = "L'élève choisira lui-même, avec les boutons "
                + "d'habillage en haut de sa séance."
                + (nomDuDecor ? ` Le décor « ${nomDuDecor} » s'appliquera de toute façon.` : '');
            boite.className = 'cfg-apercu cfg-apercu--vide';
            boite.style.height = '';
            return;
        }
        boite.className = 'cfg-apercu cfg-apercu--carte';
        const { construireCarte } = await import('../ui/pathView.js');
        // DEUX ÉTAPES FAITES, UNE EN COURS : un aperçu tout gris ne montrerait
        // ni la pastille du moment ni le sentier parcouru, c'est-à-dire
        // justement ce qui distingue les habillages les uns des autres.
        const carte = construireCarte(ETAPES_APERCU, {
            style: choix.value,
            // `libre` n'est pas un décor : l'aperçu montre alors la carte nue,
            // qui est ce que voit l'élève qui n'a rien choisi.
            decor: decorVu,
            doneIds: new Set(['a1', 'a2']),
            currentIndex: 2,
            montrerCadeaux: true,
            onNodeClick: () => {}
        });
        boite.innerHTML = '';
        boite.appendChild(carte);
        // ── LA BOÎTE PREND LA HAUTEUR DE CE QU'ELLE MONTRE ────────────────
        //
        // Il faut la lui dire : `scale()` rapetisse le DESSIN, pas la place
        // qu'il occupe. Sans cette ligne, un damier de deux rangées laissait
        // cent pixels de gris sous lui.
        //
        // ET LA RÉDUCTION S'AJUSTE POUR QUE TOUT TIENNE. Mesuré : un chemin de
        // cinq étapes fait mille pixels de haut, donc cinq cent soixante une
        // fois réduit — on n'en voyait que les deux premières pastilles, dans
        // l'aperçu qui sert justement à comparer les habillages ENTIERS. Un
        // aperçu coupé compare deux débuts.
        // ── LA LARGEUR EST FIXE, ET C'EST CE QUI REND LA MESURE POSSIBLE ──
        //
        // Première version : la carte prenait `100 % / zoom` de large, et l'on
        // calculait le zoom d'après sa hauteur. Les deux dépendaient l'un de
        // l'autre — on mesurait une hauteur, on changeait la largeur, la
        // hauteur changeait, et le chemin se faisait couper aux trois quarts
        // dans l'aperçu qui sert justement à le voir en entier.
        //
        // On fige donc la largeur à celle d'une colonne d'élève. La carte se
        // met en page UNE fois, à une taille connue, et il ne reste qu'à la
        // regarder d'assez loin pour qu'elle tienne dans la boîte.
        const LARGEUR = 760;
        const PLAFOND = 300;
        carte.style.width = `${LARGEUR}px`;
        const ajuster = () => {
            // ON REND SA HAUTEUR LIBRE AVANT DE LA MESURER : la boîte porte encore
            // celle de l'habillage précédent, et la carte s'y conformerait.
            boite.style.height = 'auto';
            const haut = Math.max(1, carte.offsetHeight);
            const place = boite.clientWidth || LARGEUR;
            const zoom = Math.min(place / LARGEUR, PLAFOND / haut);
            boite.style.setProperty('--cfg-zoom', zoom.toFixed(3));
            boite.style.height = `${Math.round(haut * zoom) + 6}px`;
        };
        ajuster();
        // Et une seconde fois à la frame suivante : les écarts entre pastilles
        // sont en `clamp(…, 3.5vw, …)` et le sentier se trace en SVG, donc la
        // hauteur n'est pas définitive à l'instant où l'on pose la carte.
        requestAnimationFrame(ajuster);
    };
    // `change` remonte déjà jusqu'à `root` pour `commit` ; on s'accroche aux
    // DEUX sélecteurs eux-mêmes pour ne redessiner que quand l'un d'eux bouge.
    ['#cfg-presentation', '#cfg-decor'].forEach(sel => {
        const el = root.querySelector(sel);
        if (el) el.addEventListener('change', majApercu);
    });
    majApercu();
}

function intVal(id, fallback, racine = document) {
    // `racine` : la fenêtre dont on lit le champ. Deux fenêtres portent des
    // champs du même nom — voir le haut de `renderGameConfigUI`.
    const el = racine.querySelector(`#${id}`);
    if (!el) return fallback;
    const n = parseInt(el.value, 10);
    return isNaN(n) ? fallback : n;
}

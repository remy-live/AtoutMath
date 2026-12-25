// Activité « choix multiples ».
//
// Une seule implémentation pour tous les jeux à propositions cliquables :
// bulles, digicode, boutons, table de Pythagore. La variante ne change que
// l'habillage (classes CSS et contexte affiché autour de la question), jamais
// la logique — essais, aides, correction et traçabilité viennent de
// l'ItemSession.
//
// Cette activité accepte n'importe quel générateur produisant des items
// 'choice' : additions, tables, fractions, décimaux, périmètres… Aucune
// connaissance des notions ici.

import { regTimeout } from '../timers.js';
import { state } from '../state.js';
import { createDemoCursor, createDemoGate, DEMO_SPEED } from '../demoPointer.js';
import { aideSelonEtat, reduireChoix, itemPeutAllerAuClavier,
    reponseEnPlusieursCases, itemPeutEtreChoisi } from '../aide.js';
import { enonceEtOutils, boiteOutils, brancherOutils, brancherCasesPosees } from './outils.js';
import { meneurDemo } from '../meneurDemo.js';
import { ampouleSvg, oeilSvg } from '../../ui/icones.js';

/**
 * Ce que le robot dit avant de choisir, et après avoir choisi.
 *
 * On fait entendre l'indice et l'explication que le générateur fournit déjà —
 * c'est le raisonnement de l'exercice, pas une phrase de remplissage. Mais une
 * bulle se lit à 340 ms le mot : une explication de trois lignes fige la
 * démonstration au point qu'on la croit plantée. On ne dit donc à voix haute
 * que ce qui tient en une respiration ; le texte long reste dans la
 * correction, où l'élève le lit à son rythme.
 */
const COURT = 110;
const tientEnUneBulle = (t) => typeof t === 'string' && t.trim() && t.trim().length <= COURT;

function phraseDepart(item) {
    const indice = (item.hints || [])[0];
    if (tientEnUneBulle(indice)) return indice.trim();
    return 'Je lis la question en entier avant de regarder les réponses.';
}

function phraseFin(item, el) {
    if (tientEnUneBulle(item.explanation)) return item.explanation.trim();
    const r = (el.textContent || '').trim();
    return r && r.length <= 22 ? `La réponse est ${r}.` : 'C\'est celle-là.';
}

const VARIANTS = {
    bubbles: { itemClass: 'bubble', containerClass: 'bubble-container' },
    digicode: { itemClass: 'missing-cell', containerClass: 'missing-grid' },
    buttons: { itemClass: 'prio-btn', containerClass: '' },
    // Comparaison : des pastilles rondes géantes donnaient à « < = > » le poids
    // visuel d'une réponse chiffrée. Des tuiles compactes alignées se lisent
    // comme la ligne d'égalité qu'on cherche à compléter.
    signs: { itemClass: 'sign-tile', containerClass: 'sign-row' },
    coords: { itemClass: 'coord-tile', containerClass: 'coord-row' },
    // Des cartes, pour les réponses qui sont des PHRASES : « 17 billes
    // rouges », « il en reste 4 ». Voir `estLong` plus bas — on n'y passe que
    // quand c'est nécessaire.
    cartes: { itemClass: 'choice-carte', containerClass: 'choice-cartes' }
};

const DELAYS = { success: 1200, reveal: 1500, pause: 1500 };

/**
 * Le morceau d'énoncé que le premier indice commente, ou l'énoncé entier.
 *
 * `data-vise` est explicite (l'opération prioritaire de « 8 × 6 + 3 ») ;
 * `nb-highlight` est le nombre que la plupart des générateurs de numération
 * mettent déjà en avant — c'est très exactement ce dont l'indice parle.
 */
function viseDansEnonce(container) {
    return container.querySelector('[data-vise]')
        || container.querySelector('.game-question .nb-highlight')
        || container.querySelector('.game-question')
        || container.querySelector('.question-prompt')
        || container;
}

export function mount(container, session, opts = {}) {
    const variant = VARIANTS[opts.variant] || VARIANTS.bubbles;
    let destroyed = false;
    // Un seul pointeur pour toute la démonstration : recréé à chaque question,
    // il repartirait du coin de l'écran à chaque fois.
    let cursor = null;
    let gate = null;

    // LE QCM S'ARRÊTE, ET L'ÉLÈVE DONNE SA RÉPONSE.
    //
    // Rémy, sur les Soustractions Éclair et Flash Mult : « à la fin de
    // l'exercice, demander la réponse » ; et plus tôt : « on pourrait proposer
    // à l'élève de donner sa proposition au bout de la moitié de l'exercice ».
    //
    // C'est la bonne façon de sortir du QCM. Reconnaître 42 parmi trois
    // nombres n'est pas produire 42 : on peut éliminer, deviner, revenir. Mais
    // commencer d'emblée au clavier ferme la porte à l'élève qui hésite. On
    // fait donc les deux dans la même séance — le QCM porte, puis se retire.
    //
    // Le passage est SANS RETOUR : une fois au pavé, on y reste. Alterner
    // ferait croire à une sanction (« tu as bien répondu, donc c'est plus
    // dur »), là où c'est simplement la seconde moitié de l'exercice.
    //
    // LE NOMBRE DE PROPOSITIONS EST LA MARCHE D'AVANT, et il vient du même
    // endroit. Deux propositions, c'est la bonne réponse contre l'erreur du
    // chapitre : la question la plus nette qu'on puisse poser, et celle par
    // laquelle il faut commencer. `core/aide.js` décide des deux ensemble —
    // ici on ne fait qu'appliquer.
    let releve = null;                     // l'activité qui a pris la main
    let moduleEnCours = null;              // et quel module c'est
    let aide = { propositions: null, clavier: false };
    // Le mot qui accompagne un changement de forme. Vide la plupart du temps.
    let avisRetour = '';

    /**
     * EN ÉVALUATION, L'AIDE NE SUIT PERSONNE.
     *
     * L'escalier adaptatif est un outil d'entraînement : il donne à chacun le
     * soutien dont il a besoin, et c'est très bien tant qu'on apprend. Noter
     * une classe où l'un a répondu parmi deux propositions et l'autre au
     * clavier ne compare plus rien — la note mesurerait l'aide reçue autant
     * que le savoir. En évaluation, on revient donc au calendrier : le même
     * pour tous, annoncé d'avance.
     */
    const etatAdaptatif = () => (session.policy && session.policy.mode === 'evaluation')
        ? null : session.escalier;
    const totalPrevu = () => Math.max(2, session.nbItems
        || Number(session.params && session.params.nbQuestions) || 10);

    /**
     * QUELLE ACTIVITÉ DOIT POSER CETTE QUESTION ?
     *
     * `null` : le QCM, ici même. Sinon le module qui prend la main.
     *
     * Deux raisons de céder la place. La première est l'ESCALIER : arrivé en
     * haut, on ne choisit plus, on produit — un nombre se tape sur un pavé,
     * une notation comme [AB) se compose symbole par symbole. C'est le
     * générateur qui le dit (`meta.composable`), pas l'activité qui le devine :
     * « quelle opération est prioritaire » se répond « 5 × 7 », qui ne se tape
     * pas sur un pavé.
     *
     * La seconde est qu'une question peut n'avoir AUCUNE forme « à choisir ».
     * « Trace [AB) » ne se pose pas en quatre vignettes : c'est ce QCM-là que
     * Rémy trouvait bête, parce qu'on le résout en comparant des images sans
     * jamais lire les crochets. L'item le déclare (`saisieSeule`), et le tracé
     * prend la main dès la première question — il n'y a pas de marche plus
     * basse où redescendre.
     */
    // LA ROUTE LITTÉRALE MANQUAIT, et c'est elle qui rendait le QCM éternel.
    // `moduleVoulu` ne passait au clavier que si la réponse était un nombre ;
    // une expression — « 2x² + 3x − 5 », « (x − 3)(x + 3) » — n'en est pas un,
    // donc aucun chapitre de calcul littéral ne pouvait se taper.
    const MODULES = { notation: './notationSaisie.js', trace: './traceNotation.js',
        litteral: './litteralSaisie.js' };
    function moduleVoulu(item, aideIci) {
        const m = (item && item.meta) || {};
        const compose = MODULES[m.composable];
        if (m.saisieSeule) return compose || null;
        // UNE RÉPONSE À PLUSIEURS CASES PASSE AU PAVÉ DÈS LA PREMIÈRE QUESTION,
        // et le réglage « Autoriser le clavier » ne la retient pas — exactement
        // comme `saisieSeule`, et pour la même raison : il n'y a pas de marche
        // plus basse où redescendre. La décrocher du clavier ne la ramène pas
        // aux propositions, elle la fait disparaître.
        //
        // Rémy : « Et pour la décompoisiton, il n'y a pas de clavier ». MESURÉ
        // (`tools/clavierDesMarches.mjs') : quatre marches de `num.pgcd-ppcm`
        // n'offraient ni pavé ni proposition dans « Divisible, oui ou non ? ».
        // ET ELLE N'Y VA DE FORCE QUE S'IL N'Y A VRAIMENT PAS DE MARCHE PLUS
        // BASSE. Rémy, sur « Heures et Minutes » : « on ne peut taper au clavier,
        // ca semble forcément un qcm ». Sa réponse se tape en deux cases —
        // « 5 » puis « 30 » —, mais le générateur a AUSSI écrit quatre
        // propositions, avec le « pourquoi » de chaque erreur de retenue. Lui
        // imposer le pavé dès la première question jetterait ces quatre
        // explications, qui sont le cœur du chapitre. Quand les propositions
        // existent, l'escalier ordinaire s'applique : 2, puis 4, puis le pavé.
        if (reponseEnPlusieursCases(item) && !itemPeutEtreChoisi(item)) {
            return compose || './numeric.js';
        }
        if (!aideIci.clavier) return null;
        if (compose) return compose;
        // LA RÈGLE VIT DANS `core/aide.js`, ET ELLE Y VIT SEULE. Le panneau de
        // réglages l'interroge lui aussi, pour ne pas proposer « Autoriser le
        // clavier » à un exercice dont aucune réponse ne se tape. Deux copies,
        // et le jour où l'une bouge, le panneau ment.
        return itemPeutAllerAuClavier(item) ? './numeric.js' : null;
    }

    /**
     * Le bandeau qui annonce le passage au clavier — QUAND IL Y A EU PASSAGE.
     *
     * « À toi d'écrire : PLUS DE PROPOSITIONS » n'a de sens qu'après des
     * propositions. Sur un exercice `saisieSeule`, le clavier prend la main
     * dès la première question : il n'y en a jamais eu, et la phrase annonce
     * un changement qui n'a pas eu lieu. Vu à l'écran sur le pas à pas des
     * factorisations, où elle occupait en plus les 60 px qui manquaient au
     * bouton « Valider » sur un téléphone.
     */
    // ET UNE RÉPONSE À PLUSIEURS CASES EST DANS LE MÊME CAS : elle n'a jamais
    // eu de propositions non plus, donc « plus de propositions » annoncerait un
    // changement qui n'a pas eu lieu — sur la toute première question.
    //
    // SAUF QUAND ELLE EN A EU. Depuis « Heures et Minutes », une réponse à deux
    // cases peut avoir commencé en propositions : là, le passage au clavier EST
    // un changement, et c'est même le seul moment où l'annoncer sert à quelque
    // chose. On pose donc la même question que `moduleVoulu` juste au-dessus,
    // et on la pose de la même façon — deux règles voisines qui divergeraient
    // donneraient un bandeau sans passage, ou un passage sans bandeau.
    const avisPour = (module, item) =>
        ((item && item.meta && item.meta.saisieSeule)
            || (reponseEnPlusieursCases(item) && !itemPeutEtreChoisi(item))
            ? '' : (AVIS[module] || ''));

    const AVIS = {
        './numeric.js': 'À toi d\'écrire : plus de propositions, tu tapes le résultat.',
        './notationSaisie.js': 'À toi d\'écrire : tu poses toi-même les deux symboles.',
        './traceNotation.js': '',
        './litteralSaisie.js': 'À toi d\'écrire : plus de propositions, tu tapes '
            + 'l\'expression.'
    };

    function renderNext() {
        if (destroyed) return;
        const item = session.next();
        // `history` contient déjà la graine de la question en cours : c'est son
        // rang, à partir de 1.
        const rang = session.history.length;
        aide = aideSelonEtat(session.params || {}, etatAdaptatif(), rang, totalPrevu(), session.marche || null);
        const voulu = moduleVoulu(item, aide);
        if (!releve && voulu) return passerALaMain(item, voulu, avisPour(voulu, item));
        render(item);
    }

    /** L'exercice change de forme : une autre activité prend la main. */
    async function passerALaMain(item, module, avis) {
        // UNE RÉPONSE QUI SE TAPE : « k », la forme vue (remarque 153).
        session.formeVue = 'k';
        const mod = await import(module);
        if (destroyed) return;
        if (cursor) { cursor.destroy(); cursor = null; }
        if (gate) { gate.destroy(); gate = null; }
        moduleEnCours = module;
        releve = mod.mount(container, session, { item, avis, rendreLaMain });
    }

    /**
     * ET ON PEUT REDESCENDRE — c'est le filet, pas une sanction.
     *
     * Le passage au pavé était sans retour, et c'était défendable tant que
     * l'escalier suivait un calendrier : on ne redescendait pas parce qu'on ne
     * savait pas quand il l'aurait fallu. Maintenant que l'escalier suit
     * l'élève, ne pas redescendre le laisserait échouer jusqu'au bout d'un
     * exercice dont il avait réussi la première moitié — reconnaître 42 parmi
     * quatre nombres et PRODUIRE 42 sont deux choses différentes, et c'est
     * précisément là que ça casse.
     *
     * L'activité qui a la main appelle ceci avant chaque question ; si l'on
     * rend `true`, elle s'arrête là et le QCM reprend.
     */
    function rendreLaMain(item) {
        if (destroyed) return false;
        const suite = aideSelonEtat(session.params || {}, etatAdaptatif(),
            session.history.length, totalPrevu(), session.marche || null);
        const voulu = moduleVoulu(item, suite);
        // La question suivante veut la MÊME activité : rien à faire, elle
        // continue. C'est le cas ordinaire d'un exercice qui a atteint le haut
        // de l'escalier.
        if (voulu === moduleEnCours) { session.formeVue = 'k'; return false; }
        aide = suite;
        if (releve && releve.destroy) releve.destroy();
        releve = null;
        moduleEnCours = null;
        // Elle en veut une AUTRE — un exercice qui mêle les sens change de
        // forme d'une question à l'autre : « trace [AB) » se dessine, « (AB)
        // se lit… » se choisit. On rend la main, et `renderNext` du QCM
        // n'ayant pas eu lieu, c'est ici qu'on aiguille.
        if (voulu) { passerALaMain(item, voulu, avisPour(voulu, item)); return true; }
        avisRetour = 'On reprend avec des propositions : ça va revenir.';
        render(item);
        return true;
    }

    function render(item) {
        const choices = reduireChoix(item.choices || [], aide.propositions);
        // LE NOMBRE DE PROPOSITIONS MONTRÉES, et non demandées : la forme vue
        // part avec la réponse (remarque 153).
        session.formeVue = String(choices.length);
        // BULLES OU CARTES ? Une bulle ronde est parfaite pour « 42 » et
        // ridicule pour « 17 billes rouges » : le texte se recroqueville ou
        // déborde. Dès qu'une seule proposition est longue, tout le groupe
        // passe en cartes rectangulaires posées deux par deux. On ne le décide
        // pas exercice par exercice — c'est le CONTENU qui le décide, donc ça
        // reste juste le jour où un générateur allonge ses libellés.
        const habillage = (variant === VARIANTS.bubbles && choices.some(c => estLong(c.label)))
            ? VARIANTS.cartes : variant;
        // « 100 000 » ne tient pas dans une bulle prévue pour « 42 ». On adapte
        // la taille du texte à la longueur du contenu plutôt que de le laisser
        // déborder ou se couper.
        const itemsHtml = choices.map((c, i) => `
            <div class="${habillage.itemClass} ${lengthClass(c.label)}" role="button" tabindex="0"
                 data-idx="${i}" data-val="${escapeAttr(c.value)}">${c.label}</div>`).join('');

        // Le nombre de propositions est passé à la mise en page : c'est lui
        // qui décide de la taille des bulles pour qu'elles tiennent TOUTES SUR
        // UNE LIGNE. Trois en haut et une orpheline en dessous, c'est laid, et
        // surtout ça suggère un groupement qui n'existe pas.
        // DES REPÈRES EN PROPOSITIONS SE RANGENT EN GRILLE — « Quel Graphique
        // pour Quelle Fonction ? » (remarque 123). MESURÉ : posés directement
        // dans la colonne de la zone de jeu, les quatre repères s'empilaient
        // jusqu'à 1 179 px sur un écran de 768. Seules les propositions qui
        // portent un repère reçoivent ce conteneur : les notations [AB], (AB),
        // dessinées aussi, gardent leur mise en page.
        const conteneur = habillage.containerClass
            || (choices.some(c => /class="fd-repere"/.test(String(c.label))) ? 'choix-dessins' : '');
        const wrapped = conteneur
            ? `<div class="${conteneur}" style="--n:${choices.length}">${itemsHtml}</div>`
            : itemsHtml;

        // `context` permet à une variante d'ajouter un support visuel entre
        // l'énoncé et les propositions (table de Pythagore, schéma…).
        const context = opts.context ? opts.context(item) : '';
        const mot = avisRetour ? `<div class="choice-avis">${avisRetour}</div>` : '';
        avisRetour = '';
        // LES OUTILS S'INTERCALENT ENTRE L'ÉNONCÉ ET LES PROPOSITIONS.
        // Rémy, sur la Chasse au Chiffre : « on pourrait proposer un bouton
        // pour afficher un tableau de numération pour placer son nombre ». Le
        // rappel parle de CE QU'ON LIT : il se range du côté de l'énoncé, et
        // non sous les bulles où il passerait pour une quatrième réponse.
        container.innerHTML = `${mot}${enonceEtOutils(item.prompt.html, item)}`
            + `${boiteOutils(item)}${context}${wrapped}${hintBar(session)}`;

        const cells = [...container.querySelectorAll(`[data-idx]`)];

        // Emplacement vide de l'énoncé (comparaisons) : il se remplit avec le
        // signe choisi, quel que soit le geste — clic, dépôt ou démonstration.
        const slot = container.querySelector('.compare-slot');
        const fillSlot = (el, correct) => {
            if (!slot) return;
            // ON RECOPIE LA PROPOSITION TELLE QU'ELLE EST ÉCRITE, pas le texte
            // qu'elle contient. Rémy, au banc iPhone, sur l'addition de
            // fractions : « quand ça écrit la réponse à côté du =, ça ne
            // l'écrit pas en fraction ». La bulle porte bien 7 sur 11 en
            // colonne ; `textContent` en tirait « 711 ». La case s'élargit
            // alors, une fraction n'ayant pas la forme d'un signe « < ».
            slot.innerHTML = el.innerHTML;
            slot.classList.toggle('compare-slot--riche', !!slot.querySelector('.fraction'));
            slot.classList.add('compare-slot--filled');
            slot.classList.toggle('compare-slot--ok', correct);
            slot.classList.toggle('compare-slot--ko', !correct);
        };

        if (session.isDemo) {
            if (!session.frozen) runDemo(cells, choices, slot, fillSlot, item);
            return;
        }

        wireHint(container, session);
        brancherOutils(container, item);
        // « Montre-moi » sur les choix : en plus du texte, la bonne case
        // s'illumine — l'élève n'a plus qu'à faire le geste dessus.
        wireShowMe(container, session, {
            highlight: () => {
                const good = cells[choices.findIndex(c => c.correct)];
                if (good) good.classList.add('demo-target');
            }
        });

        const answer = (el) => {
            if (destroyed || el.dataset.eliminated === '1') return;
            const value = choices[Number(el.dataset.idx)].value;
            // COMBIEN DE CARTES ÉTAIENT ENCORE JOUABLES : à une seule, la
            // bonne réponse n'est plus un choix (voir `parElimination` dans
            // itemSession.submit).
            const restantes = cells.filter(c => c.dataset.eliminated !== '1').length;
            const result = session.submit(value, { element: el, restantes });
            if (result.ignored) return;

            styleFeedback(el, result.correct, opts.variant);
            fillSlot(el, result.correct);

            if (!result.correct) el.dataset.eliminated = '1';
            // Les clics restent bloqués tant que la correction est à l'écran :
            // pas de nouvelle tentative au hasard avant de l'avoir lue.
            cells.forEach(c => { c.style.pointerEvents = 'none'; });

            // C'est la FERMETURE du retour qui déclenche la suite, plus un
            // minuteur : l'élève lit à son rythme.
            result.dismissed.then(() => {
                if (destroyed) return;

                if (result.correct) { renderNext(); return; }

                if (result.revealed) {
                    const good = cells[choices.findIndex(c => c.correct)];
                    if (good) {
                        good.classList.add('demo-target');
                        // On corrige l'énoncé sous ses yeux : la ligne se relit
                        // alors juste.
                        fillSlot(good, true);
                    }
                    regTimeout(renderNext, DELAYS.reveal);
                } else {
                    cells.forEach(c => {
                        if (c.dataset.eliminated !== '1') c.style.pointerEvents = '';
                    });
                }
            });
        };

        cells.forEach(el => {
            el.onclick = () => answer(el);
            el.onkeydown = (e) => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); answer(el); }
            };
        });

        if (opts.dragToSlot) enableDragToSlot(container, cells, answer);
    }

    /**
     * Démonstration : on montre le GESTE, pas seulement la bonne case.
     *
     * Quand l'exercice se joue au glisser-déposer, c'est ce geste qui est
     * l'objet de l'apprentissage — le voir sauter d'une question à l'autre
     * n'apprenait rien. Le pointeur va donc chercher la tuile, la traîne
     * jusqu'à l'emplacement vide et l'y dépose, puis on laisse la ligne
     * complétée à l'écran le temps de la relire.
     */
    async function runDemo(cells, choices, slot, fillSlot, item) {
        const el = cells[choices.findIndex(c => c.correct)];
        if (!el) { regTimeout(renderNext, DEMO_SPEED.between); return; }

        if (!cursor) cursor = createDemoCursor();
        if (!gate) gate = createDemoGate(container);

        // LA BULLE NE SE POSE PAS SUR CE DONT ELLE PARLE. « 28,97 ≈ ? » se lit
        // sous une explication qui recouvrait précisément le nombre : le robot
        // cachait la seule chose à regarder. Tout ce qui n'est pas la barre
        // d'aide — énoncé, support, propositions — est déclaré intouchable, et
        // la bulle se range autour.
        cursor.protegerZone([...container.children].filter(el => !el.classList.contains('hint-bar')));

        const robot = meneurDemo(cursor, gate, () => !destroyed, null, { rangementSeul: true });
        if (!await robot.tour()) return;
        if (!await robot.pause(600)) return;

        // LE ROBOT DIT POURQUOI. Il se contentait de poser le doigt sur la
        // bonne case : montrer LAQUELLE est juste sans dire pourquoi n'apprend
        // rien à qui ne le savait pas déjà — et l'élève qui suit la
        // démonstration est exactement celui-là. Accessoirement, « Arrière »
        // rappelle les explications passées : sans une seule explication, il
        // n'avait rien à rappeler et semblait cassé.
        // IL MONTRE CE DONT IL PARLE. « Commence par 8 × 6 » laissait l'élève
        // chercher où sont ces 8 × 6 dans « 8 × 6 + 3 » — c'est pourtant TOUTE
        // la question. Un générateur peut désigner le morceau d'énoncé sur
        // lequel porte son premier indice (`data-vise`) ; à défaut, c'est
        // l'énoncé entier qui est cerclé, et jamais le vide.
        // ET IL LE SURLIGNE. Pointer la bulle vers « 6 × 6 » ne suffisait pas :
        // dans « 6 × 6 − 8 », la pointe tombe entre deux chiffres et l'on ne
        // sait pas où commence le morceau dont on parle. Rémy : « le robot ne
        // montre pas le bon calcul ». Le fragment visé s'allume donc pendant
        // qu'on en parle, et s'éteint quand on passe à la réponse — sans quoi
        // la feuille garderait un surlignage qui ne veut plus rien dire.
        const cible = viseDansEnonce(container);
        if (cible !== container) cible.classList.add('demo-vise');
        cursor.say(phraseDepart(item), cible);
        if (!await robot.pause(DEMO_SPEED.settle)) return;
        if (!await robot.tour()) return;

        // Le surlignage tient PENDANT le trajet du doigt : la bulle affiche
        // encore « Commence par 4 × 2 » tout le temps que le pointeur met à
        // rejoindre la réponse, et l'éteindre avant laissait la phrase parler
        // d'un morceau d'énoncé qui ne s'allumait plus.
        const fait = (opts.dragToSlot && slot)
            ? await cursor.dragFromTo(el, slot)
            : await cursor.tap(el);
        cible.classList.remove('demo-vise');
        if (!fait || destroyed) return;

        el.classList.add('demo-target');
        fillSlot(el, true);

        if (!await robot.tour()) return;
        cursor.say(phraseFin(item, el), el);
        if (!await robot.pause(DEMO_SPEED.between)) return;
        renderNext();
    }

    renderNext();

    return {
        // Passer d'une question à l'autre sans répondre : utilisé par le
        // chronomètre par question et par la navigation du professeur.
        // Une fois le pavé en place, c'est LUI qui répond au professeur : deux
        // activités qui pilotent le même conteneur en même temps se marchent
        // dessus, et `session.finish()` appelé deux fois clôt la séance deux
        // fois.
        showNext() { (releve || { showNext: renderNext }).showNext(); },
        showPrevious() {
            if (releve) return releve.showPrevious();
            if (session.rewind()) renderNext();
        },
        destroy() {
            destroyed = true;
            if (cursor) { cursor.destroy(); cursor = null; }
            if (gate) { gate.destroy(); gate = null; }
            if (releve) { const r = releve; releve = null; return r.destroy(); }
            container.innerHTML = '';
            session.finish();
        }
    };
}

/**
 * Glisser-déposer d'une proposition vers l'emplacement vide de l'énoncé.
 *
 * Implémenté avec les Pointer Events, et non l'API HTML5 drag-and-drop : cette
 * dernière ne fonctionne pas au doigt, or l'application est utilisée sur
 * tablette. Un simple appui reste possible — en dessous du seuil de
 * déplacement, on retombe sur le clic.
 *
 * Geste et manipulation valent ici mieux qu'un clic : déposer le « < » entre
 * les deux fractions, c'est écrire l'inégalité.
 */
function enableDragToSlot(container, cells, answer) {
    const slot = container.querySelector('.compare-slot');
    if (!slot) return;

    const MOVE_THRESHOLD = 8; // px en deçà desquels le geste reste un clic

    cells.forEach(el => {
        el.addEventListener('pointerdown', (event) => {
            if (event.button !== undefined && event.button !== 0) return;
            if (el.dataset.eliminated === '1') return;

            const start = { x: event.clientX, y: event.clientY };
            let dragging = false;
            let ghost = null;
            el.setPointerCapture(event.pointerId);

            const overSlot = (e) => {
                const r = slot.getBoundingClientRect();
                const m = 18; // tolérance : viser exactement la case est pénible au doigt
                return e.clientX >= r.left - m && e.clientX <= r.right + m
                    && e.clientY >= r.top - m && e.clientY <= r.bottom + m;
            };

            const onMove = (e) => {
                const dx = e.clientX - start.x, dy = e.clientY - start.y;
                if (!dragging && Math.hypot(dx, dy) < MOVE_THRESHOLD) return;

                if (!dragging) {
                    dragging = true;
                    ghost = el.cloneNode(true);
                    ghost.classList.add('drag-ghost');
                    const r = el.getBoundingClientRect();
                    ghost.style.width = `${r.width}px`;
                    ghost.style.height = `${r.height}px`;
                    ghost.dataset.originX = String(r.left);
                    ghost.dataset.originY = String(r.top);
                    document.body.appendChild(ghost);
                    el.classList.add('drag-source');
                }
                ghost.style.left = `${Number(ghost.dataset.originX) + dx}px`;
                ghost.style.top = `${Number(ghost.dataset.originY) + dy}px`;
                slot.classList.toggle('compare-slot--hover', overSlot(e));
            };

            const onUp = (e) => {
                el.removeEventListener('pointermove', onMove);
                el.removeEventListener('pointerup', onUp);
                el.removeEventListener('pointercancel', onUp);
                el.classList.remove('drag-source');
                slot.classList.remove('compare-slot--hover');
                if (ghost) ghost.remove();

                if (!dragging) return;          // simple appui : le clic prend le relais
                e.preventDefault();
                if (!overSlot(e)) return;       // déposé à côté : rien ne se passe

                answer(el);   // remplit l'emplacement et valide
            };

            el.addEventListener('pointermove', onMove);
            el.addEventListener('pointerup', onUp);
            el.addEventListener('pointercancel', onUp);
        });
    });
}

function styleFeedback(el, correct, variant) {
    if (correct) {
        el.classList.add('choice--ok');
        el.style.backgroundColor = '#dcfce7';
        el.style.borderColor = 'var(--success)';
    } else {
        el.classList.add('choice--ko');
        if (variant === 'buttons' || variant === 'digicode') {
            el.style.borderColor = 'var(--danger)';
            el.style.color = 'var(--danger)';
        } else {
            el.style.background = 'var(--danger)';
            el.style.color = 'white';
        }
    }
}

// Barre d'aide : l'indice (si la politique l'autorise et si l'item en
// propose) et, en mode apprentissage, le bouton « Montre-moi » — l'aide
// maximale : la réponse est révélée et expliquée, puis l'élève fait le geste
// lui-même. En évaluation, rien de tout cela n'apparaît.

/** « Montre-moi » disponible ? Pas en démo, pas sur les grilles (le
 *  vérificateur et les indices de zone y jouent déjà ce rôle). */
function canShowMe(session) {
    return !!(session.policy && session.policy.showMe && !session.isDemo
        && session.current && session.current.answerKind !== 'grid');
}

/** La réponse sous sa forme lisible par l'élève. */
function answerLabelOf(item) {
    // CE QUE LE GÉNÉRATEUR VEUT QU'ON LISE, quand il le dit.
    //
    // Une réponse à DEUX TROUS est rangée « 1|8 » — la barre verticale sépare
    // les deux champs, elle n'est pas un signe de mathématiques. Imprimée
    // telle quelle, elle donnait « La réponse est « 1|8 » ». On ne devine pas
    // à la place du générateur : celui qui sait comment se lit sa réponse le
    // dit, les autres ne changent pas.
    if (item.meta && item.meta.reponseLisible) return String(item.meta.reponseLisible);
    if (item.choices) {
        const good = item.choices.find(c => c.correct);
        // `texte` l'emporte sur `label` : une proposition peut être un DESSIN
        // (les notations [AB], (AB), [AB) se choisissent sur un schéma), et
        // « la réponse est <svg…> » ne dirait rien à personne.
        if (good && good.texte) return String(good.texte);
        if (good) return String(good.label !== undefined ? good.label : good.value);
    }
    if (item.answerKind === 'point' && item.meta && item.meta.x !== undefined) {
        return `(${item.meta.x} ; ${item.meta.y})`;
    }
    // JAMAIS UNE RÉPONSE RANGÉE EN DONNÉES. Le Chat Géomètre range la sienne
    // en JSON, et l'indice l'imprimait telle quelle (Rémy : « l'indice est
    // complexe !!!! »). Un générateur qui range ainsi sa réponse doit dire
    // comment elle se lit (`reponseLisible`) ; à défaut, on ne montre rien
    // plutôt que du code.
    const brut = typeof item.answer === 'string' ? item.answer.trim() : item.answer;
    if (brut && typeof brut === 'object') return 'celle que montre la correction';
    if (typeof brut === 'string' && /^[[{]/.test(brut)) {
        try { JSON.parse(brut); return 'celle que montre la correction'; } catch (e) { /* du texte */ }
    }
    return String(item.answer);
}

// LES DEUX BOUTONS PORTENT DES DESSINS AU TRAIT, plus des émojis : 💡 et 🤝
// étaient les seuls émojis en couleur de l'écran d'exercice, à côté d'icônes
// au trait (balayage de décembre, ligne E8). Voir `js/ui/icones.js`.
export function hintBar(session) {
    const showMe = canShowMe(session);
    if (!session.hintsAvailable && !showMe) return '';
    return `<div class="hint-bar"><div class="hint-btns">
        ${session.hintsAvailable ? `<button type="button" class="btn-hint" data-hint>
            ${ampouleSvg(18, 'ico')} Un indice
        </button>` : ''}
        ${showMe ? `<button type="button" class="btn-hint btn-showme" data-showme>
            ${oeilSvg(18)} Montre-moi
        </button>` : ''}
    </div></div>`;
}

export function wireHint(container, session) {
    wireShowMe(container, session);
    const btn = container.querySelector('[data-hint]');
    if (!btn) return;
    // LE DESSIN DÉJÀ POSÉ, pour ne pas le reposer par-dessus lui-même. Voir
    // plus bas : le reposer effacerait ce que l'élève y a écrit.
    let deja = null;
    btn.onclick = () => {
        const h = session.hint();
        if (!h) { btn.disabled = true; btn.textContent = 'Plus d\'indice'; return; }
        // L'INDICE S'OUVRE EN CARTE, PAS SOUS LES BOUTONS.
        //
        // RÉMY, capture du pas à pas à l'appui : « quand l'indice apparaît en
        // dessous, on ne voit plus le haut. Je pense que l'indice ne doit
        // apparaître que dans la modale en popup. »
        //
        // Il a raison, et la mesure est dans sa capture : l'indice poussait la
        // colonne, le champ de saisie et les premières touches sortaient par
        // le haut — au moment précis où l'élève vient de demander de l'aide
        // pour écrire quelque chose. Une aide qui cache ce qu'elle explique ne
        // s'explique pas elle-même.
        //
        // « Montre-moi », lui, passait DÉJÀ par cette carte : les deux boutons
        // voisins se comportaient différemment sans que rien ne le dise.
        // Le dessin de l'indice y est accepté (Rémy : « pourquoi ne pas avoir
        // un petit schéma ? c'est souvent plus parlant ») ; il vient du
        // générateur, jamais de l'élève.
        const detail = { kind: 'hint', msg: h, schema: session.schemaIndice || null };
        document.dispatchEvent(new CustomEvent('game_feedback', { detail }));
        // PERSONNE POUR L'AFFICHER : on retombe sous les boutons plutôt que de
        // perdre l'indice. C'est le cas de l'aperçu des réglages et des bancs,
        // où la carte n'est pas montée — le contrat de `game_feedback` le dit
        // par `handled`.
        if (!detail.handled) {
            let box = container.querySelector('.hint-text');
            if (!box) {
                box = document.createElement('div');
                box.className = 'hint-text';
                box.setAttribute('role', 'status');
                btn.parentElement.parentElement.appendChild(box);
            }
            box.textContent = h;
            if (session.schemaIndice) {
                const dessin = document.createElement('div');
                dessin.className = 'hint-schema';
                dessin.innerHTML = session.schemaIndice;
                box.appendChild(dessin);
            }
        }
        // ── LE DESSIN RESTE SOUS L'ÉNONCÉ QUAND LA CARTE SE FERME ──────────
        //
        // RÉMY, capture à l'appui, deux fois en deux jours : « je ne vois pas
        // le schéma ».
        //
        // MESURÉ : le schéma EST dans la carte d'indice — 300 × 80 px, propre.
        // Mais la carte est MODALE : on la lit, on appuie sur « Merci ! », et
        // le dessin part avec elle. Il reste alors une question, deux boutons,
        // et plus rien à regarder — c'est-à-dire exactement ce qu'il décrit.
        //
        // UN TEXTE SE RETIENT, UN DESSIN SE REGARDE PENDANT QU'ON CALCULE. Sa
        // demande était « qqch de propre pour bien montrer » : montrer deux
        // secondes, ce n'est pas montrer. Le dessin se POSE donc sous l'énoncé
        // et y reste jusqu'à la question suivante — `container.innerHTML` est
        // réécrit à chaque rendu, il n'y a rien à nettoyer.
        //
        // ENTRE L'ÉNONCÉ ET LES PROPOSITIONS, et non à la fin : c'est la place
        // que `opts.context` occupe déjà pour les supports visuels, et c'est
        // là qu'on regarde avant de choisir.
        // ── ET C'EST CE DESSIN-LÀ QUI PORTE LES CASES, PAS LA CARTE ───────
        //
        // RÉMY, capture à l'appui : « petit bug quand on demande l'incide,
        // enlève le bouton shéma finalement ».
        //
        // CE QU'IL VOYAIT : ce dessin-ci, en pointillés morts, ET le même
        // dessin dans le panneau d'un bouton « Schéma », avec ses cases. Deux
        // fois la même figure, dont une seule répondait quand on écrivait
        // dedans. Le bouton est parti ; les cases sont restées, ici.
        //
        // `meta.schemaPose` EST UN AUTRE DESSIN QUE `session.schemaIndice`, et
        // c'est voulu : la carte d'indice est MODALE. Une case qu'elle
        // porterait s'effacerait dès « Merci ! » — on demanderait d'écrire
        // dans quelque chose qui va disparaître.
        const dessin = (session.current && session.current.meta
            && session.current.meta.schemaPose) || session.schemaIndice;
        if (dessin) {
            const ou = container.querySelector('.game-question');
            // UN ÉNONCÉ PEUT DIRE OÙ : dans la carte d'un problème type brevet, le
            // dessin va AVEC l'histoire, qui défile s'il le faut — posé dessous, il
            // repousserait la question sous le pavé.
            const place = container.querySelector('[data-schema-ici]');
            let pose = container.querySelector('.hint-schema--pose');
            if (!pose) {
                pose = document.createElement('div');
                pose.className = 'hint-schema hint-schema--pose';
                if (place) place.append(pose);
                else if (ou) ou.insertAdjacentElement('afterend', pose);
                else container.prepend(pose);
            }
            // ON REMPLACE, ON N'EMPILE PAS : un second indice qui dessine aussi
            // donnerait deux fois la même figure l'une sous l'autre. MAIS ON NE
            // RÉÉCRIT QUE SI LE DESSIN CHANGE : le réécrire viderait les cases,
            // et un second indice le ferait sans un mot.
            if (deja !== dessin) {
                deja = dessin;
                pose.innerHTML = dessin;
                // LES FRAPPES NE DOIVENT PAS ARRIVER À L'ACTIVITÉ : `bubbles`
                // écoute le clavier sur le conteneur, dont ce dessin est un
                // descendant. Sans la barrière, taper « 40 » dans une bulle
                // répondrait AUSSI à la question. Voir `activities/outils.js`.
                brancherCasesPosees(pose);
                if (place) pose.scrollIntoView({ block: 'nearest' });
            }
        }
        if (!session.hintsAvailable) { btn.disabled = true; btn.textContent = 'Plus d\'indice'; }
    };
}

/**
 * « Montre-moi » : révèle la réponse et son explication, sans répondre à la
 * place de l'élève — c'est encore lui qui clique, tape ou place. L'usage est
 * tracé comme une aide (gratuite en apprentissage).
 *
 * Deux réglages pour les activités où « la réponse » n'est pas le bon secours :
 *   - `message(item)` remplace le texte. Sur le rapporteur, annoncer « la
 *     réponse est 20 » ne sert à rien — l'énoncé la donne déjà — alors que
 *     montrer le GESTE, puis inviter à lire la graduation, est tout l'exercice.
 *   - `enPage` affiche ce texte SOUS les commandes plutôt qu'en carte posée
 *     sur le plateau : une aide qui recouvre l'animation qu'elle commente ne
 *     s'explique pas elle-même.
 *
 * @param {{highlight?:()=>void, message?:(item:Object)=>string, enPage?:boolean}} [opts]
 */
export function wireShowMe(container, session, opts = {}) {
    const btn = container.querySelector('[data-showme]');
    if (!btn) return;

    /**
     * @param {string} msg     ce qu'on dit
     * @param {string} detail  l'explication longue, lue au rythme de l'élève
     * @param {string} dessin  un DESSIN de la réponse, quand le texte ne suffit
     *   pas. RÉMY, 3 novembre : « dans la réponse montre moi donner la fraction
     *   sous forme de fraction colonne ». « La réponse est 5|10 » n'est pas une
     *   fraction, c'est un couple de nombres avec une barre verticale entre
     *   eux — et l'élève, lui, doit écrire un nombre AU-DESSUS d'un autre.
     *   Le générateur fournit le dessin par `meta.schemaReponse` ; la carte
     *   d'indice sait déjà en afficher un, c'est le même chemin.
     */
    const dire = (msg, detail, dessin) => {
        if (opts.enPage) {
            let box = container.querySelector('.hint-text');
            if (!box) {
                box = document.createElement('div');
                box.className = 'hint-text';
                box.setAttribute('role', 'status');
                btn.parentElement.parentElement.appendChild(box);
            }
            box.textContent = msg;
            if (dessin) {
                const d = document.createElement('div');
                d.className = 'hint-schema';
                d.innerHTML = dessin;
                box.appendChild(d);
            }
        } else {
            document.dispatchEvent(new CustomEvent('game_feedback', {
                detail: {
                    kind: 'hint', msg, misconception: detail || null,
                    schema: dessin || null
                }
            }));
        }
    };

    // DEUX APPUIS, ET LE PREMIER N'EST PAS LA RÉPONSE.
    //
    // Rémy : « le problème du montre-moi est qu'il donne toujours la réponse. »
    //
    // Il a raison, et le défaut était dans le principe même du bouton : un
    // élève bloqué et un élève pressé appuyaient sur le même bouton et
    // recevaient la même chose — le résultat, tout de suite. Rien n'était
    // demandé entre les deux, donc le chemin le plus court pour finir
    // l'exercice passait par ce bouton, à chaque question.
    //
    // Le premier appui montre donc COMMENT ON FAIT sur cette question-là — le
    // dernier indice, celui que le générateur a écrit comme l'aide la plus
    // explicite avant le résultat. Le bouton change alors de nom et dit
    // franchement ce qu'il fera ensuite : « Donne-moi la réponse ». Rien n'est
    // retiré à personne — on est en mode apprentissage, la réponse reste à un
    // appui — mais elle devient un choix, et non le comportement par défaut.
    //
    // Le module de l'aide (`ui/aideExercice.js`) dit déjà la même chose de son
    // exemple : « un exemple entièrement affiché est une correction : on la
    // lit, on ne la cherche pas ».
    //
    // CERTAINES ACTIVITÉS N'ONT PAS DE PREMIÈRE MARCHE, et il ne faut pas leur
    // en inventer une : quand le jeu passe son propre `message` (le rapporteur
    // POSE l'outil au lieu d'annoncer une mesure), ce message EST déjà la
    // méthode, et un appui suffit.
    const methode = () => {
        if (opts.message) return null;
        const hints = (session.current && session.current.hints) || [];
        // Le dernier indice, sauf s'il se contente d'annoncer la réponse — ce
        // qui ferait deux appuis pour le même résultat.
        for (let i = hints.length - 1; i >= 0; i--) {
            const h = String(hints[i] || '').trim();
            if (h && !donneLaReponse(h, session.current)) return h;
        }
        return null;
    };

    let montre = false;
    btn.onclick = () => {
        const item = session.current;
        if (!item || session.locked) return;
        state.noteHintUsed();

        if (!montre) {
            const m = methode();
            if (m) {
                montre = true;
                btn.innerHTML = '<span aria-hidden="true">🤝</span> Donne-moi la réponse';
                // La méthode vaut tous les indices : on ne rejoue pas
                // l'escalier après l'avoir sauté.
                session.hintIndex = Math.max(session.hintIndex, (item.hints || []).length);
                dire(m, null);
                // PAS DE `highlight` ICI : sur un QCM, il allume la bonne case.
                // Montrer la méthode ET désigner la réponse du doigt serait
                // exactement le bouton qu'on vient de corriger.
                return;
            }
        }

        btn.disabled = true;
        // Révéler vaut tous les indices : en entraînement, les points de la
        // question s'en ressentent ; en apprentissage (pénalité nulle), non.
        session.hintIndex = Math.max(session.hintIndex, (item.hints || []).length, 2);
        const msg = opts.message
            ? opts.message(item)
            : `La réponse est « ${answerLabelOf(item)} ». À toi de la jouer !`;
        dire(msg, item.explanation || null,
            (item.meta && item.meta.schemaReponse) || null);
        if (opts.highlight) opts.highlight();
    };
}

/**
 * Cet indice-là annonce-t-il simplement le résultat ?
 *
 * Plusieurs générateurs finissent leur escalier par « Ces deux angles sont
 * supplémentaires. » ou « Le calcul : 12 ÷ 4 = 3. » — c'est un dernier recours
 * légitime dans l'escalier des indices, mais ce n'est pas une MÉTHODE : le
 * proposer au premier appui de « Montre-moi » ferait deux boutons pour la même
 * chose. On le reconnaît à ce qu'il porte la réponse et presque rien d'autre.
 */
function donneLaReponse(texte, item) {
    if (!item) return false;
    const rep = answerLabelOf(item).trim();
    if (!rep || rep.length > 40) return false;
    const nu = (v) => String(v).toLowerCase().replace(/\s+/g, ' ').trim();
    if (!nu(texte).includes(nu(rep))) return false;
    // Il la contient : reste à savoir s'il ne fait QUE la contenir. Un indice
    // qui explique en quarante mots et cite la réponse au passage reste une
    // méthode ; une phrase de dix mots construite autour d'elle n'en est pas.
    return nu(texte).length <= nu(rep).length + 45;
}

function escapeAttr(v) {
    return String(v).replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

/** Le texte visible d'un libellé, balises et espaces multiples retirés. */
function texteNu(label) {
    return String(label).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Un libellé assez long pour qu'une bulle ronde ne convienne plus.
 *
 * Deux critères, parce qu'ils ne disent pas la même chose : au-delà de neuf
 * caractères, ça ne tient plus dans un rond ; et dès qu'il y a un espace, on
 * lit une PHRASE — « 17 billes » — qui appelle un rectangle, même courte.
 */
/**
 * Une bulle ronde tient « 42 », pas « 12 345 ».
 *
 * Le seuil se déduit de la mise en page : quatre bulles sur une ligne font
 * environ soixante-quinze pixels de large sur un téléphone, soit cinq
 * caractères lisibles. Au-delà, on passe aux cartes rectangulaires posées deux
 * par deux — c'est la règle convenue, et elle vaut aussi pour les nombres, pas
 * seulement pour les phrases.
 */
/**
 * UNE FRACTION EMPILÉE N'EST PAS UNE PHRASE. Écrite en colonne, « 17/10 »
 * occupe deux étages et pas dix caractères — mais le texte nu de son balisage
 * donne « 17 10 », espace compris, et la règle du dessus la classait avec « 17
 * billes rouges ». Les quatre propositions d'une addition de fractions
 * partaient alors en cartes, une par ligne sur un téléphone étroit : Rémy les
 * voulait sur la même ligne, et elles y tiennent très bien. Ce sont ses deux
 * étages, pris séparément, qui disent si elle entre dans un rond.
 */
const FRACTION_SEULE = /^\s*<span class="fraction">\s*<span class="fraction-num">([^<]*)<\/span>\s*<span class="fraction-den">([^<]*)<\/span>\s*<\/span>\s*$/;
function fractionSeule(label) {
    const m = FRACTION_SEULE.exec(String(label));
    return m ? { num: m[1].trim(), den: m[2].trim() } : null;
}

function estLong(label) {
    const f = fractionSeule(label);
    if (f) return f.num.length > 3 || f.den.length > 3;
    const t = texteNu(label);
    return t.length > 5 || /\s/.test(t);
}

/** Classe de taille selon la longueur du libellé (balises HTML exclues). */
function lengthClass(label) {
    // Une fraction se mesure à son étage le plus large, pas à la somme des deux.
    const f = fractionSeule(label);
    const n = f ? Math.max(f.num.length, f.den.length)
        : String(label).replace(/<[^>]*>/g, '').replace(/\s/g, '').length;
    // `choice--frac` prévient la mise en page qu'il y a deux étages à loger :
    // une fraction se règle sur la HAUTEUR disponible, pas sur sa longueur.
    const frac = f ? 'choice--frac ' : '';
    if (n >= 8) return frac + 'choice--xxl';
    if (n >= 6) return frac + 'choice--xl';
    if (n >= 4) return frac + 'choice--l';
    return frac.trim();
}

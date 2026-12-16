// LE PLATEAU DES NOMBRES — l'écran, et le mode démo.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY : « on est sur un plateau avec des nombres aux extrémités et on
// fonctionne par équipe, et sur le plateau chaque joueur porte un chiffre (qui
// peut changer) exemple un joueur de l'équipe rouge porte 7 et un autre 8 et il
// y a un 56 sur le plateau et il faut qu'il se retrouve pour prendre le 56 (on
// peut aussi faire cela pour l'addition). Si c'est un rouge et un bleu qui se
// rejoignent les points sont partagés. »
//
// Puis : « et j'aimerai bien un mode démo ».
//
// Puis, en voyant la première version : « je voyais plus les joueurs comme des
// ronds qui se déplacent librement pas case par case et quand on recouvre un
// carré, le carré s'éclaire ».
//
// ── DES RONDS LIBRES, ET POURQUOI IL A RAISON ─────────────────────────────
//
// Un déplacement de case en case fait du jeu une suite de tours : on attend son
// pas, on compte les cases, et deux élèves qui se cherchent se croisent par
// à-coups. Des ronds libres font de la RENCONTRE le geste central — on se voit
// venir, on ajuste, on se rejoint. C'est exactement ce que son jeu demande, et
// c'est la différence entre un damier et un terrain.
//
// D'où l'architecture de cet écran : la grille des carrés est un DÉCOR fixe,
// les ronds vivent au-dessus en position absolue, et une boucle d'animation
// les avance au temps écoulé. Les carrés s'éclairent quand un rond les
// recouvre.
//
// ── LE MODE DÉMO N'EST PAS UN CONFORT, C'EST LA CONDITION ─────────────────
//
// Un jeu à trente ne se regarde pas tout seul. Sans robots, Rémy ne peut PAS
// voir son propre jeu avant de le lancer devant une classe — et une règle de
// jeu se juge en jouant, pas en lisant. Les pions de l'ordinateur ne trichent
// pas : ils lisent le plateau par les mêmes fonctions que l'élève.
//
// ── CET ÉCRAN NE DÉCIDE AUCUNE RÈGLE ──────────────────────────────────────
//
// Qui prend quoi, avec qui, pour combien : tout vient de `core/plateau.js`, qui
// est pur et éprouvé sans navigateur. Ce fichier dessine, écoute les doigts et
// les touches, et fait tourner une horloge.

import {
    NOMBRES, RAYON, VITESSE, dessinerLePlateau, placeDeDepart, avancer, caseSous,
    cibleEn, cibleSous, quiPrend, repartirLesPoints, decompositions, coupDuRobot,
    nombresUtiles, coutDeLErreur, scoreApresPenalite, cleDesTirages, positionGlissee
} from '../core/plateau.js';
import { makeRng, shortId } from '../core/ids.js';
import { afficherEnColonnes } from '../core/maths/fractionColonne.js';

/**
 * LES DEUX ÉQUIPES, ET CE SONT CELLES DU DÉFI.
 *
 * Rémy a dit « un rouge et un bleu ». J'ai gardé Bleus et Orange : un élève est
 * déjà dans l'une des deux pour le défi de la classe, et changer de couleur
 * d'un jeu à l'autre lui ferait apprendre deux appartenances au lieu d'une.
 * L'orange et le rouge se ressemblent assez pour que la phrase de Rémy reste
 * vraie à l'écran.
 */
export const COULEURS = ['Les Bleus', 'Les Orange'];

/** La vitesse d'un pion tenu par l'ordinateur : un peu moins vif qu'un élève. */
const VITESSE_ROBOT = VITESSE * 0.78;

const echapper = (s) => String(s === undefined || s === null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/**
 * UNE QUESTION DONT LA RÉPONSE EST CE NOMBRE-LÀ.
 *
 * C'est le style de jeu « en répondant », et c'est celui où les maths coûtent
 * quelque chose : pour devenir un 8, il faut trouver 8. L'élève regarde le
 * plateau, décide ce qu'il veut devenir, PUIS le mérite.
 *
 * LA QUESTION EST L'OPÉRATION INVERSE DE CELLE DU PLATEAU : sur un plateau de
 * multiplication on demande une division. C'est exactement le geste que l'élève
 * vient de faire dans sa tête pour décomposer le 56 — on le lui fait écrire.
 */
export function questionPourDevenir(nombre, operation, rng) {
    const autre = rng.pick(NOMBRES);
    return operation === '+'
        ? { texte: `${nombre + autre} − ${autre} = ?`, reponse: nombre }
        : { texte: `${nombre * autre} ÷ ${autre} = ?`, reponse: nombre };
}

/**
 * LES JETONS POSÉS AU SOL — le style « on ramasse les nombres ».
 *
 * Ils ne tombent jamais sur un carré à prendre : un jeton sous le 56 ferait
 * changer de nombre au moment précis où l'on vient prendre, et la prise
 * échouerait sans que personne ne comprenne pourquoi.
 */
export function semerDesJetons(plateau, combien, rng) {
    const jetons = [];
    for (let essai = 0; essai < 300 && jetons.length < combien; essai++) {
        const x = rng.int(0, plateau.largeur - 1);
        const y = rng.int(0, plateau.hauteur - 1);
        if (cibleEn(plateau, x, y)) continue;
        if (jetons.some(j => j.x === x && j.y === y)) continue;
        jetons.push({ x, y, nombre: rng.pick(NOMBRES) });
    }
    return jetons;
}

/**
 * OUVRE UNE PARTIE — en démo (avec des robots) ou pour de vrai.
 *
 * @param {object} o
 * @param {HTMLElement} [o.hote] où poser l'écran ; par défaut un voile plein écran
 * @param {string} [o.graine] la même graine donne le même plateau
 * @param {'×'|'+'} [o.operation]
 * @param {'question'|'jetons'|'libre'} [o.style] comment on change de nombre
 * @param {{tables?:number[], mini?:number}} [o.quoi] sur quoi on joue — une
 *   table, plusieurs, ou une plage de valeurs. Rémy : « Choisir ce qu'on
 *   travaille ». Vide veut dire « toutes les tables ».
 * @param {number} [o.robots] combien de pions tenus par l'ordinateur. EN
 *   RÉSEAU, où il n'y en a aucun, ce nombre dit combien d'élèves on attend :
 *   c'est lui qui donne la TAILLE du terrain, et elle doit être la même pour
 *   les trente — elle se calcule donc du nombre d'élèves de la classe, et
 *   jamais de qui s'est déjà connecté.
 * @param {object} [o.lien] le fil ouvert par `core/jeuDistant.js`. S'il est
 *   là, la partie est jouée par une vraie classe : pas de pions de
 *   l'ordinateur, les prises sont RÉCLAMÉES au serveur, et les scores
 *   descendent de lui.
 * @param {0|1} [o.monEquipe] mon équipe, telle que le serveur l'a répartie
 * @param {string} [o.monId] mon identifiant d'élève — pour me reconnaître
 *   dans la liste des pions que le serveur renvoie
 * @param {number} [o.secondes] la durée de la partie
 * @param {boolean} [o.noms] écrire le prénom sous chaque rond
 * @param {'aucune'|'fige'|'points'|'deux'} [o.penalite] ce que coûte une erreur
 * @param {function} [o.surLaFin] appelée avec les scores quand le temps tombe
 */
export function ouvrirLePlateau(o = {}) {
    const graine = o.graine || shortId(6);
    const operation = o.operation === '+' ? '+' : '×';
    const style = ['question', 'jetons', 'libre'].includes(o.style) ? o.style : 'question';
    const combienDeRobots = Math.max(0, Math.min(40, Math.round(o.robots ?? 11)));
    const secondes = Math.max(20, Math.round(o.secondes || 120));
    const quoi = o.quoi || {};
    // LES PRÉNOMS SOUS LES RONDS. Rémy : « Il faudrait une option pour les
    // prénoms ». C'est une OPTION et non un réglage par défaut, parce qu'elle
    // pose la question qu'il avait lui-même tranchée pour le podium du défi :
    // écrire trente prénoms au tableau, c'est désigner celui qui ne prend rien.
    // Ici, en revanche, elle répond à la vraie difficulté du jeu — trouver QUI
    // porte le 8 parmi trente pastilles.
    const avecNoms = !!o.noms;
    const penalite = coutDeLErreur(o.penalite);
    // ── EN RÉSEAU, OU CONTRE DES PIONS DE L'ORDINATEUR ───────────────────
    //
    // UN SEUL ÉCRAN POUR LES DEUX, et c'est une décision. Rémy voit en
    // démonstration EXACTEMENT le jeu que sa classe va jouer : le même terrain,
    // les mêmes règles de prise, la même pénalité. Deux écrans séparés auraient
    // fini par ne plus montrer la même chose, et la démo aurait menti — ce
    // dépôt a déjà payé cette leçon sur les règles réécrites en PHP.
    //
    // CE QUI CHANGE QUAND `o.lien` EST LÀ, ET RIEN D'AUTRE :
    //   · aucun pion de l'ordinateur — les vingt-neuf autres sont de vrais
    //     élèves, et ils arrivent par le battement ;
    //   · une prise n'est pas ENCAISSÉE mais RÉCLAMÉE : le serveur dit qui est
    //     arrivé le premier, et l'écran ATTEND sa réponse avant d'éteindre ;
    //   · les scores et l'horloge descendent du serveur, et ne se comptent
    //     plus ici.
    const lien = o.lien || null;
    // LE PROFESSEUR REGARDE. Rémy : « il faut que je puisse voir la partie ».
    // Même écran, même terrain, mêmes prises que sur les tablettes — mais
    // SON rond n'existe pas : il est posé hors du terrain, invisible, et rien
    // ne le déplace. Il ne prend donc rien et ne gêne personne.
    const spectateur = !!o.spectateur;
    const pionsDeLOrdinateur = lien ? 0 : combienDeRobots;
    // CE QUE J'AI FAIT PERDRE À MON ÉQUIPE, cumulé depuis le début. On envoie
    // le CUMUL et non l'erreur du moment : le serveur garde le plus grand des
    // deux, donc un battement perdu dans le réseau n'efface pas la punition.
    let malusCumule = 0;
    // MES TIRAGES, PAS CEUX DE LA CLASSE — voir `cleDesTirages` : avec la
    // graine seule, trente ardoises portaient toutes le même 5.
    const rng = makeRng(cleDesTirages(graine, lien && o.monId ? o.monId : null));
    const plateau = dessinerLePlateau({
        graine, operation, quoi,
        // LE PLATEAU GRANDIT AVEC LA CLASSE. Trente ronds sur douze cases de
        // large se marcheraient dessus — on ne verrait plus que des tas.
        largeur: Math.max(12, Math.min(18, 10 + Math.ceil((combienDeRobots + 1) / 4))),
        hauteur: 8,
        combien: Math.max(6, Math.min(16, 6 + Math.round((combienDeRobots + 1) / 3)))
    });

    // ── LES PIONS ────────────────────────────────────────────────────────
    //
    // LE JOUEUR HUMAIN EST LE PREMIER DES BLEUS, et les robots se partagent le
    // reste une ligne sur deux — exactement comme le serveur partagera la vraie
    // classe (`equipeDeLEleve`). La démo montre donc la MÊME répartition que la
    // partie réelle, et non une mise en scène.
    // LES NOMBRES DE DÉPART SE TIRENT PARMI CEUX QUI SERVENT ICI. Sur un
    // plateau de la table de 7, démarrer avec un 5 n'ouvre rien : la partie
    // commencerait par trente changements de nombre avant le premier geste.
    const utiles = nombresUtiles(plateau);
    const pions = [];
    const compteurs = [0, 0];
    const ajouter = (nom, robot, equipeImposee, rangImpose) => {
        const equipe = equipeImposee === 0 || equipeImposee === 1
            ? equipeImposee : pions.length % 2;
        const rang = Number.isInteger(rangImpose) ? rangImpose : compteurs[equipe]++;
        const place = placeDeDepart(plateau, equipe, rang);
        pions.push({
            id: shortId(6), nom, equipe, robot,
            x: place.x, y: place.y, nombre: rng.pick(utiles),
            depuis: Date.now(), vise: null, el: null
        });
    };
    // ── OÙ JE DÉMARRE, EN RÉSEAU ─────────────────────────────────────────
    //
    // CHAQUE ARDOISE SE CROIT PREMIÈRE DE SON ÉQUIPE : elle ne connaît pas
    // encore les autres au moment où elle se place. Quinze Bleus démarreraient
    // donc sur la MÊME case, empilés, et deux d'entre eux pourraient prendre un
    // nombre sans avoir fait un geste. Le rang se tire donc de mon identifiant
    // d'élève — stable d'un rechargement à l'autre, et dispersé.
    const monRang = lien && o.monId
        ? makeRng(`place-${o.monId}`).int(0, plateau.hauteur * 2 - 1) : undefined;
    ajouter(o.nom || 'Toi', false, lien ? (o.monEquipe === 1 ? 1 : 0) : undefined, monRang);
    const moi = pions[0];
    if (lien && o.monId) moi.id = o.monId;
    if (spectateur) { moi.id = '__professeur__'; moi.x = -50; moi.y = -50; }
    for (let i = 0; i < pionsDeLOrdinateur; i++) ajouter(`Pion ${i + 1}`, true);

    let jetons = style === 'jetons' ? semerDesJetons(plateau, 14, rng) : [];
    const prises = [];
    const dejaPris = new Set();
    const scores = [0, 0];
    let fini = false;
    let question = null;
    // ── CE QUE LE PROFESSEUR POSE DANS LA PARTIE ─────────────────────────
    //
    // Rémy : « un jeu où je vois les joueurs et où je peux intervenir,
    // déposer des bonus, poser des questions ». Tout descend du serveur
    // (`intervenirDansLeJeu`) : un bonus vit tant que personne ne l'a
    // ramassé, une question éclair tant que son compte à rebours court.
    let bonus = [];
    let signatureDesBonus = '';
    const bonusReclames = new Set();
    let eclair = null;
    // CE QU'ON A RÉPONDU À CHAQUE QUESTION : « envoyée », puis le verdict du
    // serveur. Et celles qu'on a refermées, pour qu'un battement en retard ne
    // les rouvre pas pendant les secondes où le serveur les montre encore.
    const reponsesEclair = new Map();
    const eclairsFermes = new Set();
    // LES QUESTIONS VUES PAR LE PROFESSEUR : qui a répondu, qui a trouvé.
    let eclairsVus = [];
    // LE GEL EN COURS, s'il y en a un : quelle équipe, jusqu'à quand.
    let gel = null;
    // CE QUE LE PROFESSEUR POSE EN TOUCHANT UNE CASE : une étoile ou un gel.
    let sorteDuBonus = 'points';

    // ── L'ÉCRAN ──────────────────────────────────────────────────────────
    const voile = document.createElement('div');
    // ── DANS UN CADRE, OU PAR-DESSUS TOUT L'ÉCRAN ────────────────────────
    //
    // RÉMY : « j'aimerai bien avoir les jeux plateaux dispo/demo dans les
    // derniers jeux ». Le jeu devient donc un exercice du catalogue, et un
    // exercice du catalogue vit DANS le cadre du meneur, qui porte déjà son
    // entête, son bouton pour sortir et sa barre d'auteur.
    //
    // UN VOILE `position: fixed` DANS UN CADRE RECOUVRE TOUT, et cache ce
    // cadre-là : l'élève n'a plus de quoi sortir, et le professeur n'a plus sa
    // barre. On garde donc le voile plein écran pour le lancement en classe —
    // là, il DOIT prendre l'écran — et on le pose dans le flux quand on nous
    // donne un hôte.
    voile.className = `pdn-voile${o.hote ? ' pdn-voile--cadre' : ''}`;
    voile.innerHTML = `
        <div class="pdn-carte">
            <div class="pdn-haut">
                <div class="pdn-eq pdn-eq--0"><span>${echapper(COULEURS[0])}</span>
                    <b data-score0>0</b></div>
                <div class="pdn-temps"><b data-reste>${secondes}</b> s</div>
                <div class="pdn-eq pdn-eq--1"><span>${echapper(COULEURS[1])}</span>
                    <b data-score1>0</b></div>
                <button type="button" class="pdn-sortir" data-sortir
                    aria-label="Fermer le plateau">×</button>
            </div>
            <!-- LE TERRAIN : la grille des carrés est un DÉCOR FIXE, et les
                 ronds vivent au-dessus. C'est ce qui permet un déplacement
                 libre — un pion rangé DANS une case ne pourrait être qu'au
                 centre d'une case. -->
            <div class="pdn-terrain" data-terrain>
                <div class="pdn-grille" data-grille role="img"
                     aria-label="Le plateau des nombres"></div>
                <div class="pdn-pions" data-pions></div>
            </div>
            <!-- CE QU'IL FAUT POUR PRENDRE LE CARRÉ QU'ON RECOUVRE. C'est le
                 moment d'enseignement du jeu : « 56 — il manque un 8 » est une
                 décomposition lue à voix haute par l'écran. -->
            <div class="pdn-dit" data-dit></div>
            <!-- LA QUESTION ÉCLAIR DU PROFESSEUR, au-dessus de la manette :
                 on la lit sans quitter le terrain des yeux. -->
            <div class="pdn-eclair" data-eclair hidden></div>
            <!-- LE GEL EN COURS, dit en mots : un élève figé sans explication
                 croit l'application cassée. -->
            <div class="pdn-gel" data-gel hidden></div>
            <!-- ET, CHEZ LE PROFESSEUR, CE QU'IL PEUT Y FAIRE. -->
            <div class="pdn-prof" data-prof hidden>
                <span class="pdn-prof-aide">Touchez une case pour y poser&nbsp;:</span>
                <span class="pdn-prof-sortes" role="group" aria-label="Ce qu'on pose">
                    <button type="button" class="pdn-prof-sorte pdn-prof-sorte--actif"
                        data-sorte="points" aria-pressed="true">★ +20</button>
                    <button type="button" class="pdn-prof-sorte" data-sorte="gel"
                        aria-pressed="false" title="Celui qui le ramasse fige l'équipe d'en face"
                        >❄ Gel</button>
                </span>
                <button type="button" class="pdn-prof-btn" data-eclair-poser
                    >⚡ Question éclair</button>
                <div class="pdn-prof-eclair" data-prof-eclair></div>
            </div>
            <div class="pdn-bas">
                <div class="pdn-moi">tu portes <b data-monnombre>?</b></div>
                <div class="pdn-devenir" data-devenir></div>
                <div class="pdn-manette" data-manette>
                    <button type="button" data-dir="haut" aria-label="Monter">▲</button>
                    <div>
                        <button type="button" data-dir="gauche" aria-label="Aller à gauche">◀</button>
                        <button type="button" data-dir="bas" aria-label="Descendre">▼</button>
                        <button type="button" data-dir="droite" aria-label="Aller à droite">▶</button>
                    </div>
                </div>
            </div>
        </div>`;
    (o.hote || document.body).appendChild(voile);
    const el = (s) => voile.querySelector(s);
    const terrain = el('[data-terrain]');
    const grille = el('[data-grille]');
    const zonePions = el('[data-pions]');
    for (const e of [terrain, grille]) {
        e.style.setProperty('--pdn-colonnes', String(plateau.largeur));
        e.style.setProperty('--pdn-lignes', String(plateau.hauteur));
    }

    /* ─────────────────────────── LE DÉCOR ───────────────────────────── */

    // LES CARRÉS SONT CRÉÉS UNE FOIS, PUIS SEULEMENT RALLUMÉS OU ÉTEINTS.
    // Reconstruire la grille à chaque image rallumerait les transitions CSS de
    // tous les carrés soixante fois par seconde : le plateau clignoterait.
    const cases = [];
    for (let y = 0; y < plateau.hauteur; y++) {
        for (let x = 0; x < plateau.largeur; x++) {
            const c = document.createElement('div');
            c.className = 'pdn-case';
            c.dataset.x = String(x);
            c.dataset.y = String(y);
            grille.appendChild(c);
            cases.push(c);
        }
    }
    const caseEn = (x, y) => cases[y * plateau.largeur + x];

    /** Repeint ce qui ne change pas à chaque image : les valeurs et les jetons. */
    const peindreLeDecor = () => {
        for (const c of cases) {
            c.className = 'pdn-case';
            c.innerHTML = '';
        }
        for (const cible of plateau.cibles) {
            if (dejaPris.has(cible.i)) continue;
            const c = caseEn(cible.x, cible.y);
            c.classList.add('pdn-case--cible');
            c.innerHTML = `<span class="pdn-valeur">${cible.valeur}</span>`;
        }
        for (const j of jetons) {
            const c = caseEn(j.x, j.y);
            c.classList.add('pdn-case--jeton');
            c.innerHTML += `<span class="pdn-jeton">${j.nombre}</span>`;
        }
        // LES BONUS DU PROFESSEUR, par-dessus le reste de la case : une étoile
        // posée sur un 56 se voit, et le 56 reste lisible à côté.
        for (const b of bonus) {
            if (b.x < 0 || b.y < 0 || b.x >= plateau.largeur || b.y >= plateau.hauteur) continue;
            const c = caseEn(b.x, b.y);
            c.classList.add(b.sorte === 'gel' ? 'pdn-case--gel' : 'pdn-case--bonus');
            c.insertAdjacentHTML('beforeend', b.sorte === 'gel'
                ? `<span class="pdn-bonus pdn-bonus--gel" title="Gel : l'équipe d'en face est figée">❄<small>${b.valeur}&nbsp;s</small></span>`
                : `<span class="pdn-bonus" title="Bonus du professeur">★<small>+${b.valeur}</small></span>`);
        }
    };

    // UN ROND PAR PION, CRÉÉ UNE FOIS : ensuite on ne bouge que sa position.
    //
    // C'EST UNE FONCTION ET NON UNE BOUCLE, parce qu'en réseau les pions
    // ARRIVENT : un élève qui ouvre sa tablette en retard n'existait pas quand
    // l'écran s'est dessiné, et il doit pouvoir pousser son rond ensuite.
    const creerLeRond = (p) => {
        const d = document.createElement('div');
        d.className = `pdn-pion pdn-pion--${p.equipe}${p === moi ? ' pdn-pion--moi' : ''}`;
        d.title = p.nom;
        // LE NOMBRE RESTE DANS LE ROND, LE PRÉNOM VA DESSOUS. Le nombre est ce
        // qui décide la prise : il ne doit jamais céder sa place. Le prénom
        // n'est qu'une aide pour s'appeler.
        d.innerHTML = '<span class="pdn-nb-pion" data-nb></span>'
            + (avecNoms ? `<span class="pdn-nom">${echapper(p.nom)}</span>` : '');
        zonePions.appendChild(d);
        p.el = d;
        p.elNb = d.querySelector('[data-nb]');
    };
    for (const p of pions) creerLeRond(p);
    if (spectateur) {
        moi.el.style.display = 'none';
        voile.classList.add('pdn-voile--spectateur');
        // LES GESTES DU PROFESSEUR n'apparaissent que si quelqu'un les écoute.
        if (o.surLaCase || o.surLEclair) {
            el('[data-prof]').hidden = false;
            el('[data-eclair-poser]').onclick = () => { if (o.surLEclair) o.surLEclair(); };
            voile.querySelectorAll('[data-sorte]').forEach((b) => {
                b.onclick = () => {
                    sorteDuBonus = b.dataset.sorte === 'gel' ? 'gel' : 'points';
                    voile.querySelectorAll('[data-sorte]').forEach((x) => {
                        const actif = x === b;
                        x.classList.toggle('pdn-prof-sorte--actif', actif);
                        x.setAttribute('aria-pressed', actif ? 'true' : 'false');
                    });
                };
            });
        }
    }

    /* ────────────────────────── LA BOUCLE ───────────────────────────── */

    /** Ce qu'il manque pour prendre ce carré, vu d'ici. */
    const ceQuilManque = (cible) => {
        const portes = pions.filter((p) => {
            const c = caseSous(p.x, p.y);
            return c.x === cible.x && c.y === cible.y;
        }).map(p => p.nombre);
        let meilleur = null;
        for (const v of decompositions(cible.valeur, operation)) {
            const reste = [...v];
            for (const n of portes) {
                const k = reste.indexOf(n);
                if (k >= 0) reste.splice(k, 1);
            }
            if (!meilleur || reste.length < meilleur.length) meilleur = reste;
        }
        return meilleur || [];
    };

    // LES CARRÉS ALLUMÉS, GARDÉS D'UNE IMAGE À L'AUTRE. On ne touche au DOM que
    // lorsqu'un carré CHANGE d'état : rallumer trente carrés soixante fois par
    // seconde ferait vibrer la page sur une tablette.
    let allumes = new Set();
    const rallumer = () => {
        const maintenant = new Set();
        for (const p of pions) {
            const c = caseSous(p.x, p.y);
            if (c.x < 0 || c.y < 0 || c.x >= plateau.largeur || c.y >= plateau.hauteur) continue;
            maintenant.add(c.y * plateau.largeur + c.x);
        }
        for (const k of allumes) {
            if (!maintenant.has(k)) cases[k].classList.remove('pdn-case--allumee');
        }
        for (const k of maintenant) {
            if (!allumes.has(k)) cases[k].classList.add('pdn-case--allumee');
        }
        allumes = maintenant;
    };

    const placerLesPions = () => {
        const maintenant = Date.now();
        for (const p of pions) {
            // UN PION DISTANT SE DESSINE EN GLISSANT ; le mien et ceux de
            // l'ordinateur sont déjà calculés à chaque image.
            const ou = p.distant && p.vue
                ? positionGlissee(p.vue, p, maintenant - (p.recuLe || maintenant), p.duree || 1000)
                : p;
            p.el.style.left = `${(ou.x / plateau.largeur) * 100}%`;
            p.el.style.top = `${(ou.y / plateau.hauteur) * 100}%`;
            if (p.elNb.textContent !== String(p.nombre)) {
                p.elNb.textContent = String(p.nombre);
            }
            // LE ROND FIGÉ SE VOIT DU FOND DE LA CLASSE : gris, immobile, le
            // temps de la pénalité. C'est toute la lisibilité de ce réglage.
            p.el.classList.toggle('pdn-pion--fige', p.figeJusqua > Date.now());
        }
    };

    const direCeQuOnVoit = () => {
        el('[data-monnombre]').textContent = String(moi.nombre);
        el('[data-score0]').textContent = String(scores[0]);
        el('[data-score1]').textContent = String(scores[1]);
        const dit = el('[data-dit]');
        if (fini) return;
        if (spectateur) {
            const enJeu = pions.filter(p => p !== moi).length;
            dit.className = 'pdn-dit';
            dit.textContent = `Vue du professeur — ${enJeu} élève${enJeu > 1 ? 's' : ''} sur le terrain, `
                + `${prises.length} nombre${prises.length > 1 ? 's' : ''} pris.`;
            return;
        }
        const sous = cibleSous(plateau, moi.x, moi.y);
        if (!sous || dejaPris.has(sous.i)) {
            dit.className = 'pdn-dit';
            dit.textContent = 'Va sur un nombre, et retrouves-y quelqu\'un.';
            return;
        }
        const manque = ceQuilManque(sous);
        dit.className = 'pdn-dit pdn-dit--sur';
        dit.innerHTML = manque.length === 0
            ? `<b>${sous.valeur}</b> — c'est bon, ça part !`
            : `<b>${sous.valeur}</b> — il manque ${manque.map(n =>
                `<span class="pdn-manque">${n}</span>`).join(' et ')}`;
    };

    /**
     * UN CARRÉ RECOUVERT PAR ASSEZ DE MONDE SE PREND.
     *
     * ON NE DEMANDE PAS À `core/plateau.js` DE TENIR LE JEU, seulement de
     * trancher. L'arbitrage est le sien ; la conséquence — éteindre le carré,
     * compter les points, annoncer — appartient à l'écran.
     */
    const verifierLesPrises = () => {
        if (fini) return;
        // UN BONUS SE RAMASSE EN PASSANT DESSUS, seul — c'est le serveur qui dit
        // si l'on est arrivé le premier, et combien il vaut.
        if (lien && !spectateur && bonus.length) {
            const c = caseSous(moi.x, moi.y);
            for (const b of bonus) {
                if (b.x !== c.x || b.y !== c.y || bonusReclames.has(b.id)) continue;
                bonusReclames.add(b.id);
                lien.reclamer(`b:${b.id}`, moi.equipe, 0);
            }
        }
        // LES JETONS SE RAMASSENT EN PASSANT DESSUS.
        if (style === 'jetons') {
            for (const p of pions) {
                // EN RÉSEAU, JE NE RAMASSE QUE POUR MOI : le nombre des autres
                // descend du serveur, et le leur changer ici ne tiendrait qu'une
                // seconde avant d'être écrasé.
                if (lien && p !== moi) continue;
                const c = caseSous(p.x, p.y);
                const k = jetons.findIndex(j => j.x === c.x && j.y === c.y);
                if (k < 0) continue;
                p.nombre = jetons[k].nombre;
                // ── EN RÉSEAU, UN JETON NE S'ÉPUISE PAS ──────────────────
                //
                // Il devient une BORNE DE NOMBRE posée sur le terrain : on passe
                // dessus, on porte son nombre, et il reste pour le suivant.
                //
                // POURQUOI PAS COMME EN DÉMONSTRATION : là, un jeton ramassé
                // disparaît et l'on en resème un AU HASARD. Ce hasard-là est
                // local — trente ardoises tireraient trente terrains
                // différents, et un élève courrait vers un jeton que personne
                // d'autre ne voit. Le rendre permanent le rend identique pour
                // les trente sans rien demander au serveur, et à trente c'est
                // même un meilleur jeu : on ne se bat pas pour la borne.
                if (lien) continue;
                jetons.splice(k, 1);
                // ON EN RESÈME UN AILLEURS : un plateau qui s'épuise de ses
                // jetons fige le jeu à mi-partie, et plus personne ne peut
                // changer de nombre.
                jetons.push(...semerDesJetons(plateau, 1, rng));
                peindreLeDecor();
            }
        }
        // ON NE REGARDE QUE LES CARRÉS OÙ IL Y A DU MONDE, et seulement à
        // partir de deux : c'est ce qui rend ce contrôle gratuit à soixante
        // images par seconde, même à trente pions.
        const parCase = new Map();
        for (const p of pions) {
            const c = caseSous(p.x, p.y);
            const k = `${c.x}:${c.y}`;
            if (!parCase.has(k)) parCase.set(k, []);
            parCase.get(k).push(p);
        }
        for (const [k, surPlace] of parCase) {
            if (surPlace.length < 2) continue;
            const [cx, cy] = k.split(':').map(Number);
            const cible = plateau.cibles.find(c =>
                c.x === cx && c.y === cy && !dejaPris.has(c.i));
            if (!cible) continue;
            const prise = quiPrend(cible.valeur, surPlace, operation);
            if (!prise) continue;
            if (lien) {
                // ON NE RÉCLAME QUE LES PRISES OÙ L'ON EST. Mon écran voit les
                // vingt-neuf autres à la place qu'ils occupaient au dernier
                // battement : deux élèves que je vois encore ensemble sur un 56
                // s'en sont peut-être déjà séparés. Réclamer leur prise, ce
                // serait leur accorder des points qu'ils n'ont pas faits. Une
                // prise où JE suis, en revanche, je l'ai sous les yeux.
                if (prise.pions.includes(moi)) reclamer(cible, prise);
                continue;
            }
            encaisser(cible, prise);
        }
    };

    /* ──────── CE QUE DEVIENT UNE PRISE QUAND LA CLASSE EST EN LIGNE ────── */

    // CE QUI EST RÉCLAMÉ ET ATTEND SA RÉPONSE. Sans cette liste, les soixante
    // images de la seconde qui suit réclameraient soixante fois le même nombre :
    // trente élèves feraient mille huit cents requêtes pour une prise.
    const reclames = new Set();
    // ET CELLES QU'ON A PERDUES. Le serveur répond « déjà pris » dans la même
    // requête : sans garder cette réponse, l'écran annoncerait « c'est à vous »
    // sur un nombre que quelqu'un d'autre a eu d'un cheveu — ce qui est le plus
    // désagréable des deux, parce que l'élève y croit.
    const perdues = new Set();
    const reclamer = (cible, prise) => {
        if (reclames.has(cible.i)) return;
        reclames.add(cible.i);
        lien.reclamer(`c${cible.i}`, prise.partage ? -1 : prise.equipes[0], prise.points);
    };

    /**
     * UN NOMBRE A ÉTÉ PRIS, ET C'EST LE SERVEUR QUI LE DIT.
     *
     * ON N'ÉTEINT RIEN AVANT SA RÉPONSE. Deux élèves recouvrent le même 56 dans
     * la même demi-seconde — c'est la situation NORMALE à trente, pas un cas
     * limite. Si chaque ardoise éteignait le carré de son côté, les deux
     * croiraient l'avoir eu et le tableau compterait deux fois les points. Le
     * serveur tranche par l'unicité de `jeu_prises`, et l'écran SUIT.
     *
     * L'ATTENTE EST D'UN ALLER-RETOUR, ET NON D'UN BATTEMENT : `reclamer` vide
     * la file tout de suite, et la réponse à cette requête-là porte déjà la
     * prise. MESURÉ à trente ardoises sur cette route : médiane 28 ms.
     */
    const appliquerUnePrise = (cle, cible) => {
        dejaPris.add(cible.i);
        prises.push({ valeur: cible.valeur, points: 0, partage: false,
                      equipes: [], qui: [] });
        annoncerDeLoin(cible, reclames.has(cible.i) && !perdues.has(cle));
        // ET UN CARRÉ NEUF APPARAÎT AILLEURS — à la MÊME place sur les trente
        // ardoises, sans quoi le jeu n'est plus le même pour tous.
        //
        // DEUX CHOSES RENDENT CETTE PLACE IDENTIQUE PARTOUT, et chacune ferme
        // une divergence que j'avais d'abord écrite :
        //
        //   1. LA GRAINE PORTE L'IDENTIFIANT DE LA PRISE, pas son RANG. Au rang,
        //      deux ardoises servies dans un ordre différent auraient dessiné
        //      deux terrains différents. À l'identifiant, le terrain ne dépend
        //      que de l'ENSEMBLE des prises, et l'ordre ne compte plus.
        //   2. ON NE REGARDE PAS OÙ SONT LES PIONS. En démonstration, un carré
        //      neuf évite les ronds. Ici les positions des vingt-neuf autres
        //      datent du dernier battement, donc elles DIFFÈRENT d'une ardoise
        //      à l'autre : un carré refusé chez l'un et accepté chez l'autre,
        //      c'est la même divergence par un autre chemin. On n'évite donc
        //      que les carrés encore vivants, qui sont les mêmes pour tous.
        const neuf = dessinerLePlateau({
            graine: `${graine}-${cle}`, operation, quoi,
            largeur: plateau.largeur, hauteur: plateau.hauteur, combien: 1
        }).cibles[0];
        const colle = !neuf || plateau.cibles.some(c => !dejaPris.has(c.i)
            && Math.abs(c.x - neuf.x) <= 1 && Math.abs(c.y - neuf.y) <= 1);
        if (!colle) {
            // L'IDENTIFIANT DU CARRÉ NEUF EST UN CONDENSÉ DE LA PRISE QUI L'A
            // FAIT NAÎTRE, et non le rang dans la liste : le rang vaut 21 chez
            // qui a reçu vingt prises et 22 chez qui en a reçu vingt-et-une, et
            // ces deux-là réclameraient alors DEUX carrés différents sous le
            // même nom. Le condensé tient en cinq caractères, donc la chaîne ne
            // grandit pas de génération en génération — le serveur refuse un
            // `quoi` de plus de soixante.
            const idNeuf = `n${makeRng(`cible-${cle}`).int(0, 1679615).toString(36)}`;
            plateau.cibles.push({ ...neuf, i: idNeuf });
        }
        peindreLeDecor();
    };

    /**
     * TOUTES LES PRISES DU SERVEUR, POSÉES DANS N'IMPORTE QUEL ORDRE.
     *
     * ON REPASSE TANT QUE ÇA AVANCE, et ce n'est pas du zèle : la prise d'un
     * carré NÉ d'une autre prise ne peut s'appliquer qu'après elle. Le serveur
     * ne promet aucun ordre — et c'est bien ainsi, voir le commentaire de
     * `mondeDuJeu` : une contrainte qu'on n'a pas besoin de tenir vaut mieux
     * qu'une contrainte qu'on tient bien.
     */
    const appliquees = new Set();
    const appliquerLesPrises = (liste) => {
        let encore = true;
        while (encore) {
            encore = false;
            for (const cle of liste || []) {
                if (appliquees.has(cle)) continue;
                const cible = plateau.cibles.find(c => `c${c.i}` === cle);
                if (!cible || dejaPris.has(cible.i)) continue;
                appliquees.add(cle);
                appliquerUnePrise(cle, cible);
                encore = true;
            }
        }
    };

    /* ─────────────── LES GESTES DU PROFESSEUR, VUS D'ICI ─────────────── */

    /** Les bonus et la question en cours, tels que le serveur les rend. */
    const recevoirLesCoups = (coups) => {
        const liste = Array.isArray(coups.bonus) ? coups.bonus : [];
        const signature = JSON.stringify(liste);
        if (signature !== signatureDesBonus) {
            signatureDesBonus = signature;
            bonus = liste.map(b => ({
                id: String(b.id), x: Math.round(Number(b.x)), y: Math.round(Number(b.y)),
                valeur: Math.max(0, Math.round(Number(b.valeur) || 0)),
                sorte: b.sorte === 'gel' ? 'gel' : 'points'
            }));
            peindreLeDecor();
        }
        gel = coups.gel && Number(coups.gel.reste) > 0
            ? { equipe: Number(coups.gel.equipe) === 1 ? 1 : 0,
                finAt: Date.now() + Number(coups.gel.reste) * 1000 }
            : null;
        peindreLeGel();
        const e = coups.eclair;
        if (e && e.id && !eclairsFermes.has(String(e.id))) {
            if (!eclair || eclair.id !== String(e.id)) {
                eclair = { id: String(e.id), texte: String(e.texte || ''),
                           valeur: Math.round(Number(e.valeur) || 0), pourToi: e.pourToi === true };
                eclair.finAt = Date.now() + (Number(e.reste) || 0) * 1000;
                peindreLEclair();
            }
            // L'HORLOGE SE RECALE SUR CELLE DU SERVEUR, comme celle de la partie.
            eclair.finAt = Date.now() + (Number(e.reste) || 0) * 1000;
        } else if (!e && eclair && !reponsesEclair.has(eclair.id)) {
            // LE TEMPS EST PASSÉ SANS QU'ON AIT RÉPONDU : la carte s'en va.
            fermerLEclair();
        }
    };

    const fermerLEclair = () => {
        if (eclair) eclairsFermes.add(eclair.id);
        eclair = null;
        peindreLEclair();
    };

    /** Le verdict du serveur sur MA réponse — il corrige, l'ardoise affiche. */
    const recevoirMaReponse = (r) => {
        const id = String(r.id);
        reponsesEclair.set(id, r);
        if (eclair && eclair.id === id) peindreLEclair();
        setTimeout(() => { if (eclair && eclair.id === id) fermerLEclair(); }, 3500);
    };

    const peindreLEclair = () => {
        const zone = el('[data-eclair]');
        if (!eclair || spectateur || fini) { zone.hidden = true; zone.innerHTML = ''; return; }
        zone.hidden = false;
        const r = reponsesEclair.get(eclair.id);
        const q = `<span class="pdn-eclair-titre">${eclair.pourToi ? '⚡ Question pour toi' : '⚡ Question éclair'}</span>`
            + `<span class="pdn-eclair-q">${afficherEnColonnes(eclair.texte)}</span>`;
        if (r === 'envoyee') {
            zone.className = 'pdn-eclair';
            zone.innerHTML = `${q}<span class="pdn-eclair-dit">Réponse envoyée…</span>`;
            return;
        }
        if (r && r.juste === true) {
            zone.className = 'pdn-eclair pdn-eclair--juste';
            zone.innerHTML = `${q}<span class="pdn-eclair-dit">✓ Juste&nbsp;! +${Number(r.points) || 0} pour ton équipe</span>`;
            return;
        }
        if (r && r.juste === false) {
            zone.className = 'pdn-eclair pdn-eclair--faux';
            zone.innerHTML = `${q}<span class="pdn-eclair-dit">✗ La réponse était `
                + `<b>${afficherEnColonnes(String(r.attendue || ''))}</b></span>`;
            return;
        }
        if (r) {
            zone.className = 'pdn-eclair';
            zone.innerHTML = `${q}<span class="pdn-eclair-dit">${echapper(r.dit || 'Trop tard.')}</span>`;
            return;
        }
        zone.className = 'pdn-eclair';
        zone.innerHTML = `${q}
            <input class="pdn-reponse pdn-eclair-champ" type="text" inputmode="decimal"
                autocomplete="off" data-eclair-champ aria-label="Ta réponse à la question éclair">
            <button type="button" class="pdn-ok" data-eclair-ok>OK</button>
            <span class="pdn-eclair-reste" data-eclair-reste></span>`;
        const champ = zone.querySelector('[data-eclair-champ]');
        const envoyer = () => {
            const lu = (champ.value || '').trim();
            if (!lu || !eclair) return;
            reponsesEclair.set(eclair.id, 'envoyee');
            if (lien && lien.repondreEclair) lien.repondreEclair(eclair.id, lu);
            peindreLEclair();
        };
        zone.querySelector('[data-eclair-ok]').onclick = envoyer;
        champ.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); envoyer(); } };
        compterLEclair();
    };

    /** Le compte à rebours de la question, chaque quart de seconde. */
    const compterLEclair = () => {
        if (!eclair) return;
        const reste = Math.max(0, Math.ceil((eclair.finAt - Date.now()) / 1000));
        const z = voile.querySelector('[data-eclair-reste]');
        if (z) z.textContent = `${reste} s`;
        if (reste <= 0 && !reponsesEclair.has(eclair.id)) {
            reponsesEclair.set(eclair.id, { dit: 'Temps écoulé.' });
            peindreLEclair();
            setTimeout(fermerLEclair, 2000);
        }
    };

    /**
     * Chez le professeur : où en sont ses questions — celle de la classe, puis
     * celles posées à un seul élève, une ligne chacune.
     */
    const peindreLeBureau = () => {
        const z = el('[data-prof-eclair]');
        if (!z) return;
        z.innerHTML = eclairsVus.map((v) => {
            const justes = Array.isArray(v.justes) ? v.justes : [];
            const n = Number(v.repondu) || 0;
            // À UN SEUL ÉLÈVE, ON DIT JUSTE S'IL A TROUVÉ : « 1 réponse, 1
            // juste » se lit mal quand il n'y avait qu'un destinataire.
            const bilan = v.pour
                ? `pour <b>${echapper(v.pour)}</b> — ${n === 0 ? 'pas encore répondu'
                    : (justes.length ? 'juste ✓' : 'faux ✗')}`
                : `${n} réponse${n > 1 ? 's' : ''}, ${justes.length} juste${justes.length > 1 ? 's' : ''}`;
            return `<div class="pdn-prof-ligne"><b>${afficherEnColonnes(String(v.texte || ''))}</b> = `
                + `<b>${afficherEnColonnes(String(v.reponse || ''))}</b> — ${bilan}`
                + (Number(v.reste) > 0 ? ` <span class="pdn-eclair-reste">${Number(v.reste)} s</span>` : '')
                + (!v.pour && justes.length ? `<small>${justes.map(echapper).join(', ')}</small>` : '')
                + '</div>';
        }).join('');
    };

    /** Un bonus ramassé : on le dit à celui qui l'a eu. */
    const annoncerUnBonus = (prise) => {
        const b = document.createElement('div');
        b.className = 'pdn-annonce pdn-annonce--bonus';
        b.innerHTML = prise.sorte === 'gel'
            ? `❄ Gel&nbsp;! <span>${echapper(COULEURS[1 - moi.equipe])} sont figés ${Number(prise.secondes) || 0}&nbsp;s</span>`
            : `★ Bonus&nbsp;! <span>+${Number(prise.points) || 0} pour ton équipe</span>`;
        voile.querySelector('.pdn-carte').appendChild(b);
        setTimeout(() => b.remove(), 1600);
    };

    /** Le gel en cours, en mots, avec son compte à rebours. */
    const peindreLeGel = () => {
        const z = el('[data-gel]');
        const reste = gel ? Math.ceil((gel.finAt - Date.now()) / 1000) : 0;
        if (!gel || reste <= 0 || fini) { z.hidden = true; gel = null; return; }
        z.hidden = false;
        const moiGele = !spectateur && gel.equipe === moi.equipe;
        z.className = `pdn-gel${moiGele ? ' pdn-gel--moi' : ''}`;
        z.textContent = moiGele
            ? `❄ Ton équipe est gelée — ${reste} s`
            : `❄ ${COULEURS[gel.equipe]} sont gelés — ${reste} s`;
    };

    /** Un bandeau sobre : le nombre est parti, et l'on dit si c'était nous. */
    const annoncerDeLoin = (cible, cEtaitMoi) => {
        const b = document.createElement('div');
        b.className = `pdn-annonce${cEtaitMoi ? '' : ' pdn-annonce--partage'}`;
        b.innerHTML = `<b>${cible.valeur}</b> ${cEtaitMoi ? 'est à vous&nbsp;!' : 'a été pris'}`;
        voile.querySelector('.pdn-carte').appendChild(b);
        setTimeout(() => b.remove(), 1400);
    };

    /**
     * LE MONDE DES VINGT-NEUF AUTRES, TEL QUE LE SERVEUR LE REND.
     *
     * ── CE QU'ON NE TOUCHE JAMAIS ICI : SON PROPRE ROND ───────────────────
     *
     * Le serveur renvoie aussi MON pion, à la place où je l'ai posé il y a une
     * seconde. Le replacer d'après lui ferait reculer le rond de l'élève d'une
     * seconde à chaque battement, sous son doigt. C'est à ce prix-là qu'un jeu
     * en réseau reste jouable : chacun est maître de son propre rond, et le
     * serveur n'arbitre que ce qu'une ardoise seule ne peut pas trancher.
     */
    /**
     * LES POSITIONS QUI ARRIVENT PAR LE RELAIS CLOUDFLARE, dix fois par
     * seconde, entre deux battements d'OVH (`core/jeuDistant.js`). On ne
     * touche QU'AUX RONDS DÉJÀ CONNUS : qui est dans la partie, son équipe, son
     * gel, les prises et les scores restent l'affaire d'OVH, et un rond ne
     * naît ni ne meurt par ici.
     *
     * LE GLISSEMENT EST PLUS COURT qu'avec OVH seul : la durée suit l'écart
     * réel entre deux positions, cent millièmes au lieu d'une seconde — sans
     * quoi le rond traînerait d'une seconde derrière l'élève qu'il montre.
     */
    const recevoirDesPositions = (liste) => {
        if (fini || !lien || !Array.isArray(liste)) return;
        const maintenant = Date.now();
        for (const v of liste) {
            if (!v || String(v.id) === String(moi.id)) continue;
            const p = pions.find(q => q.distant && String(q.id) === String(v.id));
            if (!p) continue;
            p.vue = p.vue ? positionGlissee(p.vue, { x: p.x, y: p.y },
                maintenant - (p.recuLe || maintenant), p.duree || 100) : { x: p.x, y: p.y };
            p.duree = p.recuLe ? Math.max(60, Math.min(400, maintenant - p.recuLe)) : 100;
            p.recuLe = maintenant;
            p.x = Number(v.x) || 0;
            p.y = Number(v.y) || 0;
            p.nombre = Math.round(Number(v.nombre) || 0);
        }
    };

    const recevoirLeMonde = (monde) => {
        if (fini || !lien || !monde) return;
        // PLUS DE JEU : le professeur a arrêté, ou le temps est tombé. On finit
        // sur l'ordre du serveur, et non sur son propre minuteur.
        if (!monde.jeu) { terminer(); return; }
        // CE QUE LE SERVEUR A RÉPONDU À MA RÉCLAMATION, s'il y en avait une.
        if (monde.prise && monde.prise.quoi && monde.prise.ok === false) {
            perdues.add(String(monde.prise.quoi));
        }
        if (monde.prise && monde.prise.ok && String(monde.prise.quoi || '').startsWith('b:')) {
            annoncerUnBonus(monde.prise);
        }
        if (monde.coups) recevoirLesCoups(monde.coups);
        if (monde.eclair && monde.eclair.id) recevoirMaReponse(monde.eclair);
        if (spectateur && Array.isArray(monde.eclairsVus)) {
            eclairsVus = monde.eclairsVus;
            peindreLeBureau();
        }
        if (typeof monde.jeu.reste === 'number') {
            // L'HORLOGE SE RECALE À CHAQUE BATTEMENT SUR CELLE DU SERVEUR. Un
            // onglet passé en arrière-plan fige les minuteurs du navigateur :
            // sans ce recalage, deux élèves finiraient à dix secondes d'écart.
            finAt = Date.now() + monde.jeu.reste * 1000;
        }
        const vus = new Set();
        for (const v of monde.pions || []) {
            if (!v || !v.id || v.id === moi.id) continue;
            vus.add(v.id);
            let p = pions.find(q => q.id === v.id);
            if (!p) {
                p = { id: v.id, nom: v.prenom || 'Élève',
                      equipe: v.equipe === 1 ? 1 : 0, robot: false, distant: true,
                      x: v.x, y: v.y, nombre: v.nombre,
                      depuis: Date.now(), vise: null, el: null };
                pions.push(p);
                creerLeRond(p);
            }
            // LE ROND GLISSE VERS SA NOUVELLE PLACE, il n'y saute pas — voir
            // `positionGlissee`. On part d'où on le DESSINE en ce moment, et
            // l'on prend pour durée l'écart réel entre deux battements.
            const maintenant = Date.now();
            p.vue = p.vue ? positionGlissee(p.vue, { x: p.x, y: p.y },
                maintenant - (p.recuLe || maintenant), p.duree || 1000) : { x: p.x, y: p.y };
            p.duree = p.recuLe ? Math.max(200, Math.min(1500, maintenant - p.recuLe)) : 1000;
            p.recuLe = maintenant;
            // LA RÈGLE, ELLE, LIT LA POSITION DU SERVEUR, sans retard.
            p.x = Number(v.x) || 0;
            p.y = Number(v.y) || 0;
            p.nombre = Math.round(Number(v.nombre) || 0);
            p.figeJusqua = Date.now() + (Number(v.fige) || 0) * 1000;
        }
        // CELUI QUI A FERMÉ SA TABLETTE S'EN VA DU TERRAIN. Sans cela son rond
        // resterait planté là, et il compterait pour une prise : deux élèves
        // croiraient prendre un nombre avec un absent.
        for (let k = pions.length - 1; k >= 0; k--) {
            const p = pions[k];
            if (!p.distant || vus.has(p.id)) continue;
            if (p.el) p.el.remove();
            pions.splice(k, 1);
        }
        appliquerLesPrises(monde.prises);
        // LES SCORES DESCENDENT DU SERVEUR, ENTIERS. On ne les additionne plus
        // ici : une prise refusée par l'unicité doit DISPARAÎTRE du tableau,
        // et un score qu'on tient soi-même ne sait pas revenir en arrière.
        if (Array.isArray(monde.scores)) {
            scores[0] = Math.max(0, Math.round(monde.scores[0] || 0));
            scores[1] = Math.max(0, Math.round(monde.scores[1] || 0));
        }
        // LE GEL AUSSI VIENT DE LUI : c'est ce qui fait qu'une punition survit
        // au rechargement de la page.
        if (monde.moi && Number(monde.moi.fige) > 0) {
            moi.figeJusqua = Math.max(moi.figeJusqua || 0,
                Date.now() + Number(monde.moi.fige) * 1000);
        }
        placerLesPions();
        rallumer();
        direCeQuOnVoit();
    };

    const encaisser = (cible, prise) => {
        dejaPris.add(cible.i);
        const part = repartirLesPoints(prise);
        for (const e of Object.keys(part)) scores[Number(e)] += part[e];
        prises.push({ valeur: cible.valeur, points: prise.points,
                      partage: prise.partage, equipes: prise.equipes,
                      qui: prise.pions.map(p => p.nombre) });
        annoncer(cible, prise);
        // LES PRENEURS SONT POUSSÉS HORS DU CARRÉ, et ce n'est pas cosmétique :
        // sans cela ils y restent, le carré neuf peut y réapparaître sous eux,
        // et il se prendrait tout seul sans que personne n'ait bougé.
        for (const p of prise.pions) {
            const vers = avancer(plateau, p.x, p.y,
                p.equipe === 0 ? 1 : -1, (p.y > plateau.hauteur / 2 ? -1 : 1), 1, 1.3);
            p.x = vers.x; p.y = vers.y;
            p.vise = null;
        }
        // ET UN CARRÉ NEUF APPARAÎT AILLEURS : le plateau ne s'épuise pas.
        // LE CARRÉ NEUF SUIT LE MÊME RÉGLAGE : sans `quoi`, un plateau de la
        // table de 7 se remplirait peu à peu de carrés pris n'importe où, et
        // le réglage s'effacerait tout seul au fil de la partie.
        const neuf = dessinerLePlateau({
            graine: `${graine}-${prises.length}`, operation, quoi,
            largeur: plateau.largeur, hauteur: plateau.hauteur, combien: 1
        }).cibles[0];
        const occupee = (x, y) => pions.some((p) => {
            const c = caseSous(p.x, p.y);
            return c.x === x && c.y === y;
        }) || plateau.cibles.some(c => !dejaPris.has(c.i)
            && Math.abs(c.x - x) <= 1 && Math.abs(c.y - y) <= 1);
        if (neuf && !occupee(neuf.x, neuf.y)) {
            plateau.cibles.push({ ...neuf, i: plateau.cibles.length });
        }
        peindreLeDecor();
    };

    /**
     * UNE ERREUR SE PAYE, ET DE LA MÊME FAÇON POUR TOUT LE MONDE.
     *
     * UN SEUL ENDROIT PUNIT — l'élève et les pions de l'ordinateur passent par
     * ici. Deux punitions séparées auraient fini par ne plus coûter la même
     * chose, et la démo aurait montré un jeu que la classe ne joue pas.
     */
    const punir = (p) => {
        if (penalite.fige) p.figeJusqua = Date.now() + penalite.fige * 1000;
        if (penalite.points) {
            scores[p.equipe] = scoreApresPenalite(scores[p.equipe], penalite.points);
        }
        // EN RÉSEAU, LA PUNITION EST DITE AU SERVEUR, et pour une seule raison :
        // elle doit survivre au rechargement de la page. Un élève figé quatre
        // secondes qui tire la page vers le bas ne doit pas repartir neuf.
        if (lien && p === moi) {
            if (penalite.fige) lien.figer(penalite.fige);
            if (penalite.points) malusCumule += penalite.points;
        }
        if (!penalite.fige && !penalite.points) return;
        const b = document.createElement('div');
        b.className = 'pdn-annonce pdn-annonce--faute';
        b.innerHTML = (avecNoms ? `<b>${echapper(p.nom)}</b> s'est trompé` : 'Raté')
            + (penalite.points ? ` <span>−${penalite.points}</span>` : '')
            + (penalite.fige ? ` <i>figé ${penalite.fige} s</i>` : '');
        voile.querySelector('.pdn-carte').appendChild(b);
        setTimeout(() => b.remove(), 1400);
    };

    /** Un bandeau d'une seconde et demie : qui a pris quoi, et pour combien. */
    const annoncer = (cible, prise) => {
        const b = document.createElement('div');
        b.className = `pdn-annonce${prise.partage ? ' pdn-annonce--partage' : ''}`;
        const qui = prise.pions.map(p => p.nombre).join(prise.partage ? ' + ' : ' · ');
        b.innerHTML = `<b>${cible.valeur}</b> pris par ${qui}`
            + (prise.pions.length >= 3 ? ' <i>à trois&nbsp;!</i>' : '')
            + ` <span>+${prise.partage
                ? Math.round(prise.points / 2) + ' à chacun' : prise.points}</span>`;
        voile.querySelector('.pdn-carte').appendChild(b);
        setTimeout(() => b.remove(), 1600);
    };

    /* ──────────────────── CE QUI FAIT AVANCER LES RONDS ─────────────── */

    // TROIS FAÇONS DE DIRIGER SON ROND, et les trois existent pour une raison :
    //   · LES FLÈCHES, tenues enfoncées — l'ordinateur de la salle info ;
    //   · LA MANETTE du bas, tenue au pouce — la tablette ;
    //   · LE DOIGT POSÉ SUR LE TERRAIN : le rond va vers le doigt. C'est le
    //     geste le plus naturel au doigt, et celui qui demande le moins
    //     d'apprentissage à un sixième.
    const touches = new Set();
    let versLeDoigt = null;

    const clavier = (e) => {
        if (e.target && e.target.matches && e.target.matches('input')) return;
        const d = { ArrowUp: 'haut', ArrowDown: 'bas',
                    ArrowLeft: 'gauche', ArrowRight: 'droite' }[e.key];
        if (!d) return;
        e.preventDefault();
        if (e.type === 'keydown') touches.add(d); else touches.delete(d);
    };
    document.addEventListener('keydown', clavier);
    document.addEventListener('keyup', clavier);

    voile.querySelectorAll('[data-dir]').forEach((b) => {
        const d = b.dataset.dir;
        b.addEventListener('pointerdown', (e) => {
            e.preventDefault(); touches.add(d);
            b.setPointerCapture && b.setPointerCapture(e.pointerId);
        });
        for (const fin of ['pointerup', 'pointercancel', 'pointerleave']) {
            b.addEventListener(fin, () => touches.delete(d));
        }
    });

    /** Où le doigt se trouve, en unités de plateau. */
    const enUnites = (e) => {
        const r = terrain.getBoundingClientRect();
        return {
            x: ((e.clientX - r.left) / r.width) * plateau.largeur,
            y: ((e.clientY - r.top) / r.height) * plateau.hauteur
        };
    };
    terrain.addEventListener('pointerdown', (e) => {
        if (fini) return;
        // CHEZ LE PROFESSEUR, TOUCHER UNE CASE Y POSE UN BONUS : son rond
        // n'existe pas, le doigt n'a rien d'autre à faire ici.
        if (spectateur) {
            if (o.surLaCase) {
                const u = enUnites(e);
                const c = caseSous(u.x, u.y);
                if (c.x >= 0 && c.y >= 0 && c.x < plateau.largeur && c.y < plateau.hauteur) {
                    o.surLaCase(c.x, c.y, sorteDuBonus);
                }
            }
            return;
        }
        terrain.setPointerCapture && terrain.setPointerCapture(e.pointerId);
        versLeDoigt = enUnites(e);
    });
    terrain.addEventListener('pointermove', (e) => {
        if (versLeDoigt) versLeDoigt = enUnites(e);
    });
    for (const fin of ['pointerup', 'pointercancel']) {
        terrain.addEventListener(fin, () => { versLeDoigt = null; });
    }

    /** La direction voulue par le joueur, cette image-ci. */
    const voulu = () => {
        let dx = 0;
        let dy = 0;
        if (touches.has('gauche')) dx -= 1;
        if (touches.has('droite')) dx += 1;
        if (touches.has('haut')) dy -= 1;
        if (touches.has('bas')) dy += 1;
        if (dx || dy) return { dx, dy };
        if (versLeDoigt) {
            const dx2 = versLeDoigt.x - moi.x;
            const dy2 = versLeDoigt.y - moi.y;
            // ON S'ARRÊTE EN ARRIVANT SOUS LE DOIGT, sans quoi le rond
            // frétillerait autour de lui.
            if (Math.hypot(dx2, dy2) > RAYON * 0.6) return { dx: dx2, dy: dy2 };
        }
        return null;
    };

    let dernierTemps = 0;
    let image = 0;
    const pas = (t) => {
        if (fini) return;
        image = requestAnimationFrame(pas);
        const maintenant = t || Date.now();
        // LA PREMIÈRE IMAGE NE FAIT AVANCER PERSONNE : sans ce garde, le `dt`
        // du tout premier tour vaut l'âge de la page, et les trente ronds
        // partiraient d'un bond jusqu'au bord.
        const dt = dernierTemps ? Math.min(0.1, (maintenant - dernierTemps) / 1000) : 0;
        dernierTemps = maintenant;
        if (!dt) return;

        const jeSuisFige = moi.figeJusqua > Date.now();
        if (!spectateur && !question && !jeSuisFige) {
            const v = voulu();
            if (v) {
                const vers = avancer(plateau, moi.x, moi.y, v.dx, v.dy, dt);
                moi.x = vers.x; moi.y = vers.y;
            }
        }
        for (const p of pions) {
            if (!p.robot) continue;
            if (p.figeJusqua > Date.now()) continue;
            const coup = coupDuRobot(p, plateau, pions, [...dejaPris], rng.next);
            if (!coup) continue;
            if (coup.vise !== undefined) p.vise = coup.vise;
            if (coup.devenir) {
                // ── UN PION NE CHANGE DE NOMBRE QU'UNE FOIS PAR SECONDE ET
                //    DEMIE, et c'est la correction d'un vrai défaut.
                //
                // Le tirage d'erreur se faisait À CHAQUE IMAGE — soixante fois
                // par seconde —, donc un pion qui avait besoin de changer se
                // trompait presque aussitôt, et se retrouvait figé dès qu'il
                // dégelait. MESURÉ SUR LA PHOTO : trois pions sur six gris en
                // même temps. Une tentative, c'est un élève qui réfléchit puis
                // tape une réponse : ça prend un temps, et c'est ce temps-là
                // qu'on compte.
                if (maintenant < (p.prochainEssai || 0)) continue;
                p.prochainEssai = maintenant + 1500;
                // LES PIONS DE L'ORDINATEUR SE TROMPENT AUSSI, environ une fois
                // sur sept. Sans cela, la pénalité n'arriverait JAMAIS en mode
                // démo — Rémy réglerait « on perd des points » et ne verrait
                // rien se passer. Un robot infaillible ne montre pas le jeu
                // qu'il va lancer à sa classe. C'est une erreur SIMULÉE, et
                // c'est écrit ici pour que personne ne la prenne pour une
                // mesure de quoi que ce soit.
                if (style === 'question' && (penalite.fige || penalite.points)
                    && rng.next() < 0.15) {
                    punir(p);
                    continue;
                }
                p.nombre = coup.devenir;
                continue;
            }
            if (coup.vers) {
                const vers = avancer(plateau, p.x, p.y,
                    coup.vers.dx, coup.vers.dy, dt, VITESSE_ROBOT);
                p.x = vers.x; p.y = vers.y;
            }
        }
        verifierLesPrises();
        rallumer();
        placerLesPions();
        direCeQuOnVoit();
    };

    /* ───────────────────── LE CLAVIER DES NOMBRES ───────────────────── */

    const peindreDevenir = () => {
        const zone = el('[data-devenir]');
        if (style === 'jetons') {
            zone.innerHTML = '<span class="pdn-aide">ramasse un jeton pour changer de nombre</span>';
            return;
        }
        if (question) {
            zone.innerHTML = `<span class="pdn-question">Pour devenir
                <b>${question.devenir}</b> : ${echapper(question.texte)}</span>
                <input class="pdn-reponse" type="text" inputmode="numeric"
                    autocomplete="off" data-reponse aria-label="Ta réponse">
                <button type="button" class="pdn-ok" data-valider>OK</button>
                <button type="button" class="pdn-annul" data-annuler>×</button>`;
            const champ = zone.querySelector('[data-reponse]');
            const valider = () => {
                const lu = (champ.value || '').trim();
                if (lu !== '' && Number(lu) === question.reponse) {
                    moi.nombre = question.devenir;
                    question = null;
                    peindreDevenir();
                } else {
                    champ.classList.add('pdn-reponse--ko');
                    champ.value = '';
                    setTimeout(() => champ.classList.remove('pdn-reponse--ko'), 400);
                    // ET ÇA COÛTE, si Rémy l'a réglé ainsi. La question se
                    // ferme : rester dessus à réessayer jusqu'à tomber juste
                    // viderait la pénalité de son sens.
                    if (penalite.fige || penalite.points) {
                        punir(moi);
                        question = null;
                        peindreDevenir();
                    }
                }
            };
            zone.querySelector('[data-valider]').onclick = valider;
            zone.querySelector('[data-annuler]').onclick = () => {
                question = null; peindreDevenir();
            };
            champ.onkeydown = (e) => {
                if (e.key === 'Enter') { e.preventDefault(); valider(); }
            };
            champ.focus();
            return;
        }
        zone.innerHTML = '<span class="pdn-aide">deviens&nbsp;:</span>'
            + NOMBRES.map(n => `<button type="button" class="pdn-nb${
                n === moi.nombre ? ' pdn-nb--actif' : ''}" data-devenir-nb="${n}">${n}</button>`).join('');
        zone.querySelectorAll('[data-devenir-nb]').forEach((b) => {
            b.onclick = () => {
                const n = Number(b.dataset.devenirNb);
                if (n === moi.nombre || fini) return;
                if (style === 'libre') { moi.nombre = n; peindreDevenir(); return; }
                question = { ...questionPourDevenir(n, operation, rng), devenir: n };
                peindreDevenir();
            };
        });
    };

    /* ─────────────────────────── L'HORLOGE ──────────────────────────── */

    let finAt = Date.now() + secondes * 1000;
    const horloge = setInterval(() => {
        const reste = Math.max(0, Math.round((finAt - Date.now()) / 1000));
        el('[data-reste]').textContent = String(reste);
        compterLEclair();
        if (gel) peindreLeGel();
        if (reste <= 0) terminer();
    }, 250);

    function terminer() {
        if (fini) return;
        fini = true;
        clearInterval(horloge);
        cancelAnimationFrame(image);
        const gagnant = scores[0] === scores[1] ? -1 : (scores[0] > scores[1] ? 0 : 1);
        const dit = el('[data-dit]');
        dit.className = 'pdn-dit pdn-dit--fin';
        dit.innerHTML = (gagnant < 0
            ? '<b>Égalité !</b>'
            : `<b>${echapper(COULEURS[gagnant])} gagnent</b>`)
            + ` — ${scores[0]} à ${scores[1]}`
            + `<small>${prises.length} nombre(s) pris`
            + (prises.some(p => p.qui.length >= 3) ? ', dont à trois' : '') + '</small>';
        el('[data-devenir]').innerHTML = '';
        peindreLEclair();
        if (o.surLaFin) o.surLaFin({ scores, prises });
    }

    peindreLeDecor();
    placerLesPions();
    rallumer();
    direCeQuOnVoit();
    peindreDevenir();
    image = requestAnimationFrame(pas);

    return {
        element: voile,
        /**
         * CE QUE J'ENVOIE AU SERVEUR À CHAQUE BATTEMENT.
         *
         * `points` VAUT ZÉRO AU PLATEAU, et ce n'est pas un oubli : ici tous
         * les points viennent des PRISES, qui sont comptées par le serveur pour
         * l'équipe entière. Les trois jeux vifs, eux, marquent des points qu'une
         * ardoise seule connaît — c'est pour eux que ce champ existe.
         */
        monEtat: () => ({ x: moi.x, y: moi.y, nombre: moi.nombre,
                          points: 0, malus: malusCumule }),
        recevoirLeMonde,
        recevoirDesPositions,
        etat: () => ({ scores, prises: [...prises], fini,
                       moi: { x: moi.x, y: moi.y, nombre: moi.nombre },
                       cibles: plateau.cibles.filter(c => !dejaPris.has(c.i)).length }),
        /**
         * POUSSE LE ROND DANS UNE DIRECTION — pour la sonde, et pour tout appel
         * programmé. Un joueur, lui, TIENT sa touche ; cette poussée-ci vaut
         * environ un tiers de case, de quoi piloter le rond depuis une mesure
         * sans avoir à simuler un appui maintenu.
         */
        bouger(direction, combien = 0.33) {
            if (fini) return;
            // LE GEL VAUT ICI AUSSI, ET LA SONDE L'A DIT.
            //
            // La pénalité ne vivait que dans la boucle d'animation — donc pour
            // un élève au clavier ou au doigt, qui passent par elle. Mais ce
            // chemin-ci, programmé, la contournait : un rond figé avançait
            // quand même. Une règle qui ne vit que dans l'interface n'est pas
            // une règle, c'est une décoration — et le jour où la partie en
            // réseau fera avancer les pions par ici, la pénalité serait
            // devenue gratuite sans que rien ne le dise.
            if (moi.figeJusqua > Date.now() || spectateur) return;
            const d = { haut: [0, -1], bas: [0, 1], gauche: [-1, 0], droite: [1, 0] }[direction];
            if (!d) return;
            const vers = avancer(plateau, moi.x, moi.y, d[0], d[1], 1, combien);
            moi.x = vers.x; moi.y = vers.y;
            verifierLesPrises();
            rallumer();
            placerLesPions();
            direCeQuOnVoit();
        },
        terminer,
        fermer() {
            fini = true;
            clearInterval(horloge);
            cancelAnimationFrame(image);
            document.removeEventListener('keydown', clavier);
            document.removeEventListener('keyup', clavier);
            voile.remove();
        }
    };
}

// LE BOUTON DE SORTIE EST BRANCHÉ ICI PLUTÔT QUE DANS `ouvrirLePlateau` :
// celui qui ouvre la partie veut souvent faire autre chose en la fermant
// (revenir à son écran, relancer). On lui rend donc la main.
export function brancherLaSortie(partie, quoiFaire) {
    const b = partie.element.querySelector('[data-sortir]');
    if (b) b.onclick = () => { partie.fermer(); if (quoiFaire) quoiFaire(); };
}

// LA SÉANCE PILOTÉE PAR LE PROFESSEUR — côté élève.
//
// Rémy, en une phrase : « vérouiller la partie élève pour qu'il n'ait accès
// qu'a ce que je leur donne, la possibilité d'envoyer un message
// individuellement, d'avoir un vrai contrôle sur ce qu'ils font, pouvoir
// supprimer ou autoriser le saut d'un exercice au cas où un exercice plante et
// empeche la progression. »
//
// Le serveur répond à tout cela par un seul objet — l'état de séance — qu'il
// glisse dans chaque réponse de synchronisation (voir `api/lib/seance.php`).
// Ce module le RANGE et le REND LISIBLE ; il ne dessine rien, et c'est ce qui
// permet de le tester sans navigateur.
//
// IL SURVIT AU RECHARGEMENT, et ce n'est pas un détail. La synchro répond en
// une demi-seconde au mieux ; sans mémoire, un élève qui recharge sa page verrait
// le catalogue entier pendant cette demi-seconde, ce qui est exactement ce que
// le verrou est censé empêcher. L'état est donc relu du stockage local AVANT le
// premier échange, et rafraîchi ensuite.
//
// CE QUE CE VERROU EST, ET CE QU'IL N'EST PAS. Il tient la classe sur le
// travail donné, comme une consigne au tableau. Il ne résiste pas à un élève
// qui ouvre les outils du navigateur — rien de ce qui s'exécute chez lui ne le
// peut. Ce qui est vraiment tenu, c'est le serveur : un élève écarté ne se
// rattache plus, et personne ne lit le travail d'un autre.

import { globalStore } from './store.js';
import { getActiveProfile } from './profile.js';

const CLE = 'seanceDistante';

const VIDE = {
    className: '', classCode: '',
    locked: false, notice: null, blocked: false,
    // FERMÉ HORS SÉANCE IMPOSÉE — c'est le serveur qui tranche, l'écran obéit.
    // Rémy : « j'aimerai aussi le fait de bloquer les élèves chez eux. C'est à
    // dire que juste la séance imposée fonctionne mais par contre si il se
    // connecte, on leur dit que pour l'instant ce n'est disponible qu'au
    // collège (je peux mettre le message de mon choix) ».
    horsSeance: false, horsSeanceMot: '',
    // TOUT OUVERT JUSQU'À CET INSTANT (secondes du serveur), ou null. Rémy :
    // « 10 minutes avant la fin ouvrir tous les exercices ». Voir `toutOuvert`.
    toutOuvertJusqua: null,
    // CE QU'ON LAISSE PASSER MALGRÉ LA PORTE FERMÉE. Rémy : « je peux laisser
    // libre qqs exercices que j'aurais défini mais attention c'est la seule
    // chose qu'il peut faire, il ne peut pas aller sur son profil ou autre ».
    // Vide = rien ne passe, qui est le comportement d'avant et le défaut.
    horsSeanceExos: [],
    messages: [], skippable: [], removed: [],
    // L'ENVOI À UNE ÉTAPE (remarque 162) : `{ id, stepId }`, ou rien.
    allerA: null,
    // LES EXERCICES OÙ LE PROFESSEUR VIENT D'ACCORDER LA CALCULATRICE — et
    // l'exercice `*`, qui veut dire « toute la séance ». Voir
    // `calculatriceAccordee`.
    calculatrice: [],
    // LE MOMENT EN COURS : la séance imposée, et le compte à rebours.
    impose: null, chrono: null,
    // LA CLASSE EST-ELLE EN PAUSE, MAINTENANT ? `null` = elle travaille ; un
    // objet `{mot}` = elle s'arrête, et voici ce qu'on lui dit. Rémy : « je
    // n'ai pas réussi à mettre toute la classe en pause » — il n'y arrivait pas
    // parce que seul un compte à rebours arrivé à zéro savait le faire.
    pause: null,
    // Le bac à sable de ceux qui ont fini. FERMÉ est le cas particulier :
    // ouvert par défaut, une fonction qu'il faut allumer n'est pas découverte.
    bacFerme: false,
    // COMBIEN DE TEMPS DURE LE BAC, en minutes. 0 = sans limite, et c'est le
    // défaut. Voir `resteDuBac` : le compte part quand l'ÉLÈVE l'ouvre.
    bacMinutes: 0,
    // CE QU'IL Y A DEDANS, quand le professeur l'a choisi. Rémy : « pour le bac
    // à sable j'aimerai quand même bien pouvoir éditer le contenu ».
    //
    // `null` VEUT DIRE « LA LISTE PAR DÉFAUT », et ce n'est PAS le tableau
    // vide : vide, c'est un professeur qui a tout retiré, et le bac doit alors
    // rester vide plutôt que de se remplir de ce qu'il vient d'enlever.
    bacJeux: null,
    // L'HEURE DU SERVEUR au moment où il a répondu, et l'heure qu'il était ICI
    // à cet instant. Les deux ensemble donnent l'écart entre les horloges, et
    // c'est ce qui permet d'afficher le même chiffre sur trente appareils dont
    // aucun n'est réglé pareil. Un seul des deux ne servirait à rien.
    maintenant: 0, recuA: 0,
    // LE COMPTE À REBOURS QU'ON A VU COURIR — voir `tempsRestant`. Il ne vient
    // pas du serveur : c'est ce que CET appareil a constaté.
    vuCourir: null,
    // ── LE DÉFI CHRONOMÉTRÉ DE LA CLASSE ────────────────────────────────────
    //
    // RÉMY : « je lance le défi. Et là tous les élèves reçoivent des calculs
    // […] et au bout d'une minute, tableau de score pour tout le monde, et on
    // reprend la suite des exercices normalement ».
    //
    // DEUX CHAMPS ET NON UN, parce que ce sont deux moments : pendant, on
    // répond ; après, on regarde. Le serveur n'en envoie jamais deux à la
    // fois, donc l'écran n'a aucune règle à appliquer pour savoir où il en est.
    defi: null, defiTableau: null, defiCumul: null,
    // LE JEU DE CLASSE EN COURS. Rémy : « Fais tout ». C'est par ce champ que
    // l'ardoise APPREND qu'une partie a commencé — le départ est annoncé douze
    // secondes à l'avance parce que ce battement-ci passe toutes les dix.
    jeu: null
};

let etat = { ...VIDE };
let charge = false;

/**
 * Relit ce qu'on savait avant la fermeture de l'onglet.
 *
 * MAIS SEULEMENT SI CE PROFIL EST ENCORE RATTACHÉ À UNE CLASSE. Sans cette
 * condition, un verrou survivait à la classe qui l'avait posé : le professeur
 * essaie l'application sur la tablette d'un élève, se rattache à une classe
 * verrouillée, puis change de profil — et l'appareil reste verrouillé pour
 * toujours, sans serveur pour le rouvrir puisqu'il n'y a plus de jeton. Le
 * verrou appartient au rattachement ; sans rattachement, il n'existe pas.
 */
export async function initSeanceDistante() {
    if (charge) return etat;
    charge = true;
    const profil = getActiveProfile();
    if (!(profil && profil.remote && profil.remote.token)) {
        // On efface aussi ce qui restait : un état orphelin ne doit pas
        // ressusciter si l'on se rattache un jour à une autre classe.
        await globalStore.set(CLE, null).catch(() => {});
        return etat;
    }
    const garde = await globalStore.get(CLE, null);
    if (garde) {
        etat = { ...VIDE, ...garde };
        prevenir();
    }
    return etat;
}

/**
 * Le serveur vient de parler. On garde, on annonce.
 *
 * On annonce MÊME SI RIEN N'A CHANGÉ ? Non : la synchro tourne toutes les cinq
 * minutes et à chaque rafale de réponses, et redessiner la bannière à chaque
 * fois ferait clignoter une consigne que personne n'a touchée. On compare donc
 * le contenu, pas la date.
 */
/**
 * LE COMPTE À REBOURS COURAIT-IL ENCORE AU MOMENT OÙ LE SERVEUR A RÉPONDU ?
 *
 * ON NE DEMANDE PAS L'HEURE À LA TABLETTE ICI, et c'est ce qui rend la réponse
 * sûre : le serveur envoie dans la même phrase l'instant de FIN et l'heure
 * qu'il est CHEZ LUI. Les deux sont sur la même horloge, la comparaison est
 * donc exacte, qu'un appareil soit réglé dix minutes en avance ou pas réglé du
 * tout.
 *
 * Repli sur l'heure de réception quand le serveur n'a pas envoyé la sienne —
 * un serveur plus ancien, ou un état fabriqué à la main.
 */
function courtEncore(nouveau, recuA) {
    const c = nouveau && nouveau.chrono;
    if (!c || !c.finAt) return false;
    const VRAIE_HEURE = 1.5e9;
    const maintenant = Number(nouveau.maintenant) > VRAIE_HEURE
        ? Number(nouveau.maintenant) : recuA;
    return c.finAt > maintenant;
}

export function appliquerEtat(nouveau, recuA = Math.floor(Date.now() / 1000)) {
    if (!nouveau || typeof nouveau !== 'object') return etat;
    const avant = JSON.stringify(etat);
    // ON RETIENT LE CHRONO QU'ON A VU COURIR, et on ne l'oublie pas quand le
    // serveur répond à nouveau : `VIDE` écraserait ce souvenir à chaque appel.
    const vuCourir = courtEncore(nouveau, recuA)
        ? nouveau.chrono.finAt
        : (etat.vuCourir || null);
    etat = { ...VIDE, ...nouveau, recuA, vuCourir };
    globalStore.set(CLE, etat).catch(() => {});
    if (JSON.stringify(etat) !== avant) prevenir();
    surveillerLaFermeture();
    return etat;
}

/**
 * COMBIEN DE SECONDES TOUT RESTE OUVERT, corrigé de l'écart des horloges —
 * la même correction que `tempsRestant` : une tablette réglée dix minutes en
 * avance refermerait sinon la porte dès qu'elle s'ouvre.
 */
export function resteOuvert(maintenant = Math.floor(Date.now() / 1000)) {
    const jusqua = Number(etat.toutOuvertJusqua) || 0;
    if (!jusqua) return 0;
    const recu = Number(etat.recuA) || maintenant;
    const ecart = (Number(etat.maintenant) || recu) - recu;
    return Math.max(0, jusqua - (maintenant + ecart));
}

/**
 * LE PROFESSEUR A-T-IL OUVERT TOUTES LES ÉTAPES DU PARCOURS, MAINTENANT ?
 *
 * Rémy, 27 novembre : « quand on est en direct, les élèves font leur exercice
 * et j'aimerais par exemple 10 minutes avant la fin ouvrir tous les
 * exercices ». Je l'avais compris « tout le catalogue ». Rémy, 1er décembre,
 * après l'avoir essayé : « ca ne fonctionne pas chez les élèves », puis « en
 * fait le tout ouvrir ca voulait dire autoriser tous les exercices du
 * parcours pas rouvrir leur session (qui peut être à part du coup) ».
 *
 * C'EST DONC LE PARCOURS QUI S'OUVRE : pendant ces minutes, l'élève choisit
 * n'importe quelle étape sans avoir réussi la précédente — voir
 * `ordreLibreMaintenant`. Le catalogue, le plein écran et le profil ne
 * bougent plus : ils ont leurs propres réglages.
 */
export function toutOuvert(maintenant) {
    return resteOuvert(maintenant) > 0;
}

/**
 * L'ÉLÈVE CHOISIT-IL SON ÉTAPE, LÀ, TOUT DE SUITE ?
 *
 * Deux raisons de dire oui : la SÉANCE le veut (`policy.ordreLibre`, un
 * réglage du parcours), ou le PROFESSEUR vient de tout ouvrir pour quelques
 * minutes. Les trois endroits qui posaient la question — le plan de
 * l'accueil, la carte du meneur, sa légende — passent par ici : une copie
 * oubliée, et l'étape serait ouverte sur un écran et fermée sur l'autre.
 *
 * CE QUI NE S'OUVRE PAS POUR AUTANT : une étape sous clé (une interrogation
 * fermée par le professeur) et un jeu de récompense. `statutEtape` les traite
 * avant de regarder l'ordre, et c'est voulu — « tout ouvrir » lève la
 * chronologie, pas les portes qu'il a posées lui-même.
 */
export function ordreLibreMaintenant(policy, maintenant) {
    return !!(policy && policy.ordreLibre) || toutOuvert(maintenant);
}

// LA PORTE SE REFERME À L'HEURE, MÊME SANS RÉSEAU. Le battement suivant le
// dirait aussi, mais une ardoise qui a perdu le wifi ne le recevrait jamais :
// on prévient donc les écrans à l'instant de fin, d'ici.
let minuteurOuvert = null;
function surveillerLaFermeture() {
    if (minuteurOuvert) { clearTimeout(minuteurOuvert); minuteurOuvert = null; }
    const reste = resteOuvert();
    if (reste > 0) minuteurOuvert = setTimeout(prevenir, reste * 1000 + 500);
}

function prevenir() {
    document.dispatchEvent(new CustomEvent('seance_distante', { detail: { ...etat } }));
}

/**
 * TOUT OUBLIER DE LA CLASSE — à la déconnexion, et nulle part ailleurs.
 *
 * LE PIÈGE EST INVISIBLE, ET IL FALLAIT CETTE FONCTION POUR LE FERMER. La
 * consigne, le verrou, la séance imposée et le compte à rebours sont gardés SUR
 * L'APPAREIL, exprès : c'est ce qui permet à un élève de continuer quand le
 * réseau tombe. Mais sans les effacer en partant, le suivant qui s'assied
 * devant la même machine se retrouve verrouillé par une classe dont il ne fait
 * pas partie, avec un compte à rebours qui n'est pas le sien — et personne ne
 * comprend pourquoi.
 *
 * On efface AUSSI la marque sur `<body>` : le verrou est une classe CSS, et une
 * classe CSS ne disparaît pas parce que l'état qui l'a posée a disparu.
 */
export async function oublierLaClasse() {
    etat = { ...VIDE };
    await globalStore.set(CLE, null).catch(() => {});
    if (typeof document !== 'undefined') {
        document.body.classList.remove('classe-verrouillee');
        document.getElementById('consigne-prof')?.remove();
        document.getElementById('indices-du-prof')?.remove();
        document.getElementById('le-moment')?.remove();
        document.getElementById('le-moment-pause')?.remove();
    }
    prevenir();
}

export function etatSeance() {
    return { ...etat };
}

export function estVerrouille() {
    return !!etat.locked;
}

/**
 * LA CLASSE EST-ELLE EN PAUSE, et que lui dit-on ?
 *
 * `null` quand elle travaille. Le serveur a déjà tranché — on ne recalcule
 * rien ici, c'est la même règle que pour `horsSeance` : une conclusion
 * recalculée sur trente ardoises finit par diverger de celle du serveur.
 *
 * @returns {{mot:string}|null}
 */
export function classeEnPause() {
    const p = etat.pause;
    return p && typeof p.mot === 'string' && p.mot ? p : null;
}

export function estEcarte() {
    return !!etat.blocked;
}

/**
 * LA CLASSE EST-ELLE FERMÉE PARCE QU'AUCUNE SÉANCE N'EST IMPOSÉE ?
 *
 * RÉMY : « Je peux choisir qu'il ne puisse avoir accès à rien à la maison pour
 * la simple raison que pour le moment je veux suivre ce qu'ils font et voir le
 * debug ».
 *
 * ON NE RECALCULE PAS LA RÈGLE ICI. Le serveur a déjà répondu « fermé pour toi,
 * en ce moment » : il connaît le réglage de la classe ET la séance imposée, et
 * lui seul sait si celle-ci n'a pas expiré. Redériver cela sur trente appareils,
 * c'est se préparer trente réponses différentes.
 *
 * @returns {{ferme: boolean, mot: string}}
 */
export function fermeHorsSeance() {
    return {
        ferme: !!etat.horsSeance,
        mot: etat.horsSeanceMot || '',
        // LA LISTE EST EXCLUSIVE : ce qui n'y est pas ne s'ouvre pas, et il n'y
        // a rien d'autre à l'écran. Le serveur ne l'envoie QUE quand la porte
        // est fermée — hors de ce moment-là, elle ne voudrait rien dire.
        exos: Array.isArray(etat.horsSeanceExos) ? etat.horsSeanceExos : []
    };
}

export function consigneDuProf() {
    return etat.notice || '';
}

/** Le professeur a-t-il fermé le bac à sable pour cette heure ? */
export function bacFerme() { return !!etat.bacFerme; }

/**
 * LES JEUX QUE LE PROFESSEUR A MIS DANS LE BAC, ou `null` s'il n'y a pas
 * touché.
 *
 * LA DISTINCTION ENTRE `null` ET `[]` EST TOUT LE SENS DE CETTE FONCTION, et
 * c'est pour cela qu'elle ne rend pas un tableau par commodité. `jeuxDuBac`
 * ne retombe sur ses valeurs sûres que si la liste est ABSENTE ; lui rendre un
 * tableau vide à la place de `null` remplirait le bac d'un professeur qui
 * vient précisément de le vider.
 */
export function jeuxDuBacDuProf() {
    return Array.isArray(etat.bacJeux) ? etat.bacJeux : null;
}

/**
 * LE TEMPS DU BAC À SABLE, ET POURQUOI IL PART DE L'ÉLÈVE.
 *
 * RÉMY, interrogé sur ce qui doit borner les jeux du bac : « un temps, réglé
 * par vous ».
 *
 * Le compte part quand CET élève ouvre le bac, pas à l'heure de la classe :
 * celui qui finit dix minutes avant les autres a droit aux mêmes dix minutes de
 * jeu que celui qui finit en dernier. Un compte à rebours commun aurait puni le
 * rapide, ce qui est exactement l'inverse de ce que le bac récompense.
 *
 * L'instant d'ouverture est gardé SUR L'APPAREIL, comme le reste de l'état de
 * séance : un élève qui recharge sa page ne recommence pas son quart d'heure.
 *
 * @returns {{minutes:number, reste:number}|null} null = pas de limite
 */
export function resteDuBac(depuis = null, maintenant = Date.now()) {
    const minutes = Number(etat.bacMinutes) || 0;
    if (minutes <= 0) return null;
    if (!depuis) return { minutes, reste: minutes * 60 };
    const ecoule = Math.max(0, Math.round((maintenant - depuis) / 1000));
    return { minutes, reste: Math.max(0, minutes * 60 - ecoule) };
}

export function messagesNonLus() {
    return Array.isArray(etat.messages) ? etat.messages.slice() : [];
}

/**
 * LES MOTS D'UN CÔTÉ, LES INDICES DE L'AUTRE — parce qu'ils ne s'affichent pas
 * de la même façon.
 *
 * Le mot prend l'écran et se ferme d'un « J'ai lu » : c'est ce qu'il faut pour
 * « arrêtez tout, on corrige au tableau ». L'indice se pose à CÔTÉ de la
 * question : interrompre un élève pour lui souffler « regarde la retenue »
 * détruirait exactement la pensée qu'on veut aider.
 *
 * Un message sans genre est un mot — c'est ce qu'ils étaient tous avant.
 */
const genreDe = (m) => (m && m.genre === 'indice' ? 'indice' : 'mot');
export function motsNonLus() { return messagesNonLus().filter(m => genreDe(m) === 'mot'); }
export function indicesNonLus() { return messagesNonLus().filter(m => genreDe(m) === 'indice'); }

/**
 * CE QUE VOIT L'ÉLÈVE — ET LE PROFESSEUR NE VOIT RIEN DE TOUT CELA.
 *
 * Rémy : « je teste chez moi Safari pour l'élève et Chrome pour moi ; quand
 * j'envoie un mot genre Coucou, il apparaît en popup sur mon espace aussi ».
 *
 * SON NAVIGATEUR EST LES DEUX À LA FOIS, ET C'EST NORMAL. Une machine qui a
 * servi à essayer le côté élève garde son rattachement — c'est voulu, c'est
 * ce qui permet de continuer quand le réseau tombe. Elle continue donc de
 * recevoir la consigne, le verrou et les mots de la classe, même pendant que
 * son propriétaire est en mode professeur.
 *
 * ET RENVOYER À QUELQU'UN LE MOT QU'IL VIENT D'ÉCRIRE N'EST PAS QU'UNE GÊNE :
 * la fenêtre ne se ferme que par « J'ai lu », et ce bouton POSE L'ACCUSÉ DE
 * LECTURE. Le professeur, en se débarrassant de sa propre fenêtre, cochait
 * lui-même le mot comme lu — sa console lui disait alors qu'un élève l'avait
 * lu, ce qui était faux, et c'est sur cette coche qu'il décide de redire ou
 * non la consigne à voix haute.
 *
 * LA RÈGLE EST DONC ÉCRITE ICI, EN UN SEUL ENDROIT, et non répartie dans les
 * cinq affichages de l'écran. `rendre()` en faisait cinq appels indépendants ;
 * un sixième ajouté demain aurait réintroduit le défaut sans que rien ne le
 * dise. Ici, il n'y a qu'une porte, et elle est fermée d'un côté.
 *
 * ON NE JETTE RIEN, ON N'ACQUITTE RIEN : le professeur qui repasse côté élève
 * — pour montrer quelque chose à la classe — retrouve tout intact.
 *
 * @param {object} [opts] { professeur: bool }
 */
export function ceQueVoitLEleve(opts = {}) {
    if (opts.professeur) {
        return { consigne: '', verrouille: false, ecarte: false, ferme: null,
                 mots: [], indices: [], defi: null, defiTableau: null,
                 defiCumul: null, jeu: null, toutOuvert: 0 };
    }
    return {
        consigne: consigneDuProf(),
        verrouille: estVerrouille(),
        ecarte: estEcarte(),
        // LE PROFESSEUR QUI REPASSE CÔTÉ ÉLÈVE NE DOIT PAS SE FERMER LA PORTE :
        // c'est la même règle que pour le verrou et les mots, et elle est déjà
        // écrite une seule fois, juste au-dessus.
        ferme: fermeHorsSeance(),
        mots: motsNonLus(),
        indices: indicesNonLus(),
        // LE DÉFI PASSE PAR LA MÊME PORTE QUE LE RESTE, et il obéit à la même
        // règle : le professeur qui repasse côté élève ne se lance pas un défi
        // à lui-même.
        defi: defiEnCours(),
        defiTableau: tableauDuDefi(),
        // ET CE QUE LA CLASSE FAIT ENSEMBLE PASSE PAR LA MÊME PORTE. Il n'a
        // rien à montrer tout seul — la barre vit DANS la carte du défi, qui
        // est déjà fermée au professeur —, mais les deux côtés de cette porte
        // doivent rendre LA MÊME FORME : c'est tout ce qui empêche un septième
        // champ d'arriver un jour d'un côté seulement, et de passer.
        defiCumul: cumulDuDefi(),
        // ET LE JEU DE CLASSE PASSE PAR LA MÊME PORTE, avec la même règle : le
        // professeur qui repasse côté élève ne se lance pas un jeu à lui-même.
        jeu: jeuDeClasse(),
        // TOUT OUVERT, ET POUR COMBIEN DE SECONDES ENCORE (0 : fermé). Même
        // porte, même règle : le professeur qui repasse côté élève ne
        // s'annonce pas à lui-même qu'il vient d'ouvrir les exercices.
        toutOuvert: resteOuvert()
    };
}

/**
 * L'EXERCICE RETIRÉ DU PARCOURS. Le geste du professeur qui a constaté qu'un
 * exercice plante : il disparaît, comme s'il n'y avait jamais été. C'est plus
 * net que de le laisser en place grisé — un élève de sixième essaierait quand
 * même de cliquer dessus.
 */
/**
 * LA SÉANCE IMPOSÉE — ce que l'élève doit ouvrir sans rien choisir.
 * @returns {{pathId:string, name:string, path:object}|null}
 */
export function seanceImposee() {
    return etat.impose || null;
}

/**
 * LE FACTEUR DES DÉLAIS DE SES JEUX CHRONOMÉTRÉS (le temps majoré, remarques
 * 107 et 108, appliqué aux jeux pour Micro-Défis). 1 : le temps de tous ;
 * 1,33 : un tiers-temps ; `Infinity` : « sans chrono ». Sans réponse du
 * serveur — hors ligne, pas de classe —, le temps de tous.
 */
export function coefTempsDesJeux() {
    const c = Number(etat.coefTemps);
    if (etat.coefTemps === 0 || c === 0) return Infinity;
    return Number.isFinite(c) && c >= 1 ? c : 1;
}

/**
 * COMBIEN DE SECONDES RESTE-T-IL, corrigé de l'écart entre les horloges.
 *
 * Le serveur envoie l'INSTANT de fin et l'heure qu'il était chez lui ; on note
 * l'heure qu'il était ici à la réception. La différence est l'écart, et il ne
 * bouge plus. Sans cette correction, une tablette réglée dix minutes en avance
 * afficherait « temps écoulé » pendant que la classe travaille encore.
 *
 * ── UN COMPTE À REBOURS NE CONCERNE QUE CEUX QUI L'ONT VU COURIR ────────────
 *
 * RÉMY, séance donnée en deux fois : « j'ai arrêté avec le compte à rebours le
 * premier groupe et du coup quand le deuxième groupe s'est connecté, il avait
 * l'information temps écoulé ».
 *
 * Le compte à rebours est une donnée de CLASSE, gardée au serveur, et rien ne
 * l'efface quand il tombe à zéro : la classe porte encore `chrono_fin` une
 * heure plus tard. Le second groupe se connectait donc sur un temps écoulé qui
 * ne le concernait pas — et, pour ces élèves, la séance était finie avant
 * d'avoir commencé.
 *
 * UN DÉLAI DE GRÂCE N'AURAIT RIEN RÉGLÉ : entre deux groupes, il y a cinq
 * minutes d'interclasse, moins que n'importe quel délai qu'on aurait osé
 * écrire. Et ce n'est pas une question de DURÉE, c'est une question de QUI :
 * « Temps écoulé » a un sens pour celui qui a vu les minutes descendre, et
 * aucun pour celui qui arrive après.
 *
 * ON NE L'EFFACE PAS AU SERVEUR NON PLUS — pas depuis ICI, en tout cas. Trente
 * élèves interrogent la classe toutes les dix secondes : le premier à constater
 * zéro effacerait le chrono des vingt-neuf autres, qui le regardaient. La
 * mémoire est donc sur l'appareil, où elle appartient.
 *
 * ── CE QUI MANQUAIT À CETTE RÈGLE ───────────────────────────────────────────
 *
 * RÉMY, plus tard : « Les élèves ont fait une nouvelle séance. Certains étaient
 * déjà connectés et malgré la nouvelle séance c'était donné temps écoulé ».
 *
 * `vuCourir` protège celui qui ARRIVE APRÈS, et lui seul. Celui qui ne s'est
 * JAMAIS déconnecté a bel et bien vu les minutes descendre : il gardait donc le
 * bandeau rouge en travers de sa séance neuve, et `terminerLeTravail()` clôturait
 * le parcours qu'il venait d'ouvrir. La réponse ne pouvait pas être écrite ici —
 * ce n'est plus une question de QUI, c'est une question de QUELLE SÉANCE, et
 * l'ardoise ne sait pas laquelle est en cours. Elle est donc au serveur, et au
 * seul endroit où la séance change : l'action `imposer` éteint le compte à
 * rebours de la précédente, une fois, pour toute la classe à la fois.
 *
 * ↔ `api/index.php`, action « imposer » — l'autre moitié de cette règle. Ces
 *   deux commentaires sont à lire ensemble ; l'un sans l'autre fait écrire un
 *   délai de grâce, qui ne réglerait ni l'un ni l'autre des deux cas.
 *
 * @returns {{reste:number, aZero:string}|null} `reste` en secondes, jamais négatif
 */
export function tempsRestant(maintenant = Math.floor(Date.now() / 1000)) {
    if (!etat.chrono || !etat.chrono.finAt) return null;
    // ON NE CORRIGE QUE SI LES DEUX HEURES SONT DE VRAIES HEURES.
    //
    // L'écart n'a de sens que si le serveur a bien envoyé la sienne. Sur un
    // serveur plus ancien — ou sur un état fabriqué à la main — le champ est
    // absent, et le prendre pour zéro ferait croire à un décalage de
    // cinquante-six ans : le compte à rebours afficherait alors n'importe quoi,
    // ce qui est pire que de ne rien afficher. Un milliard et demi de secondes
    // depuis 1970, c'est 2017 : en dessous, ce n'est pas une heure, c'est une
    // valeur qui traîne.
    const VRAIE_HEURE = 1.5e9;
    const ecart = (etat.maintenant > VRAIE_HEURE && etat.recuA > VRAIE_HEURE)
        ? (etat.maintenant - etat.recuA) : 0;
    const reste = etat.chrono.finAt - (maintenant + ecart);
    const dit = { reste: Math.max(0, reste), aZero: etat.chrono.aZero || 'terminer' };
    if (reste > 0) return dit;
    // Il est à zéro : on ne l'annonce qu'à ceux qui l'ont vu courir.
    return etat.vuCourir === etat.chrono.finAt ? dit : null;
}

/**
 * LE DÉFI EN COURS, AVEC LE TEMPS QU'IL RESTE VRAIMENT.
 *
 * LA MÊME CORRECTION D'HORLOGE QUE LE COMPTE À REBOURS, et pour une raison plus
 * forte encore : ici le chiffre décide d'un CLASSEMENT. Deux ardoises mal
 * réglées donneraient deux minutes de longueurs différentes, et le score ne
 * voudrait plus rien dire.
 *
 * @returns {{exo:string, graine:string, mode:string, reste:number, duree:number}|null}
 */
export function defiEnCours(maintenant = Math.floor(Date.now() / 1000)) {
    const d = etat.defi;
    if (!d || !d.fin) return null;
    const VRAIE_HEURE = 1.5e9;
    const ecart = (etat.maintenant > VRAIE_HEURE && etat.recuA > VRAIE_HEURE)
        ? (etat.maintenant - etat.recuA) : 0;
    const ici = maintenant + ecart;
    const reste = d.fin - ici;
    if (reste <= 0) return null;
    // ── LES MANCHES, LUES SUR LA MÊME HORLOGE QUE LE RESTE ────────────────
    //
    // RÉMY : « Le défi ca cartonne, des idées dans ce style ». Trois manches de
    // quarante secondes donnent au professeur deux pauses pour commenter, et la
    // classe repart sur sa lancée.
    //
    // ON NE COMPTE PAS LES MANCHES, ON LES CALCULE. Une ardoise qui tiendrait
    // son propre compteur de manches dériverait de celle du voisin au premier
    // onglet mis en arrière-plan — c'est le défaut qu'on a déjà corrigé deux
    // fois sur ce même écran. Le rang de la manche est une FONCTION de
    // l'horloge du serveur, comme le temps restant : deux ardoises qui lisent
    // la même seconde lisent forcément la même manche.
    const manches = Math.max(1, Math.round(Number(d.manches) || 1));
    const pause = manches > 1 ? Math.max(0, Math.round(Number(d.pause) || 0)) : 0;
    // SANS `duree`, C'EST UN DÉFI D'AVANT LES MANCHES : une seule reprise, qui
    // dure tout le défi. Un parcours lancé hier ne doit pas changer de forme.
    const dureeManche = Math.max(1, Math.round(Number(d.duree) || (d.fin - d.debut)));
    const cycle = dureeManche + pause;
    const ecoule = Math.max(0, ici - d.debut);
    const rang = Math.min(manches, Math.floor(ecoule / cycle) + 1);
    const dansLeCycle = ecoule - (rang - 1) * cycle;
    // EN PAUSE : la manche est finie et ce n'est pas la dernière. Pendant la
    // dernière, il n'y a plus de pause — le défi s'arrête.
    const enPause = manches > 1 && rang < manches && dansLeCycle >= dureeManche;
    return {
        exo: d.exo,
        graine: d.graine,
        mode: d.mode === 'saisie' ? 'saisie' : 'qcm',
        debut: d.debut,
        // COMBIEN DE SECONDES AVANT LE DÉPART — le serveur annonce le défi
        // douze secondes à l'avance pour que les trente ardoises l'aient reçu
        // avant qu'il commence. Tant que c'est positif, on ne pose aucune
        // question : on montre le compte à rebours de l'annonce.
        avant: Math.max(0, d.debut - ici),
        reste,
        duree: Math.max(1, d.fin - d.debut),
        // ── COMMENT CE DÉFI SE COMPTE, ET CE QU'ON MONTRE PENDANT ────────
        //
        // `but` à ZÉRO veut dire « pas de but commun » : c'est le défi
        // ordinaire, celui du classement. Les deux réglages sont
        // indépendants — on peut viser trois cents points EN DEUX ÉQUIPES, et
        // c'est même la façon la plus vivante de jouer.
        but: Math.max(0, Math.round(Number(d.but) || 0)),
        equipes: !!d.equipes,
        // CE QUE COÛTE UNE FAUTE, en bonnes réponses. Rémy : « j'ai un élève
        // qui a cliqué n'importe quoi en qcm et aue plein de point ».
        //
        // ABSENT VEUT DIRE « LE DÉFAUT » (une), et non « sans pénalité » : un
        // défi annoncé par un serveur qui n'a pas encore la colonne ne doit
        // pas ramener en silence le barème qu'on vient de corriger. Zéro, lui,
        // est un choix du professeur et se respecte.
        malus: d.malus === undefined || d.malus === null
            ? 1 : Math.max(0, Math.min(2, Math.round(Number(d.malus) || 0))),
        // LES RÉGLAGES DE L'EXERCICE POUR CE DÉFI — la marche choisie, le plus
        // souvent. Rémy : « quand ce sont des exercices à pas, je ne peux
        // choisir le pas ». Vide veut dire « ceux de l'exercice », c'est-à-dire
        // le défi d'avant cette version : un parcours lancé hier ne change pas
        // de forme.
        params: (d.params && typeof d.params === 'object') ? d.params : {},
        // SUR QUOI ON CLASSE : '' (au score), 'progres' ou 'paliers'. Rémy,
        // 2 décembre : « mieux classer ». Les trois seuils et le record de CET
        // élève arrivent avec le défi, UNE FOIS : la barre qu'il regarde en
        // jouant n'a ensuite plus besoin du serveur. Voir `core/defiClassement.js`.
        classement: d.classement === 'progres' || d.classement === 'paliers' ? d.classement : '',
        paliers: (d.paliers && typeof d.paliers === 'object') ? d.paliers : null,
        monRecord: (d.monRecord === null || d.monRecord === undefined)
            ? null : Math.max(0, Math.round(Number(d.monRecord) || 0)),
        manches,
        dureeManche,
        // OÙ L'ON EN EST : la manche, ce qu'il y reste, et la pause s'il y en a
        // une. Trois nombres, et l'écran n'a plus qu'à les montrer.
        manche: rang,
        enPause,
        resteManche: enPause ? 0 : Math.max(0, dureeManche - dansLeCycle),
        resteAvantManche: enPause ? Math.max(0, cycle - dansLeCycle) : 0
    };
}

/**
 * LE TABLEAU DE SCORES, quand le défi vient de finir.
 *
 * RÉMY A CHOISI « PODIUM + TA PLACE » : trois prénoms et sa ligne à lui.
 * Afficher les trente prénoms classés devant toute la classe désignerait le
 * dernier à chaque défi — et ce sont justement les élèves dont il parlait la
 * veille. Le serveur a déjà coupé ; on ne fait que relayer.
 */
/**
 * CE QUE LA CLASSE A MARQUÉ ENSEMBLE, pendant que le défi tourne.
 *
 * RÉMY : « Le défi ca cartonne, des idées dans ce style ». La barre de la
 * classe, les deux équipes et le record se lisent tous ici — c'est UNE addition
 * faite au serveur, et trois façons de la montrer. Elle voyage dans la réponse
 * du battement, sans une requête de plus.
 *
 * @returns {{points:number, participants:number, equipes:number[],
 *            moi:number, noms:object, record:?object}|null}
 */
/**
 * LE JEU DE CLASSE EN COURS, ou rien.
 *
 * ON NE REND QUE CE QUI EST VIVANT, comme pour le défi : une partie dont la
 * fin est passée n'est plus une partie. L'écran n'a donc aucune règle à
 * appliquer — il reçoit un jeu, ou il n'en reçoit pas.
 *
 * ET LE TEMPS SE RELIT SUR L'HORLOGE DU SERVEUR : `reste` et `avant` arrivent
 * déjà comptés, pour la raison qui a déjà servi trois fois sur cet écran — un
 * onglet en arrière-plan fige les minuteurs du navigateur, et deux élèves
 * finiraient à dix secondes d'écart.
 */
export function jeuDeClasse() {
    const j = etat.jeu;
    if (!j || !j.type) return null;
    const VRAIE_HEURE = 1.5e9;
    const ecart = (etat.maintenant > VRAIE_HEURE && etat.recuA > VRAIE_HEURE)
        ? (etat.maintenant - etat.recuA) : 0;
    const ici = Math.floor(Date.now() / 1000) + ecart;
    const reste = (j.fin || 0) - ici;
    if (reste <= 0) return null;
    return { ...j, reste, avant: Math.max(0, (j.debut || 0) - ici) };
}

export function cumulDuDefi() {
    return etat.defiCumul || null;
}

export function tableauDuDefi() {
    const t = etat.defiTableau;
    return t && Array.isArray(t.podium) ? t : null;
}

/**
 * LE PROFESSEUR M'ENVOIE À UNE ÉTAPE — remarque 162.
 *
 * Rémy : « je débloque facilement ou j'envoie à un exercice », et il y va
 * « Tout de suite ». Le serveur n'en garde qu'un par élève, le dernier ; son
 * `id` dit au meneur s'il l'a déjà suivi (voir `suivreLEnvoi` dans runner.js).
 *
 * @returns {{id: string, stepId: string}|null}
 */
export function envoiDuProf() {
    const a = etat.allerA;
    return (a && a.id && a.stepId) ? { id: String(a.id), stepId: String(a.stepId) } : null;
}

export function estRetire(exerciceId) {
    return !!exerciceId && etat.removed.includes(exerciceId);
}

/**
 * LE SAUT AUTORISÉ. L'exercice reste, mais un bouton « passer » apparaît :
 * l'élève qui s'y casse les dents continue son parcours, et l'étape ne compte
 * ni pour ni contre lui — elle n'a aucune tentative, donc aucun poids dans la
 * note (voir `gradeRun`, qui agrège les tentatives et non les étapes).
 *
 * ── ET IL S'ÉTEINT AVEC LA SÉANCE, MAIS CE N'EST PAS ICI QUE ÇA SE DÉCIDE ──
 *
 * RÉMY : « est ce possible si sur un parcours, j'ai autorisé à passer
 * l'exercice, sur un autre parcours, cette même exercice peut se passer aussi,
 * j'ai l'impression que c'est ce qui est arrivé d'une séance sur l'autre ? »
 * C'était mesuré : oui, la permission ne s'éteignait jamais. Puis : « attache
 * le à la séance, pour le parcours on a déjà des sauts optionnels ».
 *
 * CETTE FONCTION N'EN SAIT RIEN, ET C'EST VOULU. La liste qu'elle lit est déjà
 * filtrée par le serveur, qui seul connaît la séance imposée et son échéance.
 * Lui faire refaire ce calcul ici, sur trente appareils dont les horloges ne
 * s'accordent pas, produirait trente réponses — et c'est exactement la raison
 * pour laquelle le compte à rebours, juste au-dessus, est écrit comme il est.
 *
 * ── `*` VEUT DIRE « TOUS », ICI AUSSI ───────────────────────────────────────
 *
 * RÉMY : « il faudrait aussi pouvoir mais seulement pour le direct permettre
 * de débloquer tous les exercices (et aussi au cas par cas pour l'élève) quand
 * on clique dessus ».
 *
 * La convention existait déjà pour la calculatrice (voir `calculatriceAccordee`
 * juste dessous) : la table dit « ce réglage vaut pour cet exercice », et
 * l'exercice `*` est l'exercice « tous ». Elle vaut maintenant pour le saut —
 * le serveur ne l'accorde qu'à un ÉLÈVE NOMMÉ, jamais à la classe, parce que
 * sauter tout pour trente, ce n'est pas un réglage, c'est annuler la séance.
 */
export function peutSauter(exerciceId) {
    const liste = etat.skippable || [];
    if (!liste.length) return false;
    return liste.includes('*') || (!!exerciceId && liste.includes(exerciceId));
}

/**
 * LA CALCULATRICE, ACCORDÉE EN DIRECT.
 *
 * RÉMY : « pourrait-on autoriser dans les options l'utilisation de la
 * calculatrice ou le permettre en direct à un groupe ou aux élèves (on pourrait
 * sélectionner dans le direct) ».
 *
 * TROIS PORTES MÈNENT À CE BOUTON, et elles ne se remplacent pas :
 *   · l'exercice l'autorise par nature (`exo.calculatrice`, dans le catalogue) ;
 *   · le professeur l'a cochée en construisant son parcours (réglage d'étape) ;
 *   · il vient de l'accorder, en pleine heure, à la classe ou à des élèves.
 *
 * C'est la troisième que cette fonction répond. L'exercice `*` vaut pour toute
 * la séance : c'est le « vous pouvez prendre la calculatrice » qu'on dit à voix
 * haute, et qui ne se répète pas à chaque exercice.
 */
export function calculatriceAccordee(exerciceId) {
    const liste = etat.calculatrice || [];
    if (!liste.length) return false;
    return liste.includes('*') || (!!exerciceId && liste.includes(exerciceId));
}

/** Retire du parcours les étapes que le professeur a supprimées. */
export function filtrerEtapes(etapes) {
    if (!etat.removed.length || !Array.isArray(etapes)) return etapes;
    return etapes.filter(e => !estRetire(e && e.exercise && e.exercise.id));
}

/**
 * « Je l'ai lu. » On l'enlève de la liste tout de suite — l'élève a fermé le
 * message, il ne doit pas le revoir même si le serveur ne répond pas — et l'on
 * prévient le serveur en arrière-plan, pour la coche du professeur.
 */
export async function direLu(ids) {
    const liste = (Array.isArray(ids) ? ids : [ids]).filter(Boolean);
    if (!liste.length) return;
    etat = { ...etat, messages: etat.messages.filter(m => !liste.includes(m.id)) };
    globalStore.set(CLE, etat).catch(() => {});
    prevenir();
    try {
        const { apiEleve } = await import('./sync.js');
        await apiEleve('/messages/read', { ids: liste });
    } catch (err) {
        // Le message est lu chez l'élève, et c'est le principal. Le professeur
        // verra « pas encore lu » — un défaut d'affichage, pas une perte.
        console.info('[séance] accusé de lecture reporté :', err.message);
    }
}

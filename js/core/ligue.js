// LA LIGUE DE LA CLASSE — les règles, sans écran ni serveur.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY : « je sens que les élèves adorent s'affronter, je pense qu'il faut
// creuser là bas car il y a une vraie motivation à apprendre », puis « que
// pourrait on mettre en place pour "forcer" à apprendre », « Si un élève se
// plante, on lui explique comment se corriger » et « il faut vraiment axer la
// motivation sur l'apprentissage ».
//
// CE QU'IL A VALIDÉ, EN MAQUETTES (tools/tmp/ligue/maquettes.html) : chacun
// affronte des camarades de SON niveau ; une défaite se rattrape EN APPRENANT
// (la revanche se mérite) ; les questions ratées REVIENNENT dans les duels
// suivants ; au mur, chaque division ne montre que les siens.
//
// ── LE SERVEUR TRANCHE, CE FICHIER EN EST LE MIROIR ──────────────────────
//
// Les cotes, le vainqueur, le verrou de la revanche et le rappel sont tenus
// par `api/lib/ligue.php` : une cote calculée sur la tablette se tricherait
// d'une ligne dans la console. Ce module redit les MÊMES règles pour que
// l'écran puisse les MONTRER (la jauge vers la division suivante, « tu
// gagnerais 14 points », le vainqueur dès que les deux ont joué) sans
// attendre un aller-retour. `tests/ligue.test.mjs` fait calculer l'Elo aux
// deux et compare : une règle écrite deux fois qui n'est pas comparée finit
// toujours par diverger.

/** Tout le monde commence là — la cote d'un élève qui n'a jamais joué. */
export const COTE_DEPART = 1000;
/** Le poids d'un duel. 24 : un duel gagné contre un égal rapporte 12 points. */
export const K = 24;
/** Les bornes des divisions : Bronze < 1100 ≤ Argent < 1200 ≤ Or. */
export const SEUIL_ARGENT = 1100;
export const SEUIL_OR = 1200;
/** Un duel, c'est cinq questions, les mêmes pour les deux. */
export const QUESTIONS_PAR_DUEL = 5;
/** Combien d'adversaires « à ta mesure » on propose. */
export const ADVERSAIRES = 3;
/** La revanche s'ouvre après autant de bonnes réponses DE SUITE. */
export const DE_SUITE = 3;
/** Ce que l'entraînement réussi rend de cote. */
export const BONUS_ENTRAINEMENT = 6;
/** Une question ratée revient deux jours plus tard. */
export const RAPPEL_JOURS = 2;
/** Un duel que l'un des deux n'a pas joué en 48 h expire sans rien changer. */
export const DUREE_DUEL_S = 48 * 3600;
/** Les places des questions de rappel dans la série : la 2ᵉ, puis la 4ᵉ. */
export const PLACES_DU_RAPPEL = [1, 3];

// ANTI-HASARD PENDANT LE DUEL — l'esprit de `clicsAuHasard.js`, resserré.
//
// Là-bas, il faut TROIS réponses fausses en moins de deux secondes pour
// imposer une pause de cinq. Un duel n'a que cinq questions : trois éclairs
// fausses, c'est déjà le duel perdu, et la pause arriverait après la bataille.
// Ici, UNE réponse fausse donnée en moins de 1,2 s impose trois secondes de
// lecture — et ces trois secondes COMPTENT dans son temps : marteler coûte
// donc au départage, ce qui est exactement l'inverse de ce qu'il espérait.
export const ECLAIR_MS = 1200;
export const PAUSE_LECTURE_MS = 3000;

/** Une réponse fausse et trop rapide pour avoir été lue ? */
export function reponseEclair(juste, ms) {
    const t = Number(ms);
    return !juste && Number.isFinite(t) && t >= 0 && t < ECLAIR_MS;
}

/**
 * L'ARRONDI DES POINTS DE COTE, ÉCRIT POUR ÊTRE LE MÊME EN PHP.
 *
 * `Math.round(-2.5)` vaut −2 en JavaScript et `round(-2.5)` vaut −3 en PHP.
 * `floor(x + 0,5)` est écrit à l'identique des deux côtés et rend la même
 * chose partout. HONNÊTEMENT : MESURÉ par `tools/epreuveTombe.mjs`, l'écart ne
 * se produit sur aucune cote entière — l'Elo ne tombe jamais pile sur une
 * demie —, et remettre `round()` côté PHP ne fait rien tomber. C'est une
 * précaution, pas une correction : la règle écrite pareil ne coûte rien.
 */
export function arrondi(x) {
    return Math.floor(x + 0.5);
}

/**
 * CE QUE GAGNE (OU PERD) A, en points entiers.
 *
 * L'Elo des échecs, tel quel : on attend de A le score
 * `1 / (1 + 10^((cb − ca) / 400))`, et il gagne K fois l'écart entre ce qu'il
 * a fait et ce qu'on attendait. Battre plus fort que soi rapporte beaucoup,
 * battre plus faible presque rien — c'est ce qui rend le défi d'un camarade
 * de son niveau plus intéressant que la chasse aux faibles.
 *
 * B REÇOIT L'OPPOSÉ EXACT : une ligue où l'on arrondit chacun de son côté
 * fabrique ou détruit des points à chaque duel, et la moyenne de la classe
 * dérive sans que personne n'ait joué mieux.
 *
 * @param {number} ca  cote de A
 * @param {number} cb  cote de B
 * @param {number} sa  1 si A gagne, 0,5 pour un nul, 0 s'il perd
 * @returns {number}   le changement de cote de A (B prend l'opposé)
 */
export function deltaElo(ca, cb, sa) {
    const attendu = 1 / (1 + Math.pow(10, (Number(cb) - Number(ca)) / 400));
    return arrondi(K * (Number(sa) - attendu));
}

/** La division d'une cote : 'bronze', 'argent' ou 'or'. */
export function divisionDe(cote) {
    const c = Number(cote);
    if (c >= SEUIL_OR) return 'or';
    if (c >= SEUIL_ARGENT) return 'argent';
    return 'bronze';
}

/** Le nom et le blason d'une division, pour l'écran. */
export const DIVISIONS = {
    or: { nom: 'Or', blason: '👑' },
    argent: { nom: 'Argent', blason: '🛡' },
    bronze: { nom: 'Bronze', blason: '🥉' }
};

/**
 * OÙ IL EN EST DANS SA DIVISION — la jauge de « Ma ligue ».
 *
 * Bronze n'a pas de plancher (on part de 1000, on peut descendre) : la jauge
 * y part de 1000 − 100. En Or, il n'y a plus de division au-dessus, et la
 * jauge le dit plutôt que de mentir sur un objectif qui n'existe pas.
 *
 * @returns {{part:number, reste:number, suivante:string|null}}
 */
export function versLaSuivante(cote) {
    const c = Number(cote);
    const d = divisionDe(c);
    if (d === 'or') return { part: 1, reste: 0, suivante: null };
    const haut = d === 'argent' ? SEUIL_OR : SEUIL_ARGENT;
    const bas = d === 'argent' ? SEUIL_ARGENT : SEUIL_ARGENT - 200;
    const part = Math.max(0, Math.min(1, (c - bas) / (haut - bas)));
    return { part, reste: Math.max(0, haut - c), suivante: d === 'argent' ? 'or' : 'argent' };
}

/**
 * QUI A GAGNÉ ? Le plus de bonnes réponses ; à égalité, le plus rapide ;
 * égalité parfaite : nul. C'est la décision prise avec Rémy pour un duel joué
 * par deux tablettes qui ne s'attendent pas.
 *
 * @param {{bonnes:number, ms:number}} a
 * @param {{bonnes:number, ms:number}} b
 * @returns {'a'|'b'|'nul'}
 */
export function vainqueur(a, b) {
    const ba = Number(a && a.bonnes) || 0, bb = Number(b && b.bonnes) || 0;
    if (ba !== bb) return ba > bb ? 'a' : 'b';
    const ma = Number(a && a.ms) || 0, mb = Number(b && b.ms) || 0;
    if (ma !== mb) return ma < mb ? 'a' : 'b';
    return 'nul';
}

/**
 * LES ADVERSAIRES À SA MESURE : les camarades de cote la plus proche.
 *
 * À ÉCART ÉGAL, L'ORDRE EST FIXE (par identifiant) et non tiré au sort : le
 * serveur vérifie qu'on défie bien l'un d'eux, et il doit trouver les mêmes
 * trois que l'écran.
 *
 * @param {{id:string, cote:number}} moi
 * @param {Array<{id:string, cote:number}>} autres
 * @param {number} [n]
 */
export function adversairesALaMesure(moi, autres, n = ADVERSAIRES) {
    const c = Number(moi && moi.cote) || COTE_DEPART;
    return (autres || [])
        .filter(x => x && x.id && x.id !== (moi && moi.id))
        .map(x => ({ ...x, ecart: Math.abs((Number(x.cote) || COTE_DEPART) - c) }))
        .sort((x, y) => x.ecart - y.ecart || (x.id < y.id ? -1 : x.id > y.id ? 1 : 0))
        .slice(0, n);
}

/**
 * LA SÉRIE D'UN DUEL : cinq « specs » {ex, graine, n}, les mêmes pour les deux.
 *
 * UNE SPEC ET NON UNE QUESTION : le serveur ne sait pas faire de maths et n'a
 * pas à en savoir. Une spec suffit à chaque tablette pour fabriquer la même
 * question, exactement comme le défi (`questionDuDefi` : `makeRng(graine-n)`).
 *
 * ET C'EST CE QUI PERMET LE RAPPEL : une question ratée il y a deux jours est
 * une spec rangée au serveur ; on la glisse à la place de la 2ᵉ ou de la 4ᵉ
 * question, et les deux joueurs l'ont — c'est juste, ils jouent la même série.
 * Elle porte `pour` (l'élève à qui elle appartient) : c'est lui, et lui seul,
 * qui voit « 🔁 question de ton rappel ».
 *
 * @param {string} notion   l'exercice tiré par le serveur
 * @param {string} graine
 * @param {Array<{id:string, ex:string, graine:string, n:number, pour:string}>} rappels  au plus deux
 */
export function composerSerie(notion, graine, rappels = []) {
    const serie = [];
    for (let n = 0; n < QUESTIONS_PAR_DUEL; n++) serie.push({ ex: notion, graine, n });
    (rappels || []).filter(Boolean).slice(0, PLACES_DU_RAPPEL.length).forEach((r, i) => {
        serie[PLACES_DU_RAPPEL[i]] = { ex: r.ex, graine: r.graine, n: Number(r.n) || 0, pour: r.pour, rappel: r.id };
    });
    return serie;
}

/**
 * L'ENTRAÎNEMENT DE LA REVANCHE : une réponse de plus dans la série.
 *
 * TROIS DE SUITE, ET UNE ERREUR REMET À ZÉRO. Rémy : « que pourrait on mettre
 * en place pour "forcer" à apprendre ». Trois réponses justes ÉPARSES peuvent
 * venir du hasard (une chance sur quatre chacune) ; trois À LA SUITE, c'est
 * une chance sur soixante-quatre — c'est la notion qui est sue.
 *
 * @param {{serie:number, ouverte:boolean}} etat
 * @param {boolean} juste
 */
export function serieDeRevanche(etat, juste) {
    if (etat && etat.ouverte) return { serie: etat.serie, ouverte: true };
    const serie = juste ? (Number(etat && etat.serie) || 0) + 1 : 0;
    return { serie, ouverte: serie >= DE_SUITE };
}

/**
 * LES QUATRE PROPOSITIONS D'UNE QUESTION — et la bonne en fait TOUJOURS partie.
 *
 * Le défi prend les quatre premières (`choices.slice(0, 4)`). Pour les cent
 * quatre exercices qui en donnent exactement quatre, c'est la même chose. Pour
 * les deux qui en donnent plus (six et douze, mesuré sur le catalogue), la
 * bonne réponse pouvait tomber en cinquième place : la question n'avait alors
 * plus de réponse juste, et un duel ne se rejoue pas. On garde donc la bonne,
 * et les premières fausses dans l'ordre du générateur — l'ordre reste celui
 * de la graine, le même sur les deux tablettes.
 */
export function quatreChoix(choices) {
    const tous = Array.isArray(choices) ? choices : [];
    if (tous.length <= 4) return tous.slice();
    const bonne = tous.findIndex(c => c && c.correct);
    if (bonne < 0 || bonne < 4) return tous.slice(0, 4);
    const garde = tous.slice(0, 3);
    garde.splice(bonne % 4, 0, tous[bonne]);
    return garde;
}

/** « 1 240 » : les cotes s'écrivent avec l'espace des milliers, comme au mur. */
export function ecrireCote(cote) {
    const c = Math.round(Number(cote) || 0);
    const s = String(Math.abs(c)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (c < 0 ? '−' : '') + s;
}

/** « +12 », « −8 », « 0 » — avec le vrai signe moins. */
export function ecrireEcart(d) {
    const v = Math.round(Number(d) || 0);
    if (v > 0) return `+${v}`;
    if (v < 0) return `−${-v}`;
    return '0';
}

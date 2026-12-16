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
 * UN TIRAGE QUI SE REJOUE : FNV-1a sur 32 bits, octet par octet (UTF-8).
 *
 * Écrit pour rendre EXACTEMENT le même nombre que `ligueBrassage` en PHP — le
 * serveur vérifie qu'on défie bien l'un des trois proposés, il doit donc tirer
 * les mêmes. `Math.imul` et `>>> 0` tiennent le calcul sur 32 bits non signés,
 * comme le `& 0xffffffff` de l'autre côté.
 */
export function brassage(texte) {
    let h = 0x811c9dc5;
    for (const o of new TextEncoder().encode(String(texte))) {
        h = Math.imul(h ^ o, 0x01000193) >>> 0;
    }
    return h >>> 0;
}

/** « 2026-12-16 » : le jour d'une date, à l'heure locale. */
export function jourDe(date = new Date()) {
    const d = date instanceof Date ? date : new Date(date);
    const z = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

const cmpId = (x, y) => (x < y ? -1 : x > y ? 1 : 0);

/**
 * LES ADVERSAIRES À SA MESURE : les camarades de cote la plus proche.
 *
 * À ÉCART ÉGAL, UN TIRAGE PROPRE À CHAQUE ÉLÈVE ET À CHAQUE JOUR. Rémy : « je
 * suis souvent en salle informatique avec 15 ou 25 élèves ». Au premier cours
 * toutes les cotes valent 1 000 : départagés par l'identifiant, comme au
 * premier lot, les vingt-cinq voyaient les MÊMES trois camarades — MESURÉ,
 * 4 élèves distincts dans l'union des vingt-cinq listes. Le tirage dépend de
 * (moi, lui, jour) : deux élèves n'ont pas la même liste, et un élève qui
 * recharge sa page dans la journée retrouve la sienne. Le serveur fait le même
 * tirage (`ligueALaMesure`) : il vérifie qu'on défie l'un des trois.
 *
 * @param {{id:string, cote:number}} moi
 * @param {Array<{id:string, cote:number}>} autres
 * @param {number} [n]
 * @param {string} [jour]  « AAAA-MM-JJ » ; celui du serveur quand on compare
 */
export function adversairesALaMesure(moi, autres, n = ADVERSAIRES, jour = jourDe()) {
    const c = Number(moi && moi.cote) || COTE_DEPART;
    const moiId = (moi && moi.id) || '';
    return (autres || [])
        .filter(x => x && x.id && x.id !== moiId)
        .map(x => ({ ...x, ecart: Math.abs((Number(x.cote) || COTE_DEPART) - c),
            tirage: brassage(`${moiId}|${x.id}|${jour}`) }))
        .sort((x, y) => x.ecart - y.ecart || x.tirage - y.tirage || cmpId(x.id, y.id))
        .slice(0, n)
        .map(({ tirage, ...x }) => x);
}

/** La clé d'une paire, dans un sens ou dans l'autre. */
export function cleDePaire(x, y) {
    return x < y ? `${x}|${y}` : `${y}|${x}`;
}

/**
 * LES PAIRES D'UNE MANCHE — « Lancer une manche », pour toute la salle.
 *
 * Rémy : « je suis souvent en salle informatique avec 15 ou 25 élèves. Je peux
 * lancer une ligue avec tout le monde ? ». Le serveur apparie d'un coup ceux
 * qui sont EN LIGNE (le même critère que l'écran du direct) :
 *
 *   · PAR COTE PROCHE : on trie par cote, et l'on prend 1-2, 3-4… Les égalités
 *     (tout le monde à 1 000 au premier cours) sont départagées par un tirage
 *     du jour, sans quoi ce seraient toujours les mêmes paires ;
 *   · ON ÉVITE DE REMETTRE ENSEMBLE ceux qui viennent de s'affronter à la
 *     manche précédente : à cotes égales, le tirage du jour redonnerait
 *     exactement les mêmes paires. Chacun prend le premier libre qui n'est pas
 *     son adversaire d'avant ; puis on RÉPARE une paire répétée en l'échangeant
 *     avec une autre, quand un échange existe. Quand rien ne l'évite (deux
 *     élèves en ligne), la paire se rejoue : mieux vaut un duel qu'aucun ;
 *   · NOMBRE IMPAIR : le dernier (la plus petite cote) reste seul — il jouera
 *     contre le fantôme d'un camarade, voir `ligueFantome` au serveur. Pas
 *     deux fois de suite le même quand on peut l'éviter : celui qui était seul
 *     à la manche d'avant cède sa place au suivant.
 *
 * @param {Array<{id:string, cote:number}>} joueurs  les élèves en ligne
 * @param {{jour?:string, evite?:Array<[string,string]>, dejaSeul?:string|null}} [o]
 * @returns {{paires:Array<[string,string]>, seul:string|null}}
 */
export function apparierLaManche(joueurs, o = {}) {
    const jour = o.jour || '';
    const evite = new Set((o.evite || []).map(([x, y]) => cleDePaire(x, y)));
    const interdite = (x, y) => evite.has(cleDePaire(x, y));
    const l = (joueurs || []).filter(x => x && x.id)
        .map(x => ({ id: String(x.id), cote: Number(x.cote) || COTE_DEPART, tirage: brassage(`${x.id}|${jour}`) }))
        .sort((x, y) => y.cote - x.cote || x.tirage - y.tirage || cmpId(x.id, y.id));
    let seul = null;
    if (l.length % 2) {
        let k = l.length - 1;
        if (o.dejaSeul && l[k].id === o.dejaSeul && l.length > 1) k--;
        seul = l.splice(k, 1)[0].id;
    }
    const libres = l.map(x => x.id);
    const paires = [];
    while (libres.length >= 2) {
        const a = libres.shift();
        let j = libres.findIndex(b => !interdite(a, b));
        if (j < 0) j = 0;
        paires.push([a, libres.splice(j, 1)[0]]);
    }
    for (let i = 0; i < paires.length; i++) {
        if (!interdite(paires[i][0], paires[i][1])) continue;
        for (let k = 0; k < paires.length; k++) {
            if (k === i) continue;
            const [a, b] = paires[i];
            const [c, d] = paires[k];
            if (!interdite(a, c) && !interdite(b, d)) { paires[i] = [a, c]; paires[k] = [b, d]; break; }
            if (!interdite(a, d) && !interdite(b, c)) { paires[i] = [a, d]; paires[k] = [b, c]; break; }
        }
    }
    return { paires, seul };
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

/** « le fantôme d'Inès », « le fantôme de Tom » — l'élision devant une voyelle. */
export function fantomeDe(prenom) {
    const p = String(prenom || '').trim();
    return `le fantôme ${/^[aeiouyhàâäéèêëîïôöûüœ]/i.test(p) ? "d'" : 'de '}${p}`;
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

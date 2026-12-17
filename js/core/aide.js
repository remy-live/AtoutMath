// L'AIDE À LA RÉPONSE — la progressivité qui ne dépend d'aucune notion.
//
// Il y a deux progressivités dans un exercice, et les confondre est ce qui a
// fait qu'il n'y en a presque nulle part :
//
//   · L'ÉTAPE — quel contenu, quelle difficulté. Seul le générateur le sait :
//     personne d'autre ne peut décider que 7 × 8 est plus dur que 7 × 2. Ça
//     s'écrit à la main, générateur par générateur, et sur soixante-six
//     générateurs quatre seulement ont pris la peine de le faire.
//
//   · L'AIDE — combien de propositions, et quand on passe au clavier. Ça ne
//     dépend de RIEN : c'est vrai pour la table de 7 comme pour la notation
//     d'un segment. Donc ça s'écrit UNE fois, ici, et tous les exercices à
//     propositions l'ont d'un coup.
//
// Ce module ne connaît ni les nombres ni les figures : il répond à une seule
// question, « à la question numéro n sur N, combien de propositions, et
// est-ce qu'on tape la réponse ? ».
//
// POURQUOI DEUX PROPOSITIONS AU DÉBUT, ET PAS TROIS.
// Les générateurs écrivent leurs distracteurs du plus instructif au plus
// anodin — le premier porte presque toujours un « pourquoi » qui nomme
// l'erreur classique (« tu as additionné : ici il faut chercher ce qu'il
// manque »). Réduire à deux, c'est donc garder LA bonne réponse contre L'erreur
// du chapitre. Ce n'est pas un QCM appauvri, c'est un vrai/faux ciblé — et
// c'est souvent la meilleure question des trois.

/**
 * Les modes d'aide. `debut` et `fin` sont des nombres de propositions ;
 * `saisie` dit à quel moment le pavé numérique prend la main.
 *
 * `null` en `debut`/`fin` veut dire « toutes celles que le générateur donne » :
 * certains en fournissent douze à dessein (le tableau de Pythagore), les
 * tronquer à quatre casserait l'exercice.
 */
export const MODES = {
    progressive: { debut: 2, fin: 4, saisie: 'quart' },
    propositions: { debut: 4, fin: 4, saisie: 'jamais' },
    deux: { debut: 2, fin: 2, saisie: 'jamais' },
    toutes: { debut: null, fin: null, saisie: 'jamais' },
    clavier: { debut: 4, fin: 4, saisie: 'toujours' }
};

/** Les seuils de passage au clavier, en fraction de l'exercice. */
export const SEUILS_SAISIE = { moitie: 0.5, quart: 0.75, tiers: 1 / 3 };

const MODE_PAR_DEFAUT = 'progressive';

/** Combien de questions à deux propositions avant d'ouvrir à quatre. */
export const DEBUT_FACILE = 3;

/**
 * Le mode retenu, réglages en main.
 *
 * `aide` est un PRÉRÉGLAGE : il pose d'un coup le nombre de propositions et le
 * moment du clavier. Un professeur qui veut affiner touche `propositions` ou
 * `saisie`, qui l'emportent alors — sans invalider le reste du préréglage.
 * C'est le seul agencement qui tienne les deux promesses à la fois : un seul
 * réglage pour qui ne veut qu'un seul réglage, deux vis pour qui sait où il va.
 */
export function modeDe(params = {}) {
    return MODES[params.aide] ? params.aide : MODE_PAR_DEFAUT;
}

/**
 * Vrai si le professeur a posé une valeur qui s'écarte du préréglage :
 * l'interface doit le dire, et surtout l'ADAPTATION doit s'effacer.
 *
 * LA RÉPARTITION ÉCRITE EN FAIT PARTIE, et l'oublier a coûté un bug : un
 * professeur écrivait « les deux premières questions à deux propositions », et
 * l'élève dont l'échelle était montée recevait le clavier dès la première.
 * L'adaptation passait devant une consigne explicite — exactement ce qu'elle ne
 * doit jamais faire. Quand on a décidé pour l'élève, on a décidé.
 */
export function affine(params = {}) {
    return (params.propositions !== undefined && params.propositions !== 'auto')
        || (params.saisie !== undefined && params.saisie !== 'auto')
        || (params.repartition !== undefined && params.repartition !== 'auto'
            && params.repartition !== '');
}

/**
 * LA RÉPARTITION EXPLICITE — « sur 10 questions, 2 à deux propositions, 3 à
 * quatre, le reste au clavier ».
 *
 * Rémy, après trois essais sur ce panneau : « soit il faut expliquer au prof
 * que l'exercice s'adapte, soit on définit vraiment par exemple sur 10
 * questions on fait 2 questions de qcm de 2 puis 3 de qcm de 4 ».
 *
 * Il a raison, et le préréglage était le problème : « Progressif » est un NOM.
 * Il ne dit ni combien de questions sont faciles, ni quand le clavier arrive —
 * et le professeur qui prépare sa séance a besoin de ces deux nombres, pas
 * d'un adjectif. On lui donne donc les nombres, et il les écrit lui-même.
 *
 * DEUX NOMBRES SUFFISENT, ET LE TROISIÈME SE DÉDUIT. Combien de questions à
 * deux propositions, combien à quatre — le reste se tape au clavier. C'est
 * exactement la phrase de Rémy, et c'est aussi ce qui rend la somme toujours
 * juste : on ne peut pas se tromper sur un total qu'on ne saisit pas.
 *
 * `'auto'` garde le comportement des préréglages, qui reste le défaut : un
 * professeur qui ne veut rien régler n'a rien à régler.
 *
 * @returns {{deux: number, quatre: number, clavier: number}|null}
 */
export function repartitionDe(params = {}, total = 10) {
    const brut = params.repartition;
    if (brut === undefined || brut === null || brut === 'auto' || brut === '') return null;
    const n = Math.max(1, Math.round(Number(total) || 10));
    const [a, b] = String(brut).split('-').map(v => Math.max(0, Math.round(Number(v) || 0)));
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
    // BORNÉE PAR LE TOTAL, ET DANS L'ORDRE. Le nombre de questions se règle
    // ailleurs et peut descendre APRÈS qu'on a écrit la répartition : sans
    // cette borne, « 3 et 5 » sur un exercice ramené à 4 questions promettrait
    // huit questions qui n'existent pas.
    const deux = Math.min(a, n);
    const quatre = Math.min(b, n - deux);
    return { deux, quatre, clavier: n - deux - quatre };
}

/** La répartition telle qu'on l'écrivait : « 3-5 ». Voir `ecrireZones`. */
export const ecrireRepartition = (deux, quatre) =>
    `${Math.max(0, Math.round(deux))}-${Math.max(0, Math.round(quatre))}`;

// --- LES ZONES : LA RÉPARTITION, GÉNÉRALISÉE --------------------------------
//
// Rémy, sixième passage sur ce réglage : « quand on clique sur une zone, on a
// au-dessus l'aperçu, et un bouton pour ajouter ou enlever le nombre de
// propositions. On peut aussi enlever la zone, et on a un bouton pour en
// rajouter. »
//
// C'EST UNE DEMANDE DE FOND, PAS UNE DEMANDE D'INTERFACE. Le modèle d'avant
// tenait en deux nombres parce qu'il supposait TROIS phases fixes — deux
// propositions, quatre, puis le clavier. Cette hypothèse était commode et
// fausse : rien n'interdit de commencer à trois propositions, de faire deux
// paliers de quatre séparés par du clavier, ou de ne jamais en proposer que
// six. Un professeur qui veut cela n'a pas un besoin exotique ; il a un besoin
// que la structure de données lui refusait.
//
// UNE ZONE EST DONC UN COUPLE : combien de questions, et comment on y répond.
// Les zones se suivent dans l'ordre, et LA DERNIÈRE ABSORBE LE RESTE — c'est
// ce qui garde la somme juste sans jamais la faire saisir, exactement comme la
// troisième phase le faisait avant.

/** Les façons de répondre qu'une zone peut demander, de la plus aidée à la moins. */
export const MODES_ZONE = [
    { cle: '2', nom: '2 propositions', propositions: 2, clavier: false },
    { cle: '3', nom: '3 propositions', propositions: 3, clavier: false },
    { cle: '4', nom: '4 propositions', propositions: 4, clavier: false },
    { cle: '6', nom: '6 propositions', propositions: 6, clavier: false },
    { cle: 't', nom: 'Toutes les propositions', propositions: null, clavier: false },
    { cle: 'k', nom: 'Au clavier', propositions: null, clavier: true }
];

/** Au-delà, on ne lit plus une progression : on lit un tableau de bord. */
export const ZONES_MAX = 6;

export const modeZone = (cle) =>
    MODES_ZONE.find(m => m.cle === String(cle)) || MODES_ZONE[0];

/** Le mode SUIVANT dans l'échelle d'aide — ce que fait le bouton « + ». */
export function modeVoisin(cle, sens) {
    const i = MODES_ZONE.findIndex(m => m.cle === String(cle));
    const j = Math.max(0, Math.min(MODES_ZONE.length - 1, (i < 0 ? 0 : i) + sens));
    return MODES_ZONE[j].cle;
}

/** Les zones telles qu'on les écrit dans les réglages : « 3:2,5:4,2:k ». */
export const ecrireZones = (zones) => (zones || [])
    .filter(z => z && z.n > 0)
    .map(z => `${Math.max(0, Math.round(z.n))}:${modeZone(z.mode).cle}`
        // Rien ne peut être SOUS deux propositions : pas de barre oblique pour rien.
        + (Array.isArray(z.filet) && modeZone(z.mode).cle !== '2'
            ? `/${filetPropre(z.filet, z.mode).join('')}` : ''))
    .join(',');

// ── LE FILET D'UNE ZONE — remarque 152 ──────────────────────────────────────
//
// Rémy : « et il n'y a pas le mode où je définis mais l'exercice s'adapte si
// l'élève galère ». Il n'y en avait pas : « Je définis » éteignait toute
// adaptation, et un élève qui calait au clavier y restait jusqu'au bout de la
// zone. La frise devient un PLAFOND : deux fautes de suite, et l'élève descend
// d'un cran parmi ce que le professeur a COCHÉ sous la zone ; deux réussites du
// premier coup, et il remonte d'un cran vers la frise — jamais au-dessus.
//
// LE FILET SE COCHE ZONE PAR ZONE. Rémy, devant la case unique de la première
// maquette : « il faudrait pouvoir cocher les cases non ? », puis, entre trois
// lectures : « que conseilles-tu ? ». Dans les commandes de la zone, de gros
// boutons — les cases de la grille, à 28 × 12 pixels au téléphone, sont trop
// petites pour un doigt. Au clavier, on peut ainsi permettre « 4 propositions »
// sans permettre « 2 ».
//
// IL S'ÉCRIT DANS LA ZONE : « 1:k/42 » — une question au clavier, qui peut
// redescendre à 4 puis à 2. Sans barre oblique, une zone est STRICTE : c'est
// ainsi que s'écrivaient toutes les frises d'avant, et elles le restent.

/** Les crans qu'une zone de ce mode peut avoir sous elle, du plus haut au plus bas. */
export function filetPropre(filet, mode) {
    const ordre = MODES_ZONE.map(m => m.cle);
    const haut = ordre.indexOf(modeZone(mode).cle);
    const vus = new Set((filet || []).map(String));
    return ordre.filter((c, i) => vus.has(c) && c !== 'k' && c !== 't' && i < haut).reverse();
}

/**
 * LES ZONES ÉCRITES, NORMALISÉES SUR LE TOTAL.
 *
 * Deux formes acceptées, et la seconde n'est pas de la complaisance : les
 * parcours déjà enregistrés portent l'ancienne écriture à deux nombres, et
 * les relire faux effacerait sans prévenir un réglage que le professeur a
 * posé. « 3-5 » veut dire trois zones : trois questions à deux propositions,
 * cinq à quatre, le reste au clavier.
 *
 * LA DERNIÈRE ZONE ABSORBE LE RESTE, et les zones qui débordent disparaissent.
 * Le nombre de questions se règle ailleurs et peut baisser APRÈS : sans cette
 * normalisation, « 3, 5 et 2 » sur un exercice ramené à quatre questions
 * promettrait six questions qui n'existent pas.
 *
 * @returns {Array<{n:number, mode:string}>|null} `null` si rien n'est écrit.
 */
export function lireZones(params = {}, total = 10) {
    const brut = params.repartition;
    if (brut === undefined || brut === null || brut === 'auto' || brut === '') return null;
    const n = Math.max(1, Math.round(Number(total) || 10));
    const texte = String(brut).trim();

    let zones;
    if (/^\d+\s*-\s*\d+$/.test(texte)) {
        const [a, b] = texte.split('-').map(v => Math.max(0, Math.round(Number(v) || 0)));
        zones = [{ n: a, mode: '2' }, { n: b, mode: '4' }, { n: Math.max(0, n - a - b), mode: 'k' }];
    } else {
        zones = texte.split(',').map(part => {
            const [c, m] = part.split(':');
            // « 3:4/2 » : le filet suit la barre oblique (remarque 152).
            const [cle, fil] = String(m ?? '').split('/');
            const mode = modeZone(cle).cle;
            return {
                n: Math.max(0, Math.round(Number(c) || 0)), mode,
                ...(fil !== undefined ? { filet: filetPropre([...fil], mode) } : {})
            };
        }).filter(z => Number.isFinite(z.n));
    }
    if (!zones.length) return null;
    return normaliserZones(zones, n);
}

/**
 * Coupe les zones sur le total, et donne le reste à la dernière.
 *
 * ON NE REND JAMAIS UNE LISTE VIDE. Une répartition écrite qui ne couvrirait
 * aucune question laisserait l'élève sans aucune façon de répondre.
 */
export function normaliserZones(zones, total) {
    const n = Math.max(1, Math.round(Number(total) || 1));
    const out = [];
    let pris = 0;
    for (const z of zones || []) {
        if (pris >= n) break;
        const part = Math.max(0, Math.min(Math.round(z.n) || 0, n - pris));
        if (part === 0 && out.length) continue;
        const mode = modeZone(z.mode).cle;
        out.push({ n: part, mode, ...(Array.isArray(z.filet) ? { filet: filetPropre(z.filet, mode) } : {}) });
        pris += part;
    }
    if (!out.length) out.push({ n: 0, mode: '2' });
    // Le reste à la dernière : c'est la règle qui rend la somme infaillible.
    out[out.length - 1].n += n - pris;
    // ON NE FOND PLUS DEUX ZONES VOISINES DE MÊME MODE.
    //
    // Rémy : « ne fusionne pas les zones de la frise. Exemple : j'ai une zone à
    // deux, je rajoute une zone, je clique sur 2 — elle fusionne avec la
    // précédente, du coup je dois en recréer une pour faire un autre réglage. »
    //
    // LA FUSION DÉTRUISAIT UN GESTE QU'ON VENAIT DE FAIRE. Elle avait sa raison
    // quand je l'ai écrite : deux rectangles collés de la même couleur ne se
    // distinguaient pas, et un découpage qui ne découpe rien n'est pas un
    // découpage. Mais c'était vrai d'une frise SANS POIGNÉES. Depuis qu'une
    // borne blanche se tient entre chaque paire de zones, la limite se voit —
    // et deux zones de même mode sont un état de travail parfaitement
    // légitime : on ajoute, puis on règle, dans cet ordre.
    //
    // Entre « la frise est momentanément redondante » et « le professeur perd
    // la zone qu'il vient de créer », le choix n'est pas discutable. Une
    // interface ne défait pas ce qu'on lui demande au motif qu'elle ferait
    // mieux.
    return out.filter(z => z.n > 0);
}

/** À quelle zone appartient la question `rang` ? */
/**
 * LES MODÈLES DE FRISE — la forme entière d'un coup, pas zone par zone.
 *
 * Rémy : « on peut avoir un petit bouton réglage au-dessus de la frise pour
 * avoir des templates pour l'ensemble de la frise, genre QCM 2 ou QCM 4,
 * QCM 2-4, QCM 2-4-Clavier, qui donne alors des proportions à la frise. »
 *
 * DÉCOUPER À LA MAIN EST LE CAS RARE. Un professeur qui prépare une heure sait
 * ce qu'il veut — « tout en deux propositions », « on finit au clavier » — et
 * ne devrait pas avoir à poser trois bornes pour le dire. Les quatre modèles
 * couvrent ce qu'on demande vraiment ; les bornes restent, pour le jour où
 * l'on veut autre chose.
 *
 * LES PROPORTIONS SONT DES PARTS, PAS DES NOMBRES. « 1, 2, 1 » veut dire un
 * quart, la moitié, un quart : le modèle vaut pour huit questions comme pour
 * cinquante, ce qu'une liste de nombres écrits ne saurait pas faire.
 */
export const MODELES_FRISE = [
    { cle: 'q2', nom: 'QCM 2', parts: [[1, '2']] },
    { cle: 'q4', nom: 'QCM 4', parts: [[1, '4']] },
    { cle: 'q24', nom: 'QCM 2 puis 4', parts: [[1, '2'], [2, '4']] },
    { cle: 'q24k', nom: 'QCM 2, 4, puis clavier', parts: [[1, '2'], [2, '4'], [1, 'k']] },
    // Rémy, remarque 152 : « dans le modèle ajoute un QCM 4, clavier et un
    // clavier ». La moitié en quatre propositions, puis le pavé ; et le pavé
    // seul, pour une classe qui sait déjà.
    { cle: 'q4k', nom: 'QCM 4, puis clavier', parts: [[1, '4'], [1, 'k']] },
    { cle: 'k', nom: 'Clavier', parts: [[1, 'k']] }
];

/**
 * Les zones qu'un modèle donne pour ce nombre de questions.
 *
 * LA SOMME FAIT TOUJOURS LE TOTAL, par construction et non par table
 * d'arrondis : chaque zone prend sa part arrondie en réservant une question à
 * chacune de celles qui suivent, et la dernière ramasse ce qui reste. On ne
 * peut donc ni perdre ni inventer une question, quel que soit le total.
 */
export function zonesDuModele(cle, total) {
    const m = MODELES_FRISE.find(x => x.cle === cle);
    if (!m) return null;
    return partager(m.parts, total);
}

/**
 * LES MÊMES PARTS SUR UNE AUTRE LONGUEUR — remarque 149.
 *
 * Rémy veut, pour Pythagore, « le même bloc » qu'ailleurs, et la frise de
 * « Je définis » réglée DANS une marche, répétée à chacune. Or les marches ne
 * font pas toutes la même longueur : dix questions sur trois marches en font
 * 4, 3 et 3. La frise dessinée sur quatre questions — « 1, 2, 1 » — se pose
 * donc sur trois par ses PROPORTIONS, comme un modèle : un quart, la moitié,
 * un quart, au plus près. Sur la longueur où elle a été dessinée, elle est
 * rendue telle quelle.
 */
export function zonesALaLongueur(zones, total) {
    // Le filet voyage avec sa zone (remarque 152).
    const parts = (zones || []).filter(z => z && z.n > 0).map(z => [z.n, z.mode, z.filet]);
    return parts.length ? partager(parts, total) : null;
}

/**
 * LA FRISE TELLE QU'ELLE A ÉTÉ DESSINÉE, sur SA longueur — la somme de ses
 * zones. `lireZones` la coupe sur un total qu'on lui donne ; une frise de
 * marche (Pythagore, remarque 149) se pose au contraire à ses PROPORTIONS sur
 * chaque marche (`zonesALaLongueur`), et il faut d'abord la lire entière.
 * `null` en « s'adapte », ou si rien de lisible n'est écrit.
 */
export function zonesEcrites(params = {}) {
    const r = params.repartition;
    if (r === undefined || r === null || r === '' || r === 'auto') return null;
    const longueur = String(r).split(',')
        .reduce((s, part) => s + (Math.max(0, Math.round(Number(part.split(':')[0])) || 0)), 0);
    return longueur > 0 ? lireZones(params, longueur) : null;
}

/**
 * LA RÉPARTITION DITE EN MOTS, pour la pastille de la ligne d'étape.
 *
 * Rémy, devant Préparer : la ligne affichait « ⚙ Répartition : 5:2,7:4/2,3:k/42 »
 * — la valeur codée, telle qu'elle est enregistrée. On dit ce que l'élève
 * rencontre, dans l'ordre : « QCM 2 → QCM 4 → clavier ». Les nombres de
 * questions restent dans le panneau, où la frise les dessine.
 *
 * @returns {string|null} `null` en « s'adapte » ou si rien n'est lisible.
 */
export function direLaRepartition(brut) {
    // « 3-5 », la forme courte, n'a pas de longueur à elle : on la lit sur
    // vingt questions, assez pour que ses trois zones existent.
    const zones = zonesEcrites({ repartition: brut })
        || (/^\s*\d+\s*-\s*\d+\s*$/.test(String(brut ?? '')) ? lireZones({ repartition: brut }, 20) : null);
    if (!zones || !zones.length) return null;
    const mot = (cle) => (cle === 'k' ? 'clavier' : cle === 't' ? 'toutes les propositions' : `QCM ${cle}`);
    const suite = [];
    for (const z of zones) {
        const m = mot(modeZone(z.mode).cle);
        if (suite[suite.length - 1] !== m) suite.push(m);
    }
    return suite.join(' → ');
}

// ── UNE FRISE PAR MARCHE — remarque 157 ─────────────────────────────────────
//
// Rémy, devant la grille de Pythagore (marches 1 à 4, « Je définis ») : « Quand
// je clique sur appliquer un modèle (au clavier), il met TOUTES les étapes au
// clavier et après je ne peux plus cliquer sur les autres marches ».
//
// MESURÉ, et c'était le dessin même : UNE frise, réglée dans la marche la plus
// longue, que chaque marche reprenait à ses proportions (remarque 149). Le
// modèle « Clavier » écrivait donc la frise de la 3 ET de la 4 ; et toucher la
// 4 ne faisait que choisir une zone de la 3 — avec une seule zone, rien ne
// bougeait : la marche semblait morte.
//
// CHAQUE MARCHE A DONC LA SIENNE, À CÔTÉ DE LA FRISE COMMUNE. `repartition`
// reste ce qu'elle était — la frise de départ, et le signe qu'on est en « Je
// définis » ; `frisesMarches` porte celles qu'on a retouchées, marche par
// marche : « 3=1:2,2:4,1:k;4=4:k ». Une marche qu'on n'a pas touchée garde la
// frise commune, de sorte qu'une étape enregistrée avant cette remarque joue
// exactement comme avant.
//
// LE POINT-VIRGULE ET LE SIGNE ÉGAL, parce que la frise prend déjà la virgule,
// les deux-points et la barre oblique.

/** « 3=1:2,2:4,1:k;4=4:k » → { '3': '1:2,2:4,1:k', '4': '4:k' } */
export function lireFrisesMarches(brut) {
    const out = {};
    if (brut === undefined || brut === null || brut === '') return out;
    String(brut).split(';').forEach(part => {
        const i = part.indexOf('=');
        if (i <= 0) return;
        const id = part.slice(0, i).trim();
        const frise = part.slice(i + 1).trim();
        if (id && frise && zonesEcrites({ repartition: frise })) out[id] = frise;
    });
    return out;
}

/** La table telle qu'on l'écrit dans les réglages ; '' quand elle est vide. */
export const ecrireFrisesMarches = (table) => Object.entries(table || {})
    .filter(([id, f]) => id && f && zonesEcrites({ repartition: f }))
    .map(([id, f]) => `${id}=${f}`).join(';');

/**
 * LA RÉPARTITION QUI VAUT DANS CETTE MARCHE : la sienne si on l'a retouchée,
 * sinon la frise commune. En « s'adapte » (`repartition` vide ou « auto »), il
 * n'y a pas de frise du tout, et les frises de marche, restées écrites, ne
 * réveillent rien.
 */
export function friseDeLaMarche(params = {}, id = null) {
    const commune = params.repartition;
    if (commune === undefined || commune === null || commune === '' || commune === 'auto') return commune;
    if (id === undefined || id === null || id === '') return commune;
    const propre = lireFrisesMarches(params.frisesMarches)[String(id)];
    return propre || commune;
}

/** Les réglages tels que cette marche les lit : sa frise à la place de la commune. */
export const avecLaFriseDe = (params = {}, id = null) =>
    ({ ...params, repartition: friseDeLaMarche(params, id) });

/** Des parts `[[poids, mode], …]` posées sur `total` questions. */
function partager(partsBrutes, total) {
    const n = Math.max(1, Math.round(Number(total) || 10));
    // Pas plus de zones que de questions : une zone de zéro question n'existe
    // pas, et un modèle à trois phases sur deux questions n'en a que deux.
    const parts = partsBrutes.slice(0, n);
    const somme = parts.reduce((s, x) => s + x[0], 0);
    let reste = n;
    const zones = parts.map(([part, mode, filet], i) => {
        const apres = parts.length - 1 - i;
        const pris = i === parts.length - 1
            ? reste
            : Math.max(1, Math.min(reste - apres, Math.round(part / somme * n)));
        reste -= pris;
        return { n: pris, mode, ...(Array.isArray(filet) ? { filet } : {}) };
    });
    return normaliserZones(zones, n);
}

export function zoneDuRang(zones, rang) {
    let debut = 1;
    for (let i = 0; i < zones.length; i++) {
        const fin = debut + zones[i].n - 1;
        if (rang <= fin) return { i, de: debut, a: fin, zone: zones[i] };
        debut = fin + 1;
    }
    const i = Math.max(0, zones.length - 1);
    return { i, de: debut, a: debut, zone: zones[i] };
}

/** Les zones qu'un préréglage produit, pour AMORCER la saisie du professeur. */
export function zonesDuMode(params = {}, total = 10) {
    const n = Math.max(1, Math.round(Number(total) || 10));
    const out = [];
    for (let r = 1; r <= n; r++) {
        const a = aideAuRang({ ...params, repartition: 'auto' }, r, n);
        const cle = a.clavier ? 'k'
            : (a.propositions === null ? 't' : modeZone(String(a.propositions)).cle);
        // On regroupe les rangs voisins qui demandent la même chose : c'est
        // cela, une zone.
        if (out.length && out[out.length - 1].mode === cle) out[out.length - 1].n++;
        else out.push({ n: 1, mode: cle });
    }
    return out;
}

/**
 * La répartition qu'un préréglage produit, pour AMORCER la saisie du
 * professeur : il ouvre le panneau, voit trois nombres qui décrivent ce que
 * l'exercice fait déjà, et les corrige. Partir de zéro l'obligerait à
 * reconstruire une progression que le logiciel connaît.
 */
export function repartitionDuMode(params = {}, total = 10) {
    const n = Math.max(1, Math.round(Number(total) || 10));
    let deux = 0, quatre = 0, clavier = 0;
    for (let r = 1; r <= n; r++) {
        const a = aideAuRang({ ...params, repartition: 'auto' }, r, n);
        if (a.clavier) clavier++;
        else if (a.propositions === 2) deux++;
        else quatre++;
    }
    return { deux, quatre, clavier };
}

/**
 * Ce qu'il faut faire à la question `rang` (1 pour la première) sur `total`.
 *
 * @returns {{ propositions: number|null, clavier: boolean }}
 *   `propositions` : combien en montrer, `null` pour toutes.
 *   `clavier` : la réponse se tape au lieu de se choisir.
 */
export function aideAuRang(params = {}, rang = 1, total = 10, marche = null) {
    // LA RÉPARTITION ÉCRITE À LA MAIN PASSE AVANT TOUT LE RESTE — voir
    // `repartitionDe`. C'est le professeur qui a décidé ; aucun préréglage
    // n'a d'avis à donner par-dessus.
    const ecrite = zoneEcriteAuRang(params, rang, total, marche);
    if (ecrite) return aideDeZone(ecrite.mode);
    // SANS FRISE, LE CALENDRIER RECOMMENCE À CHAQUE MARCHE — remarque 146.
    // C'est celui des séances notées (l'adaptatif s'y efface : voir
    // `etatAdaptatif` dans activities/choice.js) : le même pour tous, et dans
    // chaque marche « 2, puis 4, puis le clavier », en parts du modèle. Une
    // frise dessinée par le professeur, au-dessus, l'emporte : elle a décidé.
    if (escalierParMarche(params, marche)) {
        const local = Math.max(1, Math.min(marche.n, Number(rang) - marche.de + 1));
        if (modeDe(params) === 'progressive' && !affine(params)) {
            const m = modeZone(zoneDuRang(zonesDuModele('q24k', marche.n), local).zone.mode);
            return plafonnerClavier(m.clavier ? { propositions: 4, clavier: true }
                : { propositions: m.propositions, clavier: false }, params);
        }
        return aideAuRangAuto(params, local, marche.n);
    }
    return aideAuRangAuto(params, rang, total);
}

/**
 * LA ZONE DE LA FRISE ÉCRITE OÙ TOMBE CETTE QUESTION, ou `null` sans frise.
 *
 * LA FRISE D'UNE MARCHE, RÉPÉTÉE À CHACUNE — remarque 150. Le professeur l'a
 * dessinée sur une marche ; elle se pose sur celle de cette question à ses
 * proportions (`zonesALaLongueur`), et le rang se compte depuis le début de la
 * marche. Sans marche — une seule cochée —, l'exercice EST la marche : la frise
 * s'y pose à ses proportions, comme le panneau la montre.
 */
function zoneEcriteAuRang(params = {}, rang = 1, total = 10, marche = null) {
    const n0 = Math.max(1, Math.round(Number(total) || 10));
    const laMarche = marche || { de: 1, n: n0 };
    const dansLaMarche = friseDeMarche(params, laMarche);
    if (dansLaMarche) {
        const local = Math.max(1, Math.min(laMarche.n, Number(rang) - laMarche.de + 1));
        return zoneDuRang(dansLaMarche, local).zone;
    }
    const zones = lireZones(params, total);
    if (!zones) return null;
    const r0 = Math.max(1, Math.min(n0, Number(rang) || 1));
    return zoneDuRang(zones, r0).zone;
}

/**
 * LES CRANS DU FILET À CETTE QUESTION : la zone d'abord, puis ce qui est coché
 * sous elle, du plus haut au plus bas. `null` sans frise ; un seul cran pour une
 * zone stricte. Voir « LE FILET D'UNE ZONE ».
 */
export function filetAuRang(params = {}, rang = 1, total = 10, marche = null) {
    const z = zoneEcriteAuRang(params, rang, total, marche);
    return z ? [z.mode, ...filetPropre(z.filet, z.mode)] : null;
}

/**
 * CE QU'UNE ZONE DE LA FRISE DEMANDE.
 *
 * AU CLAVIER, ON GARDE QUATRE PROPOSITIONS SOUS LE PAVÉ. Un exercice qui ne
 * sait pas se répondre au clavier a besoin de quelque chose à montrer, et
 * c'est ce que faisait déjà l'ancienne troisième phase.
 */
function aideDeZone(cle) {
    const m = modeZone(cle);
    return m.clavier
        ? { propositions: 4, clavier: true }
        : { propositions: m.propositions, clavier: false };
}

// ── LA FRISE « DANS CHAQUE MARCHE » OU « SUR TOUT L'EXERCICE » ──────────────
//
// Rémy, remarque 150, à qui l'on demandait si la frise de « Je définis » devait
// se régler dans une marche ailleurs que dans Pythagore : « je pense que le 3
// c'est mieux » — un interrupteur que le professeur choisit, dans les
// exercices à marches. « Dans chaque marche » : il dessine la frise d'UNE
// marche, et chacune la reprend à sa longueur. « Sur tout l'exercice » : une
// seule frise traverse les marches, et l'on peut dire « la marche 1 en QCM, la
// marche 2 au clavier ».
//
// L'ANCIEN SENS RESTE LE DÉFAUT. Une étape enregistrée avant cette remarque
// n'a pas le réglage, et sa frise courait sur l'exercice entier : elle doit
// continuer de le faire. Le panneau écrit « marche » quand on passe à « Je
// définis » dans un exercice à marches — voir `zonesDeDepart`, configUI.js.

/**
 * La frise se lit-elle dans la marche de cette question ? `marche` : voir
 * `zoneDeMarche` ; sans marche, on passe l'exercice entier comme une marche.
 */
export const friseParMarche = (params = {}, marche = null) =>
    !!marche && marche.n > 0 && params.frise === 'marche';

/** Les zones de la frise posées sur cette marche, ou `null`. */
function friseDeMarche(params, marche) {
    if (!friseParMarche(params, marche)) return null;
    // LA SIENNE, si on l'a retouchée — remarque 157.
    return zonesALaLongueur(zonesEcrites(avecLaFriseDe(params, marche.id)), marche.n);
}

/**
 * LE DÉROULÉ D'UN ÉLÈVE QUI RÉUSSIT TOUT DU PREMIER COUP — remarque 150.
 *
 * Rémy : « comment pourrait-on bien lire sur un graphique les marches et
 * l'adaptabilité ». L'adaptatif n'a pas UN déroulé, il en a autant que
 * d'élèves ; mais il en a un PLUS RAPIDE que tous les autres, celui de l'élève
 * qui ne se trompe jamais, et tous les autres restent en dessous. C'est ce
 * déroulé que la grille du panneau dessine en plein, et le couloir hachuré
 * sous lui dit où peut rester un élève qui se trompe.
 *
 * C'EST LA SÉANCE ELLE-MÊME, REJOUÉE. Même remise à zéro au début d'une
 * marche (`itemSession.next`), même escalier (`aideSelonEtat`, appelé par
 * `activities/choice.js` avec le même total), même verdict après chaque
 * question (`apresReponse`). Une frise écrite y passe aussi : l'adaptation
 * s'efface devant elle, et ce déroulé devient celui de toute la classe.
 *
 * @param {(rang:number) => ({de:number, n:number}|null)} marcheDe
 *   la marche de la question `rang` (1 pour la première) — `zoneDeMarche`
 * @param {{evaluation?: boolean}} [o]  une séance notée : le calendrier, sans adaptation
 * @returns {Array<{propositions:number|null, clavier:boolean}>} une case par question
 */
export function deroulePremierCoup(params = {}, total = 10, marcheDe = () => null, o = {}) {
    const n = Math.max(1, Math.round(Number(total) || 10));
    // `totalPrevu` de activities/choice.js : jamais moins de deux.
    const prevu = Math.max(2, n);
    let etat = etatDepart();
    const out = [];
    for (let r = 1; r <= n; r++) {
        const marche = marcheDe(r) || null;
        if (escalierParMarche(params, marche) && marche.de === r) etat = etatDeMarche(marche.n);
        // EN SÉANCE NOTÉE, L'ESCALIER NE SUIT PERSONNE — remarque 153 : sans
        // état, `aideSelonEtat` rend le calendrier, le même pour tous. C'est
        // ce que fait `etatAdaptatif` (activities/choice.js) en évaluation.
        out.push(aideSelonEtat(params, o.evaluation ? null : etat, r, prevu, marche));
        etat = apresReponse(etat, { reussi: true, duPremierCoup: true });
    }
    return out;
}

function aideAuRangAuto(params = {}, rang = 1, total = 10) {
    const m = MODES[modeDe(params)];
    const n = Math.max(2, Number(total) || 10);
    const r = Math.max(1, Number(rang) || 1);

    // Le réglage fin l'emporte sur le préréglage, et seulement lui.
    const forceN = params.propositions !== undefined && params.propositions !== 'auto'
        ? (params.propositions === 'toutes' ? null : Number(params.propositions))
        : undefined;
    const quandSaisie = params.saisie !== undefined && params.saisie !== 'auto'
        ? params.saisie : m.saisie;

    let clavier = false;
    if (quandSaisie === 'toujours') clavier = true;
    else if (SEUILS_SAISIE[quandSaisie]) {
        // `n - 1` en garde-fou : sur un exercice de trois questions, le dernier
        // quart ne contient aucune question entière, et l'escalier s'arrêtait
        // une marche avant la fin — on ne tapait jamais la réponse. Un exercice
        // court reste un escalier ; il a juste des marches plus hautes.
        const seuil = Math.min(n - 1, Math.ceil(n * SEUILS_SAISIE[quandSaisie]));
        clavier = r > seuil;
    }

    // TROIS QUESTIONS, ET PAS UN TIERS.
    //
    // Le tiers semblait plus élégant, il est faux : Rémy donne volontiers
    // vingt additions, et un tiers de vingt fait sept vrai/faux d'affilée —
    // l'élève s'installe alors dans l'élimination au lieu de chercher. La
    // marche du début sert à METTRE EN CONFIANCE, pas à occuper le début de
    // l'exercice : c'est une longueur en questions, pas une proportion.
    //
    // Bornée par la longueur de l'exercice, faute de quoi un exercice de
    // trois questions n'aurait plus que la marche facile.
    let propositions = forceN !== undefined ? forceN
        : (r <= Math.min(DEBUT_FACILE, Math.max(1, n - 1)) ? m.debut : m.fin);
    if (propositions !== null && !(propositions >= 2)) propositions = null;

    // LE PLAFOND VAUT AUSSI HORS ADAPTATIF. Un professeur qui décoche « le
    // clavier » ne dit pas « seulement quand l'échelle décide » : il dit que
    // ses élèves ne taperont pas de réponse dans cet exercice-là.
    return plafonnerClavier({ propositions, clavier }, params);
}

/**
 * Réduit une liste de propositions à `n`, en gardant la bonne réponse et les
 * distracteurs les plus instructifs.
 *
 * L'ORDRE D'ORIGINE EST CE QUI COMPTE. `finalizeChoices` mélange les
 * propositions avant de les rendre — il le faut, sinon la bonne réponse serait
 * toujours au même endroit — mais il note au passage le rang qu'elles avaient
 * dans la liste écrite par l'auteur. Tronquer sans ce rang reviendrait à
 * garder deux distracteurs au hasard, c'est-à-dire à jeter une fois sur deux
 * celui qui portait l'explication.
 *
 * L'ordre affiché, lui, n'est pas retouché : les survivants gardent leurs
 * places relatives, donc la bonne réponse reste où le mélange l'avait mise.
 */
export function reduireChoix(choix, n) {
    if (!Array.isArray(choix) || !choix.length) return choix || [];
    if (n === null || n === undefined || !(n >= 2) || choix.length <= n) return choix;

    const bonne = choix.find(c => c.correct);
    if (!bonne) return choix;

    const gardes = new Set([bonne]);
    choix.filter(c => !c.correct)
        .slice()
        .sort((a, b) => (a.rang ?? 99) - (b.rang ?? 99))
        .slice(0, n - 1)
        .forEach(c => gardes.add(c));

    return choix.filter(c => gardes.has(c));
}

// --- L'ESCALIER QUI SUIT L'ÉLÈVE --------------------------------------------
//
// Rémy : « peut-être est-ce à toi de décider en fonction des réussites de
// l'élève ». Oui — et c'est mieux que le calendrier fixe, pour une raison
// précise : le calendrier décrit l'élève MOYEN. Trois questions faciles, puis
// quatre propositions, puis le clavier, c'est juste pour la plupart, trop
// rapide pour celui qui bloque, et trois questions de trop pour celui qui
// savait déjà. Les deux extrémités de la classe sont justement celles qu'on
// voulait aider.
//
// COMBIEN DE PREUVES POUR MONTER — et pourquoi pas le même nombre partout.
// À deux propositions, répondre au hasard tombe juste une fois sur deux : deux
// réussites d'affilée s'obtiennent par chance une fois sur quatre. On demande
// donc TROIS preuves pour quitter la marche du bas (une chance sur huit), et
// deux ensuite (une sur seize à quatre propositions). Plus la marche est
// facile, plus il faut de preuves — c'est l'inverse de l'intuition, et c'est
// la seule façon de ne pas promouvoir un élève qui clique.
//
// CE QUI COMPTE COMME PREUVE : juste, du premier coup, sans indice. Une bonne
// réponse au deuxième essai n'est pas une faute — mais ce n'est pas une preuve
// non plus : elle remet le compteur à zéro sans faire redescendre.
//
// ET ON REDESCEND. Deux questions ratées d'affilée rendent la marche
// précédente. Ce n'est pas une punition, c'est le filet : reconnaître 42 parmi
// quatre nombres et produire 42 sont deux choses différentes, et un élève qui
// vient de passer au clavier peut très bien avoir besoin des propositions.
// L'inverse — ne jamais redescendre — laisse un élève échouer jusqu'au bout
// d'un exercice dont il avait réussi la première moitié.

export const ECHELONS = [
    { propositions: 2, clavier: false },
    { propositions: 4, clavier: false },
    { propositions: null, clavier: true }
];

export const PREUVES = [3, 2, 2];
export const RATES_POUR_DESCENDRE = 2;

/** L'élève entre par le bas : deux propositions, la bonne et l'erreur classique. */
export function etatDepart() {
    return { echelon: 0, preuves: 0, rates: 0 };
}

// ── L'ESCALIER RECOMMENCE À CHAQUE MARCHE ────────────────────────────────────
//
// Rémy, remarque 146 : « On peut séparer une marche en qcm à 2 puis 4 puis
// réponse libre ? » L'escalier courait sur l'exercice ENTIER : il partait du
// bas à la première question, montait avec les réussites, et ne redescendait
// jamais quand la marche changeait. Une marche nouvelle — une notion
// nouvelle — commençait là où la précédente s'était arrêtée, souvent au
// clavier. Par défaut maintenant, il repart de deux propositions au début de
// chaque marche (Rémy : « par défaut partout »), et `escalierParMarche: false`
// rend l'ancien escalier.
//
// TROIS QUESTIONS AU MOINS. « 2, puis 4, puis la réponse libre » demande trois
// paliers : une marche de deux questions ne les porte pas, et la faire
// repartir de deux propositions à chaque fois laisserait un exercice de six
// marches courtes en vrai/faux du début à la fin. Sous ce seuil, l'escalier de
// l'exercice continue, comme avant.
//
// ET L'ESCALIER SE RÈGLE SUR LA LONGUEUR DE LA MARCHE. Trois réussites pour
// quitter les deux propositions, c'est bien sur un exercice de quinze
// questions ; sur une marche de quatre, l'élève n'atteindrait jamais le
// clavier. Les preuves demandées sont donc bornées par les parts du modèle
// « QCM 2, 4, puis clavier » (un quart, la moitié, un quart) : quatre
// questions réussies font 2, 4, 4, clavier ; douze font comme avant.

/** En dessous, une marche ne porte pas les trois paliers : l'escalier de l'exercice continue. */
export const MARCHE_MIN_ESCALIER = 3;

/** L'escalier recommence-t-il dans cette marche ? `marche` : voir `zoneDeMarche`. */
export const escalierParMarche = (params = {}, marche = null) =>
    !!marche && params.escalierParMarche !== false && params.escalierParMarche !== 'false'
    && marche.n >= MARCHE_MIN_ESCALIER;

/** Les réussites qu'il faut, dans une marche de `n` questions, pour monter d'un palier. */
export function seuilsDeMarche(n) {
    const z = zonesDuModele('q24k', n) || [];
    const part = (k) => (z[k] && z[k].n > 0 ? z[k].n : PREUVES[k]);
    return [Math.max(1, Math.min(PREUVES[0], part(0))), Math.max(1, Math.min(PREUVES[1], part(1))), PREUVES[2]];
}

/** L'état d'un élève qui entre dans une marche de `n` questions. */
export function etatDeMarche(n) {
    return { ...etatDepart(), seuils: seuilsDeMarche(n) };
}

/**
 * L'état après une réponse.
 *
 * @param {{echelon:number,preuves:number,rates:number}} etat
 * @param {{reussi:boolean, duPremierCoup?:boolean, avecIndice?:boolean}} reponse
 */
export function apresReponse(etat, reponse = {}) {
    const suite = apresReponseEscalier(etat, reponse);
    return { ...suite, filet: apresReponseFilet(etat && etat.filet, reponse) };
}

/**
 * LE FILET APRÈS UNE RÉPONSE — remarque 152. `bas` : de combien de crans
 * l'élève est descendu sous la frise.
 *
 * UNE FAUTE, C'EST AUSSI UNE BONNE RÉPONSE TROUVÉE AU DEUXIÈME ESSAI. Rémy dit
 * « se trompe deux fois de suite » : l'élève qui hésite, se trompe puis se
 * reprend, s'est trompé. (L'escalier de l'adaptatif, lui, n'y voit ni preuve
 * ni raté.) Pour remonter, il faut deux réussites du premier coup, sans
 * indice — les mêmes que pour monter en adaptatif.
 *
 * `reponse.crans` : combien de crans la zone a sous elle. Le filet ne descend
 * pas plus bas que ce qui est coché — sans quoi il faudrait remonter des crans
 * qui n'existent pas.
 */
export function apresReponseFilet(filet, reponse = {}) {
    const { reussi, duPremierCoup = true, avecIndice = false, crans } = reponse || {};
    const f = filet && Number.isInteger(filet.bas) ? filet : { bas: 0, rates: 0, preuves: 0 };
    const borne = (b) => Math.max(0, Math.min(Number.isInteger(crans) ? crans : 4, b));
    if (reussi === false || duPremierCoup === false) {
        const rates = (f.rates || 0) + 1;
        if (rates >= RATES_POUR_DESCENDRE) return { bas: borne(f.bas + 1), rates: 0, preuves: 0 };
        return { bas: borne(f.bas), rates, preuves: 0 };
    }
    if (avecIndice) return { bas: borne(f.bas), rates: 0, preuves: 0 };
    const preuves = (f.preuves || 0) + 1;
    if (preuves >= PREUVES_FILET && f.bas > 0) return { bas: borne(f.bas - 1), rates: 0, preuves: 0 };
    return { bas: borne(f.bas), rates: 0, preuves };
}

/** Deux réussites du premier coup pour remonter d'un cran vers la frise. */
export const PREUVES_FILET = 2;

function apresReponseEscalier(etat, reponse = {}) {
    const e = etat && Number.isInteger(etat.echelon) ? etat : etatDepart();
    const echelon = Math.max(0, Math.min(ECHELONS.length - 1, e.echelon));
    const { reussi, duPremierCoup = true, avecIndice = false } = reponse;
    // LES SEUILS D'UNE MARCHE la suivent jusqu'à la suivante — voir
    // `etatDeMarche`. Sans eux, ceux de l'exercice.
    const seuils = Array.isArray(e.seuils) ? e.seuils : PREUVES;
    const garde = (x) => (Array.isArray(e.seuils) ? { ...x, seuils: e.seuils } : x);

    if (reussi === false) {
        const rates = (e.rates || 0) + 1;
        if (rates >= RATES_POUR_DESCENDRE && echelon > 0) {
            return garde({ echelon: echelon - 1, preuves: 0, rates: 0, vient: 'descendu' });
        }
        return garde({ echelon, preuves: 0, rates });
    }

    // Réussi, mais pas seul : ni preuve, ni raté.
    if (!duPremierCoup || avecIndice) return garde({ echelon, preuves: 0, rates: 0 });

    const preuves = (e.preuves || 0) + 1;
    if (preuves >= seuils[echelon] && echelon < ECHELONS.length - 1) {
        return garde({ echelon: echelon + 1, preuves: 0, rates: 0, vient: 'monte' });
    }
    return garde({ echelon, preuves, rates: 0 });
}

/** Ce que l'échelon courant demande d'afficher. */
export function echelonDe(etat) {
    const i = etat && Number.isInteger(etat.echelon) ? etat.echelon : 0;
    return ECHELONS[Math.max(0, Math.min(ECHELONS.length - 1, i))];
}

/**
 * L'aide à la question suivante, réglages ET parcours de l'élève en main.
 *
 * Les modes fixes (« toujours 4 propositions », « directement au clavier ») et
 * les réglages fins l'emportent : un professeur qui a posé une valeur veut
 * cette valeur, pas une valeur qui bouge. L'adaptation ne joue que là où le
 * réglage dit « progressive », c'est-à-dire là où l'on a demandé un escalier.
 */
export function aideSelonEtat(params = {}, etat, rang = 1, total = 10, marche = null) {
    if (modeDe(params) !== 'progressive' || affine(params) || !etat) {
        // LE FILET, SOUS UNE FRISE ÉCRITE — remarque 152. Sans état (une séance
        // notée : voir `etatAdaptatif`, activities/choice.js), pas de filet :
        // le même déroulé pour tous.
        const crans = etat ? filetAuRang(params, rang, total, marche) : null;
        const bas = etat && etat.filet ? etat.filet.bas : 0;
        if (crans && crans.length > 1 && bas > 0) {
            return aideDeZone(crans[Math.min(bas, crans.length - 1)]);
        }
        return aideAuRang(params, rang, total, marche);
    }
    return plafonnerClavier({ ...echelonDe(etat) }, params);
}

/**
 * L'ÉCHELLE S'ARRÊTE AVANT LE CLAVIER SI ON LE LUI DEMANDE.
 *
 * Rémy : « l'exercice s'adapte (par défaut), mais là c'est un peu configurable
 * en autorisant ou non le clavier ». C'est la seule vis que la frise ne peut
 * pas remplacer, parce qu'elle ne parle que du mode adaptatif : la frise dit
 * « voici les zones », l'échelle dit « je monte tant que ça réussit ». Borner
 * sa montée est donc une question à part entière, et une question fréquente —
 * une classe qui découvre une notion peut rester en propositions du début à la
 * fin sans que cela soit un renoncement.
 *
 * On rend alors le dernier barreau AVANT le clavier, et non « le clavier sans
 * le clavier » : l'élève voit quatre propositions, ce qui est un vrai palier,
 * pas un palier estropié.
 */
export function plafonnerClavier(aide, params = {}) {
    if (!aide.clavier || params.clavier !== false) return aide;
    const dernier = [...ECHELONS].reverse().find(e => !e.clavier) || ECHELONS[0];
    return { ...dernier };
}

// --- LE CLAVIER EST-IL SEULEMENT POSSIBLE DANS CET EXERCICE ? -----------------
//
// Rémy : « dans le mot juste, dans les réglages, le clavier est proposé mais le
// jeu ne propose jamais le clavier non ? »
//
// LE RÉGLAGE « AUTORISER LE CLAVIER » EST OFFERT PAR L'ACTIVITÉ, donc à tous les
// exercices à propositions — soixante-dix. Mais le pavé ne prend la main que si
// la réponse est un NOMBRE, ou si l'item se déclare composable (une notation, un
// tracé, une expression littérale). « somme », « différence », « oui », « [AB) »
// ne sont rien de tout cela.
//
// MESURÉ sur le catalogue (`tools/reglagesMuets.mjs`, qui tire de vraies
// questions) : dans VINGT-SIX exercices sur soixante-dix, le réglage ne décide
// de rien — vingt et un parce qu'aucune réponse n'est un nombre, cinq parce
// qu'on y va de toute façon. Le professeur y décoche un réglage pour protéger
// une classe qui découvre, et croit avoir agi. Un réglage qui ne fait rien est
// pire qu'un réglage absent.
//
// LA RÈGLE EST ÉCRITE ICI, UNE FOIS. `activities/choice.js` l'applique pour
// décider quel module pose la question, et le panneau de réglages l'interroge
// pour savoir s'il doit montrer la case. Deux copies de cette règle, et le jour
// où l'une bouge, le panneau ment.

/**
 * UNE RÉPONSE EN PLUSIEURS CASES — « 2|3 », « 45|3|15|3|5 ».
 *
 * Rémy, carnet de son relevé du 23 octobre : « Et pour la décompoisiton, il
 * n'y a pas de clavier ». Deux captures : « Complète la décomposition de 63 en
 * facteurs premiers » et « Pose la décomposition de 56 en colonne », et sous
 * chacune les deux boutons d'aide — RIEN D'AUTRE. L'élève ne peut pas
 * répondre.
 *
 * MESURÉ (`tools/clavierDesMarches.mjs`, les 22 marches de `num.pgcd-ppcm`
 * montées une par une sur les deux exercices qui l'emploient) : quatre marches
 * — `decomposer-petit`, `potence`, `decomposer`, `irreductible` — n'offrent
 * NI pavé NI proposition dans « Divisible, oui ou non ? », et les quatre
 * mêmes marchent parfaitement dans « Décomposer, PGCD et PPCM ». La seule
 * différence entre les deux exercices est l'activité : `bubbles` contre
 * `numpad`.
 *
 * CE QUI SE PASSAIT, ET POURQUOI ÇA NE CRIAIT PAS. La réponse d'une question à
 * plusieurs cases s'écrit « 2|3 » — c'est une PAIRE RANGÉE, pas deux nombres
 * indépendants. `Number('2|3')` vaut NaN, donc la règle d'en dessous répondait
 * « cette question ne se tape pas » et le pavé ne prenait jamais la main. Mais
 * elle ne se CHOISIT pas non plus : on ne fabrique pas quatre propositions
 * pour une réponse à cinq morceaux, donc aucune bulle n'était construite. Ni
 * l'un ni l'autre : un écran muet, zéro erreur de page. Le logiciel ne se
 * plaignait pas, il se taisait — et c'est la panne la plus chère, puisqu'elle
 * ne ressemble pas à une panne.
 *
 * ON NE CHERCHAIT PAS LÀ. Le signalement venait d'un iPhone (« on ne peut rien
 * taper »), et l'on a passé une journée sur l'appareil : douze configurations,
 * la piste des unités `cqh`/`cqw` que Safari ne sert qu'à partir de la 16.
 * Ce n'était pas l'appareil. On avait cherché la cause du côté de ce qui était
 * inhabituel dans le SIGNALEMENT, alors que ce qui était inhabituel dans la
 * QUESTION suffisait : les marches sans clavier sont exactement celles qui
 * demandent PLUSIEURS réponses à la fois.
 */
export function reponseEnPlusieursCases(item) {
    if (!item || item.answer === null || item.answer === undefined) return false;
    const morceaux = String(item.answer).split('|');
    // Chaque morceau doit être un nombre : c'est ce que le pavé sait écrire.
    // Une réponse à trous qui porterait du texte n'irait nulle part, et il
    // vaut mieux le savoir ici que devant la classe.
    return morceaux.length > 1 && morceaux.every(v => v !== '' && Number.isFinite(Number(v)));
}

/** Cette question-là peut-elle se taper plutôt que se choisir ? */
export function itemPeutAllerAuClavier(item) {
    const m = (item && item.meta) || {};
    if (m.composable) return true;
    // `saisieSeule` va au clavier DÈS LA PREMIÈRE QUESTION : ce n'est pas
    // l'escalier qui l'y mène, et le réglage ne le retient pas non plus.
    if (m.saisieSeule) return false;
    if (!item || item.answer === null || item.answer === undefined || item.answer === '') {
        return false;
    }
    // LE PAVÉ EST LE SEUL À SAVOIR POSER UNE QUESTION À PLUSIEURS CASES : il
    // compte les `[data-trou]` de l'énoncé et écrit dans celui qui est visé.
    // Lui refuser le clavier, c'est ne laisser AUCUNE façon de répondre.
    if (reponseEnPlusieursCases(item)) return true;
    return Number.isFinite(Number(item.answer));
}

/**
 * LE RÉGLAGE « AUTORISER LE CLAVIER » A-T-IL PRISE SUR CETTE QUESTION-LÀ ?
 *
 * CE N'EST PAS LA MÊME QUESTION QUE « le clavier est-il possible », et les
 * confondre m'a fait cacher le réglage au mauvais endroit. Relire l'ordre des
 * lignes de `moduleVoulu`, dans `activities/choice.js` :
 *
 *     if (m.saisieSeule) return compose || null;   // le réglage n'est PAS lu
 *     if (!aideIci.clavier) return null;           // ici, il décide
 *
 * Une question `saisieSeule` — les « pas à pas » du développement, de la
 * factorisation — va au clavier DÈS LA PREMIÈRE, et le réglage n'est même pas
 * consulté. Le clavier y est donc parfaitement possible, et le réglage
 * parfaitement muet.
 */
export function reglageClavierAgit(item) {
    if (!item || (item.meta && item.meta.saisieSeule)) return false;
    return itemPeutAllerAuClavier(item);
}

/** Cette question-là peut-elle se poser en PROPOSITIONS ? */
export function itemPeutEtreChoisi(item) {
    // `saisieSeule` dit « celle-ci ne se pose pas en vignettes » : « Trace
    // [AB) » ne se choisit pas parmi quatre images, et c'est ce QCM-là que
    // Rémy trouvait bête. Tout le reste commence par des propositions.
    if (!item || (item.meta && item.meta.saisieSeule)) return false;
    // ── SAUF QUAND LE GÉNÉRATEUR EN A ÉCRIT, DES PROPOSITIONS ─────────────
    //
    // RÉMY, sur « Heures et Minutes » : « on ne peut taper au clavier, ca
    // semble forcément un qcm ». La réponse « 5 h 30 » est deux nombres : pour
    // la TAPER, il faut deux cases — et c'est justement ce que la ligne du
    // dessous interdisait de combiner avec des propositions. L'exercice était
    // donc condamné au QCM, frise des réglages comprise : elle montrait une
    // zone « clavier » qui ne faisait rien.
    //
    // CE N'EST PAS UNE EXCEPTION, C'EST LA RÈGLE RELUE. Ce qu'on ne sait pas
    // faire, c'est FABRIQUER quatre vignettes à partir de « 45|3|15|3|5 » —
    // pas les afficher quand elles existent. Un générateur qui a écrit ses
    // propositions, avec le « pourquoi » de chaque erreur, en sait plus que
    // cette fonction.
    //
    // MESURÉ AVANT DE TOUCHER À LA RÈGLE (`tools/tmp/cumul.mjs`, 996 questions
    // tirées dans tout le catalogue) : 26 réponses à plusieurs cases, et ZÉRO
    // qui portait aussi des propositions. Aucune question d'aujourd'hui ne
    // change donc de comportement.
    if (item.choices && item.choices.length) return true;
    // ET UNE RÉPONSE À PLUSIEURS CASES NON PLUS. On ne fabrique pas quatre
    // vignettes pour « 45|3|15|3|5 » : la réponse n'est pas une valeur parmi
    // d'autres, c'est une suite de cases à remplir dans l'ordre. C'est cette
    // ligne-là qui manquait — l'escalier croyait pouvoir commencer par des
    // propositions, n'en construisait aucune, et laissait l'écran muet.
    return !reponseEnPlusieursCases(item);
}

/**
 * ET CET EXERCICE-LÀ ? On le demande au générateur, on ne le devine pas.
 *
 * On tire de vraies questions : c'est la seule réponse juste, puisqu'un même
 * exercice peut mêler des volets chiffrés et des volets de vocabulaire — « Le
 * Mot Juste » en a un sur six qui se tape, et cinq qui ne se tapent pas.
 *
 * @param {Object} exo l'exercice du catalogue
 * @param {Object} gen son générateur (le registre n'est pas connu d'ici)
 * @param {Function} rngPour fabrique un tirage à partir d'une graine
 * @param {number} [tirages]
 */
export function clavierPossible(exo, gen, rngPour, tirages = 18) {
    return formesPossibles(exo, gen, rngPour, tirages).clavier;
}

/** Et les propositions ? Même question, même tirage. */
export function propositionsPossibles(exo, gen, rngPour, tirages = 18) {
    return formesPossibles(exo, gen, rngPour, tirages).propositions;
}

/**
 * LES DEUX QUESTIONS EN UN SEUL TIRAGE.
 *
 * Le panneau de réglages les pose toutes les deux ; les poser séparément, c'est
 * faire tourner le générateur trente-six fois au lieu de dix-huit à chaque
 * ouverture. Et surtout : deux tirages différents pourraient ne pas voir les
 * mêmes volets, donc ne pas répondre sur le même exercice.
 */
export function formesPossibles(exo, gen, rngPour, tirages = 18) {
    if (!gen || typeof gen.generate !== 'function' || typeof rngPour !== 'function') {
        // On ne sait pas : on MONTRE les réglages. Cacher une commande sur un
        // doute, c'est retirer au professeur une décision qu'il avait.
        return { clavier: true, propositions: true };
    }
    let clavier = false;
    let propositions = false;
    for (let i = 0; i < tirages; i++) {
        let item = null;
        try {
            item = gen.generate({ ...(exo.params || {}) },
                { rng: rngPour('clav' + i), weakTables: [], difficulty: null, index: i });
        } catch (e) {
            return { clavier: true, propositions: true };   // dans le doute, on montre
        }
        if (reglageClavierAgit(item)) clavier = true;
        if (itemPeutEtreChoisi(item)) propositions = true;
        if (clavier && propositions) break;
    }
    return { clavier, propositions };
}

// ── LES RÉGLAGES DE L'AIDE, TELS QUE LE PANNEAU LES MONTRE ──────────────────
//
// Ils vivaient dans `activities/index.js`, où le catalogue ne peut pas aller les
// chercher (le registre des activités est lourd, et un fichier de `js/data/`
// qui l'importerait le chargerait en entier). Pythagore en a besoin — remarque
// 148 : Rémy veut « le même bloc », avec « Je définis » et la frise, et non un
// menu à part qui dit la même chose autrement. Ils sont donc ICI, dans un
// module sans import, et `activities/index.js` les reprend tels quels.
export const PARAMS_AIDE = [{
    id: 'aide', type: 'select', label: 'L\'aide', default: 'progressive', papier: false,
    echelle: true, groupe: 'aide',
    aide: 'En progressif, l\'exercice monte tout seul : deux propositions, puis quatre, '
        + 'puis la réponse au pavé. Une question dont la réponse n\'est pas un nombre '
        + 'reste en propositions.',
    // LES NOMS COURTS SONT LA GRADUATION DU RAIL. Rémy en a dessiné le croquis :
    // « Qcm 2 · Qcm 4 · Libre — O———O———O ». Le rail ne montrait que le cran
    // courant, en toutes lettres : on ne voyait ni les autres positions ni le
    // sens de la progression, et il fallait traîner la poignée pour découvrir
    // ce qu'il y avait à côté. La phrase complète reste dessous, pour le cran
    // où l'on se trouve.
    options: [
        { value: 'deux', label: 'Toujours 2 propositions', court: 'QCM 2' },
        { value: 'propositions', label: 'Toujours 4 propositions', court: 'QCM 4' },
        { value: 'progressive', label: 'Progressive : 2, puis 4, puis le clavier (recommandé)', court: 'Progressif' },
        { value: 'clavier', label: 'Directement au clavier', court: 'Libre' }
    ]
}, {
    // LA RÉPARTITION ÉCRITE À LA MAIN — « 3-5 » : trois questions à deux
    // propositions, cinq à quatre, le reste au clavier. Voir `repartitionDe`
    // dans core/aide.js.
    //
    // Rémy, après trois essais sur ce panneau : « soit il faut expliquer au
    // prof que l'exercice s'adapte, soit on définit vraiment ». Elle n'a pas de
    // champ à elle : elle se règle aux compteurs de l'aperçu, sous les phases
    // qu'elle décrit — c'est le seul endroit où l'on voit ce qu'elle fait.
    // `'auto'` laisse le préréglage décider, et reste le défaut.
    id: 'repartition', type: 'text', label: 'Répartition', default: 'auto',
    papier: false, cache: true, groupe: 'aide'
}, {
    // LES FRISES RETOUCHÉES MARCHE PAR MARCHE — remarque 157, voir
    // `friseDeLaMarche`. Pas de champ à elles : c'est la grille qui les écrit,
    // quand on règle une marche qu'on a choisie.
    id: 'frisesMarches', type: 'text', label: 'Les frises des marches', default: '',
    papier: false, cache: true, groupe: 'aide'
}, {
    // OÙ LA FRISE S'APPLIQUE — remarque 150 : « marche » (dessinée sur une
    // marche, reprise par chacune) ou « exercice » (une seule frise à travers
    // les marches). Elle n'a pas de champ à elle : c'est l'interrupteur au
    // pied de la grille qui l'écrit. Le défaut garde le sens des étapes
    // enregistrées avant — voir `friseParMarche`.
    id: 'frise', type: 'text', label: 'La frise', default: 'exercice',
    papier: false, cache: true, groupe: 'aide',
    // Les libellés ne servent qu'au résumé d'une étape (« La frise : dans
    // chaque marche ») : aucun menu ne les montre.
    options: [
        { value: 'marche', label: 'dans chaque marche' },
        { value: 'exercice', label: 'sur tout l\'exercice' }
    ]
}, {
    // AUTORISER LE CLAVIER, OU NON — la SEULE vis qui reste, et la seule qui
    // servait vraiment.
    //
    // Rémy : « on a deux cas de figure : l'exercice s'adapte (par défaut), mais
    // là c'est un peu configurable en autorisant ou non le clavier ; ou on
    // configure. Du coup les sliders nombre de propositions et passage au
    // clavier n'ont pas d'intérêt. »
    //
    // IL A RAISON, ET C'ÉTAIT PIRE QU'UN DOUBLON. Ces deux réglages faisaient
    // globalement ce que la frise fait zone par zone, en moins précis — mais
    // surtout, y toucher ÉTEIGNAIT L'ADAPTATIF sans le dire : `affine()` les
    // lit, et un professeur qui croyait préciser un détail supprimait en fait
    // l'adaptation. Deux commandes pour une décision, dont l'une agissait dans
    // le dos de l'autre.
    //
    // Reste la question que la frise ne peut PAS poser, parce qu'elle ne
    // s'applique qu'au mode adaptatif : jusqu'où l'échelle a-t-elle le droit de
    // monter ? Une classe qui découvre une notion peut vouloir rester en
    // propositions du début à la fin.
    id: 'clavier', type: 'bool', label: 'Autoriser le clavier', default: true,
    papier: false, groupe: 'aide',
    aide: 'Décoché, l\'exercice ne demande jamais de taper la réponse : il monte '
        + 'jusqu\'aux propositions et s\'y arrête. Utile pour une classe qui '
        + 'découvre la notion.'
}, {
    // L'ESCALIER RECOMMENCE À CHAQUE MARCHE — remarque 146. Rémy : « On peut
    // séparer une marche en qcm à 2 puis 4 puis réponse libre ? », puis, à la
    // question du défaut : « par défaut partout ». La case ne sert qu'à revenir
    // à l'ancien escalier, qui court sur l'exercice entier. Elle ne paraît que
    // dans un exercice à marches (voir `selonLesFormes`, games/configUI.js).
    id: 'escalierParMarche', type: 'bool', label: 'Recommencer à chaque marche', default: true,
    papier: false, groupe: 'aide',
    // (Une frise dessinée reste la loi de l'exercice entier ; les marches de
    // moins de trois questions gardent l'escalier de l'exercice — voir
    // `escalierParMarche` dans core/aide.js.)
    aide: 'Chaque marche repart de deux propositions, puis quatre, puis le clavier. '
        + 'Seulement dans les marches de trois questions ou plus.'
}];

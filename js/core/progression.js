// LES MARCHES D'UNE PROGRESSION : lesquelles on travaille, et comment elles se
// partagent l'exercice.
//
// Rémy, en trois passes. D'abord : « quand on a une progression, il faudrait
// pouvoir choisir aussi la répartition non ? » Puis, devant le premier essai :
// « on ne comprend pas grand-chose, parce que du coup le nombre de questions
// dépend des marches […] on pourrait faire comme quand on définit pour le QCM
// à 2, 4 ou libre, avec le même principe. » Enfin :
//
//   « il faudrait pouvoir choisir les niveaux par checkbox, avoir un nombre de
//    questions que ça change le nombre de questions, et avoir la même chose
//    avec un peu le diagramme en barres. »
//
// TROIS OBJETS, ET C'ÉTAIT UN SEUL MENU. Le réglage d'origine — « Étape :
// progressif / A / B / C / 1. … / 12. … » — mélangeait trois questions qui
// n'ont rien à voir :
//
//   1. QUELLES marches on travaille aujourd'hui. C'est un choix multiple par
//      nature : « les quatre premières », « A et C », « la 7 toute seule ». Un
//      menu à choix unique n'en exprime aucun, sauf par des entrées composées
//      qu'il faut prévoir une par une — d'où « A », « B », « C », qui sont des
//      raccourcis déguisés en options.
//   2. COMBIEN de questions dure l'exercice. Rien à voir avec le nombre de
//      marches, et pourtant le premier essai le calculait à partir d'elles.
//   3. COMMENT ces questions se répartissent sur ces marches-là.
//
// On les sépare : une liste à cocher, un nombre de questions qui ne fait que
// cela, et une barre qui montre le partage — et sur laquelle on peut tirer une
// borne, exactement comme sur la frise du QCM.
//
// AU-DELÀ DE HUIT MARCHES, ON GROUPE. Rémy : « pour un exercice des nombres
// relatifs il y a beaucoup d'étapes, ça risque d'être illisible ». Treize cases
// à la file sur un téléphone, c'est illisible en effet — mais le groupement
// existe déjà dans le code et il est pédagogique, pas décoratif : les temps
// A / B / C. On coche donc trois lignes, et l'on déplie un temps quand on veut
// y entrer. Sous huit marches, aucun groupe : la liste tient déjà.
//
// LE NOM DU RÉGLAGE N'EST PAS `repartition`, ET C'EST DÉLIBÉRÉ. Ce nom-là
// appartient déjà à l'escalier de l'aide (`core/aide.js`, les zones
// « 3:2,5:4,2:k »), qui vit dans les mêmes réglages d'exercice : deux objets
// sous une seule clé, c'est le premier qui écrase le second sans un mot, et un
// professeur qui règle sa frise de QCM verrait sauter son partage de marches.
//
// LES ANCIENS RÉGLAGES SE RELISENT. Un parcours enregistré porte `etape:
// 'progressif'`, `niveau: 'thermometre'`, `etape: 'B'` ou `parMarche: 3`. Les
// lire comme « rien de coché » viderait l'exercice ; les ignorer effacerait un
// choix que le professeur a posé. `marchesCochees` les traduit.

import { pluriel, feminin, accorde } from './accord.js';

/** Toutes les marches, c'est le défaut — et c'est ce que disait « progressif ». */
export const TOUTES = 'toutes';

/** Au-delà, la liste se plie en groupes — voir l'en-tête. */
export const SANS_GROUPE_MAX = 8;

/**
 * AU-DELÀ, LES GROUPES S'OUVRENT FERMÉS. En deçà, ils s'ouvrent OUVERTS.
 *
 * DEUX DEMANDES DE RÉMY QUI SE CONTREDISENT — et le nombre les départage.
 *
 *   · « pour un exercice des nombres relatifs il y a beaucoup d'étapes, ça
 *     risque d'être illisible » — douze et treize marches, repliées ;
 *   · « il faut pouvoir sélectionner les étapes […], là on doit choisir un
 *     cran, ce n'est pas cohérent, je pourrais vouloir qu'un type de
 *     développement » — onze marches en deux temps, et repliées elles ne
 *     montraient QUE les deux temps : le seul geste offert était de prendre
 *     un temps entier. Le groupe cachait l'unité de choix.
 *
 * Onze s'ouvre, douze se replie. Le groupe reste dans les deux cas — c'est lui
 * qui porte le « cocher tout le temps B » d'un geste —, mais il ne masque plus
 * ce qu'il contient tant que cela tient à l'écran.
 */
export const PLIER_AU_DELA = 11;

/** Ce que les générateurs posaient en dur avant qu'il y ait un réglage. */
export const PAR_MARCHE_DEFAUT = 2;

/**
 * LA LISTE DES MARCHES, NORMALISÉE.
 *
 * Un générateur les décrit comme il les a écrites — `{ id, nom }`, plus un
 * `groupe` quand il en a. On accepte aussi les formes courtes qu'on trouve dans
 * le code (`{ id, titre }`, `{ id, label }`, `{ id, temps }`) plutôt que
 * d'imposer un renommage à treize fichiers pour un seul champ.
 *
 * @returns {Array<{id:string, nom:string, groupe:?string}>}
 */
export function normaliserMarches(brutes) {
    return (brutes || []).map((m, i) => {
        if (typeof m === 'string') return { id: m, nom: m, groupe: null };
        return {
            id: String(m.id !== undefined ? m.id : i),
            nom: String(m.nom || m.titre || m.label || m.id || i),
            groupe: m.groupe !== undefined ? m.groupe : (m.temps || null),
            // CE QUE L'ÉLÈVE FAIT SUR CETTE MARCHE, quand le générateur ne sait
            // pas le montrer. La bulle de la barre tire d'ordinaire une vraie
            // question au générateur de l'exercice ; mais celui de Pythagore
            // est celui de la FEUILLE, qui n'écrit que des calculs, et il
            // répondait « Calcule NP. » pour la marche où l'élève montre
            // l'hypoténuse du doigt (mesuré, remarque 145). Une marche qui
            // porte `apercu` le dit elle-même. Absent, la clé n'existe pas :
            // rien ne change pour les autres listes.
            ...(m.apercu ? { apercu: String(m.apercu) } : {}),
            // UNE MARCHE AJOUTÉE APRÈS COUP NE SE COCHE PAS TOUTE SEULE. Rémy a
            // des séances prêtes — « les marches 4 et 6 », ou toutes — et une
            // marche neuve glissée dans la liste changerait leur partage, leur
            // frise et leur durée sans qu'il l'ait demandé. `facultative` la
            // laisse décochée par défaut, et dans tout ce qui se relit d'avant
            // elle (un parcours sans `marches`, un `niveau` d'avant les cases).
            // On la coche ; elle ne s'impose pas. Première : « Remplir les
            // deux petits carrés » de Pythagore (remarque 154).
            ...(m.facultative ? { facultative: true } : {})
        };
    });
}

/** Les marches cochées quand on n'a rien dit : toutes, sauf les facultatives. */
export function marchesParDefaut(toutes) {
    const liste = normaliserMarches(toutes);
    const ordinaires = liste.filter(m => !m.facultative);
    return ordinaires.length ? ordinaires : liste;
}

/**
 * CE QUE LE PROFESSEUR A COCHÉ, dans l'ordre de la progression.
 *
 * L'ordre vient TOUJOURS de la liste du générateur, jamais de l'ordre où l'on a
 * cliqué : une progression est une progression, et cocher la 7 avant la 3 ne
 * veut pas dire qu'on veut la 7 d'abord.
 *
 * ON NE REND JAMAIS UNE LISTE VIDE. Tout décocher est un geste qu'on fait en
 * passant — pour tout recocher ensuite —, et un exercice sans aucune marche
 * n'aurait rien à poser. On retombe alors sur la progression entière, ce qui
 * est aussi ce que dit le défaut — sans les marches FACULTATIVES, qu'on ne
 * joue que cochées (`marchesParDefaut`).
 *
 * @param {Object} params    les réglages
 * @param {Array}  toutes    la liste du générateur (normalisée ou brute)
 * @param {Object} [ancien]  comment traduire un réglage enregistré avant les
 *   cases : `{ cle: 'etape', groupes: true }` — voir l'en-tête.
 */
export function marchesCochees(params, toutes, ancien = {}) {
    const tout = normaliserMarches(toutes);
    if (!tout.length) return [];
    const p = params || {};
    const garder = (ids) => {
        const vus = new Set(ids.map(String));
        const out = tout.filter(m => vus.has(m.id));
        return out.length ? out : marchesParDefaut(tout);
    };

    if (Array.isArray(p.marches)) {
        // Un tableau vide est un état de travail, pas une demande : voir
        // ci-dessus.
        return p.marches.length ? garder(p.marches) : marchesParDefaut(tout);
    }

    // Tout ce qui suit relit un réglage d'AVANT les cases : une marche
    // facultative n'existait pas quand il a été écrit.
    const liste = marchesParDefaut(tout);

    // --- LES RÉGLAGES D'AVANT LES CASES -------------------------------------
    const cle = ancien.cle;
    const vieux = cle ? p[cle] : undefined;
    if (vieux === undefined || vieux === null || vieux === '' || vieux === 'progressif') {
        return liste;
    }
    // UN ANCIEN RÉGLAGE EST PARFOIS UN PLAFOND, PAS UN CHOIX.
    //
    // « Niveau 3 » dans les priorités ne voulait pas dire « le niveau 3 » : il
    // voulait dire « jusqu'au 3 », et le générateur montait de 1 à 3 au fil
    // des questions. Le relire comme UNE marche donnerait au professeur le
    // contraire de ce qu'il avait réglé — les questions les plus dures, et
    // elles seules, là où il avait demandé une montée.
    //
    // `ancien.jusqua` dit que la valeur nomme le HAUT de l'échelle : on garde
    // tout ce qui vient avant, elle comprise.
    //
    // ET PARFOIS UNE CASE À CÔTÉ DÉCIDAIT DU SENS. Aux priorités, « Commencer
    // plus facile » faisait de `niveau` un plafond ; décochée, le même nombre
    // désignait une seule difficulté. On accepte donc une fonction des
    // réglages : elle lit l'autre case, et deux parcours enregistrés qui
    // portent le même `niveau: 3` ne se relisent pas de la même façon.
    const jusqua = typeof ancien.jusqua === 'function' ? ancien.jusqua(p) : ancien.jusqua;
    if (jusqua) {
        const i = liste.findIndex(m => m.id === String(vieux));
        if (i >= 0) return liste.slice(0, i + 1);
    }
    // ET PARFOIS C'EST LE BAS DE L'ÉCHELLE. « Commencer au niveau 5 » ou
    // « Commencer à la figure 8 » ne nomment pas non plus UNE marche : elles
    // disent par où l'on entre, et la suite se déroule à partir de là — le chat
    // de Scratch bouclait même sur les douze figures à partir de celle-là. On
    // garde donc tout ce qui vient APRÈS, elle comprise.
    if (ancien.depuis) {
        const i = liste.findIndex(m => m.id === String(vieux));
        if (i >= 0) return liste.slice(i);
    }
    // UN ANCIEN NOM QUI NE DÉSIGNE PLUS RIEN DE LUI-MÊME — `ancien.alias`. Un
    // groupe coupé en plusieurs (remarque 160, les fractions : « revision »
    // devenu trois opérations) garde ainsi le sens qu'il avait.
    const alias = ancien.alias && ancien.alias[String(vieux)];
    if (Array.isArray(alias)) {
        const vus = new Set(alias.map(String));
        const out = liste.filter(m => vus.has(m.id));
        if (out.length) return out;
    }
    // « A », « B », « C » désignaient un TEMPS entier : c'est exactement ce que
    // le groupe coché fait aujourd'hui.
    const parGroupe = liste.filter(m => m.groupe && String(m.groupe) === String(vieux));
    if (parGroupe.length) return parGroupe;
    // Sinon c'est l'identifiant d'une marche, et d'une seule.
    const une = liste.find(m => m.id === String(vieux));
    return une ? [une] : liste;
}

/**
 * LES GROUPES DE LA LISTE, quand elle est assez longue pour en avoir besoin.
 *
 * @returns {Array<{cle:string, nom:string, marches:Array}>|null}
 *   `null` quand la liste se lit d'un coup — c'est-à-dire la plupart du temps.
 */
export function groupesDeMarches(toutes, noms = {}) {
    const liste = normaliserMarches(toutes);
    if (liste.length <= SANS_GROUPE_MAX) return null;
    if (!liste.every(m => m.groupe)) return null;
    const ordre = [];
    const par = new Map();
    liste.forEach(m => {
        const k = String(m.groupe);
        if (!par.has(k)) { par.set(k, []); ordre.push(k); }
        par.get(k).push(m);
    });
    // UN SEUL GROUPE N'EN EST PAS UN : il ajouterait un pli et un clic pour
    // exactement la même liste.
    if (ordre.length < 2) return null;
    return ordre.map(k => ({ cle: k, nom: noms[k] || k, marches: par.get(k) }));
}

/**
 * LE PARTAGE — combien de questions sur chacune des marches cochées.
 *
 * PAR DÉFAUT, À PARTS ÉGALES, et le reste va aux DERNIÈRES, une question de
 * plus chacune : dix questions sur six marches donnent 1, 1, 2, 2, 2, 2.
 *
 * `core/pythagore.js` posait déjà le partage, mais en donnant tout le reste à
 * la seule dernière marche — dix questions sur six marches y faisaient
 * 1, 1, 1, 1, 1, 5, soit la moitié de l'exercice sur une marche. La direction
 * est bonne (la dernière marche est le SUJET du chapitre, les précédentes le
 * préparent), le dosage ne l'était pas.
 *
 * ET LE PROFESSEUR PEUT ÉCRIRE LE SIEN. `params.repartitionMarches` porte alors les
 * longueurs séparées par des virgules — « 2,2,5,1 » —, dans l'ordre des marches
 * cochées. C'est ce que la barre écrit quand on tire une borne. La liste est
 * normalisée sur le total et sur le nombre de marches : ni l'un ni l'autre
 * n'est saisi ici, et tous deux peuvent changer après.
 *
 * @returns {Array<{id:string, nom:string, groupe:?string, n:number, de:number, a:number}>}
 *   `de` et `a` sont des rangs de questions à partir de 1, bornes comprises.
 *   Une marche qui n'a AUCUNE question garde sa place avec `n: 0` : la barre la
 *   montre en creux, et c'est l'information qui manque le plus au professeur.
 */
export function decoupeMarches(marches, total, params) {
    const liste = normaliserMarches(marches);
    const n = Math.max(1, Math.round(Number(total)) || 1);
    if (!liste.length) return [];
    const parts = lireLongueurs((params || {}).repartitionMarches, liste.length, n)
        || partageEnBas(liste.length, n);

    let rang = 1;
    return liste.map((m, k) => {
        const p = parts[k] || 0;
        const de = rang;
        rang += p;
        return { ...m, n: p, de, a: rang - 1 };
    });
}

/**
 * LE PARTAGE PAR DÉFAUT : ON RESTE EN BAS DE L'ESCALIER.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * RÉMY, capture de son iPhone à l'appui, sur « Décomposer, PGCD et PPCM » :
 * « Ce n'est pas très progressif ».
 *
 * MESURÉ : `partageEgal` donnait UNE question à chacune des premières marches.
 * Sur les dix-sept marches de cet exercice, un parcours de dix questions
 * faisait donc dix notions différentes en dix questions — « divisible »,
 * « qui divise », « la liste des diviseurs », « premier ou non », « par quoi
 * commencer », « le quotient », puis la décomposition entière. Jamais deux
 * fois la même. Ce n'est pas un escalier, c'est une VISITE : rien ne se répète,
 * donc rien ne s'installe, et la septième question tombe sur un élève qui n'a
 * encore rien automatisé.
 *
 * CE QU'IL A TRANCHÉ : « rester en bas plus longtemps ». Trois questions sur
 * une marche avant de passer à la suivante, puis deux, puis une — l'escalier
 * monte, mais il s'attarde là où l'on apprend.
 *
 *     dix questions, dix-sept marches   →  3, 3, 4          (3 marches)
 *     dix-sept questions                →  3, 3, 3, 2, 2, 2, 1, 1
 *
 * ET L'ESCALIER COURT GARDE SON PARTAGE ÉGAL. Dès qu'il y a DEUX questions par
 * marche pour tout le monde, chacune est déjà répétée : s'attarder encore
 * amputerait la fin du chapitre sans rien apprendre de plus. Un exercice de
 * quatre marches joué en huit questions fait donc toujours 2, 2, 2, 2.
 *
 * LE RESTE VA À LA DERNIÈRE MARCHE JOUÉE, et non à une marche de plus : une
 * marche qui n'aurait qu'une seule question serait exactement ce qu'on vient
 * de corriger. Dix questions font 3, 3, 4 — pas 3, 3, 3, 1.
 *
 * ET LE PROFESSEUR GARDE LA MAIN : `params.repartitionMarches` l'emporte sur
 * tout ceci, et c'est ce que la barre écrit quand il tire une borne.
 */
export function partageEnBas(nbMarches, total) {
    const m = Math.max(1, Math.round(Number(nbMarches)) || 1);
    const n = Math.max(1, Math.round(Number(total)) || 1);
    // ON NE S'ATTARDE QUE LÀ OÙ L'ESCALIER NE TIENT PAS DANS LE PARCOURS.
    //
    // DEUX MESURES ONT BORNÉ CETTE RÈGLE, et toutes deux ont failli passer
    // inaperçues :
    //
    //   · DIX DES DIX-SEPT exercices à marches en ont cinq ou moins. Un
    //     parcours ordinaire leur donne déjà deux questions par marche ;
    //     s'y attarder couperait la fin du chapitre — qui en est souvent le
    //     SUJET — pour répéter ce qui l'est déjà.
    //   · ET CERTAINS ESCALIERS SONT FAITS POUR ÊTRE BALAYÉS. « Révision —
    //     les quatre opérations » donne huit questions pour huit barreaux,
    //     et `geo.scratch` conseille douze questions pour douze marches :
    //     une chacune, exprès. S'y attarder les aurait amputés des deux
    //     tiers, et c'est `tests/progression.test.mjs` qui l'a dit.
    //
    // Reste le cas de Rémy, et il est net : MOINS DE QUESTIONS QUE DE
    // MARCHES. Là, l'ancien partage donnait une question à chacune des
    // premières et ZÉRO aux suivantes — des notions vues une fois, puis un
    // chapitre qui s'arrête au milieu.
    if (m <= 5 || n >= m) return partageEgal(m, n);

    // TROIS QUESTIONS PAR MARCHE, ET L'ON MONTE AUSSI HAUT QUE LE COMPTE LE
    // PERMET. C'est le seuil de Rémy : « 3 ou 4 sur chacune des 3 premières ».
    // En dessous de trois, une notion est vue et aussitôt quittée.
    const jouees = Math.min(m, Math.max(1, Math.floor(n / 3)));
    const dessus = partageEgal(jouees, n);
    return Array.from({ length: m }, (_, k) => (k < jouees ? dessus[k] : 0));
}

/** Le partage à parts égales, le reste aux dernières. */
export function partageEgal(nbMarches, total) {
    const m = Math.max(1, Math.round(Number(nbMarches)) || 1);
    const n = Math.max(1, Math.round(Number(total)) || 1);
    const base = Math.floor(n / m);
    if (base < 1) {
        // MOINS DE QUESTIONS QUE DE MARCHES : une chacune tant qu'il y en a, et
        // zéro ensuite. On ne triche pas — la barre montrera les creux, et
        // c'est ce qui dit au professeur qu'il faut rallonger ou décocher.
        return Array.from({ length: m }, (_, k) => (k < n ? 1 : 0));
    }
    const reste = n - base * m;
    return Array.from({ length: m }, (_, k) => base + (k >= m - reste ? 1 : 0));
}

/** Les longueurs telles qu'on les écrit dans les réglages : « 2,2,5,1 ». */
export const ecrireLongueurs = (zones) =>
    (zones || []).map(z => Math.max(0, Math.round(z.n || 0))).join(',');

/**
 * Les longueurs écrites, ramenées sur le nombre de marches ET sur le total.
 *
 * LES DEUX PEUVENT AVOIR CHANGÉ DEPUIS. On coche une marche de plus, on
 * raccourcit l'exercice : une répartition écrite hier ne peut pas être crue sur
 * parole. On la coupe, on la complète, et LA DERNIÈRE MARCHE ABSORBE L'ÉCART —
 * c'est la règle qui rend la somme infaillible sans jamais la faire saisir,
 * celle de `normaliserZones` dans core/aide.js.
 *
 * @returns {number[]|null} `null` quand rien n'est écrit.
 */
export function lireLongueurs(brut, nbMarches, total) {
    if (brut === undefined || brut === null || brut === '' || brut === 'auto') return null;
    const m = Math.max(1, Math.round(Number(nbMarches)) || 1);
    const n = Math.max(1, Math.round(Number(total)) || 1);
    // « egal » : LE PARTAGE ÉGAL, QUI SUIT LE TOTAL. C'est ce qu'écrit le
    // bouton « Tout, à parts égales ». Rémy, Chat Géomètre : « regarde si je
    // mets 13 ou 12 questions » — le bouton vidait le partage, `partageEnBas`
    // reprenait la main et donnait 3, 3, 3, 3 sur quatre figures et rien aux
    // neuf autres. Un mot et non des longueurs : changer le nombre de
    // questions refait le partage égal au lieu de tout reverser sur la
    // dernière marche.
    if (brut === 'egal') return partageEgal(m, n);
    const lus = String(brut).split(',')
        .map(v => Math.max(0, Math.round(Number(v)) || 0));
    if (!lus.length) return null;

    const parts = [];
    let pris = 0;
    for (let k = 0; k < m; k++) {
        const veut = k < lus.length ? lus[k] : 0;
        const part = Math.max(0, Math.min(veut, n - pris));
        parts.push(part);
        pris += part;
    }
    parts[m - 1] += n - pris;
    // Le rattrapage peut rendre la dernière négative si l'écrit dépassait le
    // total : on la remonte à zéro et l'on reprend sur celles d'avant.
    for (let k = m - 1; k > 0 && parts[k] < 0; k--) {
        parts[k - 1] += parts[k];
        parts[k] = 0;
    }
    parts[0] = Math.max(0, parts[0]);
    return parts;
}

/**
 * TIRER UNE BORNE : on déplace des questions d'une marche à sa voisine, SANS
 * TOUCHER AU TOTAL.
 *
 * C'est la propriété qui compte, et c'est celle de la frise du QCM : le nombre
 * de questions se règle ailleurs, et lui seul ; une borne ne doit jamais
 * pouvoir rallonger ni raccourcir l'exercice.
 *
 * UNE MARCHE PEUT TOMBER À ZÉRO, contrairement aux zones de l'aide. Là-bas, une
 * zone vide disparaîtrait en silence et emporterait son réglage ; ici la marche
 * reste cochée, elle reste dans la barre, en creux — et on la remplit en
 * tirant la borne dans l'autre sens. C'est réversible, donc c'est permis.
 *
 * @param {number[]} parts  les longueurs actuelles
 * @param {number} k        la borne : celle qui suit la marche `k`
 * @param {number} coupe    le rang de question où l'on pose la borne
 */
export function poserBorne(parts, k, coupe) {
    const out = [...(parts || [])];
    if (k < 0 || k + 1 >= out.length) return out;
    let avant = 0;
    for (let j = 0; j < k; j++) avant += out[j];
    const bloc = out[k] + out[k + 1];
    const pris = Math.max(0, Math.min(bloc, Math.round(coupe) - avant));
    out[k] = pris;
    out[k + 1] = bloc - pris;
    return out;
}

/**
 * LA MARCHE DE LA QUESTION NUMÉRO `index`.
 *
 * @returns {string|null} l'identifiant de la marche, ou `null` si la liste est
 *   vide — un cas que l'appelant doit traiter, pas taire.
 */
export function marcheAuRang(index, marches, total, params, historique = PAR_MARCHE_DEFAUT) {
    const liste = normaliserMarches(marches);
    if (!liste.length) return null;
    const i = Math.max(0, Math.round(Number(index)) || 0);

    // SANS LE TOTAL, ON NE PEUT PAS PARTAGER — et il faut le dire par un
    // comportement sûr plutôt que par une division par zéro. On retombe sur le
    // compte que ce générateur-là posait avant qu'il y ait un réglage : le pire
    // qui puisse arriver est que rien ne change. C'est le cas d'une vignette de
    // catalogue ou d'un aperçu papier, où la longueur n'existe pas encore.
    if (!(Number(total) > 0)) {
        const par = Math.max(1, Math.round(Number(historique)) || PAR_MARCHE_DEFAUT);
        return liste[Math.min(liste.length - 1, Math.floor(i / par))].id;
    }

    const coupe = decoupeMarches(liste, total, params);
    const rang = i + 1;
    for (const z of coupe) if (z.n > 0 && rang <= z.a) return z.id;
    // Passé la fin — l'exercice a duré plus longtemps que prévu —, on reste sur
    // la dernière marche qui a des questions. C'est le sujet du chapitre.
    const pleines = coupe.filter(z => z.n > 0);
    return (pleines[pleines.length - 1] || coupe[coupe.length - 1]).id;
}

/**
 * COMBIEN DE QUESTIONS ON PROPOSE À L'OUVERTURE — et rien de plus.
 *
 * Rémy : « avoir un nombre de questions que ça change le nombre de questions ».
 * Le premier essai le faisait bouger à chaque geste ; il ne bouge plus. Ce
 * compte-ci sert UNE fois, quand le panneau s'ouvre sur les réglages du
 * catalogue, pour ne pas proposer dix questions à une progression de treize
 * marches — c'est le défaut que `core/duree.js` a été écrit pour tuer.
 */
export function conseilProgression(nbMarches, historique = PAR_MARCHE_DEFAUT) {
    const m = Math.max(1, Math.round(Number(nbMarches)) || 1);
    return m * Math.max(1, Math.round(Number(historique)) || PAR_MARCHE_DEFAUT);
}

/**
 * LE RÉGLAGE, tel qu'il apparaît dans le panneau.
 *
 * `type: 'marches'` : le panneau lui dessine une liste à cocher, pliée en
 * groupes au-delà de huit, et la barre juste en dessous.
 *
 * @param {Object} opts
 * @param {Array}  opts.marches   la liste du générateur
 * @param {Object} [opts.groupes] les noms des groupes, par clé : { A: '…' }
 * @param {string} [opts.mot]     « marche », « étape », « niveau », « palier »…
 */
// L'ACCORD ET LE PLURIEL VIVENT DANS `core/accord.js` — voir l'en-tête de ce
// module. Ils étaient ici, et il y manquait les deux moitiés du problème :
// « figure » n'était pas déclaré féminin (« Les figures travaillés »), et le
// pluriel se faisait par un « s » collé au mot, ce qui donnait « Les barreaus
// travaillés » et « Les niveaus travaillés ». C'est ce que lit un professeur
// de mathématiques, et ses élèves de sixième derrière lui.

// UN JEU QUI MONTE TOUT SEUL N'A PAS DE PARTAGE À MONTRER — `partage: false`.
//
// Rémy, remarque 145 : « je peux avoir envie de faire la marche 4 et 6 ». Le
// Serpent, le Tableur, Skweek, le Programme de construction n'offraient que
// « Commencer à… » : on choisissait par où l'on entrait, et le jeu montait
// jusqu'au bout. La liste à cocher leur va exactement — mais pas la barre.
// Ce n'est pas un nombre de questions qui les fait monter : c'est le terrain
// nettoyé, la leçon réussie trois fois, le sol repeint. Une barre « questions
// 1 à 6 sur la marche 1 » y dirait un partage qui n'existe pas.
//
// Et l'élève garde le réglage. Il avait le menu « Commencer à… » dans son
// panneau ; la liste sans barre n'est pas une question de préparation, c'est
// la même chose en mieux. `prof` reste donc vrai pour les seules listes qui
// partagent des questions.
export function paramMarches({ marches = [], groupes = {}, mot = 'marche', ancien = {},
    partage = true } = {}) {
    const liste = normaliserMarches(marches);
    const f = feminin(mot);
    return {
        id: 'marches', type: 'marches', partage,
        label: `Les ${pluriel(mot)} ${accorde('travaillé', mot)}`,
        // OUTIL DE PRÉPARATION, PAS RÉGLAGE D'ÉLÈVE.
        //
        // Rémy : « est-ce que tu penses, sans que je te cause quoi que ce soit,
        // que les réglages ne sont pas trop compliqués ? » Mesuré : sur 158
        // panneaux, la médiane est de quatre commandes — mais onze dépassent
        // vingt, et ce sont exactement les exercices à progression. Le pire en
        // montrait trente et une.
        //
        // Et surtout : l'élève voyait EXACTEMENT le même panneau que le
        // professeur, au titre de section près. Or « comment répartir 32
        // questions sur 6 marches » est une question de préparation — un
        // professeur se la pose, un élève jamais. Lui a besoin de deux choses :
        // combien de questions, et comment il répond.
        //
        // Le panneau d'avant-partie retire donc ce réglage à l'élève, et le
        // garde entier pour le professeur. Ce qui a été préparé continue de
        // s'appliquer : ce qu'on cache n'est pas ce qu'on oublie.
        prof: partage,
        // Les marches facultatives restent décochées : voir `normaliserMarches`.
        default: marchesParDefaut(liste).map(m => m.id),
        marches: liste,
        groupes,
        mot,
        // Comment traduire un réglage enregistré avant les cases — voir
        // `marchesCochees`. Le panneau en a besoin autant que le générateur :
        // sans cela, rouvrir un parcours d'hier montrerait tout coché alors que
        // l'exercice, lui, ne jouerait qu'un temps.
        ancien,
        aide: partage
            ? `Coche ce que la classe travaille aujourd’hui. Les ${pluriel(mot)} `
                + `${accorde('coché', mot)} se partagent les questions, et la barre montre `
                + `comment : tire une borne pour en donner plus à l’${f ? 'une' : 'un'} `
                + `qu’à l’autre.`
            : `Coche ce que la classe travaille aujourd’hui. Le jeu passe par les `
                + `${pluriel(mot)} ${accorde('coché', mot)}, dans l’ordre, et monte `
                + (f ? 'à la suivante quand la précédente est réussie.'
                    : 'au suivant quand le précédent est réussi.')
    };
}

// --- UN RÉGLAGE QUI CHANGE D'UNE MARCHE À L'AUTRE ---------------------------
//
// Rémy : « pour réponse à saisir ou 4 réponses, il faut que ce soit spécifique
// à la zone, est-ce clair ? »
//
// C'est clair, et c'est la MÊME demande que celle qui a produit les zones de
// l'aide (core/aide.js) : là-bas une zone porte une façon de répondre, et le
// professeur en pose plusieurs le long de l'exercice. Ici les zones existent
// déjà — ce sont les marches —, et le réglage « Réponse » restait pourtant
// unique pour l'exercice entier. On répondait donc au clavier sur la marche
// « pastilles », où il n'y a rien à taper qu'un nombre qu'on lit sur le
// dessin, comme sur la marche « écriture », où c'est justement le calcul.
//
// UNE VALEUR PAR MARCHE, ET LA MARCHE EST NOMMÉE, PAS NUMÉROTÉE. Les longueurs
// (`repartitionMarches`) s'écrivent par position parce qu'elles n'ont de sens
// que dans l'ordre du découpage ; une façon de répondre, elle, appartient à
// une marche précise. Décocher puis recocher « le thermomètre » doit lui
// rendre son réglage, pas celui de la marche qui a pris sa place.
//
// LE RÉGLAGE GLOBAL RESTE LE SOCLE. Une marche qui ne figure pas dans la table
// prend la valeur du réglage d'exercice — celui que l'élève voit encore dans
// son panneau, où la frise, elle, ne s'affiche pas. Rien ne se perd donc quand
// on passe d'un panneau à l'autre : le tableau précise, il ne remplace pas.

/**
 * LA MARCHE OÙ TOMBE LA QUESTION DE RANG `rang` (à partir de 1) — pour que
 * l'escalier de l'aide recommence à chaque marche (remarque 146, voir
 * `core/aide.js`). Le partage est celui que les générateurs font eux-mêmes
 * (`decoupeMarches`, avec le même total), si bien que l'aide et la question
 * changent de marche ensemble.
 *
 * @param {Object} param   le réglage `type: 'marches'` de l'exercice
 * @returns {{id, de, a, n, i}|null} `null` sans liste qui partage des
 *   questions, sans total connu, ou avec une seule marche : il n'y a alors
 *   rien à recommencer.
 */
export function zoneDeMarche(param, params, rang, total) {
    if (!param || param.type !== 'marches' || param.partage === false) return null;
    const n = Math.round(Number(total));
    if (!(n > 0)) return null;
    const cochees = marchesCochees(params, param.marches || [], param.ancien || {});
    const coupe = decoupeMarches(cochees, n, params).filter(z => z.n > 0);
    if (coupe.length < 2) return null;
    const r = Math.max(1, Math.round(Number(rang)) || 1);
    const z = coupe.find(x => r >= x.de && r <= x.a) || coupe[coupe.length - 1];
    return { id: z.id, de: z.de, a: z.a, n: z.n, i: coupe.indexOf(z) };
}

/** Le nom du réglage qui porte la table d'un réglage `parMarche`. */
export const cleParMarche = (id) => `${id}ParMarche`;

/** « thermometre:choix,ecriture:saisie » → { thermometre: 'choix', … } */
export function lireParMarche(brut) {
    const out = {};
    if (brut === undefined || brut === null || brut === '') return out;
    if (typeof brut === 'object') {
        Object.entries(brut).forEach(([k, v]) => {
            if (k && v !== undefined && v !== null && v !== '') out[k] = String(v);
        });
        return out;
    }
    String(brut).split(',').forEach(part => {
        const i = part.indexOf(':');
        if (i <= 0) return;
        const id = part.slice(0, i).trim();
        const v = part.slice(i + 1).trim();
        if (id && v) out[id] = v;
    });
    return out;
}

/** La table telle qu'on l'écrit dans les réglages. */
export const ecrireParMarche = (table) => Object.entries(table || {})
    .filter(([id, v]) => id && v !== undefined && v !== null && v !== '')
    .map(([id, v]) => `${id}:${v}`)
    .join(',');

/**
 * LA VALEUR DE CE RÉGLAGE SUR CETTE MARCHE — c'est la seule fonction que les
 * générateurs appellent.
 *
 * Trois sources, dans cet ordre : ce que le professeur a posé sur la marche,
 * puis le réglage d'exercice, puis le défaut du générateur. Aucune ne peut
 * manquer sans que la suivante réponde, ce qui veut dire qu'un exercice qui
 * n'a jamais vu de frise se comporte exactement comme avant.
 */
export function valeurParMarche(params, cle, marcheId, defaut) {
    const v = lireParMarche((params || {})[cleParMarche(cle)])[marcheId];
    if (v !== undefined) return v;
    const global = (params || {})[cle];
    return global === undefined || global === null || global === '' ? defaut : global;
}

/**
 * L'APERÇU EN UNE PHRASE — « 10 questions pour 7 marches : de 1 à 2 chacune ».
 *
 * Il prend un DÉCOUPAGE, pas des marches et un total. La barre du panneau a le
 * sien sous la main — c'est lui qu'elle dessine — et le lui faire recalculer
 * perdait le partage : elle montrait « 2 · — · 1 · 1 · 2 · 2 · 2 » et la
 * phrase dessous annonçait « de 1 à 2 questions chacune », en oubliant la
 * marche qu'on venait de vider d'un coup de borne.
 */
export function motsDeCoupe(coupe, mot = 'marche') {
    if (!coupe || !coupe.length) return '';
    const n = coupe.reduce((s, z) => s + z.n, 0);
    const pleines = coupe.filter(z => z.n > 0);
    const tailles = [...new Set(pleines.map(z => z.n))];
    // « CHACUNE » SUIT LE MOT, PAS LA QUESTION. La phrase parle de ce que
    // reçoit chaque marche : « 3 questions chacune » pour une marche, « 3
    // questions chacun » pour un niveau. Elle annonçait « chacune » partout,
    // c'est-à-dire faux sur les deux tiers des exercices à progression.
    const chacun = feminin(mot) ? 'chacune' : 'chacun';
    const combien = tailles.length === 1
        ? `${tailles[0]} question${tailles[0] > 1 ? 's' : ''} ${chacun}`
        : `de ${Math.min(...tailles)} à ${Math.max(...tailles)} questions ${chacun}`;
    if (pleines.length < coupe.length) {
        return `${n} questions : ${pleines.length} ${pluriel(mot)} sur ${coupe.length}, `
            + `${combien}. Les autres n’auront aucune question.`;
    }
    return `${n} questions pour ${coupe.length} ${pluriel(mot)} : ${combien}.`;
}

/**
 * LE TOTAL, TEL QUE LE GÉNÉRATEUR PEUT LE CONNAÎTRE.
 *
 * `ctx.total` vient de la session, qui le tient de l'étape. Il manque dans deux
 * cas — une vignette de catalogue, un aperçu papier —, et les réglages portent
 * alors souvent `nbQuestions`, posé par le panneau. Zéro veut dire « on ne sait
 * pas », et `marcheAuRang` retombe alors sur le compte historique.
 */
export function totalDe(ctx, params) {
    const a = Number((ctx || {}).total);
    if (Number.isFinite(a) && a > 0) return Math.round(a);
    const b = Number((params || {}).nbQuestions);
    return Number.isFinite(b) && b > 0 ? Math.round(b) : 0;
}

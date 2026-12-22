// LE LIEN COURT : « atout-math.fr/KXRT », et rien de plus.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 22 décembre : « J'aimerai que l'on trouve un moyen d'envoyer un lien
// d'exercice où on a modifié juste qqs paramètres et qui permettrait de ne pas
// avoir un code à rallonge et donc pouvoir faire des boîtes de jeu ou envoyer
// un lien mais qui ne fait pas 1000 caractères. […] Le lien le plus court sera
// le mieux. »
//
// LE TRAVAIL EST RANGÉ AU SERVEUR, le lien n'en porte que la CLÉ : quatre
// consonnes (voir `api/lib/liens.php`, qui dit pourquoi quatre, et pourquoi
// des consonnes). Ce qui est rangé est le code complet d'avant, tel quel : le
// décodeur reste le seul juge, et un parcours garde la même identité qu'on
// l'ait reçu par la clé, par un ancien lien ou par sa classe.
//
// CE QUI N'A PAS BESOIN DU SERVEUR NE LUI DEMANDE RIEN. Un exercice pris tel
// quel tient déjà en trois lettres (« LCR »), et en six avec son nombre de
// questions (« LCR-12 ») : ces codes-là portent tout, marchent sans internet,
// et leur lien est « atout-math.fr/LCR ».
//
// UNE CLÉ NE CHANGE JAMAIS DE CONTENU, donc l'appareil garde ce qu'il a lu :
// la boîte installée sur un téléphone s'ouvre dans le train.
//
// Aucun DOM ici.

import { adresseApiDeduite } from './portail.js';
import { auServeur } from './espaceProf.js';

/** Une clé : quatre consonnes, cinq le jour où les quatre seraient épuisées. */
const MOTIF_CLE = /^[B-DF-HJ-NPR-TV-XZ]{4,5}$/;

/** Un code qui porte tout et reste aussi court qu'une clé : « LCR », « LCR-12 ». */
const MOTIF_PETIT = /^[A-HJ-NPR-Z]{3}(-?[0-9]{1,2})?$/;

/** La clé écrite dans ce texte (« kxrt », « KX RT »), ou la chaîne vide. */
export function cleDe(texte) {
    const t = String(texte == null ? '' : texte).toUpperCase().replace(/[\s-]/g, '');
    return MOTIF_CLE.test(t) ? t : '';
}

/** Ce code tient-il dans un lien court sans passer par le serveur ? */
export const estUnPetitCode = (code) => MOTIF_PETIT.test(String(code || ''));

/** Le dossier du site : « https://atout-math.fr/ ». */
const racineDuSite = () => window.location.origin
    + window.location.pathname.replace(/[^/]*$/, '');

/**
 * L'ADRESSE D'UNE CLÉ OU D'UN PETIT CODE.
 *
 * `nue` : « atout-math.fr/KXRT ». Sinon « atout-math.fr/?KXRT », un caractère
 * de plus, qui marche partout — voir `ladresseNueRepond`.
 */
export const adresseCourte = (court, nue) => racineDuSite() + (nue ? '' : '?') + court;

/**
 * L'ADRESSE SANS « ? » EST-ELLE SERVIE ICI ? — on la demande, on ne le suppose pas.
 *
 * Elle repose sur une règle du `.htaccess` de la racine, un fichier caché que
 * beaucoup de logiciels de transfert n'envoient pas. Donner « /KXRT » quand la
 * règle n'est pas là, ce serait imprimer trente affiches qui mènent à une page
 * introuvable. Une requête par ouverture de page, et l'on sait.
 */
let nueVue = null;
export function ladresseNueRepond() {
    if (!nueVue) {
        nueVue = fetch(racineDuSite() + 'BCDF', {
            method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(4000)
        })
            .then(r => r.ok && /text\/html/.test(r.headers.get('content-type') || ''))
            .catch(() => { nueVue = null; return false; });
    }
    return nueVue;
}

// --- Le professeur range ------------------------------------------------------

const rangees = new Map();

/**
 * RANGER UN CODE ET RENDRE SA CLÉ.
 * @returns {Promise<{cle:string}|{erreur:string}>}
 */
export async function raccourcir(code) {
    if (rangees.has(code)) return { cle: rangees.get(code) };
    const r = await auServeur('/teacher/lien', { code });
    if (!r || !cleDe(r.cle)) {
        // « Vos classes sont intactes » rassure dans l'espace Classes ; ici on
        // ne parle que d'un lien.
        return { erreur: ((r && r.erreur) || 'Le serveur n\'a pas rendu de lien.')
            .replace(/ Vos classes sont intactes.*$/s, '') };
    }
    rangees.set(code, r.cle);
    garder(r.cle, code);
    return { cle: r.cle };
}

// --- L'élève ouvre ------------------------------------------------------------

const CLEF_GARDEES = 'atoutmath-liens';
const COMBIEN_GARDES = 30;

function gardees() {
    try { return JSON.parse(localStorage.getItem(CLEF_GARDEES)) || []; } catch (e) { return []; }
}

/** Le plus récent en tête, trente au plus : [[clé, code], …]. */
function garder(cle, code) {
    try {
        const l = [[cle, code], ...gardees().filter(x => x[0] !== cle)].slice(0, COMBIEN_GARDES);
        localStorage.setItem(CLEF_GARDEES, JSON.stringify(l));
    } catch (e) { /* stockage plein ou fermé : le lien redemandera internet */ }
}

/**
 * LE CODE RANGÉ SOUS UNE CLÉ.
 *
 * DEUX ÉCHECS QUI NE SE RÉPARENT PAS PAREIL : des lettres fausses se
 * recopient, un réseau absent s'attend. L'écran les dit donc séparément.
 *
 * @returns {Promise<{code:string}|{raison:'inconnue'|'reseau'}>}
 */
export async function codeDeLaCle(cle) {
    const vue = gardees().find(x => x[0] === cle);
    if (vue) return { code: vue[1] };
    let r;
    try {
        r = await fetch(adresseApiDeduite() + '/lien', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cle }),
            signal: AbortSignal.timeout(12000)
        });
    } catch (e) { return { raison: 'reseau' }; }
    if (r.status === 404) {
        // UN SITE SANS API REND 404 AUSSI : seule la réponse du serveur dit
        // « inconnue ».
        const d = await r.json().catch(() => null);
        return { raison: d && d.error === 'lien_inconnu' ? 'inconnue' : 'reseau' };
    }
    const d = r.ok ? await r.json().catch(() => null) : null;
    if (!d || !d.code) return { raison: 'reseau' };
    garder(cle, d.code);
    return { code: d.code };
}

/** Ce qu'on dit à l'élève quand la clé n'ouvre rien. */
export const motDuRefus = (raison) => (raison === 'reseau'
    ? 'Il faut internet pour ouvrir ce lien la première fois. Vérifie ta connexion, puis réessaie.'
    : 'Aucun travail sous ces lettres. Compare-les avec celles que ton professeur a données.');

// --- Le scanner ---------------------------------------------------------------

/**
 * LA CLÉ OU LE PETIT CODE PORTÉ PAR UNE ADRESSE DE CE SITE —
 * ce que lit le scanner.
 *
 * POUR UNE CLÉ, L'HÔTE EST EXIGÉ : quatre consonnes au bout d'une adresse,
 * l'affiche du couloir en a peut-être aussi, et une clé d'un autre site
 * n'ouvrirait rien ici.
 *
 * PAS POUR UN PETIT CODE : « LCR-12 » porte tout, et la classe sans internet
 * n'a pas la même adresse des deux côtés — le professeur prépare sur sa copie
 * locale, les tablettes gardent celle du site. Sa lettre de contrôle dira si
 * c'est vraiment un exercice (`scannerUnCodeDeSeance`).
 */
export function courtDansLAdresse(texte) {
    let u;
    try { u = new URL(String(texte || '').trim()); } catch (e) { return ''; }
    const nu = (h) => h.replace(/^www\./, '');
    const chezNous = nu(u.hostname) === nu(window.location.hostname);
    // Les deux places, l'une après l'autre : une messagerie peut avoir collé
    // « ?utm_source=… » derrière « /KXRT ».
    for (const bout of [u.search.slice(1).split('&')[0], u.pathname.split('/').pop()]) {
        const b = String(bout || '').toUpperCase();
        if (chezNous && cleDe(b)) return cleDe(b);
        if (estUnPetitCode(b)) return b;
    }
    return '';
}

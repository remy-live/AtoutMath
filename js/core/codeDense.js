// UN LIEN QUI PORTE TOUT, ET QUI RESTE COURT — pour les tablettes sans internet.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 22 décembre : « Mais pourquoi il est si long car si je mets genre 15
// exercices modifiés ça va être tellement long voire même trop long pour un QR
// code ». Il avait raison : mesuré, quinze exercices réglés faisaient 1 594
// caractères, et le QR code s'arrêtait à sept.
//
// POURQUOI IL ÉTAIT SI LONG. Le format complet (« M2- », core/shortcodes.js)
// écrit chaque nom en toutes lettres — « {"e":"geo-pythagore","q":15,"o":
// {"marches":["1","3"]}} » —, et le base64 ajoute un tiers par-dessus. Or la
// tablette connaît déjà tous ces noms : ils sont dans l'application.
//
// CE QU'ON FAIT. On ne transmet que ce que l'autre appareil ne peut pas
// deviner. Un modèle a lu, des deux côtés, le même vocabulaire (tous les
// exercices et tous leurs réglages, data/vocabulaireDesLiens.js). À chaque bit
// du texte il parie sur le suivant ; un pari gagné ne coûte presque rien. Après
// « "e":"geo-py », il n'y a plus rien à dire.
//
// Mesuré (douze séances tirées au hasard par taille) : 15 exercices réglés,
// 1 602 → 201 caractères, un QR code de 61 carreaux ; 30 exercices, 3 300 → 388.
//
// CE N'EST PAS UN NOUVEAU FORMAT DE PARCOURS, seulement un emballage : on
// déplie « M3- » et l'on retrouve le « M2- » à la lettre près. Le décodeur
// reste seul juge, l'identité du parcours ne bouge pas, et tout ce qui se
// partage aujourd'hui — message, barème, réglage inventé demain — passe sans
// qu'on ait à le nommer ici.
//
// TOUT EST EN NOMBRES ENTIERS OU EN DIVISIONS ORDINAIRES, et c'est obligatoire :
// `Math.exp` ne rend pas le même dernier chiffre sur un iPad et sur un PC. Un
// seul pari différent, et la suite du lien est illisible.
//
// GELÉ : toucher à un nombre de ce fichier change tous les paris, donc rend
// illisibles les affiches déjà imprimées. `tests/codeDense.test.mjs` garde un
// lien d'aujourd'hui qui doit s'ouvrir pour toujours. Pour faire mieux un jour,
// on écrira « M4- » à côté.

import { empreinte32 } from './shortcodes.js';

export const PREFIXE_DENSE = 'M3-';
const PREFIXE_COMPLET = 'M2-';

// --- Le pari -----------------------------------------------------------------

/** De −2047 (« sûrement 0 ») à 2047 (« sûrement 1 ») vers une chance sur 4096. */
const COURBE = [1, 2, 3, 6, 10, 16, 27, 45, 73, 120, 194, 310, 488, 747, 1101, 1546, 2047,
    2549, 2994, 3348, 3607, 3785, 3901, 3975, 4022, 4050, 4068, 4079, 4085, 4089, 4092, 4093, 4094];

function enChance(d) {
    if (d > 2047) return 4095;
    if (d < -2047) return 1;
    const reste = d & 127, i = (d >> 7) + 16;
    return (COURBE[i] * (128 - reste) + COURBE[i + 1] * reste + 64) >> 7;
}

/** Le chemin inverse, tabulé. */
const ENJEU = new Int16Array(4096);
{
    let fait = 0;
    for (let d = -2047; d <= 2047; d++) {
        const v = enChance(d);
        for (let i = fait; i <= v; i++) ENJEU[i] = d;
        fait = v + 1;
    }
    for (let i = fait; i < 4096; i++) ENJEU[i] = 2047;
}

/** Combien de signes d'avant chaque parieur regarde pour deviner le suivant. */
const MEMOIRES = [0, 1, 2, 3, 4, 6, 9];
const N = MEMOIRES.length;
const TAILLE = 1 << 18;
const PLUS_LONGUE = 9;

class Parieur {
    /** @param {Parieur} [maitre] un parieur instruit, dont on copie ce qu'il sait */
    constructor(maitre) {
        if (maitre) {
            for (const cle of Object.keys(maitre)) {
                const v = maitre[cle];
                this[cle] = Array.isArray(v) ? v.map(x => (typeof x === 'number' ? x : x.slice()))
                    : (typeof v === 'number' ? v : v.slice());
            }
            return;
        }
        this.chance = MEMOIRES.map(() => new Uint16Array(TAILLE).fill(32768));
        this.vus = MEMOIRES.map(() => new Uint8Array(TAILLE));
        // UN POIDS PAR PARIEUR ET PAR EXPÉRIENCE : celui qui a vu quinze fois
        // cette situation doit compter plus que celui qui la découvre.
        this.poids = new Int32Array(16 * N).fill(12000);
        this.contexte = new Int32Array(N);
        this.place = new Int32Array(N);
        this.enjeu = new Int32Array(N);
        this.avant = [];
        this.debut = 1;          // les bits déjà lus du signe en cours
        this.changerDeSigne();
        this.parier();
    }

    changerDeSigne() {
        const l = this.avant.length;
        for (let k = 0; k < N; k++) {
            let h = Math.imul(k + 1, 0x9E3779B1);
            for (let i = 1; i <= MEMOIRES[k]; i++) {
                h = (Math.imul(h ^ (i <= l ? this.avant[l - i] : 0), 0x2C1B3C6D) + 0x297A2D39) | 0;
            }
            this.contexte[k] = h;
        }
    }

    /** `this.pari` : la chance, sur 4096, que le bit suivant soit un 1. */
    parier() {
        let somme = 0;
        for (let k = 0; k < N; k++) {
            let x = Math.imul(this.contexte[k] ^ Math.imul(this.debut, 0x5F356495), 0x1B873593);
            x = (x ^ (x >>> 15)) & (TAILLE - 1);
            this.place[k] = x;
            const n = this.vus[k][x];
            const e = n ? ENJEU[this.chance[k][x] >> 4] : 0;
            this.enjeu[k] = e;
            somme += Math.imul(e, this.poids[Math.min(n, 15) * N + k]);
        }
        this.pari = Math.max(1, Math.min(4094, enChance(somme >> 16)));
    }

    apprendre(bit) {
        const ecart = ((bit << 12) - this.pari) * 6;
        for (let k = 0; k < N; k++) {
            const x = this.place[k], n = this.vus[k][x];
            this.poids[Math.min(n, 15) * N + k] += (this.enjeu[k] * ecart + 0x2000) >> 14;
            const c = this.chance[k][x];
            this.chance[k][x] = Math.max(32, Math.min(65503,
                c + Math.trunc(((bit ? 65535 : 0) - c) / (Math.min(n, 30) + 1.5))));
            if (n < 255) this.vus[k][x] = n + 1;
        }
        this.debut = (this.debut << 1) | bit;
        if (this.debut > 255) {
            this.avant.push(this.debut & 255);
            if (this.avant.length > PLUS_LONGUE) this.avant.shift();
            this.debut = 1;
            this.changerDeSigne();
        }
        this.parier();
    }
}

/**
 * UN PARIEUR QUI A LU LE VOCABULAIRE. La lecture prend un dixième de seconde
 * sur un PC, davantage sur une tablette : on la fait une fois, puis on copie.
 */
let maitre = null;
async function parieurInstruit() {
    if (!maitre) {
        const { VOCABULAIRE } = await import('../data/vocabulaireDesLiens.js');
        const p = new Parieur();
        for (const o of new TextEncoder().encode(VOCABULAIRE)) {
            for (let i = 7; i >= 0; i--) p.apprendre((o >> i) & 1);
        }
        maitre = p;
    }
    return new Parieur(maitre);
}

/**
 * CHARGER LE VOCABULAIRE PENDANT QU'IL Y A INTERNET. Une tablette ne sait
 * qu'elle en a besoin que le jour où elle n'a plus de réseau pour le demander :
 * une fois demandé, le service worker le garde.
 */
export const mettreEnReserve = () => import('../data/vocabulaireDesLiens.js').catch(() => null);

// --- Le lien : un nombre entre 0 et 1, coupé en deux à chaque bit --------------

const couper = (bas, haut, pari) => {
    const large = haut - bas;
    return bas + Math.floor(large / 4096) * pari + Math.floor(((large % 4096) * pari) / 4096);
};
const memeDebut = (a, b) => ((a ^ b) & 0xff000000) === 0;

/** Le signe qui ferme le texte : `JSON.stringify` ne l'écrit jamais tel quel. */
const FIN = 10;

function ecrire(p, octets) {
    let bas = 0, haut = 0xffffffff;
    const out = [];
    for (const o of [...octets, FIN]) {
        for (let i = 7; i >= 0; i--) {
            const bit = (o >> i) & 1, m = couper(bas, haut, p.pari);
            if (bit) haut = m; else bas = m + 1;
            p.apprendre(bit);
            while (memeDebut(bas, haut)) {
                out.push(haut >>> 24);
                bas = (bas << 8) >>> 0;
                haut = ((haut << 8) | 255) >>> 0;
            }
        }
    }
    // LA FIN LA PLUS COURTE : le lecteur met des zéros derrière, il suffit donc
    // d'un nombre rond qui tombe entre les deux bornes.
    for (let n = 0; n <= 4; n++) {
        const pas = [4294967296, 16777216, 65536, 256, 1][n];
        const v = Math.ceil(bas / pas) * pas;
        if (v <= haut) {
            for (let i = 0; i < n; i++) out.push((v >>> (24 - 8 * i)) & 255);
            break;
        }
    }
    return out;
}

/** Le texte, ou `null` si ces octets n'en sont pas un. */
function lire(p, code) {
    let bas = 0, haut = 0xffffffff, x = 0, j = 0;
    const suivant = () => (j < code.length ? code[j++] : (j++, 0));
    for (let i = 0; i < 4; i++) x = ((x << 8) | suivant()) >>> 0;
    const out = [];
    // UN CODE ABÎMÉ NE FINIT JAMAIS TOUT SEUL : on s'arrête dès que le lecteur
    // a mangé plus de zéros qu'aucun vrai texte n'en demande.
    while (j <= code.length + 8) {
        let o = 0;
        for (let i = 0; i < 8; i++) {
            const m = couper(bas, haut, p.pari), bit = x <= m ? 1 : 0;
            if (bit) haut = m; else bas = m + 1;
            p.apprendre(bit);
            o = (o << 1) | bit;
            while (memeDebut(bas, haut)) {
                bas = (bas << 8) >>> 0;
                haut = ((haut << 8) | 255) >>> 0;
                x = ((x << 8) | suivant()) >>> 0;
            }
        }
        if (o === FIN) return Uint8Array.from(out);
        out.push(o);
    }
    return null;
}

// --- L'emballage ---------------------------------------------------------------

const enBase64 = (octets) => {
    let s = '';
    for (const o of octets) s += String.fromCharCode(o);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const deBase64 = (s) => Uint8Array.from(
    atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

/**
 * DEUX OCTETS DE CONTRÔLE, EN TÊTE. Un parieur lit n'importe quoi et rend
 * toujours quelque chose : sans eux, un lien coupé donnerait un parcours
 * inventé au lieu d'un refus.
 */
const controle = (octets) => {
    let s = '';
    for (const o of octets) s += String.fromCharCode(o);
    const e = empreinte32(s);
    return [(e >>> 8) & 255, e & 255];
};

/**
 * LA MÊME PRESSE, POUR UN TEXTE COURT — le résultat d'un élève (remarque 254).
 * Rien ne change aux nombres du dessus : les liens imprimés s'ouvrent toujours.
 */
export async function serrer(texte) {
    const octets = new TextEncoder().encode(String(texte));
    return enBase64([...controle(octets), ...ecrire(await parieurInstruit(), octets)]);
}

/** Le texte d'origine, ou la chaîne vide s'il est abîmé. */
export async function desserrer(code) {
    let brut;
    try { brut = deBase64(String(code)); } catch (e) { return ''; }
    if (brut.length < 3) return '';
    const octets = lire(await parieurInstruit(), brut.subarray(2));
    if (!octets) return '';
    const [a, b] = controle(octets);
    return a === brut[0] && b === brut[1] ? new TextDecoder().decode(octets) : '';
}

export const estDense = (code) => String(code || '').startsWith(PREFIXE_DENSE);

/**
 * « M2-… » → « M3-… », ou le code d'origine s'il n'y a rien à gagner.
 *
 * ON LE RELIT AVANT DE LE DONNER. Un lien illisible imprimé sur une affiche se
 * découvre devant trente tablettes : au moindre écart, c'est l'ancien qui part.
 */
export async function condenser(code) {
    if (!code.startsWith(PREFIXE_COMPLET)) return code;
    const octets = deBase64(code.slice(PREFIXE_COMPLET.length));
    const dense = PREFIXE_DENSE + enBase64([...controle(octets), ...ecrire(await parieurInstruit(), octets)]);
    if (dense.length >= code.length) return code;
    return (await deplier(dense)) === code ? dense : code;
}

/** « M3-… » → « M2-… », ou la chaîne vide si le lien est abîmé. */
export async function deplier(code) {
    if (!estDense(code)) return code;
    let brut;
    try { brut = deBase64(code.slice(PREFIXE_DENSE.length)); } catch (e) { return ''; }
    if (brut.length < 3) return '';
    const octets = lire(await parieurInstruit(), brut.subarray(2));
    if (!octets) return '';
    const [a, b] = controle(octets);
    return a === brut[0] && b === brut[1] ? PREFIXE_COMPLET + enBase64(octets) : '';
}

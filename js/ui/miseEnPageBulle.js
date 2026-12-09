// LA MISE EN PAGE D'UNE BULLE D'AIDE — remarque 140.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY : « de manière générale, au niveau des aides. Ca fait des gros blocs
// illisibles. Il faudrait revoir le texte et la pagination. »
//
// CE QUI FAISAIT LE BLOC, MESURÉ sur sa capture : quatorze lignes CENTRÉES, en
// GRAS, sans un retour à la ligne — la bulle posait le texte d'un seul
// `textContent`, et les « \n\n » que le code écrivait pour séparer les idées
// disparaissaient dans un `white-space: normal`. Le texte avait des
// paragraphes ; l'écran ne les montrait pas.
//
// CE QUE FAIT CE MODULE : il lit les paragraphes que le texte porte déjà.
//   · un texte COURT (le nom d'une icône) reste comme avant, centré ;
//   · un texte LONG se lit de gauche à droite, et son premier paragraphe
//     devient une TÊTE en gras — ce qu'on lit si on ne lit qu'une ligne ;
//   · une ligne qui commence par « · », « • » ou « - » devient une PUCE.
// Il ne fabrique aucun HTML : des nœuds et des `textContent`. Un texte de bulle
// vient parfois d'un nom d'élève ou d'exercice ; il ne doit jamais devenir du
// balisage.

/** Au-delà, une bulle n'est plus un nom : elle se lit en paragraphes. */
export const BULLE_COURTE = 70;

const PUCE = /^\s*[·•-]\s+/;

/**
 * LES ESPACES INSÉCABLES DU FRANÇAIS, posés ici une fois pour toutes. Mesuré
 * sur la bulle de la séance en cours : « La classe → « » finissait une ligne et
 * « dispenser toute la classe » commençait la suivante. Avant « : ; ! ? » » et
 * après « «, l'espace ne se coupe pas.
 */
export function typographie(t) {
    return String(t)
        .replace(/« /g, '«\u00a0')
        .replace(/ ([»:;!?])/g, '\u00a0$1');
}

/**
 * LE DÉCOUPAGE, SANS DOCUMENT — pour la bulle et pour les épreuves.
 *
 * @param {string} texte
 * @returns {{ longue: boolean, tete: string, blocs: Array<{ puces?: string[], texte?: string }> }}
 */
export function decouperBulle(texte) {
    const t = typographie(String(texte ?? '').replace(/\r/g, '').trim());
    const longue = t.length > BULLE_COURTE || /\n/.test(t);
    if (!longue) return { longue: false, tete: t, blocs: [] };
    // Les paragraphes : séparés par une ligne vide. Dans un paragraphe, une
    // ligne à puce ouvre une liste ; les autres lignes se recollent.
    const paragraphes = t.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
    const blocs = [];
    for (const p of paragraphes) {
        const lignes = p.split('\n').map(l => l.trim()).filter(Boolean);
        let texteCourant = [];
        let puces = null;
        const fermerTexte = () => { if (texteCourant.length) { blocs.push({ texte: texteCourant.join(' ') }); texteCourant = []; } };
        const fermerPuces = () => { if (puces && puces.length) blocs.push({ puces }); puces = null; };
        for (const l of lignes) {
            if (PUCE.test(l)) { fermerTexte(); (puces ||= []).push(l.replace(PUCE, '')); }
            else if (puces && puces.length) { puces[puces.length - 1] += ` ${l}`; }
            else texteCourant.push(l);
        }
        fermerTexte();
        fermerPuces();
    }
    // LA TÊTE : le premier paragraphe s'il est un texte. Un texte d'un seul
    // tenant n'a pas de tête qu'on puisse deviner sans la couper au mauvais
    // endroit : il reste un paragraphe, aligné à gauche.
    let tete = '';
    if (blocs.length > 1 && blocs[0].texte) tete = blocs.shift().texte;
    return { longue: true, tete, blocs };
}

/**
 * POSE LE TEXTE DANS LA BULLE (vidée d'abord) et lui donne sa classe.
 * @param {HTMLElement} bulle
 * @param {string} texte
 * @param {string} [classeLongue] la classe que porte une bulle longue
 */
export function mettreEnPageBulle(bulle, texte, classeLongue = 'bulle--longue') {
    const { longue, tete, blocs } = decouperBulle(texte);
    bulle.textContent = '';
    // `add` et `remove` plutôt que `toggle`, et le document de la page à
    // défaut de celui de la bulle : l'épreuve de la bulle (tests/infobulle)
    // la fait vivre dans un faux document qui n'a que l'essentiel — et un nom
    // d'icône n'a besoin ni de l'un ni de l'autre.
    if (longue) bulle.classList.add(classeLongue);
    else if (bulle.classList.remove) bulle.classList.remove(classeLongue);
    if (!longue) { bulle.textContent = tete; return; }
    const doc = bulle.ownerDocument || document;
    if (tete) {
        const t = doc.createElement('strong');
        t.className = 'bulle-tete';
        t.textContent = tete;
        bulle.appendChild(t);
    }
    for (const b of blocs) {
        if (b.puces) {
            const ul = doc.createElement('ul');
            ul.className = 'bulle-puces';
            for (const p of b.puces) {
                const li = doc.createElement('li');
                li.textContent = p;
                ul.appendChild(li);
            }
            bulle.appendChild(ul);
        } else {
            const p = doc.createElement('p');
            p.className = 'bulle-para';
            p.textContent = b.texte;
            bulle.appendChild(p);
        }
    }
}

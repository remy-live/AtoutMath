// LA BARRE D'ÉCRITURE D'UN MESSAGE — gras, fraction, carré, racine, π
// (remarque 235).
//
// Rémy : « pour le message on peut l'éditer plus en détail ». Les figures
// viendront plus tard (« restons juste sur le message pour le moment ») ; ici,
// ce qui s'écrit au clavier d'un professeur de maths et ne se trouve pas sur
// son clavier.
//
// LA BARRE N'INVENTE AUCUN FORMAT : elle écrit dans le champ ce que le rendu
// sait déjà lire. `*gras*` pour le gras, « 3/4 » pour une fraction — que
// `messageEnHtml` met en colonnes —, et les caractères ², √, π tels quels.
// Le professeur qui préfère taper au clavier obtient donc exactement la même
// chose, et rien ne dépend de la barre.
//
// ET L'APERÇU DIT CE QUE L'ÉLÈVE LIRA, sous le champ, dès qu'il y a quelque
// chose de mis en forme : une fraction tapée à plat se voit en colonnes avant
// d'être donnée.

import { messageEnHtml } from '../core/messageEtape.js';

const BOUTONS = [
    ['gras', '<b>G</b>', 'Gras : le mot choisi, ou un mot à écrire entre étoiles'],
    ['frac', '<span class="bec-frac"><span>a</span><span>b</span></span>', 'Fraction : écrivez 3/4, elle s\'affiche en colonnes'],
    ['carre', 'x²', 'Au carré'],
    ['cube', 'x³', 'Au cube'],
    ['racine', '√', 'Racine carrée'],
    ['pi', 'π', 'Pi']
];

/** La rangée de boutons, à poser au-dessus du champ. */
export function barreHtml() {
    return `<div class="bec-barre" role="toolbar" aria-label="Mise en forme du message">${BOUTONS.map(([cle, rendu, aide]) =>
        `<button type="button" class="bec-btn" data-ecrire="${cle}" title="${aide}" aria-label="${aide}">${rendu}</button>`).join('')}</div>`;
}

/**
 * Ce que fait un bouton, sur le texte et la sélection. Pur : il se lit dans une
 * épreuve sans navigateur.
 * @returns {{texte:string, debut:number, fin:number}}  le texte et la sélection après
 */
export function appliquer(cle, texte, debut, fin) {
    const avant = texte.slice(0, debut), choisi = texte.slice(debut, fin), apres = texte.slice(fin);
    const poser = (insere, selDebut, selFin) => ({
        texte: avant + insere + apres,
        debut: debut + selDebut, fin: debut + selFin
    });
    switch (cle) {
        // LE GRAS ENTOURE CE QU'ON A CHOISI ; sans choix, il pose « *mot* » et
        // sélectionne « mot », qu'on remplace en tapant.
        case 'gras': return choisi ? poser(`*${choisi}*`, 1, choisi.length + 1) : poser('*mot*', 1, 4);
        // LA FRACTION : « 3 » choisi devient « 3/ », curseur après la barre ;
        // sans choix, « a/b » dont on remplace « a ».
        case 'frac': return choisi ? poser(`${choisi}/`, choisi.length + 1, choisi.length + 1) : poser('a/b', 0, 1);
        case 'carre': return poser(`${choisi}²`, choisi.length + 1, choisi.length + 1);
        case 'cube': return poser(`${choisi}³`, choisi.length + 1, choisi.length + 1);
        case 'racine': return poser(`√${choisi}`, choisi.length + 1, choisi.length + 1);
        case 'pi': return poser(`${choisi}π`, choisi.length + 1, choisi.length + 1);
        default: return { texte, debut, fin };
    }
}

/** Y a-t-il quelque chose à mettre en forme ? Sinon, pas d'aperçu : il redirait le champ. */
export function meriteUnApercu(texte) {
    return /\*[^\s*][^*]*?\*|\S\/\S|[²³√π]/.test(String(texte || ''));
}

/**
 * Branche la barre `barre` sur le champ `champ`, et l'aperçu `apercu` (facultatif).
 * Chaque bouton écrit dans le champ PUIS émet `input` : celui qui enregistre le
 * champ le fait donc pour la barre aussi, sans rien savoir d'elle.
 */
export function brancherLaBarre(barre, champ, apercu = null) {
    if (!barre || !champ) return;
    const montrer = () => {
        if (!apercu) return;
        const t = champ.value;
        apercu.hidden = !meriteUnApercu(t);
        if (!apercu.hidden) apercu.innerHTML = `<span class="bec-apercu-eti">L'élève lira</span>${messageEnHtml(t)}`;
    };
    // LE BOUTON NE PREND PAS LE FOCUS : sans cela, la sélection du champ
    // disparaît au moment même où l'on veut la mettre en gras.
    barre.addEventListener('mousedown', (e) => { if (e.target.closest('[data-ecrire]')) e.preventDefault(); });
    barre.addEventListener('click', (e) => {
        const b = e.target.closest('[data-ecrire]');
        if (!b) return;
        e.stopPropagation();
        const r = appliquer(b.dataset.ecrire, champ.value, champ.selectionStart ?? champ.value.length, champ.selectionEnd ?? champ.value.length);
        const max = Number(champ.getAttribute('maxlength')) || Infinity;
        if (r.texte.length > max) return;
        champ.value = r.texte;
        champ.focus();
        champ.setSelectionRange(r.debut, r.fin);
        champ.dispatchEvent(new Event('input', { bubbles: true }));
    });
    champ.addEventListener('input', montrer);
    montrer();
}

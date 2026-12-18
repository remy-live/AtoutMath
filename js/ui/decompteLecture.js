// LE TEMPS DE LIRE — un bouton qui ne s'allume qu'après (remarque 235).
//
// RÉMY, 18 décembre : « en fait ça apparaît mais l'élève ne le lit pas, il
// faudrait que ça apparaisse et qu'on ait un décompte ». Le mot du professeur
// s'ouvrait par-dessus l'exercice suivant, et « J'ai compris » se touchait
// aussitôt : la main va au bouton avant que l'œil ait lu la première ligne.
//
// LE BOUTON RESTE GRIS LE TEMPS DE LIRE, un anneau se remplit, puis il
// s'allume avec son vrai libellé. Le temps suit la longueur du texte — la
// règle de la maquette retenue : 2 s, plus 1 s par tranche de 4 mots, au
// moins 4 s, au plus 15 s. Quinze secondes, c'est la borne : au-delà, un
// élève qui lit vite attend devant un bouton gris et apprend à ne plus lire.
//
// Rien ici ne connaît le meneur ni la séance : le même décompte sert au mot du
// parcours et à la fenêtre d'accueil.

const MIN_S = 4;
const MAX_S = 15;

/**
 * Combien de secondes pour lire `texte`.
 * @param {string} texte
 * @param {number} [bonus]  secondes de plus (une liste à regarder, par exemple)
 */
export function dureeDeLecture(texte, bonus = 0) {
    const mots = String(texte || '').replace(/[*_#>\[\]()]/g, ' ').split(/\s+/).filter(Boolean).length;
    const brut = 2 + Math.ceil(mots / 4) + (Number(bonus) || 0);
    return Math.max(MIN_S, Math.min(MAX_S, brut));
}

/**
 * Grise `bouton` pendant `secondes`, avec l'anneau et « Lis bien… encore N s »,
 * puis lui rend son libellé. Rend une fonction qui arrête tout (fenêtre fermée
 * avant la fin).
 *
 * LE BOUTON EST VRAIMENT DÉSACTIVÉ (`disabled`), pas seulement gris : Entrée au
 * clavier, un double-clic d'impatience ou un lecteur d'écran ne doivent pas
 * passer non plus. Et il annonce pourquoi, dans son texte même.
 *
 * @param {HTMLButtonElement} bouton
 * @param {number} secondes
 * @param {{ apres?: () => void }} [o]  appelée quand le bouton s'allume
 */
export function armerLeDecompte(bouton, secondes, o = {}) {
    if (!bouton) return () => {};
    const libelle = bouton.innerHTML;
    const total = Math.max(1, Math.round(secondes));
    let reste = total;
    bouton.disabled = true;
    bouton.classList.add('dlc-attend');
    bouton.setAttribute('data-decompte', String(reste));
    const dessiner = () => {
        const fait = Math.round(100 * (total - reste) / total);
        bouton.innerHTML = `<span class="dlc-anneau" style="--dlc-fait:${fait}%" aria-hidden="true"><i>${reste}</i></span>`
            + `<span class="dlc-dit">Lis bien… encore ${reste}\u00a0s</span>`;
        bouton.setAttribute('data-decompte', String(reste));
    };
    dessiner();
    const minuteur = setInterval(() => {
        reste -= 1;
        if (reste > 0) { dessiner(); return; }
        arreter();
        bouton.disabled = false;
        bouton.classList.remove('dlc-attend');
        bouton.removeAttribute('data-decompte');
        bouton.innerHTML = libelle;
        try { bouton.focus(); } catch (e) { /* sans focus, le clic suffit */ }
        if (typeof o.apres === 'function') o.apres();
    }, 1000);
    function arreter() { clearInterval(minuteur); }
    return arreter;
}

// LE CALCUL QUE L'ÉLÈVE PROPOSE, LU SANS JAMAIS L'EXÉCUTER.
//
// Un calcul arrive d'une autre tablette, par le réseau : le donner à `eval`
// reviendrait à exécuter chez toute l'équipe ce qu'un élève a tapé. On le lit
// donc signe par signe — nombres, quatre opérations, parenthèses, rien d'autre.
// Tout ce qui n'est pas ça rend NaN, et le bouton « Proposer » reste éteint.

/** La valeur d'un calcul écrit comme au cahier : « 2×(4+3)×2,5 » → 35. */
export function valeur(texte) {
    const x = String(texte ?? '').replace(/\s/g, '').replace(/,/g, '.').replace(/-/g, '−');
    let i = 0;
    const facteur = () => {
        if (x[i] === '(') {
            i++;
            const r = somme();
            if (x[i] !== ')') return NaN;
            i++;
            return r;
        }
        const m = /^\d+(\.\d+)?/.exec(x.slice(i));
        if (!m) return NaN;
        i += m[0].length;
        return Number(m[0]);
    };
    const produit = () => {
        let r = facteur();
        while (x[i] === '×' || x[i] === '÷') {
            const op = x[i++];
            const b = facteur();
            r = op === '×' ? r * b : r / b;
        }
        return r;
    };
    function somme() {
        let r = produit();
        while (x[i] === '+' || x[i] === '−') {
            const op = x[i++];
            const b = produit();
            r = op === '+' ? r + b : r - b;
        }
        return r;
    }
    const r = somme();
    return i < x.length || !Number.isFinite(r) ? NaN : r;
}

/** Un nombre à la française, deux décimales au plus : 2,58 et non 2.5833. */
export function fr(n) {
    return String(Math.round(n * 100) / 100).replace('.', ',').replace('-', '−');
}

/** Un prix s'écrit avec ses deux décimales dès qu'il n'est pas entier : 24,30. */
export function euros(n) {
    return Number.isInteger(Math.round(n * 100) / 100) ? fr(n) : n.toFixed(2).replace('.', ',');
}

/** Une valeur et son unité. Un prix garde ses centimes : « 57,60 € », pas « 57,6 € ». */
export const avecUnite = (v, u) => `${u === '€' ? euros(v) : fr(v)} ${u}`;

/** Le calcul, avec de l'air autour des signes : c'est ainsi qu'on l'écrit. */
export function aere(calcul) {
    return String(calcul).replace(/([+−×÷])/g, ' $1 ');
}

/**
 * LE HASARD, MAIS LE MÊME POUR TOUTE L'ÉQUIPE.
 *
 * Trois tablettes tirent chacune l'énoncé de leur côté : elles doivent tomber
 * sur les MÊMES nombres. Le serveur leur donne donc une graine, et ce petit
 * générateur (mulberry32) en fait la même suite partout.
 */
export function hasard(graine) {
    let a = graine >>> 0;
    return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export const unDe = (r, liste) => liste[Math.floor(r() * liste.length)];

export function melanger(r, liste) {
    const l = [...liste];
    for (let i = l.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
}

// LE PLATEAU DES NOMBRES, EN ENTRAÎNEMENT — la règle et les mots, sans écran.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY : « pour le jeu de plateau où le 7 et 8 doivent se retrouver sur le 56,
// il faut un mode entrainement où l'élève s'entraine tout seul et ou on
// explique, étape par étape car ils n'ont pas compris ».
//
// CE QU'ILS N'ONT PAS COMPRIS, C'EST LE RENVERSEMENT. D'habitude on leur donne
// 7 et 8 et ils rendent 56. Ici on leur donne 56 et leur 7, et c'est le 8 qu'ils
// doivent trouver : « 7 × ? = 56 ». Le jeu de classe le demande sans le dire,
// à trente, en trois minutes — un élève qui n'a pas vu le renversement court au
// hasard. L'entraînement le DIT, une étape à la fois, puis le fait refaire seul.
//
// CE FICHIER NE DESSINE RIEN. Il tire les manches et rédige les explications ;
// l'écran (`ui/plateauEntrainement.js`) les montre. Tout se mesure dans
// `npm test`, comme la règle du jeu de classe (`core/plateau.js`), dont on
// reprend l'arbitre plutôt que d'en écrire un second.

import { NOMBRES, prendLaCible } from './plateau.js';

const SIGNE = { '×': '×', '+': '+' };

/** Le nombre qu'il faut AVEC `n` pour faire `cible` — ou null s'il n'existe pas entre 2 et 9. */
export function partenaire(n, cible, operation = '×') {
    for (const b of NOMBRES) {
        if (prendLaCible(cible, [n, b], operation)) return b;
    }
    return null;
}

/**
 * LA TABLE DE `n` JUSQU'À LA CIBLE (et un cran au-delà) — c'est la phrase que
 * l'élève doit apprendre à se dire : « 7, 14, 21… 56 : c'est 7 × 8 ». En
 * addition, ce sont les sommes n + 2 … n + 9.
 */
export function tableJusqua(n, cible, operation = '×') {
    const out = [];
    if (operation === '+') {
        for (const b of NOMBRES) out.push({ facteur: b, valeur: n + b });
        return out;
    }
    for (let k = 1; k <= 10; k++) {
        out.push({ facteur: k, valeur: n * k });
        if (n * k > cible) break;
    }
    return out;
}

/** « 7 × ? = 56 », ou « 7 + ? = 15 ». */
export function questionInverse(n, cible, operation = '×') {
    return `${n} ${SIGNE[operation] || '×'} ? = ${cible}`;
}

/**
 * L'EXPLICATION, ÉTAPE PAR ÉTAPE. Rend { possible, manque, etapes }, où chaque
 * étape est une phrase courte : l'écran les montre l'une après l'autre.
 *
 * Quand la case NE SE PREND PAS avec ce nombre, on dit POURQUOI en encadrant la
 * cible entre deux résultats de la table (« 42, 49 : 45 n'y est pas ») — c'est
 * la preuve que l'élève peut refaire de tête, et non un verdict à croire.
 */
export function expliquer(n, cible, operation = '×') {
    const op = operation === '+' ? '+' : '×';
    const manque = partenaire(n, cible, op);
    const etapes = [`Tu portes ${n}. Pour le ${cible}, il faut ${questionInverse(n, cible, op)}.`];
    if (op === '+') {
        const d = cible - n;
        etapes.push(`On enlève : ${cible} − ${n} = ${String(d).replace('-', '−')}.`);
        if (manque) etapes.push(`Il te faut un ${manque} : ${n} + ${manque} = ${cible}.`);
        else etapes.push(`Un rond porte un nombre de 2 à 9 : ${String(d).replace('-', '−')} n'existe pas. Ton ${n} ne peut pas prendre le ${cible}.`);
        return { possible: manque !== null, manque, etapes };
    }
    const table = tableJusqua(n, cible, op);
    etapes.push(`Récite la table de ${n} : ${table.map(t => t.valeur).join(', ')}.`);
    if (manque) {
        etapes.push(`${cible} = ${n} × ${manque} : il te faut un ${manque}.`);
    } else {
        const avant = table.filter(t => t.valeur < cible).at(-1);
        const apres = table.find(t => t.valeur > cible);
        if (cible % n === 0) {
            etapes.push(`${cible} = ${n} × ${cible / n}, mais un rond porte un nombre de 2 à 9. Ton ${n} ne peut pas prendre le ${cible}.`);
        } else if (avant && apres) {
            etapes.push(`${n} × ${avant.facteur} = ${avant.valeur} et ${n} × ${apres.facteur} = ${apres.valeur} : ${cible} n'est pas dans la table de ${n}. Ton ${n} ne peut pas le prendre.`);
        } else {
            etapes.push(`${cible} n'est pas dans la table de ${n}. Ton ${n} ne peut pas le prendre.`);
        }
    }
    return { possible: manque !== null, manque, etapes };
}

/**
 * UNE MANCHE D'ENTRAÎNEMENT : mon nombre, trois cases, trois ronds.
 *
 * UNE SEULE CASE SE PREND, et avec UN SEUL des ronds : l'élève doit donc faire
 * le raisonnement complet (quelle case ? avec qui ?) et ne peut pas réussir en
 * touchant la première venue. Les deux autres cases sont des pièges honnêtes :
 * des produits de la table qu'aucun rond présent ne complète avec mon nombre.
 *
 * @param rng  un tireur `makeRng` (int, pick)
 * @param quoi { tables, mini } — ce que le professeur a coché
 */
export function tirerUneManche(rng, operation = '×', quoi = {}) {
    const op = operation === '+' ? '+' : '×';
    const tables = Array.isArray(quoi.tables) && quoi.tables.length ? quoi.tables : NOMBRES;
    const mini = op === '×' ? Number(quoi.mini) || 0 : 0;
    const faire = (a, b) => (op === '+' ? a + b : a * b);
    for (let essai = 0; essai < 200; essai++) {
        const moi = rng.pick(tables);
        const bons = NOMBRES.filter(b => faire(moi, b) >= mini);
        if (!bons.length) continue;
        const b = rng.pick(bons);
        const bonne = faire(moi, b);
        // Les deux autres ronds : des nombres différents du bon.
        const autres = NOMBRES.filter(x => x !== b);
        const r1 = rng.pick(autres);
        const r2 = rng.pick(autres.filter(x => x !== r1));
        const robots = [b, r1, r2];
        // Les pièges : des résultats de la table (deux nombres de 2 à 9, l'un
        // pris dans les tables cochées) qu'AUCUN rond présent ne complète.
        const pieges = [];
        for (let k = 0; k < 60 && pieges.length < 2; k++) {
            const a = rng.pick(tables);
            const c = rng.pick(NOMBRES);
            const v = faire(a, c);
            if (v < mini || v === bonne || pieges.includes(v)) continue;
            if (robots.some(r => prendLaCible(v, [moi, r], op))) continue;
            pieges.push(v);
        }
        if (pieges.length < 2) continue;
        // L'ordre des cases et des ronds est mélangé : la bonne n'est pas toujours la première.
        const cibles = melanger(rng, [bonne, ...pieges]);
        return { moi, cibles, robots: melanger(rng, robots), bonne, partenaire: b, operation: op };
    }
    // Repli qui ne peut pas échouer : 7, 56 avec un 8.
    return { moi: 7, cibles: [56, 45, 30], robots: [8, 5, 4], bonne: 56, partenaire: 8, operation: '×' };
}

function melanger(rng, liste) {
    const t = liste.slice();
    for (let i = t.length - 1; i > 0; i--) {
        const j = rng.int(0, i);
        [t[i], t[j]] = [t[j], t[i]];
    }
    return t;
}

/** Le bilan de fin : des mots, pas un pourcentage. */
export function bilan(prises, aCote) {
    if (!aCote) return `${prises} cases prises sans te tromper. Tu as compris le jeu.`;
    return `${prises} cases prises, ${aCote} essai${aCote > 1 ? 's' : ''} à côté. `
        + (aCote <= 2 ? 'C\'est presque sans faute.' : 'Recommence : chaque essai à côté t\'a montré la table.');
}

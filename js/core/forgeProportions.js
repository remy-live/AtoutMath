// LA FORGE DES PROPORTIONS — les règles, sans écran.
//
// ───────────────────────────────────────────────────────────────────────────
//
// Maquette validée par Rémy (tools/tmp/maquette-4-forge.png) : un parchemin
// « Recette pour 4 boucliers : 6 lingots, 10 clous », une commande « Forge
// 6 boucliers », et un tableau de proportionnalité à compléter case par case,
// avec des flèches « ÷ 2 », « × 3 » au-dessus des colonnes — « Même opération
// sur toute la colonne ».
//
// CE FICHIER DIT QUELS NOMBRES, ET SI UNE RÉPONSE EST JUSTE. Il ne connaît ni
// le DOM ni la séance : c'est ce qui permet de l'éprouver sur des centaines de
// tirages sans navigateur (tests/forgeProportions.test.mjs). L'écran est dans
// js/games/forgeProportionsMoteur.js.
//
// TOUT SE CALCULE EN DIXIÈMES ENTIERS. Une valeur 1,5 vit ici comme 15 ; une
// valeur 9 comme 90. Aucun flottant n'est jamais multiplié ni affiché : un
// « 2,9999 » sous les yeux d'un élève de sixième lui apprend que la machine
// se trompe, ou pire, que 3 × 1,5 ne tombe pas juste. Chaque opération qui
// ne tombe pas sur un dixième entier est REFUSÉE au tirage (voir `multiplier`
// et `diviser`), et l'épreuve le vérifie sur chaque case de chaque tirage.

/** Les niveaux, tels que le réglage de la séance les nomme. */
export const NIVEAUX_FORGE = {
    multiple: 'Par un multiple',
    unite: 'Par l\'unité',
    intermediaire: 'Par une colonne intermédiaire',
    coefficient: 'Avec le coefficient'
};

/** Le vrai × et le vrai ÷ : ce sont eux qu'on écrit au cahier. */
export const FOIS = '×';
export const DIVISE = '÷';

/** Les trois lignes du tableau, dans l'ordre de la maquette. */
export const LIGNES = ['boucliers', 'lingots', 'clous'];

// ── LES DIXIÈMES ────────────────────────────────────────────────────────────

/** `a × b`, en dixièmes ; null si le produit n'est pas un dixième entier. */
export function multiplier(a, b) {
    const p = a * b;
    return p % 10 === 0 ? p / 10 : null;
}

/** `a ÷ b`, en dixièmes ; null si le quotient n'est pas un dixième entier. */
export function diviser(a, b) {
    if (!b) return null;
    const p = a * 10;
    return p % b === 0 ? p / b : null;
}

/**
 * L'ÉCRITURE FRANÇAISE d'un nombre de dixièmes : 15 → « 1,5 », 90 → « 9 »,
 * 5 → « 0,5 ». La virgule, jamais le point — c'est celle du cahier.
 */
export function ecrireDecimal(dixiemes) {
    const signe = dixiemes < 0 ? '-' : '';
    const n = Math.abs(dixiemes);
    const entier = Math.floor(n / 10);
    const reste = n % 10;
    return signe + (reste ? `${entier},${reste}` : String(entier));
}

/**
 * CE QUE L'ÉLÈVE A TAPÉ, LU EXACTEMENT : « 1,5 » → { num: 15, puissance: 1 },
 * c'est-à-dire 15 ÷ 10¹. On accepte le point (un clavier d'ordinateur en a
 * un), on refuse tout le reste. On ne convertit pas en flottant : « 1,50 »
 * vaut 1,5 et « 1,55 » ne vaut aucun dixième, et cela se compare en entiers.
 */
export function lireNombre(texte) {
    const s = String(texte ?? '').trim().replace(/\s/g, '').replace('.', ',');
    if (!/^\d+(,\d+)?$/.test(s)) return null;
    const [ent, dec = ''] = s.split(',');
    if (dec.length > 6) return null;
    return { num: Number(ent + dec), puissance: dec.length };
}

/** Le texte tapé vaut-il exactement ces dixièmes ? */
export function vautDixiemes(texte, dixiemes) {
    const n = lireNombre(texte);
    if (!n) return false;
    // num ÷ 10^p = dixiemes ÷ 10  ⇔  num × 10 = dixiemes × 10^p
    return n.num * 10 === dixiemes * 10 ** n.puissance;
}

/** Le texte tapé, en dixièmes — ou null s'il n'en est pas un nombre entier. */
export function enDixiemes(texte) {
    const n = lireNombre(texte);
    if (!n) return null;
    const v = (n.num * 10) / 10 ** n.puissance;
    return Number.isInteger(v) ? v : null;
}

/**
 * UNE FLÈCHE TAPÉE : « ÷2 », « × 1,5 », « x3 », « /4 ». Le signe d'abord,
 * puis le nombre — c'est l'ordre dans lequel on l'écrit au-dessus du tableau.
 */
export function lireOperation(texte) {
    const s = String(texte ?? '').trim().replace(/\s/g, '');
    const m = s.match(/^([×x*÷/:])(.+)$/i);
    if (!m) return null;
    const op = /[×x*]/i.test(m[1]) ? FOIS : DIVISE;
    const facteur = enDixiemes(m[2]);
    if (facteur === null || facteur === 0) return null;
    return { op, facteur };
}

/** Appliquer une opération à une valeur, en dixièmes ; null si pas exact. */
export function appliquer(valeur, op, facteur) {
    return op === FOIS ? multiplier(valeur, facteur) : diviser(valeur, facteur);
}

/** Une opération écrite comme au tableau : « ÷ 2 », « × 1,5 ». */
export function ecrireOperation(op, facteur) {
    return `${op} ${ecrireDecimal(facteur)}`;
}

/**
 * L'OPÉRATION QUI FAIT PASSER DE `a` À `b` — celle qu'on écrirait sur la
 * flèche. On préfère un entier : « ÷ 2 » plutôt que « × 0,5 », « × 3 »
 * plutôt que « ÷ 0,3… » ; à défaut, le multiplicateur décimal (4 → 6 :
 * « × 1,5 »). Null si aucun dixième ne convient.
 */
export function operationEntre(a, b) {
    if (b % a === 0) return { op: FOIS, facteur: (b / a) * 10 };
    if (a % b === 0) return { op: DIVISE, facteur: (a / b) * 10 };
    const f = diviser(b, a);
    return f === null ? null : { op: FOIS, facteur: f };
}

// ── LE TIRAGE ───────────────────────────────────────────────────────────────

const pgcd = (a, b) => (b ? pgcd(b, a % b) : a);
const entre = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));
const parmi = (rng, t) => t[Math.floor(rng() * t.length)];

/** Deux nombres différents entre min et max. */
function deuxDifferents(rng, min, max) {
    const a = entre(rng, min, max);
    let b = entre(rng, min, max - 1);
    if (b >= a) b++;
    return [a, b];
}

/**
 * LE CHEMIN DES BOUCLIERS selon le niveau, en nombres entiers de boucliers,
 * avec la recette et la commande. Chaque niveau garantit ce qui fait SON
 * geste — et interdit qu'un autre, plus court, fasse le travail à sa place :
 *
 *   · multiple : la commande vaut 2 à 5 fois la recette ;
 *   · unité : la commande n'est PAS un multiple de la recette, on passe par 1 ;
 *   · intermédiaire : ni multiple ni diviseur, mais un diviseur COMMUN plus
 *     grand que 1 (4 → 2 → 6, la maquette) ;
 *   · coefficient : la commande n'est pas un multiple, et le coefficient de
 *     chaque ligne est un décimal à un chiffre après la virgule (× 1,5).
 */
function tirerChemin(rng, niveau) {
    if (niveau === 'multiple') {
        const B = entre(rng, 2, 6);
        const k = entre(rng, 2, 5);
        return { B, N: k * B, chemin: [B, k * B] };
    }
    if (niveau === 'unite') {
        const B = entre(rng, 2, 6);
        let N;
        // PREMIERS ENTRE EUX : 6 → 2 se ferait d'un seul « ÷ 3 », et le
        // passage par 1 ne serait plus qu'un détour.
        do { N = entre(rng, 2, 12); } while (pgcd(B, N) !== 1);
        return { B, N, chemin: [B, 1, N] };
    }
    if (niveau === 'intermediaire') {
        const couples = [];
        for (const B of [4, 6, 8, 9, 10, 12, 15]) {
            for (let N = 2; N <= 24; N++) {
                const g = pgcd(B, N);
                // Des flèches de calcul mental : on divise par 5 au plus, on
                // multiplie par 6 au plus (12 → 2 → 22, c'est « × 11 »).
                if (g > 1 && g < B && g !== N && N % B !== 0 && B / g <= 5 && N / g <= 6) couples.push([B, N, g]);
            }
        }
        const [B, N, g] = parmi(rng, couples);
        return { B, N, chemin: [B, g, N] };
    }
    return null;
}

/**
 * UNE COMMANDE : la recette, la commande, et tout le tableau attendu.
 *
 * `colonnes[j]` porte les valeurs attendues de la colonne j (en dixièmes),
 * `pas[j]` l'opération qui mène de la colonne j à la colonne j + 1 — la même
 * pour les trois lignes, c'est toute la leçon. `coefficients` n'existe qu'au
 * niveau « avec le coefficient » : ce qui fait passer, dans une colonne, de
 * la ligne des boucliers à celle des lingots ou des clous.
 */
export function tirerCommande(rng, niveau = 'intermediaire') {
    if (!NIVEAUX_FORGE[niveau]) niveau = 'intermediaire';
    if (niveau === 'coefficient') return tirerCoefficient(rng);
    const { B, N, chemin } = tirerChemin(rng, niveau);
    // LES QUANTITÉS DE LA RECETTE : des multiples de ce par quoi l'on divise
    // en chemin, pour que chaque colonne intermédiaire reste ENTIÈRE. Au
    // niveau « unité », on divise par B tout entier : la recette porte donc
    // B lingots par lingot-par-bouclier — 4 boucliers, 12 lingots.
    const diviseur = chemin.reduce((d, x, i) => (i && chemin[i - 1] % x === 0 && x < chemin[i - 1]
        ? Math.max(d, chemin[0] / x) : d), 1);
    const plafond = niveau === 'multiple' ? 12 : 9;
    const [p, q] = deuxDifferents(rng, niveau === 'multiple' ? 2 : 1, plafond);
    const recette = { boucliers: B, lingots: diviseur * p, clous: diviseur * q };
    return construire(niveau, recette, chemin, null);
}

/** « Avec le coefficient » : deux colonnes, et un coefficient par ligne. */
function tirerCoefficient(rng) {
    const dixiemes = [];
    // DE 1,2 À 4,5 : « 0,4 clou par bouclier » se calcule, mais se lit mal —
    // un bouclier qui demande moins d'un clou n'a pas l'air d'une recette.
    for (let t = 12; t <= 45; t++) if (t % 10) dixiemes.push(t);
    // LE COUPLE (recette, commande) D'ABORD, puis les coefficients qui lui
    // vont. Tirés dans l'autre ordre, 10 → 15 sortait quatre fois sur dix :
    // B = 10 accepte tous les coefficients, et le hasard s'y entassait
    // (MESURÉ sur 2 000 tirages : 883 fois « 10 → 15 »).
    const couples = [];
    for (const B of [2, 4, 5, 6, 8, 10]) {
        for (let N = 2; N <= 16; N++) {
            if (N === B || N % B === 0 || B % N === 0) continue;
            // LA COMMANDE TOMBE SUR DES ENTIERS : on ne forge pas un demi-clou.
            // Le décimal vit dans le coefficient, et seulement là.
            const ok = dixiemes.filter((t) => (B * t) % 10 === 0 && (N * t) % 10 === 0);
            if (ok.length >= 2) couples.push([B, N, ok]);
        }
    }
    if (couples.length) {
        const [B, N, ok] = parmi(rng, couples);
        const tL = parmi(rng, ok);
        let tC = parmi(rng, ok);
        if (tC === tL) tC = ok[(ok.indexOf(tL) + 1) % ok.length];
        const recette = { boucliers: B, lingots: (B * tL) / 10, clous: (B * tC) / 10 };
        return construire('coefficient', recette, [B, N], { lingots: tL, clous: tC });
    }
    // Repli, que l'épreuve ne voit jamais atteint : la recette de la maquette.
    return construire('coefficient', { boucliers: 4, lingots: 6, clous: 10 }, [4, 6], { lingots: 15, clous: 25 });
}

function construire(niveau, recette, chemin, coefficients) {
    const B = recette.boucliers;
    const colonnes = chemin.map((b) => {
        const col = { boucliers: b * 10 };
        for (const l of ['lingots', 'clous']) {
            // valeur = recette × b ÷ B, en dixièmes, exacte ou rien.
            col[l] = diviser(recette[l] * b * 10, B * 10);
        }
        return col;
    });
    const pas = [];
    for (let j = 0; j + 1 < chemin.length; j++) pas.push(operationEntre(chemin[j], chemin[j + 1]));
    return {
        niveau,
        recette,
        commande: chemin[chemin.length - 1],
        chemin,
        colonnes,
        // AU NIVEAU COEFFICIENT, PAS DE FLÈCHE ENTRE LES COLONNES : 4 → 7
        // n'a pas de multiplicateur décimal simple, et l'outil du niveau est le
        // coefficient de la LIGNE. Les flèches resteraient vides ou mentiraient.
        pas: coefficients ? [] : pas,
        coefficients,
        competence: niveau === 'unite' ? 'num.probleme.proportion' : 'num.proportion.tableau'
    };
}

// ── CE QUE L'ÉLÈVE DOIT REMPLIR ─────────────────────────────────────────────

/**
 * LES CASES À REMPLIR, dans l'ordre où on les propose : colonne par colonne,
 * de gauche à droite. Au niveau coefficient, les coefficients d'abord — la
 * commande se calcule AVEC eux.
 */
export function casesARemplir(c) {
    const out = [];
    if (c.coefficients) for (const l of ['lingots', 'clous']) out.push({ coef: true, ligne: l });
    for (let j = 1; j < c.colonnes.length; j++) {
        for (const l of ['lingots', 'clous']) out.push({ col: j, ligne: l });
    }
    return out;
}

/** La valeur attendue d'une case, en dixièmes. */
export function attendu(c, cas) {
    return cas.coef ? c.coefficients[cas.ligne] : c.colonnes[cas.col][cas.ligne];
}

/** « 1 lingot », « 3 lingots », « 1,5 lingot » (moins de deux : singulier). */
export function quantite(dixiemes, nom) {
    const sing = { boucliers: 'bouclier', lingots: 'lingot', clous: 'clou' }[nom] || nom;
    return `${ecrireDecimal(dixiemes)} ${dixiemes < 20 ? sing : nom}`;
}

/**
 * LA VÉRIFICATION D'UNE CASE. Rend { juste, vide, explication }.
 *
 * L'explication d'une case fausse refait le calcul sous les yeux de
 * l'élève — « 6 ÷ 2 = 3, pas 4 » —, avec la MÊME opération que sur la ligne
 * des boucliers : c'est la phrase de la maquette, « Même opération sur toute
 * la colonne ». Elle reconnaît aussi l'erreur la plus fréquente du chapitre :
 * AJOUTER l'écart des boucliers (4 → 6, donc 6 lingots → 8). Ça tombe juste
 * assez souvent pour que l'élève ne s'en méfie pas.
 */
export function verifierCase(c, cas, texte) {
    const att = attendu(c, cas);
    if (String(texte ?? '').trim() === '') return { juste: false, vide: true, explication: '' };
    const donne = enDixiemes(texte);
    if (lireNombre(texte) === null) {
        return { juste: false, explication: `« ${texte} » n'est pas un nombre.` };
    }
    if (vautDixiemes(texte, att)) return { juste: true, explication: '' };
    const ecritDonne = donne === null ? String(texte).replace('.', ',') : ecrireDecimal(donne);

    if (cas.coef) {
        const r = c.recette;
        return {
            juste: false,
            explication: `${ecrireDecimal(r[cas.ligne] * 10)} ${DIVISE} ${ecrireDecimal(r.boucliers * 10)} = `
                + `${ecrireDecimal(att)}, pas ${ecritDonne} : le coefficient, c'est ce que demande UN bouclier.`
        };
    }
    if (c.coefficients) {
        const n = c.colonnes[cas.col].boucliers;
        const k = c.coefficients[cas.ligne];
        return {
            juste: false,
            explication: `${ecrireDecimal(n)} ${FOIS} ${ecrireDecimal(k)} = ${ecrireDecimal(att)}, pas ${ecritDonne} : `
                + `chaque bouclier demande ${quantite(k, cas.ligne)}.`
        };
    }
    const j = cas.col;
    const { op, facteur } = c.pas[j - 1];
    const avant = c.colonnes[j - 1];
    let explication = `${ecrireDecimal(avant[cas.ligne])} ${op} ${ecrireDecimal(facteur)} = ${ecrireDecimal(att)}, `
        + `pas ${ecritDonne} : même opération que pour les boucliers `
        + `(${ecrireDecimal(avant.boucliers)} ${op} ${ecrireDecimal(facteur)} = ${ecrireDecimal(c.colonnes[j].boucliers)}).`;
    const ecart = c.colonnes[j].boucliers - avant.boucliers;
    if (donne !== null && ecart && donne === avant[cas.ligne] + ecart) {
        explication += ' On n\'ajoute pas l\'écart des boucliers : on multiplie ou on divise.';
    }
    return { juste: false, explication };
}

/**
 * LA VÉRIFICATION D'UNE FLÈCHE. Toute opération qui fait passer du nombre
 * de boucliers de gauche à celui de droite est juste : « ÷ 2 » et « × 0,5 »
 * disent la même chose, et l'élève qui écrit la seconde n'a pas faux.
 */
export function verifierFleche(c, j, texte) {
    const a = c.colonnes[j].boucliers;
    const b = c.colonnes[j + 1].boucliers;
    const lu = lireOperation(texte);
    const bon = c.pas[j];
    const conseil = `de ${ecrireDecimal(a)} à ${ecrireDecimal(b)} boucliers, on fait ${ecrireOperation(bon.op, bon.facteur)}.`;
    if (!lu) {
        return { juste: false, explication: `Une flèche s'écrit avec ${FOIS} ou ${DIVISE} puis un nombre : ${conseil}` };
    }
    const r = appliquer(a, lu.op, lu.facteur);
    if (r === b) return { juste: true, op: lu.op, facteur: lu.facteur, explication: '' };
    const calcul = `${ecrireDecimal(a)} ${ecrireOperation(lu.op, lu.facteur)}`;
    return {
        juste: false,
        explication: r === null
            ? `${calcul} ne tombe pas juste : ${conseil}`
            : `${calcul} = ${ecrireDecimal(r)}, pas ${ecrireDecimal(b)} : ${conseil}`
    };
}

/** Le texte du parchemin et celui de la commande. */
export function textes(c) {
    const r = c.recette;
    return {
        recetteTitre: `Recette pour ${r.boucliers} boucliers :`,
        recette: `${quantite(r.lingots * 10, 'lingots')}, ${quantite(r.clous * 10, 'clous')}`,
        commande: `Forge ${c.commande} boucliers`
    };
}

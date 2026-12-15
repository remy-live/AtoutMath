// LES DONNÉES DE SECONDE : évolutions, statistiques, probabilités.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, 15 décembre : « commence par les trous du collège puis tous les trous
// du lycée ». Le programme de Seconde (« Statistiques et probabilités »,
// « Proportions et pourcentages ») : coefficient multiplicateur, évolutions
// successives et réciproques, proportion de proportion ; moyenne pondérée,
// médiane, quartiles, écart interquartile, effet d'une transformation sur la
// moyenne ; probabilité d'un événement, du contraire, de A ∪ B, tableau
// croisé, et l'échantillonnage (l'intervalle p ± 1/√n).
//
// TROIS EXERCICES, UN MODULE : ils partagent les écritures (virgule, signe
// moins, pourcentages) et la façon de fabriquer des leurres.
//
// ── LES LEURRES SONT LES FAUTES DU CHAPITRE ─────────────────────────────────
//
//   · +20 % puis −20 %, « ça revient au même » : non, × 1,2 × 0,8 = × 0,96 ;
//   · la réciproque de +25 % n'est pas −25 % mais −20 % ;
//   · la moyenne pondérée calculée comme la moyenne des valeurs ;
//   · la médiane prise au milieu de la liste NON triée ;
//   · p(A ∪ B) = p(A) + p(B), en oubliant de retirer l'intersection.
//
// Module sans DOM : il se teste sous Node.

import { makeItem, finalizeChoices } from '../items.js';
import {
    paramMarches, marchesCochees, marcheAuRang, conseilProgression, totalDe
} from '../progression.js';
import { afficherEnColonnes } from '../maths/fractionColonne.js';

export const MARCHES_EVOLUTIONS = [
    { id: 'coef', nom: '1. Le coefficient multiplicateur' },
    { id: 'appliquer', nom: '2. Appliquer une évolution' },
    { id: 'taux', nom: '3. Calculer un taux d\'évolution' },
    { id: 'successives', nom: '4. Évolutions successives' },
    { id: 'reciproque', nom: '5. L\'évolution réciproque' },
    { id: 'proportion', nom: '6. Proportion d\'une proportion' }
];
export const MARCHES_STATS = [
    { id: 'ponderee', nom: '1. La moyenne pondérée' },
    { id: 'mediane', nom: '2. La médiane' },
    { id: 'quartiles', nom: '3. Les quartiles' },
    { id: 'interquartile', nom: '4. L\'écart interquartile' },
    { id: 'transformation', nom: '5. Moyenne et transformation' }
];
export const MARCHES_PROBAS = [
    { id: 'simple', nom: '1. Probabilité d\'un événement' },
    { id: 'contraire', nom: '2. L\'événement contraire' },
    { id: 'union', nom: '3. A ou B' },
    { id: 'tableau', nom: '4. Le tableau croisé' },
    { id: 'fluctuation', nom: '5. Échantillonnage' }
];

/* ── ÉCRIRE ─────────────────────────────────────────────────────────────── */

/** « 1,2 », « −4 », « 12 500 » : virgule, vrai signe moins, espace des milliers. */
export function fr(x) {
    const r = Math.round(Number(x) * 10000) / 10000;
    const [e, d] = String(Math.abs(r)).split('.');
    return (r < 0 ? '−' : '') + e.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (d ? `,${d}` : '');
}
const pc = (t) => `${t > 0 ? '+' : t < 0 ? '−' : ''}${fr(Math.abs(t))} %`;
const pgcd = (a, b) => (b ? pgcd(b, a % b) : Math.abs(a));
export function frac(p, q) {
    const g = pgcd(p, q) || 1; p /= g; q /= g;
    return q === 1 ? fr(p) : `${p}/${q}`;
}
// UN LEURRE NUL OU NÉGATIF NE TROMPE PERSONNE (« 0 € » pour un prix) : il
// est écarté avec les doublons.
const unique = (juste, brut) => {
    const vus = new Set([String(juste)]);
    return brut.filter(l => {
        const k = String(l.value);
        if (vus.has(k) || k === '0' || /^−\d/.test(k) && !k.includes('%')) return false;
        vus.add(k); return true;
    });
};

/* ── LES ÉVOLUTIONS ─────────────────────────────────────────────────────── */

export function tirerEvolution(rng, marche) {
    const choisir = (l) => l[rng.int(0, l.length - 1)];
    const t = choisir([5, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75]) * (rng.int(0, 2) === 0 ? -1 : 1);
    if (marche === 'successives') {
        const t1 = choisir([10, 20, 25, 30, 50]), t2 = choisir([10, 20, 25, 30, 50]) * (rng.int(0, 1) ? -1 : 1);
        return { marche, t1, t2 };
    }
    if (marche === 'reciproque') return { marche, t: choisir([25, 100, -20, -50, 60, -60, 150]) };
    if (marche === 'proportion') return { marche, a: choisir([20, 30, 40, 50, 60, 75]), b: choisir([10, 20, 30, 40, 50]) };
    if (marche === 'taux') {
        const vi = choisir([20, 40, 50, 80, 120, 200, 250, 400]);
        return { marche, vi, vf: vi * (1 + t / 100), t };
    }
    return { marche, t, vi: choisir([20, 40, 60, 80, 120, 200, 360, 500]) };
}

export function reponseEvolution(t) {
    if (t.marche === 'coef') return fr(1 + t.t / 100);
    if (t.marche === 'appliquer') return fr(t.vi * (1 + t.t / 100));
    if (t.marche === 'taux') return pc(t.t);
    if (t.marche === 'successives') return pc(Math.round(((1 + t.t1 / 100) * (1 + t.t2 / 100) - 1) * 10000) / 100);
    if (t.marche === 'reciproque') return pc(Math.round((1 / (1 + t.t / 100) - 1) * 10000) / 100);
    return `${fr(t.a * t.b / 100)} %`;
}

export function enonceEvolution(t) {
    const sens = (x) => (x > 0 ? `une hausse de ${x} %` : `une baisse de ${-x} %`);
    if (t.marche === 'coef') return `Quel est le coefficient multiplicateur associé à ${sens(t.t)} ?`;
    if (t.marche === 'appliquer') return `Un prix de ${fr(t.vi)} € subit ${sens(t.t)}. Quel est le nouveau prix, en € ?`;
    if (t.marche === 'taux') return `Un prix passe de ${fr(t.vi)} € à ${fr(t.vf)} €. Quel est le taux d'évolution ?`;
    if (t.marche === 'successives') return `Un prix subit ${sens(t.t1)}, puis ${sens(t.t2)}. Quel est le taux d'évolution global ?`;
    if (t.marche === 'reciproque') return `Un prix subit ${sens(t.t)}. Quelle évolution le ramène à sa valeur de départ ?`;
    // SOUS LES 160 SIGNES du plafond des énoncés (`tests/enoncesCourts.test.mjs`).
    return `${t.a} % des élèves d'un lycée sont en Seconde, et ${t.b} % d'entre eux sont demi-pensionnaires. Quel pourcentage des élèves du lycée cela fait-il ?`;
}

export function expliquerEvolution(t) {
    const cm = (x) => fr(1 + x / 100);
    if (t.marche === 'coef') return `${t.t > 0 ? 'Augmenter' : 'Diminuer'} de ${Math.abs(t.t)} %, c'est multiplier par 1 ${t.t > 0 ? '+' : '−'} ${fr(Math.abs(t.t) / 100)} = ${cm(t.t)}.`;
    if (t.marche === 'appliquer') return `Le coefficient multiplicateur vaut ${cm(t.t)} : ${fr(t.vi)} × ${cm(t.t)} = ${reponseEvolution(t)} €.`;
    if (t.marche === 'taux') return `Taux = (valeur finale − valeur initiale) ÷ valeur initiale = (${fr(t.vf)} − ${fr(t.vi)}) ÷ ${fr(t.vi)} = ${fr(t.t / 100)}, soit ${reponseEvolution(t)}.`;
    if (t.marche === 'successives') {
        const g = (1 + t.t1 / 100) * (1 + t.t2 / 100);
        return `Les coefficients se MULTIPLIENT : ${cm(t.t1)} × ${cm(t.t2)} = ${fr(g)}. Le taux global est ${reponseEvolution(t)}, et non la somme des deux taux.`;
    }
    if (t.marche === 'reciproque') return `Pour revenir au départ, on divise par ${cm(t.t)} : on multiplie par 1 ÷ ${cm(t.t)} = ${fr(1 / (1 + t.t / 100))}. C'est ${reponseEvolution(t)}, pas l'opposé du taux.`;
    return `On prend ${t.b} % de ${t.a} % : ${fr(t.a / 100)} × ${fr(t.b / 100)} = ${fr(t.a * t.b / 10000)}, soit ${reponseEvolution(t)}.`;
}

export function leurresEvolution(t) {
    const j = reponseEvolution(t);
    let brut;
    if (t.marche === 'coef') brut = [{ value: fr(t.t / 100), why: 'C\'est le taux écrit en décimal. Le coefficient vaut 1 + taux.' }, { value: fr(1 - t.t / 100), why: 'Le sens est inversé : une hausse donne un coefficient plus grand que 1.' }, { value: fr(t.t), why: 'C\'est le pourcentage lui-même.' }];
    else if (t.marche === 'appliquer') brut = [{ value: fr(t.vi + t.t), why: 'On n\'ajoute pas le pourcentage comme un nombre d\'euros.' }, { value: fr(t.vi * (1 - t.t / 100)), why: 'Le sens est inversé.' }, { value: fr(t.vi * Math.abs(t.t) / 100), why: 'C\'est seulement la variation, pas le nouveau prix.' }];
    else if (t.marche === 'taux') brut = [{ value: pc(-t.t), why: 'Le signe est faux : le prix monte-t-il ou descend-il ?' }, { value: pc(Math.round((t.vf - t.vi) / t.vf * 10000) / 100), why: 'On divise par la valeur INITIALE, pas la finale.' }, { value: pc(t.vf - t.vi), why: 'C\'est la variation en euros, pas en pourcentage.' }];
    else if (t.marche === 'successives') brut = [{ value: pc(t.t1 + t.t2), why: 'Les taux ne s\'additionnent pas : les coefficients se multiplient.' }, { value: pc(Math.round((t.t1 * t.t2) / 100 * 100) / 100), why: 'On multiplie les COEFFICIENTS, pas les taux.' }, { value: pc(-(t.t1 + t.t2)), why: 'Le signe est faux.' }];
    else if (t.marche === 'reciproque') brut = [{ value: pc(-t.t), why: 'La réciproque n\'est pas l\'opposé du taux : on DIVISE par le coefficient.' }, { value: pc(t.t), why: 'C\'est l\'évolution de départ.' }, { value: pc(Math.round(-t.t / 2)), why: 'Il faut diviser par le coefficient multiplicateur.' }];
    else brut = [{ value: `${t.a + t.b} %`, why: 'Les pourcentages ne s\'additionnent pas : on prend une proportion d\'une proportion.' }, { value: `${t.b} %`, why: 'C\'est la proportion parmi les élèves de Seconde seulement.' }, { value: `${Math.abs(t.a - t.b)} %`, why: 'On multiplie les deux proportions.' }];
    return unique(j, brut);
}

/* ── LES STATISTIQUES ───────────────────────────────────────────────────── */

const trier = (l) => [...l].sort((a, b) => a - b);
export function mediane(l) {
    const s = trier(l), n = s.length;
    return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}
/** Le quartile au sens du programme : la plus petite valeur dont le rang atteint n × q. */
export function quartile(l, q) {
    const s = trier(l);
    return s[Math.ceil(s.length * q) - 1];
}

export function tirerStat(rng, marche) {
    if (marche === 'ponderee') {
        // Valeurs et effectifs choisis pour que la moyenne tombe juste.
        for (let essai = 0; essai < 200; essai++) {
            const valeurs = [rng.int(6, 9), rng.int(10, 13), rng.int(14, 18)];
            const eff = [rng.int(1, 8), rng.int(1, 8), rng.int(1, 8)];
            const n = eff.reduce((a, b) => a + b, 0);
            const s = valeurs.reduce((a, v, i) => a + v * eff[i], 0);
            if (s % n === 0 && s / n !== (valeurs[0] + valeurs[1] + valeurs[2]) / 3) return { marche, valeurs, eff };
        }
        return { marche, valeurs: [8, 12, 16], eff: [2, 5, 1] };
    }
    if (marche === 'transformation') {
        return { marche, moy: rng.int(8, 14), op: ['ajout', 'mult'][rng.int(0, 1)], k: rng.int(2, 5) };
    }
    const n = marche === 'mediane' ? rng.int(7, 10) : rng.int(8, 12);
    const l = Array.from({ length: n }, () => rng.int(2, 20));
    return { marche, l };
}

export function reponseStat(t) {
    if (t.marche === 'ponderee') {
        const n = t.eff.reduce((a, b) => a + b, 0);
        return fr(t.valeurs.reduce((a, v, i) => a + v * t.eff[i], 0) / n);
    }
    if (t.marche === 'mediane') return fr(mediane(t.l));
    if (t.marche === 'quartiles') return `Q1 = ${quartile(t.l, 0.25)} et Q3 = ${quartile(t.l, 0.75)}`;
    if (t.marche === 'interquartile') return fr(quartile(t.l, 0.75) - quartile(t.l, 0.25));
    return fr(t.op === 'ajout' ? t.moy + t.k : t.moy * t.k);
}

export function enonceStat(t) {
    // ESPACES INSÉCABLES dans « 10 (7 élèves) » : vu au téléphone, « 10 (7 » finissait
    // une ligne et « élèves) » commençait la suivante.
    if (t.marche === 'ponderee') return `Notes : ${t.valeurs.map((v, i) => `${v} (${t.eff[i]} élève${t.eff[i] > 1 ? 's' : ''})`).join(', ')}. Quelle est la moyenne de la classe ?`;
    const liste = t.l ? t.l.join(' ; ') : '';
    if (t.marche === 'mediane') return `Quelle est la médiane de la série : ${liste} ?`;
    if (t.marche === 'quartiles') return `Quels sont les quartiles de la série : ${liste} ?`;
    if (t.marche === 'interquartile') return `Quel est l'écart interquartile de la série : ${liste} ?`;
    return t.op === 'ajout'
        ? `La moyenne d'une série vaut ${t.moy}. On ajoute ${t.k} à chaque valeur. Quelle est la nouvelle moyenne ?`
        : `La moyenne d'une série vaut ${t.moy}. On multiplie chaque valeur par ${t.k}. Quelle est la nouvelle moyenne ?`;
}

export function expliquerStat(t) {
    if (t.marche === 'ponderee') {
        const n = t.eff.reduce((a, b) => a + b, 0);
        const s = t.valeurs.reduce((a, v, i) => a + v * t.eff[i], 0);
        return `Chaque note compte autant de fois qu'il y a d'élèves : (${t.valeurs.map((v, i) => `${v} × ${t.eff[i]}`).join(' + ')}) ÷ ${n} = ${s} ÷ ${n} = ${reponseStat(t)}.`;
    }
    const s = t.l ? trier(t.l) : [];
    if (t.marche === 'mediane') {
        const n = s.length;
        return `On RANGE d'abord : ${s.join(' ; ')}. ${n} valeurs : ${n % 2 ? `la médiane est la ${(n + 1) / 2}e` : `la médiane est la moyenne des ${n / 2}e et ${n / 2 + 1}e`}, soit ${reponseStat(t)}.`;
    }
    if (t.marche === 'quartiles' || t.marche === 'interquartile') {
        const n = s.length;
        const r1 = Math.ceil(n / 4), r3 = Math.ceil(3 * n / 4);
        const base = `Rangée : ${s.join(' ; ')}. n = ${n} : Q1 est la ${r1}e valeur (${n} ÷ 4 arrondi au-dessus), Q3 la ${r3}e (3 × ${n} ÷ 4 arrondi au-dessus). Q1 = ${quartile(t.l, 0.25)}, Q3 = ${quartile(t.l, 0.75)}.`;
        return t.marche === 'quartiles' ? base : `${base} Écart interquartile : Q3 − Q1 = ${reponseStat(t)}.`;
    }
    return t.op === 'ajout'
        ? `Ajouter ${t.k} à chaque valeur ajoute ${t.k} à la moyenne : ${t.moy} + ${t.k} = ${reponseStat(t)}.`
        : `Multiplier chaque valeur par ${t.k} multiplie la moyenne par ${t.k} : ${t.moy} × ${t.k} = ${reponseStat(t)}.`;
}

export function leurresStat(t) {
    const j = reponseStat(t);
    let brut;
    if (t.marche === 'ponderee') brut = [{ value: fr(Math.round((t.valeurs[0] + t.valeurs[1] + t.valeurs[2]) / 3 * 100) / 100), why: 'C\'est la moyenne des notes sans tenir compte du nombre d\'élèves.' }, { value: fr(t.valeurs[1]), why: 'C\'est la note du milieu, pas la moyenne.' }, { value: fr(Math.round(t.valeurs.reduce((a, v, i) => a + v * t.eff[i], 0) / 3 * 100) / 100), why: 'On divise par l\'effectif TOTAL, pas par le nombre de notes différentes.' }];
    else if (t.marche === 'mediane') {
        const n = t.l.length;
        brut = [{ value: fr(n % 2 ? t.l[(n - 1) / 2] : (t.l[n / 2 - 1] + t.l[n / 2]) / 2), why: 'Il faut RANGER la série avant de prendre le milieu.' }, { value: fr(Math.round(t.l.reduce((a, b) => a + b, 0) / n * 100) / 100), why: 'C\'est la moyenne, pas la médiane.' }, { value: fr(trier(t.l)[Math.floor(n / 2)]), why: 'Avec un nombre pair de valeurs, la médiane est la moyenne des deux du milieu.' }];
    } else if (t.marche === 'quartiles') {
        const s = trier(t.l);
        brut = [{ value: `Q1 = ${quartile(t.l, 0.75)} et Q3 = ${quartile(t.l, 0.25)}`, why: 'Q1 est le plus petit des deux.' }, { value: `Q1 = ${s[0]} et Q3 = ${s[s.length - 1]}`, why: 'Ce sont le minimum et le maximum.' }, { value: `Q1 = ${t.l[Math.ceil(t.l.length / 4) - 1]} et Q3 = ${t.l[Math.ceil(3 * t.l.length / 4) - 1]}`, why: 'Il faut RANGER la série avant de compter les rangs.' }];
    } else if (t.marche === 'interquartile') {
        const s = trier(t.l);
        brut = [{ value: fr(s[s.length - 1] - s[0]), why: 'C\'est l\'étendue (max − min), pas l\'écart interquartile.' }, { value: fr(quartile(t.l, 0.75) + quartile(t.l, 0.25)), why: 'C\'est Q3 − Q1, une différence.' }, { value: fr(mediane(t.l)), why: 'C\'est la médiane.' }];
    } else brut = t.op === 'ajout'
        ? [{ value: fr(t.moy), why: 'La moyenne bouge aussi : toutes les valeurs ont augmenté.' }, { value: fr(t.moy * t.k), why: 'On a AJOUTÉ, pas multiplié.' }]
        : [{ value: fr(t.moy + t.k), why: 'On a MULTIPLIÉ, pas ajouté.' }, { value: fr(t.moy), why: 'La moyenne est multipliée elle aussi.' }];
    return unique(j, brut);
}

/* ── LES PROBABILITÉS ───────────────────────────────────────────────────── */

const EXPERIENCES = [
    { nom: 'On lance un dé équilibré à six faces.', n: 6, evts: [
        { e: 'obtenir un nombre pair', k: 3 }, { e: 'obtenir un multiple de 3', k: 2 },
        { e: 'obtenir un nombre premier', k: 3 }, { e: 'obtenir au moins 5', k: 2 }, { e: 'obtenir 6', k: 1 }] },
    { nom: 'On tire une carte au hasard dans un jeu de 32 cartes.', n: 32, evts: [
        { e: 'tirer un cœur', k: 8 }, { e: 'tirer un as', k: 4 }, { e: 'tirer une figure (valet, dame, roi)', k: 12 },
        { e: 'tirer une carte rouge', k: 16 }] },
    { nom: 'Une urne contient 5 boules rouges, 3 vertes et 2 bleues. On en tire une.', n: 10, evts: [
        { e: 'tirer une boule rouge', k: 5 }, { e: 'tirer une boule verte', k: 3 }, { e: 'tirer une boule qui n\'est pas bleue', k: 8 }] }
];

export function tirerProba(rng, marche) {
    const choisir = (l) => l[rng.int(0, l.length - 1)];
    if (marche === 'union') {
        // p(A), p(B), p(A ∩ B) en centièmes, cohérents.
        const pAB = choisir([0.1, 0.15, 0.2]), pA = pAB + choisir([0.2, 0.3, 0.4]), pB = pAB + choisir([0.1, 0.2, 0.3]);
        return { marche, pA: r2(pA), pB: r2(pB), pAB };
    }
    if (marche === 'tableau') {
        const a = rng.int(5, 20), b = rng.int(5, 20), c = rng.int(5, 20), d = rng.int(5, 20);
        return { marche, a, b, c, d, demande: choisir(['inter', 'A', 'B']) };
    }
    if (marche === 'fluctuation') {
        const n = choisir([100, 400, 625, 2500]), p = choisir([0.2, 0.3, 0.4, 0.5]);
        const marge = 1 / Math.sqrt(n);
        const dedans = rng.int(0, 1) === 0;
        const f = r2(dedans ? p + (rng.int(0, 1) ? 1 : -1) * marge * 0.5 : p + (rng.int(0, 1) ? 1 : -1) * marge * 1.6);
        return { marche, n, p, f, dedans: Math.abs(f - p) <= marge };
    }
    const x = choisir(EXPERIENCES), ev = choisir(x.evts);
    return { marche, x, ev };
}
const r2 = (v) => Math.round(v * 100) / 100;

export function reponseProba(t) {
    if (t.marche === 'simple') return frac(t.ev.k, t.x.n);
    if (t.marche === 'contraire') return frac(t.x.n - t.ev.k, t.x.n);
    if (t.marche === 'union') return fr(r2(t.pA + t.pB - t.pAB));
    if (t.marche === 'tableau') {
        const tot = t.a + t.b + t.c + t.d;
        return frac(t.demande === 'inter' ? t.a : t.demande === 'A' ? t.a + t.b : t.a + t.c, tot);
    }
    return t.dedans ? 'Oui, elle y est' : 'Non, elle n\'y est pas';
}

export function enonceProba(t) {
    if (t.marche === 'simple') return `${t.x.nom} Quelle est la probabilité de ${t.ev.e} ?`;
    if (t.marche === 'contraire') return `${t.x.nom} Quelle est la probabilité de ne pas ${t.ev.e} ?`;
    if (t.marche === 'union') return `p(A) = ${fr(t.pA)}, p(B) = ${fr(t.pB)} et p(A ∩ B) = ${fr(t.pAB)}. Combien vaut p(A ∪ B) ?`;
    if (t.marche === 'tableau') {
        const q = { inter: 'une fille demi-pensionnaire', A: 'une fille', B: 'un demi-pensionnaire' }[t.demande];
        return `Filles : ${t.a} demi-pensionnaires, ${t.b} externes. Garçons : ${t.c} demi-pensionnaires, ${t.d} externes. Probabilité de tirer au hasard ${q} ?`;
    }
    // LE PROGRAMME DE 2019 PARLE D'ÉCHANTILLONNAGE, PLUS DE « SEUIL DE 95 % » :
    // on regarde si la fréquence observée tombe dans [p − 1/√n ; p + 1/√n],
    // l'intervalle où se trouvent environ 95 % des échantillons de taille n.
    return `Une pièce donne pile avec la probabilité ${fr(t.p)}. Sur ${fr(t.n)} lancers, la fréquence de pile est ${fr(t.f)}. Est-elle dans [p − 1/√n ; p + 1/√n] ?`;
}

export function expliquerProba(t) {
    if (t.marche === 'simple') return `Les issues sont équiprobables : ${t.ev.k} issue${t.ev.k > 1 ? 's' : ''} favorable${t.ev.k > 1 ? 's' : ''} sur ${t.x.n}, soit ${t.ev.k}/${t.x.n}${frac(t.ev.k, t.x.n) === `${t.ev.k}/${t.x.n}` ? '' : ` = ${reponseProba(t)}`}.`;
    if (t.marche === 'contraire') return `p(contraire) = 1 − p(événement) = 1 − ${frac(t.ev.k, t.x.n)} = ${reponseProba(t)}.`;
    if (t.marche === 'union') return `p(A ∪ B) = p(A) + p(B) − p(A ∩ B) = ${fr(t.pA)} + ${fr(t.pB)} − ${fr(t.pAB)} = ${reponseProba(t)}. On retire l'intersection, comptée deux fois.`;
    if (t.marche === 'tableau') {
        const tot = t.a + t.b + t.c + t.d;
        const k = t.demande === 'inter' ? t.a : t.demande === 'A' ? t.a + t.b : t.a + t.c;
        return `Effectif total : ${t.a} + ${t.b} + ${t.c} + ${t.d} = ${tot}. Cas favorables : ${k}. Probabilité : ${k}/${tot}${frac(k, tot) === `${k}/${tot}` ? '' : ` = ${reponseProba(t)}`}.`;
    }
    const m = 1 / Math.sqrt(t.n);
    return `1/√${t.n} = ${fr(r2(m))}, donc l'intervalle est [${fr(r2(t.p - m))} ; ${fr(r2(t.p + m))}]. La fréquence ${fr(t.f)} ${t.dedans ? 'y est' : 'n\'y est pas'}. Environ 95 % des échantillons de taille ${fr(t.n)} y tombent.`;
}

export function leurresProba(t) {
    const j = reponseProba(t);
    let brut;
    if (t.marche === 'simple') brut = [{ value: frac(t.x.n - t.ev.k, t.x.n), why: 'C\'est la probabilité du contraire.' }, { value: `1/${t.ev.k === 1 ? 2 : t.ev.k}`, why: 'Compte les cas favorables, puis divise par le nombre TOTAL d\'issues.' }, { value: `${t.ev.k}/${t.x.n + 1}`, why: 'Le nombre total d\'issues est faux.' }];
    else if (t.marche === 'contraire') brut = [{ value: frac(t.ev.k, t.x.n), why: 'C\'est la probabilité de l\'événement, pas de son contraire.' }, { value: frac(t.x.n - t.ev.k - 1, t.x.n), why: 'Recompte les issues où l\'événement n\'a PAS lieu.' }, { value: `1/${t.x.n}`, why: 'p(contraire) = 1 − p(événement).' }];
    else if (t.marche === 'union') brut = [{ value: fr(r2(t.pA + t.pB)), why: 'Il faut retirer p(A ∩ B) : l\'intersection est comptée deux fois.' }, { value: fr(t.pAB), why: 'C\'est p(A ∩ B), « A ET B ».' }, { value: fr(r2(t.pA * t.pB)), why: 'On ne multiplie pas : c\'est une addition, moins l\'intersection.' }];
    else if (t.marche === 'tableau') {
        const tot = t.a + t.b + t.c + t.d;
        brut = [{ value: frac(t.a, t.a + t.b), why: 'On divise par l\'effectif TOTAL de la classe, pas par une ligne.' }, { value: frac(t.a + t.b + t.c, tot), why: 'C\'est « OU », pas « ET ».' }, { value: frac(t.d, tot), why: 'Ce sont les garçons externes.' }, { value: frac(t.a + t.c, tot), why: 'Ce sont tous les demi-pensionnaires.' }, { value: frac(t.a + t.b, tot), why: 'Ce sont toutes les filles.' }, { value: frac(t.a, tot), why: 'Ce sont les filles demi-pensionnaires seulement.' }];
    } else brut = [{ value: t.dedans ? 'Non, elle n\'y est pas' : 'Oui, elle y est', why: expliquerProba(t) }];
    return unique(j, brut);
}

/* ── LES TROIS GÉNÉRATEURS ──────────────────────────────────────────────── */

function generateur(id, label, skill, marches, tirer, reponse, enonce, expliquer, leurres, indices) {
    return {
        id, label, skills: [skill], answerKinds: ['choice'], fractions: true,
        conseil: (p) => conseilProgression(marchesCochees(p, marches).length),
        params: [paramMarches({ marches, mot: 'étape' })],
        generate(params, ctx) {
            const rng = ctx.rng;
            const mid = marcheAuRang(ctx.index ?? 0, marchesCochees(params, marches), totalDe(ctx, params), params);
            const t = tirer(rng, mid);
            const e = enonce(t), juste = reponse(t);
            const fau = leurres(t);
            const choix = fau.length >= 3
                ? finalizeChoices(rng, [{ value: juste, label: juste, correct: true },
                    ...fau.slice(0, 3).map(l => ({ value: l.value, label: l.value, correct: false, why: l.why }))])
                : [{ value: juste, label: juste, correct: true }, ...fau.map(l => ({ value: l.value, label: l.value, correct: false, why: l.why }))]
                    .sort((a, b) => String(a.label).localeCompare(String(b.label)));
            return makeItem({
                seed: rng.seed, generatorId: id, skillId: skill, answerKind: 'choice',
                prompt: { text: e, html: `<div class="game-question">${afficherEnColonnes(e)}</div>` },
                answer: juste, choices: choix, reponsePapier: juste,
                hints: indices[t.marche] || [], explanation: expliquer(t),
                difficulty: 2 + marches.findIndex(x => x.id === mid) / 2,
                meta: { marche: mid, titre: (marches.find(x => x.id === mid) || {}).nom }
            });
        }
    };
}

export const evolutionsGenerator = generateur('num.evolutions', 'Évolutions et pourcentages', 'num.evolutions',
    MARCHES_EVOLUTIONS, tirerEvolution, reponseEvolution, enonceEvolution, expliquerEvolution, leurresEvolution, {
        coef: ['Une hausse de t % multiplie par 1 + t/100, une baisse par 1 − t/100.'],
        appliquer: ['Calcule le coefficient multiplicateur, puis multiplie.'],
        taux: ['Taux = (valeur finale − valeur initiale) ÷ valeur initiale.'],
        successives: ['Les coefficients multiplicateurs se multiplient.'],
        reciproque: ['Pour revenir au départ, on divise par le coefficient.'],
        proportion: ['Une proportion d\'une proportion : on multiplie les deux.']
    });
export const statistiquesSecondeGenerator = generateur('don.stats-seconde', 'Statistiques de Seconde', 'don.stats.seconde',
    MARCHES_STATS, tirerStat, reponseStat, enonceStat, expliquerStat, leurresStat, {
        ponderee: ['Chaque valeur compte autant de fois que son effectif.', 'On divise par l\'effectif total.'],
        mediane: ['Range la série d\'abord.', 'La médiane partage la série en deux moitiés de même effectif.'],
        quartiles: ['Range la série.', 'Q1 : la valeur de rang n ÷ 4 arrondi au-dessus ; Q3 : rang 3n ÷ 4 arrondi au-dessus.'],
        interquartile: ['Écart interquartile = Q3 − Q1.'],
        transformation: ['Ce qu\'on fait à chaque valeur, on le fait à la moyenne.']
    });
export const probasSecondeGenerator = generateur('don.probas-seconde', 'Probabilités et échantillonnage', 'don.probas.seconde',
    MARCHES_PROBAS, tirerProba, reponseProba, enonceProba, expliquerProba, leurresProba, {
        simple: ['Compte les issues favorables, puis le nombre total d\'issues.'],
        contraire: ['p(contraire) = 1 − p(événement).'],
        union: ['p(A ∪ B) = p(A) + p(B) − p(A ∩ B).'],
        tableau: ['Calcule d\'abord l\'effectif total.', '« ET » : une seule case ; une ligne ou une colonne entière pour un seul critère.'],
        fluctuation: ['Calcule 1/√n, puis les deux bornes p − 1/√n et p + 1/√n.']
    });

// LE QUOTIENT DE DEUX RELATIFS : (−24) ÷ 6, et −3/4 = 3/(−4).
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, 15 décembre : « commence par les trous du collège ». Le bilan du
// 16 novembre (docs/couverture-programme.md, § 2.10) : « le quotient de deux
// relatifs — `num.relatifs.somme` et `.produit` existent ; la division n'a pas
// sa compétence ». Vérifié ce jour : aucun générateur ne divise un relatif.
//
// ── LA RÈGLE DES SIGNES EST CELLE DU PRODUIT, ET C'EST TOUTE LA LEÇON ───────
//
// Diviser, c'est multiplier par l'inverse ; l'inverse d'un nombre a son signe.
// Donc « deux signes contraires : négatif ; deux signes pareils : positif »,
// exactement comme dans « Multiplier des Relatifs, pas à pas ». On reprend son
// geste : D'ABORD LE SIGNE (marche 1, sans calcul), PUIS LE NOMBRE.
//
// ── ET L'ÉCRITURE FRACTIONNAIRE, QUI EST LE VRAI PIÈGE DE 4E ─────────────────
//
// −3/4, (−3)/4 et 3/(−4) sont le MÊME nombre ; (−3)/(−4) est son opposé. Les
// élèves déplacent le moins sans compter. La dernière marche le leur fait
// compter. Toutes les fractions sont MONTRÉES en colonnes (`afficherEnColonnes`,
// règle du dépôt) ; le texte, lui, les garde en ligne pour la feuille et la voix.
//
// Module sans DOM : il se teste sous Node.

import { makeItem, finalizeChoices } from '../items.js';
import {
    paramMarches, marchesCochees, marcheAuRang, conseilProgression, totalDe,
    valeurParMarche
} from '../progression.js';
import { afficherEnColonnes } from '../maths/fractionColonne.js';

export const MARCHES_QUOTIENT = [
    { id: 'signe', nom: '1. Le signe du quotient' },
    { id: 'quotient', nom: '2. Calculer un quotient' },
    { id: 'fraction', nom: '3. L\'écriture fractionnaire' },
    { id: 'decimal', nom: '4. Un quotient décimal' },
    { id: 'meme-nombre', nom: '5. Où mettre le signe moins ?' }
];

const SKILL = 'num.relatifs.quotient';

/** « −3 », « 2,5 » : le vrai signe moins, et la virgule. */
export const ecrire = (n) => {
    const r = Math.round(n * 100) / 100;
    return (r < 0 ? '−' : '') + String(Math.abs(r)).replace('.', ',');
};
/** Un relatif entre parenthèses quand il est négatif : (−24), 6. */
const par = (n) => (n < 0 ? `(${ecrire(n)})` : ecrire(n));

export const POSITIF = 'Positif', NEGATIF = 'Négatif';

export function tirerQuotient(rng, marche) {
    const signe = () => (rng.int(0, 1) ? 1 : -1);
    if (marche === 'meme-nombre') {
        // Une fraction irréductible et propre : 3/4, 2/5, 5/7…
        const PAIRES = [[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 7], [5, 8], [7, 9]];
        const [a, b] = PAIRES[rng.int(0, PAIRES.length - 1)];
        return { marche, a, b };
    }
    if (marche === 'decimal') {
        // Un quotient qui tombe sur un demi ou un quart : (−7) ÷ 2 = −3,5.
        const b = [2, 4, 5][rng.int(0, 2)];
        let a = rng.int(3, 19);
        if (a % b === 0) a += 1;
        const sa = signe(), sb = signe();
        return { marche, a: a * sa, b: b * sb };
    }
    // Un quotient entier : on tire le RÉSULTAT et le diviseur, puis le dividende.
    const q = rng.int(2, 12), b = rng.int(2, 9);
    let sa = signe(), sb = signe();
    // La marche du signe force l'équilibre des quatre cas, sinon « négatif »
    // tomberait une fois sur deux et le hasard ferait la moitié du travail.
    if (marche === 'signe') {
        const cas = rng.int(0, 3);
        sa = cas & 1 ? -1 : 1; sb = cas & 2 ? -1 : 1;
    }
    return { marche, a: q * b * sa, b: b * sb };
}

export function reponseQuotient(t) {
    if (t.marche === 'signe') return t.a / t.b > 0 ? POSITIF : NEGATIF;
    if (t.marche === 'meme-nombre') return `${t.a}/(−${t.b})`;
    return Math.round(t.a / t.b * 100) / 100;
}

export function enonceQuotient(t) {
    if (t.marche === 'signe') return `Sans calculer : le quotient ${par(t.a)} ÷ ${par(t.b)} est-il positif ou négatif ?`;
    if (t.marche === 'fraction') return `Calcule : ${par(t.a)}/${par(t.b)}`;
    if (t.marche === 'meme-nombre') return `Quelle écriture est égale à −${t.a}/${t.b} ?`;
    return `Calcule : ${par(t.a)} ÷ ${par(t.b)}`;
}

/**
 * L'ÉNONCÉ À L'ÉCRAN : LE CALCUL À PART, LA PHRASE À CÔTÉ.
 *
 * Rémy, capture à l'appui : « tu vois là c'est mauvais, le calcul doit être à
 * part, car là il est cassé en milieu ». « Sans calculer : le quotient (−49)
 * ÷ 7 est-il positif ou négatif ? » passait à la ligne ENTRE « (−49) » et
 * « ÷ 7 » : le calcul, qui est tout l'exercice, se lisait en deux morceaux.
 *
 * C'est la mise en page de « Multiplier des relatifs » (`.lit-expr`,
 * `.rel-q`, `css/games.css`) : le calcul en grand, insécable, et la phrase en
 * petit. Pour le signe, la question vient DESSOUS — c'est le calcul qu'on
 * regarde, la question ne change jamais ; pour les autres, la consigne vient
 * DESSUS, comme « Écris cette expression plus simplement ». Le texte (papier,
 * voix) reste la phrase entière de `enonceQuotient`.
 */
export function htmlQuotient(t) {
    const expr = (e) => `<span class="lit-expr">${afficherEnColonnes(e)}</span>`;
    if (t.marche === 'signe') {
        return `<div class="game-question">${expr(`${par(t.a)} ÷ ${par(t.b)}`)}`
            + '<span class="rel-q">Sans calculer : ce quotient est-il positif ou négatif ?</span></div>';
    }
    if (t.marche === 'meme-nombre') {
        return '<div class="game-question"><span class="lit-consigne">Quelle écriture est égale à ce nombre ?</span>'
            + `${expr(`−${t.a}/${t.b}`)}</div>`;
    }
    const e = t.marche === 'fraction' ? `${par(t.a)}/${par(t.b)}` : `${par(t.a)} ÷ ${par(t.b)}`;
    // « CALCULE. » TIENT SUR LA LIGNE DU CALCUL. Rémy, capture à l'ordinateur :
    // « ça va à la ligne, je n'aime pas ça » — un seul mot posé seul au-dessus
    // d'un calcul de dix signes, c'est une ligne vide de plus entre l'élève et
    // ce qu'il doit lire. `--enligne` les met côte à côte ; le calcul reste
    // insécable (voir css/games.css), et c'est le seul endroit où la ligne
    // pourrait se couper si la place manquait : entre le mot et le calcul.
    return `<div class="game-question game-question--enligne"><span class="lit-consigne">Calcule.</span>${expr(e)}</div>`;
}

/** L'explication : le signe d'abord, le nombre ensuite — les deux gestes. */
export function expliquerQuotient(t) {
    if (t.marche === 'meme-nombre') {
        return `Un seul signe moins, où qu'il soit, rend la fraction négative : −${t.a}/${t.b} = (−${t.a})/${t.b} = ${t.a}/(−${t.b}). `
            + `Avec DEUX signes moins, (−${t.a})/(−${t.b}) = ${t.a}/${t.b} est positif.`;
    }
    const contraires = (t.a < 0) !== (t.b < 0);
    const s = contraires ? 'des signes contraires : le quotient est NÉGATIF'
        : 'le même signe : le quotient est POSITIF';
    if (t.marche === 'signe') return `${par(t.a)} et ${par(t.b)} ont ${s}. C'est la règle du produit.`;
    const r = reponseQuotient(t);
    return `${par(t.a)} et ${par(t.b)} ont ${s}. Puis ${ecrire(Math.abs(t.a))} ÷ ${ecrire(Math.abs(t.b))} = ${ecrire(Math.abs(r))}. `
        + `Donc ${par(t.a)} ÷ ${par(t.b)} = ${ecrire(r)}.`;
}

/** Les leurres : le mauvais signe d'abord — l'erreur du chapitre —, puis la règle de l'addition. */
export function leurresQuotient(t) {
    if (t.marche === 'signe') return [];
    if (t.marche === 'meme-nombre') {
        return [
            { value: `(−${t.a})/(−${t.b})`, why: 'Deux signes moins se compensent : cette fraction est POSITIVE.' },
            { value: `${t.a}/${t.b}`, why: 'Il n\'y a plus de signe moins : cette fraction est positive.' },
            { value: `−${t.b}/${t.a}`, why: 'Le numérateur et le dénominateur ont été échangés : c\'est l\'inverse, pas le même nombre.' }
        ];
    }
    const r = reponseQuotient(t);
    const brut = [
        { value: -r, why: 'Le nombre est juste, mais pas le signe. Compte les signes moins : deux pareils donnent un positif, deux contraires un négatif.' },
        { value: Math.round((t.a - t.b) * 100) / 100, why: 'Tu as soustrait : c\'est une division.' },
        // DANS L'AUTRE SENS, SEULEMENT SI LE QUOTIENT TOMBE JUSTE : 0,11 serait
        // un arrondi, et un leurre arrondi se repère sans rien comprendre.
        ...(Number.isInteger(t.b * 100 / t.a) ? [{ value: t.b / t.a, why: 'Tu as divisé dans l\'autre sens.' }] : []),
        { value: Math.round(t.a * t.b * 100) / 100, why: 'Tu as multiplié : c\'est une division.' }
    ];
    const vus = new Set([r]);
    return brut.filter(l => {
        if (!Number.isFinite(l.value) || vus.has(l.value) || l.value === 0) return false;
        vus.add(l.value);
        return true;
    });
}

function indicesDe(t) {
    if (t.marche === 'meme-nombre') {
        return ['Compte les signes moins dans chaque écriture.',
            'Un seul signe moins : la fraction est négative. Deux : ils se compensent.'];
    }
    return [
        'D\'abord le signe, ensuite le nombre.',
        'Même règle que pour le produit : deux signes pareils donnent un positif, deux signes contraires un négatif.',
        t.marche === 'signe' ? 'Ici, regarde seulement les deux signes.' : 'Puis divise les nombres sans leur signe.'
    ];
}

export const relatifsQuotientGenerator = {
    id: 'num.relatifs.quotient',
    label: 'Diviser des relatifs',
    // LA FEUILLE EMPILE SES FRACTIONS : « aucune fraction à plat », Rémy —
    // sur le papier aussi (voir `fractions` dans core/fiche.js).
    fractions: true,
    skills: [SKILL],
    answerKinds: ['numeric', 'choice'],
    ecrit: true,
    conseil: (p) => conseilProgression(marchesCochees(p, MARCHES_QUOTIENT).length),
    params: [
        paramMarches({ marches: MARCHES_QUOTIENT, mot: 'étape' }),
        {
            id: 'reponse', type: 'select', label: 'Réponse', papier: false,
            parMarche: true,
            options: [
                { value: 'saisie', label: 'À saisir (clavier de nombres)', court: 'Clavier', clavier: true },
                { value: 'choix', label: 'À choisir parmi quatre', court: '4' }
            ],
            default: 'saisie'
        }
    ],

    generate(params, ctx) {
        const rng = ctx.rng;
        const id = marcheAuRang(ctx.index ?? 0, marchesCochees(params, MARCHES_QUOTIENT),
            totalDe(ctx, params), params);
        const t = tirerQuotient(rng, id);
        const enonce = enonceQuotient(t);
        const juste = reponseQuotient(t);
        const titre = (MARCHES_QUOTIENT.find(m => m.id === id) || {}).nom;
        const commun = {
            seed: rng.seed, generatorId: 'num.relatifs.quotient', skillId: SKILL,
            prompt: { text: enonce, html: htmlQuotient(t) },
            hints: indicesDe(t), explanation: expliquerQuotient(t),
            difficulty: { signe: 1, quotient: 2, fraction: 2, decimal: 3, 'meme-nombre': 4 }[id] || 2
        };
        if (id === 'signe') {
            return makeItem({
                ...commun, answerKind: 'choice', answer: juste,
                choices: [POSITIF, NEGATIF].map(v => ({
                    value: v, label: v, correct: v === juste,
                    why: v === juste ? undefined : expliquerQuotient(t)
                })),
                meta: { marche: id, titre }
            });
        }
        if (id === 'meme-nombre') {
            // SUR LA FEUILLE, IL N'Y A PAS DE PROPOSITIONS : « quelle écriture
            // est égale ? » n'y aurait aucune réponse possible — la faute vue
            // trois fois le 20 octobre. On demande donc de les ÉCRIRE.
            const papier = `Écris −${t.a}/${t.b} de deux autres façons, en déplaçant le signe moins.`;
            return makeItem({
                ...commun, answerKind: 'choice', answer: juste,
                prompt: { ...commun.prompt, papier },
                choices: finalizeChoices(rng, [
                    { value: juste, label: juste, correct: true },
                    ...leurresQuotient(t).map(l => ({ value: l.value, label: l.value, correct: false, why: l.why }))
                ]),
                meta: { marche: id, titre }
            });
        }
        const auChoix = valeurParMarche(params, 'reponse', id, 'saisie') === 'choix';
        const leurres = leurresQuotient(t);
        return makeItem({
            ...commun,
            answerKind: auChoix ? 'choice' : 'numeric',
            answer: juste,
            choices: auChoix ? finalizeChoices(rng, [
                { value: juste, label: ecrire(juste), correct: true },
                ...leurres.slice(0, 3).map(l => ({ value: l.value, label: ecrire(l.value), correct: false, why: l.why }))
            ]) : null,
            diagnostics: auChoix ? null : leurres,
            // LE PAVÉ A SA TOUCHE « − » : la moitié des réponses sont négatives,
            // et le signe EST la question (voir `meta.signe` dans numeric.js).
            meta: { marche: id, titre, signe: true, decimal: id === 'decimal' }
        });
    }
};

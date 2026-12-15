// L'INÉGALITÉ TRIANGULAIRE : trois longueurs font-elles un triangle ?
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, 15 décembre : « commence par les trous du collège ». Le bilan du
// 16 novembre (docs/couverture-programme.md, § 2.6) le disait déjà : « l'inégalité
// triangulaire : aucune compétence ». Elle est au programme de 5e.
//
// ── ON RAISONNE, ON NE CONSTRUIT PAS ─────────────────────────────────────────
//
// La ligne rouge : « Je ne veux pas de construction géométrique avec des outils
// virtuels. » Rien ici ne se trace à l'écran. L'élève COMPARE : le plus grand
// côté face à la somme des deux autres. Le dessin des trois « bâtons » posés
// bout à bout n'est qu'un support pour voir la comparaison ; il ne se manipule
// pas.
//
// ── UNE SEULE COMPARAISON, ET DEUX ERREURS ───────────────────────────────────
//
// La règle utile n'est pas « chaque côté est plus petit que la somme des deux
// autres » (trois comparaisons), c'est : « le PLUS GRAND côté est plus petit
// que la somme des deux autres ». Les deux erreurs du chapitre :
//   · comparer un côté qui n'est pas le plus grand (« 3 < 4 + 9, donc oui ») ;
//   · oublier le cas d'égalité : 4 + 5 = 9 donne trois points ALIGNÉS, un
//     triangle aplati, et non un vrai triangle.
// La première marche les tire toutes les trois — possible, impossible, aplati —
// et les leurres les nomment.
//
// Module sans DOM : il se teste sous Node.

import { makeItem, finalizeChoices } from '../items.js';
import {
    paramMarches, marchesCochees, marcheAuRang, conseilProgression, totalDe,
    valeurParMarche
} from '../progression.js';
import { figure } from '../figures.js';

export const MARCHES_INEGALITE = [
    { id: 'plus-grand', nom: '1. Repérer le plus grand côté' },
    { id: 'existe', nom: '2. Le triangle existe-t-il ?' },
    { id: 'maximum', nom: '3. Le troisième côté, au plus' },
    { id: 'minimum', nom: '4. Le troisième côté, au moins' }
];

const SKILL = 'geo.triangle.inegalite';

/** « 4,5 » : la virgule. */
const fr = (x) => String(Math.round(x * 10) / 10).replace('.', ',');

// LES TROIS VERDICTS, dans l'ordre où l'élève les lit.
export const VERDICTS = {
    oui: 'Oui, le triangle existe',
    plat: 'Non : les trois points sont alignés (triangle aplati)',
    non: 'Non : le plus grand côté est trop long'
};

/**
 * TIRER TROIS LONGUEURS, avec le verdict voulu. On choisit d'abord les deux
 * petits côtés a ≤ b, puis le grand c selon le cas :
 *   · possible : b ≤ c < a + b ;
 *   · aplati   : c = a + b ;
 *   · impossible : c > a + b.
 * Une fois sur trois, une demi-unité : 3,5 + 4 se calcule de tête et oblige à
 * poser l'addition plutôt qu'à reconnaître un résultat.
 */
export function tirerInegalite(rng, marche) {
    const demi = rng.int(0, 2) === 0;
    const pas = demi ? 0.5 : 1;
    const a = rng.int(2, 8) + (demi ? 0.5 : 0);
    const b = rng.int(Math.ceil(a), 10);
    const somme = a + b;
    if (marche === 'maximum' || marche === 'minimum') {
        // Deux côtés ENTIERS et différents : la réponse est un entier, et le
        // « au moins » n'est jamais 1 par accident.
        const p = rng.int(3, 9), q = p + rng.int(2, 6);
        return { marche, a: p, b: q };
    }
    const cas = marche === 'plus-grand' ? 'oui' : ['oui', 'plat', 'non'][rng.int(0, 2)];
    let c;
    if (cas === 'plat') c = somme;
    else if (cas === 'non') c = somme + pas * rng.int(1, 4);
    // LE GRAND CÔTÉ EST STRICTEMENT LE PLUS GRAND : à égalité avec b, « quel
    // côté comparer ? » aurait deux bonnes réponses.
    else c = somme - pas * rng.int(1, Math.round(a / pas) - 1);
    // L'ORDRE D'AFFICHAGE EST MÉLANGÉ : si le plus grand venait toujours en
    // dernier, l'élève apprendrait une place, pas une comparaison.
    const cotes = [a, b, c];
    for (let i = cotes.length - 1; i > 0; i--) {
        const j = rng.int(0, i);
        [cotes[i], cotes[j]] = [cotes[j], cotes[i]];
    }
    const noms = ['AB', 'BC', 'AC'];
    return { marche, cotes, noms, cas, grand: c, petits: [a, b] };
}

/** Le verdict, recalculé à partir des seules longueurs : c'est lui qui fait foi. */
export function verdictDe(cotes) {
    const t = [...cotes].sort((x, y) => x - y);
    const s = Math.round((t[0] + t[1]) * 10) / 10;
    if (t[2] < s) return 'oui';
    if (t[2] === s) return 'plat';
    return 'non';
}

export function enonceInegalite(t) {
    if (t.marche === 'maximum') {
        return `Dans un triangle, deux côtés mesurent ${t.a} cm et ${t.b} cm. Le troisième côté mesure un `
            + `nombre entier de centimètres. Quelle est sa plus GRANDE longueur possible ?`;
    }
    if (t.marche === 'minimum') {
        return `Dans un triangle, deux côtés mesurent ${t.a} cm et ${t.b} cm. Le troisième côté mesure un `
            + `nombre entier de centimètres. Quelle est sa plus PETITE longueur possible ?`;
    }
    // UNE MESURE NE SE COUPE PAS EN FIN DE LIGNE : « BC » d'un côté et
    // « = 12,5 cm » de l'autre, vu au téléphone. Les espaces sont insécables.
    const liste = t.noms.map((n, i) => `${n}\u00a0=\u00a0${fr(t.cotes[i])}\u00a0cm`).join(', ');
    if (t.marche === 'plus-grand') {
        return `On veut construire le triangle ABC avec ${liste}. Quel côté faut-il comparer à la somme des deux autres ?`;
    }
    return `Peut-on construire un triangle ABC avec ${liste} ?`;
}

export function reponseInegalite(t) {
    if (t.marche === 'maximum') return t.a + t.b - 1;
    if (t.marche === 'minimum') return t.b - t.a + 1;
    if (t.marche === 'plus-grand') return t.noms[t.cotes.indexOf(Math.max(...t.cotes))];
    return VERDICTS[verdictDe(t.cotes)];
}

/** L'explication écrit LA comparaison, avec les nombres de l'élève. */
export function expliquerInegalite(t) {
    if (t.marche === 'maximum') {
        return `Le troisième côté doit être plus petit que ${t.a} + ${t.b} = ${t.a + t.b} cm. `
            + `À ${t.a + t.b} cm pile, les trois points seraient alignés. Le plus grand entier possible est donc ${t.a + t.b - 1} cm.`;
    }
    if (t.marche === 'minimum') {
        return `Le plus grand côté, ${t.b} cm, doit être plus petit que ${t.a} + le troisième. `
            + `Il faut donc que le troisième dépasse ${t.b} − ${t.a} = ${t.b - t.a} cm. Le plus petit entier possible est ${t.b - t.a + 1} cm.`;
    }
    const tri = [...t.cotes].sort((x, y) => x - y);
    const s = Math.round((tri[0] + tri[1]) * 10) / 10;
    const grandNom = t.noms[t.cotes.indexOf(tri[2])];
    if (t.marche === 'plus-grand') {
        return `On compare le plus grand côté, ${grandNom} = ${fr(tri[2])} cm, à la somme des deux autres : `
            + `${fr(tri[0])} + ${fr(tri[1])} = ${fr(s)} cm. Les autres comparaisons sont toujours vraies.`;
    }
    const v = verdictDe(t.cotes);
    const debut = `Le plus grand côté est ${grandNom} = ${fr(tri[2])} cm, et ${fr(tri[0])} + ${fr(tri[1])} = ${fr(s)} cm. `;
    if (v === 'oui') return debut + `${fr(tri[2])} < ${fr(s)} : le triangle existe.`;
    if (v === 'plat') return debut + `${fr(tri[2])} = ${fr(s)} : les trois points sont alignés, le triangle est aplati.`;
    return debut + `${fr(tri[2])} > ${fr(s)} : les deux petits côtés ne se rejoignent pas, le triangle n'existe pas.`;
}

/** Les leurres des marches à saisir : les deux fautes de bornes. */
export function leurresInegalite(t) {
    if (t.marche === 'maximum') {
        return [
            { value: t.a + t.b, why: `À ${t.a + t.b} cm, les trois points sont alignés : ce n'est plus un vrai triangle.` },
            { value: t.b, why: `${t.b} cm est possible, mais on peut aller plus loin : jusqu'à ${t.a} + ${t.b} moins un.` },
            { value: t.b - t.a, why: `C'est la différence des deux côtés : elle donne la borne du BAS, pas celle du haut.` }
        ];
    }
    if (t.marche === 'minimum') {
        return [
            { value: t.b - t.a, why: `À ${t.b - t.a} cm, les trois points sont alignés : il faut un centimètre de plus.` },
            { value: 1, why: `Avec 1 cm, ${t.a} + 1 = ${t.a + 1} est plus petit que ${t.b} : les côtés ne se rejoignent pas.` },
            { value: t.a + t.b - 1, why: `C'est la plus GRANDE longueur possible, pas la plus petite.` }
        ];
    }
    return [];
}

/**
 * LES TROIS BÂTONS, POSÉS SUR LE PLUS GRAND. Le dessin du cahier : le grand
 * côté en bas, les deux petits partent de ses extrémités et se couchent
 * dessus. S'ils se chevauchent, ils pourront se relever et se rejoindre ; s'ils
 * se touchent tout juste, le triangle est plat ; s'il reste un trou, ils ne se
 * rejoindront jamais. C'est l'indice, et il ne donne pas la réponse : il faut
 * encore regarder où les bâtons arrivent.
 */
export function batonsSvg(cotes) {
    const t = [...cotes].sort((x, y) => x - y);
    const L = 300, k = L / Math.max(t[2], t[0] + t[1]);
    const g = t[2] * k, p = t[0] * k, q = t[1] * k;
    const x0 = 20, y = 70;
    // LES TEINTES SONT DANS LE DESSIN, comme partout dans le dépôt
    // (`vecteursPavage.js`) : une classe sans règle CSS donnait un trait
    // INVISIBLE — une ligne SVG n'a pas de couleur par défaut.
    const teinte = { 'it-grand': 'currentColor', 'it-petit': 'var(--primary, #4f46e5)' };
    const trait = (x1, x2, yy, cl) => `<line class="${cl}" x1="${x1.toFixed(1)}" y1="${yy}" x2="${x2.toFixed(1)}" y2="${yy}"`
        + ` stroke="${teinte[cl]}" stroke-width="${cl === 'it-grand' ? 6 : 5}" stroke-linecap="round"/>`;
    return `<svg class="fig-svg it-batons" viewBox="0 0 ${L + 40} 100" role="img"
        aria-label="Les deux petits côtés couchés sur le plus grand">
        ${trait(x0, x0 + g, y, 'it-grand')}
        ${trait(x0, x0 + p, y - 22, 'it-petit')}
        ${trait(x0 + g - q, x0 + g, y - 40, 'it-petit')}
        <text class="fig-nb" x="${(x0 + g / 2).toFixed(1)}" y="${y + 22}" text-anchor="middle">${fr(t[2])} cm</text>
        <text class="fig-nb" x="${(x0 + p / 2).toFixed(1)}" y="${y - 28}" text-anchor="middle">${fr(t[0])}</text>
        <text class="fig-nb" x="${(x0 + g - q / 2).toFixed(1)}" y="${y - 46}" text-anchor="middle">${fr(t[1])}</text>
    </svg>`;
}

function indicesDe(t) {
    if (t.marche === 'maximum' || t.marche === 'minimum') {
        return [
            'Le plus grand côté doit être plus petit que la somme des deux autres.',
            t.marche === 'maximum'
                ? `Si le troisième côté est le plus grand, il doit rester sous ${t.a} + ${t.b}.`
                : `Le côté de ${t.b} cm doit rester sous ${t.a} + le troisième côté.`,
            'À l\'égalité pile, les trois points sont alignés : ce n\'est pas un vrai triangle.'
        ];
    }
    return [
        'Commence par repérer le PLUS GRAND des trois côtés.',
        'Additionne les deux autres, et compare.',
        'Plus petit : le triangle existe. Égal : il est aplati. Plus grand : il n\'existe pas.'
    ];
}

export const inegaliteTriangulaireGenerator = {
    id: 'geo.inegalite-triangulaire',
    label: 'L\'inégalité triangulaire',
    skills: [SKILL],
    answerKinds: ['numeric', 'choice'],
    ecrit: true,
    conseil: (p) => conseilProgression(marchesCochees(p, MARCHES_INEGALITE).length),
    params: [
        paramMarches({ marches: MARCHES_INEGALITE, mot: 'étape' }),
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
        const id = marcheAuRang(ctx.index ?? 0, marchesCochees(params, MARCHES_INEGALITE),
            totalDe(ctx, params), params);
        const t = tirerInegalite(rng, id);
        const enonce = enonceInegalite(t);
        const juste = reponseInegalite(t);
        const titre = (MARCHES_INEGALITE.find(m => m.id === id) || {}).nom;
        const meta = { marche: id, titre, unit: (id === 'maximum' || id === 'minimum') ? 'cm' : '' };
        const commun = {
            seed: rng.seed, generatorId: 'geo.inegalite-triangulaire', skillId: SKILL,
            hints: indicesDe(t), explanation: expliquerInegalite(t),
            difficulty: { 'plus-grand': 1, existe: 2, maximum: 3, minimum: 4 }[id] || 2
        };
        if (id === 'plus-grand' || id === 'existe') {
            // LES VERDICTS SONT TOUJOURS LES TROIS, ET DANS LE MÊME ORDRE : on
            // ne mélange pas des phrases qu'il faut lire, on mélange des nombres.
            const choix = id === 'existe'
                ? Object.values(VERDICTS).map(v => ({
                    value: v, label: v, correct: v === juste,
                    why: v === juste ? undefined : expliquerInegalite(t)
                }))
                : t.noms.map(n => ({
                    value: n, label: `[${n}]`, correct: n === juste,
                    why: n === juste ? undefined : 'Ce n\'est pas le plus grand côté : la comparaison serait toujours vraie.'
                }));
            return makeItem({
                ...commun,
                answerKind: 'choice',
                prompt: { text: enonce, html: `<div class="game-question">${enonce}</div>` },
                answer: juste,
                choices: choix,
                schemas: ['', id === 'existe' ? figure(batonsSvg(t.cotes), 'fig-batons') : ''],
                meta
            });
        }
        const auChoix = valeurParMarche(params, 'reponse', id, 'saisie') === 'choix';
        const leurres = leurresInegalite(t).filter(l => l.value > 0 && l.value !== juste);
        return makeItem({
            ...commun,
            answerKind: auChoix ? 'choice' : 'numeric',
            prompt: { text: enonce, html: `<div class="game-question">${enonce}</div>` },
            answer: juste,
            choices: auChoix ? finalizeChoices(rng, [
                { value: juste, label: `${juste} cm`, correct: true },
                ...leurres.map(l => ({ value: l.value, label: `${l.value} cm`, correct: false, why: l.why }))
            ]) : null,
            diagnostics: auChoix ? null : leurres,
            meta
        });
    }
};

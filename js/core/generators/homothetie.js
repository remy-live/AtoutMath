// L'HOMOTHÉTIE (3e) : l'image d'un point, le rapport, et l'effet sur les mesures.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, 15 décembre : « commence par les trous du collège ». Le bilan du
// 16 novembre (docs/couverture-programme.md, § 2.4) : « Agrandissement–réduction
// et homothétie (4ème–3ème) — rien ». L'agrandissement a reçu son exercice le
// 7 décembre ; l'homothétie, elle, n'en avait toujours aucun.
//
// ── ON LIT LA FIGURE, ON NE CONSTRUIT PAS ───────────────────────────────────
//
// La ligne rouge : « Je ne veux pas de construction géométrique avec des outils
// virtuels. » L'élève ne place rien à la souris. Le quadrillage porte le centre
// O, le point A, et quatre points nommés : il dit LEQUEL est l'image. C'est la
// lecture du manuel (« parmi les points B, C, D, E, lequel… »), et l'image se
// construit au cahier, au compas et à la règle graduée.
//
// ── LES LEURRES SONT LES TROIS FAUTES DU CHAPITRE ───────────────────────────
//
//   · le mauvais côté : un rapport NÉGATIF envoie de l'autre côté de O, et
//     l'élève l'oublie — l'image de O + k·OA est prise en O − k·OA ;
//   · compter depuis A au lieu de O : on reporte k fois OA à partir de A ;
//   · un carreau de travers : x et y échangés dans le report.
//
// Module sans DOM : il se teste sous Node.

import { makeItem, finalizeChoices } from '../items.js';
import {
    paramMarches, marchesCochees, marcheAuRang, conseilProgression, totalDe,
    valeurParMarche
} from '../progression.js';
import { figure } from '../figures.js';

export const MARCHES_HOMOTHETIE = [
    { id: 'positif', nom: '1. L\'image, rapport positif' },
    { id: 'negatif', nom: '2. L\'image, rapport négatif' },
    { id: 'reduction', nom: '3. L\'image, rapport entre −1 et 1' },
    { id: 'rapport', nom: '4. Retrouver le rapport' },
    { id: 'mesures', nom: '5. Longueurs et aires' }
];

const SKILL = 'geo.homothetie';
export const COLONNES = 13, RANGEES = 9;

/** « −0,5 », « 2 » : le vrai signe moins, et la virgule. */
export const ecrireK = (k) => (k < 0 ? '−' : '') + String(Math.abs(k)).replace('.', ',');

const dans = ([x, y]) => x >= 0 && x < COLONNES && y >= 0 && y < RANGEES;
const meme = (p, q) => p[0] === q[0] && p[1] === q[1];

/**
 * TIRER O, A ET k, puis l'image et trois leurres, tous DANS le quadrillage et
 * tous distincts entre eux, de O et de A. On recommence tant que ce n'est pas
 * le cas : les rapports sont petits, le quadrillage est grand, cela converge
 * en quelques essais.
 */
export function tirerHomothetie(rng, marche) {
    const choisir = (l) => l[rng.int(0, l.length - 1)];
    if (marche === 'mesures') {
        const k = choisir([2, 3, -2, -3, 0.5, -0.5, 1.5]);
        const quoi = choisir(['longueur', 'aire']);
        const base = quoi === 'aire' ? choisir([4, 8, 12, 16, 20]) : choisir([2, 4, 6, 8, 10]);
        return { marche, k, quoi, base };
    }
    for (let essai = 0; essai < 400; essai++) {
        const k = marche === 'positif' ? choisir([2, 3])
            : marche === 'negatif' ? choisir([-1, -2, -3])
            : marche === 'reduction' ? choisir([0.5, -0.5])
            : choisir([2, 3, -1, -2, 0.5, -0.5]);
        const pair = Math.abs(k) < 1;
        const v = [rng.int(-3, 3) * (pair ? 2 : 1), rng.int(-2, 2) * (pair ? 2 : 1)];
        // UN TRAJET D'UN SEUL CARREAU NE S'EXERCE PAS : il faut au moins deux
        // carreaux en tout, et les deux directions trois fois sur quatre.
        if (Math.abs(v[0]) + Math.abs(v[1]) < 2) continue;
        if ((v[0] === 0 || v[1] === 0) && rng.int(0, 3) !== 0) continue;
        if (pair && Math.abs(v[0]) > 4) continue;
        // LE CENTRE EST TIRÉ LÀ OÙ O, A ET L'IMAGE TIENNENT TOUS LES TROIS :
        // tiré au hasard, un rapport 3 sortait du quadrillage presque à
        // chaque fois, et l'on retombait sur la figure de secours.
        const borne = (n, d) => [Math.max(0, -d, -k * d), Math.min(n - 1, n - 1 - d, n - 1 - k * d)];
        const [x0, x1] = borne(COLONNES, v[0]), [y0, y1] = borne(RANGEES, v[1]);
        if (x0 > x1 || y0 > y1) continue;
        const O = [rng.int(Math.ceil(x0), Math.floor(x1)), rng.int(Math.ceil(y0), Math.floor(y1))];
        const A = [O[0] + v[0], O[1] + v[1]];
        const image = [O[0] + k * v[0], O[1] + k * v[1]];
        if (!dans(A) || !dans(image) || meme(image, A) || meme(image, O)) continue;
        if (marche === 'rapport') return { marche, k, O, A, image };
        const candidats = [
            { p: [O[0] - k * v[0], O[1] - k * v[1]], why: k < 0
                ? `Avec un rapport NÉGATIF, l'image est de l'AUTRE côté de O que A. Ce point est du même côté.`
                : `Avec un rapport positif, l'image est du MÊME côté de O que A. Ce point est de l'autre côté.` },
            { p: [A[0] + k * v[0], A[1] + k * v[1]], why: 'Tu as compté à partir de A. On part toujours du CENTRE O.' },
            { p: [O[0] + k * v[1], O[1] + k * v[0]], why: 'Les déplacements horizontal et vertical ont été échangés.' },
            { p: [O[0] + (k + (k > 0 ? 1 : -1)) * v[0], O[1] + (k + (k > 0 ? 1 : -1)) * v[1]], why: `Un report de trop : OA' vaut ${ecrireK(k)} × OA.` }
        ].filter(c => Number.isInteger(c.p[0]) && Number.isInteger(c.p[1]) && dans(c.p)
            && !meme(c.p, image) && !meme(c.p, A) && !meme(c.p, O));
        const leurres = [];
        for (const c of candidats) if (!leurres.some(l => meme(l.p, c.p))) leurres.push(c);
        if (leurres.length < 2) continue;
        return { marche, k, O, A, image, leurres: leurres.slice(0, 3) };
    }
    // Inatteignable en pratique ; une valeur sûre plutôt qu'une exception.
    return { marche, k: 2, O: [4, 4], A: [5, 4], image: [6, 4], leurres: [{ p: [2, 4], why: 'De l\'autre côté de O.' }, { p: [7, 4], why: 'Compté depuis A.' }] };
}

/** La réponse : la lettre du bon point, le rapport, ou la mesure. */
export function reponseHomothetie(t) {
    if (t.marche === 'rapport') return t.k;
    if (t.marche === 'mesures') return t.quoi === 'aire' ? t.base * t.k * t.k : t.base * Math.abs(t.k);
    return t.lettreJuste;
}

export function enonceHomothetie(t) {
    if (t.marche === 'mesures') {
        if (t.quoi === 'aire') {
            return `Une figure a une aire de ${t.base} cm². On lui applique une homothétie de rapport ${ecrireK(t.k)}. `
                + 'Quelle est l\'aire de son image, en cm² ?';
        }
        return `Un segment mesure ${t.base} cm. On lui applique une homothétie de rapport ${ecrireK(t.k)}. `
            + 'Combien mesure son image, en cm ?';
    }
    if (t.marche === 'rapport') return 'A\' est l\'image de A par une homothétie de centre O. Quel est son rapport ?';
    return `Quel point est l'image de A par l'homothétie de centre O et de rapport ${ecrireK(t.k)} ?`;
}

/** L'explication : le report à partir de O, en carreaux. */
export function expliquerHomothetie(t) {
    if (t.marche === 'mesures') {
        const k = ecrireK(t.k);
        if (t.quoi === 'aire') {
            return `Les longueurs sont multipliées par ${ecrireK(Math.abs(t.k))}, les aires par k² = ${k} × ${k} = ${ecrireK(t.k * t.k)} `
                + `(le signe disparaît dans le carré). ${t.base} × ${ecrireK(t.k * t.k)} = ${ecrireK(reponseHomothetie(t))} cm².`;
        }
        return `Une homothétie de rapport ${k} multiplie les longueurs par ${ecrireK(Math.abs(t.k))}${t.k < 0 ? ' : une longueur ne peut pas être négative, le signe dit seulement que l\'image est de l\'autre côté du centre' : ''}. `
            + `${t.base} × ${ecrireK(Math.abs(t.k))} = ${ecrireK(reponseHomothetie(t))} cm.`;
    }
    const v = [t.A[0] - t.O[0], t.A[1] - t.O[1]];
    const pas = (n, plus, moins) => (n === 0 ? '' : `${Math.abs(n)} carreau${Math.abs(n) > 1 ? 'x' : ''} ${n > 0 ? plus : moins}`);
    const dire = (w) => [pas(w[0], 'à droite', 'à gauche'), pas(-w[1], 'vers le haut', 'vers le bas')].filter(Boolean).join(' et ');
    const image = [v[0] * t.k, v[1] * t.k];
    if (t.marche === 'rapport') {
        return `Pour aller de O à A : ${dire(v)}. Vers A', depuis O : ${dire(image)}. `
            + `Chaque déplacement est multiplié par ${ecrireK(Math.abs(t.k))}, et ${t.k < 0 ? 'retourné : A\' est de l\'autre côté de O, le rapport est NÉGATIF' : 'garde son sens'}. k = ${ecrireK(t.k)}.`;
    }
    return `Pour aller de O à A : ${dire(v)}. On multiplie ce trajet par ${ecrireK(t.k)}${t.k < 0 ? ', ce qui le retourne' : ''} : `
        + `de O, ${dire(image)}. On arrive en ${t.lettreJuste}.`;
}

/**
 * LE QUADRILLAGE. Les nœuds sont à 30 unités ; O et A en couleur, les
 * candidats en noir avec leur lettre. Les TEINTES SONT DANS LE DESSIN, comme
 * dans `vecteursPavage.js` : une classe sans règle CSS donnerait un trait
 * invisible.
 */
export function quadrillageSvg(points) {
    const P = 30, M = 18;
    const W = (COLONNES - 1) * P + 2 * M, H = (RANGEES - 1) * P + 2 * M;
    const xy = ([x, y]) => [M + x * P, M + y * P];
    let g = '';
    for (let i = 0; i < COLONNES; i++) g += `<line x1="${M + i * P}" y1="${M}" x2="${M + i * P}" y2="${H - M}"/>`;
    for (let j = 0; j < RANGEES; j++) g += `<line x1="${M}" y1="${M + j * P}" x2="${W - M}" y2="${M + j * P}"/>`;
    let pts = '';
    for (const pt of points) {
        const [x, y] = xy(pt.p);
        const c = pt.teinte || 'currentColor';
        pts += `<g stroke="${c}" stroke-width="2.6" stroke-linecap="round">`
            + `<line x1="${x - 5}" y1="${y - 5}" x2="${x + 5}" y2="${y + 5}"/>`
            + `<line x1="${x - 5}" y1="${y + 5}" x2="${x + 5}" y2="${y - 5}"/></g>`
            + `<text x="${x + 7}" y="${y - 7}" fill="${c}" font-size="17" font-weight="800"
                font-family="system-ui, sans-serif">${pt.nom}</text>`;
    }
    return `<svg class="fig-svg ho-quadrillage" viewBox="0 0 ${W} ${H}" role="img"
        aria-label="Un quadrillage avec le centre O, le point A et des points nommés">
        <g stroke="var(--text-soft, #64748b)" stroke-width="1" opacity=".45">${g}</g>${pts}</svg>`;
}

function indicesDe(t) {
    if (t.marche === 'mesures') {
        return ['Une homothétie de rapport k multiplie les longueurs par la distance à zéro de k.',
            t.quoi === 'aire' ? 'Les aires sont multipliées par k × k.' : 'Une longueur est toujours positive.'];
    }
    return [
        'Compte les carreaux pour aller de O à A : tant vers la droite ou la gauche, tant vers le haut ou le bas.',
        'Multiplie ces deux déplacements par le rapport, et pars de O.',
        'Un rapport négatif envoie de l\'autre côté de O.'
    ];
}

const BLEU = 'var(--primary, #4f46e5)', ROUGE = 'var(--danger, #dc2626)';
/** Les coordonnées d'un nœud dans un repère dont l'axe des ordonnées MONTE. */
const repere = ([x, y]) => `${x} ; ${RANGEES - 1 - y}`;

export const homothetieGenerator = {
    id: 'geo.homothetie',
    label: 'L\'homothétie',
    skills: [SKILL],
    answerKinds: ['numeric', 'choice'],
    ecrit: true,
    conseil: (p) => conseilProgression(marchesCochees(p, MARCHES_HOMOTHETIE).length),
    params: [
        paramMarches({ marches: MARCHES_HOMOTHETIE, mot: 'étape' }),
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
        const id = marcheAuRang(ctx.index ?? 0, marchesCochees(params, MARCHES_HOMOTHETIE),
            totalDe(ctx, params), params);
        const t = tirerHomothetie(rng, id);
        const titre = (MARCHES_HOMOTHETIE.find(m => m.id === id) || {}).nom;
        const commun = {
            seed: rng.seed, generatorId: 'geo.homothetie', skillId: SKILL,
            hints: indicesDe(t),
            difficulty: { positif: 2, negatif: 3, reduction: 3, rapport: 4, mesures: 3 }[id] || 3
        };
        if (id === 'mesures') {
            const juste = reponseHomothetie(t);
            const enonce = enonceHomothetie(t);
            const faux = (t.quoi === 'aire'
                ? [{ value: t.base * Math.abs(t.k), why: 'Tu as multiplié par k : une aire se multiplie par k × k.' },
                    { value: t.base * t.k * t.k * Math.abs(t.k), why: 'Tu as multiplié par k³ : c\'est pour un volume.' }]
                : [{ value: t.base * t.k, why: 'Une longueur est positive : on multiplie par la distance à zéro de k.' },
                    { value: t.base * t.k * t.k, why: 'Tu as multiplié par k² : c\'est pour une aire.' }])
                .filter(l => l.value > 0 && l.value !== juste);
            const auChoix = valeurParMarche(params, 'reponse', id, 'saisie') === 'choix';
            const unite = t.quoi === 'aire' ? 'cm²' : 'cm';
            return makeItem({
                ...commun,
                answerKind: auChoix ? 'choice' : 'numeric',
                prompt: { text: enonce, html: `<div class="game-question">${enonce}</div>` },
                answer: juste,
                choices: auChoix ? finalizeChoices(rng, [
                    { value: juste, label: `${ecrireK(juste)} ${unite}`, correct: true },
                    ...faux.map(l => ({ value: l.value, label: `${ecrireK(l.value)} ${unite}`, correct: false, why: l.why }))
                ]) : null,
                diagnostics: auChoix ? null : faux,
                explanation: expliquerHomothetie(t),
                meta: { marche: id, titre, unit: unite, decimal: true }
            });
        }
        if (id === 'rapport') {
            const enonce = enonceHomothetie(t);
            const svg = quadrillageSvg([
                { p: t.O, nom: 'O', teinte: BLEU }, { p: t.A, nom: 'A', teinte: BLEU },
                { p: t.image, nom: 'A\'', teinte: ROUGE }
            ]);
            const faux = [
                { value: -t.k, why: t.k < 0 ? 'A\' est de l\'autre côté de O : le rapport est négatif.' : 'A\' est du même côté de O que A : le rapport est positif.' },
                { value: t.k > 0 ? t.k + 1 : t.k - 1, why: 'Compte les carreaux depuis O, pas depuis A.' }
            ];
            const auChoix = valeurParMarche(params, 'reponse', id, 'saisie') === 'choix';
            return makeItem({
                ...commun,
                answerKind: auChoix ? 'choice' : 'numeric',
                prompt: { text: enonce, html: `<div class="game-question">${enonce}</div>${figure(svg, 'fig-volume')}` },
                answer: t.k,
                choices: auChoix ? finalizeChoices(rng, [
                    { value: t.k, label: ecrireK(t.k), correct: true },
                    ...faux.map(l => ({ value: l.value, label: ecrireK(l.value), correct: false, why: l.why }))
                ]) : null,
                diagnostics: auChoix ? null : faux,
                explanation: expliquerHomothetie(t),
                meta: { marche: id, titre, signe: true, decimal: true }
            });
        }
        // LES LETTRES SONT TIRÉES DANS L'ORDRE DU QUADRILLAGE, de gauche à
        // droite : une lettre ne dit rien de la place de la bonne réponse.
        const tous = [{ p: t.image, juste: true }, ...t.leurres.map(l => ({ p: l.p, why: l.why }))]
            .sort((a, b) => a.p[0] - b.p[0] || a.p[1] - b.p[1]);
        const LETTRES = ['B', 'C', 'D', 'E'];
        tous.forEach((c, i) => { c.nom = LETTRES[i]; });
        t.lettreJuste = tous.find(c => c.juste).nom;
        const enonce = enonceHomothetie(t);
        const svg = quadrillageSvg([
            { p: t.O, nom: 'O', teinte: BLEU }, { p: t.A, nom: 'A', teinte: BLEU },
            ...tous.map(c => ({ p: c.p, nom: c.nom }))
        ]);
        return makeItem({
            ...commun,
            answerKind: 'choice',
            prompt: {
                text: enonce,
                html: `<div class="game-question">${enonce}</div>${figure(svg, 'fig-volume')}`,
                // SUR LA FEUILLE, NI QUADRILLAGE NI POINTS NOMMÉS : la question
                // devient un calcul de COORDONNÉES, que l'élève fait sur son
                // cahier — la faute vue trois fois le 20 octobre, une question
                // sans réponse possible sur le papier, ne se refait pas ici.
                papier: `Dans un repère, O(${repere(t.O)}) et A(${repere(t.A)}). Donne les coordonnées de l'image `
                    + `de A par l'homothétie de centre O et de rapport ${ecrireK(t.k)}.`
            },
            reponsePapier: `(${repere(t.image)})`,
            answer: t.lettreJuste,
            choices: tous.map(c => ({ value: c.nom, label: c.nom, correct: !!c.juste, why: c.why })),
            explanation: expliquerHomothetie(t),
            meta: { marche: id, titre }
        });
    }
};

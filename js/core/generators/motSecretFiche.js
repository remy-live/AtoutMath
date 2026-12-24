// LA FICHE DU MOT SECRET — quelle page, quels nombres, quel mot.
//
// RÉMY, 24 décembre : « au fait la fiche pdf du mot secret n'est pas fait ». Le
// jeu n'a pas de générateur : il fabrique sa page lui-même. Le papier en
// demande un, et celui-ci ne fait que CHOISIR — un numéro de page, une graine,
// un mot. La page se fabrique plus tard, au moment de la dessiner
// (js/ui/fiches/motSecret.js) : les 254 dessins pèsent 365 Ko, et ce fichier-ci
// se charge au démarrage du logiciel.
//
// DEUX FEUILLES DE LA MÊME PAGE N'ONT PAS LES MÊMES NOMBRES. Le professeur qui
// en demande trente en donne une par élève : même histoire, même mot, et le
// voisin ne sert à rien. Au hasard dans un niveau, ce sont des pages différentes.

import { makeItem } from '../items.js';
import { PAGES } from '../motSecret/liste.js';

const NIVEAUX = [6, 5, 4, 3];

/** Les choix de « Quelle page », les mêmes que dans les réglages de l'exercice. */
export const CHOIX_DE_PAGE = [
    ...NIVEAUX.map(n => ({ value: `niveau-${n}`, label: `Au hasard, niveau ${n}e` })),
    ...PAGES.map(p => ({ value: String(p.n), label: `${p.n}. ${p.titre} — ${p.niveau}e : ${p.maths.join(', ')}` }))
];

export const motSecretFicheGenerator = {
    id: 'logique.mot-secret-fiche',
    label: 'Le mot secret, sur papier',
    skills: ['num.logique.mot-secret'],
    answerKinds: ['grid'],
    params: [
        { id: 'page', type: 'select', label: 'Quelle page', options: CHOIX_DE_PAGE, default: 'niveau-6' },
        { id: 'mot', type: 'text', label: 'Votre mot (facultatif)', default: '' }
    ],

    generate(params, ctx) {
        const p = params || {}, rng = ctx.rng, choix = String(p.page || 'niveau-6');
        let page = PAGES.find(x => String(x.n) === choix);
        if (!page) {
            const n = Number(choix.replace('niveau-', '')), deja = ctx.themesExclus || [];
            const du = PAGES.filter(x => x.niveau === (NIVEAUX.includes(n) ? n : 6)), neuves = du.filter(x => !deja.includes(`page-${x.n}`));
            page = rng.pick(neuves.length ? neuves : du);
        }
        // LE MOT DU PROFESSEUR se vérifie à la fabrication : une page sur
        // cinquante ne sait pas cacher certains mots, elle garde alors le sien.
        const mot = String(p.mot || '').normalize('NFD').replace(/[^a-z]/gi, '').toUpperCase();
        return makeItem({
            seed: rng.seed,
            generatorId: 'logique.mot-secret-fiche',
            skillId: 'num.logique.mot-secret',
            answerKind: 'grid',
            prompt: { text: 'Trouve le mot caché dans la page.', html: `<div class="game-question">${page.titre}</div>` },
            answer: mot.length >= 4 && mot.length <= 8 ? mot : page.mot,
            explanation: 'Trois étapes : la valeur des dessins, les calculs, puis les lettres.',
            difficulty: { 6: 1, 5: 2, 4: 2, 3: 3 }[page.niveau],
            meta: { motSecret: { page: page.n, graine: `fiche-${rng.seed}-${ctx.index ?? 0}`, mot }, theme: `page-${page.n}` }
        });
    }
};

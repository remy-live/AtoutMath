// PARALLÈLES, PERPENDICULAIRES, SÉCANTES — et LA DROITE ROUGE.
//
// Rémy, 28 novembre : « On a fait aucun exercice sur les parallèles et
// perpendiculaires. Je ne veux pas de tracé. » Deux exercices qui vont par
// paire, parce qu'un exercice n'a qu'un écran : un QCM en cinq marches, et une
// phrase à composer. Les figures, les questions et les jugements sont dans
// `core/droites.js` ; ici, on en fait des items.

import { makeItem, finalizeChoices } from '../items.js';
import {
    paramMarches, marchesCochees, marcheAuRang, conseilProgression, totalDe
} from '../progression.js';
import {
    MARCHES_DROITES, questionDeDroites, droitesSvg, figureRouge, phraseDe, CAS_ROUGE
} from '../droites.js';
import { figure as encadrer } from '../figures.js';

const PAR_MARCHE = 3;
const RANG = Object.fromEntries(MARCHES_DROITES.map((m, i) => [m.id, i + 1]));

export const droitesGenerator = {
    id: 'geo.droites',
    label: 'Parallèles, Perpendiculaires, Sécantes',
    skills: ['geo.droites.vocabulaire'],
    answerKinds: ['choice'],
    conseil: (p) => conseilProgression(marchesCochees(p, MARCHES_DROITES).length, PAR_MARCHE),
    params: [paramMarches({ marches: MARCHES_DROITES, mot: 'marche' })],

    generate(params, ctx) {
        const rng = ctx.rng;
        const p = params || {};
        const marche = marcheAuRang(ctx.index ?? 0, marchesCochees(p, MARCHES_DROITES),
            totalDe(ctx, p), p, PAR_MARCHE) || 'mot';
        // Sur la feuille, une question qui revient se voit : on tire une autre
        // figure tant que la même clef est déjà sur la page.
        const exclus = new Set(ctx.themesExclus || []);
        let q = questionDeDroites(rng, marche);
        for (let i = 0; i < 12 && exclus.has(q.cle); i++) q = questionDeDroites(rng, marche);
        const svg = droitesSvg(q.traces, { aria: q.enonce });
        const html = `<div class="game-question">${q.enonce}</div>${encadrer(svg, 'dr-figure')}`;
        const juste = q.choix.find(c => c.correct);
        return makeItem({
            seed: rng.seed,
            generatorId: 'geo.droites',
            skillId: 'geo.droites.vocabulaire',
            answerKind: 'choice',
            prompt: { text: q.enonce, papier: q.papier, html },
            answer: juste.value,
            choices: finalizeChoices(rng, q.choix, { count: 4 }),
            hints: q.indices,
            explanation: q.explication,
            difficulty: RANG[q.marche] || 1,
            meta: {
                marche: q.marche, traces: q.traces,
                enoncePapier: q.papier, reponse: q.reponsePapier,
                reponseLisible: juste.label,
                theme: q.cle, clef: q.cle
            }
        });
    }
};

/** Les cas de « La Droite Rouge », lisibles dans le réglage. */
export const CAS_ROUGE_LIBELLES = [
    { value: 'perpendiculaire', label: 'La perpendiculaire' },
    { value: 'parallele', label: 'La parallèle' },
    { value: 'mediatrice', label: 'La médiatrice' }
];

export const droiteRougeGenerator = {
    id: 'geo.droite-rouge',
    label: 'La Droite Rouge',
    skills: ['geo.droites.vocabulaire'],
    answerKinds: ['text'],
    params: [{
        id: 'natures', type: 'multiselect', label: 'Ce que peut être la droite rouge',
        default: ['perpendiculaire', 'parallele', 'mediatrice'],
        options: CAS_ROUGE_LIBELLES,
        aide: 'En sixième, on peut garder la médiatrice pour plus tard. La phrase garde toujours '
            + 'ses trois morceaux : sans point, la médiatrice s\'écrit « (rien de plus) ».'
    }],

    generate(params, ctx) {
        const rng = ctx.rng;
        const p = params || {};
        const natures = (Array.isArray(p.natures) && p.natures.length) ? p.natures
            : ['perpendiculaire', 'parallele', 'mediatrice'];
        const permis = CAS_ROUGE.filter(c => natures.includes(c.split('-')[0]));
        const cas = rng.pick(permis.length ? permis : CAS_ROUGE);
        const f = figureRouge(rng, cas);
        const phrase = phraseDe(f.juste);
        const valeur = `${f.juste.nature}|${f.juste.ref}|${f.juste.point}`;
        const enonce = 'Complète la phrase : la droite rouge est…';
        const svg = droitesSvg(f.traces, { aria: 'Une figure avec une droite en rouge' });
        return makeItem({
            seed: rng.seed,
            generatorId: 'geo.droite-rouge',
            skillId: 'geo.droites.vocabulaire',
            answerKind: 'text',
            prompt: { text: enonce, papier: 'La droite en gras est : ………………', html:
                `<div class="game-question">${enonce}</div>${encadrer(svg, 'dr-figure')}` },
            answer: valeur,
            hints: [
                'D\'abord CE QU\'ELLE EST : un petit carré seul → la perpendiculaire ; même pente qu\'une '
                    + 'autre droite → la parallèle ; un carré ET les deux codages du milieu → la médiatrice.',
                'Puis PAR RAPPORT À QUOI : à quelle droite (ou à quel segment) le codage ou la pente la relie-t-elle ?',
                `${phrase}`
            ],
            explanation: f.juste.point === 'rien'
                ? `${phrase} Elle coupe [AB] en son milieu et à angle droit : c'est sa médiatrice — il n'y en a qu'une, rien à ajouter.`
                : `${phrase} Il faut dire le point : sans lui, il y en aurait une infinité. C'est pour cela qu'on dit LA ${f.juste.nature === 'parallele' ? 'parallèle' : 'perpendiculaire'}, et non « une ».`,
            difficulty: f.juste.nature === 'mediatrice' ? 3 : 2,
            meta: {
                phraseRouge: true, juste: f.juste, traces: f.traces,
                // Sur le papier, le rouge est un trait gras : la question le dit ainsi.
                enoncePapier: 'La droite en gras est :', reponse: phrase.replace(/^La droite rouge est /, '').replace(/\.$/, ''),
                reponseLisible: phrase,
                // LA CLEF EST LE CAS, pas la figure : la même phrase ne revient pas
                // tant qu'il reste des cas à voir. L'énoncé, lui, est toujours le même.
                theme: cas, clef: cas
            }
        });
    }
};

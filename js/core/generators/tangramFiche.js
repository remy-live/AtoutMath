// LE TANGRAM SUR LE PAPIER : un carré à découper, puis des silhouettes à remplir.
//
// Rémy : « PDF d'un tangram à découper (avec ou sans couleur) plus les
// silhouettes ». C'est exactement la façon dont le tangram se donne en classe —
// on découpe UNE fois, on garde les sept pièces dans une pochette, et l'on
// ressort les silhouettes à chaque séance. L'écran ne remplace pas le geste de
// tourner une pièce entre ses doigts pour voir si elle rentre.
//
// La première grille de la feuille est TOUJOURS le carré à découper ; les
// suivantes sont les figures, dans l'ordre de difficulté. Un professeur qui
// n'en veut qu'une descend le nombre de grilles ; un professeur qui a déjà fait
// découper n'imprime que des silhouettes en changeant la première grille. Les
// familles, la difficulté et « Commencer à la figure n° » choisissent
// lesquelles : la même classe peut faire une feuille d'animaux, puis une autre.

import { makeItem } from '../items.js';
import { FIGURES, FAMILLES, NIVEAUX, PIECES, boite, contoursVus, piecesVues, figuresPour, nomDansLaPhrase } from '../tangram.js';

const enCouleur = (figure) => piecesVues(figure).map(p => ({
    ...p, couleur: (PIECES.find(x => x.id === p.id) || {}).couleur || '#94a3b8'
}));

export const tangramFicheGenerator = {
    id: 'geo.tangram-fiche',
    label: 'Tangram (fiche)',
    answerKinds: ['numeric'],
    skills: ['geo.aires.tangram'],
    params: [
        {
            id: 'depart', type: 'select', label: 'Première grille', default: 'decouper',
            aide: 'Le carré à découper n\'est utile qu\'une fois : quand la classe a '
                + 'déjà ses pièces, la feuille ne porte que des silhouettes.',
            options: [
                { value: 'decouper', label: 'Le carré à découper, puis les silhouettes' },
                { value: 'silhouettes', label: 'Seulement des silhouettes' }
            ]
        },
        {
            id: 'familles', type: 'multiselect', deroulant: true, tout: 'familles', label: 'Les figures',
            default: ['animaux'],
            aide: 'Coche les familles à imprimer. Elles sortent de la plus facile à la plus '
                + 'difficile.',
            options: FAMILLES.map(f => ({ value: f.id, label: f.nom }))
        },
        {
            id: 'niveaux', type: 'multiselect', deroulant: true, tout: 'difficultés', label: 'Difficulté',
            default: NIVEAUX.map(n => n.id),
            options: NIVEAUX.map(n => ({ value: n.id, label: n.nom }))
        },
        {
            id: 'premiere', type: 'number', label: 'Commencer à la figure n°', default: 1, min: 1, max: FIGURES.length,
            aide: 'Pour une deuxième feuille, continue où la première s\'est arrêtée.'
        },
        {
            id: 'aide', type: 'select', label: 'Ce que montre la figure', default: 'silhouette',
            aide: 'Avec les traits, l\'élève pose chaque pièce sur son dessin : c\'est le bon départ '
                + 'pour ceux qui n\'ont jamais touché un tangram.',
            options: [
                { value: 'silhouette', label: 'La silhouette seule' },
                { value: 'traits', label: 'La silhouette et ses traits de découpe' }
            ]
        },
        {
            // Rémy : « il faut demander si on veut à l'échelle ou non, car
            // parfois la figure ombrée ne permet pas d'accueillir toutes les
            // pièces ». C'était un vrai défaut de géométrie, pas une préférence :
            // chaque silhouette était agrandie pour remplir SON bloc, donc deux
            // figures de la même feuille n'étaient pas au même millimètre. Les
            // pièces découpées dans le carré ne pouvaient alors couvrir qu'une
            // silhouette sur deux.
            id: 'echelle', type: 'select', label: 'Taille des figures', default: 'commune',
            aide: 'À la même échelle, les pièces du carré remplissent vraiment chaque '
                + 'silhouette — indispensable dès qu\'on découpe. Ajustée, chaque figure remplit '
                + 'son cadre mais ne peut plus être recouverte.',
            options: [
                { value: 'commune', label: 'Toutes à la même échelle (pour découper)' },
                { value: 'ajustee', label: 'Chacune au plus grand dans son cadre' }
            ]
        }
    ],

    generate(params, ctx) {
        const i = Number(ctx && ctx.index) || 0;
        const avecCarre = (params && params.depart) !== 'silhouettes';
        const echelle = (params && params.echelle) === 'ajustee' ? 'ajustee' : 'commune';
        const liste = figuresPour(params || {});
        const commun = echelle === 'commune' ? encombrementMax(liste) : null;
        // La grille 0 porte le carré à découper — sauf si le professeur n'en
        // veut pas.
        if (avecCarre && i === 0) {
            return makeItem({
                seed: (ctx.rng && ctx.rng.seed) || 0,
                generatorId: 'geo.tangram-fiche', skillId: 'geo.aires.tangram',
                answerKind: 'numeric',
                prompt: { text: 'Découpe le carré en sept pièces.', papier: 'Découpe le carré en sept pièces.' },
                answer: 7,
                difficulty: 1,
                meta: {
                    quoi: 'decouper',
                    // Le carré d'origine EST la première figure : ses sept
                    // placements sont les traits de découpe.
                    pieces: enCouleur(FIGURES[0]),
                    boite: boite(FIGURES[0].contours.flat()),
                    echelle, commun,
                    theme: 'decouper'
                }
            });
        }
        const depuis = Math.max(1, Number(params && params.premiere) || 1) - 1;
        const f = liste[(depuis + (avecCarre ? i - 1 : i)) % liste.length];
        const bords = contoursVus(f);
        return makeItem({
            seed: (ctx.rng && ctx.rng.seed) || 0,
            generatorId: 'geo.tangram-fiche', skillId: 'geo.aires.tangram',
            answerKind: 'numeric',
            prompt: { text: `Remplis ${nomDansLaPhrase(f)}.`, papier: `Remplis ${nomDansLaPhrase(f)}.` },
            answer: 7,
            explanation: f.indice,
            difficulty: 1 + f.niveau,
            meta: {
                quoi: 'silhouette', nom: f.nom, indice: f.indice,
                contours: bords, traits: (params && params.aide) === 'traits',
                echelle, commun,
                // Le corrigé montre le découpage : c'est la seule correction
                // possible d'un pavage, et elle ne se devine pas.
                pieces: enCouleur(f),
                boite: boite(bords.flat()),
                theme: f.id
            }
        });
    }
};

/**
 * LE PLUS GRAND ENCOMBREMENT DES FIGURES COCHÉES — et du carré à découper.
 *
 * En échelle commune, c'est lui qui fixe le millimètre : si la figure la plus
 * étalée tient dans son cadre, toutes les autres y tiennent — et elles sont
 * alors au même millimètre les unes que les autres, donc recouvrables par les
 * mêmes pièces.
 */
function encombrementMax(liste) {
    let w = 0, h = 0;
    [FIGURES[0], ...liste].forEach(f => {
        const b = boite(contoursVus(f).flat());
        w = Math.max(w, b.x1 - b.x0);
        h = Math.max(h, b.y1 - b.y0);
    });
    return { w, h };
}

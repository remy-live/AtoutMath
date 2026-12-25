// LA FICHE DES ÉNIGMES SUR FEUILLE — laquelle on imprime.
//
// Le jeu n'a pas de générateur : ses pages sont déjà dessinées. Le papier en demande un, et celui-ci ne fait que CHOISIR. Il ne
// connaît pas la liste (90 Ko, et ce fichier se charge au démarrage) : le titre et la réponse s'ajoutent au moment de dessiner,
// dans js/ui/fiches/enigmeFeuille.js.

import { makeItem } from '../items.js';
import { PAR_DEFAUT, suiteDesFeuilles } from '../enigmes/choix.js';

export const ORDRES = [
    { value: 'suite', label: 'Toutes, à la suite' },
    { value: 'hasard', label: 'Une seule, au hasard pour chacun' }
];

export const enigmeFeuilleFicheGenerator = {
    id: 'logique.enigme-feuille-fiche',
    label: 'Énigmes sur feuille, sur papier',
    skills: ['num.logique.enigme-feuille'],
    answerKinds: ['grid'],
    params: [
        { id: 'feuilles', type: 'enigmes', label: 'Les énigmes', default: PAR_DEFAUT }
    ],
    generate(params, ctx) {
        // SUR LE PAPIER, ON LES IMPRIME TOUTES, dans l'ordre choisi ; au-delà, on recommence (un second jeu pour un second groupe).
        const l = suiteDesFeuilles({ feuilles: params && params.feuilles }), id = l[(ctx.index || 0) % l.length];
        return makeItem({
            seed: ctx.rng.seed, generatorId: 'logique.enigme-feuille-fiche', skillId: 'num.logique.enigme-feuille', answerKind: 'grid',
            prompt: { text: 'Résous l\'énigme de la feuille et écris la réponse dans le cadenas.', html: `<div class="game-question">Énigme ${id}</div>` },
            answer: id, explanation: 'La solution est sur la page corrigée.', difficulty: 2, meta: { enigmeFeuille: id, theme: `enigme-${id}` }
        });
    }
};

// GÉNÉRATEUR DE « L'ARRONDI SUR LA DROITE ».
//
// Rémy : « il faut que visuellement l'élève comprenne ». Tout le dessin et
// tout le calcul vivent dans `core/arrondiDroite.js` ; ici, on choisit la
// marche et l'on range ce que l'écran doit montrer.
//
// LES QUATRE MARCHES SONT CELLES DE SA PHRASE, dans l'ordre :
//   1. voir      « sur l'axe on voit le 2,52 placé entre 2,5 et 2,6 et on
//                  clique sur 2,5 » — la loupe est là, le milieu dessiné ;
//   2. encadrer  « c'est à l'élève d'encadrer le nombre et de placer la
//                  valeur 2,5 et 2,6 puis on lui demande lequel est le plus
//                  proche » — il touche les deux traits sur la droite des
//                  dixièmes, la loupe s'ouvre ensuite ;
//   3. milieu    « en rappelant que à 2,55 on prend 2,6 » — des nombres tout
//                  près du milieu, et pile dessus une fois sur deux ;
//   4. seul      le même geste, sans le milieu dessiné : c'est l'œil qui juge.

import { makeItem } from '../items.js';
import {
    MARCHES_ARRONDI_DROITE, RANGS_DROITE, tirerSurLaDroite, enonceDe, valeurDe,
    indicesDeLaDroite, explicationDe, pourquoiDe, correctionSvg, rappelDuMilieu
} from '../arrondiDroite.js';
import {
    paramMarches, marchesCochees, marcheAuRang, conseilProgression, totalDe
} from '../progression.js';

const SKILL = 'num.arrondi';
const DIFFICULTE = { voir: 1, encadrer: 2, milieu: 2, seul: 3 };

export const arrondiDroiteGenerator = {
    id: 'num.arrondi-droite',
    label: 'L\'arrondi sur la droite graduée',
    skills: [SKILL],
    answerKinds: ['numeric'],
    conseil: (p) => conseilProgression(marchesCochees(p, MARCHES_ARRONDI_DROITE).length),
    params: [
        paramMarches({ marches: MARCHES_ARRONDI_DROITE, mot: 'étape' }),
        {
            id: 'rangs', type: 'multiselect', label: 'Arrondir…',
            default: ['dixieme'],
            options: RANGS_DROITE.map(r => ({ value: r.id, label: r.nom })),
            aide: 'Au dixième, la droite du haut compte les dixièmes et la loupe les centièmes. '
                + 'À l\'unité, elle compte les unités ; au centième, les centièmes.'
        }
    ],

    generate(params, ctx) {
        const rng = ctx.rng;
        const p = params || {};
        const marche = marcheAuRang(ctx.index ?? 0, marchesCochees(params, MARCHES_ARRONDI_DROITE),
            totalDe(ctx, params), params);
        const rangs = Array.isArray(p.rangs) && p.rangs.length ? p.rangs : ['dixieme'];
        const q = tirerSurLaDroite(rng, marche, rangs);
        const enonce = enonceDe(q);
        const juste = valeurDe(q, q.reponse);
        const faux = q.reponse === 'haut' ? 'bas' : 'haut';
        const hints = indicesDeLaDroite(q);
        // À LA MARCHE DU MILIEU, LE RAPPEL EST LE PREMIER INDICE : c'est la
        // règle qu'on vient y apprendre, et Rémy la veut DITE.
        if (marche === 'milieu') hints.unshift(rappelDuMilieu(q));
        return makeItem({
            seed: rng.seed, generatorId: 'num.arrondi-droite', skillId: SKILL,
            answerKind: 'numeric',
            prompt: { text: enonce, papier: enonce, html: `<div class="game-question">${enonce}</div>` },
            answer: juste,
            // LA BORNE FAUSSE SE NOMME : c'est l'autre voisin, et le pourquoi
            // donne les deux distances — exactement ce que le dessin montre.
            diagnostics: [{ value: valeurDe(q, faux), why: pourquoiDe(q) }],
            hints,
            explanation: `${explicationDe(q)}${q.N === q.milieu ? ` ${rappelDuMilieu(q)}` : ''}`,
            difficulty: DIFFICULTE[marche] || 2,
            meta: {
                arrondiDroite: q,
                marche, titre: (MARCHES_ARRONDI_DROITE.find(m => m.id === marche) || {}).nom,
                reponseLisible: q.reponse === 'haut' ? q.hautTxt : q.basTxt,
                schemaCorrection: correctionSvg(q),
                // LA CLEF EST LE NOMBRE : il ne revient pas deux fois dans la série.
                clef: `${q.rang}-${q.N}`
            }
        });
    }
};

// L'ENQUÊTE SUR LE PAPIER — le plan, les indices, et la place pour déduire.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, dans sa revue du catalogue : l'Enquête n'avait pas de version imprimée.
// C'est pourtant l'exercice de la série qui se prête le mieux au papier — on
// relit les indices dix fois, on barre, on écrit un prénom au crayon dans une
// case et on l'efface. À l'écran, on clique et le logiciel refuse ; sur une
// feuille, on RATURE, et la rature est une trace du raisonnement.
//
// C'EST UN GÉNÉRATEUR À PART (`printGeneratorId`) parce que le jeu n'existe
// qu'à l'écran : il n'a pas de générateur du tout, il a une activité. Comme la
// balance et comme les Serpents.
//
// ── CE QUE LA FEUILLE DOIT PORTER, ET QU'UN ÉCRAN DONNE AUTREMENT ─────────
//
// À l'écran, les lieux sont des aplats de couleur et le survol dit leur nom.
// Sur le papier il faut que le plan se lise sans couleur et sans survol : les
// zones sont donc SÉPARÉES PAR UN TRAIT ÉPAIS et chacune porte son nom écrit.
// C'est le même calcul de contour que pour les Serpents — les bords extérieurs
// d'une zone, jamais ses bords intérieurs —, et c'est pour cela qu'il est
// partagé plutôt que réécrit.
//
// ── LES MEUBLES SONT ÉCRITS, PAS DESSINÉS ─────────────────────────────────
//
// Depuis le 13 décembre, chaque suspect a UN indice qui parle du décor (« sur
// un banc », « à côté d'une plante »). Sur une feuille en noir et blanc, le
// meuble est un cadre avec son nom ; grisé quand on ne peut pas s'y tenir. Les
// fenêtres sont un double trait sur le mur. Le corrigé marque d'une étoile la
// case de l'objet.

import { makeItem } from '../items.js';
import {
    genererEnquete, phrasesDesIndices, lHistoire, lieuDe, MEUBLES, scenesDuNiveau
} from '../enquete.js';
import { caseDeLEtiquette } from '../enqueteDessin.js';
import { contourDuSerpent } from './serpentsFiche.js';

const SKILL = 'num.logique.enquete';

/**
 * LES ZONES DU PLAN, chacune avec son nom et son contour.
 *
 * Le plan d'une scène est une suite de chaînes — « CCP », « HHP »… — où chaque
 * lettre nomme un lieu. Deux cases portant la même lettre sont le même lieu, et
 * elles se touchent : la zone est donc un bloc de cases, exactement comme un
 * serpent, et son contour se calcule de la même façon.
 *
 * ON RÉEMPLOIE `contourDuSerpent` PLUTÔT QUE D'EN ÉCRIRE UN SECOND. Les deux
 * feuilles tracent le même objet — le bord extérieur d'un groupe de cases — et
 * deux descriptions de la même chose divergent au premier réglage. C'est la
 * leçon que ce dépôt a payée trois fois sur le radical.
 */
export function zonesDuPlan(scene) {
    const n = scene.taille;
    const parLettre = new Map();
    for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
            const L = scene.plan[r][c];
            if (!parLettre.has(L)) parLettre.set(L, []);
            parLettre.get(L).push(r * n + c);
        }
    }
    return [...parLettre].map(([lettre, cases]) => ({
        lettre,
        nom: scene.lieux[lettre],
        cases,
        contour: contourDuSerpent(cases, n, n),
        // L'ÉTIQUETTE VA DANS LA PREMIÈRE CASE SANS MEUBLE de la pièce — la
        // même que sur l'écran. Un nom posé au centre d'une pièce en L tombe
        // hors d'elle ; posé sur une de ses cases libres, il est dedans et ne
        // recouvre pas le meuble qu'un indice cite.
        ancre: (() => { const p = caseDeLEtiquette(scene, lettre); return p.r * n + p.c; })()
    }));
}

export const enqueteFicheGenerator = {
    id: 'logique.enquete-fiche',
    label: "L'Enquête (fiche)",
    skills: [SKILL],
    answerKinds: ['grid'],
    params: [],

    generate(params, ctx) {
        const rng = ctx.rng;
        const niveau = Math.min(3, Math.max(1, Number((params || {}).niveau) || 1));
        // LES SCÈNES TOURNENT D'UNE ENQUÊTE À L'AUTRE. Tirées au sort, trois
        // des quatre enquêtes d'une feuille étaient la salle de sciences
        // (regardé sur le PDF du 13 décembre) : la même pièce trois fois, c'est
        // une feuille qui a l'air de se répéter. Le point de départ vient de
        // la graine, pour que deux feuilles ne commencent pas pareil.
        //
        // ET LA ROTATION NE TOURNAIT PAS (14 décembre). La feuille donne à
        // chaque enquête une graine NEUVE : le « point de départ » changeait
        // donc à chaque bloc, et l'index n'y ajoutait plus rien — mesuré sur
        // une feuille de six : le musée trois fois de suite. On lit plutôt ce
        // que la feuille a DÉJÀ tiré (`themesExclus`, la scène de chaque bloc
        // précédent, voir `meta.theme`) et l'on prend une scène qui n'a pas
        // encore servi ; une fois toutes servies, la moins servie.
        const liste = scenesDuNiveau(niveau);
        const deja = (ctx && ctx.themesExclus) || [];
        const fois = (sc) => deja.filter(t => t === sc.id).length;
        const moins = Math.min(...liste.map(fois));
        const scene = rng.pick(liste.filter(sc => fois(sc) === moins));
        const e = genererEnquete({ rng, niveau, scene });
        const n = e.scene.taille;
        const question = lHistoire(e) + ' Qui est-ce ?';

        return makeItem({
            seed: rng.seed,
            generatorId: 'logique.enquete-fiche',
            skillId: SKILL,
            answerKind: 'grid',
            prompt: {
                text: question,
                papier: question
            },
            answer: e.noms[e.coupable],
            hints: [
                'Commence par l\'indice qui laisse le moins de cases : une seule fenêtre, '
                    + 'un seul tapis… il place quelqu\'un tout de suite.',
                'Deux personnes ne sont jamais sur la même rangée ni sur la même '
                    + 'colonne : chaque prénom placé en barre une entière.'
            ],
            // « SEUL » S'ACCORDERAIT : la phrase sert des prénoms des deux genres.
            explanation: `Personne d'autre que ${e.noms[e.coupable]} n'était dans `
                + `${e.scene.lieux[e.lieuDeLObjet]}.`,
            difficulty: Math.min(5, 1 + niveau),
            meta: {
                taille: n,
                titre: e.scene.titre,
                // LA SCÈNE, pour que la feuille pose le dessin du jeu.
                sceneId: e.scene.id,
                theme: e.scene.id,
                question,
                indices: phrasesDesIndices(e),
                zones: zonesDuPlan(e.scene),
                // LES MEUBLES, avec leur nom court (« banc », « fontaine à
                // eau ») : la feuille est en noir et blanc, elle les ÉCRIT.
                reperes: e.scene.meubles.map(x => ({
                    cases: x.cases, case: x.cases[0], bloque: MEUBLES[x.m].bloque,
                    nom: MEUBLES[x.m].un.replace(/^(une?|l')\s*/, '')
                })),
                fenetres: e.scene.fenetres || [],
                objet: e.objet,
                caseObjet: e.caseObjet,
                noms: e.noms,
                // La solution, UNE CASE PAR PRÉNOM, dans l'ordre des prénoms.
                solution: e.solution.map((cell, k) => ({
                    nom: e.noms[k], r: cell.r, c: cell.c,
                    lieu: e.scene.lieux[lieuDe(e.scene, cell)]
                })),
                coupable: e.noms[e.coupable],
                lieuDeLObjet: e.scene.lieux[e.lieuDeLObjet],
                niveau
            }
        });
    }
};

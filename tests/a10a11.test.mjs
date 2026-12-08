// A10 ET A11 — deux idées de l'audit de décembre, accordées par Rémy le 8 décembre.
//
// Rémy : « ok pour A10 et A12 oui » (lu A11 : il n'y a pas d'A12), puis « et
// tjs les fractions en colonne ».
//
//   · A10 : le premier indice de « Le résultat de 4 + 2 s'appelle… » disait
//     « Le signe est + : quelle opération est-ce ? » — l'élève pensait « une
//     addition », c'est-à-dire le piège même que la question vise.
//   · A11 : les dominos écrivaient leurs réponses brutes. MESURÉ à l'écran :
//     « -8.8 » à côté de « (−7,7) + (−1,1) », et « 3|7 » — le tuyau des
//     réponses à deux cases — sur les dominos de fractions, dont les questions
//     étaient en plus à plat (« 3/8 + 5/8 »).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import '../js/core/activities/index.js';
import { makeRng } from '../js/core/ids.js';
import { vocabulaireGenerator as V } from '../js/core/generators/vocabulaire.js';
import { reponseDeDomino, chaineDepuisGenerateur } from '../js/core/generators/dominos.js';
import { ajusterAuCarre, insecable } from '../js/core/dominos.js';

const lire = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('A10 : LE PREMIER INDICE NOMME LE PIÈGE AU LIEU D\'Y CONDUIRE', () => {
    let vus = 0;
    for (let i = 0; i < 40; i++) {
        const it = V.generate({ volets: ['resultat'] }, { rng: makeRng(`a10-${i}`), index: i, total: 40 });
        if (!/s'appelle/.test(it.prompt.text)) continue;
        vus++;
        const h = it.hints[0];
        assert.doesNotMatch(h, /quelle opération/i, h);
        // IL NE NOMME PAS L'OPÉRATION : la nommer, c'est souffler le leurre.
        assert.doesNotMatch(h, /\b(une addition|une soustraction|une multiplication|une division)\b/i, h);
        assert.match(h, /RÉSULTAT/);
    }
    assert.ok(vus > 10, `${vus} questions « s'appelle… » seulement`);
});

test('A11 : UNE RÉPONSE DE DOMINO S\'ÉCRIT À LA FRANÇAISE', () => {
    assert.equal(reponseDeDomino('-8.8'), '−8,8');
    assert.equal(reponseDeDomino('7.8'), '7,8');
    assert.equal(reponseDeDomino('-12'), '−12');
    assert.equal(reponseDeDomino('3|7'), '3/7', 'une fraction, pas un tuyau');
    assert.equal(reponseDeDomino('0,49'), '0,49');
    assert.equal(reponseDeDomino('12'), '12');
});

test('A11 : SUR TOUTE UNE CHAÎNE, NI POINT ANGLAIS, NI TRAIT D\'UNION, NI TUYAU', () => {
    for (const source of ['num.relatifs.addition', 'frac.add', 'num.parties', 'num.conversion']) {
        for (let i = 0; i < 6; i++) {
            const chaine = chaineDepuisGenerateur(source, {}, 8, makeRng(`a11-${source}-${i}`));
            for (const p of chaine.pieces) {
                for (const d of p.demis) {
                    if (d.type !== 'reponse') continue;
                    assert.doesNotMatch(d.texte, /\|/, `${source} : « ${d.texte} »`);
                    assert.doesNotMatch(d.texte, /\d\.\d/, `${source} : « ${d.texte} »`);
                    assert.doesNotMatch(d.texte, /(^|[\s(])-\d/, `${source} : « ${d.texte} »`);
                }
            }
        }
    }
});

test('« ET TOUJOURS LES FRACTIONS EN COLONNE » : la pièce et l\'aide passent par afficherEnColonnes', () => {
    const jeu = sansCommentaires(lire('js/games/dominos.js'));
    const i = jeu.indexOf('demiHtml(piece, cote, retourne, taille)');
    const demi = jeu.slice(i, jeu.indexOf('\n    }', i));
    assert.match(demi, /afficherEnColonnes\(texte\)/);
    assert.doesNotMatch(demi, /echapper\(texte\)/, 'la moitié s\'écrivait à plat');
    assert.match(jeu, /this\.note\(afficherEnColonnes\(direJoint\(/);
});

test('UNE FRACTION EN COLONNES SE MESURE SUR DEUX ÉTAGES — à l\'écran seulement', () => {
    // MESURÉ : mesurées à plat puis dessinées en colonnes, huit moitiés sur
    // dix-huit débordaient de leur case.
    // Deux fractions en colonnes s'écrivent PLUS PETIT qu'à plat : c'est ce
    // qui a ramené les débordements de huit à zéro. (« Tenir sur deux
    // étages » ne suffisait pas comme garde : 0,34 le satisfait aussi, et
    // c'est la taille qui débordait — vu par epreuveTombe.)
    for (const brut of ['1/7 + 6/7', '3/8 + 5/8', '3/11 + 4/11']) {
        const t = insecable(brut);
        const ecran = ajusterAuCarre(t, { colonnes: true }), plat = ajusterAuCarre(t);
        assert.ok(ecran < plat, `${brut} : ${ecran} en colonnes, ${plat} à plat`);
    }
    // UN TEXTE SANS FRACTION n'est pas touché par l'option.
    assert.equal(ajusterAuCarre('0,49', { colonnes: true }), ajusterAuCarre('0,49'));
    // LA FICHE IMPRIMÉE écrit encore à plat : elle ne demande pas l'option.
    const fiche = sansCommentaires(lire('js/ui/fiches/grilles.js'));
    assert.match(fiche, /cote \* ajusterAuCarre\(insecable\(texte\)\)\)/);
    const jeu = sansCommentaires(lire('js/games/dominos.js'));
    assert.match(jeu, /ajusterAuCarre\(texte, \{ colonnes: true \}\)/);
});

// LES CENT ÉNIGMES DE MAMIE JO — ce qui rendrait une page impossible à jouer, une fois imprimée (remarque 270).
//
// RÉMY, 25 décembre : « tu m'en refais 100 nouvelles très progressive avec plein de concepts d'énigmes, de tout ce qui est à tracer,
// relier, plier (ce sera à part), décripter », puis « je préfère qu'on ne plie pas ». Un lieu, c'est neuf morceaux de phrase, et la
// phrase sert à la dixième page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { lesPages, svg } from '../tools/enigmes/lieux/faire.mjs';
import { etat } from '../tools/enigmes/lieux/kit.mjs';
const RACINE = new URL('../tools/enigmes/lieux/', import.meta.url), LIEUX = readdirSync(RACINE, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name);
const dessin = (q, corrige) => { etat.corrige = corrige; const d = q.dessin(); etat.corrige = false; return d; };
for (const lieu of LIEUX) { const P = await lesPages(lieu), E = P.filter(q => q.n);
    test(`${lieu} : chaque page se résout à partir de ce qui est dessiné`, () => { assert.deepEqual(P.map(q => q.n), P.map((_, i) => i)); for (const q of E) assert.equal(q.verifier(), q.reponse, q.nom); });
    test(`${lieu} : la page de l'élève est vide, celle du professeur est remplie, rien d'illisible`, () => { for (const q of P) { const e = dessin(q, false), c = dessin(q, true); assert.doesNotMatch(svg(e.fond + e.trait + c.trait), /undefined|NaN/, q.nom); assert.ok(c.trait.length > e.trait.length, q.nom + ' : la solution ne s\'écrit pas'); assert.equal(dessin(q, false).trait, e.trait, q.nom + ' : dessiner la solution change la feuille de l\'élève'); } });
    test(`${lieu} : l'ouverture a une place pour chaque lettre de chaque morceau`, async () => { const { MORCEAUX, CLE } = await import(new URL(lieu + '/00.mjs', RACINE)); assert.deepEqual(MORCEAUX, E.slice(0, 9).map(q => q.reponse)); assert.equal(CLE, E[9].reponse); });
    test(`${lieu} : une phrase par page, trois coups de pouce, et de quoi expliquer`, () => { for (const q of E) { assert.equal(q.pouces.length, 3, q.nom); assert.ok(q.solution && q.voir.length && q.materiel && q.maths.length && q.dur >= 1 && q.dur <= 5, q.nom); assert.ok((q.phrase || '').length <= 150, `${q.nom} : ${q.phrase.length} signes`); } });
}

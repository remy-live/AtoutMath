// LES CENT ÉNIGMES DE MAMIE JO — ce qui rendrait une page impossible à jouer, une fois imprimée (remarque 270).
//
// RÉMY, 25 décembre : « tu m'en refais 100 nouvelles très progressive avec plein de concepts d'énigmes, de tout ce qui est à tracer,
// relier, plier (ce sera à part), décripter », puis « je préfère qu'on ne plie pas ». Un lieu, c'est neuf morceaux de phrase, et la
// phrase sert à la dixième page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { lesPages, svg } from '../tools/enigmes/lieux/faire.mjs';
import { LIEUX } from '../tools/enigmes/lieux/lieux.mjs';
import { etat } from '../tools/enigmes/lieux/kit.mjs';
import { OU, pageDe, pagePouces, pageSolution } from '../tools/enigmes/lieux/complet.mjs';
const RACINE = new URL('../tools/enigmes/lieux/', import.meta.url), DOSSIERS = readdirSync(RACINE, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name);
const dessin = (q, corrige) => { etat.corrige = corrige; const d = q.dessin(); etat.corrige = false; return d; };
for (const lieu of DOSSIERS) { const P = await lesPages(lieu), E = P.filter(q => q.n && q.n < 11);
    test(`${lieu} : chaque page se résout à partir de ce qui est dessiné`, () => { assert.deepEqual(P.map(q => q.n), P.map((_, i) => i)); /* la salle des coffres a une page de plus, la lettre de Mamie Jo : elle se lit, elle ne se résout pas */ assert.equal(P.length, lieu === 'coffres' ? 12 : 11, lieu); for (const q of E) assert.equal(q.verifier(), q.reponse, q.nom); });
    test(`${lieu} : la page de l'élève est vide, celle du professeur est remplie, rien d'illisible`, () => { for (const q of P) { const e = dessin(q, false), c = dessin(q, true); assert.doesNotMatch(svg(e.fond + e.trait + c.trait), /undefined|NaN/, q.nom); if (q.n < 11) assert.ok(c.trait.length > e.trait.length, q.nom + ' : la solution ne s\'écrit pas'); assert.equal(dessin(q, false).trait, e.trait, q.nom + ' : dessiner la solution change la feuille de l\'élève'); } });
    test(`${lieu} : les réponses sont celles de la liste des lieux`, () => { const L = LIEUX.find(l => l.dossier === lieu); assert.ok(L, lieu); assert.deepEqual(L.morceaux, E.slice(0, 9).map(q => q.reponse)); assert.equal(L.cle, E[9].reponse); });
    test(`${lieu} : une phrase par page, trois coups de pouce, et de quoi expliquer`, () => { for (const q of E) { assert.equal(q.pouces.length, 3, q.nom); assert.ok(q.solution && q.voir.length && q.materiel && q.maths.length && q.dur >= 1 && q.dur <= 5, q.nom); assert.ok((q.phrase || '').length <= 150, `${q.nom} : ${q.phrase.length} signes`); } });
}
test('les neuf clés, écrites en lignes, peuvent s\'aligner sur la dixième : CONFIANCE', () => { const C = LIEUX.at(-1).cle; assert.equal(LIEUX.length, 10); [...C].forEach((k, i) => assert.ok(LIEUX[i].cle.includes(k), `${LIEUX[i].cle} n'a pas de ${k}`)); });
test('le livre en un seul fichier : chaque partie commence là où finit la précédente', () => { const fin = LIEUX.at(-1); assert.equal(pageDe(LIEUX[0], 0), OU.sommaire + 1);
    /* la lettre de Mamie Jo est la onzième page des coffres, juste avant la page d'arrêt */ assert.equal(pageDe(fin, 11) + 1, OU.stop); assert.equal(OU.stop + 1, OU.pouces); assert.equal(pagePouces(fin) + 1, OU.solutions); assert.equal(pageSolution(fin, 10) + 1, OU.notions); assert.equal(OU.notions + 1, OU.dos); assert.equal(OU.dos % 2, 0, 'le dos du livre est au verso'); });

// LA GALERIE « JEUX DE CLASSE » DU DIRECT — remarque 173.
//
// Rémy, 14 décembre : « on pourrait même regrouper un peu ? », puis « B » —
// les jeux du direct sous un seul onglet, en cartes avec image. Une carte dont
// la photo manque montrerait un cadre gris au milieu de six photos, et
// personne ne le verrait avant de l'ouvrir en classe.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const SRC = sansCommentaires(readFileSync('js/ui/espaceClasses.js', 'utf8'));
const bloc = SRC.slice(SRC.indexOf('const JEUX_DE_CLASSE = ['), SRC.indexOf('];', SRC.indexOf('const JEUX_DE_CLASSE = [')));
const cartes = [...bloc.matchAll(/outil: '(\w+)'(?:, vif: '(\w+)')?, nom: '([^']+)'[^}]*photo: '([\w-]+)'/g)]
    .map(m => ({ outil: m[1], vif: m[2], nom: m[3], photo: m[4] }));

// HUIT DEPUIS LE 16 DÉCEMBRE : le Sprint numérique de Rémy (remarque 206).
test('DIX JEUX DANS LA GALERIE, chacun avec sa photo sur le disque', () => {
    // Le neuvième est Micro Math (21 décembre) : « on peut jouer façon jeu de
    // plateau comme le kart ? ».
    // Le dixième est Le mot secret (24 décembre).
    assert.equal(cartes.length, 10, cartes.map(c => c.nom).join(', '));
    for (const c of cartes) assert.ok(existsSync(`img/jeux/${c.photo}.jpg`), `${c.nom} : img/jeux/${c.photo}.jpg manque`);
});

test('LES TROIS JEUX VIFS ONT CHACUN SA CARTE, et chaque panneau a son ouvreur', () => {
    assert.deepEqual(cartes.filter(c => c.outil === 'vifs').map(c => c.vif).sort(), ['chat', 'pluie', 'ruee']);
    for (const o of ['defi', 'plateau', 'kart', 'star', 'sprint', 'micro', 'secret', 'vifs']) {
        assert.ok(cartes.some(c => c.outil === o), `aucune carte n'ouvre « ${o} »`);
    }
});

test('AUCUN JEU NE PORTE LE NOM D\'UN AUTRE PANNEAU DU DIRECT', () => {
    // Le mot secret s'est d'abord appelé « mot », comme « ✉ Un mot à tous » : le
    // clic sur l'un ouvrait l'autre. Rien n'était cassé, l'écran était faux.
    const i = SRC.indexOf('const PANNEAUX_DU_BANDEAU = {'), bandeau = SRC.slice(i, SRC.indexOf('\n};', i));
    const j = SRC.indexOf('const OUTILS_DE_LHEURE = ['), barre = SRC.slice(j, SRC.indexOf('];', j));
    const pris = [...[...bandeau.matchAll(/^    (\w+): \{/gm)].map(m => m[1]), ...[...barre.matchAll(/\{ cle: '(\w+)'/g)].map(m => m[1])];
    assert.ok(pris.includes('mot') && pris.length > 8, `panneaux lus : ${pris.join(', ')}`);
    for (const c of cartes) assert.ok(!pris.includes(c.outil), `« ${c.nom} » s'ouvre avec « ${c.outil} », déjà pris`);
});

test('LES CINQ ANCIENS ONGLETS DE JEU NE SONT PLUS DANS LA BARRE', () => {
    const barre = SRC.slice(SRC.indexOf('const OUTILS_DE_LHEURE = ['), SRC.indexOf('];', SRC.indexOf('const OUTILS_DE_LHEURE = [')));
    const cles = [...barre.matchAll(/\{ cle: '(\w+)'/g)].map(m => m[1]);
    assert.ok(cles.includes('jeux'));
    for (const o of ['defi', 'plateau', 'kart', 'star', 'vifs']) assert.ok(!cles.includes(o), `l'onglet « ${o} » est revenu`);
    // HUIT DEPUIS LA LIGUE DE LA CLASSE (15 décembre) — qui n'est pas un jeu
    // qu'on lance, et a donc son onglet à elle, hors de la galerie.
    assert.equal(cles.length, 8, cles.join(', '));
});

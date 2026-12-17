// REMARQUE 226 — « Le tri par récent ne fonctionne pas », « certains parcours
// que j'avais supprimés sur un autre poste reviennent ici », et « ce serait bien
// que dans le direct, si un direct est planifié, on puisse le voir ».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './helpers.mjs';
import { reposerUnParcoursSeme } from '../js/core/parcoursSeme.js';
import { direQuand } from '../js/core/direQuand.js';
import { sansCommentaires } from './helpers.mjs';

const lire = (f) => sansCommentaires(readFileSync(new URL('../' + f, import.meta.url), 'utf8'));

test('« TOUT SUR PAPIER », RECALCULÉ AU DÉMARRAGE, GARDE SA DATE (il remontait toujours en tête)', () => {
    let maj = null;
    const faux = {
        teacherPaths: [{ id: 'tsp', name: 'Tout sur papier (3 exercices)', data: { semence: 'papier' }, timestamp: 1000 }],
        updateTeacherPath(id, nom, data, o) { maj = o; },
        saveTeacherPath() { throw new Error('ne doit pas recréer'); }
    };
    reposerUnParcoursSeme(faux, { semence: 'papier', parcours: { name: 'Tout sur papier (4 exercices)', steps: [] }, motifHistorique: /^Tout sur papier/ });
    assert.deepEqual(maj, { garderLaDate: true });
    const state = lire('js/core/state.js');
    assert.match(state, /updateTeacherPath\(id, name, pathData, \{ garderLaDate = false \} = \{\}\)/);
    assert.match(state, /if \(!garderLaDate\) p\.timestamp = Date\.now\(\);/);
});

test('UN PARCOURS REDESCENDU DU SERVEUR PREND LA DATE DU SERVEUR, jamais l’heure du chargement', () => {
    const src = lire('js/core/parcoursServeur.js');
    assert.match(src, /timestamp: brut\.timestamp \|\| instantDe\(ligne\.updated_at\) \|\| Date\.now\(\)/);
});

test('CE QUI A ÉTÉ EFFACÉ AILLEURS S’OUBLIE ICI — seulement ce que ce poste avait déjà échangé', () => {
    const src = lire('js/core/parcoursServeur.js');
    const i = src.indexOf('let effaces = 0;');
    const bloc = src.slice(i, src.indexOf('const rangDe', i));
    assert.match(bloc, /if \(vivants\.size\) \{/, 'une liste vide au serveur ne prouve rien');
    assert.match(bloc, /!dejaMonte\.has\(p\.id\)/, 'un parcours jamais monté n’est pas touché');
    assert.match(bloc, /vivants\.has\(p\.id\) \|\| aLaCorbeille\.has\(p\.id\)/);
    assert.match(bloc, /state\.removeTeacherPath\(p\.id\);/);
    assert.match(src, /if \(jetes \|\| effaces\) await globalStore\.set\(CLE_MONTEE/);
});

test('LE DIRECT PROGRAMMÉ VOYAGE AVEC LA CLASSE ET SE DIT AUX QUATRE ENDROITS', () => {
    const api = readFileSync(new URL('../api/index.php', import.meta.url), 'utf8');
    assert.match(api, /'programme' => \(!empty\(\$classe\['programme_path_id'\]\) && \(int\) \(\$classe\['programme_des'\] \?\? 0\) > time\(\)\)/);
    assert.match(readFileSync(new URL('../api/lib/seance.php', import.meta.url), 'utf8'), /function programmeDeLaClasse\(array \$classe\): \?array/);
    const ec = lire('js/ui/espaceClasses.js');
    assert.ok((ec.match(/direLeProgramme\(programmeDe\(/g) || []).length >= 4, 'bandeau, rien en direct, séances, carte');
    assert.match(ec, /if \(!p \|\| !p\.des \|\| p\.des \* 1000 <= Date\.now\(\)\) return null;/, 'une heure passée ne se dit plus');
});

test('« DEMAIN À 8 H 30 »', () => {
    const maintenant = new Date(2026, 11, 17, 15, 0).getTime();
    const demain = new Date(2026, 11, 18, 8, 30).getTime() / 1000;
    assert.equal(direQuand(demain, maintenant), 'demain à 8 h 30');
    assert.equal(direQuand(new Date(2026, 11, 17, 16, 0).getTime() / 1000, maintenant), "aujourd'hui à 16 h");
});

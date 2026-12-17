// REMARQUE 227 — « un élève test par classe, la possibilité de voir ce que voit
// l'élève d'une classe […] ça peut s'ouvrir en popup ou en plein écran », puis
// « une sorte d'écran virtuel qui se met au-dessus et qu'on peut redimensionner
// et qui peut rester sur l'écran ». Au direct : « Oui, marqué « test » ».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './helpers.mjs';
import { sansCommentaires } from './helpers.mjs';
import { rangementPrefixe } from '../js/core/espaceEleveTest.js';

const brut = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const lire = (f) => sansCommentaires(brut(f));

function fauxStorage() {
    const m = new Map();
    return {
        getItem: (k) => (m.has(k) ? m.get(k) : null),
        setItem: (k, v) => m.set(k, String(v)),
        removeItem: (k) => m.delete(k),
        key: (i) => [...m.keys()][i] ?? null,
        get length() { return m.size; },
        _m: m
    };
}

test('LE RANGEMENT DE L\'ÉLÈVE TEST ne lit ni n\'efface celui du professeur', () => {
    const base = fauxStorage();
    base.setItem('jeton', 'PROF');
    base.setItem('reglage', 'x');
    const r = rangementPrefixe(base, 'eleveTest-c1:');
    assert.equal(r.getItem('jeton'), null, 'il ne voit pas le jeton du professeur');
    r.setItem('jeton', 'ELEVE');
    assert.equal(base.getItem('jeton'), 'PROF', 'le jeton du professeur reste');
    assert.equal(r.getItem('jeton'), 'ELEVE');
    assert.equal(r.length, 1);
    assert.equal(r.key(0), 'jeton');
    r.clear();
    assert.equal(r.length, 0);
    assert.equal(base.getItem('jeton'), 'PROF', 'clear() n\'efface que les clés de l\'élève test');
    assert.equal(base.getItem('reglage'), 'x');
});

test('L\'ESPACE DE TEST se pose AVANT tout autre module (premier import d\'app.js)', () => {
    const src = lire('js/app.js');
    const imports = [...src.matchAll(/^import\s.*?from\s+'([^']+)'/gm)].map(m => m[1]);
    assert.equal(imports[0], './core/espaceEleveTest.js', 'premier import : ' + imports[0]);
    assert.match(src, /connecterLEleveTest\(\)/);
});

test('le magasin et le canal du journal portent le préfixe de l\'élève test', () => {
    assert.match(lire('js/core/store.js'), /__ATOUTMATH_PREFIXE/);
    assert.match(lire('js/core/journal.js'), /BroadcastChannel\(\s*pre\s*\+\s*'atoutmath-journal'\)/);
    assert.match(lire('js/core/espaceEleveTest.js'), /lf\.clear\s*=/, 'localforage.clear ne vide que l\'élève test');
});

test('LE SERVEUR : un élève test par classe, refait à chaque billet, remis à zéro', () => {
    const api = lire('api/index.php');
    assert.match(lire('api/lib/schema.php'), /est_test/);
    assert.match(api, /\$action === 'eleveTest'/);
    assert.match(api, /WHERE class_id = \? AND est_test = 1/);
    assert.match(api, /'test' => !empty\(\$e\['est_test'\]\)/, 'le direct le marque « test »');
});

test('L\'ÉLÈVE TEST NE COMPTE NULLE PART : effectif, ligue, cartes, équipes, codes refaits', () => {
    const api = lire('api/index.php');
    assert.ok((api.match(/est_test = 0/g) || []).length >= 5, 'index.php l\'écarte de ses comptes');
    const eleves = lire('api/lib/eleves.php');
    assert.match(eleves, /function elevesDeLaClasse\(string \$classeId, bool \$avecTest = false\)/);
    assert.ok((eleves.match(/est_test = 0/g) || []).length >= 3);
    for (const f of ['api/lib/ligue.php', 'api/lib/cartes.php', 'api/lib/seance.php']) {
        assert.match(lire(f), /est_test = 0/, f);
    }
});

test('LE DIRECT met l\'élève test à part (compté nulle part, montré en dernier)', () => {
    assert.match(lire('js/core/espaceProf.js'), /d\.eleves = d\.eleves\.filter\(e => !\(e && e\.test\)\)/);
    const ec = lire('js/ui/espaceClasses.js');
    assert.match(ec, /class="ec-test"/);
    assert.match(ec, /vue\.direct\.eleveTest/);
});

test('« VOIR COMME UN ÉLÈVE » : le crochet est dans l\'aiguillage des clics, trois façons de l\'ouvrir', () => {
    const ec = lire('js/ui/espaceClasses.js');
    assert.match(ec, /closest\([^)]*\[data-eleve-test\]/, 'le crochet doit être aiguillé');
    for (const m of ['flottant', 'plein', 'fenetre', 'remettre']) {
        assert.match(ec, new RegExp(`data-eleve-test="${m}"`), m);
    }
    const ecran = lire('js/ui/ecranEleveTest.js');
    assert.match(ecran, /rendreDeplacable/, 'l\'écran flottant se déplace');
    assert.match(ecran, /ResizeObserver/, 'sa taille se retient');
    assert.match(ecran, /window\.open\('about:blank'/, 'la fenêtre s\'ouvre AVANT l\'attente du serveur (bloqueur de fenêtres)');
});

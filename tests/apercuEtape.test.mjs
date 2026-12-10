// L'ONGLET « APERÇU » DES RÉGLAGES : OÙ L'ON EN EST, ET LA VRAIE QUESTION —
// remarque 158.
//
// Rémy : « je trouverais cela bien que dans l'aperçu, on voie où on en est et
// que ça montre le bon aperçu avec la bonne question », puis, devant trois
// maquettes : « Maquette A sans hésitation » — la grille de l'onglet Réglages,
// en petit, au-dessus de l'élève.
//
// Le parcours d'un professeur, seize questions une à une, au téléphone et au
// poste, est mesuré dans tools/apercuEtape.mjs ; ici, les règles.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import '../js/core/activities/index.js';
import { getExerciseById } from '../js/data/catalog.js';
import { grilleDeLApercu } from '../js/games/configUI.js';

const cles = (g) => g.colonnes.map(c => c.cle || '·').join('');
const PY = getExerciseById('geo-pythagore');
const marches = { marches: ['1', '2', '3', '4'] };

test('LA GRILLE DE L\'APERÇU EST CELLE DES RÉGLAGES : marches, et la forme de chaque question', () => {
    const defini = grilleDeLApercu(PY, { ...PY.params, ...marches, repartition: '1:2,2:4,1:k', frisesMarches: '4=4:k' }, 16);
    assert.deepEqual(defini.marches.map(m => [m.id, m.de, m.a]), [['1', 1, 4], ['2', 5, 8], ['3', 9, 12], ['4', 13, 16]]);
    assert.match(defini.marches[2].nom, /^3\. /, 'chaque marche porte son nom');
    // « Je définis » : la frise commune dans la 3, la sienne dans la 4.
    assert.equal(cles(defini), '········244kkkkk');
    // « S'adapte » : l'élève qui réussit tout du premier coup.
    assert.equal(cles(grilleDeLApercu(PY, { ...PY.params, ...marches }, 16)), '········244k244k');
    assert.equal(defini.aide, true);
});

test('SANS AIDE QUI SE RÈGLE, la grille ne dit que les questions', () => {
    const exo = getExerciseById('num-lettres');
    const g = grilleDeLApercu(exo, { ...exo.params }, 10);
    assert.equal(g.aide, false);
    assert.equal(g.colonnes.length, 10);
    assert.ok(g.colonnes.every(c => c.cle === null));
    const RE = sansCommentaires(readFileSync('js/ui/reglagesEtape.js', 'utf8'));
    assert.match(RE, /const vide = g\.aide \? 're-ou-q--sans' : 're-ou-q--unie';/,
        'unie, et non hachurée comme « pas de QCM »');
});

const RE = sansCommentaires(readFileSync('js/ui/reglagesEtape.js', 'utf8'));
const corps = (debut) => {
    const i = RE.indexOf(debut);
    assert.ok(i >= 0, `« ${debut} » introuvable`);
    return RE.slice(i, RE.indexOf('\n    };\n', i));
};

test('L\'APERÇU POSE LA FORME QUE LA GRILLE ANNONCE, à ce rang-là', () => {
    // MESURÉ AVANT : une session d'aperçu entre au rang `depuis` avec un
    // escalier neuf ; elle aurait reposé deux propositions là où la grille, qui
    // rejoue l'élève depuis la première question, en annonce quatre.
    const monter = corps('const monterApercu = () => {');
    assert.match(monter, /const g = grilleIci\(\);/);
    assert.match(monter, /const col = g && g\.aide \? g\.colonnes\[rang\] : null;/);
    assert.match(monter, /const pourLApercu = col && col\.cle\s*\n\s*\? \{/,
        'imposée dès que la grille a une forme à ce rang');
    assert.match(monter, /repartition: `\$\{total\}:\$\{col\.cle\}`, frise: 'exercice', frisesMarches: ''/);
    assert.match(monter, /launchPreview\(exo, toile, pourLApercu,/);
    assert.match(monter, /depuis: rang, nbItems: total/);
});

test('LA GRILLE DIT OÙ L\'ON EST : la case regardée porte aria-current, et se touche', () => {
    assert.match(RE, /data-ou-q="\$\{c\.r\}"[\s\S]{0,80}aria-current="\$\{c\.r === r\}"/);
    assert.match(RE, /data-ou-marche="\$\{esc\(m\.id\)\}" data-de="\$\{m\.de\}"/);
    const dire = corps('const direOuLOnEst = (g, r) => {');
    assert.match(dire, /ouEl\.innerHTML = grilleHtml\(g, r \+ 1\);/);
    assert.match(dire, /Question \$\{r \+ 1\} sur \$\{total\}/);
    assert.match(dire, /nomDeForme\(col\.cle\)/, 'et la forme, en deux mots');
});

test('L\'ÉLÈVE EN ENTIER : on déroule ce qui défile avant de mesurer', () => {
    // MESURÉ AVANT, à 390 px : les deux propositions de l'égalité ne se
    // voyaient pas (0 sur 2) — coupées par la boîte qui défile du jeu.
    const monter = corps('const monterApercu = () => {');
    assert.match(monter, /ajuster: \(proche\) => adapterAuContenu\(deroulerLesDefilants\(toile\), \{/);
    const f = RE.slice(RE.indexOf('function deroulerLesDefilants('), RE.indexOf('\n}\n', RE.indexOf('function deroulerLesDefilants(')));
    assert.match(f, /e\.scrollHeight <= e\.clientHeight \+ 2/, 'seules les boîtes qui ont plus à montrer');
    assert.match(f, /e\.style\.overflowY = 'visible';/);
});

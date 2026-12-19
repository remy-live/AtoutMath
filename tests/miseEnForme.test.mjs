// LA LIGNE SIMPLE DU MOT ET SA FENÊTRE « METTRE EN FORME » (remarque 237).
// Rémy : « pour tout ce qui est mise en forme il faut ouvrir qqch non ? là une
// simple ligne c'est bien », puis « 2B ». Mesuré au navigateur par
// tools/sondeMiseEnForme.mjs ; ici, les règles qui la gardent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const B = sansCommentaires(readFileSync(new URL('../js/ui/builder.js', import.meta.url), 'utf8'));
const corps = (debut) => { const i = B.indexOf(debut); assert.ok(i > 0, debut); return B.slice(i, B.indexOf('\n}\n', i)); };
const ligne = () => { const i = B.indexOf("row.classList.add('path-step--mot');"); return B.slice(i, B.indexOf('return row;', i)); };

test('LA LIGNE DU MOT EST SIMPLE : un champ, son rendu, « ✎ Mise en forme » — ni titre ni barre', () => {
    const l = ligne();
    assert.match(l, /<input class="path-mot-texte" type="text"/);
    assert.match(l, /class="path-mot-rendu"/);
    assert.match(l, /data-mot-forme/);
    assert.doesNotMatch(l, /path-mot-titre/, 'le titre est revenu dans la ligne');
    assert.doesNotMatch(l, /barreHtml\(\)/, 'la barre est revenue dans la ligne');
});

test('UN TEXTE SUR PLUSIEURS LIGNES NE PASSE PAS PAR LE CHAMP D\'UNE LIGNE (il y perdrait ses retours)', () => {
    const l = ligne();
    assert.match(l, /row\._ecrire = \(\) => \{\s*if \(surPlusieursLignes\(\)\) return false;/);
    assert.match(l, /if \(!row\._ecrire\(\)\) ouvrirLaMiseEnForme\(step\.stepId\)/);
    // et le rendu de la ligne garde UNE ligne
    assert.match(l, /messageEnHtml\(\(m\.texte \|\| ''\)\.replace\(\/\\s\*\\n\+\\s\*\/g, ' · '\)\)/);
});

test('LA FENÊTRE A LA BARRE, LE RENDU DE L\'ÉLÈVE, SON DÉCOMPTE, ET N\'ENREGISTRE QU\'À « ENREGISTRER »', () => {
    const f = corps('function ouvrirLaMiseEnForme(stepId) {');
    assert.match(f, /barreHtml\(\)/);
    assert.match(f, /messageEnHtml\(zone\.value\)/);
    assert.match(f, /dureeDeLecture\(`\$\{titre\.value\} \$\{zone\.value\}`\)/);
    const ok = f.indexOf("querySelector('[data-pmf-ok]').onclick");
    assert.ok(ok > 0, 'Enregistrer');
    const avant = f.slice(0, ok);
    assert.doesNotMatch(avant, /autoSavePath\(\)/, 'la fenêtre enregistre avant « Enregistrer »');
    assert.match(f.slice(ok), /makeMessage\(\{ titre: titre\.value, texte: zone\.value \}, \{ stepId \}\);\s*autoSavePath\(\);/);
});

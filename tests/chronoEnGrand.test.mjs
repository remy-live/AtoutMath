// REMARQUE 233 — le compte à rebours et le mot au tableau en grand (lot 3 du
// direct en mode jeu). Maquette B, retenue : « Les outils qui occupent la
// classe plusieurs minutes — le chrono, le tableau — prennent la même grande
// place, avec le même interrupteur. »
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './helpers.mjs';
import { sansCommentaires } from './helpers.mjs';

const lire = (f) => sansCommentaires(readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const SRC = lire('js/ui/espaceClasses.js');
const fonction = (nom) => { const i = SRC.indexOf(`function ${nom}(`); assert.ok(i >= 0, nom); return SRC.slice(i, SRC.indexOf('\n}\n', i)); };

test('UN CHRONO QUI TOURNE MET LE DIRECT SUR LA SCÈNE « CHRONO », ET UN NOUVEAU REMET LE CHOIX À ZÉRO', () => {
    const s = fonction('sceneDuDirect');
    assert.match(s, /if \(chronoQuiTourne\(ch\)\) \{/);
    assert.match(s, /if \(vue\.sceneChrono !== classe\) \{ vue\.sceneChrono = classe; vue\.scene = null; \}/);
    assert.match(s, /return 'chrono'/);
    assert.match(s, /vue\.outil === 'tableau' && vue\.scene !== 'eleves'\) return 'outil'/);
    assert.ok(s.indexOf("return 'jeux'") < s.indexOf("return 'chrono'"), 'les jeux ouverts exprès passent devant');
});

test('L\'INTERRUPTEUR DIT CE QU\'IL MONTRE : JEU, CHRONO OU TABLEAU', () => {
    const b = fonction('basculeDeSceneHtml');
    assert.match(b, /\{ jeu: '🎮 Jeu', chrono: '⏱ Chrono', outil: '📋 Tableau' \}\[grande\]/);
});

test('« +1 MIN » DÉPLACE LA FIN AU SERVEUR, ET L\'ÉCRAN PREND LA RÉPONSE TOUT DE SUITE', () => {
    assert.match(lire('js/core/espaceProf.js'), /action: 'chrono', ajouter: secondes/);
    for (const geste of ['lancerLeChrono(vue.classe.id, min, quoi)', 'arreterLeChrono(vue.classe.id)', 'allongerLeChrono(vue.classe.id, Number(d.chronoPlus) || 0)']) {
        assert.ok(SRC.includes(`await fait(${geste}, prendreLeChrono)`), geste);
    }
    assert.match(fonction('prendreLeChrono'), /vue\.direct\.chrono = r\.chrono/);
    assert.match(SRC, /\[data-chrono-plus\], \[data-chrono-projeter\]/, 'les deux crochets sont dans le répartiteur');
});

test('LES GRANDS CHIFFRES AVANCENT AVEC LE TIC-TAC, ET DISENT CE QUI ARRIVE À ZÉRO', () => {
    const c = fonction('chronoEnGrandHtml');
    assert.match(c, /class="dgr-chiffres ec-chrono-reste/);
    assert.match(c, /ch\.aZero === 'pause'/);
});

test('LE PANNEAU DU CHRONO LIT LE BON CHAMP : « aZero », PAS « quoi »', () => {
    assert.doesNotMatch(fonction('outilChrono'), /ch\.quoi/);
    assert.match(fonction('outilChrono'), /ch\.aZero === 'pause'/);
});

test('LE PLEIN ÉCRAN SE POSE SUR LE CADRE QUE LE BATTEMENT NE REMPLACE PAS', () => {
    assert.match(SRC, /const cadre = el\.closest\('\.ec-rangs'\);[\s\S]{0,200}cadre\.requestFullscreen\(\)/);
});

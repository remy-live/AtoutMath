// LES ÉNIGMES SUR FEUILLE, DANS LE LOGICIEL — remarque 268.
//
// RÉMY : « je peux les choisir dans les réglages où dans l'apercu, j'ai l'énigme, le déroulé et la solution on et on navigue »,
// « l'élève voit la feuille et peut écrire dessus », « li faur bien classer pour pas trop galérer à rechercher ». L'écran se
// mesure au navigateur (tools/sondeEnigmes.mjs) ; ici, ce qui rendrait une page impossible à ouvrir, ou qui la donnerait.

import { sansCommentaires } from './helpers.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { ENIGMES } from '../js/core/enigmes/liste.js';
import { CLASSES, SERIES, THEMES, filtrer, lireChoix, nombreDeFeuilles, suiteDesFeuilles } from '../js/core/enigmes/choix.js';
import { calque, toutes } from '../tools/enigmes/pourLeSite.mjs';
import { readParams } from '../js/games/configUI.js';
import { natureDe } from '../js/core/duree.js';
import { estimerEtape } from '../js/core/dureeParcours.js';
import { getExerciseById } from '../js/data/catalog.js';
import '../js/core/activities/index.js';

const D = new URL('../enigmes/', import.meta.url), lire = (n) => readFileSync(new URL(n, D), 'utf8'), src = (n) => sansCommentaires(readFileSync(new URL('../js/' + n, import.meta.url), 'utf8'));
const textes = (s) => [...s.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1].trim()).filter(Boolean), nu = (s) => s.normalize('NFD').replace(/[\u0300-\u036f\s]/g, '').toUpperCase();
const lettres = (r) => r.replace(/ /g, '');

test('LES PAGES DU SITE SONT CELLES DES OUTILS : une page corrigée et pas refabriquée se voit ici', async () => {
    const L = await toutes(); assert.equal(L.length, 126); assert.deepEqual(ENIGMES.map(e => e.id), L.map(x => x.fiche.id));
    L.forEach(({ svg, sol, fiche }, i) => {
        const q = `${fiche.id} : node tools/enigmes/pourLeSite.mjs --vignettes`; assert.deepEqual({ ...ENIGMES[i], mots: undefined }, { ...fiche, mots: undefined }, q);
        assert.ok(lire(fiche.id + '.svg') === svg, q); assert.ok(lire(fiche.id + '.sol.svg') === sol, q);
    });
});

test('UNE CASE PAR LETTRE, et la feuille de l\'élève ne porte pas la solution', () => {
    for (const e of ENIGMES) {
        const p = lire(e.id + '.svg'), s = lire(e.id + '.sol.svg'), n = lettres(e.reponse).length;
        assert.equal((p.match(/class="rep"/g) || []).length, n, `${e.id} : ${e.reponse}`); assert.doesNotMatch(p, /#c62828[^>]*font-size="7|undefined|NaN|file:/, e.id);
        assert.ok(nu(textes(s).join('')).includes(lettres(e.reponse)), e.id + ' : le calque ne remplit pas le cadenas');
    }
});

test('LE CALQUE GARDE LES GROUPES : une lettre dans une carte tournée reste tournée', () => {
    assert.equal(calque('<svg><g transform="rotate(9)"><rect/></g></svg>', '<svg><g transform="rotate(9)"><rect/><text>A</text></g></svg>'), '<g transform="rotate(9)"><text>A</text></g>');
    // une page qui CHANGE au lieu d'ajouter : tout le dessin corrigé
    assert.equal(calque('<svg><rect fill="a"/></svg>', '<svg><rect fill="b"/></svg>'), '<rect fill="b"/>');
});

test('TOUT CE QU\'UNE PAGE MONTRE EXISTE : sa vignette, ses images ; et les cinquante pages du Mot secret ont la leur', () => {
    for (const e of ENIGMES) { assert.ok(existsSync(new URL(`v/${e.id}.webp`, D)), e.id); for (const [, i] of lire(e.id + '.svg').matchAll(/href="\.\/enigmes\/([^"]+)"/g)) assert.ok(existsSync(new URL(i, D)), `${e.id} : ${i}`); }
    for (let n = 1; n <= 50; n++) assert.ok(existsSync(new URL(`v/s${n}.webp`, D)), 's' + n);
});

test('CHAQUE ÉNIGME EST RANGÉE, et ses coups de pouce ne donnent pas la réponse', () => {
    const T = new Set(THEMES.map(t => t.id));
    for (const e of ENIGMES) {
        assert.ok(e.themes.length && e.themes.every(t => T.has(t)), `${e.id} : aucun tiroir (tools/enigmes/classement.mjs)`); assert.ok(CLASSES.includes(e.niveau), e.id);
        assert.ok(e.pouces.length >= 2, e.id); assert.ok(e.pouces.every(p => p && !nu(p).includes(lettres(e.reponse))), `${e.id} : un coup de pouce dit la réponse`);
        if (e.id[0] === 'd') { assert.equal(e.pouces.length, 3, e.id); assert.equal(e.solution.length, 3, e.id); assert.ok(e.consignes.length === 3 && e.consignes.every(Boolean), e.id); }
        // Rémy, quatre fois : « je ne veux que des fractions en colonnes ». Ici on les dit en mots.
        assert.doesNotMatch([...e.pouces, ...e.solution, ...e.consignes, ...e.maths].join(' '), /\d\/\d/, e.id);
    }
    for (const t of THEMES) assert.ok(filtrer(ENIGMES, { theme: t.id }).length >= 3, t.nom); for (const s of SERIES) assert.equal(filtrer(ENIGMES, { serie: s.id }).length, s.combien);
});

test('CHERCHER : sans accent, au pluriel, deux mots à la fois, et le tout croisé', () => {
    const ids = (f) => filtrer(ENIGMES, f).map(e => e.id);
    assert.ok(ids({ texte: 'Angles' }).includes('d22')); assert.ok(ids({ texte: 'pythagore' }).includes('d15')); assert.ok(ids({ texte: 'symetrie' }).includes('d9')); assert.deepEqual(ids({ texte: 'sapin additionne' }), ['d13']);
    assert.ok(ids({ theme: 'angles', niveau: '5e' }).every(i => ids({ theme: 'angles' }).includes(i))); assert.deepEqual(ids({ texte: 'xyzzy' }), []);
});

test('LE CHOIX VOYAGE EN QUELQUES SIGNES, et une étape compte ce que l\'élève recevra', () => {
    assert.deepEqual(lireChoix('d1, m3,e50 d1 z9 d27 m51 e0'), ['d1', 'm3', 'e50']); assert.deepEqual(lireChoix(undefined), []);
    assert.deepEqual(suiteDesFeuilles({ feuilles: 'd1,m3,e5', ordre: 'suite' }, 1), ['d1', 'm3', 'e5']); assert.deepEqual(suiteDesFeuilles({ feuilles: 'd1,m3,e5', ordre: 'hasard' }, 4), ['m3', 'e5', 'd1']); assert.deepEqual(suiteDesFeuilles({}), ['d1']);
    assert.equal(nombreDeFeuilles({ feuilles: 'd1,m3,e5', ordre: 'suite' }), 3); assert.equal(nombreDeFeuilles({ feuilles: 'd1,m3,e5', ordre: 'hasard' }), 1);
    const champ = { value: 'd2,m4', dataset: { kind: 'enigmes' } }; assert.deepEqual(readParams({ querySelector: () => champ, querySelectorAll: () => [champ] }, [{ id: 'feuilles', type: 'enigmes' }]), { feuilles: 'd2,m4' });
});

test('LA LISTE NE SE CHARGE QU\'À LA DEMANDE : 90 Ko que le démarrage n\'a pas à payer', () => {
    for (const f of ['data/calcul.js', 'games/configUI.js', 'core/generators/enigmeFeuilleFiche.js', 'ui/fiches/enigmeFeuille.js', 'core/enigmes/choix.js']) assert.doesNotMatch(src(f), /^import .*enigmes\/liste\.js/m, f);
});

test('L\'ÉCRAN DE L\'ÉLÈVE : le T à la souris, le crayon au doigt, et la solution avant le compte', () => {
    const m = src('games/enigmeFeuilleMoteur.js');
    assert.match(m, /outil = o\.sansEcrire \? 'main' : souris \? 'texte' : 'crayon'/); assert.match(m, /addEventListener\('keydown', surTouche, true\)/);
    // l'étape se ferme au compte : compter d'abord cacherait la solution que le professeur a demandé de montrer
    assert.match(m, /if \(o\.corrige && !o\.evaluation\) \{ montree = true; poserLaSolution\(\); \} else compter\(\);/); assert.match(m, /arreter: \(\) => \{\s*compter\(\);/);
    assert.match(m, /const sansPouce = \(\) => o\.sansAide \|\| o\.evaluation/);
});

test('TROIS ÉNIGMES NE DURENT PAS TROIS MINUTES : la durée annoncée suit leur nombre', () => {
    const d = (id, n) => estimerEtape({ nature: natureDe(getExerciseById(id)), questions: n });
    assert.ok(d('logi-enigme-feuille', 3).min >= 600); assert.equal(d('logi-enigme-feuille', 3).max, 3 * d('logi-enigme-feuille', 1).max); assert.ok(d('logi-mot-secret', 3).max >= 900);
});

test('LE MOT SECRET SE CHOISIT EN VOYANT SES PAGES', () => {
    const page = getExerciseById('logi-mot-secret').paramSchema.find(p => p.id === 'page'); assert.equal(page.galerie, 'mot-secret'); assert.match(src('games/configUI.js'), /data-galerie=/);
});

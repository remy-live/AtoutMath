// « LE DIRECT » S'ALLUME QUAND UN ÉLÈVE ENTRE.
//
// Rémy : « dès qu'un élève se connecte, l'interface doit être réactive et
// faire apparaitre le bouton direct ». Et : « Je ne mettrai pas mon emploi du
// temps » — la classe montrée est celle où il y a du monde.
//
// Mesuré au navigateur (tools/tmp/sondeDirect.mjs, 1440 / 768 / 390 px) : le
// bouton paraît 1,7 à 2,1 s après l'entrée de l'élève, sans recharger, et son
// clic ouvre le direct de sa classe.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import { libelleDuDirect } from '../js/core/espaceProf.js';

const lire = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('personne en ligne : pas de bouton', () => {
    assert.equal(libelleDuDirect([]), null);
    assert.equal(libelleDuDirect(null), null);
});

test('la classe la plus peuplée est nommée, avec son nombre', () => {
    const l = libelleDuDirect([{ classId: 'a', nom: '4C', enLigne: 14 }]);
    assert.equal(l.classId, 'a');
    assert.equal(l.classe, '4C');
    assert.equal(l.nb, '14');
    assert.match(l.aria, /4C : 14 élèves en ligne/);
});

test('une autre classe en ligne se dit « +1 », au singulier comme au pluriel', () => {
    const l = libelleDuDirect([{ classId: 'a', nom: '4C', enLigne: 3 },
        { classId: 'b', nom: '6B', enLigne: 1 }]);
    assert.equal(l.nb, '3 +1');
    assert.match(l.aria, /et 1 autre classe$/);
    assert.match(libelleDuDirect([{ classId: 'a', nom: '4C', enLigne: 1 }]).aria, /1 élève en ligne/);
});

test('le serveur range les classes, la plus peuplée d\'abord, et oublie les absents', () => {
    const src = sansCommentaires(lire('api/index.php'));
    const i = src.indexOf('function elevesEnLigneParClasse');
    const corps = src.slice(i, src.indexOf('\n}\n', i));
    assert.match(corps, /\$b\['enLigne'\] <=> \$a\['enLigne'\]/);
    assert.match(corps, /\$enLigneSecondes = 90;/, 'la même règle que EN_LIGNE_SECONDES du direct');
    assert.match(corps, /c\.teacher_id = \?/, 'seulement SES classes');
    assert.match(src, /case '\/teacher\/en-ligne': respond\(\['classes' => elevesEnLigneParClasse\(requireTeacher\(\)\)\]\)/);
});

test('le bouton existe, et son clic ouvre la classe en direct, ou l\'écran « Rien en direct »', () => {
    const html = lire('index.html');
    assert.match(html, /id="top-btn-direct" hidden/);
    const b = sansCommentaires(lire('js/ui/builder.js'));
    // TOUJOURS LÀ, VERT S'IL Y A QUELQU'UN ; SINON L'ÉCRAN « RIEN EN DIRECT ».
    // Rémy : « j'aimerai le bouton direct quand même même si il n'y a pas de
    // direct, il n'y a pas de bouton vert, c'est tout ».
    assert.match(b, /ouvrirEspaceClasses\(classeId \? \{ classeId \} : \{ rienEnDirect: true \}\)/);
    assert.match(b, /bouton\.classList\.toggle\('tdir--calme', !l\);/);
    assert.match(b, /initBoutonDirect\(\);/);
    const ec = sansCommentaires(lire('js/ui/espaceClasses.js'));
    assert.match(ec, /export async function ouvrirEspaceClasses\(\{ classeId = null, rienEnDirect = false \} = \{\}\)/);
    assert.match(ec, /el\.dataset\.ouvrir === classeId/);
});

test('« Rien en direct » dit quoi faire, et mène aux séances de chaque classe', () => {
    const ec = sansCommentaires(lire('js/ui/espaceClasses.js'));
    assert.match(ec, /Rien en direct pour l'instant/);
    assert.match(ec, /data-ouvrir="\$\{esc\(c\.id\)\}" data-vers="seances"/);
    assert.match(ec, /vue\.onglet = d\.vers === 'seances' \? 'seances' : 'direct';/);
});

// « AU SECOURS, J'AI EU IP BANNED SUR ATOUT-MATH DE LA PART D'OVH » (Rémy,
// 17 décembre). MESURÉ : 64 appels `/teacher/en-ligne` par minute, direct
// ouvert, au lieu de 4 — l'observateur de <body> relançait la question à
// chaque classe posée. Après : 3 par minute.
test('le bouton « En direct » ne questionne jamais le serveur plus d\'une fois par tour', () => {
    const B2 = readFileSync(new URL('../js/ui/builder.js', import.meta.url), 'utf8');
    const f = B2.slice(B2.indexOf('function initBoutonDirect('), B2.indexOf('function initClassesPanel('));
    assert.match(f, /if \(force !== true && Date\.now\(\) - dernier < DIRECT_TOUTES_LES - 1000\) return;/,
        'le plancher de quinze secondes a disparu');
    assert.match(f, /if \(maintenant === prof\) return;/,
        'l\'observateur de <body> doit ne réagir qu\'au passage en mode professeur');
    assert.ok(!/new MutationObserver\(regarder\)/.test(f), 'un observateur branché tout droit sur `regarder` martèle le serveur');
});

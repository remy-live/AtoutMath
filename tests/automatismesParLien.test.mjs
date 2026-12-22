// LES AUTOMATISMES PAR UN LIEN, LA FEUILLE D'UN SEUL ÉLÈVE, ET LES FONCTIONS.
//
// Rémy, 2 décembre : « il faut que les indices soit visuel et clair et que ca
// puiise rentrer dans les automatismes. J'aimerai bien aussi pouvoir imprimer
// les automatismes et pouvoir les envoyer en lien noté et corrigé si l'élève a
// des difficultés. »
//
// Ce que ces épreuves gardent :
//   · les fonctions linéaires, affines et l'intersection SONT des thèmes
//     d'automatismes, sans déranger les dix thèmes proposés d'office ;
//   · leurs questions portent le dessin de leur correction ;
//   · la feuille d'un élève commence par ce qu'il rate, fait toujours dix, et
//     n'a jamais plus de deux questions d'un même chapitre ;
//   · le lien porte CE sujet, noté sur 10 et corrigé — et pas une boîte à jeux ;
//   · la copie rendue finit la séance (sans quoi la note n'arrive jamais) ;
//   · sur la feuille imprimée, les textes des dessins gardent leur taille.
//
// Le chemin entier — le professeur envoie, l'élève ouvre, la note arrive — est
// mesuré dans un vrai navigateur par tools/sondeLienAutomatismes.mjs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import '../js/core/activities/index.js';
import {
    THEMES, NIVEAUX, themesDuNiveau, themesParDefaut, questionDuTheme, seTape, faireUneEpreuve, sujetDeLEpreuve
} from '../js/core/automatismes.js';
import {
    QUESTIONS, PAR_THEME, elevesPourUneFeuille, composerPourUnEleve, composer, feuille, sujetDesCases
} from '../js/core/compositionAutomatismes.js';
import { Shortcodes } from '../js/core/shortcodes.js';

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const sansCss = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');

// ── LES THÈMES ───────────────────────────────────────────────────────────

test('LES FONCTIONS ENTRENT DANS LES AUTOMATISMES : trois thèmes, aux bons niveaux', () => {
    const de = (id) => THEMES.find(t => t.id === id);
    assert.ok(de('fonctions').exercices.includes('alg-fonction-lectures'), 'lire un tableau, un graphique : avec image et antécédent');
    assert.deepEqual(de('lineaire-affine').exercices, ['alg-fonction-lineaire', 'alg-fonction-affine']);
    assert.deepEqual(de('intersection').exercices, ['alg-fonction-intersection']);
    assert.deepEqual(de('lineaire-affine').niveaux, ['4ème', '3ème']);
    assert.deepEqual(de('intersection').niveaux, ['3ème'], 'l\'intersection de deux droites est de troisième');
    assert.ok(!themesDuNiveau('5ème').some(t => /lineaire|intersection/.test(t.id)));
});

test('CHAQUE NIVEAU GARDE SES DIX THÈMES PROPOSÉS D\'OFFICE : les nouveaux entrent quand on les coche', () => {
    for (const n of NIVEAUX) {
        const dix = themesParDefaut(n);
        assert.equal(dix.length, QUESTIONS, `${n} : ${dix.length} thèmes d'office`);
        assert.ok(!dix.includes('lineaire-affine') && !dix.includes('intersection'), `${n} : un thème neuf s'est imposé`);
    }
});

test('LES TROIS THÈMES DONNENT DES QUESTIONS QUI SE TAPENT, AVEC LE DESSIN DE LEUR CORRECTION', () => {
    for (const niveau of ['4ème', '3ème']) {
        for (const theme of ['fonctions', 'lineaire-affine', 'intersection']) {
            if (!themesDuNiveau(niveau).some(t => t.id === theme)) continue;
            const exos = new Set();
            for (let i = 0; i < 80; i++) {
                const q = questionDuTheme(theme, niveau, `g${i}`, i % 10);
                assert.ok(q, `${theme} en ${niveau} : pas de question à la graine g${i}`);
                assert.ok(seTape(q.item), `${theme} : « ${q.item.prompt.text} » ne se tape pas`);
                exos.add(q.exerciseId);
                if (q.exerciseId.startsWith('alg-fonction-')) {
                    const d = q.item.meta.schemaCorrection;
                    assert.ok(typeof d === 'string' && /^<svg[^>]+class="fd-/.test(d),
                        `${q.exerciseId} (${q.item.meta.marche}) : pas de dessin de correction`);
                    // LE DERNIER DES TROIS INDICES : celui qui montre le geste fini.
                    assert.equal(d, q.item.schemas[q.item.schemas.length - 1]);
                }
            }
            const voulus = THEMES.find(t => t.id === theme).exercices;
            assert.deepEqual([...exos].sort(), [...voulus].sort(), `${theme} en ${niveau} ne tire pas dans tous ses exercices`);
        }
    }
});

// ── LA FEUILLE D'UN ÉLÈVE ────────────────────────────────────────────────

const LIGNES = [
    { studentId: 3, firstName: 'Tom', automatismes: { epreuves: 2, themes: {
        // « Fractions » passe AVANT « Durées » dans la liste des thèmes, et c'est
        // voulu : l'ordre de la feuille ne doit rien à l'ordre de la liste.
        fractions: { posees: 1, justes: 0 }, durees: { posees: 3, justes: 0 }, calcul: { posees: 4, justes: 2 },
        nombres: { posees: 3, justes: 3 }, relatifs: { posees: 2, justes: 1 }, thales: { posees: 2, justes: 0 } } } },
    // PHP rend `[]` pour une table vide : l'élève qui n'a rien rendu.
    { studentId: 4, firstName: 'Léa', automatismes: { epreuves: 0, themes: [] } },
    { firstName: 'sans identifiant' }
];
const REGLAGE = { recentes: 6, themes: { arrondi: '2026-11-01', nombres: '2026-10-01', fractions: '2026-09-10' } };

test('LE MENU « POUR » : chaque élève, ce qu\'on lui a posé, ce qu\'il a à reprendre', () => {
    const e = elevesPourUneFeuille(LIGNES, '6ème');
    assert.deepEqual(e.map(x => x.id), ['3', '4'], 'une ligne sans identifiant ne fait pas un élève');
    // « relatifs » et « thales » ne sont pas de sixième : ils ne comptent pas.
    assert.deepEqual(Object.keys(e[0].cases).sort(), ['calcul', 'durees', 'fractions', 'nombres']);
    assert.equal(e[0].posees, 11);
    assert.equal(e[0].aReprendre, 2, 'fractions et durées, réussis moins d\'une fois sur deux');
    assert.equal(e[1].posees, 0, 'Léa n\'a rien rendu : le menu la nomme, et ne la propose pas');
    assert.equal(elevesPourUneFeuille(LIGNES, '5ème')[0].cases.relatifs.taux, 0.5);
});

test('LA FEUILLE D\'UN ÉLÈVE COMMENCE PAR CE QU\'IL RATE, puis ce qu\'on ne lui a pas posé, puis ce qu\'il réussit', () => {
    const tom = elevesPourUneFeuille(LIGNES, '6ème')[0];
    const c = composerPourUnEleve({ cases: tom.cases, reglage: REGLAGE, niveau: '6ème', graine: 'abc' });
    assert.equal(c.source, 'eleve');
    // ZÉRO SUR TROIS AVANT ZÉRO SUR UN (à réussite égale, le plus posé d'abord),
    // et les deux avant « deux sur quatre » : le moins réussi d'abord.
    assert.deepEqual(c.repris, ['durees', 'fractions', 'calcul']);
    // Puis « arrondi », coché par la classe et jamais posé à Tom ; puis
    // « nombres », qu'il réussit — de quoi finir la feuille sur du solide.
    assert.deepEqual(c.cases.map(x => x.theme),
        ['durees', 'durees', 'fractions', 'fractions', 'calcul', 'calcul', 'arrondi', 'arrondi', 'nombres', 'nombres']);
});

test('ELLE FAIT TOUJOURS DIX, JAMAIS PLUS DE DEUX PAR CHAPITRE, ET CHAQUE QUESTION A SON ÉNONCÉ', () => {
    const cas = [
        { cases: elevesPourUneFeuille(LIGNES, '6ème')[0].cases, reglage: REGLAGE, niveau: '6ème' },
        { cases: {}, reglage: null, niveau: '3ème' },                       // rien de connu, rien de coché
        { cases: { fractions: { posees: 2, justes: 0, taux: 0 } }, reglage: null, niveau: '4ème' }
    ];
    for (const o of cas) {
        for (const graine of ['a', 'b', 'c']) {
            const c = composerPourUnEleve({ ...o, graine });
            assert.equal(c.cases.length, QUESTIONS);
            const parTheme = c.cases.reduce((m, x) => ({ ...m, [x.theme]: (m[x.theme] || 0) + 1 }), {});
            assert.ok(Math.max(...Object.values(parTheme)) <= PAR_THEME, JSON.stringify(parTheme));
            const lignes = feuille(c.cases, o.niveau, graine);
            assert.ok(lignes.every(l => !l.manque && l.texte), 'une question sans énoncé');
            assert.equal(new Set(c.cases.map(x => x.clef)).size, QUESTIONS, 'deux cases portent la même clef');
            const textes = lignes.map(l => `${l.theme}|${l.texte}|${l.reponse}`);
            assert.equal(new Set(textes).size, QUESTIONS, 'deux fois la même question sur la feuille');
        }
    }
});

test('AVEC TROP PEU DE THÈMES POUR DIX À DEUX PAR THÈME, ON TOURNE : la feuille fait quand même dix', () => {
    // Les thèmes de 3e, moins tous sauf trois : on borne la liste par le réglage
    // n'y suffit pas (les thèmes d'office complètent) — on vérifie donc la règle
    // sur la fonction elle-même, avec n plus grand que deux fois les thèmes.
    const tous = themesDuNiveau('6ème').length;
    const c = composerPourUnEleve({ cases: {}, niveau: '6ème', graine: 'z', n: 2 * tous + 3 });
    assert.equal(c.cases.length, 2 * tous + 3);
});

// ── LE LIEN ──────────────────────────────────────────────────────────────

test('LE LIEN PORTE CE SUJET : thèmes, clefs, graine — et une épreuve notée sur 10, corrigée', () => {
    const tom = elevesPourUneFeuille(LIGNES, '6ème')[0];
    const c = composerPourUnEleve({ cases: tom.cases, reglage: REGLAGE, niveau: '6ème', graine: 'abc' });
    const sujet = { niveau: '6ème', graine: 'abc', ...sujetDesCases(c.cases) };
    const seance = faireUneEpreuve({ ...sujet, nom: 'Automatismes 6ème — Tom' });
    const code = Shortcodes.encodePath(seance);
    assert.ok(code, 'la séance ne s\'encode pas');
    const relu = Shortcodes.decodePath(code);
    assert.equal(relu.name, 'Automatismes 6ème — Tom');
    assert.equal(relu.steps.length, 1);
    const o = relu.steps[0].overrides;
    assert.equal(relu.steps[0].exerciseId, 'auto-epreuve');
    assert.deepEqual(o.themes, sujet.themes);
    assert.equal(o.graine, 'abc');
    assert.equal(relu.policy.mode, 'evaluation');
    assert.equal(relu.policy.grading.scale, 10, 'la note est sur 10');
    assert.equal(relu.policy.correction, 'reponse', 'la bonne réponse est donnée à la fin');
    // LES CLEFS FONT LE VOYAGE : sans elles, les deux questions d'un même thème
    // seraient régénérées d'après leur rang — une autre feuille que celle réglée.
    assert.deepEqual(o.clefs, sujet.clefs);
    // ET CE SONT LES MÊMES QUESTIONS, mot pour mot, que sur la fenêtre du professeur.
    const avant = sujetDeLEpreuve(sujet).map(q => q.texte);
    const apres = sujetDeLEpreuve({ niveau: o.niveau, themes: o.themes, clefs: o.clefs, graine: o.graine }).map(q => q.texte);
    assert.equal(avant.length, QUESTIONS);
    assert.deepEqual(apres, avant);
});

test('LA FENÊTRE DE PARTAGE SAIT TAIRE LA BOÎTE À JEUX ET LES RAISONS DU CODE LONG', () => {
    const src = sansCommentaires(lire('js/ui/partagerParcours.js'));
    assert.match(src, /options\.sansBoite \? 'hidden' : ''/, 'la case « boîte à jeux » n\'est pas cachée');
    assert.match(src, /options\.sansRaisons \? \[\] : Shortcodes\.raisonsDuCodeLong/, 'les raisons du code long ne se taisent pas');
    assert.match(src, /options\.aSavoir \? `[^`]*\$\{esc\(options\.aSavoir\)\}/, 'la phrase « à savoir » doit être ÉCHAPPÉE');
    const prof = sansCommentaires(lire('js/ui/espaceClasses.js'));
    const i = prof.indexOf('partager: (');
    assert.ok(i > 0, 'l\'espace classes ne donne pas « partager » à la fenêtre');
    const corps = prof.slice(i, prof.indexOf('lancer: async', i));
    assert.match(corps, /faireUneEpreuve\(/, 'le lien doit porter la MÊME épreuve que « Lancer »');
    assert.match(corps, /sansBoite: true/);
    assert.match(corps, /sansRaisons: true/);
});

// ── LA FENÊTRE ───────────────────────────────────────────────────────────

test('LA FENÊTRE : « Lancer » s\'efface pour un élève, le lien et la feuille portent son prénom', () => {
    const src = sansCommentaires(lire('js/ui/fenetreAutomatismes.js'));
    assert.match(src, /data-epreuve-auto-lien/, 'pas de bouton « Envoyer par lien »');
    assert.match(src, /q\('\[data-epreuve-auto-go\]'\)\.hidden = !!e;/, '« Lancer » doit s\'effacer quand la feuille est celle d\'un élève');
    assert.match(src, /if \(!s \|\| eleveChoisi\(\)\) return;/, '« Lancer » ne doit JAMAIS imposer la feuille d\'un élève à la classe');
    assert.match(src, /imprimerLeSujet\(\{ \.\.\.s, pour: e \? e\.prenom : '' \}\)/, 'la feuille imprimée ne porte pas le prénom');
    assert.match(src, /o\.partager\(s, \{ pour: e \? e\.prenom : '' \}\)/);
    assert.match(src, /\$\{e\.posees \? '' : ' disabled'\}/, 'un élève sans copie ne doit pas pouvoir être choisi');
    // LE PRÉNOM VIENT DU SERVEUR : il passe par `esc` partout où il entre dans du HTML.
    assert.ok(!/\$\{e\.prenom\}[^`]*`;\s*\n\s*\}\)\.join/.test(src), 'un prénom entre dans le menu sans être échappé');
    assert.match(src, /\$\{esc\(e\.prenom\)\} — \$\{dit\}/);
});

test('« hidden » CACHE VRAIMENT, dans la fenêtre : le curseur ne reste pas sur la feuille d\'un élève', () => {
    const css = sansCss(lire('css/ui.css'));
    assert.match(css, /\.epa \[hidden\]\s*\{\s*display:\s*none\s*!important;\s*\}/);
    assert.match(css, /\.epa-tete \[data-epa-pour\]\s*\{[^}]*max-width:\s*100%/, 'le menu « Pour » pousserait la fenêtre sur un téléphone');
});

// ── LA COPIE RENDUE FINIT LA SÉANCE ──────────────────────────────────────

test('UNE ÉPREUVE QUI FINIT LA SÉANCE VA DROIT AU BILAN : sans cela, la note n\'arrive jamais', () => {
    const src = sansCommentaires(lire('js/core/runner.js'));
    const i = src.indexOf('showStepResult(passed, solved, required, cadeau = null, step = null) {');
    assert.ok(i > 0);
    const debut = src.slice(i, src.indexOf('const jeu = cadeau', i));
    assert.match(debut, /if \(passed && last && !cadeau && step && step\.exercise && step\.exercise\.epreuve\) \{\s*return this\.runStep\(\);/,
        'la copie rendue attendrait un second « Voir mon bilan » avant d\'écrire la fin de séance');
});

// ── LE PAPIER ────────────────────────────────────────────────────────────

test('SUR LA FEUILLE IMPRIMÉE : les textes des dessins gardent leur taille, le repère se pose à côté', () => {
    const src = lire('js/ui/sujetAutomatismes.js');
    const css = sansCss(src.slice(src.indexOf('<style>'), src.indexOf('</style>')));
    assert.match(css, /\.sj-enonce, \.sj-enonce \*:not\(svg \*\)\s*\{\s*font-size: 14px !important/,
        'forcés à 14, les nombres d\'un dessin se chevauchent (Thalès, les repères)');
    assert.match(css, /\.sj-q:has\(\.fd-figure\)\s*\{\s*display: grid;/, 'six repères empilés sous leur énoncé débordent sur une deuxième page');
    assert.match(css, /\.sj-q:has\(\.fd-figure\) \.sj-enonce\s*\{\s*display: contents;/);
    assert.match(src, /Nom : \$\{pour \? `<b>\$\{esc\(pour\)\}<\/b>`/, 'le prénom doit être échappé sur la feuille');
});

test('SUR LA COPIE : le dessin de correction d\'un repère n\'est pas plus grand que la question', () => {
    const src = lire('js/core/activities/epreuveAutomatismes.js');
    assert.match(sansCss(src), /\.au-methode-dessin svg\.fd-repere\s*\{[^}]*max-width: 250px/);
});

test('LA COMPOSITION DE LA CLASSE N\'A PAS BOUGÉ : ses cases ne savent rien de l\'élève', () => {
    const c = composer({ reglage: REGLAGE, niveau: '6ème', graine: 'abc' });
    assert.equal(c.source, 'vus');
    assert.equal(c.cases.length, QUESTIONS);
});

// ── LA FEUILLE IMPRIMÉE : DES COTES QU'ON LIT, ET UNE SEULE PAGE ──────────
//
// Rémy, 3 décembre : « oui fais le 3 ». MESURÉ (tools/tmp/cotesImprimees.mjs,
// tools/tmp/hauteurSujet.mjs) : les cotes du pavé faisaient 2,4 mm ; et onze
// sujets sur vingt-quatre débordaient sur une deuxième feuille, jusqu'à 338 mm
// pour 277. Ce qui suit se mesure dans un navigateur ; ici on garde la règle.

test('SUR LA FEUILLE : les cotes trop petites sont agrandies, et le sujet est réduit pour tenir sur une page', () => {
    const src = sansCommentaires(lire('js/ui/sujetAutomatismes.js'));
    assert.match(src, /export const PLANCHER_DES_COTES_MM = 3\.2;/);
    assert.match(src, /export const MARGE_DE_PAGE_MM = 10;/);
    assert.match(src, /@page \{ size: A4; margin: 10mm; \}/, 'la marge de page et sa constante doivent dire la même chose');
    assert.match(src, /\.sj-feuille, \.sj-corrige \{ width: 190mm; \}/, 'sans la largeur du papier à l\'écran, la mesure de la hauteur ment');
    const tenir = src.slice(src.indexOf('export function tenirSurUnePage'), src.indexOf('export const MARGE_DE_PAGE_MM'));
    assert.match(tenir, /Math\.max\(0\.75,/, 'jamais en dessous de 75 % : un énoncé illisible ne vaut pas une page économisée');
    assert.match(tenir, /feuille\.style\.zoom = String\(k\)/);
    const coter = src.slice(src.indexOf('export function agrandirLesCotes'), src.indexOf('export function tenirSurUnePage'));
    assert.match(coter, /h >= plancher \* 0\.98/, 'un texte déjà assez grand doit garder sa taille');
    assert.match(coter, /for \(let passe = 0; passe < 3; passe\+\+\)/);
    // L'ORDRE : d'abord tenir sur une page, puis mesurer les cotes à leur taille imprimée.
    assert.match(src, /const coter = \(\) => \{ tenirSurUnePage\(f\.document\); agrandirLesCotes\(f\.document\); \};/);
    assert.match(src, /f\.addEventListener\('load', coter, \{ once: true \}\)/, 'mesurées avant l\'arrivée des feuilles de style, les cotes mentent');
});

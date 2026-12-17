// LES DÉFAUTS « MOYEN » DU BALAYAGE DE DÉCEMBRE (docs/audit-2026-12.md).
//
// Rémy, 7 décembre : « Les « moyen » d'abord, puis le QCM » (remarque 97).
// Chaque épreuve garde un défaut vu au navigateur par un auditeur, rejoué par
// un vérificateur, et a été vue tomber avec ce défaut remis.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import '../js/core/activities/index.js';
import { getGenerator } from '../js/core/registry.js';
import { getExerciseById } from '../js/data/catalog.js';
import { makeRng } from '../js/core/ids.js';
import { ItemSession } from '../js/core/itemSession.js';
import { cleQuestion } from '../js/core/carnet.js';
import { etatDeMaSeance } from '../js/core/rattachement.js';
import { sousLaPastille } from '../js/core/ligneDEtape.js';

const defautsDe = (g) => Object.fromEntries((g.params || [])
    .filter(p => p.default !== undefined).map(p => [p.id, p.default]));

test('A8 — un développement faux nomme le terme qui ne va pas, pas l\'exposant ni la distribution', () => {
    const exo = getExerciseById('dev');
    const g = getGenerator(exo.generatorId);
    let vus = 0;
    for (let k = 0; k < 40; k++) {
        const it = g.generate({ ...defautsDe(g), ...(exo.params || {}) }, { rng: makeRng(`a8|${k}`), index: k % 10, total: 10 });
        if (typeof it.verifieTexte !== 'function') continue;
        const juste = String(it.reponsePapier || '');
        const m = /(\d+)\s*$/.exec(juste);
        if (!m) continue;
        const faux = juste.slice(0, m.index) + (Number(m[1]) + 1);
        const v = it.verifieTexte(faux.replace(/−/g, '-'));
        if (!v || v.juste) continue;
        vus++;
        assert.match(v.pourquoi || '', /nombre seul/, `« ${faux} » pour « ${it.prompt.text} » : « ${v.pourquoi} »`);
        assert.doesNotMatch(v.pourquoi || '', /exposant|CHAQUE terme/);
    }
    assert.ok(vus > 5, `trop peu de développements essayés (${vus})`);
});

test('A9 — vocabulaire du cercle avec un seul mot coché : quatre tracés, pas un', () => {
    const g = getGenerator('geo.cercle-vocabulaire');
    for (let k = 0; k < 60; k++) {
        const it = g.generate({ mots: ['rayon'], sens: 'trouver' }, { rng: makeRng(`a9|${k}`), index: k % 10 });
        assert.ok(it.choices.length >= 3, `« ${it.prompt.text} » : ${it.choices.length} proposition(s)`);
    }
});

test('B10 — dix erreurs différentes sous « attendu : ok » ne fondent plus en une ligne', () => {
    const une = (seed, expected) => ({ exoId: 'geo-appartenance',
        questionData: { questionText: 'Quelle affirmation est vraie ?', expected, itemSeed: seed } });
    assert.notEqual(cleQuestion(une('s1', 'ok')), cleQuestion(une('s2', 'ok')),
        'deux questions de graines différentes, rangées sous « ok », sont fondues');
    // Une réponse lisible et différente distingue d'elle-même ; la même
    // question ratée deux fois, sous deux graines, reste UNE ligne.
    assert.notEqual(cleQuestion(une('s1', 'M ∉ [FP]')), cleQuestion(une('s2', 'E ∈ (BS)')));
    assert.equal(cleQuestion(une('s1', '14')), cleQuestion(une('s2', '14')));
});

test('B11 — la même question ne revient jamais deux fois de suite', () => {
    for (const id of ['frac-graduation', 'num-ranger-le-mot', 'algo-python']) {
        const exo = getExerciseById(id);
        const g = getGenerator(exo.generatorId);
        let deSuite = 0;
        for (let s = 0; s < 20; s++) {
            const session = new ItemSession({ generator: g, params: { ...(exo.params || {}) }, exercise: exo,
                nbItems: 10, sansTrace: true, policy: { adaptive: false } });
            let prec = null;
            for (let k = 0; k < 10; k++) {
                const it = session.next();
                const vu = `${it.prompt.html}§${it.answer}`;
                if (vu === prec) deSuite++;
                prec = vu;
            }
        }
        assert.equal(deSuite, 0, `${id} : ${deSuite} fois la même question que la précédente`);
    }
});

test('F1 — le mot du professeur n\'est pas un exercice à faire, et il se lit', () => {
    const seance = { titre: 'Séance', path: { id: 'p', steps: [
        { stepId: 'm', genre: 'message' }, { stepId: 'a' }, { stepId: 'b' }
    ] } };
    const e = etatDeMaSeance(seance, { classeNom: '6e B' });
    assert.equal(e.total, 2, `le mot est compté : « ${e.total} exercices à faire »`);
    const mot = { stepId: 'm', genre: 'message', nbItems: 1 };
    assert.equal(sousLaPastille(mot, { resultats: { m: { questions: 1, solved: 0 } } }), 'Lu',
        'un mot lu porte encore une note');
    assert.equal(sousLaPastille(mot, {}), 'À lire');
});

test('B11 — un exercice qui a épuisé ses questions ne repose pas la précédente', async () => {
    const { makeItem } = await import('../js/core/items.js');
    // Deux questions en tout : dès la troisième, tout « a déjà été posé ».
    const deux = {
        id: 'test.deux-questions', label: 'Deux', answerKinds: ['numeric'], resolvedSkills: ['num.add.entiers'], params: [],
        generate(params, ctx) {
            const a = ctx.rng.int(1, 2);
            return makeItem({ seed: ctx.rng.seed, generatorId: 'test.deux-questions', skillId: 'num.add.entiers',
                answerKind: 'numeric', prompt: { text: `${a} + ${a} = ?` }, answer: 2 * a });
        }
    };
    // TROIS MILLE SÉRIES, et non trente (remarque 110). À trente, le défaut
    // — les douze retirages qui retombent tous sur la question d'avant, une
    // fois sur 4096 — ne se voyait qu'une fois sur dix-sept : l'épreuve tombait
    // AU HASARD, sur du code sain comme sur du code faux, et ne gardait rien.
    // À trois mille, l'ancien code tombe 997 fois sur 1000 ; le nouveau, qui
    // reprend la graine d'une autre question déjà vue, jamais.
    for (let s = 0; s < 3000; s++) {
        const session = new ItemSession({ generator: deux, params: {}, nbItems: 10, sansTrace: true, policy: { adaptive: false } });
        let prec = null;
        for (let k = 0; k < 10; k++) {
            const t = session.next().prompt.text;
            assert.notEqual(t, prec, `série ${s}, question ${k + 1} : « ${t} » deux fois de suite`);
            prec = t;
        }
    }
});

// ── LOT 2 : l'élève au doigt et à l'accueil ───────────────────────────────
test('C4 — l\'accueil ne dit « pas de séance » qu\'après avoir lu les séances', async () => {
    const { readFileSync } = await import('node:fs');
    const { sansCommentaires } = await import('./helpers.mjs');
    const vue = sansCommentaires(readFileSync('js/ui/pathView.js', 'utf8'));
    const debut = vue.indexOf('function sectionSansParcours(');
    const corps = vue.slice(debut, vue.indexOf('\nfunction ', debut + 10));
    const attente = corps.indexOf('if (!pret)');
    assert.ok(attente > 0, 'l\'accueil n\'attend plus la lecture des séances');
    assert.ok(attente < corps.indexOf('Pas de séance pour l'), 'il dit « rien » avant d\'avoir regardé');
    const lecture = sansCommentaires(readFileSync('js/ui/maSeance.js', 'utf8'));
    assert.match(lecture, /\[data-seance-en-lecture\]/, 'la relecture ne redessine plus l\'accueil qui l\'attendait');
});

test('F2, E3, E6 — au doigt : pavé des fractions à 44 px, « ² » grand, bouton principal plein', async () => {
    const { readFileSync } = await import('node:fs');
    const css = readFileSync('css/modules.css', 'utf8');
    assert.match(css, /@media \(pointer: coarse\) \{\s*\.fa-touche \{ min-width: 44px; min-height: 44px; \}/,
        'les touches du pavé des fractions retombent sous 44 px au doigt');
    assert.match(css, /\.ls-t\.ls-t--expo \{ font-size: 1\.9rem; \}/, 'la touche ² redevient une poussière au téléphone');
    assert.match(css, /\.btn-toggle\.active\.path-ouvrir-seance \{\s*background: var\(--primary\); color: #fff;/,
        '« Commencer ma séance » a de nouveau l\'air d\'un onglet');
});

test('F3 — « Un exercice pour toi » range d\'abord le niveau de l\'élève', async () => {
    const { readFileSync } = await import('node:fs');
    const { sansCommentaires } = await import('./helpers.mjs');
    const src = sansCommentaires(readFileSync('js/ui/mesExercicesUI.js', 'utf8'));
    assert.match(src, /\.sort\(\(a, b\) => a\.r - b\.r \|\| a\.i - b\.i\)/, 'les suggestions ne sont plus rangées par niveau');
    assert.match(src, /niveauxLisibles\(t\.fiche\)/, 'les lignes ne disent plus leur niveau');
});

test('D11 — le corrigé de Pythagore écrit « 5² », pas « 5^2 »', async () => {
    // La ligne de rédaction passe par `ecrireAvecRacines`. Un faux document
    // note ce qui est écrit : aucun chapeau, et le « 2 » de « 5² » posé plus
    // haut que la ligne, comme celui de « MN² ».
    const { ecrireAvecRacines } = await import('../js/ui/fiches/theoremes.js');
    const ecrits = [];
    const faux = {
        text: (t, x, y) => ecrits.push({ t: String(t), y }),
        getTextWidth: (t) => String(t).length,
        setFontSize() {}, setLineWidth() {}, setDrawColor() {}, lines() {}
    };
    ecrireAvecRacines(faux, 'MN² = 5² − 4²', 0, 100, 4);
    const tout = ecrits.map(e => e.t).join('');
    assert.doesNotMatch(tout, /\^/, `chapeau sur la feuille : ${JSON.stringify(ecrits)}`);
    const leves = ecrits.filter(e => e.y < 100);
    assert.equal(leves.length, 3, `trois exposants levés attendus : ${JSON.stringify(ecrits)}`);
    assert.ok(leves.every(e => e.t === '2'));
});

test('D8 — classe vide et porte fermée : on parle des billets, pas du code de classe', async () => {
    const { readFileSync } = await import('node:fs');
    const { sansCommentaires } = await import('./helpers.mjs');
    const src = sansCommentaires(readFileSync('js/ui/espaceClasses.js', 'utf8'));
    const i = src.indexOf('Personne dans cette classe pour l');
    assert.ok(i > 0);
    const bloc = src.slice(src.lastIndexOf('if (!eleves.length)', i), src.indexOf('</div>`;', i));
    assert.match(bloc, /porte\.ouvert === false/, 'la consigne ne regarde plus l\'état de la porte');
    assert.match(bloc, /imprimez les billets/);
});

test('E7 — chaque explication des séances est sur SON bouton (en info-bulle depuis la remarque 218)', async () => {
    const { readFileSync } = await import('node:fs');
    const { sansCommentaires } = await import('./helpers.mjs');
    const src = sansCommentaires(readFileSync('js/ui/espaceClasses.js', 'utf8'));
    const debut = src.indexOf('function boutonExpressHtml(');
    const corps = src.slice(debut, src.indexOf('\nfunction ', debut + 10));
    const lanceurs = corps.split('class="ec-lanceur"').slice(1);
    assert.equal(lanceurs.length, 2, 'les deux lanceurs ne sont plus deux blocs');
    // Rémy : « les séances c'est hyper chargé. Il y a bcp de texte » — la phrase
    // passe dans le `title` de SON bouton, toujours lisible au survol.
    assert.match(lanceurs[0], /data-session-express="[^"]*"\s*title="[^"]*minutes de jeux de maths/);
    assert.match(lanceurs[1], /data-epreuve-auto="1"\s*title="Dix questions/);
    assert.ok(!/ec-lanceur-dit/.test(corps), 'plus de paragraphe sous les boutons');
    assert.doesNotMatch(src, /<p>\$\{boutonExpressHtml\(\)\}<\/p>/, 'un bloc dans un paragraphe se referme tout seul');
});

test('E4 — les pastilles de l\'en-tête d\'exercice suivent le thème', async () => {
    const { readFileSync } = await import('node:fs');
    const css = readFileSync('css/games.css', 'utf8');
    for (const sorte of ['warn', 'danger']) {
        const regle = new RegExp(`\\.game-icon-btn--${sorte} \\{([^}]*)\\}`).exec(css);
        assert.ok(regle, sorte);
        assert.doesNotMatch(regle[1], /#[0-9a-f]{3,6}/i, `--${sorte} écrit encore une couleur en dur : ${regle[1]}`);
    }
});

test('E8 — la barre d\'indices et le bouton d\'ajout portent des dessins, pas des émojis', async () => {
    const { hintBar } = await import('../js/core/activities/choice.js');
    // « Montre-moi » ne paraît que si la consigne le permet et qu'une question
    // est posée : sans cela, la moitié de l'épreuve ne regardait rien.
    const html = hintBar({ hintsAvailable: true, policy: { showMe: true },
        current: { answerKind: 'number' } });
    assert.match(html, /data-showme/, 'la fausse séance ne montre pas « Montre-moi »');
    assert.match(html, /<svg/, html);
    assert.doesNotMatch(html, /💡|🤝/u, html);
    const { readFileSync } = await import('node:fs');
    const { sansCommentaires } = await import('./helpers.mjs');
    const nav = sansCommentaires(readFileSync('js/ui/navigation.js', 'utf8'));
    assert.doesNotMatch(nav, /➕/u, 'le bouton d\'ajout au parcours est redevenu un émoji');
});

test('D7 — « En cours » ne veut dire qu\'une chose : le panneau des dates dit « Ouverte »', async () => {
    const { readFileSync } = await import('node:fs');
    const { sansCommentaires } = await import('./helpers.mjs');
    const src = sansCommentaires(readFileSync('js/ui/parcoursClasses.js', 'utf8'));
    // « En cours » reste permis ailleurs dans le fichier : c'est aussi un
    // niveau d'acquisition (Non acquis, En cours, Acquis, Expert).
    const puce = src.slice(src.indexOf('const PUCE = {'), src.indexOf('};', src.indexOf('const PUCE = {')));
    assert.match(puce, /\[ETATS\.EN_COURS\]: \['Ouverte', 'pc-vif'\]/);
    assert.doesNotMatch(puce, /'En cours'/, 'le panneau des dates reparle d\'« En cours »');
});

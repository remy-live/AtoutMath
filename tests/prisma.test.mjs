// PRISMA 6ÈME — le jeu de Rémy, intégré au catalogue.
//
// Rémy, 7 décembre : « j'ai fait ce jeu ». Réponse choisie : « L'intégrer au
// catalogue ». Ce que ces épreuves gardent :
//   · chaque dalle et chaque pont des 56 niveaux trouve sa compétence au
//     carnet, et cette compétence EXISTE ;
//   · le portail se range sous ce que le niveau enseigne — « Le Sentier
//     Impair » sous la parité, pas sous l'addition qui y mène (MESURÉ dans
//     tools/sondePrisma.mjs avant correction) ;
//   · les verrous du professeur ne laissent voir que le chapitre réglé ;
//   · le jeu ne touche plus à la fenêtre : il vit dans sa boîte, s'arrête en
//     sortant, et ses dépendances sont servies avec l'application.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { sansCommentaires } from './helpers.mjs';
import { competencePrisma, competenceDuPortail, verrousPrisma, CHAPITRES_PRISMA } from '../js/games/prismaRegles.js';
import { CAMPAIGN_LEVELS, generateValidatedEndlessLevel } from '../js/games/prismaMoteur.js';
import { SKILLS } from '../js/data/skills.js';
import { getExerciseById } from '../js/data/catalog.js';

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

const reponseDe = (t) => ({ quoi: t.type === 'bridge' ? 'pont' : 'calcul', tuile: t });
const posantUneQuestion = (t) => t.type === 'bridge' || (t.type === 'op' && t.op !== 'none');

test('chaque dalle et chaque pont des 56 niveaux trouve une compétence qui existe', () => {
    assert.equal(CAMPAIGN_LEVELS.length, 56);
    const orphelines = [];
    for (const niveau of CAMPAIGN_LEVELS) {
        for (const t of niveau.tiles.filter(posantUneQuestion)) {
            const c = competencePrisma(reponseDe(t));
            if (!c || !SKILLS[c]) orphelines.push(`niveau ${niveau.id} : ${JSON.stringify(t)} → ${c}`);
        }
    }
    assert.deepEqual(orphelines, []);
});

test('le défi infini aussi, sur ses trois thèmes et ses trois difficultés', () => {
    const orphelines = [];
    for (const theme of ['all', 'div', 'dec', 'frac']) {
        for (const diff of [1, 2, 3]) {
            for (let etage = 1; etage <= 4; etage++) {
                const niveau = generateValidatedEndlessLevel(theme, diff, etage);
                for (const t of niveau.tiles.filter(posantUneQuestion)) {
                    const c = competencePrisma(reponseDe(t));
                    if (!c || !SKILLS[c]) orphelines.push(`${theme}/${diff} : ${JSON.stringify(t)} → ${c}`);
                }
            }
        }
    }
    assert.deepEqual(orphelines, []);
});

test('la compétence se lit sur la tuile : virgule, fraction, critère, encadrement', () => {
    const c = (tuile, quoi = 'calcul') => competencePrisma({ quoi, tuile });
    assert.equal(c({ type: 'op', op: '×', val: 100 }), 'num.dec.puissances10');
    assert.equal(c({ type: 'op', op: '÷', val: 10 }), 'num.dec.puissances10');
    assert.equal(c({ type: 'op', op: '+', val: 0.75, dispVal: '3/4' }), 'num.decimal.fraction');
    assert.equal(c({ type: 'op', op: '×', num: 3, den: 4 }), 'num.probleme.fraction');
    assert.equal(c({ type: 'op', op: '+%', val: 10 }), 'num.pourcentage.part');
    assert.equal(c({ type: 'bridge', cond: 'IMPAIR' }, 'pont'), 'num.parite');
    assert.equal(c({ type: 'bridge', cond: 'DIV. 9' }, 'pont'), 'num.arith.decomposition');
    assert.equal(c({ type: 'bridge', cond: 'ENTIER' }, 'pont'), 'num.decimal.parties');
    assert.equal(c({ type: 'bridge', cond: '3,6 < x < 3,7' }, 'pont'), 'num.dec.encadrer');
    assert.equal(c({ type: 'bridge', cond: '> 80' }, 'pont'), 'num.dec.compare');
});

test('le portail se range sous ce que le niveau enseigne, pas sous le calcul le plus fréquent', () => {
    const sentier = CAMPAIGN_LEVELS.find((l) => l.id === 2);
    assert.equal(sentier.title, 'Le Sentier Impair');
    // Un « + 2 » et un pont IMPAIR : l'addition arrivait la première.
    const comptes = new Map([['num.add.entiers', 1], ['num.parite', 1]]);
    assert.equal(competenceDuPortail(sentier, comptes), 'num.parite');
    const cinq = CAMPAIGN_LEVELS.find((l) => l.chapter === 1 && l.tiles.some((t) => t.cond === 'DIV. 5'));
    assert.equal(competenceDuPortail(cinq, comptes), 'num.arith.decomposition');
    const fraction = CAMPAIGN_LEVELS.find((l) => l.chapter === 3);
    assert.equal(competenceDuPortail(fraction, new Map([['num.decimal.parties', 3]])), 'num.decimal.fraction');
    // Les chapitres qui mêlent tout prennent la compétence la plus travaillée.
    const melange = CAMPAIGN_LEVELS.find((l) => l.chapter === 6);
    assert.equal(competenceDuPortail(melange, new Map([['num.add.entiers', 1], ['num.dec.puissances10', 3]])), 'num.dec.puissances10');
    // Chaque niveau de la campagne a une compétence de portail.
    for (const niveau of CAMPAIGN_LEVELS) {
        const vus = new Map();
        niveau.tiles.filter(posantUneQuestion).forEach((t) => {
            const k = competencePrisma(reponseDe(t));
            vus.set(k, (vus.get(k) || 0) + 1);
        });
        assert.ok(competenceDuPortail(niveau, vus), `niveau ${niveau.id}`);
    }
});

test('les verrous du professeur : le chapitre réglé, et lui seul', () => {
    const v = verrousPrisma({ depart: 'campagne', chapitre: '3' });
    assert.match(v, /\.chap-filter-btn:not\(\[data-chap="3"\]\) \{ display: none !important; \}/);
    assert.match(v, /#btn-open-endless \{ display: none/);
    const i = verrousPrisma({ depart: 'infini', theme: 'frac', difficulte: 3 });
    assert.match(i, /\.endless-theme-btn:not\(\[data-theme="frac"\]\)/);
    assert.match(i, /\.endless-diff-btn:not\(\[data-diff="3"\]\)/);
    assert.match(i, /#btn-open-campaign \{ display: none/);
    assert.equal(verrousPrisma({ depart: 'menu', chapitre: '3' }), '', 'l\'élève qui choisit n\'a pas de verrou');
    // Une valeur inconnue (un réglage d'une ancienne version) ne verrouille rien d'imprévu.
    assert.equal(verrousPrisma({ depart: 'campagne', chapitre: '"]{}' }), '#btn-open-endless { display: none !important; }');
    // Chaque chapitre du réglage existe comme bouton dans le jeu.
    const gabarit = lire('js/games/prismaMoteur.js');
    for (const k of Object.keys(CHAPITRES_PRISMA)) assert.ok(gabarit.includes(`data-chap="${k}"`), k);
});

test('l\'exercice du catalogue : une activité comptée en portails, des réglages que le jeu comprend', () => {
    const exo = getExerciseById('calc-prisma');
    assert.ok(exo, 'calc-prisma au catalogue');
    assert.equal(exo.activityId, 'prisma');
    for (const s of exo.skills) assert.ok(SKILLS[s], s);
    const index = sansCommentaires(lire('js/core/activities/index.js'));
    assert.match(index, /\['prisma', 'PRISMA 6ème', 'prisma', 'enginePrisma', 'portail', 3\]/);
    const regles = { depart: ['menu', 'campagne', 'infini'], chapitre: Object.keys(CHAPITRES_PRISMA),
        theme: ['all', 'div', 'dec', 'frac'], difficulte: ['1', '2', '3'] };
    for (const champ of exo.paramSchema) {
        const valides = regles[champ.id];
        assert.ok(valides, `réglage inattendu : ${champ.id}`);
        for (const o of champ.options) assert.ok(valides.includes(String(o.value)), `${champ.id} = ${o.value}`);
        assert.ok(valides.includes(String(champ.default)));
    }
});

test('les calculs partent au carnet en morceaux, les portails en questions', () => {
    const src = sansCommentaires(lire('js/games/prisma.js'));
    const rapporter = src.slice(src.indexOf('rapporter(r) {'), src.indexOf('portailFranchi(r) {'));
    assert.match(rapporter, /partiel: true/);
    assert.match(rapporter, /silencieux: true/);
    const portail = src.slice(src.indexOf('portailFranchi(r) {'), src.indexOf('pause() {'));
    assert.doesNotMatch(portail, /partiel/);
    assert.match(portail, /attemptIndex: \(erreurs \|\| dejaFranchi\) \? 1 : 0/);
    // Un niveau de la campagne est UNE question, même rejoué : sa graine est
    // le niveau, pas la manche — sinon trois « Rejouer » du niveau 1 finissaient
    // une étape de trois portails.
    assert.match(portail, /`niveau:\$\{r\.niveau\}`/);
    assert.match(portail, /itemSeed: `prisma:portail:\$\{this\.partie\}:\$\{question\}`/);
    // Les essais des calculs, c'est l'entonnoir qui les compte (core/state.js).
    assert.doesNotMatch(rapporter, /attemptIndex|itemSeed/);
    // Chaque réponse que le moteur rapporte porte une clé — sans elle, deux
    // calculs différents seraient deux essais de la même question.
    const moteur = sansCommentaires(lire('js/games/prismaMoteur.js'));
    const dires = moteur.match(/this\.dire\(\{[^]*?\}\);/g) || [];
    assert.ok(dires.length >= 3);
    const sansCle = moteur.match(/const reponse = \{[^]*?\};/g) || [];
    for (const r of sansCle) assert.match(r, /cle:/);
    assert.match(moteur, /this\.dire\(\{ quoi: 'pont'[^]*?cle:/);
});

test('le jeu vit dans sa boîte : ni fenêtre, ni document, et il s\'arrête en sortant', () => {
    const moteur = sansCommentaires(lire('js/games/prismaMoteur.js'));
    for (const motif of [/window\.inner(Width|Height)/, /document\.(getElementById|querySelector|body)/,
        /window\.addEventListener/, /\blocalStorage\.(get|set)Item\((?!cle)/]) {
        assert.doesNotMatch(moteur, motif, String(motif));
    }
    assert.match(moteur, /arreter\(\) \{[^]*?cancelAnimationFrame[^]*?detacheurs[^]*?renderer\.dispose/);
    const jeu = sansCommentaires(lire('js/games/prisma.js'));
    assert.match(jeu, /pause\(\) \{[^]*?this\.app\.arreter\(\)/);
});

test('three.js et les polices sont servis avec l\'application, et gardés hors ligne', () => {
    const three = readFileSync(new URL('../vendor/three/three.min.js', import.meta.url));
    assert.equal(createHash('sha256').update(three).digest('hex'),
        '9274bbcec8d96168626c732b5d31c775aa8cfb7eaa0599bec0c175908a2c1ce2', 'three.js r128, tel quel');
    const sw = lire('sw.js');
    const prisma = [...sw.matchAll(/'\.\/(vendor\/(?:three|prisma)\/[^']+)'/g)].map((m) => m[1]);
    assert.equal(prisma.length, 6);
    for (const f of prisma) {
        assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
        assert.ok(statSync(new URL(`../${f}`, import.meta.url)).size > 0, f);
    }
    // Rien n'est demandé ailleurs : ni CDN de three.js, ni Google Fonts, ni Tailwind.
    const tout = lire('js/games/prismaMoteur.js') + lire('js/games/prisma.js') + lire('vendor/prisma/polices.css');
    assert.doesNotMatch(tout, /https?:\/\/(cdnjs|cdn\.tailwindcss|fonts\.googleapis|fonts\.gstatic)/);
});

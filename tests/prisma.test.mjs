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
import { competencePrisma, competenceDuPortail, verrousPrisma, CHAPITRES_PRISMA, cadragePrisma, FOV_PAYSAGE,
    STYLES_PRISMA, NOMBRES_PRISMA } from '../js/games/prismaRegles.js';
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
        theme: ['all', 'div', 'dec', 'frac'], difficulte: ['1', '2', '3'],
        // Remarque 144 : la liste du catalogue est une COPIE de celle du jeu.
        presentation: Object.keys(STYLES_PRISMA), propositions: Object.keys(NOMBRES_PRISMA) };
    for (const champ of exo.paramSchema) {
        const valides = regles[champ.id];
        assert.ok(valides, `réglage inattendu : ${champ.id}`);
        for (const o of champ.options) assert.ok(valides.includes(String(o.value)), `${champ.id} = ${o.value}`);
        // Un défaut peut être une LISTE (les chapitres et les thèmes se cochent,
        // remarque 145) : chacune de ses valeurs doit être comprise du jeu.
        const defauts = Array.isArray(champ.default) ? champ.default : [champ.default];
        for (const d of defauts) assert.ok(valides.includes(String(d)), `${champ.id} : défaut ${d}`);
    }
});

test('la présentation et le nombre de propositions : réglés par le professeur, avec un aperçu', () => {
    // Remarque 144. Rémy : « il faudrait pour prima que je puisse définir le
    // nombre de possibilités le nombre de gems dans les paramètres », « et
    // aussi le mode (pont calcul, arc celeste...) avec un apercu ».
    const exo = getExerciseById('calc-prisma');
    const pres = exo.paramSchema.find(c => c.id === 'presentation');
    const nb = exo.paramSchema.find(c => c.id === 'propositions');
    assert.ok(pres && nb, 'les deux réglages manquent au catalogue');
    assert.equal(pres.default, 'choix', 'une séance d\'avant la remarque garderait sinon un dessin imposé');
    assert.equal(nb.default, 'choix');
    // Chaque clé est un bouton du jeu : c'est par lui qu'on règle.
    const gabarit = lire('js/games/prismaMoteur.js');
    for (const k of Object.keys(STYLES_PRISMA).filter(k => k !== 'choix')) {
        assert.ok(gabarit.includes(`data-style="${k}" type="button" class="style-select-btn`), `présentation ${k}`);
        // ET CHAQUE PRÉSENTATION A SON APERÇU, une vraie photo, sur le disque.
        const f = pres.apercus && pres.apercus[k];
        assert.ok(f && existsSync(new URL(`../${f}`, import.meta.url)), `aperçu manquant : ${k}`);
        assert.ok(statSync(new URL(`../${f}`, import.meta.url)).size < 60 * 1024, `aperçu trop lourd : ${f}`);
    }
    for (const k of Object.keys(NOMBRES_PRISMA).filter(k => k !== 'choix')) {
        assert.ok(gabarit.includes(`data-count="${k}" type="button" class="count-select-btn`), `nombre ${k}`);
    }
    // IMPOSÉ, IL NE SE CHANGE PLUS EN JEU ; LAISSÉ À L'ÉLÈVE, RIEN N'EST VERROUILLÉ.
    const v = verrousPrisma({ presentation: 'arc', propositions: '4' });
    assert.match(v, /#menu-style-selector, #live-style-switcher \{ display: none !important; \}/);
    assert.match(v, /#menu-count-selector, #live-count-switcher \{ display: none !important; \}/);
    assert.match(v, /#hud-style-cycle-btn, #hud-endless-style-btn \{ pointer-events: none/);
    assert.equal(verrousPrisma({ presentation: 'choix', propositions: 'choix' }), '');
    assert.equal(verrousPrisma({ presentation: '"]{}' }), '', 'une valeur inconnue ne verrouille rien');
    // Le jeu applique le réglage par ses boutons, au départ.
    const pont = sansCommentaires(lire('js/games/prisma.js'));
    assert.match(pont, /const style = reglage\(STYLES_PRISMA, this\.params\.presentation, 'choix'\);/);
    assert.match(pont, /q\(`\.count-select-btn\[data-count="\$\{combien\}"\]`\)/);
    // ET LE PANNEAU DU PROFESSEUR MONTRE L'APERÇU, qui suit le menu.
    const cfg = sansCommentaires(lire('js/games/configUI.js'));
    assert.match(cfg, /<img class="cfg-vignette" data-apercu-de=/);
    assert.match(cfg, /closest\('select\[data-apercus\]'\)/);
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

test('au téléphone, la caméra s\'ouvre et recule ; en paysage, elle reste celle de Rémy', () => {
    // Remarque 94, « Oui carrément ». MESURÉ avant : 22° de large à 390 px.
    assert.deepEqual(cadragePrisma(1060, 610), { fov: FOV_PAYSAGE, recul: 1 }, 'ordinateur');
    assert.deepEqual(cadragePrisma(1024, 700), { fov: FOV_PAYSAGE, recul: 1 }, 'tablette couchée');
    const tel = cadragePrisma(350, 718);
    assert.ok(tel.fov > FOV_PAYSAGE && tel.fov <= 60, `angle borné : ${tel.fov}`);
    assert.ok(tel.recul > 1 && tel.recul <= 1.5, `recul borné : ${tel.recul}`);
    // Ce que l'on voit de part et d'autre du gardien : quatre dalles et plus.
    const demi = (c, w, h) => 12.4 * c.recul * Math.tan((c.fov * Math.PI) / 360) * (w / h);
    assert.ok(demi(tel, 350, 718) >= 5, `demi-largeur vue : ${demi(tel, 350, 718).toFixed(2)}`);
    const avant = 12.4 * Math.tan((44 * Math.PI) / 360) * (350 / 718);
    assert.ok(avant < 2.5, 'c\'était bien le défaut mesuré');
    // Pas de saut quand on tourne une tablette : de part et d'autre du carré,
    // l'angle et le recul restent proches.
    const presque = cadragePrisma(999, 1000), carre = cadragePrisma(1000, 1000);
    assert.ok(Math.abs(presque.fov - carre.fov) < 3 && Math.abs(presque.recul - carre.recul) < 0.1);
});

test('au téléphone, le bandeau se resserre et les propositions passent en Astrolabe', () => {
    const jeu = sansCommentaires(lire('js/games/prisma.js'));
    // Les règles du téléphone vivent sous 640 px, le seuil tactile du jeu
    // lui-même. LUES DANS LE TEXTE BRUT : « sansCommentaires » efface toute
    // ligne qui commence par « # » (un commentaire PHP), donc toute règle CSS
    // par identifiant d'un gabarit — voir docs/frictions.md.
    const brut = lire('js/games/prisma.js');
    const tel = brut.slice(brut.indexOf('@media (max-width: 639px)'));
    assert.ok(brut.includes('@media (max-width: 639px)'));
    for (const r of ['.pr-rangee', '.pr-outils', '#hud-chapter-label', '#live-style-switcher', '.pr-mot']) {
        assert.ok(tel.includes(r), r);
    }
    // Le nom de l'outil reste lu par le lecteur d'écran : on le cache par
    // découpe, jamais par « display: none ».
    assert.match(tel, /\.pr-outils \.pr-mot, #btn-hud-menu \.pr-mot \{[^}]*clip/);
    // Le choix de présentation se lit AVANT de construire le jeu : en
    // démarrant, il réécrit le sien, et l'on ne distinguait plus « choisi » de
    // « par défaut » — MESURÉ, l'Astrolabe ne s'appliquait jamais.
    const lancer = jeu.slice(jeu.indexOf('lancer() {'));
    assert.ok(lancer.indexOf('this.styleChoisi =') >= 0);
    assert.ok(lancer.indexOf('this.styleChoisi =') < lancer.indexOf('new PrismaGame('));
    const tel2 = jeu.slice(jeu.indexOf('presentationDuTelephone(app) {'));
    assert.match(tel2, /largeur\(\) >= 640 \|\| this\.styleChoisi\) return;/);
    assert.match(tel2, /removeItem\('prisma6_answer_style'\)/, 'un choix que l\'élève n\'a pas fait ne se retient pas');
    // Le recul passe par le moteur, et vaut 1 tant que personne ne le pose.
    const moteur = sansCommentaires(lire('js/games/prismaMoteur.js'));
    assert.match(moteur, /const distance = this\.camDistance \* \(this\.recul \|\| 1\);/);
});

test('le toucher qui ouvre un calcul n\'y répond pas', () => {
    // MESURÉ au téléphone : toucher la dalle « + 2 », et rien d'autre,
    // enregistrait « 2 + 2 = 22 » — 2 calculs sur 7 avec l'Astrolabe, 1 sur 7
    // avec les Rayons 3D. Le clic du toucher arrive APRÈS l'ouverture du
    // calcul, sur la proposition apparue sous le doigt.
    const jeu = sansCommentaires(lire('js/games/prisma.js'));
    const lancer = jeu.slice(jeu.indexOf('lancer() {'), jeu.indexOf('resserrerLeBandeau() {'));
    assert.match(lancer, /this\.ignorerLeClicFantome\(app\);/);
    const garde = jeu.slice(jeu.indexOf('ignorerLeClicFantome(app) {'));
    assert.match(garde, /app\.tryMoveTo = \(tx, tz\) => \{ this\.dernierPas = performance\.now\(\);/);
    // À la capture, avant que le jeu ne l'entende…
    assert.match(garde, /this\.racine\.addEventListener\('click', \(e\) => \{[^]*?\}, true\);/);
    // … et seulement sur les trois fenêtres de réponse, pendant une demi-seconde.
    assert.match(garde, /performance\.now\(\) - this\.dernierPas > 500\) return;/);
    for (const f of ['#astral-ring-overlay', '#sliding-comma-overlay', '#bridge-tags-overlay']) assert.ok(garde.includes(f), f);
    assert.match(garde, /e\.stopImmediatePropagation\(\);/);
});

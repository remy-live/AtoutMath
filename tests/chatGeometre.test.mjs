// LE CHAT GÉOMÈTRE — des carreaux qui se comptent, et une scène qui ne bouge pas.
//
// Rémy, 2 décembre : « tu peux revoir le chat géométre, faire des carreaux plus
// grand et un carreau c'est soit un pas, soit 10 pas et vérifié que c'est bon,
// là j'ai l'impression que le dessin change quand je lance le programme ».
// Puis : « et faire un peu plus de tracé très basique et même des levers de
// stylos et expliquer comment on manipule les blocs ».
//
// CE QUI A ÉTÉ MESURÉ AVANT (`node tools/sondeChatGeometre.mjs`, puis un essai
// sans écran sur les douze figures d'alors) :
//   · la scène changeait au premier « Lancer » sur les DOUZE figures, et sur
//     « L'angle droit » un carreau passait de 10 pas à 20 ;
//   · un carreau mesurait 13 à 19 px ;
//   · en allongeant ou raccourcissant tous les côtés d'UN carreau, neuf
//     figures sur douze étaient encore acceptées.
// Après : 34 à 56 px sur un ordinateur, rien ne bouge, et plus aucune figure
// n'accepte un carreau d'écart.
//
// Ce fichier garde ce qui se calcule sans écran. Le reste — la toile, les six
// écrans, le mode d'emploi qui s'ouvre — est gardé par la sonde.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import { makeRng } from '../js/core/ids.js';
import { executer } from '../js/core/scratchVM.js';
import {
    comparerTrace, diagnostiquer, TOLERANCE_EN_CARREAUX, ECART_ADMIS_EN_CARREAUX
} from '../js/core/scratchScore.js';
import {
    cadreDeLaFigure, cadreLibre, pixelsParCarreau, MARGE_EN_CARREAUX, DEMI_MINI, CARREAU_MAXI_PX, VUES_LIBRES
} from '../js/core/scratchScene.js';
import { scratchGenerator, NIVEAUX_SCRATCH } from '../js/core/generators/scratch.js';

const lire = (chemin) => fs.readFileSync(new URL(`../${chemin}`, import.meta.url), 'utf8');
const N = NIVEAUX_SCRATCH.length;
/** La figure n° i (à partir de 0), telle que l'élève la reçoit. */
const figure = (i, carreau = '10') =>
    scratchGenerator.generate({ carreau }, { index: i, total: N, rng: makeRng('chat') });
const TOUTES = (carreau) => NIVEAUX_SCRATCH.map((_, i) => figure(i, carreau));

/** Le modèle, tous ses « avancer » décalés de `d` pas, ou tous ses virages de `d` degrés. */
const allonger = (script, d) => script.map((b) => ({ ...b,
    ...(b.type === 'avancer' ? { valeur: b.valeur + d } : {}), ...(b.corps ? { corps: allonger(b.corps, d) } : {}) }));
const devier = (script, d) => script.map((b) => ({ ...b,
    ...(b.type === 'droite' || b.type === 'gauche' ? { valeur: b.valeur + d } : {}), ...(b.corps ? { corps: devier(b.corps, d) } : {}) }));
const tourne = (script) => script.some((b) => b.type === 'droite' || b.type === 'gauche' || (b.corps && tourne(b.corps)));
const juger = (it, script) => comparerTrace(executer(script, it.meta.depart).traces, it.meta.figure, { carreau: it.meta.carreau });

/* ── UN CARREAU VAUT DIX PAS, OU UN ─────────────────────────────────────── */

test('« UN CARREAU C\'EST SOIT UN PAS, SOIT 10 PAS » — ET RIEN D\'AUTRE', () => {
    assert.ok(TOUTES('10').every((it) => it.meta.carreau === 10));
    assert.ok(TOUTES('1').every((it) => it.meta.carreau === 1));
    // Un réglage inconnu ne fabrique pas un troisième carreau.
    for (const c of [undefined, '', '20', '25', 5, 'auto']) assert.equal(figure(0, c).meta.carreau, 10, `réglage ${c}`);
    const reglage = scratchGenerator.params.find((p) => p.id === 'carreau');
    assert.deepEqual(reglage.options.map((o) => o.value), ['10', '1']);
    assert.equal(reglage.default, '10');
});

test('AU CARREAU D\'UN PAS, TOUT EST DIX FOIS PLUS PETIT — ET RESTE ENTIER', () => {
    const lesAvancer = (script) => script.flatMap((b) => [
        ...(b.type === 'avancer' ? [b.valeur] : []),
        ...(b.type === 'allerA' ? [b.valeur, b.valeur2] : []), ...(b.corps ? lesAvancer(b.corps) : [])]);
    TOUTES('10').forEach((dix, i) => {
        const un = figure(i, '1');
        assert.deepEqual(lesAvancer(un.meta.modele), lesAvancer(dix.meta.modele).map((v) => v / 10), dix.meta.id);
        // 70 × 0,1 fait 7,000000000000001 : un bloc afficherait ce nombre-là.
        assert.ok(lesAvancer(un.meta.modele).every(Number.isInteger), `${dix.meta.id} : une longueur n'est pas entière`);
        assert.ok(lesAvancer(un.meta.amorce).every(Number.isInteger));
        assert.equal(un.meta.depart.x, dix.meta.depart.x / 10);
        assert.equal(un.meta.depart.y, dix.meta.depart.y / 10);
    });
    // ON DIVISE, ON NE MULTIPLIE PAS PAR 0,1. Aucune longueur d'aujourd'hui ne
    // trahirait la multiplication (30 × 0,1 fait bien 3) : c'est 70 × 0,1 qui
    // fait 7,000000000000001, et un côté de sept carreaux arrivera un jour.
    // Vu en remettant le défaut : l'épreuve ci-dessus restait verte.
    const reduire = sansCommentaires(lire('js/core/generators/scratch.js'));
    assert.match(reduire, /\{ valeur: b\.valeur \/ d \}/);
    assert.doesNotMatch(reduire, /b\.valeur2? \* /, 'une longueur est de nouveau multipliée au lieu d\'être divisée');
    // Et les phrases suivent : on ne dit pas « 60 pas » à l'élève dont le bloc porte un 6.
    assert.match(figure(0, '10').hints.join(' '), /60 pas/);
    assert.match(figure(0, '1').hints.join(' '), /6 pas/);
    assert.doesNotMatch(figure(0, '1').hints.join(' ') + figure(0, '1').explanation, /60 pas/);
});

/* ── DES CARREAUX PLUS GRANDS : DES FIGURES PETITES EN CARREAUX ─────────── */

test('LE CHAT PART D\'UN COIN DE CARREAU, ET LES FIGURES TIENNENT DANS QUATORZE CARREAUX', () => {
    for (const c of ['10', '1']) {
        for (const it of TOUTES(c)) {
            const u = it.meta.carreau;
            assert.ok(Number.isInteger(it.meta.depart.x / u) && Number.isInteger(it.meta.depart.y / u),
                `${it.meta.id} : le départ (${it.meta.depart.x} ; ${it.meta.depart.y}) n'est pas sur un coin`);
            const cadre = cadreDeLaFigure(it.meta.figure, it.meta.depart, u);
            assert.ok(2 * cadre.demiCols <= 14 && 2 * cadre.demiRows <= 14,
                `${it.meta.id} : ${2 * cadre.demiCols} × ${2 * cadre.demiRows} carreaux`);
            // Dans une scène de 480 px — celle d'un ordinateur de 1100 de large —,
            // cela fait au moins 34 px par carreau. Ils en faisaient 13 à 19.
            assert.ok(pixelsParCarreau(cadre, 480, 480) >= 34, `${it.meta.id} : ${pixelsParCarreau(cadre, 480, 480)} px`);
        }
    }
});

test('LE CADRE : LA FIGURE, DEUX CARREAUX DE MARGE, ET UN NOMBRE ENTIER DE PIXELS', () => {
    const carre = [[{ x: -30, y: 30 }, { x: 30, y: 30 }, { x: 30, y: -30 }, { x: -30, y: -30 }, { x: -30, y: 30 }]];
    assert.deepEqual(cadreDeLaFigure(carre, { x: -30, y: 30 }, 10), { demiCols: 3 + MARGE_EN_CARREAUX, demiRows: 3 + MARGE_EN_CARREAUX });
    // Le même carré au carreau d'un pas : exactement le même cadre.
    const petit = carre.map((l) => l.map((p) => ({ x: p.x / 10, y: p.y / 10 })));
    assert.deepEqual(cadreDeLaFigure(petit, { x: -3, y: 3 }, 1), cadreDeLaFigure(carre, { x: -30, y: 30 }, 10));
    // Un trait seul ne remplit pas l'écran, et 30,000000000000004 fait trois carreaux.
    assert.equal(cadreDeLaFigure([[{ x: 0, y: 0 }, { x: 10, y: 0 }]], {}, 10).demiRows, DEMI_MINI);
    assert.equal(cadreDeLaFigure([[{ x: 0, y: 0 }, { x: 30.000000000000004, y: 0 }]], {}, 10).demiCols, 3 + MARGE_EN_CARREAUX);
    // Des pixels entiers, bornés des deux côtés.
    assert.equal(pixelsParCarreau({ demiCols: 6, demiRows: 6 }, 480, 480), 40);
    assert.equal(pixelsParCarreau({ demiCols: 7, demiRows: 6 }, 487, 900), 34);
    assert.equal(pixelsParCarreau({ demiCols: 4, demiRows: 4 }, 2000, 2000), CARREAU_MAXI_PX);
    assert.equal(pixelsParCarreau({ demiCols: 6, demiRows: 6 }, 0, 0), 4, 'une boîte sans taille ne donne pas zéro');
});

test('« LE DESSIN CHANGE QUAND JE LANCE LE PROGRAMME » : LE CADRE NE REGARDE PLUS LE TRACÉ', () => {
    const src = sansCommentaires(lire('js/core/activities/scratchBlocs.js'));
    const corps = (nom, suivant) => src.slice(src.indexOf(nom), src.indexOf(suivant));
    // `cadrer` ne reçoit plus rien : ni la figure, ni — surtout — ce que l'élève a tracé.
    assert.match(src, /function cadrer\(\) \{/);
    assert.doesNotMatch(src, /cadrer\([^)]/, 'cadrer reçoit de nouveau un tracé');
    // Et lancer ne recadre ni ne remesure : c'étaient les deux lignes qui faisaient bouger la scène.
    const animer = corps('    function animer(resultat) {', '    async function valider() {');
    assert.doesNotMatch(animer, /cadrer\(|dimensionner\(/);
    // La scène ne choisit plus d'unité : dix, ou un, selon le niveau.
    assert.match(corps('    function cadrer() {', '    function preparerScene() {'),
        /carreau = Number\(item\.meta\.carreau\) === 1 \? 1 : 10;/);
    assert.doesNotMatch(src, /UNITES|MAX_CARREAUX/, 'la liste d\'unités (10, 20, 25, 50, 100) est revenue');
    // La toile est hors du flux : elle ne donne plus sa taille à la boîte qu'on mesure.
    const css = lire('css/modules.css').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.match(css, /\.sc-canvas \{ position: absolute; inset: 0;/);
    assert.match(css, /\.sc-scene \{ position: relative; \}/);
});

test('L\'ATELIER LIBRE A UN CADRE FIXE, QUE L\'ÉLÈVE ÉLARGIT LUI-MÊME', () => {
    assert.deepEqual(cadreLibre(), { demiCols: 12, demiRows: 12 });
    assert.ok(VUES_LIBRES.every((v, i) => i === 0 || v > VUES_LIBRES[i - 1]));
    assert.deepEqual(cadreLibre(99), cadreLibre(VUES_LIBRES.length - 1));
    assert.deepEqual(cadreLibre(-5), cadreLibre(0));
    // Le cercle que le robot montre tient dans la vue de départ, aux deux carreaux.
    for (const c of ['10', '1']) {
        const libre = scratchGenerator.generate({ mode: 'libre', carreau: c }, { index: 0, total: 1, rng: makeRng('l') });
        const u = libre.meta.carreau, bord = 12 * u;
        const pts = executer(libre.meta.modele, libre.meta.depart).traces.flat();
        assert.ok(pts.length > 30 && pts.every((p) => Math.abs(p.x) <= bord && Math.abs(p.y) <= bord),
            `carreau ${c} : le cercle du robot sort de la feuille`);
    }
});

/* ── « VÉRIFIÉ QUE C'EST BON » : LA CORRECTION AU CARREAU PRÈS ──────────── */

test('LE MODÈLE DE CHAQUE FIGURE EST ACCEPTÉ, AUX DEUX CARREAUX', () => {
    for (const c of ['10', '1']) {
        for (const it of TOUTES(c)) {
            const r = juger(it, it.meta.modele);
            assert.equal(r.reussi, true, `${it.meta.id} (carreau ${c}) : son propre modèle est refusé`);
            assert.equal(r.manque, 0);
            assert.equal(r.enTrop, 0);
        }
    }
});

test('UN CARREAU DE TROP OU DE MOINS SUR LES CÔTÉS : REFUSÉ, SUR TOUTES LES FIGURES', () => {
    // Neuf figures sur douze l'acceptaient : la tolérance valait douze pas.
    for (const c of ['10', '1']) {
        for (const it of TOUTES(c)) {
            const u = it.meta.carreau;
            assert.equal(juger(it, allonger(it.meta.modele, u)).reussi, false, `${it.meta.id} (carreau ${c}) : un carreau de trop passe`);
            assert.equal(juger(it, allonger(it.meta.modele, -u)).reussi, false, `${it.meta.id} (carreau ${c}) : un carreau de moins passe`);
        }
    }
    assert.ok(TOLERANCE_EN_CARREAUX < 0.5 && ECART_ADMIS_EN_CARREAUX < 0.5, 'la tolérance doit rester sous le demi-carreau');
});

test('UN ANGLE FAUX DE CINQ DEGRÉS : REFUSÉ, PARTOUT OÙ LE CHAT TOURNE', () => {
    let vues = 0;
    for (const it of TOUTES('10')) {
        if (!tourne(it.meta.modele)) continue;
        vues++;
        assert.equal(juger(it, devier(it.meta.modele, 5)).reussi, false, `${it.meta.id} : +5° passe`);
        assert.equal(juger(it, devier(it.meta.modele, -5)).reussi, false, `${it.meta.id} : −5° passe`);
    }
    assert.ok(vues >= 12);
});

test('UNE ERREUR D\'UN CARREAU PÈSE AUTANT SUR UNE ROSACE QUE SUR UN TRAIT', () => {
    // Un pourcentage laissait passer d'autant plus que la figure était longue.
    // Ici, UN SEUL côté trop long d'un carreau, à la toute fin du programme.
    const carre = TOUTES('10').find((it) => it.meta.id === 'carre-main');
    const presque = carre.meta.modele.map((b, i) => (i === 6 ? { ...b, valeur: b.valeur + 10 } : b));
    const r = juger(carre, presque);
    assert.equal(r.reussi, false);
    assert.ok(r.proprete > 0.9, 'en pourcentage, ce tracé paraît propre — c\'est bien pourquoi on ne juge plus au pourcentage');
    assert.ok(r.enTrop > 0.5 && r.enTrop < 1);
    assert.match(diagnostiquer(r, {}), /trop long|Compte/);
});

test('CE QUE L\'ÉLÈVE LIT QUAND C\'EST FAUX NOMME LA BONNE ERREUR', () => {
    const toutes = TOUTES('10');
    const de = (id) => toutes.find((it) => it.meta.id === id);
    // Un carré de cinq carreaux pour six : il a TOUS ses côtés. On ne lui dit pas qu'il en manque.
    const carre = de('carre-boucle');
    const petit = diagnostiquer(juger(carre, allonger(carre.meta.modele, -10)), {});
    assert.match(petit, /trop PETITE/);
    assert.match(petit, /carreaux/);
    assert.doesNotMatch(petit, /manque/);
    assert.match(diagnostiquer(juger(carre, allonger(carre.meta.modele, 10)), {}), /trop GRANDE/);
    // Le trait coupé, tracé d'un seul trait : le chemin est bon, c'est le stylo.
    const coupe = de('trait-coupe');
    const dUnTrait = executer(coupe.meta.amorce, coupe.meta.depart);
    const r = comparerTrace(dUnTrait.traces, coupe.meta.figure, { carreau: 10 });
    assert.equal(r.reussi, false, 'sans lever le stylo, le trait coupé est refusé');
    assert.match(diagnostiquer(r, { traits: dUnTrait.traces.length, traitsVoulus: coupe.meta.figure.length }), /Lève le stylo/);
});

/* ── PLUS DE TRACÉS TRÈS SIMPLES, ET DES LEVERS DE STYLO ────────────────── */

test('DIX TRACÉS SIMPLES AVANT LE CARRÉ, DONT CINQ OÙ L\'ON LÈVE LE STYLO', () => {
    // Rémy, 3 décembre : « Rajoute encore des épreuves juste avec du dessin
    // mais sans tourner ». Trois figures sans tourner s'ajoutent aux deux du
    // 2 décembre où le stylo se levait.
    const ordre = NIVEAUX_SCRATCH.map((n) => n.id);
    const carre = ordre.indexOf('carre-main');
    assert.equal(carre, 10, `le carré à la main est la figure ${carre + 1}`);
    const avant = NIVEAUX_SCRATCH.slice(0, carre);
    assert.ok(avant.every((n) => n.difficulte <= 2 && !n.palette.includes('repeter')), 'pas de boucle avant le carré');
    const stylo = avant.filter((n) => n.palette.includes('leveStylo'));
    assert.deepEqual(stylo.map((n) => n.id), ['trait-coupe', 'pointilles', 'plus-loin', 'message-secret', 'deux-traits']);
    // Le stylo se lève SANS « aller à » : une nouveauté à la fois. Il ne se levait
    // qu'à la croix, avec les deux coordonnées en même temps.
    assert.ok(stylo.every((n) => !n.palette.includes('allerA')));
    assert.ok(ordre.indexOf('croix') > carre);
    // Les deux premières figures apprennent les deux gestes : changer un nombre, poser un bloc.
    assert.equal(NIVEAUX_SCRATCH[0].amorce.length, 1, 'la première a son bloc déjà posé');
    assert.equal(NIVEAUX_SCRATCH[1].amorce.length, 0, 'la deuxième demande de le poser soi-même');
    assert.match(NIVEAUX_SCRATCH[1].consigne, /accroche-le sous/);
});

test('LE PROGRAMME DÉJÀ POSÉ NE FAIT JAMAIS SORTIR LE CHAT DE LA FEUILLE', () => {
    // Le premier « Lancer » d'un débutant ne doit pas envoyer le chat hors du cadre.
    for (const it of TOUTES('10')) {
        if (!it.meta.amorce.length) continue;
        const cadre = cadreDeLaFigure(it.meta.figure, it.meta.depart, 10);
        const fin = executer(it.meta.amorce, it.meta.depart);
        const pts = [...fin.traces.flat(), fin.sprite];
        assert.ok(pts.every((p) => Math.abs(p.x) <= cadre.demiCols * 10 && Math.abs(p.y) <= cadre.demiRows * 10),
            `${it.meta.id} : son amorce sort du cadre`);
    }
});

test('LES SÉANCES ENREGISTRÉES RETROUVENT LEURS FIGURES : LES DOUZE NUMÉROS N\'ONT PAS BOUGÉ', () => {
    const parMarche = Object.fromEntries(NIVEAUX_SCRATCH.map((n) => [n.marche, n.id]));
    assert.deepEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'].map((m) => parMarche[m]),
        ['trait', 'angle-droit', 'carre-main', 'carre-boucle', 'triangle', 'hexagone', 'octogone', 'escalier',
            'croix', 'maison', 'etoile', 'rosace']);
    assert.equal(new Set(NIVEAUX_SCRATCH.map((n) => n.marche)).size, N, 'deux figures portent le même numéro');
    // Une séance qui avait coché « 5 » et « 6 » joue toujours le triangle puis l'hexagone.
    const cochees = [0, 1].map((i) => scratchGenerator.generate({ marches: ['5', '6'] }, { index: i, total: 2, rng: makeRng('m') }).meta.id);
    assert.deepEqual(cochees, ['triangle', 'hexagone']);
    // Et sans rien cocher, on déroule les figures dans l'ordre de la progression.
    assert.deepEqual(TOUTES('10').map((it) => it.meta.id), NIVEAUX_SCRATCH.map((n) => n.id));
    assert.deepEqual(TOUTES('10').map((it) => it.meta.niveau), NIVEAUX_SCRATCH.map((_, i) => i + 1));
});

/* ── « EXPLIQUER COMMENT ON MANIPULE LES BLOCS » ────────────────────────── */

test('LE MODE D\'EMPLOI : SIX GESTES, UN BOUTON, ET IL S\'OUVRE SEUL LA PREMIÈRE FOIS', () => {
    const src = sansCommentaires(lire('js/core/activities/scratchBlocs.js'));
    const corps = src.slice(src.indexOf('    function ouvrirLeModeDEmploi() {'), src.indexOf('    function editerNombre('));
    for (const geste of ['Ajouter un bloc', 'Changer un nombre', 'Répéter', 'Lever et poser le stylo', 'Enlever un bloc', 'Lancer, et recommencer']) {
        assert.ok(corps.includes(`titre: '${geste}'`), `il manque le geste « ${geste} »`);
    }
    // Les vraies pièces de la palette, pas un dessin qui leur ressemble.
    assert.match(corps, /vignettePalette\(modeles\[g\.piece\]/);
    // Aucune fenêtre native : c'est une fenêtre du logiciel.
    assert.match(corps, /showModal\(/);
    assert.doesNotMatch(src, /\b(alert|confirm|prompt)\(/);
    assert.match(src, /data-emploi/);
    assert.match(src, /item\.meta\.niveau === 1 && !modeDEmploiDejaVu\(\)/, 'il ne s\'ouvre plus seul sur la première figure');
    assert.match(corps, /focus\(\{ preventScroll: true \}\)/, 'le focus fait de nouveau défiler la fenêtre vers le bas');
});

test('LES NOMBRES PROPOSÉS DANS UN BLOC SONT DES CARREAUX ENTIERS', () => {
    const src = sansCommentaires(lire('js/core/activities/scratchBlocs.js'));
    assert.match(src, /const LONGUEURS_EN_CARREAUX = \[1, 2, 3, 4, 5, 6, 7, 8, 10, 12\];/);
    assert.match(src, /LONGUEURS_EN_CARREAUX\.map\(n => n \* u\)/);
    assert.match(src, /comparerTrace\(resultat\.traces, item\.meta\.figure, \{ carreau \}\)/, 'la correction ne connaît plus le carreau du niveau');
    // Chaque longueur d'un modèle se trouve sous le doigt, dans les valeurs proposées.
    const proposees = new Set([1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map((n) => n * 10));
    const lesAvancer = (script) => script.flatMap((b) => [...(b.type === 'avancer' ? [b.valeur] : []), ...(b.corps ? lesAvancer(b.corps) : [])]);
    for (const n of NIVEAUX_SCRATCH) {
        assert.ok(lesAvancer(n.modele).every((v) => proposees.has(v)), `${n.id} : une longueur n'est pas proposée`);
    }
});

/* ── « ATTENTION À CE QUE LES CASES SOIENT CARRÉES, PAS DES RECTANGLES » ─── */

test('LA SCÈNE GARDE SA TAILLE SOUS LA CARTE DE CORRECTION, ET SE REDESSINE SI SA BOÎTE CHANGE', () => {
    // Rémy, 2 décembre. Vu sur une capture au même moment : la carte « Ce n'est
    // pas ça » resserre la page, la toile était étirée sans être redessinée, et
    // les cases devenaient des rectangles. La sonde le mesure sur six écrans
    // (toile dessinée = toile affichée) ; ici on garde les deux mécanismes.
    const src = sansCommentaires(lire('js/core/activities/scratchBlocs.js'));
    // 1. Un carreau n'a qu'UN nombre de pixels, pour ses deux côtés.
    const quadrillage = src.slice(src.indexOf('    function dessinerScene(chat) {'), src.indexOf('    function legendeCarreau('));
    assert.match(quadrillage, /x <= largeur; x \+= pxCarreau/);
    assert.match(quadrillage, /y <= hauteur; y \+= pxCarreau/);
    // 2. La hauteur est verrouillée après la mesure — bordure comprise.
    assert.match(src, /boite\.style\.minHeight = `\$\{boite\.offsetHeight\}px`;/);
    const prepare = src.slice(src.indexOf('    function preparerScene() {'), src.indexOf('    function verrouillerLaScene() {'));
    assert.match(prepare, /dimensionner\(\);\s+verrouillerLaScene\(\);\s+veillerSurLaScene\(\);/);
    // 3. Si la boîte change quand même, on redessine à sa taille : jamais de toile étirée.
    const oeil = src.slice(src.indexOf('    function veillerSurLaScene() {'), src.indexOf('    function redessiner() {'));
    assert.match(oeil, /new ResizeObserver\(/);
    assert.match(oeil, /dimensionner\(\);\s+redessiner\(\);/);
    // 4. La fenêtre qui change lève le verrou avant de remesurer.
    assert.match(src, /deverrouillerLaScene\(\); dimensionner\(\); verrouillerLaScene\(\); redessiner\(\);/);
    // 5. Et la rangée de la scène respecte ce verrou : « auto », pas un nombre fixe.
    const css = lire('css/modules.css').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.match(css, /grid-template-rows: auto auto minmax\(auto, 640px\) auto 1fr auto;/);
});

test('UN TRAIT DEUX FOIS TROP COURT EST « TROP PETIT », PAS « IL MANQUE DES CÔTÉS »', () => {
    // La première figure, avec le bloc tel qu'il est posé (3 carreaux pour 6).
    // Mesuré dans le navigateur : la carte disait « Il manque un ou plusieurs
    // côtés » — à un élève qui n'a qu'un trait à tracer.
    const trait = figure(0);
    const r = juger(trait, trait.meta.amorce);
    assert.equal(r.reussi, false);
    const dit = diagnostiquer(r, { traits: 1, traitsVoulus: 1 });
    assert.match(dit, /trop PETITE/);
    assert.doesNotMatch(dit, /manque/);
    // Et une figure couchée n'est pas « la même en plus grand » qu'une figure debout.
    // Un trait DEBOUT de 3 carreaux pour un trait COUCHÉ de 6 : ce n'est pas
    // « la bonne forme en plus petit », c'est la mauvaise direction.
    const debout = [[{ x: 0, y: 0 }, { x: 0, y: 30 }]], couche = [[{ x: 0, y: 0 }, { x: 60, y: 0 }]];
    assert.doesNotMatch(diagnostiquer(comparerTrace(debout, couche, { carreau: 10 }), {}), /bonne forme/);
});

// ── PLUS DE « VALIDER » ; DES FIGURES SANS TOURNER ; LE STYLO EXPLIQUÉ ──────
//
// Rémy, 3 décembre : « enlève le bouton valider pour le chat géomètre. Si le
// chat fait le bon parcours, un message pour dire que c'est bon et on passe à
// la question suivante. Rajoute encore des épreuves juste avec du dessin mais
// sans tourner (et explique le lever de stylo) ».
//
// Le chemin entier — lancer faux, lancer juste, figure suivante — est mesuré
// dans un vrai navigateur par tools/sondeChatGeometre.mjs.

const ACTIVITE = () => sansCommentaires(lire('js/core/activities/scratchBlocs.js'));
const fonction = (src, debut) => {
    const i = src.indexOf(debut);
    assert.ok(i >= 0, `introuvable : ${debut}`);
    const j = src.indexOf('\n    }\n', i);
    return src.slice(i, j);
};

test('PLUS DE BOUTON « VALIDER » SUR UNE FIGURE : seul l\'atelier libre garde « J\'ai fini »', () => {
    const src = ACTIVITE();
    assert.match(src, /\$\{m\.libre \? '<button type="button" class="sc-btn sc-btn--ok" data-valider>J’ai fini<\/button>' : ''\}/,
        'le bouton « Valider » est revenu sur les figures');
    assert.doesNotMatch(src, /'Valider'/);
    assert.match(src, /onclick = \(\) => \(anim \? arreterLeChat\(\) : item\.meta\.libre \? lancer\(\) : lancerEtJuger\(\)\)/, '« Lancer » doit juger, et arrêter ce qui tourne');
});

test('« LANCER » JUGE : le bon parcours part à la session et passe à la figure suivante ; un faux ne compte pas', () => {
    const corps = fonction(ACTIVITE(), '    async function lancerEtJuger() {');
    assert.match(corps, /if \(bon\) \{[\s\S]*dire\('✓ C\\'est bon : le chat a repassé la figure !', 'bon'\);[\s\S]*session\.submit\(item\.answer, \{\}\);[\s\S]*res\.done[\s\S]*regTimeout\(renderNext, 700\)/,
        'le bon parcours doit dire « C\'est bon » et passer à la suite');
    // UN SEUL `submit` DANS CETTE FONCTION, et dans la branche du bon parcours :
    // un « Lancer » faux est un essai, pas une réponse.
    assert.equal((corps.match(/session\.submit\(/g) || []).length, 1);
    assert.match(corps, /dire\(`Pas encore : /, 'un lancer faux doit dire ce qui ne va pas, sur la feuille');
});

test('SANS AUCUNE AIDE PERMISE, UNE SORTIE : « Passer cette figure » au deuxième essai manqué', () => {
    const src = ACTIVITE();
    assert.match(src, /!m\.libre && !session\.policy\.hints \? '<button type="button" class="sc-btn" data-passer hidden>Passer cette figure<\/button>'/);
    assert.match(fonction(src, '    async function lancerEtJuger() {'), /if \(passer && ratesDeSuite >= 2\) passer\.hidden = false;/);
    const passer = fonction(src, '    function passerLaFigure() {');
    assert.match(passer, /session\.submit\(resumer\(script\)/, 'passer doit rendre le programme, compté faux');
});

test('LE VERDICT VIT SUR LA FEUILLE, PAR-DESSUS : il ne pousse ni la scène ni l\'atelier', () => {
    const css = lire('css/modules.css').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.match(css, /\.sc-verdict \{\s*position: absolute;/);
    assert.match(css, /\.sc-verdict:empty \{ display: none; \}/);
    assert.match(ACTIVITE(), /<div class="sc-scene"><canvas class="sc-canvas"><\/canvas>\s*<p class="sc-verdict" data-verdict role="status"/);
});

test('QUATRE FIGURES SANS TOURNER : ni « tourner » dans la palette, ni angle dans le modèle', () => {
    const ids = ['pointilles', 'plus-loin', 'message-secret', 'pointilles-boucle'];
    const tourne = (script) => script.some((b) => ['droite', 'gauche', 'orienter', 'allerA'].includes(b.type) || (b.corps && tourne(b.corps)));
    for (const id of ids) {
        const n = NIVEAUX_SCRATCH.find((x) => x.id === id);
        assert.ok(n, `la figure ${id} manque`);
        assert.ok(!n.palette.some((t) => ['droite', 'gauche', 'orienter', 'allerA'].includes(t)), `${id} : la palette fait tourner`);
        assert.ok(!tourne(n.modele), `${id} : le modèle tourne`);
        assert.ok(n.palette.includes('leveStylo') && n.palette.includes('stylo'), `${id} : sans stylo à lever`);
        assert.ok(executer(n.modele, { x: 0, y: 0, dir: 90, stylo: true }).traces.length >= 2 || id === 'plus-loin', `${id} : un seul morceau`);
    }
    // LES IDENTIFIANTS ENREGISTRÉS NE BOUGENT PAS : les séances retiennent les figures par eux.
    assert.deepEqual(ids.map((id) => NIVEAUX_SCRATCH.find((x) => x.id === id).marche), ['18', '19', '20', '21']);
    assert.equal(new Set(NIVEAUX_SCRATCH.map((n) => n.marche)).size, N, 'deux figures portent le même numéro enregistré');
    // « répéter » N'ARRIVE PAS AVANT D'AVOIR ÉTÉ MÉRITÉ : la boucle des
    // pointillés vient après celle du carré.
    const ordre = NIVEAUX_SCRATCH.map((n) => n.id);
    assert.ok(ordre.indexOf('pointilles-boucle') > ordre.indexOf('carre-boucle'));
});

test('« LE TRAIT PLUS LOIN » : le stylo est posé au départ, et le trait en trop se nomme', () => {
    const n = NIVEAUX_SCRATCH.find((x) => x.id === 'plus-loin');
    assert.equal(n.depart.stylo, true);
    assert.equal(n.modele[0].type, 'leveStylo', 'le stylo doit se lever AVANT de bouger');
    const it = scratchGenerator.generate({ marches: [n.marche] }, { rng: makeRng('p'), index: 0, total: 1 });
    const faux = executer(it.meta.amorce, it.meta.depart);
    const juge = comparerTrace(faux.traces, it.meta.figure, { carreau: 10 });
    assert.equal(juge.reussi, false, 'l\'amorce, qui trace un bout en trop, ne doit pas passer');
    const dit = diagnostiquer(juge, { traits: faux.traces.length, traitsVoulus: it.meta.figure.length, stylo: true });
    assert.match(dit, /stylo aurait dû être levé/, `diagnostic : ${dit}`);
    assert.doesNotMatch(dit, /trop GRANDE/, 'le trait est de la bonne longueur : ce n\'est pas une figure trop grande');
});

test('LE STYLO EXPLIQUÉ : une fenêtre la première fois, le chemin levé en pointillés, l\'état dans le coin', () => {
    const src = ACTIVITE();
    assert.match(src, /parleDuStylo\(item\.meta\) && !styloDejaVu\(\)/, 'la fenêtre du stylo ne s\'ouvre plus seule');
    assert.match(src, /data-stylo/);
    const fen = fonction(src, '    function ouvrirLeStylo() {');
    assert.match(fen, /showModal\('Le stylo du chat'/);
    assert.match(fen, /piece: 'leveStylo'/);
    assert.match(fen, /piece: 'stylo'/);
    // Le chemin stylo levé est gardé pendant l'animation, et dessiné en pointillés.
    assert.match(src, /if \(\(e\.bloc\.type === 'avancer' \|\| e\.bloc\.type === 'allerA'\) && !e\.stylo\) \{/);
    assert.match(fonction(src, '    function dessinerScene(chat) {'), /ctx\.setLineDash\(\[tiret, tiret\]\);\s*tracer\(cheminSansTrait/);
    assert.match(fonction(src, '    function dessinerScene(chat) {'), /dessinerLeStylo\(/);
});


test('SUR UNE PETITE FEUILLE, LA PHRASE TIENT SUR UNE LIGNE, ET UN DOIGT L\'OUVRE OU LA RETIRE', () => {
    // Rémy, 3 décembre : « oui fais le 3 ». MESURÉ à 360 × 640 : la phrase
    // couvrait 63 % d'une feuille de 130 px ; pliée, 25 %.
    const src = ACTIVITE();
    assert.match(src, /const FEUILLE_COURTE_PX = 200;/);
    const corps = fonction(src, '    function dire(texte, genre = \'\') {');
    assert.match(corps, /genre !== 'bon' && scene && scene\.clientHeight < FEUILLE_COURTE_PX/, 'la phrase ne se plie plus sur une petite feuille');
    assert.match(corps, /t\.textContent = texte;/, 'le texte entier doit rester dans la page, pour qui ne voit pas l\'écran');
    const doigt = fonction(src, '    function toucherLeVerdict() {');
    assert.match(doigt, /classList\.add\('sc-verdict--ouvert'\)/);
    assert.match(doigt, /dire\(''\)/, 'un doigt sur la phrase ouverte doit la retirer');
    assert.match(src, /verdict\.onclick = \(\) => toucherLeVerdict\(\);/);
    const css = lire('css/modules.css').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.match(css, /\.sc-verdict--court:not\(\.sc-verdict--ouvert\) \.sc-verdict-texte \{\s*white-space: nowrap; overflow: hidden; text-overflow: ellipsis;/);
    assert.doesNotMatch(css.slice(css.indexOf('.sc-verdict {'), css.indexOf('.sc-verdict-texte')), /pointer-events: none/, 'la phrase ne répond plus au doigt');
});

/* ── « QU'IL N'Y AIT AUCUN BUG ET QUE L'ON PUISSE BIEN SERRER LES BLOCS » ── */
//
// Remarque 259. Les gestes se mesurent dans un navigateur
// (tools/sondeChatBoucle.mjs, à la souris et au doigt) ; ici on garde les
// mécanismes sans lesquels chacun de ces défauts reviendrait.

test('L\'ATELIER DES FIGURES : le nombre tapé reste, le chat s\'arrête, un geste se défait', () => {
    const src = ACTIVITE();
    const editer = src.slice(src.indexOf('    function editerNombre('), src.indexOf('    function fermerSiDehors('));
    // Le foyer donné pendant l'appui était repris par le navigateur : 80 tapé, 50 gardé.
    assert.match(editer, /regTimeout\(\(\) => \{ if \(champInput\.isConnected\) \{ champInput\.focus\(/);
    assert.match(editer, /pop\.garder = poser;/);
    assert.match(src.slice(src.indexOf('    function fermerSiDehors('), src.indexOf('    function fermerPavé(')), /if \(pop\.garder\) pop\.garder\(\)/, 'quitter le pavé perd de nouveau le nombre');
    assert.match(editer, /data-signe/, 'le clavier d\'un iPhone n\'a pas de signe moins');
    // Effacer, vider, défaire : le chat s'arrête d'abord.
    for (const quoi of ['clear', 'vider', 'defaire']) assert.match(src, new RegExp(`\\[data-${quoi}\\]'\\)\\.onclick = \\(\\) => \\{\\s*arreterLeChat\\(\\);`), quoi);
    // Le rattrapage se compte d'avance : comparer l'heure à chaque tour a gelé l'onglet.
    assert.match(src, /const entiers = Math\.min\(etapes\.length - 1 - i, Math\.floor\(/);
    assert.match(src, /resultat\.debordement \?/, 'une coupure à vingt mille blocs ne se dit plus');
});

test('L\'ATELIER : une boucle vide enveloppe, rien ne sort du cadre, la palette défile au doigt', () => {
    const at = sansCommentaires(lire('js/core/activities/scratchAtelier.js'));
    assert.match(at, /const avale = tenue\.modele\.bouche && !tenue\.child && !tenue\.next;/);
    const pose = at.slice(at.indexOf('    appliquerAimant(tenue) {'), at.indexOf('    dimensionner() {'));
    assert.match(pose, /if \(c\.enveloppe\) \{[\s\S]*?tenue\.child = suite; suite\.parent = tenue;/);
    assert.match(pose, /Math\.max\(racine\.y, racine === this\.chapeau \? racine\.y : cadre\.h \+ 4\)/, 'une pile coiffée tout en haut sort de nouveau du cadre');
    assert.match(at, /ev\.type === 'pointercancel' && neuf/, 'la palette qui défile poserait un bloc');
    assert.match(at, /premier\.jetee = true;/, 'annuler rendrait un bloc jeté à moitié');
    assert.match(lire('css/modules.css'), /touch-action: pan-y; flex-shrink: 0; line-height: 0;/);
});

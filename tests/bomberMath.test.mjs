// BOMBER-MATH — chaque caisse dit vrai, et l'arène se gagne sans piège.
//
// Rémy, remarque 115 : « 2. Oui » — toutes les erreurs mathématiques de sa
// page corrigées, selon la convention française. Ses calculs étaient bien
// classés ; ses LIBELLÉS disaient autre chose que ses listes (« table de 4 »
// avec 44 et 48, « supérieurs à 0,5 » qui refusait 0,5, « Développements »
// pour « (x + 3)(x + 3) »). On CALCULE donc chaque caisse de chaque liste, et
// c'est le LIBELLÉ de la règle qui dit ce qu'il faut vérifier : une règle
// dont le libellé n'est pas reconnu fait tomber l'épreuve.
//
// Et puisqu'un piège coûte maintenant des points, l'arène ne doit jamais en
// IMPOSER un : c'est la seconde moitié de ce fichier.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
    BANQUES_BM, NIVEAUX_BM, PENALITE_PIEGE, COLS, ROWS, MUR, CAISSE, VIDE, PORTEE_DE_DEPART, PORTEE_MAX,
    tirerUneRegle, competencesDuNiveau, grilleVide, nombresDuStage, poserLesCaisses, seGagneSansPiege,
    morceauxCoupables, joindreMorceaux, disposerSurLaCaisse, ecrireMoins
} from '../js/games/bomberMathRegles.js';
import { valeurDExpression as valeur, sansCommentaires } from './helpers.mjs';
import { SKILLS } from '../js/data/skills.js';
import { calculExercises as CALCUL } from '../js/data/calcul.js';
import { CASE_MIN, zoneDeTexte, LARGEUR_TELEPHONE, dispositionLarge } from '../js/games/bomberMathMoteur.js';

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

/** Un générateur qui rejoue le même tirage (mulberry32). */
function graine(n) {
    let a = n >>> 0;
    return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const proche = (a, b) => Math.abs(a - b) < 1e-9;
const entier = (v) => proche(v, Math.round(v));
const premier = (v) => {
    if (!entier(v) || v < 2) return false;
    for (let d = 2; d * d <= v; d++) if (v % d === 0) return false;
    return true;
};
const POUR_X = [-2, 0.5, 1, 3, 7];

/** Ce que la règle demande, lu dans son libellé. */
function verificateur(label) {
    const l = ecrireMoins(label).replace(/−/g, '-');
    let m;
    if ((m = /^Multiples de (\d+)$/.exec(l))) return (e) => entier(valeur(e)) && Math.round(valeur(e)) % Number(m[1]) === 0;
    if ((m = /^Diviseurs de (\d+)$/.exec(l))) return (e) => entier(valeur(e)) && Number(m[1]) % Math.round(valeur(e)) === 0;
    if ((m = /^Nombres divisibles par (\d+)$/.exec(l))) return (e) => entier(valeur(e)) && Math.round(valeur(e)) % Number(m[1]) === 0;
    if (l === 'Nombres pairs') return (e) => entier(valeur(e)) && Math.round(valeur(e)) % 2 === 0;
    if (l === 'Nombres premiers') return (e) => premier(valeur(e));
    if (l === 'Nombres premiers (jusqu\'à 97)') return (e) => premier(valeur(e)) && valeur(e) <= 97;
    if ((m = /^Décimaux strictement supérieurs à (\S+)$/.exec(l))) return (e) => valeur(e) > valeur(m[1]) + 1e-12;
    // « SUPÉRIEUR À » EST LARGE EN FRANCE : sans « strictement », l'égalité passe.
    if ((m = /^Nombres supérieurs à (\S+)$/.exec(l))) return (e) => valeur(e) >= valeur(m[1]) - 1e-12;
    if ((m = /^Calculs égaux à (\S+)(?: \(priorités\))?$/.exec(l))) return (e) => proche(valeur(e), valeur(m[1]));
    // « POSITIF » ET « NÉGATIF » AUSSI : 0 est l'un et l'autre.
    if (l === 'Sommes strictement positives' || l === 'Puissances strictement positives') return (e) => valeur(e) > 1e-12;
    if (l === 'Sommes strictement négatives') return (e) => valeur(e) < -1e-12;
    if (l === 'Produits ou quotients positifs') return (e) => valeur(e) >= -1e-12;
    if (l === 'Produits ou quotients négatifs') return (e) => valeur(e) <= 1e-12;
    if (l === 'Carrés parfaits') return (e) => { const v = valeur(e); return entier(v) && v >= 0 && entier(Math.sqrt(v)); };
    if (l === 'Racines carrées entières') return (e) => entier(valeur(e));
    if ((m = /^Expressions égales à (.+)$/.exec(l))) {
        const cible = m[1];
        return (e) => POUR_X.every((x) => proche(valeur(e, x), valeur(cible, x)));
    }
    if ((m = /^Images > 0 par f\(x\) = (.+)$/.exec(l))) {
        const f = m[1];
        return (e) => {
            const a = /^f\((.+)\)$/.exec(e);
            return !!a && valeur(f, valeur(a[1])) > 1e-12;
        };
    }
    if ((m = /^Solutions de (.+) = 0$/.exec(l))) return (e) => proche(valeur(m[1], valeur(e)), 0);
    if (l === 'Écritures scientifiques') {
        return (e) => {
            const s = /^(-?\d+(?:,\d+)?) × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/.exec(e);
            if (!s) return false;
            const a = Math.abs(Number(s[1].replace(',', '.')));
            return a >= 1 && a < 10;
        };
    }
    return null;
}

const toutesLesRegles = () => Object.entries(BANQUES_BM).flatMap(([n, b]) => b.map((r) => ({ niveau: n, ...r })));

// ── CE QUE LES CAISSES PORTENT ───────────────────────────────────────────

test('CHAQUE bonne caisse vérifie sa règle, et CHAQUE piège ne la vérifie pas', () => {
    const regles = toutesLesRegles();
    assert.equal(regles.length, 27, 'les 27 règles de sa page');
    const fautes = [];
    for (const r of regles) {
        const verifie = verificateur(r.regle);
        if (!verifie) { fautes.push(`${r.niveau} · « ${r.regle} » : aucun vérificateur ne lit ce libellé`); continue; }
        for (const e of r.valides) if (!verifie(e)) fautes.push(`${r.niveau} · ${r.regle} : « ${e} » est donnée BONNE, et ne vérifie pas la règle`);
        for (const e of r.pieges) if (verifie(e)) fautes.push(`${r.niveau} · ${r.regle} : « ${e} » est donnée PIÈGE, et vérifie la règle`);
    }
    assert.deepEqual(fautes, []);
});

test('les libellés disent ce que les listes contiennent', () => {
    for (const r of toutesLesRegles()) {
        // Une table s'arrête à 10 fois : 44, 77, 99 n'y sont pas.
        assert.doesNotMatch(r.regle, /table de/i, `« ${r.regle} » : une table s'arrête à 10 fois`);
        // « (x + 3)(x + 3) » est égale à (x + 3)², ce n'est pas un développement.
        assert.doesNotMatch(r.regle, /^Développements/, `« ${r.regle} » : ses bonnes caisses ne sont pas toutes des développements`);
        // « positif » / « négatif » / « supérieur » refusant 0 ou la borne : le DIRE.
        if (/positi|négati/.test(r.regle) && r.pieges.some((e) => proche(valeur(e), 0))) {
            assert.match(r.regle, /strictement/, `« ${r.regle} » refuse une caisse qui vaut 0, positive ET négative en France`);
        }
    }
});

test('chaque règle a sa compétence, et le catalogue la déclare', () => {
    const fiche = CALCUL.find((e) => e.id === 'calc-bomber-math');
    assert.ok(fiche, 'calc-bomber-math est au catalogue');
    for (const r of toutesLesRegles()) {
        assert.ok(SKILLS[r.competence], `${r.regle} : la compétence ${r.competence} n'existe pas`);
        assert.ok(fiche.skills.includes(r.competence), `${r.competence} manque aux compétences de l'exercice`);
    }
    for (const n of Object.keys(NIVEAUX_BM)) assert.ok(competencesDuNiveau(n).length >= 3);
    assert.deepEqual(fiche.paramSchema[0].options.map((o) => o.value), ['choix', ...Object.keys(NIVEAUX_BM)]);
});

test('le vrai signe moins à l\'affichage, sur chaque caisse et chaque règle', () => {
    for (const r of toutesLesRegles()) {
        for (const t of [r.regle, ...r.valides, ...r.pieges]) {
            assert.doesNotMatch(ecrireMoins(t), /(^|[\s(])-(?=[\dx(√])/, `« ${t} » garde un trait d'union`);
        }
    }
    assert.equal(ecrireMoins('(-3) + (+8)'), '(−3) + (+8)');
    assert.equal(ecrireMoins('x² - 6x + 9'), 'x² − 6x + 9');
});

test('jamais deux fois de suite la même règle, comme sa page', () => {
    const rng = graine(7);
    let precedent = -1;
    for (let i = 0; i < 300; i++) {
        const { indice } = tirerUneRegle('5e', precedent, rng);
        assert.notEqual(indice, precedent);
        precedent = indice;
    }
});

// ── L'ARÈNE ──────────────────────────────────────────────────────────────

test('l\'arène est celle de sa page : 13 × 11, un pilier sur chaque case paire', () => {
    const g = grilleVide();
    assert.equal(g.length, ROWS);
    assert.equal(g[0].length, COLS);
    assert.equal(g[2][2], MUR);
    assert.equal(g[1][1], VIDE);
    assert.deepEqual(nombresDuStage(1), { boss: false, bonnes: 7, pieges: 6 });
    assert.deepEqual(nombresDuStage(3), { boss: true, bonnes: 6, pieges: 5 });
});

test('« se gagne sans piège » voit un piège qui barre le seul chemin', () => {
    // Un couloir : le départ en (1,1), un piège en (3,1), la seule bonne
    // caisse en (5,1), et des murs partout ailleurs. Pour atteindre la bonne,
    // il FAUT détruire le piège.
    const g = grilleVide().map((l) => l.map(() => MUR));
    for (let c = 1; c <= 6; c++) g[1][c] = VIDE;
    g[1][3] = CAISSE;
    g[1][5] = CAISSE;
    const couloir = new Map([['3,1', false], ['5,1', true]]);
    assert.equal(seGagneSansPiege(g, couloir, 2), false);
    // Le même couloir, le piège ôté : il se gagne.
    const g2 = g.map((l) => l.slice());
    g2[1][3] = VIDE;
    assert.equal(seGagneSansPiege(g2, new Map([['5,1', true]]), 2), true);
    // Une bombe ne se pose pas là où l'on ne peut pas s'abriter : ici, tout le
    // couloir est dans le souffle d'une portée de 6.
    const g3 = grilleVide().map((l) => l.map(() => MUR));
    g3[1][1] = VIDE; g3[1][2] = VIDE; g3[1][3] = CAISSE;
    assert.equal(seGagneSansPiege(g3, new Map([['3,1', true]]), 6), false);
});

test('CHAQUE arène tirée se gagne sans détruire un seul piège, à toute portée', () => {
    let arenes = 0, essaisMax = 0;
    const fautes = [];
    for (const r of toutesLesRegles()) {
        for (let stage = 1; stage <= 9; stage++) {
            for (let k = 0; k < 4; k++) {
                const a = poserLesCaisses(r, stage, graine(stage * 101 + k * 7 + r.regle.length));
                arenes++;
                essaisMax = Math.max(essaisMax, a.essais);
                const carte = new Map(a.caisses.map((c) => [`${c.c},${c.r}`, c.valide]));
                if (!a.gagnable || !seGagneSansPiege(a.grille, carte, PORTEE_DE_DEPART) || !seGagneSansPiege(a.grille, carte, PORTEE_MAX)) {
                    fautes.push(`${r.regle}, stage ${stage} : arène qui impose un piège`);
                }
                // Le coin de départ reste libre, et aucune caisse sur un pilier.
                for (const [c, rr] of [[1, 1], [2, 1], [1, 2]]) assert.equal(a.grille[rr][c], VIDE);
                for (const c of a.caisses) assert.ok(!(c.r % 2 === 0 && c.c % 2 === 0));
                const { bonnes } = nombresDuStage(stage);
                assert.equal(a.caisses.filter((c) => c.valide).length, Math.min(bonnes, r.valides.length));
            }
        }
    }
    assert.deepEqual(fautes, []);
    assert.ok(arenes >= 900, `${arenes} arènes`);
});

test('UN PIÈGE COÛTE DES POINTS : cent, dans le moteur', () => {
    assert.equal(PENALITE_PIEGE, 100);
    const moteur = sansCommentaires(lire('js/games/bomberMathMoteur.js'));
    const i = moteur.indexOf('destroyCrate(c, r) {');
    const fin = moteur.indexOf('spawnRandomPowerup(x, y) {', i);
    const corps = moteur.slice(i, fin);
    const piege = corps.slice(corps.indexOf('} else {'));
    assert.match(piege, /this\.score -= PENALITE_PIEGE/, 'la branche du piège retire PENALITE_PIEGE');
    assert.match(moteur, /const arene = poserLesCaisses\(regle, stageNum\)/, 'le moteur pose ses caisses par poserLesCaisses');
});

// ── LA MISE EN CAISSE ────────────────────────────────────────────────────

/**
 * LES LARGEURS RÉELLES de la police des caisses (« 800 system-ui »), pour une
 * police de 1 px, LUES dans Chromium par tools/tmp/bomberTaille.mjs le 8
 * décembre. Un signe absent compte 0,7 : plus large que tous ceux-ci.
 */
const LARGEURS = {
    0: 0.692, 1: 0.441, 2: 0.638, 3: 0.657, 4: 0.688, 5: 0.652, 6: 0.662, 7: 0.588, 8: 0.664, 9: 0.662,
    ' ': 0.219, ',': 0.353, '×': 0.686, '−': 0.686, '÷': 0.686, '+': 0.686, '(': 0.382, ')': 0.382,
    '⁴': 0.498, '²': 0.467, '³': 0.482, '⁶': 0.488, '⁵': 0.488, x: 0.594, '√': 0.686, f: 0.41, '⁻': 0.487, '¹': 0.345
};
const mesurer = (t) => [...t].reduce((s, ch) => s + (LARGEURS[ch] ?? 0.7), 0);

test('un calcul se coupe devant un signe, jamais dans une parenthèse ni un nombre', () => {
    const textes = (t) => morceauxCoupables(t).map((m) => m.texte);
    assert.deepEqual(textes('2 + 5 × 2'), ['2', '+ 5', '× 2']);
    assert.deepEqual(textes('(+10) + (-7)'), ['(+10)', '+ (-7)']);
    assert.deepEqual(textes('3 × (2 + 2)'), ['3', '× (2 + 2)']);
    assert.deepEqual(textes('(x + 3)(x + 3)'), ['(x + 3)', '(x + 3)']);
    assert.deepEqual(textes('7,05 × 10⁻¹'), ['7,05', '× 10⁻¹']);
    assert.deepEqual(textes('-2⁴'), ['-2⁴']);
    for (const r of toutesLesRegles()) {
        for (const t of [...r.valides, ...r.pieges]) {
            assert.equal(joindreMorceaux(morceauxCoupables(t)), t, `« ${t} » perd ou gagne un signe en se coupant`);
        }
    }
});

test('SUR UNE CAISSE DE TÉLÉPHONE, chaque calcul tient en 10 px au moins', () => {
    // La plus petite case que le moteur s'autorise (CASE_MIN), moins le cadre.
    // Sa page, sur une ligne, descendait à 7 px — et débordait.
    const zone = zoneDeTexte(CASE_MIN);
    const trop = [];
    for (const r of toutesLesRegles()) {
        for (const t of [...r.valides, ...r.pieges]) {
            const m = disposerSurLaCaisse(ecrireMoins(t), { largeur: zone, hauteur: zone, mesurer, tailleMax: Math.floor(CASE_MIN * 0.36) });
            assert.ok(m.lignes.length <= 3);
            const large = Math.max(...m.lignes.map((l) => mesurer(l))) * m.taille;
            assert.ok(large <= zone + 1e-9, `« ${t} » déborde`);
            assert.ok(m.lignes.length * m.taille * 1.06 <= zone + 1e-9, `« ${t} » déborde en hauteur`);
            if (m.taille < 10) trop.push(`${t} (${m.taille.toFixed(1)} px)`);
        }
    }
    assert.deepEqual(trop, []);
});

// ── LE MOTEUR ET LE PONT ─────────────────────────────────────────────────

const MOTEUR = sansCommentaires(lire('js/games/bomberMathMoteur.js'));
const PONT = sansCommentaires(lire('js/games/bomberMath.js'));

test('« Pas de carnet » : le pont ne rapporte jamais une erreur', () => {
    // Rémy, remarque 115. Un stage réussi est une réussite de l'étape, sous
    // la compétence de sa règle ; rien d'autre ne remonte.
    assert.ok(!/onWrongAnswer/.test(PONT), 'le pont appelle onWrongAnswer');
    assert.match(PONT, /stageReussi\([^)]*\)\s*\{[\s\S]*onCorrectAnswer\(null, regle && regle\.competence/);
    assert.match(MOTEUR, /options\.surStage\(\{ stage: this\.stage, regle: this\.currentRuleObj, niveau: this\.grade \}\)/);
    assert.match(lire('js/core/activities/index.js'), /'bomber-math',\s*\n/, 'l\'exercice doit être déclaré sans note');
});

test('en quittant, tout s\'arrête : boucle, clavier, son', () => {
    // Sa page relançait sa boucle sans fin et écoutait la fenêtre pour
    // toujours (resize, keydown, keyup, load).
    assert.ok(!/window\.addEventListener/.test(MOTEUR), 'un écouteur de fenêtre qu\'on ne détache pas');
    assert.ok(!/document\.getElementById/.test(MOTEUR), 'document.getElementById ne voit rien dans une racine d\'ombre');
    assert.match(MOTEUR, /cancelAnimationFrame\(idBoucle\)/);
    assert.match(MOTEUR, /if \(arrete\) return;\s*if \(!this\.lastTime\)/, 'la boucle s\'arrête d\'elle-même');
    assert.match(MOTEUR, /removeEventListener\(type, f, o\)/);
    assert.match(MOTEUR, /sound\.ctx\.close\(\)/);
    assert.match(MOTEUR, /observateur\.disconnect\(\)/);
    assert.match(PONT, /pause\(\)\s*\{[\s\S]*?this\.jeu\.arreter\(\)/);
});

test('le stockage peut être refusé : rien ne l\'appelle sans garde', () => {
    const appels = MOTEUR.match(/localStorage\.\w+/g) || [];
    assert.deepEqual(appels, ['localStorage.getItem', 'localStorage.setItem'], 'seuls « lire » et « ecrire » touchent au stockage');
    assert.ok(!/\b(alert|confirm|prompt)\(/.test(MOTEUR), 'aucune fenêtre native');
});

test('ce qui se montre passe par le vrai moins et les fractions en colonnes', () => {
    assert.match(MOTEUR, /\$\('hud-rule'\)\.innerHTML = montrer\(this\.currentRule\)/);
    assert.match(MOTEUR, /\$\('pause-rule-text'\)\.innerHTML = montrer\(this\.currentRule\)/);
    assert.match(MOTEUR, /Devant toi : <b>\$\{montrer\(caisse\.text\)\}<\/b>/);
    assert.match(MOTEUR, /this\.miseEnCaisse\(ecrireMoins\(text\), largeur, hauteur\)/);
    assert.match(MOTEUR, /fillText\(ecrireMoins\(this\.currentRule\)/);
    // Aucun « -1 » écrit avec un trait d'union dans ce que le jeu affiche.
    assert.ok(!/'-1 |BOSS -1/.test(MOTEUR));
});

test('LE HÉROS N\'EST PLUS CELUI D\'UN JEU EXISTANT', () => {
    // Remarque 114 : le nom reste, le héros est redessiné. Celui de sa page :
    // casque blanc (#f8fafc), visière chair (#fde68a), pompon rose (#f43f5e),
    // bottes roses (#e11d48).
    const i = MOTEUR.indexOf('drawPlayer(ctx, ts) {');
    const corps = MOTEUR.slice(i, MOTEUR.indexOf('roundRect(ctx, x, y, w, h, radius) {', i));
    for (const couleur of ['#fde68a', '#e11d48', '#f43f5e', '#fecdd3']) {
        assert.ok(!corps.includes(couleur), `le héros porte encore ${couleur}`);
    }
});

// ── REMARQUE 142 : TOUTE L'ARÈNE, SANS DÉFILER, SUR UN POSTE OU UNE TABLETTE ──
//
// Rémy : « je ne veux pas scroller pour bomber math, sur écran ou tablette »,
// puis « regarde la place dispo dans la fenetre ». MESURÉ avant, à 1430 × 732
// (`tools/tmp/r142jeu.mjs`) : 494 px de haut pour onze rangées, le moteur
// passait en mode « téléphone » et l'arène défilait ; après, bandeau à gauche,
// cases de 55 px et arène entière.

test('LA DISPOSITION LARGE SE DÉCIDE SUR LA BOÎTE DU JEU', () => {
    // Sa fenêtre, le poste 1280 × 720, une tablette couchée (4/3) : large.
    assert.ok(dispositionLarge(1390, 622));
    assert.ok(dispositionLarge(1240, 610));
    assert.ok(dispositionLarge(984, 658));
    // Une tablette debout, un téléphone, une boîte presque carrée : non.
    assert.ok(!dispositionLarge(780, 1070));
    assert.ok(!dispositionLarge(350, 700));
    assert.ok(!dispositionLarge(1000, 900));
    // Et la classe est posée d'après la taille de #app, par un observateur.
    // À sa taille de MISE EN PAGE (offsetWidth) : l'aperçu du volet réduit le
    // jeu d'un bloc, et getBoundingClientRect rendrait la taille réduite.
    assert.match(MOTEUR, /this\.app\.classList\.toggle\('bm-large', dispositionLarge\(this\.app\.offsetWidth, this\.app\.offsetHeight\)\)/);
    assert.match(MOTEUR, /this\.observateurDisposition\.observe\(this\.app\)/);
});

test('HORS DU TÉLÉPHONE, L\'ARÈNE TIENT TOUJOURS : ELLE NE DÉFILE PAS', () => {
    const i = MOTEUR.indexOf('resizeCanvas() {');
    const corps = MOTEUR.slice(i, MOTEUR.indexOf('\n    }', i));
    // La case « tient tout » dès qu'on n'est pas au téléphone — même sous CASE_MIN.
    assert.match(corps, /const auTelephone = this\.app && this\.app\.offsetWidth < LARGEUR_TELEPHONE;/);
    assert.match(corps, /if \(rawTile >= CASE_MIN \|\| !auTelephone\) \{\s*this\.tileSize = Math\.max\(16, rawTile\);/,
        'sur un poste, l\'arène repasserait en mode « téléphone » et défilerait');
    // Une tablette debout (780 px de jeu) n'est PAS un téléphone.
    assert.ok(LARGEUR_TELEPHONE <= 760);
});

test('EN DISPOSITION LARGE, LE BANDEAU EST À GAUCHE ET L\'ARÈNE PREND TOUTE LA HAUTEUR', () => {
    const STYLE = lire('js/games/bomberMathMoteur.js');
    assert.match(STYLE, /#app\.bm-large \{\s*\n\s*display: grid;\s*\n\s*grid-template-columns: clamp\(220px, 22%, 290px\) minmax\(0, 1fr\);/);
    assert.match(STYLE, /#app\.bm-large #hud \{\s*\n\s*grid-column: 1; grid-row: 1;/);
    assert.match(STYLE, /#app\.bm-large #arena-wrapper \{ grid-column: 2; grid-row: 1; \}/);
});

// ── LA BOMBE SOUS LE HÉROS, ET LE DOIGT — 13 décembre ───────────────────────
//
// Rémy : « quand on met une bombe et qu'on se déplace, ça bloque ». Le héros
// (rayon 0,34) touche encore la case de sa bombe tant que son centre en est à
// moins de 0,84 ; le moteur la rendait solide dès 0,72. Entre les deux, chaque
// pas était refusé.

import { chevaucheLaCase, pasVersLeDoigt } from '../js/games/bomberMathRegles.js';
import { sansCommentaires as sansCommentairesBM } from './helpers.mjs';
import { readFileSync as lireBM } from 'node:fs';

test('LE HÉROS TOUCHE SA BOMBE JUSQU\'À 0,84 CASE DE SON CENTRE, pas 0,72', () => {
    // Bombe en (5, 3), héros qui part de son centre vers la droite.
    for (const d of [0, 0.3, 0.6, 0.72, 0.8, 0.83]) {
        assert.ok(chevaucheLaCase(5.5 + d, 3.5, 0.34, 5, 3), `à ${d} il la touche encore`);
    }
    for (const d of [0.85, 1, 1.5]) {
        assert.ok(!chevaucheLaCase(5.5 + d, 3.5, 0.34, 5, 3), `à ${d} il l'a quittée`);
    }
});

test('EN QUITTANT SA BOMBE PAS À PAS, LE HÉROS N\'EST JAMAIS FIGÉ', () => {
    // La règle du moteur, rejouée : la bombe devient solide quand le héros ne
    // la touche plus ; un pas qui ferait toucher une bombe solide est refusé.
    let x = 5.5, solide = false;
    for (let i = 0; i < 40; i++) {
        if (!solide && !chevaucheLaCase(x, 3.5, 0.34, 5, 3)) solide = true;
        const suivant = x + 0.05;
        assert.ok(!(solide && chevaucheLaCase(suivant, 3.5, 0.34, 5, 3)), `figé à x = ${x.toFixed(2)}`);
        x = suivant;
    }
});

test('LE MOTEUR DEMANDE SI LE HÉROS TOUCHE ENCORE LA BOMBE, et n\'a plus de seuil en dur', () => {
    const src = sansCommentairesBM(lireBM('js/games/bomberMathMoteur.js', 'utf8'));
    const i = src.indexOf('b.ownerPassed = true');
    assert.ok(i > 0);
    const bloc = src.slice(src.lastIndexOf('if (', i), i);
    assert.match(bloc, /chevaucheLaCase\(this\.player\.x, this\.player\.y, this\.player\.radius, b\.c, b\.r\)/);
    assert.ok(!/0\.72/.test(bloc), 'le seuil de 0,72 est revenu');
});

test('LE HÉROS VA VERS LE DOIGT, UN AXE À LA FOIS, et s\'arrête dessous', () => {
    assert.deepEqual(pasVersLeDoigt(1.5, 1.5, 6.5, 2.5), { premier: { vx: 1, vy: 0 }, second: { vx: 0, vy: 1 } });
    assert.deepEqual(pasVersLeDoigt(1.5, 5.5, 1.6, 1.5), { premier: { vx: 0, vy: -1 }, second: null });
    assert.deepEqual(pasVersLeDoigt(3.5, 3.5, 3.6, 3.4), { premier: null, second: null });
});

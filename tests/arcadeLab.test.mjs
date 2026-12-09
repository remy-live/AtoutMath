// DIVI-BULLES ET BUBBLE MATH — les calculs de Rémy, et ce qui ne doit plus
// donner la réponse.
//
// Rémy, remarque 130 : « il y a deux jeux, tu me les intègres », puis
// « Divi-Bulles » et « Couleurs sans lien ». Ses listes étaient justes ; on
// les CALCULE quand même, pour que la prochaine vague ou la prochaine famille
// qu'on ajoutera le soit aussi.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
    DIVISEURS, pgcd, plusPetitFacteurPremier, VAGUES_NOMBRES, VAGUES_FRACTIONS, BOSS, COULEURS_BULLES,
    PAIRES_100, PAIRES_90, FAMILLES, POURCENT, faitsDesTables, valeurDEcriture, competenceBubble,
    MODES_BUBBLE, MODES_DIVI, COMPETENCE_DIVI
} from '../js/games/arcadeLabBanques.js';
import { sansCommentaires } from './helpers.mjs';
import { SKILLS } from '../js/data/skills.js';

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const MOTEUR = sansCommentaires(lire('js/games/arcadeLabMoteur.js'));
const DIVI = sansCommentaires(lire('js/games/diviBulles.js'));
const BUBBLE = sansCommentaires(lire('js/games/bubbleMath.js'));
const corpsDe = (src, debut, fin) => {
    const i = src.indexOf(debut);
    assert.ok(i >= 0, `« ${debut} » existe`);
    return src.slice(i, src.indexOf(fin, i + debut.length));
};

/** Un nombre se décompose-t-il jusqu'à 1 avec 2, 3, 5 et 7 seulement ? */
const seDecompose = (n) => {
    for (const p of DIVISEURS) while (n % p === 0) n /= p;
    return n === 1;
};

// ── DIVI-BULLES ───────────────────────────────────────────────────────────

test('chaque bulle se divise jusqu\'à 1 avec 2, 3, 5 et 7 — boss compris', () => {
    const fautes = [];
    for (const vague of VAGUES_NOMBRES) for (const { val } of vague) if (!seDecompose(val)) fautes.push(val);
    for (const b of BOSS) if (!seDecompose(b)) fautes.push(b);
    assert.deepEqual(fautes, []);
    assert.equal(plusPetitFacteurPremier(420), 2);
    assert.equal(plusPetitFacteurPremier(35), 5);
});

test('chaque fraction devient irréductible avec 2, 3, 5 et 7, et ne l\'est pas au départ', () => {
    for (const vague of VAGUES_FRACTIONS) {
        for (const { num, den } of vague) {
            const g = pgcd(num, den);
            assert.ok(g > 1, `${num}/${den} est déjà irréductible`);
            assert.ok(seDecompose(g), `${num}/${den} : le PGCD ${g} demande un autre diviseur que 2, 3, 5, 7`);
        }
    }
});

test('chaque mode de Divi-Bulles a sa compétence, et elle existe', () => {
    for (const m of Object.keys(MODES_DIVI)) assert.ok(SKILLS[COMPETENCE_DIVI[m]], m);
});

test('la couleur d\'une bulle ne dit plus quel diviseur la coupe', () => {
    // Sa page : « if (target % 7 === 0) return '#10b981' » — la couleur du bouton ÷7.
    const couleur = corpsDe(MOTEUR, 'getColorForBubble(b) {', '\n    }');
    assert.doesNotMatch(couleur, /%\s*[2357]/, 'la couleur dépend encore de la divisibilité');
    for (const c of ['#38bdf8', '#a855f7', '#f59e0b', '#10b981']) {
        assert.ok(!COULEURS_BULLES.includes(c), `${c} est la couleur d'un bouton de diviseur`);
    }
    assert.match(MOTEUR, /couleur: data\.couleur \|\| auHasard\(COULEURS_BULLES\)/);
});

test('une erreur ne s\'écrit plus « 12 ÷ 5 ✗ » (12 ÷ 5 = 2,4)', () => {
    assert.doesNotMatch(MOTEUR, /÷ \$\{div\} ✗/);
    assert.match(MOTEUR, /`\$\{div\} ne divise pas \$\{b\.val\} ✗`/);
    assert.match(MOTEUR, /ne se simplifie pas par \$\{div\} ✗/);
});

// ── BUBBLE MATH ───────────────────────────────────────────────────────────

test('chaque paire fait 100, ou 90°', () => {
    for (const [a, b] of PAIRES_100) assert.equal(a + b, 100, `${a} + ${b}`);
    for (const [a, b] of PAIRES_90) assert.equal(a + b, 90, `${a}° + ${b}°`);
});

test('chaque famille réunit trois écritures du MÊME nombre, et deux familles ne se confondent pas', () => {
    const valeurs = new Set();
    for (const f of FAMILLES) {
        for (const l of f.labels) assert.ok(Math.abs(valeurDEcriture(l) - f.valeur) < 1e-12, `${l} ≠ ${f.valeur}`);
        assert.ok(!valeurs.has(f.valeur), `deux familles valent ${f.valeur}`);
        valeurs.add(f.valeur);
        // « 50 % » : une espace insécable, comme l'écrit le français.
        assert.ok(f.labels[2].endsWith(POURCENT) && POURCENT.charCodeAt(0) === 160, f.labels[2]);
    }
});

test('les faits des tables sont justes, et les filtres disent vrai', () => {
    for (const filtre of ['all', 'hard', 'easy']) {
        for (const f of faitsDesTables(filtre)) {
            const [a, b] = f.expr.split('×').map(Number);
            assert.equal(a * b, f.prod, f.expr);
            if (filtre === 'hard') assert.ok(a >= 6, f.expr);
            if (filtre === 'easy') assert.ok(a <= 5 && b <= 6, f.expr);
        }
    }
    assert.equal(competenceBubble('tables', { expr: '7×8' }), 'num.mult.table.7');
    for (const m of Object.keys(MODES_BUBBLE)) assert.ok(SKILLS[competenceBubble(m, { expr: '3×4' })], m);
});

test('COULEURS SANS LIEN : une bille ne prend jamais la couleur de celle qu\'elle vise', () => {
    // Rémy, remarque 130. Sa page : « color: boardItem.color ».
    const plateau = corpsDe(MOTEUR, 'createBoardItem() {', '\n    }\n');
    const projectile = corpsDe(MOTEUR, 'createMatchingProjectileFor(boardItem) {', '\n    }\n');
    assert.match(plateau, /const color = auHasard\(PALETTE_BILLES\);/);
    assert.match(projectile, /const color = auHasard\(PALETTE_BILLES\);/);
    assert.doesNotMatch(projectile, /color: boardItem\.color/);
    assert.doesNotMatch(plateau + projectile, /\[\s*\d+,\s*\d+,\s*'#/, 'une paire porte encore sa couleur');
});

test('plus d\'anneau doré autour des billes compatibles AVANT le tir', () => {
    assert.doesNotMatch(MOTEUR, /isMatchingTarget/);
});

test('la ligne de danger est fixe : la descente du plafond la rapproche', () => {
    const m = corpsDe(MOTEUR, 'getMetrics() {', '\n    }\n');
    assert.match(m, /const dangerY = topBase \+ r \+ \(this\.rows - 1\) \* rowH;/);
    assert.doesNotMatch(MOTEUR, /const dangerY = this\.getCellCenter\(this\.rows - 1, 0\)\.y;/);
});

test('une association juste remonte ; un joker, non', () => {
    assert.match(MOTEUR, /if \(!p\.item\.isJoker\) rapporter\(\{ jeu: 'bubble'/);
    assert.match(BUBBLE, /associationJuste\(\{ mode, egalite, item \}\) \{[\s\S]*onCorrectAnswer\(null, competenceBubble\(mode, item\)/);
});

// ── CE QUI VAUT POUR LES DEUX ─────────────────────────────────────────────

test('« Pas de carnet » : les ponts ne rapportent jamais une erreur', () => {
    for (const pont of [DIVI, BUBBLE]) {
        assert.ok(!/onWrongAnswer/.test(pont));
        assert.match(pont, /pause\(\)\s*\{[\s\S]*?this\.jeu\.arreter\(\)/);
    }
    const index = lire('js/core/activities/index.js');
    assert.match(index, /'divi-bulles', 'bubble-math',\s*\n/, 'les deux sont sans note');
});

test('« Pang » ne se lit plus nulle part', () => {
    // Sa page l'appelait « Pang Math » : le nom d'un jeu d'arcade de 1989.
    for (const src of [MOTEUR, DIVI, BUBBLE, sansCommentaires(lire('js/data/calcul.js'))]) {
        assert.doesNotMatch(src, /(^|[^a-zà-ÿ])pang([^a-zà-ÿ]|$)/i);
    }
});

test('aucun « onclick=" » écrit dans un gabarit : la politique du site le refuse', () => {
    assert.doesNotMatch(MOTEUR, /onclick="/);
    assert.match(MOTEUR, /\$\('app'\)\.addEventListener\('click'/);
});

test('les fractions s\'empilent : sur le canevas comme dans les bandeaux', () => {
    assert.match(MOTEUR, /ecrireTexte\(c, label, b\.x, b\.y \+ 1, fontSize/);
    assert.match(MOTEUR, /ecrireTexte\(c, item\.label, 0, 1, taille/);
    assert.match(MOTEUR, /ecrireTexte\(c, t\.text, 0, 0, t\.size/);
    assert.match(MOTEUR, /\$\('hud-rule'\)\.innerHTML = montrer\(ruleText\)/);
    assert.match(MOTEUR, /\$\{montrer\(item\.label\)\}/);
    assert.ok(!/fillText\(label|fillText\(item\.label|strokeText\(t\.text/.test(MOTEUR), 'un texte écrit encore à plat');
});

test('en quittant, tout s\'arrête : boucle, clavier, son', () => {
    assert.ok(!/window\.addEventListener/.test(MOTEUR), 'un écouteur de fenêtre qu\'on ne détache pas');
    assert.ok(!/window\.onload/.test(MOTEUR), 'un module arrive après le chargement');
    assert.ok(!/document\.getElementById/.test(MOTEUR));
    assert.match(MOTEUR, /cancelAnimationFrame\(idBoucle\)/);
    assert.match(MOTEUR, /if \(arrete\) return;\s*const dt/);
    assert.match(MOTEUR, /removeEventListener\(type, f, o\)/);
    assert.match(MOTEUR, /observateur\.disconnect\(\)/);
    assert.match(MOTEUR, /sfx\.ctx\.close\(\)/);
});

test('le stockage peut être refusé : rien ne l\'appelle sans garde', () => {
    const appels = MOTEUR.match(/localStorage\.\w+/g) || [];
    assert.deepEqual(appels, ['localStorage.getItem', 'localStorage.setItem']);
    assert.ok(!/\b(alert|confirm|prompt)\(/.test(MOTEUR), 'aucune fenêtre native');
});

// ── REMARQUE 143 : L'APPUI LONG CHOISIT, L'APPUI COURT TIRE ──────────────────
//
// Rémy : « pour le divi bulle, l'appui long avec la souris propose les choix,
// on choisit et l'appui court, fait le tir et on voit évidemment ce que l'on a
// sélectionné comme diviseur ». MESURÉ avant / après au vrai pointeur
// (tools/diviBullesGestes.mjs) : avant, le relâché de la roue tirait — choisir
// coûtait un coup ; après, rien ne part, et le clic suivant tire avec ÷3.

/** Le corps d'une méthode de DiviBullesGame, de sa signature à sa fermeture. */
function methode(nom) {
    const debut = MOTEUR.indexOf('class DiviBullesGame {');
    const i = MOTEUR.indexOf(`\n    ${nom} {`, debut);
    assert.ok(i > 0, `la méthode ${nom} a disparu de Divi-Bulles`);
    return MOTEUR.slice(i, MOTEUR.indexOf('\n    }\n', i));
}

test('LE RELÂCHÉ DE LA ROUE CHOISIT, IL NE TIRE PAS', () => {
    const haut = methode('onPointerUp()');
    const i = haut.indexOf('if (this.aimLock.active) {');
    assert.ok(i > 0);
    const roue = haut.slice(i, haut.indexOf('\n        return;\n      }', i));
    assert.ok(!/fireHarpoon/.test(roue), 'la roue qui se referme tirerait encore : choisir coûterait un coup');
    // ET L'APPUI COURT TIRE — seulement s'il est court et que le doigt n'a pas glissé.
    assert.match(haut, /if \(appui && !appui\.bouge && !this\.gameOver && !isPaused\s*&& performance\.now\(\) - appui\.t < APPUI_LONG\) \{\s*this\.fireHarpoon\(\);/);
});

test('L\'APPUI NE TIRE PLUS EN SE POSANT, ET LA ROUE N\'OUVRE QU\'AU BOUT DU DÉLAI', () => {
    const bas = methode('onPointerDown(x, y, e)');
    assert.ok(!/fireHarpoon\(\)/.test(bas.slice(bas.indexOf('this.mouseFollowActive = true;'))),
        'un appui qui tire en se posant ne laisse plus le temps de choisir');
    assert.match(bas, /this\.appui = \{ t: performance\.now\(\), x, y, bouge: false \};/);
    assert.match(methode('update(dt)'),
        /if \(this\.appui && !this\.appui\.bouge && !this\.aimLock\.active\s*&& performance\.now\(\) - this\.appui\.t >= APPUI_LONG\) \{\s*this\.ouvrirLaRoue\(this\.appui\.x, this\.appui\.y\);/);
    assert.match(MOTEUR, /const APPUI_LONG = 350;/);
});

test('LE DIVISEUR CHOISI SE VOIT TOUJOURS, ET LES BOUTONS DU BAS NE VERROUILLENT PLUS', () => {
    const rendu = methode('render(c)');
    const i = rendu.indexOf("const mot = this.aimLock.active ? `🎯 ÷${curDiv}` : `÷${curDiv}`;");
    assert.ok(i > 0, 'le badge du diviseur choisi a disparu');
    // Il n'est pas enfermé dans un « si l'on vise » : il se peint entre deux tirs.
    const avant = rendu.slice(Math.max(0, i - 200), i);
    assert.ok(!/if \(this\.aimLock\.active\) \{\s*$/.test(avant), 'le badge ne se verrait que pendant la visée');
    assert.ok(!/this\.divisorLocked = true/.test(methode('toggleDivisorLock(idx)')),
        'un verrou « chaque toucher tire » n\'a plus de sens : tout appui court tire');
});

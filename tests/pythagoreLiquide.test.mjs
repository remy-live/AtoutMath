// LA MARCHE DE L'EAU DE PYTHAGORE — remarque 154.
//
// Rémy : « tu peux l'améliorer et l'intégrer en marche pour Pythagore où on
// doit remplir les deux petits carrés ».
//
// Ce qu'on garde ici : la simulation tient sa promesse (le grand carré remplit
// les deux petits, sans perdre une goutte), le geste raté se rattrape en
// suivant l'indice, l'écran et le verdict parlent du même seuil, et la marche
// reste DÉCOCHÉE tant que le professeur ne la coche pas — ses séances déjà
// prêtes ne changent pas.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../js/core/activities/index.js';
import {
    creerBassin, THETA_PLEIN, THETA_VIDE, estRempli, carreaux, indiceEau, nomsLiquide,
    CARRES, ZONES, SEUIL_PLEIN, RESTE_VIDE, corpsDEau, niveauAffiche,
    geometrieLiquide, ANGLES_PARI, finDeVerse, issueDuPari, paireDePari
} from '../js/core/pythagoreLiquide.js';
import { makeRng } from '../js/core/ids.js';
import {
    MARCHES_PYTHAGORE, NIVEAUX, marchesPythagore, niveauPour, niveauDe, escalierPythagore
} from '../js/core/pythagore.js';
import { marchesCochees, marchesParDefaut, paramMarches } from '../js/core/progression.js';
import { getExerciseById, paramSchemaOf } from '../js/data/catalog.js';
import { sansCommentaires } from './helpers.mjs';
import { fieldHtml, valeurDeChamp } from '../js/games/configUI.js';

const DEG = Math.PI / 180;
const H = 1 / 360;   // six sous-pas par image, soixante images par seconde

/**
 * Fait couler `secondes` d'eau ; `angle(t)` donne la figure à l'instant t.
 * Rend le moment où les carrés sont faits (ou null) et ce qu'on a vu.
 */
function couler(bassin, secondes, angle, { arreter = true } = {}) {
    let fait = null, perdu = 0, theta = THETA_PLEIN;
    for (let im = 0; im < secondes * 60; im++) {
        const t = im / 60;
        theta = angle(t);
        for (let s = 0; s < 6; s++) bassin.pas(theta, H);
        if (im % 30 === 0) {
            const n = bassin.compter(theta);
            perdu = Math.max(perdu, Math.abs(bassin.N - (n.a + n.b + n.c)));
        }
        if (fait === null && estRempli(bassin.remplissage(theta))) {
            fait = t;
            if (arreter) break;
        }
    }
    return { fait, perdu, theta, n: bassin.compter(theta), c: carreaux(bassin.remplissage(theta)) };
}

/** Lit le corps d'une méthode ou d'une fonction, accolades comprises. */
function corps(source, entete) {
    const i = source.indexOf(entete);
    assert.ok(i >= 0, `« ${entete} » introuvable`);
    // L'accolade qui FINIT l'en-tête : « snapshot = {} » en porte une avant.
    let j = entete.endsWith('{') ? i + entete.length - 1 : source.indexOf('{', i), prof = 0;
    for (let k = j; k < source.length; k++) {
        if (source[k] === '{') prof++;
        else if (source[k] === '}' && --prof === 0) return source.slice(j, k + 1);
    }
    throw new Error(`corps de « ${entete} » non fermé`);
}

test('la figure : cinq zones convexes, trois carrés de 9, 16 et 25 carreaux', () => {
    assert.equal(ZONES.length, 5);
    assert.deepEqual(['a', 'b', 'c'].map(k => CARRES[k].cote ** 2), [9, 16, 25]);
    // Les aires, au repère de la simulation (dix unités par carreau).
    const aire = (coins) => Math.abs(coins.reduce((s, p, i) => {
        const q = coins[(i + 1) % coins.length];
        return s + p[0] * q[1] - q[0] * p[1];
    }, 0)) / 2;
    assert.deepEqual(['a', 'b', 'c'].map(k => Math.round(aire(CARRES[k].coins))), [900, 1600, 2500]);
});

test('au repos, le grand carré garde son eau', () => {
    // Mesuré : 50 gouttes montaient dans les petits carrés avant qu'on touche
    // la figure, quand les gouttes sont devenues plus raides (`TAILLE`).
    const b = creerBassin();
    const r = couler(b, 2, () => THETA_PLEIN, { arreter: false });
    assert.ok(r.n.c >= b.N - 10, `l'eau déborde déjà : ${JSON.stringify(r.n)}`);
    assert.deepEqual(r.c, { a: 0, b: 0, c: 25 });
});

test('retournée sur sa pente, elle remplit les deux petits — et ne perd pas une goutte', () => {
    const b = creerBassin();
    const r = couler(b, 16, (t) => (t < 1 ? THETA_PLEIN + (THETA_VIDE - THETA_PLEIN) * t : THETA_VIDE));
    assert.ok(r.fait !== null, `pas rempli en 16 s : ${JSON.stringify(r.n)}`);
    assert.ok(r.fait < 12, `rempli en ${r.fait.toFixed(1)} s — la marche se traîne`);
    assert.equal(r.perdu, 0, 'des gouttes sont sorties de la figure');
    assert.deepEqual(r.c, { a: 9, b: 16, c: 0 });
});

test('penchée du mauvais côté, elle ne se remplit pas ; en suivant l\'indice, si', () => {
    const b = creerBassin();
    const mauvais = THETA_PLEIN + Math.PI + 25 * DEG;
    const r1 = couler(b, 12, (t) => (t < 1 ? THETA_PLEIN + (mauvais - THETA_PLEIN) * t : mauvais), { arreter: false });
    assert.equal(r1.fait, null, 'rempli malgré la mauvaise pente : l\'épreuve ne mesure rien');
    const noms = nomsLiquide(['P', 'Q', 'R'], 0);
    const dit = indiceEau(r1.c, noms);
    assert.match(dit, /\[PR\] est plein : penche la figure du côté du carré de \[PQ\]/, `${JSON.stringify(r1.c)} → ${dit}`);
    // L'élève penche vers [PQ], le carré de 4.
    const bon = THETA_PLEIN + Math.PI - 25 * DEG;
    const r2 = couler(b, 20, (t) => (t < 1 ? mauvais + (bon - mauvais) * t : bon));
    assert.ok(r2.fait !== null, `toujours pas rempli après l'indice : ${JSON.stringify(r2.n)}`);
    assert.equal(r2.perdu, 0);
});

test('l\'écran et le verdict parlent du même seuil', () => {
    assert.deepEqual(carreaux({ a: SEUIL_PLEIN, b: SEUIL_PLEIN, c: RESTE_VIDE }), { a: 9, b: 16, c: 0 });
    assert.ok(estRempli({ a: SEUIL_PLEIN, b: SEUIL_PLEIN, c: RESTE_VIDE }));
    // Juste sous le seuil : jamais « 9 sur 9 » à côté d'un carré qui n'est pas fait.
    const presque = { a: SEUIL_PLEIN - 0.001, b: 0.999, c: RESTE_VIDE + 0.001 };
    assert.ok(!estRempli(presque));
    assert.deepEqual(carreaux(presque), { a: 8, b: 16, c: 1 });
    // Plus qu'assez (l'eau se tasse) : le compte s'arrête au carré.
    assert.deepEqual(carreaux({ a: 1.04, b: 1.03, c: 0 }), { a: 9, b: 16, c: 0 });
});

test('les indices disent quoi faire selon l\'eau, jamais la réponse', () => {
    const noms = nomsLiquide(['A', 'B', 'C'], 0);
    assert.match(indiceEau({ a: 0, b: 0, c: 25 }, noms), /^Retourne la figure/);
    assert.match(indiceEau({ a: 6, b: 16, c: 3 }, noms), /\[AB\] est plein : penche .* \[AC\]/);
    assert.match(indiceEau({ a: 5, b: 9, c: 11 }, noms), /^Penche .* \[AC\]/, 'le moins plein, rapporté à sa taille');
    assert.match(indiceEau({ a: 9, b: 16, c: 1 }, noms), /^Berce/);
});

test('un petit carré ne prend jamais plus que sa part : « grand vide » veut dire « réussi »', () => {
    // Retournée lentement, en trois secondes : le carré de 4 est servi le
    // premier. Sans la bouche qui se ferme, il avalait jusqu'à 1 727 gouttes.
    const b = creerBassin({ graine: 3 });
    const r = couler(b, 14, (t) => (t < 3 ? THETA_PLEIN + (THETA_VIDE - THETA_PLEIN) * t / 3 : THETA_VIDE), { arreter: false });
    let dansB = 0, dansA = 0;
    for (let i = 0; i < b.N; i++) { if (b.zone[i] === 1) dansB++; if (b.zone[i] === 0) dansA++; }
    assert.ok(dansB <= 1600 && dansA <= 900, `carré de 4 : ${dansB}, carré de 3 : ${dansA}`);
    // Et tout ce qui a quitté le grand carré suffit : à 96 %, rien ne manque.
    assert.ok(SEUIL_PLEIN <= (2500 - 1600 - 30) / 900, 'le seuil demande plus que ce que la bouche fermée laisse passer');
});

test('les noms : le grand carré est sur l\'hypoténuse, en face de l\'angle droit', () => {
    for (const droit of [0, 1, 2]) {
        const n = nomsLiquide(['E', 'F', 'G'], droit);
        assert.ok(!n.c.includes(['E', 'F', 'G'][droit]), `${JSON.stringify(n)}`);
        assert.ok(n.a.includes(['E', 'F', 'G'][droit]) && n.b.includes(['E', 'F', 'G'][droit]));
    }
});

test('la marche 0 est la première, et FACULTATIVE : les séances prêtes ne changent pas', () => {
    assert.equal(MARCHES_PYTHAGORE[0].id, '0');
    assert.equal(MARCHES_PYTHAGORE[0].facultative, true);
    assert.deepEqual(marchesPythagore({}).map(m => m.id), ['1', '2', '3', '4', '5', '6'], 'un parcours sans réglage');
    assert.deepEqual(marchesPythagore({ niveau: 'progressif' }).map(m => m.id), ['1', '2', '3', '4', '5', '6']);
    assert.deepEqual(marchesPythagore({ marches: [] }).map(m => m.id), ['1', '2', '3', '4', '5', '6']);
    assert.deepEqual(marchesPythagore({ marches: ['0', '4'] }).map(m => m.id), ['0', '4']);
    // Le panneau coche le même défaut que le jeu.
    const p = paramSchemaOf(getExerciseById('geo-pythagore')).find(x => x && x.type === 'marches');
    assert.deepEqual(p.default, ['1', '2', '3', '4', '5', '6']);
    assert.equal(p.marches[0].facultative, true);
});

test('le panneau montre la case 0 décochée, avec ou sans réglage enregistré', () => {
    const p = paramSchemaOf(getExerciseById('geo-pythagore')).find(x => x && x.type === 'marches');
    const cochee = (html, v) => {
        const m = html.match(new RegExp(`<input[^>]*value="${v}"[^>]*>`));
        assert.ok(m, `pas de case ${v}`);
        return /\schecked\b/.test(m[0]);
    };
    for (const [quoi, valeur] of [['rien', undefined], ['un parcours d\'avant', valeurDeChamp(p, {})],
        ['« progressif »', valeurDeChamp(p, { niveau: 'progressif' })]]) {
        const html = fieldHtml(p, valeur);
        assert.equal(cochee(html, '0'), false, `${quoi} : la marche de l'eau est cochée`);
        assert.equal(cochee(html, '4'), true, `${quoi} : la marche 4 ne l'est plus`);
    }
    assert.equal(cochee(fieldHtml(p, ['0', '4']), '0'), true, 'cochée par le professeur');
});

test('cochée, la marche 0 pose l\'eau, sans QCM ; un réglage absent ne la désigne jamais', () => {
    assert.equal(niveauPour({ marches: ['0', '1'] }, 1, 4).cle, 'liquide');
    assert.equal(niveauPour({ marches: ['0', '1'] }, 3, 4).cle, 'hypotenuse');
    for (const rien of [null, undefined, '', '  ', 99]) assert.equal(niveauDe(rien).cle, 'hypotenuse', String(rien));
    assert.equal(niveauDe(0).cle, 'liquide');
    assert.equal(niveauDe('0').cle, 'liquide');
    assert.ok(NIVEAUX.some(n => n.id === 0));
    const e = escalierPythagore({ marches: ['0', '3'] }, 4);
    assert.equal(e.forme(1), null, 'l\'eau n\'a pas de propositions');
});

test('une marche facultative, partout où l\'on coche des marches', () => {
    const liste = [{ id: 'x', nom: 'X' }, { id: 'y', nom: 'Y', facultative: true }, { id: 'z', nom: 'Z' }];
    assert.deepEqual(marchesParDefaut(liste).map(m => m.id), ['x', 'z']);
    assert.deepEqual(marchesCochees({}, liste).map(m => m.id), ['x', 'z']);
    assert.deepEqual(marchesCochees({ marches: [] }, liste).map(m => m.id), ['x', 'z']);
    assert.deepEqual(marchesCochees({ marches: ['inconnue'] }, liste).map(m => m.id), ['x', 'z']);
    assert.deepEqual(marchesCochees({ marches: ['z', 'y'] }, liste).map(m => m.id), ['y', 'z'], 'l\'ordre de la liste');
    assert.deepEqual(marchesCochees({ etape: 'y' }, liste, { cle: 'etape' }).map(m => m.id), ['x', 'z'],
        'un réglage d\'avant les cases ne connaît pas la marche facultative');
    assert.deepEqual(paramMarches({ marches: liste }).default, ['x', 'z']);
    // Une liste faite de facultatives seules se joue entière plutôt que vide.
    assert.deepEqual(marchesParDefaut([{ id: 'y', facultative: true }]).map(m => m.id), ['y']);
});

test('l\'eau dessinée a l\'aire que le compte dit, sous une ligne horizontale', () => {
    // Remarque 155 : « c'est bizarre non ? » — un carré « 16 sur 16 ✓ » au
    // coin du haut vide. On dessine désormais le volume compté, mis à niveau.
    const aire = (q) => Math.abs(q.reduce((s, p, i) => {
        const r = q[(i + 1) % q.length];
        return s + p[0] * r[1] - r[0] * p[1];
    }, 0)) / 2;
    // Un carré de 100 tourné de 30°, comme à l'écran.
    const c = Math.cos(30 * DEG), si = Math.sin(30 * DEG);
    const carre = [[0, 0], [10, 0], [10, 10], [0, 10]].map(([x, y]) => [x * c - y * si, x * si + y * c]);
    for (const f of [0.1, 0.5, 0.9]) {
        const corps = corpsDEau(carre, f);
        assert.ok(Math.abs(aire(corps) - 100 * f) < 0.01, `${f} : ${aire(corps)}`);
        // L'eau est EN BAS (grands y) : son point le plus haut est sous celui du carré.
        assert.ok(Math.min(...corps.map(p => p[1])) > Math.min(...carre.map(p => p[1])));
        // Et sa surface est plate : tous les points d'en haut à la même hauteur.
        const haut = Math.min(...corps.map(p => p[1]));
        assert.equal(corps.filter(p => Math.abs(p[1] - haut) < 1e-6).length >= 2, true);
    }
    assert.equal(corpsDEau(carre, 0), null);
    assert.equal(aire(corpsDEau(carre, 1)), aire(carre));
});

test('le niveau dessiné atteint le bord quand le compte dit « plein »', () => {
    assert.equal(niveauAffiche('a', SEUIL_PLEIN), 1);
    assert.equal(niveauAffiche('b', 1.04), 1, 'l\'eau du goulot ne déborde pas du dessin');
    assert.equal(niveauAffiche('c', RESTE_VIDE), 0);
    assert.ok(Math.abs(niveauAffiche('b', SEUIL_PLEIN / 2) - 0.5) < 1e-9, 'sans saut, entre les deux');
    const vue = sansCommentaires(readFileSync(new URL('../js/games/pythagoreLiquideVue.js', import.meta.url), 'utf8'));
    assert.match(corps(vue, 'function dessiner() {'), /corpsDEau\([^;]*niveauAffiche\(k,/,
        'la toile ne dessine plus le volume compté');
});

test('l\'eau s\'arrête quand la question s\'en va', () => {
    const jeu = sansCommentaires(readFileSync(new URL('../js/games/pythagore_theoreme.js', import.meta.url), 'utf8'));
    const poser = corps(jeu, 'poser() {');
    assert.ok(poser.indexOf('this.quitterLiquide()') >= 0 && poser.indexOf('this.quitterLiquide()') < poser.indexOf('this.rang++'),
        'la boucle de la question d\'avant tournerait derrière la suivante');
    assert.match(corps(jeu, 'destroy() {'), /this\.quitterLiquide\(\)/);
    const quitter = corps(jeu, 'quitterLiquide() {');
    assert.match(quitter, /this\.bassin\.detruire\(\)/);
    assert.match(quitter, /clearInterval/);
    const vue = sansCommentaires(readFileSync(new URL('../js/games/pythagoreLiquideVue.js', import.meta.url), 'utf8'));
    const detruire = corps(vue, 'detruire() {');
    assert.match(detruire, /cancelAnimationFrame\(raf\)/);
    assert.match(detruire, /vivant = false/);
    assert.match(corps(vue, 'function boucle(t) {'), /if \(!vivant\) return;/);
});

// --- LE PARI, remarque 156 ----------------------------------------------------
// Rémy : « là c'est cool mais un peu con con », puis, devant la maquette :
// « oui pour tous. 4 une marche à part ».

test('le pari : cinq triangles, cinq comptes entiers, des zones toujours convexes', () => {
    const vus = [90, ...ANGLES_PARI].map(a => {
        const g = geometrieLiquide(a);       // jette si une zone n'est pas convexe
        assert.equal(g.ZONES.length, 5);
        return `${g.cas}:${g.CARREAUX.c}`;
    });
    // 17 ET 19, PLUS 13 — remarque 159 : voir le test suivant.
    assert.deepEqual(vus, ['droit:25', 'aigu:17', 'aigu:19', 'obtus:33', 'obtus:37']);
    assert.deepEqual([90, ...ANGLES_PARI].map(a => issueDuPari(geometrieLiquide(a))),
        ['pile', 'manque', 'manque', 'reste', 'reste']);
});

test('LE CARRÉ PLEIN AU DÉPART EST TOUJOURS LE PLUS GRAND — remarque 159', () => {
    // Rémy : « un truc important c'est toujours le plus grand carré qui doit
    // être plein en premier ! ». À 60°, le carré de BC comptait 13 carreaux,
    // moins que celui de AC (16) : l'eau partait d'un carré moyen.
    for (const a of [90, ...ANGLES_PARI]) {
        const { CARREAUX: k } = geometrieLiquide(a);
        assert.ok(k.c > k.b && k.c > k.a, `${a.toFixed(1)}° : ${JSON.stringify(k)}`);
    }
});

test('LE GRAND EST VIDE : les deux petits comptes font le sien — remarque 159', () => {
    // Au banc du pari, à 75,5° : « 6 » et « 12 » sous un grand carré de 19 —
    // arrondis chacun de son côté, ils perdaient un carreau.
    const geo = geometrieLiquide(ANGLES_PARI[1]);
    assert.equal(geo.CARREAUX.c, 19);
    const c = carreaux({ a: 0.70, b: 0.78, c: 0 }, geo);      // 6,3 et 12,48
    assert.equal(c.c, 0);
    assert.equal(c.a + c.b, 19, JSON.stringify(c));
    assert.ok(c.a <= 8 && c.b <= 15, 'jamais le compte rond d\'un carré qui n\'est pas plein');
});

test('le pari : retournée, l\'eau dit pile, il manque ou il reste — sans perdre une goutte', () => {
    // UN ANGLE AIGU QUI SE TIRE VRAIMENT (75,5°, remarque 159), et le plus obtus.
    for (const angle of [ANGLES_PARI[1], 120]) {
        const geo = geometrieLiquide(angle);
        const b = creerBassin({ angle });
        const r = couler(b, 12, (t) => (t < 1 ? geo.THETA_PLEIN + (geo.THETA_VIDE - geo.THETA_PLEIN) * t : geo.THETA_VIDE),
            { arreter: false });
        assert.equal(r.perdu, 0, `${angle}° : des gouttes sont sorties`);
        const fin = b.remplissage(r.theta);
        assert.ok(finDeVerse(fin, geo), `${angle}° : l'eau n'a pas fini — ${JSON.stringify(r.n)}`);
        const c = carreaux(fin, geo);
        // Les trois comptes font le total : ce qui reste dans le grand est
        // exactement ce que la note annonce (33 − 25, 37 − 25…).
        assert.equal(c.a + c.b + c.c, geo.CARREAUX.c, `${angle}° : ${JSON.stringify(c)}`);
        if (geo.cas === 'obtus') assert.deepEqual(c, { a: 9, b: 16, c: geo.CARREAUX.c - 25 });
        else assert.equal(c.c, 0);
    }
});

test('le pari : un angle droit sur deux, jamais trois questions droites de suite', () => {
    const rng = makeRng('paires');
    const suite = [];
    for (let i = 0; i < 40; i++) suite.push(...paireDePari(rng));
    for (let i = 0; i < suite.length; i += 2) {
        assert.equal(suite.slice(i, i + 2).filter(a => a === 90).length, 1, `paire ${i / 2}`);
    }
    assert.ok(!suite.join(',').includes('90,90,90'));
    assert.ok(new Set(suite.filter(a => a !== 90)).size >= 3, 'les autres angles varient');
});

test('le pari : une marche à part, facultative, juste après l\'eau', () => {
    assert.deepEqual(MARCHES_PYTHAGORE.slice(0, 2).map(m => [m.id, !!m.facultative]), [['0', true], ['10', true]]);
    assert.deepEqual(marchesPythagore({}).map(m => m.id), ['1', '2', '3', '4', '5', '6']);
    assert.equal(niveauPour({ marches: ['10'] }, 1, 2).cle, 'pari');
    assert.equal(escalierPythagore({ marches: ['10'] }, 2).forme(1), null, 'le pari a ses trois boutons, pas l\'escalier');
    const schema = paramSchemaOf(getExerciseById('geo-pythagore'));
    const angle = schema.find(p => p && p.id === 'angleEcrit'), houle = schema.find(p => p && p.id === 'houle');
    assert.equal(angle.default, true);
    assert.equal(houle.default, 'aucune', 'l\'équilibriste est un défi : éteint d\'office');
    assert.equal(angle.visibleSi({ marches: ['4'] }), false);
    assert.equal(angle.visibleSi({ marches: ['10'] }), true);
    assert.equal(houle.visibleSi({ marches: ['0'] }), true);
    assert.equal(houle.visibleSi({}), false);
});

test('le pari perdu clôt la question : l\'eau a répondu, il n\'y a pas de second essai', () => {
    const base = sansCommentaires(readFileSync(new URL('../js/core/BaseGame.js', import.meta.url), 'utf8'));
    assert.match(corps(base, 'onWrongAnswer(el, snapshot = {}) {'), /snapshot\.definitif \? \{ definitif: true \}/);
    const jeu = sansCommentaires(readFileSync(new URL('../js/games/pythagore_theoreme.js', import.meta.url), 'utf8'));
    const verdict = corps(jeu, 'verdictPari(geo, noms, rangIci) {');
    assert.match(verdict, /definitif: true/);
    assert.match(verdict, /silencieux: true/);
    assert.match(verdict, /data-suite/, 'le bouton « Question suivante »');
    // Le pari ne se prend qu'une fois, et pas avant que la figure soit rendue.
    assert.match(corps(jeu, 'parier(choix, suivi) {'), /if \(this\.isDemo \|\| this\.pari \|\| this\.repondu\) return;/);
});

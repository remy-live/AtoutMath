// UN TABLEAU EST FAIT DE LIGNES, IL TIENT DANS SA PAGE, ET CE QU'IL PORTE EST
// AU MILIEU DE SES CASES.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 1er décembre, devant sa fiche de parcours « En tableau » (deux
// exercices d'égalités de fractions) — cinq phrases, cinq défauts :
//
//   « Dans les présentations en tableau, tu dessine des rectangles et non des
//     lignes et surtout ca déborde »
//   « La couleur des traits ne change rien. »
//   « Ce serait bien quand on met champs remplissables de voir les champs »
//   « pour les fractions pour le poly, ce n'est carrément pas centré
//     verticalement »
//
// CE QUI A ÉTÉ MESURÉ AVANT, dans la vraie fenêtre (tools/sondeFicheEnTableau.mjs)
// et sur le PDF :
//
//   · trois exercices de six questions sur quatre colonnes : des rangées de
//     « 4 2 4 2 4 2 » cases — un escalier de boîtes ;
//   · le tableau 5,7 px (1,7 mm) plus large que le bandeau, de chaque côté ;
//   · dans l'aperçu, tout trait intérieur deux fois plus épais que le tour :
//     deux bordures côte à côte ;
//   · en noir et blanc — le réglage par défaut —, « gris » sort à 199,
//     « bleu » à 133, « orange » à 137 : six pastilles vives pour deux gris ;
//   · « Champs remplissables » coché : douze trous de fraction portent la
//     classe du champ, hauts de zéro pixel ;
//   · sur le PDF, l'encre d'une fraction de 4,42 à 12,38 mm dans une place de
//     9,62 : le dénominateur barré par le trait de la rangée.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { composerBlocs, ENCRE_FRACTION } from '../js/core/fiche.js';
import { sansCommentaires } from './helpers.mjs';

const lire = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
/** Une feuille de style sans ses commentaires — `sansCommentaires` est pour le JavaScript. */
const css = (p) => lire(p).replace(/\/\*[\s\S]*?\*\//g, '');
const mesurer = (t, taille) => t.length * taille * 0.5;

/** Six questions sur quatre colonnes : la dernière rangée n'en porte que deux. */
function feuille(questions, opts = {}) {
    return composerBlocs([{ titre: 'Essai', id: 'e', consigne: 'Calcule.',
        questions, colonnes: 4, numeroter: true }],
    { orientation: 'portrait', tableau: true, ...opts }, mesurer);
}
const additions = Array.from({ length: 6 }, (_, i) => ({ texte: `${i + 1} + ${i + 2} =`, reponse: String(2 * i + 3) }));
const egalites = Array.from({ length: 6 }, (_, i) => ({
    texte: `${i + 1}/3 =    /6`, reponse: String(2 * i + 2), fractions: true
}));
const cadresDe = (mise) => mise.pages.flatMap(p => p.items.filter(i => i.cadre)).map(i => i.cadre);

test('« ÇA DÉBORDE » — le tableau tient dans la largeur du bandeau', () => {
    const mise = feuille(additions);
    const cadres = cadresDe(mise);
    const gauche = Math.min(...cadres.map(c => c.x));
    const droite = Math.max(...cadres.map(c => c.x + c.w));
    assert.ok(Math.abs(gauche - mise.zone.x) < 0.01,
        `le tableau commence à ${gauche} mm, la zone à ${mise.zone.x}`);
    assert.ok(Math.abs(droite - (mise.zone.x + mise.zone.w)) < 0.01,
        `le tableau finit à ${droite} mm, la zone à ${mise.zone.x + mise.zone.w}`);
});

test('ET SANS TABLEAU, LES QUESTIONS GARDENT TOUTE LA LARGEUR', () => {
    // Le retrait ne vaut que pour un tableau : en liste, il n'y a pas de cadre
    // qui déborde, donc rien à rentrer.
    const mise = feuille(additions, { tableau: false });
    const q = mise.pages.flatMap(p => p.items.filter(i => i.type === 'q'));
    assert.equal(Math.min(...q.map(i => i.x)), mise.zone.x);
});

test('« DES RECTANGLES ET NON DES LIGNES » — la dernière rangée va jusqu\'au bord', () => {
    const mise = feuille(additions);
    const items = mise.pages.flatMap(p => p.items);
    const parRangee = new Map();
    items.filter(i => i.cadre).forEach(i => {
        const y = Math.round(i.cadre.y * 10);
        parRangee.set(y, (parRangee.get(y) || 0) + 1);
    });
    assert.deepEqual([...parRangee.values()], [4, 4], 'une rangée du tableau est incomplète');
    // LES CASES VIDES NE SONT PAS DES QUESTIONS : ni numéro, ni réponse, et le
    // compte de la feuille ne bouge pas.
    const vides = items.filter(i => i.type === 'case');
    assert.equal(vides.length, 2);
    assert.ok(vides.every(i => i.n === undefined && i.rep === undefined && i.lignes === undefined));
    assert.equal(mise.nbQuestions, 6);
    assert.equal(items.filter(i => i.type === 'q').length, 6);
});

test('SANS BORDS EXTÉRIEURS, LA CASE VIDE EST UNE VOISINE COMME UNE AUTRE', () => {
    // Le côté droit de la dernière QUESTION d'une rangée incomplète sépare
    // maintenant deux cases : il se trace. Seule la dernière COLONNE n'a pas
    // de trait à droite.
    const mise = feuille(additions, { bordsExterieurs: false });
    const items = mise.pages.flatMap(p => p.items.filter(i => i.cadre));
    const droite = Math.max(...items.map(i => i.cadre.x + i.cadre.w));
    items.forEach(i => {
        const auBord = Math.abs(i.cadre.x + i.cadre.w - droite) < 0.1;
        assert.equal(i.cadre.cotes.d, !auBord);
    });
});

test('LES DEUX RENDUS TRACENT LA CASE VIDE, ET RIEN D\'AUTRE DEDANS', () => {
    const FR = sansCommentaires(lire('js/ui/ficheRendu.js'));
    assert.equal(FR.split("if (it.type === 'case') continue;").length - 1, 2,
        "l'aperçu ou le PDF traiterait une case vide comme une question");
});

test('DANS L\'APERÇU, CHAQUE TRAIT N\'EST TRACÉ QU\'UNE FOIS', () => {
    // Deux bordures côte à côte donnaient un trait intérieur deux fois plus
    // épais que le tour : on voyait des boîtes rangées, pas un quadrillage.
    const FR = sansCommentaires(lire('js/ui/ficheRendu.js'));
    assert.match(FR, /const traitsPoses = new Set\(\);/);
    assert.match(FR, /aTracer\[ou\] = voulu && !traitsPoses\.has\(bords\[ou\]\);/);
    assert.match(FR, /const vers = \(ou\) => \(aTracer\[ou\] \? -demi : demi\);/);
});

test('« PAS CENTRÉ VERTICALEMENT » — la fraction est au milieu de sa case', () => {
    const mise = feuille(egalites);
    const o = mise.opts;
    const q = mise.pages.flatMap(p => p.items.filter(i => i.type === 'q'));
    assert.equal(q.length, 6);
    q.forEach(it => {
        assert.equal(it.fractions, true);
        // L'ENCRE : un corps au-dessus de la ligne d'écriture, 1,04 dessous.
        const base = it.y + it.dy + o.taille;
        const haut = base - ENCRE_FRACTION.dessus * o.taille;
        const bas = base + ENCRE_FRACTION.dessous * o.taille;
        const dessus = haut - it.cadre.y;
        const dessous = it.cadre.y + it.cadre.h - bas;
        assert.ok(dessus > 1 && dessous > 1, `la fraction touche le trait : ${dessus} / ${dessous} mm`);
        assert.ok(Math.abs(dessus - dessous) < 0.05,
            `${dessus.toFixed(2)} mm au-dessus, ${dessous.toFixed(2)} mm dessous`);
    });
});

test('ET LA CELLULE N\'A PAS CHANGÉ DE HAUTEUR — donc ni les pages, ni le compte', () => {
    // Le texte remonte dans la place qu'il avait déjà : 0,85 interligne plus
    // une ligne. Une feuille de Rémy garde le nombre de pages qu'elle avait.
    const mise = feuille(egalites);
    const o = mise.opts;
    const q = mise.pages.flatMap(p => p.items.filter(i => i.type === 'q'));
    const attendue = o.interligne * 1.85 + o.padTableau * 2;
    q.forEach(it => assert.ok(Math.abs(it.cadre.h - attendue) < 0.01, `case haute de ${it.cadre.h} mm`));
});

test('LE TROU D\'UNE SECONDE LIGNE SUIT LE PAS DES LIGNES À FRACTIONS', () => {
    const F = sansCommentaires(lire('js/core/fiche.js'));
    assert.match(F, /t\.ligne \* pasDeLigne\(o, cell\.fractions\) \+ 0\.9/);
});

test('L\'APERÇU ÉCRIT LA FRACTION ET SA LIGNE COMME LE PDF', () => {
    const UI = css('css/ui.css');
    // La ligne de base à un corps du haut, comme `pdf.text(…, y + taille)`.
    assert.match(UI, /\.fq-ligne \{[^}]*line-height: 1\.307/);
    assert.match(UI, /\.fq-num \{[^}]*line-height: 1\.307/);
    // Les étages à la distance du PDF : 0,28 corps au-dessus du trait, 0,98 dessous.
    assert.match(UI, /\.fx-frac-n \{[^}]*padding: 0 \.18em \.13em/);
    assert.match(UI, /\.fx-frac-d \{ padding: \.13em \.18em 0; \}/);
});

test('« LA COULEUR DES TRAITS NE CHANGE RIEN » — les pastilles suivent l\'encre', () => {
    const ST = sansCommentaires(lire('js/ui/styleTableauUI.js'));
    assert.match(ST, /const enGris = encre === 'nb' \|\| encre === 'gris';/);
    assert.match(ST, /el\.classList\.toggle\('st-champ--gris', enGris\);/);
    // (Elle ne se dit qu'une fois : voir tests/roueDeLExercice.test.mjs.)
    assert.match(ST, /note\.hidden = !enGris \|\| dite;/);
    assert.match(ST, /menuEncre\.value = 'couleur';/);
    assert.match(css('css/modules.css'), /\.st-champ--gris \.st-pastille \{ filter: grayscale\(1\); \}/);
    // ET LES DEUX FENÊTRES LE DISENT AUX PASTILLES quand l'encre change.
    for (const [fichier, appel] of [
        ['js/ui/printParcours.js', "montrerStyleTableau(m, 'pp', tabEl.value, couleurEl.value);"],
        ['js/ui/printQuestions.js', "montrerStyleTableau(modal, 'fq', tabEl.value, couleurEl.value);"]
    ]) {
        const src = sansCommentaires(lire(fichier));
        assert.equal(src.split(appel).length - 1, 3, `${fichier} : l'encre n'arrive pas aux pastilles`);
        assert.match(src, /brancherEncreTableau\((m|modal), couleurEl\);/);
    }
});

test('« VOIR LES CHAMPS » — un cadre, et une hauteur à l\'étage vide', () => {
    const UI = css('css/ui.css');
    assert.match(UI, /\.fx-trou--champ \{[^}]*box-shadow: inset 0 0 0 1px #6366f1/);
    assert.match(UI, /\.fx-frac-trou\.fx-trou--champ \{[^}]*height: \.92em/);
    assert.match(css('css/modules.css'), /\.fx-champ \{[^}]*border: 1px solid #6366f1/);
});
